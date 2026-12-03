import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ISR_HOME_VIEW,
  ISR_SMART_LAYER_EXCLUDED,
  isrSmartLayersHost,
} from './isrProfile.js';
import { bandFor } from './smartLayers/policy.js';

test('ISR home view looks down on Ghana from view band G2', () => {
  assert.ok(ISR_HOME_VIEW.lat > 4.5 && ISR_HOME_VIEW.lat < 11.2);
  assert.ok(ISR_HOME_VIEW.lon > -3.3 && ISR_HOME_VIEW.lon < 1.2);
  assert.equal(bandFor(ISR_HOME_VIEW.height), 2);
});

test('excluded layers read as unavailable; others defer to the host', () => {
  const calls = [];
  const host = {
    available(id) {
      calls.push(id);
      return id === 'flights' ? true : undefined;
    },
    timeCapable: () => 'inner',
  };
  const wrapped = isrSmartLayersHost(host);
  for (const id of ISR_SMART_LAYER_EXCLUDED) {
    assert.equal(wrapped.available(id), false, id);
  }
  assert.deepEqual(calls, [], 'excluded ids never reach the host');
  assert.equal(wrapped.available('flights'), true);
  assert.equal(wrapped.available('local-firms'), undefined);
  assert.equal(wrapped.timeCapable(), 'inner');
});

test('a host with no hooks still gets an available() that excludes', () => {
  const wrapped = isrSmartLayersHost(null);
  assert.equal(wrapped.available('cctv'), false);
  assert.equal(wrapped.available('flights'), undefined);
  assert.equal(wrapped.onEvent, undefined);
});

test('the ISR set keeps fires, flights and weather automatic', () => {
  for (const id of [
    'local-firms',
    'flights',
    'military',
    'satellites',
    'weather-radar',
    'weather-lightning',
    'weather-cyclones',
    'earthquakes',
  ]) {
    assert.equal(ISR_SMART_LAYER_EXCLUDED.has(id), false, id);
  }
});
