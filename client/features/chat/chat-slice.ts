import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  CareerConversationMessageData,
  CareerConversationSummary,
  RequirementMatch,
  ResumeSource,
} from "@/features/agents/agents.types";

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
  serverConversationId: string | null;
  title: string;
  updatedAt: number;
  attachedResume: AttachedResumeMeta | null;
  jobDescription: string;
  messages: ChatMessage[];
  historyLoaded: boolean;
  historyHasMore: boolean;
  historyCursor: string | null;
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
        serverConversationId: null,
        title,
        updatedAt: Date.now(),
        attachedResume: resume ?? null,
        jobDescription: "",
        messages: [],
        historyLoaded: false,
        historyHasMore: false,
        historyCursor: null,
      });
      state.activeThreadId = id;
    },
    threadSelected(state, action: PayloadAction<string>) {
      state.activeThreadId = action.payload;
    },
    serverConversationsLoaded(state, action: PayloadAction<CareerConversationSummary[]>) {
      const existingByServerId = new Map(
        state.threads
          .filter((thread) => thread.serverConversationId)
          .map((thread) => [thread.serverConversationId as string, thread]),
      );

      const serverThreads = action.payload.map((summary): ChatThread => {
        const existing = existingByServerId.get(summary.id);
        const attachedResume = summary.resumeId
          ? {
              resumeId: summary.resumeId,
              name: summary.resumeOriginalName ?? "Attached resume",
              sizeBytes: summary.resumeFileSizeBytes ?? 0,
            }
          : null;

        if (existing) {
          return {
            ...existing,
            serverConversationId: summary.id,
            title: summary.title,
            updatedAt: new Date(summary.updatedAt).getTime(),
            attachedResume,
          };
        }

        return {
          id: summary.id,
          serverConversationId: summary.id,
          title: summary.title,
          updatedAt: new Date(summary.updatedAt).getTime(),
          attachedResume,
          jobDescription: "",
          messages: [],
          historyLoaded: false,
          historyHasMore: false,
          historyCursor: null,
        };
      });

      const localThreads = state.threads.filter((thread) => !thread.serverConversationId);
      state.threads = [...serverThreads, ...localThreads];

      if (state.activeThreadId && !state.threads.some((thread) => thread.id === state.activeThreadId)) {
        state.activeThreadId = null;
      }
    },
    conversationLinked(state, action: PayloadAction<{ threadId: string; serverConversationId: string }>) {
      const thread = state.threads.find((item) => item.id === action.payload.threadId);
      if (!thread) return;
      thread.serverConversationId = action.payload.serverConversationId;
      thread.historyLoaded = true;
    },
    conversationMessagesLoaded(state, action: PayloadAction<{
      serverConversationId: string;
      messages: CareerConversationMessageData[];
      hasMore: boolean;
      nextCursor: string | null;
      mode: "replace" | "prepend";
    }>) {
      const thread = state.threads.find(
        (item) => item.serverConversationId === action.payload.serverConversationId,
      );
      if (!thread) return;

      const loadedMessages: ChatMessage[] = action.payload.messages.map((message) => ({
        id: message.id,
        role: message.role === "USER" ? "user" : "assistant",
        content: message.content,
        createdAt: new Date(message.createdAt).getTime(),
        attachedResumeName: message.role === "USER" ? thread.attachedResume?.name : undefined,
      }));

      if (action.payload.mode === "replace") {
        thread.messages = loadedMessages;
      } else {
        const knownIds = new Set(thread.messages.map((message) => message.id));
        thread.messages = [
          ...loadedMessages.filter((message) => !knownIds.has(message.id)),
          ...thread.messages,
        ];
      }
      thread.historyLoaded = true;
      thread.historyHasMore = action.payload.hasMore;
      thread.historyCursor = action.payload.nextCursor;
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
  serverConversationsLoaded,
  conversationLinked,
  conversationMessagesLoaded,
  threadDeleted,
  resumeChanged,
  jobDescriptionChanged,
  messageAdded,
  messageUpdated,
} = chatSlice.actions;
export default chatSlice.reducer;
