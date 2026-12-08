import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The /api/llm dev-server plugin lives in ./server/llmPlugin.ts (owned by the LLM slice).
// Until it lands, /api/llm returns 503 so the app runs in scripted demo mode.
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'llm-stub',
      configureServer(server) {
        server.middlewares.use('/api/llm', (_req, res) => {
          res.statusCode = 503;
          res.setHeader('content-type', 'application/json');
          res.end(JSON.stringify({ error: 'no-key' }));
        });
      },
    },
  ],
  server: { port: 5182, strictPort: true, host: '127.0.0.1' },
  preview: { port: 5182, strictPort: true, host: '127.0.0.1' },
});
