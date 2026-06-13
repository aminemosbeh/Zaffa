// Worker de rappels : envoie un SMS/e-mail la veille de chaque RDV.
// Lancement planifié (cron) :  node src/workers/reminders.js
// Exécution immédiate (test) : node src/workers/reminders.js --now
import 'dotenv/config';
import cron from 'node-cron';
import { prisma } from '../db.js';
import { notifyBooking } from '../utils/notify.js';

async function runOnce() {
  const start = new Date(); start.setDate(start.getDate() + 1); start.setHours(0, 0, 0, 0);
  const end = new Date(start); end.setDate(start.getDate() + 1);
  const due = await prisma.booking.findMany({
    where: { date: { gte: start, lt: end }, status: { in: ['PENDING', 'CONFIRMED'] }, reminderSent: false },
    include: { vendor: true },
  });
  for (const b of due) {
    await notifyBooking(b, b.vendor?.businessName || 'votre prestataire');
    await prisma.booking.update({ where: { id: b.id }, data: { reminderSent: true } });
  }
  console.log(`✦ Rappels envoyés : ${due.length}`);
  return due.length;
}

if (process.argv.includes('--now')) {
  runOnce().then(() => process.exit(0));
} else {
  // tous les jours à 09:00 (heure du serveur)
  cron.schedule('0 9 * * *', runOnce);
  console.log('✦ Worker de rappels actif (quotidien à 09:00).');
}
