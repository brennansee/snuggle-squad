/* Which Snuggaroo are you? (quiz.html)
   Each picture gives 2 points to the first Snuggaroo and 1 to the second. The pairs are balanced:
   across all 4,096 ways to answer, every Snuggaroo comes up 8% to 14% of the time. */
(() => {
  const ASK = [
    { q: "What are you taking to bed?", a: [["bunny", "A toy bunny", "peek", "baby-blanky"], ["pancakes", "A big stack of pancakes", "snack-attack", "zippy"], ["blankets", "All the blankets", "baby-blanky", "nighty-light"], ["trampoline", "A trampoline", "jumpin-jammies", "zap"]] },
    { q: "There’s a noise under the bed. What is it?", a: [["sock-monster", "A sock monster", "zap", "jumpin-jammies"], ["dragon", "A sleeping dragon", "story-roary", "peek"], ["bubble", "A giant bubble", "boo", "jumpin-jammies"], ["star", "A lost star", "nighty-light", "story-roary"]] },
    { q: "Pick a silly pet.", a: [["caterpillar", "A caterpillar in odd slippers", "zap", "story-roary"], ["snail", "A snail with a blanket shell", "baby-blanky", "story-roary"], ["frog", "A frog on springs", "jumpin-jammies", "boo"], ["owl", "An owl with a telescope", "peek", "story-roary"]] },
    { q: "What’s your midnight snack?", a: [["cupcakes", "A cupcake tower", "snack-attack", "zap"], ["bitten-waffle", "Somebody else’s waffle", "zippy", "zap"], ["popcorn", "Exploding popcorn", "boo", "jumpin-jammies"], ["soup", "Star soup", "nighty-light", "story-roary"]] },
    { q: "Which bed is yours?", a: [["rocket-bed", "A rocket bed", "zippy", "jumpin-jammies"], ["cookie-bed", "A cookie bed", "snack-attack", "boo"], ["story-bed", "A storybook bed", "story-roary", "peek"], ["cloud-bed", "A cloud bed", "baby-blanky", "nighty-light"]] },
    { q: "How do you get to bed?", a: [["skates", "On roller skates", "zippy", "zap"], ["box", "Hiding in a box", "peek", "zap"], ["hopper", "On a space hopper", "boo", "jumpin-jammies"], ["lantern", "With a moon lantern", "nighty-light", "story-roary"]] },
  ];
  const ME = {
    "peek": { name: "Peek", why: "You notice everything.", tip: "Find five cosy things in your room. Then close your eyes, and see if you can remember them all.", c: ["#b79bff", "#5b35a8"] },
    "boo": { name: "Boo", why: "You’ve got the giggles.", tip: "Do your three biggest, silliest laughs. Then let out one long, slow breath.", c: ["#ff9fcb", "#b0307a"] },
    "jumpin-jammies": { name: "Jumpin Jammies", why: "You’ve got bouncy toes.", tip: "Do ten tiny bounces. Then melt into your mattress, like butter on a pancake.", c: ["#c9ee7a", "#3d8a3a"] },
    "snack-attack": { name: "Snack Attack", why: "You know where all the biscuits live.", tip: "Tell someone the yummiest thing that happened today.", c: ["#ffbe78", "#c2501c"] },
    "story-roary": { name: "Story Roary", why: "You’re full of stories.", tip: "Start one with, “Once upon a pillow…” and let your dream finish it.", c: ["#8fe9e0", "#1f7f92"] },
    "nighty-light": { name: "Nighty Light", why: "You make everyone feel cosy.", tip: "Breathe in slowly, and blow out a pretend star. Do it five times.", c: ["#a5cbff", "#3450ab"] },
    "baby-blanky": { name: "Baby Blanky", why: "You were born snuggly.", tip: "Roll yourself up like a sausage roll, and squeeze your blanket tight. Then let go.", c: ["#ffe59a", "#d18a2a"] },
    "zap": { name: "Zap", why: "You’re a cheeky sock thief.", tip: "Wiggle every toe goodnight. One at a time. Even the little ones.", c: ["#ffb3a3", "#b8405a"] },
    "zippy": { name: "Zippy", why: "You’re fast at everything.", tip: "Try being slow. Walk to bed like a very, very sleepy snail.", c: ["#93f0de", "#14807f"] },
  };
  const $ = (id) => document.getElementById(id);
  const voice = new Audio();
  const say = (n) => { voice.src = `images/quiz/voice/${n}.mp3`; voice.play().catch(() => {}); };
  const only = (id) => ["qz-start", "qz-ask", "qz-end"].forEach((x) => { $(x).hidden = x !== id; });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let n = 0, score = {}, me = "";

  function ask() {
    const { q, a } = ASK[n];
    $("qz-q").textContent = q;
    $("qz-dots").replaceChildren(...ASK.map((_, i) => { const s = document.createElement("i"); if (i <= n) s.className = "is-on"; return s; }));
    $("qz-dots").setAttribute("aria-label", `Question ${n + 1} of ${ASK.length}`);
    $("qz-picks").classList.remove("is-done");
    $("qz-picks").replaceChildren(...a.map(([pic, alt, first, second], i) => {
      const b = document.createElement("button"), img = new Image();
      img.src = `images/quiz/${pic}.webp`; img.alt = alt; b.type = "button"; b.style.setProperty("--d", `${i * 0.09}s`); b.append(img);
      b.onclick = async () => {
        score[first] = (score[first] || 0) + 2; score[second] = (score[second] || 0) + 1;
        b.classList.add("is-me"); $("qz-picks").classList.add("is-done");
        await wait(650);
        if (++n < ASK.length) ask(); else finish();
      };
      return b;
    }));
    ASK[n + 1]?.a.forEach(([p]) => { new Image().src = `images/quiz/${p}.webp`; });
    say(`q${n + 1}`); scrollTo({ top: 0 }); $("qz-q").focus({ preventScroll: true });
  }
  async function finish() {
    const best = Math.max(...Object.values(score)), tied = Object.keys(score).filter((k) => score[k] === best);
    me = tied[Math.random() * tied.length | 0];
    const m = ME[me];
    $("qz-name").textContent = `You’re ${m.name}!`; $("qz-why").textContent = m.why; $("qz-tip").textContent = m.tip;
    $("qz-story").href = `story.html?who=${me}`;
    await card(me);
    only("qz-end"); say(me); scrollTo({ top: 0 }); $("qz-name").focus({ preventScroll: true });
  }

  /* the card to keep: 1080 x 1350 */
  const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  function lines(c, words, max) {
    const out = [""];
    for (const w of words.split(" ")) { const t = `${out.at(-1)} ${w}`.trim(); if (c.measureText(t).width > max && out.at(-1)) out.push(w); else out[out.length - 1] = t; }
    return out;
  }
  async function card(who) {
    const m = ME[who], cv = $("qz-card"), c = cv.getContext("2d"), W = 1080, H = 1350;
    const pic = await load(`images/characters/web/${who}.webp`);
    await document.fonts.load('900 90px "Nunito"').catch(() => {});
    const g = c.createRadialGradient(W / 2, 520, 60, W / 2, 620, 980); g.addColorStop(0, m.c[0]); g.addColorStop(1, m.c[1]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = "rgba(255,255,255,0.38)";
    for (let i = 0; i < 26; i++) {           // scattered stars, the same on every card
      const x = (i * 389) % W, y = (i * 271) % 900, r = 8 + (i * 7) % 16;
      c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill();
    }
    c.textAlign = "center"; c.fillStyle = "#fff";
    c.shadowColor = "rgba(40,0,40,0.45)"; c.shadowBlur = 18; c.shadowOffsetY = 4;
    c.font = '900 52px "Nunito", sans-serif'; c.fillText("I’m a Snuggaroo!", W / 2, 112);
    let s = 112; do { s -= 4; c.font = `900 ${s}px "Nunito", sans-serif`; } while (c.measureText(m.name).width > 900);
    c.fillText(m.name, W / 2, 218);
    const k = Math.min(700 / pic.width, 690 / pic.height), w = pic.width * k, h = pic.height * k;
    c.shadowBlur = 40; c.shadowOffsetY = 20; c.drawImage(pic, (W - w) / 2, 950 - h, w, h);
    c.shadowColor = "transparent";
    c.fillStyle = "#fff8e8"; c.beginPath(); c.roundRect(70, 985, W - 140, 270, 46); c.fill();
    c.fillStyle = m.c[1]; c.font = '900 42px "Nunito", sans-serif'; c.fillText("Tonight’s bedtime tip", W / 2, 1052);
    c.fillStyle = "#4a1f45"; c.font = '700 40px "Nunito", sans-serif';
    const t = lines(c, m.tip, W - 230); t.forEach((x, i) => c.fillText(x, W / 2, 1112 + (3 - t.length) * 22 + i * 50));
    c.fillStyle = "#fff"; c.font = '900 36px "Nunito", sans-serif'; c.fillText("snuggaroos.com", W / 2, 1310);
    cv.setAttribute("aria-label", `A card with a picture of ${m.name} and the words: ${m.tip}`);
  }
  $("qz-save").onclick = () => $("qz-card").toBlob(async (blob) => {
    const name = `i-am-${me}.png`, file = new File([blob], name, { type: "image/png" });
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === "AbortError") return; }
    }
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });
  const begin = () => { n = 0; score = {}; only("qz-ask"); ask(); };
  $("qz-go").onclick = begin; $("qz-again").onclick = begin;
  document.addEventListener("visibilitychange", () => { if (document.hidden) voice.pause(); });
  window.Quiz = { card, ME };
})();
