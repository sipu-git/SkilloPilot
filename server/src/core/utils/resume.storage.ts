import { DeleteObjectCommand, DeleteObjectsCommand, GetObjectCommand, HeadObjectCommand, ListObjectVersionsCommand } from "@aws-sdk/client-s3";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { env } from "../config/env.js";
import { s3Client } from "../storage/s3.client.js";

export interface SignedUploadPost {
  url: string;
  fields: Record<string, string>;
}

export class ResumeStorage {
  async deletePdfObject(key: string): Promise<void> {
    let keyMarker: string | undefined;
    let versionIdMarker: string | undefined;

    do {
      const page = await s3Client.send(new ListObjectVersionsCommand({
        Bucket: env.S3_BUCKET_NAME,
        Prefix: key,
        KeyMarker: keyMarker,
        VersionIdMarker: versionIdMarker,
      }));
      const versions = [
        ...(page.Versions ?? []).filter((item) => item.Key === key),
        ...(page.DeleteMarkers ?? []).filter((item) => item.Key === key),
      ];

      if (versions.length > 0) {
        const result = await s3Client.send(new DeleteObjectsCommand({
          Bucket: env.S3_BUCKET_NAME,
          Delete: { Objects: versions.flatMap((item) => item.VersionId ? [{ Key: key, VersionId: item.VersionId }] : []), Quiet: false },
        }));
        if (result.Errors?.length) {
          throw new Error(`S3 did not delete ${result.Errors.length} resume object version(s).`);
        }
      }

      if (!page.IsTruncated) break;
      keyMarker = page.NextKeyMarker;
      versionIdMarker = page.NextVersionIdMarker;
    } while (keyMarker || versionIdMarker);

    // Keep this idempotent for unversioned buckets and partially completed retries.
    await s3Client.send(new DeleteObjectCommand({ Bucket: env.S3_BUCKET_NAME, Key: key }));
  }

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
