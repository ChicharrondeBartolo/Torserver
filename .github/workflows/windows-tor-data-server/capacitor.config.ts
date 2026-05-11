import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.torvault.app',
  appName: 'TorVault',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
