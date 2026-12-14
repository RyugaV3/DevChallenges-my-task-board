import express from "express";
import process from "node:process";
import cors from "cors";

// Initialize Express Application
const app = express();
const PORT = process.env.PORT || 5000; // fallback value during initial startup -> configure in .envfile

// Middleware: Access-Control-Allow-Origin: http://localhost:5173
app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);

app.use(express.json());

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    message: "My Task Board API is running",
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});