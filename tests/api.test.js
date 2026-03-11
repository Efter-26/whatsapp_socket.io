/**
 * Integration tests for message API endpoints.
 */
const request = require('supertest');
const app = require('../src/app');

describe('API endpoints', () => {
  describe('GET /health', () => {
    it('returns 200 and ok', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.ok).toBe(true);
    });
  });

  describe('POST /api/messages/send', () => {
    it('returns 400 when phone is missing', async () => {
      const res = await request(app)
        .post('/api/messages/send')
        .send({ message: 'Hello' });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.details).toBeDefined();
    });

    it('returns 400 when message is missing', async () => {
      const res = await request(app)
        .post('/api/messages/send')
        .send({ phone: '1234567890' });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('returns 400 for invalid phone format', async () => {
      const res = await request(app)
        .post('/api/messages/send')
        .send({ phone: '+1234567890', message: 'Hi' });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('returns 400 when message exceeds max length', async () => {
      const res = await request(app)
        .post('/api/messages/send')
        .send({ phone: '1234567890', message: 'x'.repeat(4097) });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('returns 503 when WhatsApp not ready (no mock)', async () => {
      const res = await request(app)
        .post('/api/messages/send')
        .send({ phone: '1234567890', message: 'Test' });
      expect(res.status).toBe(503);
      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toMatch(/not ready|QR/);
    });
  });

  describe('GET /api/messages/status', () => {
    it('returns 200 with whatsappReady and queue', async () => {
      const res = await request(app).get('/api/messages/status');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('whatsappReady');
      expect(res.body.data).toHaveProperty('queue');
      expect(res.body.data.queue).toHaveProperty('size');
      expect(res.body.data.queue).toHaveProperty('pending');
    });
  });

  describe('404', () => {
    it('returns 404 for unknown route', async () => {
      const res = await request(app).get('/unknown');
      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });
});
