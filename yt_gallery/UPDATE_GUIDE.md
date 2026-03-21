# YouTube Gallery 更新指南

## 快速更新流程

### 1. 连接到 Sealos 服务器
```bash
sshpass -p 'This-is-1-dog' ssh -o StrictHostKeyChecking=no -p 34000 claw@tcp.usw-1.sealos.app
```

### 2. 检查视频列表
```bash
cat /var/tmp/yt10/urls.txt
# 或者查看当前 HTML 中的视频数量
grep -c '"id":' /var/tmp/yt_gallery/index.html
```

### 3. 下载最新的 index.html 到本地
```bash
# 在本地机器执行（Windows 可用 Git Bash 或 WSL）
sshpass -p 'This-is-1-dog' scp -o StrictHostKeyChecking=no -P 34000 \
  claw@tcp.usw-1.sealos.app:/var/tmp/yt_gallery/index.html \
  ./yt_gallery/index.html
```

### 4. 验证更新
打开 `index.html` 检查：
- 视频数量是否正确
- 新歌曲标题是否显示
- 缩略图是否清晰（maxresdefault.jpg）

---

## 自动化更新脚本（可选）

如果需要在 Windows 上自动更新，保存为 `update_gallery.bat`：

```batch
@echo off
echo Updating YouTube Gallery from Sealos...
sshpass -p "This-is-1-dog" scp -o StrictHostKeyChecking=no -P 34000 ^
  claw@tcp.usw-1.sealos.app:/var/tmp/yt_gallery/index.html ^
  yt_gallery\index.html
echo Update complete!
pause
```

---

## 视频元数据结构

每个视频在 HTML 中的格式：
```javascript
{
    "id": "VIDEO_ID",
    "url": "https://www.youtube.com/watch?v=VIDEO_ID",
    "title": "歌曲标题 - 艺术家"
}
```

---

## 设计特性

- **背景**: `#0f0f0f` (暗黑主题)
- **强调色**: `#bb86fc` (霓虹紫)
- **缩略图**: `maxresdefault.jpg` (1280×720)
- **网格**: 桌面 4 列 / 平板 3 列 / 手机 2 列
- **悬停效果**: scale 1.05x + 紫色阴影
- **搜索**: 顶部固定毛玻璃搜索栏

---

## 常见问题

### 缩略图模糊？
检查是否使用了 `maxresdefault.jpg` 而不是 `default.jpg`

### 视频数量不对？
对比 Sealos 上的 `/var/tmp/yt_gallery/index.html` 和本地文件

### 新视频没显示？
确保 Sealos 上的文件已更新，然后重新 SCP 下载

---

**最后更新**: 2026-03-13 | **视频总数**: 39 首
