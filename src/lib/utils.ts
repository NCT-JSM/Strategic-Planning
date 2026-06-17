import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit" });
}

export function formatDateTime(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleString("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
}

export function parseTags(tags: string): string[] {
  try { return JSON.parse(tags); } catch { return []; }
}

export const PROJECT_STATUS = {
  PLANNED: { label: "준비", color: "bg-gray-100 text-gray-700" },
  IN_PROGRESS: { label: "진행중", color: "bg-blue-100 text-blue-700" },
  DONE: { label: "완료", color: "bg-green-100 text-green-700" },
  HOLD: { label: "보류", color: "bg-yellow-100 text-yellow-700" },
} as const;

export const SCHEDULE_CATEGORIES = ["보고", "회의", "외부행사", "마감", "기타"] as const;
export const REFERENCE_CATEGORIES = ["보고서", "뉴스", "법령/지침", "연구자료", "기타"] as const;
export const DOCUMENT_CATEGORIES = ["기획서", "보고서", "회의록", "참고자료", "기타"] as const;
