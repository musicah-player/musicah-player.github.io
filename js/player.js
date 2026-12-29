// musicah rebuilt as text: 131 columns by 33 rows, like the program. Artists and songs are invented.
const ALBUMS = {
  c: ["Carta & Co.", "Folded Suns", "FLAC"],
  m: ["Marea Lenta", "Slow Harbour", "FLAC"],
  o: ["Onda Corta", "Static Garden", "LOC"],
  n: ["The Night Buses", "Last Stop, Please", "FLAC"],
  v: ["Vetro", "Glass Weather", "LOC"],
};
const TRACKS = [
  ["c", "Crease", "04:39"],
  ["c", "Folded Suns", "05:06"],
  ["c", "Origami for Beginners", "04:10", 1],
  ["c", "Papercut Waltz", "03:34"],
  ["c", "Envelope", "05:19"],
  ["c", "Small Museum", "03:04", 1],
  ["m", "Low Tide", "04:28"],
  ["m", "Salt on the Window", "03:38"],
  ["m", "Lanterns", "03:17"],
  ["m", "Nobody on the Pier", "03:56", 1],
  ["m", "Harbour Lights", "05:04"],
  ["m", "A Boat Called Tuesday", "03:55"],
  ["m", "Morning, Eventually", "04:07"],
  ["o", "Tuning In", "02:51"],
  ["o", "Static Garden", "05:22"],
  ["o", "Between Stations", "03:43"],
  ["o", "Longwave", "03:20"],
  ["o", "Numbers, Softly", "05:22"],
  ["o", "Sign-off", "02:49"],
  ["n", "N7", "02:49"],
  ["n", "Window Seat", "04:15"],
  ["n", "Rain Against the Route", "04:01"],
  ["n", "Two Zones Over", "03:26", 1],
  ["n", "Empty Upper Deck", "04:48"],
  ["n", "Depot Song", "03:12"],
  ["n", "Home Before Birds", "05:09"],
  ["v", "Clear Spell", "03:41"],
  ["v", "Condensation", "04:22"],
  ["v", "Halo", "03:58"],
  ["v", "Thin Ice, Warm Hands", "04:36"],
  ["v", "Refraction", "02:57"],
  ["v", "Evening Glass", "05:13"],
];
const COVERS = { c: "suns", m: "harbour", o: "garden", n: "stop", v: "glass" };
const ICONS = {
  heart: '<path d="M5 9 1 4.6A2.4 2.4 0 0 1 5 2.2 2.4 2.4 0 0 1 9 4.6Z"/>',
  star: '<path d="m5 .8 1.3 2.9 3.1.3-2.4 2 .8 3.1L5 7.4 2.2 9.1 3 6 .6 4l3.1-.3Z"/>',
  disc:
    '<path fill-rule="evenodd" d="M5 1a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0 1.1a2.9 2.9 0 1 1 0 5.8 2.9 2.9 0 0 1 0-5.8ZM5 3.4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2Z"/>',
  note: '<path d="M4.2.8h1c0 1.7 2.4 1.8 2.4 4.2-.6-1-1.4-1.4-2.4-1.5v4A1.8 1.6 0 1 1 4.2 6Z"/>',
  again: '<path d="M2 1v3h3L3.9 2.9A2.9 2.9 0 1 1 2.2 6H1.1A4 4 0 1 0 3.1 2.1Z"/>',
  up: '<path d="m5 1.4 4 7H1Z"/>',
  lens:
    '<path fill-rule="evenodd" d="M6 1a3 3 0 0 0-2.5 4.6L1 8.2l.8.8 2.6-2.5A3 3 0 1 0 6 1Zm0 1.1a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8Z"/>',
  play: '<path d="M1.6 1v8L9 5Z"/>',
  here: '<path d="M3 2.6v4.8L7 5Z"/>',
};
const esc = (s) => s.replace(/&/g, "&amp;"),
  cut = (s, n) => s.length > n ? s.slice(0, n - 1) + "…" : s,
  seconds = (t) => {
    const [a, b] = t.split(":");
    return a * 60 + +b;
  },
  clock = (s) => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(Math.floor(s % 60)).padStart(2, "0");
function Player(el) {
  const st = { b: 10, t: 7, small: false };
  const T = (r, c, s, k = "") => `<span class="${k}" style="top:${r}lh;left:${c}ch">${s}</span>`,
    TR = (r, c, s, k = "") => `<span class="${k}" style="top:${r}lh;right:calc(100% - ${c}ch)">${s}</span>`,
    I = (r, c, n, k) =>
      `<svg class="${k}" viewBox="0 0 10 10" style="top:calc(${r}lh + .5lh - .62ch);left:calc(${c}ch - .12ch)">${ICONS[n]}</svg>`,
    O = (r, a, b) => `<i style="top:${r + .5}lh;left:${a}ch;width:${b - a}ch"></i>`,
    V = (c, a, b) => `<i class="v" style="left:${c}ch;top:${a}lh;height:${b - a}lh"></i>`;
  const row = (r, c, t, n, w, k, alb) => {
    const a = ALBUMS[t[0]];
    let x = t[1], s = esc(cut(x, w));
    let u = Math.min(x.length, w);
    if (u + 3 + a[0].length <= w) {
      s = `<b class="${k}">${s}</b><b class="d"> — </b>${esc(a[0])}`;
      u += 3 + a[0].length;
      if (alb && u + 6 < w) s += `<b class="d"> · ${esc(cut(a[1], w - u - 3))}</b>`;
    } else {
      const v = w - u - 3;
      s = `<b class="${k}">${s}</b>` + (v > 3 ? `<b class="d"> — ${esc(cut(a[0], v))}</b>` : "");
    }
    return T(r, c, s);
  };
  function main(x0, width, rt, nr) {
    const b = TRACKS[st.b], a = ALBUMS[b[0]], m = st.small, end = x0 + width;
    let h = I(rt, x0, "play", "a") + T(rt, x0 + 2, esc(b[1]), "f") +
      TR(rt, end, `<em class="elapsed">${clock(st.t)}</em> / ${b[2]}`) + T(rt + 1, x0 + 2, esc(a[0] + " · " + a[1])) +
      `<u class="bar" style="top:${rt + 2.5}lh;left:${x0}ch;width:${width}ch"><s></s></u>` + O(rt + 3, x0 - 1, end + 1);
    h += I(rt + 4, x0, "note", "a") + T(rt + 4, x0 + 2, "LOCAL FILES", "a") + TR(rt + 4, end, "32", "d");
    const da = Math.max(0, Math.min(TRACKS.length - nr, st.b - Math.floor(nr * .62)));
    for (let i = 0; i < nr; i++) {
      const t = TRACKS[da + i], r = rt + 5 + i, on = da + i == st.b, cur = da + i == st.b + 2;
      h += row(r, x0 + 1, t, 0, m ? width - 9 : 51, on ? "b" : cur ? "a" : "", !m);
      if (cur) h += V(x0 - 1, r, r + 1);
      if (t[3]) h += I(r, m ? end - 7.4 : x0 + 56.5, "heart", "h");
      h += TR(r, m ? end : x0 + 63, t[2], "d");
      if (!m) h += TR(r, end, ALBUMS[t[0]][2], "b");
    }
    return h;
  }
  function draw() {
    const b = TRACKS[st.b], a = ALBUMS[b[0]];
    let h = "";
    if (st.small) {
      el.style.setProperty("--cols", 46);
      el.style.setProperty("--rows", 29);
      h = T(0, 1, "MUSICAH", "f") + TR(0, 45, (a[2] == "FLAC" ? "flac" : "aac") + " 48.0kHz · vol 80%", "d") + O(1, 0, 46) +
        main(1, 44, 2, 20) + O(27, 0, 46) +
        T(28, 1, '<b class="a">Enter</b> play · <b class="a">/</b> search · <b class="a">F1</b> all keys', "d");
    } else if (el.dataset.view == "queue") {
      el.style.setProperty("--cols", 52);
      el.style.setProperty("--rows", 33);
      h = T(0, 1, "UP NEXT", "d") + TR(0, 51, "32 · 2:09:16", "d") + O(1, 0, 52);
      const q = Math.max(0, Math.min(TRACKS.length - 13, st.b - 4));
      for (let i = 0; i < 13; i++) {
        const t = TRACKS[q + i], on = q + i == st.b;
        h += row(2 + i, 5, t, 0, 38, on ? "b" : "", false) + TR(2 + i, 51, t[2], "d");
        if (on) h += I(2 + i, 3, "play", "b") + I(2 + i, 1, "here", "d");
      }
      h += O(15, 0, 52) +
        `<img alt="" src="img/covers/${
          COVERS[b[0]]
        }.webp" style="top:16.2lh;left:8.5ch;width:35ch;height:15lh"><span class="ce f" style="top:31.4lh;left:0;width:52ch">${
          esc(b[1])
        }</span><span class="ce d" style="top:32.4lh;left:0;width:52ch">${esc(a[0] + " · " + a[1])}</span>`;
    } else if (el.dataset.view == "strip") {
      el.style.setProperty("--cols", 72);
      el.style.setProperty("--rows", 30);
      h = main(1, 70, 0, 22) + O(27, 0, 72) + T(28, 1, "L", "d") + T(29, 1, "R", "d") +
        `<u class="level l1" style="top:28.5lh;left:3ch;width:36ch"><s></s></u><u class="level l2" style="top:29.5lh;left:3ch;width:36ch"><s></s></u>` +
        T(28, 44, "LUFS", "d") +
        `<u class="lufs" style="top:28.1lh;left:49ch;width:16ch;height:.8lh">${"<s></s>".repeat(16)}</u>` + TR(28, 71, "-14.2") +
        TR(29, 71, '<b class="d">PEAK</b> <b class="b peak">-9.2 dB</b>');
    } else {
      el.style.setProperty("--cols", 131);
      el.style.setProperty("--rows", 33);
      h = T(0, 1, "MUSICAH", "f") + T(0, 11, "repeat:off · shuffle:off", "d") +
        TR(0, 130, (a[2] == "FLAC" ? "flac" : "aac") + " 48.0kHz · vol 80%", "d") + O(1, 0, 131) + T(2, 1, "LIBRARY", "d");
      [
        ["heart", "Favorites", 4, "h"],
        ["star", "Saved Albums", 5, "c"],
        ["disc", "Artists", 6, "h"],
        ["note", "Local Files", 7, "b"],
        ["again", "Recent", 8, "a"],
        ["up", "Top Played", 9, "c"],
        ["lens", "Search", "/", "a"],
      ].forEach((v, i) => h += I(3 + i, 2, v[0], v[3]) + T(3 + i, 4, v[1]) + TR(3 + i, 24, String(v[2]), "d"));
      h += I(6, 0, "here", "d") + O(10, 0, 24) + T(11, 1, "PLAYLISTS", "d") + TR(11, 24, "2", "d") + T(12, 2, "Late trains") +
        TR(12, 24, "0", "d") + T(13, 2, "Sunday kitchen") + TR(13, 24, "0", "d") + V(26.5, 1.6, 31.6) + V(99.5, 1.6, 31.6) +
        main(28, 70, 2, 22) + O(29, 27, 99);
      h += T(30, 28, "L", "d") + T(31, 28, "R", "d") +
        `<u class="level l1" style="top:30.5lh;left:30ch;width:36ch"><s></s></u><u class="level l2" style="top:31.5lh;left:30ch;width:36ch"><s></s></u>` +
        T(30, 71, "LUFS", "d") +
        `<u class="lufs" style="top:30.1lh;left:76ch;width:16ch;height:.8lh">${"<s></s>".repeat(16)}</u>` + TR(30, 98, "-14.2") +
        TR(31, 98, '<b class="d">PEAK</b> <b class="b peak">-9.2 dB</b>');
      h += T(2, 101, "UP NEXT", "d") + TR(2, 130, "32 · 2:09:16", "d");
      const q = Math.max(0, Math.min(TRACKS.length - 14, st.b - 5));
      for (let i = 0; i < 14; i++) {
        const t = TRACKS[q + i], on = q + i == st.b;
        h += row(3 + i, 104, t, 0, 20, on ? "b" : "", false) + TR(3 + i, 130, t[2], "d");
        if (on) h += I(3 + i, 102, "play", "b") + I(3 + i, 100, "here", "d");
      }
      h += O(17, 100, 131) +
        `<img alt="" src="img/covers/${COVERS[b[0]]}.webp" style="top:18lh;left:101ch;width:28ch;height:12lh">` +
        `<span class="ce f" style="top:30lh;left:100ch;width:30ch">${
          esc(b[1])
        }</span><span class="ce d" style="top:31lh;left:100ch;width:30ch">${esc(cut(a[0] + " · " + a[1], 30))}</span>` +
        T(
          32,
          1,
          '<b class="a">Enter</b> play · <b class="a">a</b> queue · <b class="a">s</b> favorite · <b class="a">m</b> playlist · <b class="a">/</b> search · <b class="a">F1</b> all keys',
          "d",
        );
    }
    el.querySelector(".grid").innerHTML = h;
    tick(0);
  }
  let n = 0;
  const L = [.7, .68];
  function tick(dt) {
    st.t += dt;
    const d = seconds(TRACKS[st.b][2]);
    if (st.t >= d) st.t = 0;
    const q = (s) => el.querySelector(s);
    if (!q(".elapsed")) return;
    q(".elapsed").textContent = clock(st.t);
    q(".bar").style.setProperty("--fill", st.t / d);
    if (st.small) return;
    n++;
    [1, 2].forEach((i) => {
      L[i - 1] +=
        (.52 + .3 * Math.abs(Math.sin(n * .83 + i * .4)) * Math.abs(Math.cos(n * .31)) + .08 * Math.sin(n * 2.1 + i) - L[i - 1]) *
        .6;
      q(".l" + i).style.setProperty("--fill", L[i - 1]);
    });
    q(".peak").textContent = (-13 + 8 * Math.max(...L)).toFixed(1) + " dB";
    el.querySelectorAll(".lufs s").forEach((s, i) =>
      s.style.height = (62 + 30 * Math.sin((n - i) * .7) * Math.sin((n - i) * .23) + 8) + "%"
    );
  }
  el.innerHTML = '<div class="grid"></div>';
  const fit = () => {
    const p = el.dataset.view != "queue" && innerWidth < 760;
    if (p != st.small || !el.querySelector("span")) {
      st.small = p;
      draw();
    }
  };
  fit();
  addEventListener("resize", fit);
  return {
    track(i, t = 7) {
      if (i == st.b) return;
      st.b = i;
      st.t = t;
      draw();
    },
    tick,
  };
}
