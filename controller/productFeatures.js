const PF = require("../models/ProductFeature");

// Тухайн product-ийн бүх онцлог авах
exports.getProductFeatures = async (req, res, next) => {
  try {
    const productId = req.params.productId;
    const features = await PF.getFeaturesByProduct(productId);
    res.status(200).json({ success: true, data: features });
  } catch (err) {
    next(err);
  }
};

// Нэг онцлог нэмэх
exports.addProductFeature = async (req, res, next) => {
  try {
    const dto = {
      product_id: req.params.productId,
      feature_ref_id: req.body.feature_ref_id,
      value: req.body.value,
    };
    const feature = await PF.addFeatureToProduct(dto);
    res.status(201).json({ success: true, data: feature });
  } catch (err) {
    next(err);
  }
};

// Онцлог устгах
exports.deleteProductFeature = async (req, res, next) => {
  try {
    const feature = await PF.deleteFeature(req.params.id);
    if (!feature) {
      return res
        .status(404)
        .json({ success: false, message: "Онцлог олдсонгүй" });
    }
    res.status(200).json({ success: true, data: feature });
  } catch (err) {
    next(err);
  }
};
