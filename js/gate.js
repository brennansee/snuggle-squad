/* A simple password screen for the whole site. Loaded first in the <head> of every page.
   This keeps casual visitors out while the site is being built. It is NOT real security: the pages
   and pictures can still be reached by someone technical, so don't put anything private on the site.
   To remove it, delete the gate.js <script> line from each page.
   To change the password, replace HASH with the value of sgHash("newpassword") from the browser console
   (lowercase, no spaces). Everyone then has to enter the new one. */
(() => {
  const HASH = "90b20ccb6b627932";
  const KEY = "sg-pass";

  const hash = (str) => {
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (const ch of str) {
      const c = ch.codePointAt(0);
      a = Math.imul(a ^ c, 2654435761);
      b = Math.imul(b ^ c, 1597334677);
    }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (b >>> 0).toString(16).padStart(8, "0") + (a >>> 0).toString(16).padStart(8, "0");
  };
  window.sgHash = hash;

  const isOpen = () => { try { return localStorage.getItem(KEY) === HASH; } catch { return false; } };
  if (isOpen()) return;

  const root = document.documentElement;
  root.classList.add("sg-locked");
  const style = document.createElement("style");
  style.textContent = `
    html.sg-locked body > :not(.sg-gate) { display: none !important; }
    html.sg-locked, html.sg-locked body { background: #4a1745; }
    .sg-gate {
      position: fixed; inset: 0; z-index: 9999; display: grid; place-items: center; padding: 1.25rem; overflow: auto;
      background: radial-gradient(ellipse at 50% 20%, rgba(255, 150, 190, 0.35), transparent 60%), linear-gradient(#6b2259, #561c4e, #3d1239);
      font-family: Nunito, system-ui, sans-serif; color: #fff;
    }
    .sg-gate form {
      box-sizing: border-box; width: min(24rem, 100%); padding: 2rem 1.5rem; text-align: center; border-radius: 28px;
      background: rgba(58, 16, 54, 0.75); border: 1px solid rgba(255, 255, 255, 0.18); box-shadow: 0 20px 50px rgba(30, 0, 25, 0.4);
    }
    .sg-gate h1 { margin: 0.3rem 0 0.5rem; font-size: 2rem; font-weight: 900; color: #ffd700; text-shadow: 0 0 18px rgba(255, 215, 0, 0.45); }
    .sg-gate label { display: block; margin-bottom: 1rem; font-size: 1.05rem; color: #fff; }
    .sg-gate input {
      box-sizing: border-box; width: 100%; padding: 0.8rem 1rem; border: 3px solid transparent; border-radius: 16px;
      background: #fff; color: #4a1340; font: 700 1.1rem Nunito, system-ui, sans-serif; text-align: center;
    }
    .sg-gate input:focus { outline: none; border-color: #ffd700; }
    .sg-gate button {
      width: 100%; margin-top: 0.8rem; padding: 0.8rem; border: 0; border-radius: 999px; cursor: pointer;
      background: #ffd700; color: #4a1340; font: 900 1.1rem Nunito, system-ui, sans-serif;
    }
    .sg-gate button:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
    .sg-gate p { min-height: 1.5em; margin: 0.8rem 0 0; font-weight: 700; color: #ffd0e6; }`;
  document.head.appendChild(style);

  document.addEventListener("DOMContentLoaded", () => {
    const gate = document.createElement("div");
    gate.className = "sg-gate";
    gate.innerHTML = `
      <form>
        <div aria-hidden="true" style="font-size:2.6rem">🌙</div>
        <h1>SNUGGAROOS</h1>
        <label for="sg-pw">Shhh… what’s the secret password?</label>
        <input id="sg-pw" type="password" autocomplete="current-password" autocapitalize="none" spellcheck="false" required>
        <button type="submit">Let me in</button>
        <p role="alert"></p>
      </form>`;
    document.body.appendChild(gate);
    const input = gate.querySelector("input");
    input.focus();
    gate.querySelector("form").addEventListener("submit", (e) => {
      e.preventDefault();
      if (hash(input.value.toLowerCase().replace(/\s+/g, "")) !== HASH) {
        gate.querySelector("p").textContent = "That’s not it. Try again!";
        input.select();
        return;
      }
      try { localStorage.setItem(KEY, HASH); } catch { /* storage blocked: opens this page only */ }
      if (isOpen()) { location.reload(); return; }   // reload so the games measure the screen properly
      gate.remove();
      root.classList.remove("sg-locked");
      window.dispatchEvent(new Event("resize"));
    });
  });
})();
