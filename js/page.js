// What happens while scrolling. The scroll only says where to go: every animation gets there at its own
// speed, so a fast wheel never makes it jump, and going back plays it backwards.
const $ = (q) => document.querySelector(q);
const H1 = $("h1"),
  hero = $(".hero"),
  stage = $(".stage"),
  win = $(".window"),
  intro = $(".intro"),
  root = document.documentElement;
const clamp = (x) => Math.min(1, Math.max(0, x)), smooth = (x) => x * x * x * (x * (x * 6 - 15) + 10);

// ---- the title: when it moves, seven letters measured on the real one take its place
const layer = document.createElement("div");
layer.className = "letters";
layer.setAttribute("aria-hidden", "true");
document.body.append(layer);
let letters = [];
function measureTitle() {
  const text = H1.firstChild, style = getComputedStyle(H1), size = parseFloat(style.fontSize);
  layer.innerHTML = "";
  layer.style.font = `${style.fontWeight} ${style.fontSize}/${style.lineHeight} ${style.fontFamily}`;
  letters = [...text.data].map((c, i) => {
    const range = document.createRange();
    range.setStart(text, i);
    range.setEnd(text, i + 1);
    const box = range.getBoundingClientRect(), outer = document.createElement("span"), inner = document.createElement("i");
    inner.textContent = c;
    outer.append(inner);
    layer.append(outer);
    outer.style.cssText = `left:${box.left}px;top:${box.top}px;height:${box.height}px;line-height:${box.height}px`;
    return { outer, inner, y: box.top, h: box.height, w: inner.offsetWidth, size, up: 0, speed: 0 };
  });
}
// thinner and thinner, from the first letter to the last, then gone
function thin(l, i, p) {
  const n = letters.length - 1, q = clamp(p * 1.45 - (i / n) * .45);
  l.inner.style.fontWeight = Math.round(600 - 500 * smooth(clamp(q / .72)));
  l.inner.style.opacity = 1 - smooth(clamp((q - .7) / .3));
  l.inner.style.transform = `translateX(${(l.w - l.inner.offsetWidth) / 2}px)`;
}
// how far the edge of the window is past the foot of the letters; negative while it is still below
const foot = () => letters[0].y + letters[0].h * .767 + letters[0].size * .045;
const contact = () => foot() - win.getBoundingClientRect().top;
// the window lifts the letters when it reaches them: one spring each, a little slower than the one before
function push(dt) {
  const c = contact(),
    k = letters[0].size * .05,
    lift = c > k * 8 ? c : k * Math.log1p(Math.exp(c / k)),
    to = lift < .4 ? 0 : lift;
  let most = 0;
  letters.forEach((l, i) => {
    if (CALM) l.up = to;
    else {
      for (let j = 0; j < 2; j++) {
        const w = 19 - i * 1.1, h = dt / 2;
        l.speed += (w * w * (to - l.up) - 2 * w * l.speed) * h;
        l.up += l.speed * h;
      }
    }
    if (Math.abs(to - l.up) < .05 && Math.abs(l.speed) < 1) l.up = to, l.speed = 0;
    l.outer.style.transform = l.up ? `translate3d(0,${-l.up}px,0)` : "";
    most = Math.max(most, l.up);
  });
  return most;
}
let p = 0, v = 0; // progress of the title, 0 to 1, and its speed
function title(dt) {
  const to = Math.max(ease(-.42, .5, contact() / foot()), ease(1.02, 1.08, scrollY / innerHeight));
  if (CALM) p = to > .5 ? 1 : 0;
  else {
    v += (81 * (to - p) - 18 * v) * dt;
    v = Math.max(-.926, Math.min(.926, v));
    p += v * dt;
    if (Math.abs(to - p) < .0006 && Math.abs(v) < .004) p = to, v = 0;
    p = clamp(p);
  }
  const lifted = p < .9995 || to < .9995 ? push(dt) : 0, moving = p > .0005 || lifted > 0;
  H1.style.color = moving ? "transparent" : "";
  layer.style.visibility = moving && p < .9995 ? "visible" : "hidden";
  if (moving) letters.forEach((l, i) => thin(l, i, p));
  root.style.setProperty("--logo", ease(.9, 1, p));
  if (scrollY > innerHeight * .84 && innerWidth >= 1200) win.classList.add("shown");
}

// ---- what appears once
const figures = [...document.querySelectorAll(".numbers section div")];
function count() {
  if (CALM) return;
  figures.forEach((div, k) => {
    const [value, unit] = div.firstChild.data.trim().split(" "), n = document.createElement("b");
    n.className = "count";
    n.textContent = value;
    div.firstChild.replaceWith(n, " " + unit);
    n.style.width = n.getBoundingClientRect().width + "px";
    n.textContent = 0;
    const start = performance.now() + k * 140;
    (function step(t) {
      const x = clamp((t - start) / 1100);
      n.textContent = Math.round((1 - (1 - x) ** 3) * value);
      if (x < 1) requestAnimationFrame(step);
    })(start);
  });
}
const seen = new IntersectionObserver((entries) =>
  entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    seen.unobserve(target);
    if (target.matches(".numbers")) count();
    else if (target == stage) innerWidth < 1200 && win.classList.add("shown");
    else target.querySelectorAll(".reveal").forEach((e) => e.classList.add("shown"));
  }), { rootMargin: "0px 0px -30% 0px" });
document.querySelectorAll(".stage,.queue,.colors,.numbers").forEach((e) => seen.observe(e));

// ---- a faint light that follows the mouse, only where the background is a plain colour
const mouse = matchMedia("(pointer:fine)").matches && !CALM;
let mx = .5, my = .5, tx = .5, ty = .5, inside = 0;
if (mouse) {
  addEventListener("pointermove", (e) => {
    if (e.pointerType != "mouse") return;
    tx = e.clientX / innerWidth;
    ty = e.clientY / innerHeight;
    if (!inside && halo.f < .001) mx = tx, my = ty;
    inside = 1;
  });
  root.addEventListener("pointerleave", () => inside = 0);
}
function follow(dt) {
  const to = .05 * inside, a = 1 - Math.exp(-dt * 4.2);
  mx += (tx - mx) * a;
  my += (ty - my) * a;
  halo.f += (to - halo.f) * (1 - Math.exp(-dt * 2.6));
  halo.p = [mx, my];
  halo.alive = scrollY > innerHeight && (Math.hypot(tx - mx, ty - my) > .0008 || Math.abs(to - halo.f) > .0008);
}

// ---- the background goes out of focus and turns into a plain colour
start((S) => {
  const end = (stage.offsetTop + stage.offsetHeight) / innerHeight, x = ease(end - .95, end - .1, S);
  const past = S - Math.max(0, hero.offsetHeight / innerHeight - 1); // the first page can be taller than the screen
  intro.style.opacity = 1 - ease(.02, .26, past);
  intro.style.visibility = past > .27 ? "hidden" : "";
  return { sf: x * 5.5, bu: 1 - .62 * x - .12 * ease(.2, .8, S), pi: .55 * x, la: innerWidth < 1200 ? 0 : ease(.6, .98, S) };
}).then(() => root.dataset.ready = "");

placeTitle(H1);
document.fonts.load("600 100px Hanken").then(() => {
  placeTitle(H1);
  measureTitle();
  addEventListener("resize", () => {
    placeTitle(H1);
    measureTitle();
  });
  let last = performance.now();
  requestAnimationFrame(function step(t) {
    const dt = Math.min(.034, Math.max(0, (t - last) / 1e3));
    last = t;
    if (!document.hidden) {
      title(dt);
      if (mouse) follow(dt);
    }
    requestAnimationFrame(step);
  });
});
