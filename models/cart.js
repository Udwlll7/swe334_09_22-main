// backend/models/cart.js
const { pool } = require("../db");

const TABLE_CART = "cart";

// 1. Хэрэглэгчийн сагс авах
async function getCartByUser(userId) {
  const res = await pool.query(
    `
    SELECT 
      c.id,
      c.product_id,
      c.quantity,
      p.name,
      p.price
    FROM ${TABLE_CART} c
    JOIN products p ON p.id = c.product_id
    WHERE c.user_id = $1
    ORDER BY c.id DESC
    `,
    [userId]
  );
  return res.rows;
}

// 2. Сагсанд нэмэх (байгаа бол quantity нэмэгдүүлнэ)
async function addToCart({ user_id, product_id, quantity = 1 }) {
  // Эхлээд байгаа эсэхийг шалгана
  const existing = await pool.query(
    `
    SELECT id, quantity
    FROM ${TABLE_CART}
    WHERE user_id = $1 AND product_id = $2
    `,
    [user_id, product_id]
  );

  if (existing.rows.length > 0) {
    // Байгаа бол quantity-г нэмэгдүүлнэ
    const row = existing.rows[0];
    const newQty = row.quantity + (quantity || 1);

    const updated = await pool.query(
      `
      UPDATE ${TABLE_CART}
      SET quantity = $1
      WHERE id = $2
      RETURNING *;
      `,
      [newQty, row.id]
    );

    return updated.rows[0];
  } else {
    // Байхгүй бол шинээр INSERT
    const inserted = await pool.query(
      `
      INSERT INTO ${TABLE_CART} (user_id, product_id, quantity)
      VALUES ($1, $2, $3)
      RETURNING *;
      `,
      [user_id, product_id, quantity || 1]
    );
    return inserted.rows[0];
  }
}

// 3. Сагснаас нэг мөр устгах (зөвхөн өөрийнхөө мөрийг устгана)
async function deleteCartItem(id, userId) {
  const res = await pool.query(
    `
    DELETE FROM ${TABLE_CART}
    WHERE id = $1 AND user_id = $2
    RETURNING *;
    `,
    [id, userId]
  );
  return res.rows[0];
}

// 4. АДМИН: бүх хэрэглэгчийн сагсанд байгаа бараанууд
//    (сагсанд хийгээд аваагүй бүтээгдэхүүнүүд)
async function getAllCartItemsAdmin() {
  const res = await pool.query(
    `
    SELECT 
      c.id,
      c.user_id,
      c.product_id,
      c.quantity,
      u.email       AS user_email,
      p.name        AS product_name,
      p.price       AS product_price
    FROM ${TABLE_CART} c
    JOIN users u    ON u.id = c.user_id
    JOIN products p ON p.id = c.product_id
    ORDER BY c.id DESC
    `
  );
  return res.rows;
}

module.exports = {
  getCartByUser,
  addToCart,
  deleteCartItem,
  getAllCartItemsAdmin,
};
