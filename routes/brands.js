// backend/routes/brands.js
const express = require("express");
const {
  getBrands,
  getBrand,
  createBrand,
  updateBrand,
  deleteBrand,
} = require("../controller/brands");

const authGuard = require("../middleware/authGuard");
const { requireRoles } = require("../middleware/roleGuard");

const router = express.Router();

// Хэн ч лист, нэг бренд харах эрхтэй
router.route("/").get(getBrands);
router.route("/:id").get(getBrand);

// Зөвхөн админ бренд үүсгэх, засах, устгах эрхтэй
router.route("/").post(authGuard, requireRoles(1), createBrand);
router
  .route("/:id")
  .put(authGuard, requireRoles(1), updateBrand)
  .delete(authGuard, requireRoles(1), deleteBrand);

module.exports = router;
