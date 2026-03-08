#!/usr/bin/env python3
import subprocess
import os
import sys
import time
import csv
import argparse

def run_batch(urls_file, download_dir, target_dir, cookie_path, node_path, manifest_path, failed_path):
    os.makedirs(download_dir, exist_ok=True)
    os.makedirs(target_dir, exist_ok=True)
    
    # Initialize manifest
    if not os.path.exists(manifest_path):
        with open(manifest_path, 'w', newline='') as f:
            writer = csv.writer(f)
            writer.writerow(['slug', 'title', 'file', 'sizeBytes', 'url'])

    # Read URLs
    with open(urls_file, 'r') as f:
        urls = [line.strip() for line in f if line.strip()]

    for i, url in enumerate(urls, 1):
        # Extract ID
        ytid = url.split('v=')[-1].split('&')[0]
        filename = f"mv-{i:04d}-{ytid}.mp4"
        target_path = os.path.join(target_dir, filename)
        
        if os.path.exists(target_path):
            print(f"[SKIP] {ytid} already exists")
            continue

        print(f"[DL] {i}/{len(urls)}: {ytid}...")
        tmp_output = os.path.join(download_dir, f"{ytid}.%(ext)s")
        cmd = [
            "python3", "-m", "yt_dlp",
            "--cookies-from-browser", f"chromium:{cookie_path}",
            "--js-runtimes", f"node:{node_path}",
            "-f", "bv*[height<=1080][ext=mp4]+ba[ext=m4a]/bv*[height<=1080]+ba/b[height<=1080]",
            "-S", "res:1080,ext:mp4:m4a",
            "--merge-output-format", "mp4",
            "--concurrent-fragments", "4",
            "-o", tmp_output,
            "--no-playlist",
            url
        ]
        
        try:
            subprocess.run(cmd, capture_output=True, text=True, timeout=900)
            downloaded_file = os.path.join(download_dir, f"{ytid}.mp4")
            if os.path.exists(downloaded_file):
                size = os.path.getsize(downloaded_file)
                os.rename(downloaded_file, target_path)
                with open(manifest_path, 'a', newline='') as mf:
                    writer = csv.writer(mf)
                    writer.writerow([f"mv-{i:04d}", "Unknown Title", filename, size, url])
                print(f"[OK] {ytid} synced")
            else:
                with open(failed_path, 'a') as ff:
                    ff.write(f"{url}\n")
                print(f"[FAIL] {ytid}")
        except Exception as e:
            print(f"[ERR] {ytid}: {e}")
            with open(failed_path, 'a') as ff:
                ff.write(f"{url}\n")
        
        time.sleep(1)

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--urls", required=True)
    parser.add_argument("--dl-dir", default="/home/ubuntu/downloads")
    parser.add_argument("--target-dir", required=True)
    parser.add_argument("--cookies", default="/home/ubuntu/.browser_data_dir")
    parser.add_argument("--node", default="/usr/local/bin/node")
    parser.add_argument("--manifest", default="/home/ubuntu/manifest.csv")
    parser.add_argument("--failed", default="/home/ubuntu/failed.txt")
    args = parser.parse_args()
    
    run_batch(args.urls, args.dl_dir, args.target_dir, args.cookies, args.node, args.manifest, args.failed)
