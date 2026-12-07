import { useEffect, useRef, useState } from "react";
import { Camera as CamIcon, Delete, ExternalLink, Navigation, Pause, Phone as PhoneIcon, PhoneOff, Play, RefreshCw, SkipBack, SkipForward, Trash2, Plus, Bell, Aperture } from "lucide-react";
import { WALLPAPERS, appById } from "./data";
import { rt, settings, patch, toast, notify, createStore, musicPos } from "./store";
import { AppIcon, Chips, Group, Note, Page, Row, Slider, wpStyle } from "./ui";
import { TRACKS, WMO, fmtTime, musicSeek, musicSkip, musicToggle, refreshWeather, useTick, useWeather, downscale } from "./lib";
import { SettingsApp } from "./Settings";
import { DeviceCare, StoragePage } from "./DeviceCare";
import { startTimer, swElapsed, swLap, swReset, swToggle } from "./NowBar";

const photos = createStore<{ list: string[] }>({ list: [] });

/* ---------------- window with open/close transition ---------------- */
export function AppWindow() {
  const r = rt.use(); const s = settings.use();
  const [shown, setShown] = useState<{ id: string; rect: any } | null>(null); const [open, setOpen] = useState(false);
  useEffect(() => {
    if (r.openApp && !r.closing) { setShown(r.openApp); setOpen(false); requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true))); }
  }, [r.openApp?.id, r.appFrom]); // eslint-disable-line
  useEffect(() => {
    if (r.closing && shown) {
      setOpen(false);
      const t = setTimeout(() => { setShown(null); rt.set({ openApp: null, closing: false }); }, 330 * (s.qs.saver ? 0.001 : s.animScale) + 30);
      return () => clearTimeout(t);
    }
  }, [r.closing]); // eslint-disable-line
  useEffect(() => { if (!r.openApp && shown && !r.closing) setShown(null); }, [r.openApp]); // eslint-disable-line
  if (!shown) return null;
  const rc = shown.rect;
  const tf = open ? "none" : rc ? `translate(${rc.x}px, ${rc.y}px) scale(${rc.w / r.w}, ${rc.h / r.h})` : "translateY(60px) scale(.92)";
  return (
    <div className="bg-app txt absolute inset-0 z-30 overflow-hidden transition-all t-med" style={{ transformOrigin: "0 0", transform: tf, opacity: open ? 1 : rc ? 0.2 : 0, borderRadius: open ? 0 : 44, willChange: "transform" }}>
      <AppBody id={shown.id} />
    </div>
  );
}

function AppBody({ id }: { id: string }) {
  switch (id) {
    case "settings": return <SettingsApp />;
    case "care": return <DeviceCare />;
    case "files": return <StoragePage />;
    case "phone": return <PhoneApp />;
    case "messages": return <MessagesApp />;
    case "clock": return <ClockApp />;
    case "calendar": return <CalendarApp />;
    case "calculator": return <Calculator />;
    case "notes": return <NotesApp />;
    case "music": return <MusicApp />;
    case "camera": return <CameraApp />;
    case "gallery": return <GalleryApp />;
    case "weather": return <WeatherApp />;
    case "maps": return <MapsApp />;
    case "chrome": return <BrowserApp />;
    default: return <Generic id={id} />;
  }
}

function Generic({ id }: { id: string }) {
  const a = appById(id);
  return (
    <Page title={a.name}>
      <div className="flex flex-col items-center px-8 pt-6 text-center"><AppIcon id={id} size={88} />
        <div className="mt-5 text-[16px] font-medium">{a.name}</div>
        <div className="sub mt-1 text-[13px] leading-relaxed">This is a stand-in screen. On a real phone this icon starts the installed app <span className="font-mono text-[11px]">{a.pkg}</span>.</div>
        <button onClick={() => { notify(id, a.name, `Test notification from ${a.name}`); toast("Notification sent – check the Quick Panel"); }} className="bg-card mt-6 flex items-center gap-2 rounded-full px-5 py-3 acc-txt"><Bell size={16} />Send test notification</button>
        {a.sensitive && <div className="sub mt-3 text-[12px]">Tip: lock this app in Settings › App Lock, then send a notification to see its content hidden.</div>}
      </div>
    </Page>
  );
}

/* ---------------- Phone ---------------- */
function PhoneApp() {
  const r = rt.use(); useTick(1000, !!r.call); const [num, setNum] = useState("");
  if (r.call) return (
    <div className="a-fade absolute inset-0 flex flex-col items-center bg-black pt-24 text-white">
      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white/15 text-[40px]">{r.call.name[0] ?? "#"}</div>
      <div className="mt-4 text-[26px] font-light">{r.call.name}</div><div className="mt-1 tabular-nums opacity-70">{fmtTime((Date.now() - r.call.start) / 1000)}</div>
      <div className="mt-auto mb-24 flex gap-6">
        <button onClick={() => rt.set({ call: { ...r.call!, muted: !r.call!.muted } })} className="flex h-16 w-16 items-center justify-center rounded-full" style={{ background: r.call.muted ? "#fff" : "rgba(255,255,255,.18)", color: r.call.muted ? "#000" : "#fff" }}>Mute</button>
        <button aria-label="End call" onClick={() => rt.set({ call: null })} className="flex h-16 w-16 items-center justify-center rounded-full bg-red-500"><PhoneOff /></button>
        <button onClick={() => rt.set({ call: { ...r.call!, speaker: !r.call!.speaker } })} className="flex h-16 w-16 items-center justify-center rounded-full" style={{ background: r.call.speaker ? "#fff" : "rgba(255,255,255,.18)", color: r.call.speaker ? "#000" : "#fff" }}>Spk</button>
      </div>
    </div>
  );
  return (
    <Page title="Phone">
      <div className="px-6">
        <div className="mb-4 h-12 truncate text-center text-[34px] font-light tabular-nums">{num || <span className="sub text-[16px]">Enter a number</span>}</div>
        <div className="mx-auto grid max-w-[280px] grid-cols-3 gap-3">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map((k) => <button key={k} onClick={() => setNum((n) => (n + k).slice(0, 15))} className="bg-card flex h-16 items-center justify-center rounded-full text-[26px] active:scale-95 transition-transform t-fast">{k}</button>)}
          <div /><button aria-label="Call" onClick={() => { if (!num) return toast("Enter a number first"); rt.set({ call: { name: num, start: Date.now(), muted: false, speaker: false } }); setNum(""); }} className="flex h-16 items-center justify-center rounded-full text-white" style={{ background: "#22b45a" }}><PhoneIcon /></button>
          <button aria-label="Delete" onClick={() => setNum((n) => n.slice(0, -1))} className="sub flex h-16 items-center justify-center"><Delete /></button>
        </div>
        <Note>Calls are simulated locally – a started call shows up in the Now Bar. Real calling needs a native build with Telecom permissions.</Note>
      </div>
    </Page>
  );
}

/* ---------------- Messages ---------------- */
function MessagesApp() {
  const r = rt.use(); const mine = r.history.filter((n) => n.app === "messages");
  const samples: [string, string][] = [["Alex", "Are we still on for tonight?"], ["Mum", "Call me when you're free ❤️"], ["Sam", "Sent you the photos"], ["Bank", "Your one-time code is 482913"]];
  return (
    <Page title="Messages">
      <Note>This inbox only contains messages you simulate. It reads no real SMS.</Note>
      <div className="mx-4 mb-3"><button className="acc-bg w-full rounded-full py-3 font-semibold text-white" onClick={() => { const x = samples[Math.floor(Math.random() * samples.length)]; notify("messages", x[0], x[1]); toast("Incoming message – swipe down to view"); }}>Simulate incoming message</button></div>
      <Group>{mine.length === 0 && <Row title="No messages yet" />}{mine.map((n) => <Row key={n.id} icon={<span className="text-[16px] font-semibold">{n.title[0]}</span>} title={n.title} sub={n.body} right={<span className="sub text-[11px]">{new Date(n.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>} />)}</Group>
    </Page>
  );
}

/* ---------------- Clock ---------------- */
function ClockApp() {
  const s = settings.use(); const [tab, setTab] = useState<"timer" | "sw" | "world">("timer"); useTick(100, true); const [min, setMin] = useState(1);
  const left = s.timer ? Math.max(0, (s.timer.end - Date.now()) / 1000) : 0;
  const zones = ["UTC", "America/New_York", "Europe/London", "Asia/Seoul", "Asia/Tokyo", "Australia/Sydney"];
  return (
    <Page title="Clock">
      <Chips value={tab} onChange={setTab} opts={[{ v: "timer", label: "Timer" }, { v: "sw", label: "Stopwatch" }, { v: "world", label: "World clock" }]} />
      {tab === "timer" && <div className="px-6 pt-4 text-center">
        <div className="text-[64px] font-extralight tabular-nums">{s.timer ? fmtTime(left) : fmtTime(min * 60)}</div>
        {s.timer ? <div className="mt-4 flex justify-center gap-3"><button className="bg-card rounded-full px-6 py-3 text-red-500" onClick={() => patch({ timer: null })}>Cancel</button></div> : <>
          <div className="mx-auto my-4 max-w-[260px]"><Slider value={min} min={1} max={60} onChange={setMin} label="Timer minutes" /></div>
          <div className="mb-4 flex flex-wrap justify-center gap-2">{[1, 5, 10, 15, 30].map((m) => <button key={m} className="bg-card rounded-full px-4 py-2 text-[13px]" onClick={() => setMin(m)}>{m} min</button>)}<button className="bg-card rounded-full px-4 py-2 text-[13px]" onClick={() => { startTimer(10); toast("10-second test timer"); }}>10 s test</button></div>
          <button className="acc-bg rounded-full px-10 py-3.5 font-semibold text-white" onClick={() => startTimer(min * 60)}>Start</button></>}
        <div className="sub mt-4 text-[12px]">A running timer appears in the Now Bar and notifies you when done.</div>
      </div>}
      {tab === "sw" && <div className="px-6 pt-4 text-center">
        <div className="text-[64px] font-extralight tabular-nums">{fmtTime(swElapsed(s.sw) / 1000)}<span className="text-[26px] opacity-60">.{String(Math.floor((swElapsed(s.sw) % 1000) / 100))}</span></div>
        <div className="mt-5 flex justify-center gap-3">
          <button className="bg-card rounded-full px-6 py-3" onClick={s.sw.start ? swLap : swReset}>{s.sw.start ? "Lap" : "Reset"}</button>
          <button className="acc-bg rounded-full px-8 py-3 font-semibold text-white" onClick={swToggle}>{s.sw.start ? "Pause" : s.sw.acc ? "Resume" : "Start"}</button>
        </div>
        <Group className="!mx-0 mt-5">{s.sw.laps.map((l, i) => <Row key={i} title={`Lap ${s.sw.laps.length - i}`} right={<span className="tabular-nums">{fmtTime(l / 1000)}</span>} />)}</Group>
      </div>}
      {tab === "world" && <Group className="mt-3">{zones.map((z) => <Row key={z} title={z.split("/").pop()!.replace("_", " ")} sub={z} right={<span className="text-[20px] font-light tabular-nums">{new Date().toLocaleTimeString([], { timeZone: z, hour: "2-digit", minute: "2-digit", hour12: false })}</span>} />)}</Group>}
    </Page>
  );
}

/* ---------------- Calendar ---------------- */
function CalendarApp() {
  const [m, setM] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); }); const [sel, setSel] = useState(new Date());
  const first = m.getDay(); const days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(); const today = new Date();
  return (
    <Page title="Calendar">
      <div className="bg-card rcard mx-4 p-4">
        <div className="mb-3 flex items-center justify-between"><button aria-label="Previous month" className="h-9 w-9 rounded-full" onClick={() => setM(new Date(m.getFullYear(), m.getMonth() - 1, 1))}>‹</button>
          <div className="text-[17px] font-semibold">{m.toLocaleDateString([], { month: "long", year: "numeric" })}</div><button aria-label="Next month" className="h-9 w-9 rounded-full" onClick={() => setM(new Date(m.getFullYear(), m.getMonth() + 1, 1))}>›</button></div>
        <div className="sub mb-1 grid grid-cols-7 text-center text-[11px]">{["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <div key={i}>{d}</div>)}</div>
        <div className="grid grid-cols-7 gap-y-1 text-center">
          {Array.from({ length: first }).map((_, i) => <div key={"e" + i} />)}
          {Array.from({ length: days }).map((_, i) => { const d = new Date(m.getFullYear(), m.getMonth(), i + 1); const isT = d.toDateString() === today.toDateString(); const isS = d.toDateString() === sel.toDateString();
            return <button key={i} onClick={() => setSel(d)} className="mx-auto flex h-9 w-9 items-center justify-center rounded-full text-[14px]" style={{ background: isS ? "var(--accent)" : "transparent", color: isS ? "#fff" : isT ? "var(--accent)" : "var(--text)", fontWeight: isT ? 700 : 400 }}>{i + 1}</button>; })}
        </div>
      </div>
      <div className="px-8 pt-4 text-[15px]">{sel.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })}</div>
      <Note>Events live in your phone's calendar provider; this concept does not read them.</Note>
    </Page>
  );
}

/* ---------------- Calculator ---------------- */
function evalExpr(src: string): number {
  const t = src.match(/\d+\.?\d*|[+\-×÷]/g); if (!t) return 0;
  const nums: number[] = []; const ops: string[] = [];
  const prec = (o: string) => (o === "×" || o === "÷" ? 2 : 1);
  const apply = () => { const b = nums.pop()!, a = nums.pop()!, o = ops.pop()!; nums.push(o === "+" ? a + b : o === "-" ? a - b : o === "×" ? a * b : a / b); };
  let neg = false; let expectNum = true;
  for (const x of t) {
    if (/\d/.test(x)) { nums.push(neg ? -parseFloat(x) : parseFloat(x)); neg = false; expectNum = false; }
    else if (expectNum && x === "-") neg = true;
    else if (!expectNum) { while (ops.length && prec(ops[ops.length - 1]) >= prec(x)) apply(); ops.push(x); expectNum = true; }
  }
  while (ops.length && nums.length > 1) apply();
  return nums.pop() ?? 0;
}
function Calculator() {
  const [e, setE] = useState(""); const [res, setRes] = useState<string | null>(null);
  const press = (k: string) => {
    if (k === "C") { setE(""); setRes(null); return; }
    if (k === "⌫") { setE((x) => x.slice(0, -1)); return; }
    if (k === "=") { try { const v = evalExpr(e); setRes(Number.isFinite(v) ? String(+v.toFixed(10)) : "Can't divide by 0"); } catch { setRes("Error"); } return; }
    if (k === "%") { try { const v = evalExpr(e) / 100; setE(String(+v.toFixed(10))); } catch { /* noop */ } return; }
    setE((x) => (res !== null && /\d|\./.test(k) ? k : (res !== null && !/\d/.test(k) ? res : x) + k)); setRes(null);
  };
  const keys = ["C", "⌫", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "-", "1", "2", "3", "+", "0", "0", ".", "="];
  return (
    <div className="absolute inset-0 flex flex-col bg-app px-4 pb-10 pt-12">
      <div className="flex flex-1 flex-col items-end justify-end px-3 pb-4"><div className="sub max-w-full truncate text-[26px]">{e || "0"}</div><div className="max-w-full truncate text-[56px] font-light">{res ?? ""}</div></div>
      <div className="grid grid-cols-4 gap-3">
        {keys.map((k, i) => i === 17 ? null : <button key={i} onClick={() => press(k)} className={"flex h-[64px] items-center justify-center rounded-full text-[24px] active:scale-95 transition-transform t-fast " + (i === 16 ? "col-span-2 " : "")} style={{ background: k === "=" ? "var(--accent)" : "var(--card)", color: k === "=" ? "#fff" : "÷×-+%".includes(k) ? "var(--accent)" : "var(--text)" }}>{k}</button>)}
      </div>
    </div>
  );
}

/* ---------------- Notes ---------------- */
function NotesApp() {
  const s = settings.use();
  return <Page title="Notes"><div className="px-4"><textarea value={s.notes} onChange={(e) => patch({ notes: e.target.value })} placeholder="Write something private… (saved on this device)" className="bg-card min-h-[380px] w-full resize-none rounded-3xl p-5 text-[16px] outline-none" /></div></Page>;
}

/* ---------------- Music ---------------- */
function MusicApp() {
  const r = rt.use(); useTick(500, r.music.playing); const t = TRACKS[r.music.idx]; const pos = musicPos(r.music, t.len);
  return (
    <Page title="Music">
      <div className="mx-4 mb-4 flex aspect-square max-h-[260px] items-center justify-center rounded-[36px]" style={{ background: "linear-gradient(145deg,#f43f5e,#7c5cff)" }}>
        {r.music.playing ? <span className="eq flex h-16 items-end gap-1.5 text-white"><span style={{ height: "60%", width: 8 }} /><span style={{ height: "100%", width: 8 }} /><span style={{ height: "40%", width: 8 }} /><span style={{ height: "80%", width: 8 }} /></span> : <Play size={56} className="text-white" />}
      </div>
      <div className="px-8 text-center"><div className="text-[22px] font-semibold">{t.title}</div><div className="sub text-[14px]">{t.artist}</div></div>
      <div className="px-8 pt-4"><Slider thin value={Math.floor(pos)} min={0} max={t.len} onChange={musicSeek} label="Seek" /><div className="sub mt-1 flex justify-between text-[12px] tabular-nums"><span>{fmtTime(pos)}</span><span>{fmtTime(t.len)}</span></div></div>
      <div className="mt-3 flex items-center justify-center gap-8">
        <button aria-label="Previous" onClick={() => musicSkip(-1)}><SkipBack size={28} /></button>
        <button aria-label="Play or pause" onClick={musicToggle} className="acc-bg flex h-16 w-16 items-center justify-center rounded-full text-white">{r.music.playing ? <Pause size={28} /> : <Play size={28} />}</button>
        <button aria-label="Next" onClick={() => musicSkip(1)}><SkipForward size={28} /></button>
      </div>
      <Note>Demo tracks are synthesised in your browser with the Web Audio API at the media volume you set. Real playback would use MediaPlayer/ExoPlayer.</Note>
    </Page>
  );
}

/* ---------------- Camera & Gallery ---------------- */
function CameraApp() {
  const v = useRef<HTMLVideoElement>(null); const [err, setErr] = useState(""); const [n, setN] = useState(photos.get().list.length);
  useEffect(() => {
    let st: MediaStream | null = null; let dead = false;
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: "environment" } }).then((s) => { if (dead) return s.getTracks().forEach((t) => t.stop()); st = s; if (v.current) { v.current.srcObject = s; v.current.play().catch(() => {}); } }).catch(() => setErr("Camera unavailable or permission denied."));
    return () => { dead = true; st?.getTracks().forEach((t) => t.stop()); };
  }, []);
  const snap = () => {
    const el = v.current; if (!el || !el.videoWidth) return toast("Camera isn't ready");
    const c = document.createElement("canvas"); const k = Math.min(1, 800 / el.videoWidth); c.width = el.videoWidth * k; c.height = el.videoHeight * k; c.getContext("2d")!.drawImage(el, 0, 0, c.width, c.height);
    photos.set((p) => ({ list: [c.toDataURL("image/jpeg", 0.8), ...p.list] })); setN((x) => x + 1); toast("Saved to Gallery (this session)");
  };
  return (
    <div className="absolute inset-0 bg-black">
      <video ref={v} muted playsInline className="absolute inset-0 h-full w-full object-cover" />
      {err && <div className="absolute inset-0 flex items-center justify-center px-10 text-center text-[14px] text-white/80">{err}</div>}
      <div className="absolute inset-x-0 bottom-14 flex items-center justify-center"><button aria-label="Take photo" onClick={snap} className="flex h-[74px] w-[74px] items-center justify-center rounded-full border-4 border-white"><div className="h-[58px] w-[58px] rounded-full bg-white active:scale-90 transition-transform t-fast" /></button></div>
      <div className="absolute bottom-[68px] left-8 flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 text-[12px] text-white">{n}</div>
    </div>
  );
}
function GalleryApp() {
  const s = settings.use(); const ph = photos.use(); const file = useRef<HTMLInputElement>(null);
  return (
    <Page title="Gallery">
      <input ref={file} hidden type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { const d = await downscale(f); photos.set((p) => ({ list: [d, ...p.list] })); } catch { toast("Couldn't open image"); } }} />
      <div className="mx-4 mb-3 flex gap-2"><button onClick={() => file.current?.click()} className="bg-card flex flex-1 items-center justify-center gap-2 rounded-full py-3 acc-txt"><Plus size={16} />Import photo</button></div>
      {ph.list.length > 0 && <Group title="Photos (this session)"><div className="grid grid-cols-3 gap-1 p-1">{ph.list.map((d, i) => <button key={i} onClick={() => { patch({ customWallpaper: d, wallpaper: "custom" }); toast("Set as wallpaper"); }} className="aspect-square bg-cover bg-center" style={{ backgroundImage: `url(${d})` }} aria-label="Set as wallpaper" />)}</div></Group>}
      <Group title="Wallpapers – tap to apply"><div className="grid grid-cols-3 gap-1 p-1">{WALLPAPERS.map((w) => <button key={w.id} aria-label={w.name} onClick={() => patch({ wallpaper: w.id })} className="aspect-square" style={{ ...wpStyle(w.id, null), outline: s.wallpaper === w.id ? "3px solid var(--accent)" : "none", outlineOffset: -3 }} />)}</div></Group>
      {ph.list.length > 0 && <div className="mx-4"><button onClick={() => photos.set({ list: [] })} className="bg-card flex w-full items-center justify-center gap-2 rounded-full py-3 text-red-500"><Trash2 size={16} />Delete session photos</button></div>}
    </Page>
  );
}

/* ---------------- Weather / Maps / Browser ---------------- */
function WeatherApp() {
  const w = useWeather();
  return (
    <Page title="Weather">
      {w ? <div className="bg-card rcard mx-4 mb-3 p-6 text-center"><div className="text-[72px] font-extralight">{w.temp}°</div><div className="text-[18px]">{WMO[w.code] ?? "—"}</div><div className="sub text-[13px]">H {w.hi}° · L {w.lo}° · {w.place}</div><div className="sub mt-1 text-[11px]">Updated {new Date(w.at).toLocaleTimeString()}</div></div>
        : <Note>Weather uses your location once, only when you tap below, and the free Open-Meteo service. Nothing is stored on a server.</Note>}
      <div className="mx-4"><button onClick={refreshWeather} className="acc-bg flex w-full items-center justify-center gap-2 rounded-full py-3 font-semibold text-white"><RefreshCw size={16} />{w ? "Refresh" : "Allow location & load weather"}</button></div>
    </Page>
  );
}
function MapsApp() {
  const r = rt.use(); useTick(1000, !!r.nav); const [dest, setDest] = useState("Home"); const [mins, setMins] = useState(2);
  return (
    <Page title="Maps">
      <Note>Demo navigation: it counts down a route you start, so the Now Bar can show a live navigation activity. It doesn't use real maps or GPS.</Note>
      {r.nav ? <div className="bg-card rcard mx-4 p-5"><div className="flex items-center gap-2 text-[17px] font-semibold"><Navigation size={18} className="acc-txt" />To {r.nav.dest}</div>
        <div className="mt-2 text-[34px] tabular-nums">{fmtTime(Math.max(0, r.nav.dur - (Date.now() - r.nav.start) / 1000))}</div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/10"><div className="acc-bg h-full" style={{ width: Math.min(100, ((Date.now() - r.nav.start) / 1000 / r.nav.dur) * 100) + "%" }} /></div>
        <button onClick={() => rt.set({ nav: null })} className="mt-4 w-full rounded-full bg-red-500 py-3 font-semibold text-white">End navigation</button></div> : <div className="mx-4">
        <input value={dest} onChange={(e) => setDest(e.target.value)} className="bg-card mb-3 w-full rounded-2xl px-4 py-3 outline-none" placeholder="Destination" />
        <div className="sub mb-1 px-2 text-[12px]">Demo duration: {mins} min</div><Slider thin value={mins} min={1} max={30} onChange={setMins} label="Duration" />
        <button onClick={() => rt.set({ nav: { start: Date.now(), dur: mins * 60, dest: dest || "Destination" } })} className="acc-bg mt-4 w-full rounded-full py-3 font-semibold text-white">Start demo route</button></div>}
    </Page>
  );
}
function BrowserApp() {
  const [q, setQ] = useState("");
  const go = () => { const t = q.trim(); if (!t) return; const url = /^https?:\/\//.test(t) ? t : /^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(t) ? "https://" + t : "https://www.google.com/search?q=" + encodeURIComponent(t); window.open(url, "_blank", "noopener"); };
  return (
    <Page title="Internet">
      <div className="mx-4 flex items-center gap-2 rounded-full bg-card px-4 py-3"><input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()} placeholder="Search or type URL" className="w-full bg-transparent outline-none" aria-label="Address" /><button aria-label="Go" onClick={go} className="acc-txt"><ExternalLink size={18} /></button></div>
      <Note>Pages open in a new browser tab – sites can't be embedded inside this phone frame.</Note>
    </Page>
  );
}
void CamIcon; void Aperture;
