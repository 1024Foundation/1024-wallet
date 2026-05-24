/**
 * Freeze helpers shared by the injected provider IIFEs.
 *
 * Exported as a raw JS string so it can be concatenated into the inject
 * bundle before any provider initialisation runs. Two helpers:
 *
 *   defineLocked(target, prop, value) — installs a non-writable,
 *     non-configurable property and freezes the value.
 *   deepFreezeProvider(obj)           — recursively freezes own props.
 *
 * All exports are namespaced under `__w1024Lock` so dApps cannot
 * detect them via enumeration / `Object.keys(window)`.
 */
export const FREEZE_HELPERS_SCRIPT = `
(function() {
  if (window.__w1024Lock) return;

  function deepFreezeProvider(obj, seen) {
    if (!obj || typeof obj !== 'object') return obj;
    if (!seen) { seen = new WeakSet(); }
    if (seen.has(obj)) return obj;
    seen.add(obj);
    var names = Object.getOwnPropertyNames(obj);
    for (var i = 0; i < names.length; i++) {
      var name = names[i];
      try {
        var val = obj[name];
        if (val && typeof val === 'object') {
          deepFreezeProvider(val, seen);
        }
      } catch (e) {}
    }
    try { Object.freeze(obj); } catch (e) {}
    return obj;
  }

  function defineLocked(target, prop, value) {
    try {
      Object.defineProperty(target, prop, {
        value: value,
        writable: false,
        configurable: false,
        enumerable: true,
      });
    } catch (e) {
      // Some dApps (rarely) install a non-configurable accessor first.
      // We log and proceed; provider can still be reached via tenTwentyFour.
      try { console.warn('[1024 Wallet] could not lock window.' + prop, e); } catch (_) {}
    }
  }

  Object.defineProperty(window, '__w1024Lock', {
    value: Object.freeze({
      defineLocked: defineLocked,
      deepFreezeProvider: deepFreezeProvider,
    }),
    writable: false,
    configurable: false,
    enumerable: false,
  });
})();
`;
