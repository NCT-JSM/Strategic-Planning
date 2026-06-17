"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Plus, X, Trash2 } from "lucide-react";
import { cn, SCHEDULE_CATEGORIES } from "@/lib/utils";

interface Schedule {
  id: number;
  title: string;
  startDate: string;
  endDate: string | null;
  category: string;
  note: string | null;
  allDay: boolean;
}

const CATEGORY_COLORS: Record<string, string> = {
  보고: "bg-red-100 text-red-700",
  회의: "bg-blue-100 text-blue-700",
  외부행사: "bg-purple-100 text-purple-700",
  마감: "bg-orange-100 text-orange-700",
  기타: "bg-gray-100 text-gray-700",
};

const defaultForm = { title: "", startDate: "", endDate: "", category: "기타", note: "", allDay: true };

export default function CalendarPage() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [selected, setSelected] = useState<Date | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(defaultForm);

  async function fetchSchedules() {
    const res = await fetch(`/api/schedules?year=${year}&month=${month}`);
    setSchedules(await res.json());
  }

  useEffect(() => { fetchSchedules(); }, [year, month]);

  function prevMonth() { if (month === 1) { setYear(y => y - 1); setMonth(12); } else setMonth(m => m - 1); }
  function nextMonth() { if (month === 12) { setYear(y => y + 1); setMonth(1); } else setMonth(m => m + 1); }

  const firstDay = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells: (number | null)[] = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  while (cells.length % 7 !== 0) cells.push(null);

  function schedulesForDay(day: number) {
    return schedules.filter(s => {
      const d = new Date(s.startDate);
      return d.getFullYear() === year && d.getMonth() + 1 === month && d.getDate() === day;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/schedules", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, endDate: form.endDate || null }),
    });
    setShowForm(false);
    setForm(defaultForm);
    fetchSchedules();
  }

  async function handleDelete(id: number) {
    await fetch(`/api/schedules/${id}`, { method: "DELETE" });
    fetchSchedules();
  }

  function handleDayClick(day: number) {
    const d = new Date(year, month - 1, day);
    setSelected(d);
    const iso = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    setForm(f => ({ ...f, startDate: iso }));
  }

  const selectedDateStr = selected
    ? `${selected.getFullYear()}년 ${selected.getMonth() + 1}월 ${selected.getDate()}일`
    : null;
  const selectedSchedules = selected
    ? schedulesForDay(selected.getDate())
    : [];

  return (
    <div className="p-6 flex gap-6">
      <div className="flex-1">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <button onClick={prevMonth} className="p-1.5 hover:bg-gray-100 rounded-lg"><ChevronLeft size={18} /></button>
            <h2 className="text-xl font-bold">{year}년 {month}월</h2>
            <button onClick={nextMonth} className="p-1.5 hover:bg-gray-100 rounded-lg"><ChevronRight size={18} /></button>
          </div>
          <button
            onClick={() => { setShowForm(true); }}
            className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-slate-700"
          >
            <Plus size={14} /> 일정 등록
          </button>
        </div>

        <div className="bg-white border rounded-xl overflow-hidden">
          <div className="grid grid-cols-7 border-b">
            {["일", "월", "화", "수", "목", "금", "토"].map((d, i) => (
              <div key={d} className={cn("text-center py-2 text-xs font-medium", i === 0 ? "text-red-500" : i === 6 ? "text-blue-500" : "text-gray-500")}>
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {cells.map((day, idx) => {
              const daySchedules = day ? schedulesForDay(day) : [];
              const isToday = day === today.getDate() && month === today.getMonth() + 1 && year === today.getFullYear();
              const isSelected = selected && day === selected.getDate() && month === selected.getMonth() + 1 && year === selected.getFullYear();
              const col = idx % 7;
              return (
                <div key={idx}
                  onClick={() => day && handleDayClick(day)}
                  className={cn(
                    "min-h-[90px] p-1.5 border-b border-r text-xs",
                    day ? "cursor-pointer hover:bg-gray-50" : "bg-gray-50",
                    isSelected && "bg-slate-50",
                  )}
                >
                  {day && (
                    <span className={cn(
                      "inline-flex w-6 h-6 items-center justify-center rounded-full mb-1",
                      isToday ? "bg-slate-800 text-white font-bold" : col === 0 ? "text-red-500" : col === 6 ? "text-blue-500" : "text-gray-700"
                    )}>
                      {day}
                    </span>
                  )}
                  <div className="space-y-0.5">
                    {daySchedules.slice(0, 2).map(s => (
                      <div key={s.id} className={cn("truncate px-1 py-0.5 rounded text-xs", CATEGORY_COLORS[s.category] ?? CATEGORY_COLORS["기타"])}>
                        {s.title}
                      </div>
                    ))}
                    {daySchedules.length > 2 && (
                      <div className="text-gray-400 px-1">+{daySchedules.length - 2}건</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="w-64 flex-shrink-0">
        <div className="bg-white border rounded-xl p-4">
          <h3 className="font-semibold text-sm mb-3">
            {selectedDateStr ?? `${month}월 일정`}
          </h3>
          {(selected ? selectedSchedules : schedules).length === 0 ? (
            <p className="text-xs text-gray-400">일정이 없습니다.</p>
          ) : (
            <div className="space-y-2">
              {(selected ? selectedSchedules : schedules).map(s => (
                <div key={s.id} className="flex items-start justify-between gap-2">
                  <div>
                    <span className={cn("text-xs px-1.5 py-0.5 rounded-full", CATEGORY_COLORS[s.category] ?? CATEGORY_COLORS["기타"])}>
                      {s.category}
                    </span>
                    <p className="text-sm font-medium mt-0.5">{s.title}</p>
                    {s.note && <p className="text-xs text-gray-400">{s.note}</p>}
                  </div>
                  <button onClick={() => handleDelete(s.id)} className="text-gray-300 hover:text-red-500 flex-shrink-0 mt-1"><Trash2 size={12} /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl space-y-3">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-bold">일정 등록</h3>
              <button type="button" onClick={() => setShowForm(false)}><X size={18} /></button>
            </div>
            <input type="text" placeholder="일정명 *" required value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">시작일 *</label>
                <input type="date" required value={form.startDate}
                  onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">종료일</label>
                <input type="date" value={form.endDate}
                  onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
                />
              </div>
            </div>
            <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            >
              {SCHEDULE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <textarea placeholder="메모" value={form.note}
              onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
              rows={2}
              className="w-full border rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
            <button type="submit"
              className="w-full bg-slate-800 text-white py-2 rounded-lg text-sm hover:bg-slate-700"
            >등록</button>
          </form>
        </div>
      )}
    </div>
  );
}
