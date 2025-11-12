import { google } from 'googleapis';

// Use custom YouTube API key if provided for higher quota
function getYouTubeClient() {
  const apiKey = process.env.YOUTUBE_API_KEY;
  
  if (apiKey) {
    // Use API key authentication with user's Google Cloud project
    return google.youtube({ 
      version: 'v3',
      auth: apiKey
    });
  }
  
  throw new Error('YouTube API key not configured. Please add YOUTUBE_API_KEY to Secrets.');
}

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
    const youtube = getYouTubeClient();
    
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

export async function getLatestVideos(channelId?: string, maxResults: number = 10): Promise<YouTubeVideo[]> {
  try {
    const youtube = getYouTubeClient();
    
    // Get the authenticated user's channel if no channelId provided
    let targetChannelId = channelId;
    if (!targetChannelId) {
      const channelsResponse = await youtube.channels.list({
        part: ['id'],
        mine: true,
      });
      
      if (!channelsResponse.data.items || channelsResponse.data.items.length === 0) {
        throw new Error('No channel found for authenticated user');
      }
      
      targetChannelId = channelsResponse.data.items[0].id!;
    }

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
    const youtube = getYouTubeClient();
    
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
