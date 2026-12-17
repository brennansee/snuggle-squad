/* Printables (printables.html). Each sheet is built once for the preview and copied for printing. */
(() => {
  const pic = (w) => `<img src="images/characters/web/${w}.webp" alt="">`;
  const colour = (file, title) => ({ title, html: `<div class="sh-colour"><div class="sh-line"><span>Name</span><i></i><span>snuggaroos.com</span></div><img src="images/print/${file}.png" alt=""></div>` });
  const star = '<svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z"/></svg>';
  const jobs = [["snack-attack", "Last little snack"], ["jumpin-jammies", "Pyjamas on"], ["zippy", "Brush teeth"], ["peek", "Toilet trip"], ["story-roary", "Story time"], ["boo", "Big cuddle"], ["nighty-light", "Lights out"]];
  const sign = (words, who, bg, fs) => `<div class="sh-sign" style="--bg:${bg}${fs ? `;--fs:${fs}` : ""}"><div class="sh-hole">cut out</div><div class="sh-slit"></div><h3>${words}</h3><div class="sh-art">${who.map(pic).join("")}</div></div>`;
  const SHEETS = [
    { title: "Ready for bed chart", html: `<div class="sh-chart"><h3>Ready for bed!</h3><div class="sh-line"><span>Name</span><i></i></div><table><thead><tr><th></th>${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => `<th>${d}</th>`).join("")}</tr></thead><tbody>${jobs.map(([w, t]) => `<tr><th><span>${pic(w)}${t}</span></th>${`<td>${star}</td>`.repeat(7)}</tr>`).join("")}</tbody></table><p>Colour in a star for everything you do.</p></div>` },
    { title: "Door signs: Shhh and Story time", html: `<div class="sh-signs">${sign("Shhh… Snuggaroo sleeping", ["baby-blanky"], "linear-gradient(#3b2a8c, #8a5bd0)", "7.8cqw")}${sign("Come in! It’s story time", ["story-roary"], "linear-gradient(#0f7f8f, #4fc3c0)")}</div>` },
    { title: "Door signs: Boo and Bed Heads", html: `<div class="sh-signs">${sign("Knock first. Boo is hiding", ["boo"], "linear-gradient(#c22f7d, #ff8fbf)")}${sign("No lost socks in here. Promise", ["zap", "zippy"], "linear-gradient(#d2611f, #ffb84f)", "8.2cqw")}</div>` },
    colour("bed-heads", "Bouncing Bed Heads"), colour("cookies", "Just one more cookie"), colour("fort", "Bubbles in the fort"), colour("story", "A story with a dragon"),
    colour("bounce", "Sky-high bounce"), colour("stars", "Goodnight, stars"), colour("yawn", "The sleepy Yawn"), colour("pillow-patch", "The Pillow Patch"),
  ];
  const out = document.createElement("div");
  out.className = "pr-out"; document.body.append(out);

  async function print(s) {
    out.innerHTML = `<div class="sheet">${s.html}</div>`;
    await Promise.all([...out.querySelectorAll("img")].map((i) => i.decode().catch(() => {})));
    window.print();
  }
  document.getElementById("pr-grid").append(...SHEETS.map((s) => {
    const li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.className = "pr-item"; b.setAttribute("aria-label", `Print: ${s.title}`);
    b.innerHTML = `<div class="pr-paper"><div class="sheet" aria-hidden="true">${s.html}</div></div><b>${s.title}</b><span class="btn btn-gold">Print</span>`;
    b.onclick = () => print(s);
    li.append(b); return li;
  }));
  window.Printables = { SHEETS, out };
})();
