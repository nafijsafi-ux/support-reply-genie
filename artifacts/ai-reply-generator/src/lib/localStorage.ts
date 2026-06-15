import { ReplyRequest, GeneratedReply } from "@workspace/api-client-react";

export interface HistoryEntry {
  id: string;
  timestamp: string;
  request: ReplyRequest;
  replies: GeneratedReply[];
}

const HISTORY_KEY = "reply-history";

export function getHistory(): HistoryEntry[] {
  try {
    const data = localStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

export function addHistoryEntry(entry: HistoryEntry) {
  const history = getHistory();
  history.unshift(entry);
  if (history.length > 50) {
    history.length = 50;
  }
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

export function clearHistory() {
  localStorage.removeItem(HISTORY_KEY);
}
