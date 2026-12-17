/**
 * PAWdiCURE Atmospheric Time & Weather Synchronization Service
 * 
 * Synchronizes the app background and visual themes with real-time clock and live weather:
 * - Morning (05:00 - 11:59): Morning Sunshine 🌅
 * - Afternoon (12:00 - 16:59): Afternoon Bright Sun ☀️
 * - Evening (17:00 - 20:59): Evening Sunset 🌇
 * - Night (21:00 - 04:59): Scenery of Night 🌙
 * 
 * Supports instant interactive manual overrides so the user can test/preview sceneries ASAP.
 */

import { safeStorage } from './safeStorage';

export type AtmospherePeriod = 'morning' | 'afternoon' | 'sunset' | 'night';
export type AtmosphereMode = 'auto' | AtmospherePeriod;

export interface WeatherData {
  tempF: number;
  tempC: number;
  condition: string;
  icon: string;
  isDay: boolean;
  city?: string;
  isRaining: boolean;
}

export type WeatherOverride = 'auto' | 'sunny' | 'rain' | 'cloudy';

export interface AtmosphereState {
  period: AtmospherePeriod;
  mode: AtmosphereMode;
  weatherOverride: WeatherOverride;
  timeString: string;
  weather: WeatherData;
  isAuto: boolean;
  isRaining: boolean;
}

const STORAGE_KEY = 'pawdicure_atmosphere_mode';
const WEATHER_OVERRIDE_KEY = 'pawdicure_weather_override';

/**
 * Maps current hour to time-of-day period:
 * 05:00 - 11:59: morning
 * 12:00 - 16:59: afternoon
 * 17:00 - 20:59: sunset (evening)
 * 21:00 - 04:59: night
 */
export function getPeriodFromHour(hour: number): AtmospherePeriod {
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'sunset';
  return 'night';
}

export function getCurrentLocalPeriod(): AtmospherePeriod {
  const hour = new Date().getHours();
  return getPeriodFromHour(hour);
}

// Default fallback weather
const DEFAULT_WEATHER: WeatherData = {
  tempF: 72,
  tempC: 22,
  condition: 'Bright & Sunny',
  icon: '☀️',
  isDay: true,
  city: 'Local',
  isRaining: false,
};

// Weather code mapping from WMO Weather Interpretation Codes
function mapWmoCode(code: number, isDay: boolean): { condition: string; icon: string; isRaining: boolean } {
  const isRain = (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95;
  if (code === 0) return { condition: isDay ? 'Bright & Sunny' : 'Clear Sky', icon: isDay ? '☀️' : '🌙', isRaining: false };
  if (code === 1 || code === 2) return { condition: isDay ? 'Partly Sunny' : 'Partly Cloudy', icon: isDay ? '🌤️' : '☁️', isRaining: false };
  if (code === 3) return { condition: 'Overcast Clouds', icon: '☁️', isRaining: false };
  if (code >= 45 && code <= 48) return { condition: 'Misty / Foggy', icon: '🌫️', isRaining: false };
  if (code >= 51 && code <= 55) return { condition: 'Light Drizzle', icon: '🌦️', isRaining: true };
  if (code >= 61 && code <= 67) return { condition: 'Gentle Rain', icon: '🌧️', isRaining: true };
  if (code >= 71 && code <= 77) return { condition: 'Light Snow', icon: '❄️', isRaining: false };
  if (code >= 80 && code <= 82) return { condition: 'Passing Showers', icon: '🌧️', isRaining: true };
  if (code >= 95) return { condition: 'Thunderstorm', icon: '⛈️', isRaining: true };
  return { condition: isDay ? 'Fair Weather' : 'Clear Night', icon: isDay ? '☀️' : '🌙', isRaining: isRain };
}

class AtmosphereManager {
  private mode: AtmosphereMode = 'auto';
  private weatherOverride: WeatherOverride = 'auto';
  private weather: WeatherData = DEFAULT_WEATHER;
  private listeners: Set<(state: AtmosphereState) => void> = new Set();
  private timerId: any = null;

  constructor() {
    // Restore saved mode if present
    const saved = safeStorage.getItem(STORAGE_KEY) as AtmosphereMode | null;
    if (saved && ['auto', 'morning', 'afternoon', 'sunset', 'night'].includes(saved)) {
      this.mode = saved;
    }

    const savedOverride = safeStorage.getItem(WEATHER_OVERRIDE_KEY) as WeatherOverride | null;
    if (savedOverride && ['auto', 'sunny', 'rain', 'cloudy'].includes(savedOverride)) {
      this.weatherOverride = savedOverride;
    }

    // Start clock timer
    if (typeof window !== 'undefined') {
      this.startTimer();
      // Fetch initial live weather in background
      this.fetchLiveWeather();
    }
  }

  public getActivePeriod(): AtmospherePeriod {
    if (this.mode !== 'auto') {
      return this.mode;
    }
    return getCurrentLocalPeriod();
  }

  public getEffectiveWeather(): WeatherData {
    const period = this.getActivePeriod();
    const isDay = period === 'morning' || period === 'afternoon';

    if (this.weatherOverride === 'rain') {
      return {
        tempF: 62,
        tempC: 17,
        condition: 'Gentle Rain',
        icon: '🌧️',
        isDay,
        city: this.weather.city || 'Local',
        isRaining: true,
      };
    }
    if (this.weatherOverride === 'sunny') {
      return {
        tempF: 75,
        tempC: 24,
        condition: 'Bright & Sunny',
        icon: isDay ? '☀️' : '🌙',
        isDay,
        city: this.weather.city || 'Local',
        isRaining: false,
      };
    }
    if (this.weatherOverride === 'cloudy') {
      return {
        tempF: 68,
        tempC: 20,
        condition: 'Scattered Clouds',
        icon: '⛅',
        isDay,
        city: this.weather.city || 'Local',
        isRaining: false,
      };
    }
    return this.weather;
  }

  public getState(): AtmosphereState {
    const period = this.getActivePeriod();
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const effectiveWeather = this.getEffectiveWeather();

    return {
      period,
      mode: this.mode,
      weatherOverride: this.weatherOverride,
      timeString,
      weather: effectiveWeather,
      isAuto: this.mode === 'auto',
      isRaining: effectiveWeather.isRaining,
    };
  }

  public setMode(mode: AtmosphereMode) {
    this.mode = mode;
    safeStorage.setItem(STORAGE_KEY, mode);
    this.notify();

    // Dispatch global custom event
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('pawdicure-atmosphere-changed', {
          detail: this.getState(),
        })
      );
    }
  }

  public setWeatherOverride(override: WeatherOverride) {
    this.weatherOverride = override;
    safeStorage.setItem(WEATHER_OVERRIDE_KEY, override);
    this.notify();

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('pawdicure-atmosphere-changed', {
          detail: this.getState(),
        })
      );
    }
  }

  public toggleRain() {
    const next: WeatherOverride = this.weatherOverride === 'rain' ? 'sunny' : 'rain';
    this.setWeatherOverride(next);
  }

  public subscribe(callback: (state: AtmosphereState) => void): () => void {
    this.listeners.add(callback);
    callback(this.getState());
    return () => {
      this.listeners.delete(callback);
    };
  }

  private notify() {
    const state = this.getState();
    this.listeners.forEach((cb) => {
      try {
        cb(state);
      } catch (e) {
        console.error('Atmosphere listener error:', e);
      }
    });
  }

  private startTimer() {
    if (this.timerId) clearInterval(this.timerId);
    // Update every 30 seconds to track clock changes smoothly
    this.timerId = setInterval(() => {
      this.notify();
    }, 30000);
  }

  public async fetchLiveWeather() {
    try {
      let lat = 37.7749;
      let lon = -122.4194;

      if (typeof navigator !== 'undefined' && 'geolocation' in navigator) {
        try {
          const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              timeout: 4000,
              maximumAge: 600000,
            });
          });
          lat = pos.coords.latitude;
          lon = pos.coords.longitude;
        } catch {
          // Geolocation unavailable or timeout, use timezone estimation
        }
      }

      // Fetch live weather from Open-Meteo
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&current=temperature_2m,weather_code,is_day&temperature_unit=fahrenheit`
      );

      if (res.ok) {
        const data = await res.json();
        const current = data.current;
        if (current) {
          const tempF = Math.round(current.temperature_2m);
          const tempC = Math.round(((tempF - 32) * 5) / 9);
          const isDay = current.is_day === 1;
          const { condition, icon, isRaining } = mapWmoCode(current.weather_code, isDay);

          this.weather = {
            tempF,
            tempC,
            condition,
            icon,
            isDay,
            isRaining,
          };
          this.notify();
        }
      }
    } catch {
      // Safe fallback weather
      const hour = new Date().getHours();
      const isNight = hour >= 21 || hour < 5;
      this.weather = {
        tempF: isNight ? 64 : 74,
        tempC: isNight ? 18 : 23,
        condition: isNight ? 'Starlit Night' : 'Bright & Sunny',
        icon: isNight ? '🌙' : '☀️',
        isDay: !isNight,
        isRaining: false,
      };
      this.notify();
    }
  }
}

export const atmosphereService = new AtmosphereManager();
