// models/user.js
const { pool } = require("../db");
const tableName = "users";

async function getAllUsers() {
  const result = await pool.query(`SELECT * FROM ${tableName}`);
  return result.rows;
}

async function getUserById(id) {
  const result = await pool.query(
    `SELECT * FROM ${tableName} WHERE id = $1`,
    [id]
  );
  return result.rows?.[0];
}

async function updatePasswordByPhone(phone, hashedPassword) {
  const result = await pool.query(
    `UPDATE ${tableName}
     SET password = $1
     WHERE phone = $2
     RETURNING *`,
    [hashedPassword, phone]
  );
  return result.rows[0];
}

// phone-оор хэрэглэгч авах
async function getUserByPhone(phone) {
  const result = await pool.query(
    `SELECT * FROM ${tableName} WHERE phone = $1`,
    [phone]
  );
  return result.rows?.[0];
}

// шинэ хэрэглэгч бүртгэх
async function createUser(dto) {
  const { username, password, email, role, phone } = dto;

  // DB дээрх баганууд: email, password, full_name, role_id, address, phone
  const full_name = username;
  const role_id = role || 2; // 1 = admin, 2 = энгийн хэрэглэгч

  const result = await pool.query(
    `INSERT INTO ${tableName} 
      (email, password, full_name, role_id, address, phone)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [email, password, full_name, role_id, null, phone]
  );

  return result.rows[0];
}

module.exports = {
  getAllUsers,
  getUserById,
  getUserByPhone,
  createUser,
  updatePasswordByPhone,
};

