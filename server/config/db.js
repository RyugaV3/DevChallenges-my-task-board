import mongoose from "mongoose";
import process from "node:process";

// Establish connection to MongoDB
async function connectDB() {
  try {
    const connection = await mongoose.connect(process.env.MONGODB_URI);

    console.log(`MongoDB connected: ${connection.connection.host}`);
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);

    process.exit(1); // Unsuccessful termination
  }
}

export default connectDB;
