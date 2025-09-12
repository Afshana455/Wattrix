// backend/controllers/dashboardController.js
import Reading from "../models/reading.js";

// @desc   Get all readings
// @route  GET /api/readings
// @access Public
export const getReadings = async (req, res) => {
  try {
    const readings = await Reading.find().sort({ timestamp: -1 });
    res.json(readings);
  } catch (err) {
    console.error("❌ Error fetching readings:", err.message);
    res.status(500).json({ error: "Server error while fetching readings" });
  }
};

// @desc   Add a new reading
// @route  POST /api/readings
// @access Public
export const addReading = async (req, res) => {
  try {
    const { appliance, power, status } = req.body;

    const newReading = new Reading({
      appliance,
      power,
      status,
    });

    const savedReading = await newReading.save();
    res.status(201).json(savedReading);
  } catch (err) {
    console.error("❌ Error adding reading:", err.message);
    res.status(500).json({ error: "Server error while adding reading" });
  }
};
