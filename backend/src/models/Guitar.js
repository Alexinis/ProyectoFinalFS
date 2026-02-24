const mongoose = require("mongoose");

const guitarSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "El nombre es obligatorio"],
      trim: true,
      minlength: 2,
    },
    brand: {
      type: String,
      required: [true, "La marca es obligatoria"],
      trim: true,
      index: true,
    },
    price: {
      type: Number,
      required: [true, "El precio es obligatorio"],
      min: [0, "El precio no puede ser negativo"],
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, "El stock no puede ser negativo"],
    },
    description: {
      type: String,
      trim: true,
    },
    image: {
      type: String,
    },
    category: {
      type: String,
      enum: ["electrica", "acustica", "clasica", "bajo"],
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Guitar", guitarSchema);