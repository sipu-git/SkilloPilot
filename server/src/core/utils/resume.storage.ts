import { GetObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { env } from "../config/env.js";
import { s3Client } from "../storage/s3.client.js";

export interface SignedUploadPost {
  url: string;
  fields: Record<string, string>;
}

export class ResumeStorage {
  async createPdfUpload(key: string): Promise<SignedUploadPost> {
    return createPresignedPost(s3Client, {
      Bucket: env.S3_BUCKET_NAME,
      Key: key,
      Expires: env.S3_UPLOAD_URL_TTL_SECONDS,
      Fields: {
        "Content-Type": "application/pdf",
      },
      Conditions: [
        ["eq", "$Content-Type", "application/pdf"],
        ["content-length-range", 1, env.MAX_RESUME_SIZE_BYTES],
      ],
    });
  }

  async getPdfMetadata(key: string) {
    return s3Client.send(
      new HeadObjectCommand({
        Bucket: env.S3_BUCKET_NAME,
        Key: key,
      }),
    );
  }

  async getPdfBlob(key: string): Promise<Blob> {
    const result = await s3Client.send(
      new GetObjectCommand({
        Bucket: env.S3_BUCKET_NAME,
        Key: key,
      }),
    );

    if (!result.Body) {
      throw new Error("The uploaded PDF object has no body");
    }

    const bytes = await result.Body.transformToByteArray();
    const safeArrayBuffer = new Uint8Array(bytes).buffer as ArrayBuffer;
    return new Blob([safeArrayBuffer], { type: "application/pdf" });
  }
}
