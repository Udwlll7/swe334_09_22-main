// server.js
require("dotenv").config();

const express = require("express");
const bodyParser = require("body-parser");
const { connectDB } = require("./db");

const errorHandler = require("./middleware/error");
const logger = require("./middleware/logger");

const categoriesRoutes = require("./routes/categories");
const authRoutes = require("./routes/auth");
const appRoutes = require("./routes/app");
const ordersRoutes = require("./routes/order");
const cartRoutes = require("./routes/cart");
const brandsRoutes = require("./routes/brands");
const productsRoutes = require("./routes/products");
const adminOrdersRoutes = require("./routes/adminOrders");
const adminCartsRoutes = require("./routes/adminCarts");

const PORT = process.env.PORT || 5000;

// ЭНД app-аа эхлээд үүсгэнэ
const app = express();

// parsers
app.use(express.json());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// logger
app.use(logger);

// routes
app.use("/api", appRoutes);
app.use("/api/categories", categoriesRoutes);
app.use("/api/brands", brandsRoutes);
app.use("/api/products", productsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", ordersRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/admin/orders", adminOrdersRoutes);
app.use("/api/admin/carts", adminCartsRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Not found" });
});

// error handler
app.use(errorHandler);

// DB connect + start server
(async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
})();
