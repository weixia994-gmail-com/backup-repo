/**
 * Tavily Search Tool for OpenClaw
 * 
 * 实时网络搜索、网页提取、爬取和研究任务
 * 
 * 配置：
 * 1. 在 TOOLS.md 添加：TAVILY_API_KEY=tvly-xxx
 * 2. 或设置环境变量：export TAVILY_API_KEY="tvly-xxx"
 */

import axios from 'axios';

const TAVILY_API_KEY = process.env.TAVILY_API_KEY || '';
const TAVILY_BASE = 'https://api.tavily.com';

/**
 * 从 TOOLS.md 读取 API Key
 */
function readToolsConfig(): { apiKey: string } {
  try {
    const fs = require('fs');
    const toolsPath = '/root/.openclaw/workspace/TOOLS.md';
    const content = fs.readFileSync(toolsPath, 'utf8');
    const match = content.match(/TAVILY_API_KEY[=:]\s*`?tvly-[A-Za-z0-9_-]+`?/i);
    if (match) {
      const key = match[0].match(/tvly-[A-Za-z0-9_-]+/i)?.[0] || '';
      if (key) return { apiKey: key };
    }
  } catch {}
  return { apiKey: process.env.TAVILY_API_KEY || '' };
}

/**
 * Tavily 搜索
 * @param query 搜索查询
 * @param options 可选参数
 */
export async function tavilySearch(
  query: string,
  options?: {
    searchDepth?: 'basic' | 'advanced';
    maxResults?: number;
    includeAnswer?: boolean;
    includeRawContent?: boolean;
    includeImages?: boolean;
    timeRange?: 'day' | 'week' | 'month' | 'year';
    includeDomains?: string[];
    excludeDomains?: string[];
  }
) {
  const { apiKey } = readToolsConfig();
  if (!apiKey) {
    throw new Error('Tavily API Key 未配置。在 TOOLS.md 添加 TAVILY_API_KEY=tvly-xxx 或设置环境变量');
  }

  const payload: Record<string, any> = {
    query,
    search_depth: options?.searchDepth || 'basic',
    max_results: options?.maxResults || 5,
    include_answer: options?.includeAnswer ?? true,
    include_raw_content: options?.includeRawContent ?? false,
    include_images: options?.includeImages ?? false,
  };

  if (options?.timeRange) payload.time_range = options.timeRange;
  if (options?.includeDomains?.length) payload.include_domains = options.includeDomains;
  if (options?.excludeDomains?.length) payload.exclude_domains = options.excludeDomains;

  const response = await axios.post(
    `${TAVILY_BASE}/search`,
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
 * 提取网页内容
 * @param urls 单个或多个 URL
 * @param query 提取查询（可选）
 */
export async function tavilyExtract(
  urls: string | string[],
  query?: string
) {
  const { apiKey } = readToolsConfig();
  if (!apiKey) {
    throw new Error('Tavily API Key 未配置');
  }

  const payload: Record<string, any> = {
    urls: Array.isArray(urls) ? urls : [urls],
    format: 'markdown',
  };

  if (query) payload.query = query;

  const response = await axios.post(
    `${TAVILY_BASE}/extract`,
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
 * 爬取网站
 * @param url 网站 URL
 * @param options 爬取选项
 */
export async function tavilyCrawl(
  url: string,
  options?: {
    instructions?: string;
    maxDepth?: number;
    limit?: number;
  }
) {
  const { apiKey } = readToolsConfig();
  if (!apiKey) {
    throw new Error('Tavily API Key 未配置');
  }

  const payload: Record<string, any> = {
    url,
    instructions: options?.instructions || '',
    max_depth: options?.maxDepth || 1,
    limit: options?.limit || 20,
    format: 'markdown',
  };

  const response = await axios.post(
    `${TAVILY_BASE}/crawl`,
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
 * 创建研究任务
 * @param input 研究问题
 */
export async function tavilyResearch(input: string) {
  const { apiKey } = readToolsConfig();
  if (!apiKey) {
    throw new Error('Tavily API Key 未配置');
  }

  const response = await axios.post(
    `${TAVILY_BASE}/research`,
    {
      input,
      model: 'auto',
      stream: false,
    },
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
  tavilySearch,
  tavilyExtract,
  tavilyCrawl,
  tavilyResearch,
};

export default tools;
