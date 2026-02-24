require("dns").setDefaultResultOrder("ipv4first");
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// 🔧 Middlewares
app.use(cors());
app.use(express.json());

// 📦 Rutas
const guitarRoutes = require("./routes/guitars");
const authRoutes = require("./routes/auth");
const externalRoutes = require("./routes/external"); // ✅ NUEVO

app.use("/api/guitars", guitarRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/external", externalRoutes); // ✅ NUEVO

app.get("/", (req, res) => {
  res.send("API GuitarShop funcionando 🎸");
});

const PORT = process.env.PORT || 3000;

// 🔥 CONEXIÓN PROFESIONAL
async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("🔥 MongoDB conectado correctamente");

    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("❌ Error al conectar MongoDB:", error);
  }
}

startServer();