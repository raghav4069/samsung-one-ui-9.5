import { useRef, useState } from "react";
import { BatteryCharging, ChevronUp, CloudSun, Lock } from "lucide-react";
import { FONTS, appById } from "./data";
import { rt, settings, launchApp, type LockCfg, type Notif } from "./store";
import { AppIcon, wpStyle } from "./ui";
import { WMO, useBattery, useTick, useWeather } from "./lib";
import { useActivities, NowCard } from "./NowBar";

export function ClockFace({ cfg, now }: { cfg: LockCfg; now: Date }) {
  const hh = String(now.getHours()).padStart(2, "0"), mm = String(now.getMinutes()).padStart(2, "0");
  const fam = FONTS.find((f) => f.id === cfg.font)?.css; const c = cfg.color; const z = cfg.size;
  const base: React.CSSProperties = { color: c, fontFamily: fam, textShadow: "0 2px 18px rgba(0,0,0,.25)" };
  switch (cfg.clock) {
    case "thin": return <div style={{ ...base, fontSize: 84 * z, fontWeight: 200, letterSpacing: -2, lineHeight: 1 }}>{hh}:{mm}</div>;
    case "bold": return <div style={{ ...base, fontSize: 76 * z, fontWeight: 800, letterSpacing: -3, lineHeight: 1 }}>{hh}:{mm}</div>;
    case "outline": return <div style={{ ...base, fontSize: 92 * z, fontWeight: 800, color: "transparent", WebkitTextStroke: `2px ${c}`, textShadow: "none", lineHeight: 1, letterSpacing: 2 }}>{hh}:{mm}</div>;
    case "line": return <div className="flex items-baseline gap-1" style={{ ...base, lineHeight: 1 }}><span style={{ fontSize: 70 * z, fontWeight: 300 }}>{hh}</span><span className="a-pulse" style={{ fontSize: 60 * z, color: "var(--accent)", fontWeight: 600 }}>:</span><span style={{ fontSize: 70 * z, fontWeight: 300 }}>{mm}</span><span style={{ fontSize: 20 * z, opacity: 0.7 }}>{String(now.getSeconds()).padStart(2, "0")}</span></div>;
    case "serif": return <div style={{ ...base, fontFamily: 'Georgia,"Times New Roman",serif', fontSize: 78 * z, fontStyle: "italic", fontWeight: 400, lineHeight: 1 }}>{hh}:{mm}</div>;
    default: return <div className="text-center" style={{ ...base, fontSize: 104 * z, fontWeight: 200, lineHeight: 0.92, letterSpacing: -2 }}><div>{hh}</div><div>{mm}</div></div>;
  }
}

function LockNotifs({ cfg, notifs, hide }: { cfg: LockCfg; notifs: Notif[]; hide: (app: string) => boolean }) {
  if (!notifs.length) return null;
  if (cfg.notifStyle === "icons") return <div className="flex flex-wrap justify-center gap-2">{Array.from(new Set(notifs.map((n) => n.app))).slice(0, 6).map((a) => <AppIcon key={a} id={a} size={30} />)}</div>;
  return (
    <div className="flex w-full flex-col gap-1.5">
      {notifs.slice(0, cfg.notifStyle === "list" ? 5 : 3).map((n) => cfg.notifStyle === "list" ? (
        <div key={n.id} className="a-notif flex items-center gap-2 px-2 text-[13px] text-white" style={{ textShadow: "0 1px 4px rgba(0,0,0,.5)" }}><AppIcon id={n.app} size={18} /><span className="truncate font-medium">{hide(n.app) ? "Content hidden" : n.title}</span></div>
      ) : (
        <div key={n.id} className="a-notif flex items-center gap-3 rounded-3xl p-3 text-white" style={{ background: "rgba(30,30,34,.5)", backdropFilter: "blur(18px)" }}>
          <AppIcon id={n.app} size={32} />
          <div className="min-w-0"><div className="text-[11px] opacity-70">{appById(n.app).name}</div><div className="truncate text-[13.5px] font-semibold">{hide(n.app) ? "Sensitive content hidden" : n.title}</div>{!hide(n.app) && <div className="truncate text-[12.5px] opacity-80">{n.body}</div>}</div>
        </div>
      ))}
    </div>
  );
}

/** Shared lock-screen layout — used by the real lock screen and the customizer preview */
export function LockContent({ cfg, preview }: { cfg: LockCfg; preview?: boolean }) {
  useTick(1000); const s = settings.use(); const r = rt.use(); const b = useBattery(); const w = useWeather(); const acts = useActivities();
  const now = new Date(); const fam = FONTS.find((f) => f.id === cfg.font)?.css;
  const sample: Notif[] = preview && !r.notifs.length ? [{ id: -1, app: "messages", title: "Alex", body: "Are we still on for tonight?", at: 0 }] : r.notifs;
  const hide = (app: string) => (s.al.enabled && s.al.hideNotif && s.al.locked.includes(app)) || s.notif.hideOnLock;
  const shadow = { textShadow: "0 1px 6px rgba(0,0,0,.35)" };
  return (
    <div className="absolute inset-0 flex flex-col items-center px-5 pt-[96px] text-white">
      <ClockFace cfg={cfg} now={now} />
      <div className="mt-3 flex items-center gap-3 text-[15px] font-medium" style={{ ...shadow, fontFamily: fam, color: cfg.color }}>
        {cfg.showDate && <span>{now.toLocaleDateString([], { weekday: "short", month: "long", day: "numeric" })}</span>}
        {cfg.showWeather && w && <span className="flex items-center gap-1"><CloudSun size={16} />{w.temp}° {WMO[w.code] ?? ""}</span>}
      </div>
      {cfg.showBattery && b.supported && <div className="mt-2 flex items-center gap-1 text-[12px] opacity-90" style={shadow}>{b.charging && <BatteryCharging size={13} />}{b.level}%{b.charging ? " · Charging" : ""}</div>}
      <div className="mt-6 w-full"><LockNotifs cfg={cfg} notifs={sample} hide={hide} /></div>
      <div className="flex-1" />
      {cfg.showNow && acts.length > 0 && <div className="mb-3 w-full"><NowCard a={acts[0]} expanded={false} onToggle={() => { if (!preview) { /* expand handled in stack */ } }} /></div>}
      <div className="mb-16 flex w-full items-center justify-between px-3">
        <button aria-label={"Shortcut: " + appById(cfg.shortL).name} onClick={() => !preview && unlockThen(cfg.shortL)} className="flex h-12 w-12 items-center justify-center rounded-full bg-black/35 backdrop-blur"><AppIcon id={cfg.shortL} size={26} /></button>
        <div className="flex flex-col items-center text-[12px] opacity-80" style={shadow}><ChevronUp size={18} />Swipe up to unlock</div>
        <button aria-label={"Shortcut: " + appById(cfg.shortR).name} onClick={() => !preview && unlockThen(cfg.shortR)} className="flex h-12 w-12 items-center justify-center rounded-full bg-black/35 backdrop-blur"><AppIcon id={cfg.shortR} size={26} /></button>
      </div>
    </div>
  );
}
function unlockThen(app: string) { rt.set({ locked: false }); setTimeout(() => launchApp(app), 60); }

export function LockPreview({ cfg, wallpaper }: { cfg: LockCfg; wallpaper: React.CSSProperties }) {
  const s = settings.use(); const sc = 0.52;
  return (
    <div className="phone relative mx-auto overflow-hidden" style={{ width: 390 * sc, height: 844 * sc, borderRadius: 26, ["--accent" as any]: s.accent, ["--spd" as any]: 0.001, boxShadow: "0 8px 30px rgba(0,0,0,.25)" }}>
      <div style={{ width: 390, height: 844, transform: `scale(${sc})`, transformOrigin: "0 0" }} className="relative">
        <div className="absolute inset-0" style={wallpaper} /><div className="absolute inset-0 bg-black/15" />
        <LockContent cfg={cfg} preview />
      </div>
    </div>
  );
}

export function LockScreen() {
  const s = settings.use(); const [dy, setDy] = useState(0); const [leaving, setLeaving] = useState(false);
  const st = useRef<number | null>(null);
  const wp = s.lock.wallpaper === "home" ? wpStyle(s.wallpaper, s.customWallpaper) : wpStyle(s.lock.wallpaper, s.customWallpaper);
  const unlock = () => { setLeaving(true); setTimeout(() => { rt.set({ locked: false, lastActive: Date.now() }); setLeaving(false); setDy(0); }, 260 * (s.qs.saver ? 0 : s.animScale)); };
  return (
    <div className="absolute inset-0 z-[80] a-fade" style={{ transform: leaving ? "translateY(-100%)" : `translateY(${Math.min(0, dy)}px)`, transition: st.current === null ? "transform calc(var(--spd) * 260ms) cubic-bezier(.2,.8,.2,1)" : "none", touchAction: "none", opacity: leaving ? 0.4 : 1 }}
      onPointerDown={(e) => { if ((e.target as HTMLElement).closest("button")) return; st.current = e.clientY; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { if (st.current !== null) setDy(e.clientY - st.current); }}
      onPointerUp={(e) => { if (st.current === null) return; const d = e.clientY - st.current; st.current = null; if (d < -90 || (Math.abs(d) < 6 && false)) unlock(); else setDy(0); }}
      onPointerCancel={() => { st.current = null; setDy(0); }}
      onDoubleClick={() => { /* ignore */ }}>
      <div className="absolute inset-0" style={wp} /><div className="absolute inset-0 bg-black/20" />
      <LockContent cfg={s.lock} />
      <button className="absolute inset-x-0 bottom-3 z-10 mx-auto flex h-8 items-center gap-1.5 rounded-full px-3 text-[11px] text-white/80" onClick={unlock} style={{ width: "fit-content" }}><Lock size={11} />Preview lock screen · tap to unlock</button>
    </div>
  );
}

export function AodScreen() {
  const s = settings.use(); useTick(10000); const b = useBattery(); const d = new Date();
  const off = (d.getMinutes() % 4) * 3; // burn-in shift
  return (
    <div className="absolute inset-0 z-[150] bg-black text-white" onClick={() => rt.set({ screen: "on", lastActive: Date.now() })} role="button" aria-label="Wake screen">
      {s.lock.aod && (s.lock.aodStyle === "digital" ? (
        <div className="absolute left-0 right-0 flex flex-col items-center opacity-80" style={{ top: 200 + off }}>
          <div style={{ fontSize: 88, fontWeight: 200, lineHeight: 1, fontFamily: FONTS.find((f) => f.id === s.lock.font)?.css }}>{String(d.getHours()).padStart(2, "0")}:{String(d.getMinutes()).padStart(2, "0")}</div>
          <div className="mt-2 text-[15px] opacity-80">{d.toLocaleDateString([], { weekday: "short", month: "long", day: "numeric" })}</div>
          {b.supported && <div className="mt-2 flex items-center gap-1 text-[13px] opacity-70">{b.charging && <BatteryCharging size={13} />}{b.level}%</div>}
          <div className="mt-6 flex gap-2">{Array.from(new Set(rt.get().notifs.map((n) => n.app))).slice(0, 5).map((a) => <div key={a} className="h-2 w-2 rounded-full bg-white/70" />)}</div>
        </div>
      ) : (
        <div className="absolute right-6 text-right opacity-70" style={{ top: 70 + off }}><div style={{ fontSize: 34, fontWeight: 300 }}>{String(d.getHours()).padStart(2, "0")}:{String(d.getMinutes()).padStart(2, "0")}</div></div>
      ))}
    </div>
  );
}
