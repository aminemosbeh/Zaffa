import { Router } from 'express';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
const router = Router();

// avis VÉRIFIÉ : on n'accepte un avis que si le couple a une réservation chez ce prestataire
router.post('/', requireAuth, async (req, res) => {
  const { vendorId, rating, comment } = req.body || {};
  if (!vendorId || !rating) return res.status(400).json({ error: 'vendorId et rating requis' });

  const hasBooking = await prisma.booking.findFirst({
    where: { userId: req.user.id, vendorId, status: { in: ['CONFIRMED'] } },
  });
  if (!hasBooking) return res.status(403).json({ error: "Vous devez avoir réservé chez ce prestataire pour laisser un avis." });

  const review = await prisma.review.create({
    data: { userId: req.user.id, vendorId, rating: Number(rating), comment, verified: true },
  });

  // recalcul de la note moyenne
  const agg = await prisma.review.aggregate({ where: { vendorId }, _avg: { rating: true }, _count: true });
  await prisma.vendorProfile.update({
    where: { id: vendorId },
    data: { ratingAvg: agg._avg.rating || 0, ratingCount: agg._count },
  });
  res.json(review);
});

export default router;
