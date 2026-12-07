import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Delete, Fingerprint } from "lucide-react";
import { appById } from "./data";
import { patch, pushBack, settings, toast } from "./store";
import { vibrate } from "./lib";

export function AppIcon({ id, size, className = "" }: { id: string; size?: number; className?: string }) {
  const s = settings.use(); const app = appById(id); const Ico = app.icon; const sz = size ?? s.iconSize;
  const radius = s.iconShape === "circle" ? "50%" : s.iconShape === "round" ? "22%" : "32%";
  let bg = app.color, fg = "#fff", border = "none", extra = {};
  if (s.iconPack === "mono") { bg = "rgba(255,255,255,.2)"; extra = { backdropFilter: "blur(10px)" }; }
  if (s.iconPack === "outline") { bg = "rgba(0,0,0,.18)"; border = "1.5px solid rgba(255,255,255,.85)"; }
  if (s.iconPack === "pastel") { bg = app.color + "33"; fg = app.color; extra = { background: `color-mix(in srgb, ${app.color} 22%, white)` }; bg = ""; }
  if (s.iconPack === "oneui") extra = { background: `linear-gradient(160deg, color-mix(in srgb, ${app.color} 82%, white), ${app.color})`, boxShadow: "0 4px 10px rgba(0,0,0,.22), inset 0 1px 0 rgba(255,255,255,.35)" };
  return (
    <div className={"flex items-center justify-center shrink-0 " + className} style={{ width: sz, height: sz, borderRadius: radius, background: bg || undefined, border, color: fg, ...extra }}>
      <Ico size={sz * 0.5} strokeWidth={s.iconPack === "outline" ? 1.8 : 2} />
    </div>
  );
}

export function Switch({ on, onChange, disabled }: { on: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button disabled={disabled} onClick={(e) => { e.stopPropagation(); onChange(!on); }} aria-pressed={on}
      className={"relative h-[26px] w-[46px] rounded-full transition-colors t-fast shrink-0 " + (disabled ? "opacity-40 " : "")}
      style={{ background: on ? "var(--accent)" : "rgba(120,120,128,.4)" }}>
      <span className="absolute top-[3px] h-[20px] w-[20px] rounded-full bg-white shadow transition-all t-fast" style={{ left: on ? 23 : 3 }} />
    </button>
  );
}

export function Slider({ value, onChange, min = 0, max = 100, step = 1, thin, label, icon }: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; thin?: boolean; label?: string; icon?: ReactNode }) {
  const p = ((value - min) / (max - min)) * 100;
  return (
    <div className="relative flex items-center" style={{ touchAction: "none" }}>
      <input type="range" aria-label={label} className={"rng " + (thin ? "thin" : "")} min={min} max={max} step={step} value={value}
        style={{ ["--p" as any]: p + "%" }} onChange={(e) => onChange(Number(e.target.value))} />
      {icon && <div className="pointer-events-none absolute left-3 text-white mix-blend-normal opacity-90">{icon}</div>}
    </div>
  );
}

export function Group({ children, title, className = "" }: { children: ReactNode; title?: string; className?: string }) {
  return (
    <div className={"mx-4 mb-3 " + className}>
      {title && <div className="px-3 pb-1.5 pt-2 text-[13px] font-medium acc-txt">{title}</div>}
      <div className="bg-card rcard overflow-hidden">{children}</div>
    </div>
  );
}

export function Row({ icon, color, title, sub, right, onClick, chevron, danger }: { icon?: ReactNode; color?: string; title: string; sub?: string; right?: ReactNode; onClick?: () => void; chevron?: boolean; danger?: boolean }) {
  return (
    <div role={onClick ? "button" : undefined} onClick={onClick}
      className={"flex items-center gap-3 px-4 py-3 border-b bd-line last:border-b-0 " + (onClick ? "active:bg-black/5 " : "")}>
      {icon && <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white" style={{ background: color || "var(--accent)" }}>{icon}</div>}
      <div className="min-w-0 flex-1">
        <div className={"truncate text-[16px] " + (danger ? "text-red-500" : "txt")}>{title}</div>
        {sub && <div className="sub text-[12.5px] leading-snug">{sub}</div>}
      </div>
      {right}
      {chevron && <ChevronRight size={18} className="sub shrink-0" />}
    </div>
  );
}

export function Note({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "warn" }) {
  return (
    <div className={"mx-4 mb-3 rounded-2xl px-4 py-3 text-[12.5px] leading-relaxed " + (tone === "warn" ? "bg-amber-500/15 text-amber-600" : "bg-card sub")}>{children}</div>
  );
}

export function useBackHandler(h: () => boolean) {
  const ref = useRef(h); ref.current = h;
  useEffect(() => pushBack(() => ref.current()), []);
}

/** One UI style page: big collapsing-feel title, back button, scroll area */
export function Page({ title, onBack, children, right }: { title: string; onBack?: () => void; children: ReactNode; right?: ReactNode }) {
  const [sc, setSc] = useState(0);
  return (
    <div className="absolute inset-0 flex flex-col bg-app">
      <div className="flex h-[44px] shrink-0 items-center gap-1 px-2 pt-0" style={{ marginTop: 40 }}>
        {onBack ? <button aria-label="Back" onClick={onBack} className="flex h-10 w-10 items-center justify-center rounded-full active:bg-black/10"><ChevronLeft size={26} /></button> : <div className="w-2" />}
        <div className="flex-1 truncate text-center text-[17px] font-semibold transition-opacity t-fast" style={{ opacity: Math.min(1, Math.max(0, (sc - 40) / 30)) }}>{title}</div>
        <div className="flex min-w-10 justify-end">{right}</div>
      </div>
      <div className="scroll-y noscroll flex-1" onScroll={(e) => setSc((e.target as HTMLElement).scrollTop)}>
        <div className="px-7 pb-5 pt-6 text-[32px] font-bold leading-tight" style={{ opacity: 1 - Math.min(1, sc / 70) }}>{title}</div>
        {children}
        <div className="h-24" />
      </div>
    </div>
  );
}

/* ---------------- PIN pad ---------------- */
export function PinPad({ len, title, subtitle, onSubmit, shuffle, color = "var(--accent)", light, haptics = true, bio, onBio, extra }: {
  len: number; title: string; subtitle?: string; onSubmit: (pin: string) => Promise<boolean> | boolean; shuffle?: boolean; color?: string; light?: boolean; haptics?: boolean; bio?: boolean; onBio?: () => void; extra?: ReactNode;
}) {
  const [pin, setPin] = useState(""); const [err, setErr] = useState(0); const [busy, setBusy] = useState(false);
  const keys = useMemo(() => { const k = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"]; if (shuffle) k.sort(() => Math.random() - 0.5); return k; }, [shuffle, title]);
  useEffect(() => { setPin(""); }, [title]);
  const press = async (d: string) => {
    if (busy || pin.length >= len) return;
    if (haptics) vibrate(8);
    const n = pin + d; setPin(n);
    if (n.length === len) {
      setBusy(true);
      const ok = await onSubmit(n);
      setBusy(false);
      if (!ok) { setErr((x) => x + 1); if (haptics) vibrate(120); setTimeout(() => setPin(""), 250); }
      else setPin("");
    }
  };
  const btn = "flex h-[64px] w-[64px] items-center justify-center rounded-full text-[26px] font-medium active:scale-90 transition-transform t-fast " + (light ? "bg-black/5" : "bg-white/15");
  const layout = [keys.slice(0, 3), keys.slice(3, 6), keys.slice(6, 9)];
  const last = shuffle ? keys[9] : "0";
  return (
    <div className="flex flex-col items-center" style={{ color: light ? "#111" : "#fff" }}>
      <div className="text-[19px] font-semibold">{title}</div>
      {subtitle && <div className="mt-1 text-[13px] opacity-70">{subtitle}</div>}
      <div key={err} className={"mt-6 flex gap-4 " + (err ? "a-shake" : "")}>
        {Array.from({ length: len }).map((_, i) => (
          <div key={i} className="h-3.5 w-3.5 rounded-full border-2 transition-all t-fast" style={{ borderColor: i < pin.length ? color : "currentColor", background: i < pin.length ? color : "transparent", opacity: i < pin.length ? 1 : 0.5 }} />
        ))}
      </div>
      <div className="mt-7 grid grid-cols-3 gap-x-7 gap-y-4">
        {layout.flat().map((k) => <button key={k} className={btn} onClick={() => press(k)}>{k}</button>)}
        {bio ? <button className={btn} aria-label="Use biometrics" onClick={onBio}><Fingerprint size={28} /></button> : <div />}
        <button className={btn} onClick={() => press(last)}>{last}</button>
        <button className={btn} aria-label="Delete" onClick={() => setPin((p) => p.slice(0, -1))}><Delete size={24} /></button>
      </div>
      {extra}
    </div>
  );
}

/* ---------------- Pattern pad ---------------- */
export function PatternPad({ title, subtitle, onDone, color = "var(--accent)", light, minDots = 4, size = 250 }: {
  title: string; subtitle?: string; onDone: (p: string) => Promise<boolean> | boolean; color?: string; light?: boolean; minDots?: number; size?: number;
}) {
  const box = useRef<HTMLDivElement>(null); const [path, setPath] = useState<number[]>([]); const [cur, setCur] = useState<{ x: number; y: number } | null>(null);
  const [bad, setBad] = useState(false); const drawing = useRef(false); const pathRef = useRef<number[]>([]);
  const pt = (i: number) => ({ x: ((i % 3) + 0.5) / 3, y: (Math.floor(i / 3) + 0.5) / 3 });
  const frac = (e: React.PointerEvent) => { const r = box.current!.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
  const hit = (f: { x: number; y: number }) => { for (let i = 0; i < 9; i++) { const p = pt(i); if (Math.hypot(p.x - f.x, p.y - f.y) < 0.13 && !pathRef.current.includes(i)) return i; } return -1; };
  const add = (i: number) => { pathRef.current = [...pathRef.current, i]; setPath(pathRef.current); vibrate(6); };
  const down = (e: React.PointerEvent) => { if (bad) return; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); drawing.current = true; pathRef.current = []; setPath([]); const f = frac(e); setCur(f); const h = hit(f); if (h >= 0) add(h); };
  const move = (e: React.PointerEvent) => { if (!drawing.current) return; const f = frac(e); setCur(f); const h = hit(f); if (h >= 0) add(h); };
  const up = async () => {
    if (!drawing.current) return; drawing.current = false; setCur(null);
    const p = pathRef.current;
    if (p.length < minDots) { if (p.length) { toast(`Connect at least ${minDots} dots`); setBad(true); vibrate(100); setTimeout(() => { setBad(false); setPath([]); }, 600); } return; }
    const ok = await onDone(p.join("-"));
    if (!ok) { setBad(true); vibrate(100); setTimeout(() => { setBad(false); setPath([]); }, 600); } else setPath([]);
  };
  const c = bad ? "#ef4444" : color; const last = path.length ? pt(path[path.length - 1]) : null;
  return (
    <div className="flex flex-col items-center" style={{ color: light ? "#111" : "#fff" }}>
      <div className="text-[19px] font-semibold">{title}</div>
      {subtitle && <div className="mt-1 text-[13px] opacity-70">{subtitle}</div>}
      <div ref={box} className={"relative mt-8 " + (bad ? "a-shake" : "")} style={{ width: size, height: size, touchAction: "none" }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <svg className="pointer-events-none absolute inset-0" viewBox="0 0 1 1" width="100%" height="100%">
          {path.slice(1).map((n, i) => { const a = pt(path[i]), b = pt(n); return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={c} strokeWidth="0.018" strokeLinecap="round" />; })}
          {last && cur && <line x1={last.x} y1={last.y} x2={cur.x} y2={cur.y} stroke={c} strokeWidth="0.018" strokeLinecap="round" opacity=".6" />}
        </svg>
        {Array.from({ length: 9 }).map((_, i) => {
          const p = pt(i); const on = path.includes(i);
          return <div key={i} className="pointer-events-none absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-colors t-fast" style={{ left: p.x * 100 + "%", top: p.y * 100 + "%", background: on ? c + "33" : "transparent" }}>
            <div className="rounded-full transition-all t-fast" style={{ width: on ? 16 : 11, height: on ? 16 : 11, background: on ? c : "currentColor", opacity: on ? 1 : 0.55 }} />
          </div>;
        })}
      </div>
    </div>
  );
}

import { WALLPAPERS } from "./data";
export function wpStyle(id: string, custom: string | null): React.CSSProperties {
  if (id === "custom" && custom) return { background: `center / cover no-repeat url(${custom})` };
  const w = WALLPAPERS.find((x) => x.id === id) ?? WALLPAPERS[0];
  return { background: w.css };
}
export { patch };

export function Chips<T extends string | number>({ value, opts, onChange }: { value: T; opts: { v: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2 px-4 py-3">
      {opts.map((o) => (
        <button key={String(o.v)} onClick={() => onChange(o.v)} className="rounded-full px-4 py-2 text-[13.5px] transition-colors t-fast"
          style={{ background: value === o.v ? "var(--accent)" : "rgba(120,120,128,.16)", color: value === o.v ? "#fff" : "var(--text)" }}>{o.label}</button>
      ))}
    </div>
  );
}

export function SliderRow({ title, value, min, max, step = 1, onChange, fmt }: { title: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; fmt?: (v: number) => string }) {
  return (
    <div className="border-b bd-line px-4 py-3 last:border-b-0">
      <div className="mb-1 flex justify-between text-[15px]"><span>{title}</span><span className="sub text-[13px]">{fmt ? fmt(value) : value}</span></div>
      <Slider thin value={value} min={min} max={max} step={step} onChange={onChange} label={title} />
    </div>
  );
}

/** Explains the native Android intent that a real build would launch (web cannot open system settings) */
export function NativeRow({ action, label = "Open Android system screen" }: { action: string; label?: string }) {
  return <Row title={label} sub={action} chevron onClick={() => toast("A native Android build would call startActivity() with " + action + ". Browsers can't open system settings.")} />;
}
