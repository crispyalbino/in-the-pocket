/**
 * Extracts TikTok video ID from a URL
 * Supports formats like:
 * - https://www.tiktok.com/@username/video/1234567890
 * - https://vm.tiktok.com/ABC123/
 */
export function extractTikTokVideoId(url: string): string | null {
  try {
    // Standard TikTok video URL pattern
    const standardMatch = url.match(/\/video\/(\d+)/);
    if (standardMatch) {
      return standardMatch[1];
    }

    // Short link format (vm.tiktok.com) - these need to be resolved server-side
    // For now, return null and we'll handle manually
    if (url.includes('vm.tiktok.com')) {
      return null;
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Validates if a string looks like a TikTok video ID
 */
export function isValidTikTokId(id: string): boolean {
  return /^\d{19}$/.test(id);
}
