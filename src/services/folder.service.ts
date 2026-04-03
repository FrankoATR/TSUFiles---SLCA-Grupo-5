import { prisma } from "@/lib/prisma";
import { createAuditLog } from "./audit.service";
import type { BreadcrumbItem } from "@/types";
import { sanitizeFilename } from "@/lib/validations";

export async function createFolder(
  name: string,
  userId: string,
  parentId: string | null
) {
  const sanitizedName = sanitizeFilename(name);

  // Validate parent ownership
  if (parentId) {
    const parent = await prisma.folder.findFirst({
      where: { id: parentId, userId },
    });
    if (!parent) {
      throw new Error("Carpeta padre no encontrada o no tienes acceso");
    }
  }

  // Check for duplicate name in same parent
  const existing = await prisma.folder.findFirst({
    where: { name: sanitizedName, userId, parentId: parentId || null },
  });
  if (existing) {
    throw new Error("Ya existe una carpeta con ese nombre en esta ubicación");
  }

  // Compute path
  let path = "/";
  if (parentId) {
    const parent = await prisma.folder.findUnique({
      where: { id: parentId },
      select: { path: true, name: true },
    });
    if (parent) {
      path = parent.path === "/" ? `/${parent.name}` : `${parent.path}/${parent.name}`;
    }
  }

  const folder = await prisma.folder.create({
    data: { name: sanitizedName, userId, parentId: parentId || null, path },
  });

  await createAuditLog(userId, "CREATE", "FOLDER", folder.id, { name: sanitizedName, parentId });

  return folder;
}

export async function renameFolder(
  folderId: string,
  userId: string,
  nextName: string
) {
  const folder = await prisma.folder.findFirst({
    where: {
      id: folderId,
      userId,
    },
    select: {
      id: true,
      name: true,
      path: true,
      parentId: true,
    },
  });

  if (!folder) {
    throw new Error("Carpeta no encontrada");
  }

  const sanitizedName = sanitizeFilename(nextName);
  if (sanitizedName === folder.name) {
    return prisma.folder.findUnique({ where: { id: folderId } });
  }

  const duplicated = await prisma.folder.findFirst({
    where: {
      id: { not: folderId },
      userId,
      parentId: folder.parentId,
      name: sanitizedName,
    },
  });

  if (duplicated) {
    throw new Error("Ya existe una carpeta con ese nombre en esta ubicación");
  }

  const oldFullPath = folder.path === "/" ? `/${folder.name}` : `${folder.path}/${folder.name}`;
  const newFullPath = folder.path === "/" ? `/${sanitizedName}` : `${folder.path}/${sanitizedName}`;

  const descendants = await prisma.folder.findMany({
    where: {
      userId,
      path: { startsWith: oldFullPath },
    },
    select: { id: true, path: true },
  });

  const renamedFolder = await prisma.folder.update({
    where: { id: folderId },
    data: { name: sanitizedName },
  });

  for (const descendant of descendants) {
    const suffix = descendant.path.slice(oldFullPath.length);
    await prisma.folder.update({
      where: { id: descendant.id },
      data: { path: `${newFullPath}${suffix}` },
    });
  }

  await createAuditLog(userId, "RENAME", "FOLDER", folderId, {
    previousName: folder.name,
    newName: sanitizedName,
  });

  return renamedFolder;
}

export async function listFolders(
  userId: string,
  parentId: string | null
) {
  return prisma.folder.findMany({
    where: {
      parentId: parentId || null,
      userId,
    },
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { files: true, children: true },
      },
    },
  });
}

export async function getFolderById(folderId: string, userId: string) {
  return prisma.folder.findFirst({
    where: {
      id: folderId,
      userId,
    },
  });
}

export async function deleteFolder(
  folderId: string,
  userId: string
): Promise<void> {
  const folder = await prisma.folder.findFirst({
    where: {
      id: folderId,
      userId,
    },
    include: {
      _count: { select: { files: true, children: true } },
    },
  });

  if (!folder) {
    throw new Error("Carpeta no encontrada");
  }

  if (folder._count.files > 0 || folder._count.children > 0) {
    throw new Error("La carpeta debe estar vacía para eliminarla");
  }

  await prisma.folder.delete({ where: { id: folderId } });

  await createAuditLog(userId, "DELETE", "FOLDER", folderId, { name: folder.name });
}

export async function getBreadcrumbs(
  folderId: string | null,
  userId: string
): Promise<BreadcrumbItem[]> {
  const crumbs: BreadcrumbItem[] = [{ id: null, name: "Mis Archivos" }];

  let currentId = folderId;
  const ancestors: BreadcrumbItem[] = [];

  while (currentId) {
    const folder = await prisma.folder.findFirst({
      where: {
        id: currentId,
        userId,
      },
      select: { id: true, name: true, parentId: true },
    });
    if (!folder) break;
    ancestors.unshift({ id: folder.id, name: folder.name });
    currentId = folder.parentId;
  }

  return [...crumbs, ...ancestors];
}
