import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface UiState {
  theme: "light" | "dark";
  themeMounted: boolean;
  sidebarCollapsed: boolean;
}

const initialState: UiState = {
  theme: "light",
  themeMounted: false,
  sidebarCollapsed: false,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    themeInitialized(state, action: PayloadAction<"light" | "dark">) {
      state.theme = action.payload;
      state.themeMounted = true;
    },
    themeChanged(state, action: PayloadAction<"light" | "dark">) {
      state.theme = action.payload;
      state.themeMounted = true;
    },
    sidebarCollapseChanged(state, action: PayloadAction<boolean>) {
      state.sidebarCollapsed = action.payload;
    },
    sidebarCollapseToggled(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
  },
});

export const { themeInitialized, themeChanged, sidebarCollapseChanged, sidebarCollapseToggled } = uiSlice.actions;
export default uiSlice.reducer;
