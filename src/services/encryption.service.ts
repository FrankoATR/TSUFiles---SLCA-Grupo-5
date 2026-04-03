import { createCipheriv, createDecipheriv, randomBytes, createHash } from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;

function getKey(): Buffer {
  const key = process.env.FILE_ENCRYPTION_KEY;
  if (!key || key.length !== 64) {
    throw new Error("FILE_ENCRYPTION_KEY must be 64 hex characters (32 bytes)");
  }
  return Buffer.from(key, "hex");
}

export interface EncryptionResult {
  encrypted: Buffer;
  iv: string;
  authTag: string;
}

export function encryptFile(data: Buffer): EncryptionResult {
  const key = getKey();
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([cipher.update(data), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return {
    encrypted,
    iv: iv.toString("hex"),
    authTag: authTag.toString("hex"),
  };
}

export function decryptFile(encrypted: Buffer, iv: string, authTag: string): Buffer {
  const key = getKey();
  const decipher = createDecipheriv(ALGORITHM, key, Buffer.from(iv, "hex"));
  decipher.setAuthTag(Buffer.from(authTag, "hex"));

  return Buffer.concat([decipher.update(encrypted), decipher.final()]);
}

export function computeChecksum(data: Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}
