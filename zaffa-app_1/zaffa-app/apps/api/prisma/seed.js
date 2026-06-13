import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();

const GEO = {
  'Tunis': [36.806, 10.181], 'Ariana': [36.862, 10.195], 'Ben Arous': [36.753, 10.228],
  'Nabeul / Hammamet': [36.42, 10.68], 'Sousse': [35.825, 10.608], 'Monastir': [35.778, 10.826],
  'Sfax': [34.74, 10.76], 'Bizerte': [37.274, 9.873], 'Kairouan': [35.678, 10.096],
};

const CATEGORIES = [
  // MVP
  ['salle', 'Salles des fêtes', 'MVP'], ['photo', 'Photo & Vidéo', 'MVP'],
  ['traiteur', 'Traiteurs', 'MVP'], ['deco', 'Décoration', 'MVP'],
  ['musique', 'DJ & Animation', 'MVP'], ['robe', 'Robes de mariée', 'MVP'],
  ['beaute', 'Coiffure & Maquillage', 'MVP'], ['planner', 'Wedding Planner', 'MVP'],
  // Featured
  ['pack', 'Packages tout-compris', 'FEATURED'], ['honeymoon', 'Voyage de noces', 'FEATURED'],
  // Phase 2
  ['voiture', 'Location voitures', 'PHASE2'], ['bijoux', 'Bijoux & Alliances', 'PHASE2'],
  ['henna', 'Henné & Hammam', 'PHASE2'], ['invit', 'Invitations & Faire-part', 'PHASE2'],
  ['gateau', 'Pâtisserie & Gâteau', 'PHASE2'], ['costume', 'Costumes hommes', 'PHASE2'],
  ['cadeaux', 'Cadeaux invités', 'PHASE2'], ['son', 'Sonorisation & Lumière', 'PHASE2'],
  ['securite', 'Sécurité & Valet', 'PHASE2'], ['hebergement', "Hôtels & Maisons d'hôtes", 'PHASE2'],
  ['mobilier', 'Tentes & Mobilier', 'PHASE2'],
];

const VENDORS = [
  ['Palais Yasmine', 'salle', 'Tunis', 6500, 4.9, 128, true, 'PREMIUM', 97],
  ['Dar El Aroussa', 'salle', 'Nabeul / Hammamet', 4200, 4.7, 86, false, 'PRO', 88],
  ['Le Royal Sfax', 'salle', 'Sfax', 5200, 4.8, 97, true, 'PREMIUM', 94],
  ['Studio Amine', 'photo', 'Tunis', 1900, 4.9, 188, true, 'PREMIUM', 98],
  ['Memora Films', 'photo', 'Sousse', 1500, 4.8, 104, false, 'PRO', 89],
  ['Délices Royales', 'traiteur', 'Tunis', 42, 4.8, 140, true, 'PREMIUM', 93],
  ['Festin Méditerranée', 'traiteur', 'Sfax', 48, 4.9, 71, false, 'PRO', 91],
  ['Jasmin Déco Events', 'deco', 'Ariana', 2200, 4.9, 96, true, 'PREMIUM', 95],
  ['Zaffa Andalouse', 'musique', 'Tunis', 1400, 4.8, 77, true, 'PRO', 92],
  ['Maison Leïla Couture', 'robe', 'Tunis', 1800, 4.9, 152, true, 'PREMIUM', 96],
  ['Glamour Studio', 'beaute', 'Tunis', 450, 4.9, 130, true, 'PREMIUM', 96],
  ['Perfect Day Planner', 'planner', 'Tunis', 2500, 4.9, 73, true, 'PREMIUM', 99],
  ['Pack Sérénité', 'pack', 'Tunis', 18000, 4.9, 52, true, 'PREMIUM', 97],
  ['Évasion Lune de Miel', 'honeymoon', 'Tunis', 3500, 4.9, 64, true, 'PREMIUM', 95],
];

const SERVICES = {
  salle: [['Location de la salle (soirée)', '{p} DT'], ['Sonorisation & éclairage', '800 DT'], ['Service voiturier', '350 DT']],
  photo: [['Reportage photo + vidéo', '{p} DT'], ['Captation drone', '400 DT'], ['Album premium', '350 DT']],
  traiteur: [['Menu / convive', '{p} DT'], ['Buffet sucré', '12 DT/pers.'], ['Stations live', 'sur devis']],
  default: [['Prestation', '{p} DT'], ['Acompte à la réservation', '30 %'], ['Conditions flexibles', 'incluses']],
};

async function main() {
  console.log('Seed Zaffa…');
  // catégories
  const catBySlug = {};
  for (let i = 0; i < CATEGORIES.length; i++) {
    const [slug, nameFr, tier] = CATEGORIES[i];
    const c = await prisma.category.upsert({
      where: { slug }, update: { nameFr, tier, order: i, icon: slug },
      create: { slug, nameFr, tier, order: i, icon: slug },
    });
    catBySlug[slug] = c;
  }

  // comptes de démo
  const pass = await bcrypt.hash('password123', 10);
  await prisma.user.upsert({
    where: { email: 'admin@zaffa.tn' }, update: {},
    create: { name: 'Admin Zaffa', email: 'admin@zaffa.tn', passwordHash: pass, role: 'ADMIN' },
  });
  await prisma.user.upsert({
    where: { email: 'sarra@example.com' }, update: {},
    create: { name: 'Sarra Ben Ali', email: 'sarra@example.com', phone: '22333444', passwordHash: pass, role: 'COUPLE' },
  });

  // prestataires (un compte VENDOR + profil par prestataire)
  for (let i = 0; i < VENDORS.length; i++) {
    const [name, cat, gov, price, rating, count, premium, plan, resp] = VENDORS[i];
    const email = `vendor${i}@zaffa.tn`;
    const u = await prisma.user.upsert({
      where: { email }, update: {},
      create: { name, email, passwordHash: pass, role: 'VENDOR' },
    });
    const [lat, lng] = GEO[gov] || [35.5, 10];
    const jitter = (n) => ((n * 73) % 100) / 100 - 0.5;
    const existing = await prisma.vendorProfile.findUnique({ where: { userId: u.id } });
    if (existing) continue;
    const v = await prisma.vendorProfile.create({
      data: {
        userId: u.id, businessName: name, categoryId: catBySlug[cat].id, governorate: gov,
        lat: lat + jitter(i) * 0.06, lng: lng + jitter(i + 7) * 0.06,
        description: `${name} — prestataire de référence à ${gov}.`,
        priceFrom: price, verified: true, premium, plan, responseRate: resp,
        ratingAvg: rating, ratingCount: count,
      },
    });
    const svc = SERVICES[cat] || SERVICES.default;
    await prisma.service.createMany({ data: svc.map(([label, p]) => ({ vendorId: v.id, label, price: p.replace('{p}', price) })) });
    await prisma.photo.create({ data: { vendorId: v.id, url: `https://picsum.photos/seed/${v.id}/800/600`, sort: 0 } });
  }

  console.log('✦ Seed terminé. Comptes : admin@zaffa.tn / sarra@example.com / vendor0@zaffa.tn — mot de passe : password123');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
