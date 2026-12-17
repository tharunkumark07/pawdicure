import { useState, useEffect } from 'react';
import {
  atmosphereService,
  AtmosphereState,
  AtmosphereMode,
  AtmospherePeriod,
  WeatherOverride,
} from '../lib/atmosphereService';

export function useAtmosphere(): AtmosphereState & {
  setMode: (mode: AtmosphereMode) => void;
  refreshWeather: () => void;
  setWeatherOverride: (override: WeatherOverride) => void;
  toggleRain: () => void;
} {
  const [state, setState] = useState<AtmosphereState>(() => atmosphereService.getState());

  useEffect(() => {
    const unsubscribe = atmosphereService.subscribe((newState) => {
      setState(newState);
    });
    return unsubscribe;
  }, []);

  return {
    ...state,
    setMode: (mode: AtmosphereMode) => atmosphereService.setMode(mode),
    refreshWeather: () => atmosphereService.fetchLiveWeather(),
    setWeatherOverride: (override: WeatherOverride) => atmosphereService.setWeatherOverride(override),
    toggleRain: () => atmosphereService.toggleRain(),
  };
}
