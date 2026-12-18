// Builds the site's Lottie icons into src/lottie/*.json.
//
// The animations are written here as code rather than exported from After
// Effects, so they stay on the same 24px grid and 1.8px stroke as
// src/components/Icons.tsx and can be tweaked without a design tool.
// Compositions are 48×48 (the 24px grid doubled), so strokes are 3.6 wide.
// The stroke colour baked in here is ignored: CSS paints every path with
// currentColor (see .lottie-icon in index.css).
//
// Run: node scripts/build-lottie.mjs

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "lottie");
const FPS = 60;
const SIZE = 48;
const STROKE = 3.6;
const CENTER = [SIZE / 2, SIZE / 2];

// ── Easing ──────────────────────────────────────────────────────────────────
const EASE = { o: { x: [0.33], y: [0] }, i: { x: [0.2], y: [1] } }; // ease-out-ish
const LINEAR = { o: { x: [0], y: [0] }, i: { x: [1], y: [1] } };

// ── Property helpers ────────────────────────────────────────────────────────
const fixed = (k) => ({ a: 0, k });
const asArray = (v) => (Array.isArray(v) ? v : [v]);

/** Animated property from [frame, value] pairs. `hold` keyframes jump. */
const anim = (frames, ease = EASE) => ({
  a: 1,
  k: frames.map(([t, v, opts = {}], idx) => {
    const kf = { t, s: asArray(v) };
    if (idx < frames.length - 1) {
      if (opts.hold) kf.h = 1;
      else Object.assign(kf, opts.ease ?? ease);
    }
    return kf;
  }),
});

const transform = ({ p = [0, 0], a = [0, 0], s = [100, 100], r = 0, o = 100 } = {}) => ({
  ty: "tr",
  p: p.a !== undefined ? p : fixed(p),
  a: a.a !== undefined ? a : fixed(a),
  s: s.a !== undefined ? s : fixed(s),
  r: r.a !== undefined ? r : fixed(r),
  o: o.a !== undefined ? o : fixed(o),
  sk: fixed(0),
  sa: fixed(0),
});

const stroke = () => ({
  ty: "st",
  c: fixed([0, 0, 0, 1]),
  o: fixed(100),
  w: fixed(STROKE),
  lc: 2, // round caps
  lj: 2, // round joins
  ml: 4,
});

const trim = (end, start = fixed(0)) => ({ ty: "tm", s: start, e: end, o: fixed(0), m: 1 });

/** Bezier path. Points are [x, y] or [x, y, inTangent, outTangent]. */
const path = (points, closed = false) => ({
  ty: "sh",
  ks: fixed({
    c: closed,
    v: points.map((p) => [p[0], p[1]]),
    i: points.map((p) => p[2] ?? [0, 0]),
    o: points.map((p) => p[3] ?? [0, 0]),
  }),
});

const ellipse = (center, diameter) => ({ ty: "el", p: fixed(center), s: fixed([diameter, diameter]), d: 1 });
const rect = (center, size, radius) => ({ ty: "rc", p: fixed(center), s: fixed(size), r: fixed(radius), d: 1 });

const group = (items, tr = {}) => ({ ty: "gr", it: [...items, transform(tr)] });

/** Scale everything from the 24px icon grid onto the 48px composition. */
const g = (n) => n * 2;
const pt = (x, y) => [g(x), g(y)];

const layer = (ind, name, shapes, op, tr = {}) => ({
  ddd: 0,
  ind,
  ty: 4,
  nm: name,
  sr: 1,
  ks: {
    o: tr.o ?? fixed(100),
    r: tr.r ?? fixed(0),
    p: tr.p ?? fixed([...CENTER, 0]),
    a: fixed([...CENTER, 0]),
    s: tr.s ?? fixed([100, 100, 100]),
  },
  ao: 0,
  shapes,
  ip: 0,
  op,
  st: 0,
  bm: 0,
});

const comp = (name, op, layers) => ({
  v: "5.12.0",
  fr: FPS,
  ip: 0,
  op,
  w: SIZE,
  h: SIZE,
  nm: name,
  ddd: 0,
  assets: [],
  layers,
});

// ── SVG arc → cubic beziers (for the moon) ─────────────────────────────────
/** Endpoint-parameterised SVG arc to bezier segments, as [start, c1, c2, end]. */
function arcToBeziers(x1, y1, r, largeArc, sweep, x2, y2) {
  const dx = (x1 - x2) / 2;
  const dy = (y1 - y2) / 2;
  const d2 = dx * dx + dy * dy;
  const rr = Math.max(r, Math.sqrt(d2));
  const sign = largeArc === sweep ? -1 : 1;
  const co = sign * Math.sqrt(Math.max(0, (rr * rr - d2) / d2));
  const cx = co * dy + (x1 + x2) / 2;
  const cy = -co * dx + (y1 + y2) / 2;
  const a1 = Math.atan2(y1 - cy, x1 - cx);
  let delta = Math.atan2(y2 - cy, x2 - cx) - a1;
  if (sweep && delta < 0) delta += 2 * Math.PI;
  if (!sweep && delta > 0) delta -= 2 * Math.PI;
  const n = Math.ceil(Math.abs(delta) / (Math.PI / 2));
  const step = delta / n;
  const k = (4 / 3) * Math.tan(step / 4);
  const segs = [];
  for (let i = 0; i < n; i++) {
    const t1 = a1 + i * step;
    const t2 = t1 + step;
    const p1 = [cx + rr * Math.cos(t1), cy + rr * Math.sin(t1)];
    const p2 = [cx + rr * Math.cos(t2), cy + rr * Math.sin(t2)];
    const c1 = [p1[0] - k * rr * Math.sin(t1), p1[1] + k * rr * Math.cos(t1)];
    const c2 = [p2[0] + k * rr * Math.sin(t2), p2[1] - k * rr * Math.cos(t2)];
    segs.push([p1, c1, c2, p2]);
  }
  return segs;
}

/** Closed Lottie path from a chain of bezier segments (each ends where the next starts). */
function chainToPath(segs) {
  const v = [];
  const i = [];
  const o = [];
  segs.forEach(([p1, c1, c2, p2], idx) => {
    if (idx === 0) {
      v.push(p1);
      i.push([0, 0]);
      o.push([0, 0]);
    }
    o[o.length - 1] = [c1[0] - p1[0], c1[1] - p1[1]];
    v.push(p2);
    i.push([c2[0] - p2[0], c2[1] - p2[1]]);
    o.push([0, 0]);
  });
  // The last point repeats the first: fold it into the first vertex.
  const last = v.length - 1;
  i[0] = i[last];
  v.pop();
  i.pop();
  o.pop();
  const round = (pts) => pts.map(([x, y]) => [+x.toFixed(3), +y.toFixed(3)]);
  return { ty: "sh", ks: fixed({ c: true, v: round(v), i: round(i), o: round(o) }) };
}

// ── copy-check: the copy glyph shrinks away and a check draws in ───────────
function copyCheck() {
  const OP = 30;
  const k = 2.21; // quarter-circle handle for radius 4 (2 on the 24 grid)
  const copy = layer(
    1,
    "copy",
    [
      group([rect(pt(14.5, 14.5), [g(11), g(11)], g(2.5)), stroke()]),
      group([path([pt(5, 15), [g(5), g(6), [0, 0], [0, -k]], [g(7), g(4), [-k, 0], [0, 0]], pt(16, 4)]), stroke()]),
    ],
    OP,
    {
      s: anim([
        [0, [100, 100, 100]],
        [10, [55, 55, 100]],
      ]),
      o: anim([
        [0, 100],
        [9, 0],
      ]),
    }
  );
  const check = layer(
    2,
    "check",
    [group([path([pt(5, 12.5), pt(9.5, 17), pt(19, 7.5)]), stroke(), trim(anim([[0, 0], [7, 0], [22, 100]]))])],
    OP,
    {
      s: anim([
        [7, [85, 85, 100]],
        [20, [108, 108, 100]],
        [28, [100, 100, 100]],
      ]),
    }
  );
  return comp("copy-check", OP, [check, copy]);
}

// ── theme: frame 0 is the sun (dark theme), the last frame is the moon ─────
function theme() {
  const OP = 36;
  const rays = [
    [pt(12, 2.5), pt(12, 4.5)],
    [pt(12, 19.5), pt(12, 21.5)],
    [pt(4.6, 4.6), pt(6, 6)],
    [pt(18, 18), pt(19.4, 19.4)],
    [pt(2.5, 12), pt(4.5, 12)],
    [pt(19.5, 12), pt(21.5, 12)],
    [pt(4.6, 19.4), pt(6, 18)],
    [pt(18, 6), pt(19.4, 4.6)],
  ];
  const sun = layer(
    1,
    "sun",
    [
      group([...rays.map((r) => path(r)), stroke()], {
        p: CENTER,
        a: CENTER,
        r: anim([
          [0, 0],
          [18, 90],
        ]),
        s: anim([
          [0, [100, 100]],
          [16, [45, 45]],
        ]),
        o: anim([
          [0, 100],
          [12, 0],
        ]),
      }),
      group([ellipse(CENTER, g(8)), stroke()], {
        p: CENTER,
        a: CENTER,
        s: anim([
          [0, [100, 100]],
          [6, [115, 115]],
          [16, [30, 30]],
        ]),
        o: anim([
          [8, 100],
          [16, 0],
        ]),
      }),
    ],
    OP
  );

  // "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" on the 24 grid.
  const segs = [...arcToBeziers(20, 14.5, 8, 0, 1, 9.5, 4), ...arcToBeziers(9.5, 4, 8, 1, 0, 20, 14.5)].map((s) =>
    s.map(([x, y]) => [g(x), g(y)])
  );
  const moon = layer(2, "moon", [group([chainToPath(segs), stroke()])], OP, {
    r: anim([
      [12, -70],
      [36, 0],
    ]),
    s: anim([
      [12, [40, 40, 100]],
      [28, [106, 106, 100]],
      [36, [100, 100, 100]],
    ]),
    o: anim([
      [12, 0],
      [20, 100],
    ]),
  });
  return comp("theme", OP, [moon, sun]);
}

// ── plane: a paper plane that flies off and returns, looped while sending ──
function plane() {
  const OP = 54;
  const shapes = [
    group([
      path([pt(21, 3), pt(14, 21), pt(10, 14), pt(3, 10)], true),
      path([pt(21, 3), pt(10, 14)]),
      stroke(),
    ]),
  ];
  const at = (dx, dy) => [CENTER[0] + g(dx), CENTER[1] + g(dy), 0];
  return comp("plane", OP, [
    layer(1, "plane", shapes, OP, {
      p: anim([
        [0, at(0, 0), { ease: { o: { x: [0.5], y: [0] }, i: { x: [0.9], y: [0.6] } } }],
        [20, at(14, -14), { hold: true }],
        [21, at(-14, 14)],
        [44, at(0, 0)],
        [OP, at(0, 0)],
      ]),
      o: anim(
        [
          [0, 100],
          [12, 100],
          [20, 0, { hold: true }],
          [21, 0],
          [32, 100],
        ],
        LINEAR
      ),
      s: anim([
        [0, [100, 100, 100]],
        [20, [70, 70, 100], { hold: true }],
        [21, [70, 70, 100]],
        [44, [100, 100, 100]],
      ]),
    }),
  ]);
}

// ── sent: a ring draws round, then a check draws inside it ─────────────────
function sent() {
  const OP = 42;
  return comp("sent", OP, [
    layer(
      1,
      "check",
      [group([path([pt(8, 12.3), pt(10.9, 15.2), pt(16.2, 9.4)]), stroke(), trim(anim([[0, 0], [16, 0], [34, 100]]))])],
      OP
    ),
    layer(
      2,
      "ring",
      [
        // Lottie ellipses start at 12 o'clock, so the ring draws from the top.
        group([ellipse(CENTER, g(18)), stroke(), trim(anim([[0, 0], [22, 100]]))]),
      ],
      OP,
      {
        s: anim([
          [20, [100, 100, 100]],
          [30, [108, 108, 100]],
          [40, [100, 100, 100]],
        ]),
      }
    ),
  ]);
}

mkdirSync(OUT, { recursive: true });
for (const [name, data] of Object.entries({ "copy-check": copyCheck(), theme: theme(), plane: plane(), sent: sent() })) {
  writeFileSync(join(OUT, `${name}.json`), JSON.stringify(data) + "\n");
  console.log(`wrote src/lottie/${name}.json`);
}
