/**
 * Show Schedule Utilities
 * Helps optimize YouTube API usage by detecting show hours
 */

export interface ShowWindow {
  isShowDay: boolean;
  isShowHours: boolean;
  isNearShowTime: boolean;
  minutesUntilShow: number | null;
  minutesSinceShowEnded: number | null;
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
  
  // "Near show time" = 30 minutes before to 30 minutes after
  const currentMinutes = hours * 60 + minutes;
  const showStartMinutes = 17 * 60; // 5pm = 1020 minutes
  const showEndMinutes = 20 * 60; // 8pm = 1200 minutes
  
  let minutesUntilShow: number | null = null;
  let minutesSinceShowEnded: number | null = null;
  let isNearShowTime = false;
  
  if (isShowDay) {
    if (currentMinutes < showStartMinutes) {
      minutesUntilShow = showStartMinutes - currentMinutes;
      isNearShowTime = minutesUntilShow <= 30;
    } else if (currentMinutes >= showStartMinutes && currentMinutes < showEndMinutes) {
      isNearShowTime = true;
    } else {
      minutesSinceShowEnded = currentMinutes - showEndMinutes;
      isNearShowTime = minutesSinceShowEnded <= 30;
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
    minutesSinceShowEnded,
  };
}

/**
 * Get optimal polling interval based on show schedule
 * Returns interval in milliseconds
 */
export function getOptimalPollingInterval(): number {
  const window = getShowWindow();
  
  // During show hours: poll every 30 seconds (real-time)
  if (window.isShowHours) {
    return 30 * 1000; // 30s
  }
  
  // Near show time (±30 min): poll every 2 minutes
  if (window.isNearShowTime) {
    return 2 * 60 * 1000; // 2min
  }
  
  // Show day but not near show time: poll every 10 minutes
  if (window.isShowDay) {
    return 10 * 60 * 1000; // 10min
  }
  
  // Not show day: poll every 30 minutes (or disable entirely)
  return 30 * 60 * 1000; // 30min
}

/**
 * Determine if we should skip YouTube API calls entirely
 */
export function shouldSkipYouTubeAPI(): boolean {
  const window = getShowWindow();
  
  // Skip if:
  // 1. Not show day AND more than 12 hours until show
  // 2. Show day but more than 2 hours before show starts
  // 3. Show day but more than 2 hours after show ends
  
  if (!window.isShowDay && window.minutesUntilShow && window.minutesUntilShow > 12 * 60) {
    return true;
  }
  
  if (window.isShowDay && window.minutesUntilShow && window.minutesUntilShow > 120) {
    return true;
  }
  
  if (window.isShowDay && window.minutesSinceShowEnded && window.minutesSinceShowEnded > 120) {
    return true;
  }
  
  return false;
}
