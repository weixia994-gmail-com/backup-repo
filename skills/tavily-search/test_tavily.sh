#!/bin/bash
# Tavily Search 快速测试脚本

set -e

# 读取 API Key（从 TOOLS.md 或环境变量）
API_KEY="${TAVILY_API_KEY:-}"
if [ -z "$API_KEY" ]; then
  API_KEY=$(grep -oP 'TAVILY_API_KEY[=:]\s*`?tvly-[A-Za-z0-9_-]+`?' /root/.openclaw/workspace/TOOLS.md 2>/dev/null | grep -oP 'tvly-[A-Za-z0-9_-]+' | head -1)
fi

if [ -z "$API_KEY" ]; then
  echo "❌ Tavily API Key 未配置"
  echo ""
  echo "请按以下步骤配置："
  echo "1. 访问 https://app.tavily.com/ 注册并获取 API Key"
  echo "2. 在 /root/.openclaw/workspace/TOOLS.md 中添加："
  echo "   TAVILY_API_KEY=tvly-你的 KEY"
  echo ""
  echo "或直接设置环境变量："
  echo "   export TAVILY_API_KEY=tvly-你的 KEY"
  exit 1
fi

echo "✅ 使用 API Key: ${API_KEY:0:10}..."
echo ""

# 测试搜索
echo "=== 测试搜索：Tavily AI 最新新闻 ==="
curl -sS --request POST \
  --url https://api.tavily.com/search \
  --header "Authorization: Bearer $API_KEY" \
  --header 'Content-Type: application/json' \
  --data '{
    "query": "Tavily AI latest news 2025",
    "search_depth": "basic",
    "max_results": 3,
    "include_answer": true
  }' | python3 -c "
import sys, json
d = json.load(sys.stdin)
if 'answer' in d:
  print('AI 答案:', d['answer'][:200] + '...' if len(d['answer']) > 200 else d['answer'])
  print()
if 'results' in d:
  print('搜索结果:')
  for i, r in enumerate(d['results'][:3], 1):
    print(f'{i}. {r.get(\"title\", \"N/A\")}')
    print(f'   URL: {r.get(\"url\", \"N/A\")}')
    print(f'   摘要：{r.get(\"content\", \"N/A\")[:100]}...')
    print()
" || echo "测试失败，请检查 API Key 和网络"

echo ""
echo "=== 测试完成 ==="
