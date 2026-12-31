import Groq from "groq-sdk";
import { env } from "../../core/config/env.js";

const groq = new Groq({ apiKey: env.GROQ_API_KEY });

export type SpeechMetrics = {
    wordsPerMinute: number;
    fillerWordCount: number;
    pauseCount: number;
    longPauseCount: number;
};

type WordTimestamp = {
    word: string;
    start: number;
    end: number;
};

type VerboseTranscript = {
    text: string;
    words?: WordTimestamp[];
};

const fillerPattern = /\b(?:um+|uh+|erm+|hmm+)\b/gi;

function getSpeechMetrics(text: string, durationMs: number, words: WordTimestamp[]): SpeechMetrics {
    const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(durationMs / 60_000, 1 / 60);
    let pauseCount = 0;
    let longPauseCount = 0;

    for (let index = 1; index < words.length; index += 1) {
        const gapSeconds = words[index]!.start - words[index - 1]!.end;

        if (gapSeconds >= 0.8) pauseCount += 1;
        if (gapSeconds >= 1.8) longPauseCount += 1;
    }

    return {
        wordsPerMinute: Math.round(wordCount / minutes),
        fillerWordCount: [...text.matchAll(fillerPattern)].length,
        pauseCount,
        longPauseCount,
    };
}

export async function transcribeInterviewAudio(input: {
    bytes: Uint8Array; contentType: string; durationMs: number;
}) {
    const extensionByMime: Record<string, string> = {
        "audio/webm": "webm",
        "audio/ogg": "ogg",
        "audio/wav": "wav",
        "audio/mpeg": "mp3",
        "audio/mp4": "m4a",
        "audio/flac": "flac",
    };

    const mimeType = input.contentType.split(";")[0]!.trim().toLowerCase();
    const extension = extensionByMime[mimeType];

    if (!extension) {
        throw new Error("Unsupported audio format.");
    }

    const buffer = new Uint8Array(input.bytes).buffer as ArrayBuffer;
    const file = new File([buffer], `answer.${extension}`, { type: mimeType });

    const response = await groq.audio.transcriptions.create({
        model: "whisper-large-v3-turbo",
        file,
        response_format: "verbose_json",
        timestamp_granularities: ["word", "segment"],
    });

    const result = response as unknown as VerboseTranscript;
    const text = result.text.trim();

    if (!text) {
        throw new Error("No speech was detected in this recording.");
    }

    const words = result.words ?? [];

    return {
        text,
        metrics: getSpeechMetrics(text, input.durationMs, words),
    };
}