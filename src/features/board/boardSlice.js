import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  title: "My Task Board",
  description: "Tasks to keep organised",
};

const boardSlice = createSlice({
  name: "board",
  initialState,
  reducers: {
    updateBoardDetails(state, action) {
      state.title = action.payload.title;
      state.description = action.payload.description;
    },
  },
});

export const { updateBoardDetails } = boardSlice.actions;
export default boardSlice.reducer; // default export
