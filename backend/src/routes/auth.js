const express = require("express");
const router = express.Router();
const User = require("../models/User");
const jwt = require("jsonwebtoken");

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { username, password, role } = req.body;

    const exists = await User.findOne({ username });
    if (exists) return res.status(400).json({ message: "El usuario ya existe" });

    // NO hashear aquí (User.js ya hashea en pre-save)
    await User.create({
      username,
      password,
      role: role && ["user", "admin"].includes(role) ? role : "user",
    });

    res.status(201).json({ message: "Usuario creado correctamente" });
  } catch (error) {
    console.error("REGISTER ERROR:", error);
    res.status(500).json({ message: error.message });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ message: "Credenciales inválidas" });

    const ok = await user.comparePassword(password);
    if (!ok) return res.status(400).json({ message: "Credenciales inválidas" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || "secretkey",
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login exitoso",
      token,
      user: { id: user._id, username: user.username, role: user.role },
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;