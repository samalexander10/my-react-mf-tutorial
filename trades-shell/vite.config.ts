import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import federation from '@originjs/vite-plugin-federation';

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'tradesShell',
      remotes: {
        // trades-remote serves remoteEntry under /assets when using preview.
        tradesRemote: 'http://localhost:5175/assets/remoteEntry.js',
        'angular-remote': 'http://localhost:4201/remoteEntry.js',
      },
      shared: ['react', 'react-dom'],
    }),
  ],
  server: {
    port: 5176,
    cors: true,
  },
  build: {
    target: 'esnext',
    modulePreload: false,
    minify: false,
    cssCodeSplit: false,
  },
});
