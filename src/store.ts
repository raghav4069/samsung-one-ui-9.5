import { APPS } from "./data";
import { launchInstalledPackage, isNativeAndroid } from "./nativeApps";
import { useSyncExternalStore } from "react";

export function createStore<T extends object>(initial: T, key?: string) {
  let state: T = initial;
  if (key) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) state = deepMerge(initial, JSON.parse(raw));
    } catch { /* ignore corrupt storage */ }
  }
  const subs = new Set<() => void>();
  const get = () => state;
  const set = (p: Partial<T> | ((s: T) => Partial<T>)) => {
    state = { ...state, ...(typeof p === "function" ? p(state) : p) };
    if (key) { try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* quota */ } }
    subs.forEach((f) => f());
  };
  const subscribe = (cb: () => void) => { subs.add(cb); return () => { subs.delete(cb); }; };
  const use = () => useSyncExternalStore(subscribe, get);
  return { get, set, use, subscribe };
}

function deepMerge(base: any, over: any): any {
  if (Array.isArray(base) || typeof base !== "object" || base === null) return over ?? base;
  const out: any = { ...base };
  for (const k of Object.keys(over || {})) {
    out[k] = k in base && base[k] && typeof base[k] === "object" && !Array.isArray(base[k]) ? deepMerge(base[k], over[k]) : over[k];
  }
  return out;
}

export type Item = { t: "app"; id: string } | { t: "folder"; id: string; name: string; apps: string[] };
export interface Page { widgets: string[]; items: Item[] }
export interface Secret { salt: string; hash: string }

export interface AppLockCfg {
  enabled: boolean; pin: Secret | null; pinLen: 4 | 6; pattern: Secret | null; mode: "pin" | "pattern";
  bio: string | null; locked: string[]; hideNotif: boolean;
  recovery: { q: string; a: Secret } | null;
  bg: "blur" | "solid" | "wallpaper"; color: string; showIcon: boolean; shuffle: boolean; haptics: boolean;
  relock: "immediate" | "1min" | "screenoff"; consent: boolean;
}

export interface LockCfg {
  clock: string; font: string; color: string; size: number; showDate: boolean; showWeather: boolean; showBattery: boolean;
  showNow: boolean; shortL: string; shortR: string; notifStyle: "cards" | "icons" | "list"; wallpaper: string; aod: boolean; aodStyle: "digital" | "minimal";
}

export interface Settings {
  setupDone: boolean; theme: "oneui" | "s26"; dark: boolean; accent: string;
  iconPack: "oneui" | "mono" | "outline" | "pastel"; iconShape: "squircle" | "circle" | "round";
  iconSize: number; showLabels: boolean; cols: number; rows: number; pages: Page[]; dock: string[]; hidden: string[]; layoutLocked: boolean;
  drawerCols: number; drawerSort: "alpha" | "custom"; drawerStyle: "grid" | "list";
  wallpaper: string; customWallpaper: string | null; parallax: boolean; glass: boolean; blurAmt: number; widgetAlpha: number; cardRadius: number;
  animScale: number; font: string; fontScale: number; boldText: boolean; highContrast: boolean; grayscale: boolean; invert: boolean;
  swipeDownPanel: boolean; swipeUpDrawer: boolean; doubleTapLock: boolean; edgePanel: boolean; floating: boolean; edgeApps: string[];
  qsTiles: string[]; qs: Record<string, boolean>; brightness: number;
  vol: { media: number; ring: number; notif: number; alarm: number }; soundMode: "sound" | "vibrate" | "mute";
  lock: LockCfg; al: AppLockCfg;
  notif: { enabled: boolean; apps: Record<string, boolean>; style: "brief" | "detailed"; hideOnLock: boolean; group: boolean };
  nowbar: { calls: boolean; music: boolean; timer: boolean; stopwatch: boolean; nav: boolean; charging: boolean };
  screenTimeout: number; profile: { name: string; email: string };
  usage: Record<string, number>; usageDate: string;
  timer: { end: number; total: number } | null; sw: { start: number | null; acc: number; laps: number[] };
  notes: string; consents: Record<string, boolean>;
}

export const DEFAULT_QS = ["wifi", "bt", "data", "airplane", "flash", "rotate", "saver", "dark", "dnd", "record", "shot", "clip"];

export const settings = createStore<Settings>({
  setupDone: false, theme: "oneui", dark: true, accent: "#3e91ff", iconPack: "oneui", iconShape: "squircle",
  iconSize: 56, showLabels: true, cols: 4, rows: 6, layoutLocked: false,
  pages: [
    { widgets: ["search", "clock", "weather"], items: [
      ...["gallery", "calendar", "clock", "notes", "music", "maps", "youtube", "store"].map((id) => ({ t: "app", id }) as Item),
      { t: "folder", id: "f-samsung", name: "Samsung", apps: ["health", "wallet", "galaxystore", "files"] },
    ] },
    { widgets: ["calendar", "battery"], items: ["settings", "care", "weather", "calculator", "whatsapp", "instagram", "gmail", "contacts"].map((id) => ({ t: "app", id }) as Item) },
  ],
  dock: ["phone", "messages", "chrome", "camera"], hidden: [],
  drawerCols: 4, drawerSort: "alpha", drawerStyle: "grid",
  wallpaper: "aurora", customWallpaper: null, parallax: true, glass: true, blurAmt: 24, widgetAlpha: 0.3, cardRadius: 24,
  animScale: 1, font: "default", fontScale: 1, boldText: false, highContrast: false, grayscale: false, invert: false,
  swipeDownPanel: true, swipeUpDrawer: true, doubleTapLock: true, edgePanel: true, floating: false, edgeApps: ["camera", "calculator", "notes", "clock", "gallery"],
  qsTiles: DEFAULT_QS,
  qs: { wifi: true, bt: false, data: true, airplane: false, flash: false, rotate: true, saver: false, dark: true, dnd: false, record: false, shot: false, clip: false },
  brightness: 70, vol: { media: 60, ring: 70, notif: 70, alarm: 80 }, soundMode: "sound",
  lock: { clock: "stack", font: "default", color: "#ffffff", size: 1, showDate: true, showWeather: true, showBattery: true, showNow: true, shortL: "phone", shortR: "camera", notifStyle: "cards", wallpaper: "home", aod: true, aodStyle: "digital" },
  al: { enabled: false, pin: null, pinLen: 4, pattern: null, mode: "pin", bio: null, locked: [], hideNotif: true, recovery: null, bg: "blur", color: "#3e91ff", showIcon: true, shuffle: false, haptics: true, relock: "immediate", consent: false },
  notif: { enabled: true, apps: {}, style: "detailed", hideOnLock: false, group: true },
  nowbar: { calls: true, music: true, timer: true, stopwatch: true, nav: true, charging: true },
  screenTimeout: 300, profile: { name: "Galaxy User", email: "" }, usage: {}, usageDate: new Date().toDateString(),
  timer: null, sw: { start: null, acc: 0, laps: [] }, notes: "", consents: {},
}, "oneui95.settings.v1");

export const patch = (p: Partial<Settings>) => settings.set(p);
export const patchAl = (p: Partial<AppLockCfg>) => settings.set((s) => ({ al: { ...s.al, ...p } }));
export const patchLock = (p: Partial<LockCfg>) => settings.set((s) => ({ lock: { ...s.lock, ...p } }));
export const setQs = (k: string, v: boolean) => settings.set((s) => ({ qs: { ...s.qs, [k]: v } }));

/* ---------- runtime ---------- */
export interface Notif { id: number; app: string; title: string; body: string; at: number }
export interface Rect { x: number; y: number; w: number; h: number }

export interface Runtime {
  w: number; h: number; scale: number;
  locked: boolean; screen: "on" | "off"; panel: boolean; drawer: boolean; recents: boolean; edit: boolean; edgeOpen: boolean;
  openApp: { id: string; rect: Rect | null } | null; closing: boolean; lockFor: { id: string; rect: Rect | null } | null;
  unlocked: Record<string, number>; recentApps: string[]; page: number;
  notifs: Notif[]; history: Notif[]; toast: string | null; settingsRoute: string[]; routeNonce: number;
  call: { name: string; start: number; muted: boolean; speaker: boolean } | null;
  music: { playing: boolean; idx: number; base: number; since: number };
  nav: { start: number; dur: number; dest: string } | null;
  nowOpen: boolean; volPanel: number; clipboard: string[]; recording: boolean; flashlightOk: boolean;
  appFrom: number; lastActive: number; online: boolean;
}

export const rt = createStore<Runtime>({
  w: 390, h: 844, scale: 1, locked: true, screen: "on", panel: false, drawer: false, recents: false, edit: false, edgeOpen: false,
  openApp: null, closing: false, lockFor: null, unlocked: {}, recentApps: [], page: 0,
  notifs: [], history: [], toast: null, settingsRoute: [], routeNonce: 0,
  call: null, music: { playing: false, idx: 0, base: 0, since: Date.now() }, nav: null,
  nowOpen: false, volPanel: 0, clipboard: [], recording: false, flashlightOk: true, appFrom: 0, lastActive: Date.now(), online: true,
});

let toastTimer: number | undefined;
export function toast(msg: string) {
  rt.set({ toast: msg });
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => rt.set({ toast: null }), 2600);
}

let nid = 1;
export function notify(app: string, title: string, body: string) {
  const s = settings.get();
  const n: Notif = { id: nid++, app, title, body, at: Date.now() };
  if (!s.notif.enabled || s.notif.apps[app] === false) return;
  rt.set((r) => ({ history: [n, ...r.history].slice(0, 100) }));
  if (s.qs.dnd) return;
  rt.set((r) => ({ notifs: [n, ...r.notifs].slice(0, 30) }));
  if (s.soundMode === "vibrate" && navigator.vibrate) navigator.vibrate(80);
}
export const dismissNotif = (id: number) => rt.set((r) => ({ notifs: r.notifs.filter((n) => n.id !== id) }));
export const clearNotifs = () => rt.set({ notifs: [] });

/* ---------- navigation actions ---------- */
export function isLockedApp(id: string) {
  const { al } = settings.get();
  return al.enabled && al.locked.includes(id);
}
function needsAuth(id: string) {
  if (!isLockedApp(id)) return false;
  const { al } = settings.get();
  const ts = rt.get().unlocked[id];
  if (!ts) return true;
  if (al.relock === "immediate") return true;
  if (al.relock === "1min") return Date.now() - ts > 60000;
  return false; // until screen off
}

const backHandlers: (() => boolean)[] = [];
export function pushBack(h: () => boolean) { backHandlers.push(h); return () => { const i = backHandlers.indexOf(h); if (i >= 0) backHandlers.splice(i, 1); }; }

export function launchApp(id: string, rect: Rect | null = null) {
  rt.set({ panel: false, drawer: false, recents: false, edgeOpen: false });
  if (needsAuth(id)) { rt.set({ lockFor: { id, rect } }); return; }

  // Native Android builds launch the actual installed application via PackageManager.
  // The web preview keeps using its in-app mock screens.
  const app = id.startsWith("pkg:") ? { pkg: id.slice(4) } : APPS.find((a) => a.id === id);
  if (app?.pkg) {
    if (isNativeAndroid()) {
      void launchInstalledPackage(app.pkg).then((launched) => {
        if (launched) {
          rt.set((r) => ({ openApp: null, closing: false, lockFor: null, recentApps: [id, ...r.recentApps.filter((x) => x !== id)].slice(0, 12) }));
        } else {
          toast("This app is not installed or has no launchable activity");
        }
      });
      return;
    }
    // Browser preview only: show the built-in mock app screens.
    rt.set((r) => ({ openApp: { id, rect }, closing: false, lockFor: null, appFrom: Date.now(), recentApps: [id, ...r.recentApps.filter((x) => x !== id)].slice(0, 12) }));
    return;
  }
  rt.set((r) => ({ openApp: { id, rect }, closing: false, lockFor: null, appFrom: Date.now(), recentApps: [id, ...r.recentApps.filter((x) => x !== id)].slice(0, 12) }));
}
export function authDone(id: string) {
  rt.set((r) => ({ unlocked: { ...r.unlocked, [id]: Date.now() } }));
  const lf = rt.get().lockFor;
  rt.set((r) => ({ openApp: { id, rect: lf?.rect ?? null }, closing: false, lockFor: null, appFrom: Date.now(), recentApps: [id, ...r.recentApps.filter((x) => x !== id)].slice(0, 12) }));
}
export function openSettings(route?: string) {
  rt.set((r) => ({ settingsRoute: route ? [route] : [], routeNonce: r.routeNonce + 1 }));
  launchApp("settings");
}
export function closeApp() {
  const r = rt.get();
  if (!r.openApp || r.closing) return;
  const s = settings.get();
  const secs = Math.round((Date.now() - r.appFrom) / 1000);
  const today = new Date().toDateString();
  const usage = s.usageDate === today ? { ...s.usage } : {};
  usage[r.openApp.id] = (usage[r.openApp.id] || 0) + secs;
  settings.set({ usage, usageDate: today });
  rt.set({ closing: true });
}
export function goHome() {
  const r = rt.get();
  if (r.openApp) closeApp();
  rt.set({ panel: false, drawer: false, recents: false, edgeOpen: false, lockFor: null, edit: false, nowOpen: false });
}
export function goBack() {
  const r = rt.get();
  if (r.lockFor) return rt.set({ lockFor: null });
  if (r.panel) return rt.set({ panel: false });
  if (r.recents) return rt.set({ recents: false });
  if (r.edgeOpen) return rt.set({ edgeOpen: false });
  for (let i = backHandlers.length - 1; i >= 0; i--) if (backHandlers[i]()) return;
  if (r.openApp) return closeApp();
  if (r.drawer) return rt.set({ drawer: false });
  if (r.edit) return rt.set({ edit: false });
}
export function lockPhone() {
  rt.set({ screen: "off", locked: true, panel: false, drawer: false, recents: false, openApp: null, closing: false, lockFor: null, edit: false, nowOpen: false, unlocked: {}, edgeOpen: false });
}
export function wake() { rt.set({ screen: "on", lastActive: Date.now() }); }

export function findFreePage(s: Settings): number {
  const rows = (w: string[]) => w.reduce((a, k) => a + (k === "search" ? 1 : k === "music" ? 2 : 0), 0) + Math.ceil(w.filter((k) => k !== "search" && k !== "music").length / 2) * 2;
  for (let i = 0; i < s.pages.length; i++) {
    const cap = Math.max(0, s.cols * (s.rows - rows(s.pages[i].widgets)));
    if (s.pages[i].items.length < cap) return i;
  }
  return -1;
}
export function widgetRows(w: string[]) {
  return w.reduce((a, k) => a + (k === "search" ? 1 : k === "music" ? 2 : 0), 0) + Math.ceil(w.filter((k) => k !== "search" && k !== "music").length / 2) * 2;
}
export function placedIds(s: Settings): Set<string> {
  const set = new Set<string>(s.dock);
  s.pages.forEach((p) => p.items.forEach((it) => (it.t === "app" ? set.add(it.id) : it.apps.forEach((a) => set.add(a)))));
  return set;
}
export function addToHome(id: string) {
  const s = settings.get();
  if (placedIds(s).has(id)) { toast("Already on Home screen"); return; }
  let i = findFreePage(s);
  const pages = s.pages.map((p) => ({ ...p, items: [...p.items] }));
  if (i < 0) { pages.push({ widgets: [], items: [] }); i = pages.length - 1; }
  pages[i].items.push({ t: "app", id });
  settings.set({ pages });
  toast("Added to Home screen");
}
export function removeFromHome(id: string) {
  const s = settings.get();
  settings.set({
    dock: s.dock.filter((d) => d !== id),
    pages: s.pages.map((p) => ({ ...p, items: p.items.map((it) => (it.t === "folder" ? { ...it, apps: it.apps.filter((a) => a !== id) } : it)).filter((it) => !(it.t === "app" && it.id === id)) })),
  });
}
export function toggleHidden(id: string) {
  const s = settings.get();
  const hidden = s.hidden.includes(id) ? s.hidden.filter((h) => h !== id) : [...s.hidden, id];
  settings.set({ hidden });
  if (!s.hidden.includes(id)) removeFromHome(id);
}
export function musicPos(m: Runtime["music"], len: number) {
  const p = m.base + (m.playing ? (Date.now() - m.since) / 1000 : 0);
  return Math.min(p, len);
}
