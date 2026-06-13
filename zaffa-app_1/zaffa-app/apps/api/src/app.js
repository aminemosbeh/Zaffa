import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import auth from './routes/auth.js';
import otp from './routes/otp.js';
import categories from './routes/categories.js';
import vendors from './routes/vendors.js';
import vendorSelf from './routes/vendorSelf.js';
import bookings from './routes/bookings.js';
import favorites from './routes/favorites.js';
import reviews from './routes/reviews.js';
import leads from './routes/leads.js';
import wedding from './routes/wedding.js';
import payments from './routes/payments.js';
import admin from './routes/admin.js';
import ai from './routes/ai.js';
import upload from './routes/upload.js';

export function createApp() {
  const app = express();
  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));
  if (process.env.NODE_ENV !== 'test') app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

  app.use(rateLimit({ windowMs: 60_000, max: 200, standardHeaders: true, legacyHeaders: false }));
  const authLimiter = rateLimit({ windowMs: 15 * 60_000, max: 30, message: { error: 'Trop de tentatives, réessayez plus tard.' } });

  app.get('/', (_req, res) => res.json({ name: 'Zaffa API', status: 'ok', version: '0.1.0' }));
  app.get('/health', (_req, res) => res.json({ ok: true, uptime: process.uptime() }));

  app.use('/auth', authLimiter, auth);
  app.use('/otp', authLimiter, otp);
  app.use('/categories', categories);
  app.use('/vendors', vendors);
  app.use('/vendor', vendorSelf);
  app.use('/bookings', bookings);
  app.use('/favorites', favorites);
  app.use('/reviews', reviews);
  app.use('/leads', leads);
  app.use('/wedding', wedding);
  app.use('/payments', payments);
  app.use('/ai', ai);
  app.use('/upload', upload);
  app.use('/admin', admin);

  app.use((_req, res) => res.status(404).json({ error: 'Route introuvable' }));
  app.use((err, _req, res, _next) => { console.error(err); res.status(err.status || 500).json({ error: err.publicMessage || 'Erreur serveur' }); });
  return app;
}
