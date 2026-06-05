import type { Rec } from "../types";
import { fdate, rupiah } from "../lib/schema";
import { Badge, Aging, Donut, Panel } from "./ui";

function agg(db: Record<string, Rec[]>) {
  const projects = db.projects ?? [];
  const count: Record<string, number> = { Hijau: 0, Kuning: 0, Merah: 0, "Merah Strategis": 0 };
  projects.forEach((p) => (count[p.status] = (count[p.status] || 0) + 1));
  const sum = (k: string) => projects.reduce((s, p) => s + (+p[k] || 0), 0);
  const pbg = db.pbg ?? [];
  const pbgIssued = pbg.filter((g) => (g.stages || []).some((s: Rec) => s.name === "PBG Terbit" && s.state === "Selesai")).length;
  const pbgSubmitted = pbg.filter((g) => g.regNo).length;
  const akadReadyUnits = (db.units ?? []).filter((u) => u.status === "Akad-Ready").reduce((s, u) => s + (+u.jumlah || 0), 0);
  const pks = db.pks ?? [];
  const pksReady = pks.filter((k) => k.state === "Ready").length;
  const redIssues = (db.risks ?? [])
    .filter((r) => r.level === "Merah" || r.level === "Merah Strategis")
    .sort((a, b) => (b.level === "Merah Strategis" ? 1 : 0) - (a.level === "Merah Strategis" ? 1 : 0));
  return {
    projects,
    count,
    bookingRisk: sum("bookingRisk"),
    akadRisk: sum("akadRisk"),
    cashRisk: sum("cashInRisk"),
    totalUnit: sum("totalUnit"),
    terjual: sum("terjual"),
    pbgIssued,
    pbgSubmitted,
    akadReadyUnits,
    pks,
    pksReady,
    redIssues,
  };
}

function Kpi({ label, value, sub, accent }: { label: string; value: React.ReactNode; sub: string; accent: string }) {
  return (
    <div className="kpi" style={{ borderTopColor: accent }}>
      <span className="label">{label}</span>
      <span className="val">{value}</span>
      <span className="delta">{sub}</span>
    </div>
  );
}

export function Dashboard({ db, goProject }: { db: Record<string, Rec[]>; goProject: (id: string) => void }) {
  const a = agg(db);
  const projCode = (id: string) => a.projects.find((p) => p.id === id)?.code ?? "?";
  const donut = [
    { value: a.count.Hijau, color: "var(--ok)" },
    { value: a.count.Kuning, color: "var(--warn)" },
    { value: a.count.Merah, color: "var(--bad)" },
    { value: a.count["Merah Strategis"], color: "var(--crisis)" },
  ];
  const legend = [
    { label: "Hijau", value: a.count.Hijau, color: "var(--ok)" },
    { label: "Kuning", value: a.count.Kuning, color: "var(--warn)" },
    { label: "Merah", value: a.count.Merah, color: "var(--bad)" },
    { label: "Merah Strategis", value: a.count["Merah Strategis"], color: "var(--crisis)" },
  ];

  const onePage = [
    { area: "Legal Project", status: a.count.Merah || a.count["Merah Strategis"] ? "Merah" : a.count.Kuning ? "Kuning" : "Hijau", note: `${a.count.Kuning} proyek aging mendekati SLA`, dec: "Monitor / eskalasi Dirops" },
    { area: "Legal Unit", status: "Merah", note: `${a.bookingRisk} unit booking belum akad-ready`, dec: "Prioritaskan unit terjual" },
    { area: "Permit / PBG", status: a.pbgIssued === a.projects.length ? "Hijau" : "Merah", note: `${a.projects.length - a.pbgSubmitted} proyek belum submit`, dec: "Gate design freeze" },
    { area: "PKS Bank", status: a.pksReady === a.pks.length ? "Hijau" : "Kuning", note: `${a.pks.length - a.pksReady} bank on-process/menunggu`, dec: "PKS bank sprint" },
    { area: "Cash-in Risk", status: a.cashRisk > 5e9 ? "Merah Strategis" : a.cashRisk ? "Merah" : "Hijau", note: `${rupiah(a.cashRisk)} tertahan jika legal pack belum lengkap`, dec: "War room 7 hari" },
  ];

  return (
    <div className="dash">
      <div className="kpi-row p6" style={{ marginBottom: 16 }}>
        <Kpi label="Proyek Aktif" value={a.projects.length} sub={`${a.terjual}/${a.totalUnit} unit terjual`} accent="var(--navy-600)" />
        <Kpi label="Unit Akad-Ready" value={a.akadReadyUnits} sub="dokumen siap akad" accent="var(--ok)" />
        <Kpi label="Booking at-Risk" value={a.bookingRisk} sub="tertahan legal/permit" accent="var(--warn)" />
        <Kpi label="Akad at-Risk" value={a.akadRisk} sub="akad terancam mundur" accent="var(--bad)" />
        <Kpi label="Cash-in at-Risk" value={rupiah(a.cashRisk)} sub="potensi tertunda" accent="var(--crisis)" />
        <Kpi label="PBG Terbit" value={`${a.pbgIssued}/${a.projects.length}`} sub={`${a.pbgSubmitted} submitted`} accent="var(--navy-700)" />
      </div>

      <div className="dash-grid">
        <Panel title="Status Legal Proyek" hint="level proyek">
          <div className="donut-wrap">
            <Donut data={donut} />
            <div className="donut-legend">
              {legend.map((d) => (
                <div className="dl-item" key={d.label}>
                  <span className="dl-sw" style={{ background: d.color }} />
                  {d.label}
                  <span className="dl-n">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="dash-divider" />
          <div className="row2">
            <div>
              <div className="mini-label">PKS Bank Ready</div>
              <div className="mini-val">
                {a.pksReady}
                <small>/{a.pks.length}</small>
              </div>
            </div>
            <div>
              <div className="mini-label">Issue Merah</div>
              <div className="mini-val" style={{ color: "var(--bad)" }}>
                {a.redIssues.length}
              </div>
            </div>
          </div>
        </Panel>

        <Panel title="Top Issue Merah" hint="prioritas eskalasi CEO" right={<span className="pill red"><span className="pdot" />{a.redIssues.length} aktif</span>}>
          {a.redIssues.length === 0 ? (
            <div className="empty-note">Tidak ada issue merah. Semua terkendali.</div>
          ) : (
            <table className="tbl">
              <thead>
                <tr>
                  <th>Issue</th>
                  <th>Proyek</th>
                  <th>Dampak</th>
                  <th>Level</th>
                  <th>Owner / PIC</th>
                </tr>
              </thead>
              <tbody>
                {a.redIssues.slice(0, 6).map((r) => (
                  <tr key={r.id}>
                    <td className="name">{r.risiko}</td>
                    <td>
                      <button className="proj-link" onClick={() => goProject(r.projectId)}>
                        {projCode(r.projectId)}
                      </button>
                    </td>
                    <td className="muted">{r.dampak}</td>
                    <td>
                      <Badge status={r.level} />
                    </td>
                    <td className="muted">{r.owner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>
      </div>

      <div style={{ height: 16 }} />

      <Panel title="CEO One-Page View" hint="status per area + keputusan" pad={false}>
        <table className="tbl">
          <thead>
            <tr>
              <th>Area</th>
              <th>Status</th>
              <th>Catatan</th>
              <th className="right">Keputusan CEO</th>
            </tr>
          </thead>
          <tbody>
            {onePage.map((r) => (
              <tr key={r.area}>
                <td className="name">{r.area}</td>
                <td>
                  <Badge status={r.status} />
                </td>
                <td className="muted">{r.note}</td>
                <td className="right muted">{r.dec}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      <div style={{ height: 16 }} />

      <Panel title="Status Proyek Ringkas" hint="klik proyek untuk detail" pad={false}>
        <table className="tbl">
          <thead>
            <tr>
              <th>Proyek</th>
              <th>Legal Project</th>
              <th>PBG</th>
              <th>PKS Bank</th>
              <th className="right">Booking</th>
              <th className="right">Cash-in Risk</th>
              <th>Aging</th>
              <th>Status</th>
              <th>Deadline</th>
            </tr>
          </thead>
          <tbody>
            {a.projects.map((p) => {
              const pbg = (db.pbg ?? []).find((g) => g.projectId === p.id);
              const pbgStage = pbg
                ? (pbg.stages || []).filter((s: Rec) => s.state === "Selesai").length === (pbg.stages || []).length
                  ? "Issued"
                  : pbg.regNo
                    ? "Submitted"
                    : "Draft"
                : "—";
              const pksList = (db.pks ?? []).filter((k) => k.projectId === p.id);
              const pksReady = pksList.some((k) => k.state === "Ready");
              return (
                <tr key={p.id} className="clickable" onClick={() => goProject(p.id)}>
                  <td className="name">
                    {p.name}
                    <div className="muted" style={{ fontSize: 11 }}>
                      {p.lokasi}
                    </div>
                  </td>
                  <td>
                    {p.legalProject} <Badge status={p.legalProjectStatus} />
                  </td>
                  <td>
                    <span className="pill neutral mono">{pbgStage}</span>
                  </td>
                  <td>{pksList.length ? <Badge status={pksReady ? "Ready" : "On Process"} /> : <span className="muted">—</span>}</td>
                  <td className="right num">{p.bookingRisk || 0}</td>
                  <td className="right num">{rupiah(p.cashInRisk)}</td>
                  <td>
                    <Aging days={p.agingMax} />
                  </td>
                  <td>
                    <Badge status={p.status} />
                  </td>
                  <td className="muted">{fdate(p.deadline)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
