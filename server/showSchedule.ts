/**
 * Show Schedule Utilities - Server Side
 * Optimizes YouTube API usage by detecting show hours
 */

export interface ShowWindow {
  isShowDay: boolean;
  isShowHours: boolean;
  isNearShowTime: boolean;
  minutesUntilShow: number | null;
}

/**
 * Show schedule: Every Wednesday, 5pm-8pm Pacific Time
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
  
  // Convert weekday string to number (0 = Sunday, 3 = Wednesday)
  const dayMap: Record<string, number> = {
    'Sun': 0, 'Mon': 1, 'Tue': 2, 'Wed': 3, 'Thu': 4, 'Fri': 5, 'Sat': 6
  };
  const dayOfWeek = dayMap[dayOfWeekStr] ?? 0;
  
  const isShowDay = dayOfWeek === 3; // Wednesday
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
    // Calculate minutes until next Wednesday 5pm PT
    const daysUntilWednesday = (3 - dayOfWeek + 7) % 7 || 7;
    const hoursUntilWednesday = daysUntilWednesday * 24;
    const currentTotalMinutes = hours * 60 + minutes;
    const showStartAtWednesday = 17 * 60; // 5pm
    
    minutesUntilShow = (hoursUntilWednesday * 60) - currentTotalMinutes + showStartAtWednesday;
  }
  
  return {
    isShowDay,
    isShowHours,
    isNearShowTime,
    minutesUntilShow,
  };
}

/**
 * Determine if we should skip YouTube API calls entirely
 * Skip if not near show time to save quota
 */
export function shouldSkipYouTubeAPI(): boolean {
  const window = getShowWindow();
  
  // Always check during show hours or near show time
  if (window.isShowHours || window.isNearShowTime) {
    return false;
  }
  
  // Skip if far from show time
  return true;
}
