import express from "express";
import process from "node:process";
import cors from "cors";

import connectDB from "./config/db.js";
import boardRoutes from "./routes/boardRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import errorHandler from "./middleware/errorHandler.js";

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

// Board API routes
app.use("/api/boards", boardRoutes);

// Task API routes
app.use("/api/boards/:boardId/tasks", taskRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    message: "My Task Board API is running",
  });
});

// ! CENTRALIZED ERROR HANDLING
// We register errorHandler here in server.js using app.use().
// Express recognizes it as error-handling middleware because it declares four parameters: (error, req, res, next).
//
// In Express 5, when an async controller throws an error or its returned promise is rejected,
// Express automatically calls next(error) and forwards the error to this registered middleware.
//
// Therefore, individual controllers do not need to import errorHandler or repeat the same try...catch logic.
//
// Register errorHandler AFTER all routes and middleware.
// Express processes middleware from top to bottom.

// When an error occurs, next(error) searches FORWARD for the next registered error handler, never backwards.

// If registered before the routes, our error handler will be skipped and cannot catch errors from those routes.
app.use(errorHandler);

// Connect to MongoDB before starting the server
await connectDB();

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
