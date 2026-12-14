import { useEffect, useRef, useState } from "react";
import { Bell, BellOff, Calculator, Camera, ClipboardPaste, Copy, Flashlight, Home, LayoutGrid, Trash2, Video, Volume2, VolumeX, Vibrate, X, Zap, PanelTop, Maximize2 } from "lucide-react";
import { appById } from "./data";
import { rt, settings, patch, goHome, launchApp, closeApp, toast, setQs } from "./store";
import { AppIcon } from "./ui";
import { relRect, screenshot, setTorch, toggleRecording, useTick } from "./lib";

/* ---------------- Recent apps ---------------- */
function RecentCard({ id, onOpen, onDismiss }: { id: string; onOpen: (rect: any, el: HTMLElement) => void; onDismiss: () => void }) {
  const [dy, setDy] = useState(0); const st = useRef<{ y: number; x: number } | null>(null); const a = appById(id);
  return (
    <div className="flex w-[210px] shrink-0 snap-center flex-col items-center" style={{ transform: `translateY(${dy}px)`, opacity: 1 + dy / 300, transition: st.current ? "none" : "all calc(var(--spd) * 260ms) ease" }}>
      <div className="mb-2 flex items-center gap-2 text-[13px] font-medium text-white"><AppIcon id={id} size={22} />{a.name}</div>
      <div role="button" aria-label={"Open " + a.name} className="bg-app relative h-[380px] w-full overflow-hidden rounded-[30px] shadow-2xl" style={{ touchAction: "pan-x" }}
        onPointerDown={(e) => { st.current = { y: e.clientY, x: e.clientX }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (st.current) setDy(Math.min(0, e.clientY - st.current.y)); }}
        onPointerUp={(e) => { const s0 = st.current; st.current = null; if (!s0) return; const d = e.clientY - s0.y; setDy(0); if (d < -80) onDismiss(); else if (Math.abs(d) < 8 && Math.abs(e.clientX - s0.x) < 8) onOpen(relRect(e.currentTarget as HTMLElement), e.currentTarget as HTMLElement); }}
        onPointerCancel={() => { st.current = null; setDy(0); }}>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3" style={{ background: `linear-gradient(160deg, color-mix(in srgb, ${a.color} 30%, var(--bg)), var(--bg))` }}>
          <AppIcon id={id} size={72} /><div className="txt text-[15px] font-semibold">{a.name}</div><div className="sub text-[11px]">Tap to resume</div>
        </div>
      </div>
      <button aria-label={"Close " + a.name} onClick={onDismiss} className="mt-3 flex h-7 w-7 items-center justify-center rounded-full bg-white/20 text-white"><X size={14} /></button>
    </div>
  );
}
export function Recents() {
  const r = rt.use();
  if (!r.recents) return null;
  return (
    <div className="a-fade absolute inset-0 z-[65] flex flex-col" style={{ background: "rgba(8,10,16,.62)", backdropFilter: "blur(20px)" }} onClick={() => rt.set({ recents: false })}>
      <div className="noscroll flex flex-1 snap-x items-center gap-5 overflow-x-auto px-[90px] pt-8" style={{ touchAction: "pan-x" }} onClick={(e) => e.stopPropagation()}>
        {r.recentApps.length === 0 && <div className="w-full text-center text-[15px] text-white/80">No recent apps</div>}
        {r.recentApps.map((id) => <RecentCard key={id} id={id}
          onOpen={(rect) => { rt.set({ recents: false }); if (rt.get().openApp?.id !== id) { rt.set({ openApp: null, closing: false }); setTimeout(() => launchApp(id, rect), 10); } }}
          onDismiss={() => { if (rt.get().openApp?.id === id) closeApp(); rt.set((x) => ({ recentApps: x.recentApps.filter((a) => a !== id) })); }} />)}
      </div>
      <div className="flex justify-center pb-24"><button onClick={(e) => { e.stopPropagation(); if (rt.get().openApp) closeApp(); rt.set({ recentApps: [], recents: false }); }} className="rounded-full bg-white/20 px-6 py-2.5 text-[14px] text-white backdrop-blur">Close all</button></div>
    </div>
  );
}

/* ---------------- Edge panel ---------------- */
export function EdgePanel() {
  const s = settings.use(); const r = rt.use(); const st = useRef<number | null>(null);
  const paste = async () => {
    try { const t = await navigator.clipboard.readText(); if (!t) return toast("Clipboard is empty"); rt.set((x) => ({ clipboard: [t, ...x.clipboard.filter((c) => c !== t)].slice(0, 8) })); }
    catch { toast("Clipboard access was blocked by the browser"); }
  };
  const tools: [string, any, () => void][] = [
    ["Screenshot", Camera, () => { rt.set({ edgeOpen: false }); setTimeout(screenshot, 300); }],
    ["Record", Video, () => { rt.set({ edgeOpen: false }); toggleRecording(); }],
    ["Calculator", Calculator, () => launchApp("calculator")],
    ["Torch", Flashlight, async () => { const on = !settings.get().qs.flash; if (await setTorch(on)) setQs("flash", on); }],
  ];
  return (
    <>
      {s.edgePanel && !r.locked && !r.edgeOpen && !r.recents && <div data-nodrag className="absolute right-0 z-[66] flex h-24 w-6 items-center justify-end" style={{ top: "28%", touchAction: "none" }}
        onPointerDown={(e) => { st.current = e.clientX; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }}
        onPointerUp={(e) => { if (st.current !== null && (st.current - e.clientX > 20 || Math.abs(st.current - e.clientX) < 5)) rt.set({ edgeOpen: true }); st.current = null; }}>
        <div className="h-16 w-[5px] rounded-l-full bg-white/60 shadow" />
      </div>}
      {r.edgeOpen && <div className="a-fade absolute inset-0 z-[88]" style={{ background: "rgba(0,0,0,.35)" }} onClick={() => rt.set({ edgeOpen: false })}>
        <div className="glass a-in absolute bottom-24 right-2 top-16 w-[250px] overflow-y-auto rounded-[32px] p-4 noscroll scroll-y" onClick={(e) => e.stopPropagation()}>
          <div className="mb-2 flex items-center gap-2 text-[13px] font-semibold"><PanelTop size={15} />Apps</div>
          <div className="mb-4 grid grid-cols-3 gap-3">{s.edgeApps.map((id) => <button key={id} aria-label={appById(id).name} className="flex flex-col items-center gap-1" onClick={(e) => launchApp(id, relRect(e.currentTarget.firstElementChild!))}><AppIcon id={id} size={42} /><span className="max-w-[60px] truncate text-[10px]">{appById(id).name}</span></button>)}</div>
          <div className="mb-2 flex items-center gap-2 text-[13px] font-semibold"><Zap size={15} />Tools</div>
          <div className="mb-4 grid grid-cols-4 gap-2">{tools.map(([n, I, f]) => <button key={n} onClick={f} aria-label={n} className="flex flex-col items-center gap-1"><span className="glass2 flex h-11 w-11 items-center justify-center rounded-full"><I size={18} /></span><span className="text-[9.5px]">{n}</span></button>)}</div>
          <div className="mb-2 flex items-center justify-between text-[13px] font-semibold"><span className="flex items-center gap-2"><ClipboardPaste size={15} />Clipboard</span><button onClick={paste} className="acc-txt text-[12px]">Paste now</button></div>
          {r.clipboard.length === 0 && <div className="sub text-[12px]">Tap “Paste now” to capture what you copied. Browsers only allow this on request.</div>}
          {r.clipboard.map((c, i) => <div key={i} className="glass2 mb-1.5 flex items-center gap-2 rounded-2xl px-3 py-2 text-[12px]"><span className="line-clamp-2 flex-1 break-all">{c}</span>
            <button aria-label="Copy" onClick={() => navigator.clipboard.writeText(c).then(() => toast("Copied"))}><Copy size={14} /></button>
            <button aria-label="Delete" onClick={() => rt.set((x) => ({ clipboard: x.clipboard.filter((_, k) => k !== i) }))}><Trash2 size={14} /></button></div>)}
        </div>
      </div>}
    </>
  );
}

/* ---------------- Floating shortcut ---------------- */
export function Floating() {
  const s = settings.use(); const r = rt.use(); const [pos, setPos] = useState({ x: 330, y: 400 }); const [open, setOpen] = useState(false);
  const d = useRef<{ ox: number; oy: number; px: number; py: number; moved: boolean } | null>(null);
  if (!s.floating || r.locked || r.screen === "off") return null;
  const acts: [string, any, () => void][] = [["Home", Home, goHome], ["Recents", LayoutGrid, () => rt.set({ recents: true })], ["Panel", Bell, () => rt.set({ panel: true })], ["Shot", Maximize2, () => setTimeout(screenshot, 200)]];
  return (
    <div data-nodrag className="absolute z-[72]" style={{ left: Math.min(Math.max(0, pos.x), r.w - 52), top: Math.min(Math.max(50, pos.y), r.h - 120), touchAction: "none" }}
      onPointerDown={(e) => { d.current = { ox: e.clientX, oy: e.clientY, px: pos.x, py: pos.y, moved: false }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { const a = d.current; if (!a) return; const sc = r.scale || 1; const dx = (e.clientX - a.ox) / sc, dy = (e.clientY - a.oy) / sc; if (Math.hypot(dx, dy) > 5) a.moved = true; if (a.moved) setPos({ x: a.px + dx, y: a.py + dy }); }}
      onPointerUp={() => { const a = d.current; d.current = null; if (a && !a.moved) setOpen((o) => !o); }}>
      {open && <div className="a-pop glass absolute bottom-14 right-0 flex flex-col gap-1 rounded-3xl p-2">{acts.map(([n, I, f]) => <button key={n} onPointerDown={(e) => e.stopPropagation()} onClick={() => { setOpen(false); f(); }} className="flex w-24 items-center gap-2 rounded-2xl px-3 py-2 text-[13px] active:bg-black/10"><I size={16} />{n}</button>)}</div>}
      <div className="flex h-[46px] w-[46px] items-center justify-center rounded-full text-white shadow-xl" style={{ background: "var(--accent)", opacity: 0.92 }}><Zap size={20} /></div>
    </div>
  );
}

/* ---------------- Volume panel ---------------- */
export function VolumePanel() {
  const r = rt.use(); const s = settings.use(); const [, force] = useState(0); useTick(500, Date.now() - r.volPanel < 3000);
  const bar = useRef<HTMLDivElement>(null); const drag = useRef(false);
  useEffect(() => { const t = setTimeout(() => force((n) => n + 1), 3100); return () => clearTimeout(t); }, [r.volPanel]);
  if (Date.now() - r.volPanel > 3000) return null;
  const mode = s.soundMode; const ModeIcon = mode === "mute" ? VolumeX : mode === "vibrate" ? Vibrate : Volume2;
  const channels = [
    { key: "media" as const, label: "Media", icon: Volume2 },
    { key: "ring" as const, label: "Ringtone", icon: Bell },
    { key: "notif" as const, label: "Notifications", icon: BellOff },
    { key: "alarm" as const, label: "Alarm", icon: Zap },
  ];
  return (
    <div data-nodrag className="a-in absolute right-3 top-[118px] z-[110] flex w-[82px] flex-col items-center gap-3 rounded-[30px] px-2 py-4"
      style={{ touchAction: "none", background: "linear-gradient(160deg,rgba(245,249,255,.98),rgba(222,235,248,.97))", color: "#162536", border: "1px solid rgba(255,255,255,.9)", boxShadow: "0 14px 38px rgba(0,0,0,.28)" }}>
      <button aria-label="Change sound mode" className="flex h-11 w-11 items-center justify-center rounded-full" style={{ background: "#d4e8f8", color: "#087fc6" }}
        onClick={() => { patch({ soundMode: mode === "sound" ? "vibrate" : mode === "vibrate" ? "mute" : "sound" }); rt.set({ volPanel: Date.now() }); }}><ModeIcon size={20} /></button>
      {channels.map(({ key, label, icon: Icon }) => (
        <div key={key} className="flex w-full flex-col items-center gap-1">
          <Icon size={15} />
          <div className="text-[9px] font-semibold">{label}</div>
          <div ref={key === "media" ? bar : undefined} className="relative h-[105px] w-[30px] overflow-hidden rounded-full"
            style={{ background: "#cbd8e5", touchAction: "none" }}
            onPointerDown={(ev) => { drag.current = true; (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId); const b = ev.currentTarget.getBoundingClientRect(); const p = Math.round(Math.max(0, Math.min(1, 1 - (ev.clientY - b.top) / b.height)) * 100); settings.set((x) => ({ vol: { ...x.vol, [key]: p } })); rt.set({ volPanel: Date.now() }); }}
            onPointerMove={(ev) => { if (!drag.current) return; const b = ev.currentTarget.getBoundingClientRect(); const p = Math.round(Math.max(0, Math.min(1, 1 - (ev.clientY - b.top) / b.height)) * 100); settings.set((x) => ({ vol: { ...x.vol, [key]: p } })); rt.set({ volPanel: Date.now() }); }}
            onPointerUp={() => { drag.current = false; }}>
            <div className="absolute inset-x-0 bottom-0 rounded-full" style={{ height: s.vol[key] + "%", background: "linear-gradient(180deg,#42bdf0,#0787d2)" }} />
          </div>
          <div className="text-[10px] font-semibold">{s.vol[key]}</div>
        </div>
      ))}
      <div className="mt-1 h-px w-full" style={{ background: "#c6d6e4" }} />
      <button aria-label="Open sound settings" className="text-[10px] font-semibold" style={{ color: "#087fc6" }} onClick={() => { rt.set({ volPanel: 0 }); toast("Sound settings are available in the app Settings preview"); }}>Sound</button>
    </div>
  );
}
