const { pool } = require("../db");

const tableName = "product_feature_value";

// 1) Тухайн product-ийн бүх онцлог авах
async function getFeaturesByProduct(productId) {
  const result = await pool.query(
    `SELECT 
        v.id,
        v.value,
        v.product_id,
        v.feature_ref_id,
        r.name        AS feature_name,
        r.description AS feature_description
     FROM ${tableName} v
     JOIN product_feature_ref r ON v.feature_ref_id = r.id
     WHERE v.product_id = $1
     ORDER BY v.id`,
    [productId]
  );
  return result.rows;
}

// 2) Product дээр нэг онцлог нэмэх
async function addFeatureToProduct(dto) {
  const { product_id, feature_ref_id, value } = dto;
  const result = await pool.query(
    `INSERT INTO ${tableName} (product_id, feature_ref_id, value)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [product_id, feature_ref_id, value]
  );
  return result.rows[0];
}

// 3) Онцлог устгах
async function deleteFeature(id) {
  const result = await pool.query(
    `DELETE FROM ${tableName}
     WHERE id = $1
     RETURNING *`,
    [id]
  );
  return result.rows[0];
}

module.exports = {
  getFeaturesByProduct,
  addFeatureToProduct,
  deleteFeature,
};
