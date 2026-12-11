import { Redis } from '@upstash/redis';

export const NAMES = ['Ajsela','Arjon','Atida','Edona','Ester','Gridi','Jorik','Leon','Lek','Omar','Orest','Regis','Rei','Ron','Samuel','Sara','Serina','Suisa','Xhoana','Zhaklina'];

export const KEY = 'ss5b:pairs';

export const redis = new Redis({
  url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
});
