import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { api } from "./api/client";
import { useAuth } from "./auth/AuthContext";
import type { DB, Rec } from "./types";
import { NAV } from "./lib/schema";
import { Login } from "./components/Login";
import { Icon } from "./components/Icon";
import { Dashboard } from "./components/Dashboard";
import { CollectionView } from "./components/CollectionView";
import { ProjectDetail, ProcessView } from "./components/ProjectDetail";

export function App() {
  const auth = useAuth();
  if (auth.status === "checking") {
    return (
      <Splash>
        <div className="spinner" />
        Memeriksa sesi…
      </Splash>
    );
  }
  if (auth.status === "out") return <Login onLogin={auth.login} />;
  return <Shell />;
}

function Shell() {
  const auth = useAuth();
  const isAdmin = auth.user?.role === "admin";
  const [db, setDb] = useState<DB | null>(null);
  const [err, setErr] = useState("");
  const [route, setRoute] = useState("dashboard");
  const [projectId, setProjectId] = useState<string | null>(null);

  const load = useCallback(() => {
    setErr("");
    api
      .data()
      .then(setDb)
      .catch((e) => setErr(e instanceof Error ? e.message : String(e)));
  }, []);
  useEffect(load, [load]);

  const onCreate = async (col: string, rec: Rec) => {
    const saved = await api.create(col, rec);
    setDb((d) => (d ? { ...d, [col]: [...(d[col] || []), saved] } : d));
  };
  const onUpdate = async (col: string, id: string, patch: Rec) => {
    const saved = await api.update(col, id, patch);
    setDb((d) => (d ? { ...d, [col]: (d[col] || []).map((r) => (r.id === id ? { ...r, ...saved } : r)) } : d));
  };
  const onDelete = async (col: string, id: string) => {
    await api.remove(col, id);
    setDb((d) => (d ? { ...d, [col]: (d[col] || []).filter((r) => r.id !== id) } : d));
  };

  if (err) {
    return (
      <Splash tone="error">
        <div className="splash-title">Gagal memuat data</div>
        <div className="splash-msg">{err}</div>
        <div className="splash-msg">API: {api.base}</div>
        <button className="splash-btn" onClick={load}>
          Coba lagi
        </button>
      </Splash>
    );
  }
  if (!db) {
    return (
      <Splash>
        <div className="spinner" />
        Memuat data…
      </Splash>
    );
  }

  const go = (r: string) => {
    setProjectId(null);
    setRoute(r);
  };
  const goProject = (id: string) => {
    setProjectId(id);
    setRoute("projects");
  };

  const redCount = (db.risks || []).filter((r) => r.level === "Merah" || r.level === "Merah Strategis").length;
  const escOpen = (db.escalations || []).filter((e) => e.status !== "Selesai").length;
  const badge = (id: string) =>
    id === "risks" && redCount ? (
      <span className="nav-badge">{redCount}</span>
    ) : id === "escalations" && escOpen ? (
      <span className="nav-badge amber">{escOpen}</span>
    ) : null;

  const proj = projectId ? (db.projects || []).find((p) => p.id === projectId) : null;
  let content: ReactNode = null;
  if (route === "dashboard") content = <Dashboard db={db} goProject={goProject} />;
  else if (route === "projects")
    content = proj ? (
      <ProjectDetail project={proj} db={db} back={() => setProjectId(null)} />
    ) : (
      <CollectionView collection="projects" db={db} isAdmin={!!isAdmin} onCreate={onCreate} onUpdate={onUpdate} onDelete={onDelete} goProject={goProject} />
    );
  else if (route === "process") content = <ProcessView db={db} goProject={goProject} />;
  else content = <CollectionView collection={route} db={db} isAdmin={!!isAdmin} onCreate={onCreate} onUpdate={onUpdate} onDelete={onDelete} goProject={goProject} />;

  return (
    <div className="layout">
      <header className="hdr">
        <div className="hdr-logo">
          <span>SL</span>
        </div>
        <div className="hdr-titles">
          <h1>SDM &amp; LEGAL — LEGAL-PERMIT WAR ROOM</h1>
          <div className="sub">{proj ? "Detail proyek · war room" : "Aman jual · Aman bangun · Aman KPR · Aman akad · Aman serah terima"}</div>
          <div className="tag">ONE TEAM · ONE SYSTEM · ONE DASHBOARD · ONE GOAL</div>
        </div>
        <span className="hdr-spacer" />
        <div className="hdr-meta">
          <span className="hdr-user">
            {auth.user?.name}
            <small>{auth.user?.role}</small>
          </span>
          <button className="hdr-tool-btn ghost" onClick={() => void auth.logout()}>
            Logout
          </button>
        </div>
      </header>
      <div className="body-row">
        <aside className="side">
          {NAV.map((g) => (
            <div key={g.group} className="side-group">
              <div className="side-label">{g.group}</div>
              {g.items.map((it) => (
                <button key={it.id} className={"side-item" + (route === it.id && !projectId ? " active" : "")} onClick={() => go(it.id)}>
                  <Icon name={it.icon} size={17} />
                  {it.label}
                  {badge(it.id)}
                </button>
              ))}
            </div>
          ))}
        </aside>
        <main className="content">{content}</main>
      </div>
    </div>
  );
}

function Splash({ tone, children }: { tone?: "error"; children: ReactNode }) {
  return <div className={`splash ${tone ?? ""}`}>{children}</div>;
}
