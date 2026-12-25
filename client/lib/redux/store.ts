import { configureStore } from "@reduxjs/toolkit";
import authReducer from "@/features/auth/auth-slice";
import chatReducer from "@/features/chat/chat-slice";
import resumeReducer from "@/features/agents/resume-slice";
import uiReducer from "@/features/ui/ui-slice";

export function makeStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      chat: chatReducer,
      resume: resumeReducer,
      ui: uiReducer,
    },
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
