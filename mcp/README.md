# elh-trends-mcp

MCP server for the [ELH Taiwan Trending Topics API](https://api.easylifehub.net/trends/). It shows what Taiwan media (Traditional Chinese) are reporting on, updated twice a day. You get a topic ranking, daily heat per topic, categories and a county map. Here, heat means media coverage. It is not search volume or social buzz.

## Get a key

```bash
curl -X POST https://api.easylifehub.net/trends/v1/keys
```

The free trial key lasts 3 days and includes 30 requests. When it expires, you can request a new one. The top 3 topics, past dates, history beyond 63 days and topic comparison require a [paid plan](https://api.easylifehub.net/trends/#plans).

## Claude Desktop, Claude Code, Cursor or any stdio MCP client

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

## Remote (Streamable HTTP)

```
URL:    https://api.easylifehub.net/trends/mcp
Header: x-api-key: trd_...
```

If a client can't send headers, pass the key in the URL as `?key=trd_...`.

## Tools

| Tool | What it does |
|---|---|
| `trends_top` | Ranking by spread across outlets or by volume; category, new/rising/falling, sparkline |
| `trends_overview` | Dashboard snapshot: categories, balanced top per category, top 20, topic map, county map |
| `trends_search_topics` | Find topic ids by keyword |
| `trends_topic_history` | Daily heat of one topic |
| `trends_topic_related` | Co-reported topics vs the previous window (paid) |
| `trends_categories` | Category and sub-tag codes |
| `trends_classify` | Classify a headline into the trend categories |
| `trends_account` | Plan, quota, expiry |

License: MIT.
