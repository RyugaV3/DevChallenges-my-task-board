import { createSlice } from "@reduxjs/toolkit";
import { boardReceived } from "../board/boardSlice";
import initialTasks from "./initialTasks";

const tasksSlice = createSlice({
  name: "tasks",
  initialState: initialTasks,
  reducers: {
    addTask(state, action) {
      state.push(action.payload);
    },

    updateTask(state, action) {
      const { id, taskData } = action.payload;
      const task = state.find((item) => item.id === id);

      if (!task) return;

      task.title = taskData.title;
      task.description = taskData.description;
      task.icon = taskData.icon;

      if (task.status !== "todo") {
        task.status = taskData.status;
      }
    },

    deleteTask(state, action) {
      const id = action.payload;

      return state.filter((task) => task.id !== id || task.status === "todo");
    },

    reorderTask(state, action) {
      const { movingId, destinationIndex } = action.payload;
      const currentIndex = state.findIndex((task) => task.id === movingId);

      if (currentIndex === -1 || state[currentIndex].status !== "todo") {
        return;
      }

      if (
        !Number.isInteger(destinationIndex) ||
        destinationIndex < 0 ||
        destinationIndex >= state.length ||
        destinationIndex === currentIndex
      ) {
        return;
      }

      const [movingTask] = state.splice(currentIndex, 1);
      state.splice(destinationIndex, 0, movingTask);
    },
  },

  // Receive the task array when a board is loaded
  // Whenever someone dispatches boardReceived,
  // take the tasks from its payload and replace our current task array with them
  extraReducers: (builder) => {
    builder.addCase(boardReceived, (state, action) => {
      return action.payload.tasks; // replaces the complete array
    });
  },
});

export const { addTask, updateTask, deleteTask, reorderTask } =
  tasksSlice.actions;
export default tasksSlice.reducer;
