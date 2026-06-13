import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

const app = createApp();

describe('API Zaffa — santé & routes publiques', () => {
  it('GET / renvoie le nom de l\'API', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Zaffa API');
  });

  it('GET /health est OK', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });

  it('route inconnue renvoie 404', async () => {
    const res = await request(app).get('/nope');
    expect(res.status).toBe(404);
  });

  it('refuse l\'accès admin sans token', async () => {
    const res = await request(app).get('/admin/stats');
    expect(res.status).toBe(401);
  });
});
