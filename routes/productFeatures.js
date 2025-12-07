const express = require("express");
const {
  getProductFeatures,
  addProductFeature,
  deleteProductFeature,
} = require("../controller/productFeatures");

const authGuard = require("../middleware/authGuard");
const { requireRoles } = require("../middleware/roleGuard");

const router = express.Router({ mergeParams: true });

// GET /api/products/:productId/features
router.get("/", getProductFeatures);

// POST /api/products/:productId/features  (админ)
router.post("/", authGuard, requireRoles(1), addProductFeature);

// DELETE /api/products/:productId/features/:id  (админ)
router.delete("/:id", authGuard, requireRoles(1), deleteProductFeature);

module.exports = router;
