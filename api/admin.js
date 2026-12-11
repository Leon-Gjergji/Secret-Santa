import { redis, KEY } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { code, action } = req.body || {};
  if (!process.env.ADMIN_CODE || code !== process.env.ADMIN_CODE) {
    return res.status(401).json({ error: 'Kod i gabuar' });
  }
  if (action === 'reset') {
    await redis.del(KEY);
    return res.json({ ok: true });
  }
  const pairs = (await redis.hgetall(KEY)) || {};
  res.json({ pairs });
}
