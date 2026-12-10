import { configureStore } from "@reduxjs/toolkit";
import boardReducer from "../features/board/boardSlice"; // local name from boardSlice default export
import tasksReducer from "../features/tasks/tasksSlice";

export const store = configureStore({
  reducer: {
    board: boardReducer,
    tasks: tasksReducer,
  },
});
