import { db, safe, KEY } from './_lib.js';

export default safe(async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { code, action } = req.body || {};
  if (!process.env.ADMIN_CODE || code !== process.env.ADMIN_CODE) {
    return res.status(401).json({ error: 'Kod i gabuar' });
  }
  if (action === 'reset') {
    await db().del(KEY);
    return res.json({ ok: true });
  }
  const pairs = (await db().hgetall(KEY)) || {};
  res.json({ pairs });
});
