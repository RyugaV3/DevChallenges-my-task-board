// ==========================================
// SESSION STORAGE — PUBLIC DEMO MODE: Native browser storage API
// ==========================================

// Browser sessionStorage Persistance Mechanism: Allows data to survive page refreshes within the same browser session

import initialTasks from "../features/tasks/initialTasks.js";

// Identify storage entries belonging to My Task Board
const STORAGE_PREFIX = "my-task-board:";

// Generate a unique storage key for each board
// Key-value storage mechanism: my-task-board:123, my-task-board:456
function getStorageKey(boardId) {
  return `${STORAGE_PREFIX}${boardId}`;
}

// Save a complete board into browser sessionStorage
function saveBoard(board) {
  const storageKey = getStorageKey(board.id);

  // Generates specific storage key belonging to current board
  sessionStorage.setItem(storageKey, JSON.stringify(board));

  return board;
}

// Retrieve an existing board from browser sessionStorage
function readBoard(boardId) {
  const storageKey = getStorageKey(boardId);

  const storedBoard = sessionStorage.getItem(storageKey);

  // Board does not exist in the current browser session
  if (storedBoard === null) {
    const error = new Error("Board not found.");

    error.status = 404;

    throw error;
  }

  return JSON.parse(storedBoard);
}

// ==========================================
// BOARD OPERATIONS
// ==========================================

// CREATE - Generate a new temporary board
export async function createBoard() {
  const board = {
    id: crypto.randomUUID(),
    title: "My Task Board",
    description: "Tasks to keep organised",

    // Generate independent tasks with unique IDs
    tasks: initialTasks.map((task) => ({
      ...task,
      id: crypto.randomUUID(),
    })),
  };
  return saveBoard(board);
}

// READ - Retrieve an existing temporary board
export async function getBoard(boardId) {
  return readBoard(boardId);
}

// UPDATE - Modify board title and description
export async function updateBoard(boardId, boardData) {
  const board = readBoard(boardId);

  const { title, description } = boardData ?? {};

  // Require at least one field to update
  if (title === undefined && description === undefined) {
    throw new Error("Provide a board title or description.");
  }

  // Validate and update the board title
  if (title !== undefined) {
    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 30
    ) {
      throw new Error("Invalid board title.");
    }

    board.title = title.trim();
  }

  // Validate and update the optional description
  if (description !== undefined) {
    if (typeof description !== "string" || description.trim().length > 50) {
      throw new Error("Invalid board description.");
    }
    board.description = description.trim();
  }

  return saveBoard(board);
}

// ==========================================
// TASK OPERATIONS
// ==========================================

// Permitted statuses for regular tasks
const allowedStatuses = ["progress", "completed", "wontdo"];

// CREATE - Add a regular task to an existing board
export async function createTask(boardId, taskData) {
  const board = readBoard(boardId);

  const { title, description = "", icon = "", status } = taskData ?? {};

  if (typeof title !== "string" || !title.trim()) {
    throw new Error("A task title is required.");
  }

  if (typeof description !== "string" || typeof icon !== "string") {
    throw new Error("Task description and icon must be strings.");
  }

  // Prevent unsupported statuses and additional gray tasks
  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid task status.");
  }

  const normalTaskCount = board.tasks.filter(
    (task) => task.status !== "todo",
  ).length;

  if (normalTaskCount >= 10) {
    throw new Error("A board cannot contain more than 10 regular tasks.");
  }

  board.tasks.push({
    id: crypto.randomUUID(),
    title: title.trim(),
    description: description.trim(),
    icon,
    status,
  });

  return saveBoard(board);
}

// UPDATE - Modify an existing regular or gray task
export async function updateTask(boardId, taskId, taskData) {
  const board = readBoard(boardId);

  // Locate the existing task
  const task = board.tasks.find((item) => item.id === taskId);

  if (!task) {
    throw new Error("Task not found.");
  }

  const { title, description, icon, status } = taskData ?? {};

  if (
    title === undefined &&
    description === undefined &&
    icon === undefined &&
    status === undefined
  ) {
    throw new Error("Provide at least one task field to update.");
  }

  // Identify the permanent gray task
  const isTodo = task.status === "todo";

  // Validate and update the title
  if (title !== undefined) {
    if (typeof title !== "string" || !title.trim()) {
      throw new Error("A task title is required.");
    }
    task.title = title.trim();
  }

  // Validate and update the description
  if (description !== undefined) {
    if (typeof description !== "string") {
      throw new Error("Task description must be a string.");
    }
    task.description = description.trim();
  }

  // Validate and update the icon
  if (icon !== undefined) {
    if (typeof icon !== "string") {
      throw new Error("Task icon must be a string.");
    }
    task.icon = icon;
  }

  // Prevent changes to the permanent gray task status
  if (isTodo && status !== undefined && status !== "todo") {
    throw new Error("The gray task status cannot be changed.");
  }

  // Validate and update regular task status
  if (!isTodo && status !== undefined) {
    if (!allowedStatuses.includes(status)) {
      throw new Error("Invalid task status.");
    }
    task.status = status;
  }
  return saveBoard(board);
}

// DELETE - Remove an existing regular task
export async function deleteTask(boardId, taskId) {
  const board = readBoard(boardId);

  const task = board.tasks.find((item) => item.id === taskId);

  if (!task) {
    throw new Error("Task not found");
  }

  if (task.status === "todo") {
    throw new Error("The permanent gray task cannot be deleted.");
  }

  // Keep every task, delete the selected task
  board.tasks = board.tasks.filter((item) => item.id !== taskId);

  return saveBoard(board);
}

// REORDER — Update the permanent gray task position
export async function reorderTask(boardId, taskId, destinationIndex) {
  const board = readBoard(boardId);

  if (!Number.isInteger(destinationIndex) || destinationIndex < 0) {
    throw new Error("Destination index must be a non-negative ingeter.");
  }

  const currentIndex = board.tasks.findIndex((task) => task.id === taskId);

  // Prevent reordering a nonexistent task
  if (currentIndex === -1) {
    throw new Error("Task not found.");
  }

  // Only the permanent gray task can be reordered
  if (board.tasks[currentIndex].status !== "todo") {
    throw new Error("Only the gray task can be reordered.");
  }

  // Prevent moving beyond the available task positions
  if (destinationIndex >= board.tasks.length) {
    throw new Error("Destination index is out of bounds.");
  }

  if (currentIndex === destinationIndex) {
    return board;
  }

  // Remove the gray task from its current position
  const [movingTask] = board.tasks.splice(currentIndex, 1);

  // Insert the gray task at its new position
  board.tasks.splice(destinationIndex, 0, movingTask);

  return saveBoard(board);
}
