/**
 * Production initialization script
 * Runs after deployment to populate production database with all data
 * Syncs: Episodes, Highlights, Hosts, Sponsors, Events
 */

import { getLatestVideos } from './youtube.js';
import { db } from './db.js';
import { highlights, episodes, people, sponsors } from '@shared/schema';
import { eq } from 'drizzle-orm';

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
    // 1. Import Episodes from YouTube
    console.log('\n📺 Importing Episodes from YouTube...');
    const videos = await getLatestVideos(undefined, 50);
    
    let episodesImported = 0;
    for (const video of videos) {
      const existing = await db.query.episodes.findFirst({
        where: (episodes, { eq }) => eq(episodes.videoId, video.videoId),
      });
      
      if (existing) {
        continue;
      }
      
      await db.insert(episodes).values({
        slug: `youtube-${video.videoId}`,
        title: video.title,
        description: video.description,
        videoId: video.videoId,
        videoUrl: `https://www.youtube.com/watch?v=${video.videoId}`,
        platform: 'youtube',
        duration: parseDuration(video.duration),
        thumbnail: video.thumbnailUrl,
        viewCount: video.viewCount,
        publishedAt: new Date(video.publishedAt),
      });
      
      episodesImported++;
    }
    console.log(`✅ Imported ${episodesImported} episodes`);
    
    // 2. Import Highlights (Shorts under 60 seconds)
    console.log('\n🎬 Importing Highlights (YouTube Shorts)...');
    const shorts = videos.filter(video => {
      const durationInSeconds = parseDuration(video.duration);
      return durationInSeconds > 0 && durationInSeconds <= 60;
    });
    
    let highlightsImported = 0;
    for (const short of shorts) {
      const existing = await db.query.highlights.findFirst({
        where: (highlights, { eq }) => eq(highlights.videoId, short.videoId),
      });
      
      if (existing) {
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
        isPinned: highlightsImported < 4,
      });
      
      highlightsImported++;
    }
    console.log(`✅ Imported ${highlightsImported} highlights`);
    
    // 3. Sync Hosts/People Data
    console.log('\n👥 Syncing Hosts data...');
    const hostsList = [
      {
        slug: 'dorothea-taylor',
        role: 'HOST',
        name: 'Dorothea Taylor',
        bio: 'Known worldwide as the "Godmother of Drumming," Dorothea Taylor is a lifelong musician and educator with five decades behind the kit. Featured by Drumeo, Modern Drummer, and countless viral clips, she proves that groove, precision, and passion have no age limit — inspiring new drummers daily.',
        order: 1,
        photo: '/assets/hosts/dorothea-taylor.png',
        endorsements: ['Paiste', 'Evans', 'Promark', 'Tamburo'],
        links: {
          instagram: 'https://instagram.com/taylor.dorothea',
          tiktok: 'https://tiktok.com/@taylor.dorothea',
          youtube: 'https://youtube.com/@dtdrummerlady',
          drumeo: 'https://drumeo.com/affiliate/dorothea-taylor?oid=78&affid=24'
        }
      },
      {
        slug: 'jaime-gehly',
        role: 'HOST',
        name: 'Jaime Gehly',
        bio: 'Jaime Gehly is a professional drummer, educator, and creator based in Malibu, CA. His session work includes artists like Santana, Slash, Fergie, Beth Hart, Rob Thomas, Ellis Hall, Julian Lennon, Glenn Hughes, Dilana Smith, and Heart. Jaime fuses world-class playing with modern livestreaming. As creator of Drummer\'s Diary and founder of SAA, he\'s redefining what it means to be a pro drummer in the digital era. Jaime hosts the Thursday Night Drum Circle every Thursday at 5pm PT on TikTok at www.drummersdiary.com.',
        order: 2,
        photo: '/assets/hosts/jaime-gehly.png',
        endorsements: ['Zildjian'],
        links: {
          website: 'https://www.drummersdiary.com/',
          discord: 'https://discord.streamingartistagency.com/',
          instagram: 'https://instagram.com/drummers_diary',
          tiktok: 'https://tiktok.com/@drummersdiary',
          youtube: 'https://youtube.com/@drummersdiary'
        }
      },
      {
        slug: 'darren-cohen',
        role: 'HOST',
        name: 'Darren Cohen',
        bio: 'Darren Cohen is a former radio host (Clear Channel Radio) who started learning drums at 48. Known as "The Student," Darren connects with the average player through education, budget-friendly gear advice, and relatable topics. With advanced talk show and interview experience, he brings a unique perspective to In The Pocket — proving it\'s never too old to drum.',
        order: 3,
        photo: '/assets/hosts/darren-cohen.png',
        endorsements: [],
        links: {
          instagram: 'https://instagram.com/nevertoooldtodrum',
          tiktok: 'https://tiktok.com/@nevertoooldtodrum',
          youtube: 'https://youtube.com/@learningthedrumsat48'
        }
      }
    ];
    
    let hostsUpdated = 0;
    for (const host of hostsList) {
      const existing = await db.query.people.findFirst({
        where: (people, { eq }) => eq(people.slug, host.slug),
      });
      
      if (existing) {
        await db.update(people)
          .set({
            name: host.name,
            bio: host.bio,
            role: host.role,
            order: host.order,
            photo: host.photo,
            endorsements: host.endorsements,
            links: host.links,
          })
          .where(eq(people.slug, host.slug));
      } else {
        await db.insert(people).values(host);
      }
      hostsUpdated++;
    }
    console.log(`✅ Synced ${hostsUpdated} hosts`);
    
    // 4. Sync Sponsors Data
    console.log('\n💰 Syncing Sponsors data...');
    const sponsorsList = [
      {
        name: 'Zildjian',
        tier: 'title',
        logo: '/assets/sponsors/zildjian-logo.png',
        url: 'https://zildjian.com',
        blurb: 'The world\'s leading cymbal manufacturer, trusted by drummers for nearly 400 years.',
        order: 1,
        active: true,
      },
      {
        name: 'Drumeo',
        tier: 'gold',
        logo: '/assets/sponsors/drumeo-logo.png',
        url: 'https://drumeo.com/affiliate/dorothea-taylor?oid=78&affid=24',
        blurb: 'The world\'s largest online drum lessons platform with courses from the best drummers on the planet.',
        order: 2,
        active: true,
      },
      {
        name: 'Streaming Artist Agency',
        tier: 'gold',
        logo: '/assets/sponsors/saa-logo.png',
        url: 'https://streamingartistagency.com',
        blurb: 'The leading Official TikTok Creator Network for drummers and musicians. Get coaching, accountability, and opportunities to grow your live presence.',
        order: 3,
        active: true,
      },
    ];
    
    let sponsorsUpdated = 0;
    for (const sponsor of sponsorsList) {
      const existing = await db.query.sponsors.findFirst({
        where: (sponsors, { eq }) => eq(sponsors.name, sponsor.name),
      });
      
      if (existing) {
        await db.update(sponsors)
          .set({
            tier: sponsor.tier,
            logo: sponsor.logo,
            url: sponsor.url,
            blurb: sponsor.blurb,
            order: sponsor.order,
            active: sponsor.active,
          })
          .where(eq(sponsors.name, sponsor.name));
      } else {
        await db.insert(sponsors).values(sponsor);
      }
      sponsorsUpdated++;
    }
    console.log(`✅ Synced ${sponsorsUpdated} sponsors`);
    
    console.log('\n🎉 Production initialization complete!');
    console.log(`Summary: ${episodesImported} episodes, ${highlightsImported} highlights, ${hostsUpdated} hosts, ${sponsorsUpdated} sponsors`);
    
  } catch (error) {
    console.error('❌ Error during production initialization:', error);
    // Don't fail the deployment if this errors - just log it
  }
}

// This function is called from server/index.ts during production startup
// It can also be run standalone if needed
