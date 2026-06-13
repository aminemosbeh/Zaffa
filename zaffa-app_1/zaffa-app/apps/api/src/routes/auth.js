import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../db.js';
import { signToken } from '../utils/jwt.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role });

router.post('/register', async (req, res) => {
  const schema = z.object({
    name: z.string().min(1), email: z.string().email(), password: z.string().min(6),
    phone: z.string().optional(),
    role: z.enum(['COUPLE', 'VENDOR']).default('COUPLE'),
    // si VENDOR :
    businessName: z.string().optional(), categorySlug: z.string().optional(), governorate: z.string().optional(),
  });
  const p = schema.safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: p.error.flatten() });
  const data = p.data;

  const exists = await prisma.user.findUnique({ where: { email: data.email } });
  if (exists) return res.status(409).json({ error: 'Cet e-mail est déjà utilisé' });

  const passwordHash = await bcrypt.hash(data.password, 10);
  const user = await prisma.user.create({
    data: { name: data.name, email: data.email, phone: data.phone, role: data.role, passwordHash },
  });

  if (data.role === 'VENDOR') {
    const cat = await prisma.category.findUnique({ where: { slug: data.categorySlug || 'salle' } });
    await prisma.vendorProfile.create({
      data: {
        userId: user.id,
        businessName: data.businessName || data.name,
        categoryId: cat?.id,
        governorate: data.governorate || 'Tunis',
        plan: 'FREE', verified: false,
      },
    });
  }
  res.json({ token: signToken(user), user: publicUser(user) });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  const user = await prisma.user.findUnique({ where: { email: email || '' } });
  if (!user) return res.status(401).json({ error: 'Identifiants incorrects' });
  const ok = await bcrypt.compare(password || '', user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Identifiants incorrects' });
  res.json({ token: signToken(user), user: publicUser(user) });
});

router.get('/me', requireAuth, async (req, res) => res.json({ user: publicUser(req.user) }));

export default router;
