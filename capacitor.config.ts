import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.raghav.oneui95',
  appName: 'One UI 9.5',
  webDir: 'dist',
  bundledWebRuntime: false,
  android: {
    backgroundColor: '#f5f6fa',
    allowMixedContent: false
  }
};

export default config;
