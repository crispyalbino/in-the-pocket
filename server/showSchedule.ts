/**
 * Show Schedule Utilities - Server Side
 * Manages YouTube API call caching with 30-minute intervals
 */

export interface ShowWindow {
  isShowDay: boolean;
  isShowHours: boolean;
  isNearShowTime: boolean;
  minutesUntilShow: number | null;
}

/**
 * In-memory cache for YouTube API responses
 * Prevents excessive API calls within 30-minute window
 */
let lastYouTubeAPICheck: number | null = null;
const CACHE_DURATION_MS = 30 * 60 * 1000; // 30 minutes

/**
 * Show schedule: Every Monday, 5pm-8pm Pacific Time
 */
export function getShowWindow(): ShowWindow {
  const now = new Date();
  
  // Get Pacific Time components using Intl.DateTimeFormat
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  });
  
  const parts = formatter.formatToParts(now);
  const dayOfWeekStr = parts.find(p => p.type === 'weekday')?.value || '';
  const hours = parseInt(parts.find(p => p.type === 'hour')?.value || '0');
  const minutes = parseInt(parts.find(p => p.type === 'minute')?.value || '0');
  
  // Convert weekday string to number (0 = Sunday, 1 = Monday)
  const dayMap: Record<string, number> = {
    'Sun': 0, 'Mon': 1, 'Tue': 2, 'Wed': 3, 'Thu': 4, 'Fri': 5, 'Sat': 6
  };
  const dayOfWeek = dayMap[dayOfWeekStr] ?? 0;
  
  const isShowDay = dayOfWeek === 1; // Monday
  const isShowHours = isShowDay && hours >= 17 && hours < 20; // 5pm-8pm PT
  
  // "Near show time" = 2 hours before to 2 hours after
  const currentMinutes = hours * 60 + minutes;
  const showStartMinutes = 17 * 60; // 5pm = 1020 minutes
  const showEndMinutes = 20 * 60; // 8pm = 1200 minutes
  
  let minutesUntilShow: number | null = null;
  let isNearShowTime = false;
  
  if (isShowDay) {
    if (currentMinutes < showStartMinutes) {
      minutesUntilShow = showStartMinutes - currentMinutes;
      isNearShowTime = minutesUntilShow <= 120; // Within 2 hours before
    } else if (currentMinutes >= showStartMinutes && currentMinutes < showEndMinutes) {
      isNearShowTime = true;
    } else {
      const minutesSinceShowEnded = currentMinutes - showEndMinutes;
      isNearShowTime = minutesSinceShowEnded <= 120; // Within 2 hours after
    }
  } else {
    // Calculate minutes until next Monday 5pm PT
    const daysUntilMonday = (1 - dayOfWeek + 7) % 7 || 7;
    const hoursUntilMonday = daysUntilMonday * 24;
    const currentTotalMinutes = hours * 60 + minutes;
    const showStartAtMonday = 17 * 60; // 5pm
    
    minutesUntilShow = (hoursUntilMonday * 60) - currentTotalMinutes + showStartAtMonday;
  }
  
  return {
    isShowDay,
    isShowHours,
    isNearShowTime,
    minutesUntilShow,
  };
}

/**
 * Check if we should use cached data instead of making a fresh YouTube API call
 * Uses 30-minute cache globally (now that billing is enabled)
 */
export function shouldUseCachedData(): boolean {
  const now = Date.now();
  
  // No cache yet - need to check
  if (lastYouTubeAPICheck === null) {
    return false;
  }
  
  // Check if cache is still valid (less than 30 minutes old)
  const timeSinceLastCheck = now - lastYouTubeAPICheck;
  return timeSinceLastCheck < CACHE_DURATION_MS;
}

/**
 * Mark that we just made a YouTube API call
 */
export function markYouTubeAPICheck(): void {
  lastYouTubeAPICheck = Date.now();
}

/**
 * Legacy function for backward compatibility
 * Now always returns false since we use cache-based throttling
 * @deprecated Use shouldUseCachedData() instead
 */
export function shouldSkipYouTubeAPI(): boolean {
  return false;
}
