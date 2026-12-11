import { db, safe, KEY } from './_lib.js';

export default safe(async (req, res) => {
  const drawn = await db().hkeys(KEY);
  res.setHeader('Cache-Control', 'no-store');
  res.json({ drawn });
});
