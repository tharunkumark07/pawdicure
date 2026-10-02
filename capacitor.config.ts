interface CapacitorConfig {
  appId: string;
  appName: string;
  webDir: string;
  plugins?: Record<string, any>;
}

const config: CapacitorConfig = {
  appId: 'com.pawdicure.petcare',
  appName: 'PAWdiCURE',
  webDir: 'dist',
  plugins: {
    FirebaseAuthentication: {
      skipNativeAuth: false,
      providers: ['google.com'],
    },
  },
};

export default config;
