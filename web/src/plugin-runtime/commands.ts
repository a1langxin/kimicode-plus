import type { ActivationInstance, LazyEntryState } from "./activation-state.js";
import type { Bridge } from "./bridge.js";
import { PluginError, type CommandInfo } from "./context.js";
import type { ActivePlugin, LazyPluginRegistration, RuntimeOptions } from "./runtime-types.js";
import type { Scope } from "./scope.js";

interface CommandLifecycle {
  isInstanceLive(instance: ActivationInstance): boolean;
  currentGeneration: ReadonlyMap<string, number>;
  activationForCommand(id: string): Promise<ActivePlugin> | undefined;
}

interface LocalCommand {
  ownerId: string;
  command: string;
  title?: string;
}

export function createCommands(options: Pick<RuntimeOptions, "commandHost">, lifecycle: CommandLifecycle) {
  const { isInstanceLive, currentGeneration, activationForCommand } = lifecycle;
  // A registration with just a new title must leave the current callback intact.
  const localCommands = new Map<string, LocalCommand>();
  // Command bodies live here, keyed by owner and name. Go owns the registry and
  // the authorization; this map is the actual code, and it only ever holds
  // functions the owning plugin registered in its own scope.
  const handlers = new Map<string, (args: unknown) => unknown>();

  function remember(scope: Scope, entry: LocalCommand, shouldRelease?: () => boolean) {
    const key = `${entry.ownerId}:${entry.command}`;
    localCommands.set(key, entry);
    scope.add(() => {
      if (shouldRelease && !shouldRelease()) return;
      if (localCommands.get(key) === entry) localCommands.delete(key);
    });
    return key;
  }

  function forPlugin(pluginId: string, token: string, instance: ActivationInstance, bridge: Bridge) {
    const { scope } = instance;
    return {
      async register(name: string, input?: { title?: string; run?: (args: unknown) => unknown }): Promise<CommandInfo> {
        const assertLive = () => {
          if (!isInstanceLive(instance)) throw new PluginError(409, "PLUGIN_DISABLED", "插件已停用");
        };
        assertLive();
        const registered = await bridge.call<CommandInfo>("commands.register", { name, title: input?.title });
        assertLive();
        await options.commandHost?.register(pluginId, registered.name, token);
        assertLive();
        const key = remember(scope, { ownerId: pluginId, command: registered.name, title: registered.title ?? input?.title });
        const handler = input?.run;
        if (typeof handler === "function") {
          // Re-registering a command lets a plugin replace its own callback.
          // The cleanup checks identity, so the old registration releasing
          // cannot delete a callback that replaced it.
          handlers.set(key, handler);
          scope.add(() => {
            if (handlers.get(key) === handler) handlers.delete(key);
          });
        }
        return registered;
      },
      async unregister(name: string): Promise<boolean> {
        const canonicalName = name.trim();
        const key = `${pluginId}:${canonicalName}`;
        const registration = localCommands.get(key);
        const replaced = () => currentGeneration.has(pluginId) && currentGeneration.get(pluginId) !== instance.generation;
        if (replaced()) return false;
        const result = await bridge.call<{ removed: boolean }>("commands.unregister", { name });
        const current = localCommands.get(key);
        if (replaced() || (current && current !== registration)) return Boolean(result?.removed);
        handlers.delete(key);
        localCommands.delete(key);
        await options.commandHost?.unregister(pluginId, canonicalName, token);
        return Boolean(result?.removed);
      },
      async list(): Promise<CommandInfo[]> {
        const page = await bridge.call<{ items: CommandInfo[] }>("commands.list");
        return page?.items ?? [];
      },
      async invoke(name: string, args?: unknown) {
        if (!isInstanceLive(instance)) throw new PluginError(409, "PLUGIN_DISABLED", "插件已停用");
        if (options.commandHost) return options.commandHost.invoke(pluginId, name, args ?? null, token);
        // The core decides who owns the command, whether that owner is running
        // and whether this caller may reach it. Only then is a body looked up,
        // and only in the owner's own scope: a local handler missing there is a
        // truthful failure, never a fabricated success.
        const target = await bridge.call<{ command: string; ownerId: string; owner: string; title?: string; args?: unknown }>(
          "commands.invoke",
          { command: name, args: args ?? null },
        );
        return invokeLocal(target);
      },
    };
  }

  async function invokeLocal(target: { command: string; ownerId?: string; args?: unknown }): Promise<unknown> {
    const commandName = typeof target?.command === "string" ? target.command.trim() : "";
    let ownerId = typeof target?.ownerId === "string" ? target.ownerId.trim() : "";
    if (!ownerId && commandName) {
      const matches: string[] = [];
      for (const entry of localCommands.values()) {
        if (entry.command === commandName) matches.push(entry.ownerId);
      }
      if (matches.length === 1) {
        ownerId = matches[0]!;
      }
    }
    if (!ownerId) throw new PluginError(502, "PLUGIN_COMMAND_PROTOCOL", "核心没有返回命令归属");
    const key = `${ownerId}:${commandName}`;
    if (!handlers.has(key)) {
      const activation = activationForCommand(ownerId);
      if (activation) await activation;
    }
    const handler = handlers.get(key);
    if (!handler) {
      throw new PluginError(409, "PLUGIN_COMMAND_UNAVAILABLE", `命令 ${commandName} 在宿主端没有可执行实现`);
    }
    return await handler(target.args ?? null);
  }

  function registerPlaceholders(
    id: string,
    state: LazyEntryState,
    contributes: LazyPluginRegistration["contributes"],
    isCurrent: () => boolean,
    shouldRelease: () => boolean,
    report: (error: unknown, token: string) => void,
  ) {
    const { registration, placeholderScope } = state;
    if (!contributes?.commands?.length || !registration.granted.includes("commands")) return;
    const commandNames: string[] = [];
    for (const cmd of contributes.commands) {
      if (!cmd?.id) continue;
      commandNames.push(cmd.id);
      remember(placeholderScope, { ownerId: id, command: cmd.id, title: cmd.title }, shouldRelease);
    }
    if (!options.commandHost || commandNames.length === 0) return;

    const missingToken = () => new PluginError(401, "PLUGIN_TOKEN_UNAVAILABLE", `懒加载插件 ${id} 缺少令牌，无法注册命令`);
    const registerWithToken = (resolvedToken: string) => {
      const tasks: Promise<unknown>[] = [];
      for (const name of commandNames) {
        if (!isCurrent()) break;
        tasks.push(Promise.resolve(options.commandHost!.register(id, name, resolvedToken)).then(() => {
          placeholderScope.add(() => {
            if (!shouldRelease()) return;
            if (currentGeneration.has(id) && currentGeneration.get(id) !== state.generation) return;
            void options.commandHost!.unregister(id, name, resolvedToken).catch(error => report(error, resolvedToken));
          });
        }));
      }
      return Promise.all(tasks).then(() => undefined);
    };
    if (registration.token) {
      const capturedToken = registration.token;
      void registerWithToken(capturedToken).catch(error => {
        if (isCurrent()) report(error, capturedToken);
      });
    } else if (typeof registration.resolveToken === "function") {
      void (async () => {
        const resolvedToken = await registration.resolveToken!();
        if (!isCurrent()) return;
        if (!resolvedToken) throw missingToken();
        registration.token = resolvedToken;
        await registerWithToken(resolvedToken);
      })().catch(error => {
        if (isCurrent()) report(error, registration.token ?? "");
      });
    } else {
      report(missingToken(), "");
    }
  }

  return {
    forPlugin,
    registerPlaceholders,
    invokeLocal,
    listCommands: () => [...localCommands.values()].map(item => ({ ...item })),
    release(id: string) {
      for (const key of [...localCommands.keys()]) {
        if (key.startsWith(`${id}:`)) localCommands.delete(key);
      }
    },
  };
}
