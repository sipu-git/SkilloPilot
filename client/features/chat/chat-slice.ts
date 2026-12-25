import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RequirementMatch, ResumeSource } from "@/features/agents/agents.types";

export interface AttachedResumeMeta {
  resumeId: string;
  name: string;
  sizeBytes: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
  attachedResumeName?: string;
  jobDescriptionPreview?: string;
  sources?: ResumeSource[];
  comparison?: RequirementMatch[];
  notice?: string;
}

export interface ChatThread {
  id: string;
  title: string;
  updatedAt: number;
  attachedResume: AttachedResumeMeta | null;
  jobDescription: string;
  messages: ChatMessage[];
}

export type NewChatMessage = Omit<ChatMessage, "id" | "createdAt">;

interface ChatState {
  threads: ChatThread[];
  activeThreadId: string | null;
}

const initialState: ChatState = { threads: [], activeThreadId: null };

function deriveTitle(text: string): string {
  const cleaned = text.trim().replace(/\s+/g, " ");
  if (!cleaned) return "New chat";
  return cleaned.length > 42 ? `${cleaned.slice(0, 42).trimEnd()}…` : cleaned;
}

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    createNewThread(state) {
      state.activeThreadId = null;
    },
    threadCreated(state, action: PayloadAction<{ id: string; title: string; resume?: AttachedResumeMeta }>) {
      const { id, title, resume } = action.payload;
      state.threads.unshift({
        id,
        title,
        updatedAt: Date.now(),
        attachedResume: resume ?? null,
        jobDescription: "",
        messages: [],
      });
      state.activeThreadId = id;
    },
    threadSelected(state, action: PayloadAction<string>) {
      state.activeThreadId = action.payload;
    },
    threadDeleted(state, action: PayloadAction<string>) {
      state.threads = state.threads.filter((thread) => thread.id !== action.payload);
      if (state.activeThreadId === action.payload) state.activeThreadId = null;
    },
    resumeChanged(state, action: PayloadAction<{ threadId: string; file: AttachedResumeMeta | null }>) {
      const thread = state.threads.find((item) => item.id === action.payload.threadId);
      if (thread) thread.attachedResume = action.payload.file;
    },
    jobDescriptionChanged(state, action: PayloadAction<{ threadId: string; jobDescription: string }>) {
      const thread = state.threads.find((item) => item.id === action.payload.threadId);
      if (thread) thread.jobDescription = action.payload.jobDescription;
    },
    messageAdded(state, action: PayloadAction<{ threadId: string; message: ChatMessage }>) {
      const thread = state.threads.find((item) => item.id === action.payload.threadId);
      if (!thread) return;
      const { message } = action.payload;
      const firstUserMessage = message.role === "user" && !thread.messages.some((item) => item.role === "user");
      if (firstUserMessage) thread.title = deriveTitle(message.content);
      thread.updatedAt = message.createdAt;
      thread.messages.push(message);
    },
    messageUpdated(state, action: PayloadAction<{ threadId: string; messageId: string; patch: Partial<ChatMessage> }>) {
      const thread = state.threads.find((item) => item.id === action.payload.threadId);
      const message = thread?.messages.find((item) => item.id === action.payload.messageId);
      if (message) Object.assign(message, action.payload.patch);
    },
  },
});

export const {
  createNewThread,
  threadCreated,
  threadSelected,
  threadDeleted,
  resumeChanged,
  jobDescriptionChanged,
  messageAdded,
  messageUpdated,
} = chatSlice.actions;
export default chatSlice.reducer;
