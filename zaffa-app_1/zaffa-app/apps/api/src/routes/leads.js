import { Router } from 'express';
import { prisma } from '../db.js';
import { requireAuth, requireRole, optionalAuth } from '../middleware/auth.js';
const router = Router();

// demande de devis (couple connecté ou invité)
router.post('/', optionalAuth, async (req, res) => {
  const { vendorId, name, weddingDate, guests, message } = req.body || {};
  if (!vendorId || !name) return res.status(400).json({ error: 'vendorId et name requis' });
  const lead = await prisma.lead.create({
    data: {
      vendorId, userId: req.user?.id || null, name,
      weddingDate: weddingDate ? new Date(weddingDate) : null,
      guests: guests ? Number(guests) : null, message,
    },
  });
  res.json(lead);
});

// leads reçus par le prestataire (CRM)
router.get('/vendor', requireAuth, requireRole('VENDOR'), async (req, res) => {
  const v = await prisma.vendorProfile.findUnique({ where: { userId: req.user.id } });
  const leads = await prisma.lead.findMany({ where: { vendorId: v?.id }, orderBy: { createdAt: 'desc' } });
  res.json(leads);
});

router.patch('/:id', requireAuth, requireRole('VENDOR'), async (req, res) => {
  const { status } = req.body || {};
  const lead = await prisma.lead.update({ where: { id: req.params.id }, data: { status } });
  res.json(lead);
});

export default router;
