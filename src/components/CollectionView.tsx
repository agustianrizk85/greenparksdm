import { useState } from "react";
import type { Rec } from "../types";
import { cellText, DATE_KEYS, fdate, SCHEMAS, STATUS_KEYS, TITLES } from "../lib/schema";
import { downloadXlsx } from "../lib/xlsx";
import type { Cell } from "../lib/xlsx";
import { Badge } from "./ui";
import { Icon } from "./Icon";
import { RecordForm } from "./RecordForm";

/** Generic CRUD table for any collection, finance Master-Data style. */
export function CollectionView({
  collection,
  db,
  isAdmin,
  onCreate,
  onUpdate,
  onDelete,
  goProject,
}: {
  collection: string;
  db: Record<string, Rec[]>;
  isAdmin: boolean;
  onCreate: (col: string, rec: Rec) => Promise<void>;
  onUpdate: (col: string, id: string, patch: Rec) => Promise<void>;
  onDelete: (col: string, id: string) => Promise<void>;
  goProject?: (id: string) => void;
}) {
  const schema = SCHEMAS[collection] ?? [];
  const rows = db[collection] ?? [];
  const projects = db.projects ?? [];
  const [editing, setEditing] = useState<Rec | null | undefined>(undefined); // undefined=closed, null=new

  const save = async (values: Rec) => {
    if (values.id) await onUpdate(collection, values.id, values);
    else await onCreate(collection, values);
    setEditing(undefined);
  };

  const del = async (r: Rec) => {
    if (window.confirm(`Hapus data ini? Tindakan tidak bisa dibatalkan.`)) await onDelete(collection, r.id);
  };

  /** Map a record field to an Excel cell (numbers stay numeric). */
  const exportCell = (f: (typeof schema)[number], r: Rec): Cell => {
    const v = r[f.key];
    if (v === null || v === undefined || v === "") return "";
    if (f.key === "projectId") {
      const p = projects.find((x) => x.id === v);
      return p ? p.code || p.name : String(v);
    }
    if (DATE_KEYS.has(f.key)) return fdate(v as string);
    if (f.key === "valid") return v === true || v === "true" ? "Valid" : "Belum";
    if (f.type === "number") return Number(v);
    return String(v);
  };

  const onExport = () => {
    const title = TITLES[collection] ?? collection;
    const columns = schema.map((f) => f.label);
    const data: Cell[][] = rows.map((r) => schema.map((f) => exportCell(f, r)));
    downloadXlsx(`SDM-${title}`, columns, data, title.slice(0, 31));
  };

  return (
    <div className="adm-section">
      <div className="adm-section-h">
        <h2>{TITLES[collection] ?? collection}</h2>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span className="adm-count">{rows.length} data</span>
          <button className="adm-btn ghost" onClick={onExport} disabled={rows.length === 0} title="Unduh sebagai file Excel (.xlsx)">
            <Icon name="grid" size={15} /> Excel
          </button>
          {isAdmin && (
            <button className="adm-btn primary" onClick={() => setEditing(null)}>
              <Icon name="plus" size={15} /> Tambah
            </button>
          )}
        </div>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              {schema.map((f) => (
                <th key={f.key}>{f.label}</th>
              ))}
              {isAdmin && <th className="adm-actions-col">Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={schema.length + (isAdmin ? 1 : 0)} style={{ textAlign: "center", color: "var(--ink-3)", padding: 24 }}>
                  Belum ada data.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id}>
                  {schema.map((f) => (
                    <td key={f.key}>
                      {STATUS_KEYS.has(f.key) ? (
                        <Badge status={String(r[f.key] ?? "")} />
                      ) : DATE_KEYS.has(f.key) ? (
                        fdate(r[f.key])
                      ) : f.key === "projectId" && goProject ? (
                        <button className="proj-link" onClick={() => goProject(r[f.key])}>
                          {cellText(f.key, r[f.key], projects)}
                        </button>
                      ) : (
                        cellText(f.key, r[f.key], projects)
                      )}
                    </td>
                  ))}
                  {isAdmin && (
                    <td className="adm-actions-col">
                      <button className="adm-link" onClick={() => setEditing(r)}>
                        Edit
                      </button>
                      <button className="adm-link danger" onClick={() => del(r)}>
                        Hapus
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editing !== undefined && (
        <RecordForm
          title={TITLES[collection] ?? collection}
          schema={schema}
          initial={editing}
          projects={projects}
          onSave={save}
          onClose={() => setEditing(undefined)}
        />
      )}
    </div>
  );
}
