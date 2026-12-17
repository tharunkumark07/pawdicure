/**
 * Utility functions for safe string formatting and text normalization
 */
export function safeString(val: any, fallback: string = ''): string {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string') return val.trim() ? val : fallback;
  return String(val);
}

export function formatWeight(weight: number | undefined | null, unit: string = 'kg'): string {
  if (weight === undefined || weight === null || isNaN(weight)) return `0 ${unit}`;
  return `${weight.toFixed(1)} ${unit}`;
}

export function formatBpm(bpm: number | undefined | null): string {
  if (!bpm || isNaN(bpm)) return '-- BPM';
  return `${Math.round(bpm)} BPM`;
}
