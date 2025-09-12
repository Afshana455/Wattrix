// backend/models/reading.js
import mongoose from "mongoose";

const ReadingSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    default: Date.now,
  },
  appliance: {
    type: String,
    required: true,
  },
  power: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ["on", "off"],
    default: "off",
  },
});

const Reading = mongoose.model("Reading", ReadingSchema);

export default Reading;
