import request from 'supertest';
import express, { type Express } from 'express';
import { registerRoutes } from '../routes';
import { createServer } from 'http';

describe('Admin Routes', () => {
  let app: Express;
  let server: ReturnType<typeof createServer>;
  const ADMIN_TOKEN = 'test-admin-token-123';

  beforeAll(async () => {
    app = express();
    app.use(express.json());
    
    // Set admin token for tests
    process.env.ADMIN_TOKEN = ADMIN_TOKEN;
    process.env.NODE_ENV = 'test';

    // Register routes
    server = await registerRoutes(app);
  });

  afterAll(async () => {
    return new Promise<void>((resolve) => {
      if (server) {
        server.close(() => resolve());
      } else {
        resolve();
      }
    });
  });

  describe('GET /api/admin/analytics', () => {
    it('should return 401 when no admin token provided', async () => {
      const response = await request(app)
        .get('/api/admin/analytics')
        .expect(401);

      expect(response.body).toHaveProperty('error', 'Unauthorized');
      expect(response.body).toHaveProperty('message', 'Admin authentication required');
    });

    it('should return 200 with valid analytics data when authenticated', async () => {
      const response = await request(app)
        .get('/api/admin/analytics')
        .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
        .expect(200);

      expect(response.body).toHaveProperty('totalReach');
      expect(typeof response.body.totalReach).toBe('number');
      expect(response.body).toHaveProperty('platforms');
      expect(typeof response.body.platforms).toBe('object');
    });

    it('should accept token in query parameter', async () => {
      const response = await request(app)
        .get(`/api/admin/analytics?admin_token=${ADMIN_TOKEN}`)
        .expect(200);

      expect(response.body).toHaveProperty('totalReach');
      expect(response.body).toHaveProperty('platforms');
    });

    it('should return 401 with invalid bearer token', async () => {
      const response = await request(app)
        .get('/api/admin/analytics')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body).toHaveProperty('error', 'Unauthorized');
    });
  });

  describe('POST /api/admin/sponsorship-proposals', () => {
    const validProposal = {
      title: 'Zildjian Sponsorship Proposal',
      companyName: 'Zildjian',
      contactEmail: 'sponsor@zildjian.com',
      companyLogo: null,
      tier: 'gold',
      status: 'draft',
      metrics: {
        website: 125430,
        tiktok: 567890,
        instagram: 45000,
        youtube: 234560,
        discord: 345000,
        facebook: 28000,
        totalReach: 1345880,
      },
      proposalData: {
        showName: 'In The Pocket',
        showDescription: 'A live drumming show',
        hosts: ['Host 1', 'Host 2'],
        selectedMetrics: {
          website: true,
          tiktok: true,
          instagram: true,
          youtube: true,
          discord: true,
          facebook: true,
        },
        generatedAt: new Date().toISOString(),
      },
    };

    it('should return 401 when no admin token provided', async () => {
      const response = await request(app)
        .post('/api/admin/sponsorship-proposals')
        .send(validProposal)
        .expect(401);

      expect(response.body).toHaveProperty('error', 'Unauthorized');
    });

    it('should create proposal and return 201/200 with valid data', async () => {
      const response = await request(app)
        .post('/api/admin/sponsorship-proposals')
        .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
        .send(validProposal);

      expect([200, 201]).toContain(response.status);
      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('title', validProposal.title);
      expect(response.body).toHaveProperty('companyName', validProposal.companyName);
      expect(response.body).toHaveProperty('tier', 'gold');
    });

    it('should return 400 when companyName is missing', async () => {
      const invalidProposal = { ...validProposal };
      delete (invalidProposal as any).companyName;

      const response = await request(app)
        .post('/api/admin/sponsorship-proposals')
        .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
        .send(invalidProposal)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 when contactEmail is missing', async () => {
      const invalidProposal = { ...validProposal };
      delete (invalidProposal as any).contactEmail;

      const response = await request(app)
        .post('/api/admin/sponsorship-proposals')
        .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
        .send(invalidProposal)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 when tier is missing', async () => {
      const invalidProposal = { ...validProposal };
      delete (invalidProposal as any).tier;

      const response = await request(app)
        .post('/api/admin/sponsorship-proposals')
        .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
        .send(invalidProposal)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 when metrics object is missing', async () => {
      const invalidProposal = { ...validProposal };
      delete (invalidProposal as any).metrics;

      const response = await request(app)
        .post('/api/admin/sponsorship-proposals')
        .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
        .send(invalidProposal)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should accept token via query parameter', async () => {
      const response = await request(app)
        .post(`/api/admin/sponsorship-proposals?admin_token=${ADMIN_TOKEN}`)
        .send(validProposal);

      expect([200, 201]).toContain(response.status);
      expect(response.body).toHaveProperty('id');
    });
  });

  describe('GET /api/admin/sponsorship-proposals', () => {
    it('should return 401 when no admin token provided', async () => {
      const response = await request(app)
        .get('/api/admin/sponsorship-proposals')
        .expect(401);

      expect(response.body).toHaveProperty('error', 'Unauthorized');
    });

    it('should return 200 with list of proposals when authenticated', async () => {
      const response = await request(app)
        .get('/api/admin/sponsorship-proposals')
        .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should accept token in query parameter', async () => {
      const response = await request(app)
        .get(`/api/admin/sponsorship-proposals?admin_token=${ADMIN_TOKEN}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should return 401 with invalid bearer token', async () => {
      const response = await request(app)
        .get('/api/admin/sponsorship-proposals')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body).toHaveProperty('error', 'Unauthorized');
    });
  });
});
