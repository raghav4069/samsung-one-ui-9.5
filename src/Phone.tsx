import { useEffect, useRef, useState } from "react";
import { Battery, BatteryCharging, Signal, Wifi, WifiOff, Plane, BellOff, Volume2 } from "lucide-react";
import { FONTS } from "./data";
import { rt, settings, goBack, goHome, lockPhone, wake, notify, patch, launchApp } from "./store";
import { synthStart, synthStop, synthVol, useBattery, useTick, beep } from "./lib";
import { wpStyle } from "./ui";
import { Launcher } from "./Launcher";
import { Drawer } from "./Drawer";
import { AppWindow } from "./Apps";
import { Recents, EdgePanel, Floating, VolumePanel } from "./Extras";
import { LockScreen, AodScreen } from "./LockScreen";
import { AppLockOverlay } from "./AppLockUI";
import { QuickPanel } from "./QuickPanel";
import { NowChip, NowStack } from "./NowBar";
import { Setup } from "./Setup";
import { TRACKS } from "./lib";

function Engine() {
  // single light 1s heartbeat: timer completion, idle auto-lock, music progression
  useEffect(() => {
    const i = setInterval(() => {
      const s = settings.get(); const r = rt.get();
      if (s.timer && Date.now() >= s.timer.end) {
        patch({ timer: null }); notify("clock", "Timer", "Your timer has finished"); beep(s.vol.alarm, 660); setTimeout(() => beep(s.vol.alarm, 880), 300);
      }
      if (r.music.playing) {
        const pos = r.music.base + (Date.now() - r.music.since) / 1000;
        if (pos >= TRACKS[r.music.idx].len) { const idx = (r.music.idx + 1) % TRACKS.length; rt.set({ music: { playing: true, idx, base: 0, since: Date.now() } }); synthStart(idx); }
      }
      if (s.screenTimeout > 0 && r.screen === "on" && !r.locked && Date.now() - r.lastActive > s.screenTimeout * 1000 && !r.recording) lockPhone();
    }, 1000);
    return () => clearInterval(i);
  }, []);
  const r = rt.use();
  useEffect(() => { if (r.music.playing) synthStart(r.music.idx); else synthStop(); }, [r.music.playing, r.music.idx]);
  useEffect(() => { const f = () => synthVol(); return settings.subscribe(f); }, []);
  useEffect(() => {
    const on = () => rt.set({ online: true }), off = () => rt.set({ online: false });
    window.addEventListener("online", on); window.addEventListener("offline", off); rt.set({ online: navigator.onLine });
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);
  return null;
}

function StatusBar({ dark }: { dark: boolean }) {
  useTick(15000);
  const s = settings.use(); const r = rt.use(); const b = useBattery();
  const d = new Date(); const t = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", hour12: false });
  const apps = Array.from(new Set(r.notifs.map((n) => n.app))).slice(0, 4);
  const col = dark ? "#111" : "#fff";
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-[101] flex h-[38px] items-center justify-between px-6 text-[13px] font-semibold" style={{ color: col }}>
      <div className="flex items-center gap-1.5"><span>{t}</span>{apps.map((a) => <span key={a} className="h-1.5 w-1.5 rounded-full" style={{ background: col }} />)}</div>
      <div className="absolute left-1/2 top-[10px] h-[13px] w-[13px] -translate-x-1/2 rounded-full bg-black" />
      <div className="flex items-center gap-1.5">
        {s.qs.dnd && <BellOff size={13} />}
        {s.soundMode !== "sound" && <Volume2 size={13} className="opacity-70" />}
        {s.qs.airplane ? <Plane size={13} /> : <>{s.qs.wifi && r.online ? <Wifi size={14} /> : <WifiOff size={14} />}{s.qs.data && <Signal size={13} />}</>}
        <span className="flex items-center gap-0.5 text-[12px]">{b.supported ? b.level + "%" : ""}{b.charging ? <BatteryCharging size={16} /> : <Battery size={16} />}</span>
      </div>
    </div>
  );
}

function NavPill() {
  const r = rt.use(); const st = useRef<{ x: number; y: number; t: number } | null>(null);
  const [off, setOff] = useState({ x: 0, y: 0 });
  const dark = !!r.openApp && !settings.get().dark;
  return (
    <div className="absolute inset-x-0 bottom-0 z-[75] flex h-[26px] items-end justify-center pb-2" style={{ touchAction: "none" }}
      onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); st.current = { x: e.clientX, y: e.clientY, t: Date.now() }; }}
      onPointerMove={(e) => { if (st.current) setOff({ x: Math.max(-60, Math.min(60, (e.clientX - st.current.x) / 2)), y: Math.min(0, (e.clientY - st.current.y) / 2) }); }}
      onPointerUp={(e) => {
        const a = st.current; st.current = null; setOff({ x: 0, y: 0 }); if (!a) return;
        const dx = e.clientX - a.x, dy = e.clientY - a.y, dt = Date.now() - a.t;
        if (dy < -40 && Math.abs(dy) > Math.abs(dx)) { if (dt > 420) rt.set({ recents: true, panel: false, drawer: false, nowOpen: false }); else goHome(); }
        else if (Math.abs(dx) > 60) { const rec = rt.get().recentApps; const cur = rt.get().openApp?.id; const nxt = rec.find((x) => x !== cur); if (nxt) { if (cur) rt.set({ openApp: null, closing: false }); setTimeout(() => launchApp(nxt), 10); } }
        else if (Math.abs(dx) < 8 && Math.abs(dy) < 8) goBack();
      }}
      onPointerCancel={() => { st.current = null; setOff({ x: 0, y: 0 }); }}>
      <div className="h-[5px] w-[120px] rounded-full transition-transform" style={{ background: dark ? "#111" : "#fff", opacity: 0.85, transform: `translate(${off.x}px, ${off.y}px)` }} title="Swipe up: Home · swipe up & hold: Recents · swipe sideways: previous app · tap: Back" />
    </div>
  );
}

function EdgeBack() {
  const r = rt.use(); const st = useRef<{ x: number; side: "l" | "r"; y: number } | null>(null);
  const active = !!r.openApp || r.recents || r.panel || !!r.lockFor || r.drawer;
  if (!active || r.locked) return null;
  const end = (e: React.PointerEvent) => { const a = st.current; st.current = null; if (a && Math.abs(e.clientX - a.x) > 50 * (1)) { if ((a.side === "l" && e.clientX > a.x) || (a.side === "r" && e.clientX < a.x)) goBack(); } };
  const zone = (side: "l" | "r") => (
    <div className="absolute z-[70]" style={{ [side === "l" ? "left" : "right"]: 0, top: side === "r" ? "45%" : 60, bottom: 40, width: 14, touchAction: "none" }}
      onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); st.current = { x: e.clientX, y: e.clientY, side }; }} onPointerUp={end} onPointerCancel={() => (st.current = null)} />
  );
  return <>{zone("l")}{zone("r")}</>;
}

export function Phone() {
  const s = settings.use(); const r = rt.use();
  const [box, setBox] = useState({ w: 390, h: 844, scale: 1, framed: true });
  useEffect(() => {
    const f = () => {
      const iw = window.innerWidth, ih = window.innerHeight;
      if (iw < 520) setBox({ w: iw, h: ih, scale: 1, framed: false });
      else { const sc = Math.min(1, (ih - 24) / 884); setBox({ w: 390, h: 844, scale: sc, framed: true }); }
    };
    f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f);
  }, []);
  useEffect(() => { rt.set({ w: box.w, h: box.h, scale: box.scale }); }, [box]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") goBack(); if (e.key === "Home") goHome(); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, []);

  const font = FONTS.find((f) => f.id === s.font)?.css;
  const spd = s.qs.saver ? 0.001 : s.animScale;
  const dark = s.dark;
  const fx = s.glass && !s.qs.saver;
  const pages = s.pages.length;
  const wpDark = false;
  const sbDark = (!!r.openApp && !r.panel && !dark && !r.closing) || (r.panel && !dark);
  const filters = [s.grayscale || s.qs.saver ? "grayscale(1)" : "", s.invert ? "invert(1) hue-rotate(180deg)" : ""].filter(Boolean).join(" ");
  void wpDark;

  const content = (
    <div className={`phone relative overflow-hidden bg-black ${dark ? "dark" : ""} th-${s.theme} ${fx ? "" : "nofx"} ${s.boldText ? "bold" : ""} ${s.highContrast ? "hc" : ""}`}
      onPointerDownCapture={() => { rt.set({ lastActive: Date.now() }); }}
      style={{ width: box.w, height: box.h, borderRadius: box.framed ? 44 : 0, ["--accent" as any]: s.accent, ["--r" as any]: s.cardRadius + "px", ["--spd" as any]: spd, ["--blur" as any]: s.blurAmt + "px", ["--fs" as any]: s.fontScale, ["--wa" as any]: s.widgetAlpha, fontFamily: font, filter: filters || undefined }}>
      <Engine />
      {/* wallpaper */}
      <div className="absolute inset-y-0 transition-transform t-slow" style={{ ...wpStyle(s.wallpaper, s.customWallpaper), width: s.parallax ? "128%" : "100%", left: 0, transform: s.parallax && pages > 1 ? `translateX(${-(r.page / (pages - 1)) * 28}%)` : "none", filter: r.drawer || r.panel ? "brightness(.8)" : "none" }} />
      <div className="absolute inset-0 bg-black/10" />

      {r.screen === "on" && !s.setupDone && <Setup />}
      {s.setupDone && <>
        <Launcher />
        <Drawer />
        <AppWindow />
        <Recents />
        <EdgePanel />
        <Floating />
        <NowChip />
        <NowStack />
        {r.locked && r.screen === "on" && <LockScreen />}
        <QuickPanel />
        <AppLockOverlay />
        <VolumePanel />
      </>}
      <StatusBar dark={sbDark} />
      {s.setupDone && !r.locked && <EdgeBack />}
      {s.setupDone && !r.locked && <NavPill />}

      {/* toast */}
      {r.toast && <div key={r.toast} className="a-up pointer-events-none absolute inset-x-6 bottom-20 z-[120] rounded-full bg-black/80 px-4 py-2.5 text-center text-[13px] text-white glass2" style={{ background: "rgba(20,20,24,.88)" }}>{r.toast}</div>}
      {/* brightness */}
      <div className="pointer-events-none absolute inset-0 z-[130] bg-black" style={{ opacity: (1 - s.brightness / 100) * 0.7 }} />
      {/* screen off / AOD */}
      {r.screen === "off" && <AodScreen />}
      {r.recording && <div className="pointer-events-none absolute left-1/2 top-[8px] z-[140] -translate-x-1/2"><span className="a-pulse block h-2 w-2 rounded-full bg-red-500" style={{ marginLeft: 26 }} /></div>}
    </div>
  );

  if (!box.framed) return <div style={{ width: "100vw", height: "100vh" }}>{content}</div>;
  return (
    <div style={{ width: 390 * box.scale + 20, height: 844 * box.scale + 20 }} className="relative">
      <div style={{ transform: `scale(${box.scale})`, transformOrigin: "0 0", width: 410, height: 864 }} className="absolute left-0 top-0">
        <div className="relative rounded-[54px] p-[10px]" style={{ background: "linear-gradient(145deg,#3a3d45,#16171b)", boxShadow: "0 30px 80px rgba(0,0,0,.6), inset 0 0 0 1.5px #55585f" }}>
          {content}
          {/* hardware buttons */}
          <button aria-label="Volume up" title="Volume up" className="absolute -right-[3px] top-[190px] h-14 w-[4px] rounded-r bg-[#4a4d55] active:bg-[#7a7d85]" onClick={() => { settings.set((x) => ({ vol: { ...x.vol, media: Math.min(100, x.vol.media + 10) } })); rt.set({ volPanel: Date.now() }); beep(settings.get().vol.media, 520); }} />
          <button aria-label="Volume down" title="Volume down" className="absolute -right-[3px] top-[256px] h-14 w-[4px] rounded-r bg-[#4a4d55] active:bg-[#7a7d85]" onClick={() => { settings.set((x) => ({ vol: { ...x.vol, media: Math.max(0, x.vol.media - 10) } })); rt.set({ volPanel: Date.now() }); beep(settings.get().vol.media, 440); }} />
          <button aria-label="Power" title="Power / screen off" className="absolute -right-[3px] top-[340px] h-20 w-[4px] rounded-r bg-[#4a4d55] active:bg-[#7a7d85]" onClick={() => (rt.get().screen === "on" ? lockPhone() : wake())} />
        </div>
      </div>
    </div>
  );
}
