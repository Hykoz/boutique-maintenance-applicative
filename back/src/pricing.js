const PROMO_CODES = { BIENVENUE10: 10 };
const SHIPPING = 4.9;
const FREE_SHIPPING_THRESHOLD = 50;

// Livraison offerte dès 50 € après remise (seuil inclus)
function computeShipping(amountAfterDiscount) {
  return amountAfterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING;
}

// Détail complet : sous-total, remise, livraison, total
function computeTotals(subtotal, promoCode) {
  let discount = 0;
  if (promoCode && PROMO_CODES[promoCode]) {
    discount = subtotal * PROMO_CODES[promoCode] / 100;
  }
  const shipping = computeShipping(subtotal - discount);
  const total = subtotal - discount + shipping;
  return { subtotal, discount, shipping, total };
}

module.exports = { PROMO_CODES, SHIPPING, FREE_SHIPPING_THRESHOLD, computeShipping, computeTotals };
