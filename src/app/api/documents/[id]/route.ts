import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { unlink } from "fs/promises";
import path from "path";

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const doc = await prisma.document.findUnique({ where: { id: Number(id) } });
  if (!doc) return NextResponse.json({ error: "없음" }, { status: 404 });

  const filePath = path.join(process.cwd(), "public", doc.filePath);
  try { await unlink(filePath); } catch { /* 파일 없어도 계속 */ }

  await prisma.document.delete({ where: { id: Number(id) } });
  return NextResponse.json({ ok: true });
}
