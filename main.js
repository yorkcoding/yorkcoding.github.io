// Nicholas York: personal site. Vanilla JS, no libraries, no network calls except the site's own JSON.
// Each part checks that its elements exist, so write-up pages can load this file too.

// ---------- Light/dark toggle ----------
// Starts from the system setting; a click sets data-theme on <html> and remembers it.
// (The inline script in <head> applies a remembered choice before first paint.)
(function () {
  "use strict";
  var btn = document.getElementById("theme-toggle");
  if (!btn) return;
  var root = document.documentElement;
  var system = window.matchMedia("(prefers-color-scheme: dark)");

  function current() {
    var t = root.getAttribute("data-theme");
    return t === "light" || t === "dark" ? t : (system.matches ? "dark" : "light");
  }
  function sync() {
    var mode = current();
    btn.setAttribute("data-mode", mode);
    btn.setAttribute("aria-label", mode === "dark" ? "Switch to light theme" : "Switch to dark theme");
  }
  btn.addEventListener("click", function () {
    var next = current() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) { /* private mode etc.: still switches */ }
    sync();
  });
  if (system.addEventListener) system.addEventListener("change", sync);
  sync();
})();

// ---------- Copy email from the bar icon ----------
// Copies the address and shows "Copied"; if copying isn't possible, the link opens the mail app.
(function () {
  "use strict";
  var link = document.getElementById("copy-email");
  var note = document.getElementById("copied");
  if (!link || !note) return;
  var address = link.getAttribute("href").replace(/^mailto:/, "");
  var timer;

  link.addEventListener("click", function (e) {
    if (!navigator.clipboard || !window.isSecureContext) return;   // plain mailto
    e.preventDefault();
    navigator.clipboard.writeText(address).then(function () {
      note.textContent = "Copied";
      note.classList.add("show");
      clearTimeout(timer);
      timer = setTimeout(function () { note.classList.remove("show"); note.textContent = ""; }, 1600);
    }, function () {
      window.location.href = link.getAttribute("href");
    });
  });
})();

// ---------- Highlight the bar link for the section in view ----------
(function () {
  "use strict";
  var links = document.querySelectorAll('.nav-links a[href^="#"]');
  if (!links.length || !window.IntersectionObserver) return;
  var byId = {};
  Array.prototype.forEach.call(links, function (a) { byId[a.getAttribute("href").slice(1)] = a; });

  var bar = links[0].closest(".nav-links");

  function setActive(id) {
    Array.prototype.forEach.call(links, function (a) {
      var on = a === byId[id];
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    // On phones the links scroll sideways: keep the highlighted one visible (only the bar scrolls).
    var a = byId[id];
    if (a && bar.scrollWidth > bar.clientWidth) {
      var left = a.offsetLeft - bar.offsetLeft, right = left + a.offsetWidth;
      if (left < bar.scrollLeft || right > bar.scrollLeft + bar.clientWidth - 16) {
        bar.scrollLeft = Math.max(0, left - 8);
      }
    }
  }

  // A section is "in view" when it crosses a thin band about a third of the way down the screen.
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) setActive(entry.target.id);
      else if (byId[entry.target.id] && byId[entry.target.id].classList.contains("active")) setActive(null);
    });
  }, { rootMargin: "-33% 0px -62% 0px" });

  Object.keys(byId).forEach(function (id) {
    var section = document.getElementById(id);
    if (section) observer.observe(section);
  });
})();

// ---------- Small DOM helper shared by News and Projects ----------
function el(tag, attrs, children) {
  var node = document.createElement(tag);
  if (attrs) {
    Object.keys(attrs).forEach(function (k) {
      if (k === "text") node.textContent = attrs[k];
      else node.setAttribute(k, attrs[k]);
    });
  }
  (children || []).forEach(function (c) { if (c) node.appendChild(c); });
  return node;
}

// ---------- News (news.json: date "YYYY-MM" or "Season YYYY", text, optional link), newest first ----------
(function () {
  "use strict";
  var section = document.getElementById("news");
  var list = document.getElementById("news-list");
  var more = document.getElementById("news-more");
  if (!section || !list) return;
  var SHOWN = 5;
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // A season (when the exact month isn't known) sorts as its middle month and is shown as written.
  var SEASON = { winter: "01", spring: "04", summer: "07", fall: "10", autumn: "10" };

  function parse(date) {
    var s = String(date).trim(), m;
    if ((m = /^(\d{4})-(\d{2})$/.exec(s))) {
      var month = parseInt(m[2], 10);
      return { key: s, label: (MONTHS[month - 1] || "") + " " + m[1], datetime: s };
    }
    if ((m = /^([A-Za-z]+)\s+(\d{4})$/.exec(s)) && SEASON[m[1].toLowerCase()]) {
      return { key: m[2] + "-" + SEASON[m[1].toLowerCase()], label: s, datetime: m[2] };
    }
    return { key: s, label: s, datetime: null };
  }

  function render(items) {
    // Newest first; entries with the same sort date keep their order in the file.
    items = items.map(function (item, i) { return { item: item, i: i, d: parse(item.date) }; })
      .sort(function (a, b) { return b.d.key.localeCompare(a.d.key) || a.i - b.i; });
    if (!items.length) return;

    items.forEach(function (x, i) {
      var item = x.item;
      var text = item.link ? el("a", { href: item.link, text: item.text }) : el("span", { text: item.text });
      var time = x.d.datetime ? el("time", { datetime: x.d.datetime, text: x.d.label.trim() }) : el("span", { class: "news-date", text: x.d.label });
      var li = el("li", null, [time, text]);
      if (i >= SHOWN) li.hidden = true;
      list.appendChild(li);
    });
    section.hidden = false;

    if (items.length > SHOWN && more) {
      more.hidden = false;
      more.textContent = "Show all (" + items.length + ")";
      more.addEventListener("click", function () {
        var expand = more.getAttribute("aria-expanded") !== "true";
        Array.prototype.forEach.call(list.children, function (li, i) { if (i >= SHOWN) li.hidden = !expand; });
        more.setAttribute("aria-expanded", String(expand));
        more.textContent = expand ? "Show fewer" : "Show all (" + items.length + ")";
      });
    }
  }

  fetch("news.json")
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(render)
    .catch(function () { /* no news section without news */ });
})();

// ---------- Projects (projects.json) ----------
// Featured projects are cards; the rest go under "More projects". Array order decides display order.
(function () {
  "use strict";
  var featured = document.getElementById("featured");
  if (!featured) return;
  var more = document.getElementById("more");
  var moreWrap = document.getElementById("more-wrap");
  var filters = document.getElementById("filters");
  var status = document.getElementById("filter-status");
  var GITHUB = "https://github.com/yorkcoding/";
  var NS = "http://www.w3.org/2000/svg";

  function svgEl(tag, attrs, text) {
    var node = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    if (text != null) node.textContent = text;
    return node;
  }

  function titleNode(p, level) {
    var heading = el(level);
    var url = p.repo ? GITHUB + p.repo : p.link;
    if (url) heading.appendChild(el("a", { href: url, text: p.title }));
    else heading.textContent = p.title;
    return heading;
  }

  function badges(p) {
    var items = [];
    if (p.status === "in progress") items.push(el("li", { class: "badge badge-progress", text: "In progress" }));
    if (p.team) items.push(el("li", { class: "badge", text: p.team }));
    if (p.award) items.push(el("li", { class: "badge badge-award", text: p.award }));
    return items.length ? el("ul", { class: "badges", "aria-label": "Details" }, items) : null;
  }

  function list(cls, values, label) {
    if (!values || !values.length) return null;
    var attrs = { class: cls };
    if (label) attrs["aria-label"] = label;
    return el("ul", attrs, values.map(function (v) { return el("li", { text: v }); }));
  }

  function links(p) {
    var items = [];
    if (p.writeup) items.push(el("a", { href: "writeups/" + encodeURIComponent(p.writeup) + ".html", text: "Read the write-up →" }));
    if (p.repo) items.push(el("a", { href: GITHUB + p.repo, text: "Code on GitHub" }));
    if (p.link) items.push(el("a", { href: p.link, text: "Read more" }));
    return items.length ? el("p", { class: "project-links" }, items) : null;
  }

  // Horizontal bars that start at zero. Each bar sits on a faint track that spans the full scale
  // (chart.max, or the largest value); its value and unit sit in a column right of the track.
  function chart(c) {
    var W = 320, LABEL = 17, BAR = 12, GAP = 12, ROOM = 104;
    var bars = c.bars || [];
    var max = c.max || Math.max.apply(null, bars.map(function (b) { return b.value; }));
    var scale = W - ROOM;
    var rowH = LABEL + BAR + GAP;
    var H = bars.length * rowH - GAP;
    var summary = c.title + ": " + bars.map(function (b) { return b.label + ", " + b.text; }).join("; ");
    var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": summary });
    bars.forEach(function (b, i) {
      var y = i * rowH;
      var w = Math.max(b.value > 0 ? 1.5 : 0, scale * b.value / max);
      svg.appendChild(svgEl("text", { class: "label", x: 0, y: y + 12.5 }, b.label));
      svg.appendChild(svgEl("rect", { class: "track", x: 0, y: y + LABEL, width: scale, height: BAR, rx: 2 }));
      svg.appendChild(svgEl("rect", { class: "bar" + (b.highlight ? " hi" : ""), x: 0, y: y + LABEL, width: w.toFixed(1), height: BAR, rx: 2 }));
      svg.appendChild(svgEl("text", { class: "value", x: scale + 8, y: y + LABEL + BAR - 1.5 }, b.text));
    });
    return el("figure", { class: "visual chart" }, [el("figcaption", { text: c.title }), svg]);
  }

  // One bar that starts at zero and spans the total (the sum of the segments), split into segments,
  // with a legend row per segment giving its label and value. Tones: "good", "mild", "other".
  function stacked(c) {
    var W = 320, BAR = 18, ROW = 19, TOP = BAR + 14;
    var segs = c.segments || [];
    var total = segs.reduce(function (sum, s) { return sum + s.value; }, 0);
    var H = TOP + segs.length * ROW - 5;
    var summary = c.title + ": " + segs.map(function (s) { return s.label + ", " + s.text; }).join("; ");
    var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": summary });
    var x = 0;
    segs.forEach(function (s, i) {
      var w = W * s.value / total;
      svg.appendChild(svgEl("rect", { class: "seg seg-" + (s.tone || "other"), x: x.toFixed(1), y: 0, width: w.toFixed(1), height: BAR }));
      x += w;
      var y = TOP + i * ROW;
      svg.appendChild(svgEl("rect", { class: "seg seg-" + (s.tone || "other"), x: 0, y: y - 9.5, width: 10, height: 10, rx: 2 }));
      svg.appendChild(svgEl("text", { class: "label", x: 17, y: y }, s.label));
      svg.appendChild(svgEl("text", { class: "value", x: W, y: y, "text-anchor": "end" }, s.text));
    });
    return el("figure", { class: "visual chart" }, [el("figcaption", { text: c.title }), svg]);
  }

  // A screenshot (the "image" field) replaces the chart.
  function visual(p) {
    if (p.image) {
      return el("figure", { class: "visual shot" }, [
        el("img", { src: p.image, alt: p.imageAlt || "Screenshot of " + p.title, loading: "lazy", decoding: "async" })
      ]);
    }
    var c = p.chart;
    if (!c) return null;
    if (c.type === "stacked") return c.segments && c.segments.length ? stacked(c) : null;
    return c.bars && c.bars.length ? chart(c) : null;
  }

  // "area" is a list (a project can sit in several areas); a single string also works.
  function areasOf(p) {
    return Array.isArray(p.area) ? p.area : p.area ? [p.area] : [];
  }

  function card(p, isFeatured) {
    var head = el("div", { class: "project-head" }, [
      titleNode(p, isFeatured ? "h3" : "h4"),
      el("p", { class: "dates", text: p.dates })
    ]);
    var areas = areasOf(p);
    var node = el("li", isFeatured ? { class: "project" } : null, [
      areas.length ? el("p", { class: "area", text: areas.join(" · ") }) : null,
      head,
      badges(p),
      el("p", { class: "summary", text: p.summary }),
      list("highlights", p.highlights),
      visual(p),
      links(p),
      list("tags", p.tech, "Technologies")
    ]);
    node.areas = areas;
    return node;
  }

  function setupFilters(projects) {
    var areas = [];
    projects.forEach(function (p) {
      areasOf(p).forEach(function (a) { if (areas.indexOf(a) < 0) areas.push(a); });
    });
    if (areas.length < 2 || !filters) return;
    var buttons = ["All"].concat(areas).map(function (area) {
      return el("button", { class: "filter", type: "button", "data-area": area, "aria-pressed": String(area === "All"), text: area });
    });
    buttons.forEach(function (b) { filters.appendChild(b); });
    filters.hidden = false;

    filters.addEventListener("click", function (e) {
      var b = e.target.closest(".filter");
      if (!b) return;
      var area = b.getAttribute("data-area");
      buttons.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      var shown = 0, moreShown = 0;
      [featured, more].forEach(function (ul) {
        Array.prototype.forEach.call(ul.children, function (li) {
          var match = area === "All" || (li.areas || []).indexOf(area) >= 0;
          li.hidden = !match;
          if (match) { shown++; if (ul === more) moreShown++; }
        });
      });
      moreWrap.hidden = moreShown === 0;
      if (status) status.textContent = area === "All" ? "Showing all " + projects.length + " projects"
        : "Showing " + shown + " of " + projects.length + " projects: " + area;
    });
  }

  function render(projects) {
    projects.forEach(function (p) {
      if (p.featured) featured.appendChild(card(p, true));
      else more.appendChild(card(p, false));
    });
    moreWrap.hidden = !more.children.length;
    setupFilters(projects);
  }

  function fail() {
    var msg = el("li", { class: "note" });
    msg.append("Projects could not be loaded. See ");
    msg.appendChild(el("a", { href: "https://github.com/yorkcoding", text: "my GitHub" }));
    msg.append(" or ");
    msg.appendChild(el("a", { href: "resume.pdf", text: "my resume" }));
    msg.append(".");
    featured.appendChild(msg);
  }

  fetch("projects.json")
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(render)
    .catch(fail);
})();

// ---------- Decorative vine in the left margin ----------
// The stem grows with scroll (stroke-dashoffset); a leaf unfurls beside each section heading as the
// stem reaches it. The SVG is only as wide as the gutter left of the content and starts below the
// top bar, so it can never overlap text. Colors come from CSS variables, so it follows the theme.
// Reduced motion: fully grown, static.
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var svg = document.querySelector(".vine");
  var hero = document.querySelector(".hero");
  if (!svg || !hero || !window.requestAnimationFrame) return;
  var stem = svg.querySelector(".vine-stem");
  var leafLayer = svg.querySelector(".vine-leaves");
  var topbar = document.querySelector(".topbar");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  var v = null;            // current geometry: { total, ys, ls, leaves }
  var scrollQueued = false;
  var buildQueued = false;

  // Same "random" wobble on every visit.
  function seeded(seed) {
    return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  }

  // Left edge of the content column, in page pixels.
  function gutterWidth() {
    return hero.getBoundingClientRect().left + parseFloat(getComputedStyle(hero).paddingLeft);
  }

  function pageY(node) {
    var r = node.getBoundingClientRect();
    return r.top + window.pageYOffset + r.height / 2;
  }

  // A pointed leaf with its base at (0,0), lying along +x, symmetric about the x axis.
  function leafShape(L) {
    var w = L * 0.3;
    return "M0 0C" + L * 0.2 + " " + -w + " " + L * 0.66 + " " + -w + " " + L + " 0" +
           "C" + L * 0.72 + " " + w + " " + L * 0.28 + " " + w + " 0 0Z";
  }

  // Stem length at which the stem reaches page height y (the stem only ever moves downward).
  function lengthAtY(y) {
    var ys = v.ys, lo = 0, hi = ys.length - 1;
    if (y <= ys[0]) return 0;
    if (y >= ys[hi]) return v.total;
    while (hi - lo > 1) {
      var mid = (lo + hi) >> 1;
      if (ys[mid] < y) lo = mid; else hi = mid;
    }
    var t = (y - ys[lo]) / (ys[hi] - ys[lo]);
    return v.ls[lo] + t * (v.ls[hi] - v.ls[lo]);
  }

  function build() {
    buildQueued = false;
    // Phones and narrow windows have only a ~20px gutter: leaves become specks and the stem
    // crowds the content, so the vine shows only where there is a real margin.
    var gutter = gutterWidth();
    if (gutter < 60) { svg.style.display = "none"; v = null; return; }
    svg.style.display = "";

    var width = Math.floor(gutter - 4);           // keep a few px clear of the content edge
    var footer = document.querySelector(".footer");
    var top = (topbar ? topbar.offsetHeight : 0) + 24;
    var end = footer.getBoundingClientRect().bottom + window.pageYOffset - 32;
    var height = Math.ceil(end + 8);

    svg.setAttribute("width", width);
    svg.setAttribute("height", height);
    svg.setAttribute("viewBox", "0 0 " + width + " " + height);

    // Wavy stem through jittered points, smoothed with Catmull-Rom → cubic Bézier.
    var rand = seeded(7);
    var cx = Math.max(width * 0.5, width - 90);
    var amp = Math.min(11, width * 0.06);
    var step = 140;
    var pts = [];
    var n = Math.max(2, Math.round((end - top) / step));
    for (var i = 0; i <= n; i++) {
      var x = cx + amp * Math.sin(i * 0.85 + 0.6) + amp * 0.45 * (rand() - 0.5);
      pts.push([x, top + (end - top) * i / n]);
    }
    var d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1];
    for (var k = 0; k < pts.length - 1; k++) {
      var p0 = pts[k - 1] || pts[k], p1 = pts[k], p2 = pts[k + 1], p3 = pts[k + 2] || p2;
      d += "C" + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + " " + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) +
           " " + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + " " + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) +
           " " + p2[0].toFixed(1) + " " + p2[1];
    }
    stem.setAttribute("d", d);

    var total = stem.getTotalLength();
    var ys = [], ls = [];
    for (var s = 0; s <= total; s += 6) { ys.push(stem.getPointAtLength(s).y); ls.push(s); }
    ys.push(stem.getPointAtLength(total).y); ls.push(total);
    v = { total: total, ys: ys, ls: ls, leaves: [] };

    stem.style.strokeDasharray = total;
    stem.style.strokeDashoffset = total;

    // Leaves: one at each numbered section heading (pointing toward it, with a smaller one opposite),
    // and small ones spaced along the stem in between.
    while (leafLayer.firstChild) leafLayer.removeChild(leafLayer.firstChild);
    var headingYs = Array.prototype.map.call(document.querySelectorAll("h2:not(.subhead)"), pageY);

    function addLeaf(y, side, L, shade) {
      var len = lengthAtY(y);
      var p = stem.getPointAtLength(len);
      var room = side > 0 ? width - p.x - 2 : p.x - 2;
      L = Math.min(L, room);
      if (L < 4) return;
      var angle = side > 0 ? -28 - rand() * 14 : -152 + rand() * 14;
      var pos = document.createElementNS(NS, "g");
      pos.setAttribute("transform", "translate(" + p.x.toFixed(1) + " " + p.y.toFixed(1) + ") rotate(" + angle.toFixed(1) + ")");
      var leaf = document.createElementNS(NS, "g");
      leaf.setAttribute("class", "leaf leaf-" + shade);
      var blade = document.createElementNS(NS, "path");
      blade.setAttribute("d", leafShape(L));
      leaf.appendChild(blade);
      if (L >= 12) {
        var rib = document.createElementNS(NS, "path");
        rib.setAttribute("class", "rib");
        rib.setAttribute("d", "M1 0Q" + L * 0.5 + " " + -L * 0.03 + " " + L * 0.82 + " 0");
        leaf.appendChild(rib);
      }
      pos.appendChild(leaf);
      leafLayer.appendChild(pos);
      v.leaves.push({ el: leaf, len: len });
    }

    var big = 24, small = 15;
    headingYs.forEach(function (hy) {
      addLeaf(hy, 1, big, 1);
      addLeaf(hy + 16, -1, small, 2);
    });
    var side = -1, shade = 0, gap = 190;
    for (var ly = top + gap * 0.6; ly < end - 20; ly += gap * (0.85 + rand() * 0.3)) {
      var nearHeading = headingYs.some(function (hy) { return Math.abs(hy - ly) < 70; });
      if (nearHeading) continue;
      addLeaf(ly, side, small * (0.75 + rand() * 0.35), (shade++ % 3) + 1);
      side = -side;
    }

    // A rebuild (load, content rendering, filtering, resize) places what is already grown without
    // animating; only scrolling grows the stem and unfurls leaves.
    svg.classList.add("vine-static");
    update();
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { svg.classList.remove("vine-static"); });
    });
  }

  function update() {
    scrollQueued = false;
    if (!v) return;
    var grown;
    if (reduce.matches) {
      grown = v.total;
    } else {
      var doc = document.documentElement;
      var atBottom = window.pageYOffset + window.innerHeight >= doc.scrollHeight - 4;
      grown = atBottom ? v.total : lengthAtY(window.pageYOffset + window.innerHeight * 0.8);
    }
    stem.style.strokeDashoffset = v.total - grown;
    v.leaves.forEach(function (l) { l.el.classList.toggle("on", l.len <= grown + 1); });
  }

  function queueUpdate() {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(update); }
  }
  function queueBuild() {
    if (!buildQueued) { buildQueued = true; requestAnimationFrame(build); }
  }

  window.addEventListener("scroll", queueUpdate, { passive: true });
  window.addEventListener("resize", queueBuild);
  if (reduce.addEventListener) reduce.addEventListener("change", queueUpdate);
  // The page changes height when news/projects render or a filter is applied; rebuild to line up.
  if (window.ResizeObserver) new ResizeObserver(queueBuild).observe(document.body);
  queueBuild();
})();
