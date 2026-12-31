import z from "zod/v3";
import { GraphQLContext } from "../../../../core/graphql/schema.js";
import { requireUserId } from "../../../agents/agent.util.js";
import { badInput, conflict } from "../../../../core/middleware/error-middleware.js";
import { additionalUtils, mockInterviewUtils } from "../../utils/mock-interview.utils.js";
import { audioMimeExtensions } from "../../dimensions.types.js";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { s3Client } from "../../../../core/storage/s3.client.js";
import { GetObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { transcribeInterviewAudio } from "../../voice-transcription.service.js";
import { env } from "../../../../core/config/env.js";
import { GraphQLError } from "graphql/error";

const MAX_AUDIO_SIZE_BYTES = 25 * 1024 * 1024;
const MAX_AUDIO_DURATION_MS = 5 * 60 * 1000;

export const uploadResolver = {
    createMockInterviewAudioUpload: async (_parent: unknown, args: {
        input: {
            sessionId: string;
            turnId: string;
            contentType: string;
            fileSizeBytes: number;
            audioDurationMs: number;
        };
    }, context: GraphQLContext) => {
        const userId = requireUserId(context);

        const parsed = z.object({
            sessionId: z.string().uuid(),
            turnId: z.string().uuid(),
            contentType: z.string().min(1).max(100),
            fileSizeBytes: z.number().int().positive().max(MAX_AUDIO_SIZE_BYTES),
            audioDurationMs: z.number().int().min(500).max(MAX_AUDIO_DURATION_MS),
        })
            .safeParse(args.input);

        if (!parsed.success) {
            throw badInput("Audio must be under 25 MB and 5 minutes.");
        }

        const session = await additionalUtils.getOwnedActiveSession(context, userId, parsed.data.sessionId);

        if (session.mode !== "VOICE") {
            throw badInput("This session is configured for text answers.");
        }

        const currentTurn = mockInterviewUtils.getCurrentTurn(session, parsed.data.turnId);
        const mimeType = parsed.data.contentType
            .split(";")[0]!
            .trim()
            .toLowerCase();
        const extension = audioMimeExtensions[mimeType];

        if (!extension) {
            throw badInput("Use WebM, OGG, WAV, MP3, MP4, or FLAC audio.");
        }

        const key = mockInterviewUtils.makeAudioObjectKey({
            userId,
            sessionId: session.id,
            turnId: currentTurn.id,
            extension,
        });

        const upload = await createPresignedPost(s3Client, {
            Bucket: env.S3_BUCKET_NAME,
            Key: key,
            Expires: env.S3_UPLOAD_URL_TTL_SECONDS,
            Fields: {
                "Content-Type": mimeType,
            },
            Conditions: [
                ["content-length-range", 1, MAX_AUDIO_SIZE_BYTES],
                ["eq", "$Content-Type", mimeType],
            ],
        });

        await context.prisma.mockInterviewTurn.update({
            where: { id: currentTurn.id },
            data: {
                audioObjectKey: key,
                audioContentType: mimeType,
                audioSizeBytes: parsed.data.fileSizeBytes,
                audioDurationMs: parsed.data.audioDurationMs,
                voiceStatus: "UPLOAD_PENDING",
                transcriptionError: null,
            },
        });

        return {
            sessionId: session.id,
            turnId: currentTurn.id,
            uploadUrl: upload.url,
            fields: Object.entries(upload.fields).map(([name, value]) => ({
                name,
                value,
            })),
            voiceStatus: "UPLOAD_PENDING",
        };
    },

    completeMockInterviewAudioUpload: async (_parent: unknown, args: {
        input: {
            sessionId: string;
            turnId: string;
        };
    }, context: GraphQLContext,
    ) => {
        const userId = requireUserId(context);

        const parsed = z.object({
            sessionId: z.string().uuid(),
            turnId: z.string().uuid(),
        }).safeParse(args.input);

        if (!parsed.success) {
            throw badInput("The session or turn ID is invalid.");
        }

        const session = await additionalUtils.getOwnedActiveSession(
            context,
            userId,
            parsed.data.sessionId,
        );

        if (session.mode !== "VOICE") {
            throw badInput("This session is configured for text answers.");
        }

        const currentTurn = mockInterviewUtils.getCurrentTurn(session, parsed.data.turnId);

        if (!currentTurn.audioObjectKey || !currentTurn.audioContentType ||
            !currentTurn.audioDurationMs || currentTurn.voiceStatus !== "UPLOAD_PENDING"
        ) {
            throw badInput("Upload the audio recording before completing the upload.");
        }

        const object = await s3Client.send(
            new HeadObjectCommand({
                Bucket: env.S3_BUCKET_NAME,
                Key: currentTurn.audioObjectKey,
            }),
        );

        if (!object.ContentLength || object.ContentLength > MAX_AUDIO_SIZE_BYTES) {
            throw badInput("The uploaded audio file is empty or too large.");
        }

        if (
            object.ContentType &&
            object.ContentType.split(";")[0]!.trim().toLowerCase() !==
            currentTurn.audioContentType
        ) {
            throw badInput("The uploaded audio type does not match the requested type.");
        }

        const claimed = await context.prisma.mockInterviewTurn.updateMany({
            where: {
                id: currentTurn.id,
                sessionId: session.id,
                voiceStatus: "UPLOAD_PENDING",
            },
            data: { voiceStatus: "TRANSCRIBING" },
        });

        if (claimed.count !== 1) {
            throw conflict("This recording is already being processed.");
        }

        try {
            const audio = await s3Client.send(
                new GetObjectCommand({
                    Bucket: env.S3_BUCKET_NAME,
                    Key: currentTurn.audioObjectKey,
                }),
            );

            if (!audio.Body) {
                throw new Error("S3 returned an empty audio body.");
            }

            const bytes = await audio.Body.transformToByteArray();
            const transcription = await transcribeInterviewAudio({
                bytes,
                contentType: currentTurn.audioContentType,
                durationMs: currentTurn.audioDurationMs,
            });

            const updated = await context.prisma.mockInterviewTurn.update({
                where: { id: currentTurn.id },
                data: {
                    rawTranscript: transcription.text,
                    candidateAnswer: transcription.text,
                    wordsPerMinute: transcription.metrics.wordsPerMinute,
                    fillerWordCount: transcription.metrics.fillerWordCount,
                    pauseCount: transcription.metrics.pauseCount,
                    longPauseCount: transcription.metrics.longPauseCount,
                    voiceStatus: "TRANSCRIBED",
                    transcriptionError: null,
                },
            });

            return additionalUtils.publicTurn(updated);
        } catch (error) {
            await context.prisma.mockInterviewTurn.update({
                where: { id: currentTurn.id },
                data: {
                    voiceStatus: "FAILED",
                    transcriptionError: "Audio transcription failed.",
                },
            });

            console.error("mock_interview_transcription_failed", {
                sessionId: session.id,
                turnId: currentTurn.id,
                error,
            });

            throw new GraphQLError("Could not transcribe this recording. Please try recording again.", { extensions: { code: "INTERNAL_SERVER_ERROR" } },);
        }
    },
}