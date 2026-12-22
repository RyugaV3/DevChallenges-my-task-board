import mongoose from "mongoose";
import Board from "../models/Board.js";

// >> HELPER -> Format MongoDB board data for the frontend <<
function formatBoard(board) {
  return {
    id: board._id.toString(),
    title: board.title,
    description: board.description,

    tasks: board.tasks.map((task) => ({
      id: task._id.toString(),
      title: task.title,
      description: task.description,
      icon: task.icon,
      status: task.status,
    })),
  };
}

// >> POST - /api/boards -> Create a new board <<
export async function createBoard(req, res) {
  // Create and save a board using schema defaults
  const board = await Board.create({}); // {} —> Create a document using schema defaults

  // Return the newly created board
  res.status(201).json(formatBoard(board));
}

// >> GET - /api/boards/:boardId -> Retrieve an existing board <<
export async function getBoard(req, res) {
  // Extract board ID from the URL
  const { boardId } = req.params;

  // Validate MongoDB ObjectId format
  if (!mongoose.isObjectIdOrHexString(boardId)) {
    return res.status(400).json({
      message: "Invalid board ID.",
    });
  }

  // Find the board in MongoDB
  const board = await Board.findById(boardId);

  // Prevent unsuccessful database search but return null
  if (!board) {
    return res.status(404).json({
      message: "Board not found.",
    });
  }

  res.status(200).json(formatBoard(board));
}

// >> PATCH - /api/boards/:boardId -> Update board details <<
export async function updateBoard(req, res) {
  // Extract board ID from the URL
  const { boardId } = req.params;

  // Validate MongoDB ObjectId format
  if (!mongoose.isObjectIdOrHexString(boardId)) {
    return res.status(400).json({
      message: "Invalid board ID.",
    });
  }

  // Extract incoming board details
  const { title, description } = req.body ?? {};

  if (title === undefined && description === undefined) {
    return res.status(400).json({
      message: "Provide a board title or description.",
    });
  }

  if (
    (title !== undefined && typeof title !== "string") ||
    (description !== undefined && typeof description !== "string")
  ) {
    return res.status(400).json({
      message: "Board title and description must be strings.",
    });
  }

  const board = await Board.findById(boardId);

  if (!board) {
    return res.status(404).json({
      message: "Board not found.",
    });
  }

  if (title !== undefined) {
    board.title = title;
  }

  if (description !== undefined) {
    board.description = description;
  }

  await board.save();

  res.status(200).json(formatBoard(board));
}
