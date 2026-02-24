// backend/src/routes/guitars.js

const express = require("express");
const router = express.Router();

// ✅ IMPORT DEL MODELO (debe existir en: backend/src/models/Guitar.js)
const Guitar = require("../models/Guitar");

// ✅ Middlewares
const auth = require("../middleware/auth");
const role = require("../middleware/role");

// 🔎 Debug (te ayuda a detectar si importaste mal el modelo)
if (!Guitar || typeof Guitar.find !== "function" || typeof Guitar.create !== "function") {
  console.error("❌ ERROR: El modelo Guitar NO se importó correctamente.");
  console.error("➡️  Asegúrate que exista: backend/src/models/Guitar.js");
  console.error("➡️  Y que termine con: module.exports = mongoose.model('Guitar', guitarSchema)");
  console.error("➡️  Import actual de Guitar:", Guitar);
}

// ===============================
// 🔹 GET ALL (LIBRE)
// ===============================
router.get("/", async (req, res) => {
  try {
    const guitars = await Guitar.find().sort({ createdAt: -1 });

    return res.json({
      success: true,
      total: guitars.length,
      data: guitars,
    });
  } catch (error) {
    console.error("GET ALL ERROR:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ===============================
// 🔹 GET BY ID (LIBRE)
// ===============================
router.get("/:id", async (req, res) => {
  try {
    const guitar = await Guitar.findById(req.params.id);

    if (!guitar) {
      return res.status(404).json({
        success: false,
        message: "Guitarra no encontrada",
      });
    }

    return res.json({
      success: true,
      data: guitar,
    });
  } catch (error) {
    console.error("GET BY ID ERROR:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ===============================
// 🔹 CREATE (SOLO ADMIN)
// ===============================
router.post("/", auth, role("admin"), async (req, res) => {
  try {
    const newGuitar = await Guitar.create(req.body);

    return res.status(201).json({
      success: true,
      data: newGuitar,
    });
  } catch (error) {
    console.error("CREATE ERROR:", error);
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// ===============================
// 🔹 UPDATE (SOLO ADMIN)
// ===============================
router.put("/:id", auth, role("admin"), async (req, res) => {
  try {
    const updatedGuitar = await Guitar.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedGuitar) {
      return res.status(404).json({
        success: false,
        message: "Guitarra no encontrada",
      });
    }

    return res.json({
      success: true,
      data: updatedGuitar,
    });
  } catch (error) {
    console.error("UPDATE ERROR:", error);
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// ===============================
// 🔹 DELETE (SOLO ADMIN)
// ===============================
router.delete("/:id", auth, role("admin"), async (req, res) => {
  try {
    const deletedGuitar = await Guitar.findByIdAndDelete(req.params.id);

    if (!deletedGuitar) {
      return res.status(404).json({
        success: false,
        message: "Guitarra no encontrada",
      });
    }

    return res.json({
      success: true,
      message: "Guitarra eliminada correctamente",
    });
  } catch (error) {
    console.error("DELETE ERROR:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;