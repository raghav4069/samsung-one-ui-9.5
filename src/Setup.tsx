import { useState } from "react";
import { Bell, Camera, ChevronRight, MapPin, ShieldCheck, Sparkles, Check } from "lucide-react";
import { ACCENTS } from "./data";
import { patch, rt, settings, toast } from "./store";

export function Setup() {
  const s = settings.use(); const [step, setStep] = useState(0); const [granted, setGranted] = useState<Record<string, string>>({});
  const ask = async (k: string) => {
    try {
      let res = "unsupported";
      if (k === "notif" && typeof Notification !== "undefined") res = await Notification.requestPermission();
      else if (k === "loc" && navigator.geolocation) res = await new Promise((r) => navigator.geolocation.getCurrentPosition(() => r("granted"), () => r("denied"), { timeout: 8000 }));
      else if (k === "cam" && navigator.mediaDevices) { const st = await navigator.mediaDevices.getUserMedia({ video: true }); st.getTracks().forEach((t) => t.stop()); res = "granted"; }
      setGranted((g) => ({ ...g, [k]: res })); patch({ consents: { ...s.consents, [k]: res === "granted" } });
    } catch { setGranted((g) => ({ ...g, [k]: "denied" })); }
  };
  const perms = [
    { k: "notif", icon: <Bell size={20} />, c: "#f59e0b", t: "Notifications", d: "Lets the launcher show alerts and Now Bar updates." },
    { k: "loc", icon: <MapPin size={20} />, c: "#22b45a", t: "Location", d: "Used once for the weather widget. Never stored on a server." },
    { k: "cam", icon: <Camera size={20} />, c: "#ef4444", t: "Camera", d: "Needed by the Camera app and the flashlight tile." },
  ];
  const steps = [
    <div key="0" className="a-up flex h-full flex-col items-center justify-center px-8 text-center text-white">
      <div className="flex h-24 w-24 items-center justify-center rounded-[32px] acc-bg"><Sparkles size={44} /></div>
      <div className="mt-8 text-[34px] font-bold leading-tight">Welcome to One UI 9.5</div>
      <div className="mt-3 text-[15px] opacity-80">A Galaxy S26-inspired home screen, Quick Panel, Settings, App Lock and Now Bar – set up in a minute.</div>
      <div className="mt-6 rounded-2xl bg-white/12 px-4 py-3 text-[12px] leading-relaxed backdrop-blur">Running as a web simulation of the experience. Settings that Android blocks for third-party apps are labelled honestly – nothing pretends to change.</div>
    </div>,
    <div key="1" className="a-in flex h-full flex-col px-6 pt-24 text-white">
      <div className="mb-1 text-[28px] font-bold">Permissions</div><div className="mb-5 text-[14px] opacity-80">Optional. Grant only what you want – each is explained and can be changed later.</div>
      {perms.map((p) => (
        <div key={p.k} className="mb-3 flex items-center gap-3 rounded-3xl bg-white/12 p-4 backdrop-blur">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full" style={{ background: p.c }}>{p.icon}</div>
          <div className="min-w-0 flex-1"><div className="text-[15px] font-semibold">{p.t}</div><div className="text-[12px] opacity-75">{p.d}</div></div>
          <button disabled={granted[p.k] === "granted"} onClick={() => ask(p.k)} className="rounded-full bg-white px-4 py-1.5 text-[13px] font-semibold text-black disabled:bg-white/30 disabled:text-white">{granted[p.k] === "granted" ? <Check size={14} /> : granted[p.k] ? "Retry" : "Allow"}</button>
        </div>))}
      <div className="mt-2 flex items-start gap-2 text-[12px] opacity-75"><ShieldCheck size={16} className="mt-0.5 shrink-0" />No data leaves your device. App Lock’s own permissions are explained when you enable it.</div>
    </div>,
    <div key="2" className="a-in flex h-full flex-col px-6 pt-24 text-white">
      <div className="mb-5 text-[28px] font-bold">Choose your look</div>
      <div className="mb-4 grid grid-cols-2 gap-3">
        {([[false, "Light", "#f2f3f7", "#111"], [true, "Dark", "#0b0b0e", "#fff"]] as const).map(([d, n, bg, fg]) => <button key={n} onClick={() => patch({ dark: d, qs: { ...s.qs, dark: d } })} className="rounded-3xl p-4 text-left" style={{ background: bg, color: fg, outline: s.dark === d ? "3px solid var(--accent)" : "none", outlineOffset: 2 }}><div className="mb-6 h-2 w-12 rounded-full acc-bg" /><div className="text-[15px] font-semibold">{n}</div></button>)}
      </div>
      <div className="mb-2 text-[13px] opacity-80">Accent colour</div>
      <div className="mb-4 flex flex-wrap gap-3">{ACCENTS.map((c) => <button key={c} aria-label={c} onClick={() => patch({ accent: c })} className="h-10 w-10 rounded-full" style={{ background: c, outline: s.accent === c ? "3px solid #fff" : "none", outlineOffset: 2 }} />)}</div>
      <div className="mb-2 text-[13px] opacity-80">Theme</div>
      <div className="flex gap-2">{([["oneui", "One UI 9.5"], ["s26", "Galaxy S26"]] as const).map(([id, n]) => <button key={id} onClick={() => patch(id === "oneui" ? { theme: id, cardRadius: 24, iconPack: "oneui", iconShape: "squircle" } : { theme: id, cardRadius: 32, iconPack: "mono", iconShape: "round" })} className="rounded-full px-5 py-2.5 text-[14px]" style={{ background: s.theme === id ? "var(--accent)" : "rgba(255,255,255,.15)" }}>{n}</button>)}</div>
    </div>,
  ];
  return (
    <div className="absolute inset-0 z-[150]" style={{ background: "rgba(5,7,12,.62)", backdropFilter: "blur(30px)" }}>
      {steps[step]}
      <div className="absolute inset-x-6 bottom-12 flex items-center justify-between text-white">
        <div className="flex gap-1.5">{steps.map((_, i) => <div key={i} className="h-1.5 rounded-full bg-white transition-all t-med" style={{ width: i === step ? 22 : 6, opacity: i === step ? 1 : 0.4 }} />)}</div>
        <div className="flex items-center gap-4">
          {step === 1 && <button onClick={() => setStep(2)} className="text-[14px] opacity-80">Skip</button>}
          <button onClick={() => { if (step < 2) setStep(step + 1); else { patch({ setupDone: true }); rt.set({ locked: false }); toast("All set – long-press the Home screen to customise"); } }} className="acc-bg flex items-center gap-1 rounded-full px-6 py-3 text-[15px] font-semibold">{step === 2 ? "Get started" : "Next"}<ChevronRight size={16} /></button>
        </div>
      </div>
    </div>
  );
}
