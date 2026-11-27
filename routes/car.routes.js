const router = require("express").Router();

const Car = require("../models/Car.model");
const Part = require("../models/Part.model");

// GET --> "/api/cars"
router.get("/cars", async (req, res)=>{
    const cars = await Car.find({ isActive: true });
    res.status(200).json(cars)
})

// GET --> "/api/cars/:carId/parts"
router.get("/:carId/parts", async (req, res) => {
     const { carId } = req.params;
       const parts = await Part.find({ compatibleCars: carId }).sort({ category: 1, price: 1 });
       res.status(200).json(parts);
})

module.exports = router;