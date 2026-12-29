// The install box. When the system changes, the bar shrinks and thickens by a few pixels, then goes to its
// new length. Width and thickness are two springs, and the second follows the first a little late.
(() => {
  const d = document.querySelector(".install");
  if (!d) return;
  const box = d.querySelector(".command"),
    code = box.querySelector("code"),
    copy = box.querySelector("b"),
    systems = d.querySelector(".systems"),
    tabs = [...systems.querySelectorAll("[data-c]")];
  const plate = document.createElement("i");
  plate.className = "plate";
  box.prepend(plate);
  const marker = document.createElement("i");
  marker.className = "marker";
  systems.append(marker);
  const calm = matchMedia("(prefers-reduced-motion:reduce)");
  let now = tabs[0], anim = 0, b = null; // b: the bar while it moves
  const label = () => box.setAttribute("aria-label", "Copy the " + now.textContent + " install command: " + now.dataset.c);
  // the whole command is always in the page, the part still to type is invisible: so the layout never jumps
  function type(t, n, caret) {
    if (n >= t.length && !caret) {
      code.textContent = t;
      return;
    }
    code.innerHTML = '<span></span><i class="caret"></i><span class="pending"></span>';
    code.children[0].textContent = t.slice(0, n);
    code.children[2].textContent = t.slice(n);
    code.children[1].hidden = !caret;
  }
  // the rhythm of someone typing: slow on the command, fast on the address, slow again at the end
  function rhythm(t) {
    const u = t.indexOf("http"), f = t.lastIndexOf("|") - 1;
    let ms = 90, s = 7;
    return [...t].map((c, i) => {
      s = (s * 73 + 41) % 101;
      const slow = i < u || i >= f;
      ms += (slow ? 44 : 11) * (.55 + s / 101 * .9) + (c == " " ? 38 : c == "/" ? 16 : 0);
      return ms;
    });
  }
  function rest() {
    cancelAnimationFrame(anim);
    anim = 0;
    b = null;
    box.classList.remove("moving");
    plate.style.cssText = copy.style.cssText = code.style.cssText = "";
    type(now.dataset.c, 1e3);
  }
  function markerAt() {
    const r = document.createRange();
    r.selectNodeContents(now);
    const t = r.getBoundingClientRect(), s = systems.getBoundingClientRect();
    return [t.left - s.left, t.right - s.left];
  }
  let sg = null, sv = [0, 0];
  function drawMarker(h) {
    marker.style.transform = `translateX(${sg[0]}px)`;
    marker.style.width = sg[1] - sg[0] + "px";
    marker.style.height = h + "px";
  }
  function measure() {
    d.style.minWidth = "";
    if (innerWidth > 1100 && !b) {
      const t = code.textContent;
      let m = 0;
      tabs.forEach((k) => {
        code.textContent = k.dataset.c;
        m = Math.max(m, box.offsetWidth);
      });
      code.textContent = t;
      d.style.minWidth = m + "px";
    }
    if (!b) {
      sg = markerAt();
      drawMarker(2);
    }
  }
  function spring(x, v, m, w, z, dt) {
    v += (w * w * (m - x) - 2 * z * w * v) * dt;
    return [x + v * dt, v];
  }
  function go(k) {
    if (k == now) return;
    const before = now;
    now = k;
    tabs.forEach((z) => z.setAttribute("aria-pressed", z == k));
    label();
    if (calm.matches) {
      rest();
      measure();
      return;
    }
    const H = box.offsetHeight, W = box.offsetWidth, ch = code.scrollWidth / code.textContent.length || 8.4;
    const seen = b ? b.n : before.dataset.c.length;
    b = {
      w: b ? b.w : W,
      h: b ? b.h : H,
      vw: b ? b.vw : 0,
      vh: b ? b.vh : 0,
      H,
      W,
      ch,
      phase: 0,
      text: b ? b.text : before.dataset.c,
      n: seen,
      from: seen,
      w0: b ? b.w : W,
      t: 0,
      end: 0,
    };
    b.x = box.getBoundingClientRect().left;
    b.tight = Math.min(b.w * .98, W * .945);
    box.classList.add("moving");
    cancelAnimationFrame(anim);
    let u = performance.now();
    anim = requestAnimationFrame(function step(t) {
      const dt = Math.min(.034, Math.max(.001, (t - u) / 1e3));
      u = t;
      b.t += dt * 1e3;
      const q = 4, e = dt / q;
      for (let i = 0; i < q; i++) {
        const closing = !b.phase;
        [b.w, b.vw] = spring(b.w, b.vw, closing ? b.tight * .985 : b.W, closing ? 24 : 15, closing ? 1 : .78, e);
        const ratio = b.w / b.W, m = 1 + 2.1 * (1 - ratio);
        [b.h, b.vh] = spring(b.h, b.vh, b.H * Math.max(.97, Math.min(1.12, m)), 24, .7, e);
      }
      if (!b.phase) {
        b.n = Math.max(0, Math.min(b.from, Math.floor(b.from * (b.w - b.tight) / (b.w0 - b.tight))));
        if (b.w <= b.tight) {
          b.phase = 1;
          b.t = 0;
          b.text = now.dataset.c;
          b.n = 0;
          b.rhythm = rhythm(b.text);
          type(b.text, 0, 1);
          b.W = box.offsetWidth;
          b.max = Math.ceil(code.clientWidth / b.ch);
        }
      } else {
        while (b.n < b.text.length && b.rhythm[b.n] <= b.t) b.n++;
        if (b.text.length > b.max + 1 && b.n >= b.max) b.n = b.text.length;
      }
      // going past the new length must never reach the edge of the screen
      const lim = Math.max(8, (innerWidth - b.x - b.W) * .62), lw = b.w > b.W ? b.W + lim * Math.tanh((b.w - b.W) / lim) : b.w;
      // the text never leaves the bar
      const fits = Math.max(0, Math.floor((lw - 36 - 20 - copy.offsetWidth) / b.ch)), done = b.phase && b.n >= b.text.length;
      type(b.text, Math.min(b.n, fits >= b.max - 1 ? 1e3 : fits), 1);
      if (done) {
        b.end ||= b.t;
        code.classList.toggle("typed", true);
      } else code.classList.remove("typed");
      const up = (b.h - b.H) * .3, cy = (b.h - b.H) * .2;
      plate.style.cssText = `right:auto;bottom:auto;width:${lw}px;height:${b.h}px;top:${-up}px;border-radius:${
        4 + Math.max(0, b.h / b.H - 1) * 30
      }px`;
      copy.style.transform = `translate(${lw - box.offsetWidth}px,${cy}px)`;
      code.style.transform = `translateY(${cy}px)`;
      // the line under Linux/Windows: its front runs, its back follows
      const g = markerAt(), dx = g[0] > sg[0];
      [sg[0], sv[0]] = spring(sg[0], sv[0], g[0], dx ? 19 : 25, 1, dt);
      [sg[1], sv[1]] = spring(sg[1], sv[1], g[1], dx ? 25 : 19, 1, dt);
      drawMarker(2 + Math.min(.6, Math.abs(sg[1] - sg[0] - (g[1] - g[0])) * .05));
      const still = Math.abs(b.w - b.W) < .3 && Math.abs(b.h - b.H) < .2 && Math.abs(b.vw) < 4 && Math.abs(b.vh) < 3;
      if (done && still && b.t - b.end > 900) {
        rest();
        sg = markerAt();
        sv = [0, 0];
        drawMarker(2);
      } else anim = requestAnimationFrame(step);
    });
  }
  tabs.forEach((k) => k.onclick = () => go(k));
  let back;
  box.onclick = async () => {
    clearTimeout(back);
    try {
      await navigator.clipboard.writeText(now.dataset.c);
      copy.textContent = "Copied";
    } catch {
      copy.textContent = "Select and copy";
    }
    back = setTimeout(() => copy.textContent = "Copy", 1600);
  };
  if (/Windows/.test(navigator.userAgent)) {
    now = tabs[1];
    tabs.forEach((z) => z.setAttribute("aria-pressed", z == now));
    code.textContent = now.dataset.c;
  }
  label();
  d.classList.add("ready");
  measure();
  document.fonts.ready.then(measure);
  addEventListener("resize", () => {
    if (b) rest();
    measure();
  });
})();
