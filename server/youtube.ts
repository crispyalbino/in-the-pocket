import { getYouTubeClient } from './services/youtubeAuth';

export interface YouTubeLiveStatus {
  isLive: boolean;
  viewerCount: number;
  videoId: string | null;
  title?: string;
  thumbnailUrl?: string;
  scheduledStartTime?: string;
}

export interface YouTubeVideo {
  videoId: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  publishedAt: string;
  viewCount: number;
  duration: string;
}

export async function checkLiveStatus(channelId?: string): Promise<YouTubeLiveStatus> {
  try {
    const youtube = await getYouTubeClient();
    
    // With API key auth, we must have a channelId
    if (!channelId) {
      channelId = 'UCCFXkCAexT-PL72qOzT_k3w'; // Default to In The Pocket channel
    }
    const targetChannelId = channelId;

    // Search for live broadcasts
    const searchResponse = await youtube.search.list({
      part: ['snippet'],
      channelId: targetChannelId,
      eventType: 'live',
      type: ['video'],
      maxResults: 1,
    });

    if (searchResponse.data.items && searchResponse.data.items.length > 0) {
      const liveVideo = searchResponse.data.items[0];
      
      // Get live streaming details
      const videoResponse = await youtube.videos.list({
        part: ['liveStreamingDetails', 'snippet'],
        id: [liveVideo.id!.videoId!],
      });

      const video = videoResponse.data.items?.[0];
      const concurrentViewers = video?.liveStreamingDetails?.concurrentViewers;

      return {
        isLive: true,
        viewerCount: concurrentViewers ? parseInt(concurrentViewers) : 0,
        videoId: liveVideo.id!.videoId!,
        title: liveVideo.snippet?.title || undefined,
        thumbnailUrl: liveVideo.snippet?.thumbnails?.high?.url || undefined,
      };
    }

    // Check for upcoming scheduled broadcasts
    const upcomingResponse = await youtube.search.list({
      part: ['snippet'],
      channelId: targetChannelId,
      eventType: 'upcoming',
      type: ['video'],
      maxResults: 1,
      order: 'date',
    });

    if (upcomingResponse.data.items && upcomingResponse.data.items.length > 0) {
      const upcomingVideo = upcomingResponse.data.items[0];
      
      const videoResponse = await youtube.videos.list({
        part: ['liveStreamingDetails', 'snippet'],
        id: [upcomingVideo.id!.videoId!],
      });

      const video = videoResponse.data.items?.[0];

      return {
        isLive: false,
        viewerCount: 0,
        videoId: upcomingVideo.id!.videoId!,
        title: upcomingVideo.snippet?.title || undefined,
        thumbnailUrl: upcomingVideo.snippet?.thumbnails?.high?.url || undefined,
        scheduledStartTime: video?.liveStreamingDetails?.scheduledStartTime || undefined,
      };
    }

    return {
      isLive: false,
      viewerCount: 0,
      videoId: null,
    };
  } catch (error) {
    console.error('Error checking live status:', error);
    throw error;
  }
}

// Fetch videos using YouTube RSS feed (no API quota used!)
async function getVideosFromRSS(channelId: string, maxResults: number = 15): Promise<YouTubeVideo[]> {
  try {
    const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
    const response = await fetch(rssUrl);
    
    if (!response.ok) {
      throw new Error(`RSS fetch failed: ${response.status}`);
    }
    
    const xmlText = await response.text();
    
    // Simple XML parsing for YouTube RSS feed
    const videos: YouTubeVideo[] = [];
    const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
    let match;
    
    while ((match = entryRegex.exec(xmlText)) !== null && videos.length < maxResults) {
      const entry = match[1];
      
      const videoIdMatch = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
      const titleMatch = entry.match(/<title>([^<]+)<\/title>/);
      const publishedMatch = entry.match(/<published>([^<]+)<\/published>/);
      const descriptionMatch = entry.match(/<media:description>([^<]*)<\/media:description>/);
      const viewsMatch = entry.match(/<media:statistics views="(\d+)"/);
      
      if (videoIdMatch && titleMatch) {
        const videoId = videoIdMatch[1];
        videos.push({
          videoId,
          title: titleMatch[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&quot;/g, '"'),
          description: descriptionMatch ? descriptionMatch[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>') : '',
          thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
          publishedAt: publishedMatch ? publishedMatch[1] : new Date().toISOString(),
          viewCount: viewsMatch ? parseInt(viewsMatch[1]) : 0,
          duration: '', // RSS doesn't include duration
        });
      }
    }
    
    console.log(`[YouTube RSS] Fetched ${videos.length} videos from channel ${channelId}`);
    return videos;
  } catch (error) {
    console.error('[YouTube RSS] Error:', error);
    throw error;
  }
}

export async function getLatestVideos(channelId?: string, maxResults: number = 10): Promise<YouTubeVideo[]> {
  // Default to In The Pocket channel
  const targetChannelId = channelId || 'UCCFXkCAexT-PL72qOzT_k3w';
  
  // Try RSS feed first (no quota!)
  try {
    const rssVideos = await getVideosFromRSS(targetChannelId, maxResults);
    if (rssVideos.length > 0) {
      return rssVideos;
    }
  } catch (rssError) {
    console.log('[YouTube] RSS feed failed, trying API...');
  }
  
  // Fall back to API if RSS fails
  try {
    const youtube = await getYouTubeClient();

    // Search for recent videos
    const searchResponse = await youtube.search.list({
      part: ['snippet'],
      channelId: targetChannelId,
      type: ['video'],
      order: 'date',
      maxResults,
    });

    if (!searchResponse.data.items || searchResponse.data.items.length === 0) {
      return [];
    }

    const videoIds = searchResponse.data.items
      .map(item => item.id?.videoId)
      .filter(Boolean) as string[];

    // Get detailed video information
    const videosResponse = await youtube.videos.list({
      part: ['snippet', 'contentDetails', 'statistics'],
      id: videoIds,
    });

    if (!videosResponse.data.items) {
      return [];
    }

    return videosResponse.data.items.map(video => ({
      videoId: video.id!,
      title: video.snippet?.title || '',
      description: video.snippet?.description || '',
      thumbnailUrl: video.snippet?.thumbnails?.high?.url || video.snippet?.thumbnails?.medium?.url || '',
      publishedAt: video.snippet?.publishedAt || '',
      viewCount: parseInt(video.statistics?.viewCount || '0'),
      duration: video.contentDetails?.duration || '',
    }));
  } catch (error) {
    console.error('Error fetching latest videos:', error);
    throw error;
  }
}

export async function getChannelInfo(channelId?: string) {
  try {
    const youtube = await getYouTubeClient();
    
    const params: any = {
      part: ['snippet', 'statistics', 'brandingSettings'],
    };

    if (channelId) {
      params.id = [channelId];
    } else {
      params.mine = true;
    }

    const response = await youtube.channels.list(params);

    if (!response.data.items || response.data.items.length === 0) {
      return null;
    }

    const channel = response.data.items[0];
    
    return {
      id: channel.id,
      title: channel.snippet?.title,
      description: channel.snippet?.description,
      thumbnailUrl: channel.snippet?.thumbnails?.high?.url,
      subscriberCount: parseInt(channel.statistics?.subscriberCount || '0'),
      videoCount: parseInt(channel.statistics?.videoCount || '0'),
      viewCount: parseInt(channel.statistics?.viewCount || '0'),
    };
  } catch (error) {
    console.error('Error fetching channel info:', error);
    throw error;
  }
}
