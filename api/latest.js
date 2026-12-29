import { getLatest } from '../lib/latest.js';
export default async function handler(req, res) {
  try {
    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=86400');
    res.status(200).json(await getLatest());
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ error: 'The channel feed is not answering.' });
  }
}
