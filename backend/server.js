import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";   // ✅ DB connection
import Appliance from "./models/appliance.js"; // 🔹 ensure lowercase "appliance.js"
import cors from "cors";

dotenv.config();

// Connect MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// ==================== ROUTES ====================

// ✅ Fetch all appliances
app.get("/api/appliances", async (req, res) => {
  try {
    const appliances = await Appliance.find();
    res.json(appliances);
  } catch (err) {
    console.error("❌ Error fetching appliances:", err.message);
    res.status(500).json({ message: "Server error fetching appliances" });
  }
});

// ✅ Toggle appliance ON/OFF
app.post("/api/appliances/toggle/:id", async (req, res) => {
  try {
    const appliance = await Appliance.findById(req.params.id);
    if (!appliance) return res.status(404).json({ message: "Appliance not found" });

    appliance.isOn = !appliance.isOn;
    await appliance.save();

    res.json(appliance);
  } catch (err) {
    console.error("❌ Error toggling appliance:", err.message);
    res.status(500).json({ message: "Server error toggling appliance" });
  }
});

// ==================== SIMULATION LOOP ====================
// (1 min = 60s, adjust to smaller for faster testing)
setInterval(async () => {
  try {
    const activeAppliances = await Appliance.find({ isOn: true });

    for (let appliance of activeAppliances) {
      appliance.minutesOn += 1;
      await appliance.save();

      console.log(
        `⚡ ${appliance.name} running for ${appliance.minutesOn} min → ${appliance.minutesOn * appliance.power} Wh consumed`
      );
    }
  } catch (err) {
    console.error("❌ Simulation error:", err.message);
  }
}, 60000);

// ==================== START SERVER ====================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
