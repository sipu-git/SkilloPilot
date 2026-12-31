"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation } from "@apollo/client/react";
import { AlertCircle, Check, LoaderCircle, Mic, MicOff, Send, Volume2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { parseApolloError } from "@/lib/graphql-errors";
import {
  COMPLETE_MOCK_INTERVIEW_AUDIO_UPLOAD,
  CREATE_MOCK_INTERVIEW_AUDIO_UPLOAD,
  SUBMIT_MOCK_INTERVIEW_VOICE_ANSWER,
} from "../mock-interview.graphql";
import type {
  CompleteMockInterviewAudioUploadData,
  CompleteMockInterviewAudioUploadVariables,
  CreateMockInterviewAudioUploadData,
  CreateMockInterviewAudioUploadVariables,
  MockInterviewAnswerResult,
  MockInterviewTurn,
  SubmitMockInterviewVoiceAnswerData,
  SubmitMockInterviewVoiceAnswerVariables,
} from "../mock-interview.types";

const acceptedAudioTypes = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/ogg"];

function formatDuration(milliseconds: number) {
  const totalSeconds = Math.floor(milliseconds / 1000);
  return `${String(Math.floor(totalSeconds / 60)).padStart(2, "0")}:${String(totalSeconds % 60).padStart(2, "0")}`;
}

export function VoiceAnswerCard({
  sessionId,
  turn,
  total,
  submitting,
  onAnswerSubmitted,
}: {
  sessionId: string;
  turn: MockInterviewTurn;
  total: number;
  submitting: boolean;
  onAnswerSubmitted: (result: MockInterviewAnswerResult) => void;
}) {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const recordingStartedAtRef = useRef<number | null>(null);
  const [recording, setRecording] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedDurationMs, setRecordedDurationMs] = useState(0);
  const [transcript, setTranscript] = useState(turn.rawTranscript ?? "");
  const [transcribedTurn, setTranscribedTurn] = useState<MockInterviewTurn | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [recordingBusy, setRecordingBusy] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [voiceSubmitting, setVoiceSubmitting] = useState(false);

  const [createUpload] = useMutation<CreateMockInterviewAudioUploadData, CreateMockInterviewAudioUploadVariables>(CREATE_MOCK_INTERVIEW_AUDIO_UPLOAD);
  const [completeUpload] = useMutation<CompleteMockInterviewAudioUploadData, CompleteMockInterviewAudioUploadVariables>(COMPLETE_MOCK_INTERVIEW_AUDIO_UPLOAD);
  const [submitVoiceAnswer] = useMutation<SubmitMockInterviewVoiceAnswerData, SubmitMockInterviewVoiceAnswerVariables>(SUBMIT_MOCK_INTERVIEW_VOICE_ANSWER);

  useEffect(() => {
    setTranscript(turn.rawTranscript ?? "");
    setTranscribedTurn(turn.rawTranscript ? turn : null);
    setRecordedBlob(null);
    setRecordedDurationMs(0);
    setElapsedMs(0);
    setLocalError(null);
  }, [turn.id, turn.rawTranscript]);

  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => {
      if (recordingStartedAtRef.current !== null) {
        const elapsed = Date.now() - recordingStartedAtRef.current;
        setElapsedMs(elapsed);
        if (elapsed >= 5 * 60 * 1000 && recorderRef.current?.state === "recording") {
          recorderRef.current.stop();
          setRecording(false);
          setLocalError("The five minute recording limit was reached. Review the recording and transcribe it when ready.");
        }
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, [recording]);

  useEffect(() => {
    return () => {
      if (recorderRef.current?.state !== "inactive") recorderRef.current?.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  async function startRecording() {
    setLocalError(null);
    setRecordedBlob(null);
    setTranscript("");

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setLocalError("This browser does not support microphone recording. Try the text interview mode or use a current browser.");
      return;
    }

    const mimeType = acceptedAudioTypes.find((type) => MediaRecorder.isTypeSupported(type));
    if (!mimeType) {
      setLocalError("This browser cannot record a supported audio format. Try the text interview mode.");
      return;
    }

    setRecordingBusy(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream, { mimeType });
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onerror = () => setLocalError("Recording ran into a problem. Please try again.");
      recorder.onstop = () => {
        const duration = recordingStartedAtRef.current === null
          ? elapsedMs
          : Date.now() - recordingStartedAtRef.current;
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || mimeType });
        setRecordedBlob(blob);
        setRecordedDurationMs(duration);
        setElapsedMs(duration);
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        recordingStartedAtRef.current = null;
      };
      recordingStartedAtRef.current = Date.now();
      setElapsedMs(0);
      recorder.start();
      setRecording(true);
    } catch (error) {
      setLocalError(error instanceof DOMException && error.name === "NotAllowedError"
        ? "Microphone permission was blocked. Allow microphone access in your browser settings and try again."
        : "Could not start the microphone. Check that it is connected and try again.");
    } finally {
      setRecordingBusy(false);
    }
  }

  function stopRecording() {
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
      setRecording(false);
    }
  }

  async function transcribeRecording() {
    if (!recordedBlob) return;
    setLocalError(null);
    setTranscribing(true);

    try {
      const mimeType = recordedBlob.type.split(";")[0] || "audio/webm";
      const ticketResponse = await createUpload({
        variables: {
          input: {
            sessionId,
            turnId: turn.id,
            contentType: mimeType,
            fileSizeBytes: recordedBlob.size,
            audioDurationMs: recordedDurationMs,
          },
        },
      });
      const ticket = ticketResponse.data?.createMockInterviewAudioUpload;
      if (!ticket) throw new Error("The API did not return an audio upload ticket.");

      const body = new FormData();
      ticket.fields.forEach((field) => body.append(field.name, field.value));
      body.append("file", recordedBlob, `answer.${mimeType.split("/")[1] || "webm"}`);

      const uploadResponse = await fetch(ticket.uploadUrl, { method: "POST", body });
      if (!uploadResponse.ok) {
        throw new Error(`Audio upload failed (${uploadResponse.status}). Check the S3 bucket CORS settings.`);
      }

      const completeResponse = await completeUpload({
        variables: { input: { sessionId, turnId: turn.id } },
      });
      const completedTurn = completeResponse.data?.completeMockInterviewAudioUpload;
      if (!completedTurn?.rawTranscript) throw new Error("No speech was found in this recording. Record your answer again.");
      setTranscribedTurn(completedTurn);
      setTranscript(completedTurn.rawTranscript);
      setRecordedBlob(null);
    } catch (error) {
      setLocalError(parseApolloError(error, "Could not upload or transcribe the recording.").message);
    } finally {
      setTranscribing(false);
    }
  }

  async function submitTranscript() {
    if (transcript.trim().length < 5) return;
    setLocalError(null);
    setVoiceSubmitting(true);
    try {
      const response = await submitVoiceAnswer({
        variables: {
          input: { sessionId, turnId: turn.id, editedTranscript: transcript.trim() },
        },
      });
      const result = response.data?.submitMockInterviewVoiceAnswer;
      if (!result) throw new Error("The API did not return voice interview feedback.");
      onAnswerSubmitted(result);
    } catch (error) {
      setLocalError(parseApolloError(error, "Could not evaluate your answer.").message);
    } finally {
      setVoiceSubmitting(false);
    }
  }

  const busy = submitting || recordingBusy || transcribing || voiceSubmitting;
  const canRecord = !busy && !recording;
  const currentElapsed = recording ? elapsedMs : recordedDurationMs;

  return (
    <Card className="overflow-hidden shadow-[0_18px_55px_rgba(18,32,56,0.08)]">
      <CardHeader className="gap-4 border-b border-border/70 bg-gradient-to-br from-accent/45 via-card/80 to-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-primary">Voice answer · Question {turn.position} of {total}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge variant="outline">{turn.topic}</Badge>
              <Badge variant={turn.difficulty === "HARD" ? "missing" : turn.difficulty === "MEDIUM" ? "partial" : "supported"}>{turn.difficulty.toLowerCase()}</Badge>
            </div>
          </div>
          <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${recording ? "bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300" : "bg-surface-muted text-muted-foreground"}`} aria-live="polite">
            <span className={`size-2 rounded-full ${recording ? "animate-pulse bg-rose-500" : "bg-muted-foreground/50"}`} />
            {recording ? `Recording · ${formatDuration(elapsedMs)}` : formatDuration(currentElapsed)}
          </span>
        </div>
        <div>
          <CardTitle className="max-w-3xl text-xl leading-8 sm:text-2xl sm:leading-9">{turn.question}</CardTitle>
          <CardDescription className="mt-2">Record your response, review the transcript, then submit it for interview and communication feedback.</CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-5 p-5 sm:p-6">
        <section className="rounded-2xl border border-border/70 bg-surface/65 p-4 sm:p-5" aria-label="Voice recording controls">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className={`grid size-12 place-items-center rounded-2xl ${recording ? "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300" : "bg-accent text-primary"}`}>
                {recording ? <Volume2 className="size-5" aria-hidden="true" /> : <Mic className="size-5" aria-hidden="true" />}
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{recording ? "Your answer is recording" : recordedBlob ? "Recording ready to transcribe" : transcript ? "Transcript ready for review" : "Speak your answer"}</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">Up to 5 minutes. Your audio is uploaded securely for transcription.</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {recording ? (
                <Button type="button" variant="destructive" onClick={stopRecording} className="min-h-10"><MicOff aria-hidden="true" /> Stop recording</Button>
              ) : (
                <Button type="button" variant="outline" onClick={() => void startRecording()} disabled={!canRecord} className="min-h-10">
                  {recordingBusy ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Mic aria-hidden="true" />}
                  {recordingBusy ? "Starting microphone…" : recordedBlob || transcript ? "Record again" : "Start recording"}
                </Button>
              )}
              {recordedBlob ? (
                <Button type="button" onClick={() => void transcribeRecording()} disabled={busy} className="min-h-10">
                  {transcribing ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
                  {transcribing ? "Transcribing…" : "Upload and transcribe"}
                </Button>
              ) : null}
            </div>
          </div>
          {recording ? <div className="mt-4 flex h-8 items-center justify-center gap-1" aria-hidden="true">{Array.from({ length: 28 }, (_, index) => <span key={index} className="w-1 rounded-full bg-primary/65 animate-pulse" style={{ height: `${10 + ((index * 17) % 19)}px`, animationDelay: `${index * 35}ms` }} />)}</div> : null}
        </section>

        {transcript || turn.voiceStatus === "TRANSCRIBED" ? (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor={`voice-transcript-${turn.id}`} className="text-sm font-medium text-foreground">Review the transcript</label>
              <Badge variant="supported"><Check className="size-3.5" aria-hidden="true" /> You can edit recognition mistakes</Badge>
            </div>
            <Textarea
              id={`voice-transcript-${turn.id}`}
              value={transcript}
              onChange={(event) => setTranscript(event.target.value)}
              maxLength={8_000}
              disabled={busy}
              aria-describedby={`voice-transcript-help-${turn.id}`}
              className="min-h-36 resize-y leading-6"
            />
            <div id={`voice-transcript-help-${turn.id}`} className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
              <span>The transcript is editable before evaluation.</span>
              <span>{transcript.length.toLocaleString()} / 8,000</span>
            </div>
            {(transcribedTurn?.wordsPerMinute ?? turn.wordsPerMinute) !== null ? (
              <div className="flex flex-wrap gap-2 pt-1" aria-label="Speech measurements">
                <Badge variant="outline">{transcribedTurn?.wordsPerMinute ?? turn.wordsPerMinute} words/min</Badge>
                <Badge variant="outline">{transcribedTurn?.fillerWordCount ?? turn.fillerWordCount ?? 0} filler words</Badge>
                <Badge variant="outline">{transcribedTurn?.pauseCount ?? turn.pauseCount ?? 0} pauses</Badge>
              </div>
            ) : null}
            <div className="flex justify-end border-t border-border/70 pt-4">
              <Button type="button" onClick={() => void submitTranscript()} disabled={transcript.trim().length < 5 || busy} className="min-h-11 sm:min-w-52">
                {voiceSubmitting || submitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />}
                {voiceSubmitting || submitting ? "Reviewing answer…" : "Submit voice answer"}
              </Button>
            </div>
          </div>
        ) : null}

        {localError ? <p role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm leading-5 text-destructive"><AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{localError}</p> : null}
        {turn.voiceStatus === "FAILED" && !localError ? <p role="status" className="text-sm text-muted-foreground">The previous transcription failed. Select Record again to retry.</p> : null}
      </CardContent>
    </Card>
  );
}
