import { GraphQLError } from "graphql/error";
import type { GraphQLContext } from "../../core/graphql/schema.js";
import { ResumeStorage } from "../../core/utils/resume.storage.js";

type PrismaClient = GraphQLContext["prisma"];

const storage = new ResumeStorage();

export async function deleteCareerResume(prisma: PrismaClient, userId: string, resumeId: string) {
  const resume = await prisma.resume.findFirst({
    where: { id: resumeId, userId },
    select: { id: true, objectKey: true },
  });

  if (!resume) {
    throw new GraphQLError("Resume was not found for this account.", {
      extensions: { code: "NOT_FOUND" },
    });
  }

  // DeleteObject is idempotent. Delete the external object before removing the
  // database row so a failed S3 request never silently leaves a live resume row.
  try {
    await storage.deletePdfObject(resume.objectKey);
  } catch (error) {
    console.error("resume_s3_delete_failed", { resumeId: resume.id, error });
    throw new GraphQLError("The resume file could not be deleted from storage. Please try again.", {
      extensions: { code: "RESUME_STORAGE_DELETE_FAILED" },
      originalError: error instanceof Error ? error : undefined,
    });
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.resume.deleteMany({ where: { id: resume.id, userId } });
      // Resume relations use SET NULL for active profile and conversation links;
      // resume chunks are removed by their database cascade.
    });
  } catch (error) {
    console.error("resume_record_delete_failed_after_s3_delete", { resumeId: resume.id, error });
    throw new GraphQLError("The PDF was removed from storage, but its profile record could not be removed. Please contact support.", {
      extensions: { code: "RESUME_RECORD_DELETE_FAILED" },
      originalError: error instanceof Error ? error : undefined,
    });
  }

  return true;
}
