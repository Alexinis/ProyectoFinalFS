// backend/src/routes/auth.js
const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ===============================
// ✅ REGISTER (username + password)
// ===============================
router.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "Faltan datos (username y password)" });
    }

    const exists = await User.findOne({ username });
    if (exists) {
      return res.status(400).json({ message: "El usuario ya existe" });
    }

    // ✅ tu modelo User ya hace hash en pre('save')
    const user = await User.create({ username, password });

    return res.status(201).json({
      message: "Usuario creado correctamente",
      user: { id: user._id, username: user.username, role: user.role }
    });
  } catch (error) {
    console.error("REGISTER ERROR:", error);
    return res.status(500).json({ message: error.message });
  }
});

// ===============================
// ✅ LOGIN (username + password)
// ===============================
// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ username });

    if (!user) {
      return res.status(400).json({
        message: "Credenciales inválidas"
      });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Credenciales inválidas"
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role   // 👈 IMPORTANTE
      },
      process.env.JWT_SECRET || "secretkey",
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login exitoso",
      token,
      role: user.role,       // 👈 IMPORTANTE
      username: user.username
    });

  } catch (error) {
    console.error("LOGIN ERROR:", error);
    res.status(500).json({
      message: error.message
    });
  }
});

module.exports = router;