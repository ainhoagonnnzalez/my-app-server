const router = require("express").Router();

const Build = require("../models/Build.model");
const Car = require("../models/Car.model");
const Part = require("../models/Part.model");

const { verifyToken } = require("../middlewares/auth.middlewares");
const { calculateBuild } = require("../utils/calculateBuild.utils");
const { validateBuild } = require("../utils/validateBuild.utils");

// POST --> "/api/builds"
router.post("/", verifyToken, async (req, res) => {
  if (!req.body) {
    res.status(400).json({ message: "Body not received" });
    return;
  }

  const { name, car, parts, isPublic } = req.body;

  // El nombre y el coche son obligatorios
  if (!name || !car) {
    res.status(400).json({ message: "Build name and base car are required" });
    return;
  }

  // El coche tiene que existir y estar activo
  const foundCar = await Car.findById(car);
  if (!foundCar || !foundCar.isActive) {
    res.status(400).json({ message: "Base car not available" });
    return;
  }

  // Si no llegan piezas, usamos un array vacío
  const partIds = parts || [];

  // Buscamos las piezas, con los datos completos de las requeridas e incompatibles
  const foundParts = await Part.find({ _id: { $in: partIds } }).populate("requires incompatibleWith")
  if (foundParts.length !== partIds.length) {
    res.status(400).json({ message: "Some parts do not exist or are repeated" })
    return
  }

  // El inspector: comprobamos las reglas de compatibilidad
  const errors = validateBuild(foundCar, foundParts)
  if (errors.length > 0) {
    res.status(400).json({ errors })
    return
  }

  // El contable: calculamos los números
  const calculated = calculateBuild(foundCar, foundParts)

  // Guardamos la build
  const newBuild = await Build.create({
    name,
    car,
    parts: partIds,
    isPublic,
    owner: req.payload._id,
    ...calculated
  });

  res.status(201).json(newBuild);
});

// GET --> "/api/builds" (galería: ?type=purist&search=mustang&limit=3)
router.get("/", async (req, res) => {
  const { type, search, limit } = req.query;

  // Siempre solo las públicas
  const filter = { isPublic: true };

  // Si llega un tipo, filtramos por él
  if (type) {
    filter.type = type;
  }

  // Si llega una búsqueda, buscamos el texto dentro del nombre
  if (search) {
    filter.name = { $regex: search, $options: "i" };
  }

  const builds = await Build.find(filter)
    .populate("car", "brand model year")
    .populate("owner", "username")
    .sort({ createdAt: -1 })
    .limit(Number(limit) || 0);

  res.status(200).json(builds);
});

// GET --> "/api/builds/mine" (las builds de la usuaria logueada)
router.get("/mine", verifyToken, async (req, res) => {
  const builds = await Build.find({ owner: req.payload._id })
    .populate("car", "brand model year")
    .sort({ createdAt: -1 });

  res.status(200).json(builds);
});

// GET --> "/api/builds/:buildId" (detalle de una build)
router.get("/:buildId", async (req, res) => {
  const { buildId } = req.params;

  const build = await Build.findById(buildId)
    .populate("car")
    .populate("parts")
    .populate("owner", "username");

  if (!build) {
    res.status(404).json({ message: "Build not found" });
    return;
  }

  res.status(200).json(build);
});

module.exports = router;