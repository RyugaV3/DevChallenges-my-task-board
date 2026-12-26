// Backend API base URL from the frontend environment file
const API_URL = import.meta.env.VITE_API_URL;

// REUSABLE API REQUEST HELPER
async function request(endpoint, method = "GET", data) {
  if (!API_URL) {
    throw new Error("API URL is not configured.");
  }

  let response;

  try {
    // Send HTTP request to the backend
    response = await fetch(`${API_URL}${endpoint}`, {
      method,

      // Include JSON headers only when sending data
      headers: data !== undefined ? { "Content-Type": "application/json" } : {},

      // Convert JavaScript objects into JSON
      body: data !== undefined ? JSON.stringify(data) : undefined,
    });
  } catch (cause) {
    // The request failed before receiving an HTTP response
    const error = new Error("Unable to connect to the server.", { cause });

    error.code = "NETWORK_ERROR";

    throw error;
  }

  // Convert the JSON response into a JavaScript object
  const result = await response.json();

  if (!response.ok) {
    const error = new Error(result.message || "Request failed.");

    error.status = response.status;

    throw error;
  }

  return result;
}

// ==========================================
// BOARD API OPERATIONS
// ==========================================

// POST - Create a new board
export function createBoard() {
  return request("/boards", "POST");
}

// GET - Retrieve an existing board
export function getBoard(boardId) {
  return request(`/boards/${encodeURIComponent(boardId)}`);
}

// PATCH - Update board details
export function updateBoard(boardId, boardData) {
  return request(`/boards/${encodeURIComponent(boardId)}`, "PATCH", boardData);
}

// ==========================================
// TASK API OPERATIONS
// ==========================================

// POST - Create a regular task
export function createTask(boardId, taskData) {
  return request(
    `/boards/${encodeURIComponent(boardId)}/tasks`,
    "POST",
    taskData,
  );
}

// PATCH - Update an existing task
export function updateTask(boardId, taskId, taskData) {
  return request(
    `/boards/${encodeURIComponent(boardId)}/tasks/${encodeURIComponent(taskId)}`,
    "PATCH",
    taskData,
  );
}

// DELETE - Delete a regular task
export function deleteTask(boardId, taskId) {
  return request(
    `/boards/${encodeURIComponent(boardId)}/tasks/${encodeURIComponent(taskId)}`,
    "DELETE",
  );
}

// PATCH - Reorder the permanent gray task
export function reorderTask(boardId, taskId, destinationIndex) {
  return request(
    `/boards/${encodeURIComponent(boardId)}/tasks/${encodeURIComponent(taskId)}/position`,
    "PATCH",
    { destinationIndex },
  );
}
