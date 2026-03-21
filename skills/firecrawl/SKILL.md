# Firecrawl Skill

网页爬取、抓取、搜索和地图发现。将任何网站转换为 LLM-ready 数据。

## 安装

1. 获取 API Key：https://www.firecrawl.dev/signin
2. 配置到 TOOLS.md 或环境变量

## 配置

### 方式 1：TOOLS.md（推荐）

在 `/root/.openclaw/workspace/TOOLS.md` 添加：

```markdown
### Firecrawl

- API Key: `fc-YOUR_API_KEY`
- Endpoint: `https://api.firecrawl.dev/v2`
```

### 方式 2：环境变量

```bash
export FIRECRAWL_API_KEY="fc-xxx"
```

## API 端点

| 端点 | 用途 |
|------|------|
| `/v2/scrape` | 抓取单个页面 |
| `/v2/crawl` | 爬取整个网站 |
| `/v2/search` | 搜索 + 抓取结果 |
| `/v2/map` | 发现网站所有 URL |
| `/v2/extract` | AI 提取结构化数据 |
| `/v2/browser` | 浏览器自动化 |

## 使用示例

### Scrape（抓取页面）

```javascript
const response = await axios.post(
  'https://api.firecrawl.dev/v2/scrape',
  {
    url: "https://example.com",
    formats: ["markdown"],
    onlyMainContent: true
  },
  {
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json'
    }
  }
);
```

### Crawl（爬取网站）

```javascript
const response = await axios.post(
  'https://api.firecrawl.dev/v2/crawl',
  {
    url: "https://example.com",
    limit: 20,
    maxDepth: 2,
    formats: ["markdown"]
  },
  {
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json'
    }
  }
);
```

### Search（搜索 + 抓取）

```javascript
const response = await axios.post(
  'https://api.firecrawl.dev/v2/search',
  {
    query: "AI news",
    limit: 5,
    formats: ["markdown"],
    scrapeOptions: { onlyMainContent: true }
  },
  {
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json'
    }
  }
);
```

### Map（发现 URL）

```javascript
const response = await axios.post(
  'https://api.firecrawl.dev/v2/map',
  {
    url: "https://example.com",
    limit: 100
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

### Scrape 参数

| 参数 | 类型 | 默认 | 说明 |
|------|------|------|------|
| `url` | string | 必填 | 目标 URL |
| `formats` | array | ["markdown"] | 输出格式 |
| `onlyMainContent` | boolean | true | 只抓取主要内容 |
| `includeTags` | array | [] | 包含特定标签 |
| `excludeTags` | array | [] | 排除特定标签 |
| `waitFor` | number | 0 | 等待毫秒数 |
| `timeout` | number | 30000 | 超时毫秒数 |

### Crawl 参数

| 参数 | 类型 | 默认 | 说明 |
|------|------|------|------|
| `url` | string | 必填 | 起始 URL |
| `limit` | number | 10 | 最大页面数 |
| `maxDepth` | number | 2 | 最大深度 |
| `allowBackwardLinks` | boolean | false | 允许向后链接 |
| `allowExternalLinks` | boolean | false | 允许外部链接 |

## 免费额度

- **Free**: 500 credits（一次性）
- **Hobby**: 3,000 credits/月
- **Standard**: 100,000 credits/月
- **Growth**: 500,000 credits/月

详情：https://www.firecrawl.dev/pricing

## 输出格式

支持多种格式：
- `markdown` - 清理后的 Markdown
- `html` - 原始 HTML
- `rawHtml` - 未处理 HTML
- `json` - 结构化 JSON
- `screenshot` - 页面截图
- `links` - 页面链接列表
