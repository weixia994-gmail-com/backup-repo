# Tavily Search Skill

实时网络搜索、网页提取、爬取和研究任务。

## 安装

1. 获取 API Key：https://app.tavily.com/
2. 配置到 TOOLS.md 或环境变量

## 配置

### 方式 1：TOOLS.md（推荐）

在 `/root/.openclaw/workspace/TOOLS.md` 添加：

```markdown
### Tavily

- API Key: `tvly-YOUR_API_KEY_HERE`
- Endpoint: `https://api.tavily.com`
```

### 方式 2：环境变量

```bash
export TAVILY_API_KEY="tvly-YOUR_API_KEY"
```

## API 端点

| 端点 | 用途 |
|------|------|
| `/search` | 实时搜索 |
| `/extract` | 提取网页内容 |
| `/crawl` | 爬取网站 |
| `/map` | 映射网站结构 |
| `/research` | 创建研究任务 |

## 使用示例

### Search

```javascript
const response = await axios.post(
  'https://api.tavily.com/search',
  {
    query: "最新 AI 新闻",
    search_depth: "basic", // 或 "advanced"
    max_results: 5,
    include_answer: true,
    include_domains: [],
    exclude_domains: []
  },
  {
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json'
    }
  }
);
```

### Extract

```javascript
const response = await axios.post(
  'https://api.tavily.com/extract',
  {
    urls: "https://example.com/page",
    query: "提取主要内容",
    format: "markdown"
  },
  {
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json'
    }
  }
);
```

## 参数说明

### Search 参数

| 参数 | 类型 | 默认 | 说明 |
|------|------|------|------|
| `query` | string | 必填 | 搜索查询 |
| `search_depth` | string | "basic" | "basic" 或 "advanced" |
| `max_results` | number | 5 | 最大结果数 (1-10) |
| `include_answer` | boolean | false | 包含 AI 生成的答案 |
| `include_raw_content` | boolean | false | 包含原始内容 |
| `include_images` | boolean | false | 包含图片 |
| `time_range` | string | null | "day", "week", "month", "year" |
| `include_domains` | array | [] | 限定域名 |
| `exclude_domains` | array | [] | 排除域名 |

## 免费额度

- Free: 1,000 请求/月
- Starter: 10,000 请求/月
- Pro: 100,000+ 请求/月

详情：https://app.tavily.com/plans
