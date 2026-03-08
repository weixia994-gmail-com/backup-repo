---
name: youtube-batch-processor
description: 批量下载 YouTube 视频为 1080p MP4，按序号重命名，实时同步到指定目录并生成 manifest.csv。支持数据分析与可视化。
---

# YouTube 批量处理器 (YouTube Batch Processor)

本技能用于高效地从 YouTube 批量下载视频。它针对 YouTube 的流媒体限制进行了优化，通过集成 Node.js 运行时解决 JS Challenge，确保 1080p 高清视频的稳定下载与合并。

## 功能特性

1. **高清下载**：强制 1080p MP4 格式，自动合并音视频。
2. **批量处理**：支持从文本文件或链接清单批量下载。
3. **实时同步**：下载完成即刻移动到目标目录，不等待全部任务结束。
4. **清单追踪**：自动生成包含 `slug`, `title`, `file`, `sizeBytes`, `url` 的 `manifest.csv`。
5. **数据分析**：内置脚本对视频大小分布进行统计和可视化。

## 准备工作

在使用此技能前，请确保环境中已安装以下组件：
- **yt-dlp**: 最新版本 (`pip install -U yt-dlp`)
- **Node.js**: 用于解决 JS Challenge (`sudo apt install nodejs`)
- **浏览器 Cookie**: 必须在浏览器中登录 YouTube，并确保 `yt-dlp` 能访问其数据目录。

## 核心工作流

### 1. 批量下载与同步

使用 `/home/ubuntu/skills/youtube-batch-processor/scripts/batch_download.py` 执行任务。

**关键参数：**
- `--urls`: 包含 YouTube 链接的文本文件路径。
- `--target-dir`: 最终存放视频的稳定目录（如 `/home/claw/media/mv`）。
- `--manifest`: 导出的 CSV 清单路径。
- `--failed`: 失败链接记录文件。

**执行示例：**
```bash
python3 /home/ubuntu/skills/youtube-batch-processor/scripts/batch_download.py \
  --urls /home/ubuntu/urls.txt \
  --target-dir /home/claw/media/mv \
  --manifest /home/ubuntu/manifest.csv
```

### 2. 数据分析与可视化

下载完成后，使用 `/home/ubuntu/skills/youtube-batch-processor/scripts/analyze_manifest.py` 分析 `manifest.csv`。

**执行示例：**
```bash
python3 /home/ubuntu/skills/youtube-batch-processor/scripts/analyze_manifest.py \
  --manifest /home/ubuntu/manifest.csv \
  --output /home/ubuntu/analysis_results
```

## 常见问题处理 (Troubleshooting)

- **权限错误 (Permission Denied)**：如果同步到系统目录失败，请确保使用 `sudo chown -R ubuntu:ubuntu <target_dir>` 修改权限。
- **无格式可用 (No formats available)**：通常是因为缺少 Node.js 运行时或 Cookie 失效。请检查 `--js-runtimes` 参数并确保已登录 YouTube。
- **登录要求 (Login Required)**：请让用户接管浏览器完成 YouTube 登录，然后重新运行。

## 资源清单

- **脚本**: `scripts/batch_download.py`, `scripts/analyze_manifest.py`
- **参考**: `references/api_reference.md`
- **模板**: `templates/example_template.txt`
