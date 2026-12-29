"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLazyQuery, useMutation, useQuery } from "@apollo/client/react";
import { useAuth } from "@/features/auth/use-auth";
import { useChat } from "@/features/chat/use-chat";
import {
  CAREER_CONVERSATION,
  COMPARE_RESUME_TO_JOB_MUTATION,
  CREATE_CAREER_CONVERSATION,
  MY_CAREER_CONVERSATIONS,
  SEND_CAREER_MESSAGE,
} from "@/features/agents/agents.graphql";
import type {
  CareerConversationData,
  CareerConversationVariables,
  CompareResumeToJobData,
  CompareResumeToJobVariables,
  CreateCareerConversationData,
  CreateCareerConversationVariables,
  MyCareerConversationsData,
  SendCareerMessageData,
  SendCareerMessageVariables,
} from "@/features/agents/agents.types";
import { parseApolloError } from "@/lib/graphql-errors";
import { generalQuestionSchema } from "@/lib/validation";
import { ChatComposer } from "@/features/chat/components/chat-composer";
import { ChatEmptyState } from "@/features/chat/components/chat-empty-state";
import { ChatMessageList } from "@/features/chat/components/chat-message-list";
import { buildConversationTitle } from "../utils/conversation.util";

export function ResumeAssistant() {
  const { user } = useAuth();
  const {
    activeThread,
    getOrCreateThread,
    setThreadJobDescription,
    addMessage,
    loadServerConversations,
    linkServerConversation,
    loadConversationMessages,
    updateMessage,
  } = useChat();

  const [draft, setDraft] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const generationControllerRef = useRef<AbortController | null>(null);

  const { data: conversationsData } = useQuery<MyCareerConversationsData>(MY_CAREER_CONVERSATIONS, {
    variables: { limit: 50 },
    fetchPolicy: "network-only",
  });
  const [loadConversation, { loading: loadingHistory }] = useLazyQuery<
    CareerConversationData,
    CareerConversationVariables
  >(CAREER_CONVERSATION, { fetchPolicy: "network-only" });
  const [createCareerConversation, { loading: creatingConversation }] = useMutation<
    CreateCareerConversationData,
    CreateCareerConversationVariables
  >(CREATE_CAREER_CONVERSATION);
  const [sendCareerMessage, { loading: sendingMessage }] = useMutation<
    SendCareerMessageData,
    SendCareerMessageVariables
  >(SEND_CAREER_MESSAGE);
  const [compareResumeToJob, { loading: comparing }] = useMutation<
    CompareResumeToJobData,
    CompareResumeToJobVariables
  >(COMPARE_RESUME_TO_JOB_MUTATION);
  const messages = activeThread?.messages ?? [];
  const currentResume = activeThread?.attachedResume ?? null;
  const currentResumeId = currentResume?.resumeId ?? null;
  const firstName = user?.fullName?.trim().split(/\s+/)[0];
  const submitting = sendingMessage || comparing || creatingConversation;

  useEffect(() => {
    if (conversationsData) {
      loadServerConversations(conversationsData.myCareerConversations);
    }
  }, [conversationsData, loadServerConversations]);

  useEffect(() => {
    const conversationId = activeThread?.serverConversationId;
    if (!conversationId || activeThread.historyLoaded) return;

    void loadConversation({ variables: { id: conversationId, limit: 30 } })
      .then(({ data }) => {
        const page = data?.careerConversation;
        if (!page) return;
        setThreadJobDescription(activeThread.id, page.conversation.jobDescription ?? "");
        loadConversationMessages({
          serverConversationId: conversationId,
          messages: page.messages,
          hasMore: page.hasMore,
          nextCursor: page.nextCursor,
          mode: "replace",
        });
      })
      .catch((error: unknown) => {
        setSubmitError(parseApolloError(error, "Could not load this conversation.").message);
      });
  }, [activeThread?.historyLoaded, activeThread?.id, activeThread?.serverConversationId, loadConversation, loadConversationMessages, setThreadJobDescription]);

  useEffect(() => {
    if (messages.length > 0) bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  async function loadOlderMessages() {
    const conversationId = activeThread?.serverConversationId;
    const cursor = activeThread?.historyCursor;
    if (!conversationId || !cursor) return;

    try {
      const { data } = await loadConversation({
        variables: { id: conversationId, beforeMessageId: cursor, limit: 30 },
      });
      const page = data?.careerConversation;
      if (!page) return;
      loadConversationMessages({
        serverConversationId: conversationId,
        messages: page.messages,
        hasMore: page.hasMore,
        nextCursor: page.nextCursor,
        mode: "prepend",
      });
    } catch (error) {
      setSubmitError(parseApolloError(error, "Could not load older messages.").message);
    }
  }

  function handleStarterClick(prompt: string) {
    setDraft(prompt);
  }

  function stopGeneration() {
    generationControllerRef.current?.abort();
    generationControllerRef.current = null;
  }

  async function regenerateLastResponse() {
    if (!activeThread?.serverConversationId) {
      setSubmitError("This conversation is still being prepared. Try again in a moment.");
      return;
    }
    const lastMessage = activeThread.messages.at(-1);
    const userMessage = lastMessage?.role === "user"
      ? lastMessage
      : activeThread.messages.at(-2)?.role === "user" ? activeThread.messages.at(-2) : null;
    if (!userMessage) {
      setSubmitError("There is no recent question to regenerate.");
      return;
    }

    const threadId = activeThread.id;
    const conversationId = activeThread.serverConversationId;
    const previousAssistant = lastMessage?.role === "assistant" ? lastMessage : null;
    const controller = new AbortController();
    generationControllerRef.current = controller;
    setSubmitError(null);
    try {
      if (activeThread.jobDescription.trim()) {
        const result = await compareResumeToJob({
          variables: {
            conversationId,
            ...(currentResumeId ? { resumeId: currentResumeId } : {}),
            jobDescription: activeThread.jobDescription,
            regenerate: true,
          },
          context: { fetchOptions: { signal: controller.signal } },
        });
        const comparison = result.data?.compareResumeToJob.comparison;
        if (!comparison) throw new Error("The API returned no comparison result.");
        const replacement = { role: "assistant" as const, content: "", comparison };
        if (previousAssistant) updateMessage(threadId, previousAssistant.id, replacement);
        else addMessage(threadId, replacement);
      } else {
        const result = await sendCareerMessage({
          variables: { input: { conversationId, question: userMessage.content, regenerate: true, resumeId: currentResumeId } },
          context: { fetchOptions: { signal: controller.signal } },
        });
        const answer = result.data?.sendCareerMessage;
        if (!answer) throw new Error("The API returned no answer.");
        const replacement = { role: "assistant" as const, content: answer.answer, sources: answer.sources };
        if (previousAssistant) updateMessage(threadId, previousAssistant.id, replacement);
        else addMessage(threadId, replacement);
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setSubmitError(parseApolloError(error, "Could not regenerate the response.").message);
      }
    } finally {
      if (generationControllerRef.current === controller) generationControllerRef.current = null;
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const question = draft.trim();
    const parsed = generalQuestionSchema.safeParse({ question });
    if (!parsed.success) {
      setSubmitError(parsed.error.issues[0]?.message ?? "Enter a message and try again.");
      return;
    }

    const userContent = question;
    const conversationTitle = buildConversationTitle(userContent);
    const threadId = getOrCreateThread(conversationTitle);
    const existingThread = activeThread?.id === threadId ? activeThread : null;

    const controller = new AbortController();
    generationControllerRef.current = controller;

    try {
      let conversationId = existingThread?.serverConversationId ?? null;
      if (!conversationId) {
        const created = await createCareerConversation({
          variables: {
            input: {
              resumeId: currentResumeId,
              jobDescription: existingThread?.jobDescription || null,
              title: conversationTitle,
            },
          },
          context: { fetchOptions: { signal: controller.signal } },
        });
        conversationId = created.data?.createCareerConversation.id ?? null;
        if (!conversationId) throw new Error("The API did not create a conversation.");
        linkServerConversation(threadId, conversationId);
      }

      addMessage(threadId, {
        role: "user",
        content: userContent,
        attachedResumeName: currentResume?.name,
      });
      setDraft("");
      const result = await sendCareerMessage({
        variables: { input: { conversationId, question, resumeId: currentResumeId } },
        context: { fetchOptions: { signal: controller.signal } },
      });
      const answer = result.data?.sendCareerMessage;
      if (!answer) throw new Error("The API returned no answer.");
      addMessage(threadId, { role: "assistant", content: answer.answer, sources: answer.sources });
    } catch (error) {
      if (!controller.signal.aborted) {
        setSubmitError(parseApolloError(error, "The career assistant request failed.").message);
      }
    } finally {
      if (generationControllerRef.current === controller) generationControllerRef.current = null;
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">

      <div className="scrollbar-hidden mx-auto flex min-h-0 w-full max-w-4xl flex-1 flex-col overflow-y-auto pb-8 pt-6">
        {activeThread?.historyHasMore ? (
          <button
            type="button"
            onClick={() => void loadOlderMessages()}
            disabled={loadingHistory}
            className="mx-auto mb-5 rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-surface-subtle disabled:opacity-50"
          >
            {loadingHistory ? "Loading earlier messages…" : "Load earlier messages"}
          </button>
        ) : null}
        {messages.length === 0 ? (
          <ChatEmptyState firstName={firstName} onStarterClick={handleStarterClick} />
        ) : (
          <>
            <ChatMessageList
              messages={messages}
              loading={submitting || loadingHistory}
              onRegenerate={submitting || loadingHistory ? undefined : () => void regenerateLastResponse()}
            />
            <div ref={bottomRef} />
          </>
        )}
      </div>
      <ChatComposer
        draft={draft}
        onDraftChange={setDraft}
        submitError={submitError}
        submitting={submitting || loadingHistory}
        generating={submitting}
        onStopGeneration={stopGeneration}
        onSubmit={(submitEvent) => void handleSubmit(submitEvent)}
      />
    </div>
  );
}
