import { Redis } from '@upstash/redis';

export const NAMES = ['Ajsela','Arjon','Atida','Edona','Ester','Gridi','Jorik','Leon','Lek','Omar','Orest','Regis','Rei','Ron','Samuel','Sara','Serina','Suisa','Xhoana','Zhaklina'];

export const KEY = 'ss5b:pairs';

// Vercel can add the Redis variables with different prefixes (KV_, UPSTASH_REDIS_, or a custom one),
// so look for any variable ending in _REST_API_URL / _REDIS_REST_URL and its matching token.
function findEnv(...suffixes) {
  for (const s of suffixes) {
    const k = Object.keys(process.env).find(k => k.endsWith(s) && !k.includes('READ_ONLY'));
    if (k) return process.env[k];
  }
}

let client;
export function db() {
  if (!client) {
    const url = findEnv('_REST_API_URL', '_REDIS_REST_URL');
    const token = findEnv('_REST_API_TOKEN', '_REDIS_REST_TOKEN');
    if (!url || !token) throw new Error('Databaza nuk është e lidhur (mungojnë variablat e Redis në Vercel)');
    client = new Redis({ url, token });
  }
  return client;
}

// Wraps a handler so every error comes back as JSON with a readable message.
export function safe(fn) {
  return async (req, res) => {
    try { await fn(req, res); }
    catch (e) { res.status(500).json({ error: e.message || 'Gabim në server' }); }
  };
}
