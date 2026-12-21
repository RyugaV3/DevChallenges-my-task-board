import Board from "../models/Board.js";

// >> HELPER: Format MongoDB board data for the frontend <<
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

// >> POST: /api/boards -> Create a new board <<
export async function createBoard(req, res) {
  try {
    // Create and save a board using schema defaults
    const board = await Board.create({}); // {} —> Create a document using schema defaults

    // Return the newly created board
    res.status(201).json(formatBoard(board));
  } catch (error) {
    console.error("Failed to create board:", error.message);

    res.status(500).json({
      message: "Failed to create board.",
    });
  }
}
