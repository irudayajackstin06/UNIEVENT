export type Registration = {
  id: number;
  event: string;
  eventId?: number;
  student: string;
  dept?: string;
  year?: string;
  time?: string;
  status: "Pending" | "Approved" | "Rejected";
};

export type Approval = {
  id: string;
  sourceType: "Registration" | "Event" | "Admin" | string;
  sourceId?: number | string; // link back to registration id when applicable
  type?: 'event_create' | 'registration' | 'admin' | string; // type of approval needed
  eventId?: string; // for event approvals
  name?: string;
  submittedBy?: string;
  // some code uses `date`, some uses `createdAt` — include both and prefer `createdAt`
  date?: string; // legacy
  createdAt?: string; // ISO timestamp when approval was created
  // keep status loose to accommodate different sources
  status: string;
  level?: 'admin' | 'superadmin' | string; // approval level required
};

const REG_KEY = "ceh_registrations_v1";
const APPR_KEY = "ceh_approvals_v1";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write(key: string, v: any) {
  localStorage.setItem(key, JSON.stringify(v));
}

// Seed default registrations if empty
function seedIfEmpty() {
  const regs = read<Registration[]>(REG_KEY, []);
  if (regs.length === 0) {
    const seed: Registration[] = [
      { id: 1, eventId: 1, event: "Inter-College Hackathon 2024", student: "john.doe@example.edu", dept: "CS", year: "3rd", time: "2h ago", status: "Approved" },
      { id: 2, eventId: 2, event: "Cultural Fest - Harmony 2024", student: "alice.lee@example.edu", dept: "Arts", year: "2nd", time: "1d ago", status: "Pending" },
    ];
    write(REG_KEY, seed);
  }

  const apr = read<Approval[]>(APPR_KEY, []);
  if (apr.length === 0) {
    write(APPR_KEY, []);
  }
}

seedIfEmpty();

export function getRegistrations(): Registration[] {
  return read<Registration[]>(REG_KEY, []);
}

export function getRegistrationsByStudent(email: string): Registration[] {
  return getRegistrations().filter(r => r.student.toLowerCase() === email.toLowerCase());
}

export function addRegistration(payload: Omit<Registration, 'id' | 'status'> & { status?: Registration['status'] }): { ok: boolean; id?: number; message?: string } {
  const regs = getRegistrations();
  // prevent duplicate registration for same student/event combination; prefer eventId when provided
  const exists = regs.find(r => (
    (payload.eventId && r.eventId === payload.eventId) || (!payload.eventId && r.event === payload.event)
  ) && r.student.toLowerCase() === payload.student.toLowerCase());
  if (exists) {
    return { ok: false, message: 'Already registered for this event' };
  }

  const nextId = regs.length ? Math.max(...regs.map(r => r.id)) + 1 : 1;
  const newReg: Registration = {
    id: nextId,
    event: payload.event,
    eventId: (payload as any).eventId,
    student: payload.student,
    dept: payload.dept,
    year: payload.year,
    time: payload.time ?? new Date().toISOString(),
    status: payload.status ?? 'Pending',
  };
  regs.unshift(newReg);
  write(REG_KEY, regs);

  // also create an approval record for admin/superadmin to review
  const approvals = getApprovals();
    const nextApprId = approvals.length ? String(Math.max(...approvals.map(a => Number(a.id) || 0)) + 1) : String(Date.now());
  approvals.unshift({
    id: nextApprId,
    sourceType: 'Registration',
    sourceId: newReg.id,
    name: newReg.event,
    submittedBy: newReg.student,
    createdAt: new Date().toISOString(),
    status: 'pending',
  });
  write(APPR_KEY, approvals);

  return { ok: true, id: nextId };
}

export function updateRegistrationStatus(id: number, status: Registration["status"]) {
  const regs = getRegistrations();
  const updated = regs.map(r => r.id === id ? { ...r, status } : r);
  write(REG_KEY, updated);

  // create an approval record for register actions
  const approvals = getApprovals();
  const reg = regs.find(r => r.id === id);
  const nextId = approvals.length ? String(Math.max(...approvals.map(a => Number(a.id) || 0)) + 1) : String(Date.now());
  if (reg) {
    approvals.unshift({
      id: nextId,
      sourceType: "Registration",
      sourceId: id,
      name: reg.event,
      submittedBy: reg.student,
      createdAt: new Date().toISOString(),
      status: status === "Approved" ? "approved" : status === "Rejected" ? "rejected" : "pending",
    });
    write(APPR_KEY, approvals);
  }
}

export function getApprovals(): Approval[] {
  const items = read<Approval[]>(APPR_KEY, []);
  return items.sort((a,b) => {
    const da = (b.createdAt || b.date || '') as string;
    const db = (a.createdAt || a.date || '') as string;
    return da.localeCompare(db);
  });
}

export function updateApprovalStatus(approvalId: string, status: Approval["status"]) {
  const approvals = read<Approval[]>(APPR_KEY, []);
  const updated = approvals.map(a => String(a.id) === String(approvalId) ? { ...a, status } : a);
  write(APPR_KEY, updated);

  // if this approval links to a registration, update registration status too
  const appr = approvals.find(a => String(a.id) === String(approvalId));
  if (appr && appr.sourceType === "Registration" && typeof appr.sourceId === "number") {
    // keep registration status in sync
    const regs = getRegistrations();
    const newRegs = regs.map(r => r.id === appr.sourceId ? { ...r, status: status === "Approved" ? "Approved" : status === "Rejected" ? "Rejected" : r.status } : r);
    write(REG_KEY, newRegs);
  }
}

export function exportRegistrationsCSV() {
  const regs = getRegistrations();
  if (!regs.length) return null;
  const headers = ["id","event","student","dept","year","time","status"];
  const rows = regs.map(r => headers.map(h => JSON.stringify((r as any)[h] ?? "")).join(","));
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  return { url, name: `registrations-${new Date().toISOString()}.csv` };
}

export function resetApprovals() {
  write(APPR_KEY, []);
}
