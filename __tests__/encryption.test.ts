import { randomBytes } from "crypto";

// Set a test encryption key before importing the service
const testKey = randomBytes(32).toString("hex");
process.env.FILE_ENCRYPTION_KEY = testKey;

import {
  encryptFile,
  decryptFile,
  computeChecksum,
} from "../src/services/encryption.service";

describe("Encryption Service", () => {
  it("should encrypt and decrypt data correctly", () => {
    const original = Buffer.from("Hello, TSUFiles! This is a test file.");
    const { encrypted, iv, authTag } = encryptFile(original);

    expect(encrypted).not.toEqual(original);
    expect(iv).toHaveLength(32); // 16 bytes hex
    expect(authTag).toHaveLength(32); // 16 bytes hex

    const decrypted = decryptFile(encrypted, iv, authTag);
    expect(decrypted).toEqual(original);
  });

  it("should produce different ciphertexts for the same plaintext (random IV)", () => {
    const original = Buffer.from("Same data");
    const result1 = encryptFile(original);
    const result2 = encryptFile(original);

    expect(result1.iv).not.toEqual(result2.iv);
    expect(result1.encrypted).not.toEqual(result2.encrypted);
  });

  it("should fail decryption with wrong IV", () => {
    const original = Buffer.from("Test data");
    const { encrypted, authTag } = encryptFile(original);
    const wrongIv = randomBytes(16).toString("hex");

    expect(() => decryptFile(encrypted, wrongIv, authTag)).toThrow();
  });

  it("should fail decryption with wrong authTag", () => {
    const original = Buffer.from("Test data");
    const { encrypted, iv } = encryptFile(original);
    const wrongTag = randomBytes(16).toString("hex");

    expect(() => decryptFile(encrypted, iv, wrongTag)).toThrow();
  });

  it("should fail decryption with tampered ciphertext", () => {
    const original = Buffer.from("Test data");
    const { encrypted, iv, authTag } = encryptFile(original);

    // Tamper with the ciphertext
    encrypted[0] = encrypted[0] ^ 0xff;

    expect(() => decryptFile(encrypted, iv, authTag)).toThrow();
  });

  it("should handle empty buffers", () => {
    const original = Buffer.alloc(0);
    const { encrypted, iv, authTag } = encryptFile(original);
    const decrypted = decryptFile(encrypted, iv, authTag);
    expect(decrypted).toEqual(original);
  });

  it("should handle large buffers", () => {
    const original = randomBytes(10 * 1024 * 1024); // 10MB
    const { encrypted, iv, authTag } = encryptFile(original);
    const decrypted = decryptFile(encrypted, iv, authTag);
    expect(decrypted).toEqual(original);
  });

  it("should compute consistent checksums", () => {
    const data = Buffer.from("checksum test data");
    const checksum1 = computeChecksum(data);
    const checksum2 = computeChecksum(data);

    expect(checksum1).toBe(checksum2);
    expect(checksum1).toHaveLength(64); // SHA-256 hex
  });

  it("should compute different checksums for different data", () => {
    const data1 = Buffer.from("data 1");
    const data2 = Buffer.from("data 2");

    expect(computeChecksum(data1)).not.toBe(computeChecksum(data2));
  });
});
