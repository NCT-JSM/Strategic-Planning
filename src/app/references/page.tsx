"use client";

import { useState, useEffect } from "react";
import { Plus, X, Trash2, ExternalLink, Search } from "lucide-react";
import { cn, formatDate, parseTags, REFERENCE_CATEGORIES } from "@/lib/utils";

interface Reference {
  id: number;
  title: string;
  url: string;
  description: string | null;
  tags: string;
  category: string;
  createdAt: string;
}

const defaultForm: { title: string; url: string; description: string; tags: string; category: string } = { title: "", url: "", description: "", tags: "", category: REFERENCE_CATEGORIES[0] };

export default function ReferencesPage() {
  const [refs, setRefs] = useState<Reference[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(defaultForm);

  async function fetchRefs() {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    const res = await fetch(`/api/references?${params}`);
    setRefs(await res.json());
  }

  useEffect(() => { fetchRefs(); }, [q, category]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/references", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        tags: form.tags.split(",").map(t => t.trim()).filter(Boolean),
      }),
    });
    setShowForm(false);
    setForm(defaultForm);
    fetchRefs();
  }

  async function handleDelete(id: number) {
    if (!confirm("삭제하시겠습니까?")) return;
    await fetch(`/api/references/${id}`, { method: "DELETE" });
    fetchRefs();
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">외부 자료·레퍼런스</h2>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-slate-700"
        >
          {showForm ? <X size={14} /> : <Plus size={14} />}
          {showForm ? "닫기" : "자료 등록"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white border rounded-xl p-5 mb-6 space-y-3">
          <h3 className="font-semibold text-sm text-gray-700">새 자료 등록</h3>
          <input type="text" placeholder="제목 *" required value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
          />
          <input type="url" placeholder="URL *" required value={form.url}
            onChange={e => setForm(f => ({ ...f, url: e.target.value }))}
            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
          />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            >
              {REFERENCE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <input type="text" placeholder="태그 (쉼표로 구분)" value={form.tags}
              onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
              className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
          </div>
          <textarea placeholder="설명" value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            rows={2}
            className="w-full border rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-slate-400"
          />
          <button type="submit"
            className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-slate-700"
          >등록</button>
        </form>
      )}

      <div className="flex gap-3 mb-4">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="제목, 설명 검색" value={q}
            onChange={e => setQ(e.target.value)}
            className="w-full border rounded-lg pl-8 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
          />
        </div>
        <select value={category} onChange={e => setCategory(e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
        >
          <option value="">전체 카테고리</option>
          {REFERENCE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {refs.length === 0 ? (
        <div className="py-16 text-center text-gray-400 text-sm">등록된 자료가 없습니다.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {refs.map(r => (
            <div key={r.id} className="bg-white border rounded-xl p-4 hover:shadow-sm transition-shadow">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">{r.category}</span>
                    <span className="text-xs text-gray-400">{formatDate(r.createdAt)}</span>
                  </div>
                  <a href={r.url} target="_blank" rel="noreferrer"
                    className="font-medium text-slate-800 hover:text-blue-600 flex items-center gap-1 group"
                  >
                    {r.title}
                    <ExternalLink size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                  {r.description && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{r.description}</p>}
                  <p className="text-xs text-gray-300 mt-1 truncate">{r.url}</p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {parseTags(r.tags).map(tag => (
                      <span key={tag} className="bg-gray-100 text-gray-500 text-xs px-1.5 py-0.5 rounded">{tag}</span>
                    ))}
                  </div>
                </div>
                <button onClick={() => handleDelete(r.id)} className="text-gray-300 hover:text-red-500 flex-shrink-0"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
