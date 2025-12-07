const { pool } = require("../db");

const tableName = "category";

// Бүх категори авах
async function getAllCategories() {
  const result = await pool.query(`SELECT * FROM ${tableName} ORDER BY id`);
  return result.rows;
}

// Нэг категори id-р нь авах
async function getCategoryById(id) {
  const result = await pool.query(
    `SELECT * FROM ${tableName} WHERE id = $1`,
    [id]
  );
  return result.rows?.[0];
}

// Шинэ категори үүсгэх
async function createCategory(dto) {
  const { name, description, parent_id } = dto;
  const result = await pool.query(
    `INSERT INTO ${tableName} (name, description, parent_id)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [name, description || null, parent_id || null]
  );
  return result.rows[0];
}

// Категори засах
async function updateCategory(id, dto) {
  const { name, description, parent_id } = dto;
  const result = await pool.query(
    `UPDATE ${tableName}
     SET name = $1,
         description = $2,
         parent_id = $3
     WHERE id = $4
     RETURNING *`,
    [name, description || null, parent_id || null, id]
  );
  return result.rows[0];
}

// Категори устгах
async function deleteCategory(id) {
  const result = await pool.query(
    `DELETE FROM ${tableName}
     WHERE id = $1
     RETURNING *`,
    [id]
  );
  return result.rows[0];
}

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
