import express from 'express';
import fs from 'fs';
import path from 'path';

const __dirname = import.meta.dirname;
const PORT = Number(process.env.PORT) || 3000;
const distDir = path.resolve(__dirname, 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');

async function startServer(): Promise<void> {
  const app = express();

  app.get('/health', (_req, res) => {
    res.status(200).json({ok: true});
  });

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ok: true});
  });

  const useDevVite =
    process.argv.includes('--dev') ||
    (process.env.NODE_ENV === 'development' && !fs.existsSync(indexHtmlPath));

  if (useDevVite) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
    }
    app.use((_req, res) => {
      if (fs.existsSync(indexHtmlPath)) {
        res.sendFile(indexHtmlPath);
        return;
      }
      res.status(200).send('OK');
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err: unknown) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
