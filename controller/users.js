// controller/users.js
require("dotenv").config();
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";
const TOKEN_EXPIRES_IN = "1h";

/**
 * JWT токен үүсгээд хэрэглэгчид буцаах туслах функц
 */
function createTokenPayload(user) {
  return {
    id: user.id,
    full_name: user.full_name,
    role: user.role_id, // DB: role_id → JWT: role
  };
}

/**
 * POST /api/auth/register
 * Шинэ хэрэглэгч бүртгэх
 */
async function register(req, res) {
  try {
    const { username, email, password, phone } = req.body;

    // Энгийн validation
    if (!username || !email || !password || !phone) {
      return res
        .status(400)
        .json({ message: "username, email, phone, password бүгд хэрэгтэй" });
    }

    // Нууц үгийг hash-лана
    const hashedPassword = await bcrypt.hash(password, 10);

    // Phone давхцаж байгаа эсэхийг шалгана
    let existing = await User.getUserByPhone(phone);
    if (existing) {
      return res.status(500).json({ message: "Registered user" });
      // Хэрвээ HTTP кодыг зөв болгоё гэвэл: res.status(409) гэх нь зөв, гэхдээ хуучин логиктой чинь тааруулж 500 үлдээлээ
    }

    // role_id = 2 → жирийн хэрэглэгч
    const user = await User.createUser({
      username, // User model дотор full_name руу map хийгдэж байгаа
      email,
      phone,
      password: hashedPassword,
      role: 2, // 1 = admin, 2 = user
    });

    return res.status(201).json(user);
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    return res.status(500).json({ message: "Registration failed" });
  }
}

/**
 * POST /api/auth/login
 * Нэвтрэх (phone + password)
 */
async function login(req, res) {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res
        .status(400)
        .json({ message: "phone болон password заавал хэрэгтэй" });
    }

    const user = await User.getUserByPhone(phone);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const payload = createTokenPayload(user);
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRES_IN });

    return res.json({
      token,
      created_at: new Date(),
    });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    return res.status(500).json({ message: "Login failed" });
  }
}

/**
 * GET /api/auth/profile
 * Нэвтэрсэн хэрэглэгчийн мэдээлэл
 */
async function profile(req, res) {
  try {
    // authGuard ажилласан тул req.user.id байгаа
    const user = await User.getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.json(user);
  } catch (err) {
    console.error("PROFILE ERROR:", err);
    return res.status(500).json({ message: "Cannot fetch profile" });
  }
}

/**
 * POST /api/auth/reset-password
 * Нууц үг сэргээх (phone + newPassword)
 */
async function resetPassword(req, res) {
  try {
    const { phone, newPassword } = req.body;

    if (!phone || !newPassword) {
      return res
        .status(400)
        .json({ message: "phone болон newPassword заавал хэрэгтэй" });
    }

    const user = await User.getUserByPhone(phone);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    const updated = await User.updatePasswordByPhone(phone, hashed);

    return res.json({
      success: true,
      message: "Password updated",
      userId: updated.id,
    });
  } catch (err) {
    console.error("RESET PASSWORD ERROR:", err);
    return res.status(500).json({ message: "Reset password failed" });
  }
}

module.exports = { register, login, profile, resetPassword };
