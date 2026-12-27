/* Painted Frontier unisex rings PF-RG-01..27 (17 retired). A ring is built in its own frame on the left ring finger:
   th = angle round the finger (0 = top of the hand), r = radius, h = along the finger. Sizes are in millimetres. */
window.printsReady = Promise.all([window.printsReady, ...'composite_brass composite_charcoal composite_silver resin_rose steel_brass steel_charcoal steel_copper steel_rose steel_silver steel_slate stone_charcoal stone_iceblue stone_lilac'.split(' ').map(n => new Promise((ok, no) => {
  const im = new Image(); im.onload = () => { HW_ART['rg_' + n] = im; ok(); }; im.onerror = () => no(new Error('missing tile ' + n)); im.src = 'assets/prints/rgt_' + n + '.png'; }))]).then(() => true);

function buildRing(k) {
  const { S, unit, at, axis, bone, parts, rigid } = k, id = S.rg, m = unit * .001, PI = Math.PI, TAU = 2 * PI;
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const U = axis.clone().normalize(), N = V3(0, 1, 0).sub(U.clone().multiplyScalar(U.y)).normalize(), T = U.clone().cross(N).normalize();
  const RI = 8.8;
  const W = (th, r, h) => at.clone().addScaledVector(U, h * m).addScaledVector(N, Math.cos(th) * r * m).addScaledVector(T, Math.sin(th) * r * m);
  /* head frame: x across the finger, y away from it (height above the finger centre), z along it */
  const F = (x, y, z) => at.clone().addScaledVector(T, x * m).addScaledVector(N, y * m).addScaledVector(U, z * m);
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), bump = (th, half) => sm(1 - Math.abs(wrap(th)) / half);
  let np = 0;
  const put = (g, spec) => rigid(g, 'Ring' + (np++), Object.assign({ ck: null, double: true, tex: false }, spec), bone);
  const FINISH = { steel: [.36, .55], resin: [.14, 0], composite: [.55, .2], stone: [.1, .1] };
  const paint = (tag, tile, hex, draw, w = 1024, hh = 192) => { const key = ['rg', id, tag].join(':'); if (!printMat(key)) { const P = hwPaint(w, hh, 'rg_' + tile, hex); if (draw) draw(P); printMaterial(key, P.c, false); const f = FINISH[tile.split('_')[0]], mt = PRINT_MATS.get(key); mt.roughness = f[0]; mt.metalness = f[1]; } return { paint: 'print:' + key, kind: 'cloth' }; };
  const metal = c => ({ c, kind: 'metal' }), matte = c => ({ c, kind: 'hard' });
  const solidGeo = (pos, uv, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (uv) { g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(pos.length).fill(1), 3)); } if (idx) g.setIndex(idx); return g; };
  const sheet = (nu, nv, fn, spec, uvf) => { const pos = [], uv = [], idx = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv; pos.push(...fn(u, v).toArray()); uv.push(...(uvf ? uvf(u, v) : [u, v])); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i; idx.push(q, q + 1, q + nu + 1, q + 1, q + nu + 2, q + nu + 1); }
    put(solidGeo(pos, spec.paint ? uv : null, idx), spec); };
  /* a band: width w(th), thickness t(th, h) */
  const band = o => { const w = typeof o.w === 'function' ? o.w : () => o.w, tk = typeof o.t === 'function' ? o.t : () => o.t, ri = o.ri || RI, off = o.h || (() => 0), c = o.bevel === undefined ? .45 : o.bevel, nth = o.n || 192, seg = o.facets;
    const rad = (th, r) => { if (!seg) return r; const a = ((th % (TAU / seg)) + TAU / seg) % (TAU / seg) - PI / seg; return r * Math.cos(PI / seg) / Math.cos(a); };
    const P = (th, r, h) => W(th, r, h + off(th));
    const outer = (u, v) => { const th = (u - .5) * TAU, h = (v - .5) * (w(th) - 2 * c); return P(th, rad(th, ri + tk(th, h / w(th))), h); };
    const inner = (u, v) => { const th = (u - .5) * TAU, h = (v - .5) * (w(th) - 2 * c); return P(th, ri, h); };
    sheet(nth, o.nh || 24, outer, o.spec);
    sheet(nth, 2, inner, o.inner || o.side || o.spec);
    for (const s of [-1, 1]) { const rim = (th, r, ex) => P(th, r, s * (w(th) / 2 - c + ex)), vv = s > 0 ? 1 : 0;
      const out = th => rad(th, ri + tk(th, s * .5 * (w(th) - 2 * c) / w(th)));
      sheet(nth, 1, (u, v) => { const th = (u - .5) * TAU; return rim(th, lerp(out(th), out(th) - c, v), v * c); }, o.side || o.spec, u => [u, vv]);
      sheet(nth, 1, (u, v) => { const th = (u - .5) * TAU; return rim(th, lerp(out(th) - c, ri + c, v), c); }, o.side || o.spec, u => [u, vv]);
      sheet(nth, 1, (u, v) => { const th = (u - .5) * TAU; return rim(th, lerp(ri + c, ri, v), (1 - v) * c); }, o.side || o.spec, u => [u, vv]); } };
  const geo = (g, spec) => { for (const a of Object.keys(g.attributes)) if (a !== 'position' && !(a === 'uv' && spec.paint)) g.deleteAttribute(a); if (spec.paint) g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(g.attributes.position.count * 3).fill(1), 3)); if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); put(g, spec); };
  const tube = (pts, r, spec, closed = false, seg) => geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), seg || Math.max(32, pts.length * 3), r * m, 10, closed), spec);
  const ball = (p, r, spec, sc = [1, 1, 1]) => { const g = new THREE.SphereGeometry(r * m, 20, 14); g.scale(...sc); g.applyMatrix4(new THREE.Matrix4().makeBasis(T, N, U)); g.translate(p.x, p.y, p.z); geo(g, spec); };
  const cyl = (a, b, r0, r1, spec, n = 24) => { const d = b.clone().sub(a), len = d.length(), g = new THREE.CylinderGeometry(r1 * m, r0 * m, len, n); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()))); const c = a.clone().add(b).multiplyScalar(.5); g.translate(c.x, c.y, c.z); geo(g, spec); };
  /* a raised block on top: outline of [x, z] points, from height y0 to y1 with a chamfer */
  const plate = (pl, y0, y1, ch, side, top, topUv) => { const n = pl.length, cx = pl.reduce((s, p) => s + p[0], 0) / n, cz = pl.reduce((s, p) => s + p[1], 0) / n;
    const shrink = (p, d) => { const dx = p[0] - cx, dz = p[1] - cz, l = Math.hypot(dx, dz) || 1; return [p[0] - dx / l * d, p[1] - dz / l * d]; };
    const xs = pl.map(p => p[0]), zs = pl.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), uv = p => [(p[0] - x0) / (x1 - x0), (p[1] - z0) / (z1 - z0)];
    const quad = (a, b, c, d, spec) => put(solidGeo([a, b, c, d].flatMap(p => p.toArray()), spec.paint ? [0, 0, 1, 0, 1, 1, 0, 1] : null, [0, 1, 2, 0, 2, 3]), spec);
    for (let i = 0; i < n; i++) { const a = pl[i], b = pl[(i + 1) % n], a2 = shrink(a, ch), b2 = shrink(b, ch);
      quad(F(a[0], y0, a[1]), F(b[0], y0, b[1]), F(b[0], y1 - ch, b[1]), F(a[0], y1 - ch, a[1]), side);
      quad(F(a[0], y1 - ch, a[1]), F(b[0], y1 - ch, b[1]), F(b2[0], y1, b2[1]), F(a2[0], y1, a2[1]), side); }
    const tp = pl.map(p => shrink(p, ch)), pos = [], uvs = [], idx = [];
    [[cx, cz], ...tp].forEach(p => { pos.push(...F(p[0], y1, p[1]).toArray()); uvs.push(...(topUv || uv)(p)); });
    for (let i = 0; i < n; i++) idx.push(0, 1 + i, 1 + (i + 1) % n);
    put(solidGeo(pos, (top || side).paint ? uvs : null, idx), top || side); };
  const ngon = (n, rx, rz, a0 = 0, x = 0, z = 0) => Array.from({ length: n }, (_, i) => [x + Math.cos(a0 + i / n * TAU) * rx, z + Math.sin(a0 + i / n * TAU) * rz]);
  /* a cut stone: flat facets between a girdle, a table above and a point below */
  const gem = (pl, y, hUp, hDown, table, spec) => { const n = pl.length, cx = pl.reduce((s, p) => s + p[0], 0) / n, cz = pl.reduce((s, p) => s + p[1], 0) / n, sc = (p, f) => [cx + (p[0] - cx) * f, cz + (p[1] - cz) * f];
    const pos = [], uv = [], tri = (a, b, c, u = .5) => { pos.push(...a.toArray(), ...b.toArray(), ...c.toArray()); uv.push(u, .3, u + .12, .3, u + .06, .8); };
    for (let i = 0; i < n; i++) { const a = pl[i], b = pl[(i + 1) % n], a1 = sc(a, lerp(1, table, .5)), b1 = sc(b, lerp(1, table, .5)), a2 = sc(a, table), b2 = sc(b, table), u = (i % n) / n;
      const G = p => F(p[0], y, p[1]), M = p => F(p[0], y + hUp * .65, p[1]), Tp = p => F(p[0], y + hUp, p[1]);
      tri(G(a), G(b), M(b1), u); tri(G(a), M(b1), M(a1), (u + .31) % .85); tri(M(a1), M(b1), Tp(b2), (u + .57) % .85); tri(M(a1), Tp(b2), Tp(a2), (u + .13) % .85);
      tri(Tp(a2), Tp(b2), F(cx, y + hUp, cz), (u + .71) % .85); tri(G(b), G(a), F(cx, y - hDown, cz), (u + .43) % .85); }
    put(solidGeo(pos, spec.paint ? uv : null, Array.from({ length: pos.length / 3 }, (_, i) => i)), spec); };
  const facetPaint = (tag, tile, hex) => paint(tag, tile, hex, P => { let s = 3; const r = () => ((s = s * 1664525 + 1013904223 | 0) >>> 0) / 4294967296; for (let i = 0; i < 70; i++) { const u = r(), v = r(); P.poly([[u, v], [u + .12 * r(), v + .4 * (r() - .5)], [u - .08 * r(), v + .35 * r()]], null, i % 3 ? 'rgba(255,255,255,.28)' : 'rgba(20,10,60,.25)'); } }, 512, 256);
  /* the usual painted band: worn bright edges and darker middle */
  const worn = P => { P.row(.06, 'rgba(255,255,255,.55)'); P.row(.94, 'rgba(255,255,255,.4)'); P.shade(0, .45, 'rgba(10,8,20,.28)', 'rgba(10,8,20,0)'); P.dots(260, 0, 1, ['#fff4e0', '#241a20'], 1, 4, 11, .28); };
  const U2 = th => .5 + th / TAU;          /* texture u for an angle */
  const prongs = (list, y0, y1, tipY, spec, r = .65) => { for (const [x, z] of list) { tube([F(x * .75, y0, z * .75), F(x * 1.12, lerp(y0, y1, .6), z * 1.12), F(x, y1, z), F(x * .82, tipY, z * .82)], r, spec); ball(F(x * .82, tipY, z * .82), r * 1.15, spec); } };
  const signet = o => { band({ w: th => o.w0 + (o.w1 - o.w0) * bump(th, o.half || 1.7), t: th => o.t0 + (o.t1 - o.t0) * bump(th, o.half || 1.5), spec: o.spec, inner: o.inner }); return RI + o.t1; };

  const G = {
    rg01() { const cu = paint('b', 'steel_copper', '#b97552', P => { P.dots(200, 0, 1, ['#f0b08a', '#7a3f28'], 3, 11, 5, .55); for (const v of [.22, .78]) { P.line([[0, v], [1, v]], 'rgba(60,24,10,.75)', 7); P.line([[0, v + .05], [1, v + .05]], 'rgba(255,205,170,.5)', 3); } worn(P); });
      band({ w: 7, t: 2.9, facets: 6, bevel: .9, spec: cu, inner: metal('#a8654a') }); },
    rg02() { const ag = paint('b', 'steel_silver', '#b8bcca', worn);
      for (const h of [-3.1, 0, 3.1]) tube(Array.from({ length: 96 }, (_, i) => W(i / 96 * TAU, RI + .75, h + (h ? Math.sin(i / 96 * TAU * 2) * .25 * Math.sign(h) : 0))), .75, metal('#c2c6d2'), true, 192);
      const moon = paint('moon', 'stone_iceblue', '#8cb8ef', P => P.dots(40, 0, 1, ['#f4ead8', '#4a6a9a'], 6, 26, 3, .55), 256, 256);
      for (const [x, z, a, b] of [[-1.3, .6, 2.6, 3.1], [2.5, -1.7, 1.8, 2.1]]) { plate(ngon(24, a + .55, b + .55, 0, x, z), RI + .9, RI + 2.1, .3, metal('#b8bcca')); plate(ngon(24, a, b, 0, x, z), RI + 1.9, RI + 2.55, .35, moon); }
      const gold = metal('#e2d2ba'), c = [5.2, 2.6]; tube([F(3.4, RI + 1.2, 0), F(4.6, RI + 1.5, 1.2), F(c[0], RI + 1.5, c[1])], .3, gold);
      plate(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU, r = i % 2 ? .75 : 2.5; return [c[0] + Math.sin(a) * r, c[1] + Math.cos(a) * r]; }), RI + .9, RI + 1.7, .15, gold); },
    rg03() { const rub = paint('b', 'composite_charcoal', '#353740', P => { P.row(.1, 'rgba(150,160,190,.28)'); P.row(.9, 'rgba(150,160,190,.28)'); });
      signet({ w0: 5.2, w1: 6.8, t0: 1.6, t1: 2.2, spec: rub });
      const y = RI + 2.35, key = metal('#b8bcca'); plate(ngon(24, 3.9, 2.5), RI + 1.5, y, .2, matte('#2a2c34'), matte('#22242a'));
      tube(Array.from({ length: 24 }, (_, i) => F(-1.9 + Math.cos(i / 24 * TAU) * .9, y + .25, Math.sin(i / 24 * TAU) * .9)), .32, key, true);
      tube([F(-1, y + .25, 0), F(2.7, y + .25, 0)], .34, key); for (const x of [1.7, 2.5]) tube([F(x, y + .25, 0), F(x, y + .25, -1)], .3, key); },
    rg04() { const br = paint('b', 'steel_brass', '#b28a54', P => { for (const s of [-1, 1]) { const u = .5 + s * .17; P.poly([[u - .06, .2], [u + .06, .3], [u + .06, .7], [u - .06, .8]], null, 'rgba(50,30,8,.5)'); P.line([[u - .06, .2], [u + .06, .3], [u + .06, .7], [u - .06, .8], [u - .06, .2]], 'rgba(255,225,170,.6)', 3); } worn(P); });
      const top = signet({ w0: 4.6, w1: 10.5, t0: 1.6, t1: 2.8, spec: br }), y = top + .9;
      const face = paint('face', 'steel_brass', '#9c7846', P => P.dots(240, 0, 1, ['#e8c890', '#4a3415'], 2, 9, 9, .5), 256, 256);
      plate(ngon(8, 6.4, 5.8, PI / 8), top - 1.2, y, .7, br, face); const lit = metal('#e2d2ba'), dk = matte('#353740');
      plate([[-1, 3.4], [1, 3.4], [2.3, -1], [1.9, -2], [-1.9, -2], [-2.3, -1]], y - .2, y + .65, .3, lit);
      plate(ngon(12, .75, .75, 0, 0, .9), y + .5, y + .85, .1, dk); for (const x of [-1.7, 1.7]) tube([F(x, y + .2, -1.8), F(x * 1.5, y + .2, -3.9)], .28, lit);
      for (const z of [-.5, -1.3]) tube([F(-1.3, y + .75, z), F(1.3, y + .75, z)], .14, dk); },
    rg05() { const res = paint('b', 'resin_rose', '#c23f7c', P => { P.shade(.55, 1, 'rgba(226,210,186,0)', 'rgba(255,230,240,.55)'); let s = 9; const r = () => ((s = s * 1664525 + 1013904223 | 0) >>> 0) / 4294967296; for (let i = 0; i < 90; i++) { const u = r(), v = .1 + r() * .8; P.poly([[u, v], [u + .06 * r(), v + .35 * (r() - .5)], [u - .04 * r(), v + .25 * r()]], null, i % 2 ? 'rgba(170,160,199,.45)' : 'rgba(255,190,220,.35)'); } P.row(.9, 'rgba(226,210,186,.8)'); P.row(.1, 'rgba(226,210,186,.45)'); });
      band({ w: th => 7.5 + 3.5 * bump(th, 2.4), t: (th, h) => (2.1 + 2.6 * bump(th, 2.6)) * (1 - 1.1 * h * h), bevel: .8, spec: res, inner: paint('in', 'resin_rose', '#aaa0c7') }); },
    rg06() { const cu = metal('#c07a54'), tip = metal('#e0a57c');
      for (const s of [-1, 1]) tube(Array.from({ length: 120 }, (_, i) => { const th = i / 120 * TAU; return W(th, RI + .85 + .3 * Math.sin(th * 14 + s * 1.5), s * 1.25 + .7 * Math.sin(th * 7) * s); }), .75, cu, true, 240);
      const stone = paint('s', 'stone_iceblue', '#2f466e', P => P.dots(60, 0, 1, ['#8cb8ef', '#141e36'], 8, 30, 21, .65), 512, 256);
      const cy = RI + 4.2; ball(F(0, cy, 0), 4, stone, [1, .85, 1]);
      for (let j = 0; j < 4; j++) tube(Array.from({ length: 30 }, (_, i) => { const t = i / 29 * PI - PI / 2, a = j * PI / 4 + .5 * Math.sin(t * 2 + j); return F(Math.cos(a) * 4.25 * Math.sin(t), cy - .4 + 3.6 * Math.cos(t) * (j % 2 ? .93 : 1.02) - 1.2 * Math.abs(Math.sin(t)), Math.sin(a) * 4.25 * Math.sin(t)); }), .55, j % 2 ? tip : cu);
      tube(Array.from({ length: 48 }, (_, i) => { const a = i / 48 * TAU; return F(Math.cos(a) * 3.9, cy - 1.8 + .35 * Math.sin(a * 8), Math.sin(a) * 3.9); }), .6, cu, true);
      for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { const th = s * (.5 + j * .1); tube(Array.from({ length: 20 }, (_, i) => { const a = i / 20 * TAU; return W(th + Math.sin(a) * .07, RI + 1 + Math.cos(a) * 1.25, Math.cos(a) * 2.2 * 0 + Math.sin(a) * 2.3); }), .42, j % 2 ? tip : cu, true); } },
    rg07() { const st = paint('b', 'steel_silver', '#9da2b2', P => { worn(P); for (let i = 0; i < 28; i++) { const u = i / 28; for (const [a, b] of [[.14, .47], [.86, .53]]) { P.line([[u, a], [u + .022, b]], '#1e2028', 15); P.line([[u + .007, a], [u + .029, b]], 'rgba(255,255,255,.4)', 3); } } P.line([[0, .5], [1, .5]], '#22242c', 9); for (const v of [.08, .92]) P.line([[0, v], [1, v]], 'rgba(30,34,48,.7)', 6); }, 2048, 256);
      const tread = (th, h) => { const q = ((th / TAU * 28 - Math.abs(h) * 1.7) % 1 + 1) % 1; return 2 - (Math.abs(h) < .4 && Math.abs(h) > .04 && q < .28 ? .55 : 0); };
      band({ w: 7.6, t: tread, bevel: .8, n: 448, spec: st, side: metal('#a9aebd'), inner: metal('#8c92a2') }); },
    rg08() { const rg = metal('#d09a86'), leaf = metal('#c8917a');
      for (const s of [0, 1]) tube(Array.from({ length: 120 }, (_, i) => { const th = i / 120 * TAU; return W(th, RI + .7 + .28 * Math.sin(th * 9 + s * PI), 1.15 * Math.sin(th * 4.5 * 2 + s * PI) * .9); }), .55, rg, true, 260);
      for (const [th, h, dir] of [[-.62, 1.2, -1], [-.34, -1.3, 1], [.36, 1.4, -1], [.66, -1, 1], [-.9, -1, -1]]) { const base = W(th, RI + 1.2, h * .4), tipP = W(th + dir * .2, RI + 2.3, h * 2.2), mid = base.clone().add(tipP).multiplyScalar(.5), d = tipP.clone().sub(base).normalize(), side = d.clone().cross(W(th, 1, 0).sub(at)).normalize(), up = side.clone().cross(d).normalize();
        const len = base.distanceTo(tipP) / m; sheet(10, 6, (u, v) => base.clone().addScaledVector(d, u * len * m * 1.15).addScaledVector(side, (v - .5) * 2.4 * m * Math.sin(PI * Math.min(1, u * .96 + .02))).addScaledVector(up, (.5 * Math.sin(PI * u) - Math.abs(v - .5) * .5) * m), leaf); tube([base, mid.addScaledVector(up, .6 * m), tipP], .14, rg); }
      plate(ngon(16, 2, 2), RI + .8, RI + 1.7, .2, rg); gem(ngon(10, 1.9, 1.9), RI + 2.5, 1.5, 1, .55, facetPaint('g', 'stone_lilac', '#9a7fd0')); prongs(ngon(4, 1.9, 1.9, PI / 4), RI + 1.2, RI + 3, RI + 3.5, rg, .35); },
    rg09() { const al = paint('b', 'steel_silver', '#c4c8d4', P => { worn(P); P.dots(500, .05, .95, ['#ffffff', '#6a7080'], 1, 2, 31, .5); for (let i = 0; i < 90; i++) P.line([[(i * .137) % 1, .1 + (i * .071) % .8], [((i * .137) % 1) + .02, .1 + (i * .071) % .8]], 'rgba(255,255,255,.3)', 1.5);
        const clip = [[.565, .34], [.455, .34], [.44, .5], [.455, .66], [.545, .66], [.556, .5], [.545, .44], [.47, .44], [.463, .5], [.47, .56], [.535, .56]]; P.line(clip, '#353740', 8); for (let i = 0; i < 4; i++) P.line([[.66 + i * .016, .34], [.664 + i * .016, .66]], '#353740', 5); P.line([[.652, .4], [.72, .62]], '#a45a41', 5); });
      band({ w: 7, t: 1.7, spec: al }); },
    rg10() { const w = paint('b', 'steel_charcoal', '#3a3c46', P => { let s = 4; const r = () => ((s = s * 1664525 + 1013904223 | 0) >>> 0) / 4294967296; for (let i = 0; i < 90; i++) { const u = r(), v = r(); P.poly([[u, v], [u + .05, v + .3 * (r() - .5)], [u + .01, v + .25]], null, i % 2 ? 'rgba(150,158,180,.22)' : 'rgba(0,0,0,.28)'); }
        const line = Array.from({ length: 41 }, (_, i) => [i / 40, .5 + (i % 2 ? .1 : -.08) * (.6 + r())]); for (const [from, to] of [[0, 9], [10, 27], [29, 41]]) { const seg = line.slice(from, to); P.line(seg, '#1a1210', 40); P.line(seg, '#d79c55', 24); P.line(seg, '#ffcf8a', 7); } P.row(.06, 'rgba(184,188,202,.7)'); P.row(.94, 'rgba(184,188,202,.5)'); }, 2048, 256);
      band({ w: 8.2, t: (th, h) => 2 - (Math.abs(h) < .13 ? .35 : 0), bevel: .9, spec: w, side: metal('#4a4d58') }); },
    rg11() { const ag = metal('#b8bcca'), dk = matte('#353740'), pl = paint('b', 'steel_silver', '#b8bcca', P => { worn(P); for (const u of [.36, .5, .64]) P.poly([[u - .04, .5], [u, .8], [u + .04, .5], [u, .2]], null, '#514056'); }, 1024, 256);
      band({ w: 5.5, t: 1.6, spec: pl, h: () => -5.5 });
      /* three overlapping plates run down the top of the finger, each on its own half band */
      [[-2.6, 0], [2.4, 1], [7.4, 2]].forEach(([h0, n]) => { const half = 2.2 - n * .2, rad = RI + 1.5 - n * .22;
        sheet(40, 10, (u, v) => { const th = lerp(-half, half, u), h = h0 - 3.4 + v * 6.4 + 1.6 * (1 - Math.abs(th) / half) * v; return W(th, rad + 1.15 - v * .5 + .7 * Math.max(0, 1 - Math.abs(th) / .5), h); }, pl);
        for (const v of [0, 1]) tube(Array.from({ length: 33 }, (_, i) => { const th = lerp(-half, half, i / 32), h = h0 - 3.4 + v * 6.4 + 1.6 * (1 - Math.abs(th) / half) * v; return W(th, rad + 1.15 - v * .5 + .7 * Math.max(0, 1 - Math.abs(th) / .5), h); }), .4, v ? ag : dk);
        for (const s of [-1, 1]) ball(W(s * (half - .12), rad + 1.5, h0 - 1), .75, ag);
        tube(Array.from({ length: 64 }, (_, i) => W(i / 64 * TAU, rad - .2, h0 - 1.6)), .5, dk, true); });
      for (let i = 0; i < 6; i++) { const t = i / 5; ball(F(0, RI + 1.6 - 1.5 * t * t, 10.5 + i * 1.5), 2.9 - 1.9 * t, ag, [1, .85, 1.15]); } },
    rg12() { const br = paint('b', 'steel_brass', '#a98a62', P => { for (const s of [-1, 1]) { const u = .5 + s * .19; P.poly([[u - .09 * s, .5], [u, .8], [u + .08 * s, .5], [u, .2]], null, '#a45a41'); P.line([[u - .09 * s, .5], [u, .8], [u + .08 * s, .5], [u, .2], [u - .09 * s, .5]], 'rgba(255,235,200,.7)', 4); } worn(P); });
      const top = signet({ w0: 4.4, w1: 10, t0: 1.6, t1: 2.6, spec: br }), y = top + 1.6;
      plate([[-5.6, -3.4], [-3.4, -5.4], [3.4, -5.4], [5.6, -3.4], [5.6, 3.4], [3.4, 5.4], [-3.4, 5.4], [-5.6, 3.4]], top - 1, y - .9, .25, br);
      const lid = paint('lid', 'steel_brass', '#b89a70', P => { for (let i = -3; i <= 3; i++) { P.line([[.5, .06], [.5 + i * .14, .94]], 'rgba(60,38,10,.6)', 6); P.line([[.515, .06], [.515 + i * .14, .94]], 'rgba(255,235,195,.55)', 3); } }, 256, 256);
      plate([[-5.1, -3.1], [-3.1, -4.9], [3.1, -4.9], [5.1, -3.1], [5.1, 3.1], [3.1, 4.9], [-3.1, 4.9], [-5.1, 3.1]], y - .75, y, .45, br, lid);
      for (const [a, b] of [[-3, -1.1], [-.9, .9], [1.1, 3]]) cyl(F(a, y - .5, 5.4), F(b, y - .5, 5.4), .85, .85, metal('#c09a5c'));
      plate(ngon(4, 1.3, 1.1, PI / 4, 0, -5.2), y - 1.7, y + .3, .25, metal('#c09a5c')); ball(F(0, y + .4, -5.2), .6, metal('#e2c890')); },
    rg13() { const kn = paint('b', 'steel_silver', '#8f94a4', P => { for (let i = -10; i < 90; i++) { P.line([[i / 80, .1], [i / 80 + .05, .9]], 'rgba(20,22,30,.7)', 6); P.line([[i / 80 + .05, .1], [i / 80, .9]], 'rgba(20,22,30,.7)', 6); }
        for (let i = 0; i < 80; i++) for (let v = .2; v < .85; v += .14) P.poly([[i / 80 + .019, v], [i / 80 + .025, v + .03], [i / 80 + .031, v]], null, 'rgba(255,255,255,.55)'); P.fill(.42, .58, 0, 1, 'rg_steel_silver', '#b8bcca'); for (const v of [.1, .9]) P.line([[0, v], [1, v]], '#353740', 8); P.line([[.42, .1], [.42, .9]], '#d79c55', 5); P.line([[.58, .1], [.58, .9]], '#d79c55', 5); }, 2048, 256);
      band({ w: 8, t: 2.1, bevel: .8, spec: kn, side: metal('#8a8f9e') });
      const y = RI + 2.1, st = metal('#9da2b2'); for (const x of [-3.4, 3.4]) plate([[x - 1.1, -4.6], [x + 1.1, -4.6], [x + 1.1, 4.6], [x - 1.1, 4.6]], y - 1, y + 1.1, .45, st);
      plate([[-2.4, -3.4], [2.4, -3.4], [2.4, 3.4], [-2.4, 3.4]], y - .6, y + .35, .2, matte('#353740'));
      cyl(F(0, y + 1.1, -2), F(0, y + 1.1, 2), 1.7, 1.7, st, 28); for (const z of [-2, 2]) ball(F(0, y + 1.1, z), 1.7, st, [1, 1, .7]); },
    rg14() { const ag = metal('#c2c6d4'); band({ w: th => 2.8 + 1.4 * bump(th, 1.2), t: 1.5, spec: paint('b', 'steel_silver', '#b8bcca', worn) });
      for (const s of [-1, 1]) for (const z of [-1, 1]) { tube([W(s * .95, RI + 1.2, z * 1), W(s * .55, RI + 2.6, z * 2.6), F(s * 3.3, RI + 4.3, z * 4.2)], .6, ag); tube([W(s * .7, RI + 1, z * .4), F(s * 1.5, RI + 3.6, z * 4.4)], .38, ag); }
      const oct = f => [[-3.7, -4.3], [-2.4, -5.4], [2.4, -5.4], [3.7, -4.3], [3.7, 4.3], [2.4, 5.4], [-2.4, 5.4], [-3.7, 4.3]].map(([x, z]) => [x * f, z * f]);
      plate(oct(.92), RI + 2.7, RI + 3.8, .3, ag); gem(oct(1), RI + 4.6, 2.6, 1.4, .52, facetPaint('g', 'stone_iceblue', '#8cb8ef'));
      prongs([[-3.5, -4.9], [3.5, -4.9], [3.5, 4.9], [-3.5, 4.9]], RI + 3, RI + 5.2, RI + 6, ag, .6); },
    rg15() { const base = paint('b', 'steel_slate', '#586c90', P => { worn(P); for (let i = 0; i < 40; i++) { const u = i / 40; if (i % 3) P.line([[u, .5], [u + .006, .5]], '#e2d8ee', 14); else P.line([[u - .004, .5], [u + .016, .5]], '#e2d8ee', 14); } });
      band({ w: 8.6, t: 1.6, spec: base });
      const rose = metal('#c17a9e'), ag = metal('#b8bcca'); for (const h of [-3.3, 3.3]) band({ w: 2.2, t: 1.1, ri: RI + 1.3, h: () => h, bevel: .35, spec: paint('o' + h, 'steel_slate', '#6a6f94', worn), side: ag });
      for (const h of [-1.75, 1.75]) tube(Array.from({ length: 120 }, (_, i) => W(i / 120 * TAU, RI + 1.75, h)), .3, rose, true, 240);
      for (let i = 0; i < 7; i++) { const th = i / 7 * TAU; for (const h of [-3.3, 3.3]) { const a = th + (h > 0 ? .45 : 0); sheet(8, 1, (u, v) => W(a - .16 + u * .32, RI + 2.85, h - .8 + v * 1.6), ag); } } },
    rg16() { const br = paint('b', 'steel_brass', '#a27c4a', P => { for (const s of [-1, 1]) { const u = .5 + s * .2; P.poly([[u - .09, .3], [u + .09, .3], [u + .09, .7], [u - .09, .7]], null, '#6e2c34'); for (let i = 0; i < 5; i++) P.line([[u - .07 + i * .035, .4], [u - .06 + i * .035, .6]], '#e2d2ba', 4); P.line([[u - .09, .3], [u + .09, .3]], '#f0d8a0', 5); P.line([[u - .09, .7], [u + .09, .7]], '#f0d8a0', 5); } worn(P); });
      const top = signet({ w0: 4.6, w1: 8.4, t0: 1.7, t1: 2.4, spec: br }), y = top + 1.4, brass = metal('#b28a54');
      plate(ngon(48, 6.3, 6.3), top - 1.2, y, .5, brass);
      const dial = paint('dial', 'composite_silver', '#e2d2ba', P => { const x = P.x; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; x.strokeStyle = '#5a4028'; x.lineWidth = i % 4 ? 3 : 6; x.beginPath(); x.moveTo(256 + Math.cos(a) * 246, 256 + Math.sin(a) * 246); x.lineTo(256 + Math.cos(a) * (i % 4 ? 222 : 200), 256 + Math.sin(a) * (i % 4 ? 222 : 200)); x.stroke(); }
          for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, L = i % 2 ? 120 : 190; x.fillStyle = i % 2 ? '#353740' : '#7c2a36'; x.beginPath(); x.moveTo(256 + Math.cos(a) * L, 256 + Math.sin(a) * L); x.lineTo(256 + Math.cos(a + .5) * 34, 256 + Math.sin(a + .5) * 34); x.lineTo(256 + Math.cos(a - .5) * 34, 256 + Math.sin(a - .5) * 34); x.fill(); } }, 512, 512);
      plate(ngon(48, 5.2, 5.2), y - .3, y + .1, .08, dial, dial);
      tube(ngon(48, 5.7, 5.7).map(([x, z]) => F(x, y + .15, z)), .65, brass, true, 96); ball(F(0, y + .25, 0), .9, brass, [1, .6, 1]);
      for (const [x, z] of ngon(4, 6.2, 6.2, PI / 4)) ball(F(x, y - .2, z), .55, brass); cyl(F(6, y - .9, 0), F(8, y - .9, 0), 1, 1.1, brass, 14); },
    rg18() { const sw = paint('b', 'steel_slate', '#586c90', P => { const x = P.x; const wave = (v0, amp, f, ph, col, lw, al) => { x.globalAlpha = al; P.line(Array.from({ length: 101 }, (_, i) => [i / 100, v0 + amp * Math.sin(i / 100 * TAU * f + ph) + amp * .4 * Math.sin(i / 100 * TAU * f * 3 + ph * 2)]), col, lw); x.globalAlpha = 1; };
        wave(.45, .16, 3, 0, '#6a48a8', 90, .9); wave(.55, .18, 3, 1.3, '#aaa0c7', 46, .85); wave(.48, .15, 4, 2.6, '#c17a9e', 34, .9); wave(.52, .12, 3, 4, '#7ec8f4', 26, .95); wave(.5, .1, 5, 1, '#ffffff', 5, .6);
        P.fill(0, 1, .84, 1, 'rg_steel_silver', '#b8bcca'); P.fill(0, 1, 0, .16, 'rg_steel_silver', '#b8bcca'); for (const v of [.16, .84]) P.line([[0, v], [1, v]], 'rgba(30,30,60,.6)', 5); }, 2048, 256);
      band({ w: 8.4, t: (th, h) => 1.7 + (Math.abs(h) > .32 ? .25 : 0), bevel: .6, spec: sw, side: metal('#b8bcca'), inner: metal('#8f96b0') }); },
    rg19() { const ch = paint('b', 'composite_charcoal', '#353740', P => { for (const s of [-1, 1]) { const q = [[.5 + s * .11, .2], [.5 + s * .2, .2], [.5 + s * .24, .5], [.5 + s * .2, .8], [.5 + s * .11, .8]]; P.line(q, '#14151c', 26); P.line(q, '#d79c55', 12); P.line([[.5 + s * .27, .15], [.5 + s * .34, .85]], 'rgba(184,188,202,.6)', 5); } worn(P); });
      const top = signet({ w0: 4.8, w1: 10.4, t0: 1.7, t1: 2.8, spec: ch }), y = top + 1.4, sq = f => [[-5.4, -4], [-4, -5.4], [4, -5.4], [5.4, -4], [5.4, 4], [4, 5.4], [-4, 5.4], [-5.4, 4]].map(([x, z]) => [x * f, z * f]);
      plate(sq(1), top - 1.2, y - .5, .5, ch); plate(sq(.82), y - .8, y, .35, metal('#4a4d5a'));
      const amber = facetPaint('a', 'stone_lilac', '#d79c55'), hex = ngon(6, 3.5, 3.5, 0);
      gem(hex, y + .1, 1.1, .2, .45, amber); const frame = metal('#b8bcca'); tube(hex.map(([x, z]) => F(x * 1.08, y + .2, z * 1.08)), .42, frame, true, 6 * 8);
      for (let i = 0; i < 3; i++) { const [x, z] = hex[i * 2]; tube([F(x, y + .35, z), F(x * .42, y + 1.35, z * .42), F(0, y + 1.3, 0)], .22, frame); } },
    rg20() { const ag = paint('b', 'composite_silver', '#b8bcca', P => { for (const s of [-1, 1]) { const q = [[.5 + s * .1, .25], [.5 + s * .25, .42], [.5 + s * .23, .72], [.5 + s * .11, .62]]; P.poly(q, null, '#7d66b0'); P.line([...q, q[0]], '#8cb8ef', 6); P.line([[.5 + s * .29, .2], [.5 + s * .33, .8]], 'rgba(30,30,60,.6)', 5); } worn(P); });
      const top = signet({ w0: 4.8, w1: 9.4, t0: 1.7, t1: 2.8, spec: ag }), y = top + 1.2, st = metal('#b8bcca');
      plate(ngon(8, 5.8, 5.8, PI / 8), top - 1.2, y, .6, ag); cyl(F(0, y - .3, 0), F(0, y + 1.2, 0), 4.3, 4, st, 40);
      tube(ngon(40, 3.6, 3.6).map(([x, z]) => F(x, y + 1.25, z)), .55, matte('#4a3c68'), true, 80);
      ball(F(0, y + .9, 0), 3.2, paint('lens', 'stone_lilac', '#6a4a9c', P => { P.dots(14, .5, .95, ['#e8dcff'], 8, 30, 5, .7); }, 256, 256), [1, .55, 1]);
      for (const x of [-5.6, 5.6]) { cyl(F(x * .9, y - 1.3, 0), F(x * 1.16, y - 1.5, 0), 1.7, 1.6, st, 24); ball(F(x * 1.17, y - 1.5, 0), .8, matte('#586c90')); } },
    rg21() { const cr = paint('b', 'steel_charcoal', '#353740', P => { let s = 14; const r = () => ((s = s * 1664525 + 1013904223 | 0) >>> 0) / 4294967296; for (let i = 0; i < 80; i++) { const u = r(), v = r(); P.poly([[u, v], [u + .05, v + .3 * (r() - .5)], [u + .012, v + .28]], null, i % 2 ? 'rgba(160,165,190,.22)' : 'rgba(0,0,0,.3)'); }
        const line = Array.from({ length: 33 }, (_, i) => [.14 + i / 32 * .72, .5 + (i % 2 ? .17 : -.15) * (.5 + r())]); for (const [a, b] of [[0, 8], [9, 25], [26, 33]]) { const seg = line.slice(a, b); P.line(seg, '#12080c', 48); P.line(seg, '#b2455a', 30); P.line(seg, '#ff8d96', 7); } P.row(.07, 'rgba(184,188,202,.75)'); P.row(.93, 'rgba(184,188,202,.55)'); }, 2048, 256);
      band({ w: th => 7 + 2.2 * bump(th, 2.2), t: (th, h) => 2 + .9 * bump(th, 2) - (Math.abs(h) < .14 && Math.abs(th) < 2.2 ? .4 : 0), bevel: .9, spec: cr, side: metal('#4a4d58') });
      for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) { const th = i * .34 + (s > 0 ? .1 : 0), r = RI + 2.6 - Math.abs(i) * .14; tube([W(th - .12, r, s * 3.4), W(th, r + .45, s * 2), W(th + .12, r, s * 3.3)], .42, metal('#565966')); } },
    rg22() { const ch = paint('b', 'composite_charcoal', '#353740', P => { for (const u of [.24, .31, .69, .76]) P.poly([[u - .024, .15], [u + .024, .15], [u + .024, .85], [u - .024, .85]], null, '#b28a54'); worn(P); });
      band({ w: th => 6 + 4.5 * bump(th, 2), t: 2.2, bevel: .7, spec: ch }); const br = metal('#b28a54'), st = metal('#b8bcca'), dk = matte('#2a2c34'), y = RI + 2.2;
      for (const z of [-5.2, 5.2]) plate([[-6.4, z - 1.2], [6.4, z - 1.2], [5.4, z + 1.2], [-5.4, z + 1.2]], y - 2.2, y + 1.2, .5, matte('#43454f'));
      for (const x of [-3.9, 0, 3.9]) { const yy = y + 1.6 - Math.abs(x) * .22; cyl(F(x, yy, -4.4), F(x, yy, 4.4), 1.55, 1.55, br); cyl(F(x, yy, -4.9), F(x, yy, -3.5), 1.9, 1.9, dk); cyl(F(x, yy, 3.5), F(x, yy, 4.9), 1.9, 1.9, dk); cyl(F(x, yy, -5.9), F(x, yy, -5.2), .9, .9, st); cyl(F(x, yy, 5.2), F(x, yy, 5.9), .9, .9, st); tube(Array.from({ length: 24 }, (_, i) => F(x + Math.cos(i / 24 * TAU) * 1.7, yy + Math.sin(i / 24 * TAU) * 1.7, 0)), .25, st, true); }
      for (const s of [-1, 1]) { const c = W(s * 1.25, RI + 2.6, 0); cyl(W(s * 1.25, RI + 2.6, -3.6), W(s * 1.25, RI + 2.6, 3.6), 1.9, 1.9, br); for (const z of [-3.9, 3.9]) ball(W(s * 1.25, RI + 2.6, z), 1.25, dk); } },
    rg23() { const ag = metal('#c0c4d4'); band({ w: th => 3 + 2 * bump(th, 1.3), t: 1.6, spec: paint('b', 'steel_silver', '#b8bcca', P => { for (const s of [-1, 1]) P.poly([[.5 + s * .08, .5], [.5 + s * .16, .72], [.5 + s * .24, .5], [.5 + s * .16, .28]], null, '#8a7cc0'); worn(P); }) });
      const y = RI + 1.6, gp = facetPaint('g', 'stone_lilac', '#b8aee0'), hex = ngon(6, 3.4, 3.4, PI / 6);
      plate(ngon(6, 3.3, 3.3, PI / 6), y - .6, y + 1, .3, ag); gem(hex, y + 3.4, 5.2, 2.6, .12, gp);
      for (const [x, z] of ngon(4, 5.4, 5.4, PI / 4)) { tube([F(x * .5, y - .2, z * .5), F(x * .92, y + 2.2, z * .92), F(x, y + 9.8, z)], .48, ag); tube([F(x * .7, y + 1.6, z * .7), F(x * .5, y + 3.6, z * .5)], .42, ag); plate(ngon(4, .8, .8, 0, x, z), y + 9, y + 10.6, .2, ag); }
      tube(ngon(48, 5.4, 5.4).map(([x, z]) => F(x, y + 9.8, z)), .55, ag, true, 96); },
    rg24() { const cu = paint('b', 'steel_copper', '#b97552', P => { for (const v of [.36, .64]) { P.line([[0, v], [1, v]], 'rgba(50,20,8,.7)', 8); P.line([[0, v + .04], [1, v + .04]], 'rgba(255,210,175,.55)', 3); } worn(P); });
      band({ w: 8.6, t: 1.9, spec: cu }); const ag = paint('s', 'steel_silver', '#b8bcca', worn, 256, 128);
      for (let i = 0; i < 6; i++) { const th = i / 6 * TAU; for (const s of [-1, 1]) { const a0 = th + (s > 0 ? .5 : 0), P0 = (u, v) => W(a0 - .4 + u * .8, RI + 2.55, s * 2.9 + (v - .5) * 2.5 + s * (u - .5) * -1.3);
          sheet(16, 2, P0, ag); for (const v of [0, 1]) sheet(16, 1, (u, w) => W(a0 - .4 + u * .8, lerp(RI + 2.55, RI + 1.7, w), s * 2.9 + (v - .5) * 2.5 + s * (u - .5) * -1.3), metal('#9094a4'));
          ball(W(a0 - .28, RI + 2.7, s * 3.1), .4, matte('#353740')); } } },
    rg25() { const ob = paint('b', 'stone_charcoal', '#2b2c36', P => { for (let i = 0; i < 16; i++) P.line([[i / 16, .15], [i / 16 + .03, .5], [i / 16, .85]], 'rgba(120,105,150,.6)', 6); }), ag = metal('#aeb2c0');
      const top = signet({ w0: 5.6, w1: 9.6, t0: 2, t1: 3.2, spec: ob }), y = top + 1.4;
      plate(ngon(12, 5.2, 5.2), top - 1.4, y - .6, .5, matte('#353740'));
      ball(F(0, y + .2, 0), 4.4, paint('on', 'stone_charcoal', '#1c1a24', P => { P.dots(10, .55, .9, ['#8d7aa8', '#e8e0f4'], 6, 24, 8, .55); }, 512, 256), [1, .72, 1]);
      for (const [x, z] of ngon(4, 4.9, 4.9, PI / 4)) { const c = (f, yy) => F(x * f, yy, z * f); for (const [a, b, r0, r1] of [[c(1.05, y - 1), c(1.16, y + 1.3), 1.25, 1], [c(1.16, y + 1.3), c(.9, y + 2.9), 1, .7], [c(.9, y + 2.9), c(.55, y + 3.35), .7, .28]]) cyl(a, b, r0, r1, ag, 12); ball(c(1.16, y + 1.3), 1.02, ag); ball(c(.9, y + 2.9), .72, ag); ball(c(.55, y + 3.35), .3, ag); }
      for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { const th = s * (.75 + j * .34); for (const h of [-2.4, 2.4]) cyl(W(th, RI + 2.9 - j * .3, h), W(th - s * .17, RI + 4.2 - j * .45, h * 1.12), .95 - j * .14, .12, ag, 8); } },
    rg26() { const ch = paint('b', 'steel_silver', '#c2c6d6', P => { const band2 = (u0, u1, col) => P.poly([[u0, 0], [u1, 0], [u1 + .09, 1], [u0 + .09, 1]], null, col); for (let i = 0; i < 2; i++) { const o = i * .5; band2(o + .02, o + .1, '#8d82c0'); band2(o + .1, o + .15, '#aaa0c7'); band2(o + .2, o + .27, '#c17a9e'); band2(o + .3, o + .36, '#6f8fd0'); }
        P.shade(.55, 1, 'rgba(255,255,255,0)', 'rgba(255,255,255,.45)'); P.shade(0, .4, 'rgba(40,30,80,.3)', 'rgba(40,30,80,0)'); }, 2048, 256);
      const h = th => 1.5 * Math.sin(th * 2 + .5) * bump(th, 2.6);
      band({ w: th => 6 + 3 * bump(th, 2), t: (th, hh) => (1.7 + 1.1 * bump(th, 2.2)) * (1 - .7 * hh * hh) + .35, bevel: .7, h, spec: ch, inner: metal('#9a96b8') });
      for (const [o, c] of [[1, '#e4e6f0'], [-1, '#d4d6e6']]) tube(Array.from({ length: 60 }, (_, i) => { const th = lerp(-2.2, 2.2, i / 59); return W(th, RI + 2.2 + 1 * bump(th, 2.2), h(th) + o * (2.2 + .8 * bump(th, 2)) * Math.cos(th * .5) + o * .8 * Math.sin(th * 3) * bump(th, 2)); }), .65, metal(c)); },
    rg27() { const bz = paint('b', 'composite_brass', '#b28a54', P => { for (const u of [.27, .34, .66, .73]) { P.poly([[u - .022, .28], [u + .022, .28], [u + .022, .72], [u - .022, .72]], null, '#d79c55'); P.line([[u - .03, .2], [u + .03, .2], [u + .03, .8], [u - .03, .8], [u - .03, .2]], 'rgba(40,24,8,.65)', 5); } P.dots(400, 0, 1, ['#3a2a14', '#e8c890'], 2, 7, 17, .35); worn(P); });
      const top = signet({ w0: 5, w1: 10.4, t0: 1.8, t1: 3, spec: bz }), y = top + 1.1, br = metal('#a88450'), dk = matte('#4a3820');
      plate(ngon(48, 6.2, 6.2), top - 1.5, y, .5, br);
      for (const [r, t, c] of [[5.7, .55, br], [4.3, .4, dk], [3, .55, br]]) tube(ngon(48, r, r).map(([x, z]) => F(x, y + .1, z)), t, c, true, 96);
      for (const [x, z] of ngon(12, 1, 1)) tube([F(x * 3.3, y + .15, z * 3.3), F(x * 5.4, y + .15, z * 5.4)], .28, dk);
      for (const [x, z] of ngon(4, 5.9, 5.9)) plate(ngon(4, 1, 1, 0, x, z), y - .6, y + .8, .25, br);
      const amber = facetPaint('a', 'stone_lilac', '#e59a3c'); plate(ngon(6, 2, 2), y - .3, y + .9, .25, br); gem(ngon(6, 1.7, 1.7), y + 1.8, 3.6, 1.2, .08, amber); }
  };
  /* missed catalog items */
  Object.assign(G, {
    mx01() { const br = paint('b', 'steel_brass', '#a8895a', P => { P.dots(500, 0, 1, ['#e8cc90', '#4a3818'], 1, 5, 41, .6); for (let i = 0; i < 40; i++) { const u = (i * .237) % 1, v = (i * .411) % 1; P.line([[u, v], [u + .03, v + .12]], 'rgba(255,235,190,.5)', 2); } worn(P); });
      const top = signet({ w0: 4.6, w1: 10, t0: 1.7, t1: 2.7, spec: br }), y = top + 1; plate(ngon(32, 5.6, 4.8), top - 1.2, y, .7, br);
      tube(ngon(32, 4.2, 3.5).map(([x, z]) => F(x, y + .05, z)), .35, metal('#8a6a34'), true, 64); tube([F(-2, y + .1, -1.6), F(.4, y + .1, .2), F(2.2, y + .1, 1.7)], .3, matte('#4a3818')); },
    mx02() { const st = paint('b', 'steel_silver', '#a9adbb', P => { let s = 7; const r = () => ((s = s * 1664525 + 1013904223 | 0) >>> 0) / 4294967296; for (let i = 0; i < 900; i++) { const u = r(), v = r(); P.line([[u, v], [u + .03 + .04 * r(), v]], r() < .5 ? 'rgba(255,255,255,.35)' : 'rgba(40,44,60,.35)', 1.2); } }, 2048, 256);
      band({ w: 9.5, t: 1.9, bevel: .5, spec: st, side: metal('#d0d4de') }); },
    mx03() { const rg = paint('r', 'steel_rose', '#e3ac97', worn), lt = paint('l', 'steel_rose', '#f4cbb8', worn);
      for (const s of [-1, 1]) tube(Array.from({ length: 96 }, (_, i) => { const th = i / 96 * TAU; return W(th, RI + .8, s * (.8 + 1.1 * bump(th, 1.1) * Math.sin(th * 3))); }), .72, s > 0 ? rg : lt, true, 220);
      tube(Array.from({ length: 90 }, (_, i) => { const t = i / 90 * TAU; return F((Math.sin(t) + 2 * Math.sin(2 * t)) * 1.35, RI + 1.9 - Math.sin(3 * t) * .85, (Math.cos(t) - 2 * Math.cos(2 * t)) * 1.15); }), .72, rg, true, 180); },
    mx04() { ['#c8ccd8', '#a9adbb', '#8f94a4'].forEach((c, k) => tube(Array.from({ length: 180 }, (_, i) => { const th = i / 180 * TAU, a = th * 11 + k * TAU / 3; return W(th, RI + 1.15 + .55 * Math.sin(a * 2), 2 * Math.sin(a)); }), .78, metal(c), true, 420));
      for (const h of [-2.9, 2.9]) tube(Array.from({ length: 96 }, (_, i) => W(i / 96 * TAU, RI + .8, h)), .6, metal('#d8dce6'), true, 192); },
    mx05() { const st = paint('b', 'steel_charcoal', '#4a4c58', P => { for (let i = 0; i < 22; i++) { const u = i / 22; P.line([[u, .2], [u + .02, .5], [u, .8]], 'rgba(10,10,16,.75)', 8); P.line([[u + .008, .2], [u + .028, .5], [u + .008, .8]], 'rgba(220,224,235,.4)', 3); } worn(P); });
      signet({ w0: 6, w1: 10, t0: 1.8, t1: 2.4, spec: st }); const bone = metal('#c8ccd8'), dk = matte('#191a22'), y = RI + 2.4;
      plate(ngon(12, 3.6, 4.8), y - .6, y + .5, .4, metal('#6a6e7c')); ball(F(0, y + 1.3, 1), 3.1, bone, [1.05, .7, 1.05]); plate([[-2, -1], [2, -1], [1.5, -3.9], [-1.5, -3.9]], y, y + 2, .4, bone);
      for (const x of [-1.25, 1.25]) ball(F(x, y + 3, .5), 1, dk, [1, .5, 1.15]); plate([[0, -.6], [.65, -1.7], [-.65, -1.7]], y + 1.6, y + 2.5, .1, dk); for (const x of [-.8, 0, .8]) tube([F(x, y + 2.05, -2.4), F(x, y + 2.05, -3.7)], .16, dk); },
    mx06() { const ag = metal('#c8ccd8'); band({ w: th => 2.4 + 1.2 * bump(th, 1.2), t: 1.4, spec: paint('b', 'steel_silver', '#c4c8d4', worn) });
      const drop = f => Array.from({ length: 24 }, (_, i) => { const a = i / 24 * TAU, c = Math.cos(a), s = Math.sin(a); return [3.4 * f * s * (1 - .45 * Math.max(0, c) ** 2), (c > 0 ? 6 : 3.6) * f * c - .6]; });
      plate(drop(1.06), RI + 1, RI + 2.6, .4, ag); gem(drop(.96), RI + 3.4, 2, 1.4, .5, facetPaint('g', 'stone_lilac', '#1f8f5c'));
      prongs([[0, 5.1], [-3.2, -1], [3.2, -1], [0, -4.1]], RI + 2, RI + 3.9, RI + 4.4, ag, .42); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) ball(W(s * (.62 + j * .13), RI + 1.7 - j * .05, 0), .6 - j * .09, ag); },
    mx07() { const br = paint('b', 'steel_brass', '#9c7846', worn); const top = signet({ w0: 4.8, w1: 9.6, t0: 1.7, t1: 2.6, spec: br }), y = top + 1.5;
      plate(ngon(48, 6, 6), top - 1.2, y, .5, br); const dial = paint('d', 'composite_silver', '#e2d2ba', P => { const x = P.x; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; x.strokeStyle = '#5a4028'; x.lineWidth = i % 6 ? 4 : 10; x.beginPath(); x.moveTo(256 + Math.cos(a) * 236, 256 + Math.sin(a) * 236); x.lineTo(256 + Math.cos(a) * (i % 6 ? 205 : 170), 256 + Math.sin(a) * (i % 6 ? 205 : 170)); x.stroke(); } }, 512, 512);
      plate(ngon(48, 4.9, 4.9), y - .3, y + .1, .08, dial, dial); tube(ngon(48, 5.4, 5.4).map(([x, z]) => F(x, y + .2, z)), .6, br, true, 96);
      plate([[-.7, 0], [0, 3.9], [.7, 0]], y + .1, y + .55, .05, matte('#a4323c')); plate([[.7, 0], [0, -3.9], [-.7, 0]], y + .1, y + .55, .05, matte('#353a48')); ball(F(0, y + .6, 0), .65, br);
      /* lid swung open on its hinge */
      const c = F(0, y + 4.4, -8.6), up = N.clone().multiplyScalar(.9).addScaledVector(U, -.45).normalize(), side = T; for (const [r, t, sp] of [[5.4, .9, br], [3.6, .45, metal('#c09a5c')], [1.8, .4, br]]) tube(Array.from({ length: 40 }, (_, i) => { const a = i / 40 * TAU; return c.clone().addScaledVector(side, Math.cos(a) * r * m).addScaledVector(up, Math.sin(a) * r * m); }), t, sp, true, 80);
      sheet(40, 3, (u, v) => c.clone().addScaledVector(side, Math.cos(u * TAU) * 5.4 * v * m).addScaledVector(up, Math.sin(u * TAU) * 5.4 * v * m), br); cyl(F(-1.8, y - .2, -6), F(1.8, y - .2, -6), .75, .75, br); },
    mx08() { const ch = paint('b', 'composite_charcoal', '#353740', worn); const top = signet({ w0: 5, w1: 9, t0: 1.7, t1: 2.3, spec: ch }), y = top + 1;
      plate([[-6.6, -4.6], [5, -4.6], [6.6, -3], [6.6, 4.6], [-6.6, 4.6]], top - 1, y, .5, metal('#565966'), paint('card', 'composite_charcoal', '#46506a', P => { for (const v of [.2, .32, .76]) P.line([[.5, v], [.9, v]], '#8cb8ef', 9); P.line([[.1, .85], [.4, .85], [.5, .76]], '#8cb8ef', 7); for (let i = 0; i < 9; i++) P.line([[.55 + i * .04, .5], [.55 + i * .04, .66]], '#e2e6f0', i % 3 ? 6 : 12); }, 512, 384));
      const gold = metal('#d8b06a'); plate([[-5, -1.6], [-1.6, -1.6], [-1.6, 1.6], [-5, 1.6]], y - .1, y + .5, .15, gold); for (const z of [-.55, .55]) tube([F(-4.9, y + .55, z), F(-1.7, y + .55, z)], .14, matte('#4a3818')); tube([F(-3.3, y + .55, -1.5), F(-3.3, y + .55, 1.5)], .14, matte('#4a3818')); },
    mx09() { const st = paint('b', 'steel_slate', '#6a7488', worn); band({ w: 7, t: 1.8, bevel: .6, spec: st, side: metal('#a9aebd') });
      const y = RI + 3.2, body = metal('#8a8f9e'), dk = matte('#2b2d36'); plate([[-2.6, -4], [2.6, -4], [2.6, 3], [-2.6, 3]], RI + 1, y - 1, .4, dk);
      cyl(F(0, y, -5), F(0, y, 4), 2.1, 2.1, body); for (const z of [-3.6, -2.4, -1.2, 0]) tube(ngon(24, 2.25, 2.25).map(([x, v]) => F(x, y + v, z)), .3, dk, true); cyl(F(0, y, 4), F(0, y, 6.2), 1.7, 1.1, metal('#c2c6d4'));
      cyl(F(0, y, 6.2), F(0, y, 7), .8, .5, matte('#e8505c')); ball(F(0, y, -5), 2.1, body, [1, 1, .6]); ball(F(0, y + 2.1, 1.6), .7, matte('#b2455a'), [1, .5, 1.4]); tube([F(1.8, y - .5, -4), F(3.4, y - 1.6, -2.4), F(2.8, RI + 1, 0)], .35, matte('#a45a41')); },
    mx10() { const bk = paint('b', 'composite_charcoal', '#22232b', P => { P.line([[0, .5], [1, .5]], '#8cb8ef', 10); P.line([[0, .5], [1, .5]], '#e8f6ff', 3); for (const u of [.2, .5, .8]) P.line([[u, .1], [u, .9]], 'rgba(0,0,0,.6)', 6); }, 2048, 256);
      band({ w: 7.8, t: 2.1, ri: RI, bevel: 1, spec: bk, side: metal('#3a3c48'), inner: matte('#3a3c48') });
      for (const th of [-.45, 0, .45]) { ball(W(PI + th, RI - .1, 0), 1.3, matte(th ? '#4ac08a' : '#c8505c'), [1, .5, 1]); } plate(ngon(24, 1.9, 2.8), RI + 1.6, RI + 2.35, .15, metal('#4a4d5a'), matte('#7ec8f4')); },
    mx11() { const st = paint('b', 'steel_charcoal', '#4a4c58', worn); const top = signet({ w0: 6, w1: 11, t0: 2, t1: 3.2, spec: st }), y = top + 1.8, br = metal('#b28a54'), sv = metal('#c2c6d4');
      plate(ngon(48, 7.6, 7.6), top - 1.4, y, .7, st); plate(Array.from({ length: 96 }, (_, i) => { const a = i / 96 * TAU, r = i % 4 < 2 ? 8.2 : 7.5; return [Math.cos(a) * r, Math.sin(a) * r]; }), y - 1.5, y - .3, .15, br);
      const dial = paint('d', 'composite_brass', '#2f3b5a', P => { const x = P.x; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; x.strokeStyle = '#e2d2ba'; x.lineWidth = i % 5 ? 3 : 9; x.beginPath(); x.moveTo(256 + Math.cos(a) * 244, 256 + Math.sin(a) * 244); x.lineTo(256 + Math.cos(a) * (i % 5 ? 222 : 196), 256 + Math.sin(a) * (i % 5 ? 222 : 196)); x.stroke(); } for (const r of [150, 70]) { x.lineWidth = 5; x.beginPath(); x.arc(256, 256, r, 0, 7); x.stroke(); } }, 512, 512);
      plate(ngon(48, 6, 6), y - .3, y + .1, .08, dial, dial); tube(ngon(48, 6.6, 6.6).map(([x, z]) => F(x, y + .25, z)), .75, br, true, 96);
      tube([F(0, y + .5, 0), F(2.6, y + .5, 3.6)], .38, sv); tube([F(0, y + .5, 0), F(-3.8, y + .5, .8)], .28, sv); ball(F(0, y + .6, 0), .9, br);
      for (const s of [-1, 1]) cyl(F(s * 7.6, y - 1, 2), F(s * 9.6, y - 1, 2.6), 1.2, 1.3, br, 12); },
    mx12() { const rg = metal('#c9c4d8'), dk = metal('#6c6488');
      for (const h of [-6, 1]) { band({ w: 2.4, t: 1.2, h: () => h, bevel: .35, spec: paint('b' + (h > 0 ? 'u' : 'l'), 'steel_silver', '#b4b0c8', worn) }); ball(W(0, RI + 1.6, h), 1.3, matte('#7d5aa8')); }
      for (const s of [-1, 1]) tube([W(s * .5, RI + 1.2, -5.6), W(s * .25, RI + 2, -2.4), W(0, RI + 1.7, .6)], .45, dk);
      band({ w: 4, t: 1.3, h: () => 9, bevel: .4, spec: paint('t', 'steel_silver', '#b4b0c8', worn) }); tube([W(0, RI + 1.4, 1.4), W(0, RI + 2.2, 5), W(0, RI + 1.6, 8.6)], .4, rg);
      const path = [[RI + 1.6, 9], [RI + 2.4, 13], [RI + 1.2, 17.5], [RI - 2, 21.5], [RI - 6.5, 24]]; const c = new THREE.CatmullRomCurve3(path.map(([y, z]) => F(0, y, z)));
      for (let i = 0; i < 14; i++) { const a = c.getPoint(i / 14), b = c.getPoint((i + 1) / 14), r = 2.7 * (1 - i / 15); cyl(a, b, r, 2.7 * (1 - (i + 1) / 15), i < 3 ? dk : rg, 16); if (i < 13) ball(b, 2.7 * (1 - (i + 1) / 15), i < 3 ? dk : rg); } },
    mx13() { const ch = paint('b', 'composite_charcoal', '#353740', P => { P.line([[0, .3], [1, .3]], '#b97552', 16); P.line([[0, .7], [1, .7]], '#b97552', 16); for (let i = 0; i < 60; i++) P.line([[i / 60, .24], [i / 60 + .006, .36]], '#5a2c18', 4); }, 2048, 256);
      signet({ w0: 7, w1: 9.6, t0: 2, t1: 2.6, spec: ch }); const cu = metal('#c07a54'), y = RI + 2.6, rock = facetPaint('r', 'stone_charcoal', '#4a7a8a');
      plate(ngon(9, 4.8, 4.8), y - 1.2, y + .6, .5, cu); gem([[-3.8, -1.2], [-2, -3.7], [1.8, -3.2], [3.9, -.4], [2.4, 3.3], [-1.6, 3.6]], y + 1.8, 4.2, 1, .25, rock); gem(ngon(5, 1.4, 1.4, 0, 2.2, 1.8), y + 2.6, 3, 1, .1, rock);
      prongs([[-3.9, -2.2], [3.6, -2.4], [3.4, 2.8], [-3.3, 2.8]], y, y + 2.6, y + 3.4, cu, .6); for (const s of [-1, 1]) tube([W(s * .8, RI + 2.4, -2), W(s * 1.5, RI + 2.3, 0), W(s * 2.3, RI + 2.2, 1.5)], .4, cu); },
  });
  if (G[id]) G[id]();
}
