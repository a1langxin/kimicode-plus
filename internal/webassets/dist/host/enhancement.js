var bu = { exports: {} }, ji = {};
var Yh;
function Gb() {
  if (Yh) return ji;
  Yh = 1;
  var a = /* @__PURE__ */ Symbol.for("react.transitional.element"), i = /* @__PURE__ */ Symbol.for("react.fragment");
  function o(c, d, f) {
    var h = null;
    if (f !== void 0 && (h = "" + f), d.key !== void 0 && (h = "" + d.key), "key" in d) {
      f = {};
      for (var y in d)
        y !== "key" && (f[y] = d[y]);
    } else f = d;
    return d = f.ref, {
      $$typeof: a,
      type: c,
      key: h,
      ref: d !== void 0 ? d : null,
      props: f
    };
  }
  return ji.Fragment = i, ji.jsx = o, ji.jsxs = o, ji;
}
var Kh;
function Vb() {
  return Kh || (Kh = 1, bu.exports = Gb()), bu.exports;
}
var s = Vb(), vu = { exports: {} }, Ti = {}, ku = { exports: {} }, xu = {};
var $h;
function Yb() {
  return $h || ($h = 1, (function(a) {
    function i(L, Y) {
      var X = L.length;
      L.push(Y);
      e: for (; 0 < X; ) {
        var we = X - 1 >>> 1, Re = L[we];
        if (0 < d(Re, Y))
          L[we] = Y, L[X] = Re, X = we;
        else break e;
      }
    }
    function o(L) {
      return L.length === 0 ? null : L[0];
    }
    function c(L) {
      if (L.length === 0) return null;
      var Y = L[0], X = L.pop();
      if (X !== Y) {
        L[0] = X;
        e: for (var we = 0, Re = L.length, C = Re >>> 1; we < C; ) {
          var I = 2 * (we + 1) - 1, le = L[I], ee = I + 1, $ = L[ee];
          if (0 > d(le, X))
            ee < Re && 0 > d($, le) ? (L[we] = $, L[ee] = X, we = ee) : (L[we] = le, L[I] = X, we = I);
          else if (ee < Re && 0 > d($, X))
            L[we] = $, L[ee] = X, we = ee;
          else break e;
        }
      }
      return Y;
    }
    function d(L, Y) {
      var X = L.sortIndex - Y.sortIndex;
      return X !== 0 ? X : L.id - Y.id;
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
    var m = [], g = [], w = 1, A = null, k = 3, S = !1, E = !1, q = !1, W = !1, v = typeof setTimeout == "function" ? setTimeout : null, j = typeof clearTimeout == "function" ? clearTimeout : null, R = typeof setImmediate < "u" ? setImmediate : null;
    function x(L) {
      for (var Y = o(g); Y !== null; ) {
        if (Y.callback === null) c(g);
        else if (Y.startTime <= L)
          c(g), Y.sortIndex = Y.expirationTime, i(m, Y);
        else break;
        Y = o(g);
      }
    }
    function B(L) {
      if (q = !1, x(L), !E)
        if (o(m) !== null)
          E = !0, M || (M = !0, J());
        else {
          var Y = o(g);
          Y !== null && ye(B, Y.startTime - L);
        }
    }
    var M = !1, G = -1, F = 5, de = -1;
    function re() {
      return W ? !0 : !(a.unstable_now() - de < F);
    }
    function U() {
      if (W = !1, M) {
        var L = a.unstable_now();
        de = L;
        var Y = !0;
        try {
          e: {
            E = !1, q && (q = !1, j(G), G = -1), S = !0;
            var X = k;
            try {
              t: {
                for (x(L), A = o(m); A !== null && !(A.expirationTime > L && re()); ) {
                  var we = A.callback;
                  if (typeof we == "function") {
                    A.callback = null, k = A.priorityLevel;
                    var Re = we(
                      A.expirationTime <= L
                    );
                    if (L = a.unstable_now(), typeof Re == "function") {
                      A.callback = Re, x(L), Y = !0;
                      break t;
                    }
                    A === o(m) && c(m), x(L);
                  } else c(m);
                  A = o(m);
                }
                if (A !== null) Y = !0;
                else {
                  var C = o(g);
                  C !== null && ye(
                    B,
                    C.startTime - L
                  ), Y = !1;
                }
              }
              break e;
            } finally {
              A = null, k = X, S = !1;
            }
            Y = void 0;
          }
        } finally {
          Y ? J() : M = !1;
        }
      }
    }
    var J;
    if (typeof R == "function")
      J = function() {
        R(U);
      };
    else if (typeof MessageChannel < "u") {
      var se = new MessageChannel(), ce = se.port2;
      se.port1.onmessage = U, J = function() {
        ce.postMessage(null);
      };
    } else
      J = function() {
        v(U, 0);
      };
    function ye(L, Y) {
      G = v(function() {
        L(a.unstable_now());
      }, Y);
    }
    a.unstable_IdlePriority = 5, a.unstable_ImmediatePriority = 1, a.unstable_LowPriority = 4, a.unstable_NormalPriority = 3, a.unstable_Profiling = null, a.unstable_UserBlockingPriority = 2, a.unstable_cancelCallback = function(L) {
      L.callback = null;
    }, a.unstable_forceFrameRate = function(L) {
      0 > L || 125 < L ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : F = 0 < L ? Math.floor(1e3 / L) : 5;
    }, a.unstable_getCurrentPriorityLevel = function() {
      return k;
    }, a.unstable_next = function(L) {
      switch (k) {
        case 1:
        case 2:
        case 3:
          var Y = 3;
          break;
        default:
          Y = k;
      }
      var X = k;
      k = Y;
      try {
        return L();
      } finally {
        k = X;
      }
    }, a.unstable_requestPaint = function() {
      W = !0;
    }, a.unstable_runWithPriority = function(L, Y) {
      switch (L) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          L = 3;
      }
      var X = k;
      k = L;
      try {
        return Y();
      } finally {
        k = X;
      }
    }, a.unstable_scheduleCallback = function(L, Y, X) {
      var we = a.unstable_now();
      switch (typeof X == "object" && X !== null ? (X = X.delay, X = typeof X == "number" && 0 < X ? we + X : we) : X = we, L) {
        case 1:
          var Re = -1;
          break;
        case 2:
          Re = 250;
          break;
        case 5:
          Re = 1073741823;
          break;
        case 4:
          Re = 1e4;
          break;
        default:
          Re = 5e3;
      }
      return Re = X + Re, L = {
        id: w++,
        callback: Y,
        priorityLevel: L,
        startTime: X,
        expirationTime: Re,
        sortIndex: -1
      }, X > we ? (L.sortIndex = X, i(g, L), o(m) === null && L === o(g) && (q ? (j(G), G = -1) : q = !0, ye(B, X - we))) : (L.sortIndex = Re, i(m, L), E || S || (E = !0, M || (M = !0, J()))), L;
    }, a.unstable_shouldYield = re, a.unstable_wrapCallback = function(L) {
      var Y = k;
      return function() {
        var X = k;
        k = Y;
        try {
          return L.apply(this, arguments);
        } finally {
          k = X;
        }
      };
    };
  })(xu)), xu;
}
var Xh;
function Kb() {
  return Xh || (Xh = 1, ku.exports = Yb()), ku.exports;
}
var Su = { exports: {} }, nt = {};
var Zh;
function $b() {
  if (Zh) return nt;
  Zh = 1;
  var a = /* @__PURE__ */ Symbol.for("react.transitional.element"), i = /* @__PURE__ */ Symbol.for("react.portal"), o = /* @__PURE__ */ Symbol.for("react.fragment"), c = /* @__PURE__ */ Symbol.for("react.strict_mode"), d = /* @__PURE__ */ Symbol.for("react.profiler"), f = /* @__PURE__ */ Symbol.for("react.consumer"), h = /* @__PURE__ */ Symbol.for("react.context"), y = /* @__PURE__ */ Symbol.for("react.forward_ref"), m = /* @__PURE__ */ Symbol.for("react.suspense"), g = /* @__PURE__ */ Symbol.for("react.memo"), w = /* @__PURE__ */ Symbol.for("react.lazy"), A = /* @__PURE__ */ Symbol.for("react.activity"), k = Symbol.iterator;
  function S(C) {
    return C === null || typeof C != "object" ? null : (C = k && C[k] || C["@@iterator"], typeof C == "function" ? C : null);
  }
  var E = {
    isMounted: function() {
      return !1;
    },
    enqueueForceUpdate: function() {
    },
    enqueueReplaceState: function() {
    },
    enqueueSetState: function() {
    }
  }, q = Object.assign, W = {};
  function v(C, I, le) {
    this.props = C, this.context = I, this.refs = W, this.updater = le || E;
  }
  v.prototype.isReactComponent = {}, v.prototype.setState = function(C, I) {
    if (typeof C != "object" && typeof C != "function" && C != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, C, I, "setState");
  }, v.prototype.forceUpdate = function(C) {
    this.updater.enqueueForceUpdate(this, C, "forceUpdate");
  };
  function j() {
  }
  j.prototype = v.prototype;
  function R(C, I, le) {
    this.props = C, this.context = I, this.refs = W, this.updater = le || E;
  }
  var x = R.prototype = new j();
  x.constructor = R, q(x, v.prototype), x.isPureReactComponent = !0;
  var B = Array.isArray;
  function M() {
  }
  var G = { H: null, A: null, T: null, S: null }, F = Object.prototype.hasOwnProperty;
  function de(C, I, le) {
    var ee = le.ref;
    return {
      $$typeof: a,
      type: C,
      key: I,
      ref: ee !== void 0 ? ee : null,
      props: le
    };
  }
  function re(C, I) {
    return de(C.type, I, C.props);
  }
  function U(C) {
    return typeof C == "object" && C !== null && C.$$typeof === a;
  }
  function J(C) {
    var I = { "=": "=0", ":": "=2" };
    return "$" + C.replace(/[=:]/g, function(le) {
      return I[le];
    });
  }
  var se = /\/+/g;
  function ce(C, I) {
    return typeof C == "object" && C !== null && C.key != null ? J("" + C.key) : I.toString(36);
  }
  function ye(C) {
    switch (C.status) {
      case "fulfilled":
        return C.value;
      case "rejected":
        throw C.reason;
      default:
        switch (typeof C.status == "string" ? C.then(M, M) : (C.status = "pending", C.then(
          function(I) {
            C.status === "pending" && (C.status = "fulfilled", C.value = I);
          },
          function(I) {
            C.status === "pending" && (C.status = "rejected", C.reason = I);
          }
        )), C.status) {
          case "fulfilled":
            return C.value;
          case "rejected":
            throw C.reason;
        }
    }
    throw C;
  }
  function L(C, I, le, ee, $) {
    var ke = typeof C;
    (ke === "undefined" || ke === "boolean") && (C = null);
    var Oe = !1;
    if (C === null) Oe = !0;
    else
      switch (ke) {
        case "bigint":
        case "string":
        case "number":
          Oe = !0;
          break;
        case "object":
          switch (C.$$typeof) {
            case a:
            case i:
              Oe = !0;
              break;
            case w:
              return Oe = C._init, L(
                Oe(C._payload),
                I,
                le,
                ee,
                $
              );
          }
      }
    if (Oe)
      return $ = $(C), Oe = ee === "" ? "." + ce(C, 0) : ee, B($) ? (le = "", Oe != null && (le = Oe.replace(se, "$&/") + "/"), L($, I, le, "", function(Fe) {
        return Fe;
      })) : $ != null && (U($) && ($ = re(
        $,
        le + ($.key == null || C && C.key === $.key ? "" : ("" + $.key).replace(
          se,
          "$&/"
        ) + "/") + Oe
      )), I.push($)), 1;
    Oe = 0;
    var ie = ee === "" ? "." : ee + ":";
    if (B(C))
      for (var He = 0; He < C.length; He++)
        ee = C[He], ke = ie + ce(ee, He), Oe += L(
          ee,
          I,
          le,
          ke,
          $
        );
    else if (He = S(C), typeof He == "function")
      for (C = He.call(C), He = 0; !(ee = C.next()).done; )
        ee = ee.value, ke = ie + ce(ee, He++), Oe += L(
          ee,
          I,
          le,
          ke,
          $
        );
    else if (ke === "object") {
      if (typeof C.then == "function")
        return L(
          ye(C),
          I,
          le,
          ee,
          $
        );
      throw I = String(C), Error(
        "Objects are not valid as a React child (found: " + (I === "[object Object]" ? "object with keys {" + Object.keys(C).join(", ") + "}" : I) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return Oe;
  }
  function Y(C, I, le) {
    if (C == null) return C;
    var ee = [], $ = 0;
    return L(C, ee, "", "", function(ke) {
      return I.call(le, ke, $++);
    }), ee;
  }
  function X(C) {
    if (C._status === -1) {
      var I = C._result;
      I = I(), I.then(
        function(le) {
          (C._status === 0 || C._status === -1) && (C._status = 1, C._result = le);
        },
        function(le) {
          (C._status === 0 || C._status === -1) && (C._status = 2, C._result = le);
        }
      ), C._status === -1 && (C._status = 0, C._result = I);
    }
    if (C._status === 1) return C._result.default;
    throw C._result;
  }
  var we = typeof reportError == "function" ? reportError : function(C) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var I = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof C == "object" && C !== null && typeof C.message == "string" ? String(C.message) : String(C),
        error: C
      });
      if (!window.dispatchEvent(I)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", C);
      return;
    }
    console.error(C);
  }, Re = {
    map: Y,
    forEach: function(C, I, le) {
      Y(
        C,
        function() {
          I.apply(this, arguments);
        },
        le
      );
    },
    count: function(C) {
      var I = 0;
      return Y(C, function() {
        I++;
      }), I;
    },
    toArray: function(C) {
      return Y(C, function(I) {
        return I;
      }) || [];
    },
    only: function(C) {
      if (!U(C))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return C;
    }
  };
  return nt.Activity = A, nt.Children = Re, nt.Component = v, nt.Fragment = o, nt.Profiler = d, nt.PureComponent = R, nt.StrictMode = c, nt.Suspense = m, nt.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = G, nt.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(C) {
      return G.H.useMemoCache(C);
    }
  }, nt.cache = function(C) {
    return function() {
      return C.apply(null, arguments);
    };
  }, nt.cacheSignal = function() {
    return null;
  }, nt.cloneElement = function(C, I, le) {
    if (C == null)
      throw Error(
        "The argument must be a React element, but you passed " + C + "."
      );
    var ee = q({}, C.props), $ = C.key;
    if (I != null)
      for (ke in I.key !== void 0 && ($ = "" + I.key), I)
        !F.call(I, ke) || ke === "key" || ke === "__self" || ke === "__source" || ke === "ref" && I.ref === void 0 || (ee[ke] = I[ke]);
    var ke = arguments.length - 2;
    if (ke === 1) ee.children = le;
    else if (1 < ke) {
      for (var Oe = Array(ke), ie = 0; ie < ke; ie++)
        Oe[ie] = arguments[ie + 2];
      ee.children = Oe;
    }
    return de(C.type, $, ee);
  }, nt.createContext = function(C) {
    return C = {
      $$typeof: h,
      _currentValue: C,
      _currentValue2: C,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, C.Provider = C, C.Consumer = {
      $$typeof: f,
      _context: C
    }, C;
  }, nt.createElement = function(C, I, le) {
    var ee, $ = {}, ke = null;
    if (I != null)
      for (ee in I.key !== void 0 && (ke = "" + I.key), I)
        F.call(I, ee) && ee !== "key" && ee !== "__self" && ee !== "__source" && ($[ee] = I[ee]);
    var Oe = arguments.length - 2;
    if (Oe === 1) $.children = le;
    else if (1 < Oe) {
      for (var ie = Array(Oe), He = 0; He < Oe; He++)
        ie[He] = arguments[He + 2];
      $.children = ie;
    }
    if (C && C.defaultProps)
      for (ee in Oe = C.defaultProps, Oe)
        $[ee] === void 0 && ($[ee] = Oe[ee]);
    return de(C, ke, $);
  }, nt.createRef = function() {
    return { current: null };
  }, nt.forwardRef = function(C) {
    return { $$typeof: y, render: C };
  }, nt.isValidElement = U, nt.lazy = function(C) {
    return {
      $$typeof: w,
      _payload: { _status: -1, _result: C },
      _init: X
    };
  }, nt.memo = function(C, I) {
    return {
      $$typeof: g,
      type: C,
      compare: I === void 0 ? null : I
    };
  }, nt.startTransition = function(C) {
    var I = G.T, le = {};
    G.T = le;
    try {
      var ee = C(), $ = G.S;
      $ !== null && $(le, ee), typeof ee == "object" && ee !== null && typeof ee.then == "function" && ee.then(M, we);
    } catch (ke) {
      we(ke);
    } finally {
      I !== null && le.types !== null && (I.types = le.types), G.T = I;
    }
  }, nt.unstable_useCacheRefresh = function() {
    return G.H.useCacheRefresh();
  }, nt.use = function(C) {
    return G.H.use(C);
  }, nt.useActionState = function(C, I, le) {
    return G.H.useActionState(C, I, le);
  }, nt.useCallback = function(C, I) {
    return G.H.useCallback(C, I);
  }, nt.useContext = function(C) {
    return G.H.useContext(C);
  }, nt.useDebugValue = function() {
  }, nt.useDeferredValue = function(C, I) {
    return G.H.useDeferredValue(C, I);
  }, nt.useEffect = function(C, I) {
    return G.H.useEffect(C, I);
  }, nt.useEffectEvent = function(C) {
    return G.H.useEffectEvent(C);
  }, nt.useId = function() {
    return G.H.useId();
  }, nt.useImperativeHandle = function(C, I, le) {
    return G.H.useImperativeHandle(C, I, le);
  }, nt.useInsertionEffect = function(C, I) {
    return G.H.useInsertionEffect(C, I);
  }, nt.useLayoutEffect = function(C, I) {
    return G.H.useLayoutEffect(C, I);
  }, nt.useMemo = function(C, I) {
    return G.H.useMemo(C, I);
  }, nt.useOptimistic = function(C, I) {
    return G.H.useOptimistic(C, I);
  }, nt.useReducer = function(C, I, le) {
    return G.H.useReducer(C, I, le);
  }, nt.useRef = function(C) {
    return G.H.useRef(C);
  }, nt.useState = function(C) {
    return G.H.useState(C);
  }, nt.useSyncExternalStore = function(C, I, le) {
    return G.H.useSyncExternalStore(
      C,
      I,
      le
    );
  }, nt.useTransition = function() {
    return G.H.useTransition();
  }, nt.version = "19.2.9", nt;
}
var Qh;
function ld() {
  return Qh || (Qh = 1, Su.exports = $b()), Su.exports;
}
var wu = { exports: {} }, On = {};
var Ph;
function Xb() {
  if (Ph) return On;
  Ph = 1;
  var a = ld();
  function i(m) {
    var g = "https://react.dev/errors/" + m;
    if (1 < arguments.length) {
      g += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var w = 2; w < arguments.length; w++)
        g += "&args[]=" + encodeURIComponent(arguments[w]);
    }
    return "Minified React error #" + m + "; visit " + g + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function o() {
  }
  var c = {
    d: {
      f: o,
      r: function() {
        throw Error(i(522));
      },
      D: o,
      C: o,
      L: o,
      m: o,
      X: o,
      S: o,
      M: o
    },
    p: 0,
    findDOMNode: null
  }, d = /* @__PURE__ */ Symbol.for("react.portal");
  function f(m, g, w) {
    var A = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: d,
      key: A == null ? null : "" + A,
      children: m,
      containerInfo: g,
      implementation: w
    };
  }
  var h = a.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function y(m, g) {
    if (m === "font") return "";
    if (typeof g == "string")
      return g === "use-credentials" ? g : "";
  }
  return On.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = c, On.createPortal = function(m, g) {
    var w = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!g || g.nodeType !== 1 && g.nodeType !== 9 && g.nodeType !== 11)
      throw Error(i(299));
    return f(m, g, null, w);
  }, On.flushSync = function(m) {
    var g = h.T, w = c.p;
    try {
      if (h.T = null, c.p = 2, m) return m();
    } finally {
      h.T = g, c.p = w, c.d.f();
    }
  }, On.preconnect = function(m, g) {
    typeof m == "string" && (g ? (g = g.crossOrigin, g = typeof g == "string" ? g === "use-credentials" ? g : "" : void 0) : g = null, c.d.C(m, g));
  }, On.prefetchDNS = function(m) {
    typeof m == "string" && c.d.D(m);
  }, On.preinit = function(m, g) {
    if (typeof m == "string" && g && typeof g.as == "string") {
      var w = g.as, A = y(w, g.crossOrigin), k = typeof g.integrity == "string" ? g.integrity : void 0, S = typeof g.fetchPriority == "string" ? g.fetchPriority : void 0;
      w === "style" ? c.d.S(
        m,
        typeof g.precedence == "string" ? g.precedence : void 0,
        {
          crossOrigin: A,
          integrity: k,
          fetchPriority: S
        }
      ) : w === "script" && c.d.X(m, {
        crossOrigin: A,
        integrity: k,
        fetchPriority: S,
        nonce: typeof g.nonce == "string" ? g.nonce : void 0
      });
    }
  }, On.preinitModule = function(m, g) {
    if (typeof m == "string")
      if (typeof g == "object" && g !== null) {
        if (g.as == null || g.as === "script") {
          var w = y(
            g.as,
            g.crossOrigin
          );
          c.d.M(m, {
            crossOrigin: w,
            integrity: typeof g.integrity == "string" ? g.integrity : void 0,
            nonce: typeof g.nonce == "string" ? g.nonce : void 0
          });
        }
      } else g == null && c.d.M(m);
  }, On.preload = function(m, g) {
    if (typeof m == "string" && typeof g == "object" && g !== null && typeof g.as == "string") {
      var w = g.as, A = y(w, g.crossOrigin);
      c.d.L(m, w, {
        crossOrigin: A,
        integrity: typeof g.integrity == "string" ? g.integrity : void 0,
        nonce: typeof g.nonce == "string" ? g.nonce : void 0,
        type: typeof g.type == "string" ? g.type : void 0,
        fetchPriority: typeof g.fetchPriority == "string" ? g.fetchPriority : void 0,
        referrerPolicy: typeof g.referrerPolicy == "string" ? g.referrerPolicy : void 0,
        imageSrcSet: typeof g.imageSrcSet == "string" ? g.imageSrcSet : void 0,
        imageSizes: typeof g.imageSizes == "string" ? g.imageSizes : void 0,
        media: typeof g.media == "string" ? g.media : void 0
      });
    }
  }, On.preloadModule = function(m, g) {
    if (typeof m == "string")
      if (g) {
        var w = y(g.as, g.crossOrigin);
        c.d.m(m, {
          as: typeof g.as == "string" && g.as !== "script" ? g.as : void 0,
          crossOrigin: w,
          integrity: typeof g.integrity == "string" ? g.integrity : void 0
        });
      } else c.d.m(m);
  }, On.requestFormReset = function(m) {
    c.d.r(m);
  }, On.unstable_batchedUpdates = function(m, g) {
    return m(g);
  }, On.useFormState = function(m, g, w) {
    return h.H.useFormState(m, g, w);
  }, On.useFormStatus = function() {
    return h.H.useHostTransitionStatus();
  }, On.version = "19.2.9", On;
}
var Fh;
function Zb() {
  if (Fh) return wu.exports;
  Fh = 1;
  function a() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (i) {
        console.error(i);
      }
  }
  return a(), wu.exports = Xb(), wu.exports;
}
var Jh;
function Qb() {
  if (Jh) return Ti;
  Jh = 1;
  var a = Kb(), i = ld(), o = Zb();
  function c(e) {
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
  function m(e) {
    if (f(e) !== e)
      throw Error(c(188));
  }
  function g(e) {
    var t = e.alternate;
    if (!t) {
      if (t = f(e), t === null) throw Error(c(188));
      return t !== e ? null : e;
    }
    for (var n = e, l = t; ; ) {
      var r = n.return;
      if (r === null) break;
      var u = r.alternate;
      if (u === null) {
        if (l = r.return, l !== null) {
          n = l;
          continue;
        }
        break;
      }
      if (r.child === u.child) {
        for (u = r.child; u; ) {
          if (u === n) return m(r), e;
          if (u === l) return m(r), t;
          u = u.sibling;
        }
        throw Error(c(188));
      }
      if (n.return !== l.return) n = r, l = u;
      else {
        for (var p = !1, b = r.child; b; ) {
          if (b === n) {
            p = !0, n = r, l = u;
            break;
          }
          if (b === l) {
            p = !0, l = r, n = u;
            break;
          }
          b = b.sibling;
        }
        if (!p) {
          for (b = u.child; b; ) {
            if (b === n) {
              p = !0, n = u, l = r;
              break;
            }
            if (b === l) {
              p = !0, l = u, n = r;
              break;
            }
            b = b.sibling;
          }
          if (!p) throw Error(c(189));
        }
      }
      if (n.alternate !== l) throw Error(c(190));
    }
    if (n.tag !== 3) throw Error(c(188));
    return n.stateNode.current === n ? e : t;
  }
  function w(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e;
    for (e = e.child; e !== null; ) {
      if (t = w(e), t !== null) return t;
      e = e.sibling;
    }
    return null;
  }
  var A = Object.assign, k = /* @__PURE__ */ Symbol.for("react.element"), S = /* @__PURE__ */ Symbol.for("react.transitional.element"), E = /* @__PURE__ */ Symbol.for("react.portal"), q = /* @__PURE__ */ Symbol.for("react.fragment"), W = /* @__PURE__ */ Symbol.for("react.strict_mode"), v = /* @__PURE__ */ Symbol.for("react.profiler"), j = /* @__PURE__ */ Symbol.for("react.consumer"), R = /* @__PURE__ */ Symbol.for("react.context"), x = /* @__PURE__ */ Symbol.for("react.forward_ref"), B = /* @__PURE__ */ Symbol.for("react.suspense"), M = /* @__PURE__ */ Symbol.for("react.suspense_list"), G = /* @__PURE__ */ Symbol.for("react.memo"), F = /* @__PURE__ */ Symbol.for("react.lazy"), de = /* @__PURE__ */ Symbol.for("react.activity"), re = /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel"), U = Symbol.iterator;
  function J(e) {
    return e === null || typeof e != "object" ? null : (e = U && e[U] || e["@@iterator"], typeof e == "function" ? e : null);
  }
  var se = /* @__PURE__ */ Symbol.for("react.client.reference");
  function ce(e) {
    if (e == null) return null;
    if (typeof e == "function")
      return e.$$typeof === se ? null : e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case q:
        return "Fragment";
      case v:
        return "Profiler";
      case W:
        return "StrictMode";
      case B:
        return "Suspense";
      case M:
        return "SuspenseList";
      case de:
        return "Activity";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case E:
          return "Portal";
        case R:
          return e.displayName || "Context";
        case j:
          return (e._context.displayName || "Context") + ".Consumer";
        case x:
          var t = e.render;
          return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
        case G:
          return t = e.displayName || null, t !== null ? t : ce(e.type) || "Memo";
        case F:
          t = e._payload, e = e._init;
          try {
            return ce(e(t));
          } catch {
          }
      }
    return null;
  }
  var ye = Array.isArray, L = i.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, Y = o.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, X = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, we = [], Re = -1;
  function C(e) {
    return { current: e };
  }
  function I(e) {
    0 > Re || (e.current = we[Re], we[Re] = null, Re--);
  }
  function le(e, t) {
    Re++, we[Re] = e.current, e.current = t;
  }
  var ee = C(null), $ = C(null), ke = C(null), Oe = C(null);
  function ie(e, t) {
    switch (le(ke, t), le($, e), le(ee, null), t.nodeType) {
      case 9:
      case 11:
        e = (e = t.documentElement) && (e = e.namespaceURI) ? ph(e) : 0;
        break;
      default:
        if (e = t.tagName, t = t.namespaceURI)
          t = ph(t), e = hh(t, e);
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
    I(ee), le(ee, e);
  }
  function He() {
    I(ee), I($), I(ke);
  }
  function Fe(e) {
    e.memoizedState !== null && le(Oe, e);
    var t = ee.current, n = hh(t, e.type);
    t !== n && (le($, e), le(ee, n));
  }
  function Je(e) {
    $.current === e && (I(ee), I($)), Oe.current === e && (I(Oe), wi._currentValue = X);
  }
  var kt, wn;
  function Ct(e) {
    if (kt === void 0)
      try {
        throw Error();
      } catch (n) {
        var t = n.stack.trim().match(/\n( *(at )?)/);
        kt = t && t[1] || "", wn = -1 < n.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < n.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + kt + e + wn;
  }
  var Wt = !1;
  function Be(e, t) {
    if (!e || Wt) return "";
    Wt = !0;
    var n = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var l = {
        DetermineComponentFrameRoot: function() {
          try {
            if (t) {
              var ge = function() {
                throw Error();
              };
              if (Object.defineProperty(ge.prototype, "props", {
                set: function() {
                  throw Error();
                }
              }), typeof Reflect == "object" && Reflect.construct) {
                try {
                  Reflect.construct(ge, []);
                } catch (ae) {
                  var P = ae;
                }
                Reflect.construct(e, [], ge);
              } else {
                try {
                  ge.call();
                } catch (ae) {
                  P = ae;
                }
                e.call(ge.prototype);
              }
            } else {
              try {
                throw Error();
              } catch (ae) {
                P = ae;
              }
              (ge = e()) && typeof ge.catch == "function" && ge.catch(function() {
              });
            }
          } catch (ae) {
            if (ae && P && typeof ae.stack == "string")
              return [ae.stack, P.stack];
          }
          return [null, null];
        }
      };
      l.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var r = Object.getOwnPropertyDescriptor(
        l.DetermineComponentFrameRoot,
        "name"
      );
      r && r.configurable && Object.defineProperty(
        l.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
      var u = l.DetermineComponentFrameRoot(), p = u[0], b = u[1];
      if (p && b) {
        var D = p.split(`
`), Q = b.split(`
`);
        for (r = l = 0; l < D.length && !D[l].includes("DetermineComponentFrameRoot"); )
          l++;
        for (; r < Q.length && !Q[r].includes(
          "DetermineComponentFrameRoot"
        ); )
          r++;
        if (l === D.length || r === Q.length)
          for (l = D.length - 1, r = Q.length - 1; 1 <= l && 0 <= r && D[l] !== Q[r]; )
            r--;
        for (; 1 <= l && 0 <= r; l--, r--)
          if (D[l] !== Q[r]) {
            if (l !== 1 || r !== 1)
              do
                if (l--, r--, 0 > r || D[l] !== Q[r]) {
                  var ue = `
` + D[l].replace(" at new ", " at ");
                  return e.displayName && ue.includes("<anonymous>") && (ue = ue.replace("<anonymous>", e.displayName)), ue;
                }
              while (1 <= l && 0 <= r);
            break;
          }
      }
    } finally {
      Wt = !1, Error.prepareStackTrace = n;
    }
    return (n = e ? e.displayName || e.name : "") ? Ct(n) : "";
  }
  function pt(e, t) {
    switch (e.tag) {
      case 26:
      case 27:
      case 5:
        return Ct(e.type);
      case 16:
        return Ct("Lazy");
      case 13:
        return e.child !== t && t !== null ? Ct("Suspense Fallback") : Ct("Suspense");
      case 19:
        return Ct("SuspenseList");
      case 0:
      case 15:
        return Be(e.type, !1);
      case 11:
        return Be(e.type.render, !1);
      case 1:
        return Be(e.type, !0);
      case 31:
        return Ct("Activity");
      default:
        return "";
    }
  }
  function Un(e) {
    try {
      var t = "", n = null;
      do
        t += pt(e, n), n = e, e = e.return;
      while (e);
      return t;
    } catch (l) {
      return `
Error generating stack: ` + l.message + `
` + l.stack;
    }
  }
  var ln = Object.prototype.hasOwnProperty, jn = a.unstable_scheduleCallback, qt = a.unstable_cancelCallback, N = a.unstable_shouldYield, z = a.unstable_requestPaint, Ae = a.unstable_now, K = a.unstable_getCurrentPriorityLevel, Ce = a.unstable_ImmediatePriority, Ne = a.unstable_UserBlockingPriority, Ee = a.unstable_NormalPriority, Se = a.unstable_LowPriority, Ge = a.unstable_IdlePriority, me = a.log, wt = a.unstable_setDisableYieldValue, ze = null, Ke = null;
  function Gt(e) {
    if (typeof me == "function" && wt(e), Ke && typeof Ke.setStrictMode == "function")
      try {
        Ke.setStrictMode(ze, e);
      } catch {
      }
  }
  var xt = Math.clz32 ? Math.clz32 : Ye, ct = Math.log, be = Math.LN2;
  function Ye(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (ct(e) / be | 0) | 0;
  }
  var ot = 256, Te = 262144, ut = 4194304;
  function Dt(e) {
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
  function Tt(e, t, n) {
    var l = e.pendingLanes;
    if (l === 0) return 0;
    var r = 0, u = e.suspendedLanes, p = e.pingedLanes;
    e = e.warmLanes;
    var b = l & 134217727;
    return b !== 0 ? (l = b & ~u, l !== 0 ? r = Dt(l) : (p &= b, p !== 0 ? r = Dt(p) : n || (n = b & ~e, n !== 0 && (r = Dt(n))))) : (b = l & ~u, b !== 0 ? r = Dt(b) : p !== 0 ? r = Dt(p) : n || (n = l & ~e, n !== 0 && (r = Dt(n)))), r === 0 ? 0 : t !== 0 && t !== r && (t & u) === 0 && (u = r & -r, n = t & -t, u >= n || u === 32 && (n & 4194048) !== 0) ? t : r;
  }
  function vn(e, t) {
    return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
  }
  function un(e, t) {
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
  function Mn() {
    var e = ut;
    return ut <<= 1, (ut & 62914560) === 0 && (ut = 4194304), e;
  }
  function sn(e) {
    for (var t = [], n = 0; 31 > n; n++) t.push(e);
    return t;
  }
  function Ft(e, t) {
    e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
  }
  function Nn(e, t, n, l, r, u) {
    var p = e.pendingLanes;
    e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
    var b = e.entanglements, D = e.expirationTimes, Q = e.hiddenUpdates;
    for (n = p & ~n; 0 < n; ) {
      var ue = 31 - xt(n), ge = 1 << ue;
      b[ue] = 0, D[ue] = -1;
      var P = Q[ue];
      if (P !== null)
        for (Q[ue] = null, ue = 0; ue < P.length; ue++) {
          var ae = P[ue];
          ae !== null && (ae.lane &= -536870913);
        }
      n &= ~ge;
    }
    l !== 0 && st(e, l, 0), u !== 0 && r === 0 && e.tag !== 0 && (e.suspendedLanes |= u & ~(p & ~t));
  }
  function st(e, t, n) {
    e.pendingLanes |= t, e.suspendedLanes &= ~t;
    var l = 31 - xt(t);
    e.entangledLanes |= t, e.entanglements[l] = e.entanglements[l] | 1073741824 | n & 261930;
  }
  function Nt(e, t) {
    var n = e.entangledLanes |= t;
    for (e = e.entanglements; n; ) {
      var l = 31 - xt(n), r = 1 << l;
      r & t | e[l] & t && (e[l] |= t), n &= ~r;
    }
  }
  function Sa(e, t) {
    var n = t & -t;
    return n = (n & 42) !== 0 ? 1 : rt(n), (n & (e.suspendedLanes | t)) !== 0 ? 0 : n;
  }
  function rt(e) {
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
  function kn(e) {
    return e &= -e, 2 < e ? 8 < e ? (e & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function T() {
    var e = Y.p;
    return e !== 0 ? e : (e = window.event, e === void 0 ? 32 : Uh(e.type));
  }
  function te(e, t) {
    var n = Y.p;
    try {
      return Y.p = e, t();
    } finally {
      Y.p = n;
    }
  }
  var oe = Math.random().toString(36).slice(2), he = "__reactFiber$" + oe, ve = "__reactProps$" + oe, De = "__reactContainer$" + oe, _e = "__reactEvents$" + oe, Me = "__reactListeners$" + oe, Ve = "__reactHandles$" + oe, yt = "__reactResources$" + oe, fe = "__reactMarker$" + oe;
  function bt(e) {
    delete e[he], delete e[ve], delete e[_e], delete e[Me], delete e[Ve];
  }
  function At(e) {
    var t = e[he];
    if (t) return t;
    for (var n = e.parentNode; n; ) {
      if (t = n[De] || n[he]) {
        if (n = t.alternate, t.child !== null || n !== null && n.child !== null)
          for (e = xh(e); e !== null; ) {
            if (n = e[he]) return n;
            e = xh(e);
          }
        return t;
      }
      e = n, n = e.parentNode;
    }
    return null;
  }
  function Ze(e) {
    if (e = e[he] || e[De]) {
      var t = e.tag;
      if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3)
        return e;
    }
    return null;
  }
  function Le(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
    throw Error(c(33));
  }
  function Qe(e) {
    var t = e[yt];
    return t || (t = e[yt] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
  }
  function Xe(e) {
    e[fe] = !0;
  }
  var dn = /* @__PURE__ */ new Set(), Ln = {};
  function Jt(e, t) {
    xn(e, t), xn(e + "Capture", t);
  }
  function xn(e, t) {
    for (Ln[e] = t, e = 0; e < t.length; e++)
      dn.add(t[e]);
  }
  var zt = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), An = {}, Yt = {};
  function St(e) {
    return ln.call(Yt, e) ? !0 : ln.call(An, e) ? !1 : zt.test(e) ? Yt[e] = !0 : (An[e] = !0, !1);
  }
  function rn(e, t, n) {
    if (St(t))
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
  function Bn(e, t, n) {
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
  function fn(e, t, n, l) {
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
  function en(e) {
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
  function Xl(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function Us(e, t, n) {
    var l = Object.getOwnPropertyDescriptor(
      e.constructor.prototype,
      t
    );
    if (!e.hasOwnProperty(t) && typeof l < "u" && typeof l.get == "function" && typeof l.set == "function") {
      var r = l.get, u = l.set;
      return Object.defineProperty(e, t, {
        configurable: !0,
        get: function() {
          return r.call(this);
        },
        set: function(p) {
          n = "" + p, u.call(this, p);
        }
      }), Object.defineProperty(e, t, {
        enumerable: l.enumerable
      }), {
        getValue: function() {
          return n;
        },
        setValue: function(p) {
          n = "" + p;
        },
        stopTracking: function() {
          e._valueTracker = null, delete e[t];
        }
      };
    }
  }
  function Zl(e) {
    if (!e._valueTracker) {
      var t = Xl(e) ? "checked" : "value";
      e._valueTracker = Us(
        e,
        t,
        "" + e[t]
      );
    }
  }
  function Bs(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var n = t.getValue(), l = "";
    return e && (l = Xl(e) ? e.checked ? "true" : "false" : e.value), e = l, e !== n ? (t.setValue(e), !0) : !1;
  }
  function Ql(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  var qi = /[\n"\\]/g;
  function In(e) {
    return e.replace(
      qi,
      function(t) {
        return "\\" + t.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function Zn(e, t, n, l, r, u, p, b) {
    e.name = "", p != null && typeof p != "function" && typeof p != "symbol" && typeof p != "boolean" ? e.type = p : e.removeAttribute("type"), t != null ? p === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + en(t)) : e.value !== "" + en(t) && (e.value = "" + en(t)) : p !== "submit" && p !== "reset" || e.removeAttribute("value"), t != null ? Sl(e, p, en(t)) : n != null ? Sl(e, p, en(n)) : l != null && e.removeAttribute("value"), r == null && u != null && (e.defaultChecked = !!u), r != null && (e.checked = r && typeof r != "function" && typeof r != "symbol"), b != null && typeof b != "function" && typeof b != "symbol" && typeof b != "boolean" ? e.name = "" + en(b) : e.removeAttribute("name");
  }
  function Pl(e, t, n, l, r, u, p, b) {
    if (u != null && typeof u != "function" && typeof u != "symbol" && typeof u != "boolean" && (e.type = u), t != null || n != null) {
      if (!(u !== "submit" && u !== "reset" || t != null)) {
        Zl(e);
        return;
      }
      n = n != null ? "" + en(n) : "", t = t != null ? "" + en(t) : n, b || t === e.value || (e.value = t), e.defaultValue = t;
    }
    l = l ?? r, l = typeof l != "function" && typeof l != "symbol" && !!l, e.checked = b ? e.checked : !!l, e.defaultChecked = !!l, p != null && typeof p != "function" && typeof p != "symbol" && typeof p != "boolean" && (e.name = p), Zl(e);
  }
  function Sl(e, t, n) {
    t === "number" && Ql(e.ownerDocument) === e || e.defaultValue === "" + n || (e.defaultValue = "" + n);
  }
  function wa(e, t, n, l) {
    if (e = e.options, t) {
      t = {};
      for (var r = 0; r < n.length; r++)
        t["$" + n[r]] = !0;
      for (n = 0; n < e.length; n++)
        r = t.hasOwnProperty("$" + e[n].value), e[n].selected !== r && (e[n].selected = r), r && l && (e[n].defaultSelected = !0);
    } else {
      for (n = "" + en(n), t = null, r = 0; r < e.length; r++) {
        if (e[r].value === n) {
          e[r].selected = !0, l && (e[r].defaultSelected = !0);
          return;
        }
        t !== null || e[r].disabled || (t = e[r]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function Is(e, t, n) {
    if (t != null && (t = "" + en(t), t !== e.value && (e.value = t), n == null)) {
      e.defaultValue !== t && (e.defaultValue = t);
      return;
    }
    e.defaultValue = n != null ? "" + en(n) : "";
  }
  function Hs(e, t, n, l) {
    if (t == null) {
      if (l != null) {
        if (n != null) throw Error(c(92));
        if (ye(l)) {
          if (1 < l.length) throw Error(c(93));
          l = l[0];
        }
        n = l;
      }
      n == null && (n = ""), t = n;
    }
    n = en(t), e.defaultValue = n, l = e.textContent, l === n && l !== "" && l !== null && (e.value = l), Zl(e);
  }
  function Na(e, t) {
    if (t) {
      var n = e.firstChild;
      if (n && n === e.lastChild && n.nodeType === 3) {
        n.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var Gi = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function aa(e, t, n) {
    var l = t.indexOf("--") === 0;
    n == null || typeof n == "boolean" || n === "" ? l ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : l ? e.setProperty(t, n) : typeof n != "number" || n === 0 || Gi.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
  }
  function qs(e, t, n) {
    if (t != null && typeof t != "object")
      throw Error(c(62));
    if (e = e.style, n != null) {
      for (var l in n)
        !n.hasOwnProperty(l) || t != null && t.hasOwnProperty(l) || (l.indexOf("--") === 0 ? e.setProperty(l, "") : l === "float" ? e.cssFloat = "" : e[l] = "");
      for (var r in t)
        l = t[r], t.hasOwnProperty(r) && n[r] !== l && aa(e, r, l);
    } else
      for (var u in t)
        t.hasOwnProperty(u) && aa(e, u, t[u]);
  }
  function Ka(e) {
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
  var Hn = /* @__PURE__ */ new Map([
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
  ]), Vi = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function O(e) {
    return Vi.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
  }
  function ne() {
  }
  var xe = null;
  function Ie(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var at = null, tt = null;
  function Rt(e) {
    var t = Ze(e);
    if (t && (e = t.stateNode)) {
      var n = e[ve] || null;
      e: switch (e = t.stateNode, t.type) {
        case "input":
          if (Zn(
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
              'input[name="' + In(
                "" + t
              ) + '"][type="radio"]'
            ), t = 0; t < n.length; t++) {
              var l = n[t];
              if (l !== e && l.form === e.form) {
                var r = l[ve] || null;
                if (!r) throw Error(c(90));
                Zn(
                  l,
                  r.value,
                  r.defaultValue,
                  r.defaultValue,
                  r.checked,
                  r.defaultChecked,
                  r.type,
                  r.name
                );
              }
            }
            for (t = 0; t < n.length; t++)
              l = n[t], l.form === e.form && Bs(l);
          }
          break e;
        case "textarea":
          Is(e, n.value, n.defaultValue);
          break e;
        case "select":
          t = n.value, t != null && wa(e, !!n.multiple, t, !1);
      }
    }
  }
  var Mt = !1;
  function $t(e, t, n) {
    if (Mt) return e(t, n);
    Mt = !0;
    try {
      var l = e(t);
      return l;
    } finally {
      if (Mt = !1, (at !== null || tt !== null) && (Cr(), at && (t = at, e = tt, tt = at = null, Rt(t), e)))
        for (t = 0; t < e.length; t++) Rt(e[t]);
    }
  }
  function Qn(e, t) {
    var n = e.stateNode;
    if (n === null) return null;
    var l = n[ve] || null;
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
        c(231, t, typeof n)
      );
    return n;
  }
  var la = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), wl = !1;
  if (la)
    try {
      var Qt = {};
      Object.defineProperty(Qt, "passive", {
        get: function() {
          wl = !0;
        }
      }), window.addEventListener("test", Qt, Qt), window.removeEventListener("test", Qt, Qt);
    } catch {
      wl = !1;
    }
  var $a = null, vo = null, Yi = null;
  function pd() {
    if (Yi) return Yi;
    var e, t = vo, n = t.length, l, r = "value" in $a ? $a.value : $a.textContent, u = r.length;
    for (e = 0; e < n && t[e] === r[e]; e++) ;
    var p = n - e;
    for (l = 1; l <= p && t[n - l] === r[u - l]; l++) ;
    return Yi = r.slice(e, 1 < l ? 1 - l : void 0);
  }
  function Ki(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function $i() {
    return !0;
  }
  function hd() {
    return !1;
  }
  function qn(e) {
    function t(n, l, r, u, p) {
      this._reactName = n, this._targetInst = r, this.type = l, this.nativeEvent = u, this.target = p, this.currentTarget = null;
      for (var b in e)
        e.hasOwnProperty(b) && (n = e[b], this[b] = n ? n(u) : u[b]);
      return this.isDefaultPrevented = (u.defaultPrevented != null ? u.defaultPrevented : u.returnValue === !1) ? $i : hd, this.isPropagationStopped = hd, this;
    }
    return A(t.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var n = this.nativeEvent;
        n && (n.preventDefault ? n.preventDefault() : typeof n.returnValue != "unknown" && (n.returnValue = !1), this.isDefaultPrevented = $i);
      },
      stopPropagation: function() {
        var n = this.nativeEvent;
        n && (n.stopPropagation ? n.stopPropagation() : typeof n.cancelBubble != "unknown" && (n.cancelBubble = !0), this.isPropagationStopped = $i);
      },
      persist: function() {
      },
      isPersistent: $i
    }), t;
  }
  var Nl = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(e) {
      return e.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, Xi = qn(Nl), Gs = A({}, Nl, { view: 0, detail: 0 }), Hg = qn(Gs), ko, xo, Vs, Zi = A({}, Gs, {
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
    getModifierState: wo,
    button: 0,
    buttons: 0,
    relatedTarget: function(e) {
      return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
    },
    movementX: function(e) {
      return "movementX" in e ? e.movementX : (e !== Vs && (Vs && e.type === "mousemove" ? (ko = e.screenX - Vs.screenX, xo = e.screenY - Vs.screenY) : xo = ko = 0, Vs = e), ko);
    },
    movementY: function(e) {
      return "movementY" in e ? e.movementY : xo;
    }
  }), md = qn(Zi), qg = A({}, Zi, { dataTransfer: 0 }), Gg = qn(qg), Vg = A({}, Gs, { relatedTarget: 0 }), So = qn(Vg), Yg = A({}, Nl, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), Kg = qn(Yg), $g = A({}, Nl, {
    clipboardData: function(e) {
      return "clipboardData" in e ? e.clipboardData : window.clipboardData;
    }
  }), Xg = qn($g), Zg = A({}, Nl, { data: 0 }), gd = qn(Zg), Qg = {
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
  }, Pg = {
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
  }, Fg = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function Jg(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = Fg[e]) ? !!t[e] : !1;
  }
  function wo() {
    return Jg;
  }
  var Wg = A({}, Gs, {
    key: function(e) {
      if (e.key) {
        var t = Qg[e.key] || e.key;
        if (t !== "Unidentified") return t;
      }
      return e.type === "keypress" ? (e = Ki(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? Pg[e.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: wo,
    charCode: function(e) {
      return e.type === "keypress" ? Ki(e) : 0;
    },
    keyCode: function(e) {
      return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    },
    which: function(e) {
      return e.type === "keypress" ? Ki(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    }
  }), ey = qn(Wg), ty = A({}, Zi, {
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
  }), yd = qn(ty), ny = A({}, Gs, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: wo
  }), ay = qn(ny), ly = A({}, Nl, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), sy = qn(ly), iy = A({}, Zi, {
    deltaX: function(e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function(e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), ry = qn(iy), oy = A({}, Nl, {
    newState: 0,
    oldState: 0
  }), cy = qn(oy), uy = [9, 13, 27, 32], No = la && "CompositionEvent" in window, Ys = null;
  la && "documentMode" in document && (Ys = document.documentMode);
  var dy = la && "TextEvent" in window && !Ys, bd = la && (!No || Ys && 8 < Ys && 11 >= Ys), vd = " ", kd = !1;
  function xd(e, t) {
    switch (e) {
      case "keyup":
        return uy.indexOf(t.keyCode) !== -1;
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
  function Sd(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var Fl = !1;
  function fy(e, t) {
    switch (e) {
      case "compositionend":
        return Sd(t);
      case "keypress":
        return t.which !== 32 ? null : (kd = !0, vd);
      case "textInput":
        return e = t.data, e === vd && kd ? null : e;
      default:
        return null;
    }
  }
  function py(e, t) {
    if (Fl)
      return e === "compositionend" || !No && xd(e, t) ? (e = pd(), Yi = vo = $a = null, Fl = !1, e) : null;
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
        return bd && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var hy = {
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
  function wd(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!hy[e.type] : t === "textarea";
  }
  function Nd(e, t, n, l) {
    at ? tt ? tt.push(l) : tt = [l] : at = l, t = Ur(t, "onChange"), 0 < t.length && (n = new Xi(
      "onChange",
      "change",
      null,
      n,
      l
    ), e.push({ event: n, listeners: t }));
  }
  var Ks = null, $s = null;
  function my(e) {
    rh(e, 0);
  }
  function Qi(e) {
    var t = Le(e);
    if (Bs(t)) return e;
  }
  function Ad(e, t) {
    if (e === "change") return t;
  }
  var Ed = !1;
  if (la) {
    var Ao;
    if (la) {
      var Eo = "oninput" in document;
      if (!Eo) {
        var jd = document.createElement("div");
        jd.setAttribute("oninput", "return;"), Eo = typeof jd.oninput == "function";
      }
      Ao = Eo;
    } else Ao = !1;
    Ed = Ao && (!document.documentMode || 9 < document.documentMode);
  }
  function Td() {
    Ks && (Ks.detachEvent("onpropertychange", _d), $s = Ks = null);
  }
  function _d(e) {
    if (e.propertyName === "value" && Qi($s)) {
      var t = [];
      Nd(
        t,
        $s,
        e,
        Ie(e)
      ), $t(my, t);
    }
  }
  function gy(e, t, n) {
    e === "focusin" ? (Td(), Ks = t, $s = n, Ks.attachEvent("onpropertychange", _d)) : e === "focusout" && Td();
  }
  function yy(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return Qi($s);
  }
  function by(e, t) {
    if (e === "click") return Qi(t);
  }
  function vy(e, t) {
    if (e === "input" || e === "change")
      return Qi(t);
  }
  function ky(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var Pn = typeof Object.is == "function" ? Object.is : ky;
  function Xs(e, t) {
    if (Pn(e, t)) return !0;
    if (typeof e != "object" || e === null || typeof t != "object" || t === null)
      return !1;
    var n = Object.keys(e), l = Object.keys(t);
    if (n.length !== l.length) return !1;
    for (l = 0; l < n.length; l++) {
      var r = n[l];
      if (!ln.call(t, r) || !Pn(e[r], t[r]))
        return !1;
    }
    return !0;
  }
  function Cd(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function Dd(e, t) {
    var n = Cd(e);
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
      n = Cd(n);
    }
  }
  function Rd(e, t) {
    return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Rd(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
  }
  function Md(e) {
    e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
    for (var t = Ql(e.document); t instanceof e.HTMLIFrameElement; ) {
      try {
        var n = typeof t.contentWindow.location.href == "string";
      } catch {
        n = !1;
      }
      if (n) e = t.contentWindow;
      else break;
      t = Ql(e.document);
    }
    return t;
  }
  function jo(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
  }
  var xy = la && "documentMode" in document && 11 >= document.documentMode, Jl = null, To = null, Zs = null, _o = !1;
  function Od(e, t, n) {
    var l = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    _o || Jl == null || Jl !== Ql(l) || (l = Jl, "selectionStart" in l && jo(l) ? l = { start: l.selectionStart, end: l.selectionEnd } : (l = (l.ownerDocument && l.ownerDocument.defaultView || window).getSelection(), l = {
      anchorNode: l.anchorNode,
      anchorOffset: l.anchorOffset,
      focusNode: l.focusNode,
      focusOffset: l.focusOffset
    }), Zs && Xs(Zs, l) || (Zs = l, l = Ur(To, "onSelect"), 0 < l.length && (t = new Xi(
      "onSelect",
      "select",
      null,
      t,
      n
    ), e.push({ event: t, listeners: l }), t.target = Jl)));
  }
  function Al(e, t) {
    var n = {};
    return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
  }
  var Wl = {
    animationend: Al("Animation", "AnimationEnd"),
    animationiteration: Al("Animation", "AnimationIteration"),
    animationstart: Al("Animation", "AnimationStart"),
    transitionrun: Al("Transition", "TransitionRun"),
    transitionstart: Al("Transition", "TransitionStart"),
    transitioncancel: Al("Transition", "TransitionCancel"),
    transitionend: Al("Transition", "TransitionEnd")
  }, Co = {}, Ld = {};
  la && (Ld = document.createElement("div").style, "AnimationEvent" in window || (delete Wl.animationend.animation, delete Wl.animationiteration.animation, delete Wl.animationstart.animation), "TransitionEvent" in window || delete Wl.transitionend.transition);
  function El(e) {
    if (Co[e]) return Co[e];
    if (!Wl[e]) return e;
    var t = Wl[e], n;
    for (n in t)
      if (t.hasOwnProperty(n) && n in Ld)
        return Co[e] = t[n];
    return e;
  }
  var zd = El("animationend"), Ud = El("animationiteration"), Bd = El("animationstart"), Sy = El("transitionrun"), wy = El("transitionstart"), Ny = El("transitioncancel"), Id = El("transitionend"), Hd = /* @__PURE__ */ new Map(), Do = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  Do.push("scrollEnd");
  function ha(e, t) {
    Hd.set(e, t), Jt(t, [e]);
  }
  var Pi = typeof reportError == "function" ? reportError : function(e) {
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
  }, sa = [], es = 0, Ro = 0;
  function Fi() {
    for (var e = es, t = Ro = es = 0; t < e; ) {
      var n = sa[t];
      sa[t++] = null;
      var l = sa[t];
      sa[t++] = null;
      var r = sa[t];
      sa[t++] = null;
      var u = sa[t];
      if (sa[t++] = null, l !== null && r !== null) {
        var p = l.pending;
        p === null ? r.next = r : (r.next = p.next, p.next = r), l.pending = r;
      }
      u !== 0 && qd(n, r, u);
    }
  }
  function Ji(e, t, n, l) {
    sa[es++] = e, sa[es++] = t, sa[es++] = n, sa[es++] = l, Ro |= l, e.lanes |= l, e = e.alternate, e !== null && (e.lanes |= l);
  }
  function Mo(e, t, n, l) {
    return Ji(e, t, n, l), Wi(e);
  }
  function jl(e, t) {
    return Ji(e, null, null, t), Wi(e);
  }
  function qd(e, t, n) {
    e.lanes |= n;
    var l = e.alternate;
    l !== null && (l.lanes |= n);
    for (var r = !1, u = e.return; u !== null; )
      u.childLanes |= n, l = u.alternate, l !== null && (l.childLanes |= n), u.tag === 22 && (e = u.stateNode, e === null || e._visibility & 1 || (r = !0)), e = u, u = u.return;
    return e.tag === 3 ? (u = e.stateNode, r && t !== null && (r = 31 - xt(n), e = u.hiddenUpdates, l = e[r], l === null ? e[r] = [t] : l.push(t), t.lane = n | 536870912), u) : null;
  }
  function Wi(e) {
    if (50 < gi)
      throw gi = 0, Gc = null, Error(c(185));
    for (var t = e.return; t !== null; )
      e = t, t = e.return;
    return e.tag === 3 ? e.stateNode : null;
  }
  var ts = {};
  function Ay(e, t, n, l) {
    this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = l, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function Fn(e, t, n, l) {
    return new Ay(e, t, n, l);
  }
  function Oo(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function Aa(e, t) {
    var n = e.alternate;
    return n === null ? (n = Fn(
      e.tag,
      t,
      e.key,
      e.mode
    ), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 65011712, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
  }
  function Gd(e, t) {
    e.flags &= 65011714;
    var n = e.alternate;
    return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
      lanes: t.lanes,
      firstContext: t.firstContext
    }), e;
  }
  function er(e, t, n, l, r, u) {
    var p = 0;
    if (l = e, typeof e == "function") Oo(e) && (p = 1);
    else if (typeof e == "string")
      p = Cb(
        e,
        n,
        ee.current
      ) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
    else
      e: switch (e) {
        case de:
          return e = Fn(31, n, t, r), e.elementType = de, e.lanes = u, e;
        case q:
          return Tl(n.children, r, u, t);
        case W:
          p = 8, r |= 24;
          break;
        case v:
          return e = Fn(12, n, t, r | 2), e.elementType = v, e.lanes = u, e;
        case B:
          return e = Fn(13, n, t, r), e.elementType = B, e.lanes = u, e;
        case M:
          return e = Fn(19, n, t, r), e.elementType = M, e.lanes = u, e;
        default:
          if (typeof e == "object" && e !== null)
            switch (e.$$typeof) {
              case R:
                p = 10;
                break e;
              case j:
                p = 9;
                break e;
              case x:
                p = 11;
                break e;
              case G:
                p = 14;
                break e;
              case F:
                p = 16, l = null;
                break e;
            }
          p = 29, n = Error(
            c(130, e === null ? "null" : typeof e, "")
          ), l = null;
      }
    return t = Fn(p, n, t, r), t.elementType = e, t.type = l, t.lanes = u, t;
  }
  function Tl(e, t, n, l) {
    return e = Fn(7, e, l, t), e.lanes = n, e;
  }
  function Lo(e, t, n) {
    return e = Fn(6, e, null, t), e.lanes = n, e;
  }
  function Vd(e) {
    var t = Fn(18, null, null, 0);
    return t.stateNode = e, t;
  }
  function zo(e, t, n) {
    return t = Fn(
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
  var Yd = /* @__PURE__ */ new WeakMap();
  function ia(e, t) {
    if (typeof e == "object" && e !== null) {
      var n = Yd.get(e);
      return n !== void 0 ? n : (t = {
        value: e,
        source: t,
        stack: Un(t)
      }, Yd.set(e, t), t);
    }
    return {
      value: e,
      source: t,
      stack: Un(t)
    };
  }
  var ns = [], as = 0, tr = null, Qs = 0, ra = [], oa = 0, Xa = null, ya = 1, ba = "";
  function Ea(e, t) {
    ns[as++] = Qs, ns[as++] = tr, tr = e, Qs = t;
  }
  function Kd(e, t, n) {
    ra[oa++] = ya, ra[oa++] = ba, ra[oa++] = Xa, Xa = e;
    var l = ya;
    e = ba;
    var r = 32 - xt(l) - 1;
    l &= ~(1 << r), n += 1;
    var u = 32 - xt(t) + r;
    if (30 < u) {
      var p = r - r % 5;
      u = (l & (1 << p) - 1).toString(32), l >>= p, r -= p, ya = 1 << 32 - xt(t) + r | n << r | l, ba = u + e;
    } else
      ya = 1 << u | n << r | l, ba = e;
  }
  function Uo(e) {
    e.return !== null && (Ea(e, 1), Kd(e, 1, 0));
  }
  function Bo(e) {
    for (; e === tr; )
      tr = ns[--as], ns[as] = null, Qs = ns[--as], ns[as] = null;
    for (; e === Xa; )
      Xa = ra[--oa], ra[oa] = null, ba = ra[--oa], ra[oa] = null, ya = ra[--oa], ra[oa] = null;
  }
  function $d(e, t) {
    ra[oa++] = ya, ra[oa++] = ba, ra[oa++] = Xa, ya = t.id, ba = t.overflow, Xa = e;
  }
  var Tn = null, Xt = null, vt = !1, Za = null, ca = !1, Io = Error(c(519));
  function Qa(e) {
    var t = Error(
      c(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw Ps(ia(t, e)), Io;
  }
  function Xd(e) {
    var t = e.stateNode, n = e.type, l = e.memoizedProps;
    switch (t[he] = e, t[ve] = l, n) {
      case "dialog":
        ft("cancel", t), ft("close", t);
        break;
      case "iframe":
      case "object":
      case "embed":
        ft("load", t);
        break;
      case "video":
      case "audio":
        for (n = 0; n < bi.length; n++)
          ft(bi[n], t);
        break;
      case "source":
        ft("error", t);
        break;
      case "img":
      case "image":
      case "link":
        ft("error", t), ft("load", t);
        break;
      case "details":
        ft("toggle", t);
        break;
      case "input":
        ft("invalid", t), Pl(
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
        ft("invalid", t);
        break;
      case "textarea":
        ft("invalid", t), Hs(t, l.value, l.defaultValue, l.children);
    }
    n = l.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || l.suppressHydrationWarning === !0 || dh(t.textContent, n) ? (l.popover != null && (ft("beforetoggle", t), ft("toggle", t)), l.onScroll != null && ft("scroll", t), l.onScrollEnd != null && ft("scrollend", t), l.onClick != null && (t.onclick = ne), t = !0) : t = !1, t || Qa(e, !0);
  }
  function Zd(e) {
    for (Tn = e.return; Tn; )
      switch (Tn.tag) {
        case 5:
        case 31:
        case 13:
          ca = !1;
          return;
        case 27:
        case 3:
          ca = !0;
          return;
        default:
          Tn = Tn.return;
      }
  }
  function ls(e) {
    if (e !== Tn) return !1;
    if (!vt) return Zd(e), vt = !0, !1;
    var t = e.tag, n;
    if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = !(n !== "form" && n !== "button") || au(e.type, e.memoizedProps)), n = !n), n && Xt && Qa(e), Zd(e), t === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(c(317));
      Xt = kh(e);
    } else if (t === 31) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(c(317));
      Xt = kh(e);
    } else
      t === 27 ? (t = Xt, cl(e.type) ? (e = ou, ou = null, Xt = e) : Xt = t) : Xt = Tn ? da(e.stateNode.nextSibling) : null;
    return !0;
  }
  function _l() {
    Xt = Tn = null, vt = !1;
  }
  function Ho() {
    var e = Za;
    return e !== null && (Kn === null ? Kn = e : Kn.push.apply(
      Kn,
      e
    ), Za = null), e;
  }
  function Ps(e) {
    Za === null ? Za = [e] : Za.push(e);
  }
  var qo = C(null), Cl = null, ja = null;
  function Pa(e, t, n) {
    le(qo, t._currentValue), t._currentValue = n;
  }
  function Ta(e) {
    e._currentValue = qo.current, I(qo);
  }
  function Go(e, t, n) {
    for (; e !== null; ) {
      var l = e.alternate;
      if ((e.childLanes & t) !== t ? (e.childLanes |= t, l !== null && (l.childLanes |= t)) : l !== null && (l.childLanes & t) !== t && (l.childLanes |= t), e === n) break;
      e = e.return;
    }
  }
  function Vo(e, t, n, l) {
    var r = e.child;
    for (r !== null && (r.return = e); r !== null; ) {
      var u = r.dependencies;
      if (u !== null) {
        var p = r.child;
        u = u.firstContext;
        e: for (; u !== null; ) {
          var b = u;
          u = r;
          for (var D = 0; D < t.length; D++)
            if (b.context === t[D]) {
              u.lanes |= n, b = u.alternate, b !== null && (b.lanes |= n), Go(
                u.return,
                n,
                e
              ), l || (p = null);
              break e;
            }
          u = b.next;
        }
      } else if (r.tag === 18) {
        if (p = r.return, p === null) throw Error(c(341));
        p.lanes |= n, u = p.alternate, u !== null && (u.lanes |= n), Go(p, n, e), p = null;
      } else p = r.child;
      if (p !== null) p.return = r;
      else
        for (p = r; p !== null; ) {
          if (p === e) {
            p = null;
            break;
          }
          if (r = p.sibling, r !== null) {
            r.return = p.return, p = r;
            break;
          }
          p = p.return;
        }
      r = p;
    }
  }
  function ss(e, t, n, l) {
    e = null;
    for (var r = t, u = !1; r !== null; ) {
      if (!u) {
        if ((r.flags & 524288) !== 0) u = !0;
        else if ((r.flags & 262144) !== 0) break;
      }
      if (r.tag === 10) {
        var p = r.alternate;
        if (p === null) throw Error(c(387));
        if (p = p.memoizedProps, p !== null) {
          var b = r.type;
          Pn(r.pendingProps.value, p.value) || (e !== null ? e.push(b) : e = [b]);
        }
      } else if (r === Oe.current) {
        if (p = r.alternate, p === null) throw Error(c(387));
        p.memoizedState.memoizedState !== r.memoizedState.memoizedState && (e !== null ? e.push(wi) : e = [wi]);
      }
      r = r.return;
    }
    e !== null && Vo(
      t,
      e,
      n,
      l
    ), t.flags |= 262144;
  }
  function nr(e) {
    for (e = e.firstContext; e !== null; ) {
      if (!Pn(
        e.context._currentValue,
        e.memoizedValue
      ))
        return !0;
      e = e.next;
    }
    return !1;
  }
  function Dl(e) {
    Cl = e, ja = null, e = e.dependencies, e !== null && (e.firstContext = null);
  }
  function _n(e) {
    return Qd(Cl, e);
  }
  function ar(e, t) {
    return Cl === null && Dl(e), Qd(e, t);
  }
  function Qd(e, t) {
    var n = t._currentValue;
    if (t = { context: t, memoizedValue: n, next: null }, ja === null) {
      if (e === null) throw Error(c(308));
      ja = t, e.dependencies = { lanes: 0, firstContext: t }, e.flags |= 524288;
    } else ja = ja.next = t;
    return n;
  }
  var Ey = typeof AbortController < "u" ? AbortController : function() {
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
  }, jy = a.unstable_scheduleCallback, Ty = a.unstable_NormalPriority, pn = {
    $$typeof: R,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function Yo() {
    return {
      controller: new Ey(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function Fs(e) {
    e.refCount--, e.refCount === 0 && jy(Ty, function() {
      e.controller.abort();
    });
  }
  var Js = null, Ko = 0, is = 0, rs = null;
  function _y(e, t) {
    if (Js === null) {
      var n = Js = [];
      Ko = 0, is = Zc(), rs = {
        status: "pending",
        value: void 0,
        then: function(l) {
          n.push(l);
        }
      };
    }
    return Ko++, t.then(Pd, Pd), t;
  }
  function Pd() {
    if (--Ko === 0 && Js !== null) {
      rs !== null && (rs.status = "fulfilled");
      var e = Js;
      Js = null, is = 0, rs = null;
      for (var t = 0; t < e.length; t++) (0, e[t])();
    }
  }
  function Cy(e, t) {
    var n = [], l = {
      status: "pending",
      value: null,
      reason: null,
      then: function(r) {
        n.push(r);
      }
    };
    return e.then(
      function() {
        l.status = "fulfilled", l.value = t;
        for (var r = 0; r < n.length; r++) (0, n[r])(t);
      },
      function(r) {
        for (l.status = "rejected", l.reason = r, r = 0; r < n.length; r++)
          (0, n[r])(void 0);
      }
    ), l;
  }
  var Fd = L.S;
  L.S = function(e, t) {
    Lp = Ae(), typeof t == "object" && t !== null && typeof t.then == "function" && _y(e, t), Fd !== null && Fd(e, t);
  };
  var Rl = C(null);
  function $o() {
    var e = Rl.current;
    return e !== null ? e : Vt.pooledCache;
  }
  function lr(e, t) {
    t === null ? le(Rl, Rl.current) : le(Rl, t.pool);
  }
  function Jd() {
    var e = $o();
    return e === null ? null : { parent: pn._currentValue, pool: e };
  }
  var os = Error(c(460)), Xo = Error(c(474)), sr = Error(c(542)), ir = { then: function() {
  } };
  function Wd(e) {
    return e = e.status, e === "fulfilled" || e === "rejected";
  }
  function ef(e, t, n) {
    switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(ne, ne), t = n), t.status) {
      case "fulfilled":
        return t.value;
      case "rejected":
        throw e = t.reason, nf(e), e;
      default:
        if (typeof t.status == "string") t.then(ne, ne);
        else {
          if (e = Vt, e !== null && 100 < e.shellSuspendCounter)
            throw Error(c(482));
          e = t, e.status = "pending", e.then(
            function(l) {
              if (t.status === "pending") {
                var r = t;
                r.status = "fulfilled", r.value = l;
              }
            },
            function(l) {
              if (t.status === "pending") {
                var r = t;
                r.status = "rejected", r.reason = l;
              }
            }
          );
        }
        switch (t.status) {
          case "fulfilled":
            return t.value;
          case "rejected":
            throw e = t.reason, nf(e), e;
        }
        throw Ol = t, os;
    }
  }
  function Ml(e) {
    try {
      var t = e._init;
      return t(e._payload);
    } catch (n) {
      throw n !== null && typeof n == "object" && typeof n.then == "function" ? (Ol = n, os) : n;
    }
  }
  var Ol = null;
  function tf() {
    if (Ol === null) throw Error(c(459));
    var e = Ol;
    return Ol = null, e;
  }
  function nf(e) {
    if (e === os || e === sr)
      throw Error(c(483));
  }
  var cs = null, Ws = 0;
  function rr(e) {
    var t = Ws;
    return Ws += 1, cs === null && (cs = []), ef(cs, e, t);
  }
  function ei(e, t) {
    t = t.props.ref, e.ref = t !== void 0 ? t : null;
  }
  function or(e, t) {
    throw t.$$typeof === k ? Error(c(525)) : (e = Object.prototype.toString.call(t), Error(
      c(
        31,
        e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e
      )
    ));
  }
  function af(e) {
    function t(V, H) {
      if (e) {
        var Z = V.deletions;
        Z === null ? (V.deletions = [H], V.flags |= 16) : Z.push(H);
      }
    }
    function n(V, H) {
      if (!e) return null;
      for (; H !== null; )
        t(V, H), H = H.sibling;
      return null;
    }
    function l(V) {
      for (var H = /* @__PURE__ */ new Map(); V !== null; )
        V.key !== null ? H.set(V.key, V) : H.set(V.index, V), V = V.sibling;
      return H;
    }
    function r(V, H) {
      return V = Aa(V, H), V.index = 0, V.sibling = null, V;
    }
    function u(V, H, Z) {
      return V.index = Z, e ? (Z = V.alternate, Z !== null ? (Z = Z.index, Z < H ? (V.flags |= 67108866, H) : Z) : (V.flags |= 67108866, H)) : (V.flags |= 1048576, H);
    }
    function p(V) {
      return e && V.alternate === null && (V.flags |= 67108866), V;
    }
    function b(V, H, Z, pe) {
      return H === null || H.tag !== 6 ? (H = Lo(Z, V.mode, pe), H.return = V, H) : (H = r(H, Z), H.return = V, H);
    }
    function D(V, H, Z, pe) {
      var $e = Z.type;
      return $e === q ? ue(
        V,
        H,
        Z.props.children,
        pe,
        Z.key
      ) : H !== null && (H.elementType === $e || typeof $e == "object" && $e !== null && $e.$$typeof === F && Ml($e) === H.type) ? (H = r(H, Z.props), ei(H, Z), H.return = V, H) : (H = er(
        Z.type,
        Z.key,
        Z.props,
        null,
        V.mode,
        pe
      ), ei(H, Z), H.return = V, H);
    }
    function Q(V, H, Z, pe) {
      return H === null || H.tag !== 4 || H.stateNode.containerInfo !== Z.containerInfo || H.stateNode.implementation !== Z.implementation ? (H = zo(Z, V.mode, pe), H.return = V, H) : (H = r(H, Z.children || []), H.return = V, H);
    }
    function ue(V, H, Z, pe, $e) {
      return H === null || H.tag !== 7 ? (H = Tl(
        Z,
        V.mode,
        pe,
        $e
      ), H.return = V, H) : (H = r(H, Z), H.return = V, H);
    }
    function ge(V, H, Z) {
      if (typeof H == "string" && H !== "" || typeof H == "number" || typeof H == "bigint")
        return H = Lo(
          "" + H,
          V.mode,
          Z
        ), H.return = V, H;
      if (typeof H == "object" && H !== null) {
        switch (H.$$typeof) {
          case S:
            return Z = er(
              H.type,
              H.key,
              H.props,
              null,
              V.mode,
              Z
            ), ei(Z, H), Z.return = V, Z;
          case E:
            return H = zo(
              H,
              V.mode,
              Z
            ), H.return = V, H;
          case F:
            return H = Ml(H), ge(V, H, Z);
        }
        if (ye(H) || J(H))
          return H = Tl(
            H,
            V.mode,
            Z,
            null
          ), H.return = V, H;
        if (typeof H.then == "function")
          return ge(V, rr(H), Z);
        if (H.$$typeof === R)
          return ge(
            V,
            ar(V, H),
            Z
          );
        or(V, H);
      }
      return null;
    }
    function P(V, H, Z, pe) {
      var $e = H !== null ? H.key : null;
      if (typeof Z == "string" && Z !== "" || typeof Z == "number" || typeof Z == "bigint")
        return $e !== null ? null : b(V, H, "" + Z, pe);
      if (typeof Z == "object" && Z !== null) {
        switch (Z.$$typeof) {
          case S:
            return Z.key === $e ? D(V, H, Z, pe) : null;
          case E:
            return Z.key === $e ? Q(V, H, Z, pe) : null;
          case F:
            return Z = Ml(Z), P(V, H, Z, pe);
        }
        if (ye(Z) || J(Z))
          return $e !== null ? null : ue(V, H, Z, pe, null);
        if (typeof Z.then == "function")
          return P(
            V,
            H,
            rr(Z),
            pe
          );
        if (Z.$$typeof === R)
          return P(
            V,
            H,
            ar(V, Z),
            pe
          );
        or(V, Z);
      }
      return null;
    }
    function ae(V, H, Z, pe, $e) {
      if (typeof pe == "string" && pe !== "" || typeof pe == "number" || typeof pe == "bigint")
        return V = V.get(Z) || null, b(H, V, "" + pe, $e);
      if (typeof pe == "object" && pe !== null) {
        switch (pe.$$typeof) {
          case S:
            return V = V.get(
              pe.key === null ? Z : pe.key
            ) || null, D(H, V, pe, $e);
          case E:
            return V = V.get(
              pe.key === null ? Z : pe.key
            ) || null, Q(H, V, pe, $e);
          case F:
            return pe = Ml(pe), ae(
              V,
              H,
              Z,
              pe,
              $e
            );
        }
        if (ye(pe) || J(pe))
          return V = V.get(Z) || null, ue(H, V, pe, $e, null);
        if (typeof pe.then == "function")
          return ae(
            V,
            H,
            Z,
            rr(pe),
            $e
          );
        if (pe.$$typeof === R)
          return ae(
            V,
            H,
            Z,
            ar(H, pe),
            $e
          );
        or(H, pe);
      }
      return null;
    }
    function Ue(V, H, Z, pe) {
      for (var $e = null, Et = null, qe = H, it = H = 0, mt = null; qe !== null && it < Z.length; it++) {
        qe.index > it ? (mt = qe, qe = null) : mt = qe.sibling;
        var jt = P(
          V,
          qe,
          Z[it],
          pe
        );
        if (jt === null) {
          qe === null && (qe = mt);
          break;
        }
        e && qe && jt.alternate === null && t(V, qe), H = u(jt, H, it), Et === null ? $e = jt : Et.sibling = jt, Et = jt, qe = mt;
      }
      if (it === Z.length)
        return n(V, qe), vt && Ea(V, it), $e;
      if (qe === null) {
        for (; it < Z.length; it++)
          qe = ge(V, Z[it], pe), qe !== null && (H = u(
            qe,
            H,
            it
          ), Et === null ? $e = qe : Et.sibling = qe, Et = qe);
        return vt && Ea(V, it), $e;
      }
      for (qe = l(qe); it < Z.length; it++)
        mt = ae(
          qe,
          V,
          it,
          Z[it],
          pe
        ), mt !== null && (e && mt.alternate !== null && qe.delete(
          mt.key === null ? it : mt.key
        ), H = u(
          mt,
          H,
          it
        ), Et === null ? $e = mt : Et.sibling = mt, Et = mt);
      return e && qe.forEach(function(hl) {
        return t(V, hl);
      }), vt && Ea(V, it), $e;
    }
    function We(V, H, Z, pe) {
      if (Z == null) throw Error(c(151));
      for (var $e = null, Et = null, qe = H, it = H = 0, mt = null, jt = Z.next(); qe !== null && !jt.done; it++, jt = Z.next()) {
        qe.index > it ? (mt = qe, qe = null) : mt = qe.sibling;
        var hl = P(V, qe, jt.value, pe);
        if (hl === null) {
          qe === null && (qe = mt);
          break;
        }
        e && qe && hl.alternate === null && t(V, qe), H = u(hl, H, it), Et === null ? $e = hl : Et.sibling = hl, Et = hl, qe = mt;
      }
      if (jt.done)
        return n(V, qe), vt && Ea(V, it), $e;
      if (qe === null) {
        for (; !jt.done; it++, jt = Z.next())
          jt = ge(V, jt.value, pe), jt !== null && (H = u(jt, H, it), Et === null ? $e = jt : Et.sibling = jt, Et = jt);
        return vt && Ea(V, it), $e;
      }
      for (qe = l(qe); !jt.done; it++, jt = Z.next())
        jt = ae(qe, V, it, jt.value, pe), jt !== null && (e && jt.alternate !== null && qe.delete(jt.key === null ? it : jt.key), H = u(jt, H, it), Et === null ? $e = jt : Et.sibling = jt, Et = jt);
      return e && qe.forEach(function(qb) {
        return t(V, qb);
      }), vt && Ea(V, it), $e;
    }
    function It(V, H, Z, pe) {
      if (typeof Z == "object" && Z !== null && Z.type === q && Z.key === null && (Z = Z.props.children), typeof Z == "object" && Z !== null) {
        switch (Z.$$typeof) {
          case S:
            e: {
              for (var $e = Z.key; H !== null; ) {
                if (H.key === $e) {
                  if ($e = Z.type, $e === q) {
                    if (H.tag === 7) {
                      n(
                        V,
                        H.sibling
                      ), pe = r(
                        H,
                        Z.props.children
                      ), pe.return = V, V = pe;
                      break e;
                    }
                  } else if (H.elementType === $e || typeof $e == "object" && $e !== null && $e.$$typeof === F && Ml($e) === H.type) {
                    n(
                      V,
                      H.sibling
                    ), pe = r(H, Z.props), ei(pe, Z), pe.return = V, V = pe;
                    break e;
                  }
                  n(V, H);
                  break;
                } else t(V, H);
                H = H.sibling;
              }
              Z.type === q ? (pe = Tl(
                Z.props.children,
                V.mode,
                pe,
                Z.key
              ), pe.return = V, V = pe) : (pe = er(
                Z.type,
                Z.key,
                Z.props,
                null,
                V.mode,
                pe
              ), ei(pe, Z), pe.return = V, V = pe);
            }
            return p(V);
          case E:
            e: {
              for ($e = Z.key; H !== null; ) {
                if (H.key === $e)
                  if (H.tag === 4 && H.stateNode.containerInfo === Z.containerInfo && H.stateNode.implementation === Z.implementation) {
                    n(
                      V,
                      H.sibling
                    ), pe = r(H, Z.children || []), pe.return = V, V = pe;
                    break e;
                  } else {
                    n(V, H);
                    break;
                  }
                else t(V, H);
                H = H.sibling;
              }
              pe = zo(Z, V.mode, pe), pe.return = V, V = pe;
            }
            return p(V);
          case F:
            return Z = Ml(Z), It(
              V,
              H,
              Z,
              pe
            );
        }
        if (ye(Z))
          return Ue(
            V,
            H,
            Z,
            pe
          );
        if (J(Z)) {
          if ($e = J(Z), typeof $e != "function") throw Error(c(150));
          return Z = $e.call(Z), We(
            V,
            H,
            Z,
            pe
          );
        }
        if (typeof Z.then == "function")
          return It(
            V,
            H,
            rr(Z),
            pe
          );
        if (Z.$$typeof === R)
          return It(
            V,
            H,
            ar(V, Z),
            pe
          );
        or(V, Z);
      }
      return typeof Z == "string" && Z !== "" || typeof Z == "number" || typeof Z == "bigint" ? (Z = "" + Z, H !== null && H.tag === 6 ? (n(V, H.sibling), pe = r(H, Z), pe.return = V, V = pe) : (n(V, H), pe = Lo(Z, V.mode, pe), pe.return = V, V = pe), p(V)) : n(V, H);
    }
    return function(V, H, Z, pe) {
      try {
        Ws = 0;
        var $e = It(
          V,
          H,
          Z,
          pe
        );
        return cs = null, $e;
      } catch (qe) {
        if (qe === os || qe === sr) throw qe;
        var Et = Fn(29, qe, null, V.mode);
        return Et.lanes = pe, Et.return = V, Et;
      }
    };
  }
  var Ll = af(!0), lf = af(!1), Fa = !1;
  function Zo(e) {
    e.updateQueue = {
      baseState: e.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function Qo(e, t) {
    e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
      baseState: e.baseState,
      firstBaseUpdate: e.firstBaseUpdate,
      lastBaseUpdate: e.lastBaseUpdate,
      shared: e.shared,
      callbacks: null
    });
  }
  function Ja(e) {
    return { lane: e, tag: 0, payload: null, callback: null, next: null };
  }
  function Wa(e, t, n) {
    var l = e.updateQueue;
    if (l === null) return null;
    if (l = l.shared, (_t & 2) !== 0) {
      var r = l.pending;
      return r === null ? t.next = t : (t.next = r.next, r.next = t), l.pending = t, t = Wi(e), qd(e, null, n), t;
    }
    return Ji(e, l, t, n), Wi(e);
  }
  function ti(e, t, n) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (n & 4194048) !== 0)) {
      var l = t.lanes;
      l &= e.pendingLanes, n |= l, t.lanes = n, Nt(e, n);
    }
  }
  function Po(e, t) {
    var n = e.updateQueue, l = e.alternate;
    if (l !== null && (l = l.updateQueue, n === l)) {
      var r = null, u = null;
      if (n = n.firstBaseUpdate, n !== null) {
        do {
          var p = {
            lane: n.lane,
            tag: n.tag,
            payload: n.payload,
            callback: null,
            next: null
          };
          u === null ? r = u = p : u = u.next = p, n = n.next;
        } while (n !== null);
        u === null ? r = u = t : u = u.next = t;
      } else r = u = t;
      n = {
        baseState: l.baseState,
        firstBaseUpdate: r,
        lastBaseUpdate: u,
        shared: l.shared,
        callbacks: l.callbacks
      }, e.updateQueue = n;
      return;
    }
    e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
  }
  var Fo = !1;
  function ni() {
    if (Fo) {
      var e = rs;
      if (e !== null) throw e;
    }
  }
  function ai(e, t, n, l) {
    Fo = !1;
    var r = e.updateQueue;
    Fa = !1;
    var u = r.firstBaseUpdate, p = r.lastBaseUpdate, b = r.shared.pending;
    if (b !== null) {
      r.shared.pending = null;
      var D = b, Q = D.next;
      D.next = null, p === null ? u = Q : p.next = Q, p = D;
      var ue = e.alternate;
      ue !== null && (ue = ue.updateQueue, b = ue.lastBaseUpdate, b !== p && (b === null ? ue.firstBaseUpdate = Q : b.next = Q, ue.lastBaseUpdate = D));
    }
    if (u !== null) {
      var ge = r.baseState;
      p = 0, ue = Q = D = null, b = u;
      do {
        var P = b.lane & -536870913, ae = P !== b.lane;
        if (ae ? (ht & P) === P : (l & P) === P) {
          P !== 0 && P === is && (Fo = !0), ue !== null && (ue = ue.next = {
            lane: 0,
            tag: b.tag,
            payload: b.payload,
            callback: null,
            next: null
          });
          e: {
            var Ue = e, We = b;
            P = t;
            var It = n;
            switch (We.tag) {
              case 1:
                if (Ue = We.payload, typeof Ue == "function") {
                  ge = Ue.call(It, ge, P);
                  break e;
                }
                ge = Ue;
                break e;
              case 3:
                Ue.flags = Ue.flags & -65537 | 128;
              case 0:
                if (Ue = We.payload, P = typeof Ue == "function" ? Ue.call(It, ge, P) : Ue, P == null) break e;
                ge = A({}, ge, P);
                break e;
              case 2:
                Fa = !0;
            }
          }
          P = b.callback, P !== null && (e.flags |= 64, ae && (e.flags |= 8192), ae = r.callbacks, ae === null ? r.callbacks = [P] : ae.push(P));
        } else
          ae = {
            lane: P,
            tag: b.tag,
            payload: b.payload,
            callback: b.callback,
            next: null
          }, ue === null ? (Q = ue = ae, D = ge) : ue = ue.next = ae, p |= P;
        if (b = b.next, b === null) {
          if (b = r.shared.pending, b === null)
            break;
          ae = b, b = ae.next, ae.next = null, r.lastBaseUpdate = ae, r.shared.pending = null;
        }
      } while (!0);
      ue === null && (D = ge), r.baseState = D, r.firstBaseUpdate = Q, r.lastBaseUpdate = ue, u === null && (r.shared.lanes = 0), ll |= p, e.lanes = p, e.memoizedState = ge;
    }
  }
  function sf(e, t) {
    if (typeof e != "function")
      throw Error(c(191, e));
    e.call(t);
  }
  function rf(e, t) {
    var n = e.callbacks;
    if (n !== null)
      for (e.callbacks = null, e = 0; e < n.length; e++)
        sf(n[e], t);
  }
  var us = C(null), cr = C(0);
  function of(e, t) {
    e = Ua, le(cr, e), le(us, t), Ua = e | t.baseLanes;
  }
  function Jo() {
    le(cr, Ua), le(us, us.current);
  }
  function Wo() {
    Ua = cr.current, I(us), I(cr);
  }
  var Jn = C(null), ua = null;
  function el(e) {
    var t = e.alternate;
    le(on, on.current & 1), le(Jn, e), ua === null && (t === null || us.current !== null || t.memoizedState !== null) && (ua = e);
  }
  function ec(e) {
    le(on, on.current), le(Jn, e), ua === null && (ua = e);
  }
  function cf(e) {
    e.tag === 22 ? (le(on, on.current), le(Jn, e), ua === null && (ua = e)) : tl();
  }
  function tl() {
    le(on, on.current), le(Jn, Jn.current);
  }
  function Wn(e) {
    I(Jn), ua === e && (ua = null), I(on);
  }
  var on = C(0);
  function ur(e) {
    for (var t = e; t !== null; ) {
      if (t.tag === 13) {
        var n = t.memoizedState;
        if (n !== null && (n = n.dehydrated, n === null || iu(n) || ru(n)))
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
  var _a = 0, lt = null, Ut = null, hn = null, dr = !1, ds = !1, zl = !1, fr = 0, li = 0, fs = null, Dy = 0;
  function tn() {
    throw Error(c(321));
  }
  function tc(e, t) {
    if (t === null) return !1;
    for (var n = 0; n < t.length && n < e.length; n++)
      if (!Pn(e[n], t[n])) return !1;
    return !0;
  }
  function nc(e, t, n, l, r, u) {
    return _a = u, lt = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, L.H = e === null || e.memoizedState === null ? $f : yc, zl = !1, u = n(l, r), zl = !1, ds && (u = df(
      t,
      n,
      l,
      r
    )), uf(e), u;
  }
  function uf(e) {
    L.H = ri;
    var t = Ut !== null && Ut.next !== null;
    if (_a = 0, hn = Ut = lt = null, dr = !1, li = 0, fs = null, t) throw Error(c(300));
    e === null || mn || (e = e.dependencies, e !== null && nr(e) && (mn = !0));
  }
  function df(e, t, n, l) {
    lt = e;
    var r = 0;
    do {
      if (ds && (fs = null), li = 0, ds = !1, 25 <= r) throw Error(c(301));
      if (r += 1, hn = Ut = null, e.updateQueue != null) {
        var u = e.updateQueue;
        u.lastEffect = null, u.events = null, u.stores = null, u.memoCache != null && (u.memoCache.index = 0);
      }
      L.H = Xf, u = t(n, l);
    } while (ds);
    return u;
  }
  function Ry() {
    var e = L.H, t = e.useState()[0];
    return t = typeof t.then == "function" ? si(t) : t, e = e.useState()[0], (Ut !== null ? Ut.memoizedState : null) !== e && (lt.flags |= 1024), t;
  }
  function ac() {
    var e = fr !== 0;
    return fr = 0, e;
  }
  function lc(e, t, n) {
    t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
  }
  function sc(e) {
    if (dr) {
      for (e = e.memoizedState; e !== null; ) {
        var t = e.queue;
        t !== null && (t.pending = null), e = e.next;
      }
      dr = !1;
    }
    _a = 0, hn = Ut = lt = null, ds = !1, li = fr = 0, fs = null;
  }
  function zn() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return hn === null ? lt.memoizedState = hn = e : hn = hn.next = e, hn;
  }
  function cn() {
    if (Ut === null) {
      var e = lt.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = Ut.next;
    var t = hn === null ? lt.memoizedState : hn.next;
    if (t !== null)
      hn = t, Ut = e;
    else {
      if (e === null)
        throw lt.alternate === null ? Error(c(467)) : Error(c(310));
      Ut = e, e = {
        memoizedState: Ut.memoizedState,
        baseState: Ut.baseState,
        baseQueue: Ut.baseQueue,
        queue: Ut.queue,
        next: null
      }, hn === null ? lt.memoizedState = hn = e : hn = hn.next = e;
    }
    return hn;
  }
  function pr() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function si(e) {
    var t = li;
    return li += 1, fs === null && (fs = []), e = ef(fs, e, t), t = lt, (hn === null ? t.memoizedState : hn.next) === null && (t = t.alternate, L.H = t === null || t.memoizedState === null ? $f : yc), e;
  }
  function hr(e) {
    if (e !== null && typeof e == "object") {
      if (typeof e.then == "function") return si(e);
      if (e.$$typeof === R) return _n(e);
    }
    throw Error(c(438, String(e)));
  }
  function ic(e) {
    var t = null, n = lt.updateQueue;
    if (n !== null && (t = n.memoCache), t == null) {
      var l = lt.alternate;
      l !== null && (l = l.updateQueue, l !== null && (l = l.memoCache, l != null && (t = {
        data: l.data.map(function(r) {
          return r.slice();
        }),
        index: 0
      })));
    }
    if (t == null && (t = { data: [], index: 0 }), n === null && (n = pr(), lt.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0)
      for (n = t.data[t.index] = Array(e), l = 0; l < e; l++)
        n[l] = re;
    return t.index++, n;
  }
  function Ca(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function mr(e) {
    var t = cn();
    return rc(t, Ut, e);
  }
  function rc(e, t, n) {
    var l = e.queue;
    if (l === null) throw Error(c(311));
    l.lastRenderedReducer = n;
    var r = e.baseQueue, u = l.pending;
    if (u !== null) {
      if (r !== null) {
        var p = r.next;
        r.next = u.next, u.next = p;
      }
      t.baseQueue = r = u, l.pending = null;
    }
    if (u = e.baseState, r === null) e.memoizedState = u;
    else {
      t = r.next;
      var b = p = null, D = null, Q = t, ue = !1;
      do {
        var ge = Q.lane & -536870913;
        if (ge !== Q.lane ? (ht & ge) === ge : (_a & ge) === ge) {
          var P = Q.revertLane;
          if (P === 0)
            D !== null && (D = D.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: Q.action,
              hasEagerState: Q.hasEagerState,
              eagerState: Q.eagerState,
              next: null
            }), ge === is && (ue = !0);
          else if ((_a & P) === P) {
            Q = Q.next, P === is && (ue = !0);
            continue;
          } else
            ge = {
              lane: 0,
              revertLane: Q.revertLane,
              gesture: null,
              action: Q.action,
              hasEagerState: Q.hasEagerState,
              eagerState: Q.eagerState,
              next: null
            }, D === null ? (b = D = ge, p = u) : D = D.next = ge, lt.lanes |= P, ll |= P;
          ge = Q.action, zl && n(u, ge), u = Q.hasEagerState ? Q.eagerState : n(u, ge);
        } else
          P = {
            lane: ge,
            revertLane: Q.revertLane,
            gesture: Q.gesture,
            action: Q.action,
            hasEagerState: Q.hasEagerState,
            eagerState: Q.eagerState,
            next: null
          }, D === null ? (b = D = P, p = u) : D = D.next = P, lt.lanes |= ge, ll |= ge;
        Q = Q.next;
      } while (Q !== null && Q !== t);
      if (D === null ? p = u : D.next = b, !Pn(u, e.memoizedState) && (mn = !0, ue && (n = rs, n !== null)))
        throw n;
      e.memoizedState = u, e.baseState = p, e.baseQueue = D, l.lastRenderedState = u;
    }
    return r === null && (l.lanes = 0), [e.memoizedState, l.dispatch];
  }
  function oc(e) {
    var t = cn(), n = t.queue;
    if (n === null) throw Error(c(311));
    n.lastRenderedReducer = e;
    var l = n.dispatch, r = n.pending, u = t.memoizedState;
    if (r !== null) {
      n.pending = null;
      var p = r = r.next;
      do
        u = e(u, p.action), p = p.next;
      while (p !== r);
      Pn(u, t.memoizedState) || (mn = !0), t.memoizedState = u, t.baseQueue === null && (t.baseState = u), n.lastRenderedState = u;
    }
    return [u, l];
  }
  function ff(e, t, n) {
    var l = lt, r = cn(), u = vt;
    if (u) {
      if (n === void 0) throw Error(c(407));
      n = n();
    } else n = t();
    var p = !Pn(
      (Ut || r).memoizedState,
      n
    );
    if (p && (r.memoizedState = n, mn = !0), r = r.queue, dc(mf.bind(null, l, r, e), [
      e
    ]), r.getSnapshot !== t || p || hn !== null && hn.memoizedState.tag & 1) {
      if (l.flags |= 2048, ps(
        9,
        { destroy: void 0 },
        hf.bind(
          null,
          l,
          r,
          n,
          t
        ),
        null
      ), Vt === null) throw Error(c(349));
      u || (_a & 127) !== 0 || pf(l, t, n);
    }
    return n;
  }
  function pf(e, t, n) {
    e.flags |= 16384, e = { getSnapshot: t, value: n }, t = lt.updateQueue, t === null ? (t = pr(), lt.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
  }
  function hf(e, t, n, l) {
    t.value = n, t.getSnapshot = l, gf(t) && yf(e);
  }
  function mf(e, t, n) {
    return n(function() {
      gf(t) && yf(e);
    });
  }
  function gf(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var n = t();
      return !Pn(e, n);
    } catch {
      return !0;
    }
  }
  function yf(e) {
    var t = jl(e, 2);
    t !== null && $n(t, e, 2);
  }
  function cc(e) {
    var t = zn();
    if (typeof e == "function") {
      var n = e;
      if (e = n(), zl) {
        Gt(!0);
        try {
          n();
        } finally {
          Gt(!1);
        }
      }
    }
    return t.memoizedState = t.baseState = e, t.queue = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Ca,
      lastRenderedState: e
    }, t;
  }
  function bf(e, t, n, l) {
    return e.baseState = n, rc(
      e,
      Ut,
      typeof l == "function" ? l : Ca
    );
  }
  function My(e, t, n, l, r) {
    if (br(e)) throw Error(c(485));
    if (e = t.action, e !== null) {
      var u = {
        payload: r,
        action: e,
        next: null,
        isTransition: !0,
        status: "pending",
        value: null,
        reason: null,
        listeners: [],
        then: function(p) {
          u.listeners.push(p);
        }
      };
      L.T !== null ? n(!0) : u.isTransition = !1, l(u), n = t.pending, n === null ? (u.next = t.pending = u, vf(t, u)) : (u.next = n.next, t.pending = n.next = u);
    }
  }
  function vf(e, t) {
    var n = t.action, l = t.payload, r = e.state;
    if (t.isTransition) {
      var u = L.T, p = {};
      L.T = p;
      try {
        var b = n(r, l), D = L.S;
        D !== null && D(p, b), kf(e, t, b);
      } catch (Q) {
        uc(e, t, Q);
      } finally {
        u !== null && p.types !== null && (u.types = p.types), L.T = u;
      }
    } else
      try {
        u = n(r, l), kf(e, t, u);
      } catch (Q) {
        uc(e, t, Q);
      }
  }
  function kf(e, t, n) {
    n !== null && typeof n == "object" && typeof n.then == "function" ? n.then(
      function(l) {
        xf(e, t, l);
      },
      function(l) {
        return uc(e, t, l);
      }
    ) : xf(e, t, n);
  }
  function xf(e, t, n) {
    t.status = "fulfilled", t.value = n, Sf(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, vf(e, n)));
  }
  function uc(e, t, n) {
    var l = e.pending;
    if (e.pending = null, l !== null) {
      l = l.next;
      do
        t.status = "rejected", t.reason = n, Sf(t), t = t.next;
      while (t !== l);
    }
    e.action = null;
  }
  function Sf(e) {
    e = e.listeners;
    for (var t = 0; t < e.length; t++) (0, e[t])();
  }
  function wf(e, t) {
    return t;
  }
  function Nf(e, t) {
    if (vt) {
      var n = Vt.formState;
      if (n !== null) {
        e: {
          var l = lt;
          if (vt) {
            if (Xt) {
              t: {
                for (var r = Xt, u = ca; r.nodeType !== 8; ) {
                  if (!u) {
                    r = null;
                    break t;
                  }
                  if (r = da(
                    r.nextSibling
                  ), r === null) {
                    r = null;
                    break t;
                  }
                }
                u = r.data, r = u === "F!" || u === "F" ? r : null;
              }
              if (r) {
                Xt = da(
                  r.nextSibling
                ), l = r.data === "F!";
                break e;
              }
            }
            Qa(l);
          }
          l = !1;
        }
        l && (t = n[0]);
      }
    }
    return n = zn(), n.memoizedState = n.baseState = t, l = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: wf,
      lastRenderedState: t
    }, n.queue = l, n = Vf.bind(
      null,
      lt,
      l
    ), l.dispatch = n, l = cc(!1), u = gc.bind(
      null,
      lt,
      !1,
      l.queue
    ), l = zn(), r = {
      state: t,
      dispatch: null,
      action: e,
      pending: null
    }, l.queue = r, n = My.bind(
      null,
      lt,
      r,
      u,
      n
    ), r.dispatch = n, l.memoizedState = e, [t, n, !1];
  }
  function Af(e) {
    var t = cn();
    return Ef(t, Ut, e);
  }
  function Ef(e, t, n) {
    if (t = rc(
      e,
      t,
      wf
    )[0], e = mr(Ca)[0], typeof t == "object" && t !== null && typeof t.then == "function")
      try {
        var l = si(t);
      } catch (p) {
        throw p === os ? sr : p;
      }
    else l = t;
    t = cn();
    var r = t.queue, u = r.dispatch;
    return n !== t.memoizedState && (lt.flags |= 2048, ps(
      9,
      { destroy: void 0 },
      Oy.bind(null, r, n),
      null
    )), [l, u, e];
  }
  function Oy(e, t) {
    e.action = t;
  }
  function jf(e) {
    var t = cn(), n = Ut;
    if (n !== null)
      return Ef(t, n, e);
    cn(), t = t.memoizedState, n = cn();
    var l = n.queue.dispatch;
    return n.memoizedState = e, [t, l, !1];
  }
  function ps(e, t, n, l) {
    return e = { tag: e, create: n, deps: l, inst: t, next: null }, t = lt.updateQueue, t === null && (t = pr(), lt.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (l = n.next, n.next = e, e.next = l, t.lastEffect = e), e;
  }
  function Tf() {
    return cn().memoizedState;
  }
  function gr(e, t, n, l) {
    var r = zn();
    lt.flags |= e, r.memoizedState = ps(
      1 | t,
      { destroy: void 0 },
      n,
      l === void 0 ? null : l
    );
  }
  function yr(e, t, n, l) {
    var r = cn();
    l = l === void 0 ? null : l;
    var u = r.memoizedState.inst;
    Ut !== null && l !== null && tc(l, Ut.memoizedState.deps) ? r.memoizedState = ps(t, u, n, l) : (lt.flags |= e, r.memoizedState = ps(
      1 | t,
      u,
      n,
      l
    ));
  }
  function _f(e, t) {
    gr(8390656, 8, e, t);
  }
  function dc(e, t) {
    yr(2048, 8, e, t);
  }
  function Ly(e) {
    lt.flags |= 4;
    var t = lt.updateQueue;
    if (t === null)
      t = pr(), lt.updateQueue = t, t.events = [e];
    else {
      var n = t.events;
      n === null ? t.events = [e] : n.push(e);
    }
  }
  function Cf(e) {
    var t = cn().memoizedState;
    return Ly({ ref: t, nextImpl: e }), function() {
      if ((_t & 2) !== 0) throw Error(c(440));
      return t.impl.apply(void 0, arguments);
    };
  }
  function Df(e, t) {
    return yr(4, 2, e, t);
  }
  function Rf(e, t) {
    return yr(4, 4, e, t);
  }
  function Mf(e, t) {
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
  function Of(e, t, n) {
    n = n != null ? n.concat([e]) : null, yr(4, 4, Mf.bind(null, t, e), n);
  }
  function fc() {
  }
  function Lf(e, t) {
    var n = cn();
    t = t === void 0 ? null : t;
    var l = n.memoizedState;
    return t !== null && tc(t, l[1]) ? l[0] : (n.memoizedState = [e, t], e);
  }
  function zf(e, t) {
    var n = cn();
    t = t === void 0 ? null : t;
    var l = n.memoizedState;
    if (t !== null && tc(t, l[1]))
      return l[0];
    if (l = e(), zl) {
      Gt(!0);
      try {
        e();
      } finally {
        Gt(!1);
      }
    }
    return n.memoizedState = [l, t], l;
  }
  function pc(e, t, n) {
    return n === void 0 || (_a & 1073741824) !== 0 && (ht & 261930) === 0 ? e.memoizedState = t : (e.memoizedState = n, e = Up(), lt.lanes |= e, ll |= e, n);
  }
  function Uf(e, t, n, l) {
    return Pn(n, t) ? n : us.current !== null ? (e = pc(e, n, l), Pn(e, t) || (mn = !0), e) : (_a & 42) === 0 || (_a & 1073741824) !== 0 && (ht & 261930) === 0 ? (mn = !0, e.memoizedState = n) : (e = Up(), lt.lanes |= e, ll |= e, t);
  }
  function Bf(e, t, n, l, r) {
    var u = Y.p;
    Y.p = u !== 0 && 8 > u ? u : 8;
    var p = L.T, b = {};
    L.T = b, gc(e, !1, t, n);
    try {
      var D = r(), Q = L.S;
      if (Q !== null && Q(b, D), D !== null && typeof D == "object" && typeof D.then == "function") {
        var ue = Cy(
          D,
          l
        );
        ii(
          e,
          t,
          ue,
          na(e)
        );
      } else
        ii(
          e,
          t,
          l,
          na(e)
        );
    } catch (ge) {
      ii(
        e,
        t,
        { then: function() {
        }, status: "rejected", reason: ge },
        na()
      );
    } finally {
      Y.p = u, p !== null && b.types !== null && (p.types = b.types), L.T = p;
    }
  }
  function zy() {
  }
  function hc(e, t, n, l) {
    if (e.tag !== 5) throw Error(c(476));
    var r = If(e).queue;
    Bf(
      e,
      r,
      t,
      X,
      n === null ? zy : function() {
        return Hf(e), n(l);
      }
    );
  }
  function If(e) {
    var t = e.memoizedState;
    if (t !== null) return t;
    t = {
      memoizedState: X,
      baseState: X,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Ca,
        lastRenderedState: X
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
        lastRenderedReducer: Ca,
        lastRenderedState: n
      },
      next: null
    }, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
  }
  function Hf(e) {
    var t = If(e);
    t.next === null && (t = e.alternate.memoizedState), ii(
      e,
      t.next.queue,
      {},
      na()
    );
  }
  function mc() {
    return _n(wi);
  }
  function qf() {
    return cn().memoizedState;
  }
  function Gf() {
    return cn().memoizedState;
  }
  function Uy(e) {
    for (var t = e.return; t !== null; ) {
      switch (t.tag) {
        case 24:
        case 3:
          var n = na();
          e = Ja(n);
          var l = Wa(t, e, n);
          l !== null && ($n(l, t, n), ti(l, t, n)), t = { cache: Yo() }, e.payload = t;
          return;
      }
      t = t.return;
    }
  }
  function By(e, t, n) {
    var l = na();
    n = {
      lane: l,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, br(e) ? Yf(t, n) : (n = Mo(e, t, n, l), n !== null && ($n(n, e, l), Kf(n, t, l)));
  }
  function Vf(e, t, n) {
    var l = na();
    ii(e, t, n, l);
  }
  function ii(e, t, n, l) {
    var r = {
      lane: l,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (br(e)) Yf(t, r);
    else {
      var u = e.alternate;
      if (e.lanes === 0 && (u === null || u.lanes === 0) && (u = t.lastRenderedReducer, u !== null))
        try {
          var p = t.lastRenderedState, b = u(p, n);
          if (r.hasEagerState = !0, r.eagerState = b, Pn(b, p))
            return Ji(e, t, r, 0), Vt === null && Fi(), !1;
        } catch {
        }
      if (n = Mo(e, t, r, l), n !== null)
        return $n(n, e, l), Kf(n, t, l), !0;
    }
    return !1;
  }
  function gc(e, t, n, l) {
    if (l = {
      lane: 2,
      revertLane: Zc(),
      gesture: null,
      action: l,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, br(e)) {
      if (t) throw Error(c(479));
    } else
      t = Mo(
        e,
        n,
        l,
        2
      ), t !== null && $n(t, e, 2);
  }
  function br(e) {
    var t = e.alternate;
    return e === lt || t !== null && t === lt;
  }
  function Yf(e, t) {
    ds = dr = !0;
    var n = e.pending;
    n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
  }
  function Kf(e, t, n) {
    if ((n & 4194048) !== 0) {
      var l = t.lanes;
      l &= e.pendingLanes, n |= l, t.lanes = n, Nt(e, n);
    }
  }
  var ri = {
    readContext: _n,
    use: hr,
    useCallback: tn,
    useContext: tn,
    useEffect: tn,
    useImperativeHandle: tn,
    useLayoutEffect: tn,
    useInsertionEffect: tn,
    useMemo: tn,
    useReducer: tn,
    useRef: tn,
    useState: tn,
    useDebugValue: tn,
    useDeferredValue: tn,
    useTransition: tn,
    useSyncExternalStore: tn,
    useId: tn,
    useHostTransitionStatus: tn,
    useFormState: tn,
    useActionState: tn,
    useOptimistic: tn,
    useMemoCache: tn,
    useCacheRefresh: tn
  };
  ri.useEffectEvent = tn;
  var $f = {
    readContext: _n,
    use: hr,
    useCallback: function(e, t) {
      return zn().memoizedState = [
        e,
        t === void 0 ? null : t
      ], e;
    },
    useContext: _n,
    useEffect: _f,
    useImperativeHandle: function(e, t, n) {
      n = n != null ? n.concat([e]) : null, gr(
        4194308,
        4,
        Mf.bind(null, t, e),
        n
      );
    },
    useLayoutEffect: function(e, t) {
      return gr(4194308, 4, e, t);
    },
    useInsertionEffect: function(e, t) {
      gr(4, 2, e, t);
    },
    useMemo: function(e, t) {
      var n = zn();
      t = t === void 0 ? null : t;
      var l = e();
      if (zl) {
        Gt(!0);
        try {
          e();
        } finally {
          Gt(!1);
        }
      }
      return n.memoizedState = [l, t], l;
    },
    useReducer: function(e, t, n) {
      var l = zn();
      if (n !== void 0) {
        var r = n(t);
        if (zl) {
          Gt(!0);
          try {
            n(t);
          } finally {
            Gt(!1);
          }
        }
      } else r = t;
      return l.memoizedState = l.baseState = r, e = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: e,
        lastRenderedState: r
      }, l.queue = e, e = e.dispatch = By.bind(
        null,
        lt,
        e
      ), [l.memoizedState, e];
    },
    useRef: function(e) {
      var t = zn();
      return e = { current: e }, t.memoizedState = e;
    },
    useState: function(e) {
      e = cc(e);
      var t = e.queue, n = Vf.bind(null, lt, t);
      return t.dispatch = n, [e.memoizedState, n];
    },
    useDebugValue: fc,
    useDeferredValue: function(e, t) {
      var n = zn();
      return pc(n, e, t);
    },
    useTransition: function() {
      var e = cc(!1);
      return e = Bf.bind(
        null,
        lt,
        e.queue,
        !0,
        !1
      ), zn().memoizedState = e, [!1, e];
    },
    useSyncExternalStore: function(e, t, n) {
      var l = lt, r = zn();
      if (vt) {
        if (n === void 0)
          throw Error(c(407));
        n = n();
      } else {
        if (n = t(), Vt === null)
          throw Error(c(349));
        (ht & 127) !== 0 || pf(l, t, n);
      }
      r.memoizedState = n;
      var u = { value: n, getSnapshot: t };
      return r.queue = u, _f(mf.bind(null, l, u, e), [
        e
      ]), l.flags |= 2048, ps(
        9,
        { destroy: void 0 },
        hf.bind(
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
      var e = zn(), t = Vt.identifierPrefix;
      if (vt) {
        var n = ba, l = ya;
        n = (l & ~(1 << 32 - xt(l) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = fr++, 0 < n && (t += "H" + n.toString(32)), t += "_";
      } else
        n = Dy++, t = "_" + t + "r_" + n.toString(32) + "_";
      return e.memoizedState = t;
    },
    useHostTransitionStatus: mc,
    useFormState: Nf,
    useActionState: Nf,
    useOptimistic: function(e) {
      var t = zn();
      t.memoizedState = t.baseState = e;
      var n = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return t.queue = n, t = gc.bind(
        null,
        lt,
        !0,
        n
      ), n.dispatch = t, [e, t];
    },
    useMemoCache: ic,
    useCacheRefresh: function() {
      return zn().memoizedState = Uy.bind(
        null,
        lt
      );
    },
    useEffectEvent: function(e) {
      var t = zn(), n = { impl: e };
      return t.memoizedState = n, function() {
        if ((_t & 2) !== 0)
          throw Error(c(440));
        return n.impl.apply(void 0, arguments);
      };
    }
  }, yc = {
    readContext: _n,
    use: hr,
    useCallback: Lf,
    useContext: _n,
    useEffect: dc,
    useImperativeHandle: Of,
    useInsertionEffect: Df,
    useLayoutEffect: Rf,
    useMemo: zf,
    useReducer: mr,
    useRef: Tf,
    useState: function() {
      return mr(Ca);
    },
    useDebugValue: fc,
    useDeferredValue: function(e, t) {
      var n = cn();
      return Uf(
        n,
        Ut.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = mr(Ca)[0], t = cn().memoizedState;
      return [
        typeof e == "boolean" ? e : si(e),
        t
      ];
    },
    useSyncExternalStore: ff,
    useId: qf,
    useHostTransitionStatus: mc,
    useFormState: Af,
    useActionState: Af,
    useOptimistic: function(e, t) {
      var n = cn();
      return bf(n, Ut, e, t);
    },
    useMemoCache: ic,
    useCacheRefresh: Gf
  };
  yc.useEffectEvent = Cf;
  var Xf = {
    readContext: _n,
    use: hr,
    useCallback: Lf,
    useContext: _n,
    useEffect: dc,
    useImperativeHandle: Of,
    useInsertionEffect: Df,
    useLayoutEffect: Rf,
    useMemo: zf,
    useReducer: oc,
    useRef: Tf,
    useState: function() {
      return oc(Ca);
    },
    useDebugValue: fc,
    useDeferredValue: function(e, t) {
      var n = cn();
      return Ut === null ? pc(n, e, t) : Uf(
        n,
        Ut.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = oc(Ca)[0], t = cn().memoizedState;
      return [
        typeof e == "boolean" ? e : si(e),
        t
      ];
    },
    useSyncExternalStore: ff,
    useId: qf,
    useHostTransitionStatus: mc,
    useFormState: jf,
    useActionState: jf,
    useOptimistic: function(e, t) {
      var n = cn();
      return Ut !== null ? bf(n, Ut, e, t) : (n.baseState = e, [e, n.queue.dispatch]);
    },
    useMemoCache: ic,
    useCacheRefresh: Gf
  };
  Xf.useEffectEvent = Cf;
  function bc(e, t, n, l) {
    t = e.memoizedState, n = n(l, t), n = n == null ? t : A({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
  }
  var vc = {
    enqueueSetState: function(e, t, n) {
      e = e._reactInternals;
      var l = na(), r = Ja(l);
      r.payload = t, n != null && (r.callback = n), t = Wa(e, r, l), t !== null && ($n(t, e, l), ti(t, e, l));
    },
    enqueueReplaceState: function(e, t, n) {
      e = e._reactInternals;
      var l = na(), r = Ja(l);
      r.tag = 1, r.payload = t, n != null && (r.callback = n), t = Wa(e, r, l), t !== null && ($n(t, e, l), ti(t, e, l));
    },
    enqueueForceUpdate: function(e, t) {
      e = e._reactInternals;
      var n = na(), l = Ja(n);
      l.tag = 2, t != null && (l.callback = t), t = Wa(e, l, n), t !== null && ($n(t, e, n), ti(t, e, n));
    }
  };
  function Zf(e, t, n, l, r, u, p) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(l, u, p) : t.prototype && t.prototype.isPureReactComponent ? !Xs(n, l) || !Xs(r, u) : !0;
  }
  function Qf(e, t, n, l) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, l), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, l), t.state !== e && vc.enqueueReplaceState(t, t.state, null);
  }
  function Ul(e, t) {
    var n = t;
    if ("ref" in t) {
      n = {};
      for (var l in t)
        l !== "ref" && (n[l] = t[l]);
    }
    if (e = e.defaultProps) {
      n === t && (n = A({}, n));
      for (var r in e)
        n[r] === void 0 && (n[r] = e[r]);
    }
    return n;
  }
  function Pf(e) {
    Pi(e);
  }
  function Ff(e) {
    console.error(e);
  }
  function Jf(e) {
    Pi(e);
  }
  function vr(e, t) {
    try {
      var n = e.onUncaughtError;
      n(t.value, { componentStack: t.stack });
    } catch (l) {
      setTimeout(function() {
        throw l;
      });
    }
  }
  function Wf(e, t, n) {
    try {
      var l = e.onCaughtError;
      l(n.value, {
        componentStack: n.stack,
        errorBoundary: t.tag === 1 ? t.stateNode : null
      });
    } catch (r) {
      setTimeout(function() {
        throw r;
      });
    }
  }
  function kc(e, t, n) {
    return n = Ja(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
      vr(e, t);
    }, n;
  }
  function ep(e) {
    return e = Ja(e), e.tag = 3, e;
  }
  function tp(e, t, n, l) {
    var r = n.type.getDerivedStateFromError;
    if (typeof r == "function") {
      var u = l.value;
      e.payload = function() {
        return r(u);
      }, e.callback = function() {
        Wf(t, n, l);
      };
    }
    var p = n.stateNode;
    p !== null && typeof p.componentDidCatch == "function" && (e.callback = function() {
      Wf(t, n, l), typeof r != "function" && (sl === null ? sl = /* @__PURE__ */ new Set([this]) : sl.add(this));
      var b = l.stack;
      this.componentDidCatch(l.value, {
        componentStack: b !== null ? b : ""
      });
    });
  }
  function Iy(e, t, n, l, r) {
    if (n.flags |= 32768, l !== null && typeof l == "object" && typeof l.then == "function") {
      if (t = n.alternate, t !== null && ss(
        t,
        n,
        r,
        !0
      ), n = Jn.current, n !== null) {
        switch (n.tag) {
          case 31:
          case 13:
            return ua === null ? Dr() : n.alternate === null && nn === 0 && (nn = 3), n.flags &= -257, n.flags |= 65536, n.lanes = r, l === ir ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = /* @__PURE__ */ new Set([l]) : t.add(l), Kc(e, l, r)), !1;
          case 22:
            return n.flags |= 65536, l === ir ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([l])
            }, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = /* @__PURE__ */ new Set([l]) : n.add(l)), Kc(e, l, r)), !1;
        }
        throw Error(c(435, n.tag));
      }
      return Kc(e, l, r), Dr(), !1;
    }
    if (vt)
      return t = Jn.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = r, l !== Io && (e = Error(c(422), { cause: l }), Ps(ia(e, n)))) : (l !== Io && (t = Error(c(423), {
        cause: l
      }), Ps(
        ia(t, n)
      )), e = e.current.alternate, e.flags |= 65536, r &= -r, e.lanes |= r, l = ia(l, n), r = kc(
        e.stateNode,
        l,
        r
      ), Po(e, r), nn !== 4 && (nn = 2)), !1;
    var u = Error(c(520), { cause: l });
    if (u = ia(u, n), mi === null ? mi = [u] : mi.push(u), nn !== 4 && (nn = 2), t === null) return !0;
    l = ia(l, n), n = t;
    do {
      switch (n.tag) {
        case 3:
          return n.flags |= 65536, e = r & -r, n.lanes |= e, e = kc(n.stateNode, l, e), Po(n, e), !1;
        case 1:
          if (t = n.type, u = n.stateNode, (n.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || u !== null && typeof u.componentDidCatch == "function" && (sl === null || !sl.has(u))))
            return n.flags |= 65536, r &= -r, n.lanes |= r, r = ep(r), tp(
              r,
              e,
              n,
              l
            ), Po(n, r), !1;
      }
      n = n.return;
    } while (n !== null);
    return !1;
  }
  var xc = Error(c(461)), mn = !1;
  function Cn(e, t, n, l) {
    t.child = e === null ? lf(t, null, n, l) : Ll(
      t,
      e.child,
      n,
      l
    );
  }
  function np(e, t, n, l, r) {
    n = n.render;
    var u = t.ref;
    if ("ref" in l) {
      var p = {};
      for (var b in l)
        b !== "ref" && (p[b] = l[b]);
    } else p = l;
    return Dl(t), l = nc(
      e,
      t,
      n,
      p,
      u,
      r
    ), b = ac(), e !== null && !mn ? (lc(e, t, r), Da(e, t, r)) : (vt && b && Uo(t), t.flags |= 1, Cn(e, t, l, r), t.child);
  }
  function ap(e, t, n, l, r) {
    if (e === null) {
      var u = n.type;
      return typeof u == "function" && !Oo(u) && u.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = u, lp(
        e,
        t,
        u,
        l,
        r
      )) : (e = er(
        n.type,
        null,
        l,
        t,
        t.mode,
        r
      ), e.ref = t.ref, e.return = t, t.child = e);
    }
    if (u = e.child, !_c(e, r)) {
      var p = u.memoizedProps;
      if (n = n.compare, n = n !== null ? n : Xs, n(p, l) && e.ref === t.ref)
        return Da(e, t, r);
    }
    return t.flags |= 1, e = Aa(u, l), e.ref = t.ref, e.return = t, t.child = e;
  }
  function lp(e, t, n, l, r) {
    if (e !== null) {
      var u = e.memoizedProps;
      if (Xs(u, l) && e.ref === t.ref)
        if (mn = !1, t.pendingProps = l = u, _c(e, r))
          (e.flags & 131072) !== 0 && (mn = !0);
        else
          return t.lanes = e.lanes, Da(e, t, r);
    }
    return Sc(
      e,
      t,
      n,
      l,
      r
    );
  }
  function sp(e, t, n, l) {
    var r = l.children, u = e !== null ? e.memoizedState : null;
    if (e === null && t.stateNode === null && (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), l.mode === "hidden") {
      if ((t.flags & 128) !== 0) {
        if (u = u !== null ? u.baseLanes | n : n, e !== null) {
          for (l = t.child = e.child, r = 0; l !== null; )
            r = r | l.lanes | l.childLanes, l = l.sibling;
          l = r & ~u;
        } else l = 0, t.child = null;
        return ip(
          e,
          t,
          u,
          n,
          l
        );
      }
      if ((n & 536870912) !== 0)
        t.memoizedState = { baseLanes: 0, cachePool: null }, e !== null && lr(
          t,
          u !== null ? u.cachePool : null
        ), u !== null ? of(t, u) : Jo(), cf(t);
      else
        return l = t.lanes = 536870912, ip(
          e,
          t,
          u !== null ? u.baseLanes | n : n,
          n,
          l
        );
    } else
      u !== null ? (lr(t, u.cachePool), of(t, u), tl(), t.memoizedState = null) : (e !== null && lr(t, null), Jo(), tl());
    return Cn(e, t, r, n), t.child;
  }
  function oi(e, t) {
    return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), t.sibling;
  }
  function ip(e, t, n, l, r) {
    var u = $o();
    return u = u === null ? null : { parent: pn._currentValue, pool: u }, t.memoizedState = {
      baseLanes: n,
      cachePool: u
    }, e !== null && lr(t, null), Jo(), cf(t), e !== null && ss(e, t, l, !0), t.childLanes = r, null;
  }
  function kr(e, t) {
    return t = Sr(
      { mode: t.mode, children: t.children },
      e.mode
    ), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function rp(e, t, n) {
    return Ll(t, e.child, null, n), e = kr(t, t.pendingProps), e.flags |= 2, Wn(t), t.memoizedState = null, e;
  }
  function Hy(e, t, n) {
    var l = t.pendingProps, r = (t.flags & 128) !== 0;
    if (t.flags &= -129, e === null) {
      if (vt) {
        if (l.mode === "hidden")
          return e = kr(t, l), t.lanes = 536870912, oi(null, e);
        if (ec(t), (e = Xt) ? (e = vh(
          e,
          ca
        ), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: Xa !== null ? { id: ya, overflow: ba } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, n = Vd(e), n.return = t, t.child = n, Tn = t, Xt = null)) : e = null, e === null) throw Qa(t);
        return t.lanes = 536870912, null;
      }
      return kr(t, l);
    }
    var u = e.memoizedState;
    if (u !== null) {
      var p = u.dehydrated;
      if (ec(t), r)
        if (t.flags & 256)
          t.flags &= -257, t = rp(
            e,
            t,
            n
          );
        else if (t.memoizedState !== null)
          t.child = e.child, t.flags |= 128, t = null;
        else throw Error(c(558));
      else if (mn || ss(e, t, n, !1), r = (n & e.childLanes) !== 0, mn || r) {
        if (l = Vt, l !== null && (p = Sa(l, n), p !== 0 && p !== u.retryLane))
          throw u.retryLane = p, jl(e, p), $n(l, e, p), xc;
        Dr(), t = rp(
          e,
          t,
          n
        );
      } else
        e = u.treeContext, Xt = da(p.nextSibling), Tn = t, vt = !0, Za = null, ca = !1, e !== null && $d(t, e), t = kr(t, l), t.flags |= 4096;
      return t;
    }
    return e = Aa(e.child, {
      mode: l.mode,
      children: l.children
    }), e.ref = t.ref, t.child = e, e.return = t, e;
  }
  function xr(e, t) {
    var n = t.ref;
    if (n === null)
      e !== null && e.ref !== null && (t.flags |= 4194816);
    else {
      if (typeof n != "function" && typeof n != "object")
        throw Error(c(284));
      (e === null || e.ref !== n) && (t.flags |= 4194816);
    }
  }
  function Sc(e, t, n, l, r) {
    return Dl(t), n = nc(
      e,
      t,
      n,
      l,
      void 0,
      r
    ), l = ac(), e !== null && !mn ? (lc(e, t, r), Da(e, t, r)) : (vt && l && Uo(t), t.flags |= 1, Cn(e, t, n, r), t.child);
  }
  function op(e, t, n, l, r, u) {
    return Dl(t), t.updateQueue = null, n = df(
      t,
      l,
      n,
      r
    ), uf(e), l = ac(), e !== null && !mn ? (lc(e, t, u), Da(e, t, u)) : (vt && l && Uo(t), t.flags |= 1, Cn(e, t, n, u), t.child);
  }
  function cp(e, t, n, l, r) {
    if (Dl(t), t.stateNode === null) {
      var u = ts, p = n.contextType;
      typeof p == "object" && p !== null && (u = _n(p)), u = new n(l, u), t.memoizedState = u.state !== null && u.state !== void 0 ? u.state : null, u.updater = vc, t.stateNode = u, u._reactInternals = t, u = t.stateNode, u.props = l, u.state = t.memoizedState, u.refs = {}, Zo(t), p = n.contextType, u.context = typeof p == "object" && p !== null ? _n(p) : ts, u.state = t.memoizedState, p = n.getDerivedStateFromProps, typeof p == "function" && (bc(
        t,
        n,
        p,
        l
      ), u.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof u.getSnapshotBeforeUpdate == "function" || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (p = u.state, typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount(), p !== u.state && vc.enqueueReplaceState(u, u.state, null), ai(t, l, u, r), ni(), u.state = t.memoizedState), typeof u.componentDidMount == "function" && (t.flags |= 4194308), l = !0;
    } else if (e === null) {
      u = t.stateNode;
      var b = t.memoizedProps, D = Ul(n, b);
      u.props = D;
      var Q = u.context, ue = n.contextType;
      p = ts, typeof ue == "object" && ue !== null && (p = _n(ue));
      var ge = n.getDerivedStateFromProps;
      ue = typeof ge == "function" || typeof u.getSnapshotBeforeUpdate == "function", b = t.pendingProps !== b, ue || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (b || Q !== p) && Qf(
        t,
        u,
        l,
        p
      ), Fa = !1;
      var P = t.memoizedState;
      u.state = P, ai(t, l, u, r), ni(), Q = t.memoizedState, b || P !== Q || Fa ? (typeof ge == "function" && (bc(
        t,
        n,
        ge,
        l
      ), Q = t.memoizedState), (D = Fa || Zf(
        t,
        n,
        D,
        l,
        P,
        Q,
        p
      )) ? (ue || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount()), typeof u.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = l, t.memoizedState = Q), u.props = l, u.state = Q, u.context = p, l = D) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), l = !1);
    } else {
      u = t.stateNode, Qo(e, t), p = t.memoizedProps, ue = Ul(n, p), u.props = ue, ge = t.pendingProps, P = u.context, Q = n.contextType, D = ts, typeof Q == "object" && Q !== null && (D = _n(Q)), b = n.getDerivedStateFromProps, (Q = typeof b == "function" || typeof u.getSnapshotBeforeUpdate == "function") || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (p !== ge || P !== D) && Qf(
        t,
        u,
        l,
        D
      ), Fa = !1, P = t.memoizedState, u.state = P, ai(t, l, u, r), ni();
      var ae = t.memoizedState;
      p !== ge || P !== ae || Fa || e !== null && e.dependencies !== null && nr(e.dependencies) ? (typeof b == "function" && (bc(
        t,
        n,
        b,
        l
      ), ae = t.memoizedState), (ue = Fa || Zf(
        t,
        n,
        ue,
        l,
        P,
        ae,
        D
      ) || e !== null && e.dependencies !== null && nr(e.dependencies)) ? (Q || typeof u.UNSAFE_componentWillUpdate != "function" && typeof u.componentWillUpdate != "function" || (typeof u.componentWillUpdate == "function" && u.componentWillUpdate(l, ae, D), typeof u.UNSAFE_componentWillUpdate == "function" && u.UNSAFE_componentWillUpdate(
        l,
        ae,
        D
      )), typeof u.componentDidUpdate == "function" && (t.flags |= 4), typeof u.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof u.componentDidUpdate != "function" || p === e.memoizedProps && P === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || p === e.memoizedProps && P === e.memoizedState || (t.flags |= 1024), t.memoizedProps = l, t.memoizedState = ae), u.props = l, u.state = ae, u.context = D, l = ue) : (typeof u.componentDidUpdate != "function" || p === e.memoizedProps && P === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || p === e.memoizedProps && P === e.memoizedState || (t.flags |= 1024), l = !1);
    }
    return u = l, xr(e, t), l = (t.flags & 128) !== 0, u || l ? (u = t.stateNode, n = l && typeof n.getDerivedStateFromError != "function" ? null : u.render(), t.flags |= 1, e !== null && l ? (t.child = Ll(
      t,
      e.child,
      null,
      r
    ), t.child = Ll(
      t,
      null,
      n,
      r
    )) : Cn(e, t, n, r), t.memoizedState = u.state, e = t.child) : e = Da(
      e,
      t,
      r
    ), e;
  }
  function up(e, t, n, l) {
    return _l(), t.flags |= 256, Cn(e, t, n, l), t.child;
  }
  var wc = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function Nc(e) {
    return { baseLanes: e, cachePool: Jd() };
  }
  function Ac(e, t, n) {
    return e = e !== null ? e.childLanes & ~n : 0, t && (e |= ta), e;
  }
  function dp(e, t, n) {
    var l = t.pendingProps, r = !1, u = (t.flags & 128) !== 0, p;
    if ((p = u) || (p = e !== null && e.memoizedState === null ? !1 : (on.current & 2) !== 0), p && (r = !0, t.flags &= -129), p = (t.flags & 32) !== 0, t.flags &= -33, e === null) {
      if (vt) {
        if (r ? el(t) : tl(), (e = Xt) ? (e = vh(
          e,
          ca
        ), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: Xa !== null ? { id: ya, overflow: ba } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, n = Vd(e), n.return = t, t.child = n, Tn = t, Xt = null)) : e = null, e === null) throw Qa(t);
        return ru(e) ? t.lanes = 32 : t.lanes = 536870912, null;
      }
      var b = l.children;
      return l = l.fallback, r ? (tl(), r = t.mode, b = Sr(
        { mode: "hidden", children: b },
        r
      ), l = Tl(
        l,
        r,
        n,
        null
      ), b.return = t, l.return = t, b.sibling = l, t.child = b, l = t.child, l.memoizedState = Nc(n), l.childLanes = Ac(
        e,
        p,
        n
      ), t.memoizedState = wc, oi(null, l)) : (el(t), Ec(t, b));
    }
    var D = e.memoizedState;
    if (D !== null && (b = D.dehydrated, b !== null)) {
      if (u)
        t.flags & 256 ? (el(t), t.flags &= -257, t = jc(
          e,
          t,
          n
        )) : t.memoizedState !== null ? (tl(), t.child = e.child, t.flags |= 128, t = null) : (tl(), b = l.fallback, r = t.mode, l = Sr(
          { mode: "visible", children: l.children },
          r
        ), b = Tl(
          b,
          r,
          n,
          null
        ), b.flags |= 2, l.return = t, b.return = t, l.sibling = b, t.child = l, Ll(
          t,
          e.child,
          null,
          n
        ), l = t.child, l.memoizedState = Nc(n), l.childLanes = Ac(
          e,
          p,
          n
        ), t.memoizedState = wc, t = oi(null, l));
      else if (el(t), ru(b)) {
        if (p = b.nextSibling && b.nextSibling.dataset, p) var Q = p.dgst;
        p = Q, l = Error(c(419)), l.stack = "", l.digest = p, Ps({ value: l, source: null, stack: null }), t = jc(
          e,
          t,
          n
        );
      } else if (mn || ss(e, t, n, !1), p = (n & e.childLanes) !== 0, mn || p) {
        if (p = Vt, p !== null && (l = Sa(p, n), l !== 0 && l !== D.retryLane))
          throw D.retryLane = l, jl(e, l), $n(p, e, l), xc;
        iu(b) || Dr(), t = jc(
          e,
          t,
          n
        );
      } else
        iu(b) ? (t.flags |= 192, t.child = e.child, t = null) : (e = D.treeContext, Xt = da(
          b.nextSibling
        ), Tn = t, vt = !0, Za = null, ca = !1, e !== null && $d(t, e), t = Ec(
          t,
          l.children
        ), t.flags |= 4096);
      return t;
    }
    return r ? (tl(), b = l.fallback, r = t.mode, D = e.child, Q = D.sibling, l = Aa(D, {
      mode: "hidden",
      children: l.children
    }), l.subtreeFlags = D.subtreeFlags & 65011712, Q !== null ? b = Aa(
      Q,
      b
    ) : (b = Tl(
      b,
      r,
      n,
      null
    ), b.flags |= 2), b.return = t, l.return = t, l.sibling = b, t.child = l, oi(null, l), l = t.child, b = e.child.memoizedState, b === null ? b = Nc(n) : (r = b.cachePool, r !== null ? (D = pn._currentValue, r = r.parent !== D ? { parent: D, pool: D } : r) : r = Jd(), b = {
      baseLanes: b.baseLanes | n,
      cachePool: r
    }), l.memoizedState = b, l.childLanes = Ac(
      e,
      p,
      n
    ), t.memoizedState = wc, oi(e.child, l)) : (el(t), n = e.child, e = n.sibling, n = Aa(n, {
      mode: "visible",
      children: l.children
    }), n.return = t, n.sibling = null, e !== null && (p = t.deletions, p === null ? (t.deletions = [e], t.flags |= 16) : p.push(e)), t.child = n, t.memoizedState = null, n);
  }
  function Ec(e, t) {
    return t = Sr(
      { mode: "visible", children: t },
      e.mode
    ), t.return = e, e.child = t;
  }
  function Sr(e, t) {
    return e = Fn(22, e, null, t), e.lanes = 0, e;
  }
  function jc(e, t, n) {
    return Ll(t, e.child, null, n), e = Ec(
      t,
      t.pendingProps.children
    ), e.flags |= 2, t.memoizedState = null, e;
  }
  function fp(e, t, n) {
    e.lanes |= t;
    var l = e.alternate;
    l !== null && (l.lanes |= t), Go(e.return, t, n);
  }
  function Tc(e, t, n, l, r, u) {
    var p = e.memoizedState;
    p === null ? e.memoizedState = {
      isBackwards: t,
      rendering: null,
      renderingStartTime: 0,
      last: l,
      tail: n,
      tailMode: r,
      treeForkCount: u
    } : (p.isBackwards = t, p.rendering = null, p.renderingStartTime = 0, p.last = l, p.tail = n, p.tailMode = r, p.treeForkCount = u);
  }
  function pp(e, t, n) {
    var l = t.pendingProps, r = l.revealOrder, u = l.tail;
    l = l.children;
    var p = on.current, b = (p & 2) !== 0;
    if (b ? (p = p & 1 | 2, t.flags |= 128) : p &= 1, le(on, p), Cn(e, t, l, n), l = vt ? Qs : 0, !b && e !== null && (e.flags & 128) !== 0)
      e: for (e = t.child; e !== null; ) {
        if (e.tag === 13)
          e.memoizedState !== null && fp(e, n, t);
        else if (e.tag === 19)
          fp(e, n, t);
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
    switch (r) {
      case "forwards":
        for (n = t.child, r = null; n !== null; )
          e = n.alternate, e !== null && ur(e) === null && (r = n), n = n.sibling;
        n = r, n === null ? (r = t.child, t.child = null) : (r = n.sibling, n.sibling = null), Tc(
          t,
          !1,
          r,
          n,
          u,
          l
        );
        break;
      case "backwards":
      case "unstable_legacy-backwards":
        for (n = null, r = t.child, t.child = null; r !== null; ) {
          if (e = r.alternate, e !== null && ur(e) === null) {
            t.child = r;
            break;
          }
          e = r.sibling, r.sibling = n, n = r, r = e;
        }
        Tc(
          t,
          !0,
          n,
          null,
          u,
          l
        );
        break;
      case "together":
        Tc(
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
  function Da(e, t, n) {
    if (e !== null && (t.dependencies = e.dependencies), ll |= t.lanes, (n & t.childLanes) === 0)
      if (e !== null) {
        if (ss(
          e,
          t,
          n,
          !1
        ), (n & t.childLanes) === 0)
          return null;
      } else return null;
    if (e !== null && t.child !== e.child)
      throw Error(c(153));
    if (t.child !== null) {
      for (e = t.child, n = Aa(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null; )
        e = e.sibling, n = n.sibling = Aa(e, e.pendingProps), n.return = t;
      n.sibling = null;
    }
    return t.child;
  }
  function _c(e, t) {
    return (e.lanes & t) !== 0 ? !0 : (e = e.dependencies, !!(e !== null && nr(e)));
  }
  function qy(e, t, n) {
    switch (t.tag) {
      case 3:
        ie(t, t.stateNode.containerInfo), Pa(t, pn, e.memoizedState.cache), _l();
        break;
      case 27:
      case 5:
        Fe(t);
        break;
      case 4:
        ie(t, t.stateNode.containerInfo);
        break;
      case 10:
        Pa(
          t,
          t.type,
          t.memoizedProps.value
        );
        break;
      case 31:
        if (t.memoizedState !== null)
          return t.flags |= 128, ec(t), null;
        break;
      case 13:
        var l = t.memoizedState;
        if (l !== null)
          return l.dehydrated !== null ? (el(t), t.flags |= 128, null) : (n & t.child.childLanes) !== 0 ? dp(e, t, n) : (el(t), e = Da(
            e,
            t,
            n
          ), e !== null ? e.sibling : null);
        el(t);
        break;
      case 19:
        var r = (e.flags & 128) !== 0;
        if (l = (n & t.childLanes) !== 0, l || (ss(
          e,
          t,
          n,
          !1
        ), l = (n & t.childLanes) !== 0), r) {
          if (l)
            return pp(
              e,
              t,
              n
            );
          t.flags |= 128;
        }
        if (r = t.memoizedState, r !== null && (r.rendering = null, r.tail = null, r.lastEffect = null), le(on, on.current), l) break;
        return null;
      case 22:
        return t.lanes = 0, sp(
          e,
          t,
          n,
          t.pendingProps
        );
      case 24:
        Pa(t, pn, e.memoizedState.cache);
    }
    return Da(e, t, n);
  }
  function hp(e, t, n) {
    if (e !== null)
      if (e.memoizedProps !== t.pendingProps)
        mn = !0;
      else {
        if (!_c(e, n) && (t.flags & 128) === 0)
          return mn = !1, qy(
            e,
            t,
            n
          );
        mn = (e.flags & 131072) !== 0;
      }
    else
      mn = !1, vt && (t.flags & 1048576) !== 0 && Kd(t, Qs, t.index);
    switch (t.lanes = 0, t.tag) {
      case 16:
        e: {
          var l = t.pendingProps;
          if (e = Ml(t.elementType), t.type = e, typeof e == "function")
            Oo(e) ? (l = Ul(e, l), t.tag = 1, t = cp(
              null,
              t,
              e,
              l,
              n
            )) : (t.tag = 0, t = Sc(
              null,
              t,
              e,
              l,
              n
            ));
          else {
            if (e != null) {
              var r = e.$$typeof;
              if (r === x) {
                t.tag = 11, t = np(
                  null,
                  t,
                  e,
                  l,
                  n
                );
                break e;
              } else if (r === G) {
                t.tag = 14, t = ap(
                  null,
                  t,
                  e,
                  l,
                  n
                );
                break e;
              }
            }
            throw t = ce(e) || e, Error(c(306, t, ""));
          }
        }
        return t;
      case 0:
        return Sc(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 1:
        return l = t.type, r = Ul(
          l,
          t.pendingProps
        ), cp(
          e,
          t,
          l,
          r,
          n
        );
      case 3:
        e: {
          if (ie(
            t,
            t.stateNode.containerInfo
          ), e === null) throw Error(c(387));
          l = t.pendingProps;
          var u = t.memoizedState;
          r = u.element, Qo(e, t), ai(t, l, null, n);
          var p = t.memoizedState;
          if (l = p.cache, Pa(t, pn, l), l !== u.cache && Vo(
            t,
            [pn],
            n,
            !0
          ), ni(), l = p.element, u.isDehydrated)
            if (u = {
              element: l,
              isDehydrated: !1,
              cache: p.cache
            }, t.updateQueue.baseState = u, t.memoizedState = u, t.flags & 256) {
              t = up(
                e,
                t,
                l,
                n
              );
              break e;
            } else if (l !== r) {
              r = ia(
                Error(c(424)),
                t
              ), Ps(r), t = up(
                e,
                t,
                l,
                n
              );
              break e;
            } else
              for (e = t.stateNode.containerInfo, e.nodeType === 9 ? e = e.body : e = e.nodeName === "HTML" ? e.ownerDocument.body : e, Xt = da(e.firstChild), Tn = t, vt = !0, Za = null, ca = !0, n = lf(
                t,
                null,
                l,
                n
              ), t.child = n; n; )
                n.flags = n.flags & -3 | 4096, n = n.sibling;
          else {
            if (_l(), l === r) {
              t = Da(
                e,
                t,
                n
              );
              break e;
            }
            Cn(e, t, l, n);
          }
          t = t.child;
        }
        return t;
      case 26:
        return xr(e, t), e === null ? (n = Ah(
          t.type,
          null,
          t.pendingProps,
          null
        )) ? t.memoizedState = n : vt || (n = t.type, e = t.pendingProps, l = Br(
          ke.current
        ).createElement(n), l[he] = t, l[ve] = e, Dn(l, n, e), Xe(l), t.stateNode = l) : t.memoizedState = Ah(
          t.type,
          e.memoizedProps,
          t.pendingProps,
          e.memoizedState
        ), null;
      case 27:
        return Fe(t), e === null && vt && (l = t.stateNode = Sh(
          t.type,
          t.pendingProps,
          ke.current
        ), Tn = t, ca = !0, r = Xt, cl(t.type) ? (ou = r, Xt = da(l.firstChild)) : Xt = r), Cn(
          e,
          t,
          t.pendingProps.children,
          n
        ), xr(e, t), e === null && (t.flags |= 4194304), t.child;
      case 5:
        return e === null && vt && ((r = l = Xt) && (l = yb(
          l,
          t.type,
          t.pendingProps,
          ca
        ), l !== null ? (t.stateNode = l, Tn = t, Xt = da(l.firstChild), ca = !1, r = !0) : r = !1), r || Qa(t)), Fe(t), r = t.type, u = t.pendingProps, p = e !== null ? e.memoizedProps : null, l = u.children, au(r, u) ? l = null : p !== null && au(r, p) && (t.flags |= 32), t.memoizedState !== null && (r = nc(
          e,
          t,
          Ry,
          null,
          null,
          n
        ), wi._currentValue = r), xr(e, t), Cn(e, t, l, n), t.child;
      case 6:
        return e === null && vt && ((e = n = Xt) && (n = bb(
          n,
          t.pendingProps,
          ca
        ), n !== null ? (t.stateNode = n, Tn = t, Xt = null, e = !0) : e = !1), e || Qa(t)), null;
      case 13:
        return dp(e, t, n);
      case 4:
        return ie(
          t,
          t.stateNode.containerInfo
        ), l = t.pendingProps, e === null ? t.child = Ll(
          t,
          null,
          l,
          n
        ) : Cn(e, t, l, n), t.child;
      case 11:
        return np(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 7:
        return Cn(
          e,
          t,
          t.pendingProps,
          n
        ), t.child;
      case 8:
        return Cn(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 12:
        return Cn(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 10:
        return l = t.pendingProps, Pa(t, t.type, l.value), Cn(e, t, l.children, n), t.child;
      case 9:
        return r = t.type._context, l = t.pendingProps.children, Dl(t), r = _n(r), l = l(r), t.flags |= 1, Cn(e, t, l, n), t.child;
      case 14:
        return ap(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 15:
        return lp(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 19:
        return pp(e, t, n);
      case 31:
        return Hy(e, t, n);
      case 22:
        return sp(
          e,
          t,
          n,
          t.pendingProps
        );
      case 24:
        return Dl(t), l = _n(pn), e === null ? (r = $o(), r === null && (r = Vt, u = Yo(), r.pooledCache = u, u.refCount++, u !== null && (r.pooledCacheLanes |= n), r = u), t.memoizedState = { parent: l, cache: r }, Zo(t), Pa(t, pn, r)) : ((e.lanes & n) !== 0 && (Qo(e, t), ai(t, null, null, n), ni()), r = e.memoizedState, u = t.memoizedState, r.parent !== l ? (r = { parent: l, cache: l }, t.memoizedState = r, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = r), Pa(t, pn, l)) : (l = u.cache, Pa(t, pn, l), l !== r.cache && Vo(
          t,
          [pn],
          n,
          !0
        ))), Cn(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 29:
        throw t.pendingProps;
    }
    throw Error(c(156, t.tag));
  }
  function Ra(e) {
    e.flags |= 4;
  }
  function Cc(e, t, n, l, r) {
    if ((t = (e.mode & 32) !== 0) && (t = !1), t) {
      if (e.flags |= 16777216, (r & 335544128) === r)
        if (e.stateNode.complete) e.flags |= 8192;
        else if (qp()) e.flags |= 8192;
        else
          throw Ol = ir, Xo;
    } else e.flags &= -16777217;
  }
  function mp(e, t) {
    if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0)
      e.flags &= -16777217;
    else if (e.flags |= 16777216, !Ch(t))
      if (qp()) e.flags |= 8192;
      else
        throw Ol = ir, Xo;
  }
  function wr(e, t) {
    t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag !== 22 ? Mn() : 536870912, e.lanes |= t, ys |= t);
  }
  function ci(e, t) {
    if (!vt)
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
  function Zt(e) {
    var t = e.alternate !== null && e.alternate.child === e.child, n = 0, l = 0;
    if (t)
      for (var r = e.child; r !== null; )
        n |= r.lanes | r.childLanes, l |= r.subtreeFlags & 65011712, l |= r.flags & 65011712, r.return = e, r = r.sibling;
    else
      for (r = e.child; r !== null; )
        n |= r.lanes | r.childLanes, l |= r.subtreeFlags, l |= r.flags, r.return = e, r = r.sibling;
    return e.subtreeFlags |= l, e.childLanes = n, t;
  }
  function Gy(e, t, n) {
    var l = t.pendingProps;
    switch (Bo(t), t.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return Zt(t), null;
      case 1:
        return Zt(t), null;
      case 3:
        return n = t.stateNode, l = null, e !== null && (l = e.memoizedState.cache), t.memoizedState.cache !== l && (t.flags |= 2048), Ta(pn), He(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (ls(t) ? Ra(t) : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, Ho())), Zt(t), null;
      case 26:
        var r = t.type, u = t.memoizedState;
        return e === null ? (Ra(t), u !== null ? (Zt(t), mp(t, u)) : (Zt(t), Cc(
          t,
          r,
          null,
          l,
          n
        ))) : u ? u !== e.memoizedState ? (Ra(t), Zt(t), mp(t, u)) : (Zt(t), t.flags &= -16777217) : (e = e.memoizedProps, e !== l && Ra(t), Zt(t), Cc(
          t,
          r,
          e,
          l,
          n
        )), null;
      case 27:
        if (Je(t), n = ke.current, r = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== l && Ra(t);
        else {
          if (!l) {
            if (t.stateNode === null)
              throw Error(c(166));
            return Zt(t), null;
          }
          e = ee.current, ls(t) ? Xd(t) : (e = Sh(r, l, n), t.stateNode = e, Ra(t));
        }
        return Zt(t), null;
      case 5:
        if (Je(t), r = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== l && Ra(t);
        else {
          if (!l) {
            if (t.stateNode === null)
              throw Error(c(166));
            return Zt(t), null;
          }
          if (u = ee.current, ls(t))
            Xd(t);
          else {
            var p = Br(
              ke.current
            );
            switch (u) {
              case 1:
                u = p.createElementNS(
                  "http://www.w3.org/2000/svg",
                  r
                );
                break;
              case 2:
                u = p.createElementNS(
                  "http://www.w3.org/1998/Math/MathML",
                  r
                );
                break;
              default:
                switch (r) {
                  case "svg":
                    u = p.createElementNS(
                      "http://www.w3.org/2000/svg",
                      r
                    );
                    break;
                  case "math":
                    u = p.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      r
                    );
                    break;
                  case "script":
                    u = p.createElement("div"), u.innerHTML = "<script><\/script>", u = u.removeChild(
                      u.firstChild
                    );
                    break;
                  case "select":
                    u = typeof l.is == "string" ? p.createElement("select", {
                      is: l.is
                    }) : p.createElement("select"), l.multiple ? u.multiple = !0 : l.size && (u.size = l.size);
                    break;
                  default:
                    u = typeof l.is == "string" ? p.createElement(r, { is: l.is }) : p.createElement(r);
                }
            }
            u[he] = t, u[ve] = l;
            e: for (p = t.child; p !== null; ) {
              if (p.tag === 5 || p.tag === 6)
                u.appendChild(p.stateNode);
              else if (p.tag !== 4 && p.tag !== 27 && p.child !== null) {
                p.child.return = p, p = p.child;
                continue;
              }
              if (p === t) break e;
              for (; p.sibling === null; ) {
                if (p.return === null || p.return === t)
                  break e;
                p = p.return;
              }
              p.sibling.return = p.return, p = p.sibling;
            }
            t.stateNode = u;
            e: switch (Dn(u, r, l), r) {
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
            l && Ra(t);
          }
        }
        return Zt(t), Cc(
          t,
          t.type,
          e === null ? null : e.memoizedProps,
          t.pendingProps,
          n
        ), null;
      case 6:
        if (e && t.stateNode != null)
          e.memoizedProps !== l && Ra(t);
        else {
          if (typeof l != "string" && t.stateNode === null)
            throw Error(c(166));
          if (e = ke.current, ls(t)) {
            if (e = t.stateNode, n = t.memoizedProps, l = null, r = Tn, r !== null)
              switch (r.tag) {
                case 27:
                case 5:
                  l = r.memoizedProps;
              }
            e[he] = t, e = !!(e.nodeValue === n || l !== null && l.suppressHydrationWarning === !0 || dh(e.nodeValue, n)), e || Qa(t, !0);
          } else
            e = Br(e).createTextNode(
              l
            ), e[he] = t, t.stateNode = e;
        }
        return Zt(t), null;
      case 31:
        if (n = t.memoizedState, e === null || e.memoizedState !== null) {
          if (l = ls(t), n !== null) {
            if (e === null) {
              if (!l) throw Error(c(318));
              if (e = t.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(c(557));
              e[he] = t;
            } else
              _l(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            Zt(t), e = !1;
          } else
            n = Ho(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
          if (!e)
            return t.flags & 256 ? (Wn(t), t) : (Wn(t), null);
          if ((t.flags & 128) !== 0)
            throw Error(c(558));
        }
        return Zt(t), null;
      case 13:
        if (l = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (r = ls(t), l !== null && l.dehydrated !== null) {
            if (e === null) {
              if (!r) throw Error(c(318));
              if (r = t.memoizedState, r = r !== null ? r.dehydrated : null, !r) throw Error(c(317));
              r[he] = t;
            } else
              _l(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            Zt(t), r = !1;
          } else
            r = Ho(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = r), r = !0;
          if (!r)
            return t.flags & 256 ? (Wn(t), t) : (Wn(t), null);
        }
        return Wn(t), (t.flags & 128) !== 0 ? (t.lanes = n, t) : (n = l !== null, e = e !== null && e.memoizedState !== null, n && (l = t.child, r = null, l.alternate !== null && l.alternate.memoizedState !== null && l.alternate.memoizedState.cachePool !== null && (r = l.alternate.memoizedState.cachePool.pool), u = null, l.memoizedState !== null && l.memoizedState.cachePool !== null && (u = l.memoizedState.cachePool.pool), u !== r && (l.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), wr(t, t.updateQueue), Zt(t), null);
      case 4:
        return He(), e === null && Jc(t.stateNode.containerInfo), Zt(t), null;
      case 10:
        return Ta(t.type), Zt(t), null;
      case 19:
        if (I(on), l = t.memoizedState, l === null) return Zt(t), null;
        if (r = (t.flags & 128) !== 0, u = l.rendering, u === null)
          if (r) ci(l, !1);
          else {
            if (nn !== 0 || e !== null && (e.flags & 128) !== 0)
              for (e = t.child; e !== null; ) {
                if (u = ur(e), u !== null) {
                  for (t.flags |= 128, ci(l, !1), e = u.updateQueue, t.updateQueue = e, wr(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null; )
                    Gd(n, e), n = n.sibling;
                  return le(
                    on,
                    on.current & 1 | 2
                  ), vt && Ea(t, l.treeForkCount), t.child;
                }
                e = e.sibling;
              }
            l.tail !== null && Ae() > Tr && (t.flags |= 128, r = !0, ci(l, !1), t.lanes = 4194304);
          }
        else {
          if (!r)
            if (e = ur(u), e !== null) {
              if (t.flags |= 128, r = !0, e = e.updateQueue, t.updateQueue = e, wr(t, e), ci(l, !0), l.tail === null && l.tailMode === "hidden" && !u.alternate && !vt)
                return Zt(t), null;
            } else
              2 * Ae() - l.renderingStartTime > Tr && n !== 536870912 && (t.flags |= 128, r = !0, ci(l, !1), t.lanes = 4194304);
          l.isBackwards ? (u.sibling = t.child, t.child = u) : (e = l.last, e !== null ? e.sibling = u : t.child = u, l.last = u);
        }
        return l.tail !== null ? (e = l.tail, l.rendering = e, l.tail = e.sibling, l.renderingStartTime = Ae(), e.sibling = null, n = on.current, le(
          on,
          r ? n & 1 | 2 : n & 1
        ), vt && Ea(t, l.treeForkCount), e) : (Zt(t), null);
      case 22:
      case 23:
        return Wn(t), Wo(), l = t.memoizedState !== null, e !== null ? e.memoizedState !== null !== l && (t.flags |= 8192) : l && (t.flags |= 8192), l ? (n & 536870912) !== 0 && (t.flags & 128) === 0 && (Zt(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : Zt(t), n = t.updateQueue, n !== null && wr(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), l = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (l = t.memoizedState.cachePool.pool), l !== n && (t.flags |= 2048), e !== null && I(Rl), null;
      case 24:
        return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), Ta(pn), Zt(t), null;
      case 25:
        return null;
      case 30:
        return null;
    }
    throw Error(c(156, t.tag));
  }
  function Vy(e, t) {
    switch (Bo(t), t.tag) {
      case 1:
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return Ta(pn), He(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 26:
      case 27:
      case 5:
        return Je(t), null;
      case 31:
        if (t.memoizedState !== null) {
          if (Wn(t), t.alternate === null)
            throw Error(c(340));
          _l();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 13:
        if (Wn(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null)
            throw Error(c(340));
          _l();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return I(on), null;
      case 4:
        return He(), null;
      case 10:
        return Ta(t.type), null;
      case 22:
      case 23:
        return Wn(t), Wo(), e !== null && I(Rl), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 24:
        return Ta(pn), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function gp(e, t) {
    switch (Bo(t), t.tag) {
      case 3:
        Ta(pn), He();
        break;
      case 26:
      case 27:
      case 5:
        Je(t);
        break;
      case 4:
        He();
        break;
      case 31:
        t.memoizedState !== null && Wn(t);
        break;
      case 13:
        Wn(t);
        break;
      case 19:
        I(on);
        break;
      case 10:
        Ta(t.type);
        break;
      case 22:
      case 23:
        Wn(t), Wo(), e !== null && I(Rl);
        break;
      case 24:
        Ta(pn);
    }
  }
  function ui(e, t) {
    try {
      var n = t.updateQueue, l = n !== null ? n.lastEffect : null;
      if (l !== null) {
        var r = l.next;
        n = r;
        do {
          if ((n.tag & e) === e) {
            l = void 0;
            var u = n.create, p = n.inst;
            l = u(), p.destroy = l;
          }
          n = n.next;
        } while (n !== r);
      }
    } catch (b) {
      Lt(t, t.return, b);
    }
  }
  function nl(e, t, n) {
    try {
      var l = t.updateQueue, r = l !== null ? l.lastEffect : null;
      if (r !== null) {
        var u = r.next;
        l = u;
        do {
          if ((l.tag & e) === e) {
            var p = l.inst, b = p.destroy;
            if (b !== void 0) {
              p.destroy = void 0, r = t;
              var D = n, Q = b;
              try {
                Q();
              } catch (ue) {
                Lt(
                  r,
                  D,
                  ue
                );
              }
            }
          }
          l = l.next;
        } while (l !== u);
      }
    } catch (ue) {
      Lt(t, t.return, ue);
    }
  }
  function yp(e) {
    var t = e.updateQueue;
    if (t !== null) {
      var n = e.stateNode;
      try {
        rf(t, n);
      } catch (l) {
        Lt(e, e.return, l);
      }
    }
  }
  function bp(e, t, n) {
    n.props = Ul(
      e.type,
      e.memoizedProps
    ), n.state = e.memoizedState;
    try {
      n.componentWillUnmount();
    } catch (l) {
      Lt(e, t, l);
    }
  }
  function di(e, t) {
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
    } catch (r) {
      Lt(e, t, r);
    }
  }
  function va(e, t) {
    var n = e.ref, l = e.refCleanup;
    if (n !== null)
      if (typeof l == "function")
        try {
          l();
        } catch (r) {
          Lt(e, t, r);
        } finally {
          e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
        }
      else if (typeof n == "function")
        try {
          n(null);
        } catch (r) {
          Lt(e, t, r);
        }
      else n.current = null;
  }
  function vp(e) {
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
    } catch (r) {
      Lt(e, e.return, r);
    }
  }
  function Dc(e, t, n) {
    try {
      var l = e.stateNode;
      db(l, e.type, n, t), l[ve] = t;
    } catch (r) {
      Lt(e, e.return, r);
    }
  }
  function kp(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && cl(e.type) || e.tag === 4;
  }
  function Rc(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || kp(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.tag === 27 && cl(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function Mc(e, t, n) {
    var l = e.tag;
    if (l === 5 || l === 6)
      e = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(e, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, t.appendChild(e), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = ne));
    else if (l !== 4 && (l === 27 && cl(e.type) && (n = e.stateNode, t = null), e = e.child, e !== null))
      for (Mc(e, t, n), e = e.sibling; e !== null; )
        Mc(e, t, n), e = e.sibling;
  }
  function Nr(e, t, n) {
    var l = e.tag;
    if (l === 5 || l === 6)
      e = e.stateNode, t ? n.insertBefore(e, t) : n.appendChild(e);
    else if (l !== 4 && (l === 27 && cl(e.type) && (n = e.stateNode), e = e.child, e !== null))
      for (Nr(e, t, n), e = e.sibling; e !== null; )
        Nr(e, t, n), e = e.sibling;
  }
  function xp(e) {
    var t = e.stateNode, n = e.memoizedProps;
    try {
      for (var l = e.type, r = t.attributes; r.length; )
        t.removeAttributeNode(r[0]);
      Dn(t, l, n), t[he] = e, t[ve] = n;
    } catch (u) {
      Lt(e, e.return, u);
    }
  }
  var Ma = !1, gn = !1, Oc = !1, Sp = typeof WeakSet == "function" ? WeakSet : Set, En = null;
  function Yy(e, t) {
    if (e = e.containerInfo, tu = Kr, e = Md(e), jo(e)) {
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
            var r = l.anchorOffset, u = l.focusNode;
            l = l.focusOffset;
            try {
              n.nodeType, u.nodeType;
            } catch {
              n = null;
              break e;
            }
            var p = 0, b = -1, D = -1, Q = 0, ue = 0, ge = e, P = null;
            t: for (; ; ) {
              for (var ae; ge !== n || r !== 0 && ge.nodeType !== 3 || (b = p + r), ge !== u || l !== 0 && ge.nodeType !== 3 || (D = p + l), ge.nodeType === 3 && (p += ge.nodeValue.length), (ae = ge.firstChild) !== null; )
                P = ge, ge = ae;
              for (; ; ) {
                if (ge === e) break t;
                if (P === n && ++Q === r && (b = p), P === u && ++ue === l && (D = p), (ae = ge.nextSibling) !== null) break;
                ge = P, P = ge.parentNode;
              }
              ge = ae;
            }
            n = b === -1 || D === -1 ? null : { start: b, end: D };
          } else n = null;
        }
      n = n || { start: 0, end: 0 };
    } else n = null;
    for (nu = { focusedElem: e, selectionRange: n }, Kr = !1, En = t; En !== null; )
      if (t = En, e = t.child, (t.subtreeFlags & 1028) !== 0 && e !== null)
        e.return = t, En = e;
      else
        for (; En !== null; ) {
          switch (t = En, u = t.alternate, e = t.flags, t.tag) {
            case 0:
              if ((e & 4) !== 0 && (e = t.updateQueue, e = e !== null ? e.events : null, e !== null))
                for (n = 0; n < e.length; n++)
                  r = e[n], r.ref.impl = r.nextImpl;
              break;
            case 11:
            case 15:
              break;
            case 1:
              if ((e & 1024) !== 0 && u !== null) {
                e = void 0, n = t, r = u.memoizedProps, u = u.memoizedState, l = n.stateNode;
                try {
                  var Ue = Ul(
                    n.type,
                    r
                  );
                  e = l.getSnapshotBeforeUpdate(
                    Ue,
                    u
                  ), l.__reactInternalSnapshotBeforeUpdate = e;
                } catch (We) {
                  Lt(
                    n,
                    n.return,
                    We
                  );
                }
              }
              break;
            case 3:
              if ((e & 1024) !== 0) {
                if (e = t.stateNode.containerInfo, n = e.nodeType, n === 9)
                  su(e);
                else if (n === 1)
                  switch (e.nodeName) {
                    case "HEAD":
                    case "HTML":
                    case "BODY":
                      su(e);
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
              if ((e & 1024) !== 0) throw Error(c(163));
          }
          if (e = t.sibling, e !== null) {
            e.return = t.return, En = e;
            break;
          }
          En = t.return;
        }
  }
  function wp(e, t, n) {
    var l = n.flags;
    switch (n.tag) {
      case 0:
      case 11:
      case 15:
        La(e, n), l & 4 && ui(5, n);
        break;
      case 1:
        if (La(e, n), l & 4)
          if (e = n.stateNode, t === null)
            try {
              e.componentDidMount();
            } catch (p) {
              Lt(n, n.return, p);
            }
          else {
            var r = Ul(
              n.type,
              t.memoizedProps
            );
            t = t.memoizedState;
            try {
              e.componentDidUpdate(
                r,
                t,
                e.__reactInternalSnapshotBeforeUpdate
              );
            } catch (p) {
              Lt(
                n,
                n.return,
                p
              );
            }
          }
        l & 64 && yp(n), l & 512 && di(n, n.return);
        break;
      case 3:
        if (La(e, n), l & 64 && (e = n.updateQueue, e !== null)) {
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
            rf(e, t);
          } catch (p) {
            Lt(n, n.return, p);
          }
        }
        break;
      case 27:
        t === null && l & 4 && xp(n);
      case 26:
      case 5:
        La(e, n), t === null && l & 4 && vp(n), l & 512 && di(n, n.return);
        break;
      case 12:
        La(e, n);
        break;
      case 31:
        La(e, n), l & 4 && Ep(e, n);
        break;
      case 13:
        La(e, n), l & 4 && jp(e, n), l & 64 && (e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null && (n = Wy.bind(
          null,
          n
        ), vb(e, n))));
        break;
      case 22:
        if (l = n.memoizedState !== null || Ma, !l) {
          t = t !== null && t.memoizedState !== null || gn, r = Ma;
          var u = gn;
          Ma = l, (gn = t) && !u ? za(
            e,
            n,
            (n.subtreeFlags & 8772) !== 0
          ) : La(e, n), Ma = r, gn = u;
        }
        break;
      case 30:
        break;
      default:
        La(e, n);
    }
  }
  function Np(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, Np(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && bt(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  var Pt = null, Gn = !1;
  function Oa(e, t, n) {
    for (n = n.child; n !== null; )
      Ap(e, t, n), n = n.sibling;
  }
  function Ap(e, t, n) {
    if (Ke && typeof Ke.onCommitFiberUnmount == "function")
      try {
        Ke.onCommitFiberUnmount(ze, n);
      } catch {
      }
    switch (n.tag) {
      case 26:
        gn || va(n, t), Oa(
          e,
          t,
          n
        ), n.memoizedState ? n.memoizedState.count-- : n.stateNode && (n = n.stateNode, n.parentNode.removeChild(n));
        break;
      case 27:
        gn || va(n, t);
        var l = Pt, r = Gn;
        cl(n.type) && (Pt = n.stateNode, Gn = !1), Oa(
          e,
          t,
          n
        ), ki(n.stateNode), Pt = l, Gn = r;
        break;
      case 5:
        gn || va(n, t);
      case 6:
        if (l = Pt, r = Gn, Pt = null, Oa(
          e,
          t,
          n
        ), Pt = l, Gn = r, Pt !== null)
          if (Gn)
            try {
              (Pt.nodeType === 9 ? Pt.body : Pt.nodeName === "HTML" ? Pt.ownerDocument.body : Pt).removeChild(n.stateNode);
            } catch (u) {
              Lt(
                n,
                t,
                u
              );
            }
          else
            try {
              Pt.removeChild(n.stateNode);
            } catch (u) {
              Lt(
                n,
                t,
                u
              );
            }
        break;
      case 18:
        Pt !== null && (Gn ? (e = Pt, yh(
          e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e,
          n.stateNode
        ), As(e)) : yh(Pt, n.stateNode));
        break;
      case 4:
        l = Pt, r = Gn, Pt = n.stateNode.containerInfo, Gn = !0, Oa(
          e,
          t,
          n
        ), Pt = l, Gn = r;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        nl(2, n, t), gn || nl(4, n, t), Oa(
          e,
          t,
          n
        );
        break;
      case 1:
        gn || (va(n, t), l = n.stateNode, typeof l.componentWillUnmount == "function" && bp(
          n,
          t,
          l
        )), Oa(
          e,
          t,
          n
        );
        break;
      case 21:
        Oa(
          e,
          t,
          n
        );
        break;
      case 22:
        gn = (l = gn) || n.memoizedState !== null, Oa(
          e,
          t,
          n
        ), gn = l;
        break;
      default:
        Oa(
          e,
          t,
          n
        );
    }
  }
  function Ep(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
      e = e.dehydrated;
      try {
        As(e);
      } catch (n) {
        Lt(t, t.return, n);
      }
    }
  }
  function jp(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null))))
      try {
        As(e);
      } catch (n) {
        Lt(t, t.return, n);
      }
  }
  function Ky(e) {
    switch (e.tag) {
      case 31:
      case 13:
      case 19:
        var t = e.stateNode;
        return t === null && (t = e.stateNode = new Sp()), t;
      case 22:
        return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new Sp()), t;
      default:
        throw Error(c(435, e.tag));
    }
  }
  function Ar(e, t) {
    var n = Ky(e);
    t.forEach(function(l) {
      if (!n.has(l)) {
        n.add(l);
        var r = eb.bind(null, e, l);
        l.then(r, r);
      }
    });
  }
  function Vn(e, t) {
    var n = t.deletions;
    if (n !== null)
      for (var l = 0; l < n.length; l++) {
        var r = n[l], u = e, p = t, b = p;
        e: for (; b !== null; ) {
          switch (b.tag) {
            case 27:
              if (cl(b.type)) {
                Pt = b.stateNode, Gn = !1;
                break e;
              }
              break;
            case 5:
              Pt = b.stateNode, Gn = !1;
              break e;
            case 3:
            case 4:
              Pt = b.stateNode.containerInfo, Gn = !0;
              break e;
          }
          b = b.return;
        }
        if (Pt === null) throw Error(c(160));
        Ap(u, p, r), Pt = null, Gn = !1, u = r.alternate, u !== null && (u.return = null), r.return = null;
      }
    if (t.subtreeFlags & 13886)
      for (t = t.child; t !== null; )
        Tp(t, e), t = t.sibling;
  }
  var ma = null;
  function Tp(e, t) {
    var n = e.alternate, l = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        Vn(t, e), Yn(e), l & 4 && (nl(3, e, e.return), ui(3, e), nl(5, e, e.return));
        break;
      case 1:
        Vn(t, e), Yn(e), l & 512 && (gn || n === null || va(n, n.return)), l & 64 && Ma && (e = e.updateQueue, e !== null && (l = e.callbacks, l !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? l : n.concat(l))));
        break;
      case 26:
        var r = ma;
        if (Vn(t, e), Yn(e), l & 512 && (gn || n === null || va(n, n.return)), l & 4) {
          var u = n !== null ? n.memoizedState : null;
          if (l = e.memoizedState, n === null)
            if (l === null)
              if (e.stateNode === null) {
                e: {
                  l = e.type, n = e.memoizedProps, r = r.ownerDocument || r;
                  t: switch (l) {
                    case "title":
                      u = r.getElementsByTagName("title")[0], (!u || u[fe] || u[he] || u.namespaceURI === "http://www.w3.org/2000/svg" || u.hasAttribute("itemprop")) && (u = r.createElement(l), r.head.insertBefore(
                        u,
                        r.querySelector("head > title")
                      )), Dn(u, l, n), u[he] = e, Xe(u), l = u;
                      break e;
                    case "link":
                      var p = Th(
                        "link",
                        "href",
                        r
                      ).get(l + (n.href || ""));
                      if (p) {
                        for (var b = 0; b < p.length; b++)
                          if (u = p[b], u.getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && u.getAttribute("rel") === (n.rel == null ? null : n.rel) && u.getAttribute("title") === (n.title == null ? null : n.title) && u.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
                            p.splice(b, 1);
                            break t;
                          }
                      }
                      u = r.createElement(l), Dn(u, l, n), r.head.appendChild(u);
                      break;
                    case "meta":
                      if (p = Th(
                        "meta",
                        "content",
                        r
                      ).get(l + (n.content || ""))) {
                        for (b = 0; b < p.length; b++)
                          if (u = p[b], u.getAttribute("content") === (n.content == null ? null : "" + n.content) && u.getAttribute("name") === (n.name == null ? null : n.name) && u.getAttribute("property") === (n.property == null ? null : n.property) && u.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && u.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
                            p.splice(b, 1);
                            break t;
                          }
                      }
                      u = r.createElement(l), Dn(u, l, n), r.head.appendChild(u);
                      break;
                    default:
                      throw Error(c(468, l));
                  }
                  u[he] = e, Xe(u), l = u;
                }
                e.stateNode = l;
              } else
                _h(
                  r,
                  e.type,
                  e.stateNode
                );
            else
              e.stateNode = jh(
                r,
                l,
                e.memoizedProps
              );
          else
            u !== l ? (u === null ? n.stateNode !== null && (n = n.stateNode, n.parentNode.removeChild(n)) : u.count--, l === null ? _h(
              r,
              e.type,
              e.stateNode
            ) : jh(
              r,
              l,
              e.memoizedProps
            )) : l === null && e.stateNode !== null && Dc(
              e,
              e.memoizedProps,
              n.memoizedProps
            );
        }
        break;
      case 27:
        Vn(t, e), Yn(e), l & 512 && (gn || n === null || va(n, n.return)), n !== null && l & 4 && Dc(
          e,
          e.memoizedProps,
          n.memoizedProps
        );
        break;
      case 5:
        if (Vn(t, e), Yn(e), l & 512 && (gn || n === null || va(n, n.return)), e.flags & 32) {
          r = e.stateNode;
          try {
            Na(r, "");
          } catch (Ue) {
            Lt(e, e.return, Ue);
          }
        }
        l & 4 && e.stateNode != null && (r = e.memoizedProps, Dc(
          e,
          r,
          n !== null ? n.memoizedProps : r
        )), l & 1024 && (Oc = !0);
        break;
      case 6:
        if (Vn(t, e), Yn(e), l & 4) {
          if (e.stateNode === null)
            throw Error(c(162));
          l = e.memoizedProps, n = e.stateNode;
          try {
            n.nodeValue = l;
          } catch (Ue) {
            Lt(e, e.return, Ue);
          }
        }
        break;
      case 3:
        if (qr = null, r = ma, ma = Ir(t.containerInfo), Vn(t, e), ma = r, Yn(e), l & 4 && n !== null && n.memoizedState.isDehydrated)
          try {
            As(t.containerInfo);
          } catch (Ue) {
            Lt(e, e.return, Ue);
          }
        Oc && (Oc = !1, _p(e));
        break;
      case 4:
        l = ma, ma = Ir(
          e.stateNode.containerInfo
        ), Vn(t, e), Yn(e), ma = l;
        break;
      case 12:
        Vn(t, e), Yn(e);
        break;
      case 31:
        Vn(t, e), Yn(e), l & 4 && (l = e.updateQueue, l !== null && (e.updateQueue = null, Ar(e, l)));
        break;
      case 13:
        Vn(t, e), Yn(e), e.child.flags & 8192 && e.memoizedState !== null != (n !== null && n.memoizedState !== null) && (jr = Ae()), l & 4 && (l = e.updateQueue, l !== null && (e.updateQueue = null, Ar(e, l)));
        break;
      case 22:
        r = e.memoizedState !== null;
        var D = n !== null && n.memoizedState !== null, Q = Ma, ue = gn;
        if (Ma = Q || r, gn = ue || D, Vn(t, e), gn = ue, Ma = Q, Yn(e), l & 8192)
          e: for (t = e.stateNode, t._visibility = r ? t._visibility & -2 : t._visibility | 1, r && (n === null || D || Ma || gn || Bl(e)), n = null, t = e; ; ) {
            if (t.tag === 5 || t.tag === 26) {
              if (n === null) {
                D = n = t;
                try {
                  if (u = D.stateNode, r)
                    p = u.style, typeof p.setProperty == "function" ? p.setProperty("display", "none", "important") : p.display = "none";
                  else {
                    b = D.stateNode;
                    var ge = D.memoizedProps.style, P = ge != null && ge.hasOwnProperty("display") ? ge.display : null;
                    b.style.display = P == null || typeof P == "boolean" ? "" : ("" + P).trim();
                  }
                } catch (Ue) {
                  Lt(D, D.return, Ue);
                }
              }
            } else if (t.tag === 6) {
              if (n === null) {
                D = t;
                try {
                  D.stateNode.nodeValue = r ? "" : D.memoizedProps;
                } catch (Ue) {
                  Lt(D, D.return, Ue);
                }
              }
            } else if (t.tag === 18) {
              if (n === null) {
                D = t;
                try {
                  var ae = D.stateNode;
                  r ? bh(ae, !0) : bh(D.stateNode, !1);
                } catch (Ue) {
                  Lt(D, D.return, Ue);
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
        Vn(t, e), Yn(e), l & 4 && (l = e.updateQueue, l !== null && (e.updateQueue = null, Ar(e, l)));
        break;
      case 30:
        break;
      case 21:
        break;
      default:
        Vn(t, e), Yn(e);
    }
  }
  function Yn(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        for (var n, l = e.return; l !== null; ) {
          if (kp(l)) {
            n = l;
            break;
          }
          l = l.return;
        }
        if (n == null) throw Error(c(160));
        switch (n.tag) {
          case 27:
            var r = n.stateNode, u = Rc(e);
            Nr(e, u, r);
            break;
          case 5:
            var p = n.stateNode;
            n.flags & 32 && (Na(p, ""), n.flags &= -33);
            var b = Rc(e);
            Nr(e, b, p);
            break;
          case 3:
          case 4:
            var D = n.stateNode.containerInfo, Q = Rc(e);
            Mc(
              e,
              Q,
              D
            );
            break;
          default:
            throw Error(c(161));
        }
      } catch (ue) {
        Lt(e, e.return, ue);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function _p(e) {
    if (e.subtreeFlags & 1024)
      for (e = e.child; e !== null; ) {
        var t = e;
        _p(t), t.tag === 5 && t.flags & 1024 && t.stateNode.reset(), e = e.sibling;
      }
  }
  function La(e, t) {
    if (t.subtreeFlags & 8772)
      for (t = t.child; t !== null; )
        wp(e, t.alternate, t), t = t.sibling;
  }
  function Bl(e) {
    for (e = e.child; e !== null; ) {
      var t = e;
      switch (t.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          nl(4, t, t.return), Bl(t);
          break;
        case 1:
          va(t, t.return);
          var n = t.stateNode;
          typeof n.componentWillUnmount == "function" && bp(
            t,
            t.return,
            n
          ), Bl(t);
          break;
        case 27:
          ki(t.stateNode);
        case 26:
        case 5:
          va(t, t.return), Bl(t);
          break;
        case 22:
          t.memoizedState === null && Bl(t);
          break;
        case 30:
          Bl(t);
          break;
        default:
          Bl(t);
      }
      e = e.sibling;
    }
  }
  function za(e, t, n) {
    for (n = n && (t.subtreeFlags & 8772) !== 0, t = t.child; t !== null; ) {
      var l = t.alternate, r = e, u = t, p = u.flags;
      switch (u.tag) {
        case 0:
        case 11:
        case 15:
          za(
            r,
            u,
            n
          ), ui(4, u);
          break;
        case 1:
          if (za(
            r,
            u,
            n
          ), l = u, r = l.stateNode, typeof r.componentDidMount == "function")
            try {
              r.componentDidMount();
            } catch (Q) {
              Lt(l, l.return, Q);
            }
          if (l = u, r = l.updateQueue, r !== null) {
            var b = l.stateNode;
            try {
              var D = r.shared.hiddenCallbacks;
              if (D !== null)
                for (r.shared.hiddenCallbacks = null, r = 0; r < D.length; r++)
                  sf(D[r], b);
            } catch (Q) {
              Lt(l, l.return, Q);
            }
          }
          n && p & 64 && yp(u), di(u, u.return);
          break;
        case 27:
          xp(u);
        case 26:
        case 5:
          za(
            r,
            u,
            n
          ), n && l === null && p & 4 && vp(u), di(u, u.return);
          break;
        case 12:
          za(
            r,
            u,
            n
          );
          break;
        case 31:
          za(
            r,
            u,
            n
          ), n && p & 4 && Ep(r, u);
          break;
        case 13:
          za(
            r,
            u,
            n
          ), n && p & 4 && jp(r, u);
          break;
        case 22:
          u.memoizedState === null && za(
            r,
            u,
            n
          ), di(u, u.return);
          break;
        case 30:
          break;
        default:
          za(
            r,
            u,
            n
          );
      }
      t = t.sibling;
    }
  }
  function Lc(e, t) {
    var n = null;
    e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && Fs(n));
  }
  function zc(e, t) {
    e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Fs(e));
  }
  function ga(e, t, n, l) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; )
        Cp(
          e,
          t,
          n,
          l
        ), t = t.sibling;
  }
  function Cp(e, t, n, l) {
    var r = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        ga(
          e,
          t,
          n,
          l
        ), r & 2048 && ui(9, t);
        break;
      case 1:
        ga(
          e,
          t,
          n,
          l
        );
        break;
      case 3:
        ga(
          e,
          t,
          n,
          l
        ), r & 2048 && (e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Fs(e)));
        break;
      case 12:
        if (r & 2048) {
          ga(
            e,
            t,
            n,
            l
          ), e = t.stateNode;
          try {
            var u = t.memoizedProps, p = u.id, b = u.onPostCommit;
            typeof b == "function" && b(
              p,
              t.alternate === null ? "mount" : "update",
              e.passiveEffectDuration,
              -0
            );
          } catch (D) {
            Lt(t, t.return, D);
          }
        } else
          ga(
            e,
            t,
            n,
            l
          );
        break;
      case 31:
        ga(
          e,
          t,
          n,
          l
        );
        break;
      case 13:
        ga(
          e,
          t,
          n,
          l
        );
        break;
      case 23:
        break;
      case 22:
        u = t.stateNode, p = t.alternate, t.memoizedState !== null ? u._visibility & 2 ? ga(
          e,
          t,
          n,
          l
        ) : fi(e, t) : u._visibility & 2 ? ga(
          e,
          t,
          n,
          l
        ) : (u._visibility |= 2, hs(
          e,
          t,
          n,
          l,
          (t.subtreeFlags & 10256) !== 0 || !1
        )), r & 2048 && Lc(p, t);
        break;
      case 24:
        ga(
          e,
          t,
          n,
          l
        ), r & 2048 && zc(t.alternate, t);
        break;
      default:
        ga(
          e,
          t,
          n,
          l
        );
    }
  }
  function hs(e, t, n, l, r) {
    for (r = r && ((t.subtreeFlags & 10256) !== 0 || !1), t = t.child; t !== null; ) {
      var u = e, p = t, b = n, D = l, Q = p.flags;
      switch (p.tag) {
        case 0:
        case 11:
        case 15:
          hs(
            u,
            p,
            b,
            D,
            r
          ), ui(8, p);
          break;
        case 23:
          break;
        case 22:
          var ue = p.stateNode;
          p.memoizedState !== null ? ue._visibility & 2 ? hs(
            u,
            p,
            b,
            D,
            r
          ) : fi(
            u,
            p
          ) : (ue._visibility |= 2, hs(
            u,
            p,
            b,
            D,
            r
          )), r && Q & 2048 && Lc(
            p.alternate,
            p
          );
          break;
        case 24:
          hs(
            u,
            p,
            b,
            D,
            r
          ), r && Q & 2048 && zc(p.alternate, p);
          break;
        default:
          hs(
            u,
            p,
            b,
            D,
            r
          );
      }
      t = t.sibling;
    }
  }
  function fi(e, t) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; ) {
        var n = e, l = t, r = l.flags;
        switch (l.tag) {
          case 22:
            fi(n, l), r & 2048 && Lc(
              l.alternate,
              l
            );
            break;
          case 24:
            fi(n, l), r & 2048 && zc(l.alternate, l);
            break;
          default:
            fi(n, l);
        }
        t = t.sibling;
      }
  }
  var pi = 8192;
  function ms(e, t, n) {
    if (e.subtreeFlags & pi)
      for (e = e.child; e !== null; )
        Dp(
          e,
          t,
          n
        ), e = e.sibling;
  }
  function Dp(e, t, n) {
    switch (e.tag) {
      case 26:
        ms(
          e,
          t,
          n
        ), e.flags & pi && e.memoizedState !== null && Db(
          n,
          ma,
          e.memoizedState,
          e.memoizedProps
        );
        break;
      case 5:
        ms(
          e,
          t,
          n
        );
        break;
      case 3:
      case 4:
        var l = ma;
        ma = Ir(e.stateNode.containerInfo), ms(
          e,
          t,
          n
        ), ma = l;
        break;
      case 22:
        e.memoizedState === null && (l = e.alternate, l !== null && l.memoizedState !== null ? (l = pi, pi = 16777216, ms(
          e,
          t,
          n
        ), pi = l) : ms(
          e,
          t,
          n
        ));
        break;
      default:
        ms(
          e,
          t,
          n
        );
    }
  }
  function Rp(e) {
    var t = e.alternate;
    if (t !== null && (e = t.child, e !== null)) {
      t.child = null;
      do
        t = e.sibling, e.sibling = null, e = t;
      while (e !== null);
    }
  }
  function hi(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var n = 0; n < t.length; n++) {
          var l = t[n];
          En = l, Op(
            l,
            e
          );
        }
      Rp(e);
    }
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; )
        Mp(e), e = e.sibling;
  }
  function Mp(e) {
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        hi(e), e.flags & 2048 && nl(9, e, e.return);
        break;
      case 3:
        hi(e);
        break;
      case 12:
        hi(e);
        break;
      case 22:
        var t = e.stateNode;
        e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, Er(e)) : hi(e);
        break;
      default:
        hi(e);
    }
  }
  function Er(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var n = 0; n < t.length; n++) {
          var l = t[n];
          En = l, Op(
            l,
            e
          );
        }
      Rp(e);
    }
    for (e = e.child; e !== null; ) {
      switch (t = e, t.tag) {
        case 0:
        case 11:
        case 15:
          nl(8, t, t.return), Er(t);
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
  function Op(e, t) {
    for (; En !== null; ) {
      var n = En;
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          nl(8, n, t);
          break;
        case 23:
        case 22:
          if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
            var l = n.memoizedState.cachePool.pool;
            l != null && l.refCount++;
          }
          break;
        case 24:
          Fs(n.memoizedState.cache);
      }
      if (l = n.child, l !== null) l.return = n, En = l;
      else
        e: for (n = e; En !== null; ) {
          l = En;
          var r = l.sibling, u = l.return;
          if (Np(l), l === n) {
            En = null;
            break e;
          }
          if (r !== null) {
            r.return = u, En = r;
            break e;
          }
          En = u;
        }
    }
  }
  var $y = {
    getCacheForType: function(e) {
      var t = _n(pn), n = t.data.get(e);
      return n === void 0 && (n = e(), t.data.set(e, n)), n;
    },
    cacheSignal: function() {
      return _n(pn).controller.signal;
    }
  }, Xy = typeof WeakMap == "function" ? WeakMap : Map, _t = 0, Vt = null, dt = null, ht = 0, Ot = 0, ea = null, al = !1, gs = !1, Uc = !1, Ua = 0, nn = 0, ll = 0, Il = 0, Bc = 0, ta = 0, ys = 0, mi = null, Kn = null, Ic = !1, jr = 0, Lp = 0, Tr = 1 / 0, _r = null, sl = null, Sn = 0, il = null, bs = null, Ba = 0, Hc = 0, qc = null, zp = null, gi = 0, Gc = null;
  function na() {
    return (_t & 2) !== 0 && ht !== 0 ? ht & -ht : L.T !== null ? Zc() : T();
  }
  function Up() {
    if (ta === 0)
      if ((ht & 536870912) === 0 || vt) {
        var e = Te;
        Te <<= 1, (Te & 3932160) === 0 && (Te = 262144), ta = e;
      } else ta = 536870912;
    return e = Jn.current, e !== null && (e.flags |= 32), ta;
  }
  function $n(e, t, n) {
    (e === Vt && (Ot === 2 || Ot === 9) || e.cancelPendingCommit !== null) && (vs(e, 0), rl(
      e,
      ht,
      ta,
      !1
    )), Ft(e, n), ((_t & 2) === 0 || e !== Vt) && (e === Vt && ((_t & 2) === 0 && (Il |= n), nn === 4 && rl(
      e,
      ht,
      ta,
      !1
    )), ka(e));
  }
  function Bp(e, t, n) {
    if ((_t & 6) !== 0) throw Error(c(327));
    var l = !n && (t & 127) === 0 && (t & e.expiredLanes) === 0 || vn(e, t), r = l ? Py(e, t) : Yc(e, t, !0), u = l;
    do {
      if (r === 0) {
        gs && !l && rl(e, t, 0, !1);
        break;
      } else {
        if (n = e.current.alternate, u && !Zy(n)) {
          r = Yc(e, t, !1), u = !1;
          continue;
        }
        if (r === 2) {
          if (u = t, e.errorRecoveryDisabledLanes & u)
            var p = 0;
          else
            p = e.pendingLanes & -536870913, p = p !== 0 ? p : p & 536870912 ? 536870912 : 0;
          if (p !== 0) {
            t = p;
            e: {
              var b = e;
              r = mi;
              var D = b.current.memoizedState.isDehydrated;
              if (D && (vs(b, p).flags |= 256), p = Yc(
                b,
                p,
                !1
              ), p !== 2) {
                if (Uc && !D) {
                  b.errorRecoveryDisabledLanes |= u, Il |= u, r = 4;
                  break e;
                }
                u = Kn, Kn = r, u !== null && (Kn === null ? Kn = u : Kn.push.apply(
                  Kn,
                  u
                ));
              }
              r = p;
            }
            if (u = !1, r !== 2) continue;
          }
        }
        if (r === 1) {
          vs(e, 0), rl(e, t, 0, !0);
          break;
        }
        e: {
          switch (l = e, u = r, u) {
            case 0:
            case 1:
              throw Error(c(345));
            case 4:
              if ((t & 4194048) !== t) break;
            case 6:
              rl(
                l,
                t,
                ta,
                !al
              );
              break e;
            case 2:
              Kn = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(c(329));
          }
          if ((t & 62914560) === t && (r = jr + 300 - Ae(), 10 < r)) {
            if (rl(
              l,
              t,
              ta,
              !al
            ), Tt(l, 0, !0) !== 0) break e;
            Ba = t, l.timeoutHandle = mh(
              Ip.bind(
                null,
                l,
                n,
                Kn,
                _r,
                Ic,
                t,
                ta,
                Il,
                ys,
                al,
                u,
                "Throttled",
                -0,
                0
              ),
              r
            );
            break e;
          }
          Ip(
            l,
            n,
            Kn,
            _r,
            Ic,
            t,
            ta,
            Il,
            ys,
            al,
            u,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (!0);
    ka(e);
  }
  function Ip(e, t, n, l, r, u, p, b, D, Q, ue, ge, P, ae) {
    if (e.timeoutHandle = -1, ge = t.subtreeFlags, ge & 8192 || (ge & 16785408) === 16785408) {
      ge = {
        stylesheets: null,
        count: 0,
        imgCount: 0,
        imgBytes: 0,
        suspenseyImages: [],
        waitingForImages: !0,
        waitingForViewTransition: !1,
        unsuspend: ne
      }, Dp(
        t,
        u,
        ge
      );
      var Ue = (u & 62914560) === u ? jr - Ae() : (u & 4194048) === u ? Lp - Ae() : 0;
      if (Ue = Rb(
        ge,
        Ue
      ), Ue !== null) {
        Ba = u, e.cancelPendingCommit = Ue(
          Xp.bind(
            null,
            e,
            t,
            u,
            n,
            l,
            r,
            p,
            b,
            D,
            ue,
            ge,
            null,
            P,
            ae
          )
        ), rl(e, u, p, !Q);
        return;
      }
    }
    Xp(
      e,
      t,
      u,
      n,
      l,
      r,
      p,
      b,
      D
    );
  }
  function Zy(e) {
    for (var t = e; ; ) {
      var n = t.tag;
      if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue, n !== null && (n = n.stores, n !== null)))
        for (var l = 0; l < n.length; l++) {
          var r = n[l], u = r.getSnapshot;
          r = r.value;
          try {
            if (!Pn(u(), r)) return !1;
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
  function rl(e, t, n, l) {
    t &= ~Bc, t &= ~Il, e.suspendedLanes |= t, e.pingedLanes &= ~t, l && (e.warmLanes |= t), l = e.expirationTimes;
    for (var r = t; 0 < r; ) {
      var u = 31 - xt(r), p = 1 << u;
      l[u] = -1, r &= ~p;
    }
    n !== 0 && st(e, n, t);
  }
  function Cr() {
    return (_t & 6) === 0 ? (yi(0), !1) : !0;
  }
  function Vc() {
    if (dt !== null) {
      if (Ot === 0)
        var e = dt.return;
      else
        e = dt, ja = Cl = null, sc(e), cs = null, Ws = 0, e = dt;
      for (; e !== null; )
        gp(e.alternate, e), e = e.return;
      dt = null;
    }
  }
  function vs(e, t) {
    var n = e.timeoutHandle;
    n !== -1 && (e.timeoutHandle = -1, hb(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), Ba = 0, Vc(), Vt = e, dt = n = Aa(e.current, null), ht = t, Ot = 0, ea = null, al = !1, gs = vn(e, t), Uc = !1, ys = ta = Bc = Il = ll = nn = 0, Kn = mi = null, Ic = !1, (t & 8) !== 0 && (t |= t & 32);
    var l = e.entangledLanes;
    if (l !== 0)
      for (e = e.entanglements, l &= t; 0 < l; ) {
        var r = 31 - xt(l), u = 1 << r;
        t |= e[r], l &= ~u;
      }
    return Ua = t, Fi(), n;
  }
  function Hp(e, t) {
    lt = null, L.H = ri, t === os || t === sr ? (t = tf(), Ot = 3) : t === Xo ? (t = tf(), Ot = 4) : Ot = t === xc ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, ea = t, dt === null && (nn = 1, vr(
      e,
      ia(t, e.current)
    ));
  }
  function qp() {
    var e = Jn.current;
    return e === null ? !0 : (ht & 4194048) === ht ? ua === null : (ht & 62914560) === ht || (ht & 536870912) !== 0 ? e === ua : !1;
  }
  function Gp() {
    var e = L.H;
    return L.H = ri, e === null ? ri : e;
  }
  function Vp() {
    var e = L.A;
    return L.A = $y, e;
  }
  function Dr() {
    nn = 4, al || (ht & 4194048) !== ht && Jn.current !== null || (gs = !0), (ll & 134217727) === 0 && (Il & 134217727) === 0 || Vt === null || rl(
      Vt,
      ht,
      ta,
      !1
    );
  }
  function Yc(e, t, n) {
    var l = _t;
    _t |= 2;
    var r = Gp(), u = Vp();
    (Vt !== e || ht !== t) && (_r = null, vs(e, t)), t = !1;
    var p = nn;
    e: do
      try {
        if (Ot !== 0 && dt !== null) {
          var b = dt, D = ea;
          switch (Ot) {
            case 8:
              Vc(), p = 6;
              break e;
            case 3:
            case 2:
            case 9:
            case 6:
              Jn.current === null && (t = !0);
              var Q = Ot;
              if (Ot = 0, ea = null, ks(e, b, D, Q), n && gs) {
                p = 0;
                break e;
              }
              break;
            default:
              Q = Ot, Ot = 0, ea = null, ks(e, b, D, Q);
          }
        }
        Qy(), p = nn;
        break;
      } catch (ue) {
        Hp(e, ue);
      }
    while (!0);
    return t && e.shellSuspendCounter++, ja = Cl = null, _t = l, L.H = r, L.A = u, dt === null && (Vt = null, ht = 0, Fi()), p;
  }
  function Qy() {
    for (; dt !== null; ) Yp(dt);
  }
  function Py(e, t) {
    var n = _t;
    _t |= 2;
    var l = Gp(), r = Vp();
    Vt !== e || ht !== t ? (_r = null, Tr = Ae() + 500, vs(e, t)) : gs = vn(
      e,
      t
    );
    e: do
      try {
        if (Ot !== 0 && dt !== null) {
          t = dt;
          var u = ea;
          t: switch (Ot) {
            case 1:
              Ot = 0, ea = null, ks(e, t, u, 1);
              break;
            case 2:
            case 9:
              if (Wd(u)) {
                Ot = 0, ea = null, Kp(t);
                break;
              }
              t = function() {
                Ot !== 2 && Ot !== 9 || Vt !== e || (Ot = 7), ka(e);
              }, u.then(t, t);
              break e;
            case 3:
              Ot = 7;
              break e;
            case 4:
              Ot = 5;
              break e;
            case 7:
              Wd(u) ? (Ot = 0, ea = null, Kp(t)) : (Ot = 0, ea = null, ks(e, t, u, 7));
              break;
            case 5:
              var p = null;
              switch (dt.tag) {
                case 26:
                  p = dt.memoizedState;
                case 5:
                case 27:
                  var b = dt;
                  if (p ? Ch(p) : b.stateNode.complete) {
                    Ot = 0, ea = null;
                    var D = b.sibling;
                    if (D !== null) dt = D;
                    else {
                      var Q = b.return;
                      Q !== null ? (dt = Q, Rr(Q)) : dt = null;
                    }
                    break t;
                  }
              }
              Ot = 0, ea = null, ks(e, t, u, 5);
              break;
            case 6:
              Ot = 0, ea = null, ks(e, t, u, 6);
              break;
            case 8:
              Vc(), nn = 6;
              break e;
            default:
              throw Error(c(462));
          }
        }
        Fy();
        break;
      } catch (ue) {
        Hp(e, ue);
      }
    while (!0);
    return ja = Cl = null, L.H = l, L.A = r, _t = n, dt !== null ? 0 : (Vt = null, ht = 0, Fi(), nn);
  }
  function Fy() {
    for (; dt !== null && !N(); )
      Yp(dt);
  }
  function Yp(e) {
    var t = hp(e.alternate, e, Ua);
    e.memoizedProps = e.pendingProps, t === null ? Rr(e) : dt = t;
  }
  function Kp(e) {
    var t = e, n = t.alternate;
    switch (t.tag) {
      case 15:
      case 0:
        t = op(
          n,
          t,
          t.pendingProps,
          t.type,
          void 0,
          ht
        );
        break;
      case 11:
        t = op(
          n,
          t,
          t.pendingProps,
          t.type.render,
          t.ref,
          ht
        );
        break;
      case 5:
        sc(t);
      default:
        gp(n, t), t = dt = Gd(t, Ua), t = hp(n, t, Ua);
    }
    e.memoizedProps = e.pendingProps, t === null ? Rr(e) : dt = t;
  }
  function ks(e, t, n, l) {
    ja = Cl = null, sc(t), cs = null, Ws = 0;
    var r = t.return;
    try {
      if (Iy(
        e,
        r,
        t,
        n,
        ht
      )) {
        nn = 1, vr(
          e,
          ia(n, e.current)
        ), dt = null;
        return;
      }
    } catch (u) {
      if (r !== null) throw dt = r, u;
      nn = 1, vr(
        e,
        ia(n, e.current)
      ), dt = null;
      return;
    }
    t.flags & 32768 ? (vt || l === 1 ? e = !0 : gs || (ht & 536870912) !== 0 ? e = !1 : (al = e = !0, (l === 2 || l === 9 || l === 3 || l === 6) && (l = Jn.current, l !== null && l.tag === 13 && (l.flags |= 16384))), $p(t, e)) : Rr(t);
  }
  function Rr(e) {
    var t = e;
    do {
      if ((t.flags & 32768) !== 0) {
        $p(
          t,
          al
        );
        return;
      }
      e = t.return;
      var n = Gy(
        t.alternate,
        t,
        Ua
      );
      if (n !== null) {
        dt = n;
        return;
      }
      if (t = t.sibling, t !== null) {
        dt = t;
        return;
      }
      dt = t = e;
    } while (t !== null);
    nn === 0 && (nn = 5);
  }
  function $p(e, t) {
    do {
      var n = Vy(e.alternate, e);
      if (n !== null) {
        n.flags &= 32767, dt = n;
        return;
      }
      if (n = e.return, n !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling, e !== null)) {
        dt = e;
        return;
      }
      dt = e = n;
    } while (e !== null);
    nn = 6, dt = null;
  }
  function Xp(e, t, n, l, r, u, p, b, D) {
    e.cancelPendingCommit = null;
    do
      Mr();
    while (Sn !== 0);
    if ((_t & 6) !== 0) throw Error(c(327));
    if (t !== null) {
      if (t === e.current) throw Error(c(177));
      if (u = t.lanes | t.childLanes, u |= Ro, Nn(
        e,
        n,
        u,
        p,
        b,
        D
      ), e === Vt && (dt = Vt = null, ht = 0), bs = t, il = e, Ba = n, Hc = u, qc = r, zp = l, (t.subtreeFlags & 10256) !== 0 || (t.flags & 10256) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, tb(Ee, function() {
        return Jp(), null;
      })) : (e.callbackNode = null, e.callbackPriority = 0), l = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || l) {
        l = L.T, L.T = null, r = Y.p, Y.p = 2, p = _t, _t |= 4;
        try {
          Yy(e, t, n);
        } finally {
          _t = p, Y.p = r, L.T = l;
        }
      }
      Sn = 1, Zp(), Qp(), Pp();
    }
  }
  function Zp() {
    if (Sn === 1) {
      Sn = 0;
      var e = il, t = bs, n = (t.flags & 13878) !== 0;
      if ((t.subtreeFlags & 13878) !== 0 || n) {
        n = L.T, L.T = null;
        var l = Y.p;
        Y.p = 2;
        var r = _t;
        _t |= 4;
        try {
          Tp(t, e);
          var u = nu, p = Md(e.containerInfo), b = u.focusedElem, D = u.selectionRange;
          if (p !== b && b && b.ownerDocument && Rd(
            b.ownerDocument.documentElement,
            b
          )) {
            if (D !== null && jo(b)) {
              var Q = D.start, ue = D.end;
              if (ue === void 0 && (ue = Q), "selectionStart" in b)
                b.selectionStart = Q, b.selectionEnd = Math.min(
                  ue,
                  b.value.length
                );
              else {
                var ge = b.ownerDocument || document, P = ge && ge.defaultView || window;
                if (P.getSelection) {
                  var ae = P.getSelection(), Ue = b.textContent.length, We = Math.min(D.start, Ue), It = D.end === void 0 ? We : Math.min(D.end, Ue);
                  !ae.extend && We > It && (p = It, It = We, We = p);
                  var V = Dd(
                    b,
                    We
                  ), H = Dd(
                    b,
                    It
                  );
                  if (V && H && (ae.rangeCount !== 1 || ae.anchorNode !== V.node || ae.anchorOffset !== V.offset || ae.focusNode !== H.node || ae.focusOffset !== H.offset)) {
                    var Z = ge.createRange();
                    Z.setStart(V.node, V.offset), ae.removeAllRanges(), We > It ? (ae.addRange(Z), ae.extend(H.node, H.offset)) : (Z.setEnd(H.node, H.offset), ae.addRange(Z));
                  }
                }
              }
            }
            for (ge = [], ae = b; ae = ae.parentNode; )
              ae.nodeType === 1 && ge.push({
                element: ae,
                left: ae.scrollLeft,
                top: ae.scrollTop
              });
            for (typeof b.focus == "function" && b.focus(), b = 0; b < ge.length; b++) {
              var pe = ge[b];
              pe.element.scrollLeft = pe.left, pe.element.scrollTop = pe.top;
            }
          }
          Kr = !!tu, nu = tu = null;
        } finally {
          _t = r, Y.p = l, L.T = n;
        }
      }
      e.current = t, Sn = 2;
    }
  }
  function Qp() {
    if (Sn === 2) {
      Sn = 0;
      var e = il, t = bs, n = (t.flags & 8772) !== 0;
      if ((t.subtreeFlags & 8772) !== 0 || n) {
        n = L.T, L.T = null;
        var l = Y.p;
        Y.p = 2;
        var r = _t;
        _t |= 4;
        try {
          wp(e, t.alternate, t);
        } finally {
          _t = r, Y.p = l, L.T = n;
        }
      }
      Sn = 3;
    }
  }
  function Pp() {
    if (Sn === 4 || Sn === 3) {
      Sn = 0, z();
      var e = il, t = bs, n = Ba, l = zp;
      (t.subtreeFlags & 10256) !== 0 || (t.flags & 10256) !== 0 ? Sn = 5 : (Sn = 0, bs = il = null, Fp(e, e.pendingLanes));
      var r = e.pendingLanes;
      if (r === 0 && (sl = null), kn(n), t = t.stateNode, Ke && typeof Ke.onCommitFiberRoot == "function")
        try {
          Ke.onCommitFiberRoot(
            ze,
            t,
            void 0,
            (t.current.flags & 128) === 128
          );
        } catch {
        }
      if (l !== null) {
        t = L.T, r = Y.p, Y.p = 2, L.T = null;
        try {
          for (var u = e.onRecoverableError, p = 0; p < l.length; p++) {
            var b = l[p];
            u(b.value, {
              componentStack: b.stack
            });
          }
        } finally {
          L.T = t, Y.p = r;
        }
      }
      (Ba & 3) !== 0 && Mr(), ka(e), r = e.pendingLanes, (n & 261930) !== 0 && (r & 42) !== 0 ? e === Gc ? gi++ : (gi = 0, Gc = e) : gi = 0, yi(0);
    }
  }
  function Fp(e, t) {
    (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, Fs(t)));
  }
  function Mr() {
    return Zp(), Qp(), Pp(), Jp();
  }
  function Jp() {
    if (Sn !== 5) return !1;
    var e = il, t = Hc;
    Hc = 0;
    var n = kn(Ba), l = L.T, r = Y.p;
    try {
      Y.p = 32 > n ? 32 : n, L.T = null, n = qc, qc = null;
      var u = il, p = Ba;
      if (Sn = 0, bs = il = null, Ba = 0, (_t & 6) !== 0) throw Error(c(331));
      var b = _t;
      if (_t |= 4, Mp(u.current), Cp(
        u,
        u.current,
        p,
        n
      ), _t = b, yi(0, !1), Ke && typeof Ke.onPostCommitFiberRoot == "function")
        try {
          Ke.onPostCommitFiberRoot(ze, u);
        } catch {
        }
      return !0;
    } finally {
      Y.p = r, L.T = l, Fp(e, t);
    }
  }
  function Wp(e, t, n) {
    t = ia(n, t), t = kc(e.stateNode, t, 2), e = Wa(e, t, 2), e !== null && (Ft(e, 2), ka(e));
  }
  function Lt(e, t, n) {
    if (e.tag === 3)
      Wp(e, e, n);
    else
      for (; t !== null; ) {
        if (t.tag === 3) {
          Wp(
            t,
            e,
            n
          );
          break;
        } else if (t.tag === 1) {
          var l = t.stateNode;
          if (typeof t.type.getDerivedStateFromError == "function" || typeof l.componentDidCatch == "function" && (sl === null || !sl.has(l))) {
            e = ia(n, e), n = ep(2), l = Wa(t, n, 2), l !== null && (tp(
              n,
              l,
              t,
              e
            ), Ft(l, 2), ka(l));
            break;
          }
        }
        t = t.return;
      }
  }
  function Kc(e, t, n) {
    var l = e.pingCache;
    if (l === null) {
      l = e.pingCache = new Xy();
      var r = /* @__PURE__ */ new Set();
      l.set(t, r);
    } else
      r = l.get(t), r === void 0 && (r = /* @__PURE__ */ new Set(), l.set(t, r));
    r.has(n) || (Uc = !0, r.add(n), e = Jy.bind(null, e, t, n), t.then(e, e));
  }
  function Jy(e, t, n) {
    var l = e.pingCache;
    l !== null && l.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, Vt === e && (ht & n) === n && (nn === 4 || nn === 3 && (ht & 62914560) === ht && 300 > Ae() - jr ? (_t & 2) === 0 && vs(e, 0) : Bc |= n, ys === ht && (ys = 0)), ka(e);
  }
  function eh(e, t) {
    t === 0 && (t = Mn()), e = jl(e, t), e !== null && (Ft(e, t), ka(e));
  }
  function Wy(e) {
    var t = e.memoizedState, n = 0;
    t !== null && (n = t.retryLane), eh(e, n);
  }
  function eb(e, t) {
    var n = 0;
    switch (e.tag) {
      case 31:
      case 13:
        var l = e.stateNode, r = e.memoizedState;
        r !== null && (n = r.retryLane);
        break;
      case 19:
        l = e.stateNode;
        break;
      case 22:
        l = e.stateNode._retryCache;
        break;
      default:
        throw Error(c(314));
    }
    l !== null && l.delete(t), eh(e, n);
  }
  function tb(e, t) {
    return jn(e, t);
  }
  var Or = null, xs = null, $c = !1, Lr = !1, Xc = !1, ol = 0;
  function ka(e) {
    e !== xs && e.next === null && (xs === null ? Or = xs = e : xs = xs.next = e), Lr = !0, $c || ($c = !0, ab());
  }
  function yi(e, t) {
    if (!Xc && Lr) {
      Xc = !0;
      do
        for (var n = !1, l = Or; l !== null; ) {
          if (e !== 0) {
            var r = l.pendingLanes;
            if (r === 0) var u = 0;
            else {
              var p = l.suspendedLanes, b = l.pingedLanes;
              u = (1 << 31 - xt(42 | e) + 1) - 1, u &= r & ~(p & ~b), u = u & 201326741 ? u & 201326741 | 1 : u ? u | 2 : 0;
            }
            u !== 0 && (n = !0, lh(l, u));
          } else
            u = ht, u = Tt(
              l,
              l === Vt ? u : 0,
              l.cancelPendingCommit !== null || l.timeoutHandle !== -1
            ), (u & 3) === 0 || vn(l, u) || (n = !0, lh(l, u));
          l = l.next;
        }
      while (n);
      Xc = !1;
    }
  }
  function nb() {
    th();
  }
  function th() {
    Lr = $c = !1;
    var e = 0;
    ol !== 0 && pb() && (e = ol);
    for (var t = Ae(), n = null, l = Or; l !== null; ) {
      var r = l.next, u = nh(l, t);
      u === 0 ? (l.next = null, n === null ? Or = r : n.next = r, r === null && (xs = n)) : (n = l, (e !== 0 || (u & 3) !== 0) && (Lr = !0)), l = r;
    }
    Sn !== 0 && Sn !== 5 || yi(e), ol !== 0 && (ol = 0);
  }
  function nh(e, t) {
    for (var n = e.suspendedLanes, l = e.pingedLanes, r = e.expirationTimes, u = e.pendingLanes & -62914561; 0 < u; ) {
      var p = 31 - xt(u), b = 1 << p, D = r[p];
      D === -1 ? ((b & n) === 0 || (b & l) !== 0) && (r[p] = un(b, t)) : D <= t && (e.expiredLanes |= b), u &= ~b;
    }
    if (t = Vt, n = ht, n = Tt(
      e,
      e === t ? n : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), l = e.callbackNode, n === 0 || e === t && (Ot === 2 || Ot === 9) || e.cancelPendingCommit !== null)
      return l !== null && l !== null && qt(l), e.callbackNode = null, e.callbackPriority = 0;
    if ((n & 3) === 0 || vn(e, n)) {
      if (t = n & -n, t === e.callbackPriority) return t;
      switch (l !== null && qt(l), kn(n)) {
        case 2:
        case 8:
          n = Ne;
          break;
        case 32:
          n = Ee;
          break;
        case 268435456:
          n = Ge;
          break;
        default:
          n = Ee;
      }
      return l = ah.bind(null, e), n = jn(n, l), e.callbackPriority = t, e.callbackNode = n, t;
    }
    return l !== null && l !== null && qt(l), e.callbackPriority = 2, e.callbackNode = null, 2;
  }
  function ah(e, t) {
    if (Sn !== 0 && Sn !== 5)
      return e.callbackNode = null, e.callbackPriority = 0, null;
    var n = e.callbackNode;
    if (Mr() && e.callbackNode !== n)
      return null;
    var l = ht;
    return l = Tt(
      e,
      e === Vt ? l : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), l === 0 ? null : (Bp(e, l, t), nh(e, Ae()), e.callbackNode != null && e.callbackNode === n ? ah.bind(null, e) : null);
  }
  function lh(e, t) {
    if (Mr()) return null;
    Bp(e, t, !0);
  }
  function ab() {
    mb(function() {
      (_t & 6) !== 0 ? jn(
        Ce,
        nb
      ) : th();
    });
  }
  function Zc() {
    if (ol === 0) {
      var e = is;
      e === 0 && (e = ot, ot <<= 1, (ot & 261888) === 0 && (ot = 256)), ol = e;
    }
    return ol;
  }
  function sh(e) {
    return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : O("" + e);
  }
  function ih(e, t) {
    var n = t.ownerDocument.createElement("input");
    return n.name = t.name, n.value = t.value, e.id && n.setAttribute("form", e.id), t.parentNode.insertBefore(n, t), e = new FormData(e), n.parentNode.removeChild(n), e;
  }
  function lb(e, t, n, l, r) {
    if (t === "submit" && n && n.stateNode === r) {
      var u = sh(
        (r[ve] || null).action
      ), p = l.submitter;
      p && (t = (t = p[ve] || null) ? sh(t.formAction) : p.getAttribute("formAction"), t !== null && (u = t, p = null));
      var b = new Xi(
        "action",
        "action",
        null,
        l,
        r
      );
      e.push({
        event: b,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (l.defaultPrevented) {
                if (ol !== 0) {
                  var D = p ? ih(r, p) : new FormData(r);
                  hc(
                    n,
                    {
                      pending: !0,
                      data: D,
                      method: r.method,
                      action: u
                    },
                    null,
                    D
                  );
                }
              } else
                typeof u == "function" && (b.preventDefault(), D = p ? ih(r, p) : new FormData(r), hc(
                  n,
                  {
                    pending: !0,
                    data: D,
                    method: r.method,
                    action: u
                  },
                  u,
                  D
                ));
            },
            currentTarget: r
          }
        ]
      });
    }
  }
  for (var Qc = 0; Qc < Do.length; Qc++) {
    var Pc = Do[Qc], sb = Pc.toLowerCase(), ib = Pc[0].toUpperCase() + Pc.slice(1);
    ha(
      sb,
      "on" + ib
    );
  }
  ha(zd, "onAnimationEnd"), ha(Ud, "onAnimationIteration"), ha(Bd, "onAnimationStart"), ha("dblclick", "onDoubleClick"), ha("focusin", "onFocus"), ha("focusout", "onBlur"), ha(Sy, "onTransitionRun"), ha(wy, "onTransitionStart"), ha(Ny, "onTransitionCancel"), ha(Id, "onTransitionEnd"), xn("onMouseEnter", ["mouseout", "mouseover"]), xn("onMouseLeave", ["mouseout", "mouseover"]), xn("onPointerEnter", ["pointerout", "pointerover"]), xn("onPointerLeave", ["pointerout", "pointerover"]), Jt(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  ), Jt(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  ), Jt("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]), Jt(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  ), Jt(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  ), Jt(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var bi = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), rb = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(bi)
  );
  function rh(e, t) {
    t = (t & 4) !== 0;
    for (var n = 0; n < e.length; n++) {
      var l = e[n], r = l.event;
      l = l.listeners;
      e: {
        var u = void 0;
        if (t)
          for (var p = l.length - 1; 0 <= p; p--) {
            var b = l[p], D = b.instance, Q = b.currentTarget;
            if (b = b.listener, D !== u && r.isPropagationStopped())
              break e;
            u = b, r.currentTarget = Q;
            try {
              u(r);
            } catch (ue) {
              Pi(ue);
            }
            r.currentTarget = null, u = D;
          }
        else
          for (p = 0; p < l.length; p++) {
            if (b = l[p], D = b.instance, Q = b.currentTarget, b = b.listener, D !== u && r.isPropagationStopped())
              break e;
            u = b, r.currentTarget = Q;
            try {
              u(r);
            } catch (ue) {
              Pi(ue);
            }
            r.currentTarget = null, u = D;
          }
      }
    }
  }
  function ft(e, t) {
    var n = t[_e];
    n === void 0 && (n = t[_e] = /* @__PURE__ */ new Set());
    var l = e + "__bubble";
    n.has(l) || (oh(t, e, 2, !1), n.add(l));
  }
  function Fc(e, t, n) {
    var l = 0;
    t && (l |= 4), oh(
      n,
      e,
      l,
      t
    );
  }
  var zr = "_reactListening" + Math.random().toString(36).slice(2);
  function Jc(e) {
    if (!e[zr]) {
      e[zr] = !0, dn.forEach(function(n) {
        n !== "selectionchange" && (rb.has(n) || Fc(n, !1, e), Fc(n, !0, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[zr] || (t[zr] = !0, Fc("selectionchange", !1, t));
    }
  }
  function oh(e, t, n, l) {
    switch (Uh(t)) {
      case 2:
        var r = Lb;
        break;
      case 8:
        r = zb;
        break;
      default:
        r = pu;
    }
    n = r.bind(
      null,
      t,
      n,
      e
    ), r = void 0, !wl || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (r = !0), l ? r !== void 0 ? e.addEventListener(t, n, {
      capture: !0,
      passive: r
    }) : e.addEventListener(t, n, !0) : r !== void 0 ? e.addEventListener(t, n, {
      passive: r
    }) : e.addEventListener(t, n, !1);
  }
  function Wc(e, t, n, l, r) {
    var u = l;
    if ((t & 1) === 0 && (t & 2) === 0 && l !== null)
      e: for (; ; ) {
        if (l === null) return;
        var p = l.tag;
        if (p === 3 || p === 4) {
          var b = l.stateNode.containerInfo;
          if (b === r) break;
          if (p === 4)
            for (p = l.return; p !== null; ) {
              var D = p.tag;
              if ((D === 3 || D === 4) && p.stateNode.containerInfo === r)
                return;
              p = p.return;
            }
          for (; b !== null; ) {
            if (p = At(b), p === null) return;
            if (D = p.tag, D === 5 || D === 6 || D === 26 || D === 27) {
              l = u = p;
              continue e;
            }
            b = b.parentNode;
          }
        }
        l = l.return;
      }
    $t(function() {
      var Q = u, ue = Ie(n), ge = [];
      e: {
        var P = Hd.get(e);
        if (P !== void 0) {
          var ae = Xi, Ue = e;
          switch (e) {
            case "keypress":
              if (Ki(n) === 0) break e;
            case "keydown":
            case "keyup":
              ae = ey;
              break;
            case "focusin":
              Ue = "focus", ae = So;
              break;
            case "focusout":
              Ue = "blur", ae = So;
              break;
            case "beforeblur":
            case "afterblur":
              ae = So;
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
              ae = md;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              ae = Gg;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              ae = ay;
              break;
            case zd:
            case Ud:
            case Bd:
              ae = Kg;
              break;
            case Id:
              ae = sy;
              break;
            case "scroll":
            case "scrollend":
              ae = Hg;
              break;
            case "wheel":
              ae = ry;
              break;
            case "copy":
            case "cut":
            case "paste":
              ae = Xg;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              ae = yd;
              break;
            case "toggle":
            case "beforetoggle":
              ae = cy;
          }
          var We = (t & 4) !== 0, It = !We && (e === "scroll" || e === "scrollend"), V = We ? P !== null ? P + "Capture" : null : P;
          We = [];
          for (var H = Q, Z; H !== null; ) {
            var pe = H;
            if (Z = pe.stateNode, pe = pe.tag, pe !== 5 && pe !== 26 && pe !== 27 || Z === null || V === null || (pe = Qn(H, V), pe != null && We.push(
              vi(H, pe, Z)
            )), It) break;
            H = H.return;
          }
          0 < We.length && (P = new ae(
            P,
            Ue,
            null,
            n,
            ue
          ), ge.push({ event: P, listeners: We }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (P = e === "mouseover" || e === "pointerover", ae = e === "mouseout" || e === "pointerout", P && n !== xe && (Ue = n.relatedTarget || n.fromElement) && (At(Ue) || Ue[De]))
            break e;
          if ((ae || P) && (P = ue.window === ue ? ue : (P = ue.ownerDocument) ? P.defaultView || P.parentWindow : window, ae ? (Ue = n.relatedTarget || n.toElement, ae = Q, Ue = Ue ? At(Ue) : null, Ue !== null && (It = f(Ue), We = Ue.tag, Ue !== It || We !== 5 && We !== 27 && We !== 6) && (Ue = null)) : (ae = null, Ue = Q), ae !== Ue)) {
            if (We = md, pe = "onMouseLeave", V = "onMouseEnter", H = "mouse", (e === "pointerout" || e === "pointerover") && (We = yd, pe = "onPointerLeave", V = "onPointerEnter", H = "pointer"), It = ae == null ? P : Le(ae), Z = Ue == null ? P : Le(Ue), P = new We(
              pe,
              H + "leave",
              ae,
              n,
              ue
            ), P.target = It, P.relatedTarget = Z, pe = null, At(ue) === Q && (We = new We(
              V,
              H + "enter",
              Ue,
              n,
              ue
            ), We.target = Z, We.relatedTarget = It, pe = We), It = pe, ae && Ue)
              t: {
                for (We = ob, V = ae, H = Ue, Z = 0, pe = V; pe; pe = We(pe))
                  Z++;
                pe = 0;
                for (var $e = H; $e; $e = We($e))
                  pe++;
                for (; 0 < Z - pe; )
                  V = We(V), Z--;
                for (; 0 < pe - Z; )
                  H = We(H), pe--;
                for (; Z--; ) {
                  if (V === H || H !== null && V === H.alternate) {
                    We = V;
                    break t;
                  }
                  V = We(V), H = We(H);
                }
                We = null;
              }
            else We = null;
            ae !== null && ch(
              ge,
              P,
              ae,
              We,
              !1
            ), Ue !== null && It !== null && ch(
              ge,
              It,
              Ue,
              We,
              !0
            );
          }
        }
        e: {
          if (P = Q ? Le(Q) : window, ae = P.nodeName && P.nodeName.toLowerCase(), ae === "select" || ae === "input" && P.type === "file")
            var Et = Ad;
          else if (wd(P))
            if (Ed)
              Et = vy;
            else {
              Et = yy;
              var qe = gy;
            }
          else
            ae = P.nodeName, !ae || ae.toLowerCase() !== "input" || P.type !== "checkbox" && P.type !== "radio" ? Q && Ka(Q.elementType) && (Et = Ad) : Et = by;
          if (Et && (Et = Et(e, Q))) {
            Nd(
              ge,
              Et,
              n,
              ue
            );
            break e;
          }
          qe && qe(e, P, Q), e === "focusout" && Q && P.type === "number" && Q.memoizedProps.value != null && Sl(P, "number", P.value);
        }
        switch (qe = Q ? Le(Q) : window, e) {
          case "focusin":
            (wd(qe) || qe.contentEditable === "true") && (Jl = qe, To = Q, Zs = null);
            break;
          case "focusout":
            Zs = To = Jl = null;
            break;
          case "mousedown":
            _o = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            _o = !1, Od(ge, n, ue);
            break;
          case "selectionchange":
            if (xy) break;
          case "keydown":
          case "keyup":
            Od(ge, n, ue);
        }
        var it;
        if (No)
          e: {
            switch (e) {
              case "compositionstart":
                var mt = "onCompositionStart";
                break e;
              case "compositionend":
                mt = "onCompositionEnd";
                break e;
              case "compositionupdate":
                mt = "onCompositionUpdate";
                break e;
            }
            mt = void 0;
          }
        else
          Fl ? xd(e, n) && (mt = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (mt = "onCompositionStart");
        mt && (bd && n.locale !== "ko" && (Fl || mt !== "onCompositionStart" ? mt === "onCompositionEnd" && Fl && (it = pd()) : ($a = ue, vo = "value" in $a ? $a.value : $a.textContent, Fl = !0)), qe = Ur(Q, mt), 0 < qe.length && (mt = new gd(
          mt,
          e,
          null,
          n,
          ue
        ), ge.push({ event: mt, listeners: qe }), it ? mt.data = it : (it = Sd(n), it !== null && (mt.data = it)))), (it = dy ? fy(e, n) : py(e, n)) && (mt = Ur(Q, "onBeforeInput"), 0 < mt.length && (qe = new gd(
          "onBeforeInput",
          "beforeinput",
          null,
          n,
          ue
        ), ge.push({
          event: qe,
          listeners: mt
        }), qe.data = it)), lb(
          ge,
          e,
          Q,
          n,
          ue
        );
      }
      rh(ge, t);
    });
  }
  function vi(e, t, n) {
    return {
      instance: e,
      listener: t,
      currentTarget: n
    };
  }
  function Ur(e, t) {
    for (var n = t + "Capture", l = []; e !== null; ) {
      var r = e, u = r.stateNode;
      if (r = r.tag, r !== 5 && r !== 26 && r !== 27 || u === null || (r = Qn(e, n), r != null && l.unshift(
        vi(e, r, u)
      ), r = Qn(e, t), r != null && l.push(
        vi(e, r, u)
      )), e.tag === 3) return l;
      e = e.return;
    }
    return [];
  }
  function ob(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5 && e.tag !== 27);
    return e || null;
  }
  function ch(e, t, n, l, r) {
    for (var u = t._reactName, p = []; n !== null && n !== l; ) {
      var b = n, D = b.alternate, Q = b.stateNode;
      if (b = b.tag, D !== null && D === l) break;
      b !== 5 && b !== 26 && b !== 27 || Q === null || (D = Q, r ? (Q = Qn(n, u), Q != null && p.unshift(
        vi(n, Q, D)
      )) : r || (Q = Qn(n, u), Q != null && p.push(
        vi(n, Q, D)
      ))), n = n.return;
    }
    p.length !== 0 && e.push({ event: t, listeners: p });
  }
  var cb = /\r\n?/g, ub = /\u0000|\uFFFD/g;
  function uh(e) {
    return (typeof e == "string" ? e : "" + e).replace(cb, `
`).replace(ub, "");
  }
  function dh(e, t) {
    return t = uh(t), uh(e) === t;
  }
  function Bt(e, t, n, l, r, u) {
    switch (n) {
      case "children":
        typeof l == "string" ? t === "body" || t === "textarea" && l === "" || Na(e, l) : (typeof l == "number" || typeof l == "bigint") && t !== "body" && Na(e, "" + l);
        break;
      case "className":
        Bn(e, "class", l);
        break;
      case "tabIndex":
        Bn(e, "tabindex", l);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        Bn(e, n, l);
        break;
      case "style":
        qs(e, l, u);
        break;
      case "data":
        if (t !== "object") {
          Bn(e, "data", l);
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
        l = O("" + l), e.setAttribute(n, l);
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
          typeof u == "function" && (n === "formAction" ? (t !== "input" && Bt(e, t, "name", r.name, r, null), Bt(
            e,
            t,
            "formEncType",
            r.formEncType,
            r,
            null
          ), Bt(
            e,
            t,
            "formMethod",
            r.formMethod,
            r,
            null
          ), Bt(
            e,
            t,
            "formTarget",
            r.formTarget,
            r,
            null
          )) : (Bt(e, t, "encType", r.encType, r, null), Bt(e, t, "method", r.method, r, null), Bt(e, t, "target", r.target, r, null)));
        if (l == null || typeof l == "symbol" || typeof l == "boolean") {
          e.removeAttribute(n);
          break;
        }
        l = O("" + l), e.setAttribute(n, l);
        break;
      case "onClick":
        l != null && (e.onclick = ne);
        break;
      case "onScroll":
        l != null && ft("scroll", e);
        break;
      case "onScrollEnd":
        l != null && ft("scrollend", e);
        break;
      case "dangerouslySetInnerHTML":
        if (l != null) {
          if (typeof l != "object" || !("__html" in l))
            throw Error(c(61));
          if (n = l.__html, n != null) {
            if (r.children != null) throw Error(c(60));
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
        n = O("" + l), e.setAttributeNS(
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
        ft("beforetoggle", e), ft("toggle", e), rn(e, "popover", l);
        break;
      case "xlinkActuate":
        fn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          l
        );
        break;
      case "xlinkArcrole":
        fn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          l
        );
        break;
      case "xlinkRole":
        fn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          l
        );
        break;
      case "xlinkShow":
        fn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          l
        );
        break;
      case "xlinkTitle":
        fn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          l
        );
        break;
      case "xlinkType":
        fn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          l
        );
        break;
      case "xmlBase":
        fn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          l
        );
        break;
      case "xmlLang":
        fn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          l
        );
        break;
      case "xmlSpace":
        fn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          l
        );
        break;
      case "is":
        rn(e, "is", l);
        break;
      case "innerText":
      case "textContent":
        break;
      default:
        (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") && (n = Hn.get(n) || n, rn(e, n, l));
    }
  }
  function eu(e, t, n, l, r, u) {
    switch (n) {
      case "style":
        qs(e, l, u);
        break;
      case "dangerouslySetInnerHTML":
        if (l != null) {
          if (typeof l != "object" || !("__html" in l))
            throw Error(c(61));
          if (n = l.__html, n != null) {
            if (r.children != null) throw Error(c(60));
            e.innerHTML = n;
          }
        }
        break;
      case "children":
        typeof l == "string" ? Na(e, l) : (typeof l == "number" || typeof l == "bigint") && Na(e, "" + l);
        break;
      case "onScroll":
        l != null && ft("scroll", e);
        break;
      case "onScrollEnd":
        l != null && ft("scrollend", e);
        break;
      case "onClick":
        l != null && (e.onclick = ne);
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
        if (!Ln.hasOwnProperty(n))
          e: {
            if (n[0] === "o" && n[1] === "n" && (r = n.endsWith("Capture"), t = n.slice(2, r ? n.length - 7 : void 0), u = e[ve] || null, u = u != null ? u[n] : null, typeof u == "function" && e.removeEventListener(t, u, r), typeof l == "function")) {
              typeof u != "function" && u !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(t, l, r);
              break e;
            }
            n in e ? e[n] = l : l === !0 ? e.setAttribute(n, "") : rn(e, n, l);
          }
    }
  }
  function Dn(e, t, n) {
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
        ft("error", e), ft("load", e);
        var l = !1, r = !1, u;
        for (u in n)
          if (n.hasOwnProperty(u)) {
            var p = n[u];
            if (p != null)
              switch (u) {
                case "src":
                  l = !0;
                  break;
                case "srcSet":
                  r = !0;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(c(137, t));
                default:
                  Bt(e, t, u, p, n, null);
              }
          }
        r && Bt(e, t, "srcSet", n.srcSet, n, null), l && Bt(e, t, "src", n.src, n, null);
        return;
      case "input":
        ft("invalid", e);
        var b = u = p = r = null, D = null, Q = null;
        for (l in n)
          if (n.hasOwnProperty(l)) {
            var ue = n[l];
            if (ue != null)
              switch (l) {
                case "name":
                  r = ue;
                  break;
                case "type":
                  p = ue;
                  break;
                case "checked":
                  D = ue;
                  break;
                case "defaultChecked":
                  Q = ue;
                  break;
                case "value":
                  u = ue;
                  break;
                case "defaultValue":
                  b = ue;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (ue != null)
                    throw Error(c(137, t));
                  break;
                default:
                  Bt(e, t, l, ue, n, null);
              }
          }
        Pl(
          e,
          u,
          b,
          D,
          Q,
          p,
          r,
          !1
        );
        return;
      case "select":
        ft("invalid", e), l = p = u = null;
        for (r in n)
          if (n.hasOwnProperty(r) && (b = n[r], b != null))
            switch (r) {
              case "value":
                u = b;
                break;
              case "defaultValue":
                p = b;
                break;
              case "multiple":
                l = b;
              default:
                Bt(e, t, r, b, n, null);
            }
        t = u, n = p, e.multiple = !!l, t != null ? wa(e, !!l, t, !1) : n != null && wa(e, !!l, n, !0);
        return;
      case "textarea":
        ft("invalid", e), u = r = l = null;
        for (p in n)
          if (n.hasOwnProperty(p) && (b = n[p], b != null))
            switch (p) {
              case "value":
                l = b;
                break;
              case "defaultValue":
                r = b;
                break;
              case "children":
                u = b;
                break;
              case "dangerouslySetInnerHTML":
                if (b != null) throw Error(c(91));
                break;
              default:
                Bt(e, t, p, b, n, null);
            }
        Hs(e, l, r, u);
        return;
      case "option":
        for (D in n)
          n.hasOwnProperty(D) && (l = n[D], l != null) && (D === "selected" ? e.selected = l && typeof l != "function" && typeof l != "symbol" : Bt(e, t, D, l, n, null));
        return;
      case "dialog":
        ft("beforetoggle", e), ft("toggle", e), ft("cancel", e), ft("close", e);
        break;
      case "iframe":
      case "object":
        ft("load", e);
        break;
      case "video":
      case "audio":
        for (l = 0; l < bi.length; l++)
          ft(bi[l], e);
        break;
      case "image":
        ft("error", e), ft("load", e);
        break;
      case "details":
        ft("toggle", e);
        break;
      case "embed":
      case "source":
      case "link":
        ft("error", e), ft("load", e);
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
        for (Q in n)
          if (n.hasOwnProperty(Q) && (l = n[Q], l != null))
            switch (Q) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(c(137, t));
              default:
                Bt(e, t, Q, l, n, null);
            }
        return;
      default:
        if (Ka(t)) {
          for (ue in n)
            n.hasOwnProperty(ue) && (l = n[ue], l !== void 0 && eu(
              e,
              t,
              ue,
              l,
              n,
              void 0
            ));
          return;
        }
    }
    for (b in n)
      n.hasOwnProperty(b) && (l = n[b], l != null && Bt(e, t, b, l, n, null));
  }
  function db(e, t, n, l) {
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
        var r = null, u = null, p = null, b = null, D = null, Q = null, ue = null;
        for (ae in n) {
          var ge = n[ae];
          if (n.hasOwnProperty(ae) && ge != null)
            switch (ae) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                D = ge;
              default:
                l.hasOwnProperty(ae) || Bt(e, t, ae, null, l, ge);
            }
        }
        for (var P in l) {
          var ae = l[P];
          if (ge = n[P], l.hasOwnProperty(P) && (ae != null || ge != null))
            switch (P) {
              case "type":
                u = ae;
                break;
              case "name":
                r = ae;
                break;
              case "checked":
                Q = ae;
                break;
              case "defaultChecked":
                ue = ae;
                break;
              case "value":
                p = ae;
                break;
              case "defaultValue":
                b = ae;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (ae != null)
                  throw Error(c(137, t));
                break;
              default:
                ae !== ge && Bt(
                  e,
                  t,
                  P,
                  ae,
                  l,
                  ge
                );
            }
        }
        Zn(
          e,
          p,
          b,
          D,
          Q,
          ue,
          u,
          r
        );
        return;
      case "select":
        ae = p = b = P = null;
        for (u in n)
          if (D = n[u], n.hasOwnProperty(u) && D != null)
            switch (u) {
              case "value":
                break;
              case "multiple":
                ae = D;
              default:
                l.hasOwnProperty(u) || Bt(
                  e,
                  t,
                  u,
                  null,
                  l,
                  D
                );
            }
        for (r in l)
          if (u = l[r], D = n[r], l.hasOwnProperty(r) && (u != null || D != null))
            switch (r) {
              case "value":
                P = u;
                break;
              case "defaultValue":
                b = u;
                break;
              case "multiple":
                p = u;
              default:
                u !== D && Bt(
                  e,
                  t,
                  r,
                  u,
                  l,
                  D
                );
            }
        t = b, n = p, l = ae, P != null ? wa(e, !!n, P, !1) : !!l != !!n && (t != null ? wa(e, !!n, t, !0) : wa(e, !!n, n ? [] : "", !1));
        return;
      case "textarea":
        ae = P = null;
        for (b in n)
          if (r = n[b], n.hasOwnProperty(b) && r != null && !l.hasOwnProperty(b))
            switch (b) {
              case "value":
                break;
              case "children":
                break;
              default:
                Bt(e, t, b, null, l, r);
            }
        for (p in l)
          if (r = l[p], u = n[p], l.hasOwnProperty(p) && (r != null || u != null))
            switch (p) {
              case "value":
                P = r;
                break;
              case "defaultValue":
                ae = r;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (r != null) throw Error(c(91));
                break;
              default:
                r !== u && Bt(e, t, p, r, l, u);
            }
        Is(e, P, ae);
        return;
      case "option":
        for (var Ue in n)
          P = n[Ue], n.hasOwnProperty(Ue) && P != null && !l.hasOwnProperty(Ue) && (Ue === "selected" ? e.selected = !1 : Bt(
            e,
            t,
            Ue,
            null,
            l,
            P
          ));
        for (D in l)
          P = l[D], ae = n[D], l.hasOwnProperty(D) && P !== ae && (P != null || ae != null) && (D === "selected" ? e.selected = P && typeof P != "function" && typeof P != "symbol" : Bt(
            e,
            t,
            D,
            P,
            l,
            ae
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
        for (var We in n)
          P = n[We], n.hasOwnProperty(We) && P != null && !l.hasOwnProperty(We) && Bt(e, t, We, null, l, P);
        for (Q in l)
          if (P = l[Q], ae = n[Q], l.hasOwnProperty(Q) && P !== ae && (P != null || ae != null))
            switch (Q) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (P != null)
                  throw Error(c(137, t));
                break;
              default:
                Bt(
                  e,
                  t,
                  Q,
                  P,
                  l,
                  ae
                );
            }
        return;
      default:
        if (Ka(t)) {
          for (var It in n)
            P = n[It], n.hasOwnProperty(It) && P !== void 0 && !l.hasOwnProperty(It) && eu(
              e,
              t,
              It,
              void 0,
              l,
              P
            );
          for (ue in l)
            P = l[ue], ae = n[ue], !l.hasOwnProperty(ue) || P === ae || P === void 0 && ae === void 0 || eu(
              e,
              t,
              ue,
              P,
              l,
              ae
            );
          return;
        }
    }
    for (var V in n)
      P = n[V], n.hasOwnProperty(V) && P != null && !l.hasOwnProperty(V) && Bt(e, t, V, null, l, P);
    for (ge in l)
      P = l[ge], ae = n[ge], !l.hasOwnProperty(ge) || P === ae || P == null && ae == null || Bt(e, t, ge, P, l, ae);
  }
  function fh(e) {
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
  function fb() {
    if (typeof performance.getEntriesByType == "function") {
      for (var e = 0, t = 0, n = performance.getEntriesByType("resource"), l = 0; l < n.length; l++) {
        var r = n[l], u = r.transferSize, p = r.initiatorType, b = r.duration;
        if (u && b && fh(p)) {
          for (p = 0, b = r.responseEnd, l += 1; l < n.length; l++) {
            var D = n[l], Q = D.startTime;
            if (Q > b) break;
            var ue = D.transferSize, ge = D.initiatorType;
            ue && fh(ge) && (D = D.responseEnd, p += ue * (D < b ? 1 : (b - Q) / (D - Q)));
          }
          if (--l, t += 8 * (u + p) / (r.duration / 1e3), e++, 10 < e) break;
        }
      }
      if (0 < e) return t / e / 1e6;
    }
    return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
  }
  var tu = null, nu = null;
  function Br(e) {
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  function ph(e) {
    switch (e) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function hh(e, t) {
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
  function au(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var lu = null;
  function pb() {
    var e = window.event;
    return e && e.type === "popstate" ? e === lu ? !1 : (lu = e, !0) : (lu = null, !1);
  }
  var mh = typeof setTimeout == "function" ? setTimeout : void 0, hb = typeof clearTimeout == "function" ? clearTimeout : void 0, gh = typeof Promise == "function" ? Promise : void 0, mb = typeof queueMicrotask == "function" ? queueMicrotask : typeof gh < "u" ? function(e) {
    return gh.resolve(null).then(e).catch(gb);
  } : mh;
  function gb(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function cl(e) {
    return e === "head";
  }
  function yh(e, t) {
    var n = t, l = 0;
    do {
      var r = n.nextSibling;
      if (e.removeChild(n), r && r.nodeType === 8)
        if (n = r.data, n === "/$" || n === "/&") {
          if (l === 0) {
            e.removeChild(r), As(t);
            return;
          }
          l--;
        } else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&")
          l++;
        else if (n === "html")
          ki(e.ownerDocument.documentElement);
        else if (n === "head") {
          n = e.ownerDocument.head, ki(n);
          for (var u = n.firstChild; u; ) {
            var p = u.nextSibling, b = u.nodeName;
            u[fe] || b === "SCRIPT" || b === "STYLE" || b === "LINK" && u.rel.toLowerCase() === "stylesheet" || n.removeChild(u), u = p;
          }
        } else
          n === "body" && ki(e.ownerDocument.body);
      n = r;
    } while (n);
    As(t);
  }
  function bh(e, t) {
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
  function su(e) {
    var t = e.firstChild;
    for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
      var n = t;
      switch (t = t.nextSibling, n.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          su(n), bt(n);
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
  function yb(e, t, n, l) {
    for (; e.nodeType === 1; ) {
      var r = n;
      if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
        if (!l && (e.nodeName !== "INPUT" || e.type !== "hidden"))
          break;
      } else if (l) {
        if (!e[fe])
          switch (t) {
            case "meta":
              if (!e.hasAttribute("itemprop")) break;
              return e;
            case "link":
              if (u = e.getAttribute("rel"), u === "stylesheet" && e.hasAttribute("data-precedence"))
                break;
              if (u !== r.rel || e.getAttribute("href") !== (r.href == null || r.href === "" ? null : r.href) || e.getAttribute("crossorigin") !== (r.crossOrigin == null ? null : r.crossOrigin) || e.getAttribute("title") !== (r.title == null ? null : r.title))
                break;
              return e;
            case "style":
              if (e.hasAttribute("data-precedence")) break;
              return e;
            case "script":
              if (u = e.getAttribute("src"), (u !== (r.src == null ? null : r.src) || e.getAttribute("type") !== (r.type == null ? null : r.type) || e.getAttribute("crossorigin") !== (r.crossOrigin == null ? null : r.crossOrigin)) && u && e.hasAttribute("async") && !e.hasAttribute("itemprop"))
                break;
              return e;
            default:
              return e;
          }
      } else if (t === "input" && e.type === "hidden") {
        var u = r.name == null ? null : "" + r.name;
        if (r.type === "hidden" && e.getAttribute("name") === u)
          return e;
      } else return e;
      if (e = da(e.nextSibling), e === null) break;
    }
    return null;
  }
  function bb(e, t, n) {
    if (t === "") return null;
    for (; e.nodeType !== 3; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = da(e.nextSibling), e === null)) return null;
    return e;
  }
  function vh(e, t) {
    for (; e.nodeType !== 8; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = da(e.nextSibling), e === null)) return null;
    return e;
  }
  function iu(e) {
    return e.data === "$?" || e.data === "$~";
  }
  function ru(e) {
    return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
  }
  function vb(e, t) {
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
  function da(e) {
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
  var ou = null;
  function kh(e) {
    e = e.nextSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var n = e.data;
        if (n === "/$" || n === "/&") {
          if (t === 0)
            return da(e.nextSibling);
          t--;
        } else
          n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || t++;
      }
      e = e.nextSibling;
    }
    return null;
  }
  function xh(e) {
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
  function Sh(e, t, n) {
    switch (t = Br(n), e) {
      case "html":
        if (e = t.documentElement, !e) throw Error(c(452));
        return e;
      case "head":
        if (e = t.head, !e) throw Error(c(453));
        return e;
      case "body":
        if (e = t.body, !e) throw Error(c(454));
        return e;
      default:
        throw Error(c(451));
    }
  }
  function ki(e) {
    for (var t = e.attributes; t.length; )
      e.removeAttributeNode(t[0]);
    bt(e);
  }
  var fa = /* @__PURE__ */ new Map(), wh = /* @__PURE__ */ new Set();
  function Ir(e) {
    return typeof e.getRootNode == "function" ? e.getRootNode() : e.nodeType === 9 ? e : e.ownerDocument;
  }
  var Ia = Y.d;
  Y.d = {
    f: kb,
    r: xb,
    D: Sb,
    C: wb,
    L: Nb,
    m: Ab,
    X: jb,
    S: Eb,
    M: Tb
  };
  function kb() {
    var e = Ia.f(), t = Cr();
    return e || t;
  }
  function xb(e) {
    var t = Ze(e);
    t !== null && t.tag === 5 && t.type === "form" ? Hf(t) : Ia.r(e);
  }
  var Ss = typeof document > "u" ? null : document;
  function Nh(e, t, n) {
    var l = Ss;
    if (l && typeof t == "string" && t) {
      var r = In(t);
      r = 'link[rel="' + e + '"][href="' + r + '"]', typeof n == "string" && (r += '[crossorigin="' + n + '"]'), wh.has(r) || (wh.add(r), e = { rel: e, crossOrigin: n, href: t }, l.querySelector(r) === null && (t = l.createElement("link"), Dn(t, "link", e), Xe(t), l.head.appendChild(t)));
    }
  }
  function Sb(e) {
    Ia.D(e), Nh("dns-prefetch", e, null);
  }
  function wb(e, t) {
    Ia.C(e, t), Nh("preconnect", e, t);
  }
  function Nb(e, t, n) {
    Ia.L(e, t, n);
    var l = Ss;
    if (l && e && t) {
      var r = 'link[rel="preload"][as="' + In(t) + '"]';
      t === "image" && n && n.imageSrcSet ? (r += '[imagesrcset="' + In(
        n.imageSrcSet
      ) + '"]', typeof n.imageSizes == "string" && (r += '[imagesizes="' + In(
        n.imageSizes
      ) + '"]')) : r += '[href="' + In(e) + '"]';
      var u = r;
      switch (t) {
        case "style":
          u = ws(e);
          break;
        case "script":
          u = Ns(e);
      }
      fa.has(u) || (e = A(
        {
          rel: "preload",
          href: t === "image" && n && n.imageSrcSet ? void 0 : e,
          as: t
        },
        n
      ), fa.set(u, e), l.querySelector(r) !== null || t === "style" && l.querySelector(xi(u)) || t === "script" && l.querySelector(Si(u)) || (t = l.createElement("link"), Dn(t, "link", e), Xe(t), l.head.appendChild(t)));
    }
  }
  function Ab(e, t) {
    Ia.m(e, t);
    var n = Ss;
    if (n && e) {
      var l = t && typeof t.as == "string" ? t.as : "script", r = 'link[rel="modulepreload"][as="' + In(l) + '"][href="' + In(e) + '"]', u = r;
      switch (l) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          u = Ns(e);
      }
      if (!fa.has(u) && (e = A({ rel: "modulepreload", href: e }, t), fa.set(u, e), n.querySelector(r) === null)) {
        switch (l) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (n.querySelector(Si(u)))
              return;
        }
        l = n.createElement("link"), Dn(l, "link", e), Xe(l), n.head.appendChild(l);
      }
    }
  }
  function Eb(e, t, n) {
    Ia.S(e, t, n);
    var l = Ss;
    if (l && e) {
      var r = Qe(l).hoistableStyles, u = ws(e);
      t = t || "default";
      var p = r.get(u);
      if (!p) {
        var b = { loading: 0, preload: null };
        if (p = l.querySelector(
          xi(u)
        ))
          b.loading = 5;
        else {
          e = A(
            { rel: "stylesheet", href: e, "data-precedence": t },
            n
          ), (n = fa.get(u)) && cu(e, n);
          var D = p = l.createElement("link");
          Xe(D), Dn(D, "link", e), D._p = new Promise(function(Q, ue) {
            D.onload = Q, D.onerror = ue;
          }), D.addEventListener("load", function() {
            b.loading |= 1;
          }), D.addEventListener("error", function() {
            b.loading |= 2;
          }), b.loading |= 4, Hr(p, t, l);
        }
        p = {
          type: "stylesheet",
          instance: p,
          count: 1,
          state: b
        }, r.set(u, p);
      }
    }
  }
  function jb(e, t) {
    Ia.X(e, t);
    var n = Ss;
    if (n && e) {
      var l = Qe(n).hoistableScripts, r = Ns(e), u = l.get(r);
      u || (u = n.querySelector(Si(r)), u || (e = A({ src: e, async: !0 }, t), (t = fa.get(r)) && uu(e, t), u = n.createElement("script"), Xe(u), Dn(u, "link", e), n.head.appendChild(u)), u = {
        type: "script",
        instance: u,
        count: 1,
        state: null
      }, l.set(r, u));
    }
  }
  function Tb(e, t) {
    Ia.M(e, t);
    var n = Ss;
    if (n && e) {
      var l = Qe(n).hoistableScripts, r = Ns(e), u = l.get(r);
      u || (u = n.querySelector(Si(r)), u || (e = A({ src: e, async: !0, type: "module" }, t), (t = fa.get(r)) && uu(e, t), u = n.createElement("script"), Xe(u), Dn(u, "link", e), n.head.appendChild(u)), u = {
        type: "script",
        instance: u,
        count: 1,
        state: null
      }, l.set(r, u));
    }
  }
  function Ah(e, t, n, l) {
    var r = (r = ke.current) ? Ir(r) : null;
    if (!r) throw Error(c(446));
    switch (e) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof n.precedence == "string" && typeof n.href == "string" ? (t = ws(n.href), n = Qe(
          r
        ).hoistableStyles, l = n.get(t), l || (l = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, n.set(t, l)), l) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (n.rel === "stylesheet" && typeof n.href == "string" && typeof n.precedence == "string") {
          e = ws(n.href);
          var u = Qe(
            r
          ).hoistableStyles, p = u.get(e);
          if (p || (r = r.ownerDocument || r, p = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, u.set(e, p), (u = r.querySelector(
            xi(e)
          )) && !u._p && (p.instance = u, p.state.loading = 5), fa.has(e) || (n = {
            rel: "preload",
            as: "style",
            href: n.href,
            crossOrigin: n.crossOrigin,
            integrity: n.integrity,
            media: n.media,
            hrefLang: n.hrefLang,
            referrerPolicy: n.referrerPolicy
          }, fa.set(e, n), u || _b(
            r,
            e,
            n,
            p.state
          ))), t && l === null)
            throw Error(c(528, ""));
          return p;
        }
        if (t && l !== null)
          throw Error(c(529, ""));
        return null;
      case "script":
        return t = n.async, n = n.src, typeof n == "string" && t && typeof t != "function" && typeof t != "symbol" ? (t = Ns(n), n = Qe(
          r
        ).hoistableScripts, l = n.get(t), l || (l = {
          type: "script",
          instance: null,
          count: 0,
          state: null
        }, n.set(t, l)), l) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(c(444, e));
    }
  }
  function ws(e) {
    return 'href="' + In(e) + '"';
  }
  function xi(e) {
    return 'link[rel="stylesheet"][' + e + "]";
  }
  function Eh(e) {
    return A({}, e, {
      "data-precedence": e.precedence,
      precedence: null
    });
  }
  function _b(e, t, n, l) {
    e.querySelector('link[rel="preload"][as="style"][' + t + "]") ? l.loading = 1 : (t = e.createElement("link"), l.preload = t, t.addEventListener("load", function() {
      return l.loading |= 1;
    }), t.addEventListener("error", function() {
      return l.loading |= 2;
    }), Dn(t, "link", n), Xe(t), e.head.appendChild(t));
  }
  function Ns(e) {
    return '[src="' + In(e) + '"]';
  }
  function Si(e) {
    return "script[async]" + e;
  }
  function jh(e, t, n) {
    if (t.count++, t.instance === null)
      switch (t.type) {
        case "style":
          var l = e.querySelector(
            'style[data-href~="' + In(n.href) + '"]'
          );
          if (l)
            return t.instance = l, Xe(l), l;
          var r = A({}, n, {
            "data-href": n.href,
            "data-precedence": n.precedence,
            href: null,
            precedence: null
          });
          return l = (e.ownerDocument || e).createElement(
            "style"
          ), Xe(l), Dn(l, "style", r), Hr(l, n.precedence, e), t.instance = l;
        case "stylesheet":
          r = ws(n.href);
          var u = e.querySelector(
            xi(r)
          );
          if (u)
            return t.state.loading |= 4, t.instance = u, Xe(u), u;
          l = Eh(n), (r = fa.get(r)) && cu(l, r), u = (e.ownerDocument || e).createElement("link"), Xe(u);
          var p = u;
          return p._p = new Promise(function(b, D) {
            p.onload = b, p.onerror = D;
          }), Dn(u, "link", l), t.state.loading |= 4, Hr(u, n.precedence, e), t.instance = u;
        case "script":
          return u = Ns(n.src), (r = e.querySelector(
            Si(u)
          )) ? (t.instance = r, Xe(r), r) : (l = n, (r = fa.get(u)) && (l = A({}, n), uu(l, r)), e = e.ownerDocument || e, r = e.createElement("script"), Xe(r), Dn(r, "link", l), e.head.appendChild(r), t.instance = r);
        case "void":
          return null;
        default:
          throw Error(c(443, t.type));
      }
    else
      t.type === "stylesheet" && (t.state.loading & 4) === 0 && (l = t.instance, t.state.loading |= 4, Hr(l, n.precedence, e));
    return t.instance;
  }
  function Hr(e, t, n) {
    for (var l = n.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), r = l.length ? l[l.length - 1] : null, u = r, p = 0; p < l.length; p++) {
      var b = l[p];
      if (b.dataset.precedence === t) u = b;
      else if (u !== r) break;
    }
    u ? u.parentNode.insertBefore(e, u.nextSibling) : (t = n.nodeType === 9 ? n.head : n, t.insertBefore(e, t.firstChild));
  }
  function cu(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.title == null && (e.title = t.title);
  }
  function uu(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.integrity == null && (e.integrity = t.integrity);
  }
  var qr = null;
  function Th(e, t, n) {
    if (qr === null) {
      var l = /* @__PURE__ */ new Map(), r = qr = /* @__PURE__ */ new Map();
      r.set(n, l);
    } else
      r = qr, l = r.get(n), l || (l = /* @__PURE__ */ new Map(), r.set(n, l));
    if (l.has(e)) return l;
    for (l.set(e, null), n = n.getElementsByTagName(e), r = 0; r < n.length; r++) {
      var u = n[r];
      if (!(u[fe] || u[he] || e === "link" && u.getAttribute("rel") === "stylesheet") && u.namespaceURI !== "http://www.w3.org/2000/svg") {
        var p = u.getAttribute(t) || "";
        p = e + p;
        var b = l.get(p);
        b ? b.push(u) : l.set(p, [u]);
      }
    }
    return l;
  }
  function _h(e, t, n) {
    e = e.ownerDocument || e, e.head.insertBefore(
      n,
      t === "title" ? e.querySelector("head > title") : null
    );
  }
  function Cb(e, t, n) {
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
  function Ch(e) {
    return !(e.type === "stylesheet" && (e.state.loading & 3) === 0);
  }
  function Db(e, t, n, l) {
    if (n.type === "stylesheet" && (typeof l.media != "string" || matchMedia(l.media).matches !== !1) && (n.state.loading & 4) === 0) {
      if (n.instance === null) {
        var r = ws(l.href), u = t.querySelector(
          xi(r)
        );
        if (u) {
          t = u._p, t !== null && typeof t == "object" && typeof t.then == "function" && (e.count++, e = Gr.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = u, Xe(u);
          return;
        }
        u = t.ownerDocument || t, l = Eh(l), (r = fa.get(r)) && cu(l, r), u = u.createElement("link"), Xe(u);
        var p = u;
        p._p = new Promise(function(b, D) {
          p.onload = b, p.onerror = D;
        }), Dn(u, "link", l), n.instance = u;
      }
      e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(n, t), (t = n.state.preload) && (n.state.loading & 3) === 0 && (e.count++, n = Gr.bind(e), t.addEventListener("load", n), t.addEventListener("error", n));
    }
  }
  var du = 0;
  function Rb(e, t) {
    return e.stylesheets && e.count === 0 && Yr(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(n) {
      var l = setTimeout(function() {
        if (e.stylesheets && Yr(e, e.stylesheets), e.unsuspend) {
          var u = e.unsuspend;
          e.unsuspend = null, u();
        }
      }, 6e4 + t);
      0 < e.imgBytes && du === 0 && (du = 62500 * fb());
      var r = setTimeout(
        function() {
          if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && Yr(e, e.stylesheets), e.unsuspend)) {
            var u = e.unsuspend;
            e.unsuspend = null, u();
          }
        },
        (e.imgBytes > du ? 50 : 800) + t
      );
      return e.unsuspend = n, function() {
        e.unsuspend = null, clearTimeout(l), clearTimeout(r);
      };
    } : null;
  }
  function Gr() {
    if (this.count--, this.count === 0 && (this.imgCount === 0 || !this.waitingForImages)) {
      if (this.stylesheets) Yr(this, this.stylesheets);
      else if (this.unsuspend) {
        var e = this.unsuspend;
        this.unsuspend = null, e();
      }
    }
  }
  var Vr = null;
  function Yr(e, t) {
    e.stylesheets = null, e.unsuspend !== null && (e.count++, Vr = /* @__PURE__ */ new Map(), t.forEach(Mb, e), Vr = null, Gr.call(e));
  }
  function Mb(e, t) {
    if (!(t.state.loading & 4)) {
      var n = Vr.get(e);
      if (n) var l = n.get(null);
      else {
        n = /* @__PURE__ */ new Map(), Vr.set(e, n);
        for (var r = e.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), u = 0; u < r.length; u++) {
          var p = r[u];
          (p.nodeName === "LINK" || p.getAttribute("media") !== "not all") && (n.set(p.dataset.precedence, p), l = p);
        }
        l && n.set(null, l);
      }
      r = t.instance, p = r.getAttribute("data-precedence"), u = n.get(p) || l, u === l && n.set(null, r), n.set(p, r), this.count++, l = Gr.bind(this), r.addEventListener("load", l), r.addEventListener("error", l), u ? u.parentNode.insertBefore(r, u.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(r, e.firstChild)), t.state.loading |= 4;
    }
  }
  var wi = {
    $$typeof: R,
    Provider: null,
    Consumer: null,
    _currentValue: X,
    _currentValue2: X,
    _threadCount: 0
  };
  function Ob(e, t, n, l, r, u, p, b, D) {
    this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = sn(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = sn(0), this.hiddenUpdates = sn(null), this.identifierPrefix = l, this.onUncaughtError = r, this.onCaughtError = u, this.onRecoverableError = p, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = D, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function Dh(e, t, n, l, r, u, p, b, D, Q, ue, ge) {
    return e = new Ob(
      e,
      t,
      n,
      p,
      D,
      Q,
      ue,
      ge,
      b
    ), t = 1, u === !0 && (t |= 24), u = Fn(3, null, null, t), e.current = u, u.stateNode = e, t = Yo(), t.refCount++, e.pooledCache = t, t.refCount++, u.memoizedState = {
      element: l,
      isDehydrated: n,
      cache: t
    }, Zo(u), e;
  }
  function Rh(e) {
    return e ? (e = ts, e) : ts;
  }
  function Mh(e, t, n, l, r, u) {
    r = Rh(r), l.context === null ? l.context = r : l.pendingContext = r, l = Ja(t), l.payload = { element: n }, u = u === void 0 ? null : u, u !== null && (l.callback = u), n = Wa(e, l, t), n !== null && ($n(n, e, t), ti(n, e, t));
  }
  function Oh(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var n = e.retryLane;
      e.retryLane = n !== 0 && n < t ? n : t;
    }
  }
  function fu(e, t) {
    Oh(e, t), (e = e.alternate) && Oh(e, t);
  }
  function Lh(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = jl(e, 67108864);
      t !== null && $n(t, e, 67108864), fu(e, 67108864);
    }
  }
  function zh(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = na();
      t = rt(t);
      var n = jl(e, t);
      n !== null && $n(n, e, t), fu(e, t);
    }
  }
  var Kr = !0;
  function Lb(e, t, n, l) {
    var r = L.T;
    L.T = null;
    var u = Y.p;
    try {
      Y.p = 2, pu(e, t, n, l);
    } finally {
      Y.p = u, L.T = r;
    }
  }
  function zb(e, t, n, l) {
    var r = L.T;
    L.T = null;
    var u = Y.p;
    try {
      Y.p = 8, pu(e, t, n, l);
    } finally {
      Y.p = u, L.T = r;
    }
  }
  function pu(e, t, n, l) {
    if (Kr) {
      var r = hu(l);
      if (r === null)
        Wc(
          e,
          t,
          l,
          $r,
          n
        ), Bh(e, l);
      else if (Bb(
        r,
        e,
        t,
        n,
        l
      ))
        l.stopPropagation();
      else if (Bh(e, l), t & 4 && -1 < Ub.indexOf(e)) {
        for (; r !== null; ) {
          var u = Ze(r);
          if (u !== null)
            switch (u.tag) {
              case 3:
                if (u = u.stateNode, u.current.memoizedState.isDehydrated) {
                  var p = Dt(u.pendingLanes);
                  if (p !== 0) {
                    var b = u;
                    for (b.pendingLanes |= 2, b.entangledLanes |= 2; p; ) {
                      var D = 1 << 31 - xt(p);
                      b.entanglements[1] |= D, p &= ~D;
                    }
                    ka(u), (_t & 6) === 0 && (Tr = Ae() + 500, yi(0));
                  }
                }
                break;
              case 31:
              case 13:
                b = jl(u, 2), b !== null && $n(b, u, 2), Cr(), fu(u, 2);
            }
          if (u = hu(l), u === null && Wc(
            e,
            t,
            l,
            $r,
            n
          ), u === r) break;
          r = u;
        }
        r !== null && l.stopPropagation();
      } else
        Wc(
          e,
          t,
          l,
          null,
          n
        );
    }
  }
  function hu(e) {
    return e = Ie(e), mu(e);
  }
  var $r = null;
  function mu(e) {
    if ($r = null, e = At(e), e !== null) {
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
    return $r = e, null;
  }
  function Uh(e) {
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
        switch (K()) {
          case Ce:
            return 2;
          case Ne:
            return 8;
          case Ee:
          case Se:
            return 32;
          case Ge:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var gu = !1, ul = null, dl = null, fl = null, Ni = /* @__PURE__ */ new Map(), Ai = /* @__PURE__ */ new Map(), pl = [], Ub = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function Bh(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        ul = null;
        break;
      case "dragenter":
      case "dragleave":
        dl = null;
        break;
      case "mouseover":
      case "mouseout":
        fl = null;
        break;
      case "pointerover":
      case "pointerout":
        Ni.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        Ai.delete(t.pointerId);
    }
  }
  function Ei(e, t, n, l, r, u) {
    return e === null || e.nativeEvent !== u ? (e = {
      blockedOn: t,
      domEventName: n,
      eventSystemFlags: l,
      nativeEvent: u,
      targetContainers: [r]
    }, t !== null && (t = Ze(t), t !== null && Lh(t)), e) : (e.eventSystemFlags |= l, t = e.targetContainers, r !== null && t.indexOf(r) === -1 && t.push(r), e);
  }
  function Bb(e, t, n, l, r) {
    switch (t) {
      case "focusin":
        return ul = Ei(
          ul,
          e,
          t,
          n,
          l,
          r
        ), !0;
      case "dragenter":
        return dl = Ei(
          dl,
          e,
          t,
          n,
          l,
          r
        ), !0;
      case "mouseover":
        return fl = Ei(
          fl,
          e,
          t,
          n,
          l,
          r
        ), !0;
      case "pointerover":
        var u = r.pointerId;
        return Ni.set(
          u,
          Ei(
            Ni.get(u) || null,
            e,
            t,
            n,
            l,
            r
          )
        ), !0;
      case "gotpointercapture":
        return u = r.pointerId, Ai.set(
          u,
          Ei(
            Ai.get(u) || null,
            e,
            t,
            n,
            l,
            r
          )
        ), !0;
    }
    return !1;
  }
  function Ih(e) {
    var t = At(e.target);
    if (t !== null) {
      var n = f(t);
      if (n !== null) {
        if (t = n.tag, t === 13) {
          if (t = h(n), t !== null) {
            e.blockedOn = t, te(e.priority, function() {
              zh(n);
            });
            return;
          }
        } else if (t === 31) {
          if (t = y(n), t !== null) {
            e.blockedOn = t, te(e.priority, function() {
              zh(n);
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
  function Xr(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length; ) {
      var n = hu(e.nativeEvent);
      if (n === null) {
        n = e.nativeEvent;
        var l = new n.constructor(
          n.type,
          n
        );
        xe = l, n.target.dispatchEvent(l), xe = null;
      } else
        return t = Ze(n), t !== null && Lh(t), e.blockedOn = n, !1;
      t.shift();
    }
    return !0;
  }
  function Hh(e, t, n) {
    Xr(e) && n.delete(t);
  }
  function Ib() {
    gu = !1, ul !== null && Xr(ul) && (ul = null), dl !== null && Xr(dl) && (dl = null), fl !== null && Xr(fl) && (fl = null), Ni.forEach(Hh), Ai.forEach(Hh);
  }
  function Zr(e, t) {
    e.blockedOn === t && (e.blockedOn = null, gu || (gu = !0, a.unstable_scheduleCallback(
      a.unstable_NormalPriority,
      Ib
    )));
  }
  var Qr = null;
  function qh(e) {
    Qr !== e && (Qr = e, a.unstable_scheduleCallback(
      a.unstable_NormalPriority,
      function() {
        Qr === e && (Qr = null);
        for (var t = 0; t < e.length; t += 3) {
          var n = e[t], l = e[t + 1], r = e[t + 2];
          if (typeof l != "function") {
            if (mu(l || n) === null)
              continue;
            break;
          }
          var u = Ze(n);
          u !== null && (e.splice(t, 3), t -= 3, hc(
            u,
            {
              pending: !0,
              data: r,
              method: n.method,
              action: l
            },
            l,
            r
          ));
        }
      }
    ));
  }
  function As(e) {
    function t(D) {
      return Zr(D, e);
    }
    ul !== null && Zr(ul, e), dl !== null && Zr(dl, e), fl !== null && Zr(fl, e), Ni.forEach(t), Ai.forEach(t);
    for (var n = 0; n < pl.length; n++) {
      var l = pl[n];
      l.blockedOn === e && (l.blockedOn = null);
    }
    for (; 0 < pl.length && (n = pl[0], n.blockedOn === null); )
      Ih(n), n.blockedOn === null && pl.shift();
    if (n = (e.ownerDocument || e).$$reactFormReplay, n != null)
      for (l = 0; l < n.length; l += 3) {
        var r = n[l], u = n[l + 1], p = r[ve] || null;
        if (typeof u == "function")
          p || qh(n);
        else if (p) {
          var b = null;
          if (u && u.hasAttribute("formAction")) {
            if (r = u, p = u[ve] || null)
              b = p.formAction;
            else if (mu(r) !== null) continue;
          } else b = p.action;
          typeof b == "function" ? n[l + 1] = b : (n.splice(l, 3), l -= 3), qh(n);
        }
      }
  }
  function Gh() {
    function e(u) {
      u.canIntercept && u.info === "react-transition" && u.intercept({
        handler: function() {
          return new Promise(function(p) {
            return r = p;
          });
        },
        focusReset: "manual",
        scroll: "manual"
      });
    }
    function t() {
      r !== null && (r(), r = null), l || setTimeout(n, 20);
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
      var l = !1, r = null;
      return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(n, 100), function() {
        l = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), r !== null && (r(), r = null);
      };
    }
  }
  function yu(e) {
    this._internalRoot = e;
  }
  Pr.prototype.render = yu.prototype.render = function(e) {
    var t = this._internalRoot;
    if (t === null) throw Error(c(409));
    var n = t.current, l = na();
    Mh(n, l, e, t, null, null);
  }, Pr.prototype.unmount = yu.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      Mh(e.current, 2, null, e, null, null), Cr(), t[De] = null;
    }
  };
  function Pr(e) {
    this._internalRoot = e;
  }
  Pr.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = T();
      e = { blockedOn: null, target: e, priority: t };
      for (var n = 0; n < pl.length && t !== 0 && t < pl[n].priority; n++) ;
      pl.splice(n, 0, e), n === 0 && Ih(e);
    }
  };
  var Vh = i.version;
  if (Vh !== "19.2.9")
    throw Error(
      c(
        527,
        Vh,
        "19.2.9"
      )
    );
  Y.findDOMNode = function(e) {
    var t = e._reactInternals;
    if (t === void 0)
      throw typeof e.render == "function" ? Error(c(188)) : (e = Object.keys(e).join(","), Error(c(268, e)));
    return e = g(t), e = e !== null ? w(e) : null, e = e === null ? null : e.stateNode, e;
  };
  var Hb = {
    bundleType: 0,
    version: "19.2.9",
    rendererPackageName: "react-dom",
    currentDispatcherRef: L,
    reconcilerVersion: "19.2.9"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var Fr = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Fr.isDisabled && Fr.supportsFiber)
      try {
        ze = Fr.inject(
          Hb
        ), Ke = Fr;
      } catch {
      }
  }
  return Ti.createRoot = function(e, t) {
    if (!d(e)) throw Error(c(299));
    var n = !1, l = "", r = Pf, u = Ff, p = Jf;
    return t != null && (t.unstable_strictMode === !0 && (n = !0), t.identifierPrefix !== void 0 && (l = t.identifierPrefix), t.onUncaughtError !== void 0 && (r = t.onUncaughtError), t.onCaughtError !== void 0 && (u = t.onCaughtError), t.onRecoverableError !== void 0 && (p = t.onRecoverableError)), t = Dh(
      e,
      1,
      !1,
      null,
      null,
      n,
      l,
      null,
      r,
      u,
      p,
      Gh
    ), e[De] = t.current, Jc(e), new yu(t);
  }, Ti.hydrateRoot = function(e, t, n) {
    if (!d(e)) throw Error(c(299));
    var l = !1, r = "", u = Pf, p = Ff, b = Jf, D = null;
    return n != null && (n.unstable_strictMode === !0 && (l = !0), n.identifierPrefix !== void 0 && (r = n.identifierPrefix), n.onUncaughtError !== void 0 && (u = n.onUncaughtError), n.onCaughtError !== void 0 && (p = n.onCaughtError), n.onRecoverableError !== void 0 && (b = n.onRecoverableError), n.formState !== void 0 && (D = n.formState)), t = Dh(
      e,
      1,
      !0,
      t,
      n ?? null,
      l,
      r,
      D,
      u,
      p,
      b,
      Gh
    ), t.context = Rh(null), n = t.current, l = na(), l = rt(l), r = Ja(l), r.callback = null, Wa(n, r, l), n = l, t.current.lanes = n, Ft(t, n), ka(t), e[De] = t.current, Jc(e), new Pr(t);
  }, Ti.version = "19.2.9", Ti;
}
var Wh;
function Pb() {
  if (Wh) return vu.exports;
  Wh = 1;
  function a() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (i) {
        console.error(i);
      }
  }
  return a(), vu.exports = Qb(), vu.exports;
}
var Fb = Pb(), _ = ld();
class pa extends Error {
  status;
  code;
  plugin;
  constructor(i, o, c, d) {
    super(c), this.name = "ApiError", this.status = i, this.code = o, this.plugin = d;
  }
}
const Jb = /* @__PURE__ */ new Set([
  "TOKEN_EXPIRED",
  "BRIDGE_SESSION_EXPIRED",
  "RPC_DENIED",
  "RPC_OWNER",
  "PAIRING_EXPIRED"
]);
function sd(a) {
  const i = a;
  if (!i || typeof i != "object") return !1;
  const o = typeof i.code == "string" ? i.code : "";
  return Jb.has(o) ? !0 : i.status !== 401 && i.status !== 403 ? !1 : !o || o.startsWith("HTTP_") || o === "RPC_DENIED" || o === "RPC_OWNER";
}
const ag = "增强核心本地通信凭据已刷新或正在重新连接；你的官方 Kimi 账号登录未受影响。稍后重试即可。";
function Wb(a) {
  const i = a.attached ?? (() => !0);
  let o = !1, c = !1, d = !1;
  async function f() {
    if (d || c) return;
    d = !0;
    let y;
    try {
      y = await a.watch();
    } catch (m) {
      if (!i() || c) return;
      a.onNote(a.describeError(m));
      try {
        const g = await a.read();
        i() && !c && g !== void 0 && a.onView(g);
      } catch {
        i() && !c && (a.onNote(null), a.onError(a.describeError(m)));
      }
      return;
    }
    if (!i() || c) {
      y !== void 0 && y.watching !== !1 && (o = !0, await h());
      return;
    }
    if (y?.view !== void 0 && a.onView(y.view), y?.watching === !1) {
      a.onNote(y.watchError || "实时同步暂未连接");
      return;
    }
    o = !0, a.onNote(null);
  }
  async function h() {
    if (o) {
      o = !1;
      try {
        await a.unwatch();
      } catch {
      }
    }
  }
  return {
    start: f,
    held: () => o,
    async dispose() {
      c = !0, await h();
    }
  };
}
function ev(a) {
  return a?.source === "hot-update" || a?.source === "external";
}
function tv(a) {
  const i = ev(a), o = a.activeDigest ? a.activeDigest.slice(0, 12) : "", c = i ? `热更包 v${a.activeVersion || "未知"}${o ? ` · ${o}` : ""}` : `核心内嵌版${o ? ` · ${o}` : ""}`;
  return {
    isHotUpdate: i,
    digestPrefix: o,
    label: c,
    showResetButton: i,
    resetButtonLabel: "重置回内嵌版"
  };
}
const nv = "/enhance/v1", av = 2e4;
let Vl = null, zi = null, Os = [], Cs = "unpaired", Ds = null;
const Yu = /* @__PURE__ */ new Set();
let lg = { status: "unpaired", permissions: [], expiresAt: null, message: null };
function Mi() {
  lg = {
    status: Cs,
    permissions: [...Os],
    expiresAt: zi,
    message: Ds
  };
  for (const a of Yu) a();
}
function lv(a) {
  return Yu.add(a), () => Yu.delete(a);
}
function sv() {
  return lg;
}
function iv(a) {
  return Os.includes(a);
}
function sg(a = null) {
  Oi = null, Vl = null, Os = [], zi = null, Cs = "unpaired", Ds = a, Mi();
}
function rv() {
  if (typeof window > "u") return null;
  const a = window.location.hash;
  if (!a.startsWith("#pair=")) return null;
  const i = a.slice(6), o = window.location.pathname + window.location.search;
  window.history.replaceState(null, "", o);
  try {
    const c = decodeURIComponent(i).trim();
    return c.length > 0 ? c : null;
  } catch {
    return null;
  }
}
async function ov(a) {
  const i = a.trim();
  if (!i) throw new pa(400, "PAIRING_EMPTY", "请输入配对凭据");
  Cs = "pairing", Ds = null, Mi();
  try {
    const o = await Ht("/pair", {
      method: "POST",
      body: { pairingToken: i },
      anonymous: !0
    });
    if (!o.sessionToken) throw new pa(500, "PAIRING_INVALID", "核心返回了空会话凭据");
    return Vl = o.sessionToken, Os = Array.isArray(o.permissions) ? o.permissions : [], zi = o.expiresAt ?? null, Cs = "paired", Ds = null, Mi(), o;
  } catch (o) {
    throw Vl = null, Os = [], zi = null, Cs = "unpaired", Ds = o instanceof Error ? o.message : "配对失败", Mi(), o;
  }
}
function cv(a) {
  if (!a) return "";
  const i = new URLSearchParams();
  for (const [c, d] of Object.entries(a))
    d == null || d === "" || i.set(c, String(d));
  const o = i.toString();
  return o ? `?${o}` : "";
}
function em(a) {
  return a instanceof DOMException && a.name === "AbortError" ? "请求超时。请确认本地核心仍在运行，然后重试。" : "无法连接本地核心服务。请确认增强程序已启动，并保持同一地址访问。";
}
async function uv(a) {
  let i = `HTTP_${a.status}`, o = a.statusText || "请求失败", c;
  try {
    const d = await a.json();
    if (d?.error?.code && (i = d.error.code), d?.error?.message && (o = d.error.message), d?.plugin && typeof d.plugin == "object" && (c = d.plugin), d?.error === null || d?.error === void 0) {
      const f = d;
      typeof f.code == "string" && (i = f.code), typeof f.message == "string" && (o = f.message);
    }
  } catch {
  }
  return new pa(a.status, i, o, c);
}
let Oi = null;
function tm(a, i = []) {
  Vl = null, Oi = a, zi = null, Ds = null, Os = i, Cs = a ? "paired" : "unpaired", Mi();
}
async function js(a, i = {}) {
  return Ht(a, i);
}
async function Ht(a, i = {}) {
  const { method: o = "GET", body: c, query: d, headers: f, anonymous: h = !1, signal: y } = i;
  if (!h && !Vl && !Oi)
    throw new pa(401, "AUTH_REQUIRED", "尚未连接本地核心，请先完成配对");
  const m = new AbortController(), g = setTimeout(() => m.abort(), av), w = () => m.abort();
  y?.addEventListener("abort", w, { once: !0 });
  try {
    const A = { Accept: "application/json", ...f };
    (c !== void 0 || o !== "GET") && (A["Content-Type"] = "application/json"), !h && Vl && (A.Authorization = `Bearer ${Vl}`);
    let k;
    try {
      k = await (Oi ?? fetch)(`${nv}${a}${cv(d)}`, {
        method: o,
        headers: A,
        body: c === void 0 ? void 0 : JSON.stringify(c),
        signal: m.signal,
        credentials: "omit",
        cache: "no-store",
        referrerPolicy: "no-referrer"
      });
    } catch (E) {
      const q = E;
      if (q && typeof q == "object" && typeof q.code == "string" && q.code) {
        const W = typeof q.status == "number" ? q.status : 0, v = typeof q.message == "string" && q.message ? q.message : em(E);
        throw new pa(W, q.code, v);
      }
      throw new pa(0, "NETWORK", em(E));
    }
    if (!k.ok) {
      const E = await uv(k);
      throw E.status === 401 && !h && Oi === null && sg("会话已过期或未获授权，请重新配对。凭证只保存在当前页面内存中。"), E;
    }
    if (k.status === 204) return;
    const S = await k.text();
    if (!S) return;
    try {
      return JSON.parse(S);
    } catch {
      throw new pa(502, "INVALID_RESPONSE", "核心返回了无法解析的响应。请检查版本是否匹配。");
    }
  } finally {
    clearTimeout(g), y?.removeEventListener("abort", w);
  }
}
function ig(a) {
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
function nm(a, i, o, c) {
  return Ht("/plugins/install", { method: "POST", body: { root: a, packageDigest: i, capabilities: o, confirmPrivileged: c } });
}
function am(a, i) {
  return Ht(`/plugins/${encodeURIComponent(a)}/install-official`, {
    method: "POST",
    body: i ?? {}
  });
}
async function yo(a, i = {}) {
  return (await Ht(`/desktop/actions/${encodeURIComponent(a)}`, {
    method: "POST",
    body: i
  })).value;
}
function lm() {
  return yo("hostui.status");
}
function sm() {
  return yo("hostui.check");
}
function im() {
  return yo("hostui.apply");
}
function rm() {
  return yo("hostui.reset");
}
const om = {
  list: async () => ig(await Ht("/plugins/dev-watch")),
  start: (a, i) => Ht(`/plugins/${encodeURIComponent(a)}/dev-watch`, {
    method: "POST",
    body: { sourceDir: i }
  }),
  stop: (a) => Ht(`/plugins/${encodeURIComponent(a)}/dev-watch`, {
    method: "DELETE"
  })
}, gt = {
  pair: ov,
  installPlugin: nm,
  installOfficialPlugin: am,
  hostUIStatus: lm,
  checkHostUI: sm,
  applyHostUI: im,
  resetHostUI: rm,
  hostUI: {
    status: lm,
    check: sm,
    apply: im,
    reset: rm
  },
  devWatch: om,
  pluginLegal: (a) => Ht(`/plugins/${encodeURIComponent(a)}/legal`),
  auth: {
    snapshot: sv,
    subscribe: lv,
    clear: sg,
    hasPermission: iv
  },
  health: () => Ht("/health"),
  settings: {
    get: () => Ht("/settings"),
    put: (a) => Ht("/settings", { method: "PUT", body: a })
  },
  plugins: {
    list: () => Ht("/plugins"),
    get: (a) => Ht(`/plugins/${encodeURIComponent(a)}`),
    enable: (a) => Ht(`/plugins/${encodeURIComponent(a)}/enable`, { method: "POST", body: {} }),
    disable: (a) => Ht(`/plugins/${encodeURIComponent(a)}/disable`, { method: "POST", body: {} }),
    uninstall: (a, i) => Ht(`/plugins/${encodeURIComponent(a)}/uninstall`, {
      method: "POST",
      body: i?.deleteData ? { deleteData: !0 } : {}
    }),
    preview: (a) => Ht("/plugins/preview", { method: "POST", body: { root: a } }),
    install: nm,
    restore: (a) => Ht(`/plugins/${encodeURIComponent(a)}/restore`, { method: "POST", body: {} }),
    forceEnable: (a) => Ht(`/plugins/${encodeURIComponent(a)}/force-enable`, { method: "POST", body: {} }),
    updates: () => Ht("/plugins/updates"),
    checkUpdates: () => Ht("/plugins/updates/check", { method: "POST", body: {} }),
    update: (a, i) => Ht(`/plugins/${encodeURIComponent(a)}/update`, { method: "POST", body: i ?? {} }),
    installOfficial: am,
    devWatch: om,
    activity: async (a, i = 0) => ig(await Ht(`/plugins/${encodeURIComponent(a)}/activity`, { query: { before: i, limit: 50 } })),
    /** The standalone KCT handover. It is a core route because the adapter plugin
     * is disabled at the moment the page needs it. */
    kctMigration: () => Ht("/kct/migration"),
    confirmKctMigration: () => Ht("/kct/migration/confirm", { method: "POST", body: {} }),
    /** The standalone Monitor handover, routed through the core while the plugin is blocked. */
    monitorMigration: () => Ht("/plugins/monitor/migration"),
    confirmMonitorMigration: () => Ht("/plugins/monitor/migration/confirm", { method: "POST", body: {} })
  }
};
function cm(a) {
  return a === "light" || a === "dark" ? a : "system";
}
function dv(a) {
  const i = a?.trim();
  return i ? i.endsWith("/") ? i.slice(0, -1) : i : null;
}
function fv(a, i) {
  const o = dv(i);
  return o ? a.replace(/url\((['"]?)\/(?!\/)/g, (c, d) => `url(${d}${o}/`) : a;
}
function Ku(a) {
  const i = a ?? {};
  return { planner: i.planner === !0, multiSession: i.multiSession === !0 };
}
async function um(a) {
  return Ku(await a.request("features.get"));
}
async function pv(a, i) {
  const o = Ku(i);
  return Ku(await a.request("features.set", { planner: o.planner, multiSession: o.multiSession }));
}
function hv(a, i) {
  if (!i || a[0] === i) return a;
  const o = a[0];
  return [i, ...a.slice(1).map((c) => c === i ? o : c).filter((c) => !!c)];
}
const mv = { host: null }, gv = _.createContext(mv);
function yv(a) {
  return new Promise((i) => setTimeout(i, a));
}
function bv(a, i = 1500) {
  const o = /* @__PURE__ */ new Map();
  let c = -1, d = !1, f = !1, h = !1, y = 0, m = null, g;
  function w() {
    y += 1, f = !1, m = null, g?.abort(), g = void 0, k?.();
  }
  let A = !1, k = null, S = null, E = 0;
  const q = 1e4;
  function W(x) {
    const B = x instanceof Error ? x.message : String(x);
    for (const M of [...o.get("native:error") ?? []])
      try {
        M(B);
      } catch {
      }
  }
  function v() {
    return [...o.keys()].filter((x) => x !== "native:error" && (o.get(x)?.size ?? 0) > 0);
  }
  async function j(x) {
    f = !0;
    try {
      for (; !A && x === y; ) {
        const B = v();
        if (!B.length) break;
        m = new Set(B);
        const M = !d && c < 0, G = Date.now();
        try {
          g = new AbortController();
          const F = await a.request("events.poll", {
            after: c,
            scopes: B,
            waitMs: M ? 0 : 8e3
          }, { signal: g.signal });
          if (A || x !== y) return;
          E = 0, d = !0, c = F.next, F.reset && F.events.length && (c = F.events[F.events.length - 1].sequence);
          for (const de of F.events)
            for (const re of [...o.get(de.scope) ?? []])
              try {
                re(de.value);
              } catch {
              }
          !M && !F.events.length && Date.now() - G < 50 && await yv(50);
        } catch (F) {
          if (A || x !== y) return;
          W(F);
          const de = Math.min(q, i * 2 ** Math.min(E, 4));
          E += 1, await new Promise((re) => {
            const U = () => {
              S !== null && (clearTimeout(S), S = null), k === U && (k = null), re();
            };
            k = U, S = setTimeout(U, de);
          });
        }
      }
    } finally {
      x === y && (f = !1, m = null);
    }
  }
  function R() {
    h || A || (h = !0, queueMicrotask(() => {
      if (h = !1, A) return;
      const x = v();
      if (x.length) {
        if (!f) {
          j(++y);
          return;
        }
        m && x.some((B) => !m.has(B)) && (w(), j(++y));
      }
    }));
  }
  return {
    subscribe(x, B) {
      let M = o.get(x);
      return M || (M = /* @__PURE__ */ new Set(), o.set(x, M)), M.add(B), x !== "native:error" && R(), () => {
        const G = o.get(x);
        G?.delete(B), G?.size === 0 && o.delete(x), f && !v().length && w();
      };
    },
    close() {
      A || (A = !0, w(), o.clear());
    }
  };
}
function P0(a, i, o) {
  const c = o ?? bv(a);
  let d = !1;
  return {
    onActiveSession: i.onActiveSession,
    onAddSession: i.onAddSession,
    localFilePath: i.localFilePath,
    request: a.request,
    subscribe: (h, y) => c.subscribe(h, y),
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
      d || (d = !0, o || c.close(), i.close());
    }
  };
}
function Nu(a) {
  let i = "";
  for (let o = 0; o < a.length; o += 32768)
    i += String.fromCharCode(...a.subarray(o, o + 32768));
  return btoa(i);
}
function vv(a) {
  return a.request("accounts.resetVault", { confirm: !0 });
}
function kv(a) {
  return async (i, o) => {
    let c = "";
    if (typeof o.body == "string") c = Nu(new TextEncoder().encode(o.body));
    else if (o.body instanceof ArrayBuffer) c = Nu(new Uint8Array(o.body));
    else if (ArrayBuffer.isView(o.body)) c = Nu(new Uint8Array(o.body.buffer, o.body.byteOffset, o.body.byteLength));
    else if (o.body) throw new Error("当前宿主桥只支持文本或二进制请求体");
    const d = {};
    new Headers(o.headers).forEach((w, A) => {
      d[A] = w;
    });
    const f = o.signal;
    let h = null, y;
    try {
      y = await new Promise((w, A) => {
        if (f?.aborted) {
          A(new DOMException("请求已取消", "AbortError"));
          return;
        }
        a.request("core.fetch", { path: i, method: o.method ?? "GET", headers: d, bodyBase64: c }).then(w, A), f && (h = () => A(new DOMException("请求已取消", "AbortError")), f.addEventListener("abort", h, { once: !0 }));
      });
    } finally {
      h && f && f.removeEventListener("abort", h);
    }
    const m = y.bodyBase64 ? Uint8Array.from(atob(y.bodyBase64), (w) => w.charCodeAt(0)) : new Uint8Array(), g = y.status === 204 || y.status === 205 || y.status === 304;
    return new Response(g || m.length === 0 ? null : m, { status: y.status, headers: y.headers });
  };
}
const rg = _.createContext(null);
function xv({ children: a }) {
  const [i, o] = _.useState("booting"), [c, d] = _.useState(gt.auth.snapshot()), [f, h] = _.useState(null), [y, m] = _.useState(null), [g, w] = _.useState(null), [A, k] = _.useState(0), S = _.useRef(!1);
  _.useEffect(() => gt.auth.subscribe(() => {
    const j = gt.auth.snapshot();
    d(j), j.status === "paired" ? o("paired") : j.status === "pairing" ? o("pairing") : o("unpaired");
  }), []);
  const E = _.useCallback(async (v) => {
    w(null);
    try {
      return await gt.pair(v), o("paired"), !0;
    } catch (j) {
      return w(j instanceof pa ? j.message : "配对失败，请检查凭据"), o("unpaired"), !1;
    }
  }, []);
  _.useEffect(() => {
    if (S.current) return;
    S.current = !0;
    const v = rv();
    if (v) {
      E(v).then((j) => {
        j || o("unpaired");
      });
      return;
    }
    o(gt.auth.snapshot().status === "paired" ? "paired" : "unpaired");
  }, [E]), _.useEffect(() => {
    if (i !== "paired") {
      h(null), m(null);
      return;
    }
    let v = !1;
    return m(null), gt.health().then((j) => {
      v || h(j);
    }).catch((j) => {
      v || (h(null), m(j instanceof Error ? j.message : "无法读取核心状态"));
    }), () => {
      v = !0;
    };
  }, [i, A]);
  const q = _.useCallback(() => {
    gt.auth.clear("已断开本地核心。配对凭据只保存在内存中，刷新页面同样需要重新配对。"), h(null), o("unpaired");
  }, []), W = _.useMemo(
    () => ({
      phase: i,
      snapshot: c,
      health: f,
      healthError: y,
      pairingError: g,
      pairWithToken: E,
      disconnect: q,
      refreshHealth: () => k((v) => v + 1)
    }),
    [i, c, f, y, g, E, q]
  );
  return /* @__PURE__ */ s.jsx(rg.Provider, { value: W, children: a });
}
function Sv() {
  const a = _.useContext(rg);
  if (!a) throw new Error("useAuth 必须在 AuthProvider 内使用");
  return a;
}
const wv = {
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
function Pe({
  name: a,
  size: i = 18,
  className: o,
  strokeWidth: c = 1.6
}) {
  return /* @__PURE__ */ s.jsx(
    "svg",
    {
      width: i,
      height: i,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: c,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      className: o,
      "aria-hidden": "true",
      focusable: "false",
      children: wv[a]
    }
  );
}
function Yl(a, i, o = {}) {
  const c = o.enabled !== !1, d = _.useRef(i);
  d.current = i;
  const f = _.useRef(c);
  f.current = c;
  const h = _.useRef(!0), y = _.useRef(0), m = _.useRef([]), [g, w] = _.useState(null), [A, k] = _.useState(null), [S, E] = _.useState(c), [q, W] = _.useState(0), [v, j] = _.useState(a), R = _.useCallback((M) => {
    const G = m.current;
    if (G.length === 0) return;
    if (M === void 0) {
      m.current = [];
      for (const re of G) re.resolve();
      return;
    }
    const F = [], de = [];
    for (const re of G)
      re.target <= M ? de.push(re.resolve) : F.push(re);
    m.current = F;
    for (const re of de) re();
  }, []);
  _.useEffect(() => (h.current = !0, () => {
    h.current = !1, R();
  }), [R]), _.useEffect(() => {
    if (!c) {
      E(!1), R();
      return;
    }
    let M = !1;
    const G = y.current;
    return E(!0), k(null), j(a), d.current().then((F) => {
      M || w(F);
    }).catch((F) => {
      M || k(F instanceof Error ? F : new Error(String(F)));
    }).finally(() => {
      M || (E(!1), R(G));
    }), () => {
      M = !0;
    };
  }, [a, c, q, R]);
  const x = v !== a, B = _.useCallback(() => {
    if (!h.current || !f.current)
      return Promise.resolve();
    const M = ++y.current;
    return new Promise((G) => {
      m.current.push({ target: M, resolve: G }), W((F) => F + 1);
    });
  }, []);
  return {
    data: g,
    error: A,
    loading: S || x,
    reload: B,
    revision: q
  };
}
function xl() {
  const [a, i] = _.useState(!1), [o, c] = _.useState(null), [d, f] = _.useState(null), h = _.useRef(!0);
  _.useEffect(() => (h.current = !0, () => {
    h.current = !1;
  }), []);
  async function y(m) {
    i(!0), c(null);
    try {
      const g = await m();
      return h.current && f(g), g;
    } catch (g) {
      return h.current && c(g instanceof Error ? g : new Error(String(g))), null;
    } finally {
      h.current && i(!1);
    }
  }
  return {
    busy: a,
    error: o,
    result: d,
    run: y,
    reset: () => {
      c(null), f(null);
    },
    clearError: () => c(null)
  };
}
function an(a) {
  return sd(a) ? ag : a instanceof pa || a instanceof Error ? a.message : "操作未完成，请重试。";
}
function Kl(a) {
  if (sd(a))
    return "这是本地增强核心与界面之间的通信凭据，不是官方 Kimi 账号凭据。等待几秒后重试；持续出现时在「状态与诊断」确认增强核心仍在运行。";
  if (!(a instanceof pa)) return null;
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
function Ya({
  title: a,
  aside: i,
  children: o,
  className: c = "",
  id: d,
  as: f = "section"
}) {
  return /* @__PURE__ */ s.jsxs(f, { className: `panel ${c}`.trim(), id: d, children: [
    a || i ? /* @__PURE__ */ s.jsxs("div", { className: "panel-head", children: [
      a ? /* @__PURE__ */ s.jsx("h2", { className: "panel-title", children: a }) : /* @__PURE__ */ s.jsx("span", {}),
      i ? /* @__PURE__ */ s.jsx("div", { className: "panel-aside", children: i }) : null
    ] }) : null,
    /* @__PURE__ */ s.jsx("div", { className: "panel-body", children: o })
  ] });
}
function id({
  children: a,
  tone: i = "neutral",
  title: o
}) {
  return /* @__PURE__ */ s.jsx("span", { className: `badge badge-${i}`, title: o, children: a });
}
function dm({
  state: a,
  tone: i,
  label: o
}) {
  const c = i === "warn" ? "diamond" : "dot";
  return /* @__PURE__ */ s.jsxs("span", { className: `state state-${i}`, "data-state": a, children: [
    /* @__PURE__ */ s.jsx("span", { className: `state-mark state-mark-${c}`, "aria-hidden": "true" }),
    o
  ] });
}
function et({
  children: a,
  onClick: i,
  icon: o,
  variant: c = "secondary",
  disabled: d,
  busy: f,
  type: h = "button",
  title: y,
  full: m
}) {
  return /* @__PURE__ */ s.jsxs(
    "button",
    {
      type: h,
      className: `btn btn-${c} ${m ? "btn-full" : ""}`,
      onClick: i,
      disabled: d || f,
      title: y,
      "aria-busy": f || void 0,
      children: [
        f ? /* @__PURE__ */ s.jsx(bl, { size: 15 }) : o ? /* @__PURE__ */ s.jsx(Pe, { name: o, size: 16 }) : null,
        a
      ]
    }
  );
}
function bl({ size: a = 16 }) {
  return /* @__PURE__ */ s.jsx("span", { className: "spinner", style: { width: a, height: a }, "aria-hidden": "true" });
}
function Nv({
  title: a,
  children: i,
  action: o,
  icon: c = "info",
  compact: d
}) {
  return /* @__PURE__ */ s.jsxs("div", { className: `empty ${d ? "empty-compact" : ""}`, children: [
    /* @__PURE__ */ s.jsx("span", { className: "empty-icon", children: /* @__PURE__ */ s.jsx(Pe, { name: c, size: 20 }) }),
    /* @__PURE__ */ s.jsxs("div", { children: [
      /* @__PURE__ */ s.jsx("p", { className: "empty-title", children: a }),
      i ? /* @__PURE__ */ s.jsx("div", { className: "empty-body", children: i }) : null
    ] }),
    o ? /* @__PURE__ */ s.jsx("div", { className: "empty-action", children: o }) : null
  ] });
}
function Kt({
  title: a = "操作未完成",
  message: i,
  recovery: o,
  onDismiss: c
}) {
  return /* @__PURE__ */ s.jsxs("div", { className: "notice notice-error", role: "alert", children: [
    /* @__PURE__ */ s.jsx(Pe, { name: "alert", size: 18 }),
    /* @__PURE__ */ s.jsxs("div", { className: "notice-copy", children: [
      /* @__PURE__ */ s.jsx("strong", { children: a }),
      /* @__PURE__ */ s.jsx("p", { children: i }),
      o ? /* @__PURE__ */ s.jsx("p", { className: "notice-recovery", children: o }) : null
    ] }),
    c ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "icon-btn", onClick: c, "aria-label": "关闭提示", children: /* @__PURE__ */ s.jsx(Pe, { name: "close", size: 16 }) }) : null
  ] });
}
function Rn({ children: a, tone: i = "info" }) {
  return /* @__PURE__ */ s.jsxs("div", { className: `notice notice-${i}`, children: [
    /* @__PURE__ */ s.jsx(Pe, { name: i === "warn" ? "alert" : "info", size: 17 }),
    /* @__PURE__ */ s.jsx("div", { className: "notice-copy", children: a })
  ] });
}
function Ii({ rows: a = 3, cols: i = 4 }) {
  return /* @__PURE__ */ s.jsx("div", { className: "skeleton", "aria-hidden": "true", children: Array.from({ length: a }, (o, c) => /* @__PURE__ */ s.jsx("div", { className: "skeleton-row", children: Array.from({ length: i }, (d, f) => /* @__PURE__ */ s.jsx("span", { className: f === 0 ? "skeleton-cell wide" : "skeleton-cell" }, f)) }, c)) });
}
function rd({
  label: a,
  hint: i,
  children: o,
  htmlFor: c,
  required: d
}) {
  return /* @__PURE__ */ s.jsxs("div", { className: "field", children: [
    /* @__PURE__ */ s.jsxs("label", { className: "field-label", htmlFor: c, children: [
      a,
      d ? /* @__PURE__ */ s.jsx("span", { className: "req", "aria-hidden": "true", children: " *" }) : null
    ] }),
    o,
    i ? /* @__PURE__ */ s.jsx("p", { className: "field-hint", children: i }) : null
  ] });
}
function $l({
  checked: a,
  onChange: i,
  label: o,
  disabled: c,
  hint: d,
  hideLabel: f
}) {
  return /* @__PURE__ */ s.jsxs("label", { className: `toggle ${c ? "is-disabled" : ""}`, children: [
    /* @__PURE__ */ s.jsx(
      "input",
      {
        type: "checkbox",
        role: "switch",
        "aria-label": o,
        checked: a,
        disabled: c,
        onChange: (h) => i(h.target.checked)
      }
    ),
    /* @__PURE__ */ s.jsx("span", { className: "toggle-track", "aria-hidden": "true", children: /* @__PURE__ */ s.jsx("span", { className: "toggle-knob" }) }),
    f ? null : /* @__PURE__ */ s.jsxs("span", { className: "toggle-copy", children: [
      /* @__PURE__ */ s.jsx("span", { className: "toggle-label", children: o }),
      d ? /* @__PURE__ */ s.jsx("span", { className: "toggle-hint", children: d }) : null
    ] })
  ] });
}
const Av = {
  attached: "已接入 Kimi Code，独立插件界面可用。",
  compatibility: "当前以兼容模式接入。重新打开 Kimi Code 可恢复独立插件界面。",
  failed: "运行中接入失败。请等当前回合结束，再重新打开 Kimi Code。",
  unattached: "Kimi Code 已打开，增强尚未接入。",
  reopening: "正在重新打开 Kimi Code…"
};
async function og(a) {
  return a ? a.request("attach.reopen") : (await js("/desktop/actions/attach.reopen", { method: "POST", body: {} })).value;
}
function Ev({ status: a, host: i, refresh: o }) {
  const c = xl(), d = a.host.attachState ?? "unattached", f = d === "reopening";
  _.useEffect(() => {
    if (!f) return;
    const y = window.setInterval(o, 1800);
    return () => window.clearInterval(y);
  }, [f, o]);
  const h = Av[d] ?? (a.host.running ? `当前接入状态：${d}。若界面未生效，可重新打开 Kimi Code 后再试。` : "请打开 Kimi Code。");
  return /* @__PURE__ */ s.jsxs("div", { "data-ekd-windows-attach-state": d, children: [
    /* @__PURE__ */ s.jsx("p", { role: "status", children: a.host.running || f ? h : "请打开 Kimi Code。" }),
    /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
      a.host.canReopen && d !== "attached" ? /* @__PURE__ */ s.jsx(
        et,
        {
          busy: c.busy || f,
          onClick: () => {
            c.run(async () => {
              const y = await og(i);
              return o(), y;
            });
          },
          children: "立即重新打开"
        }
      ) : null,
      /* @__PURE__ */ s.jsx(et, { variant: "quiet", onClick: o, children: "刷新接入状态" })
    ] }),
    c.error ? /* @__PURE__ */ s.jsx("p", { role: "alert", children: an(c.error) }) : null,
    d === "failed" && a.last?.error ? /* @__PURE__ */ s.jsxs("details", { children: [
      /* @__PURE__ */ s.jsx("summary", { children: "诊断详情" }),
      /* @__PURE__ */ s.jsx("p", { children: a.last.error })
    ] }) : null
  ] });
}
function bn(a) {
  return sd(a) ? ag : a instanceof Error && a.message ? a.message : typeof a == "string" && a ? a : "操作没有完成，请稍后重试。";
}
function cg(a) {
  if (!a) return "";
  const i = new Date(a);
  return Number.isNaN(i.getTime()) ? a : i.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}
function jv(a) {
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
const Tv = /* @__PURE__ */ new Set(["http:", "https:", "mailto:"]);
function _v(a) {
  if (!a) return null;
  const i = a.trim();
  if (!i || i.startsWith("//")) return null;
  const o = /^([a-z][a-z0-9+.-]*):/i.exec(i);
  if (!o?.[1]) return null;
  const c = `${o[1].toLowerCase()}:`;
  return Tv.has(c) ? i : null;
}
const fm = /[\\`\[!*_~<&]|https?:\/\/|www\.|(?<![\w.+-])[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, Cv = /^(\*{1,3}|_{1,3}|~~?)(?=\S)/, pm = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
function Au(a, i, o) {
  const c = _v(i);
  return c ? /* @__PURE__ */ s.jsx("a", { href: c, target: "_blank", rel: "noopener noreferrer", children: o }, a) : /* @__PURE__ */ s.jsx("span", { className: "wb-link-blocked", title: i ? `已拦截不安全的链接协议：${i}` : void 0, children: o }, a);
}
function hm(a, i, o, c) {
  let d = 1;
  for (let f = i; f < a.length; f++)
    if (a[f] === "\\") f++;
    else if (a[f] === o) d++;
    else if (a[f] === c && --d === 0) return f;
  return -1;
}
function yl(a, i = 0, o = !0) {
  if (i >= 16) return a;
  const c = [];
  let d = 0, f = 0;
  const h = new RegExp(fm.source, fm.flags);
  for (; d < a.length; ) {
    h.lastIndex = d;
    const y = h.exec(a);
    if (!y) break;
    const m = y.index, g = y[0];
    let w = m + g.length, A;
    if (g === "\\" && /[!"#$%&'()*+,\-./:;<=>?@[\]\\^_`{|}~\n]/.test(a[w] ?? ""))
      A = a[w] === `
` ? /* @__PURE__ */ s.jsx("br", {}, m) : a[w], w++;
    else if (g === "`") {
      const k = /^`+/.exec(a.slice(m))[0], S = new RegExp(`(?<!\`)${k}(?!\`)`, "g");
      S.lastIndex = m + k.length;
      const E = S.exec(a);
      if (w = m + k.length, E) {
        let q = a.slice(w, E.index).replace(/\n/g, " ");
        q.startsWith(" ") && q.endsWith(" ") && /\S/.test(q) && (q = q.slice(1, -1)), A = /* @__PURE__ */ s.jsx("code", { children: q }, m), w = E.index + k.length;
      }
    } else if (g === "[" || g === "!" && a[w] === "[") {
      const k = g === "!", S = w + Number(k), E = hm(a, S, "[", "]");
      if ((o || k) && E >= 0 && a[E + 1] === "(") {
        const q = E + 2, W = hm(a, q, "(", ")");
        if (W >= 0) {
          const v = a.slice(S, E), j = a.slice(q, W).trim(), R = /^(?:<([^<>]*)>|(\S*?))(?:\s+["'][\s\S]*["'])?$/.exec(j);
          R && (A = k ? /* @__PURE__ */ s.jsx("span", { children: v || "图片" }, m) : Au(m, R[1] ?? R[2], yl(v, i + 1, !1)), w = W + 1);
        }
      }
    } else if (g === "*" || g === "_" || g === "~") {
      const k = Cv.exec(a.slice(m))?.[0];
      if (k && !(g === "_" && /\w/.test(a[m - 1] ?? ""))) {
        const S = new RegExp(`(?<![\\\\\\s])${k.replace(/\*/g, "\\*")}(?!${g === "_" ? "[\\w_]" : `\\${g}`})`, "g");
        S.lastIndex = m + k.length;
        const E = S.exec(a);
        if (E) {
          const q = yl(a.slice(m + k.length, E.index), i + 1, o);
          A = g === "~" ? /* @__PURE__ */ s.jsx("del", { children: q }, m) : k.length === 3 ? /* @__PURE__ */ s.jsx("em", { children: /* @__PURE__ */ s.jsx("strong", { children: q }) }, m) : k.length === 2 ? /* @__PURE__ */ s.jsx("strong", { children: q }, m) : /* @__PURE__ */ s.jsx("em", { children: q }, m), w = E.index + k.length;
        }
      }
    } else if (g === "&") {
      const k = /^&(#x[\da-f]+|#\d+|[a-z]+);/i.exec(a.slice(m));
      if (k) {
        const S = k[1];
        if (S.startsWith("#")) {
          const E = S[1]?.toLowerCase() === "x" ? Number.parseInt(S.slice(2), 16) : Number(S.slice(1));
          A = E > 0 && E <= 1114111 && (E < 55296 || E > 57343) ? String.fromCodePoint(E) : "�";
        } else Object.hasOwn(pm, S) && (A = pm[S]);
        w = m + k[0].length;
      }
    } else if (o && g === "<") {
      const k = /^<([a-z][\w+.-]*:[^<>\s]+|[\w.+-]+@[\w.-]+\.[a-z]{2,})>/i.exec(a.slice(m));
      k && (A = Au(m, k[1].includes(":") ? k[1] : `mailto:${k[1]}`, k[1]), w = m + k[0].length);
    } else if (o && g.length > 1 && !/[\w@]/.test(a[m - 1] ?? "")) {
      let k = g.includes("@") ? g : /^[^\s<>]+/.exec(a.slice(m))[0].replace(/[.,!?;:*_~]+$/, "");
      if (k.endsWith(")")) {
        let S = 0;
        for (const E of k) S += +(E === "(") - +(E === ")");
        for (; S++ < 0 && k.endsWith(")"); ) k = k.slice(0, -1);
      }
      if (k.length > g.length || g.includes("@")) {
        const S = g.includes("@") ? `mailto:${k}` : /^www\./i.test(k) ? `http://${k}` : k;
        A = Au(m, S, k), w = m + k.length;
      }
    }
    A !== void 0 && (f < m && c.push(a.slice(f, m)), c.push(A), f = w), d = w;
  }
  return f < a.length && c.push(a.slice(f)), c;
}
const mm = /^ {0,3}(`{3,}|~{3,})\s*([^\s`]*).*$/, gm = /^ {0,3}(#{1,6})(?:\s+|$)(.*)$/, _i = /^ {0,3}> ?/, ym = /^ {0,3}(?:(?:-\s*){3,}|(?:\*\s*){3,}|(?:_\s*){3,})$/, Eu = /^( {0,3})([-+*]|\d{1,9}[.)])(?:([ \t]+)|$)(.*)$/, Dv = /^:?-{1,}:?$/;
function ju(a) {
  return a.trim().replace(/^\|/, "").replace(/(?<!\\)\|$/, "").split(/(?<!\\)\|/).map((i) => i.trim());
}
function $u(a, i = 0) {
  if (i >= 16) return /* @__PURE__ */ s.jsx("p", { children: a.join(`
`) });
  const o = [];
  let c = 0;
  for (; c < a.length; ) {
    const d = c, f = a[c++];
    if (!f.trim()) continue;
    const h = mm.exec(f), y = gm.exec(f), m = Eu.exec(f), g = /^ {0,3}(=+|-+)\s*$/.exec(a[c] ?? ""), w = f.includes("|") ? ju(f) : [], A = w.length && c < a.length ? ju(a[c]) : [];
    if (h) {
      const k = new RegExp(`^ {0,3}${h[1][0]}{${h[1].length},}\\s*$`), S = [];
      for (; c < a.length && !k.test(a[c]); ) S.push(a[c++]);
      c < a.length && c++, o.push(/* @__PURE__ */ s.jsx(bm, { language: h[2], text: S.join(`
`) }, d));
    } else if (y)
      o.push(_.createElement(`h${y[1].length}`, { key: d }, yl(y[2].replace(/\s+#+\s*$/, ""))));
    else if (ym.test(f))
      o.push(/* @__PURE__ */ s.jsx("hr", {}, d));
    else if (_i.test(f)) {
      const k = [f.replace(_i, "")];
      for (; c < a.length && _i.test(a[c]); ) k.push(a[c++].replace(_i, ""));
      o.push(/* @__PURE__ */ s.jsx("blockquote", { children: $u(k, i + 1) }, d));
    } else if (m) {
      const k = /^\d/.test(m[2]), S = m[2].at(-1), E = k ? "ol" : "ul", q = [];
      let W = m, v = !1;
      for (; W && W[2].at(-1) === S; ) {
        const R = W[1].length + W[2].length + (W[3]?.length || 1), x = /^\[([ xX])\]\s+/.exec(W[4]);
        v ||= !!x;
        const B = [x ? W[4].slice(x[0].length) : W[4]], M = q.length;
        for (; c < a.length; ) {
          const G = a[c];
          if (G.startsWith(" ".repeat(R))) B.push(G.slice(R));
          else if (!G.trim() && a[c + 1]?.startsWith(" ".repeat(R))) B.push("");
          else break;
          c++;
        }
        q.push(/* @__PURE__ */ s.jsxs("li", { className: x ? "task-list-item" : void 0, children: [
          x ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
            /* @__PURE__ */ s.jsx("input", { type: "checkbox", checked: x[1] !== " ", disabled: !0 }),
            " "
          ] }) : null,
          B.length === 1 ? yl(B[0]) : $u(B, i + 1)
        ] }, M)), W = Eu.exec(a[c] ?? ""), W?.[2].at(-1) === S && c++;
      }
      const j = k ? Number.parseInt(m[2], 10) : void 0;
      o.push(/* @__PURE__ */ s.jsx(E, { start: j === 1 ? void 0 : j, className: v ? "contains-task-list" : void 0, children: q }, d));
    } else if (w.length && A.length === w.length && A.every((k) => Dv.test(k))) {
      c++;
      const k = A.map((E) => E.endsWith(":") ? E.startsWith(":") ? "center" : "right" : E.startsWith(":") ? "left" : void 0), S = [];
      for (; c < a.length && a[c].includes("|"); ) {
        const E = ju(a[c]);
        S.push(/* @__PURE__ */ s.jsx("tr", { children: k.map((q, W) => /* @__PURE__ */ s.jsx("td", { style: { textAlign: q }, children: yl(E[W] ?? "") }, W)) }, c++));
      }
      o.push(/* @__PURE__ */ s.jsxs("table", { children: [
        /* @__PURE__ */ s.jsx("thead", { children: /* @__PURE__ */ s.jsx("tr", { children: w.map((E, q) => /* @__PURE__ */ s.jsx("th", { style: { textAlign: k[q] }, children: yl(E) }, q)) }) }),
        S.length ? /* @__PURE__ */ s.jsx("tbody", { children: S }) : null
      ] }, d));
    } else if (g)
      c++, o.push(_.createElement(g[1].startsWith("=") ? "h1" : "h2", { key: d }, yl(f.trim())));
    else if (/^(?: {4}|\t)/.test(f)) {
      const k = [f.replace(/^(?: {4}|\t)/, "")];
      for (; c < a.length && /^(?: {4}|\t)/.test(a[c]); ) k.push(a[c++].replace(/^(?: {4}|\t)/, ""));
      o.push(/* @__PURE__ */ s.jsx(bm, { text: k.join(`
`) }, d));
    } else {
      const k = [f.trimStart()];
      for (; c < a.length; ) {
        const S = a[c];
        if (!S.trim() || mm.test(S) || gm.test(S) || _i.test(S) || ym.test(S) || Eu.test(S)) break;
        k.push(S.trimStart()), c++;
      }
      o.push(/* @__PURE__ */ s.jsx("p", { children: k.join(`
`).split(/ {2,}\n/).map((S, E) => /* @__PURE__ */ s.jsxs(_.Fragment, { children: [
        E ? /* @__PURE__ */ s.jsx("br", {}) : null,
        yl(S.trimEnd())
      ] }, E)) }, d));
    }
  }
  return o;
}
const ug = _.memo(function({ text: i }) {
  return /* @__PURE__ */ s.jsx("div", { className: "wb-markdown", children: $u(i.replace(/\r\n?/g, `
`).split(`
`)) });
});
function dg(a) {
  const [i, o] = _.useState(""), c = _.useRef(null);
  _.useEffect(() => () => {
    c.current !== null && window.clearTimeout(c.current);
  }, []);
  async function d() {
    try {
      await navigator.clipboard.writeText(a), o("已复制");
    } catch {
      o("复制失败，请选择文字后复制");
    }
    c.current !== null && window.clearTimeout(c.current), c.current = window.setTimeout(() => o(""), 2400);
  }
  return { status: i, copy: d };
}
function bm({ language: a, text: i }) {
  const [o, c] = _.useState(!1), { status: d, copy: f } = dg(i);
  return /* @__PURE__ */ s.jsxs("div", { className: "wb-code-block", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "wb-code-head", children: [
      /* @__PURE__ */ s.jsx("span", { children: a || "纯文本" }),
      /* @__PURE__ */ s.jsx("span", { role: "status", children: d }),
      /* @__PURE__ */ s.jsx("button", { type: "button", "aria-pressed": o, onClick: () => c((h) => !h), children: "自动换行" }),
      /* @__PURE__ */ s.jsx("button", { type: "button", "aria-label": "复制代码", title: "复制代码", onClick: () => {
        f();
      }, children: /* @__PURE__ */ s.jsx(Pe, { name: "copy", size: 14 }) })
    ] }),
    /* @__PURE__ */ s.jsx("pre", { className: o ? "is-wrapped" : void 0, children: /* @__PURE__ */ s.jsx("code", { children: i }) })
  ] });
}
function Rv({ text: a, streaming: i }) {
  return /* @__PURE__ */ s.jsxs("details", { className: "wb-reasoning", "data-ekdp-thinking": "", "data-streaming": i || void 0, children: [
    /* @__PURE__ */ s.jsxs("summary", { children: [
      /* @__PURE__ */ s.jsx(Pe, { name: "chevronDown", size: 14 }),
      /* @__PURE__ */ s.jsx("span", { children: i ? "思考中" : "思考过程" }),
      i ? /* @__PURE__ */ s.jsx("span", { className: "wb-breath", "aria-hidden": "true" }) : null
    ] }),
    /* @__PURE__ */ s.jsx("div", { "data-ekdp-thinking-body": "", "data-ekdp-thinking-source": a, children: /* @__PURE__ */ s.jsx(ug, { text: a }) })
  ] });
}
const Mv = {
  running: { tone: "info", label: "运行中" },
  waiting: { tone: "warn", label: "等待确认" },
  completed: { tone: "success", label: "已完成" },
  failed: { tone: "danger", label: "失败" },
  error: { tone: "danger", label: "失败" },
  cancelled: { tone: "muted", label: "已取消" },
  interrupted: { tone: "muted", label: "已中断" }
};
function vm(a) {
  return typeof a == "string" ? a : JSON.stringify(a, null, 2);
}
function Ov({ tool: a }) {
  const { tone: i, label: o } = Mv[a.status] ?? { tone: "muted", label: a.status || "状态未知" }, c = a.duration === void 0 ? "" : a.duration < 1e3 ? `${a.duration} ms` : `${(a.duration / 1e3).toLocaleString("zh-CN", { maximumFractionDigits: 1 })} 秒`;
  return /* @__PURE__ */ s.jsxs("details", { className: "wb-tool", children: [
    /* @__PURE__ */ s.jsxs("summary", { children: [
      /* @__PURE__ */ s.jsx(Pe, { name: "chevronDown", size: 14 }),
      /* @__PURE__ */ s.jsx("span", { className: "wb-tool-name", children: a.name || "工具调用" }),
      /* @__PURE__ */ s.jsx("span", { className: "wb-tool-state", "data-tone": i, children: o }),
      c ? /* @__PURE__ */ s.jsx("span", { children: c }) : null
    ] }),
    a.input !== void 0 ? /* @__PURE__ */ s.jsxs("div", { className: "wb-tool-detail", children: [
      /* @__PURE__ */ s.jsx("span", { children: "输入" }),
      /* @__PURE__ */ s.jsx("pre", { children: vm(a.input) })
    ] }) : null,
    a.output !== void 0 ? /* @__PURE__ */ s.jsxs("div", { className: "wb-tool-detail", children: [
      /* @__PURE__ */ s.jsx("span", { children: "输出" }),
      /* @__PURE__ */ s.jsx("pre", { children: vm(a.output) })
    ] }) : null
  ] });
}
function Lv({ message: a, onReply: i }) {
  const { status: o, copy: c } = dg(a.text);
  return /* @__PURE__ */ s.jsxs("div", { className: "wb-message-actions", children: [
    a.text ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-icon-btn", "aria-label": "复制消息", title: "复制消息", onClick: () => {
        c();
      }, children: /* @__PURE__ */ s.jsx(Pe, { name: "copy", size: 14 }) }),
      /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-icon-btn", "aria-label": "引用回复", title: "引用回复", onClick: () => i(a.text), children: /* @__PURE__ */ s.jsx(Pe, { name: "handoff", size: 14 }) })
    ] }) : null,
    a.at ? /* @__PURE__ */ s.jsx("time", { dateTime: a.at, children: cg(a.at) }) : null,
    o ? /* @__PURE__ */ s.jsx("span", { role: "status", children: o }) : null
  ] });
}
function Tu({ message: a, onReply: i }) {
  const o = a.toolCalls ?? (a.tool ? [{ id: a.id, name: a.tool, status: "", output: a.text }] : []);
  return /* @__PURE__ */ s.jsxs("div", { className: `wb-exec-msg${a.role === "user" ? " is-mine" : ""}`, children: [
    a.attachments?.length ? /* @__PURE__ */ s.jsx("ul", { className: "wb-attachments", "aria-label": "消息附件", children: a.attachments.map((c, d) => /* @__PURE__ */ s.jsxs("li", { children: [
      /* @__PURE__ */ s.jsx(Pe, { name: "file", size: 13 }),
      /* @__PURE__ */ s.jsx("span", { children: c.name || c.kind })
    ] }, d)) }) : null,
    a.reasoning ? /* @__PURE__ */ s.jsx(Rv, { text: a.reasoning, streaming: !!a.streaming }) : null,
    o.map((c) => /* @__PURE__ */ s.jsx(Ov, { tool: c }, c.id)),
    a.text && !a.tool ? /* @__PURE__ */ s.jsx("div", { className: "wb-msg-text", children: /* @__PURE__ */ s.jsx(ug, { text: a.text }) }) : null,
    !a.tool && (a.text || a.attachments?.length) ? /* @__PURE__ */ s.jsx(Lv, { message: a, onReply: i }) : null
  ] });
}
function zv(a) {
  const i = [];
  for (const o of a) {
    const c = o.turnId ?? o.id, d = i.at(-1);
    d?.id === c ? d.messages.push(o) : i.push({ id: c, messages: [o] });
  }
  return i;
}
function fg(a, i) {
  return a === i ? !0 : !a || !i ? !1 : a.kind === i.kind && a.intentId === i.intentId && a.leaseId === i.leaseId && a.state === i.state && !!a.anomalous == !!i.anomalous && a.anomalyReason === i.anomalyReason;
}
function Uv(a, i) {
  return a === i || a.id === i.id && a.role === i.role && a.text === i.text && a.at === i.at && a.tool === i.tool && a.reasoning === i.reasoning && a.streaming === i.streaming && fg(a.origin, i.origin) && JSON.stringify(a.attachments) === JSON.stringify(i.attachments) && JSON.stringify(a.toolCalls) === JSON.stringify(i.toolCalls);
}
const Bv = _.memo(function({ messages: i, origin: o, onReply: c }) {
  const d = o ?? i.find((f) => f.origin)?.origin;
  return d?.kind === "keepalive_probe" && !d.anomalous ? /* @__PURE__ */ s.jsx("li", { className: "wb-conversation-turn", children: /* @__PURE__ */ s.jsxs("details", { className: "wb-keepalive-probe", children: [
    /* @__PURE__ */ s.jsxs("summary", { "aria-label": "保活探针（点击展开详情）", children: [
      /* @__PURE__ */ s.jsx(Pe, { name: "chevronDown", size: 14 }),
      /* @__PURE__ */ s.jsx("span", { children: "保活探针" }),
      d.state ? /* @__PURE__ */ s.jsx("span", { className: "wb-hint", children: d.state }) : null
    ] }),
    /* @__PURE__ */ s.jsx("div", { className: "wb-keepalive-probe-body", children: i.map((f) => /* @__PURE__ */ s.jsx(Tu, { message: f, onReply: c }, f.id)) })
  ] }) }) : d?.kind === "keepalive_probe" && d.anomalous ? /* @__PURE__ */ s.jsxs("li", { className: "wb-conversation-turn is-keepalive-probe-anomalous", "data-keepalive-anomalous": "true", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "wb-keepalive-probe-alert", role: "note", children: [
      /* @__PURE__ */ s.jsx("span", { children: "保活探针异常" }),
      d.anomalyReason ? /* @__PURE__ */ s.jsxs("span", { children: [
        " · ",
        d.anomalyReason
      ] }) : null
    ] }),
    i.map((f) => /* @__PURE__ */ s.jsx(Tu, { message: f, onReply: c }, f.id))
  ] }) : /* @__PURE__ */ s.jsx("li", { className: "wb-conversation-turn", children: i.map((f) => /* @__PURE__ */ s.jsx(Tu, { message: f, onReply: c }, f.id)) });
}, (a, i) => a.onReply === i.onReply && fg(a.origin, i.origin) && a.messages.length === i.messages.length && a.messages.every((o, c) => Uv(o, i.messages[c]))), Iv = 150;
function fo() {
  return typeof window > "u" ? null : window.__ekdPlugins ?? null;
}
async function io(a) {
  const i = fo();
  if (!i) return null;
  const o = Iv;
  let c, d = !1;
  try {
    const h = Promise.resolve().then(() => i.sync({ waitForActivationMs: o })).catch((m) => {
      if (!d)
        throw m;
    }), y = new Promise((m) => {
      c = setTimeout(() => {
        d = !0, m();
      }, o), c?.unref?.();
    });
    return await Promise.race([h, y]), null;
  } catch (f) {
    return f instanceof Error ? f.message : String(f);
  } finally {
    c !== void 0 && clearTimeout(c);
  }
}
const vl = {
  vault: () => js("/credentials"),
  resetVault: () => js("/credentials/reset", { method: "POST", body: { confirm: !0 } }),
  unlock: (a) => js("/credentials/unlock", { method: "POST", body: { password: a } }),
  saveSecret: (a, i) => js("/credentials", { method: "PUT", body: { ref: a, value: i } }),
  deleteSecret: (a) => js(`/credentials/${a.split("/").map(encodeURIComponent).join("/")}`, { method: "DELETE" })
};
function Hv(a) {
  const o = (a.declaredCapabilities ?? a.capabilities ?? []).filter((c) => c.startsWith("credentials:")).map((c) => c.slice(12)).filter((c) => c.length > 0);
  return [...new Set(o)].sort();
}
function qv(a) {
  const i = a.capabilities ?? [];
  return new Set(
    i.filter((o) => o.startsWith("credentials:")).map((o) => o.slice(12))
  );
}
function Gv(a, i) {
  return a && i ? { label: "已设置", detail: "出站请求时由核心注入。", tone: "ok" } : a ? { label: "已设置，凭据库锁定", detail: "解锁后才会注入。", tone: "warn" } : { label: "未设置", detail: "插件拿不到明文；使用前需要在这里保存。", tone: "muted" };
}
async function Vv(a, i, o) {
  return await a(async () => (await i(), !0)) !== !0 ? !1 : (o(), !0);
}
function Yv({
  plugin: a,
  name: i,
  stored: o,
  unlocked: c,
  onChanged: d
}) {
  const f = xl(), [h, y] = _.useState(""), [m, g] = _.useState(!1), w = Gv(o, c), A = `plugin-credential-${a.id}-${i}`.replace(/[^A-Za-z0-9_-]/g, "-");
  async function k() {
    await f.run(() => vl.saveSecret(i, h)) && (y(""), d());
  }
  async function S() {
    await Vv(f.run, () => vl.deleteSecret(i), () => {
      g(!1), d();
    });
  }
  return /* @__PURE__ */ s.jsxs("li", { className: "plugin-credential", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "plugin-credential-head", children: [
      /* @__PURE__ */ s.jsx("code", { children: i }),
      /* @__PURE__ */ s.jsx("span", { className: `plugin-credential-state is-${w.tone}`, children: w.label })
    ] }),
    /* @__PURE__ */ s.jsx("p", { className: "plugin-credential-detail", children: w.detail }),
    /* @__PURE__ */ s.jsxs(
      "form",
      {
        className: "plugin-credential-form",
        onSubmit: (E) => {
          E.preventDefault(), k();
        },
        children: [
          /* @__PURE__ */ s.jsx(rd, { label: o ? "替换值" : "凭据值", htmlFor: A, hint: "只保存在增强程序自己的加密库里，不会写回 Kimi Code 配置。", children: /* @__PURE__ */ s.jsx(
            "input",
            {
              id: A,
              className: "input",
              type: "password",
              autoComplete: "new-password",
              spellCheck: !1,
              value: h,
              disabled: f.busy,
              onChange: (E) => y(E.target.value)
            }
          ) }),
          /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
            /* @__PURE__ */ s.jsx(et, { type: "submit", icon: o ? "refresh" : "plus", busy: f.busy, disabled: !h || !c, children: o ? "替换" : "保存" }),
            o ? m ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
              /* @__PURE__ */ s.jsx(et, { variant: "danger", icon: "check", onClick: () => {
                S();
              }, busy: f.busy, children: "确认删除" }),
              /* @__PURE__ */ s.jsx(et, { variant: "quiet", onClick: () => g(!1), children: "取消" })
            ] }) : /* @__PURE__ */ s.jsx(et, { variant: "quiet", icon: "trash", onClick: () => g(!0), disabled: f.busy || !c, children: "删除" }) : null
          ] })
        ]
      }
    ),
    c ? null : /* @__PURE__ */ s.jsx("p", { className: "plugin-credential-detail", children: "解锁凭据库后才能写入或删除。" }),
    f.error ? /* @__PURE__ */ s.jsx(Kt, { message: an(f.error), recovery: Kl(f.error), onDismiss: f.clearError }) : null
  ] });
}
function Kv({ plugin: a }) {
  const i = Hv(a), o = qv(a), c = Yl("vault", vl.vault), d = xl(), f = xl(), [h, y] = _.useState(""), [m, g] = _.useState(!1);
  if (i.length === 0) return null;
  const w = !!c.data?.unlocked, A = c.data?.osKeychain === !0, k = c.data?.osKeychainAvailable === !0, S = c.data?.legacyPasswordVault === !0, E = new Set(c.data?.refs ?? []), q = i.filter((j) => !o.has(j));
  async function W() {
    await d.run(() => vl.unlock(h)) && (y(""), c.reload());
  }
  async function v() {
    await f.run(() => vl.resetVault()) && (g(!1), y(""), c.reload());
  }
  return /* @__PURE__ */ s.jsxs(Ya, { title: "凭据", children: [
    /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "这是增强插件声明要用的凭据。明文只在核心，界面只显示是否已设置；添加、替换和删除都在这里完成。" }),
    q.length > 0 ? /* @__PURE__ */ s.jsx(Rn, { tone: "warn", children: /* @__PURE__ */ s.jsxs("p", { children: [
      q.join("、"),
      " 尚未获得凭据权限，增强插件暂时无法读取。卸载后重新安装即可重新授权。"
    ] }) }) : null,
    c.error ? /* @__PURE__ */ s.jsx(Kt, { message: an(c.error), recovery: Kl(c.error) }) : null,
    w && A ? /* @__PURE__ */ s.jsx(Rn, { children: /* @__PURE__ */ s.jsx("p", { children: "凭据由系统凭据库自动托管（macOS 钥匙串 / Windows DPAPI），无需再记密码；换机或清空系统钥匙串后才需要重新解锁。" }) }) : null,
    !w && !c.error ? /* @__PURE__ */ s.jsxs(
      "form",
      {
        className: "plugin-credential-unlock",
        onSubmit: (j) => {
          j.preventDefault(), W();
        },
        children: [
          /* @__PURE__ */ s.jsx(
            rd,
            {
              label: S ? "原解锁口令" : "解锁口令",
              htmlFor: "plugin-credential-password",
              hint: S ? k ? "输入一次原口令即可解锁，随后会转入系统凭据库自动托管，以后不再询问。" : "这是旧版密码保护的凭据库。输入原口令解锁；忘记口令可重置。" : k ? "首次设置需至少 12 个字符。设置后会存入系统凭据库，重启时自动解锁。" : "首次设置需至少 12 个字符。口令只在内存中用于解密，重启后需要重新输入。",
              children: /* @__PURE__ */ s.jsx(
                "input",
                {
                  id: "plugin-credential-password",
                  className: "input",
                  type: "password",
                  autoComplete: "current-password",
                  value: h,
                  disabled: d.busy || f.busy,
                  onChange: (j) => y(j.target.value)
                }
              )
            }
          ),
          /* @__PURE__ */ s.jsx("div", { className: "inline-actions", children: /* @__PURE__ */ s.jsx(et, { type: "submit", icon: "lock", busy: d.busy, disabled: h.length < 12 || f.busy, children: S ? k ? "解锁并转为自动托管" : "解锁" : "解锁 / 初始化凭据库" }) }),
          d.error ? /* @__PURE__ */ s.jsx(Kt, { message: an(d.error), recovery: Kl(d.error), onDismiss: d.clearError }) : null
        ]
      }
    ) : null,
    !w && !c.error && (S || k) ? m ? /* @__PURE__ */ s.jsxs("div", { className: "plugin-credential-form", role: "group", "aria-label": "重置凭据库确认", children: [
      /* @__PURE__ */ s.jsx("p", { className: "plugin-credential-detail", children: k ? "重置会清空旧凭据库中已加密的全部插件凭据和 Kimi 账号令牌，并删除已保存的账号记录；当前官方登录不会被退出。随后会立即建立一个由系统凭据库托管、已解锁的新库，已保存的内容需要重新填写。" : "重置会清空旧凭据库中已加密的全部插件凭据和 Kimi 账号令牌，并删除已保存的账号记录；当前官方登录不会被退出。随后需要设置一个新的解锁口令，已保存的内容需要重新填写。" }),
      /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
        /* @__PURE__ */ s.jsx(et, { variant: "danger", icon: "check", busy: f.busy, onClick: () => {
          v();
        }, children: "确认重置凭据库" }),
        /* @__PURE__ */ s.jsx(et, { variant: "quiet", disabled: f.busy, onClick: () => g(!1), children: "取消" })
      ] }),
      f.error ? /* @__PURE__ */ s.jsx(
        Kt,
        {
          message: an(f.error),
          recovery: Kl(f.error),
          onDismiss: f.clearError
        }
      ) : null
    ] }) : /* @__PURE__ */ s.jsx("div", { className: "inline-actions", children: /* @__PURE__ */ s.jsx(et, { variant: "quiet", icon: "refresh", disabled: d.busy || f.busy, onClick: () => g(!0), children: "忘记旧密码？重置凭据库" }) }) : null,
    /* @__PURE__ */ s.jsx("ul", { className: "plugin-credential-list", children: i.map((j) => /* @__PURE__ */ s.jsx(
      Yv,
      {
        plugin: a,
        name: j,
        stored: E.has(j),
        unlocked: w,
        onChanged: () => c.reload()
      },
      j
    )) })
  ] });
}
function km({ error: a }) {
  return a ? /* @__PURE__ */ s.jsx(Kt, { message: a instanceof Error ? a.message : String(a), recovery: Kl(a) }) : null;
}
function $v(a) {
  const [i, o] = _.useState(null), [c, d] = _.useState(""), f = _.useCallback(async () => {
    d("");
    try {
      const h = a.activeSession();
      o(await a.request("bootstrap", h ? { sourceSessionId: h } : {}));
    } catch (h) {
      d(bn(h));
    }
  }, [a]);
  return _.useEffect(() => {
    f();
  }, [f]), { boot: i, error: c, reload: f };
}
const Xv = new Intl.DateTimeFormat("zh-CN", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: !1
});
function Zv(a) {
  if (a == null || a === "") return null;
  if (a instanceof Date) return Number.isNaN(a.getTime()) ? null : a;
  if (typeof a == "number") {
    const c = new Date(a);
    return Number.isNaN(c.getTime()) ? null : c;
  }
  if (typeof a != "string") return null;
  const i = a.trim();
  if (!i) return null;
  if (/^\d{10,13}$/.test(i)) {
    const c = Number(i), d = new Date(i.length === 10 ? c * 1e3 : c);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const o = new Date(i);
  return Number.isNaN(o.getTime()) ? null : o;
}
function Rs(a) {
  const i = Zv(a);
  return i ? Xv.format(i).replace(/\//g, "-") : "UNKNOWN";
}
function Qv(a) {
  return !Number.isFinite(a) || a < 0 ? "UNKNOWN" : a < 1024 ? `${a} B` : a < 1024 * 1024 ? `${(a / 1024).toFixed(1)} KB` : `${(a / (1024 * 1024)).toFixed(2)} MB`;
}
const Pv = {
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
function _u(a) {
  return a ? Pv[a.toUpperCase()] ?? a : "UNKNOWN";
}
function xm(a) {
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
const Ui = "kimicode-plus.multi-session", bo = [
  { key: "core", label: "核心配置与额度", order: 1 },
  { key: "workflow", label: "对话效率与协作", order: 2 },
  { key: "automation", label: "自动执行与盯盘", order: 3 },
  { key: "diagnostics", label: "排错与防踩坑", order: 4 },
  { key: "appearance", label: "界面与个性", order: 5 }
], Fv = new Set(bo.map((a) => a.key)), Sm = Object.fromEntries(
  bo.map((a) => [a.key, a.order])
), Jv = [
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
    shortDescription: "设置子代理的模型顺序、运行步数上限，以及危险命令的拦截规则。",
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
], Wv = Object.fromEntries(
  Jv.map((a) => [a.id, a])
);
function yn(a, i) {
  const o = Wv[a], c = i?.category && Fv.has(i.category) ? i.category : null;
  return o ? {
    id: a,
    category: c ?? o.category,
    displayName: o.displayName,
    shortDescription: i?.description?.trim() || o.shortDescription,
    entryHint: i?.entryHint?.trim() || o.entryHint,
    icon: o.icon,
    order: o.order,
    builtinFeature: o.builtinFeature
  } : {
    id: a,
    category: c ?? "other",
    displayName: i?.name?.trim() || a,
    shortDescription: i?.description?.trim() || "本地安装的第三方增强插件。",
    entryHint: i?.entryHint?.trim() || "扩展详情与对应宿主插槽",
    icon: "plugins",
    order: 900
  };
}
function pg(a, i) {
  const o = yn(a.id, a), c = yn(i.id, i), d = Sm[o.category] ?? 99, f = Sm[c.category] ?? 99;
  return d !== f ? d - f : o.order !== c.order ? o.order - c.order : o.displayName.localeCompare(c.displayName, "zh-CN");
}
function ek(a, i) {
  const o = new Set(
    i.filter((c) => c.state !== "UNINSTALLED").map((c) => c.id)
  );
  return Object.values(a).filter(
    (c) => c.installed === !1 && !o.has(c.pluginId)
  ).sort(
    (c, d) => pg(
      { id: c.pluginId, category: c.category, name: c.name },
      { id: d.pluginId, category: d.category, name: d.name }
    )
  );
}
function tk(a, i) {
  if (a.installAvailable === !0) {
    const c = a.canApply === !1;
    return {
      canOnlineInstall: !c,
      needsManifestRefresh: !1,
      blocked: c,
      blockedReason: c ? a.cannotApplyReason || "当前环境暂不满足安装条件" : null,
      actionLabel: c ? "暂不可安装" : "安装"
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
function Cu(a) {
  const i = /* @__PURE__ */ new Map();
  for (const d of a) {
    const f = i.get(d.meta.category) ?? [];
    f.push(d), i.set(d.meta.category, f);
  }
  const o = [];
  for (const d of bo) {
    const f = i.get(d.key);
    f && f.length > 0 && o.push({ key: d.key, label: d.label, items: f });
  }
  const c = i.get("other");
  return c && c.length > 0 && o.push({ key: "other", label: "本地扩展", items: c }), o;
}
function nk(a) {
  const i = a.installedPlugins.filter((k) => k.state !== "UNINSTALLED"), o = ek(a.updateItems, i), c = [];
  for (const k of i) {
    const S = a.updateItems[k.id], E = yn(k.id, {
      name: k.name,
      description: k.description,
      category: k.category ?? S?.category,
      entryHint: k.entryHint ?? S?.entryHint
    });
    c.push({
      kind: "installed-plugin",
      id: k.id,
      meta: E,
      plugin: k,
      update: S
    });
  }
  for (const k of o) {
    const S = yn(k.pluginId, {
      name: k.name,
      description: k.description,
      category: k.category,
      entryHint: k.entryHint
    });
    c.push({
      kind: "available-plugin",
      id: k.pluginId,
      meta: S,
      update: k
    });
  }
  c.push({
    kind: "builtin-feature",
    id: Ui,
    meta: yn(Ui),
    enabled: a.multiSessionEnabled
  });
  const d = (k) => k.kind === "installed-plugin" || k.kind === "builtin-feature" && k.enabled, f = c.filter(d).length, h = c.length - f, y = c.filter((k) => !(a.statusFilter === "installed" && !d(k) || a.statusFilter === "available" && d(k) || a.categoryFilter !== "all" && k.meta.category !== a.categoryFilter));
  y.sort(
    (k, S) => pg(
      { id: k.id, category: k.meta.category, name: k.meta.displayName },
      { id: S.id, category: S.meta.category, name: S.meta.displayName }
    )
  );
  const m = Cu(y), g = y.filter(d), w = y.filter((k) => !d(k)), A = [];
  return g.length > 0 && A.push({
    key: "installed",
    label: "已安装插件",
    count: g.length,
    items: g,
    groups: Cu(g)
  }), w.length > 0 && A.push({
    key: "available",
    label: "未安装插件",
    count: w.length,
    items: w,
    groups: Cu(w)
  }), { installedCount: f, availableCount: h, groups: m, sections: A };
}
const Xn = {
  list: null,
  updates: null,
  features: null
};
function ak(a, i) {
  return a.flatMap((o) => {
    const c = i[o.id];
    return o.state !== "UNINSTALLED" && c?.updateAvailable && c.canApply ? [{ plugin: o, update: c }] : [];
  });
}
async function lk(a, i, o) {
  const c = [], d = [];
  for (const [f, h] of a.entries()) {
    o?.(f, a.length, h);
    try {
      await i(h), c.push(h);
    } catch (y) {
      d.push({
        id: h.plugin.id,
        name: h.plugin.name || h.plugin.id,
        message: y instanceof Error ? y.message : String(y)
      });
    }
  }
  return { succeeded: c, failed: d, total: a.length };
}
const sk = {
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
function ro(a) {
  if (a === "net:https")
    return { title: "高风险 · 访问任意公网 HTTPS 服务", detail: "插件可经核心代理向公网 HTTPS 端点发送内容。配置自定义端点之前，请确认接收方可信。" };
  if (a.startsWith("net:")) {
    const i = a.slice(4);
    return i === "localhost" || i === "127.0.0.1" || i === "::1" ? { title: "高风险 · 访问本机服务", detail: `插件可经核心代理连接 ${i} 上的端口。配置端点之前，请确认对应服务可信。` } : { title: `访问 ${i}`, detail: `经核心代理访问 ${i} 的网络请求；其他主机一律拒绝。` };
  }
  return a.startsWith("credentials:") ? { title: `使用凭据 ${a.slice(12)}`, detail: "在出站请求中由核心注入凭据明文，增强插件本身拿不到明文。" } : sk[a] ?? { title: a, detail: "未识别的能力，请核对增强插件清单。" };
}
function wm({ name: a, privileged: i }) {
  return /* @__PURE__ */ s.jsxs("span", { className: "plugin-capability-title", children: [
    /* @__PURE__ */ s.jsx("strong", { children: ro(a).title }),
    i.includes(a) ? /* @__PURE__ */ s.jsx(id, { tone: "warn", children: "高权限" }) : null
  ] });
}
function Du({ name: a, limitations: i }) {
  return i?.filter((o) => o.capability === a).map((o) => /* @__PURE__ */ s.jsxs("span", { className: "capability-detail", children: [
    /* @__PURE__ */ s.jsx(id, { tone: "warn", children: "需重新打开 Kimi Code" }),
    " ",
    o.message
  ] }, o.feature));
}
function Nm({ host: a }) {
  const i = xl(), [o, c] = _.useState(!1);
  _.useEffect(() => {
    if (!o) return;
    const f = window.setTimeout(() => c(!1), 25e3);
    return () => window.clearTimeout(f);
  }, [o]);
  async function d() {
    (await i.run(() => og(a)))?.reopening && c(!0);
  }
  return /* @__PURE__ */ s.jsxs(Rn, { tone: "warn", children: [
    /* @__PURE__ */ s.jsx("p", { children: "需要从 KimiCode+ 入口重新打开 Kimi Code。会话运行中请先等它结束。" }),
    /* @__PURE__ */ s.jsx(et, { onClick: () => {
      d();
    }, busy: i.busy, disabled: o, children: o ? "正在重新打开…" : "立即重新打开" }),
    i.error ? /* @__PURE__ */ s.jsx("p", { role: "alert", children: an(i.error) }) : null
  ] });
}
function Am({ upstream: a }) {
  const { upstreamRepo: i, upstreamUrl: o, upstreamCommit: c, upstreamLicense: d } = a;
  return !i && !o && !c && !d ? a.upstream ? /* @__PURE__ */ s.jsxs("p", { className: "panel-note", children: [
    "上游仓库及许可信息 · ",
    a.upstream
  ] }) : null : /* @__PURE__ */ s.jsxs("div", { className: "plugin-upstream", children: [
    i || o ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "基于上游开源仓库改编适配" }) : null,
    /* @__PURE__ */ s.jsxs("dl", { className: "rail-facts", children: [
      i || o ? /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("dt", { children: "上游仓库" }),
        /* @__PURE__ */ s.jsx("dd", { children: o ? /* @__PURE__ */ s.jsx("a", { href: o, target: "_blank", rel: "noopener noreferrer", children: i || o }) : i })
      ] }) : null,
      c ? /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("dt", { children: "基线 commit" }),
        /* @__PURE__ */ s.jsx("dd", { children: /* @__PURE__ */ s.jsx("code", { title: c, children: c.slice(0, 8) }) })
      ] }) : null,
      d ? /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("dt", { children: "上游许可证" }),
        /* @__PURE__ */ s.jsx("dd", { children: d })
      ] }) : null
    ] })
  ] });
}
function ik({ plugin: a }) {
  const [i, o] = _.useState(null), c = _.useId(), d = `${a.version}/${a.updatedAt ?? ""}`, f = Yl(`plugins/legal/${a.id}/${a.installedAt ?? ""}/${d}`, () => gt.pluginLegal(a.id), { enabled: i !== null }), h = i === "notice", y = h ? f.data?.noticeText : f.data?.licenseText, m = h ? f.data?.noticeTruncated : f.data?.licenseTruncated, g = h ? f.data?.noticeFile || "NOTICE" : "LICENSE";
  return /* @__PURE__ */ s.jsxs("div", { className: "plugin-legal", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
      /* @__PURE__ */ s.jsx(et, { "aria-expanded": i === "license", "aria-controls": c, onClick: () => o(i === "license" ? null : "license"), children: "查看 LICENSE" }),
      a.hasNotice ? /* @__PURE__ */ s.jsx(et, { "aria-expanded": h, "aria-controls": c, onClick: () => o(h ? null : "notice"), children: "查看 NOTICE" }) : null
    ] }),
    /* @__PURE__ */ s.jsx("div", { id: c, hidden: !i, children: i ? f.loading ? /* @__PURE__ */ s.jsx(Ii, { rows: 2, cols: 1 }) : f.error ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx(Kt, { message: an(f.error) }),
      /* @__PURE__ */ s.jsx(et, { icon: "refresh", onClick: f.reload, children: "重新读取" })
    ] }) : y ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      m ? /* @__PURE__ */ s.jsxs("p", { className: "panel-note", children: [
        g,
        " 超过 128 KiB，此处显示文件开头。"
      ] }) : null,
      /* @__PURE__ */ s.jsx("pre", { className: "plugin-legal-text", tabIndex: 0, "aria-label": g, children: y })
    ] }) : /* @__PURE__ */ s.jsxs("p", { className: "panel-note", children: [
      g,
      " 没有可显示的内容。"
    ] }) : null })
  ] });
}
const rk = "kimicode-plus.kct", ok = "kimicode-plus.monitor";
function ck(a) {
  return a.state !== "UNINSTALLED" && a.state !== "CORRUPT" && !!(a.compatible || a.enabled);
}
function uk(a) {
  return !("has" in a.quickBusyIds ? a.quickBusyIds.has(a.pluginId) : a.quickBusyIds.includes(a.pluginId)) && a.updatingPluginId !== a.pluginId;
}
function dk(a) {
  return a.quickBusyIds.includes(a.pluginId) || a.updatingPluginId === a.pluginId || !!a.detailBusyForPlugin || !a.enabled && a.safeMode;
}
function fk(a) {
  let i = !1, o = !1;
  const c = (d, f) => {
    d && a.reloadPlugins(), f && a.reloadUpdates();
  };
  return {
    notify(d) {
      if (a.isBusy()) {
        i = !0, d && (o = !0);
        return;
      }
      const f = d || o;
      i = !1, o = !1, c(!0, f);
    },
    flushIfIdle() {
      if (a.isBusy() || !i && !o) return;
      const d = i, f = o;
      i = !1, o = !1, c(d, f);
    },
    hasPending() {
      return i || o;
    }
  };
}
function Em(a) {
  return a instanceof pa && a.code === "PLUGIN_MIGRATION_REQUIRED";
}
const pk = {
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
}, Ru = {
  ENABLED: "已启用",
  DISABLED: "已停用",
  BLOCKED: "已阻止启用",
  FAULTED: "出错",
  CORRUPT: "文件异常",
  INCOMPATIBLE: "未在此版本验证",
  UNINSTALLED: "已卸载"
}, hk = {
  PLUGIN_ACTIVATION_FAILED: "增强插件启动失败",
  PLUGIN_MOUNT_FAILED: "增强插件界面挂载失败",
  PLUGIN_DECORATE_FAILED: "增强插件装饰宿主内容失败",
  PLUGIN_EVENT_FAILED: "增强插件处理事件失败",
  PLUGIN_EVENT_POLL_FAILED: "增强插件事件订阅中断",
  PLUGIN_SETTINGS_FAILED: "增强插件设置页加载失败",
  RENDERER_ERROR: "增强插件运行时报错"
};
function mk(a) {
  const i = a.trim(), o = /^([A-Z][A-Z0-9_]{2,}):\s*([\s\S]*)$/.exec(i);
  if (!o)
    return { title: i || "增强插件已停止", detail: i, code: null };
  const c = o[1] ?? "", d = (o[2] ?? "").trim() || i;
  return {
    title: hk[c] ?? "增强插件已停止",
    detail: d,
    code: c || null
  };
}
function gk({ reason: a }) {
  const i = mk(a);
  return /* @__PURE__ */ s.jsxs("div", { className: "notice notice-error", role: "alert", children: [
    /* @__PURE__ */ s.jsx(Pe, { name: "alert", size: 18 }),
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
function yk({
  plugin: a,
  onRevisionMismatch: i
}) {
  const o = _.useRef(null), c = _.useRef(i);
  c.current = i;
  const [d, f] = _.useState("loading"), h = _.useRef(d);
  h.current = d;
  const [y, m] = _.useState(""), [g, w] = _.useState(0), A = (a.capabilities ?? []).join(",");
  return _.useEffect(() => {
    const k = fo(), S = o.current;
    if (!k || !S) {
      f("unavailable");
      return;
    }
    const E = new AbortController();
    let q = !1, W = null, v = null;
    return f("loading"), m(""), k.mountSettings(a.id, S, {
      signal: E.signal,
      version: a.version,
      updatedAt: a.updatedAt,
      capabilities: a.capabilities
    }).then((j) => {
      if (q || E.signal.aborted) {
        j();
        return;
      }
      W = j, f("ready");
    }).catch((j) => {
      if (q || E.signal.aborted) return;
      const R = j?.code, x = c.current;
      if (R === "PLUGIN_REVISION_MISMATCH" && x) {
        const B = j instanceof Error ? j.message : String(j);
        Promise.resolve().then(() => x()).catch(() => {
        }).finally(() => {
          q || E.signal.aborted || (v = setTimeout(() => {
            v = null, !(q || E.signal.aborted) && (f("failed"), m(B));
          }, 50));
        });
        return;
      }
      f("failed"), m(j instanceof Error ? j.message : String(j));
    }), () => {
      q = !0, v !== null && (clearTimeout(v), v = null), E.abort(), W?.();
    };
  }, [a.id, a.version, a.updatedAt, A, g]), _.useEffect(() => {
    const k = fo();
    if (!k?.subscribe) return;
    let S = !0, E = !1, q = !1, W = "", v = null;
    const j = k.subscribe(() => {
      if (!S || E) return;
      const R = k.list?.()?.find((F) => F.id === a.id);
      if (!R || !R.enabled) {
        q = !0, W = "";
        return;
      }
      const x = Array.isArray(R.capabilities) ? R.capabilities.join(",") : A, B = !!(R.version && R.version !== a.version || R.updatedAt && R.updatedAt !== a.updatedAt || x !== A), M = `${R.version || a.version}|${R.updatedAt || a.updatedAt}|${x}`;
      if (B) {
        if (W === M) return;
        W = M, q = !1;
      } else {
        if (!q || h.current !== "failed") return;
        q = !1;
      }
      E = !0, v !== null && (clearTimeout(v), v = null), f("loading"), m("");
      const G = c.current;
      Promise.resolve().then(() => G?.()).catch(() => {
      }).finally(() => {
        if (E = !1, !!S) {
          if (!B) {
            w((F) => F + 1);
            return;
          }
          v = setTimeout(() => {
            v = null, S && (f("failed"), m("插件版本已更新，请重新打开设置页"));
          }, 50);
        }
      });
    });
    return () => {
      S = !1, v !== null && (clearTimeout(v), v = null), j();
    };
  }, [a.id, a.version, a.updatedAt, A]), /* @__PURE__ */ s.jsxs("section", { className: "plugin-settings-section", "aria-label": "增强插件设置", children: [
    /* @__PURE__ */ s.jsx("div", { className: "plugin-section-head", children: /* @__PURE__ */ s.jsx("h3", { children: "设置" }) }),
    d === "unavailable" ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "增强插件设置只在 Kimi Code 宿主内可用。当前页面没有运行增强插件运行时。" }) : d === "loading" ? /* @__PURE__ */ s.jsx(Ii, { rows: 2, cols: 1 }) : d === "failed" ? /* @__PURE__ */ s.jsx(Kt, { message: y || "增强插件设置页加载失败。", recovery: "停用再启用增强插件后重试；仍然失败时检查增强插件文件是否为最新版本。" }) : null,
    /* @__PURE__ */ s.jsx("div", { className: "ekdp-settings-mount", ref: o, hidden: d !== "ready" })
  ] });
}
function bk(a) {
  const o = a.report !== null && (!a.confirmResult || a.report !== a.confirmReportSnapshot) ? a.report : a.confirmResult?.report ?? a.report ?? null;
  return o ? o.needsConfirmation ? {
    state: o,
    mode: "confirm",
    reappeared: !!o.migrated,
    showConfirmMessage: !1
  } : a.pluginEnabled ? { state: o, mode: "hidden", reappeared: !1, showConfirmMessage: !1 } : o.migrated ? {
    state: o,
    mode: "migrated",
    reappeared: !1,
    showConfirmMessage: !!a.confirmResult?.message
  } : { state: o, mode: "hidden", reappeared: !1, showConfirmMessage: !1 } : a.pluginEnabled ? { state: null, mode: "hidden", reappeared: !1, showConfirmMessage: !1 } : a.loading ? { state: null, mode: "loading", reappeared: !1, showConfirmMessage: !1 } : a.hasError ? { state: null, mode: "error", reappeared: !1, showConfirmMessage: !1 } : { state: null, mode: "hidden", reappeared: !1, showConfirmMessage: !1 };
}
function vk(a, i, o) {
  const c = () => {
    o();
  }, d = () => {
    i.visibilityState === "visible" && o();
  };
  return a.addEventListener("focus", c), i.addEventListener("visibilitychange", d), () => {
    a.removeEventListener("focus", c), i.removeEventListener("visibilitychange", d);
  };
}
function kk({ pluginEnabled: a = !1, onMigrated: i }) {
  const o = Yl("plugins/kct/migration", () => gt.plugins.kctMigration()), c = xl(), [d, f] = _.useState(null), h = _.useRef(a);
  _.useEffect(() => vk(window, document, o.reload), [o.reload]), _.useEffect(() => {
    h.current !== a && (h.current = a, o.reload());
  }, [a, o.reload]);
  const y = bk({
    report: o.data,
    confirmResult: d?.result ?? null,
    confirmReportSnapshot: d?.reportSnapshot ?? null,
    pluginEnabled: a,
    loading: o.loading,
    hasError: !!o.error
  }), m = y.state;
  async function g() {
    const w = o.data, A = await c.run(() => gt.plugins.confirmKctMigration());
    A && (f({ result: A, reportSnapshot: w }), o.reload(), i?.());
  }
  return y.mode === "loading" ? /* @__PURE__ */ s.jsx(Ya, { title: "独立版迁移", children: /* @__PURE__ */ s.jsx(Ii, { rows: 2, cols: 1 }) }) : y.mode === "error" ? /* @__PURE__ */ s.jsx(Ya, { title: "独立版迁移", children: /* @__PURE__ */ s.jsx(
    Kt,
    {
      message: an(o.error),
      recovery: "增强插件在完成迁移前不能启用。稍后重试；仍然失败时确认核心服务正在运行。"
    }
  ) }) : y.mode === "hidden" ? null : /* @__PURE__ */ s.jsxs(Ya, { title: y.mode === "confirm" ? y.reappeared ? "重新检测到独立版 KCT" : "先停用独立版 KCT" : "独立版迁移", children: [
    y.mode === "confirm" ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx("p", { children: y.reappeared ? `检测到独立版 KCT 后台加载器重新出现${m?.migratedAt ? `（上次迁移于 ${Rs(m.migratedAt)}）` : ""}。它和这个增强插件都会改写思考内容，请再次确认停用以避免同一段内容被重复翻译注入。` : "检测到独立版 KCT 仍在后台运行。它和这个增强插件都会改写思考内容，两套同时工作会让同一段内容被注入两次。确认迁移后，核心会停用它的后台加载器，并把目标语言和翻译服务带过来。" }),
      /* @__PURE__ */ s.jsxs("dl", { className: "rail-facts", children: [
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx("dt", { children: "后台加载器" }),
          /* @__PURE__ */ s.jsx("dd", { className: "num", children: m?.plistPresent ? "已安装，下次登录会启动" : "未安装启动项" })
        ] }),
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx("dt", { children: "数据目录" }),
          /* @__PURE__ */ s.jsx("dd", { className: "num", children: m?.dataDirPresent ? m.dataDir : "不存在" })
        ] }),
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx("dt", { children: "将迁移的设置" }),
          /* @__PURE__ */ s.jsx("dd", { children: Object.keys(m?.settings ?? {}).length === 0 ? "没有可迁移的公共设置" : Object.entries(m?.settings ?? {}).map(([w, A]) => `${w === "targetLanguage" ? "目标语言" : "翻译服务"} ${A}`).join("、") })
        ] })
      ] }),
      /* @__PURE__ */ s.jsx(Rn, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: "迁移只停用 com.user.kimi-cot-translate.runtime 这一个启动项，不会删除独立版的文件和数据。密钥不会迁移：独立版的密钥在它自己的界面里，本增强插件需要重新保存。" }) }),
      /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
        /* @__PURE__ */ s.jsx(et, { variant: "primary", icon: "check", onClick: () => {
          g();
        }, busy: c.busy, children: y.reappeared ? "确认停用独立版加载器" : "确认迁移并停用独立版" }),
        /* @__PURE__ */ s.jsx(et, { variant: "quiet", onClick: o.reload, busy: o.loading, children: "重新检测" })
      ] }),
      /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: a ? "当前增强插件已启用。若不立即停用独立版加载器，两套扩展可能同时注入同一段思考内容。" : "不确认也可以：增强插件保持停用，独立版继续工作，两边不会同时注入。" })
    ] }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsxs("p", { className: "panel-note", children: [
        "独立版的后台加载器已停用",
        m?.migratedAt ? `（${Rs(m.migratedAt)}）` : "",
        "。继续使用这里的增强插件即可，思考内容只会被注入一次。"
      ] }),
      m?.dataDirPresent ? /* @__PURE__ */ s.jsxs("p", { className: "panel-note", children: [
        "独立版的历史数据仍保留在 ",
        /* @__PURE__ */ s.jsx("code", { children: m.dataDir }),
        "，增强插件不会读取它。确认不再需要后可以自行删除。"
      ] }) : null,
      /* @__PURE__ */ s.jsx("div", { className: "inline-actions", children: /* @__PURE__ */ s.jsx(et, { variant: "quiet", onClick: o.reload, busy: o.loading, children: "重新检测" }) })
    ] }),
    c.error ? /* @__PURE__ */ s.jsx(
      Kt,
      {
        message: an(c.error),
        recovery: "独立版没有被改动。排除原因后可以再次确认；这个操作可以安全重复。",
        onDismiss: c.clearError
      }
    ) : null,
    y.showConfirmMessage && d?.result.message ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: d.result.message }) : null,
    m?.detail ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: m.detail }) : null
  ] });
}
function xk({ show: a, onMigrated: i }) {
  const o = Yl("plugins/monitor/migration", () => gt.plugins.monitorMigration(), { enabled: a }), c = xl(), [d, f] = _.useState(null);
  if (!a) return null;
  const h = d?.report ?? o.data ?? null, y = !!h?.needsConfirmation, m = !!h?.migrated;
  async function g() {
    const w = await c.run(() => gt.plugins.confirmMonitorMigration());
    w && (f(w), o.reload(), i?.());
  }
  return o.loading && !h ? /* @__PURE__ */ s.jsx(Ya, { title: "独立版 Monitor 迁移", children: /* @__PURE__ */ s.jsx(Ii, { rows: 2, cols: 1 }) }) : o.error && !h ? /* @__PURE__ */ s.jsx(Ya, { title: "独立版 Monitor 迁移", children: /* @__PURE__ */ s.jsx(
    Kt,
    {
      message: an(o.error),
      recovery: "增强插件在确认迁移前不能启用。稍后重试；仍然失败时确认核心服务正在运行。"
    }
  ) }) : !y && !m ? null : /* @__PURE__ */ s.jsxs(Ya, { title: m ? "独立版 Monitor 迁移" : "先卸载独立版 Monitor 补丁", children: [
    m ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsxs("p", { className: "panel-note", children: [
        d?.message || "独立版 Kimi Code Monitor 的桌面补丁已卸载",
        h?.migratedAt ? `（${Rs(h.migratedAt)}）` : "",
        "。原始的 ",
        /* @__PURE__ */ s.jsx("code", { children: "index.html" }),
        " 已经恢复，",
        /* @__PURE__ */ s.jsx("code", { children: "kcm/" }),
        " 目录也已删除，现在可以启用这个增强插件。"
      ] }),
      /* @__PURE__ */ s.jsx(Rn, { tone: "warn", children: /* @__PURE__ */ s.jsxs("p", { children: [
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
      /* @__PURE__ */ s.jsx(Rn, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: "卸载只还原 Kimi Code 的桌面页面并删除补丁载荷，不会删除独立版自己的数据目录，也不会改动这个增强插件的设置。" }) }),
      /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
        /* @__PURE__ */ s.jsx(et, { variant: "primary", icon: "check", onClick: () => {
          g();
        }, busy: c.busy, children: "停用并卸载独立版 Monitor 补丁" }),
        /* @__PURE__ */ s.jsx(et, { variant: "quiet", onClick: o.reload, busy: o.loading, children: "重新检测" })
      ] }),
      /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "不确认也可以：增强插件保持停用，独立版继续工作，两边不会同时显示。" })
    ] }),
    c.error ? /* @__PURE__ */ s.jsx(
      Kt,
      {
        message: an(c.error),
        recovery: "独立版补丁没有被改动。排除原因后可以再次确认；这个操作可以安全重复。",
        onDismiss: c.clearError
      }
    ) : null,
    !m && d?.message ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: d.message }) : null,
    h?.detail ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: h.detail }) : null
  ] });
}
const Mu = "kimicode-plus.scheduler";
function Hl({
  title: a,
  subtitle: i,
  icon: o = "plugins",
  tone: c = "default",
  busy: d = !1,
  onClose: f,
  onConfirm: h,
  confirmDisabled: y = !1,
  dataAttr: m,
  children: g
}) {
  const w = _.useRef(null);
  return _.useEffect(() => {
    w.current?.focus({ preventScroll: !0 });
  }, []), _.useEffect(() => {
    const A = (k) => {
      if (k.key === "Escape") {
        d || (k.preventDefault(), f());
        return;
      }
      if (k.key === "Enter" && h && !d && !y) {
        const S = k.target, E = S?.tagName?.toUpperCase() ?? "";
        if (E === "TEXTAREA" || E === "BUTTON" || E === "A" || E === "INPUT" && S.type === "checkbox") return;
        k.preventDefault(), h();
      }
    };
    return window.addEventListener("keydown", A), () => window.removeEventListener("keydown", A);
  }, [d, y, f, h]), /* @__PURE__ */ s.jsx(
    "div",
    {
      className: "plugin-modal-backdrop",
      role: "presentation",
      onClick: (A) => {
        A.target === A.currentTarget && !d && f();
      },
      children: /* @__PURE__ */ s.jsxs(
        "div",
        {
          ref: w,
          className: "plugin-modal-card",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": a,
          tabIndex: -1,
          ...m,
          children: [
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-head", children: [
              /* @__PURE__ */ s.jsx("span", { className: `plugin-modal-icon ${c === "danger" ? "is-danger" : ""}`, "aria-hidden": "true", children: /* @__PURE__ */ s.jsx(Pe, { name: o, size: 17 }) }),
              /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-heading", children: [
                /* @__PURE__ */ s.jsx("h3", { children: a }),
                i ? /* @__PURE__ */ s.jsx("span", { className: "plugin-modal-sub", children: i }) : null
              ] })
            ] }),
            g
          ]
        }
      )
    }
  );
}
function Sk({ embedded: a = !1, host: i = null, onDetailChange: o }) {
  const c = Yl("plugins/list", () => gt.plugins.list()), d = Yl("plugins/updates", () => gt.plugins.updates()), [f, h] = _.useState(null), y = _.useRef(null), m = _.useRef(null), g = _.useRef(/* @__PURE__ */ new Map()), [w, A] = _.useState(null), [k, S] = _.useState("all"), [E, q] = _.useState("all"), [W, v] = _.useState(Xn.features), [j, R] = _.useState(!1), [x, B] = _.useState(!1), [M, G] = _.useState(!1), [F, de] = _.useState(""), [re, U] = _.useState(null), [J, se] = _.useState(null), [ce, ye] = _.useState([]), [L, Y] = _.useState(!1), [X, we] = _.useState(!1), [Re, C] = _.useState(null), [I, le] = _.useState(!1), [ee, $] = _.useState(!1), [ke, Oe] = _.useState(!1), [ie, He] = _.useState(null), [Fe, Je] = _.useState(!1), [kt, wn] = _.useState(!1), [Ct, Wt] = _.useState(null), Be = xl(), [pt, Un] = _.useState(!1), [ln, jn] = _.useState(null), [qt, N] = _.useState([]), z = _.useRef(/* @__PURE__ */ new Set()), Ae = _.useRef(0), [K, Ce] = _.useState(null), [Ne, Ee] = _.useState(Xn.updates), [Se, Ge] = _.useState(!1), [me, wt] = _.useState(null), [ze, Ke] = _.useState(null), [Gt, xt] = _.useState(!1), [ct, be] = _.useState(!1), [Ye, ot] = _.useState({ completed: 0, total: 0, name: "" }), [Te, ut] = _.useState(null), Dt = _.useRef(!1), [Tt, vn] = _.useState(null), [un, Mn] = _.useState(null), [sn, Ft] = _.useState(null), [Nn, st] = _.useState(null), Nt = (O, ne) => {
    A(
      ne ? { message: O, actionLabel: ne.label, onAction: ne.onClick } : { message: O }
    );
  };
  _.useEffect(() => {
    c.data && (Xn.list = c.data);
  }, [c.data]), _.useEffect(() => {
    d.data && (Xn.updates = d.data);
  }, [d.data]), _.useEffect(() => {
    if (!i) return;
    let O = !0;
    um(i).then((xe) => {
      O && (Xn.features = xe, v(xe));
    }).catch(() => {
    });
    const ne = i.subscribe("features", (xe) => {
      !O || !xe || typeof xe != "object" || typeof xe.multiSession == "boolean" && v((Ie) => {
        const at = {
          ...Ie ?? { planner: !1, multiSession: !1 },
          multiSession: xe.multiSession
        };
        return Xn.features = at, at;
      });
    });
    return () => {
      O = !1, ne();
    };
  }, [i]);
  const Sa = Be.busy || pt || j || !!ze || ct || !!Tt || qt.length > 0, rt = _.useRef(!1);
  rt.current = Sa;
  const kn = _.useRef(c.reload);
  kn.current = c.reload;
  const T = _.useRef(d.reload);
  T.current = d.reload;
  const te = _.useRef(null);
  te.current || (te.current = fk({
    isBusy: () => rt.current || z.current.size > 0,
    reloadPlugins: () => kn.current(),
    reloadUpdates: () => T.current()
  })), _.useEffect(() => {
    const O = te.current, ne = i?.subscribe("plugins", () => O.notify(!0)), xe = fo()?.subscribe?.(() => O.notify(!1));
    return () => {
      ne?.(), xe?.();
    };
  }, [i]), _.useEffect(() => {
    te.current?.flushIfIdle();
  }, [Sa, qt.length]);
  const oe = (O) => qt.includes(O), he = (O) => {
    z.current.add(O), N((ne) => ne.includes(O) ? ne : [...ne, O]);
  }, ve = (O) => {
    z.current.delete(O), N((ne) => ne.filter((xe) => xe !== O)), te.current?.flushIfIdle();
  };
  _.useEffect(() => {
    if (!w) return;
    const O = setTimeout(() => A(null), w.actionLabel ? 5200 : 3600);
    return () => clearTimeout(O);
  }, [w]);
  const De = c.data ?? Xn.list, _e = Ne ?? d.data ?? Xn.updates, Me = _e?.items ?? {}, Ve = ze !== null || ct, yt = _.useMemo(
    () => De?.items ?? [],
    [De?.items]
  ), fe = _.useMemo(() => yt.find((O) => O.id === f) ?? null, [yt, f]), bt = !!fe, At = J?.privilegedCapabilities ?? [], Ze = ce.some((O) => At.includes(O));
  _.useEffect(() => {
    o?.(bt);
  }, [bt, o]), _.useEffect(() => {
    if (bt) {
      let O = m.current;
      for (; O && !(O instanceof HTMLElement && (O.scrollTop > 0 && (O.scrollTop = 0), O.classList.contains("settings-dialog") || O.classList.contains("ui-dialog") || O.getAttribute("role") === "dialog")); )
        if (O.parentElement)
          O = O.parentElement;
        else {
          const ne = O.getRootNode?.();
          O = ne && "host" in ne ? ne.host : null;
        }
      m.current?.focus({ preventScroll: !0 });
    } else if (y.current) {
      const O = g.current.get(y.current);
      O?.scrollIntoView?.({ block: "nearest" }), O?.focus(), y.current = null;
    }
  }, [bt]);
  function Le(O) {
    y.current = O, $(!1), Oe(!1), Ft(null), st(null), h(O);
  }
  function Qe() {
    f && (y.current = f), $(!1), Oe(!1), Ft(null), st(null), h(null);
  }
  async function Xe() {
    if (!(Se || ze !== null || ct || Tt !== null)) {
      Ge(!0), wt(null), Ce(null);
      try {
        const O = await gt.plugins.checkUpdates();
        Xn.updates = O, Ee(O);
        const ne = Object.values(O.items ?? {}).filter(
          (Ie) => Ie.updateAvailable
        ).length, xe = Object.values(O.items ?? {}).filter(
          (Ie) => Ie.installed === !1 && Ie.installAvailable
        ).length;
        ne > 0 ? Nt(`发现 ${ne} 个官方扩展可在线更新。`) : xe > 0 ? Nt(`官方扩展目录已更新，共 ${xe} 项可按需安装。`) : Nt("当前官方扩展均已是最新版本。");
      } catch (O) {
        wt(an(O) || "无法检查扩展更新，请稍后重试。");
      } finally {
        Ge(!1);
      }
    }
  }
  async function dn(O) {
    if (!(!i || j)) {
      R(!0), Ce(null), st(null);
      try {
        const ne = W ?? await um(i).catch(() => ({ planner: !1, multiSession: !1 })), xe = await pv(i, { ...ne, multiSession: O });
        Xn.features = xe, v(xe), B(!1);
        const Ie = yn(Ui);
        Nt(
          O ? `已开启「${Ie.displayName}」，可在 ${Ie.entryHint} 使用` : `已关闭「${Ie.displayName}」。`
        );
      } catch (ne) {
        const xe = an(ne) || "切换会话并排失败，请稍后重试。";
        x ? st(xe) : Ce(xe);
      } finally {
        R(!1);
      }
    }
  }
  async function Ln(O) {
    if (!(Tt !== null || ze !== null || ct || Se || Be.busy || pt)) {
      vn(O.pluginId), Ce(null), wt(null), st(null), Be.clearError();
      try {
        let ne = O;
        if (!ne.installAvailable) {
          let Mt = await gt.plugins.updates().catch(() => null);
          Mt?.items?.[O.pluginId]?.installAvailable || (Mt = await gt.plugins.checkUpdates()), Mt && (Xn.updates = Mt, Ee(Mt), ne = Mt.items?.[O.pluginId] ?? ne);
        }
        if (!ne.installAvailable || !ne.canApply) {
          st(ne.cannotApplyReason || "无法获取已签名的官方扩展包，请检查网络后重试。");
          return;
        }
        let xe = await gt.plugins.installOfficial(ne.pluginId, {
          expectedVersion: ne.latestVersion,
          confirmCapabilities: !0,
          confirmPrivileged: !0
        }), Ie = !1;
        if (!xe.enabled && xe.state === "DISABLED" && xe.compatible !== !1)
          try {
            xe = await gt.plugins.enable(xe.id);
          } catch (Mt) {
            if (Em(Mt))
              Ie = !0;
            else
              throw Mt;
          }
        const at = await io();
        Mn(null), st(null);
        const tt = yn(xe.id, {
          name: xe.name,
          description: xe.description,
          category: xe.category ?? ne.category,
          entryHint: xe.entryHint ?? ne.entryHint
        });
        Ie || xe.state === "BLOCKED" ? Nt(
          `已安装「${tt.displayName}」，完成迁移确认后即可启用。`,
          { label: "查看详情", onClick: () => Le(xe.id) }
        ) : at ? Ce(`已安装「${tt.displayName}」，但界面同步失败：${at}`) : Nt(
          `已安装「${tt.displayName}」，可在 ${tt.entryHint} 使用`,
          xe.hasSettings ? { label: "打开设置", onClick: () => Le(xe.id) } : void 0
        ), c.reload();
        const Rt = await gt.plugins.updates().catch(() => null);
        Rt ? (Xn.updates = Rt, Ee(Rt)) : d.reload(), xe.enabled && await rn(xe);
      } catch (ne) {
        const xe = an(ne) || "官方扩展安装失败，请稍后重试。";
        st(xe);
      } finally {
        vn(null);
      }
    }
  }
  async function Jt(O, ne) {
    if (!(ze !== null || Se || Dt.current || z.current.has(O.id) || bt && f === O.id && Be.busy)) {
      Ke(O.id), Ce(null), wt(null), st(null), Be.clearError();
      try {
        const xe = await xn(O, ne);
        Ft(null), st(null);
        const Ie = yn(xe.id, xe);
        Nt(`已将「${Ie.displayName}」热更新到 v${xe.version}，无需重启 Kimi Code。`), await zt(), f === O.id && Yt.reload();
      } catch (xe) {
        const Ie = an(xe) || "扩展更新失败，已保持原版本。";
        st(Ie), f === O.id ? wt(Ie) : Ce(Ie);
      } finally {
        Ke(null);
      }
    }
  }
  async function xn(O, ne) {
    const xe = await gt.plugins.update(O.id, {
      expectedVersion: ne.latestVersion,
      confirmCapabilities: !0,
      confirmPrivileged: !0
    }), Ie = await io();
    if (Ie) throw new Error(`已更新到 v${xe.version}，但界面同步失败：${Ie}`);
    return await c.reload(), xe;
  }
  async function zt() {
    c.reload();
    const O = await gt.plugins.updates().catch(() => null);
    O ? (Xn.updates = O, Ee(O)) : d.reload();
  }
  async function An(O) {
    if (!(Dt.current || O.length === 0)) {
      Dt.current = !0, be(!0), ut(null), Ce(null), wt(null), st(null), Be.clearError();
      try {
        const ne = await lk(O, async ({ plugin: xe, update: Ie }) => {
          Ke(xe.id);
          try {
            await xn(xe, Ie);
          } finally {
            Ke(null);
          }
        }, (xe, Ie, at) => {
          ot({ completed: xe, total: Ie, name: at ? yn(at.plugin.id, at.plugin).displayName : "" });
        });
        ut(ne), xt(!1), await zt(), ne.failed.length === 0 ? Nt(`已完成 ${ne.succeeded.length} 个官方扩展更新，无需重启 Kimi Code。`) : ne.succeeded.length > 0 && Nt(`已更新 ${ne.succeeded.length} 个，${ne.failed.length} 个失败；失败原因见下方。`);
      } finally {
        Dt.current = !1, be(!1), Ke(null);
      }
    }
  }
  const Yt = Yl(
    `plugins/activity/${f ?? ""}`,
    async () => f ? (await gt.plugins.activity(f)).items : [],
    { enabled: !!f }
  );
  async function St() {
    Ae.current += 1, Un(!0), jn(null);
    try {
      jn(await io());
    } finally {
      Ae.current = Math.max(0, Ae.current - 1), Ae.current === 0 && Un(!1);
    }
  }
  async function rn(O) {
    if (!(!(O.id === Mu || (O.capabilities ?? []).includes("schedule:manage")) || !i))
      try {
        const xe = await i.request("attach.status");
        if (xe?.agent?.enabled) {
          He(null);
          return;
        }
        wn(!1), Wt(null), He({
          pluginName: O.name || O.id,
          platform: xe?.platform ?? "",
          autoAttachKind: xe?.autoAttachKind ?? "",
          available: xe?.available !== !1,
          unavailableReason: xe?.unavailableReason ?? "",
          dailyInstance: xe?.host?.dailyInstance === !0
        });
      } catch {
      }
  }
  async function Bn() {
    if (!(!i || !ie)) {
      Je(!0), Wt(null);
      try {
        await i.request("attach.enable", { allowDailyInstance: kt }), He(null), Nt("已开启「随 Kimi Code 自动接入」。Kimi Code 重启后定时任务将自动恢复接入并按时运行。"), typeof window < "u" && window.dispatchEvent(new CustomEvent("ekd:attach-changed"));
      } catch (O) {
        Wt(an(O) || "开启自动接入失败，请稍后在「状态与诊断」中重试。");
      } finally {
        Je(!1);
      }
    }
  }
  async function fn(O) {
    await St();
    const ne = yn(O.id, O);
    Nt(`「${ne.displayName}」现在${Ru[O.state] ?? _u(O.state)}。`), c.reload(), Yt.reload();
  }
  async function en(O, ne, xe) {
    if (Dt.current) return;
    if (ne === "uninstall") {
      if (await Be.run(() => gt.plugins.uninstall(O, xe))) {
        await St(), Oe(!1), h(null), Nt(
          xe?.deleteData ? "增强插件及其本地数据已卸载并删除。" : "增强插件已卸载，相关任务数据已保留。"
        ), c.reload();
        const tt = await gt.plugins.updates().catch(() => null);
        tt ? (Xn.updates = tt, Ee(tt)) : d.reload();
      }
      return;
    }
    const Ie = await Be.run(() => ne === "enable" ? gt.plugins.enable(O) : gt.plugins.disable(O));
    if (Ie && "state" in Ie) {
      he(O);
      try {
        await fn(Ie);
      } finally {
        ve(O);
      }
      ne === "enable" ? await rn(Ie) : O === Mu && He(null);
    }
  }
  async function Xl(O, ne) {
    if (!(Dt.current || !uk({ pluginId: O.id, quickBusyIds: z.current, updatingPluginId: ze }))) {
      Ce(null), he(O.id);
      try {
        const xe = ne ? await gt.plugins.enable(O.id) : await gt.plugins.disable(O.id);
        if (await fn(xe), ne && xe.state === "BLOCKED") {
          const Ie = yn(xe.id, xe);
          Nt(`「${Ie.displayName}」被门禁拦截，已打开详情页查看原因。`), Le(O.id);
          return;
        }
        ne ? await rn(xe) : O.id === Mu && He(null);
      } catch (xe) {
        if (Em(xe)) {
          const Ie = yn(O.id, O);
          Nt(`「${Ie.displayName}」需要先完成独立版迁移，已打开详情页。`), Le(O.id), c.reload();
        } else
          Ce(an(xe));
      } finally {
        ve(O.id);
      }
    }
  }
  function Us() {
    G(!1), de(""), se(null), ye([]), Y(!1), le(!1), U(null), Be.clearError();
  }
  async function Zl(O) {
    if (!(!i || Re || X)) {
      C(O), U(null);
      try {
        let ne;
        if (O === "directory")
          ne = (await i.request("host.pickDirectory", { title: "选择增强插件文件夹" }))?.path;
        else {
          const xe = await i.request("host.pickFiles", { title: "选择增强插件 .zip 包", filters: [{ name: "ZIP 插件包", extensions: ["zip"] }], single: !0 });
          ne = (xe?.find((Ie) => /\.zip$/i.test(Ie.name || Ie.path)) ?? xe?.[0])?.path;
        }
        ne && de(ne);
      } catch (ne) {
        U(an(ne) || "无法打开文件选择器，请手动输入路径。");
      } finally {
        C(null);
      }
    }
  }
  async function Bs() {
    if (!(X || Re)) {
      if (Be.clearError(), le(!1), U(null), se(null), ye([]), !F.trim()) {
        U("请填写增强插件文件夹或 zip 的完整路径。");
        return;
      }
      we(!0);
      try {
        const O = await gt.plugins.preview(F.trim());
        se(O), ye(L ? [] : O.capabilities);
      } catch (O) {
        U(an(O) || "无法读取这个增强插件包。");
      } finally {
        we(!1);
      }
    }
  }
  async function Ql() {
    if (!J || Be.busy || Ze && !I) return;
    U(null);
    const O = await Be.run(async () => {
      try {
        return await gt.installPlugin(F.trim(), J.packageDigest, ce, Ze ? !0 : void 0);
      } catch (ne) {
        throw ne instanceof pa && ne.code === "PLUGIN_PACKAGE_CHANGED" && (se(null), ye([]), le(!1), Y(!0)), ne;
      }
    });
    O && "state" in O && (await St(), Us(), Le(O.id), Nt(`已安装「${O.name}」。增强插件保持停用，可以从详情页启用。`), c.reload());
  }
  async function qi(O) {
    const ne = await Be.run(() => gt.plugins.forceEnable(O));
    ne && "state" in ne && (await St(), $(!1), Nt(`「${ne.name || ne.id}」已强制启用。它未在当前宿主版本验证。`), c.reload(), Yt.reload(), await rn(ne));
  }
  async function In(O) {
    const ne = await Be.run(() => gt.plugins.restore(O));
    if (ne && "state" in ne) {
      await St();
      const xe = yn(ne.id, ne);
      Nt(`官方扩展「${xe.displayName}」已恢复，保持停用。`), c.reload(), Yt.reload();
    }
  }
  const Zn = !!De?.safeMode, Pl = ln ? /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
    /* @__PURE__ */ s.jsx(
      Kt,
      {
        title: "侧栏尚未同步",
        message: ln,
        recovery: "核心已保存这次变更。重试只刷新增强插件界面，不会重复写入。"
      }
    ),
    /* @__PURE__ */ s.jsx(et, { icon: "refresh", onClick: () => {
      St();
    }, busy: pt, children: "重新同步侧栏" })
  ] }) : null, Sl = w ? /* @__PURE__ */ s.jsxs("div", { className: "save-flash plugin-toast", role: "status", "data-ekd-plugin-toast": "true", children: [
    /* @__PURE__ */ s.jsxs("span", { className: "plugin-toast-copy", children: [
      /* @__PURE__ */ s.jsx(Pe, { name: "check", size: 15 }),
      /* @__PURE__ */ s.jsx("span", { children: w.message })
    ] }),
    w.actionLabel && w.onAction ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "plugin-toast-link", onClick: w.onAction, children: w.actionLabel }) : null
  ] }) : null, wa = ie ? /* @__PURE__ */ s.jsxs(
    Hl,
    {
      title: "建议开启自动接入",
      subtitle: "定时任务后台运行",
      icon: "clock",
      busy: Fe,
      onClose: () => He(null),
      onConfirm: ie.available && (!ie.dailyInstance || kt) ? () => {
        Bn();
      } : void 0,
      dataAttr: { "data-ekd-autoattach-prompt": "true" },
      children: [
        /* @__PURE__ */ s.jsxs("p", { className: "plugin-modal-desc", children: [
          "已启用「",
          ie.pluginName,
          "」，但当前未开启",
          ie.autoAttachKind === "windows_launcher" || ie.platform === "windows" ? " Windows 登录后自动接入" : " macOS 登录后自动接入",
          "。如果不开启，Kimi Code 重启后，定时任务要等您手动重新接入才会运行。"
        ] }),
        ie.platform === "windows" ? /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-desc", children: "本地修改版会同时开启增强核心异常退出自动恢复，每分钟检查一次。可在「状态与诊断」单独关闭。" }) : null,
        ie.dailyInstance ? /* @__PURE__ */ s.jsxs("label", { className: "capability-choice", children: [
          /* @__PURE__ */ s.jsx(
            "input",
            {
              type: "checkbox",
              checked: kt,
              onChange: (O) => wn(O.target.checked)
            }
          ),
          /* @__PURE__ */ s.jsx("span", { children: "我知道开启后会接入当前日常 Kimi Code 客户端界面" })
        ] }) : null,
        !ie.available && ie.unavailableReason ? /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-trust", children: ie.unavailableReason }) : null,
        Ct ? /* @__PURE__ */ s.jsx(Kt, { message: Ct, onDismiss: () => Wt(null) }) : null,
        /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-actions", children: [
          /* @__PURE__ */ s.jsx(et, { variant: "quiet", onClick: () => He(null), disabled: Fe, children: "暂不开启" }),
          ie.available ? /* @__PURE__ */ s.jsx(
            et,
            {
              variant: "primary",
              icon: "check",
              onClick: () => {
                Bn();
              },
              busy: Fe,
              disabled: ie.dailyInstance && !kt,
              children: "立即开启"
            }
          ) : null
        ] })
      ]
    }
  ) : null, Is = sn ? (() => {
    const O = yt.find((xe) => xe.id === sn) ?? null, ne = Me[sn] ?? null;
    return O && ne && ne.updateAvailable ? { plugin: O, update: ne } : null;
  })() : null, Hs = Is ? (() => {
    const { plugin: O, update: ne } = Is, xe = yn(O.id, {
      name: O.name,
      description: O.description,
      category: O.category ?? ne.category,
      entryHint: O.entryHint ?? ne.entryHint
    }), Ie = ze === O.id, at = ne.releaseNotes?.trim() || "";
    return /* @__PURE__ */ s.jsxs(
      Hl,
      {
        title: `更新「${xe.displayName}」`,
        subtitle: `v${O.version} → v${ne.latestVersion}`,
        icon: xe.icon,
        busy: Ie,
        onClose: () => {
          Ft(null), st(null);
        },
        onConfirm: ne.canApply ? () => {
          Jt(O, ne);
        } : void 0,
        confirmDisabled: !ne.canApply || Ie,
        dataAttr: { "data-ekd-official-update-modal": O.id },
        children: [
          at ? /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-notes", children: at }) : null,
          !ne.canApply && ne.cannotApplyReason ? /* @__PURE__ */ s.jsx(Rn, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: ne.cannotApplyReason }) }) : null,
          Nn ? /* @__PURE__ */ s.jsx(Kt, { message: Nn, onDismiss: () => st(null) }) : null,
          /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-trust", children: "更新会保留现有配置与本地数据，热更新立即生效，无需重启 Kimi Code。" }),
          /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-actions", children: [
            /* @__PURE__ */ s.jsx(
              et,
              {
                variant: "quiet",
                onClick: () => {
                  Ft(null), st(null);
                },
                disabled: Ie,
                children: "取消"
              }
            ),
            /* @__PURE__ */ s.jsx(
              et,
              {
                variant: "primary",
                icon: "download",
                onClick: () => {
                  Jt(O, ne);
                },
                busy: Ie,
                disabled: !ne.canApply || Ie,
                children: Ie ? "更新中…" : "确认更新"
              }
            )
          ] })
        ]
      }
    );
  })() : null;
  if (fe && fe.state === "UNINSTALLED") {
    const O = yn(fe.id, fe);
    return /* @__PURE__ */ s.jsxs("div", { className: a ? "ekds-plugins ekds-subpage" : "page", "data-ekd-plugin-detail": fe.id, children: [
      /* @__PURE__ */ s.jsxs("button", { type: "button", className: "ekds-back", ref: m, onClick: Qe, children: [
        /* @__PURE__ */ s.jsx(Pe, { name: "arrowRight", size: 14 }),
        "返回增强插件"
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "plugins-detail-head", children: [
        /* @__PURE__ */ s.jsxs("div", { className: "plugins-detail-title", children: [
          /* @__PURE__ */ s.jsx("h2", { children: O.displayName }),
          /* @__PURE__ */ s.jsxs("span", { className: "num", children: [
            fe.id,
            " · v",
            fe.version
          ] })
        ] }),
        /* @__PURE__ */ s.jsx(dm, { state: fe.state, tone: xm(fe.state), label: Ru[fe.state] ?? _u(fe.state) })
      ] }),
      Sl,
      Pl,
      Be.error ? /* @__PURE__ */ s.jsx(Kt, { message: an(Be.error), recovery: Kl(Be.error), onDismiss: Be.clearError }) : null,
      /* @__PURE__ */ s.jsxs(Ya, { title: "已卸载的官方扩展", children: [
        /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "该扩展已被卸载。你可以恢复并重新启用，或返回目录重新安装最新版本。" }),
        /* @__PURE__ */ s.jsx(et, { icon: "refresh", onClick: () => {
          In(fe.id);
        }, busy: Be.busy || pt, children: "恢复官方扩展" })
      ] })
    ] });
  }
  if (fe) {
    const O = fe.capabilities ?? [], ne = fe.privilegedCapabilities ?? [], xe = (fe.declaredCapabilities ?? []).filter(($t) => !O.includes($t)), Ie = O.includes("schedule:manage") || (fe.declaredCapabilities ?? []).includes("schedule:manage"), at = Me[fe.id], tt = !!at?.updateAvailable, Rt = ze === fe.id, Mt = yn(fe.id, {
      name: fe.name,
      description: fe.description,
      category: fe.category ?? at?.category,
      entryHint: fe.entryHint ?? at?.entryHint
    });
    return /* @__PURE__ */ s.jsxs("div", { className: a ? "ekds-plugins ekds-subpage" : "page", "data-ekd-plugin-detail": fe.id, children: [
      /* @__PURE__ */ s.jsxs("button", { type: "button", className: "ekds-back", ref: m, onClick: Qe, children: [
        /* @__PURE__ */ s.jsx(Pe, { name: "arrowRight", size: 14 }),
        "返回增强插件"
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "plugins-detail-head", children: [
        /* @__PURE__ */ s.jsxs("div", { className: "plugins-detail-identity", children: [
          /* @__PURE__ */ s.jsx("span", { className: "plugin-glyph", "aria-hidden": "true", children: /* @__PURE__ */ s.jsx(Pe, { name: fe.state === "CORRUPT" || fe.state === "FAULTED" ? "alert" : Mt.icon, size: 18 }) }),
          /* @__PURE__ */ s.jsxs("div", { className: "plugins-detail-title", children: [
            /* @__PURE__ */ s.jsxs("div", { className: "plugins-detail-title-row", children: [
              /* @__PURE__ */ s.jsx("h2", { children: Mt.displayName }),
              /* @__PURE__ */ s.jsx(dm, { state: fe.state, tone: xm(fe.state), label: Ru[fe.state] ?? _u(fe.state) })
            ] }),
            /* @__PURE__ */ s.jsxs("span", { className: "num", children: [
              "v",
              fe.version,
              " · ",
              fe.source === "BUNDLED" ? "官方签名" : "本地安装",
              " · ",
              fe.id
            ] })
          ] })
        ] }),
        /* @__PURE__ */ s.jsxs("div", { className: "plugins-detail-header-actions", children: [
          fe.source === "BUNDLED" ? /* @__PURE__ */ s.jsx(
            et,
            {
              icon: "refresh",
              variant: "quiet",
              onClick: () => {
                Xe();
              },
              busy: Se,
              disabled: ze !== null || Be.busy,
              children: "检查更新"
            }
          ) : null,
          fe.enabled ? /* @__PURE__ */ s.jsx(et, { icon: "power", onClick: () => {
            en(fe.id, "disable");
          }, busy: Be.busy || oe(fe.id), disabled: Rt, children: "停用增强插件" }) : /* @__PURE__ */ s.jsx(
            et,
            {
              variant: "primary",
              icon: "power",
              onClick: () => {
                en(fe.id, "enable");
              },
              busy: Be.busy || oe(fe.id),
              disabled: Zn || Rt,
              children: "启用增强插件"
            }
          ),
          !fe.enabled && !fe.compatible ? /* @__PURE__ */ s.jsx(et, { icon: "alert", onClick: () => $(!0), busy: Be.busy || oe(fe.id), disabled: Zn || Rt, children: "强制启用" }) : null
        ] })
      ] }),
      Mt.shortDescription ? /* @__PURE__ */ s.jsx("p", { className: "plugins-detail-desc", children: fe.description || Mt.shortDescription }) : null,
      /* @__PURE__ */ s.jsxs("div", { className: "plugin-detail-entry", "data-ekd-plugin-entry-guide": "true", children: [
        /* @__PURE__ */ s.jsx("strong", { children: "在哪里用" }),
        /* @__PURE__ */ s.jsx("span", { children: Mt.entryHint })
      ] }),
      Sl,
      wa,
      Hs,
      Pl,
      me ? /* @__PURE__ */ s.jsx(Kt, { message: me, onDismiss: () => wt(null) }) : null,
      Be.error ? /* @__PURE__ */ s.jsx(Kt, { message: an(Be.error), recovery: Kl(Be.error), onDismiss: Be.clearError }) : null,
      tt && at ? /* @__PURE__ */ s.jsxs("section", { className: "plugin-update-card", "aria-label": "官方扩展更新", "data-ekd-plugin-update": fe.id, children: [
        /* @__PURE__ */ s.jsxs("div", { className: "plugin-update-head", children: [
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsxs("strong", { children: [
              "发现新版本 v",
              at.latestVersion
            ] }),
            /* @__PURE__ */ s.jsxs("span", { className: "plugin-update-meta num", children: [
              "v",
              fe.version,
              " → v",
              at.latestVersion,
              at.archiveBytes ? ` · ${Qv(at.archiveBytes)}` : "",
              at.publishedAt ? ` · ${Rs(at.publishedAt)}` : ""
            ] })
          ] }),
          at.canApply ? /* @__PURE__ */ s.jsx(
            et,
            {
              variant: "primary",
              icon: "download",
              onClick: () => {
                st(null), Ft(fe.id);
              },
              busy: Rt,
              disabled: Ve || Se || Be.busy || oe(fe.id),
              children: Rt ? "正在更新…" : `更新到 v${at.latestVersion}`
            }
          ) : null
        ] }),
        at.releaseNotes ? /* @__PURE__ */ s.jsx("p", { className: "plugin-update-notes", children: at.releaseNotes }) : null,
        !at.canApply && at.cannotApplyReason ? /* @__PURE__ */ s.jsx(Rn, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: at.cannotApplyReason }) }) : null
      ] }) : null,
      fe.error ? /* @__PURE__ */ s.jsx(gk, { reason: fe.error }) : null,
      fe.platformLimitations?.length ? /* @__PURE__ */ s.jsx(Nm, { host: i }) : null,
      !fe.enabled && !fe.compatible ? /* @__PURE__ */ s.jsx(Rn, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: "这个增强插件没有声明当前宿主版本，默认不会启用。强制启用后它会以未验证状态运行。" }) }) : null,
      ee ? /* @__PURE__ */ s.jsxs(
        Hl,
        {
          title: "确认强制启用",
          subtitle: Mt.displayName,
          icon: "alert",
          tone: "danger",
          busy: Be.busy || pt,
          onClose: () => $(!1),
          onConfirm: () => {
            qi(fe.id);
          },
          dataAttr: { "data-ekd-force-enable-modal": fe.id },
          children: [
            /* @__PURE__ */ s.jsxs("p", { className: "plugin-modal-desc", children: [
              "强制启用「",
              Mt.displayName,
              "」意味着让一个尚未在当前宿主版本验证的增强插件运行，它可能读取你的会话内容。确认继续？"
            ] }),
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-actions", children: [
              /* @__PURE__ */ s.jsx(et, { variant: "quiet", onClick: () => $(!1), disabled: Be.busy || pt, children: "取消" }),
              /* @__PURE__ */ s.jsx(et, { variant: "danger", icon: "check", onClick: () => {
                qi(fe.id);
              }, busy: Be.busy || pt, children: "确认强制启用" })
            ] })
          ]
        }
      ) : null,
      fe.id === rk ? /* @__PURE__ */ s.jsx(kk, { pluginEnabled: fe.enabled, onMigrated: () => c.reload() }) : null,
      fe.id === ok ? /* @__PURE__ */ s.jsx(xk, { show: !fe.enabled || fe.state === "BLOCKED", onMigrated: () => c.reload() }) : null,
      fe.hasSettings && fe.enabled ? /* @__PURE__ */ s.jsx(yk, { plugin: fe, onRevisionMismatch: () => c.reload() }) : null,
      fe.hasSettings && !fe.enabled ? /* @__PURE__ */ s.jsxs("div", { className: "plugin-settings-disabled", children: [
        /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "启用增强插件后即可在这里调整配置。" }),
        /* @__PURE__ */ s.jsx(
          et,
          {
            variant: "primary",
            icon: "power",
            onClick: () => {
              en(fe.id, "enable");
            },
            busy: Be.busy || pt,
            disabled: Zn,
            children: "立即启用"
          }
        )
      ] }) : null,
      /* @__PURE__ */ s.jsx(Kv, { plugin: fe }),
      /* @__PURE__ */ s.jsxs("div", { className: "plugin-details-stack", children: [
        /* @__PURE__ */ s.jsxs("details", { className: "plugin-details-disclosure", children: [
          /* @__PURE__ */ s.jsxs("summary", { children: [
            /* @__PURE__ */ s.jsx("span", { children: "权限与能力" }),
            /* @__PURE__ */ s.jsxs("span", { className: "plugin-disclosure-meta", children: [
              /* @__PURE__ */ s.jsxs("span", { className: "num", children: [
                O.length,
                " 项",
                xe.length > 0 ? ` · ${xe.length} 项未授权` : ""
              ] }),
              /* @__PURE__ */ s.jsx(Pe, { name: "chevronDown", size: 14, className: "plugin-disclosure-chevron" })
            ] })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { className: "plugin-details-body", children: [
            O.length === 0 ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "这个增强插件没有获得任何能力，只能显示自己的界面。" }) : /* @__PURE__ */ s.jsx("ul", { className: "capability-list", children: O.map(($t) => {
              const Qn = ro($t);
              return /* @__PURE__ */ s.jsxs("li", { children: [
                /* @__PURE__ */ s.jsx(Pe, { name: "check", size: 14 }),
                /* @__PURE__ */ s.jsxs("div", { children: [
                  /* @__PURE__ */ s.jsx(wm, { name: $t, privileged: ne }),
                  /* @__PURE__ */ s.jsx("p", { children: Qn.detail }),
                  /* @__PURE__ */ s.jsx(Du, { name: $t, limitations: fe.platformLimitations })
                ] })
              ] }, $t);
            }) }),
            xe.length > 0 ? /* @__PURE__ */ s.jsxs(Rn, { tone: "warn", children: [
              /* @__PURE__ */ s.jsxs("p", { children: [
                "当前不可用的能力",
                xe.map(($t, Qn) => /* @__PURE__ */ s.jsxs("span", { children: [
                  Qn === 0 ? " · " : "、",
                  ro($t).title,
                  ne.includes($t) ? "（高权限）" : ""
                ] }, $t)),
                "。"
              ] }),
              xe.map(($t) => /* @__PURE__ */ s.jsx(Du, { name: $t, limitations: fe.platformLimitations }, $t))
            ] }) : null
          ] })
        ] }),
        /* @__PURE__ */ s.jsxs("details", { className: "plugin-details-disclosure", children: [
          /* @__PURE__ */ s.jsxs("summary", { children: [
            /* @__PURE__ */ s.jsx("span", { children: "插件信息与开源许可" }),
            /* @__PURE__ */ s.jsxs("span", { className: "plugin-disclosure-meta", children: [
              /* @__PURE__ */ s.jsx("span", { className: "num", children: fe.license || "未声明" }),
              /* @__PURE__ */ s.jsx(Pe, { name: "chevronDown", size: 14, className: "plugin-disclosure-chevron" })
            ] })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { className: "plugin-details-body", children: [
            /* @__PURE__ */ s.jsxs("dl", { className: "rail-facts", children: [
              /* @__PURE__ */ s.jsxs("div", { children: [
                /* @__PURE__ */ s.jsx("dt", { children: "作者" }),
                /* @__PURE__ */ s.jsx("dd", { children: fe.author || "未声明" })
              ] }),
              fe.apiVersion ? /* @__PURE__ */ s.jsxs("div", { children: [
                /* @__PURE__ */ s.jsx("dt", { children: "插件 API" }),
                /* @__PURE__ */ s.jsxs("dd", { className: "num", children: [
                  "v",
                  fe.apiVersion
                ] })
              ] }) : null,
              /* @__PURE__ */ s.jsxs("div", { children: [
                /* @__PURE__ */ s.jsx("dt", { children: "来源" }),
                /* @__PURE__ */ s.jsx("dd", { children: fe.source === "BUNDLED" ? fe.official ? "官方签名发布，完整性已校验" : "官方目录" : "本地安装" })
              ] }),
              /* @__PURE__ */ s.jsxs("div", { children: [
                /* @__PURE__ */ s.jsx("dt", { children: "许可证" }),
                /* @__PURE__ */ s.jsx("dd", { children: fe.license || "未声明" })
              ] }),
              /* @__PURE__ */ s.jsxs("div", { children: [
                /* @__PURE__ */ s.jsx("dt", { children: "适用宿主" }),
                /* @__PURE__ */ s.jsx("dd", { className: "num", children: (fe.hostVersions ?? []).join(", ") || "未声明" })
              ] }),
              /* @__PURE__ */ s.jsxs("div", { children: [
                /* @__PURE__ */ s.jsx("dt", { children: "版本检验" }),
                /* @__PURE__ */ s.jsx("dd", { children: fe.compatible ? "通过" : "未在此版本验证" })
              ] }),
              fe.updatedAt ? /* @__PURE__ */ s.jsxs("div", { children: [
                /* @__PURE__ */ s.jsx("dt", { children: "最近变化" }),
                /* @__PURE__ */ s.jsx("dd", { className: "num", children: Rs(fe.updatedAt) })
              ] }) : null
            ] }),
            /* @__PURE__ */ s.jsx(Am, { upstream: fe }),
            /* @__PURE__ */ s.jsx(ik, { plugin: fe }, `${fe.id}/${fe.installedAt ?? ""}/${fe.version}/${fe.updatedAt ?? ""}`)
          ] })
        ] }),
        /* @__PURE__ */ s.jsxs("details", { className: "plugin-details-disclosure", children: [
          /* @__PURE__ */ s.jsxs("summary", { children: [
            /* @__PURE__ */ s.jsx("span", { children: "活动记录" }),
            /* @__PURE__ */ s.jsxs("span", { className: "plugin-disclosure-meta", children: [
              /* @__PURE__ */ s.jsxs("span", { className: "num", children: [
                Yt.data?.length ?? 0,
                " 条"
              ] }),
              /* @__PURE__ */ s.jsx(Pe, { name: "chevronDown", size: 14, className: "plugin-disclosure-chevron" })
            ] })
          ] }),
          /* @__PURE__ */ s.jsx("div", { className: "plugin-details-body", children: Yt.loading ? /* @__PURE__ */ s.jsx(Ii, { rows: 3, cols: 3 }) : Yt.error ? /* @__PURE__ */ s.jsx(km, { error: Yt.error }) : (Yt.data ?? []).length === 0 ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "还没有记录。启用、停用和增强插件发起的动作都会记录在这里。" }) : /* @__PURE__ */ s.jsx("ul", { className: "activity-list", children: (Yt.data ?? []).map(($t) => /* @__PURE__ */ s.jsxs("li", { children: [
            /* @__PURE__ */ s.jsx("span", { className: "num", children: Rs($t.at) }),
            /* @__PURE__ */ s.jsx(id, { tone: "neutral", children: pk[$t.kind] ?? $t.kind }),
            /* @__PURE__ */ s.jsx("span", { children: $t.detail })
          ] }, $t.id)) }) })
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "plugin-danger-bar", children: [
        /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "卸载会删除扩展文件及其本地数据；官方扩展卸载后可随时在目录中重新安装。" }),
        /* @__PURE__ */ s.jsx(
          et,
          {
            variant: "danger",
            icon: "trash",
            onClick: () => Oe(!0),
            busy: Be.busy || pt,
            disabled: Rt,
            children: "卸载"
          }
        )
      ] }),
      ke ? /* @__PURE__ */ s.jsxs(
        Hl,
        {
          title: `卸载「${Mt.displayName}」`,
          subtitle: "此操作不可撤销",
          icon: "trash",
          tone: "danger",
          busy: Be.busy || pt,
          onClose: () => Oe(!1),
          dataAttr: { "data-ekd-uninstall-modal": fe.id },
          children: [
            /* @__PURE__ */ s.jsxs("p", { className: "plugin-modal-desc", children: [
              "卸载会删除「",
              Mt.displayName,
              "」的扩展文件及其本地数据。",
              Ie ? "该扩展创建的定时任务也可选择保留或一并删除。" : ""
            ] }),
            /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-trust", children: "官方扩展卸载后不会自动恢复，需要时可随时从插件目录重新安装。" }),
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-actions", children: [
              /* @__PURE__ */ s.jsx(et, { variant: "quiet", onClick: () => Oe(!1), disabled: Be.busy || pt, children: "取消" }),
              Ie ? /* @__PURE__ */ s.jsx(
                et,
                {
                  onClick: () => {
                    en(fe.id, "uninstall", { deleteData: !1 });
                  },
                  busy: Be.busy || pt,
                  disabled: Rt,
                  children: "仅卸载，保留任务"
                }
              ) : null,
              /* @__PURE__ */ s.jsx(
                et,
                {
                  variant: "danger",
                  icon: "trash",
                  onClick: () => {
                    en(fe.id, "uninstall", { deleteData: !0 });
                  },
                  busy: Be.busy || pt,
                  disabled: Rt,
                  children: Ie ? "卸载并删除任务数据" : "确认卸载"
                }
              )
            ] })
          ]
        }
      ) : null
    ] });
  }
  const Na = !De && !c.error || !_e && !d.error, Gi = Object.values(Me).filter((O) => O.updateAvailable).length, aa = ak(yt, Me), qs = Object.values(Me).filter((O) => O.updateAvailable && !O.canApply).length, Ka = nk({
    installedPlugins: yt,
    updateItems: Me,
    multiSessionEnabled: W?.multiSession === !0,
    statusFilter: k,
    categoryFilter: E
  }), Hn = un ? Me[un] ?? null : null;
  function Vi(O) {
    if (O.kind === "installed-plugin") {
      const { plugin: tt, meta: Rt, update: Mt } = O, $t = !!Mt?.updateAvailable, Qn = tt.state === "FAULTED" || tt.state === "CORRUPT" || tt.state === "BLOCKED", la = ze === tt.id, wl = Qn ? { label: "异常", tone: "error" } : $t ? { label: "可更新", tone: "update" } : null;
      return /* @__PURE__ */ s.jsxs(
        "li",
        {
          ref: (Qt) => {
            Qt ? g.current.set(tt.id, Qt) : g.current.delete(tt.id);
          },
          className: `plugin-card is-clickable ${tt.enabled ? "is-enabled" : ""} ${Qn ? "is-faulted" : ""}`,
          "data-ekd-plugin-card": tt.id,
          "data-ekd-card-state": "installed",
          tabIndex: 0,
          onClick: () => Le(tt.id),
          onKeyDown: (Qt) => {
            Qt.target === Qt.currentTarget && (Qt.key === "Enter" || Qt.key === " ") && (Qt.preventDefault(), Le(tt.id));
          },
          children: [
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-top", children: [
              /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-title-wrap", children: [
                /* @__PURE__ */ s.jsx("span", { className: "plugin-card-icon", "aria-hidden": "true", children: /* @__PURE__ */ s.jsx(Pe, { name: Qn ? "alert" : Rt.icon, size: 15 }) }),
                /* @__PURE__ */ s.jsx("strong", { className: "plugin-card-name", title: Rt.displayName, children: Rt.displayName }),
                wl ? /* @__PURE__ */ s.jsx("span", { className: `plugin-card-badge is-${wl.tone}`, children: wl.label }) : null
              ] }),
              /* @__PURE__ */ s.jsx(
                "div",
                {
                  className: "plugin-card-control",
                  onClick: (Qt) => Qt.stopPropagation(),
                  onKeyDown: (Qt) => Qt.stopPropagation(),
                  children: ck(tt) ? /* @__PURE__ */ s.jsx(
                    $l,
                    {
                      hideLabel: !0,
                      label: tt.enabled ? `停用「${Rt.displayName}」` : `启用「${Rt.displayName}」`,
                      checked: !!tt.enabled,
                      disabled: dk({
                        pluginId: tt.id,
                        enabled: !!tt.enabled,
                        safeMode: Zn,
                        quickBusyIds: qt,
                        updatingPluginId: ze ?? Tt ?? (ct ? "batch" : null),
                        detailBusyForPlugin: bt && f === tt.id && Be.busy
                      }),
                      onChange: (Qt) => {
                        Xl(tt, Qt);
                      }
                    }
                  ) : /* @__PURE__ */ s.jsx(
                    "button",
                    {
                      type: "button",
                      className: "plugin-card-action",
                      onClick: () => Le(tt.id),
                      children: "查看"
                    }
                  )
                }
              )
            ] }),
            /* @__PURE__ */ s.jsx("p", { className: "plugin-card-desc", title: Rt.shortDescription, children: Rt.shortDescription }),
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-foot", children: [
              /* @__PURE__ */ s.jsxs("span", { className: "plugin-card-entry", title: `入口：${Rt.entryHint}`, children: [
                "入口：",
                Rt.entryHint
              ] }),
              $t && Mt ? /* @__PURE__ */ s.jsx(
                "button",
                {
                  type: "button",
                  className: "plugin-card-link is-update",
                  disabled: la || Ve || Tt !== null,
                  onClick: (Qt) => {
                    Qt.stopPropagation(), st(null), Ft(tt.id);
                  },
                  children: la ? "更新中…" : `更新 v${Mt.latestVersion}`
                }
              ) : tt.hasSettings ? /* @__PURE__ */ s.jsx(
                "button",
                {
                  type: "button",
                  className: "plugin-card-link",
                  onClick: (Qt) => {
                    Qt.stopPropagation(), Le(tt.id);
                  },
                  children: "设置 ›"
                }
              ) : null
            ] })
          ]
        },
        O.id
      );
    }
    if (O.kind === "builtin-feature") {
      const { meta: tt, enabled: Rt } = O;
      return /* @__PURE__ */ s.jsxs(
        "li",
        {
          className: `plugin-card ${Rt ? "is-enabled" : ""}`,
          "data-ekd-plugin-card": O.id,
          "data-ekd-card-state": Rt ? "installed" : "available",
          children: [
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-top", children: [
              /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-title-wrap", children: [
                /* @__PURE__ */ s.jsx("span", { className: "plugin-card-icon", "aria-hidden": "true", children: /* @__PURE__ */ s.jsx(Pe, { name: tt.icon, size: 15 }) }),
                /* @__PURE__ */ s.jsx("strong", { className: "plugin-card-name", title: tt.displayName, children: tt.displayName })
              ] }),
              /* @__PURE__ */ s.jsx("div", { className: "plugin-card-control", children: Rt ? /* @__PURE__ */ s.jsx(
                $l,
                {
                  hideLabel: !0,
                  label: "关闭「会话并排」",
                  checked: !0,
                  disabled: !i || j,
                  onChange: (Mt) => {
                    dn(Mt);
                  }
                }
              ) : /* @__PURE__ */ s.jsx(
                "button",
                {
                  type: "button",
                  className: "plugin-card-action",
                  disabled: !i || j,
                  title: i ? "开启会话并排" : "请在 Kimi Code 桌面端开启",
                  onClick: () => {
                    st(null), B(!0);
                  },
                  children: j ? "开启中…" : "开启"
                }
              ) })
            ] }),
            /* @__PURE__ */ s.jsx("p", { className: "plugin-card-desc", title: tt.shortDescription, children: tt.shortDescription }),
            /* @__PURE__ */ s.jsx("div", { className: "plugin-card-foot", children: /* @__PURE__ */ s.jsxs("span", { className: "plugin-card-entry", title: `入口：${tt.entryHint}`, children: [
              "入口：",
              tt.entryHint
            ] }) })
          ]
        },
        O.id
      );
    }
    const { update: ne, meta: xe } = O, Ie = tk(ne, _e?.state), at = Tt === ne.pluginId;
    return /* @__PURE__ */ s.jsxs(
      "li",
      {
        className: "plugin-card",
        "data-ekd-plugin-card": ne.pluginId,
        "data-ekd-catalog-plugin": ne.pluginId,
        "data-ekd-card-state": "available",
        "data-ekd-catalog-installable": Ie.blocked ? "false" : "true",
        children: [
          /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-top", children: [
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-title-wrap", children: [
              /* @__PURE__ */ s.jsx("span", { className: "plugin-card-icon", "aria-hidden": "true", children: /* @__PURE__ */ s.jsx(Pe, { name: xe.icon, size: 15 }) }),
              /* @__PURE__ */ s.jsx("strong", { className: "plugin-card-name", title: xe.displayName, children: xe.displayName })
            ] }),
            /* @__PURE__ */ s.jsx("div", { className: "plugin-card-control", children: /* @__PURE__ */ s.jsx(
              "button",
              {
                type: "button",
                className: "plugin-card-action",
                disabled: Zn || Ie.blocked || Tt !== null || Ve,
                title: Ie.blockedReason ?? `安装「${xe.displayName}」`,
                onClick: () => {
                  st(null), Mn(ne.pluginId);
                },
                children: at ? "安装中…" : Ie.actionLabel
              }
            ) })
          ] }),
          /* @__PURE__ */ s.jsx("p", { className: "plugin-card-desc", title: xe.shortDescription, children: xe.shortDescription }),
          /* @__PURE__ */ s.jsx("div", { className: "plugin-card-foot", children: /* @__PURE__ */ s.jsxs("span", { className: "plugin-card-entry", title: `入口：${xe.entryHint}`, children: [
            "入口：",
            xe.entryHint
          ] }) })
        ]
      },
      O.id
    );
  }
  return /* @__PURE__ */ s.jsxs("div", { className: a ? "ekds-plugins" : "page", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "plugins-toolbar", "data-ekd-plugins-toolbar": "true", children: [
      /* @__PURE__ */ s.jsxs("div", { className: "plugins-toolbar-left", children: [
        /* @__PURE__ */ s.jsx("span", { className: "plugins-summary", "data-ekd-plugins-summary": "true", children: Na ? "加载中…" : `已安装 ${Ka.installedCount} · 未安装 ${Ka.availableCount}` }),
        /* @__PURE__ */ s.jsx("div", { className: "plugins-filter-pills", role: "tablist", "aria-label": "按安装状态筛选", children: [
          ["all", "全部"],
          ["installed", "已安装"],
          ["available", "未安装"]
        ].map(([O, ne]) => /* @__PURE__ */ s.jsx(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": k === O,
            className: `plugins-pill ${k === O ? "is-active" : ""}`,
            onClick: () => S(O),
            children: ne
          },
          O
        )) })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "plugins-toolbar-actions", children: [
        aa.length > 0 ? /* @__PURE__ */ s.jsxs(
          "button",
          {
            type: "button",
            className: "plugins-tool-btn is-primary",
            "data-ekd-update-all": "true",
            onClick: () => {
              ut(null), st(null), xt(!0);
            },
            disabled: Se || Ve || Tt !== null || qt.length > 0,
            children: [
              /* @__PURE__ */ s.jsx(Pe, { name: "download", size: 13 }),
              /* @__PURE__ */ s.jsx("span", { children: ct ? "批量更新中…" : `全部更新（${aa.length}）` })
            ]
          }
        ) : null,
        /* @__PURE__ */ s.jsxs(
          "button",
          {
            type: "button",
            className: "plugins-tool-btn",
            onClick: () => {
              Xe();
            },
            disabled: Se || Ve || Tt !== null,
            children: [
              /* @__PURE__ */ s.jsx(Pe, { name: "refresh", size: 13 }),
              /* @__PURE__ */ s.jsx("span", { children: Se ? "检查中…" : "检查更新" }),
              Gi > 0 ? /* @__PURE__ */ s.jsx("span", { className: "plugin-update-dot", "aria-label": `有 ${Gi} 个更新` }) : null
            ]
          }
        ),
        /* @__PURE__ */ s.jsxs(
          "button",
          {
            type: "button",
            className: "plugins-tool-btn",
            "aria-expanded": M,
            title: "安装本地增强插件",
            onClick: () => M ? Us() : G(!0),
            disabled: Zn || X || Re !== null || Be.busy || pt || Ve,
            children: [
              /* @__PURE__ */ s.jsx(Pe, { name: "plus", size: 13 }),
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
          "aria-selected": E === "all",
          className: `plugins-cat-pill ${E === "all" ? "is-active" : ""}`,
          onClick: () => q("all"),
          children: "全部"
        }
      ),
      bo.map((O) => /* @__PURE__ */ s.jsx(
        "button",
        {
          type: "button",
          role: "tab",
          "aria-selected": E === O.key,
          className: `plugins-cat-pill ${E === O.key ? "is-active" : ""}`,
          onClick: () => q(O.key),
          children: O.label
        },
        O.key
      ))
    ] }),
    Sl,
    Te?.failed.length ? /* @__PURE__ */ s.jsx(
      Kt,
      {
        message: `${Te.failed.length} 个扩展更新失败：${Te.failed.map((O) => `${yn(O.id, { name: O.name }).displayName}：${O.message}`).join("；")}`,
        onDismiss: () => ut(null)
      }
    ) : null,
    me ? /* @__PURE__ */ s.jsx(Kt, { message: me, onDismiss: () => wt(null) }) : null,
    wa,
    Hs,
    Pl,
    Zn ? /* @__PURE__ */ s.jsx(Rn, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: "安全模式已开启。所有增强插件都已停用，安装与启用都会被拒绝。关闭安全模式后可以重新启用。" }) }) : null,
    M ? /* @__PURE__ */ s.jsxs(Ya, { title: J ? "确认能力并安装" : "安装本地增强插件", children: [
      J ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
        J.description ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: J.description }) : null,
        /* @__PURE__ */ s.jsxs("dl", { className: "rail-facts", children: [
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsx("dt", { children: "增强插件" }),
            /* @__PURE__ */ s.jsx("dd", { children: J.name || J.id })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsx("dt", { children: "版本" }),
            /* @__PURE__ */ s.jsx("dd", { className: "num", children: J.version })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsx("dt", { children: "插件 API" }),
            /* @__PURE__ */ s.jsxs("dd", { className: "num", children: [
              "v",
              J.apiVersion
            ] })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsx("dt", { children: "作者" }),
            /* @__PURE__ */ s.jsx("dd", { children: J.author || "未声明" })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsx("dt", { children: "许可证" }),
            /* @__PURE__ */ s.jsx("dd", { children: J.license || "未声明" })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsx("dt", { children: "适用宿主" }),
            /* @__PURE__ */ s.jsx("dd", { className: "num", children: J.hostVersions.join(", ") || "未声明" })
          ] })
        ] }),
        /* @__PURE__ */ s.jsx(Am, { upstream: J }),
        J.platformLimitations?.length ? /* @__PURE__ */ s.jsx(Nm, { host: i }) : null,
        /* @__PURE__ */ s.jsxs(Rn, { tone: "warn", children: [
          /* @__PURE__ */ s.jsx("p", { children: /* @__PURE__ */ s.jsx("strong", { children: "安装第三方增强插件前请确认信任边界" }) }),
          /* @__PURE__ */ s.jsx("p", { children: "第三方增强插件运行在当前桌面界面中，与 KimiCode+ 共享同一运行环境，没有独立的系统沙箱：除当前界面会话内容外，还可能触及本机的增强能力与接口。因此只安装来源完全可信的插件。下面的能力清单用于声明与管理插件能调用哪些接口，不能替代你对插件代码的信任审查。" })
        ] }),
        J.installed ? /* @__PURE__ */ s.jsx(Rn, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: "这个增强插件已经安装过。继续安装会替换它的文件，并按你下面勾选的能力重新授权；增强插件会保持停用，需要再手动启用。" }) }) : null,
        J.compatible ? null : /* @__PURE__ */ s.jsx(Rn, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: '增强插件没有声明当前宿主版本。安装后需要"强制启用"才能运行，请先确认它可信。' }) }),
        J.capabilities.length === 0 ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "这个增强插件没有申请任何能力，只能显示自己的界面。" }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "勾选你愿意授予的能力。未勾选的能力增强插件无法使用。" }),
          /* @__PURE__ */ s.jsx("ul", { className: "capability-list", children: J.capabilities.map((O) => {
            const ne = ro(O);
            return /* @__PURE__ */ s.jsx("li", { children: /* @__PURE__ */ s.jsxs("label", { className: "capability-choice", children: [
              /* @__PURE__ */ s.jsx(
                "input",
                {
                  type: "checkbox",
                  checked: ce.includes(O),
                  disabled: Be.busy || pt,
                  onChange: (xe) => {
                    const Ie = xe.target.checked;
                    ye((at) => Ie ? [...at, O] : at.filter((tt) => tt !== O)), At.includes(O) && le(!1);
                  }
                }
              ),
              /* @__PURE__ */ s.jsxs("span", { children: [
                /* @__PURE__ */ s.jsx(wm, { name: O, privileged: At }),
                /* @__PURE__ */ s.jsx("span", { className: "capability-detail", children: ne.detail }),
                /* @__PURE__ */ s.jsx(Du, { name: O, limitations: J.platformLimitations })
              ] })
            ] }) }, O);
          }) }),
          Ze ? /* @__PURE__ */ s.jsxs(Rn, { tone: "warn", children: [
            /* @__PURE__ */ s.jsx("p", { children: /* @__PURE__ */ s.jsx("strong", { children: "授予高权限前请确认来源" }) }),
            /* @__PURE__ */ s.jsx("p", { children: "高权限允许增强插件直接操作你勾选的宿主功能。请确认你信任插件来源和代码。" }),
            /* @__PURE__ */ s.jsxs("label", { className: "capability-choice", children: [
              /* @__PURE__ */ s.jsx(
                "input",
                {
                  type: "checkbox",
                  checked: I,
                  disabled: Be.busy || pt,
                  onChange: (O) => le(O.target.checked)
                }
              ),
              /* @__PURE__ */ s.jsx("span", { children: "我信任该插件来源，确认授予上述高权限能力" })
            ] })
          ] }) : null,
          ce.length < J.capabilities.length ? /* @__PURE__ */ s.jsx(Rn, { tone: "warn", children: /* @__PURE__ */ s.jsxs("p", { children: [
            "你只授予了 ",
            ce.length,
            " / ",
            J.capabilities.length,
            " 项能力。"
          ] }) }) : null
        ] })
      ] }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
        /* @__PURE__ */ s.jsx(rd, { label: "增强插件文件夹或 zip 路径", htmlFor: "plugin-install-path", hint: "只从你选择的本地位置安装。安装后增强插件保持停用，确认能力后再启用。", children: /* @__PURE__ */ s.jsx(
          "input",
          {
            id: "plugin-install-path",
            className: "input",
            value: F,
            disabled: X || Re !== null,
            onChange: (O) => de(O.target.value),
            onKeyDown: (O) => {
              O.key === "Enter" && Bs();
            },
            placeholder: "/Users/你/增强插件目录 或 增强插件.zip"
          }
        ) }),
        i ? /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
          /* @__PURE__ */ s.jsx(
            et,
            {
              onClick: () => {
                Zl("directory");
              },
              busy: Re === "directory",
              disabled: X || Re === "zip",
              children: "选择插件文件夹"
            }
          ),
          /* @__PURE__ */ s.jsx(
            et,
            {
              onClick: () => {
                Zl("zip");
              },
              busy: Re === "zip",
              disabled: X || Re === "directory",
              children: "选择 .zip 包"
            }
          )
        ] }) : null
      ] }),
      re ? /* @__PURE__ */ s.jsx(Kt, { message: re, onDismiss: () => U(null) }) : null,
      Be.error ? /* @__PURE__ */ s.jsx(Kt, { message: an(Be.error), onDismiss: Be.clearError }) : null,
      /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
        J ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsxs(
            et,
            {
              variant: "primary",
              icon: "check",
              onClick: () => {
                Ql();
              },
              busy: Be.busy || pt,
              disabled: Ze && !I,
              children: [
                "授予 ",
                ce.length,
                " 项能力并安装"
              ]
            }
          ),
          /* @__PURE__ */ s.jsx(
            et,
            {
              variant: "quiet",
              onClick: () => {
                se(null), ye([]), le(!1), Be.clearError();
              },
              disabled: Be.busy || pt,
              children: "重新选择"
            }
          )
        ] }) : /* @__PURE__ */ s.jsx(et, { variant: "primary", icon: "check", onClick: () => {
          Bs();
        }, busy: X, disabled: Re !== null, children: "检查增强插件包" }),
        /* @__PURE__ */ s.jsx(et, { variant: "quiet", onClick: Us, disabled: X || Re !== null || Be.busy || pt, children: "取消" })
      ] })
    ] }) : null,
    K ? /* @__PURE__ */ s.jsx(Kt, { message: K, onDismiss: () => Ce(null) }) : null,
    Na ? /* @__PURE__ */ s.jsx("div", { className: "plugin-card-grid", "data-ekd-plugin-skeleton": "true", "aria-busy": "true", "aria-label": "正在加载扩展目录", children: Array.from({ length: 6 }, (O, ne) => /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-skeleton", "aria-hidden": "true", children: [
      /* @__PURE__ */ s.jsxs("div", { className: "plugin-skel-row", children: [
        /* @__PURE__ */ s.jsx("span", { className: "plugin-skel-bar is-title" }),
        /* @__PURE__ */ s.jsx("span", { className: "plugin-skel-bar is-pill" })
      ] }),
      /* @__PURE__ */ s.jsx("span", { className: "plugin-skel-bar is-line" }),
      /* @__PURE__ */ s.jsx("span", { className: "plugin-skel-bar is-short" })
    ] }, ne)) }) : c.error && !De ? /* @__PURE__ */ s.jsx(km, { error: c.error }) : Ka.sections.length === 0 ? /* @__PURE__ */ s.jsxs(Nv, { icon: "plugins", title: k === "installed" ? "还没有已安装的增强插件" : "还没有匹配的增强插件", children: [
      /* @__PURE__ */ s.jsx("p", { children: k === "installed" ? "你可以切换到「全部」按需安装官方签名扩展，或从本地文件夹/压缩包安装。" : "核心功能不依赖任何增强插件。你可以拉取官方签名目录按需在线安装，或从本地文件夹/压缩包安装。" }),
      /* @__PURE__ */ s.jsx("div", { className: "inline-actions", children: k !== "all" || E !== "all" ? /* @__PURE__ */ s.jsx(
        et,
        {
          onClick: () => {
            S("all"), q("all");
          },
          children: "查看全部扩展"
        }
      ) : /* @__PURE__ */ s.jsx(
        et,
        {
          variant: "primary",
          icon: "download",
          onClick: () => {
            Xe();
          },
          busy: Se,
          disabled: ze !== null || Tt !== null || ct,
          children: "检查更新"
        }
      ) })
    ] }) : /* @__PURE__ */ s.jsx("div", { className: "plugin-sections", "data-ekd-official-catalog": "true", children: Ka.sections.map((O) => /* @__PURE__ */ s.jsxs(
      "section",
      {
        className: `plugin-section is-${O.key}`,
        "data-ekd-catalog-section": O.key,
        children: [
          /* @__PURE__ */ s.jsxs("div", { className: "plugin-section-head", children: [
            /* @__PURE__ */ s.jsx("h2", { children: O.label }),
            /* @__PURE__ */ s.jsx("span", { className: "plugin-section-count", children: O.count })
          ] }),
          O.key === "installed" ? /* @__PURE__ */ s.jsx("ul", { className: "plugin-card-grid", children: O.items.map((ne) => Vi(ne)) }) : /* @__PURE__ */ s.jsx("div", { className: "plugin-groups", children: O.groups.map((ne) => /* @__PURE__ */ s.jsxs(
            "div",
            {
              className: "plugin-group",
              "data-ekd-catalog-group": ne.key,
              children: [
                /* @__PURE__ */ s.jsxs("div", { className: "plugin-group-head", children: [
                  /* @__PURE__ */ s.jsx("h3", { children: ne.label }),
                  /* @__PURE__ */ s.jsx("span", { className: "plugin-group-count", children: ne.items.length })
                ] }),
                /* @__PURE__ */ s.jsx("ul", { className: "plugin-card-grid", children: ne.items.map((xe) => Vi(xe)) })
              ]
            },
            ne.key
          )) })
        ]
      },
      O.key
    )) }),
    Gt ? /* @__PURE__ */ s.jsxs(
      Hl,
      {
        title: `全部更新 ${aa.length} 个扩展`,
        subtitle: "官方签名 · 一次确认",
        icon: "download",
        busy: ct,
        onClose: () => {
          ct || (xt(!1), st(null));
        },
        onConfirm: () => {
          An(aa);
        },
        confirmDisabled: ct || aa.length === 0,
        dataAttr: { "data-ekd-update-all-modal": "true" },
        children: [
          /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-desc", children: "将按顺序更新以下扩展，配置与本地数据会保留，无需逐个点击。" }),
          /* @__PURE__ */ s.jsx("ul", { className: "plugin-batch-update-list", children: aa.map(({ plugin: O, update: ne }) => {
            const xe = yn(O.id, O), Ie = ze === O.id;
            return /* @__PURE__ */ s.jsxs("li", { "data-ekd-update-all-item": O.id, children: [
              /* @__PURE__ */ s.jsx("span", { children: xe.displayName }),
              /* @__PURE__ */ s.jsxs("span", { className: "num", children: [
                "v",
                O.version,
                " → v",
                ne.latestVersion,
                Ie ? " · 更新中…" : ""
              ] })
            ] }, O.id);
          }) }),
          qs > 0 ? /* @__PURE__ */ s.jsx(Rn, { tone: "warn", children: /* @__PURE__ */ s.jsxs("p", { children: [
            "另有 ",
            qs,
            " 个更新暂不可应用，已跳过，可在对应扩展详情查看原因。"
          ] }) }) : null,
          ct ? /* @__PURE__ */ s.jsxs("p", { className: "plugin-modal-trust", role: "status", "aria-live": "polite", children: [
            "正在更新 ",
            Math.min(Ye.completed + 1, Ye.total),
            " / ",
            Ye.total,
            "：",
            Ye.name
          ] }) : /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-trust", children: "全部通过官方签名接口校验。若某一项失败，其余扩展仍会继续更新，最后统一显示结果。" }),
          Nn ? /* @__PURE__ */ s.jsx(Kt, { message: Nn, onDismiss: () => st(null) }) : null,
          /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-actions", children: [
            /* @__PURE__ */ s.jsx(
              et,
              {
                variant: "quiet",
                onClick: () => xt(!1),
                disabled: ct,
                children: "取消"
              }
            ),
            /* @__PURE__ */ s.jsx(
              et,
              {
                variant: "primary",
                icon: "download",
                onClick: () => {
                  An(aa);
                },
                busy: ct,
                disabled: ct || aa.length === 0,
                children: ct ? "正在更新…" : `确认全部更新（${aa.length}）`
              }
            )
          ] })
        ]
      }
    ) : null,
    Hn ? (() => {
      const O = yn(Hn.pluginId, {
        name: Hn.name,
        description: Hn.description,
        category: Hn.category,
        entryHint: Hn.entryHint
      }), ne = Tt === Hn.pluginId, xe = Hn.latestVersion ? `v${Hn.latestVersion}` : "最新版";
      return /* @__PURE__ */ s.jsxs(
        Hl,
        {
          title: `安装「${O.displayName}」`,
          subtitle: `官方签名 · ${xe}`,
          icon: O.icon,
          busy: ne,
          onClose: () => {
            Mn(null), st(null);
          },
          onConfirm: () => {
            Ln(Hn);
          },
          confirmDisabled: Zn || ne,
          dataAttr: { "data-ekd-official-install-modal": Hn.pluginId },
          children: [
            /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-desc", children: O.shortDescription }),
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-entry", children: [
              /* @__PURE__ */ s.jsx("strong", { children: "装完位置" }),
              /* @__PURE__ */ s.jsx("span", { children: O.entryHint })
            ] }),
            Nn ? /* @__PURE__ */ s.jsx(Kt, { message: Nn, onDismiss: () => st(null) }) : null,
            /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-trust", children: "KimiCode+ 官方签名发布，安装后立即生效，随时可关闭或卸载。" }),
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-actions", children: [
              /* @__PURE__ */ s.jsx(
                et,
                {
                  variant: "quiet",
                  onClick: () => {
                    Mn(null), st(null);
                  },
                  disabled: ne,
                  children: "取消"
                }
              ),
              /* @__PURE__ */ s.jsx(
                et,
                {
                  variant: "primary",
                  onClick: () => {
                    Ln(Hn);
                  },
                  busy: ne,
                  disabled: Zn || ne,
                  children: ne ? "安装中…" : "确认安装"
                }
              )
            ] })
          ]
        }
      );
    })() : null,
    x ? (() => {
      const O = yn(Ui);
      return /* @__PURE__ */ s.jsxs(
        Hl,
        {
          title: `开启「${O.displayName}」`,
          subtitle: "内置扩展",
          icon: O.icon,
          busy: j,
          onClose: () => {
            B(!1), st(null);
          },
          onConfirm: () => {
            dn(!0);
          },
          confirmDisabled: !i || j,
          dataAttr: { "data-ekd-feature-confirm": "multiSession" },
          children: [
            /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-desc", children: O.shortDescription }),
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-entry", children: [
              /* @__PURE__ */ s.jsx("strong", { children: "装完位置" }),
              /* @__PURE__ */ s.jsx("span", { children: O.entryHint })
            ] }),
            Nn ? /* @__PURE__ */ s.jsx(Kt, { message: Nn, onDismiss: () => st(null) }) : null,
            /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-trust", children: "KimiCode+ 官方内置扩展，开启后立即生效，随时可关闭。" }),
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-actions", children: [
              /* @__PURE__ */ s.jsx(
                et,
                {
                  variant: "quiet",
                  onClick: () => {
                    B(!1), st(null);
                  },
                  disabled: j,
                  children: "取消"
                }
              ),
              /* @__PURE__ */ s.jsx(
                et,
                {
                  variant: "primary",
                  onClick: () => {
                    dn(!0);
                  },
                  busy: j,
                  disabled: !i || j,
                  children: j ? "开启中…" : "确认开启"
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
function hg({
  host: a,
  fallbackReason: i
}) {
  return /* @__PURE__ */ s.jsxs("div", { className: "ekds ekds-official-sec", "data-ekd-official-content": "plugins", children: [
    i ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx("div", { className: "ekds-sec-head", children: /* @__PURE__ */ s.jsx("h3", { className: "ekds-sec-title", children: "KimiCode+ 增强插件" }) }),
      /* @__PURE__ */ s.jsx(Xu, { label: "插件", reason: i })
    ] }) : null,
    /* @__PURE__ */ s.jsx(Sk, { embedded: !0, host: a })
  ] });
}
const Zu = "data-ekd-entry", jm = "data-ekd-sidebar-nav", wk = "data-ekd-settings-tab", Tm = "data-ekd-official-section", _m = "ekd-settings-mount", Nk = {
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
}, Cm = ["account", "agent", "providers", "plugins", "lab"];
function F0() {
  return { seen: {}, disabledReasons: {} };
}
function Li(a) {
  return (a ?? "").replace(/\s+/g, " ").trim().toLowerCase();
}
function Hi(a) {
  if (!a) return "";
  const i = (a.textContent ?? "").trim();
  if (i) return i;
  const o = [];
  for (const c of Array.from(a.children ?? [])) {
    const d = Hi(c);
    d && o.push(d);
  }
  return o.join(" ").trim();
}
function Ak(a) {
  try {
    const o = a.querySelector("#app")?.__vue_app__?.config?.globalProperties?.$t;
    if (typeof o == "function")
      return (c) => {
        try {
          const d = o(c);
          if (typeof d == "string" && d.trim() && d !== c)
            return d.trim();
        } catch {
        }
      };
  } catch {
  }
  return null;
}
function zs(a, i) {
  const o = [], d = Ak(a)?.(i);
  d && o.push(d);
  for (const f of Nk[i] ?? [])
    o.includes(f) || o.push(f);
  return o;
}
function kl(a, i) {
  const o = Li(a);
  return o ? i.some((c) => {
    const d = Li(c);
    return d !== "" && (o === d || o.includes(d));
  }) : !1;
}
function Ek(a) {
  return a.hasAttribute(Zu) || a.classList.contains("sit-more") || a.classList.contains("sit-opened") ? !1 : a.classList.contains("sit-link") || a.classList.contains("ui-menu-item");
}
function od(a) {
  const i = a.querySelector("aside.session-info");
  if (i) return i;
  const o = zs(a, "header.sessionInfo");
  for (const c of Array.from(a.querySelectorAll("aside")))
    if (c.getAttribute("role") === "complementary" && kl(c.getAttribute("aria-label"), o))
      return c;
  return null;
}
function J0(a) {
  const i = od(a);
  if (!i) return null;
  const o = i.querySelector(".si-folders"), c = i.querySelector(".sit");
  return { aside: i, folders: o, before: c };
}
function mg(a) {
  const i = od(a);
  if (!i) return [];
  const o = zs(a, "header.sessionInfoAvailableTabs"), c = [], d = /* @__PURE__ */ new Set(), f = (h) => {
    d.has(h) || (d.add(h), c.push(h));
  };
  for (const h of Array.from(i.querySelectorAll(".sit-section"))) {
    if (h.querySelector(".sit-available")) {
      f(h);
      continue;
    }
    const y = h.querySelector(".sit-label");
    y && kl(Hi(y), o) && Array.from(h.querySelectorAll("button")).some(Ek) && f(h);
  }
  return c;
}
function gg(a) {
  const i = /* @__PURE__ */ new Set(), o = [], c = (d) => {
    i.has(d) || (i.add(d), o.push(d));
  };
  for (const d of Array.from(a.querySelectorAll(".pt-body .sit"))) {
    const f = Array.from(d.querySelectorAll(".sit-section")).filter((h) => h.querySelector(".sit-available"));
    f.length > 0 ? f.forEach(c) : c(d);
  }
  for (const d of Array.from(a.querySelectorAll(".pt-body .pl"))) c(d);
  for (const d of Array.from(a.querySelectorAll(".panel-add-menu"))) c(d);
  return o;
}
function jk(a) {
  return a.querySelector(".status-tabs, .status-seg") ? "multi-tab" : a.querySelector(".sidebar-actions, .side, button.btn-new-chat") ? "standard" : "unknown";
}
function yg(a) {
  const i = [], o = /* @__PURE__ */ new Set(), c = (h) => {
    h.parentElement && (h.hasAttribute(Zu) || h.hasAttribute(jm) || o.has(h) || (o.add(h), i.push(h)));
  };
  for (const h of Array.from(a.querySelectorAll("button.btn-new-chat")))
    c(h);
  if (i.length > 0) return i;
  const d = zs(a, "sidebar.newChat"), f = Array.from(a.querySelectorAll(".sidebar-actions, .side, aside, nav"));
  for (const h of f)
    if (!h.classList.contains("session-info"))
      for (const y of Array.from(h.querySelectorAll("button")))
        y.hasAttribute(Zu) || y.hasAttribute(jm) || (kl(Hi(y), d) || kl(y.getAttribute("aria-label"), d) || kl(y.getAttribute("title"), d)) && c(y);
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
  let o = i.querySelector(".settings-tab-list");
  o || (o = Array.from(i.querySelectorAll("[role]")).find((f) => f.getAttribute("role") === "tablist") ?? null);
  const c = i.querySelector("section.settings-region .body") ?? i.querySelector(".settings-region .body") ?? null, d = o ? Array.from(o.querySelectorAll("button")).filter((f) => f.hasAttribute(wk) ? !1 : f.getAttribute("role") === "tab" || f.classList.contains("tab")) : [];
  return { dialog: i, tabList: o, body: c, officialTabs: d };
}
function W0(a) {
  const i = a.querySelector("header.chat-header .ch-tail") ?? a.querySelector(".ch .ch-tail");
  return i || a.querySelector(".ch-tail");
}
function bg(a, i) {
  const o = cd(a);
  if (!o) return null;
  const c = zs(a, `settings.tabs.${i}`);
  for (const d of o.officialTabs)
    if (kl(Hi(d), c) || kl(d.getAttribute("aria-label"), c) || d.getAttribute("data-tab") === i)
      return d;
  return null;
}
function ud(a) {
  return a ? a.getAttribute("aria-selected") === "true" || a.classList.contains("on") : !1;
}
function Ls(a) {
  return a.hasAttribute(Tm) || a.classList.contains(_m) ? !0 : !!a.closest(`[${Tm}], .${_m}`);
}
function xa(a, i) {
  let o = a;
  for (; o && o !== i; ) {
    if (o.hidden || o.hasAttribute("hidden") || o.style?.display === "none") return !0;
    const d = o.getAttribute("style");
    if (d && /(?:^|;)\s*display\s*:\s*none\b/i.test(d)) return !0;
    const f = o.ownerDocument?.defaultView;
    if (f && typeof f.getComputedStyle == "function")
      try {
        if (f.getComputedStyle(o).display === "none") return !0;
      } catch {
      }
    o = o.parentElement;
  }
  return !1;
}
function Ou(a, i) {
  for (const o of i)
    for (const c of Array.from(a.querySelectorAll(o)))
      if (!Ls(c) && !xa(c, a))
        return c;
  return null;
}
function vg(a) {
  if (!a) return !1;
  for (const i of Array.from(a.querySelectorAll(".settings-subpage")))
    if (!Ls(i) && !xa(i, a))
      return !0;
  return !1;
}
function dd(a, i) {
  const o = cd(a);
  if (!o?.body) return null;
  const c = bg(a, i);
  return ud(c) ? i === "providers" ? Ou(o.body, [".pf", ".ap", ".panel-sections", ".panel"]) : i === "plugins" ? Ou(o.body, [".plugins-panel", ".panel", ".panel-sections", ".sec"]) : Ou(o.body, [".panel", ".panel-sections", ".sec"]) : null;
}
function Dm(a, i, o) {
  const c = zs(i, o);
  for (const d of Array.from(a.querySelectorAll("section.sec, .sec"))) {
    if (Ls(d) || xa(d, a)) continue;
    const f = d.querySelector(".sec-title, h3, h4");
    if (kl(Hi(f), c))
      return d;
  }
  return null;
}
function eS(a, i) {
  const o = zs(
    a,
    i === "collapse" ? "sidebar.collapseSidebar" : "sidebar.expandSidebar"
  ).map(Li).filter(Boolean), c = (d) => {
    const f = Li(d.getAttribute("aria-label")), h = Li(d.getAttribute("title"));
    return o.some((y) => f === y || h === y);
  };
  for (const d of Array.from(a.querySelectorAll("button.sidebar-toggle-btn, button.custom-sidebar-toggle")))
    if (!xa(d) && c(d))
      return d;
  if (i === "collapse") {
    for (const d of Array.from(a.querySelectorAll("button.ch-collapse")))
      if (!xa(d)) return d;
  }
  for (const d of Array.from(a.querySelectorAll("button[aria-label], button[title]")))
    if (!xa(d) && c(d))
      return d;
  return null;
}
function Tk(a) {
  const i = a.querySelector(".side-footer");
  return i && i.parentElement ? i : null;
}
function _k(a) {
  return a.querySelector(".user-menu-trigger") ?? a.querySelector(".side-footer-account") ?? a.querySelector(".user-menu") ?? null;
}
function Ck(a) {
  const i = a.querySelector(".composer");
  return i ? i.querySelector(".composer-toolbar") ?? i.querySelector(".composer-actions") ?? i.querySelector(".composer-footer") ?? i.querySelector(".toolbar") ?? i : null;
}
function Dk(a) {
  const i = dd(a, "providers"), o = i && !vg(i) ? i : null, c = Array.from((o ?? a).querySelectorAll(".pf")).filter((h) => !Ls(h) && !xa(h, o)), d = c.find((h) => !h.closest(".ap") && !!h.querySelector(".pmt, .pf-back, .pf-nav, .pf-head-sticky")) ?? c[0] ?? null;
  return d || o || (Array.from(a.querySelectorAll(".ap")).find((h) => !Ls(h) && !xa(h)) ?? null);
}
function Rk(a, i, o) {
  if (i === "cache") {
    const y = a.querySelector("[data-ekd-settings-slot-target='cache'], [data-ekd-settings-root='cache'], [data-ekd-section='cache']");
    if (y && !xa(y))
      return { container: y, anchor: null, fallback: !1 };
    const m = a.querySelector("[data-ekd-settings-tab='cache']");
    if (m && ud(m)) {
      const g = a.querySelector(".ekd-settings-mount");
      if (g)
        return { container: g, anchor: null, fallback: !1 };
    }
    return null;
  }
  const c = i === "agent-permissions" || i === "agent-subagent" ? "agent" : i, d = dd(a, c);
  if (d && !vg(d)) {
    if (i === "agent-permissions") {
      const y = Dm(d, a, "settings.agentDefaults");
      return { container: d, anchor: y, fallback: !1 };
    }
    if (i === "agent-subagent") {
      const y = Dm(d, a, "settings.secondaryModelSection");
      return { container: d, anchor: y, fallback: !1 };
    }
    return { container: d, anchor: null, fallback: !1 };
  }
  if (c === "general") return null;
  const f = o ?? a.querySelector("[data-ekd-settings-slot-fallback]");
  return f && Ok(a).byId[Qu[c].id]?.status === "disabled" ? { container: f, anchor: null, fallback: !0 } : null;
}
function Mk(a) {
  const i = (o) => {
    const c = a?.find((d) => d.id === o) ?? null;
    return c && c.status === "disabled" ? c : null;
  };
  return {
    account: i("dom.settings_account"),
    agent: i("dom.settings_agent"),
    lab: i("dom.settings_lab"),
    plugins: i("dom.settings_plugins")
  };
}
function Ok(a, i) {
  const o = {
    seen: { ...i?.seen ?? {} },
    disabledReasons: { ...i?.disabledReasons ?? {} }
  }, c = (/* @__PURE__ */ new Date()).toISOString(), d = [], f = (v, j, R, x, B) => {
    const M = { id: v, group: "dom", label: j, status: R, checkedAt: c };
    x && (M.reason = x), B && (M.detail = B), d.push(M);
  }, h = od(a);
  if (mg(a).length > 0)
    o.seen["dom.session_info_available"] = !0, delete o.disabledReasons["dom.session_info_available"], f("dom.session_info_available", "会话信息「可打开」分组", "available");
  else if (h) {
    const v = "会话信息栏内未找到「可打开」分组，该处插件入口已停用";
    o.disabledReasons["dom.session_info_available"] = v, f("dom.session_info_available", "会话信息「可打开」分组", "disabled", v);
  } else {
    const v = a.querySelector(".ch-session-info");
    if (!!(v && (v.hasAttribute("disabled") || v.getAttribute("aria-pressed") === "false")))
      o.seen["dom.session_info_available"] ? f("dom.session_info_available", "会话信息「可打开」分组", "available", void 0, "会话信息栏当前折叠或由右侧面板隐藏") : f("dom.session_info_available", "会话信息「可打开」分组", "untested", "会话信息栏当前未展开");
    else if (o.seen["dom.session_info_available"] || v || a.querySelector(".chat")) {
      const R = "未找到会话信息「可打开」分组，该处插件入口已停用";
      o.disabledReasons["dom.session_info_available"] = R, f("dom.session_info_available", "会话信息「可打开」分组", "disabled", R);
    } else
      f("dom.session_info_available", "会话信息「可打开」分组", "untested", "打开任意会话后检测会话信息栏");
  }
  const m = a.querySelector(".pt-body"), g = a.querySelector(".pt-shell"), w = gg(a);
  if (!!(m && (g || w.length > 0 || a.querySelector(".ptb-tabs"))))
    o.seen["dom.right_panel"] = !0, delete o.disabledReasons["dom.right_panel"], f("dom.right_panel", "右侧面板空白列表与 + 菜单", "available");
  else {
    const v = "未找到右侧面板容器（.pt-body），右侧面板入口与插件标签已停用";
    o.disabledReasons["dom.right_panel"] = v, f("dom.right_panel", "右侧面板空白列表与 + 菜单", "disabled", v);
  }
  const k = jk(a);
  if (yg(a).length > 0)
    o.seen["dom.sidebar_nav"] = !0, delete o.disabledReasons["dom.sidebar_nav"], f("dom.sidebar_nav", "左侧栏「新建会话」行", "available", void 0, k === "multi-tab" ? "多标签页会话列表模式（进行中 / 已完成 / 项目）" : "普通会话列表模式");
  else {
    const v = "未找到左侧栏「新建会话」行，侧栏导航入口已停用";
    o.disabledReasons["dom.sidebar_nav"] = v, f("dom.sidebar_nav", "左侧栏「新建会话」行", "disabled", v);
  }
  const E = cd(a);
  if (E) {
    if (E.tabList && E.body && E.officialTabs.length > 0)
      o.seen["dom.settings_dialog"] = !0, delete o.disabledReasons["dom.settings_dialog"], f("dom.settings_dialog", "设置弹层与标签栏", "available");
    else {
      const v = "设置弹层缺少标签栏或内容区，KimiCode+ 设置入口已停用";
      o.disabledReasons["dom.settings_dialog"] = v, f("dom.settings_dialog", "设置弹层与标签栏", "disabled", v);
    }
    for (const v of Cm) {
      const j = Qu[v];
      if (!E.tabList || !E.body) {
        const B = `设置弹层容器缺失，无法定位「${j.title}」页`;
        o.disabledReasons[j.id] = B, f(j.id, j.label, "disabled", B);
        continue;
      }
      const R = bg(a, v);
      if (!R) {
        const B = `设置标签栏中未找到「${j.title}」标签`;
        o.disabledReasons[j.id] = B, f(j.id, j.label, "disabled", B);
        continue;
      }
      const x = `「${j.title}」设置页缺少内容区容器`;
      if (ud(R)) {
        const B = dd(a, v);
        if (v === "providers") {
          const M = Array.from(E.body.querySelectorAll(".pf")).filter((F) => !Ls(F) && !xa(F, E.body)), G = M.find(
            (F) => !F.closest(".ap") && !!F.querySelector(".pf-back, .pf-nav, .pf-head-sticky")
          ) ?? null;
          if (G && !G.querySelector(".pmt")) {
            const F = "模型供应商编辑页缺少模型列表（.pmt），行内能力增强已停用";
            o.disabledReasons[j.id] = F, f(j.id, j.label, "disabled", F);
            continue;
          }
          if (B) {
            o.seen[j.id] = !0, delete o.disabledReasons[j.id];
            const F = M.some((de) => !!de.querySelector(".pmt")?.querySelector(".pmt-grid"));
            f(j.id, j.label, "available", void 0, F ? "已检测到模型供应商表单与模型行" : "已检测到模型供应商设置页内容区");
          } else {
            const F = "「模型供应商」设置页缺少内容区容器";
            o.disabledReasons[j.id] = F, f(j.id, j.label, "disabled", F);
          }
        } else B ? (o.seen[j.id] = !0, delete o.disabledReasons[j.id], f(j.id, j.label, "available")) : (o.disabledReasons[j.id] = x, f(j.id, j.label, "disabled", x));
      } else o.disabledReasons[j.id] === x ? f(j.id, j.label, "disabled", x) : o.seen[j.id] ? (delete o.disabledReasons[j.id], f(j.id, j.label, "available", void 0, "已通过检测")) : (delete o.disabledReasons[j.id], f(j.id, j.label, "untested", `已找到「${j.title}」标签，切入该页后复核内容区`));
    }
  } else {
    if (o.seen["dom.settings_dialog"])
      f("dom.settings_dialog", "设置弹层与标签栏", "available", void 0, "已通过检测，当前设置弹层未打开");
    else if (a.querySelector("button.side-footer-settings, .side-footer, .user-menu-trigger"))
      f("dom.settings_dialog", "设置弹层与标签栏", "untested", "打开官方设置后自动检测");
    else {
      const v = "未找到设置弹层或官方设置入口";
      o.disabledReasons["dom.settings_dialog"] = v, f("dom.settings_dialog", "设置弹层与标签栏", "disabled", v);
    }
    for (const v of Cm) {
      const j = Qu[v];
      o.seen[j.id] ? f(j.id, j.label, "available", void 0, "已通过检测，当前设置弹层未打开") : o.disabledReasons[j.id] ? f(j.id, j.label, "disabled", o.disabledReasons[j.id]) : f(j.id, j.label, "untested", "打开官方设置后自动检测");
    }
  }
  if (Tk(a))
    o.seen["dom.sidebar_footer"] = !0, delete o.disabledReasons["dom.sidebar_footer"], f("dom.sidebar_footer", "会话侧栏底部（Monitor 挂载位）", "available");
  else {
    const v = "未找到侧栏底部（.side-footer），侧栏插件挂载位已停用";
    o.disabledReasons["dom.sidebar_footer"] = v, f("dom.sidebar_footer", "会话侧栏底部（Monitor 挂载位）", "disabled", v);
  }
  const q = _k(a);
  if (q)
    o.seen["dom.account_menu"] = !0, delete o.disabledReasons["dom.account_menu"], f(
      "dom.account_menu",
      "官方账号菜单",
      "available",
      void 0,
      q.classList.contains("user-menu") ? "已检测到账号弹出菜单" : "已检测到侧栏账号菜单入口"
    );
  else {
    const v = "未找到官方侧栏账号菜单，账号切换仅在「账户」设置页提供";
    o.disabledReasons["dom.account_menu"] = v, f("dom.account_menu", "官方账号菜单", "disabled", v);
  }
  const W = {};
  for (const v of d) W[v.id] = v;
  return { probes: d, byId: W, state: o, sidebarMode: k };
}
const Lk = [
  { label: "增强插件", where: "插件 → KimiCode+", tab: "plugins-ekd", note: "按需安装与管理全部 21 项官方扩展、会话并排与本地插件。" }
];
function zk({
  host: a,
  initialContracts: i = null
}) {
  const [o, c] = _.useState(i), d = _.useRef(null), f = _.useCallback(async () => {
    if (d.current) return d.current;
    const S = a.request("contracts.status").then((E) => (E && typeof E == "object" && c(E), E ?? null)).catch(() => null).finally(() => {
      d.current = null;
    });
    return d.current = S, S;
  }, [a]);
  _.useEffect(() => {
    f();
  }, [f]);
  const h = _.useCallback((S) => c(S), []), [y, m] = _.useState(null);
  _.useEffect(() => {
    const S = (E) => m(E.detail);
    return window.addEventListener("ekd:settings-probes", S), () => window.removeEventListener("ekd:settings-probes", S);
  }, []);
  const g = Mk(y ?? o?.probes), w = !!(g.account || g.agent || g.lab || g.plugins), A = _.useCallback((S) => {
    S && window.dispatchEvent(new CustomEvent("ekd:settings-slot-fallback-ready"));
  }, []), k = _.useCallback(() => {
    a.openSettings("plugins-ekd").catch(() => {
    });
  }, [a]);
  return /* @__PURE__ */ s.jsxs("div", { className: "ekds ekds-flat", "data-ekd-settings-root": "flat", children: [
    /* @__PURE__ */ s.jsxs("section", { className: "ekds-sec", "data-ekd-section": "entries", children: [
      /* @__PURE__ */ s.jsx("div", { className: "ekds-sec-head", children: /* @__PURE__ */ s.jsx("h2", { className: "ekds-sec-title", children: "功能入口" }) }),
      /* @__PURE__ */ s.jsx("div", { className: "ekds-group", "data-ekd-entry-summary": "true", children: Lk.map((S) => /* @__PURE__ */ s.jsxs(
        "button",
        {
          type: "button",
          className: "ekds-row ekds-row-button",
          title: `打开${S.where}`,
          onClick: k,
          children: [
            /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
              /* @__PURE__ */ s.jsx("strong", { children: S.label }),
              /* @__PURE__ */ s.jsx("small", { children: S.note })
            ] }),
            /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-aside ekds-entry-link", children: [
              S.where,
              /* @__PURE__ */ s.jsx("span", { "aria-hidden": "true", children: "›" })
            ] })
          ]
        },
        S.label
      )) })
    ] }),
    /* @__PURE__ */ s.jsxs("section", { className: "ekds-sec", "data-ekd-section": "diagnostics", children: [
      /* @__PURE__ */ s.jsx("div", { className: "ekds-sec-head", children: /* @__PURE__ */ s.jsx("h2", { className: "ekds-sec-title", children: "状态与诊断" }) }),
      /* @__PURE__ */ s.jsx(
        Xk,
        {
          host: a,
          contracts: o,
          onContractsChange: h,
          reloadContracts: f
        }
      )
    ] }),
    /* @__PURE__ */ s.jsxs("section", { className: "ekds-sec", "data-ekd-section": "vault", "data-ekd-vault-section": "true", children: [
      /* @__PURE__ */ s.jsx("div", { className: "ekds-sec-head", children: /* @__PURE__ */ s.jsx("h2", { className: "ekds-sec-title", children: "安全与凭据保险库" }) }),
      /* @__PURE__ */ s.jsx(Kk, { host: a })
    ] }),
    g.account ? /* @__PURE__ */ s.jsxs("section", { className: "ekds-sec", "data-ekd-fallback": "account", children: [
      /* @__PURE__ */ s.jsx("div", { className: "ekds-sec-head", children: /* @__PURE__ */ s.jsx("h2", { className: "ekds-sec-title", children: "账户" }) }),
      /* @__PURE__ */ s.jsx(
        Xu,
        {
          label: "账户",
          reason: g.account.reason || "官方「账户」设置页结构已变；如已安装多账号管理扩展，其界面会自动回落到下方插槽区。"
        }
      )
    ] }) : null,
    g.agent ? /* @__PURE__ */ s.jsxs("section", { className: "ekds-sec", "data-ekd-fallback": "agent", children: [
      /* @__PURE__ */ s.jsx("div", { className: "ekds-sec-head", children: /* @__PURE__ */ s.jsx("h2", { className: "ekds-sec-title", children: "智能体与会话" }) }),
      /* @__PURE__ */ s.jsx(
        Xu,
        {
          label: "智能体与会话",
          reason: g.agent.reason || "官方「智能体与会话」设置页结构已变；如已安装子代理与权限扩展，其界面会自动回落到下方插槽区。"
        }
      )
    ] }) : null,
    g.plugins ? /* @__PURE__ */ s.jsx("section", { className: "ekds-sec", "data-ekd-fallback": "plugins", children: /* @__PURE__ */ s.jsx(
      hg,
      {
        host: a,
        fallbackReason: g.plugins.reason || "官方「插件」设置页结构已变"
      }
    ) }) : null,
    w ? /* @__PURE__ */ s.jsx("div", { ref: A, className: "ekds-sec ekds-slot-fallback-host", "data-ekd-settings-slot-fallback": "true" }) : null
  ] });
}
const Rm = {
  available: "可用",
  disabled: "已停用",
  untested: "未检测"
}, Mm = {
  available: "ready",
  disabled: "faulted",
  untested: "unknown"
}, Uk = {
  ready: "允许临时调试端点",
  "signal-disabled": "已禁用调试信号，无法接入",
  "unknown-layout": "无法识别该版本的调试开关"
};
function Pu(a) {
  return a === void 0 || !Number.isFinite(a) ? "" : a >= 1024 * 1024 ? `${(a / (1024 * 1024)).toFixed(1)} MB` : a >= 1024 ? `${(a / 1024).toFixed(1)} KB` : `${a} B`;
}
function oo(a) {
  return a === "checking" || a === "downloading" || a === "verifying" || a === "restarting";
}
function Bk(a, i = !1) {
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
function Ik(a) {
  return a.request("update.check");
}
function Hk(a, i) {
  return a.request("update.autoCheck", { enabled: i });
}
async function qk(a, i, o, c = () => new Promise((f) => setTimeout(f, 750)), d = Date.now) {
  let f;
  for (; !o.aborted; ) {
    const h = await a.request("update.status").catch(() => null);
    if (o.aborted) break;
    const y = !h || h.state === "restarting";
    if (i(h, y), h && !oo(h.state)) return h;
    if (y) {
      if (f ??= d() + 2 * 6e4, d() >= f) break;
    } else
      f = void 0;
    await c();
  }
  return null;
}
function Fu(a, i = !1) {
  if (!a) return "";
  const o = new Date(a);
  return Number.isNaN(o.getTime()) ? "" : i ? o.toLocaleDateString("zh-CN") : o.toLocaleString("zh-CN");
}
function Gk({ host: a, fallbackVersion: i, onVersion: o, onRecovered: c }) {
  const [d, f] = _.useState(null), [h, y] = _.useState(null), [m, g] = _.useState(!1), [w, A] = _.useState(!1), [k, S] = _.useState(""), E = _.useCallback((de) => {
    f(de), o(de.currentVersion);
  }, [o]);
  _.useEffect(() => {
    let de = !0;
    return a.request("update.status").then((re) => {
      de && (E(re), oo(re.state) && g(!0));
    }).catch((re) => {
      de && S(bn(re));
    }), () => {
      de = !1;
    };
  }, [a, E]), _.useEffect(() => a.subscribe("update", (de) => {
    de && typeof de == "object" && "state" in de && (E(de), oo(de.state) && g(!0));
  }), [a, E]), _.useEffect(() => {
    if (!m) return;
    const de = new AbortController();
    let re = !1;
    return qk(a, (U, J) => {
      re ||= J, A(J), U && E(U);
    }, de.signal).then((U) => {
      de.signal.aborted || (A(!1), g(!1), (!U || re && U.state === "idle") && S("暂时无法确认更新结果，请确认核心是否运行后再检查更新。"), U && (re || U.state === "updated" || U.state === "rolled_back") && c());
    }), () => de.abort();
  }, [a, c, E, m]);
  async function q() {
    y("check"), S("");
    try {
      E(await Ik(a));
    } catch (de) {
      S(bn(de));
      const re = await a.request("update.status").catch(() => null);
      re && E(re);
    } finally {
      y(null);
    }
  }
  async function W() {
    if (d?.canApply) {
      y("apply"), S("");
      try {
        const de = await a.request("update.apply");
        E(de), g(!0);
      } catch (de) {
        const re = await a.request("update.status").catch(() => null);
        re ? (E(re), oo(re.state) || re.state === "updated" || re.state === "rolled_back" ? g(!0) : re.state !== "error" && S(bn(de))) : (A(!0), g(!0));
      } finally {
        y(null);
      }
    }
  }
  async function v(de) {
    if (h === null) {
      y("auto"), S("");
      try {
        E(await Hk(a, de));
      } catch (re) {
        S(bn(re));
        const U = await a.request("update.status").catch(() => null);
        U && E(U);
      } finally {
        y(null);
      }
    }
  }
  const j = h !== null || m, R = d?.autoCheck !== !1, x = Fu(d?.checkedAt), B = Fu(d?.publishedAt, !0), M = h === "check" ? "正在检查更新…" : h === "apply" ? "正在准备下载…" : Bk(d, w), G = k || d?.state === "error" || d?.state === "rolled_back" ? "faulted" : d?.state === "up_to_date" || d?.state === "updated" ? "ready" : "unknown", F = d?.lastAttempt?.error;
  return /* @__PURE__ */ s.jsxs("div", { className: "ekds-group ekds-update", "aria-label": "版本更新", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
      /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
        /* @__PURE__ */ s.jsx("strong", { children: "版本更新" }),
        /* @__PURE__ */ s.jsxs("small", { children: [
          "当前版本 ",
          d?.currentVersion || i || "未知",
          x ? ` · 检查于 ${x}` : ""
        ] })
      ] }),
      /* @__PURE__ */ s.jsx("button", { type: "button", className: "ekds-btn", onClick: () => {
        q();
      }, disabled: j, children: "检查更新" })
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "ekds-update-status", role: "status", "aria-live": "polite", children: [
      /* @__PURE__ */ s.jsx("p", { className: `ekds-note ekds-state is-${G}`, children: k || M }),
      F && F !== M ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note", children: F }) : null,
      d?.state === "downloading" && d.totalBytes > 0 && !w ? /* @__PURE__ */ s.jsx("progress", { value: Math.min(d.downloadedBytes, d.totalBytes), max: d.totalBytes, "aria-label": "更新下载进度" }) : null
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
      /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
        /* @__PURE__ */ s.jsx("strong", { children: "自动检查更新" }),
        /* @__PURE__ */ s.jsx("small", { children: "后台定期检测 KimiCode+ 新版本；发现新版本时在主界面顶栏显示更新提示，不会自动重启客户端。" })
      ] }),
      /* @__PURE__ */ s.jsx(
        $l,
        {
          label: "自动检查更新",
          checked: R,
          disabled: h !== null,
          onChange: (de) => {
            v(de);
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
          B ? /* @__PURE__ */ s.jsxs("small", { children: [
            "发布于 ",
            B
          ] }) : null,
          d.releaseUrl ? /* @__PURE__ */ s.jsx("a", { className: "ekds-update-link", href: d.releaseUrl, target: "_blank", rel: "noreferrer", children: "查看发布页" }) : null
        ] }),
        d.canApply ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "ekds-btn is-primary", onClick: () => {
          W();
        }, disabled: j, children: "下载并更新" }) : null
      ] }),
      /* @__PURE__ */ s.jsx("p", { className: "ekds-note ekds-update-note", children: d.canApply ? "更新并重启核心后，已安装的增强插件会自动保持兼容，原有配置与数据不变。" : d.cannotApplyReason }),
      d.releaseNotes ? /* @__PURE__ */ s.jsxs("details", { className: "ekds-update-notes", children: [
        /* @__PURE__ */ s.jsx("summary", { children: "更新说明" }),
        /* @__PURE__ */ s.jsx("pre", { className: "ekds-log", tabIndex: 0, "aria-label": "更新说明", children: d.releaseNotes })
      ] }) : null
    ] }) : d?.releaseUrl && (k || d.state === "error" || d.state === "rolled_back" || d.state === "up_to_date" && d.latestVersion) ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note ekds-update-note", children: /* @__PURE__ */ s.jsx("a", { className: "ekds-update-link", href: d.releaseUrl, target: "_blank", rel: "noreferrer", children: "查看发布页" }) }) : null
  ] });
}
function Om({
  host: a,
  initialStatus: i = null
}) {
  const [o, c] = _.useState(i), [d, f] = _.useState(null), [h, y] = _.useState(""), [m, g] = _.useState("");
  if (_.useEffect(() => {
    let k = !0;
    return a.request("hostui.status").then((S) => {
      k && S && typeof S == "object" && c(S);
    }).catch(() => {
    }), () => {
      k = !1;
    };
  }, [a]), !o) return null;
  const w = tv(o);
  async function A(k) {
    if (!d) {
      f(k), y(""), g("");
      try {
        const S = await a.request(`hostui.${k}`);
        S && typeof S == "object" && c(S), g(k === "check" ? S?.updateAvailable ? `发现宿主 UI 资源包 v${S.latestVersion}` : "当前宿主 UI 资源包已是最新" : k === "apply" ? "已应用最新签名宿主 UI 资源包，重新接入或刷新窗口后生效。" : "已重置回核心内嵌宿主 UI 资源包。");
      } catch (S) {
        y(bn(S));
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
          w.label,
          o.checkedAt ? ` · 检查于 ${Fu(o.checkedAt)}` : ""
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "ekds-row-actions", children: [
        /* @__PURE__ */ s.jsx("button", { type: "button", className: "ekds-btn", onClick: () => {
          A("check");
        }, disabled: d !== null, children: d === "check" ? "检查中…" : "检查界面包" }),
        o.updateAvailable && o.coreCompatible ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "ekds-btn is-primary", onClick: () => {
          A("apply");
        }, disabled: d !== null, children: d === "apply" ? "应用中…" : `热更 v${o.latestVersion}` }) : null,
        w.showResetButton ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "ekds-btn", onClick: () => {
          A("reset");
        }, disabled: d !== null, children: d === "reset" ? "重置中…" : w.resetButtonLabel }) : null
      ] })
    ] }),
    o.fallbackReason ? /* @__PURE__ */ s.jsxs("p", { className: "ekds-note ekds-update-note", children: [
      "已回退内嵌版：",
      o.fallbackReason
    ] }) : null,
    o.updateAvailable && !o.coreCompatible && o.minCoreVersion ? /* @__PURE__ */ s.jsxs("p", { className: "ekds-note ekds-update-note", children: [
      "最新界面包 v",
      o.latestVersion,
      " 需要核心版本 ",
      o.minCoreVersion,
      " 及以上。"
    ] }) : null,
    h ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note is-error ekds-update-note", children: h }) : null,
    m ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note ekds-update-note", children: m }) : null
  ] });
}
function Vk(a) {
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
function Lm(a) {
  return {
    unlocked: a.unlocked === !0,
    osKeychain: a.osKeychain === !0,
    osKeychainAvailable: a.osKeychainAvailable === !0,
    osKeychainBackend: typeof a.osKeychainBackend == "string" ? a.osKeychainBackend : "",
    legacyPasswordVault: a.legacyPasswordVault === !0
  };
}
function Yk(a) {
  return {
    unlocked: a.vaultUnlocked === !0,
    osKeychain: a.vaultOsKeychain === !0,
    osKeychainAvailable: a.vaultOsKeychainAvailable === !0,
    osKeychainBackend: typeof a.vaultOsKeychainBackend == "string" ? a.vaultOsKeychainBackend : "",
    legacyPasswordVault: a.legacyPasswordVault === !0
  };
}
function Kk({
  host: a,
  initialStatus: i = null
}) {
  const [o, c] = _.useState(i), [d, f] = _.useState(i === null), [h, y] = _.useState(""), [m, g] = _.useState(!1), [w, A] = _.useState(null), [k, S] = _.useState(""), [E, q] = _.useState(""), W = _.useCallback(async () => {
    try {
      const G = await vl.vault();
      c(Lm(G)), S("");
    } catch (G) {
      S(bn(G));
    } finally {
      f(!1);
    }
  }, []);
  _.useEffect(() => {
    i === null && W();
    const G = a.subscribe("accounts", () => {
      W();
    });
    return () => {
      G();
    };
  }, [a, i, W]);
  const v = Vk(o);
  async function j(G) {
    if (!h.trim() || w !== null) return;
    const F = o?.unlocked === !0;
    A(G), S(""), q("");
    try {
      await vl.unlock(h), y("");
      const de = Lm(await vl.vault());
      c(de), g(!1), de.osKeychain ? q(
        F ? "已迁移至系统钥匙串，之后启动将自动解锁。" : "凭据保险库已解锁并迁移至系统钥匙串，之后启动将自动解锁。"
      ) : q(G === "migrate" ? "凭据保险库已解锁，但系统钥匙串写入未生效，请检查系统钥匙串授权。" : "加密凭据保险库已解锁。");
    } catch (de) {
      S(bn(de));
    } finally {
      A(null);
    }
  }
  async function R() {
    if (w === null) {
      A("reset"), S(""), q("");
      try {
        const G = await vv(a), F = Yk(G);
        c(F), g(!1), y(""), q(
          F.unlocked ? "已重置并切换为系统钥匙串自动托管，当前官方登录状态未受影响。" : "凭据保险库已重置，请设置新的加密库密码；当前官方登录状态未受影响。"
        );
      } catch (G) {
        S(bn(G));
      } finally {
        A(null);
      }
    }
  }
  if (d && !o)
    return /* @__PURE__ */ s.jsx("div", { className: "ekds-group", children: /* @__PURE__ */ s.jsx("div", { className: "ekds-row", children: /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
      /* @__PURE__ */ s.jsx("strong", { children: "凭据保险库" }),
      /* @__PURE__ */ s.jsx("small", { children: "正在读取凭据保险库状态…" })
    ] }) }) });
  if (!o)
    return /* @__PURE__ */ s.jsx("div", { className: "ekds-group", children: /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
      /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
        /* @__PURE__ */ s.jsx("strong", { children: "凭据保险库" }),
        /* @__PURE__ */ s.jsx("small", { children: k || "暂时无法读取凭据保险库状态。" })
      ] }),
      /* @__PURE__ */ s.jsx("button", { type: "button", className: "ekds-btn", onClick: () => {
        W();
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
      E ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note is-ok ekds-update-note", role: "status", children: E }) : null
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
      E ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note is-ok ekds-update-note", role: "status", children: E }) : null
    ] });
  const x = v.mode === "pending-migration", B = !!(!o.unlocked && (o.legacyPasswordVault || o.osKeychainAvailable)), M = !!o.osKeychainAvailable;
  return /* @__PURE__ */ s.jsxs("div", { className: "ekds-body", children: [
    /* @__PURE__ */ s.jsxs(
      "form",
      {
        className: "ekds-group ekds-acc-unlock",
        onSubmit: (G) => {
          G.preventDefault(), j(x ? "migrate" : "unlock");
        },
        children: [
          /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
            /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
              /* @__PURE__ */ s.jsx("strong", { children: x ? "凭据保险库待迁移至系统钥匙串" : B ? "检测到旧版手动密码凭据保险库" : "解锁加密凭据保险库" }),
              /* @__PURE__ */ s.jsx("small", { children: x ? `当前保险库已手动解锁，尚未交由${v.backendLabel || "系统钥匙串"}托管。输入原密码即可一键迁移，后续启动将自动解锁。` : M ? `输入原密码解锁即可恢复已保存账号与插件凭据；解锁后可同步迁移至${v.backendLabel || "系统钥匙串"}自动托管，无需再记密码。` : "账号令牌与插件密钥只加密保存在本地增强核心，输入原密码解锁后即可恢复访问。" })
            ] }),
            /* @__PURE__ */ s.jsx("span", { className: `ekds-state is-${v.tone}`, "data-ekd-vault-status": v.mode, children: v.badge })
          ] }),
          /* @__PURE__ */ s.jsx("div", { className: "ekds-row", children: /* @__PURE__ */ s.jsxs("div", { className: "ekds-acc-unlock-controls", children: [
            /* @__PURE__ */ s.jsx(
              "input",
              {
                type: "password",
                className: "ekds-input",
                placeholder: B || x ? "输入原密码" : "输入加密库密码",
                "aria-label": "凭据保险库密码",
                autoComplete: "current-password",
                "data-ekd-vault-password": "true",
                value: h,
                disabled: w !== null,
                onChange: (G) => y(G.target.value)
              }
            ),
            x ? null : /* @__PURE__ */ s.jsx(
              "button",
              {
                type: "submit",
                className: "ekds-btn is-primary",
                "data-ekd-vault-unlock": "true",
                disabled: !h.trim() || w !== null,
                children: w === "unlock" ? "解锁中…" : "解锁"
              }
            ),
            v.showMigrateButton ? /* @__PURE__ */ s.jsx(
              "button",
              {
                type: x ? "submit" : "button",
                className: x ? "ekds-btn is-primary" : "ekds-btn",
                "data-ekd-vault-migrate": "true",
                disabled: !h.trim() || w !== null,
                onClick: x ? void 0 : () => {
                  j("migrate");
                },
                children: w === "migrate" ? "迁移中…" : "一键迁移至系统钥匙串"
              }
            ) : null
          ] }) }),
          v.showResetEntry ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
            /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
              /* @__PURE__ */ s.jsx("strong", { children: "忘记了旧密码？" }),
              /* @__PURE__ */ s.jsx("small", { children: M ? "可以重置凭据保险库：旧的加密账号令牌与插件密钥会被清空，并立即建立一个由系统钥匙串托管的新库；不会退出当前官方 Kimi 登录。" : "可以重置凭据保险库：旧的加密账号令牌与插件密钥会被清空，随后可设置新的加密库密码；不会退出当前官方 Kimi 登录。" })
            ] }),
            /* @__PURE__ */ s.jsx(
              "button",
              {
                type: "button",
                className: "ekds-btn",
                disabled: w !== null,
                "data-ekd-vault-reset": "open",
                onClick: () => {
                  g(!0), S(""), q("");
                },
                children: "忘记密码，重置凭据库"
              }
            )
          ] }) : null
        ]
      }
    ),
    v.showResetEntry && m ? /* @__PURE__ */ s.jsxs(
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
            M ? "并立即建立一个由系统钥匙串托管的新库。" : "随后需要设置一个新的加密库密码。",
            "这不会让你退出当前官方 Kimi 账号，登录状态保持不变。"
          ] }),
          /* @__PURE__ */ s.jsxs("div", { className: "ekds-acc-confirm-actions", children: [
            /* @__PURE__ */ s.jsx(
              "button",
              {
                type: "button",
                className: "ekds-btn is-danger",
                "data-ekd-vault-reset-confirm": "true",
                disabled: w !== null,
                onClick: () => {
                  R();
                },
                children: w === "reset" ? "重置中…" : "确认重置凭据库"
              }
            ),
            /* @__PURE__ */ s.jsx(
              "button",
              {
                type: "button",
                className: "ekds-btn",
                disabled: w !== null,
                onClick: () => g(!1),
                children: "取消"
              }
            )
          ] })
        ]
      }
    ) : null,
    k ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note is-error", role: "alert", children: k }) : null,
    E ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note is-ok", role: "status", children: E }) : null
  ] });
}
function $k({ onChanged: a }) {
  const [i, o] = _.useState(null), [c, d] = _.useState(!1), [f, h] = _.useState(""), [y, m] = _.useState("");
  _.useEffect(() => {
    let w = !0;
    return gt.settings.get().then((A) => {
      w && A && typeof A == "object" && o(A);
    }).catch(() => {
    }), () => {
      w = !1;
    };
  }, []);
  async function g(w) {
    if (!(c || !i)) {
      d(!0), h(""), m("");
      try {
        const A = await gt.settings.put({ ...i, safeMode: w });
        o(A);
        const k = await io();
        a?.(), m(
          k ? `安全模式已${w ? "开启" : "关闭"}，但界面同步失败：${k}` : w ? "安全模式已开启，全部增强插件已停用。" : "安全模式已关闭，可重新启用增强插件。"
        );
      } catch (A) {
        h(bn(A));
        const k = await gt.settings.get().catch(() => null);
        k && o(k);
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
        $l,
        {
          label: "安全模式",
          checked: !!i?.safeMode,
          disabled: c || !i,
          onChange: (w) => {
            g(w);
          }
        }
      )
    ] }),
    f ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note is-error ekds-update-note", children: f }) : null,
    y ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note ekds-update-note", children: y }) : null
  ] });
}
function Xk({
  host: a,
  contracts: i,
  onContractsChange: o,
  reloadContracts: c
}) {
  const { health: d, refreshHealth: f } = Sv(), [h, y] = _.useState(""), [m, g] = _.useState(null), [w, A] = _.useState(null), [k, S] = _.useState(""), [E, q] = _.useState(!1), [W, v] = _.useState(!1), [j, R] = _.useState(!1), [x, B] = _.useState(!1), M = _.useCallback(async () => {
    try {
      const [I, le, ee] = await Promise.all([
        a.request("attach.status"),
        a.request("diagnostics.get"),
        // Shares the summary's single in-flight read instead of issuing a third.
        c().catch(() => null)
      ]);
      g(I), A(le), ee && o(ee), S("");
    } catch (I) {
      S(bn(I));
    }
  }, [a, o, c]), G = _.useCallback(() => {
    M();
  }, [M]);
  _.useEffect(() => {
    M();
  }, [M]), _.useEffect(() => {
    const I = (le) => {
      le.detail?.source !== "diagnostics" && M();
    };
    return window.addEventListener("ekd:attach-changed", I), () => window.removeEventListener("ekd:attach-changed", I);
  }, [M]);
  async function F(I, le) {
    q(!0), S("");
    try {
      le ? await a.request("attach.enable", { residentOption: le, enabled: I }) : (await a.request(I ? "attach.enable" : "attach.disable", I ? { allowDailyInstance: W } : {}), v(!1)), await M(), window.dispatchEvent(new CustomEvent("ekd:attach-changed", { detail: { source: "diagnostics" } }));
    } catch (ee) {
      await M(), S(bn(ee));
    } finally {
      q(!1);
    }
  }
  const de = !!h || d?.status === "OK", re = /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("div", { className: "ekds-group", children: /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
      /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
        /* @__PURE__ */ s.jsx("strong", { children: "增强核心" }),
        /* @__PURE__ */ s.jsx("small", { children: de ? `运行中 · 版本 ${h || d?.version || "未知"}` : "未连接，下面的状态可能不是最新的" })
      ] }),
      /* @__PURE__ */ s.jsx("span", { className: `ekds-state is-${de ? "ready" : "unknown"}`, children: de ? "运行中" : "未连接" })
    ] }) }),
    /* @__PURE__ */ s.jsx($k, { onChanged: f }),
    /* @__PURE__ */ s.jsx(Gk, { host: a, fallbackVersion: d?.version, onVersion: y, onRecovered: M })
  ] });
  if (!m)
    return /* @__PURE__ */ s.jsxs("div", { className: "ekds-body", children: [
      re,
      /* @__PURE__ */ s.jsx("p", { className: "ekds-note", children: k || "正在读取宿主接入状态…" }),
      /* @__PURE__ */ s.jsxs("details", { className: "ekds-disclosure", "data-ekd-advanced-diagnostics": "true", children: [
        /* @__PURE__ */ s.jsxs("summary", { className: "ekds-disclosure-summary", children: [
          /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
            /* @__PURE__ */ s.jsx("strong", { children: "高级与排查" }),
            /* @__PURE__ */ s.jsx("small", { children: "界面热更新包、契约检测、模块、接入日志与开源许可" })
          ] }),
          /* @__PURE__ */ s.jsx(Pe, { name: "chevronDown", size: 15, className: "ekds-disclosure-chevron" })
        ] }),
        /* @__PURE__ */ s.jsx("div", { className: "ekds-disclosure-body", children: /* @__PURE__ */ s.jsx(Om, { host: a }) })
      ] })
    ] });
  const U = m.host.running === !0, J = m.host.dailyInstance === !0, se = (d?.modules ?? []).filter((I) => I.id !== "bridge"), ce = w?.attachLog, ye = w?.notices, L = i?.appVersion || m.host.appVersion || m.last?.appVersion || "未知", Y = i?.versionNote || m.last?.versionNote || "", X = m.autoAttachKind === "windows_launcher" || m.platform === "windows", we = m.host.debugPortWarning || m.last?.debugPortWarning || "", Re = (i?.probes ?? []).filter((I) => I.group === "dom"), C = (i?.probes ?? []).filter((I) => I.group === "api");
  return /* @__PURE__ */ s.jsxs("div", { className: "ekds-body", children: [
    re,
    /* @__PURE__ */ s.jsxs("div", { className: "ekds-group", children: [
      /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsx("strong", { children: "Kimi Code" }),
          /* @__PURE__ */ s.jsx("small", { children: U ? `${J ? "日常客户端" : "隔离宿主"} · 版本 ${L}` : m.host.reason || "未检测到正在运行的客户端" })
        ] }),
        /* @__PURE__ */ s.jsx("span", { className: `ekds-state is-${U ? "ready" : "unknown"}`, children: U ? "运行中" : "未运行" })
      ] }),
      we ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", "data-ekd-debug-port-warning": "true", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsx("strong", { children: "调试端口安全告警" }),
          /* @__PURE__ */ s.jsx("small", { children: we })
        ] }),
        /* @__PURE__ */ s.jsx("span", { className: "ekds-state is-faulted", children: "告警" })
      ] }) : null,
      Y ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", "data-ekd-unverified-version": "true", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsx("strong", { children: "版本验证状态" }),
          /* @__PURE__ */ s.jsx("small", { children: `${Y.replace(/。$/, "")}。该官方版本不在人工验收清单内，但界面与接口兼容检测已通过，可正常使用，无需额外操作。` })
        ] }),
        /* @__PURE__ */ s.jsx("span", { className: "ekds-state is-warn", children: "自动兼容" })
      ] }) : null,
      /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsx("strong", { children: "随 Kimi Code 启动自动接入" }),
          /* @__PURE__ */ s.jsx("small", { children: m.available ? m.agent.needsMigration ? "当前使用旧版自动接入。请关闭后重新开启，启用登录常驻。" : m.windowsResident ? m.agent.enabled ? "登录 Windows 时启动本地修改版。关闭会一并停用自动恢复，当前核心继续运行。" : "开启后，登录 Windows 时启动本地修改版，同时开启异常退出自动恢复。" : !X && m.agent.enabled ? "开启后，登录系统时会启动增强核心。关闭后仅停用下次开机自动接入，当前运行中的核心会平滑接管并保持连接。" : "开启后，登录系统时会启动增强核心。像平常一样打开 Kimi Code 即可自动接入。" : m.unavailableReason })
        ] }),
        /* @__PURE__ */ s.jsx(
          $l,
          {
            label: "随 Kimi Code 启动自动接入",
            hideLabel: !0,
            checked: m.agent.enabled,
            disabled: E || !m.available || !!(m.windowsResident?.daily && !m.agent.enabled && !W),
            onChange: (I) => {
              F(I);
            }
          }
        )
      ] }),
      m.windowsResident ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
        /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
          /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
            /* @__PURE__ */ s.jsx("strong", { children: "增强核心异常退出后自动恢复" }),
            /* @__PURE__ */ s.jsx("small", { children: m.windowsResident.configured ? "每分钟检查一次。正常退出后暂停到下次登录或手动启动。强制结束会触发恢复。" : "请先用本地修改版开启自动接入。恢复只重启增强核心，不会重新发送消息。" })
          ] }),
          /* @__PURE__ */ s.jsx(
            $l,
            {
              label: "增强核心异常退出后自动恢复",
              hideLabel: !0,
              checked: m.windowsResident.recovery,
              disabled: E || !m.available || !m.windowsResident.configured,
              onChange: (I) => {
                F(I, "recovery");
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
            $l,
            {
              label: "内存保护",
              hideLabel: !0,
              checked: m.windowsResident.memory,
              disabled: E || !m.available,
              onChange: (I) => {
                F(I, "memory");
              }
            }
          )
        ] })
      ] }) : null,
      m.platform === "darwin" && m.agent.launcherPath ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsx("strong", { children: "手动启动入口" }),
          /* @__PURE__ */ s.jsx("small", { children: `关闭自动接入或重启电脑后，可通过聚焦搜索或访达打开 ${m.agent.launcherPath} 重新启动并接入。` })
        ] }),
        /* @__PURE__ */ s.jsx("span", { className: "ekds-state is-ready", children: "已就绪" })
      ] }) : null,
      m.agent.legacyCorePresent ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note", children: "检测到手工配置的旧核心登录项。如需迁移，请先开启产品的自动接入，再停用旧手工项。产品常驻核心会在已有核心退出后接管。" }) : null,
      (J || m.windowsResident?.daily) && !m.agent.enabled ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsx("strong", { children: "接入日常客户端" }),
          /* @__PURE__ */ s.jsx("small", { children: "当前检测到的是你正在使用的客户端。接入会改变它的界面，需要你明确同意。" })
        ] }),
        /* @__PURE__ */ s.jsxs("label", { className: "ekds-check", children: [
          /* @__PURE__ */ s.jsx("input", { type: "checkbox", checked: W, onChange: (I) => v(I.target.checked) }),
          "我知道会改变当前界面"
        ] })
      ] }) : null,
      m.agent.error ? /* @__PURE__ */ s.jsx("div", { className: "ekds-row", children: /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
        /* @__PURE__ */ s.jsx("strong", { children: "后台接入状态" }),
        /* @__PURE__ */ s.jsx("small", { children: m.agent.error })
      ] }) }) : null,
      m.platform === "windows" ? /* @__PURE__ */ s.jsx("div", { className: "ekds-row", children: /* @__PURE__ */ s.jsxs("div", { className: "ekds-row-label", children: [
        /* @__PURE__ */ s.jsx("strong", { children: "当前接入" }),
        /* @__PURE__ */ s.jsx(Ev, { status: m, host: a, refresh: G })
      ] }) }) : null
    ] }),
    k ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note is-error", children: k }) : null,
    /* @__PURE__ */ s.jsxs("details", { className: "ekds-disclosure", "data-ekd-advanced-diagnostics": "true", children: [
      /* @__PURE__ */ s.jsxs("summary", { className: "ekds-disclosure-summary", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsx("strong", { children: "高级与排查" }),
          /* @__PURE__ */ s.jsx("small", { children: "界面热更新包、契约检测、模块、接入日志与开源许可" })
        ] }),
        /* @__PURE__ */ s.jsx(Pe, { name: "chevronDown", size: 15, className: "ekds-disclosure-chevron" })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "ekds-disclosure-body", children: [
        /* @__PURE__ */ s.jsx(Om, { host: a }),
        U || m.last && m.platform !== "windows" ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-group", children: [
          U ? /* @__PURE__ */ s.jsxs("dl", { className: "ekds-facts is-inset", children: [
            /* @__PURE__ */ s.jsxs("div", { children: [
              /* @__PURE__ */ s.jsx("dt", { children: "进程号" }),
              /* @__PURE__ */ s.jsx("dd", { className: "num", children: m.host.pid ?? "—" })
            ] }),
            /* @__PURE__ */ s.jsxs("div", { children: [
              /* @__PURE__ */ s.jsx("dt", { children: "客户端版本" }),
              /* @__PURE__ */ s.jsxs("dd", { children: [
                L,
                Y ? `（${Y}）` : ""
              ] })
            ] }),
            /* @__PURE__ */ s.jsxs("div", { children: [
              /* @__PURE__ */ s.jsx("dt", { children: "调试开关" }),
              /* @__PURE__ */ s.jsx("dd", { children: Uk[m.host.fuse ?? ""] ?? "未知" })
            ] }),
            X && m.host.debugPort ? /* @__PURE__ */ s.jsxs("div", { children: [
              /* @__PURE__ */ s.jsx("dt", { children: "本机调试端口" }),
              /* @__PURE__ */ s.jsxs("dd", { className: "num", children: [
                "127.0.0.1:",
                m.host.debugPort
              ] })
            ] }) : /* @__PURE__ */ s.jsxs("div", { children: [
              /* @__PURE__ */ s.jsx("dt", { children: "临时调试端口" }),
              /* @__PURE__ */ s.jsx("dd", { children: m.host.inspectorBusy ? "已被占用，本次不会接入" : "空闲" })
            ] }),
            m.host.debugInstance ? /* @__PURE__ */ s.jsxs("div", { children: [
              /* @__PURE__ */ s.jsx("dt", { children: "启动参数" }),
              /* @__PURE__ */ s.jsx("dd", { children: "带调试参数的实例，不会自动接入" })
            ] }) : null
          ] }) : null,
          m.last && m.platform !== "windows" ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
            /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
              /* @__PURE__ */ s.jsx("strong", { children: "上次接入" }),
              /* @__PURE__ */ s.jsx("small", { children: m.last.error || `已接入进程 ${m.last.hostPid ?? "—"}（客户端 ${m.last.appVersion ?? "未知版本"}）` })
            ] }),
            /* @__PURE__ */ s.jsx("span", { className: `ekds-state is-${m.last.status === "installed" ? "ready" : "faulted"}`, children: m.last.status === "installed" ? "成功" : "未接入" })
          ] }) : null
        ] }) : null,
        i ? /* @__PURE__ */ s.jsxs("section", { className: "ekds-section", "data-ekd-contracts": "true", children: [
          /* @__PURE__ */ s.jsxs("div", { className: "ekds-section-head", children: [
            /* @__PURE__ */ s.jsx("h3", { children: "契约检测" }),
            /* @__PURE__ */ s.jsx("button", { type: "button", className: "ekds-btn", onClick: () => {
              M();
            }, children: "重新检测" })
          ] }),
          /* @__PURE__ */ s.jsx("p", { className: "ekds-note", children: "按界面注入点与官方本地接口逐项检测，单项失效只停用对应功能，官方页探针不通过时对应内容会自动回落到本页。" }),
          Re.length > 0 ? /* @__PURE__ */ s.jsx("div", { className: "ekds-group", children: Re.map((I) => /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", "data-ekd-probe": I.id, children: [
            /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
              /* @__PURE__ */ s.jsx("strong", { children: I.label }),
              /* @__PURE__ */ s.jsx("small", { children: I.reason || I.detail || (I.status === "available" ? "检测通过" : "暂未检测") })
            ] }),
            /* @__PURE__ */ s.jsx("span", { className: `ekds-state is-${Mm[I.status] ?? "unknown"}`, children: Rm[I.status] ?? I.status })
          ] }, I.id)) }) : null,
          C.length > 0 ? /* @__PURE__ */ s.jsx("div", { className: "ekds-group", children: C.map((I) => /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", "data-ekd-probe": I.id, children: [
            /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
              /* @__PURE__ */ s.jsx("strong", { children: I.label }),
              /* @__PURE__ */ s.jsx("small", { children: I.reason || I.detail || (I.status === "available" ? "接口与字段检测通过" : "暂未检测") })
            ] }),
            /* @__PURE__ */ s.jsx("span", { className: `ekds-state is-${Mm[I.status] ?? "unknown"}`, children: Rm[I.status] ?? I.status })
          ] }, I.id)) }) : null
        ] }) : null,
        /* @__PURE__ */ s.jsxs("section", { className: "ekds-section", children: [
          /* @__PURE__ */ s.jsx("h3", { children: "模块" }),
          se.length === 0 ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note", children: "还没有读到模块状态。" }) : /* @__PURE__ */ s.jsx("div", { className: "ekds-group", children: se.map((I) => /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
            /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
              /* @__PURE__ */ s.jsx("strong", { children: I.id }),
              /* @__PURE__ */ s.jsx("small", { children: I.message || "可用" })
            ] }),
            /* @__PURE__ */ s.jsx("span", { className: `ekds-state is-${I.state.toLowerCase()}`, children: I.state })
          ] }, I.id)) })
        ] }),
        /* @__PURE__ */ s.jsxs("section", { className: "ekds-section", children: [
          /* @__PURE__ */ s.jsx("h3", { children: "接入日志与开源许可" }),
          /* @__PURE__ */ s.jsxs("div", { className: "ekds-group", children: [
            /* @__PURE__ */ s.jsxs(
              "button",
              {
                type: "button",
                className: "ekds-row ekds-row-button",
                "aria-expanded": j,
                onClick: () => R((I) => !I),
                children: [
                  /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
                    /* @__PURE__ */ s.jsx("strong", { children: "接入日志" }),
                    /* @__PURE__ */ s.jsx("small", { children: ce?.available ? `${Pu(ce.bytes)} · ${ce.note ?? "显示末尾 8 KiB，已脱敏"}` : ce?.note || "正在读取" })
                  ] }),
                  /* @__PURE__ */ s.jsx(Pe, { name: j ? "chevronUp" : "chevronDown", size: 15, className: "ekds-chevron" })
                ]
              }
            ),
            j && ce ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-file", children: [
              /* @__PURE__ */ s.jsx("p", { className: "ekds-file-path", children: /* @__PURE__ */ s.jsx("code", { children: ce.path }) }),
              ce.available ? /* @__PURE__ */ s.jsx("pre", { className: "ekds-log", tabIndex: 0, "aria-label": "接入日志末尾", children: ce.tail }) : /* @__PURE__ */ s.jsx("p", { className: "ekds-note", children: ce.note })
            ] }) : null,
            /* @__PURE__ */ s.jsxs(
              "button",
              {
                type: "button",
                className: "ekds-row ekds-row-button",
                "aria-expanded": x,
                onClick: () => B((I) => !I),
                children: [
                  /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
                    /* @__PURE__ */ s.jsx("strong", { children: "开源许可" }),
                    /* @__PURE__ */ s.jsx("small", { children: ye?.available ? `${Pu(ye.bytes)} · ${ye.note ?? "显示开头 2 KiB"}` : ye?.note || "正在读取" })
                  ] }),
                  /* @__PURE__ */ s.jsx(Pe, { name: x ? "chevronUp" : "chevronDown", size: 15, className: "ekds-chevron" })
                ]
              }
            ),
            x && ye ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-file", children: [
              /* @__PURE__ */ s.jsx("p", { className: "ekds-file-path", children: /* @__PURE__ */ s.jsx("code", { children: ye.path }) }),
              ye.available ? /* @__PURE__ */ s.jsx("pre", { className: "ekds-log", tabIndex: 0, "aria-label": "开源许可开头", children: ye.head }) : /* @__PURE__ */ s.jsxs("p", { className: "ekds-note", children: [
                ye.note,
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
function Zk({ label: a, icon: i, children: o, trigger: c, onOpenChange: d }) {
  const f = _.useId(), [h, y] = _.useState(!1), m = _.useRef(null), g = _.useRef(null);
  function w() {
    const A = g.current, k = m.current;
    if (!A || !k) return;
    if (A.matches(":popover-open")) {
      A.hidePopover();
      return;
    }
    const S = k.getBoundingClientRect(), E = Math.min(360, window.innerWidth - 24), q = Math.min(S.bottom + 6, Math.max(12, window.innerHeight - 240));
    Object.assign(A.style, { left: `${Math.max(12, Math.min(S.right - E, window.innerWidth - E - 12))}px`, top: `${q}px`, width: `${E}px`, maxHeight: `${window.innerHeight - q - 12}px` }), A.showPopover();
  }
  return /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("button", { type: "button", ref: m, className: c ? "wb-control-trigger" : "wb-icon-btn", "aria-label": a, title: a, "aria-haspopup": "dialog", "aria-expanded": h, "aria-controls": f, onClick: w, children: c ?? /* @__PURE__ */ s.jsx(Pe, { name: i, size: 16 }) }),
    /* @__PURE__ */ s.jsxs("div", { id: f, className: "wb-control-menu", ref: g, popover: "auto", role: "dialog", "aria-label": a, onToggle: () => {
      const A = !!g.current?.matches(":popover-open");
      y(A), d?.(A);
    }, children: [
      /* @__PURE__ */ s.jsxs("header", { children: [
        /* @__PURE__ */ s.jsx("strong", { children: a }),
        /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-icon-btn", "aria-label": `关闭${a}`, onClick: () => g.current?.hidePopover(), children: /* @__PURE__ */ s.jsx(Pe, { name: "close", size: 14 }) })
      ] }),
      o
    ] })
  ] });
}
const Qk = [
  { label: "允许", value: "approved" },
  { label: "拒绝", value: "rejected" }
], zm = {
  approved: "approved",
  allow: "approved",
  rejected: "rejected",
  deny: "rejected",
  denied: "rejected",
  cancelled: "cancelled",
  cancel: "cancelled"
};
function Pk(a) {
  return a?.length ? a : Qk;
}
function Um(a, i) {
  const o = a.value.trim();
  if (!o) return null;
  const c = Object.hasOwn(zm, o) ? zm[o] : void 0, d = c ?? i ?? a.decision;
  return d !== "approved" && d !== "rejected" && d !== "cancelled" ? null : c ? { decision: d } : { decision: d, selectedLabel: o };
}
const Bm = { selected: [], other: !1, text: "" };
function Fk(a, i) {
  const o = i.selected, c = i.text.trim();
  return i.other && !c ? null : i.other && o.length && a.multi_select ? { kind: "multi_with_other", option_ids: o, other_text: c } : i.other ? { kind: "other", text: c } : o.length ? a.multi_select ? { kind: "multi", option_ids: o } : { kind: "single", option_id: o[0] } : null;
}
function Jk({ questions: a, busy: i, onReply: o }) {
  const [c, d] = _.useState({}), f = a.map((y) => [y.id, Fk(y, c[y.id] ?? Bm)]), h = Object.fromEntries(f.filter((y) => y[1] !== null));
  return /* @__PURE__ */ s.jsxs("form", { onSubmit: (y) => {
    y.preventDefault(), f.every(([, m]) => m !== null) && o({ answers: h });
  }, children: [
    a.map((y) => {
      const m = c[y.id] ?? Bm, g = (k) => d((S) => ({ ...S, [y.id]: k })), w = y.multi_select ? "checkbox" : "radio", A = y.options ?? [];
      return /* @__PURE__ */ s.jsxs("fieldset", { disabled: i, className: "wb-question", children: [
        /* @__PURE__ */ s.jsx("legend", { children: y.question || y.header }),
        y.body ? /* @__PURE__ */ s.jsx("p", { children: y.body }) : null,
        A.map((k) => /* @__PURE__ */ s.jsxs("label", { children: [
          /* @__PURE__ */ s.jsx("input", { type: w, name: y.id, checked: m.selected.includes(k.id), onChange: (S) => {
            const E = y.multi_select ? S.target.checked ? [...m.selected, k.id] : m.selected.filter((q) => q !== k.id) : [k.id];
            g({ ...m, selected: E, other: !!(y.multi_select && m.other) });
          } }),
          k.label
        ] }, k.id)),
        y.allow_other || !A.length ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsxs("label", { children: [
            /* @__PURE__ */ s.jsx("input", { type: w, name: y.id, checked: m.other, onChange: (k) => g({ ...m, selected: y.multi_select ? m.selected : [], other: k.target.checked }) }),
            y.other_label || "其他答案"
          ] }),
          m.other || !A.length ? /* @__PURE__ */ s.jsx(
            "textarea",
            {
              "aria-label": y.question || y.header,
              rows: 2,
              value: m.text,
              onChange: (k) => g({ ...m, other: !0, text: k.target.value })
            }
          ) : null
        ] }) : null
      ] }, y.id);
    }),
    /* @__PURE__ */ s.jsxs("div", { className: "wb-approval-actions", children: [
      /* @__PURE__ */ s.jsx("button", { type: "submit", className: "wb-btn", disabled: i || f.some(([, y]) => y === null), children: "提交回答" }),
      /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-btn is-quiet", disabled: i, onClick: () => o({ dismissed: !0 }), children: "跳过提问" })
    ] })
  ] });
}
function Wk({ approval: a, busy: i, active: o, onReply: c }) {
  const [d, f] = _.useState(""), [h, y] = _.useState(null);
  function m(g, w) {
    const A = Um(g, w);
    if (!A) {
      y(g);
      return;
    }
    c({ ...A, ...d.trim() ? { feedback: d.trim() } : {} });
  }
  return /* @__PURE__ */ s.jsxs("div", { className: "wb-approval", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "wb-approval-head", children: [
      /* @__PURE__ */ s.jsx(Pe, { name: "shield", size: 14 }),
      /* @__PURE__ */ s.jsx("span", { children: a.title || "需要你的确认" }),
      o ? /* @__PURE__ */ s.jsx(bl, { size: 12 }) : null
    ] }),
    a.detail ? /* @__PURE__ */ s.jsx("pre", { className: "wb-approval-detail", children: a.detail }) : null,
    a.questions?.length ? /* @__PURE__ */ s.jsx(Jk, { questions: a.questions, busy: i, onReply: c }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsxs("label", { className: "wb-approval-feedback", children: [
        "反馈（可选）",
        /* @__PURE__ */ s.jsx("textarea", { rows: 2, value: d, disabled: i, onChange: (g) => f(g.target.value) })
      ] }),
      /* @__PURE__ */ s.jsx("div", { className: "wb-approval-actions", children: Pk(a.options).map((g) => /* @__PURE__ */ s.jsx(
        "button",
        {
          type: "button",
          className: "wb-btn",
          "aria-pressed": Um(g) ? void 0 : h?.value === g.value,
          disabled: i,
          onClick: () => m(g),
          children: g.label
        },
        g.value
      )) }),
      h && a.options?.some((g) => g.value === h.value) ? /* @__PURE__ */ s.jsxs("div", { className: "wb-approval-selection", children: [
        /* @__PURE__ */ s.jsxs("p", { children: [
          "确认如何提交「",
          h.label,
          "」"
        ] }),
        /* @__PURE__ */ s.jsxs("div", { className: "wb-approval-actions", children: [
          /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-btn", disabled: i, onClick: () => m(h, "approved"), children: "允许并提交" }),
          /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-btn", disabled: i, onClick: () => m(h, "rejected"), children: "拒绝并提交" }),
          /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-btn is-quiet", disabled: i, onClick: () => y(null), children: "返回" })
        ] })
      ] }) : null
    ] })
  ] });
}
const kg = 16, ex = 1024 * 1024, xg = /* @__PURE__ */ new Set(["image/png", "image/jpeg", "image/gif", "image/webp", "image/bmp"]), tx = [
  { value: "", label: "跟随权限" },
  { value: "manual", label: "始终询问" },
  { value: "auto", label: "自动判断" },
  { value: "yolo", label: "始终允许" }
], nx = [
  { value: "inherit", label: "跟随模式" },
  { value: "normal", label: "普通" },
  { value: "plan", label: "规划" },
  { value: "tower", label: "控制塔" }
], ax = [
  { value: "", label: "跟随思考" },
  { value: "on", label: "开启思考" },
  { value: "off", label: "关闭思考" }
];
function lx(a, i) {
  const o = new Map(a.map((d) => [d.id, d]));
  for (const d of i)
    if (!o.has(d.id)) {
      if (!d.path && (!d.file || !xg.has(d.file.type)))
        throw new Error(`无法读取「${d.name}」的本机路径，请使用附件按钮添加文件。`);
      o.set(d.id, d);
    }
  const c = [...o.values()];
  if (c.length > kg) throw new Error("一次最多添加 16 个附件。");
  if (c.reduce((d, f) => d + (f.path ? 0 : f.file?.size ?? 0), 0) > ex)
    throw new Error("剪贴板图片合计不能超过 1 MiB，请保存为文件后添加。");
  return c;
}
function Sg() {
  return crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), (a) => a.toString(16).padStart(2, "0")).join("");
}
function sx(a, i) {
  const o = i?.(a) || void 0, c = a.name || `剪贴板图片.${a.type.split("/")[1] || "png"}`;
  return { id: o ?? Sg(), name: c, path: o, file: a };
}
async function ix(a) {
  if (a.path) return a.path;
  const i = a.file, o = new Uint8Array(await i.arrayBuffer());
  let c = "";
  for (let d = 0; d < o.length; d += 32768)
    c += String.fromCharCode(...o.subarray(d, d + 32768));
  return { name: a.name, mediaType: i.type, data: btoa(c) };
}
function Jr({ label: a, value: i, options: o, icon: c, onChange: d, disabled: f, tone: h }) {
  const y = o.find((m) => m.value === i);
  return /* @__PURE__ */ s.jsxs("label", { className: "wb-composer-choice", "data-permission": h, title: y?.label ?? a, children: [
    /* @__PURE__ */ s.jsx(Pe, { name: c, size: 15 }),
    /* @__PURE__ */ s.jsx("span", { className: "wb-composer-choice-label", children: y?.label ?? i }),
    /* @__PURE__ */ s.jsx(Pe, { name: "chevronDown", size: 11 }),
    /* @__PURE__ */ s.jsxs("select", { "aria-label": a, value: i, disabled: f, onChange: (m) => d(m.target.value), children: [
      y ? null : /* @__PURE__ */ s.jsx("option", { value: i, children: i }),
      o.map((m) => /* @__PURE__ */ s.jsx("option", { value: m.value, children: m.label }, m.value))
    ] })
  ] });
}
function rx({ file: a, name: i }) {
  const [o, c] = _.useState("");
  return _.useEffect(() => {
    const d = URL.createObjectURL(a);
    return c(d), () => URL.revokeObjectURL(d);
  }, [a]), o ? /* @__PURE__ */ s.jsx("img", { src: o, alt: i }) : null;
}
function ox({
  draft: a,
  model: i,
  permission: o,
  mode: c,
  thinking: d,
  attachments: f,
  models: h,
  disabled: y,
  sending: m,
  running: g,
  stopping: w,
  picking: A,
  useFileInput: k,
  onDraft: S,
  onModel: E,
  onPermission: q,
  onMode: W,
  onThinking: v,
  onSend: j,
  onStop: R,
  onPick: x,
  onFiles: B,
  onRemove: M
}) {
  const G = _.useId(), F = _.useRef(null), de = _.useRef(null), re = _.useRef(0), [U, J] = _.useState(!1), se = !y && !m && !g && !A && (a.trim() !== "" || f.length > 0), ce = f.length >= kg, ye = !y && !A && !ce;
  _.useLayoutEffect(() => {
    const X = F.current;
    if (!X || CSS.supports("field-sizing", "content")) return;
    const we = () => {
      X.style.height = "auto", X.style.height = `${Math.min(200, X.scrollHeight)}px`;
    };
    if (we(), typeof ResizeObserver != "function" || !X.parentElement) return;
    let Re = X.clientWidth;
    const C = new ResizeObserver(() => {
      Re !== X.clientWidth && (Re = X.clientWidth, we());
    });
    return C.observe(X.parentElement), () => C.disconnect();
  }, [a]);
  const L = g ? "停止生成" : "发送", Y = (X) => X.dataTransfer.types.includes("Files");
  return /* @__PURE__ */ s.jsxs("div", { className: `wb-native-composer${U ? " is-dragging" : ""}`, onDragEnter: (X) => {
    Y(X) && (X.preventDefault(), re.current++, ye && J(!0));
  }, onDragOver: (X) => {
    Y(X) && (X.preventDefault(), X.dataTransfer.dropEffect = ye ? "copy" : "none");
  }, onDragLeave: () => {
    re.current = Math.max(0, re.current - 1), re.current === 0 && J(!1);
  }, onDrop: (X) => {
    Y(X) && (X.preventDefault(), re.current = 0, J(!1), !y && !A && B(Array.from(X.dataTransfer.files)));
  }, children: [
    f.length ? /* @__PURE__ */ s.jsx("ul", { className: "wb-native-attachments", "aria-label": "待发送附件", children: f.map((X) => {
      const we = X.file && xg.has(X.file.type);
      return /* @__PURE__ */ s.jsxs("li", { className: we ? "is-image" : void 0, title: X.name, children: [
        we ? /* @__PURE__ */ s.jsx(rx, { file: X.file, name: X.name }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsx(Pe, { name: "file", size: 15 }),
          /* @__PURE__ */ s.jsx("span", { children: X.name })
        ] }),
        /* @__PURE__ */ s.jsx("button", { type: "button", "aria-label": `移除附件 ${X.name}`, onClick: () => M(X.id), children: /* @__PURE__ */ s.jsx(Pe, { name: "close", size: 12 }) })
      ] }, X.id);
    }) }) : null,
    /* @__PURE__ */ s.jsx("label", { className: "wb-sr", htmlFor: G, children: "输入消息" }),
    /* @__PURE__ */ s.jsx(
      "textarea",
      {
        ref: F,
        id: G,
        rows: 1,
        className: "wb-native-input",
        value: a,
        disabled: y,
        placeholder: y ? "先选择或新建会话" : "输入消息",
        onChange: (X) => S(X.target.value),
        onKeyDown: (X) => {
          X.key !== "Enter" || X.shiftKey || X.nativeEvent.isComposing || X.keyCode === 229 || (X.preventDefault(), se && j());
        },
        onPaste: (X) => {
          const we = Array.from(X.clipboardData.files);
          !we.length || y || A || (X.preventDefault(), B(we));
        }
      }
    ),
    /* @__PURE__ */ s.jsxs("div", { className: "wb-native-composer-bar", children: [
      /* @__PURE__ */ s.jsxs("div", { className: "wb-native-composer-choices", children: [
        /* @__PURE__ */ s.jsx("input", { hidden: !0, type: "file", multiple: !0, ref: de, onChange: (X) => {
          B(Array.from(X.currentTarget.files ?? [])), X.currentTarget.value = "";
        } }),
        /* @__PURE__ */ s.jsx(
          "button",
          {
            type: "button",
            className: "wb-native-attach",
            "aria-label": "添加附件",
            title: ce ? "已达到 16 个附件上限" : "添加附件",
            disabled: !ye,
            onClick: () => k ? de.current?.click() : x(),
            children: A ? /* @__PURE__ */ s.jsx(bl, { size: 14 }) : /* @__PURE__ */ s.jsx(Pe, { name: "plus", size: 19 })
          }
        ),
        /* @__PURE__ */ s.jsx(
          Jr,
          {
            label: "发送权限",
            icon: "shield",
            value: o,
            options: tx,
            onChange: (X) => q(X),
            disabled: y,
            tone: o
          }
        ),
        /* @__PURE__ */ s.jsx(
          Jr,
          {
            label: "会话模型",
            icon: "models",
            value: i,
            options: [{ value: "", label: "跟随模型" }, ...h.map((X) => ({ value: X.id, label: X.name }))],
            onChange: E,
            disabled: y
          }
        ),
        /* @__PURE__ */ s.jsx(
          Jr,
          {
            label: "发送模式",
            icon: "settings",
            value: c,
            options: nx,
            onChange: (X) => W(X),
            disabled: y
          }
        ),
        /* @__PURE__ */ s.jsx(
          Jr,
          {
            label: "思考设置",
            icon: "clock",
            value: d,
            options: ax,
            onChange: (X) => v(X),
            disabled: y
          }
        )
      ] }),
      /* @__PURE__ */ s.jsx(
        "button",
        {
          type: "button",
          className: "wb-send wb-native-send",
          "aria-label": L,
          title: L,
          "aria-busy": m || w || void 0,
          disabled: g ? w : !se,
          onClick: g ? R : j,
          children: m && !g ? /* @__PURE__ */ s.jsx(bl, { size: 14 }) : /* @__PURE__ */ s.jsx(Pe, { name: g ? "stop" : "arrowUp", size: 18 })
        }
      )
    ] })
  ] });
}
const Im = [];
function Lu(a) {
  return a.scrollHeight - a.scrollTop - a.clientHeight < 80;
}
const wg = _.createContext(null);
function cx({ children: a }) {
  const i = _.useState({});
  return /* @__PURE__ */ s.jsx(wg.Provider, { value: i, children: a });
}
function ux({
  host: a,
  index: i,
  sessions: o,
  models: c,
  sessionId: d,
  recovery: f,
  onSessionId: h,
  onSessionCreated: y,
  onOpenSessions: m,
  onAdd: g,
  canAdd: w = !0,
  onRestore: A,
  onClose: k
}) {
  const [S, E] = _.useState(null), q = _.useContext(wg), W = _.useState({}), [v, j] = q ?? W, [R, x] = _.useState(!1), [B, M] = _.useState(!1), [G, F] = _.useState(!1), [de, re] = _.useState(!1), [U, J] = _.useState(""), se = _.useRef(null), ce = _.useRef(!1), ye = _.useRef(!1), L = _.useRef(0), Y = _.useRef(v);
  Y.current = v;
  const [X, we] = _.useState(null), [Re, C] = _.useState(null), [I, le] = _.useState(!1), [ee, $] = _.useState(0), [ke, Oe] = _.useState(null), ie = d, He = v[ie]?.draft ?? "", Fe = v[ie]?.model ?? "", Je = v[ie]?.permission ?? "", kt = v[ie]?.attachments ?? Im, wn = v[ie]?.mode ?? "inherit", Ct = v[ie]?.thinking ?? "", Wt = (be) => j((Ye) => ({ ...Ye, [ie]: { ...Ye[ie], ...be } })), Be = _.useCallback((be) => j((Ye) => {
    const ot = Ye[ie]?.draft ?? "", Te = be.split(`
`).map((ut) => `> ${ut}`).join(`
`);
    return { ...Ye, [ie]: { ...Ye[ie], draft: `${ot}${ot ? `

` : ""}${Te}

` } };
  }), [j, ie]), pt = _.useRef(null), Un = _.useRef(null), ln = _.useRef(!0), [jn, qt] = _.useState(!1), N = _.useMemo(() => zv(S?.messages ?? []), [S?.messages]), z = _.useMemo(() => {
    const be = /* @__PURE__ */ new Map();
    for (const Ye of S?.turns ?? [])
      Ye.turn_id && Ye.origin && be.set(Ye.turn_id, Ye.origin);
    return be;
  }, [S?.turns]);
  _.useEffect(() => {
    E(null), we(null), C(null);
  }, [ie]), _.useEffect(() => {
    if (!ie) return;
    let be = !0, Ye = !1;
    const ot = a.subscribe(`session:${ie}`, (ut) => {
      !be || !ut?.session?.id || ut.session.id !== ie || (Ye = !0, L.current++, J((Dt) => Dt === ie ? "" : Dt), E(ut), C(null));
    }), Te = Wb({
      watch: () => a.request("session.watch", { id: ie }),
      read: () => a.request("session.view", { id: ie }),
      unwatch: () => a.request("session.unwatch", { id: ie }),
      onView: (ut) => {
        Ye || ut?.session?.id !== ie || E(ut);
      },
      onNote: (ut) => {
        C(ut), ut && we(null);
      },
      onError: (ut) => {
        we(ut), C(null);
      },
      describeError: bn,
      attached: () => be
    });
    return Te.start().finally(() => {
      be && le(!1);
    }), () => {
      be = !1, ot(), Te.dispose();
    };
  }, [a, ie, ee]), _.useLayoutEffect(() => {
    ln.current = !0, qt(!1);
  }, [ie]), _.useLayoutEffect(() => {
    const be = pt.current;
    if (!be) return;
    const Ye = () => {
      ln.current && (be.scrollTop = be.scrollHeight), qt(!ln.current && !Lu(be));
    };
    if (Ye(), typeof ResizeObserver != "function") return;
    const ot = new ResizeObserver(Ye);
    return ot.observe(be), Un.current && ot.observe(Un.current), () => ot.disconnect();
  }, [ie]), _.useLayoutEffect(() => {
    const be = pt.current;
    be && (ln.current && (be.scrollTop = be.scrollHeight), qt(!ln.current && !Lu(be)));
  }, [N]), _.useEffect(() => {
    if (U !== ie || !ie) return;
    let be = !0;
    const Ye = window.setTimeout(async () => {
      try {
        const ot = await a.request("session.view", { id: ie });
        be && ot?.session?.id === ie && E(ot);
      } catch (ot) {
        be && we(bn(ot));
      } finally {
        be && J("");
      }
    }, 1e3);
    return () => {
      be = !1, window.clearTimeout(Ye);
    };
  }, [U, a, ie]);
  function Ae() {
    const be = pt.current;
    be && (ln.current = Lu(be), qt(!ln.current));
  }
  function K() {
    ln.current = !0;
    const be = pt.current;
    be && (be.scrollTop = be.scrollHeight), qt(!1);
  }
  function Ce() {
    !ie || I || (le(!0), we(null), $((be) => be + 1));
  }
  async function Ne() {
    M(!0), we(null);
    try {
      const be = await a.request("session.create", {});
      y(be), h(be.id);
    } catch (be) {
      we(bn(be));
    } finally {
      M(!1);
    }
  }
  function Ee(be) {
    if (!ie || !be.length) return;
    const Ye = Y.current[ie]?.attachments ?? Im;
    Wt({ attachments: lx(Ye, be) }), we(null);
  }
  function Se(be) {
    try {
      Ee(be.map((Ye) => sx(Ye, a.localFilePath)));
    } catch (Ye) {
      we(bn(Ye));
    }
  }
  async function Ge() {
    x(!0), we(null);
    try {
      const be = await a.request("host.pickFiles");
      Ee(be.map((Ye) => ({ ...Ye, id: Ye.path })));
    } catch (be) {
      we(bn(be));
    } finally {
      x(!1);
    }
  }
  async function me() {
    const be = He.trim();
    if (!be && !kt.length || !ie || xt || ce.current) return;
    ce.current = !0, F(!0), we(null);
    const Ye = JSON.stringify([be, Fe, wn, Je, Ct, kt.map((Te) => Te.id)]);
    (se.current?.sid !== ie || se.current.key !== Ye) && (se.current = { sid: ie, key: Ye, id: Sg() });
    const ot = L.current;
    try {
      await a.request("session.send", {
        id: ie,
        text: be,
        mode: wn,
        clientMessageId: se.current.id,
        ...Fe ? { model: Fe } : {},
        ...Je ? { permissionMode: Je } : {},
        ...Ct ? { thinking: Ct } : {},
        ...kt.length ? { attachments: await Promise.all(kt.map(ix)) } : {}
      }), se.current = null, j((Te) => {
        const ut = Te[ie] ?? {};
        return { ...Te, [ie]: {
          ...ut,
          draft: ut.draft === He ? "" : ut.draft,
          attachments: ut.attachments?.filter((Dt) => !kt.includes(Dt))
        } };
      }), ot === L.current && J(ie);
    } catch (Te) {
      we(bn(Te));
    } finally {
      F(!1), ce.current = !1;
    }
  }
  async function wt() {
    if (!(!ie || ce.current)) {
      ce.current = !0, re(!0), we(null);
      try {
        await a.request("session.abort", { id: ie });
      } catch (be) {
        we(bn(be));
      } finally {
        re(!1), ce.current = !1;
      }
    }
  }
  async function ze(be, Ye) {
    if (!(!ie || ye.current)) {
      ye.current = !0, Oe(be), we(null);
      try {
        await a.request("session.reply", { id: ie, interactionId: be, value: Ye }), E((ot) => ot?.session.id === ie ? { ...ot, approvals: ot.approvals.filter((Te) => Te.id !== be) } : ot);
      } catch (ot) {
        we(bn(ot));
      } finally {
        Oe(null), ye.current = !1;
      }
    }
  }
  const Ke = S?.session.id === ie ? S.session : o.find((be) => be.id === ie) ?? null, Gt = !!(S?.approvals.length || Ke?.pending_interaction && Ke.pending_interaction !== "none"), xt = !!(Ke?.busy || Ke?.main_turn_active || Gt || U && U === ie), ct = S?.approvals ?? [];
  return /* @__PURE__ */ s.jsxs("section", { className: "wb-exec", "data-pane": i, "data-session-id": ie, "aria-label": `执行会话 ${i + 1}`, children: [
    /* @__PURE__ */ s.jsxs("div", { className: "wb-exec-head", children: [
      /* @__PURE__ */ s.jsx("div", { className: "wb-session-title", children: /* @__PURE__ */ s.jsx(Zk, { label: "选择执行会话", icon: "chat", onOpenChange: (be) => {
        be && m();
      }, trigger: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
        /* @__PURE__ */ s.jsx(Pe, { name: "chat", size: 15 }),
        /* @__PURE__ */ s.jsx("span", { children: Ke?.title || "选择会话" }),
        /* @__PURE__ */ s.jsx(Pe, { name: "chevronDown", size: 12 })
      ] }), children: /* @__PURE__ */ s.jsx("div", { className: "wb-menu-options", children: o.map((be) => /* @__PURE__ */ s.jsxs("button", { type: "button", "aria-pressed": be.id === ie, onClick: (Ye) => {
        h(be.id), Ye.currentTarget.closest("[popover]")?.hidePopover();
      }, children: [
        /* @__PURE__ */ s.jsx("span", { children: be.title || be.id.slice(0, 8) }),
        be.id === ie ? /* @__PURE__ */ s.jsx(Pe, { name: "check", size: 14 }) : null
      ] }, be.id)) }) }) }),
      xt ? /* @__PURE__ */ s.jsx("span", { className: `wb-state is-${jv(Gt ? "waiting" : "running")}`, children: Gt ? "等待确认" : "执行中" }) : null,
      /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-icon-btn", title: "新建官方会话", "aria-label": "新建官方会话", onClick: () => {
        Ne();
      }, disabled: B, children: /* @__PURE__ */ s.jsx(Pe, { name: "plus", size: 15 }) }),
      g ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-icon-btn", title: "添加同屏会话", "aria-label": "添加同屏会话", onClick: g, disabled: !w, children: /* @__PURE__ */ s.jsx(Pe, { name: "overview", size: 15 }) }) : null,
      A ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-icon-btn", title: "关闭同屏并返回官方单会话", "aria-label": "关闭全部同屏并返回官方单会话", onClick: A, children: /* @__PURE__ */ s.jsx(Pe, { name: "close", size: 15 }) }) : null,
      k ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-icon-btn", title: "关闭这个同屏会话（不会结束会话）", "aria-label": "关闭这个同屏会话", onClick: k, children: /* @__PURE__ */ s.jsx(Pe, { name: "close", size: 15 }) }) : null
    ] }),
    S?.goal ? /* @__PURE__ */ s.jsxs("p", { className: "wb-goal", children: [
      "目标 ",
      /* @__PURE__ */ s.jsx("span", { className: "wb-hint", children: String(S.goal.status ?? "进行中") }),
      /* @__PURE__ */ s.jsx("span", { className: "wb-hint", children: " · 消耗受目标预算限制" })
    ] }) : null,
    f ? /* @__PURE__ */ s.jsxs("p", { className: "wb-exec-recovery", role: "status", title: f.note || void 0, children: [
      /* @__PURE__ */ s.jsx(Pe, { name: "clock", size: 12 }),
      /* @__PURE__ */ s.jsx("span", { children: f.enabled ? `等待额度恢复自动继续${f.nextAt ? ` · 下次检测 ${cg(f.nextAt)}` : ""}` : "因限流暂停，未开启自动继续" })
    ] }) : null,
    Re && S ? /* @__PURE__ */ s.jsxs("p", { className: "wb-exec-recovery", role: "status", title: Re, children: [
      /* @__PURE__ */ s.jsx(Pe, { name: "clock", size: 12 }),
      /* @__PURE__ */ s.jsx("span", { children: "历史已加载，实时同步暂未连接" }),
      /* @__PURE__ */ s.jsxs("button", { type: "button", className: "wb-link", disabled: I, onClick: () => Ce(), children: [
        I ? /* @__PURE__ */ s.jsx(bl, { size: 11 }) : null,
        I ? "正在重连" : "重试同步"
      ] })
    ] }) : null,
    /* @__PURE__ */ s.jsxs("div", { className: "wb-exec-timeline", children: [
      /* @__PURE__ */ s.jsx("div", { className: "wb-scroll wb-exec-body", ref: pt, onScroll: Ae, children: !ie || S && N.length === 0 && !xt ? /* @__PURE__ */ s.jsxs("div", { className: "wb-session-welcome", children: [
        /* @__PURE__ */ s.jsx(Pe, { name: "chat", size: 28 }),
        /* @__PURE__ */ s.jsx("h2", { children: ie ? "开始对话" : "选择或新建会话" }),
        ie ? /* @__PURE__ */ s.jsx("p", { children: "在下方输入任务，即可开始这次会话。" }) : null
      ] }) : !S && !xt && !X ? /* @__PURE__ */ s.jsxs("div", { className: "wb-session-welcome", role: "status", children: [
        /* @__PURE__ */ s.jsx(bl, { size: 16 }),
        /* @__PURE__ */ s.jsx("p", { children: "正在读取消息" })
      ] }) : /* @__PURE__ */ s.jsxs("ol", { className: "wb-exec-thread", ref: Un, children: [
        N.map((be) => /* @__PURE__ */ s.jsx(Bv, { messages: be.messages, origin: z.get(be.id), onReply: Be }, be.id)),
        xt && !S?.messages.some((be) => be.streaming) ? /* @__PURE__ */ s.jsxs("li", { className: "wb-typing", children: [
          /* @__PURE__ */ s.jsx(bl, { size: 12 }),
          " ",
          Gt ? "等待你的确认" : "执行中"
        ] }) : null
      ] }) }),
      jn ? /* @__PURE__ */ s.jsxs("button", { type: "button", className: "wb-jump-bottom", onClick: K, children: [
        /* @__PURE__ */ s.jsx(Pe, { name: "chevronDown", size: 15 }),
        "回到底部"
      ] }) : null
    ] }),
    ct.length > 0 ? /* @__PURE__ */ s.jsx("div", { className: "wb-approvals", children: ct.map(
      (be) => /* @__PURE__ */ s.jsx(Wk, { approval: be, active: ke === be.id, busy: ke !== null, onReply: (Ye) => {
        ze(be.id, Ye);
      } }, be.id)
    ) }) : null,
    X ? /* @__PURE__ */ s.jsx("p", { className: "wb-error", role: "alert", children: X }) : null,
    /* @__PURE__ */ s.jsx("div", { className: "wb-exec-composer", children: /* @__PURE__ */ s.jsx(
      ox,
      {
        draft: He,
        model: Fe,
        permission: Je,
        mode: wn,
        thinking: Ct,
        models: c,
        attachments: kt,
        disabled: !ie,
        sending: G,
        running: xt,
        stopping: de,
        picking: R,
        useFileInput: !!a.localFilePath,
        onDraft: (be) => Wt({ draft: be }),
        onModel: (be) => Wt({ model: be }),
        onPermission: (be) => Wt({ permission: be }),
        onMode: (be) => Wt({ mode: be }),
        onThinking: (be) => Wt({ thinking: be }),
        onSend: () => {
          me();
        },
        onStop: () => {
          wt();
        },
        onPick: () => {
          Ge();
        },
        onFiles: Se,
        onRemove: (be) => Wt({ attachments: kt.filter((Ye) => Ye.id !== be) })
      }
    ) })
  ] });
}
const Ju = ["ekd", "sessions", "pane-widths", "v1"].join(".");
function po(a, i) {
  try {
    const o = JSON.parse(a ?? "{}")[i];
    if (Array.isArray(o) && o.length === i && o.every((c) => typeof c == "number" && Number.isFinite(c) && c > 0 && c <= 3)) return o;
  } catch {
  }
  return Array.from({ length: i }, () => 1);
}
function dx(a, i) {
  const o = a.filter((d, f) => f !== i), c = o.reduce((d, f) => d + f, 0) / o.length;
  return o.map((d) => d / c);
}
function Hm(a, i, o) {
  const c = [...a], d = a[i] + a[i + 1], f = Math.min(0.55, d / 2);
  return c[i] = Math.min(d - f, Math.max(f, a[i] + o)), c[i + 1] = d - c[i], c;
}
function qm(a) {
  try {
    return po(localStorage.getItem(Ju), a);
  } catch {
    return po(null, a);
  }
}
function fx(a) {
  return /* @__PURE__ */ s.jsx(cx, { children: /* @__PURE__ */ s.jsx(px, { ...a }) });
}
function px({ host: a, initialExtraIds: i, onNativeRestore: o }) {
  const { boot: c, error: d, reload: f } = $v(a), [{ ids: h, weights: y }, m] = _.useState(() => {
    const ce = [...new Set([a.activeSession(), ...i.slice(0, 2)].filter(Boolean))];
    return { ids: ce, weights: qm(ce.length) };
  }), g = _.useCallback((ce) => m((ye) => {
    const L = ce(ye.ids);
    if (L === ye.ids) return ye;
    const Y = ye.ids.length === 0 ? qm(L.length) : L.map((X, we) => ye.weights[we] ?? 1);
    return { ids: L, weights: Y };
  }), []), [w, A] = _.useState(!1), [k, S] = _.useState(c?.sessions ?? []), [E, q] = _.useState(c?.recovery ?? null), [W, v] = _.useState(""), [j, R] = _.useState(!1), x = _.useRef(!1), B = _.useRef(h);
  B.current = h;
  const M = _.useRef(null), G = _.useRef(0), F = _.useRef(/* @__PURE__ */ new Map());
  _.useEffect(() => {
    c && (S(c.sessions), q(c.recovery), g((ce) => ce.length ? ce : c.sessions[0] ? [c.sessions[0].id] : []));
  }, [c, g]);
  const de = _.useCallback(async () => {
    const ce = ++G.current;
    try {
      const { items: ye } = await a.request("sessions.list");
      if (ce !== G.current) return;
      for (const L of ye) F.current.delete(L.id);
      S([...F.current.values()].reverse().concat(ye));
    } catch (ye) {
      ce === G.current && v(ye instanceof Error ? ye.message : String(ye));
    }
  }, [a]);
  _.useEffect(() => a.onActiveSession?.((ce) => {
    ce && (g((ye) => hv(ye, ce)), de());
  }), [a, de, g]), _.useEffect(() => a.subscribe("recovery", q), [a]), _.useEffect(() => {
    if (!(w || y.length < 2))
      try {
        const ce = localStorage.getItem(Ju), ye = { 2: po(ce, 2), 3: po(ce, 3), [y.length]: y };
        localStorage.setItem(Ju, JSON.stringify(ye));
      } catch {
      }
  }, [w, y]);
  const re = _.useCallback(async () => {
    if (!(x.current || B.current.length >= 3)) {
      x.current = !0, R(!0), v("");
      try {
        const ce = await a.pickSession(B.current);
        ce && (g((ye) => ye.includes(ce) || ye.length >= 3 ? ye : [...ye, ce]), de());
      } catch (ce) {
        ce instanceof Error && ce.message === "已取消选择" || v(ce instanceof Error ? ce.message : String(ce));
      } finally {
        x.current = !1, R(!1);
      }
    }
  }, [a, de, g]);
  _.useEffect(() => a.onAddSession?.(() => {
    re();
  }), [a, re]);
  function U(ce, ye) {
    ce.preventDefault();
    const L = ce.currentTarget;
    L.setPointerCapture(ce.pointerId);
    const Y = ce.clientX, X = M.current?.scrollWidth || 1;
    A(!0);
    const we = (C) => {
      const I = (C.clientX - Y) / X * h.length;
      m((le) => le.ids.length === h.length ? { ...le, weights: Hm(y, ye, I) } : le);
    }, Re = () => {
      L.removeEventListener("pointermove", we), L.removeEventListener("lostpointercapture", Re), A(!1);
    };
    L.addEventListener("pointermove", we), L.addEventListener("lostpointercapture", Re);
  }
  function J(ce) {
    A(!1), m((ye) => ({ ids: ye.ids.filter((L, Y) => Y !== ce), weights: dx(ye.weights, ce) }));
  }
  function se(ce, ye) {
    if (h.some((L, Y) => Y !== ce && L === ye)) {
      v("这个会话已在同屏中，请选择其他会话。");
      return;
    }
    v(""), ce === 0 ? a.request("host.activateSession", { id: ye }).catch((L) => v(L instanceof Error ? L.message : String(L))) : g((L) => L.map((Y, X) => X === ce ? ye : Y));
  }
  return d ? /* @__PURE__ */ s.jsxs("div", { className: "session-grid surface-center", children: [
    /* @__PURE__ */ s.jsx(Kt, { title: "同屏会话没有连上", message: d, recovery: "可以重试，或关闭同屏返回官方单会话。" }),
    /* @__PURE__ */ s.jsxs("div", { children: [
      /* @__PURE__ */ s.jsx("button", { className: "wb-btn", onClick: () => {
        f();
      }, children: "重试" }),
      /* @__PURE__ */ s.jsx("button", { className: "wb-btn", onClick: o, children: "返回官方单会话" })
    ] })
  ] }) : c ? /* @__PURE__ */ s.jsxs("div", { className: "session-grid wb", children: [
    W ? /* @__PURE__ */ s.jsx("p", { className: "wb-error session-grid-error", role: "alert", children: W }) : null,
    /* @__PURE__ */ s.jsx("div", { className: "session-grid-scroll", children: /* @__PURE__ */ s.jsx("div", { className: "session-grid-panes", ref: M, style: { gridTemplateColumns: y.map((ce) => `minmax(300px, ${ce}fr)`).join(" ") }, children: h.map((ce, ye) => {
      const L = E?.entries.find((Y) => Y.id === `session:${ce}` && Y.status === "WAITING");
      return /* @__PURE__ */ s.jsxs("div", { className: "session-grid-cell", children: [
        ye > 0 ? /* @__PURE__ */ s.jsx("div", { className: "session-resizer", role: "separator", "aria-label": `调整会话 ${ye} 与 ${ye + 1} 的宽度`, "aria-orientation": "vertical", tabIndex: 0, onPointerDown: (Y) => U(Y, ye - 1), onKeyDown: (Y) => {
          if (Y.key !== "ArrowLeft" && Y.key !== "ArrowRight") return;
          Y.preventDefault();
          const X = Y.key === "ArrowLeft" ? -0.1 : 0.1;
          m((we) => ({ ...we, weights: Hm(we.weights, ye - 1, X) }));
        } }) : null,
        /* @__PURE__ */ s.jsx(ux, { host: a, index: ye, sessions: k, models: c.nativeModels, sessionId: ce, recovery: L ? { enabled: !!E?.enabled, nextAt: L.nextAt, note: L.note } : null, onSessionId: (Y) => se(ye, Y), onSessionCreated: (Y) => {
          F.current.set(Y.id, Y), S((X) => [Y, ...X.filter((we) => we.id !== Y.id)]);
        }, onOpenSessions: () => {
          de();
        }, onAdd: ye === 0 ? () => {
          re();
        } : void 0, canAdd: h.length < 3 && !j, onRestore: ye === 0 ? o : void 0, onClose: ye > 0 ? () => J(ye) : void 0 })
      ] }, ce || `pane-${ye}`);
    }) }) })
  ] }) : /* @__PURE__ */ s.jsxs("div", { className: "session-grid surface-center", children: [
    /* @__PURE__ */ s.jsx(bl, { size: 16 }),
    "正在读取会话"
  ] });
}
const hx = /* @__PURE__ */ Symbol.for("ekdp.dom-observer.v1"), zu = /* @__PURE__ */ new WeakMap();
function mx() {
  const a = globalThis[hx];
  if (!a || typeof a != "object") return null;
  const i = a;
  return i.version === 1 && typeof i.observe == "function" ? i : null;
}
function ho(a, i) {
  if (!a?.documentElement) return { dispose() {
  } };
  let o = zu.get(a);
  if (!o) {
    const f = /* @__PURE__ */ new Set(), h = () => {
      for (const A of [...f])
        if (f.has(A))
          try {
            A();
          } catch {
          }
    }, y = a.documentElement;
    let m;
    try {
      const A = mx();
      if (A)
        m = A.observe({ target: y, attributes: !0, attributeFilter: ["data-color-scheme", "data-theme"] }, h);
      else if (typeof MutationObserver == "function") {
        const k = new MutationObserver(h);
        k.observe(y, { attributes: !0, attributeFilter: ["data-color-scheme", "data-theme"] }), m = () => k.disconnect();
      }
    } catch {
      m?.();
    }
    const g = a.defaultView ?? (typeof window > "u" ? null : window);
    let w;
    try {
      w = g?.matchMedia?.("(prefers-color-scheme: dark)") ?? globalThis.matchMedia?.("(prefers-color-scheme: dark)"), w?.addEventListener ? w.addEventListener("change", h) : w?.addListener?.(h);
    } catch {
    }
    o = {
      listeners: f,
      disconnect() {
        m?.(), w?.removeEventListener ? w.removeEventListener("change", h) : w?.removeListener?.(h);
      }
    }, zu.set(a, o);
  }
  const c = o, d = () => i();
  return c.listeners.add(d), {
    dispose() {
      !c.listeners.delete(d) || c.listeners.size || (zu.delete(a), c.disconnect());
    }
  };
}
const gx = `/*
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
function Wu() {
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
  ]), o = /(?:^|[_.-])(?:tokens?|keys?|secrets?|passwords?|passwds?|pwd|pass|auth|authorization|cookies?|credentials?|apikeys?|apisecrets?|privatekeys?|accesskeys?|webhooks?|bearer|dsn|sessionid|sig|signature|sign)(?:$|[_.-])/, c = /(?:^|[_.-])(?:connection[_-]?strings?|session[_-]id|x[_-]ekd[_-]bridge)(?:$|[_.-])/, d = /^(?:authorization|proxy-authorization|cookie|set-cookie|x-api-key|x-ekd-bridge)$/i, f = [
    [/-----BEGIN [A-Z0-9 ]*PRIVATE KEY(?: BLOCK)?-----[\s\S]*?(?:-----END [A-Z0-9 ]*PRIVATE KEY(?: BLOCK)?-----|$)/g, a],
    [/\beyJ[A-Za-z0-9_-]*\.eyJ[A-Za-z0-9_-]*\.[A-Za-z0-9_-]+/g, a],
    [/\b(?:sk-[A-Za-z0-9_-]{8,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|xox[baprs]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16}\b|AIza[A-Za-z0-9_-]{30,}|hf_[A-Za-z0-9]{20,}|npm_[A-Za-z0-9]{20,}|ya29\.[A-Za-z0-9_-]{20,})/g, a],
    [/\/bot\d+:[A-Za-z0-9_-]+/gi, a],
    [/\b(https?:\/\/)[^\s/:@?#"'<>]+:[^\s/@?#"'<>]+@/gi, `$1${a}@`],
    [/([?&](?:access_token|api_key|apikey|token|secret|password|passwd|pwd|key|auth|sig|signature|sign|credential)=)[^&\s#]+/gi, `$1${a}`],
    [/(#pair=)[^\s&#"']+/gi, `$1${a}`],
    [/\b(Bearer|Basic)[ \t]+[A-Za-z0-9._~+/=-]+/gi, `$1 ${a}`]
  ];
  function h(g) {
    const w = g.trim().replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
    return !i.has(w.replace(/[_.-]/g, "")) && (o.test(w) || c.test(w));
  }
  function y(g) {
    let w = g;
    for (const [q, W] of f) w = w.replace(q, W);
    const A = /(?<![?&#/\w$-])(?:(-H|--header|-e|--env)(?:[ \t]*=[ \t]*|[ \t]+)["']?([A-Za-z_$][\w$-]*)["']?[ \t]*[:=][ \t]*|(--[A-Za-z][\w-]*)["']?(?:[ \t]*=[ \t]*|[ \t]+)|([A-Za-z_$][\w$-]*)["']?[ \t]*[:=][ \t]*)/gi, k = /[\r\n]/g, S = [];
    let E = 0;
    for (let q = A.exec(w); q; q = A.exec(w)) {
      const [, W, v = "", j, R = ""] = q;
      if (!(W ? /^(?:-e|--env)$/i.test(W) ? h(v) : d.test(v) : h(j || R))) {
        W && (A.lastIndex = q.index + W.length);
        continue;
      }
      k.lastIndex = A.lastIndex;
      const B = k.exec(w)?.index ?? w.length;
      B !== A.lastIndex && (S.push(w.slice(E, A.lastIndex), a), E = B, A.lastIndex = B);
    }
    return S.length ? S.join("") + w.slice(E) : w;
  }
  function m(g, w) {
    if (typeof g == "string") {
      const k = g.trim();
      if (k.startsWith("{") && k.endsWith("}") || k.startsWith("[") && k.endsWith("]")) {
        let S;
        try {
          S = JSON.parse(k);
        } catch {
          return y(g);
        }
        return JSON.stringify(m(S, w));
      }
      return y(g);
    }
    if (g === null || typeof g != "object") return g;
    if (w.has(g)) return w.get(g);
    w.set(g, a);
    const A = Array.isArray(g) ? g.map((k) => m(k, w)) : Object.fromEntries(Object.keys(g).map((k) => [k, h(k) ? a : m(g[k], w)]));
    return w.set(g, A), A;
  }
  return {
    text: y,
    value(g) {
      return m(g, /* @__PURE__ */ new WeakMap());
    }
  };
}
class je extends Error {
  code;
  status;
  constructor(i, o, c) {
    super(c), this.name = "PluginError", this.status = i, this.code = o;
  }
}
const yx = /* @__PURE__ */ new Set(["runtime.info", "log", "events.poll"]), bx = /* @__PURE__ */ new Set([
  "notify.channel.status",
  "notify.channel.save",
  "notify.channel.delete",
  "notify.channel.send"
]);
function vx(a, i) {
  if (yx.has(a)) return !0;
  if (a.startsWith("net."))
    return a === "net.download" ? i.some((c) => c.startsWith("net:")) && i.includes("storage:blob") : a === "net.fetch" ? i.some((c) => c.startsWith("net:")) : !1;
  if (a.startsWith("storage.blob.")) return i.includes("storage:blob");
  if (a.startsWith("storage.")) return i.includes("storage");
  if (a.startsWith("credentials.")) return i.some((c) => c.startsWith("credentials:"));
  if (bx.has(a))
    return i.includes("credentials:notifier-channels");
  const o = kx[a];
  return o !== void 0 && i.includes(o);
}
const kx = {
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
function xx(a) {
  const { token: i, granted: o, request: c, afterAuthorization: d } = a;
  async function f(h, y, m) {
    if (!vx(h, o))
      throw new je(403, "PLUGIN_CAPABILITY_DENIED", `插件没有执行 ${h} 的能力`);
    const g = m?.signal;
    if (g?.aborted)
      throw new je(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
    const w = async (k, S) => (await c(
      `/plugin-runtime/${encodeURIComponent(h)}`,
      { token: i, params: k ?? {} },
      S === g ? m : { signal: S }
    ))?.value, A = d ? await d(h, y, g, w) : await w(y, g);
    if (g?.aborted)
      throw new je(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
    return A;
  }
  return {
    call: f,
    async fetch(h, y, m) {
      if (!o.some((g) => g.startsWith("net:")))
        throw new je(403, "PLUGIN_CAPABILITY_DENIED", "插件没有网络访问能力");
      return f("net.fetch", { url: h, ...y }, m);
    },
    async download(h, y, m) {
      if (!o.some((g) => g.startsWith("net:")) || !o.includes("storage:blob"))
        throw new je(403, "PLUGIN_CAPABILITY_DENIED", "插件需要网络访问与 storage:blob 能力");
      return f("net.download", { url: h, ...y }, m);
    }
  };
}
function Sx(a, i, o) {
  if (typeof a != "object" || a === null || Array.isArray(a)) return a;
  const c = { ...a };
  return i != null && !("_seq" in c) && (c._seq = i, c.seq == null && (c.seq = i)), o && !("_bootId" in c) && (c._bootId = o), c;
}
function wx(a, i, o) {
  const c = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Set();
  let f = !1, h = !1, y, m = !1;
  function g() {
    m || f || (m = !0, queueMicrotask(() => {
      m = !1, j();
    }));
  }
  function w(x) {
    return !f && c.get(x.id) === x && x.subscriptions.size > 0;
  }
  function A(x) {
    return [...new Set([...x.subscriptions].map((B) => B.scope))];
  }
  function k(x) {
    if (d.delete(x))
      for (const B of x.members) B.job === x && (B.job = void 0);
  }
  function S(x) {
    x && (k(x), x.controller.abort());
  }
  function E(x, B) {
    w(x) && (x.failures++, x.retryAt = Date.now() + (x.failures > 3 ? 15e3 : 1e3), x.failures === 1 && a(x.id, B, "PLUGIN_EVENT_POLL_FAILED", "事件轮询失败", x.origin));
  }
  function q(x, B, M, G, F) {
    for (const de of [...x.subscriptions]) {
      if (de.scope !== B || !w(x) || !x.subscriptions.has(de)) continue;
      const re = (U) => {
        !w(x) || !x.subscriptions.has(de) || (de.dispose(), a(x.id, U, "PLUGIN_EVENT_FAILED", `处理 ${B} 事件失败`, x.origin));
      };
      try {
        const U = de.listener(Sx(structuredClone(M), G, F));
        U && typeof U.then == "function" && Promise.resolve(U).catch(re);
      } catch (U) {
        re(U);
      }
    }
  }
  function W(x, B, M) {
    for (const G of B)
      G.startsWith("planner:") && x.bridge.call("planner.get", { id: G.slice(8) }).then((F) => {
        w(x) && q(x, G, F, void 0, M);
      }).catch((F) => {
        w(x) && a(x.id, F, "PLUGIN_EVENT_RESET_FAILED", `恢复 ${G} 状态失败`, x.origin);
      });
  }
  async function v(x, B) {
    const { leader: M, members: G, controller: F } = x, de = G.slice(1), re = G.map((L) => A(L)), U = B.length > 32;
    if (U) {
      const L = (M.scopeOffset ?? 0) % B.length;
      M.scopeOffset = L + 32 >= B.length ? 0 : L + 32, B = B.slice(L, L + 32), re[0] = B;
    }
    const J = Math.min(...G.flatMap((L, Y) => re[Y].map((X) => L.cursor.get(X) ?? 0))), se = Date.now(), ce = U ? 1e3 : 1e4, ye = setTimeout(() => {
      d.has(x) && (E(M, new je(503, "PLUGIN_EVENTS_UNAVAILABLE", "事件通道暂不可用")), S(x), g());
    }, ce + 1e3);
    F.signal.addEventListener("abort", () => clearTimeout(ye), { once: !0 }), ye?.unref?.();
    try {
      const L = await M.bridge.call("events.poll", {
        after: J,
        scopes: B,
        waitMs: ce,
        ...de.length ? { peerTokens: de.map((C) => C.token) } : {}
      }, { signal: F.signal });
      if (!d.has(x)) return;
      de.length && (!Array.isArray(L.peerScopes) || L.peerScopes.length !== de.length) && (h = !0), (L.reset || L.bootId && G.some((C) => C.bootId && C.bootId !== L.bootId)) && o();
      for (const C of new Set(L.events.map((I) => I.scope))) i(C);
      const Y = de.length > 0 && L.events.length > 0 && L.events.every((C) => C.scope === "activity"), X = Date.now(), we = Y ? 250 : X - se < 50 ? L.events.length ? 20 : 50 : 0, Re = X + we;
      for (const [C, I] of G.entries()) {
        if (!w(I)) continue;
        const le = C ? L.peerScopes?.[C - 1] : B;
        if (C && h) continue;
        if (!Array.isArray(le) || C && !re[C].every((ke) => le.includes(ke))) {
          E(I, new je(403, "PLUGIN_CAPABILITY_DENIED", "插件没有事件订阅权限"));
          continue;
        }
        const ee = re[C].filter((ke) => le.includes(ke)), $ = I.bootId;
        if (L.bootId && (I.bootId = L.bootId), I.failures = 0, I.retryAt = Re, L.bootId && $ && $ !== L.bootId) {
          I.cursor.clear(), I.retryAt = 0, W(I, ee, L.bootId);
          continue;
        }
        for (const ke of L.events)
          ee.includes(ke.scope) && (J < (I.cursor.get(ke.scope) ?? 0) && ke.sequence <= I.cursor.get(ke.scope) || q(I, ke.scope, ke.value, ke.sequence, L.bootId));
        if (Number.isFinite(L.next)) for (const ke of ee) I.cursor.set(ke, L.next);
        L.reset && W(I, ee);
      }
    } catch (L) {
      d.has(x) && E(M, L);
    } finally {
      ye !== void 0 && clearTimeout(ye), k(x), g();
    }
  }
  function j() {
    if (y !== void 0 && clearTimeout(y), y = void 0, f) return;
    const x = Date.now(), B = [...c.values()].filter((U) => w(U) && !U.job), M = B.filter((U) => U.retryAt <= x).map((U) => ({ group: U, wanted: A(U) })), G = (U, J) => !J.some((se) => se.startsWith("planner:")) && J.every(U.allowsScope), F = (U) => M.filter((J) => G(U, J.wanted)).length, de = M.map((U) => ({ ...U, coverage: F(U.group) }));
    de.sort((U, J) => J.coverage - U.coverage || J.wanted.length - U.wanted.length);
    for (const { group: U, wanted: J } of de) {
      if (U.job) continue;
      const se = new Set(J), ce = [U];
      if (!h && J.length <= 32 && G(U, J)) {
        for (const L of M)
          if (!(L.group.job || L.group === U || !G(U, L.wanted)) && !(se.size + L.wanted.filter((Y) => !se.has(Y)).length > 32)) {
            ce.push(L.group);
            for (const Y of L.wanted) se.add(Y);
            if (ce.length === 33) break;
          }
      }
      const ye = { leader: U, members: ce, controller: new AbortController() };
      for (const L of ce) L.job = ye;
      d.add(ye), v(ye, [...se]);
    }
    const re = Math.min(...B.filter((U) => !U.job).map((U) => U.retryAt));
    Number.isFinite(re) && (y = setTimeout(j, Math.max(0, re - Date.now())), y.unref?.());
  }
  function R(x) {
    const B = c.get(x);
    B && (c.delete(x), B.job?.leader === B && S(B.job), g());
  }
  return {
    subscribe(x, B, M, G, F, de, re, U) {
      let J = c.get(x);
      (!J || J.origin !== re) && (R(x), J = { id: x, token: B, bridge: M, origin: re, allowsScope: U, subscriptions: /* @__PURE__ */ new Set(), cursor: /* @__PURE__ */ new Map(), failures: 0, retryAt: 0 }, c.set(x, J));
      const se = J, ce = () => {
        de.remove(ce), !(!se.subscriptions.delete(ye) || c.get(x) !== se) && (se.subscriptions.size === 0 ? R(x) : A(se).includes(G) || (se.cursor.delete(G), se.job?.leader === se && S(se.job), g()));
      }, ye = { scope: G, listener: F, dispose: ce }, L = !A(se).includes(G);
      if (se.subscriptions.add(ye), L && se.job && S(se.job), se.failures || (se.retryAt = 0), !h && !se.job) {
        const Y = A(se);
        for (const X of d) {
          if (X.members.length >= 33) continue;
          const we = A(X.leader);
          if (!we.some((Re) => Re.startsWith("planner:")) && !Y.some((Re) => Re.startsWith("planner:")) && (Y.every(X.leader.allowsScope) || we.every(se.allowsScope))) {
            S(X);
            break;
          }
        }
      }
      return g(), de.add(ce), { dispose: ce };
    },
    release: R,
    stop() {
      f = !0, y !== void 0 && clearTimeout(y);
      for (const x of d) S(x);
      c.clear();
    },
    get loopCount() {
      return d.size + [...c.values()].filter((x) => !x.job && w(x)).length;
    }
  };
}
const Nx = /* @__PURE__ */ new Set([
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
]), Uu = {
  activity: ["sessions", "tasks", "workspace"],
  cache: ["cache", "quota"],
  recovery: ["recovery", "automation"],
  automation: ["automation", "keepalive", "recovery"],
  config: ["config", "agents", "models", "tools", "mcp"],
  accounts: ["accounts", "cache", "quota", "keepalive", "recovery"],
  schedule: ["schedule"]
}, Ax = {
  sessions: ["sessions.send", "sessions.create", "sessions.continue", "sessions.abort", "sessions.approve", "sessions.compact", "attachments.send", "handoff.commit", "tasks.stop"],
  recovery: ["recovery.check", "recovery.watch", "recovery.unwatch"],
  automation: ["automation.set", "keepalive.session.set"],
  config: ["config.save", "agents.pool.set", "agents.rules.set", "providers.updateModel", "providers.updateModels"],
  accounts: ["accounts.refreshQuotas", "accounts.switch", "accounts.cancelPending", "accounts.saveCurrent", "accounts.beginAdd", "accounts.completeAdd", "accounts.rename", "accounts.delete"],
  schedule: ["schedule.save", "schedule.delete", "schedule.toggle", "schedule.runNow", "schedule.markRead", "schedule.markAllRead", "schedule.archiveRun", "schedule.prefs"]
}, Ex = new Map(Object.entries(Ax).flatMap(([a, i]) => i.map((o) => [o, a]))), jx = {
  "sessions.compact": ["keepalive", "cache"],
  "accounts.switch": ["cache", "keepalive", "recovery"]
}, Bu = 1500, Tx = /* @__PURE__ */ new Set([
  "sessions.history",
  "models.list",
  "accounts.list",
  "workspace.worktrees",
  "workspace.conflicts",
  "schedule.status",
  "schedule.list"
]);
function Ng() {
  return new je(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
}
function _x(a, i) {
  return i ? new Promise((o, c) => {
    const d = () => c(Ng());
    i.addEventListener("abort", d, { once: !0 }), i.aborted && d(), a.then(o, c).finally(() => i.removeEventListener("abort", d));
  }) : a;
}
function Cx() {
  const a = /* @__PURE__ */ new Map();
  function i(c) {
    const d = c === "sessions" || c.startsWith("session:") ? Uu.activity : c === "keepalive" ? Uu.automation : Uu[c];
    if (Array.isArray(d))
      for (const [f, h] of a) d.includes(h.family) && a.delete(f);
  }
  return {
    invalidate: i,
    clear: () => a.clear(),
    forPlugin(c) {
      const d = {}, f = /* @__PURE__ */ new Map();
      return async (h, y, m, g) => {
        const w = Ex.get(h);
        if (w) {
          const j = jx[h], R = () => {
            if (i(w), j)
              for (const x of j) i(x);
          };
          R();
          try {
            return await g(y, m);
          } finally {
            R();
          }
        }
        if (!Nx.has(h)) return g(y, m);
        if (!c()) throw new je(409, "PLUGIN_DISABLED", "插件未启用");
        let A, k;
        try {
          k = JSON.parse(JSON.stringify(y ?? {})), A = JSON.stringify(k, (j, R) => {
            if (!R || typeof R != "object" || Array.isArray(R)) return R;
            const x = R;
            return Object.fromEntries(Object.keys(x).sort().map((B) => [B, x[B]]));
          });
        } catch {
          return g(y, m);
        }
        const S = Date.now(), E = `${h}:${A}`;
        let q = a.get(E);
        q && q.expireAt <= S && (a.delete(E), q = void 0);
        const W = Tx.has(h);
        if (W && q && q.owner !== d && (f.get(h) ?? 0) <= S) {
          const j = await g(y, m);
          if (!c()) throw new je(409, "PLUGIN_DISABLED", "插件未启用");
          return f.set(h, Date.now() + Bu), structuredClone(j);
        }
        if (!q) {
          for (const [x, B] of a) B.expireAt <= S && a.delete(x);
          const j = new AbortController(), R = g(k, j.signal).then((x) => (W && !j.signal.aborted && f.set(h, Date.now() + Bu), x));
          q = o(h, E, d, j, R);
        }
        const v = q;
        v.waiters++;
        try {
          const j = await _x(v.pending, m);
          if (m?.aborted) throw Ng();
          if (!c()) throw new je(409, "PLUGIN_DISABLED", "插件未启用");
          return structuredClone(j);
        } catch (j) {
          if (v.owner !== d && !m?.aborted && c()) return structuredClone(await g(y, m));
          throw j;
        } finally {
          --v.waiters === 0 && v.expireAt === 1 / 0 && (a.get(E) === v && a.delete(E), v.controller.abort());
        }
      };
    }
  };
  function o(c, d, f, h, y) {
    const m = {
      family: c.slice(0, c.indexOf(".")),
      owner: f,
      controller: h,
      pending: y,
      expireAt: 1 / 0,
      waiters: 0
    };
    return m.pending = y.then((g) => (m.expireAt = Date.now() + Bu, g), (g) => {
      throw a.get(d) === m && a.delete(d), g;
    }), a.size >= 128 && a.delete(a.keys().next().value), a.set(d, m), m;
  }
}
const co = "data-ekdp-thinking-root", Bi = "[data-ekdp-thinking]", ed = "data-ekdp-thinking-source", Ag = {
  thinking: {
    selector: ".think",
    state(a) {
      const i = Dx(a);
      if (a.matches(Bi))
        return { open: i && a.hasAttribute("open"), streaming: a.hasAttribute("data-streaming") };
      const o = a.querySelector(".think-body"), c = i && !!(o && o.classList.contains("open")), d = a.classList.contains("streaming") || a.getAttribute("data-streaming") === "true";
      return { open: c, streaming: d };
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
function Ms(a, i) {
  return typeof a.classList?.contains == "function" ? a.classList.contains(i) : typeof a.className == "string" ? a.className.split(/\s+/).includes(i) : !1;
}
function Wr(a, i) {
  return typeof a.hasAttribute == "function" && a.hasAttribute(i) || typeof a.getAttribute == "function" && a.getAttribute(i) != null ? !0 : a[i] === !0;
}
function mo(a) {
  if (a.parentElement) return a.parentElement;
  const i = a.parentNode;
  return i && i.nodeType === 11 && i.host && typeof i.host == "object" ? i.host : null;
}
function Dx(a) {
  if (Wr(a, "hidden") || Wr(a, "inert")) return !1;
  let i = mo(a);
  for (; i; ) {
    if (Wr(i, "hidden") || Wr(i, "inert") || typeof i.tagName == "string" && i.tagName.toUpperCase() === "DETAILS" && !(typeof i.hasAttribute == "function" ? i.hasAttribute("open") : typeof i.getAttribute == "function" && i.getAttribute("open") != null) || (Ms(i, "ar-body") || Ms(i, "tf-body")) && !Ms(i, "open"))
      return !1;
    i = mo(i);
  }
  return !0;
}
function Rx(a) {
  if (typeof a.hasAttribute == "function") {
    if (a.hasAttribute("data-ekdp-owned")) return !0;
  } else if (typeof a.getAttribute == "function" && a.getAttribute("data-ekdp-owned") != null)
    return !0;
  return Ms(a, "ekdp-kct-translated") || Ms(a, "ekdp-kct-bar") || Ms(a, "think-time");
}
function Gm(a) {
  const i = a.querySelector(`[${ed}]`)?.getAttribute(ed);
  if (i != null) return i;
  const o = [], c = (d) => {
    if (!d || typeof d != "object") return;
    const f = d;
    if (d !== a && Rx(f)) return;
    const h = f.childNodes;
    if (h && h.length) {
      for (let y = 0; y < h.length; y += 1) c(h[y]);
      return;
    }
    if (typeof f.nodeValue == "string") {
      o.push(f.nodeValue);
      return;
    }
    typeof f.textContent == "string" && o.push(f.textContent);
  };
  return c(a), o.join("");
}
class Vm {
  registrations = /* @__PURE__ */ new Set();
  observer = null;
  doc = null;
  thinkingRoots = /* @__PURE__ */ new Set();
  scheduled = !1;
  options;
  schedule;
  constructor(i = {}) {
    this.options = i, this.schedule = i.schedule ?? ((o) => {
      typeof queueMicrotask == "function" ? queueMicrotask(o) : setTimeout(o, 0);
    });
  }
  /** Compatibility check: without these nodes the host DOM is not the one the
   * adapters were written against, so nothing is decorated and the caller can
   * report an incompatible host instead of decorating the wrong elements. */
  static hostSupported(i) {
    return !!i.querySelector(".chat, .chat-main, main");
  }
  register(i, o, c, d, f = !1) {
    const h = { target: i, decorator: o, onError: d, includeEnhanced: i === "thinking" && f, blocks: /* @__PURE__ */ new Map() };
    this.registrations.add(h), this.ensureObserving(), this.sweep();
    let y = !1;
    const m = () => {
      if (!y) {
        y = !0, this.registrations.delete(h);
        for (const g of [...h.blocks.keys()]) this.releaseBlock(h, g);
        this.registrations.size === 0 ? this.stop() : h.includeEnhanced && this.syncThinkingRoots();
      }
    };
    return c.add(m), { dispose: m };
  }
  /** Dispatches one batch. Exposed so a host that already re-renders on its own
   * schedule can trigger decoration without waiting for the microtask. */
  sweep() {
    if (this.registrations.size === 0) return;
    const i = this.doc;
    if (i) {
      this.syncThinkingRoots();
      for (const o of this.registrations) {
        const c = Ag[o.target];
        let d = [];
        try {
          if (d = Array.from(i.querySelectorAll(c.selector)), o.includeEnhanced)
            for (const h of this.thinkingRoots) d.push(...h.querySelectorAll(Bi));
        } catch (h) {
          o.onError?.(h);
          continue;
        }
        const f = new Set(d);
        for (const h of [...o.blocks.keys()])
          (!f.has(h) || !h.isConnected) && this.releaseBlock(o, h);
        for (const h of d) {
          const y = o.blocks.get(h);
          if (!y) {
            this.decorate(o, h, c);
            continue;
          }
          const m = c.state(h), g = Gm(h);
          if (!y.onUpdate || m.open === y.info.open && m.streaming === y.info.streaming && g === y.text) {
            y.text = g, y.info = {
              ...y.info,
              open: m.open,
              streaming: m.streaming,
              revision: y.revision
            };
            continue;
          }
          const w = {
            ...y.info,
            open: m.open,
            streaming: m.streaming,
            revision: y.revision
          };
          y.info = w, y.text = g;
          try {
            y.onUpdate(w);
          } catch (A) {
            o.onError?.(A);
          }
        }
      }
    }
  }
  decorate(i, o, c) {
    const d = c.state(o), f = {
      key: Ux(o),
      role: c.role?.(o),
      slot: i.target,
      open: d.open,
      streaming: d.streaming,
      revision: 0
    };
    let h;
    try {
      h = i.decorator(o, f);
    } catch (g) {
      i.onError?.(g);
      return;
    }
    const y = h && typeof h == "object" && typeof h.update == "function" ? h.update?.bind(h) : void 0, m = Mx(h);
    i.blocks.set(o, { info: f, revision: 0, release: m, onUpdate: y, text: Gm(o) });
  }
  releaseBlock(i, o) {
    const c = i.blocks.get(o);
    if (c) {
      i.blocks.delete(o);
      try {
        c.release();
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
    const c = (this.options.createObserver ?? ((d) => {
      const f = globalThis.MutationObserver;
      return typeof f != "function" ? null : new f((h) => d(h));
    }))((d) => this.handleMutations(d));
    c && (this.observer = c, this.observe(i.body));
  }
  observe(i) {
    this.observer?.observe(i, {
      childList: !0,
      subtree: !0,
      characterData: !0,
      attributes: !0,
      attributeFilter: ["class", "open", "hidden", "inert", "data-streaming", co, "data-ekdp-thinking", ed]
    });
  }
  syncThinkingRoots() {
    const i = this.doc;
    if (!i) return;
    const o = /* @__PURE__ */ new Set();
    if (Array.from(this.registrations).some((c) => c.includeEnhanced))
      for (const c of Array.from(i.querySelectorAll(`[${co}]`)))
        c.shadowRoot && o.add(c.shadowRoot);
    Array.from(this.thinkingRoots).some((c) => !o.has(c)) && (this.observer?.disconnect(), this.observe(i.body), this.thinkingRoots.clear());
    for (const c of o)
      this.thinkingRoots.has(c) || this.observe(c);
    this.thinkingRoots = o;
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
    let o = !1;
    const c = Array.from(this.registrations).some((d) => d.includeEnhanced);
    for (const d of i) {
      const f = d.target, h = _s(f);
      if (!(!h || Eg(h)) && !(!h.matches?.(".think") && Iu(h, ".think-time") && !Ox(d, c))) {
        if (c && (d.attributeName === co || d.attributeName === "data-ekdp-thinking") && (o = !0), d.type === "childList") {
          if (Lx(d)) continue;
          if (!o) {
            const m = d.addedNodes;
            for (let g = 0; m && g < m.length; g += 1) {
              const w = m[g], A = _s(w);
              if (A) {
                if (c && td(A)) {
                  o = !0;
                  break;
                }
                for (const k of this.registrations) {
                  const S = Ym(k);
                  if (Iu(A, S) || A.querySelector?.(S)) {
                    o = !0;
                    break;
                  }
                }
                if (o) break;
              }
            }
          }
          const y = d.removedNodes;
          if (y)
            for (let m = 0; m < y.length; m += 1) {
              const g = y[m];
              g && (this.releaseInside(g) || c && td(_s(g))) && (o = !0);
            }
        }
        for (const y of this.registrations) {
          const m = Iu(h, Ym(y));
          if (m) {
            const g = y.blocks.get(m);
            g && (g.revision += 1, g.info = { ...g.info, revision: g.revision }), o = !0;
          }
          if (d.type === "attributes")
            for (const [g, w] of y.blocks)
              g === m || g === h || zx(h, g) && (w.revision += 1, w.info = { ...w.info, revision: w.revision }, o = !0);
        }
      }
    }
    o && this.requestSweep();
  }
  /** Releases every decorated block inside a removed subtree. */
  releaseInside(i) {
    let o = !1;
    const c = _s(i);
    for (const d of this.registrations)
      for (const f of [...d.blocks.keys()])
        (f === c || c && c.contains(f) || !f.isConnected) && (this.releaseBlock(d, f), o = !0);
    return o;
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
      for (const o of [...i.blocks.keys()]) this.releaseBlock(i, o);
    this.registrations.clear(), this.stop();
  }
  get count() {
    return this.registrations.size;
  }
  /** Diagnostics: how many blocks are decorated right now, per plugin set. */
  get decoratedBlocks() {
    let i = 0;
    for (const o of this.registrations) i += o.blocks.size;
    return i;
  }
}
function Mx(a) {
  return typeof a == "function" ? a : a && typeof a.dispose == "function" ? () => a.dispose() : () => {
  };
}
function Ym(a) {
  const i = Ag[a.target].selector;
  return a.includeEnhanced ? `${i}, ${Bi}` : i;
}
function td(a) {
  const i = `[${co}]`;
  return !!(a?.matches(i) || a?.querySelector(i));
}
function Ox(a, i) {
  if (a.type !== "childList") return !1;
  for (const o of [a.addedNodes, a.removedNodes])
    if (o)
      for (let c = 0; c < o.length; c += 1) {
        const d = _s(o[c]);
        if (d && (d.matches?.(".think") || d.querySelector?.(".think") || i && (d.matches?.(Bi) || d.querySelector?.(Bi) || td(d))))
          return !0;
      }
  return !1;
}
function _s(a) {
  return a ? a.nodeType === 1 ? a : a.nodeType === 11 ? a.host ?? null : a.parentElement ?? null : null;
}
function Eg(a) {
  let i = a;
  for (; i; ) {
    if (i.hasAttribute?.("data-ekdp-owned")) return !0;
    i = i.parentElement;
  }
  return !1;
}
function Lx(a) {
  let i = 0;
  for (const o of [a.addedNodes, a.removedNodes])
    if (o)
      for (let c = 0; c < o.length; c += 1) {
        const d = _s(o[c]);
        if (d && (i += 1, !Eg(d)))
          return !1;
      }
  return i > 0;
}
function zx(a, i) {
  if (a.contains?.(i)) return !0;
  let o = mo(i);
  for (; o; ) {
    if (o === a) return !0;
    o = mo(o);
  }
  return !1;
}
function Iu(a, i) {
  return a.closest?.(i) ?? (a.matches?.(i) ? a : null);
}
function Ux(a) {
  const i = a.getAttribute("data-message-key") ?? a.getAttribute("data-block-key");
  if (i) return i;
  const o = a.id;
  if (o) return o;
  const c = Array.from(a.parentElement?.children ?? []).indexOf(a);
  return `${a.className || a.tagName}:${c}`;
}
const Bx = 6e4, Ix = 5, Hx = /* @__PURE__ */ new Set([
  "PLUGIN_IDENTITY_REJECTED",
  "PLUGIN_DISABLED",
  "MANAGER_CLOSED",
  "SAFE_MODE",
  "PLUGIN_NOT_FOUND",
  "PLUGIN_REVISION_MISMATCH",
  "PLUGIN_STARTUP_UNAVAILABLE"
]);
function nd(a, i = "RENDERER_ERROR") {
  const o = a, c = o && typeof o == "object" && typeof o.code == "string" && o.code ? o.code : i, d = o && typeof o == "object" && typeof o.status == "number" ? o.status : void 0, f = o && typeof o == "object" && typeof o.message == "string" && o.message ? o.message : String(a ?? i);
  return { code: c, status: d, message: f };
}
function qx(a, i) {
  const { code: o, status: c } = nd(a, "");
  return !!(c === 401 || o && Hx.has(o) || o && i?.has(o));
}
class Gx {
  windowMs;
  limit;
  now;
  extraPassive;
  onFault;
  onTrip;
  history = /* @__PURE__ */ new Map();
  trippedIds = /* @__PURE__ */ new Set();
  constructor(i = {}) {
    this.windowMs = typeof i.windowMs == "number" && Number.isFinite(i.windowMs) && i.windowMs > 0 ? i.windowMs : Bx, this.limit = typeof i.limit == "number" && Number.isFinite(i.limit) && i.limit >= 1 ? Math.floor(i.limit) : Ix, this.now = i.now ?? (() => Date.now()), this.extraPassive = i.passiveRefusals ? new Set(i.passiveRefusals) : /* @__PURE__ */ new Set(), this.onFault = i.onFault, this.onTrip = i.onTrip;
  }
  prune(i, o) {
    const c = this.history.get(i);
    if (!c || c.length === 0) return [];
    const d = o - this.windowMs, f = c.filter((h) => h > d);
    return f.length === 0 ? this.history.delete(i) : this.history.set(i, f), f;
  }
  isPassive(i) {
    return qx(i, this.extraPassive);
  }
  count(i) {
    return this.prune(i, this.now()).length;
  }
  isTripped(i) {
    return this.trippedIds.has(i);
  }
  record(i, o) {
    const { code: c, message: d } = nd(o);
    if (this.isPassive(o))
      return {
        ignored: !0,
        tripped: !1,
        fatal: !1,
        count: this.count(i),
        limit: this.limit,
        code: c,
        message: d
      };
    const f = this.now(), h = this.prune(i, f);
    if (h.push(f), h.length >= this.limit) {
      this.history.delete(i), this.trippedIds.add(i);
      const m = {
        ignored: !1,
        tripped: !0,
        fatal: !0,
        count: h.length,
        limit: this.limit,
        code: c,
        message: d
      };
      return this.onFault?.(i, o, m), this.onTrip?.(i, o, m), m;
    }
    this.history.set(i, h);
    const y = {
      ignored: !1,
      tripped: !1,
      fatal: !1,
      count: h.length,
      limit: this.limit,
      code: c,
      message: d
    };
    return this.onFault?.(i, o, y), y;
  }
  recordActivationFailure(i, o) {
    const { code: c, message: d } = nd(o, "PLUGIN_ACTIVATION_FAILED");
    if (this.isPassive(o))
      return {
        ignored: !0,
        tripped: !1,
        fatal: !1,
        count: this.count(i),
        limit: this.limit,
        code: c,
        message: d
      };
    this.history.delete(i), this.trippedIds.add(i);
    const f = {
      ignored: !1,
      tripped: !0,
      fatal: !0,
      count: 1,
      limit: this.limit,
      code: c,
      message: d
    };
    return this.onFault?.(i, o, f), this.onTrip?.(i, o, f), f;
  }
  reset(i) {
    this.history.delete(i), this.trippedIds.delete(i);
  }
  clear() {
    this.history.clear(), this.trippedIds.clear();
  }
}
function Vx(a) {
  return new Gx(a);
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
`, Km = "data-ekd-kit-styles", jg = `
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
${Yx}`.trim(), eo = /* @__PURE__ */ new WeakMap();
function Kx(a) {
  if (!a) return "";
  let i;
  try {
    i = a();
  } catch {
    return "";
  }
  const o = i?.tokens;
  if (!o) return "";
  const d = [
    ["--ekdp-bg", o["--color-bg"]],
    ["--ekdp-bg-secondary", o["--color-bg-secondary"]],
    ["--ekdp-surface", o["--color-surface"]],
    ["--ekdp-surface-elevated", o["--color-surface-elevated"]],
    ["--ekdp-text", o["--color-text"]],
    ["--ekdp-text-secondary", o["--color-text-secondary"]],
    ["--ekdp-text-muted", o["--color-text-muted"]],
    ["--ekdp-line", o["--color-line"]],
    ["--ekdp-border", o["--color-border"]],
    ["--ekdp-hover", o["--color-hover"]],
    ["--ekdp-active", o["--color-active"]],
    ["--ekdp-accent", o["--color-accent"]],
    ["--ekdp-success", o["--color-success"]],
    ["--ekdp-warning", o["--color-warning"]],
    ["--ekdp-danger", o["--color-danger"]],
    ["--ekdp-radius-sm", o["--radius-sm"]],
    ["--ekdp-radius-md", o["--radius-md"]],
    ["--ekdp-radius-lg", o["--radius-lg"]],
    ["--ekdp-shadow-sm", o["--shadow-sm"]],
    ["--ekdp-shadow-md", o["--shadow-md"]],
    ["--ekdp-font-ui", o["--font-ui"]],
    ["--ekdp-font-mono", o["--font-mono"]],
    ["--ekdp-text-xs", o["--text-xs"]],
    ["--ekdp-text-sm", o["--text-sm"]],
    ["--ekdp-text-md", o["--text-md"]],
    ["--ekdp-space-1", o["--space-1"]],
    ["--ekdp-space-2", o["--space-2"]],
    ["--ekdp-space-3", o["--space-3"]],
    ["--ekdp-space-4", o["--space-4"]],
    ["--ekdp-space-5", o["--space-5"]],
    ["--ekdp-space-6", o["--space-6"]]
  ].filter(([, f]) => typeof f == "string" && f.trim().length > 0).map(([f, h]) => `  ${f}: ${h};`).join(`
`);
  return d ? `:root, :host, [data-ekdp-scheme="${i.scheme}"] {
${d}
}
` : "";
}
function Tg(a, i = {}) {
  const o = a ?? (typeof document < "u" ? document : null);
  if (!o)
    return { syncTheme() {
    }, dispose() {
    } };
  const c = typeof o.createElement == "function", d = c ? o : o.ownerDocument ?? (typeof document < "u" ? document : null), f = c ? o.head ?? o.documentElement ?? o.body : o;
  if (!d || !f || typeof f.append != "function")
    return { syncTheme() {
    }, dispose() {
    } };
  let h = eo.get(o);
  const y = typeof i.cssText == "string" && i.cssText.trim() ? i.cssText : jg;
  if (h && h.styleEl.isConnected !== !1)
    h.refs += 1, i.cssText && i.cssText.trim() && i.cssText.length > h.baseCss.length && (h.baseCss = i.cssText), i.theme && !h.theme && (h.theme = i.theme, h.stopWatch = ho(d, h.syncTheme).dispose), h.syncTheme();
  else {
    const g = f.querySelector?.(`style[${Km}]`), w = g ?? d.createElement("style");
    w.setAttribute(Km, "true"), g || f.append(w);
    const A = {
      styleEl: w,
      refs: 1,
      baseCss: y,
      theme: i.theme,
      syncTheme() {
        const k = Kx(A.theme), S = k ? `${A.baseCss}
${k}` : A.baseCss;
        A.styleEl.textContent !== S && (A.styleEl.textContent = S);
      },
      stopWatch: () => {
      }
    };
    i.theme && (A.stopWatch = ho(d, A.syncTheme).dispose), A.syncTheme(), eo.set(o, A), h = A;
  }
  let m = !1;
  return {
    syncTheme() {
      m || h?.syncTheme();
    },
    dispose() {
      m || !h || (m = !0, h.refs -= 1, h.refs <= 0 && (h.stopWatch(), h.styleEl.remove?.(), eo.get(o) === h && eo.delete(o)));
    }
  };
}
function Ha(a, i) {
  let o = !1;
  return Object.assign(a, { dispose: () => {
    if (!o) {
      o = !0;
      try {
        i();
      } finally {
        a.remove?.();
      }
    }
  } });
}
function Ci(a) {
  if (a && typeof a == "object" && "dispose" in a && typeof a.dispose == "function")
    try {
      a.dispose();
    } catch {
    }
}
function ml(a, i, o, c, d) {
  !i || typeof i.addEventListener != "function" || (i.addEventListener(o, c, d), a.push({ target: i, type: o, listener: c, options: d }));
}
function Di(a) {
  for (const i of a.splice(0, a.length))
    i.target.removeEventListener?.(i.type, i.listener, i.options);
}
function Hu(a, i, o) {
  if (typeof o == "string") {
    const c = a.createElement("p");
    return c.className = "ekdp-kit-text", c.textContent = o, i.append(c), null;
  }
  return i.append(o), o;
}
function $m(a = {}) {
  function i() {
    const v = a.document ?? (typeof document < "u" ? document : null);
    if (!v)
      throw new Error("当前环境缺少 document，无法创建插件 UI 组件");
    return v;
  }
  function o(v) {
    a.onDispose?.(v);
  }
  function c(v, j, R) {
    if (typeof a.onCallbackError == "function") {
      a.onCallbackError(v, { component: j, callback: R });
      return;
    }
    typeof console < "u" && console.warn(`[ekdp-kit:${j}.${R}]`, v);
  }
  function d(v, j, R) {
    try {
      const x = R();
      return x && (typeof x == "object" || typeof x == "function") && typeof x.then == "function" && Promise.resolve(x).catch((B) => {
        c(B, v, j);
      }), x;
    } catch (x) {
      c(x, v, j);
      return;
    }
  }
  function f(v) {
    const j = i(), R = j.createElement("button"), x = v.variant ?? "secondary", B = v.size ?? "md", M = !!v.loading, G = !!(v.disabled || M);
    if (R.type = v.type ?? "button", R.setAttribute("type", R.type), R.className = `ekdp-kit-btn ekdp-kit-btn--${x} ekdp-kit-btn--${B}${M ? " is-loading" : ""}`, R.disabled = G, G && R.setAttribute("disabled", ""), M && R.setAttribute("aria-busy", "true"), v.ariaLabel && R.setAttribute("aria-label", v.ariaLabel), M) {
      const re = j.createElement("span");
      re.className = "ekdp-kit-spinner ekdp-kit-spinner--sm", re.setAttribute("aria-hidden", "true"), R.append(re);
    }
    const F = j.createElement("span");
    F.className = "ekdp-kit-btn-label", F.textContent = v.label, R.append(F);
    const de = [];
    return typeof v.onClick == "function" && ml(de, R, "click", (re) => {
      R.disabled || R.hasAttribute("disabled") || d("button", "onClick", () => v.onClick?.(re));
    }), Ha(R, () => Di(de));
  }
  function h(v = {}) {
    const R = i().createElement("input"), x = v.type ?? "text";
    R.type = x, R.setAttribute("type", x), R.className = "ekdp-kit-input", R.value = v.value ?? "", R.setAttribute("value", R.value), v.placeholder !== void 0 && (R.placeholder = v.placeholder, R.setAttribute("placeholder", v.placeholder)), v.name !== void 0 && (R.name = v.name, R.setAttribute("name", v.name)), v.min !== void 0 && R.setAttribute("min", String(v.min)), v.max !== void 0 && R.setAttribute("max", String(v.max)), v.step !== void 0 && R.setAttribute("step", String(v.step)), v.pattern !== void 0 && R.setAttribute("pattern", v.pattern), v.autocomplete !== void 0 && R.setAttribute("autocomplete", v.autocomplete), v.required && (R.required = !0, R.setAttribute("required", ""), R.setAttribute("aria-required", "true")), v.ariaLabel && R.setAttribute("aria-label", v.ariaLabel), R.disabled = !!v.disabled, v.disabled && R.setAttribute("disabled", "");
    const B = [];
    return typeof v.onInput == "function" && ml(B, R, "input", (M) => {
      d("input", "onInput", () => v.onInput?.(String(R.value ?? ""), M));
    }), typeof v.onChange == "function" && ml(B, R, "change", (M) => {
      d("input", "onChange", () => v.onChange?.(String(R.value ?? ""), M));
    }), Ha(R, () => Di(B));
  }
  function y(v) {
    const j = i(), R = j.createElement("select");
    R.className = "ekdp-kit-select", v.ariaLabel && R.setAttribute("aria-label", v.ariaLabel), v.required && (R.required = !0, R.setAttribute("required", ""), R.setAttribute("aria-required", "true")), R.disabled = !!v.disabled, v.disabled && R.setAttribute("disabled", "");
    const x = v.value ?? v.options[0]?.value ?? "";
    for (const M of v.options) {
      const G = j.createElement("option");
      G.value = M.value, G.setAttribute("value", M.value), G.textContent = M.label, M.disabled && (G.disabled = !0, G.setAttribute("disabled", "")), M.value === x && (G.selected = !0, G.setAttribute("selected", "")), R.append(G);
    }
    R.value = x;
    const B = [];
    return typeof v.onChange == "function" && ml(B, R, "change", (M) => {
      d("select", "onChange", () => v.onChange?.(String(R.value ?? ""), M));
    }), Ha(R, () => Di(B));
  }
  function m(v = {}) {
    const j = i(), R = j.createElement("div");
    R.className = "ekdp-kit-switch-row";
    let x = !!v.checked;
    const B = !!v.disabled, M = j.createElement("button");
    M.type = "button", M.setAttribute("type", "button"), M.setAttribute("role", "switch"), M.className = `ekdp-kit-switch${x ? " is-checked" : ""}`, M.setAttribute("aria-checked", String(x)), M.setAttribute("data-checked", String(x)), (v.ariaLabel || v.label) && M.setAttribute("aria-label", v.ariaLabel ?? v.label ?? ""), M.disabled = B, B && M.setAttribute("disabled", "");
    const G = j.createElement("span");
    G.className = "ekdp-kit-switch-thumb", G.setAttribute("aria-hidden", "true"), M.append(G);
    const F = (J) => {
      x = !!J, M.setAttribute("aria-checked", String(x)), M.setAttribute("data-checked", String(x)), M.classList.toggle("is-checked", x);
    }, de = (J) => {
      M.disabled || M.hasAttribute("disabled") || (F(!x), typeof v.onChange == "function" && d("switch", "onChange", () => v.onChange?.(x, J)));
    }, re = [];
    if (ml(re, M, "click", de), v.label || v.description) {
      const J = j.createElement("div");
      if (J.className = "ekdp-kit-switch-copy", v.label) {
        const se = j.createElement("span");
        se.className = "ekdp-kit-switch-label", se.textContent = v.label, J.append(se);
      }
      if (v.description) {
        const se = j.createElement("span");
        se.className = "ekdp-kit-switch-desc", se.textContent = v.description, J.append(se);
      }
      R.append(J, M);
    } else
      R.append(M);
    const U = Ha(R, () => Di(re));
    return Object.defineProperty(U, "checked", {
      enumerable: !0,
      get: () => x
    }), Object.defineProperty(U, "button", {
      enumerable: !0,
      get: () => M
    }), Object.assign(U, { setChecked: F });
  }
  function g(v) {
    const j = i(), R = j.createElement("div");
    R.className = "ekdp-kit-list-wrap";
    let x = [];
    const B = () => {
      for (const F of x.splice(0, x.length))
        try {
          F();
        } catch {
        }
      R.replaceChildren();
    }, M = (F) => {
      if (B(), !F.length) {
        const re = j.createElement("div");
        re.className = "ekdp-kit-list-empty", re.textContent = v.emptyText ?? "暂无数据", R.append(re);
        return;
      }
      const de = j.createElement("ul");
      de.className = "ekdp-kit-list", F.forEach((re, U) => {
        let J;
        try {
          if (J = v.renderItem(re, U), J && (typeof J == "object" || typeof J == "function") && typeof J.then == "function") {
            Promise.resolve(J).catch((ce) => {
              c(ce, "list", "renderItem");
            });
            return;
          }
        } catch (ce) {
          if (typeof a.onCallbackError == "function") {
            c(ce, "list", "renderItem");
            return;
          }
          throw ce;
        }
        const se = j.createElement("li");
        se.className = "ekdp-kit-list-item", typeof J == "string" ? se.textContent = J : J && (se.append(J), x.push(() => Ci(J))), de.append(se);
      }), R.append(de);
    };
    M(v.items);
    const G = Ha(R, B);
    return Object.assign(G, { update: M });
  }
  function w(v, j, R, x) {
    const B = i(), M = B.createElement("div");
    M.className = `ekdp-kit-overlay ekdp-kit-${v}-backdrop`, M.setAttribute("role", "presentation");
    const G = B.createElement(v === "drawer" ? "aside" : "div");
    G.className = `ekdp-kit-${v}`, G.setAttribute("role", "dialog"), G.setAttribute("aria-modal", "true"), G.setAttribute("aria-label", j), v === "drawer" && x.width !== void 0 && (G.style.width = typeof x.width == "number" ? `${x.width}px` : x.width);
    const F = B.createElement("div");
    F.className = `ekdp-kit-${v}-head`;
    const de = B.createElement("h3");
    de.className = `ekdp-kit-${v}-title`, de.textContent = j;
    const re = B.createElement("button");
    re.type = "button", re.setAttribute("type", "button"), re.className = "ekdp-kit-icon-btn", re.setAttribute("aria-label", "关闭"), re.textContent = "×", F.append(de, re);
    const U = B.createElement("div");
    U.className = `ekdp-kit-${v}-body`;
    const J = Hu(B, U, R);
    G.append(F, U);
    const se = [];
    if (v === "modal" && x.actions && x.actions.length > 0) {
      const ee = B.createElement("div");
      ee.className = "ekdp-kit-modal-foot";
      for (const $ of x.actions) {
        const ke = f({
          label: $.label,
          variant: $.variant,
          size: $.size ?? "sm",
          disabled: $.disabled,
          loading: $.loading,
          onClick: async (Oe) => {
            if (typeof $.onClick == "function")
              try {
                await $.onClick(Oe);
              } catch (ie) {
                c(ie, "modal", "action.onClick");
                return;
              }
            $.closeOnClick !== !1 && C();
          }
        });
        se.push(ke), ee.append(ke);
      }
      G.append(ee);
    }
    M.append(G);
    const ce = [];
    let ye = !1, L = !1, Y = null;
    const X = () => Di(ce), we = () => {
      const ee = Y;
      if (Y = null, ee)
        try {
          ee.dispose();
        } catch {
        }
      M.remove?.();
    }, Re = (ee) => {
      const $ = ee.key;
      ($ === "Escape" || $ === "Esc") && (ee.preventDefault?.(), C());
    }, C = () => {
      ye && (ye = !1, X(), we(), typeof x.onClose == "function" && d(v, "onClose", () => x.onClose()));
    }, I = () => {
      if (L || ye) return;
      let ee;
      if (typeof a.mountOverlay == "function") {
        const $ = a.mountOverlay(M, {
          kind: v,
          title: j,
          target: x.container ?? null
        });
        typeof $ == "function" ? ee = { dispose: $ } : $ && typeof $.dispose == "function" ? ee = $ : ee = { dispose: () => {
          M.remove?.();
        } };
        const ke = ee.container ?? M.parentElement;
        ke && !ke.classList?.contains("ekdp-kit-overlay-host") && ke.id !== "ekdp-floating-layer" ? M.classList?.add("is-contained") : M.classList?.remove("is-contained");
      } else {
        const $ = x.container ?? (typeof a.overlayContainer == "function" ? a.overlayContainer() : a.overlayContainer) ?? null;
        if (!$ || $ === B.body || $ === B.documentElement)
          throw new je(
            403,
            "PLUGIN_OVERLAY_HOST_REQUIRED",
            "创建弹窗或抽屉需要宿主受控覆盖层回调或受管容器，禁止直接挂载到 document.body"
          );
        M.classList?.add("is-contained"), $.append(M), ee = {
          container: $,
          dispose: () => {
            M.remove?.();
          }
        };
      }
      Y = ee, ye = !0, ml(ce, re, "click", () => C()), ml(ce, M, "click", ($) => {
        $.target === M && C();
      }), ml(ce, B, "keydown", Re);
    }, le = () => {
      if (!L) {
        L = !0, ye = !1, X();
        for (const ee of se.splice(0, se.length)) ee.dispose();
        Ci(J), we();
      }
    };
    try {
      I();
    } catch (ee) {
      throw le(), ee;
    }
    return o(le), Object.defineProperty(M, "isOpen", {
      enumerable: !0,
      get: () => ye
    }), Object.assign(M, { open: I, close: C, dispose: le });
  }
  function A(v) {
    return w("drawer", v.title, v.content, {
      width: v.width,
      container: v.container,
      onClose: v.onClose
    });
  }
  function k(v) {
    return w("modal", v.title, v.content, {
      actions: v.actions ? [...v.actions] : void 0,
      container: v.container,
      onClose: v.onClose
    });
  }
  function S(v) {
    const j = i(), R = j.createElement("div");
    R.className = "ekdp-kit-empty";
    const x = j.createElement("div");
    if (x.className = "ekdp-kit-empty-title", x.textContent = v.title, R.append(x), v.description) {
      const M = j.createElement("p");
      M.className = "ekdp-kit-empty-desc", M.textContent = v.description, R.append(M);
    }
    let B = null;
    if (v.action) {
      const M = j.createElement("div");
      M.className = "ekdp-kit-empty-action", typeof v.action.tagName == "string" ? B = v.action : B = f(v.action), M.append(B), R.append(M);
    }
    return Ha(R, () => Ci(B));
  }
  function E(v = {}) {
    const j = i(), R = j.createElement("div");
    R.className = "ekdp-kit-loading", R.setAttribute("role", "status"), R.setAttribute("aria-live", "polite");
    const x = j.createElement("span");
    x.className = "ekdp-kit-spinner", x.setAttribute("aria-hidden", "true");
    const B = j.createElement("span");
    return B.className = "ekdp-kit-loading-label", B.textContent = v.label ?? "加载中…", R.append(x, B), Ha(R, () => {
    });
  }
  function q(v) {
    const j = i(), R = j.createElement("section");
    if (R.className = "ekdp-kit-card", v.title || v.description) {
      const G = j.createElement("header");
      if (G.className = "ekdp-kit-card-head", v.title) {
        const F = j.createElement("h4");
        F.className = "ekdp-kit-card-title", F.textContent = v.title, G.append(F);
      }
      if (v.description) {
        const F = j.createElement("p");
        F.className = "ekdp-kit-card-desc", F.textContent = v.description, G.append(F);
      }
      R.append(G);
    }
    const x = j.createElement("div");
    x.className = "ekdp-kit-card-body";
    const B = Hu(j, x, v.body);
    R.append(x);
    let M = null;
    if (v.footer !== void 0) {
      const G = j.createElement("footer");
      G.className = "ekdp-kit-card-foot", M = Hu(j, G, v.footer), R.append(G);
    }
    return Ha(R, () => {
      Ci(B), Ci(M);
    });
  }
  function W(v) {
    const R = i().createElement("span"), x = v.tone ?? "neutral";
    return R.className = `ekdp-kit-badge ekdp-kit-badge--${x}`, R.textContent = v.label, Ha(R, () => {
    });
  }
  return {
    createButton: f,
    createInput: h,
    createSelect: y,
    createSwitch: m,
    createList: g,
    createDrawer: A,
    createModal: k,
    createEmptyState: S,
    createLoadingState: E,
    createCard: q,
    createBadge: W
  };
}
const $x = "allow-scripts", Xx = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none';", Zx = 32, Qx = 1e4, Px = 4 * 1024 * 1024, Xm = 120, Fx = 2 * 1024 * 1024, Jx = /* @__PURE__ */ new Set(["text/markdown", "text/plain", "application/json", "text/csv"]), Wx = 1e3;
function e0(a) {
  const i = String(a ?? "").split(";")[0].trim().toLowerCase();
  return Jx.has(i) ? i : "";
}
function t0(a) {
  const o = String(a ?? "").replace(/[\u0000-\u001f\u007f]+/g, "").split(/[\\/]+/).map((d) => d.trim()).filter((d) => d.length > 0 && d !== "." && d !== ".."), c = (o[o.length - 1] ?? "").replace(/^\.+/, "").trim();
  return c ? c.length > Xm ? c.slice(0, Xm) : c : "export.txt";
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
function go(a) {
  return a >= "a" && a <= "z" || a >= "A" && a <= "Z" || a === "_" || a === "$";
}
function _g(a) {
  return go(a) || a >= "0" && a <= "9";
}
function Cg(a) {
  return a === " " || a === "	" || a === `
` || a === "\r" || a === "\f" || a === "\v";
}
function qa(a, i) {
  let o = i;
  const c = a.length;
  for (; o < c; ) {
    const d = a[o];
    if (Cg(d)) {
      o += 1;
      continue;
    }
    if (d === "/" && a[o + 1] === "/") {
      for (o += 2; o < c && a[o] !== `
` && a[o] !== "\r"; ) o += 1;
      continue;
    }
    if (d === "/" && a[o + 1] === "*") {
      for (o += 2; o < c && !(a[o] === "*" && a[o + 1] === "/"); ) o += 1;
      o = Math.min(c, o + 2);
      continue;
    }
    break;
  }
  return o;
}
function ql(a, i) {
  if (i >= a.length || !go(a[i])) return null;
  let o = i + 1;
  for (; o < a.length && _g(a[o]); ) o += 1;
  return { word: a.slice(i, o), end: o };
}
function Zm(a) {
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
  let o = "", c = 0, d = 0, f = 0, h = 0;
  const y = [];
  let m = "none", g = "", w = null, A = null;
  const k = () => m === "none" ? !0 : m === "ident" ? n0.has(g) : m === "punct" ? g !== "++" && g !== "--" : !1;
  for (; c < i; ) {
    const S = a[c];
    if (Cg(S)) {
      o += S, c += 1;
      continue;
    }
    if (S === "/" && a[c + 1] === "/") {
      const E = c;
      for (c += 2; c < i && a[c] !== `
` && a[c] !== "\r"; ) c += 1;
      o += a.slice(E, c);
      continue;
    }
    if (S === "/" && a[c + 1] === "*") {
      const E = c;
      for (c += 2; c < i && !(a[c] === "*" && a[c + 1] === "/"); ) c += 1;
      c = Math.min(i, c + 2), o += a.slice(E, c);
      continue;
    }
    if (S === "'" || S === '"') {
      const E = c, q = S;
      for (c += 1; c < i; ) {
        if (a[c] === "\\") {
          c += 2;
          continue;
        }
        if (a[c] === q) {
          c += 1;
          break;
        }
        c += 1;
      }
      o += a.slice(E, c), m = "string", g = q;
      continue;
    }
    if (S === "`") {
      const E = c;
      for (c += 1; c < i; ) {
        if (a[c] === "\\") {
          c += 2;
          continue;
        }
        if (a[c] === "$" && a[c + 1] === "{") {
          c += 2, y.push(d), d += 1;
          break;
        }
        if (a[c] === "`") {
          c += 1;
          break;
        }
        c += 1;
      }
      o += a.slice(E, c), m = "string", g = "`";
      continue;
    }
    if (S === "/" && k()) {
      const E = c;
      c += 1;
      let q = !1;
      for (; c < i; ) {
        const W = a[c];
        if (W === "\\") {
          c += 2;
          continue;
        }
        if (W === `
` || W === "\r") break;
        if (W === "[") {
          q = !0, c += 1;
          continue;
        }
        if (W === "]") {
          q = !1, c += 1;
          continue;
        }
        if (W === "/" && !q) {
          for (c += 1; c < i && go(a[c]); ) c += 1;
          break;
        }
        c += 1;
      }
      o += a.slice(E, c), m = "string", g = "/";
      continue;
    }
    if (S === "{") {
      d += 1, o += S, c += 1, m = "punct", g = "{";
      continue;
    }
    if (S === "}") {
      if (d = Math.max(0, d - 1), y.length > 0 && y[y.length - 1] === d) {
        y.pop();
        const E = c;
        for (c += 1; c < i; ) {
          if (a[c] === "\\") {
            c += 2;
            continue;
          }
          if (a[c] === "$" && a[c + 1] === "{") {
            c += 2, y.push(d), d += 1;
            break;
          }
          if (a[c] === "`") {
            c += 1;
            break;
          }
          c += 1;
        }
        o += a.slice(E, c), m = "string", g = "`";
        continue;
      }
      o += S, c += 1, m = "close", g = "}";
      continue;
    }
    if (S === "(") {
      f += 1, o += S, c += 1, m = "punct", g = "(";
      continue;
    }
    if (S === ")") {
      f = Math.max(0, f - 1), o += S, c += 1, m = "close", g = ")";
      continue;
    }
    if (S === "[") {
      h += 1, o += S, c += 1, m = "punct", g = "[";
      continue;
    }
    if (S === "]") {
      h = Math.max(0, h - 1), o += S, c += 1, m = "close", g = "]";
      continue;
    }
    if (go(S)) {
      const E = ql(a, c);
      if (d === 0 && f === 0 && h === 0 && g !== "." && E.word === "export") {
        const W = qa(a, E.end), v = ql(a, W);
        if (v && v.word === "default") {
          const j = qa(a, v.end), R = ql(a, j);
          let x = null;
          if (R && R.word === "async") {
            const B = qa(a, R.end), M = ql(a, B);
            if (M && M.word === "function") {
              let G = qa(a, M.end);
              a[G] === "*" && (G = qa(a, G + 1));
              const F = ql(a, G);
              F && (x = F.word);
            }
          } else if (R && R.word === "function") {
            let B = qa(a, R.end);
            a[B] === "*" && (B = qa(a, B + 1));
            const M = ql(a, B);
            M && (x = M.word);
          } else if (R && R.word === "class") {
            const B = qa(a, R.end), M = ql(a, B);
            M && (x = M.word);
          }
          if (x) {
            A = x, c = j, m = "none", g = "";
            continue;
          }
          A = "__ekdpDefaultExport", o += "const __ekdpDefaultExport = ", c = j, m = "punct", g = "=";
          continue;
        }
        if (v && (v.word === "function" || v.word === "async" || v.word === "class" || v.word === "const" || v.word === "let" || v.word === "var")) {
          c = W, m = "none", g = "";
          continue;
        }
        if (a[W] === "{") {
          let j = W + 1;
          for (; j < i && a[j] !== "}"; ) j += 1;
          if (j < i) {
            const R = a.slice(W + 1, j);
            for (const B of R.split(",")) {
              const M = B.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n\r]*/g, "").trim();
              if (!M) continue;
              const G = /^([A-Za-z_$][A-Za-z0-9_$]*)(?:\s+as\s+([A-Za-z_$][A-Za-z0-9_$]*))?$/.exec(M);
              if (!G) continue;
              const F = G[1], de = G[2] ?? F;
              de === "mount" && (w = F), de === "default" && (A = F);
            }
            let x = qa(a, j + 1);
            a[x] === ";" && (x += 1), c = x, m = "punct", g = ";";
            continue;
          }
        }
      }
      o += E.word, c = E.end, m = "ident", g = E.word;
      continue;
    }
    if (S >= "0" && S <= "9") {
      const E = c;
      for (c += 1; c < i && (_g(a[c]) || a[c] === "."); ) c += 1;
      o += a.slice(E, c), m = "number", g = a.slice(E, c);
      continue;
    }
    if (S === "+" && a[c + 1] === "+" || S === "-" && a[c + 1] === "-") {
      const E = a.slice(c, c + 2);
      o += E, c += 2, m = "punct", g = E;
      continue;
    }
    o += S, c += 1, m = "punct", g = S;
  }
  return { code: o, namedMountExpr: w, defaultExpr: A };
}
function i0(a) {
  if (!a?.tokens) return "";
  const i = [];
  for (const [o, c] of Object.entries(a.tokens)) {
    if (!/^--[A-Za-z0-9_-]+$/.test(o)) continue;
    const d = String(c ?? "").replace(/[{};<>]/g, "").trim();
    d && i.push(`${o}:${d};`);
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
  const redact = (${Wu.toString()})();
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
  const o = typeof a == "string" ? { frameSource: a, ...i } : a, c = o.theme?.scheme === "light" ? "light" : "dark", d = i0(o.theme), f = o.baseStyles?.trim() ? a0(o.baseStyles) : jg, h = o.title ? `<title>${l0(o.title)}</title>` : "", y = s0(o.frameSource ?? ""), m = [
    ";(() => {",
    "  const __ekdpPick = (candidate) => {",
    '    if (typeof candidate === "function") return candidate;',
    '    if (candidate && typeof candidate.mount === "function") return candidate.mount.bind(candidate);',
    "    return null;",
    "  };",
    "  let __ekdpEntry = null;"
  ];
  y.namedMountExpr && m.push(`  try { __ekdpEntry = __ekdpPick(${y.namedMountExpr}); } catch {}`), m.push(
    '  if (!__ekdpEntry) { try { if (typeof mount !== "undefined") __ekdpEntry = __ekdpPick(mount); } catch {} }'
  ), y.defaultExpr && m.push(
    `  if (!__ekdpEntry) { try { __ekdpEntry = __ekdpPick(${y.defaultExpr}); } catch {} }`
  ), m.push(
    "  if (!__ekdpEntry) { try { __ekdpEntry = __ekdpPick(globalThis.__ekdpMount); } catch {} }",
    '  if (typeof window.__ekdpSandboxReady === "function") { window.__ekdpSandboxReady(__ekdpEntry); }',
    "})();"
  );
  const g = Zm(o0(o.nonce ?? "")), w = Zm(`${y.code}
${m.join(`
`)}`);
  return [
    "<!doctype html>",
    `<html data-color-scheme="${c}" data-ekdp-scheme="${c}">`,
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
    `<script>${g}<\/script>`,
    `<script type="module">${w}<\/script>`,
    "</body>",
    "</html>"
  ].filter(Boolean).join(`
`);
}
function Dg(a, i = "PLUGIN_RPC_ERROR") {
  if (a instanceof je)
    return { code: a.code, status: a.status, message: a.message };
  if (a && typeof a == "object") {
    const o = a;
    return {
      code: typeof o.code == "string" && o.code ? o.code : i,
      status: typeof o.status == "number" ? o.status : 500,
      message: typeof o.message == "string" && o.message ? o.message : String(a),
      stack: typeof o.stack == "string" ? o.stack : void 0
    };
  }
  return {
    code: i,
    status: 500,
    message: String(a ?? i)
  };
}
function u0(a) {
  const i = Dg(a, "PLUGIN_SANDBOX_FAULT"), o = new je(i.status, i.code, i.message);
  return i.stack && (o.stack = i.stack), o;
}
function d0(a) {
  const i = a.document ?? a.container.ownerDocument ?? document, o = a.window ?? i.defaultView ?? (typeof window < "u" ? window : void 0);
  let d = (typeof a.theme == "function" ? a.theme : () => a.theme)();
  const f = i.createElement("iframe");
  f.setAttribute("sandbox", $x), f.referrerPolicy = "no-referrer", f.setAttribute("referrerpolicy", "no-referrer"), f.style.width = "100%", f.style.height = "100%", f.style.border = "0", f.style.display = "block", f.style.background = "transparent", f.setAttribute("data-ekdp-sandbox-plugin", a.plugin.id), f.setAttribute("data-ekdp-sandbox-slot", a.slot), a.title && f.setAttribute("title", a.title);
  const h = r0(), y = c0(a.frameSource, {
    theme: d,
    title: a.title,
    baseStyles: a.baseStyles,
    nonce: h
  }), m = f;
  "srcdoc" in m ? m.srcdoc = y : (m.srcdoc = y, m.setAttribute("srcdoc", y));
  const g = a.createMessageChannel ? a.createMessageChannel() : new MessageChannel(), w = g.port1, A = g.port2;
  let k = !1, S = !1, E = !1, q = !1;
  const W = typeof AbortController == "function" ? new AbortController() : null;
  let v = null, j = null;
  const R = /* @__PURE__ */ new Map(), x = /* @__PURE__ */ new Map(), B = /* @__PURE__ */ new Set(), M = /* @__PURE__ */ new Set(), G = () => {
    v !== null && (clearTimeout(v), v = null);
  }, F = () => {
    j !== null && (clearTimeout(j), j = null), w.onmessage = null;
    try {
      w.close?.();
    } catch {
    }
  };
  let de, re;
  const U = new Promise((le, ee) => {
    de = le, re = ee;
  });
  U.catch(() => {
  });
  const J = (le, ee) => {
    if (typeof ee == "string" && ee) {
      if (B.has(ee)) return;
      B.add(ee);
    }
    G();
    const $ = u0(le);
    E || (E = !0, re($)), k || a.onFault?.($);
  }, se = async (le) => {
    if (a.authorizeUserAction) {
      let He = !1;
      try {
        He = await a.authorizeUserAction(le) === !0;
      } catch {
        He = !1;
      }
      if (!He)
        throw new je(403, "PLUGIN_USER_GESTURE_REQUIRED", "该操作需要用户主动触发或宿主确认");
      return;
    }
    const ke = ((a.document ?? i ?? (typeof document < "u" ? document : null))?.activeElement ?? null) === f, ie = (o?.navigator ?? (typeof navigator < "u" ? navigator : null) ?? null)?.userActivation?.isActive === !0;
    if (!ke || !ie)
      throw new je(403, "PLUGIN_USER_GESTURE_REQUIRED", "仅可在用户主动点击插件界面时导出文件或复制内容");
  }, ce = async (le, ee) => {
    const $ = ee && typeof ee == "object" ? ee : {}, ke = a.context, Oe = W?.signal;
    if (Oe?.aborted)
      throw new je(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
    switch (le) {
      case "core.request": {
        const ie = typeof $.action == "string" ? $.action : "";
        if (!ie)
          throw new je(400, "PLUGIN_RPC_INVALID", "缺少 action 参数");
        return a.bridge ? a.bridge.call(ie, $.params, { signal: Oe }) : ke.core.request(ie, $.params, { signal: Oe });
      }
      case "sessions.open": {
        const ie = typeof $.id == "string" ? $.id : "";
        if (!ke.sessions?.open)
          throw new je(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 sessions:read 能力");
        return await ke.sessions.open(ie, { signal: Oe }), { opened: !0, id: ie };
      }
      case "ui.exportTextFile": {
        const ie = typeof $.content == "string" ? $.content : null;
        if (ie === null)
          throw new je(400, "PLUGIN_RPC_INVALID", "导出内容必须是字符串");
        const He = typeof TextEncoder == "function" ? new TextEncoder().encode(ie).length : ie.length;
        if (He > Px)
          throw new je(413, "PLUGIN_EXPORT_TOO_LARGE", "导出内容超过 4 MiB 上限");
        const Fe = typeof $.mimeType == "string" ? $.mimeType.trim() : "";
        let Je = "text/plain";
        if (Fe) {
          const N = e0(Fe);
          if (!N)
            throw new je(400, "PLUGIN_EXPORT_MIME_DENIED", `不支持的导出类型：${Fe.split(";")[0].trim().toLowerCase()}`);
          Je = N;
        }
        const kt = t0($.filename);
        if (await se({
          action: "exportTextFile",
          pluginId: a.plugin.id,
          iframe: f,
          signal: Oe,
          filename: kt,
          mimeType: Je,
          bytes: He
        }), k || Oe?.aborted)
          throw new je(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
        if (a.exportTextFile)
          return await a.exportTextFile({ filename: kt, content: ie, mimeType: Je }), { exported: !0, filename: kt, mimeType: Je };
        const wn = a.document ?? (typeof document < "u" ? document : null) ?? null, Ct = typeof URL == "function" ? URL : null;
        if (!wn || typeof Blob > "u" || !Ct || typeof Ct.createObjectURL != "function")
          throw new je(501, "PLUGIN_EXPORT_UNAVAILABLE", "当前宿主不支持文件导出");
        const Wt = new Blob([ie], { type: `${Je};charset=utf-8` }), Be = Ct.createObjectURL(Wt), pt = wn.createElement("a");
        pt.setAttribute("download", kt), pt.setAttribute("href", Be), pt.setAttribute("rel", "noopener"), wn.body?.append?.(pt);
        try {
          pt.click?.();
        } finally {
          try {
            pt.remove?.();
          } catch {
          }
        }
        const Un = Math.max(0, a.exportRevokeDelayMs ?? Wx);
        let ln = !1, jn = null;
        const qt = {
          revoke: () => {
            if (!ln) {
              ln = !0, jn !== null && (clearTimeout(jn), jn = null), M.delete(qt);
              try {
                Ct.revokeObjectURL(Be);
              } catch {
              }
            }
          }
        };
        return jn = setTimeout(() => {
          jn = null, qt.revoke();
        }, Un), M.add(qt), jn.unref?.(), { exported: !0, filename: kt, mimeType: Je };
      }
      case "ui.copyText": {
        const ie = typeof $.text == "string" ? $.text : null;
        if (ie === null)
          throw new je(400, "PLUGIN_RPC_INVALID", "复制内容必须是字符串");
        if (ie.length > Fx)
          throw new je(413, "PLUGIN_COPY_TOO_LARGE", "复制内容超过 2 Mi 字符上限");
        const He = typeof TextEncoder == "function" ? new TextEncoder().encode(ie).length : ie.length;
        if (await se({
          action: "copyText",
          pluginId: a.plugin.id,
          iframe: f,
          signal: Oe,
          bytes: He
        }), k || Oe?.aborted)
          throw new je(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
        if (a.copyText)
          return await a.copyText(ie), { copied: !0 };
        const Je = ((typeof navigator < "u" ? navigator : null) ?? o?.navigator ?? null)?.clipboard;
        if (Je && typeof Je.writeText == "function")
          try {
            return await Je.writeText(ie), { copied: !0 };
          } catch {
          }
        const kt = a.document ?? (typeof document < "u" ? document : null) ?? null, wn = kt ? kt.execCommand : void 0;
        if (kt && typeof wn == "function") {
          const Ct = kt.createElement("textarea");
          Ct.value = ie, Ct.setAttribute("readonly", "true");
          try {
            if (kt.body?.append?.(Ct), Ct.select?.(), wn.call(kt, "copy") === !0)
              return { copied: !0 };
          } catch {
          } finally {
            try {
              Ct.remove?.();
            } catch {
            }
          }
        }
        throw new je(501, "PLUGIN_CLIPBOARD_UNAVAILABLE", "当前宿主无法写入剪贴板");
      }
      case "storage.get":
        return ke.storage.get(String($.key ?? ""), { signal: Oe });
      case "storage.set":
        return await ke.storage.set(String($.key ?? ""), $.value, { signal: Oe }), { saved: !0 };
      case "storage.delete":
        return await ke.storage.delete(String($.key ?? ""), { signal: Oe }), { deleted: !0 };
      case "storage.list":
        return ke.storage.list(typeof $.prefix == "string" ? $.prefix : "", { signal: Oe });
      case "storage.claimLease":
        if (!ke.storage.claimLease)
          throw new je(501, "PLUGIN_STORAGE_UNAVAILABLE", "当前宿主不支持原子租约");
        return ke.storage.claimLease(String($.key ?? ""), String($.owner ?? ""), Number($.ttlMs ?? 0), { signal: Oe });
      case "storage.renewLease":
        if (!ke.storage.renewLease)
          throw new je(501, "PLUGIN_STORAGE_UNAVAILABLE", "当前宿主不支持原子租约");
        return ke.storage.renewLease(String($.key ?? ""), String($.owner ?? ""), Number($.ttlMs ?? 0), { signal: Oe });
      case "storage.releaseLease":
        if (!ke.storage.releaseLease)
          throw new je(501, "PLUGIN_STORAGE_UNAVAILABLE", "当前宿主不支持原子租约");
        return ke.storage.releaseLease(String($.key ?? ""), String($.owner ?? ""), { signal: Oe });
      case "storage.compareAndSet":
        if (!ke.storage.compareAndSet)
          throw new je(501, "PLUGIN_STORAGE_UNAVAILABLE", "当前宿主不支持原子条件写入");
        return ke.storage.compareAndSet(
          String($.key ?? ""),
          $.expectedExists ? $.expected : void 0,
          $.value,
          { signal: Oe }
        );
      case "storage.blobs.put":
        if (!ke.storage.blobs)
          throw new je(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 storage:blob 能力");
        return ke.storage.blobs.put({
          name: String($.name ?? ""),
          contentType: String($.contentType ?? ""),
          dataBase64: String($.dataBase64 ?? "")
        }, { signal: Oe });
      case "storage.blobs.get":
        if (!ke.storage.blobs)
          throw new je(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 storage:blob 能力");
        return ke.storage.blobs.get(String($.id ?? ""), { signal: Oe });
      case "storage.blobs.delete":
        if (!ke.storage.blobs)
          throw new je(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 storage:blob 能力");
        return ke.storage.blobs.delete(String($.id ?? ""), { signal: Oe });
      case "storage.blobs.list":
        if (!ke.storage.blobs)
          throw new je(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 storage:blob 能力");
        return ke.storage.blobs.list(typeof $.prefix == "string" ? $.prefix : "", { signal: Oe });
      case "storage.blobs.importZip":
        if (!ke.storage.blobs)
          throw new je(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 storage:blob 能力");
        return ke.storage.blobs.importZip({
          dataBase64: String($.dataBase64 ?? ""),
          prefix: typeof $.prefix == "string" ? $.prefix : void 0
        }, { signal: Oe });
      case "net.fetch":
        return ke.net.fetch(
          String($.url ?? ""),
          $.init && typeof $.init == "object" ? $.init : void 0,
          { signal: Oe }
        );
      case "net.download":
        if (!ke.net.download)
          throw new je(403, "PLUGIN_CAPABILITY_DENIED", "插件需要网络访问与 storage:blob 能力");
        return ke.net.download(
          String($.url ?? ""),
          $.init && typeof $.init == "object" ? $.init : void 0,
          { signal: Oe }
        );
      case "commands.list":
        if (!ke.commands)
          throw new je(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 commands 能力");
        return ke.commands.list();
      case "commands.invoke":
        if (!ke.commands)
          throw new je(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 commands 能力");
        return ke.commands.invoke(String($.name ?? ""), $.args);
      case "events.subscribe": {
        const ie = typeof $.name == "string" ? $.name : "", He = typeof $.subId == "string" ? $.subId : "";
        if (!ie || !He)
          throw new je(400, "PLUGIN_RPC_INVALID", "缺少事件订阅参数");
        const Fe = R.get(He);
        Fe && (R.delete(He), Fe.dispose());
        const Je = ke.events.on(ie, (kt) => {
          if (!k)
            try {
              w.postMessage({ type: "ekdp:event", name: ie, subId: He, payload: kt });
            } catch {
            }
        });
        return R.set(He, Je), { subscribed: !0, subId: He };
      }
      case "events.unsubscribe": {
        const ie = typeof $.subId == "string" ? $.subId : "", He = R.get(ie);
        return He && (R.delete(ie), He.dispose()), { unsubscribed: !!He };
      }
      case "log": {
        const ie = $.level === "error" || $.level === "warn" ? $.level : "info";
        return ke.log(ie, String($.message ?? "")), { logged: !0 };
      }
      case "activeSessionId":
        return a.activeSessionId ? a.activeSessionId() : ke.activeSessionId();
      default:
        throw new je(403, "PLUGIN_CAPABILITY_DENIED", `不支持的沙箱 RPC 方法：${le}`);
    }
  }, ye = (le) => {
    const ee = le?.data;
    if (!(!ee || typeof ee != "object")) {
      if (ee.type === "ekdp:disposed") {
        k && C();
        return;
      }
      if (!k) {
        if (ee.type === "ekdp:mounted") {
          G(), E || (E = !0, de());
          return;
        }
        if (ee.type === "ekdp:fault") {
          J(ee.error, ee.faultId);
          return;
        }
        if (ee.type === "ekdp:rpc") {
          const $ = typeof ee.callId == "string" ? ee.callId : "", ke = typeof ee.method == "string" ? ee.method : "";
          if (!$ || W?.signal.aborted) return;
          if (x.has($)) {
            try {
              w.postMessage({
                type: "ekdp:rpc-result",
                callId: $,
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
          if (x.size >= Zx) {
            try {
              w.postMessage({
                type: "ekdp:rpc-result",
                callId: $,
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
          let Oe = null;
          const ie = new Promise((Fe, Je) => {
            Oe = Je;
          });
          ie.catch(() => {
          });
          const He = {
            cancel(Fe) {
              Oe?.(Fe);
            }
          };
          x.set($, He), Promise.race([
            Promise.resolve().then(() => {
              if (k || W?.signal.aborted)
                throw new je(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
              return ce(ke, ee.params);
            }),
            ie
          ]).then(
            (Fe) => {
              if (x.delete($), !(k || W?.signal.aborted))
                try {
                  w.postMessage({ type: "ekdp:rpc-result", callId: $, ok: !0, value: Fe });
                } catch {
                }
            },
            (Fe) => {
              if (x.delete($), k || W?.signal.aborted) return;
              const Je = Dg(Fe);
              try {
                w.postMessage({
                  type: "ekdp:rpc-result",
                  callId: $,
                  ok: !1,
                  error: {
                    code: Je.code,
                    status: Je.status,
                    message: Je.message
                  }
                });
              } catch {
              }
            }
          );
        }
      }
    }
  }, L = () => {
    if (k || S) return;
    const le = f.contentWindow;
    if (!le || typeof le.postMessage != "function") return;
    S = !0;
    const ee = {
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
    le.postMessage(ee, "*", [A]);
  }, Y = (le) => {
    if (k || !f.contentWindow || le.source !== f.contentWindow) return;
    const ee = le.data;
    if (!(!ee || typeof ee != "object") && ee.nonce === h)
      if (ee.type === "ekdp:boot") {
        if (S) {
          J(new je(403, "PLUGIN_SANDBOX_NAVIGATED", "沙箱页面发生了未授权导航")), I();
          return;
        }
        L();
      } else ee.type === "ekdp:fault" && !S && J(ee.error, ee.faultId);
  }, X = () => {
    if (!k) {
      if (!q) {
        q = !0;
        return;
      }
      J(new je(403, "PLUGIN_SANDBOX_NAVIGATED", "沙箱页面发生了未授权导航")), I();
    }
  };
  w.onmessage = ye, w.start?.(), o?.addEventListener?.("message", Y), f.addEventListener?.("load", X), a.container.append(f);
  const we = a.readyTimeoutMs ?? Qx;
  Number.isFinite(we) && we > 0 && (v = setTimeout(() => {
    v = null, !(k || E) && (J(
      new je(504, "PLUGIN_SANDBOX_TIMEOUT", `沙箱插件在 ${we}ms 内未完成挂载`)
    ), I());
  }, we), v.unref?.());
  const Re = (le) => {
    if (!k && (d = le, S))
      try {
        w.postMessage({ type: "ekdp:theme", theme: le });
      } catch {
      }
  }, C = () => {
    j !== null && (clearTimeout(j), j = null), F();
    try {
      A.close?.();
    } catch {
    }
    f.remove();
  }, I = () => {
    if (k) return;
    k = !0, G();
    const le = new je(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
    W?.abort(le), E || (E = !0, re(le));
    for (const $ of R.values())
      try {
        $.dispose();
      } catch {
      }
    R.clear();
    for (const $ of x.values())
      try {
        $.cancel(le);
      } catch {
      }
    x.clear(), B.clear();
    for (const $ of [...M]) $.revoke();
    if (M.clear(), o?.removeEventListener?.("message", Y), f.removeEventListener?.("load", X), !S) {
      C();
      return;
    }
    try {
      w.postMessage({ type: "ekdp:dispose" });
    } catch {
    }
    const ee = setTimeout(() => {
      j = null, C();
    }, 50);
    ee.unref?.(), j = ee;
  };
  return {
    iframe: f,
    ready: U,
    updateTheme: Re,
    dispose: I
  };
}
const Rg = /* @__PURE__ */ new WeakMap();
function f0(a, i, o) {
  const c = Array.isArray(i.enum) && i.enum.length > 0 ? i.enum.map((w) => String(w)) : void 0, d = Array.isArray(i.options) && i.options.length > 0 ? i.options : c;
  let f;
  d && d.length > 0 ? f = "select" : i.type === "boolean" ? f = "boolean" : i.type === "number" || i.type === "integer" ? f = "number" : i.type === "select" ? f = "select" : i.type === "secret" || i.format === "password" ? f = "secret" : i.type === "textarea" || i.format === "textarea" ? f = "textarea" : i.type === "string" ? f = "string" : typeof i.default == "boolean" ? f = "boolean" : typeof i.default == "number" || typeof i.minimum == "number" || typeof i.maximum == "number" || typeof i.multipleOf == "number" ? f = "number" : f = "string";
  const h = i.type === "integer", y = typeof i.multipleOf == "number" ? i.multipleOf : h ? 1 : void 0;
  let m = i.default;
  f === "select" && m !== void 0 && typeof m != "string" && (m = String(m));
  const g = {
    key: a,
    type: f,
    ...i.title !== void 0 ? { title: i.title } : {},
    ...i.description !== void 0 ? { description: i.description } : {},
    ...i.help !== void 0 ? { help: i.help } : {},
    ...i.placeholder !== void 0 ? { placeholder: i.placeholder } : {},
    ...m !== void 0 ? { default: m } : {},
    ...o ? { required: !0 } : {},
    ...typeof i.minimum == "number" ? { min: i.minimum } : {},
    ...typeof i.maximum == "number" ? { max: i.maximum } : {},
    ...typeof y == "number" ? { step: y } : {},
    ...i.pattern !== void 0 ? { pattern: i.pattern } : {},
    ...d !== void 0 ? { options: d } : {}
  };
  return (h || typeof i.multipleOf == "number") && Rg.set(g, {
    integerOnly: h,
    stepBaseZero: !0
  }), g;
}
function Mg(a) {
  if (!a || typeof a != "object") return [];
  const i = [], o = /* @__PURE__ */ new Set();
  if (Array.isArray(a.fields))
    for (const c of a.fields)
      !c || typeof c != "object" || !c.key || o.has(c.key) || (o.add(c.key), i.push(c));
  if (a.properties && typeof a.properties == "object") {
    const c = new Set(Array.isArray(a.required) ? a.required : []);
    for (const [d, f] of Object.entries(a.properties))
      !d || o.has(d) || !f || typeof f != "object" || (o.add(d), i.push(f0(d, f, c.has(d))));
  }
  return i;
}
function fd(a) {
  return Array.isArray(a.options) ? a.options.map(
    (i) => typeof i == "string" ? { value: i, label: i } : { value: i.value, label: i.label || i.value }
  ) : [];
}
function Qm(a) {
  if (a.type === "boolean")
    return typeof a.default == "boolean" ? a.default : !1;
  if (a.type === "number")
    return typeof a.default == "number" && Number.isFinite(a.default) ? a.default : 0;
  if (a.type === "select") {
    const i = fd(a);
    return typeof a.default == "string" && i.some((o) => o.value === a.default) ? a.default : i[0]?.value ?? "";
  }
  return typeof a.default == "string" ? a.default : "";
}
function Og(a) {
  return a.title || a.label || a.key;
}
function p0(a) {
  return a.description || a.help || void 0;
}
function Ri(a) {
  const i = (typeof a == "number" ? String(a) : a).trim().toLowerCase();
  if (!i) return null;
  const o = /^([+-])?(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:e([+-]?\d+))?$/.exec(i);
  if (!o) return null;
  const c = o[1] === "-" ? -1n : 1n, d = o[2] ?? "", f = o[3] ?? o[4] ?? "", h = o[5] ? Number.parseInt(o[5], 10) : 0;
  if (!Number.isSafeInteger(h) || Math.abs(h) > 1e3)
    return null;
  const y = (d + f).replace(/^0+(?=\d)/, "") || "0";
  let m = BigInt(y) * c, g = f.length - h;
  return g < 0 && (m *= 10n ** BigInt(-g), g = 0), { int: m, scale: g };
}
function Pm(a, i, o) {
  const c = Math.max(a.scale, i.scale, o.scale), d = (f) => f.scale === c ? f.int : f.int * 10n ** BigInt(c - f.scale);
  return (d(a) - d(o)) % d(i) === 0n;
}
function Fm(a, i, o) {
  if (!Number.isFinite(i) || !Number.isFinite(o) || i <= 0)
    return !1;
  const c = typeof a == "number" ? a : Number(a);
  if (!Number.isFinite(c))
    return !1;
  const d = Ri(a) ?? Ri(c), f = Ri(i), h = Ri(o);
  if (!d || !f || !h || f.int <= 0n)
    return !1;
  if (Pm(d, f, h))
    return !0;
  if (typeof a == "number" && !Number.isInteger(a) && String(a).length >= 16) {
    const y = Number(a.toPrecision(15));
    if (Number.isFinite(y) && y !== a && Math.abs(a - y) <= 4 * Number.EPSILON * Math.max(1, Math.abs(a))) {
      const m = Ri(y);
      if (m && Pm(m, f, h))
        return !0;
    }
  }
  return !1;
}
function h0(a, i) {
  const o = Og(a);
  if (a.type === "boolean")
    return { ok: !0, value: !!i };
  if (a.type === "number") {
    const d = typeof i == "number" ? String(i) : String(i ?? "").trim();
    let f;
    if (d)
      f = Number(d);
    else {
      if (a.required) return { ok: !1, error: `${o} 不能为空` };
      typeof a.default == "number" && Number.isFinite(a.default) ? f = a.default : typeof a.min == "number" && Number.isFinite(a.min) ? f = a.min : f = 0;
    }
    if (!Number.isFinite(f))
      return { ok: !1, error: `${o} 必须是有效数字` };
    if (typeof a.min == "number" && f < a.min)
      return { ok: !1, error: `${o} 不能小于 ${a.min}` };
    if (typeof a.max == "number" && f > a.max)
      return { ok: !1, error: `${o} 不能大于 ${a.max}` };
    const h = Rg.get(a);
    if (h?.integerOnly && !Fm(typeof i == "number" ? f : d || f, 1, 0))
      return { ok: !1, error: `${o} 必须是整数` };
    if (typeof a.step == "number" && Number.isFinite(a.step) && a.step > 0) {
      const y = h?.stepBaseZero ? 0 : typeof a.min == "number" && Number.isFinite(a.min) ? a.min : 0;
      if (!Fm(typeof i == "number" ? f : d || f, a.step, y))
        return {
          ok: !1,
          error: y === 0 ? `${o} 必须是步长 ${a.step} 的整数倍` : `${o} 必须符合步长 ${a.step}（基准 ${y}）`
        };
    }
    return { ok: !0, value: f };
  }
  if (a.type === "select") {
    const d = String(i ?? ""), f = fd(a);
    return !d && a.required ? { ok: !1, error: `请选择 ${o}` } : f.length > 0 && !f.some((h) => h.value === d) ? { ok: !1, error: `${o} 的选项无效` } : { ok: !0, value: d };
  }
  const c = String(i ?? "");
  if (a.required && !c.trim())
    return { ok: !1, error: `${o} 不能为空` };
  if (typeof a.min == "number" && c && c.length < a.min)
    return { ok: !1, error: `${o} 长度不能少于 ${a.min} 个字符` };
  if (typeof a.max == "number" && c && c.length > a.max)
    return { ok: !1, error: `${o} 长度不能超过 ${a.max} 个字符` };
  if (a.pattern && c)
    try {
      if (!new RegExp(a.pattern).test(c))
        return { ok: !1, error: `${o} 格式不符合要求` };
    } catch {
    }
  return { ok: !0, value: c };
}
function m0(a, i) {
  const o = {}, c = {};
  for (const d of a) {
    const f = h0(d, i[d.key]);
    f.ok ? o[d.key] = f.value : c[d.key] = f.error;
  }
  return { valid: Object.keys(c).length === 0, values: o, errors: c };
}
function Jm(a, i) {
  return i ? `${i}${a}` : a;
}
async function ad(a, i, o, c = {}) {
  const d = i.ownerDocument ?? (typeof document < "u" ? document : null);
  if (!d)
    throw new Error("当前容器缺少 ownerDocument，无法渲染声明式设置表单");
  const f = Mg(o), h = c.storagePrefix ?? "", y = a.ui.kit, m = [];
  let g = !1;
  const w = {};
  let A = "";
  for (const U of f) {
    const J = Qm(U);
    try {
      const se = await a.storage.get(Jm(U.key, h));
      se !== void 0 ? U.type === "boolean" ? w[U.key] = !!se : U.type === "number" && typeof se == "number" && Number.isFinite(se) ? w[U.key] = se : U.type === "string" || U.type === "select" || U.type === "textarea" || U.type === "secret" ? w[U.key] = String(se) : w[U.key] = se : w[U.key] = J;
    } catch (se) {
      w[U.key] = J, A || (A = se instanceof Error ? se.message : String(se));
    }
  }
  if (g)
    return { dispose() {
    } };
  const k = d.createElement("form");
  if (k.className = "ekdp-kit-schema-form", k.noValidate = !0, k.setAttribute("novalidate", ""), k.setAttribute("data-ekdp-schema-form", "true"), o.title || o.description) {
    const U = d.createElement("div");
    if (U.className = "ekdp-kit-schema-head", o.title) {
      const J = d.createElement("h3");
      J.className = "ekdp-kit-schema-title", J.textContent = o.title, U.append(J);
    }
    if (o.description) {
      const J = d.createElement("p");
      J.className = "ekdp-kit-schema-desc", J.textContent = o.description, U.append(J);
    }
    k.append(U);
  }
  const S = d.createElement("div");
  S.className = "ekdp-kit-schema-fields";
  const E = /* @__PURE__ */ new Map(), q = /* @__PURE__ */ new Map(), W = (U, J) => {
    const se = E.get(U);
    se && (se.textContent = J, se.hidden = !J, J ? se.removeAttribute("hidden") : se.setAttribute("hidden", ""));
  };
  for (const U of f) {
    const J = d.createElement("div");
    J.className = "ekdp-kit-schema-field", J.setAttribute("data-ekdp-field-key", U.key), J.setAttribute("data-ekdp-field-type", U.type);
    const se = Og(U), ce = p0(U), ye = d.createElement("div");
    if (ye.className = "ekdp-kit-field-error", ye.setAttribute("role", "alert"), ye.hidden = !0, ye.setAttribute("hidden", ""), E.set(U.key, ye), U.type === "boolean") {
      const L = y.createSwitch({
        checked: !!w[U.key],
        label: se,
        description: ce,
        ariaLabel: se,
        onChange: (Y) => {
          w[U.key] = Y, W(U.key, "");
        }
      });
      q.set(U.key, { kind: "switch", el: L }), m.push(() => L.dispose()), J.append(L, ye);
    } else {
      const L = d.createElement("label");
      if (L.className = "ekdp-kit-field-label", L.textContent = se, U.required) {
        L.setAttribute("data-required", "true");
        const Y = d.createElement("span");
        Y.className = "ekdp-kit-field-required", Y.setAttribute("aria-hidden", "true"), Y.textContent = "*", L.append(Y);
      }
      if (J.append(L), ce) {
        const Y = d.createElement("div");
        Y.className = "ekdp-kit-field-desc", Y.textContent = ce, J.append(Y);
      }
      if (U.type === "select") {
        const Y = y.createSelect({
          value: String(w[U.key] ?? ""),
          options: fd(U),
          required: U.required,
          ariaLabel: se,
          onChange: (X) => {
            w[U.key] = X, W(U.key, "");
          }
        });
        q.set(U.key, { kind: "select", el: Y }), m.push(() => Y.dispose()), J.append(Y, ye);
      } else if (U.type === "textarea") {
        const Y = d.createElement("textarea");
        Y.className = "ekdp-kit-input ekdp-kit-textarea";
        const X = a.ui.theme?.().scheme;
        (X === "light" || X === "dark") && Y.setAttribute("data-ekdp-scheme", X), Y.name = U.key, Y.setAttribute("name", U.key), Y.value = String(w[U.key] ?? ""), U.placeholder !== void 0 && (Y.placeholder = U.placeholder, Y.setAttribute("placeholder", U.placeholder)), U.required && (Y.required = !0, Y.setAttribute("required", ""), Y.setAttribute("aria-required", "true")), typeof U.min == "number" && Y.setAttribute("minlength", String(U.min)), typeof U.max == "number" && Y.setAttribute("maxlength", String(U.max)), Y.setAttribute("aria-label", se);
        const we = () => {
          w[U.key] = String(Y.value ?? ""), W(U.key, "");
        };
        Y.addEventListener?.("input", we), Y.addEventListener?.("change", we), m.push(() => {
          Y.removeEventListener?.("input", we), Y.removeEventListener?.("change", we), Y.remove?.();
        }), q.set(U.key, { kind: "textarea", el: Y }), J.append(Y, ye);
      } else {
        const Y = U.type === "number" ? "number" : U.type === "secret" ? "password" : "text", X = y.createInput({
          type: Y,
          value: String(w[U.key] ?? ""),
          placeholder: U.placeholder,
          name: U.key,
          min: U.type === "number" ? U.min : void 0,
          max: U.type === "number" ? U.max : void 0,
          step: U.type === "number" ? U.step : void 0,
          pattern: U.type === "number" ? void 0 : U.pattern,
          required: U.required,
          autocomplete: U.type === "secret" ? "off" : void 0,
          ariaLabel: se,
          onInput: (we) => {
            w[U.key] = we, W(U.key, "");
          },
          onChange: (we) => {
            w[U.key] = we, W(U.key, "");
          }
        });
        U.type !== "number" && (typeof U.min == "number" && X.setAttribute("minlength", String(U.min)), typeof U.max == "number" && X.setAttribute("maxlength", String(U.max))), q.set(U.key, { kind: "input", el: X }), m.push(() => X.dispose()), J.append(X, ye);
      }
    }
    S.append(J);
  }
  k.append(S);
  const v = d.createElement("div");
  v.className = "ekdp-kit-schema-actions";
  const j = d.createElement("span");
  j.className = "ekdp-kit-schema-status", j.setAttribute("role", "status"), A && (j.className = "ekdp-kit-schema-status is-error", j.textContent = `读取已保存配置失败：${A}`);
  const R = (U, J) => {
    j.className = U === "success" ? "ekdp-kit-schema-status is-success" : U === "error" ? "ekdp-kit-schema-status is-error" : "ekdp-kit-schema-status", j.textContent = J;
  };
  let x = !1;
  const B = async () => {
    if (x || g) return;
    const U = {};
    for (const se of f) {
      const ce = q.get(se.key);
      ce?.kind === "switch" ? U[se.key] = ce.el.checked : ce?.kind === "select" || ce?.kind === "textarea" || ce?.kind === "input" ? U[se.key] = ce.el.value : U[se.key] = w[se.key];
    }
    const J = m0(f, U);
    for (const se of f)
      W(se.key, J.errors[se.key] ?? "");
    if (!J.valid) {
      R("error", "请先修正表单中的无效项");
      return;
    }
    x = !0, F.disabled = !0, F.setAttribute("disabled", ""), R("neutral", "正在保存…");
    try {
      for (const se of f) {
        const ce = J.values[se.key];
        await a.storage.set(Jm(se.key, h), ce), w[se.key] = ce;
      }
      g || (R("success", "设置已保存"), c.onSaved?.(J.values));
    } catch (se) {
      g || R("error", `保存失败：${se instanceof Error ? se.message : String(se)}`);
    } finally {
      x = !1, g || (F.disabled = !1, F.removeAttribute("disabled"));
    }
  }, M = () => {
    if (!(x || g)) {
      for (const U of f) {
        const J = Qm(U);
        w[U.key] = J, W(U.key, "");
        const se = q.get(U.key);
        se?.kind === "switch" ? se.el.setChecked(!!J) : se?.kind === "select" || se?.kind === "textarea" ? se.el.value = String(J) : se?.kind === "input" && (se.el.value = String(J), se.el.setAttribute("value", String(J)));
      }
      R("neutral", "已恢复默认值，点击「保存设置」生效");
    }
  }, G = (U) => {
    U?.preventDefault?.(), B();
  }, F = y.createButton({
    label: "保存设置",
    variant: "primary",
    size: "sm",
    type: "submit",
    onClick: (U) => G(U)
  }), de = y.createButton({
    label: "恢复默认",
    variant: "ghost",
    size: "sm",
    onClick: () => M()
  });
  m.push(() => F.dispose(), () => de.dispose()), v.append(F, de, j), k.append(v);
  const re = (U) => {
    G(U);
  };
  return k.addEventListener?.("submit", re), m.push(() => k.removeEventListener?.("submit", re)), i.append(k), {
    dispose() {
      if (!g) {
        g = !0;
        for (const U of m.splice(0, m.length))
          try {
            U();
          } catch {
          }
        k.remove?.();
      }
    }
  };
}
function tS(a, i) {
  return {
    renderSettings(o, c) {
      return ad(o, c, a, i);
    }
  };
}
class Ga {
  items = [];
  disposed = !1;
  add(i) {
    if (i == null) return;
    const o = typeof i == "function" ? i : () => i.dispose();
    if (this.disposed) {
      Wm(o);
      return;
    }
    this.items.push(o);
  }
  remove(i) {
    const o = this.items.lastIndexOf(i);
    o !== -1 && this.items.splice(o, 1);
  }
  get size() {
    return this.items.length;
  }
  dispose() {
    if (this.disposed) return;
    this.disposed = !0;
    const i = this.items;
    this.items = [];
    for (const o of i.reverse()) Wm(o);
  }
}
function Wm(a) {
  try {
    a();
  } catch {
  }
}
const Ts = /* @__PURE__ */ new WeakMap(), uo = /* @__PURE__ */ new WeakMap();
function to(a, i, o, c, d, f, h, y) {
  let m = !1;
  const g = uo.get(a), w = d0({
    container: i,
    frameSource: f,
    plugin: a.plugin,
    slot: o,
    entryId: c,
    granted: h,
    theme: () => a.ui.theme(),
    context: a,
    title: d,
    baseStyles: y.kitStylesText,
    readyTimeoutMs: g?.readyTimeoutMs,
    authorizeUserAction: g?.authorizeUserAction,
    onFault: (k) => {
      y.onFault?.(k), Ts.get(a)?.(k);
    }
  });
  g?.trackSurfaceReady(w.ready);
  const A = a.ui.onThemeChange?.((k) => w.updateTheme(k));
  return {
    dispose() {
      m || (m = !0, A?.dispose(), w.dispose());
    }
  };
}
function g0(a, i) {
  const o = [...i.granted], c = i.title?.trim() || i.id, d = {
    async activate(h) {
      const y = /* @__PURE__ */ new Map();
      let m = null;
      const g = [], w = [];
      let A = h.rightPanel ? "right-panel" : "main-area", k = "main", S = c;
      const E = (x, B) => {
        if (!h.rightPanel)
          throw new je(403, "PLUGIN_CAPABILITY_DENIED", "插件没有挂载右侧面板的能力");
        let M = y.get(x);
        M || (M = h.rightPanel.mount({
          title: B,
          render(G) {
            return to(
              h,
              G,
              "right-panel",
              x,
              B,
              a,
              o,
              i
            );
          }
        }), y.set(x, M)), M.open();
      }, q = (x, B) => {
        if (!h.mainArea)
          throw new je(403, "PLUGIN_CAPABILITY_DENIED", "插件没有挂载主区域的能力");
        m?.dispose(), m = h.mainArea.mount({
          mode: "page",
          render(M) {
            return to(
              h,
              M,
              "main-area",
              x,
              B,
              a,
              o,
              i
            );
          }
        });
      }, W = (x, B, M) => {
        if (x === "main-area" || x === "sidebar-nav") {
          if (h.mainArea) {
            q(B, M);
            return;
          }
          if (h.rightPanel) {
            E(B, M);
            return;
          }
        } else {
          if (h.rightPanel) {
            E(B, M);
            return;
          }
          if (h.mainArea) {
            q(B, M);
            return;
          }
        }
        throw new je(409, "PLUGIN_SURFACE_UNAVAILABLE", "当前宿主未提供可用的沙箱面板容器");
      }, v = i.contributes?.entries ?? [];
      let j = !1;
      for (const x of v) {
        if (!x?.id) continue;
        const B = x.title?.trim() || c;
        x.slot === "sidebar-nav" && o.includes("ui:sidebar-nav") && h.sidebarNav ? (j || (A = "sidebar-nav", k = x.id, S = B), g.push(
          h.sidebarNav.add({
            id: x.id,
            title: B,
            icon: x.icon,
            open: () => W("sidebar-nav", x.id, B)
          })
        ), j = !0) : (x.slot === "entry" || x.slot === "right-panel" || x.slot === "main-area") && o.includes("ui:entry") && h.entry && (j || (A = x.slot, k = x.id, S = B), g.push(
          h.entry.add({
            id: x.id,
            title: B,
            icon: x.icon,
            open: () => W(x.slot, x.id, B)
          })
        ), j = !0);
      }
      if (!j)
        if (o.includes("ui:entry") && h.entry && (h.rightPanel || h.mainArea)) {
          const x = h.rightPanel ? "right-panel" : "main-area";
          A = x, g.push(
            h.entry.add({
              id: "main",
              title: c,
              open: () => W(x, "main", c)
            })
          );
        } else if (o.includes("ui:sidebar-nav") && h.sidebarNav && (h.mainArea || h.rightPanel)) {
          const x = h.mainArea ? "main-area" : "right-panel";
          A = x, g.push(
            h.sidebarNav.add({
              id: "main",
              title: c,
              open: () => W(x, "main", c)
            })
          );
        } else if (o.includes("ui:right-panel") && h.rightPanel) {
          A = "right-panel";
          const x = h.rightPanel.mount({
            title: c,
            render(B) {
              return to(
                h,
                B,
                "right-panel",
                "main",
                c,
                a,
                o,
                i
              );
            }
          });
          y.set("main", x);
        } else o.includes("ui:main-area") && h.mainArea && (A = "main-area", q("main", c));
      if (h.plugin.surface === "popout") {
        const x = y.get(k) ?? y.get("main");
        x ? x.open() : h.rightPanel ? E(k, S) : h.mainArea && q(k, S);
      }
      const R = i.contributes?.commands ?? [];
      if (o.includes("commands") && h.commands && R.length > 0)
        for (const x of R) {
          if (!x?.id) continue;
          const B = x.title?.trim() || S;
          try {
            await h.commands.register(x.id, {
              title: B,
              run: () => (W(A, k, S), { opened: !0, entryId: k })
            }), w.push(x.id);
          } catch (M) {
            h.log("warn", `沙箱插件注册命令 ${x.id} 失败：${M instanceof Error ? M.message : String(M)}`);
          }
        }
      return () => {
        for (const x of w.splice(0, w.length))
          try {
            h.commands?.unregister(x).catch(() => {
            });
          } catch {
          }
        for (const x of g.splice(0, g.length))
          try {
            x.dispose();
          } catch {
          }
        for (const x of y.values())
          try {
            x.dispose();
          } catch {
          }
        if (y.clear(), m) {
          try {
            m.dispose();
          } catch {
          }
          m = null;
        }
      };
    }
  }, f = o.includes("ui:settings") ? {
    renderSettings(h, y) {
      return to(
        h,
        y,
        "settings",
        "settings",
        `${c} 设置`,
        a,
        o,
        i
      );
    }
  } : void 0;
  return f ? { module: d, settingsModule: f } : { module: d };
}
const qu = {
  sidebar: "ui:sidebar",
  settings: "ui:settings",
  thinking: "ui:thinking",
  message: "ui:message",
  floating: "ui:floating",
  "settings-slot": "ui:settings-slot",
  "composer-toolbar": "ui:composer-toolbar",
  "provider-form": "ui:provider-form",
  "account-menu": "ui:floating"
}, y0 = /* @__PURE__ */ new Set([
  "account",
  "agent-permissions",
  "agent-subagent",
  "lab",
  "plugins",
  "general",
  "cache"
]);
function b0(a) {
  return !Array.isArray(a) || a.length === 0 ? !0 : a.includes("onStartup");
}
function v0(a) {
  const i = a ?? (typeof document < "u" ? document : null);
  if (!i || !i.body) return null;
  const o = i.querySelector?.("#ekdp-floating-layer");
  if (o)
    return o.style.position = "fixed", o.style.inset = "0", o.style.pointerEvents = "none", o.style.zIndex = "9000", o;
  const c = i.createElement("div");
  return c.id = "ekdp-floating-layer", c.className = "ekdp-floating-layer", c.setAttribute?.("data-ekdp-floating-layer", "true"), c.setAttribute?.("data-ekdp-managed", "true"), c.style.position = "fixed", c.style.inset = "0", c.style.pointerEvents = "none", c.style.zIndex = "9000", i.body.append(c), c;
}
const k0 = [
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
], x0 = [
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
], S0 = /* @__PURE__ */ Symbol.for("ekdp.faultReported"), w0 = /* @__PURE__ */ Symbol.for("ekdp.faultFatalReported"), N0 = [1e3, 2e3, 4e3, 8e3, 15e3];
function A0(a, i) {
  return `${a}|${i === void 0 ? "" : String(i)}`;
}
function E0(a) {
  return !!(a && (typeof a == "object" || typeof a == "function") && typeof a.then == "function");
}
function Es(a) {
  if (a)
    try {
      typeof a == "function" ? a() : typeof a == "object" && "dispose" in a && typeof a.dispose == "function" && a.dispose();
    } catch {
    }
}
function Gu(a) {
  if (!a || typeof a != "object") return null;
  const i = a;
  return i.value && typeof i.value == "object" ? i.value : i;
}
function nS(a) {
  const i = Object.freeze({
    version: a.host?.version ?? "",
    features: Object.freeze([...new Set(a.host?.features ?? [])])
  }), o = new Vm(), c = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map(), y = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Map();
  let g = 0;
  const w = /* @__PURE__ */ new Map(), A = /* @__PURE__ */ new Map(), k = /* @__PURE__ */ new WeakSet(), S = /* @__PURE__ */ new WeakSet(), E = /* @__PURE__ */ new Map(), q = /* @__PURE__ */ new Set(), W = /* @__PURE__ */ new Set();
  let v = 9500, j = 0;
  const R = a.faultBreaker ?? Vx(), x = /* @__PURE__ */ new Map(), B = a.theme ?? Ug, M = () => a.document ?? (typeof document < "u" ? document : null), G = Cx(), F = wx(
    (N, z, Ae, K, Ce) => {
      if (Ae === "PLUGIN_EVENT_POLL_FAILED") {
        if (!C(N, Ce)) return;
        const Ne = le(z, Ae, K);
        a.onError ? a.onError(N, Ne) : console.warn(`[plugin:${N}] ${Ae}`, K, Ne);
        return;
      }
      Fe(N, z, Ae, K, { origin: Ce });
    },
    G.invalidate,
    G.clear
  ), de = /* @__PURE__ */ new Set();
  let re, U = "";
  function J(N, z) {
    re || (U = JSON.stringify(B()), re = ho(M(), () => {
      const Ce = B(), Ne = JSON.stringify(Ce);
      if (Ne !== U) {
        U = Ne;
        for (const Ee of [...de])
          if (de.has(Ee))
            try {
              Ee({ scheme: Ce.scheme, tokens: { ...Ce.tokens } });
            } catch {
            }
      }
    }));
    const Ae = (Ce) => z(Ce);
    de.add(Ae);
    const K = { dispose() {
      !de.delete(Ae) || de.size || (re?.dispose(), re = void 0);
    } };
    return N.add(K), K;
  }
  function se(N) {
    !N || E.has(N) || E.set(N, Tg(N, { cssText: a.kitStylesText, theme: B }));
  }
  function ce(N) {
    const z = N;
    if (!z) return;
    (Array.isArray(z.children) ? z.children.length : z.children?.length ?? z.childNodes?.length ?? 0) === 0 && (z.remove?.(), q.delete(z), j <= 0 && (j = 0, v = 9500));
  }
  function ye() {
    const N = a.slots?.floating;
    let z;
    return typeof N == "function" ? z = N() ?? null : N && typeof N == "object" ? z = N : N === void 0 ? z = v0(M()) : z = null, z ? (se(z.ownerDocument ?? M()), q.add(z), z) : null;
  }
  function L(N, z) {
    if (!z) return !1;
    const Ae = z.ownerDocument ?? M();
    if (Ae && (z === Ae.body || z === Ae.documentElement)) return !1;
    if (N.has(z)) return !0;
    for (const K of N) {
      if (K === z || typeof K.contains == "function" && K.contains(z)) return !0;
      let Ce = z.parentElement;
      for (; Ce; ) {
        if (Ce === K) return !0;
        Ce = Ce.parentElement;
      }
    }
    return !1;
  }
  function Y(N, z, Ae, K, Ce) {
    if (Ce.target) {
      if (!L(Ae, Ce.target))
        throw new je(
          403,
          "PLUGIN_CAPABILITY_DENIED",
          "插件只能将弹窗或抽屉挂载到自身受管容器内，禁止直接写入宿主或 document.body"
        );
      return se(Ce.target.ownerDocument ?? M()), Ce.target.append(K), {
        container: Ce.target,
        dispose() {
          K.remove?.();
        }
      };
    }
    if (!z.includes("ui:floating"))
      throw new je(
        403,
        "PLUGIN_CAPABILITY_DENIED",
        `插件没有 ui:floating 能力，无法在宿主浮层创建 ${Ce.kind}`
      );
    const Ne = ye();
    if (!Ne || !Ne.ownerDocument)
      throw new je(409, "PLUGIN_FLOATING_UNAVAILABLE", "当前宿主没有可用的浮层容器");
    const Ee = Ne.ownerDocument.createElement("div");
    Ee.className = "ekdp-slot ekdp-slot-floating ekdp-kit-overlay-host", Ee.dataset.ekdpPlugin = N, Ee.dataset.ekdpOverlayKind = Ce.kind, Ee.style.pointerEvents = "auto", Ee.style.position = "fixed", Ee.style.inset = "0";
    const Se = v;
    v += 1, j += 1, Ee.style.zIndex = String(Se), K.style.zIndex = String(Se), Ee.append(K), Ne.append(Ee);
    let Ge = !1;
    return {
      container: Ee,
      dispose() {
        Ge || (Ge = !0, j = Math.max(0, j - 1), K.remove?.(), Ee.remove?.(), ce(Ne));
      }
    };
  }
  function X(N) {
    return Object.keys(qu).filter((z) => N.includes(qu[z]));
  }
  function we(N, z, Ae) {
    const K = A0(z, Ae), Ce = w.get(N);
    Ce !== void 0 && Ce !== K && R.reset(N), w.set(N, K);
  }
  function Re(N) {
    if (N.disposed || m.get(N.id) !== N.generation) return !1;
    const z = N.activePlugin !== null && c.get(N.id) === N.activePlugin, Ae = N.activatingEntry !== null && d.get(N.id) === N.activatingEntry && !N.activatingEntry.cancelled && !N.activatingEntry.failed;
    return z || Ae;
  }
  function C(N, z) {
    if (z.kind === "activation") {
      const Ae = z.instance;
      return Ae.id !== N ? !1 : z.finalizingActivationFailure ? !Ae.activatingEntry?.cancelled && m.get(N) === Ae.generation && !c.has(N) && !d.has(N) : Re(Ae);
    }
    return !z.state.cancelled && f.get(N) === z.state && m.get(N) === z.state.generation;
  }
  function I(N) {
    return N.kind === "activation" ? {
      token: N.instance.token,
      revision: N.instance.revision,
      generation: N.instance.generation
    } : {
      token: N.token,
      revision: N.revision,
      generation: N.state.generation
    };
  }
  function le(N, z, Ae) {
    if (N instanceof Error) {
      const Ce = N.code;
      if (typeof Ce == "string" && Ce.trim() !== "")
        return N;
      const Ne = Object.getOwnPropertyDescriptor(N, "code");
      if (!Ne || Ne.writable || Ne.set)
        try {
          return Object.defineProperty(N, "code", {
            value: z,
            writable: !0,
            enumerable: !0,
            configurable: !0
          }), N;
        } catch {
        }
      const Ee = new Error(N.message || Ae || z);
      return Ee.name = N.name || "Error", N.stack && (Ee.stack = N.stack), Ee.code = z, Ee.cause = N, Ee;
    }
    const K = new Error(Ae || String(N));
    return K.code = z, K.cause = N, K;
  }
  function ee(N, z) {
    try {
      N[S0] = !0, z && (N[w0] = !0);
    } catch {
    }
  }
  const $ = a.readyRetryDelaysMs ?? N0, ke = typeof a.activationTimeoutMs == "number" && Number.isFinite(a.activationTimeoutMs) && a.activationTimeoutMs > 0 ? a.activationTimeoutMs : 15e3;
  function Oe(N, z, Ae) {
    let K = null;
    const Ce = () => {
      K !== null && (clearTimeout(K), K = null);
    }, Ne = new Promise((Ee, Se) => {
      K = setTimeout(() => {
        K = null, Se(new je(504, "PLUGIN_ACTIVATION_TIMEOUT", z));
      }, ke), K.unref?.();
    });
    return Ae?.(Ce), Promise.race([Promise.resolve(N), Ne]).finally(Ce);
  }
  function ie(N) {
    N.readyRetryTimer !== null && (clearTimeout(N.readyRetryTimer), N.readyRetryTimer = null);
  }
  function He(N) {
    if (!N.readyPending || N.readyReported || N.readyController || N.pendingInitialMounts.size > 0 || !Re(N))
      return Promise.resolve();
    const z = a.surface === "popout" ? "popout" : "host";
    if (z === "popout")
      return N.readyPending = !1, ie(N), Promise.resolve();
    const Ae = typeof N.revision == "number" && Number.isInteger(N.revision) && N.revision > 0 ? N.revision : null;
    if (Ae === null || !N.token)
      return N.readyPending = !1, N.readyReported = !0, ie(N), Promise.resolve();
    ie(N);
    const K = new AbortController();
    N.readyController = K;
    const Ce = Ae, Ne = N.generation, Ee = () => Re(N) && N.generation === Ne && N.revision === Ce, { signal: Se } = K, Ge = setTimeout(() => K.abort(), ke);
    Ge.unref?.();
    const me = new Promise((ze, Ke) => {
      Se.addEventListener("abort", () => Ke(Se.reason), { once: !0 }), a.request("/plugin-runtime/report.ready", {
        token: N.token,
        params: { revision: Ce, surface: z }
      }, { signal: Se }).then(ze, Ke);
    }).finally(() => {
      clearTimeout(Ge), N.readyController = void 0;
    }), wt = (ze) => {
      if (!Ee() || N.readyReported || !N.readyPending) return;
      const Ke = N.readyAttempts;
      if (Ke >= $.length) {
        N.readyPending = !1;
        const be = "PLUGIN_READY_FAILED", Ye = "核心未确认插件激活，请回滚未确认的更新";
        a.onError?.(N.id, le(ze, be, Ye)), Promise.resolve().then(() => {
          if (Ee())
            return a.request("/plugin-runtime/report.error", {
              token: N.token,
              params: { revision: Ce, fatal: !0, pendingUpdateOnly: !0, code: be, message: Ye }
            });
        }).then((ot) => {
          if (!Ee()) return;
          const Te = Gu(ot);
          return a.onSyncRequired?.(Te?.rolledBack === !0 ? "rollback" : "ready-failed", Te);
        }, (ot) => {
          if (!Ee()) return;
          const Te = le(ot, be, "无法向核心请求回滚，请重试");
          return a.onError?.(N.id, Te), typeof console < "u" && console.warn(`[plugin:${N.id}] ${be}`, Te), a.onSyncRequired?.("ready-failed", ot);
        }).catch(() => {
        });
        return;
      }
      N.readyAttempts = Ke + 1;
      const Gt = $[Ke] ?? 1e3, xt = Number.isFinite(Gt) && Gt >= 0 ? Gt : 0;
      ie(N);
      const ct = setTimeout(() => {
        N.readyRetryTimer === ct && (N.readyRetryTimer = null), Ee() && He(N);
      }, xt);
      ct.unref?.(), N.readyRetryTimer = ct;
    };
    return me.then((ze) => {
      const Ke = Gu(ze);
      if (Ke?.stale === !0 || Ke?.committed !== !0 && Ke?.recorded !== !0) {
        wt(new Error(Ke?.stale === !0 ? "插件激活 revision 已失效" : "核心未返回插件激活确认"));
        return;
      }
      Ee() && (N.readyPending = !1, N.readyReported = !0, ie(N));
    }, wt);
  }
  function Fe(N, z, Ae, K, Ce) {
    if (!C(N, Ce.origin)) {
      typeof console < "u" && console.warn(`[plugin:${N}] stale ${Ae} ignored`, K, z);
      return;
    }
    const Ne = !!Ce.fatal || Ae === "PLUGIN_ACTIVATION_FAILED", Ee = le(z, Ae, K), Se = z && typeof z == "object" ? z : null;
    if (Ne) {
      if (S.has(Ee) || Se && S.has(Se))
        return;
      S.add(Ee), Se && S.add(Se);
    } else if (S.has(Ee) || Se && S.has(Se) || k.has(Ee) || Se && k.has(Se))
      return;
    const Ge = k.has(Ee) || !!(Se && k.has(Se));
    k.add(Ee), Se && k.add(Se), ee(Ee, Ne), Se && ee(Se, Ne);
    const { token: me, revision: wt, generation: ze } = I(Ce.origin);
    Ge || a.onError?.(N, Ee);
    const Ke = Ne ? R.recordActivationFailure(N, Ee) : R.record(N, Ee);
    if (!Ke.ignored) {
      const Gt = Ke.fatal && a.surface !== "popout";
      if (a.onFault)
        a.onFault(N, Ee, { ...Ke, fatal: Gt }, { token: me, revision: wt });
      else if (me && wt !== void 0) {
        const xt = {
          code: Ke.code,
          message: Ke.message,
          fatal: Gt,
          revision: wt
        };
        Promise.resolve(
          a.request("/plugin-runtime/report.error", { token: me, params: xt })
        ).then(async (ct) => {
          const be = Gu(ct);
          be?.rolledBack === !0 && await a.onSyncRequired?.("rollback", be);
        }).catch(() => {
        });
      }
    }
    Ke.tripped && m.get(N) === ze && (qt(N), a.onFaultTrip?.(N, Ee, Ke)), typeof console < "u" && console.warn(`[plugin:${N}] ${Ae}`, K, z);
  }
  function Je(N, z, Ae) {
    if (!N.includes(z))
      throw new je(403, "PLUGIN_CAPABILITY_DENIED", `插件没有 ${z} 能力，已拒绝 ${Ae}`);
  }
  function kt(N, z) {
    return z === "cache" || z === "automation" || z === "activity" ? N.includes("metrics:read") : z === "keepalive" ? N.includes("automation:manage") : z === "schedule" ? N.includes("schedule:manage") : z === "recovery" ? N.includes("recovery:manage") || N.includes("metrics:read") : z === "accounts" ? N.includes("accounts:read") : z.startsWith("session:") ? N.includes("sessions:read") : z.startsWith("planner:") ? N.includes("planner:run") : !1;
  }
  function wn(N, z, Ae, K, Ce, Ne, Ee, Se) {
    const Ge = { kind: "activation", instance: Se }, me = xx({
      token: Ce,
      granted: K,
      request: a.request,
      afterAuthorization: G.forPlugin(() => Re(Se))
    }), wt = {
      id: N,
      version: z,
      dataVersion: Ae,
      surface: a.surface ?? "host",
      platformLimitations: a.platformLimitations?.filter((T) => K.includes(T.capability)).map((T) => ({ ...T }))
    }, ze = X(K), Ke = K.includes("sessions:approve") || K.includes("sessions:abort") || K.includes("sessions:history") || K.includes("sessions:read") || K.includes("sessions:send") ? {
      approve(T) {
        return Je(K, "sessions:approve", "sessions.approve"), me.call("sessions.approve", T);
      },
      abort(T) {
        return Je(K, "sessions:abort", "sessions.abort"), me.call("sessions.abort", { id: T });
      },
      async open(T, te) {
        if (Je(K, "sessions:read", "sessions.open"), te?.signal?.aborted)
          throw new je(409, "PLUGIN_ABORTED", "操作已取消");
        const oe = await me.call("sessions.open", { id: T }, te);
        if (te?.signal?.aborted)
          throw new je(409, "PLUGIN_ABORTED", "操作已取消");
        if (!a.openSession) throw new je(409, "PLUGIN_SESSION_UNAVAILABLE", "当前宿主不能打开官方会话");
        await a.openSession(oe.id, te);
      },
      activeId() {
        return Je(K, "sessions:read", "sessions.activeId"), a.activeSession?.() || "";
      },
      async history(T) {
        Je(K, "sessions:history", "sessions.history");
        const te = await me.call("sessions.history", {
          id: T.id,
          beforeOrdinal: T.beforeOrdinal ?? 0,
          pageSize: T.pageSize ?? 50,
          agentId: T.agentId ?? "main"
        });
        return { ...te, messages: te?.messages ?? [], approvals: te?.approvals ?? [] };
      },
      /**
       * Holds one reference to the session's event stream. The core subscribes
       * to the official stream for the first holder only, so two panes on one
       * session cost one subscription and closing one does not silence the
       * other. Every watch needs exactly one unwatch.
       */
      watch(T, te) {
        Je(K, "sessions:read", "sessions.watch");
        const oe = { id: T };
        return Array.isArray(te?.agentIds) && te.agentIds.length > 0 && (oe.agentIds = te.agentIds), me.call("sessions.watch", oe);
      },
      unwatch(T, te) {
        Je(K, "sessions:read", "sessions.unwatch");
        const oe = { id: T };
        return Array.isArray(te?.agentIds) && te.agentIds.length > 0 && (oe.agentIds = te.agentIds), me.call("sessions.unwatch", oe);
      },
      prompts(T) {
        return Je(K, "sessions:read", "sessions.prompts"), me.call("sessions.prompts", T);
      },
      wait(T) {
        return Je(K, "sessions:read", "sessions.wait"), me.call("sessions.wait", T);
      },
      continue(T) {
        return Je(K, "sessions:send", "sessions.continue"), me.call("sessions.continue", T);
      }
    } : void 0, Gt = K.includes("sessions:read") ? {
      list(T) {
        return Je(K, "sessions:read", "tools.list"), me.call("tools.list", T ?? {});
      }
    } : void 0, xt = K.includes("sessions:read") || K.includes("mcp:probe") ? {
      servers(T) {
        return Je(K, "sessions:read", "mcp.servers"), me.call("mcp.servers", T ?? {});
      },
      test(T) {
        return Je(K, "mcp:probe", "mcp.test"), me.call("mcp.test", T);
      }
    } : void 0, ct = /* @__PURE__ */ new Map();
    let be = !1;
    K.includes("sessions:read") && Ne.add(() => {
      be = !0;
      for (const T of ct.values()) {
        const te = { id: T.sessionId, taskId: T.taskId };
        T.agentId && (te.agentId = T.agentId);
        for (let oe = 0; oe < T.count; oe += 1)
          me.call("tasks.unwatch", te).catch(() => {
          });
      }
      ct.clear();
    });
    const Ye = K.includes("sessions:read") || K.includes("sessions:abort") ? {
      list(T) {
        return Je(K, "sessions:read", "tasks.list"), me.call("tasks.list", T);
      },
      async watch(T, te, oe) {
        Je(K, "sessions:read", "tasks.watch");
        const he = { id: T, taskId: te }, ve = typeof oe?.agentId == "string" && oe.agentId.trim() ? oe.agentId.trim() : void 0;
        ve && (he.agentId = ve), typeof oe?.sinceOffset == "number" && Number.isFinite(oe.sinceOffset) && (he.sinceOffset = oe.sinceOffset), typeof oe?.tailBytes == "number" && Number.isFinite(oe.tailBytes) && (he.tailBytes = oe.tailBytes);
        const De = await me.call("tasks.watch", he), _e = `${T}\0${ve ?? "main"}\0${te}`;
        if (be) {
          const Me = { id: T, taskId: te };
          ve && (Me.agentId = ve), me.call("tasks.unwatch", Me).catch(() => {
          });
        } else {
          const Me = ct.get(_e);
          Me ? Me.count += 1 : ct.set(_e, { sessionId: T, taskId: te, agentId: ve, count: 1 });
        }
        return De;
      },
      async unwatch(T, te, oe) {
        Je(K, "sessions:read", "tasks.unwatch");
        const he = { id: T, taskId: te }, ve = typeof oe?.agentId == "string" && oe.agentId.trim() ? oe.agentId.trim() : void 0;
        ve && (he.agentId = ve);
        const De = await me.call("tasks.unwatch", he), _e = `${T}\0${ve ?? "main"}\0${te}`, Me = ct.get(_e);
        return Me && (Me.count <= 1 ? ct.delete(_e) : Me.count -= 1), De;
      },
      stop(T) {
        return Je(K, "sessions:abort", "tasks.stop"), me.call("tasks.stop", T);
      }
    } : void 0, ot = K.includes("browser:view") ? Mn(N, K, Ne) : void 0, Te = a.instanceId ?? globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`, ut = K.includes("planner:run") ? sn(me, a.activeSession) : void 0, Dt = K.includes("handoff") ? {
      async preview(T) {
        return me.call("handoff.preview", T);
      },
      async commit(T) {
        return me.call("handoff.commit", T);
      }
    } : void 0, Tt = K.includes("commands") ? Ft(N, me) : void 0, vn = K.includes("attachments") ? {
      async pick() {
        const T = document.createElement("input");
        T.type = "file", T.multiple = !0;
        try {
          const te = new Promise((he) => {
            T.addEventListener("change", () => he(Array.from(T.files ?? [])), { once: !0 }), T.addEventListener("cancel", () => he([]), { once: !0 });
          });
          T.click();
          const oe = await te;
          return oe.length ? await vn.stage(oe) : { files: [], batch: "" };
        } finally {
          T.remove();
        }
      },
      /**
       * Stages files the user dropped. A renderer only holds the File object,
       * so the bytes go to the core, which writes them under its own staging
       * root and returns the paths `send` accepts. The batch is removed with
       * the send; a caller that stages and never sends leaves it to the TTL
       * sweep.
       */
      async stage(T) {
        const te = Array.from(T ?? []);
        if (!te.length) throw new je(400, "PLUGIN_ATTACHMENT_EMPTY", "没有选择附件");
        const oe = [];
        for (const he of te) {
          if (!(he instanceof Blob)) throw new je(400, "PLUGIN_ATTACHMENT_INVALID", "只能暂存拖入的文件");
          oe.push({ name: he.name, data: await j0(new Uint8Array(await he.arrayBuffer())) });
        }
        return me.call("attachments.stage", { files: oe });
      },
      release(T) {
        return me.call("attachments.release", { batch: T });
      },
      /**
       * The whole drop interaction a plugin's own surface needs: refuse the
       * browser default so the web view does not open the file, read the
       * dropped File objects and stage them. Called from a `drop` listener; a
       * drop with no files is refused locally instead of staging nothing.
       */
      async stageFromDrop(T) {
        if (T.preventDefault(), !T.dataTransfer?.files?.length)
          throw new je(400, "PLUGIN_ATTACHMENT_EMPTY", "没有可暂存的拖入文件");
        return vn.stage(T.dataTransfer.files);
      },
      async send(T) {
        return me.call("attachments.send", T);
      }
    } : void 0, un = K.includes("models:read") ? {
      async list() {
        return (await me.call("models.list"))?.items ?? [];
      }
    } : void 0;
    function Mn(T, te, oe) {
      return {
        async open(he, ve) {
          Je(te, "browser:view", "browser.open");
          const De = a.browserHost;
          if (!De) throw new je(409, "PLUGIN_BROWSER_UNAVAILABLE", "当前宿主没有网页视图");
          if (!/^[A-Za-z0-9_-]{1,64}$/.test(he))
            throw new je(400, "PLUGIN_BROWSER_VIEW", "viewId 只允许字母、数字、下划线和连字符");
          const _e = await me.call("browser.open", { viewId: he, url: ve, instanceId: Te });
          let Me;
          try {
            Me = await De.open(T, _e.viewId, _e.url);
          } catch (Ze) {
            throw await me.call("browser.close", { viewId: _e.viewId, instanceId: Te }).catch(() => {
            }), Ze;
          }
          let Ve = !1, yt = _e.url;
          const fe = /* @__PURE__ */ new Set(), bt = De.onNavigate?.(T, _e.viewId, (Ze) => {
            if (!(Ve || typeof Ze != "string" || !Ze)) {
              yt = Ze;
              for (const Le of [...fe])
                try {
                  Le(Ze);
                } catch (Qe) {
                  Fe(T, Qe, "PLUGIN_BROWSER_NAVIGATE", "浏览器导航监听错误", {
                    origin: Ge
                  });
                }
            }
          }), At = () => {
            Ve || (Ve = !0, fe.clear(), bt?.(), (Me ? Me() : De.close(T, _e.viewId)).catch(() => {
            }));
          };
          return oe.add(At), {
            id: _e.viewId,
            get url() {
              return yt;
            },
            async navigate(Ze) {
              const Le = await me.call("browser.navigate", { viewId: _e.viewId, url: Ze, instanceId: Te });
              await De.navigate(T, _e.viewId, Le.url), yt = Le.url;
            },
            async back() {
              return await me.call("browser.back", { viewId: _e.viewId, instanceId: Te }), De.history(T, _e.viewId, "back");
            },
            async forward() {
              return await me.call("browser.forward", { viewId: _e.viewId, instanceId: Te }), De.history(T, _e.viewId, "forward");
            },
            async reload() {
              await me.call("browser.reload", { viewId: _e.viewId, instanceId: Te }), await De.history(T, _e.viewId, "reload");
            },
            async openExternal() {
              await me.call("browser.openExternal", { viewId: _e.viewId, instanceId: Te }), await De.external(T, _e.viewId);
            },
            async setBounds(Ze) {
              const Le = Ze.visible && Ze.width > 0 && Ze.height > 0;
              await me.call("browser.bounds", { viewId: _e.viewId, ...Ze, instanceId: Te, visible: Le }), await De.bounds(T, _e.viewId, { ...Ze, visible: Le });
            },
            async show(Ze) {
              const Le = Ze.width > 0 && Ze.height > 0;
              await me.call("browser.visible", { viewId: _e.viewId, ...Ze, instanceId: Te, visible: Le }), await De.bounds(T, _e.viewId, { ...Ze, visible: Le });
            },
            async hide() {
              await me.call("browser.visible", { viewId: _e.viewId, visible: !1, instanceId: Te }), await De.bounds(T, _e.viewId, { x: 0, y: 0, width: 0, height: 0, visible: !1 });
            },
            async extract() {
              return await me.call("browser.extract", { viewId: _e.viewId, instanceId: Te }), De.extract(T, _e.viewId);
            },
            /**
             * Runs a site adapter against this view. The plugin supplies the
             * function body and its arguments; the core authorizes the view and
             * the host executes it in the page, returning a bounded JSON value.
             */
            async adapter(Ze, Le) {
              if (Je(te, "browser:view", "browser.adapter"), typeof Ze != "string" || !Ze.trim())
                throw new je(400, "PLUGIN_ADAPTER_REQUIRED", "站点适配器缺少函数体");
              const Qe = await me.call("browser.adapter", {
                viewId: _e.viewId,
                instanceId: Te,
                adapter: { source: Ze, args: Le ?? null }
              });
              return De.adapter(T, _e.viewId, Qe.adapter);
            },
            onNavigate(Ze) {
              if (Ve) return { dispose() {
              } };
              fe.add(Ze);
              const Le = () => {
                fe.delete(Ze);
              };
              return oe.add(Le), { dispose: Le };
            },
            async close() {
              await me.call("browser.close", { viewId: _e.viewId, instanceId: Te }), At();
            }
          };
        }
      };
    }
    function sn(T, te) {
      const oe = (he) => he;
      return {
        async threads() {
          return (await T.call("planner.threads"))?.items ?? [];
        },
        async models() {
          return (await T.call("planner.models"))?.items ?? [];
        },
        async create(he) {
          return oe(await T.call("planner.create", he));
        },
        async get(he) {
          return T.call("planner.get", { id: he });
        },
        async configure(he, ve) {
          return T.call("planner.configure", { id: he, ...ve });
        },
        async rename(he, ve) {
          return T.call("planner.rename", { id: he, title: ve });
        },
        async send(he, ve, De) {
          const _e = De ?? (te?.() || void 0);
          return T.call("planner.send", { id: he, text: ve, sourceSessionId: _e });
        },
        async retry(he, ve) {
          return T.call("planner.retry", { id: he, revision: ve });
        },
        async stop(he) {
          return T.call("planner.stop", { id: he });
        },
        async approve(he, ve, De) {
          return T.call("planner.approve", { id: he, approvalId: ve, allow: De });
        },
        async remove(he) {
          return T.call("planner.delete", { id: he });
        }
      };
    }
    function Ft(T, te) {
      return {
        async register(oe, he) {
          const ve = () => {
            if (!Re(Se)) throw new je(409, "PLUGIN_DISABLED", "插件已停用");
          };
          ve();
          const De = await te.call("commands.register", { name: oe, title: he?.title });
          ve(), await a.commandHost?.register(T, De.name, Ce), ve();
          const _e = `${T}:${De.name}`, Me = { ownerId: T, command: De.name, title: De.title ?? he?.title };
          A.set(_e, Me), Ne.add(() => {
            A.get(_e) === Me && A.delete(_e);
          });
          const Ve = he?.run;
          return typeof Ve == "function" && (x.set(_e, Ve), Ne.add(() => {
            x.get(_e) === Ve && x.delete(_e);
          })), De;
        },
        async unregister(oe) {
          const he = oe.trim(), ve = `${T}:${he}`, De = A.get(ve), _e = () => m.has(T) && m.get(T) !== Se.generation;
          if (_e()) return !1;
          const Me = await te.call("commands.unregister", { name: oe }), Ve = A.get(ve);
          return _e() || Ve && Ve !== De || (x.delete(ve), A.delete(ve), await a.commandHost?.unregister(T, he, Ce)), !!Me?.removed;
        },
        async list() {
          return (await te.call("commands.list"))?.items ?? [];
        },
        async invoke(oe, he) {
          if (a.commandHost) return a.commandHost.invoke(T, oe, he ?? null, Ce);
          const ve = await te.call(
            "commands.invoke",
            { command: oe, args: he ?? null }
          );
          return Ct(ve);
        }
      };
    }
    const Nn = $m({
      document: M() ?? void 0,
      theme: B,
      onDispose: (T) => Ne.add(T),
      mountOverlay: (T, te) => Y(N, K, Ee, T, te),
      onCallbackError: (T, te) => {
        Fe(N, T, "PLUGIN_UI_CALLBACK_FAILED", `UI 组件 ${te.component}.${te.callback} 回调异常`, {
          origin: Ge
        });
      }
    });
    function st(T, te, oe, he, ve, De) {
      const _e = Se.activatingEntry, Me = _e && d.get(N) === _e && !_e.cancelled && !_e.failed && !Se.disposed ? _e : null;
      let Ve = !1, yt = null, fe = null;
      const bt = () => {
        if (!yt) return;
        const Le = yt;
        yt = null, Le();
      }, At = () => {
        Ve || (Ve = !0, bt(), fe?.(), fe = null);
      };
      he(At);
      const Ze = () => !Ve && !Se.disposed;
      try {
        const Le = oe(te);
        if (E0(Le)) {
          const Qe = Promise.resolve(Le);
          if (!Ze()) {
            Qe.then(
              (St) => Es(St),
              () => {
              }
            );
            return;
          }
          const Xe = !!(!Me && De?.isPendingInitial?.());
          let dn = !1, Ln = !1, Jt = null;
          Xe && Qe.then(
            (St) => {
              Ln || !Ze() ? dn || (dn = !0, Es(St)) : Jt = { value: St };
            },
            () => {
            }
          );
          const xn = Xe ? Oe(
            Qe,
            `插件 ${N} 首次挂载 ${T} 超过 ${ke}ms 未完成`,
            (St) => {
              Ve ? St() : yt = St;
            }
          ) : Qe;
          let zt = null, An = null;
          if (Me) {
            let St, rn, Bn = !1;
            const fn = new Promise((en, Xl) => {
              St = en, rn = Xl;
            });
            fn.catch(() => {
            }), zt = () => {
              Bn || (Bn = !0, fe = null, Me.pendingMounts.delete(fn), St());
            }, An = (en) => {
              Bn || (Bn = !0, fe = null, Me.pendingMounts.delete(fn), rn(en));
            }, Me.pendingMounts.add(fn), fe = () => {
              zt?.();
            };
          }
          xn.then(
            (St) => {
              if (yt = null, Jt = null, dn) {
                zt?.();
                return;
              }
              if (dn = !0, !Ze()) {
                Es(St), zt?.();
                return;
              }
              he(St), De?.onSettled?.(), zt?.();
            },
            (St) => {
              if (yt = null, St?.code === "PLUGIN_ACTIVATION_TIMEOUT" && (Ln = !0, Jt && !dn && (dn = !0, Es(Jt.value), Jt = null)), Ve || Se.disposed) {
                zt?.();
                return;
              }
              const rn = le(St, "PLUGIN_MOUNT_FAILED", `挂载 ${T} 失败`), Bn = De?.onFirstDeferredFailure?.(rn) ?? !1, fn = !!(Me && d.get(N) === Me && !Me.cancelled && !Me.failed && !Se.disposed);
              fn && Me && (Me.mountFailure || (Me.mountFailure = rn), An?.(rn)), At(), ve(), !fn && (Re(Se) ? Fe(N, rn, "PLUGIN_MOUNT_FAILED", `挂载 ${T} 失败`, {
                fatal: Bn,
                origin: Ge
              }) : typeof console < "u" && console.warn(`[plugin:${N}] stale async mount rejection ignored`, T, St));
            }
          ).catch(() => {
          });
          return;
        }
        if (!Ze()) {
          Es(Le);
          return;
        }
        he(Le), De?.onSettled?.();
      } catch (Le) {
        if (bt(), Ve || Se.disposed)
          return;
        const Qe = le(Le, "PLUGIN_MOUNT_FAILED", `挂载 ${T} 失败`), Xe = De?.onFirstDeferredFailure?.(Qe) ?? !1;
        throw At(), ve(), Me && d.get(N) === Me && !Me.cancelled && !Me.failed && !Se.disposed ? (Me.mountFailure || (Me.mountFailure = Qe), Me.deferredErrors.push({
          rawError: Le,
          error: Qe,
          code: "PLUGIN_MOUNT_FAILED",
          message: `挂载 ${T} 失败`
        })) : Re(Se) && (Fe(N, Qe, "PLUGIN_MOUNT_FAILED", `挂载 ${T} 失败`, {
          fatal: Xe,
          origin: Ge
        }), Le && typeof Le == "object" && ee(Le, Xe)), Le;
      }
    }
    function Nt(T, te) {
      if (!Re(Se)) return { dispose() {
      } };
      if (!ze.includes("settings-slot"))
        throw new je(403, "PLUGIN_CAPABILITY_DENIED", "插件没有挂载 settings-slot 的能力");
      if (!y0.has(T))
        throw new je(400, "PLUGIN_SETTINGS_SLOT_INVALID", `不支持的设置分区 ${String(T)}`);
      if (a.settingsSlotHost) {
        const bt = /* @__PURE__ */ Symbol(`settings-slot:${T}`), At = Se.activatingEntry, Ze = () => !!(At && d.get(N) === At && !At.cancelled && !At.failed && !Se.disposed);
        let Le = Ze(), Qe = null, Xe = null;
        const dn = () => {
          Se.pendingInitialMounts.delete(bt) && He(Se);
        }, Ln = a.settingsSlotHost.mount(N, T, (xn) => {
          Xe?.(), Xe = null, Le && Ze() && Se.pendingInitialMounts.add(bt), se(xn.ownerDocument ?? M()), Ee.add(xn);
          const zt = new Ga();
          let An = !1;
          const Yt = () => {
            An || (An = !0, Xe === Yt && (Xe = null), Ee.delete(xn), zt.dispose());
          };
          return Xe = Yt, st(
            `settings-slot:${T}`,
            xn,
            te,
            (St) => zt.add(St),
            () => {
              Yt(), Qe?.dispose();
            },
            {
              isPendingInitial: () => Le || Se.pendingInitialMounts.has(bt),
              onSettled: () => {
                Le = !1, dn();
              },
              onFirstDeferredFailure: () => {
                const St = Le || Se.pendingInitialMounts.has(bt);
                return Le = !1, Se.pendingInitialMounts.delete(bt), St ? (Se.readyPending = !1, ie(Se), !0) : !1;
              }
            }
          ), Yt;
        }), Jt = {
          dispose() {
            Le = !1, Xe?.(), Xe = null, Ln.dispose(), dn();
          }
        };
        return Qe = Jt, Ne.add(Jt), Jt;
      }
      const oe = a.slots?.["settings-slot"], he = M();
      let ve = null, De = null, _e = !1;
      if (typeof oe == "function") {
        if (ve = oe() ?? null, !ve)
          return { dispose: () => {
          } };
      } else if (oe && typeof oe == "object")
        ve = oe;
      else if (oe === void 0 && he) {
        const bt = a.slots?.settings?.() ?? null, At = Rk(he, T, bt);
        At && (ve = At.container, De = At.anchor ?? null, _e = At.fallback);
      }
      if (!ve)
        return { dispose: () => {
        } };
      const Me = ve.ownerDocument ?? he;
      if (!Me)
        return { dispose: () => {
        } };
      se(Me);
      const Ve = Me.createElement("div");
      Ve.className = _e ? "ekdp-slot ekdp-slot-settings-slot ekdp-slot-settings-fallback" : "ekdp-slot ekdp-slot-settings-slot", Ve.dataset.ekdpPlugin = N, Ve.dataset.ekdpSettingsSlot = T, Ve.dataset.ekdpSlotFallback = String(_e), De && typeof De.after == "function" ? De.after(Ve) : ve.append(Ve), Ee.add(Ve);
      const yt = new Ga(), fe = () => {
        Ee.delete(Ve), yt.dispose(), Ve.remove();
      };
      return Ne.add(fe), st(
        `settings-slot:${T}`,
        Ve,
        te,
        (bt) => yt.add(bt),
        fe
      ), { dispose: fe };
    }
    const Sa = K.some((T) => T.startsWith("net:")) && K.includes("storage:blob"), rt = K.includes("storage:blob") ? {
      put(T, te) {
        return me.call("storage.blob.put", T, te);
      },
      get(T, te) {
        return me.call("storage.blob.get", { id: T }, te);
      },
      delete(T, te) {
        return me.call("storage.blob.delete", { id: T }, te);
      },
      list(T = "", te) {
        return me.call("storage.blob.list", { prefix: T }, te);
      },
      importZip(T, te) {
        return me.call("storage.blob.importZip", T, te);
      }
    } : void 0, kn = {
      plugin: wt,
      host: i,
      redact: Wu(),
      core: {
        async request(T, te, oe) {
          const he = await me.call(T, te, oe);
          if (T === "events.poll") {
            const ve = he;
            ve?.reset && G.clear();
            for (const De of ve?.events ?? []) G.invalidate(De.scope);
          }
          return he;
        }
      },
      // The host's own idea of the focused session. It is an id, not a stream and
      // not a transcript: a sidebar panel needs to know which session's counters
      // to read, and reading those still goes through metrics:read.
      activeSessionId: () => a.activeSession?.() || "",
      events: {
        on(T, te) {
          if (!Re(Se)) return { dispose() {
          } };
          if (!kt(K, T))
            throw new je(403, "PLUGIN_CAPABILITY_DENIED", `插件没有订阅 ${T} 事件的能力`);
          return F.subscribe(N, Ce, me, T, te, Ne, Ge, (oe) => kt(K, oe));
        }
      },
      ui: {
        mount(T, te, oe) {
          if (!Re(Se)) return { dispose() {
          } };
          if (T === "settings-slot")
            return Nt(oe?.section ?? "general", te);
          if (!ze.includes(T))
            throw new je(403, "PLUGIN_CAPABILITY_DENIED", `插件没有挂载 ${T} 的能力`);
          if (T === "composer-toolbar" || T === "provider-form" || T === "account-menu") {
            const Me = () => {
              const zt = a.slots?.[T];
              if (typeof zt == "function")
                return zt() ?? null;
              if (zt && typeof zt == "object")
                return zt;
              if (zt !== void 0)
                return null;
              const An = M();
              return An ? T === "composer-toolbar" ? Ck(An) : T === "provider-form" ? Dk(An) : An.querySelector?.(".user-menu") ?? null : null;
            }, Ve = /* @__PURE__ */ Symbol(`dynamic-slot:${T}`), yt = Se.activatingEntry, fe = () => !!(yt && d.get(N) === yt && !yt.cancelled && !yt.failed && !Se.disposed);
            let bt = fe();
            const At = () => {
              Se.pendingInitialMounts.delete(Ve) && He(Se);
            };
            let Ze = null, Le = null, Qe = null, Xe = !1;
            const dn = () => {
              Le && Ee.delete(Le), Qe?.dispose(), Qe = null, Le?.remove(), Le = null, Ze = null;
            }, Ln = () => {
              Xe || (Xe = !0, bt = !1, W.delete(xn), dn(), At());
            }, Jt = () => {
              if (Xe) return;
              const zt = Me();
              if (!zt) {
                dn();
                return;
              }
              const An = Le ? typeof Le.isConnected == "boolean" ? Le.isConnected : !0 : !1;
              if (Le && An && Ze === zt)
                return;
              bt && fe() && Se.pendingInitialMounts.add(Ve), dn(), se(zt.ownerDocument ?? M());
              const Yt = zt.ownerDocument.createElement("div");
              Yt.className = `ekdp-slot ekdp-slot-${T}`, Yt.dataset.ekdpPlugin = N, zt.append(Yt), Ee.add(Yt);
              const St = new Ga();
              Le = Yt, Ze = zt, Qe = St, st(
                T,
                Yt,
                te,
                (rn) => St.add(rn),
                Ln,
                {
                  isPendingInitial: () => bt || Se.pendingInitialMounts.has(Ve),
                  onSettled: () => {
                    bt = !1, At();
                  },
                  onFirstDeferredFailure: () => {
                    const rn = bt || Se.pendingInitialMounts.has(Ve);
                    return bt = !1, Se.pendingInitialMounts.delete(Ve), rn ? (Se.readyPending = !1, ie(Se), !0) : !1;
                  }
                }
              );
            }, xn = { slot: T, sync: Jt, dispose: Ln };
            return W.add(xn), Ne.add(Ln), Jt(), { dispose: Ln };
          }
          let he = null;
          if (T === "floating" ? he = ye() : he = a.slots[T]?.() ?? null, !he)
            return { dispose: () => {
            } };
          const ve = he.ownerDocument.createElement("div");
          ve.className = `ekdp-slot ekdp-slot-${T}`, ve.dataset.ekdpPlugin = N, T === "floating" && (ve.style.pointerEvents = "auto"), he.append(ve), Ee.add(ve);
          const De = new Ga(), _e = () => {
            Ee.delete(ve), De.dispose(), ve.remove(), T === "floating" && ce(he);
          };
          return Ne.add(_e), st(T, ve, te, (Me) => De.add(Me), _e), { dispose: _e };
        },
        mountSettingsSlot(T, te) {
          return Nt(T, te);
        },
        decorate(T, te, oe) {
          const he = T;
          if (!K.includes(qu[he]))
            throw new je(403, "PLUGIN_CAPABILITY_DENIED", `插件没有装饰 ${he} 的能力`);
          return o.register(
            he,
            (ve, De) => {
              try {
                return te(ve, De);
              } catch (_e) {
                throw Fe(N, _e, "PLUGIN_DECORATE_FAILED", `装饰 ${he} 失败`, {
                  origin: Ge
                }), _e;
              }
            },
            Ne,
            (ve) => Fe(N, ve, "PLUGIN_DECORATE_FAILED", `装饰 ${he} 失败`, {
              origin: Ge
            }),
            oe?.includeEnhanced === !0
          );
        },
        theme: B,
        onThemeChange: (T) => J(Ne, T),
        kit: Nn,
        async pickDirectory(T) {
          if (!k0.some((oe) => K.includes(oe)))
            throw new je(403, "PLUGIN_CAPABILITY_DENIED", "插件没有打开目录选择器的能力");
          if (!a.pickDirectory)
            throw new je(409, "PLUGIN_DIRECTORY_PICKER_UNAVAILABLE", "当前宿主没有目录选择器");
          const te = await a.pickDirectory(T);
          return typeof te == "string" && te.trim() ? te.trim() : null;
        },
        openSettings: async (T) => {
          if (!x0.some((te) => K.includes(te)))
            throw new je(403, "PLUGIN_CAPABILITY_DENIED", "插件没有打开设置的能力");
          if (!a.openSettings)
            throw new je(409, "PLUGIN_SETTINGS_UNAVAILABLE", "当前宿主无法直接打开设置页");
          await a.openSettings(typeof T == "string" ? T : "");
        },
        ...K.includes("ui:hud") && a.windowHost ? {
          ...a.windowHost.openHud ? {
            async openHud() {
              await me.call("ui.hud"), await a.windowHost.openHud(N);
            },
            async closeHud() {
              await me.call("ui.hud"), await a.windowHost.closeHud?.(N);
            }
          } : {},
          ...a.windowHost.setAlwaysOnTop ? {
            async setAlwaysOnTop(T) {
              return await me.call("ui.hud"), await a.windowHost.setAlwaysOnTop(!!T);
            }
          } : {},
          ...a.windowHost.getAlwaysOnTop ? {
            async getAlwaysOnTop() {
              return await me.call("ui.hud"), await a.windowHost.getAlwaysOnTop();
            }
          } : {},
          ...a.windowHost.resizeHud ? {
            async resizeHud(T, te) {
              return await me.call("ui.hud"), a.windowHost.resizeHud(T, te);
            }
          } : {}
        } : {}
      },
      net: {
        fetch: (T, te, oe) => me.fetch(T, te, oe),
        ...Sa ? {
          download: (T, te, oe) => me.download(T, te, oe)
        } : {}
      },
      sessions: Ke,
      tools: Gt,
      mcp: xt,
      tasks: Ye,
      browser: ot,
      planner: ut,
      handoff: Dt,
      commands: Tt,
      attachments: vn,
      models: un,
      entry: K.includes("ui:entry") && a.entryHost ? {
        add(T) {
          if (!Re(Se)) return { dispose() {
          } };
          const te = `${N}:${T.id}`;
          h.set(te, T);
          const oe = a.entryHost.register(N, T), he = () => {
            h.get(te) === T && h.delete(te), oe.dispose();
          };
          return Ne.add(he), { dispose: he };
        }
      } : void 0,
      sidebarNav: K.includes("ui:sidebar-nav") && a.sidebarNavHost ? {
        add(T) {
          if (!Re(Se)) return { dispose() {
          } };
          const te = `${N}:${T.id}`;
          y.set(te, T);
          const oe = a.sidebarNavHost.register(N, T), he = () => {
            y.get(te) === T && y.delete(te), oe.dispose();
          };
          return Ne.add(he), { dispose: he };
        }
      } : void 0,
      mainArea: K.includes("ui:main-area") && a.mainAreaHost ? {
        mount(T) {
          if (!Re(Se)) return { dispose() {
          }, setWidth() {
          }, width: () => 0 };
          let te = null, oe = null;
          const he = {
            ...T,
            render(De) {
              oe?.(), oe = null, Ee.add(De);
              const _e = new Ga();
              let Me = !1;
              const Ve = () => {
                Me || (Me = !0, oe === Ve && (oe = null), Ee.delete(De), _e.dispose());
              };
              return oe = Ve, st(
                "main-area",
                De,
                T.render,
                (yt) => _e.add(yt),
                () => {
                  Ve(), te?.dispose();
                }
              ), Ve;
            }
          }, ve = a.mainAreaHost.mount(N, he);
          return te = ve, Ne.add(() => {
            oe?.(), oe = null, ve.dispose();
          }), ve;
        }
      } : void 0,
      rightPanel: K.includes("ui:right-panel") && a.rightPanelHost ? {
        mount(T) {
          if (!Re(Se)) return { dispose() {
          }, open() {
          }, close() {
          }, open_: !1 };
          let te = null, oe = null;
          const he = {
            ...T,
            render(De) {
              oe?.(), oe = null, Ee.add(De);
              const _e = new Ga();
              let Me = !1;
              const Ve = () => {
                Me || (Me = !0, oe === Ve && (oe = null), Ee.delete(De), _e.dispose());
              };
              return oe = Ve, st(
                "right-panel",
                De,
                T.render,
                (yt) => _e.add(yt),
                () => {
                  Ve(), te?.dispose();
                }
              ), Ve;
            }
          }, ve = a.rightPanelHost.mount(N, he);
          return te = ve, Ne.add(() => {
            oe?.(), oe = null, ve.dispose();
          }), ve;
        }
      } : void 0,
      window: (K.includes("ui:right-panel") || K.includes("ui:hud")) && a.windowHost ? {
        async popout() {
          await me.call("ui.popout"), await a.windowHost.popout(N);
        },
        close: () => a.windowHost.close(),
        ...K.includes("ui:hud") ? {
          ...a.windowHost.openHud ? {
            async openHud() {
              await me.call("ui.hud"), await a.windowHost.openHud(N);
            },
            async closeHud() {
              await me.call("ui.hud"), await a.windowHost.closeHud?.(N);
            }
          } : {},
          ...a.windowHost.setAlwaysOnTop ? {
            async setAlwaysOnTop(T) {
              return await me.call("ui.hud"), await a.windowHost.setAlwaysOnTop(!!T);
            }
          } : {},
          ...a.windowHost.getAlwaysOnTop ? {
            async getAlwaysOnTop() {
              return await me.call("ui.hud"), await a.windowHost.getAlwaysOnTop();
            }
          } : {},
          ...a.windowHost.resizeHud ? {
            async resizeHud(T, te) {
              return await me.call("ui.hud"), a.windowHost.resizeHud(T, te);
            }
          } : {}
        } : {}
      } : void 0,
      layout: K.includes("ui:layout") && a.layoutHost ? {
        acquireSidebarCollapse() {
          const T = a.layoutHost.acquireSidebarCollapse(N);
          return Ne.add(T), T;
        }
      } : void 0,
      workspace: K.includes("workspace:read") ? {
        worktrees: (T) => me.call("workspace.worktrees", T),
        conflicts: (T) => me.call("workspace.conflicts", T)
      } : void 0,
      storage: {
        async get(T, te) {
          const oe = await me.call("storage.get", { key: T }, te);
          if (oe.found)
            return typeof oe.value == "string" ? JSON.parse(oe.value) : oe.value;
        },
        async set(T, te, oe) {
          await me.call("storage.set", { key: T, value: te }, oe);
        },
        async delete(T, te) {
          await me.call("storage.delete", { key: T }, te);
        },
        async list(T = "", te) {
          return (await me.call("storage.list", { prefix: T }, te)).keys;
        },
        async claimLease(T, te, oe, he) {
          return me.call("storage.lease", { op: "claim", key: T, owner: te, ttlMs: oe }, he);
        },
        async renewLease(T, te, oe, he) {
          return me.call("storage.lease", { op: "renew", key: T, owner: te, ttlMs: oe }, he);
        },
        async releaseLease(T, te, oe) {
          return me.call("storage.lease", { op: "release", key: T, owner: te }, oe);
        },
        async compareAndSet(T, te, oe, he) {
          const ve = te === void 0 ? { key: T, expectedExists: !1, value: oe } : { key: T, expectedExists: !0, expected: te, value: oe }, De = await me.call("storage.cas", ve, he), _e = De.found && typeof De.current == "string" ? JSON.parse(De.current) : De.current;
          return De.found ? { swapped: !!De.swapped, found: !0, current: _e } : { swapped: !!De.swapped, found: !1 };
        },
        ...rt ? { blobs: rt } : {}
      },
      log(T, te) {
        T === "error" ? console.error(`[plugin:${N}]`, te) : T === "warn" ? console.warn(`[plugin:${N}]`, te) : console.info(`[plugin:${N}]`, te), me.call("log", { level: T, message: te }).catch(() => {
        });
      },
      onDispose(T) {
        Ne.add(T);
      }
    };
    return Ts.set(kn, (T) => {
      Fe(N, T, "PLUGIN_SANDBOX_FAULT", "沙箱插件运行异常", {
        origin: Ge
      });
    }), kn;
  }
  async function Ct(N) {
    const z = typeof N?.command == "string" ? N.command.trim() : "";
    let Ae = typeof N?.ownerId == "string" ? N.ownerId.trim() : "";
    if (!Ae && z) {
      const Ne = [];
      for (const Ee of A.values())
        Ee.command === z && Ne.push(Ee.ownerId);
      Ne.length === 1 && (Ae = Ne[0]);
    }
    if (!Ae) throw new je(502, "PLUGIN_COMMAND_PROTOCOL", "核心没有返回命令归属");
    const K = `${Ae}:${z}`;
    x.has(K) || (f.has(Ae) ? await Be(Ae) : d.has(Ae) && await d.get(Ae).promise);
    const Ce = x.get(K);
    if (!Ce)
      throw new je(409, "PLUGIN_COMMAND_UNAVAILABLE", `命令 ${z} 在宿主端没有可执行实现`);
    return await Ce(N.args ?? null);
  }
  function Wt(N, z) {
    const Ae = c.get(z.id);
    if (Ae) return Promise.resolve(Ae);
    const K = d.get(z.id);
    if (K && !K.cancelled) return K.promise;
    we(z.id, z.version, z.revision);
    const Ce = z.executionMode === "sandbox", Ne = Ce && typeof z.frameSource == "string" && z.frameSource.trim() ? g0(z.frameSource, {
      id: z.id,
      contributes: z.contributes,
      granted: z.granted,
      kitStylesText: a.kitStylesText
    }) : null, Ee = N ?? Ne?.module ?? null, Se = Ne?.settingsModule, Ge = new Ga(), me = /* @__PURE__ */ new Set();
    Ge.add(() => me.clear());
    const wt = ++g;
    m.set(z.id, wt);
    const ze = {
      id: z.id,
      generation: wt,
      token: z.token,
      revision: z.revision,
      scope: Ge,
      activePlugin: null,
      activatingEntry: null,
      pendingInitialMounts: /* @__PURE__ */ new Set(),
      readyPending: !1,
      readyReported: !1,
      readyAttempts: 0,
      readyRetryTimer: null,
      disposed: !1
    };
    Ge.add(() => {
      ze.disposed = !0, ze.readyPending = !1, ze.readyController?.abort(), ie(ze), ze.pendingInitialMounts.clear();
    });
    const Ke = { kind: "activation", instance: ze };
    let Gt, xt, ct = !1;
    const be = (Tt) => {
      ct || (ct = !0, Gt(Tt));
    }, Ye = (Tt) => {
      ct || (ct = !0, xt(Tt));
    }, ot = new Promise((Tt, vn) => {
      Gt = Tt, xt = vn;
    }), Te = {
      instance: ze,
      promise: ot,
      scope: Ge,
      cancelled: !1,
      failed: !1,
      failure: void 0,
      mountFailure: null,
      deferredErrors: [],
      pendingMounts: /* @__PURE__ */ new Set(),
      cancel() {
        Ye(new je(409, "PLUGIN_DISABLED", "插件已停用"));
      }
    };
    ze.activatingEntry = Te, d.set(z.id, Te);
    const ut = wn(
      z.id,
      z.version,
      z.apiVersion ?? 2,
      z.granted,
      z.token,
      Ge,
      me,
      ze
    ), Dt = Ce ? /* @__PURE__ */ Symbol(`sandbox-initial:${z.id}`) : null;
    if (Dt) {
      ze.pendingInitialMounts.add(Dt);
      const Tt = (un) => un instanceof Error ? un : new Error(String(un ?? "沙箱插件挂载失败")), vn = (un) => {
        if (d.get(z.id) === Te && !Te.cancelled && !Te.failed && !ze.disposed) {
          const sn = un.catch((Ft) => {
            Ft instanceof je && Ft.code === "PLUGIN_SANDBOX_DISPOSED" || Te.mountFailure || (Te.mountFailure = Tt(Ft));
          });
          Te.pendingMounts.add(sn), sn.finally(() => {
            Te.pendingMounts.delete(sn);
          });
        }
        un.then(
          () => {
            Re(ze) && ze.pendingInitialMounts.delete(Dt) && He(ze);
          },
          (sn) => {
            ze.disposed || sn instanceof je && sn.code === "PLUGIN_SANDBOX_DISPOSED" || ze.pendingInitialMounts.delete(Dt) && (ze.readyPending = !1, ie(ze), d.get(z.id) === Te ? Te.mountFailure || (Te.mountFailure = Tt(sn)) : Fe(z.id, sn, "PLUGIN_SANDBOX_MOUNT_FAILED", "沙箱插件首次挂载失败", {
              fatal: !0,
              origin: Ke
            }));
          }
        );
      };
      uo.set(ut, {
        readyTimeoutMs: ke,
        authorizeUserAction: a.authorizeSandboxUserAction,
        trackSurfaceReady: vn
      }), Ts.set(ut, (un) => {
        if (ze.pendingInitialMounts.has(Dt)) {
          ze.pendingInitialMounts.delete(Dt), ze.readyPending = !1, ie(ze), d.get(z.id) === Te ? Te.mountFailure || (Te.mountFailure = Tt(un)) : Fe(z.id, un, "PLUGIN_SANDBOX_MOUNT_FAILED", "沙箱插件首次挂载失败", {
            fatal: !0,
            origin: Ke
          });
          return;
        }
        Fe(z.id, un, "PLUGIN_SANDBOX_FAULT", "沙箱插件运行异常", {
          origin: Ke
        });
      });
    }
    return (async () => {
      let Tt = !1;
      const vn = (rt) => {
        if (!Tt) {
          if (Tt = !0, Te.cancelled || Te.failed || ze.disposed) {
            Es(rt);
            return;
          }
          rt && typeof rt == "object" && "dispose" in rt && typeof rt.dispose == "function" ? Ge.add(() => rt.dispose()) : typeof rt == "function" && Ge.add(rt);
        }
      }, un = new Promise((rt, kn) => {
        try {
          if (!Ee)
            throw new je(
              400,
              "PLUGIN_SANDBOX_ENTRY_INVALID",
              Ce ? "沙箱插件缺少 frame 入口源码" : "插件入口模块不可用"
            );
          rt(Ee.activate(ut));
        } catch (T) {
          kn(T);
        }
      });
      un.then(
        (rt) => {
          vn(rt);
        },
        () => {
        }
      );
      let Mn = null;
      Ge.add(() => {
        Mn?.(), Mn = null;
      });
      let sn;
      try {
        sn = await Oe(
          (async () => {
            const rt = await un;
            if (Te.mountFailure)
              throw Te.mountFailure;
            for (; !Te.cancelled && Te.pendingMounts.size > 0; )
              if (await Promise.all([...Te.pendingMounts]), Te.mountFailure)
                throw Te.mountFailure;
            return rt;
          })(),
          `插件 ${z.id} 激活或初始挂载超过 ${ke}ms 未完成`,
          (rt) => {
            Te.cancelled || Te.failed || ze.disposed ? rt() : Mn = rt;
          }
        );
      } catch (rt) {
        Mn = null;
        const kn = d.get(z.id) === Te && !Te.cancelled;
        if (d.get(z.id) === Te && d.delete(z.id), Te.failed = !0, Ge.dispose(), Te.cancelled || !kn) {
          !c.has(z.id) && !d.has(z.id) && F.release(z.id), Ye(new je(409, "PLUGIN_DISABLED", "插件已停用"));
          return;
        }
        const T = Te.deferredErrors.find((ve) => ve.rawError === rt || ve.error === rt), te = T ? T.error : rt, oe = le(te, "PLUGIN_ACTIVATION_FAILED", "插件激活失败");
        if (Te.failure = oe, S.has(oe) || rt && typeof rt == "object" && S.has(rt) || Fe(z.id, oe, "PLUGIN_ACTIVATION_FAILED", "插件激活失败", {
          fatal: !0,
          origin: { kind: "activation", instance: ze, finalizingActivationFailure: !0 }
        }), m.get(z.id) === ze.generation) {
          const ve = f.get(z.id);
          ve && !ve.cancelled ? m.set(z.id, ve.generation) : m.delete(z.id);
        }
        Ye(oe);
        return;
      }
      if (Mn = null, vn(sn), d.get(z.id) === Te && d.delete(z.id), Te.cancelled) {
        Ge.dispose(), !c.has(z.id) && !d.has(z.id) && F.release(z.id), Ye(new je(409, "PLUGIN_DISABLED", "插件已停用"));
        return;
      }
      const Ft = [...z.granted], Nn = z.contributes?.settingsSchema, st = !!(Nn && Mg(Nn).length > 0), Nt = {
        id: z.id,
        theme: B,
        async mountSettings(rt, kn, T) {
          const te = rt ?? Se, oe = !!te;
          if (oe && !Ft.includes("ui:settings"))
            throw new je(403, "PLUGIN_CAPABILITY_DENIED", "插件没有提供设置页的能力");
          if (oe && typeof te.renderSettings != "function")
            throw new Error("插件设置模块没有导出 renderSettings(ctx, element)");
          if (!oe && !st)
            throw Ft.includes("ui:settings") ? new Error("插件设置模块没有导出 renderSettings(ctx, element)") : new je(403, "PLUGIN_CAPABILITY_DENIED", "插件没有提供设置页的能力");
          const he = T?.signal;
          if (he?.aborted)
            throw Object.assign(new Error("插件设置页挂载已取消"), { code: "SETTINGS_MOUNT_CANCELLED" });
          const ve = Vu(kn), De = ve !== kn, _e = () => {
            De ? (ve.remove?.(), ve.replaceChildren?.()) : kn.replaceChildren?.();
          }, Me = new Ga();
          let Ve = !1, yt = !1;
          const fe = () => {
            Ve || (Ve = !0, Me.dispose(), _e());
          }, bt = () => {
            yt = !0, fe();
          };
          if (he && (he.addEventListener("abort", bt, { once: !0 }), Me.add(() => he.removeEventListener("abort", bt))), Ge.add(fe), Ve) {
            if (yt || he?.aborted)
              throw Object.assign(new Error("插件设置页挂载已取消"), { code: "SETTINGS_MOUNT_CANCELLED" });
            return { dispose: fe };
          }
          De && (ve.className = "ekdp-settings-mount", ve.dataset && (ve.dataset.ekdpPlugin = z.id), kn.replaceChildren?.(), kn.append(ve));
          const At = ve.ownerDocument ?? M() ?? void 0;
          me.add(ve), Me.add(() => me.delete(ve));
          const Ze = $m({
            document: At,
            theme: B,
            onDispose: (Qe) => Me.add(Qe),
            mountOverlay: (Qe, Xe) => Y(z.id, Ft, me, Qe, Xe),
            onCallbackError: (Qe, Xe) => {
              Fe(z.id, Qe, "PLUGIN_UI_CALLBACK_FAILED", `设置页 UI 组件 ${Xe.component}.${Xe.callback} 回调异常`, {
                origin: Ke
              });
            }
          }), Le = {
            ...ut,
            redact: Wu(),
            ui: {
              ...ut.ui,
              onThemeChange: (Qe) => J(Me, Qe),
              kit: Ze
            },
            onDispose(Qe) {
              Me.add(Qe);
            }
          };
          if (Dt) {
            const Qe = uo.get(ut);
            Qe && uo.set(Le, Qe);
            const Xe = Ts.get(ut);
            Xe && Ts.set(Le, Xe);
          } else
            Ts.set(Le, (Qe) => {
              Fe(z.id, Qe, "PLUGIN_SANDBOX_FAULT", "沙箱设置页运行异常", {
                origin: Ke
              });
            });
          try {
            if (st && Nn)
              if (oe) {
                const Qe = Vu(ve);
                Qe.className = "ekdp-schema-header", ve.append(Qe), Me.add(await ad(Le, Qe, Nn));
                const Xe = Vu(ve);
                Xe.className = "ekdp-settings-custom", ve.append(Xe), Me.add(await te.renderSettings(Le, Xe));
              } else
                Me.add(await ad(Le, ve, Nn));
            else te && Me.add(await te.renderSettings(Le, ve));
          } catch (Qe) {
            const Xe = yt || Ve || !!he?.aborted || !Re(ze);
            throw fe(), Xe || Fe(z.id, Qe, "PLUGIN_SETTINGS_FAILED", "设置页挂载失败", {
              origin: Ke
            }), Qe;
          }
          return Ve && (Me.dispose(), _e()), { dispose: fe };
        },
        dispose: () => Ge.dispose()
      };
      ze.activePlugin = Nt, c.set(z.id, Nt), R.reset(z.id);
      const Sa = Te.deferredErrors.splice(0, Te.deferredErrors.length);
      for (const rt of Sa) {
        if (Te.cancelled || c.get(z.id) !== Nt) break;
        Fe(z.id, rt.error, rt.code, rt.message, {
          origin: Ke
        });
      }
      if (Te.cancelled || c.get(z.id) !== Nt) {
        Ge.dispose(), c.get(z.id) === Nt && c.delete(z.id), !c.has(z.id) && !d.has(z.id) && F.release(z.id), Ye(new je(409, "PLUGIN_DISABLED", "插件已停用"));
        return;
      }
      if (ze.readyPending = !0, await He(ze), Te.cancelled || c.get(z.id) !== Nt) {
        Ge.dispose(), c.get(z.id) === Nt && c.delete(z.id), !c.has(z.id) && !d.has(z.id) && F.release(z.id), Ye(new je(409, "PLUGIN_DISABLED", "插件已停用"));
        return;
      }
      await Promise.resolve(
        a.onActivated?.(z.id, { token: z.token, revision: z.revision })
      ).catch(() => {
      }), be(Nt);
    })().catch(Ye), ot;
  }
  function Be(N) {
    const z = c.get(N);
    if (z) return Promise.resolve(z);
    const Ae = d.get(N);
    if (Ae && !Ae.cancelled) return Ae.promise;
    const K = f.get(N);
    if (!K)
      return Promise.reject(new je(404, "PLUGIN_NOT_FOUND", `插件 ${N} 未注册`));
    if (K.activatingPromise) return K.activatingPromise;
    const Ce = (async () => {
      K.handoff = !0;
      let Ne;
      try {
        Ne = await Oe(
          K.registration.load(),
          `插件 ${N} 模块加载超过 ${ke}ms 未完成`
        );
      } catch (Ge) {
        throw K.handoff = !1, !K.cancelled && f.get(N) === K && (Ge && typeof Ge == "object" && S.has(Ge) || Fe(N, Ge, "PLUGIN_ACTIVATION_FAILED", "插件模块加载失败", {
          fatal: !0,
          origin: {
            kind: "lazy",
            state: K,
            token: K.registration.token ?? "",
            revision: K.registration.revision
          }
        })), Ge;
      }
      if (K.cancelled || f.get(N) !== K)
        throw K.handoff = !1, new je(409, "PLUGIN_DISABLED", "插件已停用");
      K.placeholderScope.dispose();
      const Ee = Ne.token ?? K.registration.token ?? "";
      Ee && (K.registration.token = Ee);
      const Se = Ne.module ? await Wt(Ne.module, {
        id: K.registration.id,
        version: K.registration.version,
        apiVersion: K.registration.apiVersion,
        revision: K.registration.revision,
        granted: K.registration.granted,
        token: Ee,
        contributes: K.registration.contributes,
        activationEvents: K.registration.activationEvents,
        executionMode: K.registration.executionMode,
        frameSource: Ne.frameSource ?? K.registration.frameSource
      }) : await Wt(null, {
        id: K.registration.id,
        version: K.registration.version,
        apiVersion: K.registration.apiVersion,
        revision: K.registration.revision,
        granted: K.registration.granted,
        token: Ee,
        contributes: K.registration.contributes,
        activationEvents: K.registration.activationEvents,
        executionMode: "sandbox",
        frameSource: Ne.frameSource ?? K.registration.frameSource ?? ""
      });
      return f.get(N) === K && f.delete(N), Se;
    })().catch((Ne) => {
      throw K.handoff = !1, f.get(N) === K && (K.activatingPromise = null, K.cancelled || Ne && typeof Ne == "object" && S.has(Ne) || Fe(N, Ne, "PLUGIN_ACTIVATION_FAILED", "插件懒激活失败", {
        fatal: !0,
        origin: {
          kind: "lazy",
          state: K,
          token: K.registration.token ?? "",
          revision: K.registration.revision
        }
      })), Ne;
    });
    return K.activatingPromise = Ce, Ce;
  }
  function pt(N) {
    const z = N.id;
    if (c.has(z) || d.has(z))
      return { dispose: () => qt(z) };
    const Ae = f.get(z);
    Ae && (Ae.handoff = !1, Ae.cancelled = !0, Ae.placeholderScope.dispose(), f.delete(z)), we(z, N.version, N.revision);
    const K = ++g;
    m.set(z, K);
    const Ce = new Ga(), Ne = {
      registration: N,
      generation: K,
      placeholderScope: Ce,
      activatingPromise: null,
      cancelled: !1,
      handoff: !1,
      commandRegistrationPromise: null
    };
    if (f.set(z, Ne), b0(N.activationEvents))
      return Be(z).catch(() => {
      }), { dispose: () => qt(z) };
    const Ee = N.contributes;
    if (Ee?.entries?.length) {
      for (const Se of Ee.entries)
        if (Se.slot === "sidebar-nav" && N.granted.includes("ui:sidebar-nav") && a.sidebarNavHost) {
          const Ge = a.sidebarNavHost.register(z, {
            id: Se.id,
            title: Se.title,
            icon: Se.icon,
            async open() {
              await Be(z);
              const me = y.get(`${z}:${Se.id}`);
              me && await me.open();
            }
          });
          Ce.add(Ge);
        } else if ((Se.slot === "entry" || Se.slot === "right-panel" || Se.slot === "main-area") && N.granted.includes("ui:entry") && a.entryHost) {
          const Ge = a.entryHost.register(z, {
            id: Se.id,
            title: Se.title,
            icon: Se.icon,
            async open() {
              await Be(z);
              const me = h.get(`${z}:${Se.id}`);
              me && await me.open();
            }
          });
          Ce.add(Ge);
        }
    }
    if (Ee?.commands?.length && N.granted.includes("commands")) {
      const Se = [];
      for (const Ge of Ee.commands) {
        if (!Ge?.id) continue;
        Se.push(Ge.id);
        const me = `${z}:${Ge.id}`, wt = { ownerId: z, command: Ge.id, title: Ge.title };
        A.set(me, wt), Ce.add(() => {
          !Ne.handoff && !c.has(z) && !d.has(z) && A.get(me) === wt && A.delete(me);
        });
      }
      if (a.commandHost && Se.length > 0) {
        const Ge = (me) => {
          const wt = [];
          for (const ze of Se) {
            if (Ne.cancelled || f.get(z) !== Ne) break;
            Ce.add(() => {
              !Ne.handoff && !c.has(z) && !d.has(z) && a.commandHost?.unregister(z, ze, me).catch(() => {
              });
            }), wt.push(Promise.resolve(a.commandHost.register(z, ze, me)));
          }
          return Promise.all(wt).then(() => {
          });
        };
        if (N.token) {
          const me = N.token;
          Ne.commandRegistrationPromise = Ge(me).catch((wt) => {
            !Ne.cancelled && f.get(z) === Ne && Fe(z, wt, "PLUGIN_COMMAND_REGISTER_FAILED", "注册懒加载命令失败", {
              origin: { kind: "lazy", state: Ne, token: me, revision: N.revision }
            });
          });
        } else typeof N.resolveToken == "function" ? Ne.commandRegistrationPromise = (async () => {
          const me = await N.resolveToken();
          if (!(Ne.cancelled || f.get(z) !== Ne)) {
            if (!me)
              throw new je(401, "PLUGIN_TOKEN_UNAVAILABLE", `懒加载插件 ${z} 缺少令牌，无法注册命令`);
            N.token = me, await Ge(me);
          }
        })().catch((me) => {
          !Ne.cancelled && f.get(z) === Ne && Fe(z, me, "PLUGIN_COMMAND_REGISTER_FAILED", "注册懒加载命令失败", {
            origin: {
              kind: "lazy",
              state: Ne,
              token: N.token ?? "",
              revision: N.revision
            }
          });
        }) : Fe(
          z,
          new je(401, "PLUGIN_TOKEN_UNAVAILABLE", `懒加载插件 ${z} 缺少令牌，无法注册命令`),
          "PLUGIN_COMMAND_REGISTER_FAILED",
          "注册懒加载命令失败",
          {
            origin: { kind: "lazy", state: Ne, token: "", revision: N.revision }
          }
        );
      }
    }
    return {
      dispose() {
        f.get(z) === Ne && (Ne.handoff = !1, Ne.cancelled = !0, Ne.placeholderScope.dispose(), f.delete(z), m.get(z) === Ne.generation && m.delete(z));
      }
    };
  }
  async function Un(N, z) {
    const Ae = [];
    for (const [Se, Ge] of [...f.entries()]) {
      if (z && Se !== z) continue;
      ((Ge.registration.activationEvents ?? []).includes(N) || N === "onSettings" && z === Se) && Ae.push(Se);
    }
    const K = await Promise.allSettled(Ae.map((Se) => Be(Se))), Ce = [];
    let Ne, Ee = !1;
    for (const Se of K)
      Se.status === "fulfilled" ? Ce.push(Se.value) : Ee || (Ee = !0, Ne = Se.reason);
    if (Ee) throw Ne;
    return Ce;
  }
  function ln(N) {
    if (W.size !== 0)
      for (const z of [...W])
        (!N || z.slot === N) && z.sync();
  }
  function jn(N) {
    return ln(N), Un(`onSlot:${N}`);
  }
  function qt(N) {
    const z = f.get(N);
    z && (z.handoff = !1, z.cancelled = !0, f.delete(N), z.placeholderScope.dispose());
    const Ae = d.get(N);
    Ae && (Ae.cancelled = !0, d.delete(N), Ae.scope.dispose()), c.get(N)?.dispose(), c.delete(N), m.delete(N);
    for (const K of [...h.keys()])
      K.startsWith(`${N}:`) && h.delete(K);
    for (const K of [...y.keys()])
      K.startsWith(`${N}:`) && y.delete(K);
    for (const K of [...A.keys()])
      K.startsWith(`${N}:`) && A.delete(K);
    !c.has(N) && !d.has(N) && F.release(N), Ae?.cancel();
  }
  return {
    activate: Wt,
    registerLazy: pt,
    ensureActivated: Be,
    triggerActivation: Un,
    triggerSlot: jn,
    syncSlots: ln,
    hasLazy: (N) => f.has(N),
    listLazy: () => [...f.keys()],
    listCommands: () => [...A.values()].map((N) => ({ ...N })),
    deactivate: qt,
    get: (N) => c.get(N) ?? null,
    faultBreaker: R,
    invokeLocal: Ct,
    dispose() {
      for (const N of [...f.keys()]) qt(N);
      for (const N of [...d.keys()]) qt(N);
      for (const N of [...c.keys()]) qt(N);
      for (const N of [...W]) N.dispose();
      W.clear(), w.clear();
      for (const N of [...q]) ce(N);
      q.clear();
      for (const N of E.values()) N.dispose();
      E.clear(), F.stop(), G.clear(), o.dispose();
    },
    /** Diagnostics for active event connections. */
    eventLoops: () => F.loopCount,
    /** Diagnostics for the plugin page: how many decorators and plugins are live. */
    stats() {
      return { plugins: c.size, decorators: o.count };
    },
    hostSupported: () => Vm.hostSupported(document)
  };
}
function Vu(a) {
  const i = a.ownerDocument?.createElement?.("div");
  if (i) return i;
  const o = typeof document < "u" ? document?.createElement?.("div") : null;
  if (o) return o;
  const c = a?.constructor;
  if (typeof c == "function" && c !== Object)
    try {
      const d = new c("div");
      if (d && typeof d == "object" && typeof d.remove == "function")
        return d;
    } catch {
    }
  return a;
}
function j0(a) {
  let i = "";
  for (let o = 0; o < a.length; o += 32768)
    i += String.fromCharCode(...a.subarray(o, o + 32768));
  return btoa(i);
}
const Lg = '-apple-system, BlinkMacSystemFont, "Segoe UI Variable Text", "Segoe UI", system-ui, "Ubuntu Sans", Ubuntu, "Adwaita Sans", Cantarell, "Noto Sans", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", "Noto Sans CJK SC", "Source Han Sans SC", sans-serif', zg = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace', T0 = Object.freeze({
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
  "--font-ui": Lg,
  "--font-mono": zg,
  "--text-xs": "11px",
  "--text-sm": "12.5px",
  "--text-md": "14px",
  "--space-1": "4px",
  "--space-2": "8px",
  "--space-3": "12px",
  "--space-4": "16px",
  "--space-5": "20px",
  "--space-6": "24px"
}), _0 = Object.freeze({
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
  "--font-ui": Lg,
  "--font-mono": zg,
  "--text-xs": "11px",
  "--text-sm": "12.5px",
  "--text-md": "14px",
  "--space-1": "4px",
  "--space-2": "8px",
  "--space-3": "12px",
  "--space-4": "16px",
  "--space-5": "20px",
  "--space-6": "24px"
}), C0 = {
  "--color-bg-secondary": ["--panel", "--panel2", "--surface-sunken"],
  "--color-surface": ["--panel", "--surface"],
  "--color-surface-elevated": ["--panel2", "--surface-raised", "--panel"],
  "--color-text-muted": ["--color-text-faint", "--color-text-secondary"],
  "--color-border": ["--color-line", "--line"],
  "--color-accent": ["--blue", "--accent"],
  "--font-mono": ["--mono"]
};
function Ug() {
  const a = typeof document > "u" ? null : document.documentElement, i = a?.dataset?.colorScheme ?? a?.dataset?.theme, o = globalThis.matchMedia?.("(prefers-color-scheme: dark)"), c = i === "light" || i !== "dark" && o?.matches === !1 ? "light" : "dark", d = a && typeof getComputedStyle == "function" ? getComputedStyle(a) : null, f = c === "light" ? T0 : _0, h = { ...f }, y = (m) => d?.getPropertyValue(m)?.trim() ?? "";
  for (const m of Object.keys(f)) {
    const g = y(String(m));
    if (g) {
      h[m] = g;
      continue;
    }
    const w = C0[m];
    if (w)
      for (const A of w) {
        const k = y(A);
        if (k) {
          h[m] = k;
          break;
        }
      }
  }
  return { scheme: c, tokens: h };
}
function Gl(a) {
  return typeof a.setAttribute == "function" && a.setAttribute("data-ekdp-managed", "true"), a;
}
function D0(a, i) {
  const o = /* @__PURE__ */ new Set(), c = [], d = (f) => {
    o.has(f) || (o.add(f), c.push(f));
  };
  if (i?.sessionInfo !== !1)
    for (const f of mg(a)) d(f);
  if (i?.rightPanel !== !1)
    for (const f of gg(a)) d(f);
  return c;
}
const Va = "data-ekd-entry", gl = "data-ekd-sidebar-nav", R0 = /^[MmLlHhVvCcSsQqTtAaZz0-9eE ,.+-]+$/;
function no(a, i) {
  return a.classList.contains(i);
}
function M0(a) {
  return Array.from(a.querySelectorAll("button")).filter((i) => i.hasAttribute(Va) || no(i, "sit-more") || no(i, "sit-opened") ? !1 : no(i, "sit-link") || no(i, "ui-menu-item"));
}
function O0(a) {
  const i = Array.from(a.querySelectorAll("span")).filter((o) => !o.classList.contains("ui-kbd") && !o.classList.contains("ptb-kbd") && !o.classList.contains("pl-kbd"));
  return i.find((o) => o.classList.contains("sit-name")) ?? i[0] ?? null;
}
function eg(a, i, o) {
  const c = O0(i);
  if (c) {
    c.textContent = o;
    return;
  }
  const d = i.querySelector("svg");
  i.textContent = "", d && i.append(d);
  const f = Gl(a.createElement("span"));
  f.className = "sit-name", f.textContent = o, i.append(f);
}
function tg(a, i) {
  if (!i || !R0.test(i)) return;
  const o = a.querySelector("svg");
  if (!o) return;
  o.setAttribute("viewBox", "0 0 24 24"), o.setAttribute("fill", "none"), o.setAttribute("stroke", "currentColor"), o.setAttribute("stroke-width", "1.6"), o.setAttribute("stroke-linecap", "round"), o.setAttribute("stroke-linejoin", "round");
  const c = Gl(a.ownerDocument.createElementNS("http://www.w3.org/2000/svg", "path"));
  c.setAttribute("d", i), o.replaceChildren(c);
}
function L0(a) {
  for (const i of Array.from(a.querySelectorAll(".ui-kbd, .ptb-kbd, .pl-kbd"))) i.remove();
}
function ng(a) {
  const i = Gl(a.cloneNode(!0));
  return i.removeAttribute("disabled"), i.removeAttribute("aria-disabled"), i.removeAttribute("aria-current"), i.removeAttribute("aria-expanded"), i.removeAttribute("aria-haspopup"), i.removeAttribute("data-state"), i.setAttribute("type", "button"), i.setAttribute("tabindex", "0"), L0(i), i;
}
function aS(a) {
  const { document: i } = a;
  let o = !1;
  const c = /* @__PURE__ */ new Map();
  function d(S, E) {
    try {
      a.onError?.(S, E);
    } catch {
    }
  }
  function f(S, E) {
    const q = E.closest("aside.session-info") !== null;
    Promise.resolve().then(() => (q && a.openPanel?.(), S.open())).catch((W) => d(S.pluginId ?? null, W));
  }
  function h(S, E) {
    const q = (W) => {
      W.preventDefault(), W.stopPropagation(), f(E, S);
    };
    S.addEventListener("click", q), c.set(S, q);
  }
  function y(S) {
    const E = c.get(S);
    E && (S.removeEventListener("click", E), c.delete(S));
  }
  function m(S, E) {
    const q = ng(S);
    return q.classList.add("ekd-native-entry"), q.dataset.ekdEntry = E.action, tg(q, E.icon), eg(i, q, E.title), q.setAttribute("title", E.title), q.setAttribute("aria-label", E.title), h(q, E), q;
  }
  function g(S, E) {
    const q = ng(S);
    return q.classList.add("ekd-sidebar-nav"), q.dataset.ekdSidebarNav = E.action, tg(q, E.icon), eg(i, q, E.title), q.setAttribute("title", E.title), q.setAttribute("aria-label", E.title), h(q, E), q;
  }
  function w(S, E) {
    const q = /* @__PURE__ */ new Set(), W = S.filter((v) => v && typeof v.action == "string" && v.action !== "" && typeof v.title == "string" && v.title.trim() !== "" && typeof v.open == "function");
    for (const v of D0(i, E)) {
      const j = M0(v);
      if (j.length === 0) continue;
      const R = j[0];
      let x = j[j.length - 1];
      for (const B of W) {
        const M = Array.from(v.querySelectorAll("[" + Va + "]")).filter((F) => F.getAttribute(Va) === B.action);
        let G = M[0] ?? null;
        for (const F of M.slice(1))
          y(F), F.remove();
        G && G.previousElementSibling !== x && (y(G), G.remove(), G = null), G || (G = m(R, B), x.isConnected ? x.insertAdjacentElement("afterend", G) : v.append(G)), x = G, q.add(G);
      }
    }
    return q;
  }
  function A(S, E) {
    const q = /* @__PURE__ */ new Set();
    if (E?.sidebarNav === !1) return q;
    const W = S.filter((v) => v && typeof v.action == "string" && v.action !== "" && typeof v.title == "string" && v.title.trim() !== "" && typeof v.open == "function");
    for (const v of yg(i)) {
      const j = v.parentElement;
      if (!j || v.hasAttribute(Va) || v.hasAttribute(gl)) continue;
      let R = v;
      for (const x of W) {
        const B = Array.from(j.querySelectorAll("[" + gl + "]")).filter((G) => G.getAttribute(gl) === x.action);
        let M = B[0] ?? null;
        for (const G of B.slice(1))
          y(G), G.remove();
        M && M.previousElementSibling !== R && (y(M), M.remove(), M = null), M || (M = g(v, x), R.insertAdjacentElement("afterend", M)), R = M, q.add(M);
      }
    }
    return q;
  }
  function k(S, E) {
    for (const q of Array.from(i.querySelectorAll("[" + S + "]")))
      E.has(q) || (y(q), q.remove());
  }
  return {
    sync(S, E = [], q) {
      if (o) return;
      const W = w(S, q);
      k(Va, W);
      const v = A(E, q);
      k(gl, v);
    },
    remove(S) {
      for (const E of Array.from(i.querySelectorAll("[" + Va + "]")).filter((q) => q.getAttribute(Va) === S))
        y(E), E.remove();
      for (const E of Array.from(i.querySelectorAll("[" + gl + "]")).filter((q) => q.getAttribute(gl) === S))
        y(E), E.remove();
    },
    dispose() {
      o = !0;
      for (const S of Array.from(i.querySelectorAll("[" + Va + "],[" + gl + "]")))
        y(S), S.remove();
      c.clear();
    },
    stats() {
      return {
        entries: i.querySelectorAll("[" + Va + "]").length,
        navs: i.querySelectorAll("[" + gl + "]").length,
        // Reconciliation runs on the host's single MutationObserver. Keeping this
        // at zero is what the toggle test asserts after twenty enable/disable
        // cycles: a disabled plugin must not leave an observer of its own.
        observers: 0
      };
    }
  };
}
function z0(a) {
  if (a)
    try {
      typeof a == "function" ? a() : a.dispose();
    } catch {
    }
}
const ao = /* @__PURE__ */ new WeakMap();
function lS(a) {
  const { document: i, container: o, pluginId: c, definition: d } = a;
  if (Array.from(o.children).some((re) => re.classList.contains("ekd-session-host")))
    throw new Error("主聊天区仍被同屏会话占用，请先退出同屏模式");
  ao.get(o)?.();
  const f = a.window ?? null, h = d?.mode === "page" ? "page" : "split", y = Gl(i.createElement("div"));
  y.className = "ekdp-main-split", y.dataset.ekdpPlugin = c, y.dataset.ekdpMode = h;
  const m = Gl(i.createElement("div"));
  m.className = "ekdp-main-native";
  const g = Gl(i.createElement("div"));
  g.className = "ekdp-main-splitter", g.setAttribute("role", "separator"), g.setAttribute("aria-orientation", "vertical"), g.setAttribute("aria-label", "调整同屏宽度"), g.tabIndex = 0;
  const w = Gl(i.createElement("div"));
  w.className = "ekdp-main-pane", w.dataset.ekdpPlugin = c;
  const A = Array.from(o.childNodes), { display: k, flexDirection: S } = o.style;
  for (const re of A) m.append(re);
  y.append(m, g, w), o.append(y);
  const E = Math.max(280, Number(d?.minWidth) || 360), q = Math.max(E, Number(d?.maxWidth) || 900);
  let W = Math.min(q, Math.max(E, Number(d?.width) || 420));
  const v = () => {
    if (o.style.display = "flex", o.style.flexDirection = "column", w.style.minWidth = "0", w.style.minHeight = "0", w.style.display = "flex", w.style.flexDirection = "column", h === "page") {
      o.dataset.ekdpPage = c, delete o.dataset.ekdpSplit, m.hidden = !0, m.style.display = "none", g.hidden = !0, g.style.display = "none", w.style.flex = "1 1 auto", w.style.width = "100%";
      return;
    }
    o.dataset.ekdpSplit = c, delete o.dataset.ekdpPage, m.hidden = !1, m.style.flex = "1 1 auto", m.style.minWidth = "0", m.style.minHeight = "0", m.style.display = "flex", m.style.flexDirection = "column", g.hidden = !1, g.style.removeProperty("display"), w.style.flex = "0 0 auto", w.style.width = W + "px";
  };
  v();
  let j = null;
  const R = (re) => {
    if (!j) return;
    const U = j.startWidth - (re.clientX - j.startX);
    W = Math.min(q, Math.max(E, U)), v();
  }, x = () => {
    j = null, g.classList.remove("dragging"), f && (f.removeEventListener("pointermove", R, !0), f.removeEventListener("pointerup", x, !0));
  }, B = (re) => {
    h !== "page" && (re.preventDefault(), j = { startX: re.clientX, startWidth: W }, g.classList.add("dragging"), f && (f.addEventListener("pointermove", R, !0), f.addEventListener("pointerup", x, !0)));
  }, M = (re) => {
    h !== "page" && (re.key !== "ArrowLeft" && re.key !== "ArrowRight" || (re.preventDefault(), W = Math.min(q, Math.max(E, W + (re.key === "ArrowLeft" ? 24 : -24))), v()));
  };
  h === "split" && (g.addEventListener("pointerdown", B), g.addEventListener("keydown", M));
  let G = !1, F;
  const de = () => {
    if (!G) {
      G = !0, x(), h === "split" && (g.removeEventListener("pointerdown", B), g.removeEventListener("keydown", M)), z0(F);
      for (const re of A)
        re.parentNode === m && (y.parentNode === o ? o.insertBefore(re, y) : o.append(re));
      y.remove(), o.style.removeProperty("display"), o.style.removeProperty("flex-direction"), k && (o.style.display = k), S && (o.style.flexDirection = S), delete o.dataset.ekdpSplit, delete o.dataset.ekdpPage, ao.get(o) === de && ao.delete(o);
    }
  };
  ao.set(o, de);
  try {
    F = d.render(w);
  } catch (re) {
    throw de(), re;
  }
  return {
    setWidth(re) {
      G || h === "page" || (W = Math.min(q, Math.max(E, Number(re) || W)), v());
    },
    width: () => W,
    dispose: de
  };
}
async function sS(a, i = "activate") {
  if (!a.trim())
    throw new Error("插件入口是空文件");
  const o = URL.createObjectURL(new Blob([a], { type: "text/javascript" }));
  try {
    const c = await import(
      /* @vite-ignore */
      o
    );
    if (typeof c[i] != "function")
      throw new Error(`插件入口没有导出 ${i}(ctx)`);
    return c;
  } finally {
    URL.revokeObjectURL(o);
  }
}
function iS(a) {
  const i = a.trim();
  if (!i || i.includes("\\") || i.startsWith("/") || i.includes("://") || i.includes(".."))
    throw new Error("插件入口必须是插件目录内的相对路径");
  return i;
}
const U0 = /* @__PURE__ */ new Set([
  "run_failed",
  "preflight_failed",
  "run_skipped"
]), B0 = "kimi-web.notify-enabled", I0 = "kimi-web.notify-sound";
function Bg(a, i) {
  try {
    const c = a?.querySelector?.("#app")?.__vue_app__?.config?.globalProperties?.$pinia?._s?.get("kimi.notifications");
    if (!c) return null;
    const d = c[i];
    return typeof d == "boolean" ? d : d && typeof d == "object" && typeof d.value == "boolean" ? d.value : null;
  } catch {
    return null;
  }
}
function Ig(a, i, o) {
  try {
    const c = a?.getItem?.(i);
    return c == null ? o : c === "1" || c === "true";
  } catch {
    return o;
  }
}
function H0(a, i) {
  const o = Bg(a, "notifyEnabled");
  return o !== null ? o : Ig(i, B0, !0);
}
function q0(a, i) {
  const o = Bg(a, "notifySound");
  return o !== null ? o : Ig(i, I0, !0);
}
function G0(a, i) {
  if (!a || typeof a != "object")
    return { allowed: !1, reason: "empty_payload", tag: "" };
  const o = typeof a.eventKind == "string" ? a.eventKind : "";
  if (!U0.has(o))
    return { allowed: !1, reason: "covered_by_official_or_unknown", tag: "" };
  if (!i.officialEnabled)
    return { allowed: !1, reason: "official_notifications_disabled", tag: "" };
  const c = a.tag || (a.runId ? `ekd-sched-${a.runId}` : "");
  return c && i.seenTags?.has(c) ? { allowed: !1, reason: "duplicate", tag: c } : { allowed: !0, tag: c };
}
function rS(a, i = {}) {
  const o = i.document ?? (typeof document < "u" ? document : null), c = i.storage ?? (typeof globalThis < "u" && "localStorage" in globalThis ? globalThis.localStorage : null), d = H0(o, c), f = G0(a, { officialEnabled: d, seenTags: i.seenTags });
  if (!f.allowed || !a)
    return { shown: !1, reason: f.reason };
  const h = i.NotificationCtor ?? (typeof Notification < "u" ? Notification : null);
  if (!h)
    return { shown: !1, reason: "notification_api_unavailable" };
  if (h.permission !== "granted")
    return { shown: !1, reason: `permission_${h.permission}` };
  const y = q0(o, c);
  try {
    const m = new h(a.title || "KimiCode+ 定时任务", {
      body: a.body || "",
      tag: f.tag || void 0,
      silent: !y
    });
    if (f.tag && i.seenTags && (i.seenTags.add(f.tag), i.seenTags.size > 200)) {
      const g = i.seenTags.values().next().value;
      g && i.seenTags.delete(g);
    }
    return m.onclick = () => {
      try {
        i.showWindow?.(), i.focusWindow?.();
      } catch {
      }
      a.sessionId && i.openSession ? i.openSession(a.sessionId) : i.openRuns && i.openRuns({ taskId: a.taskId || "", runId: a.runId || "" });
      try {
        m.close?.();
      } catch {
      }
    }, { shown: !0, tag: f.tag };
  } catch {
    return { shown: !1, reason: "notification_construct_failed" };
  }
}
const V0 = gx;
function Y0(a, i = {}) {
  return Tg(a, {
    cssText: i.cssText ?? V0,
    theme: i.theme ?? Ug
  });
}
function K0({ host: a, children: i }) {
  const o = _.useMemo(() => ({ host: a }), [a]);
  return /* @__PURE__ */ s.jsx(gv.Provider, { value: o, children: i });
}
const lo = /* @__PURE__ */ new WeakMap();
let so = 0;
function $0(a, i) {
  so += 1, tm(a, i);
  let o = !1;
  return () => {
    o || (o = !0, so -= 1, so <= 0 && (so = 0, tm(null)));
  };
}
function X0(a, i, o) {
  const c = typeof window.matchMedia == "function" ? window.matchMedia("(prefers-color-scheme: dark)") : null, d = () => {
    const f = cm(
      o ?? i.documentElement.dataset.colorScheme ?? i.documentElement.dataset.theme
    );
    a.dataset.colorScheme = f === "system" ? c?.matches === !0 ? "dark" : "light" : f;
  };
  return d(), o && cm(o) !== "system" ? () => {
  } : ho(i, d).dispose;
}
const Z0 = ["core:read", "settings:write", "models:read", "usage:read", "usage:write", "plugins:read", "plugins:write", "credentials:read", "credentials:write", "update:read", "update:write"];
function oS(a, i, o) {
  lo.get(a)?.unmount();
  const c = a.shadowRoot ?? a.attachShadow({ mode: "open" });
  c.replaceChildren();
  const d = Q0(o), f = o.stylesheetText?.includes(".ekdp-kit-btn") ? null : Y0(c), h = document.createElement("div");
  h.className = `ekd-root ekd-surface ekd-surface-${i}`;
  const y = X0(h, a.ownerDocument, o.colorScheme);
  c.append(d, h), i === "sessions" && a.setAttribute("data-ekdp-thinking-root", "");
  const g = i === "settings" || i.startsWith("settings-") ? $0(kv(o.host), Z0) : null, w = Fb.createRoot(h), A = (E) => /* @__PURE__ */ s.jsx(K0, { host: o.host, children: E });
  i === "sessions" ? w.render(A(/* @__PURE__ */ s.jsx(fx, { host: o.host, initialExtraIds: o.initialExtraIds ?? [], onNativeRestore: o.onNativeRestore ?? (() => o.host.close()) }))) : i === "settings-plugins" ? w.render(A(/* @__PURE__ */ s.jsx(hg, { host: o.host }))) : w.render(A(/* @__PURE__ */ s.jsx(xv, { children: /* @__PURE__ */ s.jsx(zk, { host: o.host }) })));
  let k = !0;
  const S = {
    updateContext: () => {
    },
    unmount: () => {
      k && (k = !1, i === "sessions" && a.removeAttribute("data-ekdp-thinking-root"), y(), w.unmount(), h.remove(), d.remove(), f?.dispose(), lo.get(a) === S && lo.delete(a), g?.());
    }
  };
  return lo.set(a, S), S;
}
function Q0(a) {
  if (a.stylesheetText) {
    const o = document.createElement("style");
    return o.textContent = fv(a.stylesheetText, a.assetBaseURL), o;
  }
  const i = document.createElement("link");
  return i.rel = "stylesheet", i.href = a.stylesheetURL, i;
}
export {
  U0 as ALLOWED_SCHEDULER_NOTIFY_EVENTS,
  _0 as DARK_THEME_TOKENS,
  Ix as DEFAULT_FAULT_LIMIT,
  Bx as DEFAULT_FAULT_WINDOW_MS,
  Km as KIT_STYLE_ATTRIBUTE,
  T0 as LIGHT_THEME_TOKENS,
  Hx as PASSIVE_REFUSAL_CODES,
  Gx as PluginFaultBreaker,
  $x as SANDBOX_ATTR,
  Xx as SANDBOX_CSP,
  y0 as SETTINGS_SLOT_SECTIONS,
  V0 as UI_KIT_STYLES,
  c0 as buildSandboxSrcdoc,
  kv as createCoreTransport,
  F0 as createDOMContractState,
  aS as createEntryMountManager,
  bv as createEventChannel,
  Vx as createFaultBreaker,
  P0 as createNativeHost,
  nS as createPluginRuntime,
  g0 as createSandboxPluginModule,
  tS as createSchemaSettingsModule,
  $m as createUIKit,
  Ug as defaultTheme,
  jk as detectSidebarMode,
  rS as dispatchSchedulerNotification,
  v0 as ensureFloatingLayer,
  Y0 as ensureUIKitStyles,
  Ok as evaluateDOMContracts,
  _k as findAccountMenuAnchor,
  W0 as findChatHeaderTail,
  Ck as findComposerToolbarAnchor,
  dd as findOfficialSettingsPanel,
  Dm as findOfficialSettingsSection,
  bg as findOfficialSettingsTab,
  Dk as findProviderFormAnchor,
  gg as findRightPanelContainers,
  od as findSessionInfoAside,
  mg as findSessionInfoAvailableContainers,
  J0 as findSessionInfoKeepAliveAnchor,
  cd as findSettingsDialogParts,
  Tk as findSidebarFooter,
  yg as findSidebarNewChatButtons,
  eS as findSidebarToggleButton,
  vg as hasActiveSettingsSubpage,
  H0 as isOfficialNotificationEnabled,
  q0 as isOfficialNotificationSoundEnabled,
  ud as isOfficialSettingsTabSelected,
  qx as isPassiveRefusal,
  sS as loadPluginModule,
  lS as mountMainAreaSurface,
  d0 as mountSandboxFrame,
  oS as mountSurface,
  iS as pluginEntryPath,
  ad as renderSchemaSettings,
  zs as resolveOfficialTexts,
  Rk as resolveSettingsSlotTarget,
  b0 as shouldActivateOnStartup,
  G0 as shouldDispatchSchedulerNotification
};
