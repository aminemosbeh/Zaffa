import { Router } from 'express';
import { prisma } from '../db.js';
import { relevanceScore } from '../utils/geo.js';
const router = Router();

// Assistant de recherche en langage naturel.
// Ex : « salle 300 personnes, moins de 5000 DT, près de Sousse »
// Parseur par règles (zéro dépendance). Branchable sur un LLM ensuite.
const CAT_WORDS = {
  salle: ['salle', 'fête', 'mariage'], photo: ['photo', 'vidéo', 'photographe', 'vidéaste'],
  traiteur: ['traiteur', 'menu', 'buffet', 'couscous'], deco: ['déco', 'decoration', 'fleurs', 'kosha'],
  musique: ['dj', 'orchestre', 'zaffa', 'animation', 'musique'], robe: ['robe', 'mariée'],
  beaute: ['coiffure', 'maquillage', 'beauté', 'henné'], planner: ['planner', 'organisation', 'wedding planner'],
  honeymoon: ['voyage', 'noces', 'lune de miel'], pack: ['pack', 'package', 'tout compris'],
};
const GOVS = ['Tunis', 'Ariana', 'Ben Arous', 'Nabeul', 'Hammamet', 'Sousse', 'Monastir', 'Sfax', 'Bizerte', 'Kairouan'];

function parse(query) {
  const q = (query || '').toLowerCase();
  const f = {};
  for (const [slug, words] of Object.entries(CAT_WORDS)) if (words.some((w) => q.includes(w))) { f.category = slug; break; }
  for (const g of GOVS) if (q.includes(g.toLowerCase())) { f.gov = g; break; }
  const budget = q.match(/(\d[\d\s.]*)\s*(dt|dinar|tnd)/);
  if (budget) f.budgetMax = Number(budget[1].replace(/[\s.]/g, ''));
  const guests = q.match(/(\d+)\s*(personnes|invités|pers)/);
  if (guests) f.guests = Number(guests[1]);
  return f;
}

router.post('/search', async (req, res) => {
  const filters = parse(req.body?.query);
  const where = {};
  if (filters.category) where.category = { slug: filters.category };
  if (filters.gov) where.governorate = { contains: filters.gov };
  if (filters.budgetMax) where.priceFrom = { lte: filters.budgetMax };
  let vendors = await prisma.vendorProfile.findMany({ where, include: { category: true, photos: { take: 1 } } });
  vendors.sort((a, b) => relevanceScore(b) - relevanceScore(a));
  res.json({
    interpreted: filters,
    results: vendors.slice(0, 12).map((v) => ({
      id: v.id, businessName: v.businessName, category: v.category?.slug, categoryName: v.category?.nameFr,
      governorate: v.governorate, priceFrom: v.priceFrom, ratingAvg: v.ratingAvg, ratingCount: v.ratingCount,
      premium: v.premium, photo: v.photos?.[0]?.url || null, lat: v.lat, lng: v.lng,
    })),
  });
});

export default router;
