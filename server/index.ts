import express, { type Request, Response, NextFunction } from "express";
import compression from "compression";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import session from "express-session";
import pgSession from "connect-pg-simple";
import pg from "pg";
import { getDatabaseUrl } from "./config/database";

const app = express();

// Enable gzip/brotli compression for all responses
app.use(compression({
  level: 6, // Balanced compression level (1-9)
  threshold: 1024, // Only compress responses larger than 1KB
  filter: (req, res) => {
    // Don't compress if client doesn't accept it
    if (req.headers['x-no-compression']) {
      return false;
    }
    // Use compression's default filter
    return compression.filter(req, res);
  },
}));

// Trust proxy - required for Replit to get correct host headers
app.set('trust proxy', true);

declare module 'http' {
  interface IncomingMessage {
    rawBody: unknown
  }
}
app.use(express.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: false }));

// Caching middleware for static assets and API responses
app.use((req, res, next) => {
  // Cache static assets for 7 days
  if (req.path.match(/\.(js|css|png|jpg|jpeg|gif|webp|woff|woff2|ttf|eot|svg)$/i)) {
    res.setHeader("Cache-Control", "public, max-age=604800, immutable");
  }
  // Cache API responses (GET only) for 5 minutes
  else if (req.method === "GET" && req.path.startsWith("/api/")) {
    res.setHeader("Cache-Control", "public, max-age=300, stale-while-revalidate=86400");
  }
  // Sitemap and robots cache for 24 hours
  else if (req.path === "/sitemap.xml" || req.path === "/robots.txt") {
    res.setHeader("Cache-Control", "public, max-age=86400");
  }
  // Don't cache HTML pages (let browser decide)
  else {
    res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
  }
  
  // Add additional performance headers
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  
  next();
});

// Security headers middleware
app.use((req, res, next) => {
  const isDevelopment = process.env.NODE_ENV === "development";
  
  // Content Security Policy - stricter in production
  const cspDirectives = [
    "default-src 'self'",
    isDevelopment 
      ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'" // Vite dev HMR needs unsafe-eval
      : "script-src 'self'", // Production: strict - no unsafe directives
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", // unsafe-inline needed for React/Tailwind
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https: blob:",
    "media-src 'self' https:",
    isDevelopment
      ? "connect-src 'self' https://www.youtube.com https://img.youtube.com https://i.ytimg.com wss: ws:" // Dev needs WebSocket
      : "connect-src 'self' https://www.youtube.com https://img.youtube.com https://i.ytimg.com",
    "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests"
  ];
  
  res.setHeader("Content-Security-Policy", cspDirectives.join("; "));

  // Prevent clickjacking
  res.setHeader("X-Frame-Options", "DENY");
  
  // Prevent MIME type sniffing
  res.setHeader("X-Content-Type-Options", "nosniff");
  
  // Control referrer information
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  
  // Remove X-Powered-By header (security through obscurity)
  res.removeHeader("X-Powered-By");
  
  // Permissions Policy (formerly Feature Policy)
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), interest-cohort=()"
  );
  
  // HSTS (only in production)
  if (!isDevelopment) {
    res.setHeader(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains; preload"
    );
  }
  
  next();
});

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

// Session middleware for Discord OAuth - Use PostgreSQL for persistence
const isProduction = process.env.NODE_ENV === 'production';

// Create standard PostgreSQL pool for session store using environment-aware config
const sessionDatabaseUrl = getDatabaseUrl();
const sessionPool = new pg.Pool({
  connectionString: sessionDatabaseUrl,
});
log(`[Session] Using ${isProduction ? 'production' : 'development'} database for sessions`);

const PgStore = pgSession(session);
app.use(
  session({
    secret: process.env.SESSION_SECRET || "development-secret-change-in-production",
    resave: false,
    saveUninitialized: false,
    store: new PgStore({
      pool: sessionPool,
      tableName: 'session',
      createTableIfMissing: true,
    }),
    cookie: {
      secure: isProduction,
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24 * 7,
      sameSite: isProduction ? "none" : "lax",
    },
  })
);


(async () => {
  // Run production initialization (populate highlights from YouTube)
  // REPLIT_DEPLOYMENT=1 is set when app is published
  if (process.env.REPLIT_DEPLOYMENT === "1") {
    try {
      log('🚀 Running production initialization...');
      
      // Import dependencies
      const { getLatestVideos } = await import('./youtube.js');
      const { db } = await import('./db.js');
      const { highlights, episodes, people, sponsors } = await import('@shared/schema');
      const { eq } = await import('drizzle-orm');
      
      // Parse ISO 8601 duration to seconds
      const parseDuration = (duration: string): number => {
        const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
        if (!match) return 0;
        const hours = parseInt(match[1] || '0');
        const minutes = parseInt(match[2] || '0');
        const seconds = parseInt(match[3] || '0');
        return hours * 3600 + minutes * 60 + seconds;
      };
      
      // Import episodes and highlights from YouTube
      const videos = await getLatestVideos(undefined, 50);
      
      let episodesImported = 0;
      for (const video of videos) {
        const existing = await db.query.episodes.findFirst({
          where: (episodes, { eq }) => eq(episodes.videoId, video.videoId),
        });
        if (!existing) {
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
      }
      
      const shorts = videos.filter(video => {
        const durationInSeconds = parseDuration(video.duration);
        return durationInSeconds > 0 && durationInSeconds <= 60;
      });
      
      let highlightsImported = 0;
      for (const short of shorts) {
        const existing = await db.query.highlights.findFirst({
          where: (highlights, { eq }) => eq(highlights.videoId, short.videoId),
        });
        if (!existing) {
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
      }
      
      log(`✅ Production init complete: ${episodesImported} episodes, ${highlightsImported} highlights`);
    } catch (error) {
      // Don't fail startup if init fails - just log it
      console.error('Production initialization error (non-fatal):', error);
    }
  }

  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();
