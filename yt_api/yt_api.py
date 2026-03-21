from flask import Flask, jsonify, request, Response
from werkzeug.middleware.proxy_fix import ProxyFix
import subprocess
import json
import requests

app = Flask(__name__)
app.wsgi_app = ProxyFix(app.wsgi_app, x_proto=1, x_host=1)

YTDLP_FORMAT = "best[height<=720]"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36"

# A simple curated default list shown on the home page
DEFAULT_VIDEOS = [
    {
        "vod_id": "dQw4w9WgXcQ",
        "vod_name": "Rick Astley - Never Gonna Give You Up (Official Video)",
        "vod_pic": "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
        "vod_remarks": "YouTube",
    },
    {
        "vod_id": "9bZkp7q19f0",
        "vod_name": "PSY - GANGNAM STYLE(강남스타일) M/V",
        "vod_pic": "https://img.youtube.com/vi/9bZkp7q19f0/maxresdefault.jpg",
        "vod_remarks": "YouTube",
    },
]


def run_ytdlp_json(url: str, fmt: str = YTDLP_FORMAT):
    cmd = [
        "yt-dlp",
        "--dump-json",
        "--no-warnings",
        "--format",
        fmt,
        "--socket-timeout",
        "30",
        url,
    ]
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=90)
        if result.returncode == 0 and result.stdout.strip():
            return json.loads(result.stdout)
        return None
    except Exception as e:
        print(f"run_ytdlp_json error: {e}")
        return None


def get_stream_url(url: str, fmt: str = YTDLP_FORMAT):
    cmd = [
        "yt-dlp",
        "-f",
        fmt,
        "--get-url",
        "--no-warnings",
        "--socket-timeout",
        "30",
        url,
    ]
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=90)
        if result.returncode == 0 and result.stdout.strip():
            return result.stdout.strip().splitlines()[0].strip()
        return None
    except Exception as e:
        print(f"get_stream_url error: {e}")
        return None


def base_url() -> str:
    proto = request.headers.get("X-Forwarded-Proto", request.scheme)
    host = request.headers.get("X-Forwarded-Host", request.host)
    return f"{proto}://{host}/"


def mac_ok(list_data, page=1, pagecount=1, limit=20, total=None):
    if total is None:
        total = len(list_data)
    return {
        "code": 1,
        "msg": "ok",
        "page": page,
        "pagecount": pagecount,
        "limit": limit,
        "total": total,
        "list": list_data,
    }


@app.route("/")
def root():
    # Friendly landing for manual browser tests
    return jsonify({
        "service": "yt-api",
        "status": "ok",
        "hint": "Use /yt/api as the OK影视 api base. Examples: /yt/api?ac=list , /yt/api?ac=videolist&t=1&pg=1 , /yt/api?ac=detail&ids=dQw4w9WgXcQ",
    })


@app.route("/yt/health")
def health():
    return jsonify({"status": "ok", "service": "yt-api"})


@app.route("/yt/stream/<video_id>")
def stream(video_id):
    """Proxy the actual video bytes so the client never touches googlevideo.com directly.

    Supports Range requests (required by many players).
    """
    youtube_url = f"https://www.youtube.com/watch?v={video_id}"
    upstream = get_stream_url(youtube_url)
    if not upstream:
        return jsonify({"code": 0, "msg": "Failed to resolve stream URL"}), 502

    headers = {
        "User-Agent": UA,
        "Accept": "*/*",
        "Connection": "keep-alive",
    }
    rng = request.headers.get("Range")
    if rng:
        headers["Range"] = rng

    try:
        r = requests.get(upstream, headers=headers, stream=True, allow_redirects=True, timeout=30)
    except Exception as e:
        return jsonify({"code": 0, "msg": f"Upstream fetch failed: {e}"}), 502

    def generate():
        try:
            for chunk in r.iter_content(chunk_size=1024 * 256):
                if chunk:
                    yield chunk
        finally:
            r.close()

    resp = Response(generate(), status=r.status_code)
    passthrough = [
        "Content-Type",
        "Content-Length",
        "Content-Range",
        "Accept-Ranges",
        "Last-Modified",
        "ETag",
    ]
    for h in passthrough:
        if h in r.headers:
            resp.headers[h] = r.headers[h]

    resp.headers["Cache-Control"] = "no-store"
    return resp


@app.route("/yt/api")
def api():
    """AppleCMS/MacCMS style API compatible with many apps (type=4).

    Common requests:
    - ?ac=list  (types)
    - ?ac=videolist&t=1&pg=1 (list videos)
    - ?ac=detail&ids=xxx
    - ?ac=search&wd=keyword

    Some apps omit ac but pass wd/ids; we handle that too.
    """

    args = request.args
    ac = args.get("ac")

    # Heuristics when 'ac' is missing
    if not ac:
        if args.get("ids"):
            ac = "detail"
        elif args.get("wd"):
            ac = "search"
        else:
            ac = "list"

    # 0) filter=true (some apps request filters first)
    if args.get("filter") == "true" or ac in ("filter", "filters"):
        return jsonify({
            "code": 1,
            "msg": "ok",
            "class": [{"type_id": 1, "type_name": "YouTube"}],
            "filters": {},
        })

    # 1) list types
    if ac == "list":
        # Different apps expect either `class` or `list` for categories; return both.
        types = [{"type_id": 1, "type_name": "YouTube"}]
        return jsonify({"code": 1, "msg": "ok", "class": types, "list": types})

    # 2) videolist (category listing)
    if ac in ("videolist", "video"):
        # Minimal listing: return curated defaults for type_id=1
        pg = int(args.get("pg", "1") or "1")
        t = args.get("t", "1")
        if str(t) != "1":
            return jsonify(mac_ok([], page=pg, pagecount=1, limit=20, total=0))
        # Only provide defaults on first page
        items = DEFAULT_VIDEOS if pg == 1 else []
        resp = mac_ok(items, page=pg, pagecount=1, limit=20, total=len(items))
        # Some clients also accept `class` as the list field
        resp["class"] = resp.get("list", [])
        return jsonify(resp)

    # 3) detail
    if ac == "detail":
        ids = args.get("ids", "")

        # Some OK影视 builds use `ac=detail&t=1&pg=1` as a *list* request (no ids).
        if not ids:
            pg = int(args.get("pg", "1") or "1")
            t = args.get("t", "1")
            if str(t) != "1":
                return jsonify(mac_ok([], page=pg, pagecount=1, limit=20, total=0))
            items = DEFAULT_VIDEOS if pg == 1 else []
            resp = mac_ok(items, page=pg, pagecount=1, limit=20, total=len(items))
            resp["class"] = resp.get("list", [])
            return jsonify(resp)

        out = []
        for video_id in ids.split(",")[:10]:
            video_id = video_id.strip()
            if not video_id:
                continue

            url = f"https://www.youtube.com/watch?v={video_id}"
            info = run_ytdlp_json(url)
            if not info:
                continue

            play = f"{base_url()}yt/stream/{video_id}"
            out.append(
                {
                    "vod_id": video_id,
                    "vod_name": info.get("title", "Unknown"),
                    "vod_pic": info.get("thumbnail", ""),
                    "vod_remarks": "YouTube",
                    "vod_play_from": "YouTube",
                    "vod_play_url": f"{video_id}${play}",
                    "vod_content": (info.get("description", "") or "")[:500],
                }
            )

        return jsonify({"code": 1, "msg": "ok", "list": out})

    # 4) search
    if ac == "search":
        wd = args.get("wd", "")
        if not wd:
            return jsonify(mac_ok([], page=1, pagecount=1, limit=20, total=0))

        cmd = [
            "yt-dlp",
            "--dump-json",
            "--no-warnings",
            f"ytsearch10:{wd}",
            "--format",
            YTDLP_FORMAT,
        ]
        try:
            result = subprocess.run(cmd, capture_output=True, text=True, timeout=90)
            videos = []
            for line in result.stdout.strip().split("\n"):
                if not line:
                    continue
                try:
                    info = json.loads(line)
                except Exception:
                    continue
                videos.append(
                    {
                        "vod_id": info.get("id", ""),
                        "vod_name": info.get("title", "Unknown"),
                        "vod_pic": info.get("thumbnail", ""),
                        "vod_remarks": "YouTube",
                    }
                )
            return jsonify(mac_ok(videos, page=1, pagecount=1, limit=10, total=len(videos)))
        except Exception as e:
            return jsonify({"code": 0, "msg": f"search failed: {e}", "list": []})

    # unknown
    return jsonify({"code": 1, "msg": "ok", "list": []})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8081, debug=False)
