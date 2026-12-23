import mongoose from "mongoose";
import Board from "../models/Board.js";
import formatBoard from "../utils/formatBoard.js";

// Only regular task statuses are allowed
const allowedStatuses = ["progress", "completed", "wontdo"];

// >> POST - /api/boards/:boardId/tasks -> Create a regular task <<
export async function createTask(req, res) {
  const { boardId } = req.params;

  if (!mongoose.isObjectIdOrHexString(boardId)) {
    return res.status(400).json({
      message: "Invalid board ID.",
    });
  }

  // Extract incoming task details - Description and Icon are optional, default values
  const { title, description = "", icon = "", status } = req.body ?? {};

  // Validate task title
  if (typeof title != "string" || !title.trim()) {
    return res.status(400).json({
      message: "A task title is required.",
    });
  }

  // Validate optional fields
  if (typeof description !== "string" || typeof icon !== "string") {
    return res.status(400).json({
      message: "Task description and icon must be strings.",
    });
  }

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      message: "Invalid task status.",
    });
  }

  // Find the existing board
  const board = await Board.findById(boardId);

  if (!board) {
    return res.status(404).json({
      message: "Board not found.",
    });
  }

  // The permanent gray card does not count toward the task limit
  const normalTaskCount = board.tasks.filter(
    (task) => task.status !== "todo",
  ).length;

  if (normalTaskCount >= 10) {
    return res.status(400).json({
      message: "A board cannot contain more than 10 regular tasks.",
    });
  }

  board.tasks.push({
    title: title.trim(),
    description: description.trim(),
    icon,
    status,
  });

  await board.save();

  res.status(201).json(formatBoard(board));
}

// >> PATCH - /api/boards/:boardId/tasks/:taskId -> Update a task <<
export async function updateTask(req, res) {
  const { boardId, taskId } = req.params;

  if (!mongoose.isObjectIdOrHexString(boardId)) {
    return res.status(400).json({
      message: "Invalid board ID.",
    });
  }

  if (!mongoose.isObjectIdOrHexString(taskId)) {
    return res.status(400).json({
      message: "Invalid task ID.",
    });
  }

  // Updating an existing document
  const { title, description, icon, status } = req.body ?? {};

  // Require at least one field to update
  if (
    title === undefined &&
    description === undefined &&
    icon === undefined &&
    status === undefined
  ) {
    return res.status(400).json({
      message: "Provide at least one task field to update.",
    });
  }

  // Validate title if supplied
  if (title !== undefined && (typeof title !== "string" || !title.trim())) {
    return res.status(400).json({
      message: "A task title is required.",
    });
  }

  // Validate optional fields if supplied
  if (
    (description !== undefined && typeof description !== "string") ||
    (icon !== undefined && typeof icon !== "string")
  ) {
    return res.status(400).json({
      message: "Task description and icon must be strings.",
    });
  }

  // Find the existing board: Already retrieved board in first operation - available in memory
  const board = await Board.findById(boardId);

  if (!board) {
    return res.status(404).json({
      message: "Board not found.",
    });
  }

  // Find the embedded task inside the board
  const task = board.tasks.id(taskId);

  if (!task) {
    return res.status(404).json({
      message: "Task not found.",
    });
  }

  // Identify the permanent gray card
  const isTodo = task.status === "todo";

  // Protect the gray card from status changes
  if (isTodo && status !== undefined && status !== "todo") {
    return res.status(400).json({
      message: "The gray task status cannot be changed.",
    });
  }

  // Validate regular task status
  if (!isTodo && status !== undefined && !allowedStatuses.includes(status)) {
    return res.status(400).json({
      message: "Invalid task status.",
    });
  }

  // Update only the supplied fields
  if (title !== undefined) {
    task.title = title.trim();
  }

  if (description !== undefined) {
    task.description = description.trim();
  }

  if (icon !== undefined) {
    task.icon == icon;
  }

  if (!isTodo && status !== undefined) {
    task.status == status;
  }

  await board.save();

  res.status(200).json(formatBoard(board));
}

// >> DELETE - /api/boards/:boardId/tasks/:taskId -> Delete a regular task <<
export async function deleteTask(req, res) {
  const { boardId, taskId } = req.params;

  if (!mongoose.isObjectIdOrHexString(boardId)) {
    return res.status(400).json({
      message: "Invalid board ID.",
    });
  }

  if (!mongoose.isObjectIdOrHexString(taskId)) {
    return res.status(400).json({
      message: "Invalid task ID.",
    });
  }

  const board = await Board.findById(boardId);

  if (!board) {
    return res.status(404).json({
      message: "Board not found.",
    });
  }

  const task = board.tasks.id(taskId);

  if (!task) {
    return res.status(404).json({
      message: "Task not found.",
    });
  }

  // Prevent deletion of permanent gray card
  if (task.status === "todo") {
    return res.status(400).json({
      message: "The permanent gray task cannot be deleted.",
    });
  }

  // MONGOOSE Method: Remove the task from the embedded tasks array
  board.tasks.pull(task._id);

  await board.save();

  res.status(200).json(formatBoard(board));
}

// >> PATCH - /api/boards/:boardId/tasks/:taskId/position -> Reorder gray task <<
export async function reorderTask(req, res) {
  const { boardId, taskId } = req.params;

  if (!mongoose.isObjectIdOrHexString(boardId)) {
    return res.status(400).json({
      message: "Invalid board ID.",
    });
  }

  if (!mongoose.isObjectIdOrHexString(taskId)) {
    return res.status(400).json({
      message: "Invalid task ID.",
    });
  }

  const { destinationIndex } = req.body ?? {};

  // Ensure the destination is a non-negative integer
  if (!Number.isInteger(destinationIndex) || destinationIndex < 0) {
    return res.status(400).json({
      message: "Destination index must be a non-negative integer.",
    });
  }

  const board = await Board.findById(boardId);

  if (!board) {
    return res.status(404).json({
      message: "Board not found.",
    });
  }

  // Find the current position of the selected task
  const currentIndex = board.tasks.findIndex((task) => task._id.equals(taskId));

  if (currentIndex === -1) {
    return res.status(404).json({
      message: "Task not found.",
    });
  }

  // Only the permanent gray card can be re-ordered directly
  if (board.tasks[currentIndex].status !== "todo") {
    return res.status(400).json({
      message: "Only the gray task can be reordered.",
    });
  }

  // Prevent movement outside the task array
  if (destinationIndex >= board.tasks.length) {
    return res.status(400).json({
      message: "Destination index is out of bounds.",
    });
  }

  // No database update needed if the position is unchanged
  if (currentIndex === destinationIndex) {
    return res.status(200).json(formatBoard(board));
  }

  // Remove the gray card from its current position - array destructuring, extracting temporary variable
  const [movingTask] = board.tasks.splice(currentIndex, 1);

  // Insert the gray card at its destination
  board.tasks.splice(destinationIndex, 0, movingTask);

  await board.save();

  res.status(200).json(formatBoard(board));
}
