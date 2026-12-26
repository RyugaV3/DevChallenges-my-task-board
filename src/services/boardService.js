// ==============================================
// BOARD SERVICE — Data storage mode selection
// ==============================================

import * as boardApi from "./boardApi.js";
import * as boardStorage from "./boardStorage.js";

// Default to standalone demo mode when no mode is configured
const dataMode = import.meta.env.VITE_DATA_MODE ?? "demo";

// Select the appropriate storage service
const service = dataMode === "api" ? boardApi : boardStorage;

// Export the selected service's operations
export const {
  createBoard,
  getBoard,
  updateBoard,
  createTask,
  updateTask,
  deleteTask,
  reorderTask,
} = service;

