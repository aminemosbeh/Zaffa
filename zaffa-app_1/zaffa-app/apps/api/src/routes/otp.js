import { Router } from 'express';
import { generateOtp, verifyOtp } from '../utils/otp.js';
import { sendSms } from '../utils/notify.js';
const router = Router();

router.post('/request', async (req, res) => {
  const { phone } = req.body || {};
  if (!phone) return res.status(400).json({ error: 'Téléphone requis' });
  const code = generateOtp(phone);
  await sendSms(phone, `Zaffa — votre code de vérification : ${code}`);
  // en dev (sans passerelle) on renvoie le code pour faciliter les tests
  res.json({ sent: true, devCode: process.env.SMS_PROVIDER_KEY ? undefined : code });
});

router.post('/verify', (req, res) => {
  const { phone, code } = req.body || {};
  res.json({ verified: verifyOtp(phone, code) });
});

export default router;
