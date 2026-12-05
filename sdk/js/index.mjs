// ELH Taiwan Trending Topics API client. Zero dependencies; Node 18+, Deno, Bun and browsers.
export const VERSION = '0.1.0';
export const BASE_URL = 'https://api.easylifehub.net/trends';

export class TrendsError extends Error {
  constructor(status, code, message, body, requestId) {
    super(`${status} ${code}: ${message}`);
    this.name = 'TrendsError';
    this.status = status; this.code = code; this.body = body; this.requestId = requestId;
  }
}
export class PaymentRequired extends TrendsError {
  constructor(requirements, body, requestId) {
    super(402, 'payment_required', 'This request needs an API key or an x402 payment.', body, requestId);
    this.name = 'PaymentRequired';
    this.requirements = requirements;
  }
}

const decode = (v) => { if (!v) return null; try { return JSON.parse(typeof atob === 'function' ? decodeURIComponent(escape(atob(v))) : Buffer.from(v, 'base64').toString('utf8')); } catch { return null; } };

export class TrendsClient {
  /**
   * @param {object} [o]
   * @param {string} [o.apiKey]  defaults to process.env.ELH_TRENDS_KEY
   * @param {string} [o.baseUrl]
   * @param {string} [o.lang]    'en' for English labels
   * @param {typeof fetch} [o.fetch]  pass x402's wrapFetchWithPayment(fetch, client) to pay per request
   */
  constructor(o = {}) {
    this.apiKey = o.apiKey ?? (typeof process !== 'undefined' ? process.env?.ELH_TRENDS_KEY : '') ?? '';
    this.baseUrl = (o.baseUrl || BASE_URL).replace(/\/$/, '');
    this.lang = o.lang;
    this.timeoutMs = o.timeoutMs ?? 30000;
    this.fetch = o.fetch || globalThis.fetch.bind(globalThis);
    this.last = { quotaRemaining: null, requestId: '', paymentResponse: null };
  }
  trends(params = {}) { return this.#get('/v1/trends', params); }
  topicHistory(id, params = {}) { return this.#get(`/v1/topics/${encodeURIComponent(id)}/history`, params); }
  related(id, params = {}) { return this.#get(`/v1/topics/${encodeURIComponent(id)}/related`, params); }
  search(q) { return this.#get('/v1/topics/search', { q }); }
  categories() { return this.#get('/v1/categories'); }
  classify(input) { return this.#req('POST', '/v1/classify', {}, Array.isArray(input) ? { items: input } : typeof input === 'string' ? { text: input } : input); }
  overview(params = {}) { return this.#get('/v1/overview', params); }
  charts(chart, params = {}) { return chart ? this.#get(`/v1/charts/${encodeURIComponent(chart)}`, params) : this.#get('/v1/charts'); }
  me() { return this.#get('/v1/me'); }
  pricing() { return this.#get('/v1/x402'); }
  status() { return this.#get('/v1/status'); }
  newTrialKey() { return this.#req('POST', '/v1/keys', {}, {}); }

  #get(path, params = {}) { return this.#req('GET', path, params); }
  async #req(method, path, params = {}, body) {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null) q.set(k, String(v));
    if (this.lang && !q.has('lang')) q.set('lang', this.lang);
    const url = this.baseUrl + path + (q.size ? `?${q}` : '');
    const headers = { accept: 'application/json', 'user-agent': `elh-trends-js/${VERSION}` };
    if (this.apiKey) headers['x-api-key'] = this.apiKey;
    if (body !== undefined) headers['content-type'] = 'application/json';
    const r = await this.fetch(new Request(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(this.timeoutMs) }));
    const qr = r.headers.get('x-quota-remaining');
    this.last = { quotaRemaining: qr ? Number(qr) : null, requestId: r.headers.get('x-request-id') || '', paymentResponse: decode(r.headers.get('payment-response')) };
    const text = await r.text();
    let j; try { j = JSON.parse(text); } catch { j = { error: { code: 'http_error', message: text.slice(0, 200) } }; }
    if (r.status === 402) throw new PaymentRequired(decode(r.headers.get('payment-required')) || j, j, this.last.requestId);
    if (!r.ok) { const e = typeof j.error === 'object' && j.error ? j.error : { code: String(j.error || 'http_error'), message: j.message || '' }; throw new TrendsError(r.status, e.code, e.message, j, this.last.requestId); }
    return j;
  }
}
export default TrendsClient;
