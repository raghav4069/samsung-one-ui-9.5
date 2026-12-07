# One UI 9.5 · Galaxy S26 Ultra – interactive concept

A React + Vite + Tailwind simulation of a One UI-style phone: launcher, Quick Panel, Settings,
App Lock (PIN / pattern / WebAuthn biometrics / recovery), lock-screen customiser, Now Bar,
Device Care, edge panel, recents, and more. State persists in `localStorage`.

```bash
npm install
npm run dev      # develop
npm run build    # outputs a single dist/index.html
```

**This is not an Android Studio project and produces no APK.** Settings that Android 10 blocks for
third-party apps are labelled as emulated. See *Settings › About device › Android port notes* for the
Android APIs (AccessibilityService, BiometricPrompt, NotificationListenerService, TileService,
MediaProjection, …) a native Galaxy J8 / Android 10 build would use.
