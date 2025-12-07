const Category = require("../models/Category");

// Бүх категори авах
exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Category.getAllCategories();
    res.status(200).json({ success: true, data: categories });
  } catch (err) {
    next(err);
  }
};

// Нэг категори id-р нь авах
exports.getCategory = async (req, res, next) => {
  try {
    const category = await Category.getCategoryById(req.params.id);
    if (!category) {
      return res
        .status(404)
        .json({ success: false, message: "Категори олдсонгүй" });
    }
    res.status(200).json({ success: true, data: category });
  } catch (err) {
    next(err);
  }
};

// Шинэ категори үүсгэх
exports.createCategory = async (req, res, next) => {
  try {
    const category = await Category.createCategory(req.body);
    res.status(201).json({ success: true, data: category });
  } catch (err) {
    next(err);
  }
};

// Категори засах
exports.updateCategory = async (req, res, next) => {
  try {
    const category = await Category.updateCategory(req.params.id, req.body);
    if (!category) {
      return res
        .status(404)
        .json({ success: false, message: "Категори олдсонгүй" });
    }
    res.status(200).json({ success: true, data: category });
  } catch (err) {
    next(err);
  }
};

// Категори устгах
exports.deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.deleteCategory(req.params.id);
    if (!category) {
      return res
        .status(404)
        .json({ success: false, message: "Категори олдсонгүй" });
    }
    res.status(200).json({ success: true, data: category });
  } catch (err) {
    next(err);
  }
};
