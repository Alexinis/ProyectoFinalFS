import Guitar from "../models/Guitar.js";

// 🔹 GET ALL
export const getGuitars = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const skip = (page - 1) * limit;

    const total = await Guitar.countDocuments();

    const guitars = await Guitar.find()
      .skip(skip)
      .limit(limit);

    res.json({
      success: true,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: guitars,
    });
  } catch (error) {
    console.error("GET ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Error obteniendo guitarras",
    });
  }
};

// 🔹 CREATE
export const createGuitar = async (req, res) => {
  try {
    const { nombre, marca, precio, stock } = req.body;

    const newGuitar = await Guitar.create({
      nombre,
      marca,
      precio,
      stock,
    });

    res.status(201).json({
      success: true,
      data: newGuitar,
    });
  } catch (error) {
    console.error("CREATE ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Error creando guitarra",
    });
  }
};

// 🔹 UPDATE
export const updateGuitar = async (req, res) => {
  try {
    const { id } = req.params;

    const updated = await Guitar.findByIdAndUpdate(
      id,
      req.body,
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Guitarra no encontrada",
      });
    }

    res.json({
      success: true,
      data: updated,
    });
  } catch (error) {
    console.error("UPDATE ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Error actualizando guitarra",
    });
  }
};

// 🔹 DELETE
export const deleteGuitar = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Guitar.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Guitarra no encontrada",
      });
    }

    res.json({
      success: true,
      message: "Guitarra eliminada",
    });
  } catch (error) {
    console.error("DELETE ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Error eliminando guitarra",
    });
  }
};