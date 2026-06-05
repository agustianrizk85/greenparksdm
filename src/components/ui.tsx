import { useEffect } from "react";
import type { ReactNode } from "react";
import { tone } from "../lib/schema";

/** Status / level badge using finance pill tones. */
export function Badge({ status }: { status: string }) {
  if (!status) return <span className="muted">—</span>;
  return (
    <span className={"pill " + tone(status)}>
      <span className="pdot" />
      {status}
    </span>
  );
}

/** Aging chip vs SLA (green/amber/red). */
export function Aging({ days, sla }: { days?: number | null; sla?: number }) {
  if (days == null) return <span className="muted">—</span>;
  let cls = "green";
  if (sla) {
    if (days > sla) cls = "red";
    else if (days > sla * 0.7) cls = "yellow";
  } else if (days > 21) cls = "red";
  else if (days > 14) cls = "yellow";
  return (
    <span className={"pill " + cls} style={{ fontFamily: "var(--font-mono)" }}>
      {days}h{sla ? ` / ${sla}` : ""}
    </span>
  );
}

/** SVG donut for the status distribution. */
export function Donut({ data, size = 132, thickness = 20 }: { data: { value: number; color: string }[]; size?: number; thickness?: number }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <g transform={`translate(${size / 2},${size / 2}) rotate(-90)`}>
        <circle r={r} fill="none" stroke="var(--line)" strokeWidth={thickness} />
        {data.map((d, i) => {
          const len = (d.value / total) * c;
          const seg = (
            <circle
              key={i}
              r={r}
              fill="none"
              stroke={d.color}
              strokeWidth={thickness}
              strokeDasharray={`${len} ${c - len}`}
              strokeDashoffset={-offset}
            />
          );
          offset += len;
          return seg;
        })}
      </g>
      <text x="50%" y="48%" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="26" fontWeight="700" fill="var(--ink)">
        {total}
      </text>
      <text x="50%" y="62%" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--ink-3)">
        PROYEK
      </text>
    </svg>
  );
}

/** Finance-style modal (navy header). */
export function Modal({
  title,
  sub,
  onClose,
  children,
  footer,
}: {
  title: string;
  sub?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  return (
    <div className="modal-scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal adm-modal">
        <header className="modal-h">
          <div>
            <h2>{title}</h2>
            {sub && <div className="mh-sub">{sub}</div>}
          </div>
          <button className="modal-x" onClick={onClose} aria-label="Tutup">
            ×
          </button>
        </header>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

/** Section card (finance panel). */
export function Panel({ title, hint, right, children, pad = true }: { title: string; hint?: string; right?: ReactNode; children: ReactNode; pad?: boolean }) {
  return (
    <section className="panel">
      <header className="panel-hd">
        <span className="ptitle">{title}</span>
        {hint && <span className="psub">· {hint}</span>}
        <span className="pspacer" />
        {right}
      </header>
      <div className={"panel-bd" + (pad ? "" : " nopad")}>{children}</div>
    </section>
  );
}
