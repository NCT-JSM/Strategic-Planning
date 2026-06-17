import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "";

  const refs = await prisma.reference.findMany({
    where: {
      AND: [
        q ? { OR: [{ title: { contains: q } }, { description: { contains: q } }] } : {},
        category ? { category } : {},
      ],
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(refs);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { title, url, description, tags, category } = body;
  if (!title || !url) return NextResponse.json({ error: "필수 항목 누락" }, { status: 400 });

  const ref = await prisma.reference.create({
    data: {
      title,
      url,
      description: description ?? null,
      tags: JSON.stringify(tags ?? []),
      category: category ?? "기타",
    },
  });
  return NextResponse.json(ref, { status: 201 });
}
