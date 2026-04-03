import { z } from "zod";

export const createFolderSchema = z.object({
  name: z
    .string()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre es muy largo")
    .regex(/^[^<>:"/\\|?*\x00-\x1f]+$/, "El nombre contiene caracteres no permitidos"),
  parentId: z.string().nullable().optional(),
});

export const renameItemSchema = z.object({
  id: z.string().cuid(),
  name: z
    .string()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre es muy largo")
    .regex(/^[^<>:"/\\|?*\x00-\x1f]+$/, "El nombre contiene caracteres no permitidos"),
});

export const uploadFileSchema = z.object({
  folderId: z.string().nullable().optional(),
});

export const fileIdSchema = z.object({
  id: z.string().cuid(),
});

export function sanitizeFilename(name: string): string {
  return (
    name
      .replace(/[<>:"/\\|?*\x00-\x1f]/g, "_")
      .trim()
      .substring(0, 255) || "unnamed"
  );
}

export function getExtension(filename: string): string {
  const parts = filename.split(".");
  return parts.length > 1 ? parts.pop()!.toLowerCase() : "";
}

export function formatBytes(bytes: number | bigint): string {
  const b = typeof bytes === "bigint" ? Number(bytes) : bytes;
  if (b === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(b) / Math.log(k));
  return `${parseFloat((b / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}
