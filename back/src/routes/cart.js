const express = require('express');
const pool = require('../db');

const router = express.Router();

const { computeTotals } = require('../pricing');

// Calcule le détail du panier : sous-total, remise, livraison, total
router.post('/total', async (req, res, next) => {
  try {
    const { items, promoCode } = req.body;

    let subtotal = 0;
    for (const item of items) {
      const result = await pool.query('SELECT price FROM products WHERE id = $1', [item.productId]);
      if (result.rows.length === 0) {
        return res.status(400).json({ error: `Produit ${item.productId} introuvable` });
      }
      subtotal += parseFloat(result.rows[0].price) * item.quantity;
    }

    res.json(computeTotals(subtotal, promoCode));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
