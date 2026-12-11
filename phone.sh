#!/bin/bash
# Run on the laptop. Talks to the Vivo phone through `vivo` (~/.local/bin/vivo).
#   ./phone.sh deploy   copy site/ to the phone's ~/site, the scripts to ~/ and the boot script (restart to use a new sampler)
#   ./phone.sh start    busybox httpd on port 8080 + the stats sampler (writes ~/site/stats.json every 5 s)
#   ./phone.sh stop     stop both
#   ./phone.sh status   is it running, and where to open it
set -euo pipefail
cd "$(dirname "$0")"
PORT=8080
# Anchored on "busybox", so it can't match the remote bash -c whose command line contains this text.
MATCH="^busybox [h]ttpd -p $PORT"
# Matches the sampler's own command line ("bash /path/stats-sampler.sh", nothing after it), not the remote shell that holds this text.
SAMPLER='bash /[^ ]*stats-sampler\.sh$'

urls() {
  if [[ $(adb get-state 2>/dev/null) == device ]]; then
    adb forward tcp:$PORT tcp:$PORT >/dev/null
    echo "USB:  http://localhost:$PORT"
  fi
  local ip
  ip=$(vivo "ip -4 -o addr show wlan0 2>/dev/null | awk '{print \$4}' | cut -d/ -f1")
  [[ -n $ip ]] && echo "WiFi: http://$ip:$PORT (only if the hotspot lets devices talk to each other)"
  return 0
}

case "${1:-}" in
  deploy)
    # Keep the folder itself: a running httpd holds it open and would 404 if it were recreated.
    # stats.json is the sampler's output, so keep it.
    tar -C site -cz . | vivo 'mkdir -p ~/site && find ~/site -mindepth 1 ! -name "stats.json*" -delete && tar -xz -C ~/site &&
      printf "E404:$HOME/site/404.html\n.webp:image/webp\n.pdf:application/pdf\n" > ~/httpd.conf && du -sh ~/site'
    # New inode via mv: a running bash reads its script lazily and must not see it change in place.
    vivo 'cat > ~/stats-sampler.sh.new && chmod +x ~/stats-sampler.sh.new && mv ~/stats-sampler.sh.new ~/stats-sampler.sh' < stats-sampler.sh
    vivo 'cat > ~/start-site.sh && chmod +x ~/start-site.sh' < start-site.sh
    # Termux:Boot runs this at phone boot, so the site comes back after a restart.
    vivo 'mkdir -p ~/.termux/boot && printf "#!/data/data/com.termux/files/usr/bin/sh\ntermux-wake-lock\npgrep -x sshd >/dev/null || sshd\n~/start-site.sh\n" > ~/.termux/boot/start-portfolio && chmod +x ~/.termux/boot/start-portfolio'
    ;;
  start)
    vivo '~/start-site.sh'
    echo "running"; urls
    ;;
  stop)
    vivo "pkill -f '$SAMPLER'; pkill -f '$MATCH' && echo stopped || echo 'was not running'"
    ;;
  status)
    if vivo "pgrep -f '$MATCH' >/dev/null"; then echo "web server: running"; urls; else echo "web server: stopped"; fi
    vivo "pgrep -f '$SAMPLER' >/dev/null" && echo "sampler: running" || echo "sampler: stopped"
    ;;
  *)
    sed -n '2,7p' "$0"; exit 1
    ;;
esac
