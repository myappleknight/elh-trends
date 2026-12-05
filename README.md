# ELH Taiwan Trending Topics API · 台灣熱門話題 API

What Taiwan media are reporting on, ranked, charted and mapped. Updated twice a day.

台灣媒體今天在報導什麼？這個 API 提供話題排行、每日熱度與縣市地圖，每天更新兩次。

[![Watch the 45-second demo](https://i.ytimg.com/vi/LZT81ZRYF7g/hqdefault.jpg)](https://youtu.be/LZT81ZRYF7g)

▶ 45-second demo video 示範影片: https://youtu.be/LZT81ZRYF7g

- **Dashboard 儀表板**: https://api.easylifehub.net/trends/ (English: `?lang=en`)
- **Daily archive 每日存檔**: https://api.easylifehub.net/trends/day/
- **OpenAPI**: https://api.easylifehub.net/trends/openapi.json
- **API docs 說明文件**: https://api.easylifehub.net/trends/docs
- **RapidAPI**: https://rapidapi.com/chiachunchang/api/taiwan-trending-topics
- **MCP**: `npx -y elh-trends-mcp`, or remote `https://api.easylifehub.net/trends/mcp`
- **Postman**: https://www.postman.com/myappleknight-7114376/elh-taiwan-trending-topics-api/overview
- **Hugging Face**: https://huggingface.co/spaces/myappleknight/taiwan-trending-topics

Heat means **media coverage**: how many independent outlets reported a topic, then how many articles they ran (de-duplicated). It is not search volume or social buzz. Topic names are returned in Traditional Chinese, as they were published.

熱度＝**媒體報導熱度**：先看有幾家媒體在報，再看去重後的篇數。這不是搜尋量，也不是社群聲量。

## What you get 功能

| | |
|---|---|
| Ranking 排行 | Hot, new or rising topics for 1, 3, 7, 15 or 20 days |
| Topic history 話題歷史 | Daily heat per topic, up to 120 days |
| Categories 分類 | Drama & film, music, politics, finance, tech, food & travel, lifestyle, society, with sub-tags |
| Related topics 關聯話題 | Co-reported topics, this window vs the previous one |
| County map 縣市地圖 | Where the news happened, inferred by AI from the articles |
| Classifier 分類器 | Classify a headline into the same categories |

## Quick start 快速開始

Get a free 3-day trial key. It comes with 30 requests, and you can request a new one when it runs out. 免費試用金鑰，3 天 30 次，用完可再申請：

```bash
curl -X POST https://api.easylifehub.net/trends/v1/keys
```

```bash
curl -H "x-api-key: trd_..." "https://api.easylifehub.net/trends/v1/trends?period=7&limit=20"
```

More examples are in [`examples/`](examples). Try it in Colab: [examples/colab.ipynb](https://colab.research.google.com/github/myappleknight/elh-trends/blob/main/examples/colab.ipynb).

## Pay per request with x402 · x402 按次付費

No key needed: AI agents can pay **0.005–0.02 USDC on Base** per request. Without a key, paid endpoints answer HTTP 402 with x402 v2 payment terms. See [`examples/x402`](examples/x402).
不用金鑰，AI 代理人可以每次付 0.005～0.02 USDC（Base 鏈）。

## SDKs

- Python: [`sdk/python`](sdk/python) — `pip install elh-trends`
- JavaScript: [`sdk/js`](sdk/js) — `npm install elh-trends`

## MCP server

```json
{
  "mcpServers": {
    "elh-trends": {
      "command": "npx",
      "args": ["-y", "elh-trends-mcp"],
      "env": { "ELH_TRENDS_KEY": "trd_..." }
    }
  }
}
```

The remote server uses Streamable HTTP: `https://api.easylifehub.net/trends/mcp` with header `x-api-key: trd_...` (or `?key=`). The tools are listed in [`mcp/README.md`](mcp/README.md).

## Plans 方案

| Plan | Price | Requests | Top 3 & full history |
|---|---|---|---|
| Free trial 免費試用 | Free | 30 per 3-day key | No |
| Starter 入門 | NT$290 / US$9 per 30 days | 5,000 / month | Yes |
| Pro 專業 | NT$890 / US$29 | 50,000 / month | Yes |
| Business 企業 | NT$2,990 / US$99 | 500,000 / month | Yes |

Buy on the [website](https://api.easylifehub.net/trends/#plans) (card or PayPal) or on [RapidAPI](https://rapidapi.com/chiachunchang/api/taiwan-trending-topics).

## Also by ELH

[Taiwan Company Data API](https://github.com/myappleknight/taiwan-company-data): about 2 million Taiwan companies, their officers and filings, and a relationship graph.

---

This repository contains the MCP server and client examples (MIT). The data service itself is hosted by ELH (Amano Hands Studio, Taiwan). Contact: support@easylifehub.net
