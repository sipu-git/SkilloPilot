import { configureStore, type UnknownAction } from "@reduxjs/toolkit";
import authReducer from "@/features/auth/auth-slice";
import chatReducer from "@/features/chat/chat-slice";
import resumeReducer from "@/features/agents/resume-slice";
import uiReducer from "@/features/ui/ui-slice";

export type RootState = {
  auth: ReturnType<typeof authReducer>;
  chat: ReturnType<typeof chatReducer>;
  resume: ReturnType<typeof resumeReducer>;
  ui: ReturnType<typeof uiReducer>;
};

function rootReducer(state: RootState | undefined, action: UnknownAction): RootState {
  return {
    auth: authReducer(state?.auth, action),
    chat: chatReducer(state?.chat, action),
    resume: resumeReducer(state?.resume, action),
    ui: uiReducer(state?.ui, action),
  };
}

export function makeStore() {
  return configureStore({
    reducer: rootReducer,
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore["dispatch"];
