import { Router } from 'express';
import { prisma } from '../db.js';
const router = Router();
router.get('/', async (_req, res) => {
  const cats = await prisma.category.findMany({
    orderBy: { order: 'asc' },
    include: { _count: { select: { vendors: true } } },
  });
  res.json(cats.map((c) => ({
    id: c.id, slug: c.slug, nameFr: c.nameFr, nameAr: c.nameAr,
    tier: c.tier, icon: c.icon, vendorCount: c._count.vendors,
  })));
});
export default router;
