// Pay 0.005 USDC on Base for today's Taiwan trending topics.
import { wrapFetchWithPayment, x402Client } from '@x402/fetch';
import { registerExactEvmScheme } from '@x402/evm/exact/client';
import { privateKeyToAccount } from 'viem/accounts';

const key = process.env.PAYER_KEY;
if (!key) throw new Error('Set PAYER_KEY to a small test wallet private key.');

const client = new x402Client();
registerExactEvmScheme(client, { signer: privateKeyToAccount(key) });
const payFetch = wrapFetchWithPayment(fetch, client);

const r = await payFetch('https://api.easylifehub.net/trends/v1/trends?limit=10');
console.log(r.status, r.headers.get('payment-response') ? 'paid' : '');
const { items } = await r.json();
for (const t of items) console.log(t.rank, t.term, `${t.sources} outlets / ${t.articles} articles`);
