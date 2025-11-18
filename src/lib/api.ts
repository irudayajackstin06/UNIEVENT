// Frontend API client for Express backend
// Requires VITE_API_BASE_URL environment variable to be set
// Implements JWT authentication via Authorization header

const API_BASE = import.meta.env.VITE_API_BASE_URL as string;

if (!API_BASE) {
  throw new Error("VITE_API_BASE_URL environment variable is not set");
}

/**
 * Get JWT token from localStorage
 */
function getToken(): string | null {
  try {
    return localStorage.getItem("authToken");
  } catch {
    return null;
  }
}

/**
 * Fetch with JWT token in Authorization header
 */
async function fetchJson<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const url = API_BASE + path;
  const start = Date.now();
  console.debug(`[api] Request -> ${options?.method || 'GET'} ${url}`);
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options?.headers || {}),
  };

  const token = getToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: "include",
  });

  const duration = Date.now() - start;
  console.debug(`[api] Response <- ${res.status} ${res.statusText} ${options?.method || 'GET'} ${url} (${duration}ms)`);

  if (!res.ok) {
    const text = await res.text().catch(() => "");

    // If unauthorized, clear token and redirect to login
    if (res.status === 401) {
      localStorage.removeItem("authToken");
      window.location.href = "/login";
    }

    const errMsg = `Request to ${url} failed: ${res.status} ${res.statusText} ${text}`;
    console.error(`[api] Error <- ${errMsg}`);
    throw new Error(errMsg);
  }
  // Defensive JSON parse: some endpoints may return empty body
  try {
    const text = await res.text();
    if (!text) return {} as unknown as T;
    return JSON.parse(text) as T;
  } catch (e) {
    console.warn(`[api] Warning: failed to parse JSON from ${url}:`, e);
    return {} as unknown as T;
  }
}

export type EventItem = {
  id: string;
  title: string;
  description: string;
  image: string;
  date: string;
  time: string;
  location: string;
  category: string;
  college?: string;
  attendees: number;
  maxAttendees: number;
  organizer: string;
  requirements?: string[];
  tags: string[];
  status?: string;
  [k: string]: any;
};

export type StatItem = {
  title: string;
  value: number;
  icon?: any;
  sparklineData?: number[];
};

function normalizeEvent(r: any): EventItem {
  return {
    id: String(r.id ?? r._id ?? ""),
    title: String(r.title ?? r.name ?? "Untitled Event"),
    description: String(r.description ?? ""),
    image: String(r.image ?? ""),
    date: String(r.date ?? ""),
    time: String(r.time ?? r.startTime ?? ""),
    location: String(r.location ?? r.venue ?? ""),
    category: String(r.category ?? ""),
    college: r.college ?? r.collegeName ?? "",
    attendees: Number(r.attendees ?? r.currentParticipants ?? 0),
    maxAttendees: Number(r.maxAttendees ?? r.maxParticipants ?? 0),
    organizer: String(r.organizer ?? ""),
    requirements: Array.isArray(r.requirements) ? r.requirements : [],
    tags: Array.isArray(r.tags) ? r.tags : [],
    status: r.status ?? "",
    ...r,
  } as EventItem;
}

// Get all approved events
export async function getEvents(): Promise<EventItem[]> {
  const raw = await fetchJson<any>("/events");
  const arr = Array.isArray(raw) ? raw : raw?.data ?? [];
  return (arr || []).map(normalizeEvent);
}

// Get single event
export async function getEvent(id: string | number): Promise<EventItem> {
  return fetchJson<EventItem>(`/events/${id}`);
}

// Get all events for admin
export async function getAdminEvents(): Promise<EventItem[]> {
  // backend route is /api/events/admin/all
  const raw = await fetchJson<any>("/events/admin/all");
  const arr = Array.isArray(raw) ? raw : raw?.data ?? [];
  return (arr || []).map(normalizeEvent);
}

// Create event
export async function createEvent(
  payload: Partial<EventItem> & { organizer?: string }
): Promise<EventItem> {
  const res = await fetch(API_BASE + "/events", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken() || ""}`,
    },
    credentials: "include",
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    // try to parse server message
    let msg = `Failed to create event: ${res.status} ${res.statusText}`;
    try {
      const body = await res.json();
      if (body && body.message) msg = String(body.message);
      else if (body && body.errors) msg = JSON.stringify(body.errors);
    } catch (e) {
      /* ignore parse errors */
    }
    throw new Error(msg);
  }
  // Defensive parse: server may return empty body
  let createdBody: any = null;
  try {
    const text = await res.text();
    createdBody = text ? JSON.parse(text) : null;
  } catch (e) {
    // If parse fails, keep createdBody as null
    console.warn('createEvent: failed to parse response JSON', e);
    createdBody = null;
  }
  const eventData = createdBody?.data ?? createdBody ?? (await res.json().catch(() => null));
  if (!eventData) {
    // If server returned no JSON, return a best-effort normalize using empty object
    return normalizeEvent({ id: '', title: '', description: '', image: '', date: '', time: '', location: '', category: '' });
  }
  return normalizeEvent(eventData);
}

// Delete event
export async function deleteEvent(eventId: string): Promise<void> {
  const res = await fetch(API_BASE + `/events/${eventId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${getToken() || ""}`,
    },
    credentials: "include",
  });
  if (!res.ok) throw new Error("Failed to delete event");
}

// Admin approval
export async function adminApproveEvent(eventId: string): Promise<void> {
  if (!eventId) throw new Error('Invalid event id');
  const res = await fetch(API_BASE + `/events/${eventId}/approve`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken() || ""}`,
    },
    credentials: "include",
    body: JSON.stringify({}),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    let msg = `Failed to approve event: ${res.status} ${res.statusText}`;
    try { const body = text ? JSON.parse(text) : null; if (body?.message) msg = body.message; } catch (e) {}
    throw new Error(msg);
  }
}

// Superadmin approval
export async function superAdminApproveEvent(eventId: string): Promise<void> {
  const res = await fetch(API_BASE + `/events/${eventId}/superadmin-approve`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken() || ""}`,
    },
    credentials: "include",
    body: JSON.stringify({}),
  });
  if (!res.ok) throw new Error("Failed to approve event");
}

// Get approvals
export async function getApprovals(): Promise<any[]> {
  const raw = await fetchJson<any>("/approvals");
  const arr = Array.isArray(raw) ? raw : raw?.data ?? [];
  // Normalize snake_case DB fields to camelCase for frontend
  return (arr || []).map((r: any) => {
    const base = {
      id: r.id || r.ID || null,
      eventId: r.event_id ?? r.eventId ?? null,
      type: r.type ?? null,
      name: r.name ?? null,
      submittedBy: r.submitted_by ?? r.submittedBy ?? null,
      sourceType: r.source_type ?? r.sourceType ?? null,
      status: r.status ?? null,
      level: r.level ?? null,
      comments: r.comments ?? null,
      reviewedBy: r.reviewed_by ?? r.reviewedBy ?? null,
      createdAt: r.created_at ?? r.createdAt ?? null,
      updatedAt: r.updated_at ?? r.updatedAt ?? null,
      // include raw for fallback
      _raw: r
    } as any;

    // If comments is JSON (we store registration/student info there), try to parse
    if (base.comments && typeof base.comments === 'string') {
      try {
        const c = JSON.parse(base.comments);
        // canonicalize common registration fields into the approval object
        if (c.student_email) base.studentEmail = c.student_email;
        if (c.student_name) base.studentName = c.student_name;
        if (c.department) base.dept = c.department;
        if (c.year) base.year = c.year;
        if (c.registration_id) base.registrationId = c.registration_id;
      } catch (e) {
        // not JSON, ignore
      }
    }

    // set common fallbacks used by admin UI
    base.student = base.studentName ?? base.studentEmail ?? base.name ?? null;
    if (!base.studentName && base.name && base.name.includes('@')) {
      // name field sometimes holds email; leave studentName empty
    }

    return base;
  });
}

// Update approval
export async function updateApproval(
  id: string,
  payload: { status: string; type: string }
): Promise<void> {
  const res = await fetch(API_BASE + `/approvals/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken() || ""}`,
    },
    credentials: "include",
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to update approval");
}

// Registration interface
export interface RegistrationPayload {
  eventId: string;
  student: string;
  studentEmail?: string;
  dept?: string;
  year?: string;
  status?: string;
  time?: string;
  requirements?: string[];
}

// Register for event
export async function createRegistration(
  payload: RegistrationPayload
): Promise<{ ok: boolean; message?: string }> {
  // Backend expects snake_case field names: event_id, student_email, department, year
  const body = {
    event_id: (payload as any).eventId ?? (payload as any).event_id ?? "",
    student_email: (payload as any).studentEmail ?? (payload as any).student_email ?? payload.student ?? "",
    department: (payload as any).dept ?? (payload as any).department ?? undefined,
    year: payload.year ?? undefined,
  } as any;

  const res = await fetch(API_BASE + "/registrations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken() || ""}`,
    },
    credentials: "include",
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    // try to parse JSON error body for better messages
    const text = await res.text().catch(() => "");
    try {
      const parsed = text ? JSON.parse(text) : null;
      const message = parsed?.message ?? (parsed?.errors ? JSON.stringify(parsed.errors) : text);
      return { ok: false, message };
    } catch (e) {
      return { ok: false, message: text };
    }
  }
  return { ok: true };
}

// Get stats
export async function getStats(): Promise<StatItem[]> {
  const raw = await fetchJson<any>("/stats/dashboard");
  return Array.isArray(raw) ? raw : raw?.data ?? [];
}

// Get recommendations
export async function getRecommendations(): Promise<EventItem[]> {
  const raw = await fetchJson<any>("/events?recommended=true");
  const arr = Array.isArray(raw) ? raw : raw?.data ?? [];
  return (arr || []).map(normalizeEvent);
}

// Reset approvals (no-op for backend)
export function resetApprovals(): void {
  // No-op for backend API
}

export default {
  getEvents,
  getEvent,
  getAdminEvents,
  getStats,
  getRecommendations,
  createEvent,
  adminApproveEvent,
  superAdminApproveEvent,
  createRegistration,
  getApprovals,
  updateApproval,
  resetApprovals,
  deleteEvent,
};
