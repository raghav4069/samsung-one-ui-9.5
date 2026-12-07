import { useEffect, useRef, useState } from "react";
import { rt, settings, toast } from "./store";

/* ---------- secrets (salted SHA-256, falls back to a non-crypto hash on insecure contexts) ---------- */
export const randSalt = () => Array.from(crypto.getRandomValues(new Uint8Array(12))).map((b) => b.toString(16).padStart(2, "0")).join("");
export async function hashSecret(secret: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(salt + ":" + secret);
  if (crypto.subtle) {
    try {
      const d = await crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, "0")).join("");
    } catch { /* fall through */ }
  }
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (const c of data) { h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  return "x" + (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16);
}
export async function makeSecret(s: string) { const salt = randSalt(); return { salt, hash: await hashSecret(s, salt) }; }
export async function checkSecret(s: string, sec: { salt: string; hash: string } | null) { return !!sec && (await hashSecret(s, sec.salt)) === sec.hash; }

/* ---------- WebAuthn platform authenticator (real fingerprint/face prompt where the browser allows) ---------- */
const b64 = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b)));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export const bioSupported = () => !!(window.PublicKeyCredential && navigator.credentials && window.isSecureContext);
export async function bioRegister(): Promise<string> {
  const cred = (await navigator.credentials.create({
    publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      rp: { name: "One UI App Lock" },
      user: { id: crypto.getRandomValues(new Uint8Array(16)), name: "applock", displayName: "App Lock" },
      pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required" },
      timeout: 60000,
    },
  })) as PublicKeyCredential | null;
  if (!cred) throw new Error("Cancelled");
  return b64(cred.rawId);
}
export async function bioVerify(id: string): Promise<boolean> {
  const r = await navigator.credentials.get({
    publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      allowCredentials: [{ type: "public-key", id: unb64(id) }],
      userVerification: "required", timeout: 60000,
    },
  });
  return !!r;
}

/* ---------- misc helpers ---------- */
export function vibrate(ms = 12) { try { navigator.vibrate?.(ms); } catch { /* unsupported */ } }
export const fmtTime = (s: number) => {
  s = Math.max(0, Math.floor(s));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0");
};
export const fmtBytes = (b: number) => (b > 1e9 ? (b / 1e9).toFixed(1) + " GB" : b > 1e6 ? (b / 1e6).toFixed(1) + " MB" : (b / 1e3).toFixed(0) + " KB");

export function useTick(ms = 1000, active = true) {
  const [, set] = useState(0);
  useEffect(() => {
    if (!active) return;
    const i = setInterval(() => set((n) => n + 1), ms);
    return () => clearInterval(i);
  }, [ms, active]);
}

export function useBattery() {
  const [b, setB] = useState<{ level: number; charging: boolean; supported: boolean; chargingTime: number; dischargingTime: number }>({ level: -1, charging: false, supported: false, chargingTime: Infinity, dischargingTime: Infinity });
  useEffect(() => {
    let bat: any; let dead = false;
    const upd = () => bat && !dead && setB({ level: Math.round(bat.level * 100), charging: bat.charging, supported: true, chargingTime: bat.chargingTime, dischargingTime: bat.dischargingTime });
    (navigator as any).getBattery?.().then((x: any) => {
      bat = x; upd();
      ["levelchange", "chargingchange", "chargingtimechange", "dischargingtimechange"].forEach((e) => x.addEventListener(e, upd));
    }).catch(() => {});
    return () => { dead = true; };
  }, []);
  return b;
}

/* ---------- weather (Open-Meteo, location only after user consent) ---------- */
export interface Weather { temp: number; code: number; hi: number; lo: number; place: string; at: number }
export const WMO: Record<number, string> = { 0: "Clear", 1: "Mostly clear", 2: "Partly cloudy", 3: "Overcast", 45: "Fog", 48: "Fog", 51: "Drizzle", 53: "Drizzle", 55: "Drizzle", 61: "Rain", 63: "Rain", 65: "Heavy rain", 71: "Snow", 73: "Snow", 75: "Heavy snow", 80: "Showers", 81: "Showers", 82: "Heavy showers", 95: "Thunderstorm", 96: "Thunderstorm", 99: "Thunderstorm" };
const WKEY = "oneui95.weather";
let wcache: Weather | null = (() => { try { return JSON.parse(localStorage.getItem(WKEY) || "null"); } catch { return null; } })();
const wsubs = new Set<() => void>();
export async function refreshWeather(): Promise<void> {
  if (!navigator.geolocation) { toast("Location not supported"); return; }
  await new Promise<void>((res) => {
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const { latitude: la, longitude: lo } = pos.coords;
        const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`);
        const j = await r.json();
        wcache = { temp: Math.round(j.current.temperature_2m), code: j.current.weather_code, hi: Math.round(j.daily.temperature_2m_max[0]), lo: Math.round(j.daily.temperature_2m_min[0]), place: `${la.toFixed(1)}°, ${lo.toFixed(1)}°`, at: Date.now() };
        localStorage.setItem(WKEY, JSON.stringify(wcache));
        wsubs.forEach((f) => f());
      } catch { toast("Weather service unreachable"); }
      res();
    }, () => { toast("Location permission denied"); res(); }, { timeout: 10000, maximumAge: 600000 });
  });
}
export function useWeather() {
  const [, set] = useState(0);
  useEffect(() => { const f = () => set((n) => n + 1); wsubs.add(f); return () => { wsubs.delete(f); }; }, []);
  return wcache;
}

/* ---------- audio (volume test tones + synthesized demo music) ---------- */
let ctx: AudioContext | null = null;
const getCtx = () => (ctx ??= new (window.AudioContext || (window as any).webkitAudioContext)());
export function beep(volPct: number, f = 880) {
  try {
    const c = getCtx(); const o = c.createOscillator(); const g = c.createGain();
    o.frequency.value = f; g.gain.value = (volPct / 100) * 0.15; o.connect(g); g.connect(c.destination);
    o.start(); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.35); o.stop(c.currentTime + 0.36);
  } catch { /* no audio */ }
}
export const TRACKS = [
  { title: "Aurora Drift", artist: "Synth Demo", len: 184, notes: [261.6, 329.6, 392, 523.3] },
  { title: "Neon Commute", artist: "Synth Demo", len: 212, notes: [220, 277.2, 329.6, 440] },
  { title: "Quiet Orbit", artist: "Synth Demo", len: 156, notes: [196, 246.9, 293.7, 392] },
];
let synthTimer: number | undefined; let master: GainNode | null = null;
export function synthStart(idx: number) {
  synthStop();
  try {
    const c = getCtx(); c.resume?.();
    master = c.createGain(); master.gain.value = (settings.get().vol.media / 100) * 0.08; master.connect(c.destination);
    const notes = TRACKS[idx].notes; let i = 0;
    const play = () => {
      if (!master) return;
      const o = c.createOscillator(); const g = c.createGain();
      o.type = "sine"; o.frequency.value = notes[i++ % notes.length] * (i % 8 === 0 ? 2 : 1);
      g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.linearRampToValueAtTime(1, c.currentTime + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.9);
      o.connect(g); g.connect(master); o.start(); o.stop(c.currentTime + 1);
    };
    play(); synthTimer = window.setInterval(play, 480);
  } catch { /* ignore */ }
}
export function synthStop() { clearInterval(synthTimer); try { master?.disconnect(); } catch { /* */ } master = null; }
export function synthVol() { if (master) master.gain.value = (settings.get().vol.media / 100) * 0.08; }

/* ---------- flashlight / capture ---------- */
let torchTrack: MediaStreamTrack | null = null; let torchStream: MediaStream | null = null;
export async function setTorch(on: boolean): Promise<boolean> {
  try {
    if (!on) { torchStream?.getTracks().forEach((t) => t.stop()); torchStream = null; torchTrack = null; return true; }
    torchStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
    torchTrack = torchStream.getVideoTracks()[0];
    const caps: any = torchTrack.getCapabilities?.() ?? {};
    if (!caps.torch) { torchStream.getTracks().forEach((t) => t.stop()); torchStream = null; toast("This device/browser has no controllable torch"); return false; }
    await torchTrack.applyConstraints({ advanced: [{ torch: true } as any] });
    return true;
  } catch { toast("Flashlight blocked: camera permission or torch unavailable"); return false; }
}

export async function screenshot() {
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, preferCurrentTab: true } as any);
    const v = document.createElement("video"); v.srcObject = stream; await v.play();
    await new Promise((r) => setTimeout(r, 250));
    const c = document.createElement("canvas"); c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext("2d")!.drawImage(v, 0, 0); stream.getTracks().forEach((t) => t.stop());
    const a = document.createElement("a"); a.href = c.toDataURL("image/png"); a.download = `Screenshot_${Date.now()}.png`; a.click();
    toast("Screenshot saved to Downloads");
  } catch { toast("Screenshot cancelled or not supported by this browser"); }
}
let recorder: MediaRecorder | null = null;
export async function toggleRecording() {
  if (recorder && recorder.state !== "inactive") { recorder.stop(); return; }
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
    const chunks: Blob[] = []; recorder = new MediaRecorder(stream);
    recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(chunks, { type: "video/webm" }));
      a.download = `ScreenRecord_${Date.now()}.webm`; a.click(); rt.set({ recording: false }); toast("Recording saved to Downloads");
    };
    stream.getVideoTracks()[0].onended = () => recorder?.state !== "inactive" && recorder?.stop();
    recorder.start(); rt.set({ recording: true }); toast("Screen recording started");
  } catch { toast("Screen recording not allowed or not supported here"); }
}

export function downscale(file: File, max = 900): Promise<string> {
  return new Promise((res, rej) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = img.width * k; c.height = img.height * k;
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => rej(new Error("bad image")); img.src = url;
  });
}

export function useLongPress(cb: (e: React.PointerEvent) => void, ms = 480) {
  const t = useRef<number | undefined>(undefined); const start = useRef<{ x: number; y: number } | null>(null); const fired = useRef(false);
  return {
    onPointerDown: (e: React.PointerEvent) => { fired.current = false; start.current = { x: e.clientX, y: e.clientY }; const ev = e; t.current = window.setTimeout(() => { fired.current = true; cb(ev); }, ms); },
    onPointerMove: (e: React.PointerEvent) => { if (start.current && Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 8) clearTimeout(t.current); },
    onPointerUp: () => clearTimeout(t.current),
    onPointerCancel: () => clearTimeout(t.current),
    onClickCapture: (e: React.MouseEvent) => { if (fired.current) { e.stopPropagation(); e.preventDefault(); fired.current = false; } },
  };
}

/* ---------- music actions & geometry ---------- */
import { rt as _rt } from "./store";
export function musicToggle() {
  const m = _rt.get().music; const pos = m.base + (m.playing ? (Date.now() - m.since) / 1000 : 0);
  _rt.set({ music: { ...m, playing: !m.playing, base: pos, since: Date.now() } });
}
export function musicSkip(dir: 1 | -1) {
  const idx = (_rt.get().music.idx + dir + TRACKS.length) % TRACKS.length;
  _rt.set({ music: { playing: true, idx, base: 0, since: Date.now() } });
}
export function musicSeek(sec: number) { const m = _rt.get().music; _rt.set({ music: { ...m, base: sec, since: Date.now() } }); }
export function relRect(el: Element) {
  const ph = document.querySelector(".phone")!.getBoundingClientRect(); const r = el.getBoundingClientRect();
  const sc = _rt.get().scale || 1;
  return { x: (r.left - ph.left) / sc, y: (r.top - ph.top) / sc, w: r.width / sc, h: r.height / sc };
}
export const dateStr = (d = new Date()) => d.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
