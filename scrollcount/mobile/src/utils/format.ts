/**
 * Format seconds into a human-readable duration string.
 * e.g. 3661 -> "1h 1m", 45 -> "0m 45s"
 */
export function formatDuration(totalSeconds: number): string {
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
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Get today's date as YYYY-MM-DD in local timezone.
 */
export function getTodayStr(): string {
  const now = new Date();
  return now.toISOString().split('T')[0];
}

/**
 * Get a date string N days ago.
 */
export function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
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
  return `I watched ${reels} reels/shorts today and spent ${duration} scrolling. Tracked with ScrollCount!`;
}
