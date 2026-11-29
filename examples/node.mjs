// Node 18+: node examples/node.mjs
const BASE = 'https://api.easylifehub.net/trends';
const key = process.env.ELH_TRENDS_KEY ?? (await (await fetch(`${BASE}/v1/keys`, { method: 'POST' })).json()).key;
const r = await fetch(`${BASE}/v1/trends?period=7&limit=20`, { headers: { 'x-api-key': key } });
const { items } = await r.json();
for (const i of items) console.log(i.rank, i.term, i.category.main, i.change.status);
