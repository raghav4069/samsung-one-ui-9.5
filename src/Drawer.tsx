import { useEffect, useMemo, useRef, useState } from "react";
import { Search, Settings as Cog, Globe, EyeOff, Lock, Plus, Info, ChevronRight } from "lucide-react";
import { APPS, SETTINGS_INDEX, appById } from "./data";
import { rt, settings, launchApp, openSettings, toggleHidden, addToHome, isLockedApp, patchAl, toast } from "./store";
import { AppIcon } from "./ui";
import { relRect, useLongPress } from "./lib";
import { getInstalledApps, isNativeAndroid, type InstalledApp } from "./nativeApps";

function DrawerApp({ id, list, onMenu }: { id: string; list: boolean; onMenu: (id: string, x: number, y: number) => void }) {
  const lp = useLongPress((e) => { const pr = document.querySelector(".phone")!.getBoundingClientRect(); const sc = rt.get().scale; onMenu(id, (e.clientX - pr.left) / sc, (e.clientY - pr.top) / sc); });
  const a = appById(id);
  return (
    <div {...lp} role="button" onClick={(e) => launchApp(id, relRect(e.currentTarget.querySelector("[data-ico]")!))}
      className={list ? "flex items-center gap-4 rounded-2xl px-3 py-2 active:bg-white/10" : "relative flex flex-col items-center gap-1.5 py-2 active:scale-95 transition-transform t-fast"}>
      <div data-ico><AppIcon id={id} size={list ? 44 : undefined} /></div>
      <span className={list ? "text-[16px] font-medium text-white" : "max-w-[78px] truncate text-center text-[11.5px] font-medium text-white"}>{a.name}</span>
      {isLockedApp(id) && <Lock size={10} className="absolute right-[18%] top-2 text-white" />}
    </div>
  );
}

export function Drawer() {
  const s = settings.use(); const r = rt.use(); const [q, setQ] = useState(""); const inp = useRef<HTMLInputElement>(null);
  const [nativeApps, setNativeApps] = useState<InstalledApp[]>([]);
  useEffect(() => { let alive = true; getInstalledApps().then((items) => { if (alive) setNativeApps(items); }); return () => { alive = false; }; }, []);
  const [menu, setMenu] = useState<{ id: string; x: number; y: number } | null>(null);
  const st = useRef<number | null>(null);
  useEffect(() => { if (!r.drawer) { setQ(""); setMenu(null); } }, [r.drawer]);
  useEffect(() => { const f = () => inp.current?.focus(); window.addEventListener("oneui:search", f); return () => window.removeEventListener("oneui:search", f); }, []);

  const apps = useMemo(() => {
    const known = APPS.map((a) => ({ id: a.id, name: a.name }));
    const native = nativeApps.map((a) => ({ id: "pkg:" + a.packageName, name: a.name }));
    // On Android show only packages that PackageManager confirms are launchable.
    // In the browser preview, retain the sample app list.
    const all = (isNativeAndroid() ? native : known).filter((a) => !s.hidden.includes(a.id));
    return s.drawerSort === "alpha" ? [...all].sort((a, b) => a.name.localeCompare(b.name)) : all;
  }, [s.hidden, s.drawerSort, nativeApps]);
  const ql = q.trim().toLowerCase();
  const appRes = ql ? apps.filter((a) => a.name.toLowerCase().includes(ql)) : apps;
  const setRes = ql ? SETTINGS_INDEX.filter((x) => (x.title + " " + x.keywords).toLowerCase().includes(ql)).slice(0, 5) : [];
  const list = s.drawerStyle === "list";

  return (
    <div className="absolute inset-0 z-20 transition-all t-med" style={{ transform: r.drawer ? "none" : "translateY(100%)", opacity: r.drawer ? 1 : 0, pointerEvents: r.drawer ? "auto" : "none", background: "rgba(10,12,18,.55)", backdropFilter: "blur(" + s.blurAmt + "px) saturate(1.3)" }}>
      <div className="flex h-full flex-col pt-[44px]">
        <div data-handle className="flex shrink-0 flex-col items-center px-4" style={{ touchAction: "none" }}
          onPointerDown={(e) => { st.current = e.clientY; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }}
          onPointerUp={(e) => { if (st.current !== null && e.clientY - st.current > 50) rt.set({ drawer: false }); st.current = null; }}>
          <div className="mb-3 mt-1 h-1 w-10 rounded-full bg-white/50" />
          <div className="flex w-full items-center gap-2 rounded-full bg-white/15 px-4 py-2.5 text-white">
            <Search size={18} className="opacity-80" />
            <input ref={inp} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search apps and settings" className="w-full bg-transparent text-[15px] outline-none placeholder:text-white/60" aria-label="Search" />
            {q && <button onClick={() => setQ("")} className="text-[12px] opacity-80">Clear</button>}
          </div>
        </div>
        <div className="scroll-y noscroll flex-1 px-3 pb-24 pt-3">
          {setRes.length > 0 && <div className="mb-3 overflow-hidden rounded-3xl bg-white/12">
            <div className="px-4 pt-3 text-[12px] font-medium text-white/70">Settings</div>
            {setRes.map((x) => <button key={x.route} onClick={() => openSettings(x.route)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-white active:bg-white/10"><Cog size={18} className="opacity-80" /><span className="flex-1 text-[15px]">{x.title}</span><ChevronRight size={16} className="opacity-60" /></button>)}
          </div>}
          {ql && appRes.length === 0 && setRes.length === 0 && <div className="py-10 text-center text-[14px] text-white/70">No apps or settings match “{q}”</div>}
          <div className={list ? "flex flex-col" : "grid"} style={list ? undefined : { gridTemplateColumns: `repeat(${s.drawerCols}, 1fr)` }}>
            {appRes.map((a) => <DrawerApp key={a.id} id={a.id} list={list} onMenu={(id, x, y) => setMenu({ id, x, y })} />)}
          </div>
          {ql && <button onClick={() => window.open("https://www.google.com/search?q=" + encodeURIComponent(q), "_blank", "noopener")} className="mt-3 flex w-full items-center gap-3 rounded-3xl bg-white/12 px-4 py-3 text-left text-white"><Globe size={18} /><span className="flex-1 text-[15px]">Search the web for “{q}”</span></button>}
        </div>
      </div>
      {menu && <div className="absolute inset-0 z-30" onClick={() => setMenu(null)}>
        <div className="a-pop glass absolute w-52 overflow-hidden rounded-3xl py-1.5 text-[14px] shadow-2xl" style={{ left: Math.min(Math.max(8, menu.x - 90), r.w - 216), top: Math.min(menu.y, r.h - 270) }} onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center gap-2 px-4 py-2 font-semibold"><AppIcon id={menu.id} size={24} />{appById(menu.id).name}</div>
          <button className="flex w-full items-center gap-3 px-4 py-2.5 active:bg-black/10" onClick={() => { addToHome(menu.id); setMenu(null); }}><Plus size={16} />Add to Home</button>
          <button className="flex w-full items-center gap-3 px-4 py-2.5 active:bg-black/10" onClick={() => { openSettings("apps"); setMenu(null); }}><Info size={16} />App info</button>
          <button className="flex w-full items-center gap-3 px-4 py-2.5 active:bg-black/10" onClick={() => { const a = settings.get().al; if (!a.pin && !a.pattern) { toast("Set up App Lock first"); openSettings("applock"); } else patchAl({ locked: a.locked.includes(menu.id) ? a.locked.filter((x) => x !== menu.id) : [...a.locked, menu.id] }); setMenu(null); }}><Lock size={16} />{isLockedApp(menu.id) ? "Unlock app" : "Lock app"}</button>
          <button className="flex w-full items-center gap-3 px-4 py-2.5 active:bg-black/10" onClick={() => { toggleHidden(menu.id); setMenu(null); toast("App hidden from drawer"); }}><EyeOff size={16} />Hide app</button>
        </div>
      </div>}
    </div>
  );
}
