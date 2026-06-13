import { Router } from 'express';
import { prisma } from '../db.js';
import { distanceKm, relevanceScore } from '../utils/geo.js';
import { requireAuth, requireRole, optionalAuth } from '../middleware/auth.js';

const router = Router();

// GET /vendors — recherche + filtres + tri (cœur du moteur de recommandation)
// query: category, gov, budgetMax, date (YYYY-MM-DD), q, lat, lng, sort=rec|rate|near|lo|hi
router.get('/', optionalAuth, async (req, res) => {
  const { category, gov, budgetMax, date, q, lat, lng, sort = 'rec' } = req.query;
  const where = {};
  if (category) where.category = { slug: String(category) };
  if (gov) where.governorate = String(gov);
  if (budgetMax) where.priceFrom = { lte: Number(budgetMax) };
  if (q) where.businessName = { contains: String(q) };

  let vendors = await prisma.vendorProfile.findMany({
    where,
    include: { category: true, photos: { orderBy: { sort: 'asc' }, take: 1 }, user: { select: { name: true } } },
  });

  // filtre "disponible à ma date"
  if (date) {
    const day = new Date(String(date)); day.setHours(0, 0, 0, 0);
    const next = new Date(day); next.setDate(day.getDate() + 1);
    const taken = await prisma.booking.findMany({
      where: { date: { gte: day, lt: next }, status: { in: ['PENDING', 'CONFIRMED'] } },
      select: { vendorId: true },
    });
    const off = await prisma.unavailable.findMany({
      where: { date: { gte: day, lt: next } }, select: { vendorId: true },
    });
    const busy = new Set([...taken, ...off].map((b) => b.vendorId));
    vendors = vendors.filter((v) => !busy.has(v.id));
  }

  const userLoc = lat && lng ? { lat: Number(lat), lng: Number(lng) } : null;
  vendors = vendors.map((v) => ({ ...v, distanceKm: userLoc ? distanceKm(userLoc, v) : null }));

  if (sort === 'rate') vendors.sort((a, b) => b.ratingAvg - a.ratingAvg || b.ratingCount - a.ratingCount);
  else if (sort === 'lo') vendors.sort((a, b) => a.priceFrom - b.priceFrom);
  else if (sort === 'hi') vendors.sort((a, b) => b.priceFrom - a.priceFrom);
  else if (sort === 'near' && userLoc) vendors.sort((a, b) => (a.distanceKm ?? 1e9) - (b.distanceKm ?? 1e9));
  else vendors.sort((a, b) => relevanceScore(b, userLoc) - relevanceScore(a, userLoc));

  res.json(vendors.map(serialize));
});

router.get('/:id', async (req, res) => {
  const v = await prisma.vendorProfile.findUnique({
    where: { id: req.params.id },
    include: {
      category: true, photos: { orderBy: { sort: 'asc' } }, services: true,
      reviews: { orderBy: { createdAt: 'desc' }, take: 10, include: { user: { select: { name: true } } } },
      user: { select: { name: true } },
    },
  });
  if (!v) return res.status(404).json({ error: 'Prestataire introuvable' });
  res.json({ ...serialize(v), services: v.services, reviews: v.reviews });
});

// disponibilités du mois : renvoie les jours réservés/indispo
router.get('/:id/availability', async (req, res) => {
  const { month } = req.query; // YYYY-MM
  const start = month ? new Date(`${month}-01`) : new Date();
  start.setDate(1); start.setHours(0, 0, 0, 0);
  const end = new Date(start); end.setMonth(end.getMonth() + 1);
  const [bk, off] = await Promise.all([
    prisma.booking.findMany({ where: { vendorId: req.params.id, date: { gte: start, lt: end }, status: { in: ['PENDING', 'CONFIRMED'] } }, select: { date: true } }),
    prisma.unavailable.findMany({ where: { vendorId: req.params.id, date: { gte: start, lt: end } }, select: { date: true } }),
  ]);
  const days = [...bk, ...off].map((d) => d.date.toISOString().slice(0, 10));
  res.json({ busy: [...new Set(days)] });
});

// le prestataire met à jour son propre profil
router.put('/me/profile', requireAuth, requireRole('VENDOR'), async (req, res) => {
  const v = await prisma.vendorProfile.findUnique({ where: { userId: req.user.id } });
  if (!v) return res.status(404).json({ error: 'Profil prestataire introuvable' });
  const { businessName, description, priceFrom, governorate, lat, lng } = req.body || {};
  const updated = await prisma.vendorProfile.update({
    where: { id: v.id },
    data: { businessName, description, priceFrom, governorate, lat, lng },
  });
  res.json(serialize(updated));
});

function serialize(v) {
  return {
    id: v.id, businessName: v.businessName, category: v.category?.slug, categoryName: v.category?.nameFr,
    governorate: v.governorate, lat: v.lat, lng: v.lng, description: v.description,
    priceFrom: v.priceFrom, currency: v.currency, verified: v.verified, premium: v.premium,
    plan: v.plan, responseRate: v.responseRate, ratingAvg: v.ratingAvg, ratingCount: v.ratingCount,
    photo: v.photos?.[0]?.url || null, distanceKm: v.distanceKm ?? null,
  };
}

export default router;
