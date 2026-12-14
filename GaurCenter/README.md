# Gaur Center

A separate Android overlay app for Samsung Galaxy J8 / Android 10. It is not a home launcher.

## Build
Open this directory as an Android Gradle project, or run `gradle assembleDebug`. GitHub Actions builds a debug APK when files in this directory change or when manually dispatched.

## Setup
1. Install the APK.
2. Open Gaur Center and grant **Display over other apps**.
3. Optionally grant **Notification access** to show notification content in the custom notification view.
4. Optionally enable the Gaur Center Accessibility service to intercept hardware volume-key presses and show the custom volume view.
5. Tap Start Gaur Center. Swipe down from the narrow left edge handle for Control Centre and from the right edge handle for notifications.

## Android limitations
This app uses overlay windows and Android's notification-listener API. It cannot fully disable Samsung's native notification shade or guarantee replacement of all system UI. Edge handles are used instead of intercepting the whole screen, so normal touch interaction remains available. Some quick-setting tiles are visual placeholders; Android restricts third-party apps from silently toggling protected system settings.
