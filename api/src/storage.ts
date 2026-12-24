import { S3Client } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import {
  DeleteObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
} from '@aws-sdk/client-s3'

/**
 * Neon Object Storage is S3-compatible and injects AWS-standard env vars
 * (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_ENDPOINT_URL_S3, AWS_REGION),
 * so the AWS SDK picks up credentials, endpoint, and region from the
 * environment with no extra configuration.
 *
 * Neon requires path-style addressing, so `forcePathStyle: true` is mandatory.
 */
const accessKeyId = process.env.S3_ACCESS_KEY_ID ?? process.env.AWS_ACCESS_KEY_ID
const secretAccessKey =
  process.env.S3_SECRET_ACCESS_KEY ?? process.env.AWS_SECRET_ACCESS_KEY

const s3 = new S3Client({
  forcePathStyle: true,
  region: process.env.S3_REGION ?? process.env.AWS_REGION ?? 'auto',
  endpoint: process.env.S3_ENDPOINT_URL ?? process.env.AWS_ENDPOINT_URL_S3,
  credentials:
    accessKeyId && secretAccessKey
      ? { accessKeyId, secretAccessKey }
      : undefined,
})

/** Bucket name, declared in `neon.ts` under `buckets`. */
export const BUCKET = process.env.STORAGE_BUCKET ?? 'vijaykumardvk'

export async function putObject(
  key: string,
  body: Uint8Array,
  contentType: string,
): Promise<void> {
  await s3.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  )
}

export async function getObject(key: string) {
  const res = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: key }))
  return res.Body?.transformToByteArray()
}

export async function listObjects(prefix = '') {
  const res = await s3.send(
    new ListObjectsV2Command({ Bucket: BUCKET, Prefix: prefix }),
  )
  return res.Contents ?? []
}

export async function deleteObject(key: string): Promise<void> {
  await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }))
}

/**
 * Presigned GET so the browser can read a private object without the bucket
 * credentials ever leaving the Function.
 */
export async function presignedUrl(key: string, expiresIn = 3600): Promise<string> {
  return getSignedUrl(s3, new GetObjectCommand({ Bucket: BUCKET, Key: key }), {
    expiresIn,
  })
}
