import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole('VENDOR'));

async function myVendor(userId) {
  return prisma.vendorProfile.findUnique({ where: { userId } });
}

// profil complet du prestataire connecté
router.get('/me', async (req, res) => {
  const v = await prisma.vendorProfile.findUnique({
    where: { userId: req.user.id },
    include: { category: true, photos: { orderBy: { sort: 'asc' } }, services: true },
  });
  if (!v) return res.status(404).json({ error: 'Profil introuvable' });
  res.json(v);
});

router.put('/me', async (req, res) => {
  const v = await myVendor(req.user.id);
  if (!v) return res.status(404).json({ error: 'Profil introuvable' });
  const schema = z.object({
    businessName: z.string().min(1).optional(),
    description: z.string().optional(),
    priceFrom: z.coerce.number().int().nonnegative().optional(),
    governorate: z.string().optional(),
    lat: z.coerce.number().optional(), lng: z.coerce.number().optional(),
  });
  const p = schema.safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: p.error.flatten() });
  const updated = await prisma.vendorProfile.update({ where: { id: v.id }, data: p.data });
  res.json(updated);
});

// galerie
router.post('/me/photos', async (req, res) => {
  const v = await myVendor(req.user.id);
  const { url } = req.body || {};
  if (!url) return res.status(400).json({ error: 'url requise' });
  const count = await prisma.photo.count({ where: { vendorId: v.id } });
  const photo = await prisma.photo.create({ data: { vendorId: v.id, url, sort: count } });
  res.json(photo);
});
router.delete('/me/photos/:id', async (req, res) => {
  const v = await myVendor(req.user.id);
  await prisma.photo.deleteMany({ where: { id: req.params.id, vendorId: v.id } });
  res.json({ ok: true });
});

// services / tarifs
router.post('/me/services', async (req, res) => {
  const v = await myVendor(req.user.id);
  const { label, price } = req.body || {};
  if (!label) return res.status(400).json({ error: 'label requis' });
  const s = await prisma.service.create({ data: { vendorId: v.id, label, price: price || 'sur devis' } });
  res.json(s);
});
router.delete('/me/services/:id', async (req, res) => {
  const v = await myVendor(req.user.id);
  await prisma.service.deleteMany({ where: { id: req.params.id, vendorId: v.id } });
  res.json({ ok: true });
});

// agenda de disponibilité (jours bloqués par le prestataire)
router.get('/me/unavailable', async (req, res) => {
  const v = await myVendor(req.user.id);
  const days = await prisma.unavailable.findMany({ where: { vendorId: v.id }, orderBy: { date: 'asc' } });
  res.json(days.map((d) => d.date.toISOString().slice(0, 10)));
});
router.post('/me/unavailable', async (req, res) => {
  const v = await myVendor(req.user.id);
  const { date } = req.body || {};
  if (!date) return res.status(400).json({ error: 'date requise' });
  const d = await prisma.unavailable.create({ data: { vendorId: v.id, date: new Date(date) } });
  res.json(d);
});
router.delete('/me/unavailable', async (req, res) => {
  const v = await myVendor(req.user.id);
  const { date } = req.body || {};
  const day = new Date(date); day.setHours(0, 0, 0, 0);
  const next = new Date(day); next.setDate(day.getDate() + 1);
  await prisma.unavailable.deleteMany({ where: { vendorId: v.id, date: { gte: day, lt: next } } });
  res.json({ ok: true });
});

// statistiques du prestataire (mini-analytics)
router.get('/me/stats', async (req, res) => {
  const v = await myVendor(req.user.id);
  const [leads, won, bookings, reservations, favs] = await Promise.all([
    prisma.lead.count({ where: { vendorId: v.id } }),
    prisma.lead.count({ where: { vendorId: v.id, status: 'WON' } }),
    prisma.booking.count({ where: { vendorId: v.id } }),
    prisma.booking.count({ where: { vendorId: v.id, type: 'RESERVATION' } }),
    prisma.favorite.count({ where: { vendorId: v.id } }),
  ]);
  res.json({
    leads, won, bookings, reservations, favorites: favs,
    conversion: leads ? Math.round((won / leads) * 100) : 0,
    ratingAvg: v.ratingAvg, ratingCount: v.ratingCount, plan: v.plan, verified: v.verified,
  });
});

export default router;
