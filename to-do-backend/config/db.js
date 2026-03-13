import mongoose from "mongoose";

const dbConnection = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Server is connected to database successfully.");
  } catch (error) {
    console.error("Database connection failed:", error.message);
  }
};

export default dbConnection;