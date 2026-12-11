# portfolio-lite

A very small version of [my portfolio](https://github.com/lmno3418/Portfolio), made to be served from an old Android phone (Vivo Y53, Termux, no root).

- Plain HTML, two small CSS files, two small JS files (about 10 KB of JavaScript in total). No build step, no dependencies.
- Whole site is ~394 KB (the Next.js version is 8.2 MB). System fonts, WebP images.
- Nothing loads from outside, so it works offline and straight from `file://` (the live numbers on the Hosting page only appear when the phone serves it).
- Works with JavaScript off. JS only adds the "Hello" loader, tidies the mailto contact form and drives the live dashboard.

- `phone.html` ("Hosting" in the nav) is a live dashboard of the phone serving the site: CPU, memory, battery, temperature, network. It reads `stats.json`, which a small script on the phone rewrites every 5 s. Visitors only download that file, so more visitors do not mean more work for the phone (measured: 50 visitors polling at ~235 requests/s left the sampler's CPU use unchanged, about 0.6 ms of CPU per request).
- The page and the CSS are written so they also render in the phone's own Chrome 55 (no flex `gap`, grid, `inset`, `clamp()` without a fallback, ...).

## Layout

```
site/               the website (this is all the phone needs; stats.json is created on the phone)
stats-sampler.sh    runs on the phone, writes ~/site/stats.json every 5 s
start-site.sh       runs on the phone, starts the web server and the sampler
watchdog.sh         runs on the laptop every minute, restarts the above if they died
systemd/            the timer and service that run watchdog.sh
phone.sh            deploy and run it on the phone
PLAN.md             the plan and the decisions behind it
```

## Look at it on the laptop

Open `site/index.html` in a browser.

## Run it on the phone

Needs the phone set up with Termux + sshd and the `vivo` helper (`~/.local/bin/vivo`).

```bash
./phone.sh deploy   # copy site/ to ~/site and stats-sampler.sh to ~ on the phone
./phone.sh start    # busybox httpd on port 8080 + the stats sampler
./phone.sh status   # web server and sampler running? and the URLs to open
./phone.sh stop     # stops both
```

With the USB cable in, open `http://localhost:8080` on the laptop (adb forward). Over WiFi use `http://<phone ip>:8080`, which only works if the network lets devices talk to each other.

The server does not start by itself after a phone reboot, and Android sometimes kills Termux (and with it the server and the sampler); run `./phone.sh start` again. If the sampler stops, the Hosting page says the numbers stopped updating.

After changing `stats-sampler.sh`, run `./phone.sh stop` then `start` so the new version is used.

### Keeping it up

Funtouch (the phone's Android skin) kills Termux now and then. Three things help:

- **Phone setting (the one that mattered):** iManager, "High background power consumption" must allow *Termux* and *Termux:Boot*. Termux holds a wake lock, so Vivo's `abe` otherwise treats it as a power hog and kills it. Autostart must be on for both too.
- **After a phone reboot:** `phone.sh deploy` also installs a Termux:Boot script (`~/.termux/boot/start-portfolio`) that runs `~/start-site.sh`. Not tested with a real reboot yet.
- **Laptop watchdog** (`watchdog.sh`, runs every minute): if the server is down or `stats.json` is older than 30 s, it runs `phone.sh start`, which also reopens Termux. It needs the laptop on and the phone on USB. Install:
  ```bash
  mkdir -p ~/.config/systemd/user && cp systemd/* ~/.config/systemd/user/
  systemctl --user daemon-reload && systemctl --user enable --now phone-watchdog.timer
  journalctl --user -u phone-watchdog --since today   # one "down ... restarting" line per kill
  ```

## Updating the content

The content is written directly in the HTML files. When the main portfolio changes, update `site/index.html`, `about.html` and `contact.html` by hand, then `./phone.sh deploy`. Navbar and footer are repeated in each page.

Contact form opens the visitor's email app (`mailto:`); nothing is stored on the server.
