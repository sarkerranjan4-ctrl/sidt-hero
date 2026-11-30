/* Slide navigation, scaling, footer counter, speaker notes and the
   presenter window. Plain script, no modules, so it runs from file://. */
(function () {
  "use strict";

  var stage = document.getElementById("stage");
  var slides = Array.prototype.slice.call(stage.querySelectorAll(".slide"));
  var total = slides.length;
  var current = 0;

  var notesPanel = document.getElementById("notes");
  var notesBody = document.getElementById("notes-body");
  var notesSlide = document.getElementById("notes-slide");
  var notesPresenter = document.getElementById("notes-presenter");
  var notesNext = document.getElementById("notes-next");
  var toast = document.getElementById("toast");

  /* Footer on every slide: course code left, counter right. */
  slides.forEach(function (slide, i) {
    var foot = document.createElement("footer");
    foot.className = "foot";
    foot.innerHTML =
      '<span>SIDT_CSE-2026</span>' +
      '<span class="count"><b>' + (i + 1) + '</b><span> / ' + total + '</span></span>';
    slide.appendChild(foot);
  });

  /* ── Fit ─────────────────────────────────────────────────────
     Windows closer to 4:3 than 16:9 (e.g. a 1024×768 projector) get a
     1600×1200 stage with reflowed layouts instead of a letterbox. */
  function fit() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var is43 = vw / vh < 1.55;
    var w = is43 ? 1600 : 1920, h = is43 ? 1200 : 1080;
    stage.classList.toggle("is-43", is43);
    stage.style.setProperty("--stage-w", w + "px");
    stage.style.setProperty("--stage-h", h + "px");
    stage.style.setProperty("--scale", Math.min(vw / w, vh / h));
    measureTitles(slides);
  }

  /* A title that wraps to two lines pushes its content down by the extra line. */
  function measureTitles(list) {
    list.forEach(function (slide) {
      var t = slide.querySelector(".title");
      if (!t) return;
      var line = parseFloat(getComputedStyle(t).lineHeight);
      var extra = Math.max(0, t.offsetHeight - line);
      slide.style.setProperty("--title-extra", Math.round(extra) + "px");
    });
  }

  function titleOf(slide) {
    var h = slide && slide.querySelector("h1, h2");
    return h ? h.textContent.trim() : "";
  }
  function notesOf(slide) {
    var tpl = slide.querySelector("template.notes");
    return tpl ? tpl.content.cloneNode(true) : document.createDocumentFragment();
  }

  function renderNotes() {
    var slide = slides[current];
    notesSlide.textContent = "Slide " + (current + 1) + " of " + total;
    notesPresenter.textContent = "Presenter: " + (slide.getAttribute("data-presenter") || "");
    notesNext.textContent = current < total - 1 ? "Next: " + titleOf(slides[current + 1]) : "Last slide";
    notesBody.innerHTML = "";
    notesBody.appendChild(notesOf(slide));
    notesPanel.scrollTop = 0;
  }

  /* ── Navigation ──────────────────────────────────────────── */
  function go(index, fromHash) {
    index = Math.max(0, Math.min(total - 1, index));
    var prev = slides[current];
    var next = slides[index];
    if (prev !== next) {
      prev.classList.remove("is-active");
      prev.setAttribute("aria-hidden", "true");
    }
    next.classList.add("is-active");
    next.removeAttribute("aria-hidden");
    if (document.activeElement && document.activeElement !== document.body && prev.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    var changed = current !== index || !fromHash;
    current = index;
    document.body.setAttribute("data-theme", next.classList.contains("dark") ? "dark" : "light");
    if (!fromHash) {
      var hash = "#" + (index + 1);
      if (location.hash !== hash) history.replaceState(null, "", hash);
    }
    renderNotes();
    updatePresenter();
    if (changed) document.dispatchEvent(new CustomEvent("slidechange", { detail: { index: index, id: next.id } }));
  }

  function fromHash() {
    var n = parseInt(location.hash.replace("#", ""), 10);
    if (!isNaN(n)) return n - 1;
    var byId = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    var i = slides.indexOf(byId);
    return i >= 0 ? i : 0;
  }

  function toggleNotes() {
    notesPanel.hidden = !notesPanel.hidden;
    if (!notesPanel.hidden) renderNotes();
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      var el = document.documentElement;
      if (el.requestFullscreen) el.requestFullscreen().catch(function () {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  }

  var toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 5000);
  }

  /* One key handler for both windows. `inPresenter` limits what the
     presenter window can trigger on the projector. */
  function handleKey(e, inPresenter) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target;
    var onControl = t && t.closest && t.closest("button, [role='radio'], [role='button']");
    // Space/Enter on a focused demo control operates the control.
    if ((e.key === " " || e.key === "Enter") && onControl) return;
    switch (e.key) {
      case "ArrowRight": case "ArrowDown": case "PageDown":
      case " ": case "Spacebar": case "Enter":
        e.preventDefault(); go(current + 1); break;
      case "ArrowLeft": case "ArrowUp": case "PageUp": case "Backspace":
        e.preventDefault(); go(current - 1); break;
      case "Home": e.preventDefault(); go(0); break;
      case "End": e.preventDefault(); go(total - 1); break;
      case "n": case "N":
        if (!inPresenter) { e.preventDefault(); toggleNotes(); } break;
      case "p": case "P":
        if (!inPresenter) { e.preventDefault(); openPresenter(); } break;
      case "f": case "F":
        if (!inPresenter) { e.preventDefault(); toggleFullscreen(); } break;
      default:
        if (/^[1-9]$/.test(e.key)) go(parseInt(e.key, 10) - 1);
    }
  }
  document.addEventListener("keydown", function (e) { handleKey(e, false); });

  /* ── Presenter window ────────────────────────────────────────
     A blank pop-up that this window writes and drives directly.
     about:blank inherits this page's origin, so it works from file://
     with no server, BroadcastChannel or storage events. */
  var pw = null;
  var pdoc = null;
  var timer = { start: 0, paused: 0, running: false, tick: null };

  var PRESENTER_CSS = [
    "html, body.presenter { height: 100%; }",
    "body.presenter { overflow: hidden; margin: 0; background: #10102E; color: #F2F3FD; font-family: var(--sans);",
    "  display: grid; grid-template-rows: auto minmax(0, 1fr) auto; }",
    ".pr-bar { display: flex; align-items: center; gap: 28px; padding: 14px 24px; border-bottom: 2px solid rgba(201,204,242,0.16); }",
    ".pr-count { font-size: 26px; color: var(--on-dark-soft); font-variant-numeric: tabular-nums; white-space: nowrap; }",
    ".pr-count b { font-size: 44px; color: var(--amber); }",
    ".pr-who { flex: 1; font-size: 20px; color: var(--on-dark-soft); }",
    ".pr-timer { display: flex; align-items: center; gap: 12px; }",
    ".pr-time { font-weight: 700; font-size: 44px; font-variant-numeric: tabular-nums; min-width: 4.2ch; text-align: right; }",
    ".pr-time.is-paused { color: var(--on-dark-soft); }",
    ".pr-btn { font: 700 18px/1 var(--sans); color: #fff; background: transparent; border: 2px solid #6E73B8; border-radius: 10px; padding: 10px 16px; cursor: pointer; }",
    ".pr-btn:hover { background: rgba(110,115,184,0.25); }",
    ".pr-main { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 28px; padding: 20px 24px; min-height: 0; }",
    ".pr-notes { overflow: auto; min-height: 0; padding-right: 8px; scrollbar-color: var(--slate) transparent; }",
    ".pr-title { font-family: var(--serif); font-size: 30px; line-height: 1.2; color: #fff; }",
    ".pr-body { margin-top: 14px; font-size: 24px; line-height: 1.5; max-width: 68ch; }",
    ".pr-body p + p, .pr-body p + ul, .pr-body ul + p { margin-top: 12px; }",
    ".pr-body ul { list-style: disc; padding-left: 1.3em; }",
    ".pr-body em { color: var(--on-dark-soft); }",
    ".pr-side { display: flex; flex-direction: column; gap: 18px; min-height: 0; overflow: hidden; }",
    ".pr-side figure { margin: 0; }",
    ".pr-side figcaption { font-size: 18px; font-weight: 700; color: var(--on-dark-soft); margin-bottom: 8px; }",
    ".pr-side .is-next figcaption { color: var(--amber); }",
    ".pv { position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 10px; background: #fff; }",
    ".pv-stage { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; transform-origin: 0 0; }",
    ".pv .slide { visibility: visible; opacity: 1; transition: none; }",
    ".pv .enter, .pv .spt, .pv .bars rect { animation: none !important; transition: none !important; }",
    ".pv-end { display: grid; place-items: center; height: 100%; background: #1E1E4A; color: var(--on-dark-soft); font-size: 22px; }",
    ".pr-keys { padding: 10px 24px 14px; font-size: 16px; color: var(--on-dark-soft); border-top: 2px solid rgba(201,204,242,0.12); }"
  ].join("\n");

  function presenterHTML() {
    var base = location.href.split("#")[0];
    return '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
      '<title>Presenter · SIDT Group 15</title>' +
      '<base href="' + base.replace(/"/g, "&quot;") + '">' +
      '<link rel="stylesheet" href="styles.css"><style>' + PRESENTER_CSS + '</style></head>' +
      '<body class="presenter">' +
      '<header class="pr-bar">' +
        '<p class="pr-count">Slide <b id="pr-num">1</b> / ' + total + '</p>' +
        '<p class="pr-who" id="pr-who"></p>' +
        '<div class="pr-timer"><span class="pr-time" id="pr-time">0:00</span>' +
        '<button type="button" class="pr-btn" id="pr-pause">Pause</button>' +
        '<button type="button" class="pr-btn" id="pr-reset">Reset</button></div>' +
      '</header>' +
      '<main class="pr-main">' +
        '<section class="pr-notes" aria-label="Speaker notes"><h1 class="pr-title" id="pr-title"></h1><div class="pr-body" id="pr-body"></div></section>' +
        '<aside class="pr-side">' +
          '<figure><figcaption>Now on screen</figcaption><div class="pv" id="pv-now"></div></figure>' +
          '<figure class="is-next"><figcaption id="pr-next-label">Next</figcaption><div class="pv" id="pv-next"></div></figure>' +
        '</aside>' +
      '</main>' +
      '<footer class="pr-keys">Right arrow, Space or Page Down: next slide · Left arrow or Page Up: previous · Keys work in this window and the slide window</footer>' +
      '</body></html>';
  }

  function openPresenter() {
    if (pw && !pw.closed) { pw.focus(); return; }
    pw = window.open("", "sidt-presenter", "width=1280,height=800");
    if (!pw) { showToast("The browser blocked the presenter window. Allow pop-ups for this page, then press P again."); return; }
    pdoc = pw.document;
    pdoc.open();
    pdoc.write(presenterHTML());
    pdoc.close();

    pdoc.addEventListener("keydown", function (e) { handleKey(e, true); });
    pdoc.getElementById("pr-pause").addEventListener("click", function (e) { if (e.detail > 0) e.currentTarget.blur(); togglePause(); });
    pdoc.getElementById("pr-reset").addEventListener("click", function (e) { if (e.detail > 0) e.currentTarget.blur(); resetTimer(); });
    pw.addEventListener("resize", scalePreviews);
    pw.addEventListener("beforeunload", function () { pw = null; pdoc = null; stopTick(); });

    resetTimer();
    updatePresenter();
    // Fonts in the new window load asynchronously; re-measure once they land.
    if (pdoc.fonts && pdoc.fonts.ready) pdoc.fonts.ready.then(function () { updatePresenter(); });
  }

  function previewInto(box, slide) {
    box.innerHTML = "";
    if (!slide) {
      var end = pdoc.createElement("div");
      end.className = "pv-end";
      end.textContent = "End of presentation";
      box.appendChild(end);
      return;
    }
    var wrap = pdoc.createElement("div");
    wrap.className = "pv-stage";
    var clone = pdoc.importNode(slide, true);
    clone.classList.add("is-active");
    clone.removeAttribute("aria-hidden");
    clone.setAttribute("aria-hidden", "true");
    Array.prototype.forEach.call(clone.querySelectorAll("[id]"), function (n) { n.removeAttribute("id"); });
    Array.prototype.forEach.call(clone.querySelectorAll("[tabindex]"), function (n) { n.setAttribute("tabindex", "-1"); });
    wrap.appendChild(clone);
    box.appendChild(wrap);
    // Previews are always 16:9, so re-measure titles at that width.
    var t = clone.querySelector(".title");
    if (t) {
      var line = parseFloat(pw.getComputedStyle(t).lineHeight);
      clone.style.setProperty("--title-extra", Math.max(0, Math.round(t.offsetHeight - line)) + "px");
    }
  }

  function scalePreviews() {
    if (!pdoc) return;
    // Two stacked 16:9 previews must fit the column's height as well as its width.
    var side = pdoc.querySelector(".pr-side");
    var cap = pdoc.querySelector(".pr-side figcaption");
    var capH = cap ? cap.offsetHeight + 8 : 30;
    var availH = (side.clientHeight - 18) / 2 - capH;
    var w = Math.max(160, Math.min(side.clientWidth, availH * 16 / 9));
    Array.prototype.forEach.call(pdoc.querySelectorAll(".pv"), function (box) {
      box.style.width = w + "px";
      var s = w / 1920;
      var st = box.querySelector(".pv-stage");
      if (st) st.style.transform = "scale(" + s + ")";
    });
  }

  function updatePresenter() {
    if (!pw || pw.closed || !pdoc || !pdoc.getElementById("pr-num")) return;
    var slide = slides[current];
    var nextSlide = slides[current + 1];
    pdoc.getElementById("pr-num").textContent = current + 1;
    pdoc.getElementById("pr-who").textContent = "Presenter: " + (slide.getAttribute("data-presenter") || "");
    pdoc.getElementById("pr-title").textContent = titleOf(slide);
    var body = pdoc.getElementById("pr-body");
    body.innerHTML = "";
    body.appendChild(pdoc.importNode(notesOf(slide), true));
    body.parentNode.scrollTop = 0;
    pdoc.getElementById("pr-next-label").textContent = nextSlide ? "Next: " + titleOf(nextSlide) : "Next: nothing, this is the last slide";
    previewInto(pdoc.getElementById("pv-now"), slide);
    previewInto(pdoc.getElementById("pv-next"), nextSlide);
    scalePreviews();
    pdoc.title = "Presenter · slide " + (current + 1) + " of " + total;
  }

  /* Elapsed timer, driven from this window and computed from wall time. */
  function elapsedMs() { return timer.running ? Date.now() - timer.start : timer.paused; }
  function renderTime() {
    if (!pdoc) return;
    var el = pdoc.getElementById("pr-time");
    if (!el) return;
    var s = Math.floor(elapsedMs() / 1000);
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    el.textContent = (h ? h + ":" + (m < 10 ? "0" : "") : "") + m + ":" + (sec < 10 ? "0" : "") + sec;
    el.classList.toggle("is-paused", !timer.running);
    pdoc.getElementById("pr-pause").textContent = timer.running ? "Pause" : "Resume";
  }
  function startTick() { stopTick(); timer.tick = setInterval(renderTime, 250); }
  function stopTick() { if (timer.tick) clearInterval(timer.tick); timer.tick = null; }
  function resetTimer() { timer.start = Date.now(); timer.paused = 0; timer.running = true; startTick(); renderTime(); }
  function togglePause() {
    if (timer.running) { timer.paused = Date.now() - timer.start; timer.running = false; }
    else { timer.start = Date.now() - timer.paused; timer.running = true; }
    renderTime();
  }

  window.addEventListener("beforeunload", function () { if (pw && !pw.closed) pw.close(); });

  /* ── Wiring ──────────────────────────────────────────────── */
  window.addEventListener("hashchange", function () { go(fromHash(), true); });
  window.addEventListener("resize", fit);

  /* Hide the pointer while presenting; it comes back on movement. */
  var idleTimer;
  function wake() {
    document.body.classList.remove("idle");
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () { document.body.classList.add("idle"); }, 2500);
  }
  document.addEventListener("mousemove", wake);

  slides.forEach(function (s) { s.setAttribute("aria-hidden", "true"); });
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measureTitles(slides); });
  go(fromHash(), true);
  wake();

  // Exposed for automated checks only.
  window.__deck = { go: go, openPresenter: openPresenter, current: function () { return current; } };
})();
