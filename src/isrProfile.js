/**
 * ISR monitoring profile for this fork (STNDKRFT-ctrl/gods-eye-view).
 *
 * Kept in one module so the fork's changes to upstream files stay a few
 * lines each, and pulling upstream updates stays easy.
 */

/**
 * The globe opens looking down on Ghana instead of guessing a home country
 * from the browser's time zone (UTC zones such as Atlantic/Reykjavik and
 * Africa/Accra cannot be told apart). 1,500 km sits in view band G2
 * (800-2,400 km), where Smart Layers starts active fires, flights, military
 * aircraft, weather and earthquakes.
 */
export const ISR_HOME_VIEW = Object.freeze({
  lon: -1.03,
  lat: 7.95,
  height: 1_500_000,
});

/**
 * Layers Smart Layers never switches on by itself in the ISR profile.
 * Each stays in Data Layers for a manual switch-on.
 *
 * - ais-live-vessels: ship traffic
 * - cctv: city traffic cameras
 * - transit, rail, traffic: urban transport and simulated road traffic
 * - fire-perimeters: US-only (WFIGS/NIFC) wildfire outlines; NASA FIRMS
 *   hotspots (`local-firms`) cover Ghana and stay automatic
 * - bikeshare: never automatic upstream; listed for completeness
 */
export const ISR_SMART_LAYER_EXCLUDED = Object.freeze(
  new Set([
    'ais-live-vessels',
    'cctv',
    'transit',
    'rail',
    'traffic',
    'fire-perimeters',
    'bikeshare',
  ]),
);

/**
 * Wrap a Smart Layers host so the excluded layers read as unavailable.
 * Every other hook passes through to the original host unchanged.
 *
 * @param {object|null|undefined} host
 * @param {ReadonlySet<string>} [excluded]
 * @returns {object}
 */
export function isrSmartLayersHost(host, excluded = ISR_SMART_LAYER_EXCLUDED) {
  const target = host && typeof host === 'object' ? host : {};
  return new Proxy(target, {
    get(object, prop) {
      if (prop === 'available') {
        const inner = object.available;
        return (layerId) => {
          if (excluded.has(layerId)) return false;
          return typeof inner === 'function'
            ? inner.call(object, layerId)
            : undefined;
        };
      }
      const value = Reflect.get(object, prop, object);
      return typeof value === 'function' ? value.bind(object) : value;
    },
    has(object, prop) {
      return prop === 'available' || Reflect.has(object, prop);
    },
  });
}
