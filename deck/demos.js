/* Interactive illustrations for slides 3, 4 and 7.
   Every value here is made up for teaching and is labelled
   "Illustration" on the slide. Nothing comes from a trained model. */
(function () {
  "use strict";

  var SVG = "http://www.w3.org/2000/svg";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function svg(tag, attrs, parent) {
    var n = document.createElementNS(SVG, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function html(tag, cls, text, parent) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }
  function cosine(a, b) {
    var dot = 0, na = 0, nb = 0;
    for (var i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
    return dot / Math.sqrt(na * nb);
  }
  function fmt(x) { return (x < 0 ? "−" : "") + Math.abs(x).toFixed(2); }

  /* A mouse click should not leave focus on a control, or the next
     Space press would re-trigger it instead of advancing the slide. */
  function blurIfPointer(e) { if (e.detail > 0 && e.currentTarget.blur) e.currentTarget.blur(); }

  /* ───────────── Slide 3 · input → encoder → vector ───────────── */
  (function pipelineDemo() {
    var root = document.getElementById("pipeline");
    if (!root) return;
    var cards = root.querySelectorAll(".stage-card");
    var zone = {};
    Array.prototype.forEach.call(root.querySelectorAll(".sc-demo"), function (z) { zone[z.getAttribute("data-step")] = z; });

    var examples = [
      { text: "a small cat",       v: [ 0.62, -0.41,  0.28,  0.71, -0.15,  0.33, -0.52,  0.18] },
      { text: "a red sports car",  v: [-0.31,  0.55, -0.48,  0.12,  0.67, -0.29,  0.21, -0.44] },
      { text: "an orange kitten",  v: [ 0.58, -0.36,  0.35,  0.66, -0.22,  0.29, -0.47,  0.25] },
      { text: "a delivery truck",  v: [-0.25,  0.61, -0.39,  0.05,  0.72, -0.35,  0.28, -0.51] }
    ];
    var index = 0;

    /* 1 · input */
    var chip = html("p", "sc-chip", "", zone.input);
    html("p", "sc-kind", "text input", zone.input);

    /* 2 · encoder: a small layered network whose nodes light in order */
    var net = svg("svg", { "class": "net", viewBox: "0 0 260 120", "aria-hidden": "true" }, zone.encoder);
    var layers = [4, 5, 3], xs = [30, 130, 230], nodes = [];
    var pos = layers.map(function (n, li) {
      var out = [];
      for (var i = 0; i < n; i++) out.push([xs[li], 60 + (i - (n - 1) / 2) * 25]);
      return out;
    });
    for (var li = 0; li < layers.length - 1; li++) {
      pos[li].forEach(function (a) { pos[li + 1].forEach(function (b) { svg("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }, net); }); });
    }
    pos.forEach(function (layer) {
      var row = [];
      layer.forEach(function (p) { row.push(svg("circle", { cx: p[0], cy: p[1], r: 9 }, net)); });
      nodes.push(row);
    });

    /* 3 · vector: eight signed bars and the first numbers */
    var bars = svg("svg", { "class": "bars", viewBox: "0 0 260 96", "aria-hidden": "true" }, zone.vector);
    svg("line", { "class": "axis", x1: 0, y1: 48, x2: 260, y2: 48 }, bars);
    var rects = [];
    for (var b = 0; b < 8; b++) rects.push(svg("rect", { x: 6 + b * 32, width: 22, y: 48, height: 0, rx: 3 }, bars));
    var nums = html("p", "vec-nums", "", zone.vector);

    /* 4 · use: nearest neighbour by cosine similarity */
    html("p", "use-label", "nearest stored item", zone.use);
    var hit = html("p", "use-hit", "", zone.use);
    var score = html("p", "use-score", "", zone.use);

    var timers = [];
    function later(fn, ms) { timers.push(setTimeout(fn, reduceMotion ? 0 : ms)); }
    function clear() { timers.forEach(clearTimeout); timers = []; }

    function setBars(v, on) {
      v.forEach(function (x, i) {
        var h = Math.abs(x) * 44;
        rects[i].setAttribute("height", h.toFixed(1));
        rects[i].setAttribute("y", (x >= 0 ? 48 - h : 48).toFixed(1));
        rects[i].setAttribute("class", x < 0 ? "neg" : "");
        rects[i].style.transformOrigin = x >= 0 ? "50% 100%" : "50% 0%";
        rects[i].style.transform = on ? "scaleY(1)" : "scaleY(0)";
        rects[i].style.transitionDelay = on && !reduceMotion ? (i * 40) + "ms" : "0ms";
      });
    }
    function lightLayer(li, on) { nodes[li].forEach(function (n) { n.classList.toggle("lit", on); }); }
    function feed(i, on) { cards[i].classList.toggle("is-fed", on); }

    function run() {
      clear();
      var ex = examples[index];
      var best = null;
      examples.forEach(function (o, i) {
        if (i === index) return;
        var s = cosine(ex.v, o.v);
        if (!best || s > best.s) best = { s: s, text: o.text };
      });

      // reset to empty
      chip.classList.add("is-off"); nums.classList.add("is-off");
      hit.classList.add("is-off"); score.classList.add("is-off");
      [0, 1, 2].forEach(function (l) { lightLayer(l, false); });
      [1, 2, 3].forEach(function (c) { feed(c, false); });
      setBars(ex.v, false);

      later(function () { chip.textContent = "“" + ex.text + "”"; chip.classList.remove("is-off"); }, 80);
      later(function () { feed(1, true); }, 520);
      later(function () { lightLayer(0, true); }, 760);
      later(function () { lightLayer(1, true); }, 980);
      later(function () { lightLayer(2, true); }, 1200);
      later(function () { feed(2, true); }, 1440);
      later(function () {
        setBars(ex.v, true);
        nums.textContent = "z = [" + ex.v.slice(0, 3).map(fmt).join(", ") + ", …]";
        nums.classList.remove("is-off");
      }, 1640);
      later(function () { feed(3, true); }, 2240);
      later(function () {
        hit.textContent = "“" + best.text + "”";
        score.textContent = "cosine similarity " + fmt(best.s);
        hit.classList.remove("is-off"); score.classList.remove("is-off");
      }, 2460);
      later(function () { [1, 2, 3].forEach(function (c) { feed(c, false); }); }, 3300);
    }

    var btn = document.getElementById("encode-next");
    btn.addEventListener("click", function (e) {
      blurIfPointer(e);
      index = (index + 1) % examples.length;
      run();
    });

    document.addEventListener("slidechange", function (e) {
      if (e.detail.id === "embedding") { clear(); timers.push(setTimeout(run, reduceMotion ? 0 : 700)); }
      else clear();
    });
    run();
  })();

  /* ───────────── Slide 4 · objective regroups the space ───────────── */
  (function scatterDemo() {
    var plot = document.getElementById("scatter");
    if (!plot) return;
    var caption = document.getElementById("scatter-caption");
    var radios = Array.prototype.slice.call(document.querySelectorAll("#objective .obj"));

    var W = 520, H = 330;
    plot.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg("rect", { "class": "plot-frame", x: 2, y: 2, width: W - 4, height: H - 4, rx: 16 }, plot);

    // 15 items: 5 each of cat (0), dog (1), bird (2). Each also has an
    // incidental "look" (lighting / background / noise) shared across classes.
    var jitter = [[-18,-10],[14,8],[-6,20],[22,-16],[0,0],[16,-20],[-20,12],[8,18],[-12,-4],[20,6],[-4,-22],[24,14],[-22,-6],[6,-12],[-10,22]];
    var looks = [[110, 95], [410, 95], [260, 255]];      // A: grouped by appearance
    var classes = [[105, 245], [260, 85], [415, 245]];   // C: grouped by class
    var items = [];
    for (var k = 0; k < 3; k++) for (var j = 0; j < 5; j++) items.push({ k: k, look: (k + j) % 3, n: items.length });

    function place(obj, it) {
      var L = looks[it.look], C = classes[it.k], J = jitter[it.n];
      if (obj === "A") return [L[0] + J[0] * 2.2, L[1] + J[1] * 1.7];
      if (obj === "B") return [0.6 * C[0] + 0.4 * L[0] + J[0] * 1.9, 0.6 * C[1] + 0.4 * L[1] + J[1] * 1.6];
      return [C[0] + J[0] * 1.1, C[1] + J[1] * 0.9];
    }

    var groups = items.map(function (it) {
      var g = svg("g", { "class": "spt" }, plot);
      if (it.k === 0) svg("circle", { "class": "shape k0", r: 13 }, g);
      else if (it.k === 1) svg("rect", { "class": "shape k1", x: -12, y: -12, width: 24, height: 24, rx: 3 }, g);
      else svg("path", { "class": "shape k2", d: "M0 -15 L14 11 L-14 11 Z" }, g);
      return g;
    });

    var captions = {
      A: "A · Grouped by look and noise: cats, dogs and birds are mixed together.",
      B: "B · Partly grouped by class: context helps, but the groups still overlap.",
      C: "C · Grouped by class: matching pairs were pulled together."
    };

    function select(obj) {
      radios.forEach(function (r) {
        var on = r.getAttribute("data-obj") === obj;
        r.classList.toggle("is-selected", on);
        r.setAttribute("aria-checked", on ? "true" : "false");
        r.setAttribute("tabindex", on ? "0" : "-1");
      });
      items.forEach(function (it, i) {
        var p = place(obj, it);
        groups[i].style.transform = "translate(" + p[0].toFixed(1) + "px," + p[1].toFixed(1) + "px)";
      });
      caption.textContent = captions[obj];
    }

    radios.forEach(function (r) {
      r.addEventListener("click", function (e) { blurIfPointer(e); select(r.getAttribute("data-obj")); });
      r.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); select(r.getAttribute("data-obj")); }
      });
    });

    // Start on A without animating the first layout.
    groups.forEach(function (g) { g.style.transition = "none"; });
    select("A");
    plot.getBoundingClientRect();
    groups.forEach(function (g) { g.style.transition = ""; });
  })();

  /* ───────────── Slide 7 · cosine similarity of two picks ───────────── */
  (function cosineDemo() {
    var plot = document.getElementById("cosine");
    if (!plot) return;
    var pairEl = document.getElementById("cos-pair");
    var valEl = document.getElementById("cos-value");
    var verdictEl = document.getElementById("cos-verdict");

    // Every vector sits in one quarter-turn (0°–90°), so no pair is more
    // than 90° apart and no cosine score is negative. Lengths differ on
    // purpose: cosine looks only at direction.
    var W = 520, H = 330, O = [140, 305], S = 265;
    plot.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg("line", { "class": "cos-axis", x1: O[0], y1: O[1], x2: W - 20, y2: O[1] }, plot);
    svg("line", { "class": "cos-axis", x1: O[0], y1: O[1], x2: O[0], y2: 14 }, plot);
    var arc = svg("path", { "class": "cos-arc", d: "" }, plot);
    var rayA = svg("line", { "class": "cos-ray a", x1: O[0], y1: O[1], x2: O[0], y2: O[1] }, plot);
    var rayB = svg("line", { "class": "cos-ray b", x1: O[0], y1: O[1], x2: O[0], y2: O[1] }, plot);
    svg("circle", { "class": "cos-origin", cx: O[0], cy: O[1], r: 5 }, plot);

    // Direction in degrees, length, label offset [dx, dy, anchor].
    // Animals near 0°, fruit near 47°, vehicles near 90°: animals and
    // vehicles come out unrelated; fruit is related to both, never negative.
    function polar(deg, len) { var r = deg * Math.PI / 180; return [len * Math.cos(r), len * Math.sin(r)]; }
    var words = [
      { w: "cat",    v: polar(1, 1.00),  l: [10, -20, "start"] },
      { w: "kitten", v: polar(5, 0.70),  l: [0, 30, "middle"] },
      { w: "dog",    v: polar(8, 0.86),  l: [12, -16, "start"] },
      { w: "apple",  v: polar(46, 0.95), l: [16, 0, "start"] },
      { w: "banana", v: polar(49, 0.72), l: [-16, 0, "end"] },
      { w: "car",    v: polar(87, 0.78), l: [16, 0, "start"] },
      { w: "truck",  v: polar(90, 1.00), l: [16, 0, "start"] }
    ];
    function xy(v) { return [O[0] + v[0] * S, O[1] - v[1] * S]; }

    var pts = words.map(function (d, i) {
      var p = xy(d.v);
      var g = svg("g", { "class": "wpt", tabindex: "0", role: "button", "aria-label": d.w, "data-point": i }, plot);
      svg("circle", { "class": "hit", cx: p[0], cy: p[1], r: 22 }, g);
      svg("circle", { "class": "pt-dot", cx: p[0], cy: p[1], r: 12 }, g);
      var t = svg("text", { x: p[0] + d.l[0], y: p[1] + d.l[1], "text-anchor": d.l[2], "dominant-baseline": "middle" }, g);
      t.textContent = d.w;
      return g;
    });

    var a = 0, b = 2;   // open on cat and dog

    function verdict(c) {
      if (c >= 0.8) return "very similar";
      if (c >= 0.4) return "related";
      return "unrelated";
    }

    function render() {
      pts.forEach(function (g, i) {
        g.classList.toggle("sel-a", i === a);
        g.classList.toggle("sel-b", i === b);
        g.setAttribute("aria-pressed", i === a || i === b ? "true" : "false");
      });
      var pa = xy(words[a].v);
      rayA.setAttribute("x2", pa[0]); rayA.setAttribute("y2", pa[1]);
      if (b == null) {
        rayB.setAttribute("x2", O[0]); rayB.setAttribute("y2", O[1]);
        arc.setAttribute("d", "");
        pairEl.textContent = words[a].w + " selected. Click a second word.";
        valEl.textContent = "–"; verdictEl.textContent = "";
        return;
      }
      var pb = xy(words[b].v);
      rayB.setAttribute("x2", pb[0]); rayB.setAttribute("y2", pb[1]);

      // Angle wedge between the two rays, drawn the short way round.
      var t1 = Math.atan2(words[a].v[1], words[a].v[0]);
      var t2 = Math.atan2(words[b].v[1], words[b].v[0]);
      var d = t2 - t1;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      var R = 46;
      var s = [O[0] + R * Math.cos(t1), O[1] - R * Math.sin(t1)];
      var e = [O[0] + R * Math.cos(t1 + d), O[1] - R * Math.sin(t1 + d)];
      var sweep = d > 0 ? 0 : 1;
      arc.setAttribute("d", "M" + O[0] + " " + O[1] + " L" + s[0].toFixed(1) + " " + s[1].toFixed(1) +
        " A" + R + " " + R + " 0 0 " + sweep + " " + e[0].toFixed(1) + " " + e[1].toFixed(1) + " Z");

      var c = cosine(words[a].v, words[b].v);
      pairEl.textContent = words[a].w + " and " + words[b].w;
      valEl.textContent = fmt(c);
      verdictEl.textContent = verdict(c);
    }

    function pick(i) {
      if (b != null) { a = i; b = null; }       // start a new pair
      else if (i !== a) { b = i; }             // complete the pair
      render();
    }

    pts.forEach(function (g, i) {
      g.addEventListener("click", function (e) { if (e.detail > 0) g.blur && g.blur(); pick(i); });
      g.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); pick(i); }
      });
    });
    render();
  })();
})();
