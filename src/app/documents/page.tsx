"use client";

import { useState, useEffect, useRef } from "react";
import { Upload, Search, Trash2, Download, Plus, X } from "lucide-react";
import { cn, formatBytes, formatDate, parseTags, DOCUMENT_CATEGORIES } from "@/lib/utils";

interface Document {
  id: number;
  title: string;
  category: string;
  tags: string;
  filePath: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  createdAt: string;
}

const MIME_ICONS: Record<string, string> = {
  "application/pdf": "📄",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "📝",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "📊",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "📋",
  "image/": "🖼️",
};

function getIcon(mime: string): string {
  for (const [key, val] of Object.entries(MIME_ICONS)) {
    if (mime.startsWith(key)) return val;
  }
  return "📁";
}

export default function DocumentsPage() {
  const [docs, setDocs] = useState<Document[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<{ title: string; category: string; tags: string }>({ title: "", category: DOCUMENT_CATEGORIES[0], tags: "" });

  async function fetchDocs() {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    const res = await fetch(`/api/documents?${params}`);
    setDocs(await res.json());
  }

  useEffect(() => { fetchDocs(); }, [q, category]);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file || !form.title) return;
    setLoading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("title", form.title);
    fd.append("category", form.category);
    fd.append("tags", JSON.stringify(form.tags.split(",").map(t => t.trim()).filter(Boolean)));
    await fetch("/api/documents", { method: "POST", body: fd });
    setForm({ title: "", category: DOCUMENT_CATEGORIES[0], tags: "" });
    if (fileRef.current) fileRef.current.value = "";
    setShowForm(false);
    setLoading(false);
    fetchDocs();
  }

  async function handleDelete(id: number) {
    if (!confirm("삭제하시겠습니까?")) return;
    await fetch(`/api/documents/${id}`, { method: "DELETE" });
    fetchDocs();
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">문서 관리</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-slate-700 transition-colors"
        >
          {showForm ? <X size={14} /> : <Plus size={14} />}
          {showForm ? "닫기" : "문서 등록"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleUpload} className="bg-white border rounded-xl p-5 mb-6 space-y-3">
          <h3 className="font-semibold text-sm text-gray-700">새 문서 등록</h3>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text" placeholder="제목 *" required value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              className="border rounded-lg px-3 py-2 text-sm col-span-2 focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
            <select
              value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            >
              {DOCUMENT_CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <input
              type="text" placeholder="태그 (쉼표로 구분)" value={form.tags}
              onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
              className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
            <input ref={fileRef} type="file" required
              className="border rounded-lg px-3 py-2 text-sm col-span-2 file:mr-3 file:border-0 file:bg-slate-100 file:text-slate-700 file:rounded file:px-2 file:py-1 file:text-xs"
            />
          </div>
          <button type="submit" disabled={loading}
            className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-slate-700 disabled:opacity-50"
          >
            <Upload size={14} /> {loading ? "업로드 중..." : "업로드"}
          </button>
        </form>
      )}

      <div className="flex gap-3 mb-4">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text" placeholder="제목, 태그 검색" value={q}
            onChange={e => setQ(e.target.value)}
            className="w-full border rounded-lg pl-8 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
          />
        </div>
        <select value={category} onChange={e => setCategory(e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
        >
          <option value="">전체 카테고리</option>
          {DOCUMENT_CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      <div className="bg-white border rounded-xl overflow-hidden">
        {docs.length === 0 ? (
          <div className="py-16 text-center text-gray-400 text-sm">등록된 문서가 없습니다.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">문서명</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">카테고리</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">태그</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">크기</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">등록일</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {docs.map(doc => (
                <tr key={doc.id} className="border-b last:border-0 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span>{getIcon(doc.mimeType)}</span>
                      <span className="font-medium">{doc.title}</span>
                      <span className="text-gray-400 text-xs">{doc.fileName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{doc.category}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {parseTags(doc.tags).map(tag => (
                        <span key={tag} className="bg-slate-100 text-slate-600 text-xs px-1.5 py-0.5 rounded">{tag}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{formatBytes(doc.fileSize)}</td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(doc.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <a href={doc.filePath} download={doc.fileName}
                        className="p-1.5 text-gray-400 hover:text-blue-600 transition-colors rounded"
                        title="다운로드"
                      >
                        <Download size={14} />
                      </a>
                      <button onClick={() => handleDelete(doc.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 transition-colors rounded"
                        title="삭제"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
