// OTP par téléphone (démo en mémoire ; en production : Redis + TTL).
const store = new Map(); // phone -> { code, expires }
export function generateOtp(phone) {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  store.set(phone, { code, expires: Date.now() + 5 * 60_000 });
  return code;
}
export function verifyOtp(phone, code) {
  const e = store.get(phone);
  if (!e || e.expires < Date.now()) return false;
  const ok = e.code === String(code);
  if (ok) store.delete(phone);
  return ok;
}
