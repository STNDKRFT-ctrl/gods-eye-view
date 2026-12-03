import { createApplicationControls } from '../app/controls.js';
import { applicationServices } from '../services/application.js';
import { getStandaloneCatalog } from './catalog.js';
import { ISR_HOME_VIEW } from '../isrProfile.js';
export function createStandaloneControls(options) {
  return createApplicationControls({
    catalog: options?.catalog ?? getStandaloneCatalog(),
    // ISR profile: open over Ghana; the title's logo goes back here.
    startView: ISR_HOME_VIEW,
    spotWeatherService: applicationServices.weather,
    ...options,
  });
}
