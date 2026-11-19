/**
 * Format seconds into a human-readable duration string.
 * e.g. 3661 -> "1h 1m", 45 -> "0m 45s"
 */
export function formatDuration(totalSeconds: number): string {
  if (!totalSeconds || totalSeconds <= 0) return '0m';
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

/**
 * Format seconds into mm:ss for the overlay counter display.
 */
export function formatTimer(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Format a date string (YYYY-MM-DD) to a short display format.
 */
export function formatDateShort(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const date = new Date(year, month, day);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Get a Date formatted as YYYY-MM-DD in local timezone (never UTC!).
 */
export function getLocalDateStr(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Get today's date as YYYY-MM-DD in local timezone.
 */
export function getTodayStr(): string {
  return getLocalDateStr(new Date());
}

/**
 * Get a date string N days ago in local timezone.
 */
export function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return getLocalDateStr(d);
}

/**
 * Get the app display name from package name.
 */
export function appDisplayName(appName: string): string {
  const names: Record<string, string> = {
    instagram: 'Instagram',
    facebook: 'Facebook',
    youtube: 'YouTube Shorts',
    'com.instagram.android': 'Instagram',
    'com.facebook.katana': 'Facebook',
    'com.google.android.youtube': 'YouTube Shorts',
  };
  return names[appName] || appName;
}

/**
 * Generate a share text summary.
 */
export function generateShareText(reels: number, seconds: number): string {
  const duration = formatDuration(seconds);
  return `I watched ${reels} reels/shorts today and spent ${duration} scrolling. Tracked with Brainuse!`;
}
