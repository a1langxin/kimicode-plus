import { requireGrant, type Bridge } from "./bridge.js";
import {
  PluginError,
  type BridgeCallOptions,
  type HandoffPreview,
  type HandoffResult,
  type PlannerThread,
  type PluginContext,
  type SessionContinueInput,
  type SessionHistoryPage,
  type SessionPromptsInput,
  type SessionWaitInput,
  type SessionWatchOptions,
  type TaskUnwatchOptions,
  type TaskWatchOptions,
  type TaskWatchResult,
} from "./context.js";
import type { RuntimeOptions } from "./runtime-types.js";
import type { Scope } from "./scope.js";

function sessionWatchParams(sessionId: string, options?: SessionWatchOptions) {
  const params: Record<string, unknown> = { id: sessionId };
  if (Array.isArray(options?.agentIds) && options.agentIds.length > 0) {
    params.agentIds = options.agentIds;
  }
  return params;
}

function taskAgentId(options?: TaskUnwatchOptions): string | undefined {
  return typeof options?.agentId === "string" && options.agentId.trim()
    ? options.agentId.trim()
    : undefined;
}

function taskParams(id: string, taskId: string, agentId?: string): Record<string, unknown> {
  return agentId ? { id, taskId, agentId } : { id, taskId };
}

function taskKey(sessionId: string, taskId: string, agentId?: string): string {
  return `${sessionId}\0${agentId ?? "main"}\0${taskId}`;
}

function createTaskApi(bridge: Bridge, granted: string[], scope: Scope): PluginContext["tasks"] {
  if (!granted.includes("sessions:read") && !granted.includes("sessions:abort")) return undefined;

  // Each successful watch owns one reference. A failed unwatch leaves it held.
  const held = new Map<string, { sessionId: string; taskId: string; agentId?: string; count: number }>();
  let disposed = false;

  function release(sessionId: string, taskId: string, agentId?: string, count = 1) {
    const params = taskParams(sessionId, taskId, agentId);
    for (let i = 0; i < count; i += 1) {
      void bridge.call("tasks.unwatch", params).catch(() => {});
    }
  }

  if (granted.includes("sessions:read")) {
    scope.add(() => {
      disposed = true;
      for (const item of held.values()) release(item.sessionId, item.taskId, item.agentId, item.count);
      held.clear();
    });
  }

  return {
    list(input: { id: string; status?: string }): Promise<unknown> {
      requireGrant(granted, "sessions:read", "tasks.list");
      return bridge.call("tasks.list", input);
    },
    async watch(
      sessionId: string,
      taskId: string,
      watchOptions?: TaskWatchOptions,
    ): Promise<TaskWatchResult> {
      requireGrant(granted, "sessions:read", "tasks.watch");
      const agentId = taskAgentId(watchOptions);
      const params = taskParams(sessionId, taskId, agentId);
      if (typeof watchOptions?.sinceOffset === "number" && Number.isFinite(watchOptions.sinceOffset)) {
        params.sinceOffset = watchOptions.sinceOffset;
      }
      if (typeof watchOptions?.tailBytes === "number" && Number.isFinite(watchOptions.tailBytes)) {
        params.tailBytes = watchOptions.tailBytes;
      }
      const result = await bridge.call<TaskWatchResult>("tasks.watch", params);
      const key = taskKey(sessionId, taskId, agentId);
      if (disposed) {
        // A late reply still belongs to this bridge, even after same-id replacement.
        release(sessionId, taskId, agentId);
      } else {
        const current = held.get(key);
        if (current) current.count += 1;
        else held.set(key, { sessionId, taskId, agentId, count: 1 });
      }
      return result;
    },
    async unwatch(
      sessionId: string,
      taskId: string,
      unwatchOptions?: TaskUnwatchOptions,
    ): Promise<TaskWatchResult> {
      requireGrant(granted, "sessions:read", "tasks.unwatch");
      const agentId = taskAgentId(unwatchOptions);
      const params = taskParams(sessionId, taskId, agentId);
      const result = await bridge.call<TaskWatchResult>("tasks.unwatch", params);
      const key = taskKey(sessionId, taskId, agentId);
      const current = held.get(key);
      if (current) {
        if (current.count <= 1) held.delete(key);
        else current.count -= 1;
      }
      return result;
    },
    stop(input: { id: string; taskId: string; agentId?: string }): Promise<unknown> {
      requireGrant(granted, "sessions:abort", "tasks.stop");
      return bridge.call("tasks.stop", input);
    },
  };
}

export function createSessionApis(
  bridge: Bridge,
  granted: string[],
  scope: Scope,
  options: Pick<RuntimeOptions, "openSession" | "activeSession">,
): Pick<PluginContext, "sessions" | "tools" | "mcp" | "tasks"> {
  const sessions =
    granted.includes("sessions:approve")
    || granted.includes("sessions:abort")
    || granted.includes("sessions:history")
    || granted.includes("sessions:read")
    || granted.includes("sessions:send")
    ? {
      approve(input: { id: string; interactionId: string; value: unknown; expiresAt?: string | number }) {
        requireGrant(granted, "sessions:approve", "sessions.approve");
        return bridge.call("sessions.approve", input);
      },
      abort(sessionId: string) {
        requireGrant(granted, "sessions:abort", "sessions.abort");
        return bridge.call("sessions.abort", { id: sessionId });
      },
      async open(sessionId: string, callOptions?: BridgeCallOptions): Promise<void> {
        requireGrant(granted, "sessions:read", "sessions.open");
        if (callOptions?.signal?.aborted) {
          throw new PluginError(409, "PLUGIN_ABORTED", "操作已取消");
        }
        const answer = await bridge.call<{ id: string }>("sessions.open", { id: sessionId }, callOptions);
        if (callOptions?.signal?.aborted) {
          throw new PluginError(409, "PLUGIN_ABORTED", "操作已取消");
        }
        if (!options.openSession) throw new PluginError(409, "PLUGIN_SESSION_UNAVAILABLE", "当前宿主不能打开官方会话");
        await options.openSession(answer.id, callOptions);
      },
      activeId(): string {
        requireGrant(granted, "sessions:read", "sessions.activeId");
        return options.activeSession?.() || "";
      },
      async history(input: { id: string; beforeOrdinal?: number; pageSize?: number; agentId?: string }): Promise<SessionHistoryPage> {
        requireGrant(granted, "sessions:history", "sessions.history");
        const page = await bridge.call<SessionHistoryPage>("sessions.history", {
          id: input.id,
          beforeOrdinal: input.beforeOrdinal ?? 0,
          pageSize: input.pageSize ?? 50,
          agentId: input.agentId ?? "main",
        });
        return { ...page, messages: page?.messages ?? [], approvals: page?.approvals ?? [] };
      },
      /**
       * Holds one reference to the session's event stream. The core subscribes
       * to the official stream for the first holder only, so two panes on one
       * session cost one subscription and closing one does not silence the
       * other. Every watch needs exactly one unwatch.
       */
      watch(sessionId: string, watchOptions?: SessionWatchOptions): Promise<{ watching: boolean; sessionId: string }> {
        requireGrant(granted, "sessions:read", "sessions.watch");
        return bridge.call("sessions.watch", sessionWatchParams(sessionId, watchOptions));
      },
      unwatch(sessionId: string, watchOptions?: SessionWatchOptions): Promise<{ watching: boolean; sessionId: string }> {
        requireGrant(granted, "sessions:read", "sessions.unwatch");
        return bridge.call("sessions.unwatch", sessionWatchParams(sessionId, watchOptions));
      },
      prompts(input: SessionPromptsInput): Promise<unknown> {
        requireGrant(granted, "sessions:read", "sessions.prompts");
        return bridge.call("sessions.prompts", input);
      },
      wait(input: SessionWaitInput): Promise<unknown> {
        requireGrant(granted, "sessions:read", "sessions.wait");
        return bridge.call("sessions.wait", input);
      },
      continue(input: SessionContinueInput): Promise<unknown> {
        requireGrant(granted, "sessions:send", "sessions.continue");
        return bridge.call("sessions.continue", input);
      },
    }
    : undefined;

  const tools = granted.includes("sessions:read")
    ? {
      list(input?: { id?: string; sessionId?: string }): Promise<unknown> {
        requireGrant(granted, "sessions:read", "tools.list");
        return bridge.call("tools.list", input ?? {});
      },
    }
    : undefined;

  const mcp = granted.includes("sessions:read") || granted.includes("mcp:probe")
    ? {
      servers(input?: { cwd?: string; id?: string; sessionId?: string }): Promise<unknown> {
        requireGrant(granted, "sessions:read", "mcp.servers");
        return bridge.call("mcp.servers", input ?? {});
      },
      test(input: { name: string; cwd?: string }): Promise<unknown> {
        requireGrant(granted, "mcp:probe", "mcp.test");
        return bridge.call("mcp.test", input);
      },
    }
    : undefined;

  return { sessions, tools, mcp, tasks: createTaskApi(bridge, granted, scope) };
}

function createPlannerApi(bridge: Bridge, activeSession?: () => string) {
  return {
    async threads() {
      const page = await bridge.call<{ items: PlannerThread[] }>("planner.threads");
      return page?.items ?? [];
    },
    async models() {
      const page = await bridge.call<{ items: Array<{ id: string; name: string; providerId?: string }> }>("planner.models");
      return page?.items ?? [];
    },
    async create(input: { title?: string; model: string; preset?: string; sourceSessionId?: string; options?: Record<string, boolean> }) {
      return await bridge.call<PlannerThread>("planner.create", input);
    },
    async get(threadId: string) {
      return bridge.call<PlannerThread>("planner.get", { id: threadId });
    },
    async configure(threadId: string, input: { model: string; preset?: string; options?: Record<string, boolean> }) {
      return bridge.call<PlannerThread>("planner.configure", { id: threadId, ...input });
    },
    async rename(threadId: string, title: string) {
      return bridge.call<PlannerThread>("planner.rename", { id: threadId, title });
    },
    async send(threadId: string, text: string, sourceSessionId?: string) {
      const resolved = sourceSessionId ?? (activeSession?.() || undefined);
      return bridge.call<PlannerThread>("planner.send", { id: threadId, text, sourceSessionId: resolved });
    },
    async retry(threadId: string, revision: number) {
      return bridge.call<PlannerThread>("planner.retry", { id: threadId, revision });
    },
    async stop(threadId: string) {
      return bridge.call<PlannerThread>("planner.stop", { id: threadId });
    },
    async approve(threadId: string, approvalId: string, allow: boolean) {
      return bridge.call<PlannerThread>("planner.approve", { id: threadId, approvalId, allow });
    },
    async remove(threadId: string) {
      return bridge.call("planner.delete", { id: threadId });
    },
  };
}

export function createPlanningApis(
  bridge: Bridge,
  granted: string[],
  options: Pick<RuntimeOptions, "activeSession">,
): Pick<PluginContext, "planner" | "handoff"> {
  const planner = granted.includes("planner:run") ? createPlannerApi(bridge, options.activeSession) : undefined;
  const handoff = granted.includes("handoff")
    ? {
      async preview(input: { targetId?: string; text: string; mode?: string }): Promise<HandoffPreview> {
        return bridge.call<HandoffPreview>("handoff.preview", input);
      },
      async commit(input: { targetId?: string; text: string; mode?: string }): Promise<HandoffResult> {
        return bridge.call<HandoffResult>("handoff.commit", input);
      },
    }
    : undefined;
  return { planner, handoff };
}
