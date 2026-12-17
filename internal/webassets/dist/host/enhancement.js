var xu = { exports: {} }, Ai = {};
var $h;
function tv() {
  if ($h) return Ai;
  $h = 1;
  var a = /* @__PURE__ */ Symbol.for("react.transitional.element"), i = /* @__PURE__ */ Symbol.for("react.fragment");
  function r(o, d, f) {
    var h = null;
    if (f !== void 0 && (h = "" + f), d.key !== void 0 && (h = "" + d.key), "key" in d) {
      f = {};
      for (var y in d)
        y !== "key" && (f[y] = d[y]);
    } else f = d;
    return d = f.ref, {
      $$typeof: a,
      type: o,
      key: h,
      ref: d !== void 0 ? d : null,
      props: f
    };
  }
  return Ai.Fragment = i, Ai.jsx = r, Ai.jsxs = r, Ai;
}
var Xh;
function nv() {
  return Xh || (Xh = 1, xu.exports = tv()), xu.exports;
}
var s = nv(), Su = { exports: {} }, Ei = {}, wu = { exports: {} }, ju = {};
var Zh;
function av() {
  return Zh || (Zh = 1, (function(a) {
    function i(q, I) {
      var M = q.length;
      q.push(I);
      e: for (; 0 < M; ) {
        var se = M - 1 >>> 1, ue = q[se];
        if (0 < d(ue, I))
          q[se] = I, q[M] = ue, M = se;
        else break e;
      }
    }
    function r(q) {
      return q.length === 0 ? null : q[0];
    }
    function o(q) {
      if (q.length === 0) return null;
      var I = q[0], M = q.pop();
      if (M !== I) {
        q[0] = M;
        e: for (var se = 0, ue = q.length, R = ue >>> 1; se < R; ) {
          var Y = 2 * (se + 1) - 1, P = q[Y], W = Y + 1, J = q[W];
          if (0 > d(P, M))
            W < ue && 0 > d(J, P) ? (q[se] = J, q[W] = M, se = W) : (q[se] = P, q[Y] = M, se = Y);
          else if (W < ue && 0 > d(J, M))
            q[se] = J, q[W] = M, se = W;
          else break e;
        }
      }
      return I;
    }
    function d(q, I) {
      var M = q.sortIndex - I.sortIndex;
      return M !== 0 ? M : q.id - I.id;
    }
    if (a.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
      var f = performance;
      a.unstable_now = function() {
        return f.now();
      };
    } else {
      var h = Date, y = h.now();
      a.unstable_now = function() {
        return h.now() - y;
      };
    }
    var p = [], m = [], k = 1, w = null, S = 3, x = !1, A = !1, B = !1, X = !1, v = typeof setTimeout == "function" ? setTimeout : null, b = typeof clearTimeout == "function" ? clearTimeout : null, E = typeof setImmediate < "u" ? setImmediate : null;
    function T(q) {
      for (var I = r(m); I !== null; ) {
        if (I.callback === null) o(m);
        else if (I.startTime <= q)
          o(m), I.sortIndex = I.expirationTime, i(p, I);
        else break;
        I = r(m);
      }
    }
    function U(q) {
      if (B = !1, T(q), !A)
        if (r(p) !== null)
          A = !0, N || (N = !0, Z());
        else {
          var I = r(m);
          I !== null && H(U, I.startTime - q);
        }
    }
    var N = !1, C = -1, z = 5, $ = -1;
    function F() {
      return X ? !0 : !(a.unstable_now() - $ < z);
    }
    function D() {
      if (X = !1, N) {
        var q = a.unstable_now();
        $ = q;
        var I = !0;
        try {
          e: {
            A = !1, B && (B = !1, b(C), C = -1), x = !0;
            var M = S;
            try {
              t: {
                for (T(q), w = r(p); w !== null && !(w.expirationTime > q && F()); ) {
                  var se = w.callback;
                  if (typeof se == "function") {
                    w.callback = null, S = w.priorityLevel;
                    var ue = se(
                      w.expirationTime <= q
                    );
                    if (q = a.unstable_now(), typeof ue == "function") {
                      w.callback = ue, T(q), I = !0;
                      break t;
                    }
                    w === r(p) && o(p), T(q);
                  } else o(p);
                  w = r(p);
                }
                if (w !== null) I = !0;
                else {
                  var R = r(m);
                  R !== null && H(
                    U,
                    R.startTime - q
                  ), I = !1;
                }
              }
              break e;
            } finally {
              w = null, S = M, x = !1;
            }
            I = void 0;
          }
        } finally {
          I ? Z() : N = !1;
        }
      }
    }
    var Z;
    if (typeof E == "function")
      Z = function() {
        E(D);
      };
    else if (typeof MessageChannel < "u") {
      var L = new MessageChannel(), _ = L.port2;
      L.port1.onmessage = D, Z = function() {
        _.postMessage(null);
      };
    } else
      Z = function() {
        v(D, 0);
      };
    function H(q, I) {
      C = v(function() {
        q(a.unstable_now());
      }, I);
    }
    a.unstable_IdlePriority = 5, a.unstable_ImmediatePriority = 1, a.unstable_LowPriority = 4, a.unstable_NormalPriority = 3, a.unstable_Profiling = null, a.unstable_UserBlockingPriority = 2, a.unstable_cancelCallback = function(q) {
      q.callback = null;
    }, a.unstable_forceFrameRate = function(q) {
      0 > q || 125 < q ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : z = 0 < q ? Math.floor(1e3 / q) : 5;
    }, a.unstable_getCurrentPriorityLevel = function() {
      return S;
    }, a.unstable_next = function(q) {
      switch (S) {
        case 1:
        case 2:
        case 3:
          var I = 3;
          break;
        default:
          I = S;
      }
      var M = S;
      S = I;
      try {
        return q();
      } finally {
        S = M;
      }
    }, a.unstable_requestPaint = function() {
      X = !0;
    }, a.unstable_runWithPriority = function(q, I) {
      switch (q) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          q = 3;
      }
      var M = S;
      S = q;
      try {
        return I();
      } finally {
        S = M;
      }
    }, a.unstable_scheduleCallback = function(q, I, M) {
      var se = a.unstable_now();
      switch (typeof M == "object" && M !== null ? (M = M.delay, M = typeof M == "number" && 0 < M ? se + M : se) : M = se, q) {
        case 1:
          var ue = -1;
          break;
        case 2:
          ue = 250;
          break;
        case 5:
          ue = 1073741823;
          break;
        case 4:
          ue = 1e4;
          break;
        default:
          ue = 5e3;
      }
      return ue = M + ue, q = {
        id: k++,
        callback: I,
        priorityLevel: q,
        startTime: M,
        expirationTime: ue,
        sortIndex: -1
      }, M > se ? (q.sortIndex = M, i(m, q), r(p) === null && q === r(m) && (B ? (b(C), C = -1) : B = !0, H(U, M - se))) : (q.sortIndex = ue, i(p, q), A || x || (A = !0, N || (N = !0, Z()))), q;
    }, a.unstable_shouldYield = F, a.unstable_wrapCallback = function(q) {
      var I = S;
      return function() {
        var M = S;
        S = I;
        try {
          return q.apply(this, arguments);
        } finally {
          S = M;
        }
      };
    };
  })(ju)), ju;
}
var Qh;
function lv() {
  return Qh || (Qh = 1, wu.exports = av()), wu.exports;
}
var Nu = { exports: {} }, De = {};
var Ph;
function sv() {
  if (Ph) return De;
  Ph = 1;
  var a = /* @__PURE__ */ Symbol.for("react.transitional.element"), i = /* @__PURE__ */ Symbol.for("react.portal"), r = /* @__PURE__ */ Symbol.for("react.fragment"), o = /* @__PURE__ */ Symbol.for("react.strict_mode"), d = /* @__PURE__ */ Symbol.for("react.profiler"), f = /* @__PURE__ */ Symbol.for("react.consumer"), h = /* @__PURE__ */ Symbol.for("react.context"), y = /* @__PURE__ */ Symbol.for("react.forward_ref"), p = /* @__PURE__ */ Symbol.for("react.suspense"), m = /* @__PURE__ */ Symbol.for("react.memo"), k = /* @__PURE__ */ Symbol.for("react.lazy"), w = /* @__PURE__ */ Symbol.for("react.activity"), S = Symbol.iterator;
  function x(R) {
    return R === null || typeof R != "object" ? null : (R = S && R[S] || R["@@iterator"], typeof R == "function" ? R : null);
  }
  var A = {
    isMounted: function() {
      return !1;
    },
    enqueueForceUpdate: function() {
    },
    enqueueReplaceState: function() {
    },
    enqueueSetState: function() {
    }
  }, B = Object.assign, X = {};
  function v(R, Y, P) {
    this.props = R, this.context = Y, this.refs = X, this.updater = P || A;
  }
  v.prototype.isReactComponent = {}, v.prototype.setState = function(R, Y) {
    if (typeof R != "object" && typeof R != "function" && R != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, R, Y, "setState");
  }, v.prototype.forceUpdate = function(R) {
    this.updater.enqueueForceUpdate(this, R, "forceUpdate");
  };
  function b() {
  }
  b.prototype = v.prototype;
  function E(R, Y, P) {
    this.props = R, this.context = Y, this.refs = X, this.updater = P || A;
  }
  var T = E.prototype = new b();
  T.constructor = E, B(T, v.prototype), T.isPureReactComponent = !0;
  var U = Array.isArray;
  function N() {
  }
  var C = { H: null, A: null, T: null, S: null }, z = Object.prototype.hasOwnProperty;
  function $(R, Y, P) {
    var W = P.ref;
    return {
      $$typeof: a,
      type: R,
      key: Y,
      ref: W !== void 0 ? W : null,
      props: P
    };
  }
  function F(R, Y) {
    return $(R.type, Y, R.props);
  }
  function D(R) {
    return typeof R == "object" && R !== null && R.$$typeof === a;
  }
  function Z(R) {
    var Y = { "=": "=0", ":": "=2" };
    return "$" + R.replace(/[=:]/g, function(P) {
      return Y[P];
    });
  }
  var L = /\/+/g;
  function _(R, Y) {
    return typeof R == "object" && R !== null && R.key != null ? Z("" + R.key) : Y.toString(36);
  }
  function H(R) {
    switch (R.status) {
      case "fulfilled":
        return R.value;
      case "rejected":
        throw R.reason;
      default:
        switch (typeof R.status == "string" ? R.then(N, N) : (R.status = "pending", R.then(
          function(Y) {
            R.status === "pending" && (R.status = "fulfilled", R.value = Y);
          },
          function(Y) {
            R.status === "pending" && (R.status = "rejected", R.reason = Y);
          }
        )), R.status) {
          case "fulfilled":
            return R.value;
          case "rejected":
            throw R.reason;
        }
    }
    throw R;
  }
  function q(R, Y, P, W, J) {
    var pe = typeof R;
    (pe === "undefined" || pe === "boolean") && (R = null);
    var ge = !1;
    if (R === null) ge = !0;
    else
      switch (pe) {
        case "bigint":
        case "string":
        case "number":
          ge = !0;
          break;
        case "object":
          switch (R.$$typeof) {
            case a:
            case i:
              ge = !0;
              break;
            case k:
              return ge = R._init, q(
                ge(R._payload),
                Y,
                P,
                W,
                J
              );
          }
      }
    if (ge)
      return J = J(R), ge = W === "" ? "." + _(R, 0) : W, U(J) ? (P = "", ge != null && (P = ge.replace(L, "$&/") + "/"), q(J, Y, P, "", function(Le) {
        return Le;
      })) : J != null && (D(J) && (J = F(
        J,
        P + (J.key == null || R && R.key === J.key ? "" : ("" + J.key).replace(
          L,
          "$&/"
        ) + "/") + ge
      )), Y.push(J)), 1;
    ge = 0;
    var le = W === "" ? "." : W + ":";
    if (U(R))
      for (var ke = 0; ke < R.length; ke++)
        W = R[ke], pe = le + _(W, ke), ge += q(
          W,
          Y,
          P,
          pe,
          J
        );
    else if (ke = x(R), typeof ke == "function")
      for (R = ke.call(R), ke = 0; !(W = R.next()).done; )
        W = W.value, pe = le + _(W, ke++), ge += q(
          W,
          Y,
          P,
          pe,
          J
        );
    else if (pe === "object") {
      if (typeof R.then == "function")
        return q(
          H(R),
          Y,
          P,
          W,
          J
        );
      throw Y = String(R), Error(
        "Objects are not valid as a React child (found: " + (Y === "[object Object]" ? "object with keys {" + Object.keys(R).join(", ") + "}" : Y) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return ge;
  }
  function I(R, Y, P) {
    if (R == null) return R;
    var W = [], J = 0;
    return q(R, W, "", "", function(pe) {
      return Y.call(P, pe, J++);
    }), W;
  }
  function M(R) {
    if (R._status === -1) {
      var Y = R._result;
      Y = Y(), Y.then(
        function(P) {
          (R._status === 0 || R._status === -1) && (R._status = 1, R._result = P);
        },
        function(P) {
          (R._status === 0 || R._status === -1) && (R._status = 2, R._result = P);
        }
      ), R._status === -1 && (R._status = 0, R._result = Y);
    }
    if (R._status === 1) return R._result.default;
    throw R._result;
  }
  var se = typeof reportError == "function" ? reportError : function(R) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var Y = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof R == "object" && R !== null && typeof R.message == "string" ? String(R.message) : String(R),
        error: R
      });
      if (!window.dispatchEvent(Y)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", R);
      return;
    }
    console.error(R);
  }, ue = {
    map: I,
    forEach: function(R, Y, P) {
      I(
        R,
        function() {
          Y.apply(this, arguments);
        },
        P
      );
    },
    count: function(R) {
      var Y = 0;
      return I(R, function() {
        Y++;
      }), Y;
    },
    toArray: function(R) {
      return I(R, function(Y) {
        return Y;
      }) || [];
    },
    only: function(R) {
      if (!D(R))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return R;
    }
  };
  return De.Activity = w, De.Children = ue, De.Component = v, De.Fragment = r, De.Profiler = d, De.PureComponent = E, De.StrictMode = o, De.Suspense = p, De.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = C, De.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(R) {
      return C.H.useMemoCache(R);
    }
  }, De.cache = function(R) {
    return function() {
      return R.apply(null, arguments);
    };
  }, De.cacheSignal = function() {
    return null;
  }, De.cloneElement = function(R, Y, P) {
    if (R == null)
      throw Error(
        "The argument must be a React element, but you passed " + R + "."
      );
    var W = B({}, R.props), J = R.key;
    if (Y != null)
      for (pe in Y.key !== void 0 && (J = "" + Y.key), Y)
        !z.call(Y, pe) || pe === "key" || pe === "__self" || pe === "__source" || pe === "ref" && Y.ref === void 0 || (W[pe] = Y[pe]);
    var pe = arguments.length - 2;
    if (pe === 1) W.children = P;
    else if (1 < pe) {
      for (var ge = Array(pe), le = 0; le < pe; le++)
        ge[le] = arguments[le + 2];
      W.children = ge;
    }
    return $(R.type, J, W);
  }, De.createContext = function(R) {
    return R = {
      $$typeof: h,
      _currentValue: R,
      _currentValue2: R,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, R.Provider = R, R.Consumer = {
      $$typeof: f,
      _context: R
    }, R;
  }, De.createElement = function(R, Y, P) {
    var W, J = {}, pe = null;
    if (Y != null)
      for (W in Y.key !== void 0 && (pe = "" + Y.key), Y)
        z.call(Y, W) && W !== "key" && W !== "__self" && W !== "__source" && (J[W] = Y[W]);
    var ge = arguments.length - 2;
    if (ge === 1) J.children = P;
    else if (1 < ge) {
      for (var le = Array(ge), ke = 0; ke < ge; ke++)
        le[ke] = arguments[ke + 2];
      J.children = le;
    }
    if (R && R.defaultProps)
      for (W in ge = R.defaultProps, ge)
        J[W] === void 0 && (J[W] = ge[W]);
    return $(R, pe, J);
  }, De.createRef = function() {
    return { current: null };
  }, De.forwardRef = function(R) {
    return { $$typeof: y, render: R };
  }, De.isValidElement = D, De.lazy = function(R) {
    return {
      $$typeof: k,
      _payload: { _status: -1, _result: R },
      _init: M
    };
  }, De.memo = function(R, Y) {
    return {
      $$typeof: m,
      type: R,
      compare: Y === void 0 ? null : Y
    };
  }, De.startTransition = function(R) {
    var Y = C.T, P = {};
    C.T = P;
    try {
      var W = R(), J = C.S;
      J !== null && J(P, W), typeof W == "object" && W !== null && typeof W.then == "function" && W.then(N, se);
    } catch (pe) {
      se(pe);
    } finally {
      Y !== null && P.types !== null && (Y.types = P.types), C.T = Y;
    }
  }, De.unstable_useCacheRefresh = function() {
    return C.H.useCacheRefresh();
  }, De.use = function(R) {
    return C.H.use(R);
  }, De.useActionState = function(R, Y, P) {
    return C.H.useActionState(R, Y, P);
  }, De.useCallback = function(R, Y) {
    return C.H.useCallback(R, Y);
  }, De.useContext = function(R) {
    return C.H.useContext(R);
  }, De.useDebugValue = function() {
  }, De.useDeferredValue = function(R, Y) {
    return C.H.useDeferredValue(R, Y);
  }, De.useEffect = function(R, Y) {
    return C.H.useEffect(R, Y);
  }, De.useEffectEvent = function(R) {
    return C.H.useEffectEvent(R);
  }, De.useId = function() {
    return C.H.useId();
  }, De.useImperativeHandle = function(R, Y, P) {
    return C.H.useImperativeHandle(R, Y, P);
  }, De.useInsertionEffect = function(R, Y) {
    return C.H.useInsertionEffect(R, Y);
  }, De.useLayoutEffect = function(R, Y) {
    return C.H.useLayoutEffect(R, Y);
  }, De.useMemo = function(R, Y) {
    return C.H.useMemo(R, Y);
  }, De.useOptimistic = function(R, Y) {
    return C.H.useOptimistic(R, Y);
  }, De.useReducer = function(R, Y, P) {
    return C.H.useReducer(R, Y, P);
  }, De.useRef = function(R) {
    return C.H.useRef(R);
  }, De.useState = function(R) {
    return C.H.useState(R);
  }, De.useSyncExternalStore = function(R, Y, P) {
    return C.H.useSyncExternalStore(
      R,
      Y,
      P
    );
  }, De.useTransition = function() {
    return C.H.useTransition();
  }, De.version = "19.2.9", De;
}
var Fh;
function ld() {
  return Fh || (Fh = 1, Nu.exports = sv()), Nu.exports;
}
var Au = { exports: {} }, Zt = {};
var Jh;
function iv() {
  if (Jh) return Zt;
  Jh = 1;
  var a = ld();
  function i(p) {
    var m = "https://react.dev/errors/" + p;
    if (1 < arguments.length) {
      m += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var k = 2; k < arguments.length; k++)
        m += "&args[]=" + encodeURIComponent(arguments[k]);
    }
    return "Minified React error #" + p + "; visit " + m + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function r() {
  }
  var o = {
    d: {
      f: r,
      r: function() {
        throw Error(i(522));
      },
      D: r,
      C: r,
      L: r,
      m: r,
      X: r,
      S: r,
      M: r
    },
    p: 0,
    findDOMNode: null
  }, d = /* @__PURE__ */ Symbol.for("react.portal");
  function f(p, m, k) {
    var w = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: d,
      key: w == null ? null : "" + w,
      children: p,
      containerInfo: m,
      implementation: k
    };
  }
  var h = a.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function y(p, m) {
    if (p === "font") return "";
    if (typeof m == "string")
      return m === "use-credentials" ? m : "";
  }
  return Zt.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = o, Zt.createPortal = function(p, m) {
    var k = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!m || m.nodeType !== 1 && m.nodeType !== 9 && m.nodeType !== 11)
      throw Error(i(299));
    return f(p, m, null, k);
  }, Zt.flushSync = function(p) {
    var m = h.T, k = o.p;
    try {
      if (h.T = null, o.p = 2, p) return p();
    } finally {
      h.T = m, o.p = k, o.d.f();
    }
  }, Zt.preconnect = function(p, m) {
    typeof p == "string" && (m ? (m = m.crossOrigin, m = typeof m == "string" ? m === "use-credentials" ? m : "" : void 0) : m = null, o.d.C(p, m));
  }, Zt.prefetchDNS = function(p) {
    typeof p == "string" && o.d.D(p);
  }, Zt.preinit = function(p, m) {
    if (typeof p == "string" && m && typeof m.as == "string") {
      var k = m.as, w = y(k, m.crossOrigin), S = typeof m.integrity == "string" ? m.integrity : void 0, x = typeof m.fetchPriority == "string" ? m.fetchPriority : void 0;
      k === "style" ? o.d.S(
        p,
        typeof m.precedence == "string" ? m.precedence : void 0,
        {
          crossOrigin: w,
          integrity: S,
          fetchPriority: x
        }
      ) : k === "script" && o.d.X(p, {
        crossOrigin: w,
        integrity: S,
        fetchPriority: x,
        nonce: typeof m.nonce == "string" ? m.nonce : void 0
      });
    }
  }, Zt.preinitModule = function(p, m) {
    if (typeof p == "string")
      if (typeof m == "object" && m !== null) {
        if (m.as == null || m.as === "script") {
          var k = y(
            m.as,
            m.crossOrigin
          );
          o.d.M(p, {
            crossOrigin: k,
            integrity: typeof m.integrity == "string" ? m.integrity : void 0,
            nonce: typeof m.nonce == "string" ? m.nonce : void 0
          });
        }
      } else m == null && o.d.M(p);
  }, Zt.preload = function(p, m) {
    if (typeof p == "string" && typeof m == "object" && m !== null && typeof m.as == "string") {
      var k = m.as, w = y(k, m.crossOrigin);
      o.d.L(p, k, {
        crossOrigin: w,
        integrity: typeof m.integrity == "string" ? m.integrity : void 0,
        nonce: typeof m.nonce == "string" ? m.nonce : void 0,
        type: typeof m.type == "string" ? m.type : void 0,
        fetchPriority: typeof m.fetchPriority == "string" ? m.fetchPriority : void 0,
        referrerPolicy: typeof m.referrerPolicy == "string" ? m.referrerPolicy : void 0,
        imageSrcSet: typeof m.imageSrcSet == "string" ? m.imageSrcSet : void 0,
        imageSizes: typeof m.imageSizes == "string" ? m.imageSizes : void 0,
        media: typeof m.media == "string" ? m.media : void 0
      });
    }
  }, Zt.preloadModule = function(p, m) {
    if (typeof p == "string")
      if (m) {
        var k = y(m.as, m.crossOrigin);
        o.d.m(p, {
          as: typeof m.as == "string" && m.as !== "script" ? m.as : void 0,
          crossOrigin: k,
          integrity: typeof m.integrity == "string" ? m.integrity : void 0
        });
      } else o.d.m(p);
  }, Zt.requestFormReset = function(p) {
    o.d.r(p);
  }, Zt.unstable_batchedUpdates = function(p, m) {
    return p(m);
  }, Zt.useFormState = function(p, m, k) {
    return h.H.useFormState(p, m, k);
  }, Zt.useFormStatus = function() {
    return h.H.useHostTransitionStatus();
  }, Zt.version = "19.2.9", Zt;
}
var Wh;
function rv() {
  if (Wh) return Au.exports;
  Wh = 1;
  function a() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (i) {
        console.error(i);
      }
  }
  return a(), Au.exports = iv(), Au.exports;
}
var em;
function ov() {
  if (em) return Ei;
  em = 1;
  var a = lv(), i = ld(), r = rv();
  function o(e) {
    var t = "https://react.dev/errors/" + e;
    if (1 < arguments.length) {
      t += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var n = 2; n < arguments.length; n++)
        t += "&args[]=" + encodeURIComponent(arguments[n]);
    }
    return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function d(e) {
    return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
  }
  function f(e) {
    var t = e, n = e;
    if (e.alternate) for (; t.return; ) t = t.return;
    else {
      e = t;
      do
        t = e, (t.flags & 4098) !== 0 && (n = t.return), e = t.return;
      while (e);
    }
    return t.tag === 3 ? n : null;
  }
  function h(e) {
    if (e.tag === 13) {
      var t = e.memoizedState;
      if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function y(e) {
    if (e.tag === 31) {
      var t = e.memoizedState;
      if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function p(e) {
    if (f(e) !== e)
      throw Error(o(188));
  }
  function m(e) {
    var t = e.alternate;
    if (!t) {
      if (t = f(e), t === null) throw Error(o(188));
      return t !== e ? null : e;
    }
    for (var n = e, l = t; ; ) {
      var c = n.return;
      if (c === null) break;
      var u = c.alternate;
      if (u === null) {
        if (l = c.return, l !== null) {
          n = l;
          continue;
        }
        break;
      }
      if (c.child === u.child) {
        for (u = c.child; u; ) {
          if (u === n) return p(c), e;
          if (u === l) return p(c), t;
          u = u.sibling;
        }
        throw Error(o(188));
      }
      if (n.return !== l.return) n = c, l = u;
      else {
        for (var g = !1, j = c.child; j; ) {
          if (j === n) {
            g = !0, n = c, l = u;
            break;
          }
          if (j === l) {
            g = !0, l = c, n = u;
            break;
          }
          j = j.sibling;
        }
        if (!g) {
          for (j = u.child; j; ) {
            if (j === n) {
              g = !0, n = u, l = c;
              break;
            }
            if (j === l) {
              g = !0, l = u, n = c;
              break;
            }
            j = j.sibling;
          }
          if (!g) throw Error(o(189));
        }
      }
      if (n.alternate !== l) throw Error(o(190));
    }
    if (n.tag !== 3) throw Error(o(188));
    return n.stateNode.current === n ? e : t;
  }
  function k(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e;
    for (e = e.child; e !== null; ) {
      if (t = k(e), t !== null) return t;
      e = e.sibling;
    }
    return null;
  }
  var w = Object.assign, S = /* @__PURE__ */ Symbol.for("react.element"), x = /* @__PURE__ */ Symbol.for("react.transitional.element"), A = /* @__PURE__ */ Symbol.for("react.portal"), B = /* @__PURE__ */ Symbol.for("react.fragment"), X = /* @__PURE__ */ Symbol.for("react.strict_mode"), v = /* @__PURE__ */ Symbol.for("react.profiler"), b = /* @__PURE__ */ Symbol.for("react.consumer"), E = /* @__PURE__ */ Symbol.for("react.context"), T = /* @__PURE__ */ Symbol.for("react.forward_ref"), U = /* @__PURE__ */ Symbol.for("react.suspense"), N = /* @__PURE__ */ Symbol.for("react.suspense_list"), C = /* @__PURE__ */ Symbol.for("react.memo"), z = /* @__PURE__ */ Symbol.for("react.lazy"), $ = /* @__PURE__ */ Symbol.for("react.activity"), F = /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel"), D = Symbol.iterator;
  function Z(e) {
    return e === null || typeof e != "object" ? null : (e = D && e[D] || e["@@iterator"], typeof e == "function" ? e : null);
  }
  var L = /* @__PURE__ */ Symbol.for("react.client.reference");
  function _(e) {
    if (e == null) return null;
    if (typeof e == "function")
      return e.$$typeof === L ? null : e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case B:
        return "Fragment";
      case v:
        return "Profiler";
      case X:
        return "StrictMode";
      case U:
        return "Suspense";
      case N:
        return "SuspenseList";
      case $:
        return "Activity";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case A:
          return "Portal";
        case E:
          return e.displayName || "Context";
        case b:
          return (e._context.displayName || "Context") + ".Consumer";
        case T:
          var t = e.render;
          return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
        case C:
          return t = e.displayName || null, t !== null ? t : _(e.type) || "Memo";
        case z:
          t = e._payload, e = e._init;
          try {
            return _(e(t));
          } catch {
          }
      }
    return null;
  }
  var H = Array.isArray, q = i.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, I = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, M = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, se = [], ue = -1;
  function R(e) {
    return { current: e };
  }
  function Y(e) {
    0 > ue || (e.current = se[ue], se[ue] = null, ue--);
  }
  function P(e, t) {
    ue++, se[ue] = e.current, e.current = t;
  }
  var W = R(null), J = R(null), pe = R(null), ge = R(null);
  function le(e, t) {
    switch (P(pe, t), P(J, e), P(W, null), t.nodeType) {
      case 9:
      case 11:
        e = (e = t.documentElement) && (e = e.namespaceURI) ? mh(e) : 0;
        break;
      default:
        if (e = t.tagName, t = t.namespaceURI)
          t = mh(t), e = gh(t, e);
        else
          switch (e) {
            case "svg":
              e = 1;
              break;
            case "math":
              e = 2;
              break;
            default:
              e = 0;
          }
    }
    Y(W), P(W, e);
  }
  function ke() {
    Y(W), Y(J), Y(pe);
  }
  function Le(e) {
    e.memoizedState !== null && P(ge, e);
    var t = W.current, n = gh(t, e.type);
    t !== n && (P(J, e), P(W, n));
  }
  function ze(e) {
    J.current === e && (Y(W), Y(J)), ge.current === e && (Y(ge), Si._currentValue = M);
  }
  var _e, it;
  function ye(e) {
    if (_e === void 0)
      try {
        throw Error();
      } catch (n) {
        var t = n.stack.trim().match(/\n( *(at )?)/);
        _e = t && t[1] || "", it = -1 < n.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < n.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + _e + e + it;
  }
  var Oe = !1;
  function xe(e, t) {
    if (!e || Oe) return "";
    Oe = !0;
    var n = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var l = {
        DetermineComponentFrameRoot: function() {
          try {
            if (t) {
              var de = function() {
                throw Error();
              };
              if (Object.defineProperty(de.prototype, "props", {
                set: function() {
                  throw Error();
                }
              }), typeof Reflect == "object" && Reflect.construct) {
                try {
                  Reflect.construct(de, []);
                } catch (ie) {
                  var ae = ie;
                }
                Reflect.construct(e, [], de);
              } else {
                try {
                  de.call();
                } catch (ie) {
                  ae = ie;
                }
                e.call(de.prototype);
              }
            } else {
              try {
                throw Error();
              } catch (ie) {
                ae = ie;
              }
              (de = e()) && typeof de.catch == "function" && de.catch(function() {
              });
            }
          } catch (ie) {
            if (ie && ae && typeof ie.stack == "string")
              return [ie.stack, ae.stack];
          }
          return [null, null];
        }
      };
      l.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var c = Object.getOwnPropertyDescriptor(
        l.DetermineComponentFrameRoot,
        "name"
      );
      c && c.configurable && Object.defineProperty(
        l.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
      var u = l.DetermineComponentFrameRoot(), g = u[0], j = u[1];
      if (g && j) {
        var G = g.split(`
`), ne = j.split(`
`);
        for (c = l = 0; l < G.length && !G[l].includes("DetermineComponentFrameRoot"); )
          l++;
        for (; c < ne.length && !ne[c].includes(
          "DetermineComponentFrameRoot"
        ); )
          c++;
        if (l === G.length || c === ne.length)
          for (l = G.length - 1, c = ne.length - 1; 1 <= l && 0 <= c && G[l] !== ne[c]; )
            c--;
        for (; 1 <= l && 0 <= c; l--, c--)
          if (G[l] !== ne[c]) {
            if (l !== 1 || c !== 1)
              do
                if (l--, c--, 0 > c || G[l] !== ne[c]) {
                  var re = `
` + G[l].replace(" at new ", " at ");
                  return e.displayName && re.includes("<anonymous>") && (re = re.replace("<anonymous>", e.displayName)), re;
                }
              while (1 <= l && 0 <= c);
            break;
          }
      }
    } finally {
      Oe = !1, Error.prepareStackTrace = n;
    }
    return (n = e ? e.displayName || e.name : "") ? ye(n) : "";
  }
  function Ue(e, t) {
    switch (e.tag) {
      case 26:
      case 27:
      case 5:
        return ye(e.type);
      case 16:
        return ye("Lazy");
      case 13:
        return e.child !== t && t !== null ? ye("Suspense Fallback") : ye("Suspense");
      case 19:
        return ye("SuspenseList");
      case 0:
      case 15:
        return xe(e.type, !1);
      case 11:
        return xe(e.type.render, !1);
      case 1:
        return xe(e.type, !0);
      case 31:
        return ye("Activity");
      default:
        return "";
    }
  }
  function Lt(e) {
    try {
      var t = "", n = null;
      do
        t += Ue(e, n), n = e, e = e.return;
      while (e);
      return t;
    } catch (l) {
      return `
Error generating stack: ` + l.message + `
` + l.stack;
    }
  }
  var nt = Object.prototype.hasOwnProperty, Qt = a.unstable_scheduleCallback, _t = a.unstable_cancelCallback, Mn = a.unstable_shouldYield, Pn = a.unstable_requestPaint, kt = a.unstable_now, Ul = a.unstable_getCurrentPriorityLevel, Bt = a.unstable_ImmediatePriority, Bl = a.unstable_UserBlockingPriority, On = a.unstable_NormalPriority, Yt = a.unstable_LowPriority, rl = a.unstable_IdlePriority, wa = a.log, vn = a.unstable_setDisableYieldValue, yt = null, rt = null;
  function Pt(e) {
    if (typeof wa == "function" && vn(e), rt && typeof rt.setStrictMode == "function")
      try {
        rt.setStrictMode(yt, e);
      } catch {
      }
  }
  var ot = Math.clz32 ? Math.clz32 : Ee, xt = Math.log, fe = Math.LN2;
  function Ee(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (xt(e) / fe | 0) | 0;
  }
  var Ze = 256, pt = 262144, Fe = 4194304;
  function Ct(e) {
    var t = e & 42;
    if (t !== 0) return t;
    switch (e & -e) {
      case 1:
        return 1;
      case 2:
        return 2;
      case 4:
        return 4;
      case 8:
        return 8;
      case 16:
        return 16;
      case 32:
        return 32;
      case 64:
        return 64;
      case 128:
        return 128;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
        return e & 261888;
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return e & 3932160;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return e & 62914560;
      case 67108864:
        return 67108864;
      case 134217728:
        return 134217728;
      case 268435456:
        return 268435456;
      case 536870912:
        return 536870912;
      case 1073741824:
        return 0;
      default:
        return e;
    }
  }
  function Kt(e, t, n) {
    var l = e.pendingLanes;
    if (l === 0) return 0;
    var c = 0, u = e.suspendedLanes, g = e.pingedLanes;
    e = e.warmLanes;
    var j = l & 134217727;
    return j !== 0 ? (l = j & ~u, l !== 0 ? c = Ct(l) : (g &= j, g !== 0 ? c = Ct(g) : n || (n = j & ~e, n !== 0 && (c = Ct(n))))) : (j = l & ~u, j !== 0 ? c = Ct(j) : g !== 0 ? c = Ct(g) : n || (n = l & ~e, n !== 0 && (c = Ct(n)))), c === 0 ? 0 : t !== 0 && t !== c && (t & u) === 0 && (u = c & -c, n = t & -t, u >= n || u === 32 && (n & 4194048) !== 0) ? t : c;
  }
  function Bn(e, t) {
    return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
  }
  function Hi(e, t) {
    switch (e) {
      case 1:
      case 2:
      case 4:
      case 8:
      case 64:
        return t + 250;
      case 16:
      case 32:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return t + 5e3;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return -1;
      case 67108864:
      case 134217728:
      case 268435456:
      case 536870912:
      case 1073741824:
        return -1;
      default:
        return -1;
    }
  }
  function ol() {
    var e = Fe;
    return Fe <<= 1, (Fe & 62914560) === 0 && (Fe = 4194304), e;
  }
  function cl(e) {
    for (var t = [], n = 0; 31 > n; n++) t.push(e);
    return t;
  }
  function cn(e, t) {
    e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
  }
  function In(e, t, n, l, c, u) {
    var g = e.pendingLanes;
    e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
    var j = e.entanglements, G = e.expirationTimes, ne = e.hiddenUpdates;
    for (n = g & ~n; 0 < n; ) {
      var re = 31 - ot(n), de = 1 << re;
      j[re] = 0, G[re] = -1;
      var ae = ne[re];
      if (ae !== null)
        for (ne[re] = null, re = 0; re < ae.length; re++) {
          var ie = ae[re];
          ie !== null && (ie.lane &= -536870913);
        }
      n &= ~de;
    }
    l !== 0 && $e(e, l, 0), u !== 0 && c === 0 && e.tag !== 0 && (e.suspendedLanes |= u & ~(g & ~t));
  }
  function $e(e, t, n) {
    e.pendingLanes |= t, e.suspendedLanes &= ~t;
    var l = 31 - ot(t);
    e.entangledLanes |= t, e.entanglements[l] = e.entanglements[l] | 1073741824 | n & 261930;
  }
  function St(e, t) {
    var n = e.entangledLanes |= t;
    for (e = e.entanglements; n; ) {
      var l = 31 - ot(n), c = 1 << l;
      c & t | e[l] & t && (e[l] |= t), n &= ~c;
    }
  }
  function Fn(e, t) {
    var n = t & -t;
    return n = (n & 42) !== 0 ? 1 : Il(n), (n & (e.suspendedLanes | t)) !== 0 ? 0 : n;
  }
  function Il(e) {
    switch (e) {
      case 2:
        e = 1;
        break;
      case 8:
        e = 4;
        break;
      case 32:
        e = 16;
        break;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        e = 128;
        break;
      case 268435456:
        e = 134217728;
        break;
      default:
        e = 0;
    }
    return e;
  }
  function ql(e) {
    return e &= -e, 2 < e ? 8 < e ? (e & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function Ms() {
    var e = I.p;
    return e !== 0 ? e : (e = window.event, e === void 0 ? 32 : Ih(e.type));
  }
  function ja(e, t) {
    var n = I.p;
    try {
      return I.p = e, t();
    } finally {
      I.p = n;
    }
  }
  var un = Math.random().toString(36).slice(2), wt = "__reactFiber$" + un, It = "__reactProps$" + un, kn = "__reactContainer$" + un, ul = "__reactEvents$" + un, Jn = "__reactListeners$" + un, dl = "__reactHandles$" + un, qn = "__reactResources$" + un, he = "__reactMarker$" + un;
  function Hn(e) {
    delete e[wt], delete e[It], delete e[ul], delete e[Jn], delete e[dl];
  }
  function Na(e) {
    var t = e[wt];
    if (t) return t;
    for (var n = e.parentNode; n; ) {
      if (t = n[kn] || n[wt]) {
        if (n = t.alternate, t.child !== null || n !== null && n.child !== null)
          for (e = wh(e); e !== null; ) {
            if (n = e[wt]) return n;
            e = wh(e);
          }
        return t;
      }
      e = n, n = e.parentNode;
    }
    return null;
  }
  function Gn(e) {
    if (e = e[wt] || e[kn]) {
      var t = e.tag;
      if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3)
        return e;
    }
    return null;
  }
  function $t(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
    throw Error(o(33));
  }
  function Aa(e) {
    var t = e[qn];
    return t || (t = e[qn] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
  }
  function ht(e) {
    e[he] = !0;
  }
  var Hl = /* @__PURE__ */ new Set(), Os = {};
  function Vn(e, t) {
    Wn(e, t), Wn(e + "Capture", t);
  }
  function Wn(e, t) {
    for (Os[e] = t, e = 0; e < t.length; e++)
      Hl.add(t[e]);
  }
  var Ea = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), Ls = {}, xn = {};
  function ea(e) {
    return nt.call(xn, e) ? !0 : nt.call(Ls, e) ? !1 : Ea.test(e) ? xn[e] = !0 : (Ls[e] = !0, !1);
  }
  function ta(e, t, n) {
    if (ea(t))
      if (n === null) e.removeAttribute(t);
      else {
        switch (typeof n) {
          case "undefined":
          case "function":
          case "symbol":
            e.removeAttribute(t);
            return;
          case "boolean":
            var l = t.toLowerCase().slice(0, 5);
            if (l !== "data-" && l !== "aria-") {
              e.removeAttribute(t);
              return;
            }
        }
        e.setAttribute(t, "" + n);
      }
  }
  function fl(e, t, n) {
    if (n === null) e.removeAttribute(t);
    else {
      switch (typeof n) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(t);
          return;
      }
      e.setAttribute(t, "" + n);
    }
  }
  function Sn(e, t, n, l) {
    if (l === null) e.removeAttribute(n);
    else {
      switch (typeof l) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(n);
          return;
      }
      e.setAttributeNS(t, n, "" + l);
    }
  }
  function zt(e) {
    switch (typeof e) {
      case "bigint":
      case "boolean":
      case "number":
      case "string":
      case "undefined":
        return e;
      case "object":
        return e;
      default:
        return "";
    }
  }
  function Gi(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function zs(e, t, n) {
    var l = Object.getOwnPropertyDescriptor(
      e.constructor.prototype,
      t
    );
    if (!e.hasOwnProperty(t) && typeof l < "u" && typeof l.get == "function" && typeof l.set == "function") {
      var c = l.get, u = l.set;
      return Object.defineProperty(e, t, {
        configurable: !0,
        get: function() {
          return c.call(this);
        },
        set: function(g) {
          n = "" + g, u.call(this, g);
        }
      }), Object.defineProperty(e, t, {
        enumerable: l.enumerable
      }), {
        getValue: function() {
          return n;
        },
        setValue: function(g) {
          n = "" + g;
        },
        stopTracking: function() {
          e._valueTracker = null, delete e[t];
        }
      };
    }
  }
  function Gl(e) {
    if (!e._valueTracker) {
      var t = Gi(e) ? "checked" : "value";
      e._valueTracker = zs(
        e,
        t,
        "" + e[t]
      );
    }
  }
  function Us(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var n = t.getValue(), l = "";
    return e && (l = Gi(e) ? e.checked ? "true" : "false" : e.value), e = l, e !== n ? (t.setValue(e), !0) : !1;
  }
  function pl(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  var ko = /[\n"\\]/g;
  function Ft(e) {
    return e.replace(
      ko,
      function(t) {
        return "\\" + t.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function Vl(e, t, n, l, c, u, g, j) {
    e.name = "", g != null && typeof g != "function" && typeof g != "symbol" && typeof g != "boolean" ? e.type = g : e.removeAttribute("type"), t != null ? g === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + zt(t)) : e.value !== "" + zt(t) && (e.value = "" + zt(t)) : g !== "submit" && g !== "reset" || e.removeAttribute("value"), t != null ? Yl(e, g, zt(t)) : n != null ? Yl(e, g, zt(n)) : l != null && e.removeAttribute("value"), c == null && u != null && (e.defaultChecked = !!u), c != null && (e.checked = c && typeof c != "function" && typeof c != "symbol"), j != null && typeof j != "function" && typeof j != "symbol" && typeof j != "boolean" ? e.name = "" + zt(j) : e.removeAttribute("name");
  }
  function Jt(e, t, n, l, c, u, g, j) {
    if (u != null && typeof u != "function" && typeof u != "symbol" && typeof u != "boolean" && (e.type = u), t != null || n != null) {
      if (!(u !== "submit" && u !== "reset" || t != null)) {
        Gl(e);
        return;
      }
      n = n != null ? "" + zt(n) : "", t = t != null ? "" + zt(t) : n, j || t === e.value || (e.value = t), e.defaultValue = t;
    }
    l = l ?? c, l = typeof l != "function" && typeof l != "symbol" && !!l, e.checked = j ? e.checked : !!l, e.defaultChecked = !!l, g != null && typeof g != "function" && typeof g != "symbol" && typeof g != "boolean" && (e.name = g), Gl(e);
  }
  function Yl(e, t, n) {
    t === "number" && pl(e.ownerDocument) === e || e.defaultValue === "" + n || (e.defaultValue = "" + n);
  }
  function na(e, t, n, l) {
    if (e = e.options, t) {
      t = {};
      for (var c = 0; c < n.length; c++)
        t["$" + n[c]] = !0;
      for (n = 0; n < e.length; n++)
        c = t.hasOwnProperty("$" + e[n].value), e[n].selected !== c && (e[n].selected = c), c && l && (e[n].defaultSelected = !0);
    } else {
      for (n = "" + zt(n), t = null, c = 0; c < e.length; c++) {
        if (e[c].value === n) {
          e[c].selected = !0, l && (e[c].defaultSelected = !0);
          return;
        }
        t !== null || e[c].disabled || (t = e[c]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function Bs(e, t, n) {
    if (t != null && (t = "" + zt(t), t !== e.value && (e.value = t), n == null)) {
      e.defaultValue !== t && (e.defaultValue = t);
      return;
    }
    e.defaultValue = n != null ? "" + zt(n) : "";
  }
  function Is(e, t, n, l) {
    if (t == null) {
      if (l != null) {
        if (n != null) throw Error(o(92));
        if (H(l)) {
          if (1 < l.length) throw Error(o(93));
          l = l[0];
        }
        n = l;
      }
      n == null && (n = ""), t = n;
    }
    n = zt(t), e.defaultValue = n, l = e.textContent, l === n && l !== "" && l !== null && (e.value = l), Gl(e);
  }
  function aa(e, t) {
    if (t) {
      var n = e.firstChild;
      if (n && n === e.lastChild && n.nodeType === 3) {
        n.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var Vi = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function Yi(e, t, n) {
    var l = t.indexOf("--") === 0;
    n == null || typeof n == "boolean" || n === "" ? l ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : l ? e.setProperty(t, n) : typeof n != "number" || n === 0 || Vi.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
  }
  function wn(e, t, n) {
    if (t != null && typeof t != "object")
      throw Error(o(62));
    if (e = e.style, n != null) {
      for (var l in n)
        !n.hasOwnProperty(l) || t != null && t.hasOwnProperty(l) || (l.indexOf("--") === 0 ? e.setProperty(l, "") : l === "float" ? e.cssFloat = "" : e[l] = "");
      for (var c in t)
        l = t[c], t.hasOwnProperty(c) && n[c] !== l && Yi(e, c, l);
    } else
      for (var u in t)
        t.hasOwnProperty(u) && Yi(e, u, t[u]);
  }
  function Kl(e) {
    if (e.indexOf("-") === -1) return !1;
    switch (e) {
      case "annotation-xml":
      case "color-profile":
      case "font-face":
      case "font-face-src":
      case "font-face-uri":
      case "font-face-format":
      case "font-face-name":
      case "missing-glyph":
        return !1;
      default:
        return !0;
    }
  }
  var $l = /* @__PURE__ */ new Map([
    ["acceptCharset", "accept-charset"],
    ["htmlFor", "for"],
    ["httpEquiv", "http-equiv"],
    ["crossOrigin", "crossorigin"],
    ["accentHeight", "accent-height"],
    ["alignmentBaseline", "alignment-baseline"],
    ["arabicForm", "arabic-form"],
    ["baselineShift", "baseline-shift"],
    ["capHeight", "cap-height"],
    ["clipPath", "clip-path"],
    ["clipRule", "clip-rule"],
    ["colorInterpolation", "color-interpolation"],
    ["colorInterpolationFilters", "color-interpolation-filters"],
    ["colorProfile", "color-profile"],
    ["colorRendering", "color-rendering"],
    ["dominantBaseline", "dominant-baseline"],
    ["enableBackground", "enable-background"],
    ["fillOpacity", "fill-opacity"],
    ["fillRule", "fill-rule"],
    ["floodColor", "flood-color"],
    ["floodOpacity", "flood-opacity"],
    ["fontFamily", "font-family"],
    ["fontSize", "font-size"],
    ["fontSizeAdjust", "font-size-adjust"],
    ["fontStretch", "font-stretch"],
    ["fontStyle", "font-style"],
    ["fontVariant", "font-variant"],
    ["fontWeight", "font-weight"],
    ["glyphName", "glyph-name"],
    ["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
    ["glyphOrientationVertical", "glyph-orientation-vertical"],
    ["horizAdvX", "horiz-adv-x"],
    ["horizOriginX", "horiz-origin-x"],
    ["imageRendering", "image-rendering"],
    ["letterSpacing", "letter-spacing"],
    ["lightingColor", "lighting-color"],
    ["markerEnd", "marker-end"],
    ["markerMid", "marker-mid"],
    ["markerStart", "marker-start"],
    ["overlinePosition", "overline-position"],
    ["overlineThickness", "overline-thickness"],
    ["paintOrder", "paint-order"],
    ["panose-1", "panose-1"],
    ["pointerEvents", "pointer-events"],
    ["renderingIntent", "rendering-intent"],
    ["shapeRendering", "shape-rendering"],
    ["stopColor", "stop-color"],
    ["stopOpacity", "stop-opacity"],
    ["strikethroughPosition", "strikethrough-position"],
    ["strikethroughThickness", "strikethrough-thickness"],
    ["strokeDasharray", "stroke-dasharray"],
    ["strokeDashoffset", "stroke-dashoffset"],
    ["strokeLinecap", "stroke-linecap"],
    ["strokeLinejoin", "stroke-linejoin"],
    ["strokeMiterlimit", "stroke-miterlimit"],
    ["strokeOpacity", "stroke-opacity"],
    ["strokeWidth", "stroke-width"],
    ["textAnchor", "text-anchor"],
    ["textDecoration", "text-decoration"],
    ["textRendering", "text-rendering"],
    ["transformOrigin", "transform-origin"],
    ["underlinePosition", "underline-position"],
    ["underlineThickness", "underline-thickness"],
    ["unicodeBidi", "unicode-bidi"],
    ["unicodeRange", "unicode-range"],
    ["unitsPerEm", "units-per-em"],
    ["vAlphabetic", "v-alphabetic"],
    ["vHanging", "v-hanging"],
    ["vIdeographic", "v-ideographic"],
    ["vMathematical", "v-mathematical"],
    ["vectorEffect", "vector-effect"],
    ["vertAdvY", "vert-adv-y"],
    ["vertOriginX", "vert-origin-x"],
    ["vertOriginY", "vert-origin-y"],
    ["wordSpacing", "word-spacing"],
    ["writingMode", "writing-mode"],
    ["xmlnsXlink", "xmlns:xlink"],
    ["xHeight", "x-height"]
  ]), en = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function hl(e) {
    return en.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
  }
  function V() {
  }
  var ee = null;
  function ce(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var ve = null, Te = null;
  function dn(e) {
    var t = Gn(e);
    if (t && (e = t.stateNode)) {
      var n = e[It] || null;
      e: switch (e = t.stateNode, t.type) {
        case "input":
          if (Vl(
            e,
            n.value,
            n.defaultValue,
            n.defaultValue,
            n.checked,
            n.defaultChecked,
            n.type,
            n.name
          ), t = n.name, n.type === "radio" && t != null) {
            for (n = e; n.parentNode; ) n = n.parentNode;
            for (n = n.querySelectorAll(
              'input[name="' + Ft(
                "" + t
              ) + '"][type="radio"]'
            ), t = 0; t < n.length; t++) {
              var l = n[t];
              if (l !== e && l.form === e.form) {
                var c = l[It] || null;
                if (!c) throw Error(o(90));
                Vl(
                  l,
                  c.value,
                  c.defaultValue,
                  c.defaultValue,
                  c.checked,
                  c.defaultChecked,
                  c.type,
                  c.name
                );
              }
            }
            for (t = 0; t < n.length; t++)
              l = n[t], l.form === e.form && Us(l);
          }
          break e;
        case "textarea":
          Bs(e, n.value, n.defaultValue);
          break e;
        case "select":
          t = n.value, t != null && na(e, !!n.multiple, t, !1);
      }
    }
  }
  var ct = !1;
  function Xt(e, t, n) {
    if (ct) return e(t, n);
    ct = !0;
    try {
      var l = e(t);
      return l;
    } finally {
      if (ct = !1, (ve !== null || Te !== null) && (Dr(), ve && (t = ve, e = Te, Te = ve = null, dn(t), e)))
        for (t = 0; t < e.length; t++) dn(e[t]);
    }
  }
  function Ce(e, t) {
    var n = e.stateNode;
    if (n === null) return null;
    var l = n[It] || null;
    if (l === null) return null;
    n = l[t];
    e: switch (t) {
      case "onClick":
      case "onClickCapture":
      case "onDoubleClick":
      case "onDoubleClickCapture":
      case "onMouseDown":
      case "onMouseDownCapture":
      case "onMouseMove":
      case "onMouseMoveCapture":
      case "onMouseUp":
      case "onMouseUpCapture":
      case "onMouseEnter":
        (l = !l.disabled) || (e = e.type, l = !(e === "button" || e === "input" || e === "select" || e === "textarea")), e = !l;
        break e;
      default:
        e = !1;
    }
    if (e) return null;
    if (n && typeof n != "function")
      throw Error(
        o(231, t, typeof n)
      );
    return n;
  }
  var tn = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), xo = !1;
  if (tn)
    try {
      var qs = {};
      Object.defineProperty(qs, "passive", {
        get: function() {
          xo = !0;
        }
      }), window.addEventListener("test", qs, qs), window.removeEventListener("test", qs, qs);
    } catch {
      xo = !1;
    }
  var Ta = null, So = null, Ki = null;
  function md() {
    if (Ki) return Ki;
    var e, t = So, n = t.length, l, c = "value" in Ta ? Ta.value : Ta.textContent, u = c.length;
    for (e = 0; e < n && t[e] === c[e]; e++) ;
    var g = n - e;
    for (l = 1; l <= g && t[n - l] === c[u - l]; l++) ;
    return Ki = c.slice(e, 1 < l ? 1 - l : void 0);
  }
  function $i(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function Xi() {
    return !0;
  }
  function gd() {
    return !1;
  }
  function nn(e) {
    function t(n, l, c, u, g) {
      this._reactName = n, this._targetInst = c, this.type = l, this.nativeEvent = u, this.target = g, this.currentTarget = null;
      for (var j in e)
        e.hasOwnProperty(j) && (n = e[j], this[j] = n ? n(u) : u[j]);
      return this.isDefaultPrevented = (u.defaultPrevented != null ? u.defaultPrevented : u.returnValue === !1) ? Xi : gd, this.isPropagationStopped = gd, this;
    }
    return w(t.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var n = this.nativeEvent;
        n && (n.preventDefault ? n.preventDefault() : typeof n.returnValue != "unknown" && (n.returnValue = !1), this.isDefaultPrevented = Xi);
      },
      stopPropagation: function() {
        var n = this.nativeEvent;
        n && (n.stopPropagation ? n.stopPropagation() : typeof n.cancelBubble != "unknown" && (n.cancelBubble = !0), this.isPropagationStopped = Xi);
      },
      persist: function() {
      },
      isPersistent: Xi
    }), t;
  }
  var ml = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(e) {
      return e.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, Zi = nn(ml), Hs = w({}, ml, { view: 0, detail: 0 }), Wg = nn(Hs), wo, jo, Gs, Qi = w({}, Hs, {
    screenX: 0,
    screenY: 0,
    clientX: 0,
    clientY: 0,
    pageX: 0,
    pageY: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    getModifierState: Ao,
    button: 0,
    buttons: 0,
    relatedTarget: function(e) {
      return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
    },
    movementX: function(e) {
      return "movementX" in e ? e.movementX : (e !== Gs && (Gs && e.type === "mousemove" ? (wo = e.screenX - Gs.screenX, jo = e.screenY - Gs.screenY) : jo = wo = 0, Gs = e), wo);
    },
    movementY: function(e) {
      return "movementY" in e ? e.movementY : jo;
    }
  }), yd = nn(Qi), ey = w({}, Qi, { dataTransfer: 0 }), ty = nn(ey), ny = w({}, Hs, { relatedTarget: 0 }), No = nn(ny), ay = w({}, ml, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), ly = nn(ay), sy = w({}, ml, {
    clipboardData: function(e) {
      return "clipboardData" in e ? e.clipboardData : window.clipboardData;
    }
  }), iy = nn(sy), ry = w({}, ml, { data: 0 }), bd = nn(ry), oy = {
    Esc: "Escape",
    Spacebar: " ",
    Left: "ArrowLeft",
    Up: "ArrowUp",
    Right: "ArrowRight",
    Down: "ArrowDown",
    Del: "Delete",
    Win: "OS",
    Menu: "ContextMenu",
    Apps: "ContextMenu",
    Scroll: "ScrollLock",
    MozPrintableKey: "Unidentified"
  }, cy = {
    8: "Backspace",
    9: "Tab",
    12: "Clear",
    13: "Enter",
    16: "Shift",
    17: "Control",
    18: "Alt",
    19: "Pause",
    20: "CapsLock",
    27: "Escape",
    32: " ",
    33: "PageUp",
    34: "PageDown",
    35: "End",
    36: "Home",
    37: "ArrowLeft",
    38: "ArrowUp",
    39: "ArrowRight",
    40: "ArrowDown",
    45: "Insert",
    46: "Delete",
    112: "F1",
    113: "F2",
    114: "F3",
    115: "F4",
    116: "F5",
    117: "F6",
    118: "F7",
    119: "F8",
    120: "F9",
    121: "F10",
    122: "F11",
    123: "F12",
    144: "NumLock",
    145: "ScrollLock",
    224: "Meta"
  }, uy = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function dy(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = uy[e]) ? !!t[e] : !1;
  }
  function Ao() {
    return dy;
  }
  var fy = w({}, Hs, {
    key: function(e) {
      if (e.key) {
        var t = oy[e.key] || e.key;
        if (t !== "Unidentified") return t;
      }
      return e.type === "keypress" ? (e = $i(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? cy[e.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: Ao,
    charCode: function(e) {
      return e.type === "keypress" ? $i(e) : 0;
    },
    keyCode: function(e) {
      return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    },
    which: function(e) {
      return e.type === "keypress" ? $i(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    }
  }), py = nn(fy), hy = w({}, Qi, {
    pointerId: 0,
    width: 0,
    height: 0,
    pressure: 0,
    tangentialPressure: 0,
    tiltX: 0,
    tiltY: 0,
    twist: 0,
    pointerType: 0,
    isPrimary: 0
  }), vd = nn(hy), my = w({}, Hs, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: Ao
  }), gy = nn(my), yy = w({}, ml, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), by = nn(yy), vy = w({}, Qi, {
    deltaX: function(e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function(e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), ky = nn(vy), xy = w({}, ml, {
    newState: 0,
    oldState: 0
  }), Sy = nn(xy), wy = [9, 13, 27, 32], Eo = tn && "CompositionEvent" in window, Vs = null;
  tn && "documentMode" in document && (Vs = document.documentMode);
  var jy = tn && "TextEvent" in window && !Vs, kd = tn && (!Eo || Vs && 8 < Vs && 11 >= Vs), xd = " ", Sd = !1;
  function wd(e, t) {
    switch (e) {
      case "keyup":
        return wy.indexOf(t.keyCode) !== -1;
      case "keydown":
        return t.keyCode !== 229;
      case "keypress":
      case "mousedown":
      case "focusout":
        return !0;
      default:
        return !1;
    }
  }
  function jd(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var Xl = !1;
  function Ny(e, t) {
    switch (e) {
      case "compositionend":
        return jd(t);
      case "keypress":
        return t.which !== 32 ? null : (Sd = !0, xd);
      case "textInput":
        return e = t.data, e === xd && Sd ? null : e;
      default:
        return null;
    }
  }
  function Ay(e, t) {
    if (Xl)
      return e === "compositionend" || !Eo && wd(e, t) ? (e = md(), Ki = So = Ta = null, Xl = !1, e) : null;
    switch (e) {
      case "paste":
        return null;
      case "keypress":
        if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
          if (t.char && 1 < t.char.length)
            return t.char;
          if (t.which) return String.fromCharCode(t.which);
        }
        return null;
      case "compositionend":
        return kd && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var Ey = {
    color: !0,
    date: !0,
    datetime: !0,
    "datetime-local": !0,
    email: !0,
    month: !0,
    number: !0,
    password: !0,
    range: !0,
    search: !0,
    tel: !0,
    text: !0,
    time: !0,
    url: !0,
    week: !0
  };
  function Nd(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!Ey[e.type] : t === "textarea";
  }
  function Ad(e, t, n, l) {
    ve ? Te ? Te.push(l) : Te = [l] : ve = l, t = Br(t, "onChange"), 0 < t.length && (n = new Zi(
      "onChange",
      "change",
      null,
      n,
      l
    ), e.push({ event: n, listeners: t }));
  }
  var Ys = null, Ks = null;
  function Ty(e) {
    ch(e, 0);
  }
  function Pi(e) {
    var t = $t(e);
    if (Us(t)) return e;
  }
  function Ed(e, t) {
    if (e === "change") return t;
  }
  var Td = !1;
  if (tn) {
    var To;
    if (tn) {
      var _o = "oninput" in document;
      if (!_o) {
        var _d = document.createElement("div");
        _d.setAttribute("oninput", "return;"), _o = typeof _d.oninput == "function";
      }
      To = _o;
    } else To = !1;
    Td = To && (!document.documentMode || 9 < document.documentMode);
  }
  function Cd() {
    Ys && (Ys.detachEvent("onpropertychange", Dd), Ks = Ys = null);
  }
  function Dd(e) {
    if (e.propertyName === "value" && Pi(Ks)) {
      var t = [];
      Ad(
        t,
        Ks,
        e,
        ce(e)
      ), Xt(Ty, t);
    }
  }
  function _y(e, t, n) {
    e === "focusin" ? (Cd(), Ys = t, Ks = n, Ys.attachEvent("onpropertychange", Dd)) : e === "focusout" && Cd();
  }
  function Cy(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return Pi(Ks);
  }
  function Dy(e, t) {
    if (e === "click") return Pi(t);
  }
  function Ry(e, t) {
    if (e === "input" || e === "change")
      return Pi(t);
  }
  function My(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var fn = typeof Object.is == "function" ? Object.is : My;
  function $s(e, t) {
    if (fn(e, t)) return !0;
    if (typeof e != "object" || e === null || typeof t != "object" || t === null)
      return !1;
    var n = Object.keys(e), l = Object.keys(t);
    if (n.length !== l.length) return !1;
    for (l = 0; l < n.length; l++) {
      var c = n[l];
      if (!nt.call(t, c) || !fn(e[c], t[c]))
        return !1;
    }
    return !0;
  }
  function Rd(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function Md(e, t) {
    var n = Rd(e);
    e = 0;
    for (var l; n; ) {
      if (n.nodeType === 3) {
        if (l = e + n.textContent.length, e <= t && l >= t)
          return { node: n, offset: t - e };
        e = l;
      }
      e: {
        for (; n; ) {
          if (n.nextSibling) {
            n = n.nextSibling;
            break e;
          }
          n = n.parentNode;
        }
        n = void 0;
      }
      n = Rd(n);
    }
  }
  function Od(e, t) {
    return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Od(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
  }
  function Ld(e) {
    e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
    for (var t = pl(e.document); t instanceof e.HTMLIFrameElement; ) {
      try {
        var n = typeof t.contentWindow.location.href == "string";
      } catch {
        n = !1;
      }
      if (n) e = t.contentWindow;
      else break;
      t = pl(e.document);
    }
    return t;
  }
  function Co(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
  }
  var Oy = tn && "documentMode" in document && 11 >= document.documentMode, Zl = null, Do = null, Xs = null, Ro = !1;
  function zd(e, t, n) {
    var l = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    Ro || Zl == null || Zl !== pl(l) || (l = Zl, "selectionStart" in l && Co(l) ? l = { start: l.selectionStart, end: l.selectionEnd } : (l = (l.ownerDocument && l.ownerDocument.defaultView || window).getSelection(), l = {
      anchorNode: l.anchorNode,
      anchorOffset: l.anchorOffset,
      focusNode: l.focusNode,
      focusOffset: l.focusOffset
    }), Xs && $s(Xs, l) || (Xs = l, l = Br(Do, "onSelect"), 0 < l.length && (t = new Zi(
      "onSelect",
      "select",
      null,
      t,
      n
    ), e.push({ event: t, listeners: l }), t.target = Zl)));
  }
  function gl(e, t) {
    var n = {};
    return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
  }
  var Ql = {
    animationend: gl("Animation", "AnimationEnd"),
    animationiteration: gl("Animation", "AnimationIteration"),
    animationstart: gl("Animation", "AnimationStart"),
    transitionrun: gl("Transition", "TransitionRun"),
    transitionstart: gl("Transition", "TransitionStart"),
    transitioncancel: gl("Transition", "TransitionCancel"),
    transitionend: gl("Transition", "TransitionEnd")
  }, Mo = {}, Ud = {};
  tn && (Ud = document.createElement("div").style, "AnimationEvent" in window || (delete Ql.animationend.animation, delete Ql.animationiteration.animation, delete Ql.animationstart.animation), "TransitionEvent" in window || delete Ql.transitionend.transition);
  function yl(e) {
    if (Mo[e]) return Mo[e];
    if (!Ql[e]) return e;
    var t = Ql[e], n;
    for (n in t)
      if (t.hasOwnProperty(n) && n in Ud)
        return Mo[e] = t[n];
    return e;
  }
  var Bd = yl("animationend"), Id = yl("animationiteration"), qd = yl("animationstart"), Ly = yl("transitionrun"), zy = yl("transitionstart"), Uy = yl("transitioncancel"), Hd = yl("transitionend"), Gd = /* @__PURE__ */ new Map(), Oo = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  Oo.push("scrollEnd");
  function Ln(e, t) {
    Gd.set(e, t), Vn(t, [e]);
  }
  var Fi = typeof reportError == "function" ? reportError : function(e) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var t = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof e == "object" && e !== null && typeof e.message == "string" ? String(e.message) : String(e),
        error: e
      });
      if (!window.dispatchEvent(t)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", e);
      return;
    }
    console.error(e);
  }, jn = [], Pl = 0, Lo = 0;
  function Ji() {
    for (var e = Pl, t = Lo = Pl = 0; t < e; ) {
      var n = jn[t];
      jn[t++] = null;
      var l = jn[t];
      jn[t++] = null;
      var c = jn[t];
      jn[t++] = null;
      var u = jn[t];
      if (jn[t++] = null, l !== null && c !== null) {
        var g = l.pending;
        g === null ? c.next = c : (c.next = g.next, g.next = c), l.pending = c;
      }
      u !== 0 && Vd(n, c, u);
    }
  }
  function Wi(e, t, n, l) {
    jn[Pl++] = e, jn[Pl++] = t, jn[Pl++] = n, jn[Pl++] = l, Lo |= l, e.lanes |= l, e = e.alternate, e !== null && (e.lanes |= l);
  }
  function zo(e, t, n, l) {
    return Wi(e, t, n, l), er(e);
  }
  function bl(e, t) {
    return Wi(e, null, null, t), er(e);
  }
  function Vd(e, t, n) {
    e.lanes |= n;
    var l = e.alternate;
    l !== null && (l.lanes |= n);
    for (var c = !1, u = e.return; u !== null; )
      u.childLanes |= n, l = u.alternate, l !== null && (l.childLanes |= n), u.tag === 22 && (e = u.stateNode, e === null || e._visibility & 1 || (c = !0)), e = u, u = u.return;
    return e.tag === 3 ? (u = e.stateNode, c && t !== null && (c = 31 - ot(n), e = u.hiddenUpdates, l = e[c], l === null ? e[c] = [t] : l.push(t), t.lane = n | 536870912), u) : null;
  }
  function er(e) {
    if (50 < mi)
      throw mi = 0, Kc = null, Error(o(185));
    for (var t = e.return; t !== null; )
      e = t, t = e.return;
    return e.tag === 3 ? e.stateNode : null;
  }
  var Fl = {};
  function By(e, t, n, l) {
    this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = l, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function pn(e, t, n, l) {
    return new By(e, t, n, l);
  }
  function Uo(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function la(e, t) {
    var n = e.alternate;
    return n === null ? (n = pn(
      e.tag,
      t,
      e.key,
      e.mode
    ), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 65011712, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
  }
  function Yd(e, t) {
    e.flags &= 65011714;
    var n = e.alternate;
    return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
      lanes: t.lanes,
      firstContext: t.firstContext
    }), e;
  }
  function tr(e, t, n, l, c, u) {
    var g = 0;
    if (l = e, typeof e == "function") Uo(e) && (g = 1);
    else if (typeof e == "string")
      g = Vb(
        e,
        n,
        W.current
      ) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
    else
      e: switch (e) {
        case $:
          return e = pn(31, n, t, c), e.elementType = $, e.lanes = u, e;
        case B:
          return vl(n.children, c, u, t);
        case X:
          g = 8, c |= 24;
          break;
        case v:
          return e = pn(12, n, t, c | 2), e.elementType = v, e.lanes = u, e;
        case U:
          return e = pn(13, n, t, c), e.elementType = U, e.lanes = u, e;
        case N:
          return e = pn(19, n, t, c), e.elementType = N, e.lanes = u, e;
        default:
          if (typeof e == "object" && e !== null)
            switch (e.$$typeof) {
              case E:
                g = 10;
                break e;
              case b:
                g = 9;
                break e;
              case T:
                g = 11;
                break e;
              case C:
                g = 14;
                break e;
              case z:
                g = 16, l = null;
                break e;
            }
          g = 29, n = Error(
            o(130, e === null ? "null" : typeof e, "")
          ), l = null;
      }
    return t = pn(g, n, t, c), t.elementType = e, t.type = l, t.lanes = u, t;
  }
  function vl(e, t, n, l) {
    return e = pn(7, e, l, t), e.lanes = n, e;
  }
  function Bo(e, t, n) {
    return e = pn(6, e, null, t), e.lanes = n, e;
  }
  function Kd(e) {
    var t = pn(18, null, null, 0);
    return t.stateNode = e, t;
  }
  function Io(e, t, n) {
    return t = pn(
      4,
      e.children !== null ? e.children : [],
      e.key,
      t
    ), t.lanes = n, t.stateNode = {
      containerInfo: e.containerInfo,
      pendingChildren: null,
      implementation: e.implementation
    }, t;
  }
  var $d = /* @__PURE__ */ new WeakMap();
  function Nn(e, t) {
    if (typeof e == "object" && e !== null) {
      var n = $d.get(e);
      return n !== void 0 ? n : (t = {
        value: e,
        source: t,
        stack: Lt(t)
      }, $d.set(e, t), t);
    }
    return {
      value: e,
      source: t,
      stack: Lt(t)
    };
  }
  var Jl = [], Wl = 0, nr = null, Zs = 0, An = [], En = 0, _a = null, Yn = 1, Kn = "";
  function sa(e, t) {
    Jl[Wl++] = Zs, Jl[Wl++] = nr, nr = e, Zs = t;
  }
  function Xd(e, t, n) {
    An[En++] = Yn, An[En++] = Kn, An[En++] = _a, _a = e;
    var l = Yn;
    e = Kn;
    var c = 32 - ot(l) - 1;
    l &= ~(1 << c), n += 1;
    var u = 32 - ot(t) + c;
    if (30 < u) {
      var g = c - c % 5;
      u = (l & (1 << g) - 1).toString(32), l >>= g, c -= g, Yn = 1 << 32 - ot(t) + c | n << c | l, Kn = u + e;
    } else
      Yn = 1 << u | n << c | l, Kn = e;
  }
  function qo(e) {
    e.return !== null && (sa(e, 1), Xd(e, 1, 0));
  }
  function Ho(e) {
    for (; e === nr; )
      nr = Jl[--Wl], Jl[Wl] = null, Zs = Jl[--Wl], Jl[Wl] = null;
    for (; e === _a; )
      _a = An[--En], An[En] = null, Kn = An[--En], An[En] = null, Yn = An[--En], An[En] = null;
  }
  function Zd(e, t) {
    An[En++] = Yn, An[En++] = Kn, An[En++] = _a, Yn = t.id, Kn = t.overflow, _a = e;
  }
  var qt = null, ut = null, Ve = !1, Ca = null, Tn = !1, Go = Error(o(519));
  function Da(e) {
    var t = Error(
      o(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw Qs(Nn(t, e)), Go;
  }
  function Qd(e) {
    var t = e.stateNode, n = e.type, l = e.memoizedProps;
    switch (t[wt] = e, t[It] = l, n) {
      case "dialog":
        Ie("cancel", t), Ie("close", t);
        break;
      case "iframe":
      case "object":
      case "embed":
        Ie("load", t);
        break;
      case "video":
      case "audio":
        for (n = 0; n < yi.length; n++)
          Ie(yi[n], t);
        break;
      case "source":
        Ie("error", t);
        break;
      case "img":
      case "image":
      case "link":
        Ie("error", t), Ie("load", t);
        break;
      case "details":
        Ie("toggle", t);
        break;
      case "input":
        Ie("invalid", t), Jt(
          t,
          l.value,
          l.defaultValue,
          l.checked,
          l.defaultChecked,
          l.type,
          l.name,
          !0
        );
        break;
      case "select":
        Ie("invalid", t);
        break;
      case "textarea":
        Ie("invalid", t), Is(t, l.value, l.defaultValue, l.children);
    }
    n = l.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || l.suppressHydrationWarning === !0 || ph(t.textContent, n) ? (l.popover != null && (Ie("beforetoggle", t), Ie("toggle", t)), l.onScroll != null && Ie("scroll", t), l.onScrollEnd != null && Ie("scrollend", t), l.onClick != null && (t.onclick = V), t = !0) : t = !1, t || Da(e, !0);
  }
  function Pd(e) {
    for (qt = e.return; qt; )
      switch (qt.tag) {
        case 5:
        case 31:
        case 13:
          Tn = !1;
          return;
        case 27:
        case 3:
          Tn = !0;
          return;
        default:
          qt = qt.return;
      }
  }
  function es(e) {
    if (e !== qt) return !1;
    if (!Ve) return Pd(e), Ve = !0, !1;
    var t = e.tag, n;
    if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = !(n !== "form" && n !== "button") || iu(e.type, e.memoizedProps)), n = !n), n && ut && Da(e), Pd(e), t === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(317));
      ut = Sh(e);
    } else if (t === 31) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(317));
      ut = Sh(e);
    } else
      t === 27 ? (t = ut, Ka(e.type) ? (e = du, du = null, ut = e) : ut = t) : ut = qt ? Cn(e.stateNode.nextSibling) : null;
    return !0;
  }
  function kl() {
    ut = qt = null, Ve = !1;
  }
  function Vo() {
    var e = Ca;
    return e !== null && (rn === null ? rn = e : rn.push.apply(
      rn,
      e
    ), Ca = null), e;
  }
  function Qs(e) {
    Ca === null ? Ca = [e] : Ca.push(e);
  }
  var Yo = R(null), xl = null, ia = null;
  function Ra(e, t, n) {
    P(Yo, t._currentValue), t._currentValue = n;
  }
  function ra(e) {
    e._currentValue = Yo.current, Y(Yo);
  }
  function Ko(e, t, n) {
    for (; e !== null; ) {
      var l = e.alternate;
      if ((e.childLanes & t) !== t ? (e.childLanes |= t, l !== null && (l.childLanes |= t)) : l !== null && (l.childLanes & t) !== t && (l.childLanes |= t), e === n) break;
      e = e.return;
    }
  }
  function $o(e, t, n, l) {
    var c = e.child;
    for (c !== null && (c.return = e); c !== null; ) {
      var u = c.dependencies;
      if (u !== null) {
        var g = c.child;
        u = u.firstContext;
        e: for (; u !== null; ) {
          var j = u;
          u = c;
          for (var G = 0; G < t.length; G++)
            if (j.context === t[G]) {
              u.lanes |= n, j = u.alternate, j !== null && (j.lanes |= n), Ko(
                u.return,
                n,
                e
              ), l || (g = null);
              break e;
            }
          u = j.next;
        }
      } else if (c.tag === 18) {
        if (g = c.return, g === null) throw Error(o(341));
        g.lanes |= n, u = g.alternate, u !== null && (u.lanes |= n), Ko(g, n, e), g = null;
      } else g = c.child;
      if (g !== null) g.return = c;
      else
        for (g = c; g !== null; ) {
          if (g === e) {
            g = null;
            break;
          }
          if (c = g.sibling, c !== null) {
            c.return = g.return, g = c;
            break;
          }
          g = g.return;
        }
      c = g;
    }
  }
  function ts(e, t, n, l) {
    e = null;
    for (var c = t, u = !1; c !== null; ) {
      if (!u) {
        if ((c.flags & 524288) !== 0) u = !0;
        else if ((c.flags & 262144) !== 0) break;
      }
      if (c.tag === 10) {
        var g = c.alternate;
        if (g === null) throw Error(o(387));
        if (g = g.memoizedProps, g !== null) {
          var j = c.type;
          fn(c.pendingProps.value, g.value) || (e !== null ? e.push(j) : e = [j]);
        }
      } else if (c === ge.current) {
        if (g = c.alternate, g === null) throw Error(o(387));
        g.memoizedState.memoizedState !== c.memoizedState.memoizedState && (e !== null ? e.push(Si) : e = [Si]);
      }
      c = c.return;
    }
    e !== null && $o(
      t,
      e,
      n,
      l
    ), t.flags |= 262144;
  }
  function ar(e) {
    for (e = e.firstContext; e !== null; ) {
      if (!fn(
        e.context._currentValue,
        e.memoizedValue
      ))
        return !0;
      e = e.next;
    }
    return !1;
  }
  function Sl(e) {
    xl = e, ia = null, e = e.dependencies, e !== null && (e.firstContext = null);
  }
  function Ht(e) {
    return Fd(xl, e);
  }
  function lr(e, t) {
    return xl === null && Sl(e), Fd(e, t);
  }
  function Fd(e, t) {
    var n = t._currentValue;
    if (t = { context: t, memoizedValue: n, next: null }, ia === null) {
      if (e === null) throw Error(o(308));
      ia = t, e.dependencies = { lanes: 0, firstContext: t }, e.flags |= 524288;
    } else ia = ia.next = t;
    return n;
  }
  var Iy = typeof AbortController < "u" ? AbortController : function() {
    var e = [], t = this.signal = {
      aborted: !1,
      addEventListener: function(n, l) {
        e.push(l);
      }
    };
    this.abort = function() {
      t.aborted = !0, e.forEach(function(n) {
        return n();
      });
    };
  }, qy = a.unstable_scheduleCallback, Hy = a.unstable_NormalPriority, jt = {
    $$typeof: E,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function Xo() {
    return {
      controller: new Iy(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function Ps(e) {
    e.refCount--, e.refCount === 0 && qy(Hy, function() {
      e.controller.abort();
    });
  }
  var Fs = null, Zo = 0, ns = 0, as = null;
  function Gy(e, t) {
    if (Fs === null) {
      var n = Fs = [];
      Zo = 0, ns = Fc(), as = {
        status: "pending",
        value: void 0,
        then: function(l) {
          n.push(l);
        }
      };
    }
    return Zo++, t.then(Jd, Jd), t;
  }
  function Jd() {
    if (--Zo === 0 && Fs !== null) {
      as !== null && (as.status = "fulfilled");
      var e = Fs;
      Fs = null, ns = 0, as = null;
      for (var t = 0; t < e.length; t++) (0, e[t])();
    }
  }
  function Vy(e, t) {
    var n = [], l = {
      status: "pending",
      value: null,
      reason: null,
      then: function(c) {
        n.push(c);
      }
    };
    return e.then(
      function() {
        l.status = "fulfilled", l.value = t;
        for (var c = 0; c < n.length; c++) (0, n[c])(t);
      },
      function(c) {
        for (l.status = "rejected", l.reason = c, c = 0; c < n.length; c++)
          (0, n[c])(void 0);
      }
    ), l;
  }
  var Wd = q.S;
  q.S = function(e, t) {
    Up = kt(), typeof t == "object" && t !== null && typeof t.then == "function" && Gy(e, t), Wd !== null && Wd(e, t);
  };
  var wl = R(null);
  function Qo() {
    var e = wl.current;
    return e !== null ? e : at.pooledCache;
  }
  function sr(e, t) {
    t === null ? P(wl, wl.current) : P(wl, t.pool);
  }
  function ef() {
    var e = Qo();
    return e === null ? null : { parent: jt._currentValue, pool: e };
  }
  var ls = Error(o(460)), Po = Error(o(474)), ir = Error(o(542)), rr = { then: function() {
  } };
  function tf(e) {
    return e = e.status, e === "fulfilled" || e === "rejected";
  }
  function nf(e, t, n) {
    switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(V, V), t = n), t.status) {
      case "fulfilled":
        return t.value;
      case "rejected":
        throw e = t.reason, lf(e), e;
      default:
        if (typeof t.status == "string") t.then(V, V);
        else {
          if (e = at, e !== null && 100 < e.shellSuspendCounter)
            throw Error(o(482));
          e = t, e.status = "pending", e.then(
            function(l) {
              if (t.status === "pending") {
                var c = t;
                c.status = "fulfilled", c.value = l;
              }
            },
            function(l) {
              if (t.status === "pending") {
                var c = t;
                c.status = "rejected", c.reason = l;
              }
            }
          );
        }
        switch (t.status) {
          case "fulfilled":
            return t.value;
          case "rejected":
            throw e = t.reason, lf(e), e;
        }
        throw Nl = t, ls;
    }
  }
  function jl(e) {
    try {
      var t = e._init;
      return t(e._payload);
    } catch (n) {
      throw n !== null && typeof n == "object" && typeof n.then == "function" ? (Nl = n, ls) : n;
    }
  }
  var Nl = null;
  function af() {
    if (Nl === null) throw Error(o(459));
    var e = Nl;
    return Nl = null, e;
  }
  function lf(e) {
    if (e === ls || e === ir)
      throw Error(o(483));
  }
  var ss = null, Js = 0;
  function or(e) {
    var t = Js;
    return Js += 1, ss === null && (ss = []), nf(ss, e, t);
  }
  function Ws(e, t) {
    t = t.props.ref, e.ref = t !== void 0 ? t : null;
  }
  function cr(e, t) {
    throw t.$$typeof === S ? Error(o(525)) : (e = Object.prototype.toString.call(t), Error(
      o(
        31,
        e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e
      )
    ));
  }
  function sf(e) {
    function t(Q, K) {
      if (e) {
        var te = Q.deletions;
        te === null ? (Q.deletions = [K], Q.flags |= 16) : te.push(K);
      }
    }
    function n(Q, K) {
      if (!e) return null;
      for (; K !== null; )
        t(Q, K), K = K.sibling;
      return null;
    }
    function l(Q) {
      for (var K = /* @__PURE__ */ new Map(); Q !== null; )
        Q.key !== null ? K.set(Q.key, Q) : K.set(Q.index, Q), Q = Q.sibling;
      return K;
    }
    function c(Q, K) {
      return Q = la(Q, K), Q.index = 0, Q.sibling = null, Q;
    }
    function u(Q, K, te) {
      return Q.index = te, e ? (te = Q.alternate, te !== null ? (te = te.index, te < K ? (Q.flags |= 67108866, K) : te) : (Q.flags |= 67108866, K)) : (Q.flags |= 1048576, K);
    }
    function g(Q) {
      return e && Q.alternate === null && (Q.flags |= 67108866), Q;
    }
    function j(Q, K, te, oe) {
      return K === null || K.tag !== 6 ? (K = Bo(te, Q.mode, oe), K.return = Q, K) : (K = c(K, te), K.return = Q, K);
    }
    function G(Q, K, te, oe) {
      var je = te.type;
      return je === B ? re(
        Q,
        K,
        te.props.children,
        oe,
        te.key
      ) : K !== null && (K.elementType === je || typeof je == "object" && je !== null && je.$$typeof === z && jl(je) === K.type) ? (K = c(K, te.props), Ws(K, te), K.return = Q, K) : (K = tr(
        te.type,
        te.key,
        te.props,
        null,
        Q.mode,
        oe
      ), Ws(K, te), K.return = Q, K);
    }
    function ne(Q, K, te, oe) {
      return K === null || K.tag !== 4 || K.stateNode.containerInfo !== te.containerInfo || K.stateNode.implementation !== te.implementation ? (K = Io(te, Q.mode, oe), K.return = Q, K) : (K = c(K, te.children || []), K.return = Q, K);
    }
    function re(Q, K, te, oe, je) {
      return K === null || K.tag !== 7 ? (K = vl(
        te,
        Q.mode,
        oe,
        je
      ), K.return = Q, K) : (K = c(K, te), K.return = Q, K);
    }
    function de(Q, K, te) {
      if (typeof K == "string" && K !== "" || typeof K == "number" || typeof K == "bigint")
        return K = Bo(
          "" + K,
          Q.mode,
          te
        ), K.return = Q, K;
      if (typeof K == "object" && K !== null) {
        switch (K.$$typeof) {
          case x:
            return te = tr(
              K.type,
              K.key,
              K.props,
              null,
              Q.mode,
              te
            ), Ws(te, K), te.return = Q, te;
          case A:
            return K = Io(
              K,
              Q.mode,
              te
            ), K.return = Q, K;
          case z:
            return K = jl(K), de(Q, K, te);
        }
        if (H(K) || Z(K))
          return K = vl(
            K,
            Q.mode,
            te,
            null
          ), K.return = Q, K;
        if (typeof K.then == "function")
          return de(Q, or(K), te);
        if (K.$$typeof === E)
          return de(
            Q,
            lr(Q, K),
            te
          );
        cr(Q, K);
      }
      return null;
    }
    function ae(Q, K, te, oe) {
      var je = K !== null ? K.key : null;
      if (typeof te == "string" && te !== "" || typeof te == "number" || typeof te == "bigint")
        return je !== null ? null : j(Q, K, "" + te, oe);
      if (typeof te == "object" && te !== null) {
        switch (te.$$typeof) {
          case x:
            return te.key === je ? G(Q, K, te, oe) : null;
          case A:
            return te.key === je ? ne(Q, K, te, oe) : null;
          case z:
            return te = jl(te), ae(Q, K, te, oe);
        }
        if (H(te) || Z(te))
          return je !== null ? null : re(Q, K, te, oe, null);
        if (typeof te.then == "function")
          return ae(
            Q,
            K,
            or(te),
            oe
          );
        if (te.$$typeof === E)
          return ae(
            Q,
            K,
            lr(Q, te),
            oe
          );
        cr(Q, te);
      }
      return null;
    }
    function ie(Q, K, te, oe, je) {
      if (typeof oe == "string" && oe !== "" || typeof oe == "number" || typeof oe == "bigint")
        return Q = Q.get(te) || null, j(K, Q, "" + oe, je);
      if (typeof oe == "object" && oe !== null) {
        switch (oe.$$typeof) {
          case x:
            return Q = Q.get(
              oe.key === null ? te : oe.key
            ) || null, G(K, Q, oe, je);
          case A:
            return Q = Q.get(
              oe.key === null ? te : oe.key
            ) || null, ne(K, Q, oe, je);
          case z:
            return oe = jl(oe), ie(
              Q,
              K,
              te,
              oe,
              je
            );
        }
        if (H(oe) || Z(oe))
          return Q = Q.get(te) || null, re(K, Q, oe, je, null);
        if (typeof oe.then == "function")
          return ie(
            Q,
            K,
            te,
            or(oe),
            je
          );
        if (oe.$$typeof === E)
          return ie(
            Q,
            K,
            te,
            lr(K, oe),
            je
          );
        cr(K, oe);
      }
      return null;
    }
    function be(Q, K, te, oe) {
      for (var je = null, Ye = null, Se = K, Me = K = 0, He = null; Se !== null && Me < te.length; Me++) {
        Se.index > Me ? (He = Se, Se = null) : He = Se.sibling;
        var Ke = ae(
          Q,
          Se,
          te[Me],
          oe
        );
        if (Ke === null) {
          Se === null && (Se = He);
          break;
        }
        e && Se && Ke.alternate === null && t(Q, Se), K = u(Ke, K, Me), Ye === null ? je = Ke : Ye.sibling = Ke, Ye = Ke, Se = He;
      }
      if (Me === te.length)
        return n(Q, Se), Ve && sa(Q, Me), je;
      if (Se === null) {
        for (; Me < te.length; Me++)
          Se = de(Q, te[Me], oe), Se !== null && (K = u(
            Se,
            K,
            Me
          ), Ye === null ? je = Se : Ye.sibling = Se, Ye = Se);
        return Ve && sa(Q, Me), je;
      }
      for (Se = l(Se); Me < te.length; Me++)
        He = ie(
          Se,
          Q,
          Me,
          te[Me],
          oe
        ), He !== null && (e && He.alternate !== null && Se.delete(
          He.key === null ? Me : He.key
        ), K = u(
          He,
          K,
          Me
        ), Ye === null ? je = He : Ye.sibling = He, Ye = He);
      return e && Se.forEach(function(Pa) {
        return t(Q, Pa);
      }), Ve && sa(Q, Me), je;
    }
    function Ae(Q, K, te, oe) {
      if (te == null) throw Error(o(151));
      for (var je = null, Ye = null, Se = K, Me = K = 0, He = null, Ke = te.next(); Se !== null && !Ke.done; Me++, Ke = te.next()) {
        Se.index > Me ? (He = Se, Se = null) : He = Se.sibling;
        var Pa = ae(Q, Se, Ke.value, oe);
        if (Pa === null) {
          Se === null && (Se = He);
          break;
        }
        e && Se && Pa.alternate === null && t(Q, Se), K = u(Pa, K, Me), Ye === null ? je = Pa : Ye.sibling = Pa, Ye = Pa, Se = He;
      }
      if (Ke.done)
        return n(Q, Se), Ve && sa(Q, Me), je;
      if (Se === null) {
        for (; !Ke.done; Me++, Ke = te.next())
          Ke = de(Q, Ke.value, oe), Ke !== null && (K = u(Ke, K, Me), Ye === null ? je = Ke : Ye.sibling = Ke, Ye = Ke);
        return Ve && sa(Q, Me), je;
      }
      for (Se = l(Se); !Ke.done; Me++, Ke = te.next())
        Ke = ie(Se, Q, Me, Ke.value, oe), Ke !== null && (e && Ke.alternate !== null && Se.delete(Ke.key === null ? Me : Ke.key), K = u(Ke, K, Me), Ye === null ? je = Ke : Ye.sibling = Ke, Ye = Ke);
      return e && Se.forEach(function(ev) {
        return t(Q, ev);
      }), Ve && sa(Q, Me), je;
    }
    function et(Q, K, te, oe) {
      if (typeof te == "object" && te !== null && te.type === B && te.key === null && (te = te.props.children), typeof te == "object" && te !== null) {
        switch (te.$$typeof) {
          case x:
            e: {
              for (var je = te.key; K !== null; ) {
                if (K.key === je) {
                  if (je = te.type, je === B) {
                    if (K.tag === 7) {
                      n(
                        Q,
                        K.sibling
                      ), oe = c(
                        K,
                        te.props.children
                      ), oe.return = Q, Q = oe;
                      break e;
                    }
                  } else if (K.elementType === je || typeof je == "object" && je !== null && je.$$typeof === z && jl(je) === K.type) {
                    n(
                      Q,
                      K.sibling
                    ), oe = c(K, te.props), Ws(oe, te), oe.return = Q, Q = oe;
                    break e;
                  }
                  n(Q, K);
                  break;
                } else t(Q, K);
                K = K.sibling;
              }
              te.type === B ? (oe = vl(
                te.props.children,
                Q.mode,
                oe,
                te.key
              ), oe.return = Q, Q = oe) : (oe = tr(
                te.type,
                te.key,
                te.props,
                null,
                Q.mode,
                oe
              ), Ws(oe, te), oe.return = Q, Q = oe);
            }
            return g(Q);
          case A:
            e: {
              for (je = te.key; K !== null; ) {
                if (K.key === je)
                  if (K.tag === 4 && K.stateNode.containerInfo === te.containerInfo && K.stateNode.implementation === te.implementation) {
                    n(
                      Q,
                      K.sibling
                    ), oe = c(K, te.children || []), oe.return = Q, Q = oe;
                    break e;
                  } else {
                    n(Q, K);
                    break;
                  }
                else t(Q, K);
                K = K.sibling;
              }
              oe = Io(te, Q.mode, oe), oe.return = Q, Q = oe;
            }
            return g(Q);
          case z:
            return te = jl(te), et(
              Q,
              K,
              te,
              oe
            );
        }
        if (H(te))
          return be(
            Q,
            K,
            te,
            oe
          );
        if (Z(te)) {
          if (je = Z(te), typeof je != "function") throw Error(o(150));
          return te = je.call(te), Ae(
            Q,
            K,
            te,
            oe
          );
        }
        if (typeof te.then == "function")
          return et(
            Q,
            K,
            or(te),
            oe
          );
        if (te.$$typeof === E)
          return et(
            Q,
            K,
            lr(Q, te),
            oe
          );
        cr(Q, te);
      }
      return typeof te == "string" && te !== "" || typeof te == "number" || typeof te == "bigint" ? (te = "" + te, K !== null && K.tag === 6 ? (n(Q, K.sibling), oe = c(K, te), oe.return = Q, Q = oe) : (n(Q, K), oe = Bo(te, Q.mode, oe), oe.return = Q, Q = oe), g(Q)) : n(Q, K);
    }
    return function(Q, K, te, oe) {
      try {
        Js = 0;
        var je = et(
          Q,
          K,
          te,
          oe
        );
        return ss = null, je;
      } catch (Se) {
        if (Se === ls || Se === ir) throw Se;
        var Ye = pn(29, Se, null, Q.mode);
        return Ye.lanes = oe, Ye.return = Q, Ye;
      }
    };
  }
  var Al = sf(!0), rf = sf(!1), Ma = !1;
  function Fo(e) {
    e.updateQueue = {
      baseState: e.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function Jo(e, t) {
    e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
      baseState: e.baseState,
      firstBaseUpdate: e.firstBaseUpdate,
      lastBaseUpdate: e.lastBaseUpdate,
      shared: e.shared,
      callbacks: null
    });
  }
  function Oa(e) {
    return { lane: e, tag: 0, payload: null, callback: null, next: null };
  }
  function La(e, t, n) {
    var l = e.updateQueue;
    if (l === null) return null;
    if (l = l.shared, (Xe & 2) !== 0) {
      var c = l.pending;
      return c === null ? t.next = t : (t.next = c.next, c.next = t), l.pending = t, t = er(e), Vd(e, null, n), t;
    }
    return Wi(e, l, t, n), er(e);
  }
  function ei(e, t, n) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (n & 4194048) !== 0)) {
      var l = t.lanes;
      l &= e.pendingLanes, n |= l, t.lanes = n, St(e, n);
    }
  }
  function Wo(e, t) {
    var n = e.updateQueue, l = e.alternate;
    if (l !== null && (l = l.updateQueue, n === l)) {
      var c = null, u = null;
      if (n = n.firstBaseUpdate, n !== null) {
        do {
          var g = {
            lane: n.lane,
            tag: n.tag,
            payload: n.payload,
            callback: null,
            next: null
          };
          u === null ? c = u = g : u = u.next = g, n = n.next;
        } while (n !== null);
        u === null ? c = u = t : u = u.next = t;
      } else c = u = t;
      n = {
        baseState: l.baseState,
        firstBaseUpdate: c,
        lastBaseUpdate: u,
        shared: l.shared,
        callbacks: l.callbacks
      }, e.updateQueue = n;
      return;
    }
    e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
  }
  var ec = !1;
  function ti() {
    if (ec) {
      var e = as;
      if (e !== null) throw e;
    }
  }
  function ni(e, t, n, l) {
    ec = !1;
    var c = e.updateQueue;
    Ma = !1;
    var u = c.firstBaseUpdate, g = c.lastBaseUpdate, j = c.shared.pending;
    if (j !== null) {
      c.shared.pending = null;
      var G = j, ne = G.next;
      G.next = null, g === null ? u = ne : g.next = ne, g = G;
      var re = e.alternate;
      re !== null && (re = re.updateQueue, j = re.lastBaseUpdate, j !== g && (j === null ? re.firstBaseUpdate = ne : j.next = ne, re.lastBaseUpdate = G));
    }
    if (u !== null) {
      var de = c.baseState;
      g = 0, re = ne = G = null, j = u;
      do {
        var ae = j.lane & -536870913, ie = ae !== j.lane;
        if (ie ? (qe & ae) === ae : (l & ae) === ae) {
          ae !== 0 && ae === ns && (ec = !0), re !== null && (re = re.next = {
            lane: 0,
            tag: j.tag,
            payload: j.payload,
            callback: null,
            next: null
          });
          e: {
            var be = e, Ae = j;
            ae = t;
            var et = n;
            switch (Ae.tag) {
              case 1:
                if (be = Ae.payload, typeof be == "function") {
                  de = be.call(et, de, ae);
                  break e;
                }
                de = be;
                break e;
              case 3:
                be.flags = be.flags & -65537 | 128;
              case 0:
                if (be = Ae.payload, ae = typeof be == "function" ? be.call(et, de, ae) : be, ae == null) break e;
                de = w({}, de, ae);
                break e;
              case 2:
                Ma = !0;
            }
          }
          ae = j.callback, ae !== null && (e.flags |= 64, ie && (e.flags |= 8192), ie = c.callbacks, ie === null ? c.callbacks = [ae] : ie.push(ae));
        } else
          ie = {
            lane: ae,
            tag: j.tag,
            payload: j.payload,
            callback: j.callback,
            next: null
          }, re === null ? (ne = re = ie, G = de) : re = re.next = ie, g |= ae;
        if (j = j.next, j === null) {
          if (j = c.shared.pending, j === null)
            break;
          ie = j, j = ie.next, ie.next = null, c.lastBaseUpdate = ie, c.shared.pending = null;
        }
      } while (!0);
      re === null && (G = de), c.baseState = G, c.firstBaseUpdate = ne, c.lastBaseUpdate = re, u === null && (c.shared.lanes = 0), qa |= g, e.lanes = g, e.memoizedState = de;
    }
  }
  function of(e, t) {
    if (typeof e != "function")
      throw Error(o(191, e));
    e.call(t);
  }
  function cf(e, t) {
    var n = e.callbacks;
    if (n !== null)
      for (e.callbacks = null, e = 0; e < n.length; e++)
        of(n[e], t);
  }
  var is = R(null), ur = R(0);
  function uf(e, t) {
    e = ga, P(ur, e), P(is, t), ga = e | t.baseLanes;
  }
  function tc() {
    P(ur, ga), P(is, is.current);
  }
  function nc() {
    ga = ur.current, Y(is), Y(ur);
  }
  var hn = R(null), _n = null;
  function za(e) {
    var t = e.alternate;
    P(bt, bt.current & 1), P(hn, e), _n === null && (t === null || is.current !== null || t.memoizedState !== null) && (_n = e);
  }
  function ac(e) {
    P(bt, bt.current), P(hn, e), _n === null && (_n = e);
  }
  function df(e) {
    e.tag === 22 ? (P(bt, bt.current), P(hn, e), _n === null && (_n = e)) : Ua();
  }
  function Ua() {
    P(bt, bt.current), P(hn, hn.current);
  }
  function mn(e) {
    Y(hn), _n === e && (_n = null), Y(bt);
  }
  var bt = R(0);
  function dr(e) {
    for (var t = e; t !== null; ) {
      if (t.tag === 13) {
        var n = t.memoizedState;
        if (n !== null && (n = n.dehydrated, n === null || cu(n) || uu(n)))
          return t;
      } else if (t.tag === 19 && (t.memoizedProps.revealOrder === "forwards" || t.memoizedProps.revealOrder === "backwards" || t.memoizedProps.revealOrder === "unstable_legacy-backwards" || t.memoizedProps.revealOrder === "together")) {
        if ((t.flags & 128) !== 0) return t;
      } else if (t.child !== null) {
        t.child.return = t, t = t.child;
        continue;
      }
      if (t === e) break;
      for (; t.sibling === null; ) {
        if (t.return === null || t.return === e) return null;
        t = t.return;
      }
      t.sibling.return = t.return, t = t.sibling;
    }
    return null;
  }
  var oa = 0, Re = null, Je = null, Nt = null, fr = !1, rs = !1, El = !1, pr = 0, ai = 0, os = null, Yy = 0;
  function mt() {
    throw Error(o(321));
  }
  function lc(e, t) {
    if (t === null) return !1;
    for (var n = 0; n < t.length && n < e.length; n++)
      if (!fn(e[n], t[n])) return !1;
    return !0;
  }
  function sc(e, t, n, l, c, u) {
    return oa = u, Re = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, q.H = e === null || e.memoizedState === null ? Zf : kc, El = !1, u = n(l, c), El = !1, rs && (u = pf(
      t,
      n,
      l,
      c
    )), ff(e), u;
  }
  function ff(e) {
    q.H = ii;
    var t = Je !== null && Je.next !== null;
    if (oa = 0, Nt = Je = Re = null, fr = !1, ai = 0, os = null, t) throw Error(o(300));
    e === null || At || (e = e.dependencies, e !== null && ar(e) && (At = !0));
  }
  function pf(e, t, n, l) {
    Re = e;
    var c = 0;
    do {
      if (rs && (os = null), ai = 0, rs = !1, 25 <= c) throw Error(o(301));
      if (c += 1, Nt = Je = null, e.updateQueue != null) {
        var u = e.updateQueue;
        u.lastEffect = null, u.events = null, u.stores = null, u.memoCache != null && (u.memoCache.index = 0);
      }
      q.H = Qf, u = t(n, l);
    } while (rs);
    return u;
  }
  function Ky() {
    var e = q.H, t = e.useState()[0];
    return t = typeof t.then == "function" ? li(t) : t, e = e.useState()[0], (Je !== null ? Je.memoizedState : null) !== e && (Re.flags |= 1024), t;
  }
  function ic() {
    var e = pr !== 0;
    return pr = 0, e;
  }
  function rc(e, t, n) {
    t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
  }
  function oc(e) {
    if (fr) {
      for (e = e.memoizedState; e !== null; ) {
        var t = e.queue;
        t !== null && (t.pending = null), e = e.next;
      }
      fr = !1;
    }
    oa = 0, Nt = Je = Re = null, rs = !1, ai = pr = 0, os = null;
  }
  function Wt() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return Nt === null ? Re.memoizedState = Nt = e : Nt = Nt.next = e, Nt;
  }
  function vt() {
    if (Je === null) {
      var e = Re.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = Je.next;
    var t = Nt === null ? Re.memoizedState : Nt.next;
    if (t !== null)
      Nt = t, Je = e;
    else {
      if (e === null)
        throw Re.alternate === null ? Error(o(467)) : Error(o(310));
      Je = e, e = {
        memoizedState: Je.memoizedState,
        baseState: Je.baseState,
        baseQueue: Je.baseQueue,
        queue: Je.queue,
        next: null
      }, Nt === null ? Re.memoizedState = Nt = e : Nt = Nt.next = e;
    }
    return Nt;
  }
  function hr() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function li(e) {
    var t = ai;
    return ai += 1, os === null && (os = []), e = nf(os, e, t), t = Re, (Nt === null ? t.memoizedState : Nt.next) === null && (t = t.alternate, q.H = t === null || t.memoizedState === null ? Zf : kc), e;
  }
  function mr(e) {
    if (e !== null && typeof e == "object") {
      if (typeof e.then == "function") return li(e);
      if (e.$$typeof === E) return Ht(e);
    }
    throw Error(o(438, String(e)));
  }
  function cc(e) {
    var t = null, n = Re.updateQueue;
    if (n !== null && (t = n.memoCache), t == null) {
      var l = Re.alternate;
      l !== null && (l = l.updateQueue, l !== null && (l = l.memoCache, l != null && (t = {
        data: l.data.map(function(c) {
          return c.slice();
        }),
        index: 0
      })));
    }
    if (t == null && (t = { data: [], index: 0 }), n === null && (n = hr(), Re.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0)
      for (n = t.data[t.index] = Array(e), l = 0; l < e; l++)
        n[l] = F;
    return t.index++, n;
  }
  function ca(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function gr(e) {
    var t = vt();
    return uc(t, Je, e);
  }
  function uc(e, t, n) {
    var l = e.queue;
    if (l === null) throw Error(o(311));
    l.lastRenderedReducer = n;
    var c = e.baseQueue, u = l.pending;
    if (u !== null) {
      if (c !== null) {
        var g = c.next;
        c.next = u.next, u.next = g;
      }
      t.baseQueue = c = u, l.pending = null;
    }
    if (u = e.baseState, c === null) e.memoizedState = u;
    else {
      t = c.next;
      var j = g = null, G = null, ne = t, re = !1;
      do {
        var de = ne.lane & -536870913;
        if (de !== ne.lane ? (qe & de) === de : (oa & de) === de) {
          var ae = ne.revertLane;
          if (ae === 0)
            G !== null && (G = G.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: ne.action,
              hasEagerState: ne.hasEagerState,
              eagerState: ne.eagerState,
              next: null
            }), de === ns && (re = !0);
          else if ((oa & ae) === ae) {
            ne = ne.next, ae === ns && (re = !0);
            continue;
          } else
            de = {
              lane: 0,
              revertLane: ne.revertLane,
              gesture: null,
              action: ne.action,
              hasEagerState: ne.hasEagerState,
              eagerState: ne.eagerState,
              next: null
            }, G === null ? (j = G = de, g = u) : G = G.next = de, Re.lanes |= ae, qa |= ae;
          de = ne.action, El && n(u, de), u = ne.hasEagerState ? ne.eagerState : n(u, de);
        } else
          ae = {
            lane: de,
            revertLane: ne.revertLane,
            gesture: ne.gesture,
            action: ne.action,
            hasEagerState: ne.hasEagerState,
            eagerState: ne.eagerState,
            next: null
          }, G === null ? (j = G = ae, g = u) : G = G.next = ae, Re.lanes |= de, qa |= de;
        ne = ne.next;
      } while (ne !== null && ne !== t);
      if (G === null ? g = u : G.next = j, !fn(u, e.memoizedState) && (At = !0, re && (n = as, n !== null)))
        throw n;
      e.memoizedState = u, e.baseState = g, e.baseQueue = G, l.lastRenderedState = u;
    }
    return c === null && (l.lanes = 0), [e.memoizedState, l.dispatch];
  }
  function dc(e) {
    var t = vt(), n = t.queue;
    if (n === null) throw Error(o(311));
    n.lastRenderedReducer = e;
    var l = n.dispatch, c = n.pending, u = t.memoizedState;
    if (c !== null) {
      n.pending = null;
      var g = c = c.next;
      do
        u = e(u, g.action), g = g.next;
      while (g !== c);
      fn(u, t.memoizedState) || (At = !0), t.memoizedState = u, t.baseQueue === null && (t.baseState = u), n.lastRenderedState = u;
    }
    return [u, l];
  }
  function hf(e, t, n) {
    var l = Re, c = vt(), u = Ve;
    if (u) {
      if (n === void 0) throw Error(o(407));
      n = n();
    } else n = t();
    var g = !fn(
      (Je || c).memoizedState,
      n
    );
    if (g && (c.memoizedState = n, At = !0), c = c.queue, hc(yf.bind(null, l, c, e), [
      e
    ]), c.getSnapshot !== t || g || Nt !== null && Nt.memoizedState.tag & 1) {
      if (l.flags |= 2048, cs(
        9,
        { destroy: void 0 },
        gf.bind(
          null,
          l,
          c,
          n,
          t
        ),
        null
      ), at === null) throw Error(o(349));
      u || (oa & 127) !== 0 || mf(l, t, n);
    }
    return n;
  }
  function mf(e, t, n) {
    e.flags |= 16384, e = { getSnapshot: t, value: n }, t = Re.updateQueue, t === null ? (t = hr(), Re.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
  }
  function gf(e, t, n, l) {
    t.value = n, t.getSnapshot = l, bf(t) && vf(e);
  }
  function yf(e, t, n) {
    return n(function() {
      bf(t) && vf(e);
    });
  }
  function bf(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var n = t();
      return !fn(e, n);
    } catch {
      return !0;
    }
  }
  function vf(e) {
    var t = bl(e, 2);
    t !== null && on(t, e, 2);
  }
  function fc(e) {
    var t = Wt();
    if (typeof e == "function") {
      var n = e;
      if (e = n(), El) {
        Pt(!0);
        try {
          n();
        } finally {
          Pt(!1);
        }
      }
    }
    return t.memoizedState = t.baseState = e, t.queue = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: ca,
      lastRenderedState: e
    }, t;
  }
  function kf(e, t, n, l) {
    return e.baseState = n, uc(
      e,
      Je,
      typeof l == "function" ? l : ca
    );
  }
  function $y(e, t, n, l, c) {
    if (vr(e)) throw Error(o(485));
    if (e = t.action, e !== null) {
      var u = {
        payload: c,
        action: e,
        next: null,
        isTransition: !0,
        status: "pending",
        value: null,
        reason: null,
        listeners: [],
        then: function(g) {
          u.listeners.push(g);
        }
      };
      q.T !== null ? n(!0) : u.isTransition = !1, l(u), n = t.pending, n === null ? (u.next = t.pending = u, xf(t, u)) : (u.next = n.next, t.pending = n.next = u);
    }
  }
  function xf(e, t) {
    var n = t.action, l = t.payload, c = e.state;
    if (t.isTransition) {
      var u = q.T, g = {};
      q.T = g;
      try {
        var j = n(c, l), G = q.S;
        G !== null && G(g, j), Sf(e, t, j);
      } catch (ne) {
        pc(e, t, ne);
      } finally {
        u !== null && g.types !== null && (u.types = g.types), q.T = u;
      }
    } else
      try {
        u = n(c, l), Sf(e, t, u);
      } catch (ne) {
        pc(e, t, ne);
      }
  }
  function Sf(e, t, n) {
    n !== null && typeof n == "object" && typeof n.then == "function" ? n.then(
      function(l) {
        wf(e, t, l);
      },
      function(l) {
        return pc(e, t, l);
      }
    ) : wf(e, t, n);
  }
  function wf(e, t, n) {
    t.status = "fulfilled", t.value = n, jf(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, xf(e, n)));
  }
  function pc(e, t, n) {
    var l = e.pending;
    if (e.pending = null, l !== null) {
      l = l.next;
      do
        t.status = "rejected", t.reason = n, jf(t), t = t.next;
      while (t !== l);
    }
    e.action = null;
  }
  function jf(e) {
    e = e.listeners;
    for (var t = 0; t < e.length; t++) (0, e[t])();
  }
  function Nf(e, t) {
    return t;
  }
  function Af(e, t) {
    if (Ve) {
      var n = at.formState;
      if (n !== null) {
        e: {
          var l = Re;
          if (Ve) {
            if (ut) {
              t: {
                for (var c = ut, u = Tn; c.nodeType !== 8; ) {
                  if (!u) {
                    c = null;
                    break t;
                  }
                  if (c = Cn(
                    c.nextSibling
                  ), c === null) {
                    c = null;
                    break t;
                  }
                }
                u = c.data, c = u === "F!" || u === "F" ? c : null;
              }
              if (c) {
                ut = Cn(
                  c.nextSibling
                ), l = c.data === "F!";
                break e;
              }
            }
            Da(l);
          }
          l = !1;
        }
        l && (t = n[0]);
      }
    }
    return n = Wt(), n.memoizedState = n.baseState = t, l = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Nf,
      lastRenderedState: t
    }, n.queue = l, n = Kf.bind(
      null,
      Re,
      l
    ), l.dispatch = n, l = fc(!1), u = vc.bind(
      null,
      Re,
      !1,
      l.queue
    ), l = Wt(), c = {
      state: t,
      dispatch: null,
      action: e,
      pending: null
    }, l.queue = c, n = $y.bind(
      null,
      Re,
      c,
      u,
      n
    ), c.dispatch = n, l.memoizedState = e, [t, n, !1];
  }
  function Ef(e) {
    var t = vt();
    return Tf(t, Je, e);
  }
  function Tf(e, t, n) {
    if (t = uc(
      e,
      t,
      Nf
    )[0], e = gr(ca)[0], typeof t == "object" && t !== null && typeof t.then == "function")
      try {
        var l = li(t);
      } catch (g) {
        throw g === ls ? ir : g;
      }
    else l = t;
    t = vt();
    var c = t.queue, u = c.dispatch;
    return n !== t.memoizedState && (Re.flags |= 2048, cs(
      9,
      { destroy: void 0 },
      Xy.bind(null, c, n),
      null
    )), [l, u, e];
  }
  function Xy(e, t) {
    e.action = t;
  }
  function _f(e) {
    var t = vt(), n = Je;
    if (n !== null)
      return Tf(t, n, e);
    vt(), t = t.memoizedState, n = vt();
    var l = n.queue.dispatch;
    return n.memoizedState = e, [t, l, !1];
  }
  function cs(e, t, n, l) {
    return e = { tag: e, create: n, deps: l, inst: t, next: null }, t = Re.updateQueue, t === null && (t = hr(), Re.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (l = n.next, n.next = e, e.next = l, t.lastEffect = e), e;
  }
  function Cf() {
    return vt().memoizedState;
  }
  function yr(e, t, n, l) {
    var c = Wt();
    Re.flags |= e, c.memoizedState = cs(
      1 | t,
      { destroy: void 0 },
      n,
      l === void 0 ? null : l
    );
  }
  function br(e, t, n, l) {
    var c = vt();
    l = l === void 0 ? null : l;
    var u = c.memoizedState.inst;
    Je !== null && l !== null && lc(l, Je.memoizedState.deps) ? c.memoizedState = cs(t, u, n, l) : (Re.flags |= e, c.memoizedState = cs(
      1 | t,
      u,
      n,
      l
    ));
  }
  function Df(e, t) {
    yr(8390656, 8, e, t);
  }
  function hc(e, t) {
    br(2048, 8, e, t);
  }
  function Zy(e) {
    Re.flags |= 4;
    var t = Re.updateQueue;
    if (t === null)
      t = hr(), Re.updateQueue = t, t.events = [e];
    else {
      var n = t.events;
      n === null ? t.events = [e] : n.push(e);
    }
  }
  function Rf(e) {
    var t = vt().memoizedState;
    return Zy({ ref: t, nextImpl: e }), function() {
      if ((Xe & 2) !== 0) throw Error(o(440));
      return t.impl.apply(void 0, arguments);
    };
  }
  function Mf(e, t) {
    return br(4, 2, e, t);
  }
  function Of(e, t) {
    return br(4, 4, e, t);
  }
  function Lf(e, t) {
    if (typeof t == "function") {
      e = e();
      var n = t(e);
      return function() {
        typeof n == "function" ? n() : t(null);
      };
    }
    if (t != null)
      return e = e(), t.current = e, function() {
        t.current = null;
      };
  }
  function zf(e, t, n) {
    n = n != null ? n.concat([e]) : null, br(4, 4, Lf.bind(null, t, e), n);
  }
  function mc() {
  }
  function Uf(e, t) {
    var n = vt();
    t = t === void 0 ? null : t;
    var l = n.memoizedState;
    return t !== null && lc(t, l[1]) ? l[0] : (n.memoizedState = [e, t], e);
  }
  function Bf(e, t) {
    var n = vt();
    t = t === void 0 ? null : t;
    var l = n.memoizedState;
    if (t !== null && lc(t, l[1]))
      return l[0];
    if (l = e(), El) {
      Pt(!0);
      try {
        e();
      } finally {
        Pt(!1);
      }
    }
    return n.memoizedState = [l, t], l;
  }
  function gc(e, t, n) {
    return n === void 0 || (oa & 1073741824) !== 0 && (qe & 261930) === 0 ? e.memoizedState = t : (e.memoizedState = n, e = Ip(), Re.lanes |= e, qa |= e, n);
  }
  function If(e, t, n, l) {
    return fn(n, t) ? n : is.current !== null ? (e = gc(e, n, l), fn(e, t) || (At = !0), e) : (oa & 42) === 0 || (oa & 1073741824) !== 0 && (qe & 261930) === 0 ? (At = !0, e.memoizedState = n) : (e = Ip(), Re.lanes |= e, qa |= e, t);
  }
  function qf(e, t, n, l, c) {
    var u = I.p;
    I.p = u !== 0 && 8 > u ? u : 8;
    var g = q.T, j = {};
    q.T = j, vc(e, !1, t, n);
    try {
      var G = c(), ne = q.S;
      if (ne !== null && ne(j, G), G !== null && typeof G == "object" && typeof G.then == "function") {
        var re = Vy(
          G,
          l
        );
        si(
          e,
          t,
          re,
          bn(e)
        );
      } else
        si(
          e,
          t,
          l,
          bn(e)
        );
    } catch (de) {
      si(
        e,
        t,
        { then: function() {
        }, status: "rejected", reason: de },
        bn()
      );
    } finally {
      I.p = u, g !== null && j.types !== null && (g.types = j.types), q.T = g;
    }
  }
  function Qy() {
  }
  function yc(e, t, n, l) {
    if (e.tag !== 5) throw Error(o(476));
    var c = Hf(e).queue;
    qf(
      e,
      c,
      t,
      M,
      n === null ? Qy : function() {
        return Gf(e), n(l);
      }
    );
  }
  function Hf(e) {
    var t = e.memoizedState;
    if (t !== null) return t;
    t = {
      memoizedState: M,
      baseState: M,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: ca,
        lastRenderedState: M
      },
      next: null
    };
    var n = {};
    return t.next = {
      memoizedState: n,
      baseState: n,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: ca,
        lastRenderedState: n
      },
      next: null
    }, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
  }
  function Gf(e) {
    var t = Hf(e);
    t.next === null && (t = e.alternate.memoizedState), si(
      e,
      t.next.queue,
      {},
      bn()
    );
  }
  function bc() {
    return Ht(Si);
  }
  function Vf() {
    return vt().memoizedState;
  }
  function Yf() {
    return vt().memoizedState;
  }
  function Py(e) {
    for (var t = e.return; t !== null; ) {
      switch (t.tag) {
        case 24:
        case 3:
          var n = bn();
          e = Oa(n);
          var l = La(t, e, n);
          l !== null && (on(l, t, n), ei(l, t, n)), t = { cache: Xo() }, e.payload = t;
          return;
      }
      t = t.return;
    }
  }
  function Fy(e, t, n) {
    var l = bn();
    n = {
      lane: l,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, vr(e) ? $f(t, n) : (n = zo(e, t, n, l), n !== null && (on(n, e, l), Xf(n, t, l)));
  }
  function Kf(e, t, n) {
    var l = bn();
    si(e, t, n, l);
  }
  function si(e, t, n, l) {
    var c = {
      lane: l,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (vr(e)) $f(t, c);
    else {
      var u = e.alternate;
      if (e.lanes === 0 && (u === null || u.lanes === 0) && (u = t.lastRenderedReducer, u !== null))
        try {
          var g = t.lastRenderedState, j = u(g, n);
          if (c.hasEagerState = !0, c.eagerState = j, fn(j, g))
            return Wi(e, t, c, 0), at === null && Ji(), !1;
        } catch {
        }
      if (n = zo(e, t, c, l), n !== null)
        return on(n, e, l), Xf(n, t, l), !0;
    }
    return !1;
  }
  function vc(e, t, n, l) {
    if (l = {
      lane: 2,
      revertLane: Fc(),
      gesture: null,
      action: l,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, vr(e)) {
      if (t) throw Error(o(479));
    } else
      t = zo(
        e,
        n,
        l,
        2
      ), t !== null && on(t, e, 2);
  }
  function vr(e) {
    var t = e.alternate;
    return e === Re || t !== null && t === Re;
  }
  function $f(e, t) {
    rs = fr = !0;
    var n = e.pending;
    n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
  }
  function Xf(e, t, n) {
    if ((n & 4194048) !== 0) {
      var l = t.lanes;
      l &= e.pendingLanes, n |= l, t.lanes = n, St(e, n);
    }
  }
  var ii = {
    readContext: Ht,
    use: mr,
    useCallback: mt,
    useContext: mt,
    useEffect: mt,
    useImperativeHandle: mt,
    useLayoutEffect: mt,
    useInsertionEffect: mt,
    useMemo: mt,
    useReducer: mt,
    useRef: mt,
    useState: mt,
    useDebugValue: mt,
    useDeferredValue: mt,
    useTransition: mt,
    useSyncExternalStore: mt,
    useId: mt,
    useHostTransitionStatus: mt,
    useFormState: mt,
    useActionState: mt,
    useOptimistic: mt,
    useMemoCache: mt,
    useCacheRefresh: mt
  };
  ii.useEffectEvent = mt;
  var Zf = {
    readContext: Ht,
    use: mr,
    useCallback: function(e, t) {
      return Wt().memoizedState = [
        e,
        t === void 0 ? null : t
      ], e;
    },
    useContext: Ht,
    useEffect: Df,
    useImperativeHandle: function(e, t, n) {
      n = n != null ? n.concat([e]) : null, yr(
        4194308,
        4,
        Lf.bind(null, t, e),
        n
      );
    },
    useLayoutEffect: function(e, t) {
      return yr(4194308, 4, e, t);
    },
    useInsertionEffect: function(e, t) {
      yr(4, 2, e, t);
    },
    useMemo: function(e, t) {
      var n = Wt();
      t = t === void 0 ? null : t;
      var l = e();
      if (El) {
        Pt(!0);
        try {
          e();
        } finally {
          Pt(!1);
        }
      }
      return n.memoizedState = [l, t], l;
    },
    useReducer: function(e, t, n) {
      var l = Wt();
      if (n !== void 0) {
        var c = n(t);
        if (El) {
          Pt(!0);
          try {
            n(t);
          } finally {
            Pt(!1);
          }
        }
      } else c = t;
      return l.memoizedState = l.baseState = c, e = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: e,
        lastRenderedState: c
      }, l.queue = e, e = e.dispatch = Fy.bind(
        null,
        Re,
        e
      ), [l.memoizedState, e];
    },
    useRef: function(e) {
      var t = Wt();
      return e = { current: e }, t.memoizedState = e;
    },
    useState: function(e) {
      e = fc(e);
      var t = e.queue, n = Kf.bind(null, Re, t);
      return t.dispatch = n, [e.memoizedState, n];
    },
    useDebugValue: mc,
    useDeferredValue: function(e, t) {
      var n = Wt();
      return gc(n, e, t);
    },
    useTransition: function() {
      var e = fc(!1);
      return e = qf.bind(
        null,
        Re,
        e.queue,
        !0,
        !1
      ), Wt().memoizedState = e, [!1, e];
    },
    useSyncExternalStore: function(e, t, n) {
      var l = Re, c = Wt();
      if (Ve) {
        if (n === void 0)
          throw Error(o(407));
        n = n();
      } else {
        if (n = t(), at === null)
          throw Error(o(349));
        (qe & 127) !== 0 || mf(l, t, n);
      }
      c.memoizedState = n;
      var u = { value: n, getSnapshot: t };
      return c.queue = u, Df(yf.bind(null, l, u, e), [
        e
      ]), l.flags |= 2048, cs(
        9,
        { destroy: void 0 },
        gf.bind(
          null,
          l,
          u,
          n,
          t
        ),
        null
      ), n;
    },
    useId: function() {
      var e = Wt(), t = at.identifierPrefix;
      if (Ve) {
        var n = Kn, l = Yn;
        n = (l & ~(1 << 32 - ot(l) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = pr++, 0 < n && (t += "H" + n.toString(32)), t += "_";
      } else
        n = Yy++, t = "_" + t + "r_" + n.toString(32) + "_";
      return e.memoizedState = t;
    },
    useHostTransitionStatus: bc,
    useFormState: Af,
    useActionState: Af,
    useOptimistic: function(e) {
      var t = Wt();
      t.memoizedState = t.baseState = e;
      var n = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return t.queue = n, t = vc.bind(
        null,
        Re,
        !0,
        n
      ), n.dispatch = t, [e, t];
    },
    useMemoCache: cc,
    useCacheRefresh: function() {
      return Wt().memoizedState = Py.bind(
        null,
        Re
      );
    },
    useEffectEvent: function(e) {
      var t = Wt(), n = { impl: e };
      return t.memoizedState = n, function() {
        if ((Xe & 2) !== 0)
          throw Error(o(440));
        return n.impl.apply(void 0, arguments);
      };
    }
  }, kc = {
    readContext: Ht,
    use: mr,
    useCallback: Uf,
    useContext: Ht,
    useEffect: hc,
    useImperativeHandle: zf,
    useInsertionEffect: Mf,
    useLayoutEffect: Of,
    useMemo: Bf,
    useReducer: gr,
    useRef: Cf,
    useState: function() {
      return gr(ca);
    },
    useDebugValue: mc,
    useDeferredValue: function(e, t) {
      var n = vt();
      return If(
        n,
        Je.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = gr(ca)[0], t = vt().memoizedState;
      return [
        typeof e == "boolean" ? e : li(e),
        t
      ];
    },
    useSyncExternalStore: hf,
    useId: Vf,
    useHostTransitionStatus: bc,
    useFormState: Ef,
    useActionState: Ef,
    useOptimistic: function(e, t) {
      var n = vt();
      return kf(n, Je, e, t);
    },
    useMemoCache: cc,
    useCacheRefresh: Yf
  };
  kc.useEffectEvent = Rf;
  var Qf = {
    readContext: Ht,
    use: mr,
    useCallback: Uf,
    useContext: Ht,
    useEffect: hc,
    useImperativeHandle: zf,
    useInsertionEffect: Mf,
    useLayoutEffect: Of,
    useMemo: Bf,
    useReducer: dc,
    useRef: Cf,
    useState: function() {
      return dc(ca);
    },
    useDebugValue: mc,
    useDeferredValue: function(e, t) {
      var n = vt();
      return Je === null ? gc(n, e, t) : If(
        n,
        Je.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = dc(ca)[0], t = vt().memoizedState;
      return [
        typeof e == "boolean" ? e : li(e),
        t
      ];
    },
    useSyncExternalStore: hf,
    useId: Vf,
    useHostTransitionStatus: bc,
    useFormState: _f,
    useActionState: _f,
    useOptimistic: function(e, t) {
      var n = vt();
      return Je !== null ? kf(n, Je, e, t) : (n.baseState = e, [e, n.queue.dispatch]);
    },
    useMemoCache: cc,
    useCacheRefresh: Yf
  };
  Qf.useEffectEvent = Rf;
  function xc(e, t, n, l) {
    t = e.memoizedState, n = n(l, t), n = n == null ? t : w({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
  }
  var Sc = {
    enqueueSetState: function(e, t, n) {
      e = e._reactInternals;
      var l = bn(), c = Oa(l);
      c.payload = t, n != null && (c.callback = n), t = La(e, c, l), t !== null && (on(t, e, l), ei(t, e, l));
    },
    enqueueReplaceState: function(e, t, n) {
      e = e._reactInternals;
      var l = bn(), c = Oa(l);
      c.tag = 1, c.payload = t, n != null && (c.callback = n), t = La(e, c, l), t !== null && (on(t, e, l), ei(t, e, l));
    },
    enqueueForceUpdate: function(e, t) {
      e = e._reactInternals;
      var n = bn(), l = Oa(n);
      l.tag = 2, t != null && (l.callback = t), t = La(e, l, n), t !== null && (on(t, e, n), ei(t, e, n));
    }
  };
  function Pf(e, t, n, l, c, u, g) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(l, u, g) : t.prototype && t.prototype.isPureReactComponent ? !$s(n, l) || !$s(c, u) : !0;
  }
  function Ff(e, t, n, l) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, l), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, l), t.state !== e && Sc.enqueueReplaceState(t, t.state, null);
  }
  function Tl(e, t) {
    var n = t;
    if ("ref" in t) {
      n = {};
      for (var l in t)
        l !== "ref" && (n[l] = t[l]);
    }
    if (e = e.defaultProps) {
      n === t && (n = w({}, n));
      for (var c in e)
        n[c] === void 0 && (n[c] = e[c]);
    }
    return n;
  }
  function Jf(e) {
    Fi(e);
  }
  function Wf(e) {
    console.error(e);
  }
  function ep(e) {
    Fi(e);
  }
  function kr(e, t) {
    try {
      var n = e.onUncaughtError;
      n(t.value, { componentStack: t.stack });
    } catch (l) {
      setTimeout(function() {
        throw l;
      });
    }
  }
  function tp(e, t, n) {
    try {
      var l = e.onCaughtError;
      l(n.value, {
        componentStack: n.stack,
        errorBoundary: t.tag === 1 ? t.stateNode : null
      });
    } catch (c) {
      setTimeout(function() {
        throw c;
      });
    }
  }
  function wc(e, t, n) {
    return n = Oa(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
      kr(e, t);
    }, n;
  }
  function np(e) {
    return e = Oa(e), e.tag = 3, e;
  }
  function ap(e, t, n, l) {
    var c = n.type.getDerivedStateFromError;
    if (typeof c == "function") {
      var u = l.value;
      e.payload = function() {
        return c(u);
      }, e.callback = function() {
        tp(t, n, l);
      };
    }
    var g = n.stateNode;
    g !== null && typeof g.componentDidCatch == "function" && (e.callback = function() {
      tp(t, n, l), typeof c != "function" && (Ha === null ? Ha = /* @__PURE__ */ new Set([this]) : Ha.add(this));
      var j = l.stack;
      this.componentDidCatch(l.value, {
        componentStack: j !== null ? j : ""
      });
    });
  }
  function Jy(e, t, n, l, c) {
    if (n.flags |= 32768, l !== null && typeof l == "object" && typeof l.then == "function") {
      if (t = n.alternate, t !== null && ts(
        t,
        n,
        c,
        !0
      ), n = hn.current, n !== null) {
        switch (n.tag) {
          case 31:
          case 13:
            return _n === null ? Rr() : n.alternate === null && gt === 0 && (gt = 3), n.flags &= -257, n.flags |= 65536, n.lanes = c, l === rr ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = /* @__PURE__ */ new Set([l]) : t.add(l), Zc(e, l, c)), !1;
          case 22:
            return n.flags |= 65536, l === rr ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([l])
            }, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = /* @__PURE__ */ new Set([l]) : n.add(l)), Zc(e, l, c)), !1;
        }
        throw Error(o(435, n.tag));
      }
      return Zc(e, l, c), Rr(), !1;
    }
    if (Ve)
      return t = hn.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = c, l !== Go && (e = Error(o(422), { cause: l }), Qs(Nn(e, n)))) : (l !== Go && (t = Error(o(423), {
        cause: l
      }), Qs(
        Nn(t, n)
      )), e = e.current.alternate, e.flags |= 65536, c &= -c, e.lanes |= c, l = Nn(l, n), c = wc(
        e.stateNode,
        l,
        c
      ), Wo(e, c), gt !== 4 && (gt = 2)), !1;
    var u = Error(o(520), { cause: l });
    if (u = Nn(u, n), hi === null ? hi = [u] : hi.push(u), gt !== 4 && (gt = 2), t === null) return !0;
    l = Nn(l, n), n = t;
    do {
      switch (n.tag) {
        case 3:
          return n.flags |= 65536, e = c & -c, n.lanes |= e, e = wc(n.stateNode, l, e), Wo(n, e), !1;
        case 1:
          if (t = n.type, u = n.stateNode, (n.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || u !== null && typeof u.componentDidCatch == "function" && (Ha === null || !Ha.has(u))))
            return n.flags |= 65536, c &= -c, n.lanes |= c, c = np(c), ap(
              c,
              e,
              n,
              l
            ), Wo(n, c), !1;
      }
      n = n.return;
    } while (n !== null);
    return !1;
  }
  var jc = Error(o(461)), At = !1;
  function Gt(e, t, n, l) {
    t.child = e === null ? rf(t, null, n, l) : Al(
      t,
      e.child,
      n,
      l
    );
  }
  function lp(e, t, n, l, c) {
    n = n.render;
    var u = t.ref;
    if ("ref" in l) {
      var g = {};
      for (var j in l)
        j !== "ref" && (g[j] = l[j]);
    } else g = l;
    return Sl(t), l = sc(
      e,
      t,
      n,
      g,
      u,
      c
    ), j = ic(), e !== null && !At ? (rc(e, t, c), ua(e, t, c)) : (Ve && j && qo(t), t.flags |= 1, Gt(e, t, l, c), t.child);
  }
  function sp(e, t, n, l, c) {
    if (e === null) {
      var u = n.type;
      return typeof u == "function" && !Uo(u) && u.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = u, ip(
        e,
        t,
        u,
        l,
        c
      )) : (e = tr(
        n.type,
        null,
        l,
        t,
        t.mode,
        c
      ), e.ref = t.ref, e.return = t, t.child = e);
    }
    if (u = e.child, !Rc(e, c)) {
      var g = u.memoizedProps;
      if (n = n.compare, n = n !== null ? n : $s, n(g, l) && e.ref === t.ref)
        return ua(e, t, c);
    }
    return t.flags |= 1, e = la(u, l), e.ref = t.ref, e.return = t, t.child = e;
  }
  function ip(e, t, n, l, c) {
    if (e !== null) {
      var u = e.memoizedProps;
      if ($s(u, l) && e.ref === t.ref)
        if (At = !1, t.pendingProps = l = u, Rc(e, c))
          (e.flags & 131072) !== 0 && (At = !0);
        else
          return t.lanes = e.lanes, ua(e, t, c);
    }
    return Nc(
      e,
      t,
      n,
      l,
      c
    );
  }
  function rp(e, t, n, l) {
    var c = l.children, u = e !== null ? e.memoizedState : null;
    if (e === null && t.stateNode === null && (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), l.mode === "hidden") {
      if ((t.flags & 128) !== 0) {
        if (u = u !== null ? u.baseLanes | n : n, e !== null) {
          for (l = t.child = e.child, c = 0; l !== null; )
            c = c | l.lanes | l.childLanes, l = l.sibling;
          l = c & ~u;
        } else l = 0, t.child = null;
        return op(
          e,
          t,
          u,
          n,
          l
        );
      }
      if ((n & 536870912) !== 0)
        t.memoizedState = { baseLanes: 0, cachePool: null }, e !== null && sr(
          t,
          u !== null ? u.cachePool : null
        ), u !== null ? uf(t, u) : tc(), df(t);
      else
        return l = t.lanes = 536870912, op(
          e,
          t,
          u !== null ? u.baseLanes | n : n,
          n,
          l
        );
    } else
      u !== null ? (sr(t, u.cachePool), uf(t, u), Ua(), t.memoizedState = null) : (e !== null && sr(t, null), tc(), Ua());
    return Gt(e, t, c, n), t.child;
  }
  function ri(e, t) {
    return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), t.sibling;
  }
  function op(e, t, n, l, c) {
    var u = Qo();
    return u = u === null ? null : { parent: jt._currentValue, pool: u }, t.memoizedState = {
      baseLanes: n,
      cachePool: u
    }, e !== null && sr(t, null), tc(), df(t), e !== null && ts(e, t, l, !0), t.childLanes = c, null;
  }
  function xr(e, t) {
    return t = wr(
      { mode: t.mode, children: t.children },
      e.mode
    ), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function cp(e, t, n) {
    return Al(t, e.child, null, n), e = xr(t, t.pendingProps), e.flags |= 2, mn(t), t.memoizedState = null, e;
  }
  function Wy(e, t, n) {
    var l = t.pendingProps, c = (t.flags & 128) !== 0;
    if (t.flags &= -129, e === null) {
      if (Ve) {
        if (l.mode === "hidden")
          return e = xr(t, l), t.lanes = 536870912, ri(null, e);
        if (ac(t), (e = ut) ? (e = xh(
          e,
          Tn
        ), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: _a !== null ? { id: Yn, overflow: Kn } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, n = Kd(e), n.return = t, t.child = n, qt = t, ut = null)) : e = null, e === null) throw Da(t);
        return t.lanes = 536870912, null;
      }
      return xr(t, l);
    }
    var u = e.memoizedState;
    if (u !== null) {
      var g = u.dehydrated;
      if (ac(t), c)
        if (t.flags & 256)
          t.flags &= -257, t = cp(
            e,
            t,
            n
          );
        else if (t.memoizedState !== null)
          t.child = e.child, t.flags |= 128, t = null;
        else throw Error(o(558));
      else if (At || ts(e, t, n, !1), c = (n & e.childLanes) !== 0, At || c) {
        if (l = at, l !== null && (g = Fn(l, n), g !== 0 && g !== u.retryLane))
          throw u.retryLane = g, bl(e, g), on(l, e, g), jc;
        Rr(), t = cp(
          e,
          t,
          n
        );
      } else
        e = u.treeContext, ut = Cn(g.nextSibling), qt = t, Ve = !0, Ca = null, Tn = !1, e !== null && Zd(t, e), t = xr(t, l), t.flags |= 4096;
      return t;
    }
    return e = la(e.child, {
      mode: l.mode,
      children: l.children
    }), e.ref = t.ref, t.child = e, e.return = t, e;
  }
  function Sr(e, t) {
    var n = t.ref;
    if (n === null)
      e !== null && e.ref !== null && (t.flags |= 4194816);
    else {
      if (typeof n != "function" && typeof n != "object")
        throw Error(o(284));
      (e === null || e.ref !== n) && (t.flags |= 4194816);
    }
  }
  function Nc(e, t, n, l, c) {
    return Sl(t), n = sc(
      e,
      t,
      n,
      l,
      void 0,
      c
    ), l = ic(), e !== null && !At ? (rc(e, t, c), ua(e, t, c)) : (Ve && l && qo(t), t.flags |= 1, Gt(e, t, n, c), t.child);
  }
  function up(e, t, n, l, c, u) {
    return Sl(t), t.updateQueue = null, n = pf(
      t,
      l,
      n,
      c
    ), ff(e), l = ic(), e !== null && !At ? (rc(e, t, u), ua(e, t, u)) : (Ve && l && qo(t), t.flags |= 1, Gt(e, t, n, u), t.child);
  }
  function dp(e, t, n, l, c) {
    if (Sl(t), t.stateNode === null) {
      var u = Fl, g = n.contextType;
      typeof g == "object" && g !== null && (u = Ht(g)), u = new n(l, u), t.memoizedState = u.state !== null && u.state !== void 0 ? u.state : null, u.updater = Sc, t.stateNode = u, u._reactInternals = t, u = t.stateNode, u.props = l, u.state = t.memoizedState, u.refs = {}, Fo(t), g = n.contextType, u.context = typeof g == "object" && g !== null ? Ht(g) : Fl, u.state = t.memoizedState, g = n.getDerivedStateFromProps, typeof g == "function" && (xc(
        t,
        n,
        g,
        l
      ), u.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof u.getSnapshotBeforeUpdate == "function" || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (g = u.state, typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount(), g !== u.state && Sc.enqueueReplaceState(u, u.state, null), ni(t, l, u, c), ti(), u.state = t.memoizedState), typeof u.componentDidMount == "function" && (t.flags |= 4194308), l = !0;
    } else if (e === null) {
      u = t.stateNode;
      var j = t.memoizedProps, G = Tl(n, j);
      u.props = G;
      var ne = u.context, re = n.contextType;
      g = Fl, typeof re == "object" && re !== null && (g = Ht(re));
      var de = n.getDerivedStateFromProps;
      re = typeof de == "function" || typeof u.getSnapshotBeforeUpdate == "function", j = t.pendingProps !== j, re || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (j || ne !== g) && Ff(
        t,
        u,
        l,
        g
      ), Ma = !1;
      var ae = t.memoizedState;
      u.state = ae, ni(t, l, u, c), ti(), ne = t.memoizedState, j || ae !== ne || Ma ? (typeof de == "function" && (xc(
        t,
        n,
        de,
        l
      ), ne = t.memoizedState), (G = Ma || Pf(
        t,
        n,
        G,
        l,
        ae,
        ne,
        g
      )) ? (re || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount()), typeof u.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = l, t.memoizedState = ne), u.props = l, u.state = ne, u.context = g, l = G) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), l = !1);
    } else {
      u = t.stateNode, Jo(e, t), g = t.memoizedProps, re = Tl(n, g), u.props = re, de = t.pendingProps, ae = u.context, ne = n.contextType, G = Fl, typeof ne == "object" && ne !== null && (G = Ht(ne)), j = n.getDerivedStateFromProps, (ne = typeof j == "function" || typeof u.getSnapshotBeforeUpdate == "function") || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (g !== de || ae !== G) && Ff(
        t,
        u,
        l,
        G
      ), Ma = !1, ae = t.memoizedState, u.state = ae, ni(t, l, u, c), ti();
      var ie = t.memoizedState;
      g !== de || ae !== ie || Ma || e !== null && e.dependencies !== null && ar(e.dependencies) ? (typeof j == "function" && (xc(
        t,
        n,
        j,
        l
      ), ie = t.memoizedState), (re = Ma || Pf(
        t,
        n,
        re,
        l,
        ae,
        ie,
        G
      ) || e !== null && e.dependencies !== null && ar(e.dependencies)) ? (ne || typeof u.UNSAFE_componentWillUpdate != "function" && typeof u.componentWillUpdate != "function" || (typeof u.componentWillUpdate == "function" && u.componentWillUpdate(l, ie, G), typeof u.UNSAFE_componentWillUpdate == "function" && u.UNSAFE_componentWillUpdate(
        l,
        ie,
        G
      )), typeof u.componentDidUpdate == "function" && (t.flags |= 4), typeof u.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof u.componentDidUpdate != "function" || g === e.memoizedProps && ae === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || g === e.memoizedProps && ae === e.memoizedState || (t.flags |= 1024), t.memoizedProps = l, t.memoizedState = ie), u.props = l, u.state = ie, u.context = G, l = re) : (typeof u.componentDidUpdate != "function" || g === e.memoizedProps && ae === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || g === e.memoizedProps && ae === e.memoizedState || (t.flags |= 1024), l = !1);
    }
    return u = l, Sr(e, t), l = (t.flags & 128) !== 0, u || l ? (u = t.stateNode, n = l && typeof n.getDerivedStateFromError != "function" ? null : u.render(), t.flags |= 1, e !== null && l ? (t.child = Al(
      t,
      e.child,
      null,
      c
    ), t.child = Al(
      t,
      null,
      n,
      c
    )) : Gt(e, t, n, c), t.memoizedState = u.state, e = t.child) : e = ua(
      e,
      t,
      c
    ), e;
  }
  function fp(e, t, n, l) {
    return kl(), t.flags |= 256, Gt(e, t, n, l), t.child;
  }
  var Ac = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function Ec(e) {
    return { baseLanes: e, cachePool: ef() };
  }
  function Tc(e, t, n) {
    return e = e !== null ? e.childLanes & ~n : 0, t && (e |= yn), e;
  }
  function pp(e, t, n) {
    var l = t.pendingProps, c = !1, u = (t.flags & 128) !== 0, g;
    if ((g = u) || (g = e !== null && e.memoizedState === null ? !1 : (bt.current & 2) !== 0), g && (c = !0, t.flags &= -129), g = (t.flags & 32) !== 0, t.flags &= -33, e === null) {
      if (Ve) {
        if (c ? za(t) : Ua(), (e = ut) ? (e = xh(
          e,
          Tn
        ), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: _a !== null ? { id: Yn, overflow: Kn } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, n = Kd(e), n.return = t, t.child = n, qt = t, ut = null)) : e = null, e === null) throw Da(t);
        return uu(e) ? t.lanes = 32 : t.lanes = 536870912, null;
      }
      var j = l.children;
      return l = l.fallback, c ? (Ua(), c = t.mode, j = wr(
        { mode: "hidden", children: j },
        c
      ), l = vl(
        l,
        c,
        n,
        null
      ), j.return = t, l.return = t, j.sibling = l, t.child = j, l = t.child, l.memoizedState = Ec(n), l.childLanes = Tc(
        e,
        g,
        n
      ), t.memoizedState = Ac, ri(null, l)) : (za(t), _c(t, j));
    }
    var G = e.memoizedState;
    if (G !== null && (j = G.dehydrated, j !== null)) {
      if (u)
        t.flags & 256 ? (za(t), t.flags &= -257, t = Cc(
          e,
          t,
          n
        )) : t.memoizedState !== null ? (Ua(), t.child = e.child, t.flags |= 128, t = null) : (Ua(), j = l.fallback, c = t.mode, l = wr(
          { mode: "visible", children: l.children },
          c
        ), j = vl(
          j,
          c,
          n,
          null
        ), j.flags |= 2, l.return = t, j.return = t, l.sibling = j, t.child = l, Al(
          t,
          e.child,
          null,
          n
        ), l = t.child, l.memoizedState = Ec(n), l.childLanes = Tc(
          e,
          g,
          n
        ), t.memoizedState = Ac, t = ri(null, l));
      else if (za(t), uu(j)) {
        if (g = j.nextSibling && j.nextSibling.dataset, g) var ne = g.dgst;
        g = ne, l = Error(o(419)), l.stack = "", l.digest = g, Qs({ value: l, source: null, stack: null }), t = Cc(
          e,
          t,
          n
        );
      } else if (At || ts(e, t, n, !1), g = (n & e.childLanes) !== 0, At || g) {
        if (g = at, g !== null && (l = Fn(g, n), l !== 0 && l !== G.retryLane))
          throw G.retryLane = l, bl(e, l), on(g, e, l), jc;
        cu(j) || Rr(), t = Cc(
          e,
          t,
          n
        );
      } else
        cu(j) ? (t.flags |= 192, t.child = e.child, t = null) : (e = G.treeContext, ut = Cn(
          j.nextSibling
        ), qt = t, Ve = !0, Ca = null, Tn = !1, e !== null && Zd(t, e), t = _c(
          t,
          l.children
        ), t.flags |= 4096);
      return t;
    }
    return c ? (Ua(), j = l.fallback, c = t.mode, G = e.child, ne = G.sibling, l = la(G, {
      mode: "hidden",
      children: l.children
    }), l.subtreeFlags = G.subtreeFlags & 65011712, ne !== null ? j = la(
      ne,
      j
    ) : (j = vl(
      j,
      c,
      n,
      null
    ), j.flags |= 2), j.return = t, l.return = t, l.sibling = j, t.child = l, ri(null, l), l = t.child, j = e.child.memoizedState, j === null ? j = Ec(n) : (c = j.cachePool, c !== null ? (G = jt._currentValue, c = c.parent !== G ? { parent: G, pool: G } : c) : c = ef(), j = {
      baseLanes: j.baseLanes | n,
      cachePool: c
    }), l.memoizedState = j, l.childLanes = Tc(
      e,
      g,
      n
    ), t.memoizedState = Ac, ri(e.child, l)) : (za(t), n = e.child, e = n.sibling, n = la(n, {
      mode: "visible",
      children: l.children
    }), n.return = t, n.sibling = null, e !== null && (g = t.deletions, g === null ? (t.deletions = [e], t.flags |= 16) : g.push(e)), t.child = n, t.memoizedState = null, n);
  }
  function _c(e, t) {
    return t = wr(
      { mode: "visible", children: t },
      e.mode
    ), t.return = e, e.child = t;
  }
  function wr(e, t) {
    return e = pn(22, e, null, t), e.lanes = 0, e;
  }
  function Cc(e, t, n) {
    return Al(t, e.child, null, n), e = _c(
      t,
      t.pendingProps.children
    ), e.flags |= 2, t.memoizedState = null, e;
  }
  function hp(e, t, n) {
    e.lanes |= t;
    var l = e.alternate;
    l !== null && (l.lanes |= t), Ko(e.return, t, n);
  }
  function Dc(e, t, n, l, c, u) {
    var g = e.memoizedState;
    g === null ? e.memoizedState = {
      isBackwards: t,
      rendering: null,
      renderingStartTime: 0,
      last: l,
      tail: n,
      tailMode: c,
      treeForkCount: u
    } : (g.isBackwards = t, g.rendering = null, g.renderingStartTime = 0, g.last = l, g.tail = n, g.tailMode = c, g.treeForkCount = u);
  }
  function mp(e, t, n) {
    var l = t.pendingProps, c = l.revealOrder, u = l.tail;
    l = l.children;
    var g = bt.current, j = (g & 2) !== 0;
    if (j ? (g = g & 1 | 2, t.flags |= 128) : g &= 1, P(bt, g), Gt(e, t, l, n), l = Ve ? Zs : 0, !j && e !== null && (e.flags & 128) !== 0)
      e: for (e = t.child; e !== null; ) {
        if (e.tag === 13)
          e.memoizedState !== null && hp(e, n, t);
        else if (e.tag === 19)
          hp(e, n, t);
        else if (e.child !== null) {
          e.child.return = e, e = e.child;
          continue;
        }
        if (e === t) break e;
        for (; e.sibling === null; ) {
          if (e.return === null || e.return === t)
            break e;
          e = e.return;
        }
        e.sibling.return = e.return, e = e.sibling;
      }
    switch (c) {
      case "forwards":
        for (n = t.child, c = null; n !== null; )
          e = n.alternate, e !== null && dr(e) === null && (c = n), n = n.sibling;
        n = c, n === null ? (c = t.child, t.child = null) : (c = n.sibling, n.sibling = null), Dc(
          t,
          !1,
          c,
          n,
          u,
          l
        );
        break;
      case "backwards":
      case "unstable_legacy-backwards":
        for (n = null, c = t.child, t.child = null; c !== null; ) {
          if (e = c.alternate, e !== null && dr(e) === null) {
            t.child = c;
            break;
          }
          e = c.sibling, c.sibling = n, n = c, c = e;
        }
        Dc(
          t,
          !0,
          n,
          null,
          u,
          l
        );
        break;
      case "together":
        Dc(
          t,
          !1,
          null,
          null,
          void 0,
          l
        );
        break;
      default:
        t.memoizedState = null;
    }
    return t.child;
  }
  function ua(e, t, n) {
    if (e !== null && (t.dependencies = e.dependencies), qa |= t.lanes, (n & t.childLanes) === 0)
      if (e !== null) {
        if (ts(
          e,
          t,
          n,
          !1
        ), (n & t.childLanes) === 0)
          return null;
      } else return null;
    if (e !== null && t.child !== e.child)
      throw Error(o(153));
    if (t.child !== null) {
      for (e = t.child, n = la(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null; )
        e = e.sibling, n = n.sibling = la(e, e.pendingProps), n.return = t;
      n.sibling = null;
    }
    return t.child;
  }
  function Rc(e, t) {
    return (e.lanes & t) !== 0 ? !0 : (e = e.dependencies, !!(e !== null && ar(e)));
  }
  function eb(e, t, n) {
    switch (t.tag) {
      case 3:
        le(t, t.stateNode.containerInfo), Ra(t, jt, e.memoizedState.cache), kl();
        break;
      case 27:
      case 5:
        Le(t);
        break;
      case 4:
        le(t, t.stateNode.containerInfo);
        break;
      case 10:
        Ra(
          t,
          t.type,
          t.memoizedProps.value
        );
        break;
      case 31:
        if (t.memoizedState !== null)
          return t.flags |= 128, ac(t), null;
        break;
      case 13:
        var l = t.memoizedState;
        if (l !== null)
          return l.dehydrated !== null ? (za(t), t.flags |= 128, null) : (n & t.child.childLanes) !== 0 ? pp(e, t, n) : (za(t), e = ua(
            e,
            t,
            n
          ), e !== null ? e.sibling : null);
        za(t);
        break;
      case 19:
        var c = (e.flags & 128) !== 0;
        if (l = (n & t.childLanes) !== 0, l || (ts(
          e,
          t,
          n,
          !1
        ), l = (n & t.childLanes) !== 0), c) {
          if (l)
            return mp(
              e,
              t,
              n
            );
          t.flags |= 128;
        }
        if (c = t.memoizedState, c !== null && (c.rendering = null, c.tail = null, c.lastEffect = null), P(bt, bt.current), l) break;
        return null;
      case 22:
        return t.lanes = 0, rp(
          e,
          t,
          n,
          t.pendingProps
        );
      case 24:
        Ra(t, jt, e.memoizedState.cache);
    }
    return ua(e, t, n);
  }
  function gp(e, t, n) {
    if (e !== null)
      if (e.memoizedProps !== t.pendingProps)
        At = !0;
      else {
        if (!Rc(e, n) && (t.flags & 128) === 0)
          return At = !1, eb(
            e,
            t,
            n
          );
        At = (e.flags & 131072) !== 0;
      }
    else
      At = !1, Ve && (t.flags & 1048576) !== 0 && Xd(t, Zs, t.index);
    switch (t.lanes = 0, t.tag) {
      case 16:
        e: {
          var l = t.pendingProps;
          if (e = jl(t.elementType), t.type = e, typeof e == "function")
            Uo(e) ? (l = Tl(e, l), t.tag = 1, t = dp(
              null,
              t,
              e,
              l,
              n
            )) : (t.tag = 0, t = Nc(
              null,
              t,
              e,
              l,
              n
            ));
          else {
            if (e != null) {
              var c = e.$$typeof;
              if (c === T) {
                t.tag = 11, t = lp(
                  null,
                  t,
                  e,
                  l,
                  n
                );
                break e;
              } else if (c === C) {
                t.tag = 14, t = sp(
                  null,
                  t,
                  e,
                  l,
                  n
                );
                break e;
              }
            }
            throw t = _(e) || e, Error(o(306, t, ""));
          }
        }
        return t;
      case 0:
        return Nc(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 1:
        return l = t.type, c = Tl(
          l,
          t.pendingProps
        ), dp(
          e,
          t,
          l,
          c,
          n
        );
      case 3:
        e: {
          if (le(
            t,
            t.stateNode.containerInfo
          ), e === null) throw Error(o(387));
          l = t.pendingProps;
          var u = t.memoizedState;
          c = u.element, Jo(e, t), ni(t, l, null, n);
          var g = t.memoizedState;
          if (l = g.cache, Ra(t, jt, l), l !== u.cache && $o(
            t,
            [jt],
            n,
            !0
          ), ti(), l = g.element, u.isDehydrated)
            if (u = {
              element: l,
              isDehydrated: !1,
              cache: g.cache
            }, t.updateQueue.baseState = u, t.memoizedState = u, t.flags & 256) {
              t = fp(
                e,
                t,
                l,
                n
              );
              break e;
            } else if (l !== c) {
              c = Nn(
                Error(o(424)),
                t
              ), Qs(c), t = fp(
                e,
                t,
                l,
                n
              );
              break e;
            } else
              for (e = t.stateNode.containerInfo, e.nodeType === 9 ? e = e.body : e = e.nodeName === "HTML" ? e.ownerDocument.body : e, ut = Cn(e.firstChild), qt = t, Ve = !0, Ca = null, Tn = !0, n = rf(
                t,
                null,
                l,
                n
              ), t.child = n; n; )
                n.flags = n.flags & -3 | 4096, n = n.sibling;
          else {
            if (kl(), l === c) {
              t = ua(
                e,
                t,
                n
              );
              break e;
            }
            Gt(e, t, l, n);
          }
          t = t.child;
        }
        return t;
      case 26:
        return Sr(e, t), e === null ? (n = Eh(
          t.type,
          null,
          t.pendingProps,
          null
        )) ? t.memoizedState = n : Ve || (n = t.type, e = t.pendingProps, l = Ir(
          pe.current
        ).createElement(n), l[wt] = t, l[It] = e, Vt(l, n, e), ht(l), t.stateNode = l) : t.memoizedState = Eh(
          t.type,
          e.memoizedProps,
          t.pendingProps,
          e.memoizedState
        ), null;
      case 27:
        return Le(t), e === null && Ve && (l = t.stateNode = jh(
          t.type,
          t.pendingProps,
          pe.current
        ), qt = t, Tn = !0, c = ut, Ka(t.type) ? (du = c, ut = Cn(l.firstChild)) : ut = c), Gt(
          e,
          t,
          t.pendingProps.children,
          n
        ), Sr(e, t), e === null && (t.flags |= 4194304), t.child;
      case 5:
        return e === null && Ve && ((c = l = ut) && (l = Cb(
          l,
          t.type,
          t.pendingProps,
          Tn
        ), l !== null ? (t.stateNode = l, qt = t, ut = Cn(l.firstChild), Tn = !1, c = !0) : c = !1), c || Da(t)), Le(t), c = t.type, u = t.pendingProps, g = e !== null ? e.memoizedProps : null, l = u.children, iu(c, u) ? l = null : g !== null && iu(c, g) && (t.flags |= 32), t.memoizedState !== null && (c = sc(
          e,
          t,
          Ky,
          null,
          null,
          n
        ), Si._currentValue = c), Sr(e, t), Gt(e, t, l, n), t.child;
      case 6:
        return e === null && Ve && ((e = n = ut) && (n = Db(
          n,
          t.pendingProps,
          Tn
        ), n !== null ? (t.stateNode = n, qt = t, ut = null, e = !0) : e = !1), e || Da(t)), null;
      case 13:
        return pp(e, t, n);
      case 4:
        return le(
          t,
          t.stateNode.containerInfo
        ), l = t.pendingProps, e === null ? t.child = Al(
          t,
          null,
          l,
          n
        ) : Gt(e, t, l, n), t.child;
      case 11:
        return lp(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 7:
        return Gt(
          e,
          t,
          t.pendingProps,
          n
        ), t.child;
      case 8:
        return Gt(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 12:
        return Gt(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 10:
        return l = t.pendingProps, Ra(t, t.type, l.value), Gt(e, t, l.children, n), t.child;
      case 9:
        return c = t.type._context, l = t.pendingProps.children, Sl(t), c = Ht(c), l = l(c), t.flags |= 1, Gt(e, t, l, n), t.child;
      case 14:
        return sp(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 15:
        return ip(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 19:
        return mp(e, t, n);
      case 31:
        return Wy(e, t, n);
      case 22:
        return rp(
          e,
          t,
          n,
          t.pendingProps
        );
      case 24:
        return Sl(t), l = Ht(jt), e === null ? (c = Qo(), c === null && (c = at, u = Xo(), c.pooledCache = u, u.refCount++, u !== null && (c.pooledCacheLanes |= n), c = u), t.memoizedState = { parent: l, cache: c }, Fo(t), Ra(t, jt, c)) : ((e.lanes & n) !== 0 && (Jo(e, t), ni(t, null, null, n), ti()), c = e.memoizedState, u = t.memoizedState, c.parent !== l ? (c = { parent: l, cache: l }, t.memoizedState = c, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = c), Ra(t, jt, l)) : (l = u.cache, Ra(t, jt, l), l !== c.cache && $o(
          t,
          [jt],
          n,
          !0
        ))), Gt(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 29:
        throw t.pendingProps;
    }
    throw Error(o(156, t.tag));
  }
  function da(e) {
    e.flags |= 4;
  }
  function Mc(e, t, n, l, c) {
    if ((t = (e.mode & 32) !== 0) && (t = !1), t) {
      if (e.flags |= 16777216, (c & 335544128) === c)
        if (e.stateNode.complete) e.flags |= 8192;
        else if (Vp()) e.flags |= 8192;
        else
          throw Nl = rr, Po;
    } else e.flags &= -16777217;
  }
  function yp(e, t) {
    if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0)
      e.flags &= -16777217;
    else if (e.flags |= 16777216, !Rh(t))
      if (Vp()) e.flags |= 8192;
      else
        throw Nl = rr, Po;
  }
  function jr(e, t) {
    t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag !== 22 ? ol() : 536870912, e.lanes |= t, ps |= t);
  }
  function oi(e, t) {
    if (!Ve)
      switch (e.tailMode) {
        case "hidden":
          t = e.tail;
          for (var n = null; t !== null; )
            t.alternate !== null && (n = t), t = t.sibling;
          n === null ? e.tail = null : n.sibling = null;
          break;
        case "collapsed":
          n = e.tail;
          for (var l = null; n !== null; )
            n.alternate !== null && (l = n), n = n.sibling;
          l === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : l.sibling = null;
      }
  }
  function dt(e) {
    var t = e.alternate !== null && e.alternate.child === e.child, n = 0, l = 0;
    if (t)
      for (var c = e.child; c !== null; )
        n |= c.lanes | c.childLanes, l |= c.subtreeFlags & 65011712, l |= c.flags & 65011712, c.return = e, c = c.sibling;
    else
      for (c = e.child; c !== null; )
        n |= c.lanes | c.childLanes, l |= c.subtreeFlags, l |= c.flags, c.return = e, c = c.sibling;
    return e.subtreeFlags |= l, e.childLanes = n, t;
  }
  function tb(e, t, n) {
    var l = t.pendingProps;
    switch (Ho(t), t.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return dt(t), null;
      case 1:
        return dt(t), null;
      case 3:
        return n = t.stateNode, l = null, e !== null && (l = e.memoizedState.cache), t.memoizedState.cache !== l && (t.flags |= 2048), ra(jt), ke(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (es(t) ? da(t) : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, Vo())), dt(t), null;
      case 26:
        var c = t.type, u = t.memoizedState;
        return e === null ? (da(t), u !== null ? (dt(t), yp(t, u)) : (dt(t), Mc(
          t,
          c,
          null,
          l,
          n
        ))) : u ? u !== e.memoizedState ? (da(t), dt(t), yp(t, u)) : (dt(t), t.flags &= -16777217) : (e = e.memoizedProps, e !== l && da(t), dt(t), Mc(
          t,
          c,
          e,
          l,
          n
        )), null;
      case 27:
        if (ze(t), n = pe.current, c = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== l && da(t);
        else {
          if (!l) {
            if (t.stateNode === null)
              throw Error(o(166));
            return dt(t), null;
          }
          e = W.current, es(t) ? Qd(t) : (e = jh(c, l, n), t.stateNode = e, da(t));
        }
        return dt(t), null;
      case 5:
        if (ze(t), c = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== l && da(t);
        else {
          if (!l) {
            if (t.stateNode === null)
              throw Error(o(166));
            return dt(t), null;
          }
          if (u = W.current, es(t))
            Qd(t);
          else {
            var g = Ir(
              pe.current
            );
            switch (u) {
              case 1:
                u = g.createElementNS(
                  "http://www.w3.org/2000/svg",
                  c
                );
                break;
              case 2:
                u = g.createElementNS(
                  "http://www.w3.org/1998/Math/MathML",
                  c
                );
                break;
              default:
                switch (c) {
                  case "svg":
                    u = g.createElementNS(
                      "http://www.w3.org/2000/svg",
                      c
                    );
                    break;
                  case "math":
                    u = g.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      c
                    );
                    break;
                  case "script":
                    u = g.createElement("div"), u.innerHTML = "<script><\/script>", u = u.removeChild(
                      u.firstChild
                    );
                    break;
                  case "select":
                    u = typeof l.is == "string" ? g.createElement("select", {
                      is: l.is
                    }) : g.createElement("select"), l.multiple ? u.multiple = !0 : l.size && (u.size = l.size);
                    break;
                  default:
                    u = typeof l.is == "string" ? g.createElement(c, { is: l.is }) : g.createElement(c);
                }
            }
            u[wt] = t, u[It] = l;
            e: for (g = t.child; g !== null; ) {
              if (g.tag === 5 || g.tag === 6)
                u.appendChild(g.stateNode);
              else if (g.tag !== 4 && g.tag !== 27 && g.child !== null) {
                g.child.return = g, g = g.child;
                continue;
              }
              if (g === t) break e;
              for (; g.sibling === null; ) {
                if (g.return === null || g.return === t)
                  break e;
                g = g.return;
              }
              g.sibling.return = g.return, g = g.sibling;
            }
            t.stateNode = u;
            e: switch (Vt(u, c, l), c) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                l = !!l.autoFocus;
                break e;
              case "img":
                l = !0;
                break e;
              default:
                l = !1;
            }
            l && da(t);
          }
        }
        return dt(t), Mc(
          t,
          t.type,
          e === null ? null : e.memoizedProps,
          t.pendingProps,
          n
        ), null;
      case 6:
        if (e && t.stateNode != null)
          e.memoizedProps !== l && da(t);
        else {
          if (typeof l != "string" && t.stateNode === null)
            throw Error(o(166));
          if (e = pe.current, es(t)) {
            if (e = t.stateNode, n = t.memoizedProps, l = null, c = qt, c !== null)
              switch (c.tag) {
                case 27:
                case 5:
                  l = c.memoizedProps;
              }
            e[wt] = t, e = !!(e.nodeValue === n || l !== null && l.suppressHydrationWarning === !0 || ph(e.nodeValue, n)), e || Da(t, !0);
          } else
            e = Ir(e).createTextNode(
              l
            ), e[wt] = t, t.stateNode = e;
        }
        return dt(t), null;
      case 31:
        if (n = t.memoizedState, e === null || e.memoizedState !== null) {
          if (l = es(t), n !== null) {
            if (e === null) {
              if (!l) throw Error(o(318));
              if (e = t.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(557));
              e[wt] = t;
            } else
              kl(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            dt(t), e = !1;
          } else
            n = Vo(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
          if (!e)
            return t.flags & 256 ? (mn(t), t) : (mn(t), null);
          if ((t.flags & 128) !== 0)
            throw Error(o(558));
        }
        return dt(t), null;
      case 13:
        if (l = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (c = es(t), l !== null && l.dehydrated !== null) {
            if (e === null) {
              if (!c) throw Error(o(318));
              if (c = t.memoizedState, c = c !== null ? c.dehydrated : null, !c) throw Error(o(317));
              c[wt] = t;
            } else
              kl(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            dt(t), c = !1;
          } else
            c = Vo(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = c), c = !0;
          if (!c)
            return t.flags & 256 ? (mn(t), t) : (mn(t), null);
        }
        return mn(t), (t.flags & 128) !== 0 ? (t.lanes = n, t) : (n = l !== null, e = e !== null && e.memoizedState !== null, n && (l = t.child, c = null, l.alternate !== null && l.alternate.memoizedState !== null && l.alternate.memoizedState.cachePool !== null && (c = l.alternate.memoizedState.cachePool.pool), u = null, l.memoizedState !== null && l.memoizedState.cachePool !== null && (u = l.memoizedState.cachePool.pool), u !== c && (l.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), jr(t, t.updateQueue), dt(t), null);
      case 4:
        return ke(), e === null && tu(t.stateNode.containerInfo), dt(t), null;
      case 10:
        return ra(t.type), dt(t), null;
      case 19:
        if (Y(bt), l = t.memoizedState, l === null) return dt(t), null;
        if (c = (t.flags & 128) !== 0, u = l.rendering, u === null)
          if (c) oi(l, !1);
          else {
            if (gt !== 0 || e !== null && (e.flags & 128) !== 0)
              for (e = t.child; e !== null; ) {
                if (u = dr(e), u !== null) {
                  for (t.flags |= 128, oi(l, !1), e = u.updateQueue, t.updateQueue = e, jr(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null; )
                    Yd(n, e), n = n.sibling;
                  return P(
                    bt,
                    bt.current & 1 | 2
                  ), Ve && sa(t, l.treeForkCount), t.child;
                }
                e = e.sibling;
              }
            l.tail !== null && kt() > _r && (t.flags |= 128, c = !0, oi(l, !1), t.lanes = 4194304);
          }
        else {
          if (!c)
            if (e = dr(u), e !== null) {
              if (t.flags |= 128, c = !0, e = e.updateQueue, t.updateQueue = e, jr(t, e), oi(l, !0), l.tail === null && l.tailMode === "hidden" && !u.alternate && !Ve)
                return dt(t), null;
            } else
              2 * kt() - l.renderingStartTime > _r && n !== 536870912 && (t.flags |= 128, c = !0, oi(l, !1), t.lanes = 4194304);
          l.isBackwards ? (u.sibling = t.child, t.child = u) : (e = l.last, e !== null ? e.sibling = u : t.child = u, l.last = u);
        }
        return l.tail !== null ? (e = l.tail, l.rendering = e, l.tail = e.sibling, l.renderingStartTime = kt(), e.sibling = null, n = bt.current, P(
          bt,
          c ? n & 1 | 2 : n & 1
        ), Ve && sa(t, l.treeForkCount), e) : (dt(t), null);
      case 22:
      case 23:
        return mn(t), nc(), l = t.memoizedState !== null, e !== null ? e.memoizedState !== null !== l && (t.flags |= 8192) : l && (t.flags |= 8192), l ? (n & 536870912) !== 0 && (t.flags & 128) === 0 && (dt(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : dt(t), n = t.updateQueue, n !== null && jr(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), l = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (l = t.memoizedState.cachePool.pool), l !== n && (t.flags |= 2048), e !== null && Y(wl), null;
      case 24:
        return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), ra(jt), dt(t), null;
      case 25:
        return null;
      case 30:
        return null;
    }
    throw Error(o(156, t.tag));
  }
  function nb(e, t) {
    switch (Ho(t), t.tag) {
      case 1:
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return ra(jt), ke(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 26:
      case 27:
      case 5:
        return ze(t), null;
      case 31:
        if (t.memoizedState !== null) {
          if (mn(t), t.alternate === null)
            throw Error(o(340));
          kl();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 13:
        if (mn(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null)
            throw Error(o(340));
          kl();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return Y(bt), null;
      case 4:
        return ke(), null;
      case 10:
        return ra(t.type), null;
      case 22:
      case 23:
        return mn(t), nc(), e !== null && Y(wl), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 24:
        return ra(jt), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function bp(e, t) {
    switch (Ho(t), t.tag) {
      case 3:
        ra(jt), ke();
        break;
      case 26:
      case 27:
      case 5:
        ze(t);
        break;
      case 4:
        ke();
        break;
      case 31:
        t.memoizedState !== null && mn(t);
        break;
      case 13:
        mn(t);
        break;
      case 19:
        Y(bt);
        break;
      case 10:
        ra(t.type);
        break;
      case 22:
      case 23:
        mn(t), nc(), e !== null && Y(wl);
        break;
      case 24:
        ra(jt);
    }
  }
  function ci(e, t) {
    try {
      var n = t.updateQueue, l = n !== null ? n.lastEffect : null;
      if (l !== null) {
        var c = l.next;
        n = c;
        do {
          if ((n.tag & e) === e) {
            l = void 0;
            var u = n.create, g = n.inst;
            l = u(), g.destroy = l;
          }
          n = n.next;
        } while (n !== c);
      }
    } catch (j) {
      Pe(t, t.return, j);
    }
  }
  function Ba(e, t, n) {
    try {
      var l = t.updateQueue, c = l !== null ? l.lastEffect : null;
      if (c !== null) {
        var u = c.next;
        l = u;
        do {
          if ((l.tag & e) === e) {
            var g = l.inst, j = g.destroy;
            if (j !== void 0) {
              g.destroy = void 0, c = t;
              var G = n, ne = j;
              try {
                ne();
              } catch (re) {
                Pe(
                  c,
                  G,
                  re
                );
              }
            }
          }
          l = l.next;
        } while (l !== u);
      }
    } catch (re) {
      Pe(t, t.return, re);
    }
  }
  function vp(e) {
    var t = e.updateQueue;
    if (t !== null) {
      var n = e.stateNode;
      try {
        cf(t, n);
      } catch (l) {
        Pe(e, e.return, l);
      }
    }
  }
  function kp(e, t, n) {
    n.props = Tl(
      e.type,
      e.memoizedProps
    ), n.state = e.memoizedState;
    try {
      n.componentWillUnmount();
    } catch (l) {
      Pe(e, t, l);
    }
  }
  function ui(e, t) {
    try {
      var n = e.ref;
      if (n !== null) {
        switch (e.tag) {
          case 26:
          case 27:
          case 5:
            var l = e.stateNode;
            break;
          case 30:
            l = e.stateNode;
            break;
          default:
            l = e.stateNode;
        }
        typeof n == "function" ? e.refCleanup = n(l) : n.current = l;
      }
    } catch (c) {
      Pe(e, t, c);
    }
  }
  function $n(e, t) {
    var n = e.ref, l = e.refCleanup;
    if (n !== null)
      if (typeof l == "function")
        try {
          l();
        } catch (c) {
          Pe(e, t, c);
        } finally {
          e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
        }
      else if (typeof n == "function")
        try {
          n(null);
        } catch (c) {
          Pe(e, t, c);
        }
      else n.current = null;
  }
  function xp(e) {
    var t = e.type, n = e.memoizedProps, l = e.stateNode;
    try {
      e: switch (t) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          n.autoFocus && l.focus();
          break e;
        case "img":
          n.src ? l.src = n.src : n.srcSet && (l.srcset = n.srcSet);
      }
    } catch (c) {
      Pe(e, e.return, c);
    }
  }
  function Oc(e, t, n) {
    try {
      var l = e.stateNode;
      jb(l, e.type, n, t), l[It] = t;
    } catch (c) {
      Pe(e, e.return, c);
    }
  }
  function Sp(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Ka(e.type) || e.tag === 4;
  }
  function Lc(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || Sp(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.tag === 27 && Ka(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function zc(e, t, n) {
    var l = e.tag;
    if (l === 5 || l === 6)
      e = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(e, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, t.appendChild(e), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = V));
    else if (l !== 4 && (l === 27 && Ka(e.type) && (n = e.stateNode, t = null), e = e.child, e !== null))
      for (zc(e, t, n), e = e.sibling; e !== null; )
        zc(e, t, n), e = e.sibling;
  }
  function Nr(e, t, n) {
    var l = e.tag;
    if (l === 5 || l === 6)
      e = e.stateNode, t ? n.insertBefore(e, t) : n.appendChild(e);
    else if (l !== 4 && (l === 27 && Ka(e.type) && (n = e.stateNode), e = e.child, e !== null))
      for (Nr(e, t, n), e = e.sibling; e !== null; )
        Nr(e, t, n), e = e.sibling;
  }
  function wp(e) {
    var t = e.stateNode, n = e.memoizedProps;
    try {
      for (var l = e.type, c = t.attributes; c.length; )
        t.removeAttributeNode(c[0]);
      Vt(t, l, n), t[wt] = e, t[It] = n;
    } catch (u) {
      Pe(e, e.return, u);
    }
  }
  var fa = !1, Et = !1, Uc = !1, jp = typeof WeakSet == "function" ? WeakSet : Set, Ut = null;
  function ab(e, t) {
    if (e = e.containerInfo, lu = $r, e = Ld(e), Co(e)) {
      if ("selectionStart" in e)
        var n = {
          start: e.selectionStart,
          end: e.selectionEnd
        };
      else
        e: {
          n = (n = e.ownerDocument) && n.defaultView || window;
          var l = n.getSelection && n.getSelection();
          if (l && l.rangeCount !== 0) {
            n = l.anchorNode;
            var c = l.anchorOffset, u = l.focusNode;
            l = l.focusOffset;
            try {
              n.nodeType, u.nodeType;
            } catch {
              n = null;
              break e;
            }
            var g = 0, j = -1, G = -1, ne = 0, re = 0, de = e, ae = null;
            t: for (; ; ) {
              for (var ie; de !== n || c !== 0 && de.nodeType !== 3 || (j = g + c), de !== u || l !== 0 && de.nodeType !== 3 || (G = g + l), de.nodeType === 3 && (g += de.nodeValue.length), (ie = de.firstChild) !== null; )
                ae = de, de = ie;
              for (; ; ) {
                if (de === e) break t;
                if (ae === n && ++ne === c && (j = g), ae === u && ++re === l && (G = g), (ie = de.nextSibling) !== null) break;
                de = ae, ae = de.parentNode;
              }
              de = ie;
            }
            n = j === -1 || G === -1 ? null : { start: j, end: G };
          } else n = null;
        }
      n = n || { start: 0, end: 0 };
    } else n = null;
    for (su = { focusedElem: e, selectionRange: n }, $r = !1, Ut = t; Ut !== null; )
      if (t = Ut, e = t.child, (t.subtreeFlags & 1028) !== 0 && e !== null)
        e.return = t, Ut = e;
      else
        for (; Ut !== null; ) {
          switch (t = Ut, u = t.alternate, e = t.flags, t.tag) {
            case 0:
              if ((e & 4) !== 0 && (e = t.updateQueue, e = e !== null ? e.events : null, e !== null))
                for (n = 0; n < e.length; n++)
                  c = e[n], c.ref.impl = c.nextImpl;
              break;
            case 11:
            case 15:
              break;
            case 1:
              if ((e & 1024) !== 0 && u !== null) {
                e = void 0, n = t, c = u.memoizedProps, u = u.memoizedState, l = n.stateNode;
                try {
                  var be = Tl(
                    n.type,
                    c
                  );
                  e = l.getSnapshotBeforeUpdate(
                    be,
                    u
                  ), l.__reactInternalSnapshotBeforeUpdate = e;
                } catch (Ae) {
                  Pe(
                    n,
                    n.return,
                    Ae
                  );
                }
              }
              break;
            case 3:
              if ((e & 1024) !== 0) {
                if (e = t.stateNode.containerInfo, n = e.nodeType, n === 9)
                  ou(e);
                else if (n === 1)
                  switch (e.nodeName) {
                    case "HEAD":
                    case "HTML":
                    case "BODY":
                      ou(e);
                      break;
                    default:
                      e.textContent = "";
                  }
              }
              break;
            case 5:
            case 26:
            case 27:
            case 6:
            case 4:
            case 17:
              break;
            default:
              if ((e & 1024) !== 0) throw Error(o(163));
          }
          if (e = t.sibling, e !== null) {
            e.return = t.return, Ut = e;
            break;
          }
          Ut = t.return;
        }
  }
  function Np(e, t, n) {
    var l = n.flags;
    switch (n.tag) {
      case 0:
      case 11:
      case 15:
        ha(e, n), l & 4 && ci(5, n);
        break;
      case 1:
        if (ha(e, n), l & 4)
          if (e = n.stateNode, t === null)
            try {
              e.componentDidMount();
            } catch (g) {
              Pe(n, n.return, g);
            }
          else {
            var c = Tl(
              n.type,
              t.memoizedProps
            );
            t = t.memoizedState;
            try {
              e.componentDidUpdate(
                c,
                t,
                e.__reactInternalSnapshotBeforeUpdate
              );
            } catch (g) {
              Pe(
                n,
                n.return,
                g
              );
            }
          }
        l & 64 && vp(n), l & 512 && ui(n, n.return);
        break;
      case 3:
        if (ha(e, n), l & 64 && (e = n.updateQueue, e !== null)) {
          if (t = null, n.child !== null)
            switch (n.child.tag) {
              case 27:
              case 5:
                t = n.child.stateNode;
                break;
              case 1:
                t = n.child.stateNode;
            }
          try {
            cf(e, t);
          } catch (g) {
            Pe(n, n.return, g);
          }
        }
        break;
      case 27:
        t === null && l & 4 && wp(n);
      case 26:
      case 5:
        ha(e, n), t === null && l & 4 && xp(n), l & 512 && ui(n, n.return);
        break;
      case 12:
        ha(e, n);
        break;
      case 31:
        ha(e, n), l & 4 && Tp(e, n);
        break;
      case 13:
        ha(e, n), l & 4 && _p(e, n), l & 64 && (e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null && (n = fb.bind(
          null,
          n
        ), Rb(e, n))));
        break;
      case 22:
        if (l = n.memoizedState !== null || fa, !l) {
          t = t !== null && t.memoizedState !== null || Et, c = fa;
          var u = Et;
          fa = l, (Et = t) && !u ? ma(
            e,
            n,
            (n.subtreeFlags & 8772) !== 0
          ) : ha(e, n), fa = c, Et = u;
        }
        break;
      case 30:
        break;
      default:
        ha(e, n);
    }
  }
  function Ap(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, Ap(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && Hn(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  var ft = null, an = !1;
  function pa(e, t, n) {
    for (n = n.child; n !== null; )
      Ep(e, t, n), n = n.sibling;
  }
  function Ep(e, t, n) {
    if (rt && typeof rt.onCommitFiberUnmount == "function")
      try {
        rt.onCommitFiberUnmount(yt, n);
      } catch {
      }
    switch (n.tag) {
      case 26:
        Et || $n(n, t), pa(
          e,
          t,
          n
        ), n.memoizedState ? n.memoizedState.count-- : n.stateNode && (n = n.stateNode, n.parentNode.removeChild(n));
        break;
      case 27:
        Et || $n(n, t);
        var l = ft, c = an;
        Ka(n.type) && (ft = n.stateNode, an = !1), pa(
          e,
          t,
          n
        ), vi(n.stateNode), ft = l, an = c;
        break;
      case 5:
        Et || $n(n, t);
      case 6:
        if (l = ft, c = an, ft = null, pa(
          e,
          t,
          n
        ), ft = l, an = c, ft !== null)
          if (an)
            try {
              (ft.nodeType === 9 ? ft.body : ft.nodeName === "HTML" ? ft.ownerDocument.body : ft).removeChild(n.stateNode);
            } catch (u) {
              Pe(
                n,
                t,
                u
              );
            }
          else
            try {
              ft.removeChild(n.stateNode);
            } catch (u) {
              Pe(
                n,
                t,
                u
              );
            }
        break;
      case 18:
        ft !== null && (an ? (e = ft, vh(
          e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e,
          n.stateNode
        ), xs(e)) : vh(ft, n.stateNode));
        break;
      case 4:
        l = ft, c = an, ft = n.stateNode.containerInfo, an = !0, pa(
          e,
          t,
          n
        ), ft = l, an = c;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        Ba(2, n, t), Et || Ba(4, n, t), pa(
          e,
          t,
          n
        );
        break;
      case 1:
        Et || ($n(n, t), l = n.stateNode, typeof l.componentWillUnmount == "function" && kp(
          n,
          t,
          l
        )), pa(
          e,
          t,
          n
        );
        break;
      case 21:
        pa(
          e,
          t,
          n
        );
        break;
      case 22:
        Et = (l = Et) || n.memoizedState !== null, pa(
          e,
          t,
          n
        ), Et = l;
        break;
      default:
        pa(
          e,
          t,
          n
        );
    }
  }
  function Tp(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
      e = e.dehydrated;
      try {
        xs(e);
      } catch (n) {
        Pe(t, t.return, n);
      }
    }
  }
  function _p(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null))))
      try {
        xs(e);
      } catch (n) {
        Pe(t, t.return, n);
      }
  }
  function lb(e) {
    switch (e.tag) {
      case 31:
      case 13:
      case 19:
        var t = e.stateNode;
        return t === null && (t = e.stateNode = new jp()), t;
      case 22:
        return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new jp()), t;
      default:
        throw Error(o(435, e.tag));
    }
  }
  function Ar(e, t) {
    var n = lb(e);
    t.forEach(function(l) {
      if (!n.has(l)) {
        n.add(l);
        var c = pb.bind(null, e, l);
        l.then(c, c);
      }
    });
  }
  function ln(e, t) {
    var n = t.deletions;
    if (n !== null)
      for (var l = 0; l < n.length; l++) {
        var c = n[l], u = e, g = t, j = g;
        e: for (; j !== null; ) {
          switch (j.tag) {
            case 27:
              if (Ka(j.type)) {
                ft = j.stateNode, an = !1;
                break e;
              }
              break;
            case 5:
              ft = j.stateNode, an = !1;
              break e;
            case 3:
            case 4:
              ft = j.stateNode.containerInfo, an = !0;
              break e;
          }
          j = j.return;
        }
        if (ft === null) throw Error(o(160));
        Ep(u, g, c), ft = null, an = !1, u = c.alternate, u !== null && (u.return = null), c.return = null;
      }
    if (t.subtreeFlags & 13886)
      for (t = t.child; t !== null; )
        Cp(t, e), t = t.sibling;
  }
  var zn = null;
  function Cp(e, t) {
    var n = e.alternate, l = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        ln(t, e), sn(e), l & 4 && (Ba(3, e, e.return), ci(3, e), Ba(5, e, e.return));
        break;
      case 1:
        ln(t, e), sn(e), l & 512 && (Et || n === null || $n(n, n.return)), l & 64 && fa && (e = e.updateQueue, e !== null && (l = e.callbacks, l !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? l : n.concat(l))));
        break;
      case 26:
        var c = zn;
        if (ln(t, e), sn(e), l & 512 && (Et || n === null || $n(n, n.return)), l & 4) {
          var u = n !== null ? n.memoizedState : null;
          if (l = e.memoizedState, n === null)
            if (l === null)
              if (e.stateNode === null) {
                e: {
                  l = e.type, n = e.memoizedProps, c = c.ownerDocument || c;
                  t: switch (l) {
                    case "title":
                      u = c.getElementsByTagName("title")[0], (!u || u[he] || u[wt] || u.namespaceURI === "http://www.w3.org/2000/svg" || u.hasAttribute("itemprop")) && (u = c.createElement(l), c.head.insertBefore(
                        u,
                        c.querySelector("head > title")
                      )), Vt(u, l, n), u[wt] = e, ht(u), l = u;
                      break e;
                    case "link":
                      var g = Ch(
                        "link",
                        "href",
                        c
                      ).get(l + (n.href || ""));
                      if (g) {
                        for (var j = 0; j < g.length; j++)
                          if (u = g[j], u.getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && u.getAttribute("rel") === (n.rel == null ? null : n.rel) && u.getAttribute("title") === (n.title == null ? null : n.title) && u.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
                            g.splice(j, 1);
                            break t;
                          }
                      }
                      u = c.createElement(l), Vt(u, l, n), c.head.appendChild(u);
                      break;
                    case "meta":
                      if (g = Ch(
                        "meta",
                        "content",
                        c
                      ).get(l + (n.content || ""))) {
                        for (j = 0; j < g.length; j++)
                          if (u = g[j], u.getAttribute("content") === (n.content == null ? null : "" + n.content) && u.getAttribute("name") === (n.name == null ? null : n.name) && u.getAttribute("property") === (n.property == null ? null : n.property) && u.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && u.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
                            g.splice(j, 1);
                            break t;
                          }
                      }
                      u = c.createElement(l), Vt(u, l, n), c.head.appendChild(u);
                      break;
                    default:
                      throw Error(o(468, l));
                  }
                  u[wt] = e, ht(u), l = u;
                }
                e.stateNode = l;
              } else
                Dh(
                  c,
                  e.type,
                  e.stateNode
                );
            else
              e.stateNode = _h(
                c,
                l,
                e.memoizedProps
              );
          else
            u !== l ? (u === null ? n.stateNode !== null && (n = n.stateNode, n.parentNode.removeChild(n)) : u.count--, l === null ? Dh(
              c,
              e.type,
              e.stateNode
            ) : _h(
              c,
              l,
              e.memoizedProps
            )) : l === null && e.stateNode !== null && Oc(
              e,
              e.memoizedProps,
              n.memoizedProps
            );
        }
        break;
      case 27:
        ln(t, e), sn(e), l & 512 && (Et || n === null || $n(n, n.return)), n !== null && l & 4 && Oc(
          e,
          e.memoizedProps,
          n.memoizedProps
        );
        break;
      case 5:
        if (ln(t, e), sn(e), l & 512 && (Et || n === null || $n(n, n.return)), e.flags & 32) {
          c = e.stateNode;
          try {
            aa(c, "");
          } catch (be) {
            Pe(e, e.return, be);
          }
        }
        l & 4 && e.stateNode != null && (c = e.memoizedProps, Oc(
          e,
          c,
          n !== null ? n.memoizedProps : c
        )), l & 1024 && (Uc = !0);
        break;
      case 6:
        if (ln(t, e), sn(e), l & 4) {
          if (e.stateNode === null)
            throw Error(o(162));
          l = e.memoizedProps, n = e.stateNode;
          try {
            n.nodeValue = l;
          } catch (be) {
            Pe(e, e.return, be);
          }
        }
        break;
      case 3:
        if (Gr = null, c = zn, zn = qr(t.containerInfo), ln(t, e), zn = c, sn(e), l & 4 && n !== null && n.memoizedState.isDehydrated)
          try {
            xs(t.containerInfo);
          } catch (be) {
            Pe(e, e.return, be);
          }
        Uc && (Uc = !1, Dp(e));
        break;
      case 4:
        l = zn, zn = qr(
          e.stateNode.containerInfo
        ), ln(t, e), sn(e), zn = l;
        break;
      case 12:
        ln(t, e), sn(e);
        break;
      case 31:
        ln(t, e), sn(e), l & 4 && (l = e.updateQueue, l !== null && (e.updateQueue = null, Ar(e, l)));
        break;
      case 13:
        ln(t, e), sn(e), e.child.flags & 8192 && e.memoizedState !== null != (n !== null && n.memoizedState !== null) && (Tr = kt()), l & 4 && (l = e.updateQueue, l !== null && (e.updateQueue = null, Ar(e, l)));
        break;
      case 22:
        c = e.memoizedState !== null;
        var G = n !== null && n.memoizedState !== null, ne = fa, re = Et;
        if (fa = ne || c, Et = re || G, ln(t, e), Et = re, fa = ne, sn(e), l & 8192)
          e: for (t = e.stateNode, t._visibility = c ? t._visibility & -2 : t._visibility | 1, c && (n === null || G || fa || Et || _l(e)), n = null, t = e; ; ) {
            if (t.tag === 5 || t.tag === 26) {
              if (n === null) {
                G = n = t;
                try {
                  if (u = G.stateNode, c)
                    g = u.style, typeof g.setProperty == "function" ? g.setProperty("display", "none", "important") : g.display = "none";
                  else {
                    j = G.stateNode;
                    var de = G.memoizedProps.style, ae = de != null && de.hasOwnProperty("display") ? de.display : null;
                    j.style.display = ae == null || typeof ae == "boolean" ? "" : ("" + ae).trim();
                  }
                } catch (be) {
                  Pe(G, G.return, be);
                }
              }
            } else if (t.tag === 6) {
              if (n === null) {
                G = t;
                try {
                  G.stateNode.nodeValue = c ? "" : G.memoizedProps;
                } catch (be) {
                  Pe(G, G.return, be);
                }
              }
            } else if (t.tag === 18) {
              if (n === null) {
                G = t;
                try {
                  var ie = G.stateNode;
                  c ? kh(ie, !0) : kh(G.stateNode, !1);
                } catch (be) {
                  Pe(G, G.return, be);
                }
              }
            } else if ((t.tag !== 22 && t.tag !== 23 || t.memoizedState === null || t === e) && t.child !== null) {
              t.child.return = t, t = t.child;
              continue;
            }
            if (t === e) break e;
            for (; t.sibling === null; ) {
              if (t.return === null || t.return === e) break e;
              n === t && (n = null), t = t.return;
            }
            n === t && (n = null), t.sibling.return = t.return, t = t.sibling;
          }
        l & 4 && (l = e.updateQueue, l !== null && (n = l.retryQueue, n !== null && (l.retryQueue = null, Ar(e, n))));
        break;
      case 19:
        ln(t, e), sn(e), l & 4 && (l = e.updateQueue, l !== null && (e.updateQueue = null, Ar(e, l)));
        break;
      case 30:
        break;
      case 21:
        break;
      default:
        ln(t, e), sn(e);
    }
  }
  function sn(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        for (var n, l = e.return; l !== null; ) {
          if (Sp(l)) {
            n = l;
            break;
          }
          l = l.return;
        }
        if (n == null) throw Error(o(160));
        switch (n.tag) {
          case 27:
            var c = n.stateNode, u = Lc(e);
            Nr(e, u, c);
            break;
          case 5:
            var g = n.stateNode;
            n.flags & 32 && (aa(g, ""), n.flags &= -33);
            var j = Lc(e);
            Nr(e, j, g);
            break;
          case 3:
          case 4:
            var G = n.stateNode.containerInfo, ne = Lc(e);
            zc(
              e,
              ne,
              G
            );
            break;
          default:
            throw Error(o(161));
        }
      } catch (re) {
        Pe(e, e.return, re);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function Dp(e) {
    if (e.subtreeFlags & 1024)
      for (e = e.child; e !== null; ) {
        var t = e;
        Dp(t), t.tag === 5 && t.flags & 1024 && t.stateNode.reset(), e = e.sibling;
      }
  }
  function ha(e, t) {
    if (t.subtreeFlags & 8772)
      for (t = t.child; t !== null; )
        Np(e, t.alternate, t), t = t.sibling;
  }
  function _l(e) {
    for (e = e.child; e !== null; ) {
      var t = e;
      switch (t.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          Ba(4, t, t.return), _l(t);
          break;
        case 1:
          $n(t, t.return);
          var n = t.stateNode;
          typeof n.componentWillUnmount == "function" && kp(
            t,
            t.return,
            n
          ), _l(t);
          break;
        case 27:
          vi(t.stateNode);
        case 26:
        case 5:
          $n(t, t.return), _l(t);
          break;
        case 22:
          t.memoizedState === null && _l(t);
          break;
        case 30:
          _l(t);
          break;
        default:
          _l(t);
      }
      e = e.sibling;
    }
  }
  function ma(e, t, n) {
    for (n = n && (t.subtreeFlags & 8772) !== 0, t = t.child; t !== null; ) {
      var l = t.alternate, c = e, u = t, g = u.flags;
      switch (u.tag) {
        case 0:
        case 11:
        case 15:
          ma(
            c,
            u,
            n
          ), ci(4, u);
          break;
        case 1:
          if (ma(
            c,
            u,
            n
          ), l = u, c = l.stateNode, typeof c.componentDidMount == "function")
            try {
              c.componentDidMount();
            } catch (ne) {
              Pe(l, l.return, ne);
            }
          if (l = u, c = l.updateQueue, c !== null) {
            var j = l.stateNode;
            try {
              var G = c.shared.hiddenCallbacks;
              if (G !== null)
                for (c.shared.hiddenCallbacks = null, c = 0; c < G.length; c++)
                  of(G[c], j);
            } catch (ne) {
              Pe(l, l.return, ne);
            }
          }
          n && g & 64 && vp(u), ui(u, u.return);
          break;
        case 27:
          wp(u);
        case 26:
        case 5:
          ma(
            c,
            u,
            n
          ), n && l === null && g & 4 && xp(u), ui(u, u.return);
          break;
        case 12:
          ma(
            c,
            u,
            n
          );
          break;
        case 31:
          ma(
            c,
            u,
            n
          ), n && g & 4 && Tp(c, u);
          break;
        case 13:
          ma(
            c,
            u,
            n
          ), n && g & 4 && _p(c, u);
          break;
        case 22:
          u.memoizedState === null && ma(
            c,
            u,
            n
          ), ui(u, u.return);
          break;
        case 30:
          break;
        default:
          ma(
            c,
            u,
            n
          );
      }
      t = t.sibling;
    }
  }
  function Bc(e, t) {
    var n = null;
    e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && Ps(n));
  }
  function Ic(e, t) {
    e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Ps(e));
  }
  function Un(e, t, n, l) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; )
        Rp(
          e,
          t,
          n,
          l
        ), t = t.sibling;
  }
  function Rp(e, t, n, l) {
    var c = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        Un(
          e,
          t,
          n,
          l
        ), c & 2048 && ci(9, t);
        break;
      case 1:
        Un(
          e,
          t,
          n,
          l
        );
        break;
      case 3:
        Un(
          e,
          t,
          n,
          l
        ), c & 2048 && (e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Ps(e)));
        break;
      case 12:
        if (c & 2048) {
          Un(
            e,
            t,
            n,
            l
          ), e = t.stateNode;
          try {
            var u = t.memoizedProps, g = u.id, j = u.onPostCommit;
            typeof j == "function" && j(
              g,
              t.alternate === null ? "mount" : "update",
              e.passiveEffectDuration,
              -0
            );
          } catch (G) {
            Pe(t, t.return, G);
          }
        } else
          Un(
            e,
            t,
            n,
            l
          );
        break;
      case 31:
        Un(
          e,
          t,
          n,
          l
        );
        break;
      case 13:
        Un(
          e,
          t,
          n,
          l
        );
        break;
      case 23:
        break;
      case 22:
        u = t.stateNode, g = t.alternate, t.memoizedState !== null ? u._visibility & 2 ? Un(
          e,
          t,
          n,
          l
        ) : di(e, t) : u._visibility & 2 ? Un(
          e,
          t,
          n,
          l
        ) : (u._visibility |= 2, us(
          e,
          t,
          n,
          l,
          (t.subtreeFlags & 10256) !== 0 || !1
        )), c & 2048 && Bc(g, t);
        break;
      case 24:
        Un(
          e,
          t,
          n,
          l
        ), c & 2048 && Ic(t.alternate, t);
        break;
      default:
        Un(
          e,
          t,
          n,
          l
        );
    }
  }
  function us(e, t, n, l, c) {
    for (c = c && ((t.subtreeFlags & 10256) !== 0 || !1), t = t.child; t !== null; ) {
      var u = e, g = t, j = n, G = l, ne = g.flags;
      switch (g.tag) {
        case 0:
        case 11:
        case 15:
          us(
            u,
            g,
            j,
            G,
            c
          ), ci(8, g);
          break;
        case 23:
          break;
        case 22:
          var re = g.stateNode;
          g.memoizedState !== null ? re._visibility & 2 ? us(
            u,
            g,
            j,
            G,
            c
          ) : di(
            u,
            g
          ) : (re._visibility |= 2, us(
            u,
            g,
            j,
            G,
            c
          )), c && ne & 2048 && Bc(
            g.alternate,
            g
          );
          break;
        case 24:
          us(
            u,
            g,
            j,
            G,
            c
          ), c && ne & 2048 && Ic(g.alternate, g);
          break;
        default:
          us(
            u,
            g,
            j,
            G,
            c
          );
      }
      t = t.sibling;
    }
  }
  function di(e, t) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; ) {
        var n = e, l = t, c = l.flags;
        switch (l.tag) {
          case 22:
            di(n, l), c & 2048 && Bc(
              l.alternate,
              l
            );
            break;
          case 24:
            di(n, l), c & 2048 && Ic(l.alternate, l);
            break;
          default:
            di(n, l);
        }
        t = t.sibling;
      }
  }
  var fi = 8192;
  function ds(e, t, n) {
    if (e.subtreeFlags & fi)
      for (e = e.child; e !== null; )
        Mp(
          e,
          t,
          n
        ), e = e.sibling;
  }
  function Mp(e, t, n) {
    switch (e.tag) {
      case 26:
        ds(
          e,
          t,
          n
        ), e.flags & fi && e.memoizedState !== null && Yb(
          n,
          zn,
          e.memoizedState,
          e.memoizedProps
        );
        break;
      case 5:
        ds(
          e,
          t,
          n
        );
        break;
      case 3:
      case 4:
        var l = zn;
        zn = qr(e.stateNode.containerInfo), ds(
          e,
          t,
          n
        ), zn = l;
        break;
      case 22:
        e.memoizedState === null && (l = e.alternate, l !== null && l.memoizedState !== null ? (l = fi, fi = 16777216, ds(
          e,
          t,
          n
        ), fi = l) : ds(
          e,
          t,
          n
        ));
        break;
      default:
        ds(
          e,
          t,
          n
        );
    }
  }
  function Op(e) {
    var t = e.alternate;
    if (t !== null && (e = t.child, e !== null)) {
      t.child = null;
      do
        t = e.sibling, e.sibling = null, e = t;
      while (e !== null);
    }
  }
  function pi(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var n = 0; n < t.length; n++) {
          var l = t[n];
          Ut = l, zp(
            l,
            e
          );
        }
      Op(e);
    }
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; )
        Lp(e), e = e.sibling;
  }
  function Lp(e) {
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        pi(e), e.flags & 2048 && Ba(9, e, e.return);
        break;
      case 3:
        pi(e);
        break;
      case 12:
        pi(e);
        break;
      case 22:
        var t = e.stateNode;
        e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, Er(e)) : pi(e);
        break;
      default:
        pi(e);
    }
  }
  function Er(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var n = 0; n < t.length; n++) {
          var l = t[n];
          Ut = l, zp(
            l,
            e
          );
        }
      Op(e);
    }
    for (e = e.child; e !== null; ) {
      switch (t = e, t.tag) {
        case 0:
        case 11:
        case 15:
          Ba(8, t, t.return), Er(t);
          break;
        case 22:
          n = t.stateNode, n._visibility & 2 && (n._visibility &= -3, Er(t));
          break;
        default:
          Er(t);
      }
      e = e.sibling;
    }
  }
  function zp(e, t) {
    for (; Ut !== null; ) {
      var n = Ut;
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          Ba(8, n, t);
          break;
        case 23:
        case 22:
          if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
            var l = n.memoizedState.cachePool.pool;
            l != null && l.refCount++;
          }
          break;
        case 24:
          Ps(n.memoizedState.cache);
      }
      if (l = n.child, l !== null) l.return = n, Ut = l;
      else
        e: for (n = e; Ut !== null; ) {
          l = Ut;
          var c = l.sibling, u = l.return;
          if (Ap(l), l === n) {
            Ut = null;
            break e;
          }
          if (c !== null) {
            c.return = u, Ut = c;
            break e;
          }
          Ut = u;
        }
    }
  }
  var sb = {
    getCacheForType: function(e) {
      var t = Ht(jt), n = t.data.get(e);
      return n === void 0 && (n = e(), t.data.set(e, n)), n;
    },
    cacheSignal: function() {
      return Ht(jt).controller.signal;
    }
  }, ib = typeof WeakMap == "function" ? WeakMap : Map, Xe = 0, at = null, Be = null, qe = 0, Qe = 0, gn = null, Ia = !1, fs = !1, qc = !1, ga = 0, gt = 0, qa = 0, Cl = 0, Hc = 0, yn = 0, ps = 0, hi = null, rn = null, Gc = !1, Tr = 0, Up = 0, _r = 1 / 0, Cr = null, Ha = null, Dt = 0, Ga = null, hs = null, ya = 0, Vc = 0, Yc = null, Bp = null, mi = 0, Kc = null;
  function bn() {
    return (Xe & 2) !== 0 && qe !== 0 ? qe & -qe : q.T !== null ? Fc() : Ms();
  }
  function Ip() {
    if (yn === 0)
      if ((qe & 536870912) === 0 || Ve) {
        var e = pt;
        pt <<= 1, (pt & 3932160) === 0 && (pt = 262144), yn = e;
      } else yn = 536870912;
    return e = hn.current, e !== null && (e.flags |= 32), yn;
  }
  function on(e, t, n) {
    (e === at && (Qe === 2 || Qe === 9) || e.cancelPendingCommit !== null) && (ms(e, 0), Va(
      e,
      qe,
      yn,
      !1
    )), cn(e, n), ((Xe & 2) === 0 || e !== at) && (e === at && ((Xe & 2) === 0 && (Cl |= n), gt === 4 && Va(
      e,
      qe,
      yn,
      !1
    )), Xn(e));
  }
  function qp(e, t, n) {
    if ((Xe & 6) !== 0) throw Error(o(327));
    var l = !n && (t & 127) === 0 && (t & e.expiredLanes) === 0 || Bn(e, t), c = l ? cb(e, t) : Xc(e, t, !0), u = l;
    do {
      if (c === 0) {
        fs && !l && Va(e, t, 0, !1);
        break;
      } else {
        if (n = e.current.alternate, u && !rb(n)) {
          c = Xc(e, t, !1), u = !1;
          continue;
        }
        if (c === 2) {
          if (u = t, e.errorRecoveryDisabledLanes & u)
            var g = 0;
          else
            g = e.pendingLanes & -536870913, g = g !== 0 ? g : g & 536870912 ? 536870912 : 0;
          if (g !== 0) {
            t = g;
            e: {
              var j = e;
              c = hi;
              var G = j.current.memoizedState.isDehydrated;
              if (G && (ms(j, g).flags |= 256), g = Xc(
                j,
                g,
                !1
              ), g !== 2) {
                if (qc && !G) {
                  j.errorRecoveryDisabledLanes |= u, Cl |= u, c = 4;
                  break e;
                }
                u = rn, rn = c, u !== null && (rn === null ? rn = u : rn.push.apply(
                  rn,
                  u
                ));
              }
              c = g;
            }
            if (u = !1, c !== 2) continue;
          }
        }
        if (c === 1) {
          ms(e, 0), Va(e, t, 0, !0);
          break;
        }
        e: {
          switch (l = e, u = c, u) {
            case 0:
            case 1:
              throw Error(o(345));
            case 4:
              if ((t & 4194048) !== t) break;
            case 6:
              Va(
                l,
                t,
                yn,
                !Ia
              );
              break e;
            case 2:
              rn = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(o(329));
          }
          if ((t & 62914560) === t && (c = Tr + 300 - kt(), 10 < c)) {
            if (Va(
              l,
              t,
              yn,
              !Ia
            ), Kt(l, 0, !0) !== 0) break e;
            ya = t, l.timeoutHandle = yh(
              Hp.bind(
                null,
                l,
                n,
                rn,
                Cr,
                Gc,
                t,
                yn,
                Cl,
                ps,
                Ia,
                u,
                "Throttled",
                -0,
                0
              ),
              c
            );
            break e;
          }
          Hp(
            l,
            n,
            rn,
            Cr,
            Gc,
            t,
            yn,
            Cl,
            ps,
            Ia,
            u,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (!0);
    Xn(e);
  }
  function Hp(e, t, n, l, c, u, g, j, G, ne, re, de, ae, ie) {
    if (e.timeoutHandle = -1, de = t.subtreeFlags, de & 8192 || (de & 16785408) === 16785408) {
      de = {
        stylesheets: null,
        count: 0,
        imgCount: 0,
        imgBytes: 0,
        suspenseyImages: [],
        waitingForImages: !0,
        waitingForViewTransition: !1,
        unsuspend: V
      }, Mp(
        t,
        u,
        de
      );
      var be = (u & 62914560) === u ? Tr - kt() : (u & 4194048) === u ? Up - kt() : 0;
      if (be = Kb(
        de,
        be
      ), be !== null) {
        ya = u, e.cancelPendingCommit = be(
          Qp.bind(
            null,
            e,
            t,
            u,
            n,
            l,
            c,
            g,
            j,
            G,
            re,
            de,
            null,
            ae,
            ie
          )
        ), Va(e, u, g, !ne);
        return;
      }
    }
    Qp(
      e,
      t,
      u,
      n,
      l,
      c,
      g,
      j,
      G
    );
  }
  function rb(e) {
    for (var t = e; ; ) {
      var n = t.tag;
      if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue, n !== null && (n = n.stores, n !== null)))
        for (var l = 0; l < n.length; l++) {
          var c = n[l], u = c.getSnapshot;
          c = c.value;
          try {
            if (!fn(u(), c)) return !1;
          } catch {
            return !1;
          }
        }
      if (n = t.child, t.subtreeFlags & 16384 && n !== null)
        n.return = t, t = n;
      else {
        if (t === e) break;
        for (; t.sibling === null; ) {
          if (t.return === null || t.return === e) return !0;
          t = t.return;
        }
        t.sibling.return = t.return, t = t.sibling;
      }
    }
    return !0;
  }
  function Va(e, t, n, l) {
    t &= ~Hc, t &= ~Cl, e.suspendedLanes |= t, e.pingedLanes &= ~t, l && (e.warmLanes |= t), l = e.expirationTimes;
    for (var c = t; 0 < c; ) {
      var u = 31 - ot(c), g = 1 << u;
      l[u] = -1, c &= ~g;
    }
    n !== 0 && $e(e, n, t);
  }
  function Dr() {
    return (Xe & 6) === 0 ? (gi(0), !1) : !0;
  }
  function $c() {
    if (Be !== null) {
      if (Qe === 0)
        var e = Be.return;
      else
        e = Be, ia = xl = null, oc(e), ss = null, Js = 0, e = Be;
      for (; e !== null; )
        bp(e.alternate, e), e = e.return;
      Be = null;
    }
  }
  function ms(e, t) {
    var n = e.timeoutHandle;
    n !== -1 && (e.timeoutHandle = -1, Eb(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), ya = 0, $c(), at = e, Be = n = la(e.current, null), qe = t, Qe = 0, gn = null, Ia = !1, fs = Bn(e, t), qc = !1, ps = yn = Hc = Cl = qa = gt = 0, rn = hi = null, Gc = !1, (t & 8) !== 0 && (t |= t & 32);
    var l = e.entangledLanes;
    if (l !== 0)
      for (e = e.entanglements, l &= t; 0 < l; ) {
        var c = 31 - ot(l), u = 1 << c;
        t |= e[c], l &= ~u;
      }
    return ga = t, Ji(), n;
  }
  function Gp(e, t) {
    Re = null, q.H = ii, t === ls || t === ir ? (t = af(), Qe = 3) : t === Po ? (t = af(), Qe = 4) : Qe = t === jc ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, gn = t, Be === null && (gt = 1, kr(
      e,
      Nn(t, e.current)
    ));
  }
  function Vp() {
    var e = hn.current;
    return e === null ? !0 : (qe & 4194048) === qe ? _n === null : (qe & 62914560) === qe || (qe & 536870912) !== 0 ? e === _n : !1;
  }
  function Yp() {
    var e = q.H;
    return q.H = ii, e === null ? ii : e;
  }
  function Kp() {
    var e = q.A;
    return q.A = sb, e;
  }
  function Rr() {
    gt = 4, Ia || (qe & 4194048) !== qe && hn.current !== null || (fs = !0), (qa & 134217727) === 0 && (Cl & 134217727) === 0 || at === null || Va(
      at,
      qe,
      yn,
      !1
    );
  }
  function Xc(e, t, n) {
    var l = Xe;
    Xe |= 2;
    var c = Yp(), u = Kp();
    (at !== e || qe !== t) && (Cr = null, ms(e, t)), t = !1;
    var g = gt;
    e: do
      try {
        if (Qe !== 0 && Be !== null) {
          var j = Be, G = gn;
          switch (Qe) {
            case 8:
              $c(), g = 6;
              break e;
            case 3:
            case 2:
            case 9:
            case 6:
              hn.current === null && (t = !0);
              var ne = Qe;
              if (Qe = 0, gn = null, gs(e, j, G, ne), n && fs) {
                g = 0;
                break e;
              }
              break;
            default:
              ne = Qe, Qe = 0, gn = null, gs(e, j, G, ne);
          }
        }
        ob(), g = gt;
        break;
      } catch (re) {
        Gp(e, re);
      }
    while (!0);
    return t && e.shellSuspendCounter++, ia = xl = null, Xe = l, q.H = c, q.A = u, Be === null && (at = null, qe = 0, Ji()), g;
  }
  function ob() {
    for (; Be !== null; ) $p(Be);
  }
  function cb(e, t) {
    var n = Xe;
    Xe |= 2;
    var l = Yp(), c = Kp();
    at !== e || qe !== t ? (Cr = null, _r = kt() + 500, ms(e, t)) : fs = Bn(
      e,
      t
    );
    e: do
      try {
        if (Qe !== 0 && Be !== null) {
          t = Be;
          var u = gn;
          t: switch (Qe) {
            case 1:
              Qe = 0, gn = null, gs(e, t, u, 1);
              break;
            case 2:
            case 9:
              if (tf(u)) {
                Qe = 0, gn = null, Xp(t);
                break;
              }
              t = function() {
                Qe !== 2 && Qe !== 9 || at !== e || (Qe = 7), Xn(e);
              }, u.then(t, t);
              break e;
            case 3:
              Qe = 7;
              break e;
            case 4:
              Qe = 5;
              break e;
            case 7:
              tf(u) ? (Qe = 0, gn = null, Xp(t)) : (Qe = 0, gn = null, gs(e, t, u, 7));
              break;
            case 5:
              var g = null;
              switch (Be.tag) {
                case 26:
                  g = Be.memoizedState;
                case 5:
                case 27:
                  var j = Be;
                  if (g ? Rh(g) : j.stateNode.complete) {
                    Qe = 0, gn = null;
                    var G = j.sibling;
                    if (G !== null) Be = G;
                    else {
                      var ne = j.return;
                      ne !== null ? (Be = ne, Mr(ne)) : Be = null;
                    }
                    break t;
                  }
              }
              Qe = 0, gn = null, gs(e, t, u, 5);
              break;
            case 6:
              Qe = 0, gn = null, gs(e, t, u, 6);
              break;
            case 8:
              $c(), gt = 6;
              break e;
            default:
              throw Error(o(462));
          }
        }
        ub();
        break;
      } catch (re) {
        Gp(e, re);
      }
    while (!0);
    return ia = xl = null, q.H = l, q.A = c, Xe = n, Be !== null ? 0 : (at = null, qe = 0, Ji(), gt);
  }
  function ub() {
    for (; Be !== null && !Mn(); )
      $p(Be);
  }
  function $p(e) {
    var t = gp(e.alternate, e, ga);
    e.memoizedProps = e.pendingProps, t === null ? Mr(e) : Be = t;
  }
  function Xp(e) {
    var t = e, n = t.alternate;
    switch (t.tag) {
      case 15:
      case 0:
        t = up(
          n,
          t,
          t.pendingProps,
          t.type,
          void 0,
          qe
        );
        break;
      case 11:
        t = up(
          n,
          t,
          t.pendingProps,
          t.type.render,
          t.ref,
          qe
        );
        break;
      case 5:
        oc(t);
      default:
        bp(n, t), t = Be = Yd(t, ga), t = gp(n, t, ga);
    }
    e.memoizedProps = e.pendingProps, t === null ? Mr(e) : Be = t;
  }
  function gs(e, t, n, l) {
    ia = xl = null, oc(t), ss = null, Js = 0;
    var c = t.return;
    try {
      if (Jy(
        e,
        c,
        t,
        n,
        qe
      )) {
        gt = 1, kr(
          e,
          Nn(n, e.current)
        ), Be = null;
        return;
      }
    } catch (u) {
      if (c !== null) throw Be = c, u;
      gt = 1, kr(
        e,
        Nn(n, e.current)
      ), Be = null;
      return;
    }
    t.flags & 32768 ? (Ve || l === 1 ? e = !0 : fs || (qe & 536870912) !== 0 ? e = !1 : (Ia = e = !0, (l === 2 || l === 9 || l === 3 || l === 6) && (l = hn.current, l !== null && l.tag === 13 && (l.flags |= 16384))), Zp(t, e)) : Mr(t);
  }
  function Mr(e) {
    var t = e;
    do {
      if ((t.flags & 32768) !== 0) {
        Zp(
          t,
          Ia
        );
        return;
      }
      e = t.return;
      var n = tb(
        t.alternate,
        t,
        ga
      );
      if (n !== null) {
        Be = n;
        return;
      }
      if (t = t.sibling, t !== null) {
        Be = t;
        return;
      }
      Be = t = e;
    } while (t !== null);
    gt === 0 && (gt = 5);
  }
  function Zp(e, t) {
    do {
      var n = nb(e.alternate, e);
      if (n !== null) {
        n.flags &= 32767, Be = n;
        return;
      }
      if (n = e.return, n !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling, e !== null)) {
        Be = e;
        return;
      }
      Be = e = n;
    } while (e !== null);
    gt = 6, Be = null;
  }
  function Qp(e, t, n, l, c, u, g, j, G) {
    e.cancelPendingCommit = null;
    do
      Or();
    while (Dt !== 0);
    if ((Xe & 6) !== 0) throw Error(o(327));
    if (t !== null) {
      if (t === e.current) throw Error(o(177));
      if (u = t.lanes | t.childLanes, u |= Lo, In(
        e,
        n,
        u,
        g,
        j,
        G
      ), e === at && (Be = at = null, qe = 0), hs = t, Ga = e, ya = n, Vc = u, Yc = c, Bp = l, (t.subtreeFlags & 10256) !== 0 || (t.flags & 10256) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, hb(On, function() {
        return eh(), null;
      })) : (e.callbackNode = null, e.callbackPriority = 0), l = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || l) {
        l = q.T, q.T = null, c = I.p, I.p = 2, g = Xe, Xe |= 4;
        try {
          ab(e, t, n);
        } finally {
          Xe = g, I.p = c, q.T = l;
        }
      }
      Dt = 1, Pp(), Fp(), Jp();
    }
  }
  function Pp() {
    if (Dt === 1) {
      Dt = 0;
      var e = Ga, t = hs, n = (t.flags & 13878) !== 0;
      if ((t.subtreeFlags & 13878) !== 0 || n) {
        n = q.T, q.T = null;
        var l = I.p;
        I.p = 2;
        var c = Xe;
        Xe |= 4;
        try {
          Cp(t, e);
          var u = su, g = Ld(e.containerInfo), j = u.focusedElem, G = u.selectionRange;
          if (g !== j && j && j.ownerDocument && Od(
            j.ownerDocument.documentElement,
            j
          )) {
            if (G !== null && Co(j)) {
              var ne = G.start, re = G.end;
              if (re === void 0 && (re = ne), "selectionStart" in j)
                j.selectionStart = ne, j.selectionEnd = Math.min(
                  re,
                  j.value.length
                );
              else {
                var de = j.ownerDocument || document, ae = de && de.defaultView || window;
                if (ae.getSelection) {
                  var ie = ae.getSelection(), be = j.textContent.length, Ae = Math.min(G.start, be), et = G.end === void 0 ? Ae : Math.min(G.end, be);
                  !ie.extend && Ae > et && (g = et, et = Ae, Ae = g);
                  var Q = Md(
                    j,
                    Ae
                  ), K = Md(
                    j,
                    et
                  );
                  if (Q && K && (ie.rangeCount !== 1 || ie.anchorNode !== Q.node || ie.anchorOffset !== Q.offset || ie.focusNode !== K.node || ie.focusOffset !== K.offset)) {
                    var te = de.createRange();
                    te.setStart(Q.node, Q.offset), ie.removeAllRanges(), Ae > et ? (ie.addRange(te), ie.extend(K.node, K.offset)) : (te.setEnd(K.node, K.offset), ie.addRange(te));
                  }
                }
              }
            }
            for (de = [], ie = j; ie = ie.parentNode; )
              ie.nodeType === 1 && de.push({
                element: ie,
                left: ie.scrollLeft,
                top: ie.scrollTop
              });
            for (typeof j.focus == "function" && j.focus(), j = 0; j < de.length; j++) {
              var oe = de[j];
              oe.element.scrollLeft = oe.left, oe.element.scrollTop = oe.top;
            }
          }
          $r = !!lu, su = lu = null;
        } finally {
          Xe = c, I.p = l, q.T = n;
        }
      }
      e.current = t, Dt = 2;
    }
  }
  function Fp() {
    if (Dt === 2) {
      Dt = 0;
      var e = Ga, t = hs, n = (t.flags & 8772) !== 0;
      if ((t.subtreeFlags & 8772) !== 0 || n) {
        n = q.T, q.T = null;
        var l = I.p;
        I.p = 2;
        var c = Xe;
        Xe |= 4;
        try {
          Np(e, t.alternate, t);
        } finally {
          Xe = c, I.p = l, q.T = n;
        }
      }
      Dt = 3;
    }
  }
  function Jp() {
    if (Dt === 4 || Dt === 3) {
      Dt = 0, Pn();
      var e = Ga, t = hs, n = ya, l = Bp;
      (t.subtreeFlags & 10256) !== 0 || (t.flags & 10256) !== 0 ? Dt = 5 : (Dt = 0, hs = Ga = null, Wp(e, e.pendingLanes));
      var c = e.pendingLanes;
      if (c === 0 && (Ha = null), ql(n), t = t.stateNode, rt && typeof rt.onCommitFiberRoot == "function")
        try {
          rt.onCommitFiberRoot(
            yt,
            t,
            void 0,
            (t.current.flags & 128) === 128
          );
        } catch {
        }
      if (l !== null) {
        t = q.T, c = I.p, I.p = 2, q.T = null;
        try {
          for (var u = e.onRecoverableError, g = 0; g < l.length; g++) {
            var j = l[g];
            u(j.value, {
              componentStack: j.stack
            });
          }
        } finally {
          q.T = t, I.p = c;
        }
      }
      (ya & 3) !== 0 && Or(), Xn(e), c = e.pendingLanes, (n & 261930) !== 0 && (c & 42) !== 0 ? e === Kc ? mi++ : (mi = 0, Kc = e) : mi = 0, gi(0);
    }
  }
  function Wp(e, t) {
    (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, Ps(t)));
  }
  function Or() {
    return Pp(), Fp(), Jp(), eh();
  }
  function eh() {
    if (Dt !== 5) return !1;
    var e = Ga, t = Vc;
    Vc = 0;
    var n = ql(ya), l = q.T, c = I.p;
    try {
      I.p = 32 > n ? 32 : n, q.T = null, n = Yc, Yc = null;
      var u = Ga, g = ya;
      if (Dt = 0, hs = Ga = null, ya = 0, (Xe & 6) !== 0) throw Error(o(331));
      var j = Xe;
      if (Xe |= 4, Lp(u.current), Rp(
        u,
        u.current,
        g,
        n
      ), Xe = j, gi(0, !1), rt && typeof rt.onPostCommitFiberRoot == "function")
        try {
          rt.onPostCommitFiberRoot(yt, u);
        } catch {
        }
      return !0;
    } finally {
      I.p = c, q.T = l, Wp(e, t);
    }
  }
  function th(e, t, n) {
    t = Nn(n, t), t = wc(e.stateNode, t, 2), e = La(e, t, 2), e !== null && (cn(e, 2), Xn(e));
  }
  function Pe(e, t, n) {
    if (e.tag === 3)
      th(e, e, n);
    else
      for (; t !== null; ) {
        if (t.tag === 3) {
          th(
            t,
            e,
            n
          );
          break;
        } else if (t.tag === 1) {
          var l = t.stateNode;
          if (typeof t.type.getDerivedStateFromError == "function" || typeof l.componentDidCatch == "function" && (Ha === null || !Ha.has(l))) {
            e = Nn(n, e), n = np(2), l = La(t, n, 2), l !== null && (ap(
              n,
              l,
              t,
              e
            ), cn(l, 2), Xn(l));
            break;
          }
        }
        t = t.return;
      }
  }
  function Zc(e, t, n) {
    var l = e.pingCache;
    if (l === null) {
      l = e.pingCache = new ib();
      var c = /* @__PURE__ */ new Set();
      l.set(t, c);
    } else
      c = l.get(t), c === void 0 && (c = /* @__PURE__ */ new Set(), l.set(t, c));
    c.has(n) || (qc = !0, c.add(n), e = db.bind(null, e, t, n), t.then(e, e));
  }
  function db(e, t, n) {
    var l = e.pingCache;
    l !== null && l.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, at === e && (qe & n) === n && (gt === 4 || gt === 3 && (qe & 62914560) === qe && 300 > kt() - Tr ? (Xe & 2) === 0 && ms(e, 0) : Hc |= n, ps === qe && (ps = 0)), Xn(e);
  }
  function nh(e, t) {
    t === 0 && (t = ol()), e = bl(e, t), e !== null && (cn(e, t), Xn(e));
  }
  function fb(e) {
    var t = e.memoizedState, n = 0;
    t !== null && (n = t.retryLane), nh(e, n);
  }
  function pb(e, t) {
    var n = 0;
    switch (e.tag) {
      case 31:
      case 13:
        var l = e.stateNode, c = e.memoizedState;
        c !== null && (n = c.retryLane);
        break;
      case 19:
        l = e.stateNode;
        break;
      case 22:
        l = e.stateNode._retryCache;
        break;
      default:
        throw Error(o(314));
    }
    l !== null && l.delete(t), nh(e, n);
  }
  function hb(e, t) {
    return Qt(e, t);
  }
  var Lr = null, ys = null, Qc = !1, zr = !1, Pc = !1, Ya = 0;
  function Xn(e) {
    e !== ys && e.next === null && (ys === null ? Lr = ys = e : ys = ys.next = e), zr = !0, Qc || (Qc = !0, gb());
  }
  function gi(e, t) {
    if (!Pc && zr) {
      Pc = !0;
      do
        for (var n = !1, l = Lr; l !== null; ) {
          if (e !== 0) {
            var c = l.pendingLanes;
            if (c === 0) var u = 0;
            else {
              var g = l.suspendedLanes, j = l.pingedLanes;
              u = (1 << 31 - ot(42 | e) + 1) - 1, u &= c & ~(g & ~j), u = u & 201326741 ? u & 201326741 | 1 : u ? u | 2 : 0;
            }
            u !== 0 && (n = !0, ih(l, u));
          } else
            u = qe, u = Kt(
              l,
              l === at ? u : 0,
              l.cancelPendingCommit !== null || l.timeoutHandle !== -1
            ), (u & 3) === 0 || Bn(l, u) || (n = !0, ih(l, u));
          l = l.next;
        }
      while (n);
      Pc = !1;
    }
  }
  function mb() {
    ah();
  }
  function ah() {
    zr = Qc = !1;
    var e = 0;
    Ya !== 0 && Ab() && (e = Ya);
    for (var t = kt(), n = null, l = Lr; l !== null; ) {
      var c = l.next, u = lh(l, t);
      u === 0 ? (l.next = null, n === null ? Lr = c : n.next = c, c === null && (ys = n)) : (n = l, (e !== 0 || (u & 3) !== 0) && (zr = !0)), l = c;
    }
    Dt !== 0 && Dt !== 5 || gi(e), Ya !== 0 && (Ya = 0);
  }
  function lh(e, t) {
    for (var n = e.suspendedLanes, l = e.pingedLanes, c = e.expirationTimes, u = e.pendingLanes & -62914561; 0 < u; ) {
      var g = 31 - ot(u), j = 1 << g, G = c[g];
      G === -1 ? ((j & n) === 0 || (j & l) !== 0) && (c[g] = Hi(j, t)) : G <= t && (e.expiredLanes |= j), u &= ~j;
    }
    if (t = at, n = qe, n = Kt(
      e,
      e === t ? n : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), l = e.callbackNode, n === 0 || e === t && (Qe === 2 || Qe === 9) || e.cancelPendingCommit !== null)
      return l !== null && l !== null && _t(l), e.callbackNode = null, e.callbackPriority = 0;
    if ((n & 3) === 0 || Bn(e, n)) {
      if (t = n & -n, t === e.callbackPriority) return t;
      switch (l !== null && _t(l), ql(n)) {
        case 2:
        case 8:
          n = Bl;
          break;
        case 32:
          n = On;
          break;
        case 268435456:
          n = rl;
          break;
        default:
          n = On;
      }
      return l = sh.bind(null, e), n = Qt(n, l), e.callbackPriority = t, e.callbackNode = n, t;
    }
    return l !== null && l !== null && _t(l), e.callbackPriority = 2, e.callbackNode = null, 2;
  }
  function sh(e, t) {
    if (Dt !== 0 && Dt !== 5)
      return e.callbackNode = null, e.callbackPriority = 0, null;
    var n = e.callbackNode;
    if (Or() && e.callbackNode !== n)
      return null;
    var l = qe;
    return l = Kt(
      e,
      e === at ? l : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), l === 0 ? null : (qp(e, l, t), lh(e, kt()), e.callbackNode != null && e.callbackNode === n ? sh.bind(null, e) : null);
  }
  function ih(e, t) {
    if (Or()) return null;
    qp(e, t, !0);
  }
  function gb() {
    Tb(function() {
      (Xe & 6) !== 0 ? Qt(
        Bt,
        mb
      ) : ah();
    });
  }
  function Fc() {
    if (Ya === 0) {
      var e = ns;
      e === 0 && (e = Ze, Ze <<= 1, (Ze & 261888) === 0 && (Ze = 256)), Ya = e;
    }
    return Ya;
  }
  function rh(e) {
    return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : hl("" + e);
  }
  function oh(e, t) {
    var n = t.ownerDocument.createElement("input");
    return n.name = t.name, n.value = t.value, e.id && n.setAttribute("form", e.id), t.parentNode.insertBefore(n, t), e = new FormData(e), n.parentNode.removeChild(n), e;
  }
  function yb(e, t, n, l, c) {
    if (t === "submit" && n && n.stateNode === c) {
      var u = rh(
        (c[It] || null).action
      ), g = l.submitter;
      g && (t = (t = g[It] || null) ? rh(t.formAction) : g.getAttribute("formAction"), t !== null && (u = t, g = null));
      var j = new Zi(
        "action",
        "action",
        null,
        l,
        c
      );
      e.push({
        event: j,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (l.defaultPrevented) {
                if (Ya !== 0) {
                  var G = g ? oh(c, g) : new FormData(c);
                  yc(
                    n,
                    {
                      pending: !0,
                      data: G,
                      method: c.method,
                      action: u
                    },
                    null,
                    G
                  );
                }
              } else
                typeof u == "function" && (j.preventDefault(), G = g ? oh(c, g) : new FormData(c), yc(
                  n,
                  {
                    pending: !0,
                    data: G,
                    method: c.method,
                    action: u
                  },
                  u,
                  G
                ));
            },
            currentTarget: c
          }
        ]
      });
    }
  }
  for (var Jc = 0; Jc < Oo.length; Jc++) {
    var Wc = Oo[Jc], bb = Wc.toLowerCase(), vb = Wc[0].toUpperCase() + Wc.slice(1);
    Ln(
      bb,
      "on" + vb
    );
  }
  Ln(Bd, "onAnimationEnd"), Ln(Id, "onAnimationIteration"), Ln(qd, "onAnimationStart"), Ln("dblclick", "onDoubleClick"), Ln("focusin", "onFocus"), Ln("focusout", "onBlur"), Ln(Ly, "onTransitionRun"), Ln(zy, "onTransitionStart"), Ln(Uy, "onTransitionCancel"), Ln(Hd, "onTransitionEnd"), Wn("onMouseEnter", ["mouseout", "mouseover"]), Wn("onMouseLeave", ["mouseout", "mouseover"]), Wn("onPointerEnter", ["pointerout", "pointerover"]), Wn("onPointerLeave", ["pointerout", "pointerover"]), Vn(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  ), Vn(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  ), Vn("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]), Vn(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  ), Vn(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  ), Vn(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var yi = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), kb = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(yi)
  );
  function ch(e, t) {
    t = (t & 4) !== 0;
    for (var n = 0; n < e.length; n++) {
      var l = e[n], c = l.event;
      l = l.listeners;
      e: {
        var u = void 0;
        if (t)
          for (var g = l.length - 1; 0 <= g; g--) {
            var j = l[g], G = j.instance, ne = j.currentTarget;
            if (j = j.listener, G !== u && c.isPropagationStopped())
              break e;
            u = j, c.currentTarget = ne;
            try {
              u(c);
            } catch (re) {
              Fi(re);
            }
            c.currentTarget = null, u = G;
          }
        else
          for (g = 0; g < l.length; g++) {
            if (j = l[g], G = j.instance, ne = j.currentTarget, j = j.listener, G !== u && c.isPropagationStopped())
              break e;
            u = j, c.currentTarget = ne;
            try {
              u(c);
            } catch (re) {
              Fi(re);
            }
            c.currentTarget = null, u = G;
          }
      }
    }
  }
  function Ie(e, t) {
    var n = t[ul];
    n === void 0 && (n = t[ul] = /* @__PURE__ */ new Set());
    var l = e + "__bubble";
    n.has(l) || (uh(t, e, 2, !1), n.add(l));
  }
  function eu(e, t, n) {
    var l = 0;
    t && (l |= 4), uh(
      n,
      e,
      l,
      t
    );
  }
  var Ur = "_reactListening" + Math.random().toString(36).slice(2);
  function tu(e) {
    if (!e[Ur]) {
      e[Ur] = !0, Hl.forEach(function(n) {
        n !== "selectionchange" && (kb.has(n) || eu(n, !1, e), eu(n, !0, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[Ur] || (t[Ur] = !0, eu("selectionchange", !1, t));
    }
  }
  function uh(e, t, n, l) {
    switch (Ih(t)) {
      case 2:
        var c = Zb;
        break;
      case 8:
        c = Qb;
        break;
      default:
        c = gu;
    }
    n = c.bind(
      null,
      t,
      n,
      e
    ), c = void 0, !xo || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (c = !0), l ? c !== void 0 ? e.addEventListener(t, n, {
      capture: !0,
      passive: c
    }) : e.addEventListener(t, n, !0) : c !== void 0 ? e.addEventListener(t, n, {
      passive: c
    }) : e.addEventListener(t, n, !1);
  }
  function nu(e, t, n, l, c) {
    var u = l;
    if ((t & 1) === 0 && (t & 2) === 0 && l !== null)
      e: for (; ; ) {
        if (l === null) return;
        var g = l.tag;
        if (g === 3 || g === 4) {
          var j = l.stateNode.containerInfo;
          if (j === c) break;
          if (g === 4)
            for (g = l.return; g !== null; ) {
              var G = g.tag;
              if ((G === 3 || G === 4) && g.stateNode.containerInfo === c)
                return;
              g = g.return;
            }
          for (; j !== null; ) {
            if (g = Na(j), g === null) return;
            if (G = g.tag, G === 5 || G === 6 || G === 26 || G === 27) {
              l = u = g;
              continue e;
            }
            j = j.parentNode;
          }
        }
        l = l.return;
      }
    Xt(function() {
      var ne = u, re = ce(n), de = [];
      e: {
        var ae = Gd.get(e);
        if (ae !== void 0) {
          var ie = Zi, be = e;
          switch (e) {
            case "keypress":
              if ($i(n) === 0) break e;
            case "keydown":
            case "keyup":
              ie = py;
              break;
            case "focusin":
              be = "focus", ie = No;
              break;
            case "focusout":
              be = "blur", ie = No;
              break;
            case "beforeblur":
            case "afterblur":
              ie = No;
              break;
            case "click":
              if (n.button === 2) break e;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              ie = yd;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              ie = ty;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              ie = gy;
              break;
            case Bd:
            case Id:
            case qd:
              ie = ly;
              break;
            case Hd:
              ie = by;
              break;
            case "scroll":
            case "scrollend":
              ie = Wg;
              break;
            case "wheel":
              ie = ky;
              break;
            case "copy":
            case "cut":
            case "paste":
              ie = iy;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              ie = vd;
              break;
            case "toggle":
            case "beforetoggle":
              ie = Sy;
          }
          var Ae = (t & 4) !== 0, et = !Ae && (e === "scroll" || e === "scrollend"), Q = Ae ? ae !== null ? ae + "Capture" : null : ae;
          Ae = [];
          for (var K = ne, te; K !== null; ) {
            var oe = K;
            if (te = oe.stateNode, oe = oe.tag, oe !== 5 && oe !== 26 && oe !== 27 || te === null || Q === null || (oe = Ce(K, Q), oe != null && Ae.push(
              bi(K, oe, te)
            )), et) break;
            K = K.return;
          }
          0 < Ae.length && (ae = new ie(
            ae,
            be,
            null,
            n,
            re
          ), de.push({ event: ae, listeners: Ae }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (ae = e === "mouseover" || e === "pointerover", ie = e === "mouseout" || e === "pointerout", ae && n !== ee && (be = n.relatedTarget || n.fromElement) && (Na(be) || be[kn]))
            break e;
          if ((ie || ae) && (ae = re.window === re ? re : (ae = re.ownerDocument) ? ae.defaultView || ae.parentWindow : window, ie ? (be = n.relatedTarget || n.toElement, ie = ne, be = be ? Na(be) : null, be !== null && (et = f(be), Ae = be.tag, be !== et || Ae !== 5 && Ae !== 27 && Ae !== 6) && (be = null)) : (ie = null, be = ne), ie !== be)) {
            if (Ae = yd, oe = "onMouseLeave", Q = "onMouseEnter", K = "mouse", (e === "pointerout" || e === "pointerover") && (Ae = vd, oe = "onPointerLeave", Q = "onPointerEnter", K = "pointer"), et = ie == null ? ae : $t(ie), te = be == null ? ae : $t(be), ae = new Ae(
              oe,
              K + "leave",
              ie,
              n,
              re
            ), ae.target = et, ae.relatedTarget = te, oe = null, Na(re) === ne && (Ae = new Ae(
              Q,
              K + "enter",
              be,
              n,
              re
            ), Ae.target = te, Ae.relatedTarget = et, oe = Ae), et = oe, ie && be)
              t: {
                for (Ae = xb, Q = ie, K = be, te = 0, oe = Q; oe; oe = Ae(oe))
                  te++;
                oe = 0;
                for (var je = K; je; je = Ae(je))
                  oe++;
                for (; 0 < te - oe; )
                  Q = Ae(Q), te--;
                for (; 0 < oe - te; )
                  K = Ae(K), oe--;
                for (; te--; ) {
                  if (Q === K || K !== null && Q === K.alternate) {
                    Ae = Q;
                    break t;
                  }
                  Q = Ae(Q), K = Ae(K);
                }
                Ae = null;
              }
            else Ae = null;
            ie !== null && dh(
              de,
              ae,
              ie,
              Ae,
              !1
            ), be !== null && et !== null && dh(
              de,
              et,
              be,
              Ae,
              !0
            );
          }
        }
        e: {
          if (ae = ne ? $t(ne) : window, ie = ae.nodeName && ae.nodeName.toLowerCase(), ie === "select" || ie === "input" && ae.type === "file")
            var Ye = Ed;
          else if (Nd(ae))
            if (Td)
              Ye = Ry;
            else {
              Ye = Cy;
              var Se = _y;
            }
          else
            ie = ae.nodeName, !ie || ie.toLowerCase() !== "input" || ae.type !== "checkbox" && ae.type !== "radio" ? ne && Kl(ne.elementType) && (Ye = Ed) : Ye = Dy;
          if (Ye && (Ye = Ye(e, ne))) {
            Ad(
              de,
              Ye,
              n,
              re
            );
            break e;
          }
          Se && Se(e, ae, ne), e === "focusout" && ne && ae.type === "number" && ne.memoizedProps.value != null && Yl(ae, "number", ae.value);
        }
        switch (Se = ne ? $t(ne) : window, e) {
          case "focusin":
            (Nd(Se) || Se.contentEditable === "true") && (Zl = Se, Do = ne, Xs = null);
            break;
          case "focusout":
            Xs = Do = Zl = null;
            break;
          case "mousedown":
            Ro = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            Ro = !1, zd(de, n, re);
            break;
          case "selectionchange":
            if (Oy) break;
          case "keydown":
          case "keyup":
            zd(de, n, re);
        }
        var Me;
        if (Eo)
          e: {
            switch (e) {
              case "compositionstart":
                var He = "onCompositionStart";
                break e;
              case "compositionend":
                He = "onCompositionEnd";
                break e;
              case "compositionupdate":
                He = "onCompositionUpdate";
                break e;
            }
            He = void 0;
          }
        else
          Xl ? wd(e, n) && (He = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (He = "onCompositionStart");
        He && (kd && n.locale !== "ko" && (Xl || He !== "onCompositionStart" ? He === "onCompositionEnd" && Xl && (Me = md()) : (Ta = re, So = "value" in Ta ? Ta.value : Ta.textContent, Xl = !0)), Se = Br(ne, He), 0 < Se.length && (He = new bd(
          He,
          e,
          null,
          n,
          re
        ), de.push({ event: He, listeners: Se }), Me ? He.data = Me : (Me = jd(n), Me !== null && (He.data = Me)))), (Me = jy ? Ny(e, n) : Ay(e, n)) && (He = Br(ne, "onBeforeInput"), 0 < He.length && (Se = new bd(
          "onBeforeInput",
          "beforeinput",
          null,
          n,
          re
        ), de.push({
          event: Se,
          listeners: He
        }), Se.data = Me)), yb(
          de,
          e,
          ne,
          n,
          re
        );
      }
      ch(de, t);
    });
  }
  function bi(e, t, n) {
    return {
      instance: e,
      listener: t,
      currentTarget: n
    };
  }
  function Br(e, t) {
    for (var n = t + "Capture", l = []; e !== null; ) {
      var c = e, u = c.stateNode;
      if (c = c.tag, c !== 5 && c !== 26 && c !== 27 || u === null || (c = Ce(e, n), c != null && l.unshift(
        bi(e, c, u)
      ), c = Ce(e, t), c != null && l.push(
        bi(e, c, u)
      )), e.tag === 3) return l;
      e = e.return;
    }
    return [];
  }
  function xb(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5 && e.tag !== 27);
    return e || null;
  }
  function dh(e, t, n, l, c) {
    for (var u = t._reactName, g = []; n !== null && n !== l; ) {
      var j = n, G = j.alternate, ne = j.stateNode;
      if (j = j.tag, G !== null && G === l) break;
      j !== 5 && j !== 26 && j !== 27 || ne === null || (G = ne, c ? (ne = Ce(n, u), ne != null && g.unshift(
        bi(n, ne, G)
      )) : c || (ne = Ce(n, u), ne != null && g.push(
        bi(n, ne, G)
      ))), n = n.return;
    }
    g.length !== 0 && e.push({ event: t, listeners: g });
  }
  var Sb = /\r\n?/g, wb = /\u0000|\uFFFD/g;
  function fh(e) {
    return (typeof e == "string" ? e : "" + e).replace(Sb, `
`).replace(wb, "");
  }
  function ph(e, t) {
    return t = fh(t), fh(e) === t;
  }
  function We(e, t, n, l, c, u) {
    switch (n) {
      case "children":
        typeof l == "string" ? t === "body" || t === "textarea" && l === "" || aa(e, l) : (typeof l == "number" || typeof l == "bigint") && t !== "body" && aa(e, "" + l);
        break;
      case "className":
        fl(e, "class", l);
        break;
      case "tabIndex":
        fl(e, "tabindex", l);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        fl(e, n, l);
        break;
      case "style":
        wn(e, l, u);
        break;
      case "data":
        if (t !== "object") {
          fl(e, "data", l);
          break;
        }
      case "src":
      case "href":
        if (l === "" && (t !== "a" || n !== "href")) {
          e.removeAttribute(n);
          break;
        }
        if (l == null || typeof l == "function" || typeof l == "symbol" || typeof l == "boolean") {
          e.removeAttribute(n);
          break;
        }
        l = hl("" + l), e.setAttribute(n, l);
        break;
      case "action":
      case "formAction":
        if (typeof l == "function") {
          e.setAttribute(
            n,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
          );
          break;
        } else
          typeof u == "function" && (n === "formAction" ? (t !== "input" && We(e, t, "name", c.name, c, null), We(
            e,
            t,
            "formEncType",
            c.formEncType,
            c,
            null
          ), We(
            e,
            t,
            "formMethod",
            c.formMethod,
            c,
            null
          ), We(
            e,
            t,
            "formTarget",
            c.formTarget,
            c,
            null
          )) : (We(e, t, "encType", c.encType, c, null), We(e, t, "method", c.method, c, null), We(e, t, "target", c.target, c, null)));
        if (l == null || typeof l == "symbol" || typeof l == "boolean") {
          e.removeAttribute(n);
          break;
        }
        l = hl("" + l), e.setAttribute(n, l);
        break;
      case "onClick":
        l != null && (e.onclick = V);
        break;
      case "onScroll":
        l != null && Ie("scroll", e);
        break;
      case "onScrollEnd":
        l != null && Ie("scrollend", e);
        break;
      case "dangerouslySetInnerHTML":
        if (l != null) {
          if (typeof l != "object" || !("__html" in l))
            throw Error(o(61));
          if (n = l.__html, n != null) {
            if (c.children != null) throw Error(o(60));
            e.innerHTML = n;
          }
        }
        break;
      case "multiple":
        e.multiple = l && typeof l != "function" && typeof l != "symbol";
        break;
      case "muted":
        e.muted = l && typeof l != "function" && typeof l != "symbol";
        break;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "defaultValue":
      case "defaultChecked":
      case "innerHTML":
      case "ref":
        break;
      case "autoFocus":
        break;
      case "xlinkHref":
        if (l == null || typeof l == "function" || typeof l == "boolean" || typeof l == "symbol") {
          e.removeAttribute("xlink:href");
          break;
        }
        n = hl("" + l), e.setAttributeNS(
          "http://www.w3.org/1999/xlink",
          "xlink:href",
          n
        );
        break;
      case "contentEditable":
      case "spellCheck":
      case "draggable":
      case "value":
      case "autoReverse":
      case "externalResourcesRequired":
      case "focusable":
      case "preserveAlpha":
        l != null && typeof l != "function" && typeof l != "symbol" ? e.setAttribute(n, "" + l) : e.removeAttribute(n);
        break;
      case "inert":
      case "allowFullScreen":
      case "async":
      case "autoPlay":
      case "controls":
      case "default":
      case "defer":
      case "disabled":
      case "disablePictureInPicture":
      case "disableRemotePlayback":
      case "formNoValidate":
      case "hidden":
      case "loop":
      case "noModule":
      case "noValidate":
      case "open":
      case "playsInline":
      case "readOnly":
      case "required":
      case "reversed":
      case "scoped":
      case "seamless":
      case "itemScope":
        l && typeof l != "function" && typeof l != "symbol" ? e.setAttribute(n, "") : e.removeAttribute(n);
        break;
      case "capture":
      case "download":
        l === !0 ? e.setAttribute(n, "") : l !== !1 && l != null && typeof l != "function" && typeof l != "symbol" ? e.setAttribute(n, l) : e.removeAttribute(n);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        l != null && typeof l != "function" && typeof l != "symbol" && !isNaN(l) && 1 <= l ? e.setAttribute(n, l) : e.removeAttribute(n);
        break;
      case "rowSpan":
      case "start":
        l == null || typeof l == "function" || typeof l == "symbol" || isNaN(l) ? e.removeAttribute(n) : e.setAttribute(n, l);
        break;
      case "popover":
        Ie("beforetoggle", e), Ie("toggle", e), ta(e, "popover", l);
        break;
      case "xlinkActuate":
        Sn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          l
        );
        break;
      case "xlinkArcrole":
        Sn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          l
        );
        break;
      case "xlinkRole":
        Sn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          l
        );
        break;
      case "xlinkShow":
        Sn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          l
        );
        break;
      case "xlinkTitle":
        Sn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          l
        );
        break;
      case "xlinkType":
        Sn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          l
        );
        break;
      case "xmlBase":
        Sn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          l
        );
        break;
      case "xmlLang":
        Sn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          l
        );
        break;
      case "xmlSpace":
        Sn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          l
        );
        break;
      case "is":
        ta(e, "is", l);
        break;
      case "innerText":
      case "textContent":
        break;
      default:
        (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") && (n = $l.get(n) || n, ta(e, n, l));
    }
  }
  function au(e, t, n, l, c, u) {
    switch (n) {
      case "style":
        wn(e, l, u);
        break;
      case "dangerouslySetInnerHTML":
        if (l != null) {
          if (typeof l != "object" || !("__html" in l))
            throw Error(o(61));
          if (n = l.__html, n != null) {
            if (c.children != null) throw Error(o(60));
            e.innerHTML = n;
          }
        }
        break;
      case "children":
        typeof l == "string" ? aa(e, l) : (typeof l == "number" || typeof l == "bigint") && aa(e, "" + l);
        break;
      case "onScroll":
        l != null && Ie("scroll", e);
        break;
      case "onScrollEnd":
        l != null && Ie("scrollend", e);
        break;
      case "onClick":
        l != null && (e.onclick = V);
        break;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "innerHTML":
      case "ref":
        break;
      case "innerText":
      case "textContent":
        break;
      default:
        if (!Os.hasOwnProperty(n))
          e: {
            if (n[0] === "o" && n[1] === "n" && (c = n.endsWith("Capture"), t = n.slice(2, c ? n.length - 7 : void 0), u = e[It] || null, u = u != null ? u[n] : null, typeof u == "function" && e.removeEventListener(t, u, c), typeof l == "function")) {
              typeof u != "function" && u !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(t, l, c);
              break e;
            }
            n in e ? e[n] = l : l === !0 ? e.setAttribute(n, "") : ta(e, n, l);
          }
    }
  }
  function Vt(e, t, n) {
    switch (t) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "img":
        Ie("error", e), Ie("load", e);
        var l = !1, c = !1, u;
        for (u in n)
          if (n.hasOwnProperty(u)) {
            var g = n[u];
            if (g != null)
              switch (u) {
                case "src":
                  l = !0;
                  break;
                case "srcSet":
                  c = !0;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(o(137, t));
                default:
                  We(e, t, u, g, n, null);
              }
          }
        c && We(e, t, "srcSet", n.srcSet, n, null), l && We(e, t, "src", n.src, n, null);
        return;
      case "input":
        Ie("invalid", e);
        var j = u = g = c = null, G = null, ne = null;
        for (l in n)
          if (n.hasOwnProperty(l)) {
            var re = n[l];
            if (re != null)
              switch (l) {
                case "name":
                  c = re;
                  break;
                case "type":
                  g = re;
                  break;
                case "checked":
                  G = re;
                  break;
                case "defaultChecked":
                  ne = re;
                  break;
                case "value":
                  u = re;
                  break;
                case "defaultValue":
                  j = re;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (re != null)
                    throw Error(o(137, t));
                  break;
                default:
                  We(e, t, l, re, n, null);
              }
          }
        Jt(
          e,
          u,
          j,
          G,
          ne,
          g,
          c,
          !1
        );
        return;
      case "select":
        Ie("invalid", e), l = g = u = null;
        for (c in n)
          if (n.hasOwnProperty(c) && (j = n[c], j != null))
            switch (c) {
              case "value":
                u = j;
                break;
              case "defaultValue":
                g = j;
                break;
              case "multiple":
                l = j;
              default:
                We(e, t, c, j, n, null);
            }
        t = u, n = g, e.multiple = !!l, t != null ? na(e, !!l, t, !1) : n != null && na(e, !!l, n, !0);
        return;
      case "textarea":
        Ie("invalid", e), u = c = l = null;
        for (g in n)
          if (n.hasOwnProperty(g) && (j = n[g], j != null))
            switch (g) {
              case "value":
                l = j;
                break;
              case "defaultValue":
                c = j;
                break;
              case "children":
                u = j;
                break;
              case "dangerouslySetInnerHTML":
                if (j != null) throw Error(o(91));
                break;
              default:
                We(e, t, g, j, n, null);
            }
        Is(e, l, c, u);
        return;
      case "option":
        for (G in n)
          n.hasOwnProperty(G) && (l = n[G], l != null) && (G === "selected" ? e.selected = l && typeof l != "function" && typeof l != "symbol" : We(e, t, G, l, n, null));
        return;
      case "dialog":
        Ie("beforetoggle", e), Ie("toggle", e), Ie("cancel", e), Ie("close", e);
        break;
      case "iframe":
      case "object":
        Ie("load", e);
        break;
      case "video":
      case "audio":
        for (l = 0; l < yi.length; l++)
          Ie(yi[l], e);
        break;
      case "image":
        Ie("error", e), Ie("load", e);
        break;
      case "details":
        Ie("toggle", e);
        break;
      case "embed":
      case "source":
      case "link":
        Ie("error", e), Ie("load", e);
      case "area":
      case "base":
      case "br":
      case "col":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "track":
      case "wbr":
      case "menuitem":
        for (ne in n)
          if (n.hasOwnProperty(ne) && (l = n[ne], l != null))
            switch (ne) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(o(137, t));
              default:
                We(e, t, ne, l, n, null);
            }
        return;
      default:
        if (Kl(t)) {
          for (re in n)
            n.hasOwnProperty(re) && (l = n[re], l !== void 0 && au(
              e,
              t,
              re,
              l,
              n,
              void 0
            ));
          return;
        }
    }
    for (j in n)
      n.hasOwnProperty(j) && (l = n[j], l != null && We(e, t, j, l, n, null));
  }
  function jb(e, t, n, l) {
    switch (t) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "input":
        var c = null, u = null, g = null, j = null, G = null, ne = null, re = null;
        for (ie in n) {
          var de = n[ie];
          if (n.hasOwnProperty(ie) && de != null)
            switch (ie) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                G = de;
              default:
                l.hasOwnProperty(ie) || We(e, t, ie, null, l, de);
            }
        }
        for (var ae in l) {
          var ie = l[ae];
          if (de = n[ae], l.hasOwnProperty(ae) && (ie != null || de != null))
            switch (ae) {
              case "type":
                u = ie;
                break;
              case "name":
                c = ie;
                break;
              case "checked":
                ne = ie;
                break;
              case "defaultChecked":
                re = ie;
                break;
              case "value":
                g = ie;
                break;
              case "defaultValue":
                j = ie;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (ie != null)
                  throw Error(o(137, t));
                break;
              default:
                ie !== de && We(
                  e,
                  t,
                  ae,
                  ie,
                  l,
                  de
                );
            }
        }
        Vl(
          e,
          g,
          j,
          G,
          ne,
          re,
          u,
          c
        );
        return;
      case "select":
        ie = g = j = ae = null;
        for (u in n)
          if (G = n[u], n.hasOwnProperty(u) && G != null)
            switch (u) {
              case "value":
                break;
              case "multiple":
                ie = G;
              default:
                l.hasOwnProperty(u) || We(
                  e,
                  t,
                  u,
                  null,
                  l,
                  G
                );
            }
        for (c in l)
          if (u = l[c], G = n[c], l.hasOwnProperty(c) && (u != null || G != null))
            switch (c) {
              case "value":
                ae = u;
                break;
              case "defaultValue":
                j = u;
                break;
              case "multiple":
                g = u;
              default:
                u !== G && We(
                  e,
                  t,
                  c,
                  u,
                  l,
                  G
                );
            }
        t = j, n = g, l = ie, ae != null ? na(e, !!n, ae, !1) : !!l != !!n && (t != null ? na(e, !!n, t, !0) : na(e, !!n, n ? [] : "", !1));
        return;
      case "textarea":
        ie = ae = null;
        for (j in n)
          if (c = n[j], n.hasOwnProperty(j) && c != null && !l.hasOwnProperty(j))
            switch (j) {
              case "value":
                break;
              case "children":
                break;
              default:
                We(e, t, j, null, l, c);
            }
        for (g in l)
          if (c = l[g], u = n[g], l.hasOwnProperty(g) && (c != null || u != null))
            switch (g) {
              case "value":
                ae = c;
                break;
              case "defaultValue":
                ie = c;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (c != null) throw Error(o(91));
                break;
              default:
                c !== u && We(e, t, g, c, l, u);
            }
        Bs(e, ae, ie);
        return;
      case "option":
        for (var be in n)
          ae = n[be], n.hasOwnProperty(be) && ae != null && !l.hasOwnProperty(be) && (be === "selected" ? e.selected = !1 : We(
            e,
            t,
            be,
            null,
            l,
            ae
          ));
        for (G in l)
          ae = l[G], ie = n[G], l.hasOwnProperty(G) && ae !== ie && (ae != null || ie != null) && (G === "selected" ? e.selected = ae && typeof ae != "function" && typeof ae != "symbol" : We(
            e,
            t,
            G,
            ae,
            l,
            ie
          ));
        return;
      case "img":
      case "link":
      case "area":
      case "base":
      case "br":
      case "col":
      case "embed":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "source":
      case "track":
      case "wbr":
      case "menuitem":
        for (var Ae in n)
          ae = n[Ae], n.hasOwnProperty(Ae) && ae != null && !l.hasOwnProperty(Ae) && We(e, t, Ae, null, l, ae);
        for (ne in l)
          if (ae = l[ne], ie = n[ne], l.hasOwnProperty(ne) && ae !== ie && (ae != null || ie != null))
            switch (ne) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (ae != null)
                  throw Error(o(137, t));
                break;
              default:
                We(
                  e,
                  t,
                  ne,
                  ae,
                  l,
                  ie
                );
            }
        return;
      default:
        if (Kl(t)) {
          for (var et in n)
            ae = n[et], n.hasOwnProperty(et) && ae !== void 0 && !l.hasOwnProperty(et) && au(
              e,
              t,
              et,
              void 0,
              l,
              ae
            );
          for (re in l)
            ae = l[re], ie = n[re], !l.hasOwnProperty(re) || ae === ie || ae === void 0 && ie === void 0 || au(
              e,
              t,
              re,
              ae,
              l,
              ie
            );
          return;
        }
    }
    for (var Q in n)
      ae = n[Q], n.hasOwnProperty(Q) && ae != null && !l.hasOwnProperty(Q) && We(e, t, Q, null, l, ae);
    for (de in l)
      ae = l[de], ie = n[de], !l.hasOwnProperty(de) || ae === ie || ae == null && ie == null || We(e, t, de, ae, l, ie);
  }
  function hh(e) {
    switch (e) {
      case "css":
      case "script":
      case "font":
      case "img":
      case "image":
      case "input":
      case "link":
        return !0;
      default:
        return !1;
    }
  }
  function Nb() {
    if (typeof performance.getEntriesByType == "function") {
      for (var e = 0, t = 0, n = performance.getEntriesByType("resource"), l = 0; l < n.length; l++) {
        var c = n[l], u = c.transferSize, g = c.initiatorType, j = c.duration;
        if (u && j && hh(g)) {
          for (g = 0, j = c.responseEnd, l += 1; l < n.length; l++) {
            var G = n[l], ne = G.startTime;
            if (ne > j) break;
            var re = G.transferSize, de = G.initiatorType;
            re && hh(de) && (G = G.responseEnd, g += re * (G < j ? 1 : (j - ne) / (G - ne)));
          }
          if (--l, t += 8 * (u + g) / (c.duration / 1e3), e++, 10 < e) break;
        }
      }
      if (0 < e) return t / e / 1e6;
    }
    return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
  }
  var lu = null, su = null;
  function Ir(e) {
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  function mh(e) {
    switch (e) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function gh(e, t) {
    if (e === 0)
      switch (t) {
        case "svg":
          return 1;
        case "math":
          return 2;
        default:
          return 0;
      }
    return e === 1 && t === "foreignObject" ? 0 : e;
  }
  function iu(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var ru = null;
  function Ab() {
    var e = window.event;
    return e && e.type === "popstate" ? e === ru ? !1 : (ru = e, !0) : (ru = null, !1);
  }
  var yh = typeof setTimeout == "function" ? setTimeout : void 0, Eb = typeof clearTimeout == "function" ? clearTimeout : void 0, bh = typeof Promise == "function" ? Promise : void 0, Tb = typeof queueMicrotask == "function" ? queueMicrotask : typeof bh < "u" ? function(e) {
    return bh.resolve(null).then(e).catch(_b);
  } : yh;
  function _b(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function Ka(e) {
    return e === "head";
  }
  function vh(e, t) {
    var n = t, l = 0;
    do {
      var c = n.nextSibling;
      if (e.removeChild(n), c && c.nodeType === 8)
        if (n = c.data, n === "/$" || n === "/&") {
          if (l === 0) {
            e.removeChild(c), xs(t);
            return;
          }
          l--;
        } else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&")
          l++;
        else if (n === "html")
          vi(e.ownerDocument.documentElement);
        else if (n === "head") {
          n = e.ownerDocument.head, vi(n);
          for (var u = n.firstChild; u; ) {
            var g = u.nextSibling, j = u.nodeName;
            u[he] || j === "SCRIPT" || j === "STYLE" || j === "LINK" && u.rel.toLowerCase() === "stylesheet" || n.removeChild(u), u = g;
          }
        } else
          n === "body" && vi(e.ownerDocument.body);
      n = c;
    } while (n);
    xs(t);
  }
  function kh(e, t) {
    var n = e;
    e = 0;
    do {
      var l = n.nextSibling;
      if (n.nodeType === 1 ? t ? (n._stashedDisplay = n.style.display, n.style.display = "none") : (n.style.display = n._stashedDisplay || "", n.getAttribute("style") === "" && n.removeAttribute("style")) : n.nodeType === 3 && (t ? (n._stashedText = n.nodeValue, n.nodeValue = "") : n.nodeValue = n._stashedText || ""), l && l.nodeType === 8)
        if (n = l.data, n === "/$") {
          if (e === 0) break;
          e--;
        } else
          n !== "$" && n !== "$?" && n !== "$~" && n !== "$!" || e++;
      n = l;
    } while (n);
  }
  function ou(e) {
    var t = e.firstChild;
    for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
      var n = t;
      switch (t = t.nextSibling, n.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          ou(n), Hn(n);
          continue;
        case "SCRIPT":
        case "STYLE":
          continue;
        case "LINK":
          if (n.rel.toLowerCase() === "stylesheet") continue;
      }
      e.removeChild(n);
    }
  }
  function Cb(e, t, n, l) {
    for (; e.nodeType === 1; ) {
      var c = n;
      if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
        if (!l && (e.nodeName !== "INPUT" || e.type !== "hidden"))
          break;
      } else if (l) {
        if (!e[he])
          switch (t) {
            case "meta":
              if (!e.hasAttribute("itemprop")) break;
              return e;
            case "link":
              if (u = e.getAttribute("rel"), u === "stylesheet" && e.hasAttribute("data-precedence"))
                break;
              if (u !== c.rel || e.getAttribute("href") !== (c.href == null || c.href === "" ? null : c.href) || e.getAttribute("crossorigin") !== (c.crossOrigin == null ? null : c.crossOrigin) || e.getAttribute("title") !== (c.title == null ? null : c.title))
                break;
              return e;
            case "style":
              if (e.hasAttribute("data-precedence")) break;
              return e;
            case "script":
              if (u = e.getAttribute("src"), (u !== (c.src == null ? null : c.src) || e.getAttribute("type") !== (c.type == null ? null : c.type) || e.getAttribute("crossorigin") !== (c.crossOrigin == null ? null : c.crossOrigin)) && u && e.hasAttribute("async") && !e.hasAttribute("itemprop"))
                break;
              return e;
            default:
              return e;
          }
      } else if (t === "input" && e.type === "hidden") {
        var u = c.name == null ? null : "" + c.name;
        if (c.type === "hidden" && e.getAttribute("name") === u)
          return e;
      } else return e;
      if (e = Cn(e.nextSibling), e === null) break;
    }
    return null;
  }
  function Db(e, t, n) {
    if (t === "") return null;
    for (; e.nodeType !== 3; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = Cn(e.nextSibling), e === null)) return null;
    return e;
  }
  function xh(e, t) {
    for (; e.nodeType !== 8; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = Cn(e.nextSibling), e === null)) return null;
    return e;
  }
  function cu(e) {
    return e.data === "$?" || e.data === "$~";
  }
  function uu(e) {
    return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
  }
  function Rb(e, t) {
    var n = e.ownerDocument;
    if (e.data === "$~") e._reactRetry = t;
    else if (e.data !== "$?" || n.readyState !== "loading")
      t();
    else {
      var l = function() {
        t(), n.removeEventListener("DOMContentLoaded", l);
      };
      n.addEventListener("DOMContentLoaded", l), e._reactRetry = l;
    }
  }
  function Cn(e) {
    for (; e != null; e = e.nextSibling) {
      var t = e.nodeType;
      if (t === 1 || t === 3) break;
      if (t === 8) {
        if (t = e.data, t === "$" || t === "$!" || t === "$?" || t === "$~" || t === "&" || t === "F!" || t === "F")
          break;
        if (t === "/$" || t === "/&") return null;
      }
    }
    return e;
  }
  var du = null;
  function Sh(e) {
    e = e.nextSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var n = e.data;
        if (n === "/$" || n === "/&") {
          if (t === 0)
            return Cn(e.nextSibling);
          t--;
        } else
          n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || t++;
      }
      e = e.nextSibling;
    }
    return null;
  }
  function wh(e) {
    e = e.previousSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var n = e.data;
        if (n === "$" || n === "$!" || n === "$?" || n === "$~" || n === "&") {
          if (t === 0) return e;
          t--;
        } else n !== "/$" && n !== "/&" || t++;
      }
      e = e.previousSibling;
    }
    return null;
  }
  function jh(e, t, n) {
    switch (t = Ir(n), e) {
      case "html":
        if (e = t.documentElement, !e) throw Error(o(452));
        return e;
      case "head":
        if (e = t.head, !e) throw Error(o(453));
        return e;
      case "body":
        if (e = t.body, !e) throw Error(o(454));
        return e;
      default:
        throw Error(o(451));
    }
  }
  function vi(e) {
    for (var t = e.attributes; t.length; )
      e.removeAttributeNode(t[0]);
    Hn(e);
  }
  var Dn = /* @__PURE__ */ new Map(), Nh = /* @__PURE__ */ new Set();
  function qr(e) {
    return typeof e.getRootNode == "function" ? e.getRootNode() : e.nodeType === 9 ? e : e.ownerDocument;
  }
  var ba = I.d;
  I.d = {
    f: Mb,
    r: Ob,
    D: Lb,
    C: zb,
    L: Ub,
    m: Bb,
    X: qb,
    S: Ib,
    M: Hb
  };
  function Mb() {
    var e = ba.f(), t = Dr();
    return e || t;
  }
  function Ob(e) {
    var t = Gn(e);
    t !== null && t.tag === 5 && t.type === "form" ? Gf(t) : ba.r(e);
  }
  var bs = typeof document > "u" ? null : document;
  function Ah(e, t, n) {
    var l = bs;
    if (l && typeof t == "string" && t) {
      var c = Ft(t);
      c = 'link[rel="' + e + '"][href="' + c + '"]', typeof n == "string" && (c += '[crossorigin="' + n + '"]'), Nh.has(c) || (Nh.add(c), e = { rel: e, crossOrigin: n, href: t }, l.querySelector(c) === null && (t = l.createElement("link"), Vt(t, "link", e), ht(t), l.head.appendChild(t)));
    }
  }
  function Lb(e) {
    ba.D(e), Ah("dns-prefetch", e, null);
  }
  function zb(e, t) {
    ba.C(e, t), Ah("preconnect", e, t);
  }
  function Ub(e, t, n) {
    ba.L(e, t, n);
    var l = bs;
    if (l && e && t) {
      var c = 'link[rel="preload"][as="' + Ft(t) + '"]';
      t === "image" && n && n.imageSrcSet ? (c += '[imagesrcset="' + Ft(
        n.imageSrcSet
      ) + '"]', typeof n.imageSizes == "string" && (c += '[imagesizes="' + Ft(
        n.imageSizes
      ) + '"]')) : c += '[href="' + Ft(e) + '"]';
      var u = c;
      switch (t) {
        case "style":
          u = vs(e);
          break;
        case "script":
          u = ks(e);
      }
      Dn.has(u) || (e = w(
        {
          rel: "preload",
          href: t === "image" && n && n.imageSrcSet ? void 0 : e,
          as: t
        },
        n
      ), Dn.set(u, e), l.querySelector(c) !== null || t === "style" && l.querySelector(ki(u)) || t === "script" && l.querySelector(xi(u)) || (t = l.createElement("link"), Vt(t, "link", e), ht(t), l.head.appendChild(t)));
    }
  }
  function Bb(e, t) {
    ba.m(e, t);
    var n = bs;
    if (n && e) {
      var l = t && typeof t.as == "string" ? t.as : "script", c = 'link[rel="modulepreload"][as="' + Ft(l) + '"][href="' + Ft(e) + '"]', u = c;
      switch (l) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          u = ks(e);
      }
      if (!Dn.has(u) && (e = w({ rel: "modulepreload", href: e }, t), Dn.set(u, e), n.querySelector(c) === null)) {
        switch (l) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (n.querySelector(xi(u)))
              return;
        }
        l = n.createElement("link"), Vt(l, "link", e), ht(l), n.head.appendChild(l);
      }
    }
  }
  function Ib(e, t, n) {
    ba.S(e, t, n);
    var l = bs;
    if (l && e) {
      var c = Aa(l).hoistableStyles, u = vs(e);
      t = t || "default";
      var g = c.get(u);
      if (!g) {
        var j = { loading: 0, preload: null };
        if (g = l.querySelector(
          ki(u)
        ))
          j.loading = 5;
        else {
          e = w(
            { rel: "stylesheet", href: e, "data-precedence": t },
            n
          ), (n = Dn.get(u)) && fu(e, n);
          var G = g = l.createElement("link");
          ht(G), Vt(G, "link", e), G._p = new Promise(function(ne, re) {
            G.onload = ne, G.onerror = re;
          }), G.addEventListener("load", function() {
            j.loading |= 1;
          }), G.addEventListener("error", function() {
            j.loading |= 2;
          }), j.loading |= 4, Hr(g, t, l);
        }
        g = {
          type: "stylesheet",
          instance: g,
          count: 1,
          state: j
        }, c.set(u, g);
      }
    }
  }
  function qb(e, t) {
    ba.X(e, t);
    var n = bs;
    if (n && e) {
      var l = Aa(n).hoistableScripts, c = ks(e), u = l.get(c);
      u || (u = n.querySelector(xi(c)), u || (e = w({ src: e, async: !0 }, t), (t = Dn.get(c)) && pu(e, t), u = n.createElement("script"), ht(u), Vt(u, "link", e), n.head.appendChild(u)), u = {
        type: "script",
        instance: u,
        count: 1,
        state: null
      }, l.set(c, u));
    }
  }
  function Hb(e, t) {
    ba.M(e, t);
    var n = bs;
    if (n && e) {
      var l = Aa(n).hoistableScripts, c = ks(e), u = l.get(c);
      u || (u = n.querySelector(xi(c)), u || (e = w({ src: e, async: !0, type: "module" }, t), (t = Dn.get(c)) && pu(e, t), u = n.createElement("script"), ht(u), Vt(u, "link", e), n.head.appendChild(u)), u = {
        type: "script",
        instance: u,
        count: 1,
        state: null
      }, l.set(c, u));
    }
  }
  function Eh(e, t, n, l) {
    var c = (c = pe.current) ? qr(c) : null;
    if (!c) throw Error(o(446));
    switch (e) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof n.precedence == "string" && typeof n.href == "string" ? (t = vs(n.href), n = Aa(
          c
        ).hoistableStyles, l = n.get(t), l || (l = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, n.set(t, l)), l) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (n.rel === "stylesheet" && typeof n.href == "string" && typeof n.precedence == "string") {
          e = vs(n.href);
          var u = Aa(
            c
          ).hoistableStyles, g = u.get(e);
          if (g || (c = c.ownerDocument || c, g = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, u.set(e, g), (u = c.querySelector(
            ki(e)
          )) && !u._p && (g.instance = u, g.state.loading = 5), Dn.has(e) || (n = {
            rel: "preload",
            as: "style",
            href: n.href,
            crossOrigin: n.crossOrigin,
            integrity: n.integrity,
            media: n.media,
            hrefLang: n.hrefLang,
            referrerPolicy: n.referrerPolicy
          }, Dn.set(e, n), u || Gb(
            c,
            e,
            n,
            g.state
          ))), t && l === null)
            throw Error(o(528, ""));
          return g;
        }
        if (t && l !== null)
          throw Error(o(529, ""));
        return null;
      case "script":
        return t = n.async, n = n.src, typeof n == "string" && t && typeof t != "function" && typeof t != "symbol" ? (t = ks(n), n = Aa(
          c
        ).hoistableScripts, l = n.get(t), l || (l = {
          type: "script",
          instance: null,
          count: 0,
          state: null
        }, n.set(t, l)), l) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(o(444, e));
    }
  }
  function vs(e) {
    return 'href="' + Ft(e) + '"';
  }
  function ki(e) {
    return 'link[rel="stylesheet"][' + e + "]";
  }
  function Th(e) {
    return w({}, e, {
      "data-precedence": e.precedence,
      precedence: null
    });
  }
  function Gb(e, t, n, l) {
    e.querySelector('link[rel="preload"][as="style"][' + t + "]") ? l.loading = 1 : (t = e.createElement("link"), l.preload = t, t.addEventListener("load", function() {
      return l.loading |= 1;
    }), t.addEventListener("error", function() {
      return l.loading |= 2;
    }), Vt(t, "link", n), ht(t), e.head.appendChild(t));
  }
  function ks(e) {
    return '[src="' + Ft(e) + '"]';
  }
  function xi(e) {
    return "script[async]" + e;
  }
  function _h(e, t, n) {
    if (t.count++, t.instance === null)
      switch (t.type) {
        case "style":
          var l = e.querySelector(
            'style[data-href~="' + Ft(n.href) + '"]'
          );
          if (l)
            return t.instance = l, ht(l), l;
          var c = w({}, n, {
            "data-href": n.href,
            "data-precedence": n.precedence,
            href: null,
            precedence: null
          });
          return l = (e.ownerDocument || e).createElement(
            "style"
          ), ht(l), Vt(l, "style", c), Hr(l, n.precedence, e), t.instance = l;
        case "stylesheet":
          c = vs(n.href);
          var u = e.querySelector(
            ki(c)
          );
          if (u)
            return t.state.loading |= 4, t.instance = u, ht(u), u;
          l = Th(n), (c = Dn.get(c)) && fu(l, c), u = (e.ownerDocument || e).createElement("link"), ht(u);
          var g = u;
          return g._p = new Promise(function(j, G) {
            g.onload = j, g.onerror = G;
          }), Vt(u, "link", l), t.state.loading |= 4, Hr(u, n.precedence, e), t.instance = u;
        case "script":
          return u = ks(n.src), (c = e.querySelector(
            xi(u)
          )) ? (t.instance = c, ht(c), c) : (l = n, (c = Dn.get(u)) && (l = w({}, n), pu(l, c)), e = e.ownerDocument || e, c = e.createElement("script"), ht(c), Vt(c, "link", l), e.head.appendChild(c), t.instance = c);
        case "void":
          return null;
        default:
          throw Error(o(443, t.type));
      }
    else
      t.type === "stylesheet" && (t.state.loading & 4) === 0 && (l = t.instance, t.state.loading |= 4, Hr(l, n.precedence, e));
    return t.instance;
  }
  function Hr(e, t, n) {
    for (var l = n.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), c = l.length ? l[l.length - 1] : null, u = c, g = 0; g < l.length; g++) {
      var j = l[g];
      if (j.dataset.precedence === t) u = j;
      else if (u !== c) break;
    }
    u ? u.parentNode.insertBefore(e, u.nextSibling) : (t = n.nodeType === 9 ? n.head : n, t.insertBefore(e, t.firstChild));
  }
  function fu(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.title == null && (e.title = t.title);
  }
  function pu(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.integrity == null && (e.integrity = t.integrity);
  }
  var Gr = null;
  function Ch(e, t, n) {
    if (Gr === null) {
      var l = /* @__PURE__ */ new Map(), c = Gr = /* @__PURE__ */ new Map();
      c.set(n, l);
    } else
      c = Gr, l = c.get(n), l || (l = /* @__PURE__ */ new Map(), c.set(n, l));
    if (l.has(e)) return l;
    for (l.set(e, null), n = n.getElementsByTagName(e), c = 0; c < n.length; c++) {
      var u = n[c];
      if (!(u[he] || u[wt] || e === "link" && u.getAttribute("rel") === "stylesheet") && u.namespaceURI !== "http://www.w3.org/2000/svg") {
        var g = u.getAttribute(t) || "";
        g = e + g;
        var j = l.get(g);
        j ? j.push(u) : l.set(g, [u]);
      }
    }
    return l;
  }
  function Dh(e, t, n) {
    e = e.ownerDocument || e, e.head.insertBefore(
      n,
      t === "title" ? e.querySelector("head > title") : null
    );
  }
  function Vb(e, t, n) {
    if (n === 1 || t.itemProp != null) return !1;
    switch (e) {
      case "meta":
      case "title":
        return !0;
      case "style":
        if (typeof t.precedence != "string" || typeof t.href != "string" || t.href === "")
          break;
        return !0;
      case "link":
        if (typeof t.rel != "string" || typeof t.href != "string" || t.href === "" || t.onLoad || t.onError)
          break;
        return t.rel === "stylesheet" ? (e = t.disabled, typeof t.precedence == "string" && e == null) : !0;
      case "script":
        if (t.async && typeof t.async != "function" && typeof t.async != "symbol" && !t.onLoad && !t.onError && t.src && typeof t.src == "string")
          return !0;
    }
    return !1;
  }
  function Rh(e) {
    return !(e.type === "stylesheet" && (e.state.loading & 3) === 0);
  }
  function Yb(e, t, n, l) {
    if (n.type === "stylesheet" && (typeof l.media != "string" || matchMedia(l.media).matches !== !1) && (n.state.loading & 4) === 0) {
      if (n.instance === null) {
        var c = vs(l.href), u = t.querySelector(
          ki(c)
        );
        if (u) {
          t = u._p, t !== null && typeof t == "object" && typeof t.then == "function" && (e.count++, e = Vr.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = u, ht(u);
          return;
        }
        u = t.ownerDocument || t, l = Th(l), (c = Dn.get(c)) && fu(l, c), u = u.createElement("link"), ht(u);
        var g = u;
        g._p = new Promise(function(j, G) {
          g.onload = j, g.onerror = G;
        }), Vt(u, "link", l), n.instance = u;
      }
      e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(n, t), (t = n.state.preload) && (n.state.loading & 3) === 0 && (e.count++, n = Vr.bind(e), t.addEventListener("load", n), t.addEventListener("error", n));
    }
  }
  var hu = 0;
  function Kb(e, t) {
    return e.stylesheets && e.count === 0 && Kr(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(n) {
      var l = setTimeout(function() {
        if (e.stylesheets && Kr(e, e.stylesheets), e.unsuspend) {
          var u = e.unsuspend;
          e.unsuspend = null, u();
        }
      }, 6e4 + t);
      0 < e.imgBytes && hu === 0 && (hu = 62500 * Nb());
      var c = setTimeout(
        function() {
          if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && Kr(e, e.stylesheets), e.unsuspend)) {
            var u = e.unsuspend;
            e.unsuspend = null, u();
          }
        },
        (e.imgBytes > hu ? 50 : 800) + t
      );
      return e.unsuspend = n, function() {
        e.unsuspend = null, clearTimeout(l), clearTimeout(c);
      };
    } : null;
  }
  function Vr() {
    if (this.count--, this.count === 0 && (this.imgCount === 0 || !this.waitingForImages)) {
      if (this.stylesheets) Kr(this, this.stylesheets);
      else if (this.unsuspend) {
        var e = this.unsuspend;
        this.unsuspend = null, e();
      }
    }
  }
  var Yr = null;
  function Kr(e, t) {
    e.stylesheets = null, e.unsuspend !== null && (e.count++, Yr = /* @__PURE__ */ new Map(), t.forEach($b, e), Yr = null, Vr.call(e));
  }
  function $b(e, t) {
    if (!(t.state.loading & 4)) {
      var n = Yr.get(e);
      if (n) var l = n.get(null);
      else {
        n = /* @__PURE__ */ new Map(), Yr.set(e, n);
        for (var c = e.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), u = 0; u < c.length; u++) {
          var g = c[u];
          (g.nodeName === "LINK" || g.getAttribute("media") !== "not all") && (n.set(g.dataset.precedence, g), l = g);
        }
        l && n.set(null, l);
      }
      c = t.instance, g = c.getAttribute("data-precedence"), u = n.get(g) || l, u === l && n.set(null, c), n.set(g, c), this.count++, l = Vr.bind(this), c.addEventListener("load", l), c.addEventListener("error", l), u ? u.parentNode.insertBefore(c, u.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(c, e.firstChild)), t.state.loading |= 4;
    }
  }
  var Si = {
    $$typeof: E,
    Provider: null,
    Consumer: null,
    _currentValue: M,
    _currentValue2: M,
    _threadCount: 0
  };
  function Xb(e, t, n, l, c, u, g, j, G) {
    this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = cl(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = cl(0), this.hiddenUpdates = cl(null), this.identifierPrefix = l, this.onUncaughtError = c, this.onCaughtError = u, this.onRecoverableError = g, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = G, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function Mh(e, t, n, l, c, u, g, j, G, ne, re, de) {
    return e = new Xb(
      e,
      t,
      n,
      g,
      G,
      ne,
      re,
      de,
      j
    ), t = 1, u === !0 && (t |= 24), u = pn(3, null, null, t), e.current = u, u.stateNode = e, t = Xo(), t.refCount++, e.pooledCache = t, t.refCount++, u.memoizedState = {
      element: l,
      isDehydrated: n,
      cache: t
    }, Fo(u), e;
  }
  function Oh(e) {
    return e ? (e = Fl, e) : Fl;
  }
  function Lh(e, t, n, l, c, u) {
    c = Oh(c), l.context === null ? l.context = c : l.pendingContext = c, l = Oa(t), l.payload = { element: n }, u = u === void 0 ? null : u, u !== null && (l.callback = u), n = La(e, l, t), n !== null && (on(n, e, t), ei(n, e, t));
  }
  function zh(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var n = e.retryLane;
      e.retryLane = n !== 0 && n < t ? n : t;
    }
  }
  function mu(e, t) {
    zh(e, t), (e = e.alternate) && zh(e, t);
  }
  function Uh(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = bl(e, 67108864);
      t !== null && on(t, e, 67108864), mu(e, 67108864);
    }
  }
  function Bh(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = bn();
      t = Il(t);
      var n = bl(e, t);
      n !== null && on(n, e, t), mu(e, t);
    }
  }
  var $r = !0;
  function Zb(e, t, n, l) {
    var c = q.T;
    q.T = null;
    var u = I.p;
    try {
      I.p = 2, gu(e, t, n, l);
    } finally {
      I.p = u, q.T = c;
    }
  }
  function Qb(e, t, n, l) {
    var c = q.T;
    q.T = null;
    var u = I.p;
    try {
      I.p = 8, gu(e, t, n, l);
    } finally {
      I.p = u, q.T = c;
    }
  }
  function gu(e, t, n, l) {
    if ($r) {
      var c = yu(l);
      if (c === null)
        nu(
          e,
          t,
          l,
          Xr,
          n
        ), qh(e, l);
      else if (Fb(
        c,
        e,
        t,
        n,
        l
      ))
        l.stopPropagation();
      else if (qh(e, l), t & 4 && -1 < Pb.indexOf(e)) {
        for (; c !== null; ) {
          var u = Gn(c);
          if (u !== null)
            switch (u.tag) {
              case 3:
                if (u = u.stateNode, u.current.memoizedState.isDehydrated) {
                  var g = Ct(u.pendingLanes);
                  if (g !== 0) {
                    var j = u;
                    for (j.pendingLanes |= 2, j.entangledLanes |= 2; g; ) {
                      var G = 1 << 31 - ot(g);
                      j.entanglements[1] |= G, g &= ~G;
                    }
                    Xn(u), (Xe & 6) === 0 && (_r = kt() + 500, gi(0));
                  }
                }
                break;
              case 31:
              case 13:
                j = bl(u, 2), j !== null && on(j, u, 2), Dr(), mu(u, 2);
            }
          if (u = yu(l), u === null && nu(
            e,
            t,
            l,
            Xr,
            n
          ), u === c) break;
          c = u;
        }
        c !== null && l.stopPropagation();
      } else
        nu(
          e,
          t,
          l,
          null,
          n
        );
    }
  }
  function yu(e) {
    return e = ce(e), bu(e);
  }
  var Xr = null;
  function bu(e) {
    if (Xr = null, e = Na(e), e !== null) {
      var t = f(e);
      if (t === null) e = null;
      else {
        var n = t.tag;
        if (n === 13) {
          if (e = h(t), e !== null) return e;
          e = null;
        } else if (n === 31) {
          if (e = y(t), e !== null) return e;
          e = null;
        } else if (n === 3) {
          if (t.stateNode.current.memoizedState.isDehydrated)
            return t.tag === 3 ? t.stateNode.containerInfo : null;
          e = null;
        } else t !== e && (e = null);
      }
    }
    return Xr = e, null;
  }
  function Ih(e) {
    switch (e) {
      case "beforetoggle":
      case "cancel":
      case "click":
      case "close":
      case "contextmenu":
      case "copy":
      case "cut":
      case "auxclick":
      case "dblclick":
      case "dragend":
      case "dragstart":
      case "drop":
      case "focusin":
      case "focusout":
      case "input":
      case "invalid":
      case "keydown":
      case "keypress":
      case "keyup":
      case "mousedown":
      case "mouseup":
      case "paste":
      case "pause":
      case "play":
      case "pointercancel":
      case "pointerdown":
      case "pointerup":
      case "ratechange":
      case "reset":
      case "resize":
      case "seeked":
      case "submit":
      case "toggle":
      case "touchcancel":
      case "touchend":
      case "touchstart":
      case "volumechange":
      case "change":
      case "selectionchange":
      case "textInput":
      case "compositionstart":
      case "compositionend":
      case "compositionupdate":
      case "beforeblur":
      case "afterblur":
      case "beforeinput":
      case "blur":
      case "fullscreenchange":
      case "focus":
      case "hashchange":
      case "popstate":
      case "select":
      case "selectstart":
        return 2;
      case "drag":
      case "dragenter":
      case "dragexit":
      case "dragleave":
      case "dragover":
      case "mousemove":
      case "mouseout":
      case "mouseover":
      case "pointermove":
      case "pointerout":
      case "pointerover":
      case "scroll":
      case "touchmove":
      case "wheel":
      case "mouseenter":
      case "mouseleave":
      case "pointerenter":
      case "pointerleave":
        return 8;
      case "message":
        switch (Ul()) {
          case Bt:
            return 2;
          case Bl:
            return 8;
          case On:
          case Yt:
            return 32;
          case rl:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var vu = !1, $a = null, Xa = null, Za = null, wi = /* @__PURE__ */ new Map(), ji = /* @__PURE__ */ new Map(), Qa = [], Pb = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function qh(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        $a = null;
        break;
      case "dragenter":
      case "dragleave":
        Xa = null;
        break;
      case "mouseover":
      case "mouseout":
        Za = null;
        break;
      case "pointerover":
      case "pointerout":
        wi.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        ji.delete(t.pointerId);
    }
  }
  function Ni(e, t, n, l, c, u) {
    return e === null || e.nativeEvent !== u ? (e = {
      blockedOn: t,
      domEventName: n,
      eventSystemFlags: l,
      nativeEvent: u,
      targetContainers: [c]
    }, t !== null && (t = Gn(t), t !== null && Uh(t)), e) : (e.eventSystemFlags |= l, t = e.targetContainers, c !== null && t.indexOf(c) === -1 && t.push(c), e);
  }
  function Fb(e, t, n, l, c) {
    switch (t) {
      case "focusin":
        return $a = Ni(
          $a,
          e,
          t,
          n,
          l,
          c
        ), !0;
      case "dragenter":
        return Xa = Ni(
          Xa,
          e,
          t,
          n,
          l,
          c
        ), !0;
      case "mouseover":
        return Za = Ni(
          Za,
          e,
          t,
          n,
          l,
          c
        ), !0;
      case "pointerover":
        var u = c.pointerId;
        return wi.set(
          u,
          Ni(
            wi.get(u) || null,
            e,
            t,
            n,
            l,
            c
          )
        ), !0;
      case "gotpointercapture":
        return u = c.pointerId, ji.set(
          u,
          Ni(
            ji.get(u) || null,
            e,
            t,
            n,
            l,
            c
          )
        ), !0;
    }
    return !1;
  }
  function Hh(e) {
    var t = Na(e.target);
    if (t !== null) {
      var n = f(t);
      if (n !== null) {
        if (t = n.tag, t === 13) {
          if (t = h(n), t !== null) {
            e.blockedOn = t, ja(e.priority, function() {
              Bh(n);
            });
            return;
          }
        } else if (t === 31) {
          if (t = y(n), t !== null) {
            e.blockedOn = t, ja(e.priority, function() {
              Bh(n);
            });
            return;
          }
        } else if (t === 3 && n.stateNode.current.memoizedState.isDehydrated) {
          e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
          return;
        }
      }
    }
    e.blockedOn = null;
  }
  function Zr(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length; ) {
      var n = yu(e.nativeEvent);
      if (n === null) {
        n = e.nativeEvent;
        var l = new n.constructor(
          n.type,
          n
        );
        ee = l, n.target.dispatchEvent(l), ee = null;
      } else
        return t = Gn(n), t !== null && Uh(t), e.blockedOn = n, !1;
      t.shift();
    }
    return !0;
  }
  function Gh(e, t, n) {
    Zr(e) && n.delete(t);
  }
  function Jb() {
    vu = !1, $a !== null && Zr($a) && ($a = null), Xa !== null && Zr(Xa) && (Xa = null), Za !== null && Zr(Za) && (Za = null), wi.forEach(Gh), ji.forEach(Gh);
  }
  function Qr(e, t) {
    e.blockedOn === t && (e.blockedOn = null, vu || (vu = !0, a.unstable_scheduleCallback(
      a.unstable_NormalPriority,
      Jb
    )));
  }
  var Pr = null;
  function Vh(e) {
    Pr !== e && (Pr = e, a.unstable_scheduleCallback(
      a.unstable_NormalPriority,
      function() {
        Pr === e && (Pr = null);
        for (var t = 0; t < e.length; t += 3) {
          var n = e[t], l = e[t + 1], c = e[t + 2];
          if (typeof l != "function") {
            if (bu(l || n) === null)
              continue;
            break;
          }
          var u = Gn(n);
          u !== null && (e.splice(t, 3), t -= 3, yc(
            u,
            {
              pending: !0,
              data: c,
              method: n.method,
              action: l
            },
            l,
            c
          ));
        }
      }
    ));
  }
  function xs(e) {
    function t(G) {
      return Qr(G, e);
    }
    $a !== null && Qr($a, e), Xa !== null && Qr(Xa, e), Za !== null && Qr(Za, e), wi.forEach(t), ji.forEach(t);
    for (var n = 0; n < Qa.length; n++) {
      var l = Qa[n];
      l.blockedOn === e && (l.blockedOn = null);
    }
    for (; 0 < Qa.length && (n = Qa[0], n.blockedOn === null); )
      Hh(n), n.blockedOn === null && Qa.shift();
    if (n = (e.ownerDocument || e).$$reactFormReplay, n != null)
      for (l = 0; l < n.length; l += 3) {
        var c = n[l], u = n[l + 1], g = c[It] || null;
        if (typeof u == "function")
          g || Vh(n);
        else if (g) {
          var j = null;
          if (u && u.hasAttribute("formAction")) {
            if (c = u, g = u[It] || null)
              j = g.formAction;
            else if (bu(c) !== null) continue;
          } else j = g.action;
          typeof j == "function" ? n[l + 1] = j : (n.splice(l, 3), l -= 3), Vh(n);
        }
      }
  }
  function Yh() {
    function e(u) {
      u.canIntercept && u.info === "react-transition" && u.intercept({
        handler: function() {
          return new Promise(function(g) {
            return c = g;
          });
        },
        focusReset: "manual",
        scroll: "manual"
      });
    }
    function t() {
      c !== null && (c(), c = null), l || setTimeout(n, 20);
    }
    function n() {
      if (!l && !navigation.transition) {
        var u = navigation.currentEntry;
        u && u.url != null && navigation.navigate(u.url, {
          state: u.getState(),
          info: "react-transition",
          history: "replace"
        });
      }
    }
    if (typeof navigation == "object") {
      var l = !1, c = null;
      return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(n, 100), function() {
        l = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), c !== null && (c(), c = null);
      };
    }
  }
  function ku(e) {
    this._internalRoot = e;
  }
  Fr.prototype.render = ku.prototype.render = function(e) {
    var t = this._internalRoot;
    if (t === null) throw Error(o(409));
    var n = t.current, l = bn();
    Lh(n, l, e, t, null, null);
  }, Fr.prototype.unmount = ku.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      Lh(e.current, 2, null, e, null, null), Dr(), t[kn] = null;
    }
  };
  function Fr(e) {
    this._internalRoot = e;
  }
  Fr.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = Ms();
      e = { blockedOn: null, target: e, priority: t };
      for (var n = 0; n < Qa.length && t !== 0 && t < Qa[n].priority; n++) ;
      Qa.splice(n, 0, e), n === 0 && Hh(e);
    }
  };
  var Kh = i.version;
  if (Kh !== "19.2.9")
    throw Error(
      o(
        527,
        Kh,
        "19.2.9"
      )
    );
  I.findDOMNode = function(e) {
    var t = e._reactInternals;
    if (t === void 0)
      throw typeof e.render == "function" ? Error(o(188)) : (e = Object.keys(e).join(","), Error(o(268, e)));
    return e = m(t), e = e !== null ? k(e) : null, e = e === null ? null : e.stateNode, e;
  };
  var Wb = {
    bundleType: 0,
    version: "19.2.9",
    rendererPackageName: "react-dom",
    currentDispatcherRef: q,
    reconcilerVersion: "19.2.9"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var Jr = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Jr.isDisabled && Jr.supportsFiber)
      try {
        yt = Jr.inject(
          Wb
        ), rt = Jr;
      } catch {
      }
  }
  return Ei.createRoot = function(e, t) {
    if (!d(e)) throw Error(o(299));
    var n = !1, l = "", c = Jf, u = Wf, g = ep;
    return t != null && (t.unstable_strictMode === !0 && (n = !0), t.identifierPrefix !== void 0 && (l = t.identifierPrefix), t.onUncaughtError !== void 0 && (c = t.onUncaughtError), t.onCaughtError !== void 0 && (u = t.onCaughtError), t.onRecoverableError !== void 0 && (g = t.onRecoverableError)), t = Mh(
      e,
      1,
      !1,
      null,
      null,
      n,
      l,
      null,
      c,
      u,
      g,
      Yh
    ), e[kn] = t.current, tu(e), new ku(t);
  }, Ei.hydrateRoot = function(e, t, n) {
    if (!d(e)) throw Error(o(299));
    var l = !1, c = "", u = Jf, g = Wf, j = ep, G = null;
    return n != null && (n.unstable_strictMode === !0 && (l = !0), n.identifierPrefix !== void 0 && (c = n.identifierPrefix), n.onUncaughtError !== void 0 && (u = n.onUncaughtError), n.onCaughtError !== void 0 && (g = n.onCaughtError), n.onRecoverableError !== void 0 && (j = n.onRecoverableError), n.formState !== void 0 && (G = n.formState)), t = Mh(
      e,
      1,
      !0,
      t,
      n ?? null,
      l,
      c,
      G,
      u,
      g,
      j,
      Yh
    ), t.context = Oh(null), n = t.current, l = bn(), l = Il(l), c = Oa(l), c.callback = null, La(n, c, l), n = l, t.current.lanes = n, cn(t, n), Xn(t), e[kn] = t.current, tu(e), new Fr(t);
  }, Ei.version = "19.2.9", Ei;
}
var tm;
function cv() {
  if (tm) return Su.exports;
  tm = 1;
  function a() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (i) {
        console.error(i);
      }
  }
  return a(), Su.exports = ov(), Su.exports;
}
var uv = cv(), O = ld();
class Rn extends Error {
  status;
  code;
  plugin;
  constructor(i, r, o, d) {
    super(o), this.name = "ApiError", this.status = i, this.code = r, this.plugin = d;
  }
}
const dv = /* @__PURE__ */ new Set([
  "TOKEN_EXPIRED",
  "BRIDGE_SESSION_EXPIRED",
  "RPC_DENIED",
  "RPC_OWNER",
  "PAIRING_EXPIRED"
]);
function sd(a) {
  const i = a;
  if (!i || typeof i != "object") return !1;
  const r = typeof i.code == "string" ? i.code : "";
  return dv.has(r) ? !0 : i.status !== 401 && i.status !== 403 ? !1 : !r || r.startsWith("HTTP_") || r === "RPC_DENIED" || r === "RPC_OWNER";
}
const cg = "增强核心本地通信凭据已刷新或正在重新连接；你的官方 Kimi 账号登录未受影响。稍后重试即可。";
function fv(a) {
  const i = a.attached ?? (() => !0);
  let r = !1, o = !1, d = !1;
  async function f() {
    if (d || o) return;
    d = !0;
    let y;
    try {
      y = await a.watch();
    } catch (p) {
      if (!i() || o) return;
      a.onNote(a.describeError(p));
      try {
        const m = await a.read();
        i() && !o && m !== void 0 && a.onView(m);
      } catch {
        i() && !o && (a.onNote(null), a.onError(a.describeError(p)));
      }
      return;
    }
    if (!i() || o) {
      y !== void 0 && y.watching !== !1 && (r = !0, await h());
      return;
    }
    if (y?.view !== void 0 && a.onView(y.view), y?.watching === !1) {
      a.onNote(y.watchError || "实时同步暂未连接");
      return;
    }
    r = !0, a.onNote(null);
  }
  async function h() {
    if (r) {
      r = !1;
      try {
        await a.unwatch();
      } catch {
      }
    }
  }
  return {
    start: f,
    held: () => r,
    async dispose() {
      o = !0, await h();
    }
  };
}
function pv(a) {
  return a?.source === "hot-update" || a?.source === "external";
}
function hv(a) {
  const i = pv(a), r = a.activeDigest ? a.activeDigest.slice(0, 12) : "", o = i ? `热更包 v${a.activeVersion || "未知"}${r ? ` · ${r}` : ""}` : `核心内嵌版${r ? ` · ${r}` : ""}`;
  return {
    isHotUpdate: i,
    digestPrefix: r,
    label: o,
    showResetButton: i,
    resetButtonLabel: "重置回内嵌版"
  };
}
const mv = "/enhance/v1", gv = 2e4;
let Ll = null, zi = null, Cs = [], ws = "unpaired", js = null;
const Gu = /* @__PURE__ */ new Set();
let ug = { status: "unpaired", permissions: [], expiresAt: null, message: null };
function Mi() {
  ug = {
    status: ws,
    permissions: [...Cs],
    expiresAt: zi,
    message: js
  };
  for (const a of Gu) a();
}
function yv(a) {
  return Gu.add(a), () => Gu.delete(a);
}
function bv() {
  return ug;
}
function vv(a) {
  return Cs.includes(a);
}
function dg(a = null) {
  Oi = null, Ll = null, Cs = [], zi = null, ws = "unpaired", js = a, Mi();
}
function kv() {
  if (typeof window > "u") return null;
  const a = window.location.hash;
  if (!a.startsWith("#pair=")) return null;
  const i = a.slice(6), r = window.location.pathname + window.location.search;
  window.history.replaceState(null, "", r);
  try {
    const o = decodeURIComponent(i).trim();
    return o.length > 0 ? o : null;
  } catch {
    return null;
  }
}
async function xv(a) {
  const i = a.trim();
  if (!i) throw new Rn(400, "PAIRING_EMPTY", "请输入配对凭据");
  ws = "pairing", js = null, Mi();
  try {
    const r = await tt("/pair", {
      method: "POST",
      body: { pairingToken: i },
      anonymous: !0
    });
    if (!r.sessionToken) throw new Rn(500, "PAIRING_INVALID", "核心返回了空会话凭据");
    return Ll = r.sessionToken, Cs = Array.isArray(r.permissions) ? r.permissions : [], zi = r.expiresAt ?? null, ws = "paired", js = null, Mi(), r;
  } catch (r) {
    throw Ll = null, Cs = [], zi = null, ws = "unpaired", js = r instanceof Error ? r.message : "配对失败", Mi(), r;
  }
}
function Sv(a) {
  if (!a) return "";
  const i = new URLSearchParams();
  for (const [o, d] of Object.entries(a))
    d == null || d === "" || i.set(o, String(d));
  const r = i.toString();
  return r ? `?${r}` : "";
}
function nm(a) {
  return a instanceof DOMException && a.name === "AbortError" ? "请求超时。请确认本地核心仍在运行，然后重试。" : "无法连接本地核心服务。请确认增强程序已启动，并保持同一地址访问。";
}
async function wv(a) {
  let i = `HTTP_${a.status}`, r = a.statusText || "请求失败", o;
  try {
    const d = await a.json();
    if (d?.error?.code && (i = d.error.code), d?.error?.message && (r = d.error.message), d?.plugin && typeof d.plugin == "object" && (o = d.plugin), d?.error === null || d?.error === void 0) {
      const f = d;
      typeof f.code == "string" && (i = f.code), typeof f.message == "string" && (r = f.message);
    }
  } catch {
  }
  return new Rn(a.status, i, r, o);
}
let Oi = null;
function am(a, i = []) {
  Ll = null, Oi = a, zi = null, js = null, Cs = i, ws = a ? "paired" : "unpaired", Mi();
}
async function Sa(a, i = {}) {
  return tt(a, i);
}
async function tt(a, i = {}) {
  const { method: r = "GET", body: o, query: d, headers: f, anonymous: h = !1, signal: y } = i;
  if (!h && !Ll && !Oi)
    throw new Rn(401, "AUTH_REQUIRED", "尚未连接本地核心，请先完成配对");
  const p = new AbortController(), m = setTimeout(() => p.abort(), gv), k = () => p.abort();
  y?.addEventListener("abort", k, { once: !0 });
  try {
    const w = { Accept: "application/json", ...f };
    (o !== void 0 || r !== "GET") && (w["Content-Type"] = "application/json"), !h && Ll && (w.Authorization = `Bearer ${Ll}`);
    let S;
    try {
      S = await (Oi ?? fetch)(`${mv}${a}${Sv(d)}`, {
        method: r,
        headers: w,
        body: o === void 0 ? void 0 : JSON.stringify(o),
        signal: p.signal,
        credentials: "omit",
        cache: "no-store",
        referrerPolicy: "no-referrer"
      });
    } catch (A) {
      const B = A;
      if (B && typeof B == "object" && typeof B.code == "string" && B.code) {
        const X = typeof B.status == "number" ? B.status : 0, v = typeof B.message == "string" && B.message ? B.message : nm(A);
        throw new Rn(X, B.code, v);
      }
      throw new Rn(0, "NETWORK", nm(A));
    }
    if (!S.ok) {
      const A = await wv(S);
      throw A.status === 401 && !h && Oi === null && dg("会话已过期或未获授权，请重新配对。凭证只保存在当前页面内存中。"), A;
    }
    if (S.status === 204) return;
    const x = await S.text();
    if (!x) return;
    try {
      return JSON.parse(x);
    } catch {
      throw new Rn(502, "INVALID_RESPONSE", "核心返回了无法解析的响应。请检查版本是否匹配。");
    }
  } finally {
    clearTimeout(m), y?.removeEventListener("abort", k);
  }
}
function fg(a) {
  if (Array.isArray(a)) return { items: a, total: a.length };
  if (a && typeof a == "object") {
    const i = a;
    if (Array.isArray(i.items))
      return {
        items: i.items,
        total: typeof i.total == "number" ? i.total : i.items.length
      };
  }
  return { items: [], total: 0 };
}
function lm(a, i, r, o) {
  return tt("/plugins/install", { method: "POST", body: { root: a, packageDigest: i, capabilities: r, confirmPrivileged: o } });
}
function sm(a, i) {
  return tt(`/plugins/${encodeURIComponent(a)}/install-official`, {
    method: "POST",
    body: i ?? {}
  });
}
async function bo(a, i = {}) {
  return (await tt(`/desktop/actions/${encodeURIComponent(a)}`, {
    method: "POST",
    body: i
  })).value;
}
function im() {
  return bo("hostui.status");
}
function rm() {
  return bo("hostui.check");
}
function om() {
  return bo("hostui.apply");
}
function cm() {
  return bo("hostui.reset");
}
const um = {
  list: async () => fg(await tt("/plugins/dev-watch")),
  start: (a, i) => tt(`/plugins/${encodeURIComponent(a)}/dev-watch`, {
    method: "POST",
    body: { sourceDir: i }
  }),
  stop: (a) => tt(`/plugins/${encodeURIComponent(a)}/dev-watch`, {
    method: "DELETE"
  })
}, Ge = {
  pair: xv,
  installPlugin: lm,
  installOfficialPlugin: sm,
  hostUIStatus: im,
  checkHostUI: rm,
  applyHostUI: om,
  resetHostUI: cm,
  hostUI: {
    status: im,
    check: rm,
    apply: om,
    reset: cm
  },
  devWatch: um,
  pluginLegal: (a) => tt(`/plugins/${encodeURIComponent(a)}/legal`),
  auth: {
    snapshot: bv,
    subscribe: yv,
    clear: dg,
    hasPermission: vv
  },
  health: () => tt("/health"),
  settings: {
    get: () => tt("/settings"),
    put: (a) => tt("/settings", { method: "PUT", body: a })
  },
  plugins: {
    list: () => tt("/plugins"),
    get: (a) => tt(`/plugins/${encodeURIComponent(a)}`),
    enable: (a) => tt(`/plugins/${encodeURIComponent(a)}/enable`, { method: "POST", body: {} }),
    disable: (a) => tt(`/plugins/${encodeURIComponent(a)}/disable`, { method: "POST", body: {} }),
    uninstall: (a, i) => tt(`/plugins/${encodeURIComponent(a)}/uninstall`, {
      method: "POST",
      body: i?.deleteData ? { deleteData: !0 } : {}
    }),
    preview: (a) => tt("/plugins/preview", { method: "POST", body: { root: a } }),
    install: lm,
    restore: (a) => tt(`/plugins/${encodeURIComponent(a)}/restore`, { method: "POST", body: {} }),
    forceEnable: (a) => tt(`/plugins/${encodeURIComponent(a)}/force-enable`, { method: "POST", body: {} }),
    updates: () => tt("/plugins/updates"),
    checkUpdates: () => tt("/plugins/updates/check", { method: "POST", body: {} }),
    update: (a, i) => tt(`/plugins/${encodeURIComponent(a)}/update`, { method: "POST", body: i ?? {} }),
    installOfficial: sm,
    devWatch: um,
    activity: async (a, i = 0) => fg(await tt(`/plugins/${encodeURIComponent(a)}/activity`, { query: { before: i, limit: 50 } })),
    /** The standalone KCT handover. It is a core route because the adapter plugin
     * is disabled at the moment the page needs it. */
    kctMigration: () => tt("/kct/migration"),
    confirmKctMigration: () => tt("/kct/migration/confirm", { method: "POST", body: {} }),
    /** The standalone Monitor handover, routed through the core while the plugin is blocked. */
    monitorMigration: () => tt("/plugins/monitor/migration"),
    confirmMonitorMigration: () => tt("/plugins/monitor/migration/confirm", { method: "POST", body: {} })
  }
};
function dm(a) {
  return a === "light" || a === "dark" ? a : "system";
}
function jv(a) {
  const i = a?.trim();
  return i ? i.endsWith("/") ? i.slice(0, -1) : i : null;
}
function Nv(a, i) {
  const r = jv(i);
  return r ? a.replace(/url\((['"]?)\/(?!\/)/g, (o, d) => `url(${d}${r}/`) : a;
}
function Vu(a) {
  const i = a ?? {};
  return { planner: i.planner === !0, multiSession: i.multiSession === !0 };
}
async function fm(a) {
  return Vu(await a.request("features.get"));
}
async function Av(a, i) {
  const r = Vu(i);
  return Vu(await a.request("features.set", { planner: r.planner, multiSession: r.multiSession }));
}
function Ev(a, i) {
  if (!i || a[0] === i) return a;
  const r = a[0];
  return [i, ...a.slice(1).map((o) => o === i ? r : o).filter((o) => !!o)];
}
const Tv = { host: null }, _v = O.createContext(Tv);
function Cv(a) {
  return new Promise((i) => setTimeout(i, a));
}
function Dv(a, i = 1500) {
  const r = /* @__PURE__ */ new Map();
  let o = -1, d = !1, f = !1, h = !1, y = 0, p = null, m;
  function k() {
    y += 1, f = !1, p = null, m?.abort(), m = void 0, S?.();
  }
  let w = !1, S = null, x = null, A = 0;
  const B = 1e4;
  function X(T) {
    const U = T instanceof Error ? T.message : String(T);
    for (const N of [...r.get("native:error") ?? []])
      try {
        N(U);
      } catch {
      }
  }
  function v() {
    return [...r.keys()].filter((T) => T !== "native:error" && (r.get(T)?.size ?? 0) > 0);
  }
  async function b(T) {
    f = !0;
    try {
      for (; !w && T === y; ) {
        const U = v();
        if (!U.length) break;
        p = new Set(U);
        const N = !d && o < 0, C = Date.now();
        try {
          m = new AbortController();
          const z = await a.request("events.poll", {
            after: o,
            scopes: U,
            waitMs: N ? 0 : 8e3
          }, { signal: m.signal });
          if (w || T !== y) return;
          A = 0, d = !0, o = z.next, z.reset && z.events.length && (o = z.events[z.events.length - 1].sequence);
          for (const $ of z.events)
            for (const F of [...r.get($.scope) ?? []])
              try {
                F($.value);
              } catch {
              }
          !N && !z.events.length && Date.now() - C < 50 && await Cv(50);
        } catch (z) {
          if (w || T !== y) return;
          X(z);
          const $ = Math.min(B, i * 2 ** Math.min(A, 4));
          A += 1, await new Promise((F) => {
            const D = () => {
              x !== null && (clearTimeout(x), x = null), S === D && (S = null), F();
            };
            S = D, x = setTimeout(D, $);
          });
        }
      }
    } finally {
      T === y && (f = !1, p = null);
    }
  }
  function E() {
    h || w || (h = !0, queueMicrotask(() => {
      if (h = !1, w) return;
      const T = v();
      if (T.length) {
        if (!f) {
          b(++y);
          return;
        }
        p && T.some((U) => !p.has(U)) && (k(), b(++y));
      }
    }));
  }
  return {
    subscribe(T, U) {
      let N = r.get(T);
      return N || (N = /* @__PURE__ */ new Set(), r.set(T, N)), N.add(U), T !== "native:error" && E(), () => {
        const C = r.get(T);
        C?.delete(U), C?.size === 0 && r.delete(T), f && !v().length && k();
      };
    },
    close() {
      w || (w = !0, k(), r.clear());
    }
  };
}
function VS(a, i, r) {
  const o = r ?? Dv(a);
  let d = !1;
  return {
    onActiveSession: i.onActiveSession,
    onAddSession: i.onAddSession,
    localFilePath: i.localFilePath,
    request: a.request,
    subscribe: (h, y) => o.subscribe(h, y),
    activeSession: i.activeSession,
    openSession: async (h) => {
      await a.request("host.openSession", { id: h });
    },
    openBrowser: async (h, y = "plan") => {
      await a.request("host.openBrowser", { url: h, mode: y });
    },
    browserBounds: async (h) => {
      await a.request("host.browserBounds", h);
    },
    extractBrowser: async (h = "plan") => a.request("host.extractBrowser", { mode: h }),
    ensureWidth: async (h) => {
      await a.request("window.ensureWidth", { width: h });
    },
    openSettings: async (h) => {
      await a.request("window.openSettings", h ? { tab: h } : {});
    },
    pickSession: i.pickSession ?? (async (h) => a.request("host.pickSession", { exclude: h })),
    close: () => {
      d || (d = !0, r || o.close(), i.close());
    }
  };
}
function Eu(a) {
  let i = "";
  for (let r = 0; r < a.length; r += 32768)
    i += String.fromCharCode(...a.subarray(r, r + 32768));
  return btoa(i);
}
function Rv(a) {
  return a.request("accounts.resetVault", { confirm: !0 });
}
function Mv(a) {
  return async (i, r) => {
    let o = "";
    if (typeof r.body == "string") o = Eu(new TextEncoder().encode(r.body));
    else if (r.body instanceof ArrayBuffer) o = Eu(new Uint8Array(r.body));
    else if (ArrayBuffer.isView(r.body)) o = Eu(new Uint8Array(r.body.buffer, r.body.byteOffset, r.body.byteLength));
    else if (r.body) throw new Error("当前宿主桥只支持文本或二进制请求体");
    const d = {};
    new Headers(r.headers).forEach((k, w) => {
      d[w] = k;
    });
    const f = r.signal;
    let h = null, y;
    try {
      y = await new Promise((k, w) => {
        if (f?.aborted) {
          w(new DOMException("请求已取消", "AbortError"));
          return;
        }
        a.request("core.fetch", { path: i, method: r.method ?? "GET", headers: d, bodyBase64: o }).then(k, w), f && (h = () => w(new DOMException("请求已取消", "AbortError")), f.addEventListener("abort", h, { once: !0 }));
      });
    } finally {
      h && f && f.removeEventListener("abort", h);
    }
    const p = y.bodyBase64 ? Uint8Array.from(atob(y.bodyBase64), (k) => k.charCodeAt(0)) : new Uint8Array(), m = y.status === 204 || y.status === 205 || y.status === 304;
    return new Response(m || p.length === 0 ? null : p, { status: y.status, headers: y.headers });
  };
}
const pg = O.createContext(null);
function Ov({ children: a }) {
  const [i, r] = O.useState("booting"), [o, d] = O.useState(Ge.auth.snapshot()), [f, h] = O.useState(null), [y, p] = O.useState(null), [m, k] = O.useState(null), [w, S] = O.useState(0), x = O.useRef(!1);
  O.useEffect(() => Ge.auth.subscribe(() => {
    const b = Ge.auth.snapshot();
    d(b), b.status === "paired" ? r("paired") : b.status === "pairing" ? r("pairing") : r("unpaired");
  }), []);
  const A = O.useCallback(async (v) => {
    k(null);
    try {
      return await Ge.pair(v), r("paired"), !0;
    } catch (b) {
      return k(b instanceof Rn ? b.message : "配对失败，请检查凭据"), r("unpaired"), !1;
    }
  }, []);
  O.useEffect(() => {
    if (x.current) return;
    x.current = !0;
    const v = kv();
    if (v) {
      A(v).then((b) => {
        b || r("unpaired");
      });
      return;
    }
    r(Ge.auth.snapshot().status === "paired" ? "paired" : "unpaired");
  }, [A]), O.useEffect(() => {
    if (i !== "paired") {
      h(null), p(null);
      return;
    }
    let v = !1;
    return p(null), Ge.health().then((b) => {
      v || h(b);
    }).catch((b) => {
      v || (h(null), p(b instanceof Error ? b.message : "无法读取核心状态"));
    }), () => {
      v = !0;
    };
  }, [i, w]);
  const B = O.useCallback(() => {
    Ge.auth.clear("已断开本地核心。配对凭据只保存在内存中，刷新页面同样需要重新配对。"), h(null), r("unpaired");
  }, []), X = O.useMemo(
    () => ({
      phase: i,
      snapshot: o,
      health: f,
      healthError: y,
      pairingError: m,
      pairWithToken: A,
      disconnect: B,
      refreshHealth: () => S((v) => v + 1)
    }),
    [i, o, f, y, m, A, B]
  );
  return /* @__PURE__ */ s.jsx(pg.Provider, { value: X, children: a });
}
function Lv() {
  const a = O.useContext(pg);
  if (!a) throw new Error("useAuth 必须在 AuthProvider 内使用");
  return a;
}
const zv = {
  overview: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("rect", { x: "3.5", y: "3.5", width: "7", height: "7", rx: "1" }),
    /* @__PURE__ */ s.jsx("rect", { x: "13.5", y: "3.5", width: "7", height: "7", rx: "1" }),
    /* @__PURE__ */ s.jsx("rect", { x: "3.5", y: "13.5", width: "7", height: "7", rx: "1" }),
    /* @__PURE__ */ s.jsx("rect", { x: "13.5", y: "13.5", width: "7", height: "7", rx: "1" })
  ] }),
  models: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("path", { d: "M12 3.5 20 8l-8 4.5L4 8l8-4.5Z" }),
    /* @__PURE__ */ s.jsx("path", { d: "M4 8v8l8 4.5 8-4.5V8" }),
    /* @__PURE__ */ s.jsx("path", { d: "M12 12.5V20" })
  ] }),
  usage: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("path", { d: "M4 20V4" }),
    /* @__PURE__ */ s.jsx("path", { d: "M4 20h16" }),
    /* @__PURE__ */ s.jsx("rect", { x: "7", y: "12", width: "3", height: "5" }),
    /* @__PURE__ */ s.jsx("rect", { x: "12", y: "8", width: "3", height: "9" }),
    /* @__PURE__ */ s.jsx("rect", { x: "17", y: "5", width: "3", height: "12" })
  ] }),
  chat: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("path", { d: "M20 12a8 8 0 0 1-8 8H5l2-3.2A8 8 0 1 1 20 12Z" }),
    /* @__PURE__ */ s.jsx("path", { d: "M8.5 11h7M8.5 14.5h4" })
  ] }),
  handoff: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("path", { d: "M3.5 8.5h13" }),
    /* @__PURE__ */ s.jsx("path", { d: "m13 5 3.5 3.5L13 12" }),
    /* @__PURE__ */ s.jsx("path", { d: "M20.5 15.5h-13" }),
    /* @__PURE__ */ s.jsx("path", { d: "m11 12 3 3.5-3 3.5" })
  ] }),
  plugins: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("path", { d: "M9 3v4M15 3v4" }),
    /* @__PURE__ */ s.jsx("path", { d: "M6 7h12v5a6 6 0 0 1-12 0V7Z" }),
    /* @__PURE__ */ s.jsx("path", { d: "M12 18v3" })
  ] }),
  settings: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("path", { d: "M4 7h9M17 7h3" }),
    /* @__PURE__ */ s.jsx("circle", { cx: "15", cy: "7", r: "2" }),
    /* @__PURE__ */ s.jsx("path", { d: "M4 17h3M11 17h9" }),
    /* @__PURE__ */ s.jsx("circle", { cx: "9", cy: "17", r: "2" })
  ] }),
  plus: /* @__PURE__ */ s.jsx("path", { d: "M12 5v14M5 12h14" }),
  refresh: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("path", { d: "M20 12a8 8 0 1 1-2.4-5.7" }),
    /* @__PURE__ */ s.jsx("path", { d: "M20 4v5h-5" })
  ] }),
  copy: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("rect", { x: "8.5", y: "8.5", width: "11", height: "11", rx: "2" }),
    /* @__PURE__ */ s.jsx("path", { d: "M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" })
  ] }),
  external: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("path", { d: "M13 4h7v7" }),
    /* @__PURE__ */ s.jsx("path", { d: "M20 4l-9 9" }),
    /* @__PURE__ */ s.jsx("path", { d: "M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" })
  ] }),
  chevronDown: /* @__PURE__ */ s.jsx("path", { d: "m6 9 6 6 6-6" }),
  chevronUp: /* @__PURE__ */ s.jsx("path", { d: "m6 15 6-6 6 6" }),
  check: /* @__PURE__ */ s.jsx("path", { d: "m5 12.5 4.5 4.5L19 7" }),
  alert: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("path", { d: "M12 4 21 20H3L12 4Z" }),
    /* @__PURE__ */ s.jsx("path", { d: "M12 10v4.5" }),
    /* @__PURE__ */ s.jsx("circle", { cx: "12", cy: "17.4", r: ".7", fill: "currentColor", stroke: "none" })
  ] }),
  shield: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("path", { d: "M12 3.5 19 6v5.5c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6l7-2.5Z" }),
    /* @__PURE__ */ s.jsx("path", { d: "m9 12 2 2 4-4" })
  ] }),
  search: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("circle", { cx: "11", cy: "11", r: "6.5" }),
    /* @__PURE__ */ s.jsx("path", { d: "m16 16 4.5 4.5" })
  ] }),
  download: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("path", { d: "M12 4v11" }),
    /* @__PURE__ */ s.jsx("path", { d: "m7.5 10.5 4.5 4.5 4.5-4.5" }),
    /* @__PURE__ */ s.jsx("path", { d: "M4 19.5h16" })
  ] }),
  upload: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("path", { d: "M12 20V9" }),
    /* @__PURE__ */ s.jsx("path", { d: "m7.5 13.5 4.5-4.5 4.5 4.5" }),
    /* @__PURE__ */ s.jsx("path", { d: "M4 4.5h16" })
  ] }),
  trash: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("path", { d: "M4.5 7h15" }),
    /* @__PURE__ */ s.jsx("path", { d: "M9 7V4.5h6V7" }),
    /* @__PURE__ */ s.jsx("path", { d: "M6.5 7 7.5 20h9L17.5 7" }),
    /* @__PURE__ */ s.jsx("path", { d: "M10.5 11v5M13.5 11v5" })
  ] }),
  arrowRight: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("path", { d: "M4 12h15" }),
    /* @__PURE__ */ s.jsx("path", { d: "m14 7 5 5-5 5" })
  ] }),
  arrowUp: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("path", { d: "M12 20V4" }),
    /* @__PURE__ */ s.jsx("path", { d: "m6 10 6-6 6 6" })
  ] }),
  arrowUpRight: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("path", { d: "M6 18 18 6" }),
    /* @__PURE__ */ s.jsx("path", { d: "M9 6h9v9" })
  ] }),
  link: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("path", { d: "M10 13.5a4 4 0 0 0 5.7 0l2.8-2.8a4 4 0 0 0-5.7-5.7l-1.6 1.6" }),
    /* @__PURE__ */ s.jsx("path", { d: "M14 10.5a4 4 0 0 0-5.7 0l-2.8 2.8a4 4 0 0 0 5.7 5.7l1.6-1.6" })
  ] }),
  clock: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("circle", { cx: "12", cy: "12", r: "8.5" }),
    /* @__PURE__ */ s.jsx("path", { d: "M12 7.5V12l3 2" })
  ] }),
  database: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("ellipse", { cx: "12", cy: "6", rx: "7.5", ry: "3" }),
    /* @__PURE__ */ s.jsx("path", { d: "M4.5 6v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6" }),
    /* @__PURE__ */ s.jsx("path", { d: "M4.5 12v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-6" })
  ] }),
  close: /* @__PURE__ */ s.jsx("path", { d: "m6 6 12 12M18 6 6 18" }),
  info: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("circle", { cx: "12", cy: "12", r: "8.5" }),
    /* @__PURE__ */ s.jsx("path", { d: "M12 11v5" }),
    /* @__PURE__ */ s.jsx("circle", { cx: "12", cy: "8", r: ".7", fill: "currentColor", stroke: "none" })
  ] }),
  lock: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("rect", { x: "5", y: "10.5", width: "14", height: "9.5", rx: "2" }),
    /* @__PURE__ */ s.jsx("path", { d: "M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" })
  ] }),
  power: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("path", { d: "M12 3.5v8" }),
    /* @__PURE__ */ s.jsx("path", { d: "M7 6.3a8 8 0 1 0 10 0" })
  ] }),
  file: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("path", { d: "M6 3.5h7L18.5 9v11.5H6V3.5Z" }),
    /* @__PURE__ */ s.jsx("path", { d: "M13 3.5V9h5.5" })
  ] }),
  play: /* @__PURE__ */ s.jsx("path", { d: "M8 5.5 18 12 8 18.5v-13Z" }),
  stop: /* @__PURE__ */ s.jsx("rect", { x: "6", y: "6", width: "12", height: "12", rx: "2", fill: "currentColor", stroke: "none" }),
  reconcile: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("path", { d: "M4 9a8 8 0 0 1 14-3" }),
    /* @__PURE__ */ s.jsx("path", { d: "M20 15a8 8 0 0 1-14 3" }),
    /* @__PURE__ */ s.jsx("path", { d: "M18 2v5h-5M6 22v-5h5" })
  ] })
};
function Ne({
  name: a,
  size: i = 18,
  className: r,
  strokeWidth: o = 1.6
}) {
  return /* @__PURE__ */ s.jsx(
    "svg",
    {
      width: i,
      height: i,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: o,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      className: r,
      "aria-hidden": "true",
      focusable: "false",
      children: zv[a]
    }
  );
}
function tl(a, i, r = {}) {
  const o = r.enabled !== !1, d = O.useRef(i);
  d.current = i;
  const f = O.useRef(o);
  f.current = o;
  const h = O.useRef(!0), y = O.useRef(0), p = O.useRef([]), [m, k] = O.useState(null), [w, S] = O.useState(null), [x, A] = O.useState(o), [B, X] = O.useState(0), [v, b] = O.useState(a), E = O.useCallback((N) => {
    const C = p.current;
    if (C.length === 0) return;
    if (N === void 0) {
      p.current = [];
      for (const F of C) F.resolve();
      return;
    }
    const z = [], $ = [];
    for (const F of C)
      F.target <= N ? $.push(F.resolve) : z.push(F);
    p.current = z;
    for (const F of $) F();
  }, []);
  O.useEffect(() => (h.current = !0, () => {
    h.current = !1, E();
  }), [E]), O.useEffect(() => {
    if (!o) {
      A(!1), E();
      return;
    }
    let N = !1;
    const C = y.current;
    return A(!0), S(null), b(a), d.current().then((z) => {
      N || k(z);
    }).catch((z) => {
      N || S(z instanceof Error ? z : new Error(String(z)));
    }).finally(() => {
      N || (A(!1), E(C));
    }), () => {
      N = !0;
    };
  }, [a, o, B, E]);
  const T = v !== a, U = O.useCallback(() => {
    if (!h.current || !f.current)
      return Promise.resolve();
    const N = ++y.current;
    return new Promise((C) => {
      p.current.push({ target: N, resolve: C }), X((z) => z + 1);
    });
  }, []);
  return {
    data: m,
    error: w,
    loading: x || T,
    reload: U,
    revision: B
  };
}
function il() {
  const [a, i] = O.useState(!1), [r, o] = O.useState(null), [d, f] = O.useState(null), h = O.useRef(!0);
  O.useEffect(() => (h.current = !0, () => {
    h.current = !1;
  }), []);
  async function y(p) {
    i(!0), o(null);
    try {
      const m = await p();
      return h.current && f(m), m;
    } catch (m) {
      return h.current && o(m instanceof Error ? m : new Error(String(m))), null;
    } finally {
      h.current && i(!1);
    }
  }
  return {
    busy: a,
    error: r,
    result: d,
    run: y,
    reset: () => {
      o(null), f(null);
    },
    clearError: () => o(null)
  };
}
function st(a) {
  return sd(a) ? cg : a instanceof Rn || a instanceof Error ? a.message : "操作未完成，请重试。";
}
function Ns(a) {
  if (sd(a))
    return "这是本地增强核心与界面之间的通信凭据，不是官方 Kimi 账号凭据。等待几秒后重试；持续出现时在「状态与诊断」确认增强核心仍在运行。";
  if (!(a instanceof Rn)) return null;
  switch (a.code) {
    case "AUTH_REQUIRED":
    case "PERMISSION_DENIED":
      return "会话没有此操作权限，或已经过期。请断开后重新配对。";
    case "CONFIG_CONFLICT":
    case "REVISION_CONFLICT":
      return "数据已被其他操作更新。请重新读取最新版本后再提交。";
    case "NETWORK":
      return "核心服务没有响应。确认增强程序仍在运行，然后重试。";
    case "NOT_FOUND":
      return "当前核心版本尚未提供这个模块。其余页面仍可使用。";
    case "SAFE_MODE":
      return "安全模式正在阻止分发与插件启用。可在设置中关闭后再试。";
    case "CHECKPOINT_IN_USE":
    case "CHECKPOINT_BRANCH":
      return "该检查点已被占用或已存在后继。刷新 Outbox 后选择最新已交付记录续接。";
    case "PARENT_HASH_MISMATCH":
    case "PARENT_NOT_DELIVERED":
      return "父检查点未确认送达或哈希不符。只能续接最新已交付记录，不能跨分支。";
    case "IDEMPOTENCY_CONFLICT":
      return "相同意图键已用于不同内容。修改目标后需要新的任务，而不是重试旧记录。";
    case "CONFIRMATION_STALE":
      return "预览后任务内容发生变化。请重新预览并再次确认。";
    case "ADAPTER_DEGRADED":
      return "Mock 适配器当前降级，提交被拒绝；历史仍可读取。把适配器切回 AVAILABLE 后重试。";
    case "ATTACHMENT_UNVERIFIED":
      return "附件缺少可校验字节。请删除该附件或重新选择本地文件。";
    case "PLUGIN_NOT_ENABLED":
      return "只有已启用的插件才能触发故障。请先启用该插件。";
    default:
      return null;
  }
}
function nl({
  title: a,
  aside: i,
  children: r,
  className: o = "",
  id: d,
  as: f = "section"
}) {
  return /* @__PURE__ */ s.jsxs(f, { className: `panel ${o}`.trim(), id: d, children: [
    a || i ? /* @__PURE__ */ s.jsxs("div", { className: "panel-head", children: [
      a ? /* @__PURE__ */ s.jsx("h2", { className: "panel-title", children: a }) : /* @__PURE__ */ s.jsx("span", {}),
      i ? /* @__PURE__ */ s.jsx("div", { className: "panel-aside", children: i }) : null
    ] }) : null,
    /* @__PURE__ */ s.jsx("div", { className: "panel-body", children: r })
  ] });
}
function id({
  children: a,
  tone: i = "neutral",
  title: r
}) {
  return /* @__PURE__ */ s.jsx("span", { className: `badge badge-${i}`, title: r, children: a });
}
function Uv({
  state: a,
  tone: i,
  label: r
}) {
  const o = i === "warn" ? "diamond" : "dot";
  return /* @__PURE__ */ s.jsxs("span", { className: `state state-${i}`, "data-state": a, children: [
    /* @__PURE__ */ s.jsx("span", { className: `state-mark state-mark-${o}`, "aria-hidden": "true" }),
    r
  ] });
}
function we({
  children: a,
  onClick: i,
  icon: r,
  variant: o = "secondary",
  disabled: d,
  busy: f,
  type: h = "button",
  title: y,
  full: p
}) {
  return /* @__PURE__ */ s.jsxs(
    "button",
    {
      type: h,
      className: `btn btn-${o} ${p ? "btn-full" : ""}`,
      onClick: i,
      disabled: d || f,
      title: y,
      "aria-busy": f || void 0,
      children: [
        f ? /* @__PURE__ */ s.jsx(al, { size: 15 }) : r ? /* @__PURE__ */ s.jsx(Ne, { name: r, size: 16 }) : null,
        a
      ]
    }
  );
}
function al({ size: a = 16 }) {
  return /* @__PURE__ */ s.jsx("span", { className: "spinner", style: { width: a, height: a }, "aria-hidden": "true" });
}
function Bv({
  title: a,
  children: i,
  action: r,
  icon: o = "info",
  compact: d
}) {
  return /* @__PURE__ */ s.jsxs("div", { className: `empty ${d ? "empty-compact" : ""}`, children: [
    /* @__PURE__ */ s.jsx("span", { className: "empty-icon", children: /* @__PURE__ */ s.jsx(Ne, { name: o, size: 20 }) }),
    /* @__PURE__ */ s.jsxs("div", { children: [
      /* @__PURE__ */ s.jsx("p", { className: "empty-title", children: a }),
      i ? /* @__PURE__ */ s.jsx("div", { className: "empty-body", children: i }) : null
    ] }),
    r ? /* @__PURE__ */ s.jsx("div", { className: "empty-action", children: r }) : null
  ] });
}
function lt({
  title: a = "操作未完成",
  message: i,
  recovery: r,
  onDismiss: o
}) {
  return /* @__PURE__ */ s.jsxs("div", { className: "notice notice-error", role: "alert", children: [
    /* @__PURE__ */ s.jsx(Ne, { name: "alert", size: 18 }),
    /* @__PURE__ */ s.jsxs("div", { className: "notice-copy", children: [
      /* @__PURE__ */ s.jsx("strong", { children: a }),
      /* @__PURE__ */ s.jsx("p", { children: i }),
      r ? /* @__PURE__ */ s.jsx("p", { className: "notice-recovery", children: r }) : null
    ] }),
    o ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "icon-btn", onClick: o, "aria-label": "关闭提示", children: /* @__PURE__ */ s.jsx(Ne, { name: "close", size: 16 }) }) : null
  ] });
}
function Ot({ children: a, tone: i = "info" }) {
  return /* @__PURE__ */ s.jsxs("div", { className: `notice notice-${i}`, children: [
    /* @__PURE__ */ s.jsx(Ne, { name: i === "warn" ? "alert" : "info", size: 17 }),
    /* @__PURE__ */ s.jsx("div", { className: "notice-copy", children: a })
  ] });
}
function Ii({ rows: a = 3, cols: i = 4 }) {
  return /* @__PURE__ */ s.jsx("div", { className: "skeleton", "aria-hidden": "true", children: Array.from({ length: a }, (r, o) => /* @__PURE__ */ s.jsx("div", { className: "skeleton-row", children: Array.from({ length: i }, (d, f) => /* @__PURE__ */ s.jsx("span", { className: f === 0 ? "skeleton-cell wide" : "skeleton-cell" }, f)) }, o)) });
}
function rd({
  label: a,
  hint: i,
  children: r,
  htmlFor: o,
  required: d
}) {
  return /* @__PURE__ */ s.jsxs("div", { className: "field", children: [
    /* @__PURE__ */ s.jsxs("label", { className: "field-label", htmlFor: o, children: [
      a,
      d ? /* @__PURE__ */ s.jsx("span", { className: "req", "aria-hidden": "true", children: " *" }) : null
    ] }),
    r,
    i ? /* @__PURE__ */ s.jsx("p", { className: "field-hint", children: i }) : null
  ] });
}
function zl({
  checked: a,
  onChange: i,
  label: r,
  disabled: o,
  hint: d,
  hideLabel: f
}) {
  return /* @__PURE__ */ s.jsxs("label", { className: `toggle ${o ? "is-disabled" : ""}`, children: [
    /* @__PURE__ */ s.jsx(
      "input",
      {
        type: "checkbox",
        role: "switch",
        "aria-label": r,
        checked: a,
        disabled: o,
        onChange: (h) => i(h.target.checked)
      }
    ),
    /* @__PURE__ */ s.jsx("span", { className: "toggle-track", "aria-hidden": "true", children: /* @__PURE__ */ s.jsx("span", { className: "toggle-knob" }) }),
    f ? null : /* @__PURE__ */ s.jsxs("span", { className: "toggle-copy", children: [
      /* @__PURE__ */ s.jsx("span", { className: "toggle-label", children: r }),
      d ? /* @__PURE__ */ s.jsx("span", { className: "toggle-hint", children: d }) : null
    ] })
  ] });
}
const Iv = {
  attached: "已接入 Kimi Code，独立插件界面可用。",
  compatibility: "当前以兼容模式接入。重新打开 Kimi Code 可恢复独立插件界面。",
  failed: "运行中接入失败。请等当前回合结束，再重新打开 Kimi Code。",
  unattached: "Kimi Code 已打开，增强尚未接入。",
  reopening: "正在重新打开 Kimi Code…"
};
async function hg(a) {
  return a ? a.request("attach.reopen") : (await Sa("/desktop/actions/attach.reopen", { method: "POST", body: {} })).value;
}
function qv({ status: a, host: i, refresh: r }) {
  const o = il(), d = a.host.attachState ?? "unattached", f = d === "reopening";
  O.useEffect(() => {
    if (!f) return;
    const y = window.setInterval(r, 1800);
    return () => window.clearInterval(y);
  }, [f, r]);
  const h = Iv[d] ?? (a.host.running ? `当前接入状态：${d}。若界面未生效，可重新打开 Kimi Code 后再试。` : "请打开 Kimi Code。");
  return /* @__PURE__ */ s.jsxs("div", { "data-ekd-windows-attach-state": d, children: [
    /* @__PURE__ */ s.jsx("p", { role: "status", children: a.host.running || f ? h : "请打开 Kimi Code。" }),
    /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
      a.host.canReopen && d !== "attached" ? /* @__PURE__ */ s.jsx(
        we,
        {
          busy: o.busy || f,
          onClick: () => {
            o.run(async () => {
              const y = await hg(i);
              return r(), y;
            });
          },
          children: "立即重新打开"
        }
      ) : null,
      /* @__PURE__ */ s.jsx(we, { variant: "quiet", onClick: r, children: "刷新接入状态" })
    ] }),
    o.error ? /* @__PURE__ */ s.jsx("p", { role: "alert", children: st(o.error) }) : null,
    d === "failed" && a.last?.error ? /* @__PURE__ */ s.jsxs("details", { children: [
      /* @__PURE__ */ s.jsx("summary", { children: "诊断详情" }),
      /* @__PURE__ */ s.jsx("p", { children: a.last.error })
    ] }) : null
  ] });
}
function Tt(a) {
  return sd(a) ? cg : a instanceof Error && a.message ? a.message : typeof a == "string" && a ? a : "操作没有完成，请稍后重试。";
}
function mg(a) {
  if (!a) return "";
  const i = new Date(a);
  return Number.isNaN(i.getTime()) ? a : i.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}
function Hv(a) {
  switch (a) {
    case "running":
    case "busy":
      return "info";
    case "idle":
    case "done":
    case "ready":
      return "success";
    case "quota":
    case "waiting":
      return "warn";
    case "error":
    case "failed":
      return "danger";
    default:
      return "neutral";
  }
}
const Gv = /* @__PURE__ */ new Set(["http:", "https:", "mailto:"]);
function Vv(a) {
  if (!a) return null;
  const i = a.trim();
  if (!i || i.startsWith("//")) return null;
  const r = /^([a-z][a-z0-9+.-]*):/i.exec(i);
  if (!r?.[1]) return null;
  const o = `${r[1].toLowerCase()}:`;
  return Gv.has(o) ? i : null;
}
const pm = /[\\`\[!*_~<&]|https?:\/\/|www\.|(?<![\w.+-])[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, Yv = /^(\*{1,3}|_{1,3}|~~?)(?=\S)/, hm = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
function Tu(a, i, r) {
  const o = Vv(i);
  return o ? /* @__PURE__ */ s.jsx("a", { href: o, target: "_blank", rel: "noopener noreferrer", children: r }, a) : /* @__PURE__ */ s.jsx("span", { className: "wb-link-blocked", title: i ? `已拦截不安全的链接协议：${i}` : void 0, children: r }, a);
}
function mm(a, i, r, o) {
  let d = 1;
  for (let f = i; f < a.length; f++)
    if (a[f] === "\\") f++;
    else if (a[f] === r) d++;
    else if (a[f] === o && --d === 0) return f;
  return -1;
}
function Wa(a, i = 0, r = !0) {
  if (i >= 16) return a;
  const o = [];
  let d = 0, f = 0;
  const h = new RegExp(pm.source, pm.flags);
  for (; d < a.length; ) {
    h.lastIndex = d;
    const y = h.exec(a);
    if (!y) break;
    const p = y.index, m = y[0];
    let k = p + m.length, w;
    if (m === "\\" && /[!"#$%&'()*+,\-./:;<=>?@[\]\\^_`{|}~\n]/.test(a[k] ?? ""))
      w = a[k] === `
` ? /* @__PURE__ */ s.jsx("br", {}, p) : a[k], k++;
    else if (m === "`") {
      const S = /^`+/.exec(a.slice(p))[0], x = new RegExp(`(?<!\`)${S}(?!\`)`, "g");
      x.lastIndex = p + S.length;
      const A = x.exec(a);
      if (k = p + S.length, A) {
        let B = a.slice(k, A.index).replace(/\n/g, " ");
        B.startsWith(" ") && B.endsWith(" ") && /\S/.test(B) && (B = B.slice(1, -1)), w = /* @__PURE__ */ s.jsx("code", { children: B }, p), k = A.index + S.length;
      }
    } else if (m === "[" || m === "!" && a[k] === "[") {
      const S = m === "!", x = k + Number(S), A = mm(a, x, "[", "]");
      if ((r || S) && A >= 0 && a[A + 1] === "(") {
        const B = A + 2, X = mm(a, B, "(", ")");
        if (X >= 0) {
          const v = a.slice(x, A), b = a.slice(B, X).trim(), E = /^(?:<([^<>]*)>|(\S*?))(?:\s+["'][\s\S]*["'])?$/.exec(b);
          E && (w = S ? /* @__PURE__ */ s.jsx("span", { children: v || "图片" }, p) : Tu(p, E[1] ?? E[2], Wa(v, i + 1, !1)), k = X + 1);
        }
      }
    } else if (m === "*" || m === "_" || m === "~") {
      const S = Yv.exec(a.slice(p))?.[0];
      if (S && !(m === "_" && /\w/.test(a[p - 1] ?? ""))) {
        const x = new RegExp(`(?<![\\\\\\s])${S.replace(/\*/g, "\\*")}(?!${m === "_" ? "[\\w_]" : `\\${m}`})`, "g");
        x.lastIndex = p + S.length;
        const A = x.exec(a);
        if (A) {
          const B = Wa(a.slice(p + S.length, A.index), i + 1, r);
          w = m === "~" ? /* @__PURE__ */ s.jsx("del", { children: B }, p) : S.length === 3 ? /* @__PURE__ */ s.jsx("em", { children: /* @__PURE__ */ s.jsx("strong", { children: B }) }, p) : S.length === 2 ? /* @__PURE__ */ s.jsx("strong", { children: B }, p) : /* @__PURE__ */ s.jsx("em", { children: B }, p), k = A.index + S.length;
        }
      }
    } else if (m === "&") {
      const S = /^&(#x[\da-f]+|#\d+|[a-z]+);/i.exec(a.slice(p));
      if (S) {
        const x = S[1];
        if (x.startsWith("#")) {
          const A = x[1]?.toLowerCase() === "x" ? Number.parseInt(x.slice(2), 16) : Number(x.slice(1));
          w = A > 0 && A <= 1114111 && (A < 55296 || A > 57343) ? String.fromCodePoint(A) : "�";
        } else Object.hasOwn(hm, x) && (w = hm[x]);
        k = p + S[0].length;
      }
    } else if (r && m === "<") {
      const S = /^<([a-z][\w+.-]*:[^<>\s]+|[\w.+-]+@[\w.-]+\.[a-z]{2,})>/i.exec(a.slice(p));
      S && (w = Tu(p, S[1].includes(":") ? S[1] : `mailto:${S[1]}`, S[1]), k = p + S[0].length);
    } else if (r && m.length > 1 && !/[\w@]/.test(a[p - 1] ?? "")) {
      let S = m.includes("@") ? m : /^[^\s<>]+/.exec(a.slice(p))[0].replace(/[.,!?;:*_~]+$/, "");
      if (S.endsWith(")")) {
        let x = 0;
        for (const A of S) x += +(A === "(") - +(A === ")");
        for (; x++ < 0 && S.endsWith(")"); ) S = S.slice(0, -1);
      }
      if (S.length > m.length || m.includes("@")) {
        const x = m.includes("@") ? `mailto:${S}` : /^www\./i.test(S) ? `http://${S}` : S;
        w = Tu(p, x, S), k = p + S.length;
      }
    }
    w !== void 0 && (f < p && o.push(a.slice(f, p)), o.push(w), f = k), d = k;
  }
  return f < a.length && o.push(a.slice(f)), o;
}
const gm = /^ {0,3}(`{3,}|~{3,})\s*([^\s`]*).*$/, ym = /^ {0,3}(#{1,6})(?:\s+|$)(.*)$/, Ti = /^ {0,3}> ?/, bm = /^ {0,3}(?:(?:-\s*){3,}|(?:\*\s*){3,}|(?:_\s*){3,})$/, _u = /^( {0,3})([-+*]|\d{1,9}[.)])(?:([ \t]+)|$)(.*)$/, Kv = /^:?-{1,}:?$/;
function Cu(a) {
  return a.trim().replace(/^\|/, "").replace(/(?<!\\)\|$/, "").split(/(?<!\\)\|/).map((i) => i.trim());
}
function Yu(a, i = 0) {
  if (i >= 16) return /* @__PURE__ */ s.jsx("p", { children: a.join(`
`) });
  const r = [];
  let o = 0;
  for (; o < a.length; ) {
    const d = o, f = a[o++];
    if (!f.trim()) continue;
    const h = gm.exec(f), y = ym.exec(f), p = _u.exec(f), m = /^ {0,3}(=+|-+)\s*$/.exec(a[o] ?? ""), k = f.includes("|") ? Cu(f) : [], w = k.length && o < a.length ? Cu(a[o]) : [];
    if (h) {
      const S = new RegExp(`^ {0,3}${h[1][0]}{${h[1].length},}\\s*$`), x = [];
      for (; o < a.length && !S.test(a[o]); ) x.push(a[o++]);
      o < a.length && o++, r.push(/* @__PURE__ */ s.jsx(vm, { language: h[2], text: x.join(`
`) }, d));
    } else if (y)
      r.push(O.createElement(`h${y[1].length}`, { key: d }, Wa(y[2].replace(/\s+#+\s*$/, ""))));
    else if (bm.test(f))
      r.push(/* @__PURE__ */ s.jsx("hr", {}, d));
    else if (Ti.test(f)) {
      const S = [f.replace(Ti, "")];
      for (; o < a.length && Ti.test(a[o]); ) S.push(a[o++].replace(Ti, ""));
      r.push(/* @__PURE__ */ s.jsx("blockquote", { children: Yu(S, i + 1) }, d));
    } else if (p) {
      const S = /^\d/.test(p[2]), x = p[2].at(-1), A = S ? "ol" : "ul", B = [];
      let X = p, v = !1;
      for (; X && X[2].at(-1) === x; ) {
        const E = X[1].length + X[2].length + (X[3]?.length || 1), T = /^\[([ xX])\]\s+/.exec(X[4]);
        v ||= !!T;
        const U = [T ? X[4].slice(T[0].length) : X[4]], N = B.length;
        for (; o < a.length; ) {
          const C = a[o];
          if (C.startsWith(" ".repeat(E))) U.push(C.slice(E));
          else if (!C.trim() && a[o + 1]?.startsWith(" ".repeat(E))) U.push("");
          else break;
          o++;
        }
        B.push(/* @__PURE__ */ s.jsxs("li", { className: T ? "task-list-item" : void 0, children: [
          T ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
            /* @__PURE__ */ s.jsx("input", { type: "checkbox", checked: T[1] !== " ", disabled: !0 }),
            " "
          ] }) : null,
          U.length === 1 ? Wa(U[0]) : Yu(U, i + 1)
        ] }, N)), X = _u.exec(a[o] ?? ""), X?.[2].at(-1) === x && o++;
      }
      const b = S ? Number.parseInt(p[2], 10) : void 0;
      r.push(/* @__PURE__ */ s.jsx(A, { start: b === 1 ? void 0 : b, className: v ? "contains-task-list" : void 0, children: B }, d));
    } else if (k.length && w.length === k.length && w.every((S) => Kv.test(S))) {
      o++;
      const S = w.map((A) => A.endsWith(":") ? A.startsWith(":") ? "center" : "right" : A.startsWith(":") ? "left" : void 0), x = [];
      for (; o < a.length && a[o].includes("|"); ) {
        const A = Cu(a[o]);
        x.push(/* @__PURE__ */ s.jsx("tr", { children: S.map((B, X) => /* @__PURE__ */ s.jsx("td", { style: { textAlign: B }, children: Wa(A[X] ?? "") }, X)) }, o++));
      }
      r.push(/* @__PURE__ */ s.jsxs("table", { children: [
        /* @__PURE__ */ s.jsx("thead", { children: /* @__PURE__ */ s.jsx("tr", { children: k.map((A, B) => /* @__PURE__ */ s.jsx("th", { style: { textAlign: S[B] }, children: Wa(A) }, B)) }) }),
        x.length ? /* @__PURE__ */ s.jsx("tbody", { children: x }) : null
      ] }, d));
    } else if (m)
      o++, r.push(O.createElement(m[1].startsWith("=") ? "h1" : "h2", { key: d }, Wa(f.trim())));
    else if (/^(?: {4}|\t)/.test(f)) {
      const S = [f.replace(/^(?: {4}|\t)/, "")];
      for (; o < a.length && /^(?: {4}|\t)/.test(a[o]); ) S.push(a[o++].replace(/^(?: {4}|\t)/, ""));
      r.push(/* @__PURE__ */ s.jsx(vm, { text: S.join(`
`) }, d));
    } else {
      const S = [f.trimStart()];
      for (; o < a.length; ) {
        const x = a[o];
        if (!x.trim() || gm.test(x) || ym.test(x) || Ti.test(x) || bm.test(x) || _u.test(x)) break;
        S.push(x.trimStart()), o++;
      }
      r.push(/* @__PURE__ */ s.jsx("p", { children: S.join(`
`).split(/ {2,}\n/).map((x, A) => /* @__PURE__ */ s.jsxs(O.Fragment, { children: [
        A ? /* @__PURE__ */ s.jsx("br", {}) : null,
        Wa(x.trimEnd())
      ] }, A)) }, d));
    }
  }
  return r;
}
const gg = O.memo(function({ text: i }) {
  return /* @__PURE__ */ s.jsx("div", { className: "wb-markdown", children: Yu(i.replace(/\r\n?/g, `
`).split(`
`)) });
});
function yg(a) {
  const [i, r] = O.useState(""), o = O.useRef(null);
  O.useEffect(() => () => {
    o.current !== null && window.clearTimeout(o.current);
  }, []);
  async function d() {
    try {
      await navigator.clipboard.writeText(a), r("已复制");
    } catch {
      r("复制失败，请选择文字后复制");
    }
    o.current !== null && window.clearTimeout(o.current), o.current = window.setTimeout(() => r(""), 2400);
  }
  return { status: i, copy: d };
}
function vm({ language: a, text: i }) {
  const [r, o] = O.useState(!1), { status: d, copy: f } = yg(i);
  return /* @__PURE__ */ s.jsxs("div", { className: "wb-code-block", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "wb-code-head", children: [
      /* @__PURE__ */ s.jsx("span", { children: a || "纯文本" }),
      /* @__PURE__ */ s.jsx("span", { role: "status", children: d }),
      /* @__PURE__ */ s.jsx("button", { type: "button", "aria-pressed": r, onClick: () => o((h) => !h), children: "自动换行" }),
      /* @__PURE__ */ s.jsx("button", { type: "button", "aria-label": "复制代码", title: "复制代码", onClick: () => {
        f();
      }, children: /* @__PURE__ */ s.jsx(Ne, { name: "copy", size: 14 }) })
    ] }),
    /* @__PURE__ */ s.jsx("pre", { className: r ? "is-wrapped" : void 0, children: /* @__PURE__ */ s.jsx("code", { children: i }) })
  ] });
}
function $v({ text: a, streaming: i }) {
  return /* @__PURE__ */ s.jsxs("details", { className: "wb-reasoning", "data-ekdp-thinking": "", "data-streaming": i || void 0, children: [
    /* @__PURE__ */ s.jsxs("summary", { children: [
      /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 14 }),
      /* @__PURE__ */ s.jsx("span", { children: i ? "思考中" : "思考过程" }),
      i ? /* @__PURE__ */ s.jsx("span", { className: "wb-breath", "aria-hidden": "true" }) : null
    ] }),
    /* @__PURE__ */ s.jsx("div", { "data-ekdp-thinking-body": "", "data-ekdp-thinking-source": a, children: /* @__PURE__ */ s.jsx(gg, { text: a }) })
  ] });
}
const Xv = {
  running: { tone: "info", label: "运行中" },
  waiting: { tone: "warn", label: "等待确认" },
  completed: { tone: "success", label: "已完成" },
  failed: { tone: "danger", label: "失败" },
  error: { tone: "danger", label: "失败" },
  cancelled: { tone: "muted", label: "已取消" },
  interrupted: { tone: "muted", label: "已中断" }
};
function km(a) {
  return typeof a == "string" ? a : JSON.stringify(a, null, 2);
}
function Zv({ tool: a }) {
  const { tone: i, label: r } = Xv[a.status] ?? { tone: "muted", label: a.status || "状态未知" }, o = a.duration === void 0 ? "" : a.duration < 1e3 ? `${a.duration} ms` : `${(a.duration / 1e3).toLocaleString("zh-CN", { maximumFractionDigits: 1 })} 秒`;
  return /* @__PURE__ */ s.jsxs("details", { className: "wb-tool", children: [
    /* @__PURE__ */ s.jsxs("summary", { children: [
      /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 14 }),
      /* @__PURE__ */ s.jsx("span", { className: "wb-tool-name", children: a.name || "工具调用" }),
      /* @__PURE__ */ s.jsx("span", { className: "wb-tool-state", "data-tone": i, children: r }),
      o ? /* @__PURE__ */ s.jsx("span", { children: o }) : null
    ] }),
    a.input !== void 0 ? /* @__PURE__ */ s.jsxs("div", { className: "wb-tool-detail", children: [
      /* @__PURE__ */ s.jsx("span", { children: "输入" }),
      /* @__PURE__ */ s.jsx("pre", { children: km(a.input) })
    ] }) : null,
    a.output !== void 0 ? /* @__PURE__ */ s.jsxs("div", { className: "wb-tool-detail", children: [
      /* @__PURE__ */ s.jsx("span", { children: "输出" }),
      /* @__PURE__ */ s.jsx("pre", { children: km(a.output) })
    ] }) : null
  ] });
}
function Qv({ message: a, onReply: i }) {
  const { status: r, copy: o } = yg(a.text);
  return /* @__PURE__ */ s.jsxs("div", { className: "wb-message-actions", children: [
    a.text ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-icon-btn", "aria-label": "复制消息", title: "复制消息", onClick: () => {
        o();
      }, children: /* @__PURE__ */ s.jsx(Ne, { name: "copy", size: 14 }) }),
      /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-icon-btn", "aria-label": "引用回复", title: "引用回复", onClick: () => i(a.text), children: /* @__PURE__ */ s.jsx(Ne, { name: "handoff", size: 14 }) })
    ] }) : null,
    a.at ? /* @__PURE__ */ s.jsx("time", { dateTime: a.at, children: mg(a.at) }) : null,
    r ? /* @__PURE__ */ s.jsx("span", { role: "status", children: r }) : null
  ] });
}
function Du({ message: a, onReply: i }) {
  const r = a.toolCalls ?? (a.tool ? [{ id: a.id, name: a.tool, status: "", output: a.text }] : []);
  return /* @__PURE__ */ s.jsxs("div", { className: `wb-exec-msg${a.role === "user" ? " is-mine" : ""}`, children: [
    a.attachments?.length ? /* @__PURE__ */ s.jsx("ul", { className: "wb-attachments", "aria-label": "消息附件", children: a.attachments.map((o, d) => /* @__PURE__ */ s.jsxs("li", { children: [
      /* @__PURE__ */ s.jsx(Ne, { name: "file", size: 13 }),
      /* @__PURE__ */ s.jsx("span", { children: o.name || o.kind })
    ] }, d)) }) : null,
    a.reasoning ? /* @__PURE__ */ s.jsx($v, { text: a.reasoning, streaming: !!a.streaming }) : null,
    r.map((o) => /* @__PURE__ */ s.jsx(Zv, { tool: o }, o.id)),
    a.text && !a.tool ? /* @__PURE__ */ s.jsx("div", { className: "wb-msg-text", children: /* @__PURE__ */ s.jsx(gg, { text: a.text }) }) : null,
    !a.tool && (a.text || a.attachments?.length) ? /* @__PURE__ */ s.jsx(Qv, { message: a, onReply: i }) : null
  ] });
}
function Pv(a) {
  const i = [];
  for (const r of a) {
    const o = r.turnId ?? r.id, d = i.at(-1);
    d?.id === o ? d.messages.push(r) : i.push({ id: o, messages: [r] });
  }
  return i;
}
function bg(a, i) {
  return a === i ? !0 : !a || !i ? !1 : a.kind === i.kind && a.intentId === i.intentId && a.leaseId === i.leaseId && a.state === i.state && !!a.anomalous == !!i.anomalous && a.anomalyReason === i.anomalyReason;
}
function Fv(a, i) {
  return a === i || a.id === i.id && a.role === i.role && a.text === i.text && a.at === i.at && a.tool === i.tool && a.reasoning === i.reasoning && a.streaming === i.streaming && bg(a.origin, i.origin) && JSON.stringify(a.attachments) === JSON.stringify(i.attachments) && JSON.stringify(a.toolCalls) === JSON.stringify(i.toolCalls);
}
const Jv = O.memo(function({ messages: i, origin: r, onReply: o }) {
  const d = r ?? i.find((f) => f.origin)?.origin;
  return d?.kind === "keepalive_probe" && !d.anomalous ? /* @__PURE__ */ s.jsx("li", { className: "wb-conversation-turn", children: /* @__PURE__ */ s.jsxs("details", { className: "wb-keepalive-probe", children: [
    /* @__PURE__ */ s.jsxs("summary", { "aria-label": "保活探针（点击展开详情）", children: [
      /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 14 }),
      /* @__PURE__ */ s.jsx("span", { children: "保活探针" }),
      d.state ? /* @__PURE__ */ s.jsx("span", { className: "wb-hint", children: d.state }) : null
    ] }),
    /* @__PURE__ */ s.jsx("div", { className: "wb-keepalive-probe-body", children: i.map((f) => /* @__PURE__ */ s.jsx(Du, { message: f, onReply: o }, f.id)) })
  ] }) }) : d?.kind === "keepalive_probe" && d.anomalous ? /* @__PURE__ */ s.jsxs("li", { className: "wb-conversation-turn is-keepalive-probe-anomalous", "data-keepalive-anomalous": "true", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "wb-keepalive-probe-alert", role: "note", children: [
      /* @__PURE__ */ s.jsx("span", { children: "保活探针异常" }),
      d.anomalyReason ? /* @__PURE__ */ s.jsxs("span", { children: [
        " · ",
        d.anomalyReason
      ] }) : null
    ] }),
    i.map((f) => /* @__PURE__ */ s.jsx(Du, { message: f, onReply: o }, f.id))
  ] }) : /* @__PURE__ */ s.jsx("li", { className: "wb-conversation-turn", children: i.map((f) => /* @__PURE__ */ s.jsx(Du, { message: f, onReply: o }, f.id)) });
}, (a, i) => a.onReply === i.onReply && bg(a.origin, i.origin) && a.messages.length === i.messages.length && a.messages.every((r, o) => Fv(r, i.messages[o]))), Wv = 150;
function fo() {
  return typeof window > "u" ? null : window.__ekdPlugins ?? null;
}
async function oo(a) {
  const i = fo();
  if (!i) return null;
  const r = Wv;
  let o, d = !1;
  try {
    const h = Promise.resolve().then(() => i.sync({ waitForActivationMs: r })).catch((p) => {
      if (!d)
        throw p;
    }), y = new Promise((p) => {
      o = setTimeout(() => {
        d = !0, p();
      }, r), o?.unref?.();
    });
    return await Promise.race([h, y]), null;
  } catch (f) {
    return f instanceof Error ? f.message : String(f);
  } finally {
    o !== void 0 && clearTimeout(o);
  }
}
const ll = {
  vault: () => Sa("/credentials"),
  resetVault: () => Sa("/credentials/reset", { method: "POST", body: { confirm: !0 } }),
  unlock: (a) => Sa("/credentials/unlock", { method: "POST", body: { password: a } }),
  saveSecret: (a, i) => Sa("/credentials", { method: "PUT", body: { ref: a, value: i } }),
  deleteSecret: (a) => Sa(`/credentials/${a.split("/").map(encodeURIComponent).join("/")}`, { method: "DELETE" })
};
function ek(a) {
  const r = (a.declaredCapabilities ?? a.capabilities ?? []).filter((o) => o.startsWith("credentials:")).map((o) => o.slice(12)).filter((o) => o.length > 0);
  return [...new Set(r)].sort();
}
function tk(a) {
  const i = a.capabilities ?? [];
  return new Set(
    i.filter((r) => r.startsWith("credentials:")).map((r) => r.slice(12))
  );
}
function nk(a, i) {
  return a && i ? { label: "已设置", detail: "出站请求时由核心注入。", tone: "ok" } : a ? { label: "已设置，凭据库锁定", detail: "解锁后才会注入。", tone: "warn" } : { label: "未设置", detail: "插件拿不到明文；使用前需要在这里保存。", tone: "muted" };
}
async function ak(a, i, r) {
  return await a(async () => (await i(), !0)) !== !0 ? !1 : (r(), !0);
}
function lk({
  plugin: a,
  name: i,
  stored: r,
  unlocked: o,
  onChanged: d
}) {
  const f = il(), [h, y] = O.useState(""), [p, m] = O.useState(!1), k = nk(r, o), w = `plugin-credential-${a.id}-${i}`.replace(/[^A-Za-z0-9_-]/g, "-");
  async function S() {
    await f.run(() => ll.saveSecret(i, h)) && (y(""), d());
  }
  async function x() {
    await ak(f.run, () => ll.deleteSecret(i), () => {
      m(!1), d();
    });
  }
  return /* @__PURE__ */ s.jsxs("li", { className: "plugin-credential", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "plugin-credential-head", children: [
      /* @__PURE__ */ s.jsx("code", { children: i }),
      /* @__PURE__ */ s.jsx("span", { className: `plugin-credential-state is-${k.tone}`, children: k.label })
    ] }),
    /* @__PURE__ */ s.jsx("p", { className: "plugin-credential-detail", children: k.detail }),
    /* @__PURE__ */ s.jsxs(
      "form",
      {
        className: "plugin-credential-form",
        onSubmit: (A) => {
          A.preventDefault(), S();
        },
        children: [
          /* @__PURE__ */ s.jsx(rd, { label: r ? "替换值" : "凭据值", htmlFor: w, hint: "只保存在增强程序自己的加密库里，不会写回 Kimi Code 配置。", children: /* @__PURE__ */ s.jsx(
            "input",
            {
              id: w,
              className: "input",
              type: "password",
              autoComplete: "new-password",
              spellCheck: !1,
              value: h,
              disabled: f.busy,
              onChange: (A) => y(A.target.value)
            }
          ) }),
          /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
            /* @__PURE__ */ s.jsx(we, { type: "submit", icon: r ? "refresh" : "plus", busy: f.busy, disabled: !h || !o, children: r ? "替换" : "保存" }),
            r ? p ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
              /* @__PURE__ */ s.jsx(we, { variant: "danger", icon: "check", onClick: () => {
                x();
              }, busy: f.busy, children: "确认删除" }),
              /* @__PURE__ */ s.jsx(we, { variant: "quiet", onClick: () => m(!1), children: "取消" })
            ] }) : /* @__PURE__ */ s.jsx(we, { variant: "quiet", icon: "trash", onClick: () => m(!0), disabled: f.busy || !o, children: "删除" }) : null
          ] })
        ]
      }
    ),
    o ? null : /* @__PURE__ */ s.jsx("p", { className: "plugin-credential-detail", children: "解锁凭据库后才能写入或删除。" }),
    f.error ? /* @__PURE__ */ s.jsx(lt, { message: st(f.error), recovery: Ns(f.error), onDismiss: f.clearError }) : null
  ] });
}
function sk({ plugin: a }) {
  const i = ek(a), r = tk(a), o = tl("vault", ll.vault), d = il(), f = il(), [h, y] = O.useState(""), [p, m] = O.useState(!1);
  if (i.length === 0) return null;
  const k = !!o.data?.unlocked, w = o.data?.osKeychain === !0, S = o.data?.osKeychainAvailable === !0, x = o.data?.legacyPasswordVault === !0, A = new Set(o.data?.refs ?? []), B = i.filter((b) => !r.has(b));
  async function X() {
    await d.run(() => ll.unlock(h)) && (y(""), o.reload());
  }
  async function v() {
    await f.run(() => ll.resetVault()) && (m(!1), y(""), o.reload());
  }
  return /* @__PURE__ */ s.jsxs(nl, { title: "凭据", children: [
    /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "这是增强插件声明要用的凭据。明文只在核心，界面只显示是否已设置；添加、替换和删除都在这里完成。" }),
    B.length > 0 ? /* @__PURE__ */ s.jsx(Ot, { tone: "warn", children: /* @__PURE__ */ s.jsxs("p", { children: [
      B.join("、"),
      " 尚未获得凭据权限，增强插件暂时无法读取。卸载后重新安装即可重新授权。"
    ] }) }) : null,
    o.error ? /* @__PURE__ */ s.jsx(lt, { message: st(o.error), recovery: Ns(o.error) }) : null,
    k && w ? /* @__PURE__ */ s.jsx(Ot, { children: /* @__PURE__ */ s.jsx("p", { children: "凭据由系统凭据库自动托管（macOS 钥匙串 / Windows DPAPI），无需再记密码；换机或清空系统钥匙串后才需要重新解锁。" }) }) : null,
    !k && !o.error ? /* @__PURE__ */ s.jsxs(
      "form",
      {
        className: "plugin-credential-unlock",
        onSubmit: (b) => {
          b.preventDefault(), X();
        },
        children: [
          /* @__PURE__ */ s.jsx(
            rd,
            {
              label: x ? "原解锁口令" : "解锁口令",
              htmlFor: "plugin-credential-password",
              hint: x ? S ? "输入一次原口令即可解锁，随后会转入系统凭据库自动托管，以后不再询问。" : "这是旧版密码保护的凭据库。输入原口令解锁；忘记口令可重置。" : S ? "首次设置需至少 12 个字符。设置后会存入系统凭据库，重启时自动解锁。" : "首次设置需至少 12 个字符。口令只在内存中用于解密，重启后需要重新输入。",
              children: /* @__PURE__ */ s.jsx(
                "input",
                {
                  id: "plugin-credential-password",
                  className: "input",
                  type: "password",
                  autoComplete: "current-password",
                  value: h,
                  disabled: d.busy || f.busy,
                  onChange: (b) => y(b.target.value)
                }
              )
            }
          ),
          /* @__PURE__ */ s.jsx("div", { className: "inline-actions", children: /* @__PURE__ */ s.jsx(we, { type: "submit", icon: "lock", busy: d.busy, disabled: h.length < 12 || f.busy, children: x ? S ? "解锁并转为自动托管" : "解锁" : "解锁 / 初始化凭据库" }) }),
          d.error ? /* @__PURE__ */ s.jsx(lt, { message: st(d.error), recovery: Ns(d.error), onDismiss: d.clearError }) : null
        ]
      }
    ) : null,
    !k && !o.error && (x || S) ? p ? /* @__PURE__ */ s.jsxs("div", { className: "plugin-credential-form", role: "group", "aria-label": "重置凭据库确认", children: [
      /* @__PURE__ */ s.jsx("p", { className: "plugin-credential-detail", children: S ? "重置会清空旧凭据库中已加密的全部插件凭据和 Kimi 账号令牌，并删除已保存的账号记录；当前官方登录不会被退出。随后会立即建立一个由系统凭据库托管、已解锁的新库，已保存的内容需要重新填写。" : "重置会清空旧凭据库中已加密的全部插件凭据和 Kimi 账号令牌，并删除已保存的账号记录；当前官方登录不会被退出。随后需要设置一个新的解锁口令，已保存的内容需要重新填写。" }),
      /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
        /* @__PURE__ */ s.jsx(we, { variant: "danger", icon: "check", busy: f.busy, onClick: () => {
          v();
        }, children: "确认重置凭据库" }),
        /* @__PURE__ */ s.jsx(we, { variant: "quiet", disabled: f.busy, onClick: () => m(!1), children: "取消" })
      ] }),
      f.error ? /* @__PURE__ */ s.jsx(
        lt,
        {
          message: st(f.error),
          recovery: Ns(f.error),
          onDismiss: f.clearError
        }
      ) : null
    ] }) : /* @__PURE__ */ s.jsx("div", { className: "inline-actions", children: /* @__PURE__ */ s.jsx(we, { variant: "quiet", icon: "refresh", disabled: d.busy || f.busy, onClick: () => m(!0), children: "忘记旧密码？重置凭据库" }) }) : null,
    /* @__PURE__ */ s.jsx("ul", { className: "plugin-credential-list", children: i.map((b) => /* @__PURE__ */ s.jsx(
      lk,
      {
        plugin: a,
        name: b,
        stored: A.has(b),
        unlocked: k,
        onChanged: () => o.reload()
      },
      b
    )) })
  ] });
}
const Ui = "kimicode-plus.multi-session", vo = [
  { key: "core", label: "核心配置与额度", order: 1 },
  { key: "workflow", label: "对话效率与协作", order: 2 },
  { key: "automation", label: "自动执行与盯盘", order: 3 },
  { key: "diagnostics", label: "排错与防踩坑", order: 4 },
  { key: "appearance", label: "界面与个性", order: 5 }
], ik = new Set(vo.map((a) => a.key)), xm = Object.fromEntries(
  vo.map((a) => [a.key, a.order])
), rk = [
  // 1. 核心配置与额度
  {
    id: "kimicode-plus.monitor",
    category: "core",
    displayName: "Monitor",
    shortDescription: "在左侧栏底部常驻显示 5 小时/每周额度、每日用量和外部余额。",
    entryHint: "左侧栏底部额度看板",
    icon: "usage",
    order: 10
  },
  {
    id: "kimicode-plus.model-config",
    category: "core",
    displayName: "模型能力配置",
    shortDescription: "给各家模型设置识图、思考深度和字数上限，支持一键套用推荐值。",
    entryHint: "设置 → 模型供应商 / 通用",
    icon: "models",
    order: 20
  },
  {
    id: "kimicode-plus.agent-config",
    category: "core",
    displayName: "子代理与权限",
    shortDescription: "设置子代理的模型顺序、思考强度、运行步数上限和危险命令拦截规则。",
    entryHint: "设置 → 智能体与会话",
    icon: "shield",
    order: 30
  },
  {
    id: "kimicode-plus.accounts",
    category: "core",
    displayName: "多账号切换",
    shortDescription: "同时登录多个账号并看剩余额度，撞限时一键切号接着跑当前任务。",
    entryHint: "设置 → 账户 / 头像菜单",
    icon: "lock",
    order: 40
  },
  {
    id: "kimicode-plus.cache-guard",
    category: "core",
    displayName: "缓存保活与续跑",
    shortDescription: "在右侧面板用 1–8 小时滚轮开启单次或常驻缓存保活，支持临期趁热压缩，遇限流暂停时额度刷新优先续跑原任务。",
    entryHint: "右侧面板「缓存保活」",
    icon: "database",
    order: 50
  },
  {
    id: "kimicode-plus.profiles",
    category: "core",
    displayName: "项目配置方案",
    shortDescription: "按不同项目文件夹记住各自常用的模型和权限，切项目时一键套用。",
    entryHint: "右侧面板「项目配置方案」",
    icon: "file",
    order: 60
  },
  // 2. 对话效率与协作
  {
    id: "kimicode-plus.kct",
    category: "workflow",
    displayName: "思考翻译",
    shortDescription: "把英文思考过程自动翻成中文，代码和链接不变，随时可切回原文。",
    entryHint: "回复里的「思考过程」块",
    icon: "chat",
    order: 110
  },
  {
    id: "kimicode-plus.planner",
    category: "workflow",
    displayName: "方案规划",
    shortDescription: "从网页或本地项目整理需求方案，编辑确认后一键交给新对话执行。",
    entryHint: "右侧面板「方案规划」",
    icon: "handoff",
    order: 120
  },
  {
    id: Ui,
    category: "workflow",
    displayName: "会话并排",
    shortDescription: "在一个聊天窗口里最多并排显示 3 个对话，方便边看边对照。",
    entryHint: "顶栏会话信息 → 会话并排",
    icon: "overview",
    order: 130,
    builtinFeature: "multiSession"
  },
  {
    id: "kimicode-plus.snippets",
    category: "workflow",
    displayName: "提示词与收藏",
    shortDescription: "输入框一键插入常用提示词，收藏好回答，还能自动打码导出分享图。",
    entryHint: "输入框工具栏「提示词」",
    icon: "copy",
    order: 140
  },
  {
    id: "kimicode-plus.pass",
    category: "workflow",
    displayName: "临时免确认",
    shortDescription: "在当前会话和目录内限时放行已选的只读操作，随时撤销。测试与构建仍需确认。",
    entryHint: "输入框工具栏「免确认」",
    icon: "check",
    order: 150
  },
  // 3. 自动执行与盯盘
  {
    id: "kimicode-plus.scheduler",
    category: "automation",
    displayName: "定时任务",
    shortDescription: "按设定的时间自动给指定项目发消息干活，电脑关机错过也能补跑。",
    entryHint: "左侧栏「定时任务」",
    icon: "clock",
    order: 210
  },
  {
    id: "kimicode-plus.relay",
    category: "automation",
    displayName: "任务接力",
    shortDescription: "把任务拆成规划、开发、审查等几步，自动按顺序交给不同模型接着做。",
    entryHint: "左侧栏「任务接力」",
    icon: "play",
    order: 220
  },
  {
    id: "kimicode-plus.cockpit",
    category: "automation",
    displayName: "任务总览",
    shortDescription: "一处查看正在跑、等你确认和需要排查的对话，也可以用悬浮小窗看进展。",
    entryHint: "左侧栏「任务总览」",
    icon: "overview",
    order: 230
  },
  {
    id: "kimicode-plus.notifier",
    category: "automation",
    displayName: "消息推送与提示音",
    shortDescription: "任务跑完、报错或等你确认时，推到飞书、钉钉、手机或播放自定义铃声。",
    entryHint: "右侧面板「消息推送」",
    icon: "external",
    order: 240
  },
  // 4. 排错与防踩坑
  {
    id: "kimicode-plus.guard",
    category: "diagnostics",
    displayName: "防卡死提醒",
    shortDescription: "后台体检工具连续失败、任务无进展和缓存命中下滑，给出原因和会话入口。",
    entryHint: "右侧面板「防卡死提醒」",
    icon: "alert",
    order: 310
  },
  {
    id: "kimicode-plus.ledger",
    category: "diagnostics",
    displayName: "实测核对",
    shortDescription: "把 AI 真实跑过的构建测试命令列出来，核对它有没有真测，可导出报告。",
    entryHint: "右侧面板「实测核对」",
    icon: "check",
    order: 320
  },
  {
    id: "kimicode-plus.worktree",
    category: "diagnostics",
    displayName: "分支冲突提醒",
    shortDescription: "多开对话改代码时，自动检查哪些分支改了同一个文件，提前提醒避免覆盖。",
    entryHint: "右侧面板「分支冲突」",
    icon: "link",
    order: 330
  },
  {
    id: "kimicode-plus.diagnostics",
    category: "diagnostics",
    displayName: "MCP 与报错排查",
    shortDescription: "一键检查外部工具是否连得上，把反复重试的一堆报错归成最早的真实原因。",
    entryHint: "右侧面板「报错排查」",
    icon: "search",
    order: 340
  },
  // 5. 界面与个性
  {
    id: "kimicode-plus.tweaks",
    category: "appearance",
    displayName: "外观与皮肤",
    shortDescription: "一键切换内置轻量配色模板与高度自定义主题款式，支持一图生皮、壁纸毛玻璃、宽屏字号微调与皮肤包导入导出。",
    entryHint: "右侧面板「外观与皮肤」 / 扩展设置",
    icon: "settings",
    order: 410
  },
  {
    id: "kimicode-plus.pet",
    category: "appearance",
    displayName: "桌面宠物",
    shortDescription: "窗口里养一只会动的小像素宠，支持导入自定义形象，有审批时举牌提醒。",
    entryHint: "窗口右下角 / 右侧面板",
    icon: "plugins",
    order: 420
  }
], ok = Object.fromEntries(
  rk.map((a) => [a.id, a])
);
function Rt(a, i) {
  const r = ok[a], o = i?.category && ik.has(i.category) ? i.category : null;
  return r ? {
    id: a,
    category: o ?? r.category,
    displayName: r.displayName,
    shortDescription: i?.description?.trim() || r.shortDescription,
    entryHint: i?.entryHint?.trim() || r.entryHint,
    icon: r.icon,
    order: r.order,
    builtinFeature: r.builtinFeature
  } : {
    id: a,
    category: o ?? "other",
    displayName: i?.name?.trim() || a,
    shortDescription: i?.description?.trim() || "本地安装的第三方增强插件。",
    entryHint: i?.entryHint?.trim() || "扩展详情与对应宿主插槽",
    icon: "plugins",
    order: 900
  };
}
function vg(a, i) {
  const r = Rt(a.id, a), o = Rt(i.id, i), d = xm[r.category] ?? 99, f = xm[o.category] ?? 99;
  return d !== f ? d - f : r.order !== o.order ? r.order - o.order : r.displayName.localeCompare(o.displayName, "zh-CN");
}
function Ku(a, i) {
  const r = new Set(
    i.filter((o) => o.state !== "UNINSTALLED" || o.restorable).map((o) => o.id)
  );
  return Object.values(a).filter((o) => o.installed === !1 && !r.has(o.pluginId)).sort(
    (o, d) => vg(
      { id: o.pluginId, category: o.category, name: o.name },
      { id: d.pluginId, category: d.category, name: d.name }
    )
  );
}
function ck(a, i) {
  if (a.installAvailable === !0) {
    const o = a.canApply === !1;
    return {
      canOnlineInstall: !o,
      needsManifestRefresh: !1,
      blocked: o,
      blockedReason: o ? a.cannotApplyReason || "当前环境暂不满足安装条件" : null,
      actionLabel: o ? "暂不可安装" : "安装"
    };
  }
  return i !== "ready" ? {
    canOnlineInstall: !1,
    needsManifestRefresh: !0,
    blocked: !1,
    blockedReason: null,
    actionLabel: "安装"
  } : {
    canOnlineInstall: !1,
    needsManifestRefresh: !1,
    blocked: !0,
    blockedReason: a.cannotApplyReason || "当前环境暂不满足安装条件",
    actionLabel: "暂不可安装"
  };
}
function Sm(a) {
  const i = /* @__PURE__ */ new Map();
  for (const d of a) {
    const f = i.get(d.meta.category) ?? [];
    f.push(d), i.set(d.meta.category, f);
  }
  const r = [];
  for (const d of vo) {
    const f = i.get(d.key);
    f && f.length > 0 && r.push({ key: d.key, label: d.label, items: f });
  }
  const o = i.get("other");
  return o && o.length > 0 && r.push({ key: "other", label: "本地扩展", items: o }), r;
}
function uk(a) {
  const i = [];
  for (const p of a.installedPlugins) {
    const { id: m } = p;
    if (p.state === "UNINSTALLED") {
      p.restorable && i.push({ kind: "restorable-plugin", id: m, meta: Rt(m, p) });
      continue;
    }
    const k = a.updateItems[m], w = Rt(m, {
      ...p,
      category: p.category ?? k?.category,
      entryHint: p.entryHint ?? k?.entryHint
    });
    i.push({ kind: "installed-plugin", id: m, meta: w, plugin: p, update: k });
  }
  for (const p of Ku(a.updateItems, a.installedPlugins)) {
    const m = p.pluginId;
    i.push({ kind: "available-plugin", id: m, meta: Rt(m, p), update: p });
  }
  i.push({
    kind: "builtin-feature",
    id: Ui,
    meta: Rt(Ui),
    enabled: a.multiSessionEnabled
  });
  const r = (p) => p.kind === "installed-plugin" || p.kind === "builtin-feature" && p.enabled, o = i.filter(r).length, d = i.length - o, f = i.filter((p) => !(a.statusFilter === "installed" && !r(p) || a.statusFilter === "available" && r(p) || a.categoryFilter !== "all" && p.meta.category !== a.categoryFilter));
  f.sort(
    (p, m) => vg(
      { id: p.id, category: p.meta.category, name: p.meta.displayName },
      { id: m.id, category: m.meta.category, name: m.meta.displayName }
    )
  );
  const h = Sm(f), y = [];
  for (const p of ["installed", "available"]) {
    const m = f.filter((k) => r(k) === (p === "installed"));
    m.length !== 0 && y.push({
      key: p,
      label: p === "installed" ? "已安装插件" : "未安装插件",
      count: m.length,
      items: m,
      groups: Sm(m)
    });
  }
  return { installedCount: o, availableCount: d, groups: h, sections: y };
}
const Zn = {
  list: null,
  updates: null,
  features: null
};
function dk({ card: a, updateState: i, busy: r, disabled: o, onRestore: d, onInstall: f }) {
  const { id: h, meta: y } = a, p = a.kind === "available-plugin" ? ck(a.update, i) : null, m = p?.actionLabel ?? "恢复内置版", k = p ? `入口：${y.entryHint}` : "来自当前修改版核心 · 恢复后可启用";
  return /* @__PURE__ */ s.jsxs(
    "li",
    {
      className: "plugin-card",
      "data-ekd-plugin-card": h,
      "data-ekd-catalog-plugin": h,
      "data-ekd-card-state": "available",
      "data-ekd-catalog-installable": p?.blocked ? "false" : "true",
      children: [
        /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-top", children: [
          /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-title-wrap", children: [
            /* @__PURE__ */ s.jsx("span", { className: "plugin-card-icon", "aria-hidden": "true", children: /* @__PURE__ */ s.jsx(Ne, { name: y.icon, size: 15 }) }),
            /* @__PURE__ */ s.jsx("strong", { className: "plugin-card-name", title: y.displayName, children: y.displayName })
          ] }),
          /* @__PURE__ */ s.jsx("div", { className: "plugin-card-control", children: /* @__PURE__ */ s.jsx(
            "button",
            {
              type: "button",
              className: "plugin-card-action",
              disabled: o || p?.blocked,
              "aria-label": `${m}：${y.displayName}`,
              title: p?.blockedReason ?? `${m}：${y.displayName}`,
              onClick: () => p ? f(h) : d(h),
              children: r ? p ? "安装中…" : "恢复中…" : m
            }
          ) })
        ] }),
        /* @__PURE__ */ s.jsx("p", { className: "plugin-card-desc", title: y.shortDescription, children: y.shortDescription }),
        /* @__PURE__ */ s.jsx("div", { className: "plugin-card-foot", children: /* @__PURE__ */ s.jsx("span", { className: "plugin-card-entry", title: k, children: k }) })
      ]
    }
  );
}
function fk({ plugin: a, missing: i, disabled: r, onRepair: o }) {
  const [d, f] = O.useState(!1);
  return a.id !== "kimicode-plus.agent-config" || a.version !== "1.0.5" || a.source !== "BUNDLED" || !a.defaultInstalled || !a.official || !a.compatible || i.length !== 1 || i[0] !== "models:write" ? null : /* @__PURE__ */ s.jsxs(Ot, { tone: "warn", children: [
    /* @__PURE__ */ s.jsx("p", { children: "固定子代理的思考强度需要「修改模型配置」权限。" }),
    d ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsxs("p", { children: [
        "将保留本地数据，重新安装当前核心内置的「子代理与权限」，并允许修改模型配置。",
        a.enabled ? "插件会重新启用。" : "插件会保持停用。",
        "未保存的编辑会丢失，请先记下当前选择。"
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
        /* @__PURE__ */ s.jsx(we, { disabled: r, onClick: () => f(!1), children: "取消" }),
        /* @__PURE__ */ s.jsx(we, { variant: "primary", disabled: r, onClick: () => {
          f(!1), o();
        }, children: "确认授权并恢复内置版" })
      ] })
    ] }) : /* @__PURE__ */ s.jsx(we, { disabled: r, onClick: () => f(!0), children: "补齐权限" })
  ] });
}
function pk() {
  return Sa("/plugins/updates/local", { method: "POST", body: {} });
}
function hk({ id: a, revision: i }, r) {
  return Sa("/plugins/updates/local-source", { method: "POST", body: { id: a, revision: i, root: r } });
}
function mk(a, i, r) {
  const { id: o, revision: d, root: f, preview: h } = a;
  return Sa("/plugins/updates/local-apply", {
    method: "POST",
    body: { id: o, revision: d, root: f, packageDigest: h?.packageDigest, capabilities: i, confirmPrivileged: r }
  });
}
function $u({ name: a, limitations: i }) {
  return i?.filter((r) => r.capability === a).map((r) => /* @__PURE__ */ s.jsxs("span", { className: "capability-detail", children: [
    /* @__PURE__ */ s.jsx(id, { tone: "warn", children: "需重新打开 Kimi Code" }),
    " ",
    r.message
  ] }, r.feature));
}
function kg({ title: a, high: i }) {
  return /* @__PURE__ */ s.jsxs("span", { className: "plugin-capability-title", children: [
    /* @__PURE__ */ s.jsx("strong", { children: a }),
    i ? /* @__PURE__ */ s.jsx(id, { tone: "warn", children: "高权限" }) : null
  ] });
}
function xg({ preview: a, granted: i, setGranted: r, confirmed: o, setConfirmed: d, disabled: f, capabilityLabel: h }) {
  const y = a.privilegedCapabilities ?? [];
  return /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("ul", { className: "capability-list", children: a.capabilities.map((p) => {
      const m = h(p), k = y.includes(p);
      return /* @__PURE__ */ s.jsx("li", { children: /* @__PURE__ */ s.jsxs("label", { className: "capability-choice", children: [
        /* @__PURE__ */ s.jsx(
          "input",
          {
            type: "checkbox",
            checked: i.includes(p),
            disabled: f,
            onChange: (w) => {
              r(w.target.checked ? [...i, p] : i.filter((S) => S !== p)), k && d(!1);
            }
          }
        ),
        /* @__PURE__ */ s.jsxs("span", { children: [
          /* @__PURE__ */ s.jsx(kg, { title: m.title, high: k }),
          /* @__PURE__ */ s.jsx("span", { className: "capability-detail", children: m.detail }),
          /* @__PURE__ */ s.jsx($u, { name: p, limitations: a.platformLimitations })
        ] })
      ] }) }, p);
    }) }),
    i.some((p) => y.includes(p)) ? /* @__PURE__ */ s.jsxs(Ot, { tone: "warn", children: [
      /* @__PURE__ */ s.jsx("p", { children: /* @__PURE__ */ s.jsx("strong", { children: "授予高权限前请确认来源" }) }),
      /* @__PURE__ */ s.jsx("p", { children: "高权限允许增强插件直接操作你勾选的宿主功能。请确认你信任插件来源和代码。" }),
      /* @__PURE__ */ s.jsxs("label", { className: "capability-choice", children: [
        /* @__PURE__ */ s.jsx(
          "input",
          {
            type: "checkbox",
            checked: o,
            disabled: f,
            onChange: (p) => d(p.target.checked)
          }
        ),
        /* @__PURE__ */ s.jsx("span", { children: "我信任该插件来源，确认授予上述高权限能力" })
      ] })
    ] }) : null
  ] });
}
function gk({ checking: a, onlineDisabled: i, count: r, checkOnline: o, ...d }) {
  const f = O.useId(), h = O.useRef(null), y = O.useRef(null), [p, m] = O.useState(!1);
  return /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsxs("div", { className: "plugin-update-split", role: "group", "aria-label": "插件更新", children: [
      /* @__PURE__ */ s.jsxs(
        "button",
        {
          type: "button",
          className: "plugins-tool-btn",
          onClick: o,
          disabled: i,
          title: "在线检查 KimiCode+ 官方签名插件",
          children: [
            /* @__PURE__ */ s.jsx(Ne, { name: "refresh", size: 13 }),
            /* @__PURE__ */ s.jsx("span", { children: a ? "检查中…" : "检查更新" }),
            r > 0 ? /* @__PURE__ */ s.jsx("span", { className: "plugin-update-dot", "aria-label": `有 ${r} 个更新` }) : null
          ]
        }
      ),
      /* @__PURE__ */ s.jsx(
        "button",
        {
          type: "button",
          className: "plugins-tool-btn",
          "aria-label": "更多更新方式",
          title: "更多更新方式",
          disabled: d.disabled,
          ref: h,
          popoverTarget: f,
          children: /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 14 })
        }
      ),
      /* @__PURE__ */ s.jsx(
        "div",
        {
          popover: "auto",
          id: f,
          className: "plugin-update-popover",
          ref: y,
          onToggle: (k) => {
            k.currentTarget.matches(":popover-open") && k.currentTarget.querySelector("button")?.focus();
          },
          onKeyDown: (k) => {
            k.key === "Escape" && (k.preventDefault(), k.stopPropagation(), y.current?.hidePopover(), h.current?.focus());
          },
          children: /* @__PURE__ */ s.jsxs("button", { type: "button", className: "plugins-tool-btn", disabled: d.disabled, onClick: () => {
            y.current?.hidePopover(), m(!0);
          }, children: [
            /* @__PURE__ */ s.jsx(Ne, { name: "download", size: 14 }),
            "本地更新"
          ] })
        }
      )
    ] }),
    p ? /* @__PURE__ */ s.jsx(bk, { ...d, onClose: () => {
      m(!1), h.current?.focus();
    } }) : null
  ] });
}
function yk(a) {
  return a.problem ? a.problem : a.root ? a.changed ? a.preview?.version === a.version ? "同版本 · 内容有变化" : "可更新" : "内容一致" : "首次使用，请选择插件文件夹";
}
function bk({ disabled: a, pick: i, capabilityLabel: r, onChange: o, onClose: d }) {
  const f = O.useRef(null), h = O.useId(), y = tl("plugins/updates/local", pk), [p, m] = O.useState(null), [k, w] = O.useState(""), [S, x] = O.useState(""), [A, B] = O.useState(null), [X, v] = O.useState([]), [b, E] = O.useState(!1), [T, U] = O.useState(null), [N, C] = O.useState(""), z = a || !!p || y.loading, $ = y.error ? [] : y.data?.items ?? [], F = $.filter((R) => R.changed && !R.problem), D = $.filter((R) => R.problem), Z = $.filter((R) => !R.root && !R.problem), L = $.filter((R) => R.root && !R.changed && !R.problem), _ = A?.preview, H = _?.privilegedCapabilities ?? [], q = X.some((R) => H.includes(R));
  O.useEffect(() => {
    const R = f.current;
    return R.showModal(), () => R.close();
  }, []);
  function I() {
    p || (A ? (B(null), w("")) : (f.current?.close(), d()));
  }
  async function M(R, Y) {
    if (!z) {
      m(R.id), w(""), x("");
      try {
        const P = Y ? await i?.(Y) : N.trim();
        if (!P) return;
        await hk(R, P), U(null), x(`已记住「${R.name}」的更新来源`), await y.reload();
      } catch (P) {
        w(st(P));
      } finally {
        m(null);
      }
    }
  }
  async function se(R) {
    if (!z) {
      if (w(""), x(""), U(null), R.review && !A) {
        B(R), v(R.granted ?? []), E(!1);
        return;
      }
      m(R.id);
      try {
        const Y = await mk(R, R.review ? X : void 0, q && b);
        x(`「${Y.name}」已更新，${Y.enabled ? "已重新启用" : "保持停用"}`);
      } catch (Y) {
        w(st(Y));
      } finally {
        B(null);
        try {
          await Promise.all([y.reload(), o()]);
        } catch (Y) {
          w(st(Y));
        } finally {
          m(null);
        }
      }
    }
  }
  function ue(R, Y) {
    return Y.length ? /* @__PURE__ */ s.jsxs("section", { className: "local-update-group", children: [
      /* @__PURE__ */ s.jsxs("h4", { children: [
        R,
        " · ",
        Y.length
      ] }),
      Y.map((P) => /* @__PURE__ */ s.jsxs("div", { className: "local-update-row", "data-local-plugin": P.id, children: [
        /* @__PURE__ */ s.jsxs("div", { className: "local-update-line", children: [
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsx("strong", { children: P.name }),
            /* @__PURE__ */ s.jsxs("span", { className: "local-update-version", children: [
              P.version,
              P.preview && P.preview.version !== P.version ? ` → ${P.preview.version}` : ""
            ] }),
            /* @__PURE__ */ s.jsx("div", { className: P.problem ? "local-update-error" : "", children: yk(P) })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { className: "local-update-actions", children: [
            /* @__PURE__ */ s.jsx("button", { type: "button", className: "plugins-tool-btn", disabled: z, onClick: () => {
              C(P.root ?? ""), U(T === P.id ? null : P.id), w("");
            }, "aria-expanded": T === P.id, children: P.root ? "更换来源" : "选择来源" }),
            P.changed && !P.problem ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "plugins-tool-btn is-primary", disabled: z, onClick: () => {
              se(P);
            }, children: p === P.id ? "处理中…" : P.review ? "核对并更新" : "更新" }) : null
          ] })
        ] }),
        T === P.id ? /* @__PURE__ */ s.jsxs("div", { className: "local-update-source", children: [
          /* @__PURE__ */ s.jsx(
            "input",
            {
              className: "input",
              "aria-label": "本地插件路径",
              placeholder: "插件文件夹或 ZIP 路径",
              value: N,
              disabled: z,
              onChange: (W) => C(W.target.value)
            }
          ),
          /* @__PURE__ */ s.jsxs("div", { className: "local-update-actions", children: [
            i ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
              /* @__PURE__ */ s.jsx(we, { disabled: z, onClick: () => {
                M(P, "directory");
              }, children: "选择文件夹" }),
              /* @__PURE__ */ s.jsx(we, { disabled: z, onClick: () => {
                M(P, "zip");
              }, children: "选择 ZIP" })
            ] }) : null,
            /* @__PURE__ */ s.jsx(we, { disabled: z || !N.trim(), onClick: () => {
              M(P);
            }, children: "使用此路径" })
          ] })
        ] }) : P.root ? /* @__PURE__ */ s.jsx("div", { className: "local-update-path", title: P.root, children: P.root }) : null
      ] }, P.id))
    ] }) : null;
  }
  return /* @__PURE__ */ s.jsxs(
    "dialog",
    {
      ref: f,
      "aria-labelledby": h,
      className: "plugin-modal-card plugin-local-dialog",
      onCancel: (R) => {
        R.preventDefault(), I();
      },
      children: [
        /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-head", children: [
          /* @__PURE__ */ s.jsx("span", { className: "plugin-modal-icon", children: /* @__PURE__ */ s.jsx(Ne, { name: "download", size: 17 }) }),
          /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-heading", children: [
            /* @__PURE__ */ s.jsx("h3", { id: h, children: A ? `更新「${A.name}」` : "本地更新" }),
            /* @__PURE__ */ s.jsx("span", { className: "plugin-modal-sub", children: A ? A.id : "比较已安装插件和本地文件，版本号相同也会检查。" })
          ] })
        ] }),
        k || y.error ? /* @__PURE__ */ s.jsx(lt, { message: k || st(y.error) }) : null,
        S ? /* @__PURE__ */ s.jsx("div", { className: "local-update-success", role: "status", children: S }) : null,
        A && _ ? /* @__PURE__ */ s.jsxs("div", { className: "local-update-body", children: [
          /* @__PURE__ */ s.jsxs("p", { className: "plugin-modal-desc", children: [
            A.version,
            " → ",
            _.version,
            " · 更新后",
            A.enabled ? "重新启用" : "保持停用"
          ] }),
          /* @__PURE__ */ s.jsx("p", { className: "local-update-path", children: A.root }),
          /* @__PURE__ */ s.jsxs(Ot, { tone: "warn", children: [
            A.bundled ? /* @__PURE__ */ s.jsx("p", { children: "更新后切换为本地版，内置版的私有数据和凭据会分开保管。" }) : null,
            /* @__PURE__ */ s.jsx("p", { children: "插件代码会在桌面界面运行。请核对来源，勾选你愿意授予的权限。" })
          ] }),
          _.capabilities.length > 0 ? /* @__PURE__ */ s.jsxs("div", { className: "local-update-line", children: [
            /* @__PURE__ */ s.jsxs("span", { children: [
              "已勾选 ",
              X.length,
              " / ",
              _.capabilities.length,
              " 项权限",
              X.length < _.capabilities.length ? "，未授权的功能将不可用。" : ""
            ] }),
            /* @__PURE__ */ s.jsx(we, { disabled: z, onClick: () => {
              v(X.length === _.capabilities.length ? [] : _.capabilities), E(!1);
            }, children: X.length === _.capabilities.length ? "取消全选" : "全选权限" })
          ] }) : null,
          /* @__PURE__ */ s.jsx(
            xg,
            {
              preview: _,
              granted: X,
              setGranted: v,
              confirmed: b,
              setConfirmed: E,
              disabled: z,
              capabilityLabel: r
            }
          )
        ] }, A.id) : /* @__PURE__ */ s.jsxs("div", { className: "local-update-body", "aria-busy": y.loading, children: [
          y.loading ? /* @__PURE__ */ s.jsx("p", { role: "status", children: "正在检查本地文件…" }) : null,
          y.data?.warnings?.map((R) => /* @__PURE__ */ s.jsx("p", { className: "local-update-error", children: R }, R)),
          !y.loading && !y.error && !$.length ? /* @__PURE__ */ s.jsx("p", { children: "还没有已安装的插件。请先通过「本地安装」添加。" }) : null,
          ue("可更新", F),
          ue("需要处理", D),
          ue("待关联", Z),
          ue("已是最新", L)
        ] }, "list"),
        /* @__PURE__ */ s.jsx("div", { className: "plugin-modal-actions", children: A ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsx(we, { variant: "quiet", disabled: !!p, onClick: I, children: "返回" }),
          /* @__PURE__ */ s.jsx(we, { variant: "primary", busy: !!p, disabled: z || q && !b, onClick: () => {
            se(A);
          }, children: _?.capabilities.length ? `授予 ${X.length} 项权限并更新` : "确认更新" })
        ] }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsx(we, { icon: "refresh", disabled: z, onClick: () => {
            x(""), w(""), U(null), y.reload();
          }, children: "重新检查" }),
          /* @__PURE__ */ s.jsx(we, { variant: "primary", disabled: !!p, onClick: I, children: "完成" })
        ] }) })
      ]
    }
  );
}
function wm({ error: a }) {
  return a ? /* @__PURE__ */ s.jsx(lt, { message: a instanceof Error ? a.message : String(a), recovery: Ns(a) }) : null;
}
function vk(a) {
  const [i, r] = O.useState(null), [o, d] = O.useState(""), f = O.useCallback(async () => {
    d("");
    try {
      const h = a.activeSession();
      r(await a.request("bootstrap", h ? { sourceSessionId: h } : {}));
    } catch (h) {
      d(Tt(h));
    }
  }, [a]);
  return O.useEffect(() => {
    f();
  }, [f]), { boot: i, error: o, reload: f };
}
const kk = new Intl.DateTimeFormat("zh-CN", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: !1
});
function xk(a) {
  if (a == null || a === "") return null;
  if (a instanceof Date) return Number.isNaN(a.getTime()) ? null : a;
  if (typeof a == "number") {
    const o = new Date(a);
    return Number.isNaN(o.getTime()) ? null : o;
  }
  if (typeof a != "string") return null;
  const i = a.trim();
  if (!i) return null;
  if (/^\d{10,13}$/.test(i)) {
    const o = Number(i), d = new Date(i.length === 10 ? o * 1e3 : o);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const r = new Date(i);
  return Number.isNaN(r.getTime()) ? null : r;
}
function As(a) {
  const i = xk(a);
  return i ? kk.format(i).replace(/\//g, "-") : "UNKNOWN";
}
function Sk(a) {
  return !Number.isFinite(a) || a < 0 ? "UNKNOWN" : a < 1024 ? `${a} B` : a < 1024 * 1024 ? `${(a / 1024).toFixed(1)} KB` : `${(a / (1024 * 1024)).toFixed(2)} MB`;
}
const wk = {
  OK: "正常",
  READY: "就绪",
  DELIVERED: "已送达",
  COMPLETE: "已完成",
  AVAILABLE: "可用",
  ENABLED: "已启用",
  ENABLE: "启用",
  SUCCESS: "成功",
  DISABLED: "已停用",
  BLOCKED: "需显式启用",
  ENABLING: "启用中",
  UNAVAILABLE: "不可用",
  CHANGED: "已变化",
  UNVERIFIED: "未验证",
  UNKNOWN: "未知",
  TIMEOUT: "超时未确认",
  OCCUPIED: "占用未确认",
  EMPTY: "空回执",
  PANIC: "模拟崩溃",
  FAILED: "失败",
  FAULTED: "故障",
  REJECTED: "已拒绝",
  FAULT: "故障",
  ERROR: "错误",
  INFLIGHT: "提交中",
  PENDING: "待提交",
  PAIRING: "配对中",
  STREAMING: "生成中",
  PARTIAL: "部分数据",
  MOCK: "Mock",
  ACTIVE: "活动中",
  DISABLE: "停用"
};
function jm(a) {
  return a ? wk[a.toUpperCase()] ?? a : "UNKNOWN";
}
function jk(a) {
  switch ((a ?? "").toUpperCase()) {
    case "OK":
    case "READY":
    case "DELIVERED":
    case "COMPLETE":
    case "AVAILABLE":
    case "ENABLED":
    case "SUCCESS":
      return "success";
    case "UNKNOWN":
    case "TIMEOUT":
    case "OCCUPIED":
    case "EMPTY":
    case "CHANGED":
    case "UNVERIFIED":
    case "PARTIAL":
    case "PENDING":
      return "warn";
    case "FAILED":
    case "FAULTED":
    case "PANIC":
    case "ERROR":
    case "UNAVAILABLE":
      return "danger";
    case "INFLIGHT":
    case "STREAMING":
    case "PAIRING":
      return "info";
    default:
      return "neutral";
  }
}
function Nk(a, i) {
  return a.flatMap((r) => {
    const o = i[r.id];
    return r.state !== "UNINSTALLED" && o?.updateAvailable && o.canApply ? [{ plugin: r, update: o }] : [];
  });
}
async function Ak(a, i, r) {
  const o = [], d = [];
  for (const [f, h] of a.entries()) {
    r?.(f, a.length, h);
    try {
      await i(h), o.push(h);
    } catch (y) {
      d.push({
        id: h.plugin.id,
        name: h.plugin.name || h.plugin.id,
        message: y instanceof Error ? y.message : String(y)
      });
    }
  }
  return { succeeded: o, failed: d, total: a.length };
}
const Ek = {
  "metrics:read": { title: "读取缓存与用量指标", detail: "缓存命中、Token 速度、会话用量汇总；不含会话正文。" },
  "sessions:read": { title: "读取会话列表与内容", detail: "可看到你的会话标题和消息内容。" },
  "sessions:send": { title: "向会话发送消息", detail: "会以插件身份向指定会话发送消息，并写入活动记录。" },
  "config:read": { title: "读取 Kimi Code 配置", detail: "读取本机 Kimi Code 的配置项。" },
  "config:write": { title: "修改 Kimi Code 配置", detail: "可以直接改动本机 Kimi Code 配置，每次修改都会记录。" },
  "ui:sidebar": { title: "在侧栏显示内容", detail: "在官方侧栏底部挂载插件自己的界面。" },
  "ui:settings": { title: "在增强插件页提供设置", detail: "在增强插件详情里增加一个设置子页。" },
  "ui:thinking": { title: "装饰思考内容块", detail: "可以读取并改写思考块的显示。" },
  "ui:message": { title: "装饰消息块", detail: "可以读取并改写消息块的显示。" },
  "ui:entry": { title: "在会话信息中显示入口", detail: "在会话信息的「可打开」和右侧面板列表添加快捷入口。" },
  "ui:sidebar-nav": { title: "在左侧栏显示入口", detail: "在左侧栏「新建会话」下方添加导航入口。" },
  "ui:main-area": { title: "在主聊天区打开界面", detail: "在主聊天区打开增强插件专属分栏或整页界面。" },
  "ui:right-panel": { title: "在右侧面板打开标签页", detail: "在右侧面板打开增强插件标签页。" },
  "ui:layout": { title: "调整宿主布局", detail: "可为插件界面调整侧栏和面板布局。" },
  "sessions:approve": { title: "处理会话审批", detail: "可向等待审批的会话提交批准或拒绝决定。" },
  "sessions:abort": { title: "停止会话运行", detail: "可中断指定会话的当前运行。" },
  "sessions:history": { title: "读取会话历史与审批记录", detail: "可翻页读取消息和审批记录。" },
  attachments: { title: "选择和发送附件", detail: "可选择本地文件、暂存附件并将它们发送至会话。" },
  "browser:view": { title: "控制内置浏览器视图", detail: "可在自己的浏览器视图中打开网页、导航并读取页面内容。" },
  "planner:run": { title: "运行规划器", detail: "可创建和管理规划线程、发送提示词并处理其审批。" },
  handoff: { title: "向会话交接内容", detail: "可把内容提交给已有会话或创建新的会话。" },
  commands: { title: "注册和调用增强插件命令", detail: "可注册自己的命令并调用其他增强插件公开的命令。" },
  "models:read": { title: "读取可用模型列表", detail: "读取官方已配置的模型与推理强度选项。" },
  "schedule:manage": { title: "管理定时任务", detail: "创建、启停、立即运行和删除定时任务，查看运行记录与未读状态。" },
  "ui:floating": { title: "显示悬浮层界面", detail: "在窗口顶层悬浮层展示插件组件，停用后自动回收。" },
  "ui:settings-slot": { title: "挂载到官方设置分区", detail: "在官方设置对应分区添加插件配置区，结构变化时自动回落到 KimiCode+ 设置页。" },
  "ui:composer-toolbar": { title: "在输入框工具栏添加操作", detail: "在官方聊天输入框工具栏中显示插件快捷操作。" },
  "ui:provider-form": { title: "扩展模型供应商表单", detail: "在官方模型供应商配置表单中注入增强字段与操作。" },
  "recovery:manage": { title: "管理额度恢复与自动续跑", detail: "查看和监听额度恢复状态，并在条件满足时触发检查。" },
  "accounts:read": { title: "读取账号与额度状态", detail: "查看多账号列表、活跃状态与额度余量。" },
  "accounts:manage": { title: "切换账号与管理待切号队列", detail: "发起切号预检、切换账号或取消挂起的切号任务。" },
  "mcp:probe": { title: "检测 MCP 服务连通性", detail: "对已配置的 MCP 服务发起诊断与连通测试。" },
  "automation:manage": { title: "管理自动化策略", detail: "读取和调整空闲保活、续跑等自动化策略。" },
  "config:agent:write": { title: "修改智能体与子代理配置", detail: "调整子代理模型池、权限规则等智能体相关配置。" },
  "models:write": { title: "修改模型配置", detail: "更新供应商下的模型参数与能力配置。" },
  "storage:blob": { title: "使用增强插件二进制文件存储", detail: "在配额隔离目录内读写图片、音频等插件私有二进制资源。" },
  "ui:hud": { title: "打开置顶迷你监视条", detail: "打开悬浮置顶的迷你监视窗口展示会话态势与快捷审批。" },
  "workspace:read": { title: "只读检查 Git 工作树与文件冲突", detail: "只读查询当前仓库的 Git worktree 列表与跨会话改动文件重叠情况，不修改仓库。" },
  storage: { title: "读写插件本地数据", detail: "仅该插件可读写的隔离本地键值数据。" }
};
function Wr(a) {
  if (a === "net:https")
    return { title: "高风险 · 访问任意公网 HTTPS 服务", detail: "插件可经核心代理向公网 HTTPS 端点发送内容。配置自定义端点之前，请确认接收方可信。" };
  if (a.startsWith("net:")) {
    const i = a.slice(4);
    return i === "localhost" || i === "127.0.0.1" || i === "::1" ? { title: "高风险 · 访问本机服务", detail: `插件可经核心代理连接 ${i} 上的端口。配置端点之前，请确认对应服务可信。` } : { title: `访问 ${i}`, detail: `经核心代理访问 ${i} 的网络请求；其他主机一律拒绝。` };
  }
  return a.startsWith("credentials:") ? { title: `使用凭据 ${a.slice(12)}`, detail: "在出站请求中由核心注入凭据明文，增强插件本身拿不到明文。" } : Ek[a] ?? { title: a, detail: "未识别的能力，请核对增强插件清单。" };
}
function Nm({ host: a }) {
  const i = il(), [r, o] = O.useState(!1);
  O.useEffect(() => {
    if (!r) return;
    const f = window.setTimeout(() => o(!1), 25e3);
    return () => window.clearTimeout(f);
  }, [r]);
  async function d() {
    (await i.run(() => hg(a)))?.reopening && o(!0);
  }
  return /* @__PURE__ */ s.jsxs(Ot, { tone: "warn", children: [
    /* @__PURE__ */ s.jsx("p", { children: "需要从 KimiCode+ 入口重新打开 Kimi Code。会话运行中请先等它结束。" }),
    /* @__PURE__ */ s.jsx(we, { onClick: () => {
      d();
    }, busy: i.busy, disabled: r, children: r ? "正在重新打开…" : "立即重新打开" }),
    i.error ? /* @__PURE__ */ s.jsx("p", { role: "alert", children: st(i.error) }) : null
  ] });
}
function Am({ upstream: a }) {
  const { upstreamRepo: i, upstreamUrl: r, upstreamCommit: o, upstreamLicense: d } = a;
  return !i && !r && !o && !d ? a.upstream ? /* @__PURE__ */ s.jsxs("p", { className: "panel-note", children: [
    "上游仓库及许可信息 · ",
    a.upstream
  ] }) : null : /* @__PURE__ */ s.jsxs("div", { className: "plugin-upstream", children: [
    i || r ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "基于上游开源仓库改编适配" }) : null,
    /* @__PURE__ */ s.jsxs("dl", { className: "rail-facts", children: [
      i || r ? /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("dt", { children: "上游仓库" }),
        /* @__PURE__ */ s.jsx("dd", { children: r ? /* @__PURE__ */ s.jsx("a", { href: r, target: "_blank", rel: "noopener noreferrer", children: i || r }) : i })
      ] }) : null,
      o ? /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("dt", { children: "基线 commit" }),
        /* @__PURE__ */ s.jsx("dd", { children: /* @__PURE__ */ s.jsx("code", { title: o, children: o.slice(0, 8) }) })
      ] }) : null,
      d ? /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("dt", { children: "上游许可证" }),
        /* @__PURE__ */ s.jsx("dd", { children: d })
      ] }) : null
    ] })
  ] });
}
function Tk({ plugin: a }) {
  const [i, r] = O.useState(null), o = O.useId(), d = `${a.version}/${a.updatedAt ?? ""}`, f = tl(`plugins/legal/${a.id}/${a.installedAt ?? ""}/${d}`, () => Ge.pluginLegal(a.id), { enabled: i !== null }), h = i === "notice", y = h ? f.data?.noticeText : f.data?.licenseText, p = h ? f.data?.noticeTruncated : f.data?.licenseTruncated, m = h ? f.data?.noticeFile || "NOTICE" : "LICENSE";
  return /* @__PURE__ */ s.jsxs("div", { className: "plugin-legal", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
      /* @__PURE__ */ s.jsx(we, { "aria-expanded": i === "license", "aria-controls": o, onClick: () => r(i === "license" ? null : "license"), children: "查看 LICENSE" }),
      a.hasNotice ? /* @__PURE__ */ s.jsx(we, { "aria-expanded": h, "aria-controls": o, onClick: () => r(h ? null : "notice"), children: "查看 NOTICE" }) : null
    ] }),
    /* @__PURE__ */ s.jsx("div", { id: o, hidden: !i, children: i ? f.loading ? /* @__PURE__ */ s.jsx(Ii, { rows: 2, cols: 1 }) : f.error ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx(lt, { message: st(f.error) }),
      /* @__PURE__ */ s.jsx(we, { icon: "refresh", onClick: f.reload, children: "重新读取" })
    ] }) : y ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      p ? /* @__PURE__ */ s.jsxs("p", { className: "panel-note", children: [
        m,
        " 超过 128 KiB，此处显示文件开头。"
      ] }) : null,
      /* @__PURE__ */ s.jsx("pre", { className: "plugin-legal-text", tabIndex: 0, "aria-label": m, children: y })
    ] }) : /* @__PURE__ */ s.jsxs("p", { className: "panel-note", children: [
      m,
      " 没有可显示的内容。"
    ] }) : null })
  ] });
}
const _k = "kimicode-plus.kct", Ck = "kimicode-plus.monitor";
function Dk(a) {
  return a.state !== "UNINSTALLED" && a.state !== "CORRUPT" && !!(a.compatible || a.enabled);
}
function Rk(a) {
  return !("has" in a.quickBusyIds ? a.quickBusyIds.has(a.pluginId) : a.quickBusyIds.includes(a.pluginId)) && a.updatingPluginId !== a.pluginId;
}
function Mk(a) {
  return a.quickBusyIds.includes(a.pluginId) || a.updatingPluginId === a.pluginId || !!a.detailBusyForPlugin || !a.enabled && a.safeMode;
}
function Ok(a) {
  let i = !1, r = !1;
  const o = (d, f) => {
    d && a.reloadPlugins(), f && a.reloadUpdates();
  };
  return {
    notify(d) {
      if (a.isBusy()) {
        i = !0, d && (r = !0);
        return;
      }
      const f = d || r;
      i = !1, r = !1, o(!0, f);
    },
    flushIfIdle() {
      if (a.isBusy() || !i && !r) return;
      const d = i, f = r;
      i = !1, r = !1, o(d, f);
    },
    hasPending() {
      return i || r;
    }
  };
}
function Em(a) {
  return a instanceof Rn && a.code === "PLUGIN_MIGRATION_REQUIRED";
}
const Lk = {
  INSTALL: "安装",
  ENABLE: "启用",
  DISABLE: "停用",
  UNINSTALL: "卸载",
  UPGRADE: "升级",
  RESTORE: "恢复",
  LOG: "运行日志",
  ERROR: "插件日志",
  SESSIONS_SEND: "发送会话",
  CONFIG_WRITE: "修改配置",
  NETWORK: "网络请求",
  CORRUPT: "异常停用",
  VERSION_BLOCKED: "版本门禁",
  ENABLE_BLOCKED: "门禁拦截",
  SAFE_MODE: "安全模式",
  CREDENTIAL: "凭据"
}, Tm = {
  ENABLED: "已启用",
  DISABLED: "已停用",
  BLOCKED: "已阻止启用",
  FAULTED: "出错",
  CORRUPT: "文件异常",
  INCOMPATIBLE: "未在此版本验证",
  UNINSTALLED: "已卸载"
}, zk = {
  PLUGIN_ACTIVATION_FAILED: "增强插件启动失败",
  PLUGIN_MOUNT_FAILED: "增强插件界面挂载失败",
  PLUGIN_DECORATE_FAILED: "增强插件装饰宿主内容失败",
  PLUGIN_EVENT_FAILED: "增强插件处理事件失败",
  PLUGIN_EVENT_POLL_FAILED: "增强插件事件订阅中断",
  PLUGIN_SETTINGS_FAILED: "增强插件设置页加载失败",
  RENDERER_ERROR: "增强插件运行时报错"
};
function Uk(a) {
  const i = a.trim(), r = /^([A-Z][A-Z0-9_]{2,}):\s*([\s\S]*)$/.exec(i);
  if (!r)
    return { title: i || "增强插件已停止", detail: i, code: null };
  const o = r[1] ?? "", d = (r[2] ?? "").trim() || i;
  return {
    title: zk[o] ?? "增强插件已停止",
    detail: d,
    code: o || null
  };
}
function Bk({ reason: a }) {
  const i = Uk(a);
  return /* @__PURE__ */ s.jsxs("div", { className: "notice notice-error", role: "alert", children: [
    /* @__PURE__ */ s.jsx(Ne, { name: "alert", size: 18 }),
    /* @__PURE__ */ s.jsxs("div", { className: "notice-copy", children: [
      /* @__PURE__ */ s.jsx("strong", { children: i.title }),
      i.detail && i.detail !== i.title ? /* @__PURE__ */ s.jsx("p", { children: i.detail }) : null,
      /* @__PURE__ */ s.jsx("p", { className: "notice-recovery", children: "增强插件已停用。修正文件或更换增强插件后可以重新启用。" }),
      i.code ? /* @__PURE__ */ s.jsxs("details", { className: "notice-diagnostics", children: [
        /* @__PURE__ */ s.jsx("summary", { children: "诊断信息" }),
        /* @__PURE__ */ s.jsx("code", { children: a })
      ] }) : null
    ] })
  ] });
}
function Ik({
  plugin: a,
  onRevisionMismatch: i
}) {
  const r = O.useRef(null), o = O.useRef(i);
  o.current = i;
  const [d, f] = O.useState("loading"), h = O.useRef(d);
  h.current = d;
  const [y, p] = O.useState(""), [m, k] = O.useState(0), w = (a.capabilities ?? []).join(",");
  return O.useEffect(() => {
    const S = fo(), x = r.current;
    if (!S || !x) {
      f("unavailable");
      return;
    }
    const A = new AbortController();
    let B = !1, X = null, v = null;
    return f("loading"), p(""), S.mountSettings(a.id, x, {
      signal: A.signal,
      version: a.version,
      updatedAt: a.updatedAt,
      capabilities: a.capabilities
    }).then((b) => {
      if (B || A.signal.aborted) {
        b();
        return;
      }
      X = b, f("ready");
    }).catch((b) => {
      if (B || A.signal.aborted) return;
      const E = b?.code, T = o.current;
      if (E === "PLUGIN_REVISION_MISMATCH" && T) {
        const U = b instanceof Error ? b.message : String(b);
        Promise.resolve().then(() => T()).catch(() => {
        }).finally(() => {
          B || A.signal.aborted || (v = setTimeout(() => {
            v = null, !(B || A.signal.aborted) && (f("failed"), p(U));
          }, 50));
        });
        return;
      }
      f("failed"), p(b instanceof Error ? b.message : String(b));
    }), () => {
      B = !0, v !== null && (clearTimeout(v), v = null), A.abort(), X?.();
    };
  }, [a.id, a.version, a.updatedAt, w, m]), O.useEffect(() => {
    const S = fo();
    if (!S?.subscribe) return;
    let x = !0, A = !1, B = !1, X = "", v = null;
    const b = S.subscribe(() => {
      if (!x || A) return;
      const E = S.list?.()?.find((z) => z.id === a.id);
      if (!E || !E.enabled) {
        B = !0, X = "";
        return;
      }
      const T = Array.isArray(E.capabilities) ? E.capabilities.join(",") : w, U = !!(E.version && E.version !== a.version || E.updatedAt && E.updatedAt !== a.updatedAt || T !== w), N = `${E.version || a.version}|${E.updatedAt || a.updatedAt}|${T}`;
      if (U) {
        if (X === N) return;
        X = N, B = !1;
      } else {
        if (!B || h.current !== "failed") return;
        B = !1;
      }
      A = !0, v !== null && (clearTimeout(v), v = null), f("loading"), p("");
      const C = o.current;
      Promise.resolve().then(() => C?.()).catch(() => {
      }).finally(() => {
        if (A = !1, !!x) {
          if (!U) {
            k((z) => z + 1);
            return;
          }
          v = setTimeout(() => {
            v = null, x && (f("failed"), p("插件版本已更新，请重新打开设置页"));
          }, 50);
        }
      });
    });
    return () => {
      x = !1, v !== null && (clearTimeout(v), v = null), b();
    };
  }, [a.id, a.version, a.updatedAt, w]), /* @__PURE__ */ s.jsxs("section", { className: "plugin-settings-section", "aria-label": "增强插件设置", children: [
    /* @__PURE__ */ s.jsx("div", { className: "plugin-section-head", children: /* @__PURE__ */ s.jsx("h3", { children: "设置" }) }),
    d === "unavailable" ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "增强插件设置只在 Kimi Code 宿主内可用。当前页面没有运行增强插件运行时。" }) : d === "loading" ? /* @__PURE__ */ s.jsx(Ii, { rows: 2, cols: 1 }) : d === "failed" ? /* @__PURE__ */ s.jsx(lt, { message: y || "增强插件设置页加载失败。", recovery: "停用再启用增强插件后重试；仍然失败时检查增强插件文件是否为最新版本。" }) : null,
    /* @__PURE__ */ s.jsx("div", { className: "ekdp-settings-mount", ref: r, hidden: d !== "ready" })
  ] });
}
function qk(a) {
  const r = a.report !== null && (!a.confirmResult || a.report !== a.confirmReportSnapshot) ? a.report : a.confirmResult?.report ?? a.report ?? null;
  return r ? r.needsConfirmation ? {
    state: r,
    mode: "confirm",
    reappeared: !!r.migrated,
    showConfirmMessage: !1
  } : a.pluginEnabled ? { state: r, mode: "hidden", reappeared: !1, showConfirmMessage: !1 } : r.migrated ? {
    state: r,
    mode: "migrated",
    reappeared: !1,
    showConfirmMessage: !!a.confirmResult?.message
  } : { state: r, mode: "hidden", reappeared: !1, showConfirmMessage: !1 } : a.pluginEnabled ? { state: null, mode: "hidden", reappeared: !1, showConfirmMessage: !1 } : a.loading ? { state: null, mode: "loading", reappeared: !1, showConfirmMessage: !1 } : a.hasError ? { state: null, mode: "error", reappeared: !1, showConfirmMessage: !1 } : { state: null, mode: "hidden", reappeared: !1, showConfirmMessage: !1 };
}
function Hk(a, i, r) {
  const o = () => {
    r();
  }, d = () => {
    i.visibilityState === "visible" && r();
  };
  return a.addEventListener("focus", o), i.addEventListener("visibilitychange", d), () => {
    a.removeEventListener("focus", o), i.removeEventListener("visibilitychange", d);
  };
}
function Gk({ pluginEnabled: a = !1, onMigrated: i }) {
  const r = tl("plugins/kct/migration", () => Ge.plugins.kctMigration()), o = il(), [d, f] = O.useState(null), h = O.useRef(a);
  O.useEffect(() => Hk(window, document, r.reload), [r.reload]), O.useEffect(() => {
    h.current !== a && (h.current = a, r.reload());
  }, [a, r.reload]);
  const y = qk({
    report: r.data,
    confirmResult: d?.result ?? null,
    confirmReportSnapshot: d?.reportSnapshot ?? null,
    pluginEnabled: a,
    loading: r.loading,
    hasError: !!r.error
  }), p = y.state;
  async function m() {
    const k = r.data, w = await o.run(() => Ge.plugins.confirmKctMigration());
    w && (f({ result: w, reportSnapshot: k }), r.reload(), i?.());
  }
  return y.mode === "loading" ? /* @__PURE__ */ s.jsx(nl, { title: "独立版迁移", children: /* @__PURE__ */ s.jsx(Ii, { rows: 2, cols: 1 }) }) : y.mode === "error" ? /* @__PURE__ */ s.jsx(nl, { title: "独立版迁移", children: /* @__PURE__ */ s.jsx(
    lt,
    {
      message: st(r.error),
      recovery: "增强插件在完成迁移前不能启用。稍后重试；仍然失败时确认核心服务正在运行。"
    }
  ) }) : y.mode === "hidden" ? null : /* @__PURE__ */ s.jsxs(nl, { title: y.mode === "confirm" ? y.reappeared ? "重新检测到独立版 KCT" : "先停用独立版 KCT" : "独立版迁移", children: [
    y.mode === "confirm" ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx("p", { children: y.reappeared ? `检测到独立版 KCT 后台加载器重新出现${p?.migratedAt ? `（上次迁移于 ${As(p.migratedAt)}）` : ""}。它和这个增强插件都会改写思考内容，请再次确认停用以避免同一段内容被重复翻译注入。` : "检测到独立版 KCT 仍在后台运行。它和这个增强插件都会改写思考内容，两套同时工作会让同一段内容被注入两次。确认迁移后，核心会停用它的后台加载器，并把目标语言和翻译服务带过来。" }),
      /* @__PURE__ */ s.jsxs("dl", { className: "rail-facts", children: [
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx("dt", { children: "后台加载器" }),
          /* @__PURE__ */ s.jsx("dd", { className: "num", children: p?.plistPresent ? "已安装，下次登录会启动" : "未安装启动项" })
        ] }),
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx("dt", { children: "数据目录" }),
          /* @__PURE__ */ s.jsx("dd", { className: "num", children: p?.dataDirPresent ? p.dataDir : "不存在" })
        ] }),
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx("dt", { children: "将迁移的设置" }),
          /* @__PURE__ */ s.jsx("dd", { children: Object.keys(p?.settings ?? {}).length === 0 ? "没有可迁移的公共设置" : Object.entries(p?.settings ?? {}).map(([k, w]) => `${k === "targetLanguage" ? "目标语言" : "翻译服务"} ${w}`).join("、") })
        ] })
      ] }),
      /* @__PURE__ */ s.jsx(Ot, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: "迁移只停用 com.user.kimi-cot-translate.runtime 这一个启动项，不会删除独立版的文件和数据。密钥不会迁移：独立版的密钥在它自己的界面里，本增强插件需要重新保存。" }) }),
      /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
        /* @__PURE__ */ s.jsx(we, { variant: "primary", icon: "check", onClick: () => {
          m();
        }, busy: o.busy, children: y.reappeared ? "确认停用独立版加载器" : "确认迁移并停用独立版" }),
        /* @__PURE__ */ s.jsx(we, { variant: "quiet", onClick: r.reload, busy: r.loading, children: "重新检测" })
      ] }),
      /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: a ? "当前增强插件已启用。若不立即停用独立版加载器，两套扩展可能同时注入同一段思考内容。" : "不确认也可以：增强插件保持停用，独立版继续工作，两边不会同时注入。" })
    ] }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsxs("p", { className: "panel-note", children: [
        "独立版的后台加载器已停用",
        p?.migratedAt ? `（${As(p.migratedAt)}）` : "",
        "。继续使用这里的增强插件即可，思考内容只会被注入一次。"
      ] }),
      p?.dataDirPresent ? /* @__PURE__ */ s.jsxs("p", { className: "panel-note", children: [
        "独立版的历史数据仍保留在 ",
        /* @__PURE__ */ s.jsx("code", { children: p.dataDir }),
        "，增强插件不会读取它。确认不再需要后可以自行删除。"
      ] }) : null,
      /* @__PURE__ */ s.jsx("div", { className: "inline-actions", children: /* @__PURE__ */ s.jsx(we, { variant: "quiet", onClick: r.reload, busy: r.loading, children: "重新检测" }) })
    ] }),
    o.error ? /* @__PURE__ */ s.jsx(
      lt,
      {
        message: st(o.error),
        recovery: "独立版没有被改动。排除原因后可以再次确认；这个操作可以安全重复。",
        onDismiss: o.clearError
      }
    ) : null,
    y.showConfirmMessage && d?.result.message ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: d.result.message }) : null,
    p?.detail ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: p.detail }) : null
  ] });
}
function Vk({ show: a, onMigrated: i }) {
  const r = tl("plugins/monitor/migration", () => Ge.plugins.monitorMigration(), { enabled: a }), o = il(), [d, f] = O.useState(null);
  if (!a) return null;
  const h = d?.report ?? r.data ?? null, y = !!h?.needsConfirmation, p = !!h?.migrated;
  async function m() {
    const k = await o.run(() => Ge.plugins.confirmMonitorMigration());
    k && (f(k), r.reload(), i?.());
  }
  return r.loading && !h ? /* @__PURE__ */ s.jsx(nl, { title: "独立版 Monitor 迁移", children: /* @__PURE__ */ s.jsx(Ii, { rows: 2, cols: 1 }) }) : r.error && !h ? /* @__PURE__ */ s.jsx(nl, { title: "独立版 Monitor 迁移", children: /* @__PURE__ */ s.jsx(
    lt,
    {
      message: st(r.error),
      recovery: "增强插件在确认迁移前不能启用。稍后重试；仍然失败时确认核心服务正在运行。"
    }
  ) }) : !y && !p ? null : /* @__PURE__ */ s.jsxs(nl, { title: p ? "独立版 Monitor 迁移" : "先卸载独立版 Monitor 补丁", children: [
    p ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsxs("p", { className: "panel-note", children: [
        d?.message || "独立版 Kimi Code Monitor 的桌面补丁已卸载",
        h?.migratedAt ? `（${As(h.migratedAt)}）` : "",
        "。原始的 ",
        /* @__PURE__ */ s.jsx("code", { children: "index.html" }),
        " 已经恢复，",
        /* @__PURE__ */ s.jsx("code", { children: "kcm/" }),
        " 目录也已删除，现在可以启用这个增强插件。"
      ] }),
      /* @__PURE__ */ s.jsx(Ot, { tone: "warn", children: /* @__PURE__ */ s.jsxs("p", { children: [
        "如果旧窗口里已经加载过独立版侧栏面板，请按 ",
        /* @__PURE__ */ s.jsx("kbd", { children: "Cmd+R" }),
        "（Windows 为 ",
        /* @__PURE__ */ s.jsx("kbd", { children: "Ctrl+R" }),
        "）重新载入 Kimi Code， 再启用「Monitor」，避免侧栏同时出现两个面板。"
      ] }) })
    ] }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsxs("p", { children: [
        "检测到独立版 ",
        /* @__PURE__ */ s.jsx("code", { children: "kimi-code-monitor" }),
        " 的桌面补丁仍在 Kimi Code 的 ",
        /* @__PURE__ */ s.jsx("code", { children: "desktop-dist" }),
        " 中：",
        /* @__PURE__ */ s.jsx("code", { children: "kcm/" }),
        " 仍在，",
        /* @__PURE__ */ s.jsx("code", { children: "index.html" }),
        " 仍会加载它的 ",
        /* @__PURE__ */ s.jsx("code", { children: "kcm/loader.js" }),
        "。这个增强插件和独立版都会向侧栏 注入 Monitor 面板，两套同时存在会看到两个重叠的面板。确认后会还原原始 ",
        /* @__PURE__ */ s.jsx("code", { children: "index.html" }),
        " 并删除 ",
        /* @__PURE__ */ s.jsx("code", { children: "kcm/" }),
        "。"
      ] }),
      /* @__PURE__ */ s.jsxs("dl", { className: "rail-facts", children: [
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx("dt", { children: "桌面目录" }),
          /* @__PURE__ */ s.jsx("dd", { className: "num", children: h?.distDir || "未找到" })
        ] }),
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx("dt", { children: "独立版载荷" }),
          /* @__PURE__ */ s.jsx("dd", { className: "num", children: h?.payloadPresent ? h.payloadDir : "不在了" })
        ] }),
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx("dt", { children: "原始页面备份" }),
          /* @__PURE__ */ s.jsx("dd", { className: "num", children: h?.backupPresent ? h.backupPath : "没有 index.html.bak-kcm，将只清理补丁标记" })
        ] })
      ] }),
      /* @__PURE__ */ s.jsx(Ot, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: "卸载只还原 Kimi Code 的桌面页面并删除补丁载荷，不会删除独立版自己的数据目录，也不会改动这个增强插件的设置。" }) }),
      /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
        /* @__PURE__ */ s.jsx(we, { variant: "primary", icon: "check", onClick: () => {
          m();
        }, busy: o.busy, children: "停用并卸载独立版 Monitor 补丁" }),
        /* @__PURE__ */ s.jsx(we, { variant: "quiet", onClick: r.reload, busy: r.loading, children: "重新检测" })
      ] }),
      /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "不确认也可以：增强插件保持停用，独立版继续工作，两边不会同时显示。" })
    ] }),
    o.error ? /* @__PURE__ */ s.jsx(
      lt,
      {
        message: st(o.error),
        recovery: "独立版补丁没有被改动。排除原因后可以再次确认；这个操作可以安全重复。",
        onDismiss: o.clearError
      }
    ) : null,
    !p && d?.message ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: d.message }) : null,
    h?.detail ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: h.detail }) : null
  ] });
}
const Ru = "kimicode-plus.scheduler";
function Dl({
  title: a,
  subtitle: i,
  icon: r = "plugins",
  tone: o = "default",
  busy: d = !1,
  onClose: f,
  onConfirm: h,
  confirmDisabled: y = !1,
  dataAttr: p,
  children: m
}) {
  const k = O.useRef(null);
  return O.useEffect(() => {
    k.current?.focus({ preventScroll: !0 });
  }, []), O.useEffect(() => {
    const w = (S) => {
      if (S.key === "Escape") {
        d || (S.preventDefault(), f());
        return;
      }
      if (S.key === "Enter" && h && !d && !y) {
        const x = S.target, A = x?.tagName?.toUpperCase() ?? "";
        if (A === "TEXTAREA" || A === "BUTTON" || A === "A" || A === "INPUT" && x.type === "checkbox") return;
        S.preventDefault(), h();
      }
    };
    return window.addEventListener("keydown", w), () => window.removeEventListener("keydown", w);
  }, [d, y, f, h]), /* @__PURE__ */ s.jsx(
    "div",
    {
      className: "plugin-modal-backdrop",
      role: "presentation",
      onClick: (w) => {
        w.target === w.currentTarget && !d && f();
      },
      children: /* @__PURE__ */ s.jsxs(
        "div",
        {
          ref: k,
          className: "plugin-modal-card",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": a,
          tabIndex: -1,
          ...p,
          children: [
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-head", children: [
              /* @__PURE__ */ s.jsx("span", { className: `plugin-modal-icon ${o === "danger" ? "is-danger" : ""}`, "aria-hidden": "true", children: /* @__PURE__ */ s.jsx(Ne, { name: r, size: 17 }) }),
              /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-heading", children: [
                /* @__PURE__ */ s.jsx("h3", { children: a }),
                i ? /* @__PURE__ */ s.jsx("span", { className: "plugin-modal-sub", children: i }) : null
              ] })
            ] }),
            m
          ]
        }
      )
    }
  );
}
function Yk({ embedded: a = !1, host: i = null, onDetailChange: r }) {
  const o = tl("plugins/list", () => Ge.plugins.list()), d = tl("plugins/updates", () => Ge.plugins.updates()), [f, h] = O.useState(null), y = O.useRef(null), p = O.useRef(null), m = O.useRef(/* @__PURE__ */ new Map()), [k, w] = O.useState(null), [S, x] = O.useState("all"), [A, B] = O.useState("all"), [X, v] = O.useState(Zn.features), [b, E] = O.useState(!1), [T, U] = O.useState(!1), [N, C] = O.useState(!1), [z, $] = O.useState(""), [F, D] = O.useState(null), [Z, L] = O.useState(null), [_, H] = O.useState([]), [q, I] = O.useState(!1), [M, se] = O.useState(!1), [ue, R] = O.useState(null), [Y, P] = O.useState(!1), [W, J] = O.useState(!1), [pe, ge] = O.useState(!1), [le, ke] = O.useState(null), [Le, ze] = O.useState(!1), [_e, it] = O.useState(!1), [ye, Oe] = O.useState(null), xe = il(), [Ue, Lt] = O.useState(!1), [nt, Qt] = O.useState(null), [_t, Mn] = O.useState([]), Pn = O.useRef(/* @__PURE__ */ new Set()), kt = O.useRef(0), [Ul, Bt] = O.useState(null), [Bl, On] = O.useState(null), [Yt, rl] = O.useState(!1), [wa, vn] = O.useState(null), [yt, rt] = O.useState(null), [Pt, ot] = O.useState(!1), [xt, fe] = O.useState(!1), [Ee, Ze] = O.useState({ completed: 0, total: 0, name: "" }), [pt, Fe] = O.useState(null), Ct = O.useRef(!1), [Kt, Bn] = O.useState(null), [Hi, ol] = O.useState(null), [cl, cn] = O.useState(null), [In, $e] = O.useState(null), St = (V, ee) => {
    w(
      ee ? { message: V, actionLabel: ee.label, onAction: ee.onClick } : { message: V }
    );
  };
  O.useEffect(() => {
    o.data && (Zn.list = o.data);
  }, [o.data]), O.useEffect(() => {
    d.data && (Zn.updates = d.data);
  }, [d.data]), O.useEffect(() => {
    if (!i) return;
    let V = !0;
    fm(i).then((ce) => {
      V && (Zn.features = ce, v(ce));
    }).catch(() => {
    });
    const ee = i.subscribe("features", (ce) => {
      !V || !ce || typeof ce != "object" || typeof ce.multiSession == "boolean" && v((ve) => {
        const Te = {
          ...ve ?? { planner: !1, multiSession: !1 },
          multiSession: ce.multiSession
        };
        return Zn.features = Te, Te;
      });
    });
    return () => {
      V = !1, ee();
    };
  }, [i]);
  const Fn = xe.busy || Ue || b || !!yt || xt || !!Kt || _t.length > 0, Il = O.useRef(!1);
  Il.current = Fn;
  const ql = O.useRef(o.reload);
  ql.current = o.reload;
  const Ms = O.useRef(d.reload);
  Ms.current = d.reload;
  const ja = O.useRef(null);
  ja.current || (ja.current = Ok({
    isBusy: () => Il.current || Pn.current.size > 0,
    reloadPlugins: () => ql.current(),
    reloadUpdates: () => Ms.current()
  })), O.useEffect(() => {
    const V = ja.current, ee = i?.subscribe("plugins", () => V.notify(!0)), ce = fo()?.subscribe?.(() => V.notify(!1));
    return () => {
      ee?.(), ce?.();
    };
  }, [i]), O.useEffect(() => {
    ja.current?.flushIfIdle();
  }, [Fn, _t.length]);
  const un = (V) => _t.includes(V), wt = (V) => {
    Pn.current.add(V), Mn((ee) => ee.includes(V) ? ee : [...ee, V]);
  }, It = (V) => {
    Pn.current.delete(V), Mn((ee) => ee.filter((ce) => ce !== V)), ja.current?.flushIfIdle();
  };
  O.useEffect(() => {
    if (!k) return;
    const V = setTimeout(() => w(null), k.actionLabel ? 5200 : 3600);
    return () => clearTimeout(V);
  }, [k]);
  const kn = o.data ?? Zn.list, ul = Bl ?? d.data ?? Zn.updates, Jn = ul?.items ?? {}, dl = yt !== null || xt, qn = O.useMemo(
    () => kn?.items ?? [],
    [kn?.items]
  ), he = O.useMemo(() => qn.find((V) => V.id === f && V.state !== "UNINSTALLED") ?? null, [qn, f]), Hn = !!he, Na = Z?.privilegedCapabilities ?? [], Gn = _.some((V) => Na.includes(V));
  O.useEffect(() => {
    r?.(Hn);
  }, [Hn, r]), O.useEffect(() => {
    if (Hn) {
      let V = p.current;
      for (; V && !(V instanceof HTMLElement && (V.scrollTop > 0 && (V.scrollTop = 0), V.classList.contains("settings-dialog") || V.classList.contains("ui-dialog") || V.getAttribute("role") === "dialog")); )
        if (V.parentElement)
          V = V.parentElement;
        else {
          const ee = V.getRootNode?.();
          V = ee && "host" in ee ? ee.host : null;
        }
      p.current?.focus({ preventScroll: !0 });
    } else if (y.current) {
      const V = m.current.get(y.current);
      V?.scrollIntoView?.({ block: "nearest" }), V?.focus(), y.current = null;
    }
  }, [Hn]);
  function $t(V) {
    y.current = V, J(!1), ge(!1), cn(null), $e(null), h(V);
  }
  function Aa() {
    f && (y.current = f), J(!1), ge(!1), cn(null), $e(null), h(null);
  }
  async function ht() {
    if (!(Yt || yt !== null || xt || Kt !== null)) {
      rl(!0), vn(null), Bt(null);
      try {
        const V = await Ge.plugins.checkUpdates();
        Zn.updates = V, On(V);
        const ee = Object.values(V.items ?? {}).filter(
          (ve) => ve.updateAvailable
        ).length, ce = Ku(V.items ?? {}, qn).filter((ve) => ve.installAvailable).length;
        ee > 0 ? St(`发现 ${ee} 个官方扩展可在线更新。`) : ce > 0 ? St(`官方扩展目录已更新，共 ${ce} 项可按需安装。`) : St("当前官方扩展均已是最新版本。");
      } catch (V) {
        vn(st(V) || "无法检查扩展更新，请稍后重试。");
      } finally {
        rl(!1);
      }
    }
  }
  async function Hl(V) {
    if (!(!i || b)) {
      E(!0), Bt(null), $e(null);
      try {
        const ee = X ?? await fm(i).catch(() => ({ planner: !1, multiSession: !1 })), ce = await Av(i, { ...ee, multiSession: V });
        Zn.features = ce, v(ce), U(!1);
        const ve = Rt(Ui);
        St(
          V ? `已开启「${ve.displayName}」，可在 ${ve.entryHint} 使用` : `已关闭「${ve.displayName}」。`
        );
      } catch (ee) {
        const ce = st(ee) || "切换会话并排失败，请稍后重试。";
        T ? $e(ce) : Bt(ce);
      } finally {
        E(!1);
      }
    }
  }
  async function Os(V) {
    if (!(Kt !== null || yt !== null || xt || Yt || xe.busy || Ue)) {
      Bn(V.pluginId), Bt(null), vn(null), $e(null), xe.clearError();
      try {
        let ee = V;
        if (!ee.installAvailable) {
          let ct = await Ge.plugins.updates().catch(() => null);
          ct?.items?.[V.pluginId]?.installAvailable || (ct = await Ge.plugins.checkUpdates()), ct && (Zn.updates = ct, On(ct), ee = ct.items?.[V.pluginId] ?? ee);
        }
        if (!ee.installAvailable || !ee.canApply) {
          $e(ee.cannotApplyReason || "无法获取已签名的官方扩展包，请检查网络后重试。");
          return;
        }
        let ce = await Ge.plugins.installOfficial(ee.pluginId, {
          expectedVersion: ee.latestVersion,
          confirmCapabilities: !0,
          confirmPrivileged: !0
        }), ve = !1;
        if (!ce.enabled && ce.state === "DISABLED" && ce.compatible !== !1)
          try {
            ce = await Ge.plugins.enable(ce.id);
          } catch (ct) {
            if (Em(ct))
              ve = !0;
            else
              throw ct;
          }
        const Te = await oo();
        ol(null), $e(null);
        const dn = Rt(ce.id, {
          name: ce.name,
          description: ce.description,
          category: ce.category ?? ee.category,
          entryHint: ce.entryHint ?? ee.entryHint
        });
        ve || ce.state === "BLOCKED" ? St(
          `已安装「${dn.displayName}」，完成迁移确认后即可启用。`,
          { label: "查看详情", onClick: () => $t(ce.id) }
        ) : Te ? Bt(`已安装「${dn.displayName}」，但界面同步失败：${Te}`) : St(
          `已安装「${dn.displayName}」，可在 ${dn.entryHint} 使用`,
          ce.hasSettings ? { label: "打开设置", onClick: () => $t(ce.id) } : void 0
        ), await Ea(), ce.enabled && await ta(ce);
      } catch (ee) {
        const ce = st(ee) || "官方扩展安装失败，请稍后重试。";
        $e(ce);
      } finally {
        Bn(null);
      }
    }
  }
  async function Vn(V, ee) {
    if (!(yt !== null || Yt || Ct.current || Pn.current.has(V.id) || Hn && f === V.id && xe.busy)) {
      rt(V.id), Bt(null), vn(null), $e(null), xe.clearError();
      try {
        const ce = await Wn(V, ee);
        cn(null), $e(null);
        const ve = Rt(ce.id, ce);
        St(`已将「${ve.displayName}」热更新到 v${ce.version}，无需重启 Kimi Code。`), await Ea(), f === V.id && xn.reload();
      } catch (ce) {
        const ve = st(ce) || "扩展更新失败，已保持原版本。";
        $e(ve), f === V.id ? vn(ve) : Bt(ve);
      } finally {
        rt(null);
      }
    }
  }
  async function Wn(V, ee) {
    const ce = await Ge.plugins.update(V.id, {
      expectedVersion: ee.latestVersion,
      confirmCapabilities: !0,
      confirmPrivileged: !0
    }), ve = await oo();
    if (ve) throw new Error(`已更新到 v${ce.version}，但界面同步失败：${ve}`);
    return await o.reload(), ce;
  }
  async function Ea() {
    On(null), await Promise.all([o.reload(), d.reload()]);
  }
  async function Ls(V) {
    if (!(Ct.current || V.length === 0)) {
      Ct.current = !0, fe(!0), Fe(null), Bt(null), vn(null), $e(null), xe.clearError();
      try {
        const ee = await Ak(V, async ({ plugin: ce, update: ve }) => {
          rt(ce.id);
          try {
            await Wn(ce, ve);
          } finally {
            rt(null);
          }
        }, (ce, ve, Te) => {
          Ze({ completed: ce, total: ve, name: Te ? Rt(Te.plugin.id, Te.plugin).displayName : "" });
        });
        Fe(ee), ot(!1), await Ea(), ee.failed.length === 0 ? St(`已完成 ${ee.succeeded.length} 个官方扩展更新，无需重启 Kimi Code。`) : ee.succeeded.length > 0 && St(`已更新 ${ee.succeeded.length} 个，${ee.failed.length} 个失败；失败原因见下方。`);
      } finally {
        Ct.current = !1, fe(!1), rt(null);
      }
    }
  }
  const xn = tl(
    `plugins/activity/${f ?? ""}`,
    async () => f ? (await Ge.plugins.activity(f)).items : [],
    { enabled: !!f }
  );
  async function ea() {
    kt.current += 1, Lt(!0), Qt(null);
    try {
      Qt(await oo());
    } finally {
      kt.current = Math.max(0, kt.current - 1), kt.current === 0 && Lt(!1);
    }
  }
  async function ta(V) {
    if (!(!(V.id === Ru || (V.capabilities ?? []).includes("schedule:manage")) || !i))
      try {
        const ce = await i.request("attach.status");
        if (ce?.agent?.enabled) {
          ke(null);
          return;
        }
        it(!1), Oe(null), ke({
          pluginName: V.name || V.id,
          platform: ce?.platform ?? "",
          autoAttachKind: ce?.autoAttachKind ?? "",
          available: ce?.available !== !1,
          unavailableReason: ce?.unavailableReason ?? "",
          dailyInstance: ce?.host?.dailyInstance === !0
        });
      } catch {
      }
  }
  async function fl() {
    if (!(!i || !le)) {
      ze(!0), Oe(null);
      try {
        await i.request("attach.enable", { allowDailyInstance: _e }), ke(null), St("已开启「随 Kimi Code 自动接入」。Kimi Code 重启后定时任务将自动恢复接入并按时运行。"), typeof window < "u" && window.dispatchEvent(new CustomEvent("ekd:attach-changed"));
      } catch (V) {
        Oe(st(V) || "开启自动接入失败，请稍后在「状态与诊断」中重试。");
      } finally {
        ze(!1);
      }
    }
  }
  async function Sn(V) {
    await ea();
    const ee = Rt(V.id, V);
    St(`「${ee.displayName}」现在${Tm[V.state] ?? jm(V.state)}。`), o.reload(), xn.reload();
  }
  async function zt(V, ee, ce) {
    if (Ct.current) return;
    if (ee === "uninstall") {
      await xe.run(() => Ge.plugins.uninstall(V, ce)) && (await ea(), ge(!1), he?.source === "BUNDLED" && x("available"), h(null), St(ce?.deleteData ? "增强插件及其本地数据已删除。" : "增强插件已卸载，已保留本地数据。"), await Ea());
      return;
    }
    const ve = await xe.run(() => ee === "enable" ? Ge.plugins.enable(V) : Ge.plugins.disable(V));
    if (ve && "state" in ve) {
      wt(V);
      try {
        await Sn(ve);
      } finally {
        It(V);
      }
      ee === "enable" ? await ta(ve) : V === Ru && ke(null);
    }
  }
  async function Gi(V, ee) {
    if (!(Ct.current || !Rk({ pluginId: V.id, quickBusyIds: Pn.current, updatingPluginId: yt }))) {
      Bt(null), wt(V.id);
      try {
        const ce = ee ? await Ge.plugins.enable(V.id) : await Ge.plugins.disable(V.id);
        if (await Sn(ce), ee && ce.state === "BLOCKED") {
          const ve = Rt(ce.id, ce);
          St(`「${ve.displayName}」被门禁拦截，已打开详情页查看原因。`), $t(V.id);
          return;
        }
        ee ? await ta(ce) : V.id === Ru && ke(null);
      } catch (ce) {
        if (Em(ce)) {
          const ve = Rt(V.id, V);
          St(`「${ve.displayName}」需要先完成独立版迁移，已打开详情页。`), $t(V.id), o.reload();
        } else
          Bt(st(ce));
      } finally {
        It(V.id);
      }
    }
  }
  function zs() {
    C(!1), $(""), L(null), H([]), I(!1), P(!1), D(null), xe.clearError();
  }
  async function Gl(V) {
    if (!i) return;
    if (V === "directory")
      return (await i.request("host.pickDirectory", { title: "选择增强插件文件夹" }))?.path;
    const ee = await i.request("host.pickFiles", { title: "选择增强插件 .zip 包", filters: [{ name: "ZIP 插件包", extensions: ["zip"] }], single: !0 });
    return (ee?.find((ce) => /\.zip$/i.test(ce.name || ce.path)) ?? ee?.[0])?.path;
  }
  async function Us(V) {
    if (!(!i || ue || M)) {
      R(V), D(null);
      try {
        const ee = await Gl(V);
        ee && $(ee);
      } catch (ee) {
        D(st(ee) || "无法打开文件选择器，请手动输入路径。");
      } finally {
        R(null);
      }
    }
  }
  async function pl() {
    if (!(M || ue)) {
      if (xe.clearError(), P(!1), D(null), L(null), H([]), !z.trim()) {
        D("请填写增强插件文件夹或 zip 的完整路径。");
        return;
      }
      se(!0);
      try {
        const V = await Ge.plugins.preview(z.trim());
        L(V), H(q ? [] : V.capabilities);
      } catch (V) {
        D(st(V) || "无法读取这个增强插件包。");
      } finally {
        se(!1);
      }
    }
  }
  async function ko() {
    if (!Z || xe.busy || Gn && !Y) return;
    D(null);
    const V = await xe.run(async () => {
      try {
        return await Ge.installPlugin(z.trim(), Z.packageDigest, _, Gn ? !0 : void 0);
      } catch (ee) {
        throw ee instanceof Rn && ee.code === "PLUGIN_PACKAGE_CHANGED" && (L(null), H([]), P(!1), I(!0)), ee;
      }
    });
    V && "state" in V && (await ea(), zs(), $t(V.id), St(`已安装「${V.name}」。增强插件保持停用，可以从详情页启用。`), o.reload());
  }
  async function Ft(V) {
    const ee = await xe.run(() => Ge.plugins.forceEnable(V));
    ee && "state" in ee && (await ea(), J(!1), St(`「${ee.name || ee.id}」已强制启用。它未在当前宿主版本验证。`), o.reload(), xn.reload(), await ta(ee));
  }
  async function Vl(V, ee) {
    if (!(Jt || Fn)) {
      w(null), Bt(null), Bn(V);
      try {
        const ce = await xe.run(async () => {
          if (ee) {
            const Te = await Ge.plugins.get(V);
            if (!Te.official || Te.revision !== ee.revision || Te.version !== ee.version || Te.enabled !== ee.enabled)
              throw new Error("插件状态已变化，请核对后重新授权。");
            await Ge.plugins.uninstall(V, { deleteData: !1 }), x("available");
          }
          const ve = await Ge.plugins.restore(V);
          if (ee && !ve.capabilities?.includes("models:write"))
            throw new Error("已恢复内置版，但缺少模型写入权限，请更新修改版核心。");
          return ee?.enabled ? Ge.plugins.enable(V) : ve;
        });
        await ea(), await Ea(), ce && "state" in ce && (x("installed"), $t(V), St(`已恢复内置版 v${ce.version}，${ce.enabled ? "已启用。" : "请点击「启用增强插件」。"}`));
      } finally {
        Bn(null);
      }
    }
  }
  const Jt = !!kn?.safeMode, Yl = nt ? /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
    /* @__PURE__ */ s.jsx(
      lt,
      {
        title: "侧栏尚未同步",
        message: nt,
        recovery: "核心已保存这次变更。重试只刷新增强插件界面，不会重复写入。"
      }
    ),
    /* @__PURE__ */ s.jsx(we, { icon: "refresh", onClick: () => {
      ea();
    }, busy: Ue, children: "重新同步侧栏" })
  ] }) : null, na = k ? /* @__PURE__ */ s.jsxs("div", { className: "save-flash plugin-toast", role: "status", "data-ekd-plugin-toast": "true", children: [
    /* @__PURE__ */ s.jsxs("span", { className: "plugin-toast-copy", children: [
      /* @__PURE__ */ s.jsx(Ne, { name: "check", size: 15 }),
      /* @__PURE__ */ s.jsx("span", { children: k.message })
    ] }),
    k.actionLabel && k.onAction ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "plugin-toast-link", onClick: k.onAction, children: k.actionLabel }) : null
  ] }) : null, Bs = le ? /* @__PURE__ */ s.jsxs(
    Dl,
    {
      title: "建议开启自动接入",
      subtitle: "定时任务后台运行",
      icon: "clock",
      busy: Le,
      onClose: () => ke(null),
      onConfirm: le.available && (!le.dailyInstance || _e) ? () => {
        fl();
      } : void 0,
      dataAttr: { "data-ekd-autoattach-prompt": "true" },
      children: [
        /* @__PURE__ */ s.jsxs("p", { className: "plugin-modal-desc", children: [
          "已启用「",
          le.pluginName,
          "」，但当前未开启",
          le.autoAttachKind === "windows_launcher" || le.platform === "windows" ? " Windows 登录后自动接入" : " macOS 登录后自动接入",
          "。如果不开启，Kimi Code 重启后，定时任务要等您手动重新接入才会运行。"
        ] }),
        le.platform === "windows" ? /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-desc", children: "本地修改版会同时开启增强核心异常退出自动恢复，每分钟检查一次。可在「状态与诊断」单独关闭。" }) : null,
        le.dailyInstance ? /* @__PURE__ */ s.jsxs("label", { className: "capability-choice", children: [
          /* @__PURE__ */ s.jsx(
            "input",
            {
              type: "checkbox",
              checked: _e,
              onChange: (V) => it(V.target.checked)
            }
          ),
          /* @__PURE__ */ s.jsx("span", { children: "我知道开启后会接入当前日常 Kimi Code 客户端界面" })
        ] }) : null,
        !le.available && le.unavailableReason ? /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-trust", children: le.unavailableReason }) : null,
        ye ? /* @__PURE__ */ s.jsx(lt, { message: ye, onDismiss: () => Oe(null) }) : null,
        /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-actions", children: [
          /* @__PURE__ */ s.jsx(we, { variant: "quiet", onClick: () => ke(null), disabled: Le, children: "暂不开启" }),
          le.available ? /* @__PURE__ */ s.jsx(
            we,
            {
              variant: "primary",
              icon: "check",
              onClick: () => {
                fl();
              },
              busy: Le,
              disabled: le.dailyInstance && !_e,
              children: "立即开启"
            }
          ) : null
        ] })
      ]
    }
  ) : null, Is = cl ? (() => {
    const V = qn.find((ce) => ce.id === cl) ?? null, ee = Jn[cl] ?? null;
    return V && ee && ee.updateAvailable ? { plugin: V, update: ee } : null;
  })() : null, aa = Is ? (() => {
    const { plugin: V, update: ee } = Is, ce = Rt(V.id, {
      name: V.name,
      description: V.description,
      category: V.category ?? ee.category,
      entryHint: V.entryHint ?? ee.entryHint
    }), ve = yt === V.id, Te = ee.releaseNotes?.trim() || "";
    return /* @__PURE__ */ s.jsxs(
      Dl,
      {
        title: `更新「${ce.displayName}」`,
        subtitle: `v${V.version} → v${ee.latestVersion}`,
        icon: ce.icon,
        busy: ve,
        onClose: () => {
          cn(null), $e(null);
        },
        onConfirm: ee.canApply ? () => {
          Vn(V, ee);
        } : void 0,
        confirmDisabled: !ee.canApply || ve,
        dataAttr: { "data-ekd-official-update-modal": V.id },
        children: [
          Te ? /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-notes", children: Te }) : null,
          !ee.canApply && ee.cannotApplyReason ? /* @__PURE__ */ s.jsx(Ot, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: ee.cannotApplyReason }) }) : null,
          In ? /* @__PURE__ */ s.jsx(lt, { message: In, onDismiss: () => $e(null) }) : null,
          /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-trust", children: "更新会保留现有配置与本地数据，热更新立即生效，无需重启 Kimi Code。" }),
          /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-actions", children: [
            /* @__PURE__ */ s.jsx(
              we,
              {
                variant: "quiet",
                onClick: () => {
                  cn(null), $e(null);
                },
                disabled: ve,
                children: "取消"
              }
            ),
            /* @__PURE__ */ s.jsx(
              we,
              {
                variant: "primary",
                icon: "download",
                onClick: () => {
                  Vn(V, ee);
                },
                busy: ve,
                disabled: !ee.canApply || ve,
                children: ve ? "更新中…" : "确认更新"
              }
            )
          ] })
        ]
      }
    );
  })() : null;
  if (he) {
    const V = he.capabilities ?? [], ee = he.privilegedCapabilities ?? [], ce = (he.declaredCapabilities ?? []).filter((Ce) => !V.includes(Ce)), ve = V.includes("schedule:manage") || (he.declaredCapabilities ?? []).includes("schedule:manage"), Te = Jn[he.id], dn = !!Te?.updateAvailable, ct = yt === he.id || Kt === he.id, Xt = Rt(he.id, {
      name: he.name,
      description: he.description,
      category: he.category ?? Te?.category,
      entryHint: he.entryHint ?? Te?.entryHint
    });
    return /* @__PURE__ */ s.jsxs("div", { className: a ? "ekds-plugins ekds-subpage" : "page", "data-ekd-plugin-detail": he.id, children: [
      /* @__PURE__ */ s.jsxs("button", { type: "button", className: "ekds-back", ref: p, onClick: Aa, children: [
        /* @__PURE__ */ s.jsx(Ne, { name: "arrowRight", size: 14 }),
        "返回增强插件"
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "plugins-detail-head", children: [
        /* @__PURE__ */ s.jsxs("div", { className: "plugins-detail-identity", children: [
          /* @__PURE__ */ s.jsx("span", { className: "plugin-glyph", "aria-hidden": "true", children: /* @__PURE__ */ s.jsx(Ne, { name: he.state === "CORRUPT" || he.state === "FAULTED" ? "alert" : Xt.icon, size: 18 }) }),
          /* @__PURE__ */ s.jsxs("div", { className: "plugins-detail-title", children: [
            /* @__PURE__ */ s.jsxs("div", { className: "plugins-detail-title-row", children: [
              /* @__PURE__ */ s.jsx("h2", { children: Xt.displayName }),
              /* @__PURE__ */ s.jsx(Uv, { state: he.state, tone: jk(he.state), label: Tm[he.state] ?? jm(he.state) })
            ] }),
            /* @__PURE__ */ s.jsxs("span", { className: "num", children: [
              "v",
              he.version,
              " · ",
              he.source === "BUNDLED" ? "官方签名" : "本地安装",
              " · ",
              he.id
            ] })
          ] })
        ] }),
        /* @__PURE__ */ s.jsxs("div", { className: "plugins-detail-header-actions", children: [
          he.source === "BUNDLED" ? /* @__PURE__ */ s.jsx(
            we,
            {
              icon: "refresh",
              variant: "quiet",
              onClick: () => {
                ht();
              },
              busy: Yt,
              disabled: yt !== null || xe.busy,
              children: "检查更新"
            }
          ) : null,
          he.enabled ? /* @__PURE__ */ s.jsx(we, { icon: "power", onClick: () => {
            zt(he.id, "disable");
          }, busy: xe.busy || un(he.id), disabled: ct, children: "停用增强插件" }) : /* @__PURE__ */ s.jsx(
            we,
            {
              variant: "primary",
              icon: "power",
              onClick: () => {
                zt(he.id, "enable");
              },
              busy: xe.busy || un(he.id),
              disabled: Jt || ct,
              children: "启用增强插件"
            }
          ),
          !he.enabled && !he.compatible ? /* @__PURE__ */ s.jsx(we, { icon: "alert", onClick: () => J(!0), busy: xe.busy || un(he.id), disabled: Jt || ct, children: "强制启用" }) : null
        ] })
      ] }),
      Xt.shortDescription ? /* @__PURE__ */ s.jsx("p", { className: "plugins-detail-desc", children: he.description || Xt.shortDescription }) : null,
      /* @__PURE__ */ s.jsxs("div", { className: "plugin-detail-entry", "data-ekd-plugin-entry-guide": "true", children: [
        /* @__PURE__ */ s.jsx("strong", { children: "在哪里用" }),
        /* @__PURE__ */ s.jsx("span", { children: Xt.entryHint })
      ] }),
      na,
      Bs,
      aa,
      Yl,
      wa ? /* @__PURE__ */ s.jsx(lt, { message: wa, onDismiss: () => vn(null) }) : null,
      xe.error ? /* @__PURE__ */ s.jsx(lt, { message: st(xe.error), recovery: Ns(xe.error), onDismiss: xe.clearError }) : null,
      dn && Te ? /* @__PURE__ */ s.jsxs("section", { className: "plugin-update-card", "aria-label": "官方扩展更新", "data-ekd-plugin-update": he.id, children: [
        /* @__PURE__ */ s.jsxs("div", { className: "plugin-update-head", children: [
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsxs("strong", { children: [
              "发现新版本 v",
              Te.latestVersion
            ] }),
            /* @__PURE__ */ s.jsxs("span", { className: "plugin-update-meta num", children: [
              "v",
              he.version,
              " → v",
              Te.latestVersion,
              Te.archiveBytes ? ` · ${Sk(Te.archiveBytes)}` : "",
              Te.publishedAt ? ` · ${As(Te.publishedAt)}` : ""
            ] })
          ] }),
          Te.canApply ? /* @__PURE__ */ s.jsx(
            we,
            {
              variant: "primary",
              icon: "download",
              onClick: () => {
                $e(null), cn(he.id);
              },
              busy: ct,
              disabled: dl || Yt || xe.busy || un(he.id),
              children: ct ? "正在更新…" : `更新到 v${Te.latestVersion}`
            }
          ) : null
        ] }),
        Te.releaseNotes ? /* @__PURE__ */ s.jsx("p", { className: "plugin-update-notes", children: Te.releaseNotes }) : null,
        !Te.canApply && Te.cannotApplyReason ? /* @__PURE__ */ s.jsx(Ot, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: Te.cannotApplyReason }) }) : null
      ] }) : null,
      /* @__PURE__ */ s.jsx(
        fk,
        {
          plugin: he,
          missing: ce,
          disabled: Jt || Fn || Yt,
          onRepair: () => {
            Vl(he.id, he);
          }
        },
        he.id
      ),
      he.error ? /* @__PURE__ */ s.jsx(Bk, { reason: he.error }) : null,
      he.platformLimitations?.length ? /* @__PURE__ */ s.jsx(Nm, { host: i }) : null,
      !he.enabled && !he.compatible ? /* @__PURE__ */ s.jsx(Ot, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: "这个增强插件没有声明当前宿主版本，默认不会启用。强制启用后它会以未验证状态运行。" }) }) : null,
      W ? /* @__PURE__ */ s.jsxs(
        Dl,
        {
          title: "确认强制启用",
          subtitle: Xt.displayName,
          icon: "alert",
          tone: "danger",
          busy: xe.busy || Ue,
          onClose: () => J(!1),
          onConfirm: () => {
            Ft(he.id);
          },
          dataAttr: { "data-ekd-force-enable-modal": he.id },
          children: [
            /* @__PURE__ */ s.jsxs("p", { className: "plugin-modal-desc", children: [
              "强制启用「",
              Xt.displayName,
              "」意味着让一个尚未在当前宿主版本验证的增强插件运行，它可能读取你的会话内容。确认继续？"
            ] }),
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-actions", children: [
              /* @__PURE__ */ s.jsx(we, { variant: "quiet", onClick: () => J(!1), disabled: xe.busy || Ue, children: "取消" }),
              /* @__PURE__ */ s.jsx(we, { variant: "danger", icon: "check", onClick: () => {
                Ft(he.id);
              }, busy: xe.busy || Ue, children: "确认强制启用" })
            ] })
          ]
        }
      ) : null,
      he.id === _k ? /* @__PURE__ */ s.jsx(Gk, { pluginEnabled: he.enabled, onMigrated: () => o.reload() }) : null,
      he.id === Ck ? /* @__PURE__ */ s.jsx(Vk, { show: !he.enabled || he.state === "BLOCKED", onMigrated: () => o.reload() }) : null,
      he.hasSettings && he.enabled ? /* @__PURE__ */ s.jsx(Ik, { plugin: he, onRevisionMismatch: () => o.reload() }) : null,
      he.hasSettings && !he.enabled ? /* @__PURE__ */ s.jsxs("div", { className: "plugin-settings-disabled", children: [
        /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "启用增强插件后即可在这里调整配置。" }),
        /* @__PURE__ */ s.jsx(
          we,
          {
            variant: "primary",
            icon: "power",
            onClick: () => {
              zt(he.id, "enable");
            },
            busy: xe.busy || Ue,
            disabled: Jt,
            children: "立即启用"
          }
        )
      ] }) : null,
      /* @__PURE__ */ s.jsx(sk, { plugin: he }),
      /* @__PURE__ */ s.jsxs("div", { className: "plugin-details-stack", children: [
        /* @__PURE__ */ s.jsxs("details", { className: "plugin-details-disclosure", children: [
          /* @__PURE__ */ s.jsxs("summary", { children: [
            /* @__PURE__ */ s.jsx("span", { children: "权限与能力" }),
            /* @__PURE__ */ s.jsxs("span", { className: "plugin-disclosure-meta", children: [
              /* @__PURE__ */ s.jsxs("span", { className: "num", children: [
                V.length,
                " 项",
                ce.length > 0 ? ` · ${ce.length} 项未授权` : ""
              ] }),
              /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 14, className: "plugin-disclosure-chevron" })
            ] })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { className: "plugin-details-body", children: [
            V.length === 0 ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "这个增强插件没有获得任何能力，只能显示自己的界面。" }) : /* @__PURE__ */ s.jsx("ul", { className: "capability-list", children: V.map((Ce) => {
              const tn = Wr(Ce);
              return /* @__PURE__ */ s.jsxs("li", { children: [
                /* @__PURE__ */ s.jsx(Ne, { name: "check", size: 14 }),
                /* @__PURE__ */ s.jsxs("div", { children: [
                  /* @__PURE__ */ s.jsx(kg, { title: tn.title, high: ee.includes(Ce) }),
                  /* @__PURE__ */ s.jsx("p", { children: tn.detail }),
                  /* @__PURE__ */ s.jsx($u, { name: Ce, limitations: he.platformLimitations })
                ] })
              ] }, Ce);
            }) }),
            ce.length > 0 ? /* @__PURE__ */ s.jsxs(Ot, { tone: "warn", children: [
              /* @__PURE__ */ s.jsxs("p", { children: [
                "当前不可用的能力",
                ce.map((Ce, tn) => /* @__PURE__ */ s.jsxs("span", { children: [
                  tn === 0 ? " · " : "、",
                  Wr(Ce).title,
                  ee.includes(Ce) ? "（高权限）" : ""
                ] }, Ce)),
                "。"
              ] }),
              ce.map((Ce) => /* @__PURE__ */ s.jsx($u, { name: Ce, limitations: he.platformLimitations }, Ce))
            ] }) : null
          ] })
        ] }),
        /* @__PURE__ */ s.jsxs("details", { className: "plugin-details-disclosure", children: [
          /* @__PURE__ */ s.jsxs("summary", { children: [
            /* @__PURE__ */ s.jsx("span", { children: "插件信息与开源许可" }),
            /* @__PURE__ */ s.jsxs("span", { className: "plugin-disclosure-meta", children: [
              /* @__PURE__ */ s.jsx("span", { className: "num", children: he.license || "未声明" }),
              /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 14, className: "plugin-disclosure-chevron" })
            ] })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { className: "plugin-details-body", children: [
            /* @__PURE__ */ s.jsxs("dl", { className: "rail-facts", children: [
              /* @__PURE__ */ s.jsxs("div", { children: [
                /* @__PURE__ */ s.jsx("dt", { children: "作者" }),
                /* @__PURE__ */ s.jsx("dd", { children: he.author || "未声明" })
              ] }),
              he.apiVersion ? /* @__PURE__ */ s.jsxs("div", { children: [
                /* @__PURE__ */ s.jsx("dt", { children: "插件 API" }),
                /* @__PURE__ */ s.jsxs("dd", { className: "num", children: [
                  "v",
                  he.apiVersion
                ] })
              ] }) : null,
              /* @__PURE__ */ s.jsxs("div", { children: [
                /* @__PURE__ */ s.jsx("dt", { children: "来源" }),
                /* @__PURE__ */ s.jsx("dd", { children: he.source === "BUNDLED" ? he.official ? "官方签名发布，完整性已校验" : "官方目录" : "本地安装" })
              ] }),
              /* @__PURE__ */ s.jsxs("div", { children: [
                /* @__PURE__ */ s.jsx("dt", { children: "许可证" }),
                /* @__PURE__ */ s.jsx("dd", { children: he.license || "未声明" })
              ] }),
              /* @__PURE__ */ s.jsxs("div", { children: [
                /* @__PURE__ */ s.jsx("dt", { children: "适用宿主" }),
                /* @__PURE__ */ s.jsx("dd", { className: "num", children: (he.hostVersions ?? []).join(", ") || "未声明" })
              ] }),
              /* @__PURE__ */ s.jsxs("div", { children: [
                /* @__PURE__ */ s.jsx("dt", { children: "版本检验" }),
                /* @__PURE__ */ s.jsx("dd", { children: he.compatible ? "通过" : "未在此版本验证" })
              ] }),
              he.updatedAt ? /* @__PURE__ */ s.jsxs("div", { children: [
                /* @__PURE__ */ s.jsx("dt", { children: "最近变化" }),
                /* @__PURE__ */ s.jsx("dd", { className: "num", children: As(he.updatedAt) })
              ] }) : null
            ] }),
            /* @__PURE__ */ s.jsx(Am, { upstream: he }),
            /* @__PURE__ */ s.jsx(Tk, { plugin: he }, `${he.id}/${he.installedAt ?? ""}/${he.version}/${he.updatedAt ?? ""}`)
          ] })
        ] }),
        /* @__PURE__ */ s.jsxs("details", { className: "plugin-details-disclosure", children: [
          /* @__PURE__ */ s.jsxs("summary", { children: [
            /* @__PURE__ */ s.jsx("span", { children: "活动记录" }),
            /* @__PURE__ */ s.jsxs("span", { className: "plugin-disclosure-meta", children: [
              /* @__PURE__ */ s.jsxs("span", { className: "num", children: [
                xn.data?.length ?? 0,
                " 条"
              ] }),
              /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 14, className: "plugin-disclosure-chevron" })
            ] })
          ] }),
          /* @__PURE__ */ s.jsx("div", { className: "plugin-details-body", children: xn.loading ? /* @__PURE__ */ s.jsx(Ii, { rows: 3, cols: 3 }) : xn.error ? /* @__PURE__ */ s.jsx(wm, { error: xn.error }) : (xn.data ?? []).length === 0 ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "还没有记录。启用、停用和增强插件发起的动作都会记录在这里。" }) : /* @__PURE__ */ s.jsx("ul", { className: "activity-list", children: (xn.data ?? []).map((Ce) => /* @__PURE__ */ s.jsxs("li", { children: [
            /* @__PURE__ */ s.jsx("span", { className: "num", children: As(Ce.at) }),
            /* @__PURE__ */ s.jsx(id, { tone: "neutral", children: Lk[Ce.kind] ?? Ce.kind }),
            /* @__PURE__ */ s.jsx("span", { children: Ce.detail })
          ] }, Ce.id)) }) })
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "plugin-danger-bar", children: [
        /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "卸载会删除扩展文件及其本地数据。" }),
        /* @__PURE__ */ s.jsx(
          we,
          {
            variant: "danger",
            icon: "trash",
            onClick: () => ge(!0),
            busy: xe.busy || Ue,
            disabled: ct,
            children: "卸载"
          }
        )
      ] }),
      pe ? /* @__PURE__ */ s.jsxs(
        Dl,
        {
          title: `卸载「${Xt.displayName}」`,
          subtitle: "此操作不可撤销",
          icon: "trash",
          tone: "danger",
          busy: xe.busy || Ue,
          onClose: () => ge(!1),
          dataAttr: { "data-ekd-uninstall-modal": he.id },
          children: [
            /* @__PURE__ */ s.jsxs("p", { className: "plugin-modal-desc", children: [
              "卸载会删除「",
              Xt.displayName,
              "」的扩展文件及其本地数据。",
              ve ? "该扩展创建的定时任务也可选择保留或一并删除。" : ""
            ] }),
            /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-trust", children: he.defaultInstalled ? "卸载后，可在「未安装」中点击「恢复内置版」。" : "需要时可以重新安装插件。" }),
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-actions", children: [
              /* @__PURE__ */ s.jsx(we, { variant: "quiet", onClick: () => ge(!1), disabled: xe.busy || Ue, children: "取消" }),
              ve ? /* @__PURE__ */ s.jsx(
                we,
                {
                  onClick: () => {
                    zt(he.id, "uninstall", { deleteData: !1 });
                  },
                  busy: xe.busy || Ue,
                  disabled: ct,
                  children: "仅卸载，保留任务"
                }
              ) : null,
              /* @__PURE__ */ s.jsx(
                we,
                {
                  variant: "danger",
                  icon: "trash",
                  onClick: () => {
                    zt(he.id, "uninstall", { deleteData: !0 });
                  },
                  busy: xe.busy || Ue,
                  disabled: ct,
                  children: ve ? "卸载并删除任务数据" : "确认卸载"
                }
              )
            ] })
          ]
        }
      ) : null
    ] });
  }
  const Vi = !kn && !o.error || !ul && !d.error, Yi = Object.values(Jn).filter((V) => V.updateAvailable).length, wn = Nk(qn, Jn), Kl = Object.values(Jn).filter((V) => V.updateAvailable && !V.canApply).length, $l = uk({
    installedPlugins: qn,
    updateItems: Jn,
    multiSessionEnabled: X?.multiSession === !0,
    statusFilter: S,
    categoryFilter: A
  }), en = Hi ? Ku(Jn, qn).find((V) => V.pluginId === Hi) : null;
  function hl(V) {
    if (V.kind === "installed-plugin") {
      const { plugin: ee, meta: ce, update: ve } = V, Te = !!ve?.updateAvailable, dn = ee.state === "FAULTED" || ee.state === "CORRUPT" || ee.state === "BLOCKED", ct = yt === ee.id, Xt = dn ? { label: "异常", tone: "error" } : Te ? { label: "可更新", tone: "update" } : null;
      return /* @__PURE__ */ s.jsxs(
        "li",
        {
          ref: (Ce) => {
            Ce ? m.current.set(ee.id, Ce) : m.current.delete(ee.id);
          },
          className: `plugin-card is-clickable ${ee.enabled ? "is-enabled" : ""} ${dn ? "is-faulted" : ""}`,
          "data-ekd-plugin-card": ee.id,
          "data-ekd-card-state": "installed",
          tabIndex: 0,
          onClick: () => $t(ee.id),
          onKeyDown: (Ce) => {
            Ce.target === Ce.currentTarget && (Ce.key === "Enter" || Ce.key === " ") && (Ce.preventDefault(), $t(ee.id));
          },
          children: [
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-top", children: [
              /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-title-wrap", children: [
                /* @__PURE__ */ s.jsx("span", { className: "plugin-card-icon", "aria-hidden": "true", children: /* @__PURE__ */ s.jsx(Ne, { name: dn ? "alert" : ce.icon, size: 15 }) }),
                /* @__PURE__ */ s.jsx("strong", { className: "plugin-card-name", title: ce.displayName, children: ce.displayName }),
                Xt ? /* @__PURE__ */ s.jsx("span", { className: `plugin-card-badge is-${Xt.tone}`, children: Xt.label }) : null
              ] }),
              /* @__PURE__ */ s.jsx(
                "div",
                {
                  className: "plugin-card-control",
                  onClick: (Ce) => Ce.stopPropagation(),
                  onKeyDown: (Ce) => Ce.stopPropagation(),
                  children: Dk(ee) ? /* @__PURE__ */ s.jsx(
                    zl,
                    {
                      hideLabel: !0,
                      label: ee.enabled ? `停用「${ce.displayName}」` : `启用「${ce.displayName}」`,
                      checked: !!ee.enabled,
                      disabled: Mk({
                        pluginId: ee.id,
                        enabled: !!ee.enabled,
                        safeMode: Jt,
                        quickBusyIds: _t,
                        updatingPluginId: yt ?? Kt ?? (xt ? "batch" : null),
                        detailBusyForPlugin: Hn && f === ee.id && xe.busy
                      }),
                      onChange: (Ce) => {
                        Gi(ee, Ce);
                      }
                    }
                  ) : /* @__PURE__ */ s.jsx(
                    "button",
                    {
                      type: "button",
                      className: "plugin-card-action",
                      onClick: () => $t(ee.id),
                      children: "查看"
                    }
                  )
                }
              )
            ] }),
            /* @__PURE__ */ s.jsx("p", { className: "plugin-card-desc", title: ce.shortDescription, children: ce.shortDescription }),
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-foot", children: [
              /* @__PURE__ */ s.jsxs("span", { className: "plugin-card-entry", title: `入口：${ce.entryHint}`, children: [
                "入口：",
                ce.entryHint
              ] }),
              Te && ve ? /* @__PURE__ */ s.jsx(
                "button",
                {
                  type: "button",
                  className: "plugin-card-link is-update",
                  disabled: ct || dl || Kt !== null,
                  onClick: (Ce) => {
                    Ce.stopPropagation(), $e(null), cn(ee.id);
                  },
                  children: ct ? "更新中…" : `更新 v${ve.latestVersion}`
                }
              ) : ee.hasSettings ? /* @__PURE__ */ s.jsx(
                "button",
                {
                  type: "button",
                  className: "plugin-card-link",
                  onClick: (Ce) => {
                    Ce.stopPropagation(), $t(ee.id);
                  },
                  children: "设置 ›"
                }
              ) : null
            ] })
          ]
        },
        V.id
      );
    }
    if (V.kind === "builtin-feature") {
      const { meta: ee, enabled: ce } = V;
      return /* @__PURE__ */ s.jsxs(
        "li",
        {
          className: `plugin-card ${ce ? "is-enabled" : ""}`,
          "data-ekd-plugin-card": V.id,
          "data-ekd-card-state": ce ? "installed" : "available",
          children: [
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-top", children: [
              /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-title-wrap", children: [
                /* @__PURE__ */ s.jsx("span", { className: "plugin-card-icon", "aria-hidden": "true", children: /* @__PURE__ */ s.jsx(Ne, { name: ee.icon, size: 15 }) }),
                /* @__PURE__ */ s.jsx("strong", { className: "plugin-card-name", title: ee.displayName, children: ee.displayName })
              ] }),
              /* @__PURE__ */ s.jsx("div", { className: "plugin-card-control", children: ce ? /* @__PURE__ */ s.jsx(
                zl,
                {
                  hideLabel: !0,
                  label: "关闭「会话并排」",
                  checked: !0,
                  disabled: !i || b,
                  onChange: (ve) => {
                    Hl(ve);
                  }
                }
              ) : /* @__PURE__ */ s.jsx(
                "button",
                {
                  type: "button",
                  className: "plugin-card-action",
                  disabled: !i || b,
                  title: i ? "开启会话并排" : "请在 Kimi Code 桌面端开启",
                  onClick: () => {
                    $e(null), U(!0);
                  },
                  children: b ? "开启中…" : "开启"
                }
              ) })
            ] }),
            /* @__PURE__ */ s.jsx("p", { className: "plugin-card-desc", title: ee.shortDescription, children: ee.shortDescription }),
            /* @__PURE__ */ s.jsx("div", { className: "plugin-card-foot", children: /* @__PURE__ */ s.jsxs("span", { className: "plugin-card-entry", title: `入口：${ee.entryHint}`, children: [
              "入口：",
              ee.entryHint
            ] }) })
          ]
        },
        V.id
      );
    }
    return /* @__PURE__ */ s.jsx(
      dk,
      {
        card: V,
        updateState: ul?.state,
        busy: Kt === V.id,
        disabled: Jt || Fn || Yt,
        onRestore: (ee) => {
          Vl(ee);
        },
        onInstall: (ee) => {
          $e(null), ol(ee);
        }
      },
      V.id
    );
  }
  return /* @__PURE__ */ s.jsxs("div", { className: a ? "ekds-plugins" : "page", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "plugins-toolbar", "data-ekd-plugins-toolbar": "true", children: [
      /* @__PURE__ */ s.jsxs("div", { className: "plugins-toolbar-left", children: [
        /* @__PURE__ */ s.jsx("span", { className: "plugins-summary", "data-ekd-plugins-summary": "true", children: Vi ? "加载中…" : `已安装 ${$l.installedCount} · 未安装 ${$l.availableCount}` }),
        /* @__PURE__ */ s.jsx("div", { className: "plugins-filter-pills", role: "tablist", "aria-label": "按安装状态筛选", children: [
          ["all", "全部"],
          ["installed", "已安装"],
          ["available", "未安装"]
        ].map(([V, ee]) => /* @__PURE__ */ s.jsx(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": S === V,
            className: `plugins-pill ${S === V ? "is-active" : ""}`,
            onClick: () => x(V),
            children: ee
          },
          V
        )) })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "plugins-toolbar-actions", children: [
        wn.length > 0 ? /* @__PURE__ */ s.jsxs(
          "button",
          {
            type: "button",
            className: "plugins-tool-btn is-primary",
            "data-ekd-update-all": "true",
            onClick: () => {
              Fe(null), $e(null), ot(!0);
            },
            disabled: Yt || dl || Kt !== null || _t.length > 0,
            children: [
              /* @__PURE__ */ s.jsx(Ne, { name: "download", size: 13 }),
              /* @__PURE__ */ s.jsx("span", { children: xt ? "批量更新中…" : `全部更新（${wn.length}）` })
            ]
          }
        ) : null,
        /* @__PURE__ */ s.jsx(
          gk,
          {
            checking: Yt,
            checkOnline: ht,
            count: Yi,
            onlineDisabled: Yt || dl || Kt !== null,
            disabled: Jt || Fn || Yt || N,
            pick: i ? Gl : void 0,
            capabilityLabel: Wr,
            onChange: async () => {
              await ea(), await Ea();
            }
          }
        ),
        /* @__PURE__ */ s.jsxs(
          "button",
          {
            type: "button",
            className: "plugins-tool-btn",
            "aria-expanded": N,
            title: "安装本地增强插件",
            onClick: () => N ? zs() : C(!0),
            disabled: Jt || M || ue !== null || xe.busy || Ue || dl,
            children: [
              /* @__PURE__ */ s.jsx(Ne, { name: "plus", size: 13 }),
              /* @__PURE__ */ s.jsx("span", { children: "本地安装" })
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "plugins-cat-bar", role: "tablist", "aria-label": "按使用场景筛选", "data-ekd-category-bar": "true", children: [
      /* @__PURE__ */ s.jsx(
        "button",
        {
          type: "button",
          role: "tab",
          "aria-selected": A === "all",
          className: `plugins-cat-pill ${A === "all" ? "is-active" : ""}`,
          onClick: () => B("all"),
          children: "全部"
        }
      ),
      vo.map((V) => /* @__PURE__ */ s.jsx(
        "button",
        {
          type: "button",
          role: "tab",
          "aria-selected": A === V.key,
          className: `plugins-cat-pill ${A === V.key ? "is-active" : ""}`,
          onClick: () => B(V.key),
          children: V.label
        },
        V.key
      ))
    ] }),
    na,
    pt?.failed.length ? /* @__PURE__ */ s.jsx(
      lt,
      {
        message: `${pt.failed.length} 个扩展更新失败：${pt.failed.map((V) => `${Rt(V.id, { name: V.name }).displayName}：${V.message}`).join("；")}`,
        onDismiss: () => Fe(null)
      }
    ) : null,
    wa ? /* @__PURE__ */ s.jsx(lt, { message: wa, onDismiss: () => vn(null) }) : null,
    Bs,
    aa,
    Yl,
    Jt ? /* @__PURE__ */ s.jsx(Ot, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: "安全模式已开启。所有增强插件都已停用，安装与启用都会被拒绝。关闭安全模式后可以重新启用。" }) }) : null,
    N ? /* @__PURE__ */ s.jsxs(nl, { title: Z ? "确认能力并安装" : "安装本地增强插件", children: [
      Z ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
        Z.description ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: Z.description }) : null,
        /* @__PURE__ */ s.jsxs("dl", { className: "rail-facts", children: [
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsx("dt", { children: "增强插件" }),
            /* @__PURE__ */ s.jsx("dd", { children: Z.name || Z.id })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsx("dt", { children: "版本" }),
            /* @__PURE__ */ s.jsx("dd", { className: "num", children: Z.version })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsx("dt", { children: "插件 API" }),
            /* @__PURE__ */ s.jsxs("dd", { className: "num", children: [
              "v",
              Z.apiVersion
            ] })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsx("dt", { children: "作者" }),
            /* @__PURE__ */ s.jsx("dd", { children: Z.author || "未声明" })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsx("dt", { children: "许可证" }),
            /* @__PURE__ */ s.jsx("dd", { children: Z.license || "未声明" })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsx("dt", { children: "适用宿主" }),
            /* @__PURE__ */ s.jsx("dd", { className: "num", children: Z.hostVersions.join(", ") || "未声明" })
          ] })
        ] }),
        /* @__PURE__ */ s.jsx(Am, { upstream: Z }),
        Z.platformLimitations?.length ? /* @__PURE__ */ s.jsx(Nm, { host: i }) : null,
        /* @__PURE__ */ s.jsxs(Ot, { tone: "warn", children: [
          /* @__PURE__ */ s.jsx("p", { children: /* @__PURE__ */ s.jsx("strong", { children: "安装第三方增强插件前请确认信任边界" }) }),
          /* @__PURE__ */ s.jsx("p", { children: "第三方增强插件运行在当前桌面界面中，与 KimiCode+ 共享同一运行环境，没有独立的系统沙箱：除当前界面会话内容外，还可能触及本机的增强能力与接口。因此只安装来源完全可信的插件。下面的能力清单用于声明与管理插件能调用哪些接口，不能替代你对插件代码的信任审查。" })
        ] }),
        Z.installed ? /* @__PURE__ */ s.jsx(Ot, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: "这个增强插件已经安装过。继续安装会替换它的文件，并按你下面勾选的能力重新授权；增强插件会保持停用，需要再手动启用。" }) }) : null,
        Z.compatible ? null : /* @__PURE__ */ s.jsx(Ot, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: '增强插件没有声明当前宿主版本。安装后需要"强制启用"才能运行，请先确认它可信。' }) }),
        Z.capabilities.length === 0 ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "这个增强插件没有申请任何能力，只能显示自己的界面。" }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "勾选你愿意授予的能力。未勾选的能力增强插件无法使用。" }),
          /* @__PURE__ */ s.jsx(
            xg,
            {
              preview: Z,
              granted: _,
              setGranted: H,
              confirmed: Y,
              setConfirmed: P,
              disabled: xe.busy || Ue,
              capabilityLabel: Wr
            }
          ),
          _.length < Z.capabilities.length ? /* @__PURE__ */ s.jsx(Ot, { tone: "warn", children: /* @__PURE__ */ s.jsxs("p", { children: [
            "你只授予了 ",
            _.length,
            " / ",
            Z.capabilities.length,
            " 项能力。"
          ] }) }) : null
        ] })
      ] }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
        /* @__PURE__ */ s.jsx(rd, { label: "增强插件文件夹或 zip 路径", htmlFor: "plugin-install-path", hint: "只从你选择的本地位置安装。安装后增强插件保持停用，确认能力后再启用。", children: /* @__PURE__ */ s.jsx(
          "input",
          {
            id: "plugin-install-path",
            className: "input",
            value: z,
            disabled: M || ue !== null,
            onChange: (V) => $(V.target.value),
            onKeyDown: (V) => {
              V.key === "Enter" && pl();
            },
            placeholder: "/Users/你/增强插件目录 或 增强插件.zip"
          }
        ) }),
        i ? /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
          /* @__PURE__ */ s.jsx(
            we,
            {
              onClick: () => {
                Us("directory");
              },
              busy: ue === "directory",
              disabled: M || ue === "zip",
              children: "选择插件文件夹"
            }
          ),
          /* @__PURE__ */ s.jsx(
            we,
            {
              onClick: () => {
                Us("zip");
              },
              busy: ue === "zip",
              disabled: M || ue === "directory",
              children: "选择 .zip 包"
            }
          )
        ] }) : null
      ] }),
      F ? /* @__PURE__ */ s.jsx(lt, { message: F, onDismiss: () => D(null) }) : null,
      xe.error ? /* @__PURE__ */ s.jsx(lt, { message: st(xe.error), onDismiss: xe.clearError }) : null,
      /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
        Z ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsxs(
            we,
            {
              variant: "primary",
              icon: "check",
              onClick: () => {
                ko();
              },
              busy: xe.busy || Ue,
              disabled: Gn && !Y,
              children: [
                "授予 ",
                _.length,
                " 项能力并安装"
              ]
            }
          ),
          /* @__PURE__ */ s.jsx(
            we,
            {
              variant: "quiet",
              onClick: () => {
                L(null), H([]), P(!1), xe.clearError();
              },
              disabled: xe.busy || Ue,
              children: "重新选择"
            }
          )
        ] }) : /* @__PURE__ */ s.jsx(we, { variant: "primary", icon: "check", onClick: () => {
          pl();
        }, busy: M, disabled: ue !== null, children: "检查增强插件包" }),
        /* @__PURE__ */ s.jsx(we, { variant: "quiet", onClick: zs, disabled: M || ue !== null || xe.busy || Ue, children: "取消" })
      ] })
    ] }) : null,
    Ul ? /* @__PURE__ */ s.jsx(lt, { message: Ul, onDismiss: () => Bt(null) }) : null,
    !N && xe.error ? /* @__PURE__ */ s.jsx(lt, { message: st(xe.error), onDismiss: xe.clearError }) : null,
    Vi ? /* @__PURE__ */ s.jsx("div", { className: "plugin-card-grid", "data-ekd-plugin-skeleton": "true", "aria-busy": "true", "aria-label": "正在加载扩展目录", children: Array.from({ length: 6 }, (V, ee) => /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-skeleton", "aria-hidden": "true", children: [
      /* @__PURE__ */ s.jsxs("div", { className: "plugin-skel-row", children: [
        /* @__PURE__ */ s.jsx("span", { className: "plugin-skel-bar is-title" }),
        /* @__PURE__ */ s.jsx("span", { className: "plugin-skel-bar is-pill" })
      ] }),
      /* @__PURE__ */ s.jsx("span", { className: "plugin-skel-bar is-line" }),
      /* @__PURE__ */ s.jsx("span", { className: "plugin-skel-bar is-short" })
    ] }, ee)) }) : o.error && !kn ? /* @__PURE__ */ s.jsx(wm, { error: o.error }) : $l.sections.length === 0 ? /* @__PURE__ */ s.jsxs(Bv, { icon: "plugins", title: S === "installed" ? "还没有已安装的增强插件" : "还没有匹配的增强插件", children: [
      /* @__PURE__ */ s.jsx("p", { children: S === "installed" ? "你可以切换到「全部」按需安装官方签名扩展，或从本地文件夹/压缩包安装。" : "核心功能不依赖任何增强插件。你可以拉取官方签名目录按需在线安装，或从本地文件夹/压缩包安装。" }),
      /* @__PURE__ */ s.jsx("div", { className: "inline-actions", children: S !== "all" || A !== "all" ? /* @__PURE__ */ s.jsx(
        we,
        {
          onClick: () => {
            x("all"), B("all");
          },
          children: "查看全部扩展"
        }
      ) : /* @__PURE__ */ s.jsx(
        we,
        {
          variant: "primary",
          icon: "download",
          onClick: () => {
            ht();
          },
          busy: Yt,
          disabled: yt !== null || Kt !== null || xt,
          children: "检查更新"
        }
      ) })
    ] }) : /* @__PURE__ */ s.jsx("div", { className: "plugin-sections", "data-ekd-official-catalog": "true", children: $l.sections.map((V) => /* @__PURE__ */ s.jsxs(
      "section",
      {
        className: `plugin-section is-${V.key}`,
        "data-ekd-catalog-section": V.key,
        children: [
          /* @__PURE__ */ s.jsxs("div", { className: "plugin-section-head", children: [
            /* @__PURE__ */ s.jsx("h2", { children: V.label }),
            /* @__PURE__ */ s.jsx("span", { className: "plugin-section-count", children: V.count })
          ] }),
          V.key === "installed" ? /* @__PURE__ */ s.jsx("ul", { className: "plugin-card-grid", children: V.items.map((ee) => hl(ee)) }) : /* @__PURE__ */ s.jsx("div", { className: "plugin-groups", children: V.groups.map((ee) => /* @__PURE__ */ s.jsxs(
            "div",
            {
              className: "plugin-group",
              "data-ekd-catalog-group": ee.key,
              children: [
                /* @__PURE__ */ s.jsxs("div", { className: "plugin-group-head", children: [
                  /* @__PURE__ */ s.jsx("h3", { children: ee.label }),
                  /* @__PURE__ */ s.jsx("span", { className: "plugin-group-count", children: ee.items.length })
                ] }),
                /* @__PURE__ */ s.jsx("ul", { className: "plugin-card-grid", children: ee.items.map((ce) => hl(ce)) })
              ]
            },
            ee.key
          )) })
        ]
      },
      V.key
    )) }),
    Pt ? /* @__PURE__ */ s.jsxs(
      Dl,
      {
        title: `全部更新 ${wn.length} 个扩展`,
        subtitle: "官方签名 · 一次确认",
        icon: "download",
        busy: xt,
        onClose: () => {
          xt || (ot(!1), $e(null));
        },
        onConfirm: () => {
          Ls(wn);
        },
        confirmDisabled: xt || wn.length === 0,
        dataAttr: { "data-ekd-update-all-modal": "true" },
        children: [
          /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-desc", children: "将按顺序更新以下扩展，配置与本地数据会保留，无需逐个点击。" }),
          /* @__PURE__ */ s.jsx("ul", { className: "plugin-batch-update-list", children: wn.map(({ plugin: V, update: ee }) => {
            const ce = Rt(V.id, V), ve = yt === V.id;
            return /* @__PURE__ */ s.jsxs("li", { "data-ekd-update-all-item": V.id, children: [
              /* @__PURE__ */ s.jsx("span", { children: ce.displayName }),
              /* @__PURE__ */ s.jsxs("span", { className: "num", children: [
                "v",
                V.version,
                " → v",
                ee.latestVersion,
                ve ? " · 更新中…" : ""
              ] })
            ] }, V.id);
          }) }),
          Kl > 0 ? /* @__PURE__ */ s.jsx(Ot, { tone: "warn", children: /* @__PURE__ */ s.jsxs("p", { children: [
            "另有 ",
            Kl,
            " 个更新暂不可应用，已跳过，可在对应扩展详情查看原因。"
          ] }) }) : null,
          xt ? /* @__PURE__ */ s.jsxs("p", { className: "plugin-modal-trust", role: "status", "aria-live": "polite", children: [
            "正在更新 ",
            Math.min(Ee.completed + 1, Ee.total),
            " / ",
            Ee.total,
            "：",
            Ee.name
          ] }) : /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-trust", children: "全部通过官方签名接口校验。若某一项失败，其余扩展仍会继续更新，最后统一显示结果。" }),
          In ? /* @__PURE__ */ s.jsx(lt, { message: In, onDismiss: () => $e(null) }) : null,
          /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-actions", children: [
            /* @__PURE__ */ s.jsx(
              we,
              {
                variant: "quiet",
                onClick: () => ot(!1),
                disabled: xt,
                children: "取消"
              }
            ),
            /* @__PURE__ */ s.jsx(
              we,
              {
                variant: "primary",
                icon: "download",
                onClick: () => {
                  Ls(wn);
                },
                busy: xt,
                disabled: xt || wn.length === 0,
                children: xt ? "正在更新…" : `确认全部更新（${wn.length}）`
              }
            )
          ] })
        ]
      }
    ) : null,
    en ? (() => {
      const V = Rt(en.pluginId, {
        name: en.name,
        description: en.description,
        category: en.category,
        entryHint: en.entryHint
      }), ee = Kt === en.pluginId, ce = en.latestVersion ? `v${en.latestVersion}` : "最新版";
      return /* @__PURE__ */ s.jsxs(
        Dl,
        {
          title: `安装「${V.displayName}」`,
          subtitle: `官方签名 · ${ce}`,
          icon: V.icon,
          busy: ee,
          onClose: () => {
            ol(null), $e(null);
          },
          onConfirm: () => {
            Os(en);
          },
          confirmDisabled: Jt || ee,
          dataAttr: { "data-ekd-official-install-modal": en.pluginId },
          children: [
            /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-desc", children: V.shortDescription }),
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-entry", children: [
              /* @__PURE__ */ s.jsx("strong", { children: "装完位置" }),
              /* @__PURE__ */ s.jsx("span", { children: V.entryHint })
            ] }),
            In ? /* @__PURE__ */ s.jsx(lt, { message: In, onDismiss: () => $e(null) }) : null,
            /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-trust", children: "KimiCode+ 官方签名发布，安装后立即生效，随时可关闭或卸载。" }),
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-actions", children: [
              /* @__PURE__ */ s.jsx(
                we,
                {
                  variant: "quiet",
                  onClick: () => {
                    ol(null), $e(null);
                  },
                  disabled: ee,
                  children: "取消"
                }
              ),
              /* @__PURE__ */ s.jsx(
                we,
                {
                  variant: "primary",
                  onClick: () => {
                    Os(en);
                  },
                  busy: ee,
                  disabled: Jt || ee,
                  children: ee ? "安装中…" : "确认安装"
                }
              )
            ] })
          ]
        }
      );
    })() : null,
    T ? (() => {
      const V = Rt(Ui);
      return /* @__PURE__ */ s.jsxs(
        Dl,
        {
          title: `开启「${V.displayName}」`,
          subtitle: "内置扩展",
          icon: V.icon,
          busy: b,
          onClose: () => {
            U(!1), $e(null);
          },
          onConfirm: () => {
            Hl(!0);
          },
          confirmDisabled: !i || b,
          dataAttr: { "data-ekd-feature-confirm": "multiSession" },
          children: [
            /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-desc", children: V.shortDescription }),
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-entry", children: [
              /* @__PURE__ */ s.jsx("strong", { children: "装完位置" }),
              /* @__PURE__ */ s.jsx("span", { children: V.entryHint })
            ] }),
            In ? /* @__PURE__ */ s.jsx(lt, { message: In, onDismiss: () => $e(null) }) : null,
            /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-trust", children: "KimiCode+ 官方内置扩展，开启后立即生效，随时可关闭。" }),
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-actions", children: [
              /* @__PURE__ */ s.jsx(
                we,
                {
                  variant: "quiet",
                  onClick: () => {
                    U(!1), $e(null);
                  },
                  disabled: b,
                  children: "取消"
                }
              ),
              /* @__PURE__ */ s.jsx(
                we,
                {
                  variant: "primary",
                  onClick: () => {
                    Hl(!0);
                  },
                  busy: b,
                  disabled: !i || b,
                  children: b ? "开启中…" : "确认开启"
                }
              )
            ] })
          ]
        }
      );
    })() : null
  ] });
}
function Xu({ label: a, reason: i }) {
  return /* @__PURE__ */ s.jsxs("p", { className: "ekds-fallback-note", role: "status", "data-ekd-fallback-notice": "true", children: [
    /* @__PURE__ */ s.jsx("strong", { children: "官方页面结构已变，暂时显示在这里。" }),
    /* @__PURE__ */ s.jsx("span", { children: i ? `${a}：${i}` : `当前无法定位官方「${a}」设置区，恢复后会自动回到原位置。` })
  ] });
}
function Sg({
  host: a,
  fallbackReason: i
}) {
  return /* @__PURE__ */ s.jsxs("div", { className: "ekds ekds-official-sec", "data-ekd-official-content": "plugins", children: [
    i ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx("div", { className: "ekds-sec-head", children: /* @__PURE__ */ s.jsx("h3", { className: "ekds-sec-title", children: "KimiCode+ 增强插件" }) }),
      /* @__PURE__ */ s.jsx(Xu, { label: "插件", reason: i })
    ] }) : null,
    /* @__PURE__ */ s.jsx(Yk, { embedded: !0, host: a })
  ] });
}
const Zu = "data-ekd-entry", _m = "data-ekd-sidebar-nav", Kk = "data-ekd-settings-tab", Cm = "data-ekd-official-section", Dm = "ekd-settings-mount", $k = {
  "sidebar.newChat": ["新建会话", "New Session", "New Chat"],
  "sidebar.collapseSidebar": ["收起侧边栏", "Collapse sidebar"],
  "sidebar.expandSidebar": ["展开侧边栏", "Expand sidebar"],
  "header.sessionInfo": ["会话信息", "Session Info"],
  "header.sessionInfoAvailableTabs": ["可打开", "Available to open"],
  "header.toggleSideChat": ["侧边聊天", "Side chat", "Side Chat"],
  "settings.tabs.general": ["通用", "General"],
  "settings.tabs.account": ["账户", "Account"],
  "settings.tabs.agent": ["智能体与会话", "Agent & Sessions"],
  "settings.tabs.providers": ["模型供应商", "Model Providers"],
  "settings.tabs.plugins": ["插件", "Plugins"],
  "settings.tabs.lab": ["实验室", "Lab"],
  "settings.tabs.archived": ["已归档的会话", "已归档", "Archived Sessions", "Archived"],
  "settings.agentDefaults": ["Agent 默认值", "Agent Defaults", "智能体默认值"],
  "settings.secondaryModelSection": ["子智能体", "Subagents", "Secondary Model"],
  "settings.title": ["设置", "Settings"]
}, Qu = {
  account: { id: "dom.settings_account", label: "官方「账户」设置页内容区", title: "账户" },
  agent: { id: "dom.settings_agent", label: "官方「智能体与会话」设置页内容区", title: "智能体与会话" },
  providers: { id: "dom.settings_providers", label: "官方「模型供应商」设置页与模型行", title: "模型供应商" },
  plugins: { id: "dom.settings_plugins", label: "官方「插件」设置页内容区", title: "插件" },
  lab: { id: "dom.settings_lab", label: "官方「实验室」设置页内容区", title: "实验室" }
}, Rm = ["account", "agent", "providers", "plugins", "lab"];
function YS() {
  return { seen: {}, disabledReasons: {} };
}
function Li(a) {
  return (a ?? "").replace(/\s+/g, " ").trim().toLowerCase();
}
function qi(a) {
  if (!a) return "";
  const i = (a.textContent ?? "").trim();
  if (i) return i;
  const r = [];
  for (const o of Array.from(a.children ?? [])) {
    const d = qi(o);
    d && r.push(d);
  }
  return r.join(" ").trim();
}
function Xk(a) {
  try {
    const r = a.querySelector("#app")?.__vue_app__?.config?.globalProperties?.$t;
    if (typeof r == "function")
      return (o) => {
        try {
          const d = r(o);
          if (typeof d == "string" && d.trim() && d !== o)
            return d.trim();
        } catch {
        }
      };
  } catch {
  }
  return null;
}
function Rs(a, i) {
  const r = [], d = Xk(a)?.(i);
  d && r.push(d);
  for (const f of $k[i] ?? [])
    r.includes(f) || r.push(f);
  return r;
}
function sl(a, i) {
  const r = Li(a);
  return r ? i.some((o) => {
    const d = Li(o);
    return d !== "" && (r === d || r.includes(d));
  }) : !1;
}
function Zk(a) {
  return a.hasAttribute(Zu) || a.classList.contains("sit-more") || a.classList.contains("sit-opened") ? !1 : a.classList.contains("sit-link") || a.classList.contains("ui-menu-item");
}
function od(a) {
  const i = a.querySelector("aside.session-info");
  if (i) return i;
  const r = Rs(a, "header.sessionInfo");
  for (const o of Array.from(a.querySelectorAll("aside")))
    if (o.getAttribute("role") === "complementary" && sl(o.getAttribute("aria-label"), r))
      return o;
  return null;
}
function KS(a) {
  const i = od(a);
  if (!i) return null;
  const r = i.querySelector(".si-folders"), o = i.querySelector(".sit");
  return { aside: i, folders: r, before: o };
}
function wg(a) {
  const i = od(a);
  if (!i) return [];
  const r = Rs(a, "header.sessionInfoAvailableTabs"), o = [], d = /* @__PURE__ */ new Set(), f = (h) => {
    d.has(h) || (d.add(h), o.push(h));
  };
  for (const h of Array.from(i.querySelectorAll(".sit-section"))) {
    if (h.querySelector(".sit-available")) {
      f(h);
      continue;
    }
    const y = h.querySelector(".sit-label");
    y && sl(qi(y), r) && Array.from(h.querySelectorAll("button")).some(Zk) && f(h);
  }
  return o;
}
function jg(a) {
  const i = /* @__PURE__ */ new Set(), r = [], o = (d) => {
    i.has(d) || (i.add(d), r.push(d));
  };
  for (const d of Array.from(a.querySelectorAll(".pt-body .sit"))) {
    const f = Array.from(d.querySelectorAll(".sit-section")).filter((h) => h.querySelector(".sit-available"));
    f.length > 0 ? f.forEach(o) : o(d);
  }
  for (const d of Array.from(a.querySelectorAll(".pt-body .pl"))) o(d);
  for (const d of Array.from(a.querySelectorAll(".panel-add-menu"))) o(d);
  return r;
}
function Qk(a) {
  return a.querySelector(".status-tabs, .status-seg") ? "multi-tab" : a.querySelector(".sidebar-actions, .side, button.btn-new-chat") ? "standard" : "unknown";
}
function Ng(a) {
  const i = [], r = /* @__PURE__ */ new Set(), o = (h) => {
    h.parentElement && (h.hasAttribute(Zu) || h.hasAttribute(_m) || r.has(h) || (r.add(h), i.push(h)));
  };
  for (const h of Array.from(a.querySelectorAll("button.btn-new-chat")))
    o(h);
  if (i.length > 0) return i;
  const d = Rs(a, "sidebar.newChat"), f = Array.from(a.querySelectorAll(".sidebar-actions, .side, aside, nav"));
  for (const h of f)
    if (!h.classList.contains("session-info"))
      for (const y of Array.from(h.querySelectorAll("button")))
        y.hasAttribute(Zu) || y.hasAttribute(_m) || (sl(qi(y), d) || sl(y.getAttribute("aria-label"), d) || sl(y.getAttribute("title"), d)) && o(y);
  return i;
}
function cd(a) {
  let i = a.querySelector(".settings-dialog");
  if (!i) {
    for (const f of Array.from(a.querySelectorAll("[role]")))
      if (f.getAttribute("role") === "dialog" && f.querySelector(".settings-tab-list, .settings-region")) {
        i = f;
        break;
      }
  }
  if (!i) return null;
  let r = i.querySelector(".settings-tab-list");
  r || (r = Array.from(i.querySelectorAll("[role]")).find((f) => f.getAttribute("role") === "tablist") ?? null);
  const o = i.querySelector("section.settings-region .body") ?? i.querySelector(".settings-region .body") ?? null, d = r ? Array.from(r.querySelectorAll("button")).filter((f) => f.hasAttribute(Kk) ? !1 : f.getAttribute("role") === "tab" || f.classList.contains("tab")) : [];
  return { dialog: i, tabList: r, body: o, officialTabs: d };
}
function $S(a) {
  const i = a.querySelector("header.chat-header .ch-tail") ?? a.querySelector(".ch .ch-tail");
  return i || a.querySelector(".ch-tail");
}
function Ag(a, i) {
  const r = cd(a);
  if (!r) return null;
  const o = Rs(a, `settings.tabs.${i}`);
  for (const d of r.officialTabs)
    if (sl(qi(d), o) || sl(d.getAttribute("aria-label"), o) || d.getAttribute("data-tab") === i)
      return d;
  return null;
}
function ud(a) {
  return a ? a.getAttribute("aria-selected") === "true" || a.classList.contains("on") : !1;
}
function Ds(a) {
  return a.hasAttribute(Cm) || a.classList.contains(Dm) ? !0 : !!a.closest(`[${Cm}], .${Dm}`);
}
function Qn(a, i) {
  let r = a;
  for (; r && r !== i; ) {
    if (r.hidden || r.hasAttribute("hidden") || r.style?.display === "none") return !0;
    const d = r.getAttribute("style");
    if (d && /(?:^|;)\s*display\s*:\s*none\b/i.test(d)) return !0;
    const f = r.ownerDocument?.defaultView;
    if (f && typeof f.getComputedStyle == "function")
      try {
        if (f.getComputedStyle(r).display === "none") return !0;
      } catch {
      }
    r = r.parentElement;
  }
  return !1;
}
function Mu(a, i) {
  for (const r of i)
    for (const o of Array.from(a.querySelectorAll(r)))
      if (!Ds(o) && !Qn(o, a))
        return o;
  return null;
}
function Eg(a) {
  if (!a) return !1;
  for (const i of Array.from(a.querySelectorAll(".settings-subpage")))
    if (!Ds(i) && !Qn(i, a))
      return !0;
  return !1;
}
function dd(a, i) {
  const r = cd(a);
  if (!r?.body) return null;
  const o = Ag(a, i);
  return ud(o) ? i === "providers" ? Mu(r.body, [".pf", ".ap", ".panel-sections", ".panel"]) : i === "plugins" ? Mu(r.body, [".plugins-panel", ".panel", ".panel-sections", ".sec"]) : Mu(r.body, [".panel", ".panel-sections", ".sec"]) : null;
}
function Mm(a, i, r) {
  const o = Rs(i, r);
  for (const d of Array.from(a.querySelectorAll("section.sec, .sec"))) {
    if (Ds(d) || Qn(d, a)) continue;
    const f = d.querySelector(".sec-title, h3, h4");
    if (sl(qi(f), o))
      return d;
  }
  return null;
}
function XS(a, i) {
  const r = Rs(
    a,
    i === "collapse" ? "sidebar.collapseSidebar" : "sidebar.expandSidebar"
  ).map(Li).filter(Boolean), o = (d) => {
    const f = Li(d.getAttribute("aria-label")), h = Li(d.getAttribute("title"));
    return r.some((y) => f === y || h === y);
  };
  for (const d of Array.from(a.querySelectorAll("button.sidebar-toggle-btn, button.custom-sidebar-toggle")))
    if (!Qn(d) && o(d))
      return d;
  if (i === "collapse") {
    for (const d of Array.from(a.querySelectorAll("button.ch-collapse")))
      if (!Qn(d)) return d;
  }
  for (const d of Array.from(a.querySelectorAll("button[aria-label], button[title]")))
    if (!Qn(d) && o(d))
      return d;
  return null;
}
function Pk(a) {
  const i = a.querySelector(".side-footer");
  return i && i.parentElement ? i : null;
}
function Fk(a) {
  return a.querySelector(".user-menu-trigger") ?? a.querySelector(".side-footer-account") ?? a.querySelector(".user-menu") ?? null;
}
function Jk(a) {
  const i = a.querySelector(".composer");
  return i ? i.querySelector(".composer-toolbar") ?? i.querySelector(".composer-actions") ?? i.querySelector(".composer-footer") ?? i.querySelector(".toolbar") ?? i : null;
}
function Wk(a) {
  const i = dd(a, "providers"), r = i && !Eg(i) ? i : null, o = Array.from((r ?? a).querySelectorAll(".pf")).filter((h) => !Ds(h) && !Qn(h, r)), d = o.find((h) => !h.closest(".ap") && !!h.querySelector(".pmt, .pf-back, .pf-nav, .pf-head-sticky")) ?? o[0] ?? null;
  return d || r || (Array.from(a.querySelectorAll(".ap")).find((h) => !Ds(h) && !Qn(h)) ?? null);
}
function ex(a, i, r) {
  if (i === "cache") {
    const y = a.querySelector("[data-ekd-settings-slot-target='cache'], [data-ekd-settings-root='cache'], [data-ekd-section='cache']");
    if (y && !Qn(y))
      return { container: y, anchor: null, fallback: !1 };
    const p = a.querySelector("[data-ekd-settings-tab='cache']");
    if (p && ud(p)) {
      const m = a.querySelector(".ekd-settings-mount");
      if (m)
        return { container: m, anchor: null, fallback: !1 };
    }
    return null;
  }
  const o = i === "agent-permissions" || i === "agent-subagent" ? "agent" : i, d = dd(a, o);
  if (d && !Eg(d)) {
    if (i === "agent-permissions") {
      const y = Mm(d, a, "settings.agentDefaults");
      return { container: d, anchor: y, fallback: !1 };
    }
    if (i === "agent-subagent") {
      const y = Mm(d, a, "settings.secondaryModelSection");
      return { container: d, anchor: y, fallback: !1 };
    }
    return { container: d, anchor: null, fallback: !1 };
  }
  if (o === "general") return null;
  const f = r ?? a.querySelector("[data-ekd-settings-slot-fallback]");
  return f && nx(a).byId[Qu[o].id]?.status === "disabled" ? { container: f, anchor: null, fallback: !0 } : null;
}
function tx(a) {
  const i = (r) => {
    const o = a?.find((d) => d.id === r) ?? null;
    return o && o.status === "disabled" ? o : null;
  };
  return {
    account: i("dom.settings_account"),
    agent: i("dom.settings_agent"),
    lab: i("dom.settings_lab"),
    plugins: i("dom.settings_plugins")
  };
}
function nx(a, i) {
  const r = {
    seen: { ...i?.seen ?? {} },
    disabledReasons: { ...i?.disabledReasons ?? {} }
  }, o = (/* @__PURE__ */ new Date()).toISOString(), d = [], f = (v, b, E, T, U) => {
    const N = { id: v, group: "dom", label: b, status: E, checkedAt: o };
    T && (N.reason = T), U && (N.detail = U), d.push(N);
  }, h = od(a);
  if (wg(a).length > 0)
    r.seen["dom.session_info_available"] = !0, delete r.disabledReasons["dom.session_info_available"], f("dom.session_info_available", "会话信息「可打开」分组", "available");
  else if (h) {
    const v = "会话信息栏内未找到「可打开」分组，该处插件入口已停用";
    r.disabledReasons["dom.session_info_available"] = v, f("dom.session_info_available", "会话信息「可打开」分组", "disabled", v);
  } else {
    const v = a.querySelector(".ch-session-info");
    if (!!(v && (v.hasAttribute("disabled") || v.getAttribute("aria-pressed") === "false")))
      r.seen["dom.session_info_available"] ? f("dom.session_info_available", "会话信息「可打开」分组", "available", void 0, "会话信息栏当前折叠或由右侧面板隐藏") : f("dom.session_info_available", "会话信息「可打开」分组", "untested", "会话信息栏当前未展开");
    else if (r.seen["dom.session_info_available"] || v || a.querySelector(".chat")) {
      const E = "未找到会话信息「可打开」分组，该处插件入口已停用";
      r.disabledReasons["dom.session_info_available"] = E, f("dom.session_info_available", "会话信息「可打开」分组", "disabled", E);
    } else
      f("dom.session_info_available", "会话信息「可打开」分组", "untested", "打开任意会话后检测会话信息栏");
  }
  const p = a.querySelector(".pt-body"), m = a.querySelector(".pt-shell"), k = jg(a);
  if (!!(p && (m || k.length > 0 || a.querySelector(".ptb-tabs"))))
    r.seen["dom.right_panel"] = !0, delete r.disabledReasons["dom.right_panel"], f("dom.right_panel", "右侧面板空白列表与 + 菜单", "available");
  else {
    const v = "未找到右侧面板容器（.pt-body），右侧面板入口与插件标签已停用";
    r.disabledReasons["dom.right_panel"] = v, f("dom.right_panel", "右侧面板空白列表与 + 菜单", "disabled", v);
  }
  const S = Qk(a);
  if (Ng(a).length > 0)
    r.seen["dom.sidebar_nav"] = !0, delete r.disabledReasons["dom.sidebar_nav"], f("dom.sidebar_nav", "左侧栏「新建会话」行", "available", void 0, S === "multi-tab" ? "多标签页会话列表模式（进行中 / 已完成 / 项目）" : "普通会话列表模式");
  else {
    const v = "未找到左侧栏「新建会话」行，侧栏导航入口已停用";
    r.disabledReasons["dom.sidebar_nav"] = v, f("dom.sidebar_nav", "左侧栏「新建会话」行", "disabled", v);
  }
  const A = cd(a);
  if (A) {
    if (A.tabList && A.body && A.officialTabs.length > 0)
      r.seen["dom.settings_dialog"] = !0, delete r.disabledReasons["dom.settings_dialog"], f("dom.settings_dialog", "设置弹层与标签栏", "available");
    else {
      const v = "设置弹层缺少标签栏或内容区，KimiCode+ 设置入口已停用";
      r.disabledReasons["dom.settings_dialog"] = v, f("dom.settings_dialog", "设置弹层与标签栏", "disabled", v);
    }
    for (const v of Rm) {
      const b = Qu[v];
      if (!A.tabList || !A.body) {
        const U = `设置弹层容器缺失，无法定位「${b.title}」页`;
        r.disabledReasons[b.id] = U, f(b.id, b.label, "disabled", U);
        continue;
      }
      const E = Ag(a, v);
      if (!E) {
        const U = `设置标签栏中未找到「${b.title}」标签`;
        r.disabledReasons[b.id] = U, f(b.id, b.label, "disabled", U);
        continue;
      }
      const T = `「${b.title}」设置页缺少内容区容器`;
      if (ud(E)) {
        const U = dd(a, v);
        if (v === "providers") {
          const N = Array.from(A.body.querySelectorAll(".pf")).filter((z) => !Ds(z) && !Qn(z, A.body)), C = N.find(
            (z) => !z.closest(".ap") && !!z.querySelector(".pf-back, .pf-nav, .pf-head-sticky")
          ) ?? null;
          if (C && !C.querySelector(".pmt")) {
            const z = "模型供应商编辑页缺少模型列表（.pmt），行内能力增强已停用";
            r.disabledReasons[b.id] = z, f(b.id, b.label, "disabled", z);
            continue;
          }
          if (U) {
            r.seen[b.id] = !0, delete r.disabledReasons[b.id];
            const z = N.some(($) => !!$.querySelector(".pmt")?.querySelector(".pmt-grid"));
            f(b.id, b.label, "available", void 0, z ? "已检测到模型供应商表单与模型行" : "已检测到模型供应商设置页内容区");
          } else {
            const z = "「模型供应商」设置页缺少内容区容器";
            r.disabledReasons[b.id] = z, f(b.id, b.label, "disabled", z);
          }
        } else U ? (r.seen[b.id] = !0, delete r.disabledReasons[b.id], f(b.id, b.label, "available")) : (r.disabledReasons[b.id] = T, f(b.id, b.label, "disabled", T));
      } else r.disabledReasons[b.id] === T ? f(b.id, b.label, "disabled", T) : r.seen[b.id] ? (delete r.disabledReasons[b.id], f(b.id, b.label, "available", void 0, "已通过检测")) : (delete r.disabledReasons[b.id], f(b.id, b.label, "untested", `已找到「${b.title}」标签，切入该页后复核内容区`));
    }
  } else {
    if (r.seen["dom.settings_dialog"])
      f("dom.settings_dialog", "设置弹层与标签栏", "available", void 0, "已通过检测，当前设置弹层未打开");
    else if (a.querySelector("button.side-footer-settings, .side-footer, .user-menu-trigger"))
      f("dom.settings_dialog", "设置弹层与标签栏", "untested", "打开官方设置后自动检测");
    else {
      const v = "未找到设置弹层或官方设置入口";
      r.disabledReasons["dom.settings_dialog"] = v, f("dom.settings_dialog", "设置弹层与标签栏", "disabled", v);
    }
    for (const v of Rm) {
      const b = Qu[v];
      r.seen[b.id] ? f(b.id, b.label, "available", void 0, "已通过检测，当前设置弹层未打开") : r.disabledReasons[b.id] ? f(b.id, b.label, "disabled", r.disabledReasons[b.id]) : f(b.id, b.label, "untested", "打开官方设置后自动检测");
    }
  }
  if (Pk(a))
    r.seen["dom.sidebar_footer"] = !0, delete r.disabledReasons["dom.sidebar_footer"], f("dom.sidebar_footer", "会话侧栏底部（Monitor 挂载位）", "available");
  else {
    const v = "未找到侧栏底部（.side-footer），侧栏插件挂载位已停用";
    r.disabledReasons["dom.sidebar_footer"] = v, f("dom.sidebar_footer", "会话侧栏底部（Monitor 挂载位）", "disabled", v);
  }
  const B = Fk(a);
  if (B)
    r.seen["dom.account_menu"] = !0, delete r.disabledReasons["dom.account_menu"], f(
      "dom.account_menu",
      "官方账号菜单",
      "available",
      void 0,
      B.classList.contains("user-menu") ? "已检测到账号弹出菜单" : "已检测到侧栏账号菜单入口"
    );
  else {
    const v = "未找到官方侧栏账号菜单，账号切换仅在「账户」设置页提供";
    r.disabledReasons["dom.account_menu"] = v, f("dom.account_menu", "官方账号菜单", "disabled", v);
  }
  const X = {};
  for (const v of d) X[v.id] = v;
  return { probes: d, byId: X, state: r, sidebarMode: S };
}
const ax = [
  { label: "增强插件", where: "插件 → KimiCode+", tab: "plugins-ekd", note: "按需安装与管理全部 21 项官方扩展、会话并排与本地插件。" }
];
function lx({
  host: a,
  initialContracts: i = null
}) {
  const [r, o] = O.useState(i), d = O.useRef(null), f = O.useCallback(async () => {
    if (d.current) return d.current;
    const x = a.request("contracts.status").then((A) => (A && typeof A == "object" && o(A), A ?? null)).catch(() => null).finally(() => {
      d.current = null;
    });
    return d.current = x, x;
  }, [a]);
  O.useEffect(() => {
    f();
  }, [f]);
  const h = O.useCallback((x) => o(x), []), [y, p] = O.useState(null);
  O.useEffect(() => {
    const x = (A) => p(A.detail);
    return window.addEventListener("ekd:settings-probes", x), () => window.removeEventListener("ekd:settings-probes", x);
  }, []);
  const m = tx(y ?? r?.probes), k = !!(m.account || m.agent || m.lab || m.plugins), w = O.useCallback((x) => {
    x && window.dispatchEvent(new CustomEvent("ekd:settings-slot-fallback-ready"));
  }, []), S = O.useCallback(() => {
    a.openSettings("plugins-ekd").catch(() => {
    });
  }, [a]);
  return /* @__PURE__ */ s.jsxs("div", { className: "ekds ekds-flat", "data-ekd-settings-root": "flat", children: [
    /* @__PURE__ */ s.jsxs("section", { className: "ekds-sec", "data-ekd-section": "entries", children: [
      /* @__PURE__ */ s.jsx("div", { className: "ekds-sec-head", children: /* @__PURE__ */ s.jsx("h2", { className: "ekds-sec-title", children: "功能入口" }) }),
      /* @__PURE__ */ s.jsx("div", { className: "ekds-group", "data-ekd-entry-summary": "true", children: ax.map((x) => /* @__PURE__ */ s.jsxs(
        "button",
        {
          type: "button",
          className: "ekds-row ekds-row-button",
          title: `打开${x.where}`,
          onClick: S,
          children: [
            /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
              /* @__PURE__ */ s.jsx("strong", { children: x.label }),
              /* @__PURE__ */ s.jsx("small", { children: x.note })
            ] }),
            /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-aside ekds-entry-link", children: [
              x.where,
              /* @__PURE__ */ s.jsx("span", { "aria-hidden": "true", children: "›" })
            ] })
          ]
        },
        x.label
      )) })
    ] }),
    /* @__PURE__ */ s.jsxs("section", { className: "ekds-sec", "data-ekd-section": "diagnostics", children: [
      /* @__PURE__ */ s.jsx("div", { className: "ekds-sec-head", children: /* @__PURE__ */ s.jsx("h2", { className: "ekds-sec-title", children: "状态与诊断" }) }),
      /* @__PURE__ */ s.jsx(
        mx,
        {
          host: a,
          contracts: r,
          onContractsChange: h,
          reloadContracts: f
        }
      )
    ] }),
    /* @__PURE__ */ s.jsxs("section", { className: "ekds-sec", "data-ekd-section": "vault", "data-ekd-vault-section": "true", children: [
      /* @__PURE__ */ s.jsx("div", { className: "ekds-sec-head", children: /* @__PURE__ */ s.jsx("h2", { className: "ekds-sec-title", children: "安全与凭据保险库" }) }),
      /* @__PURE__ */ s.jsx(px, { host: a })
    ] }),
    m.account ? /* @__PURE__ */ s.jsxs("section", { className: "ekds-sec", "data-ekd-fallback": "account", children: [
      /* @__PURE__ */ s.jsx("div", { className: "ekds-sec-head", children: /* @__PURE__ */ s.jsx("h2", { className: "ekds-sec-title", children: "账户" }) }),
      /* @__PURE__ */ s.jsx(
        Xu,
        {
          label: "账户",
          reason: m.account.reason || "官方「账户」设置页结构已变；如已安装多账号管理扩展，其界面会自动回落到下方插槽区。"
        }
      )
    ] }) : null,
    m.agent ? /* @__PURE__ */ s.jsxs("section", { className: "ekds-sec", "data-ekd-fallback": "agent", children: [
      /* @__PURE__ */ s.jsx("div", { className: "ekds-sec-head", children: /* @__PURE__ */ s.jsx("h2", { className: "ekds-sec-title", children: "智能体与会话" }) }),
      /* @__PURE__ */ s.jsx(
        Xu,
        {
          label: "智能体与会话",
          reason: m.agent.reason || "官方「智能体与会话」设置页结构已变；如已安装子代理与权限扩展，其界面会自动回落到下方插槽区。"
        }
      )
    ] }) : null,
    m.plugins ? /* @__PURE__ */ s.jsx("section", { className: "ekds-sec", "data-ekd-fallback": "plugins", children: /* @__PURE__ */ s.jsx(
      Sg,
      {
        host: a,
        fallbackReason: m.plugins.reason || "官方「插件」设置页结构已变"
      }
    ) }) : null,
    k ? /* @__PURE__ */ s.jsx("div", { ref: w, className: "ekds-sec ekds-slot-fallback-host", "data-ekd-settings-slot-fallback": "true" }) : null
  ] });
}
const Om = {
  available: "可用",
  disabled: "已停用",
  untested: "未检测"
}, Lm = {
  available: "ready",
  disabled: "faulted",
  untested: "unknown"
}, sx = {
  ready: "允许临时调试端点",
  "signal-disabled": "已禁用调试信号，无法接入",
  "unknown-layout": "无法识别该版本的调试开关"
};
function Pu(a) {
  return a === void 0 || !Number.isFinite(a) ? "" : a >= 1024 * 1024 ? `${(a / (1024 * 1024)).toFixed(1)} MB` : a >= 1024 ? `${(a / 1024).toFixed(1)} KB` : `${a} B`;
}
function co(a) {
  return a === "checking" || a === "downloading" || a === "verifying" || a === "restarting";
}
function ix(a, i = !1) {
  if (i || a?.state === "restarting") return "正在重启并检查核心状态，请稍候…";
  switch (a?.state) {
    case "checking":
      return "正在检查更新…";
    case "downloading":
      return a.totalBytes > 0 ? `正在下载安装包 · ${Math.min(100, Math.floor(100 * a.downloadedBytes / a.totalBytes))}%` : a.downloadedBytes > 0 ? `正在下载安装包 · ${Pu(a.downloadedBytes)}` : "正在下载安装包…";
    case "verifying":
      return "正在校验并准备安装…";
    case "available":
      return a.canApply ? "有新版本可更新" : "有新版本可手动下载";
    case "up_to_date":
      return a.note || "当前已是最新版本";
    case "updated":
      return `核心已更新至 ${a.currentVersion}`;
    case "rolled_back":
      return a.error || "更新失败，已回滚";
    case "error":
      return a.error || "更新操作失败，请重试";
    case "idle":
      return "尚未检查更新";
    default:
      return "正在读取版本状态…";
  }
}
function rx(a) {
  return a.request("update.check");
}
function ox(a, i) {
  return a.request("update.autoCheck", { enabled: i });
}
async function cx(a, i, r, o = () => new Promise((f) => setTimeout(f, 750)), d = Date.now) {
  let f;
  for (; !r.aborted; ) {
    const h = await a.request("update.status").catch(() => null);
    if (r.aborted) break;
    const y = !h || h.state === "restarting";
    if (i(h, y), h && !co(h.state)) return h;
    if (y) {
      if (f ??= d() + 2 * 6e4, d() >= f) break;
    } else
      f = void 0;
    await o();
  }
  return null;
}
function Fu(a, i = !1) {
  if (!a) return "";
  const r = new Date(a);
  return Number.isNaN(r.getTime()) ? "" : i ? r.toLocaleDateString("zh-CN") : r.toLocaleString("zh-CN");
}
function ux({ host: a, fallbackVersion: i, onVersion: r, onRecovered: o }) {
  const [d, f] = O.useState(null), [h, y] = O.useState(null), [p, m] = O.useState(!1), [k, w] = O.useState(!1), [S, x] = O.useState(""), A = O.useCallback(($) => {
    f($), r($.currentVersion);
  }, [r]);
  O.useEffect(() => {
    let $ = !0;
    return a.request("update.status").then((F) => {
      $ && (A(F), co(F.state) && m(!0));
    }).catch((F) => {
      $ && x(Tt(F));
    }), () => {
      $ = !1;
    };
  }, [a, A]), O.useEffect(() => a.subscribe("update", ($) => {
    $ && typeof $ == "object" && "state" in $ && (A($), co($.state) && m(!0));
  }), [a, A]), O.useEffect(() => {
    if (!p) return;
    const $ = new AbortController();
    let F = !1;
    return cx(a, (D, Z) => {
      F ||= Z, w(Z), D && A(D);
    }, $.signal).then((D) => {
      $.signal.aborted || (w(!1), m(!1), (!D || F && D.state === "idle") && x("暂时无法确认更新结果，请确认核心是否运行后再检查更新。"), D && (F || D.state === "updated" || D.state === "rolled_back") && o());
    }), () => $.abort();
  }, [a, o, A, p]);
  async function B() {
    y("check"), x("");
    try {
      A(await rx(a));
    } catch ($) {
      x(Tt($));
      const F = await a.request("update.status").catch(() => null);
      F && A(F);
    } finally {
      y(null);
    }
  }
  async function X() {
    if (d?.canApply) {
      y("apply"), x("");
      try {
        const $ = await a.request("update.apply");
        A($), m(!0);
      } catch ($) {
        const F = await a.request("update.status").catch(() => null);
        F ? (A(F), co(F.state) || F.state === "updated" || F.state === "rolled_back" ? m(!0) : F.state !== "error" && x(Tt($))) : (w(!0), m(!0));
      } finally {
        y(null);
      }
    }
  }
  async function v($) {
    if (h === null) {
      y("auto"), x("");
      try {
        A(await ox(a, $));
      } catch (F) {
        x(Tt(F));
        const D = await a.request("update.status").catch(() => null);
        D && A(D);
      } finally {
        y(null);
      }
    }
  }
  const b = h !== null || p, E = d?.autoCheck !== !1, T = Fu(d?.checkedAt), U = Fu(d?.publishedAt, !0), N = h === "check" ? "正在检查更新…" : h === "apply" ? "正在准备下载…" : ix(d, k), C = S || d?.state === "error" || d?.state === "rolled_back" ? "faulted" : d?.state === "up_to_date" || d?.state === "updated" ? "ready" : "unknown", z = d?.lastAttempt?.error;
  return /* @__PURE__ */ s.jsxs("div", { className: "ekds-group ekds-update", "aria-label": "版本更新", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
      /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
        /* @__PURE__ */ s.jsx("strong", { children: "版本更新" }),
        /* @__PURE__ */ s.jsxs("small", { children: [
          "当前版本 ",
          d?.currentVersion || i || "未知",
          T ? ` · 检查于 ${T}` : ""
        ] })
      ] }),
      /* @__PURE__ */ s.jsx("button", { type: "button", className: "ekds-btn", onClick: () => {
        B();
      }, disabled: b, children: "检查更新" })
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "ekds-update-status", role: "status", "aria-live": "polite", children: [
      /* @__PURE__ */ s.jsx("p", { className: `ekds-note ekds-state is-${C}`, children: S || N }),
      z && z !== N ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note", children: z }) : null,
      d?.state === "downloading" && d.totalBytes > 0 && !k ? /* @__PURE__ */ s.jsx("progress", { value: Math.min(d.downloadedBytes, d.totalBytes), max: d.totalBytes, "aria-label": "更新下载进度" }) : null
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
      /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
        /* @__PURE__ */ s.jsx("strong", { children: "自动检查更新" }),
        /* @__PURE__ */ s.jsx("small", { children: "后台定期检测 KimiCode+ 新版本；发现新版本时在主界面顶栏显示更新提示，不会自动重启客户端。" })
      ] }),
      /* @__PURE__ */ s.jsx(
        zl,
        {
          label: "自动检查更新",
          checked: E,
          disabled: h !== null,
          onChange: ($) => {
            v($);
          }
        }
      )
    ] }),
    d?.updateAvailable ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsxs("strong", { children: [
            "新版本 ",
            d.latestVersion
          ] }),
          U ? /* @__PURE__ */ s.jsxs("small", { children: [
            "发布于 ",
            U
          ] }) : null,
          d.releaseUrl ? /* @__PURE__ */ s.jsx("a", { className: "ekds-update-link", href: d.releaseUrl, target: "_blank", rel: "noreferrer", children: "查看发布页" }) : null
        ] }),
        d.canApply ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "ekds-btn is-primary", onClick: () => {
          X();
        }, disabled: b, children: "下载并更新" }) : null
      ] }),
      /* @__PURE__ */ s.jsx("p", { className: "ekds-note ekds-update-note", children: d.canApply ? "更新并重启核心后，已安装的增强插件会自动保持兼容，原有配置与数据不变。" : d.cannotApplyReason }),
      d.releaseNotes ? /* @__PURE__ */ s.jsxs("details", { className: "ekds-update-notes", children: [
        /* @__PURE__ */ s.jsx("summary", { children: "更新说明" }),
        /* @__PURE__ */ s.jsx("pre", { className: "ekds-log", tabIndex: 0, "aria-label": "更新说明", children: d.releaseNotes })
      ] }) : null
    ] }) : d?.releaseUrl && (S || d.state === "error" || d.state === "rolled_back" || d.state === "up_to_date" && d.latestVersion) ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note ekds-update-note", children: /* @__PURE__ */ s.jsx("a", { className: "ekds-update-link", href: d.releaseUrl, target: "_blank", rel: "noreferrer", children: "查看发布页" }) }) : null
  ] });
}
function zm({
  host: a,
  initialStatus: i = null
}) {
  const [r, o] = O.useState(i), [d, f] = O.useState(null), [h, y] = O.useState(""), [p, m] = O.useState("");
  if (O.useEffect(() => {
    let S = !0;
    return a.request("hostui.status").then((x) => {
      S && x && typeof x == "object" && o(x);
    }).catch(() => {
    }), () => {
      S = !1;
    };
  }, [a]), !r) return null;
  const k = hv(r);
  async function w(S) {
    if (!d) {
      f(S), y(""), m("");
      try {
        const x = await a.request(`hostui.${S}`);
        x && typeof x == "object" && o(x), m(S === "check" ? x?.updateAvailable ? `发现宿主 UI 资源包 v${x.latestVersion}` : "当前宿主 UI 资源包已是最新" : S === "apply" ? "已应用最新签名宿主 UI 资源包，重新接入或刷新窗口后生效。" : "已重置回核心内嵌宿主 UI 资源包。");
      } catch (x) {
        y(Tt(x));
      } finally {
        f(null);
      }
    }
  }
  return /* @__PURE__ */ s.jsxs("div", { className: "ekds-group", "data-ekd-hostui-section": "true", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
      /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
        /* @__PURE__ */ s.jsx("strong", { children: "界面热更新包" }),
        /* @__PURE__ */ s.jsxs("small", { children: [
          k.label,
          r.checkedAt ? ` · 检查于 ${Fu(r.checkedAt)}` : ""
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "ekds-row-actions", children: [
        /* @__PURE__ */ s.jsx("button", { type: "button", className: "ekds-btn", onClick: () => {
          w("check");
        }, disabled: d !== null, children: d === "check" ? "检查中…" : "检查界面包" }),
        r.updateAvailable && r.coreCompatible ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "ekds-btn is-primary", onClick: () => {
          w("apply");
        }, disabled: d !== null, children: d === "apply" ? "应用中…" : `热更 v${r.latestVersion}` }) : null,
        k.showResetButton ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "ekds-btn", onClick: () => {
          w("reset");
        }, disabled: d !== null, children: d === "reset" ? "重置中…" : k.resetButtonLabel }) : null
      ] })
    ] }),
    r.fallbackReason ? /* @__PURE__ */ s.jsxs("p", { className: "ekds-note ekds-update-note", children: [
      "已回退内嵌版：",
      r.fallbackReason
    ] }) : null,
    r.updateAvailable && !r.coreCompatible && r.minCoreVersion ? /* @__PURE__ */ s.jsxs("p", { className: "ekds-note ekds-update-note", children: [
      "最新界面包 v",
      r.latestVersion,
      " 需要核心版本 ",
      r.minCoreVersion,
      " 及以上。"
    ] }) : null,
    h ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note is-error ekds-update-note", children: h }) : null,
    p ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note ekds-update-note", children: p }) : null
  ] });
}
function dx(a) {
  if (!a)
    return {
      mode: "locked",
      badge: "未知",
      tone: "unknown",
      backendLabel: "",
      showPasswordForm: !1,
      showMigrateButton: !1,
      showResetEntry: !1
    };
  const i = a.osKeychainBackend === "MACOS_KEYCHAIN" ? "macOS 钥匙串" : a.osKeychainBackend === "WINDOWS_DPAPI" ? "Windows DPAPI" : "";
  return a.unlocked && a.osKeychain ? {
    mode: "os-unlocked",
    badge: "已解锁",
    tone: "ready",
    backendLabel: i,
    showPasswordForm: !1,
    showMigrateButton: !1,
    showResetEntry: !1
  } : a.unlocked && a.osKeychainAvailable ? {
    mode: "pending-migration",
    badge: "待迁移",
    tone: "warn",
    backendLabel: i,
    showPasswordForm: !0,
    showMigrateButton: !0,
    showResetEntry: !1
  } : a.unlocked ? {
    mode: "manual-unlocked",
    badge: "已解锁",
    tone: "ready",
    backendLabel: i,
    showPasswordForm: !1,
    showMigrateButton: !1,
    showResetEntry: !1
  } : {
    mode: "locked",
    badge: "已锁定",
    tone: "warn",
    backendLabel: i,
    showPasswordForm: !0,
    showMigrateButton: !!a.osKeychainAvailable,
    showResetEntry: !!(a.legacyPasswordVault || a.osKeychainAvailable)
  };
}
function Um(a) {
  return {
    unlocked: a.unlocked === !0,
    osKeychain: a.osKeychain === !0,
    osKeychainAvailable: a.osKeychainAvailable === !0,
    osKeychainBackend: typeof a.osKeychainBackend == "string" ? a.osKeychainBackend : "",
    legacyPasswordVault: a.legacyPasswordVault === !0
  };
}
function fx(a) {
  return {
    unlocked: a.vaultUnlocked === !0,
    osKeychain: a.vaultOsKeychain === !0,
    osKeychainAvailable: a.vaultOsKeychainAvailable === !0,
    osKeychainBackend: typeof a.vaultOsKeychainBackend == "string" ? a.vaultOsKeychainBackend : "",
    legacyPasswordVault: a.legacyPasswordVault === !0
  };
}
function px({
  host: a,
  initialStatus: i = null
}) {
  const [r, o] = O.useState(i), [d, f] = O.useState(i === null), [h, y] = O.useState(""), [p, m] = O.useState(!1), [k, w] = O.useState(null), [S, x] = O.useState(""), [A, B] = O.useState(""), X = O.useCallback(async () => {
    try {
      const C = await ll.vault();
      o(Um(C)), x("");
    } catch (C) {
      x(Tt(C));
    } finally {
      f(!1);
    }
  }, []);
  O.useEffect(() => {
    i === null && X();
    const C = a.subscribe("accounts", () => {
      X();
    });
    return () => {
      C();
    };
  }, [a, i, X]);
  const v = dx(r);
  async function b(C) {
    if (!h.trim() || k !== null) return;
    const z = r?.unlocked === !0;
    w(C), x(""), B("");
    try {
      await ll.unlock(h), y("");
      const $ = Um(await ll.vault());
      o($), m(!1), $.osKeychain ? B(
        z ? "已迁移至系统钥匙串，之后启动将自动解锁。" : "凭据保险库已解锁并迁移至系统钥匙串，之后启动将自动解锁。"
      ) : B(C === "migrate" ? "凭据保险库已解锁，但系统钥匙串写入未生效，请检查系统钥匙串授权。" : "加密凭据保险库已解锁。");
    } catch ($) {
      x(Tt($));
    } finally {
      w(null);
    }
  }
  async function E() {
    if (k === null) {
      w("reset"), x(""), B("");
      try {
        const C = await Rv(a), z = fx(C);
        o(z), m(!1), y(""), B(
          z.unlocked ? "已重置并切换为系统钥匙串自动托管，当前官方登录状态未受影响。" : "凭据保险库已重置，请设置新的加密库密码；当前官方登录状态未受影响。"
        );
      } catch (C) {
        x(Tt(C));
      } finally {
        w(null);
      }
    }
  }
  if (d && !r)
    return /* @__PURE__ */ s.jsx("div", { className: "ekds-group", children: /* @__PURE__ */ s.jsx("div", { className: "ekds-row", children: /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
      /* @__PURE__ */ s.jsx("strong", { children: "凭据保险库" }),
      /* @__PURE__ */ s.jsx("small", { children: "正在读取凭据保险库状态…" })
    ] }) }) });
  if (!r)
    return /* @__PURE__ */ s.jsx("div", { className: "ekds-group", children: /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
      /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
        /* @__PURE__ */ s.jsx("strong", { children: "凭据保险库" }),
        /* @__PURE__ */ s.jsx("small", { children: S || "暂时无法读取凭据保险库状态。" })
      ] }),
      /* @__PURE__ */ s.jsx("button", { type: "button", className: "ekds-btn", onClick: () => {
        X();
      }, children: "重试" })
    ] }) });
  if (v.mode === "os-unlocked")
    return /* @__PURE__ */ s.jsxs("div", { className: "ekds-group", children: [
      /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsx("strong", { children: "凭据保险库" }),
          /* @__PURE__ */ s.jsxs("small", { children: [
            "已通过系统钥匙串自动解锁",
            v.backendLabel ? `（${v.backendLabel}）` : ""
          ] })
        ] }),
        /* @__PURE__ */ s.jsx("span", { className: "ekds-state is-ready", "data-ekd-vault-status": "os-unlocked", children: v.badge })
      ] }),
      A ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note is-ok ekds-update-note", role: "status", children: A }) : null
    ] });
  if (v.mode === "manual-unlocked")
    return /* @__PURE__ */ s.jsxs("div", { className: "ekds-group", children: [
      /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsx("strong", { children: "凭据保险库" }),
          /* @__PURE__ */ s.jsx("small", { children: "已手动解锁。当前系统未检测到可用的钥匙串服务，重启核心后需要重新输入密码。" })
        ] }),
        /* @__PURE__ */ s.jsx("span", { className: "ekds-state is-ready", "data-ekd-vault-status": "manual-unlocked", children: v.badge })
      ] }),
      A ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note is-ok ekds-update-note", role: "status", children: A }) : null
    ] });
  const T = v.mode === "pending-migration", U = !!(!r.unlocked && (r.legacyPasswordVault || r.osKeychainAvailable)), N = !!r.osKeychainAvailable;
  return /* @__PURE__ */ s.jsxs("div", { className: "ekds-body", children: [
    /* @__PURE__ */ s.jsxs(
      "form",
      {
        className: "ekds-group ekds-acc-unlock",
        onSubmit: (C) => {
          C.preventDefault(), b(T ? "migrate" : "unlock");
        },
        children: [
          /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
            /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
              /* @__PURE__ */ s.jsx("strong", { children: T ? "凭据保险库待迁移至系统钥匙串" : U ? "检测到旧版手动密码凭据保险库" : "解锁加密凭据保险库" }),
              /* @__PURE__ */ s.jsx("small", { children: T ? `当前保险库已手动解锁，尚未交由${v.backendLabel || "系统钥匙串"}托管。输入原密码即可一键迁移，后续启动将自动解锁。` : N ? `输入原密码解锁即可恢复已保存账号与插件凭据；解锁后可同步迁移至${v.backendLabel || "系统钥匙串"}自动托管，无需再记密码。` : "账号令牌与插件密钥只加密保存在本地增强核心，输入原密码解锁后即可恢复访问。" })
            ] }),
            /* @__PURE__ */ s.jsx("span", { className: `ekds-state is-${v.tone}`, "data-ekd-vault-status": v.mode, children: v.badge })
          ] }),
          /* @__PURE__ */ s.jsx("div", { className: "ekds-row", children: /* @__PURE__ */ s.jsxs("div", { className: "ekds-acc-unlock-controls", children: [
            /* @__PURE__ */ s.jsx(
              "input",
              {
                type: "password",
                className: "ekds-input",
                placeholder: U || T ? "输入原密码" : "输入加密库密码",
                "aria-label": "凭据保险库密码",
                autoComplete: "current-password",
                "data-ekd-vault-password": "true",
                value: h,
                disabled: k !== null,
                onChange: (C) => y(C.target.value)
              }
            ),
            T ? null : /* @__PURE__ */ s.jsx(
              "button",
              {
                type: "submit",
                className: "ekds-btn is-primary",
                "data-ekd-vault-unlock": "true",
                disabled: !h.trim() || k !== null,
                children: k === "unlock" ? "解锁中…" : "解锁"
              }
            ),
            v.showMigrateButton ? /* @__PURE__ */ s.jsx(
              "button",
              {
                type: T ? "submit" : "button",
                className: T ? "ekds-btn is-primary" : "ekds-btn",
                "data-ekd-vault-migrate": "true",
                disabled: !h.trim() || k !== null,
                onClick: T ? void 0 : () => {
                  b("migrate");
                },
                children: k === "migrate" ? "迁移中…" : "一键迁移至系统钥匙串"
              }
            ) : null
          ] }) }),
          v.showResetEntry ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
            /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
              /* @__PURE__ */ s.jsx("strong", { children: "忘记了旧密码？" }),
              /* @__PURE__ */ s.jsx("small", { children: N ? "可以重置凭据保险库：旧的加密账号令牌与插件密钥会被清空，并立即建立一个由系统钥匙串托管的新库；不会退出当前官方 Kimi 登录。" : "可以重置凭据保险库：旧的加密账号令牌与插件密钥会被清空，随后可设置新的加密库密码；不会退出当前官方 Kimi 登录。" })
            ] }),
            /* @__PURE__ */ s.jsx(
              "button",
              {
                type: "button",
                className: "ekds-btn",
                disabled: k !== null,
                "data-ekd-vault-reset": "open",
                onClick: () => {
                  m(!0), x(""), B("");
                },
                children: "忘记密码，重置凭据库"
              }
            )
          ] }) : null
        ]
      }
    ),
    v.showResetEntry && p ? /* @__PURE__ */ s.jsxs(
      "div",
      {
        className: "ekds-acc-confirm",
        role: "group",
        "aria-label": "重置凭据保险库确认",
        "data-ekd-vault-reset": "confirm",
        children: [
          /* @__PURE__ */ s.jsx("strong", { children: "确认重置凭据保险库？" }),
          /* @__PURE__ */ s.jsxs("p", { className: "ekds-note", children: [
            "重置会清空旧凭据库中已加密的账号令牌和插件密钥，",
            N ? "并立即建立一个由系统钥匙串托管的新库。" : "随后需要设置一个新的加密库密码。",
            "这不会让你退出当前官方 Kimi 账号，登录状态保持不变。"
          ] }),
          /* @__PURE__ */ s.jsxs("div", { className: "ekds-acc-confirm-actions", children: [
            /* @__PURE__ */ s.jsx(
              "button",
              {
                type: "button",
                className: "ekds-btn is-danger",
                "data-ekd-vault-reset-confirm": "true",
                disabled: k !== null,
                onClick: () => {
                  E();
                },
                children: k === "reset" ? "重置中…" : "确认重置凭据库"
              }
            ),
            /* @__PURE__ */ s.jsx(
              "button",
              {
                type: "button",
                className: "ekds-btn",
                disabled: k !== null,
                onClick: () => m(!1),
                children: "取消"
              }
            )
          ] })
        ]
      }
    ) : null,
    S ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note is-error", role: "alert", children: S }) : null,
    A ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note is-ok", role: "status", children: A }) : null
  ] });
}
function hx({ onChanged: a }) {
  const [i, r] = O.useState(null), [o, d] = O.useState(!1), [f, h] = O.useState(""), [y, p] = O.useState("");
  O.useEffect(() => {
    let k = !0;
    return Ge.settings.get().then((w) => {
      k && w && typeof w == "object" && r(w);
    }).catch(() => {
    }), () => {
      k = !1;
    };
  }, []);
  async function m(k) {
    if (!(o || !i)) {
      d(!0), h(""), p("");
      try {
        const w = await Ge.settings.put({ ...i, safeMode: k });
        r(w);
        const S = await oo();
        a?.(), p(
          S ? `安全模式已${k ? "开启" : "关闭"}，但界面同步失败：${S}` : k ? "安全模式已开启，全部增强插件已停用。" : "安全模式已关闭，可重新启用增强插件。"
        );
      } catch (w) {
        h(Tt(w));
        const S = await Ge.settings.get().catch(() => null);
        S && r(S);
      } finally {
        d(!1);
      }
    }
  }
  return /* @__PURE__ */ s.jsxs("div", { className: "ekds-group", "data-ekd-safe-mode-section": "true", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
      /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
        /* @__PURE__ */ s.jsx("strong", { children: "安全模式" }),
        /* @__PURE__ */ s.jsx("small", { children: "开启后停用全部增强插件并拒绝安装与启用，仅保留核心状态、诊断与更新，不会删除插件数据。" })
      ] }),
      /* @__PURE__ */ s.jsx(
        zl,
        {
          label: "安全模式",
          checked: !!i?.safeMode,
          disabled: o || !i,
          onChange: (k) => {
            m(k);
          }
        }
      )
    ] }),
    f ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note is-error ekds-update-note", children: f }) : null,
    y ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note ekds-update-note", children: y }) : null
  ] });
}
function mx({
  host: a,
  contracts: i,
  onContractsChange: r,
  reloadContracts: o
}) {
  const { health: d, refreshHealth: f } = Lv(), [h, y] = O.useState(""), [p, m] = O.useState(null), [k, w] = O.useState(null), [S, x] = O.useState(""), [A, B] = O.useState(!1), [X, v] = O.useState(!1), [b, E] = O.useState(!1), [T, U] = O.useState(!1), N = O.useCallback(async () => {
    try {
      const [Y, P, W] = await Promise.all([
        a.request("attach.status"),
        a.request("diagnostics.get"),
        // Shares the summary's single in-flight read instead of issuing a third.
        o().catch(() => null)
      ]);
      m(Y), w(P), W && r(W), x("");
    } catch (Y) {
      x(Tt(Y));
    }
  }, [a, r, o]), C = O.useCallback(() => {
    N();
  }, [N]);
  O.useEffect(() => {
    N();
  }, [N]), O.useEffect(() => {
    const Y = (P) => {
      P.detail?.source !== "diagnostics" && N();
    };
    return window.addEventListener("ekd:attach-changed", Y), () => window.removeEventListener("ekd:attach-changed", Y);
  }, [N]);
  async function z(Y, P) {
    B(!0), x("");
    try {
      P ? await a.request("attach.enable", { residentOption: P, enabled: Y }) : (await a.request(Y ? "attach.enable" : "attach.disable", Y ? { allowDailyInstance: X } : {}), v(!1)), await N(), window.dispatchEvent(new CustomEvent("ekd:attach-changed", { detail: { source: "diagnostics" } }));
    } catch (W) {
      await N(), x(Tt(W));
    } finally {
      B(!1);
    }
  }
  const $ = !!h || d?.status === "OK", F = /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("div", { className: "ekds-group", children: /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
      /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
        /* @__PURE__ */ s.jsx("strong", { children: "增强核心" }),
        /* @__PURE__ */ s.jsx("small", { children: $ ? `运行中 · 版本 ${h || d?.version || "未知"}` : "未连接，下面的状态可能不是最新的" })
      ] }),
      /* @__PURE__ */ s.jsx("span", { className: `ekds-state is-${$ ? "ready" : "unknown"}`, children: $ ? "运行中" : "未连接" })
    ] }) }),
    /* @__PURE__ */ s.jsx(hx, { onChanged: f }),
    /* @__PURE__ */ s.jsx(ux, { host: a, fallbackVersion: d?.version, onVersion: y, onRecovered: N })
  ] });
  if (!p)
    return /* @__PURE__ */ s.jsxs("div", { className: "ekds-body", children: [
      F,
      /* @__PURE__ */ s.jsx("p", { className: "ekds-note", children: S || "正在读取宿主接入状态…" }),
      /* @__PURE__ */ s.jsxs("details", { className: "ekds-disclosure", "data-ekd-advanced-diagnostics": "true", children: [
        /* @__PURE__ */ s.jsxs("summary", { className: "ekds-disclosure-summary", children: [
          /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
            /* @__PURE__ */ s.jsx("strong", { children: "高级与排查" }),
            /* @__PURE__ */ s.jsx("small", { children: "界面热更新包、契约检测、模块、接入日志与开源许可" })
          ] }),
          /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 15, className: "ekds-disclosure-chevron" })
        ] }),
        /* @__PURE__ */ s.jsx("div", { className: "ekds-disclosure-body", children: /* @__PURE__ */ s.jsx(zm, { host: a }) })
      ] })
    ] });
  const D = p.host.running === !0, Z = p.host.dailyInstance === !0, L = (d?.modules ?? []).filter((Y) => Y.id !== "bridge"), _ = k?.attachLog, H = k?.notices, q = i?.appVersion || p.host.appVersion || p.last?.appVersion || "未知", I = i?.versionNote || p.last?.versionNote || "", M = p.autoAttachKind === "windows_launcher" || p.platform === "windows", se = p.host.debugPortWarning || p.last?.debugPortWarning || "", ue = (i?.probes ?? []).filter((Y) => Y.group === "dom"), R = (i?.probes ?? []).filter((Y) => Y.group === "api");
  return /* @__PURE__ */ s.jsxs("div", { className: "ekds-body", children: [
    F,
    /* @__PURE__ */ s.jsxs("div", { className: "ekds-group", children: [
      /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsx("strong", { children: "Kimi Code" }),
          /* @__PURE__ */ s.jsx("small", { children: D ? `${Z ? "日常客户端" : "隔离宿主"} · 版本 ${q}` : p.host.reason || "未检测到正在运行的客户端" })
        ] }),
        /* @__PURE__ */ s.jsx("span", { className: `ekds-state is-${D ? "ready" : "unknown"}`, children: D ? "运行中" : "未运行" })
      ] }),
      se ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", "data-ekd-debug-port-warning": "true", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsx("strong", { children: "调试端口安全告警" }),
          /* @__PURE__ */ s.jsx("small", { children: se })
        ] }),
        /* @__PURE__ */ s.jsx("span", { className: "ekds-state is-faulted", children: "告警" })
      ] }) : null,
      I ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", "data-ekd-unverified-version": "true", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsx("strong", { children: "版本验证状态" }),
          /* @__PURE__ */ s.jsx("small", { children: `${I.replace(/。$/, "")}。该官方版本不在人工验收清单内，但界面与接口兼容检测已通过，可正常使用，无需额外操作。` })
        ] }),
        /* @__PURE__ */ s.jsx("span", { className: "ekds-state is-warn", children: "自动兼容" })
      ] }) : null,
      /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsx("strong", { children: "随 Kimi Code 启动自动接入" }),
          /* @__PURE__ */ s.jsx("small", { children: p.available ? p.agent.needsMigration ? "当前使用旧版自动接入。请关闭后重新开启，启用登录常驻。" : p.windowsResident ? p.agent.enabled ? "登录 Windows 时启动本地修改版。关闭会一并停用自动恢复，当前核心继续运行。" : "开启后，登录 Windows 时启动本地修改版，同时开启异常退出自动恢复。" : !M && p.agent.enabled ? "开启后，登录系统时会启动增强核心。关闭后仅停用下次开机自动接入，当前运行中的核心会平滑接管并保持连接。" : "开启后，登录系统时会启动增强核心。像平常一样打开 Kimi Code 即可自动接入。" : p.unavailableReason })
        ] }),
        /* @__PURE__ */ s.jsx(
          zl,
          {
            label: "随 Kimi Code 启动自动接入",
            hideLabel: !0,
            checked: p.agent.enabled,
            disabled: A || !p.available || !!(p.windowsResident?.daily && !p.agent.enabled && !X),
            onChange: (Y) => {
              z(Y);
            }
          }
        )
      ] }),
      p.windowsResident ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
        /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
          /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
            /* @__PURE__ */ s.jsx("strong", { children: "增强核心异常退出后自动恢复" }),
            /* @__PURE__ */ s.jsx("small", { children: p.windowsResident.configured ? "每分钟检查一次。正常退出后暂停到下次登录或手动启动。强制结束会触发恢复。" : "请先用本地修改版开启自动接入。恢复只重启增强核心，不会重新发送消息。" })
          ] }),
          /* @__PURE__ */ s.jsx(
            zl,
            {
              label: "增强核心异常退出后自动恢复",
              hideLabel: !0,
              checked: p.windowsResident.recovery,
              disabled: A || !p.available || !p.windowsResident.configured,
              onChange: (Y) => {
                z(Y, "recovery");
              }
            }
          )
        ] }),
        /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
          /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
            /* @__PURE__ */ s.jsx("strong", { children: "内存保护" }),
            /* @__PURE__ */ s.jsx("small", { children: "增强核心的内存软目标为 768 MiB，保留更低的环境设置。立即生效，手动启动也适用。" })
          ] }),
          /* @__PURE__ */ s.jsx(
            zl,
            {
              label: "内存保护",
              hideLabel: !0,
              checked: p.windowsResident.memory,
              disabled: A || !p.available,
              onChange: (Y) => {
                z(Y, "memory");
              }
            }
          )
        ] })
      ] }) : null,
      p.platform === "darwin" && p.agent.launcherPath ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsx("strong", { children: "手动启动入口" }),
          /* @__PURE__ */ s.jsx("small", { children: `关闭自动接入或重启电脑后，可通过聚焦搜索或访达打开 ${p.agent.launcherPath} 重新启动并接入。` })
        ] }),
        /* @__PURE__ */ s.jsx("span", { className: "ekds-state is-ready", children: "已就绪" })
      ] }) : null,
      p.agent.legacyCorePresent ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note", children: "检测到手工配置的旧核心登录项。如需迁移，请先开启产品的自动接入，再停用旧手工项。产品常驻核心会在已有核心退出后接管。" }) : null,
      (Z || p.windowsResident?.daily) && !p.agent.enabled ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsx("strong", { children: "接入日常客户端" }),
          /* @__PURE__ */ s.jsx("small", { children: "当前检测到的是你正在使用的客户端。接入会改变它的界面，需要你明确同意。" })
        ] }),
        /* @__PURE__ */ s.jsxs("label", { className: "ekds-check", children: [
          /* @__PURE__ */ s.jsx("input", { type: "checkbox", checked: X, onChange: (Y) => v(Y.target.checked) }),
          "我知道会改变当前界面"
        ] })
      ] }) : null,
      p.agent.error ? /* @__PURE__ */ s.jsx("div", { className: "ekds-row", children: /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
        /* @__PURE__ */ s.jsx("strong", { children: "后台接入状态" }),
        /* @__PURE__ */ s.jsx("small", { children: p.agent.error })
      ] }) }) : null,
      p.platform === "windows" ? /* @__PURE__ */ s.jsx("div", { className: "ekds-row", children: /* @__PURE__ */ s.jsxs("div", { className: "ekds-row-label", children: [
        /* @__PURE__ */ s.jsx("strong", { children: "当前接入" }),
        /* @__PURE__ */ s.jsx(qv, { status: p, host: a, refresh: C })
      ] }) }) : null
    ] }),
    S ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note is-error", children: S }) : null,
    /* @__PURE__ */ s.jsxs("details", { className: "ekds-disclosure", "data-ekd-advanced-diagnostics": "true", children: [
      /* @__PURE__ */ s.jsxs("summary", { className: "ekds-disclosure-summary", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsx("strong", { children: "高级与排查" }),
          /* @__PURE__ */ s.jsx("small", { children: "界面热更新包、契约检测、模块、接入日志与开源许可" })
        ] }),
        /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 15, className: "ekds-disclosure-chevron" })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "ekds-disclosure-body", children: [
        /* @__PURE__ */ s.jsx(zm, { host: a }),
        D || p.last && p.platform !== "windows" ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-group", children: [
          D ? /* @__PURE__ */ s.jsxs("dl", { className: "ekds-facts is-inset", children: [
            /* @__PURE__ */ s.jsxs("div", { children: [
              /* @__PURE__ */ s.jsx("dt", { children: "进程号" }),
              /* @__PURE__ */ s.jsx("dd", { className: "num", children: p.host.pid ?? "—" })
            ] }),
            /* @__PURE__ */ s.jsxs("div", { children: [
              /* @__PURE__ */ s.jsx("dt", { children: "客户端版本" }),
              /* @__PURE__ */ s.jsxs("dd", { children: [
                q,
                I ? `（${I}）` : ""
              ] })
            ] }),
            /* @__PURE__ */ s.jsxs("div", { children: [
              /* @__PURE__ */ s.jsx("dt", { children: "调试开关" }),
              /* @__PURE__ */ s.jsx("dd", { children: sx[p.host.fuse ?? ""] ?? "未知" })
            ] }),
            M && p.host.debugPort ? /* @__PURE__ */ s.jsxs("div", { children: [
              /* @__PURE__ */ s.jsx("dt", { children: "本机调试端口" }),
              /* @__PURE__ */ s.jsxs("dd", { className: "num", children: [
                "127.0.0.1:",
                p.host.debugPort
              ] })
            ] }) : /* @__PURE__ */ s.jsxs("div", { children: [
              /* @__PURE__ */ s.jsx("dt", { children: "临时调试端口" }),
              /* @__PURE__ */ s.jsx("dd", { children: p.host.inspectorBusy ? "已被占用，本次不会接入" : "空闲" })
            ] }),
            p.host.debugInstance ? /* @__PURE__ */ s.jsxs("div", { children: [
              /* @__PURE__ */ s.jsx("dt", { children: "启动参数" }),
              /* @__PURE__ */ s.jsx("dd", { children: "带调试参数的实例，不会自动接入" })
            ] }) : null
          ] }) : null,
          p.last && p.platform !== "windows" ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
            /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
              /* @__PURE__ */ s.jsx("strong", { children: "上次接入" }),
              /* @__PURE__ */ s.jsx("small", { children: p.last.error || `已接入进程 ${p.last.hostPid ?? "—"}（客户端 ${p.last.appVersion ?? "未知版本"}）` })
            ] }),
            /* @__PURE__ */ s.jsx("span", { className: `ekds-state is-${p.last.status === "installed" ? "ready" : "faulted"}`, children: p.last.status === "installed" ? "成功" : "未接入" })
          ] }) : null
        ] }) : null,
        i ? /* @__PURE__ */ s.jsxs("section", { className: "ekds-section", "data-ekd-contracts": "true", children: [
          /* @__PURE__ */ s.jsxs("div", { className: "ekds-section-head", children: [
            /* @__PURE__ */ s.jsx("h3", { children: "契约检测" }),
            /* @__PURE__ */ s.jsx("button", { type: "button", className: "ekds-btn", onClick: () => {
              N();
            }, children: "重新检测" })
          ] }),
          /* @__PURE__ */ s.jsx("p", { className: "ekds-note", children: "按界面注入点与官方本地接口逐项检测，单项失效只停用对应功能，官方页探针不通过时对应内容会自动回落到本页。" }),
          ue.length > 0 ? /* @__PURE__ */ s.jsx("div", { className: "ekds-group", children: ue.map((Y) => /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", "data-ekd-probe": Y.id, children: [
            /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
              /* @__PURE__ */ s.jsx("strong", { children: Y.label }),
              /* @__PURE__ */ s.jsx("small", { children: Y.reason || Y.detail || (Y.status === "available" ? "检测通过" : "暂未检测") })
            ] }),
            /* @__PURE__ */ s.jsx("span", { className: `ekds-state is-${Lm[Y.status] ?? "unknown"}`, children: Om[Y.status] ?? Y.status })
          ] }, Y.id)) }) : null,
          R.length > 0 ? /* @__PURE__ */ s.jsx("div", { className: "ekds-group", children: R.map((Y) => /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", "data-ekd-probe": Y.id, children: [
            /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
              /* @__PURE__ */ s.jsx("strong", { children: Y.label }),
              /* @__PURE__ */ s.jsx("small", { children: Y.reason || Y.detail || (Y.status === "available" ? "接口与字段检测通过" : "暂未检测") })
            ] }),
            /* @__PURE__ */ s.jsx("span", { className: `ekds-state is-${Lm[Y.status] ?? "unknown"}`, children: Om[Y.status] ?? Y.status })
          ] }, Y.id)) }) : null
        ] }) : null,
        /* @__PURE__ */ s.jsxs("section", { className: "ekds-section", children: [
          /* @__PURE__ */ s.jsx("h3", { children: "模块" }),
          L.length === 0 ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note", children: "还没有读到模块状态。" }) : /* @__PURE__ */ s.jsx("div", { className: "ekds-group", children: L.map((Y) => /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
            /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
              /* @__PURE__ */ s.jsx("strong", { children: Y.id }),
              /* @__PURE__ */ s.jsx("small", { children: Y.message || "可用" })
            ] }),
            /* @__PURE__ */ s.jsx("span", { className: `ekds-state is-${Y.state.toLowerCase()}`, children: Y.state })
          ] }, Y.id)) })
        ] }),
        /* @__PURE__ */ s.jsxs("section", { className: "ekds-section", children: [
          /* @__PURE__ */ s.jsx("h3", { children: "接入日志与开源许可" }),
          /* @__PURE__ */ s.jsxs("div", { className: "ekds-group", children: [
            /* @__PURE__ */ s.jsxs(
              "button",
              {
                type: "button",
                className: "ekds-row ekds-row-button",
                "aria-expanded": b,
                onClick: () => E((Y) => !Y),
                children: [
                  /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
                    /* @__PURE__ */ s.jsx("strong", { children: "接入日志" }),
                    /* @__PURE__ */ s.jsx("small", { children: _?.available ? `${Pu(_.bytes)} · ${_.note ?? "显示末尾 8 KiB，已脱敏"}` : _?.note || "正在读取" })
                  ] }),
                  /* @__PURE__ */ s.jsx(Ne, { name: b ? "chevronUp" : "chevronDown", size: 15, className: "ekds-chevron" })
                ]
              }
            ),
            b && _ ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-file", children: [
              /* @__PURE__ */ s.jsx("p", { className: "ekds-file-path", children: /* @__PURE__ */ s.jsx("code", { children: _.path }) }),
              _.available ? /* @__PURE__ */ s.jsx("pre", { className: "ekds-log", tabIndex: 0, "aria-label": "接入日志末尾", children: _.tail }) : /* @__PURE__ */ s.jsx("p", { className: "ekds-note", children: _.note })
            ] }) : null,
            /* @__PURE__ */ s.jsxs(
              "button",
              {
                type: "button",
                className: "ekds-row ekds-row-button",
                "aria-expanded": T,
                onClick: () => U((Y) => !Y),
                children: [
                  /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
                    /* @__PURE__ */ s.jsx("strong", { children: "开源许可" }),
                    /* @__PURE__ */ s.jsx("small", { children: H?.available ? `${Pu(H.bytes)} · ${H.note ?? "显示开头 2 KiB"}` : H?.note || "正在读取" })
                  ] }),
                  /* @__PURE__ */ s.jsx(Ne, { name: T ? "chevronUp" : "chevronDown", size: 15, className: "ekds-chevron" })
                ]
              }
            ),
            T && H ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-file", children: [
              /* @__PURE__ */ s.jsx("p", { className: "ekds-file-path", children: /* @__PURE__ */ s.jsx("code", { children: H.path }) }),
              H.available ? /* @__PURE__ */ s.jsx("pre", { className: "ekds-log", tabIndex: 0, "aria-label": "开源许可开头", children: H.head }) : /* @__PURE__ */ s.jsxs("p", { className: "ekds-note", children: [
                H.note,
                "。打包后的发行包会把完整许可放在程序同目录。"
              ] })
            ] }) : null
          ] }),
          /* @__PURE__ */ s.jsx("p", { className: "ekds-note", children: "日志由后台接入器写入，内容在核心侧脱敏后才会到达这里。系统日志里仍可能有未脱敏的原始行。" })
        ] })
      ] })
    ] })
  ] });
}
function gx({ label: a, icon: i, children: r, trigger: o, onOpenChange: d }) {
  const f = O.useId(), [h, y] = O.useState(!1), p = O.useRef(null), m = O.useRef(null);
  function k() {
    const w = m.current, S = p.current;
    if (!w || !S) return;
    if (w.matches(":popover-open")) {
      w.hidePopover();
      return;
    }
    const x = S.getBoundingClientRect(), A = Math.min(360, window.innerWidth - 24), B = Math.min(x.bottom + 6, Math.max(12, window.innerHeight - 240));
    Object.assign(w.style, { left: `${Math.max(12, Math.min(x.right - A, window.innerWidth - A - 12))}px`, top: `${B}px`, width: `${A}px`, maxHeight: `${window.innerHeight - B - 12}px` }), w.showPopover();
  }
  return /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("button", { type: "button", ref: p, className: o ? "wb-control-trigger" : "wb-icon-btn", "aria-label": a, title: a, "aria-haspopup": "dialog", "aria-expanded": h, "aria-controls": f, onClick: k, children: o ?? /* @__PURE__ */ s.jsx(Ne, { name: i, size: 16 }) }),
    /* @__PURE__ */ s.jsxs("div", { id: f, className: "wb-control-menu", ref: m, popover: "auto", role: "dialog", "aria-label": a, onToggle: () => {
      const w = !!m.current?.matches(":popover-open");
      y(w), d?.(w);
    }, children: [
      /* @__PURE__ */ s.jsxs("header", { children: [
        /* @__PURE__ */ s.jsx("strong", { children: a }),
        /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-icon-btn", "aria-label": `关闭${a}`, onClick: () => m.current?.hidePopover(), children: /* @__PURE__ */ s.jsx(Ne, { name: "close", size: 14 }) })
      ] }),
      r
    ] })
  ] });
}
const yx = [
  { label: "允许", value: "approved" },
  { label: "拒绝", value: "rejected" }
], Bm = {
  approved: "approved",
  allow: "approved",
  rejected: "rejected",
  deny: "rejected",
  denied: "rejected",
  cancelled: "cancelled",
  cancel: "cancelled"
};
function bx(a) {
  return a?.length ? a : yx;
}
function Im(a, i) {
  const r = a.value.trim();
  if (!r) return null;
  const o = Object.hasOwn(Bm, r) ? Bm[r] : void 0, d = o ?? i ?? a.decision;
  return d !== "approved" && d !== "rejected" && d !== "cancelled" ? null : o ? { decision: d } : { decision: d, selectedLabel: r };
}
const qm = { selected: [], other: !1, text: "" };
function vx(a, i) {
  const r = i.selected, o = i.text.trim();
  return i.other && !o ? null : i.other && r.length && a.multi_select ? { kind: "multi_with_other", option_ids: r, other_text: o } : i.other ? { kind: "other", text: o } : r.length ? a.multi_select ? { kind: "multi", option_ids: r } : { kind: "single", option_id: r[0] } : null;
}
function kx({ questions: a, busy: i, onReply: r }) {
  const [o, d] = O.useState({}), f = a.map((y) => [y.id, vx(y, o[y.id] ?? qm)]), h = Object.fromEntries(f.filter((y) => y[1] !== null));
  return /* @__PURE__ */ s.jsxs("form", { onSubmit: (y) => {
    y.preventDefault(), f.every(([, p]) => p !== null) && r({ answers: h });
  }, children: [
    a.map((y) => {
      const p = o[y.id] ?? qm, m = (S) => d((x) => ({ ...x, [y.id]: S })), k = y.multi_select ? "checkbox" : "radio", w = y.options ?? [];
      return /* @__PURE__ */ s.jsxs("fieldset", { disabled: i, className: "wb-question", children: [
        /* @__PURE__ */ s.jsx("legend", { children: y.question || y.header }),
        y.body ? /* @__PURE__ */ s.jsx("p", { children: y.body }) : null,
        w.map((S) => /* @__PURE__ */ s.jsxs("label", { children: [
          /* @__PURE__ */ s.jsx("input", { type: k, name: y.id, checked: p.selected.includes(S.id), onChange: (x) => {
            const A = y.multi_select ? x.target.checked ? [...p.selected, S.id] : p.selected.filter((B) => B !== S.id) : [S.id];
            m({ ...p, selected: A, other: !!(y.multi_select && p.other) });
          } }),
          S.label
        ] }, S.id)),
        y.allow_other || !w.length ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsxs("label", { children: [
            /* @__PURE__ */ s.jsx("input", { type: k, name: y.id, checked: p.other, onChange: (S) => m({ ...p, selected: y.multi_select ? p.selected : [], other: S.target.checked }) }),
            y.other_label || "其他答案"
          ] }),
          p.other || !w.length ? /* @__PURE__ */ s.jsx(
            "textarea",
            {
              "aria-label": y.question || y.header,
              rows: 2,
              value: p.text,
              onChange: (S) => m({ ...p, other: !0, text: S.target.value })
            }
          ) : null
        ] }) : null
      ] }, y.id);
    }),
    /* @__PURE__ */ s.jsxs("div", { className: "wb-approval-actions", children: [
      /* @__PURE__ */ s.jsx("button", { type: "submit", className: "wb-btn", disabled: i || f.some(([, y]) => y === null), children: "提交回答" }),
      /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-btn is-quiet", disabled: i, onClick: () => r({ dismissed: !0 }), children: "跳过提问" })
    ] })
  ] });
}
function xx({ approval: a, busy: i, active: r, onReply: o }) {
  const [d, f] = O.useState(""), [h, y] = O.useState(null);
  function p(m, k) {
    const w = Im(m, k);
    if (!w) {
      y(m);
      return;
    }
    o({ ...w, ...d.trim() ? { feedback: d.trim() } : {} });
  }
  return /* @__PURE__ */ s.jsxs("div", { className: "wb-approval", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "wb-approval-head", children: [
      /* @__PURE__ */ s.jsx(Ne, { name: "shield", size: 14 }),
      /* @__PURE__ */ s.jsx("span", { children: a.title || "需要你的确认" }),
      r ? /* @__PURE__ */ s.jsx(al, { size: 12 }) : null
    ] }),
    a.detail ? /* @__PURE__ */ s.jsx("pre", { className: "wb-approval-detail", children: a.detail }) : null,
    a.questions?.length ? /* @__PURE__ */ s.jsx(kx, { questions: a.questions, busy: i, onReply: o }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsxs("label", { className: "wb-approval-feedback", children: [
        "反馈（可选）",
        /* @__PURE__ */ s.jsx("textarea", { rows: 2, value: d, disabled: i, onChange: (m) => f(m.target.value) })
      ] }),
      /* @__PURE__ */ s.jsx("div", { className: "wb-approval-actions", children: bx(a.options).map((m) => /* @__PURE__ */ s.jsx(
        "button",
        {
          type: "button",
          className: "wb-btn",
          "aria-pressed": Im(m) ? void 0 : h?.value === m.value,
          disabled: i,
          onClick: () => p(m),
          children: m.label
        },
        m.value
      )) }),
      h && a.options?.some((m) => m.value === h.value) ? /* @__PURE__ */ s.jsxs("div", { className: "wb-approval-selection", children: [
        /* @__PURE__ */ s.jsxs("p", { children: [
          "确认如何提交「",
          h.label,
          "」"
        ] }),
        /* @__PURE__ */ s.jsxs("div", { className: "wb-approval-actions", children: [
          /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-btn", disabled: i, onClick: () => p(h, "approved"), children: "允许并提交" }),
          /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-btn", disabled: i, onClick: () => p(h, "rejected"), children: "拒绝并提交" }),
          /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-btn is-quiet", disabled: i, onClick: () => y(null), children: "返回" })
        ] })
      ] }) : null
    ] })
  ] });
}
const Tg = 16, Sx = 1024 * 1024, _g = /* @__PURE__ */ new Set(["image/png", "image/jpeg", "image/gif", "image/webp", "image/bmp"]), wx = [
  { value: "", label: "跟随权限" },
  { value: "manual", label: "始终询问" },
  { value: "auto", label: "自动判断" },
  { value: "yolo", label: "始终允许" }
], jx = [
  { value: "inherit", label: "跟随模式" },
  { value: "normal", label: "普通" },
  { value: "plan", label: "规划" },
  { value: "tower", label: "控制塔" }
], Nx = [
  { value: "", label: "跟随思考" },
  { value: "on", label: "开启思考" },
  { value: "off", label: "关闭思考" }
];
function Ax(a, i) {
  const r = new Map(a.map((d) => [d.id, d]));
  for (const d of i)
    if (!r.has(d.id)) {
      if (!d.path && (!d.file || !_g.has(d.file.type)))
        throw new Error(`无法读取「${d.name}」的本机路径，请使用附件按钮添加文件。`);
      r.set(d.id, d);
    }
  const o = [...r.values()];
  if (o.length > Tg) throw new Error("一次最多添加 16 个附件。");
  if (o.reduce((d, f) => d + (f.path ? 0 : f.file?.size ?? 0), 0) > Sx)
    throw new Error("剪贴板图片合计不能超过 1 MiB，请保存为文件后添加。");
  return o;
}
function Cg() {
  return crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), (a) => a.toString(16).padStart(2, "0")).join("");
}
function Ex(a, i) {
  const r = i?.(a) || void 0, o = a.name || `剪贴板图片.${a.type.split("/")[1] || "png"}`;
  return { id: r ?? Cg(), name: o, path: r, file: a };
}
async function Tx(a) {
  if (a.path) return a.path;
  const i = a.file, r = new Uint8Array(await i.arrayBuffer());
  let o = "";
  for (let d = 0; d < r.length; d += 32768)
    o += String.fromCharCode(...r.subarray(d, d + 32768));
  return { name: a.name, mediaType: i.type, data: btoa(o) };
}
function eo({ label: a, value: i, options: r, icon: o, onChange: d, disabled: f, tone: h }) {
  const y = r.find((p) => p.value === i);
  return /* @__PURE__ */ s.jsxs("label", { className: "wb-composer-choice", "data-permission": h, title: y?.label ?? a, children: [
    /* @__PURE__ */ s.jsx(Ne, { name: o, size: 15 }),
    /* @__PURE__ */ s.jsx("span", { className: "wb-composer-choice-label", children: y?.label ?? i }),
    /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 11 }),
    /* @__PURE__ */ s.jsxs("select", { "aria-label": a, value: i, disabled: f, onChange: (p) => d(p.target.value), children: [
      y ? null : /* @__PURE__ */ s.jsx("option", { value: i, children: i }),
      r.map((p) => /* @__PURE__ */ s.jsx("option", { value: p.value, children: p.label }, p.value))
    ] })
  ] });
}
function _x({ file: a, name: i }) {
  const [r, o] = O.useState("");
  return O.useEffect(() => {
    const d = URL.createObjectURL(a);
    return o(d), () => URL.revokeObjectURL(d);
  }, [a]), r ? /* @__PURE__ */ s.jsx("img", { src: r, alt: i }) : null;
}
function Cx({
  draft: a,
  model: i,
  permission: r,
  mode: o,
  thinking: d,
  attachments: f,
  models: h,
  disabled: y,
  sending: p,
  running: m,
  stopping: k,
  picking: w,
  useFileInput: S,
  onDraft: x,
  onModel: A,
  onPermission: B,
  onMode: X,
  onThinking: v,
  onSend: b,
  onStop: E,
  onPick: T,
  onFiles: U,
  onRemove: N
}) {
  const C = O.useId(), z = O.useRef(null), $ = O.useRef(null), F = O.useRef(0), [D, Z] = O.useState(!1), L = !y && !p && !m && !w && (a.trim() !== "" || f.length > 0), _ = f.length >= Tg, H = !y && !w && !_;
  O.useLayoutEffect(() => {
    const M = z.current;
    if (!M || CSS.supports("field-sizing", "content")) return;
    const se = () => {
      M.style.height = "auto", M.style.height = `${Math.min(200, M.scrollHeight)}px`;
    };
    if (se(), typeof ResizeObserver != "function" || !M.parentElement) return;
    let ue = M.clientWidth;
    const R = new ResizeObserver(() => {
      ue !== M.clientWidth && (ue = M.clientWidth, se());
    });
    return R.observe(M.parentElement), () => R.disconnect();
  }, [a]);
  const q = m ? "停止生成" : "发送", I = (M) => M.dataTransfer.types.includes("Files");
  return /* @__PURE__ */ s.jsxs("div", { className: `wb-native-composer${D ? " is-dragging" : ""}`, onDragEnter: (M) => {
    I(M) && (M.preventDefault(), F.current++, H && Z(!0));
  }, onDragOver: (M) => {
    I(M) && (M.preventDefault(), M.dataTransfer.dropEffect = H ? "copy" : "none");
  }, onDragLeave: () => {
    F.current = Math.max(0, F.current - 1), F.current === 0 && Z(!1);
  }, onDrop: (M) => {
    I(M) && (M.preventDefault(), F.current = 0, Z(!1), !y && !w && U(Array.from(M.dataTransfer.files)));
  }, children: [
    f.length ? /* @__PURE__ */ s.jsx("ul", { className: "wb-native-attachments", "aria-label": "待发送附件", children: f.map((M) => {
      const se = M.file && _g.has(M.file.type);
      return /* @__PURE__ */ s.jsxs("li", { className: se ? "is-image" : void 0, title: M.name, children: [
        se ? /* @__PURE__ */ s.jsx(_x, { file: M.file, name: M.name }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsx(Ne, { name: "file", size: 15 }),
          /* @__PURE__ */ s.jsx("span", { children: M.name })
        ] }),
        /* @__PURE__ */ s.jsx("button", { type: "button", "aria-label": `移除附件 ${M.name}`, onClick: () => N(M.id), children: /* @__PURE__ */ s.jsx(Ne, { name: "close", size: 12 }) })
      ] }, M.id);
    }) }) : null,
    /* @__PURE__ */ s.jsx("label", { className: "wb-sr", htmlFor: C, children: "输入消息" }),
    /* @__PURE__ */ s.jsx(
      "textarea",
      {
        ref: z,
        id: C,
        rows: 1,
        className: "wb-native-input",
        value: a,
        disabled: y,
        placeholder: y ? "先选择或新建会话" : "输入消息",
        onChange: (M) => x(M.target.value),
        onKeyDown: (M) => {
          M.key !== "Enter" || M.shiftKey || M.nativeEvent.isComposing || M.keyCode === 229 || (M.preventDefault(), L && b());
        },
        onPaste: (M) => {
          const se = Array.from(M.clipboardData.files);
          !se.length || y || w || (M.preventDefault(), U(se));
        }
      }
    ),
    /* @__PURE__ */ s.jsxs("div", { className: "wb-native-composer-bar", children: [
      /* @__PURE__ */ s.jsxs("div", { className: "wb-native-composer-choices", children: [
        /* @__PURE__ */ s.jsx("input", { hidden: !0, type: "file", multiple: !0, ref: $, onChange: (M) => {
          U(Array.from(M.currentTarget.files ?? [])), M.currentTarget.value = "";
        } }),
        /* @__PURE__ */ s.jsx(
          "button",
          {
            type: "button",
            className: "wb-native-attach",
            "aria-label": "添加附件",
            title: _ ? "已达到 16 个附件上限" : "添加附件",
            disabled: !H,
            onClick: () => S ? $.current?.click() : T(),
            children: w ? /* @__PURE__ */ s.jsx(al, { size: 14 }) : /* @__PURE__ */ s.jsx(Ne, { name: "plus", size: 19 })
          }
        ),
        /* @__PURE__ */ s.jsx(
          eo,
          {
            label: "发送权限",
            icon: "shield",
            value: r,
            options: wx,
            onChange: (M) => B(M),
            disabled: y,
            tone: r
          }
        ),
        /* @__PURE__ */ s.jsx(
          eo,
          {
            label: "会话模型",
            icon: "models",
            value: i,
            options: [{ value: "", label: "跟随模型" }, ...h.map((M) => ({ value: M.id, label: M.name }))],
            onChange: A,
            disabled: y
          }
        ),
        /* @__PURE__ */ s.jsx(
          eo,
          {
            label: "发送模式",
            icon: "settings",
            value: o,
            options: jx,
            onChange: (M) => X(M),
            disabled: y
          }
        ),
        /* @__PURE__ */ s.jsx(
          eo,
          {
            label: "思考设置",
            icon: "clock",
            value: d,
            options: Nx,
            onChange: (M) => v(M),
            disabled: y
          }
        )
      ] }),
      /* @__PURE__ */ s.jsx(
        "button",
        {
          type: "button",
          className: "wb-send wb-native-send",
          "aria-label": q,
          title: q,
          "aria-busy": p || k || void 0,
          disabled: m ? k : !L,
          onClick: m ? E : b,
          children: p && !m ? /* @__PURE__ */ s.jsx(al, { size: 14 }) : /* @__PURE__ */ s.jsx(Ne, { name: m ? "stop" : "arrowUp", size: 18 })
        }
      )
    ] })
  ] });
}
const Hm = [];
function Ou(a) {
  return a.scrollHeight - a.scrollTop - a.clientHeight < 80;
}
const Dg = O.createContext(null);
function Dx({ children: a }) {
  const i = O.useState({});
  return /* @__PURE__ */ s.jsx(Dg.Provider, { value: i, children: a });
}
function Rx({
  host: a,
  index: i,
  sessions: r,
  models: o,
  sessionId: d,
  recovery: f,
  onSessionId: h,
  onSessionCreated: y,
  onOpenSessions: p,
  onAdd: m,
  canAdd: k = !0,
  onRestore: w,
  onClose: S
}) {
  const [x, A] = O.useState(null), B = O.useContext(Dg), X = O.useState({}), [v, b] = B ?? X, [E, T] = O.useState(!1), [U, N] = O.useState(!1), [C, z] = O.useState(!1), [$, F] = O.useState(!1), [D, Z] = O.useState(""), L = O.useRef(null), _ = O.useRef(!1), H = O.useRef(!1), q = O.useRef(0), I = O.useRef(v);
  I.current = v;
  const [M, se] = O.useState(null), [ue, R] = O.useState(null), [Y, P] = O.useState(!1), [W, J] = O.useState(0), [pe, ge] = O.useState(null), le = d, ke = v[le]?.draft ?? "", Le = v[le]?.model ?? "", ze = v[le]?.permission ?? "", _e = v[le]?.attachments ?? Hm, it = v[le]?.mode ?? "inherit", ye = v[le]?.thinking ?? "", Oe = (fe) => b((Ee) => ({ ...Ee, [le]: { ...Ee[le], ...fe } })), xe = O.useCallback((fe) => b((Ee) => {
    const Ze = Ee[le]?.draft ?? "", pt = fe.split(`
`).map((Fe) => `> ${Fe}`).join(`
`);
    return { ...Ee, [le]: { ...Ee[le], draft: `${Ze}${Ze ? `

` : ""}${pt}

` } };
  }), [b, le]), Ue = O.useRef(null), Lt = O.useRef(null), nt = O.useRef(!0), [Qt, _t] = O.useState(!1), Mn = O.useMemo(() => Pv(x?.messages ?? []), [x?.messages]), Pn = O.useMemo(() => {
    const fe = /* @__PURE__ */ new Map();
    for (const Ee of x?.turns ?? [])
      Ee.turn_id && Ee.origin && fe.set(Ee.turn_id, Ee.origin);
    return fe;
  }, [x?.turns]);
  O.useEffect(() => {
    A(null), se(null), R(null);
  }, [le]), O.useEffect(() => {
    if (!le) return;
    let fe = !0, Ee = !1;
    const Ze = a.subscribe(`session:${le}`, (Fe) => {
      !fe || !Fe?.session?.id || Fe.session.id !== le || (Ee = !0, q.current++, Z((Ct) => Ct === le ? "" : Ct), A(Fe), R(null));
    }), pt = fv({
      watch: () => a.request("session.watch", { id: le }),
      read: () => a.request("session.view", { id: le }),
      unwatch: () => a.request("session.unwatch", { id: le }),
      onView: (Fe) => {
        Ee || Fe?.session?.id !== le || A(Fe);
      },
      onNote: (Fe) => {
        R(Fe), Fe && se(null);
      },
      onError: (Fe) => {
        se(Fe), R(null);
      },
      describeError: Tt,
      attached: () => fe
    });
    return pt.start().finally(() => {
      fe && P(!1);
    }), () => {
      fe = !1, Ze(), pt.dispose();
    };
  }, [a, le, W]), O.useLayoutEffect(() => {
    nt.current = !0, _t(!1);
  }, [le]), O.useLayoutEffect(() => {
    const fe = Ue.current;
    if (!fe) return;
    const Ee = () => {
      nt.current && (fe.scrollTop = fe.scrollHeight), _t(!nt.current && !Ou(fe));
    };
    if (Ee(), typeof ResizeObserver != "function") return;
    const Ze = new ResizeObserver(Ee);
    return Ze.observe(fe), Lt.current && Ze.observe(Lt.current), () => Ze.disconnect();
  }, [le]), O.useLayoutEffect(() => {
    const fe = Ue.current;
    fe && (nt.current && (fe.scrollTop = fe.scrollHeight), _t(!nt.current && !Ou(fe)));
  }, [Mn]), O.useEffect(() => {
    if (D !== le || !le) return;
    let fe = !0;
    const Ee = window.setTimeout(async () => {
      try {
        const Ze = await a.request("session.view", { id: le });
        fe && Ze?.session?.id === le && A(Ze);
      } catch (Ze) {
        fe && se(Tt(Ze));
      } finally {
        fe && Z("");
      }
    }, 1e3);
    return () => {
      fe = !1, window.clearTimeout(Ee);
    };
  }, [D, a, le]);
  function kt() {
    const fe = Ue.current;
    fe && (nt.current = Ou(fe), _t(!nt.current));
  }
  function Ul() {
    nt.current = !0;
    const fe = Ue.current;
    fe && (fe.scrollTop = fe.scrollHeight), _t(!1);
  }
  function Bt() {
    !le || Y || (P(!0), se(null), J((fe) => fe + 1));
  }
  async function Bl() {
    N(!0), se(null);
    try {
      const fe = await a.request("session.create", {});
      y(fe), h(fe.id);
    } catch (fe) {
      se(Tt(fe));
    } finally {
      N(!1);
    }
  }
  function On(fe) {
    if (!le || !fe.length) return;
    const Ee = I.current[le]?.attachments ?? Hm;
    Oe({ attachments: Ax(Ee, fe) }), se(null);
  }
  function Yt(fe) {
    try {
      On(fe.map((Ee) => Ex(Ee, a.localFilePath)));
    } catch (Ee) {
      se(Tt(Ee));
    }
  }
  async function rl() {
    T(!0), se(null);
    try {
      const fe = await a.request("host.pickFiles");
      On(fe.map((Ee) => ({ ...Ee, id: Ee.path })));
    } catch (fe) {
      se(Tt(fe));
    } finally {
      T(!1);
    }
  }
  async function wa() {
    const fe = ke.trim();
    if (!fe && !_e.length || !le || ot || _.current) return;
    _.current = !0, z(!0), se(null);
    const Ee = JSON.stringify([fe, Le, it, ze, ye, _e.map((pt) => pt.id)]);
    (L.current?.sid !== le || L.current.key !== Ee) && (L.current = { sid: le, key: Ee, id: Cg() });
    const Ze = q.current;
    try {
      await a.request("session.send", {
        id: le,
        text: fe,
        mode: it,
        clientMessageId: L.current.id,
        ...Le ? { model: Le } : {},
        ...ze ? { permissionMode: ze } : {},
        ...ye ? { thinking: ye } : {},
        ..._e.length ? { attachments: await Promise.all(_e.map(Tx)) } : {}
      }), L.current = null, b((pt) => {
        const Fe = pt[le] ?? {};
        return { ...pt, [le]: {
          ...Fe,
          draft: Fe.draft === ke ? "" : Fe.draft,
          attachments: Fe.attachments?.filter((Ct) => !_e.includes(Ct))
        } };
      }), Ze === q.current && Z(le);
    } catch (pt) {
      se(Tt(pt));
    } finally {
      z(!1), _.current = !1;
    }
  }
  async function vn() {
    if (!(!le || _.current)) {
      _.current = !0, F(!0), se(null);
      try {
        await a.request("session.abort", { id: le });
      } catch (fe) {
        se(Tt(fe));
      } finally {
        F(!1), _.current = !1;
      }
    }
  }
  async function yt(fe, Ee) {
    if (!(!le || H.current)) {
      H.current = !0, ge(fe), se(null);
      try {
        await a.request("session.reply", { id: le, interactionId: fe, value: Ee }), A((Ze) => Ze?.session.id === le ? { ...Ze, approvals: Ze.approvals.filter((pt) => pt.id !== fe) } : Ze);
      } catch (Ze) {
        se(Tt(Ze));
      } finally {
        ge(null), H.current = !1;
      }
    }
  }
  const rt = x?.session.id === le ? x.session : r.find((fe) => fe.id === le) ?? null, Pt = !!(x?.approvals.length || rt?.pending_interaction && rt.pending_interaction !== "none"), ot = !!(rt?.busy || rt?.main_turn_active || Pt || D && D === le), xt = x?.approvals ?? [];
  return /* @__PURE__ */ s.jsxs("section", { className: "wb-exec", "data-pane": i, "data-session-id": le, "aria-label": `执行会话 ${i + 1}`, children: [
    /* @__PURE__ */ s.jsxs("div", { className: "wb-exec-head", children: [
      /* @__PURE__ */ s.jsx("div", { className: "wb-session-title", children: /* @__PURE__ */ s.jsx(gx, { label: "选择执行会话", icon: "chat", onOpenChange: (fe) => {
        fe && p();
      }, trigger: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
        /* @__PURE__ */ s.jsx(Ne, { name: "chat", size: 15 }),
        /* @__PURE__ */ s.jsx("span", { children: rt?.title || "选择会话" }),
        /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 12 })
      ] }), children: /* @__PURE__ */ s.jsx("div", { className: "wb-menu-options", children: r.map((fe) => /* @__PURE__ */ s.jsxs("button", { type: "button", "aria-pressed": fe.id === le, onClick: (Ee) => {
        h(fe.id), Ee.currentTarget.closest("[popover]")?.hidePopover();
      }, children: [
        /* @__PURE__ */ s.jsx("span", { children: fe.title || fe.id.slice(0, 8) }),
        fe.id === le ? /* @__PURE__ */ s.jsx(Ne, { name: "check", size: 14 }) : null
      ] }, fe.id)) }) }) }),
      ot ? /* @__PURE__ */ s.jsx("span", { className: `wb-state is-${Hv(Pt ? "waiting" : "running")}`, children: Pt ? "等待确认" : "执行中" }) : null,
      /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-icon-btn", title: "新建官方会话", "aria-label": "新建官方会话", onClick: () => {
        Bl();
      }, disabled: U, children: /* @__PURE__ */ s.jsx(Ne, { name: "plus", size: 15 }) }),
      m ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-icon-btn", title: "添加同屏会话", "aria-label": "添加同屏会话", onClick: m, disabled: !k, children: /* @__PURE__ */ s.jsx(Ne, { name: "overview", size: 15 }) }) : null,
      w ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-icon-btn", title: "关闭同屏并返回官方单会话", "aria-label": "关闭全部同屏并返回官方单会话", onClick: w, children: /* @__PURE__ */ s.jsx(Ne, { name: "close", size: 15 }) }) : null,
      S ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-icon-btn", title: "关闭这个同屏会话（不会结束会话）", "aria-label": "关闭这个同屏会话", onClick: S, children: /* @__PURE__ */ s.jsx(Ne, { name: "close", size: 15 }) }) : null
    ] }),
    x?.goal ? /* @__PURE__ */ s.jsxs("p", { className: "wb-goal", children: [
      "目标 ",
      /* @__PURE__ */ s.jsx("span", { className: "wb-hint", children: String(x.goal.status ?? "进行中") }),
      /* @__PURE__ */ s.jsx("span", { className: "wb-hint", children: " · 消耗受目标预算限制" })
    ] }) : null,
    f ? /* @__PURE__ */ s.jsxs("p", { className: "wb-exec-recovery", role: "status", title: f.note || void 0, children: [
      /* @__PURE__ */ s.jsx(Ne, { name: "clock", size: 12 }),
      /* @__PURE__ */ s.jsx("span", { children: f.enabled ? `等待额度恢复自动继续${f.nextAt ? ` · 下次检测 ${mg(f.nextAt)}` : ""}` : "因限流暂停，未开启自动继续" })
    ] }) : null,
    ue && x ? /* @__PURE__ */ s.jsxs("p", { className: "wb-exec-recovery", role: "status", title: ue, children: [
      /* @__PURE__ */ s.jsx(Ne, { name: "clock", size: 12 }),
      /* @__PURE__ */ s.jsx("span", { children: "历史已加载，实时同步暂未连接" }),
      /* @__PURE__ */ s.jsxs("button", { type: "button", className: "wb-link", disabled: Y, onClick: () => Bt(), children: [
        Y ? /* @__PURE__ */ s.jsx(al, { size: 11 }) : null,
        Y ? "正在重连" : "重试同步"
      ] })
    ] }) : null,
    /* @__PURE__ */ s.jsxs("div", { className: "wb-exec-timeline", children: [
      /* @__PURE__ */ s.jsx("div", { className: "wb-scroll wb-exec-body", ref: Ue, onScroll: kt, children: !le || x && Mn.length === 0 && !ot ? /* @__PURE__ */ s.jsxs("div", { className: "wb-session-welcome", children: [
        /* @__PURE__ */ s.jsx(Ne, { name: "chat", size: 28 }),
        /* @__PURE__ */ s.jsx("h2", { children: le ? "开始对话" : "选择或新建会话" }),
        le ? /* @__PURE__ */ s.jsx("p", { children: "在下方输入任务，即可开始这次会话。" }) : null
      ] }) : !x && !ot && !M ? /* @__PURE__ */ s.jsxs("div", { className: "wb-session-welcome", role: "status", children: [
        /* @__PURE__ */ s.jsx(al, { size: 16 }),
        /* @__PURE__ */ s.jsx("p", { children: "正在读取消息" })
      ] }) : /* @__PURE__ */ s.jsxs("ol", { className: "wb-exec-thread", ref: Lt, children: [
        Mn.map((fe) => /* @__PURE__ */ s.jsx(Jv, { messages: fe.messages, origin: Pn.get(fe.id), onReply: xe }, fe.id)),
        ot && !x?.messages.some((fe) => fe.streaming) ? /* @__PURE__ */ s.jsxs("li", { className: "wb-typing", children: [
          /* @__PURE__ */ s.jsx(al, { size: 12 }),
          " ",
          Pt ? "等待你的确认" : "执行中"
        ] }) : null
      ] }) }),
      Qt ? /* @__PURE__ */ s.jsxs("button", { type: "button", className: "wb-jump-bottom", onClick: Ul, children: [
        /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 15 }),
        "回到底部"
      ] }) : null
    ] }),
    xt.length > 0 ? /* @__PURE__ */ s.jsx("div", { className: "wb-approvals", children: xt.map(
      (fe) => /* @__PURE__ */ s.jsx(xx, { approval: fe, active: pe === fe.id, busy: pe !== null, onReply: (Ee) => {
        yt(fe.id, Ee);
      } }, fe.id)
    ) }) : null,
    M ? /* @__PURE__ */ s.jsx("p", { className: "wb-error", role: "alert", children: M }) : null,
    /* @__PURE__ */ s.jsx("div", { className: "wb-exec-composer", children: /* @__PURE__ */ s.jsx(
      Cx,
      {
        draft: ke,
        model: Le,
        permission: ze,
        mode: it,
        thinking: ye,
        models: o,
        attachments: _e,
        disabled: !le,
        sending: C,
        running: ot,
        stopping: $,
        picking: E,
        useFileInput: !!a.localFilePath,
        onDraft: (fe) => Oe({ draft: fe }),
        onModel: (fe) => Oe({ model: fe }),
        onPermission: (fe) => Oe({ permission: fe }),
        onMode: (fe) => Oe({ mode: fe }),
        onThinking: (fe) => Oe({ thinking: fe }),
        onSend: () => {
          wa();
        },
        onStop: () => {
          vn();
        },
        onPick: () => {
          rl();
        },
        onFiles: Yt,
        onRemove: (fe) => Oe({ attachments: _e.filter((Ee) => Ee.id !== fe) })
      }
    ) })
  ] });
}
const Ju = ["ekd", "sessions", "pane-widths", "v1"].join(".");
function po(a, i) {
  try {
    const r = JSON.parse(a ?? "{}")[i];
    if (Array.isArray(r) && r.length === i && r.every((o) => typeof o == "number" && Number.isFinite(o) && o > 0 && o <= 3)) return r;
  } catch {
  }
  return Array.from({ length: i }, () => 1);
}
function Mx(a, i) {
  const r = a.filter((d, f) => f !== i), o = r.reduce((d, f) => d + f, 0) / r.length;
  return r.map((d) => d / o);
}
function Gm(a, i, r) {
  const o = [...a], d = a[i] + a[i + 1], f = Math.min(0.55, d / 2);
  return o[i] = Math.min(d - f, Math.max(f, a[i] + r)), o[i + 1] = d - o[i], o;
}
function Vm(a) {
  try {
    return po(localStorage.getItem(Ju), a);
  } catch {
    return po(null, a);
  }
}
function Ox(a) {
  return /* @__PURE__ */ s.jsx(Dx, { children: /* @__PURE__ */ s.jsx(Lx, { ...a }) });
}
function Lx({ host: a, initialExtraIds: i, onNativeRestore: r }) {
  const { boot: o, error: d, reload: f } = vk(a), [{ ids: h, weights: y }, p] = O.useState(() => {
    const _ = [...new Set([a.activeSession(), ...i.slice(0, 2)].filter(Boolean))];
    return { ids: _, weights: Vm(_.length) };
  }), m = O.useCallback((_) => p((H) => {
    const q = _(H.ids);
    if (q === H.ids) return H;
    const I = H.ids.length === 0 ? Vm(q.length) : q.map((M, se) => H.weights[se] ?? 1);
    return { ids: q, weights: I };
  }), []), [k, w] = O.useState(!1), [S, x] = O.useState(o?.sessions ?? []), [A, B] = O.useState(o?.recovery ?? null), [X, v] = O.useState(""), [b, E] = O.useState(!1), T = O.useRef(!1), U = O.useRef(h);
  U.current = h;
  const N = O.useRef(null), C = O.useRef(0), z = O.useRef(/* @__PURE__ */ new Map());
  O.useEffect(() => {
    o && (x(o.sessions), B(o.recovery), m((_) => _.length ? _ : o.sessions[0] ? [o.sessions[0].id] : []));
  }, [o, m]);
  const $ = O.useCallback(async () => {
    const _ = ++C.current;
    try {
      const { items: H } = await a.request("sessions.list");
      if (_ !== C.current) return;
      for (const q of H) z.current.delete(q.id);
      x([...z.current.values()].reverse().concat(H));
    } catch (H) {
      _ === C.current && v(H instanceof Error ? H.message : String(H));
    }
  }, [a]);
  O.useEffect(() => a.onActiveSession?.((_) => {
    _ && (m((H) => Ev(H, _)), $());
  }), [a, $, m]), O.useEffect(() => a.subscribe("recovery", B), [a]), O.useEffect(() => {
    if (!(k || y.length < 2))
      try {
        const _ = localStorage.getItem(Ju), H = { 2: po(_, 2), 3: po(_, 3), [y.length]: y };
        localStorage.setItem(Ju, JSON.stringify(H));
      } catch {
      }
  }, [k, y]);
  const F = O.useCallback(async () => {
    if (!(T.current || U.current.length >= 3)) {
      T.current = !0, E(!0), v("");
      try {
        const _ = await a.pickSession(U.current);
        _ && (m((H) => H.includes(_) || H.length >= 3 ? H : [...H, _]), $());
      } catch (_) {
        _ instanceof Error && _.message === "已取消选择" || v(_ instanceof Error ? _.message : String(_));
      } finally {
        T.current = !1, E(!1);
      }
    }
  }, [a, $, m]);
  O.useEffect(() => a.onAddSession?.(() => {
    F();
  }), [a, F]);
  function D(_, H) {
    _.preventDefault();
    const q = _.currentTarget;
    q.setPointerCapture(_.pointerId);
    const I = _.clientX, M = N.current?.scrollWidth || 1;
    w(!0);
    const se = (R) => {
      const Y = (R.clientX - I) / M * h.length;
      p((P) => P.ids.length === h.length ? { ...P, weights: Gm(y, H, Y) } : P);
    }, ue = () => {
      q.removeEventListener("pointermove", se), q.removeEventListener("lostpointercapture", ue), w(!1);
    };
    q.addEventListener("pointermove", se), q.addEventListener("lostpointercapture", ue);
  }
  function Z(_) {
    w(!1), p((H) => ({ ids: H.ids.filter((q, I) => I !== _), weights: Mx(H.weights, _) }));
  }
  function L(_, H) {
    if (h.some((q, I) => I !== _ && q === H)) {
      v("这个会话已在同屏中，请选择其他会话。");
      return;
    }
    v(""), _ === 0 ? a.request("host.activateSession", { id: H }).catch((q) => v(q instanceof Error ? q.message : String(q))) : m((q) => q.map((I, M) => M === _ ? H : I));
  }
  return d ? /* @__PURE__ */ s.jsxs("div", { className: "session-grid surface-center", children: [
    /* @__PURE__ */ s.jsx(lt, { title: "同屏会话没有连上", message: d, recovery: "可以重试，或关闭同屏返回官方单会话。" }),
    /* @__PURE__ */ s.jsxs("div", { children: [
      /* @__PURE__ */ s.jsx("button", { className: "wb-btn", onClick: () => {
        f();
      }, children: "重试" }),
      /* @__PURE__ */ s.jsx("button", { className: "wb-btn", onClick: r, children: "返回官方单会话" })
    ] })
  ] }) : o ? /* @__PURE__ */ s.jsxs("div", { className: "session-grid wb", children: [
    X ? /* @__PURE__ */ s.jsx("p", { className: "wb-error session-grid-error", role: "alert", children: X }) : null,
    /* @__PURE__ */ s.jsx("div", { className: "session-grid-scroll", children: /* @__PURE__ */ s.jsx("div", { className: "session-grid-panes", ref: N, style: { gridTemplateColumns: y.map((_) => `minmax(300px, ${_}fr)`).join(" ") }, children: h.map((_, H) => {
      const q = A?.entries.find((I) => I.id === `session:${_}` && I.status === "WAITING");
      return /* @__PURE__ */ s.jsxs("div", { className: "session-grid-cell", children: [
        H > 0 ? /* @__PURE__ */ s.jsx("div", { className: "session-resizer", role: "separator", "aria-label": `调整会话 ${H} 与 ${H + 1} 的宽度`, "aria-orientation": "vertical", tabIndex: 0, onPointerDown: (I) => D(I, H - 1), onKeyDown: (I) => {
          if (I.key !== "ArrowLeft" && I.key !== "ArrowRight") return;
          I.preventDefault();
          const M = I.key === "ArrowLeft" ? -0.1 : 0.1;
          p((se) => ({ ...se, weights: Gm(se.weights, H - 1, M) }));
        } }) : null,
        /* @__PURE__ */ s.jsx(Rx, { host: a, index: H, sessions: S, models: o.nativeModels, sessionId: _, recovery: q ? { enabled: !!A?.enabled, nextAt: q.nextAt, note: q.note } : null, onSessionId: (I) => L(H, I), onSessionCreated: (I) => {
          z.current.set(I.id, I), x((M) => [I, ...M.filter((se) => se.id !== I.id)]);
        }, onOpenSessions: () => {
          $();
        }, onAdd: H === 0 ? () => {
          F();
        } : void 0, canAdd: h.length < 3 && !b, onRestore: H === 0 ? r : void 0, onClose: H > 0 ? () => Z(H) : void 0 })
      ] }, _ || `pane-${H}`);
    }) }) })
  ] }) : /* @__PURE__ */ s.jsxs("div", { className: "session-grid surface-center", children: [
    /* @__PURE__ */ s.jsx(al, { size: 16 }),
    "正在读取会话"
  ] });
}
const zx = /* @__PURE__ */ Symbol.for("ekdp.dom-observer.v1"), Lu = /* @__PURE__ */ new WeakMap();
function Ux() {
  const a = globalThis[zx];
  if (!a || typeof a != "object") return null;
  const i = a;
  return i.version === 1 && typeof i.observe == "function" ? i : null;
}
function ho(a, i) {
  if (!a?.documentElement) return { dispose() {
  } };
  let r = Lu.get(a);
  if (!r) {
    const f = /* @__PURE__ */ new Set(), h = () => {
      for (const w of [...f])
        if (f.has(w))
          try {
            w();
          } catch {
          }
    }, y = a.documentElement;
    let p;
    try {
      const w = Ux();
      if (w)
        p = w.observe({ target: y, attributes: !0, attributeFilter: ["data-color-scheme", "data-theme"] }, h);
      else if (typeof MutationObserver == "function") {
        const S = new MutationObserver(h);
        S.observe(y, { attributes: !0, attributeFilter: ["data-color-scheme", "data-theme"] }), p = () => S.disconnect();
      }
    } catch {
      p?.();
    }
    const m = a.defaultView ?? (typeof window > "u" ? null : window);
    let k;
    try {
      k = m?.matchMedia?.("(prefers-color-scheme: dark)") ?? globalThis.matchMedia?.("(prefers-color-scheme: dark)"), k?.addEventListener ? k.addEventListener("change", h) : k?.addListener?.(h);
    } catch {
    }
    r = {
      listeners: f,
      disconnect() {
        p?.(), k?.removeEventListener ? k.removeEventListener("change", h) : k?.removeListener?.(h);
      }
    }, Lu.set(a, r);
  }
  const o = r, d = () => i();
  return o.listeners.add(d), {
    dispose() {
      !o.listeners.delete(d) || o.listeners.size || (Lu.delete(a), o.disconnect());
    }
  };
}
const Bx = `/*
 * Shared KimiCode+ Plugin UI Kit (.ekdp-kit-*).
 * Driven purely by host design tokens with cohesive light/dark fallbacks and
 * compact desktop proportions matching official Kimi Code surfaces.
 */

:root,
.ekd-root,
[data-ekdp-scheme="light"] {
  --ekdp-bg: var(--color-bg, #ffffff);
  --ekdp-bg-secondary: var(--color-bg-secondary, var(--panel, #f5f5f5));
  --ekdp-surface: var(--color-surface, #ffffff);
  --ekdp-surface-elevated: var(--color-surface-elevated, #ffffff);
  --ekdp-text: var(--color-text, rgba(0, 0, 0, 0.9));
  --ekdp-text-secondary: var(--color-text-secondary, #626262);
  --ekdp-text-muted: var(--color-text-muted, #686868);
  --ekdp-line: var(--color-line, rgba(0, 0, 0, 0.12));
  --ekdp-border: var(--color-border, var(--color-line, rgba(0, 0, 0, 0.16)));
  --ekdp-hover: var(--color-hover, rgba(0, 0, 0, 0.05));
  --ekdp-active: var(--color-active, rgba(0, 0, 0, 0.09));
  --ekdp-accent: var(--color-accent, var(--blue, #1783ff));
  --ekdp-success: var(--color-success, #27865a);
  --ekdp-warning: var(--color-warning, #b4761f);
  --ekdp-danger: var(--color-danger, #c64b52);
  --ekdp-radius-sm: var(--radius-sm, 6px);
  --ekdp-radius-md: var(--radius-md, 8px);
  --ekdp-radius-lg: var(--radius-lg, 12px);
  --ekdp-shadow-sm: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.06));
  --ekdp-shadow-md: var(--shadow-md, 0 8px 24px rgba(0, 0, 0, 0.12));
  --ekdp-font-ui: var(--font-ui, -apple-system, BlinkMacSystemFont, "Segoe UI Variable Text", "Segoe UI", system-ui, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Noto Sans CJK SC", sans-serif);
  --ekdp-font-mono: var(--font-mono, ui-monospace, "SF Mono", Menlo, Consolas, monospace);
  --ekdp-text-xs: var(--text-xs, 11px);
  --ekdp-text-sm: var(--text-sm, 12.5px);
  --ekdp-text-md: var(--text-md, 14px);
  --ekdp-space-1: var(--space-1, 4px);
  --ekdp-space-2: var(--space-2, 8px);
  --ekdp-space-3: var(--space-3, 12px);
  --ekdp-space-4: var(--space-4, 16px);
  --ekdp-space-5: var(--space-5, 20px);
  --ekdp-space-6: var(--space-6, 24px);
  --ekdp-z-banner: 9100;
  --ekdp-z-widget: 9300;
  --ekdp-z-modal: 9500;
}

html[data-color-scheme="dark"],
html[data-color-scheme="dark"] .ekd-root,
.ekd-root[data-color-scheme="dark"],
[data-ekdp-scheme="dark"] {
  --ekdp-bg: var(--color-bg, #121212);
  --ekdp-bg-secondary: var(--color-bg-secondary, var(--panel2, #1a1a1a));
  --ekdp-surface: var(--color-surface, var(--panel, #1b1b1b));
  --ekdp-surface-elevated: var(--color-surface-elevated, #242424);
  --ekdp-text: var(--color-text, rgba(255, 255, 255, 0.88));
  --ekdp-text-secondary: var(--color-text-secondary, #b4b4b4);
  --ekdp-text-muted: var(--color-text-muted, #8f8f8f);
  --ekdp-line: var(--color-line, rgba(255, 255, 255, 0.12));
  --ekdp-border: var(--color-border, var(--color-line, rgba(255, 255, 255, 0.16)));
  --ekdp-hover: var(--color-hover, rgba(255, 255, 255, 0.06));
  --ekdp-active: var(--color-active, rgba(255, 255, 255, 0.11));
  --ekdp-accent: var(--color-accent, var(--blue, #1a88ff));
  --ekdp-success: var(--color-success, #67ca8c);
  --ekdp-warning: var(--color-warning, #e3b654);
  --ekdp-danger: var(--color-danger, #ff8a8c);
  --ekdp-shadow-sm: var(--shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.28));
  --ekdp-shadow-md: var(--shadow-md, 0 12px 32px rgba(0, 0, 0, 0.45));
}

.ekdp-kit-text {
  margin: 0;
  color: var(--ekdp-text);
  font-family: var(--ekdp-font-ui);
  font-size: var(--ekdp-text-sm);
  line-height: 1.5;
}

/* --- Button -------------------------------------------------------------- */

.ekdp-kit-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--ekdp-space-1);
  border: 1px solid var(--ekdp-border);
  border-radius: var(--ekdp-radius-sm);
  background: var(--ekdp-surface);
  color: var(--ekdp-text);
  font-family: var(--ekdp-font-ui);
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  box-sizing: border-box;
  transition: background-color 0.12s ease, border-color 0.12s ease, color 0.12s ease, opacity 0.12s ease;
}

.ekdp-kit-btn--sm {
  height: 28px;
  padding: 0 10px;
  font-size: var(--ekdp-text-xs);
  border-radius: var(--ekdp-radius-sm);
}

.ekdp-kit-btn--md {
  height: 32px;
  padding: 0 12px;
  font-size: var(--ekdp-text-sm);
}

.ekdp-kit-btn:hover:not(:disabled) {
  background: var(--ekdp-hover);
  border-color: color-mix(in srgb, var(--ekdp-text) 22%, transparent);
}

.ekdp-kit-btn:active:not(:disabled) {
  background: var(--ekdp-active);
}

.ekdp-kit-btn--primary {
  border-color: transparent;
  background: var(--ekdp-accent);
  color: #ffffff;
}

.ekdp-kit-btn--primary:hover:not(:disabled) {
  background: color-mix(in srgb, var(--ekdp-accent) 88%, #000000);
}

.ekdp-kit-btn--secondary {
  background: var(--ekdp-surface);
  color: var(--ekdp-text);
}

.ekdp-kit-btn--ghost {
  border-color: transparent;
  background: transparent;
  color: var(--ekdp-text-secondary);
}

.ekdp-kit-btn--ghost:hover:not(:disabled) {
  background: var(--ekdp-hover);
  color: var(--ekdp-text);
}

.ekdp-kit-btn--danger {
  border-color: color-mix(in srgb, var(--ekdp-danger) 42%, transparent);
  background: color-mix(in srgb, var(--ekdp-danger) 12%, transparent);
  color: var(--ekdp-danger);
}

.ekdp-kit-btn--danger:hover:not(:disabled) {
  background: color-mix(in srgb, var(--ekdp-danger) 20%, transparent);
}

.ekdp-kit-btn:disabled,
.ekdp-kit-btn.is-loading {
  opacity: 0.56;
  cursor: not-allowed;
}

.ekdp-kit-btn:focus-visible,
.ekdp-kit-input:focus-visible,
.ekdp-kit-select:focus-visible,
.ekdp-kit-switch:focus-visible,
.ekdp-kit-icon-btn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--ekdp-accent) 45%, transparent);
}

/* --- Input & Select ------------------------------------------------------ */

.ekdp-kit-input,
.ekdp-kit-select {
  height: 32px;
  padding: 0 10px;
  border: 1px solid var(--ekdp-border);
  border-radius: var(--ekdp-radius-md);
  background: var(--ekdp-bg);
  color: var(--ekdp-text);
  font-family: var(--ekdp-font-ui);
  font-size: var(--ekdp-text-sm);
  line-height: 1.4;
  box-sizing: border-box;
  min-width: 0;
  width: 100%;
  transition: border-color 0.12s ease, box-shadow 0.12s ease;
}

.ekdp-kit-input::placeholder {
  color: var(--ekdp-text-muted);
}

.ekdp-kit-select {
  cursor: pointer;
}

.ekdp-kit-input:disabled,
.ekdp-kit-select:disabled {
  background: var(--ekdp-bg-secondary);
  color: var(--ekdp-text-muted);
  cursor: not-allowed;
}

.ekdp-kit-textarea {
  height: auto;
  min-height: 76px;
  padding: 8px 10px;
  resize: vertical;
  line-height: 1.5;
}

/* --- Switch -------------------------------------------------------------- */

.ekdp-kit-switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ekdp-space-3);
  font-family: var(--ekdp-font-ui);
}

.ekdp-kit-switch-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1 1 auto;
}

.ekdp-kit-switch-label {
  font-size: var(--ekdp-text-sm);
  font-weight: 500;
  color: var(--ekdp-text);
}

.ekdp-kit-switch-desc {
  font-size: var(--ekdp-text-xs);
  line-height: 1.45;
  color: var(--ekdp-text-secondary);
}

.ekdp-kit-switch {
  position: relative;
  flex: none;
  width: 34px;
  height: 19px;
  padding: 0;
  border: 1px solid var(--ekdp-border);
  border-radius: 999px;
  background: var(--ekdp-bg-secondary);
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease;
}

.ekdp-kit-switch-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: var(--ekdp-text-secondary);
  transition: transform 0.14s ease, background-color 0.14s ease;
}

.ekdp-kit-switch.is-checked {
  border-color: transparent;
  background: var(--ekdp-accent);
}

.ekdp-kit-switch.is-checked .ekdp-kit-switch-thumb {
  transform: translateX(15px);
  background: #ffffff;
}

.ekdp-kit-switch:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* --- List ---------------------------------------------------------------- */

.ekdp-kit-list-wrap {
  min-width: 0;
  font-family: var(--ekdp-font-ui);
}

.ekdp-kit-list {
  margin: 0;
  padding: 0;
  list-style: none;
  border: 1px solid var(--ekdp-line);
  border-radius: var(--ekdp-radius-md);
  background: var(--ekdp-surface);
  overflow: hidden;
}

.ekdp-kit-list-item {
  padding: var(--ekdp-space-2) var(--ekdp-space-3);
  border-top: 1px solid var(--ekdp-line);
  font-size: var(--ekdp-text-sm);
  color: var(--ekdp-text);
}

.ekdp-kit-list-item:first-child {
  border-top: 0;
}

.ekdp-kit-list-empty {
  padding: var(--ekdp-space-4);
  border: 1px dashed var(--ekdp-line);
  border-radius: var(--ekdp-radius-md);
  text-align: center;
  font-size: var(--ekdp-text-sm);
  color: var(--ekdp-text-muted);
}

/* --- Card ---------------------------------------------------------------- */

.ekdp-kit-card {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--ekdp-line);
  border-radius: var(--ekdp-radius-lg);
  background: var(--ekdp-surface);
  box-shadow: var(--ekdp-shadow-sm);
  font-family: var(--ekdp-font-ui);
  overflow: hidden;
}

.ekdp-kit-card-head {
  padding: var(--ekdp-space-3) var(--ekdp-space-4);
  border-bottom: 1px solid var(--ekdp-line);
}

.ekdp-kit-card-title {
  margin: 0;
  font-size: var(--ekdp-text-md);
  font-weight: 600;
  color: var(--ekdp-text);
}

.ekdp-kit-card-desc {
  margin: 4px 0 0;
  font-size: var(--ekdp-text-xs);
  line-height: 1.45;
  color: var(--ekdp-text-secondary);
}

.ekdp-kit-card-body {
  padding: var(--ekdp-space-3) var(--ekdp-space-4);
  color: var(--ekdp-text);
}

.ekdp-kit-card-foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--ekdp-space-2);
  padding: var(--ekdp-space-2) var(--ekdp-space-4);
  border-top: 1px solid var(--ekdp-line);
  background: var(--ekdp-bg-secondary);
}

/* --- Badge --------------------------------------------------------------- */

.ekdp-kit-badge {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 7px;
  border-radius: 999px;
  font-family: var(--ekdp-font-ui);
  font-size: var(--ekdp-text-xs);
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
}

.ekdp-kit-badge--neutral {
  background: var(--ekdp-hover);
  color: var(--ekdp-text-secondary);
}

.ekdp-kit-badge--info {
  background: color-mix(in srgb, var(--ekdp-accent) 14%, transparent);
  color: var(--ekdp-accent);
}

.ekdp-kit-badge--success {
  background: color-mix(in srgb, var(--ekdp-success) 16%, transparent);
  color: var(--ekdp-success);
}

.ekdp-kit-badge--warning {
  background: color-mix(in srgb, var(--ekdp-warning) 16%, transparent);
  color: var(--ekdp-warning);
}

.ekdp-kit-badge--danger {
  background: color-mix(in srgb, var(--ekdp-danger) 16%, transparent);
  color: var(--ekdp-danger);
}

/* --- Empty & Loading States ---------------------------------------------- */

.ekdp-kit-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--ekdp-space-2);
  padding: var(--ekdp-space-6) var(--ekdp-space-4);
  border: 1px dashed var(--ekdp-line);
  border-radius: var(--ekdp-radius-lg);
  background: var(--ekdp-bg-secondary);
  text-align: center;
  font-family: var(--ekdp-font-ui);
}

.ekdp-kit-empty-title {
  font-size: var(--ekdp-text-md);
  font-weight: 600;
  color: var(--ekdp-text);
}

.ekdp-kit-empty-desc {
  margin: 0;
  max-width: 360px;
  font-size: var(--ekdp-text-sm);
  line-height: 1.5;
  color: var(--ekdp-text-secondary);
}

.ekdp-kit-empty-action {
  margin-top: var(--ekdp-space-1);
}

.ekdp-kit-loading {
  display: inline-flex;
  align-items: center;
  gap: var(--ekdp-space-2);
  padding: var(--ekdp-space-2) 0;
  color: var(--ekdp-text-secondary);
  font-family: var(--ekdp-font-ui);
  font-size: var(--ekdp-text-sm);
}

.ekdp-kit-spinner {
  display: inline-block;
  width: 14px;
  height: 14px;
  border: 2px solid var(--ekdp-line);
  border-top-color: var(--ekdp-accent);
  border-radius: 50%;
  animation: ekdp-kit-spin 0.75s linear infinite;
}

.ekdp-kit-spinner--sm {
  width: 12px;
  height: 12px;
  border-width: 1.75px;
}

@keyframes ekdp-kit-spin {
  to {
    transform: rotate(360deg);
  }
}

/* --- Drawer & Modal Overlays --------------------------------------------- */

.ekdp-kit-overlay {
  position: fixed;
  inset: 0;
  z-index: var(--ekdp-z-modal, 9500);
  display: flex;
  background: rgba(0, 0, 0, 0.36);
  pointer-events: auto;
  font-family: var(--ekdp-font-ui);
}

.ekdp-kit-overlay.is-contained {
  position: absolute;
  z-index: 100;
}

.ekdp-kit-overlay-host {
  position: fixed;
  inset: 0;
  z-index: var(--ekdp-z-modal, 9500);
  pointer-events: auto;
}

.ekdp-kit-drawer-backdrop {
  justify-content: flex-end;
  align-items: stretch;
}

.ekdp-kit-drawer {
  display: flex;
  flex-direction: column;
  width: 380px;
  max-width: min(92vw, 480px);
  height: 100%;
  background: var(--ekdp-surface-elevated);
  color: var(--ekdp-text);
  border-left: 1px solid var(--ekdp-border);
  box-shadow: var(--ekdp-shadow-md);
}

.ekdp-kit-modal-backdrop {
  align-items: center;
  justify-content: center;
  padding: var(--ekdp-space-4);
}

.ekdp-kit-modal {
  display: flex;
  flex-direction: column;
  width: 440px;
  max-width: min(92vw, 560px);
  max-height: 84vh;
  border: 1px solid var(--ekdp-border);
  border-radius: var(--ekdp-radius-lg);
  background: var(--ekdp-surface-elevated);
  color: var(--ekdp-text);
  box-shadow: var(--ekdp-shadow-md);
  overflow: hidden;
}

.ekdp-kit-drawer-head,
.ekdp-kit-modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ekdp-space-2);
  padding: var(--ekdp-space-3) var(--ekdp-space-4);
  border-bottom: 1px solid var(--ekdp-line);
}

.ekdp-kit-drawer-title,
.ekdp-kit-modal-title {
  margin: 0;
  font-size: var(--ekdp-text-md);
  font-weight: 600;
  color: var(--ekdp-text);
}

.ekdp-kit-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: var(--ekdp-radius-sm);
  background: transparent;
  color: var(--ekdp-text-secondary);
  font-size: 17px;
  line-height: 1;
  cursor: pointer;
}

.ekdp-kit-icon-btn:hover {
  background: var(--ekdp-hover);
  color: var(--ekdp-text);
}

.ekdp-kit-drawer-body,
.ekdp-kit-modal-body {
  flex: 1 1 auto;
  overflow: auto;
  padding: var(--ekdp-space-4);
}

.ekdp-kit-modal-foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--ekdp-space-2);
  padding: var(--ekdp-space-3) var(--ekdp-space-4);
  border-top: 1px solid var(--ekdp-line);
  background: var(--ekdp-bg-secondary);
}

/* --- Declarative JSON Schema Settings Form ------------------------------- */

.ekdp-kit-schema-form {
  display: flex;
  flex-direction: column;
  gap: var(--ekdp-space-3);
  font-family: var(--ekdp-font-ui);
}

.ekdp-kit-schema-head {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ekdp-kit-schema-title {
  margin: 0;
  font-size: var(--ekdp-text-md);
  font-weight: 600;
  color: var(--ekdp-text);
}

.ekdp-kit-schema-desc {
  margin: 0;
  font-size: var(--ekdp-text-xs);
  color: var(--ekdp-text-secondary);
}

.ekdp-kit-schema-fields {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--ekdp-line);
  border-radius: var(--ekdp-radius-lg);
  background: var(--ekdp-surface);
  overflow: hidden;
}

.ekdp-kit-schema-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: var(--ekdp-space-3) var(--ekdp-space-4);
  border-top: 1px solid var(--ekdp-line);
}

.ekdp-kit-schema-field:first-child {
  border-top: 0;
}

.ekdp-kit-field-label {
  font-size: var(--ekdp-text-sm);
  font-weight: 500;
  color: var(--ekdp-text);
}

.ekdp-kit-field-required {
  margin-left: 3px;
  color: var(--ekdp-danger);
}

.ekdp-kit-field-desc {
  font-size: var(--ekdp-text-xs);
  line-height: 1.45;
  color: var(--ekdp-text-secondary);
}

.ekdp-kit-field-error {
  font-size: var(--ekdp-text-xs);
  color: var(--ekdp-danger);
}

.ekdp-kit-schema-actions {
  display: flex;
  align-items: center;
  gap: var(--ekdp-space-2);
  flex-wrap: wrap;
}

.ekdp-kit-schema-status {
  font-size: var(--ekdp-text-xs);
  color: var(--ekdp-text-secondary);
}

.ekdp-kit-schema-status.is-error {
  color: var(--ekdp-danger);
}

.ekdp-kit-schema-status.is-success {
  color: var(--ekdp-success);
}

/* --- New Slot Containers ------------------------------------------------- */

#ekdp-floating-layer,
.ekdp-floating-layer {
  --ekdp-z-banner: 9100;
  --ekdp-z-widget: 9300;
  --ekdp-z-modal: 9500;
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 9000;
}

.ekdp-slot-floating {
  pointer-events: auto;
  z-index: var(--ekdp-z-banner, 9100);
}

.ekdp-slot-floating[data-ekdp-layer="banner"] {
  z-index: var(--ekdp-z-banner, 9100);
}

.ekdp-slot-floating[data-ekdp-layer="widget"],
.ekdp-slot-floating[data-ekdp-plugin="kimicode-plus.pet"] {
  z-index: var(--ekdp-z-widget, 9300);
}

.ekdp-slot-floating[data-ekdp-layer="modal"] {
  z-index: var(--ekdp-z-modal, 9500);
}

.ekdp-slot-composer-toolbar {
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  gap: var(--ekdp-space-1);
}

.ekdp-slot-settings-fallback {
  display: flex;
  flex-direction: column;
  gap: var(--ekdp-space-2);
  padding: var(--ekdp-space-3) var(--ekdp-space-4);
  border: 1px solid var(--ekdp-line);
  border-radius: var(--ekdp-radius-lg);
  background: var(--ekdp-surface);
}

@media (prefers-reduced-motion: reduce) {
  .ekdp-kit-btn,
  .ekdp-kit-input,
  .ekdp-kit-select,
  .ekdp-kit-switch,
  .ekdp-kit-switch-thumb,
  .ekdp-kit-spinner {
    animation: none !important;
    transition: none !important;
  }
}

/* Shared plugin surface classes. */

.ekdp-p-root { color:var(--ekdp-text); font:var(--ekdp-text-sm)/1.5 var(--ekdp-font-ui); min-width:0 }
.ekdp-p-card { padding:var(--ekdp-space-3); background:var(--ekdp-surface); border:1px solid var(--ekdp-line); border-radius:var(--ekdp-radius-lg); min-width:0 }
.ekdp-p-row,.ekdp-p-col,.ekdp-p-wrap,.ekdp-p-between,.ekdp-p-tabs { display:flex; gap:var(--ekdp-space-2); min-width:0 }
.ekdp-p-row,.ekdp-p-between { align-items:center }
.ekdp-p-col { flex-direction:column }
.ekdp-p-wrap { flex-wrap:wrap }
.ekdp-p-tabs { flex-wrap:nowrap; overflow-x:auto }
.ekdp-p-between { justify-content:space-between }
.ekdp-p-muted { color:var(--ekdp-text-muted) }
.ekdp-p-mono { font-family:var(--ekdp-font-mono); font-variant-numeric:tabular-nums }
.ekdp-p-title { margin:0; font-size:var(--ekdp-text-md); font-weight:600 }
.ekdp-p-btn,.ekdp-p-tab,.ekdp-p-input,.ekdp-p-select,.ekdp-p-textarea { box-sizing:border-box; min-width:0; border:1px solid var(--ekdp-border); border-radius:var(--ekdp-radius-sm); background:var(--ekdp-surface); color:var(--ekdp-text); font:inherit }
.ekdp-p-btn,.ekdp-p-tab { display:inline-flex; align-items:center; justify-content:center; gap:var(--ekdp-space-1); min-height:28px; padding:0 10px; font-weight:500; line-height:1; white-space:nowrap; flex-shrink:0; cursor:pointer; transition:background-color .12s ease,border-color .12s ease,color .12s ease,opacity .12s ease }
.ekdp-p-btn:hover:not(:disabled),.ekdp-p-tab:hover:not(:disabled) { background:var(--ekdp-hover); border-color:color-mix(in srgb,var(--ekdp-text) 22%,transparent) }
.ekdp-p-btn:active:not(:disabled),.ekdp-p-tab:active:not(:disabled) { background:var(--ekdp-active) }
.ekdp-p-btn:disabled,.ekdp-p-tab:disabled { opacity:.55; cursor:default }
.ekdp-p-btn-primary,.ekdp-p-btn-primary:hover:not(:disabled) { border-color:transparent; background:var(--ekdp-accent); color:#fff }
.ekdp-p-btn-primary:hover:not(:disabled),.ekdp-p-btn-danger:hover:not(:disabled) { filter:brightness(.94) }
.ekdp-p-btn-danger,.ekdp-p-btn-danger:hover:not(:disabled) { border-color:color-mix(in srgb,var(--ekdp-danger) 42%,transparent); background:color-mix(in srgb,var(--ekdp-danger) 12%,transparent); color:var(--ekdp-danger) }
.ekdp-p-btn-ghost,.ekdp-p-tab { border-color:transparent; background:transparent }
.ekdp-p-btn-sm { min-height:24px; padding:2px 7px; font-size:var(--ekdp-text-xs) }
.ekdp-p-input,.ekdp-p-select,.ekdp-p-textarea { min-height:30px; padding:4px 8px; max-width:100% }
.ekdp-p-textarea { min-height:72px; resize:vertical }
.ekdp-p-input:focus-visible,.ekdp-p-select:focus-visible,.ekdp-p-textarea:focus-visible,.ekdp-p-btn:focus-visible,.ekdp-p-tab:focus-visible { outline:2px solid var(--ekdp-accent); outline-offset:1px }
.ekdp-p-tab.is-active { background:color-mix(in srgb,var(--ekdp-accent) 12%,transparent); color:var(--ekdp-accent) }
.ekdp-p-badge,.ekdp-p-banner { --ekdp-p-tone:var(--ekdp-text-secondary); color:var(--ekdp-p-tone); background:color-mix(in srgb,var(--ekdp-p-tone) 10%,transparent) }
:is(.ekdp-p-badge,.ekdp-p-banner)[data-tone="info"] { --ekdp-p-tone:var(--ekdp-accent) }
:is(.ekdp-p-badge,.ekdp-p-banner)[data-tone="success"] { --ekdp-p-tone:var(--ekdp-success) }
:is(.ekdp-p-badge,.ekdp-p-banner)[data-tone="warning"] { --ekdp-p-tone:var(--ekdp-warning) }
:is(.ekdp-p-badge,.ekdp-p-banner)[data-tone="danger"] { --ekdp-p-tone:var(--ekdp-danger) }
.ekdp-p-badge { display:inline-flex; align-items:center; padding:1px 7px; border-radius:999px; font-size:var(--ekdp-text-xs) }
.ekdp-p-banner { padding:var(--ekdp-space-2) var(--ekdp-space-3); border-radius:var(--ekdp-radius-md) }
.ekdp-p-empty { padding:var(--ekdp-space-4); text-align:center; color:var(--ekdp-text-muted) }
`;
function fd() {
  const a = "[REDACTED]", i = /* @__PURE__ */ new Set([
    "maxtokens",
    "maxinputtokens",
    "maxoutputtokens",
    "inputtokens",
    "outputtokens",
    "totaltokens",
    "prompttokens",
    "completiontokens",
    "tokencount",
    "tokenusage",
    "tokenlimit",
    "budgettokens",
    "cachereadtokens",
    "cachecreationtokens",
    "cachewritetokens",
    "reasoningtokens",
    "contexttokens",
    "thinkingtokens"
  ]), r = /(?:^|[_.-])(?:tokens?|keys?|secrets?|passwords?|passwds?|pwd|pass|auth|authorization|cookies?|credentials?|apikeys?|apisecrets?|privatekeys?|accesskeys?|webhooks?|bearer|dsn|sessionid|sig|signature|sign)(?:$|[_.-])/, o = /(?:^|[_.-])(?:connection[_-]?strings?|session[_-]id|x[_-]ekd[_-]bridge)(?:$|[_.-])/, d = /^(?:authorization|proxy-authorization|cookie|set-cookie|x-api-key|x-ekd-bridge)$/i, f = [
    [/-----BEGIN [A-Z0-9 ]*PRIVATE KEY(?: BLOCK)?-----[\s\S]*?(?:-----END [A-Z0-9 ]*PRIVATE KEY(?: BLOCK)?-----|$)/g, a],
    [/\beyJ[A-Za-z0-9_-]*\.eyJ[A-Za-z0-9_-]*\.[A-Za-z0-9_-]+/g, a],
    [/\b(?:sk-[A-Za-z0-9_-]{8,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|xox[baprs]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16}\b|AIza[A-Za-z0-9_-]{30,}|hf_[A-Za-z0-9]{20,}|npm_[A-Za-z0-9]{20,}|ya29\.[A-Za-z0-9_-]{20,})/g, a],
    [/\/bot\d+:[A-Za-z0-9_-]+/gi, a],
    [/\b(https?:\/\/)[^\s/:@?#"'<>]+:[^\s/@?#"'<>]+@/gi, `$1${a}@`],
    [/([?&](?:access_token|api_key|apikey|token|secret|password|passwd|pwd|key|auth|sig|signature|sign|credential)=)[^&\s#]+/gi, `$1${a}`],
    [/(#pair=)[^\s&#"']+/gi, `$1${a}`],
    [/\b(Bearer|Basic)[ \t]+[A-Za-z0-9._~+/=-]+/gi, `$1 ${a}`]
  ];
  function h(m) {
    const k = m.trim().replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
    return !i.has(k.replace(/[_.-]/g, "")) && (r.test(k) || o.test(k));
  }
  function y(m) {
    let k = m;
    for (const [B, X] of f) k = k.replace(B, X);
    const w = /(?<![?&#/\w$-])(?:(-H|--header|-e|--env)(?:[ \t]*=[ \t]*|[ \t]+)["']?([A-Za-z_$][\w$-]*)["']?[ \t]*[:=][ \t]*|(--[A-Za-z][\w-]*)["']?(?:[ \t]*=[ \t]*|[ \t]+)|([A-Za-z_$][\w$-]*)["']?[ \t]*[:=][ \t]*)/gi, S = /[\r\n]/g, x = [];
    let A = 0;
    for (let B = w.exec(k); B; B = w.exec(k)) {
      const [, X, v = "", b, E = ""] = B;
      if (!(X ? /^(?:-e|--env)$/i.test(X) ? h(v) : d.test(v) : h(b || E))) {
        X && (w.lastIndex = B.index + X.length);
        continue;
      }
      S.lastIndex = w.lastIndex;
      const U = S.exec(k)?.index ?? k.length;
      U !== w.lastIndex && (x.push(k.slice(A, w.lastIndex), a), A = U, w.lastIndex = U);
    }
    return x.length ? x.join("") + k.slice(A) : k;
  }
  function p(m, k) {
    if (typeof m == "string") {
      const S = m.trim();
      if (S.startsWith("{") && S.endsWith("}") || S.startsWith("[") && S.endsWith("]")) {
        let x;
        try {
          x = JSON.parse(S);
        } catch {
          return y(m);
        }
        return JSON.stringify(p(x, k));
      }
      return y(m);
    }
    if (m === null || typeof m != "object") return m;
    if (k.has(m)) return k.get(m);
    k.set(m, a);
    const w = Array.isArray(m) ? m.map((S) => p(S, k)) : Object.fromEntries(Object.keys(m).map((S) => [S, h(S) ? a : p(m[S], k)]));
    return k.set(m, w), w;
  }
  return {
    text: y,
    value(m) {
      return p(m, /* @__PURE__ */ new WeakMap());
    }
  };
}
class me extends Error {
  code;
  status;
  constructor(i, r, o) {
    super(o), this.name = "PluginError", this.status = i, this.code = r;
  }
}
class Es {
  items = [];
  disposed = !1;
  add(i) {
    if (i == null) return;
    const r = typeof i == "function" ? i : () => i.dispose();
    if (this.disposed) {
      Ym(r);
      return;
    }
    this.items.push(r);
  }
  remove(i) {
    const r = this.items.lastIndexOf(i);
    r !== -1 && this.items.splice(r, 1);
  }
  get size() {
    return this.items.length;
  }
  dispose() {
    if (this.disposed) return;
    this.disposed = !0;
    const i = this.items;
    this.items = [];
    for (const r of i.reverse()) Ym(r);
  }
}
function Ym(a) {
  try {
    a();
  } catch {
  }
}
const Ix = /* @__PURE__ */ Symbol.for("ekdp.faultReported"), qx = /* @__PURE__ */ Symbol.for("ekdp.faultFatalReported");
function Hx(a, i) {
  const r = new Es(), o = /* @__PURE__ */ new Set();
  r.add(() => o.clear());
  const d = {
    id: a.id,
    generation: i,
    token: a.token,
    revision: a.revision,
    scope: r,
    activePlugin: null,
    activatingEntry: null,
    pendingInitialMounts: /* @__PURE__ */ new Set(),
    readyPending: !1,
    readyReported: !1,
    readyAttempts: 0,
    readyRetryTimer: null,
    disposed: !1
  };
  r.add(() => {
    d.disposed = !0, d.readyPending = !1, d.readyController?.abort(), el(d), d.pendingInitialMounts.clear();
  });
  let f, h;
  const y = new Promise((m, k) => {
    f = m, h = k;
  }), p = {
    instance: d,
    promise: y,
    cancelled: !1,
    failed: !1,
    mountFailure: null,
    deferredErrors: [],
    pendingMounts: /* @__PURE__ */ new Set(),
    cancel() {
      h(new me(409, "PLUGIN_DISABLED", "插件已停用"));
    }
  };
  return d.activatingEntry = p, { entry: p, ownedContainers: o, resolve: f, reject: h };
}
function Gx(a, i, r, o, d, f) {
  const { instance: h, pendingMounts: y } = a, { scope: p } = h, m = () => a.cancelled || a.failed || h.disposed, k = new Promise((S) => {
    if (!i)
      throw new me(
        400,
        "PLUGIN_SANDBOX_ENTRY_INVALID",
        o ? "沙箱插件缺少 frame 入口源码" : "插件入口模块不可用"
      );
    S(i.activate(r));
  });
  k.then((S) => {
    m() ? Ri(S) : (typeof S == "function" || S && typeof S == "object" && "dispose" in S && typeof S.dispose == "function") && p.add(S);
  }, () => {
  });
  async function w() {
    const S = await k;
    if (a.mountFailure) throw a.mountFailure;
    for (; !a.cancelled && y.size > 0; )
      if (await Promise.all([...y]), a.mountFailure) throw a.mountFailure;
    return S;
  }
  return pd(
    f,
    w(),
    `插件 ${d.id} 激活或初始挂载超过 ${f}ms 未完成`,
    (S) => {
      m() ? S() : p.add(S);
    }
  );
}
function Ri(a) {
  if (a)
    try {
      typeof a == "function" ? a() : typeof a == "object" && "dispose" in a && typeof a.dispose == "function" && a.dispose();
    } catch {
    }
}
function Ml(a, i, r) {
  if (a instanceof Error) {
    const d = a.code;
    if (typeof d == "string" && d.trim() !== "")
      return a;
    const f = Object.getOwnPropertyDescriptor(a, "code");
    if (!f || f.writable || f.set)
      try {
        return Object.defineProperty(a, "code", {
          value: i,
          writable: !0,
          enumerable: !0,
          configurable: !0
        }), a;
      } catch {
      }
    const h = new Error(a.message || r || i);
    return h.name = a.name || "Error", a.stack && (h.stack = a.stack), h.code = i, h.cause = a, h;
  }
  const o = new Error(r || String(a));
  return o.code = i, o.cause = a, o;
}
function Wu(a, i) {
  try {
    a[Ix] = !0, i && (a[qx] = !0);
  } catch {
  }
}
function pd(a, i, r, o) {
  let d = null;
  const f = () => {
    d !== null && (clearTimeout(d), d = null);
  }, h = new Promise((y, p) => {
    d = setTimeout(() => {
      d = null, p(new me(504, "PLUGIN_ACTIVATION_TIMEOUT", r));
    }, a), d.unref?.();
  });
  return o?.(f), Promise.race([Promise.resolve(i), h]).finally(f);
}
function el(a) {
  a.readyRetryTimer !== null && (clearTimeout(a.readyRetryTimer), a.readyRetryTimer = null);
}
function Vx(a, i) {
  const { isInstanceLive: r, currentGeneration: o, activationForCommand: d } = i, f = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map();
  function y(w, S, x) {
    const A = `${S.ownerId}:${S.command}`;
    return f.set(A, S), w.add(() => {
      x && !x() || f.get(A) === S && f.delete(A);
    }), A;
  }
  function p(w, S, x, A) {
    const { scope: B } = x;
    return {
      async register(X, v) {
        const b = () => {
          if (!r(x)) throw new me(409, "PLUGIN_DISABLED", "插件已停用");
        };
        b();
        const E = await A.call("commands.register", { name: X, title: v?.title });
        b(), await a.commandHost?.register(w, E.name, S), b();
        const T = y(B, { ownerId: w, command: E.name, title: E.title ?? v?.title }), U = v?.run;
        return typeof U == "function" && (h.set(T, U), B.add(() => {
          h.get(T) === U && h.delete(T);
        })), E;
      },
      async unregister(X) {
        const v = X.trim(), b = `${w}:${v}`, E = f.get(b), T = () => o.has(w) && o.get(w) !== x.generation;
        if (T()) return !1;
        const U = await A.call("commands.unregister", { name: X }), N = f.get(b);
        return T() || N && N !== E || (h.delete(b), f.delete(b), await a.commandHost?.unregister(w, v, S)), !!U?.removed;
      },
      async list() {
        return (await A.call("commands.list"))?.items ?? [];
      },
      async invoke(X, v) {
        if (a.commandHost) return a.commandHost.invoke(w, X, v ?? null, S);
        const b = await A.call(
          "commands.invoke",
          { command: X, args: v ?? null }
        );
        return m(b);
      }
    };
  }
  async function m(w) {
    const S = typeof w?.command == "string" ? w.command.trim() : "";
    let x = typeof w?.ownerId == "string" ? w.ownerId.trim() : "";
    if (!x && S) {
      const X = [];
      for (const v of f.values())
        v.command === S && X.push(v.ownerId);
      X.length === 1 && (x = X[0]);
    }
    if (!x) throw new me(502, "PLUGIN_COMMAND_PROTOCOL", "核心没有返回命令归属");
    const A = `${x}:${S}`;
    if (!h.has(A)) {
      const X = d(x);
      X && await X;
    }
    const B = h.get(A);
    if (!B)
      throw new me(409, "PLUGIN_COMMAND_UNAVAILABLE", `命令 ${S} 在宿主端没有可执行实现`);
    return await B(w.args ?? null);
  }
  function k(w, S, x, A, B, X) {
    const { registration: v, placeholderScope: b } = S;
    if (!x?.commands?.length || !v.granted.includes("commands")) return;
    const E = [];
    for (const N of x.commands)
      N?.id && (E.push(N.id), y(b, { ownerId: w, command: N.id, title: N.title }, B));
    if (!a.commandHost || E.length === 0) return;
    const T = () => new me(401, "PLUGIN_TOKEN_UNAVAILABLE", `懒加载插件 ${w} 缺少令牌，无法注册命令`), U = (N) => {
      const C = [];
      for (const z of E) {
        if (!A()) break;
        b.add(() => {
          B() && a.commandHost?.unregister(w, z, N).catch(() => {
          });
        }), C.push(Promise.resolve(a.commandHost.register(w, z, N)));
      }
      return Promise.all(C).then(() => {
      });
    };
    if (v.token) {
      const N = v.token;
      U(N).catch((C) => {
        A() && X(C, N);
      });
    } else typeof v.resolveToken == "function" ? (async () => {
      const N = await v.resolveToken();
      if (A()) {
        if (!N) throw T();
        v.token = N, await U(N);
      }
    })().catch((N) => {
      A() && X(N, v.token ?? "");
    }) : X(T(), "");
  }
  return {
    forPlugin: p,
    registerPlaceholders: k,
    invokeLocal: m,
    listCommands: () => [...f.values()].map((w) => ({ ...w })),
    release(w) {
      for (const S of [...f.keys()])
        S.startsWith(`${w}:`) && f.delete(S);
    }
  };
}
const Yx = `
.ekdp-p-root { color:var(--ekdp-text); font:var(--ekdp-text-sm)/1.5 var(--ekdp-font-ui); min-width:0 }
.ekdp-p-card { padding:var(--ekdp-space-3); background:var(--ekdp-surface); border:1px solid var(--ekdp-line); border-radius:var(--ekdp-radius-lg); min-width:0 }
.ekdp-p-row,.ekdp-p-col,.ekdp-p-wrap,.ekdp-p-between,.ekdp-p-tabs { display:flex; gap:var(--ekdp-space-2); min-width:0 }
.ekdp-p-row,.ekdp-p-between { align-items:center }
.ekdp-p-col { flex-direction:column }
.ekdp-p-wrap { flex-wrap:wrap }
.ekdp-p-tabs { flex-wrap:nowrap; overflow-x:auto }
.ekdp-p-between { justify-content:space-between }
.ekdp-p-muted { color:var(--ekdp-text-muted) }
.ekdp-p-mono { font-family:var(--ekdp-font-mono); font-variant-numeric:tabular-nums }
.ekdp-p-title { margin:0; font-size:var(--ekdp-text-md); font-weight:600 }
.ekdp-p-btn,.ekdp-p-tab,.ekdp-p-input,.ekdp-p-select,.ekdp-p-textarea { box-sizing:border-box; min-width:0; border:1px solid var(--ekdp-border); border-radius:var(--ekdp-radius-sm); background:var(--ekdp-surface); color:var(--ekdp-text); font:inherit }
.ekdp-p-btn,.ekdp-p-tab { display:inline-flex; align-items:center; justify-content:center; gap:var(--ekdp-space-1); min-height:28px; padding:0 10px; font-weight:500; line-height:1; white-space:nowrap; flex-shrink:0; cursor:pointer; transition:background-color .12s ease,border-color .12s ease,color .12s ease,opacity .12s ease }
.ekdp-p-btn:hover:not(:disabled),.ekdp-p-tab:hover:not(:disabled) { background:var(--ekdp-hover); border-color:color-mix(in srgb,var(--ekdp-text) 22%,transparent) }
.ekdp-p-btn:active:not(:disabled),.ekdp-p-tab:active:not(:disabled) { background:var(--ekdp-active) }
.ekdp-p-btn:disabled,.ekdp-p-tab:disabled { opacity:.55; cursor:default }
.ekdp-p-btn-primary,.ekdp-p-btn-primary:hover:not(:disabled) { border-color:transparent; background:var(--ekdp-accent); color:#fff }
.ekdp-p-btn-primary:hover:not(:disabled),.ekdp-p-btn-danger:hover:not(:disabled) { filter:brightness(.94) }
.ekdp-p-btn-danger,.ekdp-p-btn-danger:hover:not(:disabled) { border-color:color-mix(in srgb,var(--ekdp-danger) 42%,transparent); background:color-mix(in srgb,var(--ekdp-danger) 12%,transparent); color:var(--ekdp-danger) }
.ekdp-p-btn-ghost,.ekdp-p-tab { border-color:transparent; background:transparent }
.ekdp-p-btn-sm { min-height:24px; padding:2px 7px; font-size:var(--ekdp-text-xs) }
.ekdp-p-input,.ekdp-p-select,.ekdp-p-textarea { min-height:30px; padding:4px 8px; max-width:100% }
.ekdp-p-textarea { min-height:72px; resize:vertical }
.ekdp-p-input:focus-visible,.ekdp-p-select:focus-visible,.ekdp-p-textarea:focus-visible,.ekdp-p-btn:focus-visible,.ekdp-p-tab:focus-visible { outline:2px solid var(--ekdp-accent); outline-offset:1px }
.ekdp-p-tab.is-active { background:color-mix(in srgb,var(--ekdp-accent) 12%,transparent); color:var(--ekdp-accent) }
.ekdp-p-badge,.ekdp-p-banner { --ekdp-p-tone:var(--ekdp-text-secondary); color:var(--ekdp-p-tone); background:color-mix(in srgb,var(--ekdp-p-tone) 10%,transparent) }
:is(.ekdp-p-badge,.ekdp-p-banner)[data-tone="info"] { --ekdp-p-tone:var(--ekdp-accent) }
:is(.ekdp-p-badge,.ekdp-p-banner)[data-tone="success"] { --ekdp-p-tone:var(--ekdp-success) }
:is(.ekdp-p-badge,.ekdp-p-banner)[data-tone="warning"] { --ekdp-p-tone:var(--ekdp-warning) }
:is(.ekdp-p-badge,.ekdp-p-banner)[data-tone="danger"] { --ekdp-p-tone:var(--ekdp-danger) }
.ekdp-p-badge { display:inline-flex; align-items:center; padding:1px 7px; border-radius:999px; font-size:var(--ekdp-text-xs) }
.ekdp-p-banner { padding:var(--ekdp-space-2) var(--ekdp-space-3); border-radius:var(--ekdp-radius-md) }
.ekdp-p-empty { padding:var(--ekdp-space-4); text-align:center; color:var(--ekdp-text-muted) }
`, Km = "data-ekd-kit-styles", Rg = `
:root,.ekd-root,[data-ekdp-scheme="light"]{
  --ekdp-bg:var(--color-bg,#ffffff);
  --ekdp-bg-secondary:var(--color-bg-secondary,var(--panel,#f5f5f5));
  --ekdp-surface:var(--color-surface,#ffffff);
  --ekdp-surface-elevated:var(--color-surface-elevated,#ffffff);
  --ekdp-text:var(--color-text,rgba(0,0,0,0.9));
  --ekdp-text-secondary:var(--color-text-secondary,#626262);
  --ekdp-text-muted:var(--color-text-muted,#686868);
  --ekdp-line:var(--color-line,rgba(0,0,0,0.12));
  --ekdp-border:var(--color-border,var(--color-line,rgba(0,0,0,0.16)));
  --ekdp-hover:var(--color-hover,rgba(0,0,0,0.05));
  --ekdp-active:var(--color-active,rgba(0,0,0,0.09));
  --ekdp-accent:var(--color-accent,var(--blue,#1783ff));
  --ekdp-success:var(--color-success,#27865a);
  --ekdp-warning:var(--color-warning,#b4761f);
  --ekdp-danger:var(--color-danger,#c64b52);
  --ekdp-radius-sm:var(--radius-sm,6px);
  --ekdp-radius-md:var(--radius-md,8px);
  --ekdp-radius-lg:var(--radius-lg,12px);
  --ekdp-shadow-sm:var(--shadow-sm,0 1px 2px rgba(0,0,0,0.06));
  --ekdp-shadow-md:var(--shadow-md,0 8px 24px rgba(0,0,0,0.12));
  --ekdp-font-ui:var(--font-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,"PingFang SC",sans-serif);
  --ekdp-font-mono:var(--font-mono,ui-monospace,"SF Mono",Menlo,Consolas,monospace);
  --ekdp-text-xs:var(--text-xs,11px);
  --ekdp-text-sm:var(--text-sm,12.5px);
  --ekdp-text-md:var(--text-md,14px);
  --ekdp-space-1:var(--space-1,4px);
  --ekdp-space-2:var(--space-2,8px);
  --ekdp-space-3:var(--space-3,12px);
  --ekdp-space-4:var(--space-4,16px);
  --ekdp-space-5:var(--space-5,20px);
  --ekdp-space-6:var(--space-6,24px);
}
html[data-color-scheme="dark"],html[data-color-scheme="dark"] .ekd-root,.ekd-root[data-color-scheme="dark"],[data-ekdp-scheme="dark"]{
  --ekdp-bg:var(--color-bg,#121212);
  --ekdp-bg-secondary:var(--color-bg-secondary,var(--panel2,#1a1a1a));
  --ekdp-surface:var(--color-surface,var(--panel,#1b1b1b));
  --ekdp-surface-elevated:var(--color-surface-elevated,#242424);
  --ekdp-text:var(--color-text,rgba(255,255,255,0.88));
  --ekdp-text-secondary:var(--color-text-secondary,#b4b4b4);
  --ekdp-text-muted:var(--color-text-muted,#8f8f8f);
  --ekdp-line:var(--color-line,rgba(255,255,255,0.12));
  --ekdp-border:var(--color-border,var(--color-line,rgba(255,255,255,0.16)));
  --ekdp-hover:var(--color-hover,rgba(255,255,255,0.06));
  --ekdp-active:var(--color-active,rgba(255,255,255,0.11));
  --ekdp-accent:var(--color-accent,var(--blue,#1a88ff));
  --ekdp-success:var(--color-success,#67ca8c);
  --ekdp-warning:var(--color-warning,#e3b654);
  --ekdp-danger:var(--color-danger,#ff8a8c);
  --ekdp-shadow-sm:var(--shadow-sm,0 1px 2px rgba(0,0,0,0.28));
  --ekdp-shadow-md:var(--shadow-md,0 12px 32px rgba(0,0,0,0.45));
}
.ekdp-kit-btn{display:inline-flex;align-items:center;justify-content:center;gap:var(--ekdp-space-1);border:1px solid var(--ekdp-border);border-radius:var(--ekdp-radius-md);background:var(--ekdp-surface);color:var(--ekdp-text);font-family:var(--ekdp-font-ui);font-weight:500;line-height:1;cursor:pointer;white-space:nowrap;box-sizing:border-box}
.ekdp-kit-btn--sm{height:28px;padding:0 10px;font-size:var(--ekdp-text-xs);border-radius:var(--ekdp-radius-sm)}
.ekdp-kit-btn--md{height:32px;padding:0 12px;font-size:var(--ekdp-text-sm)}
.ekdp-kit-btn--primary{border-color:transparent;background:var(--ekdp-accent);color:#fff}
.ekdp-kit-btn--ghost{border-color:transparent;background:transparent;color:var(--ekdp-text-secondary)}
.ekdp-kit-btn--danger{border-color:color-mix(in srgb,var(--ekdp-danger) 42%,transparent);background:color-mix(in srgb,var(--ekdp-danger) 12%,transparent);color:var(--ekdp-danger)}
.ekdp-kit-input,.ekdp-kit-select{height:32px;padding:0 10px;border:1px solid var(--ekdp-border);border-radius:var(--ekdp-radius-md);background:var(--ekdp-bg);color:var(--ekdp-text);font-family:var(--ekdp-font-ui);font-size:var(--ekdp-text-sm);box-sizing:border-box;width:100%}
.ekdp-kit-textarea{height:auto;min-height:76px;padding:8px 10px;resize:vertical;line-height:1.5}
.ekdp-kit-card{display:flex;flex-direction:column;border:1px solid var(--ekdp-line);border-radius:var(--ekdp-radius-lg);background:var(--ekdp-surface);box-shadow:var(--ekdp-shadow-sm);font-family:var(--ekdp-font-ui);overflow:hidden}
.ekdp-kit-badge{display:inline-flex;align-items:center;height:20px;padding:0 7px;border-radius:999px;font-family:var(--ekdp-font-ui);font-size:var(--ekdp-text-xs);font-weight:500}
.ekdp-kit-overlay{position:fixed;inset:0;z-index:var(--ekdp-z-modal,9500);display:flex;background:rgba(0,0,0,0.36);pointer-events:auto;font-family:var(--ekdp-font-ui)}
.ekdp-kit-overlay.is-contained{position:absolute;z-index:100}
.ekdp-kit-overlay-host{position:fixed;inset:0;z-index:var(--ekdp-z-modal,9500);pointer-events:auto}
.ekdp-kit-drawer-backdrop{justify-content:flex-end;align-items:stretch}
.ekdp-kit-drawer{display:flex;flex-direction:column;width:380px;max-width:min(92vw,480px);height:100%;background:var(--ekdp-surface-elevated);color:var(--ekdp-text);border-left:1px solid var(--ekdp-border);box-shadow:var(--ekdp-shadow-md)}
.ekdp-kit-modal-backdrop{align-items:center;justify-content:center;padding:var(--ekdp-space-4)}
.ekdp-kit-modal{display:flex;flex-direction:column;width:440px;max-width:min(92vw,560px);max-height:84vh;border:1px solid var(--ekdp-border);border-radius:var(--ekdp-radius-lg);background:var(--ekdp-surface-elevated);color:var(--ekdp-text);box-shadow:var(--ekdp-shadow-md);overflow:hidden}
.ekdp-kit-field-required{margin-left:3px;color:var(--ekdp-danger)}
#ekdp-floating-layer,.ekdp-floating-layer{--ekdp-z-banner:9100;--ekdp-z-widget:9300;--ekdp-z-modal:9500;position:fixed;inset:0;pointer-events:none;z-index:9000}
.ekdp-slot-floating{pointer-events:auto;z-index:var(--ekdp-z-banner,9100)}
.ekdp-slot-floating[data-ekdp-layer="banner"]{z-index:var(--ekdp-z-banner,9100)}
.ekdp-slot-floating[data-ekdp-layer="widget"],.ekdp-slot-floating[data-ekdp-plugin="kimicode-plus.pet"]{z-index:var(--ekdp-z-widget,9300)}
.ekdp-slot-floating[data-ekdp-layer="modal"]{z-index:var(--ekdp-z-modal,9500)}
.ekdp-slot-composer-toolbar{display:inline-flex;flex-direction:row;align-items:center;gap:var(--ekdp-space-1)}
${Yx}`.trim(), to = /* @__PURE__ */ new WeakMap();
function Kx(a) {
  if (!a) return "";
  let i;
  try {
    i = a();
  } catch {
    return "";
  }
  const r = i?.tokens;
  if (!r) return "";
  const d = [
    ["--ekdp-bg", r["--color-bg"]],
    ["--ekdp-bg-secondary", r["--color-bg-secondary"]],
    ["--ekdp-surface", r["--color-surface"]],
    ["--ekdp-surface-elevated", r["--color-surface-elevated"]],
    ["--ekdp-text", r["--color-text"]],
    ["--ekdp-text-secondary", r["--color-text-secondary"]],
    ["--ekdp-text-muted", r["--color-text-muted"]],
    ["--ekdp-line", r["--color-line"]],
    ["--ekdp-border", r["--color-border"]],
    ["--ekdp-hover", r["--color-hover"]],
    ["--ekdp-active", r["--color-active"]],
    ["--ekdp-accent", r["--color-accent"]],
    ["--ekdp-success", r["--color-success"]],
    ["--ekdp-warning", r["--color-warning"]],
    ["--ekdp-danger", r["--color-danger"]],
    ["--ekdp-radius-sm", r["--radius-sm"]],
    ["--ekdp-radius-md", r["--radius-md"]],
    ["--ekdp-radius-lg", r["--radius-lg"]],
    ["--ekdp-shadow-sm", r["--shadow-sm"]],
    ["--ekdp-shadow-md", r["--shadow-md"]],
    ["--ekdp-font-ui", r["--font-ui"]],
    ["--ekdp-font-mono", r["--font-mono"]],
    ["--ekdp-text-xs", r["--text-xs"]],
    ["--ekdp-text-sm", r["--text-sm"]],
    ["--ekdp-text-md", r["--text-md"]],
    ["--ekdp-space-1", r["--space-1"]],
    ["--ekdp-space-2", r["--space-2"]],
    ["--ekdp-space-3", r["--space-3"]],
    ["--ekdp-space-4", r["--space-4"]],
    ["--ekdp-space-5", r["--space-5"]],
    ["--ekdp-space-6", r["--space-6"]]
  ].filter(([, f]) => typeof f == "string" && f.trim().length > 0).map(([f, h]) => `  ${f}: ${h};`).join(`
`);
  return d ? `:root, :host, [data-ekdp-scheme="${i.scheme}"] {
${d}
}
` : "";
}
function Mg(a, i = {}) {
  const r = a ?? (typeof document < "u" ? document : null);
  if (!r)
    return { syncTheme() {
    }, dispose() {
    } };
  const o = typeof r.createElement == "function", d = o ? r : r.ownerDocument ?? (typeof document < "u" ? document : null), f = o ? r.head ?? r.documentElement ?? r.body : r;
  if (!d || !f || typeof f.append != "function")
    return { syncTheme() {
    }, dispose() {
    } };
  let h = to.get(r);
  const y = typeof i.cssText == "string" && i.cssText.trim() ? i.cssText : Rg;
  if (h && h.styleEl.isConnected !== !1)
    h.refs += 1, i.cssText && i.cssText.trim() && i.cssText.length > h.baseCss.length && (h.baseCss = i.cssText), i.theme && !h.theme && (h.theme = i.theme, h.stopWatch = ho(d, h.syncTheme).dispose), h.syncTheme();
  else {
    const m = f.querySelector?.(`style[${Km}]`), k = m ?? d.createElement("style");
    k.setAttribute(Km, "true"), m || f.append(k);
    const w = {
      styleEl: k,
      refs: 1,
      baseCss: y,
      theme: i.theme,
      syncTheme() {
        const S = Kx(w.theme), x = S ? `${w.baseCss}
${S}` : w.baseCss;
        w.styleEl.textContent !== x && (w.styleEl.textContent = x);
      },
      stopWatch: () => {
      }
    };
    i.theme && (w.stopWatch = ho(d, w.syncTheme).dispose), w.syncTheme(), to.set(r, w), h = w;
  }
  let p = !1;
  return {
    syncTheme() {
      p || h?.syncTheme();
    },
    dispose() {
      p || !h || (p = !0, h.refs -= 1, h.refs <= 0 && (h.stopWatch(), h.styleEl.remove?.(), to.get(r) === h && to.delete(r)));
    }
  };
}
function va(a, i) {
  let r = !1;
  return Object.assign(a, { dispose: () => {
    if (!r) {
      r = !0;
      try {
        i();
      } finally {
        a.remove?.();
      }
    }
  } });
}
function _i(a) {
  if (a && typeof a == "object" && "dispose" in a && typeof a.dispose == "function")
    try {
      a.dispose();
    } catch {
    }
}
function Fa(a, i, r, o, d) {
  !i || typeof i.addEventListener != "function" || (i.addEventListener(r, o, d), a.push({ target: i, type: r, listener: o, options: d }));
}
function Ci(a) {
  for (const i of a.splice(0, a.length))
    i.target.removeEventListener?.(i.type, i.listener, i.options);
}
function zu(a, i, r) {
  if (typeof r == "string") {
    const o = a.createElement("p");
    return o.className = "ekdp-kit-text", o.textContent = r, i.append(o), null;
  }
  return i.append(r), r;
}
function Og(a = {}) {
  function i() {
    const v = a.document ?? (typeof document < "u" ? document : null);
    if (!v)
      throw new Error("当前环境缺少 document，无法创建插件 UI 组件");
    return v;
  }
  function r(v) {
    a.onDispose?.(v);
  }
  function o(v, b, E) {
    if (typeof a.onCallbackError == "function") {
      a.onCallbackError(v, { component: b, callback: E });
      return;
    }
    typeof console < "u" && console.warn(`[ekdp-kit:${b}.${E}]`, v);
  }
  function d(v, b, E) {
    try {
      const T = E();
      return T && (typeof T == "object" || typeof T == "function") && typeof T.then == "function" && Promise.resolve(T).catch((U) => {
        o(U, v, b);
      }), T;
    } catch (T) {
      o(T, v, b);
      return;
    }
  }
  function f(v) {
    const b = i(), E = b.createElement("button"), T = v.variant ?? "secondary", U = v.size ?? "md", N = !!v.loading, C = !!(v.disabled || N);
    if (E.type = v.type ?? "button", E.setAttribute("type", E.type), E.className = `ekdp-kit-btn ekdp-kit-btn--${T} ekdp-kit-btn--${U}${N ? " is-loading" : ""}`, E.disabled = C, C && E.setAttribute("disabled", ""), N && E.setAttribute("aria-busy", "true"), v.ariaLabel && E.setAttribute("aria-label", v.ariaLabel), N) {
      const F = b.createElement("span");
      F.className = "ekdp-kit-spinner ekdp-kit-spinner--sm", F.setAttribute("aria-hidden", "true"), E.append(F);
    }
    const z = b.createElement("span");
    z.className = "ekdp-kit-btn-label", z.textContent = v.label, E.append(z);
    const $ = [];
    return typeof v.onClick == "function" && Fa($, E, "click", (F) => {
      E.disabled || E.hasAttribute("disabled") || d("button", "onClick", () => v.onClick?.(F));
    }), va(E, () => Ci($));
  }
  function h(v = {}) {
    const E = i().createElement("input"), T = v.type ?? "text";
    E.type = T, E.setAttribute("type", T), E.className = "ekdp-kit-input", E.value = v.value ?? "", E.setAttribute("value", E.value), v.placeholder !== void 0 && (E.placeholder = v.placeholder, E.setAttribute("placeholder", v.placeholder)), v.name !== void 0 && (E.name = v.name, E.setAttribute("name", v.name)), v.min !== void 0 && E.setAttribute("min", String(v.min)), v.max !== void 0 && E.setAttribute("max", String(v.max)), v.step !== void 0 && E.setAttribute("step", String(v.step)), v.pattern !== void 0 && E.setAttribute("pattern", v.pattern), v.autocomplete !== void 0 && E.setAttribute("autocomplete", v.autocomplete), v.required && (E.required = !0, E.setAttribute("required", ""), E.setAttribute("aria-required", "true")), v.ariaLabel && E.setAttribute("aria-label", v.ariaLabel), E.disabled = !!v.disabled, v.disabled && E.setAttribute("disabled", "");
    const U = [];
    return typeof v.onInput == "function" && Fa(U, E, "input", (N) => {
      d("input", "onInput", () => v.onInput?.(String(E.value ?? ""), N));
    }), typeof v.onChange == "function" && Fa(U, E, "change", (N) => {
      d("input", "onChange", () => v.onChange?.(String(E.value ?? ""), N));
    }), va(E, () => Ci(U));
  }
  function y(v) {
    const b = i(), E = b.createElement("select");
    E.className = "ekdp-kit-select", v.ariaLabel && E.setAttribute("aria-label", v.ariaLabel), v.required && (E.required = !0, E.setAttribute("required", ""), E.setAttribute("aria-required", "true")), E.disabled = !!v.disabled, v.disabled && E.setAttribute("disabled", "");
    const T = v.value ?? v.options[0]?.value ?? "";
    for (const N of v.options) {
      const C = b.createElement("option");
      C.value = N.value, C.setAttribute("value", N.value), C.textContent = N.label, N.disabled && (C.disabled = !0, C.setAttribute("disabled", "")), N.value === T && (C.selected = !0, C.setAttribute("selected", "")), E.append(C);
    }
    E.value = T;
    const U = [];
    return typeof v.onChange == "function" && Fa(U, E, "change", (N) => {
      d("select", "onChange", () => v.onChange?.(String(E.value ?? ""), N));
    }), va(E, () => Ci(U));
  }
  function p(v = {}) {
    const b = i(), E = b.createElement("div");
    E.className = "ekdp-kit-switch-row";
    let T = !!v.checked;
    const U = !!v.disabled, N = b.createElement("button");
    N.type = "button", N.setAttribute("type", "button"), N.setAttribute("role", "switch"), N.className = `ekdp-kit-switch${T ? " is-checked" : ""}`, N.setAttribute("aria-checked", String(T)), N.setAttribute("data-checked", String(T)), (v.ariaLabel || v.label) && N.setAttribute("aria-label", v.ariaLabel ?? v.label ?? ""), N.disabled = U, U && N.setAttribute("disabled", "");
    const C = b.createElement("span");
    C.className = "ekdp-kit-switch-thumb", C.setAttribute("aria-hidden", "true"), N.append(C);
    const z = (Z) => {
      T = !!Z, N.setAttribute("aria-checked", String(T)), N.setAttribute("data-checked", String(T)), N.classList.toggle("is-checked", T);
    }, $ = (Z) => {
      N.disabled || N.hasAttribute("disabled") || (z(!T), typeof v.onChange == "function" && d("switch", "onChange", () => v.onChange?.(T, Z)));
    }, F = [];
    if (Fa(F, N, "click", $), v.label || v.description) {
      const Z = b.createElement("div");
      if (Z.className = "ekdp-kit-switch-copy", v.label) {
        const L = b.createElement("span");
        L.className = "ekdp-kit-switch-label", L.textContent = v.label, Z.append(L);
      }
      if (v.description) {
        const L = b.createElement("span");
        L.className = "ekdp-kit-switch-desc", L.textContent = v.description, Z.append(L);
      }
      E.append(Z, N);
    } else
      E.append(N);
    const D = va(E, () => Ci(F));
    return Object.defineProperty(D, "checked", {
      enumerable: !0,
      get: () => T
    }), Object.defineProperty(D, "button", {
      enumerable: !0,
      get: () => N
    }), Object.assign(D, { setChecked: z });
  }
  function m(v) {
    const b = i(), E = b.createElement("div");
    E.className = "ekdp-kit-list-wrap";
    let T = [];
    const U = () => {
      for (const z of T.splice(0, T.length))
        try {
          z();
        } catch {
        }
      E.replaceChildren();
    }, N = (z) => {
      if (U(), !z.length) {
        const F = b.createElement("div");
        F.className = "ekdp-kit-list-empty", F.textContent = v.emptyText ?? "暂无数据", E.append(F);
        return;
      }
      const $ = b.createElement("ul");
      $.className = "ekdp-kit-list", z.forEach((F, D) => {
        let Z;
        try {
          if (Z = v.renderItem(F, D), Z && (typeof Z == "object" || typeof Z == "function") && typeof Z.then == "function") {
            Promise.resolve(Z).catch((_) => {
              o(_, "list", "renderItem");
            });
            return;
          }
        } catch (_) {
          if (typeof a.onCallbackError == "function") {
            o(_, "list", "renderItem");
            return;
          }
          throw _;
        }
        const L = b.createElement("li");
        L.className = "ekdp-kit-list-item", typeof Z == "string" ? L.textContent = Z : Z && (L.append(Z), T.push(() => _i(Z))), $.append(L);
      }), E.append($);
    };
    N(v.items);
    const C = va(E, U);
    return Object.assign(C, { update: N });
  }
  function k(v, b, E, T) {
    const U = i(), N = U.createElement("div");
    N.className = `ekdp-kit-overlay ekdp-kit-${v}-backdrop`, N.setAttribute("role", "presentation");
    const C = U.createElement(v === "drawer" ? "aside" : "div");
    C.className = `ekdp-kit-${v}`, C.setAttribute("role", "dialog"), C.setAttribute("aria-modal", "true"), C.setAttribute("aria-label", b), v === "drawer" && T.width !== void 0 && (C.style.width = typeof T.width == "number" ? `${T.width}px` : T.width);
    const z = U.createElement("div");
    z.className = `ekdp-kit-${v}-head`;
    const $ = U.createElement("h3");
    $.className = `ekdp-kit-${v}-title`, $.textContent = b;
    const F = U.createElement("button");
    F.type = "button", F.setAttribute("type", "button"), F.className = "ekdp-kit-icon-btn", F.setAttribute("aria-label", "关闭"), F.textContent = "×", z.append($, F);
    const D = U.createElement("div");
    D.className = `ekdp-kit-${v}-body`;
    const Z = zu(U, D, E);
    C.append(z, D);
    const L = [];
    if (v === "modal" && T.actions && T.actions.length > 0) {
      const W = U.createElement("div");
      W.className = "ekdp-kit-modal-foot";
      for (const J of T.actions) {
        const pe = f({
          label: J.label,
          variant: J.variant,
          size: J.size ?? "sm",
          disabled: J.disabled,
          loading: J.loading,
          onClick: async (ge) => {
            if (typeof J.onClick == "function")
              try {
                await J.onClick(ge);
              } catch (le) {
                o(le, "modal", "action.onClick");
                return;
              }
            J.closeOnClick !== !1 && R();
          }
        });
        L.push(pe), W.append(pe);
      }
      C.append(W);
    }
    N.append(C);
    const _ = [];
    let H = !1, q = !1, I = null;
    const M = () => Ci(_), se = () => {
      const W = I;
      if (I = null, W)
        try {
          W.dispose();
        } catch {
        }
      N.remove?.();
    }, ue = (W) => {
      const J = W.key;
      (J === "Escape" || J === "Esc") && (W.preventDefault?.(), R());
    }, R = () => {
      H && (H = !1, M(), se(), typeof T.onClose == "function" && d(v, "onClose", () => T.onClose()));
    }, Y = () => {
      if (q || H) return;
      let W;
      if (typeof a.mountOverlay == "function") {
        const J = a.mountOverlay(N, {
          kind: v,
          title: b,
          target: T.container ?? null
        });
        typeof J == "function" ? W = { dispose: J } : J && typeof J.dispose == "function" ? W = J : W = { dispose: () => {
          N.remove?.();
        } };
        const pe = W.container ?? N.parentElement;
        pe && !pe.classList?.contains("ekdp-kit-overlay-host") && pe.id !== "ekdp-floating-layer" ? N.classList?.add("is-contained") : N.classList?.remove("is-contained");
      } else {
        const J = T.container ?? (typeof a.overlayContainer == "function" ? a.overlayContainer() : a.overlayContainer) ?? null;
        if (!J || J === U.body || J === U.documentElement)
          throw new me(
            403,
            "PLUGIN_OVERLAY_HOST_REQUIRED",
            "创建弹窗或抽屉需要宿主受控覆盖层回调或受管容器，禁止直接挂载到 document.body"
          );
        N.classList?.add("is-contained"), J.append(N), W = {
          container: J,
          dispose: () => {
            N.remove?.();
          }
        };
      }
      I = W, H = !0, Fa(_, F, "click", () => R()), Fa(_, N, "click", (J) => {
        J.target === N && R();
      }), Fa(_, U, "keydown", ue);
    }, P = () => {
      if (!q) {
        q = !0, H = !1, M();
        for (const W of L.splice(0, L.length)) W.dispose();
        _i(Z), se();
      }
    };
    try {
      Y();
    } catch (W) {
      throw P(), W;
    }
    return r(P), Object.defineProperty(N, "isOpen", {
      enumerable: !0,
      get: () => H
    }), Object.assign(N, { open: Y, close: R, dispose: P });
  }
  function w(v) {
    return k("drawer", v.title, v.content, {
      width: v.width,
      container: v.container,
      onClose: v.onClose
    });
  }
  function S(v) {
    return k("modal", v.title, v.content, {
      actions: v.actions ? [...v.actions] : void 0,
      container: v.container,
      onClose: v.onClose
    });
  }
  function x(v) {
    const b = i(), E = b.createElement("div");
    E.className = "ekdp-kit-empty";
    const T = b.createElement("div");
    if (T.className = "ekdp-kit-empty-title", T.textContent = v.title, E.append(T), v.description) {
      const N = b.createElement("p");
      N.className = "ekdp-kit-empty-desc", N.textContent = v.description, E.append(N);
    }
    let U = null;
    if (v.action) {
      const N = b.createElement("div");
      N.className = "ekdp-kit-empty-action", typeof v.action.tagName == "string" ? U = v.action : U = f(v.action), N.append(U), E.append(N);
    }
    return va(E, () => _i(U));
  }
  function A(v = {}) {
    const b = i(), E = b.createElement("div");
    E.className = "ekdp-kit-loading", E.setAttribute("role", "status"), E.setAttribute("aria-live", "polite");
    const T = b.createElement("span");
    T.className = "ekdp-kit-spinner", T.setAttribute("aria-hidden", "true");
    const U = b.createElement("span");
    return U.className = "ekdp-kit-loading-label", U.textContent = v.label ?? "加载中…", E.append(T, U), va(E, () => {
    });
  }
  function B(v) {
    const b = i(), E = b.createElement("section");
    if (E.className = "ekdp-kit-card", v.title || v.description) {
      const C = b.createElement("header");
      if (C.className = "ekdp-kit-card-head", v.title) {
        const z = b.createElement("h4");
        z.className = "ekdp-kit-card-title", z.textContent = v.title, C.append(z);
      }
      if (v.description) {
        const z = b.createElement("p");
        z.className = "ekdp-kit-card-desc", z.textContent = v.description, C.append(z);
      }
      E.append(C);
    }
    const T = b.createElement("div");
    T.className = "ekdp-kit-card-body";
    const U = zu(b, T, v.body);
    E.append(T);
    let N = null;
    if (v.footer !== void 0) {
      const C = b.createElement("footer");
      C.className = "ekdp-kit-card-foot", N = zu(b, C, v.footer), E.append(C);
    }
    return va(E, () => {
      _i(U), _i(N);
    });
  }
  function X(v) {
    const E = i().createElement("span"), T = v.tone ?? "neutral";
    return E.className = `ekdp-kit-badge ekdp-kit-badge--${T}`, E.textContent = v.label, va(E, () => {
    });
  }
  return {
    createButton: f,
    createInput: h,
    createSelect: y,
    createSwitch: p,
    createList: m,
    createDrawer: w,
    createModal: S,
    createEmptyState: x,
    createLoadingState: A,
    createCard: B,
    createBadge: X
  };
}
const $x = "allow-scripts", Xx = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none';", Zx = 32, Qx = 1e4, Px = 4 * 1024 * 1024, $m = 120, Fx = 2 * 1024 * 1024, Jx = /* @__PURE__ */ new Set(["text/markdown", "text/plain", "application/json", "text/csv"]), Wx = 1e3;
function e0(a) {
  const i = String(a ?? "").split(";")[0].trim().toLowerCase();
  return Jx.has(i) ? i : "";
}
function t0(a) {
  const r = String(a ?? "").replace(/[\u0000-\u001f\u007f]+/g, "").split(/[\\/]+/).map((d) => d.trim()).filter((d) => d.length > 0 && d !== "." && d !== ".."), o = (r[r.length - 1] ?? "").replace(/^\.+/, "").trim();
  return o ? o.length > $m ? o.slice(0, $m) : o : "export.txt";
}
const n0 = /* @__PURE__ */ new Set([
  "return",
  "case",
  "throw",
  "typeof",
  "void",
  "delete",
  "in",
  "instanceof",
  "new",
  "of",
  "yield",
  "await",
  "else",
  "do",
  "export",
  "default"
]);
function mo(a) {
  return a >= "a" && a <= "z" || a >= "A" && a <= "Z" || a === "_" || a === "$";
}
function Lg(a) {
  return mo(a) || a >= "0" && a <= "9";
}
function zg(a) {
  return a === " " || a === "	" || a === `
` || a === "\r" || a === "\f" || a === "\v";
}
function ka(a, i) {
  let r = i;
  const o = a.length;
  for (; r < o; ) {
    const d = a[r];
    if (zg(d)) {
      r += 1;
      continue;
    }
    if (d === "/" && a[r + 1] === "/") {
      for (r += 2; r < o && a[r] !== `
` && a[r] !== "\r"; ) r += 1;
      continue;
    }
    if (d === "/" && a[r + 1] === "*") {
      for (r += 2; r < o && !(a[r] === "*" && a[r + 1] === "/"); ) r += 1;
      r = Math.min(o, r + 2);
      continue;
    }
    break;
  }
  return r;
}
function Rl(a, i) {
  if (i >= a.length || !mo(a[i])) return null;
  let r = i + 1;
  for (; r < a.length && Lg(a[r]); ) r += 1;
  return { word: a.slice(i, r), end: r };
}
function Xm(a) {
  return a.replace(/<\/(script)/gi, "<\\/$1").replace(/<!--/g, "<\\!--");
}
function a0(a) {
  return a.replace(/<\/(style)/gi, "<\\/$1").replace(/<!--/g, "");
}
function l0(a) {
  return a.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function s0(a) {
  const i = a.length;
  let r = "", o = 0, d = 0, f = 0, h = 0;
  const y = [];
  let p = "none", m = "", k = null, w = null;
  const S = () => p === "none" ? !0 : p === "ident" ? n0.has(m) : p === "punct" ? m !== "++" && m !== "--" : !1;
  for (; o < i; ) {
    const x = a[o];
    if (zg(x)) {
      r += x, o += 1;
      continue;
    }
    if (x === "/" && a[o + 1] === "/") {
      const A = o;
      for (o += 2; o < i && a[o] !== `
` && a[o] !== "\r"; ) o += 1;
      r += a.slice(A, o);
      continue;
    }
    if (x === "/" && a[o + 1] === "*") {
      const A = o;
      for (o += 2; o < i && !(a[o] === "*" && a[o + 1] === "/"); ) o += 1;
      o = Math.min(i, o + 2), r += a.slice(A, o);
      continue;
    }
    if (x === "'" || x === '"') {
      const A = o, B = x;
      for (o += 1; o < i; ) {
        if (a[o] === "\\") {
          o += 2;
          continue;
        }
        if (a[o] === B) {
          o += 1;
          break;
        }
        o += 1;
      }
      r += a.slice(A, o), p = "string", m = B;
      continue;
    }
    if (x === "`") {
      const A = o;
      for (o += 1; o < i; ) {
        if (a[o] === "\\") {
          o += 2;
          continue;
        }
        if (a[o] === "$" && a[o + 1] === "{") {
          o += 2, y.push(d), d += 1;
          break;
        }
        if (a[o] === "`") {
          o += 1;
          break;
        }
        o += 1;
      }
      r += a.slice(A, o), p = "string", m = "`";
      continue;
    }
    if (x === "/" && S()) {
      const A = o;
      o += 1;
      let B = !1;
      for (; o < i; ) {
        const X = a[o];
        if (X === "\\") {
          o += 2;
          continue;
        }
        if (X === `
` || X === "\r") break;
        if (X === "[") {
          B = !0, o += 1;
          continue;
        }
        if (X === "]") {
          B = !1, o += 1;
          continue;
        }
        if (X === "/" && !B) {
          for (o += 1; o < i && mo(a[o]); ) o += 1;
          break;
        }
        o += 1;
      }
      r += a.slice(A, o), p = "string", m = "/";
      continue;
    }
    if (x === "{") {
      d += 1, r += x, o += 1, p = "punct", m = "{";
      continue;
    }
    if (x === "}") {
      if (d = Math.max(0, d - 1), y.length > 0 && y[y.length - 1] === d) {
        y.pop();
        const A = o;
        for (o += 1; o < i; ) {
          if (a[o] === "\\") {
            o += 2;
            continue;
          }
          if (a[o] === "$" && a[o + 1] === "{") {
            o += 2, y.push(d), d += 1;
            break;
          }
          if (a[o] === "`") {
            o += 1;
            break;
          }
          o += 1;
        }
        r += a.slice(A, o), p = "string", m = "`";
        continue;
      }
      r += x, o += 1, p = "close", m = "}";
      continue;
    }
    if (x === "(") {
      f += 1, r += x, o += 1, p = "punct", m = "(";
      continue;
    }
    if (x === ")") {
      f = Math.max(0, f - 1), r += x, o += 1, p = "close", m = ")";
      continue;
    }
    if (x === "[") {
      h += 1, r += x, o += 1, p = "punct", m = "[";
      continue;
    }
    if (x === "]") {
      h = Math.max(0, h - 1), r += x, o += 1, p = "close", m = "]";
      continue;
    }
    if (mo(x)) {
      const A = Rl(a, o);
      if (d === 0 && f === 0 && h === 0 && m !== "." && A.word === "export") {
        const X = ka(a, A.end), v = Rl(a, X);
        if (v && v.word === "default") {
          const b = ka(a, v.end), E = Rl(a, b);
          let T = null;
          if (E && E.word === "async") {
            const U = ka(a, E.end), N = Rl(a, U);
            if (N && N.word === "function") {
              let C = ka(a, N.end);
              a[C] === "*" && (C = ka(a, C + 1));
              const z = Rl(a, C);
              z && (T = z.word);
            }
          } else if (E && E.word === "function") {
            let U = ka(a, E.end);
            a[U] === "*" && (U = ka(a, U + 1));
            const N = Rl(a, U);
            N && (T = N.word);
          } else if (E && E.word === "class") {
            const U = ka(a, E.end), N = Rl(a, U);
            N && (T = N.word);
          }
          if (T) {
            w = T, o = b, p = "none", m = "";
            continue;
          }
          w = "__ekdpDefaultExport", r += "const __ekdpDefaultExport = ", o = b, p = "punct", m = "=";
          continue;
        }
        if (v && (v.word === "function" || v.word === "async" || v.word === "class" || v.word === "const" || v.word === "let" || v.word === "var")) {
          o = X, p = "none", m = "";
          continue;
        }
        if (a[X] === "{") {
          let b = X + 1;
          for (; b < i && a[b] !== "}"; ) b += 1;
          if (b < i) {
            const E = a.slice(X + 1, b);
            for (const U of E.split(",")) {
              const N = U.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n\r]*/g, "").trim();
              if (!N) continue;
              const C = /^([A-Za-z_$][A-Za-z0-9_$]*)(?:\s+as\s+([A-Za-z_$][A-Za-z0-9_$]*))?$/.exec(N);
              if (!C) continue;
              const z = C[1], $ = C[2] ?? z;
              $ === "mount" && (k = z), $ === "default" && (w = z);
            }
            let T = ka(a, b + 1);
            a[T] === ";" && (T += 1), o = T, p = "punct", m = ";";
            continue;
          }
        }
      }
      r += A.word, o = A.end, p = "ident", m = A.word;
      continue;
    }
    if (x >= "0" && x <= "9") {
      const A = o;
      for (o += 1; o < i && (Lg(a[o]) || a[o] === "."); ) o += 1;
      r += a.slice(A, o), p = "number", m = a.slice(A, o);
      continue;
    }
    if (x === "+" && a[o + 1] === "+" || x === "-" && a[o + 1] === "-") {
      const A = a.slice(o, o + 2);
      r += A, o += 2, p = "punct", m = A;
      continue;
    }
    r += x, o += 1, p = "punct", m = x;
  }
  return { code: r, namedMountExpr: k, defaultExpr: w };
}
function i0(a) {
  if (!a?.tokens) return "";
  const i = [];
  for (const [r, o] of Object.entries(a.tokens)) {
    if (!/^--[A-Za-z0-9_-]+$/.test(r)) continue;
    const d = String(o ?? "").replace(/[{};<>]/g, "").trim();
    d && i.push(`${r}:${d};`);
  }
  return i.length > 0 ? `:root{${i.join("")}}` : "";
}
function r0() {
  try {
    if (typeof crypto < "u" && typeof crypto.getRandomValues == "function") {
      const a = new Uint8Array(16);
      return crypto.getRandomValues(a), Array.from(a, (i) => i.toString(16).padStart(2, "0")).join("");
    }
  } catch {
  }
  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}-${Math.random().toString(16).slice(2)}`;
}
function o0(a = "") {
  return `(function(){
  "use strict";
  var HANDSHAKE_NONCE = ${JSON.stringify(a)};
  const redact = (${fd.toString()})();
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
function c0(a, i) {
  const r = typeof a == "string" ? { frameSource: a, ...i } : a, o = r.theme?.scheme === "light" ? "light" : "dark", d = i0(r.theme), f = r.baseStyles?.trim() ? a0(r.baseStyles) : Rg, h = r.title ? `<title>${l0(r.title)}</title>` : "", y = s0(r.frameSource ?? ""), p = [
    ";(() => {",
    "  const __ekdpPick = (candidate) => {",
    '    if (typeof candidate === "function") return candidate;',
    '    if (candidate && typeof candidate.mount === "function") return candidate.mount.bind(candidate);',
    "    return null;",
    "  };",
    "  let __ekdpEntry = null;"
  ];
  y.namedMountExpr && p.push(`  try { __ekdpEntry = __ekdpPick(${y.namedMountExpr}); } catch {}`), p.push(
    '  if (!__ekdpEntry) { try { if (typeof mount !== "undefined") __ekdpEntry = __ekdpPick(mount); } catch {} }'
  ), y.defaultExpr && p.push(
    `  if (!__ekdpEntry) { try { __ekdpEntry = __ekdpPick(${y.defaultExpr}); } catch {} }`
  ), p.push(
    "  if (!__ekdpEntry) { try { __ekdpEntry = __ekdpPick(globalThis.__ekdpMount); } catch {} }",
    '  if (typeof window.__ekdpSandboxReady === "function") { window.__ekdpSandboxReady(__ekdpEntry); }',
    "})();"
  );
  const m = Xm(o0(r.nonce ?? "")), k = Xm(`${y.code}
${p.join(`
`)}`);
  return [
    "<!doctype html>",
    `<html data-color-scheme="${o}" data-ekdp-scheme="${o}">`,
    "<head>",
    '<meta charset="utf-8">',
    `<meta http-equiv="Content-Security-Policy" content="${Xx}">`,
    '<meta name="referrer" content="no-referrer">',
    h,
    "<style>",
    d,
    "html,body,#ekdp-sandbox-root{margin:0;padding:0;width:100%;height:100%;box-sizing:border-box;background:transparent;color:var(--color-text,inherit);font-family:var(--font-ui,system-ui,sans-serif);}",
    "*,*::before,*::after{box-sizing:inherit;}",
    f,
    "</style>",
    "</head>",
    "<body>",
    '<div id="ekdp-sandbox-root"></div>',
    `<script>${m}<\/script>`,
    `<script type="module">${k}<\/script>`,
    "</body>",
    "</html>"
  ].filter(Boolean).join(`
`);
}
function Ug(a, i = "PLUGIN_RPC_ERROR") {
  if (a instanceof me)
    return { code: a.code, status: a.status, message: a.message };
  if (a && typeof a == "object") {
    const r = a;
    return {
      code: typeof r.code == "string" && r.code ? r.code : i,
      status: typeof r.status == "number" ? r.status : 500,
      message: typeof r.message == "string" && r.message ? r.message : String(a),
      stack: typeof r.stack == "string" ? r.stack : void 0
    };
  }
  return {
    code: i,
    status: 500,
    message: String(a ?? i)
  };
}
function u0(a) {
  const i = Ug(a, "PLUGIN_SANDBOX_FAULT"), r = new me(i.status, i.code, i.message);
  return i.stack && (r.stack = i.stack), r;
}
function d0(a) {
  const i = a.document ?? a.container.ownerDocument ?? document, r = a.window ?? i.defaultView ?? (typeof window < "u" ? window : void 0);
  let d = (typeof a.theme == "function" ? a.theme : () => a.theme)();
  const f = i.createElement("iframe");
  f.setAttribute("sandbox", $x), f.referrerPolicy = "no-referrer", f.setAttribute("referrerpolicy", "no-referrer"), f.style.width = "100%", f.style.height = "100%", f.style.border = "0", f.style.display = "block", f.style.background = "transparent", f.setAttribute("data-ekdp-sandbox-plugin", a.plugin.id), f.setAttribute("data-ekdp-sandbox-slot", a.slot), a.title && f.setAttribute("title", a.title);
  const h = r0(), y = c0(a.frameSource, {
    theme: d,
    title: a.title,
    baseStyles: a.baseStyles,
    nonce: h
  }), p = f;
  "srcdoc" in p ? p.srcdoc = y : (p.srcdoc = y, p.setAttribute("srcdoc", y));
  const m = a.createMessageChannel ? a.createMessageChannel() : new MessageChannel(), k = m.port1, w = m.port2;
  let S = !1, x = !1, A = !1, B = !1;
  const X = typeof AbortController == "function" ? new AbortController() : null;
  let v = null, b = null;
  const E = /* @__PURE__ */ new Map(), T = /* @__PURE__ */ new Map(), U = /* @__PURE__ */ new Set(), N = /* @__PURE__ */ new Set(), C = () => {
    v !== null && (clearTimeout(v), v = null);
  }, z = () => {
    b !== null && (clearTimeout(b), b = null), k.onmessage = null;
    try {
      k.close?.();
    } catch {
    }
  };
  let $, F;
  const D = new Promise((P, W) => {
    $ = P, F = W;
  });
  D.catch(() => {
  });
  const Z = (P, W) => {
    if (typeof W == "string" && W) {
      if (U.has(W)) return;
      U.add(W);
    }
    C();
    const J = u0(P);
    A || (A = !0, F(J)), S || a.onFault?.(J);
  }, L = async (P) => {
    if (a.authorizeUserAction) {
      let ke = !1;
      try {
        ke = await a.authorizeUserAction(P) === !0;
      } catch {
        ke = !1;
      }
      if (!ke)
        throw new me(403, "PLUGIN_USER_GESTURE_REQUIRED", "该操作需要用户主动触发或宿主确认");
      return;
    }
    const pe = ((a.document ?? i ?? (typeof document < "u" ? document : null))?.activeElement ?? null) === f, le = (r?.navigator ?? (typeof navigator < "u" ? navigator : null) ?? null)?.userActivation?.isActive === !0;
    if (!pe || !le)
      throw new me(403, "PLUGIN_USER_GESTURE_REQUIRED", "仅可在用户主动点击插件界面时导出文件或复制内容");
  }, _ = async (P, W) => {
    const J = W && typeof W == "object" ? W : {}, pe = a.context, ge = X?.signal;
    if (ge?.aborted)
      throw new me(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
    switch (P) {
      case "core.request": {
        const le = typeof J.action == "string" ? J.action : "";
        if (!le)
          throw new me(400, "PLUGIN_RPC_INVALID", "缺少 action 参数");
        return a.bridge ? a.bridge.call(le, J.params, { signal: ge }) : pe.core.request(le, J.params, { signal: ge });
      }
      case "sessions.open": {
        const le = typeof J.id == "string" ? J.id : "";
        if (!pe.sessions?.open)
          throw new me(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 sessions:read 能力");
        return await pe.sessions.open(le, { signal: ge }), { opened: !0, id: le };
      }
      case "ui.exportTextFile": {
        const le = typeof J.content == "string" ? J.content : null;
        if (le === null)
          throw new me(400, "PLUGIN_RPC_INVALID", "导出内容必须是字符串");
        const ke = typeof TextEncoder == "function" ? new TextEncoder().encode(le).length : le.length;
        if (ke > Px)
          throw new me(413, "PLUGIN_EXPORT_TOO_LARGE", "导出内容超过 4 MiB 上限");
        const Le = typeof J.mimeType == "string" ? J.mimeType.trim() : "";
        let ze = "text/plain";
        if (Le) {
          const Mn = e0(Le);
          if (!Mn)
            throw new me(400, "PLUGIN_EXPORT_MIME_DENIED", `不支持的导出类型：${Le.split(";")[0].trim().toLowerCase()}`);
          ze = Mn;
        }
        const _e = t0(J.filename);
        if (await L({
          action: "exportTextFile",
          pluginId: a.plugin.id,
          iframe: f,
          signal: ge,
          filename: _e,
          mimeType: ze,
          bytes: ke
        }), S || ge?.aborted)
          throw new me(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
        if (a.exportTextFile)
          return await a.exportTextFile({ filename: _e, content: le, mimeType: ze }), { exported: !0, filename: _e, mimeType: ze };
        const it = a.document ?? (typeof document < "u" ? document : null) ?? null, ye = typeof URL == "function" ? URL : null;
        if (!it || typeof Blob > "u" || !ye || typeof ye.createObjectURL != "function")
          throw new me(501, "PLUGIN_EXPORT_UNAVAILABLE", "当前宿主不支持文件导出");
        const Oe = new Blob([le], { type: `${ze};charset=utf-8` }), xe = ye.createObjectURL(Oe), Ue = it.createElement("a");
        Ue.setAttribute("download", _e), Ue.setAttribute("href", xe), Ue.setAttribute("rel", "noopener"), it.body?.append?.(Ue);
        try {
          Ue.click?.();
        } finally {
          try {
            Ue.remove?.();
          } catch {
          }
        }
        const Lt = Math.max(0, a.exportRevokeDelayMs ?? Wx);
        let nt = !1, Qt = null;
        const _t = {
          revoke: () => {
            if (!nt) {
              nt = !0, Qt !== null && (clearTimeout(Qt), Qt = null), N.delete(_t);
              try {
                ye.revokeObjectURL(xe);
              } catch {
              }
            }
          }
        };
        return Qt = setTimeout(() => {
          Qt = null, _t.revoke();
        }, Lt), N.add(_t), Qt.unref?.(), { exported: !0, filename: _e, mimeType: ze };
      }
      case "ui.copyText": {
        const le = typeof J.text == "string" ? J.text : null;
        if (le === null)
          throw new me(400, "PLUGIN_RPC_INVALID", "复制内容必须是字符串");
        if (le.length > Fx)
          throw new me(413, "PLUGIN_COPY_TOO_LARGE", "复制内容超过 2 Mi 字符上限");
        const ke = typeof TextEncoder == "function" ? new TextEncoder().encode(le).length : le.length;
        if (await L({
          action: "copyText",
          pluginId: a.plugin.id,
          iframe: f,
          signal: ge,
          bytes: ke
        }), S || ge?.aborted)
          throw new me(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
        if (a.copyText)
          return await a.copyText(le), { copied: !0 };
        const ze = ((typeof navigator < "u" ? navigator : null) ?? r?.navigator ?? null)?.clipboard;
        if (ze && typeof ze.writeText == "function")
          try {
            return await ze.writeText(le), { copied: !0 };
          } catch {
          }
        const _e = a.document ?? (typeof document < "u" ? document : null) ?? null, it = _e ? _e.execCommand : void 0;
        if (_e && typeof it == "function") {
          const ye = _e.createElement("textarea");
          ye.value = le, ye.setAttribute("readonly", "true");
          try {
            if (_e.body?.append?.(ye), ye.select?.(), it.call(_e, "copy") === !0)
              return { copied: !0 };
          } catch {
          } finally {
            try {
              ye.remove?.();
            } catch {
            }
          }
        }
        throw new me(501, "PLUGIN_CLIPBOARD_UNAVAILABLE", "当前宿主无法写入剪贴板");
      }
      case "storage.get":
        return pe.storage.get(String(J.key ?? ""), { signal: ge });
      case "storage.set":
        return await pe.storage.set(String(J.key ?? ""), J.value, { signal: ge }), { saved: !0 };
      case "storage.delete":
        return await pe.storage.delete(String(J.key ?? ""), { signal: ge }), { deleted: !0 };
      case "storage.list":
        return pe.storage.list(typeof J.prefix == "string" ? J.prefix : "", { signal: ge });
      case "storage.claimLease":
        if (!pe.storage.claimLease)
          throw new me(501, "PLUGIN_STORAGE_UNAVAILABLE", "当前宿主不支持原子租约");
        return pe.storage.claimLease(String(J.key ?? ""), String(J.owner ?? ""), Number(J.ttlMs ?? 0), { signal: ge });
      case "storage.renewLease":
        if (!pe.storage.renewLease)
          throw new me(501, "PLUGIN_STORAGE_UNAVAILABLE", "当前宿主不支持原子租约");
        return pe.storage.renewLease(String(J.key ?? ""), String(J.owner ?? ""), Number(J.ttlMs ?? 0), { signal: ge });
      case "storage.releaseLease":
        if (!pe.storage.releaseLease)
          throw new me(501, "PLUGIN_STORAGE_UNAVAILABLE", "当前宿主不支持原子租约");
        return pe.storage.releaseLease(String(J.key ?? ""), String(J.owner ?? ""), { signal: ge });
      case "storage.compareAndSet":
        if (!pe.storage.compareAndSet)
          throw new me(501, "PLUGIN_STORAGE_UNAVAILABLE", "当前宿主不支持原子条件写入");
        return pe.storage.compareAndSet(
          String(J.key ?? ""),
          J.expectedExists ? J.expected : void 0,
          J.value,
          { signal: ge }
        );
      case "storage.blobs.put":
        if (!pe.storage.blobs)
          throw new me(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 storage:blob 能力");
        return pe.storage.blobs.put({
          name: String(J.name ?? ""),
          contentType: String(J.contentType ?? ""),
          dataBase64: String(J.dataBase64 ?? "")
        }, { signal: ge });
      case "storage.blobs.get":
        if (!pe.storage.blobs)
          throw new me(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 storage:blob 能力");
        return pe.storage.blobs.get(String(J.id ?? ""), { signal: ge });
      case "storage.blobs.delete":
        if (!pe.storage.blobs)
          throw new me(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 storage:blob 能力");
        return pe.storage.blobs.delete(String(J.id ?? ""), { signal: ge });
      case "storage.blobs.list":
        if (!pe.storage.blobs)
          throw new me(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 storage:blob 能力");
        return pe.storage.blobs.list(typeof J.prefix == "string" ? J.prefix : "", { signal: ge });
      case "storage.blobs.importZip":
        if (!pe.storage.blobs)
          throw new me(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 storage:blob 能力");
        return pe.storage.blobs.importZip({
          dataBase64: String(J.dataBase64 ?? ""),
          prefix: typeof J.prefix == "string" ? J.prefix : void 0
        }, { signal: ge });
      case "net.fetch":
        return pe.net.fetch(
          String(J.url ?? ""),
          J.init && typeof J.init == "object" ? J.init : void 0,
          { signal: ge }
        );
      case "net.download":
        if (!pe.net.download)
          throw new me(403, "PLUGIN_CAPABILITY_DENIED", "插件需要网络访问与 storage:blob 能力");
        return pe.net.download(
          String(J.url ?? ""),
          J.init && typeof J.init == "object" ? J.init : void 0,
          { signal: ge }
        );
      case "commands.list":
        if (!pe.commands)
          throw new me(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 commands 能力");
        return pe.commands.list();
      case "commands.invoke":
        if (!pe.commands)
          throw new me(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 commands 能力");
        return pe.commands.invoke(String(J.name ?? ""), J.args);
      case "events.subscribe": {
        const le = typeof J.name == "string" ? J.name : "", ke = typeof J.subId == "string" ? J.subId : "";
        if (!le || !ke)
          throw new me(400, "PLUGIN_RPC_INVALID", "缺少事件订阅参数");
        const Le = E.get(ke);
        Le && (E.delete(ke), Le.dispose());
        const ze = pe.events.on(le, (_e) => {
          if (!S)
            try {
              k.postMessage({ type: "ekdp:event", name: le, subId: ke, payload: _e });
            } catch {
            }
        });
        return E.set(ke, ze), { subscribed: !0, subId: ke };
      }
      case "events.unsubscribe": {
        const le = typeof J.subId == "string" ? J.subId : "", ke = E.get(le);
        return ke && (E.delete(le), ke.dispose()), { unsubscribed: !!ke };
      }
      case "log": {
        const le = J.level === "error" || J.level === "warn" ? J.level : "info";
        return pe.log(le, String(J.message ?? "")), { logged: !0 };
      }
      case "activeSessionId":
        return a.activeSessionId ? a.activeSessionId() : pe.activeSessionId();
      default:
        throw new me(403, "PLUGIN_CAPABILITY_DENIED", `不支持的沙箱 RPC 方法：${P}`);
    }
  }, H = (P) => {
    const W = P?.data;
    if (!(!W || typeof W != "object")) {
      if (W.type === "ekdp:disposed") {
        S && R();
        return;
      }
      if (!S) {
        if (W.type === "ekdp:mounted") {
          C(), A || (A = !0, $());
          return;
        }
        if (W.type === "ekdp:fault") {
          Z(W.error, W.faultId);
          return;
        }
        if (W.type === "ekdp:rpc") {
          const J = typeof W.callId == "string" ? W.callId : "", pe = typeof W.method == "string" ? W.method : "";
          if (!J || X?.signal.aborted) return;
          if (T.has(J)) {
            try {
              k.postMessage({
                type: "ekdp:rpc-result",
                callId: J,
                ok: !1,
                error: {
                  code: "PLUGIN_RPC_DUPLICATE_ID",
                  status: 400,
                  message: "沙箱 RPC callId 重复，且已有同名请求在途"
                }
              });
            } catch {
            }
            return;
          }
          if (T.size >= Zx) {
            try {
              k.postMessage({
                type: "ekdp:rpc-result",
                callId: J,
                ok: !1,
                error: {
                  code: "PLUGIN_SANDBOX_RPC_LIMIT",
                  status: 429,
                  message: "沙箱并发 RPC 请求超出上限"
                }
              });
            } catch {
            }
            return;
          }
          let ge = null;
          const le = new Promise((Le, ze) => {
            ge = ze;
          });
          le.catch(() => {
          });
          const ke = {
            cancel(Le) {
              ge?.(Le);
            }
          };
          T.set(J, ke), Promise.race([
            Promise.resolve().then(() => {
              if (S || X?.signal.aborted)
                throw new me(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
              return _(pe, W.params);
            }),
            le
          ]).then(
            (Le) => {
              if (T.delete(J), !(S || X?.signal.aborted))
                try {
                  k.postMessage({ type: "ekdp:rpc-result", callId: J, ok: !0, value: Le });
                } catch {
                }
            },
            (Le) => {
              if (T.delete(J), S || X?.signal.aborted) return;
              const ze = Ug(Le);
              try {
                k.postMessage({
                  type: "ekdp:rpc-result",
                  callId: J,
                  ok: !1,
                  error: {
                    code: ze.code,
                    status: ze.status,
                    message: ze.message
                  }
                });
              } catch {
              }
            }
          );
        }
      }
    }
  }, q = () => {
    if (S || x) return;
    const P = f.contentWindow;
    if (!P || typeof P.postMessage != "function") return;
    x = !0;
    const W = {
      type: "ekdp:init",
      nonce: h,
      plugin: {
        id: a.plugin.id,
        version: a.plugin.version,
        dataVersion: a.plugin.dataVersion,
        surface: a.plugin.surface ?? "host"
      },
      slot: a.slot,
      entryId: a.entryId ?? "",
      theme: d,
      host: a.context.host,
      granted: [...a.granted],
      activeSessionId: a.activeSessionId ? a.activeSessionId() : a.context.activeSessionId()
    };
    P.postMessage(W, "*", [w]);
  }, I = (P) => {
    if (S || !f.contentWindow || P.source !== f.contentWindow) return;
    const W = P.data;
    if (!(!W || typeof W != "object") && W.nonce === h)
      if (W.type === "ekdp:boot") {
        if (x) {
          Z(new me(403, "PLUGIN_SANDBOX_NAVIGATED", "沙箱页面发生了未授权导航")), Y();
          return;
        }
        q();
      } else W.type === "ekdp:fault" && !x && Z(W.error, W.faultId);
  }, M = () => {
    if (!S) {
      if (!B) {
        B = !0;
        return;
      }
      Z(new me(403, "PLUGIN_SANDBOX_NAVIGATED", "沙箱页面发生了未授权导航")), Y();
    }
  };
  k.onmessage = H, k.start?.(), r?.addEventListener?.("message", I), f.addEventListener?.("load", M), a.container.append(f);
  const se = a.readyTimeoutMs ?? Qx;
  Number.isFinite(se) && se > 0 && (v = setTimeout(() => {
    v = null, !(S || A) && (Z(
      new me(504, "PLUGIN_SANDBOX_TIMEOUT", `沙箱插件在 ${se}ms 内未完成挂载`)
    ), Y());
  }, se), v.unref?.());
  const ue = (P) => {
    if (!S && (d = P, x))
      try {
        k.postMessage({ type: "ekdp:theme", theme: P });
      } catch {
      }
  }, R = () => {
    b !== null && (clearTimeout(b), b = null), z();
    try {
      w.close?.();
    } catch {
    }
    f.remove();
  }, Y = () => {
    if (S) return;
    S = !0, C();
    const P = new me(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
    X?.abort(P), A || (A = !0, F(P));
    for (const J of E.values())
      try {
        J.dispose();
      } catch {
      }
    E.clear();
    for (const J of T.values())
      try {
        J.cancel(P);
      } catch {
      }
    T.clear(), U.clear();
    for (const J of [...N]) J.revoke();
    if (N.clear(), r?.removeEventListener?.("message", I), f.removeEventListener?.("load", M), !x) {
      R();
      return;
    }
    try {
      k.postMessage({ type: "ekdp:dispose" });
    } catch {
    }
    const W = setTimeout(() => {
      b = null, R();
    }, 50);
    W.unref?.(), b = W;
  };
  return {
    iframe: f,
    ready: D,
    updateTheme: ue,
    dispose: Y
  };
}
const Ts = /* @__PURE__ */ new WeakMap(), go = /* @__PURE__ */ new WeakMap();
function f0(a, i) {
  const { entry: r, isCurrent: o, isLive: d, flushReady: f, report: h } = i, { instance: y, pendingMounts: p } = r, m = /* @__PURE__ */ Symbol(`sandbox-initial:${y.id}`);
  y.pendingInitialMounts.add(m);
  function k(x) {
    r.mountFailure || (r.mountFailure = x instanceof Error ? x : new Error(String(x ?? "沙箱插件挂载失败")));
  }
  function w(x) {
    return y.pendingInitialMounts.delete(m) ? (y.readyPending = !1, el(y), o() ? k(x) : h(x, "PLUGIN_SANDBOX_MOUNT_FAILED", "沙箱插件首次挂载失败", !0), !0) : !1;
  }
  const S = (x) => x instanceof me && x.code === "PLUGIN_SANDBOX_DISPOSED";
  go.set(a, {
    readyTimeoutMs: i.readyTimeoutMs,
    authorizeUserAction: i.authorizeUserAction,
    trackSurfaceReady(x) {
      if (o() && !r.cancelled && !r.failed && !y.disposed) {
        const A = x.catch((B) => {
          S(B) || k(B);
        });
        p.add(A), A.finally(() => {
          p.delete(A);
        });
      }
      x.then(
        () => {
          d() && y.pendingInitialMounts.delete(m) && f();
        },
        (A) => {
          !y.disposed && !S(A) && w(A);
        }
      );
    }
  }), Ts.set(a, (x) => {
    w(x) || h(x, "PLUGIN_SANDBOX_FAULT", "沙箱插件运行异常");
  });
}
function no(a, i, r, o, d, f, h, y) {
  let p = !1;
  const m = go.get(a), k = d0({
    container: i,
    frameSource: f,
    plugin: a.plugin,
    slot: r,
    entryId: o,
    granted: h,
    theme: () => a.ui.theme(),
    context: a,
    title: d,
    baseStyles: y.kitStylesText,
    readyTimeoutMs: m?.readyTimeoutMs,
    authorizeUserAction: m?.authorizeUserAction,
    onFault: (S) => {
      y.onFault?.(S), Ts.get(a)?.(S);
    }
  });
  m?.trackSurfaceReady(k.ready);
  const w = a.ui.onThemeChange?.((S) => k.updateTheme(S));
  return {
    dispose() {
      p || (p = !0, w?.dispose(), k.dispose());
    }
  };
}
function p0(a, i) {
  const r = [...i.granted], o = i.title?.trim() || i.id, d = {
    async activate(h) {
      const y = /* @__PURE__ */ new Map();
      let p = null;
      const m = [], k = [];
      let w = h.rightPanel ? "right-panel" : "main-area", S = "main", x = o;
      const A = (T, U) => {
        if (!h.rightPanel)
          throw new me(403, "PLUGIN_CAPABILITY_DENIED", "插件没有挂载右侧面板的能力");
        let N = y.get(T);
        N || (N = h.rightPanel.mount({
          title: U,
          render(C) {
            return no(
              h,
              C,
              "right-panel",
              T,
              U,
              a,
              r,
              i
            );
          }
        }), y.set(T, N)), N.open();
      }, B = (T, U) => {
        if (!h.mainArea)
          throw new me(403, "PLUGIN_CAPABILITY_DENIED", "插件没有挂载主区域的能力");
        p?.dispose(), p = h.mainArea.mount({
          mode: "page",
          render(N) {
            return no(
              h,
              N,
              "main-area",
              T,
              U,
              a,
              r,
              i
            );
          }
        });
      }, X = (T, U, N) => {
        if (T === "main-area" || T === "sidebar-nav") {
          if (h.mainArea) {
            B(U, N);
            return;
          }
          if (h.rightPanel) {
            A(U, N);
            return;
          }
        } else {
          if (h.rightPanel) {
            A(U, N);
            return;
          }
          if (h.mainArea) {
            B(U, N);
            return;
          }
        }
        throw new me(409, "PLUGIN_SURFACE_UNAVAILABLE", "当前宿主未提供可用的沙箱面板容器");
      }, v = i.contributes?.entries ?? [];
      let b = !1;
      for (const T of v) {
        if (!T?.id) continue;
        const U = T.title?.trim() || o;
        T.slot === "sidebar-nav" && r.includes("ui:sidebar-nav") && h.sidebarNav ? (b || (w = "sidebar-nav", S = T.id, x = U), m.push(
          h.sidebarNav.add({
            id: T.id,
            title: U,
            icon: T.icon,
            open: () => X("sidebar-nav", T.id, U)
          })
        ), b = !0) : (T.slot === "entry" || T.slot === "right-panel" || T.slot === "main-area") && r.includes("ui:entry") && h.entry && (b || (w = T.slot, S = T.id, x = U), m.push(
          h.entry.add({
            id: T.id,
            title: U,
            icon: T.icon,
            open: () => X(T.slot, T.id, U)
          })
        ), b = !0);
      }
      if (!b)
        if (r.includes("ui:entry") && h.entry && (h.rightPanel || h.mainArea)) {
          const T = h.rightPanel ? "right-panel" : "main-area";
          w = T, m.push(
            h.entry.add({
              id: "main",
              title: o,
              open: () => X(T, "main", o)
            })
          );
        } else if (r.includes("ui:sidebar-nav") && h.sidebarNav && (h.mainArea || h.rightPanel)) {
          const T = h.mainArea ? "main-area" : "right-panel";
          w = T, m.push(
            h.sidebarNav.add({
              id: "main",
              title: o,
              open: () => X(T, "main", o)
            })
          );
        } else if (r.includes("ui:right-panel") && h.rightPanel) {
          w = "right-panel";
          const T = h.rightPanel.mount({
            title: o,
            render(U) {
              return no(
                h,
                U,
                "right-panel",
                "main",
                o,
                a,
                r,
                i
              );
            }
          });
          y.set("main", T);
        } else r.includes("ui:main-area") && h.mainArea && (w = "main-area", B("main", o));
      if (h.plugin.surface === "popout") {
        const T = y.get(S) ?? y.get("main");
        T ? T.open() : h.rightPanel ? A(S, x) : h.mainArea && B(S, x);
      }
      const E = i.contributes?.commands ?? [];
      if (r.includes("commands") && h.commands && E.length > 0)
        for (const T of E) {
          if (!T?.id) continue;
          const U = T.title?.trim() || x;
          try {
            await h.commands.register(T.id, {
              title: U,
              run: () => (X(w, S, x), { opened: !0, entryId: S })
            }), k.push(T.id);
          } catch (N) {
            h.log("warn", `沙箱插件注册命令 ${T.id} 失败：${N instanceof Error ? N.message : String(N)}`);
          }
        }
      return () => {
        for (const T of k.splice(0, k.length))
          try {
            h.commands?.unregister(T).catch(() => {
            });
          } catch {
          }
        for (const T of m.splice(0, m.length))
          try {
            T.dispose();
          } catch {
          }
        for (const T of y.values())
          try {
            T.dispose();
          } catch {
          }
        if (y.clear(), p) {
          try {
            p.dispose();
          } catch {
          }
          p = null;
        }
      };
    }
  }, f = r.includes("ui:settings") ? {
    renderSettings(h, y) {
      return no(
        h,
        y,
        "settings",
        "settings",
        `${o} 设置`,
        a,
        r,
        i
      );
    }
  } : void 0;
  return f ? { module: d, settingsModule: f } : { module: d };
}
const Bg = '-apple-system, BlinkMacSystemFont, "Segoe UI Variable Text", "Segoe UI", system-ui, "Ubuntu Sans", Ubuntu, "Adwaita Sans", Cantarell, "Noto Sans", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", "Noto Sans CJK SC", "Source Han Sans SC", sans-serif', Ig = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace', h0 = Object.freeze({
  "--color-bg": "#ffffff",
  "--color-bg-secondary": "#f5f5f5",
  "--color-surface": "#ffffff",
  "--color-surface-elevated": "#ffffff",
  "--color-text": "rgba(0, 0, 0, 0.9)",
  "--color-text-secondary": "#626262",
  "--color-text-muted": "#686868",
  "--color-line": "rgba(0, 0, 0, 0.12)",
  "--color-border": "rgba(0, 0, 0, 0.16)",
  "--color-hover": "rgba(0, 0, 0, 0.05)",
  "--color-active": "rgba(0, 0, 0, 0.09)",
  "--blue": "#1783ff",
  "--color-accent": "#1783ff",
  "--color-success": "#27865a",
  "--color-warning": "#b4761f",
  "--color-danger": "#c64b52",
  "--radius-sm": "6px",
  "--radius-md": "8px",
  "--radius-lg": "12px",
  "--shadow-sm": "0 1px 2px rgba(0, 0, 0, 0.06)",
  "--shadow-md": "0 8px 24px rgba(0, 0, 0, 0.12)",
  "--font-ui": Bg,
  "--font-mono": Ig,
  "--text-xs": "11px",
  "--text-sm": "12.5px",
  "--text-md": "14px",
  "--space-1": "4px",
  "--space-2": "8px",
  "--space-3": "12px",
  "--space-4": "16px",
  "--space-5": "20px",
  "--space-6": "24px"
}), m0 = Object.freeze({
  "--color-bg": "#121212",
  "--color-bg-secondary": "#1a1a1a",
  "--color-surface": "#1b1b1b",
  "--color-surface-elevated": "#242424",
  "--color-text": "rgba(255, 255, 255, 0.88)",
  "--color-text-secondary": "#b4b4b4",
  "--color-text-muted": "#8f8f8f",
  "--color-line": "rgba(255, 255, 255, 0.12)",
  "--color-border": "rgba(255, 255, 255, 0.16)",
  "--color-hover": "rgba(255, 255, 255, 0.06)",
  "--color-active": "rgba(255, 255, 255, 0.11)",
  "--blue": "#1a88ff",
  "--color-accent": "#1a88ff",
  "--color-success": "#67ca8c",
  "--color-warning": "#e3b654",
  "--color-danger": "#ff8a8c",
  "--radius-sm": "6px",
  "--radius-md": "8px",
  "--radius-lg": "12px",
  "--shadow-sm": "0 1px 2px rgba(0, 0, 0, 0.28)",
  "--shadow-md": "0 12px 32px rgba(0, 0, 0, 0.45)",
  "--font-ui": Bg,
  "--font-mono": Ig,
  "--text-xs": "11px",
  "--text-sm": "12.5px",
  "--text-md": "14px",
  "--space-1": "4px",
  "--space-2": "8px",
  "--space-3": "12px",
  "--space-4": "16px",
  "--space-5": "20px",
  "--space-6": "24px"
}), g0 = {
  "--color-bg-secondary": ["--panel", "--panel2", "--surface-sunken"],
  "--color-surface": ["--panel", "--surface"],
  "--color-surface-elevated": ["--panel2", "--surface-raised", "--panel"],
  "--color-text-muted": ["--color-text-faint", "--color-text-secondary"],
  "--color-border": ["--color-line", "--line"],
  "--color-accent": ["--blue", "--accent"],
  "--font-mono": ["--mono"]
};
function qg() {
  const a = typeof document > "u" ? null : document.documentElement, i = a?.dataset?.colorScheme ?? a?.dataset?.theme, r = globalThis.matchMedia?.("(prefers-color-scheme: dark)"), o = i === "light" || i !== "dark" && r?.matches === !1 ? "light" : "dark", d = a && typeof getComputedStyle == "function" ? getComputedStyle(a) : null, f = o === "light" ? h0 : m0, h = { ...f }, y = (p) => d?.getPropertyValue(p)?.trim() ?? "";
  for (const p of Object.keys(f)) {
    const m = y(String(p));
    if (m) {
      h[p] = m;
      continue;
    }
    const k = g0[p];
    if (k)
      for (const w of k) {
        const S = y(w);
        if (S) {
          h[p] = S;
          break;
        }
      }
  }
  return { scheme: o, tokens: h };
}
const ed = {
  sidebar: "ui:sidebar",
  settings: "ui:settings",
  thinking: "ui:thinking",
  message: "ui:message",
  floating: "ui:floating",
  "settings-slot": "ui:settings-slot",
  "composer-toolbar": "ui:composer-toolbar",
  "provider-form": "ui:provider-form",
  "account-menu": "ui:floating"
};
function y0(a) {
  return Object.keys(ed).filter((i) => a.includes(ed[i]));
}
function b0(a, i, r, o) {
  return function(f, h, y) {
    const p = f;
    if (!i.includes(ed[p]))
      throw new me(403, "PLUGIN_CAPABILITY_DENIED", `插件没有装饰 ${p} 的能力`);
    const m = (k) => o(k, `装饰 ${p} 失败`);
    return a.register(
      p,
      (k, w) => {
        try {
          return h(k, w);
        } catch (S) {
          throw m(S), S;
        }
      },
      r,
      m,
      y?.includeEnhanced === !0
    );
  };
}
function v0(a) {
  const i = a ?? (typeof document < "u" ? document : null);
  if (!i || !i.body) return null;
  const r = i.querySelector?.("#ekdp-floating-layer"), o = r ?? i.createElement("div");
  return r || (o.id = "ekdp-floating-layer", o.className = "ekdp-floating-layer", o.setAttribute?.("data-ekdp-floating-layer", "true"), o.setAttribute?.("data-ekdp-managed", "true")), o.style.position = "fixed", o.style.inset = "0", o.style.pointerEvents = "none", o.style.zIndex = "9000", r || i.body.append(o), o;
}
function k0(a) {
  const i = a.theme ?? qg, r = () => a.document ?? (typeof document < "u" ? document : null), o = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set();
  let h = 9500, y = 0;
  const p = /* @__PURE__ */ new Set();
  let m, k = "";
  function w(b, E) {
    m || (k = JSON.stringify(i()), m = ho(r(), () => {
      const N = i(), C = JSON.stringify(N);
      if (C !== k) {
        k = C;
        for (const z of [...p])
          if (p.has(z))
            try {
              z({ scheme: N.scheme, tokens: { ...N.tokens } });
            } catch {
            }
      }
    }));
    const T = (N) => E(N);
    p.add(T);
    const U = { dispose() {
      !p.delete(T) || p.size || (m?.dispose(), m = void 0);
    } };
    return b.add(U), U;
  }
  function S(b) {
    !b || o.has(b) || o.set(b, Mg(b, { cssText: a.kitStylesText, theme: i }));
  }
  function x(b) {
    const E = b;
    !E || (E.children?.length ?? E.childNodes?.length ?? 0) !== 0 || (E.remove?.(), d.delete(E), y === 0 && (h = 9500));
  }
  function A() {
    const b = a.slots?.floating;
    let E;
    return typeof b == "function" ? E = b() ?? null : b && typeof b == "object" ? E = b : b === void 0 ? E = v0(r()) : E = null, E ? (S(E.ownerDocument ?? r()), d.add(E), E) : null;
  }
  function B(b, E) {
    if (!E) return !1;
    const T = E.ownerDocument ?? r();
    if (T && (E === T.body || E === T.documentElement)) return !1;
    if (b.has(E)) return !0;
    for (const U of b) {
      if (typeof U.contains == "function" && U.contains(E)) return !0;
      let N = E.parentElement;
      for (; N; ) {
        if (N === U) return !0;
        N = N.parentElement;
      }
    }
    return !1;
  }
  function X(b, E, T, U, N) {
    if (N.target) {
      if (!B(T, N.target))
        throw new me(
          403,
          "PLUGIN_CAPABILITY_DENIED",
          "插件只能将弹窗或抽屉挂载到自身受管容器内，禁止直接写入宿主或 document.body"
        );
      return S(N.target.ownerDocument ?? r()), N.target.append(U), {
        container: N.target,
        dispose() {
          U.remove?.();
        }
      };
    }
    if (!E.includes("ui:floating"))
      throw new me(
        403,
        "PLUGIN_CAPABILITY_DENIED",
        `插件没有 ui:floating 能力，无法在宿主浮层创建 ${N.kind}`
      );
    const C = A();
    if (!C || !C.ownerDocument)
      throw new me(409, "PLUGIN_FLOATING_UNAVAILABLE", "当前宿主没有可用的浮层容器");
    const z = C.ownerDocument.createElement("div");
    z.className = "ekdp-slot ekdp-slot-floating ekdp-kit-overlay-host", z.dataset.ekdpPlugin = b, z.dataset.ekdpOverlayKind = N.kind, z.style.pointerEvents = "auto", z.style.position = "fixed", z.style.inset = "0";
    const $ = h;
    h += 1, y += 1, z.style.zIndex = String($), U.style.zIndex = String($), z.append(U), C.append(z);
    let F = !1;
    return {
      container: z,
      dispose() {
        F || (F = !0, y = Math.max(0, y - 1), U.remove?.(), z.remove?.(), x(C));
      }
    };
  }
  function v(b) {
    if (f.size !== 0)
      for (const E of [...f])
        (!b || E.slot === b) && E.sync();
  }
  return {
    theme: i,
    subscribeTheme: w,
    resolveDoc: r,
    mountPluginOverlay: X,
    mountHost: {
      options: a,
      dynamicSlotMounts: f,
      resolveDoc: r,
      ensureDocumentKitStyles: S,
      acquireFloatingLayer: A,
      cleanupFloatingLayerIfEmpty: x
    },
    syncSlots: v,
    disposeSlots() {
      for (const b of [...f]) b.dispose();
      f.clear();
    },
    disposeLayersAndStyles() {
      for (const b of [...d]) x(b);
      d.clear();
      for (const b of o.values()) b.dispose();
      o.clear();
    }
  };
}
function x0(a) {
  return !!(a && (typeof a == "object" || typeof a == "function") && typeof a.then == "function");
}
function S0(a) {
  let i, r;
  const o = new Promise((d, f) => {
    i = d, r = f;
  });
  return o.catch(() => {
  }), a.pendingMounts.add(o), {
    settle() {
      a.pendingMounts.delete(o) && i();
    },
    fail(d) {
      a.pendingMounts.delete(o) && r(d);
    }
  };
}
function w0(a) {
  const { instance: i, activationTimeoutMs: r, currentActivation: o, isLive: d, flushPendingReady: f, reportFailure: h } = a, { id: y, pendingInitialMounts: p } = i;
  function m(w) {
    const S = Symbol(w), x = o();
    let A = x !== null;
    const B = () => A || p.has(S);
    return {
      isPending: B,
      begin() {
        A && o() === x && p.add(S);
      },
      stop() {
        A = !1;
      },
      settle() {
        A = !1, p.delete(S) && f();
      },
      fail() {
        const X = B();
        return A = !1, p.delete(S), X && (i.readyPending = !1, el(i)), X;
      }
    };
  }
  function k(w, S, x, A, B, X) {
    const v = o(), b = `挂载 ${w} 失败`;
    let E = !1, T = null, U;
    const N = () => {
      if (!T) return;
      const D = T;
      T = null, D();
    }, C = () => {
      E || (E = !0, N(), U?.settle());
    };
    A.add(C);
    const z = () => !E && !i.disposed;
    function $(D) {
      z() ? (A.add(D), X?.settle()) : Ri(D), U?.settle();
    }
    function F(D) {
      if (!z()) {
        D.then(
          (M) => Ri(M),
          () => {
          }
        );
        return;
      }
      const Z = !v && X?.isPending();
      let L = !1, _ = !1, H = null;
      Z && D.then(
        (M) => {
          _ || !z() ? L || (L = !0, Ri(M)) : H = { value: M };
        },
        () => {
        }
      );
      const q = Z ? pd(
        r,
        D,
        `插件 ${y} 首次挂载 ${w} 超过 ${r}ms 未完成`,
        (M) => {
          E ? M() : T = M;
        }
      ) : D;
      v && (U = S0(v)), q.then(
        (M) => {
          if (T = null, H = null, L) {
            U?.settle();
            return;
          }
          L = !0, $(M);
        },
        (M) => {
          if (T = null, M?.code === "PLUGIN_ACTIVATION_TIMEOUT" && (_ = !0, H && !L && (L = !0, Ri(H.value), H = null)), !z()) {
            U?.settle();
            return;
          }
          const se = Ml(M, "PLUGIN_MOUNT_FAILED", b), ue = X?.fail() ?? !1, R = v && o() === v;
          R && (v.mountFailure ??= se, U?.fail(se)), C(), B(), !R && (d() ? h(se, b, ue) : typeof console < "u" && console.warn(`[plugin:${y}] stale async mount rejection ignored`, w, M));
        }
      ).catch(() => {
      });
    }
    try {
      const D = x(S);
      x0(D) ? F(Promise.resolve(D)) : $(D);
    } catch (D) {
      if (N(), !z()) return;
      const Z = Ml(D, "PLUGIN_MOUNT_FAILED", b), L = X?.fail() ?? !1;
      throw C(), B(), v && o() === v ? (v.mountFailure ??= Z, v.deferredErrors.push({ rawError: D, error: Z, code: "PLUGIN_MOUNT_FAILED", message: b })) : d() && (h(Z, b, L), D && typeof D == "object" && Wu(D, L)), D;
    }
  }
  return { runMountRender: k, trackInitialMount: m, isLive: d };
}
const j0 = /* @__PURE__ */ new Set([
  "account",
  "agent-permissions",
  "agent-subagent",
  "lab",
  "plugins",
  "general",
  "cache"
]);
function N0(a, i, r, o, d, f) {
  const { options: h, dynamicSlotMounts: y, resolveDoc: p, ensureDocumentKitStyles: m } = d, { acquireFloatingLayer: k, cleanupFloatingLayerIfEmpty: w } = d, { runMountRender: S, trackInitialMount: x, isLive: A } = f;
  function B(C, z, $) {
    let F, D;
    function Z() {
      D?.(), D = void 0;
    }
    return {
      render: (_) => {
        Z(), $ && ($.begin(), m(_.ownerDocument ?? p())), r.add(_);
        const H = new Es();
        let q = !1;
        const I = () => {
          q || (q = !0, D === I && (D = void 0), r.delete(_), H.dispose());
        };
        return D = I, S(C, _, z(), H, () => {
          I(), F?.dispose();
        }, $), I;
      },
      releaseCurrent: Z,
      attach(_) {
        F = _;
      }
    };
  }
  function X(C, z, $) {
    const F = B(C, () => z.render), D = $({ ...z, render: F.render });
    return F.attach(D), i.add(() => {
      F.releaseCurrent(), D.dispose();
    }), D;
  }
  const v = (C, z) => {
    if (!A()) return { dispose() {
    } };
    if (!o.includes("settings-slot"))
      throw new me(403, "PLUGIN_CAPABILITY_DENIED", "插件没有挂载 settings-slot 的能力");
    if (!j0.has(C))
      throw new me(400, "PLUGIN_SETTINGS_SLOT_INVALID", `不支持的设置分区 ${String(C)}`);
    if (h.settingsSlotHost) {
      const q = `settings-slot:${C}`, I = x(q), M = B(q, () => z, I), se = h.settingsSlotHost.mount(a, C, M.render), ue = {
        dispose() {
          I.stop(), M.releaseCurrent(), se.dispose(), I.settle();
        }
      };
      return M.attach(ue), i.add(ue), ue;
    }
    const $ = h.slots?.["settings-slot"], F = p();
    let D = null, Z = null, L = !1;
    if (typeof $ == "function") {
      if (D = $() ?? null, !D)
        return { dispose: () => {
        } };
    } else if ($ && typeof $ == "object")
      D = $;
    else if ($ === void 0 && F) {
      const q = h.slots?.settings?.() ?? null, I = ex(F, C, q);
      I && (D = I.container, Z = I.anchor ?? null, L = I.fallback);
    }
    if (!D)
      return { dispose: () => {
      } };
    const _ = D.ownerDocument ?? F;
    if (!_)
      return { dispose: () => {
      } };
    m(_);
    const H = _.createElement("div");
    return H.className = L ? "ekdp-slot ekdp-slot-settings-slot ekdp-slot-settings-fallback" : "ekdp-slot ekdp-slot-settings-slot", H.dataset.ekdpPlugin = a, H.dataset.ekdpSettingsSlot = C, H.dataset.ekdpSlotFallback = String(L), Z && typeof Z.after == "function" ? Z.after(H) : D.append(H), T(`settings-slot:${C}`, H, z);
  };
  function b(C) {
    const z = h.slots?.[C];
    if (typeof z == "function")
      return z() ?? null;
    if (z && typeof z == "object")
      return z;
    if (z !== void 0)
      return null;
    const $ = p();
    return $ ? C === "composer-toolbar" ? Jk($) : C === "provider-form" ? Wk($) : $.querySelector?.(".user-menu") ?? null : null;
  }
  function E(C, z) {
    const $ = x(`dynamic-slot:${C}`);
    let F = null, D = null, Z = null, L = !1;
    const _ = () => {
      D && r.delete(D), Z?.dispose(), Z = null, D?.remove(), D = null, F = null;
    }, H = () => {
      L || (L = !0, $.stop(), y.delete(I), _(), $.settle());
    }, q = () => {
      if (L) return;
      const M = b(C);
      if (!M) {
        _();
        return;
      }
      const se = D ? typeof D.isConnected == "boolean" ? D.isConnected : !0 : !1;
      if (D && se && F === M)
        return;
      $.begin(), _(), m(M.ownerDocument ?? p());
      const ue = M.ownerDocument.createElement("div");
      ue.className = `ekdp-slot ekdp-slot-${C}`, ue.dataset.ekdpPlugin = a, M.append(ue), r.add(ue);
      const R = new Es();
      D = ue, F = M, Z = R, S(C, ue, z, R, H, $);
    }, I = { slot: C, sync: q, dispose: H };
    return y.add(I), i.add(H), q(), { dispose: H };
  }
  function T(C, z, $, F) {
    r.add(z);
    const D = new Es(), Z = () => {
      r.delete(z), D.dispose(), z.remove(), F && w(F);
    };
    return i.add(Z), S(C, z, $, D, Z), { dispose: Z };
  }
  const U = (C, z, $) => {
    if (!A()) return { dispose() {
    } };
    if (C === "settings-slot") return v($?.section ?? "general", z);
    if (!o.includes(C))
      throw new me(403, "PLUGIN_CAPABILITY_DENIED", `插件没有挂载 ${C} 的能力`);
    if (C === "composer-toolbar" || C === "provider-form" || C === "account-menu")
      return E(C, z);
    let F = null;
    if (C === "floating" ? F = k() : F = h.slots[C]?.() ?? null, !F)
      return { dispose: () => {
      } };
    const D = F.ownerDocument.createElement("div");
    return D.className = `ekdp-slot ekdp-slot-${C}`, D.dataset.ekdpPlugin = a, C === "floating" && (D.style.pointerEvents = "auto"), F.append(D), T(C, D, z, C === "floating" ? F : void 0);
  };
  function N(C) {
    return {
      mainArea: C.includes("ui:main-area") && h.mainAreaHost ? {
        mount(z) {
          return A() ? X("main-area", z, ($) => h.mainAreaHost.mount(a, $)) : { dispose() {
          }, setWidth() {
          }, width: () => 0 };
        }
      } : void 0,
      rightPanel: C.includes("ui:right-panel") && h.rightPanelHost ? {
        mount(z) {
          return A() ? X("right-panel", z, ($) => h.rightPanelHost.mount(a, $)) : { dispose() {
          }, open() {
          }, close() {
          }, open_: !1 };
        }
      } : void 0
    };
  }
  return { mount: U, mountSettingsSlot: v, panels: N };
}
const A0 = [
  "schedule:manage",
  "sessions:send",
  "handoff",
  "attachments",
  "planner:run",
  "ui:main-area",
  "ui:right-panel",
  "ui:sidebar",
  "ui:settings",
  "ui:floating",
  "ui:settings-slot",
  "ui:composer-toolbar",
  "ui:provider-form"
], E0 = [
  "ui:main-area",
  "ui:sidebar-nav",
  "ui:right-panel",
  "ui:sidebar",
  "ui:settings",
  "ui:entry",
  "ui:floating",
  "ui:settings-slot",
  "ui:composer-toolbar",
  "ui:provider-form",
  "schedule:manage"
];
function Hg(a, i, r) {
  const o = {};
  return r.windowHost.openHud && (o.openHud = async function() {
    await i.call("ui.hud"), await r.windowHost.openHud(a);
  }, o.closeHud = async function() {
    await i.call("ui.hud"), await r.windowHost.closeHud?.(a);
  }), r.windowHost.setAlwaysOnTop && (o.setAlwaysOnTop = async function(f) {
    return await i.call("ui.hud"), await r.windowHost.setAlwaysOnTop(!!f);
  }), r.windowHost.getAlwaysOnTop && (o.getAlwaysOnTop = async function() {
    return await i.call("ui.hud"), await r.windowHost.getAlwaysOnTop();
  }), r.windowHost.resizeHud && (o.resizeHud = async function(f, h) {
    return await i.call("ui.hud"), r.windowHost.resizeHud(f, h);
  }), o;
}
function T0(a, i, r, o) {
  return {
    async pickDirectory(d) {
      if (!A0.some((h) => i.includes(h)))
        throw new me(403, "PLUGIN_CAPABILITY_DENIED", "插件没有打开目录选择器的能力");
      if (!o.pickDirectory)
        throw new me(409, "PLUGIN_DIRECTORY_PICKER_UNAVAILABLE", "当前宿主没有目录选择器");
      const f = await o.pickDirectory(d);
      return typeof f == "string" && f.trim() ? f.trim() : null;
    },
    openSettings: async (d) => {
      if (!E0.some((f) => i.includes(f)))
        throw new me(403, "PLUGIN_CAPABILITY_DENIED", "插件没有打开设置的能力");
      if (!o.openSettings)
        throw new me(409, "PLUGIN_SETTINGS_UNAVAILABLE", "当前宿主无法直接打开设置页");
      await o.openSettings(typeof d == "string" ? d : "");
    },
    ...i.includes("ui:hud") && o.windowHost ? Hg(a, r, o) : {}
  };
}
function _0(a, i, r, o, d) {
  return {
    window: (i.includes("ui:right-panel") || i.includes("ui:hud")) && o.windowHost ? {
      async popout() {
        await r.call("ui.popout"), await o.windowHost.popout(a);
      },
      close: () => o.windowHost.close(),
      ...i.includes("ui:hud") ? Hg(a, r, o) : {}
    } : void 0,
    layout: i.includes("ui:layout") && o.layoutHost ? {
      acquireSidebarCollapse() {
        const f = o.layoutHost.acquireSidebarCollapse(a);
        return d.add(f), f;
      }
    } : void 0
  };
}
const C0 = /* @__PURE__ */ new Set(["runtime.info", "log", "events.poll"]), D0 = /* @__PURE__ */ new Set([
  "notify.channel.status",
  "notify.channel.save",
  "notify.channel.delete",
  "notify.channel.send"
]);
function Mt(a, i, r) {
  if (!a.includes(i))
    throw new me(403, "PLUGIN_CAPABILITY_DENIED", `插件没有 ${i} 能力，已拒绝 ${r}`);
}
function Gg(a, i) {
  if (C0.has(a)) return !0;
  if (a.startsWith("net."))
    return a === "net.download" ? i.some((o) => o.startsWith("net:")) && i.includes("storage:blob") : a === "net.fetch" ? i.some((o) => o.startsWith("net:")) : !1;
  if (a.startsWith("storage.blob.")) return i.includes("storage:blob");
  if (a.startsWith("storage.")) return i.includes("storage");
  if (a.startsWith("credentials.")) return i.some((o) => o.startsWith("credentials:"));
  if (D0.has(a))
    return i.includes("credentials:notifier-channels");
  const r = R0[a];
  return r !== void 0 && i.includes(r);
}
const R0 = {
  "cache.summary": "metrics:read",
  "cache.sessions": "metrics:read",
  "cache.history": "metrics:read",
  "cache.turns": "metrics:read",
  "quota.balances": "metrics:read",
  "cache.retention": "metrics:read",
  "cache.receipts": "metrics:read",
  "sessions.list": "sessions:read",
  "sessions.view": "sessions:read",
  "sessions.diff": "sessions:read",
  "sessions.open": "sessions:read",
  "sessions.watch": "sessions:read",
  "sessions.unwatch": "sessions:read",
  "sessions.send": "sessions:send",
  "sessions.create": "sessions:send",
  "config.get": "config:read",
  "config.save": "config:write",
  "ui.popout": "ui:right-panel",
  // API v2. The privilege check is in Go; the runtime only needs to know which
  // grant admits the call so a plugin fails locally instead of on the wire.
  "sessions.approve": "sessions:approve",
  "sessions.abort": "sessions:abort",
  "sessions.history": "sessions:history",
  "attachments.stage": "attachments",
  "attachments.release": "attachments",
  "attachments.send": "attachments",
  "browser.open": "browser:view",
  "browser.navigate": "browser:view",
  "browser.back": "browser:view",
  "browser.forward": "browser:view",
  "browser.reload": "browser:view",
  "browser.openExternal": "browser:view",
  "browser.bounds": "browser:view",
  "browser.visible": "browser:view",
  "browser.extract": "browser:view",
  "browser.adapter": "browser:view",
  "browser.close": "browser:view",
  "planner.threads": "planner:run",
  "planner.models": "planner:run",
  "planner.create": "planner:run",
  "planner.get": "planner:run",
  "planner.configure": "planner:run",
  "planner.rename": "planner:run",
  "planner.send": "planner:run",
  "planner.retry": "planner:run",
  "planner.stop": "planner:run",
  "planner.approve": "planner:run",
  "planner.delete": "planner:run",
  "handoff.preview": "handoff",
  "handoff.commit": "handoff",
  "models.list": "models:read",
  "commands.register": "commands",
  "commands.unregister": "commands",
  "commands.list": "commands",
  "commands.invoke": "commands",
  "schedule.status": "schedule:manage",
  "schedule.list": "schedule:manage",
  "schedule.save": "schedule:manage",
  "schedule.delete": "schedule:manage",
  "schedule.toggle": "schedule:manage",
  "schedule.runNow": "schedule:manage",
  "schedule.runs": "schedule:manage",
  "schedule.markRead": "schedule:manage",
  "schedule.markAllRead": "schedule:manage",
  "schedule.prefs": "schedule:manage",
  "schedule.checkGit": "schedule:manage",
  "schedule.archiveRun": "schedule:manage",
  // Stage 2 core actions (aligned with internal/plugins/capability.go).
  "sessions.prompts": "sessions:read",
  "sessions.wait": "sessions:read",
  "sessions.continue": "sessions:send",
  "tools.list": "sessions:read",
  "mcp.servers": "sessions:read",
  "mcp.test": "mcp:probe",
  "tasks.list": "sessions:read",
  "tasks.watch": "sessions:read",
  "tasks.unwatch": "sessions:read",
  "tasks.stop": "sessions:abort",
  "recovery.get": "metrics:read",
  "recovery.check": "recovery:manage",
  "recovery.watch": "recovery:manage",
  "recovery.unwatch": "recovery:manage",
  "accounts.list": "accounts:read",
  "accounts.refreshQuotas": "accounts:read",
  "accounts.switchPreflight": "accounts:manage",
  "accounts.switch": "accounts:manage",
  "accounts.cancelPending": "accounts:manage",
  // Stage 3A core actions (aligned with internal/plugins/capability.go).
  "agents.pool.get": "config:read",
  "agents.pool.set": "config:agent:write",
  "agents.rules.get": "config:read",
  "agents.rules.set": "config:agent:write",
  "accounts.saveCurrent": "accounts:manage",
  "accounts.beginAdd": "accounts:manage",
  "accounts.completeAdd": "accounts:manage",
  "accounts.rename": "accounts:manage",
  "accounts.delete": "accounts:manage",
  "automation.get": "metrics:read",
  "automation.set": "automation:manage",
  "keepalive.session.get": "metrics:read",
  "keepalive.session.set": "automation:manage",
  "keepalive.list": "metrics:read",
  "sessions.compact": "automation:manage",
  "providers.modelSuggestion": "models:read",
  "providers.updateModel": "models:write",
  "providers.updateModels": "models:write",
  // Stage 4 core actions (aligned with internal/plugins/capability.go).
  "ui.hud": "ui:hud",
  "workspace.worktrees": "workspace:read",
  "workspace.conflicts": "workspace:read"
};
function M0(a) {
  const { token: i, granted: r, request: o, afterAuthorization: d } = a;
  async function f(h, y, p) {
    if (!Gg(h, r))
      throw new me(403, "PLUGIN_CAPABILITY_DENIED", `插件没有执行 ${h} 的能力`);
    const m = p?.signal;
    if (m?.aborted)
      throw new me(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
    const k = async (S, x) => (await o(
      `/plugin-runtime/${encodeURIComponent(h)}`,
      { token: i, params: S ?? {} },
      x === m ? p : { signal: x }
    ))?.value, w = d ? await d(h, y, m, k) : await k(y, m);
    if (m?.aborted)
      throw new me(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
    return w;
  }
  return {
    call: f,
    async fetch(h, y, p) {
      if (!r.some((m) => m.startsWith("net:")))
        throw new me(403, "PLUGIN_CAPABILITY_DENIED", "插件没有网络访问能力");
      return f("net.fetch", { url: h, ...y }, p);
    },
    async download(h, y, p) {
      if (!r.some((m) => m.startsWith("net:")) || !r.includes("storage:blob"))
        throw new me(403, "PLUGIN_CAPABILITY_DENIED", "插件需要网络访问与 storage:blob 能力");
      return f("net.download", { url: h, ...y }, p);
    }
  };
}
function O0(a, i, r, o, d, f) {
  const h = i.includes("browser:view"), y = d.instanceId ?? globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  if (h)
    return {
      async open(p, m) {
        Mt(i, "browser:view", "browser.open");
        const k = d.browserHost;
        if (!k) throw new me(409, "PLUGIN_BROWSER_UNAVAILABLE", "当前宿主没有网页视图");
        if (!/^[A-Za-z0-9_-]{1,64}$/.test(p))
          throw new me(400, "PLUGIN_BROWSER_VIEW", "viewId 只允许字母、数字、下划线和连字符");
        const w = await o.call("browser.open", { viewId: p, url: m, instanceId: y });
        let S;
        try {
          S = await k.open(a, w.viewId, w.url);
        } catch (b) {
          throw await o.call("browser.close", { viewId: w.viewId, instanceId: y }).catch(() => {
          }), b;
        }
        let x = !1, A = w.url;
        const B = /* @__PURE__ */ new Set(), X = k.onNavigate?.(a, w.viewId, (b) => {
          if (!(x || typeof b != "string" || !b)) {
            A = b;
            for (const E of [...B])
              try {
                E(b);
              } catch (T) {
                f(T);
              }
          }
        }), v = () => {
          x || (x = !0, B.clear(), X?.(), (S ? S() : k.close(a, w.viewId)).catch(() => {
          }));
        };
        return r.add(v), {
          id: w.viewId,
          get url() {
            return A;
          },
          async navigate(b) {
            const E = await o.call("browser.navigate", { viewId: w.viewId, url: b, instanceId: y });
            await k.navigate(a, w.viewId, E.url), A = E.url;
          },
          async back() {
            return await o.call("browser.back", { viewId: w.viewId, instanceId: y }), k.history(a, w.viewId, "back");
          },
          async forward() {
            return await o.call("browser.forward", { viewId: w.viewId, instanceId: y }), k.history(a, w.viewId, "forward");
          },
          async reload() {
            await o.call("browser.reload", { viewId: w.viewId, instanceId: y }), await k.history(a, w.viewId, "reload");
          },
          async openExternal() {
            await o.call("browser.openExternal", { viewId: w.viewId, instanceId: y }), await k.external(a, w.viewId);
          },
          async setBounds(b) {
            const E = b.visible && b.width > 0 && b.height > 0;
            await o.call("browser.bounds", { viewId: w.viewId, ...b, instanceId: y, visible: E }), await k.bounds(a, w.viewId, { ...b, visible: E });
          },
          async show(b) {
            const E = b.width > 0 && b.height > 0;
            await o.call("browser.visible", { viewId: w.viewId, ...b, instanceId: y, visible: E }), await k.bounds(a, w.viewId, { ...b, visible: E });
          },
          async hide() {
            await o.call("browser.visible", { viewId: w.viewId, visible: !1, instanceId: y }), await k.bounds(a, w.viewId, { x: 0, y: 0, width: 0, height: 0, visible: !1 });
          },
          async extract() {
            return await o.call("browser.extract", { viewId: w.viewId, instanceId: y }), k.extract(a, w.viewId);
          },
          /**
           * Runs a site adapter against this view. The plugin supplies the
           * function body and its arguments; the core authorizes the view and
           * the host executes it in the page, returning a bounded JSON value.
           */
          async adapter(b, E) {
            if (Mt(i, "browser:view", "browser.adapter"), typeof b != "string" || !b.trim())
              throw new me(400, "PLUGIN_ADAPTER_REQUIRED", "站点适配器缺少函数体");
            const T = await o.call("browser.adapter", {
              viewId: w.viewId,
              instanceId: y,
              adapter: { source: b, args: E ?? null }
            });
            return k.adapter(a, w.viewId, T.adapter);
          },
          onNavigate(b) {
            if (x) return { dispose() {
            } };
            B.add(b);
            const E = () => {
              B.delete(b);
            };
            return r.add(E), { dispose: E };
          },
          async close() {
            await o.call("browser.close", { viewId: w.viewId, instanceId: y }), v();
          }
        };
      }
    };
}
function L0(a) {
  let i = "";
  for (let r = 0; r < a.length; r += 32768)
    i += String.fromCharCode(...a.subarray(r, r + 32768));
  return btoa(i);
}
function z0(a) {
  const i = {
    async pick() {
      const r = document.createElement("input");
      r.type = "file", r.multiple = !0;
      try {
        const o = new Promise((f) => {
          r.addEventListener("change", () => f(Array.from(r.files ?? [])), { once: !0 }), r.addEventListener("cancel", () => f([]), { once: !0 });
        });
        r.click();
        const d = await o;
        return d.length ? await i.stage(d) : { files: [], batch: "" };
      } finally {
        r.remove();
      }
    },
    /**
     * Stages files the user dropped. A renderer only holds the File object,
     * so the bytes go to the core, which writes them under its own staging
     * root and returns the paths `send` accepts. The batch is removed with
     * the send; a caller that stages and never sends leaves it to the TTL
     * sweep.
     */
    async stage(r) {
      const o = Array.from(r ?? []);
      if (!o.length) throw new me(400, "PLUGIN_ATTACHMENT_EMPTY", "没有选择附件");
      const d = [];
      for (const f of o) {
        if (!(f instanceof Blob)) throw new me(400, "PLUGIN_ATTACHMENT_INVALID", "只能暂存拖入的文件");
        d.push({ name: f.name, data: await L0(new Uint8Array(await f.arrayBuffer())) });
      }
      return a.call("attachments.stage", { files: d });
    },
    release(r) {
      return a.call("attachments.release", { batch: r });
    },
    /**
     * The whole drop interaction a plugin's own surface needs: refuse the
     * browser default so the web view does not open the file, read the
     * dropped File objects and stage them. Called from a `drop` listener; a
     * drop with no files is refused locally instead of staging nothing.
     */
    async stageFromDrop(r) {
      if (r.preventDefault(), !r.dataTransfer?.files?.length)
        throw new me(400, "PLUGIN_ATTACHMENT_EMPTY", "没有可暂存的拖入文件");
      return i.stage(r.dataTransfer.files);
    },
    async send(r) {
      return a.call("attachments.send", r);
    }
  };
  return i;
}
function U0(a, i) {
  return {
    fetch: (r, o, d) => a.fetch(r, o, d),
    ...Gg("net.download", i) ? {
      download: (r, o, d) => a.download(r, o, d)
    } : {}
  };
}
function Zm(a) {
  return typeof a == "string" ? JSON.parse(a) : a;
}
function B0(a, i) {
  const r = i.includes("storage:blob") ? {
    put(o, d) {
      return a.call("storage.blob.put", o, d);
    },
    get(o, d) {
      return a.call("storage.blob.get", { id: o }, d);
    },
    delete(o, d) {
      return a.call("storage.blob.delete", { id: o }, d);
    },
    list(o = "", d) {
      return a.call("storage.blob.list", { prefix: o }, d);
    },
    importZip(o, d) {
      return a.call("storage.blob.importZip", o, d);
    }
  } : void 0;
  return {
    async get(o, d) {
      const f = await a.call("storage.get", { key: o }, d);
      if (f.found)
        return Zm(f.value);
    },
    async set(o, d, f) {
      await a.call("storage.set", { key: o, value: d }, f);
    },
    async delete(o, d) {
      await a.call("storage.delete", { key: o }, d);
    },
    async list(o = "", d) {
      return (await a.call("storage.list", { prefix: o }, d)).keys;
    },
    async claimLease(o, d, f, h) {
      return a.call("storage.lease", { op: "claim", key: o, owner: d, ttlMs: f }, h);
    },
    async renewLease(o, d, f, h) {
      return a.call("storage.lease", { op: "renew", key: o, owner: d, ttlMs: f }, h);
    },
    async releaseLease(o, d, f) {
      return a.call("storage.lease", { op: "release", key: o, owner: d }, f);
    },
    async compareAndSet(o, d, f, h) {
      const y = d === void 0 ? { key: o, expectedExists: !1, value: f } : { key: o, expectedExists: !0, expected: d, value: f }, p = await a.call("storage.cas", y, h);
      if (!p.found) return { swapped: !!p.swapped, found: !1 };
      const m = Zm(p.current);
      return { swapped: !!p.swapped, found: !0, current: m };
    },
    ...r ? { blobs: r } : {}
  };
}
function Qm(a, i) {
  const r = { id: a };
  return Array.isArray(i?.agentIds) && i.agentIds.length > 0 && (r.agentIds = i.agentIds), r;
}
function Pm(a) {
  return typeof a?.agentId == "string" && a.agentId.trim() ? a.agentId.trim() : void 0;
}
function Uu(a, i, r) {
  return r ? { id: a, taskId: i, agentId: r } : { id: a, taskId: i };
}
function Fm(a, i, r) {
  return `${a}\0${r ?? "main"}\0${i}`;
}
function I0(a, i, r) {
  if (!i.includes("sessions:read") && !i.includes("sessions:abort")) return;
  const o = /* @__PURE__ */ new Map();
  let d = !1;
  function f(h, y, p, m = 1) {
    const k = Uu(h, y, p);
    for (let w = 0; w < m; w += 1)
      a.call("tasks.unwatch", k).catch(() => {
      });
  }
  return i.includes("sessions:read") && r.add(() => {
    d = !0;
    for (const h of o.values()) f(h.sessionId, h.taskId, h.agentId, h.count);
    o.clear();
  }), {
    list(h) {
      return Mt(i, "sessions:read", "tasks.list"), a.call("tasks.list", h);
    },
    async watch(h, y, p) {
      Mt(i, "sessions:read", "tasks.watch");
      const m = Pm(p), k = Uu(h, y, m);
      typeof p?.sinceOffset == "number" && Number.isFinite(p.sinceOffset) && (k.sinceOffset = p.sinceOffset), typeof p?.tailBytes == "number" && Number.isFinite(p.tailBytes) && (k.tailBytes = p.tailBytes);
      const w = await a.call("tasks.watch", k), S = Fm(h, y, m);
      if (d)
        f(h, y, m);
      else {
        const x = o.get(S);
        x ? x.count += 1 : o.set(S, { sessionId: h, taskId: y, agentId: m, count: 1 });
      }
      return w;
    },
    async unwatch(h, y, p) {
      Mt(i, "sessions:read", "tasks.unwatch");
      const m = Pm(p), k = Uu(h, y, m), w = await a.call("tasks.unwatch", k), S = Fm(h, y, m), x = o.get(S);
      return x && (x.count <= 1 ? o.delete(S) : x.count -= 1), w;
    },
    stop(h) {
      return Mt(i, "sessions:abort", "tasks.stop"), a.call("tasks.stop", h);
    }
  };
}
function q0(a, i, r, o) {
  const d = i.includes("sessions:approve") || i.includes("sessions:abort") || i.includes("sessions:history") || i.includes("sessions:read") || i.includes("sessions:send") ? {
    approve(y) {
      return Mt(i, "sessions:approve", "sessions.approve"), a.call("sessions.approve", y);
    },
    abort(y) {
      return Mt(i, "sessions:abort", "sessions.abort"), a.call("sessions.abort", { id: y });
    },
    async open(y, p) {
      if (Mt(i, "sessions:read", "sessions.open"), p?.signal?.aborted)
        throw new me(409, "PLUGIN_ABORTED", "操作已取消");
      const m = await a.call("sessions.open", { id: y }, p);
      if (p?.signal?.aborted)
        throw new me(409, "PLUGIN_ABORTED", "操作已取消");
      if (!o.openSession) throw new me(409, "PLUGIN_SESSION_UNAVAILABLE", "当前宿主不能打开官方会话");
      await o.openSession(m.id, p);
    },
    activeId() {
      return Mt(i, "sessions:read", "sessions.activeId"), o.activeSession?.() || "";
    },
    async history(y) {
      Mt(i, "sessions:history", "sessions.history");
      const p = await a.call("sessions.history", {
        id: y.id,
        beforeOrdinal: y.beforeOrdinal ?? 0,
        pageSize: y.pageSize ?? 50,
        agentId: y.agentId ?? "main"
      });
      return { ...p, messages: p?.messages ?? [], approvals: p?.approvals ?? [] };
    },
    /**
     * Holds one reference to the session's event stream. The core subscribes
     * to the official stream for the first holder only, so two panes on one
     * session cost one subscription and closing one does not silence the
     * other. Every watch needs exactly one unwatch.
     */
    watch(y, p) {
      return Mt(i, "sessions:read", "sessions.watch"), a.call("sessions.watch", Qm(y, p));
    },
    unwatch(y, p) {
      return Mt(i, "sessions:read", "sessions.unwatch"), a.call("sessions.unwatch", Qm(y, p));
    },
    prompts(y) {
      return Mt(i, "sessions:read", "sessions.prompts"), a.call("sessions.prompts", y);
    },
    wait(y) {
      return Mt(i, "sessions:read", "sessions.wait"), a.call("sessions.wait", y);
    },
    continue(y) {
      return Mt(i, "sessions:send", "sessions.continue"), a.call("sessions.continue", y);
    }
  } : void 0, f = i.includes("sessions:read") ? {
    list(y) {
      return Mt(i, "sessions:read", "tools.list"), a.call("tools.list", y ?? {});
    }
  } : void 0, h = i.includes("sessions:read") || i.includes("mcp:probe") ? {
    servers(y) {
      return Mt(i, "sessions:read", "mcp.servers"), a.call("mcp.servers", y ?? {});
    },
    test(y) {
      return Mt(i, "mcp:probe", "mcp.test"), a.call("mcp.test", y);
    }
  } : void 0;
  return { sessions: d, tools: f, mcp: h, tasks: I0(a, i, r) };
}
function H0(a, i) {
  return {
    async threads() {
      return (await a.call("planner.threads"))?.items ?? [];
    },
    async models() {
      return (await a.call("planner.models"))?.items ?? [];
    },
    async create(r) {
      return await a.call("planner.create", r);
    },
    async get(r) {
      return a.call("planner.get", { id: r });
    },
    async configure(r, o) {
      return a.call("planner.configure", { id: r, ...o });
    },
    async rename(r, o) {
      return a.call("planner.rename", { id: r, title: o });
    },
    async send(r, o, d) {
      const f = d ?? (i?.() || void 0);
      return a.call("planner.send", { id: r, text: o, sourceSessionId: f });
    },
    async retry(r, o) {
      return a.call("planner.retry", { id: r, revision: o });
    },
    async stop(r) {
      return a.call("planner.stop", { id: r });
    },
    async approve(r, o, d) {
      return a.call("planner.approve", { id: r, approvalId: o, allow: d });
    },
    async remove(r) {
      return a.call("planner.delete", { id: r });
    }
  };
}
function G0(a, i, r) {
  const o = i.includes("planner:run") ? H0(a, r.activeSession) : void 0, d = i.includes("handoff") ? {
    async preview(f) {
      return a.call("handoff.preview", f);
    },
    async commit(f) {
      return a.call("handoff.commit", f);
    }
  } : void 0;
  return { planner: o, handoff: d };
}
function V0(a, i, r) {
  if (typeof a != "object" || a === null || Array.isArray(a)) return a;
  const o = { ...a };
  return i != null && !("_seq" in o) && (o._seq = i, o.seq == null && (o.seq = i)), r && !("_bootId" in o) && (o._bootId = r), o;
}
function Y0(a, i) {
  return i === "cache" || i === "automation" || i === "activity" ? a.includes("metrics:read") : i === "keepalive" ? a.includes("automation:manage") : i === "schedule" ? a.includes("schedule:manage") : i === "recovery" ? a.includes("recovery:manage") || a.includes("metrics:read") : i === "accounts" ? a.includes("accounts:read") : i.startsWith("session:") ? a.includes("sessions:read") : i.startsWith("planner:") ? a.includes("planner:run") : !1;
}
function K0(a, i, r) {
  const o = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Set();
  let f = !1, h = !1, y, p = !1;
  function m() {
    p || f || (p = !0, queueMicrotask(() => {
      p = !1, b();
    }));
  }
  function k(N) {
    return !f && o.get(N.id) === N && N.subscriptions.size > 0;
  }
  function w(N) {
    return [...new Set([...N.subscriptions].map((C) => C.scope))];
  }
  function S(N) {
    if (d.delete(N))
      for (const C of N.members) C.job === N && (C.job = void 0);
  }
  function x(N) {
    N && (S(N), N.controller.abort());
  }
  function A(N, C) {
    k(N) && (N.failures++, N.retryAt = Date.now() + (N.failures > 3 ? 15e3 : 1e3), N.failures === 1 && a(N.id, C, "PLUGIN_EVENT_POLL_FAILED", "事件轮询失败", N.origin));
  }
  function B(N, C, z, $, F) {
    for (const D of [...N.subscriptions]) {
      if (D.scope !== C || !k(N) || !N.subscriptions.has(D)) continue;
      const Z = (L) => {
        !k(N) || !N.subscriptions.has(D) || (D.dispose(), a(N.id, L, "PLUGIN_EVENT_FAILED", `处理 ${C} 事件失败`, N.origin));
      };
      try {
        const L = D.listener(V0(structuredClone(z), $, F));
        L && typeof L.then == "function" && Promise.resolve(L).catch(Z);
      } catch (L) {
        Z(L);
      }
    }
  }
  function X(N, C, z) {
    for (const $ of C)
      $.startsWith("planner:") && N.bridge.call("planner.get", { id: $.slice(8) }).then((F) => {
        k(N) && B(N, $, F, void 0, z);
      }).catch((F) => {
        k(N) && a(N.id, F, "PLUGIN_EVENT_RESET_FAILED", `恢复 ${$} 状态失败`, N.origin);
      });
  }
  async function v(N, C) {
    const { leader: z, members: $, controller: F } = N, D = $.slice(1), Z = $.map((M) => w(M)), L = C.length > 32;
    if (L) {
      const M = (z.scopeOffset ?? 0) % C.length;
      z.scopeOffset = M + 32 >= C.length ? 0 : M + 32, C = C.slice(M, M + 32), Z[0] = C;
    }
    const _ = Math.min(...$.flatMap((M, se) => Z[se].map((ue) => M.cursor.get(ue) ?? 0))), H = Date.now(), q = L ? 1e3 : 1e4, I = setTimeout(() => {
      d.has(N) && (A(z, new me(503, "PLUGIN_EVENTS_UNAVAILABLE", "事件通道暂不可用")), x(N), m());
    }, q + 1e3);
    F.signal.addEventListener("abort", () => clearTimeout(I), { once: !0 }), I?.unref?.();
    try {
      const M = await z.bridge.call("events.poll", {
        after: _,
        scopes: C,
        waitMs: q,
        ...D.length ? { peerTokens: D.map((P) => P.token) } : {}
      }, { signal: F.signal });
      if (!d.has(N)) return;
      D.length && (!Array.isArray(M.peerScopes) || M.peerScopes.length !== D.length) && (h = !0), (M.reset || M.bootId && $.some((P) => P.bootId && P.bootId !== M.bootId)) && r();
      for (const P of new Set(M.events.map((W) => W.scope))) i(P);
      const se = D.length > 0 && M.events.length > 0 && M.events.every((P) => P.scope === "activity"), ue = Date.now(), R = se ? 250 : ue - H < 50 ? M.events.length ? 20 : 50 : 0, Y = ue + R;
      for (const [P, W] of $.entries()) {
        if (!k(W)) continue;
        const J = P ? M.peerScopes?.[P - 1] : C;
        if (P && h) continue;
        if (!Array.isArray(J) || P && !Z[P].every((le) => J.includes(le))) {
          A(W, new me(403, "PLUGIN_CAPABILITY_DENIED", "插件没有事件订阅权限"));
          continue;
        }
        const pe = Z[P].filter((le) => J.includes(le)), ge = W.bootId;
        if (M.bootId && (W.bootId = M.bootId), W.failures = 0, W.retryAt = Y, M.bootId && ge && ge !== M.bootId) {
          W.cursor.clear(), W.retryAt = 0, X(W, pe, M.bootId);
          continue;
        }
        for (const le of M.events)
          pe.includes(le.scope) && (_ < (W.cursor.get(le.scope) ?? 0) && le.sequence <= W.cursor.get(le.scope) || B(W, le.scope, le.value, le.sequence, M.bootId));
        if (Number.isFinite(M.next)) for (const le of pe) W.cursor.set(le, M.next);
        M.reset && X(W, pe);
      }
    } catch (M) {
      d.has(N) && A(z, M);
    } finally {
      I !== void 0 && clearTimeout(I), S(N), m();
    }
  }
  function b() {
    if (y !== void 0 && clearTimeout(y), y = void 0, f) return;
    const N = Date.now(), C = [...o.values()].filter((L) => k(L) && !L.job), z = C.filter((L) => L.retryAt <= N).map((L) => ({ group: L, wanted: w(L) })), $ = (L, _) => !_.some((H) => H.startsWith("planner:")) && _.every(L.allowsScope), F = (L) => z.filter((_) => $(L, _.wanted)).length, D = z.map((L) => ({ ...L, coverage: F(L.group) }));
    D.sort((L, _) => _.coverage - L.coverage || _.wanted.length - L.wanted.length);
    for (const { group: L, wanted: _ } of D) {
      if (L.job) continue;
      const H = new Set(_), q = [L];
      if (!h && _.length <= 32 && $(L, _)) {
        for (const M of z)
          if (!(M.group.job || M.group === L || !$(L, M.wanted)) && !(H.size + M.wanted.filter((se) => !H.has(se)).length > 32)) {
            q.push(M.group);
            for (const se of M.wanted) H.add(se);
            if (q.length === 33) break;
          }
      }
      const I = { leader: L, members: q, controller: new AbortController() };
      for (const M of q) M.job = I;
      d.add(I), v(I, [...H]);
    }
    const Z = Math.min(...C.filter((L) => !L.job).map((L) => L.retryAt));
    Number.isFinite(Z) && (y = setTimeout(b, Math.max(0, Z - Date.now())), y.unref?.());
  }
  function E(N) {
    const C = o.get(N);
    C && (o.delete(N), C.job?.leader === C && x(C.job), m());
  }
  function T(N, C, z, $, F, D, Z, L) {
    let _ = o.get(N);
    (!_ || _.origin !== Z) && (E(N), _ = { id: N, token: C, bridge: z, origin: Z, allowsScope: L, subscriptions: /* @__PURE__ */ new Set(), cursor: /* @__PURE__ */ new Map(), failures: 0, retryAt: 0 }, o.set(N, _));
    const H = _, q = () => {
      D.remove(q), !(!H.subscriptions.delete(I) || o.get(N) !== H) && (H.subscriptions.size === 0 ? E(N) : w(H).includes($) || (H.cursor.delete($), H.job?.leader === H && x(H.job), m()));
    }, I = { scope: $, listener: F, dispose: q }, M = !w(H).includes($);
    if (H.subscriptions.add(I), M && H.job && x(H.job), H.failures || (H.retryAt = 0), !h && !H.job) {
      const se = w(H);
      for (const ue of d) {
        if (ue.members.length >= 33) continue;
        const R = w(ue.leader);
        if (!R.some((Y) => Y.startsWith("planner:")) && !se.some((Y) => Y.startsWith("planner:")) && (se.every(ue.leader.allowsScope) || R.every(H.allowsScope))) {
          x(ue);
          break;
        }
      }
    }
    return m(), D.add(q), { dispose: q };
  }
  function U(N, C, z, $, F, D, Z) {
    const L = (_) => Y0(D, _);
    return {
      on(_, H) {
        if (!Z()) return { dispose() {
        } };
        if (!L(_))
          throw new me(403, "PLUGIN_CAPABILITY_DENIED", `插件没有订阅 ${_} 事件的能力`);
        return T(N, C, z, _, H, $, F, L);
      }
    };
  }
  return {
    subscribe: T,
    forPlugin: U,
    release: E,
    stop() {
      f = !0, y !== void 0 && clearTimeout(y);
      for (const N of d) x(N);
      o.clear();
    },
    get loopCount() {
      return d.size + [...o.values()].filter((N) => !N.job && k(N)).length;
    }
  };
}
const $0 = /* @__PURE__ */ new Set([
  "sessions.list",
  "sessions.view",
  "sessions.history",
  "sessions.prompts",
  "models.list",
  "recovery.get",
  "tools.list",
  "mcp.servers",
  "cache.summary",
  "cache.sessions",
  "cache.history",
  "cache.turns",
  "quota.balances",
  "cache.retention",
  "tasks.list",
  "agents.pool.get",
  "agents.rules.get",
  "accounts.list",
  "automation.get",
  "keepalive.session.get",
  "keepalive.list",
  "config.get",
  "workspace.worktrees",
  "workspace.conflicts",
  "schedule.status",
  "schedule.list"
]), Bu = {
  activity: ["sessions", "tasks", "workspace"],
  cache: ["cache", "quota"],
  recovery: ["recovery", "automation"],
  automation: ["automation", "keepalive", "recovery"],
  config: ["config", "agents", "models", "tools", "mcp"],
  accounts: ["accounts", "cache", "quota", "keepalive", "recovery"],
  schedule: ["schedule"]
}, X0 = {
  sessions: ["sessions.send", "sessions.create", "sessions.continue", "sessions.abort", "sessions.approve", "sessions.compact", "attachments.send", "handoff.commit", "tasks.stop"],
  recovery: ["recovery.check", "recovery.watch", "recovery.unwatch"],
  automation: ["automation.set", "keepalive.session.set"],
  config: ["config.save", "agents.pool.set", "agents.rules.set", "providers.updateModel", "providers.updateModels"],
  accounts: ["accounts.refreshQuotas", "accounts.switch", "accounts.cancelPending", "accounts.saveCurrent", "accounts.beginAdd", "accounts.completeAdd", "accounts.rename", "accounts.delete"],
  schedule: ["schedule.save", "schedule.delete", "schedule.toggle", "schedule.runNow", "schedule.markRead", "schedule.markAllRead", "schedule.archiveRun", "schedule.prefs"]
}, Z0 = new Map(Object.entries(X0).flatMap(([a, i]) => i.map((r) => [r, a]))), Q0 = {
  "sessions.compact": ["keepalive", "cache"],
  "accounts.switch": ["cache", "keepalive", "recovery"]
}, Iu = 1500, P0 = /* @__PURE__ */ new Set([
  "sessions.history",
  "models.list",
  "accounts.list",
  "workspace.worktrees",
  "workspace.conflicts",
  "schedule.status",
  "schedule.list"
]);
function Vg() {
  return new me(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
}
function F0(a, i) {
  return i ? new Promise((r, o) => {
    const d = () => o(Vg());
    i.addEventListener("abort", d, { once: !0 }), i.aborted && d(), a.then(r, o).finally(() => i.removeEventListener("abort", d));
  }) : a;
}
function J0() {
  const a = /* @__PURE__ */ new Map();
  function i(o) {
    const d = o === "sessions" || o.startsWith("session:") ? Bu.activity : o === "keepalive" ? Bu.automation : Bu[o];
    if (Array.isArray(d))
      for (const [f, h] of a) d.includes(h.family) && a.delete(f);
  }
  return {
    invalidate: i,
    clear: () => a.clear(),
    forPlugin(o) {
      const d = {}, f = /* @__PURE__ */ new Map();
      return async (h, y, p, m) => {
        const k = Z0.get(h);
        if (k) {
          const b = Q0[h], E = () => {
            if (i(k), b)
              for (const T of b) i(T);
          };
          E();
          try {
            return await m(y, p);
          } finally {
            E();
          }
        }
        if (!$0.has(h)) return m(y, p);
        if (!o()) throw new me(409, "PLUGIN_DISABLED", "插件未启用");
        let w, S;
        try {
          S = JSON.parse(JSON.stringify(y ?? {})), w = JSON.stringify(S, (b, E) => {
            if (!E || typeof E != "object" || Array.isArray(E)) return E;
            const T = E;
            return Object.fromEntries(Object.keys(T).sort().map((U) => [U, T[U]]));
          });
        } catch {
          return m(y, p);
        }
        const x = Date.now(), A = `${h}:${w}`;
        let B = a.get(A);
        B && B.expireAt <= x && (a.delete(A), B = void 0);
        const X = P0.has(h);
        if (X && B && B.owner !== d && (f.get(h) ?? 0) <= x) {
          const b = await m(y, p);
          if (!o()) throw new me(409, "PLUGIN_DISABLED", "插件未启用");
          return f.set(h, Date.now() + Iu), structuredClone(b);
        }
        if (!B) {
          for (const [T, U] of a) U.expireAt <= x && a.delete(T);
          const b = new AbortController(), E = m(S, b.signal).then((T) => (X && !b.signal.aborted && f.set(h, Date.now() + Iu), T));
          B = r(h, A, d, b, E);
        }
        const v = B;
        v.waiters++;
        try {
          const b = await F0(v.pending, p);
          if (p?.aborted) throw Vg();
          if (!o()) throw new me(409, "PLUGIN_DISABLED", "插件未启用");
          return structuredClone(b);
        } catch (b) {
          if (v.owner !== d && !p?.aborted && o()) return structuredClone(await m(y, p));
          throw b;
        } finally {
          --v.waiters === 0 && v.expireAt === 1 / 0 && (a.get(A) === v && a.delete(A), v.controller.abort());
        }
      };
    }
  };
  function r(o, d, f, h, y) {
    const p = {
      family: o.slice(0, o.indexOf(".")),
      owner: f,
      controller: h,
      pending: y,
      expireAt: 1 / 0,
      waiters: 0
    };
    return p.pending = y.then((m) => (p.expireAt = Date.now() + Iu, m), (m) => {
      throw a.get(d) === p && a.delete(d), m;
    }), a.size >= 128 && a.delete(a.keys().next().value), a.set(d, p), p;
  }
}
const uo = "data-ekdp-thinking-root", Bi = "[data-ekdp-thinking]", td = "data-ekdp-thinking-source", Yg = {
  thinking: {
    selector: ".think",
    state(a) {
      const i = W0(a);
      if (a.matches(Bi))
        return { open: i && a.hasAttribute("open"), streaming: a.hasAttribute("data-streaming") };
      const r = a.querySelector(".think-body"), o = i && !!(r && r.classList.contains("open")), d = a.classList.contains("streaming") || a.getAttribute("data-streaming") === "true";
      return { open: o, streaming: d };
    }
  },
  message: {
    selector: ".u-turn, .a-msg",
    state() {
      return { open: !0, streaming: !1 };
    },
    role(a) {
      if (a.classList.contains("a-msg")) return "assistant";
      if (a.classList.contains("u-turn")) return "user";
    }
  }
};
function _s(a, i) {
  return typeof a.classList?.contains == "function" ? a.classList.contains(i) : typeof a.className == "string" ? a.className.split(/\s+/).includes(i) : !1;
}
function ao(a, i) {
  return typeof a.hasAttribute == "function" && a.hasAttribute(i) || typeof a.getAttribute == "function" && a.getAttribute(i) != null ? !0 : a[i] === !0;
}
function yo(a) {
  if (a.parentElement) return a.parentElement;
  const i = a.parentNode;
  return i && i.nodeType === 11 && i.host && typeof i.host == "object" ? i.host : null;
}
function W0(a) {
  if (ao(a, "hidden") || ao(a, "inert")) return !1;
  let i = yo(a);
  for (; i; ) {
    if (ao(i, "hidden") || ao(i, "inert") || typeof i.tagName == "string" && i.tagName.toUpperCase() === "DETAILS" && !(typeof i.hasAttribute == "function" ? i.hasAttribute("open") : typeof i.getAttribute == "function" && i.getAttribute("open") != null) || (_s(i, "ar-body") || _s(i, "tf-body")) && !_s(i, "open"))
      return !1;
    i = yo(i);
  }
  return !0;
}
function eS(a) {
  if (typeof a.hasAttribute == "function") {
    if (a.hasAttribute("data-ekdp-owned")) return !0;
  } else if (typeof a.getAttribute == "function" && a.getAttribute("data-ekdp-owned") != null)
    return !0;
  return _s(a, "ekdp-kct-translated") || _s(a, "ekdp-kct-bar") || _s(a, "think-time");
}
function Jm(a) {
  const i = a.querySelector(`[${td}]`)?.getAttribute(td);
  if (i != null) return i;
  const r = [], o = (d) => {
    if (!d || typeof d != "object") return;
    const f = d;
    if (d !== a && eS(f)) return;
    const h = f.childNodes;
    if (h && h.length) {
      for (let y = 0; y < h.length; y += 1) o(h[y]);
      return;
    }
    if (typeof f.nodeValue == "string") {
      r.push(f.nodeValue);
      return;
    }
    typeof f.textContent == "string" && r.push(f.textContent);
  };
  return o(a), r.join("");
}
class Kg {
  registrations = /* @__PURE__ */ new Set();
  observer = null;
  doc = null;
  thinkingRoots = /* @__PURE__ */ new Set();
  scheduled = !1;
  options;
  schedule;
  constructor(i = {}) {
    this.options = i, this.schedule = i.schedule ?? ((r) => {
      typeof queueMicrotask == "function" ? queueMicrotask(r) : setTimeout(r, 0);
    });
  }
  /** Compatibility check: without these nodes the host DOM is not the one the
   * adapters were written against, so nothing is decorated and the caller can
   * report an incompatible host instead of decorating the wrong elements. */
  static hostSupported(i) {
    return !!i.querySelector(".chat, .chat-main, main");
  }
  register(i, r, o, d, f = !1) {
    const h = { target: i, decorator: r, onError: d, includeEnhanced: i === "thinking" && f, blocks: /* @__PURE__ */ new Map() };
    this.registrations.add(h), this.ensureObserving(), this.sweep();
    let y = !1;
    const p = () => {
      if (!y) {
        y = !0, this.registrations.delete(h);
        for (const m of [...h.blocks.keys()]) this.releaseBlock(h, m);
        this.registrations.size === 0 ? this.stop() : h.includeEnhanced && this.syncThinkingRoots();
      }
    };
    return o.add(p), { dispose: p };
  }
  /** Dispatches one batch. Exposed so a host that already re-renders on its own
   * schedule can trigger decoration without waiting for the microtask. */
  sweep() {
    if (this.registrations.size === 0) return;
    const i = this.doc;
    if (i) {
      this.syncThinkingRoots();
      for (const r of this.registrations) {
        const o = Yg[r.target];
        let d = [];
        try {
          if (d = Array.from(i.querySelectorAll(o.selector)), r.includeEnhanced)
            for (const h of this.thinkingRoots) d.push(...h.querySelectorAll(Bi));
        } catch (h) {
          r.onError?.(h);
          continue;
        }
        const f = new Set(d);
        for (const h of [...r.blocks.keys()])
          (!f.has(h) || !h.isConnected) && this.releaseBlock(r, h);
        for (const h of d) {
          const y = r.blocks.get(h);
          if (!y) {
            this.decorate(r, h, o);
            continue;
          }
          const p = o.state(h), m = Jm(h);
          if (!y.onUpdate || p.open === y.info.open && p.streaming === y.info.streaming && m === y.text) {
            y.text = m, y.info = {
              ...y.info,
              open: p.open,
              streaming: p.streaming,
              revision: y.revision
            };
            continue;
          }
          const k = {
            ...y.info,
            open: p.open,
            streaming: p.streaming,
            revision: y.revision
          };
          y.info = k, y.text = m;
          try {
            y.onUpdate(k);
          } catch (w) {
            r.onError?.(w);
          }
        }
      }
    }
  }
  decorate(i, r, o) {
    const d = o.state(r), f = {
      key: sS(r),
      role: o.role?.(r),
      slot: i.target,
      open: d.open,
      streaming: d.streaming,
      revision: 0
    };
    let h;
    try {
      h = i.decorator(r, f);
    } catch (m) {
      i.onError?.(m);
      return;
    }
    const y = h && typeof h == "object" && typeof h.update == "function" ? h.update?.bind(h) : void 0, p = tS(h);
    i.blocks.set(r, { info: f, revision: 0, release: p, onUpdate: y, text: Jm(r) });
  }
  releaseBlock(i, r) {
    const o = i.blocks.get(r);
    if (o) {
      i.blocks.delete(r);
      try {
        o.release();
      } catch (d) {
        i.onError?.(d);
      }
    }
  }
  ensureObserving() {
    if (this.observer || this.registrations.size === 0) return;
    const i = this.options.document ?? (typeof document > "u" ? null : document);
    if (!i) return;
    this.doc = i;
    const o = (this.options.createObserver ?? ((d) => {
      const f = globalThis.MutationObserver;
      return typeof f != "function" ? null : new f((h) => d(h));
    }))((d) => this.handleMutations(d));
    o && (this.observer = o, this.observe(i.body));
  }
  observe(i) {
    this.observer?.observe(i, {
      childList: !0,
      subtree: !0,
      characterData: !0,
      attributes: !0,
      attributeFilter: ["class", "open", "hidden", "inert", "data-streaming", uo, "data-ekdp-thinking", td]
    });
  }
  syncThinkingRoots() {
    const i = this.doc;
    if (!i) return;
    const r = /* @__PURE__ */ new Set();
    if (Array.from(this.registrations).some((o) => o.includeEnhanced))
      for (const o of Array.from(i.querySelectorAll(`[${uo}]`)))
        o.shadowRoot && r.add(o.shadowRoot);
    Array.from(this.thinkingRoots).some((o) => !r.has(o)) && (this.observer?.disconnect(), this.observe(i.body), this.thinkingRoots.clear());
    for (const o of r)
      this.thinkingRoots.has(o) || this.observe(o);
    this.thinkingRoots = r;
  }
  /**
   * Mutations are translated into block-level dirty marks, and one coalesced
   * sweep follows. Two rules keep the shared observer honest:
   *
   * - mutations inside a node the decorator added (`data-ekdp-owned`) are the
   *   plugin's own rendering, not host content. Counting them would let a plugin
   *   that re-renders on update feed itself.
   * - a removed block releases its closure immediately instead of waiting for
   *   the plugin to stop.
   */
  handleMutations(i) {
    if (this.registrations.size === 0) return;
    let r = !1;
    const o = Array.from(this.registrations).some((d) => d.includeEnhanced);
    for (const d of i) {
      const f = d.target, h = Ss(f);
      if (!(!h || $g(h)) && !(!h.matches?.(".think") && qu(h, ".think-time") && !nS(d, o))) {
        if (o && (d.attributeName === uo || d.attributeName === "data-ekdp-thinking") && (r = !0), d.type === "childList") {
          if (aS(d)) continue;
          if (!r) {
            const p = d.addedNodes;
            for (let m = 0; p && m < p.length; m += 1) {
              const k = p[m], w = Ss(k);
              if (w) {
                if (o && nd(w)) {
                  r = !0;
                  break;
                }
                for (const S of this.registrations) {
                  const x = Wm(S);
                  if (qu(w, x) || w.querySelector?.(x)) {
                    r = !0;
                    break;
                  }
                }
                if (r) break;
              }
            }
          }
          const y = d.removedNodes;
          if (y)
            for (let p = 0; p < y.length; p += 1) {
              const m = y[p];
              m && (this.releaseInside(m) || o && nd(Ss(m))) && (r = !0);
            }
        }
        for (const y of this.registrations) {
          const p = qu(h, Wm(y));
          if (p) {
            const m = y.blocks.get(p);
            m && (m.revision += 1, m.info = { ...m.info, revision: m.revision }), r = !0;
          }
          if (d.type === "attributes")
            for (const [m, k] of y.blocks)
              m === p || m === h || lS(h, m) && (k.revision += 1, k.info = { ...k.info, revision: k.revision }, r = !0);
        }
      }
    }
    r && this.requestSweep();
  }
  /** Releases every decorated block inside a removed subtree. */
  releaseInside(i) {
    let r = !1;
    const o = Ss(i);
    for (const d of this.registrations)
      for (const f of [...d.blocks.keys()])
        (f === o || o && o.contains(f) || !f.isConnected) && (this.releaseBlock(d, f), r = !0);
    return r;
  }
  requestSweep() {
    this.scheduled || (this.scheduled = !0, this.schedule(() => {
      this.scheduled = !1, this.sweep();
    }));
  }
  stop() {
    this.observer?.disconnect(), this.observer = null, this.doc = null, this.thinkingRoots.clear();
  }
  dispose() {
    for (const i of [...this.registrations])
      for (const r of [...i.blocks.keys()]) this.releaseBlock(i, r);
    this.registrations.clear(), this.stop();
  }
  get count() {
    return this.registrations.size;
  }
  /** Diagnostics: how many blocks are decorated right now, per plugin set. */
  get decoratedBlocks() {
    let i = 0;
    for (const r of this.registrations) i += r.blocks.size;
    return i;
  }
}
function tS(a) {
  return typeof a == "function" ? a : a && typeof a.dispose == "function" ? () => a.dispose() : () => {
  };
}
function Wm(a) {
  const i = Yg[a.target].selector;
  return a.includeEnhanced ? `${i}, ${Bi}` : i;
}
function nd(a) {
  const i = `[${uo}]`;
  return !!(a?.matches(i) || a?.querySelector(i));
}
function nS(a, i) {
  if (a.type !== "childList") return !1;
  for (const r of [a.addedNodes, a.removedNodes])
    if (r)
      for (let o = 0; o < r.length; o += 1) {
        const d = Ss(r[o]);
        if (d && (d.matches?.(".think") || d.querySelector?.(".think") || i && (d.matches?.(Bi) || d.querySelector?.(Bi) || nd(d))))
          return !0;
      }
  return !1;
}
function Ss(a) {
  return a ? a.nodeType === 1 ? a : a.nodeType === 11 ? a.host ?? null : a.parentElement ?? null : null;
}
function $g(a) {
  let i = a;
  for (; i; ) {
    if (i.hasAttribute?.("data-ekdp-owned")) return !0;
    i = i.parentElement;
  }
  return !1;
}
function aS(a) {
  let i = 0;
  for (const r of [a.addedNodes, a.removedNodes])
    if (r)
      for (let o = 0; o < r.length; o += 1) {
        const d = Ss(r[o]);
        if (d && (i += 1, !$g(d)))
          return !1;
      }
  return i > 0;
}
function lS(a, i) {
  if (a.contains?.(i)) return !0;
  let r = yo(i);
  for (; r; ) {
    if (r === a) return !0;
    r = yo(r);
  }
  return !1;
}
function qu(a, i) {
  return a.closest?.(i) ?? (a.matches?.(i) ? a : null);
}
function sS(a) {
  const i = a.getAttribute("data-message-key") ?? a.getAttribute("data-block-key");
  if (i) return i;
  const r = a.id;
  if (r) return r;
  const o = Array.from(a.parentElement?.children ?? []).indexOf(a);
  return `${a.className || a.tagName}:${o}`;
}
function iS(a, i) {
  const { host: r, uiHost: o, navigation: d, commands: f, reports: h, currentActivation: y, isInstanceLive: p } = i, { theme: m, resolveDoc: k, subscribeTheme: w, mountPluginOverlay: S } = o, { reportFailure: x, reportEventFailure: A, flushPendingReady: B, activationTimeoutMs: X } = h, v = new Kg(), b = J0(), E = k()?.defaultView, T = ["ekd:official-config-changed", "ekd:config-saved"], U = () => b.invalidate("config");
  for (const z of T) E?.addEventListener?.(z, U, !0);
  const N = K0(A, b.invalidate, b.clear);
  function C(z, $, F) {
    const { id: D, version: Z, apiVersion: L, granted: _, token: H } = z, { scope: q } = $, I = () => p($), M = { kind: "activation", instance: $ }, se = M0({
      token: H,
      granted: _,
      request: a.request,
      afterAuthorization: b.forPlugin(I)
    }), ue = {
      id: D,
      version: Z,
      dataVersion: L ?? 2,
      surface: a.surface ?? "host",
      platformLimitations: a.platformLimitations?.filter((ye) => _.includes(ye.capability)).map((ye) => ({ ...ye }))
    }, R = y0(_), Y = q0(se, _, q, a), P = O0(D, _, q, se, a, (ye) => {
      x(D, ye, "PLUGIN_BROWSER_NAVIGATE", "浏览器导航监听错误", {
        origin: M
      });
    }), W = G0(se, _, a), J = _.includes("commands") ? f.forPlugin(D, H, $, se) : void 0, pe = _.includes("attachments") ? z0(se) : void 0, ge = _.includes("models:read") ? {
      async list() {
        return (await se.call("models.list"))?.items ?? [];
      }
    } : void 0, le = Og({
      document: k() ?? void 0,
      theme: m,
      onDispose: (ye) => q.add(ye),
      mountOverlay: (ye, Oe) => S(D, _, F, ye, Oe),
      onCallbackError: (ye, Oe) => {
        x(D, ye, "PLUGIN_UI_CALLBACK_FAILED", `UI 组件 ${Oe.component}.${Oe.callback} 回调异常`, {
          origin: M
        });
      }
    }), ke = w0({
      instance: $,
      activationTimeoutMs: X,
      currentActivation: () => y($),
      isLive: I,
      flushPendingReady: () => B($),
      reportFailure: (ye, Oe, xe) => {
        x(D, ye, "PLUGIN_MOUNT_FAILED", Oe, { fatal: xe, origin: M });
      }
    }), Le = N0(D, q, F, R, o.mountHost, ke), ze = U0(se, _), _e = B0(se, _), it = {
      plugin: ue,
      host: r,
      redact: fd(),
      core: {
        async request(ye, Oe, xe) {
          const Ue = await se.call(ye, Oe, xe);
          if (ye === "events.poll") {
            const Lt = Ue;
            Lt?.reset && b.clear();
            for (const nt of Lt?.events ?? []) b.invalidate(nt.scope);
          }
          return Ue;
        }
      },
      // The host's own idea of the focused session. It is an id, not a stream and
      // not a transcript: a sidebar panel needs to know which session's counters
      // to read, and reading those still goes through metrics:read.
      activeSessionId: () => a.activeSession?.() || "",
      events: N.forPlugin(D, H, se, q, M, _, I),
      ui: {
        mount: Le.mount,
        mountSettingsSlot: Le.mountSettingsSlot,
        decorate: b0(v, _, q, (ye, Oe) => {
          x(D, ye, "PLUGIN_DECORATE_FAILED", Oe, { origin: M });
        }),
        theme: m,
        onThemeChange: (ye) => w(q, ye),
        kit: le,
        ...T0(D, _, se, a)
      },
      net: ze,
      ...Y,
      browser: P,
      ...W,
      commands: J,
      attachments: pe,
      models: ge,
      ...d.forPlugin(D, _, q, ke.isLive),
      ...Le.panels(_),
      ..._0(D, _, se, a, q),
      workspace: _.includes("workspace:read") ? {
        worktrees: (ye) => se.call("workspace.worktrees", ye),
        conflicts: (ye) => se.call("workspace.conflicts", ye)
      } : void 0,
      storage: _e,
      log(ye, Oe) {
        ye === "error" ? console.error(`[plugin:${D}]`, Oe) : ye === "warn" ? console.warn(`[plugin:${D}]`, Oe) : console.info(`[plugin:${D}]`, Oe), se.call("log", { level: ye, message: Oe }).catch(() => {
        });
      },
      onDispose(ye) {
        q.add(ye);
      }
    };
    return Ts.set(it, (ye) => {
      x(D, ye, "PLUGIN_SANDBOX_FAULT", "沙箱插件运行异常", {
        origin: M
      });
    }), it;
  }
  return {
    createContext: C,
    releaseEvents: N.release,
    eventLoops: () => N.loopCount,
    decoratorCount: () => v.count,
    dispose() {
      for (const z of T) E?.removeEventListener?.(z, U, !0);
      N.stop(), b.clear(), v.dispose();
    }
  };
}
const rS = [1e3, 2e3, 4e3, 8e3, 15e3];
function oS(a, i) {
  return `${a}|${i === void 0 ? "" : String(i)}`;
}
function Hu(a) {
  if (!a || typeof a != "object") return null;
  const i = a;
  return i.value && typeof i.value == "object" ? i.value : i;
}
function cS(a) {
  return a.kind === "activation" ? {
    token: a.instance.token,
    revision: a.instance.revision,
    generation: a.instance.generation
  } : {
    token: a.token,
    revision: a.revision,
    generation: a.state.generation
  };
}
function uS(a, i) {
  const { faultBreaker: r, currentGeneration: o, isInstanceLive: d, isOriginCurrent: f, deactivate: h } = i, y = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new WeakSet(), m = /* @__PURE__ */ new WeakSet(), k = a.readyRetryDelaysMs ?? rS, w = typeof a.activationTimeoutMs == "number" && Number.isFinite(a.activationTimeoutMs) && a.activationTimeoutMs > 0 ? a.activationTimeoutMs : 15e3;
  function S(b, E, T) {
    const U = oS(E, T), N = y.get(b);
    N !== void 0 && N !== U && r.reset(b), y.set(b, U);
  }
  function x(b, E, T, U) {
    b.readyPending = !1;
    const N = "PLUGIN_READY_FAILED", C = "核心未确认插件激活，请回滚未确认的更新";
    a.onError?.(b.id, Ml(U, N, C)), Promise.resolve().then(() => {
      if (T())
        return a.request("/plugin-runtime/report.error", {
          token: b.token,
          params: { revision: E, fatal: !0, pendingUpdateOnly: !0, code: N, message: C }
        });
    }).then((z) => {
      if (!T()) return;
      const $ = Hu(z);
      return a.onSyncRequired?.($?.rolledBack === !0 ? "rollback" : "ready-failed", $);
    }, (z) => {
      if (!T()) return;
      const $ = Ml(z, N, "无法向核心请求回滚，请重试");
      return a.onError?.(b.id, $), typeof console < "u" && console.warn(`[plugin:${b.id}] ${N}`, $), a.onSyncRequired?.("ready-failed", z);
    }).catch(() => {
    });
  }
  function A(b) {
    if (!b.readyPending || b.readyReported || b.readyController || b.pendingInitialMounts.size > 0 || !d(b))
      return Promise.resolve();
    const E = a.surface === "popout" ? "popout" : "host";
    if (E === "popout")
      return b.readyPending = !1, el(b), Promise.resolve();
    const T = typeof b.revision == "number" && Number.isInteger(b.revision) && b.revision > 0 ? b.revision : null;
    if (T === null || !b.token)
      return b.readyPending = !1, b.readyReported = !0, el(b), Promise.resolve();
    el(b);
    const U = new AbortController();
    b.readyController = U;
    const N = T, C = b.generation, z = () => d(b) && b.generation === C && b.revision === N, { signal: $ } = U, F = setTimeout(() => U.abort(), w);
    F.unref?.();
    const D = new Promise((L, _) => {
      $.addEventListener("abort", () => _($.reason), { once: !0 }), a.request("/plugin-runtime/report.ready", {
        token: b.token,
        params: { revision: N, surface: E }
      }, { signal: $ }).then(L, _);
    }).finally(() => {
      clearTimeout(F), b.readyController = void 0;
    }), Z = (L) => {
      if (!z() || b.readyReported || !b.readyPending) return;
      const _ = b.readyAttempts;
      if (_ >= k.length) {
        x(b, N, z, L);
        return;
      }
      b.readyAttempts = _ + 1;
      const H = k[_] ?? 1e3, q = Number.isFinite(H) && H >= 0 ? H : 0;
      el(b);
      const I = setTimeout(() => {
        b.readyRetryTimer === I && (b.readyRetryTimer = null), z() && A(b);
      }, q);
      I.unref?.(), b.readyRetryTimer = I;
    };
    return D.then((L) => {
      const _ = Hu(L);
      if (_?.stale === !0 || _?.committed !== !0 && _?.recorded !== !0) {
        Z(new Error(_?.stale === !0 ? "插件激活 revision 已失效" : "核心未返回插件激活确认"));
        return;
      }
      z() && (b.readyPending = !1, b.readyReported = !0, el(b));
    }, Z);
  }
  function B(b) {
    return !!(b && typeof b == "object" && m.has(b));
  }
  function X(b, E, T, U, N) {
    if (T === "PLUGIN_EVENT_POLL_FAILED") {
      if (!f(b, N)) return;
      const C = Ml(E, T, U);
      a.onError ? a.onError(b, C) : console.warn(`[plugin:${b}] ${T}`, U, C);
      return;
    }
    v(b, E, T, U, { origin: N });
  }
  function v(b, E, T, U, N) {
    if (!f(b, N.origin)) {
      typeof console < "u" && console.warn(`[plugin:${b}] stale ${T} ignored`, U, E);
      return;
    }
    const C = !!N.fatal || T === "PLUGIN_ACTIVATION_FAILED", z = Ml(E, T, U), $ = E && typeof E == "object" ? E : null;
    if (B(z) || B($)) return;
    const F = p.has(z) || !!($ && p.has($));
    if (F && !C) return;
    C && (m.add(z), $ && m.add($)), p.add(z), $ && p.add($), Wu(z, C), $ && Wu($, C);
    const { token: D, revision: Z, generation: L } = cS(N.origin);
    F || a.onError?.(b, z);
    const _ = C ? r.recordActivationFailure(b, z) : r.record(b, z);
    if (!_.ignored) {
      const H = _.fatal && a.surface !== "popout";
      if (a.onFault)
        a.onFault(b, z, { ..._, fatal: H }, { token: D, revision: Z });
      else if (D && Z !== void 0) {
        const q = {
          code: _.code,
          message: _.message,
          fatal: H,
          revision: Z
        };
        Promise.resolve(
          a.request("/plugin-runtime/report.error", { token: D, params: q })
        ).then(async (I) => {
          const M = Hu(I);
          M?.rolledBack === !0 && await a.onSyncRequired?.("rollback", M);
        }).catch(() => {
        });
      }
    }
    _.tripped && o.get(b) === L && (h(b), a.onFaultTrip?.(b, z, _)), typeof console < "u" && console.warn(`[plugin:${b}] ${T}`, U, E);
  }
  return {
    activationTimeoutMs: w,
    resetFaultBreakerIfRevisionChanged: S,
    flushPendingReady: A,
    reportFailure: v,
    reportEventFailure: X,
    wasFatal: B,
    clearIdentities: () => y.clear()
  };
}
function dS(a) {
  const i = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
  function o(f, h, y, p) {
    function m(k, w) {
      return {
        add(S) {
          if (!p()) return { dispose() {
          } };
          const x = `${f}:${S.id}`;
          k.set(x, S);
          const A = w(S), B = () => {
            k.get(x) === S && k.delete(x), A.dispose();
          };
          return y.add(B), { dispose: B };
        }
      };
    }
    return {
      entry: h.includes("ui:entry") && a.entryHost ? m(i, (k) => a.entryHost.register(f, k)) : void 0,
      sidebarNav: h.includes("ui:sidebar-nav") && a.sidebarNavHost ? m(r, (k) => a.sidebarNavHost.register(f, k)) : void 0
    };
  }
  function d(f, h, y, p, m) {
    if (y?.entries?.length)
      for (const k of y.entries) {
        const w = k.slot === "sidebar-nav";
        if (!w && k.slot !== "entry" && k.slot !== "right-panel" && k.slot !== "main-area" || !h.granted.includes(w ? "ui:sidebar-nav" : "ui:entry")) continue;
        const S = w ? a.sidebarNavHost : a.entryHost;
        if (!S) continue;
        const x = w ? r : i;
        p.add(S.register(f, {
          id: k.id,
          title: k.title,
          icon: k.icon,
          async open() {
            await m(f);
            const A = x.get(`${f}:${k.id}`);
            A && await A.open();
          }
        }));
      }
  }
  return {
    forPlugin: o,
    registerPlaceholders: d,
    release(f) {
      for (const h of [i, r])
        for (const y of [...h.keys()])
          y.startsWith(`${f}:`) && h.delete(y);
    }
  };
}
const fS = 6e4, pS = 5, hS = /* @__PURE__ */ new Set([
  "PLUGIN_IDENTITY_REJECTED",
  "PLUGIN_DISABLED",
  "MANAGER_CLOSED",
  "SAFE_MODE",
  "PLUGIN_NOT_FOUND",
  "PLUGIN_REVISION_MISMATCH",
  "PLUGIN_STARTUP_UNAVAILABLE"
]);
function ad(a, i = "RENDERER_ERROR") {
  const r = a, o = r && typeof r == "object" && typeof r.code == "string" && r.code ? r.code : i, d = r && typeof r == "object" && typeof r.status == "number" ? r.status : void 0, f = r && typeof r == "object" && typeof r.message == "string" && r.message ? r.message : String(a ?? i);
  return { code: o, status: d, message: f };
}
function mS(a, i) {
  const { code: r, status: o } = ad(a, "");
  return !!(o === 401 || r && hS.has(r) || r && i?.has(r));
}
class gS {
  windowMs;
  limit;
  now;
  extraPassive;
  onFault;
  onTrip;
  history = /* @__PURE__ */ new Map();
  trippedIds = /* @__PURE__ */ new Set();
  constructor(i = {}) {
    this.windowMs = typeof i.windowMs == "number" && Number.isFinite(i.windowMs) && i.windowMs > 0 ? i.windowMs : fS, this.limit = typeof i.limit == "number" && Number.isFinite(i.limit) && i.limit >= 1 ? Math.floor(i.limit) : pS, this.now = i.now ?? (() => Date.now()), this.extraPassive = i.passiveRefusals ? new Set(i.passiveRefusals) : /* @__PURE__ */ new Set(), this.onFault = i.onFault, this.onTrip = i.onTrip;
  }
  prune(i, r) {
    const o = this.history.get(i);
    if (!o || o.length === 0) return [];
    const d = r - this.windowMs, f = o.filter((h) => h > d);
    return f.length === 0 ? this.history.delete(i) : this.history.set(i, f), f;
  }
  isPassive(i) {
    return mS(i, this.extraPassive);
  }
  count(i) {
    return this.prune(i, this.now()).length;
  }
  isTripped(i) {
    return this.trippedIds.has(i);
  }
  record(i, r) {
    const { code: o, message: d } = ad(r);
    if (this.isPassive(r))
      return {
        ignored: !0,
        tripped: !1,
        fatal: !1,
        count: this.count(i),
        limit: this.limit,
        code: o,
        message: d
      };
    const f = this.now(), h = this.prune(i, f);
    if (h.push(f), h.length >= this.limit) {
      this.history.delete(i), this.trippedIds.add(i);
      const p = {
        ignored: !1,
        tripped: !0,
        fatal: !0,
        count: h.length,
        limit: this.limit,
        code: o,
        message: d
      };
      return this.onFault?.(i, r, p), this.onTrip?.(i, r, p), p;
    }
    this.history.set(i, h);
    const y = {
      ignored: !1,
      tripped: !1,
      fatal: !1,
      count: h.length,
      limit: this.limit,
      code: o,
      message: d
    };
    return this.onFault?.(i, r, y), y;
  }
  recordActivationFailure(i, r) {
    const { code: o, message: d } = ad(r, "PLUGIN_ACTIVATION_FAILED");
    if (this.isPassive(r))
      return {
        ignored: !0,
        tripped: !1,
        fatal: !1,
        count: this.count(i),
        limit: this.limit,
        code: o,
        message: d
      };
    this.history.delete(i), this.trippedIds.add(i);
    const f = {
      ignored: !1,
      tripped: !0,
      fatal: !0,
      count: 1,
      limit: this.limit,
      code: o,
      message: d
    };
    return this.onFault?.(i, r, f), this.onTrip?.(i, r, f), f;
  }
  reset(i) {
    this.history.delete(i), this.trippedIds.delete(i);
  }
  clear() {
    this.history.clear(), this.trippedIds.clear();
  }
}
function yS(a) {
  return new gS(a);
}
const Xg = /* @__PURE__ */ new WeakMap();
function bS(a, i, r) {
  const o = Array.isArray(i.enum) && i.enum.length > 0 ? i.enum.map((k) => String(k)) : void 0, d = Array.isArray(i.options) && i.options.length > 0 ? i.options : o;
  let f;
  d && d.length > 0 ? f = "select" : i.type === "boolean" ? f = "boolean" : i.type === "number" || i.type === "integer" ? f = "number" : i.type === "select" ? f = "select" : i.type === "secret" || i.format === "password" ? f = "secret" : i.type === "textarea" || i.format === "textarea" ? f = "textarea" : i.type === "string" ? f = "string" : typeof i.default == "boolean" ? f = "boolean" : typeof i.default == "number" || typeof i.minimum == "number" || typeof i.maximum == "number" || typeof i.multipleOf == "number" ? f = "number" : f = "string";
  const h = i.type === "integer", y = typeof i.multipleOf == "number" ? i.multipleOf : h ? 1 : void 0;
  let p = i.default;
  f === "select" && p !== void 0 && typeof p != "string" && (p = String(p));
  const m = {
    key: a,
    type: f,
    ...i.title !== void 0 ? { title: i.title } : {},
    ...i.description !== void 0 ? { description: i.description } : {},
    ...i.help !== void 0 ? { help: i.help } : {},
    ...i.placeholder !== void 0 ? { placeholder: i.placeholder } : {},
    ...p !== void 0 ? { default: p } : {},
    ...r ? { required: !0 } : {},
    ...typeof i.minimum == "number" ? { min: i.minimum } : {},
    ...typeof i.maximum == "number" ? { max: i.maximum } : {},
    ...typeof y == "number" ? { step: y } : {},
    ...i.pattern !== void 0 ? { pattern: i.pattern } : {},
    ...d !== void 0 ? { options: d } : {}
  };
  return (h || typeof i.multipleOf == "number") && Xg.set(m, {
    integerOnly: h,
    stepBaseZero: !0
  }), m;
}
function Zg(a) {
  if (!a || typeof a != "object") return [];
  const i = [], r = /* @__PURE__ */ new Set();
  if (Array.isArray(a.fields))
    for (const o of a.fields)
      !o || typeof o != "object" || !o.key || r.has(o.key) || (r.add(o.key), i.push(o));
  if (a.properties && typeof a.properties == "object") {
    const o = new Set(Array.isArray(a.required) ? a.required : []);
    for (const [d, f] of Object.entries(a.properties))
      !d || r.has(d) || !f || typeof f != "object" || (r.add(d), i.push(bS(d, f, o.has(d))));
  }
  return i;
}
function hd(a) {
  return Array.isArray(a.options) ? a.options.map(
    (i) => typeof i == "string" ? { value: i, label: i } : { value: i.value, label: i.label || i.value }
  ) : [];
}
function eg(a) {
  if (a.type === "boolean")
    return typeof a.default == "boolean" ? a.default : !1;
  if (a.type === "number")
    return typeof a.default == "number" && Number.isFinite(a.default) ? a.default : 0;
  if (a.type === "select") {
    const i = hd(a);
    return typeof a.default == "string" && i.some((r) => r.value === a.default) ? a.default : i[0]?.value ?? "";
  }
  return typeof a.default == "string" ? a.default : "";
}
function Qg(a) {
  return a.title || a.label || a.key;
}
function vS(a) {
  return a.description || a.help || void 0;
}
function Di(a) {
  const i = (typeof a == "number" ? String(a) : a).trim().toLowerCase();
  if (!i) return null;
  const r = /^([+-])?(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:e([+-]?\d+))?$/.exec(i);
  if (!r) return null;
  const o = r[1] === "-" ? -1n : 1n, d = r[2] ?? "", f = r[3] ?? r[4] ?? "", h = r[5] ? Number.parseInt(r[5], 10) : 0;
  if (!Number.isSafeInteger(h) || Math.abs(h) > 1e3)
    return null;
  const y = (d + f).replace(/^0+(?=\d)/, "") || "0";
  let p = BigInt(y) * o, m = f.length - h;
  return m < 0 && (p *= 10n ** BigInt(-m), m = 0), { int: p, scale: m };
}
function tg(a, i, r) {
  const o = Math.max(a.scale, i.scale, r.scale), d = (f) => f.scale === o ? f.int : f.int * 10n ** BigInt(o - f.scale);
  return (d(a) - d(r)) % d(i) === 0n;
}
function ng(a, i, r) {
  if (!Number.isFinite(i) || !Number.isFinite(r) || i <= 0)
    return !1;
  const o = typeof a == "number" ? a : Number(a);
  if (!Number.isFinite(o))
    return !1;
  const d = Di(a) ?? Di(o), f = Di(i), h = Di(r);
  if (!d || !f || !h || f.int <= 0n)
    return !1;
  if (tg(d, f, h))
    return !0;
  if (typeof a == "number" && !Number.isInteger(a) && String(a).length >= 16) {
    const y = Number(a.toPrecision(15));
    if (Number.isFinite(y) && y !== a && Math.abs(a - y) <= 4 * Number.EPSILON * Math.max(1, Math.abs(a))) {
      const p = Di(y);
      if (p && tg(p, f, h))
        return !0;
    }
  }
  return !1;
}
function kS(a, i) {
  const r = Qg(a);
  if (a.type === "boolean")
    return { ok: !0, value: !!i };
  if (a.type === "number") {
    const d = typeof i == "number" ? String(i) : String(i ?? "").trim();
    let f;
    if (d)
      f = Number(d);
    else {
      if (a.required) return { ok: !1, error: `${r} 不能为空` };
      typeof a.default == "number" && Number.isFinite(a.default) ? f = a.default : typeof a.min == "number" && Number.isFinite(a.min) ? f = a.min : f = 0;
    }
    if (!Number.isFinite(f))
      return { ok: !1, error: `${r} 必须是有效数字` };
    if (typeof a.min == "number" && f < a.min)
      return { ok: !1, error: `${r} 不能小于 ${a.min}` };
    if (typeof a.max == "number" && f > a.max)
      return { ok: !1, error: `${r} 不能大于 ${a.max}` };
    const h = Xg.get(a);
    if (h?.integerOnly && !ng(typeof i == "number" ? f : d || f, 1, 0))
      return { ok: !1, error: `${r} 必须是整数` };
    if (typeof a.step == "number" && Number.isFinite(a.step) && a.step > 0) {
      const y = h?.stepBaseZero ? 0 : typeof a.min == "number" && Number.isFinite(a.min) ? a.min : 0;
      if (!ng(typeof i == "number" ? f : d || f, a.step, y))
        return {
          ok: !1,
          error: y === 0 ? `${r} 必须是步长 ${a.step} 的整数倍` : `${r} 必须符合步长 ${a.step}（基准 ${y}）`
        };
    }
    return { ok: !0, value: f };
  }
  if (a.type === "select") {
    const d = String(i ?? ""), f = hd(a);
    return !d && a.required ? { ok: !1, error: `请选择 ${r}` } : f.length > 0 && !f.some((h) => h.value === d) ? { ok: !1, error: `${r} 的选项无效` } : { ok: !0, value: d };
  }
  const o = String(i ?? "");
  if (a.required && !o.trim())
    return { ok: !1, error: `${r} 不能为空` };
  if (typeof a.min == "number" && o && o.length < a.min)
    return { ok: !1, error: `${r} 长度不能少于 ${a.min} 个字符` };
  if (typeof a.max == "number" && o && o.length > a.max)
    return { ok: !1, error: `${r} 长度不能超过 ${a.max} 个字符` };
  if (a.pattern && o)
    try {
      if (!new RegExp(a.pattern).test(o))
        return { ok: !1, error: `${r} 格式不符合要求` };
    } catch {
    }
  return { ok: !0, value: o };
}
function xS(a, i) {
  const r = {}, o = {};
  for (const d of a) {
    const f = kS(d, i[d.key]);
    f.ok ? r[d.key] = f.value : o[d.key] = f.error;
  }
  return { valid: Object.keys(o).length === 0, values: r, errors: o };
}
function ag(a, i) {
  return i ? `${i}${a}` : a;
}
async function Pg(a, i, r, o = {}) {
  const d = i.ownerDocument ?? (typeof document < "u" ? document : null);
  if (!d)
    throw new Error("当前容器缺少 ownerDocument，无法渲染声明式设置表单");
  const f = Zg(r), h = o.storagePrefix ?? "", y = a.ui.kit, p = [];
  let m = !1;
  const k = {};
  let w = "";
  for (const D of f) {
    const Z = eg(D);
    try {
      const L = await a.storage.get(ag(D.key, h));
      L !== void 0 ? D.type === "boolean" ? k[D.key] = !!L : D.type === "number" && typeof L == "number" && Number.isFinite(L) ? k[D.key] = L : D.type === "string" || D.type === "select" || D.type === "textarea" || D.type === "secret" ? k[D.key] = String(L) : k[D.key] = L : k[D.key] = Z;
    } catch (L) {
      k[D.key] = Z, w || (w = L instanceof Error ? L.message : String(L));
    }
  }
  if (m)
    return { dispose() {
    } };
  const S = d.createElement("form");
  if (S.className = "ekdp-kit-schema-form", S.noValidate = !0, S.setAttribute("novalidate", ""), S.setAttribute("data-ekdp-schema-form", "true"), r.title || r.description) {
    const D = d.createElement("div");
    if (D.className = "ekdp-kit-schema-head", r.title) {
      const Z = d.createElement("h3");
      Z.className = "ekdp-kit-schema-title", Z.textContent = r.title, D.append(Z);
    }
    if (r.description) {
      const Z = d.createElement("p");
      Z.className = "ekdp-kit-schema-desc", Z.textContent = r.description, D.append(Z);
    }
    S.append(D);
  }
  const x = d.createElement("div");
  x.className = "ekdp-kit-schema-fields";
  const A = /* @__PURE__ */ new Map(), B = /* @__PURE__ */ new Map(), X = (D, Z) => {
    const L = A.get(D);
    L && (L.textContent = Z, L.hidden = !Z, Z ? L.removeAttribute("hidden") : L.setAttribute("hidden", ""));
  };
  for (const D of f) {
    const Z = d.createElement("div");
    Z.className = "ekdp-kit-schema-field", Z.setAttribute("data-ekdp-field-key", D.key), Z.setAttribute("data-ekdp-field-type", D.type);
    const L = Qg(D), _ = vS(D), H = d.createElement("div");
    if (H.className = "ekdp-kit-field-error", H.setAttribute("role", "alert"), H.hidden = !0, H.setAttribute("hidden", ""), A.set(D.key, H), D.type === "boolean") {
      const q = y.createSwitch({
        checked: !!k[D.key],
        label: L,
        description: _,
        ariaLabel: L,
        onChange: (I) => {
          k[D.key] = I, X(D.key, "");
        }
      });
      B.set(D.key, { kind: "switch", el: q }), p.push(() => q.dispose()), Z.append(q, H);
    } else {
      const q = d.createElement("label");
      if (q.className = "ekdp-kit-field-label", q.textContent = L, D.required) {
        q.setAttribute("data-required", "true");
        const I = d.createElement("span");
        I.className = "ekdp-kit-field-required", I.setAttribute("aria-hidden", "true"), I.textContent = "*", q.append(I);
      }
      if (Z.append(q), _) {
        const I = d.createElement("div");
        I.className = "ekdp-kit-field-desc", I.textContent = _, Z.append(I);
      }
      if (D.type === "select") {
        const I = y.createSelect({
          value: String(k[D.key] ?? ""),
          options: hd(D),
          required: D.required,
          ariaLabel: L,
          onChange: (M) => {
            k[D.key] = M, X(D.key, "");
          }
        });
        B.set(D.key, { kind: "select", el: I }), p.push(() => I.dispose()), Z.append(I, H);
      } else if (D.type === "textarea") {
        const I = d.createElement("textarea");
        I.className = "ekdp-kit-input ekdp-kit-textarea";
        const M = a.ui.theme?.().scheme;
        (M === "light" || M === "dark") && I.setAttribute("data-ekdp-scheme", M), I.name = D.key, I.setAttribute("name", D.key), I.value = String(k[D.key] ?? ""), D.placeholder !== void 0 && (I.placeholder = D.placeholder, I.setAttribute("placeholder", D.placeholder)), D.required && (I.required = !0, I.setAttribute("required", ""), I.setAttribute("aria-required", "true")), typeof D.min == "number" && I.setAttribute("minlength", String(D.min)), typeof D.max == "number" && I.setAttribute("maxlength", String(D.max)), I.setAttribute("aria-label", L);
        const se = () => {
          k[D.key] = String(I.value ?? ""), X(D.key, "");
        };
        I.addEventListener?.("input", se), I.addEventListener?.("change", se), p.push(() => {
          I.removeEventListener?.("input", se), I.removeEventListener?.("change", se), I.remove?.();
        }), B.set(D.key, { kind: "textarea", el: I }), Z.append(I, H);
      } else {
        const I = D.type === "number" ? "number" : D.type === "secret" ? "password" : "text", M = y.createInput({
          type: I,
          value: String(k[D.key] ?? ""),
          placeholder: D.placeholder,
          name: D.key,
          min: D.type === "number" ? D.min : void 0,
          max: D.type === "number" ? D.max : void 0,
          step: D.type === "number" ? D.step : void 0,
          pattern: D.type === "number" ? void 0 : D.pattern,
          required: D.required,
          autocomplete: D.type === "secret" ? "off" : void 0,
          ariaLabel: L,
          onInput: (se) => {
            k[D.key] = se, X(D.key, "");
          },
          onChange: (se) => {
            k[D.key] = se, X(D.key, "");
          }
        });
        D.type !== "number" && (typeof D.min == "number" && M.setAttribute("minlength", String(D.min)), typeof D.max == "number" && M.setAttribute("maxlength", String(D.max))), B.set(D.key, { kind: "input", el: M }), p.push(() => M.dispose()), Z.append(M, H);
      }
    }
    x.append(Z);
  }
  S.append(x);
  const v = d.createElement("div");
  v.className = "ekdp-kit-schema-actions";
  const b = d.createElement("span");
  b.className = "ekdp-kit-schema-status", b.setAttribute("role", "status"), w && (b.className = "ekdp-kit-schema-status is-error", b.textContent = `读取已保存配置失败：${w}`);
  const E = (D, Z) => {
    b.className = D === "success" ? "ekdp-kit-schema-status is-success" : D === "error" ? "ekdp-kit-schema-status is-error" : "ekdp-kit-schema-status", b.textContent = Z;
  };
  let T = !1;
  const U = async () => {
    if (T || m) return;
    const D = {};
    for (const L of f) {
      const _ = B.get(L.key);
      _?.kind === "switch" ? D[L.key] = _.el.checked : _?.kind === "select" || _?.kind === "textarea" || _?.kind === "input" ? D[L.key] = _.el.value : D[L.key] = k[L.key];
    }
    const Z = xS(f, D);
    for (const L of f)
      X(L.key, Z.errors[L.key] ?? "");
    if (!Z.valid) {
      E("error", "请先修正表单中的无效项");
      return;
    }
    T = !0, z.disabled = !0, z.setAttribute("disabled", ""), E("neutral", "正在保存…");
    try {
      for (const L of f) {
        const _ = Z.values[L.key];
        await a.storage.set(ag(L.key, h), _), k[L.key] = _;
      }
      m || (E("success", "设置已保存"), o.onSaved?.(Z.values));
    } catch (L) {
      m || E("error", `保存失败：${L instanceof Error ? L.message : String(L)}`);
    } finally {
      T = !1, m || (z.disabled = !1, z.removeAttribute("disabled"));
    }
  }, N = () => {
    if (!(T || m)) {
      for (const D of f) {
        const Z = eg(D);
        k[D.key] = Z, X(D.key, "");
        const L = B.get(D.key);
        L?.kind === "switch" ? L.el.setChecked(!!Z) : L?.kind === "select" || L?.kind === "textarea" ? L.el.value = String(Z) : L?.kind === "input" && (L.el.value = String(Z), L.el.setAttribute("value", String(Z)));
      }
      E("neutral", "已恢复默认值，点击「保存设置」生效");
    }
  }, C = (D) => {
    D?.preventDefault?.(), U();
  }, z = y.createButton({
    label: "保存设置",
    variant: "primary",
    size: "sm",
    type: "submit",
    onClick: (D) => C(D)
  }), $ = y.createButton({
    label: "恢复默认",
    variant: "ghost",
    size: "sm",
    onClick: () => N()
  });
  p.push(() => z.dispose(), () => $.dispose()), v.append(z, $, b), S.append(v);
  const F = (D) => {
    C(D);
  };
  return S.addEventListener?.("submit", F), p.push(() => S.removeEventListener?.("submit", F)), i.append(S), {
    dispose() {
      if (!m) {
        m = !0;
        for (const D of p.splice(0, p.length))
          try {
            D();
          } catch {
          }
        S.remove?.();
      }
    }
  };
}
function ZS(a, i) {
  return {
    renderSettings(r, o) {
      return Pg(r, o, a, i);
    }
  };
}
function lg() {
  return Object.assign(new Error("插件设置页挂载已取消"), { code: "SETTINGS_MOUNT_CANCELLED" });
}
function SS(a) {
  const { install: i, context: r, scope: o, ownedContainers: d, defaultSandboxSettingsModule: f, isSandbox: h, isLive: y, report: p } = a, { theme: m, subscribeTheme: k, resolveDoc: w, mountPluginOverlay: S } = a.uiHost, x = [...i.granted], A = i.contributes?.settingsSchema, B = !!(A && Zg(A).length > 0);
  return {
    id: i.id,
    theme: m,
    async mountSettings(X, v, b) {
      const E = X ?? f;
      if (E || !B) {
        if (!x.includes("ui:settings"))
          throw new me(403, "PLUGIN_CAPABILITY_DENIED", "插件没有提供设置页的能力");
        if (!E || typeof E.renderSettings != "function")
          throw new Error("插件设置模块没有导出 renderSettings(ctx, element)");
      }
      const T = b?.signal;
      if (T?.aborted) throw lg();
      const U = sg(v), N = U !== v, C = () => {
        N ? (U.remove?.(), U.replaceChildren?.()) : v.replaceChildren?.();
      }, z = new Es();
      let $ = !1, F = !1;
      const D = () => {
        $ || ($ = !0, z.dispose(), C());
      }, Z = () => {
        F = !0, D();
      };
      if (T && (T.addEventListener("abort", Z, { once: !0 }), z.add(() => T.removeEventListener("abort", Z))), o.add(D), $) {
        if (F || T?.aborted) throw lg();
        return { dispose: D };
      }
      N && (U.className = "ekdp-settings-mount", U.dataset && (U.dataset.ekdpPlugin = i.id), v.replaceChildren?.(), v.append(U));
      const L = U.ownerDocument ?? w() ?? void 0;
      d.add(U), z.add(() => d.delete(U));
      const _ = Og({
        document: L,
        theme: m,
        onDispose: (I) => z.add(I),
        mountOverlay: (I, M) => S(i.id, x, d, I, M),
        onCallbackError: (I, M) => {
          p(I, "PLUGIN_UI_CALLBACK_FAILED", `设置页 UI 组件 ${M.component}.${M.callback} 回调异常`);
        }
      }), H = {
        ...r,
        redact: fd(),
        ui: {
          ...r.ui,
          onThemeChange: (I) => k(z, I),
          kit: _
        },
        onDispose(I) {
          z.add(I);
        }
      };
      if (h) {
        const I = go.get(r);
        I && go.set(H, I);
        const M = Ts.get(r);
        M && Ts.set(H, M);
      } else
        Ts.set(H, (I) => {
          p(I, "PLUGIN_SANDBOX_FAULT", "沙箱设置页运行异常");
        });
      function q(I) {
        const M = sg(U);
        return M.className = I, U.append(M), M;
      }
      try {
        if (B && A) {
          const I = E ? q("ekdp-schema-header") : U;
          z.add(await Pg(H, I, A));
        }
        if (E) {
          const I = B ? q("ekdp-settings-custom") : U;
          z.add(await E.renderSettings(H, I));
        }
      } catch (I) {
        const M = F || $ || !!T?.aborted || !y();
        throw D(), M || p(I, "PLUGIN_SETTINGS_FAILED", "设置页挂载失败"), I;
      }
      return $ && (z.dispose(), C()), { dispose: D };
    },
    dispose: () => o.dispose()
  };
}
function sg(a) {
  const i = a.ownerDocument?.createElement?.("div");
  if (i) return i;
  const r = typeof document < "u" ? document?.createElement?.("div") : null;
  if (r) return r;
  const o = a?.constructor;
  if (typeof o == "function" && o !== Object)
    try {
      const d = new o("div");
      if (d && typeof d == "object" && typeof d.remove == "function")
        return d;
    } catch {
    }
  return a;
}
function wS(a) {
  return !Array.isArray(a) || a.length === 0 ? !0 : a.includes("onStartup");
}
function QS(a) {
  const i = Object.freeze({
    version: a.host?.version ?? "",
    features: Object.freeze([...new Set(a.host?.features ?? [])])
  }), r = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map(), f = dS(a), h = /* @__PURE__ */ new Map();
  let y = 0;
  const p = a.faultBreaker ?? yS(), m = k0(a), { syncSlots: k } = m, w = uS(a, {
    faultBreaker: p,
    currentGeneration: h,
    isInstanceLive: E,
    isOriginCurrent: T,
    deactivate: Z
  }), { activationTimeoutMs: S, reportFailure: x, flushPendingReady: A, resetFaultBreakerIfRevisionChanged: B } = w, X = Vx(a, {
    isInstanceLive: E,
    currentGeneration: h,
    activationForCommand(L) {
      return d.has(L) ? z(L) : o.get(L)?.promise;
    }
  }), v = iS(a, {
    host: i,
    uiHost: m,
    navigation: f,
    commands: X,
    reports: w,
    currentActivation: b,
    isInstanceLive: E
  });
  function b(L) {
    const _ = L.activatingEntry;
    return _ && o.get(L.id) === _ && !_.cancelled && !_.failed && !L.disposed ? _ : null;
  }
  function E(L) {
    return L.disposed || h.get(L.id) !== L.generation ? !1 : L.activePlugin !== null && r.get(L.id) === L.activePlugin || b(L) !== null;
  }
  function T(L, _) {
    if (_.kind === "activation") {
      const H = _.instance;
      return H.id !== L ? !1 : _.finalizingActivationFailure ? !H.activatingEntry?.cancelled && h.get(L) === H.generation && !r.has(L) && !o.has(L) : E(H);
    }
    return !_.state.cancelled && d.get(L) === _.state && h.get(L) === _.state.generation;
  }
  function U(L) {
    !r.has(L) && !o.has(L) && v.releaseEvents(L);
  }
  function N(L) {
    const _ = r.get(L);
    if (_) return Promise.resolve(_);
    const H = o.get(L);
    if (H && !H.cancelled) return H.promise;
  }
  function C(L, _) {
    const H = N(_.id);
    if (H) return H;
    B(_.id, _.version, _.revision);
    const q = _.executionMode === "sandbox", I = q && typeof _.frameSource == "string" && _.frameSource.trim() ? p0(_.frameSource, {
      id: _.id,
      contributes: _.contributes,
      granted: _.granted,
      kitStylesText: a.kitStylesText
    }) : null, M = L ?? I?.module ?? null, se = ++y;
    h.set(_.id, se);
    const { entry: ue, ownedContainers: R, resolve: Y, reject: P } = Hx(_, se), { instance: W } = ue, { scope: J } = W, pe = { kind: "activation", instance: W }, ge = (_e, it, ye, Oe) => {
      x(_.id, _e, it, ye, { origin: pe, fatal: Oe });
    }, le = () => o.get(_.id) === ue, ke = () => E(W);
    o.set(_.id, ue);
    const Le = v.createContext(_, W, R);
    q && f0(Le, {
      entry: ue,
      readyTimeoutMs: S,
      authorizeUserAction: a.authorizeSandboxUserAction,
      isCurrent: le,
      isLive: ke,
      flushReady: () => A(W),
      report: ge
    });
    function ze(_e) {
      J.dispose(), _e && r.get(_.id) === _e && r.delete(_.id), U(_.id), ue.cancel();
    }
    return (async () => {
      try {
        await Gx(ue, M, Le, q, _, S);
      } catch (ye) {
        const Oe = le() && !ue.cancelled;
        if (le() && o.delete(_.id), ue.failed = !0, J.dispose(), ue.cancelled || !Oe) {
          U(_.id), ue.cancel();
          return;
        }
        const xe = ue.deferredErrors.find((nt) => nt.rawError === ye || nt.error === ye), Ue = xe ? xe.error : ye, Lt = Ml(Ue, "PLUGIN_ACTIVATION_FAILED", "插件激活失败");
        if (!w.wasFatal(Lt) && !w.wasFatal(ye) && x(_.id, Lt, "PLUGIN_ACTIVATION_FAILED", "插件激活失败", {
          fatal: !0,
          origin: { kind: "activation", instance: W, finalizingActivationFailure: !0 }
        }), h.get(_.id) === W.generation) {
          const nt = d.get(_.id);
          nt && !nt.cancelled ? h.set(_.id, nt.generation) : h.delete(_.id);
        }
        P(Lt);
        return;
      }
      if (le() && o.delete(_.id), ue.cancelled) return ze();
      const _e = SS({
        install: _,
        context: Le,
        scope: J,
        ownedContainers: R,
        isSandbox: q,
        uiHost: m,
        isLive: ke,
        report: ge,
        defaultSandboxSettingsModule: I?.settingsModule
      });
      W.activePlugin = _e, r.set(_.id, _e), p.reset(_.id);
      const it = () => ue.cancelled || r.get(_.id) !== _e;
      for (const ye of ue.deferredErrors.splice(0)) {
        if (it()) break;
        ge(ye.error, ye.code, ye.message);
      }
      if (it() || (W.readyPending = !0, await A(W), it())) return ze(_e);
      await Promise.resolve(
        a.onActivated?.(_.id, { token: _.token, revision: _.revision })
      ).catch(() => {
      }), Y(_e);
    })().catch(P), ue.promise;
  }
  function z(L) {
    const _ = N(L);
    if (_) return _;
    const H = d.get(L);
    if (!H)
      return Promise.reject(new me(404, "PLUGIN_NOT_FOUND", `插件 ${L} 未注册`));
    if (H.activatingPromise) return H.activatingPromise;
    const q = (M, se) => {
      H.cancelled || d.get(L) !== H || w.wasFatal(M) || x(L, M, "PLUGIN_ACTIVATION_FAILED", se, {
        fatal: !0,
        origin: {
          kind: "lazy",
          state: H,
          token: H.registration.token ?? "",
          revision: H.registration.revision
        }
      });
    }, I = (async () => {
      H.handoff = !0;
      let M;
      try {
        M = await pd(
          S,
          H.registration.load(),
          `插件 ${L} 模块加载超过 ${S}ms 未完成`
        );
      } catch (Y) {
        throw H.handoff = !1, q(Y, "插件模块加载失败"), Y;
      }
      if (H.cancelled || d.get(L) !== H)
        throw H.handoff = !1, new me(409, "PLUGIN_DISABLED", "插件已停用");
      H.placeholderScope.dispose();
      const se = M.token ?? H.registration.token ?? "";
      se && (H.registration.token = se);
      const ue = {
        id: H.registration.id,
        version: H.registration.version,
        apiVersion: H.registration.apiVersion,
        revision: H.registration.revision,
        granted: H.registration.granted,
        token: se,
        contributes: H.registration.contributes,
        activationEvents: H.registration.activationEvents
      }, R = M.module ? await C(M.module, {
        ...ue,
        executionMode: H.registration.executionMode,
        frameSource: M.frameSource ?? H.registration.frameSource
      }) : await C(null, {
        ...ue,
        executionMode: "sandbox",
        frameSource: M.frameSource ?? H.registration.frameSource ?? ""
      });
      return d.get(L) === H && d.delete(L), R;
    })().catch((M) => {
      throw H.handoff = !1, d.get(L) === H && (H.activatingPromise = null, q(M, "插件懒激活失败")), M;
    });
    return H.activatingPromise = I, I;
  }
  function $(L) {
    const _ = L.id;
    if (r.has(_) || o.has(_))
      return { dispose: () => Z(_) };
    const H = d.get(_);
    H && (H.handoff = !1, H.cancelled = !0, H.placeholderScope.dispose(), d.delete(_)), B(_, L.version, L.revision);
    const q = ++y;
    h.set(_, q);
    const I = new Es(), M = {
      registration: L,
      generation: q,
      placeholderScope: I,
      activatingPromise: null,
      cancelled: !1,
      handoff: !1
    };
    if (d.set(_, M), wS(L.activationEvents))
      return z(_).catch(() => {
      }), { dispose: () => Z(_) };
    const se = L.contributes;
    return f.registerPlaceholders(_, L, se, I, z), X.registerPlaceholders(
      _,
      M,
      se,
      () => !M.cancelled && d.get(_) === M,
      () => !M.handoff && !r.has(_) && !o.has(_),
      (ue, R) => x(_, ue, "PLUGIN_COMMAND_REGISTER_FAILED", "注册懒加载命令失败", {
        origin: { kind: "lazy", state: M, token: R, revision: L.revision }
      })
    ), {
      dispose() {
        d.get(_) === M && (M.handoff = !1, M.cancelled = !0, M.placeholderScope.dispose(), d.delete(_), h.get(_) === M.generation && h.delete(_));
      }
    };
  }
  async function F(L, _) {
    const H = [];
    for (const [ue, R] of [...d.entries()]) {
      if (_ && ue !== _) continue;
      ((R.registration.activationEvents ?? []).includes(L) || L === "onSettings" && _ === ue) && H.push(ue);
    }
    const q = await Promise.allSettled(H.map((ue) => z(ue))), I = [];
    let M, se = !1;
    for (const ue of q)
      ue.status === "fulfilled" ? I.push(ue.value) : se || (se = !0, M = ue.reason);
    if (se) throw M;
    return I;
  }
  function D(L) {
    return k(L), F(`onSlot:${L}`);
  }
  function Z(L) {
    const _ = d.get(L);
    _ && (_.handoff = !1, _.cancelled = !0, d.delete(L), _.placeholderScope.dispose());
    const H = o.get(L);
    H && (H.cancelled = !0, o.delete(L), H.instance.scope.dispose()), r.get(L)?.dispose(), r.delete(L), h.delete(L), f.release(L), X.release(L), U(L), H?.cancel();
  }
  return {
    activate: C,
    registerLazy: $,
    ensureActivated: z,
    triggerActivation: F,
    triggerSlot: D,
    syncSlots: k,
    hasLazy: (L) => d.has(L),
    listLazy: () => [...d.keys()],
    listCommands: X.listCommands,
    deactivate: Z,
    get: (L) => r.get(L) ?? null,
    faultBreaker: p,
    invokeLocal: X.invokeLocal,
    dispose() {
      for (const L of [...d.keys()]) Z(L);
      for (const L of [...o.keys()]) Z(L);
      for (const L of [...r.keys()]) Z(L);
      m.disposeSlots(), w.clearIdentities(), m.disposeLayersAndStyles(), v.dispose();
    },
    /** Diagnostics for active event connections. */
    eventLoops: v.eventLoops,
    /** Diagnostics for the plugin page: how many decorators and plugins are live. */
    stats() {
      return { plugins: r.size, decorators: v.decoratorCount() };
    },
    hostSupported: () => Kg.hostSupported(document)
  };
}
function Ol(a) {
  return typeof a.setAttribute == "function" && a.setAttribute("data-ekdp-managed", "true"), a;
}
function jS(a, i) {
  const r = /* @__PURE__ */ new Set(), o = [], d = (f) => {
    r.has(f) || (r.add(f), o.push(f));
  };
  if (i?.sessionInfo !== !1)
    for (const f of wg(a)) d(f);
  if (i?.rightPanel !== !1)
    for (const f of jg(a)) d(f);
  return o;
}
const xa = "data-ekd-entry", Ja = "data-ekd-sidebar-nav", NS = /^[MmLlHhVvCcSsQqTtAaZz0-9eE ,.+-]+$/;
function lo(a, i) {
  return a.classList.contains(i);
}
function AS(a) {
  return Array.from(a.querySelectorAll("button")).filter((i) => i.hasAttribute(xa) || lo(i, "sit-more") || lo(i, "sit-opened") ? !1 : lo(i, "sit-link") || lo(i, "ui-menu-item"));
}
function ES(a) {
  const i = Array.from(a.querySelectorAll("span")).filter((r) => !r.classList.contains("ui-kbd") && !r.classList.contains("ptb-kbd") && !r.classList.contains("pl-kbd"));
  return i.find((r) => r.classList.contains("sit-name")) ?? i[0] ?? null;
}
function ig(a, i, r) {
  const o = ES(i);
  if (o) {
    o.textContent = r;
    return;
  }
  const d = i.querySelector("svg");
  i.textContent = "", d && i.append(d);
  const f = Ol(a.createElement("span"));
  f.className = "sit-name", f.textContent = r, i.append(f);
}
function rg(a, i) {
  if (!i || !NS.test(i)) return;
  const r = a.querySelector("svg");
  if (!r) return;
  r.setAttribute("viewBox", "0 0 24 24"), r.setAttribute("fill", "none"), r.setAttribute("stroke", "currentColor"), r.setAttribute("stroke-width", "1.6"), r.setAttribute("stroke-linecap", "round"), r.setAttribute("stroke-linejoin", "round");
  const o = Ol(a.ownerDocument.createElementNS("http://www.w3.org/2000/svg", "path"));
  o.setAttribute("d", i), r.replaceChildren(o);
}
function TS(a) {
  for (const i of Array.from(a.querySelectorAll(".ui-kbd, .ptb-kbd, .pl-kbd"))) i.remove();
}
function og(a) {
  const i = Ol(a.cloneNode(!0));
  return i.removeAttribute("disabled"), i.removeAttribute("aria-disabled"), i.removeAttribute("aria-current"), i.removeAttribute("aria-expanded"), i.removeAttribute("aria-haspopup"), i.removeAttribute("data-state"), i.setAttribute("type", "button"), i.setAttribute("tabindex", "0"), TS(i), i;
}
function PS(a) {
  const { document: i } = a;
  let r = !1;
  const o = /* @__PURE__ */ new Map();
  function d(x, A) {
    try {
      a.onError?.(x, A);
    } catch {
    }
  }
  function f(x, A) {
    const B = A.closest("aside.session-info") !== null;
    Promise.resolve().then(() => (B && a.openPanel?.(), x.open())).catch((X) => d(x.pluginId ?? null, X));
  }
  function h(x, A) {
    const B = (X) => {
      X.preventDefault(), X.stopPropagation(), f(A, x);
    };
    x.addEventListener("click", B), o.set(x, B);
  }
  function y(x) {
    const A = o.get(x);
    A && (x.removeEventListener("click", A), o.delete(x));
  }
  function p(x, A) {
    const B = og(x);
    return B.classList.add("ekd-native-entry"), B.dataset.ekdEntry = A.action, rg(B, A.icon), ig(i, B, A.title), B.setAttribute("title", A.title), B.setAttribute("aria-label", A.title), h(B, A), B;
  }
  function m(x, A) {
    const B = og(x);
    return B.classList.add("ekd-sidebar-nav"), B.dataset.ekdSidebarNav = A.action, rg(B, A.icon), ig(i, B, A.title), B.setAttribute("title", A.title), B.setAttribute("aria-label", A.title), h(B, A), B;
  }
  function k(x, A) {
    const B = /* @__PURE__ */ new Set(), X = x.filter((v) => v && typeof v.action == "string" && v.action !== "" && typeof v.title == "string" && v.title.trim() !== "" && typeof v.open == "function");
    for (const v of jS(i, A)) {
      const b = AS(v);
      if (b.length === 0) continue;
      const E = b[0];
      let T = b[b.length - 1];
      for (const U of X) {
        const N = Array.from(v.querySelectorAll("[" + xa + "]")).filter((z) => z.getAttribute(xa) === U.action);
        let C = N[0] ?? null;
        for (const z of N.slice(1))
          y(z), z.remove();
        C && C.previousElementSibling !== T && (y(C), C.remove(), C = null), C || (C = p(E, U), T.isConnected ? T.insertAdjacentElement("afterend", C) : v.append(C)), T = C, B.add(C);
      }
    }
    return B;
  }
  function w(x, A) {
    const B = /* @__PURE__ */ new Set();
    if (A?.sidebarNav === !1) return B;
    const X = x.filter((v) => v && typeof v.action == "string" && v.action !== "" && typeof v.title == "string" && v.title.trim() !== "" && typeof v.open == "function");
    for (const v of Ng(i)) {
      const b = v.parentElement;
      if (!b || v.hasAttribute(xa) || v.hasAttribute(Ja)) continue;
      let E = v;
      for (const T of X) {
        const U = Array.from(b.querySelectorAll("[" + Ja + "]")).filter((C) => C.getAttribute(Ja) === T.action);
        let N = U[0] ?? null;
        for (const C of U.slice(1))
          y(C), C.remove();
        N && N.previousElementSibling !== E && (y(N), N.remove(), N = null), N || (N = m(v, T), E.insertAdjacentElement("afterend", N)), E = N, B.add(N);
      }
    }
    return B;
  }
  function S(x, A) {
    for (const B of Array.from(i.querySelectorAll("[" + x + "]")))
      A.has(B) || (y(B), B.remove());
  }
  return {
    sync(x, A = [], B) {
      if (r) return;
      const X = k(x, B);
      S(xa, X);
      const v = w(A, B);
      S(Ja, v);
    },
    remove(x) {
      for (const A of Array.from(i.querySelectorAll("[" + xa + "]")).filter((B) => B.getAttribute(xa) === x))
        y(A), A.remove();
      for (const A of Array.from(i.querySelectorAll("[" + Ja + "]")).filter((B) => B.getAttribute(Ja) === x))
        y(A), A.remove();
    },
    dispose() {
      r = !0;
      for (const x of Array.from(i.querySelectorAll("[" + xa + "],[" + Ja + "]")))
        y(x), x.remove();
      o.clear();
    },
    stats() {
      return {
        entries: i.querySelectorAll("[" + xa + "]").length,
        navs: i.querySelectorAll("[" + Ja + "]").length,
        // Reconciliation runs on the host's single MutationObserver. Keeping this
        // at zero is what the toggle test asserts after twenty enable/disable
        // cycles: a disabled plugin must not leave an observer of its own.
        observers: 0
      };
    }
  };
}
function _S(a) {
  if (a)
    try {
      typeof a == "function" ? a() : a.dispose();
    } catch {
    }
}
const so = /* @__PURE__ */ new WeakMap();
function FS(a) {
  const { document: i, container: r, pluginId: o, definition: d } = a;
  if (Array.from(r.children).some((F) => F.classList.contains("ekd-session-host")))
    throw new Error("主聊天区仍被同屏会话占用，请先退出同屏模式");
  so.get(r)?.();
  const f = a.window ?? null, h = d?.mode === "page" ? "page" : "split", y = Ol(i.createElement("div"));
  y.className = "ekdp-main-split", y.dataset.ekdpPlugin = o, y.dataset.ekdpMode = h;
  const p = Ol(i.createElement("div"));
  p.className = "ekdp-main-native";
  const m = Ol(i.createElement("div"));
  m.className = "ekdp-main-splitter", m.setAttribute("role", "separator"), m.setAttribute("aria-orientation", "vertical"), m.setAttribute("aria-label", "调整同屏宽度"), m.tabIndex = 0;
  const k = Ol(i.createElement("div"));
  k.className = "ekdp-main-pane", k.dataset.ekdpPlugin = o;
  const w = Array.from(r.childNodes), { display: S, flexDirection: x } = r.style;
  for (const F of w) p.append(F);
  y.append(p, m, k), r.append(y);
  const A = Math.max(280, Number(d?.minWidth) || 360), B = Math.max(A, Number(d?.maxWidth) || 900);
  let X = Math.min(B, Math.max(A, Number(d?.width) || 420));
  const v = () => {
    if (r.style.display = "flex", r.style.flexDirection = "column", k.style.minWidth = "0", k.style.minHeight = "0", k.style.display = "flex", k.style.flexDirection = "column", h === "page") {
      r.dataset.ekdpPage = o, delete r.dataset.ekdpSplit, p.hidden = !0, p.style.display = "none", m.hidden = !0, m.style.display = "none", k.style.flex = "1 1 auto", k.style.width = "100%";
      return;
    }
    r.dataset.ekdpSplit = o, delete r.dataset.ekdpPage, p.hidden = !1, p.style.flex = "1 1 auto", p.style.minWidth = "0", p.style.minHeight = "0", p.style.display = "flex", p.style.flexDirection = "column", m.hidden = !1, m.style.removeProperty("display"), k.style.flex = "0 0 auto", k.style.width = X + "px";
  };
  v();
  let b = null;
  const E = (F) => {
    if (!b) return;
    const D = b.startWidth - (F.clientX - b.startX);
    X = Math.min(B, Math.max(A, D)), v();
  }, T = () => {
    b = null, m.classList.remove("dragging"), f && (f.removeEventListener("pointermove", E, !0), f.removeEventListener("pointerup", T, !0));
  }, U = (F) => {
    h !== "page" && (F.preventDefault(), b = { startX: F.clientX, startWidth: X }, m.classList.add("dragging"), f && (f.addEventListener("pointermove", E, !0), f.addEventListener("pointerup", T, !0)));
  }, N = (F) => {
    h !== "page" && (F.key !== "ArrowLeft" && F.key !== "ArrowRight" || (F.preventDefault(), X = Math.min(B, Math.max(A, X + (F.key === "ArrowLeft" ? 24 : -24))), v()));
  };
  h === "split" && (m.addEventListener("pointerdown", U), m.addEventListener("keydown", N));
  let C = !1, z;
  const $ = () => {
    if (!C) {
      C = !0, T(), h === "split" && (m.removeEventListener("pointerdown", U), m.removeEventListener("keydown", N)), _S(z);
      for (const F of w)
        F.parentNode === p && (y.parentNode === r ? r.insertBefore(F, y) : r.append(F));
      y.remove(), r.style.removeProperty("display"), r.style.removeProperty("flex-direction"), S && (r.style.display = S), x && (r.style.flexDirection = x), delete r.dataset.ekdpSplit, delete r.dataset.ekdpPage, so.get(r) === $ && so.delete(r);
    }
  };
  so.set(r, $);
  try {
    z = d.render(k);
  } catch (F) {
    throw $(), F;
  }
  return {
    setWidth(F) {
      C || h === "page" || (X = Math.min(B, Math.max(A, Number(F) || X)), v());
    },
    width: () => X,
    dispose: $
  };
}
async function JS(a, i = "activate") {
  if (!a.trim())
    throw new Error("插件入口是空文件");
  const r = URL.createObjectURL(new Blob([a], { type: "text/javascript" }));
  try {
    const o = await import(
      /* @vite-ignore */
      r
    );
    if (typeof o[i] != "function")
      throw new Error(`插件入口没有导出 ${i}(ctx)`);
    return o;
  } finally {
    URL.revokeObjectURL(r);
  }
}
function WS(a) {
  const i = a.trim();
  if (!i || i.includes("\\") || i.startsWith("/") || i.includes("://") || i.includes(".."))
    throw new Error("插件入口必须是插件目录内的相对路径");
  return i;
}
const CS = /* @__PURE__ */ new Set([
  "run_failed",
  "preflight_failed",
  "run_skipped"
]), DS = "kimi-web.notify-enabled", RS = "kimi-web.notify-sound";
function Fg(a, i) {
  try {
    const o = a?.querySelector?.("#app")?.__vue_app__?.config?.globalProperties?.$pinia?._s?.get("kimi.notifications");
    if (!o) return null;
    const d = o[i];
    return typeof d == "boolean" ? d : d && typeof d == "object" && typeof d.value == "boolean" ? d.value : null;
  } catch {
    return null;
  }
}
function Jg(a, i, r) {
  try {
    const o = a?.getItem?.(i);
    return o == null ? r : o === "1" || o === "true";
  } catch {
    return r;
  }
}
function MS(a, i) {
  const r = Fg(a, "notifyEnabled");
  return r !== null ? r : Jg(i, DS, !0);
}
function OS(a, i) {
  const r = Fg(a, "notifySound");
  return r !== null ? r : Jg(i, RS, !0);
}
function LS(a, i) {
  if (!a || typeof a != "object")
    return { allowed: !1, reason: "empty_payload", tag: "" };
  const r = typeof a.eventKind == "string" ? a.eventKind : "";
  if (!CS.has(r))
    return { allowed: !1, reason: "covered_by_official_or_unknown", tag: "" };
  if (!i.officialEnabled)
    return { allowed: !1, reason: "official_notifications_disabled", tag: "" };
  const o = a.tag || (a.runId ? `ekd-sched-${a.runId}` : "");
  return o && i.seenTags?.has(o) ? { allowed: !1, reason: "duplicate", tag: o } : { allowed: !0, tag: o };
}
function ew(a, i = {}) {
  const r = i.document ?? (typeof document < "u" ? document : null), o = i.storage ?? (typeof globalThis < "u" && "localStorage" in globalThis ? globalThis.localStorage : null), d = MS(r, o), f = LS(a, { officialEnabled: d, seenTags: i.seenTags });
  if (!f.allowed || !a)
    return { shown: !1, reason: f.reason };
  const h = i.NotificationCtor ?? (typeof Notification < "u" ? Notification : null);
  if (!h)
    return { shown: !1, reason: "notification_api_unavailable" };
  if (h.permission !== "granted")
    return { shown: !1, reason: `permission_${h.permission}` };
  const y = OS(r, o);
  try {
    const p = new h(a.title || "KimiCode+ 定时任务", {
      body: a.body || "",
      tag: f.tag || void 0,
      silent: !y
    });
    if (f.tag && i.seenTags && (i.seenTags.add(f.tag), i.seenTags.size > 200)) {
      const m = i.seenTags.values().next().value;
      m && i.seenTags.delete(m);
    }
    return p.onclick = () => {
      try {
        i.showWindow?.(), i.focusWindow?.();
      } catch {
      }
      a.sessionId && i.openSession ? i.openSession(a.sessionId) : i.openRuns && i.openRuns({ taskId: a.taskId || "", runId: a.runId || "" });
      try {
        p.close?.();
      } catch {
      }
    }, { shown: !0, tag: f.tag };
  } catch {
    return { shown: !1, reason: "notification_construct_failed" };
  }
}
const zS = Bx;
function US(a, i = {}) {
  return Mg(a, {
    cssText: i.cssText ?? zS,
    theme: i.theme ?? qg
  });
}
function BS({ host: a, children: i }) {
  const r = O.useMemo(() => ({ host: a }), [a]);
  return /* @__PURE__ */ s.jsx(_v.Provider, { value: r, children: i });
}
const io = /* @__PURE__ */ new WeakMap();
let ro = 0;
function IS(a, i) {
  ro += 1, am(a, i);
  let r = !1;
  return () => {
    r || (r = !0, ro -= 1, ro <= 0 && (ro = 0, am(null)));
  };
}
function qS(a, i, r) {
  const o = typeof window.matchMedia == "function" ? window.matchMedia("(prefers-color-scheme: dark)") : null, d = () => {
    const f = dm(
      r ?? i.documentElement.dataset.colorScheme ?? i.documentElement.dataset.theme
    );
    a.dataset.colorScheme = f === "system" ? o?.matches === !0 ? "dark" : "light" : f;
  };
  return d(), r && dm(r) !== "system" ? () => {
  } : ho(i, d).dispose;
}
const HS = ["core:read", "settings:write", "models:read", "usage:read", "usage:write", "plugins:read", "plugins:write", "credentials:read", "credentials:write", "update:read", "update:write"];
function tw(a, i, r) {
  io.get(a)?.unmount();
  const o = a.shadowRoot ?? a.attachShadow({ mode: "open" });
  o.replaceChildren();
  const d = GS(r), f = r.stylesheetText?.includes(".ekdp-kit-btn") ? null : US(o), h = document.createElement("div");
  h.className = `ekd-root ekd-surface ekd-surface-${i}`;
  const y = qS(h, a.ownerDocument, r.colorScheme);
  o.append(d, h), i === "sessions" && a.setAttribute("data-ekdp-thinking-root", "");
  const m = i === "settings" || i.startsWith("settings-") ? IS(Mv(r.host), HS) : null, k = uv.createRoot(h), w = (A) => /* @__PURE__ */ s.jsx(BS, { host: r.host, children: A });
  i === "sessions" ? k.render(w(/* @__PURE__ */ s.jsx(Ox, { host: r.host, initialExtraIds: r.initialExtraIds ?? [], onNativeRestore: r.onNativeRestore ?? (() => r.host.close()) }))) : i === "settings-plugins" ? k.render(w(/* @__PURE__ */ s.jsx(Sg, { host: r.host }))) : k.render(w(/* @__PURE__ */ s.jsx(Ov, { children: /* @__PURE__ */ s.jsx(lx, { host: r.host }) })));
  let S = !0;
  const x = {
    updateContext: () => {
    },
    unmount: () => {
      S && (S = !1, i === "sessions" && a.removeAttribute("data-ekdp-thinking-root"), y(), k.unmount(), h.remove(), d.remove(), f?.dispose(), io.get(a) === x && io.delete(a), m?.());
    }
  };
  return io.set(a, x), x;
}
function GS(a) {
  if (a.stylesheetText) {
    const r = document.createElement("style");
    return r.textContent = Nv(a.stylesheetText, a.assetBaseURL), r;
  }
  const i = document.createElement("link");
  return i.rel = "stylesheet", i.href = a.stylesheetURL, i;
}
export {
  CS as ALLOWED_SCHEDULER_NOTIFY_EVENTS,
  m0 as DARK_THEME_TOKENS,
  pS as DEFAULT_FAULT_LIMIT,
  fS as DEFAULT_FAULT_WINDOW_MS,
  Km as KIT_STYLE_ATTRIBUTE,
  h0 as LIGHT_THEME_TOKENS,
  hS as PASSIVE_REFUSAL_CODES,
  gS as PluginFaultBreaker,
  $x as SANDBOX_ATTR,
  Xx as SANDBOX_CSP,
  j0 as SETTINGS_SLOT_SECTIONS,
  zS as UI_KIT_STYLES,
  c0 as buildSandboxSrcdoc,
  Mv as createCoreTransport,
  YS as createDOMContractState,
  PS as createEntryMountManager,
  Dv as createEventChannel,
  yS as createFaultBreaker,
  VS as createNativeHost,
  QS as createPluginRuntime,
  p0 as createSandboxPluginModule,
  ZS as createSchemaSettingsModule,
  Og as createUIKit,
  qg as defaultTheme,
  Qk as detectSidebarMode,
  ew as dispatchSchedulerNotification,
  v0 as ensureFloatingLayer,
  US as ensureUIKitStyles,
  nx as evaluateDOMContracts,
  Fk as findAccountMenuAnchor,
  $S as findChatHeaderTail,
  Jk as findComposerToolbarAnchor,
  dd as findOfficialSettingsPanel,
  Mm as findOfficialSettingsSection,
  Ag as findOfficialSettingsTab,
  Wk as findProviderFormAnchor,
  jg as findRightPanelContainers,
  od as findSessionInfoAside,
  wg as findSessionInfoAvailableContainers,
  KS as findSessionInfoKeepAliveAnchor,
  cd as findSettingsDialogParts,
  Pk as findSidebarFooter,
  Ng as findSidebarNewChatButtons,
  XS as findSidebarToggleButton,
  Eg as hasActiveSettingsSubpage,
  MS as isOfficialNotificationEnabled,
  OS as isOfficialNotificationSoundEnabled,
  ud as isOfficialSettingsTabSelected,
  mS as isPassiveRefusal,
  JS as loadPluginModule,
  FS as mountMainAreaSurface,
  d0 as mountSandboxFrame,
  tw as mountSurface,
  WS as pluginEntryPath,
  Pg as renderSchemaSettings,
  Rs as resolveOfficialTexts,
  ex as resolveSettingsSlotTarget,
  wS as shouldActivateOnStartup,
  LS as shouldDispatchSchedulerNotification
};
