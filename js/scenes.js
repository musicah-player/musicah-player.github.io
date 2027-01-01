// The two windows that stay still while the page scrolls, and the mascot. Everything is drawn as in the program.
// Songs, artists and words are invented.
const LYRICS = {
  10: [
    "We tied the boat where the water was still|You counted the windows up on the hill|One for the baker, one for the rain|One for whoever comes home on the train",
    "Harbour lights, keep a little for me|I'm only as far as the sound of the sea|Harbour lights, leave the door on the chain|I'll know the way by the smell of the rain",
    "The radio hums in a language of salt|We laughed at the weather, we said it's your fault|And slow as the morning, the tide turned around|And carried our names to the edge of the town",
  ],
  5: [
    "I keep your ticket in a drawer with the light|A button, a postcard, a paper kite|Nobody visits, the guard is asleep|These are the small things I wanted to keep",
    "Come in, come in, it is always free|The rooms are all Sundays, the clock says three|Mind the step, don't lean on the glass|Everything here is afraid to pass",
    "There's a map of the kitchen, the chairs where we sat|A wing for the summer, a hook for your hat|I wrote all the labels in pencil, in case|One day you come by and move things from their place",
  ],
  16: [
    "Late at night the dial goes blue|Half the static sounds like you|Somewhere a tower is talking to snow|I turn it down low, I turn it down low",
    "Longwave, long way, over the sea|Say it again till it gets to me|Longwave, long way, bend with the ground|I don't need the words, I just need the sound",
    "A ship reads the weather to no one at all|The kettle is clicking, the shadows are tall|And just before morning the signal comes clear|One breath and a whistle, as if you were here",
  ],
  28: [
    "Breath on the window, I draw you a ring|The street lamps are blurry, the telephone wires sing|You said it was nothing, just water and light|I looked at it nearly the rest of the night",
    "Oh, halo, hold still while I look|I'm pressing the evening like leaves in a book|Oh, halo, you fade when I blink|You're never as far as I think",
    "The glass will be clear by a quarter to nine|The day will come in and pretend it was mine|But low in the corner, if you know where to start|There's still half a circle, the better part",
  ],
  21: [
    "Top deck, front seat, nobody else on|The wipers keep time with a half-written song|Every red light is a place that we knew|I ride to the end just to ride back through",
    "Rain against the route, rain against the glass|Let the other buses pass|Rain against the route, I don't mind the wait|It's only love, it's only late",
    "The driver says evening, the doors fold and sigh|The chip shop, the chapel, the river go by|And somebody drew in the steam on the pane|Two little figures with no sign of rain",
  ],
};
// every line with the second it begins, for the whole song
function sung(b) {
  const [v, c, w] = LYRICS[b].map((s) => s.split("|")), end = seconds(TRACKS[b][2]), out = [];
  const song = [...v, "", ...c, "", ...w, "", ...c, ""];
  for (let t = 1.5, i = 0; t < end - 4; i++) {
    const s = song[i % song.length];
    out.push([t, s]);
    t += s ? 3.5 : 2.4;
  }
  return out;
}
const lineAt = (lines, t) => lines.reduce((a, l, i) => l[0] <= t ? i : a, 0);

const credits = (t) => esc(ALBUMS[t[0]][0] + " · " + ALBUMS[t[0]][1]),
  playing = (b, r, a, z) =>
    I(r, a, "play", "a") + T(r, a + 2, esc(TRACKS[b][1]), "f") + TR(r, z, `<em class="elapsed"></em> / ${TRACKS[b][2]}`) +
    T(r + 1, a + 2, credits(TRACKS[b])) + `<u class="bar" style="top:${r + 2.5}lh;left:${a}ch;width:${z - a}ch"><s></s></u>`,
  levels = (r, a, w, z) =>
    T(r, a, "L", "d") + T(r + 1, a, "R", "d") +
    `<u class="level l1" style="top:${r + .5}lh;left:${a + 2}ch;width:${w}ch"><s></s></u>` +
    `<u class="level l2" style="top:${r + 1.5}lh;left:${a + 2}ch;width:${w}ch"><s></s></u>` +
    TR(r, z, '<b class="d">LUFS</b> -14.2') + TR(r + 1, z, '<b class="d">PEAK</b> <b class="b peak"></b>');

// what both windows have: the grid, the song that goes on and the levels
function scene(el, draw, each) {
  const st = { el, b: 10, t: 7, n: 0, L: [.7, .68], small: false, seen: false };
  el.innerHTML = '<div class="grid"></div>';
  const q = (s) => el.querySelector(s);
  st.size = (c, r) => {
    el.style.setProperty("--cols", c);
    el.style.setProperty("--rows", r);
  };
  st.draw = () => {
    q(".grid").innerHTML = draw(st);
    play(0);
    each(st, 0);
  };
  function play(dt) {
    const d = seconds(TRACKS[st.b][2]);
    st.t += dt;
    if (st.t >= d) st.t = 0;
    el.querySelectorAll(".elapsed").forEach((e) => e.textContent = clock(st.t));
    el.querySelectorAll(".bar").forEach((e) => e.style.setProperty("--fill", st.t / d));
    if (!q(".peak")) return;
    q(".peak").textContent = move(st.L, ++st.n);
    [1, 2].forEach((i) => q(".l" + i).style.setProperty("--fill", st.L[i - 1]));
  }
  const fit = () => {
    const s = innerWidth < 760;
    if (s != st.small || !q(".grid *")) st.small = s, st.draw();
  };
  fit();
  addEventListener("resize", fit);
  new IntersectionObserver(([e]) => st.seen = e.isIntersecting, { rootMargin: "0px 0px -25% 0px" }).observe(el);
  return {
    track(b, t = 7) {
      if (b == st.b) return;
      st.b = b;
      st.t = t;
      st.draw();
    },
    tick(dt) {
      play(dt);
      each(st, dt);
    },
  };
}

// ---- what is inside changes half way through the scroll, and so do the words next to it
const HELD = matchMedia("(min-width:761px) and (min-height:600px)");
document.querySelectorAll(".duo").forEach((e) => {
  const second = e.querySelector(".step:last-child");
  let last = 0; // the furthest point reached since the last change
  function turn() {
    const now = +e.dataset.phase, box = e.getBoundingClientRect();
    let next;
    if (HELD.matches) {
      // it changes at a third of the way in both directions: after the change the window stays for the other two
      const at = -box.top / (box.height - innerHeight);
      last = now ? Math.max(last, at) : Math.min(last, at);
      if (now) next = at < .32 || at < .68 && last - at > .14 ? 0 : 1;
      else next = at > .68 || at > .32 && at - last > .14 ? 1 : 0;
      if (next != now) last = at;
    } else {
      // on a phone the words come one after the other, with the window in the middle
      const at = second.getBoundingClientRect().top / innerHeight;
      next = at < (now ? .9 : .84) ? 1 : 0;
    }
    if (next != now) e.dataset.phase = next;
  }
  turn();
  addEventListener("scroll", turn, { passive: true });
  addEventListener("resize", turn);
});

// ---- lyrics
// the text in its own window of rows, moved one row at a time like the program does
function words(st, r, c, w, h) {
  const rows = [], lines = sung(st.b);
  st.lines = lines;
  st.at = null;
  lines.forEach(([, s], i) => {
    let row = "";
    for (const word of (s || "~").split(" ")) {
      if (row && row.length + 1 + word.length > w) rows.push([i, row]), row = word;
      else row += (row && " ") + word;
    }
    rows.push([i, row], [i, ""]);
  });
  st.first = (i) => {
    const a = rows.findIndex((x) => x[0] == i), z = rows.findLastIndex((x) => x[0] == i) - 1;
    return Math.floor((a + z) / 2) - Math.floor((h - 1) * 2 / 5);
  };
  return `<div class="words" style="top:${r}lh;left:${c}ch;width:${w + 2}ch;height:${h}lh"><div class="roll">${
    rows.map(([i, s], k) => s ? s == "~" ? I(k, 0, "note", "line n" + i) : T(k, 0, esc(s), "line n" + i) : "").join("")
  }</div></div>`;
}
function sing(st) {
  const i = lineAt(st.lines, st.t);
  if (i == st.at) return;
  const first = st.at == null, roll = st.el.querySelector(".roll");
  st.at = i;
  roll.style.transition = first ? "none" : "";
  roll.style.transform = `translateY(${-st.first(i)}lh)`;
  st.el.querySelectorAll(".line").forEach((e) => {
    const n = +e.classList[1].slice(1);
    e.classList.toggle("now", n == i);
    e.classList.toggle("next", n == i + 1 || n == i + 2);
  });
}
// the queue and the lyrics change places, the cover below stays
const QueueLyrics = (el) =>
  scene(el, (st) => {
    st.size(52, 33);
    const from = Math.max(0, Math.min(TRACKS.length - 13, st.b - 4)), b = TRACKS[st.b];
    let q = T(0, 1, "UP NEXT", "d") + TR(0, 51, "32 · 2:09:16", "d") + O(1, 0, 52);
    for (let i = 0; i < 13; i++) {
      const t = TRACKS[from + i], on = from + i == st.b;
      q += T(
        2 + i,
        5,
        `<b class="${on ? "b" : ""}">${esc(t[1])}</b><b class="d"> — </b>${esc(cut(ALBUMS[t[0]][0], 35 - t[1].length))}`,
      ) +
        TR(2 + i, 51, t[2], "d") + (on ? I(2 + i, 3, "play", "b") + I(2 + i, 1, "here", "d") : "");
    }
    return `<div class="layer first">${q}</div><div class="layer second">${T(0, 1, "LYRICS", "d")}${O(1, 0, 52)}${
      words(st, 2, 1, 48, 13)
    }</div>` + O(15, 0, 52) + COVER(st.b, 16.2, 8.5, 35, 15) + TC(31.4, 0, 52, esc(b[1]), "f") + TC(32.4, 0, 52, credits(b), "d");
  }, sing);

// ---- a Spotify playlist that comes in, then the same window in other themes
const LIST = "Rainy days",
  LINK = "https://open.spotify.com/playlist/6rAinydays…",
  // the songs of the playlist, by their place in TRACKS, and the two that are left out
  SONGS = [20, 6, 28, 2, 16, 10, 23, 5, 27, 13, 24, 8, 31, 3, 18, 12, 25, 30, 4, 21],
  OUT = [3, 6],
  KEPT = SONGS.filter((_, i) => !OUT.includes(i)),
  // seconds: the link, the choice, the list that fills, and from the start again
  PASTE = 1,
  CHOOSE = 2.8,
  FILL = 7.6,
  EACH = .9,
  AGAIN = FILL + KEPT.length * EACH + 5.5;
// what there is to see at a moment
function moment(t) {
  if (t < CHOOSE) return { step: 0, link: t >= PASTE, key: "link" + (t >= PASTE) };
  if (t < FILL) {
    const x = t - CHOOSE,
      at = [1, 1.25, 1.5, 2.5, 2.75, 3].filter((m) => m <= x).length,
      out = OUT.filter((_, i) => x >= [1.95, 3.45][i]);
    return { step: 1, at, out, reading: x < .6, key: "choose" + [at, out.length, x < .6] };
  }
  const found = Math.max(0, Math.min(KEPT.length, Math.floor((t - FILL - .5) / EACH) + 1));
  return { step: 2, found, key: "list" + found };
}
function song(r, a, z, t, { mark, pending, out, hot, fresh, cur }) {
  const name = t[1], who = ALBUMS[t[0]][0], dur = TR(r, z - (mark ? 0 : 2), t[2], "d");
  const room = z - a - 11, w = cut(who, Math.max(0, room - name.length - 3));
  const text = `<b class="${pending || out ? "d" : cur ? "a" : hot ? "b" : ""}">${esc(name)}</b><b class="d"> — </b><b class="${
    pending || out ? "d" : ""
  }">${esc(w)}</b>`;
  return T(r, a + (mark ? 2 : 0), text, fresh ? "fresh" : pending ? "wait" : "") + dur +
    (mark && !out ? I(r, a, "check", "a") : "") +
    (pending ? I(r, z - 1, "ring", "d") : "") + (cur ? V(a - 1.5, r, r + 1) : "");
}
// the playlist, with the songs still to be found in grey
function arriving(m, r, a, z, b) {
  return I(r, a, "note", "a") + T(r, a + 2, LIST.toUpperCase(), "a") +
    TR(r, z, m.found < KEPT.length ? `${m.found}/${KEPT.length} · looking for the songs` : KEPT.length, "d") +
    KEPT.map((k, i) =>
      song(r + 1 + i, a + 1, z, TRACKS[k], { pending: i >= m.found, fresh: i == m.found - 1, hot: k == b && i < m.found })
    ).join("");
}
function local(r, a, z, n, b) {
  return I(r, a, "note", "a") + T(r, a + 2, "LOCAL FILES", "a") + TR(r, z, TRACKS.length, "d") +
    TRACKS.slice(0, n).map((t, i) => song(r + 1 + i, a + 1, z + 2, t, { hot: i == b })).join("");
}
// the window where the link goes, and the one where the songs are chosen
function dialog(m, W) {
  const keys = (s) => s.replace(/\[(.+?)\]/g, '<b class="a">$1</b>'),
    box = (r, w, h, title, inside) =>
      `<div class="box" style="top:${r}lh;left:${(W - w) / 2}ch;width:${w}ch;height:${h}lh">` +
      `<span class="a name" style="top:-.5lh;left:1.5ch"> ${title} </span>${inside}</div>`;
  if (!m.step) {
    const w = Math.min(62, W - 2);
    return box(
      8.5,
      w,
      6,
      "Import playlist",
      T(1, 2, W < 60 ? "Link of a Spotify playlist:" : "Link of a Spotify playlist, or a file (.txt, .m3u):", "d") +
        T(2, 2, `<b class="a">&gt;</b> ${m.link ? cut(LINK, w - 7) : ""}<em class="cursor"> </em>`, "f") +
        T(4, 2, keys("[Enter] import · [Esc] cancel"), "d"),
    );
  }
  const w = Math.min(64, W - 2),
    all = SONGS.length,
    text = m.reading ? `Reading the list… ${all}` : `Chosen: ${all - m.out.length}`;
  return box(
    3.5,
    w,
    22,
    LIST,
    T(.5, 2, `${text} / ${all}`, m.reading ? "a" : "") +
      SONGS.slice(0, 19).map((k, i) => song(1.5 + i, 3, w - 2, TRACKS[k], { mark: true, out: m.out.includes(i), cur: i == m.at }))
        .join("") +
      `<span class="d foot" style="bottom:-.5lh;left:1.5ch">${
        keys(
          W < 60
            ? " [Space] keep or leave · [Enter] import "
            : " [Space] keep or leave · [a] all · [Enter] import · [Esc] cancel ",
        )
      }</span>`,
  );
}
const THEMES = ["bare", "paper", "ember", "moss", "frost"];
function ImportThemes(el) {
  const section = el.closest(".duo");
  let time = 0, shown = "", theme = 0, wait = 0;
  function wear(i) {
    if (i == theme) return;
    el.classList.add("changing");
    el.classList.replace(THEMES[theme], THEMES[i]);
    theme = i;
    setTimeout(() => el.classList.remove("changing"), 900);
  }
  return scene(el, (st) => {
    const W = st.small ? 46 : 72, m = moment(time), top = playing(st.b, 0, 1, W - 1) + O(3, 0, W);
    st.size(W, 29);
    shown = m.key;
    const list = top + (m.step == 2 ? arriving(m, 4, 1, W - 1, st.b) : local(4, 1, W - 1, 22, st.b)) + O(27, 0, W) +
      T(28, 1, '<b class="a">Enter</b> play · <b class="a">I</b> import · <b class="a">F1</b> all keys', "d");
    return `<div class="layer first">${m.step == 2 ? list : `<div class="under">${list}</div>` + dialog(m, W)}</div>` +
      `<div class="layer second">${top}${local(4, 1, W - 1, 21, st.b)}${O(26, 0, W)}${levels(27, 1, W - 32, W - 1)}</div>`;
  }, (st, dt) => {
    if (CALM) time = FILL + 7;
    else if (section.dataset.phase == "0") {
      wear(0);
      wait = 1.6;
      if (st.seen) time = (time + dt) % AGAIN;
    } else if ((wait -= dt) < 0) {
      wait = 3.4;
      wear((theme + 1) % THEMES.length);
    }
    if (moment(time).key != shown) st.draw();
  });
}
const SCENES = { QueueLyrics, ImportThemes };

// ---- the mascot, cell by cell as in src/mascot.rs
const HEAD = [
    ".......ooooooooooo.......",
    ".....ooooooooooooooo.....",
    "....ooo...........ooo....",
    "....oo.###########.oo....",
    "...oo.#############.oo...",
    "...oo###############oo...",
    "..ooo###############ooo..",
    ".oooo###############oooo.",
    ".oooo###############oooo.",
    ".oooo###############oooo.",
    ".oooo###############oooo.",
    "..ooo###############ooo..",
    ".....###############.....",
    ".....###############.....",
  ],
  FOOT = [".xxxx", "xxxxx", "xxxxx", ".xxx."];
function mascotGrid(tick) {
  const g = Array.from({ length: 24 }, () => Array(27).fill(".")),
    left = [1, 2, 2, 1, 1, 0, 0, 1][(tick >> 1) % 8],
    top = tick % 4 >= 2 ? 1 : 0;
  const stamp = (shape, x, y, k) =>
    shape.forEach((row, r) =>
      [...row].forEach((c, i) => {
        if (c != ".") g[y + r][x + i] = k || c;
      })
    );
  [5, 11, 17].forEach((leg, i) => {
    const foot = 19 - (i == 2 && tick % 8 < 2 ? 1 : 0);
    for (let y = top + 13; y <= foot; y++) g[y].fill("#", leg + 1, leg + 4);
    stamp(FOOT, leg - 1, foot, "ryg"[i]);
  });
  stamp(HEAD, left, top);
  const eyes = tick % 64 < 48 ? [[2, 8], [3, 8], [4, 8], [5, 8]] : [[2, 8], [3, 7], [4, 7], [5, 8]];
  for (const [x, y] of [...eyes, [2, 10], [1, 11], [0, 11]]) g[top + y][left + 12 + x] = g[top + y][left + 12 - x] = ".";
  return g;
}
function mascotPaths(tick) {
  const by = {};
  mascotGrid(tick).forEach((row, y) => row.forEach((c, x) => c != "." && (by[c] = (by[c] || "") + `M${x} ${y}h1v1h-1z`)));
  return Object.entries(by).map(([c, d]) => `<path class="m-${c == "#" ? "body" : c}" d="${d}"/>`).join("");
}
document.querySelectorAll("svg.mascot").forEach((e) => {
  e.setAttribute("viewBox", "0 0 27 24");
  let n = 0;
  const step = () => e.innerHTML = mascotPaths(n++);
  step();
  if (!CALM) setInterval(() => !document.hidden && step(), 150);
});
