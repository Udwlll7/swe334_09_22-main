const Order = require("../models/order");

exports.createOrder = async (req, res) => {
  try {
    const newOrder = await Order.createOrder(req.body);
    res.status(201).json(newOrder);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.getOrders();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.getOrderById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateOrder = async (req, res) => {
  try {
    console.log(req.body);
    console.log(req.params.id);
    const updated = await Order.updateOrder(req.params.id, req.body);
    if (!updated) return res.status(404).json({ message: "Order not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteOrder = async (req, res) => {
  try {
    const deleted = await Order.deleteOrder(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Order not found" });
    res.json({ message: "Order deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.payOrder = async (req, res) => {
  try {
    const orderId = req.params.id;
    const updatedOrder = await Order.payOrder(orderId);
    res.json({
      message: "Төлбөр амжилттай. Захиалга PAID боллоо.",
      order: updatedOrder,
    });
  } catch (err) {
    // Model дээр шидэж буй алдаануудаар status ялгаж болно
    if (err.message === "ORDER_NOT_FOUND") {
      return res.status(404).json({ error: "Order not found" });
    }
    if (err.message === "ORDER_ALREADY_PAID") {
      return res.status(400).json({ error: "Order already paid" });
    }
    if (err.message.startsWith("INSUFFICIENT_STOCK")) {
      return res.status(400).json({ error: err.message });
    }
    if (err.message === "ORDER_HAS_NO_ITEMS") {
      return res.status(400).json({ error: "Order has no items" });
    }

    console.error(err);
    res.status(500).json({ error: err.message });
  }
};
