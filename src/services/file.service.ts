import { prisma } from "@/lib/prisma";
import { sanitizeFilename, getExtension } from "@/lib/validations";
import { encryptFile, decryptFile, computeChecksum } from "./encryption.service";
import { uploadObject, getObject, deleteObject, buildStorageKey } from "./storage.service";
import { createAuditLog } from "./audit.service";

export interface UploadFileInput {
  file: File;
  userId: string;
  folderId: string | null;
}

export interface FileRecord {
  id: string;
  originalName: string;
  storageKey: string;
  mimeType: string;
  extension: string;
  size: bigint;
  encryptedSize: bigint;
  checksum: string;
  iv: string;
  authTag: string;
  userId: string;
  folderId: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export async function uploadFile(input: UploadFileInput): Promise<FileRecord> {
  const { file, userId, folderId } = input;

  const maxSizeMB = parseInt(process.env.MAX_UPLOAD_SIZE_MB || "100", 10);
  if (file.size > maxSizeMB * 1024 * 1024) {
    throw new Error(`El archivo excede el límite de ${maxSizeMB} MB`);
  }

  // Validate folder ownership if folderId provided
  if (folderId) {
    const folder = await prisma.folder.findFirst({
      where: { id: folderId, userId },
    });
    if (!folder) {
      throw new Error("Carpeta no encontrada o no tienes acceso");
    }
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const safeName = sanitizeFilename(file.name);
  const extension = getExtension(file.name);
  const checksum = computeChecksum(buffer);

  // Encrypt
  const { encrypted, iv, authTag } = encryptFile(buffer);

  // Create DB record first to get ID for storage key
  const fileRecord = await prisma.file.create({
    data: {
      originalName: safeName,
      storageKey: "pending",
      mimeType: file.type || "application/octet-stream",
      extension,
      size: BigInt(file.size),
      encryptedSize: BigInt(encrypted.length),
      checksum,
      iv,
      authTag,
      userId,
      folderId,
    },
  });

  // Build storage key and upload
  const storageKey = buildStorageKey(userId, folderId, fileRecord.id);

  try {
    await uploadObject(storageKey, encrypted, "application/octet-stream");
  } catch (err) {
    // Rollback DB record
    await prisma.file.delete({ where: { id: fileRecord.id } });
    throw new Error("Error al subir archivo al almacenamiento");
  }

  // Update storage key
  const updated = await prisma.file.update({
    where: { id: fileRecord.id },
    data: { storageKey },
  });

  await createAuditLog(userId, "UPLOAD", "FILE", fileRecord.id, {
    originalName: safeName,
    size: file.size,
    mimeType: file.type,
  });

  return updated;
}

export async function downloadFile(
  fileId: string,
  userId: string
): Promise<{ data: Buffer; file: FileRecord }> {
  const file = await prisma.file.findFirst({
    where: {
      id: fileId,
      deletedAt: null,
      userId,
    },
  });

  if (!file) {
    throw new Error("Archivo no encontrado");
  }

  const encryptedData = await getObject(file.storageKey);
  const decryptedData = decryptFile(encryptedData, file.iv, file.authTag);

  await createAuditLog(userId, "DOWNLOAD", "FILE", file.id, {
    originalName: file.originalName,
    size: Number(file.size),
    extension: file.extension,
  });

  return { data: decryptedData, file };
}

export async function deleteFile(
  fileId: string,
  userId: string
): Promise<void> {
  const file = await prisma.file.findFirst({
    where: {
      id: fileId,
      deletedAt: null,
      userId,
    },
  });

  if (!file) {
    throw new Error("Archivo no encontrado");
  }

  // Soft delete in DB
  await prisma.file.update({
    where: { id: file.id },
    data: { deletedAt: new Date() },
  });

  // Delete from storage
  try {
    await deleteObject(file.storageKey);
  } catch {
    console.error(`Failed to delete object ${file.storageKey} from storage`);
  }

  await createAuditLog(userId, "DELETE", "FILE", file.id, {
    originalName: file.originalName,
    size: Number(file.size),
    extension: file.extension,
  });
}

export async function renameFile(
  fileId: string,
  userId: string,
  nextName: string
): Promise<FileRecord> {
  const file = await prisma.file.findFirst({
    where: {
      id: fileId,
      deletedAt: null,
      userId,
    },
  });

  if (!file) {
    throw new Error("Archivo no encontrado");
  }

  const sanitizedName = sanitizeFilename(nextName);
  if (sanitizedName === file.originalName) {
    return file;
  }

  const duplicated = await prisma.file.findFirst({
    where: {
      id: { not: fileId },
      deletedAt: null,
      userId,
      folderId: file.folderId,
      originalName: sanitizedName,
    },
  });

  if (duplicated) {
    throw new Error("Ya existe un archivo con ese nombre en esta ubicación");
  }

  const renamed = await prisma.file.update({
    where: { id: fileId },
    data: {
      originalName: sanitizedName,
      extension: getExtension(sanitizedName),
    },
  });

  await createAuditLog(userId, "RENAME", "FILE", fileId, {
    previousName: file.originalName,
    newName: sanitizedName,
  });

  return renamed;
}

export async function getFileById(
  fileId: string,
  userId: string
): Promise<FileRecord | null> {
  return prisma.file.findFirst({
    where: {
      id: fileId,
      deletedAt: null,
      userId,
    },
  });
}

export async function listFiles(
  userId: string,
  folderId: string | null
) {
  return prisma.file.findMany({
    where: {
      deletedAt: null,
      folderId: folderId || null,
      userId,
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      originalName: true,
      mimeType: true,
      extension: true,
      size: true,
      encryptedSize: true,
      checksum: true,
      folderId: true,
      createdAt: true,
      updatedAt: true,
      deletedAt: true,
    },
  });
}
