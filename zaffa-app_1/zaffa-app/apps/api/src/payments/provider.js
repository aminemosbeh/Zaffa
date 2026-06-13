// Abstraction de paiement — implémentez un provider par passerelle (Flouci, D17, e-Dinar…).
// Tant que les clés ne sont pas fournies, on simule un lien de paiement (sandbox).
const APP_URL = process.env.APP_URL || 'http://localhost:5173';

class FlouciProvider {
  constructor(key) { this.key = key; this.name = 'Flouci'; }
  async createCheckout({ amount, bookingId }) {
    if (!this.key) {
      // mode démo : lien factice qui pointe vers une page de confirmation simulée
      return { provider: this.name, paymentId: 'mock_' + bookingId, url: `${APP_URL}/paiement/mock?b=${bookingId}` };
    }
    // TODO: appel réel à l'API Flouci pour générer un lien de paiement
    throw new Error('Provider réel non encore implémenté');
  }
  verifyWebhook(/* req */) { return true; } // TODO: vérifier la signature
}

const providers = {
  flouci: new FlouciProvider(process.env.PAYMENT_FLOUCI_KEY),
};
export function getProvider(name = 'flouci') {
  return providers[name] || providers.flouci;
}
