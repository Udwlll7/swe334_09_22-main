const express = require("express");

const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controller/categories");

const authGuard = require("../middleware/authGuard");
const { requireRoles } = require("../middleware/roleGuard");

const router = express.Router();

// Бүх хэрэглэгч жагсаалт, нэгж category-г харах эрхтэй
router.route("/").get(getCategories);

// Зөвхөн админ (role = 1) category үүсгэнэ
router.route("/").post(authGuard, requireRoles(1), createCategory);

// /api/categories/:id
router
  .route("/:id")
  .get(getCategory)
  // админ л засах, устгах эрхтэй
  .put(authGuard, requireRoles(1), updateCategory)
  .delete(authGuard, requireRoles(1), deleteCategory);

module.exports = router;
