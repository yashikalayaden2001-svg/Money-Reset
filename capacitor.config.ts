import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.moneyreset.app',
  appName: 'Money Reset',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
