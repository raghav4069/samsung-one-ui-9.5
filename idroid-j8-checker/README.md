# iDroid Lite — J8 Edition

A lightweight, standalone Android app with an iOS-inspired visual interface, designed for older Android phones such as the Samsung Galaxy J8.

## What works
- Home screen inside the app with quick shortcuts to Phone, Camera, Browser, and Android Settings.
- Control Centre-style screen.
- Media-volume slider that changes Android media volume.
- Brightness preview slider (display only).
- Connectivity tiles are visual demo toggles only.
- No root, accessibility permission, or background service required.
- Minimum Android version: Android 8.0 (API 26).

## Important compatibility note
This is **not** the original iDroid engine and does not run iOS apps. The upstream iDroid v0.8 project requires ARM64 LSE atomics and explicitly does not support older Cortex-A53/A73 CPU cores. The Galaxy J8's Snapdragon 450 uses Cortex-A53 cores, so app-level compression or slower settings cannot make the original engine compatible.

This edition provides a lightweight iOS-inspired Android interface that can run on the J8 instead. It does not replace Android or modify system settings except for the media volume slider.

## Build
From this directory:

```bash
gradle assembleDebug
```

APK output: `app/build/outputs/apk/debug/app-debug.apk`.

## Upstream iDroid references
- https://github.com/tiann/iDroid/releases/tag/v0.8
- https://github.com/tiann/iDroid/blob/v0.8/KNOWN-ISSUES.md
