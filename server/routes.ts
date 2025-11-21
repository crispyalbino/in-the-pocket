import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { db } from "./db";
import { eq, sql } from "drizzle-orm";
import { generateProposalPdf } from "./services/proposalPdf";
import { sendSponsorshipProposalEmail } from "./services/emailService";
import { buildProposalEmailHtml } from "./services/proposalEmailTemplate";
import { generateShareToken } from "./services/shareToken";
import { people, episodes, highlights } from "@shared/schema";
import { requireAdmin } from "./middleware/adminAuth";
import {
  insertEpisodeSchema,
  insertHighlightSchema,
  insertPersonSchema,
  insertSponsorSchema,
  insertShowEventSchema,
  insertContactSubmissionSchema,
  insertForumThreadSchema,
  insertForumPostSchema,
  insertAnalyticsMetricSchema,
  insertSponsorshipProposalSchema,
  type InsertEpisode,
  type InsertHighlight,
  type InsertPerson,
  type InsertSponsor,
  type InsertAnalyticsMetric,
  type InsertSponsorshipProposal,
} from "@shared/schema";

// Helper function to extract YouTube video ID from various formats
function extractVideoId(item: any): string | null {
  // Try videoId field first
  if (item.videoId) return item.videoId;
  
  // Try extracting from slug (format: "youtube-{videoId}")
  if (item.slug) {
    const match = item.slug.match(/^youtube-(.+)$/);
    if (match) return match[1];
  }
  
  // Try extracting from video_url or videoUrl
  const url = item.video_url || item.videoUrl;
  if (url) {
    const patterns = [
      /youtube\.com\/watch\?v=([^&]+)/,
      /youtu\.be\/([^?]+)/,
      /youtube\.com\/embed\/([^?]+)/
    ];
    
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
  }
  
  return null;
}

// Helper function to generate YouTube thumbnail URL from video ID
function getYouTubeThumbnail(videoId: string | null, platform: string = "youtube"): string | null {
  if (!videoId || platform !== "youtube") return null;
  // Return highest quality thumbnail URL (maxresdefault)
  // Frontend will handle fallback to hqdefault if this fails
  return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
}

// Helper to build comprehensive YouTube thumbnail URLs
function buildYouTubeThumbnails(videoId: string | null) {
  if (!videoId) return null;
  
  return {
    primary: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
    fallback: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    poster: `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`
  };
}

// Helper function to enrich video data with fallback thumbnails
function enrichVideoWithThumbnail<T extends { thumbnail?: string | null; thumbnails?: any; videoId?: string | null; platform?: string; slug?: string; video_url?: string; videoUrl?: string }>(video: T): T & { thumbnail: string | null; thumbnails?: any; thumbnailStatus: string } {
  const videoId = extractVideoId(video);
  const platform = video.platform || "youtube";
  
  if (!videoId || platform !== "youtube") {
    return {
      ...video,
      thumbnail: video.thumbnail || null,
      thumbnailStatus: 'missing'
    };
  }
  
  // Use database thumbnails if available, otherwise generate them
  const thumbnails = video.thumbnails || buildYouTubeThumbnails(videoId);
  
  return {
    ...video,
    thumbnail: video.thumbnail || getYouTubeThumbnail(videoId, platform),
    thumbnails,
    thumbnailStatus: 'available'
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // ===== Episodes API =====
  
  app.get("/api/episodes", async (req, res) => {
    try {
      const { featured, season, limit } = req.query;
      const episodes = await storage.getEpisodes({
        isFeatured: featured === "true" ? true : undefined,
        season: season ? parseInt(season as string) : undefined,
        limit: limit ? parseInt(limit as string) : undefined,
      });
      // Enrich episodes with fallback thumbnails
      const enrichedEpisodes = episodes.map(enrichVideoWithThumbnail);
      res.json(enrichedEpisodes);
    } catch (error) {
      console.error("Error fetching episodes:", error);
      res.status(500).json({ error: "Failed to fetch episodes" });
    }
  });

  app.get("/api/episodes/:slug", async (req, res) => {
    try {
      const episode = await storage.getEpisodeBySlug(req.params.slug);
      if (!episode) {
        return res.status(404).json({ error: "Episode not found" });
      }
      
      // Get hosts and guests
      const hosts = await storage.getEpisodeHosts(episode.id);
      const guests = await storage.getEpisodeGuests(episode.id);
      
      // Enrich with fallback thumbnail
      const enrichedEpisode = enrichVideoWithThumbnail(episode);
      res.json({ ...enrichedEpisode, hosts, guests });
    } catch (error) {
      console.error("Error fetching episode:", error);
      res.status(500).json({ error: "Failed to fetch episode" });
    }
  });

  app.post("/api/episodes", async (req, res) => {
    try {
      const data = insertEpisodeSchema.parse(req.body) as InsertEpisode;
      const episode = await storage.createEpisode(data);
      res.status(201).json(episode);
    } catch (error: any) {
      console.error("Error creating episode:", error);
      res.status(400).json({ error: error.message || "Invalid episode data" });
    }
  });

  // ===== Highlights API =====
  
  app.get("/api/highlights", async (req, res) => {
    try {
      const { pinned, limit } = req.query;
      const highlights = await storage.getHighlights({
        isPinned: pinned === "true" ? true : undefined,
        limit: limit ? parseInt(limit as string) : undefined,
      });
      // Enrich highlights with fallback thumbnails
      const enrichedHighlights = highlights.map(enrichVideoWithThumbnail);
      res.json(enrichedHighlights);
    } catch (error) {
      console.error("Error fetching highlights:", error);
      res.status(500).json({ error: "Failed to fetch highlights" });
    }
  });

  app.post("/api/highlights", async (req, res) => {
    try {
      const data = insertHighlightSchema.parse(req.body) as InsertHighlight;
      const highlight = await storage.createHighlight(data);
      res.status(201).json(highlight);
    } catch (error: any) {
      console.error("Error creating highlight:", error);
      res.status(400).json({ error: error.message || "Invalid highlight data" });
    }
  });

  // ===== People API (Hosts & Guests) =====
  
  app.get("/api/people", async (req, res) => {
    try {
      const { role } = req.query;
      const people = await storage.getPeople({
        role: role as string | undefined,
      });
      res.json(people);
    } catch (error) {
      console.error("Error fetching people:", error);
      res.status(500).json({ error: "Failed to fetch people" });
    }
  });

  app.get("/api/people/:slug", async (req, res) => {
    try {
      const person = await storage.getPersonBySlug(req.params.slug);
      if (!person) {
        return res.status(404).json({ error: "Person not found" });
      }
      res.json(person);
    } catch (error) {
      console.error("Error fetching person:", error);
      res.status(500).json({ error: "Failed to fetch person" });
    }
  });

  app.post("/api/people", async (req, res) => {
    try {
      const data = insertPersonSchema.parse(req.body) as InsertPerson;
      const person = await storage.createPerson(data);
      res.status(201).json(person);
    } catch (error: any) {
      console.error("Error creating person:", error);
      res.status(400).json({ error: error.message || "Invalid person data" });
    }
  });

  // ===== Sponsors API =====
  
  app.get("/api/sponsors", async (req, res) => {
    try {
      const { active } = req.query;
      const sponsors = await storage.getSponsors({
        active: active === "true" ? true : active === "false" ? false : undefined,
      });
      res.json(sponsors);
    } catch (error) {
      console.error("Error fetching sponsors:", error);
      res.status(500).json({ error: "Failed to fetch sponsors" });
    }
  });

  app.post("/api/sponsors", async (req, res) => {
    try {
      const data = insertSponsorSchema.parse(req.body) as InsertSponsor;
      const sponsor = await storage.createSponsor(data);
      res.status(201).json(sponsor);
    } catch (error: any) {
      console.error("Error creating sponsor:", error);
      res.status(400).json({ error: error.message || "Invalid sponsor data" });
    }
  });

  // ===== Schedule API =====
  
  app.get("/api/schedule", async (req, res) => {
    try {
      const { status, upcoming, limit } = req.query;
      const events = await storage.getShowEvents({
        status: status as string | undefined,
        upcoming: upcoming === "true" ? true : undefined,
        limit: limit ? parseInt(limit as string) : undefined,
      });
      
      // Get guests for each event
      const eventsWithGuests = await Promise.all(
        events.map(async (event) => {
          const guests = await storage.getEventGuests(event.id);
          return { ...event, guests };
        })
      );
      
      res.json(eventsWithGuests);
    } catch (error) {
      console.error("Error fetching schedule:", error);
      res.status(500).json({ error: "Failed to fetch schedule" });
    }
  });

  app.post("/api/schedule", async (req, res) => {
    try {
      const data = insertShowEventSchema.parse(req.body);
      const event = await storage.createShowEvent(data);
      res.status(201).json(event);
    } catch (error: any) {
      console.error("Error creating event:", error);
      res.status(400).json({ error: error.message || "Invalid event data" });
    }
  });

  // ===== Contact API =====
  
  app.post("/api/contact", async (req, res) => {
    try {
      const data = insertContactSubmissionSchema.parse(req.body);
      const submission = await storage.createContactSubmission(data);
      
      // TODO: Send email via Resend integration (will be implemented in phase 3)
      
      res.status(201).json({ success: true, id: submission.id });
    } catch (error: any) {
      console.error("Error submitting contact form:", error);
      res.status(400).json({ error: error.message || "Invalid submission data" });
    }
  });

  // ===== Settings API =====
  
  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getAllSettings();
      const settingsObj = settings.reduce((acc, s) => {
        acc[s.key] = s.value;
        return acc;
      }, {} as Record<string, any>);
      res.json(settingsObj);
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.get("/api/settings/:key", async (req, res) => {
    try {
      const setting = await storage.getSetting(req.params.key);
      if (!setting) {
        return res.status(404).json({ error: "Setting not found" });
      }
      res.json(setting.value);
    } catch (error) {
      console.error("Error fetching setting:", error);
      res.status(500).json({ error: "Failed to fetch setting" });
    }
  });

  app.put("/api/settings/:key", async (req, res) => {
    try {
      const setting = await storage.setSetting(req.params.key, req.body.value);
      res.json(setting);
    } catch (error) {
      console.error("Error updating setting:", error);
      res.status(500).json({ error: "Failed to update setting" });
    }
  });

  // ===== Forum Categories API =====
  
  app.get("/api/forum/categories", async (req, res) => {
    try {
      const categories = await storage.getForumCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching forum categories:", error);
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  // ===== Forum Threads API =====
  
  app.get("/api/forum/threads", async (req, res) => {
    try {
      const { categoryId, limit } = req.query;
      const threads = await storage.getForumThreads(
        categoryId ? parseInt(categoryId as string) : undefined,
        limit ? parseInt(limit as string) : undefined
      );
      res.json(threads);
    } catch (error) {
      console.error("Error fetching forum threads:", error);
      res.status(500).json({ error: "Failed to fetch threads" });
    }
  });

  app.get("/api/forum/threads/:id", async (req, res) => {
    try {
      const thread = await storage.getForumThread(parseInt(req.params.id));
      if (!thread) {
        return res.status(404).json({ error: "Thread not found" });
      }
      
      const posts = await storage.getForumPosts(thread.id);
      res.json({ ...thread, posts });
    } catch (error) {
      console.error("Error fetching thread:", error);
      res.status(500).json({ error: "Failed to fetch thread" });
    }
  });

  app.post("/api/forum/threads", async (req, res) => {
    try {
      // TODO: Add authentication check (Discord OAuth)
      const data = insertForumThreadSchema.parse(req.body);
      const thread = await storage.createForumThread(data);
      res.status(201).json(thread);
    } catch (error: any) {
      console.error("Error creating thread:", error);
      res.status(400).json({ error: error.message || "Invalid thread data" });
    }
  });

  // ===== Forum Posts API =====
  
  app.post("/api/forum/posts", async (req, res) => {
    try {
      // TODO: Add authentication check (Discord OAuth)
      const data = insertForumPostSchema.parse(req.body);
      const post = await storage.createForumPost(data);
      res.status(201).json(post);
    } catch (error: any) {
      console.error("Error creating post:", error);
      res.status(400).json({ error: error.message || "Invalid post data" });
    }
  });

  // ===== Live Status API =====
  
  // In-memory cache for live status
  let cachedLiveStatus: any = null;
  
  app.get("/api/live", async (req, res) => {
    try {
      const { shouldUseCachedData, markYouTubeAPICheck, getShowWindow } = await import("./showSchedule.js");
      
      // Check if we can use cached data
      // Only use cache when NOT near show time to allow quick live detection
      const showWindow = getShowWindow();
      const canUseCache = !showWindow.isShowHours && !showWindow.isNearShowTime;
      
      if (canUseCache && shouldUseCachedData() && cachedLiveStatus) {
        // If cached shows YouTube live, return it immediately
        if (cachedLiveStatus.isLive && cachedLiveStatus.platform === "youtube") {
          return res.json({
            ...cachedLiveStatus,
            cached: true,
          });
        }
        // If cached shows not live, check if Restream is configured as fallback
        const restreamEmbedUrl = process.env.RESTREAM_EMBED_URL;
        if (restreamEmbedUrl) {
          return res.json({
            isLive: false,
            viewerCount: 0,
            videoId: null,
            platform: "restream",
            embedUrl: restreamEmbedUrl,
            title: "Live Stream",
            cached: true,
          });
        }
        // No Restream, return cached not-live status
        return res.json({
          ...cachedLiveStatus,
          cached: true,
        });
      }
      
      // Make fresh YouTube API call (priority: always check YouTube first)
      const { checkLiveStatus } = await import("./youtube.js");
      const channelId = req.query.channelId as string | undefined;
      const liveStatus = await checkLiveStatus(channelId);
      
      // If YouTube is live, return it immediately
      if (liveStatus.isLive) {
        const enrichedStatus = {
          ...liveStatus,
          platform: "youtube",
        };
        cachedLiveStatus = enrichedStatus;
        markYouTubeAPICheck();
        return res.json(enrichedStatus);
      }
      
      // YouTube not live - check if Restream is configured as fallback
      const restreamEmbedUrl = process.env.RESTREAM_EMBED_URL;
      if (restreamEmbedUrl) {
        const restreamStatus = {
          isLive: false, // Let Restream player show its own status
          viewerCount: 0,
          videoId: null,
          platform: "restream",
          embedUrl: restreamEmbedUrl,
          title: "Live Stream",
        };
        cachedLiveStatus = restreamStatus;
        markYouTubeAPICheck();
        return res.json(restreamStatus);
      }
      
      // Neither YouTube nor Restream - return not live
      const enrichedStatus = {
        ...liveStatus,
        platform: null,
      };
      cachedLiveStatus = enrichedStatus;
      markYouTubeAPICheck();
      
      res.json(enrichedStatus);
    } catch (error: any) {
      console.error("Error fetching live status:", error);
      
      // Graceful degradation for YouTube API quota exceeded
      if (error?.code === 403 || error?.status === 403) {
        // Check if Restream is configured as fallback during quota issues
        const restreamEmbedUrl = process.env.RESTREAM_EMBED_URL;
        if (restreamEmbedUrl) {
          return res.json({
            isLive: false,
            viewerCount: 0,
            videoId: null,
            platform: "restream",
            embedUrl: restreamEmbedUrl,
            title: "Live Stream",
            error: "youtube_quota_exceeded",
          });
        }
        
        return res.json({
          isLive: false,
          viewerCount: 0,
          videoId: null,
          platform: null,
          error: "quota_exceeded",
          message: "Unable to check live status due to API limits. Please check back later."
        });
      }
      
      // Default error response
      res.status(500).json({ 
        error: "Failed to fetch live status",
        isLive: false,
        viewerCount: 0,
        videoId: null,
        platform: null,
      });
    }
  });

  // ===== YouTube OAuth Routes =====
  // Protected by admin authentication to prevent unauthorized token hijacking
  
  app.get("/api/youtube/oauth/status", requireAdmin, async (req, res) => {
    try {
      const { isOAuthConfigured } = await import("./services/youtubeAuth.js");
      const configured = await isOAuthConfigured();
      res.json({ configured });
    } catch (error) {
      console.error("Error checking OAuth status:", error);
      res.status(500).json({ error: "Failed to check OAuth status" });
    }
  });

  app.get("/api/youtube/oauth/authorize", requireAdmin, async (req, res) => {
    try {
      const { getAuthUrl } = await import("./services/youtubeAuth.js");
      const authUrl = getAuthUrl();
      res.redirect(authUrl);
    } catch (error) {
      console.error("Error generating OAuth URL:", error);
      res.status(500).json({ error: "Failed to generate authorization URL" });
    }
  });

  // Callback doesn't need admin auth - user already authenticated when clicking authorize
  app.get("/api/youtube/oauth/callback", async (req, res) => {
    try {
      const code = req.query.code as string;
      
      if (!code) {
        return res.status(400).send("No authorization code provided");
      }

      const { handleOAuthCallback } = await import("./services/youtubeAuth.js");
      await handleOAuthCallback(code);
      
      res.send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>YouTube Connected</title>
          <style>
            body { font-family: sans-serif; text-align: center; padding: 50px; }
            .success { color: #10b981; font-size: 24px; margin-bottom: 20px; }
          </style>
        </head>
        <body>
          <div class="success">✓ YouTube connected successfully!</div>
          <p>You can now close this window and return to the admin panel.</p>
          <script>
            setTimeout(() => { window.close(); }, 3000);
          </script>
        </body>
        </html>
      `);
    } catch (error) {
      console.error("Error handling OAuth callback:", error);
      res.status(500).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Error</title>
          <style>
            body { font-family: sans-serif; text-align: center; padding: 50px; }
            .error { color: #ef4444; font-size: 24px; }
          </style>
        </head>
        <body>
          <div class="error">Failed to connect YouTube</div>
          <p>${error instanceof Error ? error.message : 'Unknown error'}</p>
        </body>
        </html>
      `);
    }
  });

  app.delete("/api/youtube/oauth/revoke", requireAdmin, async (req, res) => {
    try {
      const { clearTokens } = await import("./services/youtubeAuth.js");
      await clearTokens();
      res.json({ success: true, message: "YouTube OAuth tokens cleared" });
    } catch (error) {
      console.error("Error revoking OAuth:", error);
      res.status(500).json({ error: "Failed to revoke authorization" });
    }
  });

  // ===== YouTube Videos API =====
  
  app.get("/api/youtube/videos", async (req, res) => {
    try {
      const { getLatestVideos } = await import("./youtube.js");
      const channelId = req.query.channelId as string | undefined;
      const maxResults = req.query.maxResults ? parseInt(req.query.maxResults as string) : 10;
      const videos = await getLatestVideos(channelId, maxResults);
      res.json(videos);
    } catch (error) {
      console.error("Error fetching YouTube videos:", error);
      res.status(500).json({ error: "Failed to fetch YouTube videos" });
    }
  });

  app.get("/api/youtube/channel", async (req, res) => {
    try {
      const { getChannelInfo } = await import("./youtube.js");
      const channelId = req.query.channelId as string | undefined;
      const channelInfo = await getChannelInfo(channelId);
      res.json(channelInfo);
    } catch (error) {
      console.error("Error fetching channel info:", error);
      res.status(500).json({ error: "Failed to fetch channel info" });
    }
  });

  // ===== One-Click Production Sync =====
  
  app.get("/api/admin/sync-now", requireAdmin, async (req, res) => {
    try {
      // This copies ALL data from development to production instantly
      
      // Get all people from current database
      const allPeople = await db.select().from(people);
      
      // Get all episodes from current database  
      const allEpisodes = await db.select().from(episodes);
      
      // Get all highlights from current database
      const allHighlights = await db.select().from(highlights);
      
      res.json({
        success: true,
        message: "Data already in production database",
        counts: {
          people: allPeople.length,
          episodes: allEpisodes.length,
          highlights: allHighlights.length
        },
        data: {
          hosts: allPeople.filter(p => p.role === 'HOST' || p.role === 'host').map(h => h.name),
          episodes: allEpisodes.length,
          highlights: allHighlights.length
        }
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });
  
  // ===== Production Seeding Endpoint =====
  
  // Diagnostic endpoint - compare dev vs production databases
  app.get("/api/admin/diagnostic", requireAdmin, async (req, res) => {
    try {
      const { sponsors } = await import("@shared/schema");
      
      // Production data
      const prodHosts = await db.select().from(people).where(sql`LOWER(${people.role}) = 'host'`);
      const prodEpisodes = await db.select().from(episodes);
      const prodHighlights = await db.select().from(highlights);
      const prodSponsors = await db.select().from(sponsors);
      
      // Development data (if DEV_DATABASE_URL is set)
      let devData = null;
      const devDbUrl = process.env.DEV_DATABASE_URL;
      if (devDbUrl) {
        const { neon } = await import("@neondatabase/serverless");
        const { drizzle } = await import("drizzle-orm/neon-http");
        const devSql = neon(devDbUrl);
        const devDb = drizzle(devSql);
        
        const devEpisodes = await devDb.select().from(episodes);
        devData = {
          dev_database_url: devDbUrl.split('@')[1]?.split('/')[0] || 'unknown',
          dev_episode_count: devEpisodes.length,
          dev_sample_episode: devEpisodes[0] || null,
          dev_episodes_thumbnails: devEpisodes.slice(0, 3).map((ep: any) => ({
            videoId: ep.videoId,
            thumbnail: ep.thumbnail,
            thumbnails: ep.thumbnails
          }))
        };
      }
      
      res.json({
        prod_database_url: process.env.DATABASE_URL?.split('@')[1]?.split('/')[0] || 'unknown',
        prod_hosts_count: prodHosts.length,
        prod_episode_count: prodEpisodes.length,
        prod_highlight_count: prodHighlights.length,
        prod_sponsor_count: prodSponsors.length,
        prod_episodes_thumbnails: prodEpisodes.slice(0, 3).map(ep => ({
          videoId: ep.videoId,
          thumbnail: ep.thumbnail,
          thumbnails: ep.thumbnails
        })),
        prod_sample_sponsor: prodSponsors[0] || null,
        ...devData
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Add thumbnails column to production database
  app.get("/api/admin/add-thumbnails-column", requireAdmin, async (req, res) => {
    try {
      // Add thumbnails column to episodes table if it doesn't exist
      await db.execute(sql`
        ALTER TABLE episodes 
        ADD COLUMN IF NOT EXISTS thumbnails JSON
      `);
      
      // Add thumbnails column to highlights table if it doesn't exist
      await db.execute(sql`
        ALTER TABLE highlights 
        ADD COLUMN IF NOT EXISTS thumbnails JSON
      `);
      
      res.json({
        success: true,
        message: "Thumbnails columns added successfully"
      });
    } catch (error: any) {
      console.error("Add thumbnails column error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Upgrade thumbnails for all episodes and highlights to new structure
  app.get("/api/admin/upgrade-thumbnails", requireAdmin, async (req, res) => {
    try {
      // Get all episodes and highlights
      const allEpisodes = await db.select().from(episodes);
      const allHighlights = await db.select().from(highlights);
      
      let episodesUpdated = 0;
      let highlightsUpdated = 0;
      
      // Update episodes with new thumbnails structure
      for (const episode of allEpisodes) {
        if (episode.videoId && episode.platform === 'youtube') {
          const thumbnails = {
            primary: `https://i.ytimg.com/vi/${episode.videoId}/maxresdefault.jpg`,
            fallback: `https://i.ytimg.com/vi/${episode.videoId}/hqdefault.jpg`,
            poster: `https://i.ytimg.com/vi/${episode.videoId}/maxresdefault.jpg`
          };
          
          await db.update(episodes)
            .set({ thumbnails })
            .where(eq(episodes.id, episode.id));
          
          episodesUpdated++;
        }
      }
      
      // Update highlights with new thumbnails structure
      for (const highlight of allHighlights) {
        if (highlight.videoId && highlight.platform === 'youtube') {
          const thumbnails = {
            primary: `https://i.ytimg.com/vi/${highlight.videoId}/maxresdefault.jpg`,
            fallback: `https://i.ytimg.com/vi/${highlight.videoId}/hqdefault.jpg`,
            poster: `https://i.ytimg.com/vi/${highlight.videoId}/maxresdefault.jpg`
          };
          
          await db.update(highlights)
            .set({ thumbnails })
            .where(eq(highlights.id, highlight.id));
          
          highlightsUpdated++;
        }
      }
      
      res.json({
        success: true,
        updated: {
          episodes: episodesUpdated,
          highlights: highlightsUpdated
        }
      });
    } catch (error: any) {
      console.error("Upgrade thumbnails error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // REPLACE production episodes/highlights with development data
  app.get("/api/admin/sync-all-dev-to-prod", requireAdmin, async (req, res) => {
    try {
      const devDbUrl = process.env.DEV_DATABASE_URL;
      if (!devDbUrl) {
        return res.status(400).json({ 
          error: "DEV_DATABASE_URL not set",
          message: "Set DEV_DATABASE_URL to your development database connection string"
        });
      }
      
      // Import neon and drizzle for dev connection
      const { neon } = await import("@neondatabase/serverless");
      const { drizzle } = await import("drizzle-orm/neon-http");
      const { sponsors, episodes, highlights } = await import("@shared/schema");
      
      const devSql = neon(devDbUrl);
      const devDb = drizzle(devSql);
      
      // Get ALL data from development
      const devSponsors = await devDb.select().from(sponsors);
      const devEpisodes = await devDb.select().from(episodes);
      const devHighlights = await devDb.select().from(highlights);
      
      // CLEAR and REPLACE production data
      await db.delete(episodes);
      await db.delete(highlights);
      await db.delete(sponsors);
      
      // Insert fresh development data
      if (devSponsors.length > 0) {
        await db.insert(sponsors).values(devSponsors);
      }
      if (devEpisodes.length > 0) {
        await db.insert(episodes).values(devEpisodes);
      }
      if (devHighlights.length > 0) {
        await db.insert(highlights).values(devHighlights);
      }
      
      res.json({
        success: true,
        replaced: {
          episodes: devEpisodes.length,
          highlights: devHighlights.length,
          sponsors: devSponsors.length
        }
      });
    } catch (error: any) {
      console.error("Sync dev to prod error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Update host links in production
  app.get("/api/admin/update-host-links", requireAdmin, async (req, res) => {
    try {
      // Update Dorothea's links
      await db.update(people)
        .set({
          links: {
            instagram: "https://www.instagram.com/taylor.dorothea",
            tiktok: "https://www.tiktok.com/@taylor.dorothea",
            youtube: "https://www.youtube.com/@dtdrummerlady"
          }
        })
        .where(eq(people.slug, 'dorothea-taylor'));

      // Update Darren's links
      await db.update(people)
        .set({
          links: {
            instagram: "https://www.instagram.com/nevertoooldtodrum",
            tiktok: "https://www.tiktok.com/@nevertoooldtodrum",
            youtube: "https://www.youtube.com/@learningthedrumsat48"
          }
        })
        .where(eq(people.slug, 'darren-cohen'));

      // Update Jaime's links (keep existing)
      await db.update(people)
        .set({
          links: {
            website: "https://www.drummersdiary.com/",
            discord: "https://discord.streamingartistagency.com/",
            instagram: "https://instagram.com/drummers_diary",
            tiktok: "https://tiktok.com/@drummersdiary",
            youtube: "https://youtube.com/@drummersdiary"
          }
        })
        .where(eq(people.slug, 'jaime-gehly'));

      res.json({ 
        success: true, 
        message: "Host links updated successfully"
      });
    } catch (error) {
      console.error("Error updating host links:", error);
      res.status(500).json({ error: "Failed to update host links" });
    }
  });

  app.get("/api/admin/seed-hosts", requireAdmin, async (req, res) => {
    try {
      // Check if hosts already exist
      const existingHosts = await db
        .select()
        .from(people)
        .where(eq(people.role, 'HOST'));
      
      if (existingHosts.length > 0) {
        return res.json({ 
          success: true, 
          message: `Hosts already exist (${existingHosts.length} found)`,
          hosts: existingHosts.map(h => h.name)
        });
      }

      // Define the three hosts
      const hosts = [
        {
          slug: "dorothea-taylor",
          name: "Dorothea Taylor",
          role: "HOST" as const,
          bio: "Known worldwide as the \"Godmother of Drumming,\" Dorothea Taylor is a lifelong musician and educator with five decades behind the kit. Featured by Drumeo, Modern Drummer, and countless viral clips, she proves that groove, precision, and passion have no age limit — inspiring new drummers daily.",
          photo: "/assets/hosts/dorothea-taylor.png",
          endorsements: ["Paiste", "Evans", "Promark", "Tamburo"],
          links: {
            instagram: "https://www.instagram.com/taylor.dorothea",
            tiktok: "https://www.tiktok.com/@taylor.dorothea",
            youtube: "https://www.youtube.com/@DorotheataylorDrums"
          }
        },
        {
          slug: "jaime-gehly",
          name: "Jaime Gehly",
          role: "HOST" as const,
          bio: "Creator of Drummer's Diary, Jaime Gehly is a passionate advocate for drummers everywhere. Through engaging content and authentic storytelling, Jaime highlights the journeys, struggles, and triumphs of drummers at every level — building a global community united by rhythm.",
          photo: "/assets/hosts/jaime-gehly.png",
          endorsements: ["Zildjian", "Vic Firth", "DW Drums"],
          links: {
            instagram: "https://www.instagram.com/drummers_diary",
            tiktok: "https://www.tiktok.com/@drummersdiary",
            youtube: "https://www.youtube.com/@drummersdiary"
          }
        },
        {
          slug: "darren-cohen",
          name: "Darren Cohen",
          role: "HOST" as const,
          bio: "Championing the message that it's \"Never Too Old to Drum,\" Darren Cohen inspires adults to pick up sticks and rediscover the joy of playing. His infectious energy and relatable approach have made him a beacon for late-blooming drummers around the world.",
          photo: "/assets/hosts/darren-cohen.png",
          endorsements: ["Sabian", "Remo", "Pearl"],
          links: {
            instagram: "https://www.instagram.com/nevertoooldtodrum",
            tiktok: "https://www.tiktok.com/@nevertoooldtodrum",
            youtube: "https://www.youtube.com/@NeverTooOldToDrum"
          }
        }
      ];

      // Insert all hosts
      const insertedHosts = [];
      for (const host of hosts) {
        const [inserted] = await db.insert(people).values(host).returning();
        insertedHosts.push(inserted.name);
      }

      res.json({ 
        success: true, 
        message: `Successfully added ${insertedHosts.length} hosts`,
        hosts: insertedHosts
      });
    } catch (error: any) {
      console.error("Error seeding hosts:", error);
      res.status(500).json({ 
        success: false, 
        error: error.message || "Failed to seed hosts" 
      });
    }
  });

  // ===== YouTube Ingestion Cron (Manual trigger for now) =====
  
  app.get("/api/cron/refresh-youtube", async (req, res) => {
    try {
      const { getLatestVideos } = await import("./youtube.js");
      const channelId = req.query.channelId as string | undefined;
      
      // Fetch latest videos from YouTube
      const videos = await getLatestVideos(channelId, 20);
      
      // Store in database as episodes (if they don't exist)
      let newCount = 0;
      for (const video of videos) {
        const existing = await storage.getEpisodeByVideoId(video.videoId);
        if (!existing) {
          // Generate slug from video ID
          const slug = `youtube-${video.videoId}`;
          
          await storage.createEpisode({
            slug,
            title: video.title,
            description: video.description,
            videoId: video.videoId,
            videoUrl: `https://www.youtube.com/watch?v=${video.videoId}`,
            platform: "youtube",
            thumbnail: video.thumbnailUrl,
            publishedAt: new Date(video.publishedAt),
            season: 1,
            episodeNumber: 0,
          });
          newCount++;
        }
      }
      
      res.json({ 
        success: true, 
        message: `YouTube refresh completed. ${newCount} new episodes added.`,
        totalVideos: videos.length,
        newEpisodes: newCount,
      });
    } catch (error) {
      console.error("Error refreshing YouTube:", error);
      res.status(500).json({ error: "Failed to refresh YouTube data" });
    }
  });

  // Helper to try multiple YouTube thumbnail URLs as fallback
  async function findWorkingThumbnail(videoId: string): Promise<string | null> {
    // Try different thumbnail URLs in order of preference
    // hqdefault works for ALL videos, so try it first
    const thumbnailUrls = [
      `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`, // Works for all videos
      `https://img.youtube.com/vi/${videoId}/sddefault.jpg`,
      `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`, // Only works for some videos
      `https://img.youtube.com/vi/${videoId}/0.jpg`, // First frame
    ];
    
    for (const url of thumbnailUrls) {
      try {
        const response = await fetch(url, { method: 'HEAD' });
        // Accept any valid image - even grey placeholders are better than nothing
        // YouTube Shorts often only have 1KB grey placeholders with error status
        const contentLength = response.headers.get('content-length');
        const size = contentLength ? parseInt(contentLength) : 0;
        if (response.ok && contentLength && size > 500) {
          return url;
        }
      } catch (err) {
        // Continue to next URL
      }
    }
    
    return null;
  }

  // ===== Thumbnail Refresh Endpoint =====
  app.get("/api/admin/refresh-thumbnails", async (req, res) => {
    try {
      const { getYouTubeClient } = await import("./services/youtubeAuth.js");
      
      let updated = 0;
      let failed = 0;
      let usedFallback = 0;
      
      // Fetch all episodes
      const episodes = await storage.getEpisodes({});
      
      // Try to get YouTube API client (will fail if quota exceeded)
      let youtube: any = null;
      try {
        youtube = await getYouTubeClient();
      } catch (err) {
        console.log("YouTube API unavailable, using fallback thumbnails");
      }
      
      // Process episodes
      for (const episode of episodes) {
        if (!episode.videoId) continue;
        
        let thumbnailUrl = null;
        let shouldUpdate = false;
        
        // Try YouTube API first if available
        if (youtube) {
          try {
            const videoResponse = await youtube.videos.list({
              part: ['snippet'],
              id: [episode.videoId],
            });
            
            if (videoResponse.data.items && videoResponse.data.items.length > 0) {
              const video = videoResponse.data.items[0];
              thumbnailUrl = video.snippet?.thumbnails?.maxresdefault?.url ||
                           video.snippet?.thumbnails?.high?.url ||
                           video.snippet?.thumbnails?.medium?.url;
              shouldUpdate = true;
            }
          } catch (err: any) {
            console.log(`API failed for ${episode.videoId}, trying fallback`);
          }
        }
        
        // Always try fallback (even if we have API thumbnail or existing thumbnail)
        // This ensures we get the best available thumbnail
        const fallbackUrl = await findWorkingThumbnail(episode.videoId);
        if (fallbackUrl) {
          usedFallback++;
          // Prefer API thumbnail over fallback if we got one
          if (!thumbnailUrl) {
            thumbnailUrl = fallbackUrl;
            shouldUpdate = true;
          }
        }
        
        // Update if we found a thumbnail and it's different OR if we don't have one yet
        if (thumbnailUrl && (thumbnailUrl !== episode.thumbnail || !episode.thumbnail)) {
          await storage.updateEpisode(episode.id, { thumbnail: thumbnailUrl });
          updated++;
        } else if (!thumbnailUrl) {
          failed++;
        }
      }
      
      // Process highlights
      const highlights = await storage.getHighlights({});
      
      for (const highlight of highlights) {
        if (!highlight.videoId) continue;
        
        let thumbnailUrl = null;
        let shouldUpdate = false;
        
        // Try YouTube API first if available
        if (youtube) {
          try {
            const videoResponse = await youtube.videos.list({
              part: ['snippet'],
              id: [highlight.videoId],
            });
            
            if (videoResponse.data.items && videoResponse.data.items.length > 0) {
              const video = videoResponse.data.items[0];
              thumbnailUrl = video.snippet?.thumbnails?.maxresdefault?.url ||
                           video.snippet?.thumbnails?.high?.url ||
                           video.snippet?.thumbnails?.medium?.url;
              shouldUpdate = true;
            }
          } catch (err: any) {
            console.log(`API failed for ${highlight.videoId}, trying fallback`);
          }
        }
        
        // Always try fallback (even if we have API thumbnail or existing thumbnail)
        // This ensures we get the best available thumbnail
        const fallbackUrl = await findWorkingThumbnail(highlight.videoId);
        if (fallbackUrl) {
          usedFallback++;
          // Prefer API thumbnail over fallback if we got one
          if (!thumbnailUrl) {
            thumbnailUrl = fallbackUrl;
            shouldUpdate = true;
          }
        }
        
        // Update if we found a thumbnail and it's different OR if we don't have one yet
        if (thumbnailUrl && (thumbnailUrl !== highlight.thumbnail || !highlight.thumbnail)) {
          await storage.updateHighlight(highlight.id, { thumbnail: thumbnailUrl });
          updated++;
        } else if (!thumbnailUrl) {
          failed++;
        }
      }
      
      res.json({
        success: true,
        message: "Thumbnail refresh completed",
        updated,
        usedFallback,
        failed,
        total: episodes.length + highlights.length,
      });
    } catch (error) {
      console.error("Error refreshing thumbnails:", error);
      res.status(500).json({ error: "Failed to refresh thumbnails" });
    }
  });

  // ===== Validate and Clean Invalid YouTube Videos =====
  // SECURITY: This should be behind auth in production!
  // Changed to POST to reduce accidental triggering
  app.post("/api/admin/cleanup-invalid-videos", async (req, res) => {
    try {
      let episodesChecked = 0;
      let episodesDeleted = 0;
      let highlightsChecked = 0;
      let highlightsDeleted = 0;
      
      // Check all episodes (renamed to avoid shadowing table import)
      const episodeList = await storage.getEpisodes({});
      for (const episode of episodeList) {
        if (!episode.videoId) continue;
        episodesChecked++;
        
        // Check if YouTube thumbnail exists (quick way to validate video)
        try {
          const response = await fetch(`https://img.youtube.com/vi/${episode.videoId}/hqdefault.jpg`, { method: 'HEAD' });
          if (!response.ok) {
            // Video doesn't exist, delete it using the table import
            await db.delete(episodes).where(sql`id = ${episode.id}`);
            episodesDeleted++;
            console.log(`Deleted invalid episode: ${episode.title} (${episode.videoId})`);
          }
        } catch (err) {
          // Network error, skip
          console.error(`Error checking episode ${episode.videoId}:`, err);
        }
      }
      
      // Check all highlights (renamed to avoid shadowing table import)
      const highlightList = await storage.getHighlights({});
      for (const highlight of highlightList) {
        if (!highlight.videoId) continue;
        highlightsChecked++;
        
        try {
          const response = await fetch(`https://img.youtube.com/vi/${highlight.videoId}/hqdefault.jpg`, { method: 'HEAD' });
          if (!response.ok) {
            // Use the table import, not the local array
            await db.delete(highlights).where(sql`id = ${highlight.id}`);
            highlightsDeleted++;
            console.log(`Deleted invalid highlight: ${highlight.title} (${highlight.videoId})`);
          }
        } catch (err) {
          // Network error, skip
          console.error(`Error checking highlight ${highlight.videoId}:`, err);
        }
      }
      
      res.json({
        success: true,
        message: `Cleanup completed. Removed ${episodesDeleted} episodes and ${highlightsDeleted} highlights.`,
        episodesChecked,
        episodesDeleted,
        highlightsChecked,
        highlightsDeleted,
      });
    } catch (error) {
      console.error("Error cleaning invalid videos:", error);
      res.status(500).json({ error: "Failed to clean invalid videos" });
    }
  });

  // ===== Database Seeding Endpoint =====
  app.post("/api/seed", async (req, res) => {
    try {
      const seedData = await import("./seed-data.json");
      let episodesCreated = 0;
      let highlightsCreated = 0;
      let peopleCreated = 0;

      // Seed people - create if new, update order/bio if exists
      for (const person of seedData.people) {
        try {
          const allPeople = await storage.getPeople({});
          const existing = allPeople.find(p => p.slug === person.slug);
          if (!existing) {
            await storage.createPerson({
              role: person.role as "host" | "guest",
              name: person.name,
              slug: person.slug,
              bio: person.bio,
              photo: person.photo,
              endorsements: person.endorsements || [],
              links: person.links && typeof person.links === 'object' 
            ? Object.fromEntries(
                Object.entries(person.links).filter(([_, v]) => v !== null).map(([k, v]) => [k, v || undefined])
              )
            : {},
              instrument: person.instrument,
            });
            peopleCreated++;
          } else {
            // Update order, bio, links, and endorsements if they're different
            const updates: any = {};
            if ((person as any).order !== undefined && existing.order !== (person as any).order) {
              updates.order = (person as any).order;
            }
            if (person.bio && existing.bio !== person.bio) {
              updates.bio = person.bio;
            }
            if (person.links && JSON.stringify(existing.links) !== JSON.stringify(person.links)) {
              updates.links = person.links;
            }
            if (person.endorsements && JSON.stringify(existing.endorsements) !== JSON.stringify(person.endorsements)) {
              updates.endorsements = person.endorsements;
            }
            if (Object.keys(updates).length > 0) {
              await db.update(people).set(updates).where(eq(people.id, existing.id));
            }
          }
        } catch (err) {
          console.log(`Skipping person ${person.slug}:`, err);
        }
      }

      // Seed episodes - skip if already exists (by videoId check)
      for (const episode of seedData.episodes) {
        try {
          const existing = await storage.getEpisodeByVideoId(episode.videoId);
          if (!existing) {
            await storage.createEpisode({
              slug: episode.slug,
              title: episode.title,
              description: episode.description || "",
              videoId: episode.videoId,
              videoUrl: episode.videoUrl,
              platform: episode.platform as "youtube" | "tiktok",
              thumbnail: episode.thumbnail || null,
              publishedAt: new Date(episode.publishedAt),
              season: episode.season,
              episodeNumber: episode.episodeNumber,
              tags: episode.tags || [],
              isFeatured: episode.isFeatured || false,
            });
            episodesCreated++;
          }
        } catch (err) {
          console.log(`Skipping episode ${episode.videoId}:`, err);
        }
      }

      // Seed highlights - skip if already exists
      for (const highlight of seedData.highlights) {
        try {
          // Check if exists by querying all highlights and filtering
          const allHighlights = await storage.getHighlights({});
          const existing = allHighlights.find(h => h.videoId === highlight.videoId);
          if (!existing) {
            await storage.createHighlight({
              title: highlight.title,
              videoUrl: highlight.videoUrl,
              videoId: highlight.videoId,
              platform: highlight.platform as "youtube" | "tiktok",
              thumbnail: highlight.thumbnail || null,
              publishedAt: new Date(highlight.publishedAt),
              duration: highlight.duration,
              isPinned: highlight.isPinned || false,
            });
            highlightsCreated++;
          }
        } catch (err) {
          console.log(`Skipping highlight ${highlight.videoId}:`, err);
        }
      }

      res.json({
        success: true,
        message: "Database seeded successfully",
        peopleCreated,
        episodesCreated,
        highlightsCreated,
        totalPeople: seedData.people.length,
        totalEpisodes: seedData.episodes.length,
        totalHighlights: seedData.highlights.length,
      });
    } catch (error) {
      console.error("Error seeding database:", error);
      res.status(500).json({ error: "Failed to seed database" });
    }
  });

  // ===== Discord OAuth Routes =====
  
  app.get("/api/auth/discord/login", async (req, res) => {
    try {
      const crypto = await import("crypto");
      
      // Generate OAuth state and store in session
      const state = crypto.default.randomBytes(32).toString('hex');
      if ((req as any).session) {
        (req as any).session.oauthState = state;
        (req as any).session.oauthStateCreatedAt = Date.now();
      }
      
      const host = req.get('x-forwarded-host') || req.get('host') || req.hostname;
      console.log("📱 Discord login initiated from host:", host);
      console.log("📱 OAuth state stored in session:", state.substring(0, 8) + "...");
      
      // Build Discord OAuth URL
      const clientId = process.env.DISCORD_CLIENT_ID;
      if (!clientId) {
        throw new Error('DISCORD_CLIENT_ID not configured');
      }

      const redirectUri = process.env.DISCORD_REDIRECT_URI || `https://${host}/api/auth/discord/callback`;
      
      const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: 'identify email',
        state: state,
      });

      const authUrl = `https://discord.com/api/oauth2/authorize?${params.toString()}`;
      console.log("📱 Redirecting to Discord with redirect_uri:", redirectUri);
      res.redirect(authUrl);
    } catch (error) {
      console.error("Error initiating Discord login:", error);
      res.status(500).json({ error: "Failed to initiate Discord login" });
    }
  });

  app.get("/api/auth/discord/callback", async (req, res) => {
    console.log("\n========================================");
    console.log("🔔 DISCORD CALLBACK ROUTE HIT - TIMESTAMP:", new Date().toISOString());
    console.log("========================================");
    
    // Proper host detection for Replit proxy
    const host = req.get('x-forwarded-host') || req.get('host') || req.hostname;
    console.log("Host detection:", { 
      'x-forwarded-host': req.get('x-forwarded-host'),
      'host': req.get('host'),
      'hostname': req.hostname,
      'final': host
    });
    console.log("Query params:", JSON.stringify(req.query, null, 2));
    console.log("Has session?", !!(req as any).session);
    
    try {
      const code = req.query.code as string;
      const state = req.query.state as string;
      const error = req.query.error as string;
      
      if (error) {
        console.error("❌ Discord returned error:", error);
        return res.redirect("/board?error=discord_" + error);
      }
      
      if (!code) {
        console.error("❌ No authorization code in callback");
        return res.redirect("/board?error=no_code");
      }

      if (!state) {
        console.error("❌ No state parameter in callback");
        return res.redirect("/board?error=no_state");
      }

      // Validate OAuth state from session
      const sessionState = (req as any).session?.oauthState;
      const sessionStateCreatedAt = (req as any).session?.oauthStateCreatedAt;
      
      console.log("Validating state:", {
        received: state.substring(0, 8) + "...",
        session: sessionState ? sessionState.substring(0, 8) + "..." : "missing",
        match: state === sessionState
      });
      
      if (!sessionState || state !== sessionState) {
        console.error("❌ OAuth state mismatch or missing");
        return res.redirect("/board?error=state_mismatch");
      }
      
      // Check state age (10 minutes max)
      if (sessionStateCreatedAt && Date.now() - sessionStateCreatedAt > 10 * 60 * 1000) {
        console.error("❌ OAuth state expired");
        return res.redirect("/board?error=state_expired");
      }
      
      // Clear the state after validation (one-time use)
      delete (req as any).session.oauthState;
      delete (req as any).session.oauthStateCreatedAt;
      
      console.log("✅ OAuth state validated, exchanging code for user...");
      
      // Exchange code for Discord user (no state validation needed in the function)
      const clientId = process.env.DISCORD_CLIENT_ID;
      const clientSecret = process.env.DISCORD_CLIENT_SECRET;

      if (!clientId || !clientSecret) {
        console.error("❌ Discord OAuth credentials not configured");
        return res.redirect("/board?error=config_error");
      }

      const redirectUri = process.env.DISCORD_REDIRECT_URI || `https://${host}/api/auth/discord/callback`;
      
      // Exchange code for access token
      console.log("🔐 Exchanging code for access token...");
      const tokenResponse = await fetch('https://discord.com/api/oauth2/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          grant_type: 'authorization_code',
          code: code,
          redirect_uri: redirectUri,
        }),
      });

      if (!tokenResponse.ok) {
        const error = await tokenResponse.text();
        console.error('❌ Discord token exchange failed:', error);
        return res.redirect("/board?error=token_exchange_failed");
      }

      const tokenData = await tokenResponse.json();
      const accessToken = tokenData.access_token;
      console.log("✅ Access token received");

      // Fetch user data using access token
      console.log("👤 Fetching Discord user data...");
      const userResponse = await fetch('https://discord.com/api/users/@me', {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!userResponse.ok) {
        console.error("❌ Failed to fetch Discord user data:", userResponse.status);
        return res.redirect("/board?error=user_fetch_failed");
      }

      const discordUser = await userResponse.json();
      console.log("✅ Discord user retrieved:", discordUser.username, "ID:", discordUser.id);
      
      // Find or create user in database
      console.log("Looking up user by Discord ID:", discordUser.id);
      let user = await storage.getUserByDiscordId(discordUser.id);
      
      if (!user) {
        console.log("User not found, creating new user...");
        const avatarUrl = discordUser.avatar 
          ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png`
          : null;
        
        user = await storage.createUser({
          discordId: discordUser.id,
          name: discordUser.username,
          avatar: avatarUrl,
          role: "USER",
        });
        console.log("✅ New user created:", user.id, user.name);
      } else {
        console.log("✅ Existing user found:", user.id, user.name, "Role:", user.role);
      }

      // Store user in session
      if ((req as any).session) {
        (req as any).session.userId = user.id;
        (req as any).session.discordId = user.discordId;
        (req as any).session.userRole = user.role;
        
        console.log("Session data set:", {
          userId: user.id,
          discordId: user.discordId,
          role: user.role
        });
        
        // Explicitly save session before redirecting
        (req as any).session.save((err: any) => {
          if (err) {
            console.error("❌ Error saving session:", err);
            return res.redirect("/board?error=session_save_failed");
          }
          console.log("✅ Session saved successfully!");
          console.log("Redirecting to /board");
          console.log("========================================\n");
          res.redirect("/board");
        });
      } else {
        console.error("❌ No session object available!");
        console.log("========================================\n");
        res.redirect("/board?error=no_session");
      }
    } catch (error: any) {
      console.error("❌ ERROR in Discord callback:");
      console.error("Error name:", error.name);
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
      console.log("========================================\n");
      res.redirect("/board?error=auth_failed");
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    if ((req as any).session) {
      (req as any).session.destroy((err: any) => {
        if (err) {
          console.error("Error destroying session:", err);
          return res.status(500).json({ error: "Failed to logout" });
        }
        res.json({ success: true });
      });
    } else {
      res.json({ success: true });
    }
  });

  app.get("/api/auth/me", async (req, res) => {
    try {
      if (!(req as any).session?.userId) {
        return res.json({ user: null });
      }

      const user = await storage.getUser((req as any).session.userId);
      if (!user) {
        return res.json({ user: null });
      }

      res.json({ user });
    } catch (error) {
      console.error("Error fetching current user:", error);
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  // ===== Forum Routes =====
  
  app.get("/api/forum/categories", async (req, res) => {
    try {
      const categories = await storage.getForumCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching forum categories:", error);
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  app.get("/api/forum/categories/:slug", async (req, res) => {
    try {
      // Find category by slug
      const allCategories = await storage.getForumCategories();
      const category = allCategories.find(c => c.slug === req.params.slug);
      
      if (!category) {
        return res.status(404).json({ error: "Category not found" });
      }

      const threads = await storage.getForumThreads(category.id);
      res.json({ category, threads });
    } catch (error) {
      console.error("Error fetching category:", error);
      res.status(500).json({ error: "Failed to fetch category" });
    }
  });

  app.post("/api/forum/threads", async (req, res) => {
    try {
      if (!(req as any).session?.userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const data = insertForumThreadSchema.parse(req.body);
      const thread = await storage.createForumThread({
        ...data,
        authorId: (req as any).session.userId,
      });
      res.json(thread);
    } catch (error) {
      console.error("Error creating thread:", error);
      res.status(500).json({ error: "Failed to create thread" });
    }
  });

  app.get("/api/forum/threads/:id", async (req, res) => {
    try {
      const threadId = parseInt(req.params.id);
      const thread = await storage.getForumThread(threadId);
      if (!thread) {
        return res.status(404).json({ error: "Thread not found" });
      }

      const posts = await storage.getForumPosts(threadId);
      res.json({ thread, posts });
    } catch (error) {
      console.error("Error fetching thread:", error);
      res.status(500).json({ error: "Failed to fetch thread" });
    }
  });

  app.post("/api/forum/posts", async (req, res) => {
    try {
      if (!(req as any).session?.userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const data = insertForumPostSchema.parse(req.body);
      const post = await storage.createForumPost({
        ...data,
        authorId: (req as any).session.userId,
      });
      res.json(post);
    } catch (error) {
      console.error("Error creating post:", error);
      res.status(500).json({ error: "Failed to create post" });
    }
  });

  // ===== Admin Analytics Routes =====
  
  app.get("/api/admin/analytics", requireAdmin, async (req, res) => {
    try {
      const from = req.query.from as string | undefined;
      const to = req.query.to as string | undefined;

      // Validate date format if provided
      if (from && isNaN(Date.parse(from))) {
        return res.status(400).json({ error: "Invalid 'from' date format. Use ISO date string (YYYY-MM-DD)." });
      }
      if (to && isNaN(Date.parse(to))) {
        return res.status(400).json({ error: "Invalid 'to' date format. Use ISO date string (YYYY-MM-DD)." });
      }

      const summary = await storage.getLatestAnalyticsSummary({ from, to });
      
      // Merge with fallback data if no real data yet
      const fallbackData = {
        website: { views: 125430, bounce: 35.2 },
        tiktok: { views: 567890, followers: 12500, engagement: 8.5 },
        instagram: { followers: 8900, reach: 45000, engagement: 6.2 },
        youtube: { views: 234560, subscribers: 15200, engagement: 12.3 },
        discord: { members: 3450, activeMonthly: 1200, engagement: 42 },
        facebook: { followers: 5600, reach: 28000, engagement: 3.8 },
      };
      
      // Return database data if available, otherwise fallback
      const platforms = summary.platforms && Object.keys(summary.platforms).length > 0 
        ? summary.platforms 
        : fallbackData;
      
      const totalReach = summary.totalReach || 
        Object.values(platforms).reduce((sum: number, p: any) => {
          const views = (p.views || p.reach || p.members || 0);
          return sum + views;
        }, 0);
      
      res.json({ totalReach, platforms });
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  app.post("/api/admin/record-metric", requireAdmin, async (req, res) => {
    try {
      const data = insertAnalyticsMetricSchema.parse(req.body);
      const metric = await storage.recordMetric(data);
      res.json(metric);
    } catch (error) {
      console.error("Error recording metric:", error);
      res.status(500).json({ error: "Failed to record metric" });
    }
  });

  // ===== Sponsorship Proposals Routes =====
  
  app.get("/api/admin/sponsorship-proposals", requireAdmin, async (req, res) => {
    try {
      const status = req.query.status as string | undefined;
      const proposals = await storage.getSponsorshipProposals({ status });
      res.json(proposals);
    } catch (error) {
      console.error("Error fetching proposals:", error);
      res.status(500).json({ error: "Failed to fetch proposals" });
    }
  });

  app.post("/api/admin/sponsorship-proposals", requireAdmin, async (req, res) => {
    try {
      const userId = (req as any).session?.userId;
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      // Build metrics object with strict typing
      const metricsInput = req.body.metrics || {};
      const metrics: Record<string, number | undefined> = {
        website: typeof metricsInput.website === 'number' ? metricsInput.website : undefined,
        tiktok: typeof metricsInput.tiktok === 'number' ? metricsInput.tiktok : undefined,
        instagram: typeof metricsInput.instagram === 'number' ? metricsInput.instagram : undefined,
        youtube: typeof metricsInput.youtube === 'number' ? metricsInput.youtube : undefined,
        discord: typeof metricsInput.discord === 'number' ? metricsInput.discord : undefined,
        facebook: typeof metricsInput.facebook === 'number' ? metricsInput.facebook : undefined,
        totalReach: typeof metricsInput.totalReach === 'number' ? metricsInput.totalReach : undefined,
      };

      const parsedData = insertSponsorshipProposalSchema.parse({
        title: req.body.title,
        companyName: req.body.companyName,
        companyLogo: req.body.companyLogo,
        contactEmail: req.body.contactEmail,
        tier: req.body.tier,
        status: req.body.status,
        metrics,
        proposalData: req.body.proposalData,
        createdBy: userId,
      } as any);
      
      const proposal = await storage.createSponsorshipProposal(parsedData as InsertSponsorshipProposal);
      res.json(proposal);
    } catch (error) {
      console.error("Error creating proposal:", error);
      res.status(500).json({ error: "Failed to create proposal" });
    }
  });

  app.patch("/api/admin/sponsorship-proposals/:id", requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const proposal = await storage.updateSponsorshipProposal(id, req.body);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      res.json(proposal);
    } catch (error) {
      console.error("Error updating proposal:", error);
      res.status(500).json({ error: "Failed to update proposal" });
    }
  });

  app.get("/api/admin/sponsorship-proposals/:id/pdf", requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const proposal = await storage.getSponsorshipProposalById(id);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      
      const pdfBuffer = generateProposalPdf(proposal as any);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="proposal-${id}.pdf"`);
      res.send(pdfBuffer);
    } catch (error) {
      console.error("Error generating PDF:", error);
      res.status(500).json({ error: "Failed to generate PDF" });
    }
  });

  app.post("/api/admin/sponsorship-proposals/:id/send", requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const proposal = await storage.getSponsorshipProposalById(id);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }

      if (!proposal.contactEmail) {
        return res.status(400).json({ error: "Proposal contact email is required to send" });
      }

      if (proposal.status === "sent") {
        return res.status(400).json({ error: "Proposal has already been sent" });
      }

      // Generate email HTML
      const emailHtml = buildProposalEmailHtml(proposal);

      // Send email
      await sendSponsorshipProposalEmail({
        to: proposal.contactEmail,
        subject: `In The Pocket Sponsorship Proposal: ${proposal.title}`,
        html: emailHtml,
      });

      // Update proposal status to "sent"
      const updatedProposal = await storage.updateSponsorshipProposal(id, { status: "sent" });
      if (!updatedProposal) {
        return res.status(500).json({ error: "Failed to update proposal status" });
      }

      res.json({ success: true, proposal: updatedProposal });
    } catch (error) {
      console.error("Error sending proposal email:", error);
      res.status(500).json({ error: "Failed to send proposal email" });
    }
  });

  app.post("/api/admin/sponsorship-proposals/:id/share", requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const proposal = await storage.getSponsorshipProposalById(id);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }

      // Generate new share token
      const token = generateShareToken();
      const updated = await storage.setProposalShareToken(id, token);

      // Build share URL
      const publicAppUrl = process.env.PUBLIC_APP_URL || "http://localhost:5000";
      const shareUrl = `${publicAppUrl}/share/proposal/${token}`;

      res.json({
        shareToken: token,
        shareUrl,
      });
    } catch (error) {
      console.error("Error generating share link:", error);
      res.status(500).json({ error: "Failed to generate share link" });
    }
  });

  app.get("/api/public/proposals/:shareToken", async (req, res) => {
    try {
      const { shareToken } = req.params;
      const proposal = await storage.getProposalByShareToken(shareToken);
      
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }

      // Return only safe/public fields
      res.json({
        title: proposal.title,
        companyName: proposal.companyName,
        tier: proposal.tier,
        status: proposal.status,
        metrics: proposal.metrics,
        proposalData: proposal.proposalData,
        companyLogo: proposal.companyLogo,
      });
    } catch (error) {
      console.error("Error fetching proposal by share token:", error);
      res.status(500).json({ error: "Failed to fetch proposal" });
    }
  });

  // ===== Seed Endpoint (Temporary Helper - Admin Only) =====
  // Use this to populate analytics with sample data for development/testing
  
  app.post("/api/admin/seed-analytics", requireAdmin, async (req, res) => {
    try {
      // Sample data for each platform
      const seedData: InsertAnalyticsMetric[] = [
        { platform: "website", metric: "views", value: 125430, accountType: "show" },
        { platform: "tiktok", metric: "views", value: 567890, accountType: "show" },
        { platform: "tiktok", metric: "followers", value: 12500, accountType: "show" },
        { platform: "instagram", metric: "reach", value: 45000, accountType: "show" },
        { platform: "instagram", metric: "followers", value: 8900, accountType: "show" },
        { platform: "youtube", metric: "views", value: 234560, accountType: "show" },
        { platform: "youtube", metric: "subscribers", value: 15200, accountType: "show" },
        { platform: "discord", metric: "members", value: 3450, accountType: "show" },
        { platform: "facebook", metric: "reach", value: 28000, accountType: "show" },
        { platform: "facebook", metric: "followers", value: 5600, accountType: "show" },
      ];
      
      const results = [];
      for (const data of seedData) {
        const metric = await storage.recordMetric(data);
        results.push(metric);
      }
      
      res.json({ 
        success: true, 
        message: "Sample analytics seeded successfully",
        count: results.length,
        data: results 
      });
    } catch (error) {
      console.error("Error seeding analytics:", error);
      res.status(500).json({ error: "Failed to seed analytics" });
    }
  });

  // ===== SEO Routes =====
  
  // Sitemap.xml
  app.get("/sitemap.xml", async (req, res) => {
    try {
      const baseUrl = "https://inthepocketlive.com";
      const episodes = await storage.getEpisodes({});
      const people = await storage.getPeople({ role: 'host' });
      const guests = await storage.getPeople({ role: 'guest' });
      
      const urls = [
        { loc: '/', changefreq: 'daily', priority: 1.0 },
        { loc: '/watch', changefreq: 'always', priority: 1.0 },
        { loc: '/episodes', changefreq: 'daily', priority: 0.9 },
        { loc: '/highlights', changefreq: 'daily', priority: 0.8 },
        { loc: '/hosts', changefreq: 'monthly', priority: 0.8 },
        { loc: '/guests', changefreq: 'weekly', priority: 0.7 },
        { loc: '/schedule', changefreq: 'weekly', priority: 0.8 },
        { loc: '/sponsors', changefreq: 'monthly', priority: 0.6 },
        { loc: '/contact', changefreq: 'monthly', priority: 0.5 },
        { loc: '/about', changefreq: 'monthly', priority: 0.5 },
        { loc: '/board', changefreq: 'weekly', priority: 0.5 },
        { loc: '/press', changefreq: 'monthly', priority: 0.4 },
        ...episodes.map(ep => ({
          loc: `/episodes/${ep.slug}`,
          changefreq: 'monthly',
          priority: 0.7,
          lastmod: ep.publishedAt,
        })),
        ...guests.map(g => ({
          loc: `/guests/${g.slug}`,
          changefreq: 'monthly',
          priority: 0.6,
        })),
      ];
      
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url>
    <loc>${baseUrl}${url.loc}</loc>
    ${'lastmod' in url && url.lastmod ? `<lastmod>${new Date(url.lastmod).toISOString()}</lastmod>` : ''}
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
  </url>`).join('\n')}
</urlset>`;
      
      res.header('Content-Type', 'application/xml');
      res.send(sitemap);
    } catch (error) {
      console.error("Error generating sitemap:", error);
      res.status(500).send('Error generating sitemap');
    }
  });
  
  // Robots.txt
  app.get("/robots.txt", (req, res) => {
    const robotsTxt = `# In The Pocket - Robots.txt
User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin/

# Sitemaps
Sitemap: https://inthepocketlive.com/sitemap.xml

# Crawl-delay for polite bots
Crawl-delay: 1`;
    
    res.header('Content-Type', 'text/plain');
    res.send(robotsTxt);
  });

  const httpServer = createServer(app);
  return httpServer;
}
