import { google } from 'googleapis';

let connectionSettings: any;

async function getAccessToken() {
  if (connectionSettings && connectionSettings.settings.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings.access_token;
  }
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=youtube',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  const accessToken = connectionSettings?.settings?.access_token || connectionSettings.settings?.oauth?.credentials?.access_token;

  if (!connectionSettings || !accessToken) {
    throw new Error('YouTube not connected');
  }
  return accessToken;
}

// WARNING: Never cache this client.
// Access tokens expire, so a new client must be created each time.
// Always call this function again to get a fresh client.
async function getUncachableYouTubeClient() {
  const accessToken = await getAccessToken();
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });
  return google.youtube({ version: 'v3', auth });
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
    const youtube = await getUncachableYouTubeClient();
    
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
    const youtube = await getUncachableYouTubeClient();
    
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
    const youtube = await getUncachableYouTubeClient();
    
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
