import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.cadence.counter',
  appName: 'Cadence Counter',
  webDir: 'dist',
  android: {
    backgroundColor: '#060911',
    allowMixedContent: false,
  },
  plugins: {
    StatusBar: {
      overlaysWebView: false,
      style: 'DARK',
      backgroundColor: '#060911',
    },
  },
};

export default config;
