import { redis, KEY } from './_lib.js';

export default async function handler(req, res) {
  const drawn = await redis.hkeys(KEY);
  res.setHeader('Cache-Control', 'no-store');
  res.json({ drawn });
}
