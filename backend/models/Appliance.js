import mongoose from "mongoose";

const applianceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  power: { type: Number, required: true }, // watt rating
  isOn: { type: Boolean, default: false },
  minutesOn: { type: Number, default: 0 }, // total minutes used
});

const Appliance = mongoose.model("Appliance", applianceSchema);

export default Appliance;
