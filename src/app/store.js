import { configureStore } from "@reduxjs/toolkit";
import boardReducer from "../features/board/boardSlice"; // local name from boardSlice default export

export const store = configureStore({
  reducer: {
    board: boardReducer,
  },
});
