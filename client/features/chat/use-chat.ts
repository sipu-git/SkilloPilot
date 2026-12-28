"use client";

import { nanoid } from "@reduxjs/toolkit";
import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import {
  createNewThread as createNewThreadAction,
  conversationLinked as conversationLinkedAction,
  conversationMessagesLoaded as conversationMessagesLoadedAction,
  jobDescriptionChanged,
  messageAdded,
  messageUpdated,
  resumeChanged,
  serverConversationsLoaded as serverConversationsLoadedAction,
  threadCreated,
  threadDeleted,
  threadSelected,
  type AttachedResumeMeta,
  type ChatMessage,
  type NewChatMessage,
} from "@/features/chat/chat-slice";
import type { CareerConversationMessageData, CareerConversationSummary } from "@/features/agents/agents.types";

export type { AttachedResumeMeta, ChatMessage, ChatThread, NewChatMessage } from "@/features/chat/chat-slice";

export function useChat() {
  const dispatch = useAppDispatch();
  const { threads, activeThreadId } = useAppSelector((state) => state.chat);
  const activeThread = threads.find((thread) => thread.id === activeThreadId) ?? null;

  const createNewThread = useCallback(() => {
    dispatch(createNewThreadAction());
  }, [dispatch]);

  const getOrCreateThread = useCallback((initialTitle: string) => {
    if (activeThreadId) return activeThreadId;
    const id = `chat-${nanoid()}`;
    dispatch(threadCreated({ id, title: initialTitle }));
    return id;
  }, [activeThreadId, dispatch]);

  const selectThread = useCallback((id: string) => dispatch(threadSelected(id)), [dispatch]);
  const deleteThread = useCallback((id: string) => dispatch(threadDeleted(id)), [dispatch]);

  const loadServerConversations = useCallback((items: CareerConversationSummary[]) => {
    dispatch(serverConversationsLoadedAction(items));
  }, [dispatch]);

  const linkServerConversation = useCallback((threadId: string, serverConversationId: string) => {
    dispatch(conversationLinkedAction({ threadId, serverConversationId }));
  }, [dispatch]);

  const loadConversationMessages = useCallback((input: {
    serverConversationId: string;
    messages: CareerConversationMessageData[];
    hasMore: boolean;
    nextCursor: string | null;
    mode: "replace" | "prepend";
  }) => {
    dispatch(conversationMessagesLoadedAction(input));
  }, [dispatch]);

  const setActiveAttachedResume = useCallback((file: AttachedResumeMeta | null): string | null => {
    if (!activeThreadId) {
      if (!file) return null;
      const threadId = `chat-${nanoid()}`;
      dispatch(threadCreated({
        id: threadId,
        title: file.name.replace(/\.pdf$/i, ""),
        resume: file,
      }));
      return threadId;
    }
    dispatch(resumeChanged({ threadId: activeThreadId, file }));
    return activeThreadId;
  }, [activeThreadId, dispatch]);

  const setThreadJobDescription = useCallback((threadId: string, jobDescription: string) => {
    dispatch(jobDescriptionChanged({ threadId, jobDescription }));
  }, [dispatch]);

  const addMessage = useCallback((threadId: string, message: NewChatMessage) => {
    const targetId = threadId || getOrCreateThread(message.content || "Career chat");
    const fullMessage: ChatMessage = { ...message, id: `msg-${nanoid()}`, createdAt: Date.now() };
    dispatch(messageAdded({ threadId: targetId, message: fullMessage }));
    return fullMessage.id;
  }, [dispatch, getOrCreateThread]);

  const updateMessage = useCallback((threadId: string, messageId: string, patch: Partial<ChatMessage>) => {
    dispatch(messageUpdated({ threadId, messageId, patch }));
  }, [dispatch]);

  return {
    threads,
    activeThread,
    activeThreadId,
    createNewThread,
    getOrCreateThread,
    selectThread,
    deleteThread,
    loadServerConversations,
    linkServerConversation,
    loadConversationMessages,
    setActiveAttachedResume,
    setThreadJobDescription,
    addMessage,
    updateMessage,
  };
}
