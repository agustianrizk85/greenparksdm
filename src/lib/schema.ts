// Reference constants, field schemas (CRUD forms/columns) and helpers — ported
// from the original sdm design (data.jsx + fields.jsx).

import type { FieldDef, NavGroup, Rec } from "../types";

/* ---- reference constants ---- */
export const STATUS = ["Hijau", "Kuning", "Merah", "Merah Strategis"];
export const DEPTS = ["Perencanaan", "Teknik", "Marketing", "Sales", "Keuangan", "SDM & Legal", "Pengadaan Tanah", "KPR", "AI"];
export const BANKS = ["BSI", "BTN Syariah", "BJB Syariah", "Bank Lain"];
export const PKS_STATE = ["Ready", "On Process", "Belum", "Overdue"];
export const RISK_LEVEL = ["Kuning", "Merah", "Merah Strategis"];
export const TIPE = ["Landed House", "Cluster", "Apartment", "Ruko"];

export const COLLECTIONS = [
  "projects", "units", "bpn", "pbg", "pks", "documents",
  "risks", "bottlenecks", "escalations", "evidence", "actions", "daily", "weekly",
];

/** Finance pill tone for a free-form status/level string. */
export function tone(status: string): string {
  switch (status) {
    case "Hijau":
    case "Ready":
    case "Selesai":
    case "Issued":
    case "Lolos":
    case "Valid":
      return "green";
    case "Kuning":
    case "On Process":
    case "On Progress":
    case "Proses":
    case "Tertahan":
    case "Submitted":
      return "yellow";
    case "Merah":
    case "Open":
    case "Overdue":
    case "Terkendala":
      return "red";
    case "Merah Strategis":
      return "crisis";
    case "Belum":
    case "Draft":
      return "neutral";
    default:
      return "neutral";
  }
}

/* ---- helpers ---- */
export const rupiah = (n: number): string =>
  n
    ? "Rp " +
      (n >= 1e9 ? (n / 1e9).toFixed(1).replace(".0", "") + " M" : n >= 1e6 ? (n / 1e6).toFixed(0) + " jt" : n.toLocaleString("id-ID"))
    : "Rp 0";

export const fdate = (s: string): string => {
  if (!s) return "—";
  const d = new Date(s);
  return isNaN(d.getTime()) ? s : d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "2-digit" });
};

/* ---- sidebar navigation (grouped) ---- */
export const NAV: NavGroup[] = [
  {
    group: "Kendali",
    items: [
      { id: "dashboard", label: "CEO War Room", icon: "dash" },
      { id: "projects", label: "Master Proyek", icon: "layers" },
      { id: "process", label: "Proses BPN & PBG", icon: "flow" },
    ],
  },
  {
    group: "Status Legal & Permit",
    items: [
      { id: "documents", label: "Document Completeness", icon: "doc" },
      { id: "pks", label: "PKS Bank Readiness", icon: "bank" },
      { id: "units", label: "Legal Unit", icon: "grid" },
    ],
  },
  {
    group: "Register & Eskalasi",
    items: [
      { id: "risks", label: "Risk Register", icon: "risk" },
      { id: "bottlenecks", label: "Bottleneck Register", icon: "alert" },
      { id: "escalations", label: "Escalation Log", icon: "escal" },
      { id: "evidence", label: "Evidence Log", icon: "evidence" },
    ],
  },
  {
    group: "Operasional",
    items: [
      { id: "daily", label: "Daily Update", icon: "calendar" },
      { id: "weekly", label: "Weekly Issue Log", icon: "calendar" },
      { id: "actions", label: "Action Plan & PIC", icon: "target" },
    ],
  },
];

/** Display title per route. */
export const TITLES: Record<string, string> = {
  dashboard: "CEO Legal-Permit War Room",
  projects: "Master Proyek",
  process: "Proses BPN & PBG",
  documents: "Document Completeness",
  pks: "PKS Bank Readiness",
  units: "Legal Unit",
  risks: "Risk Register",
  bottlenecks: "Bottleneck Register",
  escalations: "Escalation Log",
  evidence: "Evidence Log",
  daily: "Daily Update",
  weekly: "Weekly Issue Log",
  actions: "Action Plan & PIC",
};

const projectField = (): FieldDef => ({
  key: "projectId",
  label: "Proyek",
  type: "project",
  required: true,
  tip: "Proyek terkait.",
  why: "Setiap data legal ditautkan ke proyek agar dampak bisnis terlacak.",
});

/* ---- field schemas per collection (drives forms + table columns) ---- */
export const SCHEMAS: Record<string, FieldDef[]> = {
  projects: [
    { key: "code", label: "Kode", type: "text", required: true, placeholder: "ZHL" },
    { key: "name", label: "Nama Proyek", type: "text", required: true, placeholder: "Z Hauz Limo" },
    { key: "lokasi", label: "Lokasi", type: "text", placeholder: "Limo, Depok" },
    { key: "tipe", label: "Tipe", type: "select", options: TIPE },
    { key: "totalUnit", label: "Total Unit", type: "number" },
    { key: "terjual", label: "Terjual", type: "number" },
    { key: "legalProject", label: "Legal Project", type: "text", placeholder: "DD clear" },
    { key: "legalProjectStatus", label: "Warna Legal Project", type: "select", options: STATUS },
    { key: "legalOutputScheme", label: "Skema Output Legal", type: "text", placeholder: "HGB Induk" },
    { key: "status", label: "Status Proyek", type: "select", required: true, options: STATUS },
    { key: "pic", label: "PIC", type: "text", placeholder: "Legal Officer" },
    { key: "nextAction", label: "Next Action", type: "text" },
    { key: "deadline", label: "Deadline", type: "date" },
    { key: "bookingRisk", label: "Booking at-Risk", type: "number" },
    { key: "akadRisk", label: "Akad at-Risk", type: "number" },
    { key: "cashInRisk", label: "Cash-in at-Risk (Rp)", type: "number" },
    { key: "agingMax", label: "Aging Max (hari)", type: "number" },
    { key: "notes", label: "Catatan", type: "textarea" },
  ],
  units: [
    projectField(),
    { key: "blok", label: "Blok / Kavling", type: "text", required: true, placeholder: "A1-A12" },
    { key: "jumlah", label: "Jumlah Unit", type: "number" },
    { key: "status", label: "Status Unit", type: "select", required: true, options: ["Belum Pecah", "Peta Bidang", "Pemecahan", "Verifikasi", "Akad-Ready", "KPR-Ready"] },
    { key: "legalStatus", label: "Warna Legal Unit", type: "select", required: true, options: STATUS },
    { key: "note", label: "Catatan", type: "textarea" },
  ],
  pks: [
    projectField(),
    { key: "bank", label: "Bank Mitra", type: "select", required: true, options: BANKS },
    { key: "state", label: "Status PKS", type: "select", required: true, options: PKS_STATE },
    { key: "sla", label: "SLA (hari)", type: "number" },
    { key: "aging", label: "Aging (hari)", type: "number" },
    { key: "note", label: "Catatan", type: "textarea" },
  ],
  documents: [
    projectField(),
    { key: "nama", label: "Nama Dokumen", type: "text", required: true, placeholder: "Legal Pack Bank (BSI)" },
    { key: "kategori", label: "Kategori", type: "select", options: ["Legal", "Permit", "KPR", "Akad", "Arsip", "Lingkungan"] },
    { key: "lengkap", label: "Kelengkapan (%)", type: "number", required: true, placeholder: "0-100" },
    { key: "status", label: "Warna Status", type: "select", required: true, options: STATUS },
    { key: "note", label: "Catatan", type: "textarea" },
  ],
  risks: [
    projectField(),
    { key: "risiko", label: "Risiko", type: "text", required: true, placeholder: "PBG belum submit" },
    { key: "penyebab", label: "Penyebab", type: "text" },
    { key: "dampak", label: "Dampak Bisnis", type: "text" },
    { key: "level", label: "Level", type: "select", required: true, options: RISK_LEVEL },
    { key: "earlyWarning", label: "Early Warning", type: "text" },
    { key: "mitigasi", label: "Mitigasi", type: "text" },
    { key: "owner", label: "Owner", type: "text", required: true },
  ],
  bottlenecks: [
    projectField(),
    { key: "bottleneck", label: "Bottleneck", type: "text", required: true },
    { key: "stage", label: "Tahap", type: "text" },
    { key: "sejak", label: "Tertahan Sejak", type: "date" },
    { key: "pic", label: "PIC", type: "text", required: true },
    { key: "status", label: "Warna", type: "select", required: true, options: STATUS },
  ],
  escalations: [
    projectField(),
    { key: "issue", label: "Issue", type: "text", required: true },
    { key: "level", label: "Level", type: "select", required: true, options: RISK_LEVEL },
    { key: "escalatedTo", label: "Dieskalasi ke", type: "select", required: true, options: ["Kadep SDM & Legal", "Dirops", "CEO"] },
    { key: "tanggal", label: "Tanggal Eskalasi", type: "date" },
    { key: "keputusan", label: "Keputusan / Action", type: "textarea" },
    { key: "status", label: "Status", type: "select", required: true, options: ["Open", "On Progress", "Selesai"] },
  ],
  evidence: [
    projectField(),
    { key: "jenis", label: "Jenis Status", type: "text", required: true },
    { key: "deskripsi", label: "Deskripsi Bukti", type: "text", required: true },
    { key: "tanggal", label: "Tanggal", type: "date" },
    { key: "link", label: "Link / Lokasi Arsip", type: "text", placeholder: "drive://legal/..." },
    { key: "valid", label: "Valid?", type: "select", options: [{ value: "true", label: "Valid" }, { value: "false", label: "Belum tervalidasi" }] },
  ],
  actions: [
    projectField(),
    { key: "action", label: "Tindakan 7 Hari", type: "text", required: true },
    { key: "pic", label: "PIC", type: "text", required: true },
    { key: "deadline", label: "Deadline", type: "date", required: true },
    { key: "week", label: "Minggu", type: "text", placeholder: "W1 Juni" },
    { key: "status", label: "Status", type: "select", required: true, options: ["Open", "On Progress", "Selesai"] },
  ],
  daily: [
    { key: "tanggal", label: "Tanggal", type: "date", required: true },
    projectField(),
    { key: "stage", label: "Stage", type: "text" },
    { key: "statusKemarin", label: "Status Kemarin", type: "text" },
    { key: "updateHariIni", label: "Update Hari Ini", type: "text", required: true },
    { key: "evidence", label: "Evidence Baru", type: "text" },
    { key: "issue", label: "Issue", type: "text" },
    { key: "status", label: "Warna", type: "select", required: true, options: STATUS },
    { key: "pic", label: "PIC", type: "text" },
    { key: "nextAction", label: "Next Action", type: "text" },
    { key: "deadline", label: "Deadline", type: "date" },
  ],
  weekly: [
    { key: "week", label: "Minggu", type: "text", required: true, placeholder: "W1 Juni" },
    projectField(),
    { key: "issue", label: "Issue", type: "text", required: true },
    { key: "dampak", label: "Dampak", type: "text" },
    { key: "level", label: "Level", type: "select", required: true, options: RISK_LEVEL },
    { key: "rootCause", label: "Root Cause", type: "text" },
    { key: "pic", label: "PIC", type: "text", required: true },
    { key: "action", label: "Action 7 Hari", type: "text" },
    { key: "deadline", label: "Deadline", type: "date" },
    { key: "eskalasi", label: "Eskalasi", type: "text" },
    { key: "status", label: "Status Akhir", type: "select", required: true, options: ["Open", "On Progress", "Selesai"] },
  ],
};

/** Keys treated as status badges when rendering table cells. */
export const STATUS_KEYS = new Set(["status", "level", "legalStatus", "legalProjectStatus", "state"]);
/** Keys treated as dates. */
export const DATE_KEYS = new Set(["deadline", "tanggal", "sejak"]);

/** Render a cell value to a display string (non-badge, non-date). */
export function cellText(key: string, value: any, projects: Rec[]): string {
  if (value == null || value === "") return "—";
  if (key === "projectId") {
    const p = projects.find((x) => x.id === value);
    return p ? p.code || p.name : String(value);
  }
  if (key === "cashInRisk") return rupiah(Number(value));
  if (key === "valid") return value === true || value === "true" ? "Valid" : "Belum";
  if (key === "lengkap") return value + "%";
  return String(value);
}
