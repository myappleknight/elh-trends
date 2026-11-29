"""Daily Taiwan trending topics -> a list of content ideas. pip install requests"""
import os, requests

BASE = "https://api.easylifehub.net/trends"
KEY = os.environ.get("ELH_TRENDS_KEY") or requests.post(f"{BASE}/v1/keys").json()["key"]
H = {"x-api-key": KEY}

ranking = requests.get(f"{BASE}/v1/trends", params={"period": 7, "limit": 20}, headers=H).json()
for item in ranking["items"]:
    print(item["rank"], item["term"], item["category"]["main"], item["change"]["status"])
