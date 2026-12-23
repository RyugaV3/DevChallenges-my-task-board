import express from "express";

import {
  createTask,
  updateTask,
  deleteTask,
  reorderTask,
} from "../controllers/taskController.js";

// Initialize Express router
// mergeParams allows this router to access boardId
// defined in the parent route inside server.js.
// Without it, boardId would be undefined, causing our board ID validation to reject the request.
const router = express.Router({ mergeParams: true });

// POST - Create a regular task
router.post("/", createTask);

// PATCH - Update an existing task
router.patch("/:taskId", updateTask);

// DELETE - Delete a regular task
router.delete("/:taskId", deleteTask);

// PATCH - Reorder the permanent gray task
router.patch("/:taskId/position", reorderTask);

export default router;
