import { useEffect, useRef, useState } from "react";
import { Mic, Plus, X, Play, Pause, SkipForward, BatteryCharging, Trash2, EyeOff, Lock, Info, Pencil, ChevronLeft, ChevronRight, FolderPlus, Image as ImgIcon, Settings as Cog, Check, CloudSun } from "lucide-react";
import { APPS, appById } from "./data";
import { rt, settings, launchApp, toast, patch, widgetRows, placedIds, removeFromHome, toggleHidden, openSettings, isLockedApp, patchAl, addToHome, type Item } from "./store";
import { AppIcon } from "./ui";
import { TRACKS, WMO, musicSkip, musicToggle, refreshWeather, relRect, useBattery, useTick, useWeather } from "./lib";

/* ---------------- widgets ---------------- */
const shadow = { textShadow: "0 1px 6px rgba(0,0,0,.35)" };
function WidgetShell({ children, onClick, className = "" }: { children: React.ReactNode; onClick?: () => void; className?: string }) {
  return <div onClick={onClick} className={"wglass relative h-full overflow-hidden p-3.5 " + className} style={{ borderRadius: "var(--r)", ...shadow }}>{children}</div>;
}
function ClockWidget() {
  useTick(10000); const d = new Date();
  return (
    <WidgetShell onClick={() => launchApp("clock")}>
      <div className="text-[44px] font-light leading-none tracking-tight">{d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}</div>
      <div className="mt-2 text-[14px] font-medium opacity-90">{d.toLocaleDateString([], { weekday: "long" })}</div>
      <div className="text-[13px] opacity-75">{d.toLocaleDateString([], { month: "long", day: "numeric" })}</div>
      {settings.get().timer && <div className="mt-2 inline-flex rounded-full bg-black/25 px-2 py-0.5 text-[11px]">Timer running</div>}
    </WidgetShell>
  );
}
function WeatherWidget() {
  const w = useWeather();
  return (
    <WidgetShell onClick={() => (w && Date.now() - w.at < 600000 ? launchApp("weather") : refreshWeather())}>
      {w ? <>
        <CloudSun size={26} /><div className="mt-1 text-[38px] font-light leading-none">{w.temp}°</div>
        <div className="mt-1.5 text-[14px] font-medium">{WMO[w.code] ?? "—"}</div><div className="text-[12px] opacity-75">H {w.hi}° · L {w.lo}°</div>
      </> : <><CloudSun size={26} /><div className="mt-3 text-[14px] font-medium">Local weather</div><div className="text-[12px] opacity-80">Tap to allow location &amp; load forecast</div></>}
    </WidgetShell>
  );
}
function BatteryWidget() {
  const b = useBattery(); const lvl = b.supported ? b.level : 0; const C = 2 * Math.PI * 30;
  return (
    <WidgetShell onClick={() => launchApp("care")}>
      <div className="flex items-center gap-3">
        <svg width="76" height="76" viewBox="0 0 76 76"><circle cx="38" cy="38" r="30" stroke="rgba(255,255,255,.28)" strokeWidth="7" fill="none" />
          <circle cx="38" cy="38" r="30" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - lvl / 100)} transform="rotate(-90 38 38)" style={{ transition: "stroke-dashoffset .6s" }} />
          <text x="38" y="44" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="600">{b.supported ? lvl : "–"}</text></svg>
      </div>
      <div className="mt-1.5 flex items-center gap-1 text-[13px] font-medium">{b.charging && <BatteryCharging size={14} />}{!b.supported ? "Battery N/A" : b.charging ? "Charging" : "On battery"}</div>
    </WidgetShell>
  );
}
function CalendarWidget() {
  const d = new Date(); const start = new Date(d); start.setDate(d.getDate() - d.getDay());
  return (
    <WidgetShell onClick={() => launchApp("calendar")}>
      <div className="text-[13px] font-semibold uppercase tracking-wide opacity-80">{d.toLocaleDateString([], { month: "long" })}</div>
      <div className="text-[44px] font-light leading-none">{d.getDate()}</div>
      <div className="mt-2 grid grid-cols-7 gap-0.5 text-center text-[10px]">
        {Array.from({ length: 7 }).map((_, i) => { const x = new Date(start); x.setDate(start.getDate() + i); const t = x.toDateString() === d.toDateString();
          return <div key={i} className="flex flex-col items-center gap-0.5 opacity-90"><span className="opacity-70">{x.toLocaleDateString([], { weekday: "narrow" })}</span><span className={"flex h-5 w-5 items-center justify-center rounded-full " + (t ? "bg-white text-black font-bold" : "")}>{x.getDate()}</span></div>; })}
      </div>
    </WidgetShell>
  );
}
function MusicWidget() {
  const r = rt.use(); useTick(1000, r.music.playing); const t = TRACKS[r.music.idx];
  return (
    <WidgetShell onClick={() => launchApp("music")}>
      <div className="flex items-center gap-3">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20">{r.music.playing ? <span className="eq flex h-5 items-end gap-0.5"><span style={{ height: "60%" }} /><span style={{ height: "100%" }} /><span style={{ height: "40%" }} /></span> : <Play size={22} />}</div>
        <div className="min-w-0 flex-1"><div className="truncate text-[15px] font-semibold">{t.title}</div><div className="text-[12px] opacity-75">{t.artist}</div></div>
      </div>
      <div className="mt-3 flex items-center justify-center gap-6" onClick={(e) => e.stopPropagation()}>
        <button aria-label="Play or pause" onClick={musicToggle} className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black">{r.music.playing ? <Pause size={18} /> : <Play size={18} />}</button>
        <button aria-label="Next" onClick={() => musicSkip(1)}><SkipForward size={22} /></button>
      </div>
    </WidgetShell>
  );
}
function SearchWidget() {
  return (
    <div className="wglass flex h-full items-center gap-3 px-4" style={{ borderRadius: 999, ...shadow, ["--wa" as any]: Math.max(0.25, settings.get().widgetAlpha + 0.15) }} onClick={() => { rt.set({ drawer: true }); setTimeout(() => window.dispatchEvent(new Event("oneui:search")), 60); }}>
      <span className="text-[20px] font-bold" style={{ background: "conic-gradient(#4285f4 0 25%,#34a853 0 50%,#fbbc05 0 75%,#ea4335 0)", WebkitBackgroundClip: "text", color: "transparent" }}>G</span>
      <span className="flex-1 text-[15px] opacity-90">Search apps, settings, web</span><Mic size={18} className="opacity-80" />
    </div>
  );
}
export const WIDGET_KINDS: { id: string; name: string; half: boolean }[] = [
  { id: "search", name: "Google search", half: false }, { id: "clock", name: "Clock", half: true }, { id: "weather", name: "Weather", half: true },
  { id: "battery", name: "Battery", half: true }, { id: "calendar", name: "Calendar", half: true }, { id: "music", name: "Music player", half: false },
];
function Widget({ kind }: { kind: string }) {
  return kind === "clock" ? <ClockWidget /> : kind === "weather" ? <WeatherWidget /> : kind === "battery" ? <BatteryWidget /> : kind === "calendar" ? <CalendarWidget /> : kind === "music" ? <MusicWidget /> : <SearchWidget />;
}

/* ---------------- icons ---------------- */
function FolderIcon({ apps, size }: { apps: string[]; size: number }) {
  const s = settings.get();
  return (
    <div className="grid grid-cols-2 gap-[3px] p-[7px]" style={{ width: size, height: size, borderRadius: s.iconShape === "circle" ? "50%" : "30%", background: "rgba(255,255,255,.28)", backdropFilter: "blur(10px)" }}>
      {apps.slice(0, 4).map((a) => <AppIcon key={a} id={a} size={(size - 17) / 2} />)}
    </div>
  );
}

type Loc = { where: number | "dock"; idx: number };

export function Launcher() {
  const s = settings.use(); const r = rt.use();
  const [sel, setSel] = useState<Loc | null>(null);
  const [folder, setFolder] = useState<{ id: string; rect: any } | null>(null);
  const [menu, setMenu] = useState<{ id: string; x: number; y: number } | null>(null);
  const [drag, setDrag] = useState(0); const [dragging, setDragging] = useState(false);
  const [sheet, setSheet] = useState<null | "widgets">(null);
  const g = useRef<{ x: number; y: number; axis: "" | "x" | "y"; t: number; timer?: number; moved: boolean; target: EventTarget | null; lastTap: number } | null>(null);
  const lastTap = useRef(0);
  const lastMoved = useRef(false);

  const TOP = 50, BOT = 136; const areaH = r.h - TOP - BOT; const cellH = areaH / s.rows;
  const hidden = (r.openApp && !r.closing) || r.drawer ? true : false;
  const pagesN = s.pages.length + (r.edit ? 1 : 0);
  const page = Math.min(r.page, pagesN - 1);
  useEffect(() => { if (!r.edit) { setSel(null); setSheet(null); } }, [r.edit]);
  useEffect(() => { if (r.page > pagesN - 1) rt.set({ page: Math.max(0, pagesN - 1) }); }, [pagesN, r.page]);

  const down = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("[data-nodrag]")) { g.current = null; return; }
    lastMoved.current = false;
    g.current = { x: e.clientX, y: e.clientY, axis: "", t: Date.now(), moved: false, target: e.target, lastTap: lastTap.current };
    const tg = e.target as HTMLElement; const px = e.clientX, py = e.clientY;
    g.current.timer = window.setTimeout(() => {
      if (!g.current || g.current.axis) return; g.current.moved = true;
      const a = tg.closest("[data-app]") as HTMLElement | null;
      if (a && !rt.get().edit) { const pr = document.querySelector(".phone")!.getBoundingClientRect(); const sc = rt.get().scale; setMenu({ id: a.dataset.app!, x: (px - pr.left) / sc, y: (py - pr.top) / sc }); }
      else if (!a && !(tg.closest("[data-widget]"))) { if (!settings.get().layoutLocked) rt.set({ edit: true }); else toast("Home screen layout is locked"); }
      else if (!rt.get().edit && tg.closest("[data-widget]")) { if (!settings.get().layoutLocked) rt.set({ edit: true }); }
    }, 480);
  };
  const move = (e: React.PointerEvent) => {
    const a = g.current; if (!a) return;
    const dx = e.clientX - a.x, dy = e.clientY - a.y;
    if (!a.axis && Math.hypot(dx, dy) > 10) { clearTimeout(a.timer); a.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y"; a.moved = true; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); if (a.axis === "x") setDragging(true); }
    if (a.axis === "x") setDrag(dx);
  };
  const up = (e: React.PointerEvent) => {
    const a = g.current; g.current = null; if (!a) return; clearTimeout(a.timer); lastMoved.current = a.moved;
    const dx = e.clientX - a.x, dy = e.clientY - a.y; const st = settings.get();
    if (a.axis === "x") {
      setDragging(false); setDrag(0);
      const total = st.pages.length + (rt.get().edit ? 1 : 0);
      if (dx < -50 && page < total - 1) rt.set({ page: page + 1 }); else if (dx > 50 && page > 0) rt.set({ page: page - 1 });
    } else if (a.axis === "y") {
      if (dy < -60 && st.swipeUpDrawer && !rt.get().edit) rt.set({ drawer: true });
      else if (dy > 60 && st.swipeDownPanel && !rt.get().edit) rt.set({ panel: true });
    } else if (!a.moved) {
      const tg = a.target as HTMLElement;
      if (!tg.closest("[data-app],[data-widget],button")) {
        const now = Date.now();
        if (now - lastTap.current < 320 && st.doubleTapLock && !rt.get().edit) { import("./store").then((m) => m.lockPhone()); }
        lastTap.current = now;
        if (rt.get().edit) setSel(null);
      }
    }
  };
  const swallow = (e: React.MouseEvent) => { if (g.current?.moved || (e.target as HTMLElement).closest("[data-nodrag]") === null && dragging) { e.stopPropagation(); } };
  void swallow;

  /* ----- edit helpers ----- */
  const itemAt = (l: Loc): Item | null => (l.where === "dock" ? (s.dock[l.idx] ? { t: "app", id: s.dock[l.idx] } : null) : s.pages[l.where]?.items[l.idx] ?? null);
  const swapLoc = (a: Loc, b: Loc) => {
    const A = itemAt(a), B = itemAt(b); if (!A || !B) return;
    if ((a.where === "dock" && B.t === "folder") || (b.where === "dock" && A.t === "folder")) { toast("Folders can't be placed in the dock"); return; }
    const pages = s.pages.map((p) => ({ ...p, items: [...p.items] })); const dock = [...s.dock];
    const put = (l: Loc, it: Item) => { if (l.where === "dock") dock[l.idx] = (it as any).id; else pages[l.where].items[l.idx] = it; };
    put(a, B); put(b, A); patch({ pages, dock });
  };
  const tapItem = (loc: Loc) => {
    if (!sel) return setSel(loc);
    if (sel.where === loc.where && sel.idx === loc.idx) return setSel(null);
    swapLoc(sel, loc); setSel(null);
  };
  const moveSelPage = (d: number) => {
    if (!sel || sel.where === "dock") return;
    const to = (sel.where as number) + d; if (to < 0 || to >= s.pages.length) return;
    const it = s.pages[sel.where as number].items[sel.idx];
    const cap = s.cols * (s.rows - widgetRows(s.pages[to].widgets)); if (s.pages[to].items.length >= cap) return toast("That page is full");
    const pages = s.pages.map((p) => ({ ...p, items: [...p.items] })); pages[sel.where as number].items.splice(sel.idx, 1); pages[to].items.push(it);
    patch({ pages }); setSel({ where: to, idx: pages[to].items.length - 1 }); rt.set({ page: to });
  };
  const removeSel = () => {
    if (!sel) return; const it = itemAt(sel); if (!it) return;
    if (sel.where === "dock") patch({ dock: s.dock.filter((_, i) => i !== sel.idx) });
    else patch({ pages: s.pages.map((p, pi) => (pi === sel.where ? { ...p, items: p.items.filter((_, i) => i !== sel.idx) } : p)) });
    setSel(null); toast(it.t === "folder" ? "Folder removed (apps stay in the drawer)" : "Removed from Home screen");
  };
  const makeFolder = () => {
    if (!sel || sel.where === "dock") return toast("Select an app on a page to group it");
    const it = itemAt(sel); if (!it || it.t !== "app") return toast("Select an app");
    const pages = s.pages.map((p) => ({ ...p, items: [...p.items] }));
    pages[sel.where as number].items[sel.idx] = { t: "folder", id: "f" + Date.now(), name: "Folder", apps: [it.id] };
    patch({ pages }); setSel(null); toast("Folder created – tap it to add apps");
  };
  const addPage = () => { patch({ pages: [...s.pages, { widgets: [], items: [] }] }); rt.set({ page: s.pages.length }); };
  const delPage = (i: number) => { patch({ pages: s.pages.filter((_, k) => k !== i) }); };
  const removeWidget = (pi: number, k: string) => patch({ pages: s.pages.map((p, i) => (i === pi ? { ...p, widgets: p.widgets.filter((w) => w !== k) } : p)) });
  const addWidget = (k: string) => {
    const pg = s.pages[Math.min(page, s.pages.length - 1)]; const pi = Math.min(page, s.pages.length - 1);
    if (pg.widgets.includes(k)) return toast("Already on this page");
    const nw = [...pg.widgets, k]; const free = s.cols * (s.rows - widgetRows(nw));
    if (pg.items.length > free) return toast("Not enough space on this page – move apps first");
    patch({ pages: s.pages.map((p, i) => (i === pi ? { ...p, widgets: nw } : p)) }); toast("Widget added");
  };

  const openApp = (e: React.MouseEvent, id: string) => launchApp(id, relRect(e.currentTarget.querySelector("[data-ico]") ?? e.currentTarget));
  const gridCell = (it: Item, loc: Loc) => {
    const picked = sel && sel.where === loc.where && sel.idx === loc.idx;
    const label = it.t === "app" ? appById(it.id).name : it.name;
    return (
      <div key={(it.t === "app" ? it.id : it.id)} data-app={it.t === "app" ? it.id : undefined} data-folder={it.t === "folder" ? it.id : undefined}
        className={"relative flex flex-col items-center justify-start pt-1.5 " + (r.edit ? "a-wiggle" : "")} style={{ animationDelay: (loc.idx % 5) * -0.05 + "s" }}
        onClick={(e) => {
          if (lastMoved.current) return;
          if (r.edit) return tapItem(loc);
          if (it.t === "app") openApp(e, it.id); else setFolder({ id: it.id, rect: relRect(e.currentTarget.querySelector("[data-ico]")!) });
        }}>
        <div data-ico className={"transition-transform t-fast " + (picked ? "scale-110" : "active:scale-90")} style={picked ? { filter: "drop-shadow(0 0 0 var(--accent))", outline: "2px solid var(--accent)", outlineOffset: 4, borderRadius: 20 } : undefined}>
          {it.t === "app" ? <AppIcon id={it.id} /> : <FolderIcon apps={it.apps} size={s.iconSize} />}
        </div>
        {s.showLabels && <div className="mt-1.5 max-w-[78px] truncate text-center text-[11.5px] font-medium text-white" style={shadow}>{label}</div>}
        {it.t === "app" && isLockedApp(it.id) && <Lock size={10} className="absolute right-[14%] top-[6px] text-white drop-shadow" />}
        {r.edit && <button aria-label="Remove" className="absolute right-[12%] top-0 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white" onClick={(e) => { e.stopPropagation(); setSel(loc); setTimeout(() => removeSel2(loc), 0); }}><X size={12} /></button>}
      </div>
    );
  };
  const removeSel2 = (loc: Loc) => {
    const st = settings.get(); const it = loc.where === "dock" ? { t: "app", id: st.dock[loc.idx] } : st.pages[loc.where as number].items[loc.idx];
    if (!it) return;
    if (loc.where === "dock") patch({ dock: st.dock.filter((_, i) => i !== loc.idx) });
    else patch({ pages: st.pages.map((p, pi) => (pi === loc.where ? { ...p, items: p.items.filter((_, i) => i !== loc.idx) } : p)) });
    setSel(null);
  };

  const renderPage = (p: { widgets: string[]; items: Item[] }, pi: number) => {
    const full = p.widgets.filter((w) => w === "search" || w === "music"); const half = p.widgets.filter((w) => w !== "search" && w !== "music");
    const wrap = (k: string, h: number, key: string) => (
      <div key={key} data-widget className={"relative px-1.5 py-1 " + (r.edit ? "a-wiggle" : "")} style={{ height: h }}>
        <Widget kind={k} />
        {r.edit && <button aria-label="Remove widget" className="absolute right-0 top-0 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white" onClick={(e) => { e.stopPropagation(); removeWidget(pi, k); }}><X size={13} /></button>}
      </div>
    );
    const pairs: string[][] = []; for (let i = 0; i < half.length; i += 2) pairs.push(half.slice(i, i + 2));
    return (
      <div className="relative h-full w-full shrink-0 px-2" style={{ width: r.w }}>
        {full.filter((k) => k === "search").map((k) => <div key={k} className="px-1" style={{ height: cellH * 0.6, marginBottom: cellH * 0.4 }}>{wrap(k, cellH * 0.6, k)}</div>)}
        {pairs.map((pr, i) => <div key={i} className="grid grid-cols-2" style={{ height: cellH * 2 }}>{pr.map((k) => wrap(k, cellH * 2 - 8, k))}</div>)}
        {full.filter((k) => k === "music").map((k) => <div key={k} style={{ height: cellH * 2 }}>{wrap(k, cellH * 2 - 8, k)}</div>)}
        <div className="grid" style={{ gridTemplateColumns: `repeat(${s.cols}, 1fr)`, gridAutoRows: cellH }}>
          {p.items.map((it, i) => gridCell(it, { where: pi, idx: i }))}
        </div>
        {r.edit && s.pages.length > 1 && !p.items.length && !p.widgets.length && <button className="absolute left-1/2 top-1/3 -translate-x-1/2 rounded-full bg-white/90 px-4 py-2 text-[13px] text-black" onClick={() => delPage(pi)}>Remove empty page</button>}
      </div>
    );
  };

  const fo = folder ? s.pages.flatMap((p) => p.items).find((i) => i.t === "folder" && i.id === folder.id) : null;
  const widgetKindsOnPage = s.pages[Math.min(page, s.pages.length - 1)]?.widgets ?? [];

  return (
    <div className="absolute inset-0 z-10 transition-all t-med" style={{ opacity: hidden ? 0 : 1, transform: r.drawer ? "scale(.92)" : hidden ? "scale(.94)" : "none", pointerEvents: hidden ? "none" : "auto", filter: hidden ? "blur(6px)" : "none" }}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { g.current = null; setDrag(0); setDragging(false); }}
      onClickCapture={(e) => { if (lastMoved.current) { e.stopPropagation(); e.preventDefault(); lastMoved.current = false; } }}>
      {/* pager */}
      <div className="absolute inset-x-0 overflow-hidden" style={{ top: TOP, height: areaH }}>
        <div className={"flex h-full " + (dragging ? "" : "transition-transform t-med")} style={{ width: pagesN * r.w, transform: `translateX(${-page * r.w + drag}px)` }}>
          {s.pages.map((p, i) => <div key={i} className="h-full" style={{ width: r.w }}>{renderPage(p, i)}</div>)}
          {r.edit && <div className="flex h-full items-center justify-center" style={{ width: r.w }}><button onClick={addPage} className="flex h-24 w-24 items-center justify-center rounded-3xl border-2 border-dashed border-white/70 text-white"><Plus size={36} /></button></div>}
        </div>
      </div>
      {/* dots */}
      <div className="absolute inset-x-0 flex justify-center gap-1.5" style={{ bottom: 126 }}>
        {Array.from({ length: pagesN }).map((_, i) => <button key={i} aria-label={"Page " + (i + 1)} data-nodrag onClick={() => rt.set({ page: i })} className="h-1.5 rounded-full bg-white transition-all t-med" style={{ width: i === page ? 16 : 6, opacity: i === page ? 1 : 0.5 }} />)}
      </div>
      {/* dock */}
      <div className="glass2 absolute inset-x-3 flex items-center justify-around" style={{ bottom: 34, height: 84, borderRadius: 34 }}>
        {s.dock.map((id, i) => {
          const picked = sel && sel.where === "dock" && sel.idx === i;
          return <div key={id} data-app={id} className={"relative " + (r.edit ? "a-wiggle" : "")} onClick={(e) => { if (lastMoved.current) return; if (r.edit) tapItem({ where: "dock", idx: i }); else openApp(e, id); }}>
            <div data-ico className={"transition-transform t-fast " + (picked ? "scale-110" : "active:scale-90")} style={picked ? { outline: "2px solid var(--accent)", outlineOffset: 4, borderRadius: 20 } : undefined}><AppIcon id={id} /></div>
            {r.edit && <button aria-label="Remove from dock" className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white" onClick={(e) => { e.stopPropagation(); removeSel2({ where: "dock", idx: i }); }}><X size={12} /></button>}
          </div>;
        })}
        {r.edit && s.dock.length < 5 && <button aria-label="Add to dock" className="flex h-12 w-12 items-center justify-center rounded-full bg-white/30 text-white" onClick={() => { const free = APPS.find((a) => !placedIds(s).has(a.id) && !s.hidden.includes(a.id)); if (free) patch({ dock: [...s.dock, free.id] }); else toast("Every app is already on Home"); }}><Plus size={22} /></button>}
      </div>

      {/* edit toolbar */}
      {r.edit && (
        <div data-nodrag className="a-up glass absolute inset-x-3 z-20 rounded-[28px] p-3" style={{ bottom: 134 + 14 }}>
          {sel && sel.where !== "dock" || (sel && sel.where === "dock") ? (
            <div className="flex items-center justify-around text-[11px]">
              {sel.where !== "dock" && <ToolBtn icon={<ChevronLeft size={20} />} label="Page" onClick={() => moveSelPage(-1)} />}
              {sel.where !== "dock" && <ToolBtn icon={<ChevronRight size={20} />} label="Page" onClick={() => moveSelPage(1)} />}
              <ToolBtn icon={<FolderPlus size={20} />} label="Folder" onClick={makeFolder} />
              <ToolBtn icon={<Trash2 size={20} />} label="Remove" onClick={removeSel} />
              <ToolBtn icon={<X size={20} />} label="Deselect" onClick={() => setSel(null)} />
            </div>
          ) : (
            <div className="flex items-center justify-around text-[11px]">
              <ToolBtn icon={<Plus size={20} />} label="Widgets" onClick={() => setSheet("widgets")} />
              <ToolBtn icon={<ImgIcon size={20} />} label="Wallpaper" onClick={() => openSettings("wallpaper")} />
              <ToolBtn icon={<Cog size={20} />} label="Settings" onClick={() => openSettings("homescreen")} />
              <ToolBtn icon={<Check size={20} />} label="Done" onClick={() => rt.set({ edit: false })} />
            </div>
          )}
          <div className="mt-2 text-center text-[11px] sub">{sel ? "Tap another icon to swap places" : "Tap an icon to select it · tap × to remove"}</div>
        </div>
      )}
      {sheet === "widgets" && (
        <div data-nodrag className="absolute inset-0 z-30 flex items-end bg-black/40 a-fade" onClick={() => setSheet(null)}>
          <div className="a-up bg-app w-full rounded-t-[32px] p-5 pb-10" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 text-[20px] font-bold">Widgets</div>
            <div className="grid grid-cols-2 gap-2.5">
              {WIDGET_KINDS.map((w) => <button key={w.id} onClick={() => { addWidget(w.id); setSheet(null); }} disabled={widgetKindsOnPage.includes(w.id)} className="bg-card rcard px-4 py-4 text-left text-[15px] disabled:opacity-40"><div className="font-medium">{w.name}</div><div className="sub text-[12px]">{widgetKindsOnPage.includes(w.id) ? "On this page" : w.half ? "2×2" : w.id === "search" ? "4×1" : "4×2"}</div></button>)}
            </div>
          </div>
        </div>
      )}

      {/* app context menu */}
      {menu && <div data-nodrag className="absolute inset-0 z-40" onClick={() => setMenu(null)}>
        <div className="a-pop glass absolute w-52 overflow-hidden rounded-3xl py-1.5 text-[14px] shadow-2xl" style={{ left: Math.min(Math.max(8, menu.x - 90), r.w - 216), top: Math.min(menu.y + 20, r.h - 300) }} onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center gap-2 px-4 py-2 font-semibold"><AppIcon id={menu.id} size={24} />{appById(menu.id).name}</div>
          <MenuItem icon={<Pencil size={16} />} label="Edit Home screen" onClick={() => { rt.set({ edit: true }); setMenu(null); }} />
          <MenuItem icon={<Info size={16} />} label="App info" onClick={() => { openSettings("apps"); setMenu(null); }} />
          <MenuItem icon={<Lock size={16} />} label={isLockedApp(menu.id) ? "Remove from App Lock" : "Lock with App Lock"} onClick={() => { const a = settings.get().al; if (!a.pin && !a.pattern) { toast("Set up App Lock first"); openSettings("applock"); } else { patchAl({ locked: a.locked.includes(menu.id) ? a.locked.filter((x) => x !== menu.id) : [...a.locked, menu.id] }); } setMenu(null); }} />
          <MenuItem icon={<EyeOff size={16} />} label="Hide app" onClick={() => { toggleHidden(menu.id); toast("Hidden – manage in Settings › Home screen"); setMenu(null); }} />
          <MenuItem icon={<Trash2 size={16} />} label="Remove from Home" onClick={() => { removeFromHome(menu.id); setMenu(null); }} />
        </div>
      </div>}

      {/* folder */}
      {folder && fo && fo.t === "folder" && <FolderView folder={fo} rect={folder.rect} onClose={() => setFolder(null)} />}
    </div>
  );
}

function ToolBtn({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return <button onClick={onClick} className="flex w-16 flex-col items-center gap-1 rounded-2xl py-1.5 active:bg-black/10">{icon}<span>{label}</span></button>;
}
function MenuItem({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return <button onClick={onClick} className="flex w-full items-center gap-3 px-4 py-2.5 text-left active:bg-black/10">{icon}{label}</button>;
}

function FolderView({ folder, rect, onClose }: { folder: Extract<Item, { t: "folder" }>; rect: any; onClose: () => void }) {
  const s = settings.use(); const [adding, setAdding] = useState(false); const [name, setName] = useState(folder.name);
  const [ph, setPh] = useState(false); useEffect(() => { requestAnimationFrame(() => setPh(true)); }, []);
  const upd = (f: (it: Extract<Item, { t: "folder" }>) => Extract<Item, { t: "folder" }>) =>
    patch({ pages: s.pages.map((p) => ({ ...p, items: p.items.map((i) => (i.t === "folder" && i.id === folder.id ? f(i) : i)) })) });
  const free = APPS.filter((a) => !placedIds(s).has(a.id) && !s.hidden.includes(a.id));
  const ox = rect ? rect.x + rect.w / 2 : 195, oy = rect ? rect.y + rect.h / 2 : 400;
  const out = (id: string) => { upd((f) => ({ ...f, apps: f.apps.filter((a) => a !== id) })); setTimeout(() => addToHome(id), 0); };
  return (
    <div data-nodrag className="absolute inset-0 z-40 flex items-center justify-center bg-black/30 transition-opacity t-med" style={{ opacity: ph ? 1 : 0, backdropFilter: "blur(6px)" }} onClick={onClose}>
      <div className="glass w-[84%] p-5 transition-all t-med" style={{ borderRadius: 36, transformOrigin: `${ox}px ${oy}px`, transform: ph ? "scale(1)" : "scale(.3)", opacity: ph ? 1 : 0 }} onClick={(e) => e.stopPropagation()}>
        <input value={name} onChange={(e) => setName(e.target.value)} onBlur={() => upd((f) => ({ ...f, name: name.trim() || "Folder" }))} className="mb-4 w-full bg-transparent text-center text-[18px] font-semibold outline-none" aria-label="Folder name" />
        <div className="grid grid-cols-3 gap-y-4">
          {folder.apps.map((id) => <FolderApp key={id} id={id} onOpen={(e) => { launchApp(id, relRect(e.currentTarget.querySelector("[data-ico]")!)); onClose(); }} onOut={() => out(id)} />)}
          <button aria-label="Add apps" onClick={() => setAdding(!adding)} className="flex flex-col items-center gap-1.5"><div className="flex items-center justify-center rounded-full bg-black/10" style={{ width: s.iconSize, height: s.iconSize }}><Plus /></div><span className="text-[11px]">Add apps</span></button>
        </div>
        {adding && <div className="a-up mt-4 max-h-44 overflow-y-auto rounded-2xl bg-black/10 p-2 noscroll scroll-y">
          {free.length === 0 && <div className="p-3 text-center text-[13px] sub">All apps are already on your Home screen.</div>}
          {free.map((a) => <button key={a.id} onClick={() => upd((f) => ({ ...f, apps: [...f.apps, a.id] }))} className="flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left active:bg-black/10"><AppIcon id={a.id} size={32} /><span className="flex-1 text-[14px]">{a.name}</span><Plus size={16} /></button>)}
        </div>}
        <div className="mt-3 text-center text-[11px] sub">Long-press an app to move it out of the folder</div>
      </div>
    </div>
  );
}
function FolderApp({ id, onOpen, onOut }: { id: string; onOpen: (e: React.MouseEvent) => void; onOut: () => void }) {
  const [m, setM] = useState(false); const tm = useRef<number | undefined>(undefined); const fired = useRef(false);
  return (
    <div className="relative flex flex-col items-center gap-1.5" onPointerDown={() => { fired.current = false; tm.current = window.setTimeout(() => { fired.current = true; setM(true); }, 450); }} onPointerUp={() => clearTimeout(tm.current)} onPointerLeave={() => clearTimeout(tm.current)} onClick={(e) => { if (fired.current) return; onOpen(e); }}>
      <div data-ico className="active:scale-90 transition-transform t-fast"><AppIcon id={id} /></div>
      <span className="max-w-[70px] truncate text-[11.5px]">{appById(id).name}</span>
      {m && <button className="a-pop absolute -top-3 z-10 whitespace-nowrap rounded-full bg-black/80 px-3 py-1.5 text-[11px] text-white" onClick={(e) => { e.stopPropagation(); onOut(); setM(false); }}>Move out</button>}
    </div>
  );
}
