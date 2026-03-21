/**
 * Firecrawl Tool for OpenClaw
 * 
 * 网页爬取、抓取、搜索和地图发现
 * 
 * 配置：
 * 1. 在 TOOLS.md 添加：FIRECRAWL_API_KEY=fc-xxx
 * 2. 或设置环境变量：export FIRECRAWL_API_KEY="fc-xxx"
 */

import axios from 'axios';

const FIRECRAWL_API_KEY = process.env.FIRECRAWL_API_KEY || '';
const FIRECRAWL_BASE = 'https://api.firecrawl.dev/v2';

/**
 * 从 TOOLS.md 读取 API Key
 */
function readToolsConfig(): { apiKey: string } {
  try {
    const fs = require('fs');
    const toolsPath = '/root/.openclaw/workspace/TOOLS.md';
    const content = fs.readFileSync(toolsPath, 'utf8');
    const match = content.match(/FIRECRAWL_API_KEY[=:]\s*`?fc-[A-Za-z0-9_-]+`?/i);
    if (match) {
      const key = match[0].match(/fc-[A-Za-z0-9_-]+/i)?.[0] || '';
      if (key) return { apiKey: key };
    }
  } catch {}
  return { apiKey: process.env.FIRECRAWL_API_KEY || '' };
}

/**
 * 抓取单个页面
 * @param url 目标 URL
 * @param options 可选参数
 */
export async function firecrawlScrape(
  url: string,
  options?: {
    formats?: string[];
    onlyMainContent?: boolean;
    includeTags?: string[];
    excludeTags?: string[];
    waitFor?: number;
    timeout?: number;
  }
) {
  const { apiKey } = readToolsConfig();
  if (!apiKey) {
    throw new Error('Firecrawl API Key 未配置。在 TOOLS.md 添加 FIRECRAWL_API_KEY=fc-xxx 或设置环境变量');
  }

  const payload: Record<string, any> = {
    url,
    formats: options?.formats || ['markdown'],
    onlyMainContent: options?.onlyMainContent ?? true,
  };

  if (options?.includeTags?.length) payload.includeTags = options.includeTags;
  if (options?.excludeTags?.length) payload.excludeTags = options.excludeTags;
  if (options?.waitFor) payload.waitFor = options.waitFor;
  if (options?.timeout) payload.timeout = options.timeout;

  const response = await axios.post(
    `${FIRECRAWL_BASE}/scrape`,
    payload,
    {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: options?.timeout || 30000,
    }
  );

  return response.data;
}

/**
 * 爬取整个网站
 * @param url 起始 URL
 * @param options 爬取选项
 */
export async function firecrawlCrawl(
  url: string,
  options?: {
    limit?: number;
    maxDepth?: number;
    allowBackwardLinks?: boolean;
    allowExternalLinks?: boolean;
    formats?: string[];
  }
) {
  const { apiKey } = readToolsConfig();
  if (!apiKey) {
    throw new Error('Firecrawl API Key 未配置');
  }

  const payload: Record<string, any> = {
    url,
    limit: options?.limit || 10,
    maxDepth: options?.maxDepth || 2,
    formats: options?.formats || ['markdown'],
  };

  if (options?.allowBackwardLinks !== undefined) payload.allowBackwardLinks = options.allowBackwardLinks;
  if (options?.allowExternalLinks !== undefined) payload.allowExternalLinks = options.allowExternalLinks;

  const response = await axios.post(
    `${FIRECRAWL_BASE}/crawl`,
    payload,
    {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 120000,
    }
  );

  return response.data;
}

/**
 * 搜索 + 抓取结果
 * @param query 搜索查询
 * @param options 搜索选项
 */
export async function firecrawlSearch(
  query: string,
  options?: {
    limit?: number;
    formats?: string[];
    scrapeOptions?: Record<string, any>;
  }
) {
  const { apiKey } = readToolsConfig();
  if (!apiKey) {
    throw new Error('Firecrawl API Key 未配置');
  }

  const payload: Record<string, any> = {
    query,
    limit: options?.limit || 5,
    formats: options?.formats || ['markdown'],
    scrapeOptions: options?.scrapeOptions || { onlyMainContent: true },
  };

  const response = await axios.post(
    `${FIRECRAWL_BASE}/search`,
    payload,
    {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 60000,
    }
  );

  return response.data;
}

/**
 * 发现网站所有 URL
 * @param url 网站 URL
 * @param options 选项
 */
export async function firecrawlMap(
  url: string,
  options?: {
    limit?: number;
    includeSubdomains?: boolean;
  }
) {
  const { apiKey } = readToolsConfig();
  if (!apiKey) {
    throw new Error('Firecrawl API Key 未配置');
  }

  const payload: Record<string, any> = {
    url,
    limit: options?.limit || 100,
  };

  if (options?.includeSubdomains !== undefined) payload.includeSubdomains = options.includeSubdomains;

  const response = await axios.post(
    `${FIRECRAWL_BASE}/map`,
    payload,
    {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    }
  );

  return response.data;
}

/**
 * AI 提取结构化数据
 * @param url 目标 URL
 * @param prompt 提取指令
 * @param options 选项
 */
export async function firecrawlExtract(
  url: string,
  prompt: string,
  options?: {
    schema?: Record<string, any>;
  }
) {
  const { apiKey } = readToolsConfig();
  if (!apiKey) {
    throw new Error('Firecrawl API Key 未配置');
  }

  const payload: Record<string, any> = {
    urls: [url],
    prompt,
  };

  if (options?.schema) payload.schema = options.schema;

  const response = await axios.post(
    `${FIRECRAWL_BASE}/extract`,
    payload,
    {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 90000,
    }
  );

  return response.data;
}

// 导出给 OpenClaw 工具系统
export const tools = {
  firecrawlScrape,
  firecrawlCrawl,
  firecrawlSearch,
  firecrawlMap,
  firecrawlExtract,
};

export default tools;
