#!/usr/bin/env python3
import sys
import json

try:
    from paddleocr import PaddleOCR
except Exception as e:
    print(json.dumps({"ok": False, "error": f"import_failed:{e}"}, ensure_ascii=False))
    sys.exit(2)

if len(sys.argv) < 2:
    print(json.dumps({"ok": False, "error": "missing_image"}, ensure_ascii=False))
    sys.exit(1)

img = sys.argv[1]

try:
    ocr = PaddleOCR(use_angle_cls=True, lang='ch', show_log=False)
    result = ocr.ocr(img, cls=True)
    lines = []
    for block in (result or []):
        if not block:
            continue
        for item in block:
            if not item or len(item) < 2:
                continue
            txt = item[1][0] if item[1] else ""
            if txt:
                lines.append(txt)
    text = "\n".join(lines)
    print(json.dumps({"ok": True, "text": text}, ensure_ascii=False))
except Exception as e:
    print(json.dumps({"ok": False, "error": str(e)}, ensure_ascii=False))
    sys.exit(3)
