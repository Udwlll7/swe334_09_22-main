// backend/models/order.js
const { pool } = require("../db");

const TABLE_ORDERS = "orders";
const TABLE_ORDER_ITEMS = "order_items";
const TABLE_PRODUCTS = "products";
const TABLE_ORDER_LOGS = "order_logs";

/**
 * Захиалгын лог бичих туслах функц
 */
async function addOrderLog({
  order_id,
  user_id,
  action,
  from_status,
  to_status,
  message,
}) {
  await pool.query(
    `INSERT INTO ${TABLE_ORDER_LOGS}
      (order_id, user_id, action, from_status, to_status, message)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [
      order_id,
      user_id || null,
      action,
      from_status || null,
      to_status || null,
      message || null,
    ]
  );
}

/**
 * Захиалга үүсгэх
 */
async function createOrder(data) {
  const query = `
    INSERT INTO ${TABLE_ORDERS} (
      user_id, order_date, order_status, pre_amount, is_pre_amount_paid,
      total_amount, paid_amount, customer_description, created_at, updated_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW(),NOW())
    RETURNING *;
  `;

  // Чиний өмнөх логик: user_id-г data.customer_id гэж авч байсан
  const values = [
    data.customer_id,
    data.order_date,
    data.order_status,
    data.pre_amount,
    data.is_pre_amount_paid,
    data.total_amount,
    data.paid_amount,
    data.customer_description,
  ];

  const result = await pool.query(query, values);
  const order = result.rows[0];

  // Захиалга үүсэхэд LOG
  await addOrderLog({
    order_id: order.id,
    user_id: order.user_id,
    action: "CREATE",
    from_status: null,
    to_status: order.order_status,
    message: "Order created",
  });

  return order;
}

/**
 * Бүх захиалга (simple)
 */
async function getOrders() {
  const result = await pool.query(
    `SELECT * FROM ${TABLE_ORDERS} ORDER BY id DESC`
  );
  return result.rows;
}

/**
 * Нэг захиалга id-р нь
 */
async function getOrderById(id) {
  const result = await pool.query(
    `SELECT * FROM ${TABLE_ORDERS} WHERE id = $1`,
    [id]
  );
  return result.rows[0];
}

/**
 * Захиалга update
 */
async function updateOrder(id, data) {
  const query = `
    UPDATE ${TABLE_ORDERS} SET
      order_status = $1,
      total_amount = $2,
      paid_amount = $3,
      customer_description = $4,
      updated_at = NOW()
    WHERE id = $5
    RETURNING *;
  `;
  const values = [
    data.order_status,
    data.total_amount,
    data.paid_amount,
    data.customer_description,
    id,
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
}

/**
 * Захиалга устгах
 */
async function deleteOrder(id) {
  const result = await pool.query(
    `DELETE FROM ${TABLE_ORDERS} WHERE id = $1 RETURNING *`,
    [id]
  );
  return result.rows[0];
}

/**
 * ТӨЛБӨР ТӨЛӨХ:
 * - orders-оос захиалга авч шалгана
 * - order_items + products.stock шалгана
 * - stock хасна
 * - order_status-г 'PAID' болгоно
 * - order_logs-д LOG үлдээнэ
 */
async function payOrder(id, userId) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Захиалга шалгах
    const orderRes = await client.query(
      `SELECT * FROM ${TABLE_ORDERS} WHERE id = $1`,
      [id]
    );
    if (orderRes.rows.length === 0) {
      throw new Error("ORDER_NOT_FOUND");
    }

    const order = orderRes.rows[0];

    if (order.order_status === "PAID") {
      throw new Error("ORDER_ALREADY_PAID");
    }

    const oldStatus = order.order_status;

    // 2. Захиалгын бараа + stock шалгах
    const itemsRes = await client.query(
      `
      SELECT 
        oi.product_id,
        oi.quantity,
        p.stock
      FROM ${TABLE_ORDER_ITEMS} oi
      JOIN ${TABLE_PRODUCTS} p ON p.id = oi.product_id
      WHERE oi.order_id = $1
      `,
      [id]
    );

    const items = itemsRes.rows;

    if (items.length === 0) {
      throw new Error("ORDER_HAS_NO_ITEMS");
    }

    // Stock хүрэлцэх эсэх
    for (const item of items) {
      if (item.stock < item.quantity) {
        throw new Error(
          `INSUFFICIENT_STOCK: product_id=${item.product_id}, stock=${item.stock}, need=${item.quantity}`
        );
      }
    }

    // 3. Stock-оос хасах
    for (const item of items) {
      await client.query(
        `
        UPDATE ${TABLE_PRODUCTS}
        SET stock = stock - $1
        WHERE id = $2
        `,
        [item.quantity, item.product_id]
      );
    }

    // 4. Захиалгын статусыг PAID болгох
    const updateRes = await client.query(
      `
      UPDATE ${TABLE_ORDERS}
      SET 
        order_status = 'PAID',
        paid_amount = total_amount,
        updated_at = NOW()
      WHERE id = $1
      RETURNING *;
      `,
      [id]
    );

    const updatedOrder = updateRes.rows[0];

    // 5. LOG: төлбөр амжилттай
    await addOrderLog({
      order_id: updatedOrder.id,
      user_id: userId || updatedOrder.user_id,
      action: "PAY",
      from_status: oldStatus,
      to_status: "PAID",
      message: "Order paid successfully",
    });

    await client.query("COMMIT");
    return updatedOrder;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

/**
 * АДМИН: статус-аар нь захиалга авах (Week 12)
 */
async function getOrdersByStatus(status) {
  if (!status) {
    const res = await pool.query(
      `SELECT * FROM ${TABLE_ORDERS} ORDER BY id DESC`
    );
    return res.rows;
  }
  const res = await pool.query(
    `SELECT * FROM ${TABLE_ORDERS}
     WHERE order_status = $1
     ORDER BY id DESC`,
    [status]
  );
  return res.rows;
}

/**
 * АДМИН: нэг захиалгын лог–уудыг авах
 */
async function getOrderLogs(orderId) {
  const res = await pool.query(
    `
    SELECT * FROM ${TABLE_ORDER_LOGS}
    WHERE order_id = $1
    ORDER BY created_at
    `,
    [orderId]
  );
  return res.rows;
}

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
  payOrder,
  getOrdersByStatus,
  getOrderLogs,
};
