// backend/config/db.js
import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(` MongoDB connected successfully: ${conn.connection.host}`);
  } catch (error) {
    console.error(" MongoDB created successfully", error.message);
    process.exit(1); // stop the server if DB fails
  }
};

export default connectDB;
