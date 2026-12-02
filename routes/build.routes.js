const router = require("express").Router();

const Build = require("../models/Build.model");
const Car = require("../models/Car.model");
const Part = require("../models/Part.model");

const { verifyToken } = require("../middlewares/auth.middlewares");
const { calculateBuild } = require("../utils/calculateBuild.utils");
const { validateBuild } = require("../utils/validateBuild.utils");

const Comment = require("../models/Comment.model");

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

  // Si llega una búsqueda, buscamos en el nombre de la build y en el coche
  if (search) {
    // 1. Coches cuya marca o modelo contienen lo buscado
    const matchingCars = await Car.find({
      $or: [
        { brand: { $regex: search, $options: "i" } },
        { model: { $regex: search, $options: "i" } },
      ],
    });
    const carIds = matchingCars.map((car) => {
      return car._id;
    });

    // 2. Builds cuyo nombre coincide O cuyo coche está en esa lista
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { car: { $in: carIds } },
    ];
  }

  const builds = await Build.find(filter)
    .populate("car", "brand model year slug wheelPositions")
    .populate("owner", "username")
    .populate("parts", "category image colorKey")
    .sort({ createdAt: -1 })
    .limit(Number(limit) || 0);

  res.status(200).json(builds);
});

// GET --> "/api/builds/mine" (las builds de la usuaria logueada)
router.get("/mine", verifyToken, async (req, res) => {
  const builds = await Build.find({ owner: req.payload._id })
    .populate("car", "brand model year slug wheelPositions")
    .populate("parts", "category image colorKey")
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

// PUT --> "/api/builds/:buildId" (editar una build)
router.put("/:buildId", verifyToken, async (req, res) => {
  if (!req.body) {
    res.status(400).json({ message: "Body not received" });
    return;
  }

  const { buildId } = req.params;
  const { name, parts, isPublic } = req.body;

  // El nombre y las piezas son obligatorios
  if (!name || !parts) {
    res.status(400).json({ message: "Build name and parts are required" });
    return;
  }

  // La build tiene que existir
  const build = await Build.findById(buildId);
  if (!build) {
    res.status(404).json({ message: "Build not found" });
    return;
  }

  // Solo la dueña puede editarla
  if (build.owner.toString() !== req.payload._id) {
    res.status(403).json({ message: "You can only edit your own builds" });
    return;
  }

  // Buscamos el coche de la build y las piezas nuevas
  const foundCar = await Car.findById(build.car);
  const foundParts = await Part.find({ _id: { $in: parts } }).populate("requires incompatibleWith");

  // El inspector: comprobamos las reglas
  const errors = validateBuild(foundCar, foundParts);
  if (errors.length > 0) {
    res.status(400).json({ errors });
    return;
  }

  // El contable: recalculamos los números
  const calculated = calculateBuild(foundCar, foundParts);

  // Guardamos los cambios
  await Build.findByIdAndUpdate(buildId, { name, parts, isPublic, ...calculated });

  res.status(200).json({ message: "Build updated" });
});

// DELETE --> "/api/builds/:buildId" (borrar una build)
router.delete("/:buildId", verifyToken, async (req, res) => {
  const { buildId } = req.params;

  // La build tiene que existir
  const build = await Build.findById(buildId);
  if (!build) {
    res.status(404).json({ message: "Build not found" });
    return;
  }

  // Solo la dueña puede borrarla
  if (build.owner.toString() !== req.payload._id) {
    res.status(403).json({ message: "You can only delete your own builds" });
    return;
  }

  // Borramos primero sus comentarios y después la build
  await Comment.deleteMany({ build: buildId });
  await Build.findByIdAndDelete(buildId);

  res.status(200).json({ message: "Build deleted" });
});

module.exports = router;