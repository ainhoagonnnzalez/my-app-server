const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");

// 1. Conectamos con nuestra cuenta de Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_KEY,
  api_secret: process.env.CLOUDINARY_SECRET,
});

// 2. Le decimos a multer dónde y cómo guardar las imágenes
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "patina",                                   // carpeta dentro de Cloudinary
    allowed_formats: ["jpg", "jpeg", "png", "webp"],    // solo imágenes
  },
});

// 3. Exportamos multer ya configurado
module.exports = multer({ storage });