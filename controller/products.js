const Product = require("../models/Product");

// Бүх бүтээгдэхүүн (лист)
exports.getProducts = async (req, res, next) => {
  try {
    const products = await Product.getAllProducts();
    res.status(200).json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
};

// Нэг бүтээгдэхүүн id-р нь авах
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.getProductById(req.params.id);
    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: "Бүтээгдэхүүн олдсонгүй" });
    }
    res.status(200).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

// Шинэ бүтээгдэхүүн үүсгэх
exports.createProduct = async (req, res, next) => {
  try {
    const product = await Product.createProduct(req.body);
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

// Бүтээгдэхүүн засах
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.updateProduct(req.params.id, req.body);
    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: "Бүтээгдэхүүн олдсонгүй" });
    }
    res.status(200).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

// Бүтээгдэхүүн устгах
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.deleteProduct(req.params.id);
    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: "Бүтээгдэхүүн олдсонгүй" });
    }
    res.status(200).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};
