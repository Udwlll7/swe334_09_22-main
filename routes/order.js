const express = require("express");
const router = express.Router();

const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
  payOrder, // 🔥 ШИНЭ
} = require("../controller/orders");

const authGuard = require("../middleware/authGuard");

// Public routes
router.get("/", getOrders);
router.get("/:id", getOrderById);

// Protected routes
router.post("/", authGuard, createOrder);
router.put("/:id", authGuard, updateOrder);
router.delete("/:id", authGuard, deleteOrder);

// 🔥 ШИНЭ: Төлбөр хийх (Cart → төлбөр баталгаажуулах)
router.post("/:id/pay", authGuard, payOrder);

module.exports = router;
