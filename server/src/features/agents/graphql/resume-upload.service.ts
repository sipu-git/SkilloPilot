import { randomUUID } from "node:crypto";
import { GraphQLError } from "graphql/error";
import { prisma } from "../../../core/db/prisma.js";
import { env } from "../../../core/config/env.js";
import { ResumeStorage } from "../../../core/utils/resume.storage.js";
import { loadAndChunkResume } from "../../rag-integration/load-chunking/pdf-ingestion.service.js";
import { embedTexts } from "../../rag-integration/embeddings/genai-embedding.service.js";
import { persistResumeChunks } from "../../rag-integration/embeddings/persist-resume-chunks.service.js";

const storage = new ResumeStorage();

export interface CreateResumeUploadInput {
  originalName: string;
  fileSizeBytes: number;
}

function cleanFileName(name: string): string {
  const leafName = name.trim().replace(/\\/g, "/").split("/").at(-1) ?? "resume.pdf";
  return leafName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 180) || "resume.pdf";
}

export async function createResumeUpload(userId: string, input: CreateResumeUploadInput) {
  const originalName = cleanFileName(input.originalName);
  if (!originalName.toLowerCase().endsWith(".pdf")) {
    throw new GraphQLError("Choose a PDF resume.", { extensions: { code: "BAD_USER_INPUT" } });
  }
  if (!Number.isInteger(input.fileSizeBytes) || input.fileSizeBytes < 1 || input.fileSizeBytes > env.MAX_RESUME_SIZE_BYTES) {
    throw new GraphQLError(`Resume file must be between 1 byte and ${env.MAX_RESUME_SIZE_BYTES} bytes.`, {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }

  const resumeId = randomUUID();
  const objectKey = `users/${userId}/resumes/${resumeId}/${originalName}`;
  await prisma.resume.create({
    data: {
      id: resumeId,
      userId,
      objectKey,
      originalName,
      contentType: "application/pdf",
      fileSizeBytes: input.fileSizeBytes,
      status: "UPLOAD_PENDING",
    },
  });

  try {
    const upload = await storage.createPdfUpload(objectKey);
    return {
      resumeId,
      uploadUrl: upload.url,
      fields: Object.entries(upload.fields).map(([name, value]) => ({ name, value })),
    };
  } catch (error) {
    await prisma.resume.delete({ where: { id: resumeId } });
    throw error;
  }
}

export async function completeResumeUpload(userId: string, resumeId: string) {
  const resume = await prisma.resume.findFirst({ where: { id: resumeId, userId } });
  if (!resume) {
    throw new GraphQLError("Uploaded resume was not found for this account.", {
      extensions: { code: "NOT_FOUND" },
    });
  }
  if (resume.status !== "UPLOAD_PENDING") {
    throw new GraphQLError("This resume upload is not waiting for completion.", {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }

  await prisma.resume.update({ where: { id: resumeId }, data: { status: "PROCESSING" } });
  try {
    const metadata = await storage.getPdfMetadata(resume.objectKey);
    const actualSize = metadata.ContentLength ?? 0;
    if (metadata.ContentType !== "application/pdf" || actualSize !== resume.fileSizeBytes) {
      throw new Error("Uploaded PDF metadata does not match the upload request.");
    }
    const ingestion = await loadAndChunkResume(await storage.getPdfBlob(resume.objectKey));
    const vectors = await embedTexts(ingestion.chunks.map((chunk) => chunk.content));
    await persistResumeChunks({ resumeId, userId, ingestion, vectors });
    return {
      id: resume.id,
      originalName: resume.originalName,
      fileSizeBytes: resume.fileSizeBytes,
      status: "READY",
    };
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Resume processing failed.";
    await prisma.resume.update({
      where: { id: resumeId },
      data: { status: "FAILED", processingError: detail.slice(0, 200) },
    });
    throw new GraphQLError("The PDF uploaded, but resume processing failed. Choose a text-based PDF and try again.", {
      extensions: { code: "RESUME_PROCESSING_FAILED" },
      originalError: error instanceof Error ? error : undefined,
    });
  }
}
