import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const projects = await prisma.project.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(projects);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { title, owner, status, dueDate, description, notes } = body;
  if (!title || !owner) return NextResponse.json({ error: "필수 항목 누락" }, { status: 400 });

  const project = await prisma.project.create({
    data: {
      title,
      owner,
      status: status ?? "PLANNED",
      dueDate: dueDate ? new Date(dueDate) : null,
      description: description ?? null,
      notes: notes ?? null,
    },
  });
  return NextResponse.json(project, { status: 201 });
}
