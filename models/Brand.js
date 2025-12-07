// backend/models/Brand.js
const { pool } = require("../db");

const tableName = "brand"; // DBeaver дээр чинь brand хүснэгт байгаа

// Бүх брендүүд авах
async function getAllBrands() {
  const result = await pool.query(`SELECT * FROM ${tableName} ORDER BY id`);
  return result.rows;
}

// Нэг бренд id-р нь авах
async function getBrandById(id) {
  const result = await pool.query(
    `SELECT * FROM ${tableName} WHERE id = $1`,
    [id]
  );
  return result.rows?.[0];
}

// Шинэ бренд үүсгэх
async function createBrand(dto) {
  const { name, description } = dto;
  const result = await pool.query(
    `INSERT INTO ${tableName} (name, description)
     VALUES ($1, $2)
     RETURNING *`,
    [name, description || null]
  );
  return result.rows[0];
}

// Брэнд засах
async function updateBrand(id, dto) {
  const { name, description } = dto;
  const result = await pool.query(
    `UPDATE ${tableName}
     SET name = $1,
         description = $2
     WHERE id = $3
     RETURNING *`,
    [name, description || null, id]
  );
  return result.rows[0];
}

// Брэнд устгах
async function deleteBrand(id) {
  const result = await pool.query(
    `DELETE FROM ${tableName}
     WHERE id = $1
     RETURNING *`,
    [id]
  );
  return result.rows[0];
}

module.exports = {
  getAllBrands,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand,
};
