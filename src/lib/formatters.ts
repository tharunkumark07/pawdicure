/**
 * Centralized formatting and safe fallback utilities for PAWdiCURE.
 * Prevents NaN, undefined, null, [object Object], broken dates, and invalid values in UI.
 */

export function safeNumber(val: any, fallback: number = 0): number {
  if (val === null || val === undefined || val === '') return fallback;
  const num = typeof val === 'number' ? val : Number(val);
  return Number.isFinite(num) ? num : fallback;
}

export function safeString(val: any, fallback: string = ''): string {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'object') return fallback;
  const str = String(val).trim();
  return str === '[object Object]' || str === 'null' || str === 'undefined' ? fallback : str;
}

export function formatPoints(val: any): string {
  const num = safeNumber(val, 0);
  return num.toLocaleString('en-US');
}

export function formatXP(val: any): string {
  const num = safeNumber(val, 0);
  return `${num.toLocaleString('en-US')} XP`;
}

export function formatWeight(val: any, species?: string): string {
  const num = safeNumber(val, species?.toLowerCase() === 'cat' ? 4.5 : 18.0);
  return `${num.toFixed(1)} kg`;
}

export function safePercent(val: any, fallback: number = 0): number {
  const num = safeNumber(val, fallback);
  return Math.min(100, Math.max(0, Math.round(num)));
}

export function safeArray<T>(val: any): T[] {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === 'object') return Object.values(val);
  return [];
}

export function safeDate(val: any, fallback: string = 'Today'): string {
  if (!val) return fallback;
  try {
    const d = new Date(val);
    if (isNaN(d.getTime())) return safeString(val, fallback);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return fallback;
  }
}

export function formatTimeAgo(dateVal: any, fallback: string = 'Just now'): string {
  if (!dateVal) return fallback;
  try {
    const date = new Date(dateVal);
    if (isNaN(date.getTime())) return safeString(dateVal, fallback);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    if (diffMs < 0) return 'Just now';
    const diffSec = Math.floor(diffMs / 1000);
    if (diffSec < 60) return 'Just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    const diffDay = Math.floor(diffHr / 24);
    if (diffDay < 7) return `${diffDay}d ago`;
    return safeDate(dateVal, fallback);
  } catch {
    return fallback;
  }
}

export function truncateText(text: any, maxLength: number = 30): string {
  const str = safeString(text, '');
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + '…';
}

export function isValidImageUrl(url: any): boolean {
  if (!url || typeof url !== 'string') return false;
  const clean = url.trim();
  if (!clean || clean === 'null' || clean === 'undefined' || clean === 'none') return false;
  return clean.startsWith('http://') || clean.startsWith('https://') || clean.startsWith('data:image/') || clean.startsWith('blob:') || clean.startsWith('/');
}
