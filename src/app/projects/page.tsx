"use client";

import { useState, useEffect } from "react";
import { Plus, X, Trash2, Pencil } from "lucide-react";
import { cn, formatDate, PROJECT_STATUS } from "@/lib/utils";

interface Project {
  id: number;
  title: string;
  owner: string;
  status: string;
  dueDate: string | null;
  description: string | null;
  notes: string | null;
  createdAt: string;
}

type Status = keyof typeof PROJECT_STATUS;
const STATUS_ORDER: Status[] = ["PLANNED", "IN_PROGRESS", "DONE", "HOLD"];

const defaultForm = { title: "", owner: "", status: "PLANNED" as Status, dueDate: "", description: "", notes: "" };

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [view, setView] = useState<"kanban" | "list">("kanban");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [form, setForm] = useState(defaultForm);

  async function fetchProjects() {
    const res = await fetch("/api/projects");
    setProjects(await res.json());
  }

  useEffect(() => { fetchProjects(); }, []);

  function openNew() { setForm(defaultForm); setEditing(null); setShowForm(true); }
  function openEdit(p: Project) {
    setForm({ title: p.title, owner: p.owner, status: p.status as Status, dueDate: p.dueDate?.slice(0, 10) ?? "", description: p.description ?? "", notes: p.notes ?? "" });
    setEditing(p);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const body = { ...form, dueDate: form.dueDate || null };
    if (editing) {
      await fetch(`/api/projects/${editing.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    } else {
      await fetch("/api/projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    }
    setShowForm(false);
    fetchProjects();
  }

  async function handleDelete(id: number) {
    if (!confirm("삭제하시겠습니까?")) return;
    await fetch(`/api/projects/${id}`, { method: "DELETE" });
    fetchProjects();
  }

  async function handleStatusChange(id: number, status: Status) {
    await fetch(`/api/projects/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    fetchProjects();
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">과제 현황</h2>
        <div className="flex items-center gap-3">
          <div className="flex border rounded-lg overflow-hidden text-sm">
            <button onClick={() => setView("kanban")} className={cn("px-3 py-1.5", view === "kanban" ? "bg-slate-800 text-white" : "hover:bg-gray-50")}>칸반</button>
            <button onClick={() => setView("list")} className={cn("px-3 py-1.5", view === "list" ? "bg-slate-800 text-white" : "hover:bg-gray-50")}>목록</button>
          </div>
          <button onClick={openNew}
            className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-slate-700"
          >
            <Plus size={14} /> 과제 등록
          </button>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl space-y-3">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-bold">{editing ? "과제 수정" : "과제 등록"}</h3>
              <button type="button" onClick={() => setShowForm(false)}><X size={18} /></button>
            </div>
            <input type="text" placeholder="과제명 *" required value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
            <input type="text" placeholder="담당자 *" required value={form.owner}
              onChange={e => setForm(f => ({ ...f, owner: e.target.value }))}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
            <div className="grid grid-cols-2 gap-3">
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as Status }))}
                className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
              >
                {STATUS_ORDER.map(s => <option key={s} value={s}>{PROJECT_STATUS[s].label}</option>)}
              </select>
              <input type="date" value={form.dueDate}
                onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))}
                className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
              />
            </div>
            <textarea placeholder="설명" value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              rows={2}
              className="w-full border rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
            <textarea placeholder="메모" value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              rows={2}
              className="w-full border rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
            <button type="submit"
              className="w-full bg-slate-800 text-white py-2 rounded-lg text-sm hover:bg-slate-700"
            >
              {editing ? "수정 완료" : "등록"}
            </button>
          </form>
        </div>
      )}

      {view === "kanban" ? (
        <div className="grid grid-cols-4 gap-4">
          {STATUS_ORDER.map(status => {
            const cards = projects.filter(p => p.status === status);
            const { label, color } = PROJECT_STATUS[status];
            return (
              <div key={status} className="bg-gray-100 rounded-xl p-3">
                <div className="flex items-center justify-between mb-3">
                  <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full", color)}>{label}</span>
                  <span className="text-xs text-gray-500">{cards.length}</span>
                </div>
                <div className="space-y-2">
                  {cards.map(p => (
                    <div key={p.id} className="bg-white rounded-lg p-3 shadow-sm">
                      <div className="flex justify-between items-start gap-1">
                        <p className="text-sm font-medium leading-tight">{p.title}</p>
                        <div className="flex gap-1 flex-shrink-0">
                          <button onClick={() => openEdit(p)} className="text-gray-400 hover:text-slate-700"><Pencil size={12} /></button>
                          <button onClick={() => handleDelete(p.id)} className="text-gray-400 hover:text-red-600"><Trash2 size={12} /></button>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{p.owner}</p>
                      {p.dueDate && <p className="text-xs text-gray-400 mt-1">마감 {formatDate(p.dueDate)}</p>}
                      {p.description && <p className="text-xs text-gray-500 mt-1.5 line-clamp-2">{p.description}</p>}
                      <div className="flex gap-1 mt-2 flex-wrap">
                        {STATUS_ORDER.filter(s => s !== status).map(s => (
                          <button key={s} onClick={() => handleStatusChange(p.id, s)}
                            className="text-xs text-gray-400 hover:text-slate-600 underline"
                          >→{PROJECT_STATUS[s].label}</button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border rounded-xl overflow-hidden">
          {projects.length === 0 ? (
            <div className="py-16 text-center text-gray-400 text-sm">등록된 과제가 없습니다.</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">과제명</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">담당자</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">상태</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">마감일</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {projects.map(p => (
                  <tr key={p.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{p.title}</td>
                    <td className="px-4 py-3 text-gray-600">{p.owner}</td>
                    <td className="px-4 py-3">
                      <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", PROJECT_STATUS[p.status as Status]?.color)}>
                        {PROJECT_STATUS[p.status as Status]?.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{p.dueDate ? formatDate(p.dueDate) : "-"}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(p)} className="text-gray-400 hover:text-slate-700"><Pencil size={14} /></button>
                        <button onClick={() => handleDelete(p.id)} className="text-gray-400 hover:text-red-600"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
