import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { extractWebSyncData } from './server/webSyncExtractor.ts';
import { handleChat } from './server/chat.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json({ limit: '10mb' }));


// Endpoint to fetch real extracted business info from a Web Sync URL
app.get('/api/sync-info', async (req, res) => {
  try {
    const url = typeof req.query.url === 'string' ? req.query.url : 'https://g.page/r/Ca_rKz55PXjeEBE/review';
    const data = await extractWebSyncData(url);
    return res.json({ success: true, data });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Error extracting web sync data' });
  }
});

app.post('/api/sync-info', async (req, res) => {
  try {
    const url = req.body?.url || 'https://g.page/r/Ca_rKz55PXjeEBE/review';
    const data = await extractWebSyncData(url);
    return res.json({ success: true, data });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Error extracting web sync data' });
  }
});

app.post('/api/chat', async (req, res) => {
  try {
    const result = await handleChat(req.body);
    return res.status(result.status).json(result.body);
  } catch (error: any) {
    console.error('Error in /api/chat:', error);
    return res.status(500).json({
      error: error?.message || 'Error processing request',
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
