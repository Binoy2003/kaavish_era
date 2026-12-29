import { defineConfig } from 'vite';
import { blocks, bold } from './src/render.js';
import { getLatest } from './lib/latest.js';
const api = server => { server.middlewares.use('/api/latest', async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  try { res.end(JSON.stringify(await getLatest())); } catch { res.statusCode = 502; res.end('{}'); }
}); };
export default defineConfig({
  plugins: [{
    name: 'archive',
    transformIndexHtml: { order: 'pre', handler: html => {
      const full = html.replace(/<!--#(\w+)-->/g, (_, k) => blocks[k]()), at = full.indexOf('<body');
      return full.slice(0, at) + bold(full.slice(at).replace(/<strong class="kv">|<\/strong>/g, ''));
    } },
    configureServer: api, configurePreviewServer: api,
  }],
});
