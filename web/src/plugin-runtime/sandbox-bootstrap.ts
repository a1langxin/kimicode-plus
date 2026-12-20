import { createRedactor } from "./context.js";

export function buildSandboxBootstrapScript(nonce = ""): string {
  const nonceLiteral = JSON.stringify(nonce);
  return `(function(){
  "use strict";
  var HANDSHAKE_NONCE = ${nonceLiteral};
  const redact = (${createRedactor.toString()})();
  var port = null;
  var initPayload = null;
  var mountFn = null;
  var mountRegistered = false;
  var started = false;
  var disposed = false;
  var rpcSeq = 0;
  var subSeq = 0;
  var faultSeq = 0;
  var pendingRpcs = new Map();
  var eventSubs = new Map();
  var themeListeners = new Set();
  var cleanups = [];
  var earlyFaults = [];
  var currentTheme = { scheme: "dark", tokens: {} };
  var currentActiveSessionId = "";

  function serializeError(err, fallbackCode) {
    if (err && typeof err === "object") {
      return {
        code: typeof err.code === "string" && err.code ? err.code : (fallbackCode || "PLUGIN_SANDBOX_ERROR"),
        status: typeof err.status === "number" ? err.status : 500,
        message: typeof err.message === "string" && err.message ? err.message : String(err),
        stack: typeof err.stack === "string" ? err.stack : undefined
      };
    }
    return {
      code: fallbackCode || "PLUGIN_SANDBOX_ERROR",
      status: 500,
      message: String(err == null ? (fallbackCode || "Sandbox error") : err)
    };
  }

  function makeRpcError(info) {
    var msg = info && typeof info.message === "string" ? info.message : "Sandbox RPC failed";
    var err = new Error(msg);
    err.name = "PluginError";
    err.code = info && typeof info.code === "string" && info.code ? info.code : "PLUGIN_RPC_ERROR";
    err.status = info && typeof info.status === "number" ? info.status : 500;
    return err;
  }

  function reportFault(err, fallbackCode) {
    if (disposed) return;
    var payload = {
      type: "ekdp:fault",
      nonce: HANDSHAKE_NONCE,
      faultId: "fault-" + (++faultSeq),
      error: serializeError(err, fallbackCode)
    };
    if (port && !disposed) {
      try { port.postMessage(payload); } catch (_) {}
      return;
    }
    earlyFaults.push(payload);
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(payload, "*");
      }
    } catch (_) {}
  }

  function applyTheme(theme) {
    if (!theme || typeof theme !== "object") return;
    var scheme = theme.scheme === "light" ? "light" : "dark";
    var tokens = theme.tokens && typeof theme.tokens === "object" ? Object.assign({}, theme.tokens) : {};
    var previousTokens = currentTheme.tokens;
    currentTheme = { scheme: scheme, tokens: tokens };
    var rootEl = document.documentElement;
    if (rootEl) {
      if (rootEl.dataset) {
        rootEl.dataset.colorScheme = scheme;
        rootEl.dataset.ekdpScheme = scheme;
      }
      if (rootEl.setAttribute) {
        rootEl.setAttribute("data-color-scheme", scheme);
        rootEl.setAttribute("data-ekdp-scheme", scheme);
      }
      if (rootEl.style) {
        rootEl.style.colorScheme = scheme;
        Object.keys(previousTokens).forEach(function(key) {
          if (key.indexOf("--") === 0 && !Object.prototype.hasOwnProperty.call(tokens, key) && rootEl.style.removeProperty) {
            rootEl.style.removeProperty(key);
          }
        });
        var keys = Object.keys(tokens);
        for (var i = 0; i < keys.length; i += 1) {
          var key = keys[i];
          if (key.indexOf("--") === 0) {
            rootEl.style.setProperty(key, String(tokens[key]));
          }
        }
      }
    }
    themeListeners.forEach(function(listener) {
      try { listener({ scheme: scheme, tokens: Object.assign({}, tokens) }); } catch (_) {}
    });
  }

  function callRpc(method, params) {
    if (disposed || !port) {
      return Promise.reject(makeRpcError({ code: "PLUGIN_SANDBOX_DISPOSED", status: 409, message: "沙箱通道未就绪或已销毁" }));
    }
    var callId = "rpc-" + (++rpcSeq);
    return new Promise(function(resolve, reject) {
      pendingRpcs.set(callId, { resolve: resolve, reject: reject });
      try {
        port.postMessage({ type: "ekdp:rpc", callId: callId, method: method, params: params || {} });
      } catch (err) {
        pendingRpcs.delete(callId);
        reject(err);
      }
    });
  }

  function addCleanup(cleanup) {
    if (!cleanup) return;
    if (typeof cleanup === "function") {
      if (disposed) { try { cleanup(); } catch (_) {} return; }
      cleanups.push(cleanup);
    } else if (typeof cleanup === "object" && typeof cleanup.dispose === "function") {
      var fn = function() { cleanup.dispose(); };
      if (disposed) { try { fn(); } catch (_) {} return; }
      cleanups.push(fn);
    }
  }

  function disposeSandbox() {
    if (disposed) return;
    disposed = true;
    var cancelErr = makeRpcError({ code: "PLUGIN_SANDBOX_DISPOSED", status: 409, message: "沙箱已销毁" });
    pendingRpcs.forEach(function(entry) {
      try { entry.reject(cancelErr); } catch (_) {}
    });
    pendingRpcs.clear();
    eventSubs.clear();
    themeListeners.clear();
    for (var i = cleanups.length - 1; i >= 0; i -= 1) {
      try { cleanups[i](); } catch (_) {}
    }
    cleanups.length = 0;
    if (port) {
      try { port.postMessage({ type: "ekdp:disposed" }); } catch (_) {}
      try { port.onmessage = null; } catch (_) {}
      try { if (typeof port.close === "function") port.close(); } catch (_) {}
      port = null;
    }
  }

  function createSandboxContext(init) {
    var granted = Array.isArray(init.granted) ? init.granted.slice() : [];
    var hasGrant = function(cap) { return granted.indexOf(cap) >= 0; };
    var hasNet = granted.some(function(cap) { return typeof cap === "string" && cap.indexOf("net:") === 0; });

    var storageApi = {
      get: function(key) { return callRpc("storage.get", { key: key }); },
      set: function(key, value) { return callRpc("storage.set", { key: key, value: value }).then(function() {}); },
      delete: function(key) { return callRpc("storage.delete", { key: key }).then(function() {}); },
      list: function(prefix) { return callRpc("storage.list", { prefix: prefix || "" }); },
      claimLease: function(key, owner, ttlMs) { return callRpc("storage.claimLease", { key: key, owner: owner, ttlMs: ttlMs }); },
      renewLease: function(key, owner, ttlMs) { return callRpc("storage.renewLease", { key: key, owner: owner, ttlMs: ttlMs }); },
      releaseLease: function(key, owner) { return callRpc("storage.releaseLease", { key: key, owner: owner }); },
      compareAndSet: function(key, expected, value) {
        return callRpc("storage.compareAndSet", {
          key: key,
          expectedExists: expected !== undefined,
          expected: expected,
          value: value,
        });
      }
    };
    if (hasGrant("storage:blob")) {
      storageApi.blobs = {
        put: function(input) { return callRpc("storage.blobs.put", input || {}); },
        get: function(id) { return callRpc("storage.blobs.get", { id: id }); },
        delete: function(id) { return callRpc("storage.blobs.delete", { id: id }); },
        list: function(prefix) { return callRpc("storage.blobs.list", { prefix: prefix || "" }); },
        importZip: function(input) { return callRpc("storage.blobs.importZip", input || {}); }
      };
    }

    var netApi = {
      fetch: function(url, reqInit) { return callRpc("net.fetch", { url: url, init: reqInit }); }
    };
    if (hasNet && hasGrant("storage:blob")) {
      netApi.download = function(url, reqInit) { return callRpc("net.download", { url: url, init: reqInit }); };
    }

    var ctx = {
      redact,
      plugin: Object.freeze({
        id: init.plugin && init.plugin.id ? String(init.plugin.id) : "",
        version: init.plugin && init.plugin.version ? String(init.plugin.version) : "",
        dataVersion: init.plugin && typeof init.plugin.dataVersion === "number" ? init.plugin.dataVersion : 2,
        surface: init.plugin && init.plugin.surface === "popout" ? "popout" : "host"
      }),
      slot: typeof init.slot === "string" ? init.slot : "",
      entryId: typeof init.entryId === "string" ? init.entryId : "",
      granted: Object.freeze(granted),
      core: {
        request: function(action, params) { return callRpc("core.request", { action: action, params: params }); }
      },
      activeSessionId: function() { return currentActiveSessionId; },
      getActiveSessionId: function() {
        return callRpc("activeSessionId", {}).then(function(id) {
          currentActiveSessionId = typeof id === "string" ? id : "";
          return currentActiveSessionId;
        });
      },
      sessions: {
        open: function(sessionId) { return callRpc("sessions.open", { id: String(sessionId == null ? "" : sessionId) }); }
      },
      events: {
        on: function(name, listener) {
          var subId = "sub-" + (++subSeq);
          eventSubs.set(subId, { name: name, listener: listener });
          callRpc("events.subscribe", { name: name, subId: subId }).catch(function() {
            eventSubs.delete(subId);
          });
          return {
            dispose: function() {
              if (!eventSubs.delete(subId)) return;
              callRpc("events.unsubscribe", { subId: subId }).catch(function() {});
            }
          };
        }
      },
      ui: {
        theme: function() {
          return { scheme: currentTheme.scheme, tokens: Object.assign({}, currentTheme.tokens) };
        },
        onThemeChange: function(listener) {
          themeListeners.add(listener);
          return { dispose: function() { themeListeners.delete(listener); } };
        },
        exportTextFile: function(input) {
          return callRpc("ui.exportTextFile", {
            filename: input && typeof input === "object" ? String(input.filename == null ? "" : input.filename) : "",
            content: input && typeof input === "object" ? String(input.content == null ? "" : input.content) : "",
            mimeType: input && typeof input === "object" ? String(input.mimeType == null ? "" : input.mimeType) : ""
          });
        },
        copyText: function(text) { return callRpc("ui.copyText", { text: String(text == null ? "" : text) }); }
      },
      net: netApi,
      storage: storageApi,
      log: function(level, message) {
        callRpc("log", { level: level, message: String(message == null ? "" : message) }).catch(function() {});
      },
      onDispose: function(cleanup) { addCleanup(cleanup); }
    };

    if (init.host) {
      Object.defineProperty(ctx, "host", {
        enumerable: true,
        value: Object.freeze({
          version: init.host.version,
          features: Object.freeze(init.host.features.slice())
        })
      });
    }

    if (hasGrant("commands")) {
      ctx.commands = {
        list: function() { return callRpc("commands.list", {}); },
        invoke: function(name, args) { return callRpc("commands.invoke", { name: name, args: args }); }
      };
    }
    if (init.assets) {
      ctx.assets = {
        readText: function(assetPath) {
          return callRpc("assets.readText", { path: String(assetPath == null ? "" : assetPath) });
        },
        readDataURL: function(assetPath, mimeType) {
          return callRpc("assets.readDataURL", {
            path: String(assetPath == null ? "" : assetPath),
            mimeType: String(mimeType == null ? "" : mimeType)
          });
        }
      };
    }

    return ctx;
  }

  function tryStart() {
    if (started || disposed || !port || !initPayload || !mountRegistered) return;
    started = true;
    var root = document.getElementById("ekdp-sandbox-root") || document.body;
    if (typeof mountFn !== "function") {
      reportFault(
        Object.assign(new Error("沙箱插件未导出 mount(ctx, root)"), {
          code: "PLUGIN_SANDBOX_ENTRY_INVALID",
          status: 400
        }),
        "PLUGIN_SANDBOX_ENTRY_INVALID"
      );
      return;
    }
    var ctx = createSandboxContext(initPayload);
    Promise.resolve()
      .then(function() { return mountFn(ctx, root); })
      .then(function(cleanup) {
        if (disposed) {
          addCleanup(cleanup);
          return;
        }
        addCleanup(cleanup);
        if (port) {
          try { port.postMessage({ type: "ekdp:mounted" }); } catch (_) {}
        }
      })
      .catch(function(err) {
        reportFault(err, "PLUGIN_SANDBOX_MOUNT_FAILED");
      });
  }

  function onPortMessage(event) {
    var msg = event && event.data;
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "ekdp:rpc-result") {
      var entry = pendingRpcs.get(msg.callId);
      if (!entry) return;
      pendingRpcs.delete(msg.callId);
      if (msg.ok) entry.resolve(msg.value);
      else entry.reject(makeRpcError(msg.error));
      return;
    }
    if (msg.type === "ekdp:theme") {
      applyTheme(msg.theme);
      return;
    }
    if (msg.type === "ekdp:event") {
      var sub = eventSubs.get(msg.subId);
      if (!sub || typeof sub.listener !== "function") return;
      try {
        sub.listener(msg.payload);
      } catch (err) {
        reportFault(err, "PLUGIN_SANDBOX_EVENT_ERROR");
      }
      return;
    }
    if (msg.type === "ekdp:dispose") {
      disposeSandbox();
    }
  }

  function onWindowMessage(event) {
    if (!event || event.source !== window.parent) return;
    var msg = event.data;
    if (!msg || typeof msg !== "object" || msg.type !== "ekdp:init") return;
    if (HANDSHAKE_NONCE && msg.nonce !== HANDSHAKE_NONCE) return;
    if (!event.ports || !event.ports[0] || port || disposed) return;
    window.removeEventListener("message", onWindowMessage);
    port = event.ports[0];
    initPayload = msg;
    currentActiveSessionId = typeof msg.activeSessionId === "string" ? msg.activeSessionId : "";
    port.onmessage = onPortMessage;
    if (typeof port.start === "function") port.start();
    if (msg.theme) applyTheme(msg.theme);
    while (earlyFaults.length > 0) {
      var queued = earlyFaults.shift();
      try { port.postMessage(queued); } catch (_) {}
    }
    tryStart();
  }

  window.addEventListener("error", function(event) {
    reportFault(event.error || new Error(event.message || "Sandbox uncaught error"), "PLUGIN_SANDBOX_ERROR");
  });
  window.addEventListener("unhandledrejection", function(event) {
    reportFault(event.reason, "PLUGIN_SANDBOX_REJECTION");
  });
  window.addEventListener("message", onWindowMessage);

  window.__ekdpSandboxReady = function(fn) {
    if (typeof fn === "function") {
      mountFn = fn;
    } else if (typeof globalThis.__ekdpMount === "function") {
      mountFn = globalThis.__ekdpMount;
    }
    mountRegistered = true;
    tryStart();
  };

  try {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: "ekdp:boot", nonce: HANDSHAKE_NONCE }, "*");
    }
  } catch (_) {}
})();`;
}
