"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { FileText, Info, LoaderCircle, Plus, Trash2, X } from "lucide-react";
import { useMutation, useQuery } from "@apollo/client/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CAREER_PROFILE_PAGE_QUERY, CAREER_RESUMES_QUERY, DELETE_CAREER_RESUME_MUTATION, type CareerResumesData } from "@/features/profile/profile.graphql";
import { COMPLETE_RESUME_UPLOAD_MUTATION, CREATE_RESUME_UPLOAD_MUTATION } from "@/features/agents/agents.graphql";
import type { CompleteResumeUploadData, CompleteResumeUploadVariables, CreateResumeUploadData, CreateResumeUploadVariables } from "@/features/agents/agents.types";
import { parseApolloError } from "@/lib/graphql-errors";
import { ProfileSectionFrame } from "@/components/profile/profile-section-frame";

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ResumeSection({ activeResumeId, editing, onSelect }: { activeResumeId: string; editing: boolean; onSelect: (id: string) => void }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { data, loading, error, refetch } = useQuery<CareerResumesData>(CAREER_RESUMES_QUERY, { notifyOnNetworkStatusChange: true });
  const [uploadPhase, setUploadPhase] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [createResumeUpload] = useMutation<CreateResumeUploadData, CreateResumeUploadVariables>(CREATE_RESUME_UPLOAD_MUTATION);
  const [completeResumeUpload] = useMutation<CompleteResumeUploadData, CompleteResumeUploadVariables>(COMPLETE_RESUME_UPLOAD_MUTATION, {
    refetchQueries: [{ query: CAREER_RESUMES_QUERY }, { query: CAREER_PROFILE_PAGE_QUERY }],
    awaitRefetchQueries: true,
  });
  const [deleteResume, { loading: deleting }] = useMutation<{ deleteCareerResume: boolean }, { resumeId: string }>(DELETE_CAREER_RESUME_MUTATION, {
    refetchQueries: [{ query: CAREER_RESUMES_QUERY }, { query: CAREER_PROFILE_PAGE_QUERY }],
    awaitRefetchQueries: true,
  });
  const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string } | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const resumes = data?.careerResumes ?? [];
  const uploading = uploadPhase !== null;

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    setUploadError(null);
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setUploadError("Choose a PDF file for your resume.");
      return;
    }
    if (file.size < 1 || file.size > 10 * 1024 * 1024) {
      setUploadError("Choose a PDF file smaller than 10 MB.");
      return;
    }

    let uploadingToS3 = false;
    try {
      setUploadPhase("Preparing secure upload...");
      const ticketResult = await createResumeUpload({ variables: { input: { originalName: file.name, fileSizeBytes: file.size } } });
      const ticket = ticketResult.data?.createResumeUpload;
      if (!ticket) throw new Error("The API did not return an upload ticket.");

      setUploadPhase("Uploading PDF...");
      const body = new FormData();
      for (const field of ticket.fields) body.append(field.name, field.value);
      body.append("file", file);
      uploadingToS3 = true;
      const response = await fetch(ticket.uploadUrl, { method: "POST", body });
      uploadingToS3 = false;
      if (!response.ok) throw new Error(`S3 upload failed (${response.status}).`);

      setUploadPhase("Reading and indexing resume...");
      const complete = await completeResumeUpload({ variables: { resumeId: ticket.resumeId } });
      if (complete.data?.completeResumeUpload.status !== "READY") throw new Error("Resume processing did not finish successfully.");
      setUploadPhase(null);
    } catch (error) {
      setUploadPhase(null);
      setUploadError(uploadingToS3
        ? "Could not reach S3. Check the bucket CORS configuration and try again."
        : parseApolloError(error, "Resume upload failed.").message);
      void refetch();
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleteError(null);
    try {
      const result = await deleteResume({ variables: { resumeId: pendingDelete.id } });
      if (!result.data?.deleteCareerResume) throw new Error("The resume was not deleted. Please try again.");
      if (editing && activeResumeId === pendingDelete.id) onSelect("");
      setPendingDelete(null);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "The resume could not be deleted.");
    }
  }

  return (
    <ProfileSectionFrame id="resumes" title="Resume library" description="Your uploaded resumes and the resume connected to your career profile." icon={FileText}>
      <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" className="hidden" onChange={(event) => void handleFileChange(event)} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-muted-foreground">PDF files up to 10 MB</p><Button type="button" size="sm" variant="outline" disabled={uploading} onClick={() => fileInputRef.current?.click()}>{uploading ? <LoaderCircle className="size-4 animate-spin" /> : <Plus className="size-4" />}{uploadPhase ?? "Add resume"}</Button></div>
      {uploadError ? <p role="alert" className="mb-3 rounded-xl border border-destructive/30 p-3 text-sm text-destructive">{uploadError}</p> : null}
      {loading && !data ? <div className="space-y-3"><Skeleton className="h-20 rounded-xl bg-transparent" /><Skeleton className="h-20 rounded-xl bg-transparent" /></div> : null}
      {error ? <div role="alert" className="rounded-xl border border-destructive/30 p-4 text-sm text-destructive">Could not load your resumes. <button type="button" className="underline underline-offset-2" onClick={() => void refetch()}>Retry</button></div> : null}
      {!loading && !error && resumes.length === 0 ? <div className="flex items-start gap-3 rounded-xl border border-border/60 p-4"><Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><p className="text-sm leading-6 text-muted-foreground">You have not uploaded a resume yet. Your uploaded files will appear here after you add them in the assistant.</p></div> : null}
      {deleteError ? <p role="alert" className="mb-3 rounded-xl border border-destructive/30 p-3 text-sm text-destructive">{deleteError}</p> : null}
      {resumes.length ? <div className="max-h-[min(52vh,400px)] space-y-3 overflow-y-auto pr-1 scrollbar-hidden">{resumes.map((resume) => {
        const selected = activeResumeId === resume.id;
        const ready = resume.status === "READY";
        return <article key={resume.id} className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${selected ? "border-primary/50" : "border-border/65"}`}>
          <div className="flex min-w-0 items-start gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-lg border border-border/70 text-primary"><FileText className="size-4" /></span><div className="min-w-0"><h3 className="truncate text-sm font-medium text-foreground" title={resume.originalName}>{resume.originalName}</h3><div className="mt-1.5 flex flex-wrap items-center gap-2"><Badge variant={ready ? "supported" : "unavailable"}>{resume.status.toLowerCase().replaceAll("_", " ")}</Badge><span className="text-xs text-muted-foreground">{formatFileSize(resume.fileSizeBytes)}</span>{selected ? <Badge variant="outline">Active resume</Badge> : null}</div></div></div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button type="button" size="sm" variant={selected ? "outline" : "secondary"} disabled={!editing || !ready || selected || deleting} onClick={() => onSelect(resume.id)}>{selected ? "Selected" : "Use for profile"}</Button>
            <Button type="button" size="icon" variant="ghost" aria-label={`Delete ${resume.originalName}`} title="Permanently delete resume" disabled={deleting} onClick={() => { setDeleteError(null); setPendingDelete({ id: resume.id, name: resume.originalName }); }}><Trash2 className="size-4 text-destructive" /></Button>
          </div>
        </article>;
      })}</div> : null}
      {!editing && resumes.length ? <p className="mt-4 text-xs text-muted-foreground">Select Edit profile to change which ready resume is active.</p> : null}
      {pendingDelete ? <div className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !deleting) setPendingDelete(null); }}>
        <section role="alertdialog" aria-modal="true" aria-labelledby="delete-resume-title" aria-describedby="delete-resume-description" className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-2xl">
          <div className="flex items-start justify-between gap-4"><div><h3 id="delete-resume-title" className="font-display text-lg font-semibold text-foreground">Delete this resume?</h3><p id="delete-resume-description" className="mt-2 text-sm leading-6 text-muted-foreground">“{pendingDelete.name}” and its stored PDF will be permanently deleted. Resume chunks will also be removed. Conversations that used it will remain, but will no longer link to the resume.</p></div><Button type="button" size="icon" variant="ghost" aria-label="Close confirmation" disabled={deleting} onClick={() => setPendingDelete(null)}><X className="size-4" /></Button></div>
          <div className="mt-5 flex justify-end gap-2"><Button type="button" variant="outline" disabled={deleting} onClick={() => setPendingDelete(null)}>Keep resume</Button><Button type="button" variant="destructive" disabled={deleting} onClick={() => void confirmDelete()}>{deleting ? <LoaderCircle className="size-4 animate-spin" /> : <Trash2 className="size-4" />}{deleting ? "Deleting..." : "Permanently delete"}</Button></div>
        </section>
      </div> : null}
    </ProfileSectionFrame>
  );
}
