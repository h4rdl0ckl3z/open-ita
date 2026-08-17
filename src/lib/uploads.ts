import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

/**
 * Upload storage backend, configured with the `UPLOAD_TYPE` env variable:
 *
 * - `local` (default) — files are written under
 *   `public/uploads/<kind>/` and streamed back by the matching `GET`
 *   route (runtime uploads can't be served from `public/` after
 *   `next start` enumerates assets at boot).
 * - `s3` — object storage via `@aws-sdk/client-s3` (`S3_BUCKET` required;
 *   `S3_REGION`, `S3_ENDPOINT` + `S3_FORCE_PATH_STYLE` for MinIO /
 *   S3-compatible stores; credentials come from the SDK's default provider
 *   chain, e.g. `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY`).
 *
 * Everything that persists user files goes through `getStorageAdapter()`,
 * so both backends share one interface and the routes never touch the
 * storage details.
 */
export type UploadType = "local" | "s3";

export function getUploadType(): UploadType {
  return process.env.UPLOAD_TYPE?.toLowerCase() === "s3" ? "s3" : "local";
}

/** Absolute local directory for a storage kind, e.g. `covers`. */
export function getUploadsDir(...parts: string[]): string {
  return path.join(process.cwd(), "public", "uploads", ...parts);
}

export interface StorageAdapter {
  /** Write bytes under a key; returns the key on success. */
  put(key: string, data: Buffer, contentType: string): Promise<string>;
  /** Read bytes by key; `null` when the object does not exist. */
  get(key: string): Promise<Buffer | null>;
  /** Remove by key (best-effort — never throws). */
  delete(key: string): Promise<void>;
}

/** Local-disk adapter — writes under `public/uploads/<kind>/`. */
class LocalStorageAdapter implements StorageAdapter {
  private dir: string;

  constructor(kind: string) {
    this.dir = getUploadsDir(kind);
    mkdirSync(this.dir, { recursive: true });
  }

  async put(key: string, data: Buffer): Promise<string> {
    writeFileSync(path.join(this.dir, key), data);
    return key;
  }

  async get(key: string): Promise<Buffer | null> {
    try {
      return readFileSync(path.join(this.dir, key));
    } catch {
      return null;
    }
  }

  async delete(key: string): Promise<void> {
    try {
      const { unlinkSync } = await import("node:fs");
      unlinkSync(path.join(this.dir, key));
    } catch {
      // Best-effort — already missing is fine.
    }
  }
}

/**
 * S3 adapter — `S3_BUCKET` is required; supports S3-compatible endpoints
 * including **Cloudflare R2** (`https://<account-id>.r2.cloudflarestorage.com`,
 * region `auto`, path-style — auto-detected from the endpoint host).
 * Credentials come from the SDK default chain (`AWS_ACCESS_KEY_ID` /
 * `AWS_SECRET_ACCESS_KEY`), which R2 issues as its access-key pair.
 */
class S3StorageAdapter implements StorageAdapter {
  private client: S3Client;
  private bucket: string;

  constructor() {
    const bucket = process.env.S3_BUCKET;
    if (!bucket) {
      throw new Error(
        "UPLOAD_TYPE=s3 requires S3_BUCKET (and optionally S3_REGION / S3_ENDPOINT / S3_FORCE_PATH_STYLE)",
      );
    }
    const endpoint = process.env.S3_ENDPOINT || undefined;
    // Cloudflare R2 needs region `auto` + path-style — detect it from the
    // endpoint host so `S3_REGION`/`S3_FORCE_PATH_STYLE` stay optional.
    const isR2 = endpoint?.includes("r2.cloudflarestorage.com") ?? false;
    this.bucket = bucket;
    this.client = new S3Client({
      region: isR2
        ? "auto"
        : process.env.S3_REGION || process.env.AWS_REGION || "auto",
      endpoint,
      forcePathStyle: isR2 || process.env.S3_FORCE_PATH_STYLE === "true",
    });
  }

  async put(key: string, data: Buffer, contentType: string): Promise<string> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: data,
        ContentType: contentType,
      }),
    );
    return key;
  }

  async get(key: string): Promise<Buffer | null> {
    try {
      const result = await this.client.send(
        new GetObjectCommand({ Bucket: this.bucket, Key: key }),
      );
      if (!result.Body) return null;
      return Buffer.from(await result.Body.transformToByteArray());
    } catch {
      return null;
    }
  }

  async delete(key: string): Promise<void> {
    try {
      await this.client.send(
        new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
      );
    } catch {
      // Best-effort.
    }
  }
}

/** Memoized adapters per storage kind (env is fixed at process start). */
const adapters = new Map<string, StorageAdapter>();

/** Storage adapter for a kind (e.g. `covers`), chosen by `UPLOAD_TYPE`. */
export function getStorageAdapter(kind: string): StorageAdapter {
  const existing = adapters.get(kind);
  if (existing) return existing;
  const adapter =
    getUploadType() === "s3"
      ? new S3StorageAdapter()
      : new LocalStorageAdapter(kind);
  adapters.set(kind, adapter);
  return adapter;
}
