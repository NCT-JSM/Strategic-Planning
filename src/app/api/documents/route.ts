import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "";

  const docs = await prisma.document.findMany({
    where: {
      AND: [
        q ? { OR: [{ title: { contains: q } }, { tags: { contains: q } }] } : {},
        category ? { category } : {},
      ],
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(docs);
}

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const title = formData.get("title") as string;
  const category = formData.get("category") as string;
  const tags = formData.get("tags") as string ?? "[]";

  if (!file || !title || !category) {
    return NextResponse.json({ error: "필수 항목 누락" }, { status: 400 });
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });

  const ext = file.name.split(".").pop();
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const fullPath = path.join(uploadDir, safeName);
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(fullPath, buffer);

  const doc = await prisma.document.create({
    data: {
      title,
      category,
      tags,
      filePath: `/uploads/${safeName}`,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type,
    },
  });
  return NextResponse.json(doc, { status: 201 });
}
