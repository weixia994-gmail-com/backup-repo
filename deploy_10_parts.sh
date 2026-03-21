#!/bin/bash
set -e
HOST="tcp.ap-northeast-1.clawcloudrun.com"
USER="claw"
PASS="This-is-1-dog"
REMOTE_DIR="/home/claw/mv"

declare -A deployments=(
["01"]="31335|https://files.manuscdn.com/user_upload_by_module/session_file/310519663413579824/voXZSIQJvQwJUtET.zip|9a549d1c5e90fed78a5acc649fdbefbfb812e9e96b3316398b75faac2dc82d84"
["02"]="32676|https://files.manuscdn.com/user_upload_by_module/session_file/310519663413579824/NoNGTstCDXGmJSzx.zip|52f14ffc2af3a131766199e3dfae4f62f1f5b87008b9d140ce004991a49af877"
["03"]="33919|https://files.manuscdn.com/user_upload_by_module/session_file/310519663413579824/MCYumTjVJsJzQUuf.zip|eb73b91c535889bbecbaf1af801151aae999899288a0005b9ba0e33ec66ede7e"
["04"]="38265|https://files.manuscdn.com/user_upload_by_module/session_file/310519663413579824/janMLOnCqmYvRhOv.zip|4a70d53b1c1efe879b970cd6fabf7db64ddd41a73e5baa51831673ce0e38fa6f"
["05"]="42429|https://files.manuscdn.com/user_upload_by_module/session_file/310519663413579824/DlqmwrFdMxyZLBAI.zip|d4ea2062dc647b8606de181b38885364ecfd13e6961625263a734494889e579c"
["06"]="41979|https://files.manuscdn.com/user_upload_by_module/session_file/310519663413579824/MOojfVkztoyUpQKg.zip|381cf87b5c79731bd9802aff7d32d86be9a2a2b4b4a65db1bdc17470ab9c0306"
["07"]="40405|https://files.manuscdn.com/user_upload_by_module/session_file/310519663413579824/tOTiMHsPFujHiBBa.zip|190e5f9b0ef444f1c955227c91e44b55ee1d22f28287eed238867b78cb42111a"
["08"]="36923|https://files.manuscdn.com/user_upload_by_module/session_file/310519663413579824/pOCgSleXyJuuzrMP.zip|8aa81839c29fadb18288dbd1b769e1dc43ddb8d403ba749c546b6623271ab656"
["09"]="40873|https://files.manuscdn.com/user_upload_by_module/session_file/310519663413579824/ggVpEESdZmzoXedy.zip|3bcb8af2f4813f0b90a5d96c6d7e644fabe2b53b43fb01d29e6ac22d211d3629"
["10"]="31541|https://files.manuscdn.com/user_upload_by_module/session_file/310519663413579824/MwMYanjIshRNTKsI.zip|3c8146f209b1df28983fd25d475d8ce9b41b8f4503f2965ce98db47c7e9fd85c"
)

deploy_part() {
  local part=$1
  local config="${deployments[$part]}"
  IFS='|' read -r port url sha256 <<< "$config"
  local zip_file="/tmp/MelodyVibes_Part${part}.zip"

  echo "=== Part $part -> $port ==="
  curl -L --fail -o "$zip_file" "$url"
  echo "$sha256  $zip_file" | sha256sum -c -
  sshpass -p "$PASS" ssh -o StrictHostKeyChecking=no -p "$port" "$USER@$HOST" "mkdir -p $REMOTE_DIR /home/claw/pkg"
  sshpass -p "$PASS" scp -o StrictHostKeyChecking=no -P "$port" "$zip_file" "$USER@$HOST:/home/claw/pkg/part${part}.zip"
  sshpass -p "$PASS" ssh -o StrictHostKeyChecking=no -p "$port" "$USER@$HOST" "cd /home/claw/pkg && unzip -o part${part}.zip -d $REMOTE_DIR >/dev/null && rm -f part${part}.zip"
  sshpass -p "$PASS" ssh -o StrictHostKeyChecking=no -p "$port" "$USER@$HOST" "echo count:\$(find $REMOTE_DIR -type f -name '*.mp4' | wc -l); du -sh $REMOTE_DIR"
  rm -f "$zip_file"
}

for part in 01 02 03 04 05 06 07 08 09 10; do
  deploy_part "$part" || true
done
