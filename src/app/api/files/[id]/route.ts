import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { renameItemSchema } from "@/lib/validations";
import { getFileById, deleteFile, renameFile } from "@/services/file.service";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { id } = await params;
  const file = await getFileById(id, session.user.id);

  if (!file) {
    return NextResponse.json({ error: "Archivo no encontrado" }, { status: 404 });
  }

  return NextResponse.json({
    ...file,
    size: file.size.toString(),
    encryptedSize: file.encryptedSize.toString(),
  });
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const { id } = await params;
    await deleteFile(id, session.user.id);
    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error al eliminar archivo";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = renameItemSchema.parse({ id, name: body.name });
    const file = await renameFile(parsed.id, session.user.id, parsed.name);

    return NextResponse.json({
      ...file,
      size: file.size.toString(),
      encryptedSize: file.encryptedSize.toString(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error al renombrar archivo";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
