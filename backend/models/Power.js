// models/Power.js
import mongoose from "mongoose";

const powerSchema = new mongoose.Schema(
    {
        currentPower: { type: Number, required: true },
        averagePower: { type: Number, required: true },
        dailyCost: { type: Number, required: true },
    },
    { timestamps: true }
);

const Power = mongoose.model("Power", powerSchema);
export default Power;
