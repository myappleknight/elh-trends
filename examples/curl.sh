#!/bin/sh
# 1) Get a free 3-day trial key (30 requests)
curl -s -X POST https://api.easylifehub.net/trends/v1/keys
KEY="trd_..."   # paste your key
# 2) 7-day ranking
curl -s -H "x-api-key: $KEY" "https://api.easylifehub.net/trends/v1/trends?period=7&limit=20"
# 3) Search a topic, then its daily history
curl -s -H "x-api-key: $KEY" "https://api.easylifehub.net/trends/v1/topics/search?q=Netflix"
curl -s -H "x-api-key: $KEY" "https://api.easylifehub.net/trends/v1/topics/123/history?days=20"
