#!/data/data/com.termux/files/usr/bin/bash
# Runs on the phone. Every INTERVAL seconds it writes one JSON snapshot of the phone's counters to
# ~/site/stats.json. Visitors only ever read that file (httpd serves it like any other file), so the
# work done here does not depend on how many people look at the page. The browser turns the counters
# into rates and charts. Deliberately no SSH status, IP, voltage or anything personal in here.
PATH=/data/data/com.termux/files/usr/bin:$PATH
OUT=${1:-$HOME/site/stats.json}
INTERVAL=${2:-2}
B=/sys/class/power_supply/battery

while :; do
  read -r _ cu cn cs ci cw cq csq _ < /proc/stat
  read -r up _ < /proc/uptime
  read -r l1 l5 l15 _ < /proc/loadavg
  while IFS=': ' read -r name rx _ _ _ _ _ _ _ tx _; do [ "$name" = wlan0 ] && break; done < /proc/net/dev
  read -r bs bt bf < <(stat -f -c '%S %b %f' /data)   # block size, blocks, free blocks
  read -r bcap < $B/capacity; read -r btemp < $B/temp; read -r bstat < $B/status
  read -r ctemp < /sys/class/thermal/thermal_zone0/temp
  read -r cfreq < /sys/devices/system/cpu/cpu0/cpufreq/scaling_cur_freq
  read -r cores < /sys/devices/system/cpu/online
  mem=
  while read -r k v _; do case $k in
    MemTotal:|MemAvailable:|SwapTotal:|SwapFree:) k=${k%:}; mem="$mem\"${k,,}\":$v,";; esac
  done < /proc/meminfo
  pid=$(pgrep -f '^busybox [h]ttpd -p 8080'); pid=${pid%%$'\n'*}
  rss=0
  if [ -n "$pid" ]; then while read -r k v _; do [ "$k" = VmRSS: ] && rss=$v && break; done < /proc/$pid/status; fi
  now=${EPOCHREALTIME/./}
  printf '{"t":%s,"up":%s,"load":[%s,%s,%s],"cpu":[%s,%s,%s,%s,%s,%s,%s],"cores":"%s","mhz":%s,%s"disk":[%s,%s],"bat":{"pct":%s,"temp":%s,"status":"%s"},"cpu_temp":%s,"net":{"rx":%s,"tx":%s},"httpd_rss":%s}\n' \
    "$((now/1000))" "${up%.*}" "$l1" "$l5" "$l15" "$cu" "$cn" "$cs" "$ci" "$cw" "$cq" "$csq" "$cores" "$((${cfreq:-0}/1000))" "$mem" \
    "$((bt*bs/1024))" "$(((bt-bf)*bs/1024))" "${bcap:-0}" "${btemp:-0}" "$bstat" "${ctemp:-0}" "${rx:-0}" "${tx:-0}" "$rss" > "$OUT.tmp" && mv "$OUT.tmp" "$OUT"
  sleep "$INTERVAL"
done
