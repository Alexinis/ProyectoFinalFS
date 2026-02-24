const jwt = require("jsonwebtoken");
const User = require("../models/User");

module.exports = async function (req, res, next) {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token, autorización denegada" });
    }

    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secretkey");

    const user = await User.findById(decoded.id).select("-password");
    if (!user) return res.status(401).json({ message: "Usuario no válido" });

    req.user = user;
    next();
  } catch (e) {
    return res.status(401).json({ message: "Token inválido" });
  }
};