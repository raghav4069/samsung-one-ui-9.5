import { useEffect, useState } from "react";
import { Battery, BatteryCharging, Cpu, HardDrive, Smartphone, Thermometer, AppWindow } from "lucide-react";
import { APPS } from "./data";
import { settings, setQs, toast } from "./store";
import { Group, Note, Page, Row, Switch } from "./ui";
import { fmtBytes, useBattery } from "./lib";

export function useStorage() {
  const [e, setE] = useState<{ usage: number; quota: number } | null>(null);
  useEffect(() => { navigator.storage?.estimate?.().then((x) => setE({ usage: x.usage ?? 0, quota: x.quota ?? 0 })).catch(() => {}); }, []);
  return e;
}
const parseAndroid = () => { const m = navigator.userAgent.match(/Android\s([\d.]+)/); return m ? m[1] : null; };

function Ring({ pct, label, sub, color }: { pct: number; label: string; sub: string; color: string }) {
  const C = 2 * Math.PI * 38;
  return (
    <div className="flex flex-col items-center">
      <svg width="96" height="96" viewBox="0 0 96 96"><circle cx="48" cy="48" r="38" stroke="rgba(120,120,128,.25)" strokeWidth="9" fill="none" />
        <circle cx="48" cy="48" r="38" stroke={color} strokeWidth="9" fill="none" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - Math.max(0, Math.min(1, pct)))} transform="rotate(-90 48 48)" style={{ transition: "stroke-dashoffset .8s" }} />
        <text x="48" y="54" textAnchor="middle" fontSize="19" fontWeight="600" fill="currentColor">{label}</text></svg>
      <div className="sub mt-1 text-[12px]">{sub}</div>
    </div>
  );
}

export function DeviceCare({ back }: { back?: () => void }) {
  const s = settings.use(); const b = useBattery(); const st = useStorage();
  const mem = (navigator as any).deviceMemory as number | undefined; const heap = (performance as any).memory;
  const ver = parseAndroid();
  return (
    <Page title="Device care" onBack={back}>
      <div className="bg-card rcard mx-4 mb-3 flex justify-around px-2 py-5">
        <Ring pct={b.supported ? b.level / 100 : 0} label={b.supported ? b.level + "%" : "N/A"} sub={b.supported ? (b.charging ? "Charging" : "Battery") : "Battery API missing"} color="#22c55e" />
        <Ring pct={st && st.quota ? st.usage / st.quota : 0} label={st ? Math.max(1, Math.round((st.usage / st.quota) * 100)) + "%" : "N/A"} sub="Browser storage" color="#3e91ff" />
        <Ring pct={heap ? heap.usedJSHeapSize / heap.jsHeapSizeLimit : mem ? 0.5 : 0} label={mem ? "≈" + mem + "G" : heap ? Math.round(heap.usedJSHeapSize / 1e6) + "M" : "N/A"} sub="Memory" color="#f59e0b" />
      </div>
      <Group title="Battery">
        <Row icon={b.charging ? <BatteryCharging size={18} /> : <Battery size={18} />} color="#22c55e" title="Level & status" sub={b.supported ? `${b.level}% · ${b.charging ? "Charging" : "Not charging"}` : "Battery Status API isn't available in this browser"} />
        {b.supported && <Row title={b.charging ? "Time until full" : "Time remaining"} sub={(() => { const t = b.charging ? b.chargingTime : b.dischargingTime; return isFinite(t) && t > 0 ? `About ${Math.floor(t / 3600)} h ${Math.round((t % 3600) / 60)} min` : "Not reported"; })()} />}
        <Row icon={<Thermometer size={18} />} color="#ef4444" title="Temperature" sub="Not exposed to web apps. A native app reads it from ACTION_BATTERY_CHANGED (EXTRA_TEMPERATURE)." />
        <Row title="Battery saver" sub="Reduces animations, blur and colour – real effect inside this phone" right={<Switch on={s.qs.saver} onChange={(v) => setQs("saver", v)} />} />
      </Group>
      <Group title="Memory & storage">
        <Row icon={<Cpu size={18} />} color="#f59e0b" title="RAM" sub={mem ? `≈ ${mem} GB device memory (browser rounds this value)` : "Not reported by this browser"} />
        {heap && <Row title="JS heap in use" sub={`${fmtBytes(heap.usedJSHeapSize)} of ${fmtBytes(heap.jsHeapSizeLimit)}`} />}
        <Row icon={<HardDrive size={18} />} color="#3e91ff" title="Storage used by this app" sub={st ? `${fmtBytes(st.usage)} of ${fmtBytes(st.quota)} quota` : "Not available"} />
        <Row icon={<AppWindow size={18} />} color="#8b5cf6" title="Installed apps" sub={`${APPS.length} apps in this phone`} />
      </Group>
      <Group title="Device">
        <Row icon={<Smartphone size={18} />} color="#64748b" title="Android version" sub={ver ? `Android ${ver}` : "Host is not Android (" + (navigator.platform || "unknown") + ")"} />
        <Row title="Security patch level" sub="Not accessible from a browser (Build.VERSION.SECURITY_PATCH on a native build)" />
        <Row title="CPU cores" sub={String(navigator.hardwareConcurrency ?? "Unknown")} />
        <Row title="Screen" sub={`${screen.width}×${screen.height} @ ${window.devicePixelRatio}x`} />
      </Group>
      <Note>Device care here only reports what the platform exposes. It does not “clean RAM”, “repair” the battery or boost performance – Android doesn't allow apps to do that and such claims would be fake.</Note>
      <div className="mx-4"><button className="bg-card w-full rounded-full py-3 text-[15px] acc-txt" onClick={() => toast("Refreshed")}>Refresh</button></div>
    </Page>
  );
}

export function StoragePage({ back }: { back?: () => void }) {
  const st = useStorage(); const ls = (() => { let n = 0; for (const k of Object.keys(localStorage)) n += (localStorage.getItem(k) || "").length * 2; return n; })();
  return (
    <Page title="Storage" onBack={back}>
      <div className="bg-card rcard mx-4 mb-3 p-5">
        <div className="text-[28px] font-semibold">{st ? fmtBytes(st.usage) : "—"}</div>
        <div className="sub text-[13px]">used of {st ? fmtBytes(st.quota) : "—"} available to this web app</div>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-black/10"><div className="acc-bg h-full rounded-full" style={{ width: st && st.quota ? Math.max(1, (st.usage / st.quota) * 100) + "%" : "0%" }} /></div>
      </div>
      <Group><Row title="Settings & layout data" sub={fmtBytes(ls)} /><Row title="Device storage (total)" sub="Not exposed to browsers – a native app uses StatFs / StorageStatsManager" /></Group>
    </Page>
  );
}
