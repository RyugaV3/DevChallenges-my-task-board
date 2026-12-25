import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  id: null,
  title: "My Task Board",
  description: "Tasks to keep organised",
};

const boardSlice = createSlice({
  name: "board",
  initialState,

  reducers: {
    // Receive board details from the backend
    boardReceived(state, action) {
      state.id = action.payload.id;
      state.title = action.payload.title;
      state.description = action.payload.description;
    },

    // Update board details locally
    updateBoardDetails(state, action) {
      state.title = action.payload.title;
      state.description = action.payload.description;
    },
  },
});

export const { boardReceived, updateBoardDetails } = boardSlice.actions;
export default boardSlice.reducer; // default export
