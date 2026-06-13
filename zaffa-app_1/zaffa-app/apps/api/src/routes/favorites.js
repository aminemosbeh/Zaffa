import { Router } from 'express';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
const router = Router();

router.get('/', requireAuth, async (req, res) => {
  const favs = await prisma.favorite.findMany({
    where: { userId: req.user.id },
    include: { vendor: { include: { category: true, photos: { take: 1 } } } },
  });
  res.json(favs.map((f) => f.vendor));
});

router.post('/:vendorId', requireAuth, async (req, res) => {
  const fav = await prisma.favorite.upsert({
    where: { userId_vendorId: { userId: req.user.id, vendorId: req.params.vendorId } },
    update: {}, create: { userId: req.user.id, vendorId: req.params.vendorId },
  });
  res.json(fav);
});

router.delete('/:vendorId', requireAuth, async (req, res) => {
  await prisma.favorite.deleteMany({ where: { userId: req.user.id, vendorId: req.params.vendorId } });
  res.json({ ok: true });
});

export default router;
