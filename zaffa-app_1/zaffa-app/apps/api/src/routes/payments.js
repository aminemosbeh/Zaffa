import { Router } from 'express';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { getProvider } from '../payments/provider.js';
const router = Router();

// crée un lien de paiement d'acompte pour une réservation
router.post('/checkout', requireAuth, async (req, res) => {
  const { bookingId, provider = 'flouci' } = req.body || {};
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking || booking.userId !== req.user.id) return res.status(404).json({ error: 'Réservation introuvable' });
  const checkout = await getProvider(provider).createCheckout({ amount: booking.depositAmount, bookingId });
  res.json(checkout);
});

// webhook appelé par la passerelle quand le paiement est confirmé
router.post('/webhook', async (req, res) => {
  const provider = getProvider(req.query.provider);
  if (!provider.verifyWebhook(req)) return res.status(400).json({ error: 'Signature invalide' });
  const bookingId = req.body?.bookingId || req.query.b;
  if (bookingId) {
    await prisma.booking.update({ where: { id: bookingId }, data: { status: 'CONFIRMED' } }).catch(() => {});
  }
  res.json({ received: true });
});

export default router;
