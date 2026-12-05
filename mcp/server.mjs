#!/usr/bin/env node
// ELH 台灣熱門話題 API 的 MCP 伺服器（stdio，零依賴）。
// 用法：ELH_TRENDS_KEY=trd_... npx -y elh-trends-mcp
// 同一份工具定義也被 API 主機的遠端 MCP 端點（https://api.easylifehub.net/trends/mcp）共用。
import { createInterface } from "node:readline";
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const VERSION = "1.1.0";
const PERIOD = { type: "integer", enum: [1, 3, 7, 15, 20], description: "Window in days ending on `date` (1 = that day only). Free trial keys: 1, 3, 7." };
const DATE = { type: "string", format: "date", description: "Taipei date YYYY-MM-DD; defaults to the latest day with data. Paid plans only for past dates." };
const ID = { type: "integer", description: "Topic id from trends_top / trends_search_topics" };
const CATEGORY = { type: "string", description: "Category code from trends_categories, e.g. drama_film, music, politics, finance, tech, food_travel, lifestyle, society" };

export const TOOLS = [
  { name: "trends_top", description: "Ranking of what Taiwan media (Traditional Chinese) are reporting on right now: topics ranked by spread across outlets or by article volume, with category, status (new/rising/falling) and a daily sparkline. Top 3 are masked unless the key is on a paid plan.",
    inputSchema: { type: "object", properties: { date: DATE, period: PERIOD, sort: { type: "string", enum: ["sources", "articles"], description: "sources = spread across outlets (default), articles = volume" }, category: CATEGORY, type: { type: "string", enum: ["hot", "new", "rising"] }, limit: { type: "integer", minimum: 1, maximum: 100 } } },
    request: (a) => ({ path: `/v1/trends?${qs({ date: a.date, period: a.period, sort: a.sort, category: a.category, type: a.type, limit: a.limit ?? 20 })}` }) },
  { name: "trends_overview", description: "Dashboard snapshot for a day or window: totals, category split, balanced top topics per category, top 20 with sparklines, topic map tiles and Taiwan county map. Large response; prefer trends_top for a plain list.",
    inputSchema: { type: "object", properties: { date: DATE, period: PERIOD, sort: { type: "string", enum: ["sources", "articles"] }, category: CATEGORY } },
    request: (a) => ({ path: `/v1/overview?${qs({ date: a.date, period: a.period, sort: a.sort, category: a.category })}` }) },
  { name: "trends_search_topics", description: "Find topic ids by keyword (Traditional Chinese or Latin), including known variants and aliases.",
    inputSchema: { type: "object", properties: { q: { type: "string" } }, required: ["q"] },
    request: (a) => ({ path: `/v1/topics/search?${qs({ q: a.q })}` }) },
  { name: "trends_topic_history", description: "Daily heat of one topic: articles and outlet spread per day, rank, first seen. Up to 20 days anonymous, 63 on a free trial key, 120 on paid plans.",
    inputSchema: { type: "object", properties: { id: ID, days: { type: "integer", minimum: 1, maximum: 120 }, to: DATE }, required: ["id"] },
    request: (a) => ({ path: `/v1/topics/${Number(a.id)}/history?${qs({ days: a.days ?? 20, to: a.to })}` }) },
  { name: "trends_topic_related", description: "Topics co-reported with one topic in a window, compared with the previous window (what changed in the conversation). Paid plans only.",
    inputSchema: { type: "object", properties: { id: ID, from: DATE, to: DATE, limit: { type: "integer", maximum: 50 } }, required: ["id"] },
    request: (a) => ({ path: `/v1/topics/${Number(a.id)}/related?${qs({ from: a.from, to: a.to, limit: a.limit })}` }) },
  { name: "trends_categories", description: "Category and sub-tag codes with Traditional Chinese names.",
    inputSchema: { type: "object", properties: {} }, request: () => ({ path: "/v1/categories" }) },
  { name: "trends_classify", description: "Classify a headline or short text into the trend categories (rule-based, not counted in heat).",
    inputSchema: { type: "object", properties: { text: { type: "string" } }, required: ["text"] },
    request: (a) => ({ path: "/v1/classify", method: "POST", body: { text: String(a.text ?? "").slice(0, 2000) } }) },
  { name: "trends_account", description: "Current plan, remaining quota, expiry and what is unlocked for the configured API key.",
    inputSchema: { type: "object", properties: {} }, request: () => ({ path: "/v1/me" }) },
  { name: "trends_charts", description: "Taiwan streaming charts with movement: music (top songs, daily, 50), drama-tv and drama-film (top shows and films, weekly, 10), ai-drama (most-watched AI-made short dramas and videos in the last 7 days, daily, 20, with video links). Each item has rank, change vs previous period, new/return/up/down, streak, peak rank and first seen. Omit chart to list charts. The latest period is free; `at` (past periods) needs a paid plan.",
    inputSchema: { type: "object", properties: { chart: { type: "string", enum: ["music", "drama-tv", "drama-film", "ai-drama"] }, at: { type: "string", format: "date", description: "Past period date YYYY-MM-DD (paid plans)" } } },
    request: (a) => ({ path: a.chart ? `/v1/charts/${encodeURIComponent(a.chart)}?${qs({ at: a.at })}` : "/v1/charts" }) },
  { name: "trends_pricing", description: "Prices and how to pay: free trial key, 30-day plans (USD and TWD, PayPal or ECPay, no auto-renewal) and x402 pay-per-request in USDC on Base (Light 0.005, Standard 0.01, Advanced 0.02) with the endpoints in each tier. Read-only; this tool never charges.",
    inputSchema: { type: "object", properties: {} }, request: () => ({ path: "/v1/billing/plans" }) },
  { name: "trends_status", description: "Service status: data freshness, collectors OK in the last 24 hours, chart dates, payment methods available and x402 network. Free.",
    inputSchema: { type: "object", properties: {} }, request: () => ({ path: "/v1/status" }) },
];

function qs(o) { const p = new URLSearchParams(); for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== null && v !== "") p.set(k, String(v)); return p.toString(); }

export const INSTRUCTIONS = "Taiwan media topic heat (Traditional Chinese news). Heat = media coverage, not search volume. Without a key the API is web-only; get a free 3-day trial key with POST https://api.easylifehub.net/trends/v1/keys. Top 3 topics and long history need a paid plan: https://api.easylifehub.net/trends/#plans . Agents without a key can also pay per request with x402 (USDC on Base) when calling the REST API directly; see trends_pricing. Tools here never make payments.";

/** 處理一則 JSON-RPC 訊息；fetchApi(req) 回傳 { ok, text } */
export async function rpc(msg, fetchApi) {
  const { id, method, params } = msg || {};
  if (id === undefined || id === null) return null; // 通知不用回
  try {
    if (method === "initialize") return { jsonrpc: "2.0", id, result: { protocolVersion: params?.protocolVersion ?? "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "elh-trends", version: VERSION }, instructions: INSTRUCTIONS } };
    if (method === "tools/list") return { jsonrpc: "2.0", id, result: { tools: TOOLS.map(({ request, ...t }) => t) } };
    if (method === "ping") return { jsonrpc: "2.0", id, result: {} };
    if (method === "tools/call") {
      const t = TOOLS.find((x) => x.name === params?.name);
      if (!t) return { jsonrpc: "2.0", id, error: { code: -32602, message: "Unknown tool " + params?.name } };
      const r = await fetchApi(t.request(params?.arguments ?? {}));
      return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: r.text }], isError: !r.ok } };
    }
    return { jsonrpc: "2.0", id, error: { code: -32601, message: "Method not found" } };
  } catch (e) { return { jsonrpc: "2.0", id, error: { code: -32603, message: String(e?.message || e) } }; }
}

// ---------- stdio ----------
const isMain = (() => { try { return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } })();
if (isMain) {
  const BASE = (process.env.ELH_TRENDS_BASE ?? "https://api.easylifehub.net/trends").replace(/\/$/, "");
  const KEY = process.env.ELH_TRENDS_KEY ?? "";
  const fetchApi = async ({ path, method = "GET", body }) => {
    const r = await fetch(BASE + path, { method, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(30000),
      headers: { ...(KEY ? { "x-api-key": KEY } : {}), ...(body ? { "content-type": "application/json" } : {}), "user-agent": "elh-trends-mcp/" + VERSION } });
    return { ok: r.ok, text: await r.text() };
  };
  const send = (m) => process.stdout.write(JSON.stringify(m) + "\n");
  createInterface({ input: process.stdin }).on("line", async (line) => {
    let msg; try { msg = JSON.parse(line); } catch { return; }
    if (Array.isArray(msg)) { const out = (await Promise.all(msg.map((m) => rpc(m, fetchApi)))).filter(Boolean); if (out.length) send(out); return; }
    const out = await rpc(msg, fetchApi); if (out) send(out);
  });
}
