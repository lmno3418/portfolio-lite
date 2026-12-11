#!/bin/bash
# Run on the laptop every minute (systemd user timer). If the phone's web server is down or the
# sampler stopped updating stats.json, bring them back with `phone.sh start`. Does nothing when the phone is not on USB.
cd "$(dirname "$0")"
[[ $(adb get-state 2>/dev/null) == device ]] || exit 0
adb forward tcp:8080 tcp:8080 >/dev/null
U=http://localhost:8080/stats.json
t=$(curl -s -m 5 "$U" | grep -o '"t":[0-9]*' | cut -d: -f2)
# Compare with the phone's own Date header, so the laptop's clock does not matter.
now=$(curl -sI -m 5 "$U" | sed -n 's/^[Dd]ate: *//p' | tr -d '\r' | date -f - +%s 2>/dev/null)
if [[ -n $t && -n $now ]] && (( now - t/1000 < 30 )); then exit 0; fi
echo "$(date '+%F %T') down (t=${t:-none}), restarting"
timeout 120 ./phone.sh start 2>&1 | head -3
