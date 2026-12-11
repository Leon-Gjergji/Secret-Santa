import { redis, NAMES, KEY } from './_lib.js';

const SCRIPT = `
local giver = ARGV[1]
local r = tonumber(ARGV[2])
local existing = redis.call('HGET', KEYS[1], giver)
if existing then return {existing, '1'} end
local taken, drawn = {}, {}
local all = redis.call('HGETALL', KEYS[1])
for i = 1, #all, 2 do drawn[all[i]] = true; taken[all[i+1]] = true end
local pool, waiting = {}, {}
for i = 3, #ARGV do
  local n = ARGV[i]
  if n ~= giver and not taken[n] then pool[#pool+1] = n end
  if n ~= giver and not drawn[n] then waiting[#waiting+1] = n end
end
if #pool == 0 then return {'', '0'} end
local pick = nil
if #waiting == 1 and not taken[waiting[1]] then pick = waiting[1] end
if not pick then pick = pool[math.floor(r * #pool) + 1] end
redis.call('HSET', KEYS[1], giver, pick)
return {pick, '0'}
`;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const name = req.body?.name;
  if (!NAMES.includes(name)) return res.status(400).json({ error: 'Emër i panjohur' });
  const r = Math.min(Math.random(), 0.999999);
  const [receiver, already] = await redis.eval(SCRIPT, [KEY], [name, String(r), ...NAMES]);
  if (!receiver) return res.status(409).json({ error: 'Nuk ka më emra' });
  res.json({ receiver, already: already === '1' });
}
