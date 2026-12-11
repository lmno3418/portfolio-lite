# Portfolio Lite: plan

Ye plan `~/lmno3418/Portfolio` (Next.js 16, static export) ka ek bahut halka version banane ka hai. Lite site Vivo Y53 se LAN pe serve hogi, bina internet ke chalegi, aur laptop pe file kholke bhi chalegi. Baad me isse tunnel se public kiya ja sakta hai.

## Tumhare faisle (Q&A se)

| Topic | Faisla |
|---|---|
| Kahan chale | Phone se LAN pe, bina internet, laptop pe `file://` se bhi; baad me tunnel se public |
| Kaun dekhega | Abhi sirf tum (learning), future me public |
| Lightweight ka matlab | Sab: phone pe load kam, download kam, browser halka, code simple. Exact same dikhna zaroori nahi |
| Pages | Teeno: Home, About, Contact (+404) |
| Look | Same theme (dark `#011013` + cream), layout simple |
| Fonts | System fonts (0 KB) |
| Effects | "Hello" loading screen rakhna hai; baaki mere recommendation se (neeche) |
| Contact | Form → mailto (dekhne wale ka email app khulega) |
| Resume | Sirf open/download link, embed nahi |
| Images | Compress karke rakhni hain |
| SEO | Kuch nahi (JSON-LD, sitemap, robots, llms.txt, OG sab hatao) |
| Project | Naya folder `~/lmno3418/portfolio-lite/`, fresh git, public GitHub repo |
| Size target | Jitna kam ho sake |
| No-JS | Poora content aur navigation bina JS ke chale |
| Duplicates | Experience, Certifications, Skills sirf Home pe |
| Loader | Har full load pe (jaise abhi), key/click/tap se skip, reduced-motion pe nahi |
| Port | 8080 |
| Nav | Simple top links, zero JS |
| Server chalana | Haath se start/stop |
| Main site se sync | Haath se, jab tum kahoge |

## Mere recommendations (jahan tumne mujhpe chhoda)

### 1. Stack: plain HTML + CSS + ek chhoti JS file
- 3 pages hain aur sync haath se hai, isliye generator ya build step ka fayda nahi. Na npm, na Python build, na dependency.
- Nuksaan: navbar aur footer teeno files me copy honge. 3 pages ke liye ye chalega.
- Next.js trim karne pe bhi ~200 KB+ React runtime rehta, aur `file://` pe nahi chalta. Python generator ek extra code layer hota, jiska fayda tab hai jab auto-sync chahiye. Tumhe auto-sync nahi chahiye.

### 2. Content: ek baar copy, alag maintain
- `src/data/portfolio.ts` se text seedha HTML me likhunga.
- Main site badle to tum bologe, tab main dono ka diff dekh ke lite update karunga.

### 3. Build/edit: laptop pe, phir phone pe copy
- Edit aur test laptop pe (browser me file kholo). Phir ek command se phone pe bhejo.
- Phone pe git ya Node ki zaroorat nahi (Termux ka Node 13 purana hai).

### 4. Server: `busybox httpd`
- Phone pe already installed hai (Termux busybox 1.31.1 me `httpd` applet hai). Kuch naya install nahi karna.
- RAM ~1 MB, static files ke liye kaafi. Python `http.server` se halka.
- nginx seekhne ke liye achha hai, par isme overkill. Baad me public karte waqt swap kar sakte hain.

### 5. Effects
| Effect | Faisla | Kyun |
|---|---|---|
| "Hello" loader | Rakho, CSS animation + ~1 KB JS | Tumne maanga. Bina JS ke dikhega hi nahi |
| Hero neural-net canvas | Hatao | Har frame redraw, CPU/battery khaata hai |
| About DataOrbit canvas | Hatao | Wahi wajah |
| Scroll reveal (framer-motion) | Hatao | ~1 MB JS ki jad yahi library hai |
| Rolling skills strip | Rakho, pure CSS | Sirf `transform` animation, sasta. Reduced-motion pe ruk jayegi |
| Custom cursor, magnetic/liquid buttons, count-up, noise overlay | Hatao | Sab JS per-frame ya extra layer, content me kuch nahi jodte |
| Hover effects | Pure CSS rakho | Free hain |
| Experience accordion, FAQ | Native `<details>` | Bina JS ke khulte hain |

## Site ka structure

```
portfolio-lite/
├── site/                  ← sirf ye folder phone pe jayega
│   ├── index.html         Home
│   ├── about.html
│   ├── contact.html
│   ├── 404.html
│   ├── style.css          ek hi CSS file
│   ├── main.js            loader + mailto form (bas)
│   ├── img/               compressed WebP (photo, projects, logos)
│   ├── favicon.png
│   └── resume.pdf
├── phone.sh               laptop se: deploy | start | stop | status
├── PLAN.md
└── README.md
```

- Links relative aur `.html` ke saath honge (`about.html`), taaki `file://` aur server dono pe chalein. Isliye `/about` jaise URL nahi honge, `about.html` hoga.
- Koi bhi resource bahar se load nahi hoga. Blogs/projects/socials ke links bahar jaate rahenge (wo bas links hain, offline pe nahi khulenge).

## Pages ka content

**Home (`index.html`):** Hero (naam, title, photo) → Intro → Projects (list aur tiles ek hi card list me) → "More on GitHub" → rolling strip → Experience (`<details>`) → Certifications + Patent → Resume link → Blogs → Skills → FAQ (`<details>`) → Contact footer.

**About (`about.html`):** Header/bio → photo → stats (static numbers) → "I can help you with" services → Education → footer.

**Contact (`contact.html`):** Intro → form (name, email, organization, message) → submit pe `mailto:lmno3418@gmail.com` khulega, subject/body bhar ke → socials.
- JS ho to message saaf format me banega.
- JS na ho to form `action="mailto:…" enctype="text/plain"` se phir bhi chalega (thoda kachcha format).
- Netlify honeypot hat jayega.

**404.html:** chhota page, Home ka link.

## Images
- Laptop ke Python PIL (12.1.1, already installed) se WebP me convert: max width ~1000px, quality ~70, plus `width`/`height` aur `loading="lazy"`.
- Ek baar ka kaam hai, script repo me nahi rakhunga.
- Andaaza: 4.7 MB project PNGs + 570 KB photo → ~300-500 KB total.

## Size andaaza
| | Abhi | Lite (andaaza) |
|---|---|---|
| JS | ~1 MB | ~1-2 KB |
| CSS | ~54 KB | ~10-15 KB |
| Fonts | ~148 KB | 0 |
| Images | ~5.3 MB | ~0.3-0.5 MB |
| Poora folder | 8.2 MB | ~0.5-0.7 MB (PDF 104 KB ke saath) |

## Phone pe chalana (`phone.sh`, laptop se, `vivo` ke through)
- `./phone.sh deploy`: `site/` ko phone ke `~/site/` me copy karega (tar over ssh, purani files replace).
- `./phone.sh start`: `busybox httpd -p 8080 -h ~/site`
- `./phone.sh stop` aur `./phone.sh status`
- **Laptop se dekhna:** USB pe `adb forward tcp:8080 tcp:8080`, phir `http://localhost:8080`. Hotspot WiFi pe `http://<vivo --ip>:8080` bhi try kar sakte ho, par ye wahi flaky raasta hai.
- Auto-start nahi hoga (tumhara faisla).

## Check kaise hoga
1. Laptop pe teeno pages `file://` se kholo: content, nav, mailto, resume link sab chalein.
2. JS band karke bhi sab content dikhe, loader na aaye.
3. DevTools/Playwright se network check: koi external request nahi, sizes table se match karein.
4. Phone pe deploy + start, USB forward se khol ke check, phir `stop`.

## Kya nahi kar raha
- SEO/crawler files, Netlify config/redirects, purane Flask URLs, JSON-LD.
- Main Portfolio me koi change nahi.
- Auto-start, HTTPS, tunnel, ye sab baad ke liye.

## Kaam ka order
1. Folder + `git init`, images convert, PDF/favicon copy.
2. `style.css` (theme colors, system fonts, layout).
3. `index.html` → `about.html` → `contact.html` → `404.html`.
4. `main.js` (loader + mailto).
5. Laptop pe checks.
6. `phone.sh` + phone pe test.
7. GitHub repo `lmno3418/portfolio-lite` (public) banana aur push karna, sirf tumse poochhke.

---

# Phase 2: "Hosted on a phone" page + live stats + project card

Status: **done (2026-12-11)**, phone pe deploy aur test ho chuka. Commit/push baaki, tumhare OK ka intezaar.
Pehle bane 3 draft files (`site/cgi-bin/stats`, `site/phone.css`, `site/phone.js`) meri purani assumptions pe the (har request pe script). Naye design me `cgi-bin/stats` hat jayegi, baaki dono badlengi.

## Tumhare faisle (Q&A se)

| Topic | Faisla |
|---|---|
| Kaun dekhe | Sab dekhein, live; **viewers badhne se phone pe load nahi badhna chahiye** |
| Stats kaise liye jayein | Ek sampler, sab ko ek file (viewers sirf static file padhein) |
| Sampler interval | 5 second |
| Sampler start/stop | `phone.sh start/stop` ke saath hi |
| History | Browser me, 4 min, reload pe reset |
| Kya dikhe | CPU/RAM/Storage, Battery % + status, Temperature, WiFi speed + uptime + load |
| Page | Alag page `phone.html`, navbar me link ka naam **Hosting** |
| "Phone pe hosted" mention | Har page ke footer me ek line, Home ke hero me, About me ek paragraph |
| Technical info | Hardware specs, Software stack, Numbers (limits/sachchai **nahi**) |
| Fallback (phone se serve na ho) | Page poora, dashboard ki jagah saaf "live data nahi" note |
| Project card | Sabse pehle, image = dashboard ka screenshot, Code link = `lmno3418/portfolio-lite` |
| Text kaun likhe | Main likhta hoon, yahin plan me dikhata hoon; tumhare approve ke baad hi laga |
| `phone-dash` (port 8081) | Retire: naya `phone.html` hi Lightning ka homepage |
| Purane browser (Chrome 55) ke bugs | Abhi saath me theek karne hain |

## Architecture: viewers se phone pe load kyun nahi badhega

```
phone pe:  stats-sampler.sh  --(har 5 s, ek baar)-->  ~/site/stats.json   (~600 byte)
                                                          |
viewer 1, 2, 3 ... 100:  browser  --GET stats.json-->  busybox httpd (aam file bhejta hai)
```

- **Sampler:** ek bash loop, har 5 s me /proc aur /sys padhke `stats.json` likhta hai. Pehle temp file me likh ke `mv` se badalta hai, taaki viewer adhoora JSON na padhe. Kaam viewers ki sankhya se alag hai: 0 viewers ya 100 viewers, sampler utna hi chalta hai (andaaza ~2.5% ek core, har sample ~133 ms; ise naapna hai).
- **Viewers:** page har 5 s me `stats.json` mangata hai. httpd ke liye ye bas ek chhoti file hai, koi script nahi chalti, isliye zyada traffic se naya process nahi banta.
- **CPU %, network speed:** server counters bhejta hai, rate browser do JSON ki difference se nikalta hai (jaise abhi). Charts browser me hi bante hain.
- **Chart history:** browser me 4 minute = 48 points (5 s x 48), reload pe reset.
- **CGI nahi:** `cgi-bin/` poori hat jati hai. Isse ek attack surface bhi kam hota hai jab site public ho.
- **JSON me kya:** sirf wo jo tumne chuna (CPU counters, RAM/swap, disk, battery %/status/temp, chip temp, uptime, load, WiFi rx/tx bytes, httpd ki RAM). **SSH ka status, battery voltage, IP ya koi account/personal cheez nahi.**
- **Stale data:** JSON me timestamp `t` hai. Agar 20 s se purana ho (Termux kill ho gaya, sampler band) to page "data purana hai" ka note dikhaye, purane numbers ko live na dikhaye.
- **Deploy:** abhi `phone.sh deploy` `~/site/*` mita deta hai; naya version `stats.json` ko chhodke baaki badlega.
- **Lifecycle:** `phone.sh start` pehle httpd chalaye, phir sampler (`nohup`); `stop` dono roke; `status` dono dikhaye.
- **Jo sampler ke bas me nahi:** Funtouch Termux ko kill kare to sampler aur httpd dono band. Page tab "purana data" dikhayega (upar ka stale note).

## Files

| File | Kya |
|---|---|
| `site/phone.html` | naya "Hosting" page (header + dashboard + How it works) |
| `site/phone.css` | dashboard ki styling (`.dash` ke andar, `d-` prefix) |
| `site/phone.js` | dashboard ka JS: `stats.json` padho, rates nikalo, SVG charts, stale/fallback note |
| `site/img/phone-dashboard.webp` | project card ka screenshot (laptop se live dashboard ka, ~16:9) |
| `stats-sampler.sh` | phone pe chalne wali loop (repo root me, `phone.sh` isse deploy karega) |
| `phone.sh` | `start/stop/status` me sampler jodna, `deploy` me sampler script copy + `stats.json` na mitana |
| `site/index.html` | navbar link, hero badge, naya project card (sabse upar), footer line |
| `site/about.html` | navbar, footer, "Featured Projects" 7 -> 8, naya paragraph |
| `site/contact.html`, `site/404.html` | navbar link + footer line |
| `site/style.css` | Chrome 55 fixes (neeche), hero badge style |
| `site/cgi-bin/stats` | **delete** (draft, ab nahi chahiye) |
| `README.md`, workspace `CLAUDE.md`, memory | naya page, sampler aur `phone-dash` retire ka note |

## phone.html ka layout

1. **Header:** label "Hosting", `<h1>`: "This website runs on a phone", ek lead paragraph.
2. **Live dashboard:** upar status line ("updated hh:mm:ss"), 4 rings (CPU, Memory, Battery, Storage), 4 charts (CPU, Memory used, WiFi traffic, Temperature), do detail cards (System, Memory & storage). Design abhi wala hi rahega (jo tumne phone pe dekha), bas portfolio ke nav/footer ke andar.
3. **How it works** (light section): Hardware, Software stack, Numbers.
4. **Fallback:** agar `stats.json` na mile ya purani ho to dashboard ke upar ek note, aur technical info waise hi dikhe. JS band ho to bhi technical info dikhe (dashboard ki jagah "needs JavaScript").

## Draft text (approve ya badlo)

**Footer line (har page):**
> Hosted on an old Vivo Y53 phone · How it works & live stats →

**Home hero badge** (Available for opportunities ke neeche):
> ● Served live from a Vivo phone

**About paragraph:**
> This site isn't on a cloud server. It runs on an old Vivo Y53 phone (Android 6, not rooted) with a tiny web server, and a live page shows what that phone is doing right now. I did it to learn how self-hosting and networking really work, and to see how little a website needs.

**phone.html lead:**
> This portfolio is served from an old Vivo Y53 phone on my desk, not from a cloud server. The numbers below come from that phone and refresh every 5 seconds.

**phone.html "How it works":**
- *Hardware:* Vivo Y53 (model 1606) · Qualcomm MSM8917, 4 cores up to 1.4 GHz · 2 GB RAM (1.9 GB usable) · Android 6.0.1 (Funtouch OS), stock and not rooted.
- *Software stack:* Termux · busybox httpd on port 8080 · plain HTML, CSS and a little JavaScript · a bash script that reads /proc and /sys · SVG charts without any library · deployed from my laptop with tar over SSH.
- *Numbers:* whole site about [X] KB · web server uses about [~350] KB of RAM · stats file about [Y] bytes, written every 5 s · [Z] % of one CPU core for the sampler. (X, Y, Z naapke bharunga.)

**Project card:**
- Label: `Self-hosting · Systems` · Title: **Phone-Hosted Portfolio with a Live Server Dashboard** · Period: `Dec 2026 · Personal homelab project`
- Desc: *This portfolio runs on an old Vivo Y53 phone instead of a cloud server. A web server that uses under 1 MB of RAM serves a plain-HTML copy of the site, and a live dashboard charts the phone's CPU, memory, battery, temperature and network as it works.*
- Key features:
  - Plain HTML, CSS and a few KB of JavaScript: no build step or framework, works offline and with JavaScript off
  - busybox httpd on Termux (Android 6, no root) serves the site on port 8080
  - One sampler script writes the stats to a file every 5 seconds; every visitor reads that same file, so more viewers add no load on the phone
  - Dashboard rings and SVG charts with no chart library, written to render even on the phone's old built-in browser
- Tags: Termux · busybox httpd · Bash · Android · HTML/CSS/JS · SVG
- Links: Code -> `github.com/lmno3418/portfolio-lite`, Live stats -> `phone.html`

(Note: Code link tab tak 404 dega jab tak tum commit+push ka OK dekar repo nahi banwate.)

## Chrome 55 fixes (poori site)

Phone ka browser Chrome 55 hai (2017). Ye cheezein wahan kaam nahi karti, aur fix:

| Kahan | Problem | Fix |
|---|---|---|
| `.nav ul`, `.row`, `.tags`, `.socials`, `.stats` | flex `gap` (Chrome 84+) | margins |
| `.split`, `.grid`, `.skills`, `.specs`, `dl.facts`, `form` | CSS grid (Chrome 57+) | flex-wrap + `calc` widths |
| `html.loading .loader` | `inset` (Chrome 87+) | `top/left/right/bottom: 0` |
| `.hero-art` | `translate` property (Chrome 104+) | `transform: translateY(-50%)` |
| `.card img` | `aspect-ratio` (Chrome 88+) | fixed height + `object-fit` |
| `font-size: clamp(...)` (h1, loader word, headings) | `clamp()` (Chrome 79+): poori line ignore hoti hai | pehle ek simple `font-size`, phir `clamp` |
| `:focus-visible` | unsupported (sirf outline nahi dikhega) | `:focus` fallback |

Har fix ke baad **phone pe asli browser me screenshot** se check karunga (Home, About, Hosting, Contact, 404).

## `phone-dash` retire

1. Lightning ka homepage `http://127.0.0.1:8080/phone.html` karna (settings UI se).
2. Phone pe 8081 wala server band karna, `~/dash` mitana.
3. Laptop pe `~/lmno3418/phone-dash/` ko **tumse puchhke** hi hataunga (abhi rakha rahega).
4. Workspace `CLAUDE.md` ki `phone-dash` wali row aur memory ka note update.

## Verification

1. `file://` se: har page, navbar, footer; Hosting page pe fallback note dikhe, koi error nahi.
2. HTTP se (USB forward): dashboard live, 5 s me update, charts bharte hain.
3. JS band: sab text dikhe, loader na aaye, dashboard ki jagah note.
4. Koi bhi bahar ka network request nahi (Playwright se).
5. **Load test:** ek tarah se 50 parallel viewers `stats.json` pe, phir phone pe sampler aur httpd ka CPU/process count dekhna: viewers se naye process/zyada CPU nahi.
6. Sampler band kiya to page "data purana hai" dikhaye.
7. Phone ke Lightning me har page ka screenshot (Chrome 55 fixes).
8. Sampler ka CPU % aur site ka final size naap ke text ke [X] [Y] [Z] bharna.

## Kaam ka order

1. `stats-sampler.sh` + `phone.sh` (start/stop/status/deploy) -> phone pe test, load naapna.
2. `phone.js`, `phone.css`, `phone.html`.
3. Nav, footer, hero badge, About paragraph, project card, About stat 7 -> 8.
4. Screenshot (dashboard) se card image.
5. Chrome 55 fixes aur phone pe screenshots.
6. `phone-dash` retire, Lightning homepage.
7. Docs (README, CLAUDE.md, memory).
8. Commit, GitHub repo, push: **sirf tumse alag se poochhke.**

## Risks / jo main nahi jaanta

- Sampler ki sahi CPU lagat naapi nahi hai; 2.5% andaaza hai.
- Funtouch Termux ko kabhi kabhi kill karta hai (kaaran pakda nahi); tab sampler aur site dono band, page stale note dikhayega.
- Mujhe nahi pata ki 100 viewers ek saath aane par busybox httpd (har connection pe process fork karta hai) kaisa behave karega: load test me dekhunga. "Zero asar" nahi, "kam asar" ki umeed hai: har request pe ek chhoti file bhejne ka kaam to hota hi hai.
- About paragraph me "learn how self-hosting works" mera likha hua reason hai; galat ho to badal do.
