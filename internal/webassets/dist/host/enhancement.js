var Qu = { exports: {} }, ir = {};
var xh;
function fv() {
  if (xh) return ir;
  xh = 1;
  var a = /* @__PURE__ */ Symbol.for("react.transitional.element"), i = /* @__PURE__ */ Symbol.for("react.fragment");
  function r(o, d, f) {
    var m = null;
    if (f !== void 0 && (m = "" + f), d.key !== void 0 && (m = "" + d.key), "key" in d) {
      f = {};
      for (var g in d)
        g !== "key" && (f[g] = d[g]);
    } else f = d;
    return d = f.ref, {
      $$typeof: a,
      type: o,
      key: m,
      ref: d !== void 0 ? d : null,
      props: f
    };
  }
  return ir.Fragment = i, ir.jsx = r, ir.jsxs = r, ir;
}
var kh;
function pv() {
  return kh || (kh = 1, Qu.exports = fv()), Qu.exports;
}
var s = pv(), Fu = { exports: {} }, rr = {}, Ju = { exports: {} }, Wu = {};
var Sh;
function mv() {
  return Sh || (Sh = 1, (function(a) {
    function i(H, I) {
      var z = H.length;
      H.push(I);
      e: for (; 0 < z; ) {
        var ie = z - 1 >>> 1, ce = H[ie];
        if (0 < d(ce, I))
          H[ie] = I, H[z] = ce, z = ie;
        else break e;
      }
    }
    function r(H) {
      return H.length === 0 ? null : H[0];
    }
    function o(H) {
      if (H.length === 0) return null;
      var I = H[0], z = H.pop();
      if (z !== I) {
        H[0] = z;
        e: for (var ie = 0, ce = H.length, A = ce >>> 1; ie < A; ) {
          var Z = 2 * (ie + 1) - 1, J = H[Z], te = Z + 1, F = H[te];
          if (0 > d(J, z))
            te < ce && 0 > d(F, J) ? (H[ie] = F, H[te] = z, ie = te) : (H[ie] = J, H[Z] = z, ie = Z);
          else if (te < ce && 0 > d(F, z))
            H[ie] = F, H[te] = z, ie = te;
          else break e;
        }
      }
      return I;
    }
    function d(H, I) {
      var z = H.sortIndex - I.sortIndex;
      return z !== 0 ? z : H.id - I.id;
    }
    if (a.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
      var f = performance;
      a.unstable_now = function() {
        return f.now();
      };
    } else {
      var m = Date, g = m.now();
      a.unstable_now = function() {
        return m.now() - g;
      };
    }
    var p = [], h = [], k = 1, S = null, x = 3, w = !1, E = !1, B = !1, Y = !1, v = typeof setTimeout == "function" ? setTimeout : null, b = typeof clearTimeout == "function" ? clearTimeout : null, T = typeof setImmediate < "u" ? setImmediate : null;
    function _(H) {
      for (var I = r(h); I !== null; ) {
        if (I.callback === null) o(h);
        else if (I.startTime <= H)
          o(h), I.sortIndex = I.expirationTime, i(p, I);
        else break;
        I = r(h);
      }
    }
    function q(H) {
      if (B = !1, _(H), !E)
        if (r(p) !== null)
          E = !0, N || (N = !0, P());
        else {
          var I = r(h);
          I !== null && G(q, I.startTime - H);
        }
    }
    var N = !1, C = -1, L = 5, $ = -1;
    function W() {
      return Y ? !0 : !(a.unstable_now() - $ < L);
    }
    function O() {
      if (Y = !1, N) {
        var H = a.unstable_now();
        $ = H;
        var I = !0;
        try {
          e: {
            E = !1, B && (B = !1, b(C), C = -1), w = !0;
            var z = x;
            try {
              t: {
                for (_(H), S = r(p); S !== null && !(S.expirationTime > H && W()); ) {
                  var ie = S.callback;
                  if (typeof ie == "function") {
                    S.callback = null, x = S.priorityLevel;
                    var ce = ie(
                      S.expirationTime <= H
                    );
                    if (H = a.unstable_now(), typeof ce == "function") {
                      S.callback = ce, _(H), I = !0;
                      break t;
                    }
                    S === r(p) && o(p), _(H);
                  } else o(p);
                  S = r(p);
                }
                if (S !== null) I = !0;
                else {
                  var A = r(h);
                  A !== null && G(
                    q,
                    A.startTime - H
                  ), I = !1;
                }
              }
              break e;
            } finally {
              S = null, x = z, w = !1;
            }
            I = void 0;
          }
        } finally {
          I ? P() : N = !1;
        }
      }
    }
    var P;
    if (typeof T == "function")
      P = function() {
        T(O);
      };
    else if (typeof MessageChannel < "u") {
      var R = new MessageChannel(), D = R.port2;
      R.port1.onmessage = O, P = function() {
        D.postMessage(null);
      };
    } else
      P = function() {
        v(O, 0);
      };
    function G(H, I) {
      C = v(function() {
        H(a.unstable_now());
      }, I);
    }
    a.unstable_IdlePriority = 5, a.unstable_ImmediatePriority = 1, a.unstable_LowPriority = 4, a.unstable_NormalPriority = 3, a.unstable_Profiling = null, a.unstable_UserBlockingPriority = 2, a.unstable_cancelCallback = function(H) {
      H.callback = null;
    }, a.unstable_forceFrameRate = function(H) {
      0 > H || 125 < H ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : L = 0 < H ? Math.floor(1e3 / H) : 5;
    }, a.unstable_getCurrentPriorityLevel = function() {
      return x;
    }, a.unstable_next = function(H) {
      switch (x) {
        case 1:
        case 2:
        case 3:
          var I = 3;
          break;
        default:
          I = x;
      }
      var z = x;
      x = I;
      try {
        return H();
      } finally {
        x = z;
      }
    }, a.unstable_requestPaint = function() {
      Y = !0;
    }, a.unstable_runWithPriority = function(H, I) {
      switch (H) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          H = 3;
      }
      var z = x;
      x = H;
      try {
        return I();
      } finally {
        x = z;
      }
    }, a.unstable_scheduleCallback = function(H, I, z) {
      var ie = a.unstable_now();
      switch (typeof z == "object" && z !== null ? (z = z.delay, z = typeof z == "number" && 0 < z ? ie + z : ie) : z = ie, H) {
        case 1:
          var ce = -1;
          break;
        case 2:
          ce = 250;
          break;
        case 5:
          ce = 1073741823;
          break;
        case 4:
          ce = 1e4;
          break;
        default:
          ce = 5e3;
      }
      return ce = z + ce, H = {
        id: k++,
        callback: I,
        priorityLevel: H,
        startTime: z,
        expirationTime: ce,
        sortIndex: -1
      }, z > ie ? (H.sortIndex = z, i(h, H), r(p) === null && H === r(h) && (B ? (b(C), C = -1) : B = !0, G(q, z - ie))) : (H.sortIndex = ce, i(p, H), E || w || (E = !0, N || (N = !0, P()))), H;
    }, a.unstable_shouldYield = W, a.unstable_wrapCallback = function(H) {
      var I = x;
      return function() {
        var z = x;
        x = I;
        try {
          return H.apply(this, arguments);
        } finally {
          x = z;
        }
      };
    };
  })(Wu)), Wu;
}
var wh;
function hv() {
  return wh || (wh = 1, Ju.exports = mv()), Ju.exports;
}
var ed = { exports: {} }, De = {};
var jh;
function gv() {
  if (jh) return De;
  jh = 1;
  var a = /* @__PURE__ */ Symbol.for("react.transitional.element"), i = /* @__PURE__ */ Symbol.for("react.portal"), r = /* @__PURE__ */ Symbol.for("react.fragment"), o = /* @__PURE__ */ Symbol.for("react.strict_mode"), d = /* @__PURE__ */ Symbol.for("react.profiler"), f = /* @__PURE__ */ Symbol.for("react.consumer"), m = /* @__PURE__ */ Symbol.for("react.context"), g = /* @__PURE__ */ Symbol.for("react.forward_ref"), p = /* @__PURE__ */ Symbol.for("react.suspense"), h = /* @__PURE__ */ Symbol.for("react.memo"), k = /* @__PURE__ */ Symbol.for("react.lazy"), S = /* @__PURE__ */ Symbol.for("react.activity"), x = Symbol.iterator;
  function w(A) {
    return A === null || typeof A != "object" ? null : (A = x && A[x] || A["@@iterator"], typeof A == "function" ? A : null);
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
  }, B = Object.assign, Y = {};
  function v(A, Z, J) {
    this.props = A, this.context = Z, this.refs = Y, this.updater = J || E;
  }
  v.prototype.isReactComponent = {}, v.prototype.setState = function(A, Z) {
    if (typeof A != "object" && typeof A != "function" && A != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, A, Z, "setState");
  }, v.prototype.forceUpdate = function(A) {
    this.updater.enqueueForceUpdate(this, A, "forceUpdate");
  };
  function b() {
  }
  b.prototype = v.prototype;
  function T(A, Z, J) {
    this.props = A, this.context = Z, this.refs = Y, this.updater = J || E;
  }
  var _ = T.prototype = new b();
  _.constructor = T, B(_, v.prototype), _.isPureReactComponent = !0;
  var q = Array.isArray;
  function N() {
  }
  var C = { H: null, A: null, T: null, S: null }, L = Object.prototype.hasOwnProperty;
  function $(A, Z, J) {
    var te = J.ref;
    return {
      $$typeof: a,
      type: A,
      key: Z,
      ref: te !== void 0 ? te : null,
      props: J
    };
  }
  function W(A, Z) {
    return $(A.type, Z, A.props);
  }
  function O(A) {
    return typeof A == "object" && A !== null && A.$$typeof === a;
  }
  function P(A) {
    var Z = { "=": "=0", ":": "=2" };
    return "$" + A.replace(/[=:]/g, function(J) {
      return Z[J];
    });
  }
  var R = /\/+/g;
  function D(A, Z) {
    return typeof A == "object" && A !== null && A.key != null ? P("" + A.key) : Z.toString(36);
  }
  function G(A) {
    switch (A.status) {
      case "fulfilled":
        return A.value;
      case "rejected":
        throw A.reason;
      default:
        switch (typeof A.status == "string" ? A.then(N, N) : (A.status = "pending", A.then(
          function(Z) {
            A.status === "pending" && (A.status = "fulfilled", A.value = Z);
          },
          function(Z) {
            A.status === "pending" && (A.status = "rejected", A.reason = Z);
          }
        )), A.status) {
          case "fulfilled":
            return A.value;
          case "rejected":
            throw A.reason;
        }
    }
    throw A;
  }
  function H(A, Z, J, te, F) {
    var fe = typeof A;
    (fe === "undefined" || fe === "boolean") && (A = null);
    var ge = !1;
    if (A === null) ge = !0;
    else
      switch (fe) {
        case "bigint":
        case "string":
        case "number":
          ge = !0;
          break;
        case "object":
          switch (A.$$typeof) {
            case a:
            case i:
              ge = !0;
              break;
            case k:
              return ge = A._init, H(
                ge(A._payload),
                Z,
                J,
                te,
                F
              );
          }
      }
    if (ge)
      return F = F(A), ge = te === "" ? "." + D(A, 0) : te, q(F) ? (J = "", ge != null && (J = ge.replace(R, "$&/") + "/"), H(F, Z, J, "", function(Ge) {
        return Ge;
      })) : F != null && (O(F) && (F = W(
        F,
        J + (F.key == null || A && A.key === F.key ? "" : ("" + F.key).replace(
          R,
          "$&/"
        ) + "/") + ge
      )), Z.push(F)), 1;
    ge = 0;
    var le = te === "" ? "." : te + ":";
    if (q(A))
      for (var Se = 0; Se < A.length; Se++)
        te = A[Se], fe = le + D(te, Se), ge += H(
          te,
          Z,
          J,
          fe,
          F
        );
    else if (Se = w(A), typeof Se == "function")
      for (A = Se.call(A), Se = 0; !(te = A.next()).done; )
        te = te.value, fe = le + D(te, Se++), ge += H(
          te,
          Z,
          J,
          fe,
          F
        );
    else if (fe === "object") {
      if (typeof A.then == "function")
        return H(
          G(A),
          Z,
          J,
          te,
          F
        );
      throw Z = String(A), Error(
        "Objects are not valid as a React child (found: " + (Z === "[object Object]" ? "object with keys {" + Object.keys(A).join(", ") + "}" : Z) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return ge;
  }
  function I(A, Z, J) {
    if (A == null) return A;
    var te = [], F = 0;
    return H(A, te, "", "", function(fe) {
      return Z.call(J, fe, F++);
    }), te;
  }
  function z(A) {
    if (A._status === -1) {
      var Z = A._result;
      Z = Z(), Z.then(
        function(J) {
          (A._status === 0 || A._status === -1) && (A._status = 1, A._result = J);
        },
        function(J) {
          (A._status === 0 || A._status === -1) && (A._status = 2, A._result = J);
        }
      ), A._status === -1 && (A._status = 0, A._result = Z);
    }
    if (A._status === 1) return A._result.default;
    throw A._result;
  }
  var ie = typeof reportError == "function" ? reportError : function(A) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var Z = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof A == "object" && A !== null && typeof A.message == "string" ? String(A.message) : String(A),
        error: A
      });
      if (!window.dispatchEvent(Z)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", A);
      return;
    }
    console.error(A);
  }, ce = {
    map: I,
    forEach: function(A, Z, J) {
      I(
        A,
        function() {
          Z.apply(this, arguments);
        },
        J
      );
    },
    count: function(A) {
      var Z = 0;
      return I(A, function() {
        Z++;
      }), Z;
    },
    toArray: function(A) {
      return I(A, function(Z) {
        return Z;
      }) || [];
    },
    only: function(A) {
      if (!O(A))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return A;
    }
  };
  return De.Activity = S, De.Children = ce, De.Component = v, De.Fragment = r, De.Profiler = d, De.PureComponent = T, De.StrictMode = o, De.Suspense = p, De.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = C, De.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(A) {
      return C.H.useMemoCache(A);
    }
  }, De.cache = function(A) {
    return function() {
      return A.apply(null, arguments);
    };
  }, De.cacheSignal = function() {
    return null;
  }, De.cloneElement = function(A, Z, J) {
    if (A == null)
      throw Error(
        "The argument must be a React element, but you passed " + A + "."
      );
    var te = B({}, A.props), F = A.key;
    if (Z != null)
      for (fe in Z.key !== void 0 && (F = "" + Z.key), Z)
        !L.call(Z, fe) || fe === "key" || fe === "__self" || fe === "__source" || fe === "ref" && Z.ref === void 0 || (te[fe] = Z[fe]);
    var fe = arguments.length - 2;
    if (fe === 1) te.children = J;
    else if (1 < fe) {
      for (var ge = Array(fe), le = 0; le < fe; le++)
        ge[le] = arguments[le + 2];
      te.children = ge;
    }
    return $(A.type, F, te);
  }, De.createContext = function(A) {
    return A = {
      $$typeof: m,
      _currentValue: A,
      _currentValue2: A,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, A.Provider = A, A.Consumer = {
      $$typeof: f,
      _context: A
    }, A;
  }, De.createElement = function(A, Z, J) {
    var te, F = {}, fe = null;
    if (Z != null)
      for (te in Z.key !== void 0 && (fe = "" + Z.key), Z)
        L.call(Z, te) && te !== "key" && te !== "__self" && te !== "__source" && (F[te] = Z[te]);
    var ge = arguments.length - 2;
    if (ge === 1) F.children = J;
    else if (1 < ge) {
      for (var le = Array(ge), Se = 0; Se < ge; Se++)
        le[Se] = arguments[Se + 2];
      F.children = le;
    }
    if (A && A.defaultProps)
      for (te in ge = A.defaultProps, ge)
        F[te] === void 0 && (F[te] = ge[te]);
    return $(A, fe, F);
  }, De.createRef = function() {
    return { current: null };
  }, De.forwardRef = function(A) {
    return { $$typeof: g, render: A };
  }, De.isValidElement = O, De.lazy = function(A) {
    return {
      $$typeof: k,
      _payload: { _status: -1, _result: A },
      _init: z
    };
  }, De.memo = function(A, Z) {
    return {
      $$typeof: h,
      type: A,
      compare: Z === void 0 ? null : Z
    };
  }, De.startTransition = function(A) {
    var Z = C.T, J = {};
    C.T = J;
    try {
      var te = A(), F = C.S;
      F !== null && F(J, te), typeof te == "object" && te !== null && typeof te.then == "function" && te.then(N, ie);
    } catch (fe) {
      ie(fe);
    } finally {
      Z !== null && J.types !== null && (Z.types = J.types), C.T = Z;
    }
  }, De.unstable_useCacheRefresh = function() {
    return C.H.useCacheRefresh();
  }, De.use = function(A) {
    return C.H.use(A);
  }, De.useActionState = function(A, Z, J) {
    return C.H.useActionState(A, Z, J);
  }, De.useCallback = function(A, Z) {
    return C.H.useCallback(A, Z);
  }, De.useContext = function(A) {
    return C.H.useContext(A);
  }, De.useDebugValue = function() {
  }, De.useDeferredValue = function(A, Z) {
    return C.H.useDeferredValue(A, Z);
  }, De.useEffect = function(A, Z) {
    return C.H.useEffect(A, Z);
  }, De.useEffectEvent = function(A) {
    return C.H.useEffectEvent(A);
  }, De.useId = function() {
    return C.H.useId();
  }, De.useImperativeHandle = function(A, Z, J) {
    return C.H.useImperativeHandle(A, Z, J);
  }, De.useInsertionEffect = function(A, Z) {
    return C.H.useInsertionEffect(A, Z);
  }, De.useLayoutEffect = function(A, Z) {
    return C.H.useLayoutEffect(A, Z);
  }, De.useMemo = function(A, Z) {
    return C.H.useMemo(A, Z);
  }, De.useOptimistic = function(A, Z) {
    return C.H.useOptimistic(A, Z);
  }, De.useReducer = function(A, Z, J) {
    return C.H.useReducer(A, Z, J);
  }, De.useRef = function(A) {
    return C.H.useRef(A);
  }, De.useState = function(A) {
    return C.H.useState(A);
  }, De.useSyncExternalStore = function(A, Z, J) {
    return C.H.useSyncExternalStore(
      A,
      Z,
      J
    );
  }, De.useTransition = function() {
    return C.H.useTransition();
  }, De.version = "19.2.9", De;
}
var Nh;
function Ud() {
  return Nh || (Nh = 1, ed.exports = gv()), ed.exports;
}
var td = { exports: {} }, an = {};
var Eh;
function yv() {
  if (Eh) return an;
  Eh = 1;
  var a = Ud();
  function i(p) {
    var h = "https://react.dev/errors/" + p;
    if (1 < arguments.length) {
      h += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var k = 2; k < arguments.length; k++)
        h += "&args[]=" + encodeURIComponent(arguments[k]);
    }
    return "Minified React error #" + p + "; visit " + h + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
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
  function f(p, h, k) {
    var S = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: d,
      key: S == null ? null : "" + S,
      children: p,
      containerInfo: h,
      implementation: k
    };
  }
  var m = a.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function g(p, h) {
    if (p === "font") return "";
    if (typeof h == "string")
      return h === "use-credentials" ? h : "";
  }
  return an.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = o, an.createPortal = function(p, h) {
    var k = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!h || h.nodeType !== 1 && h.nodeType !== 9 && h.nodeType !== 11)
      throw Error(i(299));
    return f(p, h, null, k);
  }, an.flushSync = function(p) {
    var h = m.T, k = o.p;
    try {
      if (m.T = null, o.p = 2, p) return p();
    } finally {
      m.T = h, o.p = k, o.d.f();
    }
  }, an.preconnect = function(p, h) {
    typeof p == "string" && (h ? (h = h.crossOrigin, h = typeof h == "string" ? h === "use-credentials" ? h : "" : void 0) : h = null, o.d.C(p, h));
  }, an.prefetchDNS = function(p) {
    typeof p == "string" && o.d.D(p);
  }, an.preinit = function(p, h) {
    if (typeof p == "string" && h && typeof h.as == "string") {
      var k = h.as, S = g(k, h.crossOrigin), x = typeof h.integrity == "string" ? h.integrity : void 0, w = typeof h.fetchPriority == "string" ? h.fetchPriority : void 0;
      k === "style" ? o.d.S(
        p,
        typeof h.precedence == "string" ? h.precedence : void 0,
        {
          crossOrigin: S,
          integrity: x,
          fetchPriority: w
        }
      ) : k === "script" && o.d.X(p, {
        crossOrigin: S,
        integrity: x,
        fetchPriority: w,
        nonce: typeof h.nonce == "string" ? h.nonce : void 0
      });
    }
  }, an.preinitModule = function(p, h) {
    if (typeof p == "string")
      if (typeof h == "object" && h !== null) {
        if (h.as == null || h.as === "script") {
          var k = g(
            h.as,
            h.crossOrigin
          );
          o.d.M(p, {
            crossOrigin: k,
            integrity: typeof h.integrity == "string" ? h.integrity : void 0,
            nonce: typeof h.nonce == "string" ? h.nonce : void 0
          });
        }
      } else h == null && o.d.M(p);
  }, an.preload = function(p, h) {
    if (typeof p == "string" && typeof h == "object" && h !== null && typeof h.as == "string") {
      var k = h.as, S = g(k, h.crossOrigin);
      o.d.L(p, k, {
        crossOrigin: S,
        integrity: typeof h.integrity == "string" ? h.integrity : void 0,
        nonce: typeof h.nonce == "string" ? h.nonce : void 0,
        type: typeof h.type == "string" ? h.type : void 0,
        fetchPriority: typeof h.fetchPriority == "string" ? h.fetchPriority : void 0,
        referrerPolicy: typeof h.referrerPolicy == "string" ? h.referrerPolicy : void 0,
        imageSrcSet: typeof h.imageSrcSet == "string" ? h.imageSrcSet : void 0,
        imageSizes: typeof h.imageSizes == "string" ? h.imageSizes : void 0,
        media: typeof h.media == "string" ? h.media : void 0
      });
    }
  }, an.preloadModule = function(p, h) {
    if (typeof p == "string")
      if (h) {
        var k = g(h.as, h.crossOrigin);
        o.d.m(p, {
          as: typeof h.as == "string" && h.as !== "script" ? h.as : void 0,
          crossOrigin: k,
          integrity: typeof h.integrity == "string" ? h.integrity : void 0
        });
      } else o.d.m(p);
  }, an.requestFormReset = function(p) {
    o.d.r(p);
  }, an.unstable_batchedUpdates = function(p, h) {
    return p(h);
  }, an.useFormState = function(p, h, k) {
    return m.H.useFormState(p, h, k);
  }, an.useFormStatus = function() {
    return m.H.useHostTransitionStatus();
  }, an.version = "19.2.9", an;
}
var Ah;
function bv() {
  if (Ah) return td.exports;
  Ah = 1;
  function a() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (i) {
        console.error(i);
      }
  }
  return a(), td.exports = yv(), td.exports;
}
var Th;
function vv() {
  if (Th) return rr;
  Th = 1;
  var a = hv(), i = Ud(), r = bv();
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
  function m(e) {
    if (e.tag === 13) {
      var t = e.memoizedState;
      if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function g(e) {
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
  function h(e) {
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
        for (var y = !1, j = c.child; j; ) {
          if (j === n) {
            y = !0, n = c, l = u;
            break;
          }
          if (j === l) {
            y = !0, l = c, n = u;
            break;
          }
          j = j.sibling;
        }
        if (!y) {
          for (j = u.child; j; ) {
            if (j === n) {
              y = !0, n = u, l = c;
              break;
            }
            if (j === l) {
              y = !0, l = u, n = c;
              break;
            }
            j = j.sibling;
          }
          if (!y) throw Error(o(189));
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
  var S = Object.assign, x = /* @__PURE__ */ Symbol.for("react.element"), w = /* @__PURE__ */ Symbol.for("react.transitional.element"), E = /* @__PURE__ */ Symbol.for("react.portal"), B = /* @__PURE__ */ Symbol.for("react.fragment"), Y = /* @__PURE__ */ Symbol.for("react.strict_mode"), v = /* @__PURE__ */ Symbol.for("react.profiler"), b = /* @__PURE__ */ Symbol.for("react.consumer"), T = /* @__PURE__ */ Symbol.for("react.context"), _ = /* @__PURE__ */ Symbol.for("react.forward_ref"), q = /* @__PURE__ */ Symbol.for("react.suspense"), N = /* @__PURE__ */ Symbol.for("react.suspense_list"), C = /* @__PURE__ */ Symbol.for("react.memo"), L = /* @__PURE__ */ Symbol.for("react.lazy"), $ = /* @__PURE__ */ Symbol.for("react.activity"), W = /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel"), O = Symbol.iterator;
  function P(e) {
    return e === null || typeof e != "object" ? null : (e = O && e[O] || e["@@iterator"], typeof e == "function" ? e : null);
  }
  var R = /* @__PURE__ */ Symbol.for("react.client.reference");
  function D(e) {
    if (e == null) return null;
    if (typeof e == "function")
      return e.$$typeof === R ? null : e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case B:
        return "Fragment";
      case v:
        return "Profiler";
      case Y:
        return "StrictMode";
      case q:
        return "Suspense";
      case N:
        return "SuspenseList";
      case $:
        return "Activity";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case E:
          return "Portal";
        case T:
          return e.displayName || "Context";
        case b:
          return (e._context.displayName || "Context") + ".Consumer";
        case _:
          var t = e.render;
          return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
        case C:
          return t = e.displayName || null, t !== null ? t : D(e.type) || "Memo";
        case L:
          t = e._payload, e = e._init;
          try {
            return D(e(t));
          } catch {
          }
      }
    return null;
  }
  var G = Array.isArray, H = i.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, I = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, z = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, ie = [], ce = -1;
  function A(e) {
    return { current: e };
  }
  function Z(e) {
    0 > ce || (e.current = ie[ce], ie[ce] = null, ce--);
  }
  function J(e, t) {
    ce++, ie[ce] = e.current, e.current = t;
  }
  var te = A(null), F = A(null), fe = A(null), ge = A(null);
  function le(e, t) {
    switch (J(fe, t), J(F, e), J(te, null), t.nodeType) {
      case 9:
      case 11:
        e = (e = t.documentElement) && (e = e.namespaceURI) ? Km(e) : 0;
        break;
      default:
        if (e = t.tagName, t = t.namespaceURI)
          t = Km(t), e = Vm(t, e);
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
    Z(te), J(te, e);
  }
  function Se() {
    Z(te), Z(F), Z(fe);
  }
  function Ge(e) {
    e.memoizedState !== null && J(ge, e);
    var t = te.current, n = Vm(t, e.type);
    t !== n && (J(F, e), J(te, n));
  }
  function ze(e) {
    F.current === e && (Z(te), Z(F)), ge.current === e && (Z(ge), nr._currentValue = z);
  }
  var Te, it;
  function Le(e) {
    if (Te === void 0)
      try {
        throw Error();
      } catch (n) {
        var t = n.stack.trim().match(/\n( *(at )?)/);
        Te = t && t[1] || "", it = -1 < n.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < n.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + Te + e + it;
  }
  var mt = !1;
  function ve(e, t) {
    if (!e || mt) return "";
    mt = !0;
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
                } catch (se) {
                  var ae = se;
                }
                Reflect.construct(e, [], de);
              } else {
                try {
                  de.call();
                } catch (se) {
                  ae = se;
                }
                e.call(de.prototype);
              }
            } else {
              try {
                throw Error();
              } catch (se) {
                ae = se;
              }
              (de = e()) && typeof de.catch == "function" && de.catch(function() {
              });
            }
          } catch (se) {
            if (se && ae && typeof se.stack == "string")
              return [se.stack, ae.stack];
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
      var u = l.DetermineComponentFrameRoot(), y = u[0], j = u[1];
      if (y && j) {
        var K = y.split(`
`), ne = j.split(`
`);
        for (c = l = 0; l < K.length && !K[l].includes("DetermineComponentFrameRoot"); )
          l++;
        for (; c < ne.length && !ne[c].includes(
          "DetermineComponentFrameRoot"
        ); )
          c++;
        if (l === K.length || c === ne.length)
          for (l = K.length - 1, c = ne.length - 1; 1 <= l && 0 <= c && K[l] !== ne[c]; )
            c--;
        for (; 1 <= l && 0 <= c; l--, c--)
          if (K[l] !== ne[c]) {
            if (l !== 1 || c !== 1)
              do
                if (l--, c--, 0 > c || K[l] !== ne[c]) {
                  var oe = `
` + K[l].replace(" at new ", " at ");
                  return e.displayName && oe.includes("<anonymous>") && (oe = oe.replace("<anonymous>", e.displayName)), oe;
                }
              while (1 <= l && 0 <= c);
            break;
          }
      }
    } finally {
      mt = !1, Error.prepareStackTrace = n;
    }
    return (n = e ? e.displayName || e.name : "") ? Le(n) : "";
  }
  function Ue(e, t) {
    switch (e.tag) {
      case 26:
      case 27:
      case 5:
        return Le(e.type);
      case 16:
        return Le("Lazy");
      case 13:
        return e.child !== t && t !== null ? Le("Suspense Fallback") : Le("Suspense");
      case 19:
        return Le("SuspenseList");
      case 0:
      case 15:
        return ve(e.type, !1);
      case 11:
        return ve(e.type.render, !1);
      case 1:
        return ve(e.type, !0);
      case 31:
        return Le("Activity");
      default:
        return "";
    }
  }
  function je(e) {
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
  var Ce = Object.prototype.hasOwnProperty, ht = a.unstable_scheduleCallback, ct = a.unstable_cancelCallback, tn = a.unstable_shouldYield, ln = a.unstable_requestPaint, Ct = a.unstable_now, is = a.unstable_getCurrentPriorityLevel, Bt = a.unstable_ImmediatePriority, rs = a.unstable_UserBlockingPriority, Rn = a.unstable_NormalPriority, nn = a.unstable_LowPriority, Al = a.unstable_IdlePriority, qa = a.log, Mn = a.unstable_setDisableYieldValue, Nt = null, ut = null;
  function sn(e) {
    if (typeof qa == "function" && Mn(e), ut && typeof ut.setStrictMode == "function")
      try {
        ut.setStrictMode(Nt, e);
      } catch {
      }
  }
  var dt = Math.clz32 ? Math.clz32 : _e, Dt = Math.log, me = Math.LN2;
  function _e(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (Dt(e) / me | 0) | 0;
  }
  var Fe = 256, xt = 262144, tt = 4194304;
  function It(e) {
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
  function qt(e, t, n) {
    var l = e.pendingLanes;
    if (l === 0) return 0;
    var c = 0, u = e.suspendedLanes, y = e.pingedLanes;
    e = e.warmLanes;
    var j = l & 134217727;
    return j !== 0 ? (l = j & ~u, l !== 0 ? c = It(l) : (y &= j, y !== 0 ? c = It(y) : n || (n = j & ~e, n !== 0 && (c = It(n))))) : (j = l & ~u, j !== 0 ? c = It(j) : y !== 0 ? c = It(y) : n || (n = l & ~e, n !== 0 && (c = It(n)))), c === 0 ? 0 : t !== 0 && t !== c && (t & u) === 0 && (u = c & -c, n = t & -t, u >= n || u === 32 && (n & 4194048) !== 0) ? t : c;
  }
  function ta(e, t) {
    return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
  }
  function Sr(e, t) {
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
  function na() {
    var e = tt;
    return tt <<= 1, (tt & 62914560) === 0 && (tt = 4194304), e;
  }
  function Tl(e) {
    for (var t = [], n = 0; 31 > n; n++) t.push(e);
    return t;
  }
  function dn(e, t) {
    e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
  }
  function aa(e, t, n, l, c, u) {
    var y = e.pendingLanes;
    e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
    var j = e.entanglements, K = e.expirationTimes, ne = e.hiddenUpdates;
    for (n = y & ~n; 0 < n; ) {
      var oe = 31 - dt(n), de = 1 << oe;
      j[oe] = 0, K[oe] = -1;
      var ae = ne[oe];
      if (ae !== null)
        for (ne[oe] = null, oe = 0; oe < ae.length; oe++) {
          var se = ae[oe];
          se !== null && (se.lane &= -536870913);
        }
      n &= ~de;
    }
    l !== 0 && Ke(e, l, 0), u !== 0 && c === 0 && e.tag !== 0 && (e.suspendedLanes |= u & ~(y & ~t));
  }
  function Ke(e, t, n) {
    e.pendingLanes |= t, e.suspendedLanes &= ~t;
    var l = 31 - dt(t);
    e.entangledLanes |= t, e.entanglements[l] = e.entanglements[l] | 1073741824 | n & 261930;
  }
  function Et(e, t) {
    var n = e.entangledLanes |= t;
    for (e = e.entanglements; n; ) {
      var l = 31 - dt(n), c = 1 << l;
      c & t | e[l] & t && (e[l] |= t), n &= ~c;
    }
  }
  function wr(e, t) {
    var n = t & -t;
    return n = (n & 42) !== 0 ? 1 : os(n), (n & (e.suspendedLanes | t)) !== 0 ? 0 : n;
  }
  function os(e) {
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
  function On(e) {
    return e &= -e, 2 < e ? 8 < e ? (e & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function jr() {
    var e = I.p;
    return e !== 0 ? e : (e = window.event, e === void 0 ? 32 : ph(e.type));
  }
  function oi(e, t) {
    var n = I.p;
    try {
      return I.p = e, t();
    } finally {
      I.p = n;
    }
  }
  var bn = Math.random().toString(36).slice(2), kt = "__reactFiber$" + bn, Xt = "__reactProps$" + bn, Ha = "__reactContainer$" + bn, ci = "__reactEvents$" + bn, Nr = "__reactListeners$" + bn, la = "__reactHandles$" + bn, ui = "__reactResources$" + bn, _l = "__reactMarker$" + bn;
  function sa(e) {
    delete e[kt], delete e[Xt], delete e[ci], delete e[Nr], delete e[la];
  }
  function Zn(e) {
    var t = e[kt];
    if (t) return t;
    for (var n = e.parentNode; n; ) {
      if (t = n[Ha] || n[kt]) {
        if (n = t.alternate, t.child !== null || n !== null && n.child !== null)
          for (e = Fm(e); e !== null; ) {
            if (n = e[kt]) return n;
            e = Fm(e);
          }
        return t;
      }
      e = n, n = e.parentNode;
    }
    return null;
  }
  function ya(e) {
    if (e = e[kt] || e[Ha]) {
      var t = e.tag;
      if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3)
        return e;
    }
    return null;
  }
  function Ga(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
    throw Error(o(33));
  }
  function ba(e) {
    var t = e[ui];
    return t || (t = e[ui] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
  }
  function At(e) {
    e[_l] = !0;
  }
  var di = /* @__PURE__ */ new Set(), Cl = {};
  function ia(e, t) {
    Ln(e, t), Ln(e + "Capture", t);
  }
  function Ln(e, t) {
    for (Cl[e] = t, e = 0; e < t.length; e++)
      di.add(t[e]);
  }
  var Dl = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), cs = {}, fi = {};
  function gt(e) {
    return Ce.call(fi, e) ? !0 : Ce.call(cs, e) ? !1 : Dl.test(e) ? fi[e] = !0 : (cs[e] = !0, !1);
  }
  function Qn(e, t, n) {
    if (gt(t))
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
  function Rl(e, t, n) {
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
  function zn(e, t, n, l) {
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
  function rn(e) {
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
  function Ka(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function us(e, t, n) {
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
        set: function(y) {
          n = "" + y, u.call(this, y);
        }
      }), Object.defineProperty(e, t, {
        enumerable: l.enumerable
      }), {
        getValue: function() {
          return n;
        },
        setValue: function(y) {
          n = "" + y;
        },
        stopTracking: function() {
          e._valueTracker = null, delete e[t];
        }
      };
    }
  }
  function ds(e) {
    if (!e._valueTracker) {
      var t = Ka(e) ? "checked" : "value";
      e._valueTracker = us(
        e,
        t,
        "" + e[t]
      );
    }
  }
  function pi(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var n = t.getValue(), l = "";
    return e && (l = Ka(e) ? e.checked ? "true" : "false" : e.value), e = l, e !== n ? (t.setValue(e), !0) : !1;
  }
  function Un(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  var mi = /[\n"\\]/g;
  function bt(e) {
    return e.replace(
      mi,
      function(t) {
        return "\\" + t.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function ra(e, t, n, l, c, u, y, j) {
    e.name = "", y != null && typeof y != "function" && typeof y != "symbol" && typeof y != "boolean" ? e.type = y : e.removeAttribute("type"), t != null ? y === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + rn(t)) : e.value !== "" + rn(t) && (e.value = "" + rn(t)) : y !== "submit" && y !== "reset" || e.removeAttribute("value"), t != null ? Zt(e, y, rn(t)) : n != null ? Zt(e, y, rn(n)) : l != null && e.removeAttribute("value"), c == null && u != null && (e.defaultChecked = !!u), c != null && (e.checked = c && typeof c != "function" && typeof c != "symbol"), j != null && typeof j != "function" && typeof j != "symbol" && typeof j != "boolean" ? e.name = "" + rn(j) : e.removeAttribute("name");
  }
  function Va(e, t, n, l, c, u, y, j) {
    if (u != null && typeof u != "function" && typeof u != "symbol" && typeof u != "boolean" && (e.type = u), t != null || n != null) {
      if (!(u !== "submit" && u !== "reset" || t != null)) {
        ds(e);
        return;
      }
      n = n != null ? "" + rn(n) : "", t = t != null ? "" + rn(t) : n, j || t === e.value || (e.value = t), e.defaultValue = t;
    }
    l = l ?? c, l = typeof l != "function" && typeof l != "symbol" && !!l, e.checked = j ? e.checked : !!l, e.defaultChecked = !!l, y != null && typeof y != "function" && typeof y != "symbol" && typeof y != "boolean" && (e.name = y), ds(e);
  }
  function Zt(e, t, n) {
    t === "number" && Un(e.ownerDocument) === e || e.defaultValue === "" + n || (e.defaultValue = "" + n);
  }
  function vn(e, t, n, l) {
    if (e = e.options, t) {
      t = {};
      for (var c = 0; c < n.length; c++)
        t["$" + n[c]] = !0;
      for (n = 0; n < e.length; n++)
        c = t.hasOwnProperty("$" + e[n].value), e[n].selected !== c && (e[n].selected = c), c && l && (e[n].defaultSelected = !0);
    } else {
      for (n = "" + rn(n), t = null, c = 0; c < e.length; c++) {
        if (e[c].value === n) {
          e[c].selected = !0, l && (e[c].defaultSelected = !0);
          return;
        }
        t !== null || e[c].disabled || (t = e[c]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function hi(e, t, n) {
    if (t != null && (t = "" + rn(t), t !== e.value && (e.value = t), n == null)) {
      e.defaultValue !== t && (e.defaultValue = t);
      return;
    }
    e.defaultValue = n != null ? "" + rn(n) : "";
  }
  function pe(e, t, n, l) {
    if (t == null) {
      if (l != null) {
        if (n != null) throw Error(o(92));
        if (G(l)) {
          if (1 < l.length) throw Error(o(93));
          l = l[0];
        }
        n = l;
      }
      n == null && (n = ""), t = n;
    }
    n = rn(t), e.defaultValue = n, l = e.textContent, l === n && l !== "" && l !== null && (e.value = l), ds(e);
  }
  function xn(e, t) {
    if (t) {
      var n = e.firstChild;
      if (n && n === e.lastChild && n.nodeType === 3) {
        n.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var fs = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function oa(e, t, n) {
    var l = t.indexOf("--") === 0;
    n == null || typeof n == "boolean" || n === "" ? l ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : l ? e.setProperty(t, n) : typeof n != "number" || n === 0 || fs.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
  }
  function Ml(e, t, n) {
    if (t != null && typeof t != "object")
      throw Error(o(62));
    if (e = e.style, n != null) {
      for (var l in n)
        !n.hasOwnProperty(l) || t != null && t.hasOwnProperty(l) || (l.indexOf("--") === 0 ? e.setProperty(l, "") : l === "float" ? e.cssFloat = "" : e[l] = "");
      for (var c in t)
        l = t[c], t.hasOwnProperty(c) && n[c] !== l && oa(e, c, l);
    } else
      for (var u in t)
        t.hasOwnProperty(u) && oa(e, u, t[u]);
  }
  function ca(e) {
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
  var Jo = /* @__PURE__ */ new Map([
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
  ]), Wo = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function ps(e) {
    return Wo.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
  }
  function kn() {
  }
  var Ht = null;
  function ms(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var ua = null, da = null;
  function gi(e) {
    var t = ya(e);
    if (t && (e = t.stateNode)) {
      var n = e[Xt] || null;
      e: switch (e = t.stateNode, t.type) {
        case "input":
          if (ra(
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
              'input[name="' + bt(
                "" + t
              ) + '"][type="radio"]'
            ), t = 0; t < n.length; t++) {
              var l = n[t];
              if (l !== e && l.form === e.form) {
                var c = l[Xt] || null;
                if (!c) throw Error(o(90));
                ra(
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
              l = n[t], l.form === e.form && pi(l);
          }
          break e;
        case "textarea":
          hi(e, n.value, n.defaultValue);
          break e;
        case "select":
          t = n.value, t != null && vn(e, !!n.multiple, t, !1);
      }
    }
  }
  var hs = !1;
  function yi(e, t, n) {
    if (hs) return e(t, n);
    hs = !0;
    try {
      var l = e(t);
      return l;
    } finally {
      if (hs = !1, (ua !== null || da !== null) && (uo(), ua && (t = ua, e = da, da = ua = null, gi(t), e)))
        for (t = 0; t < e.length; t++) gi(e[t]);
    }
  }
  function Bn(e, t) {
    var n = e.stateNode;
    if (n === null) return null;
    var l = n[Xt] || null;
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
  var In = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), Sn = !1;
  if (In)
    try {
      var on = {};
      Object.defineProperty(on, "passive", {
        get: function() {
          Sn = !0;
        }
      }), window.addEventListener("test", on, on), window.removeEventListener("test", on, on);
    } catch {
      Sn = !1;
    }
  var wn = null, gs = null, Ol = null;
  function Ya() {
    if (Ol) return Ol;
    var e, t = gs, n = t.length, l, c = "value" in wn ? wn.value : wn.textContent, u = c.length;
    for (e = 0; e < n && t[e] === c[e]; e++) ;
    var y = n - e;
    for (l = 1; l <= y && t[n - l] === c[u - l]; l++) ;
    return Ol = c.slice(e, 1 < l ? 1 - l : void 0);
  }
  function ys(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function $a() {
    return !0;
  }
  function bi() {
    return !1;
  }
  function Qt(e) {
    function t(n, l, c, u, y) {
      this._reactName = n, this._targetInst = c, this.type = l, this.nativeEvent = u, this.target = y, this.currentTarget = null;
      for (var j in e)
        e.hasOwnProperty(j) && (n = e[j], this[j] = n ? n(u) : u[j]);
      return this.isDefaultPrevented = (u.defaultPrevented != null ? u.defaultPrevented : u.returnValue === !1) ? $a : bi, this.isPropagationStopped = bi, this;
    }
    return S(t.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var n = this.nativeEvent;
        n && (n.preventDefault ? n.preventDefault() : typeof n.returnValue != "unknown" && (n.returnValue = !1), this.isDefaultPrevented = $a);
      },
      stopPropagation: function() {
        var n = this.nativeEvent;
        n && (n.stopPropagation ? n.stopPropagation() : typeof n.cancelBubble != "unknown" && (n.cancelBubble = !0), this.isPropagationStopped = $a);
      },
      persist: function() {
      },
      isPersistent: $a
    }), t;
  }
  var fa = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(e) {
      return e.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, bs = Qt(fa), Pa = S({}, fa, { view: 0, detail: 0 }), vi = Qt(Pa), Gt, Ll, va, zl = S({}, Pa, {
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
    getModifierState: we,
    button: 0,
    buttons: 0,
    relatedTarget: function(e) {
      return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
    },
    movementX: function(e) {
      return "movementX" in e ? e.movementX : (e !== va && (va && e.type === "mousemove" ? (Gt = e.screenX - va.screenX, Ll = e.screenY - va.screenY) : Ll = Gt = 0, va = e), Gt);
    },
    movementY: function(e) {
      return "movementY" in e ? e.movementY : Ll;
    }
  }), xi = Qt(zl), Er = S({}, zl, { dataTransfer: 0 }), ki = Qt(Er), ec = S({}, Pa, { relatedTarget: 0 }), jn = Qt(ec), Ar = S({}, fa, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), vs = Qt(Ar), fn = S({}, fa, {
    clipboardData: function(e) {
      return "clipboardData" in e ? e.clipboardData : window.clipboardData;
    }
  }), Tr = Qt(fn), tc = S({}, fa, { data: 0 }), Si = Qt(tc), U = {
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
  }, X = {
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
  }, re = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function ye(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = re[e]) ? !!t[e] : !1;
  }
  function we() {
    return ye;
  }
  var $t = S({}, Pa, {
    key: function(e) {
      if (e.key) {
        var t = U[e.key] || e.key;
        if (t !== "Unidentified") return t;
      }
      return e.type === "keypress" ? (e = ys(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? X[e.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: we,
    charCode: function(e) {
      return e.type === "keypress" ? ys(e) : 0;
    },
    keyCode: function(e) {
      return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    },
    which: function(e) {
      return e.type === "keypress" ? ys(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    }
  }), Ye = Qt($t), Qe = S({}, zl, {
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
  }), $e = Qt(Qe), vt = S({}, Pa, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: we
  }), Ul = Qt(vt), xs = S({}, fa, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), St = Qt(xs), Cy = S({}, zl, {
    deltaX: function(e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function(e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), Dy = Qt(Cy), Ry = S({}, fa, {
    newState: 0,
    oldState: 0
  }), My = Qt(Ry), Oy = [9, 13, 27, 32], nc = In && "CompositionEvent" in window, wi = null;
  In && "documentMode" in document && (wi = document.documentMode);
  var Ly = In && "TextEvent" in window && !wi, Xd = In && (!nc || wi && 8 < wi && 11 >= wi), Zd = " ", Qd = !1;
  function Fd(e, t) {
    switch (e) {
      case "keyup":
        return Oy.indexOf(t.keyCode) !== -1;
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
  function Jd(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var ks = !1;
  function zy(e, t) {
    switch (e) {
      case "compositionend":
        return Jd(t);
      case "keypress":
        return t.which !== 32 ? null : (Qd = !0, Zd);
      case "textInput":
        return e = t.data, e === Zd && Qd ? null : e;
      default:
        return null;
    }
  }
  function Uy(e, t) {
    if (ks)
      return e === "compositionend" || !nc && Fd(e, t) ? (e = Ya(), Ol = gs = wn = null, ks = !1, e) : null;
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
        return Xd && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var By = {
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
  function Wd(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!By[e.type] : t === "textarea";
  }
  function ef(e, t, n, l) {
    ua ? da ? da.push(l) : da = [l] : ua = l, t = bo(t, "onChange"), 0 < t.length && (n = new bs(
      "onChange",
      "change",
      null,
      n,
      l
    ), e.push({ event: n, listeners: t }));
  }
  var ji = null, Ni = null;
  function Iy(e) {
    Um(e, 0);
  }
  function _r(e) {
    var t = Ga(e);
    if (pi(t)) return e;
  }
  function tf(e, t) {
    if (e === "change") return t;
  }
  var nf = !1;
  if (In) {
    var ac;
    if (In) {
      var lc = "oninput" in document;
      if (!lc) {
        var af = document.createElement("div");
        af.setAttribute("oninput", "return;"), lc = typeof af.oninput == "function";
      }
      ac = lc;
    } else ac = !1;
    nf = ac && (!document.documentMode || 9 < document.documentMode);
  }
  function lf() {
    ji && (ji.detachEvent("onpropertychange", sf), Ni = ji = null);
  }
  function sf(e) {
    if (e.propertyName === "value" && _r(Ni)) {
      var t = [];
      ef(
        t,
        Ni,
        e,
        ms(e)
      ), yi(Iy, t);
    }
  }
  function qy(e, t, n) {
    e === "focusin" ? (lf(), ji = t, Ni = n, ji.attachEvent("onpropertychange", sf)) : e === "focusout" && lf();
  }
  function Hy(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return _r(Ni);
  }
  function Gy(e, t) {
    if (e === "click") return _r(t);
  }
  function Ky(e, t) {
    if (e === "input" || e === "change")
      return _r(t);
  }
  function Vy(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var Nn = typeof Object.is == "function" ? Object.is : Vy;
  function Ei(e, t) {
    if (Nn(e, t)) return !0;
    if (typeof e != "object" || e === null || typeof t != "object" || t === null)
      return !1;
    var n = Object.keys(e), l = Object.keys(t);
    if (n.length !== l.length) return !1;
    for (l = 0; l < n.length; l++) {
      var c = n[l];
      if (!Ce.call(t, c) || !Nn(e[c], t[c]))
        return !1;
    }
    return !0;
  }
  function rf(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function of(e, t) {
    var n = rf(e);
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
      n = rf(n);
    }
  }
  function cf(e, t) {
    return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? cf(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
  }
  function uf(e) {
    e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
    for (var t = Un(e.document); t instanceof e.HTMLIFrameElement; ) {
      try {
        var n = typeof t.contentWindow.location.href == "string";
      } catch {
        n = !1;
      }
      if (n) e = t.contentWindow;
      else break;
      t = Un(e.document);
    }
    return t;
  }
  function sc(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
  }
  var Yy = In && "documentMode" in document && 11 >= document.documentMode, Ss = null, ic = null, Ai = null, rc = !1;
  function df(e, t, n) {
    var l = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    rc || Ss == null || Ss !== Un(l) || (l = Ss, "selectionStart" in l && sc(l) ? l = { start: l.selectionStart, end: l.selectionEnd } : (l = (l.ownerDocument && l.ownerDocument.defaultView || window).getSelection(), l = {
      anchorNode: l.anchorNode,
      anchorOffset: l.anchorOffset,
      focusNode: l.focusNode,
      focusOffset: l.focusOffset
    }), Ai && Ei(Ai, l) || (Ai = l, l = bo(ic, "onSelect"), 0 < l.length && (t = new bs(
      "onSelect",
      "select",
      null,
      t,
      n
    ), e.push({ event: t, listeners: l }), t.target = Ss)));
  }
  function Bl(e, t) {
    var n = {};
    return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
  }
  var ws = {
    animationend: Bl("Animation", "AnimationEnd"),
    animationiteration: Bl("Animation", "AnimationIteration"),
    animationstart: Bl("Animation", "AnimationStart"),
    transitionrun: Bl("Transition", "TransitionRun"),
    transitionstart: Bl("Transition", "TransitionStart"),
    transitioncancel: Bl("Transition", "TransitionCancel"),
    transitionend: Bl("Transition", "TransitionEnd")
  }, oc = {}, ff = {};
  In && (ff = document.createElement("div").style, "AnimationEvent" in window || (delete ws.animationend.animation, delete ws.animationiteration.animation, delete ws.animationstart.animation), "TransitionEvent" in window || delete ws.transitionend.transition);
  function Il(e) {
    if (oc[e]) return oc[e];
    if (!ws[e]) return e;
    var t = ws[e], n;
    for (n in t)
      if (t.hasOwnProperty(n) && n in ff)
        return oc[e] = t[n];
    return e;
  }
  var pf = Il("animationend"), mf = Il("animationiteration"), hf = Il("animationstart"), $y = Il("transitionrun"), Py = Il("transitionstart"), Xy = Il("transitioncancel"), gf = Il("transitionend"), yf = /* @__PURE__ */ new Map(), cc = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  cc.push("scrollEnd");
  function Fn(e, t) {
    yf.set(e, t), ia(t, [e]);
  }
  var Cr = typeof reportError == "function" ? reportError : function(e) {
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
  }, qn = [], js = 0, uc = 0;
  function Dr() {
    for (var e = js, t = uc = js = 0; t < e; ) {
      var n = qn[t];
      qn[t++] = null;
      var l = qn[t];
      qn[t++] = null;
      var c = qn[t];
      qn[t++] = null;
      var u = qn[t];
      if (qn[t++] = null, l !== null && c !== null) {
        var y = l.pending;
        y === null ? c.next = c : (c.next = y.next, y.next = c), l.pending = c;
      }
      u !== 0 && bf(n, c, u);
    }
  }
  function Rr(e, t, n, l) {
    qn[js++] = e, qn[js++] = t, qn[js++] = n, qn[js++] = l, uc |= l, e.lanes |= l, e = e.alternate, e !== null && (e.lanes |= l);
  }
  function dc(e, t, n, l) {
    return Rr(e, t, n, l), Mr(e);
  }
  function ql(e, t) {
    return Rr(e, null, null, t), Mr(e);
  }
  function bf(e, t, n) {
    e.lanes |= n;
    var l = e.alternate;
    l !== null && (l.lanes |= n);
    for (var c = !1, u = e.return; u !== null; )
      u.childLanes |= n, l = u.alternate, l !== null && (l.childLanes |= n), u.tag === 22 && (e = u.stateNode, e === null || e._visibility & 1 || (c = !0)), e = u, u = u.return;
    return e.tag === 3 ? (u = e.stateNode, c && t !== null && (c = 31 - dt(n), e = u.hiddenUpdates, l = e[c], l === null ? e[c] = [t] : l.push(t), t.lane = n | 536870912), u) : null;
  }
  function Mr(e) {
    if (50 < Zi)
      throw Zi = 0, xu = null, Error(o(185));
    for (var t = e.return; t !== null; )
      e = t, t = e.return;
    return e.tag === 3 ? e.stateNode : null;
  }
  var Ns = {};
  function Zy(e, t, n, l) {
    this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = l, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function En(e, t, n, l) {
    return new Zy(e, t, n, l);
  }
  function fc(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function xa(e, t) {
    var n = e.alternate;
    return n === null ? (n = En(
      e.tag,
      t,
      e.key,
      e.mode
    ), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 65011712, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
  }
  function vf(e, t) {
    e.flags &= 65011714;
    var n = e.alternate;
    return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
      lanes: t.lanes,
      firstContext: t.firstContext
    }), e;
  }
  function Or(e, t, n, l, c, u) {
    var y = 0;
    if (l = e, typeof e == "function") fc(e) && (y = 1);
    else if (typeof e == "string")
      y = ev(
        e,
        n,
        te.current
      ) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
    else
      e: switch (e) {
        case $:
          return e = En(31, n, t, c), e.elementType = $, e.lanes = u, e;
        case B:
          return Hl(n.children, c, u, t);
        case Y:
          y = 8, c |= 24;
          break;
        case v:
          return e = En(12, n, t, c | 2), e.elementType = v, e.lanes = u, e;
        case q:
          return e = En(13, n, t, c), e.elementType = q, e.lanes = u, e;
        case N:
          return e = En(19, n, t, c), e.elementType = N, e.lanes = u, e;
        default:
          if (typeof e == "object" && e !== null)
            switch (e.$$typeof) {
              case T:
                y = 10;
                break e;
              case b:
                y = 9;
                break e;
              case _:
                y = 11;
                break e;
              case C:
                y = 14;
                break e;
              case L:
                y = 16, l = null;
                break e;
            }
          y = 29, n = Error(
            o(130, e === null ? "null" : typeof e, "")
          ), l = null;
      }
    return t = En(y, n, t, c), t.elementType = e, t.type = l, t.lanes = u, t;
  }
  function Hl(e, t, n, l) {
    return e = En(7, e, l, t), e.lanes = n, e;
  }
  function pc(e, t, n) {
    return e = En(6, e, null, t), e.lanes = n, e;
  }
  function xf(e) {
    var t = En(18, null, null, 0);
    return t.stateNode = e, t;
  }
  function mc(e, t, n) {
    return t = En(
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
  var kf = /* @__PURE__ */ new WeakMap();
  function Hn(e, t) {
    if (typeof e == "object" && e !== null) {
      var n = kf.get(e);
      return n !== void 0 ? n : (t = {
        value: e,
        source: t,
        stack: je(t)
      }, kf.set(e, t), t);
    }
    return {
      value: e,
      source: t,
      stack: je(t)
    };
  }
  var Es = [], As = 0, Lr = null, Ti = 0, Gn = [], Kn = 0, Xa = null, pa = 1, ma = "";
  function ka(e, t) {
    Es[As++] = Ti, Es[As++] = Lr, Lr = e, Ti = t;
  }
  function Sf(e, t, n) {
    Gn[Kn++] = pa, Gn[Kn++] = ma, Gn[Kn++] = Xa, Xa = e;
    var l = pa;
    e = ma;
    var c = 32 - dt(l) - 1;
    l &= ~(1 << c), n += 1;
    var u = 32 - dt(t) + c;
    if (30 < u) {
      var y = c - c % 5;
      u = (l & (1 << y) - 1).toString(32), l >>= y, c -= y, pa = 1 << 32 - dt(t) + c | n << c | l, ma = u + e;
    } else
      pa = 1 << u | n << c | l, ma = e;
  }
  function hc(e) {
    e.return !== null && (ka(e, 1), Sf(e, 1, 0));
  }
  function gc(e) {
    for (; e === Lr; )
      Lr = Es[--As], Es[As] = null, Ti = Es[--As], Es[As] = null;
    for (; e === Xa; )
      Xa = Gn[--Kn], Gn[Kn] = null, ma = Gn[--Kn], Gn[Kn] = null, pa = Gn[--Kn], Gn[Kn] = null;
  }
  function wf(e, t) {
    Gn[Kn++] = pa, Gn[Kn++] = ma, Gn[Kn++] = Xa, pa = t.id, ma = t.overflow, Xa = e;
  }
  var Ft = null, ft = null, Ve = !1, Za = null, Vn = !1, yc = Error(o(519));
  function Qa(e) {
    var t = Error(
      o(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw _i(Hn(t, e)), yc;
  }
  function jf(e) {
    var t = e.stateNode, n = e.type, l = e.memoizedProps;
    switch (t[kt] = e, t[Xt] = l, n) {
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
        for (n = 0; n < Fi.length; n++)
          Ie(Fi[n], t);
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
        Ie("invalid", t), Va(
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
        Ie("invalid", t), pe(t, l.value, l.defaultValue, l.children);
    }
    n = l.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || l.suppressHydrationWarning === !0 || Hm(t.textContent, n) ? (l.popover != null && (Ie("beforetoggle", t), Ie("toggle", t)), l.onScroll != null && Ie("scroll", t), l.onScrollEnd != null && Ie("scrollend", t), l.onClick != null && (t.onclick = kn), t = !0) : t = !1, t || Qa(e, !0);
  }
  function Nf(e) {
    for (Ft = e.return; Ft; )
      switch (Ft.tag) {
        case 5:
        case 31:
        case 13:
          Vn = !1;
          return;
        case 27:
        case 3:
          Vn = !0;
          return;
        default:
          Ft = Ft.return;
      }
  }
  function Ts(e) {
    if (e !== Ft) return !1;
    if (!Ve) return Nf(e), Ve = !0, !1;
    var t = e.tag, n;
    if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = !(n !== "form" && n !== "button") || Lu(e.type, e.memoizedProps)), n = !n), n && ft && Qa(e), Nf(e), t === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(317));
      ft = Qm(e);
    } else if (t === 31) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(317));
      ft = Qm(e);
    } else
      t === 27 ? (t = ft, ul(e.type) ? (e = qu, qu = null, ft = e) : ft = t) : ft = Ft ? $n(e.stateNode.nextSibling) : null;
    return !0;
  }
  function Gl() {
    ft = Ft = null, Ve = !1;
  }
  function bc() {
    var e = Za;
    return e !== null && (gn === null ? gn = e : gn.push.apply(
      gn,
      e
    ), Za = null), e;
  }
  function _i(e) {
    Za === null ? Za = [e] : Za.push(e);
  }
  var vc = A(null), Kl = null, Sa = null;
  function Fa(e, t, n) {
    J(vc, t._currentValue), t._currentValue = n;
  }
  function wa(e) {
    e._currentValue = vc.current, Z(vc);
  }
  function xc(e, t, n) {
    for (; e !== null; ) {
      var l = e.alternate;
      if ((e.childLanes & t) !== t ? (e.childLanes |= t, l !== null && (l.childLanes |= t)) : l !== null && (l.childLanes & t) !== t && (l.childLanes |= t), e === n) break;
      e = e.return;
    }
  }
  function kc(e, t, n, l) {
    var c = e.child;
    for (c !== null && (c.return = e); c !== null; ) {
      var u = c.dependencies;
      if (u !== null) {
        var y = c.child;
        u = u.firstContext;
        e: for (; u !== null; ) {
          var j = u;
          u = c;
          for (var K = 0; K < t.length; K++)
            if (j.context === t[K]) {
              u.lanes |= n, j = u.alternate, j !== null && (j.lanes |= n), xc(
                u.return,
                n,
                e
              ), l || (y = null);
              break e;
            }
          u = j.next;
        }
      } else if (c.tag === 18) {
        if (y = c.return, y === null) throw Error(o(341));
        y.lanes |= n, u = y.alternate, u !== null && (u.lanes |= n), xc(y, n, e), y = null;
      } else y = c.child;
      if (y !== null) y.return = c;
      else
        for (y = c; y !== null; ) {
          if (y === e) {
            y = null;
            break;
          }
          if (c = y.sibling, c !== null) {
            c.return = y.return, y = c;
            break;
          }
          y = y.return;
        }
      c = y;
    }
  }
  function _s(e, t, n, l) {
    e = null;
    for (var c = t, u = !1; c !== null; ) {
      if (!u) {
        if ((c.flags & 524288) !== 0) u = !0;
        else if ((c.flags & 262144) !== 0) break;
      }
      if (c.tag === 10) {
        var y = c.alternate;
        if (y === null) throw Error(o(387));
        if (y = y.memoizedProps, y !== null) {
          var j = c.type;
          Nn(c.pendingProps.value, y.value) || (e !== null ? e.push(j) : e = [j]);
        }
      } else if (c === ge.current) {
        if (y = c.alternate, y === null) throw Error(o(387));
        y.memoizedState.memoizedState !== c.memoizedState.memoizedState && (e !== null ? e.push(nr) : e = [nr]);
      }
      c = c.return;
    }
    e !== null && kc(
      t,
      e,
      n,
      l
    ), t.flags |= 262144;
  }
  function zr(e) {
    for (e = e.firstContext; e !== null; ) {
      if (!Nn(
        e.context._currentValue,
        e.memoizedValue
      ))
        return !0;
      e = e.next;
    }
    return !1;
  }
  function Vl(e) {
    Kl = e, Sa = null, e = e.dependencies, e !== null && (e.firstContext = null);
  }
  function Jt(e) {
    return Ef(Kl, e);
  }
  function Ur(e, t) {
    return Kl === null && Vl(e), Ef(e, t);
  }
  function Ef(e, t) {
    var n = t._currentValue;
    if (t = { context: t, memoizedValue: n, next: null }, Sa === null) {
      if (e === null) throw Error(o(308));
      Sa = t, e.dependencies = { lanes: 0, firstContext: t }, e.flags |= 524288;
    } else Sa = Sa.next = t;
    return n;
  }
  var Qy = typeof AbortController < "u" ? AbortController : function() {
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
  }, Fy = a.unstable_scheduleCallback, Jy = a.unstable_NormalPriority, Rt = {
    $$typeof: T,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function Sc() {
    return {
      controller: new Qy(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function Ci(e) {
    e.refCount--, e.refCount === 0 && Fy(Jy, function() {
      e.controller.abort();
    });
  }
  var Di = null, wc = 0, Cs = 0, Ds = null;
  function Wy(e, t) {
    if (Di === null) {
      var n = Di = [];
      wc = 0, Cs = Eu(), Ds = {
        status: "pending",
        value: void 0,
        then: function(l) {
          n.push(l);
        }
      };
    }
    return wc++, t.then(Af, Af), t;
  }
  function Af() {
    if (--wc === 0 && Di !== null) {
      Ds !== null && (Ds.status = "fulfilled");
      var e = Di;
      Di = null, Cs = 0, Ds = null;
      for (var t = 0; t < e.length; t++) (0, e[t])();
    }
  }
  function eb(e, t) {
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
  var Tf = H.S;
  H.S = function(e, t) {
    dm = Ct(), typeof t == "object" && t !== null && typeof t.then == "function" && Wy(e, t), Tf !== null && Tf(e, t);
  };
  var Yl = A(null);
  function jc() {
    var e = Yl.current;
    return e !== null ? e : rt.pooledCache;
  }
  function Br(e, t) {
    t === null ? J(Yl, Yl.current) : J(Yl, t.pool);
  }
  function _f() {
    var e = jc();
    return e === null ? null : { parent: Rt._currentValue, pool: e };
  }
  var Rs = Error(o(460)), Nc = Error(o(474)), Ir = Error(o(542)), qr = { then: function() {
  } };
  function Cf(e) {
    return e = e.status, e === "fulfilled" || e === "rejected";
  }
  function Df(e, t, n) {
    switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(kn, kn), t = n), t.status) {
      case "fulfilled":
        return t.value;
      case "rejected":
        throw e = t.reason, Mf(e), e;
      default:
        if (typeof t.status == "string") t.then(kn, kn);
        else {
          if (e = rt, e !== null && 100 < e.shellSuspendCounter)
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
            throw e = t.reason, Mf(e), e;
        }
        throw Pl = t, Rs;
    }
  }
  function $l(e) {
    try {
      var t = e._init;
      return t(e._payload);
    } catch (n) {
      throw n !== null && typeof n == "object" && typeof n.then == "function" ? (Pl = n, Rs) : n;
    }
  }
  var Pl = null;
  function Rf() {
    if (Pl === null) throw Error(o(459));
    var e = Pl;
    return Pl = null, e;
  }
  function Mf(e) {
    if (e === Rs || e === Ir)
      throw Error(o(483));
  }
  var Ms = null, Ri = 0;
  function Hr(e) {
    var t = Ri;
    return Ri += 1, Ms === null && (Ms = []), Df(Ms, e, t);
  }
  function Mi(e, t) {
    t = t.props.ref, e.ref = t !== void 0 ? t : null;
  }
  function Gr(e, t) {
    throw t.$$typeof === x ? Error(o(525)) : (e = Object.prototype.toString.call(t), Error(
      o(
        31,
        e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e
      )
    ));
  }
  function Of(e) {
    function t(Q, V) {
      if (e) {
        var ee = Q.deletions;
        ee === null ? (Q.deletions = [V], Q.flags |= 16) : ee.push(V);
      }
    }
    function n(Q, V) {
      if (!e) return null;
      for (; V !== null; )
        t(Q, V), V = V.sibling;
      return null;
    }
    function l(Q) {
      for (var V = /* @__PURE__ */ new Map(); Q !== null; )
        Q.key !== null ? V.set(Q.key, Q) : V.set(Q.index, Q), Q = Q.sibling;
      return V;
    }
    function c(Q, V) {
      return Q = xa(Q, V), Q.index = 0, Q.sibling = null, Q;
    }
    function u(Q, V, ee) {
      return Q.index = ee, e ? (ee = Q.alternate, ee !== null ? (ee = ee.index, ee < V ? (Q.flags |= 67108866, V) : ee) : (Q.flags |= 67108866, V)) : (Q.flags |= 1048576, V);
    }
    function y(Q) {
      return e && Q.alternate === null && (Q.flags |= 67108866), Q;
    }
    function j(Q, V, ee, ue) {
      return V === null || V.tag !== 6 ? (V = pc(ee, Q.mode, ue), V.return = Q, V) : (V = c(V, ee), V.return = Q, V);
    }
    function K(Q, V, ee, ue) {
      var Ee = ee.type;
      return Ee === B ? oe(
        Q,
        V,
        ee.props.children,
        ue,
        ee.key
      ) : V !== null && (V.elementType === Ee || typeof Ee == "object" && Ee !== null && Ee.$$typeof === L && $l(Ee) === V.type) ? (V = c(V, ee.props), Mi(V, ee), V.return = Q, V) : (V = Or(
        ee.type,
        ee.key,
        ee.props,
        null,
        Q.mode,
        ue
      ), Mi(V, ee), V.return = Q, V);
    }
    function ne(Q, V, ee, ue) {
      return V === null || V.tag !== 4 || V.stateNode.containerInfo !== ee.containerInfo || V.stateNode.implementation !== ee.implementation ? (V = mc(ee, Q.mode, ue), V.return = Q, V) : (V = c(V, ee.children || []), V.return = Q, V);
    }
    function oe(Q, V, ee, ue, Ee) {
      return V === null || V.tag !== 7 ? (V = Hl(
        ee,
        Q.mode,
        ue,
        Ee
      ), V.return = Q, V) : (V = c(V, ee), V.return = Q, V);
    }
    function de(Q, V, ee) {
      if (typeof V == "string" && V !== "" || typeof V == "number" || typeof V == "bigint")
        return V = pc(
          "" + V,
          Q.mode,
          ee
        ), V.return = Q, V;
      if (typeof V == "object" && V !== null) {
        switch (V.$$typeof) {
          case w:
            return ee = Or(
              V.type,
              V.key,
              V.props,
              null,
              Q.mode,
              ee
            ), Mi(ee, V), ee.return = Q, ee;
          case E:
            return V = mc(
              V,
              Q.mode,
              ee
            ), V.return = Q, V;
          case L:
            return V = $l(V), de(Q, V, ee);
        }
        if (G(V) || P(V))
          return V = Hl(
            V,
            Q.mode,
            ee,
            null
          ), V.return = Q, V;
        if (typeof V.then == "function")
          return de(Q, Hr(V), ee);
        if (V.$$typeof === T)
          return de(
            Q,
            Ur(Q, V),
            ee
          );
        Gr(Q, V);
      }
      return null;
    }
    function ae(Q, V, ee, ue) {
      var Ee = V !== null ? V.key : null;
      if (typeof ee == "string" && ee !== "" || typeof ee == "number" || typeof ee == "bigint")
        return Ee !== null ? null : j(Q, V, "" + ee, ue);
      if (typeof ee == "object" && ee !== null) {
        switch (ee.$$typeof) {
          case w:
            return ee.key === Ee ? K(Q, V, ee, ue) : null;
          case E:
            return ee.key === Ee ? ne(Q, V, ee, ue) : null;
          case L:
            return ee = $l(ee), ae(Q, V, ee, ue);
        }
        if (G(ee) || P(ee))
          return Ee !== null ? null : oe(Q, V, ee, ue, null);
        if (typeof ee.then == "function")
          return ae(
            Q,
            V,
            Hr(ee),
            ue
          );
        if (ee.$$typeof === T)
          return ae(
            Q,
            V,
            Ur(Q, ee),
            ue
          );
        Gr(Q, ee);
      }
      return null;
    }
    function se(Q, V, ee, ue, Ee) {
      if (typeof ue == "string" && ue !== "" || typeof ue == "number" || typeof ue == "bigint")
        return Q = Q.get(ee) || null, j(V, Q, "" + ue, Ee);
      if (typeof ue == "object" && ue !== null) {
        switch (ue.$$typeof) {
          case w:
            return Q = Q.get(
              ue.key === null ? ee : ue.key
            ) || null, K(V, Q, ue, Ee);
          case E:
            return Q = Q.get(
              ue.key === null ? ee : ue.key
            ) || null, ne(V, Q, ue, Ee);
          case L:
            return ue = $l(ue), se(
              Q,
              V,
              ee,
              ue,
              Ee
            );
        }
        if (G(ue) || P(ue))
          return Q = Q.get(ee) || null, oe(V, Q, ue, Ee, null);
        if (typeof ue.then == "function")
          return se(
            Q,
            V,
            ee,
            Hr(ue),
            Ee
          );
        if (ue.$$typeof === T)
          return se(
            Q,
            V,
            ee,
            Ur(V, ue),
            Ee
          );
        Gr(V, ue);
      }
      return null;
    }
    function xe(Q, V, ee, ue) {
      for (var Ee = null, Pe = null, ke = V, Oe = V = 0, He = null; ke !== null && Oe < ee.length; Oe++) {
        ke.index > Oe ? (He = ke, ke = null) : He = ke.sibling;
        var Xe = ae(
          Q,
          ke,
          ee[Oe],
          ue
        );
        if (Xe === null) {
          ke === null && (ke = He);
          break;
        }
        e && ke && Xe.alternate === null && t(Q, ke), V = u(Xe, V, Oe), Pe === null ? Ee = Xe : Pe.sibling = Xe, Pe = Xe, ke = He;
      }
      if (Oe === ee.length)
        return n(Q, ke), Ve && ka(Q, Oe), Ee;
      if (ke === null) {
        for (; Oe < ee.length; Oe++)
          ke = de(Q, ee[Oe], ue), ke !== null && (V = u(
            ke,
            V,
            Oe
          ), Pe === null ? Ee = ke : Pe.sibling = ke, Pe = ke);
        return Ve && ka(Q, Oe), Ee;
      }
      for (ke = l(ke); Oe < ee.length; Oe++)
        He = se(
          ke,
          Q,
          Oe,
          ee[Oe],
          ue
        ), He !== null && (e && He.alternate !== null && ke.delete(
          He.key === null ? Oe : He.key
        ), V = u(
          He,
          V,
          Oe
        ), Pe === null ? Ee = He : Pe.sibling = He, Pe = He);
      return e && ke.forEach(function(hl) {
        return t(Q, hl);
      }), Ve && ka(Q, Oe), Ee;
    }
    function Ae(Q, V, ee, ue) {
      if (ee == null) throw Error(o(151));
      for (var Ee = null, Pe = null, ke = V, Oe = V = 0, He = null, Xe = ee.next(); ke !== null && !Xe.done; Oe++, Xe = ee.next()) {
        ke.index > Oe ? (He = ke, ke = null) : He = ke.sibling;
        var hl = ae(Q, ke, Xe.value, ue);
        if (hl === null) {
          ke === null && (ke = He);
          break;
        }
        e && ke && hl.alternate === null && t(Q, ke), V = u(hl, V, Oe), Pe === null ? Ee = hl : Pe.sibling = hl, Pe = hl, ke = He;
      }
      if (Xe.done)
        return n(Q, ke), Ve && ka(Q, Oe), Ee;
      if (ke === null) {
        for (; !Xe.done; Oe++, Xe = ee.next())
          Xe = de(Q, Xe.value, ue), Xe !== null && (V = u(Xe, V, Oe), Pe === null ? Ee = Xe : Pe.sibling = Xe, Pe = Xe);
        return Ve && ka(Q, Oe), Ee;
      }
      for (ke = l(ke); !Xe.done; Oe++, Xe = ee.next())
        Xe = se(ke, Q, Oe, Xe.value, ue), Xe !== null && (e && Xe.alternate !== null && ke.delete(Xe.key === null ? Oe : Xe.key), V = u(Xe, V, Oe), Pe === null ? Ee = Xe : Pe.sibling = Xe, Pe = Xe);
      return e && ke.forEach(function(dv) {
        return t(Q, dv);
      }), Ve && ka(Q, Oe), Ee;
    }
    function lt(Q, V, ee, ue) {
      if (typeof ee == "object" && ee !== null && ee.type === B && ee.key === null && (ee = ee.props.children), typeof ee == "object" && ee !== null) {
        switch (ee.$$typeof) {
          case w:
            e: {
              for (var Ee = ee.key; V !== null; ) {
                if (V.key === Ee) {
                  if (Ee = ee.type, Ee === B) {
                    if (V.tag === 7) {
                      n(
                        Q,
                        V.sibling
                      ), ue = c(
                        V,
                        ee.props.children
                      ), ue.return = Q, Q = ue;
                      break e;
                    }
                  } else if (V.elementType === Ee || typeof Ee == "object" && Ee !== null && Ee.$$typeof === L && $l(Ee) === V.type) {
                    n(
                      Q,
                      V.sibling
                    ), ue = c(V, ee.props), Mi(ue, ee), ue.return = Q, Q = ue;
                    break e;
                  }
                  n(Q, V);
                  break;
                } else t(Q, V);
                V = V.sibling;
              }
              ee.type === B ? (ue = Hl(
                ee.props.children,
                Q.mode,
                ue,
                ee.key
              ), ue.return = Q, Q = ue) : (ue = Or(
                ee.type,
                ee.key,
                ee.props,
                null,
                Q.mode,
                ue
              ), Mi(ue, ee), ue.return = Q, Q = ue);
            }
            return y(Q);
          case E:
            e: {
              for (Ee = ee.key; V !== null; ) {
                if (V.key === Ee)
                  if (V.tag === 4 && V.stateNode.containerInfo === ee.containerInfo && V.stateNode.implementation === ee.implementation) {
                    n(
                      Q,
                      V.sibling
                    ), ue = c(V, ee.children || []), ue.return = Q, Q = ue;
                    break e;
                  } else {
                    n(Q, V);
                    break;
                  }
                else t(Q, V);
                V = V.sibling;
              }
              ue = mc(ee, Q.mode, ue), ue.return = Q, Q = ue;
            }
            return y(Q);
          case L:
            return ee = $l(ee), lt(
              Q,
              V,
              ee,
              ue
            );
        }
        if (G(ee))
          return xe(
            Q,
            V,
            ee,
            ue
          );
        if (P(ee)) {
          if (Ee = P(ee), typeof Ee != "function") throw Error(o(150));
          return ee = Ee.call(ee), Ae(
            Q,
            V,
            ee,
            ue
          );
        }
        if (typeof ee.then == "function")
          return lt(
            Q,
            V,
            Hr(ee),
            ue
          );
        if (ee.$$typeof === T)
          return lt(
            Q,
            V,
            Ur(Q, ee),
            ue
          );
        Gr(Q, ee);
      }
      return typeof ee == "string" && ee !== "" || typeof ee == "number" || typeof ee == "bigint" ? (ee = "" + ee, V !== null && V.tag === 6 ? (n(Q, V.sibling), ue = c(V, ee), ue.return = Q, Q = ue) : (n(Q, V), ue = pc(ee, Q.mode, ue), ue.return = Q, Q = ue), y(Q)) : n(Q, V);
    }
    return function(Q, V, ee, ue) {
      try {
        Ri = 0;
        var Ee = lt(
          Q,
          V,
          ee,
          ue
        );
        return Ms = null, Ee;
      } catch (ke) {
        if (ke === Rs || ke === Ir) throw ke;
        var Pe = En(29, ke, null, Q.mode);
        return Pe.lanes = ue, Pe.return = Q, Pe;
      }
    };
  }
  var Xl = Of(!0), Lf = Of(!1), Ja = !1;
  function Ec(e) {
    e.updateQueue = {
      baseState: e.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function Ac(e, t) {
    e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
      baseState: e.baseState,
      firstBaseUpdate: e.firstBaseUpdate,
      lastBaseUpdate: e.lastBaseUpdate,
      shared: e.shared,
      callbacks: null
    });
  }
  function Wa(e) {
    return { lane: e, tag: 0, payload: null, callback: null, next: null };
  }
  function el(e, t, n) {
    var l = e.updateQueue;
    if (l === null) return null;
    if (l = l.shared, (Ze & 2) !== 0) {
      var c = l.pending;
      return c === null ? t.next = t : (t.next = c.next, c.next = t), l.pending = t, t = Mr(e), bf(e, null, n), t;
    }
    return Rr(e, l, t, n), Mr(e);
  }
  function Oi(e, t, n) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (n & 4194048) !== 0)) {
      var l = t.lanes;
      l &= e.pendingLanes, n |= l, t.lanes = n, Et(e, n);
    }
  }
  function Tc(e, t) {
    var n = e.updateQueue, l = e.alternate;
    if (l !== null && (l = l.updateQueue, n === l)) {
      var c = null, u = null;
      if (n = n.firstBaseUpdate, n !== null) {
        do {
          var y = {
            lane: n.lane,
            tag: n.tag,
            payload: n.payload,
            callback: null,
            next: null
          };
          u === null ? c = u = y : u = u.next = y, n = n.next;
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
  var _c = !1;
  function Li() {
    if (_c) {
      var e = Ds;
      if (e !== null) throw e;
    }
  }
  function zi(e, t, n, l) {
    _c = !1;
    var c = e.updateQueue;
    Ja = !1;
    var u = c.firstBaseUpdate, y = c.lastBaseUpdate, j = c.shared.pending;
    if (j !== null) {
      c.shared.pending = null;
      var K = j, ne = K.next;
      K.next = null, y === null ? u = ne : y.next = ne, y = K;
      var oe = e.alternate;
      oe !== null && (oe = oe.updateQueue, j = oe.lastBaseUpdate, j !== y && (j === null ? oe.firstBaseUpdate = ne : j.next = ne, oe.lastBaseUpdate = K));
    }
    if (u !== null) {
      var de = c.baseState;
      y = 0, oe = ne = K = null, j = u;
      do {
        var ae = j.lane & -536870913, se = ae !== j.lane;
        if (se ? (qe & ae) === ae : (l & ae) === ae) {
          ae !== 0 && ae === Cs && (_c = !0), oe !== null && (oe = oe.next = {
            lane: 0,
            tag: j.tag,
            payload: j.payload,
            callback: null,
            next: null
          });
          e: {
            var xe = e, Ae = j;
            ae = t;
            var lt = n;
            switch (Ae.tag) {
              case 1:
                if (xe = Ae.payload, typeof xe == "function") {
                  de = xe.call(lt, de, ae);
                  break e;
                }
                de = xe;
                break e;
              case 3:
                xe.flags = xe.flags & -65537 | 128;
              case 0:
                if (xe = Ae.payload, ae = typeof xe == "function" ? xe.call(lt, de, ae) : xe, ae == null) break e;
                de = S({}, de, ae);
                break e;
              case 2:
                Ja = !0;
            }
          }
          ae = j.callback, ae !== null && (e.flags |= 64, se && (e.flags |= 8192), se = c.callbacks, se === null ? c.callbacks = [ae] : se.push(ae));
        } else
          se = {
            lane: ae,
            tag: j.tag,
            payload: j.payload,
            callback: j.callback,
            next: null
          }, oe === null ? (ne = oe = se, K = de) : oe = oe.next = se, y |= ae;
        if (j = j.next, j === null) {
          if (j = c.shared.pending, j === null)
            break;
          se = j, j = se.next, se.next = null, c.lastBaseUpdate = se, c.shared.pending = null;
        }
      } while (!0);
      oe === null && (K = de), c.baseState = K, c.firstBaseUpdate = ne, c.lastBaseUpdate = oe, u === null && (c.shared.lanes = 0), sl |= y, e.lanes = y, e.memoizedState = de;
    }
  }
  function zf(e, t) {
    if (typeof e != "function")
      throw Error(o(191, e));
    e.call(t);
  }
  function Uf(e, t) {
    var n = e.callbacks;
    if (n !== null)
      for (e.callbacks = null, e = 0; e < n.length; e++)
        zf(n[e], t);
  }
  var Os = A(null), Kr = A(0);
  function Bf(e, t) {
    e = Ra, J(Kr, e), J(Os, t), Ra = e | t.baseLanes;
  }
  function Cc() {
    J(Kr, Ra), J(Os, Os.current);
  }
  function Dc() {
    Ra = Kr.current, Z(Os), Z(Kr);
  }
  var An = A(null), Yn = null;
  function tl(e) {
    var t = e.alternate;
    J(Tt, Tt.current & 1), J(An, e), Yn === null && (t === null || Os.current !== null || t.memoizedState !== null) && (Yn = e);
  }
  function Rc(e) {
    J(Tt, Tt.current), J(An, e), Yn === null && (Yn = e);
  }
  function If(e) {
    e.tag === 22 ? (J(Tt, Tt.current), J(An, e), Yn === null && (Yn = e)) : nl();
  }
  function nl() {
    J(Tt, Tt.current), J(An, An.current);
  }
  function Tn(e) {
    Z(An), Yn === e && (Yn = null), Z(Tt);
  }
  var Tt = A(0);
  function Vr(e) {
    for (var t = e; t !== null; ) {
      if (t.tag === 13) {
        var n = t.memoizedState;
        if (n !== null && (n = n.dehydrated, n === null || Bu(n) || Iu(n)))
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
  var ja = 0, Re = null, nt = null, Mt = null, Yr = !1, Ls = !1, Zl = !1, $r = 0, Ui = 0, zs = null, tb = 0;
  function wt() {
    throw Error(o(321));
  }
  function Mc(e, t) {
    if (t === null) return !1;
    for (var n = 0; n < t.length && n < e.length; n++)
      if (!Nn(e[n], t[n])) return !1;
    return !0;
  }
  function Oc(e, t, n, l, c, u) {
    return ja = u, Re = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, H.H = e === null || e.memoizedState === null ? Sp : Zc, Zl = !1, u = n(l, c), Zl = !1, Ls && (u = Hf(
      t,
      n,
      l,
      c
    )), qf(e), u;
  }
  function qf(e) {
    H.H = qi;
    var t = nt !== null && nt.next !== null;
    if (ja = 0, Mt = nt = Re = null, Yr = !1, Ui = 0, zs = null, t) throw Error(o(300));
    e === null || Ot || (e = e.dependencies, e !== null && zr(e) && (Ot = !0));
  }
  function Hf(e, t, n, l) {
    Re = e;
    var c = 0;
    do {
      if (Ls && (zs = null), Ui = 0, Ls = !1, 25 <= c) throw Error(o(301));
      if (c += 1, Mt = nt = null, e.updateQueue != null) {
        var u = e.updateQueue;
        u.lastEffect = null, u.events = null, u.stores = null, u.memoCache != null && (u.memoCache.index = 0);
      }
      H.H = wp, u = t(n, l);
    } while (Ls);
    return u;
  }
  function nb() {
    var e = H.H, t = e.useState()[0];
    return t = typeof t.then == "function" ? Bi(t) : t, e = e.useState()[0], (nt !== null ? nt.memoizedState : null) !== e && (Re.flags |= 1024), t;
  }
  function Lc() {
    var e = $r !== 0;
    return $r = 0, e;
  }
  function zc(e, t, n) {
    t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
  }
  function Uc(e) {
    if (Yr) {
      for (e = e.memoizedState; e !== null; ) {
        var t = e.queue;
        t !== null && (t.pending = null), e = e.next;
      }
      Yr = !1;
    }
    ja = 0, Mt = nt = Re = null, Ls = !1, Ui = $r = 0, zs = null;
  }
  function cn() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return Mt === null ? Re.memoizedState = Mt = e : Mt = Mt.next = e, Mt;
  }
  function _t() {
    if (nt === null) {
      var e = Re.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = nt.next;
    var t = Mt === null ? Re.memoizedState : Mt.next;
    if (t !== null)
      Mt = t, nt = e;
    else {
      if (e === null)
        throw Re.alternate === null ? Error(o(467)) : Error(o(310));
      nt = e, e = {
        memoizedState: nt.memoizedState,
        baseState: nt.baseState,
        baseQueue: nt.baseQueue,
        queue: nt.queue,
        next: null
      }, Mt === null ? Re.memoizedState = Mt = e : Mt = Mt.next = e;
    }
    return Mt;
  }
  function Pr() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function Bi(e) {
    var t = Ui;
    return Ui += 1, zs === null && (zs = []), e = Df(zs, e, t), t = Re, (Mt === null ? t.memoizedState : Mt.next) === null && (t = t.alternate, H.H = t === null || t.memoizedState === null ? Sp : Zc), e;
  }
  function Xr(e) {
    if (e !== null && typeof e == "object") {
      if (typeof e.then == "function") return Bi(e);
      if (e.$$typeof === T) return Jt(e);
    }
    throw Error(o(438, String(e)));
  }
  function Bc(e) {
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
    if (t == null && (t = { data: [], index: 0 }), n === null && (n = Pr(), Re.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0)
      for (n = t.data[t.index] = Array(e), l = 0; l < e; l++)
        n[l] = W;
    return t.index++, n;
  }
  function Na(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function Zr(e) {
    var t = _t();
    return Ic(t, nt, e);
  }
  function Ic(e, t, n) {
    var l = e.queue;
    if (l === null) throw Error(o(311));
    l.lastRenderedReducer = n;
    var c = e.baseQueue, u = l.pending;
    if (u !== null) {
      if (c !== null) {
        var y = c.next;
        c.next = u.next, u.next = y;
      }
      t.baseQueue = c = u, l.pending = null;
    }
    if (u = e.baseState, c === null) e.memoizedState = u;
    else {
      t = c.next;
      var j = y = null, K = null, ne = t, oe = !1;
      do {
        var de = ne.lane & -536870913;
        if (de !== ne.lane ? (qe & de) === de : (ja & de) === de) {
          var ae = ne.revertLane;
          if (ae === 0)
            K !== null && (K = K.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: ne.action,
              hasEagerState: ne.hasEagerState,
              eagerState: ne.eagerState,
              next: null
            }), de === Cs && (oe = !0);
          else if ((ja & ae) === ae) {
            ne = ne.next, ae === Cs && (oe = !0);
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
            }, K === null ? (j = K = de, y = u) : K = K.next = de, Re.lanes |= ae, sl |= ae;
          de = ne.action, Zl && n(u, de), u = ne.hasEagerState ? ne.eagerState : n(u, de);
        } else
          ae = {
            lane: de,
            revertLane: ne.revertLane,
            gesture: ne.gesture,
            action: ne.action,
            hasEagerState: ne.hasEagerState,
            eagerState: ne.eagerState,
            next: null
          }, K === null ? (j = K = ae, y = u) : K = K.next = ae, Re.lanes |= de, sl |= de;
        ne = ne.next;
      } while (ne !== null && ne !== t);
      if (K === null ? y = u : K.next = j, !Nn(u, e.memoizedState) && (Ot = !0, oe && (n = Ds, n !== null)))
        throw n;
      e.memoizedState = u, e.baseState = y, e.baseQueue = K, l.lastRenderedState = u;
    }
    return c === null && (l.lanes = 0), [e.memoizedState, l.dispatch];
  }
  function qc(e) {
    var t = _t(), n = t.queue;
    if (n === null) throw Error(o(311));
    n.lastRenderedReducer = e;
    var l = n.dispatch, c = n.pending, u = t.memoizedState;
    if (c !== null) {
      n.pending = null;
      var y = c = c.next;
      do
        u = e(u, y.action), y = y.next;
      while (y !== c);
      Nn(u, t.memoizedState) || (Ot = !0), t.memoizedState = u, t.baseQueue === null && (t.baseState = u), n.lastRenderedState = u;
    }
    return [u, l];
  }
  function Gf(e, t, n) {
    var l = Re, c = _t(), u = Ve;
    if (u) {
      if (n === void 0) throw Error(o(407));
      n = n();
    } else n = t();
    var y = !Nn(
      (nt || c).memoizedState,
      n
    );
    if (y && (c.memoizedState = n, Ot = !0), c = c.queue, Kc(Yf.bind(null, l, c, e), [
      e
    ]), c.getSnapshot !== t || y || Mt !== null && Mt.memoizedState.tag & 1) {
      if (l.flags |= 2048, Us(
        9,
        { destroy: void 0 },
        Vf.bind(
          null,
          l,
          c,
          n,
          t
        ),
        null
      ), rt === null) throw Error(o(349));
      u || (ja & 127) !== 0 || Kf(l, t, n);
    }
    return n;
  }
  function Kf(e, t, n) {
    e.flags |= 16384, e = { getSnapshot: t, value: n }, t = Re.updateQueue, t === null ? (t = Pr(), Re.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
  }
  function Vf(e, t, n, l) {
    t.value = n, t.getSnapshot = l, $f(t) && Pf(e);
  }
  function Yf(e, t, n) {
    return n(function() {
      $f(t) && Pf(e);
    });
  }
  function $f(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var n = t();
      return !Nn(e, n);
    } catch {
      return !0;
    }
  }
  function Pf(e) {
    var t = ql(e, 2);
    t !== null && yn(t, e, 2);
  }
  function Hc(e) {
    var t = cn();
    if (typeof e == "function") {
      var n = e;
      if (e = n(), Zl) {
        sn(!0);
        try {
          n();
        } finally {
          sn(!1);
        }
      }
    }
    return t.memoizedState = t.baseState = e, t.queue = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Na,
      lastRenderedState: e
    }, t;
  }
  function Xf(e, t, n, l) {
    return e.baseState = n, Ic(
      e,
      nt,
      typeof l == "function" ? l : Na
    );
  }
  function ab(e, t, n, l, c) {
    if (Jr(e)) throw Error(o(485));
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
        then: function(y) {
          u.listeners.push(y);
        }
      };
      H.T !== null ? n(!0) : u.isTransition = !1, l(u), n = t.pending, n === null ? (u.next = t.pending = u, Zf(t, u)) : (u.next = n.next, t.pending = n.next = u);
    }
  }
  function Zf(e, t) {
    var n = t.action, l = t.payload, c = e.state;
    if (t.isTransition) {
      var u = H.T, y = {};
      H.T = y;
      try {
        var j = n(c, l), K = H.S;
        K !== null && K(y, j), Qf(e, t, j);
      } catch (ne) {
        Gc(e, t, ne);
      } finally {
        u !== null && y.types !== null && (u.types = y.types), H.T = u;
      }
    } else
      try {
        u = n(c, l), Qf(e, t, u);
      } catch (ne) {
        Gc(e, t, ne);
      }
  }
  function Qf(e, t, n) {
    n !== null && typeof n == "object" && typeof n.then == "function" ? n.then(
      function(l) {
        Ff(e, t, l);
      },
      function(l) {
        return Gc(e, t, l);
      }
    ) : Ff(e, t, n);
  }
  function Ff(e, t, n) {
    t.status = "fulfilled", t.value = n, Jf(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, Zf(e, n)));
  }
  function Gc(e, t, n) {
    var l = e.pending;
    if (e.pending = null, l !== null) {
      l = l.next;
      do
        t.status = "rejected", t.reason = n, Jf(t), t = t.next;
      while (t !== l);
    }
    e.action = null;
  }
  function Jf(e) {
    e = e.listeners;
    for (var t = 0; t < e.length; t++) (0, e[t])();
  }
  function Wf(e, t) {
    return t;
  }
  function ep(e, t) {
    if (Ve) {
      var n = rt.formState;
      if (n !== null) {
        e: {
          var l = Re;
          if (Ve) {
            if (ft) {
              t: {
                for (var c = ft, u = Vn; c.nodeType !== 8; ) {
                  if (!u) {
                    c = null;
                    break t;
                  }
                  if (c = $n(
                    c.nextSibling
                  ), c === null) {
                    c = null;
                    break t;
                  }
                }
                u = c.data, c = u === "F!" || u === "F" ? c : null;
              }
              if (c) {
                ft = $n(
                  c.nextSibling
                ), l = c.data === "F!";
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
    return n = cn(), n.memoizedState = n.baseState = t, l = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Wf,
      lastRenderedState: t
    }, n.queue = l, n = vp.bind(
      null,
      Re,
      l
    ), l.dispatch = n, l = Hc(!1), u = Xc.bind(
      null,
      Re,
      !1,
      l.queue
    ), l = cn(), c = {
      state: t,
      dispatch: null,
      action: e,
      pending: null
    }, l.queue = c, n = ab.bind(
      null,
      Re,
      c,
      u,
      n
    ), c.dispatch = n, l.memoizedState = e, [t, n, !1];
  }
  function tp(e) {
    var t = _t();
    return np(t, nt, e);
  }
  function np(e, t, n) {
    if (t = Ic(
      e,
      t,
      Wf
    )[0], e = Zr(Na)[0], typeof t == "object" && t !== null && typeof t.then == "function")
      try {
        var l = Bi(t);
      } catch (y) {
        throw y === Rs ? Ir : y;
      }
    else l = t;
    t = _t();
    var c = t.queue, u = c.dispatch;
    return n !== t.memoizedState && (Re.flags |= 2048, Us(
      9,
      { destroy: void 0 },
      lb.bind(null, c, n),
      null
    )), [l, u, e];
  }
  function lb(e, t) {
    e.action = t;
  }
  function ap(e) {
    var t = _t(), n = nt;
    if (n !== null)
      return np(t, n, e);
    _t(), t = t.memoizedState, n = _t();
    var l = n.queue.dispatch;
    return n.memoizedState = e, [t, l, !1];
  }
  function Us(e, t, n, l) {
    return e = { tag: e, create: n, deps: l, inst: t, next: null }, t = Re.updateQueue, t === null && (t = Pr(), Re.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (l = n.next, n.next = e, e.next = l, t.lastEffect = e), e;
  }
  function lp() {
    return _t().memoizedState;
  }
  function Qr(e, t, n, l) {
    var c = cn();
    Re.flags |= e, c.memoizedState = Us(
      1 | t,
      { destroy: void 0 },
      n,
      l === void 0 ? null : l
    );
  }
  function Fr(e, t, n, l) {
    var c = _t();
    l = l === void 0 ? null : l;
    var u = c.memoizedState.inst;
    nt !== null && l !== null && Mc(l, nt.memoizedState.deps) ? c.memoizedState = Us(t, u, n, l) : (Re.flags |= e, c.memoizedState = Us(
      1 | t,
      u,
      n,
      l
    ));
  }
  function sp(e, t) {
    Qr(8390656, 8, e, t);
  }
  function Kc(e, t) {
    Fr(2048, 8, e, t);
  }
  function sb(e) {
    Re.flags |= 4;
    var t = Re.updateQueue;
    if (t === null)
      t = Pr(), Re.updateQueue = t, t.events = [e];
    else {
      var n = t.events;
      n === null ? t.events = [e] : n.push(e);
    }
  }
  function ip(e) {
    var t = _t().memoizedState;
    return sb({ ref: t, nextImpl: e }), function() {
      if ((Ze & 2) !== 0) throw Error(o(440));
      return t.impl.apply(void 0, arguments);
    };
  }
  function rp(e, t) {
    return Fr(4, 2, e, t);
  }
  function op(e, t) {
    return Fr(4, 4, e, t);
  }
  function cp(e, t) {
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
  function up(e, t, n) {
    n = n != null ? n.concat([e]) : null, Fr(4, 4, cp.bind(null, t, e), n);
  }
  function Vc() {
  }
  function dp(e, t) {
    var n = _t();
    t = t === void 0 ? null : t;
    var l = n.memoizedState;
    return t !== null && Mc(t, l[1]) ? l[0] : (n.memoizedState = [e, t], e);
  }
  function fp(e, t) {
    var n = _t();
    t = t === void 0 ? null : t;
    var l = n.memoizedState;
    if (t !== null && Mc(t, l[1]))
      return l[0];
    if (l = e(), Zl) {
      sn(!0);
      try {
        e();
      } finally {
        sn(!1);
      }
    }
    return n.memoizedState = [l, t], l;
  }
  function Yc(e, t, n) {
    return n === void 0 || (ja & 1073741824) !== 0 && (qe & 261930) === 0 ? e.memoizedState = t : (e.memoizedState = n, e = pm(), Re.lanes |= e, sl |= e, n);
  }
  function pp(e, t, n, l) {
    return Nn(n, t) ? n : Os.current !== null ? (e = Yc(e, n, l), Nn(e, t) || (Ot = !0), e) : (ja & 42) === 0 || (ja & 1073741824) !== 0 && (qe & 261930) === 0 ? (Ot = !0, e.memoizedState = n) : (e = pm(), Re.lanes |= e, sl |= e, t);
  }
  function mp(e, t, n, l, c) {
    var u = I.p;
    I.p = u !== 0 && 8 > u ? u : 8;
    var y = H.T, j = {};
    H.T = j, Xc(e, !1, t, n);
    try {
      var K = c(), ne = H.S;
      if (ne !== null && ne(j, K), K !== null && typeof K == "object" && typeof K.then == "function") {
        var oe = eb(
          K,
          l
        );
        Ii(
          e,
          t,
          oe,
          Dn(e)
        );
      } else
        Ii(
          e,
          t,
          l,
          Dn(e)
        );
    } catch (de) {
      Ii(
        e,
        t,
        { then: function() {
        }, status: "rejected", reason: de },
        Dn()
      );
    } finally {
      I.p = u, y !== null && j.types !== null && (y.types = j.types), H.T = y;
    }
  }
  function ib() {
  }
  function $c(e, t, n, l) {
    if (e.tag !== 5) throw Error(o(476));
    var c = hp(e).queue;
    mp(
      e,
      c,
      t,
      z,
      n === null ? ib : function() {
        return gp(e), n(l);
      }
    );
  }
  function hp(e) {
    var t = e.memoizedState;
    if (t !== null) return t;
    t = {
      memoizedState: z,
      baseState: z,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Na,
        lastRenderedState: z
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
        lastRenderedReducer: Na,
        lastRenderedState: n
      },
      next: null
    }, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
  }
  function gp(e) {
    var t = hp(e);
    t.next === null && (t = e.alternate.memoizedState), Ii(
      e,
      t.next.queue,
      {},
      Dn()
    );
  }
  function Pc() {
    return Jt(nr);
  }
  function yp() {
    return _t().memoizedState;
  }
  function bp() {
    return _t().memoizedState;
  }
  function rb(e) {
    for (var t = e.return; t !== null; ) {
      switch (t.tag) {
        case 24:
        case 3:
          var n = Dn();
          e = Wa(n);
          var l = el(t, e, n);
          l !== null && (yn(l, t, n), Oi(l, t, n)), t = { cache: Sc() }, e.payload = t;
          return;
      }
      t = t.return;
    }
  }
  function ob(e, t, n) {
    var l = Dn();
    n = {
      lane: l,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, Jr(e) ? xp(t, n) : (n = dc(e, t, n, l), n !== null && (yn(n, e, l), kp(n, t, l)));
  }
  function vp(e, t, n) {
    var l = Dn();
    Ii(e, t, n, l);
  }
  function Ii(e, t, n, l) {
    var c = {
      lane: l,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (Jr(e)) xp(t, c);
    else {
      var u = e.alternate;
      if (e.lanes === 0 && (u === null || u.lanes === 0) && (u = t.lastRenderedReducer, u !== null))
        try {
          var y = t.lastRenderedState, j = u(y, n);
          if (c.hasEagerState = !0, c.eagerState = j, Nn(j, y))
            return Rr(e, t, c, 0), rt === null && Dr(), !1;
        } catch {
        }
      if (n = dc(e, t, c, l), n !== null)
        return yn(n, e, l), kp(n, t, l), !0;
    }
    return !1;
  }
  function Xc(e, t, n, l) {
    if (l = {
      lane: 2,
      revertLane: Eu(),
      gesture: null,
      action: l,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, Jr(e)) {
      if (t) throw Error(o(479));
    } else
      t = dc(
        e,
        n,
        l,
        2
      ), t !== null && yn(t, e, 2);
  }
  function Jr(e) {
    var t = e.alternate;
    return e === Re || t !== null && t === Re;
  }
  function xp(e, t) {
    Ls = Yr = !0;
    var n = e.pending;
    n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
  }
  function kp(e, t, n) {
    if ((n & 4194048) !== 0) {
      var l = t.lanes;
      l &= e.pendingLanes, n |= l, t.lanes = n, Et(e, n);
    }
  }
  var qi = {
    readContext: Jt,
    use: Xr,
    useCallback: wt,
    useContext: wt,
    useEffect: wt,
    useImperativeHandle: wt,
    useLayoutEffect: wt,
    useInsertionEffect: wt,
    useMemo: wt,
    useReducer: wt,
    useRef: wt,
    useState: wt,
    useDebugValue: wt,
    useDeferredValue: wt,
    useTransition: wt,
    useSyncExternalStore: wt,
    useId: wt,
    useHostTransitionStatus: wt,
    useFormState: wt,
    useActionState: wt,
    useOptimistic: wt,
    useMemoCache: wt,
    useCacheRefresh: wt
  };
  qi.useEffectEvent = wt;
  var Sp = {
    readContext: Jt,
    use: Xr,
    useCallback: function(e, t) {
      return cn().memoizedState = [
        e,
        t === void 0 ? null : t
      ], e;
    },
    useContext: Jt,
    useEffect: sp,
    useImperativeHandle: function(e, t, n) {
      n = n != null ? n.concat([e]) : null, Qr(
        4194308,
        4,
        cp.bind(null, t, e),
        n
      );
    },
    useLayoutEffect: function(e, t) {
      return Qr(4194308, 4, e, t);
    },
    useInsertionEffect: function(e, t) {
      Qr(4, 2, e, t);
    },
    useMemo: function(e, t) {
      var n = cn();
      t = t === void 0 ? null : t;
      var l = e();
      if (Zl) {
        sn(!0);
        try {
          e();
        } finally {
          sn(!1);
        }
      }
      return n.memoizedState = [l, t], l;
    },
    useReducer: function(e, t, n) {
      var l = cn();
      if (n !== void 0) {
        var c = n(t);
        if (Zl) {
          sn(!0);
          try {
            n(t);
          } finally {
            sn(!1);
          }
        }
      } else c = t;
      return l.memoizedState = l.baseState = c, e = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: e,
        lastRenderedState: c
      }, l.queue = e, e = e.dispatch = ob.bind(
        null,
        Re,
        e
      ), [l.memoizedState, e];
    },
    useRef: function(e) {
      var t = cn();
      return e = { current: e }, t.memoizedState = e;
    },
    useState: function(e) {
      e = Hc(e);
      var t = e.queue, n = vp.bind(null, Re, t);
      return t.dispatch = n, [e.memoizedState, n];
    },
    useDebugValue: Vc,
    useDeferredValue: function(e, t) {
      var n = cn();
      return Yc(n, e, t);
    },
    useTransition: function() {
      var e = Hc(!1);
      return e = mp.bind(
        null,
        Re,
        e.queue,
        !0,
        !1
      ), cn().memoizedState = e, [!1, e];
    },
    useSyncExternalStore: function(e, t, n) {
      var l = Re, c = cn();
      if (Ve) {
        if (n === void 0)
          throw Error(o(407));
        n = n();
      } else {
        if (n = t(), rt === null)
          throw Error(o(349));
        (qe & 127) !== 0 || Kf(l, t, n);
      }
      c.memoizedState = n;
      var u = { value: n, getSnapshot: t };
      return c.queue = u, sp(Yf.bind(null, l, u, e), [
        e
      ]), l.flags |= 2048, Us(
        9,
        { destroy: void 0 },
        Vf.bind(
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
      var e = cn(), t = rt.identifierPrefix;
      if (Ve) {
        var n = ma, l = pa;
        n = (l & ~(1 << 32 - dt(l) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = $r++, 0 < n && (t += "H" + n.toString(32)), t += "_";
      } else
        n = tb++, t = "_" + t + "r_" + n.toString(32) + "_";
      return e.memoizedState = t;
    },
    useHostTransitionStatus: Pc,
    useFormState: ep,
    useActionState: ep,
    useOptimistic: function(e) {
      var t = cn();
      t.memoizedState = t.baseState = e;
      var n = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return t.queue = n, t = Xc.bind(
        null,
        Re,
        !0,
        n
      ), n.dispatch = t, [e, t];
    },
    useMemoCache: Bc,
    useCacheRefresh: function() {
      return cn().memoizedState = rb.bind(
        null,
        Re
      );
    },
    useEffectEvent: function(e) {
      var t = cn(), n = { impl: e };
      return t.memoizedState = n, function() {
        if ((Ze & 2) !== 0)
          throw Error(o(440));
        return n.impl.apply(void 0, arguments);
      };
    }
  }, Zc = {
    readContext: Jt,
    use: Xr,
    useCallback: dp,
    useContext: Jt,
    useEffect: Kc,
    useImperativeHandle: up,
    useInsertionEffect: rp,
    useLayoutEffect: op,
    useMemo: fp,
    useReducer: Zr,
    useRef: lp,
    useState: function() {
      return Zr(Na);
    },
    useDebugValue: Vc,
    useDeferredValue: function(e, t) {
      var n = _t();
      return pp(
        n,
        nt.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = Zr(Na)[0], t = _t().memoizedState;
      return [
        typeof e == "boolean" ? e : Bi(e),
        t
      ];
    },
    useSyncExternalStore: Gf,
    useId: yp,
    useHostTransitionStatus: Pc,
    useFormState: tp,
    useActionState: tp,
    useOptimistic: function(e, t) {
      var n = _t();
      return Xf(n, nt, e, t);
    },
    useMemoCache: Bc,
    useCacheRefresh: bp
  };
  Zc.useEffectEvent = ip;
  var wp = {
    readContext: Jt,
    use: Xr,
    useCallback: dp,
    useContext: Jt,
    useEffect: Kc,
    useImperativeHandle: up,
    useInsertionEffect: rp,
    useLayoutEffect: op,
    useMemo: fp,
    useReducer: qc,
    useRef: lp,
    useState: function() {
      return qc(Na);
    },
    useDebugValue: Vc,
    useDeferredValue: function(e, t) {
      var n = _t();
      return nt === null ? Yc(n, e, t) : pp(
        n,
        nt.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = qc(Na)[0], t = _t().memoizedState;
      return [
        typeof e == "boolean" ? e : Bi(e),
        t
      ];
    },
    useSyncExternalStore: Gf,
    useId: yp,
    useHostTransitionStatus: Pc,
    useFormState: ap,
    useActionState: ap,
    useOptimistic: function(e, t) {
      var n = _t();
      return nt !== null ? Xf(n, nt, e, t) : (n.baseState = e, [e, n.queue.dispatch]);
    },
    useMemoCache: Bc,
    useCacheRefresh: bp
  };
  wp.useEffectEvent = ip;
  function Qc(e, t, n, l) {
    t = e.memoizedState, n = n(l, t), n = n == null ? t : S({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
  }
  var Fc = {
    enqueueSetState: function(e, t, n) {
      e = e._reactInternals;
      var l = Dn(), c = Wa(l);
      c.payload = t, n != null && (c.callback = n), t = el(e, c, l), t !== null && (yn(t, e, l), Oi(t, e, l));
    },
    enqueueReplaceState: function(e, t, n) {
      e = e._reactInternals;
      var l = Dn(), c = Wa(l);
      c.tag = 1, c.payload = t, n != null && (c.callback = n), t = el(e, c, l), t !== null && (yn(t, e, l), Oi(t, e, l));
    },
    enqueueForceUpdate: function(e, t) {
      e = e._reactInternals;
      var n = Dn(), l = Wa(n);
      l.tag = 2, t != null && (l.callback = t), t = el(e, l, n), t !== null && (yn(t, e, n), Oi(t, e, n));
    }
  };
  function jp(e, t, n, l, c, u, y) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(l, u, y) : t.prototype && t.prototype.isPureReactComponent ? !Ei(n, l) || !Ei(c, u) : !0;
  }
  function Np(e, t, n, l) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, l), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, l), t.state !== e && Fc.enqueueReplaceState(t, t.state, null);
  }
  function Ql(e, t) {
    var n = t;
    if ("ref" in t) {
      n = {};
      for (var l in t)
        l !== "ref" && (n[l] = t[l]);
    }
    if (e = e.defaultProps) {
      n === t && (n = S({}, n));
      for (var c in e)
        n[c] === void 0 && (n[c] = e[c]);
    }
    return n;
  }
  function Ep(e) {
    Cr(e);
  }
  function Ap(e) {
    console.error(e);
  }
  function Tp(e) {
    Cr(e);
  }
  function Wr(e, t) {
    try {
      var n = e.onUncaughtError;
      n(t.value, { componentStack: t.stack });
    } catch (l) {
      setTimeout(function() {
        throw l;
      });
    }
  }
  function _p(e, t, n) {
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
  function Jc(e, t, n) {
    return n = Wa(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
      Wr(e, t);
    }, n;
  }
  function Cp(e) {
    return e = Wa(e), e.tag = 3, e;
  }
  function Dp(e, t, n, l) {
    var c = n.type.getDerivedStateFromError;
    if (typeof c == "function") {
      var u = l.value;
      e.payload = function() {
        return c(u);
      }, e.callback = function() {
        _p(t, n, l);
      };
    }
    var y = n.stateNode;
    y !== null && typeof y.componentDidCatch == "function" && (e.callback = function() {
      _p(t, n, l), typeof c != "function" && (il === null ? il = /* @__PURE__ */ new Set([this]) : il.add(this));
      var j = l.stack;
      this.componentDidCatch(l.value, {
        componentStack: j !== null ? j : ""
      });
    });
  }
  function cb(e, t, n, l, c) {
    if (n.flags |= 32768, l !== null && typeof l == "object" && typeof l.then == "function") {
      if (t = n.alternate, t !== null && _s(
        t,
        n,
        c,
        !0
      ), n = An.current, n !== null) {
        switch (n.tag) {
          case 31:
          case 13:
            return Yn === null ? fo() : n.alternate === null && jt === 0 && (jt = 3), n.flags &= -257, n.flags |= 65536, n.lanes = c, l === qr ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = /* @__PURE__ */ new Set([l]) : t.add(l), wu(e, l, c)), !1;
          case 22:
            return n.flags |= 65536, l === qr ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([l])
            }, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = /* @__PURE__ */ new Set([l]) : n.add(l)), wu(e, l, c)), !1;
        }
        throw Error(o(435, n.tag));
      }
      return wu(e, l, c), fo(), !1;
    }
    if (Ve)
      return t = An.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = c, l !== yc && (e = Error(o(422), { cause: l }), _i(Hn(e, n)))) : (l !== yc && (t = Error(o(423), {
        cause: l
      }), _i(
        Hn(t, n)
      )), e = e.current.alternate, e.flags |= 65536, c &= -c, e.lanes |= c, l = Hn(l, n), c = Jc(
        e.stateNode,
        l,
        c
      ), Tc(e, c), jt !== 4 && (jt = 2)), !1;
    var u = Error(o(520), { cause: l });
    if (u = Hn(u, n), Xi === null ? Xi = [u] : Xi.push(u), jt !== 4 && (jt = 2), t === null) return !0;
    l = Hn(l, n), n = t;
    do {
      switch (n.tag) {
        case 3:
          return n.flags |= 65536, e = c & -c, n.lanes |= e, e = Jc(n.stateNode, l, e), Tc(n, e), !1;
        case 1:
          if (t = n.type, u = n.stateNode, (n.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || u !== null && typeof u.componentDidCatch == "function" && (il === null || !il.has(u))))
            return n.flags |= 65536, c &= -c, n.lanes |= c, c = Cp(c), Dp(
              c,
              e,
              n,
              l
            ), Tc(n, c), !1;
      }
      n = n.return;
    } while (n !== null);
    return !1;
  }
  var Wc = Error(o(461)), Ot = !1;
  function Wt(e, t, n, l) {
    t.child = e === null ? Lf(t, null, n, l) : Xl(
      t,
      e.child,
      n,
      l
    );
  }
  function Rp(e, t, n, l, c) {
    n = n.render;
    var u = t.ref;
    if ("ref" in l) {
      var y = {};
      for (var j in l)
        j !== "ref" && (y[j] = l[j]);
    } else y = l;
    return Vl(t), l = Oc(
      e,
      t,
      n,
      y,
      u,
      c
    ), j = Lc(), e !== null && !Ot ? (zc(e, t, c), Ea(e, t, c)) : (Ve && j && hc(t), t.flags |= 1, Wt(e, t, l, c), t.child);
  }
  function Mp(e, t, n, l, c) {
    if (e === null) {
      var u = n.type;
      return typeof u == "function" && !fc(u) && u.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = u, Op(
        e,
        t,
        u,
        l,
        c
      )) : (e = Or(
        n.type,
        null,
        l,
        t,
        t.mode,
        c
      ), e.ref = t.ref, e.return = t, t.child = e);
    }
    if (u = e.child, !ru(e, c)) {
      var y = u.memoizedProps;
      if (n = n.compare, n = n !== null ? n : Ei, n(y, l) && e.ref === t.ref)
        return Ea(e, t, c);
    }
    return t.flags |= 1, e = xa(u, l), e.ref = t.ref, e.return = t, t.child = e;
  }
  function Op(e, t, n, l, c) {
    if (e !== null) {
      var u = e.memoizedProps;
      if (Ei(u, l) && e.ref === t.ref)
        if (Ot = !1, t.pendingProps = l = u, ru(e, c))
          (e.flags & 131072) !== 0 && (Ot = !0);
        else
          return t.lanes = e.lanes, Ea(e, t, c);
    }
    return eu(
      e,
      t,
      n,
      l,
      c
    );
  }
  function Lp(e, t, n, l) {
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
        return zp(
          e,
          t,
          u,
          n,
          l
        );
      }
      if ((n & 536870912) !== 0)
        t.memoizedState = { baseLanes: 0, cachePool: null }, e !== null && Br(
          t,
          u !== null ? u.cachePool : null
        ), u !== null ? Bf(t, u) : Cc(), If(t);
      else
        return l = t.lanes = 536870912, zp(
          e,
          t,
          u !== null ? u.baseLanes | n : n,
          n,
          l
        );
    } else
      u !== null ? (Br(t, u.cachePool), Bf(t, u), nl(), t.memoizedState = null) : (e !== null && Br(t, null), Cc(), nl());
    return Wt(e, t, c, n), t.child;
  }
  function Hi(e, t) {
    return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), t.sibling;
  }
  function zp(e, t, n, l, c) {
    var u = jc();
    return u = u === null ? null : { parent: Rt._currentValue, pool: u }, t.memoizedState = {
      baseLanes: n,
      cachePool: u
    }, e !== null && Br(t, null), Cc(), If(t), e !== null && _s(e, t, l, !0), t.childLanes = c, null;
  }
  function eo(e, t) {
    return t = no(
      { mode: t.mode, children: t.children },
      e.mode
    ), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function Up(e, t, n) {
    return Xl(t, e.child, null, n), e = eo(t, t.pendingProps), e.flags |= 2, Tn(t), t.memoizedState = null, e;
  }
  function ub(e, t, n) {
    var l = t.pendingProps, c = (t.flags & 128) !== 0;
    if (t.flags &= -129, e === null) {
      if (Ve) {
        if (l.mode === "hidden")
          return e = eo(t, l), t.lanes = 536870912, Hi(null, e);
        if (Rc(t), (e = ft) ? (e = Zm(
          e,
          Vn
        ), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: Xa !== null ? { id: pa, overflow: ma } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, n = xf(e), n.return = t, t.child = n, Ft = t, ft = null)) : e = null, e === null) throw Qa(t);
        return t.lanes = 536870912, null;
      }
      return eo(t, l);
    }
    var u = e.memoizedState;
    if (u !== null) {
      var y = u.dehydrated;
      if (Rc(t), c)
        if (t.flags & 256)
          t.flags &= -257, t = Up(
            e,
            t,
            n
          );
        else if (t.memoizedState !== null)
          t.child = e.child, t.flags |= 128, t = null;
        else throw Error(o(558));
      else if (Ot || _s(e, t, n, !1), c = (n & e.childLanes) !== 0, Ot || c) {
        if (l = rt, l !== null && (y = wr(l, n), y !== 0 && y !== u.retryLane))
          throw u.retryLane = y, ql(e, y), yn(l, e, y), Wc;
        fo(), t = Up(
          e,
          t,
          n
        );
      } else
        e = u.treeContext, ft = $n(y.nextSibling), Ft = t, Ve = !0, Za = null, Vn = !1, e !== null && wf(t, e), t = eo(t, l), t.flags |= 4096;
      return t;
    }
    return e = xa(e.child, {
      mode: l.mode,
      children: l.children
    }), e.ref = t.ref, t.child = e, e.return = t, e;
  }
  function to(e, t) {
    var n = t.ref;
    if (n === null)
      e !== null && e.ref !== null && (t.flags |= 4194816);
    else {
      if (typeof n != "function" && typeof n != "object")
        throw Error(o(284));
      (e === null || e.ref !== n) && (t.flags |= 4194816);
    }
  }
  function eu(e, t, n, l, c) {
    return Vl(t), n = Oc(
      e,
      t,
      n,
      l,
      void 0,
      c
    ), l = Lc(), e !== null && !Ot ? (zc(e, t, c), Ea(e, t, c)) : (Ve && l && hc(t), t.flags |= 1, Wt(e, t, n, c), t.child);
  }
  function Bp(e, t, n, l, c, u) {
    return Vl(t), t.updateQueue = null, n = Hf(
      t,
      l,
      n,
      c
    ), qf(e), l = Lc(), e !== null && !Ot ? (zc(e, t, u), Ea(e, t, u)) : (Ve && l && hc(t), t.flags |= 1, Wt(e, t, n, u), t.child);
  }
  function Ip(e, t, n, l, c) {
    if (Vl(t), t.stateNode === null) {
      var u = Ns, y = n.contextType;
      typeof y == "object" && y !== null && (u = Jt(y)), u = new n(l, u), t.memoizedState = u.state !== null && u.state !== void 0 ? u.state : null, u.updater = Fc, t.stateNode = u, u._reactInternals = t, u = t.stateNode, u.props = l, u.state = t.memoizedState, u.refs = {}, Ec(t), y = n.contextType, u.context = typeof y == "object" && y !== null ? Jt(y) : Ns, u.state = t.memoizedState, y = n.getDerivedStateFromProps, typeof y == "function" && (Qc(
        t,
        n,
        y,
        l
      ), u.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof u.getSnapshotBeforeUpdate == "function" || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (y = u.state, typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount(), y !== u.state && Fc.enqueueReplaceState(u, u.state, null), zi(t, l, u, c), Li(), u.state = t.memoizedState), typeof u.componentDidMount == "function" && (t.flags |= 4194308), l = !0;
    } else if (e === null) {
      u = t.stateNode;
      var j = t.memoizedProps, K = Ql(n, j);
      u.props = K;
      var ne = u.context, oe = n.contextType;
      y = Ns, typeof oe == "object" && oe !== null && (y = Jt(oe));
      var de = n.getDerivedStateFromProps;
      oe = typeof de == "function" || typeof u.getSnapshotBeforeUpdate == "function", j = t.pendingProps !== j, oe || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (j || ne !== y) && Np(
        t,
        u,
        l,
        y
      ), Ja = !1;
      var ae = t.memoizedState;
      u.state = ae, zi(t, l, u, c), Li(), ne = t.memoizedState, j || ae !== ne || Ja ? (typeof de == "function" && (Qc(
        t,
        n,
        de,
        l
      ), ne = t.memoizedState), (K = Ja || jp(
        t,
        n,
        K,
        l,
        ae,
        ne,
        y
      )) ? (oe || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount()), typeof u.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = l, t.memoizedState = ne), u.props = l, u.state = ne, u.context = y, l = K) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), l = !1);
    } else {
      u = t.stateNode, Ac(e, t), y = t.memoizedProps, oe = Ql(n, y), u.props = oe, de = t.pendingProps, ae = u.context, ne = n.contextType, K = Ns, typeof ne == "object" && ne !== null && (K = Jt(ne)), j = n.getDerivedStateFromProps, (ne = typeof j == "function" || typeof u.getSnapshotBeforeUpdate == "function") || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (y !== de || ae !== K) && Np(
        t,
        u,
        l,
        K
      ), Ja = !1, ae = t.memoizedState, u.state = ae, zi(t, l, u, c), Li();
      var se = t.memoizedState;
      y !== de || ae !== se || Ja || e !== null && e.dependencies !== null && zr(e.dependencies) ? (typeof j == "function" && (Qc(
        t,
        n,
        j,
        l
      ), se = t.memoizedState), (oe = Ja || jp(
        t,
        n,
        oe,
        l,
        ae,
        se,
        K
      ) || e !== null && e.dependencies !== null && zr(e.dependencies)) ? (ne || typeof u.UNSAFE_componentWillUpdate != "function" && typeof u.componentWillUpdate != "function" || (typeof u.componentWillUpdate == "function" && u.componentWillUpdate(l, se, K), typeof u.UNSAFE_componentWillUpdate == "function" && u.UNSAFE_componentWillUpdate(
        l,
        se,
        K
      )), typeof u.componentDidUpdate == "function" && (t.flags |= 4), typeof u.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof u.componentDidUpdate != "function" || y === e.memoizedProps && ae === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || y === e.memoizedProps && ae === e.memoizedState || (t.flags |= 1024), t.memoizedProps = l, t.memoizedState = se), u.props = l, u.state = se, u.context = K, l = oe) : (typeof u.componentDidUpdate != "function" || y === e.memoizedProps && ae === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || y === e.memoizedProps && ae === e.memoizedState || (t.flags |= 1024), l = !1);
    }
    return u = l, to(e, t), l = (t.flags & 128) !== 0, u || l ? (u = t.stateNode, n = l && typeof n.getDerivedStateFromError != "function" ? null : u.render(), t.flags |= 1, e !== null && l ? (t.child = Xl(
      t,
      e.child,
      null,
      c
    ), t.child = Xl(
      t,
      null,
      n,
      c
    )) : Wt(e, t, n, c), t.memoizedState = u.state, e = t.child) : e = Ea(
      e,
      t,
      c
    ), e;
  }
  function qp(e, t, n, l) {
    return Gl(), t.flags |= 256, Wt(e, t, n, l), t.child;
  }
  var tu = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function nu(e) {
    return { baseLanes: e, cachePool: _f() };
  }
  function au(e, t, n) {
    return e = e !== null ? e.childLanes & ~n : 0, t && (e |= Cn), e;
  }
  function Hp(e, t, n) {
    var l = t.pendingProps, c = !1, u = (t.flags & 128) !== 0, y;
    if ((y = u) || (y = e !== null && e.memoizedState === null ? !1 : (Tt.current & 2) !== 0), y && (c = !0, t.flags &= -129), y = (t.flags & 32) !== 0, t.flags &= -33, e === null) {
      if (Ve) {
        if (c ? tl(t) : nl(), (e = ft) ? (e = Zm(
          e,
          Vn
        ), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: Xa !== null ? { id: pa, overflow: ma } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, n = xf(e), n.return = t, t.child = n, Ft = t, ft = null)) : e = null, e === null) throw Qa(t);
        return Iu(e) ? t.lanes = 32 : t.lanes = 536870912, null;
      }
      var j = l.children;
      return l = l.fallback, c ? (nl(), c = t.mode, j = no(
        { mode: "hidden", children: j },
        c
      ), l = Hl(
        l,
        c,
        n,
        null
      ), j.return = t, l.return = t, j.sibling = l, t.child = j, l = t.child, l.memoizedState = nu(n), l.childLanes = au(
        e,
        y,
        n
      ), t.memoizedState = tu, Hi(null, l)) : (tl(t), lu(t, j));
    }
    var K = e.memoizedState;
    if (K !== null && (j = K.dehydrated, j !== null)) {
      if (u)
        t.flags & 256 ? (tl(t), t.flags &= -257, t = su(
          e,
          t,
          n
        )) : t.memoizedState !== null ? (nl(), t.child = e.child, t.flags |= 128, t = null) : (nl(), j = l.fallback, c = t.mode, l = no(
          { mode: "visible", children: l.children },
          c
        ), j = Hl(
          j,
          c,
          n,
          null
        ), j.flags |= 2, l.return = t, j.return = t, l.sibling = j, t.child = l, Xl(
          t,
          e.child,
          null,
          n
        ), l = t.child, l.memoizedState = nu(n), l.childLanes = au(
          e,
          y,
          n
        ), t.memoizedState = tu, t = Hi(null, l));
      else if (tl(t), Iu(j)) {
        if (y = j.nextSibling && j.nextSibling.dataset, y) var ne = y.dgst;
        y = ne, l = Error(o(419)), l.stack = "", l.digest = y, _i({ value: l, source: null, stack: null }), t = su(
          e,
          t,
          n
        );
      } else if (Ot || _s(e, t, n, !1), y = (n & e.childLanes) !== 0, Ot || y) {
        if (y = rt, y !== null && (l = wr(y, n), l !== 0 && l !== K.retryLane))
          throw K.retryLane = l, ql(e, l), yn(y, e, l), Wc;
        Bu(j) || fo(), t = su(
          e,
          t,
          n
        );
      } else
        Bu(j) ? (t.flags |= 192, t.child = e.child, t = null) : (e = K.treeContext, ft = $n(
          j.nextSibling
        ), Ft = t, Ve = !0, Za = null, Vn = !1, e !== null && wf(t, e), t = lu(
          t,
          l.children
        ), t.flags |= 4096);
      return t;
    }
    return c ? (nl(), j = l.fallback, c = t.mode, K = e.child, ne = K.sibling, l = xa(K, {
      mode: "hidden",
      children: l.children
    }), l.subtreeFlags = K.subtreeFlags & 65011712, ne !== null ? j = xa(
      ne,
      j
    ) : (j = Hl(
      j,
      c,
      n,
      null
    ), j.flags |= 2), j.return = t, l.return = t, l.sibling = j, t.child = l, Hi(null, l), l = t.child, j = e.child.memoizedState, j === null ? j = nu(n) : (c = j.cachePool, c !== null ? (K = Rt._currentValue, c = c.parent !== K ? { parent: K, pool: K } : c) : c = _f(), j = {
      baseLanes: j.baseLanes | n,
      cachePool: c
    }), l.memoizedState = j, l.childLanes = au(
      e,
      y,
      n
    ), t.memoizedState = tu, Hi(e.child, l)) : (tl(t), n = e.child, e = n.sibling, n = xa(n, {
      mode: "visible",
      children: l.children
    }), n.return = t, n.sibling = null, e !== null && (y = t.deletions, y === null ? (t.deletions = [e], t.flags |= 16) : y.push(e)), t.child = n, t.memoizedState = null, n);
  }
  function lu(e, t) {
    return t = no(
      { mode: "visible", children: t },
      e.mode
    ), t.return = e, e.child = t;
  }
  function no(e, t) {
    return e = En(22, e, null, t), e.lanes = 0, e;
  }
  function su(e, t, n) {
    return Xl(t, e.child, null, n), e = lu(
      t,
      t.pendingProps.children
    ), e.flags |= 2, t.memoizedState = null, e;
  }
  function Gp(e, t, n) {
    e.lanes |= t;
    var l = e.alternate;
    l !== null && (l.lanes |= t), xc(e.return, t, n);
  }
  function iu(e, t, n, l, c, u) {
    var y = e.memoizedState;
    y === null ? e.memoizedState = {
      isBackwards: t,
      rendering: null,
      renderingStartTime: 0,
      last: l,
      tail: n,
      tailMode: c,
      treeForkCount: u
    } : (y.isBackwards = t, y.rendering = null, y.renderingStartTime = 0, y.last = l, y.tail = n, y.tailMode = c, y.treeForkCount = u);
  }
  function Kp(e, t, n) {
    var l = t.pendingProps, c = l.revealOrder, u = l.tail;
    l = l.children;
    var y = Tt.current, j = (y & 2) !== 0;
    if (j ? (y = y & 1 | 2, t.flags |= 128) : y &= 1, J(Tt, y), Wt(e, t, l, n), l = Ve ? Ti : 0, !j && e !== null && (e.flags & 128) !== 0)
      e: for (e = t.child; e !== null; ) {
        if (e.tag === 13)
          e.memoizedState !== null && Gp(e, n, t);
        else if (e.tag === 19)
          Gp(e, n, t);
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
          e = n.alternate, e !== null && Vr(e) === null && (c = n), n = n.sibling;
        n = c, n === null ? (c = t.child, t.child = null) : (c = n.sibling, n.sibling = null), iu(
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
          if (e = c.alternate, e !== null && Vr(e) === null) {
            t.child = c;
            break;
          }
          e = c.sibling, c.sibling = n, n = c, c = e;
        }
        iu(
          t,
          !0,
          n,
          null,
          u,
          l
        );
        break;
      case "together":
        iu(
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
  function Ea(e, t, n) {
    if (e !== null && (t.dependencies = e.dependencies), sl |= t.lanes, (n & t.childLanes) === 0)
      if (e !== null) {
        if (_s(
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
      for (e = t.child, n = xa(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null; )
        e = e.sibling, n = n.sibling = xa(e, e.pendingProps), n.return = t;
      n.sibling = null;
    }
    return t.child;
  }
  function ru(e, t) {
    return (e.lanes & t) !== 0 ? !0 : (e = e.dependencies, !!(e !== null && zr(e)));
  }
  function db(e, t, n) {
    switch (t.tag) {
      case 3:
        le(t, t.stateNode.containerInfo), Fa(t, Rt, e.memoizedState.cache), Gl();
        break;
      case 27:
      case 5:
        Ge(t);
        break;
      case 4:
        le(t, t.stateNode.containerInfo);
        break;
      case 10:
        Fa(
          t,
          t.type,
          t.memoizedProps.value
        );
        break;
      case 31:
        if (t.memoizedState !== null)
          return t.flags |= 128, Rc(t), null;
        break;
      case 13:
        var l = t.memoizedState;
        if (l !== null)
          return l.dehydrated !== null ? (tl(t), t.flags |= 128, null) : (n & t.child.childLanes) !== 0 ? Hp(e, t, n) : (tl(t), e = Ea(
            e,
            t,
            n
          ), e !== null ? e.sibling : null);
        tl(t);
        break;
      case 19:
        var c = (e.flags & 128) !== 0;
        if (l = (n & t.childLanes) !== 0, l || (_s(
          e,
          t,
          n,
          !1
        ), l = (n & t.childLanes) !== 0), c) {
          if (l)
            return Kp(
              e,
              t,
              n
            );
          t.flags |= 128;
        }
        if (c = t.memoizedState, c !== null && (c.rendering = null, c.tail = null, c.lastEffect = null), J(Tt, Tt.current), l) break;
        return null;
      case 22:
        return t.lanes = 0, Lp(
          e,
          t,
          n,
          t.pendingProps
        );
      case 24:
        Fa(t, Rt, e.memoizedState.cache);
    }
    return Ea(e, t, n);
  }
  function Vp(e, t, n) {
    if (e !== null)
      if (e.memoizedProps !== t.pendingProps)
        Ot = !0;
      else {
        if (!ru(e, n) && (t.flags & 128) === 0)
          return Ot = !1, db(
            e,
            t,
            n
          );
        Ot = (e.flags & 131072) !== 0;
      }
    else
      Ot = !1, Ve && (t.flags & 1048576) !== 0 && Sf(t, Ti, t.index);
    switch (t.lanes = 0, t.tag) {
      case 16:
        e: {
          var l = t.pendingProps;
          if (e = $l(t.elementType), t.type = e, typeof e == "function")
            fc(e) ? (l = Ql(e, l), t.tag = 1, t = Ip(
              null,
              t,
              e,
              l,
              n
            )) : (t.tag = 0, t = eu(
              null,
              t,
              e,
              l,
              n
            ));
          else {
            if (e != null) {
              var c = e.$$typeof;
              if (c === _) {
                t.tag = 11, t = Rp(
                  null,
                  t,
                  e,
                  l,
                  n
                );
                break e;
              } else if (c === C) {
                t.tag = 14, t = Mp(
                  null,
                  t,
                  e,
                  l,
                  n
                );
                break e;
              }
            }
            throw t = D(e) || e, Error(o(306, t, ""));
          }
        }
        return t;
      case 0:
        return eu(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 1:
        return l = t.type, c = Ql(
          l,
          t.pendingProps
        ), Ip(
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
          c = u.element, Ac(e, t), zi(t, l, null, n);
          var y = t.memoizedState;
          if (l = y.cache, Fa(t, Rt, l), l !== u.cache && kc(
            t,
            [Rt],
            n,
            !0
          ), Li(), l = y.element, u.isDehydrated)
            if (u = {
              element: l,
              isDehydrated: !1,
              cache: y.cache
            }, t.updateQueue.baseState = u, t.memoizedState = u, t.flags & 256) {
              t = qp(
                e,
                t,
                l,
                n
              );
              break e;
            } else if (l !== c) {
              c = Hn(
                Error(o(424)),
                t
              ), _i(c), t = qp(
                e,
                t,
                l,
                n
              );
              break e;
            } else
              for (e = t.stateNode.containerInfo, e.nodeType === 9 ? e = e.body : e = e.nodeName === "HTML" ? e.ownerDocument.body : e, ft = $n(e.firstChild), Ft = t, Ve = !0, Za = null, Vn = !0, n = Lf(
                t,
                null,
                l,
                n
              ), t.child = n; n; )
                n.flags = n.flags & -3 | 4096, n = n.sibling;
          else {
            if (Gl(), l === c) {
              t = Ea(
                e,
                t,
                n
              );
              break e;
            }
            Wt(e, t, l, n);
          }
          t = t.child;
        }
        return t;
      case 26:
        return to(e, t), e === null ? (n = th(
          t.type,
          null,
          t.pendingProps,
          null
        )) ? t.memoizedState = n : Ve || (n = t.type, e = t.pendingProps, l = vo(
          fe.current
        ).createElement(n), l[kt] = t, l[Xt] = e, en(l, n, e), At(l), t.stateNode = l) : t.memoizedState = th(
          t.type,
          e.memoizedProps,
          t.pendingProps,
          e.memoizedState
        ), null;
      case 27:
        return Ge(t), e === null && Ve && (l = t.stateNode = Jm(
          t.type,
          t.pendingProps,
          fe.current
        ), Ft = t, Vn = !0, c = ft, ul(t.type) ? (qu = c, ft = $n(l.firstChild)) : ft = c), Wt(
          e,
          t,
          t.pendingProps.children,
          n
        ), to(e, t), e === null && (t.flags |= 4194304), t.child;
      case 5:
        return e === null && Ve && ((c = l = ft) && (l = Hb(
          l,
          t.type,
          t.pendingProps,
          Vn
        ), l !== null ? (t.stateNode = l, Ft = t, ft = $n(l.firstChild), Vn = !1, c = !0) : c = !1), c || Qa(t)), Ge(t), c = t.type, u = t.pendingProps, y = e !== null ? e.memoizedProps : null, l = u.children, Lu(c, u) ? l = null : y !== null && Lu(c, y) && (t.flags |= 32), t.memoizedState !== null && (c = Oc(
          e,
          t,
          nb,
          null,
          null,
          n
        ), nr._currentValue = c), to(e, t), Wt(e, t, l, n), t.child;
      case 6:
        return e === null && Ve && ((e = n = ft) && (n = Gb(
          n,
          t.pendingProps,
          Vn
        ), n !== null ? (t.stateNode = n, Ft = t, ft = null, e = !0) : e = !1), e || Qa(t)), null;
      case 13:
        return Hp(e, t, n);
      case 4:
        return le(
          t,
          t.stateNode.containerInfo
        ), l = t.pendingProps, e === null ? t.child = Xl(
          t,
          null,
          l,
          n
        ) : Wt(e, t, l, n), t.child;
      case 11:
        return Rp(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 7:
        return Wt(
          e,
          t,
          t.pendingProps,
          n
        ), t.child;
      case 8:
        return Wt(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 12:
        return Wt(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 10:
        return l = t.pendingProps, Fa(t, t.type, l.value), Wt(e, t, l.children, n), t.child;
      case 9:
        return c = t.type._context, l = t.pendingProps.children, Vl(t), c = Jt(c), l = l(c), t.flags |= 1, Wt(e, t, l, n), t.child;
      case 14:
        return Mp(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 15:
        return Op(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 19:
        return Kp(e, t, n);
      case 31:
        return ub(e, t, n);
      case 22:
        return Lp(
          e,
          t,
          n,
          t.pendingProps
        );
      case 24:
        return Vl(t), l = Jt(Rt), e === null ? (c = jc(), c === null && (c = rt, u = Sc(), c.pooledCache = u, u.refCount++, u !== null && (c.pooledCacheLanes |= n), c = u), t.memoizedState = { parent: l, cache: c }, Ec(t), Fa(t, Rt, c)) : ((e.lanes & n) !== 0 && (Ac(e, t), zi(t, null, null, n), Li()), c = e.memoizedState, u = t.memoizedState, c.parent !== l ? (c = { parent: l, cache: l }, t.memoizedState = c, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = c), Fa(t, Rt, l)) : (l = u.cache, Fa(t, Rt, l), l !== c.cache && kc(
          t,
          [Rt],
          n,
          !0
        ))), Wt(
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
  function Aa(e) {
    e.flags |= 4;
  }
  function ou(e, t, n, l, c) {
    if ((t = (e.mode & 32) !== 0) && (t = !1), t) {
      if (e.flags |= 16777216, (c & 335544128) === c)
        if (e.stateNode.complete) e.flags |= 8192;
        else if (ym()) e.flags |= 8192;
        else
          throw Pl = qr, Nc;
    } else e.flags &= -16777217;
  }
  function Yp(e, t) {
    if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0)
      e.flags &= -16777217;
    else if (e.flags |= 16777216, !ih(t))
      if (ym()) e.flags |= 8192;
      else
        throw Pl = qr, Nc;
  }
  function ao(e, t) {
    t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag !== 22 ? na() : 536870912, e.lanes |= t, Hs |= t);
  }
  function Gi(e, t) {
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
  function pt(e) {
    var t = e.alternate !== null && e.alternate.child === e.child, n = 0, l = 0;
    if (t)
      for (var c = e.child; c !== null; )
        n |= c.lanes | c.childLanes, l |= c.subtreeFlags & 65011712, l |= c.flags & 65011712, c.return = e, c = c.sibling;
    else
      for (c = e.child; c !== null; )
        n |= c.lanes | c.childLanes, l |= c.subtreeFlags, l |= c.flags, c.return = e, c = c.sibling;
    return e.subtreeFlags |= l, e.childLanes = n, t;
  }
  function fb(e, t, n) {
    var l = t.pendingProps;
    switch (gc(t), t.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return pt(t), null;
      case 1:
        return pt(t), null;
      case 3:
        return n = t.stateNode, l = null, e !== null && (l = e.memoizedState.cache), t.memoizedState.cache !== l && (t.flags |= 2048), wa(Rt), Se(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (Ts(t) ? Aa(t) : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, bc())), pt(t), null;
      case 26:
        var c = t.type, u = t.memoizedState;
        return e === null ? (Aa(t), u !== null ? (pt(t), Yp(t, u)) : (pt(t), ou(
          t,
          c,
          null,
          l,
          n
        ))) : u ? u !== e.memoizedState ? (Aa(t), pt(t), Yp(t, u)) : (pt(t), t.flags &= -16777217) : (e = e.memoizedProps, e !== l && Aa(t), pt(t), ou(
          t,
          c,
          e,
          l,
          n
        )), null;
      case 27:
        if (ze(t), n = fe.current, c = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== l && Aa(t);
        else {
          if (!l) {
            if (t.stateNode === null)
              throw Error(o(166));
            return pt(t), null;
          }
          e = te.current, Ts(t) ? jf(t) : (e = Jm(c, l, n), t.stateNode = e, Aa(t));
        }
        return pt(t), null;
      case 5:
        if (ze(t), c = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== l && Aa(t);
        else {
          if (!l) {
            if (t.stateNode === null)
              throw Error(o(166));
            return pt(t), null;
          }
          if (u = te.current, Ts(t))
            jf(t);
          else {
            var y = vo(
              fe.current
            );
            switch (u) {
              case 1:
                u = y.createElementNS(
                  "http://www.w3.org/2000/svg",
                  c
                );
                break;
              case 2:
                u = y.createElementNS(
                  "http://www.w3.org/1998/Math/MathML",
                  c
                );
                break;
              default:
                switch (c) {
                  case "svg":
                    u = y.createElementNS(
                      "http://www.w3.org/2000/svg",
                      c
                    );
                    break;
                  case "math":
                    u = y.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      c
                    );
                    break;
                  case "script":
                    u = y.createElement("div"), u.innerHTML = "<script><\/script>", u = u.removeChild(
                      u.firstChild
                    );
                    break;
                  case "select":
                    u = typeof l.is == "string" ? y.createElement("select", {
                      is: l.is
                    }) : y.createElement("select"), l.multiple ? u.multiple = !0 : l.size && (u.size = l.size);
                    break;
                  default:
                    u = typeof l.is == "string" ? y.createElement(c, { is: l.is }) : y.createElement(c);
                }
            }
            u[kt] = t, u[Xt] = l;
            e: for (y = t.child; y !== null; ) {
              if (y.tag === 5 || y.tag === 6)
                u.appendChild(y.stateNode);
              else if (y.tag !== 4 && y.tag !== 27 && y.child !== null) {
                y.child.return = y, y = y.child;
                continue;
              }
              if (y === t) break e;
              for (; y.sibling === null; ) {
                if (y.return === null || y.return === t)
                  break e;
                y = y.return;
              }
              y.sibling.return = y.return, y = y.sibling;
            }
            t.stateNode = u;
            e: switch (en(u, c, l), c) {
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
            l && Aa(t);
          }
        }
        return pt(t), ou(
          t,
          t.type,
          e === null ? null : e.memoizedProps,
          t.pendingProps,
          n
        ), null;
      case 6:
        if (e && t.stateNode != null)
          e.memoizedProps !== l && Aa(t);
        else {
          if (typeof l != "string" && t.stateNode === null)
            throw Error(o(166));
          if (e = fe.current, Ts(t)) {
            if (e = t.stateNode, n = t.memoizedProps, l = null, c = Ft, c !== null)
              switch (c.tag) {
                case 27:
                case 5:
                  l = c.memoizedProps;
              }
            e[kt] = t, e = !!(e.nodeValue === n || l !== null && l.suppressHydrationWarning === !0 || Hm(e.nodeValue, n)), e || Qa(t, !0);
          } else
            e = vo(e).createTextNode(
              l
            ), e[kt] = t, t.stateNode = e;
        }
        return pt(t), null;
      case 31:
        if (n = t.memoizedState, e === null || e.memoizedState !== null) {
          if (l = Ts(t), n !== null) {
            if (e === null) {
              if (!l) throw Error(o(318));
              if (e = t.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(557));
              e[kt] = t;
            } else
              Gl(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            pt(t), e = !1;
          } else
            n = bc(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
          if (!e)
            return t.flags & 256 ? (Tn(t), t) : (Tn(t), null);
          if ((t.flags & 128) !== 0)
            throw Error(o(558));
        }
        return pt(t), null;
      case 13:
        if (l = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (c = Ts(t), l !== null && l.dehydrated !== null) {
            if (e === null) {
              if (!c) throw Error(o(318));
              if (c = t.memoizedState, c = c !== null ? c.dehydrated : null, !c) throw Error(o(317));
              c[kt] = t;
            } else
              Gl(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            pt(t), c = !1;
          } else
            c = bc(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = c), c = !0;
          if (!c)
            return t.flags & 256 ? (Tn(t), t) : (Tn(t), null);
        }
        return Tn(t), (t.flags & 128) !== 0 ? (t.lanes = n, t) : (n = l !== null, e = e !== null && e.memoizedState !== null, n && (l = t.child, c = null, l.alternate !== null && l.alternate.memoizedState !== null && l.alternate.memoizedState.cachePool !== null && (c = l.alternate.memoizedState.cachePool.pool), u = null, l.memoizedState !== null && l.memoizedState.cachePool !== null && (u = l.memoizedState.cachePool.pool), u !== c && (l.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), ao(t, t.updateQueue), pt(t), null);
      case 4:
        return Se(), e === null && Cu(t.stateNode.containerInfo), pt(t), null;
      case 10:
        return wa(t.type), pt(t), null;
      case 19:
        if (Z(Tt), l = t.memoizedState, l === null) return pt(t), null;
        if (c = (t.flags & 128) !== 0, u = l.rendering, u === null)
          if (c) Gi(l, !1);
          else {
            if (jt !== 0 || e !== null && (e.flags & 128) !== 0)
              for (e = t.child; e !== null; ) {
                if (u = Vr(e), u !== null) {
                  for (t.flags |= 128, Gi(l, !1), e = u.updateQueue, t.updateQueue = e, ao(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null; )
                    vf(n, e), n = n.sibling;
                  return J(
                    Tt,
                    Tt.current & 1 | 2
                  ), Ve && ka(t, l.treeForkCount), t.child;
                }
                e = e.sibling;
              }
            l.tail !== null && Ct() > oo && (t.flags |= 128, c = !0, Gi(l, !1), t.lanes = 4194304);
          }
        else {
          if (!c)
            if (e = Vr(u), e !== null) {
              if (t.flags |= 128, c = !0, e = e.updateQueue, t.updateQueue = e, ao(t, e), Gi(l, !0), l.tail === null && l.tailMode === "hidden" && !u.alternate && !Ve)
                return pt(t), null;
            } else
              2 * Ct() - l.renderingStartTime > oo && n !== 536870912 && (t.flags |= 128, c = !0, Gi(l, !1), t.lanes = 4194304);
          l.isBackwards ? (u.sibling = t.child, t.child = u) : (e = l.last, e !== null ? e.sibling = u : t.child = u, l.last = u);
        }
        return l.tail !== null ? (e = l.tail, l.rendering = e, l.tail = e.sibling, l.renderingStartTime = Ct(), e.sibling = null, n = Tt.current, J(
          Tt,
          c ? n & 1 | 2 : n & 1
        ), Ve && ka(t, l.treeForkCount), e) : (pt(t), null);
      case 22:
      case 23:
        return Tn(t), Dc(), l = t.memoizedState !== null, e !== null ? e.memoizedState !== null !== l && (t.flags |= 8192) : l && (t.flags |= 8192), l ? (n & 536870912) !== 0 && (t.flags & 128) === 0 && (pt(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : pt(t), n = t.updateQueue, n !== null && ao(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), l = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (l = t.memoizedState.cachePool.pool), l !== n && (t.flags |= 2048), e !== null && Z(Yl), null;
      case 24:
        return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), wa(Rt), pt(t), null;
      case 25:
        return null;
      case 30:
        return null;
    }
    throw Error(o(156, t.tag));
  }
  function pb(e, t) {
    switch (gc(t), t.tag) {
      case 1:
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return wa(Rt), Se(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 26:
      case 27:
      case 5:
        return ze(t), null;
      case 31:
        if (t.memoizedState !== null) {
          if (Tn(t), t.alternate === null)
            throw Error(o(340));
          Gl();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 13:
        if (Tn(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null)
            throw Error(o(340));
          Gl();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return Z(Tt), null;
      case 4:
        return Se(), null;
      case 10:
        return wa(t.type), null;
      case 22:
      case 23:
        return Tn(t), Dc(), e !== null && Z(Yl), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 24:
        return wa(Rt), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function $p(e, t) {
    switch (gc(t), t.tag) {
      case 3:
        wa(Rt), Se();
        break;
      case 26:
      case 27:
      case 5:
        ze(t);
        break;
      case 4:
        Se();
        break;
      case 31:
        t.memoizedState !== null && Tn(t);
        break;
      case 13:
        Tn(t);
        break;
      case 19:
        Z(Tt);
        break;
      case 10:
        wa(t.type);
        break;
      case 22:
      case 23:
        Tn(t), Dc(), e !== null && Z(Yl);
        break;
      case 24:
        wa(Rt);
    }
  }
  function Ki(e, t) {
    try {
      var n = t.updateQueue, l = n !== null ? n.lastEffect : null;
      if (l !== null) {
        var c = l.next;
        n = c;
        do {
          if ((n.tag & e) === e) {
            l = void 0;
            var u = n.create, y = n.inst;
            l = u(), y.destroy = l;
          }
          n = n.next;
        } while (n !== c);
      }
    } catch (j) {
      We(t, t.return, j);
    }
  }
  function al(e, t, n) {
    try {
      var l = t.updateQueue, c = l !== null ? l.lastEffect : null;
      if (c !== null) {
        var u = c.next;
        l = u;
        do {
          if ((l.tag & e) === e) {
            var y = l.inst, j = y.destroy;
            if (j !== void 0) {
              y.destroy = void 0, c = t;
              var K = n, ne = j;
              try {
                ne();
              } catch (oe) {
                We(
                  c,
                  K,
                  oe
                );
              }
            }
          }
          l = l.next;
        } while (l !== u);
      }
    } catch (oe) {
      We(t, t.return, oe);
    }
  }
  function Pp(e) {
    var t = e.updateQueue;
    if (t !== null) {
      var n = e.stateNode;
      try {
        Uf(t, n);
      } catch (l) {
        We(e, e.return, l);
      }
    }
  }
  function Xp(e, t, n) {
    n.props = Ql(
      e.type,
      e.memoizedProps
    ), n.state = e.memoizedState;
    try {
      n.componentWillUnmount();
    } catch (l) {
      We(e, t, l);
    }
  }
  function Vi(e, t) {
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
      We(e, t, c);
    }
  }
  function ha(e, t) {
    var n = e.ref, l = e.refCleanup;
    if (n !== null)
      if (typeof l == "function")
        try {
          l();
        } catch (c) {
          We(e, t, c);
        } finally {
          e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
        }
      else if (typeof n == "function")
        try {
          n(null);
        } catch (c) {
          We(e, t, c);
        }
      else n.current = null;
  }
  function Zp(e) {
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
      We(e, e.return, c);
    }
  }
  function cu(e, t, n) {
    try {
      var l = e.stateNode;
      Lb(l, e.type, n, t), l[Xt] = t;
    } catch (c) {
      We(e, e.return, c);
    }
  }
  function Qp(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && ul(e.type) || e.tag === 4;
  }
  function uu(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || Qp(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.tag === 27 && ul(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function du(e, t, n) {
    var l = e.tag;
    if (l === 5 || l === 6)
      e = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(e, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, t.appendChild(e), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = kn));
    else if (l !== 4 && (l === 27 && ul(e.type) && (n = e.stateNode, t = null), e = e.child, e !== null))
      for (du(e, t, n), e = e.sibling; e !== null; )
        du(e, t, n), e = e.sibling;
  }
  function lo(e, t, n) {
    var l = e.tag;
    if (l === 5 || l === 6)
      e = e.stateNode, t ? n.insertBefore(e, t) : n.appendChild(e);
    else if (l !== 4 && (l === 27 && ul(e.type) && (n = e.stateNode), e = e.child, e !== null))
      for (lo(e, t, n), e = e.sibling; e !== null; )
        lo(e, t, n), e = e.sibling;
  }
  function Fp(e) {
    var t = e.stateNode, n = e.memoizedProps;
    try {
      for (var l = e.type, c = t.attributes; c.length; )
        t.removeAttributeNode(c[0]);
      en(t, l, n), t[kt] = e, t[Xt] = n;
    } catch (u) {
      We(e, e.return, u);
    }
  }
  var Ta = !1, Lt = !1, fu = !1, Jp = typeof WeakSet == "function" ? WeakSet : Set, Pt = null;
  function mb(e, t) {
    if (e = e.containerInfo, Mu = Eo, e = uf(e), sc(e)) {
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
            var y = 0, j = -1, K = -1, ne = 0, oe = 0, de = e, ae = null;
            t: for (; ; ) {
              for (var se; de !== n || c !== 0 && de.nodeType !== 3 || (j = y + c), de !== u || l !== 0 && de.nodeType !== 3 || (K = y + l), de.nodeType === 3 && (y += de.nodeValue.length), (se = de.firstChild) !== null; )
                ae = de, de = se;
              for (; ; ) {
                if (de === e) break t;
                if (ae === n && ++ne === c && (j = y), ae === u && ++oe === l && (K = y), (se = de.nextSibling) !== null) break;
                de = ae, ae = de.parentNode;
              }
              de = se;
            }
            n = j === -1 || K === -1 ? null : { start: j, end: K };
          } else n = null;
        }
      n = n || { start: 0, end: 0 };
    } else n = null;
    for (Ou = { focusedElem: e, selectionRange: n }, Eo = !1, Pt = t; Pt !== null; )
      if (t = Pt, e = t.child, (t.subtreeFlags & 1028) !== 0 && e !== null)
        e.return = t, Pt = e;
      else
        for (; Pt !== null; ) {
          switch (t = Pt, u = t.alternate, e = t.flags, t.tag) {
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
                  var xe = Ql(
                    n.type,
                    c
                  );
                  e = l.getSnapshotBeforeUpdate(
                    xe,
                    u
                  ), l.__reactInternalSnapshotBeforeUpdate = e;
                } catch (Ae) {
                  We(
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
                  Uu(e);
                else if (n === 1)
                  switch (e.nodeName) {
                    case "HEAD":
                    case "HTML":
                    case "BODY":
                      Uu(e);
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
            e.return = t.return, Pt = e;
            break;
          }
          Pt = t.return;
        }
  }
  function Wp(e, t, n) {
    var l = n.flags;
    switch (n.tag) {
      case 0:
      case 11:
      case 15:
        Ca(e, n), l & 4 && Ki(5, n);
        break;
      case 1:
        if (Ca(e, n), l & 4)
          if (e = n.stateNode, t === null)
            try {
              e.componentDidMount();
            } catch (y) {
              We(n, n.return, y);
            }
          else {
            var c = Ql(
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
            } catch (y) {
              We(
                n,
                n.return,
                y
              );
            }
          }
        l & 64 && Pp(n), l & 512 && Vi(n, n.return);
        break;
      case 3:
        if (Ca(e, n), l & 64 && (e = n.updateQueue, e !== null)) {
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
            Uf(e, t);
          } catch (y) {
            We(n, n.return, y);
          }
        }
        break;
      case 27:
        t === null && l & 4 && Fp(n);
      case 26:
      case 5:
        Ca(e, n), t === null && l & 4 && Zp(n), l & 512 && Vi(n, n.return);
        break;
      case 12:
        Ca(e, n);
        break;
      case 31:
        Ca(e, n), l & 4 && nm(e, n);
        break;
      case 13:
        Ca(e, n), l & 4 && am(e, n), l & 64 && (e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null && (n = wb.bind(
          null,
          n
        ), Kb(e, n))));
        break;
      case 22:
        if (l = n.memoizedState !== null || Ta, !l) {
          t = t !== null && t.memoizedState !== null || Lt, c = Ta;
          var u = Lt;
          Ta = l, (Lt = t) && !u ? Da(
            e,
            n,
            (n.subtreeFlags & 8772) !== 0
          ) : Ca(e, n), Ta = c, Lt = u;
        }
        break;
      case 30:
        break;
      default:
        Ca(e, n);
    }
  }
  function em(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, em(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && sa(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  var yt = null, pn = !1;
  function _a(e, t, n) {
    for (n = n.child; n !== null; )
      tm(e, t, n), n = n.sibling;
  }
  function tm(e, t, n) {
    if (ut && typeof ut.onCommitFiberUnmount == "function")
      try {
        ut.onCommitFiberUnmount(Nt, n);
      } catch {
      }
    switch (n.tag) {
      case 26:
        Lt || ha(n, t), _a(
          e,
          t,
          n
        ), n.memoizedState ? n.memoizedState.count-- : n.stateNode && (n = n.stateNode, n.parentNode.removeChild(n));
        break;
      case 27:
        Lt || ha(n, t);
        var l = yt, c = pn;
        ul(n.type) && (yt = n.stateNode, pn = !1), _a(
          e,
          t,
          n
        ), Wi(n.stateNode), yt = l, pn = c;
        break;
      case 5:
        Lt || ha(n, t);
      case 6:
        if (l = yt, c = pn, yt = null, _a(
          e,
          t,
          n
        ), yt = l, pn = c, yt !== null)
          if (pn)
            try {
              (yt.nodeType === 9 ? yt.body : yt.nodeName === "HTML" ? yt.ownerDocument.body : yt).removeChild(n.stateNode);
            } catch (u) {
              We(
                n,
                t,
                u
              );
            }
          else
            try {
              yt.removeChild(n.stateNode);
            } catch (u) {
              We(
                n,
                t,
                u
              );
            }
        break;
      case 18:
        yt !== null && (pn ? (e = yt, Pm(
          e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e,
          n.stateNode
        ), Zs(e)) : Pm(yt, n.stateNode));
        break;
      case 4:
        l = yt, c = pn, yt = n.stateNode.containerInfo, pn = !0, _a(
          e,
          t,
          n
        ), yt = l, pn = c;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        al(2, n, t), Lt || al(4, n, t), _a(
          e,
          t,
          n
        );
        break;
      case 1:
        Lt || (ha(n, t), l = n.stateNode, typeof l.componentWillUnmount == "function" && Xp(
          n,
          t,
          l
        )), _a(
          e,
          t,
          n
        );
        break;
      case 21:
        _a(
          e,
          t,
          n
        );
        break;
      case 22:
        Lt = (l = Lt) || n.memoizedState !== null, _a(
          e,
          t,
          n
        ), Lt = l;
        break;
      default:
        _a(
          e,
          t,
          n
        );
    }
  }
  function nm(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
      e = e.dehydrated;
      try {
        Zs(e);
      } catch (n) {
        We(t, t.return, n);
      }
    }
  }
  function am(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null))))
      try {
        Zs(e);
      } catch (n) {
        We(t, t.return, n);
      }
  }
  function hb(e) {
    switch (e.tag) {
      case 31:
      case 13:
      case 19:
        var t = e.stateNode;
        return t === null && (t = e.stateNode = new Jp()), t;
      case 22:
        return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new Jp()), t;
      default:
        throw Error(o(435, e.tag));
    }
  }
  function so(e, t) {
    var n = hb(e);
    t.forEach(function(l) {
      if (!n.has(l)) {
        n.add(l);
        var c = jb.bind(null, e, l);
        l.then(c, c);
      }
    });
  }
  function mn(e, t) {
    var n = t.deletions;
    if (n !== null)
      for (var l = 0; l < n.length; l++) {
        var c = n[l], u = e, y = t, j = y;
        e: for (; j !== null; ) {
          switch (j.tag) {
            case 27:
              if (ul(j.type)) {
                yt = j.stateNode, pn = !1;
                break e;
              }
              break;
            case 5:
              yt = j.stateNode, pn = !1;
              break e;
            case 3:
            case 4:
              yt = j.stateNode.containerInfo, pn = !0;
              break e;
          }
          j = j.return;
        }
        if (yt === null) throw Error(o(160));
        tm(u, y, c), yt = null, pn = !1, u = c.alternate, u !== null && (u.return = null), c.return = null;
      }
    if (t.subtreeFlags & 13886)
      for (t = t.child; t !== null; )
        lm(t, e), t = t.sibling;
  }
  var Jn = null;
  function lm(e, t) {
    var n = e.alternate, l = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        mn(t, e), hn(e), l & 4 && (al(3, e, e.return), Ki(3, e), al(5, e, e.return));
        break;
      case 1:
        mn(t, e), hn(e), l & 512 && (Lt || n === null || ha(n, n.return)), l & 64 && Ta && (e = e.updateQueue, e !== null && (l = e.callbacks, l !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? l : n.concat(l))));
        break;
      case 26:
        var c = Jn;
        if (mn(t, e), hn(e), l & 512 && (Lt || n === null || ha(n, n.return)), l & 4) {
          var u = n !== null ? n.memoizedState : null;
          if (l = e.memoizedState, n === null)
            if (l === null)
              if (e.stateNode === null) {
                e: {
                  l = e.type, n = e.memoizedProps, c = c.ownerDocument || c;
                  t: switch (l) {
                    case "title":
                      u = c.getElementsByTagName("title")[0], (!u || u[_l] || u[kt] || u.namespaceURI === "http://www.w3.org/2000/svg" || u.hasAttribute("itemprop")) && (u = c.createElement(l), c.head.insertBefore(
                        u,
                        c.querySelector("head > title")
                      )), en(u, l, n), u[kt] = e, At(u), l = u;
                      break e;
                    case "link":
                      var y = lh(
                        "link",
                        "href",
                        c
                      ).get(l + (n.href || ""));
                      if (y) {
                        for (var j = 0; j < y.length; j++)
                          if (u = y[j], u.getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && u.getAttribute("rel") === (n.rel == null ? null : n.rel) && u.getAttribute("title") === (n.title == null ? null : n.title) && u.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
                            y.splice(j, 1);
                            break t;
                          }
                      }
                      u = c.createElement(l), en(u, l, n), c.head.appendChild(u);
                      break;
                    case "meta":
                      if (y = lh(
                        "meta",
                        "content",
                        c
                      ).get(l + (n.content || ""))) {
                        for (j = 0; j < y.length; j++)
                          if (u = y[j], u.getAttribute("content") === (n.content == null ? null : "" + n.content) && u.getAttribute("name") === (n.name == null ? null : n.name) && u.getAttribute("property") === (n.property == null ? null : n.property) && u.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && u.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
                            y.splice(j, 1);
                            break t;
                          }
                      }
                      u = c.createElement(l), en(u, l, n), c.head.appendChild(u);
                      break;
                    default:
                      throw Error(o(468, l));
                  }
                  u[kt] = e, At(u), l = u;
                }
                e.stateNode = l;
              } else
                sh(
                  c,
                  e.type,
                  e.stateNode
                );
            else
              e.stateNode = ah(
                c,
                l,
                e.memoizedProps
              );
          else
            u !== l ? (u === null ? n.stateNode !== null && (n = n.stateNode, n.parentNode.removeChild(n)) : u.count--, l === null ? sh(
              c,
              e.type,
              e.stateNode
            ) : ah(
              c,
              l,
              e.memoizedProps
            )) : l === null && e.stateNode !== null && cu(
              e,
              e.memoizedProps,
              n.memoizedProps
            );
        }
        break;
      case 27:
        mn(t, e), hn(e), l & 512 && (Lt || n === null || ha(n, n.return)), n !== null && l & 4 && cu(
          e,
          e.memoizedProps,
          n.memoizedProps
        );
        break;
      case 5:
        if (mn(t, e), hn(e), l & 512 && (Lt || n === null || ha(n, n.return)), e.flags & 32) {
          c = e.stateNode;
          try {
            xn(c, "");
          } catch (xe) {
            We(e, e.return, xe);
          }
        }
        l & 4 && e.stateNode != null && (c = e.memoizedProps, cu(
          e,
          c,
          n !== null ? n.memoizedProps : c
        )), l & 1024 && (fu = !0);
        break;
      case 6:
        if (mn(t, e), hn(e), l & 4) {
          if (e.stateNode === null)
            throw Error(o(162));
          l = e.memoizedProps, n = e.stateNode;
          try {
            n.nodeValue = l;
          } catch (xe) {
            We(e, e.return, xe);
          }
        }
        break;
      case 3:
        if (So = null, c = Jn, Jn = xo(t.containerInfo), mn(t, e), Jn = c, hn(e), l & 4 && n !== null && n.memoizedState.isDehydrated)
          try {
            Zs(t.containerInfo);
          } catch (xe) {
            We(e, e.return, xe);
          }
        fu && (fu = !1, sm(e));
        break;
      case 4:
        l = Jn, Jn = xo(
          e.stateNode.containerInfo
        ), mn(t, e), hn(e), Jn = l;
        break;
      case 12:
        mn(t, e), hn(e);
        break;
      case 31:
        mn(t, e), hn(e), l & 4 && (l = e.updateQueue, l !== null && (e.updateQueue = null, so(e, l)));
        break;
      case 13:
        mn(t, e), hn(e), e.child.flags & 8192 && e.memoizedState !== null != (n !== null && n.memoizedState !== null) && (ro = Ct()), l & 4 && (l = e.updateQueue, l !== null && (e.updateQueue = null, so(e, l)));
        break;
      case 22:
        c = e.memoizedState !== null;
        var K = n !== null && n.memoizedState !== null, ne = Ta, oe = Lt;
        if (Ta = ne || c, Lt = oe || K, mn(t, e), Lt = oe, Ta = ne, hn(e), l & 8192)
          e: for (t = e.stateNode, t._visibility = c ? t._visibility & -2 : t._visibility | 1, c && (n === null || K || Ta || Lt || Fl(e)), n = null, t = e; ; ) {
            if (t.tag === 5 || t.tag === 26) {
              if (n === null) {
                K = n = t;
                try {
                  if (u = K.stateNode, c)
                    y = u.style, typeof y.setProperty == "function" ? y.setProperty("display", "none", "important") : y.display = "none";
                  else {
                    j = K.stateNode;
                    var de = K.memoizedProps.style, ae = de != null && de.hasOwnProperty("display") ? de.display : null;
                    j.style.display = ae == null || typeof ae == "boolean" ? "" : ("" + ae).trim();
                  }
                } catch (xe) {
                  We(K, K.return, xe);
                }
              }
            } else if (t.tag === 6) {
              if (n === null) {
                K = t;
                try {
                  K.stateNode.nodeValue = c ? "" : K.memoizedProps;
                } catch (xe) {
                  We(K, K.return, xe);
                }
              }
            } else if (t.tag === 18) {
              if (n === null) {
                K = t;
                try {
                  var se = K.stateNode;
                  c ? Xm(se, !0) : Xm(K.stateNode, !1);
                } catch (xe) {
                  We(K, K.return, xe);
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
        l & 4 && (l = e.updateQueue, l !== null && (n = l.retryQueue, n !== null && (l.retryQueue = null, so(e, n))));
        break;
      case 19:
        mn(t, e), hn(e), l & 4 && (l = e.updateQueue, l !== null && (e.updateQueue = null, so(e, l)));
        break;
      case 30:
        break;
      case 21:
        break;
      default:
        mn(t, e), hn(e);
    }
  }
  function hn(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        for (var n, l = e.return; l !== null; ) {
          if (Qp(l)) {
            n = l;
            break;
          }
          l = l.return;
        }
        if (n == null) throw Error(o(160));
        switch (n.tag) {
          case 27:
            var c = n.stateNode, u = uu(e);
            lo(e, u, c);
            break;
          case 5:
            var y = n.stateNode;
            n.flags & 32 && (xn(y, ""), n.flags &= -33);
            var j = uu(e);
            lo(e, j, y);
            break;
          case 3:
          case 4:
            var K = n.stateNode.containerInfo, ne = uu(e);
            du(
              e,
              ne,
              K
            );
            break;
          default:
            throw Error(o(161));
        }
      } catch (oe) {
        We(e, e.return, oe);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function sm(e) {
    if (e.subtreeFlags & 1024)
      for (e = e.child; e !== null; ) {
        var t = e;
        sm(t), t.tag === 5 && t.flags & 1024 && t.stateNode.reset(), e = e.sibling;
      }
  }
  function Ca(e, t) {
    if (t.subtreeFlags & 8772)
      for (t = t.child; t !== null; )
        Wp(e, t.alternate, t), t = t.sibling;
  }
  function Fl(e) {
    for (e = e.child; e !== null; ) {
      var t = e;
      switch (t.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          al(4, t, t.return), Fl(t);
          break;
        case 1:
          ha(t, t.return);
          var n = t.stateNode;
          typeof n.componentWillUnmount == "function" && Xp(
            t,
            t.return,
            n
          ), Fl(t);
          break;
        case 27:
          Wi(t.stateNode);
        case 26:
        case 5:
          ha(t, t.return), Fl(t);
          break;
        case 22:
          t.memoizedState === null && Fl(t);
          break;
        case 30:
          Fl(t);
          break;
        default:
          Fl(t);
      }
      e = e.sibling;
    }
  }
  function Da(e, t, n) {
    for (n = n && (t.subtreeFlags & 8772) !== 0, t = t.child; t !== null; ) {
      var l = t.alternate, c = e, u = t, y = u.flags;
      switch (u.tag) {
        case 0:
        case 11:
        case 15:
          Da(
            c,
            u,
            n
          ), Ki(4, u);
          break;
        case 1:
          if (Da(
            c,
            u,
            n
          ), l = u, c = l.stateNode, typeof c.componentDidMount == "function")
            try {
              c.componentDidMount();
            } catch (ne) {
              We(l, l.return, ne);
            }
          if (l = u, c = l.updateQueue, c !== null) {
            var j = l.stateNode;
            try {
              var K = c.shared.hiddenCallbacks;
              if (K !== null)
                for (c.shared.hiddenCallbacks = null, c = 0; c < K.length; c++)
                  zf(K[c], j);
            } catch (ne) {
              We(l, l.return, ne);
            }
          }
          n && y & 64 && Pp(u), Vi(u, u.return);
          break;
        case 27:
          Fp(u);
        case 26:
        case 5:
          Da(
            c,
            u,
            n
          ), n && l === null && y & 4 && Zp(u), Vi(u, u.return);
          break;
        case 12:
          Da(
            c,
            u,
            n
          );
          break;
        case 31:
          Da(
            c,
            u,
            n
          ), n && y & 4 && nm(c, u);
          break;
        case 13:
          Da(
            c,
            u,
            n
          ), n && y & 4 && am(c, u);
          break;
        case 22:
          u.memoizedState === null && Da(
            c,
            u,
            n
          ), Vi(u, u.return);
          break;
        case 30:
          break;
        default:
          Da(
            c,
            u,
            n
          );
      }
      t = t.sibling;
    }
  }
  function pu(e, t) {
    var n = null;
    e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && Ci(n));
  }
  function mu(e, t) {
    e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Ci(e));
  }
  function Wn(e, t, n, l) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; )
        im(
          e,
          t,
          n,
          l
        ), t = t.sibling;
  }
  function im(e, t, n, l) {
    var c = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        Wn(
          e,
          t,
          n,
          l
        ), c & 2048 && Ki(9, t);
        break;
      case 1:
        Wn(
          e,
          t,
          n,
          l
        );
        break;
      case 3:
        Wn(
          e,
          t,
          n,
          l
        ), c & 2048 && (e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Ci(e)));
        break;
      case 12:
        if (c & 2048) {
          Wn(
            e,
            t,
            n,
            l
          ), e = t.stateNode;
          try {
            var u = t.memoizedProps, y = u.id, j = u.onPostCommit;
            typeof j == "function" && j(
              y,
              t.alternate === null ? "mount" : "update",
              e.passiveEffectDuration,
              -0
            );
          } catch (K) {
            We(t, t.return, K);
          }
        } else
          Wn(
            e,
            t,
            n,
            l
          );
        break;
      case 31:
        Wn(
          e,
          t,
          n,
          l
        );
        break;
      case 13:
        Wn(
          e,
          t,
          n,
          l
        );
        break;
      case 23:
        break;
      case 22:
        u = t.stateNode, y = t.alternate, t.memoizedState !== null ? u._visibility & 2 ? Wn(
          e,
          t,
          n,
          l
        ) : Yi(e, t) : u._visibility & 2 ? Wn(
          e,
          t,
          n,
          l
        ) : (u._visibility |= 2, Bs(
          e,
          t,
          n,
          l,
          (t.subtreeFlags & 10256) !== 0 || !1
        )), c & 2048 && pu(y, t);
        break;
      case 24:
        Wn(
          e,
          t,
          n,
          l
        ), c & 2048 && mu(t.alternate, t);
        break;
      default:
        Wn(
          e,
          t,
          n,
          l
        );
    }
  }
  function Bs(e, t, n, l, c) {
    for (c = c && ((t.subtreeFlags & 10256) !== 0 || !1), t = t.child; t !== null; ) {
      var u = e, y = t, j = n, K = l, ne = y.flags;
      switch (y.tag) {
        case 0:
        case 11:
        case 15:
          Bs(
            u,
            y,
            j,
            K,
            c
          ), Ki(8, y);
          break;
        case 23:
          break;
        case 22:
          var oe = y.stateNode;
          y.memoizedState !== null ? oe._visibility & 2 ? Bs(
            u,
            y,
            j,
            K,
            c
          ) : Yi(
            u,
            y
          ) : (oe._visibility |= 2, Bs(
            u,
            y,
            j,
            K,
            c
          )), c && ne & 2048 && pu(
            y.alternate,
            y
          );
          break;
        case 24:
          Bs(
            u,
            y,
            j,
            K,
            c
          ), c && ne & 2048 && mu(y.alternate, y);
          break;
        default:
          Bs(
            u,
            y,
            j,
            K,
            c
          );
      }
      t = t.sibling;
    }
  }
  function Yi(e, t) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; ) {
        var n = e, l = t, c = l.flags;
        switch (l.tag) {
          case 22:
            Yi(n, l), c & 2048 && pu(
              l.alternate,
              l
            );
            break;
          case 24:
            Yi(n, l), c & 2048 && mu(l.alternate, l);
            break;
          default:
            Yi(n, l);
        }
        t = t.sibling;
      }
  }
  var $i = 8192;
  function Is(e, t, n) {
    if (e.subtreeFlags & $i)
      for (e = e.child; e !== null; )
        rm(
          e,
          t,
          n
        ), e = e.sibling;
  }
  function rm(e, t, n) {
    switch (e.tag) {
      case 26:
        Is(
          e,
          t,
          n
        ), e.flags & $i && e.memoizedState !== null && tv(
          n,
          Jn,
          e.memoizedState,
          e.memoizedProps
        );
        break;
      case 5:
        Is(
          e,
          t,
          n
        );
        break;
      case 3:
      case 4:
        var l = Jn;
        Jn = xo(e.stateNode.containerInfo), Is(
          e,
          t,
          n
        ), Jn = l;
        break;
      case 22:
        e.memoizedState === null && (l = e.alternate, l !== null && l.memoizedState !== null ? (l = $i, $i = 16777216, Is(
          e,
          t,
          n
        ), $i = l) : Is(
          e,
          t,
          n
        ));
        break;
      default:
        Is(
          e,
          t,
          n
        );
    }
  }
  function om(e) {
    var t = e.alternate;
    if (t !== null && (e = t.child, e !== null)) {
      t.child = null;
      do
        t = e.sibling, e.sibling = null, e = t;
      while (e !== null);
    }
  }
  function Pi(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var n = 0; n < t.length; n++) {
          var l = t[n];
          Pt = l, um(
            l,
            e
          );
        }
      om(e);
    }
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; )
        cm(e), e = e.sibling;
  }
  function cm(e) {
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        Pi(e), e.flags & 2048 && al(9, e, e.return);
        break;
      case 3:
        Pi(e);
        break;
      case 12:
        Pi(e);
        break;
      case 22:
        var t = e.stateNode;
        e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, io(e)) : Pi(e);
        break;
      default:
        Pi(e);
    }
  }
  function io(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var n = 0; n < t.length; n++) {
          var l = t[n];
          Pt = l, um(
            l,
            e
          );
        }
      om(e);
    }
    for (e = e.child; e !== null; ) {
      switch (t = e, t.tag) {
        case 0:
        case 11:
        case 15:
          al(8, t, t.return), io(t);
          break;
        case 22:
          n = t.stateNode, n._visibility & 2 && (n._visibility &= -3, io(t));
          break;
        default:
          io(t);
      }
      e = e.sibling;
    }
  }
  function um(e, t) {
    for (; Pt !== null; ) {
      var n = Pt;
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          al(8, n, t);
          break;
        case 23:
        case 22:
          if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
            var l = n.memoizedState.cachePool.pool;
            l != null && l.refCount++;
          }
          break;
        case 24:
          Ci(n.memoizedState.cache);
      }
      if (l = n.child, l !== null) l.return = n, Pt = l;
      else
        e: for (n = e; Pt !== null; ) {
          l = Pt;
          var c = l.sibling, u = l.return;
          if (em(l), l === n) {
            Pt = null;
            break e;
          }
          if (c !== null) {
            c.return = u, Pt = c;
            break e;
          }
          Pt = u;
        }
    }
  }
  var gb = {
    getCacheForType: function(e) {
      var t = Jt(Rt), n = t.data.get(e);
      return n === void 0 && (n = e(), t.data.set(e, n)), n;
    },
    cacheSignal: function() {
      return Jt(Rt).controller.signal;
    }
  }, yb = typeof WeakMap == "function" ? WeakMap : Map, Ze = 0, rt = null, Be = null, qe = 0, Je = 0, _n = null, ll = !1, qs = !1, hu = !1, Ra = 0, jt = 0, sl = 0, Jl = 0, gu = 0, Cn = 0, Hs = 0, Xi = null, gn = null, yu = !1, ro = 0, dm = 0, oo = 1 / 0, co = null, il = null, Kt = 0, rl = null, Gs = null, Ma = 0, bu = 0, vu = null, fm = null, Zi = 0, xu = null;
  function Dn() {
    return (Ze & 2) !== 0 && qe !== 0 ? qe & -qe : H.T !== null ? Eu() : jr();
  }
  function pm() {
    if (Cn === 0)
      if ((qe & 536870912) === 0 || Ve) {
        var e = xt;
        xt <<= 1, (xt & 3932160) === 0 && (xt = 262144), Cn = e;
      } else Cn = 536870912;
    return e = An.current, e !== null && (e.flags |= 32), Cn;
  }
  function yn(e, t, n) {
    (e === rt && (Je === 2 || Je === 9) || e.cancelPendingCommit !== null) && (Ks(e, 0), ol(
      e,
      qe,
      Cn,
      !1
    )), dn(e, n), ((Ze & 2) === 0 || e !== rt) && (e === rt && ((Ze & 2) === 0 && (Jl |= n), jt === 4 && ol(
      e,
      qe,
      Cn,
      !1
    )), ga(e));
  }
  function mm(e, t, n) {
    if ((Ze & 6) !== 0) throw Error(o(327));
    var l = !n && (t & 127) === 0 && (t & e.expiredLanes) === 0 || ta(e, t), c = l ? xb(e, t) : Su(e, t, !0), u = l;
    do {
      if (c === 0) {
        qs && !l && ol(e, t, 0, !1);
        break;
      } else {
        if (n = e.current.alternate, u && !bb(n)) {
          c = Su(e, t, !1), u = !1;
          continue;
        }
        if (c === 2) {
          if (u = t, e.errorRecoveryDisabledLanes & u)
            var y = 0;
          else
            y = e.pendingLanes & -536870913, y = y !== 0 ? y : y & 536870912 ? 536870912 : 0;
          if (y !== 0) {
            t = y;
            e: {
              var j = e;
              c = Xi;
              var K = j.current.memoizedState.isDehydrated;
              if (K && (Ks(j, y).flags |= 256), y = Su(
                j,
                y,
                !1
              ), y !== 2) {
                if (hu && !K) {
                  j.errorRecoveryDisabledLanes |= u, Jl |= u, c = 4;
                  break e;
                }
                u = gn, gn = c, u !== null && (gn === null ? gn = u : gn.push.apply(
                  gn,
                  u
                ));
              }
              c = y;
            }
            if (u = !1, c !== 2) continue;
          }
        }
        if (c === 1) {
          Ks(e, 0), ol(e, t, 0, !0);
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
              ol(
                l,
                t,
                Cn,
                !ll
              );
              break e;
            case 2:
              gn = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(o(329));
          }
          if ((t & 62914560) === t && (c = ro + 300 - Ct(), 10 < c)) {
            if (ol(
              l,
              t,
              Cn,
              !ll
            ), qt(l, 0, !0) !== 0) break e;
            Ma = t, l.timeoutHandle = Ym(
              hm.bind(
                null,
                l,
                n,
                gn,
                co,
                yu,
                t,
                Cn,
                Jl,
                Hs,
                ll,
                u,
                "Throttled",
                -0,
                0
              ),
              c
            );
            break e;
          }
          hm(
            l,
            n,
            gn,
            co,
            yu,
            t,
            Cn,
            Jl,
            Hs,
            ll,
            u,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (!0);
    ga(e);
  }
  function hm(e, t, n, l, c, u, y, j, K, ne, oe, de, ae, se) {
    if (e.timeoutHandle = -1, de = t.subtreeFlags, de & 8192 || (de & 16785408) === 16785408) {
      de = {
        stylesheets: null,
        count: 0,
        imgCount: 0,
        imgBytes: 0,
        suspenseyImages: [],
        waitingForImages: !0,
        waitingForViewTransition: !1,
        unsuspend: kn
      }, rm(
        t,
        u,
        de
      );
      var xe = (u & 62914560) === u ? ro - Ct() : (u & 4194048) === u ? dm - Ct() : 0;
      if (xe = nv(
        de,
        xe
      ), xe !== null) {
        Ma = u, e.cancelPendingCommit = xe(
          wm.bind(
            null,
            e,
            t,
            u,
            n,
            l,
            c,
            y,
            j,
            K,
            oe,
            de,
            null,
            ae,
            se
          )
        ), ol(e, u, y, !ne);
        return;
      }
    }
    wm(
      e,
      t,
      u,
      n,
      l,
      c,
      y,
      j,
      K
    );
  }
  function bb(e) {
    for (var t = e; ; ) {
      var n = t.tag;
      if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue, n !== null && (n = n.stores, n !== null)))
        for (var l = 0; l < n.length; l++) {
          var c = n[l], u = c.getSnapshot;
          c = c.value;
          try {
            if (!Nn(u(), c)) return !1;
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
  function ol(e, t, n, l) {
    t &= ~gu, t &= ~Jl, e.suspendedLanes |= t, e.pingedLanes &= ~t, l && (e.warmLanes |= t), l = e.expirationTimes;
    for (var c = t; 0 < c; ) {
      var u = 31 - dt(c), y = 1 << u;
      l[u] = -1, c &= ~y;
    }
    n !== 0 && Ke(e, n, t);
  }
  function uo() {
    return (Ze & 6) === 0 ? (Qi(0), !1) : !0;
  }
  function ku() {
    if (Be !== null) {
      if (Je === 0)
        var e = Be.return;
      else
        e = Be, Sa = Kl = null, Uc(e), Ms = null, Ri = 0, e = Be;
      for (; e !== null; )
        $p(e.alternate, e), e = e.return;
      Be = null;
    }
  }
  function Ks(e, t) {
    var n = e.timeoutHandle;
    n !== -1 && (e.timeoutHandle = -1, Bb(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), Ma = 0, ku(), rt = e, Be = n = xa(e.current, null), qe = t, Je = 0, _n = null, ll = !1, qs = ta(e, t), hu = !1, Hs = Cn = gu = Jl = sl = jt = 0, gn = Xi = null, yu = !1, (t & 8) !== 0 && (t |= t & 32);
    var l = e.entangledLanes;
    if (l !== 0)
      for (e = e.entanglements, l &= t; 0 < l; ) {
        var c = 31 - dt(l), u = 1 << c;
        t |= e[c], l &= ~u;
      }
    return Ra = t, Dr(), n;
  }
  function gm(e, t) {
    Re = null, H.H = qi, t === Rs || t === Ir ? (t = Rf(), Je = 3) : t === Nc ? (t = Rf(), Je = 4) : Je = t === Wc ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, _n = t, Be === null && (jt = 1, Wr(
      e,
      Hn(t, e.current)
    ));
  }
  function ym() {
    var e = An.current;
    return e === null ? !0 : (qe & 4194048) === qe ? Yn === null : (qe & 62914560) === qe || (qe & 536870912) !== 0 ? e === Yn : !1;
  }
  function bm() {
    var e = H.H;
    return H.H = qi, e === null ? qi : e;
  }
  function vm() {
    var e = H.A;
    return H.A = gb, e;
  }
  function fo() {
    jt = 4, ll || (qe & 4194048) !== qe && An.current !== null || (qs = !0), (sl & 134217727) === 0 && (Jl & 134217727) === 0 || rt === null || ol(
      rt,
      qe,
      Cn,
      !1
    );
  }
  function Su(e, t, n) {
    var l = Ze;
    Ze |= 2;
    var c = bm(), u = vm();
    (rt !== e || qe !== t) && (co = null, Ks(e, t)), t = !1;
    var y = jt;
    e: do
      try {
        if (Je !== 0 && Be !== null) {
          var j = Be, K = _n;
          switch (Je) {
            case 8:
              ku(), y = 6;
              break e;
            case 3:
            case 2:
            case 9:
            case 6:
              An.current === null && (t = !0);
              var ne = Je;
              if (Je = 0, _n = null, Vs(e, j, K, ne), n && qs) {
                y = 0;
                break e;
              }
              break;
            default:
              ne = Je, Je = 0, _n = null, Vs(e, j, K, ne);
          }
        }
        vb(), y = jt;
        break;
      } catch (oe) {
        gm(e, oe);
      }
    while (!0);
    return t && e.shellSuspendCounter++, Sa = Kl = null, Ze = l, H.H = c, H.A = u, Be === null && (rt = null, qe = 0, Dr()), y;
  }
  function vb() {
    for (; Be !== null; ) xm(Be);
  }
  function xb(e, t) {
    var n = Ze;
    Ze |= 2;
    var l = bm(), c = vm();
    rt !== e || qe !== t ? (co = null, oo = Ct() + 500, Ks(e, t)) : qs = ta(
      e,
      t
    );
    e: do
      try {
        if (Je !== 0 && Be !== null) {
          t = Be;
          var u = _n;
          t: switch (Je) {
            case 1:
              Je = 0, _n = null, Vs(e, t, u, 1);
              break;
            case 2:
            case 9:
              if (Cf(u)) {
                Je = 0, _n = null, km(t);
                break;
              }
              t = function() {
                Je !== 2 && Je !== 9 || rt !== e || (Je = 7), ga(e);
              }, u.then(t, t);
              break e;
            case 3:
              Je = 7;
              break e;
            case 4:
              Je = 5;
              break e;
            case 7:
              Cf(u) ? (Je = 0, _n = null, km(t)) : (Je = 0, _n = null, Vs(e, t, u, 7));
              break;
            case 5:
              var y = null;
              switch (Be.tag) {
                case 26:
                  y = Be.memoizedState;
                case 5:
                case 27:
                  var j = Be;
                  if (y ? ih(y) : j.stateNode.complete) {
                    Je = 0, _n = null;
                    var K = j.sibling;
                    if (K !== null) Be = K;
                    else {
                      var ne = j.return;
                      ne !== null ? (Be = ne, po(ne)) : Be = null;
                    }
                    break t;
                  }
              }
              Je = 0, _n = null, Vs(e, t, u, 5);
              break;
            case 6:
              Je = 0, _n = null, Vs(e, t, u, 6);
              break;
            case 8:
              ku(), jt = 6;
              break e;
            default:
              throw Error(o(462));
          }
        }
        kb();
        break;
      } catch (oe) {
        gm(e, oe);
      }
    while (!0);
    return Sa = Kl = null, H.H = l, H.A = c, Ze = n, Be !== null ? 0 : (rt = null, qe = 0, Dr(), jt);
  }
  function kb() {
    for (; Be !== null && !tn(); )
      xm(Be);
  }
  function xm(e) {
    var t = Vp(e.alternate, e, Ra);
    e.memoizedProps = e.pendingProps, t === null ? po(e) : Be = t;
  }
  function km(e) {
    var t = e, n = t.alternate;
    switch (t.tag) {
      case 15:
      case 0:
        t = Bp(
          n,
          t,
          t.pendingProps,
          t.type,
          void 0,
          qe
        );
        break;
      case 11:
        t = Bp(
          n,
          t,
          t.pendingProps,
          t.type.render,
          t.ref,
          qe
        );
        break;
      case 5:
        Uc(t);
      default:
        $p(n, t), t = Be = vf(t, Ra), t = Vp(n, t, Ra);
    }
    e.memoizedProps = e.pendingProps, t === null ? po(e) : Be = t;
  }
  function Vs(e, t, n, l) {
    Sa = Kl = null, Uc(t), Ms = null, Ri = 0;
    var c = t.return;
    try {
      if (cb(
        e,
        c,
        t,
        n,
        qe
      )) {
        jt = 1, Wr(
          e,
          Hn(n, e.current)
        ), Be = null;
        return;
      }
    } catch (u) {
      if (c !== null) throw Be = c, u;
      jt = 1, Wr(
        e,
        Hn(n, e.current)
      ), Be = null;
      return;
    }
    t.flags & 32768 ? (Ve || l === 1 ? e = !0 : qs || (qe & 536870912) !== 0 ? e = !1 : (ll = e = !0, (l === 2 || l === 9 || l === 3 || l === 6) && (l = An.current, l !== null && l.tag === 13 && (l.flags |= 16384))), Sm(t, e)) : po(t);
  }
  function po(e) {
    var t = e;
    do {
      if ((t.flags & 32768) !== 0) {
        Sm(
          t,
          ll
        );
        return;
      }
      e = t.return;
      var n = fb(
        t.alternate,
        t,
        Ra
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
    jt === 0 && (jt = 5);
  }
  function Sm(e, t) {
    do {
      var n = pb(e.alternate, e);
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
    jt = 6, Be = null;
  }
  function wm(e, t, n, l, c, u, y, j, K) {
    e.cancelPendingCommit = null;
    do
      mo();
    while (Kt !== 0);
    if ((Ze & 6) !== 0) throw Error(o(327));
    if (t !== null) {
      if (t === e.current) throw Error(o(177));
      if (u = t.lanes | t.childLanes, u |= uc, aa(
        e,
        n,
        u,
        y,
        j,
        K
      ), e === rt && (Be = rt = null, qe = 0), Gs = t, rl = e, Ma = n, bu = u, vu = c, fm = l, (t.subtreeFlags & 10256) !== 0 || (t.flags & 10256) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, Nb(Rn, function() {
        return Tm(), null;
      })) : (e.callbackNode = null, e.callbackPriority = 0), l = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || l) {
        l = H.T, H.T = null, c = I.p, I.p = 2, y = Ze, Ze |= 4;
        try {
          mb(e, t, n);
        } finally {
          Ze = y, I.p = c, H.T = l;
        }
      }
      Kt = 1, jm(), Nm(), Em();
    }
  }
  function jm() {
    if (Kt === 1) {
      Kt = 0;
      var e = rl, t = Gs, n = (t.flags & 13878) !== 0;
      if ((t.subtreeFlags & 13878) !== 0 || n) {
        n = H.T, H.T = null;
        var l = I.p;
        I.p = 2;
        var c = Ze;
        Ze |= 4;
        try {
          lm(t, e);
          var u = Ou, y = uf(e.containerInfo), j = u.focusedElem, K = u.selectionRange;
          if (y !== j && j && j.ownerDocument && cf(
            j.ownerDocument.documentElement,
            j
          )) {
            if (K !== null && sc(j)) {
              var ne = K.start, oe = K.end;
              if (oe === void 0 && (oe = ne), "selectionStart" in j)
                j.selectionStart = ne, j.selectionEnd = Math.min(
                  oe,
                  j.value.length
                );
              else {
                var de = j.ownerDocument || document, ae = de && de.defaultView || window;
                if (ae.getSelection) {
                  var se = ae.getSelection(), xe = j.textContent.length, Ae = Math.min(K.start, xe), lt = K.end === void 0 ? Ae : Math.min(K.end, xe);
                  !se.extend && Ae > lt && (y = lt, lt = Ae, Ae = y);
                  var Q = of(
                    j,
                    Ae
                  ), V = of(
                    j,
                    lt
                  );
                  if (Q && V && (se.rangeCount !== 1 || se.anchorNode !== Q.node || se.anchorOffset !== Q.offset || se.focusNode !== V.node || se.focusOffset !== V.offset)) {
                    var ee = de.createRange();
                    ee.setStart(Q.node, Q.offset), se.removeAllRanges(), Ae > lt ? (se.addRange(ee), se.extend(V.node, V.offset)) : (ee.setEnd(V.node, V.offset), se.addRange(ee));
                  }
                }
              }
            }
            for (de = [], se = j; se = se.parentNode; )
              se.nodeType === 1 && de.push({
                element: se,
                left: se.scrollLeft,
                top: se.scrollTop
              });
            for (typeof j.focus == "function" && j.focus(), j = 0; j < de.length; j++) {
              var ue = de[j];
              ue.element.scrollLeft = ue.left, ue.element.scrollTop = ue.top;
            }
          }
          Eo = !!Mu, Ou = Mu = null;
        } finally {
          Ze = c, I.p = l, H.T = n;
        }
      }
      e.current = t, Kt = 2;
    }
  }
  function Nm() {
    if (Kt === 2) {
      Kt = 0;
      var e = rl, t = Gs, n = (t.flags & 8772) !== 0;
      if ((t.subtreeFlags & 8772) !== 0 || n) {
        n = H.T, H.T = null;
        var l = I.p;
        I.p = 2;
        var c = Ze;
        Ze |= 4;
        try {
          Wp(e, t.alternate, t);
        } finally {
          Ze = c, I.p = l, H.T = n;
        }
      }
      Kt = 3;
    }
  }
  function Em() {
    if (Kt === 4 || Kt === 3) {
      Kt = 0, ln();
      var e = rl, t = Gs, n = Ma, l = fm;
      (t.subtreeFlags & 10256) !== 0 || (t.flags & 10256) !== 0 ? Kt = 5 : (Kt = 0, Gs = rl = null, Am(e, e.pendingLanes));
      var c = e.pendingLanes;
      if (c === 0 && (il = null), On(n), t = t.stateNode, ut && typeof ut.onCommitFiberRoot == "function")
        try {
          ut.onCommitFiberRoot(
            Nt,
            t,
            void 0,
            (t.current.flags & 128) === 128
          );
        } catch {
        }
      if (l !== null) {
        t = H.T, c = I.p, I.p = 2, H.T = null;
        try {
          for (var u = e.onRecoverableError, y = 0; y < l.length; y++) {
            var j = l[y];
            u(j.value, {
              componentStack: j.stack
            });
          }
        } finally {
          H.T = t, I.p = c;
        }
      }
      (Ma & 3) !== 0 && mo(), ga(e), c = e.pendingLanes, (n & 261930) !== 0 && (c & 42) !== 0 ? e === xu ? Zi++ : (Zi = 0, xu = e) : Zi = 0, Qi(0);
    }
  }
  function Am(e, t) {
    (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, Ci(t)));
  }
  function mo() {
    return jm(), Nm(), Em(), Tm();
  }
  function Tm() {
    if (Kt !== 5) return !1;
    var e = rl, t = bu;
    bu = 0;
    var n = On(Ma), l = H.T, c = I.p;
    try {
      I.p = 32 > n ? 32 : n, H.T = null, n = vu, vu = null;
      var u = rl, y = Ma;
      if (Kt = 0, Gs = rl = null, Ma = 0, (Ze & 6) !== 0) throw Error(o(331));
      var j = Ze;
      if (Ze |= 4, cm(u.current), im(
        u,
        u.current,
        y,
        n
      ), Ze = j, Qi(0, !1), ut && typeof ut.onPostCommitFiberRoot == "function")
        try {
          ut.onPostCommitFiberRoot(Nt, u);
        } catch {
        }
      return !0;
    } finally {
      I.p = c, H.T = l, Am(e, t);
    }
  }
  function _m(e, t, n) {
    t = Hn(n, t), t = Jc(e.stateNode, t, 2), e = el(e, t, 2), e !== null && (dn(e, 2), ga(e));
  }
  function We(e, t, n) {
    if (e.tag === 3)
      _m(e, e, n);
    else
      for (; t !== null; ) {
        if (t.tag === 3) {
          _m(
            t,
            e,
            n
          );
          break;
        } else if (t.tag === 1) {
          var l = t.stateNode;
          if (typeof t.type.getDerivedStateFromError == "function" || typeof l.componentDidCatch == "function" && (il === null || !il.has(l))) {
            e = Hn(n, e), n = Cp(2), l = el(t, n, 2), l !== null && (Dp(
              n,
              l,
              t,
              e
            ), dn(l, 2), ga(l));
            break;
          }
        }
        t = t.return;
      }
  }
  function wu(e, t, n) {
    var l = e.pingCache;
    if (l === null) {
      l = e.pingCache = new yb();
      var c = /* @__PURE__ */ new Set();
      l.set(t, c);
    } else
      c = l.get(t), c === void 0 && (c = /* @__PURE__ */ new Set(), l.set(t, c));
    c.has(n) || (hu = !0, c.add(n), e = Sb.bind(null, e, t, n), t.then(e, e));
  }
  function Sb(e, t, n) {
    var l = e.pingCache;
    l !== null && l.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, rt === e && (qe & n) === n && (jt === 4 || jt === 3 && (qe & 62914560) === qe && 300 > Ct() - ro ? (Ze & 2) === 0 && Ks(e, 0) : gu |= n, Hs === qe && (Hs = 0)), ga(e);
  }
  function Cm(e, t) {
    t === 0 && (t = na()), e = ql(e, t), e !== null && (dn(e, t), ga(e));
  }
  function wb(e) {
    var t = e.memoizedState, n = 0;
    t !== null && (n = t.retryLane), Cm(e, n);
  }
  function jb(e, t) {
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
    l !== null && l.delete(t), Cm(e, n);
  }
  function Nb(e, t) {
    return ht(e, t);
  }
  var ho = null, Ys = null, ju = !1, go = !1, Nu = !1, cl = 0;
  function ga(e) {
    e !== Ys && e.next === null && (Ys === null ? ho = Ys = e : Ys = Ys.next = e), go = !0, ju || (ju = !0, Ab());
  }
  function Qi(e, t) {
    if (!Nu && go) {
      Nu = !0;
      do
        for (var n = !1, l = ho; l !== null; ) {
          if (e !== 0) {
            var c = l.pendingLanes;
            if (c === 0) var u = 0;
            else {
              var y = l.suspendedLanes, j = l.pingedLanes;
              u = (1 << 31 - dt(42 | e) + 1) - 1, u &= c & ~(y & ~j), u = u & 201326741 ? u & 201326741 | 1 : u ? u | 2 : 0;
            }
            u !== 0 && (n = !0, Om(l, u));
          } else
            u = qe, u = qt(
              l,
              l === rt ? u : 0,
              l.cancelPendingCommit !== null || l.timeoutHandle !== -1
            ), (u & 3) === 0 || ta(l, u) || (n = !0, Om(l, u));
          l = l.next;
        }
      while (n);
      Nu = !1;
    }
  }
  function Eb() {
    Dm();
  }
  function Dm() {
    go = ju = !1;
    var e = 0;
    cl !== 0 && Ub() && (e = cl);
    for (var t = Ct(), n = null, l = ho; l !== null; ) {
      var c = l.next, u = Rm(l, t);
      u === 0 ? (l.next = null, n === null ? ho = c : n.next = c, c === null && (Ys = n)) : (n = l, (e !== 0 || (u & 3) !== 0) && (go = !0)), l = c;
    }
    Kt !== 0 && Kt !== 5 || Qi(e), cl !== 0 && (cl = 0);
  }
  function Rm(e, t) {
    for (var n = e.suspendedLanes, l = e.pingedLanes, c = e.expirationTimes, u = e.pendingLanes & -62914561; 0 < u; ) {
      var y = 31 - dt(u), j = 1 << y, K = c[y];
      K === -1 ? ((j & n) === 0 || (j & l) !== 0) && (c[y] = Sr(j, t)) : K <= t && (e.expiredLanes |= j), u &= ~j;
    }
    if (t = rt, n = qe, n = qt(
      e,
      e === t ? n : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), l = e.callbackNode, n === 0 || e === t && (Je === 2 || Je === 9) || e.cancelPendingCommit !== null)
      return l !== null && l !== null && ct(l), e.callbackNode = null, e.callbackPriority = 0;
    if ((n & 3) === 0 || ta(e, n)) {
      if (t = n & -n, t === e.callbackPriority) return t;
      switch (l !== null && ct(l), On(n)) {
        case 2:
        case 8:
          n = rs;
          break;
        case 32:
          n = Rn;
          break;
        case 268435456:
          n = Al;
          break;
        default:
          n = Rn;
      }
      return l = Mm.bind(null, e), n = ht(n, l), e.callbackPriority = t, e.callbackNode = n, t;
    }
    return l !== null && l !== null && ct(l), e.callbackPriority = 2, e.callbackNode = null, 2;
  }
  function Mm(e, t) {
    if (Kt !== 0 && Kt !== 5)
      return e.callbackNode = null, e.callbackPriority = 0, null;
    var n = e.callbackNode;
    if (mo() && e.callbackNode !== n)
      return null;
    var l = qe;
    return l = qt(
      e,
      e === rt ? l : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), l === 0 ? null : (mm(e, l, t), Rm(e, Ct()), e.callbackNode != null && e.callbackNode === n ? Mm.bind(null, e) : null);
  }
  function Om(e, t) {
    if (mo()) return null;
    mm(e, t, !0);
  }
  function Ab() {
    Ib(function() {
      (Ze & 6) !== 0 ? ht(
        Bt,
        Eb
      ) : Dm();
    });
  }
  function Eu() {
    if (cl === 0) {
      var e = Cs;
      e === 0 && (e = Fe, Fe <<= 1, (Fe & 261888) === 0 && (Fe = 256)), cl = e;
    }
    return cl;
  }
  function Lm(e) {
    return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : ps("" + e);
  }
  function zm(e, t) {
    var n = t.ownerDocument.createElement("input");
    return n.name = t.name, n.value = t.value, e.id && n.setAttribute("form", e.id), t.parentNode.insertBefore(n, t), e = new FormData(e), n.parentNode.removeChild(n), e;
  }
  function Tb(e, t, n, l, c) {
    if (t === "submit" && n && n.stateNode === c) {
      var u = Lm(
        (c[Xt] || null).action
      ), y = l.submitter;
      y && (t = (t = y[Xt] || null) ? Lm(t.formAction) : y.getAttribute("formAction"), t !== null && (u = t, y = null));
      var j = new bs(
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
                if (cl !== 0) {
                  var K = y ? zm(c, y) : new FormData(c);
                  $c(
                    n,
                    {
                      pending: !0,
                      data: K,
                      method: c.method,
                      action: u
                    },
                    null,
                    K
                  );
                }
              } else
                typeof u == "function" && (j.preventDefault(), K = y ? zm(c, y) : new FormData(c), $c(
                  n,
                  {
                    pending: !0,
                    data: K,
                    method: c.method,
                    action: u
                  },
                  u,
                  K
                ));
            },
            currentTarget: c
          }
        ]
      });
    }
  }
  for (var Au = 0; Au < cc.length; Au++) {
    var Tu = cc[Au], _b = Tu.toLowerCase(), Cb = Tu[0].toUpperCase() + Tu.slice(1);
    Fn(
      _b,
      "on" + Cb
    );
  }
  Fn(pf, "onAnimationEnd"), Fn(mf, "onAnimationIteration"), Fn(hf, "onAnimationStart"), Fn("dblclick", "onDoubleClick"), Fn("focusin", "onFocus"), Fn("focusout", "onBlur"), Fn($y, "onTransitionRun"), Fn(Py, "onTransitionStart"), Fn(Xy, "onTransitionCancel"), Fn(gf, "onTransitionEnd"), Ln("onMouseEnter", ["mouseout", "mouseover"]), Ln("onMouseLeave", ["mouseout", "mouseover"]), Ln("onPointerEnter", ["pointerout", "pointerover"]), Ln("onPointerLeave", ["pointerout", "pointerover"]), ia(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  ), ia(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  ), ia("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]), ia(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  ), ia(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  ), ia(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var Fi = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), Db = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Fi)
  );
  function Um(e, t) {
    t = (t & 4) !== 0;
    for (var n = 0; n < e.length; n++) {
      var l = e[n], c = l.event;
      l = l.listeners;
      e: {
        var u = void 0;
        if (t)
          for (var y = l.length - 1; 0 <= y; y--) {
            var j = l[y], K = j.instance, ne = j.currentTarget;
            if (j = j.listener, K !== u && c.isPropagationStopped())
              break e;
            u = j, c.currentTarget = ne;
            try {
              u(c);
            } catch (oe) {
              Cr(oe);
            }
            c.currentTarget = null, u = K;
          }
        else
          for (y = 0; y < l.length; y++) {
            if (j = l[y], K = j.instance, ne = j.currentTarget, j = j.listener, K !== u && c.isPropagationStopped())
              break e;
            u = j, c.currentTarget = ne;
            try {
              u(c);
            } catch (oe) {
              Cr(oe);
            }
            c.currentTarget = null, u = K;
          }
      }
    }
  }
  function Ie(e, t) {
    var n = t[ci];
    n === void 0 && (n = t[ci] = /* @__PURE__ */ new Set());
    var l = e + "__bubble";
    n.has(l) || (Bm(t, e, 2, !1), n.add(l));
  }
  function _u(e, t, n) {
    var l = 0;
    t && (l |= 4), Bm(
      n,
      e,
      l,
      t
    );
  }
  var yo = "_reactListening" + Math.random().toString(36).slice(2);
  function Cu(e) {
    if (!e[yo]) {
      e[yo] = !0, di.forEach(function(n) {
        n !== "selectionchange" && (Db.has(n) || _u(n, !1, e), _u(n, !0, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[yo] || (t[yo] = !0, _u("selectionchange", !1, t));
    }
  }
  function Bm(e, t, n, l) {
    switch (ph(t)) {
      case 2:
        var c = sv;
        break;
      case 8:
        c = iv;
        break;
      default:
        c = Yu;
    }
    n = c.bind(
      null,
      t,
      n,
      e
    ), c = void 0, !Sn || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (c = !0), l ? c !== void 0 ? e.addEventListener(t, n, {
      capture: !0,
      passive: c
    }) : e.addEventListener(t, n, !0) : c !== void 0 ? e.addEventListener(t, n, {
      passive: c
    }) : e.addEventListener(t, n, !1);
  }
  function Du(e, t, n, l, c) {
    var u = l;
    if ((t & 1) === 0 && (t & 2) === 0 && l !== null)
      e: for (; ; ) {
        if (l === null) return;
        var y = l.tag;
        if (y === 3 || y === 4) {
          var j = l.stateNode.containerInfo;
          if (j === c) break;
          if (y === 4)
            for (y = l.return; y !== null; ) {
              var K = y.tag;
              if ((K === 3 || K === 4) && y.stateNode.containerInfo === c)
                return;
              y = y.return;
            }
          for (; j !== null; ) {
            if (y = Zn(j), y === null) return;
            if (K = y.tag, K === 5 || K === 6 || K === 26 || K === 27) {
              l = u = y;
              continue e;
            }
            j = j.parentNode;
          }
        }
        l = l.return;
      }
    yi(function() {
      var ne = u, oe = ms(n), de = [];
      e: {
        var ae = yf.get(e);
        if (ae !== void 0) {
          var se = bs, xe = e;
          switch (e) {
            case "keypress":
              if (ys(n) === 0) break e;
            case "keydown":
            case "keyup":
              se = Ye;
              break;
            case "focusin":
              xe = "focus", se = jn;
              break;
            case "focusout":
              xe = "blur", se = jn;
              break;
            case "beforeblur":
            case "afterblur":
              se = jn;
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
              se = xi;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              se = ki;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              se = Ul;
              break;
            case pf:
            case mf:
            case hf:
              se = vs;
              break;
            case gf:
              se = St;
              break;
            case "scroll":
            case "scrollend":
              se = vi;
              break;
            case "wheel":
              se = Dy;
              break;
            case "copy":
            case "cut":
            case "paste":
              se = Tr;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              se = $e;
              break;
            case "toggle":
            case "beforetoggle":
              se = My;
          }
          var Ae = (t & 4) !== 0, lt = !Ae && (e === "scroll" || e === "scrollend"), Q = Ae ? ae !== null ? ae + "Capture" : null : ae;
          Ae = [];
          for (var V = ne, ee; V !== null; ) {
            var ue = V;
            if (ee = ue.stateNode, ue = ue.tag, ue !== 5 && ue !== 26 && ue !== 27 || ee === null || Q === null || (ue = Bn(V, Q), ue != null && Ae.push(
              Ji(V, ue, ee)
            )), lt) break;
            V = V.return;
          }
          0 < Ae.length && (ae = new se(
            ae,
            xe,
            null,
            n,
            oe
          ), de.push({ event: ae, listeners: Ae }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (ae = e === "mouseover" || e === "pointerover", se = e === "mouseout" || e === "pointerout", ae && n !== Ht && (xe = n.relatedTarget || n.fromElement) && (Zn(xe) || xe[Ha]))
            break e;
          if ((se || ae) && (ae = oe.window === oe ? oe : (ae = oe.ownerDocument) ? ae.defaultView || ae.parentWindow : window, se ? (xe = n.relatedTarget || n.toElement, se = ne, xe = xe ? Zn(xe) : null, xe !== null && (lt = f(xe), Ae = xe.tag, xe !== lt || Ae !== 5 && Ae !== 27 && Ae !== 6) && (xe = null)) : (se = null, xe = ne), se !== xe)) {
            if (Ae = xi, ue = "onMouseLeave", Q = "onMouseEnter", V = "mouse", (e === "pointerout" || e === "pointerover") && (Ae = $e, ue = "onPointerLeave", Q = "onPointerEnter", V = "pointer"), lt = se == null ? ae : Ga(se), ee = xe == null ? ae : Ga(xe), ae = new Ae(
              ue,
              V + "leave",
              se,
              n,
              oe
            ), ae.target = lt, ae.relatedTarget = ee, ue = null, Zn(oe) === ne && (Ae = new Ae(
              Q,
              V + "enter",
              xe,
              n,
              oe
            ), Ae.target = ee, Ae.relatedTarget = lt, ue = Ae), lt = ue, se && xe)
              t: {
                for (Ae = Rb, Q = se, V = xe, ee = 0, ue = Q; ue; ue = Ae(ue))
                  ee++;
                ue = 0;
                for (var Ee = V; Ee; Ee = Ae(Ee))
                  ue++;
                for (; 0 < ee - ue; )
                  Q = Ae(Q), ee--;
                for (; 0 < ue - ee; )
                  V = Ae(V), ue--;
                for (; ee--; ) {
                  if (Q === V || V !== null && Q === V.alternate) {
                    Ae = Q;
                    break t;
                  }
                  Q = Ae(Q), V = Ae(V);
                }
                Ae = null;
              }
            else Ae = null;
            se !== null && Im(
              de,
              ae,
              se,
              Ae,
              !1
            ), xe !== null && lt !== null && Im(
              de,
              lt,
              xe,
              Ae,
              !0
            );
          }
        }
        e: {
          if (ae = ne ? Ga(ne) : window, se = ae.nodeName && ae.nodeName.toLowerCase(), se === "select" || se === "input" && ae.type === "file")
            var Pe = tf;
          else if (Wd(ae))
            if (nf)
              Pe = Ky;
            else {
              Pe = Hy;
              var ke = qy;
            }
          else
            se = ae.nodeName, !se || se.toLowerCase() !== "input" || ae.type !== "checkbox" && ae.type !== "radio" ? ne && ca(ne.elementType) && (Pe = tf) : Pe = Gy;
          if (Pe && (Pe = Pe(e, ne))) {
            ef(
              de,
              Pe,
              n,
              oe
            );
            break e;
          }
          ke && ke(e, ae, ne), e === "focusout" && ne && ae.type === "number" && ne.memoizedProps.value != null && Zt(ae, "number", ae.value);
        }
        switch (ke = ne ? Ga(ne) : window, e) {
          case "focusin":
            (Wd(ke) || ke.contentEditable === "true") && (Ss = ke, ic = ne, Ai = null);
            break;
          case "focusout":
            Ai = ic = Ss = null;
            break;
          case "mousedown":
            rc = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            rc = !1, df(de, n, oe);
            break;
          case "selectionchange":
            if (Yy) break;
          case "keydown":
          case "keyup":
            df(de, n, oe);
        }
        var Oe;
        if (nc)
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
          ks ? Fd(e, n) && (He = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (He = "onCompositionStart");
        He && (Xd && n.locale !== "ko" && (ks || He !== "onCompositionStart" ? He === "onCompositionEnd" && ks && (Oe = Ya()) : (wn = oe, gs = "value" in wn ? wn.value : wn.textContent, ks = !0)), ke = bo(ne, He), 0 < ke.length && (He = new Si(
          He,
          e,
          null,
          n,
          oe
        ), de.push({ event: He, listeners: ke }), Oe ? He.data = Oe : (Oe = Jd(n), Oe !== null && (He.data = Oe)))), (Oe = Ly ? zy(e, n) : Uy(e, n)) && (He = bo(ne, "onBeforeInput"), 0 < He.length && (ke = new Si(
          "onBeforeInput",
          "beforeinput",
          null,
          n,
          oe
        ), de.push({
          event: ke,
          listeners: He
        }), ke.data = Oe)), Tb(
          de,
          e,
          ne,
          n,
          oe
        );
      }
      Um(de, t);
    });
  }
  function Ji(e, t, n) {
    return {
      instance: e,
      listener: t,
      currentTarget: n
    };
  }
  function bo(e, t) {
    for (var n = t + "Capture", l = []; e !== null; ) {
      var c = e, u = c.stateNode;
      if (c = c.tag, c !== 5 && c !== 26 && c !== 27 || u === null || (c = Bn(e, n), c != null && l.unshift(
        Ji(e, c, u)
      ), c = Bn(e, t), c != null && l.push(
        Ji(e, c, u)
      )), e.tag === 3) return l;
      e = e.return;
    }
    return [];
  }
  function Rb(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5 && e.tag !== 27);
    return e || null;
  }
  function Im(e, t, n, l, c) {
    for (var u = t._reactName, y = []; n !== null && n !== l; ) {
      var j = n, K = j.alternate, ne = j.stateNode;
      if (j = j.tag, K !== null && K === l) break;
      j !== 5 && j !== 26 && j !== 27 || ne === null || (K = ne, c ? (ne = Bn(n, u), ne != null && y.unshift(
        Ji(n, ne, K)
      )) : c || (ne = Bn(n, u), ne != null && y.push(
        Ji(n, ne, K)
      ))), n = n.return;
    }
    y.length !== 0 && e.push({ event: t, listeners: y });
  }
  var Mb = /\r\n?/g, Ob = /\u0000|\uFFFD/g;
  function qm(e) {
    return (typeof e == "string" ? e : "" + e).replace(Mb, `
`).replace(Ob, "");
  }
  function Hm(e, t) {
    return t = qm(t), qm(e) === t;
  }
  function at(e, t, n, l, c, u) {
    switch (n) {
      case "children":
        typeof l == "string" ? t === "body" || t === "textarea" && l === "" || xn(e, l) : (typeof l == "number" || typeof l == "bigint") && t !== "body" && xn(e, "" + l);
        break;
      case "className":
        Rl(e, "class", l);
        break;
      case "tabIndex":
        Rl(e, "tabindex", l);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        Rl(e, n, l);
        break;
      case "style":
        Ml(e, l, u);
        break;
      case "data":
        if (t !== "object") {
          Rl(e, "data", l);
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
        l = ps("" + l), e.setAttribute(n, l);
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
          typeof u == "function" && (n === "formAction" ? (t !== "input" && at(e, t, "name", c.name, c, null), at(
            e,
            t,
            "formEncType",
            c.formEncType,
            c,
            null
          ), at(
            e,
            t,
            "formMethod",
            c.formMethod,
            c,
            null
          ), at(
            e,
            t,
            "formTarget",
            c.formTarget,
            c,
            null
          )) : (at(e, t, "encType", c.encType, c, null), at(e, t, "method", c.method, c, null), at(e, t, "target", c.target, c, null)));
        if (l == null || typeof l == "symbol" || typeof l == "boolean") {
          e.removeAttribute(n);
          break;
        }
        l = ps("" + l), e.setAttribute(n, l);
        break;
      case "onClick":
        l != null && (e.onclick = kn);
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
        n = ps("" + l), e.setAttributeNS(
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
        Ie("beforetoggle", e), Ie("toggle", e), Qn(e, "popover", l);
        break;
      case "xlinkActuate":
        zn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          l
        );
        break;
      case "xlinkArcrole":
        zn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          l
        );
        break;
      case "xlinkRole":
        zn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          l
        );
        break;
      case "xlinkShow":
        zn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          l
        );
        break;
      case "xlinkTitle":
        zn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          l
        );
        break;
      case "xlinkType":
        zn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          l
        );
        break;
      case "xmlBase":
        zn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          l
        );
        break;
      case "xmlLang":
        zn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          l
        );
        break;
      case "xmlSpace":
        zn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          l
        );
        break;
      case "is":
        Qn(e, "is", l);
        break;
      case "innerText":
      case "textContent":
        break;
      default:
        (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") && (n = Jo.get(n) || n, Qn(e, n, l));
    }
  }
  function Ru(e, t, n, l, c, u) {
    switch (n) {
      case "style":
        Ml(e, l, u);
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
        typeof l == "string" ? xn(e, l) : (typeof l == "number" || typeof l == "bigint") && xn(e, "" + l);
        break;
      case "onScroll":
        l != null && Ie("scroll", e);
        break;
      case "onScrollEnd":
        l != null && Ie("scrollend", e);
        break;
      case "onClick":
        l != null && (e.onclick = kn);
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
        if (!Cl.hasOwnProperty(n))
          e: {
            if (n[0] === "o" && n[1] === "n" && (c = n.endsWith("Capture"), t = n.slice(2, c ? n.length - 7 : void 0), u = e[Xt] || null, u = u != null ? u[n] : null, typeof u == "function" && e.removeEventListener(t, u, c), typeof l == "function")) {
              typeof u != "function" && u !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(t, l, c);
              break e;
            }
            n in e ? e[n] = l : l === !0 ? e.setAttribute(n, "") : Qn(e, n, l);
          }
    }
  }
  function en(e, t, n) {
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
            var y = n[u];
            if (y != null)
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
                  at(e, t, u, y, n, null);
              }
          }
        c && at(e, t, "srcSet", n.srcSet, n, null), l && at(e, t, "src", n.src, n, null);
        return;
      case "input":
        Ie("invalid", e);
        var j = u = y = c = null, K = null, ne = null;
        for (l in n)
          if (n.hasOwnProperty(l)) {
            var oe = n[l];
            if (oe != null)
              switch (l) {
                case "name":
                  c = oe;
                  break;
                case "type":
                  y = oe;
                  break;
                case "checked":
                  K = oe;
                  break;
                case "defaultChecked":
                  ne = oe;
                  break;
                case "value":
                  u = oe;
                  break;
                case "defaultValue":
                  j = oe;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (oe != null)
                    throw Error(o(137, t));
                  break;
                default:
                  at(e, t, l, oe, n, null);
              }
          }
        Va(
          e,
          u,
          j,
          K,
          ne,
          y,
          c,
          !1
        );
        return;
      case "select":
        Ie("invalid", e), l = y = u = null;
        for (c in n)
          if (n.hasOwnProperty(c) && (j = n[c], j != null))
            switch (c) {
              case "value":
                u = j;
                break;
              case "defaultValue":
                y = j;
                break;
              case "multiple":
                l = j;
              default:
                at(e, t, c, j, n, null);
            }
        t = u, n = y, e.multiple = !!l, t != null ? vn(e, !!l, t, !1) : n != null && vn(e, !!l, n, !0);
        return;
      case "textarea":
        Ie("invalid", e), u = c = l = null;
        for (y in n)
          if (n.hasOwnProperty(y) && (j = n[y], j != null))
            switch (y) {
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
                at(e, t, y, j, n, null);
            }
        pe(e, l, c, u);
        return;
      case "option":
        for (K in n)
          n.hasOwnProperty(K) && (l = n[K], l != null) && (K === "selected" ? e.selected = l && typeof l != "function" && typeof l != "symbol" : at(e, t, K, l, n, null));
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
        for (l = 0; l < Fi.length; l++)
          Ie(Fi[l], e);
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
                at(e, t, ne, l, n, null);
            }
        return;
      default:
        if (ca(t)) {
          for (oe in n)
            n.hasOwnProperty(oe) && (l = n[oe], l !== void 0 && Ru(
              e,
              t,
              oe,
              l,
              n,
              void 0
            ));
          return;
        }
    }
    for (j in n)
      n.hasOwnProperty(j) && (l = n[j], l != null && at(e, t, j, l, n, null));
  }
  function Lb(e, t, n, l) {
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
        var c = null, u = null, y = null, j = null, K = null, ne = null, oe = null;
        for (se in n) {
          var de = n[se];
          if (n.hasOwnProperty(se) && de != null)
            switch (se) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                K = de;
              default:
                l.hasOwnProperty(se) || at(e, t, se, null, l, de);
            }
        }
        for (var ae in l) {
          var se = l[ae];
          if (de = n[ae], l.hasOwnProperty(ae) && (se != null || de != null))
            switch (ae) {
              case "type":
                u = se;
                break;
              case "name":
                c = se;
                break;
              case "checked":
                ne = se;
                break;
              case "defaultChecked":
                oe = se;
                break;
              case "value":
                y = se;
                break;
              case "defaultValue":
                j = se;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (se != null)
                  throw Error(o(137, t));
                break;
              default:
                se !== de && at(
                  e,
                  t,
                  ae,
                  se,
                  l,
                  de
                );
            }
        }
        ra(
          e,
          y,
          j,
          K,
          ne,
          oe,
          u,
          c
        );
        return;
      case "select":
        se = y = j = ae = null;
        for (u in n)
          if (K = n[u], n.hasOwnProperty(u) && K != null)
            switch (u) {
              case "value":
                break;
              case "multiple":
                se = K;
              default:
                l.hasOwnProperty(u) || at(
                  e,
                  t,
                  u,
                  null,
                  l,
                  K
                );
            }
        for (c in l)
          if (u = l[c], K = n[c], l.hasOwnProperty(c) && (u != null || K != null))
            switch (c) {
              case "value":
                ae = u;
                break;
              case "defaultValue":
                j = u;
                break;
              case "multiple":
                y = u;
              default:
                u !== K && at(
                  e,
                  t,
                  c,
                  u,
                  l,
                  K
                );
            }
        t = j, n = y, l = se, ae != null ? vn(e, !!n, ae, !1) : !!l != !!n && (t != null ? vn(e, !!n, t, !0) : vn(e, !!n, n ? [] : "", !1));
        return;
      case "textarea":
        se = ae = null;
        for (j in n)
          if (c = n[j], n.hasOwnProperty(j) && c != null && !l.hasOwnProperty(j))
            switch (j) {
              case "value":
                break;
              case "children":
                break;
              default:
                at(e, t, j, null, l, c);
            }
        for (y in l)
          if (c = l[y], u = n[y], l.hasOwnProperty(y) && (c != null || u != null))
            switch (y) {
              case "value":
                ae = c;
                break;
              case "defaultValue":
                se = c;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (c != null) throw Error(o(91));
                break;
              default:
                c !== u && at(e, t, y, c, l, u);
            }
        hi(e, ae, se);
        return;
      case "option":
        for (var xe in n)
          ae = n[xe], n.hasOwnProperty(xe) && ae != null && !l.hasOwnProperty(xe) && (xe === "selected" ? e.selected = !1 : at(
            e,
            t,
            xe,
            null,
            l,
            ae
          ));
        for (K in l)
          ae = l[K], se = n[K], l.hasOwnProperty(K) && ae !== se && (ae != null || se != null) && (K === "selected" ? e.selected = ae && typeof ae != "function" && typeof ae != "symbol" : at(
            e,
            t,
            K,
            ae,
            l,
            se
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
          ae = n[Ae], n.hasOwnProperty(Ae) && ae != null && !l.hasOwnProperty(Ae) && at(e, t, Ae, null, l, ae);
        for (ne in l)
          if (ae = l[ne], se = n[ne], l.hasOwnProperty(ne) && ae !== se && (ae != null || se != null))
            switch (ne) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (ae != null)
                  throw Error(o(137, t));
                break;
              default:
                at(
                  e,
                  t,
                  ne,
                  ae,
                  l,
                  se
                );
            }
        return;
      default:
        if (ca(t)) {
          for (var lt in n)
            ae = n[lt], n.hasOwnProperty(lt) && ae !== void 0 && !l.hasOwnProperty(lt) && Ru(
              e,
              t,
              lt,
              void 0,
              l,
              ae
            );
          for (oe in l)
            ae = l[oe], se = n[oe], !l.hasOwnProperty(oe) || ae === se || ae === void 0 && se === void 0 || Ru(
              e,
              t,
              oe,
              ae,
              l,
              se
            );
          return;
        }
    }
    for (var Q in n)
      ae = n[Q], n.hasOwnProperty(Q) && ae != null && !l.hasOwnProperty(Q) && at(e, t, Q, null, l, ae);
    for (de in l)
      ae = l[de], se = n[de], !l.hasOwnProperty(de) || ae === se || ae == null && se == null || at(e, t, de, ae, l, se);
  }
  function Gm(e) {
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
  function zb() {
    if (typeof performance.getEntriesByType == "function") {
      for (var e = 0, t = 0, n = performance.getEntriesByType("resource"), l = 0; l < n.length; l++) {
        var c = n[l], u = c.transferSize, y = c.initiatorType, j = c.duration;
        if (u && j && Gm(y)) {
          for (y = 0, j = c.responseEnd, l += 1; l < n.length; l++) {
            var K = n[l], ne = K.startTime;
            if (ne > j) break;
            var oe = K.transferSize, de = K.initiatorType;
            oe && Gm(de) && (K = K.responseEnd, y += oe * (K < j ? 1 : (j - ne) / (K - ne)));
          }
          if (--l, t += 8 * (u + y) / (c.duration / 1e3), e++, 10 < e) break;
        }
      }
      if (0 < e) return t / e / 1e6;
    }
    return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
  }
  var Mu = null, Ou = null;
  function vo(e) {
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  function Km(e) {
    switch (e) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function Vm(e, t) {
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
  function Lu(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var zu = null;
  function Ub() {
    var e = window.event;
    return e && e.type === "popstate" ? e === zu ? !1 : (zu = e, !0) : (zu = null, !1);
  }
  var Ym = typeof setTimeout == "function" ? setTimeout : void 0, Bb = typeof clearTimeout == "function" ? clearTimeout : void 0, $m = typeof Promise == "function" ? Promise : void 0, Ib = typeof queueMicrotask == "function" ? queueMicrotask : typeof $m < "u" ? function(e) {
    return $m.resolve(null).then(e).catch(qb);
  } : Ym;
  function qb(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function ul(e) {
    return e === "head";
  }
  function Pm(e, t) {
    var n = t, l = 0;
    do {
      var c = n.nextSibling;
      if (e.removeChild(n), c && c.nodeType === 8)
        if (n = c.data, n === "/$" || n === "/&") {
          if (l === 0) {
            e.removeChild(c), Zs(t);
            return;
          }
          l--;
        } else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&")
          l++;
        else if (n === "html")
          Wi(e.ownerDocument.documentElement);
        else if (n === "head") {
          n = e.ownerDocument.head, Wi(n);
          for (var u = n.firstChild; u; ) {
            var y = u.nextSibling, j = u.nodeName;
            u[_l] || j === "SCRIPT" || j === "STYLE" || j === "LINK" && u.rel.toLowerCase() === "stylesheet" || n.removeChild(u), u = y;
          }
        } else
          n === "body" && Wi(e.ownerDocument.body);
      n = c;
    } while (n);
    Zs(t);
  }
  function Xm(e, t) {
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
  function Uu(e) {
    var t = e.firstChild;
    for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
      var n = t;
      switch (t = t.nextSibling, n.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          Uu(n), sa(n);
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
  function Hb(e, t, n, l) {
    for (; e.nodeType === 1; ) {
      var c = n;
      if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
        if (!l && (e.nodeName !== "INPUT" || e.type !== "hidden"))
          break;
      } else if (l) {
        if (!e[_l])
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
      if (e = $n(e.nextSibling), e === null) break;
    }
    return null;
  }
  function Gb(e, t, n) {
    if (t === "") return null;
    for (; e.nodeType !== 3; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = $n(e.nextSibling), e === null)) return null;
    return e;
  }
  function Zm(e, t) {
    for (; e.nodeType !== 8; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = $n(e.nextSibling), e === null)) return null;
    return e;
  }
  function Bu(e) {
    return e.data === "$?" || e.data === "$~";
  }
  function Iu(e) {
    return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
  }
  function Kb(e, t) {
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
  function $n(e) {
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
  var qu = null;
  function Qm(e) {
    e = e.nextSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var n = e.data;
        if (n === "/$" || n === "/&") {
          if (t === 0)
            return $n(e.nextSibling);
          t--;
        } else
          n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || t++;
      }
      e = e.nextSibling;
    }
    return null;
  }
  function Fm(e) {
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
  function Jm(e, t, n) {
    switch (t = vo(n), e) {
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
  function Wi(e) {
    for (var t = e.attributes; t.length; )
      e.removeAttributeNode(t[0]);
    sa(e);
  }
  var Pn = /* @__PURE__ */ new Map(), Wm = /* @__PURE__ */ new Set();
  function xo(e) {
    return typeof e.getRootNode == "function" ? e.getRootNode() : e.nodeType === 9 ? e : e.ownerDocument;
  }
  var Oa = I.d;
  I.d = {
    f: Vb,
    r: Yb,
    D: $b,
    C: Pb,
    L: Xb,
    m: Zb,
    X: Fb,
    S: Qb,
    M: Jb
  };
  function Vb() {
    var e = Oa.f(), t = uo();
    return e || t;
  }
  function Yb(e) {
    var t = ya(e);
    t !== null && t.tag === 5 && t.type === "form" ? gp(t) : Oa.r(e);
  }
  var $s = typeof document > "u" ? null : document;
  function eh(e, t, n) {
    var l = $s;
    if (l && typeof t == "string" && t) {
      var c = bt(t);
      c = 'link[rel="' + e + '"][href="' + c + '"]', typeof n == "string" && (c += '[crossorigin="' + n + '"]'), Wm.has(c) || (Wm.add(c), e = { rel: e, crossOrigin: n, href: t }, l.querySelector(c) === null && (t = l.createElement("link"), en(t, "link", e), At(t), l.head.appendChild(t)));
    }
  }
  function $b(e) {
    Oa.D(e), eh("dns-prefetch", e, null);
  }
  function Pb(e, t) {
    Oa.C(e, t), eh("preconnect", e, t);
  }
  function Xb(e, t, n) {
    Oa.L(e, t, n);
    var l = $s;
    if (l && e && t) {
      var c = 'link[rel="preload"][as="' + bt(t) + '"]';
      t === "image" && n && n.imageSrcSet ? (c += '[imagesrcset="' + bt(
        n.imageSrcSet
      ) + '"]', typeof n.imageSizes == "string" && (c += '[imagesizes="' + bt(
        n.imageSizes
      ) + '"]')) : c += '[href="' + bt(e) + '"]';
      var u = c;
      switch (t) {
        case "style":
          u = Ps(e);
          break;
        case "script":
          u = Xs(e);
      }
      Pn.has(u) || (e = S(
        {
          rel: "preload",
          href: t === "image" && n && n.imageSrcSet ? void 0 : e,
          as: t
        },
        n
      ), Pn.set(u, e), l.querySelector(c) !== null || t === "style" && l.querySelector(er(u)) || t === "script" && l.querySelector(tr(u)) || (t = l.createElement("link"), en(t, "link", e), At(t), l.head.appendChild(t)));
    }
  }
  function Zb(e, t) {
    Oa.m(e, t);
    var n = $s;
    if (n && e) {
      var l = t && typeof t.as == "string" ? t.as : "script", c = 'link[rel="modulepreload"][as="' + bt(l) + '"][href="' + bt(e) + '"]', u = c;
      switch (l) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          u = Xs(e);
      }
      if (!Pn.has(u) && (e = S({ rel: "modulepreload", href: e }, t), Pn.set(u, e), n.querySelector(c) === null)) {
        switch (l) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (n.querySelector(tr(u)))
              return;
        }
        l = n.createElement("link"), en(l, "link", e), At(l), n.head.appendChild(l);
      }
    }
  }
  function Qb(e, t, n) {
    Oa.S(e, t, n);
    var l = $s;
    if (l && e) {
      var c = ba(l).hoistableStyles, u = Ps(e);
      t = t || "default";
      var y = c.get(u);
      if (!y) {
        var j = { loading: 0, preload: null };
        if (y = l.querySelector(
          er(u)
        ))
          j.loading = 5;
        else {
          e = S(
            { rel: "stylesheet", href: e, "data-precedence": t },
            n
          ), (n = Pn.get(u)) && Hu(e, n);
          var K = y = l.createElement("link");
          At(K), en(K, "link", e), K._p = new Promise(function(ne, oe) {
            K.onload = ne, K.onerror = oe;
          }), K.addEventListener("load", function() {
            j.loading |= 1;
          }), K.addEventListener("error", function() {
            j.loading |= 2;
          }), j.loading |= 4, ko(y, t, l);
        }
        y = {
          type: "stylesheet",
          instance: y,
          count: 1,
          state: j
        }, c.set(u, y);
      }
    }
  }
  function Fb(e, t) {
    Oa.X(e, t);
    var n = $s;
    if (n && e) {
      var l = ba(n).hoistableScripts, c = Xs(e), u = l.get(c);
      u || (u = n.querySelector(tr(c)), u || (e = S({ src: e, async: !0 }, t), (t = Pn.get(c)) && Gu(e, t), u = n.createElement("script"), At(u), en(u, "link", e), n.head.appendChild(u)), u = {
        type: "script",
        instance: u,
        count: 1,
        state: null
      }, l.set(c, u));
    }
  }
  function Jb(e, t) {
    Oa.M(e, t);
    var n = $s;
    if (n && e) {
      var l = ba(n).hoistableScripts, c = Xs(e), u = l.get(c);
      u || (u = n.querySelector(tr(c)), u || (e = S({ src: e, async: !0, type: "module" }, t), (t = Pn.get(c)) && Gu(e, t), u = n.createElement("script"), At(u), en(u, "link", e), n.head.appendChild(u)), u = {
        type: "script",
        instance: u,
        count: 1,
        state: null
      }, l.set(c, u));
    }
  }
  function th(e, t, n, l) {
    var c = (c = fe.current) ? xo(c) : null;
    if (!c) throw Error(o(446));
    switch (e) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof n.precedence == "string" && typeof n.href == "string" ? (t = Ps(n.href), n = ba(
          c
        ).hoistableStyles, l = n.get(t), l || (l = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, n.set(t, l)), l) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (n.rel === "stylesheet" && typeof n.href == "string" && typeof n.precedence == "string") {
          e = Ps(n.href);
          var u = ba(
            c
          ).hoistableStyles, y = u.get(e);
          if (y || (c = c.ownerDocument || c, y = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, u.set(e, y), (u = c.querySelector(
            er(e)
          )) && !u._p && (y.instance = u, y.state.loading = 5), Pn.has(e) || (n = {
            rel: "preload",
            as: "style",
            href: n.href,
            crossOrigin: n.crossOrigin,
            integrity: n.integrity,
            media: n.media,
            hrefLang: n.hrefLang,
            referrerPolicy: n.referrerPolicy
          }, Pn.set(e, n), u || Wb(
            c,
            e,
            n,
            y.state
          ))), t && l === null)
            throw Error(o(528, ""));
          return y;
        }
        if (t && l !== null)
          throw Error(o(529, ""));
        return null;
      case "script":
        return t = n.async, n = n.src, typeof n == "string" && t && typeof t != "function" && typeof t != "symbol" ? (t = Xs(n), n = ba(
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
  function Ps(e) {
    return 'href="' + bt(e) + '"';
  }
  function er(e) {
    return 'link[rel="stylesheet"][' + e + "]";
  }
  function nh(e) {
    return S({}, e, {
      "data-precedence": e.precedence,
      precedence: null
    });
  }
  function Wb(e, t, n, l) {
    e.querySelector('link[rel="preload"][as="style"][' + t + "]") ? l.loading = 1 : (t = e.createElement("link"), l.preload = t, t.addEventListener("load", function() {
      return l.loading |= 1;
    }), t.addEventListener("error", function() {
      return l.loading |= 2;
    }), en(t, "link", n), At(t), e.head.appendChild(t));
  }
  function Xs(e) {
    return '[src="' + bt(e) + '"]';
  }
  function tr(e) {
    return "script[async]" + e;
  }
  function ah(e, t, n) {
    if (t.count++, t.instance === null)
      switch (t.type) {
        case "style":
          var l = e.querySelector(
            'style[data-href~="' + bt(n.href) + '"]'
          );
          if (l)
            return t.instance = l, At(l), l;
          var c = S({}, n, {
            "data-href": n.href,
            "data-precedence": n.precedence,
            href: null,
            precedence: null
          });
          return l = (e.ownerDocument || e).createElement(
            "style"
          ), At(l), en(l, "style", c), ko(l, n.precedence, e), t.instance = l;
        case "stylesheet":
          c = Ps(n.href);
          var u = e.querySelector(
            er(c)
          );
          if (u)
            return t.state.loading |= 4, t.instance = u, At(u), u;
          l = nh(n), (c = Pn.get(c)) && Hu(l, c), u = (e.ownerDocument || e).createElement("link"), At(u);
          var y = u;
          return y._p = new Promise(function(j, K) {
            y.onload = j, y.onerror = K;
          }), en(u, "link", l), t.state.loading |= 4, ko(u, n.precedence, e), t.instance = u;
        case "script":
          return u = Xs(n.src), (c = e.querySelector(
            tr(u)
          )) ? (t.instance = c, At(c), c) : (l = n, (c = Pn.get(u)) && (l = S({}, n), Gu(l, c)), e = e.ownerDocument || e, c = e.createElement("script"), At(c), en(c, "link", l), e.head.appendChild(c), t.instance = c);
        case "void":
          return null;
        default:
          throw Error(o(443, t.type));
      }
    else
      t.type === "stylesheet" && (t.state.loading & 4) === 0 && (l = t.instance, t.state.loading |= 4, ko(l, n.precedence, e));
    return t.instance;
  }
  function ko(e, t, n) {
    for (var l = n.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), c = l.length ? l[l.length - 1] : null, u = c, y = 0; y < l.length; y++) {
      var j = l[y];
      if (j.dataset.precedence === t) u = j;
      else if (u !== c) break;
    }
    u ? u.parentNode.insertBefore(e, u.nextSibling) : (t = n.nodeType === 9 ? n.head : n, t.insertBefore(e, t.firstChild));
  }
  function Hu(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.title == null && (e.title = t.title);
  }
  function Gu(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.integrity == null && (e.integrity = t.integrity);
  }
  var So = null;
  function lh(e, t, n) {
    if (So === null) {
      var l = /* @__PURE__ */ new Map(), c = So = /* @__PURE__ */ new Map();
      c.set(n, l);
    } else
      c = So, l = c.get(n), l || (l = /* @__PURE__ */ new Map(), c.set(n, l));
    if (l.has(e)) return l;
    for (l.set(e, null), n = n.getElementsByTagName(e), c = 0; c < n.length; c++) {
      var u = n[c];
      if (!(u[_l] || u[kt] || e === "link" && u.getAttribute("rel") === "stylesheet") && u.namespaceURI !== "http://www.w3.org/2000/svg") {
        var y = u.getAttribute(t) || "";
        y = e + y;
        var j = l.get(y);
        j ? j.push(u) : l.set(y, [u]);
      }
    }
    return l;
  }
  function sh(e, t, n) {
    e = e.ownerDocument || e, e.head.insertBefore(
      n,
      t === "title" ? e.querySelector("head > title") : null
    );
  }
  function ev(e, t, n) {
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
  function ih(e) {
    return !(e.type === "stylesheet" && (e.state.loading & 3) === 0);
  }
  function tv(e, t, n, l) {
    if (n.type === "stylesheet" && (typeof l.media != "string" || matchMedia(l.media).matches !== !1) && (n.state.loading & 4) === 0) {
      if (n.instance === null) {
        var c = Ps(l.href), u = t.querySelector(
          er(c)
        );
        if (u) {
          t = u._p, t !== null && typeof t == "object" && typeof t.then == "function" && (e.count++, e = wo.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = u, At(u);
          return;
        }
        u = t.ownerDocument || t, l = nh(l), (c = Pn.get(c)) && Hu(l, c), u = u.createElement("link"), At(u);
        var y = u;
        y._p = new Promise(function(j, K) {
          y.onload = j, y.onerror = K;
        }), en(u, "link", l), n.instance = u;
      }
      e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(n, t), (t = n.state.preload) && (n.state.loading & 3) === 0 && (e.count++, n = wo.bind(e), t.addEventListener("load", n), t.addEventListener("error", n));
    }
  }
  var Ku = 0;
  function nv(e, t) {
    return e.stylesheets && e.count === 0 && No(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(n) {
      var l = setTimeout(function() {
        if (e.stylesheets && No(e, e.stylesheets), e.unsuspend) {
          var u = e.unsuspend;
          e.unsuspend = null, u();
        }
      }, 6e4 + t);
      0 < e.imgBytes && Ku === 0 && (Ku = 62500 * zb());
      var c = setTimeout(
        function() {
          if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && No(e, e.stylesheets), e.unsuspend)) {
            var u = e.unsuspend;
            e.unsuspend = null, u();
          }
        },
        (e.imgBytes > Ku ? 50 : 800) + t
      );
      return e.unsuspend = n, function() {
        e.unsuspend = null, clearTimeout(l), clearTimeout(c);
      };
    } : null;
  }
  function wo() {
    if (this.count--, this.count === 0 && (this.imgCount === 0 || !this.waitingForImages)) {
      if (this.stylesheets) No(this, this.stylesheets);
      else if (this.unsuspend) {
        var e = this.unsuspend;
        this.unsuspend = null, e();
      }
    }
  }
  var jo = null;
  function No(e, t) {
    e.stylesheets = null, e.unsuspend !== null && (e.count++, jo = /* @__PURE__ */ new Map(), t.forEach(av, e), jo = null, wo.call(e));
  }
  function av(e, t) {
    if (!(t.state.loading & 4)) {
      var n = jo.get(e);
      if (n) var l = n.get(null);
      else {
        n = /* @__PURE__ */ new Map(), jo.set(e, n);
        for (var c = e.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), u = 0; u < c.length; u++) {
          var y = c[u];
          (y.nodeName === "LINK" || y.getAttribute("media") !== "not all") && (n.set(y.dataset.precedence, y), l = y);
        }
        l && n.set(null, l);
      }
      c = t.instance, y = c.getAttribute("data-precedence"), u = n.get(y) || l, u === l && n.set(null, c), n.set(y, c), this.count++, l = wo.bind(this), c.addEventListener("load", l), c.addEventListener("error", l), u ? u.parentNode.insertBefore(c, u.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(c, e.firstChild)), t.state.loading |= 4;
    }
  }
  var nr = {
    $$typeof: T,
    Provider: null,
    Consumer: null,
    _currentValue: z,
    _currentValue2: z,
    _threadCount: 0
  };
  function lv(e, t, n, l, c, u, y, j, K) {
    this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = Tl(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = Tl(0), this.hiddenUpdates = Tl(null), this.identifierPrefix = l, this.onUncaughtError = c, this.onCaughtError = u, this.onRecoverableError = y, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = K, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function rh(e, t, n, l, c, u, y, j, K, ne, oe, de) {
    return e = new lv(
      e,
      t,
      n,
      y,
      K,
      ne,
      oe,
      de,
      j
    ), t = 1, u === !0 && (t |= 24), u = En(3, null, null, t), e.current = u, u.stateNode = e, t = Sc(), t.refCount++, e.pooledCache = t, t.refCount++, u.memoizedState = {
      element: l,
      isDehydrated: n,
      cache: t
    }, Ec(u), e;
  }
  function oh(e) {
    return e ? (e = Ns, e) : Ns;
  }
  function ch(e, t, n, l, c, u) {
    c = oh(c), l.context === null ? l.context = c : l.pendingContext = c, l = Wa(t), l.payload = { element: n }, u = u === void 0 ? null : u, u !== null && (l.callback = u), n = el(e, l, t), n !== null && (yn(n, e, t), Oi(n, e, t));
  }
  function uh(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var n = e.retryLane;
      e.retryLane = n !== 0 && n < t ? n : t;
    }
  }
  function Vu(e, t) {
    uh(e, t), (e = e.alternate) && uh(e, t);
  }
  function dh(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = ql(e, 67108864);
      t !== null && yn(t, e, 67108864), Vu(e, 67108864);
    }
  }
  function fh(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = Dn();
      t = os(t);
      var n = ql(e, t);
      n !== null && yn(n, e, t), Vu(e, t);
    }
  }
  var Eo = !0;
  function sv(e, t, n, l) {
    var c = H.T;
    H.T = null;
    var u = I.p;
    try {
      I.p = 2, Yu(e, t, n, l);
    } finally {
      I.p = u, H.T = c;
    }
  }
  function iv(e, t, n, l) {
    var c = H.T;
    H.T = null;
    var u = I.p;
    try {
      I.p = 8, Yu(e, t, n, l);
    } finally {
      I.p = u, H.T = c;
    }
  }
  function Yu(e, t, n, l) {
    if (Eo) {
      var c = $u(l);
      if (c === null)
        Du(
          e,
          t,
          l,
          Ao,
          n
        ), mh(e, l);
      else if (ov(
        c,
        e,
        t,
        n,
        l
      ))
        l.stopPropagation();
      else if (mh(e, l), t & 4 && -1 < rv.indexOf(e)) {
        for (; c !== null; ) {
          var u = ya(c);
          if (u !== null)
            switch (u.tag) {
              case 3:
                if (u = u.stateNode, u.current.memoizedState.isDehydrated) {
                  var y = It(u.pendingLanes);
                  if (y !== 0) {
                    var j = u;
                    for (j.pendingLanes |= 2, j.entangledLanes |= 2; y; ) {
                      var K = 1 << 31 - dt(y);
                      j.entanglements[1] |= K, y &= ~K;
                    }
                    ga(u), (Ze & 6) === 0 && (oo = Ct() + 500, Qi(0));
                  }
                }
                break;
              case 31:
              case 13:
                j = ql(u, 2), j !== null && yn(j, u, 2), uo(), Vu(u, 2);
            }
          if (u = $u(l), u === null && Du(
            e,
            t,
            l,
            Ao,
            n
          ), u === c) break;
          c = u;
        }
        c !== null && l.stopPropagation();
      } else
        Du(
          e,
          t,
          l,
          null,
          n
        );
    }
  }
  function $u(e) {
    return e = ms(e), Pu(e);
  }
  var Ao = null;
  function Pu(e) {
    if (Ao = null, e = Zn(e), e !== null) {
      var t = f(e);
      if (t === null) e = null;
      else {
        var n = t.tag;
        if (n === 13) {
          if (e = m(t), e !== null) return e;
          e = null;
        } else if (n === 31) {
          if (e = g(t), e !== null) return e;
          e = null;
        } else if (n === 3) {
          if (t.stateNode.current.memoizedState.isDehydrated)
            return t.tag === 3 ? t.stateNode.containerInfo : null;
          e = null;
        } else t !== e && (e = null);
      }
    }
    return Ao = e, null;
  }
  function ph(e) {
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
        switch (is()) {
          case Bt:
            return 2;
          case rs:
            return 8;
          case Rn:
          case nn:
            return 32;
          case Al:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var Xu = !1, dl = null, fl = null, pl = null, ar = /* @__PURE__ */ new Map(), lr = /* @__PURE__ */ new Map(), ml = [], rv = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function mh(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        dl = null;
        break;
      case "dragenter":
      case "dragleave":
        fl = null;
        break;
      case "mouseover":
      case "mouseout":
        pl = null;
        break;
      case "pointerover":
      case "pointerout":
        ar.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        lr.delete(t.pointerId);
    }
  }
  function sr(e, t, n, l, c, u) {
    return e === null || e.nativeEvent !== u ? (e = {
      blockedOn: t,
      domEventName: n,
      eventSystemFlags: l,
      nativeEvent: u,
      targetContainers: [c]
    }, t !== null && (t = ya(t), t !== null && dh(t)), e) : (e.eventSystemFlags |= l, t = e.targetContainers, c !== null && t.indexOf(c) === -1 && t.push(c), e);
  }
  function ov(e, t, n, l, c) {
    switch (t) {
      case "focusin":
        return dl = sr(
          dl,
          e,
          t,
          n,
          l,
          c
        ), !0;
      case "dragenter":
        return fl = sr(
          fl,
          e,
          t,
          n,
          l,
          c
        ), !0;
      case "mouseover":
        return pl = sr(
          pl,
          e,
          t,
          n,
          l,
          c
        ), !0;
      case "pointerover":
        var u = c.pointerId;
        return ar.set(
          u,
          sr(
            ar.get(u) || null,
            e,
            t,
            n,
            l,
            c
          )
        ), !0;
      case "gotpointercapture":
        return u = c.pointerId, lr.set(
          u,
          sr(
            lr.get(u) || null,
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
  function hh(e) {
    var t = Zn(e.target);
    if (t !== null) {
      var n = f(t);
      if (n !== null) {
        if (t = n.tag, t === 13) {
          if (t = m(n), t !== null) {
            e.blockedOn = t, oi(e.priority, function() {
              fh(n);
            });
            return;
          }
        } else if (t === 31) {
          if (t = g(n), t !== null) {
            e.blockedOn = t, oi(e.priority, function() {
              fh(n);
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
  function To(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length; ) {
      var n = $u(e.nativeEvent);
      if (n === null) {
        n = e.nativeEvent;
        var l = new n.constructor(
          n.type,
          n
        );
        Ht = l, n.target.dispatchEvent(l), Ht = null;
      } else
        return t = ya(n), t !== null && dh(t), e.blockedOn = n, !1;
      t.shift();
    }
    return !0;
  }
  function gh(e, t, n) {
    To(e) && n.delete(t);
  }
  function cv() {
    Xu = !1, dl !== null && To(dl) && (dl = null), fl !== null && To(fl) && (fl = null), pl !== null && To(pl) && (pl = null), ar.forEach(gh), lr.forEach(gh);
  }
  function _o(e, t) {
    e.blockedOn === t && (e.blockedOn = null, Xu || (Xu = !0, a.unstable_scheduleCallback(
      a.unstable_NormalPriority,
      cv
    )));
  }
  var Co = null;
  function yh(e) {
    Co !== e && (Co = e, a.unstable_scheduleCallback(
      a.unstable_NormalPriority,
      function() {
        Co === e && (Co = null);
        for (var t = 0; t < e.length; t += 3) {
          var n = e[t], l = e[t + 1], c = e[t + 2];
          if (typeof l != "function") {
            if (Pu(l || n) === null)
              continue;
            break;
          }
          var u = ya(n);
          u !== null && (e.splice(t, 3), t -= 3, $c(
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
  function Zs(e) {
    function t(K) {
      return _o(K, e);
    }
    dl !== null && _o(dl, e), fl !== null && _o(fl, e), pl !== null && _o(pl, e), ar.forEach(t), lr.forEach(t);
    for (var n = 0; n < ml.length; n++) {
      var l = ml[n];
      l.blockedOn === e && (l.blockedOn = null);
    }
    for (; 0 < ml.length && (n = ml[0], n.blockedOn === null); )
      hh(n), n.blockedOn === null && ml.shift();
    if (n = (e.ownerDocument || e).$$reactFormReplay, n != null)
      for (l = 0; l < n.length; l += 3) {
        var c = n[l], u = n[l + 1], y = c[Xt] || null;
        if (typeof u == "function")
          y || yh(n);
        else if (y) {
          var j = null;
          if (u && u.hasAttribute("formAction")) {
            if (c = u, y = u[Xt] || null)
              j = y.formAction;
            else if (Pu(c) !== null) continue;
          } else j = y.action;
          typeof j == "function" ? n[l + 1] = j : (n.splice(l, 3), l -= 3), yh(n);
        }
      }
  }
  function bh() {
    function e(u) {
      u.canIntercept && u.info === "react-transition" && u.intercept({
        handler: function() {
          return new Promise(function(y) {
            return c = y;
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
  function Zu(e) {
    this._internalRoot = e;
  }
  Do.prototype.render = Zu.prototype.render = function(e) {
    var t = this._internalRoot;
    if (t === null) throw Error(o(409));
    var n = t.current, l = Dn();
    ch(n, l, e, t, null, null);
  }, Do.prototype.unmount = Zu.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      ch(e.current, 2, null, e, null, null), uo(), t[Ha] = null;
    }
  };
  function Do(e) {
    this._internalRoot = e;
  }
  Do.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = jr();
      e = { blockedOn: null, target: e, priority: t };
      for (var n = 0; n < ml.length && t !== 0 && t < ml[n].priority; n++) ;
      ml.splice(n, 0, e), n === 0 && hh(e);
    }
  };
  var vh = i.version;
  if (vh !== "19.2.9")
    throw Error(
      o(
        527,
        vh,
        "19.2.9"
      )
    );
  I.findDOMNode = function(e) {
    var t = e._reactInternals;
    if (t === void 0)
      throw typeof e.render == "function" ? Error(o(188)) : (e = Object.keys(e).join(","), Error(o(268, e)));
    return e = h(t), e = e !== null ? k(e) : null, e = e === null ? null : e.stateNode, e;
  };
  var uv = {
    bundleType: 0,
    version: "19.2.9",
    rendererPackageName: "react-dom",
    currentDispatcherRef: H,
    reconcilerVersion: "19.2.9"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var Ro = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Ro.isDisabled && Ro.supportsFiber)
      try {
        Nt = Ro.inject(
          uv
        ), ut = Ro;
      } catch {
      }
  }
  return rr.createRoot = function(e, t) {
    if (!d(e)) throw Error(o(299));
    var n = !1, l = "", c = Ep, u = Ap, y = Tp;
    return t != null && (t.unstable_strictMode === !0 && (n = !0), t.identifierPrefix !== void 0 && (l = t.identifierPrefix), t.onUncaughtError !== void 0 && (c = t.onUncaughtError), t.onCaughtError !== void 0 && (u = t.onCaughtError), t.onRecoverableError !== void 0 && (y = t.onRecoverableError)), t = rh(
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
      y,
      bh
    ), e[Ha] = t.current, Cu(e), new Zu(t);
  }, rr.hydrateRoot = function(e, t, n) {
    if (!d(e)) throw Error(o(299));
    var l = !1, c = "", u = Ep, y = Ap, j = Tp, K = null;
    return n != null && (n.unstable_strictMode === !0 && (l = !0), n.identifierPrefix !== void 0 && (c = n.identifierPrefix), n.onUncaughtError !== void 0 && (u = n.onUncaughtError), n.onCaughtError !== void 0 && (y = n.onCaughtError), n.onRecoverableError !== void 0 && (j = n.onRecoverableError), n.formState !== void 0 && (K = n.formState)), t = rh(
      e,
      1,
      !0,
      t,
      n ?? null,
      l,
      c,
      K,
      u,
      y,
      j,
      bh
    ), t.context = oh(null), n = t.current, l = Dn(), l = os(l), c = Wa(l), c.callback = null, el(n, c, l), n = l, t.current.lanes = n, dn(t, n), ga(t), e[Ha] = t.current, Cu(e), new Do(t);
  }, rr.version = "19.2.9", rr;
}
var _h;
function xv() {
  if (_h) return Fu.exports;
  _h = 1;
  function a() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (i) {
        console.error(i);
      }
  }
  return a(), Fu.exports = vv(), Fu.exports;
}
var kv = xv(), M = Ud();
const Sv = {
  status: () => ls("extbridge.status"),
  save: (a) => ls("extbridge.save", a),
  takeover: (a) => ls("extbridge.takeover", a)
};
class Xn extends Error {
  status;
  code;
  plugin;
  constructor(i, r, o, d) {
    super(o), this.name = "ApiError", this.status = i, this.code = r, this.plugin = d;
  }
}
const wv = /* @__PURE__ */ new Set([
  "TOKEN_EXPIRED",
  "BRIDGE_SESSION_EXPIRED",
  "RPC_DENIED",
  "RPC_OWNER",
  "PAIRING_EXPIRED"
]);
function Bd(a) {
  const i = a;
  if (!i || typeof i != "object") return !1;
  const r = typeof i.code == "string" ? i.code : "";
  return wv.has(r) ? !0 : i.status !== 401 && i.status !== 403 ? !1 : !r || r.startsWith("HTTP_") || r === "RPC_DENIED" || r === "RPC_OWNER";
}
const qg = "增强核心本地通信凭据已刷新或正在重新连接；你的官方 Kimi 账号登录未受影响。稍后重试即可。";
function jv(a) {
  const i = a.attached ?? (() => !0);
  let r = !1, o = !1, d = !1;
  async function f() {
    if (d || o) return;
    d = !0;
    let g;
    try {
      g = await a.watch();
    } catch (p) {
      if (!i() || o) return;
      a.onNote(a.describeError(p));
      try {
        const h = await a.read();
        i() && !o && h !== void 0 && a.onView(h);
      } catch {
        i() && !o && (a.onNote(null), a.onError(a.describeError(p)));
      }
      return;
    }
    if (!i() || o) {
      g !== void 0 && g.watching !== !1 && (r = !0, await m());
      return;
    }
    if (g?.view !== void 0 && a.onView(g.view), g?.watching === !1) {
      a.onNote(g.watchError || "实时同步暂未连接");
      return;
    }
    r = !0, a.onNote(null);
  }
  async function m() {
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
      o = !0, await m();
    }
  };
}
function Nv(a) {
  return a?.source === "hot-update" || a?.source === "external";
}
function Ev(a) {
  const i = Nv(a), r = a.activeDigest ? a.activeDigest.slice(0, 12) : "", o = i ? `热更包 v${a.activeVersion || "未知"}${r ? ` · ${r}` : ""}` : `核心内嵌版${r ? ` · ${r}` : ""}`;
  return {
    isHotUpdate: i,
    digestPrefix: r,
    label: o,
    showResetButton: i,
    resetButtonLabel: "重置回内嵌版"
  };
}
const Av = "/enhance/v1", Tv = 2e4;
let as = null, yr = null, si = [], Fs = "unpaired", Js = null;
const kd = /* @__PURE__ */ new Set();
let Hg = { status: "unpaired", permissions: [], expiresAt: null, message: null };
function pr() {
  Hg = {
    status: Fs,
    permissions: [...si],
    expiresAt: yr,
    message: Js
  };
  for (const a of kd) a();
}
function _v(a) {
  return kd.add(a), () => kd.delete(a);
}
function Cv() {
  return Hg;
}
function Dv(a) {
  return si.includes(a);
}
function Gg(a = null) {
  mr = null, as = null, si = [], yr = null, Fs = "unpaired", Js = a, pr();
}
function Rv() {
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
async function Mv(a) {
  const i = a.trim();
  if (!i) throw new Xn(400, "PAIRING_EMPTY", "请输入配对凭据");
  Fs = "pairing", Js = null, pr();
  try {
    const r = await st("/pair", {
      method: "POST",
      body: { pairingToken: i },
      anonymous: !0
    });
    if (!r.sessionToken) throw new Xn(500, "PAIRING_INVALID", "核心返回了空会话凭据");
    return as = r.sessionToken, si = Array.isArray(r.permissions) ? r.permissions : [], yr = r.expiresAt ?? null, Fs = "paired", Js = null, pr(), r;
  } catch (r) {
    throw as = null, si = [], yr = null, Fs = "unpaired", Js = r instanceof Error ? r.message : "配对失败", pr(), r;
  }
}
function Ov(a) {
  if (!a) return "";
  const i = new URLSearchParams();
  for (const [o, d] of Object.entries(a))
    d == null || d === "" || i.set(o, String(d));
  const r = i.toString();
  return r ? `?${r}` : "";
}
function Ch(a) {
  return a instanceof DOMException && a.name === "AbortError" ? "请求超时。请确认本地核心仍在运行，然后重试。" : "无法连接本地核心服务。请确认增强程序已启动，并保持同一地址访问。";
}
async function Lv(a) {
  let i = `HTTP_${a.status}`, r = a.statusText || "请求失败", o;
  try {
    const d = await a.json();
    if (d?.error?.code && (i = d.error.code), d?.error?.message && (r = d.error.message), d?.plugin && typeof d.plugin == "object" && (o = d.plugin), d?.error === null || d?.error === void 0) {
      const f = d;
      typeof f.code == "string" && (i = f.code), typeof f.message == "string" && (r = f.message);
    }
  } catch {
  }
  return new Xn(a.status, i, r, o);
}
let mr = null;
function Dh(a, i = []) {
  as = null, mr = a, yr = null, Js = null, si = i, Fs = a ? "paired" : "unpaired", pr();
}
async function Ba(a, i = {}) {
  return st(a, i);
}
async function st(a, i = {}) {
  const { method: r = "GET", body: o, query: d, headers: f, anonymous: m = !1, signal: g } = i;
  if (!m && !as && !mr)
    throw new Xn(401, "AUTH_REQUIRED", "尚未连接本地核心，请先完成配对");
  const p = new AbortController(), h = setTimeout(() => p.abort(), Tv), k = () => p.abort();
  g?.addEventListener("abort", k, { once: !0 });
  try {
    const S = { Accept: "application/json", ...f };
    (o !== void 0 || r !== "GET") && (S["Content-Type"] = "application/json"), !m && as && (S.Authorization = `Bearer ${as}`);
    let x;
    try {
      x = await (mr ?? fetch)(`${Av}${a}${Ov(d)}`, {
        method: r,
        headers: S,
        body: o === void 0 ? void 0 : JSON.stringify(o),
        signal: p.signal,
        credentials: "omit",
        cache: "no-store",
        referrerPolicy: "no-referrer"
      });
    } catch (E) {
      const B = E;
      if (B && typeof B == "object" && typeof B.code == "string" && B.code) {
        const Y = typeof B.status == "number" ? B.status : 0, v = typeof B.message == "string" && B.message ? B.message : Ch(E);
        throw new Xn(Y, B.code, v);
      }
      throw new Xn(0, "NETWORK", Ch(E));
    }
    if (!x.ok) {
      const E = await Lv(x);
      throw E.status === 401 && !m && mr === null && Gg("会话已过期或未获授权，请重新配对。凭证只保存在当前页面内存中。"), E;
    }
    if (x.status === 204) return;
    const w = await x.text();
    if (!w) return;
    try {
      return JSON.parse(w);
    } catch {
      throw new Xn(502, "INVALID_RESPONSE", "核心返回了无法解析的响应。请检查版本是否匹配。");
    }
  } finally {
    clearTimeout(h), g?.removeEventListener("abort", k);
  }
}
function Kg(a) {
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
function Rh(a, i, r, o) {
  return st("/plugins/install", { method: "POST", body: { root: a, packageDigest: i, capabilities: r, confirmPrivileged: o } });
}
function Mh(a, i) {
  return st(`/plugins/${encodeURIComponent(a)}/install-official`, {
    method: "POST",
    body: i ?? {}
  });
}
async function ls(a, i = {}) {
  return (await st(`/desktop/actions/${encodeURIComponent(a)}`, {
    method: "POST",
    body: i
  })).value;
}
function Oh() {
  return ls("hostui.status");
}
function Lh() {
  return ls("hostui.check");
}
function zh() {
  return ls("hostui.apply");
}
function Uh() {
  return ls("hostui.reset");
}
const Bh = {
  list: async () => Kg(await st("/plugins/dev-watch")),
  start: (a, i) => st(`/plugins/${encodeURIComponent(a)}/dev-watch`, {
    method: "POST",
    body: { sourceDir: i }
  }),
  stop: (a) => st(`/plugins/${encodeURIComponent(a)}/dev-watch`, {
    method: "DELETE"
  })
}, Me = {
  pair: Mv,
  installPlugin: Rh,
  installOfficialPlugin: Mh,
  hostUIStatus: Oh,
  checkHostUI: Lh,
  applyHostUI: zh,
  resetHostUI: Uh,
  hostUI: {
    status: Oh,
    check: Lh,
    apply: zh,
    reset: Uh
  },
  extbridge: Sv,
  devWatch: Bh,
  pluginLegal: (a) => st(`/plugins/${encodeURIComponent(a)}/legal`),
  auth: {
    snapshot: Cv,
    subscribe: _v,
    clear: Gg,
    hasPermission: Dv
  },
  health: () => st("/health"),
  settings: {
    get: () => st("/settings"),
    put: (a) => st("/settings", { method: "PUT", body: a })
  },
  plugins: {
    list: () => st("/plugins"),
    get: (a) => st(`/plugins/${encodeURIComponent(a)}`),
    enable: (a) => st(`/plugins/${encodeURIComponent(a)}/enable`, { method: "POST", body: {} }),
    disable: (a) => st(`/plugins/${encodeURIComponent(a)}/disable`, { method: "POST", body: {} }),
    uninstall: (a, i) => st(`/plugins/${encodeURIComponent(a)}/uninstall`, {
      method: "POST",
      body: i?.deleteData ? { deleteData: !0 } : {}
    }),
    preview: (a) => st("/plugins/preview", { method: "POST", body: { root: a } }),
    install: Rh,
    restore: (a) => st(`/plugins/${encodeURIComponent(a)}/restore`, { method: "POST", body: {} }),
    forceEnable: (a) => st(`/plugins/${encodeURIComponent(a)}/force-enable`, { method: "POST", body: {} }),
    updates: () => st("/plugins/updates"),
    checkUpdates: () => st("/plugins/updates/check", { method: "POST", body: {} }),
    update: (a, i) => st(`/plugins/${encodeURIComponent(a)}/update`, { method: "POST", body: i ?? {} }),
    installOfficial: Mh,
    devWatch: Bh,
    activity: async (a, i = 0) => Kg(await st(`/plugins/${encodeURIComponent(a)}/activity`, { query: { before: i, limit: 50 } })),
    /** The standalone KCT handover. It is a core route because the adapter plugin
     * is disabled at the moment the page needs it. */
    kctMigration: () => st("/kct/migration"),
    confirmKctMigration: () => st("/kct/migration/confirm", { method: "POST", body: {} }),
    /** The standalone Monitor handover, routed through the core while the plugin is blocked. */
    monitorMigration: () => st("/plugins/monitor/migration"),
    confirmMonitorMigration: () => st("/plugins/monitor/migration/confirm", { method: "POST", body: {} })
  }
};
function Ih(a) {
  return a === "light" || a === "dark" ? a : "system";
}
function zv(a) {
  const i = a?.trim();
  return i ? i.endsWith("/") ? i.slice(0, -1) : i : null;
}
function Uv(a, i) {
  const r = zv(i);
  return r ? a.replace(/url\((['"]?)\/(?!\/)/g, (o, d) => `url(${d}${r}/`) : a;
}
function Sd(a) {
  const i = a ?? {};
  return { planner: i.planner === !0, multiSession: i.multiSession === !0 };
}
async function qh(a) {
  return Sd(await a.request("features.get"));
}
async function Bv(a, i) {
  const r = Sd(i);
  return Sd(await a.request("features.set", { planner: r.planner, multiSession: r.multiSession }));
}
function Iv(a, i) {
  if (!i || a[0] === i) return a;
  const r = a[0];
  return [i, ...a.slice(1).map((o) => o === i ? r : o).filter((o) => !!o)];
}
const qv = { host: null }, Hv = M.createContext(qv);
function Gv(a) {
  return new Promise((i) => setTimeout(i, a));
}
function Kv(a, i = 1500) {
  const r = /* @__PURE__ */ new Map();
  let o = -1, d = !1, f = !1, m = !1, g = 0, p = null, h;
  function k() {
    g += 1, f = !1, p = null, h?.abort(), h = void 0, x?.();
  }
  let S = !1, x = null, w = null, E = 0;
  const B = 1e4;
  function Y(_) {
    const q = _ instanceof Error ? _.message : String(_);
    for (const N of [...r.get("native:error") ?? []])
      try {
        N(q);
      } catch {
      }
  }
  function v() {
    return [...r.keys()].filter((_) => _ !== "native:error" && (r.get(_)?.size ?? 0) > 0);
  }
  async function b(_) {
    f = !0;
    try {
      for (; !S && _ === g; ) {
        const q = v();
        if (!q.length) break;
        p = new Set(q);
        const N = !d && o < 0, C = Date.now();
        try {
          h = new AbortController();
          const L = await a.request("events.poll", {
            after: o,
            scopes: q,
            waitMs: N ? 0 : 8e3
          }, { signal: h.signal });
          if (S || _ !== g) return;
          E = 0, d = !0, o = L.next, L.reset && L.events.length && (o = L.events[L.events.length - 1].sequence);
          for (const $ of L.events)
            for (const W of [...r.get($.scope) ?? []])
              try {
                W($.value);
              } catch {
              }
          !N && !L.events.length && Date.now() - C < 50 && await Gv(50);
        } catch (L) {
          if (S || _ !== g) return;
          Y(L);
          const $ = Math.min(B, i * 2 ** Math.min(E, 4));
          E += 1, await new Promise((W) => {
            const O = () => {
              w !== null && (clearTimeout(w), w = null), x === O && (x = null), W();
            };
            x = O, w = setTimeout(O, $);
          });
        }
      }
    } finally {
      _ === g && (f = !1, p = null);
    }
  }
  function T() {
    m || S || (m = !0, queueMicrotask(() => {
      if (m = !1, S) return;
      const _ = v();
      if (_.length) {
        if (!f) {
          b(++g);
          return;
        }
        p && _.some((q) => !p.has(q)) && (k(), b(++g));
      }
    }));
  }
  return {
    subscribe(_, q) {
      let N = r.get(_);
      return N || (N = /* @__PURE__ */ new Set(), r.set(_, N)), N.add(q), _ !== "native:error" && T(), () => {
        const C = r.get(_);
        C?.delete(q), C?.size === 0 && r.delete(_), f && !v().length && k();
      };
    },
    close() {
      S || (S = !0, k(), r.clear());
    }
  };
}
function cw(a, i, r) {
  const o = r ?? Kv(a);
  let d = !1;
  return {
    onActiveSession: i.onActiveSession,
    onAddSession: i.onAddSession,
    localFilePath: i.localFilePath,
    request: a.request,
    subscribe: (m, g) => o.subscribe(m, g),
    activeSession: i.activeSession,
    openSession: async (m) => {
      await a.request("host.openSession", { id: m });
    },
    openBrowser: async (m, g = "plan") => {
      await a.request("host.openBrowser", { url: m, mode: g });
    },
    browserBounds: async (m) => {
      await a.request("host.browserBounds", m);
    },
    extractBrowser: async (m = "plan") => a.request("host.extractBrowser", { mode: m }),
    ensureWidth: async (m) => {
      await a.request("window.ensureWidth", { width: m });
    },
    openSettings: async (m) => {
      await a.request("window.openSettings", m ? { tab: m } : {});
    },
    pickSession: i.pickSession ?? (async (m) => a.request("host.pickSession", { exclude: m })),
    close: () => {
      d || (d = !0, r || o.close(), i.close());
    }
  };
}
function nd(a) {
  let i = "";
  for (let r = 0; r < a.length; r += 32768)
    i += String.fromCharCode(...a.subarray(r, r + 32768));
  return btoa(i);
}
function Vv(a) {
  return a.request("accounts.resetVault", { confirm: !0 });
}
function Yv(a) {
  return async (i, r) => {
    let o = "";
    if (typeof r.body == "string") o = nd(new TextEncoder().encode(r.body));
    else if (r.body instanceof ArrayBuffer) o = nd(new Uint8Array(r.body));
    else if (ArrayBuffer.isView(r.body)) o = nd(new Uint8Array(r.body.buffer, r.body.byteOffset, r.body.byteLength));
    else if (r.body) throw new Error("当前宿主桥只支持文本或二进制请求体");
    const d = {};
    new Headers(r.headers).forEach((k, S) => {
      d[S] = k;
    });
    const f = r.signal;
    let m = null, g;
    try {
      g = await new Promise((k, S) => {
        if (f?.aborted) {
          S(new DOMException("请求已取消", "AbortError"));
          return;
        }
        a.request("core.fetch", { path: i, method: r.method ?? "GET", headers: d, bodyBase64: o }).then(k, S), f && (m = () => S(new DOMException("请求已取消", "AbortError")), f.addEventListener("abort", m, { once: !0 }));
      });
    } finally {
      m && f && f.removeEventListener("abort", m);
    }
    const p = g.bodyBase64 ? Uint8Array.from(atob(g.bodyBase64), (k) => k.charCodeAt(0)) : new Uint8Array(), h = g.status === 204 || g.status === 205 || g.status === 304;
    return new Response(h || p.length === 0 ? null : p, { status: g.status, headers: g.headers });
  };
}
const Vg = M.createContext(null);
function $v({ children: a }) {
  const [i, r] = M.useState("booting"), [o, d] = M.useState(Me.auth.snapshot()), [f, m] = M.useState(null), [g, p] = M.useState(null), [h, k] = M.useState(null), [S, x] = M.useState(0), w = M.useRef(!1);
  M.useEffect(() => Me.auth.subscribe(() => {
    const b = Me.auth.snapshot();
    d(b), b.status === "paired" ? r("paired") : b.status === "pairing" ? r("pairing") : r("unpaired");
  }), []);
  const E = M.useCallback(async (v) => {
    k(null);
    try {
      return await Me.pair(v), r("paired"), !0;
    } catch (b) {
      return k(b instanceof Xn ? b.message : "配对失败，请检查凭据"), r("unpaired"), !1;
    }
  }, []);
  M.useEffect(() => {
    if (w.current) return;
    w.current = !0;
    const v = Rv();
    if (v) {
      E(v).then((b) => {
        b || r("unpaired");
      });
      return;
    }
    r(Me.auth.snapshot().status === "paired" ? "paired" : "unpaired");
  }, [E]), M.useEffect(() => {
    if (i !== "paired") {
      m(null), p(null);
      return;
    }
    let v = !1;
    return p(null), Me.health().then((b) => {
      v || m(b);
    }).catch((b) => {
      v || (m(null), p(b instanceof Error ? b.message : "无法读取核心状态"));
    }), () => {
      v = !0;
    };
  }, [i, S]);
  const B = M.useCallback(() => {
    Me.auth.clear("已断开本地核心。配对凭据只保存在内存中，刷新页面同样需要重新配对。"), m(null), r("unpaired");
  }, []), Y = M.useMemo(
    () => ({
      phase: i,
      snapshot: o,
      health: f,
      healthError: g,
      pairingError: h,
      pairWithToken: E,
      disconnect: B,
      refreshHealth: () => x((v) => v + 1)
    }),
    [i, o, f, g, h, E, B]
  );
  return /* @__PURE__ */ s.jsx(Vg.Provider, { value: Y, children: a });
}
function Pv() {
  const a = M.useContext(Vg);
  if (!a) throw new Error("useAuth 必须在 AuthProvider 内使用");
  return a;
}
const Xv = {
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
      children: Xv[a]
    }
  );
}
function Sl(a, i, r = {}) {
  const o = r.enabled !== !1, d = M.useRef(i);
  d.current = i;
  const f = M.useRef(o);
  f.current = o;
  const m = M.useRef(!0), g = M.useRef(0), p = M.useRef([]), [h, k] = M.useState(null), [S, x] = M.useState(null), [w, E] = M.useState(o), [B, Y] = M.useState(0), [v, b] = M.useState(a), T = M.useCallback((N) => {
    const C = p.current;
    if (C.length === 0) return;
    if (N === void 0) {
      p.current = [];
      for (const W of C) W.resolve();
      return;
    }
    const L = [], $ = [];
    for (const W of C)
      W.target <= N ? $.push(W.resolve) : L.push(W);
    p.current = L;
    for (const W of $) W();
  }, []);
  M.useEffect(() => (m.current = !0, () => {
    m.current = !1, T();
  }), [T]), M.useEffect(() => {
    if (!o) {
      E(!1), T();
      return;
    }
    let N = !1;
    const C = g.current;
    return E(!0), x(null), b(a), d.current().then((L) => {
      N || k(L);
    }).catch((L) => {
      N || x(L instanceof Error ? L : new Error(String(L)));
    }).finally(() => {
      N || (E(!1), T(C));
    }), () => {
      N = !0;
    };
  }, [a, o, B, T]);
  const _ = v !== a, q = M.useCallback(() => {
    if (!m.current || !f.current)
      return Promise.resolve();
    const N = ++g.current;
    return new Promise((C) => {
      p.current.push({ target: N, resolve: C }), Y((L) => L + 1);
    });
  }, []);
  return {
    data: h,
    error: S,
    loading: w || _,
    reload: q,
    revision: B
  };
}
function El() {
  const [a, i] = M.useState(!1), [r, o] = M.useState(null), [d, f] = M.useState(null), m = M.useRef(!0);
  M.useEffect(() => (m.current = !0, () => {
    m.current = !1;
  }), []);
  async function g(p) {
    i(!0), o(null);
    try {
      const h = await p();
      return m.current && f(h), h;
    } catch (h) {
      return m.current && o(h instanceof Error ? h : new Error(String(h))), null;
    } finally {
      m.current && i(!1);
    }
  }
  return {
    busy: a,
    error: r,
    result: d,
    run: g,
    reset: () => {
      o(null), f(null);
    },
    clearError: () => o(null)
  };
}
function ot(a) {
  return Bd(a) ? qg : a instanceof Xn || a instanceof Error ? a.message : "操作未完成，请重试。";
}
function ss(a) {
  if (Bd(a))
    return "这是本地增强核心与界面之间的通信凭据，不是官方 Kimi 账号凭据。等待几秒后重试；持续出现时在「状态与诊断」确认增强核心仍在运行。";
  if (!(a instanceof Xn)) return null;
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
function Ia({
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
function Id({
  children: a,
  tone: i = "neutral",
  title: r
}) {
  return /* @__PURE__ */ s.jsx("span", { className: `badge badge-${i}`, title: r, children: a });
}
function Hh({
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
function be({
  children: a,
  onClick: i,
  icon: r,
  variant: o = "secondary",
  disabled: d,
  busy: f,
  type: m = "button",
  title: g,
  full: p
}) {
  return /* @__PURE__ */ s.jsxs(
    "button",
    {
      type: m,
      className: `btn btn-${o} ${p ? "btn-full" : ""}`,
      onClick: i,
      disabled: d || f,
      title: g,
      "aria-busy": f || void 0,
      children: [
        f ? /* @__PURE__ */ s.jsx(wl, { size: 15 }) : r ? /* @__PURE__ */ s.jsx(Ne, { name: r, size: 16 }) : null,
        a
      ]
    }
  );
}
function wl({ size: a = 16 }) {
  return /* @__PURE__ */ s.jsx("span", { className: "spinner", style: { width: a, height: a }, "aria-hidden": "true" });
}
function Zv({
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
function et({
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
function Ut({ children: a, tone: i = "info" }) {
  return /* @__PURE__ */ s.jsxs("div", { className: `notice notice-${i}`, children: [
    /* @__PURE__ */ s.jsx(Ne, { name: i === "warn" ? "alert" : "info", size: 17 }),
    /* @__PURE__ */ s.jsx("div", { className: "notice-copy", children: a })
  ] });
}
function xr({ rows: a = 3, cols: i = 4 }) {
  return /* @__PURE__ */ s.jsx("div", { className: "skeleton", "aria-hidden": "true", children: Array.from({ length: a }, (r, o) => /* @__PURE__ */ s.jsx("div", { className: "skeleton-row", children: Array.from({ length: i }, (d, f) => /* @__PURE__ */ s.jsx("span", { className: f === 0 ? "skeleton-cell wide" : "skeleton-cell" }, f)) }, o)) });
}
function qd({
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
function Ws({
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
        onChange: (m) => i(m.target.checked)
      }
    ),
    /* @__PURE__ */ s.jsx("span", { className: "toggle-track", "aria-hidden": "true", children: /* @__PURE__ */ s.jsx("span", { className: "toggle-knob" }) }),
    f ? null : /* @__PURE__ */ s.jsxs("span", { className: "toggle-copy", children: [
      /* @__PURE__ */ s.jsx("span", { className: "toggle-label", children: r }),
      d ? /* @__PURE__ */ s.jsx("span", { className: "toggle-hint", children: d }) : null
    ] })
  ] });
}
const Qv = {
  waiting: "正在等待端口释放或会话空闲，保留当前窗口。",
  busy: "有会话正在运行或等待操作，保留当前窗口，后台会继续检查。",
  unknown: "暂时无法确认重开条件，保留当前窗口，后台会继续检查。",
  reopening: "正在自动重新打开 Kimi Code，将尝试使用其他端口。",
  avoided: "已用动态端口避开冲突。",
  released: "原冲突端口已释放。",
  failed: "自动重开失败。",
  previous: "本次核心运行曾遇到冲突，与当前客户端无关。"
}, Fv = {
  compatibility: "兼容接入中，独立插件界面暂不可用。",
  failed: "运行中接入失败。",
  unattached: "Kimi Code 已打开，增强尚未接入。",
  reopening: "正在重新打开 Kimi Code…"
};
async function Yg(a) {
  return a ? a.request("attach.reopen") : (await Ba("/desktop/actions/attach.reopen", { method: "POST", body: {} })).value;
}
function Jv({ status: a, host: i, refresh: r }) {
  const o = El(), { host: d, windowsPortRecovery: f } = a, m = d.attachState ?? "unattached", g = m === "reopening" || f?.state === "reopening", p = f?.state === "waiting" || f?.state === "busy" || f?.state === "unknown", h = g ? 1800 : p ? 1e4 : 0, k = M.useRef(null), S = M.useCallback(() => k.current ??= r().finally(() => {
    k.current = null;
  }), [r]);
  M.useEffect(() => {
    if (!h) return;
    let E;
    function B() {
      E = window.setTimeout(async () => {
        await S(), E !== void 0 && B();
      }, h);
    }
    return B(), () => {
      window.clearTimeout(E), E = void 0;
    };
  }, [h, S]);
  const x = f?.state === "failed" && f.reason ? f.reason : m === "failed" ? a.last?.error : void 0, w = m === "attached" ? `${d.debugPort && !d.debugInstance ? "动态端口启动接入" : "运行中接入"}，独立插件界面可用。` : d.running || m === "reopening" ? Fv[m] ?? "当前接入状态未知。" : f ? "当前未检测到 Kimi Code。" : "请打开 Kimi Code。";
  return /* @__PURE__ */ s.jsxs("div", { "data-ekd-windows-attach-state": m, children: [
    /* @__PURE__ */ s.jsxs("div", { role: "status", children: [
      m === "reopening" && f?.state === "reopening" ? null : /* @__PURE__ */ s.jsx("p", { children: p && m === "failed" ? "正在等待接入。" : w }),
      f ? /* @__PURE__ */ s.jsx("p", { children: /* @__PURE__ */ s.jsxs("small", { children: [
        "智能端口避让：",
        Qv[f.state]
      ] }) }) : null
    ] }),
    f ? /* @__PURE__ */ s.jsx("p", { children: /* @__PURE__ */ s.jsxs("small", { children: [
      "上次冲突：端口 ",
      f.port,
      " · ",
      f.process || "未识别占用程序"
    ] }) }) : null,
    /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
      d.canReopen && m !== "attached" ? /* @__PURE__ */ s.jsx(
        be,
        {
          busy: o.busy || g,
          onClick: () => {
            o.run(async () => {
              const E = await Yg(i);
              return await k.current, await S(), E;
            });
          },
          children: "立即重新打开"
        }
      ) : null,
      /* @__PURE__ */ s.jsx(be, { variant: "quiet", onClick: () => {
        S();
      }, children: "刷新接入状态" })
    ] }),
    o.error ? /* @__PURE__ */ s.jsx("p", { role: "alert", children: ot(o.error) }) : null,
    x ? /* @__PURE__ */ s.jsxs("details", { children: [
      /* @__PURE__ */ s.jsx("summary", { children: "诊断详情" }),
      /* @__PURE__ */ s.jsx("p", { children: x })
    ] }) : null
  ] });
}
function Yt(a) {
  return Bd(a) ? qg : a instanceof Error && a.message ? a.message : typeof a == "string" && a ? a : "操作没有完成，请稍后重试。";
}
function $g(a) {
  if (!a) return "";
  const i = new Date(a);
  return Number.isNaN(i.getTime()) ? a : i.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}
function Wv(a) {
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
const ex = /* @__PURE__ */ new Set(["http:", "https:", "mailto:"]);
function tx(a) {
  if (!a) return null;
  const i = a.trim();
  if (!i || i.startsWith("//")) return null;
  const r = /^([a-z][a-z0-9+.-]*):/i.exec(i);
  if (!r?.[1]) return null;
  const o = `${r[1].toLowerCase()}:`;
  return ex.has(o) ? i : null;
}
const Gh = /[\\`\[!*_~<&]|https?:\/\/|www\.|(?<![\w.+-])[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, nx = /^(\*{1,3}|_{1,3}|~~?)(?=\S)/, Kh = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
function ad(a, i, r) {
  const o = tx(i);
  return o ? /* @__PURE__ */ s.jsx("a", { href: o, target: "_blank", rel: "noopener noreferrer", children: r }, a) : /* @__PURE__ */ s.jsx("span", { className: "wb-link-blocked", title: i ? `已拦截不安全的链接协议：${i}` : void 0, children: r }, a);
}
function Vh(a, i, r, o) {
  let d = 1;
  for (let f = i; f < a.length; f++)
    if (a[f] === "\\") f++;
    else if (a[f] === r) d++;
    else if (a[f] === o && --d === 0) return f;
  return -1;
}
function xl(a, i = 0, r = !0) {
  if (i >= 16) return a;
  const o = [];
  let d = 0, f = 0;
  const m = new RegExp(Gh.source, Gh.flags);
  for (; d < a.length; ) {
    m.lastIndex = d;
    const g = m.exec(a);
    if (!g) break;
    const p = g.index, h = g[0];
    let k = p + h.length, S;
    if (h === "\\" && /[!"#$%&'()*+,\-./:;<=>?@[\]\\^_`{|}~\n]/.test(a[k] ?? ""))
      S = a[k] === `
` ? /* @__PURE__ */ s.jsx("br", {}, p) : a[k], k++;
    else if (h === "`") {
      const x = /^`+/.exec(a.slice(p))[0], w = new RegExp(`(?<!\`)${x}(?!\`)`, "g");
      w.lastIndex = p + x.length;
      const E = w.exec(a);
      if (k = p + x.length, E) {
        let B = a.slice(k, E.index).replace(/\n/g, " ");
        B.startsWith(" ") && B.endsWith(" ") && /\S/.test(B) && (B = B.slice(1, -1)), S = /* @__PURE__ */ s.jsx("code", { children: B }, p), k = E.index + x.length;
      }
    } else if (h === "[" || h === "!" && a[k] === "[") {
      const x = h === "!", w = k + Number(x), E = Vh(a, w, "[", "]");
      if ((r || x) && E >= 0 && a[E + 1] === "(") {
        const B = E + 2, Y = Vh(a, B, "(", ")");
        if (Y >= 0) {
          const v = a.slice(w, E), b = a.slice(B, Y).trim(), T = /^(?:<([^<>]*)>|(\S*?))(?:\s+["'][\s\S]*["'])?$/.exec(b);
          T && (S = x ? /* @__PURE__ */ s.jsx("span", { children: v || "图片" }, p) : ad(p, T[1] ?? T[2], xl(v, i + 1, !1)), k = Y + 1);
        }
      }
    } else if (h === "*" || h === "_" || h === "~") {
      const x = nx.exec(a.slice(p))?.[0];
      if (x && !(h === "_" && /\w/.test(a[p - 1] ?? ""))) {
        const w = new RegExp(`(?<![\\\\\\s])${x.replace(/\*/g, "\\*")}(?!${h === "_" ? "[\\w_]" : `\\${h}`})`, "g");
        w.lastIndex = p + x.length;
        const E = w.exec(a);
        if (E) {
          const B = xl(a.slice(p + x.length, E.index), i + 1, r);
          S = h === "~" ? /* @__PURE__ */ s.jsx("del", { children: B }, p) : x.length === 3 ? /* @__PURE__ */ s.jsx("em", { children: /* @__PURE__ */ s.jsx("strong", { children: B }) }, p) : x.length === 2 ? /* @__PURE__ */ s.jsx("strong", { children: B }, p) : /* @__PURE__ */ s.jsx("em", { children: B }, p), k = E.index + x.length;
        }
      }
    } else if (h === "&") {
      const x = /^&(#x[\da-f]+|#\d+|[a-z]+);/i.exec(a.slice(p));
      if (x) {
        const w = x[1];
        if (w.startsWith("#")) {
          const E = w[1]?.toLowerCase() === "x" ? Number.parseInt(w.slice(2), 16) : Number(w.slice(1));
          S = E > 0 && E <= 1114111 && (E < 55296 || E > 57343) ? String.fromCodePoint(E) : "�";
        } else Object.hasOwn(Kh, w) && (S = Kh[w]);
        k = p + x[0].length;
      }
    } else if (r && h === "<") {
      const x = /^<([a-z][\w+.-]*:[^<>\s]+|[\w.+-]+@[\w.-]+\.[a-z]{2,})>/i.exec(a.slice(p));
      x && (S = ad(p, x[1].includes(":") ? x[1] : `mailto:${x[1]}`, x[1]), k = p + x[0].length);
    } else if (r && h.length > 1 && !/[\w@]/.test(a[p - 1] ?? "")) {
      let x = h.includes("@") ? h : /^[^\s<>]+/.exec(a.slice(p))[0].replace(/[.,!?;:*_~]+$/, "");
      if (x.endsWith(")")) {
        let w = 0;
        for (const E of x) w += +(E === "(") - +(E === ")");
        for (; w++ < 0 && x.endsWith(")"); ) x = x.slice(0, -1);
      }
      if (x.length > h.length || h.includes("@")) {
        const w = h.includes("@") ? `mailto:${x}` : /^www\./i.test(x) ? `http://${x}` : x;
        S = ad(p, w, x), k = p + x.length;
      }
    }
    S !== void 0 && (f < p && o.push(a.slice(f, p)), o.push(S), f = k), d = k;
  }
  return f < a.length && o.push(a.slice(f)), o;
}
const Yh = /^ {0,3}(`{3,}|~{3,})\s*([^\s`]*).*$/, $h = /^ {0,3}(#{1,6})(?:\s+|$)(.*)$/, or = /^ {0,3}> ?/, Ph = /^ {0,3}(?:(?:-\s*){3,}|(?:\*\s*){3,}|(?:_\s*){3,})$/, ld = /^( {0,3})([-+*]|\d{1,9}[.)])(?:([ \t]+)|$)(.*)$/, ax = /^:?-{1,}:?$/;
function sd(a) {
  return a.trim().replace(/^\|/, "").replace(/(?<!\\)\|$/, "").split(/(?<!\\)\|/).map((i) => i.trim());
}
function wd(a, i = 0) {
  if (i >= 16) return /* @__PURE__ */ s.jsx("p", { children: a.join(`
`) });
  const r = [];
  let o = 0;
  for (; o < a.length; ) {
    const d = o, f = a[o++];
    if (!f.trim()) continue;
    const m = Yh.exec(f), g = $h.exec(f), p = ld.exec(f), h = /^ {0,3}(=+|-+)\s*$/.exec(a[o] ?? ""), k = f.includes("|") ? sd(f) : [], S = k.length && o < a.length ? sd(a[o]) : [];
    if (m) {
      const x = new RegExp(`^ {0,3}${m[1][0]}{${m[1].length},}\\s*$`), w = [];
      for (; o < a.length && !x.test(a[o]); ) w.push(a[o++]);
      o < a.length && o++, r.push(/* @__PURE__ */ s.jsx(Xh, { language: m[2], text: w.join(`
`) }, d));
    } else if (g)
      r.push(M.createElement(`h${g[1].length}`, { key: d }, xl(g[2].replace(/\s+#+\s*$/, ""))));
    else if (Ph.test(f))
      r.push(/* @__PURE__ */ s.jsx("hr", {}, d));
    else if (or.test(f)) {
      const x = [f.replace(or, "")];
      for (; o < a.length && or.test(a[o]); ) x.push(a[o++].replace(or, ""));
      r.push(/* @__PURE__ */ s.jsx("blockquote", { children: wd(x, i + 1) }, d));
    } else if (p) {
      const x = /^\d/.test(p[2]), w = p[2].at(-1), E = x ? "ol" : "ul", B = [];
      let Y = p, v = !1;
      for (; Y && Y[2].at(-1) === w; ) {
        const T = Y[1].length + Y[2].length + (Y[3]?.length || 1), _ = /^\[([ xX])\]\s+/.exec(Y[4]);
        v ||= !!_;
        const q = [_ ? Y[4].slice(_[0].length) : Y[4]], N = B.length;
        for (; o < a.length; ) {
          const C = a[o];
          if (C.startsWith(" ".repeat(T))) q.push(C.slice(T));
          else if (!C.trim() && a[o + 1]?.startsWith(" ".repeat(T))) q.push("");
          else break;
          o++;
        }
        B.push(/* @__PURE__ */ s.jsxs("li", { className: _ ? "task-list-item" : void 0, children: [
          _ ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
            /* @__PURE__ */ s.jsx("input", { type: "checkbox", checked: _[1] !== " ", disabled: !0 }),
            " "
          ] }) : null,
          q.length === 1 ? xl(q[0]) : wd(q, i + 1)
        ] }, N)), Y = ld.exec(a[o] ?? ""), Y?.[2].at(-1) === w && o++;
      }
      const b = x ? Number.parseInt(p[2], 10) : void 0;
      r.push(/* @__PURE__ */ s.jsx(E, { start: b === 1 ? void 0 : b, className: v ? "contains-task-list" : void 0, children: B }, d));
    } else if (k.length && S.length === k.length && S.every((x) => ax.test(x))) {
      o++;
      const x = S.map((E) => E.endsWith(":") ? E.startsWith(":") ? "center" : "right" : E.startsWith(":") ? "left" : void 0), w = [];
      for (; o < a.length && a[o].includes("|"); ) {
        const E = sd(a[o]);
        w.push(/* @__PURE__ */ s.jsx("tr", { children: x.map((B, Y) => /* @__PURE__ */ s.jsx("td", { style: { textAlign: B }, children: xl(E[Y] ?? "") }, Y)) }, o++));
      }
      r.push(/* @__PURE__ */ s.jsxs("table", { children: [
        /* @__PURE__ */ s.jsx("thead", { children: /* @__PURE__ */ s.jsx("tr", { children: k.map((E, B) => /* @__PURE__ */ s.jsx("th", { style: { textAlign: x[B] }, children: xl(E) }, B)) }) }),
        w.length ? /* @__PURE__ */ s.jsx("tbody", { children: w }) : null
      ] }, d));
    } else if (h)
      o++, r.push(M.createElement(h[1].startsWith("=") ? "h1" : "h2", { key: d }, xl(f.trim())));
    else if (/^(?: {4}|\t)/.test(f)) {
      const x = [f.replace(/^(?: {4}|\t)/, "")];
      for (; o < a.length && /^(?: {4}|\t)/.test(a[o]); ) x.push(a[o++].replace(/^(?: {4}|\t)/, ""));
      r.push(/* @__PURE__ */ s.jsx(Xh, { text: x.join(`
`) }, d));
    } else {
      const x = [f.trimStart()];
      for (; o < a.length; ) {
        const w = a[o];
        if (!w.trim() || Yh.test(w) || $h.test(w) || or.test(w) || Ph.test(w) || ld.test(w)) break;
        x.push(w.trimStart()), o++;
      }
      r.push(/* @__PURE__ */ s.jsx("p", { children: x.join(`
`).split(/ {2,}\n/).map((w, E) => /* @__PURE__ */ s.jsxs(M.Fragment, { children: [
        E ? /* @__PURE__ */ s.jsx("br", {}) : null,
        xl(w.trimEnd())
      ] }, E)) }, d));
    }
  }
  return r;
}
const Pg = M.memo(function({ text: i }) {
  return /* @__PURE__ */ s.jsx("div", { className: "wb-markdown", children: wd(i.replace(/\r\n?/g, `
`).split(`
`)) });
});
function Xg(a) {
  const [i, r] = M.useState(""), o = M.useRef(null);
  M.useEffect(() => () => {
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
function Xh({ language: a, text: i }) {
  const [r, o] = M.useState(!1), { status: d, copy: f } = Xg(i);
  return /* @__PURE__ */ s.jsxs("div", { className: "wb-code-block", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "wb-code-head", children: [
      /* @__PURE__ */ s.jsx("span", { children: a || "纯文本" }),
      /* @__PURE__ */ s.jsx("span", { role: "status", children: d }),
      /* @__PURE__ */ s.jsx("button", { type: "button", "aria-pressed": r, onClick: () => o((m) => !m), children: "自动换行" }),
      /* @__PURE__ */ s.jsx("button", { type: "button", "aria-label": "复制代码", title: "复制代码", onClick: () => {
        f();
      }, children: /* @__PURE__ */ s.jsx(Ne, { name: "copy", size: 14 }) })
    ] }),
    /* @__PURE__ */ s.jsx("pre", { className: r ? "is-wrapped" : void 0, children: /* @__PURE__ */ s.jsx("code", { children: i }) })
  ] });
}
function lx({ text: a, streaming: i }) {
  return /* @__PURE__ */ s.jsxs("details", { className: "wb-reasoning", "data-ekdp-thinking": "", "data-streaming": i || void 0, children: [
    /* @__PURE__ */ s.jsxs("summary", { children: [
      /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 14 }),
      /* @__PURE__ */ s.jsx("span", { children: i ? "思考中" : "思考过程" }),
      i ? /* @__PURE__ */ s.jsx("span", { className: "wb-breath", "aria-hidden": "true" }) : null
    ] }),
    /* @__PURE__ */ s.jsx("div", { "data-ekdp-thinking-body": "", "data-ekdp-thinking-source": a, children: /* @__PURE__ */ s.jsx(Pg, { text: a }) })
  ] });
}
const sx = {
  running: { tone: "info", label: "运行中" },
  waiting: { tone: "warn", label: "等待确认" },
  completed: { tone: "success", label: "已完成" },
  failed: { tone: "danger", label: "失败" },
  error: { tone: "danger", label: "失败" },
  cancelled: { tone: "muted", label: "已取消" },
  interrupted: { tone: "muted", label: "已中断" }
};
function Zh(a) {
  return typeof a == "string" ? a : JSON.stringify(a, null, 2);
}
function ix({ tool: a }) {
  const { tone: i, label: r } = sx[a.status] ?? { tone: "muted", label: a.status || "状态未知" }, o = a.duration === void 0 ? "" : a.duration < 1e3 ? `${a.duration} ms` : `${(a.duration / 1e3).toLocaleString("zh-CN", { maximumFractionDigits: 1 })} 秒`;
  return /* @__PURE__ */ s.jsxs("details", { className: "wb-tool", children: [
    /* @__PURE__ */ s.jsxs("summary", { children: [
      /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 14 }),
      /* @__PURE__ */ s.jsx("span", { className: "wb-tool-name", children: a.name || "工具调用" }),
      /* @__PURE__ */ s.jsx("span", { className: "wb-tool-state", "data-tone": i, children: r }),
      o ? /* @__PURE__ */ s.jsx("span", { children: o }) : null
    ] }),
    a.input !== void 0 ? /* @__PURE__ */ s.jsxs("div", { className: "wb-tool-detail", children: [
      /* @__PURE__ */ s.jsx("span", { children: "输入" }),
      /* @__PURE__ */ s.jsx("pre", { children: Zh(a.input) })
    ] }) : null,
    a.output !== void 0 ? /* @__PURE__ */ s.jsxs("div", { className: "wb-tool-detail", children: [
      /* @__PURE__ */ s.jsx("span", { children: "输出" }),
      /* @__PURE__ */ s.jsx("pre", { children: Zh(a.output) })
    ] }) : null
  ] });
}
function rx({ message: a, onReply: i }) {
  const { status: r, copy: o } = Xg(a.text);
  return /* @__PURE__ */ s.jsxs("div", { className: "wb-message-actions", children: [
    a.text ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-icon-btn", "aria-label": "复制消息", title: "复制消息", onClick: () => {
        o();
      }, children: /* @__PURE__ */ s.jsx(Ne, { name: "copy", size: 14 }) }),
      /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-icon-btn", "aria-label": "引用回复", title: "引用回复", onClick: () => i(a.text), children: /* @__PURE__ */ s.jsx(Ne, { name: "handoff", size: 14 }) })
    ] }) : null,
    a.at ? /* @__PURE__ */ s.jsx("time", { dateTime: a.at, children: $g(a.at) }) : null,
    r ? /* @__PURE__ */ s.jsx("span", { role: "status", children: r }) : null
  ] });
}
function id({ message: a, onReply: i }) {
  const r = a.toolCalls ?? (a.tool ? [{ id: a.id, name: a.tool, status: "", output: a.text }] : []);
  return /* @__PURE__ */ s.jsxs("div", { className: `wb-exec-msg${a.role === "user" ? " is-mine" : ""}`, children: [
    a.attachments?.length ? /* @__PURE__ */ s.jsx("ul", { className: "wb-attachments", "aria-label": "消息附件", children: a.attachments.map((o, d) => /* @__PURE__ */ s.jsxs("li", { children: [
      /* @__PURE__ */ s.jsx(Ne, { name: "file", size: 13 }),
      /* @__PURE__ */ s.jsx("span", { children: o.name || o.kind })
    ] }, d)) }) : null,
    a.reasoning ? /* @__PURE__ */ s.jsx(lx, { text: a.reasoning, streaming: !!a.streaming }) : null,
    r.map((o) => /* @__PURE__ */ s.jsx(ix, { tool: o }, o.id)),
    a.text && !a.tool ? /* @__PURE__ */ s.jsx("div", { className: "wb-msg-text", children: /* @__PURE__ */ s.jsx(Pg, { text: a.text }) }) : null,
    !a.tool && (a.text || a.attachments?.length) ? /* @__PURE__ */ s.jsx(rx, { message: a, onReply: i }) : null
  ] });
}
function ox(a) {
  const i = [];
  for (const r of a) {
    const o = r.turnId ?? r.id, d = i.at(-1);
    d?.id === o ? d.messages.push(r) : i.push({ id: o, messages: [r] });
  }
  return i;
}
function Zg(a, i) {
  return a === i ? !0 : !a || !i ? !1 : a.kind === i.kind && a.intentId === i.intentId && a.leaseId === i.leaseId && a.state === i.state && !!a.anomalous == !!i.anomalous && a.anomalyReason === i.anomalyReason;
}
function cx(a, i) {
  return a === i || a.id === i.id && a.role === i.role && a.text === i.text && a.at === i.at && a.tool === i.tool && a.reasoning === i.reasoning && a.streaming === i.streaming && Zg(a.origin, i.origin) && JSON.stringify(a.attachments) === JSON.stringify(i.attachments) && JSON.stringify(a.toolCalls) === JSON.stringify(i.toolCalls);
}
const ux = M.memo(function({ messages: i, origin: r, onReply: o }) {
  const d = r ?? i.find((f) => f.origin)?.origin;
  return d?.kind === "keepalive_probe" && !d.anomalous ? /* @__PURE__ */ s.jsx("li", { className: "wb-conversation-turn", children: /* @__PURE__ */ s.jsxs("details", { className: "wb-keepalive-probe", children: [
    /* @__PURE__ */ s.jsxs("summary", { "aria-label": "保活探针（点击展开详情）", children: [
      /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 14 }),
      /* @__PURE__ */ s.jsx("span", { children: "保活探针" }),
      d.state ? /* @__PURE__ */ s.jsx("span", { className: "wb-hint", children: d.state }) : null
    ] }),
    /* @__PURE__ */ s.jsx("div", { className: "wb-keepalive-probe-body", children: i.map((f) => /* @__PURE__ */ s.jsx(id, { message: f, onReply: o }, f.id)) })
  ] }) }) : d?.kind === "keepalive_probe" && d.anomalous ? /* @__PURE__ */ s.jsxs("li", { className: "wb-conversation-turn is-keepalive-probe-anomalous", "data-keepalive-anomalous": "true", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "wb-keepalive-probe-alert", role: "note", children: [
      /* @__PURE__ */ s.jsx("span", { children: "保活探针异常" }),
      d.anomalyReason ? /* @__PURE__ */ s.jsxs("span", { children: [
        " · ",
        d.anomalyReason
      ] }) : null
    ] }),
    i.map((f) => /* @__PURE__ */ s.jsx(id, { message: f, onReply: o }, f.id))
  ] }) : /* @__PURE__ */ s.jsx("li", { className: "wb-conversation-turn", children: i.map((f) => /* @__PURE__ */ s.jsx(id, { message: f, onReply: o }, f.id)) });
}, (a, i) => a.onReply === i.onReply && Zg(a.origin, i.origin) && a.messages.length === i.messages.length && a.messages.every((r, o) => cx(r, i.messages[o]))), dx = 150;
function Yo() {
  return typeof window > "u" ? null : window.__ekdPlugins ?? null;
}
async function Go(a) {
  const i = Yo();
  if (!i) return null;
  const r = dx;
  let o, d = !1;
  try {
    const m = Promise.resolve().then(() => i.sync({ waitForActivationMs: r })).catch((p) => {
      if (!d)
        throw p;
    }), g = new Promise((p) => {
      o = setTimeout(() => {
        d = !0, p();
      }, r), o?.unref?.();
    });
    return await Promise.race([m, g]), null;
  } catch (f) {
    return f instanceof Error ? f.message : String(f);
  } finally {
    o !== void 0 && clearTimeout(o);
  }
}
const jl = {
  vault: () => Ba("/credentials"),
  resetVault: () => Ba("/credentials/reset", { method: "POST", body: { confirm: !0 } }),
  unlock: (a) => Ba("/credentials/unlock", { method: "POST", body: { password: a } }),
  saveSecret: (a, i) => Ba("/credentials", { method: "PUT", body: { ref: a, value: i } }),
  deleteSecret: (a) => Ba(`/credentials/${a.split("/").map(encodeURIComponent).join("/")}`, { method: "DELETE" })
};
function fx(a) {
  const r = (a.declaredCapabilities ?? a.capabilities ?? []).filter((o) => o.startsWith("credentials:")).map((o) => o.slice(12)).filter((o) => o.length > 0);
  return [...new Set(r)].sort();
}
function px(a) {
  const i = a.capabilities ?? [];
  return new Set(
    i.filter((r) => r.startsWith("credentials:")).map((r) => r.slice(12))
  );
}
function mx(a, i) {
  return a && i ? { label: "已设置", detail: "出站请求时由核心注入。", tone: "ok" } : a ? { label: "已设置，凭据库锁定", detail: "解锁后才会注入。", tone: "warn" } : { label: "未设置", detail: "插件拿不到明文；使用前需要在这里保存。", tone: "muted" };
}
async function hx(a, i, r) {
  return await a(async () => (await i(), !0)) !== !0 ? !1 : (r(), !0);
}
function gx({
  plugin: a,
  name: i,
  stored: r,
  unlocked: o,
  onChanged: d
}) {
  const f = El(), [m, g] = M.useState(""), [p, h] = M.useState(!1), k = mx(r, o), S = `plugin-credential-${a.id}-${i}`.replace(/[^A-Za-z0-9_-]/g, "-");
  async function x() {
    await f.run(() => jl.saveSecret(i, m)) && (g(""), d());
  }
  async function w() {
    await hx(f.run, () => jl.deleteSecret(i), () => {
      h(!1), d();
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
        onSubmit: (E) => {
          E.preventDefault(), x();
        },
        children: [
          /* @__PURE__ */ s.jsx(qd, { label: r ? "替换值" : "凭据值", htmlFor: S, hint: "只保存在增强程序自己的加密库里，不会写回 Kimi Code 配置。", children: /* @__PURE__ */ s.jsx(
            "input",
            {
              id: S,
              className: "input",
              type: "password",
              autoComplete: "new-password",
              spellCheck: !1,
              value: m,
              disabled: f.busy,
              onChange: (E) => g(E.target.value)
            }
          ) }),
          /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
            /* @__PURE__ */ s.jsx(be, { type: "submit", icon: r ? "refresh" : "plus", busy: f.busy, disabled: !m || !o, children: r ? "替换" : "保存" }),
            r ? p ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
              /* @__PURE__ */ s.jsx(be, { variant: "danger", icon: "check", onClick: () => {
                w();
              }, busy: f.busy, children: "确认删除" }),
              /* @__PURE__ */ s.jsx(be, { variant: "quiet", onClick: () => h(!1), children: "取消" })
            ] }) : /* @__PURE__ */ s.jsx(be, { variant: "quiet", icon: "trash", onClick: () => h(!0), disabled: f.busy || !o, children: "删除" }) : null
          ] })
        ]
      }
    ),
    o ? null : /* @__PURE__ */ s.jsx("p", { className: "plugin-credential-detail", children: "解锁凭据库后才能写入或删除。" }),
    f.error ? /* @__PURE__ */ s.jsx(et, { message: ot(f.error), recovery: ss(f.error), onDismiss: f.clearError }) : null
  ] });
}
function yx({ plugin: a }) {
  const i = fx(a), r = px(a), o = Sl("vault", jl.vault), d = El(), f = El(), [m, g] = M.useState(""), [p, h] = M.useState(!1);
  if (i.length === 0) return null;
  const k = !!o.data?.unlocked, S = o.data?.osKeychain === !0, x = o.data?.osKeychainAvailable === !0, w = o.data?.legacyPasswordVault === !0, E = new Set(o.data?.refs ?? []), B = i.filter((b) => !r.has(b));
  async function Y() {
    await d.run(() => jl.unlock(m)) && (g(""), o.reload());
  }
  async function v() {
    await f.run(() => jl.resetVault()) && (h(!1), g(""), o.reload());
  }
  return /* @__PURE__ */ s.jsxs(Ia, { title: "凭据", children: [
    /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "这是增强插件声明要用的凭据。明文只在核心，界面只显示是否已设置；添加、替换和删除都在这里完成。" }),
    B.length > 0 ? /* @__PURE__ */ s.jsx(Ut, { tone: "warn", children: /* @__PURE__ */ s.jsxs("p", { children: [
      B.join("、"),
      " 尚未获得凭据权限，增强插件暂时无法读取。卸载后重新安装即可重新授权。"
    ] }) }) : null,
    o.error ? /* @__PURE__ */ s.jsx(et, { message: ot(o.error), recovery: ss(o.error) }) : null,
    k && S ? /* @__PURE__ */ s.jsx(Ut, { children: /* @__PURE__ */ s.jsx("p", { children: "凭据由系统凭据库自动托管（macOS 钥匙串 / Windows DPAPI），无需再记密码；换机或清空系统钥匙串后才需要重新解锁。" }) }) : null,
    !k && !o.error ? /* @__PURE__ */ s.jsxs(
      "form",
      {
        className: "plugin-credential-unlock",
        onSubmit: (b) => {
          b.preventDefault(), Y();
        },
        children: [
          /* @__PURE__ */ s.jsx(
            qd,
            {
              label: w ? "原解锁口令" : "解锁口令",
              htmlFor: "plugin-credential-password",
              hint: w ? x ? "输入一次原口令即可解锁，随后会转入系统凭据库自动托管，以后不再询问。" : "这是旧版密码保护的凭据库。输入原口令解锁；忘记口令可重置。" : x ? "首次设置需至少 12 个字符。设置后会存入系统凭据库，重启时自动解锁。" : "首次设置需至少 12 个字符。口令只在内存中用于解密，重启后需要重新输入。",
              children: /* @__PURE__ */ s.jsx(
                "input",
                {
                  id: "plugin-credential-password",
                  className: "input",
                  type: "password",
                  autoComplete: "current-password",
                  value: m,
                  disabled: d.busy || f.busy,
                  onChange: (b) => g(b.target.value)
                }
              )
            }
          ),
          /* @__PURE__ */ s.jsx("div", { className: "inline-actions", children: /* @__PURE__ */ s.jsx(be, { type: "submit", icon: "lock", busy: d.busy, disabled: m.length < 12 || f.busy, children: w ? x ? "解锁并转为自动托管" : "解锁" : "解锁 / 初始化凭据库" }) }),
          d.error ? /* @__PURE__ */ s.jsx(et, { message: ot(d.error), recovery: ss(d.error), onDismiss: d.clearError }) : null
        ]
      }
    ) : null,
    !k && !o.error && (w || x) ? p ? /* @__PURE__ */ s.jsxs("div", { className: "plugin-credential-form", role: "group", "aria-label": "重置凭据库确认", children: [
      /* @__PURE__ */ s.jsx("p", { className: "plugin-credential-detail", children: x ? "重置会清空旧凭据库中已加密的全部插件凭据和 Kimi 账号令牌，并删除已保存的账号记录；当前官方登录不会被退出。随后会立即建立一个由系统凭据库托管、已解锁的新库，已保存的内容需要重新填写。" : "重置会清空旧凭据库中已加密的全部插件凭据和 Kimi 账号令牌，并删除已保存的账号记录；当前官方登录不会被退出。随后需要设置一个新的解锁口令，已保存的内容需要重新填写。" }),
      /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
        /* @__PURE__ */ s.jsx(be, { variant: "danger", icon: "check", busy: f.busy, onClick: () => {
          v();
        }, children: "确认重置凭据库" }),
        /* @__PURE__ */ s.jsx(be, { variant: "quiet", disabled: f.busy, onClick: () => h(!1), children: "取消" })
      ] }),
      f.error ? /* @__PURE__ */ s.jsx(
        et,
        {
          message: ot(f.error),
          recovery: ss(f.error),
          onDismiss: f.clearError
        }
      ) : null
    ] }) : /* @__PURE__ */ s.jsx("div", { className: "inline-actions", children: /* @__PURE__ */ s.jsx(be, { variant: "quiet", icon: "refresh", disabled: d.busy || f.busy, onClick: () => h(!0), children: "忘记旧密码？重置凭据库" }) }) : null,
    /* @__PURE__ */ s.jsx("ul", { className: "plugin-credential-list", children: i.map((b) => /* @__PURE__ */ s.jsx(
      gx,
      {
        plugin: a,
        name: b,
        stored: E.has(b),
        unlocked: k,
        onChanged: () => o.reload()
      },
      b
    )) })
  ] });
}
function bx({
  plugin: a,
  onRevisionMismatch: i
}) {
  const r = M.useRef(null), o = M.useRef(i);
  o.current = i;
  const [d, f] = M.useState("loading"), m = M.useRef(d);
  m.current = d;
  const [g, p] = M.useState(""), [h, k] = M.useState(0), S = (a.capabilities ?? []).join(",");
  return M.useEffect(() => {
    const x = Yo(), w = r.current;
    if (!x || !w) {
      f("unavailable");
      return;
    }
    const E = new AbortController();
    let B = !1, Y = null, v = null;
    return f("loading"), p(""), x.mountSettings(a.id, w, {
      signal: E.signal,
      version: a.version,
      updatedAt: a.updatedAt,
      capabilities: a.capabilities
    }).then((b) => {
      if (B || E.signal.aborted) {
        b();
        return;
      }
      Y = b, f("ready");
    }).catch((b) => {
      if (B || E.signal.aborted) return;
      const T = b?.code, _ = o.current;
      if (T === "PLUGIN_REVISION_MISMATCH" && _) {
        const q = b instanceof Error ? b.message : String(b);
        Promise.resolve().then(() => _()).catch(() => {
        }).finally(() => {
          B || E.signal.aborted || (v = setTimeout(() => {
            v = null, !(B || E.signal.aborted) && (f("failed"), p(q));
          }, 50));
        });
        return;
      }
      f("failed"), p(b instanceof Error ? b.message : String(b));
    }), () => {
      B = !0, v !== null && (clearTimeout(v), v = null), E.abort(), Y?.();
    };
  }, [a.id, a.version, a.updatedAt, S, h]), M.useEffect(() => {
    const x = Yo();
    if (!x?.subscribe) return;
    let w = !0, E = !1, B = !1, Y = "", v = null;
    const b = x.subscribe(() => {
      if (!w || E) return;
      const T = x.list?.()?.find((L) => L.id === a.id);
      if (!T || !T.enabled) {
        B = !0, Y = "";
        return;
      }
      const _ = Array.isArray(T.capabilities) ? T.capabilities.join(",") : S, q = !!(T.version && T.version !== a.version || T.updatedAt && T.updatedAt !== a.updatedAt || _ !== S), N = `${T.version || a.version}|${T.updatedAt || a.updatedAt}|${_}`;
      if (q) {
        if (Y === N) return;
        Y = N, B = !1;
      } else {
        if (!B || m.current !== "failed") return;
        B = !1;
      }
      E = !0, v !== null && (clearTimeout(v), v = null), f("loading"), p("");
      const C = o.current;
      Promise.resolve().then(() => C?.()).catch(() => {
      }).finally(() => {
        if (E = !1, !!w) {
          if (!q) {
            k((L) => L + 1);
            return;
          }
          v = setTimeout(() => {
            v = null, w && (f("failed"), p("插件版本已更新，请重新打开设置页"));
          }, 50);
        }
      });
    });
    return () => {
      w = !1, v !== null && (clearTimeout(v), v = null), b();
    };
  }, [a.id, a.version, a.updatedAt, S]), /* @__PURE__ */ s.jsxs("section", { className: "plugin-settings-section", "aria-label": "增强插件设置", children: [
    /* @__PURE__ */ s.jsx("div", { className: "plugin-section-head", children: /* @__PURE__ */ s.jsx("h3", { children: "设置" }) }),
    d === "unavailable" ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "增强插件设置只在 Kimi Code 宿主内可用。当前页面没有运行增强插件运行时。" }) : d === "loading" ? /* @__PURE__ */ s.jsx(xr, { rows: 2, cols: 1 }) : d === "failed" ? /* @__PURE__ */ s.jsx(et, { message: g || "增强插件设置页加载失败。", recovery: "停用再启用增强插件后重试；仍然失败时检查增强插件文件是否为最新版本。" }) : null,
    /* @__PURE__ */ s.jsx("div", { className: "ekdp-settings-mount", ref: r, hidden: d !== "ready" })
  ] });
}
function Qh({ host: a }) {
  const i = El(), [r, o] = M.useState(!1);
  M.useEffect(() => {
    if (!r) return;
    const f = window.setTimeout(() => o(!1), 25e3);
    return () => window.clearTimeout(f);
  }, [r]);
  async function d() {
    (await i.run(() => Yg(a)))?.reopening && o(!0);
  }
  return /* @__PURE__ */ s.jsxs(Ut, { tone: "warn", children: [
    /* @__PURE__ */ s.jsx("p", { children: "需要从 KimiCode+ 入口重新打开 Kimi Code。会话运行中请先等它结束。" }),
    /* @__PURE__ */ s.jsx(be, { onClick: () => {
      d();
    }, busy: i.busy, disabled: r, children: r ? "正在重新打开…" : "立即重新打开" }),
    i.error ? /* @__PURE__ */ s.jsx("p", { role: "alert", children: ot(i.error) }) : null
  ] });
}
function Fh({ upstream: a }) {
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
function vx({ plugin: a }) {
  const [i, r] = M.useState(null), o = M.useId(), d = `${a.version}/${a.updatedAt ?? ""}`, f = Sl(`plugins/legal/${a.id}/${a.installedAt ?? ""}/${d}`, () => Me.pluginLegal(a.id), { enabled: i !== null }), m = i === "notice", g = m ? f.data?.noticeText : f.data?.licenseText, p = m ? f.data?.noticeTruncated : f.data?.licenseTruncated, h = m ? f.data?.noticeFile || "NOTICE" : "LICENSE";
  return /* @__PURE__ */ s.jsxs("div", { className: "plugin-legal", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
      /* @__PURE__ */ s.jsx(be, { "aria-expanded": i === "license", "aria-controls": o, onClick: () => r(i === "license" ? null : "license"), children: "查看 LICENSE" }),
      a.hasNotice ? /* @__PURE__ */ s.jsx(be, { "aria-expanded": m, "aria-controls": o, onClick: () => r(m ? null : "notice"), children: "查看 NOTICE" }) : null
    ] }),
    /* @__PURE__ */ s.jsx("div", { id: o, hidden: !i, children: i ? f.loading ? /* @__PURE__ */ s.jsx(xr, { rows: 2, cols: 1 }) : f.error ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx(et, { message: ot(f.error) }),
      /* @__PURE__ */ s.jsx(be, { icon: "refresh", onClick: f.reload, children: "重新读取" })
    ] }) : g ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      p ? /* @__PURE__ */ s.jsxs("p", { className: "panel-note", children: [
        h,
        " 超过 128 KiB，此处显示文件开头。"
      ] }) : null,
      /* @__PURE__ */ s.jsx("pre", { className: "plugin-legal-text", tabIndex: 0, "aria-label": h, children: g })
    ] }) : /* @__PURE__ */ s.jsxs("p", { className: "panel-note", children: [
      h,
      " 没有可显示的内容。"
    ] }) : null })
  ] });
}
const un = {
  list: null,
  updates: null,
  features: null,
  extBridge: null
}, ei = "v0.2.30-browser-ext", hr = "ekd.featureNoticeDismissed";
function xx(a = typeof window < "u" ? window : {}) {
  try {
    if (a.sessionStorage?.getItem(hr) === ei)
      return !0;
  } catch {
  }
  try {
    const i = a.localStorage?.getItem(hr);
    if (!i) return !1;
    if (i === ei) return !0;
    const r = JSON.parse(i);
    return Array.isArray(r) && r.includes(ei);
  } catch {
    return !1;
  }
}
function kx(a = typeof window < "u" ? window : {}) {
  try {
    const i = a.localStorage?.getItem(hr), r = /* @__PURE__ */ new Set();
    if (i === ei)
      r.add(i);
    else if (i) {
      const o = JSON.parse(i);
      if (Array.isArray(o))
        for (const d of o)
          typeof d == "string" && d && r.add(d);
    }
    r.add(ei), a.localStorage?.setItem(hr, JSON.stringify([...r]));
  } catch {
  }
  try {
    a.sessionStorage?.setItem(hr, ei);
  } catch {
  }
  try {
    typeof window < "u" && typeof window.dispatchEvent == "function" && typeof CustomEvent == "function" && window.dispatchEvent(new CustomEvent("ekd:feature-notice-seen"));
  } catch {
  }
}
const br = "kimicode-plus.multi-session", Fo = [
  { key: "core", label: "核心配置与额度", order: 1 },
  { key: "workflow", label: "对话效率与协作", order: 2 },
  { key: "automation", label: "自动执行与盯盘", order: 3 },
  { key: "diagnostics", label: "排错与防踩坑", order: 4 },
  { key: "appearance", label: "界面与个性", order: 5 }
], Sx = new Set(Fo.map((a) => a.key)), Jh = Object.fromEntries(
  Fo.map((a) => [a.key, a.order])
), wx = [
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
    id: br,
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
  {
    id: "kimicode-plus.browser-ext",
    category: "workflow",
    displayName: "浏览器扩展桥接",
    shortDescription: "把 Kimi Code 已配置的全部模型接入 Chrome / Edge 的 Kimi 官方浏览器扩展，支持网页划词替换，并与 KimiWork + 零冲突共存。",
    entryHint: "设置 → 通用 / 扩展插件",
    icon: "external",
    order: 160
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
], jx = Object.fromEntries(
  wx.map((a) => [a.id, a])
);
function zt(a, i) {
  const r = jx[a], o = i?.category && Sx.has(i.category) ? i.category : null;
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
function Qg(a, i) {
  const r = zt(a.id, a), o = zt(i.id, i), d = Jh[r.category] ?? 99, f = Jh[o.category] ?? 99;
  return d !== f ? d - f : r.order !== o.order ? r.order - o.order : r.displayName.localeCompare(o.displayName, "zh-CN");
}
function jd(a, i) {
  const r = new Set(
    i.filter((o) => o.state !== "UNINSTALLED" || o.restorable).map((o) => o.id)
  );
  return Object.values(a).filter((o) => o.installed === !1 && !r.has(o.pluginId)).sort(
    (o, d) => Qg(
      { id: o.pluginId, category: o.category, name: o.name },
      { id: d.pluginId, category: d.category, name: d.name }
    )
  );
}
function Nx(a, i) {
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
function Wh(a) {
  const i = /* @__PURE__ */ new Map();
  for (const d of a) {
    const f = i.get(d.meta.category) ?? [];
    f.push(d), i.set(d.meta.category, f);
  }
  const r = [];
  for (const d of Fo) {
    const f = i.get(d.key);
    f && f.length > 0 && r.push({ key: d.key, label: d.label, items: f });
  }
  const o = i.get("other");
  return o && o.length > 0 && r.push({ key: "other", label: "本地扩展", items: o }), r;
}
function Ex(a) {
  const i = [];
  for (const p of a.installedPlugins) {
    const { id: h } = p;
    if (p.state === "UNINSTALLED") {
      p.restorable && i.push({ kind: "restorable-plugin", id: h, meta: zt(h, p) });
      continue;
    }
    const k = a.updateItems[h], S = zt(h, {
      ...p,
      category: p.category ?? k?.category,
      entryHint: p.entryHint ?? k?.entryHint
    });
    i.push({ kind: "installed-plugin", id: h, meta: S, plugin: p, update: k });
  }
  for (const p of jd(a.updateItems, a.installedPlugins)) {
    const h = p.pluginId;
    i.push({ kind: "available-plugin", id: h, meta: zt(h, p), update: p });
  }
  i.push({
    kind: "builtin-feature",
    id: br,
    meta: zt(br),
    enabled: a.multiSessionEnabled
  });
  const r = (p) => p.kind === "installed-plugin" || p.kind === "builtin-feature" && p.enabled, o = i.filter(r).length, d = i.length - o, f = i.filter((p) => !(a.statusFilter === "installed" && !r(p) || a.statusFilter === "available" && r(p) || a.categoryFilter !== "all" && p.meta.category !== a.categoryFilter));
  f.sort(
    (p, h) => Qg(
      { id: p.id, category: p.meta.category, name: p.meta.displayName },
      { id: h.id, category: h.meta.category, name: h.meta.displayName }
    )
  );
  const m = Wh(f), g = [];
  for (const p of ["installed", "available"]) {
    const h = f.filter((k) => r(k) === (p === "installed"));
    h.length !== 0 && g.push({
      key: p,
      label: p === "installed" ? "已安装插件" : "未安装插件",
      count: h.length,
      items: h,
      groups: Wh(h)
    });
  }
  return { installedCount: o, availableCount: d, groups: m, sections: g };
}
function Ax({ card: a, updateState: i, busy: r, disabled: o, onRestore: d, onInstall: f }) {
  const { id: m, meta: g } = a, p = a.kind === "available-plugin" ? Nx(a.update, i) : null, h = p?.actionLabel ?? "恢复内置版", k = p ? `入口：${g.entryHint}` : "来自当前修改版核心 · 恢复后可启用";
  return /* @__PURE__ */ s.jsxs(
    "li",
    {
      className: "plugin-card",
      "data-ekd-plugin-card": m,
      "data-ekd-catalog-plugin": m,
      "data-ekd-card-state": "available",
      "data-ekd-catalog-installable": p?.blocked ? "false" : "true",
      children: [
        /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-top", children: [
          /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-title-wrap", children: [
            /* @__PURE__ */ s.jsx("span", { className: "plugin-card-icon", "aria-hidden": "true", children: /* @__PURE__ */ s.jsx(Ne, { name: g.icon, size: 15 }) }),
            /* @__PURE__ */ s.jsx("strong", { className: "plugin-card-name", title: g.displayName, children: g.displayName })
          ] }),
          /* @__PURE__ */ s.jsx("div", { className: "plugin-card-control", children: /* @__PURE__ */ s.jsx(
            "button",
            {
              type: "button",
              className: "plugin-card-action",
              disabled: o || p?.blocked,
              "aria-label": `${h}：${g.displayName}`,
              title: p?.blockedReason ?? `${h}：${g.displayName}`,
              onClick: () => p ? f(m) : d(m),
              children: r ? p ? "安装中…" : "恢复中…" : h
            }
          ) })
        ] }),
        /* @__PURE__ */ s.jsx("p", { className: "plugin-card-desc", title: g.shortDescription, children: g.shortDescription }),
        /* @__PURE__ */ s.jsx("div", { className: "plugin-card-foot", children: /* @__PURE__ */ s.jsx("span", { className: "plugin-card-entry", title: k, children: k }) })
      ]
    }
  );
}
function Tx({ plugin: a, missing: i, disabled: r, onRepair: o }) {
  const [d, f] = M.useState(!1);
  return a.id !== "kimicode-plus.agent-config" || a.version !== "1.0.5" || a.source !== "BUNDLED" || !a.defaultInstalled || !a.official || !a.compatible || i.length !== 1 || i[0] !== "models:write" ? null : /* @__PURE__ */ s.jsxs(Ut, { tone: "warn", children: [
    /* @__PURE__ */ s.jsx("p", { children: "固定子代理的思考强度需要「修改模型配置」权限。" }),
    d ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsxs("p", { children: [
        "将保留本地数据，重新安装当前核心内置的「子代理与权限」，并允许修改模型配置。",
        a.enabled ? "插件会重新启用。" : "插件会保持停用。",
        "未保存的编辑会丢失，请先记下当前选择。"
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
        /* @__PURE__ */ s.jsx(be, { disabled: r, onClick: () => f(!1), children: "取消" }),
        /* @__PURE__ */ s.jsx(be, { variant: "primary", disabled: r, onClick: () => {
          f(!1), o();
        }, children: "确认授权并恢复内置版" })
      ] })
    ] }) : /* @__PURE__ */ s.jsx(be, { disabled: r, onClick: () => f(!0), children: "补齐权限" })
  ] });
}
function _x() {
  return Ba("/plugins/updates/local", { method: "POST", body: {} });
}
function Cx({ id: a, revision: i }, r) {
  return Ba("/plugins/updates/local-source", { method: "POST", body: { id: a, revision: i, root: r } });
}
function Dx(a, i, r) {
  const { id: o, revision: d, root: f, preview: m } = a;
  return Ba("/plugins/updates/local-apply", {
    method: "POST",
    body: { id: o, revision: d, root: f, packageDigest: m?.packageDigest, capabilities: i, confirmPrivileged: r }
  });
}
function Nd({ name: a, limitations: i }) {
  return i?.filter((r) => r.capability === a).map((r) => /* @__PURE__ */ s.jsxs("span", { className: "capability-detail", children: [
    /* @__PURE__ */ s.jsx(Id, { tone: "warn", children: "需重新打开 Kimi Code" }),
    " ",
    r.message
  ] }, r.feature));
}
function Fg({ title: a, high: i }) {
  return /* @__PURE__ */ s.jsxs("span", { className: "plugin-capability-title", children: [
    /* @__PURE__ */ s.jsx("strong", { children: a }),
    i ? /* @__PURE__ */ s.jsx(Id, { tone: "warn", children: "高权限" }) : null
  ] });
}
function Jg({ preview: a, granted: i, setGranted: r, confirmed: o, setConfirmed: d, disabled: f, capabilityLabel: m }) {
  const g = a.privilegedCapabilities ?? [];
  return /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("ul", { className: "capability-list", children: a.capabilities.map((p) => {
      const h = m(p), k = g.includes(p);
      return /* @__PURE__ */ s.jsx("li", { children: /* @__PURE__ */ s.jsxs("label", { className: "capability-choice", children: [
        /* @__PURE__ */ s.jsx(
          "input",
          {
            type: "checkbox",
            checked: i.includes(p),
            disabled: f,
            onChange: (S) => {
              r(S.target.checked ? [...i, p] : i.filter((x) => x !== p)), k && d(!1);
            }
          }
        ),
        /* @__PURE__ */ s.jsxs("span", { children: [
          /* @__PURE__ */ s.jsx(Fg, { title: h.title, high: k }),
          /* @__PURE__ */ s.jsx("span", { className: "capability-detail", children: h.detail }),
          /* @__PURE__ */ s.jsx(Nd, { name: p, limitations: a.platformLimitations })
        ] })
      ] }) }, p);
    }) }),
    i.some((p) => g.includes(p)) ? /* @__PURE__ */ s.jsxs(Ut, { tone: "warn", children: [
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
function Rx({ checking: a, onlineDisabled: i, count: r, checkOnline: o, ...d }) {
  const f = M.useId(), m = M.useRef(null), g = M.useRef(null), [p, h] = M.useState(!1);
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
          ref: m,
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
          ref: g,
          onToggle: (k) => {
            k.currentTarget.matches(":popover-open") && k.currentTarget.querySelector("button")?.focus();
          },
          onKeyDown: (k) => {
            k.key === "Escape" && (k.preventDefault(), k.stopPropagation(), g.current?.hidePopover(), m.current?.focus());
          },
          children: /* @__PURE__ */ s.jsxs("button", { type: "button", className: "plugins-tool-btn", disabled: d.disabled, onClick: () => {
            g.current?.hidePopover(), h(!0);
          }, children: [
            /* @__PURE__ */ s.jsx(Ne, { name: "download", size: 14 }),
            "本地更新"
          ] })
        }
      )
    ] }),
    p ? /* @__PURE__ */ s.jsx(Ox, { ...d, onClose: () => {
      h(!1), m.current?.focus();
    } }) : null
  ] });
}
function Mx(a) {
  return a.problem ? a.problem : a.root ? a.changed ? a.preview?.version === a.version ? "同版本 · 内容有变化" : "可更新" : "内容一致" : "首次使用，请选择插件文件夹";
}
function Ox({ disabled: a, pick: i, capabilityLabel: r, onChange: o, onClose: d }) {
  const f = M.useRef(null), m = M.useId(), g = Sl("plugins/updates/local", _x), [p, h] = M.useState(null), [k, S] = M.useState(""), [x, w] = M.useState(""), [E, B] = M.useState(null), [Y, v] = M.useState([]), [b, T] = M.useState(!1), [_, q] = M.useState(null), [N, C] = M.useState(""), L = a || !!p || g.loading, $ = g.error ? [] : g.data?.items ?? [], W = $.filter((A) => A.changed && !A.problem), O = $.filter((A) => A.problem), P = $.filter((A) => !A.root && !A.problem), R = $.filter((A) => A.root && !A.changed && !A.problem), D = E?.preview, G = D?.privilegedCapabilities ?? [], H = Y.some((A) => G.includes(A));
  M.useEffect(() => {
    const A = f.current;
    return A.showModal(), () => A.close();
  }, []);
  function I() {
    p || (E ? (B(null), S("")) : (f.current?.close(), d()));
  }
  async function z(A, Z) {
    if (!L) {
      h(A.id), S(""), w("");
      try {
        const J = Z ? await i?.(Z) : N.trim();
        if (!J) return;
        await Cx(A, J), q(null), w(`已记住「${A.name}」的更新来源`), await g.reload();
      } catch (J) {
        S(ot(J));
      } finally {
        h(null);
      }
    }
  }
  async function ie(A) {
    if (!L) {
      if (S(""), w(""), q(null), A.review && !E) {
        B(A), v(A.granted ?? []), T(!1);
        return;
      }
      h(A.id);
      try {
        const Z = await Dx(A, A.review ? Y : void 0, H && b);
        w(`「${Z.name}」已更新，${Z.enabled ? "已重新启用" : "保持停用"}`);
      } catch (Z) {
        S(ot(Z));
      } finally {
        B(null);
        try {
          await Promise.all([g.reload(), o()]);
        } catch (Z) {
          S(ot(Z));
        } finally {
          h(null);
        }
      }
    }
  }
  function ce(A, Z) {
    return Z.length ? /* @__PURE__ */ s.jsxs("section", { className: "local-update-group", children: [
      /* @__PURE__ */ s.jsxs("h4", { children: [
        A,
        " · ",
        Z.length
      ] }),
      Z.map((J) => /* @__PURE__ */ s.jsxs("div", { className: "local-update-row", "data-local-plugin": J.id, children: [
        /* @__PURE__ */ s.jsxs("div", { className: "local-update-line", children: [
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsx("strong", { children: J.name }),
            /* @__PURE__ */ s.jsxs("span", { className: "local-update-version", children: [
              J.version,
              J.preview && J.preview.version !== J.version ? ` → ${J.preview.version}` : ""
            ] }),
            /* @__PURE__ */ s.jsx("div", { className: J.problem ? "local-update-error" : "", children: Mx(J) })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { className: "local-update-actions", children: [
            /* @__PURE__ */ s.jsx("button", { type: "button", className: "plugins-tool-btn", disabled: L, onClick: () => {
              C(J.root ?? ""), q(_ === J.id ? null : J.id), S("");
            }, "aria-expanded": _ === J.id, children: J.root ? "更换来源" : "选择来源" }),
            J.changed && !J.problem ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "plugins-tool-btn is-primary", disabled: L, onClick: () => {
              ie(J);
            }, children: p === J.id ? "处理中…" : J.review ? "核对并更新" : "更新" }) : null
          ] })
        ] }),
        _ === J.id ? /* @__PURE__ */ s.jsxs("div", { className: "local-update-source", children: [
          /* @__PURE__ */ s.jsx(
            "input",
            {
              className: "input",
              "aria-label": "本地插件路径",
              placeholder: "插件文件夹或 ZIP 路径",
              value: N,
              disabled: L,
              onChange: (te) => C(te.target.value)
            }
          ),
          /* @__PURE__ */ s.jsxs("div", { className: "local-update-actions", children: [
            i ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
              /* @__PURE__ */ s.jsx(be, { disabled: L, onClick: () => {
                z(J, "directory");
              }, children: "选择文件夹" }),
              /* @__PURE__ */ s.jsx(be, { disabled: L, onClick: () => {
                z(J, "zip");
              }, children: "选择 ZIP" })
            ] }) : null,
            /* @__PURE__ */ s.jsx(be, { disabled: L || !N.trim(), onClick: () => {
              z(J);
            }, children: "使用此路径" })
          ] })
        ] }) : J.root ? /* @__PURE__ */ s.jsx("div", { className: "local-update-path", title: J.root, children: J.root }) : null
      ] }, J.id))
    ] }) : null;
  }
  return /* @__PURE__ */ s.jsxs(
    "dialog",
    {
      ref: f,
      "aria-labelledby": m,
      className: "plugin-modal-card plugin-local-dialog",
      onCancel: (A) => {
        A.preventDefault(), I();
      },
      children: [
        /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-head", children: [
          /* @__PURE__ */ s.jsx("span", { className: "plugin-modal-icon", children: /* @__PURE__ */ s.jsx(Ne, { name: "download", size: 17 }) }),
          /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-heading", children: [
            /* @__PURE__ */ s.jsx("h3", { id: m, children: E ? `更新「${E.name}」` : "本地更新" }),
            /* @__PURE__ */ s.jsx("span", { className: "plugin-modal-sub", children: E ? E.id : "比较已安装插件和本地文件，版本号相同也会检查。" })
          ] })
        ] }),
        k || g.error ? /* @__PURE__ */ s.jsx(et, { message: k || ot(g.error) }) : null,
        x ? /* @__PURE__ */ s.jsx("div", { className: "local-update-success", role: "status", children: x }) : null,
        E && D ? /* @__PURE__ */ s.jsxs("div", { className: "local-update-body", children: [
          /* @__PURE__ */ s.jsxs("p", { className: "plugin-modal-desc", children: [
            E.version,
            " → ",
            D.version,
            " · 更新后",
            E.enabled ? "重新启用" : "保持停用"
          ] }),
          /* @__PURE__ */ s.jsx("p", { className: "local-update-path", children: E.root }),
          /* @__PURE__ */ s.jsxs(Ut, { tone: "warn", children: [
            E.bundled ? /* @__PURE__ */ s.jsx("p", { children: "更新后切换为本地版，内置版的私有数据和凭据会分开保管。" }) : null,
            /* @__PURE__ */ s.jsx("p", { children: "插件代码会在桌面界面运行。请核对来源，勾选你愿意授予的权限。" })
          ] }),
          D.capabilities.length > 0 ? /* @__PURE__ */ s.jsxs("div", { className: "local-update-line", children: [
            /* @__PURE__ */ s.jsxs("span", { children: [
              "已勾选 ",
              Y.length,
              " / ",
              D.capabilities.length,
              " 项权限",
              Y.length < D.capabilities.length ? "，未授权的功能将不可用。" : ""
            ] }),
            /* @__PURE__ */ s.jsx(be, { disabled: L, onClick: () => {
              v(Y.length === D.capabilities.length ? [] : D.capabilities), T(!1);
            }, children: Y.length === D.capabilities.length ? "取消全选" : "全选权限" })
          ] }) : null,
          /* @__PURE__ */ s.jsx(
            Jg,
            {
              preview: D,
              granted: Y,
              setGranted: v,
              confirmed: b,
              setConfirmed: T,
              disabled: L,
              capabilityLabel: r
            }
          )
        ] }, E.id) : /* @__PURE__ */ s.jsxs("div", { className: "local-update-body", "aria-busy": g.loading, children: [
          g.loading ? /* @__PURE__ */ s.jsx("p", { role: "status", children: "正在检查本地文件…" }) : null,
          g.data?.warnings?.map((A) => /* @__PURE__ */ s.jsx("p", { className: "local-update-error", children: A }, A)),
          !g.loading && !g.error && !$.length ? /* @__PURE__ */ s.jsx("p", { children: "还没有已安装的插件。请先通过「本地安装」添加。" }) : null,
          ce("可更新", W),
          ce("需要处理", O),
          ce("待关联", P),
          ce("已是最新", R)
        ] }, "list"),
        /* @__PURE__ */ s.jsx("div", { className: "plugin-modal-actions", children: E ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsx(be, { variant: "quiet", disabled: !!p, onClick: I, children: "返回" }),
          /* @__PURE__ */ s.jsx(be, { variant: "primary", busy: !!p, disabled: L || H && !b, onClick: () => {
            ie(E);
          }, children: D?.capabilities.length ? `授予 ${Y.length} 项权限并更新` : "确认更新" })
        ] }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsx(be, { icon: "refresh", disabled: L, onClick: () => {
            w(""), S(""), q(null), g.reload();
          }, children: "重新检查" }),
          /* @__PURE__ */ s.jsx(be, { variant: "primary", disabled: !!p, onClick: I, children: "完成" })
        ] }) })
      ]
    }
  );
}
const Lx = new Intl.DateTimeFormat("zh-CN", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: !1
});
function zx(a) {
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
function ti(a) {
  const i = zx(a);
  return i ? Lx.format(i).replace(/\//g, "-") : "UNKNOWN";
}
function Ux(a) {
  return !Number.isFinite(a) || a < 0 ? "UNKNOWN" : a < 1024 ? `${a} B` : a < 1024 * 1024 ? `${(a / 1024).toFixed(1)} KB` : `${(a / (1024 * 1024)).toFixed(2)} MB`;
}
const Bx = {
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
function rd(a) {
  return a ? Bx[a.toUpperCase()] ?? a : "UNKNOWN";
}
function eg(a) {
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
function Ix({ show: a, onMigrated: i }) {
  const r = Sl("plugins/monitor/migration", () => Me.plugins.monitorMigration(), { enabled: a }), o = El(), [d, f] = M.useState(null);
  if (!a) return null;
  const m = d?.report ?? r.data ?? null, g = !!m?.needsConfirmation, p = !!m?.migrated;
  async function h() {
    const k = await o.run(() => Me.plugins.confirmMonitorMigration());
    k && (f(k), r.reload(), i?.());
  }
  return r.loading && !m ? /* @__PURE__ */ s.jsx(Ia, { title: "独立版 Monitor 迁移", children: /* @__PURE__ */ s.jsx(xr, { rows: 2, cols: 1 }) }) : r.error && !m ? /* @__PURE__ */ s.jsx(Ia, { title: "独立版 Monitor 迁移", children: /* @__PURE__ */ s.jsx(
    et,
    {
      message: ot(r.error),
      recovery: "增强插件在确认迁移前不能启用。稍后重试；仍然失败时确认核心服务正在运行。"
    }
  ) }) : !g && !p ? null : /* @__PURE__ */ s.jsxs(Ia, { title: p ? "独立版 Monitor 迁移" : "先卸载独立版 Monitor 补丁", children: [
    p ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsxs("p", { className: "panel-note", children: [
        d?.message || "独立版 Kimi Code Monitor 的桌面补丁已卸载",
        m?.migratedAt ? `（${ti(m.migratedAt)}）` : "",
        "。原始的 ",
        /* @__PURE__ */ s.jsx("code", { children: "index.html" }),
        " 已经恢复，",
        /* @__PURE__ */ s.jsx("code", { children: "kcm/" }),
        " 目录也已删除，现在可以启用这个增强插件。"
      ] }),
      /* @__PURE__ */ s.jsx(Ut, { tone: "warn", children: /* @__PURE__ */ s.jsxs("p", { children: [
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
          /* @__PURE__ */ s.jsx("dd", { className: "num", children: m?.distDir || "未找到" })
        ] }),
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx("dt", { children: "独立版载荷" }),
          /* @__PURE__ */ s.jsx("dd", { className: "num", children: m?.payloadPresent ? m.payloadDir : "不在了" })
        ] }),
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx("dt", { children: "原始页面备份" }),
          /* @__PURE__ */ s.jsx("dd", { className: "num", children: m?.backupPresent ? m.backupPath : "没有 index.html.bak-kcm，将只清理补丁标记" })
        ] })
      ] }),
      /* @__PURE__ */ s.jsx(Ut, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: "卸载只还原 Kimi Code 的桌面页面并删除补丁载荷，不会删除独立版自己的数据目录，也不会改动这个增强插件的设置。" }) }),
      /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
        /* @__PURE__ */ s.jsx(be, { variant: "primary", icon: "check", onClick: () => {
          h();
        }, busy: o.busy, children: "停用并卸载独立版 Monitor 补丁" }),
        /* @__PURE__ */ s.jsx(be, { variant: "quiet", onClick: r.reload, busy: r.loading, children: "重新检测" })
      ] }),
      /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "不确认也可以：增强插件保持停用，独立版继续工作，两边不会同时显示。" })
    ] }),
    o.error ? /* @__PURE__ */ s.jsx(
      et,
      {
        message: ot(o.error),
        recovery: "独立版补丁没有被改动。排除原因后可以再次确认；这个操作可以安全重复。",
        onDismiss: o.clearError
      }
    ) : null,
    !p && d?.message ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: d.message }) : null,
    m?.detail ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: m.detail }) : null
  ] });
}
function qx(a) {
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
function Hx(a, i, r) {
  const o = () => {
    r();
  }, d = () => {
    i.visibilityState === "visible" && r();
  };
  return a.addEventListener("focus", o), i.addEventListener("visibilitychange", d), () => {
    a.removeEventListener("focus", o), i.removeEventListener("visibilitychange", d);
  };
}
function Gx({ pluginEnabled: a = !1, onMigrated: i }) {
  const r = Sl("plugins/kct/migration", () => Me.plugins.kctMigration()), o = El(), [d, f] = M.useState(null), m = M.useRef(a);
  M.useEffect(() => Hx(window, document, r.reload), [r.reload]), M.useEffect(() => {
    m.current !== a && (m.current = a, r.reload());
  }, [a, r.reload]);
  const g = qx({
    report: r.data,
    confirmResult: d?.result ?? null,
    confirmReportSnapshot: d?.reportSnapshot ?? null,
    pluginEnabled: a,
    loading: r.loading,
    hasError: !!r.error
  }), p = g.state;
  async function h() {
    const k = r.data, S = await o.run(() => Me.plugins.confirmKctMigration());
    S && (f({ result: S, reportSnapshot: k }), r.reload(), i?.());
  }
  return g.mode === "loading" ? /* @__PURE__ */ s.jsx(Ia, { title: "独立版迁移", children: /* @__PURE__ */ s.jsx(xr, { rows: 2, cols: 1 }) }) : g.mode === "error" ? /* @__PURE__ */ s.jsx(Ia, { title: "独立版迁移", children: /* @__PURE__ */ s.jsx(
    et,
    {
      message: ot(r.error),
      recovery: "增强插件在完成迁移前不能启用。稍后重试；仍然失败时确认核心服务正在运行。"
    }
  ) }) : g.mode === "hidden" ? null : /* @__PURE__ */ s.jsxs(Ia, { title: g.mode === "confirm" ? g.reappeared ? "重新检测到独立版 KCT" : "先停用独立版 KCT" : "独立版迁移", children: [
    g.mode === "confirm" ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx("p", { children: g.reappeared ? `检测到独立版 KCT 后台加载器重新出现${p?.migratedAt ? `（上次迁移于 ${ti(p.migratedAt)}）` : ""}。它和这个增强插件都会改写思考内容，请再次确认停用以避免同一段内容被重复翻译注入。` : "检测到独立版 KCT 仍在后台运行。它和这个增强插件都会改写思考内容，两套同时工作会让同一段内容被注入两次。确认迁移后，核心会停用它的后台加载器，并把目标语言和翻译服务带过来。" }),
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
          /* @__PURE__ */ s.jsx("dd", { children: Object.keys(p?.settings ?? {}).length === 0 ? "没有可迁移的公共设置" : Object.entries(p?.settings ?? {}).map(([k, S]) => `${k === "targetLanguage" ? "目标语言" : "翻译服务"} ${S}`).join("、") })
        ] })
      ] }),
      /* @__PURE__ */ s.jsx(Ut, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: "迁移只停用 com.user.kimi-cot-translate.runtime 这一个启动项，不会删除独立版的文件和数据。密钥不会迁移：独立版的密钥在它自己的界面里，本增强插件需要重新保存。" }) }),
      /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
        /* @__PURE__ */ s.jsx(be, { variant: "primary", icon: "check", onClick: () => {
          h();
        }, busy: o.busy, children: g.reappeared ? "确认停用独立版加载器" : "确认迁移并停用独立版" }),
        /* @__PURE__ */ s.jsx(be, { variant: "quiet", onClick: r.reload, busy: r.loading, children: "重新检测" })
      ] }),
      /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: a ? "当前增强插件已启用。若不立即停用独立版加载器，两套扩展可能同时注入同一段思考内容。" : "不确认也可以：增强插件保持停用，独立版继续工作，两边不会同时注入。" })
    ] }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsxs("p", { className: "panel-note", children: [
        "独立版的后台加载器已停用",
        p?.migratedAt ? `（${ti(p.migratedAt)}）` : "",
        "。继续使用这里的增强插件即可，思考内容只会被注入一次。"
      ] }),
      p?.dataDirPresent ? /* @__PURE__ */ s.jsxs("p", { className: "panel-note", children: [
        "独立版的历史数据仍保留在 ",
        /* @__PURE__ */ s.jsx("code", { children: p.dataDir }),
        "，增强插件不会读取它。确认不再需要后可以自行删除。"
      ] }) : null,
      /* @__PURE__ */ s.jsx("div", { className: "inline-actions", children: /* @__PURE__ */ s.jsx(be, { variant: "quiet", onClick: r.reload, busy: r.loading, children: "重新检测" }) })
    ] }),
    o.error ? /* @__PURE__ */ s.jsx(
      et,
      {
        message: ot(o.error),
        recovery: "独立版没有被改动。排除原因后可以再次确认；这个操作可以安全重复。",
        onDismiss: o.clearError
      }
    ) : null,
    g.showConfirmMessage && d?.result.message ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: d.result.message }) : null,
    p?.detail ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: p.detail }) : null
  ] });
}
function vl({
  title: a,
  subtitle: i,
  icon: r = "plugins",
  tone: o = "default",
  wide: d = !1,
  busy: f = !1,
  onClose: m,
  onConfirm: g,
  confirmDisabled: p = !1,
  dataAttr: h,
  children: k
}) {
  const S = M.useRef(null);
  return M.useEffect(() => {
    S.current?.focus({ preventScroll: !0 });
  }, []), M.useEffect(() => {
    const x = (w) => {
      if (w.key === "Escape") {
        f || (w.preventDefault(), m());
        return;
      }
      if (w.key === "Enter" && g && !f && !p) {
        const E = w.target, B = E?.tagName?.toUpperCase() ?? "";
        if (B === "TEXTAREA" || B === "BUTTON" || B === "A" || B === "INPUT" && E.type === "checkbox") return;
        w.preventDefault(), g();
      }
    };
    return window.addEventListener("keydown", x), () => window.removeEventListener("keydown", x);
  }, [f, p, m, g]), /* @__PURE__ */ s.jsx(
    "div",
    {
      className: "plugin-modal-backdrop",
      role: "presentation",
      onClick: (x) => {
        x.target === x.currentTarget && !f && m();
      },
      children: /* @__PURE__ */ s.jsxs(
        "div",
        {
          ref: S,
          className: `plugin-modal-card${d ? " is-wide" : ""}`,
          role: "dialog",
          "aria-modal": "true",
          "aria-label": a,
          tabIndex: -1,
          ...h,
          children: [
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-head", children: [
              /* @__PURE__ */ s.jsx("span", { className: `plugin-modal-icon ${o === "danger" ? "is-danger" : ""}`, "aria-hidden": "true", children: /* @__PURE__ */ s.jsx(Ne, { name: r, size: 17 }) }),
              /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-heading", children: [
                /* @__PURE__ */ s.jsx("h3", { children: a }),
                i ? /* @__PURE__ */ s.jsx("span", { className: "plugin-modal-sub", children: i }) : null
              ] })
            ] }),
            k
          ]
        }
      )
    }
  );
}
const Kx = {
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
  "extbridge:manage": { title: "管理浏览器扩展桥接", detail: "启停本机扩展代理端口、安装或卸载仅限 agent-gw.kimi.com 的本机证书，以及配置系统自动分流（PAC）。" },
  "storage:blob": { title: "使用增强插件二进制文件存储", detail: "在配额隔离目录内读写图片、音频等插件私有二进制资源。" },
  "ui:hud": { title: "打开置顶迷你监视条", detail: "打开悬浮置顶的迷你监视窗口展示会话态势与快捷审批。" },
  "workspace:read": { title: "只读检查 Git 工作树与文件冲突", detail: "只读查询当前仓库的 Git worktree 列表与跨会话改动文件重叠情况，不修改仓库。" },
  storage: { title: "读写插件本地数据", detail: "仅该插件可读写的隔离本地键值数据。" }
};
function Mo(a) {
  if (a === "net:https")
    return { title: "高风险 · 访问任意公网 HTTPS 服务", detail: "插件可经核心代理向公网 HTTPS 端点发送内容。配置自定义端点之前，请确认接收方可信。" };
  if (a.startsWith("net:")) {
    const i = a.slice(4);
    return i === "localhost" || i === "127.0.0.1" || i === "::1" ? { title: "高风险 · 访问本机服务", detail: `插件可经核心代理连接 ${i} 上的端口。配置端点之前，请确认对应服务可信。` } : { title: `访问 ${i}`, detail: `经核心代理访问 ${i} 的网络请求；其他主机一律拒绝。` };
  }
  return a.startsWith("credentials:") ? { title: `使用凭据 ${a.slice(12)}`, detail: "在出站请求中由核心注入凭据明文，增强插件本身拿不到明文。" } : Kx[a] ?? { title: a, detail: "未识别的能力，请核对增强插件清单。" };
}
function tg({ error: a }) {
  return a ? /* @__PURE__ */ s.jsx(et, { message: a instanceof Error ? a.message : String(a), recovery: ss(a) }) : null;
}
function Vx(a) {
  const [i, r] = M.useState(null), [o, d] = M.useState(""), f = M.useCallback(async () => {
    d("");
    try {
      const m = a.activeSession();
      r(await a.request("bootstrap", m ? { sourceSessionId: m } : {}));
    } catch (m) {
      d(Yt(m));
    }
  }, [a]);
  return M.useEffect(() => {
    f();
  }, [f]), { boot: i, error: o, reload: f };
}
function ng(a) {
  let i = String(a.displayName || a.id || "").trim();
  const r = i.indexOf("/");
  return r > 0 && r < i.length - 1 && !/\s/.test(i.slice(0, r)) && (i = i.slice(r + 1).trim()), i || String(a.id || "");
}
const es = "kimicode-plus.browser-ext", od = {
  sysproxy_read_failed: "读取系统分流设置失败，请检查网络服务后重试。",
  sysproxy_busy: "另一项系统分流操作正在进行，请在它完成后重试。",
  sysproxy_owner_changed: "系统分流已由另一款应用接管，请确认切回或稍后重试。",
  ext_bridge_rollback_failed: "设置保存失败且未能完整恢复，请核对监听端口和系统分流。",
  cert_install_cancelled: "你已取消系统证书安装授权。",
  cert_install_failed: "安装本机专用证书失败，请重试或检查系统权限。",
  cert_trust_unsupported_platform: "当前系统不支持自动安装根证书，请手动信任本机证书。",
  cert_not_trusted: "本机专用证书尚未受系统信任，请先完成证书安装。",
  sysproxy_apply_cancelled: "你已取消系统分流（PAC）配置授权。",
  sysproxy_apply_failed: "配置系统自动分流失败，请检查网络设置或在详情页改用手动分流规则。",
  sysproxy_conflict_pac: "检测到系统正在使用其他自动代理脚本（PAC），未覆盖原规则；请进入详情页查看手动分流规则。",
  sysproxy_no_network_service: "未找到活跃的系统网络接口，请确认已联网后重试。",
  sysproxy_unsupported_platform: "当前系统不支持自动写入系统 PAC，请进入详情页查看手动分流规则。",
  ext_bridge_port_in_use: "监听端口已被占用，请在详情页更换其他端口（如 28768）。",
  ext_bridge_unavailable: "浏览器扩展桥接引擎尚未就绪，请重启 KimiCode+ 核心后重试。",
  SAFE_MODE: "当前处于安全模式，已暂停浏览器扩展桥接操作。"
};
function Yx(a) {
  if (typeof a == "string") return a;
  if (a && typeof a == "object") {
    const i = a;
    if (typeof i.message == "string" && i.message.trim()) return i.message;
    if (typeof i.code == "string" && i.code.trim()) return i.code;
  }
  return a ? String(a) : "";
}
function ag(a) {
  const r = Yx(a).trim();
  if (!r) return "开启浏览器扩展桥接失败，请稍后重试。";
  if (od[r]) return od[r];
  for (const [o, d] of Object.entries(od))
    if (r.includes(o)) return d;
  return r;
}
function gl(a) {
  return a.id === es || (a.capabilities ?? []).includes("extbridge:manage");
}
function cd(a) {
  return !a?.enabled || !a.runtime?.running || !a.runtime?.cert?.trusted || a.runtime?.systemProxy?.siblingOwner ? !1 : a.autoSystemProxy === !1 ? !0 : !!(a.runtime?.systemProxy?.active || a.runtime?.systemProxy?.conflictPac);
}
function $x(a) {
  const {
    pluginId: i,
    origin: r,
    loading: o,
    busy: d,
    error: f,
    syncMode: m,
    selectedIds: g,
    hideOfficial: p,
    quickModelId: h,
    safeMode: k,
    state: S,
    onClose: x,
    onConfirm: w,
    onDirty: E,
    onError: B,
    onSyncMode: Y,
    onSelectedIds: v,
    onHideOfficial: b,
    onQuickModelId: T
  } = a.setup, _ = Array.isArray(S?.models) ? S.models : [], q = new Set(_.map((R) => R.id)), N = new Set(g.filter((R) => q.has(R))), C = S?.runtime?.systemProxy, L = C?.siblingOwner?.appName || "KimiWork +", $ = !!C?.siblingOwner, W = C?.chainedProxy || "", O = d ? "正在开启接入…" : $ ? "切回 KimiCode+ 并开启" : "确认并开启接入", P = d || o || k;
  return /* @__PURE__ */ s.jsxs(
    vl,
    {
      title: "配置并开启「浏览器扩展桥接」",
      subtitle: "Chrome / Edge 官方 Kimi 扩展 · 零重复录 Key",
      icon: "external",
      wide: !0,
      busy: d,
      onClose: x,
      onConfirm: w,
      confirmDisabled: P,
      dataAttr: { "data-ekd-extbridge-setup-modal": i },
      children: [
        o && !S ? /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-desc", children: "正在读取当前 Kimi Code 模型列表与代理状态…" }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsxs("div", { className: "plugin-eb-section", children: [
            /* @__PURE__ */ s.jsx("span", { className: "plugin-eb-section-label", children: "1. 模型导入方式" }),
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-eb-radio-list", role: "radiogroup", "aria-label": "模型导入方式", children: [
              /* @__PURE__ */ s.jsxs("label", { className: `plugin-eb-radio-card${m === "all" ? " is-selected" : ""}`, children: [
                /* @__PURE__ */ s.jsx(
                  "input",
                  {
                    type: "radio",
                    name: "ekd-eb-sync-mode",
                    value: "all",
                    checked: m === "all",
                    disabled: d,
                    onChange: () => {
                      E(), Y("all"), B(null);
                    }
                  }
                ),
                /* @__PURE__ */ s.jsxs("span", { className: "plugin-eb-radio-copy", children: [
                  /* @__PURE__ */ s.jsx("strong", { children: "同步全部 Kimi Code 模型（推荐）" }),
                  /* @__PURE__ */ s.jsxs("span", { children: [
                    "直接复用 Kimi Code 当前已配置的全部模型（已发现 ",
                    _.length,
                    " 个），后续增删模型自动保持一致。"
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ s.jsxs("label", { className: `plugin-eb-radio-card${m === "selected" ? " is-selected" : ""}`, children: [
                /* @__PURE__ */ s.jsx(
                  "input",
                  {
                    type: "radio",
                    name: "ekd-eb-sync-mode",
                    value: "selected",
                    checked: m === "selected",
                    disabled: d,
                    onChange: () => {
                      E(), Y("selected"), B(null), g.length === 0 && _.length > 0 && v(_.map((R) => R.id));
                    }
                  }
                ),
                /* @__PURE__ */ s.jsxs("span", { className: "plugin-eb-radio-copy", children: [
                  /* @__PURE__ */ s.jsx("strong", { children: "仅导入选定模型" }),
                  /* @__PURE__ */ s.jsx("span", { children: "只把下面勾选的模型加入浏览器扩展侧边栏下拉框，减少下拉列表长度。" })
                ] })
              ] })
            ] }),
            m === "selected" ? /* @__PURE__ */ s.jsxs("div", { className: "plugin-eb-picker", "data-ekd-extbridge-model-picker": "true", children: [
              /* @__PURE__ */ s.jsxs("div", { className: "plugin-eb-picker-bar", children: [
                /* @__PURE__ */ s.jsx("span", { children: _.length > 0 ? `已勾选 ${N.size} / ${_.length} 个模型` : "暂未读取到 Kimi Code 模型配置" }),
                _.length > 0 ? /* @__PURE__ */ s.jsxs("span", { className: "plugin-eb-picker-tools", children: [
                  /* @__PURE__ */ s.jsx(
                    "button",
                    {
                      type: "button",
                      className: "plugin-card-link",
                      disabled: d || N.size === _.length,
                      onClick: () => {
                        E(), v(_.map((R) => R.id)), B(null);
                      },
                      children: "全选"
                    }
                  ),
                  /* @__PURE__ */ s.jsx(
                    "button",
                    {
                      type: "button",
                      className: "plugin-card-link",
                      disabled: d || N.size === 0,
                      onClick: () => {
                        E(), v([]);
                      },
                      children: "清空"
                    }
                  )
                ] }) : null
              ] }),
              _.length > 0 ? /* @__PURE__ */ s.jsx("div", { className: "plugin-eb-picker-grid", children: _.map((R) => {
                const D = ng(R), G = N.has(R.id);
                return /* @__PURE__ */ s.jsxs(
                  "label",
                  {
                    className: "plugin-eb-picker-item",
                    title: R.providerLabel ? `${D} · ${R.providerLabel}` : D,
                    children: [
                      /* @__PURE__ */ s.jsx(
                        "input",
                        {
                          type: "checkbox",
                          checked: G,
                          disabled: d,
                          onChange: (H) => {
                            E();
                            const I = new Set(N);
                            H.target.checked ? I.add(R.id) : I.delete(R.id), v([...I]), B(null);
                          }
                        }
                      ),
                      /* @__PURE__ */ s.jsx("span", { className: "plugin-eb-picker-name", children: D }),
                      R.providerLabel ? /* @__PURE__ */ s.jsx("span", { className: "plugin-eb-picker-prov", children: R.providerLabel }) : null
                    ]
                  },
                  R.id
                );
              }) }) : null
            ] }) : null,
            /* @__PURE__ */ s.jsxs("label", { className: `plugin-eb-check-card${p ? " is-selected" : ""}`, children: [
              /* @__PURE__ */ s.jsx(
                "input",
                {
                  type: "checkbox",
                  checked: p,
                  disabled: d,
                  onChange: (R) => {
                    E(), b(R.target.checked);
                  }
                }
              ),
              /* @__PURE__ */ s.jsxs("span", { className: "plugin-eb-radio-copy", children: [
                /* @__PURE__ */ s.jsx("strong", { children: "隐藏官方模型" }),
                /* @__PURE__ */ s.jsx("span", { children: "仅显示 Kimi Code 导入的模型；不勾选时官方模型排在前面，导入模型排在后面。" })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { className: "plugin-eb-section", children: [
            /* @__PURE__ */ s.jsx("label", { className: "plugin-eb-section-label", htmlFor: "ekd-eb-quick-model", children: "2. 网页划词解释 / 翻译模型" }),
            /* @__PURE__ */ s.jsxs(
              "select",
              {
                id: "ekd-eb-quick-model",
                className: "plugin-eb-select",
                value: h,
                disabled: d,
                onChange: (R) => {
                  E(), T(R.target.value);
                },
                children: [
                  /* @__PURE__ */ s.jsx("option", { value: "", children: "官方默认（不替换网页划词，侧边栏仍可自由选择 kcp/ 模型）" }),
                  _.map((R) => {
                    const D = ng(R), G = R.providerLabel ? ` · ${R.providerLabel}` : "", H = R.protocol && R.protocol !== "openai" ? ` [${R.protocol}]` : "", I = R.id === S?.recommendedModelId ? " · 推荐" : "";
                    return /* @__PURE__ */ s.jsx("option", { value: R.id, children: `${D}${G}${H}${I}` }, R.id);
                  })
                ]
              }
            ),
            /* @__PURE__ */ s.jsx("p", { className: "plugin-eb-hint", children: "网页划词悬浮条没有单独的模型下拉框：选「官方默认」保持官方划词，或在这里固定指定一个 Kimi Code 模型。" })
          ] }),
          $ ? /* @__PURE__ */ s.jsx(Ut, { tone: "warn", children: /* @__PURE__ */ s.jsxs("p", { children: [
            "当前浏览器扩展分流正由 ",
            L,
            " 负责；确认后会平滑切回 KimiCode+，原有系统代理设置会自动保留。"
          ] }) }) : /* @__PURE__ */ s.jsxs("p", { className: "plugin-modal-trust", children: [
            "确认后会自动信任仅限 agent-gw.kimi.com 的本机专用证书并配置系统分流",
            W ? `（自动串联现有代理 ${W}，不冲突）` : "（兼容无代理与 TUN 模式）",
            "，关闭开关即自动还原。"
          ] })
        ] }),
        f ? /* @__PURE__ */ s.jsx(et, { message: f, onDismiss: () => B(null) }) : null,
        /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-actions", children: [
          /* @__PURE__ */ s.jsx(be, { variant: "quiet", onClick: x, disabled: d, children: r === "install" ? "稍后开启" : "取消" }),
          /* @__PURE__ */ s.jsx(
            be,
            {
              variant: "primary",
              icon: "check",
              onClick: w,
              busy: d,
              disabled: P,
              children: O
            }
          )
        ] })
      ]
    }
  );
}
function Px(a, i) {
  return a.flatMap((r) => {
    const o = i[r.id];
    return r.state !== "UNINSTALLED" && o?.updateAvailable && o.canApply ? [{ plugin: r, update: o }] : [];
  });
}
async function Xx(a, i, r) {
  const o = [], d = [];
  for (const [f, m] of a.entries()) {
    r?.(f, a.length, m);
    try {
      await i(m), o.push(m);
    } catch (g) {
      d.push({
        id: m.plugin.id,
        name: m.plugin.name || m.plugin.id,
        message: g instanceof Error ? g.message : String(g)
      });
    }
  }
  return { succeeded: o, failed: d, total: a.length };
}
function Zx(a) {
  return a.state !== "UNINSTALLED" && a.state !== "CORRUPT" && !!(a.compatible || a.enabled);
}
function Qx(a) {
  return !("has" in a.quickBusyIds ? a.quickBusyIds.has(a.pluginId) : a.quickBusyIds.includes(a.pluginId)) && a.updatingPluginId !== a.pluginId;
}
function Fx(a) {
  return a.quickBusyIds.includes(a.pluginId) || a.updatingPluginId === a.pluginId || !!a.detailBusyForPlugin || !a.enabled && a.safeMode;
}
function Jx(a) {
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
function lg(a) {
  return a instanceof Xn && a.code === "PLUGIN_MIGRATION_REQUIRED";
}
const Wx = "kimicode-plus.kct", ek = "kimicode-plus.monitor", tk = {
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
}, ud = {
  ENABLED: "已启用",
  DISABLED: "已停用",
  BLOCKED: "已阻止启用",
  FAULTED: "出错",
  CORRUPT: "文件异常",
  INCOMPATIBLE: "未在此版本验证",
  UNINSTALLED: "已卸载"
}, nk = {
  PLUGIN_ACTIVATION_FAILED: "增强插件启动失败",
  PLUGIN_MOUNT_FAILED: "增强插件界面挂载失败",
  PLUGIN_DECORATE_FAILED: "增强插件装饰宿主内容失败",
  PLUGIN_EVENT_FAILED: "增强插件处理事件失败",
  PLUGIN_EVENT_POLL_FAILED: "增强插件事件订阅中断",
  PLUGIN_SETTINGS_FAILED: "增强插件设置页加载失败",
  RENDERER_ERROR: "增强插件运行时报错"
};
function ak(a) {
  const i = a.trim(), r = /^([A-Z][A-Z0-9_]{2,}):\s*([\s\S]*)$/.exec(i);
  if (!r)
    return { title: i || "增强插件已停止", detail: i, code: null };
  const o = r[1] ?? "", d = (r[2] ?? "").trim() || i;
  return {
    title: nk[o] ?? "增强插件已停止",
    detail: d,
    code: o || null
  };
}
function lk({ reason: a }) {
  const i = ak(a);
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
const dd = "kimicode-plus.scheduler";
function sk({ embedded: a = !1, host: i = null, onDetailChange: r }) {
  const o = Sl("plugins/list", () => Me.plugins.list()), d = Sl("plugins/updates", () => Me.plugins.updates()), [f, m] = M.useState(null), g = M.useRef(null), p = M.useRef(null), h = M.useRef(/* @__PURE__ */ new Map()), [k, S] = M.useState(null), [x, w] = M.useState("all"), [E, B] = M.useState("all"), [Y, v] = M.useState(un.features), [b, T] = M.useState(!1), [_, q] = M.useState(!1), [N, C] = M.useState(!1), [L, $] = M.useState(""), [W, O] = M.useState(null), [P, R] = M.useState(null), [D, G] = M.useState([]), [H, I] = M.useState(!1), [z, ie] = M.useState(!1), [ce, A] = M.useState(null), [Z, J] = M.useState(!1), [te, F] = M.useState(!1), [fe, ge] = M.useState(!1), [le, Se] = M.useState(null), [Ge, ze] = M.useState(!1), [Te, it] = M.useState(!1), [Le, mt] = M.useState(null), ve = El(), [Ue, je] = M.useState(!1), [Ce, ht] = M.useState(null), [ct, tn] = M.useState([]), ln = M.useRef(/* @__PURE__ */ new Set()), Ct = M.useRef(0), [is, Bt] = M.useState(null), [rs, Rn] = M.useState(null), [nn, Al] = M.useState(!1), [qa, Mn] = M.useState(null), [Nt, ut] = M.useState(null), [sn, dt] = M.useState(!1), [Dt, me] = M.useState(!1), [_e, Fe] = M.useState({ completed: 0, total: 0, name: "" }), [xt, tt] = M.useState(null), It = M.useRef(!1), [qt, ta] = M.useState(null), [Sr, na] = M.useState(null), [Tl, dn] = M.useState(null), [aa, Ke] = M.useState(null), [Et, wr] = M.useState(un.extBridge), [os, On] = M.useState(() => un.extBridge !== null), [jr, oi] = M.useState(() => xx()), [bn, kt] = M.useState(null), [Xt, Ha] = M.useState("toggle"), [ci, Nr] = M.useState(!1), [la, ui] = M.useState(!1), [_l, sa] = M.useState(null), [Zn, ya] = M.useState("all"), [Ga, ba] = M.useState([]), [At, di] = M.useState(!1), [Cl, ia] = M.useState(""), Ln = M.useRef(!1), Dl = M.useRef(null), [cs, fi] = M.useState(() => {
    try {
      return window.sessionStorage.getItem("ekd.pendingPluginFocus");
    } catch {
      return null;
    }
  }), gt = (U, X) => {
    S(
      X ? { message: U, actionLabel: X.label, onAction: X.onClick } : { message: U }
    );
  };
  M.useEffect(() => {
    o.data && (un.list = o.data);
  }, [o.data]), M.useEffect(() => {
    d.data && (un.updates = d.data);
  }, [d.data]), M.useEffect(() => {
    if (!i) return;
    let U = !0;
    qh(i).then((re) => {
      U && (un.features = re, v(re));
    }).catch(() => {
    });
    const X = i.subscribe("features", (re) => {
      !U || !re || typeof re != "object" || typeof re.multiSession == "boolean" && v((ye) => {
        const we = {
          ...ye ?? { planner: !1, multiSession: !1 },
          multiSession: re.multiSession
        };
        return un.features = we, we;
      });
    });
    return () => {
      U = !1, X();
    };
  }, [i]);
  const Qn = ve.busy || Ue || b || !!Nt || Dt || !!qt || ct.length > 0 || la, Rl = M.useRef(!1);
  Rl.current = Qn;
  const zn = M.useRef(o.reload);
  zn.current = o.reload;
  const rn = M.useRef(d.reload);
  rn.current = d.reload;
  const Ka = M.useRef(null);
  Ka.current || (Ka.current = Jx({
    isBusy: () => Rl.current || ln.current.size > 0,
    reloadPlugins: () => zn.current(),
    reloadUpdates: () => rn.current()
  })), M.useEffect(() => {
    const U = Ka.current, X = i?.subscribe("plugins", () => U.notify(!0)), re = Yo()?.subscribe?.(() => U.notify(!1));
    return () => {
      X?.(), re?.();
    };
  }, [i]), M.useEffect(() => {
    Ka.current?.flushIfIdle();
  }, [Qn, ct.length]);
  const us = (U) => ct.includes(U), ds = (U) => {
    ln.current.add(U), tn((X) => X.includes(U) ? X : [...X, U]);
  }, pi = (U) => {
    ln.current.delete(U), tn((X) => X.filter((re) => re !== U)), Ka.current?.flushIfIdle();
  };
  M.useEffect(() => {
    if (!k) return;
    const U = setTimeout(() => S(null), k.actionLabel ? 5200 : 3600);
    return () => clearTimeout(U);
  }, [k]);
  const Un = o.data ?? un.list, mi = rs ?? d.data ?? un.updates, bt = mi?.items ?? {}, ra = Nt !== null || Dt, Va = !Un && !o.error || !mi && !d.error, Zt = M.useMemo(
    () => Un?.items ?? [],
    [Un?.items]
  ), vn = M.useMemo(
    () => Zt.filter((U) => U.state !== "UNINSTALLED" && gl(U))[0] ?? null,
    [Zt]
  ), hi = !!vn, pe = M.useMemo(() => Zt.find((U) => U.id === f && U.state !== "UNINSTALLED") ?? null, [Zt, f]), xn = !!pe;
  function fs(U) {
    un.extBridge = U, wr(U);
  }
  function oa() {
    kx(), oi(!0);
  }
  async function Ml() {
    try {
      const U = i ? await i.request("extbridge.status") : await Me.extbridge.status();
      return U && typeof U == "object" ? (fs(U), On(!0), U) : (On(!0), null);
    } catch {
      return On(!0), null;
    }
  }
  M.useEffect(() => {
    if (!Un) return;
    if (!hi) {
      fs(null), On(!0);
      return;
    }
    let U = !0;
    un.extBridge === null && On(!1);
    const X = () => {
      (i ? i.request("extbridge.status") : Me.extbridge.status()).then((we) => {
        U && (we && typeof we == "object" && fs(we), On(!0));
      }).catch(() => {
        U && On(!0);
      });
    };
    X();
    const re = i?.subscribe("extbridge", () => {
      U && X();
    });
    return () => {
      U = !1, re?.();
    };
  }, [!!Un, hi, i]);
  async function ca(U, X) {
    Ln.current = !1, Dl.current = U, kt(U), Ha(X), sa(null), Nr(!0);
    const re = (ye) => {
      const we = Array.isArray(ye.models) ? ye.models : [], $t = new Set(we.map((vt) => vt.id)), Ye = ye.modelSyncMode === "selected" ? "selected" : "all", Qe = Array.isArray(ye.selectedModelIds), $e = Qe ? ye.selectedModelIds.filter((vt) => $t.has(vt)) : [];
      ya(Ye), ba(
        Ye === "selected" && Qe || $e.length > 0 ? $e : we.map((vt) => vt.id)
      ), di(!!ye.hideOfficialModels), ia(
        (ye.overrideQuickActions || ye.overrideOfficial) && ye.targetModelId || ""
      );
    };
    Et && re(Et);
    try {
      const ye = await Ml();
      ye && Dl.current === U && !Ln.current && re(ye);
    } finally {
      Dl.current === U && Nr(!1);
    }
  }
  function Jo() {
    if (la) return;
    const U = Xt;
    Dl.current = null, Ln.current = !1, kt(null), sa(null), oa(), U === "install" && gt("已安装「浏览器扩展桥接」，拨动开关即可配置并开启接入。");
  }
  async function Wo() {
    if (!bn || la) return;
    const U = bn, X = Array.isArray(Et?.models) ? Et.models : [], re = new Set(X.map((Qe) => Qe.id)), ye = Ga.filter((Qe) => re.has(Qe));
    if (Zn === "selected" && X.length > 0 && ye.length === 0) {
      sa("请至少勾选 1 个要导入的模型，或选择「同步全部 Kimi Code 模型」。");
      return;
    }
    ui(!0), sa(null), Bt(null);
    const $t = !Zt.find((Qe) => Qe.id === U)?.enabled;
    let Ye = !1;
    try {
      if ($t) {
        if ((await Me.plugins.enable(U)).state === "BLOCKED") {
          kt(null), gt("「浏览器扩展桥接」被门禁拦截，已打开详情页查看原因。"), Ht(U);
          return;
        }
        Ye = !0, await on();
      }
      const Qe = !!Et?.runtime?.systemProxy?.siblingOwner, $e = {
        enabled: !0,
        injectModels: !0,
        hideOfficialModels: At,
        modelSyncMode: Zn,
        selectedModelIds: Zn === "selected" ? ye : [],
        targetModelId: Cl,
        overrideQuickActions: !!Cl,
        overrideOfficial: !!(Cl && Et?.overrideOfficial),
        autoSystemProxy: !0,
        allowHandover: Qe
      }, vt = i ? await i.request("extbridge.takeover", $e) : await Me.extbridge.takeover($e);
      vt?.state && (fs(vt.state), On(!0)), oa(), Dl.current = null, Ln.current = !1, kt(null), o.reload();
      const Ul = typeof vt?.takeover?.warning == "string" ? vt.takeover.warning : "";
      Ul ? gt(ag(Ul), { label: "查看详情", onClick: () => Ht(U) }) : vt?.state?.runtime?.modelsSyncedAt ? gt(
        "浏览器扩展桥接已开启生效，可在 Chrome / Edge 的 Kimi 扩展侧边栏选用 kcp/ 模型。",
        { label: "查看详情", onClick: () => Ht(U) }
      ) : gt(
        "浏览器扩展桥接已开启。若开启前刚打开过扩展，旧缓存到期后会自动同步，之后每次改动 5 秒内生效。",
        { label: "查看详情", onClick: () => Ht(U) }
      );
    } catch (Qe) {
      Ye && (await Me.plugins.disable(U).catch(() => {
      }), await on().catch(() => {
      }), o.reload()), Ml(), sa(ag(Qe));
    } finally {
      ui(!1);
    }
  }
  const ps = P?.privilegedCapabilities ?? [], kn = D.some((U) => ps.includes(U));
  M.useEffect(() => {
    r?.(xn);
  }, [xn, r]), M.useEffect(() => {
    if (xn) {
      let U = p.current;
      for (; U && !(U instanceof HTMLElement && (U.scrollTop > 0 && (U.scrollTop = 0), U.classList.contains("settings-dialog") || U.classList.contains("ui-dialog") || U.getAttribute("role") === "dialog")); )
        if (U.parentElement)
          U = U.parentElement;
        else {
          const X = U.getRootNode?.();
          U = X && "host" in X ? X.host : null;
        }
      p.current?.focus({ preventScroll: !0 });
    } else if (g.current) {
      const U = h.current.get(g.current);
      U?.scrollIntoView?.({ block: "nearest" }), U?.focus(), g.current = null;
    }
  }, [xn]);
  function Ht(U) {
    g.current = U, F(!1), ge(!1), dn(null), Ke(null), m(U);
  }
  const ms = M.useCallback(() => {
    m((U) => (U && (g.current = U), null)), F(!1), ge(!1), dn(null), Ke(null);
  }, []);
  M.useEffect(() => {
    const U = (ye) => {
      const we = ye.detail?.id;
      typeof we == "string" && we.trim() && fi(we.trim());
    }, X = () => {
      m((ye) => (ye && (g.current = ye), null)), F(!1), ge(!1), dn(null), Ke(null);
    }, re = () => {
      oi(!0);
    };
    return window.addEventListener("ekd:focus-plugin", U), window.addEventListener("ekd:plugins-tab-reselect", X), window.addEventListener("ekd:feature-notice-seen", re), () => {
      window.removeEventListener("ekd:focus-plugin", U), window.removeEventListener("ekd:plugins-tab-reselect", X), window.removeEventListener("ekd:feature-notice-seen", re);
    };
  }, []);
  async function ua() {
    if (!(nn || Nt !== null || Dt || qt !== null)) {
      Al(!0), Mn(null), Bt(null);
      try {
        const U = await Me.plugins.checkUpdates();
        un.updates = U, Rn(U);
        const X = Object.values(U.items ?? {}).filter(
          (ye) => ye.updateAvailable
        ).length, re = jd(U.items ?? {}, Zt).filter((ye) => ye.installAvailable).length;
        X > 0 ? gt(`发现 ${X} 个官方扩展可在线更新。`) : re > 0 ? gt(`官方扩展目录已更新，共 ${re} 项可按需安装。`) : gt("当前官方扩展均已是最新版本。");
      } catch (U) {
        Mn(ot(U) || "无法检查扩展更新，请稍后重试。");
      } finally {
        Al(!1);
      }
    }
  }
  async function da(U) {
    if (!(!i || b)) {
      T(!0), Bt(null), Ke(null);
      try {
        const X = Y ?? await qh(i).catch(() => ({ planner: !1, multiSession: !1 })), re = await Bv(i, { ...X, multiSession: U });
        un.features = re, v(re), q(!1);
        const ye = zt(br);
        gt(
          U ? `已开启「${ye.displayName}」，可在 ${ye.entryHint} 使用` : `已关闭「${ye.displayName}」。`
        );
      } catch (X) {
        const re = ot(X) || "切换会话并排失败，请稍后重试。";
        _ ? Ke(re) : Bt(re);
      } finally {
        T(!1);
      }
    }
  }
  async function gi(U) {
    if (!(qt !== null || Nt !== null || Dt || nn || ve.busy || Ue)) {
      ta(U.pluginId), Bt(null), Mn(null), Ke(null), ve.clearError();
      try {
        let X = U;
        if (!X.installAvailable) {
          let Ye = await Me.plugins.updates().catch(() => null);
          Ye?.items?.[U.pluginId]?.installAvailable || (Ye = await Me.plugins.checkUpdates()), Ye && (un.updates = Ye, Rn(Ye), X = Ye.items?.[U.pluginId] ?? X);
        }
        if (!X.installAvailable || !X.canApply) {
          Ke(X.cannotApplyReason || "无法获取已签名的官方扩展包，请检查网络后重试。");
          return;
        }
        let re = await Me.plugins.installOfficial(X.pluginId, {
          expectedVersion: X.latestVersion,
          confirmCapabilities: !0,
          confirmPrivileged: !0
        });
        if (re.id === es) {
          oa(), na(null), Ke(null), o.reload();
          const Ye = await Me.plugins.updates().catch(() => null);
          Ye ? (un.updates = Ye, Rn(Ye)) : d.reload(), ca(re.id, "install");
          return;
        }
        let ye = !1;
        if (!re.enabled && re.state === "DISABLED" && re.compatible !== !1)
          try {
            re = await Me.plugins.enable(re.id);
          } catch (Ye) {
            if (lg(Ye))
              ye = !0;
            else
              throw Ye;
          }
        const we = await Go();
        na(null), Ke(null);
        const $t = zt(re.id, {
          name: re.name,
          description: re.description,
          category: re.category ?? X.category,
          entryHint: re.entryHint ?? X.entryHint
        });
        ye || re.state === "BLOCKED" ? gt(
          `已安装「${$t.displayName}」，完成迁移确认后即可启用。`,
          { label: "查看详情", onClick: () => Ht(re.id) }
        ) : we ? Bt(`已安装「${$t.displayName}」，但界面同步失败：${we}`) : gt(
          `已安装「${$t.displayName}」，可在 ${$t.entryHint} 使用`,
          re.hasSettings ? { label: "打开设置", onClick: () => Ht(re.id) } : void 0
        ), await Bn(), re.enabled && await wn(re);
      } catch (X) {
        const re = ot(X) || "官方扩展安装失败，请稍后重试。";
        Ke(re);
      } finally {
        ta(null);
      }
    }
  }
  async function hs(U, X) {
    if (!(Nt !== null || nn || It.current || ln.current.has(U.id) || xn && f === U.id && ve.busy)) {
      ut(U.id), Bt(null), Mn(null), Ke(null), ve.clearError();
      try {
        const re = await yi(U, X);
        dn(null), Ke(null);
        const ye = zt(re.id, re);
        gt(`已将「${ye.displayName}」热更新到 v${re.version}，无需重启 Kimi Code。`), await Bn(), f === U.id && Sn.reload();
      } catch (re) {
        const ye = ot(re) || "扩展更新失败，已保持原版本。";
        Ke(ye), f === U.id ? Mn(ye) : Bt(ye);
      } finally {
        ut(null);
      }
    }
  }
  async function yi(U, X) {
    const re = await Me.plugins.update(U.id, {
      expectedVersion: X.latestVersion,
      confirmCapabilities: !0,
      confirmPrivileged: !0
    }), ye = await Go();
    if (ye) throw new Error(`已更新到 v${re.version}，但界面同步失败：${ye}`);
    return await o.reload(), re;
  }
  async function Bn() {
    Rn(null), await Promise.all([o.reload(), d.reload()]);
  }
  async function In(U) {
    if (!(It.current || U.length === 0)) {
      It.current = !0, me(!0), tt(null), Bt(null), Mn(null), Ke(null), ve.clearError();
      try {
        const X = await Xx(U, async ({ plugin: re, update: ye }) => {
          ut(re.id);
          try {
            await yi(re, ye);
          } finally {
            ut(null);
          }
        }, (re, ye, we) => {
          Fe({ completed: re, total: ye, name: we ? zt(we.plugin.id, we.plugin).displayName : "" });
        });
        tt(X), dt(!1), await Bn(), X.failed.length === 0 ? gt(`已完成 ${X.succeeded.length} 个官方扩展更新，无需重启 Kimi Code。`) : X.succeeded.length > 0 && gt(`已更新 ${X.succeeded.length} 个，${X.failed.length} 个失败；失败原因见下方。`);
      } finally {
        It.current = !1, me(!1), ut(null);
      }
    }
  }
  const Sn = Sl(
    `plugins/activity/${f ?? ""}`,
    async () => f ? (await Me.plugins.activity(f)).items : [],
    { enabled: !!f }
  );
  M.useEffect(() => {
    if (!cs || Va) return;
    const U = cs, X = Zt.find((re) => re.id === U && re.state !== "UNINSTALLED");
    if (!(X && gl(X) && X.enabled && !os)) {
      fi(null);
      try {
        window.sessionStorage.getItem("ekd.pendingPluginFocus") === U && window.sessionStorage.removeItem("ekd.pendingPluginFocus");
      } catch {
      }
      if (w("all"), B("all"), X) {
        gl(X) && (!X.enabled || !cd(Et)) ? ca(X.id, "toggle") : Ht(X.id);
        return;
      }
      bt[U] && (m(null), Ke(null), na(U));
    }
  }, [cs, Va, Zt, bt, Et, os]);
  async function on() {
    Ct.current += 1, je(!0), ht(null);
    try {
      ht(await Go());
    } finally {
      Ct.current = Math.max(0, Ct.current - 1), Ct.current === 0 && je(!1);
    }
  }
  async function wn(U) {
    if (!(!(U.id === dd || (U.capabilities ?? []).includes("schedule:manage")) || !i))
      try {
        const re = await i.request("attach.status");
        if (re?.agent?.enabled) {
          Se(null);
          return;
        }
        it(!1), mt(null), Se({
          pluginName: U.name || U.id,
          platform: re?.platform ?? "",
          autoAttachKind: re?.autoAttachKind ?? "",
          available: re?.available !== !1,
          unavailableReason: re?.unavailableReason ?? "",
          dailyInstance: re?.host?.dailyInstance === !0
        });
      } catch {
      }
  }
  async function gs() {
    if (!(!i || !le)) {
      ze(!0), mt(null);
      try {
        await i.request("attach.enable", { allowDailyInstance: Te }), Se(null), gt("已开启「随 Kimi Code 自动接入」。Kimi Code 重启后定时任务将自动恢复接入并按时运行。"), typeof window < "u" && window.dispatchEvent(new CustomEvent("ekd:attach-changed"));
      } catch (U) {
        mt(ot(U) || "开启自动接入失败，请稍后在「状态与诊断」中重试。");
      } finally {
        ze(!1);
      }
    }
  }
  async function Ol(U) {
    await on();
    const X = zt(U.id, U);
    gt(`「${X.displayName}」现在${ud[U.state] ?? rd(U.state)}。`), o.reload(), Sn.reload();
  }
  async function Ya(U, X, re) {
    if (It.current) return;
    if (X === "uninstall") {
      await ve.run(() => Me.plugins.uninstall(U, re)) && (U === es && oa(), await on(), ge(!1), pe?.source === "BUNDLED" && w("available"), m(null), gt(re?.deleteData ? "增强插件及其本地数据已删除。" : "增强插件已卸载，已保留本地数据。"), await Bn());
      return;
    }
    if (X === "enable") {
      const we = Zt.find(($t) => $t.id === U);
      if (we && gl(we)) {
        ca(U, "detail");
        return;
      }
    }
    const ye = await ve.run(() => X === "enable" ? Me.plugins.enable(U) : Me.plugins.disable(U));
    if (ye && "state" in ye) {
      ds(U);
      try {
        await Ol(ye);
      } finally {
        pi(U);
      }
      X === "enable" ? await wn(ye) : (U === dd && Se(null), gl(ye) && (oa(), Ml()));
    }
  }
  async function ys(U, X) {
    if (!(It.current || !Qx({ pluginId: U.id, quickBusyIds: ln.current, updatingPluginId: Nt }))) {
      if (X && gl(U)) {
        Bt(null), ca(U.id, "toggle");
        return;
      }
      Bt(null), ds(U.id);
      try {
        const re = X ? await Me.plugins.enable(U.id) : await Me.plugins.disable(U.id);
        if (await Ol(re), X && re.state === "BLOCKED") {
          const ye = zt(re.id, re);
          gt(`「${ye.displayName}」被门禁拦截，已打开详情页查看原因。`), Ht(U.id);
          return;
        }
        X ? await wn(re) : (U.id === dd && Se(null), gl(U) && (oa(), Ml()));
      } catch (re) {
        if (lg(re)) {
          const ye = zt(U.id, U);
          gt(`「${ye.displayName}」需要先完成独立版迁移，已打开详情页。`), Ht(U.id), o.reload();
        } else
          Bt(ot(re));
      } finally {
        pi(U.id);
      }
    }
  }
  function $a() {
    C(!1), $(""), R(null), G([]), I(!1), J(!1), O(null), ve.clearError();
  }
  async function bi(U) {
    if (!i) return;
    if (U === "directory")
      return (await i.request("host.pickDirectory", { title: "选择增强插件文件夹" }))?.path;
    const X = await i.request("host.pickFiles", { title: "选择增强插件 .zip 包", filters: [{ name: "ZIP 插件包", extensions: ["zip"] }], single: !0 });
    return (X?.find((re) => /\.zip$/i.test(re.name || re.path)) ?? X?.[0])?.path;
  }
  async function Qt(U) {
    if (!(!i || ce || z)) {
      A(U), O(null);
      try {
        const X = await bi(U);
        X && $(X);
      } catch (X) {
        O(ot(X) || "无法打开文件选择器，请手动输入路径。");
      } finally {
        A(null);
      }
    }
  }
  async function fa() {
    if (!(z || ce)) {
      if (ve.clearError(), J(!1), O(null), R(null), G([]), !L.trim()) {
        O("请填写增强插件文件夹或 zip 的完整路径。");
        return;
      }
      ie(!0);
      try {
        const U = await Me.plugins.preview(L.trim());
        R(U), G(H ? [] : U.capabilities);
      } catch (U) {
        O(ot(U) || "无法读取这个增强插件包。");
      } finally {
        ie(!1);
      }
    }
  }
  async function bs() {
    if (!P || ve.busy || kn && !Z) return;
    O(null);
    const U = await ve.run(async () => {
      try {
        return await Me.installPlugin(L.trim(), P.packageDigest, D, kn ? !0 : void 0);
      } catch (X) {
        throw X instanceof Xn && X.code === "PLUGIN_PACKAGE_CHANGED" && (R(null), G([]), J(!1), I(!0)), X;
      }
    });
    U && "state" in U && (await on(), $a(), Ht(U.id), gt(`已安装「${U.name}」。增强插件保持停用，可以从详情页启用。`), o.reload());
  }
  async function Pa(U) {
    const X = await ve.run(() => Me.plugins.forceEnable(U));
    X && "state" in X && (await on(), F(!1), gt(`「${X.name || X.id}」已强制启用。它未在当前宿主版本验证。`), o.reload(), Sn.reload(), await wn(X));
  }
  async function vi(U, X) {
    if (!(Gt || Qn)) {
      S(null), Bt(null), ta(U);
      try {
        const re = await ve.run(async () => {
          if (X) {
            const we = await Me.plugins.get(U);
            if (!we.official || we.revision !== X.revision || we.version !== X.version || we.enabled !== X.enabled)
              throw new Error("插件状态已变化，请核对后重新授权。");
            await Me.plugins.uninstall(U, { deleteData: !1 }), w("available");
          }
          const ye = await Me.plugins.restore(U);
          if (X && !ye.capabilities?.includes("models:write"))
            throw new Error("已恢复内置版，但缺少模型写入权限，请更新修改版核心。");
          return X?.enabled ? Me.plugins.enable(U) : ye;
        });
        await on(), await Bn(), re && "state" in re && (w("installed"), Ht(U), gt(`已恢复内置版 v${re.version}，${re.enabled ? "已启用。" : "请点击「启用增强插件」。"}`));
      } finally {
        ta(null);
      }
    }
  }
  const Gt = !!Un?.safeMode, Ll = Ce ? /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
    /* @__PURE__ */ s.jsx(
      et,
      {
        title: "侧栏尚未同步",
        message: Ce,
        recovery: "核心已保存这次变更。重试只刷新增强插件界面，不会重复写入。"
      }
    ),
    /* @__PURE__ */ s.jsx(be, { icon: "refresh", onClick: () => {
      on();
    }, busy: Ue, children: "重新同步侧栏" })
  ] }) : null, va = k ? /* @__PURE__ */ s.jsxs("div", { className: "save-flash plugin-toast", role: "status", "data-ekd-plugin-toast": "true", children: [
    /* @__PURE__ */ s.jsxs("span", { className: "plugin-toast-copy", children: [
      /* @__PURE__ */ s.jsx(Ne, { name: "check", size: 15 }),
      /* @__PURE__ */ s.jsx("span", { children: k.message })
    ] }),
    k.actionLabel && k.onAction ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "plugin-toast-link", onClick: k.onAction, children: k.actionLabel }) : null
  ] }) : null, zl = le ? /* @__PURE__ */ s.jsxs(
    vl,
    {
      title: "建议开启自动接入",
      subtitle: "定时任务后台运行",
      icon: "clock",
      busy: Ge,
      onClose: () => Se(null),
      onConfirm: le.available && (!le.dailyInstance || Te) ? () => {
        gs();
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
              checked: Te,
              onChange: (U) => it(U.target.checked)
            }
          ),
          /* @__PURE__ */ s.jsx("span", { children: "我知道开启后会接入当前日常 Kimi Code 客户端界面" })
        ] }) : null,
        !le.available && le.unavailableReason ? /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-trust", children: le.unavailableReason }) : null,
        Le ? /* @__PURE__ */ s.jsx(et, { message: Le, onDismiss: () => mt(null) }) : null,
        /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-actions", children: [
          /* @__PURE__ */ s.jsx(be, { variant: "quiet", onClick: () => Se(null), disabled: Ge, children: "暂不开启" }),
          le.available ? /* @__PURE__ */ s.jsx(
            be,
            {
              variant: "primary",
              icon: "check",
              onClick: () => {
                gs();
              },
              busy: Ge,
              disabled: le.dailyInstance && !Te,
              children: "立即开启"
            }
          ) : null
        ] })
      ]
    }
  ) : null, xi = Tl ? (() => {
    const U = Zt.find((re) => re.id === Tl) ?? null, X = bt[Tl] ?? null;
    return U && X && X.updateAvailable ? { plugin: U, update: X } : null;
  })() : null, Er = xi ? (() => {
    const { plugin: U, update: X } = xi, re = zt(U.id, {
      name: U.name,
      description: U.description,
      category: U.category ?? X.category,
      entryHint: U.entryHint ?? X.entryHint
    }), ye = Nt === U.id, we = X.releaseNotes?.trim() || "";
    return /* @__PURE__ */ s.jsxs(
      vl,
      {
        title: `更新「${re.displayName}」`,
        subtitle: `v${U.version} → v${X.latestVersion}`,
        icon: re.icon,
        busy: ye,
        onClose: () => {
          dn(null), Ke(null);
        },
        onConfirm: X.canApply ? () => {
          hs(U, X);
        } : void 0,
        confirmDisabled: !X.canApply || ye,
        dataAttr: { "data-ekd-official-update-modal": U.id },
        children: [
          we ? /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-notes", children: we }) : null,
          !X.canApply && X.cannotApplyReason ? /* @__PURE__ */ s.jsx(Ut, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: X.cannotApplyReason }) }) : null,
          aa ? /* @__PURE__ */ s.jsx(et, { message: aa, onDismiss: () => Ke(null) }) : null,
          /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-trust", children: "更新会保留现有配置与本地数据，热更新立即生效，无需重启 Kimi Code。" }),
          /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-actions", children: [
            /* @__PURE__ */ s.jsx(
              be,
              {
                variant: "quiet",
                onClick: () => {
                  dn(null), Ke(null);
                },
                disabled: ye,
                children: "取消"
              }
            ),
            /* @__PURE__ */ s.jsx(
              be,
              {
                variant: "primary",
                icon: "download",
                onClick: () => {
                  hs(U, X);
                },
                busy: ye,
                disabled: !X.canApply || ye,
                children: ye ? "更新中…" : "确认更新"
              }
            )
          ] })
        ]
      }
    );
  })() : null, ki = bn ? /* @__PURE__ */ s.jsx(
    $x,
    {
      setup: {
        pluginId: bn,
        origin: Xt,
        loading: ci,
        busy: la,
        error: _l,
        syncMode: Zn,
        selectedIds: Ga,
        hideOfficial: At,
        quickModelId: Cl,
        safeMode: Gt,
        state: Et,
        onClose: Jo,
        onConfirm: () => {
          Wo();
        },
        onDirty: () => {
          Ln.current = !0;
        },
        onError: sa,
        onSyncMode: ya,
        onSelectedIds: ba,
        onHideOfficial: di,
        onQuickModelId: ia
      }
    }
  ) : null;
  if (pe && pe.state === "UNINSTALLED") {
    const U = zt(pe.id, pe);
    return /* @__PURE__ */ s.jsxs("div", { className: a ? "ekds-plugins ekds-subpage" : "page", "data-ekd-plugin-detail": pe.id, children: [
      /* @__PURE__ */ s.jsxs("button", { type: "button", className: "ekds-back", ref: p, onClick: ms, children: [
        /* @__PURE__ */ s.jsx(Ne, { name: "arrowRight", size: 14 }),
        "返回增强插件"
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "plugins-detail-head", children: [
        /* @__PURE__ */ s.jsxs("div", { className: "plugins-detail-title", children: [
          /* @__PURE__ */ s.jsx("h2", { children: U.displayName }),
          /* @__PURE__ */ s.jsxs("span", { className: "num", children: [
            pe.id,
            " · v",
            pe.version
          ] })
        ] }),
        /* @__PURE__ */ s.jsx(Hh, { state: pe.state, tone: eg(pe.state), label: ud[pe.state] ?? rd(pe.state) })
      ] }),
      va,
      Ll,
      ve.error ? /* @__PURE__ */ s.jsx(et, { message: ot(ve.error), recovery: ss(ve.error), onDismiss: ve.clearError }) : null,
      /* @__PURE__ */ s.jsxs(Ia, { title: "已卸载的官方扩展", children: [
        /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "该扩展已被卸载。你可以恢复并重新启用，或返回目录重新安装最新版本。" }),
        /* @__PURE__ */ s.jsx(be, { icon: "refresh", onClick: () => {
          vi(pe.id);
        }, busy: ve.busy || Ue, children: "恢复官方扩展" })
      ] }),
      ki
    ] });
  }
  if (pe) {
    const U = pe.capabilities ?? [], X = pe.privilegedCapabilities ?? [], re = (pe.declaredCapabilities ?? []).filter(($e) => !U.includes($e)), ye = U.includes("schedule:manage") || (pe.declaredCapabilities ?? []).includes("schedule:manage"), we = bt[pe.id], $t = !!we?.updateAvailable, Ye = Nt === pe.id || qt === pe.id, Qe = zt(pe.id, {
      name: pe.name,
      description: pe.description,
      category: pe.category ?? we?.category,
      entryHint: pe.entryHint ?? we?.entryHint
    });
    return /* @__PURE__ */ s.jsxs("div", { className: a ? "ekds-plugins ekds-subpage" : "page", "data-ekd-plugin-detail": pe.id, children: [
      /* @__PURE__ */ s.jsxs("button", { type: "button", className: "ekds-back", ref: p, onClick: ms, children: [
        /* @__PURE__ */ s.jsx(Ne, { name: "arrowRight", size: 14 }),
        "返回增强插件"
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "plugins-detail-head", children: [
        /* @__PURE__ */ s.jsxs("div", { className: "plugins-detail-identity", children: [
          /* @__PURE__ */ s.jsx("span", { className: "plugin-glyph", "aria-hidden": "true", children: /* @__PURE__ */ s.jsx(Ne, { name: pe.state === "CORRUPT" || pe.state === "FAULTED" ? "alert" : Qe.icon, size: 18 }) }),
          /* @__PURE__ */ s.jsxs("div", { className: "plugins-detail-title", children: [
            /* @__PURE__ */ s.jsxs("div", { className: "plugins-detail-title-row", children: [
              /* @__PURE__ */ s.jsx("h2", { children: Qe.displayName }),
              /* @__PURE__ */ s.jsx(Hh, { state: pe.state, tone: eg(pe.state), label: ud[pe.state] ?? rd(pe.state) })
            ] }),
            /* @__PURE__ */ s.jsxs("span", { className: "num", children: [
              "v",
              pe.version,
              " · ",
              pe.source === "BUNDLED" ? "官方签名" : "本地安装",
              " · ",
              pe.id
            ] })
          ] })
        ] }),
        /* @__PURE__ */ s.jsxs("div", { className: "plugins-detail-header-actions", children: [
          pe.source === "BUNDLED" ? /* @__PURE__ */ s.jsx(
            be,
            {
              icon: "refresh",
              variant: "quiet",
              onClick: () => {
                ua();
              },
              busy: nn,
              disabled: Nt !== null || ve.busy,
              children: "检查更新"
            }
          ) : null,
          pe.enabled ? /* @__PURE__ */ s.jsx(be, { icon: "power", onClick: () => {
            Ya(pe.id, "disable");
          }, busy: ve.busy || us(pe.id), disabled: Ye, children: "停用增强插件" }) : /* @__PURE__ */ s.jsx(
            be,
            {
              variant: "primary",
              icon: "power",
              onClick: () => {
                Ya(pe.id, "enable");
              },
              busy: ve.busy || us(pe.id),
              disabled: Gt || Ye,
              children: "启用增强插件"
            }
          ),
          !pe.enabled && !pe.compatible ? /* @__PURE__ */ s.jsx(be, { icon: "alert", onClick: () => F(!0), busy: ve.busy || us(pe.id), disabled: Gt || Ye, children: "强制启用" }) : null
        ] })
      ] }),
      Qe.shortDescription ? /* @__PURE__ */ s.jsx("p", { className: "plugins-detail-desc", children: pe.description || Qe.shortDescription }) : null,
      /* @__PURE__ */ s.jsxs("div", { className: "plugin-detail-entry", "data-ekd-plugin-entry-guide": "true", children: [
        /* @__PURE__ */ s.jsx("strong", { children: "在哪里用" }),
        /* @__PURE__ */ s.jsx("span", { children: Qe.entryHint })
      ] }),
      va,
      zl,
      Er,
      ki,
      Ll,
      qa ? /* @__PURE__ */ s.jsx(et, { message: qa, onDismiss: () => Mn(null) }) : null,
      ve.error ? /* @__PURE__ */ s.jsx(et, { message: ot(ve.error), recovery: ss(ve.error), onDismiss: ve.clearError }) : null,
      $t && we ? /* @__PURE__ */ s.jsxs("section", { className: "plugin-update-card", "aria-label": "官方扩展更新", "data-ekd-plugin-update": pe.id, children: [
        /* @__PURE__ */ s.jsxs("div", { className: "plugin-update-head", children: [
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsxs("strong", { children: [
              "发现新版本 v",
              we.latestVersion
            ] }),
            /* @__PURE__ */ s.jsxs("span", { className: "plugin-update-meta num", children: [
              "v",
              pe.version,
              " → v",
              we.latestVersion,
              we.archiveBytes ? ` · ${Ux(we.archiveBytes)}` : "",
              we.publishedAt ? ` · ${ti(we.publishedAt)}` : ""
            ] })
          ] }),
          we.canApply ? /* @__PURE__ */ s.jsx(
            be,
            {
              variant: "primary",
              icon: "download",
              onClick: () => {
                Ke(null), dn(pe.id);
              },
              busy: Ye,
              disabled: ra || nn || ve.busy || us(pe.id),
              children: Ye ? "正在更新…" : `更新到 v${we.latestVersion}`
            }
          ) : null
        ] }),
        we.releaseNotes ? /* @__PURE__ */ s.jsx("p", { className: "plugin-update-notes", children: we.releaseNotes }) : null,
        !we.canApply && we.cannotApplyReason ? /* @__PURE__ */ s.jsx(Ut, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: we.cannotApplyReason }) }) : null
      ] }) : null,
      /* @__PURE__ */ s.jsx(
        Tx,
        {
          plugin: pe,
          missing: re,
          disabled: Gt || Qn || nn,
          onRepair: () => {
            vi(pe.id, pe);
          }
        },
        pe.id
      ),
      pe.error ? /* @__PURE__ */ s.jsx(lk, { reason: pe.error }) : null,
      pe.platformLimitations?.length ? /* @__PURE__ */ s.jsx(Qh, { host: i }) : null,
      !pe.enabled && !pe.compatible ? /* @__PURE__ */ s.jsx(Ut, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: "这个增强插件没有声明当前宿主版本，默认不会启用。强制启用后它会以未验证状态运行。" }) }) : null,
      te ? /* @__PURE__ */ s.jsxs(
        vl,
        {
          title: "确认强制启用",
          subtitle: Qe.displayName,
          icon: "alert",
          tone: "danger",
          busy: ve.busy || Ue,
          onClose: () => F(!1),
          onConfirm: () => {
            Pa(pe.id);
          },
          dataAttr: { "data-ekd-force-enable-modal": pe.id },
          children: [
            /* @__PURE__ */ s.jsxs("p", { className: "plugin-modal-desc", children: [
              "强制启用「",
              Qe.displayName,
              "」意味着让一个尚未在当前宿主版本验证的增强插件运行，它可能读取你的会话内容。确认继续？"
            ] }),
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-actions", children: [
              /* @__PURE__ */ s.jsx(be, { variant: "quiet", onClick: () => F(!1), disabled: ve.busy || Ue, children: "取消" }),
              /* @__PURE__ */ s.jsx(be, { variant: "danger", icon: "check", onClick: () => {
                Pa(pe.id);
              }, busy: ve.busy || Ue, children: "确认强制启用" })
            ] })
          ]
        }
      ) : null,
      pe.id === Wx ? /* @__PURE__ */ s.jsx(Gx, { pluginEnabled: pe.enabled, onMigrated: () => o.reload() }) : null,
      pe.id === ek ? /* @__PURE__ */ s.jsx(Ix, { show: !pe.enabled || pe.state === "BLOCKED", onMigrated: () => o.reload() }) : null,
      pe.hasSettings && pe.enabled ? /* @__PURE__ */ s.jsx(bx, { plugin: pe, onRevisionMismatch: () => o.reload() }) : null,
      pe.hasSettings && !pe.enabled ? /* @__PURE__ */ s.jsxs("div", { className: "plugin-settings-disabled", children: [
        /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "启用增强插件后即可在这里调整配置。" }),
        /* @__PURE__ */ s.jsx(
          be,
          {
            variant: "primary",
            icon: "power",
            onClick: () => {
              Ya(pe.id, "enable");
            },
            busy: ve.busy || Ue,
            disabled: Gt,
            children: "立即启用"
          }
        )
      ] }) : null,
      /* @__PURE__ */ s.jsx(yx, { plugin: pe }),
      /* @__PURE__ */ s.jsxs("div", { className: "plugin-details-stack", children: [
        /* @__PURE__ */ s.jsxs("details", { className: "plugin-details-disclosure", children: [
          /* @__PURE__ */ s.jsxs("summary", { children: [
            /* @__PURE__ */ s.jsx("span", { children: "权限与能力" }),
            /* @__PURE__ */ s.jsxs("span", { className: "plugin-disclosure-meta", children: [
              /* @__PURE__ */ s.jsxs("span", { className: "num", children: [
                U.length,
                " 项",
                re.length > 0 ? ` · ${re.length} 项未授权` : ""
              ] }),
              /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 14, className: "plugin-disclosure-chevron" })
            ] })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { className: "plugin-details-body", children: [
            U.length === 0 ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "这个增强插件没有获得任何能力，只能显示自己的界面。" }) : /* @__PURE__ */ s.jsx("ul", { className: "capability-list", children: U.map(($e) => {
              const vt = Mo($e);
              return /* @__PURE__ */ s.jsxs("li", { children: [
                /* @__PURE__ */ s.jsx(Ne, { name: "check", size: 14 }),
                /* @__PURE__ */ s.jsxs("div", { children: [
                  /* @__PURE__ */ s.jsx(Fg, { title: vt.title, high: X.includes($e) }),
                  /* @__PURE__ */ s.jsx("p", { children: vt.detail }),
                  /* @__PURE__ */ s.jsx(Nd, { name: $e, limitations: pe.platformLimitations })
                ] })
              ] }, $e);
            }) }),
            re.length > 0 ? /* @__PURE__ */ s.jsxs(Ut, { tone: "warn", children: [
              /* @__PURE__ */ s.jsxs("p", { children: [
                "当前不可用的能力",
                re.map(($e, vt) => /* @__PURE__ */ s.jsxs("span", { children: [
                  vt === 0 ? " · " : "、",
                  Mo($e).title,
                  X.includes($e) ? "（高权限）" : ""
                ] }, $e)),
                "。"
              ] }),
              re.map(($e) => /* @__PURE__ */ s.jsx(Nd, { name: $e, limitations: pe.platformLimitations }, $e))
            ] }) : null
          ] })
        ] }),
        /* @__PURE__ */ s.jsxs("details", { className: "plugin-details-disclosure", children: [
          /* @__PURE__ */ s.jsxs("summary", { children: [
            /* @__PURE__ */ s.jsx("span", { children: "插件信息与开源许可" }),
            /* @__PURE__ */ s.jsxs("span", { className: "plugin-disclosure-meta", children: [
              /* @__PURE__ */ s.jsx("span", { className: "num", children: pe.license || "未声明" }),
              /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 14, className: "plugin-disclosure-chevron" })
            ] })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { className: "plugin-details-body", children: [
            /* @__PURE__ */ s.jsxs("dl", { className: "rail-facts", children: [
              /* @__PURE__ */ s.jsxs("div", { children: [
                /* @__PURE__ */ s.jsx("dt", { children: "作者" }),
                /* @__PURE__ */ s.jsx("dd", { children: pe.author || "未声明" })
              ] }),
              pe.apiVersion ? /* @__PURE__ */ s.jsxs("div", { children: [
                /* @__PURE__ */ s.jsx("dt", { children: "插件 API" }),
                /* @__PURE__ */ s.jsxs("dd", { className: "num", children: [
                  "v",
                  pe.apiVersion
                ] })
              ] }) : null,
              /* @__PURE__ */ s.jsxs("div", { children: [
                /* @__PURE__ */ s.jsx("dt", { children: "来源" }),
                /* @__PURE__ */ s.jsx("dd", { children: pe.source === "BUNDLED" ? pe.official ? "官方签名发布，完整性已校验" : "官方目录" : "本地安装" })
              ] }),
              /* @__PURE__ */ s.jsxs("div", { children: [
                /* @__PURE__ */ s.jsx("dt", { children: "许可证" }),
                /* @__PURE__ */ s.jsx("dd", { children: pe.license || "未声明" })
              ] }),
              /* @__PURE__ */ s.jsxs("div", { children: [
                /* @__PURE__ */ s.jsx("dt", { children: "适用宿主" }),
                /* @__PURE__ */ s.jsx("dd", { className: "num", children: (pe.hostVersions ?? []).join(", ") || "未声明" })
              ] }),
              /* @__PURE__ */ s.jsxs("div", { children: [
                /* @__PURE__ */ s.jsx("dt", { children: "版本检验" }),
                /* @__PURE__ */ s.jsx("dd", { children: pe.compatible ? "通过" : "未在此版本验证" })
              ] }),
              pe.updatedAt ? /* @__PURE__ */ s.jsxs("div", { children: [
                /* @__PURE__ */ s.jsx("dt", { children: "最近变化" }),
                /* @__PURE__ */ s.jsx("dd", { className: "num", children: ti(pe.updatedAt) })
              ] }) : null
            ] }),
            /* @__PURE__ */ s.jsx(Fh, { upstream: pe }),
            /* @__PURE__ */ s.jsx(vx, { plugin: pe }, `${pe.id}/${pe.installedAt ?? ""}/${pe.version}/${pe.updatedAt ?? ""}`)
          ] })
        ] }),
        /* @__PURE__ */ s.jsxs("details", { className: "plugin-details-disclosure", children: [
          /* @__PURE__ */ s.jsxs("summary", { children: [
            /* @__PURE__ */ s.jsx("span", { children: "活动记录" }),
            /* @__PURE__ */ s.jsxs("span", { className: "plugin-disclosure-meta", children: [
              /* @__PURE__ */ s.jsxs("span", { className: "num", children: [
                Sn.data?.length ?? 0,
                " 条"
              ] }),
              /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 14, className: "plugin-disclosure-chevron" })
            ] })
          ] }),
          /* @__PURE__ */ s.jsx("div", { className: "plugin-details-body", children: Sn.loading ? /* @__PURE__ */ s.jsx(xr, { rows: 3, cols: 3 }) : Sn.error ? /* @__PURE__ */ s.jsx(tg, { error: Sn.error }) : (Sn.data ?? []).length === 0 ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "还没有记录。启用、停用和增强插件发起的动作都会记录在这里。" }) : /* @__PURE__ */ s.jsx("ul", { className: "activity-list", children: (Sn.data ?? []).map(($e) => /* @__PURE__ */ s.jsxs("li", { children: [
            /* @__PURE__ */ s.jsx("span", { className: "num", children: ti($e.at) }),
            /* @__PURE__ */ s.jsx(Id, { tone: "neutral", children: tk[$e.kind] ?? $e.kind }),
            /* @__PURE__ */ s.jsx("span", { children: $e.detail })
          ] }, $e.id)) }) })
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "plugin-danger-bar", children: [
        /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "卸载会删除扩展文件及其本地数据。" }),
        /* @__PURE__ */ s.jsx(
          be,
          {
            variant: "danger",
            icon: "trash",
            onClick: () => ge(!0),
            busy: ve.busy || Ue,
            disabled: Ye,
            children: "卸载"
          }
        )
      ] }),
      fe ? /* @__PURE__ */ s.jsxs(
        vl,
        {
          title: `卸载「${Qe.displayName}」`,
          subtitle: "此操作不可撤销",
          icon: "trash",
          tone: "danger",
          busy: ve.busy || Ue,
          onClose: () => ge(!1),
          dataAttr: { "data-ekd-uninstall-modal": pe.id },
          children: [
            /* @__PURE__ */ s.jsxs("p", { className: "plugin-modal-desc", children: [
              "卸载会删除「",
              Qe.displayName,
              "」的扩展文件及其本地数据。",
              ye ? "该扩展创建的定时任务也可选择保留或一并删除。" : ""
            ] }),
            /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-trust", children: pe.defaultInstalled ? "卸载后，可在「未安装」中点击「恢复内置版」。" : "需要时可以重新安装插件。" }),
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-actions", children: [
              /* @__PURE__ */ s.jsx(be, { variant: "quiet", onClick: () => ge(!1), disabled: ve.busy || Ue, children: "取消" }),
              ye ? /* @__PURE__ */ s.jsx(
                be,
                {
                  onClick: () => {
                    Ya(pe.id, "uninstall", { deleteData: !1 });
                  },
                  busy: ve.busy || Ue,
                  disabled: Ye,
                  children: "仅卸载，保留任务"
                }
              ) : null,
              /* @__PURE__ */ s.jsx(
                be,
                {
                  variant: "danger",
                  icon: "trash",
                  onClick: () => {
                    Ya(pe.id, "uninstall", { deleteData: !0 });
                  },
                  busy: ve.busy || Ue,
                  disabled: Ye,
                  children: ye ? "卸载并删除任务数据" : "确认卸载"
                }
              )
            ] })
          ]
        }
      ) : null
    ] });
  }
  const ec = Object.values(bt).filter((U) => U.updateAvailable).length, jn = Px(Zt, bt), Ar = Object.values(bt).filter((U) => U.updateAvailable && !U.canApply).length, vs = Ex({
    installedPlugins: Zt,
    updateItems: bt,
    multiSessionEnabled: Y?.multiSession === !0,
    statusFilter: x,
    categoryFilter: E
  }), fn = Sr ? jd(bt, Zt).find((U) => U.pluginId === Sr) : null, Tr = !vn || !vn.enabled || Et !== null, tc = !Va && !Gt && !jr && Tr && !cd(Et) && !!(vn || bt[es]);
  function Si(U) {
    if (U.kind === "installed-plugin") {
      const { plugin: X, meta: re, update: ye } = U, we = !!ye?.updateAvailable, $t = X.state === "FAULTED" || X.state === "CORRUPT" || X.state === "BLOCKED", Ye = Nt === X.id, Qe = gl(X), $e = Qe ? cd(Et) : !1, vt = Qe ? !!(X.enabled && (!Et || Et.enabled)) : !!X.enabled, Ul = Qe ? Et?.runtime?.systemProxy?.siblingOwner : null, xs = $t ? { label: "异常", tone: "error" } : we ? { label: "可更新", tone: "update" } : Qe && X.enabled && Et ? Ul ? { label: `由 ${Ul.appName || "KimiWork +"} 代理`, tone: "warn" } : Et.enabled ? Et.runtime?.cert?.trusted ? $e ? { label: "已接入", tone: "ok" } : null : { label: "待信任证书", tone: "warn" } : { label: "未接入", tone: "warn" } : null;
      return /* @__PURE__ */ s.jsxs(
        "li",
        {
          ref: (St) => {
            St ? h.current.set(X.id, St) : h.current.delete(X.id);
          },
          className: `plugin-card is-clickable ${vt ? "is-enabled" : ""} ${$t ? "is-faulted" : ""}`,
          "data-ekd-plugin-card": X.id,
          "data-ekd-card-state": "installed",
          tabIndex: 0,
          onClick: () => Ht(X.id),
          onKeyDown: (St) => {
            St.target === St.currentTarget && (St.key === "Enter" || St.key === " ") && (St.preventDefault(), Ht(X.id));
          },
          children: [
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-top", children: [
              /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-title-wrap", children: [
                /* @__PURE__ */ s.jsx("span", { className: "plugin-card-icon", "aria-hidden": "true", children: /* @__PURE__ */ s.jsx(Ne, { name: $t ? "alert" : re.icon, size: 15 }) }),
                /* @__PURE__ */ s.jsx("strong", { className: "plugin-card-name", title: re.displayName, children: re.displayName }),
                xs ? /* @__PURE__ */ s.jsx("span", { className: `plugin-card-badge is-${xs.tone}`, children: xs.label }) : null
              ] }),
              /* @__PURE__ */ s.jsx(
                "div",
                {
                  className: "plugin-card-control",
                  onClick: (St) => St.stopPropagation(),
                  onKeyDown: (St) => St.stopPropagation(),
                  children: Zx(X) ? /* @__PURE__ */ s.jsx(
                    Ws,
                    {
                      hideLabel: !0,
                      label: vt ? `停用「${re.displayName}」` : `启用「${re.displayName}」`,
                      checked: vt,
                      disabled: Fx({
                        pluginId: X.id,
                        enabled: vt,
                        safeMode: Gt,
                        quickBusyIds: ct,
                        updatingPluginId: Nt ?? qt ?? (Dt ? "batch" : null),
                        detailBusyForPlugin: xn && f === X.id && ve.busy || la
                      }),
                      onChange: (St) => {
                        ys(X, St);
                      }
                    }
                  ) : /* @__PURE__ */ s.jsx(
                    "button",
                    {
                      type: "button",
                      className: "plugin-card-action",
                      onClick: () => Ht(X.id),
                      children: "查看"
                    }
                  )
                }
              )
            ] }),
            /* @__PURE__ */ s.jsx("p", { className: "plugin-card-desc", title: re.shortDescription, children: re.shortDescription }),
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-foot", children: [
              /* @__PURE__ */ s.jsxs("span", { className: "plugin-card-entry", title: `入口：${re.entryHint}`, children: [
                "入口：",
                re.entryHint
              ] }),
              we && ye ? /* @__PURE__ */ s.jsx(
                "button",
                {
                  type: "button",
                  className: "plugin-card-link is-update",
                  disabled: Ye || ra || qt !== null,
                  onClick: (St) => {
                    St.stopPropagation(), Ke(null), dn(X.id);
                  },
                  children: Ye ? "更新中…" : `更新 v${ye.latestVersion}`
                }
              ) : Qe && Tr && !$e ? /* @__PURE__ */ s.jsx(
                "button",
                {
                  type: "button",
                  className: "plugin-card-link is-update",
                  disabled: Gt || la,
                  onClick: (St) => {
                    St.stopPropagation(), ca(X.id, "toggle");
                  },
                  children: "配置接入 ›"
                }
              ) : X.hasSettings ? /* @__PURE__ */ s.jsx(
                "button",
                {
                  type: "button",
                  className: "plugin-card-link",
                  onClick: (St) => {
                    St.stopPropagation(), Ht(X.id);
                  },
                  children: "设置 ›"
                }
              ) : null
            ] })
          ]
        },
        U.id
      );
    }
    if (U.kind === "builtin-feature") {
      const { meta: X, enabled: re } = U;
      return /* @__PURE__ */ s.jsxs(
        "li",
        {
          className: `plugin-card ${re ? "is-enabled" : ""}`,
          "data-ekd-plugin-card": U.id,
          "data-ekd-card-state": re ? "installed" : "available",
          children: [
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-top", children: [
              /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-title-wrap", children: [
                /* @__PURE__ */ s.jsx("span", { className: "plugin-card-icon", "aria-hidden": "true", children: /* @__PURE__ */ s.jsx(Ne, { name: X.icon, size: 15 }) }),
                /* @__PURE__ */ s.jsx("strong", { className: "plugin-card-name", title: X.displayName, children: X.displayName })
              ] }),
              /* @__PURE__ */ s.jsx("div", { className: "plugin-card-control", children: re ? /* @__PURE__ */ s.jsx(
                Ws,
                {
                  hideLabel: !0,
                  label: "关闭「会话并排」",
                  checked: !0,
                  disabled: !i || b,
                  onChange: (ye) => {
                    da(ye);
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
                    Ke(null), q(!0);
                  },
                  children: b ? "开启中…" : "开启"
                }
              ) })
            ] }),
            /* @__PURE__ */ s.jsx("p", { className: "plugin-card-desc", title: X.shortDescription, children: X.shortDescription }),
            /* @__PURE__ */ s.jsx("div", { className: "plugin-card-foot", children: /* @__PURE__ */ s.jsxs("span", { className: "plugin-card-entry", title: `入口：${X.entryHint}`, children: [
              "入口：",
              X.entryHint
            ] }) })
          ]
        },
        U.id
      );
    }
    return /* @__PURE__ */ s.jsx(
      Ax,
      {
        card: U,
        updateState: mi?.state,
        busy: qt === U.id,
        disabled: Gt || Qn || nn,
        onRestore: (X) => {
          vi(X);
        },
        onInstall: (X) => {
          Ke(null), na(X);
        }
      },
      U.id
    );
  }
  return /* @__PURE__ */ s.jsxs("div", { className: a ? "ekds-plugins" : "page", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "plugins-toolbar", "data-ekd-plugins-toolbar": "true", children: [
      /* @__PURE__ */ s.jsxs("div", { className: "plugins-toolbar-left", children: [
        /* @__PURE__ */ s.jsx("span", { className: "plugins-summary", "data-ekd-plugins-summary": "true", children: Va ? "加载中…" : `已安装 ${vs.installedCount} · 未安装 ${vs.availableCount}` }),
        /* @__PURE__ */ s.jsx("div", { className: "plugins-filter-pills", role: "tablist", "aria-label": "按安装状态筛选", children: [
          ["all", "全部"],
          ["installed", "已安装"],
          ["available", "未安装"]
        ].map(([U, X]) => /* @__PURE__ */ s.jsx(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": x === U,
            className: `plugins-pill ${x === U ? "is-active" : ""}`,
            onClick: () => w(U),
            children: X
          },
          U
        )) })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "plugins-toolbar-actions", children: [
        jn.length > 0 ? /* @__PURE__ */ s.jsxs(
          "button",
          {
            type: "button",
            className: "plugins-tool-btn is-primary",
            "data-ekd-update-all": "true",
            onClick: () => {
              tt(null), Ke(null), dt(!0);
            },
            disabled: nn || ra || qt !== null || ct.length > 0,
            children: [
              /* @__PURE__ */ s.jsx(Ne, { name: "download", size: 13 }),
              /* @__PURE__ */ s.jsx("span", { children: Dt ? "批量更新中…" : `全部更新（${jn.length}）` })
            ]
          }
        ) : null,
        /* @__PURE__ */ s.jsx(
          Rx,
          {
            checking: nn,
            checkOnline: ua,
            count: ec,
            onlineDisabled: nn || ra || qt !== null,
            disabled: Gt || Qn || nn || N,
            pick: i ? bi : void 0,
            capabilityLabel: Mo,
            onChange: async () => {
              await on(), await Bn();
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
            onClick: () => N ? $a() : C(!0),
            disabled: Gt || z || ce !== null || ve.busy || Ue || ra,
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
          "aria-selected": E === "all",
          className: `plugins-cat-pill ${E === "all" ? "is-active" : ""}`,
          onClick: () => B("all"),
          children: "全部"
        }
      ),
      Fo.map((U) => /* @__PURE__ */ s.jsx(
        "button",
        {
          type: "button",
          role: "tab",
          "aria-selected": E === U.key,
          className: `plugins-cat-pill ${E === U.key ? "is-active" : ""}`,
          onClick: () => B(U.key),
          children: U.label
        },
        U.key
      ))
    ] }),
    va,
    xt?.failed.length ? /* @__PURE__ */ s.jsx(
      et,
      {
        message: `${xt.failed.length} 个扩展更新失败：${xt.failed.map((U) => `${zt(U.id, { name: U.name }).displayName}：${U.message}`).join("；")}`,
        onDismiss: () => tt(null)
      }
    ) : null,
    qa ? /* @__PURE__ */ s.jsx(et, { message: qa, onDismiss: () => Mn(null) }) : null,
    zl,
    Er,
    ki,
    Ll,
    Gt ? /* @__PURE__ */ s.jsx(Ut, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: "安全模式已开启。所有增强插件都已停用，安装与启用都会被拒绝。关闭安全模式后可以重新启用。" }) }) : null,
    tc ? /* @__PURE__ */ s.jsxs("div", { className: "plugin-spotlight", "data-ekd-browser-ext-spotlight": "true", children: [
      /* @__PURE__ */ s.jsxs("div", { className: "plugin-spotlight-copy", children: [
        /* @__PURE__ */ s.jsxs("div", { className: "plugin-spotlight-title", children: [
          /* @__PURE__ */ s.jsx(Ne, { name: "external", size: 14 }),
          /* @__PURE__ */ s.jsx("strong", { children: "新能力 · 浏览器扩展桥接" }),
          /* @__PURE__ */ s.jsx("span", { className: "plugin-card-badge is-update", children: "Chrome / Edge" })
        ] }),
        /* @__PURE__ */ s.jsx("p", { children: "把 Kimi Code 已配置的全部或自选模型直接接入官方 Kimi 浏览器扩展侧边栏，支持网页划词替换，并与 KimiWork+ 零冲突共存。" })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "plugin-spotlight-actions", children: [
        /* @__PURE__ */ s.jsx(
          be,
          {
            variant: "quiet",
            onClick: oa,
            disabled: la || qt === es,
            children: "不再提示"
          }
        ),
        vn ? /* @__PURE__ */ s.jsx(
          be,
          {
            variant: "primary",
            onClick: () => {
              ca(vn.id, "toggle");
            },
            disabled: la,
            children: "配置并开启"
          }
        ) : /* @__PURE__ */ s.jsx(
          be,
          {
            variant: "primary",
            onClick: () => {
              Ke(null), na(es);
            },
            disabled: qt !== null || ra,
            children: qt === es ? "安装中…" : "安装并开启"
          }
        )
      ] })
    ] }) : null,
    N ? /* @__PURE__ */ s.jsxs(Ia, { title: P ? "确认能力并安装" : "安装本地增强插件", children: [
      P ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
        P.description ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: P.description }) : null,
        /* @__PURE__ */ s.jsxs("dl", { className: "rail-facts", children: [
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsx("dt", { children: "增强插件" }),
            /* @__PURE__ */ s.jsx("dd", { children: P.name || P.id })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsx("dt", { children: "版本" }),
            /* @__PURE__ */ s.jsx("dd", { className: "num", children: P.version })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsx("dt", { children: "插件 API" }),
            /* @__PURE__ */ s.jsxs("dd", { className: "num", children: [
              "v",
              P.apiVersion
            ] })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsx("dt", { children: "作者" }),
            /* @__PURE__ */ s.jsx("dd", { children: P.author || "未声明" })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsx("dt", { children: "许可证" }),
            /* @__PURE__ */ s.jsx("dd", { children: P.license || "未声明" })
          ] }),
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsx("dt", { children: "适用宿主" }),
            /* @__PURE__ */ s.jsx("dd", { className: "num", children: P.hostVersions.join(", ") || "未声明" })
          ] })
        ] }),
        /* @__PURE__ */ s.jsx(Fh, { upstream: P }),
        P.platformLimitations?.length ? /* @__PURE__ */ s.jsx(Qh, { host: i }) : null,
        /* @__PURE__ */ s.jsxs(Ut, { tone: "warn", children: [
          /* @__PURE__ */ s.jsx("p", { children: /* @__PURE__ */ s.jsx("strong", { children: "安装第三方增强插件前请确认信任边界" }) }),
          /* @__PURE__ */ s.jsx("p", { children: "第三方增强插件运行在当前桌面界面中，与 KimiCode+ 共享同一运行环境，没有独立的系统沙箱：除当前界面会话内容外，还可能触及本机的增强能力与接口。因此只安装来源完全可信的插件。下面的能力清单用于声明与管理插件能调用哪些接口，不能替代你对插件代码的信任审查。" })
        ] }),
        P.installed ? /* @__PURE__ */ s.jsx(Ut, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: "这个增强插件已经安装过。继续安装会替换它的文件，并按你下面勾选的能力重新授权；增强插件会保持停用，需要再手动启用。" }) }) : null,
        P.compatible ? null : /* @__PURE__ */ s.jsx(Ut, { tone: "warn", children: /* @__PURE__ */ s.jsx("p", { children: '增强插件没有声明当前宿主版本。安装后需要"强制启用"才能运行，请先确认它可信。' }) }),
        P.capabilities.length === 0 ? /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "这个增强插件没有申请任何能力，只能显示自己的界面。" }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsx("p", { className: "panel-note", children: "勾选你愿意授予的能力。未勾选的能力增强插件无法使用。" }),
          /* @__PURE__ */ s.jsx(
            Jg,
            {
              preview: P,
              granted: D,
              setGranted: G,
              confirmed: Z,
              setConfirmed: J,
              disabled: ve.busy || Ue,
              capabilityLabel: Mo
            }
          ),
          D.length < P.capabilities.length ? /* @__PURE__ */ s.jsx(Ut, { tone: "warn", children: /* @__PURE__ */ s.jsxs("p", { children: [
            "你只授予了 ",
            D.length,
            " / ",
            P.capabilities.length,
            " 项能力。"
          ] }) }) : null
        ] })
      ] }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
        /* @__PURE__ */ s.jsx(qd, { label: "增强插件文件夹或 zip 路径", htmlFor: "plugin-install-path", hint: "只从你选择的本地位置安装。安装后增强插件保持停用，确认能力后再启用。", children: /* @__PURE__ */ s.jsx(
          "input",
          {
            id: "plugin-install-path",
            className: "input",
            value: L,
            disabled: z || ce !== null,
            onChange: (U) => $(U.target.value),
            onKeyDown: (U) => {
              U.key === "Enter" && fa();
            },
            placeholder: "/Users/你/增强插件目录 或 增强插件.zip"
          }
        ) }),
        i ? /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
          /* @__PURE__ */ s.jsx(
            be,
            {
              onClick: () => {
                Qt("directory");
              },
              busy: ce === "directory",
              disabled: z || ce === "zip",
              children: "选择插件文件夹"
            }
          ),
          /* @__PURE__ */ s.jsx(
            be,
            {
              onClick: () => {
                Qt("zip");
              },
              busy: ce === "zip",
              disabled: z || ce === "directory",
              children: "选择 .zip 包"
            }
          )
        ] }) : null
      ] }),
      W ? /* @__PURE__ */ s.jsx(et, { message: W, onDismiss: () => O(null) }) : null,
      ve.error ? /* @__PURE__ */ s.jsx(et, { message: ot(ve.error), onDismiss: ve.clearError }) : null,
      /* @__PURE__ */ s.jsxs("div", { className: "inline-actions", children: [
        P ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsxs(
            be,
            {
              variant: "primary",
              icon: "check",
              onClick: () => {
                bs();
              },
              busy: ve.busy || Ue,
              disabled: kn && !Z,
              children: [
                "授予 ",
                D.length,
                " 项能力并安装"
              ]
            }
          ),
          /* @__PURE__ */ s.jsx(
            be,
            {
              variant: "quiet",
              onClick: () => {
                R(null), G([]), J(!1), ve.clearError();
              },
              disabled: ve.busy || Ue,
              children: "重新选择"
            }
          )
        ] }) : /* @__PURE__ */ s.jsx(be, { variant: "primary", icon: "check", onClick: () => {
          fa();
        }, busy: z, disabled: ce !== null, children: "检查增强插件包" }),
        /* @__PURE__ */ s.jsx(be, { variant: "quiet", onClick: $a, disabled: z || ce !== null || ve.busy || Ue, children: "取消" })
      ] })
    ] }) : null,
    is ? /* @__PURE__ */ s.jsx(et, { message: is, onDismiss: () => Bt(null) }) : null,
    !N && ve.error ? /* @__PURE__ */ s.jsx(et, { message: ot(ve.error), onDismiss: ve.clearError }) : null,
    Va ? /* @__PURE__ */ s.jsx("div", { className: "plugin-card-grid", "data-ekd-plugin-skeleton": "true", "aria-busy": "true", "aria-label": "正在加载扩展目录", children: Array.from({ length: 6 }, (U, X) => /* @__PURE__ */ s.jsxs("div", { className: "plugin-card-skeleton", "aria-hidden": "true", children: [
      /* @__PURE__ */ s.jsxs("div", { className: "plugin-skel-row", children: [
        /* @__PURE__ */ s.jsx("span", { className: "plugin-skel-bar is-title" }),
        /* @__PURE__ */ s.jsx("span", { className: "plugin-skel-bar is-pill" })
      ] }),
      /* @__PURE__ */ s.jsx("span", { className: "plugin-skel-bar is-line" }),
      /* @__PURE__ */ s.jsx("span", { className: "plugin-skel-bar is-short" })
    ] }, X)) }) : o.error && !Un ? /* @__PURE__ */ s.jsx(tg, { error: o.error }) : vs.sections.length === 0 ? /* @__PURE__ */ s.jsxs(Zv, { icon: "plugins", title: x === "installed" ? "还没有已安装的增强插件" : "还没有匹配的增强插件", children: [
      /* @__PURE__ */ s.jsx("p", { children: x === "installed" ? "你可以切换到「全部」按需安装官方签名扩展，或从本地文件夹/压缩包安装。" : "核心功能不依赖任何增强插件。你可以拉取官方签名目录按需在线安装，或从本地文件夹/压缩包安装。" }),
      /* @__PURE__ */ s.jsx("div", { className: "inline-actions", children: x !== "all" || E !== "all" ? /* @__PURE__ */ s.jsx(
        be,
        {
          onClick: () => {
            w("all"), B("all");
          },
          children: "查看全部扩展"
        }
      ) : /* @__PURE__ */ s.jsx(
        be,
        {
          variant: "primary",
          icon: "download",
          onClick: () => {
            ua();
          },
          busy: nn,
          disabled: Nt !== null || qt !== null || Dt,
          children: "检查更新"
        }
      ) })
    ] }) : /* @__PURE__ */ s.jsx("div", { className: "plugin-sections", "data-ekd-official-catalog": "true", children: vs.sections.map((U) => /* @__PURE__ */ s.jsxs(
      "section",
      {
        className: `plugin-section is-${U.key}`,
        "data-ekd-catalog-section": U.key,
        children: [
          /* @__PURE__ */ s.jsxs("div", { className: "plugin-section-head", children: [
            /* @__PURE__ */ s.jsx("h2", { children: U.label }),
            /* @__PURE__ */ s.jsx("span", { className: "plugin-section-count", children: U.count })
          ] }),
          U.key === "installed" ? /* @__PURE__ */ s.jsx("ul", { className: "plugin-card-grid", children: U.items.map((X) => Si(X)) }) : /* @__PURE__ */ s.jsx("div", { className: "plugin-groups", children: U.groups.map((X) => /* @__PURE__ */ s.jsxs(
            "div",
            {
              className: "plugin-group",
              "data-ekd-catalog-group": X.key,
              children: [
                /* @__PURE__ */ s.jsxs("div", { className: "plugin-group-head", children: [
                  /* @__PURE__ */ s.jsx("h3", { children: X.label }),
                  /* @__PURE__ */ s.jsx("span", { className: "plugin-group-count", children: X.items.length })
                ] }),
                /* @__PURE__ */ s.jsx("ul", { className: "plugin-card-grid", children: X.items.map((re) => Si(re)) })
              ]
            },
            X.key
          )) })
        ]
      },
      U.key
    )) }),
    sn ? /* @__PURE__ */ s.jsxs(
      vl,
      {
        title: `全部更新 ${jn.length} 个扩展`,
        subtitle: "官方签名 · 一次确认",
        icon: "download",
        busy: Dt,
        onClose: () => {
          Dt || (dt(!1), Ke(null));
        },
        onConfirm: () => {
          In(jn);
        },
        confirmDisabled: Dt || jn.length === 0,
        dataAttr: { "data-ekd-update-all-modal": "true" },
        children: [
          /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-desc", children: "将按顺序更新以下扩展，配置与本地数据会保留，无需逐个点击。" }),
          /* @__PURE__ */ s.jsx("ul", { className: "plugin-batch-update-list", children: jn.map(({ plugin: U, update: X }) => {
            const re = zt(U.id, U), ye = Nt === U.id;
            return /* @__PURE__ */ s.jsxs("li", { "data-ekd-update-all-item": U.id, children: [
              /* @__PURE__ */ s.jsx("span", { children: re.displayName }),
              /* @__PURE__ */ s.jsxs("span", { className: "num", children: [
                "v",
                U.version,
                " → v",
                X.latestVersion,
                ye ? " · 更新中…" : ""
              ] })
            ] }, U.id);
          }) }),
          Ar > 0 ? /* @__PURE__ */ s.jsx(Ut, { tone: "warn", children: /* @__PURE__ */ s.jsxs("p", { children: [
            "另有 ",
            Ar,
            " 个更新暂不可应用，已跳过，可在对应扩展详情查看原因。"
          ] }) }) : null,
          Dt ? /* @__PURE__ */ s.jsxs("p", { className: "plugin-modal-trust", role: "status", "aria-live": "polite", children: [
            "正在更新 ",
            Math.min(_e.completed + 1, _e.total),
            " / ",
            _e.total,
            "：",
            _e.name
          ] }) : /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-trust", children: "全部通过官方签名接口校验。若某一项失败，其余扩展仍会继续更新，最后统一显示结果。" }),
          aa ? /* @__PURE__ */ s.jsx(et, { message: aa, onDismiss: () => Ke(null) }) : null,
          /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-actions", children: [
            /* @__PURE__ */ s.jsx(
              be,
              {
                variant: "quiet",
                onClick: () => dt(!1),
                disabled: Dt,
                children: "取消"
              }
            ),
            /* @__PURE__ */ s.jsx(
              be,
              {
                variant: "primary",
                icon: "download",
                onClick: () => {
                  In(jn);
                },
                busy: Dt,
                disabled: Dt || jn.length === 0,
                children: Dt ? "正在更新…" : `确认全部更新（${jn.length}）`
              }
            )
          ] })
        ]
      }
    ) : null,
    fn ? (() => {
      const U = zt(fn.pluginId, {
        name: fn.name,
        description: fn.description,
        category: fn.category,
        entryHint: fn.entryHint
      }), X = qt === fn.pluginId, re = fn.latestVersion ? `v${fn.latestVersion}` : "最新版";
      return /* @__PURE__ */ s.jsxs(
        vl,
        {
          title: `安装「${U.displayName}」`,
          subtitle: `官方签名 · ${re}`,
          icon: U.icon,
          busy: X,
          onClose: () => {
            na(null), Ke(null);
          },
          onConfirm: () => {
            gi(fn);
          },
          confirmDisabled: Gt || X,
          dataAttr: { "data-ekd-official-install-modal": fn.pluginId },
          children: [
            /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-desc", children: U.shortDescription }),
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-entry", children: [
              /* @__PURE__ */ s.jsx("strong", { children: "装完位置" }),
              /* @__PURE__ */ s.jsx("span", { children: U.entryHint })
            ] }),
            aa ? /* @__PURE__ */ s.jsx(et, { message: aa, onDismiss: () => Ke(null) }) : null,
            /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-trust", children: "KimiCode+ 官方签名发布，安装后立即生效，随时可关闭或卸载。" }),
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-actions", children: [
              /* @__PURE__ */ s.jsx(
                be,
                {
                  variant: "quiet",
                  onClick: () => {
                    na(null), Ke(null);
                  },
                  disabled: X,
                  children: "取消"
                }
              ),
              /* @__PURE__ */ s.jsx(
                be,
                {
                  variant: "primary",
                  onClick: () => {
                    gi(fn);
                  },
                  busy: X,
                  disabled: Gt || X,
                  children: X ? "安装中…" : "确认安装"
                }
              )
            ] })
          ]
        }
      );
    })() : null,
    _ ? (() => {
      const U = zt(br);
      return /* @__PURE__ */ s.jsxs(
        vl,
        {
          title: `开启「${U.displayName}」`,
          subtitle: "内置扩展",
          icon: U.icon,
          busy: b,
          onClose: () => {
            q(!1), Ke(null);
          },
          onConfirm: () => {
            da(!0);
          },
          confirmDisabled: !i || b,
          dataAttr: { "data-ekd-feature-confirm": "multiSession" },
          children: [
            /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-desc", children: U.shortDescription }),
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-entry", children: [
              /* @__PURE__ */ s.jsx("strong", { children: "装完位置" }),
              /* @__PURE__ */ s.jsx("span", { children: U.entryHint })
            ] }),
            aa ? /* @__PURE__ */ s.jsx(et, { message: aa, onDismiss: () => Ke(null) }) : null,
            /* @__PURE__ */ s.jsx("p", { className: "plugin-modal-trust", children: "KimiCode+ 官方内置扩展，开启后立即生效，随时可关闭。" }),
            /* @__PURE__ */ s.jsxs("div", { className: "plugin-modal-actions", children: [
              /* @__PURE__ */ s.jsx(
                be,
                {
                  variant: "quiet",
                  onClick: () => {
                    q(!1), Ke(null);
                  },
                  disabled: b,
                  children: "取消"
                }
              ),
              /* @__PURE__ */ s.jsx(
                be,
                {
                  variant: "primary",
                  onClick: () => {
                    da(!0);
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
function Ed({ label: a, reason: i }) {
  return /* @__PURE__ */ s.jsxs("p", { className: "ekds-fallback-note", role: "status", "data-ekd-fallback-notice": "true", children: [
    /* @__PURE__ */ s.jsx("strong", { children: "官方页面结构已变，暂时显示在这里。" }),
    /* @__PURE__ */ s.jsx("span", { children: i ? `${a}：${i}` : `当前无法定位官方「${a}」设置区，恢复后会自动回到原位置。` })
  ] });
}
function Wg({
  host: a,
  fallbackReason: i
}) {
  return /* @__PURE__ */ s.jsxs("div", { className: "ekds ekds-official-sec", "data-ekd-official-content": "plugins", children: [
    i ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsx("div", { className: "ekds-sec-head", children: /* @__PURE__ */ s.jsx("h3", { className: "ekds-sec-title", children: "KimiCode+ 增强插件" }) }),
      /* @__PURE__ */ s.jsx(Ed, { label: "插件", reason: i })
    ] }) : null,
    /* @__PURE__ */ s.jsx(sk, { embedded: !0, host: a })
  ] });
}
function ea(a, i) {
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
const ik = [
  "header.chat-header .ch-tail",
  "header.chat-header",
  ".custom-titlebar .custom-titlebar-safe",
  ".ch .ch-tail",
  ".ch-tail"
];
function uw(a) {
  for (const i of ik)
    for (const r of a.querySelectorAll(i))
      if (!ea(r)) return r;
  return null;
}
const Ad = "data-ekd-entry", sg = "data-ekd-sidebar-nav", rk = "data-ekd-settings-tab", ig = "data-ekd-official-section", rg = "ekd-settings-mount", ok = {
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
}, Td = {
  account: { id: "dom.settings_account", label: "官方「账户」设置页内容区", title: "账户" },
  agent: { id: "dom.settings_agent", label: "官方「智能体与会话」设置页内容区", title: "智能体与会话" },
  providers: { id: "dom.settings_providers", label: "官方「模型供应商」设置页与模型行", title: "模型供应商" },
  plugins: { id: "dom.settings_plugins", label: "官方「插件」设置页内容区", title: "插件" },
  lab: { id: "dom.settings_lab", label: "官方「实验室」设置页内容区", title: "实验室" }
}, og = ["account", "agent", "providers", "plugins", "lab"];
function dw() {
  return { seen: {}, disabledReasons: {} };
}
function gr(a) {
  return (a ?? "").replace(/\s+/g, " ").trim().toLowerCase();
}
function kr(a) {
  if (!a) return "";
  const i = (a.textContent ?? "").trim();
  if (i) return i;
  const r = [];
  for (const o of Array.from(a.children ?? [])) {
    const d = kr(o);
    d && r.push(d);
  }
  return r.join(" ").trim();
}
function ck(a) {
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
function ri(a, i) {
  const r = [], d = ck(a)?.(i);
  d && r.push(d);
  for (const f of ok[i] ?? [])
    r.includes(f) || r.push(f);
  return r;
}
function Nl(a, i) {
  const r = gr(a);
  return r ? i.some((o) => {
    const d = gr(o);
    return d !== "" && (r === d || r.includes(d));
  }) : !1;
}
function uk(a) {
  return a.hasAttribute(Ad) || a.classList.contains("sit-more") || a.classList.contains("sit-opened") ? !1 : a.classList.contains("sit-link") || a.classList.contains("ui-menu-item");
}
function Hd(a) {
  const i = a.querySelector("aside.session-info");
  if (i) return i;
  const r = ri(a, "header.sessionInfo");
  for (const o of Array.from(a.querySelectorAll("aside")))
    if (o.getAttribute("role") === "complementary" && Nl(o.getAttribute("aria-label"), r))
      return o;
  return null;
}
function fw(a) {
  const i = Hd(a);
  if (!i) return null;
  const r = i.querySelector(".si-folders"), o = i.querySelector(".sit");
  return { aside: i, folders: r, before: o };
}
function ey(a) {
  const i = Hd(a);
  if (!i) return [];
  const r = ri(a, "header.sessionInfoAvailableTabs"), o = [], d = /* @__PURE__ */ new Set(), f = (m) => {
    d.has(m) || (d.add(m), o.push(m));
  };
  for (const m of Array.from(i.querySelectorAll(".sit-section"))) {
    if (m.querySelector(".sit-available")) {
      f(m);
      continue;
    }
    const g = m.querySelector(".sit-label");
    g && Nl(kr(g), r) && Array.from(m.querySelectorAll("button")).some(uk) && f(m);
  }
  return o;
}
function ty(a) {
  const i = /* @__PURE__ */ new Set(), r = [], o = (d) => {
    i.has(d) || (i.add(d), r.push(d));
  };
  for (const d of Array.from(a.querySelectorAll(".pt-body .sit"))) {
    const f = Array.from(d.querySelectorAll(".sit-section")).filter((m) => m.querySelector(".sit-available"));
    f.length > 0 ? f.forEach(o) : o(d);
  }
  for (const d of Array.from(a.querySelectorAll(".pt-body .pl"))) o(d);
  for (const d of Array.from(a.querySelectorAll(".panel-add-menu"))) o(d);
  return r;
}
function dk(a) {
  return a.querySelector(".status-tabs, .status-seg") ? "multi-tab" : a.querySelector(".sidebar-actions, .side, button.btn-new-chat") ? "standard" : "unknown";
}
function ny(a) {
  const i = [], r = /* @__PURE__ */ new Set(), o = (m) => {
    m.parentElement && (m.hasAttribute(Ad) || m.hasAttribute(sg) || r.has(m) || (r.add(m), i.push(m)));
  };
  for (const m of Array.from(a.querySelectorAll("button.btn-new-chat")))
    o(m);
  if (i.length > 0) return i;
  const d = ri(a, "sidebar.newChat"), f = Array.from(a.querySelectorAll(".sidebar-actions, .side, aside, nav"));
  for (const m of f)
    if (!m.classList.contains("session-info"))
      for (const g of Array.from(m.querySelectorAll("button")))
        g.hasAttribute(Ad) || g.hasAttribute(sg) || (Nl(kr(g), d) || Nl(g.getAttribute("aria-label"), d) || Nl(g.getAttribute("title"), d)) && o(g);
  return i;
}
function Gd(a) {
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
  const o = i.querySelector("section.settings-region .body") ?? i.querySelector(".settings-region .body") ?? null, d = r ? Array.from(r.querySelectorAll("button")).filter((f) => f.hasAttribute(rk) ? !1 : f.getAttribute("role") === "tab" || f.classList.contains("tab")) : [];
  return { dialog: i, tabList: r, body: o, officialTabs: d };
}
function ay(a, i) {
  const r = Gd(a);
  if (!r) return null;
  const o = ri(a, `settings.tabs.${i}`);
  for (const d of r.officialTabs)
    if (Nl(kr(d), o) || Nl(d.getAttribute("aria-label"), o) || d.getAttribute("data-tab") === i)
      return d;
  return null;
}
function Kd(a) {
  return a ? a.getAttribute("aria-selected") === "true" || a.classList.contains("on") : !1;
}
function ii(a) {
  return a.hasAttribute(ig) || a.classList.contains(rg) ? !0 : !!a.closest(`[${ig}], .${rg}`);
}
function fd(a, i) {
  for (const r of i)
    for (const o of Array.from(a.querySelectorAll(r)))
      if (!ii(o) && !ea(o, a))
        return o;
  return null;
}
function ly(a) {
  if (!a) return !1;
  for (const i of Array.from(a.querySelectorAll(".settings-subpage")))
    if (!ii(i) && !ea(i, a))
      return !0;
  return !1;
}
function Vd(a, i) {
  const r = Gd(a);
  if (!r?.body) return null;
  const o = ay(a, i);
  return Kd(o) ? i === "providers" ? fd(r.body, [".pf", ".ap", ".panel-sections", ".panel"]) : i === "plugins" ? fd(r.body, [".plugins-panel", ".panel", ".panel-sections", ".sec"]) : fd(r.body, [".panel", ".panel-sections", ".sec"]) : null;
}
function cg(a, i, r) {
  const o = ri(i, r);
  for (const d of Array.from(a.querySelectorAll("section.sec, .sec"))) {
    if (ii(d) || ea(d, a)) continue;
    const f = d.querySelector(".sec-title, h3, h4");
    if (Nl(kr(f), o))
      return d;
  }
  return null;
}
function pw(a, i) {
  const r = ri(
    a,
    i === "collapse" ? "sidebar.collapseSidebar" : "sidebar.expandSidebar"
  ).map(gr).filter(Boolean), o = (d) => {
    const f = gr(d.getAttribute("aria-label")), m = gr(d.getAttribute("title"));
    return r.some((g) => f === g || m === g);
  };
  for (const d of Array.from(a.querySelectorAll("button.sidebar-toggle-btn, button.custom-sidebar-toggle")))
    if (!ea(d) && o(d))
      return d;
  if (i === "collapse") {
    for (const d of Array.from(a.querySelectorAll("button.ch-collapse")))
      if (!ea(d)) return d;
  }
  for (const d of Array.from(a.querySelectorAll("button[aria-label], button[title]")))
    if (!ea(d) && o(d))
      return d;
  return null;
}
function fk(a) {
  const i = a.querySelector(".side-footer");
  return i && i.parentElement ? i : null;
}
function pk(a) {
  return a.querySelector(".user-menu-trigger") ?? a.querySelector(".side-footer-account") ?? a.querySelector(".user-menu") ?? null;
}
function mk(a) {
  const i = a.querySelector(".composer");
  return i ? i.querySelector(".composer-toolbar") ?? i.querySelector(".composer-actions") ?? i.querySelector(".composer-footer") ?? i.querySelector(".toolbar") ?? i : null;
}
function hk(a) {
  const i = Vd(a, "providers"), r = i && !ly(i) ? i : null, o = Array.from((r ?? a).querySelectorAll(".pf")).filter((m) => !ii(m) && !ea(m, r)), d = o.find((m) => !m.closest(".ap") && !!m.querySelector(".pmt, .pf-back, .pf-nav, .pf-head-sticky")) ?? o[0] ?? null;
  return d || r || (Array.from(a.querySelectorAll(".ap")).find((m) => !ii(m) && !ea(m)) ?? null);
}
function gk(a, i, r) {
  if (i === "cache") {
    const g = a.querySelector("[data-ekd-settings-slot-target='cache'], [data-ekd-settings-root='cache'], [data-ekd-section='cache']");
    if (g && !ea(g))
      return { container: g, anchor: null, fallback: !1 };
    const p = a.querySelector("[data-ekd-settings-tab='cache']");
    if (p && Kd(p)) {
      const h = a.querySelector(".ekd-settings-mount");
      if (h)
        return { container: h, anchor: null, fallback: !1 };
    }
    return null;
  }
  const o = i === "agent-permissions" || i === "agent-subagent" ? "agent" : i, d = Vd(a, o);
  if (d && !ly(d)) {
    if (i === "agent-permissions") {
      const g = cg(d, a, "settings.agentDefaults");
      return { container: d, anchor: g, fallback: !1 };
    }
    if (i === "agent-subagent") {
      const g = cg(d, a, "settings.secondaryModelSection");
      return { container: d, anchor: g, fallback: !1 };
    }
    return { container: d, anchor: null, fallback: !1 };
  }
  if (o === "general") return null;
  const f = r ?? a.querySelector("[data-ekd-settings-slot-fallback]");
  return f && bk(a).byId[Td[o].id]?.status === "disabled" ? { container: f, anchor: null, fallback: !0 } : null;
}
function yk(a) {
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
function bk(a, i) {
  const r = {
    seen: { ...i?.seen ?? {} },
    disabledReasons: { ...i?.disabledReasons ?? {} }
  }, o = (/* @__PURE__ */ new Date()).toISOString(), d = [], f = (v, b, T, _, q) => {
    const N = { id: v, group: "dom", label: b, status: T, checkedAt: o };
    _ && (N.reason = _), q && (N.detail = q), d.push(N);
  }, m = Hd(a);
  if (ey(a).length > 0)
    r.seen["dom.session_info_available"] = !0, delete r.disabledReasons["dom.session_info_available"], f("dom.session_info_available", "会话信息「可打开」分组", "available");
  else if (m) {
    const v = "会话信息栏内未找到「可打开」分组，该处插件入口已停用";
    r.disabledReasons["dom.session_info_available"] = v, f("dom.session_info_available", "会话信息「可打开」分组", "disabled", v);
  } else {
    const v = a.querySelector(".ch-session-info");
    if (!!(v && (v.hasAttribute("disabled") || v.getAttribute("aria-pressed") === "false")))
      r.seen["dom.session_info_available"] ? f("dom.session_info_available", "会话信息「可打开」分组", "available", void 0, "会话信息栏当前折叠或由右侧面板隐藏") : f("dom.session_info_available", "会话信息「可打开」分组", "untested", "会话信息栏当前未展开");
    else if (r.seen["dom.session_info_available"] || v || a.querySelector(".chat")) {
      const T = "未找到会话信息「可打开」分组，该处插件入口已停用";
      r.disabledReasons["dom.session_info_available"] = T, f("dom.session_info_available", "会话信息「可打开」分组", "disabled", T);
    } else
      f("dom.session_info_available", "会话信息「可打开」分组", "untested", "打开任意会话后检测会话信息栏");
  }
  const p = a.querySelector(".pt-body"), h = a.querySelector(".pt-shell"), k = ty(a);
  if (!!(p && (h || k.length > 0 || a.querySelector(".ptb-tabs"))))
    r.seen["dom.right_panel"] = !0, delete r.disabledReasons["dom.right_panel"], f("dom.right_panel", "右侧面板空白列表与 + 菜单", "available");
  else {
    const v = "未找到右侧面板容器（.pt-body），右侧面板入口与插件标签已停用";
    r.disabledReasons["dom.right_panel"] = v, f("dom.right_panel", "右侧面板空白列表与 + 菜单", "disabled", v);
  }
  const x = dk(a);
  if (ny(a).length > 0)
    r.seen["dom.sidebar_nav"] = !0, delete r.disabledReasons["dom.sidebar_nav"], f("dom.sidebar_nav", "左侧栏「新建会话」行", "available", void 0, x === "multi-tab" ? "多标签页会话列表模式（进行中 / 已完成 / 项目）" : "普通会话列表模式");
  else {
    const v = "未找到左侧栏「新建会话」行，侧栏导航入口已停用";
    r.disabledReasons["dom.sidebar_nav"] = v, f("dom.sidebar_nav", "左侧栏「新建会话」行", "disabled", v);
  }
  const E = Gd(a);
  if (E) {
    if (E.tabList && E.body && E.officialTabs.length > 0)
      r.seen["dom.settings_dialog"] = !0, delete r.disabledReasons["dom.settings_dialog"], f("dom.settings_dialog", "设置弹层与标签栏", "available");
    else {
      const v = "设置弹层缺少标签栏或内容区，KimiCode+ 设置入口已停用";
      r.disabledReasons["dom.settings_dialog"] = v, f("dom.settings_dialog", "设置弹层与标签栏", "disabled", v);
    }
    for (const v of og) {
      const b = Td[v];
      if (!E.tabList || !E.body) {
        const q = `设置弹层容器缺失，无法定位「${b.title}」页`;
        r.disabledReasons[b.id] = q, f(b.id, b.label, "disabled", q);
        continue;
      }
      const T = ay(a, v);
      if (!T) {
        const q = `设置标签栏中未找到「${b.title}」标签`;
        r.disabledReasons[b.id] = q, f(b.id, b.label, "disabled", q);
        continue;
      }
      const _ = `「${b.title}」设置页缺少内容区容器`;
      if (Kd(T)) {
        const q = Vd(a, v);
        if (v === "providers") {
          const N = Array.from(E.body.querySelectorAll(".pf")).filter((L) => !ii(L) && !ea(L, E.body)), C = N.find(
            (L) => !L.closest(".ap") && !!L.querySelector(".pf-back, .pf-nav, .pf-head-sticky")
          ) ?? null;
          if (C && !C.querySelector(".pmt")) {
            const L = "模型供应商编辑页缺少模型列表（.pmt），行内能力增强已停用";
            r.disabledReasons[b.id] = L, f(b.id, b.label, "disabled", L);
            continue;
          }
          if (q) {
            r.seen[b.id] = !0, delete r.disabledReasons[b.id];
            const L = N.some(($) => !!$.querySelector(".pmt")?.querySelector(".pmt-grid"));
            f(b.id, b.label, "available", void 0, L ? "已检测到模型供应商表单与模型行" : "已检测到模型供应商设置页内容区");
          } else {
            const L = "「模型供应商」设置页缺少内容区容器";
            r.disabledReasons[b.id] = L, f(b.id, b.label, "disabled", L);
          }
        } else q ? (r.seen[b.id] = !0, delete r.disabledReasons[b.id], f(b.id, b.label, "available")) : (r.disabledReasons[b.id] = _, f(b.id, b.label, "disabled", _));
      } else r.disabledReasons[b.id] === _ ? f(b.id, b.label, "disabled", _) : r.seen[b.id] ? (delete r.disabledReasons[b.id], f(b.id, b.label, "available", void 0, "已通过检测")) : (delete r.disabledReasons[b.id], f(b.id, b.label, "untested", `已找到「${b.title}」标签，切入该页后复核内容区`));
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
    for (const v of og) {
      const b = Td[v];
      r.seen[b.id] ? f(b.id, b.label, "available", void 0, "已通过检测，当前设置弹层未打开") : r.disabledReasons[b.id] ? f(b.id, b.label, "disabled", r.disabledReasons[b.id]) : f(b.id, b.label, "untested", "打开官方设置后自动检测");
    }
  }
  if (fk(a))
    r.seen["dom.sidebar_footer"] = !0, delete r.disabledReasons["dom.sidebar_footer"], f("dom.sidebar_footer", "会话侧栏底部（Monitor 挂载位）", "available");
  else {
    const v = "未找到侧栏底部（.side-footer），侧栏插件挂载位已停用";
    r.disabledReasons["dom.sidebar_footer"] = v, f("dom.sidebar_footer", "会话侧栏底部（Monitor 挂载位）", "disabled", v);
  }
  const B = pk(a);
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
  const Y = {};
  for (const v of d) Y[v.id] = v;
  return { probes: d, byId: Y, state: r, sidebarMode: x };
}
const vk = [
  { label: "增强插件", where: "插件 → KimiCode+", tab: "plugins-ekd", note: "按需安装与管理全部 21 项官方扩展、会话并排与本地插件。" },
  {
    label: "浏览器扩展桥接",
    where: "插件 → KimiCode+",
    tab: "plugins-ekd",
    focusPluginId: "kimicode-plus.browser-ext",
    note: "把 Kimi Code 已配置的全部或自选模型接入 Chrome / Edge 官方 Kimi 浏览器扩展，支持网页划词替换，与 KimiWork+ 零冲突共存。"
  }
];
function xk(a, i) {
  try {
    window.sessionStorage.setItem("ekd.pendingPluginFocus", i);
  } catch {
  }
  typeof window < "u" && window.dispatchEvent(new CustomEvent("ekd:focus-plugin", { detail: { id: i } })), a.openSettings("plugins-ekd").catch(() => {
  });
}
function kk({
  host: a,
  initialContracts: i = null
}) {
  const [r, o] = M.useState(i), d = M.useRef(null), f = M.useCallback(async () => {
    if (d.current) return d.current;
    const x = a.request("contracts.status").then((w) => (w && typeof w == "object" && o(w), w ?? null)).catch(() => null).finally(() => {
      d.current = null;
    });
    return d.current = x, x;
  }, [a]);
  M.useEffect(() => {
    f();
  }, [f]);
  const m = M.useCallback((x) => o(x), []), [g, p] = M.useState(null);
  M.useEffect(() => {
    const x = (w) => p(w.detail);
    return window.addEventListener("ekd:settings-probes", x), () => window.removeEventListener("ekd:settings-probes", x);
  }, []);
  const h = yk(g ?? r?.probes), k = !!(h.account || h.agent || h.lab || h.plugins), S = M.useCallback((x) => {
    x && window.dispatchEvent(new CustomEvent("ekd:settings-slot-fallback-ready"));
  }, []);
  return /* @__PURE__ */ s.jsxs("div", { className: "ekds ekds-flat", "data-ekd-settings-root": "flat", children: [
    /* @__PURE__ */ s.jsxs("section", { className: "ekds-sec", "data-ekd-section": "entries", children: [
      /* @__PURE__ */ s.jsx("div", { className: "ekds-sec-head", children: /* @__PURE__ */ s.jsx("h2", { className: "ekds-sec-title", children: "功能入口" }) }),
      /* @__PURE__ */ s.jsx("div", { className: "ekds-group", "data-ekd-entry-summary": "true", children: vk.map((x) => /* @__PURE__ */ s.jsxs(
        "button",
        {
          type: "button",
          className: "ekds-row ekds-row-button",
          title: `打开${x.where}`,
          onClick: () => x.focusPluginId ? xk(a, x.focusPluginId) : void a.openSettings("plugins-ekd").catch(() => {
          }),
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
        Dk,
        {
          host: a,
          contracts: r,
          onContractsChange: m,
          reloadContracts: f
        }
      )
    ] }),
    /* @__PURE__ */ s.jsxs("section", { className: "ekds-sec", "data-ekd-section": "vault", "data-ekd-vault-section": "true", children: [
      /* @__PURE__ */ s.jsx("div", { className: "ekds-sec-head", children: /* @__PURE__ */ s.jsx("h2", { className: "ekds-sec-title", children: "安全与凭据保险库" }) }),
      /* @__PURE__ */ s.jsx(_k, { host: a })
    ] }),
    h.account ? /* @__PURE__ */ s.jsxs("section", { className: "ekds-sec", "data-ekd-fallback": "account", children: [
      /* @__PURE__ */ s.jsx("div", { className: "ekds-sec-head", children: /* @__PURE__ */ s.jsx("h2", { className: "ekds-sec-title", children: "账户" }) }),
      /* @__PURE__ */ s.jsx(
        Ed,
        {
          label: "账户",
          reason: h.account.reason || "官方「账户」设置页结构已变；如已安装多账号管理扩展，其界面会自动回落到下方插槽区。"
        }
      )
    ] }) : null,
    h.agent ? /* @__PURE__ */ s.jsxs("section", { className: "ekds-sec", "data-ekd-fallback": "agent", children: [
      /* @__PURE__ */ s.jsx("div", { className: "ekds-sec-head", children: /* @__PURE__ */ s.jsx("h2", { className: "ekds-sec-title", children: "智能体与会话" }) }),
      /* @__PURE__ */ s.jsx(
        Ed,
        {
          label: "智能体与会话",
          reason: h.agent.reason || "官方「智能体与会话」设置页结构已变；如已安装子代理与权限扩展，其界面会自动回落到下方插槽区。"
        }
      )
    ] }) : null,
    h.plugins ? /* @__PURE__ */ s.jsx("section", { className: "ekds-sec", "data-ekd-fallback": "plugins", children: /* @__PURE__ */ s.jsx(
      Wg,
      {
        host: a,
        fallbackReason: h.plugins.reason || "官方「插件」设置页结构已变"
      }
    ) }) : null,
    k ? /* @__PURE__ */ s.jsx("div", { ref: S, className: "ekds-sec ekds-slot-fallback-host", "data-ekd-settings-slot-fallback": "true" }) : null
  ] });
}
const ug = {
  available: "可用",
  disabled: "已停用",
  untested: "未检测"
}, dg = {
  available: "ready",
  disabled: "faulted",
  untested: "unknown"
}, Sk = {
  ready: "允许临时调试端点",
  "signal-disabled": "已禁用调试信号，无法接入",
  "unknown-layout": "无法识别该版本的调试开关"
};
function _d(a) {
  return a === void 0 || !Number.isFinite(a) ? "" : a >= 1024 * 1024 ? `${(a / (1024 * 1024)).toFixed(1)} MB` : a >= 1024 ? `${(a / 1024).toFixed(1)} KB` : `${a} B`;
}
function Ko(a) {
  return a === "checking" || a === "downloading" || a === "verifying" || a === "restarting";
}
function wk(a, i = !1) {
  if (i || a?.state === "restarting") return "正在重启并检查核心状态，请稍候…";
  switch (a?.state) {
    case "checking":
      return "正在检查更新…";
    case "downloading":
      return a.totalBytes > 0 ? `正在下载安装包 · ${Math.min(100, Math.floor(100 * a.downloadedBytes / a.totalBytes))}%` : a.downloadedBytes > 0 ? `正在下载安装包 · ${_d(a.downloadedBytes)}` : "正在下载安装包…";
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
function jk(a) {
  return a.request("update.check");
}
async function Nk(a, i, r, o = () => new Promise((f) => setTimeout(f, 750)), d = Date.now) {
  let f;
  for (; !r.aborted; ) {
    const m = await a.request("update.status").catch(() => null);
    if (r.aborted) break;
    const g = !m || m.state === "restarting";
    if (i(m, g), m && !Ko(m.state)) return m;
    if (g) {
      if (f ??= d() + 2 * 6e4, d() >= f) break;
    } else
      f = void 0;
    await o();
  }
  return null;
}
function Cd(a, i = !1) {
  if (!a) return "";
  const r = new Date(a);
  return Number.isNaN(r.getTime()) ? "" : i ? r.toLocaleDateString("zh-CN") : r.toLocaleString("zh-CN");
}
function Ek({ host: a, fallbackVersion: i, onVersion: r, onRecovered: o }) {
  const [d, f] = M.useState(null), [m, g] = M.useState(null), [p, h] = M.useState(!1), [k, S] = M.useState(!1), [x, w] = M.useState(""), E = M.useCallback((C) => {
    f(C), r(C.currentVersion);
  }, [r]);
  M.useEffect(() => {
    let C = !0;
    return a.request("update.status").then((L) => {
      C && (E(L), Ko(L.state) && h(!0));
    }).catch((L) => {
      C && w(Yt(L));
    }), () => {
      C = !1;
    };
  }, [a, E]), M.useEffect(() => a.subscribe("update", (C) => {
    C && typeof C == "object" && "state" in C && (E(C), Ko(C.state) && h(!0));
  }), [a, E]), M.useEffect(() => {
    if (!p) return;
    const C = new AbortController();
    let L = !1;
    return Nk(a, ($, W) => {
      L ||= W, S(W), $ && E($);
    }, C.signal).then(($) => {
      C.signal.aborted || (S(!1), h(!1), (!$ || L && $.state === "idle") && w("暂时无法确认更新结果，请确认核心是否运行后再检查更新。"), $ && (L || $.state === "updated" || $.state === "rolled_back") && o());
    }), () => C.abort();
  }, [a, o, E, p]);
  async function B() {
    g("check"), w("");
    try {
      E(await jk(a));
    } catch (C) {
      w(Yt(C));
      const L = await a.request("update.status").catch(() => null);
      L && E(L);
    } finally {
      g(null);
    }
  }
  async function Y() {
    if (d?.canApply) {
      g("apply"), w("");
      try {
        const C = await a.request("update.apply");
        E(C), h(!0);
      } catch (C) {
        const L = await a.request("update.status").catch(() => null);
        L ? (E(L), Ko(L.state) || L.state === "updated" || L.state === "rolled_back" ? h(!0) : L.state !== "error" && w(Yt(C))) : (S(!0), h(!0));
      } finally {
        g(null);
      }
    }
  }
  const v = m !== null || p, b = Cd(d?.checkedAt), T = Cd(d?.publishedAt, !0), _ = m === "check" ? "正在检查更新…" : m === "apply" ? "正在准备下载…" : wk(d, k), q = x || d?.state === "error" || d?.state === "rolled_back" ? "faulted" : d?.state === "up_to_date" || d?.state === "updated" ? "ready" : "unknown", N = d?.lastAttempt?.error;
  return /* @__PURE__ */ s.jsxs("div", { className: "ekds-group ekds-update", "aria-label": "版本更新", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
      /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
        /* @__PURE__ */ s.jsx("strong", { children: "版本更新" }),
        /* @__PURE__ */ s.jsxs("small", { children: [
          "当前版本 ",
          d?.currentVersion || i || "未知",
          b ? ` · 检查于 ${b}` : ""
        ] })
      ] }),
      /* @__PURE__ */ s.jsx("button", { type: "button", className: "ekds-btn", onClick: () => {
        B();
      }, disabled: v, children: "检查更新" })
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "ekds-update-status", role: "status", "aria-live": "polite", children: [
      /* @__PURE__ */ s.jsx("p", { className: `ekds-note ekds-state is-${q}`, children: x || _ }),
      N && N !== _ ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note", children: N }) : null,
      d?.state === "downloading" && d.totalBytes > 0 && !k ? /* @__PURE__ */ s.jsx("progress", { value: Math.min(d.downloadedBytes, d.totalBytes), max: d.totalBytes, "aria-label": "更新下载进度" }) : null
    ] }),
    d?.updateAvailable ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsxs("strong", { children: [
            "新版本 ",
            d.latestVersion
          ] }),
          T ? /* @__PURE__ */ s.jsxs("small", { children: [
            "发布于 ",
            T
          ] }) : null,
          d.releaseUrl ? /* @__PURE__ */ s.jsx("a", { className: "ekds-update-link", href: d.releaseUrl, target: "_blank", rel: "noreferrer", children: "查看发布页" }) : null
        ] }),
        d.canApply ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "ekds-btn is-primary", onClick: () => {
          Y();
        }, disabled: v, children: "下载并更新" }) : null
      ] }),
      /* @__PURE__ */ s.jsx("p", { className: "ekds-note ekds-update-note", children: d.canApply ? "更新并重启核心后，已安装的增强插件会自动保持兼容，原有配置与数据不变。" : d.cannotApplyReason }),
      d.releaseNotes ? /* @__PURE__ */ s.jsxs("details", { className: "ekds-update-notes", children: [
        /* @__PURE__ */ s.jsx("summary", { children: "更新说明" }),
        /* @__PURE__ */ s.jsx("pre", { className: "ekds-log", tabIndex: 0, "aria-label": "更新说明", children: d.releaseNotes })
      ] }) : null
    ] }) : d?.releaseUrl && (x || d.state === "error" || d.state === "rolled_back" || d.state === "up_to_date" && d.latestVersion) ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note ekds-update-note", children: /* @__PURE__ */ s.jsx("a", { className: "ekds-update-link", href: d.releaseUrl, target: "_blank", rel: "noreferrer", children: "查看发布页" }) }) : null
  ] });
}
function fg({
  host: a,
  initialStatus: i = null
}) {
  const [r, o] = M.useState(i), [d, f] = M.useState(null), [m, g] = M.useState(""), [p, h] = M.useState("");
  if (M.useEffect(() => {
    let x = !0;
    return a.request("hostui.status").then((w) => {
      x && w && typeof w == "object" && o(w);
    }).catch(() => {
    }), () => {
      x = !1;
    };
  }, [a]), !r) return null;
  const k = Ev(r);
  async function S(x) {
    if (!d) {
      f(x), g(""), h("");
      try {
        const w = await a.request(`hostui.${x}`);
        w && typeof w == "object" && o(w), h(x === "check" ? w?.updateAvailable ? `发现宿主 UI 资源包 v${w.latestVersion}` : "当前宿主 UI 资源包已是最新" : x === "apply" ? "已应用最新签名宿主 UI 资源包，重新接入或刷新窗口后生效。" : "已重置回核心内嵌宿主 UI 资源包。");
      } catch (w) {
        g(Yt(w));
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
          r.checkedAt ? ` · 检查于 ${Cd(r.checkedAt)}` : ""
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "ekds-row-actions", children: [
        /* @__PURE__ */ s.jsx("button", { type: "button", className: "ekds-btn", onClick: () => {
          S("check");
        }, disabled: d !== null, children: d === "check" ? "检查中…" : "检查界面包" }),
        r.updateAvailable && r.coreCompatible ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "ekds-btn is-primary", onClick: () => {
          S("apply");
        }, disabled: d !== null, children: d === "apply" ? "应用中…" : `热更 v${r.latestVersion}` }) : null,
        k.showResetButton ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "ekds-btn", onClick: () => {
          S("reset");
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
    m ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note is-error ekds-update-note", children: m }) : null,
    p ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note ekds-update-note", children: p }) : null
  ] });
}
function Ak(a) {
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
function pg(a) {
  return {
    unlocked: a.unlocked === !0,
    osKeychain: a.osKeychain === !0,
    osKeychainAvailable: a.osKeychainAvailable === !0,
    osKeychainBackend: typeof a.osKeychainBackend == "string" ? a.osKeychainBackend : "",
    legacyPasswordVault: a.legacyPasswordVault === !0
  };
}
function Tk(a) {
  return {
    unlocked: a.vaultUnlocked === !0,
    osKeychain: a.vaultOsKeychain === !0,
    osKeychainAvailable: a.vaultOsKeychainAvailable === !0,
    osKeychainBackend: typeof a.vaultOsKeychainBackend == "string" ? a.vaultOsKeychainBackend : "",
    legacyPasswordVault: a.legacyPasswordVault === !0
  };
}
function _k({
  host: a,
  initialStatus: i = null
}) {
  const [r, o] = M.useState(i), [d, f] = M.useState(i === null), [m, g] = M.useState(""), [p, h] = M.useState(!1), [k, S] = M.useState(null), [x, w] = M.useState(""), [E, B] = M.useState(""), Y = M.useCallback(async () => {
    try {
      const C = await jl.vault();
      o(pg(C)), w("");
    } catch (C) {
      w(Yt(C));
    } finally {
      f(!1);
    }
  }, []);
  M.useEffect(() => {
    i === null && Y();
    const C = a.subscribe("accounts", () => {
      Y();
    });
    return () => {
      C();
    };
  }, [a, i, Y]);
  const v = Ak(r);
  async function b(C) {
    if (!m.trim() || k !== null) return;
    const L = r?.unlocked === !0;
    S(C), w(""), B("");
    try {
      await jl.unlock(m), g("");
      const $ = pg(await jl.vault());
      o($), h(!1), $.osKeychain ? B(
        L ? "已迁移至系统钥匙串，之后启动将自动解锁。" : "凭据保险库已解锁并迁移至系统钥匙串，之后启动将自动解锁。"
      ) : B(C === "migrate" ? "凭据保险库已解锁，但系统钥匙串写入未生效，请检查系统钥匙串授权。" : "加密凭据保险库已解锁。");
    } catch ($) {
      w(Yt($));
    } finally {
      S(null);
    }
  }
  async function T() {
    if (k === null) {
      S("reset"), w(""), B("");
      try {
        const C = await Vv(a), L = Tk(C);
        o(L), h(!1), g(""), B(
          L.unlocked ? "已重置并切换为系统钥匙串自动托管，当前官方登录状态未受影响。" : "凭据保险库已重置，请设置新的加密库密码；当前官方登录状态未受影响。"
        );
      } catch (C) {
        w(Yt(C));
      } finally {
        S(null);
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
        /* @__PURE__ */ s.jsx("small", { children: x || "暂时无法读取凭据保险库状态。" })
      ] }),
      /* @__PURE__ */ s.jsx("button", { type: "button", className: "ekds-btn", onClick: () => {
        Y();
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
  const _ = v.mode === "pending-migration", q = !!(!r.unlocked && (r.legacyPasswordVault || r.osKeychainAvailable)), N = !!r.osKeychainAvailable;
  return /* @__PURE__ */ s.jsxs("div", { className: "ekds-body", children: [
    /* @__PURE__ */ s.jsxs(
      "form",
      {
        className: "ekds-group ekds-acc-unlock",
        onSubmit: (C) => {
          C.preventDefault(), b(_ ? "migrate" : "unlock");
        },
        children: [
          /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
            /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
              /* @__PURE__ */ s.jsx("strong", { children: _ ? "凭据保险库待迁移至系统钥匙串" : q ? "检测到旧版手动密码凭据保险库" : "解锁加密凭据保险库" }),
              /* @__PURE__ */ s.jsx("small", { children: _ ? `当前保险库已手动解锁，尚未交由${v.backendLabel || "系统钥匙串"}托管。输入原密码即可一键迁移，后续启动将自动解锁。` : N ? `输入原密码解锁即可恢复已保存账号与插件凭据；解锁后可同步迁移至${v.backendLabel || "系统钥匙串"}自动托管，无需再记密码。` : "账号令牌与插件密钥只加密保存在本地增强核心，输入原密码解锁后即可恢复访问。" })
            ] }),
            /* @__PURE__ */ s.jsx("span", { className: `ekds-state is-${v.tone}`, "data-ekd-vault-status": v.mode, children: v.badge })
          ] }),
          /* @__PURE__ */ s.jsx("div", { className: "ekds-row", children: /* @__PURE__ */ s.jsxs("div", { className: "ekds-acc-unlock-controls", children: [
            /* @__PURE__ */ s.jsx(
              "input",
              {
                type: "password",
                className: "ekds-input",
                placeholder: q || _ ? "输入原密码" : "输入加密库密码",
                "aria-label": "凭据保险库密码",
                autoComplete: "current-password",
                "data-ekd-vault-password": "true",
                value: m,
                disabled: k !== null,
                onChange: (C) => g(C.target.value)
              }
            ),
            _ ? null : /* @__PURE__ */ s.jsx(
              "button",
              {
                type: "submit",
                className: "ekds-btn is-primary",
                "data-ekd-vault-unlock": "true",
                disabled: !m.trim() || k !== null,
                children: k === "unlock" ? "解锁中…" : "解锁"
              }
            ),
            v.showMigrateButton ? /* @__PURE__ */ s.jsx(
              "button",
              {
                type: _ ? "submit" : "button",
                className: _ ? "ekds-btn is-primary" : "ekds-btn",
                "data-ekd-vault-migrate": "true",
                disabled: !m.trim() || k !== null,
                onClick: _ ? void 0 : () => {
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
                  h(!0), w(""), B("");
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
                  T();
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
                onClick: () => h(!1),
                children: "取消"
              }
            )
          ] })
        ]
      }
    ) : null,
    x ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note is-error", role: "alert", children: x }) : null,
    E ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note is-ok", role: "status", children: E }) : null
  ] });
}
function Ck({ onChanged: a }) {
  const [i, r] = M.useState(null), [o, d] = M.useState(!1), [f, m] = M.useState(""), [g, p] = M.useState("");
  M.useEffect(() => {
    let k = !0;
    return Me.settings.get().then((S) => {
      k && S && typeof S == "object" && r(S);
    }).catch(() => {
    }), () => {
      k = !1;
    };
  }, []);
  async function h(k) {
    if (!(o || !i)) {
      d(!0), m(""), p("");
      try {
        const S = await Me.settings.put({ ...i, safeMode: k });
        r(S);
        const x = await Go();
        a?.(), p(
          x ? `安全模式已${k ? "开启" : "关闭"}，但界面同步失败：${x}` : k ? "安全模式已开启，全部增强插件已停用。" : "安全模式已关闭，可重新启用增强插件。"
        );
      } catch (S) {
        m(Yt(S));
        const x = await Me.settings.get().catch(() => null);
        x && r(x);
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
        Ws,
        {
          label: "安全模式",
          checked: !!i?.safeMode,
          disabled: o || !i,
          onChange: (k) => {
            h(k);
          }
        }
      )
    ] }),
    f ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note is-error ekds-update-note", children: f }) : null,
    g ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note ekds-update-note", children: g }) : null
  ] });
}
function Dk({
  host: a,
  contracts: i,
  onContractsChange: r,
  reloadContracts: o
}) {
  const { health: d, refreshHealth: f } = Pv(), [m, g] = M.useState(""), [p, h] = M.useState(null), [k, S] = M.useState(null), [x, w] = M.useState(""), [E, B] = M.useState(!1), [Y, v] = M.useState(!1), [b, T] = M.useState(!1), [_, q] = M.useState(!1), N = M.useCallback(async () => {
    try {
      const [A, Z, J] = await Promise.all([
        a.request("attach.status"),
        a.request("diagnostics.get"),
        // Shares the summary's single in-flight read instead of issuing a third.
        o().catch(() => null)
      ]);
      h(A), S(Z), J && r(J), w("");
    } catch (A) {
      w(Yt(A));
    }
  }, [a, r, o]);
  M.useEffect(() => {
    N();
  }, [N]), M.useEffect(() => {
    const A = (Z) => {
      Z.detail?.source !== "diagnostics" && N();
    };
    return window.addEventListener("ekd:attach-changed", A), () => window.removeEventListener("ekd:attach-changed", A);
  }, [N]);
  async function C(A, Z) {
    B(!0), w("");
    try {
      Z ? await a.request("attach.enable", { residentOption: Z, enabled: A }) : (await a.request(A ? "attach.enable" : "attach.disable", A ? { allowDailyInstance: Y } : {}), v(!1)), await N(), window.dispatchEvent(new CustomEvent("ekd:attach-changed", { detail: { source: "diagnostics" } }));
    } catch (J) {
      await N(), w(Yt(J));
    } finally {
      B(!1);
    }
  }
  const L = !!m || d?.status === "OK", $ = /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("div", { className: "ekds-group", children: /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
      /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
        /* @__PURE__ */ s.jsx("strong", { children: "增强核心" }),
        /* @__PURE__ */ s.jsx("small", { children: L ? `运行中 · 版本 ${m || d?.version || "未知"}` : "未连接，下面的状态可能不是最新的" })
      ] }),
      /* @__PURE__ */ s.jsx("span", { className: `ekds-state is-${L ? "ready" : "unknown"}`, children: L ? "运行中" : "未连接" })
    ] }) }),
    /* @__PURE__ */ s.jsx(Ck, { onChanged: f }),
    /* @__PURE__ */ s.jsx(Ek, { host: a, fallbackVersion: d?.version, onVersion: g, onRecovered: N })
  ] });
  if (!p)
    return /* @__PURE__ */ s.jsxs("div", { className: "ekds-body", children: [
      $,
      /* @__PURE__ */ s.jsx("p", { className: "ekds-note", children: x || "正在读取宿主接入状态…" }),
      /* @__PURE__ */ s.jsxs("details", { className: "ekds-disclosure", "data-ekd-advanced-diagnostics": "true", children: [
        /* @__PURE__ */ s.jsxs("summary", { className: "ekds-disclosure-summary", children: [
          /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
            /* @__PURE__ */ s.jsx("strong", { children: "高级与排查" }),
            /* @__PURE__ */ s.jsx("small", { children: "界面热更新包、契约检测、模块、接入日志与开源许可" })
          ] }),
          /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 15, className: "ekds-disclosure-chevron" })
        ] }),
        /* @__PURE__ */ s.jsx("div", { className: "ekds-disclosure-body", children: /* @__PURE__ */ s.jsx(fg, { host: a }) })
      ] })
    ] });
  const W = p.host.running === !0, O = p.host.dailyInstance === !0, P = (d?.modules ?? []).filter((A) => A.id !== "bridge"), R = k?.attachLog, D = k?.notices, G = i?.appVersion || p.host.appVersion || p.last?.appVersion || "未知", H = i?.versionNote || p.last?.versionNote || "", I = p.autoAttachKind === "windows_launcher" || p.platform === "windows", z = p.host.debugPortWarning || p.last?.debugPortWarning || "", ie = (i?.probes ?? []).filter((A) => A.group === "dom"), ce = (i?.probes ?? []).filter((A) => A.group === "api");
  return /* @__PURE__ */ s.jsxs("div", { className: "ekds-body", children: [
    $,
    /* @__PURE__ */ s.jsxs("div", { className: "ekds-group", children: [
      /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsx("strong", { children: "Kimi Code" }),
          /* @__PURE__ */ s.jsx("small", { children: W ? `${O ? "日常客户端" : "隔离宿主"} · 版本 ${G}` : p.host.reason || "未检测到正在运行的客户端" })
        ] }),
        /* @__PURE__ */ s.jsx("span", { className: `ekds-state is-${W ? "ready" : "unknown"}`, children: W ? "运行中" : "未运行" })
      ] }),
      z ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", "data-ekd-debug-port-warning": "true", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsx("strong", { children: "调试端口安全告警" }),
          /* @__PURE__ */ s.jsx("small", { children: z })
        ] }),
        /* @__PURE__ */ s.jsx("span", { className: "ekds-state is-faulted", children: "告警" })
      ] }) : null,
      H ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", "data-ekd-unverified-version": "true", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsx("strong", { children: "版本验证状态" }),
          /* @__PURE__ */ s.jsx("small", { children: `${H.replace(/。$/, "")}。该官方版本不在人工验收清单内，但界面与接口兼容检测已通过，可正常使用，无需额外操作。` })
        ] }),
        /* @__PURE__ */ s.jsx("span", { className: "ekds-state is-warn", children: "自动兼容" })
      ] }) : null,
      /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsx("strong", { children: "随 Kimi Code 启动自动接入" }),
          /* @__PURE__ */ s.jsxs("small", { children: [
            p.available ? p.agent.needsMigration ? "当前使用旧版自动接入。请关闭后重新开启，启用登录常驻。" : p.windowsResident ? p.agent.enabled ? "登录 Windows 时启动本地修改版。关闭会一并停用自动恢复，当前核心继续运行。" : "开启后，登录 Windows 时启动本地修改版，同时开启异常退出自动恢复。" : !I && p.agent.enabled ? "开启后，登录系统时会启动增强核心。关闭后仅停用下次开机自动接入，当前运行中的核心会平滑接管并保持连接。" : "开启后，登录系统时会启动增强核心。像平常一样打开 Kimi Code 即可自动接入。" : p.unavailableReason,
            p.platform === "windows" && p.available && !p.agent.needsMigration ? "开启自动接入后，遇到端口冲突且确认所有会话空闲时可能自动重开；会话忙碌或状态不明时会等待。" : ""
          ] })
        ] }),
        /* @__PURE__ */ s.jsx(
          Ws,
          {
            label: "随 Kimi Code 启动自动接入",
            hideLabel: !0,
            checked: p.agent.enabled,
            disabled: E || !p.available || !!(p.windowsResident?.daily && !p.agent.enabled && !Y),
            onChange: (A) => {
              C(A);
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
            Ws,
            {
              label: "增强核心异常退出后自动恢复",
              hideLabel: !0,
              checked: p.windowsResident.recovery,
              disabled: E || !p.available || !p.windowsResident.configured,
              onChange: (A) => {
                C(A, "recovery");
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
            Ws,
            {
              label: "内存保护",
              hideLabel: !0,
              checked: p.windowsResident.memory,
              disabled: E || !p.available,
              onChange: (A) => {
                C(A, "memory");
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
      (O || p.windowsResident?.daily) && !p.agent.enabled ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsx("strong", { children: "接入日常客户端" }),
          /* @__PURE__ */ s.jsx("small", { children: "当前检测到的是你正在使用的客户端。接入会改变它的界面，需要你明确同意。" })
        ] }),
        /* @__PURE__ */ s.jsxs("label", { className: "ekds-check", children: [
          /* @__PURE__ */ s.jsx("input", { type: "checkbox", checked: Y, onChange: (A) => v(A.target.checked) }),
          "我知道会改变当前界面"
        ] })
      ] }) : null,
      p.agent.error ? /* @__PURE__ */ s.jsx("div", { className: "ekds-row", children: /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
        /* @__PURE__ */ s.jsx("strong", { children: "后台接入状态" }),
        /* @__PURE__ */ s.jsx("small", { children: p.agent.error })
      ] }) }) : null,
      p.platform === "windows" ? /* @__PURE__ */ s.jsx("div", { className: "ekds-row", children: /* @__PURE__ */ s.jsxs("div", { className: "ekds-row-label", children: [
        /* @__PURE__ */ s.jsx("strong", { children: "当前接入" }),
        /* @__PURE__ */ s.jsx(Jv, { status: p, host: a, refresh: N })
      ] }) }) : null
    ] }),
    x ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note is-error", children: x }) : null,
    /* @__PURE__ */ s.jsxs("details", { className: "ekds-disclosure", "data-ekd-advanced-diagnostics": "true", children: [
      /* @__PURE__ */ s.jsxs("summary", { className: "ekds-disclosure-summary", children: [
        /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
          /* @__PURE__ */ s.jsx("strong", { children: "高级与排查" }),
          /* @__PURE__ */ s.jsx("small", { children: "界面热更新包、契约检测、模块、接入日志与开源许可" })
        ] }),
        /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 15, className: "ekds-disclosure-chevron" })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "ekds-disclosure-body", children: [
        /* @__PURE__ */ s.jsx(fg, { host: a }),
        W || p.last && p.platform !== "windows" ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-group", children: [
          W ? /* @__PURE__ */ s.jsxs("dl", { className: "ekds-facts is-inset", children: [
            /* @__PURE__ */ s.jsxs("div", { children: [
              /* @__PURE__ */ s.jsx("dt", { children: "进程号" }),
              /* @__PURE__ */ s.jsx("dd", { className: "num", children: p.host.pid ?? "—" })
            ] }),
            /* @__PURE__ */ s.jsxs("div", { children: [
              /* @__PURE__ */ s.jsx("dt", { children: "客户端版本" }),
              /* @__PURE__ */ s.jsxs("dd", { children: [
                G,
                H ? `（${H}）` : ""
              ] })
            ] }),
            /* @__PURE__ */ s.jsxs("div", { children: [
              /* @__PURE__ */ s.jsx("dt", { children: "调试开关" }),
              /* @__PURE__ */ s.jsx("dd", { children: Sk[p.host.fuse ?? ""] ?? "未知" })
            ] }),
            I && p.host.debugPort ? /* @__PURE__ */ s.jsxs("div", { children: [
              /* @__PURE__ */ s.jsx("dt", { children: "本机调试端口" }),
              /* @__PURE__ */ s.jsxs("dd", { className: "num", children: [
                "127.0.0.1:",
                p.host.debugPort
              ] })
            ] }) : /* @__PURE__ */ s.jsxs("div", { children: [
              /* @__PURE__ */ s.jsx("dt", { children: "临时调试端口" }),
              /* @__PURE__ */ s.jsx("dd", { children: p.host.inspectorBusy ? p.platform === "windows" ? "已被占用" : "已被占用，本次不会接入" : "空闲" })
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
          ie.length > 0 ? /* @__PURE__ */ s.jsx("div", { className: "ekds-group", children: ie.map((A) => /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", "data-ekd-probe": A.id, children: [
            /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
              /* @__PURE__ */ s.jsx("strong", { children: A.label }),
              /* @__PURE__ */ s.jsx("small", { children: A.reason || A.detail || (A.status === "available" ? "检测通过" : "暂未检测") })
            ] }),
            /* @__PURE__ */ s.jsx("span", { className: `ekds-state is-${dg[A.status] ?? "unknown"}`, children: ug[A.status] ?? A.status })
          ] }, A.id)) }) : null,
          ce.length > 0 ? /* @__PURE__ */ s.jsx("div", { className: "ekds-group", children: ce.map((A) => /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", "data-ekd-probe": A.id, children: [
            /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
              /* @__PURE__ */ s.jsx("strong", { children: A.label }),
              /* @__PURE__ */ s.jsx("small", { children: A.reason || A.detail || (A.status === "available" ? "接口与字段检测通过" : "暂未检测") })
            ] }),
            /* @__PURE__ */ s.jsx("span", { className: `ekds-state is-${dg[A.status] ?? "unknown"}`, children: ug[A.status] ?? A.status })
          ] }, A.id)) }) : null
        ] }) : null,
        /* @__PURE__ */ s.jsxs("section", { className: "ekds-section", children: [
          /* @__PURE__ */ s.jsx("h3", { children: "模块" }),
          P.length === 0 ? /* @__PURE__ */ s.jsx("p", { className: "ekds-note", children: "还没有读到模块状态。" }) : /* @__PURE__ */ s.jsx("div", { className: "ekds-group", children: P.map((A) => /* @__PURE__ */ s.jsxs("div", { className: "ekds-row", children: [
            /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
              /* @__PURE__ */ s.jsx("strong", { children: A.id }),
              /* @__PURE__ */ s.jsx("small", { children: A.message || "可用" })
            ] }),
            /* @__PURE__ */ s.jsx("span", { className: `ekds-state is-${A.state.toLowerCase()}`, children: A.state })
          ] }, A.id)) })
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
                onClick: () => T((A) => !A),
                children: [
                  /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
                    /* @__PURE__ */ s.jsx("strong", { children: "接入日志" }),
                    /* @__PURE__ */ s.jsx("small", { children: R?.available ? `${_d(R.bytes)} · ${R.note ?? "显示末尾 8 KiB，已脱敏"}` : R?.note || "正在读取" })
                  ] }),
                  /* @__PURE__ */ s.jsx(Ne, { name: b ? "chevronUp" : "chevronDown", size: 15, className: "ekds-chevron" })
                ]
              }
            ),
            b && R ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-file", children: [
              /* @__PURE__ */ s.jsx("p", { className: "ekds-file-path", children: /* @__PURE__ */ s.jsx("code", { children: R.path }) }),
              R.available ? /* @__PURE__ */ s.jsx("pre", { className: "ekds-log", tabIndex: 0, "aria-label": "接入日志末尾", children: R.tail }) : /* @__PURE__ */ s.jsx("p", { className: "ekds-note", children: R.note })
            ] }) : null,
            /* @__PURE__ */ s.jsxs(
              "button",
              {
                type: "button",
                className: "ekds-row ekds-row-button",
                "aria-expanded": _,
                onClick: () => q((A) => !A),
                children: [
                  /* @__PURE__ */ s.jsxs("span", { className: "ekds-row-label", children: [
                    /* @__PURE__ */ s.jsx("strong", { children: "开源许可" }),
                    /* @__PURE__ */ s.jsx("small", { children: D?.available ? `${_d(D.bytes)} · ${D.note ?? "显示开头 2 KiB"}` : D?.note || "正在读取" })
                  ] }),
                  /* @__PURE__ */ s.jsx(Ne, { name: _ ? "chevronUp" : "chevronDown", size: 15, className: "ekds-chevron" })
                ]
              }
            ),
            _ && D ? /* @__PURE__ */ s.jsxs("div", { className: "ekds-file", children: [
              /* @__PURE__ */ s.jsx("p", { className: "ekds-file-path", children: /* @__PURE__ */ s.jsx("code", { children: D.path }) }),
              D.available ? /* @__PURE__ */ s.jsx("pre", { className: "ekds-log", tabIndex: 0, "aria-label": "开源许可开头", children: D.head }) : /* @__PURE__ */ s.jsxs("p", { className: "ekds-note", children: [
                D.note,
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
function Rk({ label: a, icon: i, children: r, trigger: o, onOpenChange: d }) {
  const f = M.useId(), [m, g] = M.useState(!1), p = M.useRef(null), h = M.useRef(null);
  function k() {
    const S = h.current, x = p.current;
    if (!S || !x) return;
    if (S.matches(":popover-open")) {
      S.hidePopover();
      return;
    }
    const w = x.getBoundingClientRect(), E = Math.min(360, window.innerWidth - 24), B = Math.min(w.bottom + 6, Math.max(12, window.innerHeight - 240));
    Object.assign(S.style, { left: `${Math.max(12, Math.min(w.right - E, window.innerWidth - E - 12))}px`, top: `${B}px`, width: `${E}px`, maxHeight: `${window.innerHeight - B - 12}px` }), S.showPopover();
  }
  return /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsx("button", { type: "button", ref: p, className: o ? "wb-control-trigger" : "wb-icon-btn", "aria-label": a, title: a, "aria-haspopup": "dialog", "aria-expanded": m, "aria-controls": f, onClick: k, children: o ?? /* @__PURE__ */ s.jsx(Ne, { name: i, size: 16 }) }),
    /* @__PURE__ */ s.jsxs("div", { id: f, className: "wb-control-menu", ref: h, popover: "auto", role: "dialog", "aria-label": a, onToggle: () => {
      const S = !!h.current?.matches(":popover-open");
      g(S), d?.(S);
    }, children: [
      /* @__PURE__ */ s.jsxs("header", { children: [
        /* @__PURE__ */ s.jsx("strong", { children: a }),
        /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-icon-btn", "aria-label": `关闭${a}`, onClick: () => h.current?.hidePopover(), children: /* @__PURE__ */ s.jsx(Ne, { name: "close", size: 14 }) })
      ] }),
      r
    ] })
  ] });
}
const Mk = [
  { label: "允许", value: "approved" },
  { label: "拒绝", value: "rejected" }
], mg = {
  approved: "approved",
  allow: "approved",
  rejected: "rejected",
  deny: "rejected",
  denied: "rejected",
  cancelled: "cancelled",
  cancel: "cancelled"
};
function Ok(a) {
  return a?.length ? a : Mk;
}
function hg(a, i) {
  const r = a.value.trim();
  if (!r) return null;
  const o = Object.hasOwn(mg, r) ? mg[r] : void 0, d = o ?? i ?? a.decision;
  return d !== "approved" && d !== "rejected" && d !== "cancelled" ? null : o ? { decision: d } : { decision: d, selectedLabel: r };
}
const gg = { selected: [], other: !1, text: "" };
function Lk(a, i) {
  const r = i.selected, o = i.text.trim();
  return i.other && !o ? null : i.other && r.length && a.multi_select ? { kind: "multi_with_other", option_ids: r, other_text: o } : i.other ? { kind: "other", text: o } : r.length ? a.multi_select ? { kind: "multi", option_ids: r } : { kind: "single", option_id: r[0] } : null;
}
function zk({ questions: a, busy: i, onReply: r }) {
  const [o, d] = M.useState({}), f = a.map((g) => [g.id, Lk(g, o[g.id] ?? gg)]), m = Object.fromEntries(f.filter((g) => g[1] !== null));
  return /* @__PURE__ */ s.jsxs("form", { onSubmit: (g) => {
    g.preventDefault(), f.every(([, p]) => p !== null) && r({ answers: m });
  }, children: [
    a.map((g) => {
      const p = o[g.id] ?? gg, h = (x) => d((w) => ({ ...w, [g.id]: x })), k = g.multi_select ? "checkbox" : "radio", S = g.options ?? [];
      return /* @__PURE__ */ s.jsxs("fieldset", { disabled: i, className: "wb-question", children: [
        /* @__PURE__ */ s.jsx("legend", { children: g.question || g.header }),
        g.body ? /* @__PURE__ */ s.jsx("p", { children: g.body }) : null,
        S.map((x) => /* @__PURE__ */ s.jsxs("label", { children: [
          /* @__PURE__ */ s.jsx("input", { type: k, name: g.id, checked: p.selected.includes(x.id), onChange: (w) => {
            const E = g.multi_select ? w.target.checked ? [...p.selected, x.id] : p.selected.filter((B) => B !== x.id) : [x.id];
            h({ ...p, selected: E, other: !!(g.multi_select && p.other) });
          } }),
          x.label
        ] }, x.id)),
        g.allow_other || !S.length ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsxs("label", { children: [
            /* @__PURE__ */ s.jsx("input", { type: k, name: g.id, checked: p.other, onChange: (x) => h({ ...p, selected: g.multi_select ? p.selected : [], other: x.target.checked }) }),
            g.other_label || "其他答案"
          ] }),
          p.other || !S.length ? /* @__PURE__ */ s.jsx(
            "textarea",
            {
              "aria-label": g.question || g.header,
              rows: 2,
              value: p.text,
              onChange: (x) => h({ ...p, other: !0, text: x.target.value })
            }
          ) : null
        ] }) : null
      ] }, g.id);
    }),
    /* @__PURE__ */ s.jsxs("div", { className: "wb-approval-actions", children: [
      /* @__PURE__ */ s.jsx("button", { type: "submit", className: "wb-btn", disabled: i || f.some(([, g]) => g === null), children: "提交回答" }),
      /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-btn is-quiet", disabled: i, onClick: () => r({ dismissed: !0 }), children: "跳过提问" })
    ] })
  ] });
}
function Uk({ approval: a, busy: i, active: r, onReply: o }) {
  const [d, f] = M.useState(""), [m, g] = M.useState(null);
  function p(h, k) {
    const S = hg(h, k);
    if (!S) {
      g(h);
      return;
    }
    o({ ...S, ...d.trim() ? { feedback: d.trim() } : {} });
  }
  return /* @__PURE__ */ s.jsxs("div", { className: "wb-approval", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "wb-approval-head", children: [
      /* @__PURE__ */ s.jsx(Ne, { name: "shield", size: 14 }),
      /* @__PURE__ */ s.jsx("span", { children: a.title || "需要你的确认" }),
      r ? /* @__PURE__ */ s.jsx(wl, { size: 12 }) : null
    ] }),
    a.detail ? /* @__PURE__ */ s.jsx("pre", { className: "wb-approval-detail", children: a.detail }) : null,
    a.questions?.length ? /* @__PURE__ */ s.jsx(zk, { questions: a.questions, busy: i, onReply: o }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsxs("label", { className: "wb-approval-feedback", children: [
        "反馈（可选）",
        /* @__PURE__ */ s.jsx("textarea", { rows: 2, value: d, disabled: i, onChange: (h) => f(h.target.value) })
      ] }),
      /* @__PURE__ */ s.jsx("div", { className: "wb-approval-actions", children: Ok(a.options).map((h) => /* @__PURE__ */ s.jsx(
        "button",
        {
          type: "button",
          className: "wb-btn",
          "aria-pressed": hg(h) ? void 0 : m?.value === h.value,
          disabled: i,
          onClick: () => p(h),
          children: h.label
        },
        h.value
      )) }),
      m && a.options?.some((h) => h.value === m.value) ? /* @__PURE__ */ s.jsxs("div", { className: "wb-approval-selection", children: [
        /* @__PURE__ */ s.jsxs("p", { children: [
          "确认如何提交「",
          m.label,
          "」"
        ] }),
        /* @__PURE__ */ s.jsxs("div", { className: "wb-approval-actions", children: [
          /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-btn", disabled: i, onClick: () => p(m, "approved"), children: "允许并提交" }),
          /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-btn", disabled: i, onClick: () => p(m, "rejected"), children: "拒绝并提交" }),
          /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-btn is-quiet", disabled: i, onClick: () => g(null), children: "返回" })
        ] })
      ] }) : null
    ] })
  ] });
}
const sy = 16, Bk = 1024 * 1024, iy = /* @__PURE__ */ new Set(["image/png", "image/jpeg", "image/gif", "image/webp", "image/bmp"]), Ik = [
  { value: "", label: "跟随权限" },
  { value: "manual", label: "始终询问" },
  { value: "auto", label: "自动判断" },
  { value: "yolo", label: "始终允许" }
], qk = [
  { value: "inherit", label: "跟随模式" },
  { value: "normal", label: "普通" },
  { value: "plan", label: "规划" },
  { value: "tower", label: "控制塔" }
], Hk = [
  { value: "", label: "跟随思考" },
  { value: "on", label: "开启思考" },
  { value: "off", label: "关闭思考" }
];
function Gk(a, i) {
  const r = new Map(a.map((d) => [d.id, d]));
  for (const d of i)
    if (!r.has(d.id)) {
      if (!d.path && (!d.file || !iy.has(d.file.type)))
        throw new Error(`无法读取「${d.name}」的本机路径，请使用附件按钮添加文件。`);
      r.set(d.id, d);
    }
  const o = [...r.values()];
  if (o.length > sy) throw new Error("一次最多添加 16 个附件。");
  if (o.reduce((d, f) => d + (f.path ? 0 : f.file?.size ?? 0), 0) > Bk)
    throw new Error("剪贴板图片合计不能超过 1 MiB，请保存为文件后添加。");
  return o;
}
function ry() {
  return crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), (a) => a.toString(16).padStart(2, "0")).join("");
}
function Kk(a, i) {
  const r = i?.(a) || void 0, o = a.name || `剪贴板图片.${a.type.split("/")[1] || "png"}`;
  return { id: r ?? ry(), name: o, path: r, file: a };
}
async function Vk(a) {
  if (a.path) return a.path;
  const i = a.file, r = new Uint8Array(await i.arrayBuffer());
  let o = "";
  for (let d = 0; d < r.length; d += 32768)
    o += String.fromCharCode(...r.subarray(d, d + 32768));
  return { name: a.name, mediaType: i.type, data: btoa(o) };
}
function Oo({ label: a, value: i, options: r, icon: o, onChange: d, disabled: f, tone: m }) {
  const g = r.find((p) => p.value === i);
  return /* @__PURE__ */ s.jsxs("label", { className: "wb-composer-choice", "data-permission": m, title: g?.label ?? a, children: [
    /* @__PURE__ */ s.jsx(Ne, { name: o, size: 15 }),
    /* @__PURE__ */ s.jsx("span", { className: "wb-composer-choice-label", children: g?.label ?? i }),
    /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 11 }),
    /* @__PURE__ */ s.jsxs("select", { "aria-label": a, value: i, disabled: f, onChange: (p) => d(p.target.value), children: [
      g ? null : /* @__PURE__ */ s.jsx("option", { value: i, children: i }),
      r.map((p) => /* @__PURE__ */ s.jsx("option", { value: p.value, children: p.label }, p.value))
    ] })
  ] });
}
function Yk({ file: a, name: i }) {
  const [r, o] = M.useState("");
  return M.useEffect(() => {
    const d = URL.createObjectURL(a);
    return o(d), () => URL.revokeObjectURL(d);
  }, [a]), r ? /* @__PURE__ */ s.jsx("img", { src: r, alt: i }) : null;
}
function $k({
  draft: a,
  model: i,
  permission: r,
  mode: o,
  thinking: d,
  attachments: f,
  models: m,
  disabled: g,
  sending: p,
  running: h,
  stopping: k,
  picking: S,
  useFileInput: x,
  onDraft: w,
  onModel: E,
  onPermission: B,
  onMode: Y,
  onThinking: v,
  onSend: b,
  onStop: T,
  onPick: _,
  onFiles: q,
  onRemove: N
}) {
  const C = M.useId(), L = M.useRef(null), $ = M.useRef(null), W = M.useRef(0), [O, P] = M.useState(!1), R = !g && !p && !h && !S && (a.trim() !== "" || f.length > 0), D = f.length >= sy, G = !g && !S && !D;
  M.useLayoutEffect(() => {
    const z = L.current;
    if (!z || CSS.supports("field-sizing", "content")) return;
    const ie = () => {
      z.style.height = "auto", z.style.height = `${Math.min(200, z.scrollHeight)}px`;
    };
    if (ie(), typeof ResizeObserver != "function" || !z.parentElement) return;
    let ce = z.clientWidth;
    const A = new ResizeObserver(() => {
      ce !== z.clientWidth && (ce = z.clientWidth, ie());
    });
    return A.observe(z.parentElement), () => A.disconnect();
  }, [a]);
  const H = h ? "停止生成" : "发送", I = (z) => z.dataTransfer.types.includes("Files");
  return /* @__PURE__ */ s.jsxs("div", { className: `wb-native-composer${O ? " is-dragging" : ""}`, onDragEnter: (z) => {
    I(z) && (z.preventDefault(), W.current++, G && P(!0));
  }, onDragOver: (z) => {
    I(z) && (z.preventDefault(), z.dataTransfer.dropEffect = G ? "copy" : "none");
  }, onDragLeave: () => {
    W.current = Math.max(0, W.current - 1), W.current === 0 && P(!1);
  }, onDrop: (z) => {
    I(z) && (z.preventDefault(), W.current = 0, P(!1), !g && !S && q(Array.from(z.dataTransfer.files)));
  }, children: [
    f.length ? /* @__PURE__ */ s.jsx("ul", { className: "wb-native-attachments", "aria-label": "待发送附件", children: f.map((z) => {
      const ie = z.file && iy.has(z.file.type);
      return /* @__PURE__ */ s.jsxs("li", { className: ie ? "is-image" : void 0, title: z.name, children: [
        ie ? /* @__PURE__ */ s.jsx(Yk, { file: z.file, name: z.name }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsx(Ne, { name: "file", size: 15 }),
          /* @__PURE__ */ s.jsx("span", { children: z.name })
        ] }),
        /* @__PURE__ */ s.jsx("button", { type: "button", "aria-label": `移除附件 ${z.name}`, onClick: () => N(z.id), children: /* @__PURE__ */ s.jsx(Ne, { name: "close", size: 12 }) })
      ] }, z.id);
    }) }) : null,
    /* @__PURE__ */ s.jsx("label", { className: "wb-sr", htmlFor: C, children: "输入消息" }),
    /* @__PURE__ */ s.jsx(
      "textarea",
      {
        ref: L,
        id: C,
        rows: 1,
        className: "wb-native-input",
        value: a,
        disabled: g,
        placeholder: g ? "先选择或新建会话" : "输入消息",
        onChange: (z) => w(z.target.value),
        onKeyDown: (z) => {
          z.key !== "Enter" || z.shiftKey || z.nativeEvent.isComposing || z.keyCode === 229 || (z.preventDefault(), R && b());
        },
        onPaste: (z) => {
          const ie = Array.from(z.clipboardData.files);
          !ie.length || g || S || (z.preventDefault(), q(ie));
        }
      }
    ),
    /* @__PURE__ */ s.jsxs("div", { className: "wb-native-composer-bar", children: [
      /* @__PURE__ */ s.jsxs("div", { className: "wb-native-composer-choices", children: [
        /* @__PURE__ */ s.jsx("input", { hidden: !0, type: "file", multiple: !0, ref: $, onChange: (z) => {
          q(Array.from(z.currentTarget.files ?? [])), z.currentTarget.value = "";
        } }),
        /* @__PURE__ */ s.jsx(
          "button",
          {
            type: "button",
            className: "wb-native-attach",
            "aria-label": "添加附件",
            title: D ? "已达到 16 个附件上限" : "添加附件",
            disabled: !G,
            onClick: () => x ? $.current?.click() : _(),
            children: S ? /* @__PURE__ */ s.jsx(wl, { size: 14 }) : /* @__PURE__ */ s.jsx(Ne, { name: "plus", size: 19 })
          }
        ),
        /* @__PURE__ */ s.jsx(
          Oo,
          {
            label: "发送权限",
            icon: "shield",
            value: r,
            options: Ik,
            onChange: (z) => B(z),
            disabled: g,
            tone: r
          }
        ),
        /* @__PURE__ */ s.jsx(
          Oo,
          {
            label: "会话模型",
            icon: "models",
            value: i,
            options: [{ value: "", label: "跟随模型" }, ...m.map((z) => ({ value: z.id, label: z.name }))],
            onChange: E,
            disabled: g
          }
        ),
        /* @__PURE__ */ s.jsx(
          Oo,
          {
            label: "发送模式",
            icon: "settings",
            value: o,
            options: qk,
            onChange: (z) => Y(z),
            disabled: g
          }
        ),
        /* @__PURE__ */ s.jsx(
          Oo,
          {
            label: "思考设置",
            icon: "clock",
            value: d,
            options: Hk,
            onChange: (z) => v(z),
            disabled: g
          }
        )
      ] }),
      /* @__PURE__ */ s.jsx(
        "button",
        {
          type: "button",
          className: "wb-send wb-native-send",
          "aria-label": H,
          title: H,
          "aria-busy": p || k || void 0,
          disabled: h ? k : !R,
          onClick: h ? T : b,
          children: p && !h ? /* @__PURE__ */ s.jsx(wl, { size: 14 }) : /* @__PURE__ */ s.jsx(Ne, { name: h ? "stop" : "arrowUp", size: 18 })
        }
      )
    ] })
  ] });
}
const yg = [];
function pd(a) {
  return a.scrollHeight - a.scrollTop - a.clientHeight < 80;
}
const oy = M.createContext(null);
function Pk({ children: a }) {
  const i = M.useState({});
  return /* @__PURE__ */ s.jsx(oy.Provider, { value: i, children: a });
}
function Xk({
  host: a,
  index: i,
  sessions: r,
  models: o,
  sessionId: d,
  recovery: f,
  onSessionId: m,
  onSessionCreated: g,
  onOpenSessions: p,
  onAdd: h,
  canAdd: k = !0,
  onRestore: S,
  onClose: x
}) {
  const [w, E] = M.useState(null), B = M.useContext(oy), Y = M.useState({}), [v, b] = B ?? Y, [T, _] = M.useState(!1), [q, N] = M.useState(!1), [C, L] = M.useState(!1), [$, W] = M.useState(!1), [O, P] = M.useState(""), R = M.useRef(null), D = M.useRef(!1), G = M.useRef(!1), H = M.useRef(0), I = M.useRef(v);
  I.current = v;
  const [z, ie] = M.useState(null), [ce, A] = M.useState(null), [Z, J] = M.useState(!1), [te, F] = M.useState(0), [fe, ge] = M.useState(null), le = d, Se = v[le]?.draft ?? "", Ge = v[le]?.model ?? "", ze = v[le]?.permission ?? "", Te = v[le]?.attachments ?? yg, it = v[le]?.mode ?? "inherit", Le = v[le]?.thinking ?? "", mt = (me) => b((_e) => ({ ..._e, [le]: { ..._e[le], ...me } })), ve = M.useCallback((me) => b((_e) => {
    const Fe = _e[le]?.draft ?? "", xt = me.split(`
`).map((tt) => `> ${tt}`).join(`
`);
    return { ..._e, [le]: { ..._e[le], draft: `${Fe}${Fe ? `

` : ""}${xt}

` } };
  }), [b, le]), Ue = M.useRef(null), je = M.useRef(null), Ce = M.useRef(!0), [ht, ct] = M.useState(!1), tn = M.useMemo(() => ox(w?.messages ?? []), [w?.messages]), ln = M.useMemo(() => {
    const me = /* @__PURE__ */ new Map();
    for (const _e of w?.turns ?? [])
      _e.turn_id && _e.origin && me.set(_e.turn_id, _e.origin);
    return me;
  }, [w?.turns]);
  M.useEffect(() => {
    E(null), ie(null), A(null);
  }, [le]), M.useEffect(() => {
    if (!le) return;
    let me = !0, _e = !1;
    const Fe = a.subscribe(`session:${le}`, (tt) => {
      !me || !tt?.session?.id || tt.session.id !== le || (_e = !0, H.current++, P((It) => It === le ? "" : It), E(tt), A(null));
    }), xt = jv({
      watch: () => a.request("session.watch", { id: le }),
      read: () => a.request("session.view", { id: le }),
      unwatch: () => a.request("session.unwatch", { id: le }),
      onView: (tt) => {
        _e || tt?.session?.id !== le || E(tt);
      },
      onNote: (tt) => {
        A(tt), tt && ie(null);
      },
      onError: (tt) => {
        ie(tt), A(null);
      },
      describeError: Yt,
      attached: () => me
    });
    return xt.start().finally(() => {
      me && J(!1);
    }), () => {
      me = !1, Fe(), xt.dispose();
    };
  }, [a, le, te]), M.useLayoutEffect(() => {
    Ce.current = !0, ct(!1);
  }, [le]), M.useLayoutEffect(() => {
    const me = Ue.current;
    if (!me) return;
    const _e = () => {
      Ce.current && (me.scrollTop = me.scrollHeight), ct(!Ce.current && !pd(me));
    };
    if (_e(), typeof ResizeObserver != "function") return;
    const Fe = new ResizeObserver(_e);
    return Fe.observe(me), je.current && Fe.observe(je.current), () => Fe.disconnect();
  }, [le]), M.useLayoutEffect(() => {
    const me = Ue.current;
    me && (Ce.current && (me.scrollTop = me.scrollHeight), ct(!Ce.current && !pd(me)));
  }, [tn]), M.useEffect(() => {
    if (O !== le || !le) return;
    let me = !0;
    const _e = window.setTimeout(async () => {
      try {
        const Fe = await a.request("session.view", { id: le });
        me && Fe?.session?.id === le && E(Fe);
      } catch (Fe) {
        me && ie(Yt(Fe));
      } finally {
        me && P("");
      }
    }, 1e3);
    return () => {
      me = !1, window.clearTimeout(_e);
    };
  }, [O, a, le]);
  function Ct() {
    const me = Ue.current;
    me && (Ce.current = pd(me), ct(!Ce.current));
  }
  function is() {
    Ce.current = !0;
    const me = Ue.current;
    me && (me.scrollTop = me.scrollHeight), ct(!1);
  }
  function Bt() {
    !le || Z || (J(!0), ie(null), F((me) => me + 1));
  }
  async function rs() {
    N(!0), ie(null);
    try {
      const me = await a.request("session.create", {});
      g(me), m(me.id);
    } catch (me) {
      ie(Yt(me));
    } finally {
      N(!1);
    }
  }
  function Rn(me) {
    if (!le || !me.length) return;
    const _e = I.current[le]?.attachments ?? yg;
    mt({ attachments: Gk(_e, me) }), ie(null);
  }
  function nn(me) {
    try {
      Rn(me.map((_e) => Kk(_e, a.localFilePath)));
    } catch (_e) {
      ie(Yt(_e));
    }
  }
  async function Al() {
    _(!0), ie(null);
    try {
      const me = await a.request("host.pickFiles");
      Rn(me.map((_e) => ({ ..._e, id: _e.path })));
    } catch (me) {
      ie(Yt(me));
    } finally {
      _(!1);
    }
  }
  async function qa() {
    const me = Se.trim();
    if (!me && !Te.length || !le || dt || D.current) return;
    D.current = !0, L(!0), ie(null);
    const _e = JSON.stringify([me, Ge, it, ze, Le, Te.map((xt) => xt.id)]);
    (R.current?.sid !== le || R.current.key !== _e) && (R.current = { sid: le, key: _e, id: ry() });
    const Fe = H.current;
    try {
      await a.request("session.send", {
        id: le,
        text: me,
        mode: it,
        clientMessageId: R.current.id,
        ...Ge ? { model: Ge } : {},
        ...ze ? { permissionMode: ze } : {},
        ...Le ? { thinking: Le } : {},
        ...Te.length ? { attachments: await Promise.all(Te.map(Vk)) } : {}
      }), R.current = null, b((xt) => {
        const tt = xt[le] ?? {};
        return { ...xt, [le]: {
          ...tt,
          draft: tt.draft === Se ? "" : tt.draft,
          attachments: tt.attachments?.filter((It) => !Te.includes(It))
        } };
      }), Fe === H.current && P(le);
    } catch (xt) {
      ie(Yt(xt));
    } finally {
      L(!1), D.current = !1;
    }
  }
  async function Mn() {
    if (!(!le || D.current)) {
      D.current = !0, W(!0), ie(null);
      try {
        await a.request("session.abort", { id: le });
      } catch (me) {
        ie(Yt(me));
      } finally {
        W(!1), D.current = !1;
      }
    }
  }
  async function Nt(me, _e) {
    if (!(!le || G.current)) {
      G.current = !0, ge(me), ie(null);
      try {
        await a.request("session.reply", { id: le, interactionId: me, value: _e }), E((Fe) => Fe?.session.id === le ? { ...Fe, approvals: Fe.approvals.filter((xt) => xt.id !== me) } : Fe);
      } catch (Fe) {
        ie(Yt(Fe));
      } finally {
        ge(null), G.current = !1;
      }
    }
  }
  const ut = w?.session.id === le ? w.session : r.find((me) => me.id === le) ?? null, sn = !!(w?.approvals.length || ut?.pending_interaction && ut.pending_interaction !== "none"), dt = !!(ut?.busy || ut?.main_turn_active || sn || O && O === le), Dt = w?.approvals ?? [];
  return /* @__PURE__ */ s.jsxs("section", { className: "wb-exec", "data-pane": i, "data-session-id": le, "aria-label": `执行会话 ${i + 1}`, children: [
    /* @__PURE__ */ s.jsxs("div", { className: "wb-exec-head", children: [
      /* @__PURE__ */ s.jsx("div", { className: "wb-session-title", children: /* @__PURE__ */ s.jsx(Rk, { label: "选择执行会话", icon: "chat", onOpenChange: (me) => {
        me && p();
      }, trigger: /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
        /* @__PURE__ */ s.jsx(Ne, { name: "chat", size: 15 }),
        /* @__PURE__ */ s.jsx("span", { children: ut?.title || "选择会话" }),
        /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 12 })
      ] }), children: /* @__PURE__ */ s.jsx("div", { className: "wb-menu-options", children: r.map((me) => /* @__PURE__ */ s.jsxs("button", { type: "button", "aria-pressed": me.id === le, onClick: (_e) => {
        m(me.id), _e.currentTarget.closest("[popover]")?.hidePopover();
      }, children: [
        /* @__PURE__ */ s.jsx("span", { children: me.title || me.id.slice(0, 8) }),
        me.id === le ? /* @__PURE__ */ s.jsx(Ne, { name: "check", size: 14 }) : null
      ] }, me.id)) }) }) }),
      dt ? /* @__PURE__ */ s.jsx("span", { className: `wb-state is-${Wv(sn ? "waiting" : "running")}`, children: sn ? "等待确认" : "执行中" }) : null,
      /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-icon-btn", title: "新建官方会话", "aria-label": "新建官方会话", onClick: () => {
        rs();
      }, disabled: q, children: /* @__PURE__ */ s.jsx(Ne, { name: "plus", size: 15 }) }),
      h ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-icon-btn", title: "添加同屏会话", "aria-label": "添加同屏会话", onClick: h, disabled: !k, children: /* @__PURE__ */ s.jsx(Ne, { name: "overview", size: 15 }) }) : null,
      S ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-icon-btn", title: "关闭同屏并返回官方单会话", "aria-label": "关闭全部同屏并返回官方单会话", onClick: S, children: /* @__PURE__ */ s.jsx(Ne, { name: "close", size: 15 }) }) : null,
      x ? /* @__PURE__ */ s.jsx("button", { type: "button", className: "wb-icon-btn", title: "关闭这个同屏会话（不会结束会话）", "aria-label": "关闭这个同屏会话", onClick: x, children: /* @__PURE__ */ s.jsx(Ne, { name: "close", size: 15 }) }) : null
    ] }),
    w?.goal ? /* @__PURE__ */ s.jsxs("p", { className: "wb-goal", children: [
      "目标 ",
      /* @__PURE__ */ s.jsx("span", { className: "wb-hint", children: String(w.goal.status ?? "进行中") }),
      /* @__PURE__ */ s.jsx("span", { className: "wb-hint", children: " · 消耗受目标预算限制" })
    ] }) : null,
    f ? /* @__PURE__ */ s.jsxs("p", { className: "wb-exec-recovery", role: "status", title: f.note || void 0, children: [
      /* @__PURE__ */ s.jsx(Ne, { name: "clock", size: 12 }),
      /* @__PURE__ */ s.jsx("span", { children: f.enabled ? `等待额度恢复自动继续${f.nextAt ? ` · 下次检测 ${$g(f.nextAt)}` : ""}` : "因限流暂停，未开启自动继续" })
    ] }) : null,
    ce && w ? /* @__PURE__ */ s.jsxs("p", { className: "wb-exec-recovery", role: "status", title: ce, children: [
      /* @__PURE__ */ s.jsx(Ne, { name: "clock", size: 12 }),
      /* @__PURE__ */ s.jsx("span", { children: "历史已加载，实时同步暂未连接" }),
      /* @__PURE__ */ s.jsxs("button", { type: "button", className: "wb-link", disabled: Z, onClick: () => Bt(), children: [
        Z ? /* @__PURE__ */ s.jsx(wl, { size: 11 }) : null,
        Z ? "正在重连" : "重试同步"
      ] })
    ] }) : null,
    /* @__PURE__ */ s.jsxs("div", { className: "wb-exec-timeline", children: [
      /* @__PURE__ */ s.jsx("div", { className: "wb-scroll wb-exec-body", ref: Ue, onScroll: Ct, children: !le || w && tn.length === 0 && !dt ? /* @__PURE__ */ s.jsxs("div", { className: "wb-session-welcome", children: [
        /* @__PURE__ */ s.jsx(Ne, { name: "chat", size: 28 }),
        /* @__PURE__ */ s.jsx("h2", { children: le ? "开始对话" : "选择或新建会话" }),
        le ? /* @__PURE__ */ s.jsx("p", { children: "在下方输入任务，即可开始这次会话。" }) : null
      ] }) : !w && !dt && !z ? /* @__PURE__ */ s.jsxs("div", { className: "wb-session-welcome", role: "status", children: [
        /* @__PURE__ */ s.jsx(wl, { size: 16 }),
        /* @__PURE__ */ s.jsx("p", { children: "正在读取消息" })
      ] }) : /* @__PURE__ */ s.jsxs("ol", { className: "wb-exec-thread", ref: je, children: [
        tn.map((me) => /* @__PURE__ */ s.jsx(ux, { messages: me.messages, origin: ln.get(me.id), onReply: ve }, me.id)),
        dt && !w?.messages.some((me) => me.streaming) ? /* @__PURE__ */ s.jsxs("li", { className: "wb-typing", children: [
          /* @__PURE__ */ s.jsx(wl, { size: 12 }),
          " ",
          sn ? "等待你的确认" : "执行中"
        ] }) : null
      ] }) }),
      ht ? /* @__PURE__ */ s.jsxs("button", { type: "button", className: "wb-jump-bottom", onClick: is, children: [
        /* @__PURE__ */ s.jsx(Ne, { name: "chevronDown", size: 15 }),
        "回到底部"
      ] }) : null
    ] }),
    Dt.length > 0 ? /* @__PURE__ */ s.jsx("div", { className: "wb-approvals", children: Dt.map(
      (me) => /* @__PURE__ */ s.jsx(Uk, { approval: me, active: fe === me.id, busy: fe !== null, onReply: (_e) => {
        Nt(me.id, _e);
      } }, me.id)
    ) }) : null,
    z ? /* @__PURE__ */ s.jsx("p", { className: "wb-error", role: "alert", children: z }) : null,
    /* @__PURE__ */ s.jsx("div", { className: "wb-exec-composer", children: /* @__PURE__ */ s.jsx(
      $k,
      {
        draft: Se,
        model: Ge,
        permission: ze,
        mode: it,
        thinking: Le,
        models: o,
        attachments: Te,
        disabled: !le,
        sending: C,
        running: dt,
        stopping: $,
        picking: T,
        useFileInput: !!a.localFilePath,
        onDraft: (me) => mt({ draft: me }),
        onModel: (me) => mt({ model: me }),
        onPermission: (me) => mt({ permission: me }),
        onMode: (me) => mt({ mode: me }),
        onThinking: (me) => mt({ thinking: me }),
        onSend: () => {
          qa();
        },
        onStop: () => {
          Mn();
        },
        onPick: () => {
          Al();
        },
        onFiles: nn,
        onRemove: (me) => mt({ attachments: Te.filter((_e) => _e.id !== me) })
      }
    ) })
  ] });
}
const Dd = ["ekd", "sessions", "pane-widths", "v1"].join(".");
function $o(a, i) {
  try {
    const r = JSON.parse(a ?? "{}")[i];
    if (Array.isArray(r) && r.length === i && r.every((o) => typeof o == "number" && Number.isFinite(o) && o > 0 && o <= 3)) return r;
  } catch {
  }
  return Array.from({ length: i }, () => 1);
}
function Zk(a, i) {
  const r = a.filter((d, f) => f !== i), o = r.reduce((d, f) => d + f, 0) / r.length;
  return r.map((d) => d / o);
}
function bg(a, i, r) {
  const o = [...a], d = a[i] + a[i + 1], f = Math.min(0.55, d / 2);
  return o[i] = Math.min(d - f, Math.max(f, a[i] + r)), o[i + 1] = d - o[i], o;
}
function vg(a) {
  try {
    return $o(localStorage.getItem(Dd), a);
  } catch {
    return $o(null, a);
  }
}
function Qk(a) {
  return /* @__PURE__ */ s.jsx(Pk, { children: /* @__PURE__ */ s.jsx(Fk, { ...a }) });
}
function Fk({ host: a, initialExtraIds: i, onNativeRestore: r }) {
  const { boot: o, error: d, reload: f } = Vx(a), [{ ids: m, weights: g }, p] = M.useState(() => {
    const D = [...new Set([a.activeSession(), ...i.slice(0, 2)].filter(Boolean))];
    return { ids: D, weights: vg(D.length) };
  }), h = M.useCallback((D) => p((G) => {
    const H = D(G.ids);
    if (H === G.ids) return G;
    const I = G.ids.length === 0 ? vg(H.length) : H.map((z, ie) => G.weights[ie] ?? 1);
    return { ids: H, weights: I };
  }), []), [k, S] = M.useState(!1), [x, w] = M.useState(o?.sessions ?? []), [E, B] = M.useState(o?.recovery ?? null), [Y, v] = M.useState(""), [b, T] = M.useState(!1), _ = M.useRef(!1), q = M.useRef(m);
  q.current = m;
  const N = M.useRef(null), C = M.useRef(0), L = M.useRef(/* @__PURE__ */ new Map());
  M.useEffect(() => {
    o && (w(o.sessions), B(o.recovery), h((D) => D.length ? D : o.sessions[0] ? [o.sessions[0].id] : []));
  }, [o, h]);
  const $ = M.useCallback(async () => {
    const D = ++C.current;
    try {
      const { items: G } = await a.request("sessions.list");
      if (D !== C.current) return;
      for (const H of G) L.current.delete(H.id);
      w([...L.current.values()].reverse().concat(G));
    } catch (G) {
      D === C.current && v(G instanceof Error ? G.message : String(G));
    }
  }, [a]);
  M.useEffect(() => a.onActiveSession?.((D) => {
    D && (h((G) => Iv(G, D)), $());
  }), [a, $, h]), M.useEffect(() => a.subscribe("recovery", B), [a]), M.useEffect(() => {
    if (!(k || g.length < 2))
      try {
        const D = localStorage.getItem(Dd), G = { 2: $o(D, 2), 3: $o(D, 3), [g.length]: g };
        localStorage.setItem(Dd, JSON.stringify(G));
      } catch {
      }
  }, [k, g]);
  const W = M.useCallback(async () => {
    if (!(_.current || q.current.length >= 3)) {
      _.current = !0, T(!0), v("");
      try {
        const D = await a.pickSession(q.current);
        D && (h((G) => G.includes(D) || G.length >= 3 ? G : [...G, D]), $());
      } catch (D) {
        D instanceof Error && D.message === "已取消选择" || v(D instanceof Error ? D.message : String(D));
      } finally {
        _.current = !1, T(!1);
      }
    }
  }, [a, $, h]);
  M.useEffect(() => a.onAddSession?.(() => {
    W();
  }), [a, W]);
  function O(D, G) {
    D.preventDefault();
    const H = D.currentTarget;
    H.setPointerCapture(D.pointerId);
    const I = D.clientX, z = N.current?.scrollWidth || 1;
    S(!0);
    const ie = (A) => {
      const Z = (A.clientX - I) / z * m.length;
      p((J) => J.ids.length === m.length ? { ...J, weights: bg(g, G, Z) } : J);
    }, ce = () => {
      H.removeEventListener("pointermove", ie), H.removeEventListener("lostpointercapture", ce), S(!1);
    };
    H.addEventListener("pointermove", ie), H.addEventListener("lostpointercapture", ce);
  }
  function P(D) {
    S(!1), p((G) => ({ ids: G.ids.filter((H, I) => I !== D), weights: Zk(G.weights, D) }));
  }
  function R(D, G) {
    if (m.some((H, I) => I !== D && H === G)) {
      v("这个会话已在同屏中，请选择其他会话。");
      return;
    }
    v(""), D === 0 ? a.request("host.activateSession", { id: G }).catch((H) => v(H instanceof Error ? H.message : String(H))) : h((H) => H.map((I, z) => z === D ? G : I));
  }
  return d ? /* @__PURE__ */ s.jsxs("div", { className: "session-grid surface-center", children: [
    /* @__PURE__ */ s.jsx(et, { title: "同屏会话没有连上", message: d, recovery: "可以重试，或关闭同屏返回官方单会话。" }),
    /* @__PURE__ */ s.jsxs("div", { children: [
      /* @__PURE__ */ s.jsx("button", { className: "wb-btn", onClick: () => {
        f();
      }, children: "重试" }),
      /* @__PURE__ */ s.jsx("button", { className: "wb-btn", onClick: r, children: "返回官方单会话" })
    ] })
  ] }) : o ? /* @__PURE__ */ s.jsxs("div", { className: "session-grid wb", children: [
    Y ? /* @__PURE__ */ s.jsx("p", { className: "wb-error session-grid-error", role: "alert", children: Y }) : null,
    /* @__PURE__ */ s.jsx("div", { className: "session-grid-scroll", children: /* @__PURE__ */ s.jsx("div", { className: "session-grid-panes", ref: N, style: { gridTemplateColumns: g.map((D) => `minmax(300px, ${D}fr)`).join(" ") }, children: m.map((D, G) => {
      const H = E?.entries.find((I) => I.id === `session:${D}` && I.status === "WAITING");
      return /* @__PURE__ */ s.jsxs("div", { className: "session-grid-cell", children: [
        G > 0 ? /* @__PURE__ */ s.jsx("div", { className: "session-resizer", role: "separator", "aria-label": `调整会话 ${G} 与 ${G + 1} 的宽度`, "aria-orientation": "vertical", tabIndex: 0, onPointerDown: (I) => O(I, G - 1), onKeyDown: (I) => {
          if (I.key !== "ArrowLeft" && I.key !== "ArrowRight") return;
          I.preventDefault();
          const z = I.key === "ArrowLeft" ? -0.1 : 0.1;
          p((ie) => ({ ...ie, weights: bg(ie.weights, G - 1, z) }));
        } }) : null,
        /* @__PURE__ */ s.jsx(Xk, { host: a, index: G, sessions: x, models: o.nativeModels, sessionId: D, recovery: H ? { enabled: !!E?.enabled, nextAt: H.nextAt, note: H.note } : null, onSessionId: (I) => R(G, I), onSessionCreated: (I) => {
          L.current.set(I.id, I), w((z) => [I, ...z.filter((ie) => ie.id !== I.id)]);
        }, onOpenSessions: () => {
          $();
        }, onAdd: G === 0 ? () => {
          W();
        } : void 0, canAdd: m.length < 3 && !b, onRestore: G === 0 ? r : void 0, onClose: G > 0 ? () => P(G) : void 0 })
      ] }, D || `pane-${G}`);
    }) }) })
  ] }) : /* @__PURE__ */ s.jsxs("div", { className: "session-grid surface-center", children: [
    /* @__PURE__ */ s.jsx(wl, { size: 16 }),
    "正在读取会话"
  ] });
}
const Jk = /* @__PURE__ */ Symbol.for("ekdp.dom-observer.v1"), md = /* @__PURE__ */ new WeakMap();
function Wk() {
  const a = globalThis[Jk];
  if (!a || typeof a != "object") return null;
  const i = a;
  return i.version === 1 && typeof i.observe == "function" ? i : null;
}
function Po(a, i) {
  if (!a?.documentElement) return { dispose() {
  } };
  let r = md.get(a);
  if (!r) {
    const f = /* @__PURE__ */ new Set(), m = () => {
      for (const S of [...f])
        if (f.has(S))
          try {
            S();
          } catch {
          }
    }, g = a.documentElement;
    let p;
    try {
      const S = Wk();
      if (S)
        p = S.observe({ target: g, attributes: !0, attributeFilter: ["data-color-scheme", "data-theme"] }, m);
      else if (typeof MutationObserver == "function") {
        const x = new MutationObserver(m);
        x.observe(g, { attributes: !0, attributeFilter: ["data-color-scheme", "data-theme"] }), p = () => x.disconnect();
      }
    } catch {
      p?.();
    }
    const h = a.defaultView ?? (typeof window > "u" ? null : window);
    let k;
    try {
      k = h?.matchMedia?.("(prefers-color-scheme: dark)") ?? globalThis.matchMedia?.("(prefers-color-scheme: dark)"), k?.addEventListener ? k.addEventListener("change", m) : k?.addListener?.(m);
    } catch {
    }
    r = {
      listeners: f,
      disconnect() {
        p?.(), k?.removeEventListener ? k.removeEventListener("change", m) : k?.removeListener?.(m);
      }
    }, md.set(a, r);
  }
  const o = r, d = () => i();
  return o.listeners.add(d), {
    dispose() {
      !o.listeners.delete(d) || o.listeners.size || (md.delete(a), o.disconnect());
    }
  };
}
const e0 = `/*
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
function Yd() {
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
  function m(h) {
    const k = h.trim().replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
    return !i.has(k.replace(/[_.-]/g, "")) && (r.test(k) || o.test(k));
  }
  function g(h) {
    let k = h;
    for (const [B, Y] of f) k = k.replace(B, Y);
    const S = /(?<![?&#/\w$-])(?:(-H|--header|-e|--env)(?:[ \t]*=[ \t]*|[ \t]+)["']?([A-Za-z_$][\w$-]*)["']?[ \t]*[:=][ \t]*|(--[A-Za-z][\w-]*)["']?(?:[ \t]*=[ \t]*|[ \t]+)|([A-Za-z_$][\w$-]*)["']?[ \t]*[:=][ \t]*)/gi, x = /[\r\n]/g, w = [];
    let E = 0;
    for (let B = S.exec(k); B; B = S.exec(k)) {
      const [, Y, v = "", b, T = ""] = B;
      if (!(Y ? /^(?:-e|--env)$/i.test(Y) ? m(v) : d.test(v) : m(b || T))) {
        Y && (S.lastIndex = B.index + Y.length);
        continue;
      }
      x.lastIndex = S.lastIndex;
      const q = x.exec(k)?.index ?? k.length;
      q !== S.lastIndex && (w.push(k.slice(E, S.lastIndex), a), E = q, S.lastIndex = q);
    }
    return w.length ? w.join("") + k.slice(E) : k;
  }
  function p(h, k) {
    if (typeof h == "string") {
      const x = h.trim();
      if (x.startsWith("{") && x.endsWith("}") || x.startsWith("[") && x.endsWith("]")) {
        let w;
        try {
          w = JSON.parse(x);
        } catch {
          return g(h);
        }
        return JSON.stringify(p(w, k));
      }
      return g(h);
    }
    if (h === null || typeof h != "object") return h;
    if (k.has(h)) return k.get(h);
    k.set(h, a);
    const S = Array.isArray(h) ? h.map((x) => p(x, k)) : Object.fromEntries(Object.keys(h).map((x) => [x, m(x) ? a : p(h[x], k)]));
    return k.set(h, S), S;
  }
  return {
    text: g,
    value(h) {
      return p(h, /* @__PURE__ */ new WeakMap());
    }
  };
}
class he extends Error {
  code;
  status;
  constructor(i, r, o) {
    super(o), this.name = "PluginError", this.status = i, this.code = r;
  }
}
class ni {
  items = [];
  disposed = !1;
  add(i) {
    if (i == null) return;
    const r = typeof i == "function" ? i : () => i.dispose();
    if (this.disposed) {
      xg(r);
      return;
    }
    this.items.push(r);
  }
  get closed() {
    return this.disposed;
  }
  once(i) {
    let r = !1;
    const o = () => {
      r || (r = !0, this.remove(o), i());
    };
    return this.add(o), o;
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
    for (const r of i.reverse()) xg(r);
  }
}
function xg(a) {
  try {
    a();
  } catch {
  }
}
const t0 = /* @__PURE__ */ Symbol.for("ekdp.faultReported"), n0 = /* @__PURE__ */ Symbol.for("ekdp.faultFatalReported");
function a0(a, i) {
  const r = new ni(), o = /* @__PURE__ */ new Set();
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
    d.disposed = !0, d.readyPending = !1, d.readyController?.abort(), kl(d), d.pendingInitialMounts.clear();
  });
  let f, m;
  const g = new Promise((h, k) => {
    f = h, m = k;
  }), p = {
    instance: d,
    promise: g,
    cancelled: !1,
    failed: !1,
    mountFailure: null,
    deferredErrors: [],
    pendingMounts: /* @__PURE__ */ new Set(),
    cancel() {
      m(new he(409, "PLUGIN_DISABLED", "插件已停用"));
    }
  };
  return d.activatingEntry = p, { entry: p, ownedContainers: o, resolve: f, reject: m };
}
function l0(a, i, r, o, d, f) {
  const { instance: m, pendingMounts: g } = a, { scope: p } = m, h = () => a.cancelled || a.failed || m.disposed, k = new Promise((x) => {
    if (!i)
      throw new he(
        400,
        "PLUGIN_SANDBOX_ENTRY_INVALID",
        o ? "沙箱插件缺少 frame 入口源码" : "插件入口模块不可用"
      );
    x(i.activate(r));
  });
  k.then((x) => {
    h() ? fr(x) : (typeof x == "function" || x && typeof x == "object" && "dispose" in x && typeof x.dispose == "function") && p.add(x);
  }, () => {
  });
  async function S() {
    const x = await k;
    if (a.mountFailure) throw a.mountFailure;
    for (; !a.cancelled && g.size > 0; )
      if (await Promise.all([...g]), a.mountFailure) throw a.mountFailure;
    return x;
  }
  return $d(
    f,
    S(),
    `插件 ${d.id} 激活或初始挂载超过 ${f}ms 未完成`,
    (x) => {
      h() ? x() : p.add(x);
    }
  );
}
function fr(a) {
  if (a)
    try {
      typeof a == "function" ? a() : typeof a == "object" && "dispose" in a && typeof a.dispose == "function" && a.dispose();
    } catch {
    }
}
function ts(a, i, r) {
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
    const m = new Error(a.message || r || i);
    return m.name = a.name || "Error", a.stack && (m.stack = a.stack), m.code = i, m.cause = a, m;
  }
  const o = new Error(r || String(a));
  return o.code = i, o.cause = a, o;
}
function Rd(a, i) {
  try {
    a[t0] = !0, i && (a[n0] = !0);
  } catch {
  }
}
function $d(a, i, r, o) {
  let d = null;
  const f = () => {
    d !== null && (clearTimeout(d), d = null);
  }, m = new Promise((g, p) => {
    d = setTimeout(() => {
      d = null, p(new he(504, "PLUGIN_ACTIVATION_TIMEOUT", r));
    }, a), d.unref?.();
  });
  return o?.(f), Promise.race([Promise.resolve(i), m]).finally(f);
}
function kl(a) {
  a.readyRetryTimer !== null && (clearTimeout(a.readyRetryTimer), a.readyRetryTimer = null);
}
function s0(a, i) {
  const { isInstanceLive: r, currentGeneration: o, activationForCommand: d } = i, f = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Map();
  function g(S, x, w) {
    const E = `${x.ownerId}:${x.command}`;
    return f.set(E, x), S.add(() => {
      w && !w() || f.get(E) === x && f.delete(E);
    }), E;
  }
  function p(S, x, w, E) {
    const { scope: B } = w;
    return {
      async register(Y, v) {
        const b = () => {
          if (!r(w)) throw new he(409, "PLUGIN_DISABLED", "插件已停用");
        };
        b();
        const T = await E.call("commands.register", { name: Y, title: v?.title });
        b(), await a.commandHost?.register(S, T.name, x), b();
        const _ = g(B, { ownerId: S, command: T.name, title: T.title ?? v?.title }), q = v?.run;
        return typeof q == "function" && (m.set(_, q), B.add(() => {
          m.get(_) === q && m.delete(_);
        })), T;
      },
      async unregister(Y) {
        const v = Y.trim(), b = `${S}:${v}`, T = f.get(b), _ = () => o.has(S) && o.get(S) !== w.generation;
        if (_()) return !1;
        const q = await E.call("commands.unregister", { name: Y }), N = f.get(b);
        return _() || N && N !== T || (m.delete(b), f.delete(b), await a.commandHost?.unregister(S, v, x)), !!q?.removed;
      },
      async list() {
        return (await E.call("commands.list"))?.items ?? [];
      },
      async invoke(Y, v) {
        if (!r(w)) throw new he(409, "PLUGIN_DISABLED", "插件已停用");
        if (a.commandHost) return a.commandHost.invoke(S, Y, v ?? null, x);
        const b = await E.call(
          "commands.invoke",
          { command: Y, args: v ?? null }
        );
        return h(b);
      }
    };
  }
  async function h(S) {
    const x = typeof S?.command == "string" ? S.command.trim() : "";
    let w = typeof S?.ownerId == "string" ? S.ownerId.trim() : "";
    if (!w && x) {
      const Y = [];
      for (const v of f.values())
        v.command === x && Y.push(v.ownerId);
      Y.length === 1 && (w = Y[0]);
    }
    if (!w) throw new he(502, "PLUGIN_COMMAND_PROTOCOL", "核心没有返回命令归属");
    const E = `${w}:${x}`;
    if (!m.has(E)) {
      const Y = d(w);
      Y && await Y;
    }
    const B = m.get(E);
    if (!B)
      throw new he(409, "PLUGIN_COMMAND_UNAVAILABLE", `命令 ${x} 在宿主端没有可执行实现`);
    return await B(S.args ?? null);
  }
  function k(S, x, w, E, B, Y) {
    const { registration: v, placeholderScope: b } = x;
    if (!w?.commands?.length || !v.granted.includes("commands")) return;
    const T = [];
    for (const N of w.commands)
      N?.id && (T.push(N.id), g(b, { ownerId: S, command: N.id, title: N.title }, B));
    if (!a.commandHost || T.length === 0) return;
    const _ = () => new he(401, "PLUGIN_TOKEN_UNAVAILABLE", `懒加载插件 ${S} 缺少令牌，无法注册命令`), q = (N) => {
      const C = [];
      for (const L of T) {
        if (!E()) break;
        C.push(Promise.resolve(a.commandHost.register(S, L, N)).then(() => {
          b.add(() => {
            B() && (o.has(S) && o.get(S) !== x.generation || a.commandHost.unregister(S, L, N).catch(($) => Y($, N)));
          });
        }));
      }
      return Promise.all(C).then(() => {
      });
    };
    if (v.token) {
      const N = v.token;
      q(N).catch((C) => {
        E() && Y(C, N);
      });
    } else typeof v.resolveToken == "function" ? (async () => {
      const N = await v.resolveToken();
      if (E()) {
        if (!N) throw _();
        v.token = N, await q(N);
      }
    })().catch((N) => {
      E() && Y(N, v.token ?? "");
    }) : Y(_(), "");
  }
  return {
    forPlugin: p,
    registerPlaceholders: k,
    invokeLocal: h,
    listCommands: () => [...f.values()].map((S) => ({ ...S })),
    release(S) {
      for (const x of [...f.keys()])
        x.startsWith(`${S}:`) && f.delete(x);
    }
  };
}
const i0 = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+\/[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;
function kg(a) {
  const i = typeof a == "string" ? a.trim() : "";
  if (!i.startsWith("assets/") || i.includes("..") || /[\\?#:%\u0000-\u001f\u007f]/.test(i) || i.split("/").some((r) => !r || r === "."))
    throw new he(400, "PLUGIN_ASSET_INVALID_PATH", "插件静态资源路径必须位于 assets/ 目录内");
  return i;
}
function r0(a) {
  const i = new TextEncoder().encode(a);
  let r = "";
  for (let o = 0; o < i.length; o += 8192)
    r += String.fromCharCode(...i.subarray(o, o + 8192));
  return btoa(r);
}
function o0(a, i, r, o) {
  if (!a) return;
  const d = () => {
    if (!o() || r.aborted) throw new he(409, "PLUGIN_DISABLED", "插件已停用");
  }, f = async (m, g) => {
    const p = g?.signal ? AbortSignal.any([r, g.signal]) : r;
    try {
      p.throwIfAborted();
      const h = await a(i, m, { ...g, signal: p });
      return p.throwIfAborted(), h;
    } finally {
      d();
    }
  };
  return {
    async readText(m, g) {
      d();
      const { source: p, encoding: h } = await f(kg(m), g);
      if (h === "base64")
        throw new he(415, "PLUGIN_ASSET_BINARY", "该资源为二进制文件，请使用 readDataURL 读取");
      return p;
    },
    async readDataURL(m, g, p) {
      d();
      const h = kg(m), k = typeof g == "string" ? g.trim() : "";
      if (!i0.test(k)) throw new he(400, "PLUGIN_ASSET_INVALID_MIME", "MIME 类型无效");
      const { source: S, encoding: x } = await f(h, p);
      return `data:${k};base64,${x === "base64" ? S : r0(S)}`;
    }
  };
}
function c0(a = "") {
  return `(function(){
  "use strict";
  var HANDSHAKE_NONCE = ${JSON.stringify(a)};
  const redact = (${Yd.toString()})();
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
const u0 = `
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
`, Sg = "data-ekd-kit-styles", cy = `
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
${u0}`.trim(), Lo = /* @__PURE__ */ new WeakMap();
function d0(a) {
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
  ].filter(([, f]) => typeof f == "string" && f.trim().length > 0).map(([f, m]) => `  ${f}: ${m};`).join(`
`);
  return d ? `:root, :host, [data-ekdp-scheme="${i.scheme}"] {
${d}
}
` : "";
}
function uy(a, i = {}) {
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
  let m = Lo.get(r);
  const g = typeof i.cssText == "string" && i.cssText.trim() ? i.cssText : cy;
  if (m && m.styleEl.isConnected !== !1)
    m.refs += 1, i.cssText && i.cssText.trim() && i.cssText.length > m.baseCss.length && (m.baseCss = i.cssText), i.theme && !m.theme && (m.theme = i.theme, m.stopWatch = Po(d, m.syncTheme).dispose), m.syncTheme();
  else {
    const h = f.querySelector?.(`style[${Sg}]`), k = h ?? d.createElement("style");
    k.setAttribute(Sg, "true"), h || f.append(k);
    const S = {
      styleEl: k,
      refs: 1,
      baseCss: g,
      theme: i.theme,
      syncTheme() {
        const x = d0(S.theme), w = x ? `${S.baseCss}
${x}` : S.baseCss;
        S.styleEl.textContent !== w && (S.styleEl.textContent = w);
      },
      stopWatch: () => {
      }
    };
    i.theme && (S.stopWatch = Po(d, S.syncTheme).dispose), S.syncTheme(), Lo.set(r, S), m = S;
  }
  let p = !1;
  return {
    syncTheme() {
      p || m?.syncTheme();
    },
    dispose() {
      p || !m || (p = !0, m.refs -= 1, m.refs <= 0 && (m.stopWatch(), m.styleEl.remove?.(), Lo.get(r) === m && Lo.delete(r)));
    }
  };
}
function La(a, i) {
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
function cr(a) {
  if (a && typeof a == "object" && "dispose" in a && typeof a.dispose == "function")
    try {
      a.dispose();
    } catch {
    }
}
function yl(a, i, r, o, d) {
  !i || typeof i.addEventListener != "function" || (i.addEventListener(r, o, d), a.push({ target: i, type: r, listener: o, options: d }));
}
function ur(a) {
  for (const i of a.splice(0, a.length))
    i.target.removeEventListener?.(i.type, i.listener, i.options);
}
function hd(a, i, r) {
  if (typeof r == "string") {
    const o = a.createElement("p");
    return o.className = "ekdp-kit-text", o.textContent = r, i.append(o), null;
  }
  return i.append(r), r;
}
function dy(a = {}) {
  function i() {
    const v = a.document ?? (typeof document < "u" ? document : null);
    if (!v)
      throw new Error("当前环境缺少 document，无法创建插件 UI 组件");
    return v;
  }
  function r(v) {
    a.onDispose?.(v);
  }
  function o(v, b, T) {
    if (typeof a.onCallbackError == "function") {
      a.onCallbackError(v, { component: b, callback: T });
      return;
    }
    typeof console < "u" && console.warn(`[ekdp-kit:${b}.${T}]`, v);
  }
  function d(v, b, T) {
    try {
      const _ = T();
      return _ && (typeof _ == "object" || typeof _ == "function") && typeof _.then == "function" && Promise.resolve(_).catch((q) => {
        o(q, v, b);
      }), _;
    } catch (_) {
      o(_, v, b);
      return;
    }
  }
  function f(v) {
    const b = i(), T = b.createElement("button"), _ = v.variant ?? "secondary", q = v.size ?? "md", N = !!v.loading, C = !!(v.disabled || N);
    if (T.type = v.type ?? "button", T.setAttribute("type", T.type), T.className = `ekdp-kit-btn ekdp-kit-btn--${_} ekdp-kit-btn--${q}${N ? " is-loading" : ""}`, T.disabled = C, C && T.setAttribute("disabled", ""), N && T.setAttribute("aria-busy", "true"), v.ariaLabel && T.setAttribute("aria-label", v.ariaLabel), N) {
      const W = b.createElement("span");
      W.className = "ekdp-kit-spinner ekdp-kit-spinner--sm", W.setAttribute("aria-hidden", "true"), T.append(W);
    }
    const L = b.createElement("span");
    L.className = "ekdp-kit-btn-label", L.textContent = v.label, T.append(L);
    const $ = [];
    return typeof v.onClick == "function" && yl($, T, "click", (W) => {
      T.disabled || T.hasAttribute("disabled") || d("button", "onClick", () => v.onClick?.(W));
    }), La(T, () => ur($));
  }
  function m(v = {}) {
    const T = i().createElement("input"), _ = v.type ?? "text";
    T.type = _, T.setAttribute("type", _), T.className = "ekdp-kit-input", T.value = v.value ?? "", T.setAttribute("value", T.value), v.placeholder !== void 0 && (T.placeholder = v.placeholder, T.setAttribute("placeholder", v.placeholder)), v.name !== void 0 && (T.name = v.name, T.setAttribute("name", v.name)), v.min !== void 0 && T.setAttribute("min", String(v.min)), v.max !== void 0 && T.setAttribute("max", String(v.max)), v.step !== void 0 && T.setAttribute("step", String(v.step)), v.pattern !== void 0 && T.setAttribute("pattern", v.pattern), v.autocomplete !== void 0 && T.setAttribute("autocomplete", v.autocomplete), v.required && (T.required = !0, T.setAttribute("required", ""), T.setAttribute("aria-required", "true")), v.ariaLabel && T.setAttribute("aria-label", v.ariaLabel), T.disabled = !!v.disabled, v.disabled && T.setAttribute("disabled", "");
    const q = [];
    return typeof v.onInput == "function" && yl(q, T, "input", (N) => {
      d("input", "onInput", () => v.onInput?.(String(T.value ?? ""), N));
    }), typeof v.onChange == "function" && yl(q, T, "change", (N) => {
      d("input", "onChange", () => v.onChange?.(String(T.value ?? ""), N));
    }), La(T, () => ur(q));
  }
  function g(v) {
    const b = i(), T = b.createElement("select");
    T.className = "ekdp-kit-select", v.ariaLabel && T.setAttribute("aria-label", v.ariaLabel), v.required && (T.required = !0, T.setAttribute("required", ""), T.setAttribute("aria-required", "true")), T.disabled = !!v.disabled, v.disabled && T.setAttribute("disabled", "");
    const _ = v.value ?? v.options[0]?.value ?? "";
    for (const N of v.options) {
      const C = b.createElement("option");
      C.value = N.value, C.setAttribute("value", N.value), C.textContent = N.label, N.disabled && (C.disabled = !0, C.setAttribute("disabled", "")), N.value === _ && (C.selected = !0, C.setAttribute("selected", "")), T.append(C);
    }
    T.value = _;
    const q = [];
    return typeof v.onChange == "function" && yl(q, T, "change", (N) => {
      d("select", "onChange", () => v.onChange?.(String(T.value ?? ""), N));
    }), La(T, () => ur(q));
  }
  function p(v = {}) {
    const b = i(), T = b.createElement("div");
    T.className = "ekdp-kit-switch-row";
    let _ = !!v.checked;
    const q = !!v.disabled, N = b.createElement("button");
    N.type = "button", N.setAttribute("type", "button"), N.setAttribute("role", "switch"), N.className = `ekdp-kit-switch${_ ? " is-checked" : ""}`, N.setAttribute("aria-checked", String(_)), N.setAttribute("data-checked", String(_)), (v.ariaLabel || v.label) && N.setAttribute("aria-label", v.ariaLabel ?? v.label ?? ""), N.disabled = q, q && N.setAttribute("disabled", "");
    const C = b.createElement("span");
    C.className = "ekdp-kit-switch-thumb", C.setAttribute("aria-hidden", "true"), N.append(C);
    const L = (P) => {
      _ = !!P, N.setAttribute("aria-checked", String(_)), N.setAttribute("data-checked", String(_)), N.classList.toggle("is-checked", _);
    }, $ = (P) => {
      N.disabled || N.hasAttribute("disabled") || (L(!_), typeof v.onChange == "function" && d("switch", "onChange", () => v.onChange?.(_, P)));
    }, W = [];
    if (yl(W, N, "click", $), v.label || v.description) {
      const P = b.createElement("div");
      if (P.className = "ekdp-kit-switch-copy", v.label) {
        const R = b.createElement("span");
        R.className = "ekdp-kit-switch-label", R.textContent = v.label, P.append(R);
      }
      if (v.description) {
        const R = b.createElement("span");
        R.className = "ekdp-kit-switch-desc", R.textContent = v.description, P.append(R);
      }
      T.append(P, N);
    } else
      T.append(N);
    const O = La(T, () => ur(W));
    return Object.defineProperty(O, "checked", {
      enumerable: !0,
      get: () => _
    }), Object.defineProperty(O, "button", {
      enumerable: !0,
      get: () => N
    }), Object.assign(O, { setChecked: L });
  }
  function h(v) {
    const b = i(), T = b.createElement("div");
    T.className = "ekdp-kit-list-wrap";
    let _ = [];
    const q = () => {
      for (const L of _.splice(0, _.length))
        try {
          L();
        } catch {
        }
      T.replaceChildren();
    }, N = (L) => {
      if (q(), !L.length) {
        const W = b.createElement("div");
        W.className = "ekdp-kit-list-empty", W.textContent = v.emptyText ?? "暂无数据", T.append(W);
        return;
      }
      const $ = b.createElement("ul");
      $.className = "ekdp-kit-list", L.forEach((W, O) => {
        let P;
        try {
          if (P = v.renderItem(W, O), P && (typeof P == "object" || typeof P == "function") && typeof P.then == "function") {
            Promise.resolve(P).catch((D) => {
              o(D, "list", "renderItem");
            });
            return;
          }
        } catch (D) {
          if (typeof a.onCallbackError == "function") {
            o(D, "list", "renderItem");
            return;
          }
          throw D;
        }
        const R = b.createElement("li");
        R.className = "ekdp-kit-list-item", typeof P == "string" ? R.textContent = P : P && (R.append(P), _.push(() => cr(P))), $.append(R);
      }), T.append($);
    };
    N(v.items);
    const C = La(T, q);
    return Object.assign(C, { update: N });
  }
  function k(v, b, T, _) {
    const q = i(), N = q.createElement("div");
    N.className = `ekdp-kit-overlay ekdp-kit-${v}-backdrop`, N.setAttribute("role", "presentation");
    const C = q.createElement(v === "drawer" ? "aside" : "div");
    C.className = `ekdp-kit-${v}`, C.setAttribute("role", "dialog"), C.setAttribute("aria-modal", "true"), C.setAttribute("aria-label", b), v === "drawer" && _.width !== void 0 && (C.style.width = typeof _.width == "number" ? `${_.width}px` : _.width);
    const L = q.createElement("div");
    L.className = `ekdp-kit-${v}-head`;
    const $ = q.createElement("h3");
    $.className = `ekdp-kit-${v}-title`, $.textContent = b;
    const W = q.createElement("button");
    W.type = "button", W.setAttribute("type", "button"), W.className = "ekdp-kit-icon-btn", W.setAttribute("aria-label", "关闭"), W.textContent = "×", L.append($, W);
    const O = q.createElement("div");
    O.className = `ekdp-kit-${v}-body`;
    const P = hd(q, O, T);
    C.append(L, O);
    const R = [];
    if (v === "modal" && _.actions && _.actions.length > 0) {
      const te = q.createElement("div");
      te.className = "ekdp-kit-modal-foot";
      for (const F of _.actions) {
        const fe = f({
          label: F.label,
          variant: F.variant,
          size: F.size ?? "sm",
          disabled: F.disabled,
          loading: F.loading,
          onClick: async (ge) => {
            if (typeof F.onClick == "function")
              try {
                await F.onClick(ge);
              } catch (le) {
                o(le, "modal", "action.onClick");
                return;
              }
            F.closeOnClick !== !1 && A();
          }
        });
        R.push(fe), te.append(fe);
      }
      C.append(te);
    }
    N.append(C);
    const D = [];
    let G = !1, H = !1, I = null;
    const z = () => ur(D), ie = () => {
      const te = I;
      if (I = null, te)
        try {
          te.dispose();
        } catch {
        }
      N.remove?.();
    }, ce = (te) => {
      const F = te.key;
      (F === "Escape" || F === "Esc") && (te.preventDefault?.(), A());
    }, A = () => {
      G && (G = !1, z(), ie(), typeof _.onClose == "function" && d(v, "onClose", () => _.onClose()));
    }, Z = () => {
      if (H || G) return;
      let te;
      if (typeof a.mountOverlay == "function") {
        const F = a.mountOverlay(N, {
          kind: v,
          title: b,
          target: _.container ?? null
        });
        typeof F == "function" ? te = { dispose: F } : F && typeof F.dispose == "function" ? te = F : te = { dispose: () => {
          N.remove?.();
        } };
        const fe = te.container ?? N.parentElement;
        fe && !fe.classList?.contains("ekdp-kit-overlay-host") && fe.id !== "ekdp-floating-layer" ? N.classList?.add("is-contained") : N.classList?.remove("is-contained");
      } else {
        const F = _.container ?? (typeof a.overlayContainer == "function" ? a.overlayContainer() : a.overlayContainer) ?? null;
        if (!F || F === q.body || F === q.documentElement)
          throw new he(
            403,
            "PLUGIN_OVERLAY_HOST_REQUIRED",
            "创建弹窗或抽屉需要宿主受控覆盖层回调或受管容器，禁止直接挂载到 document.body"
          );
        N.classList?.add("is-contained"), F.append(N), te = {
          container: F,
          dispose: () => {
            N.remove?.();
          }
        };
      }
      I = te, G = !0, yl(D, W, "click", () => A()), yl(D, N, "click", (F) => {
        F.target === N && A();
      }), yl(D, q, "keydown", ce);
    }, J = () => {
      if (!H) {
        H = !0, G = !1, z();
        for (const te of R.splice(0, R.length)) te.dispose();
        cr(P), ie();
      }
    };
    try {
      Z();
    } catch (te) {
      throw J(), te;
    }
    return r(J), Object.defineProperty(N, "isOpen", {
      enumerable: !0,
      get: () => G
    }), Object.assign(N, { open: Z, close: A, dispose: J });
  }
  function S(v) {
    return k("drawer", v.title, v.content, {
      width: v.width,
      container: v.container,
      onClose: v.onClose
    });
  }
  function x(v) {
    return k("modal", v.title, v.content, {
      actions: v.actions ? [...v.actions] : void 0,
      container: v.container,
      onClose: v.onClose
    });
  }
  function w(v) {
    const b = i(), T = b.createElement("div");
    T.className = "ekdp-kit-empty";
    const _ = b.createElement("div");
    if (_.className = "ekdp-kit-empty-title", _.textContent = v.title, T.append(_), v.description) {
      const N = b.createElement("p");
      N.className = "ekdp-kit-empty-desc", N.textContent = v.description, T.append(N);
    }
    let q = null;
    if (v.action) {
      const N = b.createElement("div");
      N.className = "ekdp-kit-empty-action", typeof v.action.tagName == "string" ? q = v.action : q = f(v.action), N.append(q), T.append(N);
    }
    return La(T, () => cr(q));
  }
  function E(v = {}) {
    const b = i(), T = b.createElement("div");
    T.className = "ekdp-kit-loading", T.setAttribute("role", "status"), T.setAttribute("aria-live", "polite");
    const _ = b.createElement("span");
    _.className = "ekdp-kit-spinner", _.setAttribute("aria-hidden", "true");
    const q = b.createElement("span");
    return q.className = "ekdp-kit-loading-label", q.textContent = v.label ?? "加载中…", T.append(_, q), La(T, () => {
    });
  }
  function B(v) {
    const b = i(), T = b.createElement("section");
    if (T.className = "ekdp-kit-card", v.title || v.description) {
      const C = b.createElement("header");
      if (C.className = "ekdp-kit-card-head", v.title) {
        const L = b.createElement("h4");
        L.className = "ekdp-kit-card-title", L.textContent = v.title, C.append(L);
      }
      if (v.description) {
        const L = b.createElement("p");
        L.className = "ekdp-kit-card-desc", L.textContent = v.description, C.append(L);
      }
      T.append(C);
    }
    const _ = b.createElement("div");
    _.className = "ekdp-kit-card-body";
    const q = hd(b, _, v.body);
    T.append(_);
    let N = null;
    if (v.footer !== void 0) {
      const C = b.createElement("footer");
      C.className = "ekdp-kit-card-foot", N = hd(b, C, v.footer), T.append(C);
    }
    return La(T, () => {
      cr(q), cr(N);
    });
  }
  function Y(v) {
    const T = i().createElement("span"), _ = v.tone ?? "neutral";
    return T.className = `ekdp-kit-badge ekdp-kit-badge--${_}`, T.textContent = v.label, La(T, () => {
    });
  }
  return {
    createButton: f,
    createInput: m,
    createSelect: g,
    createSwitch: p,
    createList: h,
    createDrawer: S,
    createModal: x,
    createEmptyState: w,
    createLoadingState: E,
    createCard: B,
    createBadge: Y
  };
}
const f0 = "allow-scripts", p0 = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none';", m0 = 32, h0 = 1e4, g0 = 4 * 1024 * 1024, wg = 120, y0 = 2 * 1024 * 1024, b0 = /* @__PURE__ */ new Set(["text/markdown", "text/plain", "application/json", "text/csv"]), v0 = 1e3;
function x0(a) {
  const i = String(a ?? "").split(";")[0].trim().toLowerCase();
  return b0.has(i) ? i : "";
}
function k0(a) {
  const r = String(a ?? "").replace(/[\u0000-\u001f\u007f]+/g, "").split(/[\\/]+/).map((d) => d.trim()).filter((d) => d.length > 0 && d !== "." && d !== ".."), o = (r[r.length - 1] ?? "").replace(/^\.+/, "").trim();
  return o ? o.length > wg ? o.slice(0, wg) : o : "export.txt";
}
const S0 = /* @__PURE__ */ new Set([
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
function Xo(a) {
  return a >= "a" && a <= "z" || a >= "A" && a <= "Z" || a === "_" || a === "$";
}
function fy(a) {
  return Xo(a) || a >= "0" && a <= "9";
}
function py(a) {
  return a === " " || a === "	" || a === `
` || a === "\r" || a === "\f" || a === "\v";
}
function za(a, i) {
  let r = i;
  const o = a.length;
  for (; r < o; ) {
    const d = a[r];
    if (py(d)) {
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
function Wl(a, i) {
  if (i >= a.length || !Xo(a[i])) return null;
  let r = i + 1;
  for (; r < a.length && fy(a[r]); ) r += 1;
  return { word: a.slice(i, r), end: r };
}
function jg(a) {
  return a.replace(/<\/(script)/gi, "<\\/$1").replace(/<!--/g, "<\\!--");
}
function w0(a) {
  return a.replace(/<\/(style)/gi, "<\\/$1").replace(/<!--/g, "");
}
function j0(a) {
  return a.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function N0(a) {
  const i = a.length;
  let r = "", o = 0, d = 0, f = 0, m = 0;
  const g = [];
  let p = "none", h = "", k = null, S = null;
  const x = () => p === "none" ? !0 : p === "ident" ? S0.has(h) : p === "punct" ? h !== "++" && h !== "--" : !1;
  for (; o < i; ) {
    const w = a[o];
    if (py(w)) {
      r += w, o += 1;
      continue;
    }
    if (w === "/" && a[o + 1] === "/") {
      const E = o;
      for (o += 2; o < i && a[o] !== `
` && a[o] !== "\r"; ) o += 1;
      r += a.slice(E, o);
      continue;
    }
    if (w === "/" && a[o + 1] === "*") {
      const E = o;
      for (o += 2; o < i && !(a[o] === "*" && a[o + 1] === "/"); ) o += 1;
      o = Math.min(i, o + 2), r += a.slice(E, o);
      continue;
    }
    if (w === "'" || w === '"') {
      const E = o, B = w;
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
      r += a.slice(E, o), p = "string", h = B;
      continue;
    }
    if (w === "`") {
      const E = o;
      for (o += 1; o < i; ) {
        if (a[o] === "\\") {
          o += 2;
          continue;
        }
        if (a[o] === "$" && a[o + 1] === "{") {
          o += 2, g.push(d), d += 1;
          break;
        }
        if (a[o] === "`") {
          o += 1;
          break;
        }
        o += 1;
      }
      r += a.slice(E, o), p = "string", h = "`";
      continue;
    }
    if (w === "/" && x()) {
      const E = o;
      o += 1;
      let B = !1;
      for (; o < i; ) {
        const Y = a[o];
        if (Y === "\\") {
          o += 2;
          continue;
        }
        if (Y === `
` || Y === "\r") break;
        if (Y === "[") {
          B = !0, o += 1;
          continue;
        }
        if (Y === "]") {
          B = !1, o += 1;
          continue;
        }
        if (Y === "/" && !B) {
          for (o += 1; o < i && Xo(a[o]); ) o += 1;
          break;
        }
        o += 1;
      }
      r += a.slice(E, o), p = "string", h = "/";
      continue;
    }
    if (w === "{") {
      d += 1, r += w, o += 1, p = "punct", h = "{";
      continue;
    }
    if (w === "}") {
      if (d = Math.max(0, d - 1), g.length > 0 && g[g.length - 1] === d) {
        g.pop();
        const E = o;
        for (o += 1; o < i; ) {
          if (a[o] === "\\") {
            o += 2;
            continue;
          }
          if (a[o] === "$" && a[o + 1] === "{") {
            o += 2, g.push(d), d += 1;
            break;
          }
          if (a[o] === "`") {
            o += 1;
            break;
          }
          o += 1;
        }
        r += a.slice(E, o), p = "string", h = "`";
        continue;
      }
      r += w, o += 1, p = "close", h = "}";
      continue;
    }
    if (w === "(") {
      f += 1, r += w, o += 1, p = "punct", h = "(";
      continue;
    }
    if (w === ")") {
      f = Math.max(0, f - 1), r += w, o += 1, p = "close", h = ")";
      continue;
    }
    if (w === "[") {
      m += 1, r += w, o += 1, p = "punct", h = "[";
      continue;
    }
    if (w === "]") {
      m = Math.max(0, m - 1), r += w, o += 1, p = "close", h = "]";
      continue;
    }
    if (Xo(w)) {
      const E = Wl(a, o);
      if (d === 0 && f === 0 && m === 0 && h !== "." && E.word === "export") {
        const Y = za(a, E.end), v = Wl(a, Y);
        if (v && v.word === "default") {
          const b = za(a, v.end), T = Wl(a, b);
          let _ = null;
          if (T && T.word === "async") {
            const q = za(a, T.end), N = Wl(a, q);
            if (N && N.word === "function") {
              let C = za(a, N.end);
              a[C] === "*" && (C = za(a, C + 1));
              const L = Wl(a, C);
              L && (_ = L.word);
            }
          } else if (T && T.word === "function") {
            let q = za(a, T.end);
            a[q] === "*" && (q = za(a, q + 1));
            const N = Wl(a, q);
            N && (_ = N.word);
          } else if (T && T.word === "class") {
            const q = za(a, T.end), N = Wl(a, q);
            N && (_ = N.word);
          }
          if (_) {
            S = _, o = b, p = "none", h = "";
            continue;
          }
          S = "__ekdpDefaultExport", r += "const __ekdpDefaultExport = ", o = b, p = "punct", h = "=";
          continue;
        }
        if (v && (v.word === "function" || v.word === "async" || v.word === "class" || v.word === "const" || v.word === "let" || v.word === "var")) {
          o = Y, p = "none", h = "";
          continue;
        }
        if (a[Y] === "{") {
          let b = Y + 1;
          for (; b < i && a[b] !== "}"; ) b += 1;
          if (b < i) {
            const T = a.slice(Y + 1, b);
            for (const q of T.split(",")) {
              const N = q.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n\r]*/g, "").trim();
              if (!N) continue;
              const C = /^([A-Za-z_$][A-Za-z0-9_$]*)(?:\s+as\s+([A-Za-z_$][A-Za-z0-9_$]*))?$/.exec(N);
              if (!C) continue;
              const L = C[1], $ = C[2] ?? L;
              $ === "mount" && (k = L), $ === "default" && (S = L);
            }
            let _ = za(a, b + 1);
            a[_] === ";" && (_ += 1), o = _, p = "punct", h = ";";
            continue;
          }
        }
      }
      r += E.word, o = E.end, p = "ident", h = E.word;
      continue;
    }
    if (w >= "0" && w <= "9") {
      const E = o;
      for (o += 1; o < i && (fy(a[o]) || a[o] === "."); ) o += 1;
      r += a.slice(E, o), p = "number", h = a.slice(E, o);
      continue;
    }
    if (w === "+" && a[o + 1] === "+" || w === "-" && a[o + 1] === "-") {
      const E = a.slice(o, o + 2);
      r += E, o += 2, p = "punct", h = E;
      continue;
    }
    r += w, o += 1, p = "punct", h = w;
  }
  return { code: r, namedMountExpr: k, defaultExpr: S };
}
function E0(a) {
  if (!a?.tokens) return "";
  const i = [];
  for (const [r, o] of Object.entries(a.tokens)) {
    if (!/^--[A-Za-z0-9_-]+$/.test(r)) continue;
    const d = String(o ?? "").replace(/[{};<>]/g, "").trim();
    d && i.push(`${r}:${d};`);
  }
  return i.length > 0 ? `:root{${i.join("")}}` : "";
}
function A0() {
  try {
    if (typeof crypto < "u" && typeof crypto.getRandomValues == "function") {
      const a = new Uint8Array(16);
      return crypto.getRandomValues(a), Array.from(a, (i) => i.toString(16).padStart(2, "0")).join("");
    }
  } catch {
  }
  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}-${Math.random().toString(16).slice(2)}`;
}
function T0(a, i) {
  const r = typeof a == "string" ? { frameSource: a, ...i } : a, o = r.theme?.scheme === "light" ? "light" : "dark", d = E0(r.theme), f = r.baseStyles?.trim() ? w0(r.baseStyles) : cy, m = r.title ? `<title>${j0(r.title)}</title>` : "", g = N0(r.frameSource ?? ""), p = [
    ";(() => {",
    "  const __ekdpPick = (candidate) => {",
    '    if (typeof candidate === "function") return candidate;',
    '    if (candidate && typeof candidate.mount === "function") return candidate.mount.bind(candidate);',
    "    return null;",
    "  };",
    "  let __ekdpEntry = null;"
  ];
  g.namedMountExpr && p.push(`  try { __ekdpEntry = __ekdpPick(${g.namedMountExpr}); } catch {}`), p.push(
    '  if (!__ekdpEntry) { try { if (typeof mount !== "undefined") __ekdpEntry = __ekdpPick(mount); } catch {} }'
  ), g.defaultExpr && p.push(
    `  if (!__ekdpEntry) { try { __ekdpEntry = __ekdpPick(${g.defaultExpr}); } catch {} }`
  ), p.push(
    "  if (!__ekdpEntry) { try { __ekdpEntry = __ekdpPick(globalThis.__ekdpMount); } catch {} }",
    '  if (typeof window.__ekdpSandboxReady === "function") { window.__ekdpSandboxReady(__ekdpEntry); }',
    "})();"
  );
  const h = jg(c0(r.nonce ?? "")), k = jg(`${g.code}
${p.join(`
`)}`);
  return [
    "<!doctype html>",
    `<html data-color-scheme="${o}" data-ekdp-scheme="${o}">`,
    "<head>",
    '<meta charset="utf-8">',
    `<meta http-equiv="Content-Security-Policy" content="${p0}">`,
    '<meta name="referrer" content="no-referrer">',
    m,
    "<style>",
    d,
    "html,body,#ekdp-sandbox-root{margin:0;padding:0;width:100%;height:100%;box-sizing:border-box;background:transparent;color:var(--color-text,inherit);font-family:var(--font-ui,system-ui,sans-serif);}",
    "*,*::before,*::after{box-sizing:inherit;}",
    f,
    "</style>",
    "</head>",
    "<body>",
    '<div id="ekdp-sandbox-root"></div>',
    `<script>${h}<\/script>`,
    `<script type="module">${k}<\/script>`,
    "</body>",
    "</html>"
  ].filter(Boolean).join(`
`);
}
function my(a, i = "PLUGIN_RPC_ERROR") {
  if (a instanceof he)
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
function _0(a) {
  const i = my(a, "PLUGIN_SANDBOX_FAULT"), r = new he(i.status, i.code, i.message);
  return i.stack && (r.stack = i.stack), r;
}
function C0(a) {
  const i = a.document ?? a.container.ownerDocument ?? document, r = a.window ?? i.defaultView ?? (typeof window < "u" ? window : void 0);
  let d = (typeof a.theme == "function" ? a.theme : () => a.theme)();
  const f = i.createElement("iframe");
  f.setAttribute("sandbox", f0), f.referrerPolicy = "no-referrer", f.setAttribute("referrerpolicy", "no-referrer"), f.style.width = "100%", f.style.height = "100%", f.style.border = "0", f.style.display = "block", f.style.background = "transparent", f.setAttribute("data-ekdp-sandbox-plugin", a.plugin.id), f.setAttribute("data-ekdp-sandbox-slot", a.slot), a.title && f.setAttribute("title", a.title);
  const m = A0(), g = T0(a.frameSource, {
    theme: d,
    title: a.title,
    baseStyles: a.baseStyles,
    nonce: m
  }), p = f;
  "srcdoc" in p ? p.srcdoc = g : (p.srcdoc = g, p.setAttribute("srcdoc", g));
  const h = a.createMessageChannel ? a.createMessageChannel() : new MessageChannel(), k = h.port1, S = h.port2;
  let x = !1, w = !1, E = !1, B = !1;
  const Y = typeof AbortController == "function" ? new AbortController() : null;
  let v = null, b = null;
  const T = /* @__PURE__ */ new Map(), _ = /* @__PURE__ */ new Map(), q = /* @__PURE__ */ new Set(), N = /* @__PURE__ */ new Set(), C = () => {
    v !== null && (clearTimeout(v), v = null);
  }, L = () => {
    b !== null && (clearTimeout(b), b = null), k.onmessage = null;
    try {
      k.close?.();
    } catch {
    }
  };
  let $, W;
  const O = new Promise((J, te) => {
    $ = J, W = te;
  });
  O.catch(() => {
  });
  const P = (J, te) => {
    if (typeof te == "string" && te) {
      if (q.has(te)) return;
      q.add(te);
    }
    C();
    const F = _0(J);
    E || (E = !0, W(F)), x || a.onFault?.(F);
  }, R = async (J) => {
    if (a.authorizeUserAction) {
      let Se = !1;
      try {
        Se = await a.authorizeUserAction(J) === !0;
      } catch {
        Se = !1;
      }
      if (!Se)
        throw new he(403, "PLUGIN_USER_GESTURE_REQUIRED", "该操作需要用户主动触发或宿主确认");
      return;
    }
    const fe = ((a.document ?? i ?? (typeof document < "u" ? document : null))?.activeElement ?? null) === f, le = (r?.navigator ?? (typeof navigator < "u" ? navigator : null) ?? null)?.userActivation?.isActive === !0;
    if (!fe || !le)
      throw new he(403, "PLUGIN_USER_GESTURE_REQUIRED", "仅可在用户主动点击插件界面时导出文件或复制内容");
  }, D = async (J, te) => {
    const F = te && typeof te == "object" ? te : {}, fe = a.context, ge = Y?.signal;
    if (x || ge?.aborted)
      throw new he(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
    switch (J) {
      case "core.request": {
        const le = typeof F.action == "string" ? F.action : "";
        if (!le)
          throw new he(400, "PLUGIN_RPC_INVALID", "缺少 action 参数");
        return a.bridge ? a.bridge.call(le, F.params, { signal: ge }) : fe.core.request(le, F.params, { signal: ge });
      }
      case "sessions.open": {
        const le = typeof F.id == "string" ? F.id : "";
        if (!fe.sessions?.open)
          throw new he(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 sessions:read 能力");
        return await fe.sessions.open(le, { signal: ge }), { opened: !0, id: le };
      }
      case "ui.exportTextFile": {
        const le = typeof F.content == "string" ? F.content : null;
        if (le === null)
          throw new he(400, "PLUGIN_RPC_INVALID", "导出内容必须是字符串");
        const Se = typeof TextEncoder == "function" ? new TextEncoder().encode(le).length : le.length;
        if (Se > g0)
          throw new he(413, "PLUGIN_EXPORT_TOO_LARGE", "导出内容超过 4 MiB 上限");
        const Ge = typeof F.mimeType == "string" ? F.mimeType.trim() : "";
        let ze = "text/plain";
        if (Ge) {
          const tn = x0(Ge);
          if (!tn)
            throw new he(400, "PLUGIN_EXPORT_MIME_DENIED", `不支持的导出类型：${Ge.split(";")[0].trim().toLowerCase()}`);
          ze = tn;
        }
        const Te = k0(F.filename);
        if (await R({
          action: "exportTextFile",
          pluginId: a.plugin.id,
          iframe: f,
          signal: ge,
          filename: Te,
          mimeType: ze,
          bytes: Se
        }), x || ge?.aborted)
          throw new he(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
        if (a.exportTextFile)
          return await a.exportTextFile({ filename: Te, content: le, mimeType: ze }), { exported: !0, filename: Te, mimeType: ze };
        const it = a.document ?? (typeof document < "u" ? document : null) ?? null, Le = typeof URL == "function" ? URL : null;
        if (!it || typeof Blob > "u" || !Le || typeof Le.createObjectURL != "function")
          throw new he(501, "PLUGIN_EXPORT_UNAVAILABLE", "当前宿主不支持文件导出");
        const mt = new Blob([le], { type: `${ze};charset=utf-8` }), ve = Le.createObjectURL(mt), Ue = it.createElement("a");
        Ue.setAttribute("download", Te), Ue.setAttribute("href", ve), Ue.setAttribute("rel", "noopener"), it.body?.append?.(Ue);
        try {
          Ue.click?.();
        } finally {
          try {
            Ue.remove?.();
          } catch {
          }
        }
        const je = Math.max(0, a.exportRevokeDelayMs ?? v0);
        let Ce = !1, ht = null;
        const ct = {
          revoke: () => {
            if (!Ce) {
              Ce = !0, ht !== null && (clearTimeout(ht), ht = null), N.delete(ct);
              try {
                Le.revokeObjectURL(ve);
              } catch {
              }
            }
          }
        };
        return ht = setTimeout(() => {
          ht = null, ct.revoke();
        }, je), N.add(ct), ht.unref?.(), { exported: !0, filename: Te, mimeType: ze };
      }
      case "ui.copyText": {
        const le = typeof F.text == "string" ? F.text : null;
        if (le === null)
          throw new he(400, "PLUGIN_RPC_INVALID", "复制内容必须是字符串");
        if (le.length > y0)
          throw new he(413, "PLUGIN_COPY_TOO_LARGE", "复制内容超过 2 Mi 字符上限");
        const Se = typeof TextEncoder == "function" ? new TextEncoder().encode(le).length : le.length;
        if (await R({
          action: "copyText",
          pluginId: a.plugin.id,
          iframe: f,
          signal: ge,
          bytes: Se
        }), x || ge?.aborted)
          throw new he(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
        if (a.copyText)
          return await a.copyText(le), { copied: !0 };
        const ze = ((typeof navigator < "u" ? navigator : null) ?? r?.navigator ?? null)?.clipboard;
        if (ze && typeof ze.writeText == "function")
          try {
            return await ze.writeText(le), { copied: !0 };
          } catch {
          }
        const Te = a.document ?? (typeof document < "u" ? document : null) ?? null, it = Te ? Te.execCommand : void 0;
        if (Te && typeof it == "function") {
          const Le = Te.createElement("textarea");
          Le.value = le, Le.setAttribute("readonly", "true");
          try {
            if (Te.body?.append?.(Le), Le.select?.(), it.call(Te, "copy") === !0)
              return { copied: !0 };
          } catch {
          } finally {
            try {
              Le.remove?.();
            } catch {
            }
          }
        }
        throw new he(501, "PLUGIN_CLIPBOARD_UNAVAILABLE", "当前宿主无法写入剪贴板");
      }
      case "storage.get":
        return fe.storage.get(String(F.key ?? ""), { signal: ge });
      case "storage.set":
        return await fe.storage.set(String(F.key ?? ""), F.value, { signal: ge }), { saved: !0 };
      case "storage.delete":
        return await fe.storage.delete(String(F.key ?? ""), { signal: ge }), { deleted: !0 };
      case "storage.list":
        return fe.storage.list(typeof F.prefix == "string" ? F.prefix : "", { signal: ge });
      case "storage.claimLease":
        if (!fe.storage.claimLease)
          throw new he(501, "PLUGIN_STORAGE_UNAVAILABLE", "当前宿主不支持原子租约");
        return fe.storage.claimLease(String(F.key ?? ""), String(F.owner ?? ""), Number(F.ttlMs ?? 0), { signal: ge });
      case "storage.renewLease":
        if (!fe.storage.renewLease)
          throw new he(501, "PLUGIN_STORAGE_UNAVAILABLE", "当前宿主不支持原子租约");
        return fe.storage.renewLease(String(F.key ?? ""), String(F.owner ?? ""), Number(F.ttlMs ?? 0), { signal: ge });
      case "storage.releaseLease":
        if (!fe.storage.releaseLease)
          throw new he(501, "PLUGIN_STORAGE_UNAVAILABLE", "当前宿主不支持原子租约");
        return fe.storage.releaseLease(String(F.key ?? ""), String(F.owner ?? ""), { signal: ge });
      case "storage.compareAndSet":
        if (!fe.storage.compareAndSet)
          throw new he(501, "PLUGIN_STORAGE_UNAVAILABLE", "当前宿主不支持原子条件写入");
        return fe.storage.compareAndSet(
          String(F.key ?? ""),
          F.expectedExists ? F.expected : void 0,
          F.value,
          { signal: ge }
        );
      case "storage.blobs.put":
        if (!fe.storage.blobs)
          throw new he(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 storage:blob 能力");
        return fe.storage.blobs.put({
          name: String(F.name ?? ""),
          contentType: String(F.contentType ?? ""),
          dataBase64: String(F.dataBase64 ?? "")
        }, { signal: ge });
      case "storage.blobs.get":
        if (!fe.storage.blobs)
          throw new he(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 storage:blob 能力");
        return fe.storage.blobs.get(String(F.id ?? ""), { signal: ge });
      case "storage.blobs.delete":
        if (!fe.storage.blobs)
          throw new he(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 storage:blob 能力");
        return fe.storage.blobs.delete(String(F.id ?? ""), { signal: ge });
      case "storage.blobs.list":
        if (!fe.storage.blobs)
          throw new he(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 storage:blob 能力");
        return fe.storage.blobs.list(typeof F.prefix == "string" ? F.prefix : "", { signal: ge });
      case "storage.blobs.importZip":
        if (!fe.storage.blobs)
          throw new he(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 storage:blob 能力");
        return fe.storage.blobs.importZip({
          dataBase64: String(F.dataBase64 ?? ""),
          prefix: typeof F.prefix == "string" ? F.prefix : void 0
        }, { signal: ge });
      case "net.fetch":
        return fe.net.fetch(
          String(F.url ?? ""),
          F.init && typeof F.init == "object" ? F.init : void 0,
          { signal: ge }
        );
      case "net.download":
        if (!fe.net.download)
          throw new he(403, "PLUGIN_CAPABILITY_DENIED", "插件需要网络访问与 storage:blob 能力");
        return fe.net.download(
          String(F.url ?? ""),
          F.init && typeof F.init == "object" ? F.init : void 0,
          { signal: ge }
        );
      case "commands.list":
        if (!fe.commands)
          throw new he(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 commands 能力");
        return fe.commands.list();
      case "commands.invoke":
        if (!fe.commands)
          throw new he(403, "PLUGIN_CAPABILITY_DENIED", "插件没有 commands 能力");
        return fe.commands.invoke(String(F.name ?? ""), F.args);
      case "events.subscribe": {
        const le = typeof F.name == "string" ? F.name : "", Se = typeof F.subId == "string" ? F.subId : "";
        if (!le || !Se)
          throw new he(400, "PLUGIN_RPC_INVALID", "缺少事件订阅参数");
        const Ge = T.get(Se);
        Ge && (T.delete(Se), Ge.dispose());
        const ze = fe.events.on(le, (Te) => {
          if (!x)
            try {
              k.postMessage({ type: "ekdp:event", name: le, subId: Se, payload: Te });
            } catch {
            }
        });
        return T.set(Se, ze), { subscribed: !0, subId: Se };
      }
      case "events.unsubscribe": {
        const le = typeof F.subId == "string" ? F.subId : "", Se = T.get(le);
        return Se && (T.delete(le), Se.dispose()), { unsubscribed: !!Se };
      }
      case "log": {
        const le = F.level === "error" || F.level === "warn" ? F.level : "info";
        return fe.log(le, String(F.message ?? "")), { logged: !0 };
      }
      case "assets.readText": {
        if (!fe.assets)
          throw new he(403, "PLUGIN_CAPABILITY_DENIED", "插件未配置静态资源读取");
        return fe.assets.readText(String(F.path ?? ""), { signal: ge });
      }
      case "assets.readDataURL": {
        if (!fe.assets)
          throw new he(403, "PLUGIN_CAPABILITY_DENIED", "插件未配置静态资源读取");
        return fe.assets.readDataURL(String(F.path ?? ""), String(F.mimeType ?? ""), { signal: ge });
      }
      case "activeSessionId":
        return a.activeSessionId ? a.activeSessionId() : fe.activeSessionId();
      default:
        throw new he(403, "PLUGIN_CAPABILITY_DENIED", `不支持的沙箱 RPC 方法：${J}`);
    }
  }, G = (J) => {
    const te = J?.data;
    if (!(!te || typeof te != "object")) {
      if (te.type === "ekdp:disposed") {
        x && A();
        return;
      }
      if (!x) {
        if (te.type === "ekdp:mounted") {
          C(), E || (E = !0, $());
          return;
        }
        if (te.type === "ekdp:fault") {
          P(te.error, te.faultId);
          return;
        }
        if (te.type === "ekdp:rpc") {
          const F = typeof te.callId == "string" ? te.callId : "", fe = typeof te.method == "string" ? te.method : "";
          if (!F || Y?.signal.aborted) return;
          if (_.has(F)) {
            try {
              k.postMessage({
                type: "ekdp:rpc-result",
                callId: F,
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
          if (_.size >= m0) {
            try {
              k.postMessage({
                type: "ekdp:rpc-result",
                callId: F,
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
          const le = new Promise((Ge, ze) => {
            ge = ze;
          });
          le.catch(() => {
          });
          const Se = {
            cancel(Ge) {
              ge?.(Ge);
            }
          };
          _.set(F, Se), Promise.race([
            Promise.resolve().then(() => {
              if (x || Y?.signal.aborted)
                throw new he(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
              return D(fe, te.params);
            }),
            le
          ]).then(
            (Ge) => {
              if (_.delete(F), !(x || Y?.signal.aborted))
                try {
                  k.postMessage({ type: "ekdp:rpc-result", callId: F, ok: !0, value: Ge });
                } catch {
                }
            },
            (Ge) => {
              if (_.delete(F), x || Y?.signal.aborted) return;
              const ze = my(Ge);
              try {
                k.postMessage({
                  type: "ekdp:rpc-result",
                  callId: F,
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
  }, H = () => {
    if (x || w) return;
    const J = f.contentWindow;
    if (!J || typeof J.postMessage != "function") return;
    w = !0;
    const te = {
      type: "ekdp:init",
      nonce: m,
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
      assets: !!a.context.assets,
      activeSessionId: a.activeSessionId ? a.activeSessionId() : a.context.activeSessionId()
    };
    J.postMessage(te, "*", [S]);
  }, I = (J) => {
    if (x || !f.contentWindow || J.source !== f.contentWindow) return;
    const te = J.data;
    if (!(!te || typeof te != "object") && te.nonce === m)
      if (te.type === "ekdp:boot") {
        if (w) {
          P(new he(403, "PLUGIN_SANDBOX_NAVIGATED", "沙箱页面发生了未授权导航")), Z();
          return;
        }
        H();
      } else te.type === "ekdp:fault" && !w && P(te.error, te.faultId);
  }, z = () => {
    if (!x) {
      if (!B) {
        B = !0;
        return;
      }
      P(new he(403, "PLUGIN_SANDBOX_NAVIGATED", "沙箱页面发生了未授权导航")), Z();
    }
  };
  k.onmessage = G, k.start?.(), r?.addEventListener?.("message", I), f.addEventListener?.("load", z), a.container.append(f);
  const ie = a.readyTimeoutMs ?? h0;
  Number.isFinite(ie) && ie > 0 && (v = setTimeout(() => {
    v = null, !(x || E) && (P(
      new he(504, "PLUGIN_SANDBOX_TIMEOUT", `沙箱插件在 ${ie}ms 内未完成挂载`)
    ), Z());
  }, ie), v.unref?.());
  const ce = (J) => {
    if (!x && (d = J, w))
      try {
        k.postMessage({ type: "ekdp:theme", theme: J });
      } catch {
      }
  }, A = () => {
    b !== null && (clearTimeout(b), b = null), L();
    try {
      S.close?.();
    } catch {
    }
    f.remove();
  }, Z = () => {
    if (x) return;
    x = !0, C();
    const J = new he(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
    Y?.abort(J), E || (E = !0, W(J));
    for (const F of T.values())
      try {
        F.dispose();
      } catch {
      }
    T.clear();
    for (const F of _.values())
      try {
        F.cancel(J);
      } catch {
      }
    _.clear(), q.clear();
    for (const F of [...N]) F.revoke();
    if (N.clear(), r?.removeEventListener?.("message", I), f.removeEventListener?.("load", z), !w) {
      A();
      return;
    }
    try {
      k.postMessage({ type: "ekdp:dispose" });
    } catch {
    }
    const te = setTimeout(() => {
      b = null, A();
    }, 50);
    te.unref?.(), b = te;
  };
  return {
    iframe: f,
    ready: O,
    updateTheme: ce,
    dispose: Z
  };
}
const ai = /* @__PURE__ */ new WeakMap(), Zo = /* @__PURE__ */ new WeakMap();
function D0(a, i) {
  const { entry: r, isCurrent: o, isLive: d, flushReady: f, report: m } = i, { instance: g, pendingMounts: p } = r, h = /* @__PURE__ */ Symbol(`sandbox-initial:${g.id}`);
  g.pendingInitialMounts.add(h);
  function k(w) {
    r.mountFailure || (r.mountFailure = w instanceof Error ? w : new Error(String(w ?? "沙箱插件挂载失败")));
  }
  function S(w) {
    return g.pendingInitialMounts.delete(h) ? (g.readyPending = !1, kl(g), o() ? k(w) : m(w, "PLUGIN_SANDBOX_MOUNT_FAILED", "沙箱插件首次挂载失败", !0), !0) : !1;
  }
  const x = (w) => w instanceof he && w.code === "PLUGIN_SANDBOX_DISPOSED";
  Zo.set(a, {
    readyTimeoutMs: i.readyTimeoutMs,
    authorizeUserAction: i.authorizeUserAction,
    trackSurfaceReady(w) {
      if (o() && !r.cancelled && !r.failed && !g.disposed) {
        const E = w.catch((B) => {
          x(B) || k(B);
        });
        p.add(E), E.finally(() => {
          p.delete(E);
        });
      }
      w.then(
        () => {
          d() && g.pendingInitialMounts.delete(h) && f();
        },
        (E) => {
          !g.disposed && !x(E) && S(E);
        }
      );
    }
  }), ai.set(a, (w) => {
    S(w) || m(w, "PLUGIN_SANDBOX_FAULT", "沙箱插件运行异常");
  });
}
function zo(a, i, r, o, d, f, m, g) {
  let p = !1;
  const h = Zo.get(a), k = C0({
    container: i,
    frameSource: f,
    plugin: a.plugin,
    slot: r,
    entryId: o,
    granted: m,
    theme: () => a.ui.theme(),
    context: a,
    title: d,
    baseStyles: g.kitStylesText,
    readyTimeoutMs: h?.readyTimeoutMs,
    authorizeUserAction: h?.authorizeUserAction,
    onFault: (x) => {
      g.onFault?.(x), ai.get(a)?.(x);
    }
  });
  h?.trackSurfaceReady(k.ready);
  const S = a.ui.onThemeChange?.((x) => k.updateTheme(x));
  return {
    dispose() {
      p || (p = !0, S?.dispose(), k.dispose());
    }
  };
}
function R0(a, i) {
  const r = [...i.granted], o = i.title?.trim() || i.id, d = {
    async activate(m) {
      const g = /* @__PURE__ */ new Map();
      let p = null;
      const h = [], k = [];
      let S = m.rightPanel ? "right-panel" : "main-area", x = "main", w = o;
      const E = (_, q) => {
        if (!m.rightPanel)
          throw new he(403, "PLUGIN_CAPABILITY_DENIED", "插件没有挂载右侧面板的能力");
        let N = g.get(_);
        N || (N = m.rightPanel.mount({
          title: q,
          render(C) {
            return zo(
              m,
              C,
              "right-panel",
              _,
              q,
              a,
              r,
              i
            );
          }
        }), g.set(_, N)), N.open();
      }, B = (_, q) => {
        if (!m.mainArea)
          throw new he(403, "PLUGIN_CAPABILITY_DENIED", "插件没有挂载主区域的能力");
        p?.dispose(), p = m.mainArea.mount({
          mode: "page",
          render(N) {
            return zo(
              m,
              N,
              "main-area",
              _,
              q,
              a,
              r,
              i
            );
          }
        });
      }, Y = (_, q, N) => {
        if (_ === "main-area" || _ === "sidebar-nav") {
          if (m.mainArea) {
            B(q, N);
            return;
          }
          if (m.rightPanel) {
            E(q, N);
            return;
          }
        } else {
          if (m.rightPanel) {
            E(q, N);
            return;
          }
          if (m.mainArea) {
            B(q, N);
            return;
          }
        }
        throw new he(409, "PLUGIN_SURFACE_UNAVAILABLE", "当前宿主未提供可用的沙箱面板容器");
      }, v = i.contributes?.entries ?? [];
      let b = !1;
      for (const _ of v) {
        if (!_?.id) continue;
        const q = _.title?.trim() || o;
        _.slot === "sidebar-nav" && r.includes("ui:sidebar-nav") && m.sidebarNav ? (b || (S = "sidebar-nav", x = _.id, w = q), h.push(
          m.sidebarNav.add({
            id: _.id,
            title: q,
            icon: _.icon,
            open: () => Y("sidebar-nav", _.id, q)
          })
        ), b = !0) : (_.slot === "entry" || _.slot === "right-panel" || _.slot === "main-area") && r.includes("ui:entry") && m.entry && (b || (S = _.slot, x = _.id, w = q), h.push(
          m.entry.add({
            id: _.id,
            title: q,
            icon: _.icon,
            open: () => Y(_.slot, _.id, q)
          })
        ), b = !0);
      }
      if (!b)
        if (r.includes("ui:entry") && m.entry && (m.rightPanel || m.mainArea)) {
          const _ = m.rightPanel ? "right-panel" : "main-area";
          S = _, h.push(
            m.entry.add({
              id: "main",
              title: o,
              open: () => Y(_, "main", o)
            })
          );
        } else if (r.includes("ui:sidebar-nav") && m.sidebarNav && (m.mainArea || m.rightPanel)) {
          const _ = m.mainArea ? "main-area" : "right-panel";
          S = _, h.push(
            m.sidebarNav.add({
              id: "main",
              title: o,
              open: () => Y(_, "main", o)
            })
          );
        } else if (r.includes("ui:right-panel") && m.rightPanel) {
          S = "right-panel";
          const _ = m.rightPanel.mount({
            title: o,
            render(q) {
              return zo(
                m,
                q,
                "right-panel",
                "main",
                o,
                a,
                r,
                i
              );
            }
          });
          g.set("main", _);
        } else r.includes("ui:main-area") && m.mainArea && (S = "main-area", B("main", o));
      if (m.plugin.surface === "popout") {
        const _ = g.get(x) ?? g.get("main");
        _ ? _.open() : m.rightPanel ? E(x, w) : m.mainArea && B(x, w);
      }
      const T = i.contributes?.commands ?? [];
      if (r.includes("commands") && m.commands && T.length > 0)
        for (const _ of T) {
          if (!_?.id) continue;
          const q = _.title?.trim() || w;
          try {
            await m.commands.register(_.id, {
              title: q,
              run: () => (Y(S, x, w), { opened: !0, entryId: x })
            }), k.push(_.id);
          } catch (N) {
            m.log("warn", `沙箱插件注册命令 ${_.id} 失败：${N instanceof Error ? N.message : String(N)}`);
          }
        }
      return () => {
        for (const _ of k.splice(0, k.length))
          try {
            m.commands?.unregister(_).catch(() => {
            });
          } catch {
          }
        for (const _ of h.splice(0, h.length))
          try {
            _.dispose();
          } catch {
          }
        for (const _ of g.values())
          try {
            _.dispose();
          } catch {
          }
        if (g.clear(), p) {
          try {
            p.dispose();
          } catch {
          }
          p = null;
        }
      };
    }
  }, f = r.includes("ui:settings") ? {
    renderSettings(m, g) {
      return zo(
        m,
        g,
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
const hy = '-apple-system, BlinkMacSystemFont, "Segoe UI Variable Text", "Segoe UI", system-ui, "Ubuntu Sans", Ubuntu, "Adwaita Sans", Cantarell, "Noto Sans", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", "Noto Sans CJK SC", "Source Han Sans SC", sans-serif', gy = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace', M0 = Object.freeze({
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
  "--font-ui": hy,
  "--font-mono": gy,
  "--text-xs": "11px",
  "--text-sm": "12.5px",
  "--text-md": "14px",
  "--space-1": "4px",
  "--space-2": "8px",
  "--space-3": "12px",
  "--space-4": "16px",
  "--space-5": "20px",
  "--space-6": "24px"
}), O0 = Object.freeze({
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
  "--font-ui": hy,
  "--font-mono": gy,
  "--text-xs": "11px",
  "--text-sm": "12.5px",
  "--text-md": "14px",
  "--space-1": "4px",
  "--space-2": "8px",
  "--space-3": "12px",
  "--space-4": "16px",
  "--space-5": "20px",
  "--space-6": "24px"
}), L0 = {
  "--color-bg-secondary": ["--panel", "--panel2", "--surface-sunken"],
  "--color-surface": ["--panel", "--surface"],
  "--color-surface-elevated": ["--panel2", "--surface-raised", "--panel"],
  "--color-text-muted": ["--color-text-faint", "--color-text-secondary"],
  "--color-border": ["--color-line", "--line"],
  "--color-accent": ["--blue", "--accent"],
  "--font-mono": ["--mono"]
};
function yy() {
  const a = typeof document > "u" ? null : document.documentElement, i = a?.dataset?.colorScheme ?? a?.dataset?.theme, r = globalThis.matchMedia?.("(prefers-color-scheme: dark)"), o = i === "light" || i !== "dark" && r?.matches === !1 ? "light" : "dark", d = a && typeof getComputedStyle == "function" ? getComputedStyle(a) : null, f = o === "light" ? M0 : O0, m = { ...f }, g = (p) => d?.getPropertyValue(p)?.trim() ?? "";
  for (const p of Object.keys(f)) {
    const h = g(String(p));
    if (h) {
      m[p] = h;
      continue;
    }
    const k = L0[p];
    if (k)
      for (const S of k) {
        const x = g(S);
        if (x) {
          m[p] = x;
          break;
        }
      }
  }
  return { scheme: o, tokens: m };
}
const Md = {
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
function z0(a) {
  return Object.keys(Md).filter((i) => a.includes(Md[i]));
}
function U0(a, i, r, o) {
  return function(f, m, g) {
    const p = f;
    if (!i.includes(Md[p]))
      throw new he(403, "PLUGIN_CAPABILITY_DENIED", `插件没有装饰 ${p} 的能力`);
    const h = (k) => o(k, `装饰 ${p} 失败`);
    return a.register(
      p,
      (k, S) => {
        try {
          return m(k, S);
        } catch (x) {
          throw h(x), x;
        }
      },
      r,
      h,
      g?.includeEnhanced === !0
    );
  };
}
function B0(a) {
  const i = a ?? (typeof document < "u" ? document : null);
  if (!i || !i.body) return null;
  const r = i.querySelector?.("#ekdp-floating-layer"), o = r ?? i.createElement("div");
  return r || (o.id = "ekdp-floating-layer", o.className = "ekdp-floating-layer", o.setAttribute?.("data-ekdp-floating-layer", "true"), o.setAttribute?.("data-ekdp-managed", "true")), o.style.position = "fixed", o.style.inset = "0", o.style.pointerEvents = "none", o.style.zIndex = "9000", r || i.body.append(o), o;
}
function I0(a) {
  const i = a.theme ?? yy, r = () => a.document ?? (typeof document < "u" ? document : null), o = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set();
  let m = 9500, g = 0;
  const p = /* @__PURE__ */ new Set();
  let h, k = "";
  function S(b, T) {
    h || (k = JSON.stringify(i()), h = Po(r(), () => {
      const N = i(), C = JSON.stringify(N);
      if (C !== k) {
        k = C;
        for (const L of [...p])
          if (p.has(L))
            try {
              L({ scheme: N.scheme, tokens: { ...N.tokens } });
            } catch {
            }
      }
    }));
    const _ = (N) => T(N);
    p.add(_);
    const q = { dispose() {
      !p.delete(_) || p.size || (h?.dispose(), h = void 0);
    } };
    return b.add(q), q;
  }
  function x(b) {
    !b || o.has(b) || o.set(b, uy(b, { cssText: a.kitStylesText, theme: i }));
  }
  function w(b) {
    const T = b;
    !T || (T.children?.length ?? T.childNodes?.length ?? 0) !== 0 || (d.delete(T) && T.remove?.(), g === 0 && (m = 9500));
  }
  function E() {
    const b = a.slots?.floating;
    let T;
    return typeof b == "function" ? T = b() ?? null : b && typeof b == "object" ? T = b : b === void 0 ? T = B0(r()) : T = null, T ? (x(T.ownerDocument ?? r()), T.getAttribute?.("data-ekdp-managed") === "true" && T.getAttribute?.("data-ekdp-floating-layer") === "true" && d.add(T), T) : null;
  }
  function B(b, T) {
    if (!T) return !1;
    const _ = T.ownerDocument ?? r();
    if (_ && (T === _.body || T === _.documentElement)) return !1;
    if (b.has(T)) return !0;
    for (const q of b) {
      if (typeof q.contains == "function" && q.contains(T)) return !0;
      let N = T.parentElement;
      for (; N; ) {
        if (N === q) return !0;
        N = N.parentElement;
      }
    }
    return !1;
  }
  function Y(b, T, _, q, N) {
    if (N.target) {
      if (!B(_, N.target))
        throw new he(
          403,
          "PLUGIN_CAPABILITY_DENIED",
          "插件只能将弹窗或抽屉挂载到自身受管容器内，禁止直接写入宿主或 document.body"
        );
      return x(N.target.ownerDocument ?? r()), N.target.append(q), {
        container: N.target,
        dispose() {
          q.remove?.();
        }
      };
    }
    if (!T.includes("ui:floating"))
      throw new he(
        403,
        "PLUGIN_CAPABILITY_DENIED",
        `插件没有 ui:floating 能力，无法在宿主浮层创建 ${N.kind}`
      );
    const C = E();
    if (!C || !C.ownerDocument)
      throw new he(409, "PLUGIN_FLOATING_UNAVAILABLE", "当前宿主没有可用的浮层容器");
    const L = C.ownerDocument.createElement("div");
    L.className = "ekdp-slot ekdp-slot-floating ekdp-kit-overlay-host", L.dataset.ekdpPlugin = b, L.dataset.ekdpOverlayKind = N.kind, L.style.pointerEvents = "auto", L.style.position = "fixed", L.style.inset = "0";
    const $ = m;
    m += 1, g += 1, L.style.zIndex = String($), q.style.zIndex = String($), L.append(q), C.append(L);
    let W = !1;
    return {
      container: L,
      dispose() {
        W || (W = !0, g = Math.max(0, g - 1), q.remove?.(), L.remove?.(), w(C));
      }
    };
  }
  function v(b) {
    if (f.size !== 0)
      for (const T of [...f])
        (!b || T.slot === b) && T.sync();
  }
  return {
    theme: i,
    subscribeTheme: S,
    resolveDoc: r,
    mountPluginOverlay: Y,
    mountHost: {
      options: a,
      dynamicSlotMounts: f,
      resolveDoc: r,
      ensureDocumentKitStyles: x,
      acquireFloatingLayer: E,
      cleanupFloatingLayerIfEmpty: w
    },
    syncSlots: v,
    disposeSlots() {
      for (const b of [...f]) b.dispose();
      f.clear();
    },
    disposeLayersAndStyles() {
      for (const b of [...d]) w(b);
      d.clear();
      for (const b of o.values()) b.dispose();
      o.clear();
    }
  };
}
function q0(a) {
  return !!(a && (typeof a == "object" || typeof a == "function") && typeof a.then == "function");
}
function H0(a) {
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
function G0(a) {
  const { instance: i, activationTimeoutMs: r, currentActivation: o, isLive: d, flushPendingReady: f, reportFailure: m } = a, { id: g, pendingInitialMounts: p } = i;
  function h(S) {
    const x = Symbol(S), w = o();
    let E = w !== null;
    const B = () => E || p.has(x);
    return {
      isPending: B,
      begin() {
        E && o() === w && p.add(x);
      },
      stop() {
        E = !1;
      },
      settle() {
        E = !1, p.delete(x) && f();
      },
      fail() {
        const Y = B();
        return E = !1, p.delete(x), Y && (i.readyPending = !1, kl(i)), Y;
      }
    };
  }
  function k(S, x, w, E, B, Y) {
    const v = o(), b = `挂载 ${S} 失败`;
    let T = !1, _ = null, q;
    const N = () => {
      if (!_) return;
      const O = _;
      _ = null, O();
    }, C = () => {
      T || (T = !0, N(), q?.settle());
    };
    E.add(C);
    const L = () => !T && !i.disposed;
    function $(O) {
      L() ? (E.add(O), Y?.settle()) : fr(O), q?.settle();
    }
    function W(O) {
      if (!L()) {
        O.then(
          (z) => fr(z),
          () => {
          }
        );
        return;
      }
      const P = !v && Y?.isPending();
      let R = !1, D = !1, G = null;
      P && O.then(
        (z) => {
          D || !L() ? R || (R = !0, fr(z)) : G = { value: z };
        },
        () => {
        }
      );
      const H = P ? $d(
        r,
        O,
        `插件 ${g} 首次挂载 ${S} 超过 ${r}ms 未完成`,
        (z) => {
          T ? z() : _ = z;
        }
      ) : O;
      v && (q = H0(v)), H.then(
        (z) => {
          if (_ = null, G = null, R) {
            q?.settle();
            return;
          }
          R = !0, $(z);
        },
        (z) => {
          if (_ = null, z?.code === "PLUGIN_ACTIVATION_TIMEOUT" && (D = !0, G && !R && (R = !0, fr(G.value), G = null)), !L()) {
            q?.settle();
            return;
          }
          const ie = ts(z, "PLUGIN_MOUNT_FAILED", b), ce = Y?.fail() ?? !1, A = v && o() === v;
          A && (v.mountFailure ??= ie, q?.fail(ie)), C(), B(), !A && (d() ? m(ie, b, ce) : typeof console < "u" && console.warn(`[plugin:${g}] stale async mount rejection ignored`, S, z));
        }
      ).catch(() => {
      });
    }
    try {
      const O = w(x);
      q0(O) ? W(Promise.resolve(O)) : $(O);
    } catch (O) {
      if (N(), !L()) return;
      const P = ts(O, "PLUGIN_MOUNT_FAILED", b), R = Y?.fail() ?? !1;
      throw C(), B(), v && o() === v ? (v.mountFailure ??= P, v.deferredErrors.push({ rawError: O, error: P, code: "PLUGIN_MOUNT_FAILED", message: b })) : d() && (m(P, b, R), O && typeof O == "object" && Rd(O, R)), O;
    }
  }
  return { runMountRender: k, trackInitialMount: h, isLive: d };
}
const K0 = /* @__PURE__ */ new Set([
  "account",
  "agent-permissions",
  "agent-subagent",
  "lab",
  "plugins",
  "general",
  "cache"
]);
function V0(a, i, r, o, d, f) {
  const { options: m, dynamicSlotMounts: g, resolveDoc: p, ensureDocumentKitStyles: h } = d, { acquireFloatingLayer: k, cleanupFloatingLayerIfEmpty: S } = d, { runMountRender: x, trackInitialMount: w, isLive: E } = f;
  function B(C, L, $) {
    let W, O;
    function P() {
      O?.(), O = void 0;
    }
    return {
      render: (D) => {
        P(), $ && ($.begin(), h(D.ownerDocument ?? p())), r.add(D);
        const G = new ni();
        let H = !1;
        const I = () => {
          H || (H = !0, O === I && (O = void 0), r.delete(D), G.dispose());
        };
        return O = I, x(C, D, L(), G, () => {
          I(), W?.dispose();
        }, $), I;
      },
      releaseCurrent: P,
      attach(D) {
        W = D;
      }
    };
  }
  function Y(C, L, $) {
    const W = B(C, () => L.render);
    let O, P = !1;
    const R = i.once(() => {
      P = !0;
      const G = O;
      O = void 0, W.releaseCurrent(), G?.dispose();
    });
    W.attach({ dispose: R });
    const D = $({ ...L, render: (G) => {
      if (!P) return W.render(G);
    } });
    return P ? D.dispose() : O = D, { current: () => O, dispose: R };
  }
  const v = (C, L) => {
    if (!E()) return { dispose() {
    } };
    if (!o.includes("settings-slot"))
      throw new he(403, "PLUGIN_CAPABILITY_DENIED", "插件没有挂载 settings-slot 的能力");
    if (!K0.has(C))
      throw new he(400, "PLUGIN_SETTINGS_SLOT_INVALID", `不支持的设置分区 ${String(C)}`);
    if (m.settingsSlotHost) {
      const H = `settings-slot:${C}`, I = w(H), z = B(H, () => L, I), ie = m.settingsSlotHost.mount(a, C, z.render), ce = {
        dispose: i.once(() => {
          I.stop(), z.releaseCurrent(), ie.dispose(), I.settle();
        })
      };
      return z.attach(ce), ce;
    }
    const $ = m.slots?.["settings-slot"], W = p();
    let O = null, P = null, R = !1;
    if (typeof $ == "function") {
      if (O = $() ?? null, !O)
        return { dispose: () => {
        } };
    } else if ($ && typeof $ == "object")
      O = $;
    else if ($ === void 0 && W) {
      const H = m.slots?.settings?.() ?? null, I = gk(W, C, H);
      I && (O = I.container, P = I.anchor ?? null, R = I.fallback);
    }
    if (!O)
      return { dispose: () => {
      } };
    const D = O.ownerDocument ?? W;
    if (!D)
      return { dispose: () => {
      } };
    h(D);
    const G = D.createElement("div");
    return G.className = R ? "ekdp-slot ekdp-slot-settings-slot ekdp-slot-settings-fallback" : "ekdp-slot ekdp-slot-settings-slot", G.dataset.ekdpPlugin = a, G.dataset.ekdpSettingsSlot = C, G.dataset.ekdpSlotFallback = String(R), P && typeof P.after == "function" ? P.after(G) : O.append(G), _(`settings-slot:${C}`, G, L);
  };
  function b(C) {
    const L = m.slots?.[C];
    if (typeof L == "function")
      return L() ?? null;
    if (L && typeof L == "object")
      return L;
    if (L !== void 0)
      return null;
    const $ = p();
    return $ ? C === "composer-toolbar" ? mk($) : C === "provider-form" ? hk($) : $.querySelector?.(".user-menu") ?? null : null;
  }
  function T(C, L) {
    const $ = w(`dynamic-slot:${C}`);
    let W = null, O = null, P = null, R = !1;
    const D = () => {
      O && r.delete(O), P?.dispose(), P = null, O?.remove(), O = null, W = null;
    }, G = () => {
      R || (R = !0, $.stop(), g.delete(I), D(), $.settle());
    }, H = () => {
      if (R) return;
      const z = b(C);
      if (!z) {
        D();
        return;
      }
      const ie = O ? typeof O.isConnected == "boolean" ? O.isConnected : !0 : !1;
      if (O && ie && W === z)
        return;
      $.begin(), D(), h(z.ownerDocument ?? p());
      const ce = z.ownerDocument.createElement("div");
      ce.className = `ekdp-slot ekdp-slot-${C}`, ce.dataset.ekdpPlugin = a, z.append(ce), r.add(ce);
      const A = new ni();
      O = ce, W = z, P = A, x(C, ce, L, A, G, $);
    }, I = { slot: C, sync: H, dispose: G };
    return g.add(I), i.add(G), H(), { dispose: G };
  }
  function _(C, L, $, W) {
    r.add(L);
    const O = new ni(), P = () => {
      r.delete(L), O.dispose(), L.remove(), W && S(W);
    };
    return i.add(P), x(C, L, $, O, P), { dispose: P };
  }
  const q = (C, L, $) => {
    if (!E()) return { dispose() {
    } };
    if (C === "settings-slot") return v($?.section ?? "general", L);
    if (!o.includes(C))
      throw new he(403, "PLUGIN_CAPABILITY_DENIED", `插件没有挂载 ${C} 的能力`);
    if (C === "composer-toolbar" || C === "provider-form" || C === "account-menu")
      return T(C, L);
    let W = null;
    if (C === "floating" ? W = k() : W = m.slots[C]?.() ?? null, !W)
      return { dispose: () => {
      } };
    const O = W.ownerDocument.createElement("div");
    return O.className = `ekdp-slot ekdp-slot-${C}`, O.dataset.ekdpPlugin = a, C === "floating" && (O.style.pointerEvents = "auto"), W.append(O), _(C, O, L, C === "floating" ? W : void 0);
  };
  function N(C) {
    return {
      mainArea: C.includes("ui:main-area") && m.mainAreaHost ? {
        mount(L) {
          if (!E()) return { dispose() {
          }, setWidth() {
          }, width: () => 0 };
          const { current: $, dispose: W } = Y("main-area", L, (O) => m.mainAreaHost.mount(a, O));
          return { dispose: W, setWidth: (O) => $()?.setWidth(O), width: () => $()?.width() ?? 0 };
        }
      } : void 0,
      rightPanel: C.includes("ui:right-panel") && m.rightPanelHost ? {
        mount(L) {
          if (!E()) return { dispose() {
          }, open() {
          }, close() {
          }, open_: !1 };
          const { current: $, dispose: W } = Y("right-panel", L, (O) => m.rightPanelHost.mount(a, O));
          return {
            dispose: W,
            open: () => $()?.open(),
            close: () => $()?.close(),
            get open_() {
              return $()?.open_ ?? !1;
            }
          };
        }
      } : void 0
    };
  }
  return { mount: q, mountSettingsSlot: v, panels: N };
}
const Y0 = [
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
], $0 = [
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
function by(a, i, r) {
  const o = {};
  return r.windowHost.openHud && (o.openHud = async function() {
    await i.call("ui.hud"), await r.windowHost.openHud(a);
  }, o.closeHud = async function() {
    await i.call("ui.hud"), await r.windowHost.closeHud?.(a);
  }), r.windowHost.setAlwaysOnTop && (o.setAlwaysOnTop = async function(f) {
    return await i.call("ui.hud"), await r.windowHost.setAlwaysOnTop(!!f);
  }), r.windowHost.getAlwaysOnTop && (o.getAlwaysOnTop = async function() {
    return await i.call("ui.hud"), await r.windowHost.getAlwaysOnTop();
  }), r.windowHost.resizeHud && (o.resizeHud = async function(f, m) {
    return await i.call("ui.hud"), r.windowHost.resizeHud(f, m);
  }), o;
}
function P0(a, i, r, o) {
  return {
    async pickDirectory(d) {
      if (!Y0.some((m) => i.includes(m)))
        throw new he(403, "PLUGIN_CAPABILITY_DENIED", "插件没有打开目录选择器的能力");
      if (!o.pickDirectory)
        throw new he(409, "PLUGIN_DIRECTORY_PICKER_UNAVAILABLE", "当前宿主没有目录选择器");
      const f = await o.pickDirectory(d);
      return typeof f == "string" && f.trim() ? f.trim() : null;
    },
    openSettings: async (d) => {
      if (!$0.some((f) => i.includes(f)))
        throw new he(403, "PLUGIN_CAPABILITY_DENIED", "插件没有打开设置的能力");
      if (!o.openSettings)
        throw new he(409, "PLUGIN_SETTINGS_UNAVAILABLE", "当前宿主无法直接打开设置页");
      await o.openSettings(typeof d == "string" ? d : "");
    },
    ...i.includes("ui:hud") && o.windowHost ? by(a, r, o) : {}
  };
}
function X0(a, i, r, o, d) {
  return {
    window: (i.includes("ui:right-panel") || i.includes("ui:hud")) && o.windowHost ? {
      async popout() {
        await r.call("ui.popout"), await o.windowHost.popout(a);
      },
      close: () => o.windowHost.close(),
      ...i.includes("ui:hud") ? by(a, r, o) : {}
    } : void 0,
    layout: i.includes("ui:layout") && o.layoutHost ? {
      acquireSidebarCollapse() {
        const f = o.layoutHost.acquireSidebarCollapse(a);
        return d.add(f), f;
      }
    } : void 0
  };
}
const Z0 = /* @__PURE__ */ new Set(["runtime.info", "log", "events.poll"]), Q0 = /* @__PURE__ */ new Set([
  "notify.channel.status",
  "notify.channel.save",
  "notify.channel.delete",
  "notify.channel.send"
]);
function Vt(a, i, r) {
  if (!a.includes(i))
    throw new he(403, "PLUGIN_CAPABILITY_DENIED", `插件没有 ${i} 能力，已拒绝 ${r}`);
}
function vy(a, i) {
  if (Z0.has(a)) return !0;
  if (a.startsWith("net."))
    return a === "net.download" ? i.some((o) => o.startsWith("net:")) && i.includes("storage:blob") : a === "net.fetch" ? i.some((o) => o.startsWith("net:")) : !1;
  if (a.startsWith("storage.blob.")) return i.includes("storage:blob");
  if (a.startsWith("storage.")) return i.includes("storage");
  if (a.startsWith("credentials.")) return i.some((o) => o.startsWith("credentials:"));
  if (Q0.has(a))
    return i.includes("credentials:notifier-channels");
  const r = F0[a];
  return r !== void 0 && i.includes(r);
}
const F0 = {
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
  "providers.catalogStatus": "models:read",
  "providers.catalogRefresh": "models:read",
  "providers.resolveModelPreview": "models:read",
  "providers.discoverModels": "models:read",
  "providers.updateModel": "models:write",
  "providers.updateModels": "models:write",
  // Stage 4 core actions (aligned with internal/plugins/capability.go).
  "ui.hud": "ui:hud",
  "workspace.worktrees": "workspace:read",
  "workspace.conflicts": "workspace:read",
  "extbridge.status": "extbridge:manage",
  "extbridge.save": "extbridge:manage",
  "extbridge.takeover": "extbridge:manage",
  "extbridge.cert.install": "extbridge:manage",
  "extbridge.cert.uninstall": "extbridge:manage",
  "extbridge.sysproxy.apply": "extbridge:manage",
  "extbridge.sysproxy.restore": "extbridge:manage",
  "extbridge.test": "extbridge:manage"
};
function J0(a) {
  const { token: i, granted: r, request: o, afterAuthorization: d } = a;
  async function f(m, g, p) {
    if (!vy(m, r))
      throw new he(403, "PLUGIN_CAPABILITY_DENIED", `插件没有执行 ${m} 的能力`);
    const h = p?.signal;
    if (h?.aborted)
      throw new he(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
    const k = async (x, w) => (await o(
      `/plugin-runtime/${encodeURIComponent(m)}`,
      { token: i, params: x ?? {} },
      w === h ? p : { signal: w }
    ))?.value, S = d ? await d(m, g, h, k) : await k(g, h);
    if (h?.aborted)
      throw new he(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
    return S;
  }
  return {
    call: f,
    async fetch(m, g, p) {
      if (!r.some((h) => h.startsWith("net:")))
        throw new he(403, "PLUGIN_CAPABILITY_DENIED", "插件没有网络访问能力");
      return f("net.fetch", { url: m, ...g }, p);
    },
    async download(m, g, p) {
      if (!r.some((h) => h.startsWith("net:")) || !r.includes("storage:blob"))
        throw new he(403, "PLUGIN_CAPABILITY_DENIED", "插件需要网络访问与 storage:blob 能力");
      return f("net.download", { url: m, ...g }, p);
    }
  };
}
function W0(a, i, r, o, d, f) {
  const m = i.includes("browser:view"), g = d.instanceId ?? globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  if (m)
    return {
      async open(p, h) {
        Vt(i, "browser:view", "browser.open");
        const k = d.browserHost;
        if (!k) throw new he(409, "PLUGIN_BROWSER_UNAVAILABLE", "当前宿主没有网页视图");
        if (!/^[A-Za-z0-9_-]{1,64}$/.test(p))
          throw new he(400, "PLUGIN_BROWSER_VIEW", "viewId 只允许字母、数字、下划线和连字符");
        const S = await o.call("browser.open", { viewId: p, url: h, instanceId: g });
        let x;
        try {
          x = await k.open(a, S.viewId, S.url);
        } catch (b) {
          throw await o.call("browser.close", { viewId: S.viewId, instanceId: g }).catch(() => {
          }), b;
        }
        let w = !1, E = S.url;
        const B = /* @__PURE__ */ new Set(), Y = k.onNavigate?.(a, S.viewId, (b) => {
          if (!(w || typeof b != "string" || !b)) {
            E = b;
            for (const T of [...B])
              try {
                T(b);
              } catch (_) {
                f(_);
              }
          }
        }), v = () => {
          w || (w = !0, B.clear(), Y?.(), (x ? x() : k.close(a, S.viewId)).catch(() => {
          }));
        };
        return r.add(v), {
          id: S.viewId,
          get url() {
            return E;
          },
          async navigate(b) {
            const T = await o.call("browser.navigate", { viewId: S.viewId, url: b, instanceId: g });
            await k.navigate(a, S.viewId, T.url), E = T.url;
          },
          async back() {
            return await o.call("browser.back", { viewId: S.viewId, instanceId: g }), k.history(a, S.viewId, "back");
          },
          async forward() {
            return await o.call("browser.forward", { viewId: S.viewId, instanceId: g }), k.history(a, S.viewId, "forward");
          },
          async reload() {
            await o.call("browser.reload", { viewId: S.viewId, instanceId: g }), await k.history(a, S.viewId, "reload");
          },
          async openExternal() {
            await o.call("browser.openExternal", { viewId: S.viewId, instanceId: g }), await k.external(a, S.viewId);
          },
          async setBounds(b) {
            const T = b.visible && b.width > 0 && b.height > 0;
            await o.call("browser.bounds", { viewId: S.viewId, ...b, instanceId: g, visible: T }), await k.bounds(a, S.viewId, { ...b, visible: T });
          },
          async show(b) {
            const T = b.width > 0 && b.height > 0;
            await o.call("browser.visible", { viewId: S.viewId, ...b, instanceId: g, visible: T }), await k.bounds(a, S.viewId, { ...b, visible: T });
          },
          async hide() {
            await o.call("browser.visible", { viewId: S.viewId, visible: !1, instanceId: g }), await k.bounds(a, S.viewId, { x: 0, y: 0, width: 0, height: 0, visible: !1 });
          },
          async extract() {
            return await o.call("browser.extract", { viewId: S.viewId, instanceId: g }), k.extract(a, S.viewId);
          },
          /**
           * Runs a site adapter against this view. The plugin supplies the
           * function body and its arguments; the core authorizes the view and
           * the host executes it in the page, returning a bounded JSON value.
           */
          async adapter(b, T) {
            if (Vt(i, "browser:view", "browser.adapter"), typeof b != "string" || !b.trim())
              throw new he(400, "PLUGIN_ADAPTER_REQUIRED", "站点适配器缺少函数体");
            const _ = await o.call("browser.adapter", {
              viewId: S.viewId,
              instanceId: g,
              adapter: { source: b, args: T ?? null }
            });
            return k.adapter(a, S.viewId, _.adapter);
          },
          onNavigate(b) {
            if (w) return { dispose() {
            } };
            B.add(b);
            const T = () => {
              B.delete(b);
            };
            return r.add(T), { dispose: T };
          },
          async close() {
            await o.call("browser.close", { viewId: S.viewId, instanceId: g }), v();
          }
        };
      }
    };
}
function eS(a) {
  let i = "";
  for (let r = 0; r < a.length; r += 32768)
    i += String.fromCharCode(...a.subarray(r, r + 32768));
  return btoa(i);
}
function tS(a) {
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
      if (!o.length) throw new he(400, "PLUGIN_ATTACHMENT_EMPTY", "没有选择附件");
      const d = [];
      for (const f of o) {
        if (!(f instanceof Blob)) throw new he(400, "PLUGIN_ATTACHMENT_INVALID", "只能暂存拖入的文件");
        d.push({ name: f.name, data: await eS(new Uint8Array(await f.arrayBuffer())) });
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
        throw new he(400, "PLUGIN_ATTACHMENT_EMPTY", "没有可暂存的拖入文件");
      return i.stage(r.dataTransfer.files);
    },
    async send(r) {
      return a.call("attachments.send", r);
    }
  };
  return i;
}
function nS(a, i) {
  return {
    fetch: (r, o, d) => a.fetch(r, o, d),
    ...vy("net.download", i) ? {
      download: (r, o, d) => a.download(r, o, d)
    } : {}
  };
}
function Ng(a) {
  return typeof a == "string" ? JSON.parse(a) : a;
}
function aS(a, i) {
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
        return Ng(f.value);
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
    async claimLease(o, d, f, m) {
      return a.call("storage.lease", { op: "claim", key: o, owner: d, ttlMs: f }, m);
    },
    async renewLease(o, d, f, m) {
      return a.call("storage.lease", { op: "renew", key: o, owner: d, ttlMs: f }, m);
    },
    async releaseLease(o, d, f) {
      return a.call("storage.lease", { op: "release", key: o, owner: d }, f);
    },
    async compareAndSet(o, d, f, m) {
      const g = d === void 0 ? { key: o, expectedExists: !1, value: f } : { key: o, expectedExists: !0, expected: d, value: f }, p = await a.call("storage.cas", g, m);
      if (!p.found) return { swapped: !!p.swapped, found: !1 };
      const h = Ng(p.current);
      return { swapped: !!p.swapped, found: !0, current: h };
    },
    ...r ? { blobs: r } : {}
  };
}
function Eg(a, i) {
  const r = { id: a };
  return Array.isArray(i?.agentIds) && i.agentIds.length > 0 && (r.agentIds = i.agentIds), r;
}
function Ag(a) {
  return typeof a?.agentId == "string" && a.agentId.trim() ? a.agentId.trim() : void 0;
}
function gd(a, i, r) {
  return r ? { id: a, taskId: i, agentId: r } : { id: a, taskId: i };
}
function Tg(a, i, r) {
  return `${a}\0${r ?? "main"}\0${i}`;
}
function lS(a, i, r) {
  if (!i.includes("sessions:read") && !i.includes("sessions:abort")) return;
  const o = /* @__PURE__ */ new Map();
  let d = !1;
  function f(m, g, p, h = 1) {
    const k = gd(m, g, p);
    for (let S = 0; S < h; S += 1)
      a.call("tasks.unwatch", k).catch(() => {
      });
  }
  return i.includes("sessions:read") && r.add(() => {
    d = !0;
    for (const m of o.values()) f(m.sessionId, m.taskId, m.agentId, m.count);
    o.clear();
  }), {
    list(m) {
      return Vt(i, "sessions:read", "tasks.list"), a.call("tasks.list", m);
    },
    async watch(m, g, p) {
      Vt(i, "sessions:read", "tasks.watch");
      const h = Ag(p), k = gd(m, g, h);
      typeof p?.sinceOffset == "number" && Number.isFinite(p.sinceOffset) && (k.sinceOffset = p.sinceOffset), typeof p?.tailBytes == "number" && Number.isFinite(p.tailBytes) && (k.tailBytes = p.tailBytes);
      const S = await a.call("tasks.watch", k), x = Tg(m, g, h);
      if (d)
        f(m, g, h);
      else {
        const w = o.get(x);
        w ? w.count += 1 : o.set(x, { sessionId: m, taskId: g, agentId: h, count: 1 });
      }
      return S;
    },
    async unwatch(m, g, p) {
      Vt(i, "sessions:read", "tasks.unwatch");
      const h = Ag(p), k = gd(m, g, h), S = await a.call("tasks.unwatch", k), x = Tg(m, g, h), w = o.get(x);
      return w && (w.count <= 1 ? o.delete(x) : w.count -= 1), S;
    },
    stop(m) {
      return Vt(i, "sessions:abort", "tasks.stop"), a.call("tasks.stop", m);
    }
  };
}
function sS(a, i, r, o) {
  const d = i.includes("sessions:approve") || i.includes("sessions:abort") || i.includes("sessions:history") || i.includes("sessions:read") || i.includes("sessions:send") ? {
    approve(g) {
      return Vt(i, "sessions:approve", "sessions.approve"), a.call("sessions.approve", g);
    },
    abort(g) {
      return Vt(i, "sessions:abort", "sessions.abort"), a.call("sessions.abort", { id: g });
    },
    async open(g, p) {
      if (Vt(i, "sessions:read", "sessions.open"), p?.signal?.aborted)
        throw new he(409, "PLUGIN_ABORTED", "操作已取消");
      const h = await a.call("sessions.open", { id: g }, p);
      if (p?.signal?.aborted)
        throw new he(409, "PLUGIN_ABORTED", "操作已取消");
      if (!o.openSession) throw new he(409, "PLUGIN_SESSION_UNAVAILABLE", "当前宿主不能打开官方会话");
      await o.openSession(h.id, p);
    },
    activeId() {
      return Vt(i, "sessions:read", "sessions.activeId"), o.activeSession?.() || "";
    },
    async history(g) {
      Vt(i, "sessions:history", "sessions.history");
      const p = await a.call("sessions.history", {
        id: g.id,
        beforeOrdinal: g.beforeOrdinal ?? 0,
        pageSize: g.pageSize ?? 50,
        agentId: g.agentId ?? "main"
      });
      return { ...p, messages: p?.messages ?? [], approvals: p?.approvals ?? [] };
    },
    /**
     * Holds one reference to the session's event stream. The core subscribes
     * to the official stream for the first holder only, so two panes on one
     * session cost one subscription and closing one does not silence the
     * other. Every watch needs exactly one unwatch.
     */
    watch(g, p) {
      return Vt(i, "sessions:read", "sessions.watch"), a.call("sessions.watch", Eg(g, p));
    },
    unwatch(g, p) {
      return Vt(i, "sessions:read", "sessions.unwatch"), a.call("sessions.unwatch", Eg(g, p));
    },
    prompts(g) {
      return Vt(i, "sessions:read", "sessions.prompts"), a.call("sessions.prompts", g);
    },
    wait(g) {
      return Vt(i, "sessions:read", "sessions.wait"), a.call("sessions.wait", g);
    },
    continue(g) {
      return Vt(i, "sessions:send", "sessions.continue"), a.call("sessions.continue", g);
    }
  } : void 0, f = i.includes("sessions:read") ? {
    list(g) {
      return Vt(i, "sessions:read", "tools.list"), a.call("tools.list", g ?? {});
    }
  } : void 0, m = i.includes("sessions:read") || i.includes("mcp:probe") ? {
    servers(g) {
      return Vt(i, "sessions:read", "mcp.servers"), a.call("mcp.servers", g ?? {});
    },
    test(g) {
      return Vt(i, "mcp:probe", "mcp.test"), a.call("mcp.test", g);
    }
  } : void 0;
  return { sessions: d, tools: f, mcp: m, tasks: lS(a, i, r) };
}
function iS(a, i) {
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
function rS(a, i, r) {
  const o = i.includes("planner:run") ? iS(a, r.activeSession) : void 0, d = i.includes("handoff") ? {
    async preview(f) {
      return a.call("handoff.preview", f);
    },
    async commit(f) {
      return a.call("handoff.commit", f);
    }
  } : void 0;
  return { planner: o, handoff: d };
}
function oS(a, i, r) {
  if (typeof a != "object" || a === null || Array.isArray(a)) return a;
  const o = { ...a };
  return i != null && !("_seq" in o) && (o._seq = i, o.seq == null && (o.seq = i)), r && !("_bootId" in o) && (o._bootId = r), o;
}
function cS(a, i) {
  return i === "cache" || i === "automation" || i === "activity" ? a.includes("metrics:read") : i === "keepalive" ? a.includes("automation:manage") : i === "schedule" ? a.includes("schedule:manage") : i === "recovery" ? a.includes("recovery:manage") || a.includes("metrics:read") : i === "accounts" ? a.includes("accounts:read") : i === "extbridge" ? a.includes("extbridge:manage") : i.startsWith("session:") ? a.includes("sessions:read") : i.startsWith("planner:") ? a.includes("planner:run") : !1;
}
function uS(a, i, r) {
  const o = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Set();
  let f = !1, m = !1, g, p = !1;
  function h() {
    p || f || (p = !0, queueMicrotask(() => {
      p = !1, b();
    }));
  }
  function k(N) {
    return !f && o.get(N.id) === N && N.subscriptions.size > 0;
  }
  function S(N) {
    return [...new Set([...N.subscriptions].map((C) => C.scope))];
  }
  function x(N) {
    if (d.delete(N))
      for (const C of N.members) C.job === N && (C.job = void 0);
  }
  function w(N) {
    N && (x(N), N.controller.abort());
  }
  function E(N, C) {
    k(N) && (N.failures++, N.retryAt = Date.now() + (N.failures > 3 ? 15e3 : 1e3), N.failures === 1 && a(N.id, C, "PLUGIN_EVENT_POLL_FAILED", "事件轮询失败", N.origin));
  }
  function B(N, C, L, $, W) {
    for (const O of [...N.subscriptions]) {
      if (O.scope !== C || !k(N) || !N.subscriptions.has(O)) continue;
      const P = (R) => {
        !k(N) || !N.subscriptions.has(O) || (O.dispose(), a(N.id, R, "PLUGIN_EVENT_FAILED", `处理 ${C} 事件失败`, N.origin));
      };
      try {
        const R = O.listener(oS(structuredClone(L), $, W));
        R && typeof R.then == "function" && Promise.resolve(R).catch(P);
      } catch (R) {
        P(R);
      }
    }
  }
  function Y(N, C, L) {
    for (const $ of C)
      $.startsWith("planner:") && N.bridge.call("planner.get", { id: $.slice(8) }).then((W) => {
        k(N) && B(N, $, W, void 0, L);
      }).catch((W) => {
        k(N) && a(N.id, W, "PLUGIN_EVENT_RESET_FAILED", `恢复 ${$} 状态失败`, N.origin);
      });
  }
  async function v(N, C) {
    const { leader: L, members: $, controller: W } = N, O = $.slice(1), P = $.map((z) => S(z)), R = C.length > 32;
    if (R) {
      const z = (L.scopeOffset ?? 0) % C.length;
      L.scopeOffset = z + 32 >= C.length ? 0 : z + 32, C = C.slice(z, z + 32), P[0] = C;
    }
    const D = Math.min(...$.flatMap((z, ie) => P[ie].map((ce) => z.cursor.get(ce) ?? 0))), G = Date.now(), H = R ? 1e3 : 1e4, I = setTimeout(() => {
      d.has(N) && (E(L, new he(503, "PLUGIN_EVENTS_UNAVAILABLE", "事件通道暂不可用")), w(N), h());
    }, H + 1e3);
    W.signal.addEventListener("abort", () => clearTimeout(I), { once: !0 }), I?.unref?.();
    try {
      const z = await L.bridge.call("events.poll", {
        after: D,
        scopes: C,
        waitMs: H,
        ...O.length ? { peerTokens: O.map((J) => J.token) } : {}
      }, { signal: W.signal });
      if (!d.has(N)) return;
      O.length && (!Array.isArray(z.peerScopes) || z.peerScopes.length !== O.length) && (m = !0), (z.reset || z.bootId && $.some((J) => J.bootId && J.bootId !== z.bootId)) && r();
      for (const J of new Set(z.events.map((te) => te.scope))) i(J);
      const ie = O.length > 0 && z.events.length > 0 && z.events.every((J) => J.scope === "activity"), ce = Date.now(), A = ie ? 250 : ce - G < 50 ? z.events.length ? 20 : 50 : 0, Z = ce + A;
      for (const [J, te] of $.entries()) {
        if (!k(te)) continue;
        const F = J ? z.peerScopes?.[J - 1] : C;
        if (J && m) continue;
        if (!Array.isArray(F) || J && !P[J].every((le) => F.includes(le))) {
          E(te, new he(403, "PLUGIN_CAPABILITY_DENIED", "插件没有事件订阅权限"));
          continue;
        }
        const fe = P[J].filter((le) => F.includes(le)), ge = te.bootId;
        if (z.bootId && (te.bootId = z.bootId), te.failures = 0, te.retryAt = Z, z.bootId && ge && ge !== z.bootId) {
          te.cursor.clear(), te.retryAt = 0, Y(te, fe, z.bootId);
          continue;
        }
        for (const le of z.events)
          fe.includes(le.scope) && (D < (te.cursor.get(le.scope) ?? 0) && le.sequence <= te.cursor.get(le.scope) || B(te, le.scope, le.value, le.sequence, z.bootId));
        if (Number.isFinite(z.next)) for (const le of fe) te.cursor.set(le, z.next);
        z.reset && Y(te, fe);
      }
    } catch (z) {
      d.has(N) && E(L, z);
    } finally {
      I !== void 0 && clearTimeout(I), x(N), h();
    }
  }
  function b() {
    if (g !== void 0 && clearTimeout(g), g = void 0, f) return;
    const N = Date.now(), C = [...o.values()].filter((R) => k(R) && !R.job), L = C.filter((R) => R.retryAt <= N).map((R) => ({ group: R, wanted: S(R) })), $ = (R, D) => !D.some((G) => G.startsWith("planner:")) && D.every(R.allowsScope), W = (R) => L.filter((D) => $(R, D.wanted)).length, O = L.map((R) => ({ ...R, coverage: W(R.group) }));
    O.sort((R, D) => D.coverage - R.coverage || D.wanted.length - R.wanted.length);
    for (const { group: R, wanted: D } of O) {
      if (R.job) continue;
      const G = new Set(D), H = [R];
      if (!m && D.length <= 32 && $(R, D)) {
        for (const z of L)
          if (!(z.group.job || z.group === R || !$(R, z.wanted)) && !(G.size + z.wanted.filter((ie) => !G.has(ie)).length > 32)) {
            H.push(z.group);
            for (const ie of z.wanted) G.add(ie);
            if (H.length === 33) break;
          }
      }
      const I = { leader: R, members: H, controller: new AbortController() };
      for (const z of H) z.job = I;
      d.add(I), v(I, [...G]);
    }
    const P = Math.min(...C.filter((R) => !R.job).map((R) => R.retryAt));
    Number.isFinite(P) && (g = setTimeout(b, Math.max(0, P - Date.now())), g.unref?.());
  }
  function T(N) {
    const C = o.get(N);
    C && (o.delete(N), C.job?.leader === C && w(C.job), h());
  }
  function _(N, C, L, $, W, O, P, R) {
    let D = o.get(N);
    (!D || D.origin !== P) && (T(N), D = { id: N, token: C, bridge: L, origin: P, allowsScope: R, subscriptions: /* @__PURE__ */ new Set(), cursor: /* @__PURE__ */ new Map(), failures: 0, retryAt: 0 }, o.set(N, D));
    const G = D, H = () => {
      O.remove(H), !(!G.subscriptions.delete(I) || o.get(N) !== G) && (G.subscriptions.size === 0 ? T(N) : S(G).includes($) || (G.cursor.delete($), G.job?.leader === G && w(G.job), h()));
    }, I = { scope: $, listener: W, dispose: H }, z = !S(G).includes($);
    if (G.subscriptions.add(I), z && G.job && w(G.job), G.failures || (G.retryAt = 0), !m && !G.job) {
      const ie = S(G);
      for (const ce of d) {
        if (ce.members.length >= 33) continue;
        const A = S(ce.leader);
        if (!A.some((Z) => Z.startsWith("planner:")) && !ie.some((Z) => Z.startsWith("planner:")) && (ie.every(ce.leader.allowsScope) || A.every(G.allowsScope))) {
          w(ce);
          break;
        }
      }
    }
    return h(), O.add(H), { dispose: H };
  }
  function q(N, C, L, $, W, O, P) {
    const R = (D) => cS(O, D);
    return {
      on(D, G) {
        if (!P()) return { dispose() {
        } };
        if (!R(D))
          throw new he(403, "PLUGIN_CAPABILITY_DENIED", `插件没有订阅 ${D} 事件的能力`);
        return _(N, C, L, D, G, $, W, R);
      }
    };
  }
  return {
    subscribe: _,
    forPlugin: q,
    release: T,
    stop() {
      f = !0, g !== void 0 && clearTimeout(g);
      for (const N of d) w(N);
      o.clear();
    },
    get loopCount() {
      return d.size + [...o.values()].filter((N) => !N.job && k(N)).length;
    }
  };
}
const dS = /* @__PURE__ */ new Set([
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
]), yd = {
  activity: ["sessions", "tasks", "workspace"],
  cache: ["cache", "quota"],
  recovery: ["recovery", "automation"],
  automation: ["automation", "keepalive", "recovery"],
  config: ["config", "agents", "models", "tools", "mcp"],
  accounts: ["accounts", "cache", "quota", "keepalive", "recovery"],
  schedule: ["schedule"]
}, fS = {
  sessions: ["sessions.send", "sessions.create", "sessions.continue", "sessions.abort", "sessions.approve", "sessions.compact", "attachments.send", "handoff.commit", "tasks.stop"],
  recovery: ["recovery.check", "recovery.watch", "recovery.unwatch"],
  automation: ["automation.set", "keepalive.session.set"],
  config: ["config.save", "agents.pool.set", "agents.rules.set", "providers.updateModel", "providers.updateModels"],
  accounts: ["accounts.refreshQuotas", "accounts.switch", "accounts.cancelPending", "accounts.saveCurrent", "accounts.beginAdd", "accounts.completeAdd", "accounts.rename", "accounts.delete"],
  schedule: ["schedule.save", "schedule.delete", "schedule.toggle", "schedule.runNow", "schedule.markRead", "schedule.markAllRead", "schedule.archiveRun", "schedule.prefs"]
}, pS = new Map(Object.entries(fS).flatMap(([a, i]) => i.map((r) => [r, a]))), mS = {
  "sessions.compact": ["keepalive", "cache"],
  "accounts.switch": ["cache", "keepalive", "recovery"]
}, bd = 1500, hS = /* @__PURE__ */ new Set([
  "sessions.history",
  "models.list",
  "accounts.list",
  "workspace.worktrees",
  "workspace.conflicts",
  "schedule.status",
  "schedule.list"
]);
function xy() {
  return new he(409, "PLUGIN_SANDBOX_DISPOSED", "沙箱已销毁");
}
function gS(a, i) {
  return i ? new Promise((r, o) => {
    const d = () => o(xy());
    i.addEventListener("abort", d, { once: !0 }), i.aborted && d(), a.then(r, o).finally(() => i.removeEventListener("abort", d));
  }) : a;
}
function yS() {
  const a = /* @__PURE__ */ new Map();
  function i(o) {
    const d = o === "sessions" || o.startsWith("session:") ? yd.activity : o === "keepalive" ? yd.automation : yd[o];
    if (Array.isArray(d))
      for (const [f, m] of a) d.includes(m.family) && a.delete(f);
  }
  return {
    invalidate: i,
    clear: () => a.clear(),
    forPlugin(o) {
      const d = {}, f = /* @__PURE__ */ new Map();
      return async (m, g, p, h) => {
        const k = pS.get(m);
        if (k) {
          const b = mS[m], T = () => {
            if (i(k), b)
              for (const _ of b) i(_);
          };
          T();
          try {
            return await h(g, p);
          } finally {
            T();
          }
        }
        if (!dS.has(m)) return h(g, p);
        if (!o()) throw new he(409, "PLUGIN_DISABLED", "插件未启用");
        let S, x;
        try {
          x = JSON.parse(JSON.stringify(g ?? {})), S = JSON.stringify(x, (b, T) => {
            if (!T || typeof T != "object" || Array.isArray(T)) return T;
            const _ = T;
            return Object.fromEntries(Object.keys(_).sort().map((q) => [q, _[q]]));
          });
        } catch {
          return h(g, p);
        }
        const w = Date.now(), E = `${m}:${S}`;
        let B = a.get(E);
        B && B.expireAt <= w && (a.delete(E), B = void 0);
        const Y = hS.has(m);
        if (Y && B && B.owner !== d && (f.get(m) ?? 0) <= w) {
          const b = await h(g, p);
          if (!o()) throw new he(409, "PLUGIN_DISABLED", "插件未启用");
          return f.set(m, Date.now() + bd), structuredClone(b);
        }
        if (!B) {
          for (const [_, q] of a) q.expireAt <= w && a.delete(_);
          const b = new AbortController(), T = h(x, b.signal).then((_) => (Y && !b.signal.aborted && f.set(m, Date.now() + bd), _));
          B = r(m, E, d, b, T);
        }
        const v = B;
        v.waiters++;
        try {
          const b = await gS(v.pending, p);
          if (p?.aborted) throw xy();
          if (!o()) throw new he(409, "PLUGIN_DISABLED", "插件未启用");
          return structuredClone(b);
        } catch (b) {
          if (v.owner !== d && !p?.aborted && o()) return structuredClone(await h(g, p));
          throw b;
        } finally {
          --v.waiters === 0 && v.expireAt === 1 / 0 && (a.get(E) === v && a.delete(E), v.controller.abort());
        }
      };
    }
  };
  function r(o, d, f, m, g) {
    const p = {
      family: o.slice(0, o.indexOf(".")),
      owner: f,
      controller: m,
      pending: g,
      expireAt: 1 / 0,
      waiters: 0
    };
    return p.pending = g.then((h) => (p.expireAt = Date.now() + bd, h), (h) => {
      throw a.get(d) === p && a.delete(d), h;
    }), a.size >= 128 && a.delete(a.keys().next().value), a.set(d, p), p;
  }
}
const Vo = "data-ekdp-thinking-root", vr = "[data-ekdp-thinking]", Od = "data-ekdp-thinking-source", ky = {
  thinking: {
    selector: ".think",
    state(a) {
      const i = bS(a);
      if (a.matches(vr))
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
function li(a, i) {
  return typeof a.classList?.contains == "function" ? a.classList.contains(i) : typeof a.className == "string" ? a.className.split(/\s+/).includes(i) : !1;
}
function Uo(a, i) {
  return typeof a.hasAttribute == "function" && a.hasAttribute(i) || typeof a.getAttribute == "function" && a.getAttribute(i) != null ? !0 : a[i] === !0;
}
function Qo(a) {
  if (a.parentElement) return a.parentElement;
  const i = a.parentNode;
  return i && i.nodeType === 11 && i.host && typeof i.host == "object" ? i.host : null;
}
function bS(a) {
  if (Uo(a, "hidden") || Uo(a, "inert")) return !1;
  let i = Qo(a);
  for (; i; ) {
    if (Uo(i, "hidden") || Uo(i, "inert") || typeof i.tagName == "string" && i.tagName.toUpperCase() === "DETAILS" && !(typeof i.hasAttribute == "function" ? i.hasAttribute("open") : typeof i.getAttribute == "function" && i.getAttribute("open") != null) || (li(i, "ar-body") || li(i, "tf-body")) && !li(i, "open"))
      return !1;
    i = Qo(i);
  }
  return !0;
}
function vS(a) {
  if (typeof a.hasAttribute == "function") {
    if (a.hasAttribute("data-ekdp-owned")) return !0;
  } else if (typeof a.getAttribute == "function" && a.getAttribute("data-ekdp-owned") != null)
    return !0;
  return li(a, "ekdp-kct-translated") || li(a, "ekdp-kct-bar") || li(a, "think-time");
}
function _g(a) {
  const i = a.querySelector(`[${Od}]`)?.getAttribute(Od);
  if (i != null) return i;
  const r = [], o = (d) => {
    if (!d || typeof d != "object") return;
    const f = d;
    if (d !== a && vS(f)) return;
    const m = f.childNodes;
    if (m && m.length) {
      for (let g = 0; g < m.length; g += 1) o(m[g]);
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
class Sy {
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
    const m = { target: i, decorator: r, onError: d, includeEnhanced: i === "thinking" && f, blocks: /* @__PURE__ */ new Map() };
    this.registrations.add(m), this.ensureObserving(), this.sweep();
    let g = !1;
    const p = () => {
      if (!g) {
        g = !0, this.registrations.delete(m);
        for (const h of [...m.blocks.keys()]) this.releaseBlock(m, h);
        this.registrations.size === 0 ? this.stop() : m.includeEnhanced && this.syncThinkingRoots();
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
        const o = ky[r.target];
        let d = [];
        try {
          if (d = Array.from(i.querySelectorAll(o.selector)), r.includeEnhanced)
            for (const m of this.thinkingRoots) d.push(...m.querySelectorAll(vr));
        } catch (m) {
          r.onError?.(m);
          continue;
        }
        const f = new Set(d);
        for (const m of [...r.blocks.keys()])
          (!f.has(m) || !m.isConnected) && this.releaseBlock(r, m);
        for (const m of d) {
          const g = r.blocks.get(m);
          if (!g) {
            this.decorate(r, m, o);
            continue;
          }
          const p = o.state(m), h = _g(m);
          if (!g.onUpdate || p.open === g.info.open && p.streaming === g.info.streaming && h === g.text) {
            g.text = h, g.info = {
              ...g.info,
              open: p.open,
              streaming: p.streaming,
              revision: g.revision
            };
            continue;
          }
          const k = {
            ...g.info,
            open: p.open,
            streaming: p.streaming,
            revision: g.revision
          };
          g.info = k, g.text = h;
          try {
            g.onUpdate(k);
          } catch (S) {
            r.onError?.(S);
          }
        }
      }
    }
  }
  decorate(i, r, o) {
    const d = o.state(r), f = {
      key: jS(r),
      role: o.role?.(r),
      slot: i.target,
      open: d.open,
      streaming: d.streaming,
      revision: 0
    };
    let m;
    try {
      m = i.decorator(r, f);
    } catch (h) {
      i.onError?.(h);
      return;
    }
    const g = m && typeof m == "object" && typeof m.update == "function" ? m.update?.bind(m) : void 0, p = xS(m);
    i.blocks.set(r, { info: f, revision: 0, release: p, onUpdate: g, text: _g(r) });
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
      return typeof f != "function" ? null : new f((m) => d(m));
    }))((d) => this.handleMutations(d));
    o && (this.observer = o, this.observe(i.body));
  }
  observe(i) {
    this.observer?.observe(i, {
      childList: !0,
      subtree: !0,
      characterData: !0,
      attributes: !0,
      attributeFilter: ["class", "open", "hidden", "inert", "data-streaming", Vo, "data-ekdp-thinking", Od]
    });
  }
  syncThinkingRoots() {
    const i = this.doc;
    if (!i) return;
    const r = /* @__PURE__ */ new Set();
    if (Array.from(this.registrations).some((o) => o.includeEnhanced))
      for (const o of Array.from(i.querySelectorAll(`[${Vo}]`)))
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
      const f = d.target, m = Qs(f);
      if (!(!m || wy(m)) && !(!m.matches?.(".think") && vd(m, ".think-time") && !kS(d, o))) {
        if (o && (d.attributeName === Vo || d.attributeName === "data-ekdp-thinking") && (r = !0), d.type === "childList") {
          if (SS(d)) continue;
          if (!r) {
            const p = d.addedNodes;
            for (let h = 0; p && h < p.length; h += 1) {
              const k = p[h], S = Qs(k);
              if (S) {
                if (o && Ld(S)) {
                  r = !0;
                  break;
                }
                for (const x of this.registrations) {
                  const w = Cg(x);
                  if (vd(S, w) || S.querySelector?.(w)) {
                    r = !0;
                    break;
                  }
                }
                if (r) break;
              }
            }
          }
          const g = d.removedNodes;
          if (g)
            for (let p = 0; p < g.length; p += 1) {
              const h = g[p];
              h && (this.releaseInside(h) || o && Ld(Qs(h))) && (r = !0);
            }
        }
        for (const g of this.registrations) {
          const p = vd(m, Cg(g));
          if (p) {
            const h = g.blocks.get(p);
            h && (h.revision += 1, h.info = { ...h.info, revision: h.revision }), r = !0;
          }
          if (d.type === "attributes")
            for (const [h, k] of g.blocks)
              h === p || h === m || wS(m, h) && (k.revision += 1, k.info = { ...k.info, revision: k.revision }, r = !0);
        }
      }
    }
    r && this.requestSweep();
  }
  /** Releases every decorated block inside a removed subtree. */
  releaseInside(i) {
    let r = !1;
    const o = Qs(i);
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
function xS(a) {
  return typeof a == "function" ? a : a && typeof a.dispose == "function" ? () => a.dispose() : () => {
  };
}
function Cg(a) {
  const i = ky[a.target].selector;
  return a.includeEnhanced ? `${i}, ${vr}` : i;
}
function Ld(a) {
  const i = `[${Vo}]`;
  return !!(a?.matches(i) || a?.querySelector(i));
}
function kS(a, i) {
  if (a.type !== "childList") return !1;
  for (const r of [a.addedNodes, a.removedNodes])
    if (r)
      for (let o = 0; o < r.length; o += 1) {
        const d = Qs(r[o]);
        if (d && (d.matches?.(".think") || d.querySelector?.(".think") || i && (d.matches?.(vr) || d.querySelector?.(vr) || Ld(d))))
          return !0;
      }
  return !1;
}
function Qs(a) {
  return a ? a.nodeType === 1 ? a : a.nodeType === 11 ? a.host ?? null : a.parentElement ?? null : null;
}
function wy(a) {
  let i = a;
  for (; i; ) {
    if (i.hasAttribute?.("data-ekdp-owned")) return !0;
    i = i.parentElement;
  }
  return !1;
}
function SS(a) {
  let i = 0;
  for (const r of [a.addedNodes, a.removedNodes])
    if (r)
      for (let o = 0; o < r.length; o += 1) {
        const d = Qs(r[o]);
        if (d && (i += 1, !wy(d)))
          return !1;
      }
  return i > 0;
}
function wS(a, i) {
  if (a.contains?.(i)) return !0;
  let r = Qo(i);
  for (; r; ) {
    if (r === a) return !0;
    r = Qo(r);
  }
  return !1;
}
function vd(a, i) {
  return a.closest?.(i) ?? (a.matches?.(i) ? a : null);
}
function jS(a) {
  const i = a.getAttribute("data-message-key") ?? a.getAttribute("data-block-key");
  if (i) return i;
  const r = a.id;
  if (r) return r;
  const o = Array.from(a.parentElement?.children ?? []).indexOf(a);
  return `${a.className || a.tagName}:${o}`;
}
const NS = /* @__PURE__ */ new Set(["attachments.release", "commands.unregister", "recovery.unwatch", "sessions.unwatch"]);
function ES(a, i) {
  const { host: r, uiHost: o, navigation: d, commands: f, reports: m, currentActivation: g, isInstanceLive: p } = i, { theme: h, resolveDoc: k, subscribeTheme: S, mountPluginOverlay: x } = o, { reportFailure: w, reportEventFailure: E, flushPendingReady: B, activationTimeoutMs: Y } = m, v = new Sy(), b = yS(), T = k()?.defaultView, _ = ["ekd:official-config-changed", "ekd:config-saved"], q = () => b.invalidate("config");
  for (const L of _) T?.addEventListener?.(L, q, !0);
  const N = uS(E, b.invalidate, b.clear);
  function C(L, $, W) {
    const { id: O, version: P, apiVersion: R, granted: D, token: G } = L, { scope: H } = $, I = () => p($), z = { kind: "activation", instance: $ }, ie = b.forPlugin(I), ce = new AbortController(), A = () => new he(409, "PLUGIN_DISABLED", "插件已停用");
    H.add(() => ce.abort(A()));
    const Z = J0({
      token: G,
      granted: D,
      request: a.request,
      async afterAuthorization(je, Ce, ht, ct) {
        if (je === "tasks.unwatch" || NS.has(je) && !ce.signal.aborted)
          return ie(je, Ce, ht, ct);
        if (!I()) throw A();
        if (je === "tasks.watch") return ie(je, Ce, ht, ct);
        const tn = ht ? AbortSignal.any([ht, ce.signal]) : ce.signal;
        try {
          const ln = await ie(je, Ce, tn, ct);
          if (!I()) throw A();
          return ln;
        } catch (ln) {
          throw I() ? ln : A();
        }
      }
    }), J = {
      id: O,
      version: P,
      dataVersion: R ?? 2,
      surface: a.surface ?? "host",
      platformLimitations: a.platformLimitations?.filter((je) => D.includes(je.capability)).map((je) => ({ ...je }))
    }, te = z0(D), F = sS(Z, D, H, a), fe = W0(O, D, H, Z, a, (je) => {
      w(O, je, "PLUGIN_BROWSER_NAVIGATE", "浏览器导航监听错误", {
        origin: z
      });
    }), ge = rS(Z, D, a), le = D.includes("commands") ? f.forPlugin(O, G, $, Z) : void 0, Se = D.includes("attachments") ? tS(Z) : void 0, Ge = D.includes("models:read") ? {
      async list() {
        return (await Z.call("models.list"))?.items ?? [];
      }
    } : void 0, ze = dy({
      document: k() ?? void 0,
      theme: h,
      onDispose: (je) => H.add(je),
      mountOverlay: (je, Ce) => x(O, D, W, je, Ce),
      onCallbackError: (je, Ce) => {
        w(O, je, "PLUGIN_UI_CALLBACK_FAILED", `UI 组件 ${Ce.component}.${Ce.callback} 回调异常`, {
          origin: z
        });
      }
    }), Te = G0({
      instance: $,
      activationTimeoutMs: Y,
      currentActivation: () => g($),
      isLive: I,
      flushPendingReady: () => B($),
      reportFailure: (je, Ce, ht) => {
        w(O, je, "PLUGIN_MOUNT_FAILED", Ce, { fatal: ht, origin: z });
      }
    }), it = V0(O, H, W, te, o.mountHost, Te), Le = nS(Z, D), mt = aS(Z, D), ve = o0(a.readAsset, O, ce.signal, I), Ue = {
      plugin: J,
      host: r,
      redact: Yd(),
      core: {
        async request(je, Ce, ht) {
          const ct = await Z.call(je, Ce, ht);
          if (je === "events.poll") {
            const tn = ct;
            tn?.reset && b.clear();
            for (const ln of tn?.events ?? []) b.invalidate(ln.scope);
          }
          return ct;
        }
      },
      // The host's own idea of the focused session. It is an id, not a stream and
      // not a transcript: a sidebar panel needs to know which session's counters
      // to read, and reading those still goes through metrics:read.
      activeSessionId: () => a.activeSession?.() || "",
      events: N.forPlugin(O, G, Z, H, z, D, I),
      ui: {
        mount: it.mount,
        mountSettingsSlot: it.mountSettingsSlot,
        decorate: U0(v, D, H, (je, Ce) => {
          w(O, je, "PLUGIN_DECORATE_FAILED", Ce, { origin: z });
        }),
        theme: h,
        onThemeChange: (je) => S(H, je),
        kit: ze,
        ...P0(O, D, Z, a)
      },
      net: Le,
      ...F,
      browser: fe,
      ...ge,
      commands: le,
      attachments: Se,
      models: Ge,
      ...d.forPlugin(O, D, H, Te.isLive),
      ...it.panels(D),
      ...X0(O, D, Z, a, H),
      workspace: D.includes("workspace:read") ? {
        worktrees: (je) => Z.call("workspace.worktrees", je),
        conflicts: (je) => Z.call("workspace.conflicts", je)
      } : void 0,
      storage: mt,
      ...ve ? { assets: ve } : {},
      log(je, Ce) {
        je === "error" ? console.error(`[plugin:${O}]`, Ce) : je === "warn" ? console.warn(`[plugin:${O}]`, Ce) : console.info(`[plugin:${O}]`, Ce), Z.call("log", { level: je, message: Ce }).catch(() => {
        });
      },
      onDispose(je) {
        H.add(je);
      }
    };
    return ai.set(Ue, (je) => {
      w(O, je, "PLUGIN_SANDBOX_FAULT", "沙箱插件运行异常", {
        origin: z
      });
    }), Ue;
  }
  return {
    createContext: C,
    releaseEvents: N.release,
    eventLoops: () => N.loopCount,
    decoratorCount: () => v.count,
    dispose() {
      for (const L of _) T?.removeEventListener?.(L, q, !0);
      N.stop(), b.clear(), v.dispose();
    }
  };
}
const AS = [1e3, 2e3, 4e3, 8e3, 15e3];
function TS(a, i) {
  return `${a}|${i === void 0 ? "" : String(i)}`;
}
function xd(a) {
  if (!a || typeof a != "object") return null;
  const i = a;
  return i.value && typeof i.value == "object" ? i.value : i;
}
function _S(a) {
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
function CS(a, i) {
  const { faultBreaker: r, currentGeneration: o, isInstanceLive: d, isOriginCurrent: f, deactivate: m } = i, g = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new WeakSet(), h = /* @__PURE__ */ new WeakSet(), k = a.readyRetryDelaysMs ?? AS, S = typeof a.activationTimeoutMs == "number" && Number.isFinite(a.activationTimeoutMs) && a.activationTimeoutMs > 0 ? a.activationTimeoutMs : 15e3;
  function x(b, T, _) {
    const q = TS(T, _), N = g.get(b);
    N !== void 0 && N !== q && r.reset(b), g.set(b, q);
  }
  function w(b, T, _, q) {
    b.readyPending = !1;
    const N = "PLUGIN_READY_FAILED", C = "核心未确认插件激活，请回滚未确认的更新";
    a.onError?.(b.id, ts(q, N, C)), Promise.resolve().then(() => {
      if (_())
        return a.request("/plugin-runtime/report.error", {
          token: b.token,
          params: { revision: T, fatal: !0, pendingUpdateOnly: !0, code: N, message: C }
        });
    }).then((L) => {
      if (!_()) return;
      const $ = xd(L);
      return a.onSyncRequired?.($?.rolledBack === !0 ? "rollback" : "ready-failed", $);
    }, (L) => {
      if (!_()) return;
      const $ = ts(L, N, "无法向核心请求回滚，请重试");
      return a.onError?.(b.id, $), typeof console < "u" && console.warn(`[plugin:${b.id}] ${N}`, $), a.onSyncRequired?.("ready-failed", L);
    }).catch(() => {
    });
  }
  function E(b) {
    if (!b.readyPending || b.readyReported || b.readyController || b.pendingInitialMounts.size > 0 || !d(b))
      return Promise.resolve();
    const T = a.surface === "popout" ? "popout" : "host";
    if (T === "popout")
      return b.readyPending = !1, kl(b), Promise.resolve();
    const _ = typeof b.revision == "number" && Number.isInteger(b.revision) && b.revision > 0 ? b.revision : null;
    if (_ === null || !b.token)
      return b.readyPending = !1, b.readyReported = !0, kl(b), Promise.resolve();
    kl(b);
    const q = new AbortController();
    b.readyController = q;
    const N = _, C = b.generation, L = () => d(b) && b.generation === C && b.revision === N, { signal: $ } = q, W = setTimeout(() => q.abort(), S);
    W.unref?.();
    const O = new Promise((R, D) => {
      $.addEventListener("abort", () => D($.reason), { once: !0 }), a.request("/plugin-runtime/report.ready", {
        token: b.token,
        params: { revision: N, surface: T }
      }, { signal: $ }).then(R, D);
    }).finally(() => {
      clearTimeout(W), b.readyController = void 0;
    }), P = (R) => {
      if (!L() || b.readyReported || !b.readyPending) return;
      const D = b.readyAttempts;
      if (D >= k.length) {
        w(b, N, L, R);
        return;
      }
      b.readyAttempts = D + 1;
      const G = k[D] ?? 1e3, H = Number.isFinite(G) && G >= 0 ? G : 0;
      kl(b);
      const I = setTimeout(() => {
        b.readyRetryTimer === I && (b.readyRetryTimer = null), L() && E(b);
      }, H);
      I.unref?.(), b.readyRetryTimer = I;
    };
    return O.then((R) => {
      const D = xd(R);
      if (D?.stale === !0 || D?.committed !== !0 && D?.recorded !== !0) {
        P(new Error(D?.stale === !0 ? "插件激活 revision 已失效" : "核心未返回插件激活确认"));
        return;
      }
      L() && (b.readyPending = !1, b.readyReported = !0, kl(b));
    }, P);
  }
  function B(b) {
    return !!(b && typeof b == "object" && h.has(b));
  }
  function Y(b, T, _, q, N) {
    if (_ === "PLUGIN_EVENT_POLL_FAILED") {
      if (!f(b, N)) return;
      const C = ts(T, _, q);
      a.onError ? a.onError(b, C) : console.warn(`[plugin:${b}] ${_}`, q, C);
      return;
    }
    v(b, T, _, q, { origin: N });
  }
  function v(b, T, _, q, N) {
    if (!f(b, N.origin)) {
      typeof console < "u" && console.warn(`[plugin:${b}] stale ${_} ignored`, q, T);
      return;
    }
    const C = !!N.fatal || _ === "PLUGIN_ACTIVATION_FAILED", L = ts(T, _, q), $ = T && typeof T == "object" ? T : null;
    if (B(L) || B($)) return;
    const W = p.has(L) || !!($ && p.has($));
    if (W && !C) return;
    C && (h.add(L), $ && h.add($)), p.add(L), $ && p.add($), Rd(L, C), $ && Rd($, C);
    const { token: O, revision: P, generation: R } = _S(N.origin);
    W || a.onError?.(b, L);
    const D = C ? r.recordActivationFailure(b, L) : r.record(b, L);
    if (!D.ignored) {
      const G = D.fatal && a.surface !== "popout";
      if (a.onFault)
        a.onFault(b, L, { ...D, fatal: G }, { token: O, revision: P });
      else if (O && P !== void 0) {
        const H = {
          code: D.code,
          message: D.message,
          fatal: G,
          revision: P
        };
        Promise.resolve(
          a.request("/plugin-runtime/report.error", { token: O, params: H })
        ).then(async (I) => {
          const z = xd(I);
          z?.rolledBack === !0 && await a.onSyncRequired?.("rollback", z);
        }).catch(() => {
        });
      }
    }
    D.tripped && o.get(b) === R && (m(b), a.onFaultTrip?.(b, L, D)), typeof console < "u" && console.warn(`[plugin:${b}] ${_}`, q, T);
  }
  return {
    activationTimeoutMs: S,
    resetFaultBreakerIfRevisionChanged: x,
    flushPendingReady: E,
    reportFailure: v,
    reportEventFailure: Y,
    wasFatal: B,
    clearIdentities: () => g.clear()
  };
}
function DS(a) {
  const i = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
  function o(f, m, g, p) {
    function h(k, S) {
      return {
        add(x) {
          if (!p()) return { dispose() {
          } };
          const w = `${f}:${x.id}`;
          k.set(w, x);
          const E = S(x);
          return { dispose: g.once(() => {
            k.get(w) === x && k.delete(w), E.dispose();
          }) };
        }
      };
    }
    return {
      entry: m.includes("ui:entry") && a.entryHost ? h(i, (k) => a.entryHost.register(f, k)) : void 0,
      sidebarNav: m.includes("ui:sidebar-nav") && a.sidebarNavHost ? h(r, (k) => a.sidebarNavHost.register(f, k)) : void 0
    };
  }
  function d(f, m, g, p, h) {
    if (g?.entries?.length)
      for (const k of g.entries) {
        const S = k.slot === "sidebar-nav";
        if (!S && k.slot !== "entry" && k.slot !== "right-panel" && k.slot !== "main-area" || !m.granted.includes(S ? "ui:sidebar-nav" : "ui:entry")) continue;
        const x = S ? a.sidebarNavHost : a.entryHost;
        if (!x) continue;
        const w = S ? r : i;
        p.add(x.register(f, {
          id: k.id,
          title: k.title,
          icon: k.icon,
          async open() {
            await h(f);
            const E = w.get(`${f}:${k.id}`);
            E && await E.open();
          }
        }));
      }
  }
  return {
    forPlugin: o,
    registerPlaceholders: d,
    release(f) {
      for (const m of [i, r])
        for (const g of [...m.keys()])
          g.startsWith(`${f}:`) && m.delete(g);
    }
  };
}
const RS = 6e4, MS = 5, OS = /* @__PURE__ */ new Set([
  "PLUGIN_IDENTITY_REJECTED",
  "PLUGIN_DISABLED",
  "MANAGER_CLOSED",
  "SAFE_MODE",
  "PLUGIN_NOT_FOUND",
  "PLUGIN_REVISION_MISMATCH",
  "PLUGIN_STARTUP_UNAVAILABLE"
]);
function zd(a, i = "RENDERER_ERROR") {
  const r = a, o = r && typeof r == "object" && typeof r.code == "string" && r.code ? r.code : i, d = r && typeof r == "object" && typeof r.status == "number" ? r.status : void 0, f = r && typeof r == "object" && typeof r.message == "string" && r.message ? r.message : String(a ?? i);
  return { code: o, status: d, message: f };
}
function LS(a, i) {
  const { code: r, status: o } = zd(a, "");
  return !!(o === 401 || r && OS.has(r) || r && i?.has(r));
}
class zS {
  windowMs;
  limit;
  now;
  extraPassive;
  onFault;
  onTrip;
  history = /* @__PURE__ */ new Map();
  trippedIds = /* @__PURE__ */ new Set();
  constructor(i = {}) {
    this.windowMs = typeof i.windowMs == "number" && Number.isFinite(i.windowMs) && i.windowMs > 0 ? i.windowMs : RS, this.limit = typeof i.limit == "number" && Number.isFinite(i.limit) && i.limit >= 1 ? Math.floor(i.limit) : MS, this.now = i.now ?? (() => Date.now()), this.extraPassive = i.passiveRefusals ? new Set(i.passiveRefusals) : /* @__PURE__ */ new Set(), this.onFault = i.onFault, this.onTrip = i.onTrip;
  }
  prune(i, r) {
    const o = this.history.get(i);
    if (!o || o.length === 0) return [];
    const d = r - this.windowMs, f = o.filter((m) => m > d);
    return f.length === 0 ? this.history.delete(i) : this.history.set(i, f), f;
  }
  isPassive(i) {
    return LS(i, this.extraPassive);
  }
  count(i) {
    return this.prune(i, this.now()).length;
  }
  isTripped(i) {
    return this.trippedIds.has(i);
  }
  record(i, r) {
    const { code: o, message: d } = zd(r);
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
    const f = this.now(), m = this.prune(i, f);
    if (m.push(f), m.length >= this.limit) {
      this.history.delete(i), this.trippedIds.add(i);
      const p = {
        ignored: !1,
        tripped: !0,
        fatal: !0,
        count: m.length,
        limit: this.limit,
        code: o,
        message: d
      };
      return this.onFault?.(i, r, p), this.onTrip?.(i, r, p), p;
    }
    this.history.set(i, m);
    const g = {
      ignored: !1,
      tripped: !1,
      fatal: !1,
      count: m.length,
      limit: this.limit,
      code: o,
      message: d
    };
    return this.onFault?.(i, r, g), g;
  }
  recordActivationFailure(i, r) {
    const { code: o, message: d } = zd(r, "PLUGIN_ACTIVATION_FAILED");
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
function US(a) {
  return new zS(a);
}
const jy = /* @__PURE__ */ new WeakMap();
function BS(a, i, r) {
  const o = Array.isArray(i.enum) && i.enum.length > 0 ? i.enum.map((k) => String(k)) : void 0, d = Array.isArray(i.options) && i.options.length > 0 ? i.options : o;
  let f;
  d && d.length > 0 ? f = "select" : i.type === "boolean" ? f = "boolean" : i.type === "number" || i.type === "integer" ? f = "number" : i.type === "select" ? f = "select" : i.type === "secret" || i.format === "password" ? f = "secret" : i.type === "textarea" || i.format === "textarea" ? f = "textarea" : i.type === "string" ? f = "string" : typeof i.default == "boolean" ? f = "boolean" : typeof i.default == "number" || typeof i.minimum == "number" || typeof i.maximum == "number" || typeof i.multipleOf == "number" ? f = "number" : f = "string";
  const m = i.type === "integer", g = typeof i.multipleOf == "number" ? i.multipleOf : m ? 1 : void 0;
  let p = i.default;
  f === "select" && p !== void 0 && typeof p != "string" && (p = String(p));
  const h = {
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
    ...typeof g == "number" ? { step: g } : {},
    ...i.pattern !== void 0 ? { pattern: i.pattern } : {},
    ...d !== void 0 ? { options: d } : {}
  };
  return (m || typeof i.multipleOf == "number") && jy.set(h, {
    integerOnly: m,
    stepBaseZero: !0
  }), h;
}
function Ny(a) {
  if (!a || typeof a != "object") return [];
  const i = [], r = /* @__PURE__ */ new Set();
  if (Array.isArray(a.fields))
    for (const o of a.fields)
      !o || typeof o != "object" || !o.key || r.has(o.key) || (r.add(o.key), i.push(o));
  if (a.properties && typeof a.properties == "object") {
    const o = new Set(Array.isArray(a.required) ? a.required : []);
    for (const [d, f] of Object.entries(a.properties))
      !d || r.has(d) || !f || typeof f != "object" || (r.add(d), i.push(BS(d, f, o.has(d))));
  }
  return i;
}
function Pd(a) {
  return Array.isArray(a.options) ? a.options.map(
    (i) => typeof i == "string" ? { value: i, label: i } : { value: i.value, label: i.label || i.value }
  ) : [];
}
function Dg(a) {
  if (a.type === "boolean")
    return typeof a.default == "boolean" ? a.default : !1;
  if (a.type === "number")
    return typeof a.default == "number" && Number.isFinite(a.default) ? a.default : 0;
  if (a.type === "select") {
    const i = Pd(a);
    return typeof a.default == "string" && i.some((r) => r.value === a.default) ? a.default : i[0]?.value ?? "";
  }
  return typeof a.default == "string" ? a.default : "";
}
function Ey(a) {
  return a.title || a.label || a.key;
}
function IS(a) {
  return a.description || a.help || void 0;
}
function dr(a) {
  const i = (typeof a == "number" ? String(a) : a).trim().toLowerCase();
  if (!i) return null;
  const r = /^([+-])?(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:e([+-]?\d+))?$/.exec(i);
  if (!r) return null;
  const o = r[1] === "-" ? -1n : 1n, d = r[2] ?? "", f = r[3] ?? r[4] ?? "", m = r[5] ? Number.parseInt(r[5], 10) : 0;
  if (!Number.isSafeInteger(m) || Math.abs(m) > 1e3)
    return null;
  const g = (d + f).replace(/^0+(?=\d)/, "") || "0";
  let p = BigInt(g) * o, h = f.length - m;
  return h < 0 && (p *= 10n ** BigInt(-h), h = 0), { int: p, scale: h };
}
function Rg(a, i, r) {
  const o = Math.max(a.scale, i.scale, r.scale), d = (f) => f.scale === o ? f.int : f.int * 10n ** BigInt(o - f.scale);
  return (d(a) - d(r)) % d(i) === 0n;
}
function Mg(a, i, r) {
  if (!Number.isFinite(i) || !Number.isFinite(r) || i <= 0)
    return !1;
  const o = typeof a == "number" ? a : Number(a);
  if (!Number.isFinite(o))
    return !1;
  const d = dr(a) ?? dr(o), f = dr(i), m = dr(r);
  if (!d || !f || !m || f.int <= 0n)
    return !1;
  if (Rg(d, f, m))
    return !0;
  if (typeof a == "number" && !Number.isInteger(a) && String(a).length >= 16) {
    const g = Number(a.toPrecision(15));
    if (Number.isFinite(g) && g !== a && Math.abs(a - g) <= 4 * Number.EPSILON * Math.max(1, Math.abs(a))) {
      const p = dr(g);
      if (p && Rg(p, f, m))
        return !0;
    }
  }
  return !1;
}
function qS(a, i) {
  const r = Ey(a);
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
    const m = jy.get(a);
    if (m?.integerOnly && !Mg(typeof i == "number" ? f : d || f, 1, 0))
      return { ok: !1, error: `${r} 必须是整数` };
    if (typeof a.step == "number" && Number.isFinite(a.step) && a.step > 0) {
      const g = m?.stepBaseZero ? 0 : typeof a.min == "number" && Number.isFinite(a.min) ? a.min : 0;
      if (!Mg(typeof i == "number" ? f : d || f, a.step, g))
        return {
          ok: !1,
          error: g === 0 ? `${r} 必须是步长 ${a.step} 的整数倍` : `${r} 必须符合步长 ${a.step}（基准 ${g}）`
        };
    }
    return { ok: !0, value: f };
  }
  if (a.type === "select") {
    const d = String(i ?? ""), f = Pd(a);
    return !d && a.required ? { ok: !1, error: `请选择 ${r}` } : f.length > 0 && !f.some((m) => m.value === d) ? { ok: !1, error: `${r} 的选项无效` } : { ok: !0, value: d };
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
function HS(a, i) {
  const r = {}, o = {};
  for (const d of a) {
    const f = qS(d, i[d.key]);
    f.ok ? r[d.key] = f.value : o[d.key] = f.error;
  }
  return { valid: Object.keys(o).length === 0, values: r, errors: o };
}
function Og(a, i) {
  return i ? `${i}${a}` : a;
}
async function Ay(a, i, r, o = {}) {
  const d = i.ownerDocument ?? (typeof document < "u" ? document : null);
  if (!d)
    throw new Error("当前容器缺少 ownerDocument，无法渲染声明式设置表单");
  const f = Ny(r), m = o.storagePrefix ?? "", g = a.ui.kit, p = [];
  let h = !1;
  const k = {};
  let S = "";
  for (const O of f) {
    const P = Dg(O);
    try {
      const R = await a.storage.get(Og(O.key, m));
      R !== void 0 ? O.type === "boolean" ? k[O.key] = !!R : O.type === "number" && typeof R == "number" && Number.isFinite(R) ? k[O.key] = R : O.type === "string" || O.type === "select" || O.type === "textarea" || O.type === "secret" ? k[O.key] = String(R) : k[O.key] = R : k[O.key] = P;
    } catch (R) {
      k[O.key] = P, S || (S = R instanceof Error ? R.message : String(R));
    }
  }
  if (h)
    return { dispose() {
    } };
  const x = d.createElement("form");
  if (x.className = "ekdp-kit-schema-form", x.noValidate = !0, x.setAttribute("novalidate", ""), x.setAttribute("data-ekdp-schema-form", "true"), r.title || r.description) {
    const O = d.createElement("div");
    if (O.className = "ekdp-kit-schema-head", r.title) {
      const P = d.createElement("h3");
      P.className = "ekdp-kit-schema-title", P.textContent = r.title, O.append(P);
    }
    if (r.description) {
      const P = d.createElement("p");
      P.className = "ekdp-kit-schema-desc", P.textContent = r.description, O.append(P);
    }
    x.append(O);
  }
  const w = d.createElement("div");
  w.className = "ekdp-kit-schema-fields";
  const E = /* @__PURE__ */ new Map(), B = /* @__PURE__ */ new Map(), Y = (O, P) => {
    const R = E.get(O);
    R && (R.textContent = P, R.hidden = !P, P ? R.removeAttribute("hidden") : R.setAttribute("hidden", ""));
  };
  for (const O of f) {
    const P = d.createElement("div");
    P.className = "ekdp-kit-schema-field", P.setAttribute("data-ekdp-field-key", O.key), P.setAttribute("data-ekdp-field-type", O.type);
    const R = Ey(O), D = IS(O), G = d.createElement("div");
    if (G.className = "ekdp-kit-field-error", G.setAttribute("role", "alert"), G.hidden = !0, G.setAttribute("hidden", ""), E.set(O.key, G), O.type === "boolean") {
      const H = g.createSwitch({
        checked: !!k[O.key],
        label: R,
        description: D,
        ariaLabel: R,
        onChange: (I) => {
          k[O.key] = I, Y(O.key, "");
        }
      });
      B.set(O.key, { kind: "switch", el: H }), p.push(() => H.dispose()), P.append(H, G);
    } else {
      const H = d.createElement("label");
      if (H.className = "ekdp-kit-field-label", H.textContent = R, O.required) {
        H.setAttribute("data-required", "true");
        const I = d.createElement("span");
        I.className = "ekdp-kit-field-required", I.setAttribute("aria-hidden", "true"), I.textContent = "*", H.append(I);
      }
      if (P.append(H), D) {
        const I = d.createElement("div");
        I.className = "ekdp-kit-field-desc", I.textContent = D, P.append(I);
      }
      if (O.type === "select") {
        const I = g.createSelect({
          value: String(k[O.key] ?? ""),
          options: Pd(O),
          required: O.required,
          ariaLabel: R,
          onChange: (z) => {
            k[O.key] = z, Y(O.key, "");
          }
        });
        B.set(O.key, { kind: "select", el: I }), p.push(() => I.dispose()), P.append(I, G);
      } else if (O.type === "textarea") {
        const I = d.createElement("textarea");
        I.className = "ekdp-kit-input ekdp-kit-textarea";
        const z = a.ui.theme?.().scheme;
        (z === "light" || z === "dark") && I.setAttribute("data-ekdp-scheme", z), I.name = O.key, I.setAttribute("name", O.key), I.value = String(k[O.key] ?? ""), O.placeholder !== void 0 && (I.placeholder = O.placeholder, I.setAttribute("placeholder", O.placeholder)), O.required && (I.required = !0, I.setAttribute("required", ""), I.setAttribute("aria-required", "true")), typeof O.min == "number" && I.setAttribute("minlength", String(O.min)), typeof O.max == "number" && I.setAttribute("maxlength", String(O.max)), I.setAttribute("aria-label", R);
        const ie = () => {
          k[O.key] = String(I.value ?? ""), Y(O.key, "");
        };
        I.addEventListener?.("input", ie), I.addEventListener?.("change", ie), p.push(() => {
          I.removeEventListener?.("input", ie), I.removeEventListener?.("change", ie), I.remove?.();
        }), B.set(O.key, { kind: "textarea", el: I }), P.append(I, G);
      } else {
        const I = O.type === "number" ? "number" : O.type === "secret" ? "password" : "text", z = g.createInput({
          type: I,
          value: String(k[O.key] ?? ""),
          placeholder: O.placeholder,
          name: O.key,
          min: O.type === "number" ? O.min : void 0,
          max: O.type === "number" ? O.max : void 0,
          step: O.type === "number" ? O.step : void 0,
          pattern: O.type === "number" ? void 0 : O.pattern,
          required: O.required,
          autocomplete: O.type === "secret" ? "off" : void 0,
          ariaLabel: R,
          onInput: (ie) => {
            k[O.key] = ie, Y(O.key, "");
          },
          onChange: (ie) => {
            k[O.key] = ie, Y(O.key, "");
          }
        });
        O.type !== "number" && (typeof O.min == "number" && z.setAttribute("minlength", String(O.min)), typeof O.max == "number" && z.setAttribute("maxlength", String(O.max))), B.set(O.key, { kind: "input", el: z }), p.push(() => z.dispose()), P.append(z, G);
      }
    }
    w.append(P);
  }
  x.append(w);
  const v = d.createElement("div");
  v.className = "ekdp-kit-schema-actions";
  const b = d.createElement("span");
  b.className = "ekdp-kit-schema-status", b.setAttribute("role", "status"), S && (b.className = "ekdp-kit-schema-status is-error", b.textContent = `读取已保存配置失败：${S}`);
  const T = (O, P) => {
    b.className = O === "success" ? "ekdp-kit-schema-status is-success" : O === "error" ? "ekdp-kit-schema-status is-error" : "ekdp-kit-schema-status", b.textContent = P;
  };
  let _ = !1;
  const q = async () => {
    if (_ || h) return;
    const O = {};
    for (const R of f) {
      const D = B.get(R.key);
      D?.kind === "switch" ? O[R.key] = D.el.checked : D?.kind === "select" || D?.kind === "textarea" || D?.kind === "input" ? O[R.key] = D.el.value : O[R.key] = k[R.key];
    }
    const P = HS(f, O);
    for (const R of f)
      Y(R.key, P.errors[R.key] ?? "");
    if (!P.valid) {
      T("error", "请先修正表单中的无效项");
      return;
    }
    _ = !0, L.disabled = !0, L.setAttribute("disabled", ""), T("neutral", "正在保存…");
    try {
      for (const R of f) {
        const D = P.values[R.key];
        await a.storage.set(Og(R.key, m), D), k[R.key] = D;
      }
      h || (T("success", "设置已保存"), o.onSaved?.(P.values));
    } catch (R) {
      h || T("error", `保存失败：${R instanceof Error ? R.message : String(R)}`);
    } finally {
      _ = !1, h || (L.disabled = !1, L.removeAttribute("disabled"));
    }
  }, N = () => {
    if (!(_ || h)) {
      for (const O of f) {
        const P = Dg(O);
        k[O.key] = P, Y(O.key, "");
        const R = B.get(O.key);
        R?.kind === "switch" ? R.el.setChecked(!!P) : R?.kind === "select" || R?.kind === "textarea" ? R.el.value = String(P) : R?.kind === "input" && (R.el.value = String(P), R.el.setAttribute("value", String(P)));
      }
      T("neutral", "已恢复默认值，点击「保存设置」生效");
    }
  }, C = (O) => {
    O?.preventDefault?.(), q();
  }, L = g.createButton({
    label: "保存设置",
    variant: "primary",
    size: "sm",
    type: "submit",
    onClick: (O) => C(O)
  }), $ = g.createButton({
    label: "恢复默认",
    variant: "ghost",
    size: "sm",
    onClick: () => N()
  });
  p.push(() => L.dispose(), () => $.dispose()), v.append(L, $, b), x.append(v);
  const W = (O) => {
    C(O);
  };
  return x.addEventListener?.("submit", W), p.push(() => x.removeEventListener?.("submit", W)), i.append(x), {
    dispose() {
      if (!h) {
        h = !0;
        for (const O of p.splice(0, p.length))
          try {
            O();
          } catch {
          }
        x.remove?.();
      }
    }
  };
}
function mw(a, i) {
  return {
    renderSettings(r, o) {
      return Ay(r, o, a, i);
    }
  };
}
function Lg() {
  return Object.assign(new Error("插件设置页挂载已取消"), { code: "SETTINGS_MOUNT_CANCELLED" });
}
function GS(a) {
  const { install: i, context: r, scope: o, ownedContainers: d, defaultSandboxSettingsModule: f, isSandbox: m, isLive: g, report: p } = a, { theme: h, subscribeTheme: k, resolveDoc: S, mountPluginOverlay: x } = a.uiHost, w = [...i.granted], E = i.contributes?.settingsSchema, B = !!(E && Ny(E).length > 0);
  return {
    id: i.id,
    theme: h,
    async mountSettings(Y, v, b) {
      const T = Y ?? f;
      if (T || !B) {
        if (!w.includes("ui:settings"))
          throw new he(403, "PLUGIN_CAPABILITY_DENIED", "插件没有提供设置页的能力");
        if (!T || typeof T.renderSettings != "function")
          throw new Error("插件设置模块没有导出 renderSettings(ctx, element)");
      }
      const _ = b?.signal;
      if (_?.aborted) throw Lg();
      const q = zg(v), N = q !== v, C = () => {
        N ? (q.remove?.(), q.replaceChildren?.()) : v.replaceChildren?.();
      }, L = new ni();
      let $ = !1, W = !1;
      const O = () => {
        $ || ($ = !0, L.dispose(), C());
      }, P = () => {
        W = !0, O();
      };
      if (_ && (_.addEventListener("abort", P, { once: !0 }), L.add(() => _.removeEventListener("abort", P))), o.add(O), $) {
        if (W || _?.aborted) throw Lg();
        return { dispose: O };
      }
      N && (q.className = "ekdp-settings-mount", q.dataset && (q.dataset.ekdpPlugin = i.id), v.replaceChildren?.(), v.append(q));
      const R = q.ownerDocument ?? S() ?? void 0;
      d.add(q), L.add(() => d.delete(q));
      const D = dy({
        document: R,
        theme: h,
        onDispose: (I) => L.add(I),
        mountOverlay: (I, z) => x(i.id, w, d, I, z),
        onCallbackError: (I, z) => {
          p(I, "PLUGIN_UI_CALLBACK_FAILED", `设置页 UI 组件 ${z.component}.${z.callback} 回调异常`);
        }
      }), G = {
        ...r,
        redact: Yd(),
        ui: {
          ...r.ui,
          onThemeChange: (I) => k(L, I),
          kit: D
        },
        onDispose(I) {
          L.add(I);
        }
      };
      if (m) {
        const I = Zo.get(r);
        I && Zo.set(G, I);
        const z = ai.get(r);
        z && ai.set(G, z);
      } else
        ai.set(G, (I) => {
          p(I, "PLUGIN_SANDBOX_FAULT", "沙箱设置页运行异常");
        });
      function H(I) {
        const z = zg(q);
        return z.className = I, q.append(z), z;
      }
      try {
        if (B && E) {
          const I = T ? H("ekdp-schema-header") : q;
          L.add(await Ay(G, I, E));
        }
        if (T) {
          const I = B ? H("ekdp-settings-custom") : q;
          L.add(await T.renderSettings(G, I));
        }
      } catch (I) {
        const z = W || $ || !!_?.aborted || !g();
        throw O(), z || p(I, "PLUGIN_SETTINGS_FAILED", "设置页挂载失败"), I;
      }
      return $ && (L.dispose(), C()), { dispose: O };
    },
    dispose: () => o.dispose()
  };
}
function zg(a) {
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
function KS(a) {
  return !Array.isArray(a) || a.length === 0 ? !0 : a.includes("onStartup");
}
function hw(a) {
  const i = Object.freeze({
    version: a.host?.version ?? "",
    features: Object.freeze([...new Set(a.host?.features ?? [])])
  }), r = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map(), f = DS(a), m = /* @__PURE__ */ new Map();
  let g = 0;
  const p = a.faultBreaker ?? US(), h = I0(a), { syncSlots: k } = h, S = CS(a, {
    faultBreaker: p,
    currentGeneration: m,
    isInstanceLive: T,
    isOriginCurrent: _,
    deactivate: P
  }), { activationTimeoutMs: x, reportFailure: w, flushPendingReady: E, resetFaultBreakerIfRevisionChanged: B } = S, Y = s0(a, {
    isInstanceLive: T,
    currentGeneration: m,
    activationForCommand(R) {
      return d.has(R) ? L(R) : o.get(R)?.promise;
    }
  }), v = ES(a, {
    host: i,
    uiHost: h,
    navigation: f,
    commands: Y,
    reports: S,
    currentActivation: b,
    isInstanceLive: T
  });
  function b(R) {
    const D = R.activatingEntry;
    return D && o.get(R.id) === D && !D.cancelled && !D.failed && !R.disposed ? D : null;
  }
  function T(R) {
    return R.scope.closed || m.get(R.id) !== R.generation ? !1 : R.activePlugin !== null && r.get(R.id) === R.activePlugin || b(R) !== null;
  }
  function _(R, D) {
    if (D.kind === "activation") {
      const G = D.instance;
      return G.id !== R ? !1 : D.finalizingActivationFailure ? !G.activatingEntry?.cancelled && m.get(R) === G.generation && !r.has(R) && !o.has(R) : T(G);
    }
    return !D.state.cancelled && d.get(R) === D.state && m.get(R) === D.state.generation;
  }
  function q(R) {
    !r.has(R) && !o.has(R) && v.releaseEvents(R);
  }
  function N(R) {
    const D = r.get(R);
    if (D) return Promise.resolve(D);
    const G = o.get(R);
    if (G && !G.cancelled) return G.promise;
  }
  function C(R, D) {
    const G = N(D.id);
    if (G) return G;
    B(D.id, D.version, D.revision);
    const H = D.executionMode === "sandbox", I = H && typeof D.frameSource == "string" && D.frameSource.trim() ? R0(D.frameSource, {
      id: D.id,
      contributes: D.contributes,
      granted: D.granted,
      kitStylesText: a.kitStylesText
    }) : null, z = R ?? I?.module ?? null, ie = ++g;
    m.set(D.id, ie);
    const { entry: ce, ownedContainers: A, resolve: Z, reject: J } = a0(D, ie), { instance: te } = ce, { scope: F } = te, fe = { kind: "activation", instance: te }, ge = (Te, it, Le, mt) => {
      w(D.id, Te, it, Le, { origin: fe, fatal: mt });
    }, le = () => o.get(D.id) === ce, Se = () => T(te);
    o.set(D.id, ce);
    const Ge = v.createContext(D, te, A);
    H && D0(Ge, {
      entry: ce,
      readyTimeoutMs: x,
      authorizeUserAction: a.authorizeSandboxUserAction,
      isCurrent: le,
      isLive: Se,
      flushReady: () => E(te),
      report: ge
    });
    function ze(Te) {
      F.dispose(), Te && r.get(D.id) === Te && r.delete(D.id), q(D.id), ce.cancel();
    }
    return (async () => {
      try {
        await l0(ce, z, Ge, H, D, x);
      } catch (Le) {
        const mt = le() && !ce.cancelled;
        if (le() && o.delete(D.id), ce.failed = !0, F.dispose(), ce.cancelled || !mt) {
          q(D.id), ce.cancel();
          return;
        }
        const ve = ce.deferredErrors.find((Ce) => Ce.rawError === Le || Ce.error === Le), Ue = ve ? ve.error : Le, je = ts(Ue, "PLUGIN_ACTIVATION_FAILED", "插件激活失败");
        if (!S.wasFatal(je) && !S.wasFatal(Le) && w(D.id, je, "PLUGIN_ACTIVATION_FAILED", "插件激活失败", {
          fatal: !0,
          origin: { kind: "activation", instance: te, finalizingActivationFailure: !0 }
        }), m.get(D.id) === te.generation) {
          const Ce = d.get(D.id);
          Ce && !Ce.cancelled ? m.set(D.id, Ce.generation) : m.delete(D.id);
        }
        J(je);
        return;
      }
      if (le() && o.delete(D.id), ce.cancelled) return ze();
      const Te = GS({
        install: D,
        context: Ge,
        scope: F,
        ownedContainers: A,
        isSandbox: H,
        uiHost: h,
        isLive: Se,
        report: ge,
        defaultSandboxSettingsModule: I?.settingsModule
      });
      te.activePlugin = Te, r.set(D.id, Te), p.reset(D.id);
      const it = () => ce.cancelled || r.get(D.id) !== Te;
      for (const Le of ce.deferredErrors.splice(0)) {
        if (it()) break;
        ge(Le.error, Le.code, Le.message);
      }
      if (it()) return ze(Te);
      F.add(ce.cancel);
      try {
        if (te.readyPending = !0, await E(te), it() || (await Promise.resolve(
          a.onActivated?.(D.id, { token: D.token, revision: D.revision })
        ).catch(() => {
        }), it() || F.closed)) return ze(Te);
        Z(Te);
      } finally {
        F.remove(ce.cancel);
      }
    })().catch(J), ce.promise;
  }
  function L(R) {
    const D = N(R);
    if (D) return D;
    const G = d.get(R);
    if (!G)
      return Promise.reject(new he(404, "PLUGIN_NOT_FOUND", `插件 ${R} 未注册`));
    if (G.activatingPromise) return G.activatingPromise;
    const H = (z, ie) => {
      G.cancelled || d.get(R) !== G || S.wasFatal(z) || w(R, z, "PLUGIN_ACTIVATION_FAILED", ie, {
        fatal: !0,
        origin: {
          kind: "lazy",
          state: G,
          token: G.registration.token ?? "",
          revision: G.registration.revision
        }
      });
    }, I = (async () => {
      G.handoff = !0;
      let z;
      try {
        z = await $d(
          x,
          G.registration.load(),
          `插件 ${R} 模块加载超过 ${x}ms 未完成`
        );
      } catch (Z) {
        throw G.handoff = !1, H(Z, "插件模块加载失败"), Z;
      }
      if (G.cancelled || d.get(R) !== G)
        throw G.handoff = !1, new he(409, "PLUGIN_DISABLED", "插件已停用");
      G.placeholderScope.dispose();
      const ie = z.token ?? G.registration.token ?? "";
      ie && (G.registration.token = ie);
      const ce = {
        id: G.registration.id,
        version: G.registration.version,
        apiVersion: G.registration.apiVersion,
        revision: G.registration.revision,
        granted: G.registration.granted,
        token: ie,
        contributes: G.registration.contributes,
        activationEvents: G.registration.activationEvents
      }, A = z.module ? await C(z.module, {
        ...ce,
        executionMode: G.registration.executionMode,
        frameSource: z.frameSource ?? G.registration.frameSource
      }) : await C(null, {
        ...ce,
        executionMode: "sandbox",
        frameSource: z.frameSource ?? G.registration.frameSource ?? ""
      });
      return d.get(R) === G && d.delete(R), A;
    })().catch((z) => {
      throw G.handoff = !1, d.get(R) === G && (G.activatingPromise = null, H(z, "插件懒激活失败")), z;
    });
    return G.activatingPromise = I, I;
  }
  function $(R) {
    const D = R.id;
    if (r.has(D) || o.has(D))
      return { dispose: () => P(D) };
    const G = d.get(D);
    G && (G.handoff = !1, G.cancelled = !0, G.placeholderScope.dispose(), d.delete(D)), B(D, R.version, R.revision);
    const H = ++g;
    m.set(D, H);
    const I = new ni(), z = {
      registration: R,
      generation: H,
      placeholderScope: I,
      activatingPromise: null,
      cancelled: !1,
      handoff: !1
    };
    if (d.set(D, z), KS(R.activationEvents))
      return L(D).catch(() => {
      }), { dispose: () => P(D) };
    const ie = R.contributes;
    return f.registerPlaceholders(D, R, ie, I, L), Y.registerPlaceholders(
      D,
      z,
      ie,
      () => !z.cancelled && d.get(D) === z,
      () => !z.handoff && !r.has(D) && !o.has(D),
      (ce, A) => w(D, ce, "PLUGIN_COMMAND_REGISTER_FAILED", "注册懒加载命令失败", {
        origin: { kind: "lazy", state: z, token: A, revision: R.revision }
      })
    ), {
      dispose() {
        d.get(D) === z && (z.handoff = !1, z.cancelled = !0, z.placeholderScope.dispose(), d.delete(D), m.get(D) === z.generation && m.delete(D));
      }
    };
  }
  async function W(R, D) {
    const G = [];
    for (const [ce, A] of [...d.entries()]) {
      if (D && ce !== D) continue;
      ((A.registration.activationEvents ?? []).includes(R) || R === "onSettings" && D === ce) && G.push(ce);
    }
    const H = await Promise.allSettled(G.map((ce) => L(ce))), I = [];
    let z, ie = !1;
    for (const ce of H)
      ce.status === "fulfilled" ? I.push(ce.value) : ie || (ie = !0, z = ce.reason);
    if (ie) throw z;
    return I;
  }
  function O(R) {
    return k(R), W(`onSlot:${R}`);
  }
  function P(R) {
    const D = d.get(R);
    D && (D.handoff = !1, D.cancelled = !0, d.delete(R), D.placeholderScope.dispose());
    const G = o.get(R);
    G && (G.cancelled = !0, o.delete(R), G.instance.scope.dispose()), r.get(R)?.dispose(), r.delete(R), m.delete(R), f.release(R), Y.release(R), q(R), G?.cancel();
  }
  return {
    activate: C,
    registerLazy: $,
    ensureActivated: L,
    triggerActivation: W,
    triggerSlot: O,
    syncSlots: k,
    hasLazy: (R) => d.has(R),
    listLazy: () => [...d.keys()],
    listCommands: Y.listCommands,
    deactivate: P,
    get: (R) => r.get(R) ?? null,
    faultBreaker: p,
    invokeLocal: Y.invokeLocal,
    dispose() {
      for (const R of [...d.keys()]) P(R);
      for (const R of [...o.keys()]) P(R);
      for (const R of [...r.keys()]) P(R);
      h.disposeSlots(), S.clearIdentities(), h.disposeLayersAndStyles(), v.dispose();
    },
    /** Diagnostics for active event connections. */
    eventLoops: v.eventLoops,
    /** Diagnostics for the plugin page: how many decorators and plugins are live. */
    stats() {
      return { plugins: r.size, decorators: v.decoratorCount() };
    },
    hostSupported: () => Sy.hostSupported(document)
  };
}
function ns(a) {
  return typeof a.setAttribute == "function" && a.setAttribute("data-ekdp-managed", "true"), a;
}
function VS(a, i) {
  const r = /* @__PURE__ */ new Set(), o = [], d = (f) => {
    r.has(f) || (r.add(f), o.push(f));
  };
  if (i?.sessionInfo !== !1)
    for (const f of ey(a)) d(f);
  if (i?.rightPanel !== !1)
    for (const f of ty(a)) d(f);
  return o;
}
const Ua = "data-ekd-entry", bl = "data-ekd-sidebar-nav", YS = /^[MmLlHhVvCcSsQqTtAaZz0-9eE ,.+-]+$/;
function Bo(a, i) {
  return a.classList.contains(i);
}
function $S(a) {
  return Array.from(a.querySelectorAll("button")).filter((i) => i.hasAttribute(Ua) || Bo(i, "sit-more") || Bo(i, "sit-opened") ? !1 : Bo(i, "sit-link") || Bo(i, "ui-menu-item"));
}
function PS(a) {
  const i = Array.from(a.querySelectorAll("span")).filter((r) => !r.classList.contains("ui-kbd") && !r.classList.contains("ptb-kbd") && !r.classList.contains("pl-kbd"));
  return i.find((r) => r.classList.contains("sit-name")) ?? i[0] ?? null;
}
function Ug(a, i, r) {
  const o = PS(i);
  if (o) {
    o.textContent = r;
    return;
  }
  const d = i.querySelector("svg");
  i.textContent = "", d && i.append(d);
  const f = ns(a.createElement("span"));
  f.className = "sit-name", f.textContent = r, i.append(f);
}
function Bg(a, i) {
  if (!i || !YS.test(i)) return;
  const r = a.querySelector("svg");
  if (!r) return;
  r.setAttribute("viewBox", "0 0 24 24"), r.setAttribute("fill", "none"), r.setAttribute("stroke", "currentColor"), r.setAttribute("stroke-width", "1.6"), r.setAttribute("stroke-linecap", "round"), r.setAttribute("stroke-linejoin", "round");
  const o = ns(a.ownerDocument.createElementNS("http://www.w3.org/2000/svg", "path"));
  o.setAttribute("d", i), r.replaceChildren(o);
}
function XS(a) {
  for (const i of Array.from(a.querySelectorAll(".ui-kbd, .ptb-kbd, .pl-kbd"))) i.remove();
}
function Ig(a) {
  const i = ns(a.cloneNode(!0));
  return i.removeAttribute("disabled"), i.removeAttribute("aria-disabled"), i.removeAttribute("aria-current"), i.removeAttribute("aria-expanded"), i.removeAttribute("aria-haspopup"), i.removeAttribute("data-state"), i.setAttribute("type", "button"), i.setAttribute("tabindex", "0"), XS(i), i;
}
function gw(a) {
  const { document: i } = a;
  let r = !1;
  const o = /* @__PURE__ */ new Map();
  function d(w, E) {
    try {
      a.onError?.(w, E);
    } catch {
    }
  }
  function f(w, E) {
    const B = E.closest("aside.session-info") !== null;
    Promise.resolve().then(() => (B && a.openPanel?.(), w.open())).catch((Y) => d(w.pluginId ?? null, Y));
  }
  function m(w, E) {
    const B = (Y) => {
      Y.preventDefault(), Y.stopPropagation(), f(E, w);
    };
    w.addEventListener("click", B), o.set(w, B);
  }
  function g(w) {
    const E = o.get(w);
    E && (w.removeEventListener("click", E), o.delete(w));
  }
  function p(w, E) {
    const B = Ig(w);
    return B.classList.add("ekd-native-entry"), B.dataset.ekdEntry = E.action, Bg(B, E.icon), Ug(i, B, E.title), B.setAttribute("title", E.title), B.setAttribute("aria-label", E.title), m(B, E), B;
  }
  function h(w, E) {
    const B = Ig(w);
    return B.classList.add("ekd-sidebar-nav"), B.dataset.ekdSidebarNav = E.action, Bg(B, E.icon), Ug(i, B, E.title), B.setAttribute("title", E.title), B.setAttribute("aria-label", E.title), m(B, E), B;
  }
  function k(w, E) {
    const B = /* @__PURE__ */ new Set(), Y = w.filter((v) => v && typeof v.action == "string" && v.action !== "" && typeof v.title == "string" && v.title.trim() !== "" && typeof v.open == "function");
    for (const v of VS(i, E)) {
      const b = $S(v);
      if (b.length === 0) continue;
      const T = b[0];
      let _ = b[b.length - 1];
      for (const q of Y) {
        const N = Array.from(v.querySelectorAll("[" + Ua + "]")).filter((L) => L.getAttribute(Ua) === q.action);
        let C = N[0] ?? null;
        for (const L of N.slice(1))
          g(L), L.remove();
        C && C.previousElementSibling !== _ && (g(C), C.remove(), C = null), C || (C = p(T, q), _.isConnected ? _.insertAdjacentElement("afterend", C) : v.append(C)), _ = C, B.add(C);
      }
    }
    return B;
  }
  function S(w, E) {
    const B = /* @__PURE__ */ new Set();
    if (E?.sidebarNav === !1) return B;
    const Y = w.filter((v) => v && typeof v.action == "string" && v.action !== "" && typeof v.title == "string" && v.title.trim() !== "" && typeof v.open == "function");
    for (const v of ny(i)) {
      const b = v.parentElement;
      if (!b || v.hasAttribute(Ua) || v.hasAttribute(bl)) continue;
      let T = v;
      for (const _ of Y) {
        const q = Array.from(b.querySelectorAll("[" + bl + "]")).filter((C) => C.getAttribute(bl) === _.action);
        let N = q[0] ?? null;
        for (const C of q.slice(1))
          g(C), C.remove();
        N && N.previousElementSibling !== T && (g(N), N.remove(), N = null), N || (N = h(v, _), T.insertAdjacentElement("afterend", N)), T = N, B.add(N);
      }
    }
    return B;
  }
  function x(w, E) {
    for (const B of Array.from(i.querySelectorAll("[" + w + "]")))
      E.has(B) || (g(B), B.remove());
  }
  return {
    sync(w, E = [], B) {
      if (r) return;
      const Y = k(w, B);
      x(Ua, Y);
      const v = S(E, B);
      x(bl, v);
    },
    remove(w) {
      for (const E of Array.from(i.querySelectorAll("[" + Ua + "]")).filter((B) => B.getAttribute(Ua) === w))
        g(E), E.remove();
      for (const E of Array.from(i.querySelectorAll("[" + bl + "]")).filter((B) => B.getAttribute(bl) === w))
        g(E), E.remove();
    },
    dispose() {
      r = !0;
      for (const w of Array.from(i.querySelectorAll("[" + Ua + "],[" + bl + "]")))
        g(w), w.remove();
      o.clear();
    },
    stats() {
      return {
        entries: i.querySelectorAll("[" + Ua + "]").length,
        navs: i.querySelectorAll("[" + bl + "]").length,
        // Reconciliation runs on the host's single MutationObserver. Keeping this
        // at zero is what the toggle test asserts after twenty enable/disable
        // cycles: a disabled plugin must not leave an observer of its own.
        observers: 0
      };
    }
  };
}
function ZS(a) {
  if (a)
    try {
      typeof a == "function" ? a() : a.dispose();
    } catch {
    }
}
const Io = /* @__PURE__ */ new WeakMap();
function yw(a) {
  const { document: i, container: r, pluginId: o, definition: d } = a;
  if (Array.from(r.children).some((W) => W.classList.contains("ekd-session-host")))
    throw new Error("主聊天区仍被同屏会话占用，请先退出同屏模式");
  Io.get(r)?.();
  const f = a.window ?? null, m = d?.mode === "page" ? "page" : "split", g = ns(i.createElement("div"));
  g.className = "ekdp-main-split", g.dataset.ekdpPlugin = o, g.dataset.ekdpMode = m;
  const p = ns(i.createElement("div"));
  p.className = "ekdp-main-native";
  const h = ns(i.createElement("div"));
  h.className = "ekdp-main-splitter", h.setAttribute("role", "separator"), h.setAttribute("aria-orientation", "vertical"), h.setAttribute("aria-label", "调整同屏宽度"), h.tabIndex = 0;
  const k = ns(i.createElement("div"));
  k.className = "ekdp-main-pane", k.dataset.ekdpPlugin = o;
  const S = Array.from(r.childNodes), { display: x, flexDirection: w } = r.style;
  for (const W of S) p.append(W);
  g.append(p, h, k), r.append(g);
  const E = Math.max(280, Number(d?.minWidth) || 360), B = Math.max(E, Number(d?.maxWidth) || 900);
  let Y = Math.min(B, Math.max(E, Number(d?.width) || 420));
  const v = () => {
    if (r.style.display = "flex", r.style.flexDirection = "column", k.style.minWidth = "0", k.style.minHeight = "0", k.style.display = "flex", k.style.flexDirection = "column", m === "page") {
      r.dataset.ekdpPage = o, delete r.dataset.ekdpSplit, p.hidden = !0, p.style.display = "none", h.hidden = !0, h.style.display = "none", k.style.flex = "1 1 auto", k.style.width = "100%";
      return;
    }
    r.dataset.ekdpSplit = o, delete r.dataset.ekdpPage, p.hidden = !1, p.style.flex = "1 1 auto", p.style.minWidth = "0", p.style.minHeight = "0", p.style.display = "flex", p.style.flexDirection = "column", h.hidden = !1, h.style.removeProperty("display"), k.style.flex = "0 0 auto", k.style.width = Y + "px";
  };
  v();
  let b = null;
  const T = (W) => {
    if (!b) return;
    const O = b.startWidth - (W.clientX - b.startX);
    Y = Math.min(B, Math.max(E, O)), v();
  }, _ = () => {
    b = null, h.classList.remove("dragging"), f && (f.removeEventListener("pointermove", T, !0), f.removeEventListener("pointerup", _, !0));
  }, q = (W) => {
    m !== "page" && (W.preventDefault(), b = { startX: W.clientX, startWidth: Y }, h.classList.add("dragging"), f && (f.addEventListener("pointermove", T, !0), f.addEventListener("pointerup", _, !0)));
  }, N = (W) => {
    m !== "page" && (W.key !== "ArrowLeft" && W.key !== "ArrowRight" || (W.preventDefault(), Y = Math.min(B, Math.max(E, Y + (W.key === "ArrowLeft" ? 24 : -24))), v()));
  };
  m === "split" && (h.addEventListener("pointerdown", q), h.addEventListener("keydown", N));
  let C = !1, L;
  const $ = () => {
    if (!C) {
      C = !0, _(), m === "split" && (h.removeEventListener("pointerdown", q), h.removeEventListener("keydown", N)), ZS(L);
      for (const W of S)
        W.parentNode === p && (g.parentNode === r ? r.insertBefore(W, g) : r.append(W));
      g.remove(), r.style.removeProperty("display"), r.style.removeProperty("flex-direction"), x && (r.style.display = x), w && (r.style.flexDirection = w), delete r.dataset.ekdpSplit, delete r.dataset.ekdpPage, Io.get(r) === $ && Io.delete(r);
    }
  };
  Io.set(r, $);
  try {
    L = d.render(k);
  } catch (W) {
    throw $(), W;
  }
  return {
    setWidth(W) {
      C || m === "page" || (Y = Math.min(B, Math.max(E, Number(W) || Y)), v());
    },
    width: () => Y,
    dispose: $
  };
}
async function bw(a, i = "activate") {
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
function vw(a) {
  const i = a.trim();
  if (!i || i.includes("\\") || i.startsWith("/") || i.includes("://") || i.includes(".."))
    throw new Error("插件入口必须是插件目录内的相对路径");
  return i;
}
const QS = /* @__PURE__ */ new Set([
  "run_failed",
  "preflight_failed",
  "run_skipped"
]), FS = "kimi-web.notify-enabled", JS = "kimi-web.notify-sound";
function Ty(a, i) {
  try {
    const o = a?.querySelector?.("#app")?.__vue_app__?.config?.globalProperties?.$pinia?._s?.get("kimi.notifications");
    if (!o) return null;
    const d = o[i];
    return typeof d == "boolean" ? d : d && typeof d == "object" && typeof d.value == "boolean" ? d.value : null;
  } catch {
    return null;
  }
}
function _y(a, i, r) {
  try {
    const o = a?.getItem?.(i);
    return o == null ? r : o === "1" || o === "true";
  } catch {
    return r;
  }
}
function WS(a, i) {
  const r = Ty(a, "notifyEnabled");
  return r !== null ? r : _y(i, FS, !0);
}
function ew(a, i) {
  const r = Ty(a, "notifySound");
  return r !== null ? r : _y(i, JS, !0);
}
function tw(a, i) {
  if (!a || typeof a != "object")
    return { allowed: !1, reason: "empty_payload", tag: "" };
  const r = typeof a.eventKind == "string" ? a.eventKind : "";
  if (!QS.has(r))
    return { allowed: !1, reason: "covered_by_official_or_unknown", tag: "" };
  if (!i.officialEnabled)
    return { allowed: !1, reason: "official_notifications_disabled", tag: "" };
  const o = a.tag || (a.runId ? `ekd-sched-${a.runId}` : "");
  return o && i.seenTags?.has(o) ? { allowed: !1, reason: "duplicate", tag: o } : { allowed: !0, tag: o };
}
function xw(a, i = {}) {
  const r = i.document ?? (typeof document < "u" ? document : null), o = i.storage ?? (typeof globalThis < "u" && "localStorage" in globalThis ? globalThis.localStorage : null), d = WS(r, o), f = tw(a, { officialEnabled: d, seenTags: i.seenTags });
  if (!f.allowed || !a)
    return { shown: !1, reason: f.reason };
  const m = i.NotificationCtor ?? (typeof Notification < "u" ? Notification : null);
  if (!m)
    return { shown: !1, reason: "notification_api_unavailable" };
  if (m.permission !== "granted")
    return { shown: !1, reason: `permission_${m.permission}` };
  const g = ew(r, o);
  try {
    const p = new m(a.title || "KimiCode+ 定时任务", {
      body: a.body || "",
      tag: f.tag || void 0,
      silent: !g
    });
    if (f.tag && i.seenTags && (i.seenTags.add(f.tag), i.seenTags.size > 200)) {
      const h = i.seenTags.values().next().value;
      h && i.seenTags.delete(h);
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
const nw = e0;
function aw(a, i = {}) {
  return uy(a, {
    cssText: i.cssText ?? nw,
    theme: i.theme ?? yy
  });
}
function lw({ host: a, children: i }) {
  const r = M.useMemo(() => ({ host: a }), [a]);
  return /* @__PURE__ */ s.jsx(Hv.Provider, { value: r, children: i });
}
const qo = /* @__PURE__ */ new WeakMap();
let Ho = 0;
function sw(a, i) {
  Ho += 1, Dh(a, i);
  let r = !1;
  return () => {
    r || (r = !0, Ho -= 1, Ho <= 0 && (Ho = 0, Dh(null)));
  };
}
function iw(a, i, r) {
  const o = typeof window.matchMedia == "function" ? window.matchMedia("(prefers-color-scheme: dark)") : null, d = () => {
    const f = Ih(
      r ?? i.documentElement.dataset.colorScheme ?? i.documentElement.dataset.theme
    );
    a.dataset.colorScheme = f === "system" ? o?.matches === !0 ? "dark" : "light" : f;
  };
  return d(), r && Ih(r) !== "system" ? () => {
  } : Po(i, d).dispose;
}
const rw = ["core:read", "settings:write", "models:read", "usage:read", "usage:write", "plugins:read", "plugins:write", "credentials:read", "credentials:write", "update:read", "update:write"];
function kw(a, i, r) {
  qo.get(a)?.unmount();
  const o = a.shadowRoot ?? a.attachShadow({ mode: "open" });
  o.replaceChildren();
  const d = ow(r), f = r.stylesheetText?.includes(".ekdp-kit-btn") ? null : aw(o), m = document.createElement("div");
  m.className = `ekd-root ekd-surface ekd-surface-${i}`;
  const g = iw(m, a.ownerDocument, r.colorScheme);
  o.append(d, m), i === "sessions" && a.setAttribute("data-ekdp-thinking-root", "");
  const h = i === "settings" || i.startsWith("settings-") ? sw(Yv(r.host), rw) : null, k = kv.createRoot(m), S = (E) => /* @__PURE__ */ s.jsx(lw, { host: r.host, children: E });
  i === "sessions" ? k.render(S(/* @__PURE__ */ s.jsx(Qk, { host: r.host, initialExtraIds: r.initialExtraIds ?? [], onNativeRestore: r.onNativeRestore ?? (() => r.host.close()) }))) : i === "settings-plugins" ? k.render(S(/* @__PURE__ */ s.jsx(Wg, { host: r.host }))) : k.render(S(/* @__PURE__ */ s.jsx($v, { children: /* @__PURE__ */ s.jsx(kk, { host: r.host }) })));
  let x = !0;
  const w = {
    updateContext: () => {
    },
    unmount: () => {
      x && (x = !1, i === "sessions" && a.removeAttribute("data-ekdp-thinking-root"), g(), k.unmount(), m.remove(), d.remove(), f?.dispose(), qo.get(a) === w && qo.delete(a), h?.());
    }
  };
  return qo.set(a, w), w;
}
function ow(a) {
  if (a.stylesheetText) {
    const r = document.createElement("style");
    return r.textContent = Uv(a.stylesheetText, a.assetBaseURL), r;
  }
  const i = document.createElement("link");
  return i.rel = "stylesheet", i.href = a.stylesheetURL, i;
}
export {
  QS as ALLOWED_SCHEDULER_NOTIFY_EVENTS,
  O0 as DARK_THEME_TOKENS,
  MS as DEFAULT_FAULT_LIMIT,
  RS as DEFAULT_FAULT_WINDOW_MS,
  Sg as KIT_STYLE_ATTRIBUTE,
  M0 as LIGHT_THEME_TOKENS,
  OS as PASSIVE_REFUSAL_CODES,
  zS as PluginFaultBreaker,
  f0 as SANDBOX_ATTR,
  p0 as SANDBOX_CSP,
  K0 as SETTINGS_SLOT_SECTIONS,
  nw as UI_KIT_STYLES,
  T0 as buildSandboxSrcdoc,
  Yv as createCoreTransport,
  dw as createDOMContractState,
  gw as createEntryMountManager,
  Kv as createEventChannel,
  US as createFaultBreaker,
  cw as createNativeHost,
  hw as createPluginRuntime,
  R0 as createSandboxPluginModule,
  mw as createSchemaSettingsModule,
  dy as createUIKit,
  yy as defaultTheme,
  dk as detectSidebarMode,
  xw as dispatchSchedulerNotification,
  B0 as ensureFloatingLayer,
  aw as ensureUIKitStyles,
  bk as evaluateDOMContracts,
  pk as findAccountMenuAnchor,
  uw as findChatHeaderTail,
  mk as findComposerToolbarAnchor,
  Vd as findOfficialSettingsPanel,
  cg as findOfficialSettingsSection,
  ay as findOfficialSettingsTab,
  hk as findProviderFormAnchor,
  ty as findRightPanelContainers,
  Hd as findSessionInfoAside,
  ey as findSessionInfoAvailableContainers,
  fw as findSessionInfoKeepAliveAnchor,
  Gd as findSettingsDialogParts,
  fk as findSidebarFooter,
  ny as findSidebarNewChatButtons,
  pw as findSidebarToggleButton,
  ly as hasActiveSettingsSubpage,
  WS as isOfficialNotificationEnabled,
  ew as isOfficialNotificationSoundEnabled,
  Kd as isOfficialSettingsTabSelected,
  LS as isPassiveRefusal,
  bw as loadPluginModule,
  yw as mountMainAreaSurface,
  C0 as mountSandboxFrame,
  kw as mountSurface,
  vw as pluginEntryPath,
  Ay as renderSchemaSettings,
  ri as resolveOfficialTexts,
  gk as resolveSettingsSlotTarget,
  KS as shouldActivateOnStartup,
  tw as shouldDispatchSchedulerNotification
};
