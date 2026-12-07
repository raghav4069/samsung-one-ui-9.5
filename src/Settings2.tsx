import { useState, type ReactNode } from "react";
import { Eye, Edit3, Plus, RotateCcw, ShieldCheck, Camera, MapPin, Bell, ClipboardList, Play, Timer, Watch, Music2 } from "lucide-react";
import { APPS, CLOCK_STYLES, FONTS, WALLPAPERS, appById } from "./data";
import { rt, settings, patch, patchAl, patchLock, setQs, toast, toggleHidden, launchApp, closeApp, addToHome, removeFromHome, openSettings, placedIds } from "./store";
import { AppIcon, Chips, Group, NativeRow, Note, Page, Row, SliderRow, Switch, wpStyle } from "./ui";
import { LockPreview } from "./LockScreen";
import { fmtTime, musicToggle, useTick } from "./lib";
import { startTimer, swToggle } from "./NowBar";

type Nav = { go: (r: string) => void; back: () => void };

function HomeScreenSettings({ go, back }: Nav) {
  const s = settings.use();
  return (
    <Page title="Home screen" onBack={back}>
      <Group>
        <Row icon={<Edit3 size={18} />} color="#0ea5e9" title="Edit Home screen" sub="Move icons, add widgets and pages" chevron onClick={() => { closeApp(); setTimeout(() => rt.set({ edit: true }), 250); }} />
        <Row title="Lock Home screen layout" sub="Prevents accidental changes" right={<Switch on={s.layoutLocked} onChange={(v) => patch({ layoutLocked: v })} />} />
      </Group>
      <Group title="Home screen grid">
        <Chips value={s.cols} onChange={(v) => patch({ cols: v })} opts={[4, 5, 6].map((n) => ({ v: n, label: `${n} columns` }))} />
        <Chips value={s.rows} onChange={(v) => patch({ rows: v })} opts={[5, 6, 7].map((n) => ({ v: n, label: `${n} rows` }))} />
        <SliderRow title="Icon size" value={s.iconSize} min={44} max={68} onChange={(v) => patch({ iconSize: v })} fmt={(v) => v + " dp"} />
        <Row title="Show icon names" right={<Switch on={s.showLabels} onChange={(v) => patch({ showLabels: v })} />} />
        <Row icon={<Plus size={18} />} title="Add a Home screen page" sub={`${s.pages.length} pages`} chevron onClick={() => { patch({ pages: [...s.pages, { widgets: [], items: [] }] }); toast("Page added"); }} />
      </Group>
      <Note>If you shrink the grid, apps beyond the new capacity stay on their page but may be hidden – use Edit Home screen to rearrange.</Note>
      <Group title="Apps screen">
        <Chips value={s.drawerStyle} onChange={(v) => patch({ drawerStyle: v })} opts={[{ v: "grid", label: "Grid" }, { v: "list", label: "List" }]} />
        <Chips value={s.drawerSort} onChange={(v) => patch({ drawerSort: v })} opts={[{ v: "alpha", label: "A–Z" }, { v: "custom", label: "Default order" }]} />
        <Chips value={s.drawerCols} onChange={(v) => patch({ drawerCols: v })} opts={[3, 4, 5].map((n) => ({ v: n, label: `${n} columns` }))} />
        <Row icon={<Eye size={18} />} color="#64748b" title="Hide apps" sub={s.hidden.length ? `${s.hidden.length} hidden` : "None hidden"} chevron onClick={() => go("homescreen/hidden")} />
      </Group>
      <Group title="Gestures">
        <Row title="Swipe down for Quick Panel" right={<Switch on={s.swipeDownPanel} onChange={(v) => patch({ swipeDownPanel: v })} />} />
        <Row title="Swipe up to open Apps screen" right={<Switch on={s.swipeUpDrawer} onChange={(v) => patch({ swipeUpDrawer: v })} />} />
        <Row title="Double-tap to lock screen" right={<Switch on={s.doubleTapLock} onChange={(v) => patch({ doubleTapLock: v })} />} />
      </Group>
      <div className="mx-4"><button className="bg-card flex w-full items-center justify-center gap-2 rounded-full py-3 text-red-500" onClick={() => { const d = JSON.parse(JSON.stringify(settings.get())); void d; localStorage.removeItem("oneui95.layout"); patch({ hidden: [], dock: ["phone", "messages", "chrome", "camera"], pages: [
        { widgets: ["search", "clock", "weather"], items: [...["gallery", "calendar", "clock", "notes", "music", "maps", "youtube", "store"].map((id) => ({ t: "app", id }) as any), { t: "folder", id: "f-samsung", name: "Samsung", apps: ["health", "wallet", "galaxystore", "files"] }] },
        { widgets: ["calendar", "battery"], items: ["settings", "care", "weather", "calculator", "whatsapp", "instagram", "gmail", "contacts"].map((id) => ({ t: "app", id }) as any) }] }); toast("Home layout reset"); }}><RotateCcw size={16} />Reset Home layout</button></div>
    </Page>
  );
}
function HiddenApps({ back }: Nav) {
  const s = settings.use();
  return <Page title="Hide apps" onBack={back}><Note>Hidden apps disappear from Home, the Apps screen and search. Turn them back on here.</Note><Group>{APPS.filter((a) => a.id !== "settings").map((a) => <Row key={a.id} icon={<AppIcon id={a.id} size={36} />} color="transparent" title={a.name} right={<Switch on={s.hidden.includes(a.id)} onChange={() => toggleHidden(a.id)} />} />)}</Group></Page>;
}
export function HomePages(base: string | undefined, _route: string | undefined, nav: Nav): ReactNode {
  if (base === "homescreen") return _route === "homescreen/hidden" ? <HiddenApps {...nav} /> : <HomeScreenSettings {...nav} />;
  return undefined;
}

function LockScreenSettings({ back }: Nav) {
  const s = settings.use(); const l = s.lock; const wp = wpStyle(l.wallpaper === "home" ? s.wallpaper : l.wallpaper, s.customWallpaper);
  const appOpts = ["phone", "camera", "messages", "gallery", "notes", "clock", "calculator", "maps", "music", "chrome"].map((id) => ({ v: id, label: appById(id).name }));
  return (
    <Page title="Lock screen" onBack={back}>
      <LockPreview cfg={l} wallpaper={wp} />
      <div className="h-4" />
      <Group title="Clock style"><Chips value={l.clock} onChange={(v) => patchLock({ clock: v })} opts={CLOCK_STYLES.map((c) => ({ v: c.id, label: c.name }))} /></Group>
      <Group title="Clock font"><Chips value={l.font} onChange={(v) => patchLock({ font: v })} opts={FONTS.map((f) => ({ v: f.id, label: f.name }))} />
        <div className="flex gap-3 px-4 pb-3">{["#ffffff", "#fde68a", "#a5f3fc", "#fbcfe8", "#111111"].map((c) => <button key={c} aria-label={"Clock colour " + c} onClick={() => patchLock({ color: c })} className="h-9 w-9 rounded-full border border-white/30" style={{ background: c, outline: l.color === c ? "3px solid var(--accent)" : "none", outlineOffset: 2 }} />)}</div>
        <SliderRow title="Clock size" value={l.size} min={0.7} max={1.2} step={0.05} onChange={(v) => patchLock({ size: v })} fmt={(v) => Math.round(v * 100) + "%"} /></Group>
      <Group title="Show">
        <Row title="Date" right={<Switch on={l.showDate} onChange={(v) => patchLock({ showDate: v })} />} />
        <Row title="Weather" sub="Needs location consent – load it from the Weather widget" right={<Switch on={l.showWeather} onChange={(v) => patchLock({ showWeather: v })} />} />
        <Row title="Battery information" right={<Switch on={l.showBattery} onChange={(v) => patchLock({ showBattery: v })} />} />
        <Row title="Now Bar" sub="Live activities card" right={<Switch on={l.showNow} onChange={(v) => patchLock({ showNow: v })} />} />
      </Group>
      <Group title="Shortcuts">
        <div className="sub px-4 pt-3 text-[12.5px]">Left</div><Chips value={l.shortL} onChange={(v) => patchLock({ shortL: v })} opts={appOpts} />
        <div className="sub px-4 pt-1 text-[12.5px]">Right</div><Chips value={l.shortR} onChange={(v) => patchLock({ shortR: v })} opts={appOpts} />
      </Group>
      <Group title="Notification style"><Chips value={l.notifStyle} onChange={(v) => patchLock({ notifStyle: v })} opts={[{ v: "cards", label: "Cards" }, { v: "list", label: "List" }, { v: "icons", label: "Icons only" }]} />
        <Row title="Hide content on lock screen" right={<Switch on={s.notif.hideOnLock} onChange={(v) => patch({ notif: { ...s.notif, hideOnLock: v } })} />} /></Group>
      <Group title="Wallpaper"><div className="grid grid-cols-5 gap-2.5 p-4">
        <button onClick={() => patchLock({ wallpaper: "home" })} className="bd-line flex aspect-[3/5] items-center justify-center rounded-xl border-2 text-[10px]" style={{ outline: l.wallpaper === "home" ? "3px solid var(--accent)" : "none", outlineOffset: 2 }}>Same as Home</button>
        {WALLPAPERS.slice(0, 9).map((w) => <button key={w.id} aria-label={w.name} onClick={() => patchLock({ wallpaper: w.id })} className="aspect-[3/5] rounded-xl" style={{ background: w.css, outline: l.wallpaper === w.id ? "3px solid var(--accent)" : "none", outlineOffset: 2 }} />)}
      </div></Group>
      <Group title="Always On Display">
        <Row title="Always On Display" sub="Shown when you press the power button" right={<Switch on={l.aod} onChange={(v) => patchLock({ aod: v })} />} />
        <Chips value={l.aodStyle} onChange={(v) => patchLock({ aodStyle: v })} opts={[{ v: "digital", label: "Centered clock" }, { v: "minimal", label: "Minimal" }]} />
        <Row title="Preview Always On Display" sub="Screen turns off – tap to wake" chevron onClick={() => { closeApp(); import("./store").then((m) => m.lockPhone()); }} />
      </Group>
      <Note tone="warn">Android doesn’t let third-party apps replace the secure system lock screen, so this is a customisation preview and optional overlay – your phone’s real lock (PIN, fingerprint) is never weakened.</Note>
    </Page>
  );
}
export function LockPages(base: string | undefined, nav: Nav): ReactNode { return base === "lockscreen" ? <LockScreenSettings {...nav} /> : undefined; }

/* ---------- misc ---------- */
function Security({ go, back }: Nav) {
  const s = settings.use();
  const [perm, setPerm] = useState<Record<string, string>>({});
  const check = async (name: string) => { try { const r = await (navigator.permissions as any).query({ name }); setPerm((p) => ({ ...p, [name]: r.state })); } catch { setPerm((p) => ({ ...p, [name]: "unknown" })); } };
  const list = [
    { n: "notifications", icon: <Bell size={18} />, color: "#f59e0b", t: "Notifications", d: "Show alerts from the launcher" },
    { n: "geolocation", icon: <MapPin size={18} />, color: "#22b45a", t: "Location", d: "Only used for the weather widget" },
    { n: "camera", icon: <Camera size={18} />, color: "#ef4444", t: "Camera", d: "Camera app and flashlight" },
    { n: "clipboard-read", icon: <ClipboardList size={18} />, color: "#6366f1", t: "Clipboard", d: "Only when you tap “Paste” in the edge panel" },
  ];
  const [sure, setSure] = useState(false);
  return (
    <Page title="Security and privacy" onBack={back}>
      <Group><Row icon={<ShieldCheck size={18} />} color="#ef4444" title="App Lock" sub={s.al.enabled ? `On · ${s.al.locked.length} apps` : "Off"} chevron onClick={() => go("applock")} /></Group>
      <Group title="Permissions & why we ask">
        {list.map((p) => <Row key={p.n} icon={p.icon} color={p.color} title={p.t} sub={`${p.d} · ${perm[p.n] ?? "tap to check"}`} chevron onClick={() => check(p.n)} />)}
      </Group>
      <Group title="Privacy">
        <Row title="Hide notification content on lock screen" right={<Switch on={s.notif.hideOnLock} onChange={(v) => patch({ notif: { ...s.notif, hideOnLock: v } })} />} />
        <Row title="Hide notifications of locked apps" right={<Switch on={s.al.hideNotif} onChange={(v) => patchAl({ hideNotif: v })} />} />
      </Group>
      <Note>No analytics, no ads, no background services. PINs/patterns are only stored as salted hashes in this device’s local storage.</Note>
      <NativeRow action="Settings.ACTION_PRIVACY_SETTINGS" />
      <div className="mx-4 mt-3"><button className="bg-card w-full rounded-full py-3 text-red-500" onClick={() => { if (!sure) { setSure(true); toast("Tap again to erase all launcher data"); setTimeout(() => setSure(false), 4000); } else { localStorage.clear(); location.reload(); } }}>{sure ? "Tap again to confirm reset" : "Reset all launcher data"}</button></div>
    </Page>
  );
}

function Apps({ go, back }: Nav) {
  return <Page title="Applications" onBack={back}><Group>{APPS.map((a) => <Row key={a.id} icon={<AppIcon id={a.id} size={36} />} color="transparent" title={a.name} sub={a.pkg} chevron onClick={() => go("apps:" + a.id)} />)}</Group><NativeRow action="Settings.ACTION_MANAGE_ALL_APPLICATIONS_SETTINGS" /></Page>;
}
function AppInfo({ id, back }: { id: string; back: () => void }) {
  const s = settings.use(); const a = appById(id); const on = placedIds(s).has(id);
  return (
    <Page title={a.name} onBack={back}>
      <div className="mb-4 flex flex-col items-center gap-2"><AppIcon id={id} size={84} /><div className="sub text-[12px]">{a.pkg}</div></div>
      <div className="mx-4 mb-3 flex gap-2"><button onClick={() => launchApp(id)} className="acc-bg flex flex-1 items-center justify-center gap-2 rounded-full py-3 font-semibold text-white"><Play size={16} />Open</button></div>
      <Group>
        <Row title="Notifications" right={<Switch on={s.notif.apps[id] !== false} onChange={(v) => patch({ notif: { ...s.notif, apps: { ...s.notif.apps, [id]: v } } })} />} />
        <Row title="App Lock" sub={!s.al.pin && !s.al.pattern ? "Set up App Lock first" : undefined} right={<Switch on={s.al.locked.includes(id)} onChange={(v) => { if (!s.al.pin && !s.al.pattern) { openSettings("applock"); return; } patchAl({ locked: v ? [...s.al.locked, id] : s.al.locked.filter((x) => x !== id) }); }} />} />
        <Row title="Hidden from launcher" right={<Switch on={s.hidden.includes(id)} onChange={() => toggleHidden(id)} />} />
        <Row title={on ? "Remove from Home screen" : "Add to Home screen"} chevron onClick={() => (on ? removeFromHome(id) : addToHome(id))} />
        <Row title="Time on screen today" sub={fmtTime(s.usage[id] || 0)} />
      </Group>
      <NativeRow action="Settings.ACTION_APPLICATION_DETAILS_SETTINGS" />
    </Page>
  );
}

function Accessibility({ back }: Nav) {
  const s = settings.use();
  return (
    <Page title="Accessibility" onBack={back}>
      <Group title="Vision">
        <SliderRow title="Font size" value={s.fontScale} min={0.85} max={1.3} step={0.05} onChange={(v) => patch({ fontScale: v })} fmt={(v) => Math.round(v * 100) + "%"} />
        <Row title="Bold text" right={<Switch on={s.boldText} onChange={(v) => patch({ boldText: v })} />} />
        <Row title="High contrast text" right={<Switch on={s.highContrast} onChange={(v) => patch({ highContrast: v })} />} />
        <Row title="Greyscale" right={<Switch on={s.grayscale} onChange={(v) => patch({ grayscale: v })} />} />
        <Row title="Colour inversion" right={<Switch on={s.invert} onChange={(v) => patch({ invert: v })} />} />
      </Group>
      <Group title="Interaction">
        <Row title="Remove animations" sub="Turns every transition off" right={<Switch on={s.animScale < 0.01} onChange={(v) => patch({ animScale: v ? 0.001 : 1 })} />} />
        <Row title="Screen timeout" sub={s.screenTimeout ? s.screenTimeout + " s" : "Never"} chevron onClick={() => patch({ screenTimeout: s.screenTimeout === 0 ? 30 : s.screenTimeout === 30 ? 60 : s.screenTimeout === 60 ? 300 : 0 })} />
      </Group>
      <NativeRow action="Settings.ACTION_ACCESSIBILITY_SETTINGS" />
    </Page>
  );
}

function Wellbeing({ back }: Nav) {
  const s = settings.use(); const r = rt.use(); useTick(5000);
  const usage = { ...s.usage }; if (r.openApp && !r.closing) usage[r.openApp.id] = (usage[r.openApp.id] || 0) + Math.round((Date.now() - r.appFrom) / 1000);
  const rows = Object.entries(usage).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]); const total = rows.reduce((a, [, v]) => a + v, 0); const max = rows[0]?.[1] || 1;
  return (
    <Page title="Digital Wellbeing" onBack={back}>
      <div className="bg-card rcard mx-4 mb-3 p-5"><div className="sub text-[13px]">Screen time today</div><div className="text-[34px] font-semibold">{fmtTime(total)}</div><div className="sub text-[12px]">Measured while apps are open in this launcher</div></div>
      <Group title="App usage">
        {rows.length === 0 && <Row title="Nothing recorded yet" sub="Open some apps and come back" />}
        {rows.map(([id, v]) => <div key={id} className="flex items-center gap-3 border-b bd-line px-4 py-3 last:border-b-0"><AppIcon id={id} size={34} /><div className="flex-1"><div className="flex justify-between text-[14px]"><span>{appById(id).name}</span><span className="sub">{fmtTime(v)}</span></div><div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-black/10"><div className="acc-bg h-full rounded-full" style={{ width: (v / max) * 100 + "%" }} /></div></div></div>)}
      </Group>
      <Group title="Focus"><Row title="Do not disturb" sub="Silences notifications until turned off" right={<Switch on={s.qs.dnd} onChange={(v) => setQs("dnd", v)} />} /></Group>
      <div className="mx-4"><button className="bg-card w-full rounded-full py-3 text-red-500" onClick={() => patch({ usage: {} })}>Reset today’s data</button></div>
    </Page>
  );
}

function Accounts({ back }: Nav) {
  const s = settings.use();
  return (
    <Page title="Accounts" onBack={back}>
      <div className="mb-4 flex flex-col items-center"><div className="acc-bg flex h-20 w-20 items-center justify-center rounded-full text-[34px] font-semibold text-white">{(s.profile.name.trim()[0] || "G").toUpperCase()}</div></div>
      <div className="mx-4 mb-2"><label className="sub px-3 text-[12px]">Name</label><input value={s.profile.name} onChange={(e) => patch({ profile: { ...s.profile, name: e.target.value } })} className="bg-card w-full rounded-2xl px-4 py-3 outline-none" /></div>
      <div className="mx-4 mb-4"><label className="sub px-3 text-[12px]">Email</label><input value={s.profile.email} onChange={(e) => patch({ profile: { ...s.profile, email: e.target.value } })} placeholder="you@example.com" className="bg-card w-full rounded-2xl px-4 py-3 outline-none" /></div>
      <Note>The profile is stored only on this device. Real Google / Samsung accounts are managed by Android.</Note>
      <NativeRow action="Settings.ACTION_ADD_ACCOUNT" label="Add account (system)" />
    </Page>
  );
}

function About({ go, back }: Nav) {
  const ua = navigator.userAgent; const m = ua.match(/Android\s([\d.]+)/); const dm = (navigator as any).deviceMemory;
  return (
    <Page title="About device" onBack={back}>
      <Group title="This phone (emulated)">
        <Row title="Model name" sub="Galaxy S26 Ultra (concept)" /><Row title="One UI version" sub="9.5 (concept build 1.0)" /><Row title="Launcher build" sub="Web simulation · React 19" />
      </Group>
      <Group title="Host device (real values)">
        <Row title="Android version" sub={m ? `Android ${m[1]}` : "Not running on Android"} /><Row title="Platform" sub={navigator.platform || "Unknown"} />
        <Row title="Processor threads" sub={String(navigator.hardwareConcurrency ?? "Unknown")} /><Row title="Memory" sub={dm ? `≈ ${dm} GB` : "Not reported"} />
        <Row title="Display" sub={`${screen.width}×${screen.height} · ${window.devicePixelRatio}x`} /><Row title="Language" sub={navigator.language} />
        <Row title="Security patch level" sub="Not accessible to web apps" /><Row title="Browser" sub={ua.slice(0, 120)} />
      </Group>
      <Group title="Native Android target"><Row title="Samsung Galaxy J8 (SM-J810G)" sub="Android 10 · API 29 · One UI 2" /><Row icon={<Plus size={0} />} title="Android port notes" sub="Which Android APIs power each feature" chevron onClick={() => go("about:port")} /></Group>
    </Page>
  );
}
function Port({ back }: Nav) {
  const rows: [string, string][] = [
    ["Launcher / Home", "Activity with CATEGORY_HOME + CATEGORY_LAUNCHER; apps via PackageManager.queryIntentActivities; widgets via AppWidgetHost."],
    ["Hide apps / drawer", "Local preference filter over the PackageManager list."],
    ["Quick Panel", "Android 10 won't let apps open or replace the system shade. Use TileService (system Quick Settings tiles) plus an in-launcher panel. Wi-Fi/Bluetooth/data open Settings.Panel intents (setWifiEnabled is blocked)."],
    ["Brightness / volume", "Settings.System.SCREEN_BRIGHTNESS needs WRITE_SETTINGS consent; AudioManager for volume."],
    ["App Lock", "AccessibilityService (TYPE_WINDOW_STATE_CHANGED only) to detect a locked app; SYSTEM_ALERT_WINDOW or an Activity launched over it; BiometricPrompt; secrets in EncryptedSharedPreferences/Keystore."],
    ["Notifications & Now Bar", "NotificationListenerService (user-enabled) + MediaSessionManager for music; call state via TelecomManager/PhoneStateListener with READ_PHONE_STATE; charging via ACTION_BATTERY_CHANGED."],
    ["Lock screen", "Can't replace the secure keyguard. Set the lock wallpaper via WallpaperManager.FLAG_LOCK; clock styles remain a preview/overlay."],
    ["Screenshot / recording", "MediaProjection (user consent dialog each session)."],
    ["Device care", "BatteryManager, ActivityManager.MemoryInfo, StatFs. No RAM cleaning – the OS forbids it."],
  ];
  return <Page title="Android port notes" onBack={back}><Group>{rows.map(([a, b]) => <Row key={a} title={a} sub={b} />)}</Group></Page>;
}

function NowBarSettings({ go, back }: Nav) {
  const s = settings.use(); const n = s.nowbar; const set = (k: keyof typeof n, v: boolean) => patch({ nowbar: { ...n, [k]: v } });
  const items: [keyof typeof n, string, string][] = [["calls", "Active calls", "From the Phone app"], ["music", "Music playback", "From the Music app"], ["timer", "Timers", "Clock app"], ["stopwatch", "Stopwatch", "Clock app"], ["nav", "Navigation", "Maps app"], ["charging", "Charging status", "Real battery data when available"]];
  return (
    <Page title="Now Bar" onBack={back}>
      <Note>Now Bar shows only activities that are genuinely running – nothing is invented. Start one below or from its app, then look at the pill under the status bar.</Note>
      <Group title="Live activities">{items.map(([k, t, d]) => <Row key={k} title={t} sub={d} right={<Switch on={n[k]} onChange={(v) => set(k, v)} />} />)}</Group>
      <Group title="Start a demo">
        <Row icon={<Timer size={18} />} color="#f59e0b" title="30-second timer" chevron onClick={() => { startTimer(30); toast("Timer started"); }} />
        <Row icon={<Watch size={18} />} color="#0ea5e9" title="Start stopwatch" chevron onClick={() => { swToggle(); toast("Stopwatch toggled"); }} />
        <Row icon={<Music2 size={18} />} color="#f43f5e" title="Play / pause music" chevron onClick={musicToggle} />
      </Group>
      <Group><Row title="Notification access" sub={s.consents.notifAccess ? "Granted" : "Not granted"} chevron onClick={() => go("notifications/access")} /></Group>
    </Page>
  );
}

function Gestures({ back }: Nav) {
  const s = settings.use();
  return (
    <Page title="Gestures and extras" onBack={back}>
      <Group title="Navigation gestures">
        <Row title="Swipe up from the bottom" sub="Home" /><Row title="Swipe up and hold" sub="Recent apps" /><Row title="Swipe sideways on the bar" sub="Previous app" /><Row title="Tap the bar · swipe in from the edge" sub="Back" />
      </Group>
      <Group title="Extras">
        <Row title="Edge panel" sub="Handle on the right edge: apps, tools, clipboard" right={<Switch on={s.edgePanel} onChange={(v) => patch({ edgePanel: v })} />} />
        <Row title="Floating shortcut" sub="Draggable bubble with quick actions" right={<Switch on={s.floating} onChange={(v) => patch({ floating: v })} />} />
        <Row title="Double-tap to lock" right={<Switch on={s.doubleTapLock} onChange={(v) => patch({ doubleTapLock: v })} />} />
        <Row title="Swipe down for Quick Panel" right={<Switch on={s.swipeDownPanel} onChange={(v) => patch({ swipeDownPanel: v })} />} />
      </Group>
      <Group title="Edge panel apps"><div className="p-2">{APPS.map((a) => <Row key={a.id} icon={<AppIcon id={a.id} size={32} />} color="transparent" title={a.name} right={<Switch on={s.edgeApps.includes(a.id)} onChange={(v) => patch({ edgeApps: v ? [...s.edgeApps, a.id] : s.edgeApps.filter((x) => x !== a.id) })} />} />)}</div></Group>
    </Page>
  );
}

export function MiscPages(base: string | undefined, route: string | undefined, nav: Nav): ReactNode {
  switch (base) {
    case "security": return <Security {...nav} />;
    case "apps": return route?.includes(":") ? <AppInfo id={route.split(":")[1]} back={nav.back} /> : <Apps {...nav} />;
    case "accessibility": return <Accessibility {...nav} />;
    case "wellbeing": return <Wellbeing {...nav} />;
    case "accounts": return <Accounts {...nav} />;
    case "about": return route?.includes(":port") ? <Port {...nav} /> : <About {...nav} />;
    case "nowbar": return <NowBarSettings {...nav} />;
    case "gestures": return <Gestures {...nav} />;
  }
  return undefined;
}
