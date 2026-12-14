# iDroid J8 Compatibility Checker

A small, read-only Android app that displays basic device information and explains the published iDroid v0.8 compatibility requirements.

**Important:** This app is not iDroid, does not emulate iOS, and does not install or modify system software. It does not request special permissions.

## Build

From this directory, run:

```bash
gradle assembleDebug
```

The debug APK is written to `app/build/outputs/apk/debug/app-debug.apk`.

## Galaxy J8 result

The Galaxy J8's Snapdragon 450 uses Cortex-A53 CPU cores. The upstream iDroid v0.8 known-issues document says older Cortex-A53/A73 cores lack the required LSE atomics and are unsupported. Slowing or compressing the app cannot change that hardware limitation.

## Upstream

- iDroid v0.8: https://github.com/tiann/iDroid/releases/tag/v0.8
- Known issues: https://github.com/tiann/iDroid/blob/v0.8/KNOWN-ISSUES.md
