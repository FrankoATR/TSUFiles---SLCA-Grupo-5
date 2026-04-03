import { PrismaClient } from "@prisma/client";
import { randomBytes } from "crypto";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  const userA = await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      email: "user@example.com",
      name: "Regular User",
      role: "USER",
    },
  });
  console.log(`  ✅ User: ${userA.email} (${userA.id})`);

  const userB = await prisma.user.upsert({
    where: { email: "analyst@example.com" },
    update: {},
    create: {
      email: "analyst@example.com",
      name: "Analyst User",
      role: "USER",
    },
  });
  console.log(`  ✅ User: ${userB.email} (${userB.id})`);

  // Create folders for main user
  const docs = await prisma.folder.create({
    data: {
      name: "Documentos",
      userId: userA.id,
      path: "/",
    },
  });

  const photos = await prisma.folder.create({
    data: {
      name: "Fotos",
      userId: userA.id,
      path: "/",
    },
  });

  const work = await prisma.folder.create({
    data: {
      name: "Trabajo",
      userId: userA.id,
      parentId: docs.id,
      path: "/Documentos",
    },
  });

  console.log(`  ✅ Folders: ${docs.name}, ${photos.name}, ${work.name}`);

  // Create some sample file metadata (no actual MinIO files)
  const sampleFiles = [
    {
      originalName: "informe-anual-2025.pdf",
      mimeType: "application/pdf",
      extension: "pdf",
      size: BigInt(2_456_789),
      folderId: docs.id,
    },
    {
      originalName: "presentacion-proyecto.pptx",
      mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      extension: "pptx",
      size: BigInt(5_678_901),
      folderId: work.id,
    },
    {
      originalName: "vacaciones-2025.jpg",
      mimeType: "image/jpeg",
      extension: "jpg",
      size: BigInt(3_456_789),
      folderId: photos.id,
    },
    {
      originalName: "notas-reunion.txt",
      mimeType: "text/plain",
      extension: "txt",
      size: BigInt(12_345),
      folderId: null,
    },
    {
      originalName: "backup-datos.zip",
      mimeType: "application/zip",
      extension: "zip",
      size: BigInt(45_678_901),
      folderId: null,
    },
  ];

  for (const file of sampleFiles) {
    const iv = randomBytes(16).toString("hex");
    const authTag = randomBytes(16).toString("hex");
    const storageKey = `${userA.id}/${file.folderId || "root"}/seed-${randomBytes(4).toString("hex")}`;

    await prisma.file.create({
      data: {
        originalName: file.originalName,
        storageKey,
        mimeType: file.mimeType,
        extension: file.extension,
        size: file.size,
        encryptedSize: file.size + BigInt(16), // simulate padding
        checksum: randomBytes(32).toString("hex"),
        iv,
        authTag,
        userId: userA.id,
        folderId: file.folderId,
      },
    });
  }
  console.log(`  ✅ ${sampleFiles.length} sample files created`);

  await prisma.webSession.createMany({
    data: [
      {
        userId: userA.id,
        startedAt: new Date(Date.now() - 1000 * 60 * 50),
        lastSeenAt: new Date(Date.now() - 1000 * 60 * 5),
        endedAt: new Date(Date.now() - 1000 * 60 * 5),
        durationSeconds: 2700,
      },
      {
        userId: userB.id,
        startedAt: new Date(Date.now() - 1000 * 60 * 90),
        lastSeenAt: new Date(Date.now() - 1000 * 60 * 35),
        endedAt: new Date(Date.now() - 1000 * 60 * 35),
        durationSeconds: 3300,
      },
    ],
  });
  console.log("  ✅ Web session samples created");

  // Create audit logs
  const actions = ["LOGIN", "UPLOAD", "DOWNLOAD", "CREATE", "DELETE", "LOGOUT"];
  for (let i = 0; i < 15; i++) {
    const targetUser = i % 2 === 0 ? userA : userB;
    const action = actions[i % actions.length];
    await prisma.auditLog.create({
      data: {
        userId: targetUser.id,
        action,
        entityType: action === "LOGIN" ? "USER" : action === "CREATE" ? "FOLDER" : "FILE",
        entityId: randomBytes(4).toString("hex"),
        metadata: {
          name: `sample-${i}`,
        },
        createdAt: new Date(
          Date.now() - i * 3600 * 1000 * (Math.random() * 5 + 1)
        ),
      },
    });
  }
  console.log("  ✅ 15 audit log entries created");

  console.log("✅ Seed completed successfully");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
