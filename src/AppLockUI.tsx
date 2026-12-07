import { useEffect, useState, type ReactNode } from "react";
import { Fingerprint, KeyRound, Lock, ShieldCheck, Grid3x3, HelpCircle, Palette, Search } from "lucide-react";
import { APPS, ACCENTS, appById } from "./data";
import { rt, settings, patchAl, authDone, toast, isLockedApp } from "./store";
import { AppIcon, Group, Note, Page, PatternPad, PinPad, Row, Switch, wpStyle } from "./ui";
import { bioRegister, bioSupported, bioVerify, checkSecret, hashSecret, makeSecret, randSalt, useTick } from "./lib";

/* ================= Authentication overlay ================= */
function AuthLook({ appId, children, dim = true }: { appId: string; children: ReactNode; dim?: boolean }) {
  const s = settings.get(); const al = s.al;
  const bg: React.CSSProperties = al.bg === "solid" ? { background: "#0d0f14" } : al.bg === "wallpaper" ? wpStyle(s.wallpaper, s.customWallpaper) : { background: "rgba(8,10,16,.6)", backdropFilter: "blur(28px) saturate(1.2)" };
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center text-white" style={bg}>
      {al.bg === "wallpaper" && dim && <div className="absolute inset-0 bg-black/50" />}
      <div className="relative flex flex-col items-center">
        {al.showIcon && <div className="a-pop mb-3"><AppIcon id={appId} size={64} /></div>}
        <div className="mb-5 text-[13px] opacity-70">{appById(appId).name} is protected</div>
        {children}
      </div>
    </div>
  );
}

export function AppLockOverlay() {
  const r = rt.use(); const s = settings.use(); const lf = r.lockFor;
  const [view, setView] = useState<"main" | "recover" | "reset">("main");
  const [fails, setFails] = useState(0); const [until, setUntil] = useState(0); const [ans, setAns] = useState(""); const [newPin, setNewPin] = useState<string | null>(null);
  useTick(1000, until > Date.now());
  useEffect(() => { if (lf) { setView("main"); setNewPin(null); setAns(""); } }, [lf?.id]);
  const al = s.al;
  const bioTry = async (id: string) => { if (!al.bio) return; try { if (await bioVerify(al.bio)) authDone(id); } catch { toast("Biometric prompt cancelled or unavailable – use your PIN"); } };
  useEffect(() => { if (lf && al.bio && view === "main") { const t = setTimeout(() => bioTry(lf.id), 350); return () => clearTimeout(t); } }, [lf?.id]); // eslint-disable-line
  if (!lf) return null;
  const locked = until > Date.now();
  const fail = () => { const n = fails + 1; setFails(n); if (n >= 5) { setUntil(Date.now() + 30000); setFails(0); } return false; };
  const mode = al.mode === "pattern" && al.pattern ? "pattern" : "pin";

  return (
    <div className="a-fade absolute inset-0 z-[100]" onPointerDown={(e) => e.stopPropagation()}>
      <button aria-label="Cancel" className="absolute left-4 top-12 z-10 rounded-full bg-white/15 px-4 py-1.5 text-[13px] text-white" onClick={() => rt.set({ lockFor: null })}>Cancel</button>
      <AuthLook appId={lf.id}>
        {locked ? (
          <div className="text-center"><Lock className="mx-auto mb-2" /><div className="text-[17px] font-semibold">Too many attempts</div><div className="mt-1 text-[13px] opacity-70">Try again in {Math.ceil((until - Date.now()) / 1000)} s</div></div>
        ) : view === "recover" ? (
          <div className="w-72 text-center">
            <div className="mb-1 text-[17px] font-semibold">Recovery question</div>
            <div className="mb-4 text-[13px] opacity-80">{al.recovery?.q}</div>
            <input autoFocus value={ans} onChange={(e) => setAns(e.target.value)} placeholder="Your answer" className="mb-3 w-full rounded-2xl bg-white/15 px-4 py-3 text-[15px] outline-none placeholder:text-white/50" />
            <button className="w-full rounded-full py-3 text-[15px] font-semibold text-white" style={{ background: al.color }} onClick={async () => { if (al.recovery && (await checkSecret(ans.trim().toLowerCase(), al.recovery.a))) { setView("reset"); setAns(""); } else { toast("Incorrect answer"); fail(); } }}>Verify</button>
            <button className="mt-3 text-[13px] opacity-70" onClick={() => setView("main")}>Back</button>
          </div>
        ) : view === "reset" ? (
          <PinPad len={al.pinLen} color={al.color} title={newPin ? "Confirm new PIN" : "Choose a new PIN"} onSubmit={async (p) => {
            if (!newPin) { setNewPin(p); return true; }
            if (p !== newPin) { setNewPin(null); toast("PINs didn't match"); return false; }
            patchAl({ pin: await makeSecret(p), mode: "pin" }); toast("PIN reset"); authDone(lf.id); return true;
          }} />
        ) : mode === "pattern" ? (
          <PatternPad title="Draw your pattern" color={al.color} onDone={async (p) => (await checkSecret(p, al.pattern)) ? (authDone(lf.id), true) : fail()}
          />
        ) : (
          <PinPad len={al.pinLen} title="Enter PIN" color={al.color} shuffle={al.shuffle} haptics={al.haptics} bio={!!al.bio} onBio={() => bioTry(lf.id)}
            onSubmit={async (p) => (await checkSecret(p, al.pin)) ? (authDone(lf.id), true) : fail()} />
        )}
        {view === "main" && !locked && al.recovery && <button className="mt-5 text-[13px] opacity-70" onClick={() => setView("recover")}>Forgot {mode === "pattern" ? "pattern" : "PIN"}?</button>}
        {view === "main" && mode === "pattern" && !locked && al.bio && <button className="mt-3 flex items-center gap-1.5 text-[13px] opacity-80" onClick={() => bioTry(lf.id)}><Fingerprint size={16} />Use biometrics</button>}
      </AuthLook>
    </div>
  );
}

/* ================= Settings pages ================= */
interface Nav { go: (r: string) => void; back: () => void }

export function AppLockMain({ go, back }: Nav) {
  const s = settings.use(); const al = s.al;
  const hasSecret = !!(al.pin || al.pattern);
  const enable = (v: boolean) => {
    if (v && !al.consent) return toast("Please read and accept the permission notice first");
    if (v && !hasSecret) { toast("Create a PIN or pattern first"); return go("applock/pin"); }
    patchAl({ enabled: v });
  };
  const toggleBio = async (v: boolean) => {
    if (!v) return patchAl({ bio: null });
    if (!hasSecret) return toast("Create a PIN first – biometrics are only a shortcut");
    if (!bioSupported()) return toast("Biometrics need a secure (HTTPS) page and a platform authenticator");
    try { patchAl({ bio: await bioRegister() }); toast("Biometric unlock enabled"); } catch { toast("Biometric enrolment cancelled or unavailable"); }
  };
  return (
    <Page title="App Lock" onBack={back}>
      <div className="mx-4 mb-3 flex items-center gap-4 bg-card rcard p-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl text-white acc-bg"><ShieldCheck size={28} /></div>
        <div className="flex-1"><div className="text-[17px] font-semibold">App Lock</div><div className="sub text-[12.5px]">{al.enabled ? `Protecting ${al.locked.length} app${al.locked.length === 1 ? "" : "s"}` : "Off"}</div></div>
        <Switch on={al.enabled} onChange={enable} />
      </div>
      <Group title="Permission notice">
        <div className="px-4 py-3 text-[12.5px] leading-relaxed sub">
          On a real Android 10 phone, App Lock needs two permissions you grant yourself: an <b className="txt">Accessibility service</b> that only receives “window changed” events to learn which app came to the foreground (it never reads text, passwords or screen content), and <b className="txt">Display over other apps</b> to show the lock screen on top. Nothing is uploaded; PINs and patterns are stored only as salted SHA-256 hashes on this device.
        </div>
        <Row title="I understand and consent" right={<Switch on={al.consent} onChange={(v) => patchAl({ consent: v, enabled: v ? al.enabled : false })} />} />
      </Group>
      <Group title="Unlock methods">
        <Row icon={<KeyRound size={18} />} color="#3b82f6" title={al.pin ? "Change PIN" : "Set up PIN"} sub={al.pin ? `${al.pinLen}-digit PIN set` : "Required"} chevron onClick={() => go("applock/pin")} />
        <Row icon={<Grid3x3 size={18} />} color="#8b5cf6" title={al.pattern ? "Change pattern" : "Set up pattern"} sub={al.pattern ? "Pattern set" : "Optional"} chevron onClick={() => go("applock/pattern")} />
        {al.pin && al.pattern && <Row title="Default method" sub={al.mode === "pin" ? "PIN" : "Pattern"} right={<Switch on={al.mode === "pattern"} onChange={(v) => patchAl({ mode: v ? "pattern" : "pin" })} />} />}
        <Row icon={<Fingerprint size={18} />} color="#22b45a" title="Biometric unlock" sub={bioSupported() ? "Fingerprint / face via the platform authenticator" : "Not available on this page (needs HTTPS)"} right={<Switch on={!!al.bio} onChange={toggleBio} />} />
        <Row icon={<HelpCircle size={18} />} color="#f59e0b" title="Recovery question" sub={al.recovery ? "Set" : "Not set – you can't recover a forgotten PIN"} chevron onClick={() => go("applock/recovery")} />
      </Group>
      <Group title="Protected apps">
        <Row icon={<Lock size={18} />} color="#ef4444" title="Choose apps to lock" sub={al.locked.length ? `${al.locked.length} selected` : "None selected"} chevron onClick={() => go("applock/apps")} />
        <Row title="Lock the Settings app" sub="Stops others from changing App Lock" right={<Switch on={al.locked.includes("settings")} onChange={(v) => patchAl({ locked: v ? [...al.locked, "settings"] : al.locked.filter((x) => x !== "settings") })} />} />
        <Row title="Hide notification content" sub="Protected apps show “Sensitive content hidden”" right={<Switch on={al.hideNotif} onChange={(v) => patchAl({ hideNotif: v })} />} />
        <Row title="Re-lock" sub={{ immediate: "Every time the app is opened", "1min": "1 minute after unlocking", screenoff: "When the screen turns off" }[al.relock]} chevron onClick={() => patchAl({ relock: al.relock === "immediate" ? "1min" : al.relock === "1min" ? "screenoff" : "immediate" })} />
      </Group>
      <Group title="Appearance">
        <Row icon={<Palette size={18} />} color="#ec4899" title="Lock screen appearance" sub="Background, colour, keypad" chevron onClick={() => go("applock/look")} />
      </Group>
      <Note>After 5 wrong attempts the lock screen pauses for 30 seconds. Tip: long-press any app icon on Home or in the drawer to lock it quickly.</Note>
    </Page>
  );
}

export function AppLockApps({ back }: Nav) {
  const s = settings.use(); const al = s.al; const [q, setQ] = useState("");
  const list = APPS.filter((a) => a.name.toLowerCase().includes(q.toLowerCase()));
  const set = (id: string, on: boolean) => patchAl({ locked: on ? [...al.locked, id] : al.locked.filter((x) => x !== id) });
  return (
    <Page title="Locked apps" onBack={back}>
      <div className="mx-4 mb-3 flex items-center gap-2 rounded-full bg-card px-4 py-2.5"><Search size={16} className="sub" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search apps" className="w-full bg-transparent outline-none" aria-label="Search apps" /></div>
      <div className="mx-4 mb-3 flex gap-2">
        <button className="acc-txt rounded-full bg-card px-4 py-2 text-[13px]" onClick={() => patchAl({ locked: Array.from(new Set([...al.locked, ...APPS.filter((a) => a.sensitive).map((a) => a.id)])) })}>Lock sensitive apps</button>
        <button className="rounded-full bg-card px-4 py-2 text-[13px] sub" onClick={() => patchAl({ locked: [] })}>Clear all</button>
      </div>
      <Group>{list.map((a) => <Row key={a.id} icon={<AppIcon id={a.id} size={36} />} color="transparent" title={a.name} sub={a.sensitive ? "Suggested – may contain private data" : undefined} right={<Switch on={al.locked.includes(a.id)} onChange={(v) => set(a.id, v)} />} />)}</Group>
    </Page>
  );
}

function SecretSetup({ kind, back }: { kind: "pin" | "pattern"; back: () => void }) {
  const s = settings.use(); const al = s.al; const dark = s.dark;
  const existing = kind === "pin" ? al.pin : al.pattern;
  const [step, setStep] = useState<"verify" | "new" | "confirm">(existing ? "verify" : "new"); const [first, setFirst] = useState(""); const [len, setLen] = useState<4 | 6>(al.pinLen);
  const col = "var(--accent)"; const light = !dark;
  const title = step === "verify" ? `Enter current ${kind}` : step === "new" ? `Choose a ${kind}` : `Confirm your ${kind}`;
  const verify = async (v: string) => { if (await checkSecret(v, existing)) { setStep("new"); return true; } return false; };
  const handle = async (v: string) => {
    if (step === "verify") return verify(v);
    if (step === "new") { setFirst(v); setStep("confirm"); return true; }
    if (v !== first) { toast("They didn't match – start again"); setStep("new"); return false; }
    const sec = await makeSecret(v);
    if (kind === "pin") patchAl({ pin: sec, pinLen: len, mode: "pin" }); else patchAl({ pattern: sec, mode: al.pin ? al.mode : "pattern" });
    toast(kind === "pin" ? "PIN saved" : "Pattern saved"); back(); return true;
  };
  return (
    <Page title={kind === "pin" ? "PIN" : "Pattern"} onBack={back}>
      <div className="flex flex-col items-center pb-8">
        {kind === "pin" && step === "new" && <div className="mb-4 flex gap-2">{([4, 6] as const).map((n) => <button key={n} onClick={() => setLen(n)} className="rounded-full px-4 py-1.5 text-[13px]" style={{ background: len === n ? "var(--accent)" : "var(--card)", color: len === n ? "#fff" : "var(--text)" }}>{n} digits</button>)}</div>}
        {kind === "pin" ? <PinPad key={step + len} len={step === "verify" ? al.pinLen : len} title={title} light={light} color={col} onSubmit={handle} haptics={al.haptics} /> : <PatternPad key={step} title={title} subtitle={step === "new" ? "Connect at least 4 dots" : undefined} light={light} color={col} onDone={handle} />}
        {kind === "pin" && al.pin && step !== "verify" && <button className="mt-6 text-[13px] text-red-500" onClick={() => { patchAl({ pin: null, bio: null, enabled: al.pattern ? al.enabled : false }); toast("PIN removed"); back(); }}>Remove PIN</button>}
        {kind === "pattern" && al.pattern && step !== "verify" && <button className="mt-6 text-[13px] text-red-500" onClick={() => { patchAl({ pattern: null, mode: "pin", enabled: al.pin ? al.enabled : false }); toast("Pattern removed"); back(); }}>Remove pattern</button>}
      </div>
    </Page>
  );
}
export const AppLockPin = ({ back }: Nav) => <SecretSetup kind="pin" back={back} />;
export const AppLockPattern = ({ back }: Nav) => <SecretSetup kind="pattern" back={back} />;

const QUESTIONS = ["What was your first pet's name?", "What city were you born in?", "What was your first school?", "What is your favourite teacher's surname?"];
export function AppLockRecovery({ back }: Nav) {
  const al = settings.use().al; const [q, setQ] = useState(al.recovery?.q ?? QUESTIONS[0]); const [a, setA] = useState("");
  return (
    <Page title="Recovery" onBack={back}>
      <Note>If you forget your PIN you can reset it by answering this question. The answer is stored only as a salted hash. Without it, a forgotten PIN can't be recovered.</Note>
      <Group>{QUESTIONS.map((x) => <Row key={x} title={x} right={q === x ? <span className="acc-txt">✓</span> : undefined} onClick={() => setQ(x)} />)}</Group>
      <div className="mx-4 mb-3"><input value={a} onChange={(e) => setA(e.target.value)} placeholder="Your answer" className="bg-card w-full rounded-2xl px-4 py-3 outline-none" /></div>
      <div className="mx-4 flex gap-2">
        <button className="acc-bg flex-1 rounded-full py-3 font-semibold text-white" onClick={async () => { if (a.trim().length < 2) return toast("Enter an answer"); const salt = randSalt(); patchAl({ recovery: { q, a: { salt, hash: await hashSecret(a.trim().toLowerCase(), salt) } } }); toast("Recovery question saved"); back(); }}>Save</button>
        {al.recovery && <button className="bg-card flex-1 rounded-full py-3 text-red-500" onClick={() => { patchAl({ recovery: null }); toast("Recovery removed"); back(); }}>Remove</button>}
      </div>
    </Page>
  );
}

export function AppLockLook({ back }: Nav) {
  const al = settings.use().al;
  return (
    <Page title="Lock appearance" onBack={back}>
      <div className="relative mx-auto mb-4 overflow-hidden" style={{ width: 390 * 0.5, height: 844 * 0.5, borderRadius: 24, background: "#222" }}>
        <div className="pointer-events-none absolute left-0 top-0 origin-top-left" style={{ width: 390, height: 844, transform: "scale(.5)" }}>
          <div className="phone absolute inset-0" style={{ ["--accent" as any]: al.color }}><div className="absolute inset-0" style={wpStyle(settings.get().wallpaper, settings.get().customWallpaper)} /><AuthLook appId="gallery" dim><PinPad len={al.pinLen} title="Enter PIN" color={al.color} shuffle={false} onSubmit={() => true} /></AuthLook></div>
        </div>
      </div>
      <Group title="Background">
        {([["blur", "Blurred"], ["solid", "Solid dark"], ["wallpaper", "Wallpaper"]] as const).map(([k, n]) => <Row key={k} title={n} right={al.bg === k ? <span className="acc-txt">✓</span> : undefined} onClick={() => patchAl({ bg: k })} />)}
      </Group>
      <Group title="Accent colour"><div className="flex flex-wrap gap-3 p-4">{ACCENTS.map((c) => <button key={c} aria-label={c} onClick={() => patchAl({ color: c })} className="h-9 w-9 rounded-full" style={{ background: c, outline: al.color === c ? "3px solid var(--text)" : "none", outlineOffset: 2 }} />)}</div></Group>
      <Group>
        <Row title="Show app icon" right={<Switch on={al.showIcon} onChange={(v) => patchAl({ showIcon: v })} />} />
        <Row title="Shuffle keypad" sub="Harder to guess from smudges" right={<Switch on={al.shuffle} onChange={(v) => patchAl({ shuffle: v })} />} />
        <Row title="Haptic feedback" right={<Switch on={al.haptics} onChange={(v) => patchAl({ haptics: v })} />} />
      </Group>
    </Page>
  );
}
void isLockedApp;
