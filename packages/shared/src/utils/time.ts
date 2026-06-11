/**
 * Shared Time Utilities
 *
 * Consolidates getRelativeTime (previously inlined in codes.ts).
 */

/**
 * Format a date as a relative time string (e.g. "5m ago", "2d ago").
 */
export function getRelativeTime(date: Date | string): string {
  const now = new Date();
  const diff = now.getTime() - new Date(date).getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString();
}
