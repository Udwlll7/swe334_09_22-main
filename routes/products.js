const express = require("express");
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controller/products");
const productFeaturesRoutes = require("./productFeatures");
const authGuard = require("../middleware/authGuard");
const { requireRoles } = require("../middleware/roleGuard");

const router = express.Router();

// Бүх бүтээгдэхүүн / нэг бүтээгдэхүүн
router.route("/").get(getProducts);
router.route("/:id").get(getProduct);

// Зөвхөн админ үүсгэх/засах/устгах
router.route("/").post(authGuard, requireRoles(1), createProduct);
router
  .route("/:id")
  .put(authGuard, requireRoles(1), updateProduct)
  .delete(authGuard, requireRoles(1), deleteProduct);

// ⬇ /api/products/:productId/features route-ыг холбож байна
router.use("/:productId/features", productFeaturesRoutes);

module.exports = router;
