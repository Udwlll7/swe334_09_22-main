// backend/controller/brands.js
const Brand = require("../models/Brand");

// Бүх брэнд
exports.getBrands = async (req, res, next) => {
  try {
    const brands = await Brand.getAllBrands();
    res.status(200).json({ success: true, data: brands });
  } catch (err) {
    next(err);
  }
};

// Нэг брэнд
exports.getBrand = async (req, res, next) => {
  try {
    const brand = await Brand.getBrandById(req.params.id);
    if (!brand) {
      return res
        .status(404)
        .json({ success: false, message: "Брэнд олдсонгүй" });
    }
    res.status(200).json({ success: true, data: brand });
  } catch (err) {
    next(err);
  }
};

// Шинэ брэнд үүсгэх
exports.createBrand = async (req, res, next) => {
  try {
    const brand = await Brand.createBrand(req.body);
    res.status(201).json({ success: true, data: brand });
  } catch (err) {
    next(err);
  }
};

// Брэнд засах
exports.updateBrand = async (req, res, next) => {
  try {
    const brand = await Brand.updateBrand(req.params.id, req.body);
    if (!brand) {
      return res
        .status(404)
        .json({ success: false, message: "Брэнд олдсонгүй" });
    }
    res.status(200).json({ success: true, data: brand });
  } catch (err) {
    next(err);
  }
};

// Брэнд устгах
exports.deleteBrand = async (req, res, next) => {
  try {
    const brand = await Brand.deleteBrand(req.params.id);
    if (!brand) {
      return res
        .status(404)
        .json({ success: false, message: "Брэнд олдсонгүй" });
    }
    res.status(200).json({ success: true, data: brand });
  } catch (err) {
    next(err);
  }
};
