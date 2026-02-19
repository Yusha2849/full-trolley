import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.fulltrolley.app',
  appName: 'Full Trolley',
  webDir: 'dist',
  android: {
    captureInput: true,
    webContentsDebuggingEnabled: false
  },
  plugins: {
    EdgeToEdge: {
      backgroundColor: '#f8fafc'
    }
  }
};

export default config;