
import mongoose from "mongoose";

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.warn(
      "MONGO_URI is not set. Starting without MongoDB; scenario persistence is disabled."
    );
    return false;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully!");
    return true;
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    return false;
  }
};

export default connectDB;
