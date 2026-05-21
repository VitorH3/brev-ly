import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import { env } from "../env.js";

let client: S3Client | null = null;

function getClient() {
  if (!client) {
    client = new S3Client({
      region: "auto",
      endpoint: `https://${env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: env.CLOUDFLARE_ACCESS_KEY_ID!,
        secretAccessKey: env.CLOUDFLARE_SECRET_ACCESS_KEY!,
      },
    });
  }

  return client;
}

export async function uploadCsvToCdn(content: string) {
  const fileName = `exports/links-${randomUUID()}.csv`;

  await getClient().send(
    new PutObjectCommand({
      Bucket: env.CLOUDFLARE_BUCKET!,
      Key: fileName,
      Body: content,
      ContentType: "text/csv; charset=utf-8",
    }),
  );

  const publicBase = env.CLOUDFLARE_PUBLIC_URL!.replace(/\/$/, "");
  return `${publicBase}/${fileName}`;
}
