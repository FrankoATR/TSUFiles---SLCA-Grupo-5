import { randomBytes } from "crypto";

process.env.FILE_ENCRYPTION_KEY = randomBytes(32).toString("hex");

import { computeChecksum, encryptFile } from "../src/services/encryption.service";
import { buildStorageKey } from "../src/services/storage.service";

describe("File Service - Unit Logic", () => {
  describe("buildStorageKey", () => {
    it("should build key with folder", () => {
      const key = buildStorageKey("user123", "folder456", "file789");
      expect(key).toBe("user123/folder456/file789");
    });

    it("should build key without folder (root)", () => {
      const key = buildStorageKey("user123", null, "file789");
      expect(key).toBe("user123/root/file789");
    });
  });

  describe("File checksum computation", () => {
    it("should generate consistent checksums", () => {
      const data = Buffer.from("file content for testing");
      const hash1 = computeChecksum(data);
      const hash2 = computeChecksum(data);
      expect(hash1).toBe(hash2);
    });

    it("should detect different content", () => {
      const data1 = Buffer.from("content a");
      const data2 = Buffer.from("content b");
      expect(computeChecksum(data1)).not.toBe(computeChecksum(data2));
    });
  });

  describe("Encryption metadata", () => {
    it("should return iv and authTag with correct length", () => {
      const data = Buffer.from("test file data");
      const result = encryptFile(data);

      expect(result.iv).toMatch(/^[0-9a-f]{32}$/);
      expect(result.authTag).toMatch(/^[0-9a-f]{32}$/);
      expect(result.encrypted.length).toBeGreaterThan(0);
    });
  });
});
