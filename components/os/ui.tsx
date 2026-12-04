import Link from "next/link";

export function OsHeading({ crumb, title, lead, action }: { crumb: string; title: string; lead?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-xs text-[#6a7d77]">{crumb}</p>
        <h1 className="mt-1 text-[26px] leading-tight font-semibold tracking-tight">{title}</h1>
        {lead && <p className="mt-1.5 max-w-2xl text-sm text-[#5b6f69]">{lead}</p>}
      </div>
      {action && <div className="flex flex-wrap gap-2">{action}</div>}
    </div>
  );
}

export function OsCard({ title, action, children, className = "" }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-[#e4ece9] bg-white p-5 ${className}`}>
      {title && <div className="mb-3 flex items-baseline justify-between gap-3"><h2 className="text-[15px] font-semibold">{title}</h2>{action}</div>}
      {children}
    </section>
  );
}

export function Kpi({ label, value, note, href }: { label: string; value: string | number | null; note?: string; href?: string }) {
  const body = (<><p className="text-[13px] text-[#5b6f69]">{label}</p><p className="mt-1.5 text-2xl font-semibold tracking-tight">{value ?? "—"}</p>{note && <p className="mt-1 text-xs text-[#2f7a3a]">{note}</p>}</>);
  const cls = "block rounded-2xl border border-[#e4ece9] bg-white p-4 transition hover:border-[#0f4a43]/40";
  return href ? <Link href={href} className={cls}>{body}</Link> : <div className={cls}>{body}</div>;
}

export const btnPrimary = "inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0f4a43] px-3.5 text-[13px] font-semibold text-white hover:bg-[#0c3d37]";
export const btnGhost = "inline-flex h-9 items-center rounded-lg border border-[#dbe5e1] bg-white px-3.5 text-[13px] font-medium hover:border-[#0f4a43]";

/** Line chart drawn as SVG from real or demo values; labels below. */
export function LineChart({ points, labels, empty }: { points: number[]; labels: string[]; empty?: string }) {
  const max = Math.max(...points, 0);
  if (max === 0) return <p className="grid h-48 place-items-center rounded-xl bg-[#f6f9f7] text-sm text-[#6a7d77]">{empty}</p>;
  const w = 600, h = 200, pad = 10;
  const xy = points.map((v, i) => [pad + (i * (w - 2 * pad)) / Math.max(points.length - 1, 1), h - pad - (v / max) * (h - 2 * pad)] as const);
  const line = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-48 w-full" preserveAspectRatio="none" role="img" aria-label={labels.map((l, i) => `${l}: ${points[i]}`).join(", ")}>
        {[0.25, 0.5, 0.75].map((f) => <line key={f} x1={0} x2={w} y1={h * f} y2={h * f} stroke="#e4ece9" strokeDasharray="4 4" />)}
        <path d={`${line} L${xy.at(-1)![0]},${h} L${xy[0][0]},${h} Z`} fill="#e6f0e8" />
        <path d={line} fill="none" stroke="#3d7a5c" strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="mt-2 flex justify-between text-xs text-[#6a7d77]">{labels.map((l) => <span key={l}>{l}</span>)}</div>
    </div>
  );
}
