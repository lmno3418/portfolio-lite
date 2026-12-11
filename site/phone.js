// Live stats for phone.html. Plain ES5 on purpose: the phone's own browser is Chrome 55.
// stats.json is written every 2 s by a script on the phone; every visitor reads that same file.
(function () {
  var N = 120, EP = "stats.json", IV = 2000, STALE = 10000;   // 120 samples x 2 s = 4 minutes of history
  var H = { cpu: [], ram: [], rx: [], tx: [], bt: [], ct: [] }, prev = null, timer = null;
  function $(id) { return document.getElementById(id); }
  function push(a, v) { a.push(v); if (a.length > N) a.shift(); }
  function pct(v, m) { return m ? Math.max(0, Math.min(100, v / m * 100)) : 0; }
  function gb(kb) { return (kb / 1048576).toFixed(1) + " GB"; }
  function mb(kb) { return Math.round(kb / 1024) + " MB"; }
  function rate(b) { return b >= 1048576 ? (b / 1048576).toFixed(1) + " MB/s" : (b / 1024).toFixed(b >= 10240 ? 0 : 1) + " KB/s"; }
  function level(p) { return p >= 85 ? "var(--bad)" : p >= 60 ? "var(--warn)" : "var(--ok)"; }
  function two(n) { return ("0" + n).slice(-2); }
  function upText(s) { var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
    return (d ? d + "d " : "") + (h || d ? h + "h " : "") + m + "m"; }
  function nice(v) { var p = Math.pow(10, Math.floor(Math.log(v) / Math.LN10)), n = v / p;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }

  function ring(id, p, main, sub, color) {
    var c = $(id + "-ring");
    // style, not attribute: the CSS rule would override an attribute
    c.style.strokeDasharray = (Math.max(0, Math.min(100, p)) * 2.262).toFixed(1) + " 226.2";
    c.style.stroke = color; $(id + "-val").textContent = main; $(id + "-sub").textContent = sub;
  }

  // Build a chart's SVG once: grid lines plus an area and a line per series.
  function chart(id, colors) {
    var s = '<line class="grid-line" x1="0" x2="300" y1="20" y2="20"/><line class="grid-line" x1="0" x2="300" y1="40" y2="40"/><line class="grid-line" x1="0" x2="300" y1="60" y2="60"/>';
    for (var i = 0; i < colors.length; i++)
      s += '<path id="' + id + '-a' + i + '" fill="' + colors[i] + '" fill-opacity=".14"/><path class="l" id="' + id + '-l' + i + '" stroke="' + colors[i] + '"/>';
    $(id).innerHTML = s;
  }
  function draw(id, series, ymin, ymax) {
    var step = 300 / (N - 1);
    for (var k = 0; k < series.length; k++) {
      var d = series[k], pts = [];
      for (var i = 0; i < d.length; i++) {
        var x = 300 - (d.length - 1 - i) * step, y = 78 - (Math.max(ymin, Math.min(ymax, d[i])) - ymin) / (ymax - ymin) * 76;
        pts.push(x.toFixed(1) + " " + y.toFixed(1));
      }
      if (!pts.length) continue;
      $(id + "-l" + k).setAttribute("d", "M" + pts.join(" L"));
      $(id + "-a" + k).setAttribute("d", "M" + pts.join(" L") + " L300 80 L" + pts[0].split(" ")[0] + " 80Z");
    }
  }
  chart("c-cpu", ["#38bdf8"]); chart("c-ram", ["#22c55e"]); chart("c-net", ["#38bdf8", "#a78bfa"]); chart("c-tmp", ["#f59e0b", "#ef4444"]);

  function render(d) {
    var c = d.cpu, total = 0, idle = c[3] + c[4], i;
    for (i = 0; i < c.length; i++) total += c[i];
    var cpu = null, rx = 0, tx = 0, fresh = !prev || d.t > prev.t;   // polling can return the same sample twice
    if (prev && fresh && total > prev.total) cpu = 100 * (1 - (idle - prev.idle) / (total - prev.total));
    if (prev && fresh) {
      var dt = (d.t - prev.t) / 1000;
      rx = Math.max(0, (d.net.rx - prev.rx) / dt); tx = Math.max(0, (d.net.tx - prev.tx) / dt);
    }
    if (fresh) prev = { total: total, idle: idle, t: d.t, rx: d.net.rx, tx: d.net.tx, cpu: cpu, rxr: rx, txr: tx };
    else { cpu = prev.cpu; rx = prev.rxr; tx = prev.txr; }

    var used = d.memtotal - d.memavailable, ramP = pct(used, d.memtotal);
    var dskP = pct(d.disk[1], d.disk[0]), bat = d.bat, bt = bat.temp / 10, ct = d.cpu_temp / 1000;
    if (fresh) {
      if (cpu !== null) push(H.cpu, cpu);
      push(H.ram, ramP); push(H.rx, rx); push(H.tx, tx); push(H.bt, bt); push(H.ct, ct);
    }
    var cp = cpu === null ? 0 : cpu;
    ring("cpu", cp, Math.round(cp) + "%", d.mhz + " MHz", level(cp));
    ring("ram", ramP, Math.round(ramP) + "%", mb(used) + " used", level(ramP));
    ring("bat", bat.pct, bat.pct + "%", bat.status, bat.pct <= 15 ? "var(--bad)" : bat.pct <= 30 ? "var(--warn)" : "var(--ok)");
    ring("dsk", dskP, Math.round(dskP) + "%", gb(d.disk[0] - d.disk[1]) + " free", level(dskP));

    $("cpu-now").textContent = Math.round(cp) + "%";
    $("ram-now").textContent = mb(used);
    $("ram-max").textContent = "of " + mb(d.memtotal);
    $("net-now").textContent = "↓ " + rate(rx) + "  ↑ " + rate(tx);
    $("tmp-now").textContent = bt.toFixed(1) + " °C";
    var nmax = nice(Math.max(10240, Math.max.apply(null, H.rx.concat(H.tx))));
    $("net-max").textContent = "top " + rate(nmax);
    draw("c-cpu", [H.cpu], 0, 100); draw("c-ram", [H.ram], 0, 100); draw("c-net", [H.rx, H.tx], 0, nmax); draw("c-tmp", [H.bt, H.ct], 20, 60);

    $("d-up").textContent = upText(d.up);
    $("d-load").textContent = d.load.join(" / ");
    $("d-cores").textContent = d.cores;
    $("d-mhz").textContent = d.mhz + " MHz";
    $("d-bat").textContent = bat.status + " · " + bt.toFixed(1) + " °C";
    $("d-avail").textContent = mb(d.memavailable) + " of " + mb(d.memtotal);
    $("d-swap").textContent = mb(d.swaptotal - d.swapfree) + " of " + mb(d.swaptotal);
    $("d-free").textContent = gb(d.disk[0] - d.disk[1]) + " of " + gb(d.disk[0]);
    $("d-httpd").textContent = d.httpd_rss + " KB";
    $("b-ram").style.width = ramP.toFixed(0) + "%"; $("b-ram").style.background = level(ramP);
    $("d-sub").textContent = "Android 6 · Termux · up " + upText(d.up);

    $("s-pow").className = "d-pill " + (bat.status !== "Discharging" ? "on" : "off");
    $("s-pow-t").textContent = bat.status === "Discharging" ? "On battery" : "Charging";
    var t = new Date(d.t);
    $("live-t").textContent = "updated " + two(t.getHours()) + ":" + two(t.getMinutes()) + ":" + two(t.getSeconds());
  }

  // state: "live", "stale" (file exists but stopped updating), "none" (cannot read it at all)
  function state(s, msg) {
    $("live").className = s === "live" ? "on" : "off";
    var n = $("note"); n.className = "d-card d-note" + (s === "live" ? "" : " show"); n.textContent = msg || "";
    if (s !== "live") $("live-t").textContent = s === "stale" ? "stopped updating" : "no live data";
  }
  var NONE = "Live data isn't available here. These numbers come from a script running on the phone, so they only appear when this page is served by the phone itself (not from a local copy, and not while the phone's server is down).";
  var OLD = "The phone has stopped updating its numbers (the last ones are shown above). Its server or sampler script is probably not running right now.";

  function next(ms) { clearTimeout(timer); timer = setTimeout(tick, ms || IV); }
  function tick() {
    var x = new XMLHttpRequest();
    x.open("GET", EP + "?" + Date.now()); x.timeout = 4000;
    x.onload = function () {
      try {
        if (x.status !== 200) throw new Error("HTTP " + x.status);
        var d = JSON.parse(x.responseText); render(d);
        // Age by the phone's own clock (its Date header minus the sample time), so the visitor's clock doesn't matter.
        var sd = Date.parse(x.getResponseHeader("Date") || ""), stale = sd && sd - d.t > STALE;
        state(stale ? "stale" : "live", stale ? OLD : "");
      } catch (e) { if (window.console) console.error(e); state(prev ? "stale" : "none", prev ? OLD : NONE); }
      next();
    };
    x.onerror = x.ontimeout = function () { state(prev ? "stale" : "none", prev ? OLD : NONE); next(); };
    x.send();
  }
  // No polling while the tab is hidden: saves the phone's CPU and the visitor's battery.
  document.addEventListener("visibilitychange", function () { if (document.hidden) clearTimeout(timer); else tick(); });
  tick();
})();
