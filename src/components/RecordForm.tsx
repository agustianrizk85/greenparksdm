import { useState } from "react";
import type { FieldDef, Rec } from "../types";
import { Modal } from "./ui";

/** Generic create/edit form driven by a collection's field schema. */
export function RecordForm({
  title,
  schema,
  initial,
  projects,
  onSave,
  onClose,
}: {
  title: string;
  schema: FieldDef[];
  initial: Rec | null;
  projects: Rec[];
  onSave: (values: Rec) => Promise<void>;
  onClose: () => void;
}) {
  const [values, setValues] = useState<Rec>(() => ({ ...(initial ?? {}) }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = (key: string, v: any) => setValues((prev) => ({ ...prev, [key]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    for (const f of schema) {
      if (f.required && (values[f.key] == null || values[f.key] === "")) {
        setError(`Wajib diisi: ${f.label}`);
        return;
      }
    }
    setBusy(true);
    setError("");
    // coerce numbers
    const out: Rec = { ...values };
    for (const f of schema) {
      if (f.type === "number" && out[f.key] !== undefined && out[f.key] !== "") out[f.key] = Number(out[f.key]);
      if (f.key === "valid") out[f.key] = out[f.key] === "true" || out[f.key] === true;
    }
    try {
      await onSave(out);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setBusy(false);
    }
  };

  return (
    <Modal
      title={(initial ? "Edit · " : "Tambah · ") + title}
      sub={initial ? "Ubah data lalu simpan" : "Isi data baru lalu simpan"}
      onClose={onClose}
      footer={
        <>
          <button className="adm-btn ghost" type="button" onClick={onClose}>
            Batal
          </button>
          <button className="adm-btn primary" type="submit" form="rec-form" disabled={busy}>
            {busy ? "Menyimpan…" : "Simpan"}
          </button>
        </>
      }
    >
      <form id="rec-form" className="adm-grid" onSubmit={submit}>
        {schema.map((f) => {
          const val = values[f.key] ?? "";
          const full = f.type === "textarea";
          return (
            <div className={"adm-field" + (full ? " full" : "")} key={f.key}>
              <span title={f.why}>
                {f.label}
                {f.required ? " *" : ""}
              </span>
              {f.type === "textarea" ? (
                <textarea rows={2} value={val} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} />
              ) : f.type === "select" ? (
                <select value={String(val)} onChange={(e) => set(f.key, e.target.value)}>
                  <option value="">— pilih —</option>
                  {(f.options ?? []).map((o) =>
                    typeof o === "string" ? (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ) : (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ),
                  )}
                </select>
              ) : f.type === "project" ? (
                <select value={String(val)} onChange={(e) => set(f.key, e.target.value)}>
                  <option value="">— pilih proyek —</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} — {p.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"}
                  value={val}
                  placeholder={f.placeholder}
                  onChange={(e) => set(f.key, e.target.value)}
                />
              )}
            </div>
          );
        })}
        {error && <div className="adm-error full">{error}</div>}
      </form>
    </Modal>
  );
}
