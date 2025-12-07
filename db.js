const { Pool } = require("pg");
require("dotenv").config();

const isProd = process.env.NODE_ENV === "production";

// Render дээр DATABASE_URL өгдөг, локал дээр DB_* ашиглая
let pool;

if (process.env.DATABASE_URL) {
  // Render / cloud DB
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: isProd ? { rejectUnauthorized: false } : false,
  });
} else {
  // Локал PostgreSQL (DBeaver дээр ашиглаж байгаа)
  pool = new Pool({
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || "postgres",
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASS || "Uukaan",
  });
}

async function connectDB() {
  try {
    const client = await pool.connect();
    console.log("✅ Database connected");
    client.release();
  } catch (err) {
    console.error("❌ DB connection error:", err);
    process.exit(1);
  }
}

module.exports = { pool, connectDB };
