#!/data/data/com.termux/files/usr/bin/bash
# Runs on the phone: starts the web server and the stats sampler if they are not running.
# Used by `phone.sh start` and by the Termux:Boot script (~/.termux/boot/start-portfolio).
PATH=/data/data/com.termux/files/usr/bin:$PATH
pgrep -f '^busybox [h]ttpd -p 8080' >/dev/null || busybox httpd -p 8080 -h ~/site -c ~/httpd.conf
pgrep -f 'bash /[^ ]*stats-sampler\.sh$' >/dev/null || (nohup ~/stats-sampler.sh >/dev/null 2>&1 </dev/null &)
