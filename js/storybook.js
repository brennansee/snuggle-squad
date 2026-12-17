/* Turns the pages of the animated storybook (storybook.html).
   The words live in js/story-yawn.js; pictures, animations and recordings in images/storybook/yawn/. */
(() => {
  const DIR = "images/storybook/yawn/";
  const STORY = window.STORY, LAST = STORY.length - 1;
  const $ = (id) => document.getElementById(id);
  const sb = $("sb"), pic = $("sb-pic"), text = $("sb-text"), bar = $("sb-bar"), end = $("sb-end");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const file = (i, ext) => `${DIR}${String(i).padStart(2, "0")}.${ext}`;

  const voice = new Audio(), music = new Audio(DIR + "lullaby.mp3");
  voice.preload = "auto"; music.preload = "none"; music.loop = true;
  let page = 0, reading = false, musicOn = true, turning = 0, fading = 0, frame = 0, ended = false;

  /* ---- pictures ---- */
  const cache = new Map();
  function leaf(i) {
    if (cache.has(i)) return cache.get(i);
    const el = document.createElement("div");
    el.className = "sb-leaf";
    const img = new Image();
    img.src = file(i, "webp"); img.alt = STORY[i].alt;
    el.append(img);
    if (!still) {
      const v = document.createElement("video");
      Object.assign(v, { src: file(i, "mp4"), muted: true, loop: true, playsInline: true, preload: "auto" });
      v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
      v.addEventListener("playing", () => v.classList.add("is-on"));
      el.append(v);
    }
    cache.set(i, el);
    return el;
  }
  const play = (el) => { const v = el.querySelector("video"); if (v) { v.playbackRate = page > 7 ? 0.75 : 1; v.play().catch(() => {}); } };

  function showPicture(back) {
    const now = leaf(page);
    const old = [...pic.children].filter((c) => c !== now);
    now.classList.toggle("is-back", !!back);
    pic.append(now);
    play(now);
    setTimeout(() => old.forEach((o) => { if (o !== leaf(page)) { o.querySelector("video")?.pause(); o.remove(); } }), 950);
    if (page < LAST) leaf(page + 1);
    for (const k of cache.keys()) if (Math.abs(k - page) > 2) cache.delete(k);
    $("sb-glow").style.backgroundImage = `url("${file(page, "webp")}")`;
  }

  /* ---- words ---- */
  let spans = [];
  function showWords() {
    text.replaceChildren();
    spans = STORY[page].words.map(([w]) => {
      const s = document.createElement("span");
      s.textContent = w;
      if (/^aaa/.test(w)) s.className = "is-yawn";
      if (/^(POP!|“Boo!”)$/.test(w)) s.className = "is-loud";
      text.append(s, " ");
      return s;
    });
  }
  function follow() {
    cancelAnimationFrame(frame);
    if (!reading || page === 0 || voice.paused) return;
    const t = voice.currentTime, words = STORY[page].words;
    spans.forEach((s, i) => {
      const next = words[i + 1]?.[1] ?? Infinity;
      s.classList.toggle("is-now", t >= words[i][1] - 0.04 && t < Math.min(next - 0.04, words[i][2] + 0.5));
      s.classList.toggle("is-done", t >= words[i][1]);
    });
    frame = requestAnimationFrame(follow);
  }

  /* ---- sound ---- */
  function say() {
    clearTimeout(turning);
    voice.pause();
    text.classList.toggle("is-reading", reading && page > 0);
    if (!reading) { text.querySelectorAll("span").forEach((s) => s.classList.remove("is-now", "is-done")); return; }
    voice.src = file(page, "mp3");
    voice.play().then(follow).catch(() => { reading = false; text.classList.remove("is-reading"); labels(); });
  }
  voice.addEventListener("playing", follow);
  voice.addEventListener("ended", () => {
    spans.forEach((s) => { s.classList.remove("is-now"); s.classList.add("is-done"); });
    // the gap before the page turns grows as everyone gets sleepier
    if (page < LAST) turning = setTimeout(() => reading && go(page + 1), 1300 + page * 130);
    else turning = setTimeout(goodnight, 1500);
  });
  function fadeMusic(to, secs, then) {
    clearInterval(fading);
    const from = music.volume, t0 = performance.now();
    fading = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / (secs * 1000));
      music.volume = from + (to - from) * k;
      if (k === 1) { clearInterval(fading); then?.(); }
    }, 60);
  }
  function startMusic() { if (musicOn && music.paused) { music.volume = 0; music.play().then(() => fadeMusic(level(), 2)).catch(() => {}); } }
  const level = () => 1 - Math.max(0, page - 6) * 0.11;

  function labels() {
    $("sb-voice").textContent = reading ? "Voice on" : "Voice off";
    $("sb-voice").setAttribute("aria-pressed", reading);
    $("sb-music").textContent = musicOn ? "Music on" : "Music off";
    $("sb-music").setAttribute("aria-pressed", musicOn);
    $("sb-count").textContent = page ? `${page} of ${LAST}` : "";
    $("sb-count").setAttribute("aria-label", page ? `Page ${page} of ${LAST}` : "");
    $("sb-next").disabled = page === LAST;
    $("sb-next").classList.toggle("is-nudge", !reading && page < LAST);
  }

  /* ---- turning pages ---- */
  function go(to) {
    if (to < 0 || to > LAST) return;
    const back = to < page;
    page = to; ended = false;
    sb.dataset.page = page;
    sb.style.setProperty("--dusk", Math.max(0, (page - 5) / 9).toFixed(2));
    $("sb-cover").hidden = page !== 0; text.hidden = page === 0; bar.hidden = page === 0; end.hidden = true;
    showPicture(back);
    showWords();
    if (page === 0) { voice.pause(); clearTimeout(turning); }
    else {
      say();
      if (music.paused) startMusic(); else fadeMusic(musicOn ? level() : 0, 1.5);
      if (page === LAST && !reading) turning = setTimeout(goodnight, 9000);
    }
    labels();
  }
  function goodnight() {
    if (ended || page !== LAST) return;
    ended = true;
    sb.style.setProperty("--dusk", 1);
    end.hidden = false;
    if (!music.paused) fadeMusic(0, 9, () => music.pause());
  }
  function begin(aloud) { reading = aloud; go(1); bar.querySelector("#sb-next").focus({ preventScroll: true }); }

  $("sb-read").onclick = () => begin(true);
  $("sb-self").onclick = () => begin(false);
  $("sb-again").onclick = () => go(1);
  $("sb-next").onclick = () => go(page + 1);
  $("sb-prev").onclick = () => go(page - 1);
  $("sb-voice").onclick = () => { reading = !reading; say(); labels(); };
  $("sb-music").onclick = () => {
    musicOn = !musicOn;
    if (musicOn) startMusic(); else fadeMusic(0, 0.6, () => music.pause());
    labels();
  };
  addEventListener("keydown", (e) => {
    if (!page || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === "ArrowRight") go(page + 1);
    if (e.key === "ArrowLeft") go(page - 1);
  });
  let x0 = null, y0 = 0;
  pic.addEventListener("pointerdown", (e) => { x0 = e.clientX; y0 = e.clientY; });
  addEventListener("pointerup", (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (page && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) go(page + (dx < 0 ? 1 : -1));
  });
  addEventListener("pointercancel", () => { x0 = null; });
  // locking the phone or leaving the page stops the sound
  let wasPlaying = false;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { wasPlaying = !voice.paused; voice.pause(); music.pause(); clearTimeout(turning); return; }
    if (!page) return;
    play(leaf(page));
    if (ended) return;
    if (musicOn) startMusic();
    if (wasPlaying) voice.play().then(follow).catch(() => {});
    else if (reading && voice.ended) voice.dispatchEvent(new Event("ended"));
  });

  go(0);
})();
