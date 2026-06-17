import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const year = searchParams.get("year");
  const month = searchParams.get("month");

  let where = {};
  if (year && month) {
    const start = new Date(Number(year), Number(month) - 1, 1);
    const end = new Date(Number(year), Number(month), 0, 23, 59, 59);
    where = { startDate: { gte: start, lte: end } };
  }

  const schedules = await prisma.schedule.findMany({ where, orderBy: { startDate: "asc" } });
  return NextResponse.json(schedules);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { title, startDate, endDate, category, note, allDay } = body;
  if (!title || !startDate) return NextResponse.json({ error: "필수 항목 누락" }, { status: 400 });

  const schedule = await prisma.schedule.create({
    data: {
      title,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : null,
      category: category ?? "기타",
      note: note ?? null,
      allDay: allDay ?? true,
    },
  });
  return NextResponse.json(schedule, { status: 201 });
}
