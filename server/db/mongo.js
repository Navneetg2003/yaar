import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

if (!process.env.DATABASE_URL) {
  throw new Error("Missing DATABASE_URL in .env");
}

mongoose.connection.on("error", (err) => {
  console.error("MongoDB connection error:", err.message);
});

export async function connectDB() {
  await mongoose.connect(process.env.DATABASE_URL);
  console.log("Connected to MongoDB");
}

export default mongoose;
