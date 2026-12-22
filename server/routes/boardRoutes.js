import express from "express";
import {
  createBoard,
  getBoard,
  updateBoard,
} from "../controllers/boardController.js";

// Initialize Express router
const router = express.Router();

// POST - Create a new board
router.post("/", createBoard);

// GET - Retrieve an existing board
router.get("/:boardId", getBoard);

// PATCH - Update board details
router.patch("/:boardId", updateBoard);

export default router;
