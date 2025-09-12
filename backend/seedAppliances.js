import dotenv from "dotenv";
import connectDB from "./config/db.js";
import Appliance from "./models/Appliance.js";

dotenv.config();

const appliances = [
  { name: "Washing Machine", power: 500, status: false },
  { name: "Refrigerator", power: 150, status: false },
  { name: "Air Conditioner", power: 1000, status: false },
  { name: "Television", power: 120, status: false },
];

const seedData = async () => {
  try {
    await connectDB();
    await Appliance.deleteMany(); // clear old data
    await Appliance.insertMany(appliances); // insert new data
    console.log("✅ Appliances inserted successfully!");
    process.exit();
  } catch (error) {
    console.error("❌ Error inserting appliances:", error);
    process.exit(1);
  }
};

seedData();
