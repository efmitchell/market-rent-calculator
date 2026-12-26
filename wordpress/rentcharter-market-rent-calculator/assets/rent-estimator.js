/*!
 * RentCharter market rent calculator (embeddable).
 *
 *   <div data-rent-estimator data-location="E17">
 *     <a href="https://rentcharter.org/landlord-rent-calculator">Market rent calculator by RentCharter</a>
 *   </div>
 *   <script async src="rent-estimator.js"></script>
 *
 * Optional data- attributes on the div set the look, the starting values,
 * what is asked and what is shown; the page linked above builds the code
 * and lists them. data-key is a premium licence (adds the tribunal's range).
 * One file, no libraries, fonts, cookies or trackers. The estimate is worked
 * out at rentcharter.org; the comparables behind it are
 * never sent here.
 */
(function () {
  "use strict";

  var CONFIG = {
    // The estimate endpoint.
    apiUrl: "https://rentcharter.org/api/rent-comps",
    siteName: "RentCharter",
    pagePath: "/landlord-rent-calculator",
    // true adds rel="nofollow" to the credit link; false keeps it followed.
    nofollow: false,
    debounceMs: 400,
    timeoutMs: 6000,
    condition: [["-0.05", "Needs updating"], ["0", "Average"], ["0.04", "Recently refurbished"]],
    extras: [["Washer or dryer", 0.03], ["Parking", 0.03], ["Outdoor space", 0.02], ["Air conditioning", 0.02], ["Pets allowed", 0.015]]
  };

  var base = "https://rentcharter.org";
  var API = CONFIG.apiUrl || base + "/api/rent-comps";
  var PAGE = base + CONFIG.pagePath;
  var cache = {};

  var CSS =
    ":host{all:initial;display:block}" +
    ".w{--accent:#2f6df6;--bg:#fff;--soft:#f4f6f9;--ink:#11161f;--mute:#566070;--line:#d5dbe4;" +
    "box-sizing:border-box;font:15px/1.45 system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:var(--ink);" +
    "--rad:12px;background:var(--bg);border:1px solid var(--line);border-radius:var(--rad);padding:16px;max-width:680px;margin:0 auto;text-align:left}" +
    ".w.dark{--bg:#141922;--soft:#1d2532;--ink:#eef1f6;--mute:#a7b1c0;--line:#374254}" +
    ".w *{box-sizing:border-box}" +
    "h2{font-size:19px;margin:0 0 12px;line-height:1.25}h3{font-size:14px;margin:18px 0 8px;letter-spacing:.01em}" +
    ".g{display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:10px}" +
    "label{display:block;font-size:13px;color:var(--mute)}" +
    "input[type=text],input[type=number],select{display:block;width:100%;margin-top:4px;padding:8px 9px;font:inherit;font-size:16px;" +
    "color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:min(var(--rad),8px)}" +
    ".in{margin:-6px 0 12px;font-size:14px;color:var(--mute)}" +
    ".cta{display:block;margin-top:12px;padding:11px 14px;border-radius:min(var(--rad),8px);background:var(--accent);color:#fff;font-size:15px;font-weight:600;text-align:center;text-decoration:none}" +
    ".cta:focus-visible{outline:2px solid var(--ink);outline-offset:2px}" +
    ".mr{font-size:inherit;margin-top:12px}.mr summary{color:var(--ink);font-weight:600;font-size:14px;padding:4px 0}.mr .g{margin-top:8px}" +
    "input:focus-visible,select:focus-visible,summary:focus-visible{outline:2px solid var(--accent);outline-offset:2px}" +
    "input[type=checkbox]{accent-color:var(--accent);width:17px;height:17px;margin:0 8px 0 0;flex:none}" +
    ".x{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:10px}" +
    ".x label{display:flex;align-items:center;font-size:14px;color:var(--ink)}" +
    ".err{color:#c0362c;font-size:13px;margin-top:4px}.dark .err{color:#ff9d94}" +
    ".r{margin-top:16px;padding:14px;border-radius:min(var(--rad),10px);background:var(--soft);border-left:4px solid var(--accent)}" +
    ".big{font-size:30px;font-weight:700;line-height:1.1;margin:2px 0 6px}.big small{font-size:14px;font-weight:400;color:var(--mute)}" +
    ".r p{margin:3px 0;font-size:14px}.k{font-size:12.5px;color:var(--mute);text-transform:uppercase;letter-spacing:.05em}" +
    ".ch{position:relative;height:68px;margin:12px 0 4px;font-size:11px;line-height:14px;font-variant-numeric:tabular-nums}" +
    ".ch i{position:absolute;display:block;font-style:normal;white-space:nowrap}" +
    ".tr{left:0;right:0;top:38px;height:2px;border-radius:1px;background:var(--line)}" +
    ".bd{top:32px;height:14px;border-radius:7px;background:var(--accent);transform-origin:var(--p);" +
    "-webkit-mask:linear-gradient(90deg,#0004,#000 var(--p),#0004);mask:linear-gradient(90deg,#0004,#000 var(--p),#0004)}" +
    ".ms{top:27px;width:4px;height:24px;margin-left:-2px;border-radius:2px;background:var(--accent);box-shadow:0 0 0 2px var(--soft)}" +
    ".mc{top:33px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:var(--soft);border:3px solid var(--ink)}" +
    ".mo{top:34px;width:10px;height:10px;margin-left:-5px;background:var(--mute);box-shadow:0 0 0 2px var(--soft);transform:rotate(45deg)}" +
    ".st{top:19px;height:13px;border-left:1px solid var(--mute)}.lb{top:4px}.tk{top:53px;color:var(--mute)}" +
    ".cl{top:0;padding:0 7px;border-radius:6px;background:var(--ink);color:var(--bg);font-size:12px;font-weight:700;line-height:20px}" +
    ".ca{top:20px;margin-left:-5px;border:5px solid transparent;border-top-color:var(--ink)}" +
    ".lg{display:flex;flex-wrap:wrap;gap:4px 16px;margin:0 0 8px;font-size:12px}.lg span{display:flex;align-items:center;gap:7px}" +
    ".lg i{display:block;margin:0;flex:none}" +
    ".tb{height:32px;margin-top:0}.tb .tr{top:9px}.tb .tk{top:18px}.tv{top:4px;height:12px;border-radius:6px;background:#7f77dd}" +
    "@media(prefers-reduced-motion:no-preference){.an i{animation:f .4s .3s both}.an .tr{animation:none}" +
    ".an .bd{animation:g .6s cubic-bezier(.2,.8,.2,1) both}}" +
    "@keyframes f{from{opacity:0}}@keyframes g{from{opacity:0;transform:scaleX(0)}}" +
    "details{margin-top:10px;font-size:13.5px}summary{cursor:pointer;color:var(--mute)}.sub{color:var(--mute)}" +
    ".f{margin:14px 0 0;font-size:12px;color:var(--mute)}::slotted(a){color:inherit!important;text-decoration:underline!important}";

  function el(tag, attrs, kids) {
    var n = document.createElement(tag), k;
    for (k in attrs || {}) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "cls") n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }

  function money(n) { return "\u00a3" + Math.round(n).toLocaleString("en-GB"); }
  function round5(n) { return Math.round(n / 5) * 5; }
  function num(v) { var n = parseFloat(String(v).replace(/[^0-9.]/g, "")); return isFinite(n) && n > 0 ? n : null; }

  /** A full postcode or its first half, upper-cased with no spaces; null when it is neither. */
  function normLoc(v) {
    var s = String(v || "").toUpperCase().replace(/\s+/g, "");
    return /^[A-Z]{1,2}\d[A-Z\d]?(\d[A-Z]{2})?$/.test(s) ? s : null;
  }

  function mount(host) {
    if (host.shadowRoot || host.getAttribute("data-rent-estimator-mounted")) return;
    host.setAttribute("data-rent-estimator-mounted", "1");
    var root = host.attachShadow({ mode: "open" });
    var uid = "re" + Math.random().toString(36).slice(2, 7);
    var timer = null, ctl = null, lastKey = null;
    var data = null;          // the last answer from the endpoint
    var note = "Enter a postcode to see an estimate.";

    function opt(name) { return (host.getAttribute("data-" + name) || "").trim(); }
    /** Everything optional is shown unless its attribute says "off". */
    function on(name) { return opt(name) !== "off"; }
    function field(label, control, extra) {
      var id = uid + (field.n = (field.n || 0) + 1);
      control.id = id;
      return el("div", {}, [el("label", { "for": id, text: label }), control, extra]);
    }
    function select(options, value) {
      var s = el("select");
      options.forEach(function (o) {
        var opt = el("option", { value: o[0], text: o[1] });
        if (String(o[0]) === String(value)) opt.selected = true;
        s.appendChild(opt);
      });
      return s;
    }

    var loc = el("input", { type: "text", autocomplete: "postal-code", placeholder: "e.g. E17 or E17 4AB", maxlength: "10" });
    var locErr = el("div", { cls: "err", role: "alert" });
    var beds = select([[0, "Studio"], [1, "1"], [2, "2"], [3, "3"], [4, "4"], [5, "5 or more"]], /^[0-5]$/.test(opt("beds")) ? opt("beds") : 2);
    var baths = select([[1, "1"], [1.5, "1.5"], [2, "2"], [2.5, "2.5"], [3, "3"]], 1);
    var kind = select([["flat", "Flat"], ["house", "House"]], opt("type") === "house" ? "house" : "flat");
    var furn = select([["unfurnished", "Unfurnished"], ["part", "Part furnished"], ["furnished", "Furnished"]], "unfurnished");
    var current = el("input", { type: "number", inputmode: "numeric", min: "0", placeholder: "Optional" });
    var cond = select(CONFIG.condition, "0");
    var extras = CONFIG.extras.map(function (x) {
      var box = el("input", { type: "checkbox" });
      box.addEventListener("change", result);
      return { box: box, pct: x[1], node: el("label", {}, [box, el("span", { text: x[0] })]) };
    });
    var out = el("div", { cls: "r", role: "status", "aria-live": "polite", "aria-atomic": "true" });

    // The credit link sits in the host page's own HTML (shown through the
    // footer slot), so it is an ordinary link on that page. The embed code
    // ships it; if it was removed, it is put back.
    var credit = null, wantCredit = opt("credit") !== "off";
    [].forEach.call(host.querySelectorAll("a[href]"), function (a) {
      if (!credit && a.href.indexOf(PAGE) === 0) credit = a;
    });
    if (!credit && wantCredit) {
      credit = el("a", { href: PAGE, text: "Market rent calculator by " + CONFIG.siteName });
      host.appendChild(credit);
    }
    if (credit) credit.slot = "credit";
    if (credit) credit.target = "_blank";
    if (!credit) { /* no link */ } else if (CONFIG.nofollow) credit.rel = "nofollow noopener";
    else if (/nofollow/i.test(credit.rel)) credit.rel = "noopener";

    // The optional questions fold away; shut to start with where the
    // calculator is narrow (a phone), so the result is not a long scroll down.
    var optional = [
      on("furnishing") ? field("Furnishing", furn) : null,
      on("condition") ? field("Condition", cond) : null,
      on("current") ? field("Current rent (\u00a3 a month)", current) : null
    ].filter(Boolean);
    var more = optional.length || on("extras") ? el("details", { cls: "mr" }, [
      el("summary", { text: "More about the property (optional)" }),
      optional.length ? el("div", { cls: "g" }, optional) : null,
      on("extras") ? el("div", { cls: "x", role: "group", "aria-label": "Extras" }, extras.map(function (x) { return x.node; })) : null
    ]) : null;
    var fold = opt("details"), wide = host.getBoundingClientRect().width;
    if (more) more.open = fold === "open" || (fold !== "closed" && !(wide > 0 && wide < 480));

    // Two things the embedding site can add: a line of its own under the
    // heading, and a button under the result that goes to a page of its own.
    var intro = opt("intro").slice(0, 160), cta = null;
    if (opt("cta-text") && /^https?:\/\//i.test(opt("cta-url"))) {
      cta = el("a", { cls: "cta", href: opt("cta-url"), target: "_top", rel: "noopener", text: opt("cta-text").slice(0, 40) });
    }

    var title = opt("title");
    var wrap = el("div", { cls: "w" + (opt("theme") === "dark" ? " dark" : "") }, [
      title === "off" ? null : el("h2", { text: (title || "Market rent calculator").slice(0, 60) }),
      intro ? el("p", { cls: "in", text: intro }) : null,
      el("div", { cls: "g" }, [
        field("Postcode", loc, locErr),
        field("Property type", kind),
        field("Bedrooms", beds),
        on("baths") ? field("Bathrooms", baths) : null
      ]),
      more,
      out,
      cta,
      el("p", { cls: "f" }, [
        el("span", { text: "An estimate from advertised asking rents, not a valuation or legal advice. " }),
        el("slot", { name: "credit" })
      ])
    ]);
    var accent = opt("accent");
    if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(accent)) wrap.style.setProperty("--accent", accent);
    var rad = parseInt(opt("radius"), 10), maxw = parseInt(opt("width"), 10);
    if (rad >= 0 && rad <= 24) wrap.style.setProperty("--rad", rad + "px");
    if (maxw >= 240 && maxw <= 1200) wrap.style.maxWidth = maxw + "px";
    if (opt("border") === "off") wrap.style.border = "0";
    // "inherit" takes the typeface of the page the calculator sits on.
    if (opt("font") === "inherit" && host.parentNode) {
      try { wrap.style.fontFamily = getComputedStyle(host.parentNode).fontFamily; } catch (e) { /* keep the default */ }
    }
    root.appendChild(el("style", { text: CSS }));
    root.appendChild(wrap);

    // ---- the lookup ------------------------------------------------------
    function show(answer, message) {
      data = answer;
      note = message || "";
      out.setAttribute("aria-busy", "false");
      result();
    }
    function stop() {
      clearTimeout(timer);
      if (ctl) ctl.abort();
      ctl = null;
    }
    function run() {
      var where = normLoc(loc.value);
      if (!where) return;
      var query = "location=" + encodeURIComponent(where) + "&beds=" + beds.value + "&baths=" + baths.value +
        "&type=" + kind.value + "&furnished=" + furn.value + (/^rk_[a-f0-9]{32}$/.test(opt("key")) ? "&key=" + opt("key") : "");
      if (query === lastKey) return;
      stop();
      lastKey = query;
      if (cache[query]) { show(cache[query]); return; }
      var mine = (ctl = new AbortController());
      var late = setTimeout(function () { mine.abort(); }, CONFIG.timeoutMs);
      var ref = host.getAttribute("data-ref");
      out.setAttribute("aria-busy", "true");
      if (!data) { note = "Working out an estimate\u2026"; result(); }
      fetch(API + "?" + query + (ref ? "&ref=" + encodeURIComponent(ref) : ""), { signal: mine.signal })
        .then(function (res) {
          if (res.status === 400) throw { bad: true };
          if (!res.ok) throw {};
          return res.json();
        })
        .then(function (j) {
          if (mine !== ctl) return;
          cache[query] = j;
          show(j);
        })
        .catch(function (e) {
          if (mine !== ctl) return; // a newer lookup has taken over
          lastKey = null;
          if (e && e.bad) {
            locErr.textContent = "Check the location";
            show(null, "Enter a postcode to see an estimate.");
          } else {
            show(null, "The estimate could not be loaded just now. Try again in a moment.");
          }
        })
        .then(function () { clearTimeout(late); });
    }
    function lookupSoon() {
      locErr.textContent = "";
      clearTimeout(timer);
      if (!normLoc(loc.value)) {
        if (!loc.value.trim()) { stop(); lastKey = null; show(null, "Enter a postcode to see an estimate."); }
        return;
      }
      timer = setTimeout(run, CONFIG.debounceMs);
    }

    // ---- the result ------------------------------------------------------
    function pc(n) { return (n > 0 ? "+" : "\u2212") + Math.abs(n * 100).toFixed(1).replace(".0", "") + "%"; }
    function localLine(b) {
      var l = data && data.local;
      if (!l || !(Number(l.median) > 0) || opt("ons") === "off") return null;
      return el("p", {
        cls: "sub",
        text: "ONS average private rent for " + (b === 0 ? "studios" : b + "-bedroom homes") + " in " + String(l.area || "this area").slice(0, 60) +
          ": " + money(Number(l.median)) + " a month. That figure includes long-running tenancies, so it usually sits below today's asking rents."
      });
    }
    /** The likely range as a band on one scale, with the suggested rent, the current rent and the ONS average marked on it. */
    function chart(suggested, low, high, now, ons, t) {
      var vals = [low, high].concat(now ? [now] : [], ons ? [ons] : [], t ? [t.low, t.high] : []);
      var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals), pad = (max - min) * 0.08 || 1;
      min -= pad; max += pad;
      function at(v) { return (v - min) / (max - min); }
      function put(cls, v) { var m = el("i", { cls: cls }); m.style.left = at(v) * 100 + "%"; return m; }
      function show(n, on) { n.style.display = on ? "" : "none"; }
      var band = put("bd", low), call = el("i", { cls: "cl", text: money(suggested) });
      var lo = el("i", { cls: "tk" }), hi = el("i", { cls: "tk", text: money(high) });
      var kids = [el("i", { cls: "tr" }), band, lo, hi], rows = [], keys = el("div", { cls: "lg", "aria-hidden": "true" }), used;
      band.style.width = (at(high) - at(low)) * 100 + "%";
      band.style.setProperty("--p", ((suggested - low) / (high - low || 1)) * 100 + "%");
      [[ons, "mo", "ONS ", "ONS average "], [now, "mc", "Now ", "Current rent "]].forEach(function (d) {
        if (!d[0]) return;
        var r = {
          v: d[0], s: put("st", d[0]), l: el("i", { cls: "lb", text: d[2] + money(d[0]) }),
          k: el("span", {}, [el("i", { cls: d[1] }), el("span", { text: d[3] + money(d[0]) })])
        };
        kids.push(put(d[1], d[0]), r.s, r.l);
        keys.appendChild(r.k);
        rows.unshift(r);
      });
      kids.push(put("ms", suggested), put("ca", suggested), call);
      var c = el("div", {
        cls: "ch" + (chart.n ? "" : " an"), role: "img",
        "aria-label": "Chart: likely range " + money(low) + " to " + money(high) + ", suggested rent " + money(suggested) +
          (now ? ", current rent " + money(now) : "") + (ons ? ", ONS average " + money(ons) : "") + "."
      }, kids);
      chart.n = 1;
      /* Place a label at x (px): centred, else starting at the marker, else ending at it; clamped to the chart; 6px clear of the rest of its row. */
      function fit(n, x, one) {
        show(n, 1);
        var W = c.clientWidth, w = n.offsetWidth, offs = one ? [w / 2] : [w / 2, 6, w - 6], i, l;
        for (i = 0; i < offs.length; i++) {
          l = Math.max(0, Math.min(W - w, x - offs[i]));
          if (used.every(function (u) { return l > u[1] + 6 || l + w < u[0] - 6; })) {
            used.push([l, l + w]);
            n.style.left = l + "px";
            return 1;
          }
        }
        show(n, 0);
      }
      function lay() {
        var W = c.clientWidth, miss = 0;
        if (!W) return;
        used = [];
        fit(call, at(suggested) * W, 1);
        rows.forEach(function (r) {
          var ok = fit(r.l, at(r.v) * W);
          show(r.s, ok); show(r.k, !ok);
          if (!ok) miss = 1;
        });
        show(keys, miss);
        used = [];
        lo.textContent = money(low);
        fit(lo, at(low) * W, 1);
        if (!fit(hi, at(high) * W, 1)) {
          used = [];
          lo.textContent = money(low) + " \u2013 " + money(high);
          fit(lo, at((low + high) / 2) * W, 1);
        }
      }
      out.appendChild(c);
      if (t) {
        // Premium: the tribunal's range, on the same scale.
        var tv = put("tv", t.low), tl = el("i", { cls: "tk", text: "Tribunal " + money(t.low) + " \u2013 " + money(t.high) });
        tv.style.width = Math.max((at(t.high) - at(t.low)) * 100, 1) + "%";
        if (at(t.low) + at(t.high) > 1) tl.style.right = (1 - at(t.high)) * 100 + "%";
        else tl.style.left = at(t.low) * 100 + "%";
        out.appendChild(el("div", { cls: "ch tb", "aria-hidden": "true" }, [el("i", { cls: "tr" }), tv, tl]));
      }
      out.appendChild(keys);
      lay();
      if (window.ResizeObserver) new ResizeObserver(lay).observe(c);
    }
    function result() {
      var b = Number(beds.value), e = data && data.estimate, rent = e ? Number(e.rent) : 0;
      out.textContent = "";
      if (cta) cta.style.display = rent > 0 ? "" : "none";
      if (!(rent > 0)) {
        out.appendChild(el("p", { text: data ? "Too few homes like this are advertised nearby to give an estimate." : note }));
        var only = localLine(b);
        if (only) out.appendChild(only);
        return;
      }
      var premium = Number(cond.value) || 0, why = [];
      if (premium) why.push("condition " + pc(premium));
      extras.forEach(function (x, i) { if (x.box.checked) { premium += x.pct; why.push(CONFIG.extras[i][0].toLowerCase() + " " + pc(x.pct)); } });
      var band = Math.max(0.03, Math.min(0.15, Number(e.band) || 0.15));
      var suggested = round5(rent * (1 + premium));
      var n = Number(data.count) || 0, r = Number(data.radius), days = Number(data.days);
      out.appendChild(el("div", { cls: "k", text: "Suggested rent" }));
      out.appendChild(el("div", { cls: "big" }, [el("span", { text: money(suggested) + " " }), el("small", { text: "a month" })]));
      if (on("yearly")) out.appendChild(el("p", { cls: "sub", text: money((suggested * 12) / 52) + " a week \u00b7 " + money(suggested * 12) + " a year" }));
      var low = round5(suggested * (1 - band)), high = round5(suggested * (1 + band));
      if (on("range")) out.appendChild(el("p", { text: "Likely range " + money(low) + " to " + money(high) + " a month." }));
      var t = data.tribunal, ta = t && String(t.area);
      t = t && on("tribunal") && t.count > 0 && t.high >= t.low && t.low > 0 && /^[A-Z0-9]{1,4}$/.test(ta) ? { low: +t.low, high: +t.high } : null;
      if (on("chart")) {
        chart(suggested, low, high, num(current.value), on("ons") && data.local && Number(data.local.median) > 0 ? Number(data.local.median) : null, t);
      }
      if (t) out.appendChild(el("p", {
        text: (data.tribunal.middle ? "The middle half of the rents the First-tier Tribunal set were " : "The First-tier Tribunal set rents of ") +
          money(t.low) + " to " + money(t.high) + " a month, in " + Number(data.tribunal.count) +
          " decisions on " + (b === 0 ? "studios" : b + "-bedroom homes") + " in " + (data.tribunal.scope === "area" ? "the " + ta + " postcode area" : ta) +
          " since " + Number(data.tribunal.since) + "."
      }));
      if (on("confidence")) out.appendChild(el("p", {
        text: "Confidence: " + (/^(High|Medium)$/.test(e.confidence) ? e.confidence : "Low") + ". Based on " + n + " similar homes advertised " +
          (r > 0 ? "within " + (r === 0.5 ? "half a mile" : r === 1 ? "1 mile" : r + " miles") : "in this postcode district") +
          (days > 0 ? " in the last " + days + " days" : "") + "."
      }));
      var now = num(current.value);
      if (now !== null) {
        var gap = suggested - now, pct = Math.abs((gap / now) * 100).toFixed(1);
        out.appendChild(el("p", {
          text: gap === 0 ? "In line with the current rent of " + money(now) + "."
            : money(Math.abs(gap)) + " a month (" + pct + "%) " + (gap > 0 ? "above" : "below") + " the current rent of " + money(now) +
              ", or " + money(Math.abs(gap) * 12) + " a year."
        }));
      }
      var ons = localLine(b);
      if (ons) out.appendChild(ons);
      if (on("method")) out.appendChild(el("details", {}, [
        el("summary", { text: "How this was worked out" }),
        el("p", {
          text: "Each advertised rent is adjusted to your property (bedrooms, bathrooms and furnishing), then weighted so that closer, newer and " +
            "more alike homes count for more. Weighted average " + money(rent) + "." +
            (why.length ? " Then " + why.join(", ") + " (" + pc(premium) + " in all)." : "") + " Rounded to the nearest \u00a35."
        })
      ]));
    }

    loc.addEventListener("input", lookupSoon);
    loc.addEventListener("blur", function () {
      if (loc.value.trim() && !normLoc(loc.value)) locErr.textContent = "Check the location";
    });
    [beds, baths, kind, furn].forEach(function (n) { n.addEventListener("change", lookupSoon); });
    cond.addEventListener("change", result);
    current.addEventListener("input", result);

    var preset = host.getAttribute("data-location");
    if (preset) loc.value = preset.slice(0, 10);
    result();
    if (normLoc(loc.value)) run();
  }

  function boot() {
    var hosts = document.querySelectorAll("[data-rent-estimator]");
    for (var i = 0; i < hosts.length; i++) mount(hosts[i]);
  }

  window.RentEstimator = { boot: boot, mount: mount };
  boot();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
})();
