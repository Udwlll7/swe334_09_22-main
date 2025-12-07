// backend/routes/adminOrders.js
const express = require("express");
const authGuard = require("../middleware/authGuard");
const { requireRoles } = require("../middleware/roleGuard");
const Order = require("../models/order");

const router = express.Router();

// GET /api/admin/orders?status=PAID
router.get("/", authGuard, requireRoles(1), async (req, res, next) => {
  try {
    const status = req.query.status || null;
    const orders = await Order.getOrdersByStatus(status);
    res.status(200).json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/orders/:id/logs
router.get("/:id/logs", authGuard, requireRoles(1), async (req, res, next) => {
  try {
    const logs = await Order.getOrderLogs(req.params.id);
    res.status(200).json({ success: true, data: logs });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
