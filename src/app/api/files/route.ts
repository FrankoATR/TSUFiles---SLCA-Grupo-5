import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { uploadFile, listFiles } from "@/services/file.service";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const folderId = searchParams.get("folderId") || null;

  const files = await listFiles(session.user.id, folderId);

  // Serialize BigInt
  const serialized = files.map((f) => ({
    ...f,
    size: f.size.toString(),
    encryptedSize: f.encryptedSize.toString(),
  }));

  return NextResponse.json(serialized);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const folderId = (formData.get("folderId") as string) || null;

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "Archivo requerido" }, { status: 400 });
    }

    if (file.size === 0) {
      return NextResponse.json({ error: "El archivo está vacío" }, { status: 400 });
    }

    const record = await uploadFile({
      file,
      userId: session.user.id,
      folderId,
    });

    return NextResponse.json(
      {
        ...record,
        size: record.size.toString(),
        encryptedSize: record.encryptedSize.toString(),
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error al subir archivo";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
