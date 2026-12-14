import { useRef, useState } from "react";
import { Wifi, Bluetooth, ArrowUpDown, Plane, Flashlight, RotateCw, BatteryCharging, Moon, BellOff, Video, Camera, ClipboardList, Settings as Cog, Power, Sun, Volume2, Pencil, X, Check, ChevronLeft, ChevronRight, Trash2, Play, Pause, SkipBack, SkipForward, History, Lock } from "lucide-react";
import { appById } from "./data";
import { rt, settings, patch, setQs, openSettings, lockPhone, toast, dismissNotif, clearNotifs, DEFAULT_QS, launchApp } from "./store";
import { Slider, AppIcon } from "./ui";
import { TRACKS, beep, musicSkip, musicToggle, screenshot, setTorch, toggleRecording, useTick } from "./lib";

const TILES: Record<string, { name: string; icon: any }> = {
  wifi: { name: "Wi-Fi", icon: Wifi }, bt: { name: "Bluetooth", icon: Bluetooth }, data: { name: "Mobile data", icon: ArrowUpDown }, airplane: { name: "Airplane", icon: Plane },
  flash: { name: "Flashlight", icon: Flashlight }, rotate: { name: "Auto rotate", icon: RotateCw }, saver: { name: "Battery saver", icon: BatteryCharging }, dark: { name: "Dark mode", icon: Moon },
  dnd: { name: "Do not disturb", icon: BellOff }, record: { name: "Screen record", icon: Video }, shot: { name: "Screenshot", icon: Camera }, clip: { name: "Clipboard", icon: ClipboardList },
};

function tileSub(k: string, on: boolean, online: boolean) {
  if (k === "wifi") return on ? (online ? "Connected" : "No internet") : "Off";
  if (k === "bt") return on ? "On" : "Off";
  if (k === "data") return settings.get().qs.airplane ? "Off" : on ? "On" : "Off";
  if (k === "rotate") return on ? "Auto" : "Portrait";
  if (k === "shot" || k === "clip") return "Tap";
  return on ? "On" : "Off";
}

export function QuickPanel() {
  const s = settings.use(); const r = rt.use(); useTick(30000, r.panel);
  const [edit, setEdit] = useState(false); const [vol, setVol] = useState(false);
  const st = useRef<number | null>(null);
  const press = useRef<number | undefined>(undefined); const fired = useRef(false);

  const act = async (k: string) => {
    const on = s.qs[k];
    switch (k) {
      case "flash": { const ok = await setTorch(!on); if (ok) setQs("flash", !on); break; }
      case "record": rt.set({ panel: false }); await toggleRecording(); break;
      case "shot": rt.set({ panel: false }); setTimeout(screenshot, 300); break;
      case "clip": rt.set({ panel: false, edgeOpen: true }); break;
      case "dark": patch({ dark: !on }); setQs("dark", !on); break;
      case "airplane": setQs("airplane", !on); toast(!on ? "Airplane mode on (emulated)" : "Airplane mode off"); break;
      case "saver": setQs("saver", !on); toast(!on ? "Battery saver: animations & blur reduced" : "Battery saver off"); break;
      default: setQs(k, !on);
    }
  };
  const longAct = (k: string) => { const m: Record<string, string> = { wifi: "wifi", bt: "bluetooth", data: "mobile", airplane: "connections", saver: "care", dark: "display", dnd: "notifications", rotate: "display", flash: "display" }; openSettings(m[k] ?? "connections"); };
  const tiles = s.qsTiles;
  const moveTile = (i: number, d: number) => { const n = [...tiles]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; patch({ qsTiles: n }); };
  const track = TRACKS[r.music.idx];

  const nl = r.notifs;
  const hide = (app: string) => (s.al.enabled && s.al.hideNotif && s.al.locked.includes(app)) || (r.locked && s.notif.hideOnLock);

  return (
    <>
      {/* swipe-down hotspot on the status bar */}
      {!r.panel && <div data-nodrag aria-hidden className="absolute inset-x-0 top-0 z-[64] h-[30px]" style={{ touchAction: "none" }}
        onPointerDown={(e) => { st.current = e.clientY; (e.target as HTMLElement).setPointerCapture(e.pointerId); }}
        onPointerUp={(e) => { if (st.current !== null && e.clientY - st.current > 24) rt.set({ panel: true }); st.current = null; }} />}
      <div className="absolute inset-0 z-[90] transition-all t-med" style={{ transform: r.panel ? "none" : "translateY(-104%)", opacity: r.panel ? 1 : 0, pointerEvents: r.panel ? "auto" : "none", background: "rgba(0,0,0,.35)", backdropFilter: "blur(" + s.blurAmt + "px)" }}
        onClick={() => rt.set({ panel: false })}>
        <div className="glass mx-2 mt-2 flex max-h-[96%] flex-col overflow-hidden" style={{ borderRadius: 30, background: "linear-gradient(155deg, rgba(7,22,42,.98), rgba(12,48,78,.97))", border: "1px solid rgba(86,190,255,.28)", color: "#f4faff", boxShadow: "0 24px 70px rgba(0,0,0,.42)" }} onClick={(e) => e.stopPropagation()}>
          <div className="scroll-y noscroll flex-1 px-4 pb-3 pt-[42px]">
            <div className="mb-3 flex items-center justify-between px-1">
              <div><div className="text-[34px] font-light leading-none">{new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}</div>
                <div className="sub mt-1 text-[13px]">{new Date().toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })}</div></div>
              <div className="flex gap-2">
                <button aria-label="Lock phone" onClick={lockPhone} className="glass2 flex h-10 w-10 items-center justify-center rounded-full"><Power size={18} /></button>
                <button aria-label="Settings" onClick={() => openSettings()} className="glass2 flex h-10 w-10 items-center justify-center rounded-full"><Cog size={18} /></button>
                <button aria-label={edit ? "Done editing" : "Edit tiles"} onClick={() => setEdit(!edit)} className="glass2 flex h-10 w-10 items-center justify-center rounded-full">{edit ? <Check size={18} /> : <Pencil size={18} />}</button>
              </div>
            </div>

            {edit ? (
              <div className="a-fade mb-3">
                <div className="sub mb-2 px-1 text-[12px]">Tap to show/hide · arrows reorder</div>
                <div className="grid grid-cols-4 gap-x-2 gap-y-3">
                  {tiles.map((k, i) => { const T = TILES[k]; return <div key={k} className="flex flex-col items-center gap-1">
                    <div className="relative flex h-14 w-14 items-center justify-center rounded-full acc-bg text-white"><T.icon size={22} />
                      <button aria-label="Remove tile" onClick={() => patch({ qsTiles: tiles.filter((x) => x !== k) })} className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white"><X size={12} /></button></div>
                    <div className="flex items-center gap-1"><button aria-label="Move left" onClick={() => moveTile(i, -1)}><ChevronLeft size={14} /></button><span className="text-[10.5px]">{T.name.split(" ")[0]}</span><button aria-label="Move right" onClick={() => moveTile(i, 1)}><ChevronRight size={14} /></button></div>
                  </div>; })}
                </div>
                <div className="sub mb-1.5 mt-4 px-1 text-[12px]">Available</div>
                <div className="flex flex-wrap gap-2">
                  {DEFAULT_QS.filter((k) => !tiles.includes(k)).map((k) => <button key={k} onClick={() => patch({ qsTiles: [...tiles, k] })} className="glass2 flex items-center gap-1.5 rounded-full px-3 py-2 text-[12px]"><span>+</span>{TILES[k].name}</button>)}
                  {DEFAULT_QS.every((k) => tiles.includes(k)) && <span className="sub text-[12px]">All tiles are active</span>}
                </div>
              </div>
            ) : (
              <div className="mb-3 grid grid-cols-4 gap-x-2 gap-y-3">
                {tiles.map((k) => {
                  const T = TILES[k]; const on = k === "record" ? r.recording : k === "shot" || k === "clip" ? false : !!s.qs[k];
                  return (
                    <button key={k} aria-pressed={on} className="flex flex-col items-center gap-1.5 active:scale-95 transition-transform t-fast"
                      onPointerDown={() => { fired.current = false; press.current = window.setTimeout(() => { fired.current = true; longAct(k); }, 520); }}
                      onPointerUp={() => clearTimeout(press.current)} onPointerLeave={() => clearTimeout(press.current)}
                      onClick={() => { if (!fired.current) act(k); }}>
                      <div className="flex h-[58px] w-full items-center justify-center rounded-[19px] transition-colors t-fast" style={{ background: on ? "linear-gradient(135deg,#087fce,#32b9ed)" : "rgba(255,255,255,.105)", color: "#f5fbff", border: on ? "1px solid rgba(120,220,255,.42)" : "1px solid rgba(255,255,255,.08)", boxShadow: on ? "0 7px 20px rgba(0,145,220,.2)" : "none" }}><T.icon size={22} /></div>
                      <div className="text-[11px] leading-tight text-center text-white/95">{T.name}</div>
                      <div className="-mt-1 text-[10px] text-sky-100/65">{k === "record" ? (r.recording ? "Recording" : "Tap") : tileSub(k, !!s.qs[k], r.online)}</div>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mb-2.5"><Slider value={s.brightness} min={5} onChange={(v) => patch({ brightness: v })} label="Brightness" icon={<Sun size={18} />} /></div>
            <button onClick={() => setVol(!vol)} className="glass2 mb-2.5 flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-left text-[13px]"><Volume2 size={18} /><span className="flex-1">Volume · Media {s.vol.media}%</span><span className="sub">{vol ? "Hide" : "Show"}</span></button>
            {vol && <div className="a-fade glass2 mb-2.5 space-y-1 rounded-3xl p-3">
              {(["media", "ring", "notif", "alarm"] as const).map((k) => <div key={k}><div className="sub px-1 text-[11px] capitalize">{k === "notif" ? "Notifications" : k === "ring" ? "Ringtone" : k}</div><Slider thin value={s.vol[k]} onChange={(v) => { settings.set((x) => ({ vol: { ...x.vol, [k]: v } })); }} label={k + " volume"} /></div>)}
              <button onClick={() => beep(s.vol.media)} className="acc-txt mt-1 w-full text-center text-[12px]">Play test sound</button>
            </div>}

            {(r.music.playing || r.music.base > 0) && <div className="a-pop glass2 mb-3 flex items-center gap-3 rounded-3xl p-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl text-white" style={{ background: "#f43f5e" }}>{r.music.playing ? <span className="eq flex h-5 items-end gap-0.5"><span style={{ height: "60%" }} /><span style={{ height: "100%" }} /><span style={{ height: "40%" }} /></span> : <Pause size={20} />}</div>
              <div className="min-w-0 flex-1"><div className="truncate text-[15px] font-semibold">{track.title}</div><div className="sub text-[12px]">{track.artist}</div></div>
              <button aria-label="Previous" onClick={() => musicSkip(-1)}><SkipBack size={20} /></button>
              <button aria-label="Play or pause" onClick={musicToggle} className="flex h-10 w-10 items-center justify-center rounded-full acc-bg text-white">{r.music.playing ? <Pause size={18} /> : <Play size={18} />}</button>
              <button aria-label="Next" onClick={() => musicSkip(1)}><SkipForward size={20} /></button>
            </div>}

            <div className="mb-1.5 flex items-center justify-between px-1">
              <div className="text-[14px] font-semibold text-white">Notifications</div>
              <div className="flex gap-3 text-[12px]">
                <button className="flex items-center gap-1 acc-txt" onClick={() => openSettings("notifications")}><History size={13} />History</button>
                {nl.length > 0 && <button className="flex items-center gap-1 acc-txt" onClick={clearNotifs}><Trash2 size={13} />Clear all</button>}
              </div>
            </div>
            {nl.length === 0 && <div className="glass2 mb-2 rounded-3xl py-6 text-center text-[13px] text-sky-100/70">{s.qs.dnd ? "Do not disturb is on" : "No notifications"}</div>}
            <div className="flex flex-col gap-1.5">
              {nl.map((n) => { const h = hide(n.app); return (
                <div key={n.id} className="a-notif flex items-start gap-3 rounded-3xl p-3" style={{ background: "rgba(255,255,255,.09)", border: "1px solid rgba(130,205,255,.13)" }} onClick={() => { dismissNotif(n.id); launchApp(n.app); }}>
                  <AppIcon id={n.app} size={34} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1 text-[11px] sub"><span>{appById(n.app).name}</span><span>· {new Date(n.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>{h && <Lock size={10} />}</div>
                    <div className="truncate text-[14px] font-semibold">{h ? "Sensitive content hidden" : n.title}</div>
                    {s.notif.style === "detailed" && <div className="text-[13px] leading-snug text-sky-50/70">{h ? "Unlock the app to view" : n.body}</div>}
                  </div>
                  <button aria-label="Dismiss" onClick={(e) => { e.stopPropagation(); dismissNotif(n.id); }} className="sub p-1"><X size={16} /></button>
                </div>); })}
            </div>
            <div className="sub mt-3 px-2 text-center text-[10.5px] leading-snug">Toggles act on this emulated phone. A native Android 10 build would open the system panel for Wi-Fi, Bluetooth &amp; data because apps can no longer change them directly.</div>
          </div>
          <div className="flex justify-center py-2" style={{ touchAction: "none" }}
            onPointerDown={(e) => { st.current = e.clientY; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }}
            onPointerUp={(e) => { if (st.current !== null && e.clientY - st.current < -20) rt.set({ panel: false }); else if (st.current !== null && Math.abs(e.clientY - st.current) < 6) rt.set({ panel: false }); st.current = null; }}>
            <div className="h-1.5 w-12 rounded-full bg-black/25 dark:bg-white/30" style={{ background: "var(--sub)", opacity: 0.5 }} />
          </div>
        </div>
      </div>
    </>
  );
}
