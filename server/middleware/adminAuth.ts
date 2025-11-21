import type { Request, Response, NextFunction } from 'express';

/**
 * Admin authentication middleware
 * Supports two paths:
 * 1. ADMIN_TOKEN in Authorization header or query parameter (legacy/trusted token)
 * 2. Logged-in Discord user with role='ADMIN' in session (new OAuth path)
 * 
 * Usage: Add to routes that should be admin-only
 * Example: app.get("/api/admin/...", requireAdmin, handler)
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const adminToken = process.env.ADMIN_TOKEN;
  
  // Path 1: Check for valid ADMIN_TOKEN (existing legacy auth)
  if (adminToken) {
    // Check Authorization header (Bearer token)
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const token = authHeader.replace('Bearer ', '');
      if (token === adminToken) {
        return next();
      }
    }
    
    // Check query parameter (for PDF downloads, etc.)
    const queryToken = req.query.admin_token as string;
    if (queryToken === adminToken) {
      return next();
    }
  }
  
  // Path 2: Check for logged-in Discord user with admin role
  const session = (req as any).session;
  if (session?.userId) {
    // Note: The user object would be populated by a previous middleware
    // For now, we'll rely on the routes setting user info in session
    const userRole = session.userRole;
    if (userRole === 'ADMIN') {
      return next();
    }
  }
  
  // If no valid auth method succeeded and we're in development without token, allow
  if (!adminToken && process.env.NODE_ENV === 'development') {
    console.warn('WARNING: No ADMIN_TOKEN set. Admin routes are unprotected in development.');
    return next();
  }
  
  res.status(401).json({ 
    error: 'Unauthorized',
    message: 'Admin authentication required'
  });
}
