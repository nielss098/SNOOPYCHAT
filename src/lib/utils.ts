import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function formatRelativeTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return "agora";
  if (diffMin < 60) return `${diffMin}min atrás`;
  if (diffHour < 24) return `${diffHour}h atrás`;
  if (diffDay < 7) return `${diffDay}d atrás`;
  return formatDate(d);
}

export function generateGuestId(): string {
  return `guest_${crypto.randomUUID()}`;
}

export function getGuestIdFromStorage(): string {
  if (typeof window === "undefined") return "";
  let guestId = localStorage.getItem("snoopychat_guest_id");
  if (!guestId) {
    guestId = generateGuestId();
    localStorage.setItem("snoopychat_guest_id", guestId);
  }
  return guestId;
}

export function getGuestNameFromStorage(): string {
  if (typeof window === "undefined") return "Visitante";
  return localStorage.getItem("snoopychat_guest_name") || "Visitante";
}

export function setGuestNameInStorage(name: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("snoopychat_guest_name", name);
}

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.slice(0, length).trim() + "…";
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "").trim();
}
