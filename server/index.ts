import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";

const app = express();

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

(async () => {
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
    
    // Start automatic YouTube video refresh scheduler
    startYouTubeRefreshScheduler();
  });
})();

// Automatically refresh YouTube videos every 6 hours
// This respects YouTube API quota limits while keeping content fresh
function startYouTubeRefreshScheduler() {
  const REFRESH_INTERVAL = 6 * 60 * 60 * 1000; // 6 hours in milliseconds
  
  log('YouTube auto-refresh scheduler started (every 6 hours)');
  
  setInterval(async () => {
    try {
      log('Running scheduled YouTube video refresh...');
      const response = await fetch('http://localhost:5000/api/cron/refresh-youtube');
      const result = await response.json();
      
      if (result.success) {
        log(`Scheduled YouTube refresh completed: ${result.message}`);
      } else {
        log(`Scheduled YouTube refresh failed: ${result.error || 'Unknown error'}`);
      }
    } catch (error) {
      log(`Error during scheduled YouTube refresh: ${error}`);
    }
  }, REFRESH_INTERVAL);
  
  // Also run once on startup (after 30 seconds to let server fully initialize)
  setTimeout(async () => {
    try {
      log('Running initial YouTube video refresh...');
      const response = await fetch('http://localhost:5000/api/cron/refresh-youtube');
      const result = await response.json();
      
      if (result.success) {
        log(`Initial YouTube refresh completed: ${result.message}`);
      } else {
        log(`Initial YouTube refresh failed: ${result.error || 'Unknown error'}`);
      }
    } catch (error) {
      log(`Error during initial YouTube refresh: ${error}`);
    }
  }, 30000); // 30 seconds
}
