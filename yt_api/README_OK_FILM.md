# YouTube API 代理服务 - OK 影视配置指南

## ✅ 服务状态

- **部署位置**: Sealos 服务器 (`tcp.usw-1.sealos.app:34000`)
- **服务端口**: `8081`
- **运行状态**: ✅ 正常
- **yt-dlp 版本**: 2026.03.13

---

## 📺 OK 影视配置

在 OK 影视的「自定义源」或「配置源」中添加以下配置：

### 配置 1：直接 API 源

```json
{
  "key": "Sealos_YouTube",
  "name": "Sealos YouTube",
  "type": 4,
  "api": "http://47.251.68.163:8081/yt/api",
  "style": {
    "type": "rect",
    "ratio": 1.33
  },
  "searchable": 1,
  "changeable": 1
}
```

### 配置 2：通过 Sealos TCP 隧道（推荐）

如果你的 Sealos 有 TCP 隧道域名，使用：

```json
{
  "key": "Sealos_YouTube",
  "name": "Sealos YouTube",
  "type": 4,
  "api": "http://tcp.usw-1.sealos.app:34331/yt/api",
  "style": {
    "type": "rect",
    "ratio": 1.33
  },
  "searchable": 1,
  "changeable": 1
}
```

---

## 🔍 API 接口说明

### 1. 获取视频详情
```
GET /yt/api?ac=detail&ids=VIDEO_ID

示例：
/yt/api?ac=detail&ids=dQw4w9WgXcQ
/yt/api?ac=detail&ids=dQw4w9WgXcQ,9bZkp7q19f0
```

返回：
```json
[{
  "vod_id": "dQw4w9WgXcQ",
  "vod_name": "Rick Astley - Never Gonna Give You Up",
  "vod_pic": "https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
  "vod_play_from": "YouTube@@Sealos",
  "vod_play_url": "dQw4w9WgXcQ$https://..."
}]
```

### 2. 搜索视频
```
GET /yt/api?ac=search&wd=搜索关键词

示例：
/yt/api?ac=search&wd=Rick+Astley
```

### 3. 健康检查
```
GET /yt/health

返回：{"status":"ok","service":"yt-api"}
```

---

## 🛠️ 服务管理

### 查看服务状态
```bash
sshpass -p 'This-is-1-dog' ssh -p 34000 claw@tcp.usw-1.sealos.app \
  "ps aux | grep yt_api | grep -v grep"
```

### 查看日志
```bash
sshpass -p 'This-is-1-dog' ssh -p 34000 claw@tcp.usw-1.sealos.app \
  "tail -50 /var/tmp/yt_api/yt_api.log"
```

### 重启服务
```bash
sshpass -p 'This-is-1-dog' ssh -p 34000 claw@tcp.usw-1.sealos.app \
  "pkill -f 'python3 yt_api.py'; sleep 2; cd /var/tmp/yt_api && nohup python3 yt_api.py > yt_api.log 2>&1 &"
```

### 更新 yt-dlp
```bash
sshpass -p 'This-is-1-dog' ssh -p 34000 claw@tcp.usw-1.sealos.app \
  "sudo curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp && sudo chmod a+rx /usr/local/bin/yt-dlp"
```

---

## ⚠️ 注意事项

1. **视频流时效性**: YouTube 返回的流地址有有效期（通常 6 小时），过期需重新获取
2. **并发限制**: 建议同时请求不超过 10 个视频
3. **防火墙**: 确保 Sealos 的 8081 端口对外网开放
4. **代理**: Sealos 服务器可能需要配置代理才能访问 YouTube

---

## 🎯 测试方法

### 1. 测试 API 连通性
```bash
curl http://47.251.68.163:8081/yt/health
```

### 2. 测试获取视频
```bash
curl "http://47.251.68.163:8081/yt/api?ac=detail&ids=dQw4w9WgXcQ"
```

### 3. 测试搜索
```bash
curl "http://47.251.68.163:8081/yt/api?ac=search&wd=Rick+Astley"
```

---

## 📝 故障排查

### 问题 1：API 返回空数组 `[]`
- 检查 yt-dlp 是否正常工作
- 检查服务器是否能访问 YouTube
- 查看日志：`tail /var/tmp/yt_api/yt_api.log`

### 问题 2：连接超时
- 检查防火墙是否开放 8081 端口
- 检查 Sealos TCP 隧道是否配置正确
- 尝试使用公网 IP 直接访问

### 问题 3：视频播放失败
- 视频流地址可能已过期，刷新页面重新获取
- 检查客户端网络是否能访问 Google 视频服务器

---

**部署时间**: 2026-03-14  
**服务版本**: v1.0  
**维护**: Boss
