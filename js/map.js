/* The Pillow Patch map (pillow-patch.html).
   Tap a home: its windows light up and you meet who lives there. When all seven are lit, everyone goes to sleep.
   Lit windows are remembered until the next day. */
(() => {
  // glow: where the lit piece of the picture goes. tap: the home itself. All [left, top, width, height] in % of the map.
  const HOMES = [
    { id: "tower", name: "Lantern Tower", who: ["nighty-light"], say: "Nighty Light looks after all the stars. Shhh… shall we breathe with one?",
      links: [["breathe", "Breathe with a star"], ["story.html?who=nighty-light", "Nighty Light’s story"]],
      wide: { glow: [10.47, 0, 12.03, 28.98], tap: [12, 1, 9, 24] }, tall: { glow: [10.46, 2.5, 23.98, 20], tap: [12, 3, 21, 16] } },
    { id: "tree", name: "Story Tree", who: ["story-roary"], say: "Story Roary knows forty-seven stories. And that’s just today.",
      links: [["storybook.html", "Tonight’s story"], ["printables.html", "Print and colour"], ["story.html?who=story-roary", "Story Roary’s story"]],
      wide: { glow: [34.27, 0, 28.02, 31.94], tap: [39, 4, 19, 26] }, tall: { glow: [59.44, 6.98, 40.56, 25.99], tap: [61, 9, 37, 20] } },
    { id: "burrow", name: "Blanket Burrow", who: ["baby-blanky"], say: "Baby Blanky is in there somewhere. Keep digging!",
      links: [["dream-maker.html", "Make a dream"], ["quiz.html", "Which Snuggaroo are you?"], ["story.html?who=baby-blanky", "Baby Blanky’s story"]],
      wide: { glow: [72.5, 15.46, 22.97, 30], tap: [74, 17, 20, 21] }, tall: { glow: [1.48, 23.96, 41.02, 19.01], tap: [3, 26, 37, 13.5] } },
    { id: "kitchen", name: "Waffle Kitchen", who: ["snack-attack"], say: "Snack Attack only popped in for one cookie. That was an hour ago.",
      links: [["follow-the-crumbs.html", "Follow the Crumbs"], ["story.html?who=snack-attack", "Snack Attack’s story"]],
      wide: { glow: [3.49, 31.48, 25, 26.94], tap: [7, 33, 20, 21] }, tall: { glow: [55.46, 31.46, 44.54, 18.02], tap: [60, 33, 38, 14.5] } },
    { id: "garden", name: "Bouncy Garden", who: ["jumpin-jammies"], say: "Jumpin Jammies has washed all the pyjamas. And bounced them dry!",
      links: [["dress-up.html", "Pyjama Party"], ["story.html?who=jumpin-jammies", "Jumpin Jammies’ story"]],
      wide: { glow: [37.97, 34.44, 13.02, 21.02], tap: [38, 37, 28, 23] }, tall: { glow: [52.5, 49.95, 31.94, 16.04], tap: [22, 51, 60, 13.5] } },
    { id: "fort", name: "Pillow Fort", who: ["peek", "boo"], say: "Peek is hiding. Boo is hiding too. But Boo can’t stop giggling.",
      links: [["peekaboo.html", "Play Peek-a-Boo"], ["story.html?who=peek", "Peek’s story"], ["story.html?who=boo", "Boo’s story"]],
      wide: { glow: [2.97, 57.96, 34.01, 36.02], tap: [4, 60, 29, 30] }, tall: { glow: [2.96, 66.46, 50, 21.04], tap: [2, 68, 52, 18] } },
    { id: "den", name: "Bed Heads’ Den", who: ["zap", "zippy"], say: "Zap and Zippy say they have never, ever seen your other sock.",
      links: [["sock-drop.html", "Play Sock Drop"], ["midnight-mischief.html", "Play Midnight Mischief"], ["characters.html#bed-heads", "Their stories"]],
      wide: { glow: [72.5, 55, 26.98, 40], tap: [75, 57, 21, 31] }, tall: { glow: [60, 67.97, 40, 25], tap: [62, 69, 36, 19.5] } },
  ];
  const DIR = "images/map/", KEY = "sg-lights", today = new Date().toDateString();
  const $ = (id) => document.getElementById(id);
  const pp = $("pp"), map = $("pp-map"), card = $("pp-card"), breathe = $("pp-breathe");
  const voice = new Audio();
  const lullaby = new Audio("images/storybook/yawn/lullaby.mp3"); lullaby.preload = "none";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let lit = new Set(), shape = "";
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.day === today) lit = new Set(s.on); } catch { /* nothing saved */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ day: today, on: [...lit] })); } catch { /* storage blocked */ } };
  const say = (name) => { voice.src = `${DIR}${name}.mp3`; voice.play().catch(() => {}); };

  const bg = new Image(); bg.className = "pp-bg"; bg.alt = ""; map.prepend(bg);
  HOMES.forEach((h, i) => {
    h.img = new Image(); h.img.className = "pp-light"; h.img.alt = "";
    h.btn = document.createElement("button");
    h.btn.type = "button"; h.btn.className = "pp-home"; h.btn.style.setProperty("--d", `${-i * 1.3}s`);
    h.btn.innerHTML = `<b>${h.name}</b>`;
    h.btn.onclick = () => visit(h);
    map.append(h.img, h.btn);
  });
  for (let i = 0; i < 9; i++) {
    const f = document.createElement("i");
    f.className = "pp-fly"; f.setAttribute("aria-hidden", "true");
    f.style.cssText = `left:${8 + i * 10}%;top:${34 + (i * 37) % 55}%;--t:${5 + i % 4}s;--d:-${i * 0.9}s;--dx:${i % 2 ? 40 : -40}px`;
    map.append(f);
  }

  const place = (el, [l, t, w, h]) => Object.assign(el.style, { left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${h}%` });
  function fit() {
    const vw = pp.clientWidth, vh = pp.getBoundingClientRect().top + scrollY > 10 ? innerHeight - document.querySelector(".site-header").offsetHeight : innerHeight;
    const next = innerWidth / innerHeight < 0.8 ? "tall" : "wide";
    const ar = next === "wide" ? 16 / 9 : 9 / 16;
    const w = next === "wide" ? Math.min(vw, vh * ar) : Math.min(vw, 720);
    map.style.setProperty("--w", `${w}px`); map.style.setProperty("--ar", ar);
    map.style.setProperty("--fx", w < vw - 4 ? "5%" : "0px");
    if (next === shape) return;
    shape = next;
    bg.src = `${DIR}${shape}.webp`;
    $("pp-fill").style.backgroundImage = `url("${DIR}${shape}.webp")`;
    HOMES.forEach((h) => { h.img.src = `${DIR}${shape}-${h.id}.webp`; place(h.img, h[shape].glow); place(h.btn, h[shape].tap); });
  }

  function paint() {
    HOMES.forEach((h) => {
      const on = lit.has(h.id);
      h.img.classList.toggle("is-on", on); h.btn.classList.toggle("is-on", on);
      h.btn.setAttribute("aria-label", on ? `${h.name}, lights on` : `${h.name}, lights off`);
    });
    $("pp-count").textContent = lit.size === 0 ? "Tap a home to light it up" : lit.size < HOMES.length ? `${lit.size} of ${HOMES.length} homes lit` : "Everyone is home";
  }

  function visit(h) {
    const first = !lit.has(h.id);
    lit.add(h.id); save(); paint(); say(h.id);
    $("pp-name").textContent = h.name;
    $("pp-say").textContent = h.say;
    $("pp-who").replaceChildren(...h.who.map((w) => { const i = new Image(); i.src = `images/characters/web/${w}.webp`; i.alt = ""; return i; }));
    $("pp-links").replaceChildren(...h.links.map(([to, words], i) => {
      const el = document.createElement(to === "breathe" ? "button" : "a");
      el.className = `btn ${i ? "btn-ghost" : "btn-gold"}`; el.textContent = words;
      if (to === "breathe") { el.type = "button"; el.onclick = startBreathing; } else el.href = to;
      return el;
    }));
    setTimeout(() => { if (!card.open) card.showModal(); }, first && !calm ? 750 : 0);   // a moment to watch the window light up
  }
  $("pp-x").onclick = () => card.close();
  card.addEventListener("click", (e) => { if (e.target === card) { const r = card.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) card.close(); } });
  card.addEventListener("close", () => { voice.pause(); if (!breathe.open) maybeGoodnight(700); });

  /* ---- five slow breaths ---- */
  let breath = 0, anim = null;
  function startBreathing() {
    breathe.showModal(); card.close();
    breath = 0; $("pp-breath-word").textContent = "Watch the star…"; $("pp-breath-x").textContent = "Back to the map";
    setTimeout(() => breathe.open && inOut(), 1800);
  }
  async function inOut() {
    const star = $("pp-star"), word = $("pp-breath-word");
    const move = (from, to, ms) => { anim = star.animate([{ transform: `scale(${from})` }, { transform: `scale(${to})` }], { duration: ms, easing: "ease-in-out", fill: "forwards" }); return anim.finished; };
    try {
      for (breath = 1; breath <= 5 && breathe.open; breath++) {
        word.textContent = "Breathe in…"; await move(0.62, 1.1, 4000);
        word.textContent = "And out…"; await move(1.1, 0.62, 5500);
      }
      if (breathe.open) { word.textContent = "Lovely. Sleepy stars."; $("pp-breath-x").textContent = "Goodnight, star"; }
    } catch { /* closed part way through */ }
  }
  $("pp-breath-x").onclick = () => breathe.close();
  breathe.addEventListener("close", () => { anim?.cancel(); maybeGoodnight(700); });

  /* ---- goodnight ---- */
  let sleeping = 0;
  function maybeGoodnight(wait) {
    clearTimeout(sleeping);
    if (lit.size < HOMES.length) return;
    sleeping = setTimeout(() => {
      if (card.open || breathe.open) return;
      pp.classList.add("is-night"); $("pp-night").hidden = false;
      if (shape === "tall") pp.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
      HOMES.forEach((h) => { h.btn.tabIndex = -1; });
      say("goodnight");
      lullaby.currentTime = 0; lullaby.play().catch(() => {});
    }, wait);
  }
  $("pp-again").onclick = () => {
    lit.clear(); save(); paint(); voice.pause(); lullaby.pause();
    pp.classList.remove("is-night"); $("pp-night").hidden = true;
    HOMES.forEach((h) => { h.btn.tabIndex = 0; });
  };
  document.addEventListener("visibilitychange", () => { if (document.hidden) { voice.pause(); lullaby.pause(); } });

  addEventListener("resize", fit);
  fit(); paint(); maybeGoodnight(1500);
})();
