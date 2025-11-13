import type { Request, Response, NextFunction } from 'express';

/**
 * Simple admin authentication middleware
 * Checks for admin token in Authorization header or query parameter
 * 
 * Usage: Add to routes that should be admin-only
 * Example: app.get("/api/admin/...", requireAdmin, handler)
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const adminToken = process.env.ADMIN_TOKEN;
  
  if (!adminToken) {
    // If no admin token is configured, allow in development only
    if (process.env.NODE_ENV === 'development') {
      console.warn('WARNING: No ADMIN_TOKEN set. Admin routes are unprotected in development.');
      return next();
    }
    
    return res.status(503).json({ 
      error: 'Admin authentication not configured',
      message: 'Please set ADMIN_TOKEN in environment variables'
    });
  }
  
  // Check Authorization header (Bearer token)
  const authHeader = req.headers.authorization;
  if (authHeader) {
    const token = authHeader.replace('Bearer ', '');
    if (token === adminToken) {
      return next();
    }
  }
  
  // Check query parameter (for OAuth callbacks)
  const queryToken = req.query.admin_token as string;
  if (queryToken === adminToken) {
    return next();
  }
  
  res.status(401).json({ 
    error: 'Unauthorized',
    message: 'Admin authentication required'
  });
}
