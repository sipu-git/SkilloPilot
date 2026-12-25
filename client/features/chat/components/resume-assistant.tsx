"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLazyQuery, useMutation } from "@apollo/client/react";
import { useAuth } from "@/features/auth/use-auth";
import { useChat } from "@/features/chat/use-chat";
import { useResume } from "@/features/agents/use-resume";
import {ASK_RESUME_QUESTION_QUERY,COMPARE_RESUME_TO_JOB_QUERY,CREATE_RESUME_UPLOAD_MUTATION,COMPLETE_RESUME_UPLOAD_MUTATION,
} from "@/features/agents/agents.graphql";
import type {AskResumeQuestionData,AskResumeQuestionVariables,
  CompareResumeToJobData,CompareResumeToJobVariables,CreateResumeUploadData,
  CreateResumeUploadVariables,CompleteResumeUploadData,CompleteResumeUploadVariables,
} from "@/features/agents/agents.types";
import { parseApolloError } from "@/lib/graphql-errors";
import { assistantQuestionSchema, generalQuestionSchema, jobMatchSchema } from "@/lib/validation";
import { ChatComposer } from "@/features/chat/components/chat-composer";
import { ChatEmptyState } from "@/features/chat/components/chat-empty-state";
import { ChatMessageList } from "@/features/chat/components/chat-message-list";

export function ResumeAssistant() {
  const { user } = useAuth();
  const {activeThread,getOrCreateThread,setThreadJobDescription,setActiveAttachedResume,addMessage} = useChat();
  const { setResumeId, clearResumeId } = useResume();

  const [draft, setDraft] = useState("");
  const [showJdPanel, setShowJdPanel] = useState(false);
  const [jdDraft, setJdDraft] = useState("");
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const [askResumeQuestion, { loading: asking }] = useLazyQuery<AskResumeQuestionData, AskResumeQuestionVariables>(
    ASK_RESUME_QUESTION_QUERY,
    { fetchPolicy: "network-only" }
  );
  const [compareResumeToJob, { loading: comparing }] = useLazyQuery<CompareResumeToJobData, CompareResumeToJobVariables>(
    COMPARE_RESUME_TO_JOB_QUERY,
    { fetchPolicy: "network-only" }
  );
  const [createResumeUpload, { loading: requestingUpload }] = useMutation<CreateResumeUploadData, CreateResumeUploadVariables>(CREATE_RESUME_UPLOAD_MUTATION, { context: { credentials: "include" } });
  const [completeResumeUpload, { loading: completingUpload }] = useMutation<CompleteResumeUploadData, CompleteResumeUploadVariables>(COMPLETE_RESUME_UPLOAD_MUTATION, { context: { credentials: "include" } });

  const messages = activeThread?.messages ?? [];
  const currentResume = activeThread?.attachedResume ?? null;
  const currentResumeId = currentResume?.resumeId ?? null;
  const firstName = user?.fullName?.trim().split(/\s+/)[0];
  const submitting = asking || comparing;
  const uploading = requestingUpload || completingUpload || uploadStatus !== null;

  useEffect(() => {
    if (messages.length > 0) bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  async function handleFileSelected(file: File) {
    setFileError(null);
    setSubmitError(null);
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setFileError("Choose a PDF file for your resume.");
      return;
    }

    setUploadStatus("Preparing secure upload…");
    let sendingToS3 = false;
    try {
      const ticketResult = await createResumeUpload({
        variables: { input: { originalName: file.name, fileSizeBytes: file.size } },
      });
      const ticket = ticketResult.data?.createResumeUpload;
      if (!ticket) throw new Error("The API did not return an upload ticket.");

      setUploadStatus("Uploading PDF to secure storage…");
      const formData = new FormData();
      for (const field of ticket.fields) formData.append(field.name, field.value);
      formData.append("file", new File([file], file.name, { type: "application/pdf" }));
      sendingToS3 = true;
      const uploadResponse = await fetch(ticket.uploadUrl, { method: "POST", body: formData });
      sendingToS3 = false;
      if (!uploadResponse.ok) throw new Error(`S3 upload failed (${uploadResponse.status}).`);

      setUploadStatus("Reading and indexing resume…");
      const completionResult = await completeResumeUpload({ variables: { resumeId: ticket.resumeId } });
      const uploaded = completionResult.data?.completeResumeUpload;
      if (!uploaded || uploaded.status !== "READY") throw new Error("Resume processing did not finish successfully.");

      setResumeId(uploaded.id);
      setActiveAttachedResume({ resumeId: uploaded.id, name: uploaded.originalName, sizeBytes: uploaded.fileSizeBytes });
      setUploadStatus(null);
    } catch (error) {
      const parsed = parseApolloError(error, "Resume upload failed.");
      setFileError(sendingToS3
        ? "Could not reach S3. Check that the bucket allows uploads from this app origin."
        : parsed.isUnauthenticated
          ? "Your sign-in session expired. Sign in again, then retry the upload."
          : parsed.message);
      setUploadStatus(null);
    }
  }

  function removeAttachedFile() {
    setActiveAttachedResume(null);
    clearResumeId();
    setFileError(null);
    setUploadStatus(null);
  }

  function handleStarterClick(prompt: string, openJd: boolean) {
    setDraft(prompt);
    if (openJd) setShowJdPanel(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    const question = draft.trim();
    const jobDescription = jdDraft.trim();
    if (jobDescription) {
      if (!currentResumeId) {
        setSubmitError("Upload a resume to compare it with a job description. You can still ask general questions without one.");
        return;
      }
      const parsed = jobMatchSchema.safeParse({ resumeId: currentResumeId, jobDescription });
      if (!parsed.success) {
        setSubmitError(parsed.error.issues[0]?.message ?? "Check the job description and try again.");
        return;
      }
    } else if (currentResumeId) {
      const parsed = assistantQuestionSchema.safeParse({ resumeId: currentResumeId, question });
      if (!parsed.success) {
        setSubmitError(parsed.error.issues[0]?.message ?? "Enter a question and try again.");
        return;
      }
    } else {
      const parsed = generalQuestionSchema.safeParse({ question });
      if (!parsed.success) {
        setSubmitError(parsed.error.issues[0]?.message ?? "Enter a question and try again.");
        return;
      }
    }

    const userContent = question || "Compare my resume with this job description.";
    const threadId = getOrCreateThread(userContent);
    const jdPreview = jobDescription
      ? jobDescription.length > 160 ? `${jobDescription.slice(0, 160).trimEnd()}…` : jobDescription
      : undefined;
    if (jobDescription) setThreadJobDescription(threadId, jobDescription);
    addMessage(threadId, {
      role: "user",
      content: userContent,
      attachedResumeName: currentResume?.name,
      jobDescriptionPreview: jdPreview,
    });
    setDraft("");
    setJdDraft("");
    setShowJdPanel(false);

    try {
      if (jobDescription) {
        const resumeId = currentResume?.resumeId;
        if (!resumeId) throw new Error("Upload a resume to compare it with a job description.");
        const result = await compareResumeToJob({ variables: { resumeId, jobDescription } });
        const comparison = result.data?.compareResumeToJob.comparison;
        if (!comparison) throw new Error("The API returned no comparison result.");
        addMessage(threadId, {
          role: "assistant",
          content: comparison.length ? "" : "No comparison results were returned.",
          comparison,
        });
      } else {
        const result = await askResumeQuestion({ variables: { resumeId: currentResumeId, question } });
        const answer = result.data?.askResumeQuestion;
        if (!answer) throw new Error("The API returned no answer.");
        addMessage(threadId, { role: "assistant", content: answer.answer, sources: answer.sources });
      }
    } catch (error) {
      setSubmitError(parseApolloError(error, "The resume request failed.").message);
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="scrollbar-hidden mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col overflow-y-auto pb-8 pt-6">
        {messages.length === 0 ? (
          <ChatEmptyState firstName={firstName} onStarterClick={handleStarterClick} />
        ) : (
          <>
            <ChatMessageList messages={messages} loading={submitting} />
            <div ref={bottomRef} />
          </>
        )}
      </div>
      <ChatComposer
        draft={draft}
        onDraftChange={setDraft}
        jdDraft={jdDraft}
        onJdDraftChange={setJdDraft}
        showJdPanel={showJdPanel}
        onShowJdPanelChange={setShowJdPanel}
        attachedResume={currentResume}
        uploadStatus={uploadStatus}
        fileError={fileError}
        submitError={submitError}
        submitting={submitting || uploading}
        onFileSelected={(file) => void handleFileSelected(file)}
        onRemoveResume={removeAttachedFile}
        onSubmit={(event) => void handleSubmit(event)}
      />
    </div>
  );
}
