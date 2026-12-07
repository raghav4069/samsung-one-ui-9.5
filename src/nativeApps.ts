import { registerPlugin, Capacitor } from "@capacitor/core";

export type InstalledApp = { packageName: string; name: string };

type InstalledAppsPlugin = {
  listApps(): Promise<{ apps: InstalledApp[] }>;
  launchApp(options: { packageName: string }): Promise<{ launched: boolean }>;
};

const InstalledApps = registerPlugin<InstalledAppsPlugin>("InstalledApps");

export const isNativeAndroid = () => Capacitor.isNativePlatform();

export async function getInstalledApps(): Promise<InstalledApp[]> {
  if (!Capacitor.isNativePlatform()) return [];
  try {
    const result = await InstalledApps.listApps();
    return result.apps ?? [];
  } catch (error) {
    console.warn("Could not list installed apps", error);
    return [];
  }
}

export async function launchInstalledPackage(packageName: string): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  try {
    const result = await InstalledApps.launchApp({ packageName });
    return !!result.launched;
  } catch (error) {
    console.warn("Could not launch app", packageName, error);
    return false;
  }
}
