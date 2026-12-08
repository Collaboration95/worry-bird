import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { llmPlugin } from './server/llmPlugin.ts';

export default defineConfig({
  plugins: [react(), llmPlugin()],
  server: { port: 5182, strictPort: true, host: '127.0.0.1' },
  preview: { port: 5182, strictPort: true, host: '127.0.0.1' },
});
