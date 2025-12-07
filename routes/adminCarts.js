// backend/routes/adminCarts.js
const express = require("express");
const authGuard = require("../middleware/authGuard");
const { requireRoles } = require("../middleware/roleGuard");
const Cart = require("../models/cart");

const router = express.Router();

// GET /api/admin/carts
// Сагсанд хийгээд аваагүй бүх бүтээгдэхүүний жагсаалт (cart_items)
router.get("/", authGuard, requireRoles(1), async (req, res, next) => {
  try {
    const items = await Cart.getAllCartItemsAdmin();
    res.status(200).json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
