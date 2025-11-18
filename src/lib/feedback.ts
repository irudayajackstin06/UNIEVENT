export interface Feedback {
  id: string;
  eventId: string;
  author?: string;
  email?: string;
  rating: number; // 1-5
  comment?: string;
  createdAt: string;
}

export interface Comment {
  id: string;
  eventId: string;
  author?: string;
  content: string;
  createdAt: string;
}

const FEEDBACK_KEY = "cehf_feedback";
const COMMENTS_KEY = "cehf_comments";

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch (e) {
    console.error("read storage", e);
    return null;
  }
}

function write<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error("write storage", e);
  }
}

function genId(prefix = "f") {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
}

export function getAllFeedback(): Feedback[] {
  return read<Feedback[]>(FEEDBACK_KEY) || [];
}

export function getFeedbackByEvent(eventId: string): Feedback[] {
  return getAllFeedback().filter((f) => f.eventId === eventId);
}

export function addFeedback(payload: {
  eventId: string;
  author?: string;
  email?: string;
  rating: number;
  comment?: string;
}): Feedback {
  const items = getAllFeedback();
  const fb: Feedback = {
    id: genId("fb"),
    eventId: payload.eventId,
    author: payload.author,
    email: payload.email,
    rating: Math.max(1, Math.min(5, Math.round(payload.rating))),
    comment: payload.comment,
    createdAt: new Date().toISOString(),
  };
  items.unshift(fb);
  write(FEEDBACK_KEY, items);
  return fb;
}

export function resetFeedback() {
  write(FEEDBACK_KEY, []);
  write(COMMENTS_KEY, []);
}

export function exportFeedbackCSV() {
  const items = getAllFeedback();
  const header = ["id", "eventId", "author", "email", "rating", "comment", "createdAt"];
  const rows = items.map((r) => [r.id, r.eventId, r.author || "", r.email || "", r.rating.toString(), (r.comment || "").replace(/\n/g, " "), r.createdAt]);
  const csv = [header, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  return { url, filename: `feedback_${Date.now()}.csv` };
}

export function exportFeedbackCSVForEvent(eventId: string) {
  const items = getFeedbackByEvent(eventId);
  const header = ["id", "eventId", "author", "email", "rating", "comment", "createdAt"];
  const rows = items.map((r) => [r.id, r.eventId, r.author || "", r.email || "", r.rating.toString(), (r.comment || "").replace(/\n/g, " "), r.createdAt]);
  const csv = [header, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  return { url, filename: `feedback_${eventId}_${Date.now()}.csv` };
}

/* Comments */
export function getCommentsByEvent(eventId: string): Comment[] {
  const all = read<Comment[]>(COMMENTS_KEY) || [];
  return all.filter((c) => c.eventId === eventId);
}

export function addComment(payload: { eventId: string; author?: string; content: string }): Comment {
  const all = read<Comment[]>(COMMENTS_KEY) || [];
  const c: Comment = {
    id: genId("c"),
    eventId: payload.eventId,
    author: payload.author,
    content: payload.content,
    createdAt: new Date().toISOString(),
  };
  all.unshift(c);
  write(COMMENTS_KEY, all);
  return c;
}
