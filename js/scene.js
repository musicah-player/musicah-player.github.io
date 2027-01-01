// The background: a photo recoloured by a shader, drifting from one palette to the next.
// `?still=2` stops on a palette (0 to 4), for screenshots.
const CALM = matchMedia("(prefers-reduced-motion:reduce)").matches,
  still = new URLSearchParams(location.search).get("still"),
  STILL = still != null ? +still : CALM ? 0 : null;

// photo, gradient for the photo (null: its own colours), page colours, track
const PALETTES = [
  { f: 0, g: null, c: ["#2a0a05", "#ee9426", "#f2a03a", "#ee6a42"], b: 10 },
  { f: 0, g: ["#141003", "#5a3f0c", "#b8860f", "#eecb5c"], c: ["#1d1604", "#dcb03c", "#e0ba50", "#dd8b45"], b: 5 },
  { f: 1, g: ["#02161c", "#075463", "#2f8f8c", "#9fc9a0"], c: ["#04222a", "#57b3a8", "#74cbbb", "#dcb468"], b: 16 },
  { f: 1, g: ["#040a22", "#17358a", "#4a6fd6", "#a9b4ea"], c: ["#081238", "#86a3f0", "#93aef7", "#e8a981"], b: 28 },
  { f: 0, g: ["#1a0518", "#6b1445", "#d4502f", "#f29a45"], c: ["#280820", "#ec8060", "#f29468", "#e07aa8"], b: 21 },
];
const NAMES = ["--dark", "--bright", "--accent", "--accent-2"],
  hx = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255),
  li = (v) => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4,
  ga = (v) => v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055;
const lab = (s) => {
    const [r, g, b] = hx(s).map(li),
      l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b),
      m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b),
      z = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    return [
      .2104542553 * l + .793617785 * m - .0040720468 * z,
      1.9779984951 * l - 2.428592205 * m + .4505937099 * z,
      .0259040371 * l + .7827717662 * m - .808675766 * z,
    ];
  },
  rgb = ([L, a, b]) => {
    const l = (L + .3963377774 * a + .2158037573 * b) ** 3,
      m = (L - .1055613458 * a - .0638541728 * b) ** 3,
      s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
    return [
      4.0767416621 * l - 3.3077115913 * m + .2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s,
      -.0041960863 * l - .7034186147 * m + 1.7076147010 * s,
    ].map((v) => Math.min(1, Math.max(0, ga(Math.max(0, v)))));
  };
PALETTES.forEach((p) => p.l = p.c.map(lab));
const mix = (a, b, x) => a + (b - a) * x,
  ease = (a, b, x) => {
    x = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };
const SHADER =
  `precision highp float;uniform vec2 R,D0,D1;uniform sampler2D T0,T1;uniform float t,m,iA,iB,V,sf,bu,zo,pi,al,la;uniform vec2 M;uniform vec3 a0,a1,a2,a3,b0,b1,b2,b3,F,cV;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec2 cop(vec2 p,vec2 D,float ang,vec2 c,float z){float s=max(R.x/D.x,R.y/D.y)*z;vec2 q=(p-R*c)/s;float C=cos(ang),S=sin(ang);q=vec2(C*q.x-S*q.y,S*q.x+C*q.y);q=(q+D*c)/D;return 1.-abs(mod(q,2.)-1.);}
vec3 pr(sampler2D T,vec2 u){if(sf<.05)return texture2D(T,u).rgb;vec3 c=vec3(0);float r=pow(2.,sf)*.00048,a=h(gl_FragCoord.xy)*6.28;for(int i=0;i<10;i++){float k=float(i);c+=texture2D(T,u+r*sqrt((k+.5)/10.)*vec2(cos(a+k*2.4),sin(a+k*2.4)*1.5),max(0.,sf-1.2)).rgb;}return c/10.;}
vec3 foto(float i,vec2 p){float w=sin(t*.12)*.075;if(i<.5)return pr(T0,cop(p,D0,w,vec2(.86,1.08),1.12));return pr(T1,cop(p,D1,w*.7,vec2(.3,.6),1.2));}
vec3 tinta(vec3 f,float i,vec3 x0,vec3 x1,vec3 x2,vec3 x3){if(x0.x<0.)return f*vec3(1.12,.86,.62);float l=dot(f,vec3(.42,.46,.12));if(i<.5)l=smoothstep(.04,.86,l);else l=smoothstep(.05,.72,l);return l<.36?mix(x0,x1,l/.36):l<.74?mix(x1,x2,(l-.36)/.38):mix(x2,x3,(l-.74)/.26);}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),u=p/vec2(R.x,V);vec2 z0=vec2(.83,.3)*R;vec2 pz=z0+(p-z0)/zo;
float k=n(u*.9+t*.012)*.5+distance(u,vec2(.92,.2))*.4;float x=smoothstep(m*2.3-1.4,m*2.3,k);
vec3 fA=foto(iA,pz),fB=iA==iB?fA:foto(iB,pz);vec3 A=tinta(fA,iA,a0,a1,a2,a3),B=tinta(fB,iB,b0,b1,b2,b3);vec3 c=pow(mix(pow(max(B,0.),vec3(2.)),pow(max(A,0.),vec3(2.)),x),vec3(.5));
float o=1.-smoothstep(1.,2.2,zo);c*=.9;c*=mix(vec3(1),mix(vec3(.5,.34,.34),vec3(1),smoothstep(.0,.36,u.y)),o);c*=mix(1.,.62,smoothstep(.55,1.,u.y)*smoothstep(.95,.1,u.x)*o);
if(R.y>R.x)c*=mix(1.,.7,smoothstep(.42,.8,u.y));c*=bu;if(la>0.){float d=.5-gl_FragCoord.x/R.x,lu=dot(c,vec3(.3,.59,.11));c*=mix(1.,1./(1.+max(0.,lu-.2)*2.6),la*smoothstep(.22,.42,d));}c=mix(c,F,pi);if(al>0.){vec2 q=(p-M*R)/R.y;c+=mix(cV,vec3(1.,.91,.81),.3)*exp(-dot(q,q)*7.)*al;}c+=(h(p+fract(t))-.5)*mix(.05,.026,pi);gl_FragColor=vec4(c,1);}`;
const halo = { p: [.5, .5], f: 0, alive: false };
async function start(cfg) {
  const cv = document.querySelector("#backdrop"),
    g = cv.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" }),
    rt = document.documentElement,
    h1 = document.querySelector("h1"),
    players = [...document.querySelectorAll(".tui")];
  const PLAYERS = players.map((e) => (SCENES[e.dataset.scene] || Player)(e));
  let d = () => {};
  const loaded = [false, !g];
  if (g) {
    const p = g.createProgram();
    for (
      const [ty, s] of [[g.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}"], [g.FRAGMENT_SHADER, SHADER]]
    ) {
      const s1 = g.createShader(ty);
      g.shaderSource(s1, s);
      g.compileShader(s1);
      if (!g.getShaderParameter(s1, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(s1));
      g.attachShader(p, s1);
    }
    g.linkProgram(p);
    g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const l = g.getAttribLocation(p, "a");
    g.enableVertexAttribArray(l);
    g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
    const Uc = {}, U = (n) => Uc[n] ??= g.getUniformLocation(p, n);
    const load = async (i) => {
      const m = new Image();
      m.src = `img/${["red", "grooves"][i]}.webp`;
      await m.decode();
      g.activeTexture(g.TEXTURE0 + i);
      g.bindTexture(g.TEXTURE_2D, g.createTexture());
      g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, m);
      g.generateMipmap(g.TEXTURE_2D);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
      for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE);
      g.uniform1i(U("T" + i), i);
      g.uniform2f(U("D" + i), m.width, m.height);
      loaded[i] = true;
    };
    // the second photo is only needed after a minute: the page does not wait for it
    // without the photo the page keeps its plain colour
    const drawn = await load(0).then(() => true, () => false);
    if (!drawn) loaded[1] = true;
    else if (STILL == null) setTimeout(() => load(1).catch(() => {}), 2500);
    else if (PALETTES[Math.floor(STILL) % 5].f) await load(1);
    if (drawn) cv.classList.add("shown");
    if (drawn) {
      d = (u) => {
        const e = Math.min(devicePixelRatio || 1, 1.5) * (u.pi > .97 ? .25 : 1),
          w = Math.round(cv.clientWidth * e),
          h = Math.round(cv.clientHeight * e);
        if (cv.width != w || cv.height != h) {
          cv.width = w;
          cv.height = h;
        }
        g.viewport(0, 0, w, h);
        g.uniform2f(U("R"), w, h);
        u.V = innerHeight * e;
        for (const k in u) {
          const v = u[k];
          v.length ? g["uniform" + v.length + "f"](U(k), ...v) : g.uniform1f(U(k), v);
        }
        g.drawArrays(g.TRIANGLES, 0, 3);
      };
    }
  }
  const HOLD = 15, CHANGE = 25, NO = [-1, -1, -1], col = {};
  let late = 0, S = scrollY / innerHeight, ultC = "", ultT = 0, ult = 0;
  const f = (T) => {
    const t = STILL != null ? 4 : T / 1e3;
    let q = STILL != null ? STILL : t / (HOLD + CHANGE) - late;
    const edge = 1 + HOLD / (HOLD + CHANGE);
    if (!loaded[1] && STILL == null && q > edge) {
      late += q - edge;
      q = edge;
    }
    const i = Math.floor(q) % 5, j = (i + 1) % 5;
    let m = STILL != null ? q % 1 : Math.max(0, ((q % 1) * (HOLD + CHANGE) - HOLD) / CHANGE);
    m = m * m * m * (m * (m * 6 - 15) + 10);
    const A = PALETTES[i], B = PALETTES[j];
    const kk = i + "/" + Math.round(m * 250);
    if (kk != ultC) {
      ultC = kk;
      NAMES.forEach((n, k) => {
        const c = rgb(A.l[k].map((v, z) => mix(v, B.l[k][z], m)));
        col[n] = c;
        rt.style.setProperty(n, `rgb(${c.map((v) => Math.round(v * 255)).join(" ")})`);
      });
      PLAYERS.forEach((x) => x.track(m > .5 ? B.b : A.b));
    }
    const Y = scrollY / innerHeight;
    S = CALM || STILL != null ? Y : Math.abs(Y - S) < .0004 ? Y : mix(S, Y, .16);
    const e = cfg(S, { rt, h1, players, col });
    const pa = A.g ? A.g.map(hx) : [NO, NO, NO, NO], pb = B.g ? B.g.map(hx) : [NO, NO, NO, NO];
    d({
      t,
      m,
      iA: A.f,
      iB: B.f,
      a0: pa[0],
      a1: pa[1],
      a2: pa[2],
      a3: pa[3],
      b0: pb[0],
      b1: pb[1],
      b2: pb[2],
      b3: pb[3],
      F: col["--dark"],
      sf: e.sf || 0,
      bu: e.bu ?? 1,
      zo: e.zo || 1,
      pi: e.pi || 0,
      la: e.la || 0,
      cV: col["--bright"],
      M: halo.p,
      al: halo.f * (e.pi || 0) / .55,
    });
  };
  f(0);
  if (CALM) {
    const r = () => f(0);
    addEventListener("scroll", r);
    addEventListener("resize", r);
  } else {(function z(T) {
      if (!document.hidden) {
        const moving = halo.alive || Math.abs(scrollY / innerHeight - S) > .0004;
        if (T - ult > (moving ? 12 : 32)) {
          ult = T;
          f(T);
        }
        if (T - ultT > 240) {
          PLAYERS.forEach((x) => x.tick(Math.min(1, (T - ultT) / 1e3)));
          ultT = T;
        }
      }
      requestAnimationFrame(z);
    })(0);}
}
// size and place of the big title
function placeTitle(h1) {
  const w = innerWidth, size = parseFloat(getComputedStyle(h1).fontSize);
  h1.style.transform = `translate(${-.045 * size}px,${w < 760 ? 84 : .07 * innerHeight}px)`;
}
