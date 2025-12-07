// controller/cart.js
const Cart = require("../models/cart");

exports.getMyCart = async (req, res) => {
  try {
    const userId = req.user.id; // JWT-с ирнэ
    const items = await Cart.getCartByUser(userId);

    res.json({
      success: true,
      data: items,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Cart fetch failed" });
  }
};

exports.addToCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { product_id, quantity } = req.body;

    if (!product_id) {
      return res
        .status(400)
        .json({ success: false, message: "product_id заавал хэрэгтэй" });
    }

    const item = await Cart.addToCart({
      user_id: userId,
      product_id,
      quantity,
    });

    res.status(201).json({
      success: true,
      data: item,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Add to cart failed" });
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const deleted = await Cart.deleteCartItem(id, userId);
    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, message: "Cart item oldsongui" });
    }

    res.json({
      success: true,
      message: "Cart item deleted",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Delete failed" });
  }
};
