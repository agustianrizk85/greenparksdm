import type { Rec } from "../types";
import { rupiah } from "../lib/schema";
import { Badge, Aging, Panel } from "./ui";
import { Icon } from "./Icon";

function StageList({ stages }: { stages: Rec[] }) {
  if (!stages?.length) return <div className="empty-note">Belum ada tahap.</div>;
  return (
    <div className="stage-list">
      {stages.map((s, i) => (
        <div className="stage-row" key={i}>
          <span className="stage-n">{i + 1}</span>
          <span className="stage-name">{s.name}</span>
          <Badge status={s.state} />
        </div>
      ))}
    </div>
  );
}

/** Read-only deep-dive for one project (war-room detail). */
export function ProjectDetail({ project, db, back }: { project: Rec; db: Record<string, Rec[]>; back: () => void }) {
  const p = project;
  const bpn = (db.bpn ?? []).find((b) => b.projectId === p.id);
  const pbg = (db.pbg ?? []).find((g) => g.projectId === p.id);
  const units = (db.units ?? []).filter((u) => u.projectId === p.id);
  const pks = (db.pks ?? []).filter((k) => k.projectId === p.id);
  const risks = (db.risks ?? []).filter((r) => r.projectId === p.id);

  const stat = (label: string, value: React.ReactNode) => (
    <div className="stat">
      <span className="s-label">{label}</span>
      <span className="s-val">{value}</span>
    </div>
  );

  return (
    <div className="adm-section" style={{ maxWidth: "none" }}>
      <div className="adm-section-h">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="adm-btn ghost" onClick={back}>
            <Icon name="chevL" size={15} /> Kembali
          </button>
          <h2>
            {p.name} <span className="pill neutral mono">{p.code}</span> <Badge status={p.status} />
          </h2>
        </div>
        <span className="adm-count">
          {p.lokasi} · {p.tipe}
        </span>
      </div>

      <div className="stat-grid" style={{ gridTemplateColumns: "repeat(6,1fr)", marginBottom: 16 }}>
        {stat("Total Unit", p.totalUnit ?? "—")}
        {stat("Terjual", p.terjual ?? "—")}
        {stat("Booking at-Risk", <span style={{ color: "var(--warn)" }}>{p.bookingRisk ?? 0}</span>)}
        {stat("Akad at-Risk", <span style={{ color: "var(--bad)" }}>{p.akadRisk ?? 0}</span>)}
        {stat("Cash-in Risk", <span style={{ color: "var(--crisis)" }}>{rupiah(p.cashInRisk)}</span>)}
        {stat("Aging Max", <Aging days={p.agingMax} />)}
      </div>

      <div className="dash-grid">
        <Panel title="Proses BPN (Legal)" hint={bpn ? `aging ${bpn.aging}h / SLA ${bpn.sla}` : undefined}>
          {bpn ? <StageList stages={bpn.stages} /> : <div className="empty-note">Tidak ada data BPN.</div>}
          {bpn?.note && <div className="note" style={{ marginTop: 10 }}>{bpn.note}</div>}
        </Panel>
        <Panel title="Proses PBG (Permit)" hint={pbg?.regNo ? `Reg ${pbg.regNo}` : undefined}>
          {pbg ? <StageList stages={pbg.stages} /> : <div className="empty-note">Tidak ada data PBG.</div>}
          {pbg?.note && <div className="note" style={{ marginTop: 10 }}>{pbg.note}</div>}
        </Panel>
      </div>

      <div style={{ height: 16 }} />

      <Panel title="Legal Unit" pad={false}>
        <table className="tbl">
          <thead>
            <tr>
              <th>Blok</th>
              <th className="right">Jumlah</th>
              <th>Status</th>
              <th>Warna</th>
              <th>Catatan</th>
            </tr>
          </thead>
          <tbody>
            {units.length ? (
              units.map((u) => (
                <tr key={u.id}>
                  <td className="name">{u.blok}</td>
                  <td className="right num">{u.jumlah}</td>
                  <td>{u.status}</td>
                  <td>
                    <Badge status={u.legalStatus} />
                  </td>
                  <td className="muted">{u.note}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="muted" style={{ textAlign: "center", padding: 16 }}>
                  —
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Panel>

      <div style={{ height: 16 }} />

      <div className="dash-grid">
        <Panel title="PKS Bank" pad={false}>
          <table className="tbl">
            <thead>
              <tr>
                <th>Bank</th>
                <th>Status</th>
                <th>Aging</th>
                <th>Catatan</th>
              </tr>
            </thead>
            <tbody>
              {pks.length ? (
                pks.map((k) => (
                  <tr key={k.id}>
                    <td className="name">{k.bank}</td>
                    <td>
                      <Badge status={k.state} />
                    </td>
                    <td>
                      <Aging days={k.aging} sla={k.sla} />
                    </td>
                    <td className="muted">{k.note}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="muted" style={{ textAlign: "center", padding: 16 }}>
                    —
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Panel>
        <Panel title="Risk Register" pad={false}>
          <table className="tbl">
            <thead>
              <tr>
                <th>Risiko</th>
                <th>Level</th>
                <th>Owner</th>
              </tr>
            </thead>
            <tbody>
              {risks.length ? (
                risks.map((r) => (
                  <tr key={r.id}>
                    <td className="name">{r.risiko}</td>
                    <td>
                      <Badge status={r.level} />
                    </td>
                    <td className="muted">{r.owner}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="muted" style={{ textAlign: "center", padding: 16 }}>
                    —
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Panel>
      </div>
    </div>
  );
}

/** Cross-project BPN & PBG process overview. */
export function ProcessView({ db, goProject }: { db: Record<string, Rec[]>; goProject: (id: string) => void }) {
  const projects = db.projects ?? [];
  const pct = (stages: Rec[]) => {
    if (!stages?.length) return 0;
    return Math.round((stages.filter((s) => s.state === "Selesai").length / stages.length) * 100);
  };
  return (
    <div className="adm-section" style={{ maxWidth: "none" }}>
      <div className="adm-section-h">
        <h2>Proses BPN &amp; PBG</h2>
        <span className="adm-count">{projects.length} proyek</span>
      </div>
      <Panel title="Progress Legal (BPN) & Permit (PBG) per proyek" pad={false}>
        <table className="tbl">
          <thead>
            <tr>
              <th>Proyek</th>
              <th>BPN</th>
              <th>PBG</th>
              <th>Reg PBG</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => {
              const bpn = (db.bpn ?? []).find((b) => b.projectId === p.id);
              const pbg = (db.pbg ?? []).find((g) => g.projectId === p.id);
              const bp = pct(bpn?.stages ?? []);
              const gp = pct(pbg?.stages ?? []);
              return (
                <tr key={p.id} className="clickable" onClick={() => goProject(p.id)}>
                  <td className="name">{p.name}</td>
                  <td>
                    <div className="bar green" style={{ width: 120 }}>
                      <i style={{ width: bp + "%" }} />
                    </div>
                    <span className="mono" style={{ fontSize: 11 }}>
                      {bp}%
                    </span>
                  </td>
                  <td>
                    <div className="bar yellow" style={{ width: 120 }}>
                      <i style={{ width: gp + "%" }} />
                    </div>
                    <span className="mono" style={{ fontSize: 11 }}>
                      {gp}%
                    </span>
                  </td>
                  <td className="mono muted">{pbg?.regNo || "—"}</td>
                  <td>
                    <Badge status={p.status} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
