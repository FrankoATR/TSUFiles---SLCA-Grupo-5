import { sanitizeFilename, getExtension, formatBytes } from "../src/lib/validations";
import { createFolderSchema } from "../src/lib/validations";

describe("Validations", () => {
  describe("sanitizeFilename", () => {
    it("should keep safe filenames unchanged", () => {
      expect(sanitizeFilename("document.pdf")).toBe("document.pdf");
    });

    it("should replace dangerous characters", () => {
      expect(sanitizeFilename('file<>:"/\\|?*.txt')).toBe("file_________.txt");
    });

    it("should truncate long names", () => {
      const longName = "a".repeat(300) + ".txt";
      expect(sanitizeFilename(longName).length).toBeLessThanOrEqual(255);
    });

    it("should return 'unnamed' for empty input", () => {
      expect(sanitizeFilename("")).toBe("unnamed");
    });

    it("should handle names with spaces", () => {
      expect(sanitizeFilename("my file name.txt")).toBe("my file name.txt");
    });
  });

  describe("getExtension", () => {
    it("should extract extension", () => {
      expect(getExtension("file.pdf")).toBe("pdf");
      expect(getExtension("photo.JPG")).toBe("jpg");
    });

    it("should handle multiple dots", () => {
      expect(getExtension("archive.tar.gz")).toBe("gz");
    });

    it("should return empty string for no extension", () => {
      expect(getExtension("README")).toBe("");
    });
  });

  describe("formatBytes", () => {
    it("should format 0 bytes", () => {
      expect(formatBytes(0)).toBe("0 B");
    });

    it("should format bytes", () => {
      expect(formatBytes(500)).toBe("500 B");
    });

    it("should format kilobytes", () => {
      expect(formatBytes(1024)).toBe("1 KB");
    });

    it("should format megabytes", () => {
      expect(formatBytes(1048576)).toBe("1 MB");
    });

    it("should format gigabytes", () => {
      expect(formatBytes(BigInt(1073741824))).toBe("1 GB");
    });
  });

  describe("createFolderSchema", () => {
    it("should accept valid folder names", () => {
      const result = createFolderSchema.safeParse({ name: "My Folder" });
      expect(result.success).toBe(true);
    });

    it("should reject empty names", () => {
      const result = createFolderSchema.safeParse({ name: "" });
      expect(result.success).toBe(false);
    });

    it("should reject names with forbidden characters", () => {
      const result = createFolderSchema.safeParse({ name: "folder/name" });
      expect(result.success).toBe(false);
    });

    it("should accept parentId", () => {
      const result = createFolderSchema.safeParse({
        name: "Subfolder",
        parentId: "clxyz123456",
      });
      expect(result.success).toBe(true);
    });

    it("should accept null parentId", () => {
      const result = createFolderSchema.safeParse({
        name: "Root Folder",
        parentId: null,
      });
      expect(result.success).toBe(true);
    });
  });
});
