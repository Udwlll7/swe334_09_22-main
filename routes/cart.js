// routes/cart.js
const express = require("express");
const router = express.Router();
const authGuard = require("../middleware/authGuard");
const Cart = require("../models/cart");
const Order = require("../models/order");

// POST /cart/checkout  → cart-аас order үүсгэнэ
router.post("/checkout", authGuard, async (req, res) => {
  try {
    const customerId = req.user.id; // эсвэл req.body.customer_id

    // 1. Хэрэглэгчийн cart-ийн item-уудыг авах
    const cartItems = await Cart.getCartItemsByCustomer(customerId);

    if (!cartItems || cartItems.length === 0) {
      return res.status(400).json({ error: "Cart хоосон байна." });
    }

    // 2. Нийт дүн тооцоолох
    let totalAmount = 0;
    for (const item of cartItems) {
      totalAmount += Number(item.price) * item.quantity;
    }

    // 3. Order үүсгэх
    const orderData = {
      customer_id: customerId,
      order_date: new Date(),          
      order_status: "PENDING",
      pre_amount: 0,
      is_pre_amount_paid: false,
      total_amount: totalAmount,
      paid_amount: 0,
      customer_description: null,
    };

    const newOrder = await Order.createOrder(orderData);

    // 4. Order items-ийг order_items хүснэгтэд хадгалах
    await Order.insertOrderItems(newOrder.id, cartItems);

    // 5. Cart-ыг цэвэрлэх
    await Cart.clearCart(customerId);

    return res.status(201).json({
      message: "Cart-аас захиалга амжилттай үүсгэлээ.",
      order: newOrder,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
