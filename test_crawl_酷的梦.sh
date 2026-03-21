#!/bin/bash
export FIRECRAWL_API_KEY="fc-4236fdb37fee4a0ea527a0bebd818321"

# 抓取酷的梦 YouTube 频道主页面
curl -sS --request POST \
  --url https://api.firecrawl.dev/v2/scrape \
  --header "Authorization: Bearer $FIRECRAWL_API_KEY" \
  --header 'Content-Type: application/json' \
  --data '{
    "url": "https://www.youtube.com/@KusDream",
    "formats": ["markdown"],
    "onlyMainContent": true
  }' > /tmp/firecrawl_酷的梦.json

# 提取包含"谐音梗"或"笑話"的内容
python3 -c "
import json, re, sys
with open('/tmp/firecrawl_酷的夢.json', 'r', encoding='utf-8') as f:
  d = json.load(f)
md = d.get('data', {}).get('markdown', '')
if not md:
  print('no markdown')
  sys.exit(0)
# 找含有谐音梗或笑话的段落
lines = [l for l in md.split('\n') if '谐音' in l or '笑話' in l or '幹话' in l or '阿毛' in l]
print('找到', len(lines), '行可能包含笑话/谐音梗：')
for i, l in enumerate(lines[:20], 1):
  print(f\"{i}. {l.strip()}\")
" 2>&1
