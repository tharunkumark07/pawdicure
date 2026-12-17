import { Pet, RoutineTask, MedicationRecord } from '../types';

export interface LiveTelemetrySnapshot {
  petId: string;
  bpm: number;
  breathingRate: number;
  temperatureC: number;
  oxygenSat: number;
  batteryPercent: number;
  bleRssiDbm: number;
  status: 'Resting' | 'Active' | 'Playful' | 'Sleeping';
  stepsToday: number;
  liveLatitude: number;
  liveLongitude: number;
  geofenceStatus: 'Inside Safe Zone' | 'Near Boundary' | 'Outside Zone';
  lastPingTime: number;
}

export interface WaterFreshnessState {
  lastRefreshedAt: number;
  freshnessPercent: number; // 0 - 100%
  hoursSinceRefresh: number;
  minutesSinceRefresh: number;
  status: 'Pristine' | 'Good' | 'Needs Refresh' | 'Stale';
  color: string;
}

/**
 * Calculates live water bowl freshness decaying over a 16-hour cycle.
 */
export function calculateWaterFreshness(lastRefreshedAt: number): WaterFreshnessState {
  const now = Date.now();
  const diffMs = Math.max(0, now - lastRefreshedAt);
  const totalMinutes = Math.floor(diffMs / (1000 * 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  // Max fresh window = 12 hours (720 minutes). After 12h, freshness hits low.
  const maxMinutes = 12 * 60;
  const rawPercent = Math.max(0, 100 - (totalMinutes / maxMinutes) * 100);
  const freshnessPercent = Math.round(rawPercent);

  let status: WaterFreshnessState['status'] = 'Pristine';
  let color = '#0D9488'; // Teal

  if (freshnessPercent >= 80) {
    status = 'Pristine';
    color = '#0D9488';
  } else if (freshnessPercent >= 50) {
    status = 'Good';
    color = '#3B82F6'; // Blue
  } else if (freshnessPercent >= 20) {
    status = 'Needs Refresh';
    color = '#F59E0B'; // Amber
  } else {
    status = 'Stale';
    color = '#EF4444'; // Red
  }

  return {
    lastRefreshedAt,
    freshnessPercent,
    hoursSinceRefresh: hours,
    minutesSinceRefresh: minutes,
    status,
    color,
  };
}

/**
 * Live dynamic relative time formatter (e.g., "Just now", "2m ago", "3h ago", "Due in 15m")
 */
export function formatLiveRelativeTime(timestamp: number | string | Date): string {
  const timeMs = typeof timestamp === 'number' ? timestamp : new Date(timestamp).getTime();
  if (isNaN(timeMs)) return '';

  const now = Date.now();
  const diffMs = now - timeMs;

  if (diffMs >= 0) {
    // Past time
    const diffSec = Math.floor(diffMs / 1000);
    if (diffSec < 45) return 'Just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays}d ago`;
  } else {
    // Future time
    const futureSec = Math.floor(Math.abs(diffMs) / 1000);
    const futureMin = Math.floor(futureSec / 60);
    if (futureMin < 60) return `In ${futureMin}m`;
    const futureHours = Math.floor(futureMin / 60);
    if (futureHours < 24) return `In ${futureHours}h`;
    const futureDays = Math.floor(futureHours / 24);
    return `In ${futureDays}d`;
  }
}

/**
 * Returns formatted countdown MM:SS or HH:MM:SS to a target timestamp
 */
export function formatCountdown(targetMs: number): string {
  const now = Date.now();
  const diffMs = Math.max(0, targetMs - now);

  const totalSecs = Math.floor(diffMs / 1000);
  const hours = Math.floor(totalSecs / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  const secs = totalSecs % 60;

  if (hours > 0) {
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Computes exact milliseconds remaining until midnight today in local time
 */
export function getMsUntilMidnight(): number {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return Math.max(0, midnight.getTime() - now.getTime());
}
