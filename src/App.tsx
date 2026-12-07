import { useEffect, useState } from "react";
import { Phone } from "./Phone";

const FEATURES = [
  ["Swipe up / down on Home", "Apps drawer · Quick Panel"],
  ["Long-press Home or an icon", "Edit mode · app menu"],
  ["Bottom bar", "Swipe up = Home · up & hold = Recents · tap = Back"],
  ["Edge handle (right)", "Edge panel with tools & clipboard"],
  ["Side buttons", "Volume panel · power → Always On Display"],
  ["Esc key", "Back"],
];

export default function App() {
  const [wide, setWide] = useState(window.innerWidth >= 1100);
  useEffect(() => { const f = () => setWide(window.innerWidth >= 1100); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  return (
    <div className="flex h-full w-full items-center justify-center gap-16 overflow-hidden" style={{ background: "radial-gradient(900px 600px at 20% 10%, #1b2036 0%, transparent 60%), radial-gradient(800px 600px at 90% 90%, #20142e 0%, transparent 60%), #0a0b0f", fontFamily: '"Inter","Segoe UI",system-ui,sans-serif' }}>
      {wide && (
        <aside className="w-[360px] text-white">
          <div className="mb-2 text-[12px] font-semibold uppercase tracking-[.2em] text-sky-300">Concept build 1.0</div>
          <h1 className="text-[40px] font-bold leading-[1.05]">One UI 9.5<br />Galaxy S26 Ultra</h1>
          <p className="mt-4 text-[14px] leading-relaxed text-white/70">A One UI-inspired launcher interface with a native Android app drawer. On an installed Android build, the drawer can list and launch apps installed on your phone.</p>
          <div className="mt-5 rounded-2xl bg-amber-400/10 p-4 text-[12.5px] leading-relaxed text-amber-200">
            <b>Android note:</b> installed apps are opened by Android. Some visual system features remain simulations and cannot replace Samsung firmware.
          </div>
          <ul className="mt-5 space-y-2.5">
            {FEATURES.map(([a, b]) => <li key={a} className="flex flex-col rounded-xl bg-white/5 px-4 py-2.5"><span className="text-[13px] font-medium">{a}</span><span className="text-[12px] text-white/55">{b}</span></li>)}
          </ul>
          <p className="mt-5 text-[12px] text-white/45">Try: Settings › App Lock → set a PIN → lock Gallery → open it. Then start a timer in Clock and watch the Now Bar.</p>
        </aside>
      )}
      <Phone />
    </div>
  );
}
