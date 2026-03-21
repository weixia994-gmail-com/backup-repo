#!/bin/bash
# Firecrawl 快速测试脚本

set -e

# 读取 API Key（从 TOOLS.md 或环境变量）
API_KEY="${FIRECRAWL_API_KEY:-}"
if [ -z "$API_KEY" ]; then
  API_KEY=$(grep -oP 'FIRECRAWL_API_KEY[=:]\s*`?fc-[A-Za-z0-9_-]+`?' /root/.openclaw/workspace/TOOLS.md 2>/dev/null | grep -oP 'fc-[A-Za-z0-9_-]+' | head -1)
fi

if [ -z "$API_KEY" ]; then
  echo "❌ Firecrawl API Key 未配置"
  echo ""
  echo "请按以下步骤配置："
  echo "1. 访问 https://www.firecrawl.dev/signin 注册并获取 API Key"
  echo "2. 在 /root/.openclaw/workspace/TOOLS.md 中添加："
  echo "   FIRECRAWL_API_KEY=fc-你的 KEY"
  echo ""
  echo "或直接设置环境变量："
  echo "   export FIRECRAWL_API_KEY=fc-你的 KEY"
  exit 1
fi

echo "✅ 使用 API Key: ${API_KEY:0:8}..."
echo ""

# 测试抓取
echo "=== 测试抓取：firecrawl.dev ==="
curl -sS --request POST \
  --url https://api.firecrawl.dev/v2/scrape \
  --header "Authorization: Bearer $API_KEY" \
  --header 'Content-Type: application/json' \
  --data '{
    "url": "https://firecrawl.dev",
    "formats": ["markdown"],
    "onlyMainContent": true
  }' | python3 -c "
import sys, json
d = json.load(sys.stdin)
if d.get('success') and 'data' in d:
  data = d['data']
  print('✅ 抓取成功!')
  print(f'URL: {data.get(\"url\", \"N/A\")}')
  print(f'Credits Used: {data.get(\"creditsUsed\", \"N/A\")}')
  md = data.get('markdown', '')
  if md:
    print(f'Markdown 长度：{len(md)} chars')
    print()
    print('内容预览 (前 500 字符):')
    print(md[:500] + '...' if len(md) > 500 else md)
else:
  print('❌ 抓取失败:', d)
" || echo "测试失败，请检查 API Key 和网络"

echo ""
echo "=== 测试完成 ==="
