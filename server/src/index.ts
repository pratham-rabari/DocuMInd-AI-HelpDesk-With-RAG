import "dotenv/config"; // keep first so .env loads before other imports
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import router from "./routes.js";
import authRoute from "./authRoutes.js";
import { csrf } from "./authentication/middleware.js";

const app = express();
const PORT = 5000;

// Allow only your React app, with cookies
app.use(cors({ origin: "http://localhost:5173", credentials:true}));

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(csrf);

// Test route
app.get("/", (req, res) => {
  res.send("Server is running");
});

// Auth routes: signup, login, refresh, logout
app.use("/api/auth", authRoute);

// Your existing routes
app.use("/api", router);


// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});