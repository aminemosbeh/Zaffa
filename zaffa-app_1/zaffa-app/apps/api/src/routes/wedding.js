import { Router } from 'express';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
const router = Router();

// Tableau de bord du couple : budget, date, check-list, répartition (JSON)
router.get('/', requireAuth, async (req, res) => {
  let w = await prisma.wedding.findUnique({ where: { userId: req.user.id } });
  if (!w) w = await prisma.wedding.create({ data: { userId: req.user.id } });
  res.json({ ...w, checklist: safe(w.checklist), spending: safe(w.spending) });
});

router.put('/', requireAuth, async (req, res) => {
  const { date, budget, governorate, checklist, spending } = req.body || {};
  const data = {
    date: date ? new Date(date) : null,
    budget: budget != null ? Number(budget) : undefined,
    governorate,
    checklist: checklist ? JSON.stringify(checklist) : undefined,
    spending: spending ? JSON.stringify(spending) : undefined,
  };
  const w = await prisma.wedding.upsert({
    where: { userId: req.user.id },
    update: data,
    create: { userId: req.user.id, ...data },
  });
  res.json({ ...w, checklist: safe(w.checklist), spending: safe(w.spending) });
});

const safe = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
export default router;
