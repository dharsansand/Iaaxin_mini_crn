import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import User from "./models/User.js";

import userRoutes from "./routes/userRoutes.js";
import companyRoutes from "./routes/companyRoutes.js";
import leadRoutes from "./routes/leadRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import allrunapi from "./routes/allrunapi.js";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
const seedDefaultUser = async () => {
  try {
    const email = "iaaxin@gmail.com";
    const exists = await User.findOne({ email });

    if (exists) {
      console.log("Default user already exists, skipping");
      return;
    }

    await User.create({
      name: "Iaaxin",
      email: "iaaxin@gmail.com",
      password: "iaaxin",
      Active: true,
    });

    console.log("Default user created: iaaxin@gmail.com");
  } catch (err) {
    console.error("Error seeding default user:", err.message);
  }
};

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"));
await seedDefaultUser().catch((err) => console.log("MongoDB error:", err));

app.use("/api/users", userRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/alltimeapi", allrunapi);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
