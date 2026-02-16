import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import federation from '@originjs/vite-plugin-federation';

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'tradesRemote',
      filename: 'remoteEntry.js',
      exposes: {
        './TradesDashboard': './src/TradesDashboard',
      },
      shared: ['react', 'react-dom'],
    }),
  ],
  server: {
    port: 5175,
    cors: true,
  },
  build: {
    target: 'esnext',
    modulePreload: false,
    minify: false,
    cssCodeSplit: false,
  },
});
