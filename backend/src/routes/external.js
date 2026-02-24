// backend/src/routes/external.js
const express = require("express");
const router = express.Router();

// ✅ Cache simple (30 min) para no pegarle a la API cada vez
let cached = { rate: null, updatedAt: 0 };
const CACHE_MS = 30 * 60 * 1000;

router.get("/usd-mxn", async (req, res) => {
  try {
    const now = Date.now();

    // ✅ Si hay cache vigente, regresarlo
    if (cached.rate && now - cached.updatedAt < CACHE_MS) {
      return res.json({
        success: true,
        source: "open.er-api.com (cached)",
        base: "USD",
        target: "MXN",
        rate: cached.rate,
        cached: true,
        updatedAt: new Date(cached.updatedAt).toISOString(),
      });
    }

    // ✅ Llamada a API externa
    const response = await fetch("https://open.er-api.com/v6/latest/USD");
    if (!response.ok) {
      return res
        .status(502)
        .json({ success: false, message: "Error consultando API externa" });
    }

    const data = await response.json();
    const rate = data?.rates?.MXN;

    if (!rate) {
      return res
        .status(502)
        .json({ success: false, message: "No se pudo obtener la tasa USD->MXN" });
    }

    // ✅ Guardar cache
    cached = { rate: Number(rate), updatedAt: now };

    return res.json({
      success: true,
      source: "open.er-api.com",
      base: "USD",
      target: "MXN",
      rate: Number(rate),
      cached: false,
      time_last_update_utc: data.time_last_update_utc || null,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;