import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createFolderSchema, renameItemSchema } from "@/lib/validations";
import {
  createFolder,
  listFolders,
  getBreadcrumbs,
  deleteFolder,
  renameFolder,
} from "@/services/folder.service";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const parentId = searchParams.get("parentId") || null;
  const breadcrumbsFor = searchParams.get("breadcrumbs");

  if (breadcrumbsFor !== null) {
    const crumbs = await getBreadcrumbs(breadcrumbsFor || null, session.user.id);
    return NextResponse.json(crumbs);
  }

  const folders = await listFolders(session.user.id, parentId);
  return NextResponse.json(folders);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createFolderSchema.parse(body);

    const folder = await createFolder(
      parsed.name,
      session.user.id,
      parsed.parentId ?? null
    );

    return NextResponse.json(folder, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error al crear carpeta";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const folderId = searchParams.get("id");
  if (!folderId) {
    return NextResponse.json({ error: "ID de carpeta requerido" }, { status: 400 });
  }

  try {
    await deleteFolder(folderId, session.user.id);
    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error al eliminar carpeta";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = renameItemSchema.parse(body);
    const folder = await renameFolder(parsed.id, session.user.id, parsed.name);
    return NextResponse.json(folder);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error al renombrar carpeta";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
