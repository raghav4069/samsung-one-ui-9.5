# Samsung One UI 9.5 – Android APK build

This repository packages the existing React + Vite One UI concept inside an Android
WebView using Capacitor. GitHub Actions builds an installable **debug APK**.

## Build the APK on GitHub (no Android Studio required)

1. Create a GitHub repository.
2. Upload **all** files from this project, including the hidden `.github` folder.
3. Open the repository's **Actions** tab and enable Actions if GitHub asks.
4. Run **Build Android APK** (or push to `main` / `master`).
5. When the workflow succeeds, open the run and download the
   `samsung-one-ui-95-debug-apk` artifact.
6. Extract the downloaded artifact ZIP and install `app-debug.apk` on your Android phone.

## App details

- App name: One UI 9.5
- Android application ID: `com.raghav.oneui95`
- Web app is bundled locally; it does not need GitHub Pages or an internet connection
  to display its bundled interface.

## Important limitations

This APK is a Capacitor WebView wrapper around the supplied React web app. It is **not**
a native Samsung launcher, firmware update, or replacement for One UI. Android system
controls, secure lock-screen replacement, real system Quick Settings toggles, and
system-wide app locking are not automatically granted by packaging the website as an APK.
Features in the supplied project that are marked simulated remain simulated.

The debug APK is suitable for personal testing. A Play Store release or trusted
distribution build should use a securely managed signing key and a release build.


## Set as the default Home app

This build adds Android's HOME intent filter, so Android can offer the app as a Home-app choice. It cannot silently grant permissions or set itself as the default launcher.

After installing the APK on the Galaxy J8:
1. Open Settings → Apps → three-dot menu → Default apps → Home screen (wording can vary).
2. Select **One UI 9.5**.
3. To switch back, return to the same setting and choose **Samsung Experience Home**.

Only basic permissions needed by the current WebView launcher shell are declared (internet, network state and vibration). Do not request every Android permission: permissions such as contacts, microphone, camera, location, accessibility and notification access should be added only when a real feature needs them, and the user must grant special access explicitly. This wrapper is selectable as Home, but a complete native launcher still needs native app enumeration/launching, widgets and wallpaper integrations; those are not created merely by adding the HOME intent filter.


## Native app drawer and launching

This build adds a Capacitor Android plugin that enumerates activities with `ACTION_MAIN` + `CATEGORY_LAUNCHER` and launches the selected package with its launch intent. The drawer merges those installed apps with the launcher's built-in shortcut entries. This is intended for the Galaxy J8 / Android 10 target. The Android package manager determines which installed apps are launchable; apps without a launcher activity will not appear. The plugin does not grant broad permissions or access private app data.

After committing this project, run the GitHub Actions workflow and install the newly generated APK. Do not install an older APK: the native bridge is only included in this build.


On Android, the app drawer now displays only apps discovered by Android PackageManager and launches them as external Android activities. The browser preview still shows the sample app catalogue. Built-in home shortcuts that point to an app not installed on the device show a message rather than opening a fake in-app page.
