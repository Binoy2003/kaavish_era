import { defineConfig } from 'vite';
import { blocks } from './src/render.js';
import { getLatest } from './lib/latest.js';
const api = server => { server.middlewares.use('/api/latest', async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  try { res.end(JSON.stringify(await getLatest())); } catch { res.statusCode = 502; res.end('{}'); }
}); };
export default defineConfig({
  plugins: [{
    name: 'archive',
    transformIndexHtml: { order: 'pre', handler: html => html.replace(/<!--#(\w+)-->/g, (_, k) => blocks[k]()) },
    configureServer: api, configurePreviewServer: api,
  }],
});
