import { Router } from 'express';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
const router = Router();

// créer un RDV (visite) ou une réservation (avec acompte)
router.post('/', requireAuth, async (req, res) => {
  const { vendorId, date, time, type = 'VISIT', paymentMethod, reminderChannel = 'sms', contact } = req.body || {};
  if (!vendorId || !date || !time) return res.status(400).json({ error: 'vendorId, date et time requis' });
  const vendor = await prisma.vendorProfile.findUnique({ where: { id: vendorId } });
  if (!vendor) return res.status(404).json({ error: 'Prestataire introuvable' });

  const deposit = type === 'RESERVATION'
    ? (vendor.category === 'traiteur' ? 500 : Math.max(200, Math.round(vendor.priceFrom * 0.3)))
    : 0;

  const booking = await prisma.booking.create({
    data: {
      userId: req.user.id, vendorId, date: new Date(date), time, type,
      status: type === 'RESERVATION' ? 'CONFIRMED' : 'PENDING',
      depositAmount: deposit, paymentMethod: type === 'RESERVATION' ? paymentMethod : null,
      reminderChannel, contact: contact || req.user.phone || req.user.email,
    },
  });
  // NB : ici on planifierait l'envoi du rappel (SMS/e-mail) la veille via une file/cron.
  res.json(booking);
});

// mes RDV/réservations (couple)
router.get('/', requireAuth, async (req, res) => {
  const list = await prisma.booking.findMany({
    where: { userId: req.user.id }, orderBy: { date: 'asc' },
    include: { vendor: { include: { category: true } } },
  });
  res.json(list);
});

router.patch('/:id/cancel', requireAuth, async (req, res) => {
  const b = await prisma.booking.findUnique({ where: { id: req.params.id } });
  if (!b || b.userId !== req.user.id) return res.status(404).json({ error: 'Introuvable' });
  const updated = await prisma.booking.update({ where: { id: b.id }, data: { status: 'CANCELLED' } });
  res.json(updated);
});

export default router;
