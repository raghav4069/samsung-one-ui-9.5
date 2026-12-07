import {
  Phone, MessageSquare, Camera, Image, Clock, CalendarDays, Calculator, StickyNote, Music2, Settings,
  BatteryCharging, FolderOpen, CloudSun, MapPin, Globe, Play, MessageCircle, Aperture, Mail, ShoppingBag,
  Activity, Wallet, Users, Store, Grid3X3, type LucideIcon,
} from "lucide-react";

export interface AppDef { id: string; name: string; icon: LucideIcon; color: string; sensitive?: boolean; pkg: string }

export const APPS: AppDef[] = [
  { id: "phone", name: "Phone", icon: Phone, color: "#22b45a", pkg: "com.samsung.android.dialer" },
  { id: "messages", name: "Messages", icon: MessageSquare, color: "#3b82f6", sensitive: true, pkg: "com.samsung.android.messaging" },
  { id: "chrome", name: "Internet", icon: Globe, color: "#7c5cff", pkg: "com.sec.android.app.sbrowser" },
  { id: "camera", name: "Camera", icon: Camera, color: "#ef4444", pkg: "com.sec.android.app.camera" },
  { id: "gallery", name: "Gallery", icon: Image, color: "#ec4899", sensitive: true, pkg: "com.sec.android.gallery3d" },
  { id: "calendar", name: "Calendar", icon: CalendarDays, color: "#0ea5e9", pkg: "com.samsung.android.calendar" },
  { id: "clock", name: "Clock", icon: Clock, color: "#f59e0b", pkg: "com.sec.android.app.clockpackage" },
  { id: "notes", name: "Notes", icon: StickyNote, color: "#eab308", sensitive: true, pkg: "com.samsung.android.app.notes" },
  { id: "music", name: "Music", icon: Music2, color: "#f43f5e", pkg: "com.sec.android.app.music" },
  { id: "maps", name: "Maps", icon: MapPin, color: "#10b981", pkg: "com.google.android.apps.maps" },
  { id: "youtube", name: "YouTube", icon: Play, color: "#dc2626", pkg: "com.google.android.youtube" },
  { id: "store", name: "Play Store", icon: ShoppingBag, color: "#06b6d4", pkg: "com.android.vending" },
  { id: "health", name: "Health", icon: Activity, color: "#14b8a6", sensitive: true, pkg: "com.sec.android.app.shealth" },
  { id: "wallet", name: "Wallet", icon: Wallet, color: "#475569", sensitive: true, pkg: "com.samsung.android.spay" },
  { id: "galaxystore", name: "Galaxy Store", icon: Store, color: "#6366f1", pkg: "com.sec.android.app.samsungapps" },
  { id: "files", name: "My Files", icon: FolderOpen, color: "#f97316", pkg: "com.sec.android.app.myfiles" },
  { id: "settings", name: "Settings", icon: Settings, color: "#64748b", pkg: "com.android.settings" },
  { id: "care", name: "Device Care", icon: BatteryCharging, color: "#22c55e", pkg: "com.samsung.android.lool" },
  { id: "weather", name: "Weather", icon: CloudSun, color: "#38bdf8", pkg: "com.sec.android.daemonapp" },
  { id: "calculator", name: "Calculator", icon: Calculator, color: "#334155", pkg: "com.sec.android.app.popupcalculator" },
  { id: "whatsapp", name: "WhatsApp", icon: MessageCircle, color: "#16a34a", sensitive: true, pkg: "com.whatsapp" },
  { id: "instagram", name: "Instagram", icon: Aperture, color: "#d946ef", sensitive: true, pkg: "com.instagram.android" },
  { id: "gmail", name: "Gmail", icon: Mail, color: "#e11d48", sensitive: true, pkg: "com.google.android.gm" },
  { id: "contacts", name: "Contacts", icon: Users, color: "#fb923c", sensitive: true, pkg: "com.samsung.android.app.contacts" },
];
export const appById = (id: string): AppDef => {
  const known = APPS.find((a) => a.id === id);
  if (known) return known;
  if (id.startsWith("pkg:")) {
    const packageName = id.slice(4);
    return { id, name: packageName.split(".").pop()?.replace(/[-_]/g, " ") || "App", icon: Grid3X3, color: "#64748b", pkg: packageName };
  }
  return { id, name: id, icon: Grid3X3, color: "#64748b", pkg: "" };
};

export const WALLPAPERS: { id: string; name: string; css: string; dark: boolean }[] = [
  { id: "aurora", name: "Aurora", dark: true, css: "radial-gradient(120% 70% at 20% 10%, #7c5cff 0%, transparent 60%), radial-gradient(90% 60% at 90% 30%, #22d3ee 0%, transparent 55%), radial-gradient(100% 80% at 40% 100%, #0f766e 0%, transparent 60%), #0b1020" },
  { id: "dusk", name: "Dusk", dark: true, css: "radial-gradient(120% 70% at 80% 0%, #fb7185 0%, transparent 60%), radial-gradient(100% 70% at 10% 40%, #a855f7 0%, transparent 60%), radial-gradient(100% 70% at 60% 100%, #1e3a8a 0%, transparent 70%), #1a1033" },
  { id: "ocean", name: "Ocean", dark: true, css: "radial-gradient(110% 60% at 50% 0%, #38bdf8 0%, transparent 60%), radial-gradient(100% 80% at 20% 100%, #1d4ed8 0%, transparent 65%), #082f49" },
  { id: "graphite", name: "Graphite", dark: true, css: "radial-gradient(90% 50% at 70% 10%, #52525b 0%, transparent 60%), radial-gradient(100% 70% at 20% 100%, #27272a 0%, transparent 70%), #09090b" },
  { id: "sand", name: "Sand", dark: false, css: "radial-gradient(110% 60% at 20% 0%, #fde68a 0%, transparent 60%), radial-gradient(100% 70% at 90% 60%, #fdba74 0%, transparent 60%), #f5e9d8" },
  { id: "forest", name: "Forest", dark: true, css: "radial-gradient(110% 60% at 80% 0%, #4ade80 0%, transparent 55%), radial-gradient(100% 80% at 10% 100%, #065f46 0%, transparent 65%), #052e1c" },
  { id: "bloom", name: "Bloom", dark: false, css: "radial-gradient(100% 60% at 10% 10%, #f9a8d4 0%, transparent 60%), radial-gradient(100% 70% at 90% 50%, #c4b5fd 0%, transparent 60%), radial-gradient(100% 60% at 40% 100%, #a5f3fc 0%, transparent 60%), #fdf2f8" },
  { id: "midnight", name: "Midnight", dark: true, css: "radial-gradient(80% 50% at 50% 0%, #312e81 0%, transparent 65%), radial-gradient(100% 60% at 50% 100%, #172554 0%, transparent 70%), #020617" },
];

export const ACCENTS = ["#3e91ff", "#7c5cff", "#ec4899", "#ef4444", "#f59e0b", "#22b45a", "#14b8a6", "#64748b"];

export const FONTS: { id: string; name: string; css: string }[] = [
  { id: "default", name: "Default", css: '"Inter","Segoe UI",Roboto,system-ui,sans-serif' },
  { id: "rounded", name: "Rounded", css: 'ui-rounded,"SF Pro Rounded","Nunito","Varela Round",system-ui,sans-serif' },
  { id: "serif", name: "Serif", css: 'Georgia,"Times New Roman",serif' },
  { id: "mono", name: "Mono", css: 'ui-monospace,"SF Mono",Menlo,Consolas,monospace' },
  { id: "condensed", name: "Condensed", css: '"Arial Narrow","Roboto Condensed",Impact,sans-serif' },
];

export const CLOCK_STYLES = [
  { id: "stack", name: "Stacked" },
  { id: "thin", name: "Thin" },
  { id: "bold", name: "Bold" },
  { id: "outline", name: "Outline" },
  { id: "line", name: "Inline" },
  { id: "serif", name: "Editorial" },
];

export const SETTINGS_INDEX: { route: string; title: string; keywords: string }[] = [
  { route: "connections", title: "Connections", keywords: "wifi bluetooth network airplane" },
  { route: "wifi", title: "Wi-Fi", keywords: "wireless internet network" },
  { route: "bluetooth", title: "Bluetooth", keywords: "pair devices" },
  { route: "mobile", title: "Mobile networks", keywords: "data sim cellular" },
  { route: "sounds", title: "Sounds and vibration", keywords: "volume ringtone mute vibrate" },
  { route: "notifications", title: "Notifications", keywords: "alerts history privacy" },
  { route: "display", title: "Display", keywords: "brightness dark mode font screen timeout animation" },
  { route: "wallpaper", title: "Wallpaper and style", keywords: "wallpaper parallax blur" },
  { route: "themes", title: "Themes", keywords: "accent icon pack shape glass One UI S26" },
  { route: "homescreen", title: "Home screen", keywords: "grid icon size hide apps drawer dock gestures" },
  { route: "lockscreen", title: "Lock screen", keywords: "clock style AOD shortcuts" },
  { route: "security", title: "Security and privacy", keywords: "permissions biometrics reset" },
  { route: "applock", title: "App Lock", keywords: "pin pattern fingerprint protect" },
  { route: "care", title: "Battery and device care", keywords: "battery ram storage temperature" },
  { route: "storage", title: "Storage", keywords: "space" },
  { route: "apps", title: "Applications", keywords: "installed manage" },
  { route: "accessibility", title: "Accessibility", keywords: "bold text contrast grayscale invert reduce motion" },
  { route: "wellbeing", title: "Digital Wellbeing", keywords: "screen time focus dnd" },
  { route: "accounts", title: "Accounts", keywords: "profile name email" },
  { route: "about", title: "About device", keywords: "android version model security patch" },
  { route: "nowbar", title: "Now Bar", keywords: "live activities call music timer" },
  { route: "gestures", title: "Gestures and extras", keywords: "edge panel floating shortcut double tap" },
];
