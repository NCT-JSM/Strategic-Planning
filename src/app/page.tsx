import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { FileText, Briefcase, Calendar, BookmarkIcon, ArrowRight } from "lucide-react";
import { formatDate, formatBytes, PROJECT_STATUS } from "@/lib/utils";

const SCHEDULE_COLORS: Record<string, string> = {
  보고: "bg-red-100 text-red-700",
  회의: "bg-blue-100 text-blue-700",
  외부행사: "bg-purple-100 text-purple-700",
  마감: "bg-orange-100 text-orange-700",
  기타: "bg-gray-100 text-gray-700",
};

export default async function DashboardPage() {
  const now = new Date();
  const weekEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7);

  const [
    docCount, recentDocs,
    activeProjects,
    upcomingSchedules,
    refCount, recentRefs,
    projectStats,
  ] = await Promise.all([
    prisma.document.count(),
    prisma.document.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.project.findMany({ where: { status: { in: ["PLANNED", "IN_PROGRESS"] } }, orderBy: { dueDate: "asc" }, take: 5 }),
    prisma.schedule.findMany({ where: { startDate: { gte: now, lte: weekEnd } }, orderBy: { startDate: "asc" }, take: 5 }),
    prisma.reference.count(),
    prisma.reference.findMany({ orderBy: { createdAt: "desc" }, take: 4 }),
    prisma.project.groupBy({ by: ["status"], _count: true }),
  ]);

  const inProgress = projectStats.find(s => s.status === "IN_PROGRESS")?._count ?? 0;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">안녕하세요 👋</h2>
        <p className="text-gray-500 text-sm mt-1">
          {now.toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric", weekday: "long" })}
        </p>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "전체 문서", value: docCount, icon: FileText, href: "/documents", color: "text-blue-600 bg-blue-50" },
          { label: "진행중 과제", value: inProgress, icon: Briefcase, href: "/projects", color: "text-green-600 bg-green-50" },
          { label: "이번 주 일정", value: upcomingSchedules.length, icon: Calendar, href: "/calendar", color: "text-orange-600 bg-orange-50" },
          { label: "외부 자료", value: refCount, icon: BookmarkIcon, href: "/references", color: "text-purple-600 bg-purple-50" },
        ].map(({ label, value, icon: Icon, href, color }) => (
          <Link key={href} href={href} className="bg-white border rounded-xl p-4 hover:shadow-sm transition-shadow flex items-center gap-4">
            <div className={`p-3 rounded-lg ${color}`}><Icon size={20} /></div>
            <div>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white border rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm">최근 문서</h3>
            <Link href="/documents" className="text-xs text-gray-400 hover:text-slate-700 flex items-center gap-1">전체 보기 <ArrowRight size={12} /></Link>
          </div>
          {recentDocs.length === 0 ? (
            <p className="text-xs text-gray-400 py-4 text-center">등록된 문서가 없습니다.</p>
          ) : (
            <ul className="space-y-2">
              {recentDocs.map(doc => (
                <li key={doc.id} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs bg-gray-100 px-1.5 py-0.5 rounded text-gray-600 flex-shrink-0">{doc.category}</span>
                    <span className="truncate">{doc.title}</span>
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0 ml-2">{formatBytes(doc.fileSize)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm">진행 중 과제</h3>
            <Link href="/projects" className="text-xs text-gray-400 hover:text-slate-700 flex items-center gap-1">전체 보기 <ArrowRight size={12} /></Link>
          </div>
          {activeProjects.length === 0 ? (
            <p className="text-xs text-gray-400 py-4 text-center">진행 중인 과제가 없습니다.</p>
          ) : (
            <ul className="space-y-2">
              {activeProjects.map(p => (
                <li key={p.id} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`text-xs px-1.5 py-0.5 rounded flex-shrink-0 ${PROJECT_STATUS[p.status as keyof typeof PROJECT_STATUS]?.color}`}>
                      {PROJECT_STATUS[p.status as keyof typeof PROJECT_STATUS]?.label}
                    </span>
                    <span className="truncate">{p.title}</span>
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0 ml-2">{p.owner}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm">이번 주 일정</h3>
            <Link href="/calendar" className="text-xs text-gray-400 hover:text-slate-700 flex items-center gap-1">캘린더 보기 <ArrowRight size={12} /></Link>
          </div>
          {upcomingSchedules.length === 0 ? (
            <p className="text-xs text-gray-400 py-4 text-center">이번 주 일정이 없습니다.</p>
          ) : (
            <ul className="space-y-2">
              {upcomingSchedules.map(s => (
                <li key={s.id} className="flex items-center gap-2 text-sm">
                  <span className={`text-xs px-1.5 py-0.5 rounded flex-shrink-0 ${SCHEDULE_COLORS[s.category] ?? SCHEDULE_COLORS["기타"]}`}>
                    {s.category}
                  </span>
                  <span className="truncate">{s.title}</span>
                  <span className="text-xs text-gray-400 flex-shrink-0 ml-auto">{formatDate(s.startDate)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm">최근 외부 자료</h3>
            <Link href="/references" className="text-xs text-gray-400 hover:text-slate-700 flex items-center gap-1">전체 보기 <ArrowRight size={12} /></Link>
          </div>
          {recentRefs.length === 0 ? (
            <p className="text-xs text-gray-400 py-4 text-center">등록된 자료가 없습니다.</p>
          ) : (
            <ul className="space-y-2">
              {recentRefs.map(r => (
                <li key={r.id} className="flex items-center gap-2 text-sm">
                  <span className="text-xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded flex-shrink-0">{r.category}</span>
                  <a href={r.url} target="_blank" rel="noreferrer"
                    className="truncate hover:text-blue-600 hover:underline"
                  >{r.title}</a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
