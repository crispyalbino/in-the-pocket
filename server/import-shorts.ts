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

async function importShorts() {
  console.log('🎬 Fetching YouTube videos...');
  const videos = await getLatestVideos(undefined, 50);
  
  console.log(`Found ${videos.length} videos. Filtering for Shorts (< 60 seconds)...`);
  
  const shorts = videos.filter(video => {
    const durationInSeconds = parseDuration(video.duration);
    return durationInSeconds > 0 && durationInSeconds <= 60;
  });
  
  console.log(`Found ${shorts.length} Shorts to import.`);
  
  let imported = 0;
  for (const short of shorts) {
    const slug = `short-${short.videoId}`;
    
    // Check if already exists
    const existing = await db.query.highlights.findFirst({
      where: (highlights, { eq }) => eq(highlights.videoId, short.videoId),
    });
    
    if (existing) {
      console.log(`⏭️  Skipping "${short.title}" (already imported)`);
      continue;
    }
    
    await db.insert(highlights).values({
      slug,
      title: short.title,
      description: short.description,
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
  
  console.log(`\n🎉 Import complete! Added ${imported} new Shorts as highlights.`);
}

importShorts()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Error importing Shorts:', error);
    process.exit(1);
  });
