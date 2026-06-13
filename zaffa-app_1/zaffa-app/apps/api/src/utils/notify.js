// Abstraction d'envoi — branchez ici votre passerelle SMS (TT/Orange, Twilio…) et SMTP.
// En l'absence de clés, on logge simplement (utile en développement).
export async function sendSms(to, message) {
  if (!process.env.SMS_PROVIDER_KEY) { console.log(`📲 [SMS→${to}] ${message}`); return { ok: true, mocked: true }; }
  // TODO: appel réel à la passerelle SMS
  return { ok: true };
}
export async function sendEmail(to, subject, body) {
  if (!process.env.SMTP_URL) { console.log(`✉️  [EMAIL→${to}] ${subject} — ${body}`); return { ok: true, mocked: true }; }
  // TODO: nodemailer / service e-mail
  return { ok: true };
}
export const notifyBooking = (b, vendorName) => {
  const when = new Date(b.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  const msg = `Zaffa — Rappel : votre ${b.type === 'RESERVATION' ? 'réservation' : 'rendez-vous'} avec ${vendorName} le ${when} à ${b.time}.`;
  return b.reminderChannel === 'email'
    ? sendEmail(b.contact, 'Rappel de votre rendez-vous', msg)
    : sendSms(b.contact, msg);
};
