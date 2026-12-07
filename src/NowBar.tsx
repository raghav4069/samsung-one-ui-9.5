import { useState, type ReactNode } from "react";
import { BatteryCharging, Flashlight, Mic, MicOff, Music2, Navigation, Pause, Phone, PhoneOff, Play, SkipForward, Square, Timer, Volume2, Watch, Video, Flag, RotateCcw, X, Hourglass } from "lucide-react";
import { rt, settings, patch, setQs, musicPos } from "./store";
import { TRACKS, fmtTime, musicSkip, musicToggle, setTorch, toggleRecording, useBattery, useTick } from "./lib";

export const swElapsed = (sw = settings.get().sw) => sw.acc + (sw.start ? Date.now() - sw.start : 0);
export const swToggle = () => { const sw = settings.get().sw; patch({ sw: sw.start ? { ...sw, acc: sw.acc + Date.now() - sw.start, start: null } : { ...sw, start: Date.now() } }); };
export const swLap = () => { const sw = settings.get().sw; patch({ sw: { ...sw, laps: [swElapsed(sw), ...sw.laps] } }); };
export const swReset = () => patch({ sw: { start: null, acc: 0, laps: [] } });
export const startTimer = (sec: number) => patch({ timer: { end: Date.now() + sec * 1000, total: sec * 1000 } });

export interface Activity { id: string; kind: string; title: string; sub: string; progress?: number; icon: ReactNode; color: string; controls: { icon: ReactNode; label: string; on: () => void }[] }

export function useActivities(): Activity[] {
  const s = settings.use(); const r = rt.use(); const b = useBattery();
  const out: Activity[] = [];
  const active = !!(r.call || r.music.playing || s.timer || s.sw.start || r.nav || r.recording || s.qs.flash || (b.charging && b.supported));
  useTick(1000, active);
  const now = Date.now();
  if (s.nowbar.calls && r.call) out.push({ id: "call", kind: "Active call", title: r.call.name, sub: fmtTime((now - r.call.start) / 1000) + (r.call.speaker ? " · Speaker" : ""), icon: <Phone size={16} />, color: "#22b45a", controls: [
    { icon: r.call.muted ? <MicOff size={18} /> : <Mic size={18} />, label: "Mute", on: () => rt.set({ call: { ...r.call!, muted: !r.call!.muted } }) },
    { icon: <Volume2 size={18} />, label: "Speaker", on: () => rt.set({ call: { ...r.call!, speaker: !r.call!.speaker } }) },
    { icon: <PhoneOff size={18} />, label: "End", on: () => rt.set({ call: null }) }] });
  if (s.nowbar.music && (r.music.playing || r.music.base > 0)) { const t = TRACKS[r.music.idx]; const pos = musicPos(r.music, t.len); out.push({ id: "music", kind: "Now playing", title: t.title, sub: `${t.artist} · ${fmtTime(pos)} / ${fmtTime(t.len)}`, progress: pos / t.len, icon: <Music2 size={16} />, color: "#f43f5e", controls: [
    { icon: r.music.playing ? <Pause size={18} /> : <Play size={18} />, label: "Play", on: musicToggle }, { icon: <SkipForward size={18} />, label: "Next", on: () => musicSkip(1) },
    { icon: <X size={18} />, label: "Stop", on: () => rt.set({ music: { ...r.music, playing: false, base: 0, since: now } }) }] }); }
  if (s.nowbar.timer && s.timer) { const left = (s.timer.end - now) / 1000; out.push({ id: "timer", kind: "Timer", title: fmtTime(left), sub: "of " + fmtTime(s.timer.total / 1000), progress: 1 - (s.timer.end - now) / s.timer.total, icon: <Hourglass size={16} />, color: "#f59e0b", controls: [
    { icon: <Timer size={18} />, label: "+1 min", on: () => patch({ timer: { end: s.timer!.end + 60000, total: s.timer!.total + 60000 } }) }, { icon: <X size={18} />, label: "Cancel", on: () => patch({ timer: null }) }] }); }
  if (s.nowbar.stopwatch && (s.sw.start || (s.sw.acc > 0))) out.push({ id: "sw", kind: "Stopwatch", title: fmtTime(swElapsed(s.sw) / 1000), sub: s.sw.start ? "Running" + (s.sw.laps.length ? ` · ${s.sw.laps.length} laps` : "") : "Paused", icon: <Watch size={16} />, color: "#0ea5e9", controls: [
    { icon: s.sw.start ? <Pause size={18} /> : <Play size={18} />, label: "Toggle", on: swToggle }, { icon: <Flag size={18} />, label: "Lap", on: swLap }, { icon: <RotateCcw size={18} />, label: "Reset", on: swReset }] });
  if (s.nowbar.nav && r.nav) { const left = Math.max(0, r.nav.dur - (now - r.nav.start) / 1000); out.push({ id: "nav", kind: "Navigation", title: "To " + r.nav.dest, sub: left > 0 ? fmtTime(left) + " remaining" : "You have arrived", progress: 1 - left / r.nav.dur, icon: <Navigation size={16} />, color: "#10b981", controls: [{ icon: <Square size={18} />, label: "Stop", on: () => rt.set({ nav: null }) }] }); }
  if (r.recording) out.push({ id: "rec", kind: "Screen recorder", title: "Recording…", sub: "Tap stop to save to Downloads", icon: <Video size={16} />, color: "#ef4444", controls: [{ icon: <Square size={18} />, label: "Stop", on: toggleRecording }] });
  if (s.qs.flash) out.push({ id: "torch", kind: "Flashlight", title: "Flashlight is on", sub: "Torch active", icon: <Flashlight size={16} />, color: "#eab308", controls: [{ icon: <X size={18} />, label: "Off", on: () => { setTorch(false); setQs("flash", false); } }] });
  if (s.nowbar.charging && b.supported && b.charging) out.push({ id: "chg", kind: "Charging", title: b.level + "%", sub: isFinite(b.chargingTime) && b.chargingTime > 0 ? `Full in ~${Math.round(b.chargingTime / 60)} min` : b.level >= 100 ? "Fully charged" : "Charging", progress: b.level / 100, icon: <BatteryCharging size={16} />, color: "#22c55e", controls: [] });
  return out;
}

export function NowCard({ a, expanded, onToggle, light }: { a: Activity; expanded: boolean; onToggle: () => void; light?: boolean }) {
  return (
    <div className="a-notif overflow-hidden text-white transition-all t-med" style={{ background: light ? "var(--card)" : "rgba(18,18,22,.86)", color: light ? "var(--text)" : "#fff", borderRadius: expanded ? 30 : 26, backdropFilter: "blur(22px)" }}>
      <button onClick={onToggle} className="flex w-full items-center gap-3 px-4 py-3 text-left" aria-expanded={expanded}>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white" style={{ background: a.color }}>{a.icon}</div>
        <div className="min-w-0 flex-1"><div className="text-[11px] opacity-60">{a.kind}</div><div className="truncate text-[15px] font-semibold tabular-nums">{a.title}</div></div>
        {a.id === "music" && rt.get().music.playing && <span className="eq flex h-4 items-end gap-0.5 text-white"><span style={{ height: "60%" }} /><span style={{ height: "100%" }} /><span style={{ height: "40%" }} /></span>}
        {!expanded && <div className="text-[12px] opacity-70 tabular-nums">{a.sub.split(" · ")[0].slice(0, 14)}</div>}
      </button>
      {a.progress !== undefined && <div className="mx-4 mb-3 h-1.5 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full transition-all" style={{ width: Math.min(100, Math.max(0, a.progress * 100)) + "%", background: a.color, transitionDuration: "900ms", transitionTimingFunction: "linear" }} /></div>}
      {expanded && <div className="a-fade px-4 pb-4">
        <div className="mb-3 text-[13px] opacity-70 tabular-nums">{a.sub}</div>
        {a.controls.length > 0 && <div className="flex gap-2">{a.controls.map((c) => <button key={c.label} onClick={c.on} className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white/15 py-2.5 text-[13px] active:scale-95 transition-transform t-fast">{c.icon}{c.label}</button>)}</div>}
      </div>}
    </div>
  );
}

export function NowChip() {
  const acts = useActivities(); const r = rt.use();
  if (!acts.length || r.locked || r.panel || r.screen === "off") return null;
  const a = acts[0];
  return (
    <button aria-label="Now Bar live activities" onClick={() => rt.set({ nowOpen: !r.nowOpen })} data-nodrag
      className="a-pop absolute left-1/2 z-[58] flex -translate-x-1/2 items-center gap-2 rounded-full bg-black py-1 pl-1 pr-3 text-white shadow-lg transition-all t-med" style={{ top: 38 }}>
      <span className="flex h-6 w-6 items-center justify-center rounded-full" style={{ background: a.color }}>{a.icon}</span>
      <span className="max-w-[110px] truncate text-[12px] font-semibold tabular-nums">{a.title}</span>
      {acts.length > 1 && <span className="flex gap-0.5">{acts.slice(1, 4).map((x) => <span key={x.id} className="h-1.5 w-1.5 rounded-full" style={{ background: x.color }} />)}</span>}
    </button>
  );
}

export function NowStack() {
  const acts = useActivities(); const r = rt.use(); const [open, setOpen] = useState<string | null>(null);
  if (!r.nowOpen || !acts.length || r.locked) return null;
  return (
    <div className="a-fade absolute inset-0 z-[59] bg-black/30" onClick={() => rt.set({ nowOpen: false })} style={{ backdropFilter: "blur(4px)" }}>
      <div className="absolute inset-x-3 top-[76px] flex flex-col gap-2.5" onClick={(e) => e.stopPropagation()}>
        {acts.map((a) => <NowCard key={a.id} a={a} expanded={open === a.id || acts.length === 1} onToggle={() => setOpen(open === a.id ? null : a.id)} />)}
        <div className="text-center text-[11px] text-white/70">Live activities from this session · manage in Settings › Now Bar</div>
      </div>
    </div>
  );
}
