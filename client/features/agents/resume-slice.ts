import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface ResumeState {
  resumeId: string;
}

const initialState: ResumeState = { resumeId: "" };

const resumeSlice = createSlice({
  name: "resume",
  initialState,
  reducers: {
    resumeIdSet(state, action: PayloadAction<string>) {
      state.resumeId = action.payload;
    },
    resumeIdCleared(state) {
      state.resumeId = "";
    },
  },
});

export const { resumeIdSet, resumeIdCleared } = resumeSlice.actions;
export default resumeSlice.reducer;
