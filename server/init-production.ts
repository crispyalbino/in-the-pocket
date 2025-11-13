/**
 * Production initialization script
 * Runs after deployment to populate production database with initial data
 */

import { getLatestVideos } from './youtube.js';
import { db } from './db.js';
import { highlights } from '@shared/schema';

// Parse ISO 8601 duration to seconds
function parseDuration(duration: string): number {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  
  const hours = parseInt(match[1] || '0');
  const minutes = parseInt(match[2] || '0');
  const seconds = parseInt(match[3] || '0');
  
  return hours * 3600 + minutes * 60 + seconds;
}

export async function initProduction() {
  console.log('🚀 Running production initialization...');
  
  // Only run in production
  if (process.env.NODE_ENV !== 'production') {
    console.log('⏭️  Skipping: Not in production environment');
    return;
  }

  try {
    console.log('🎬 Importing YouTube Shorts as highlights...');
    const videos = await getLatestVideos(undefined, 50);
    
    console.log(`Found ${videos.length} videos. Filtering for Shorts (< 60 seconds)...`);
    
    const shorts = videos.filter(video => {
      const durationInSeconds = parseDuration(video.duration);
      return durationInSeconds > 0 && durationInSeconds <= 60;
    });
    
    console.log(`Found ${shorts.length} Shorts to import.`);
    
    let imported = 0;
    for (const short of shorts) {
      // Check if already exists
      const existing = await db.query.highlights.findFirst({
        where: (highlights, { eq }) => eq(highlights.videoId, short.videoId),
      });
      
      if (existing) {
        console.log(`⏭️  Skipping "${short.title}" (already imported)`);
        continue;
      }
      
      await db.insert(highlights).values({
        title: short.title,
        videoId: short.videoId,
        videoUrl: `https://www.youtube.com/watch?v=${short.videoId}`,
        platform: 'youtube',
        duration: parseDuration(short.duration),
        thumbnail: short.thumbnailUrl,
        publishedAt: new Date(short.publishedAt),
        isPinned: imported < 4, // Pin first 4 for home page
      });
      
      imported++;
      console.log(`✅ Imported: "${short.title}" (${parseDuration(short.duration)}s)`);
    }
    
    console.log(`🎉 Production init complete! Added ${imported} new highlights.`);
  } catch (error) {
    console.error('❌ Error during production initialization:', error);
    // Don't fail the deployment if this errors - just log it
  }
}

// This function is called from server/index.ts during production startup
// It can also be run standalone if needed
