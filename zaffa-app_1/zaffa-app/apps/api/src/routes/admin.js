import { Router } from 'express';
import { prisma } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
const router = Router();
router.use(requireAuth, requireRole('ADMIN'));

// prestataires en attente de vérification
router.get('/vendors', async (_req, res) => {
  const vendors = await prisma.vendorProfile.findMany({
    include: { category: true, user: { select: { name: true, email: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(vendors);
});

router.patch('/vendors/:id/verify', async (req, res) => {
  const v = await prisma.vendorProfile.update({ where: { id: req.params.id }, data: { verified: true } });
  res.json(v);
});

router.patch('/vendors/:id/plan', async (req, res) => {
  const { plan, premium } = req.body || {};
  const v = await prisma.vendorProfile.update({ where: { id: req.params.id }, data: { plan, premium: !!premium } });
  res.json(v);
});

// KPIs business (voir le blueprint)
router.get('/stats', async (_req, res) => {
  const [couples, vendors, verified, bookings, reservations, leads] = await Promise.all([
    prisma.user.count({ where: { role: 'COUPLE' } }),
    prisma.vendorProfile.count(),
    prisma.vendorProfile.count({ where: { verified: true } }),
    prisma.booking.count(),
    prisma.booking.findMany({ where: { type: 'RESERVATION' }, select: { depositAmount: true } }),
    prisma.lead.count(),
  ]);
  const gmvDeposits = reservations.reduce((s, b) => s + b.depositAmount, 0);
  res.json({
    couples, vendors, verifiedVendors: verified, bookings,
    reservations: reservations.length, leads, gmvDeposits,
  });
});

export default router;
