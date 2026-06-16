import { ReplyRequest, GeneratedReply } from "@workspace/api-client-react";

export interface HistoryEntry {
  id: string;
  timestamp: string;
  request: ReplyRequest;
  replies: GeneratedReply[];
}

export interface StarredReply {
  id: string;
  text: string;
  label: string;
  starredAt: string;
}

const HISTORY_KEY = "reply-history";
const STARRED_KEY = "starred_replies";

// ── History ──────────────────────────────────────
export function getHistory(): HistoryEntry[] {
  try {
    const data = localStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function addHistoryEntry(entry: HistoryEntry) {
  const history = getHistory();
  history.unshift(entry);
  if (history.length > 50) history.length = 50;
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

export function clearHistory() {
  localStorage.removeItem(HISTORY_KEY);
}

// ── Starred Replies ───────────────────────────────
export function getStarredReplies(): StarredReply[] {
  try {
    return JSON.parse(localStorage.getItem(STARRED_KEY) || "[]");
  } catch {
    return [];
  }
}

export function isReplyStarred(id: string): boolean {
  return getStarredReplies().some(r => r.id === id);
}

export function toggleReplyStarred(
  id: string,
  text: string,
  label: string
): boolean {
  const starred = getStarredReplies();
  const index = starred.findIndex(r => r.id === id);
  if (index > -1) {
    starred.splice(index, 1);
    localStorage.setItem(STARRED_KEY, JSON.stringify(starred));
    return false;
  } else {
    starred.push({ id, text, label, starredAt: new Date().toISOString() });
    localStorage.setItem(STARRED_KEY, JSON.stringify(starred));
    return true;
  }
}

export function clearStarredReplies() {
  localStorage.removeItem(STARRED_KEY);
}

// ── CSV Export ────────────────────────────────────
export function exportToCSV() {
  const history = getHistory();
  if (history.length === 0) return;

  const headers = [
    "Date", "Business Name", "Message Type",
    "Tone", "Customer Message", "Reply 1", "Reply 2", "Reply 3"
  ];

  const rows = history.map(entry => [
    new Date(entry.timestamp).toLocaleString(),
    entry.request.businessName,
    entry.request.messageType,
    entry.request.tone,
    entry.request.customerMessage,
    entry.replies[0]?.text || "",
    entry.replies[1]?.text || "",
    entry.replies[2]?.text || "",
  ]);

  const csv = [headers, ...rows]
    .map(row =>
      row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `replies-${new Date().toISOString().split("T")[0]}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}