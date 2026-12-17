/* Pyjama Party (dress-up.html): choose who, dress them, hop into bed, turn off the lamp.
   The figures stand in plain white pyjamas; patterns are printed onto them here, so the folds still show.
   Art comes from tools/make-dress-up.py, which also prints the numbers in WHO. */
(() => {
  const DIR = "images/dress-up/";
  // eye: middle of the eyes, feet: [left, right, bottom], in pixels of the 560 x 1020 figure
  const WHO = {
    "boo": { name: "Boo", eye: [286, 411], feet: [129, 432, 947], top: 107 },
    "peek": { name: "Peek", eye: [287, 365], feet: [112, 449, 971], top: 48 },
    "jumpin-jammies": { name: "Jumpin Jammies", eye: [288, 363], feet: [111, 449, 968], top: 44 },
    "snack-attack": { name: "Snack Attack", eye: [287, 363], feet: [112, 448, 968], top: 45 },
    "story-roary": { name: "Story Roary", eye: [291, 361], feet: [109, 452, 968], top: 48 },
    "nighty-light": { name: "Nighty Light", eye: [288, 366], feet: [108, 452, 968], top: 52 },
    "baby-blanky": { name: "Baby Blanky", eye: [291, 365], feet: [111, 449, 968], top: 47 },
    "zap": { name: "Zap", eye: [282, 394], feet: [110, 450, 942], top: 40, fur: true },
    "zippy": { name: "Zippy", eye: [279, 393], feet: [117, 444, 942], top: 34, fur: true },
  };
  // w: width, sit: how far its bottom edge is below the hat line, dx: nudge sideways. cap: hides the hair on top.
  const HATS = {
    nightcap: { name: "Starry nightcap", w: 420, sit: 34, dx: 34, cap: true },
    shower: { name: "Shower cap", w: 400, sit: 46, dx: 0, cap: true },
    crown: { name: "Cushion crown", w: 300, sit: 6, dx: 0, cap: true },
    bunny: { name: "Bunny ears", w: 300, sit: 46, dx: 0 },
    fox: { name: "Fox hat", w: 390, sit: 38, dx: 0, cap: true },
    waffle: { name: "Waffle hat", w: 340, sit: 22, dx: 0, cap: true },
    wizard: { name: "Wizard hat", w: 430, sit: 34, dx: 0, cap: true },
    mask: { name: "Sleep mask", w: 330, sit: 30, dx: 0 },
  };
  const SLIPS = { bunny: "Bunny slippers", duck: "Duck slippers", monster: "Monster feet", socks: "Stripy socks", cupcake: "Cupcake slippers", star: "Star slippers" };
  const HAIR = { own: "Usual hair", curl: "Curlers", rainbow: "Rainbow hair", bubblegum: "Bubblegum hair", blueberry: "Blueberry hair", slime: "Slime hair" };
  const DYE = { rainbow: ["#ff4d6d", "#ff9f1c", "#ffe14d", "#39d98a", "#3fa9ff", "#a66bff"], bubblegum: ["#ff5fb7", "#ff8fd0", "#ffa9dc"], blueberry: ["#2d3cff", "#4b6bff", "#6f9bff"], slime: ["#6dff3a", "#9cff4d", "#c8ff5a"] };

  /* ---- pyjama prints: each draws one tile ---- */
  const star = (c, x, y, r, a = 0) => { c.beginPath(); for (let i = 0; i < 10; i++) { const q = a - Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.48 : r; c.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } c.closePath(); c.lineJoin = "round"; c.lineWidth = r * 0.3; c.strokeStyle = c.fillStyle; c.stroke(); c.fill(); };
  const heart = (c, x, y, r) => { c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.8, y - r * 1.3, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.1, x, y + r); c.fill(); };
  const blob = (c, x, y, pts) => { c.beginPath(); pts.forEach(([dx, dy, r]) => { c.moveTo(x + dx + r, y + dy); c.arc(x + dx, y + dy, r, 0, 7); }); c.fill(); };
  const PJS = {
    stars: { name: "Starry pyjamas", s: 110, bg: "#7a3fd0", draw(c) { c.fillStyle = "#ffd84d"; star(c, 28, 30, 15, 0.2); star(c, 84, 84, 12, -0.3); c.beginPath(); c.arc(84, 28, 14, 0, 7); c.fill(); c.fillStyle = this.bg; c.beginPath(); c.arc(91, 23, 12, 0, 7); c.fill(); c.fillStyle = "#fff"; star(c, 30, 88, 6); } },
    hearts: { name: "Heart pyjamas", s: 84, bg: "#ff8fc0", draw(c) { c.fillStyle = "#e8306f"; heart(c, 22, 22, 13); c.fillStyle = "#fff"; heart(c, 64, 64, 13); } },
    bolts: { name: "Lightning pyjamas", s: 96, bg: "#14a8a4", draw(c) { c.fillStyle = "#ffe14d"; for (const [x, y] of [[26, 26], [74, 74]]) { c.beginPath(); [[6, -22], [-14, 4], [-2, 4], [-6, 22], [14, -5], [2, -5]].forEach(([a, b]) => c.lineTo(x + a, y + b)); c.closePath(); c.fill(); } } },
    eggs: { name: "Fried egg pyjamas", s: 120, bg: "#58b4f0", draw(c) { for (const [x, y, f] of [[34, 34, 1], [92, 92, -1]]) { c.fillStyle = "#fff"; blob(c, x, y, [[0, 0, 21], [13 * f, 9, 13], [-13 * f, 7, 13], [4 * f, -13, 13]]); c.fillStyle = "#ffb41f"; c.beginPath(); c.arc(x, y, 10, 0, 7); c.fill(); } } },
    rainbow: { name: "Rainbow pyjamas", s: 168, bg: "#fff", draw(c) { ["#ff5d73", "#ff9f3d", "#ffe25a", "#5fdc8c", "#53b4ff", "#a67bff", "#ff8fd0"].forEach((f, i) => { c.fillStyle = f; c.fillRect(0, i * 24, 168, 24.5); }); } },
    tiger: { name: "Tiger pyjamas", s: 130, bg: "#ff9a2e", draw(c) { c.fillStyle = "#43231a"; for (const [x, y, f] of [[0, 14, 1], [130, 46, -1], [0, 80, 1], [130, 112, -1]]) { c.beginPath(); c.moveTo(x, y - 9); c.quadraticCurveTo(x + 45 * f, y - 10, x + 88 * f, y + 7); c.quadraticCurveTo(x + 40 * f, y + 6, x, y + 9); c.fill(); } } },
    clouds: { name: "Cloud pyjamas", s: 120, bg: "#6f86ea", draw(c) { c.fillStyle = "#fff"; blob(c, 34, 34, [[0, 0, 14], [-15, 5, 10], [15, 5, 10], [-5, 7, 10], [6, 7, 10]]); blob(c, 92, 94, [[0, 0, 14], [-15, 5, 10], [15, 5, 10], [-5, 7, 10], [6, 7, 10]]); } },
    waffle: { name: "Waffle pyjamas", s: 46, bg: "#ffc766", draw(c) { c.fillStyle = "#d98a2b"; c.beginPath(); c.roundRect(9, 9, 28, 28, 6); c.fill(); c.fillStyle = "#ec9f3d"; c.beginPath(); c.roundRect(12, 14, 25, 23, 5); c.fill(); } },
  };
  const TABS = { who: "Who", pj: "Pyjamas", slip: "Slippers", hat: "Hat", hair: "Hair" };

  const $ = (id) => document.getElementById(id);
  const du = $("du"), doll = $("du-doll"), opts = $("du-opts"), title = $("du-title");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pick = { who: "boo", pj: "eggs", slip: "", hat: "", hair: "own" };
  const lullaby = new Audio("images/storybook/yawn/lullaby.mp3"); lullaby.preload = "none";
  let tab = "who", asleep = false;

  /* ---- drawing ---- */
  const pics = new Map();
  const pic = (name) => { if (!pics.has(name)) pics.set(name, new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `${DIR}${name}.webp`; })); return pics.get(name); };
  const sheet = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
  function print(id, w, h) {
    const p = PJS[id], t = sheet(p.s, p.s), tc = t.getContext("2d"), out = sheet(w, h), c = out.getContext("2d");
    tc.fillStyle = p.bg; tc.fillRect(0, 0, p.s, p.s); p.draw(tc);
    c.fillStyle = c.createPattern(t, "repeat"); c.fillRect(0, 0, w, h);
    return out;
  }
  // the whole dressed figure on a 640 x 1120 canvas (the figure starts at 40, 90, leaving room for tall hats)
  async function dress(p, zzz) {
    const w = WHO[p.who], [ex, ey] = w.eye, W = 560, H = 1020;
    const [body, pj, shut, hatPic, slipPic] = await Promise.all([pic(p.hair === "curl" && !HATS[p.hat]?.cap ? `${p.who}-curl` : p.who), pic(`${p.who}-pj`), zzz ? pic(`${p.who}-zzz`) : null, p.hat ? pic(`hat-${p.hat}`) : null, p.slip ? pic(`slip-${p.slip}`) : null]);
    const a = sheet(W, H), c = a.getContext("2d");
    c.drawImage(body, 0, 0);
    if (DYE[p.hair]) {                       // colour the hair from the top down, fading out above the eyebrows
      const d = sheet(W, H), dc = d.getContext("2d"), end = ey - (w.fur ? 40 : 78), g = dc.createLinearGradient(120, 0, 440, 60);
      DYE[p.hair].forEach((f, i, all) => g.addColorStop(i / (all.length - 1), f));
      dc.fillStyle = g; dc.fillRect(0, 0, W, end);
      const m = dc.createLinearGradient(0, w.top, 0, end); m.addColorStop(0, "#000"); m.addColorStop(0.62, "#000"); m.addColorStop(1, "transparent");
      dc.globalCompositeOperation = "destination-in"; dc.fillStyle = m; dc.fillRect(0, 0, W, H); dc.drawImage(body, 0, 0);
      c.globalCompositeOperation = "color"; c.drawImage(d, 0, 0); c.globalCompositeOperation = "source-over";
    }
    if (p.pj) {
      const t = print(p.pj, W, H), tc = t.getContext("2d");
      tc.globalCompositeOperation = "destination-in"; tc.drawImage(pj, 0, 0);
      c.globalCompositeOperation = "multiply"; c.drawImage(t, 0, 0); c.globalCompositeOperation = "source-over";
    }
    if (shut) c.drawImage(shut, 0, 0);
    const hat = HATS[p.hat], line = ey - (w.fur ? 66 : 70), big = w.fur ? 1.1 : 1;
    if (hat?.cap) {                          // tuck the hair away under the hat
      const m = sheet(W, H), mc = m.getContext("2d"), g = mc.createLinearGradient(0, line - 46, 0, line - 4);
      g.addColorStop(0, "transparent"); g.addColorStop(1, "#000");
      mc.fillStyle = g; mc.fillRect(0, 0, W, H);
      c.globalCompositeOperation = "destination-in"; c.drawImage(m, 0, 0); c.globalCompositeOperation = "source-over";
    }
    const out = sheet(640, 1120), o = out.getContext("2d");
    o.drawImage(a, 40, 90);
    if (slipPic) { const [l, r, b] = w.feet, sw = (r - l) * 1.04, sh = sw * slipPic.height / slipPic.width; o.drawImage(slipPic, 40 + (l + r) / 2 - sw / 2, 90 + b - sh + 10, sw, sh); }
    if (hatPic) {
      const hw = hat.w * big, hh = hw * hatPic.height / hatPic.width;
      const bottom = p.hat === "mask" && zzz ? ey + hh * 0.52 : line + hat.sit;
      o.drawImage(hatPic, 40 + ex - hw / 2 + hat.dx, 90 + bottom - hh, hw, hh);
    }
    return out;
  }
  let turn = 0;
  async function show(bounce) {
    const me = ++turn, d = await dress(pick, asleep);
    if (me !== turn) return;
    const c = doll.getContext("2d"); c.clearRect(0, 0, 640, 1120); c.drawImage(d, 0, 0);
    doll.setAttribute("aria-label", [WHO[pick.who].name, pick.pj && PJS[pick.pj].name, pick.slip && SLIPS[pick.slip], pick.hat && HATS[pick.hat].name, HAIR[pick.hair]].filter(Boolean).join(", "));
    if (bounce && !calm) doll.animate([{ transform: "scale(1)" }, { transform: "scale(1.05, 0.93)" }, { transform: "scale(0.97, 1.05) translateY(-2%)" }, { transform: "scale(1)" }], { duration: 420, easing: "ease-out" });
  }

  /* ---- the panel ---- */
  function choose(key, val) {
    pick[key] = (key === "slip" || key === "hat") && pick[key] === val ? "" : val;
    opts.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === pick[key]));
    if (key === "who") title.textContent = WHO[val].name;
    show(true);
  }
  function fill() {
    opts.replaceChildren(); opts.scrollTo(0, 0);
    const add = (v, name, kid) => {
      const b = document.createElement("button");
      b.type = "button"; b.dataset.v = v; b.setAttribute("aria-label", name); b.setAttribute("aria-pressed", pick[tab] === v);
      if (!v) { b.className = "du-none"; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M6 18L18 6"/></svg>'; }
      if (kid) b.append(kid);
      b.onclick = () => choose(tab, v);
      opts.append(b);
    };
    const image = (n) => Object.assign(new Image(), { src: `${DIR}${n}.webp`, alt: "" });
    const face = (p) => { const s = sheet(230, 230); dress(p).then((d) => { const y = 90 + WHO[p.who].eye[1]; s.getContext("2d").drawImage(d, 320 - 235, y - 330, 470, 470, 0, 0, 230, 230); }); return s; };
    if (tab === "who") for (const k in WHO) add(k, WHO[k].name, face({ who: k, pj: pick.pj, hair: "own" }));
    if (tab === "pj") for (const k in PJS) add(k, PJS[k].name, print(k, 230, 230));
    if (tab === "slip") { add("", "No slippers"); for (const k in SLIPS) add(k, SLIPS[k], image(`slip-${k}`)); }
    if (tab === "hat") { add("", "No hat"); for (const k in HATS) add(k, HATS[k].name, image(`hat-${k}`)); }
    if (tab === "hair") for (const k in HAIR) add(k, HAIR[k], face({ who: pick.who, pj: pick.pj, hair: k }));
  }
  for (const k in TABS) {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = TABS[k]; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", k === tab);
    b.onclick = () => { tab = k; [...$("du-tabs").children].forEach((x) => x.setAttribute("aria-selected", x === b)); fill(); };
    $("du-tabs").append(b);
  }
  const any = (o) => { const k = Object.keys(o); return k[Math.random() * k.length | 0]; };
  $("du-mix").onclick = () => { Object.assign(pick, { pj: any(PJS), slip: any(SLIPS), hat: any(HATS), hair: any(HAIR) }); fill(); show(true); };
  doll.onclick = () => { if (!du.classList.contains("is-bed")) show(true); };

  /* ---- bedtime ---- */
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  $("du-bed").onclick = async () => {
    du.classList.add("is-bed"); title.textContent = "Hop into bed!";
    await wait(700); fit();
    if (!calm) await doll.animate([{ transform: "none" }, { transform: "translateY(3%) scale(1.05, 0.92)", offset: 0.25 }, { transform: "translateY(-75%) scale(0.86)" }], { duration: 750, easing: "ease-in-out" }).finished;
    doll.classList.add("in-bed");
    if (!calm) await doll.animate([{ transform: "translateY(-62%)" }, { transform: "translateY(3%)", offset: 0.7 }, { transform: "none" }], { duration: 700, easing: "ease-in" }).finished;
    title.textContent = "Turn off the star lamp";
    $("du-lamp").hidden = false; $("du-lamp").focus({ preventScroll: true });
  };
  $("du-lamp").onclick = async () => {
    $("du-lamp").hidden = true; asleep = true; du.classList.add("is-dark"); show(); fit();
    title.textContent = `Goodnight, ${WHO[pick.who].name}`;
    lullaby.currentTime = 0; lullaby.play().catch(() => {});
    $("du-after").hidden = false;
  };
  $("du-more").onclick = () => {
    lullaby.pause(); asleep = false;
    du.classList.remove("is-bed", "is-dark"); doll.classList.remove("in-bed"); $("du-after").hidden = true;
    title.textContent = "Pyjama Party"; $("du-tabs").firstElementChild.click(); show(); setTimeout(fit, 850);
  };
  document.addEventListener("visibilitychange", () => { if (document.hidden) lullaby.pause(); });

  // The bedroom always fills the stage. Dressing: the rug is in view. In bed: the pillow is, and on narrow
  // screens the room slides over to show the lamp, then back to the middle once it is off.
  function fit() {
    const r = $("du-stage").getBoundingClientRect(), w = Math.max(r.width, r.height * 1.5), bed = du.classList.contains("is-bed");
    const mid = (r.width - w) / 2, lamp = bed && !asleep ? Math.max(mid, Math.min(0, -w * 0.145)) : mid;
    const s = $("du-room").style;
    s.setProperty("--w", `${w}px`); s.setProperty("--x", `${lamp}px`); s.setProperty("--y", `${bed ? 0 : r.height - w / 1.5}px`);
    s.setProperty("--bed", `${70 * (195 + WHO[pick.who].eye[1]) / 1120 - 11}%`);   // chin just above the blanket
  }
  new ResizeObserver(fit).observe($("du-stage"));
  fit(); fill(); show();
  window.PyjamaParty = { dress, WHO, HATS, pick };
})();
