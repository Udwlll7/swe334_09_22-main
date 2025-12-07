// models/Product.js
const { pool } = require("../db");

const tableName = "products";

// Бүх бүтээгдэхүүн
async function getAllProducts() {
  const result = await pool.query(
    `SELECT 
       p.*,
       c.name AS category_name,
       b.name AS brand_name
     FROM ${tableName} p
     LEFT JOIN category c ON p.category_id = c.id
     LEFT JOIN brand b    ON p.brand_id = b.id
     ORDER BY p.id`
  );
  return result.rows;
}

async function getProductById(id) {
  const result = await pool.query(
    `SELECT 
       p.*,
       c.name AS category_name,
       b.name AS brand_name
     FROM ${tableName} p
     LEFT JOIN category c ON p.category_id = c.id
     LEFT JOIN brand b    ON p.brand_id = b.id
     WHERE p.id = $1`,
    [id]
  );
  return result.rows?.[0];
}

async function getProductByName(name) {
  const result = await pool.query(
    `SELECT * FROM ${tableName} WHERE name = $1`,
    [name]
  );
  return result.rows?.[0];
}

async function createProduct(dto) {
  const { name, description, price, category_id, brand_id } = dto;

  if (!name) throw new Error("Бүтээгдэхүүний нэр заавал байх ёстой");
  if (price == null || Number(price) <= 0)
    throw new Error("Үнийн дүн 0-с их байх ёстой");

  const existing = await getProductByName(name);
  if (existing) throw new Error("Ийм нэртэй бүтээгдэхүүн аль хэдийн бүртгэлтэй байна");

  const result = await pool.query(
    `INSERT INTO products
      (name, description, price, category_id, brand_id)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [name, description || null, price, category_id || null, brand_id || null]
  );

  return result.rows[0];
}


async function updateProduct(id, dto) {
  const { name, description, price, category_id, brand_id } = dto;

  const result = await pool.query(
    `UPDATE products
     SET name        = $1,
         description = $2,
         price       = $3,
         category_id = $4,
         brand_id    = $5
     WHERE id = $6
     RETURNING *`,
    [
      name,
      description || null,
      price,
      category_id || null,
      brand_id || null,
      id,
    ]
  );
  return result.rows[0];
}

async function deleteProduct(id) {
  const result = await pool.query(
    `DELETE FROM ${tableName}
     WHERE id = $1
     RETURNING *`,
    [id]
  );
  return result.rows[0];
}

module.exports = {
  getAllProducts,
  getProductById,
  getProductByName,
  createProduct,
  updateProduct,
  deleteProduct,
};
