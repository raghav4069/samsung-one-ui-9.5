import { useEffect, useRef, useState } from "react";
import { Wifi, Volume2, Bell, Sun, Image as ImgIcon, Palette, LayoutGrid, Lock, ShieldCheck, BatteryCharging, HardDrive, AppWindow, Accessibility, Hourglass, User, Info, Search, Bluetooth, Signal, Plane, Zap, MousePointer2, ChevronRight, Upload, Trash2 } from "lucide-react";
import { ACCENTS, APPS, FONTS, SETTINGS_INDEX, WALLPAPERS, appById } from "./data";
import { rt, settings, patch, setQs, toast, notify, openSettings } from "./store";
import { Chips, Group, Note, NativeRow, Page, Row, Slider, SliderRow, Switch, useBackHandler, wpStyle, AppIcon } from "./ui";
import { beep, downscale, vibrate } from "./lib";
import { AppLockMain, AppLockApps, AppLockPin, AppLockPattern, AppLockRecovery, AppLockLook } from "./AppLockUI";
import { DeviceCare, StoragePage } from "./DeviceCare";
import { HomePages, LockPages, MiscPages } from "./Settings2";

/* ---------------- pages ---------------- */
type Nav = { go: (r: string) => void; back: () => void };
const conn = () => (navigator as any).connection as { effectiveType?: string; downlink?: number; rtt?: number; saveData?: boolean; type?: string } | undefined;

function Connections({ go, back }: Nav) {
  const s = settings.use(); const r = rt.use();
  return (
    <Page title="Connections" onBack={back}>
      <Group>
        <Row icon={<Wifi size={18} />} color="#3b82f6" title="Wi-Fi" sub={s.qs.wifi ? (r.online ? "Connected · network online" : "On · no internet") : "Off"} chevron onClick={() => go("wifi")} />
        <Row icon={<Bluetooth size={18} />} color="#0ea5e9" title="Bluetooth" sub={s.qs.bt ? "On" : "Off"} chevron onClick={() => go("bluetooth")} />
        <Row icon={<Signal size={18} />} color="#22b45a" title="Mobile networks" sub={s.qs.data ? "Mobile data on" : "Mobile data off"} chevron onClick={() => go("mobile")} />
        <Row icon={<Plane size={18} />} color="#f59e0b" title="Airplane mode" right={<Switch on={s.qs.airplane} onChange={(v) => setQs("airplane", v)} />} />
      </Group>
      <NativeRow action="Settings.ACTION_WIRELESS_SETTINGS" />
    </Page>
  );
}
function WifiPage({ back }: Nav) {
  const s = settings.use(); const r = rt.use(); const c = conn();
  return (
    <Page title="Wi-Fi" onBack={back}>
      <Group><Row title="Wi-Fi" right={<Switch on={s.qs.wifi} onChange={(v) => setQs("wifi", v)} />} /></Group>
      <Group title="Live connection (from your browser)">
        <Row title="Internet" sub={r.online ? "Online" : "Offline"} />
        <Row title="Connection type" sub={c?.type ?? "Not reported"} />
        <Row title="Effective speed class" sub={c?.effectiveType?.toUpperCase() ?? "Not reported"} />
        <Row title="Downlink / latency" sub={c?.downlink ? `${c.downlink} Mbps · ${c.rtt} ms` : "Not reported"} />
        <Row title="Data saver" sub={c?.saveData ? "On" : "Off / unknown"} />
      </Group>
      <Note>Browsers can't list or join Wi-Fi networks. On Android 10 an app can't switch Wi-Fi on/off either – a native build opens the Internet connectivity panel instead.</Note>
      <NativeRow action="Settings.Panel.ACTION_INTERNET_CONNECTIVITY" />
    </Page>
  );
}
function BluetoothPage({ back }: Nav) {
  const s = settings.use(); const [devs, setDevs] = useState<string[]>([]);
  const scan = async () => {
    const nb = (navigator as any).bluetooth;
    if (!nb) return toast("Web Bluetooth isn't supported in this browser");
    try { const d = await nb.requestDevice({ acceptAllDevices: true }); setDevs((x) => Array.from(new Set([d.name || d.id, ...x]))); toast("Device selected: " + (d.name || d.id)); } catch { toast("No device chosen"); }
  };
  return (
    <Page title="Bluetooth" onBack={back}>
      <Group><Row title="Bluetooth" right={<Switch on={s.qs.bt} onChange={(v) => setQs("bt", v)} />} /></Group>
      <Group title="Nearby devices">
        {devs.length === 0 && <Row title="No devices selected yet" sub="Use scan to open the browser's real Bluetooth chooser" />}
        {devs.map((d) => <Row key={d} icon={<Bluetooth size={18} />} title={d} sub="Chosen via Web Bluetooth" />)}
      </Group>
      <div className="mx-4"><button onClick={scan} className="acc-bg w-full rounded-full py-3 font-semibold text-white">Scan for devices</button></div>
      <div className="h-3" /><NativeRow action="Settings.ACTION_BLUETOOTH_SETTINGS" />
    </Page>
  );
}
function MobilePage({ back }: Nav) {
  const s = settings.use(); const c = conn();
  return (
    <Page title="Mobile networks" onBack={back}>
      <Group>
        <Row title="Mobile data" right={<Switch on={s.qs.data} onChange={(v) => setQs("data", v)} />} />
        <Row title="Data roaming" sub="Emulated preference" right={<Switch on={false} onChange={() => toast("Roaming stays off in this emulation")} />} />
      </Group>
      <Group title="Detected"><Row title="Current link" sub={c?.type ?? "Not reported"} /><Row title="Speed class" sub={c?.effectiveType ?? "Not reported"} /></Group>
      <NativeRow action="Settings.ACTION_DATA_ROAMING_SETTINGS" /><NativeRow action="Settings.ACTION_NETWORK_OPERATOR_SETTINGS" />
    </Page>
  );
}
function Sounds({ back }: Nav) {
  const s = settings.use();
  const names = { media: "Media", ring: "Ringtone", notif: "Notifications", alarm: "Alarm" } as const;
  return (
    <Page title="Sounds and vibration" onBack={back}>
      <Group title="Sound mode"><Chips value={s.soundMode} onChange={(v) => { patch({ soundMode: v }); if (v === "vibrate") vibrate(150); }} opts={[{ v: "sound", label: "Sound" }, { v: "vibrate", label: "Vibrate" }, { v: "mute", label: "Mute" }]} /></Group>
      <Group title="Volume">
        {(Object.keys(names) as (keyof typeof names)[]).map((k) => <SliderRow key={k} title={names[k]} value={s.vol[k]} min={0} max={100} onChange={(v) => settings.set((x) => ({ vol: { ...x.vol, [k]: v } }))} fmt={(v) => v + "%"} />)}
        <Row title="Play test sound" chevron onClick={() => { if (s.soundMode === "sound") beep(s.vol.media); else toast("Phone is not in Sound mode"); }} />
        <Row title="Test vibration" sub={"vibrate" in navigator ? "Buzz once" : "Vibration isn't supported on this device"} chevron onClick={() => vibrate(300)} />
      </Group>
      <NativeRow action="Settings.ACTION_SOUND_SETTINGS" />
    </Page>
  );
}

function Notifs({ go, back }: Nav) {
  const s = settings.use(); const n = s.notif; const setN = (p: Partial<typeof n>) => patch({ notif: { ...n, ...p } });
  const sample = [["messages", "Alex", "Are we still on for tonight?"], ["gmail", "Your receipt", "Thanks for your purchase of ₩12,900"], ["whatsapp", "Family group", "Mum: dinner at 7?"], ["health", "Goal reached", "You walked 8,000 steps today"]];
  return (
    <Page title="Notifications" onBack={back}>
      <Group><Row title="Show notifications" right={<Switch on={n.enabled} onChange={(v) => setN({ enabled: v })} />} /><Row title="Do not disturb" sub="Mutes the panel & status bar" right={<Switch on={s.qs.dnd} onChange={(v) => setQs("dnd", v)} />} /></Group>
      <Group title="Style">
        <Chips value={n.style} onChange={(v) => setN({ style: v })} opts={[{ v: "brief", label: "Brief" }, { v: "detailed", label: "Detailed" }]} />
        <Row title="Group by app" right={<Switch on={n.group} onChange={(v) => setN({ group: v })} />} />
      </Group>
      <Group title="Privacy">
        <Row title="Hide content on lock screen" sub="Show “Sensitive content hidden”" right={<Switch on={n.hideOnLock} onChange={(v) => setN({ hideOnLock: v })} />} />
        <Row title="Hide content of App Lock apps" right={<Switch on={s.al.hideNotif} onChange={(v) => patch({ al: { ...s.al, hideNotif: v } })} />} />
      </Group>
      <Group>
        <Row icon={<AppWindow size={18} />} color="#6366f1" title="App notifications" sub="Turn alerts on/off per app" chevron onClick={() => go("notifications/apps")} />
        <Row icon={<Bell size={18} />} color="#f59e0b" title="Notification history" sub={`${rt.get().history.length} recent`} chevron onClick={() => go("notifications/history")} />
        <Row icon={<ShieldCheck size={18} />} color="#22b45a" title="Notification access" sub="What Now Bar may read" chevron onClick={() => go("notifications/access")} />
      </Group>
      <Group title="Try it">
        <Row title="Send a test notification" sub="Appears in the Quick Panel & lock screen" chevron onClick={() => { const x = sample[Math.floor(Math.random() * sample.length)]; notify(x[0], x[1], x[2]); toast("Sent – swipe down to see it"); }} />
      </Group>
      <NativeRow action="Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS" label="Notification access (system)" />
    </Page>
  );
}
function NotifApps({ back }: Nav) {
  const s = settings.use();
  return <Page title="App notifications" onBack={back}><Group>{APPS.map((a) => <Row key={a.id} icon={<AppIcon id={a.id} size={36} />} color="transparent" title={a.name} right={<Switch on={s.notif.apps[a.id] !== false} onChange={(v) => patch({ notif: { ...s.notif, apps: { ...s.notif.apps, [a.id]: v } } })} />} />)}</Group></Page>;
}
function NotifHistory({ back }: Nav) {
  const r = rt.use();
  return (
    <Page title="Notification history" onBack={back}>
      {r.history.length === 0 && <Note>Nothing yet. Notifications received in this session are listed here, newest first.</Note>}
      <Group>{r.history.map((n) => <Row key={n.id} icon={<AppIcon id={n.app} size={36} />} color="transparent" title={n.title} sub={`${appById(n.app).name} · ${new Date(n.at).toLocaleTimeString()} · ${n.body}`} />)}</Group>
      {r.history.length > 0 && <div className="mx-4"><button className="bg-card w-full rounded-full py-3 text-red-500" onClick={() => rt.set({ history: [] })}>Clear history</button></div>}
    </Page>
  );
}
function NotifAccess({ back }: Nav) {
  const s = settings.use(); const [perm, setPerm] = useState(typeof Notification !== "undefined" ? Notification.permission : "unsupported");
  return (
    <Page title="Notification access" onBack={back}>
      <Note>Now Bar and App Lock’s “hide content” feature need to see notifications. On Android this is a NotificationListenerService that you enable in system settings; it only runs while enabled and nothing leaves the device.</Note>
      <Group>
        <Row title="Allow Now Bar to use notifications" sub="Grant / revoke consent in this app" right={<Switch on={!!s.consents.notifAccess} onChange={(v) => patch({ consents: { ...s.consents, notifAccess: v } })} />} />
        <Row title="Browser notifications" sub={`Permission: ${perm}`} chevron onClick={async () => { if (typeof Notification === "undefined") return toast("Not supported"); setPerm(await Notification.requestPermission()); }} />
      </Group>
      <NativeRow action="Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS" />
    </Page>
  );
}

function Display({ go, back }: Nav) {
  const s = settings.use();
  const blur = typeof CSS !== "undefined" && CSS.supports?.("backdrop-filter", "blur(1px)");
  const touts = [[15, "15 seconds"], [30, "30 seconds"], [60, "1 minute"], [300, "5 minutes"], [0, "Never"]] as const;
  return (
    <Page title="Display" onBack={back}>
      <Group title="Appearance"><Chips value={s.dark ? "dark" : "light"} onChange={(v) => { patch({ dark: v === "dark" }); setQs("dark", v === "dark"); }} opts={[{ v: "light", label: "Light" }, { v: "dark", label: "Dark" }]} /></Group>
      <Group><div className="px-4 py-3"><div className="mb-2 text-[15px]">Brightness</div><Slider value={s.brightness} min={5} onChange={(v) => patch({ brightness: v })} label="Brightness" icon={<Sun size={18} />} /></div></Group>
      <Group title="Font & text">
        <Row title="Font style" sub={FONTS.find((f) => f.id === s.font)?.name} chevron onClick={() => go("themes")} />
        <SliderRow title="Font size" value={s.fontScale} min={0.85} max={1.3} step={0.05} onChange={(v) => patch({ fontScale: v })} fmt={(v) => Math.round(v * 100) + "%"} />
        <Row title="Bold text" right={<Switch on={s.boldText} onChange={(v) => patch({ boldText: v })} />} />
      </Group>
      <Group title="Animation speed"><Chips value={s.animScale} onChange={(v) => patch({ animScale: v })} opts={[{ v: 0.001, label: "Off" }, { v: 0.6, label: "Fast" }, { v: 1, label: "Normal" }, { v: 1.6, label: "Slow" }]} /></Group>
      <Group>
        <Row title="Blur & glass effects" sub={blur ? "Supported by this device" : "Not supported – using solid surfaces"} right={<Switch on={s.glass} onChange={(v) => patch({ glass: v })} />} />
        <Row title="Screen timeout" sub={touts.find((t) => t[0] === s.screenTimeout)?.[1]} chevron onClick={() => { const i = touts.findIndex((t) => t[0] === s.screenTimeout); patch({ screenTimeout: touts[(i + 1) % touts.length][0] }); }} />
        <Row title="Auto rotate" right={<Switch on={s.qs.rotate} onChange={(v) => setQs("rotate", v)} />} />
      </Group>
    </Page>
  );
}

function WallpaperPage({ go, back }: Nav) {
  const s = settings.use(); const file = useRef<HTMLInputElement>(null);
  return (
    <Page title="Wallpaper and style" onBack={back}>
      <div className="mx-auto mb-4 overflow-hidden" style={{ width: 150, height: 300, borderRadius: 22, ...wpStyle(s.wallpaper, s.customWallpaper), boxShadow: "0 8px 24px rgba(0,0,0,.3)" }} />
      <Group title="Wallpapers"><div className="grid grid-cols-4 gap-3 p-4">
        {WALLPAPERS.map((w) => <button key={w.id} aria-label={w.name} onClick={() => patch({ wallpaper: w.id })} className="aspect-[3/5] rounded-xl transition-transform active:scale-95 t-fast" style={{ background: w.css, outline: s.wallpaper === w.id ? "3px solid var(--accent)" : "none", outlineOffset: 2 }} />)}
        {s.customWallpaper && <button aria-label="My photo" onClick={() => patch({ wallpaper: "custom" })} className="aspect-[3/5] rounded-xl" style={{ ...wpStyle("custom", s.customWallpaper), outline: s.wallpaper === "custom" ? "3px solid var(--accent)" : "none", outlineOffset: 2 }} />}
      </div></Group>
      <input ref={file} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { patch({ customWallpaper: await downscale(f), wallpaper: "custom" }); toast("Wallpaper set"); } catch { toast("Couldn't read that image"); } }} />
      <div className="mx-4 mb-3 flex gap-2">
        <button onClick={() => file.current?.click()} className="bg-card flex flex-1 items-center justify-center gap-2 rounded-full py-3 acc-txt"><Upload size={16} />Choose from gallery</button>
        {s.customWallpaper && <button aria-label="Remove my photo" onClick={() => patch({ customWallpaper: null, wallpaper: s.wallpaper === "custom" ? "aurora" : s.wallpaper })} className="bg-card flex h-12 w-12 items-center justify-center rounded-full text-red-500"><Trash2 size={16} /></button>}
      </div>
      <Group>
        <Row title="Parallax effect" sub="Wallpaper glides as you swipe between pages" right={<Switch on={s.parallax} onChange={(v) => patch({ parallax: v })} />} />
        <SliderRow title="Blur strength" value={s.blurAmt} min={0} max={40} onChange={(v) => patch({ blurAmt: v })} fmt={(v) => v + " px"} />
        <Row icon={<Palette size={18} />} title="Themes & icons" chevron onClick={() => go("themes")} />
        <Row icon={<Lock size={18} />} color="#8b5cf6" title="Lock screen wallpaper" chevron onClick={() => go("lockscreen")} />
      </Group>
    </Page>
  );
}

function Themes({ back }: Nav) {
  const s = settings.use();
  const th = (id: "oneui" | "s26") => patch(id === "oneui" ? { theme: id, cardRadius: 24, iconShape: "squircle", iconPack: "oneui" } : { theme: id, cardRadius: 32, iconShape: "round", iconPack: "mono", glass: true });
  return (
    <Page title="Themes" onBack={back}>
      <div className="mx-4 mb-3 grid grid-cols-2 gap-3">
        {([["oneui", "One UI 9.5", "Soft cards · coloured icons"], ["s26", "Galaxy S26", "Glass icons · big corners"]] as const).map(([id, n, d]) => (
          <button key={id} onClick={() => th(id)} className="bg-card rcard p-3 text-left" style={{ outline: s.theme === id ? "2.5px solid var(--accent)" : "none" }}>
            <div className="mb-2 flex h-24 items-end gap-1.5 rounded-2xl p-2" style={{ background: id === "oneui" ? "linear-gradient(160deg,#7c5cff,#22d3ee)" : "linear-gradient(160deg,#0b1020,#312e81)" }}>
              {["#f43f5e", "#22b45a", "#3b82f6"].map((c) => <div key={c} className="h-6 w-6" style={{ background: id === "oneui" ? c : "rgba(255,255,255,.25)", borderRadius: id === "oneui" ? 9 : 12 }} />)}
            </div>
            <div className="text-[15px] font-semibold">{n}</div><div className="sub text-[11.5px]">{d}</div>
          </button>))}
      </div>
      <Group title="Mode"><Chips value={s.dark ? "dark" : "light"} onChange={(v) => { patch({ dark: v === "dark" }); setQs("dark", v === "dark"); }} opts={[{ v: "light", label: "Light" }, { v: "dark", label: "Dark" }]} /></Group>
      <Group title="Accent colour"><div className="flex flex-wrap gap-3 p-4">{ACCENTS.map((c) => <button key={c} aria-label={"Accent " + c} onClick={() => patch({ accent: c })} className="h-10 w-10 rounded-full" style={{ background: c, outline: s.accent === c ? "3px solid var(--text)" : "none", outlineOffset: 2 }} />)}
        <label className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-dashed bd-line text-[18px]">+<input type="color" className="sr-only" value={s.accent} onChange={(e) => patch({ accent: e.target.value })} /></label></div></Group>
      <Group title="Icon pack"><Chips value={s.iconPack} onChange={(v) => patch({ iconPack: v })} opts={[{ v: "oneui", label: "Colour" }, { v: "mono", label: "Glass mono" }, { v: "outline", label: "Outline" }, { v: "pastel", label: "Pastel" }]} />
        <div className="flex justify-around px-4 pb-4">{["phone", "camera", "gallery", "music"].map((id) => <AppIcon key={id} id={id} />)}</div></Group>
      <Group title="Icon shape"><Chips value={s.iconShape} onChange={(v) => patch({ iconShape: v })} opts={[{ v: "squircle", label: "Squircle" }, { v: "circle", label: "Circle" }, { v: "round", label: "Rounded square" }]} />
        <SliderRow title="Icon size" value={s.iconSize} min={44} max={68} onChange={(v) => patch({ iconSize: v })} fmt={(v) => v + " dp"} /></Group>
      <Group title="Surfaces">
        <Row title="Glass effect" sub="Translucent panels with blur" right={<Switch on={s.glass} onChange={(v) => patch({ glass: v })} />} />
        <SliderRow title="Widget transparency" value={Math.round((1 - s.widgetAlpha / 0.6) * 100)} min={0} max={100} onChange={(v) => patch({ widgetAlpha: (1 - v / 100) * 0.6 })} fmt={(v) => v + "%"} />
        <SliderRow title="Card corner radius" value={s.cardRadius} min={10} max={36} onChange={(v) => patch({ cardRadius: v })} fmt={(v) => v + " dp"} />
      </Group>
      <Group title="Font style"><div className="p-2">{FONTS.map((f) => <div key={f.id} role="button" onClick={() => patch({ font: f.id })} className="flex items-center justify-between rounded-2xl px-3 py-3" style={{ fontFamily: f.css }}><span className="text-[18px]">{f.name} – Aa Bb 123</span>{s.font === f.id && <span className="acc-txt">✓</span>}</div>)}</div></Group>
      <Group title="Animation speed"><Chips value={s.animScale} onChange={(v) => patch({ animScale: v })} opts={[{ v: 0.001, label: "Off" }, { v: 0.6, label: "Fast" }, { v: 1, label: "Normal" }, { v: 1.6, label: "Slow" }]} /></Group>
      <Note>Custom system fonts can't be installed by third-party apps on Android 10 – the font choice here styles this launcher and Settings only.</Note>
    </Page>
  );
}

/* ---------------- router ---------------- */
export function SettingsApp() {
  settings.use(); const r = rt.use(); const [stack, setStack] = useState<string[]>(r.settingsRoute); const prev = useRef(stack.length); const [q, setQ] = useState("");
  useEffect(() => { setStack(rt.get().settingsRoute); }, [r.routeNonce]);
  useBackHandler(() => { if (stack.length) { setStack(stack.slice(0, -1)); return true; } return false; });
  const go = (x: string) => setStack((st) => [...st, x]);
  const back = () => setStack((st) => st.slice(0, -1));
  const nav = { go, back };
  const route = stack[stack.length - 1]; const fwd = stack.length >= prev.current; prev.current = stack.length;
  const base = route?.split(":")[0];

  const map: Record<string, React.ReactNode> = {
    connections: <Connections {...nav} />, wifi: <WifiPage {...nav} />, bluetooth: <BluetoothPage {...nav} />, mobile: <MobilePage {...nav} />, sounds: <Sounds {...nav} />,
    notifications: <Notifs {...nav} />, "notifications/apps": <NotifApps {...nav} />, "notifications/history": <NotifHistory {...nav} />, "notifications/access": <NotifAccess {...nav} />,
    display: <Display {...nav} />, wallpaper: <WallpaperPage {...nav} />, themes: <Themes {...nav} />,
    applock: <AppLockMain {...nav} />, "applock/apps": <AppLockApps {...nav} />, "applock/pin": <AppLockPin {...nav} />, "applock/pattern": <AppLockPattern {...nav} />, "applock/recovery": <AppLockRecovery {...nav} />, "applock/look": <AppLockLook {...nav} />,
    care: <DeviceCare back={back} />, storage: <StoragePage back={back} />,
  };
  const body = map[route ?? ""] ?? HomePages(base, route, nav) ?? LockPages(base, nav) ?? MiscPages(base, route, nav);

  const cats: [string, string, string, React.ReactNode, string?][] = [
    ["connections", "Connections", "Wi-Fi · Bluetooth · Airplane", <Wifi size={18} />, "#3b82f6"],
    ["sounds", "Sounds and vibration", "Sound mode · Volume", <Volume2 size={18} />, "#f43f5e"],
    ["notifications", "Notifications", "Status bar · Do not disturb", <Bell size={18} />, "#f59e0b"],
    ["display", "Display", "Brightness · Dark mode · Font", <Sun size={18} />, "#eab308"],
    ["wallpaper", "Wallpaper and style", "Wallpapers · Parallax", <ImgIcon size={18} />, "#ec4899"],
    ["themes", "Themes", "Accent · Icons · Glass", <Palette size={18} />, "#8b5cf6"],
    ["homescreen", "Home screen", "Grid · Dock · Drawer", <LayoutGrid size={18} />, "#0ea5e9"],
    ["lockscreen", "Lock screen", "Clock styles · AOD", <Lock size={18} />, "#6366f1"],
    ["security", "Security and privacy", "Permissions · Reset", <ShieldCheck size={18} />, "#22b45a"],
    ["applock", "App Lock", "PIN · Pattern · Biometrics", <Lock size={18} />, "#ef4444"],
    ["care", "Battery and device care", "Battery · Memory · Storage", <BatteryCharging size={18} />, "#22c55e"],
    ["storage", "Storage", "Space used", <HardDrive size={18} />, "#14b8a6"],
    ["apps", "Applications", `${APPS.length} apps`, <AppWindow size={18} />, "#64748b"],
    ["accessibility", "Accessibility", "Contrast · Text · Motion", <Accessibility size={18} />, "#0891b2"],
    ["wellbeing", "Digital Wellbeing", "Screen time · Focus", <Hourglass size={18} />, "#16a34a"],
    ["nowbar", "Now Bar", "Live activities", <Zap size={18} />, "#d946ef"],
    ["gestures", "Gestures and extras", "Edge panel · Floating shortcut", <MousePointer2 size={18} />, "#f97316"],
    ["accounts", "Accounts", "Profile", <User size={18} />, "#fb923c"],
    ["about", "About device", "Model · Android version", <Info size={18} />, "#475569"],
  ];
  const ql = q.trim().toLowerCase();
  const found = ql ? SETTINGS_INDEX.filter((x) => (x.title + " " + x.keywords).toLowerCase().includes(ql)) : [];
  return (
    <div className="relative h-full w-full overflow-hidden bg-app txt">
      <Page title="Settings">
        <button onClick={() => go("accounts")} className="mx-4 mb-3 flex w-[calc(100%-2rem)] items-center gap-3 rounded-full bg-card p-3 pr-5 text-left">
          <div className="flex h-12 w-12 items-center justify-center rounded-full text-[20px] font-semibold text-white acc-bg">{s0(s2().profile.name)}</div>
          <div className="flex-1"><div className="text-[16px] font-semibold">{s2().profile.name}</div><div className="sub text-[12.5px]">{s2().profile.email || "Add your email"}</div></div><ChevronRight size={18} className="sub" />
        </button>
        <div className="mx-4 mb-3 flex items-center gap-2 rounded-full bg-card px-4 py-3"><Search size={16} className="sub" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search settings" className="w-full bg-transparent outline-none" aria-label="Search settings" /></div>
        {ql ? <Group>{found.length === 0 ? <Row title="No results" /> : found.map((f) => <Row key={f.route} title={f.title} chevron onClick={() => { setQ(""); go(f.route); }} />)}</Group> : <>
          {[cats.slice(0, 4), cats.slice(4, 8), cats.slice(8, 13), cats.slice(13)].map((g, i) => <Group key={i}>{g.map((c) => <Row key={c[0]} icon={c[3]} color={c[4]} title={c[1]} sub={c[2]} chevron onClick={() => go(c[0])} />)}</Group>)}
          <Note>One UI 9.5-inspired concept. Where a native Android build would hand off to a real system screen, rows labelled with an Android intent explain exactly which one.</Note>
        </>}
      </Page>
      {route && <div key={stack.join(">")} className={"absolute inset-0 " + (fwd ? "a-in" : "a-back")}>{body ?? <Page title="Settings" onBack={back}><Note>Nothing here yet.</Note></Page>}</div>}
    </div>
  );
}
const s2 = () => settings.get();
const s0 = (n: string) => (n.trim()[0] || "G").toUpperCase();
void openSettings;
