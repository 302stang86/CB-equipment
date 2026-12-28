/* Painted Frontier unisex headwear PF-HW-01..27. Every hat is lofted over the head (and the hair pressed under it),
   with its own painted texture made from the library's material tiles. u goes round the head (0.5 = front), v goes band to top. */
const HW_ART = {};
window.printsReady = Promise.all([window.printsReady, ...('canvas_navy canvas_ochre canvas_rust canvas_sand canvas_slate composite_charcoal composite_plum composite_silver corduroy_tobacco denim_indigo felt_charcoal felt_plum fleece_charcoal fleece_rose knit_burgundy knit_lilac leather_burgundy leather_navy leather_tobacco ripstop_charcoal ripstop_rust ripstop_slate woven_sand').split(' ').map(n => new Promise((ok, no) => {
  const im = new Image(); im.onload = () => { HW_ART[n] = im; ok(); }; im.onerror = () => no(new Error('missing tile ' + n)); im.src = 'assets/prints/hwt_' + n + '.png'; }))]).then(() => true);

const HW_TINT = new Map();
/* the painted grain of a tile, recoloured to one palette colour */
function hwTint(tile, hex) {
  const key = tile + hex; if (HW_TINT.has(key)) return HW_TINT.get(key);
  const c = printCanvas(256, 256), x = c.getContext('2d'); x.drawImage(HW_ART[tile], 0, 0, 256, 256);
  const d = x.getImageData(0, 0, 256, 256), p = d.data, n = parseInt(hex.slice(1), 16), rgb = [n >> 16, n >> 8 & 255, n & 255];
  let mean = 0; for (let i = 0; i < p.length; i += 4) mean += p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11; mean /= p.length / 4;
  for (let i = 0; i < p.length; i += 4) { const k = 1 + ((p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / mean - 1) * .85; for (let j = 0; j < 3; j++) p[i + j] = Math.min(255, rgb[j] * k); }
  x.putImageData(d, 0, 0); HW_TINT.set(key, c); return c;
}
/* painting helpers on a canvas: (u, v) in 0..1 with v upwards */
function hwPaint(W, Hh, tile, hex) {
  const c = printCanvas(W, Hh), x = c.getContext('2d'), X = u => u * W, Y = v => (1 - v) * Hh;
  const P = { c, x, W, H: Hh, X, Y,
    fill(u0, u1, v0, v1, t, col) { x.save(); x.fillStyle = x.createPattern(hwTint(t, col), 'repeat'); x.fillRect(X(u0), Y(v1), X(u1 - u0), (v1 - v0) * Hh); x.restore(); },
    poly(pts, t, col) { x.save(); x.beginPath(); pts.forEach(([u, v], i) => i ? x.lineTo(X(u), Y(v)) : x.moveTo(X(u), Y(v))); x.closePath(); x.fillStyle = t ? x.createPattern(hwTint(t, col), 'repeat') : col; x.fill(); x.restore(); },
    line(pts, col, w = 3, dash = []) { x.save(); x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.setLineDash(dash); x.beginPath(); pts.forEach(([u, v], i) => i ? x.lineTo(X(u), Y(v)) : x.moveTo(X(u), Y(v))); x.stroke(); x.restore(); },
    /* a sewn seam: a dark groove with pale stitches beside it */
    seam(u, v0 = 0, v1 = 1, st = 'rgba(245,230,200,.55)') { P.line([[u, v0], [u, v1]], 'rgba(10,8,20,.45)', 5); P.line([[u + 7 / W, v0], [u + 7 / W, v1]], st, 2, [9, 7]); P.line([[u - 7 / W, v0], [u - 7 / W, v1]], st, 2, [9, 7]); },
    row(v, st = 'rgba(245,230,200,.6)', u0 = 0, u1 = 1) { P.line([[u0, v], [u1, v]], st, 2.5, [11, 8]); },
    shade(v0, v1, a0, a1) { const g = x.createLinearGradient(0, Y(v0), 0, Y(v1)); g.addColorStop(0, a0); g.addColorStop(1, a1); x.fillStyle = g; x.fillRect(0, Y(Math.max(v0, v1)), W, Math.abs(v1 - v0) * Hh); },
    dots(n, v0, v1, cols, r0, r1, seed = 7, alpha = .5) { const rnd = () => ((seed = seed * 1664525 + 1013904223 | 0) >>> 0) / 4294967296; x.save(); x.globalAlpha = alpha; for (let i = 0; i < n; i++) { x.fillStyle = cols[i % cols.length]; x.beginPath(); x.ellipse(rnd() * W, Y(v0 + rnd() * (v1 - v0)), r0 + rnd() * (r1 - r0), (r0 + rnd() * (r1 - r0)) * .55, rnd() * 3, 0, 7); x.fill(); } x.restore(); }
  };
  P.fill(0, 1, 0, 1, tile, hex); return P;
}

/* ---------- the 27 hats ---------- */
function buildHeadwear(k) {
  const { S, H, B, parts, rigid, overHair, cz, lvl, eyeYc } = k, id = S.hw, inch = H / 70, NA = 96;
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const top = B.headTop, lo = eyeYc - .075 * H, NR = 40;
  const rows = Array.from({ length: NR + 1 }, (_, j) => overHair(Math.min(lerp(lo, top, j / NR), top - .006 * H)));
  /* the outside of the head and pressed hair */
  const head = (a, y) => { const fy = clamp((y - lo) / (top - lo), 0, 1) * NR, j = Math.min(NR - 1, Math.floor(fy)), e = fy - j, fa = (((a + Math.PI) / (2 * Math.PI)) % 1 + 1) % 1 * 48, i = Math.floor(fa) % 48, t = fa - Math.floor(fa);
    const at = r => lerp(r[i], r[(i + 1) % 48], t); return lerp(at(rows[j]), at(rows[j + 1]), e); };
  const back = a => sm((.85 - Math.cos(a)) / .9);
  const PT = (a, r, y) => [Math.sin(a) * r, y, cz + Math.cos(a) * r];

  /* geometry from a grid fn(u, v) -> [x,y,z]; keep(u, v) cuts holes */
  const sheet = (nu, nv, fn, name, spec, shade, keep) => {
    const pos = [], uv = [], col = [], idx = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv; pos.push(...fn(u, v)); uv.push(u, v); const s = shade ? shade(u, v) : .86 + .2 * v; col.push(s, s, s); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { if (keep && !keep((i + .5) / nu, (j + .5) / nv)) continue; const q = j * (nu + 1) + i; idx.push(q, q + 1, q + nu + 1, q + 1, q + nu + 2, q + nu + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    if (!spec.paint) { g.deleteAttribute('uv'); g.deleteAttribute('color'); }
    rigid(g, name, Object.assign({ kind: 'cloth', ck: 'headColor', double: true, tex: false }, spec));
  };
  let np = 0;
  /* a painted surface: paint() makes the canvas once */
  const painted = (tag, W, Hh, tile, hex, draw, cut) => { const key = ['hw', id, tag].join(':'); if (!printMat(key)) { const P = hwPaint(W, Hh, tile, hex); if (draw) draw(P); printMaterial(key, P.c, false, cut); } return { paint: 'print:' + key }; };
  const solid = (c, kind = 'hard') => ({ c, ck: null, kind });
  const add = (geo, spec) => { for (const a of Object.keys(geo.attributes)) if (a !== 'position') geo.deleteAttribute(a); if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i)); rigid(geo, 'HeadgearPf' + (np++), Object.assign({ double: true, tex: false }, spec)); };
  const tube = (pts, r, spec, closed = false, seg) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V3(...p)), closed), seg || Math.max(16, pts.length * 3), r, 8, closed), spec);
  const tuftCord = (pts, r, spec, seg) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), seg, r, 16, false), p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) / inch, y = p.getY(i) / inch, z = p.getZ(i) / inch, d = r * (.34 * Math.sin(x * 23 + y * 17) * Math.sin(y * 29 - z * 19) + .26 * Math.sin(z * 41 + x * 37) * Math.sin(y * 43 + z * 11)); p.setXYZ(i, p.getX(i) + n.getX(i) * d, p.getY(i) + n.getY(i) * d, p.getZ(i) + n.getZ(i) * d); }
    add(g, spec); };
  const ball = (p, r, spec, sc = [1, 1, 1], det = 14) => { const g = new THREE.SphereGeometry(r, det, det); g.scale(...sc); g.translate(...p); add(g, spec); };
  /* a flat part (badge, buckle, panel) laid on a surface point: outline in (right, up), pushed out along n */
  const plate = (p, n, pts, depth, spec, bevel = 0) => { const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: !!bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: 6 });
    const nn = V3(...n).normalize(), x = V3(0, 1, 0).cross(nn).normalize(), y = nn.clone().cross(x); g.applyMatrix4(new THREE.Matrix4().makeBasis(x, y, nn).setPosition(V3(...p))); add(g, spec); };
  const rect = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  const ngon = (n, r, a0 = 0) => Array.from({ length: n }, (_, i) => [Math.cos(a0 + i / n * 2 * Math.PI) * r, Math.sin(a0 + i / n * 2 * Math.PI) * r]);

  /* the crown: a profile of [height fraction, radius factor] from the band to the apex */
  const curve = (prof, f) => { let i = 0; while (i < prof.length - 2 && f > prof[i + 1][0]) i++; const [a, ra] = prof[i], [b, rb] = prof[i + 1], t = clamp((f - a) / (b - a || 1), 0, 1); return lerp(ra, rb, t); };
  const DOME = [[0, 1], [.18, 1.01], [.36, .985], [.54, .92], [.7, .81], [.83, .65], [.92, .47], [.98, .24], [1, 0]];
  const CYL = [[0, 1], [.35, .985], [.7, .95], [.86, .9], [.94, .8], [.975, .55], [.995, .28], [1, 0]];
  const crownOf = o => {
    const drop = a => (o.drop || 0) * H * back(a), yb = a => lvl + (o.lift || 0) * H - drop(a) + (o.band ? o.band(a) * H : 0);
    const loose = (o.loose === undefined ? .0028 : o.loose) * H;
    const yTop = top + (o.top === undefined ? .016 : o.top) * H;
    const pt = (a, f, out = 0) => {
      const y0 = yb(a), yt = yTop, y1 = lerp(y0, yt, f) + (o.front || 0) * H * Math.max(0, Math.cos(a)) * f * (1 - f ** 6) * 1.6;
      const base = head(a, y0) + loose; let r = base * curve(o.prof || DOME, f);
      if (y1 < top - .012 * H && !o.free) r = Math.max(r, head(a, y1) + loose);
      if (f > .999) r = 0;
      let p = PT(a, r + out, y1); return o.def ? o.def(p, a, f) : p;
    };
    return { pt, yb, base: a => head(a, yb(a)) + loose };
  };
  const U = u => (u - .5) * 2 * Math.PI;
  const crown = (o, spec, keep, nv = 30) => { const C = crownOf(o); sheet(NA, nv, (u, v) => C.pt(U(u), v), 'HeadgearCrown' + (np++), spec, (u, v) => .9 + .14 * v, keep);
    /* a turned-in edge so the hat has thickness */
    sheet(NA, 2, (u, v) => { const a = U(u), p = C.pt(a, 0), r = Math.hypot(p[0], p[2] - cz) - v * .004 * H; return PT(a, r, p[1] + v * .003 * H); }, 'HeadgearLining' + (np++), solid('#2a2630', 'cloth'), () => .9);
    return C; };
  /* a ribbon or band lying on the crown between two height fractions */
  const band = (C, f0, f1, spec, out = .0016, a0 = -Math.PI, a1 = Math.PI) => sheet(NA, 3, (u, v) => C.pt(lerp(a0, a1, u), lerp(f0, f1, v), (out + (v > .2 && v < .8 ? .0004 : 0)) * H), 'HeadgearBand' + (np++), spec);

  /* brim: inner edge on the crown; o.w(a) width, o.y(a, t) height change, o.arc half angle */
  const brim = (C, o, spec, under) => {
    const arc = o.arc || Math.PI, th = (o.th || .0042) * H;
    const at = (u, t, off) => { const a = lerp(-arc, arc, u), end = arc < Math.PI ? Math.pow(Math.max(0, Math.cos(a * Math.PI / (2 * arc))), o.pow === undefined ? .55 : o.pow) : 1, w = end * o.w(a) * H;
      let r = C.base(a) - .0015 * H + t * w, y = C.yb(a) + .002 * H + (o.y ? o.y(a, t) * H * end : 0) + (arc < Math.PI ? 0 : t * .012 * H * Math.max(0, Math.cos(a)) ** 2) - off * (t > .97 ? .5 : 1);
      if (o.square) { const q = o.square(a, t); return PT(a, r * q, y); }
      return PT(a, r, y); };
    sheet(NA, 10, (u, t) => at(u, t, 0), 'HeadgearBrim' + (np++), spec, (u, v) => 1.04 - .04 * v, o.keep);
    sheet(NA, 10, (u, t) => at(u, t, th), 'HeadgearUnder' + (np++), under || spec, () => .62, o.keep);
    sheet(NA, 1, (u, v) => at(u, 1, th * v * .5), 'HeadgearEdge' + (np++), spec, () => .85);
    return { at: (a, t) => at((a + arc) / (2 * arc), t, 0) };
  };
  const button = (C, spec, r = .006) => { const p = C.pt(0, 1); ball([p[0], p[1] + .0015 * H, p[2]], r * H, spec, [1, .55, 1]); };
  const studs = (C, n, f, r, spec, a0 = -Math.PI, a1 = Math.PI) => { for (let i = 0; i < n; i++) { const a = lerp(a0, a1, (i + .5) / n); ball(C.pt(a, f, .0022 * H), r * H, spec, [1, 1, 1], 8); } };
  const nrm = (C, a, f) => { const p = V3(...C.pt(a, f)), da = V3(...C.pt(a + .04, f)).sub(p), df = V3(...C.pt(a, f + .04)).sub(p), n = da.cross(df).normalize(); if (n.x * Math.sin(a) + n.z * Math.cos(a) < 0) n.negate(); return n.toArray(); };
  const chinCord = (C, spec, r, bead) => { const jaw = eyeYc - .074 * H, pts = [];
    for (let i = 0; i <= 24; i++) { const s = i / 24 * 2 - 1, a = s * 1.45, q = 1 - Math.abs(s), y = lerp(C.yb(1.45), jaw, sm(q * 1.15)); pts.push(PT(a, Math.max(head(a, Math.max(y, lo)), head(a, Math.max(y + .018 * H, lo)) * .97) + .004 * H + .004 * H * q, y)); }
    tube(pts, r * H, spec); const m = pts[12]; ball([m[0], m[1] - .008 * H, m[2] + .001 * H], .005 * H, bead || solid('#a8864c', 'metal'), [1, 1.4, 1]);
    for (const sx of [-1, 1]) tube([[m[0], m[1] - .012 * H, m[2]], [m[0] + sx * .006 * H, m[1] - .032 * H, m[2] + .004 * H]], r * .8 * H, spec); };
  /* the cap's rear opening and its strap */
  const rearHole = (u, v) => !(Math.abs(Math.abs(U(u)) - Math.PI) < .42 * Math.sqrt(Math.max(0, 1 - (v / .3) ** 2)) && v < .3);
  const rearStrap = (C, spec) => { tube(Array.from({ length: 9 }, (_, i) => C.pt(Math.PI - .46 + .115 * i, .075, .0015 * H)), .0032 * H, spec); plate(C.pt(Math.PI - .16, .075, .0045 * H), nrm(C, Math.PI - .16, .1), rect(.011 * H, .009 * H), .002 * H, solid('#b7bcc4', 'metal')); };
  const sixPanel = (P, n = 6, off = 0, st) => { for (let i = 0; i < n; i++) P.seam(((i + off) / n) % 1, 0, 1, st); P.row(.07, st); P.shade(0, .16, 'rgba(10,8,25,.28)', 'rgba(10,8,25,0)'); };
  const billStitch = (P, col) => { for (const t of [.5, .68, .86]) P.row(t, col); };
  const curved = { arc: .98, w: () => .052, y: (a, t) => -t * (.001 + .012 * Math.sin(a) ** 2) - t * t * .003 + t * .003, pow: .5 };

  /* shared by the faction caps */
  const crestAt = (C, f) => { const n = nrm(C, 0, f), q = C.pt(0, f, .002 * H); return (pts, spec, lift = 0) => plate(q.map((v, i) => v + n[i] * lift * H), n, pts, .0022 * H, spec); };
  const facOrbit = (C, f) => { const put = crestAt(C, f), s = .0165 * H, S = solid('#d2d2ca', 'cloth'), D = Math.PI / 180, k = p => p.map(([x, y]) => [x * s, y * s]);
    for (const [a, b] of [[108, 192], [228, 312], [-12, 72]]) { const o = [], n = []; for (let i = 0; i <= 10; i++) { const g = (a + (b - a) * i / 10) * D; o.push([Math.cos(g) * 1.08, Math.sin(g) * 1.08]); n.unshift([Math.cos(g) * .92, Math.sin(g) * .92]); } put(k([...o, ...n]), S); }
    for (const a of [90, 210, 330]) put(k(ngon(16, .21).map(([x, y]) => [x + Math.cos(a * D), y + Math.sin(a * D)])), S); put(k(Array.from({ length: 8 }, (_, i) => { const g = i * Math.PI / 4 + Math.PI / 2, r = i % 2 ? .16 : .76; return [Math.cos(g) * r, Math.sin(g) * r]; })), S); };
  const facShield = (C, f) => { const put = crestAt(C, f), s = .0165 * H, k = (p, q) => p.map(([x, y]) => [x * s * q, y * s * q]), sh = [[-.78, .92], [0, 1.08], [.78, .92], [.82, .1], [.62, -.45], [0, -1.08], [-.62, -.45], [-.82, .1]].reverse(); put(k(sh, 1.08), solid('#ded6c4', 'cloth')); put(k(sh, .9), solid('#2f3d50', 'cloth'), .0008);
    put(k(Array.from({ length: 10 }, (_, i) => { const g = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .25 : .6; return [Math.cos(g) * r, Math.sin(g) * r]; }), 1), solid('#d3a852', 'cloth'), .0016); };
  /* a faction mark sewn on a cap: outlines come from FAC.MARKS */
  const facMark = (name, main, second, r = .0165) => (C, f) => { const put = crestAt(C, f), s = r * H, M = FAC.MARKS[name], k = p => p.map(([x, y]) => [x * s, y * s]); M.m.forEach(p => put(k(p), solid(main, 'cloth'))); (M.n || []).forEach(p => put(k(p), solid(second, 'cloth'))); };
  function facHelm(hex, crest) { const shell = painted('crown', 1024, 320, 'canvas_navy', hex, P => { P.shade(0, .2, 'rgba(8,8,12,.35)', 'rgba(8,8,12,0)'); P.row(.16, 'rgba(20,21,24,.7)'); P.dots(70, 0, 1, ['#62666c', '#33363b'], 3, 12, 5, .3); });
      const C = crown({ drop: .034, top: .030, loose: .0135, band: a => .006 * Math.cos(a * 2) - .012 * Math.exp(-(((Math.abs(a) - 1.55) / .5) ** 2)) }, shell); band(C, 0, .06, solid('#2b2d31', 'rubber'), .003); tube(Array.from({ length: 73 }, (_, i) => C.pt(U(i / 72), 0, .0025 * H)), .0042 * H, solid('#2b2d31', 'rubber'));
      brim(C, { arc: .95, pow: .5, w: () => .022, y: (a, t) => -t * .007 }, solid('#33363b', 'rubber')); for (const a of [-1.25, 1.25]) for (const f of [.16, .3]) ball(C.pt(a, f, .001 * H), .0036 * H, solid('#8d9094', 'metal'), [1, 1, 1], 10); chinCord(C, solid('#26272b', 'cloth'), .0032, solid('#26272b', 'cloth')); band(C, .13, .19, solid('#3a3d42', 'rubber'), .0032, 1.0, 2 * Math.PI - 1.0);  crest(C); }
  function facCap(hex, bill, st, crest) { const C = crown({ drop: .022, top: .012 }, painted('crown', 1024, 320, 'canvas_navy', hex, P => { sixPanel(P, 6, .5, st); for (const u of [.083, .25, .417, .583, .75, .917]) { P.x.fillStyle = 'rgba(15,16,20,.75)'; P.x.beginPath(); P.x.arc(P.X(u), P.Y(.62), 7, 0, 7); P.x.fill(); } }), rearHole, 72);
    brim(C, curved, painted('bill', 1024, 128, 'canvas_navy', bill, P => billStitch(P, st))); button(C, solid(hex, 'cloth')); rearStrap(C, solid(bill, 'cloth')); crest(C, .36); }
  const wavy = (n, amp, ph = 0) => (a, t) => t * t * amp * Math.sin(a * n + ph);
  const G = {
    hw01() { const rust = painted('crown', 1024, 320, 'canvas_rust', '#a45a41', P => { sixPanel(P, 6, .5);
        /* mesh back */
        for (const [u0, u1] of [[0, .27], [.73, 1]]) { P.fill(u0, u1, 0, 1, 'composite_charcoal', '#353740'); P.x.save(); P.x.globalCompositeOperation = 'destination-out'; for (let y = 6; y < 320; y += 13) for (let x = P.X(u0) + (y / 13 % 2 ? 6 : 0) + 4; x < P.X(u1) - 4; x += 13) P.x.fillRect(x, y, 6, 6); P.x.restore(); P.fill(u0, u1, 0, .09, 'canvas_rust', '#a45a41'); P.row(.05); P.seam(u0 || .995); P.seam(u1 === 1 ? .005 : u1); }
        /* colony patch: offset crescent and three silver dots */
        P.poly([[.437, .2], [.563, .2], [.563, .62], [.437, .62]], 'canvas_sand', '#e3d4ba'); P.line([[.442, .235], [.558, .235], [.558, .585], [.442, .585], [.442, .235]], '#8a4430', 4);
        const x = P.x; x.fillStyle = '#8a4430'; x.beginPath(); x.arc(P.X(.482), P.Y(.41), 34, 0, 7); x.fill(); x.fillStyle = '#e3d4ba'; x.beginPath(); x.arc(P.X(.482) + 17, P.Y(.41) - 9, 30, 0, 7); x.fill();
        x.fillStyle = '#8f98a6'; for (const [u, v] of [[.525, .5], [.542, .39], [.52, .3]]) { x.beginPath(); x.arc(P.X(u), P.Y(v), 8, 0, 7); x.fill(); } P.dots(70, 0, .15, ['#e3d4ba', '#6d3526'], 4, 14, 3, .35); }, true);
      const C = crown({ drop: .022, top: .014, front: .007 }, rust, rearHole, 72);
      brim(C, curved, painted('bill', 1024, 128, 'canvas_rust', '#a45a41', P => { billStitch(P); P.dots(120, .82, 1, ['#e3d4ba', '#d9b79a', '#5d2c20'], 3, 13, 11, .7); }));
      button(C, solid('#8a4430', 'cloth')); rearStrap(C, solid('#353740', 'cloth')); },
    hw02() { const straw = draw => painted(draw, 1024, 256, 'woven_sand', '#c4ab84', P => { for (let v = .06; v < 1; v += .1) P.line([[0, v], [1, v]], 'rgba(96,70,40,.3)', 4); for (let u = 0; u < 1; u += .02) P.line([[u, 0], [u + .004, 1]], 'rgba(255,240,205,.14)', 3); });
      const C = crown({ drop: .012, top: .02, loose: .004, prof: [[0, 1], [.45, 1], [.72, .9], [.9, .66], [.98, .34], [1, 0]] }, straw('crown'));
      brim(C, { w: () => .064, y: (a, t) => -t * .018 - t * t * .012 + t * t * .017 * Math.sin(a * 3 + .5), th: .0034 }, straw('brim'));
      const rose = painted('ribbon', 512, 64, 'canvas_rust', '#b68492', P => { P.line([[0, .15], [1, .15]], 'rgba(90,40,60,.35)', 4); P.line([[0, .85], [1, .85]], 'rgba(255,225,225,.3)', 3); });
      band(C, .04, .25, rose, .002);
      const a = 1.35, o = C.pt(a, .14, .006 * H), n = V3(...nrm(C, a, .14)), x = V3(0, 1, 0).cross(n).normalize(), up = V3(0, 1, 0);
      const P3 = (dx, dy, dz) => V3(...o).addScaledVector(x, dx * H).addScaledVector(up, dy * H).addScaledVector(n, dz * H).toArray();
      for (const s of [-1, 1]) sheet(14, 4, (u, v) => { const ang = u * 2 * Math.PI, w = .0105 * (.25 + .75 * Math.sin(u * Math.PI)); return P3(s * (.001 + .03 * Math.sin(u * Math.PI)) , (v - .5) * w * 2 + Math.sin(ang) * .006, .004 * Math.sin(u * Math.PI) + .002 * Math.cos(ang)); }, 'HeadgearBow' + (np++), rose);
      for (const s of [-1, 1]) sheet(4, 8, (u, v) => P3(s * (.004 + .016 * v) + (u - .5) * (.008 + .006 * v), -v * .045 - (v > .9 ? Math.abs(u - .5) * .012 : 0), .004 + .016 * v * v), 'HeadgearTail' + (np++), rose);
      ball(P3(0, 0, .005), .0065 * H, rose, [1, 1, .7]); },
    hw03() { const cl = (tag, Hh, frayed) => painted(tag, 1024, Hh, 'canvas_slate', '#586c90', P => { for (let i = 0; i < 6; i++) P.x.globalAlpha = .22, P.fill(i / 6 + .03, i / 6 + .1, 0, 1, 'canvas_sand', i % 2 ? '#8fa0bd' : '#3d4d73'), P.x.globalAlpha = 1;
          if (!frayed) { P.row(.12); P.row(.19); P.row(.84); for (const u of [0, .25, .5, .75]) P.seam(u, 0, .84); }
          else { P.row(.2); P.row(.45); P.row(.68); P.dots(380, .86, 1, ['#e3d4ba', '#cfd6e2'], 2, 9, 5, .85); P.x.save(); P.x.globalCompositeOperation = 'destination-out'; let s = 17; for (let x = 0; x < 1024; x += 7) { s = (s * 73 + 29) % 101; P.x.fillRect(x, 0, 3 + s % 4, P.H * (.015 + s / 101 * .09)); } P.x.restore(); } }, frayed);
      const C = crown({ drop: .014, lift: .006, top: .02, prof: [[0, 1.02], [.55, .95], [.86, .9], [.93, .84], [.975, .6], [1, 0]] }, cl('crown', 256));
      band(C, .0, .18, cl('band', 64), .0016); brim(C, { w: () => .032, y: (a, t) => -t * .018, th: .0038 }, cl('brim', 160, true), cl('under', 160)); },
    hw04() { newsboy('canvas_rust', 'corduroy_tobacco', '#76503c', 8, true); button(G.C, painted('btn', 64, 64, 'corduroy_tobacco', '#76503c'), .0085); },
    hw05() { const knit = (tag, hex, n, Hh) => painted(tag, 1024, Hh, 'knit_burgundy', hex, P => { for (let i = 0; i < n; i++) { P.line([[i / n, 0], [i / n, 1]], 'rgba(30,6,20,.38)', 7); P.line([[(i + .5) / n, 0], [(i + .5) / n, 1]], 'rgba(255,215,220,.2)', 4, [8, 5]); } });
      const slouch = (p, a, f) => { const q = sm((f - .25) / .75); return [p[0] * (1 + .06 * Math.sin(f * Math.PI)), p[1] - .03 * H * q * q + .007 * H * Math.sin(f * 17) * q * (1 - q) * 3, p[2] - .072 * H * q * q]; };
      const C = crown({ drop: .024, top: .066, def: slouch, prof: [[0, 1], [.25, 1.08], [.5, 1.07], [.68, .97], [.83, .76], [.93, .52], [.98, .3], [1, 0]] }, knit('crown', '#783e54', 52, 320), null, 40);
      const cuff = painted('cuff', 1024, 96, 'knit_burgundy', '#783e54', P => { for (let i = 0; i < 60; i++) { P.line([[i / 60, 0], [i / 60, 1]], 'rgba(30,6,20,.5)', 8); P.line([[(i + .5) / 60, 0], [(i + .5) / 60, 1]], 'rgba(255,215,220,.24)', 5); } });
      band(C, 0, .26, cuff, .0045); band(C, .245, .265, solid('#4f2436', 'cloth'), .0042);
      const e = C.pt(Math.PI, .985), c = [0, e[1] - .002 * H, e[2] - .012 * H], g = new THREE.SphereGeometry(.023 * H, 48, 36), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const v = V3(p.getX(i), p.getY(i), p.getZ(i)), w = v.clone().normalize(), s = 1 + .07 * Math.sin(w.x * 17 + w.y * 11) * Math.sin(w.y * 13 - w.z * 19) + .045 * Math.sin(w.x * 31 - w.z * 29) * Math.sin(w.y * 27 + w.x * 23); p.setXYZ(i, v.x * s + c[0], v.y * s + c[1], v.z * s + c[2]); }
      add(g, solid('#e3d4ba', 'cloth')); },
    /* faction caps: plain canvas with a stitched-on crest */
    accap() { facCap('#263145', '#222c3e', 'rgba(200,205,215,.45)', facOrbit); },
    dccap() { facCap('#4f4030', '#443728', 'rgba(170,146,108,.6)', facMark('dust', '#a08b6c')); },
    vccap() { facCap('#3c4428', '#343c22', 'rgba(170,170,120,.5)', facMark('verdant', '#c09b4a', '#6d8a42', .018)); },
    fhcap() { facCap('#33435a', '#2b394d', 'rgba(190,180,150,.5)', facMark('horizon', '#cfae74', '#6f9bb8', .019)); },
    zscap() { facCap('#3e2a3c', '#352433', 'rgba(170,160,175,.45)', facMark('zenith', '#b5b3b6', null, .0145)); },
    amcap() { facCap('#a99a80', '#9b8c71', 'rgba(120,102,72,.7)', facShield); },
    /* open-face patrol helmet: hard shell, rolled rim, short peak, chin strap */
    achelm() { facHelm('#3a3d43', C => facOrbit(C, .42)); },
    odhelm() { facHelm('#2b2c2f', C => { /* raised visor and side rails */ band(C, .34, .52, solid('#1b1c1f', 'rubber'), .0075, -.95, .95); band(C, .37, .49, { c: '#5b6066', ck: null, kind: 'hard' }, .0088, -.86, .86); for (const s of [-1, 1]) { band(C, .20, .30, solid('#1f2023', 'rubber'), .0062, s > 0 ? 1.05 : -2.0, s > 0 ? 2.0 : -1.05); ball(C.pt(s * 1.15, .43, .006 * H), .0085 * H, solid('#6b6d70', 'metal'), [1, 1, 1], 12); } }); },
    /* Redline Cartel cap: charcoal canvas, brown bill, two red slashes in a broken ring */
    rlcap() { const C = crown({ drop: .022, top: .012 }, painted('crown', 1024, 320, 'canvas_navy', '#38383a', P => { sixPanel(P, 6, .5); for (const u of [.083, .25, .417, .583, .75, .917]) { P.x.fillStyle = '#17181a'; P.x.beginPath(); P.x.arc(P.X(u), P.Y(.62), 7, 0, 7); P.x.fill(); }
          const x = P.X(.5), y = P.Y(.34), g = P.x; g.lineWidth = 6; g.strokeStyle = '#cdbb98'; for (const [a, b] of [[-2.9, -1.2], [.25, 1.9]]) { g.beginPath(); g.arc(x, y, 34, a, b); g.stroke(); } g.fillStyle = '#b8412f'; for (const [dx, dy, l] of [[-3, -7, 40], [7, 10, 29]]) { g.save(); g.translate(x + dx, y + dy); g.rotate(-.78); g.beginPath(); g.moveTo(-l, 3); g.lineTo(-l * .5, -7); g.lineTo(l * .6, -7); g.lineTo(l, -2); g.lineTo(l * .4, 7); g.lineTo(-l * .6, 6); g.closePath(); g.fill(); g.restore(); }
          P.dots(60, 0, .12, ['#6a6a6c', '#17181a'], 3, 10, 9, .35); }), rearHole, 72);
      brim(C, curved, painted('bill', 1024, 128, 'canvas_navy', '#4d4238', P => { billStitch(P, 'rgba(205,187,152,.6)'); P.dots(50, .88, 1, ['#8b7a64'], 3, 9, 2, .5); }));
      button(C, solid('#38383a', 'cloth')); rearStrap(C, solid('#27282a', 'cloth')); },
    hw06() { const C = crown({ drop: .022, top: .012 }, painted('crown', 1024, 320, 'canvas_navy', '#293a5d', P => { sixPanel(P, 6, .5); for (const u of [.083, .25, .417, .583, .75, .917]) { P.x.fillStyle = '#10182c'; P.x.beginPath(); P.x.arc(P.X(u), P.Y(.62), 7, 0, 7); P.x.fill(); P.x.strokeStyle = '#8b9ab8'; P.x.lineWidth = 3; P.x.stroke(); }
          for (let i = 0; i < 3; i++) P.line([[.475 + i * .018, .3], [.49 + i * .018, .4]], '#e3d4ba', 6); P.dots(60, 0, .12, ['#8b9ab8', '#141c33'], 3, 10, 9, .35); }), rearHole, 72);
      brim(C, curved, painted('bill', 1024, 128, 'canvas_navy', '#293a5d', P => { billStitch(P, 'rgba(190,205,235,.7)'); P.dots(50, .88, 1, ['#8b9ab8'], 3, 9, 2, .5); }));
      button(C, solid('#293a5d', 'cloth')); rearStrap(C, solid('#1f2c48', 'cloth')); },
    hw07() { boonie('canvas_ochre', '#b98551', '#353740', false); },
    hw08() { const croc = painted('crown', 1024, 384, 'knit_lilac', '#aaa0c7', P => { for (let j = 0; j < 13; j++) for (let i = 0; i < 52; i++) { const u = (i + j * .5 + j * j * .05) / 52 % 1, v = .05 + j * .073; P.x.strokeStyle = 'rgba(66,46,96,.4)'; P.x.lineWidth = 4; P.x.beginPath(); P.x.moveTo(P.X(u) - 7, P.Y(v) - 8); P.x.lineTo(P.X(u), P.Y(v) + 6); P.x.lineTo(P.X(u) + 7, P.Y(v) - 8); P.x.stroke(); P.x.strokeStyle = 'rgba(240,232,255,.35)'; P.x.lineWidth = 2.5; P.x.beginPath(); P.x.moveTo(P.X(u) - 3, P.Y(v) - 10); P.x.lineTo(P.X(u) + 2, P.Y(v)); P.x.stroke(); }
          for (let j = 0; j < 6; j++) P.line(Array.from({ length: 21 }, (_, i) => [i / 20, .1 + j * .15 + i / 20 * .1]), 'rgba(227,212,186,.55)', 3, [6, 9]); });
      const tilt = (p, a, f) => { const q = Math.sin(Math.min(1, f * 1.15) * Math.PI); return [p[0] + .022 * H * sm(f * 1.6) - 0, p[1] - .02 * H * Math.max(0, Math.sin(a)) * q, p[2] - .006 * H * sm(f * 2)]; };
      const C = crown({ drop: .02, top: .014, def: tilt, prof: [[0, 1], [.14, 1.09], [.36, 1.24], [.56, 1.2], [.74, 1.02], [.88, .74], [.97, .4], [1, 0]] }, croc);
      band(C, 0, .11, painted('band', 1024, 64, 'knit_lilac', '#938ab4', P => { for (let i = 0; i < 90; i++) P.line([[i / 90, 0], [i / 90 + .004, 1]], 'rgba(40,28,66,.45)', 5); }), .0028);
      const e = C.pt(0, 1); tube([[e[0], e[1] - .002 * H, e[2]], [e[0] + .002 * H, e[1] + .012 * H, e[2]], [e[0] + .006 * H, e[1] + .016 * H, e[2]]], .0038 * H, solid('#aaa0c7', 'cloth')); },
    hw09() { const fl = (tag, hex, Hh, draw) => painted(tag, 1024, Hh, 'fleece_charcoal', hex, P => { P.dots(500, 0, 1, ['rgba(255,240,230,1)', 'rgba(20,10,25,1)'], 3, 10, 13, .16); if (draw) draw(P); });
      const C = crown({ drop: .022, top: .022, prof: [[0, 1], [.3, 1.02], [.55, .97], [.75, .84], [.9, .6], [.98, .28], [1, 0]] }, fl('crown', '#353740', 320, P => { P.row(.88, 'rgba(227,212,186,.55)'); for (const u of [0, .25, .5, .75]) P.seam(u, .3, 1, 'rgba(227,212,186,.3)'); }));
      band(C, 0, .34, fl('cuff', '#a45a41', 128, P => { P.row(.82, 'rgba(227,212,186,.7)'); P.shade(0, .25, 'rgba(30,8,8,.35)', 'rgba(0,0,0,0)'); P.seam(.995); }), .0065);
      band(C, .33, .355, solid('#7d4130', 'cloth'), .005); },
    hw10() { western('leather_tobacco', '#76503c', '#353740', false); },
    hw11() { newsboy('denim_indigo', 'denim_indigo', '#424e79', 6, false); const C = G.C, silver = solid('#d5d9e4', 'metal');
      studs(C, 18, .08, .0038, silver); for (let i = 0; i < 6; i++) { const a = -Math.PI + i * Math.PI / 3 + .52; for (const [da, f] of [[-.14, .34], [.06, .52], [.18, .3]]) ball(C.pt(a + da, f, .0022 * H), .0032 * H, silver, [1, 1, 1], 8); }
      button(C, painted('btn', 64, 64, 'denim_indigo', '#424e79'), .009); },
    hw12() { const grid = P => { for (let u = 0; u < 1; u += 1 / 40) P.line([[u, 0], [u, 1]], 'rgba(15,10,25,.2)', 2); for (let v = 0; v < 1; v += .11) P.line([[0, v], [1, v]], 'rgba(15,10,25,.2)', 2); };
      const C = crown({ drop: .02, top: .014, prof: [[0, 1], [.34, 1], [.62, .93], [.8, .82], [.9, .66], [.97, .4], [1, 0]] }, painted('crown', 1024, 320, 'ripstop_rust', '#a45a41', P => { for (const [u0, u1] of [[.17, .36], [.64, .83]]) P.fill(u0, u1, 0, 1, 'ripstop_slate', '#586c90'); grid(P); for (const u of [.17, .36, .64, .83, 0]) P.seam(u || .995); P.row(.07);
          for (const u of [.245, .285, .715, .755]) { P.x.fillStyle = '#1c2236'; P.x.beginPath(); P.x.arc(P.X(u), P.Y(.5), 8, 0, 7); P.x.fill(); P.x.strokeStyle = '#aab2c4'; P.x.lineWidth = 3; P.x.stroke(); } }), rearHole, 72);
      brim(C, { arc: 1.0, pow: .3, w: () => .044, y: (a, t) => -t * .008 - t * .006 * Math.sin(a) ** 2 }, painted('bill', 1024, 128, 'ripstop_slate', '#586c90', P => { billStitch(P); grid(P); }));
      rearStrap(C, solid('#353740', 'cloth')); for (const a of [2.3, -2.3]) plate(C.pt(a, .17, .002 * H), nrm(C, a, .17), rect(.012 * H, .012 * H), .0025 * H, solid('#4a4d5c', 'metal')); },
    hw13() { const pin = (tag, Hh, ring) => painted(tag, 1024, Hh, 'felt_charcoal', '#353740', P => { if (ring) { for (let v = .2; v < 1; v += .2) P.line([[0, v], [1, v]], 'rgba(230,224,214,.42)', 2); } else for (let u = 0; u < 1; u += 1 / 58) P.line([[u, 0], [u, 1]], 'rgba(230,224,214,.45)', 2); });
      const C = crown({ drop: .01, top: .042, loose: .004, prof: [[0, 1], [.35, .96], [.65, .87], [.84, .76], [.92, .6], [.97, .36], [1, 0]], def: (p, a, f) => { const t = sm((f - .6) / .4), q = sm((f - .45) / .4); return [p[0] * (1 - .2 * q * Math.max(0, Math.cos(a))), p[1] - .026 * H * t * Math.exp(-((p[0] / (.02 * H)) ** 2)), p[2]]; } }, pin('crown', 320), null, 40);
      brim(C, { w: a => .034, y: (a, t) => -t * .016 * Math.max(0, Math.cos(a)) + t * .011 * Math.max(0, -Math.cos(a)) + t * t * .005 * Math.sin(a) ** 2 }, pin('brim', 160, true));
      const silk = painted('ribbon', 512, 64, 'canvas_sand', '#e3d4ba', P => { for (const v of [.3, .55, .78]) P.line([[0, v], [1, v + .08]], 'rgba(120,96,70,.25)', 3); });
      band(C, .02, .22, silk, .0022); for (const [f, a] of [[.17, 1.15], [.06, 1.05]]) sheet(8, 2, (u, v) => C.pt(a + u * .55, f + (v - .5) * .1 * (.3 + u * .7) - (1 - u) * (f - .12), (.004 + .002 * Math.sin(u * 3)) * H), 'HeadgearFold' + (np++), silk);
      ball(C.pt(1.18, .12, .004 * H), .0065 * H, silk, [.7, 1.1, .8]); },
    hw14() { const le = (tag, Hh, hex = '#783e54') => painted(tag, 1024, Hh, 'leather_burgundy', hex, P => { P.shade(.55, 1, 'rgba(255,200,210,0)', 'rgba(255,200,210,.22)'); P.dots(120, 0, 1, ['#d8a3b4', '#2b0c18'], 3, 16, 21, .1); if (tag === 'crown') { for (let i = 0; i < 6; i++) P.seam((i + .5) / 6, .38, 1, 'rgba(240,190,205,.45)'); P.row(.78, 'rgba(240,190,205,.6)'); } else { P.row(.14); P.row(.86); } });
      const C = crown({ drop: .012, top: .03, front: .012, prof: [[0, 1], [.3, 1.0], [.5, 1.14], [.72, 1.24], [.84, 1.18], [.9, .98], [.95, .66], [1, 0]] }, le('crown', 320));
      band(C, 0, .26, le('band', 96, '#64303f'), .003); band(C, .3, .335, le('welt', 48), .0028);
      brim(C, { arc: 1.05, pow: .5, w: () => .031, y: (a, t) => -t * .02 - t * .006 * Math.sin(a) ** 2 }, painted('peak', 512, 96, 'leather_burgundy', '#3a2630', P => { P.shade(.3, .7, 'rgba(255,220,230,.0)', 'rgba(255,220,230,.18)'); P.row(.85, 'rgba(210,170,185,.6)'); }));
      const silver = solid('#c9cdda', 'metal'); studs(C, 6, .14, .0042, silver, .55, 2.6); studs(C, 6, .14, .0042, silver, -2.6, -.55);
      for (const a of [1.12, -1.12]) { ball(C.pt(a, .14, .004 * H), .0075 * H, silver, [1, 1, .6]); ball(C.pt(a, .14, .007 * H), .0032 * H, solid('#5c606e', 'metal')); } },
    hw15() { const fur = (tag, Hh) => painted(tag, 1024, Hh, 'fleece_rose', '#b68492', P => { let s = 9; const r = () => ((s = s * 1664525 + 1013904223 | 0) >>> 0) / 4294967296; for (let i = 0; i < Hh * 9; i++) { const x = r() * 1024, y = r() * Hh, c = ['#8c5a6c', '#d6aab6', '#aaa0c7', '#9d6b7c', '#e5c2cb'][i % 5]; P.x.strokeStyle = c; P.x.globalAlpha = .6; P.x.lineWidth = 3 + r() * 4; P.x.lineCap = 'round'; P.x.beginPath(); P.x.moveTo(x, y); P.x.quadraticCurveTo(x + r() * 10 - 5, y + 10, x + r() * 18 - 9, y + 16 + r() * 16); P.x.stroke(); } P.x.globalAlpha = 1; });
      const tuft = (a, f) => .0022 * H * (Math.sin(a * 37 + f * 23) * Math.sin(a * 19 - f * 41) + .5 * Math.sin(a * 67 + f * 57));
      const C = crown({ drop: .018, lift: .012, top: .03, loose: .006, prof: [[0, 1.02], [.4, 1.03], [.68, .97], [.83, .88], [.92, .68], [.98, .36], [1, 0]], def: (p, a, f) => { if (f > .97) return p; const t = tuft(a, f); return [p[0] + Math.sin(a) * t, p[1] + t * .4 * f, p[2] + Math.cos(a) * t]; } }, fur('crown', 384), null, 40);
      const B0 = brim(C, { w: a => .027 + .002 * Math.sin(a * 29) * Math.sin(a * 13), y: (a, t) => -t * .016 - t * t * .003 + .0012 * Math.sin(a * 41 + t * 17) * t, th: .008 }, fur('brim', 192));
      tube(Array.from({ length: 120 }, (_, i) => { const a = -Math.PI + i / 120 * 2 * Math.PI, p = B0.at(a, 1); return [p[0], p[1] - .004 * H + .001 * H * Math.sin(a * 47), p[2]]; }), .0048 * H, fur('edge', 64), true, 240); },
    hw16() { const wax = (tag, Hh) => painted(tag, 1024, Hh, 'canvas_ochre', '#b98551', P => { P.dots(60, 0, 1, ['#76503c', '#5a3a28'], 14, 46, 31, .13); P.dots(60, 0, 1, ['#f0c98a'], 8, 30, 8, .1); if (tag === 'crown') { P.row(.1); for (const u of [0, .25, .75, .5]) P.seam(u, .0, .75); for (const u of [.2, .23, .77, .8]) { P.x.fillStyle = '#3c2a1c'; P.x.beginPath(); P.x.arc(P.X(u), P.Y(.5), 8, 0, 7); P.x.fill(); P.x.strokeStyle = '#b8a180'; P.x.lineWidth = 3; P.x.stroke(); } } else { P.row(.82); P.row(.93); } });
      const C = crown({ drop: .016, top: .03, loose: .004, prof: [[0, 1], [.4, .97], [.7, .9], [.86, .78], [.93, .62], [.975, .4], [1, 0]], def: (p, a, f) => { const q = sm((f - .55) / .45); return [p[0] * (1 - .22 * q * Math.max(0, Math.cos(a))), p[1] - .016 * H * sm((f - .75) / .25) * Math.exp(-((p[0] / (.022 * H)) ** 2)), p[2]]; } }, wax('crown', 320));
      brim(C, { w: a => .046 + .006 * Math.cos(a), y: (a, t) => -t * .017 - t * .008 * Math.max(0, Math.sin(a)) - t * .006 * Math.max(0, Math.cos(a)) + t * t * .006 * Math.max(0, -Math.sin(a)) }, wax('brim', 160));
      const le = painted('belt', 512, 48, 'leather_tobacco', '#76503c', P => P.row(.5)); band(C, .06, .19, le, .0024);
      for (const a of [-.9, .3, 1.5, -2.2]) plate(C.pt(a, .125, .004 * H), nrm(C, a, .125), rect(.008 * H, .02 * H), .0025 * H, solid('#8c6a48', 'cloth'));
      chinCord(C, solid('#76503c', 'cloth'), .0021); },
    hw17() { const vel = (tag, Hh, hex = '#49394f') => painted(tag, 1024, Hh, 'felt_plum', hex, P => { P.dots(50, 0, 1, ['#8a6a98', '#1d1424'], 24, 80, 41, .1); });
      const bend = (p, a, f) => { const q = sm((f - .4) / .6), r = sm((f - .72) / .28); return [p[0] + .06 * H * r * r + .012 * H * Math.sin(f * 7) * q, p[1] - .06 * H * r * r, p[2] - .045 * H * q * q]; };
      const C = crown({ drop: .012, top: .14, loose: .004, free: false, def: bend, prof: [[0, 1], [.12, .97], [.3, .76], [.48, .55], [.66, .37], [.82, .22], [.93, .11], [1, 0]] }, vel('crown', 512), null, 48);
      brim(C, { w: () => .074, y: (a, t) => -t * .014 - t * t * .012 * Math.cos(a) + t * t * .016 * Math.sin(a * 2 + .7) }, vel('brim', 224), vel('under', 224, '#2e2334'));
      band(C, .01, .1, painted('band', 512, 48, 'felt_charcoal', '#353740'), .0025); const sash = vel('sash', 64, '#6a3f66'); band(C, .085, .135, sash, .004);
      for (const [da, len] of [[0, .05], [.2, .038]]) sheet(3, 8, (u, v) => { const p = C.pt(.55 + da + (u - .5) * .2 * (1 - v * .5), .1, (.006 + .012 * v) * H); return [p[0], p[1] - v * len * H - (v > .9 ? Math.abs(u - .5) * .014 * H : 0), p[2]]; }, 'HeadgearTail' + (np++), sash);
      const q = C.pt(.5, .11, .007 * H), n = nrm(C, .5, .11), s = .016 * H; plate(q, n, [[0, s * 1.5], [s * .32, s * .32], [s, 0], [s * .32, -s * .32], [0, -s * 1.3], [-s * .32, -s * .32], [-s, 0], [-s * .32, s * .32]], .0025 * H, solid('#c9cdda', 'metal'), .0008 * H);
      ball(C.pt(.5, .11, .0115 * H), .0045 * H, solid('#8db6ea', 'metal')); },
    hw18() { const C = crown({ drop: .02, top: .028, front: .014, prof: [[0, 1], [.3, 1.015], [.55, .98], [.72, .88], [.85, .71], [.93, .5], [.98, .25], [1, 0]] }, painted('crown', 1024, 320, 'ripstop_charcoal', '#353740', P => { sixPanel(P, 6, .5, 'rgba(160,170,200,.45)');
          const glyph = (pts, col) => { P.poly(pts, null, col); P.line(pts.concat([pts[0]]), 'rgba(255,255,255,.35)', 2); };
          glyph([[.43, .2], [.475, .46], [.47, .6], [.5, .4], [.455, .16]], '#8db6ea'); glyph([[.455, .52], [.52, .3], [.575, .25], [.515, .42]], '#8db6ea'); glyph([[.5, .24], [.545, .58], [.54, .42], [.575, .64], [.535, .3]], '#db9660'); glyph([[.41, .42], [.445, .34], [.435, .52]], '#db9660'); glyph([[.64, .2], [.68, .42], [.665, .24], [.705, .38], [.655, .12]], '#8db6ea'); glyph([[.69, .14], [.725, .34], [.71, .12]], '#db9660'); }), rearHole, 72);
      brim(C, { arc: 1.2, pow: .12, w: a => .046 / Math.max(.78, Math.cos(a * .72)), y: (a, t) => -t * .007 }, painted('bill', 1024, 128, 'ripstop_charcoal', '#353740', P => { billStitch(P, 'rgba(160,170,200,.45)'); P.poly([[.4, .3], [.47, .55], [.45, .3]], null, '#8db6ea'); P.poly([[.45, .2], [.56, .62], [.5, .2]], null, '#db9660'); P.poly([[.57, .35], [.62, .8], [.6, .35]], null, '#8db6ea'); }), painted('underbill', 256, 64, 'canvas_slate', '#4b5578'));
      button(C, solid('#353740', 'cloth')); rearStrap(C, solid('#252730', 'cloth')); },
    hw19() { const navy = (tag, Hh, draw) => painted(tag, 1024, Hh, 'leather_navy', '#293a5d', P => { P.shade(.5, 1, 'rgba(160,180,240,0)', 'rgba(160,180,240,.16)'); if (draw) draw(P); });
      const C = crown({ drop: .012, top: .028, front: .012, prof: [[0, 1], [.34, 1.0], [.56, 1.13], [.76, 1.25], [.86, 1.22], [.91, 1.04], [.955, .7], [1, 0]] }, navy('crown', 320, P => { for (const u of [.25, .75]) { P.line([[u, .34], [u, .84]], '#b28a54', 9); P.line([[u, .34], [u, .84]], '#e8cd8c', 3, [6, 5]); } P.seam(.995, .34, .86); }));
      const gold = solid('#b28a54', 'metal'); band(C, 0, .24, navy('band', 64), .0028); band(C, .245, .3, painted('red', 256, 32, 'leather_burgundy', '#5d3345'), .0026, 1.1, 2 * Math.PI - 1.1);
      tube(Array.from({ length: 96 }, (_, i) => C.pt(-Math.PI + i / 96 * 2 * Math.PI, .86, .0012 * H)), .0017 * H, gold, true, 192);
      brim(C, { arc: 1.08, pow: .5, w: () => .034, y: (a, t) => -t * .021 - t * .007 * Math.sin(a) ** 2 }, painted('peak', 512, 96, 'leather_navy', '#2c2e3b', P => { P.shade(.25, .75, 'rgba(220,230,255,0)', 'rgba(220,230,255,.24)'); P.line([[0, .94], [1, .94]], '#b28a54', 7); }));
      /* braid: two cords twisted round each other */
      for (const ph of [0, Math.PI]) tube(Array.from({ length: 121 }, (_, i) => { const a = -1.12 + i / 120 * 2.24, w = i / 120 * 44 + ph; return C.pt(a, .13 + .045 * Math.sin(w), (.0046 + .0018 * Math.cos(w)) * H); }), .0021 * H, gold, false, 240);
      for (const a of [1.16, -1.16]) { ball(C.pt(a, .13, .0048 * H), .0085 * H, gold, [1, 1, .65]); ball(C.pt(a, .13, .0085 * H), .0035 * H, solid('#e3d4ba', 'metal')); }
      /* the approved badge: a bevelled hexagon frame round three staggered crystal bars */
      const f = .56, q = C.pt(0, f, .0012 * H), n = nrm(C, 0, f), R = .0215 * H;
      plate(q, n, ngon(6, R, Math.PI / 2), .0016 * H, solid('#e6c47c', 'metal'), .0008 * H);
      const nn = V3(...n), at = d => V3(...q).addScaledVector(nn, d * H).toArray();
      plate(at(.0028), n, ngon(6, R * .74, Math.PI / 2), .0006 * H, solid('#1c2742', 'cloth'));
      const bar = (dx, y0, y1) => { const w = R * .085; plate(at(.0038), n, [[dx - w, y0], [dx, y0 - w * 1.3], [dx + w, y0], [dx + w, y1], [dx, y1 + w * 1.3], [dx - w, y1]], .0012 * H, solid('#f6dc98', 'metal'), .0004 * H); };
      bar(-R * .27, -R * .36, R * .06); bar(0, -R * .24, R * .42); bar(R * .27, -R * .36, R * .2); },
    hw20() { const C = crown({ drop: .02, top: .012, prof: [[0, 1], [.35, 1.04], [.66, 1.0], [.82, .9], [.91, .72], [.97, .45], [1, 0]] }, painted('crown', 1024, 320, 'composite_plum', '#49394f', P => { P.poly([[.34, .1], [.42, .1], [.6, 1], [.52, 1]], null, '#b68492'); P.poly([[.43, .1], [.455, .1], [.635, 1], [.61, 1]], null, '#6c566f'); P.poly([[.62, .1], [.66, .1], [.8, .9], [.76, .9]], null, '#2e2636'); for (const u of [.02, .2, .36, .72, .86]) P.seam(u, 0, 1, 'rgba(200,180,220,.4)'); P.fill(.55, .6, .34, .4, 'composite_plum', '#b68492'); }));
      band(C, 0, .24, painted('band', 1024, 64, 'composite_charcoal', '#353740', P => { P.row(.2, 'rgba(200,200,220,.5)'); P.row(.8, 'rgba(200,200,220,.5)'); }), .003); band(C, .24, .275, solid('#5d3a55', 'cloth'), .0032);
      const vis = painted('visor', 768, 192, 'composite_silver', '#aeb4c4', P => { const g = P.x.createLinearGradient(P.X(.14), 0, P.X(.86), 0); for (const [s, c] of [[0, '#9a78d0'], [.3, '#8d7fd6'], [.5, '#8db6ea'], [.66, '#d995c2'], [.85, '#e7a3b4'], [1, '#e9b48a']]) g.addColorStop(s, c); P.x.globalAlpha = .93; P.x.fillStyle = g; P.x.fillRect(0, 0, 768, 192); P.x.globalAlpha = .35; P.poly([[.3, 0], [.38, 0], [.52, 1], [.44, 1]], null, '#ffffff'); P.poly([[.57, 0], [.6, 0], [.74, 1], [.71, 1]], null, '#ffffff'); P.x.globalAlpha = 1; });
      const V = brim(C, { arc: 1.22, pow: .4, w: () => .052, y: (a, t) => -t * .022 - t * t * .006, th: .0028 }, vis);
      tube(Array.from({ length: 41 }, (_, i) => V.at(-1.21 + i * .0605, .995)), .0022 * H, solid('#353740', 'hard'));
      for (const a of [1.22, -1.22]) plate(C.pt(a, .13, .0042 * H), nrm(C, a, .13), rect(.02 * H, .017 * H), .004 * H, solid('#a98a5c', 'metal'), .001 * H); },
    hw21() { const sand = (tag, Hh) => painted(tag, 1024, Hh, 'canvas_sand', '#b8a180', P => { if (tag === 'crown') { for (const u of [0, .25, .5, .75]) P.seam(u || .995, 0, 1, 'rgba(118,80,60,.6)'); for (const u of [.12, .15, .18, .82, .85, .88]) { P.x.fillStyle = '#4a3c2c'; P.x.fillRect(P.X(u) - 4, P.Y(.68), 8, 46); } P.row(.86, 'rgba(118,80,60,.6)'); } else { P.row(.86, 'rgba(118,80,60,.65)'); P.row(.95, 'rgba(118,80,60,.65)'); P.line([[0, .99], [1, .99]], '#b28a54', 6); } });
      const C = crown({ drop: .014, top: .016, prof: [[0, 1], [.5, .97], [.76, .88], [.9, .72], [.97, .45], [1, 0]] }, sand('crown', 320));
      const Br = brim(C, { w: () => .058, y: (a, t) => -t * .012 }, sand('brim', 192));
      band(C, .03, .17, painted('belt', 1024, 48, 'leather_burgundy', '#783e54', P => { for (let u = .02; u < 1; u += .085) P.fill(u, u + .022, 0, 1, 'canvas_sand', '#b8a180'); }), .0026);
      const cells = painted('cells', 128, 96, 'composite_charcoal', '#293a5d', P => { for (let u = 0; u <= 1; u += .25) P.line([[u, 0], [u, 1]], '#8db6ea', 3); for (let v = 0; v <= 1; v += .333) P.line([[0, v], [1, v]], '#8db6ea', 3); P.poly([[.1, 0], [.35, 0], [.75, 1], [.5, 1]], null, 'rgba(200,220,255,.18)'); });
      for (const a of [.72, -.72, 2.3, -2.3]) { const P3 = (u, v, up) => { const p = Br.at(a + (u - .5) * (.6 - .14 * v), lerp(.2, .88, v)); return [p[0], p[1] + up * H, p[2]]; };
        sheet(4, 4, (u, v) => P3(u, v, .0052), 'HeadgearSolar' + (np++), cells, () => 1); tube([[0, 0], [1, 0], [1, 1], [0, 1]].flatMap(([u, v], i, l) => { const q = l[(i + 1) % 4]; return [0, .25, .5, .75].map(t => P3(lerp(u, q[0], t), lerp(v, q[1], t), .0045)); }), .0016 * H, solid('#aeb4c4', 'metal'), true); }
      const shade = painted('shade', 512, 256, 'canvas_rust', '#a45a41', P => { for (const u of [.33, .66]) P.seam(u); P.line([[0, .03], [1, .03]], '#b28a54', 9); P.line([[.008, 0], [.008, 1]], '#b28a54', 9); P.line([[.992, 0], [.992, 1]], '#b28a54', 9); P.row(.9); });
      sheet(40, 14, (u, v) => { const a = lerp(1.75, 2 * Math.PI - 1.75, u), d = 1 - v, y = C.yb(a) + .002 * H - d * (.092 + .014 * Math.sin(u * Math.PI)) * H, r = Math.max(C.base(a) + .004 * H, head(a, Math.max(y, lo)) + .006 * H) + d * .012 * H + d * .004 * H * Math.sin(u * 26); return PT(a, r, y); }, 'HeadgearShade' + (np++), shade, (u, v) => .82 + .2 * v); },
    hw22() { western('composite_charcoal', '#353740', '#783e54', true); },
    hw23() { const fe = (tag, Hh, hex = '#49394f') => painted(tag, 1024, Hh, 'felt_plum', hex, P => { P.dots(40, 0, 1, ['#8a6a98', '#1d1424'], 20, 60, 6, .09); if (tag === 'crown') { P.seam(.12, 0, 1, 'rgba(200,180,220,.3)'); P.seam(.7, 0, 1, 'rgba(200,180,220,.3)'); P.poly([[.6, 0], [.63, 0], [.7, .42], [.66, .42]], null, '#b68492'); } });
      const lean = (p, a, f) => { const q = sm(f * 1.7), side = Math.sin(Math.min(1, f * 1.2) * Math.PI); return [p[0] - .026 * H * q, p[1] - .03 * H * Math.max(0, -Math.sin(a)) * side + .006 * H * Math.max(0, Math.sin(a)) * side, p[2] - .006 * H * q]; };
      const C = crown({ drop: .022, top: .02, def: lean, prof: [[0, 1], [.14, 1.08], [.36, 1.22], [.56, 1.19], [.74, 1.02], [.88, .73], [.97, .4], [1, 0]] }, fe('crown', 384));
      band(C, 0, .13, painted('rim', 1024, 48, 'composite_charcoal', '#353740', P => P.row(.5, 'rgba(200,200,225,.4)')), .003);
      const path = Array.from({ length: 24 }, (_, i) => { const t = i / 23; return C.pt(lerp(-2.0, 1.0, t), .18 + .55 * sm(t * 1.3 - .1) + .05 * Math.sin(t * 9), .0016 * H); });
      tube(path, .0022 * H, solid('#8db6ea', 'metal')); for (const t of [3, 9, 15, 21]) ball(path[t], .0036 * H, solid('#d6ecff', 'metal'), [1, 1, 1], 8);
      const a = 1.25, q = C.pt(a, .17, .004 * H), n = nrm(C, a, .17); plate(q, n, rect(.03 * H, .022 * H), .0055 * H, solid('#c9cdda', 'metal'), .001 * H);
      const nn = V3(...n), o = V3(...q).addScaledVector(nn, .0075 * H); plate(o.toArray(), n, rect(.021 * H, .009 * H), .001 * H, solid('#232733')); for (const d of [-.006, 0, .006]) { const x = V3(0, 1, 0).cross(nn).normalize(); ball(o.clone().addScaledVector(x, d * H).addScaledVector(nn, .0016 * H).toArray(), .0022 * H, solid('#8db6ea', 'metal'), [1, 1, .6], 8); }
      const b = o.clone().add(V3(0, .012 * H, 0)); tube([b.toArray(), b.clone().add(V3(.003 * H, .03 * H, -.006 * H)).toArray()], .0014 * H, solid('#aeb4c4', 'metal')); ball(b.clone().add(V3(.003 * H, .031 * H, -.006 * H)).toArray(), .0032 * H, solid('#8db6ea', 'metal')); },
    hw24() { boonie('ripstop_slate', '#586c90', '#783e54', true); },
    hw25() { const le = (tag, Hh, draw) => painted(tag, 1024, Hh, 'leather_tobacco', '#76503c', P => { P.dots(70, 0, 1, ['#3d2417', '#b98a68'], 8, 34, 51, .12); if (draw) draw(P); });
      const C = crown({ drop: .006, top: .084, loose: .005, free: true, prof: [[0, 1], [.3, .98], [.6, 1.0], [.85, 1.08], [.9, 1.09], [.905, 1.02], [.91, .7], [.915, .35], [.92, 0], [1, 0]] }, le('crown', 384, P => { for (const u of [0, .33, .67]) P.seam(u || .995, 0, .9); P.row(.84); P.poly([[.6, .3], [.67, .3], [.68, .72], [.64, .72], [.64, .9], [.6, .9]], 'leather_tobacco', '#b28a54'); for (const [u, v] of [[.62, .36], [.655, .36], [.66, .66], [.62, .84]]) { P.x.fillStyle = '#5a431f'; P.x.beginPath(); P.x.arc(P.X(u), P.Y(v), 7, 0, 7); P.x.fill(); } }), null, 60);
      const Br = brim(C, { w: () => .037, y: (a, t) => -t * .006 + t * t * t * .02 * Math.abs(Math.sin(a)) - t * .006 * Math.max(0, Math.cos(a)), th: .0045 }, le('brim', 128, P => { P.row(.9); }));
      tube(Array.from({ length: 96 }, (_, i) => Br.at(-Math.PI + i / 96 * 2 * Math.PI, 1)), .0021 * H, painted('edge', 64, 32, 'leather_tobacco', '#5d3c2c'), true, 192);
      band(C, .02, .19, painted('belt', 1024, 64, 'leather_burgundy', '#5a3430', P => { P.row(.16); P.row(.84); }), .0028);
      const brass = solid('#b28a54', 'metal'), glass = solid('#4d5f86', 'metal');
      for (const a of [-.42, .42]) { const q = C.pt(a, .16, .008 * H), n = V3(...nrm(C, a, .16)), at = d => q.map((v, i) => v + n.getComponent(i) * d * H);
        const ring = (d, r, t) => { const g = new THREE.TorusGeometry(r * H, t * H, 8, 28); g.lookAt(n); g.translate(...at(d)); add(g, brass); };
        const cyl = new THREE.CylinderGeometry(.021 * H, .022 * H, .012 * H, 28, 1, true); cyl.rotateX(Math.PI / 2); cyl.lookAt(n); cyl.translate(...at(.002)); add(cyl, painted('cup', 64, 32, 'leather_tobacco', '#4a3426'));
        ring(.009, .02, .0042); ring(-.002, .022, .0028); const lens = new THREE.SphereGeometry(.019 * H, 24, 10, 0, 2 * Math.PI, 0, Math.PI / 2); lens.rotateX(Math.PI / 2); lens.scale(1, 1, .3); lens.lookAt(n); lens.translate(...at(.0075)); add(lens, glass);
        ball(at(.0135).map((v, i) => v + [(-.006) * H, .007 * H, 0][i]), .0028 * H, solid('#c8d8f0', 'metal'), [1.4, 1, .5], 8); }
      tube([C.pt(-.14, .17, .016 * H), C.pt(0, .18, .019 * H), C.pt(.14, .17, .016 * H)], .0038 * H, brass);
      for (const a of [1.0, -1.0]) plate(C.pt(a, .1, .0045 * H), nrm(C, a, .1), rect(.016 * H, .019 * H), .003 * H, brass, .0008 * H); },
    hw26() { const silver = solid('#aeb4c4', 'metal'), y = a => lvl + .008 * H - .022 * H * back(a), R = a => head(a, y(a)) + .0035 * H;
      const wrap = (f0, f1, out, spec) => sheet(NA, 4, (u, v) => { const a = U(u), yy = y(a) + lerp(f0(a), f1(a), v) * H; return PT(a, head(a, yy) + out * H, yy); }, 'HeadgearCirclet' + (np++), spec, () => 1);
      const peak = a => .004 + .014 * Math.exp(-((a / .32) ** 2)) + .008 * Math.max(0, Math.cos(a)) * Math.abs(Math.sin(a * 6)) ** 6;
      wrap(() => -.0065, peak, .0042, painted('silver', 1024, 64, 'composite_silver', '#aeb4c4', P => { P.row(.2, '#6e7488'); for (let u = 0; u < 1; u += 1 / 24) P.line([[u, .2], [u + .02, .9]], '#8b7fc0', 7); }));
      for (const [f, t] of [[() => -.008, .0017], [a => peak(a), .0013]]) tube(Array.from({ length: 144 }, (_, i) => { const a = -Math.PI + i / 144 * 2 * Math.PI, yy = y(a) + f(a) * H; return PT(a, head(a, yy) + .0048 * H, yy); }), t * H, silver, true, 288);
      const gems = [[0, .0125, .036, '#8db6ea'], [-.4, .007, .021, '#aaa0c7'], [.4, .007, .021, '#aaa0c7'], [-.82, .0062, .019, '#8db6ea'], [.82, .0062, .019, '#8db6ea'], [-1.3, .0048, .014, '#aaa0c7'], [1.3, .0048, .014, '#aaa0c7']];
      for (const [a, w, h, c] of gems) { const g = new THREE.OctahedronGeometry(1); g.scale(w * H, h * H, w * .7 * H); g.rotateY(a); g.translate(...PT(a, R(a) + .005 * H, y(a) + h * .55 * H)); add(g, solid(c, 'metal'));
        plate(PT(a, R(a) + .006 * H, y(a) + .002 * H), [Math.sin(a), 0, Math.cos(a)], ngon(6, w * .95 * H), .0018 * H, silver); }
      const hy = top + .032 * H, HR = .062 * H, hz = cz - .006 * H, halo = painted('halo', 512, 16, 'composite_silver', '#aaa0c7', P => { const g = P.x.createLinearGradient(0, 0, 512, 0); for (const [s, c] of [[0, '#aaa0c7'], [.25, '#8db6ea'], [.5, '#e4eeff'], [.75, '#c2a6e6'], [1, '#aaa0c7']]) g.addColorStop(s, c); P.x.fillStyle = g; P.x.fillRect(0, 0, 512, 16); });
      const ring = (r, t) => sheet(96, 10, (u, v) => { const a = U(u), w = v * 2 * Math.PI, rr = r + Math.cos(w) * t; return [Math.sin(a) * rr, hy + Math.sin(w) * t * .7 - Math.cos(a) * .006 * H, hz + Math.cos(a) * rr]; }, 'HeadgearHalo' + (np++), halo, () => 1.15);
      ring(HR, .0042 * H);
      for (const a of [-1.5, 1.5]) { const q = PT(a, R(a) + .006 * H, y(a) + .004 * H); tube([q, [Math.sin(a) * HR * 1.02, lerp(q[1], hy, .6), hz], [Math.sin(a) * HR, hy - .002 * H, hz]], .0018 * H, silver); ball([Math.sin(a) * HR, hy, hz], .0052 * H, silver); } },
    hw27() { const shell = (tag, W, Hh, draw) => painted(tag, W, Hh, 'fleece_charcoal', '#353740', P => { P.dots(Hh, 0, 1, ['#6a6c7c', '#17181f'], 4, 14, 61, .25); if (draw) draw(P); });
      const C = crown({ drop: .034, top: .032, loose: .006, prof: [[0, 1], [.35, 1.02], [.6, .97], [.78, .85], [.9, .64], [.975, .34], [1, 0]] }, shell('crown', 1024, 320, P => { for (const [u0, u1] of [[.12, .3], [.7, .88]]) P.fill(u0, u1, 0, 1, 'canvas_rust', '#783e54'); for (const u of [.12, .3, .5, .7, .88, 0]) P.seam(u || .995); }));
      const fur = (tag, W, Hh) => painted(tag, W, Hh, 'fleece_rose', '#e3d4ba', P => { P.dots(W * Hh / 260, 0, 1, ['#fff4e0', '#bfa784', '#f3e6cc', '#cdb696'], 4, 12, 71, .75); });
      const lump = (a, v) => .0032 * H * (Math.sin(a * 43 + v * 31) * Math.sin(a * 17 - v * 53));
      sheet(48, 14, (u, v) => { const a = lerp(-1.02, 1.02, u), puff = Math.sin(v * Math.PI) ** .6 * Math.sin(Math.min(1, Math.min(u, 1 - u) * 5) * Math.PI / 2); const p = C.pt(a, lerp(.0, .46, v) * (1 - .12 * (a / 1.02) ** 2), (.003 + .011 * puff) * H + lump(a, v)); return p; }, 'HeadgearFur' + (np++), fur('front', 512, 192), (u, v) => .88 + .16 * v);
      for (const s of [-1, 1]) { const flap = (u, v, out) => { const d = 1 - v, a0 = lerp(.98, 1.18, d * d), a1 = lerp(2.55, 2.0, d * d), a = s * lerp(a0, a1, u), edge = Math.abs(u - .5) * 2, y = C.yb(a) + .012 * H - d * (.096 - .02 * edge * edge) * H, r = Math.max(head(a, Math.max(y, lo)), head(a, Math.max(y + .012 * H, lo)) * .98) + out + d * .003 * H; return PT(a, r, y); };
          sheet(16, 18, (u, v) => flap(u, v, .0105 * H), 'HeadgearFlap' + (np++), shell('flap', 512, 384, P => { P.fill(0, 1, .42, .58, 'canvas_rust', '#783e54'); P.row(.44); P.row(.56); P.seam(.5, 0, .42); }), (u, v) => .9 + .1 * v);
          sheet(16, 18, (u, v) => flap(u, v, .0035 * H + lump(u * 3, v) * .6), 'HeadgearFlapFur' + (np++), fur('inner', 256, 256), () => .9);
          tuftCord(Array.from({ length: 41 }, (_, i) => { const t = i / 40, [u, v] = t < .33 ? [0, 1 - t / .33] : t < .67 ? [(t - .33) / .34, 0] : [1, (t - .67) / .33], p = flap(u, v, .0075 * H), w = 1 + .3 * Math.sin(i * 4.1); return [p[0], p[1] + lump(i, v) * .5 * w, p[2]]; }), .0044 * H, fur('trim', 256, 32), 130);
          const b = flap(.5, .04, .012 * H); tube([b, [b[0] * 1.02, b[1] - .022 * H, b[2] + .006 * H], [b[0] * .98, b[1] - .046 * H, b[2] + .012 * H]], .0024 * H, solid('#783e54', 'cloth'));
          const bk = flap(.5, .5, .0125 * H); plate(bk, [bk[0], 0, bk[2] - cz], rect(.016 * H, .014 * H), .0025 * H, solid('#aeb4c4', 'metal'), .0008 * H); } },
    hw27p() { const plaid = (P, W, Hh) => { const x = P.x; x.fillStyle = '#7a2f2b'; x.fillRect(0, 0, W, Hh); for (const [st, off, w, c] of [[96, 10, 40, 'rgba(22,20,26,.62)'], [96, 62, 8, 'rgba(226,206,168,.6)'], [96, 78, 6, 'rgba(22,20,26,.5)']]) { x.fillStyle = c; for (let a = off; a < W; a += st) x.fillRect(a, 0, w, Hh); for (let a = off; a < Hh; a += st) x.fillRect(0, a, W, w); } x.fillStyle = 'rgba(255,230,205,.07)'; for (let a = 0; a < W + Hh; a += 5) x.fillRect(a % W, 0, 2, Hh); }; const shell = (tag, W, Hh, draw) => painted(tag, W, Hh, 'fleece_charcoal', '#353740', P => { plaid(P, W, Hh); if (draw) draw(P); });
      const C = crown({ drop: .034, top: .032, loose: .006, prof: [[0, 1], [.35, 1.02], [.6, .97], [.78, .85], [.9, .64], [.975, .34], [1, 0]] }, shell('crown', 1024, 320, P => { for (const [u0, u1] of [[.12, .3], [.7, .88]]) 0; for (const u of [.12, .3, .5, .7, .88, 0]) P.seam(u || .995); }));
      const fur = (tag, W, Hh) => painted(tag, W, Hh, 'fleece_rose', '#cdb78f', P => { P.dots(W * Hh / 260, 0, 1, ['#e8d6ae', '#a78d62', '#dcc79c', '#b99f73'], 4, 12, 71, .75); });
      const lump = (a, v) => .0032 * H * (Math.sin(a * 43 + v * 31) * Math.sin(a * 17 - v * 53));
      sheet(48, 14, (u, v) => { const a = lerp(-1.02, 1.02, u), puff = Math.sin(v * Math.PI) ** .6 * Math.sin(Math.min(1, Math.min(u, 1 - u) * 5) * Math.PI / 2); const p = C.pt(a, lerp(.0, .46, v) * (1 - .12 * (a / 1.02) ** 2), (.003 + .011 * puff) * H + lump(a, v)); return p; }, 'HeadgearFur' + (np++), fur('front', 512, 192), (u, v) => .88 + .16 * v);
      for (const s of [-1, 1]) { const flap = (u, v, out) => { const d = 1 - v, a0 = lerp(.98, 1.18, d * d), a1 = lerp(2.55, 2.0, d * d), a = s * lerp(a0, a1, u), edge = Math.abs(u - .5) * 2, y = C.yb(a) + .012 * H - d * (.096 - .02 * edge * edge) * H, r = Math.max(head(a, Math.max(y, lo)), head(a, Math.max(y + .012 * H, lo)) * .98) + out + d * .003 * H; return PT(a, r, y); };
          sheet(16, 18, (u, v) => flap(u, v, .0105 * H), 'HeadgearFlap' + (np++), shell('flap', 512, 384, P => { P.seam(.5, 0, .42); }), (u, v) => .9 + .1 * v);
          sheet(16, 18, (u, v) => flap(u, v, .0035 * H + lump(u * 3, v) * .6), 'HeadgearFlapFur' + (np++), fur('inner', 256, 256), () => .9);
          tuftCord(Array.from({ length: 41 }, (_, i) => { const t = i / 40, [u, v] = t < .33 ? [0, 1 - t / .33] : t < .67 ? [(t - .33) / .34, 0] : [1, (t - .67) / .33], p = flap(u, v, .0075 * H), w = 1 + .3 * Math.sin(i * 4.1); return [p[0], p[1] + lump(i, v) * .5 * w, p[2]]; }), .0044 * H, fur('trim', 256, 32), 130);
          const b = flap(.5, .04, .012 * H); tube([b, [b[0] * 1.02, b[1] - .022 * H, b[2] + .006 * H], [b[0] * .98, b[1] - .046 * H, b[2] + .012 * H]], .0024 * H, solid('#4a2f22', 'cloth'));
          const bk = flap(.5, .5, .0125 * H); plate(bk, [bk[0], 0, bk[2] - cz], rect(.016 * H, .014 * H), .0025 * H, solid('#aeb4c4', 'metal'), .0008 * H); } }
  };

  function newsboy(_, tile, hex, panels, ribs) {
    const C = crown({ drop: .02, top: .022, loose: .004, prof: [[0, 1], [.16, 1.05], [.42, 1.24], [.6, 1.26], [.74, 1.12], [.86, .86], [.94, .56], [1, 0]], def: (p, a, f) => [p[0], p[1] - .008 * H * Math.max(0, Math.cos(a)) * Math.sin(f * Math.PI), p[2] + .007 * H * Math.sin(Math.min(1, f * 1.3) * Math.PI)] },
      painted('crown', 1024, 384, tile, hex, P => { if (ribs) for (let p = 0; p < panels; p++) for (let i = 1; i < 9; i++) { const u = (p + i / 9) / panels; P.line([[u, 0], [u, 1]], 'rgba(30,14,6,.4)', 5); P.line([[u + .004, 0], [u + .004, 1]], 'rgba(255,215,170,.18)', 3); }
        sixPanel(P, panels, .5, ribs ? 'rgba(245,220,180,.3)' : '#c99a5b'); P.shade(.6, 1, 'rgba(255,230,200,0)', 'rgba(255,230,200,.1)'); }), null, 36);
    band(C, 0, .09, painted('band', 1024, 48, tile, hex, P => { P.row(.3, '#b8a180'); if (ribs) for (let u = 0; u < 1; u += .012) P.line([[u, 0], [u, 1]], 'rgba(30,14,6,.35)', 4); }), .0026);
    brim(C, { arc: 1.0, pow: .6, w: () => .029, y: (a, t) => -t * .014 - t * .01 * Math.sin(a) ** 2 }, painted('bill', 512, 96, tile, hex, P => { if (ribs) for (let u = 0; u < 1; u += .03) P.line([[u, 0], [u, 1]], 'rgba(30,14,6,.38)', 5); billStitch(P, ribs ? 'rgba(245,220,180,.45)' : '#c99a5b'); }));
    G.C = C;
  }
  function boonie(tile, hex, loopHex, geo) {
    const draw = (P, ring) => { if (geo) { let s = 3; const r = () => ((s = s * 1664525 + 1013904223 | 0) >>> 0) / 4294967296, cols = ['#783e54', '#8a92a8', '#353740', '#586c90', '#783e54', '#3f4a68'];
          for (let i = 0; i < 110; i++) { const u = r(), v = r() * 1.2 - .1, w = .03 + r() * .07, h = .14 + r() * .3; P.poly([[u, v], [u + w, v + h * (r() - .3)], [u + w * (.4 + r()), v + h], [u - w * r(), v + h * .6]], 'ripstop_slate', cols[i % 6]); } }
        else P.dots(90, 0, 1, ['#b8a180', '#8a5f38'], 10, 40, 15, .14); if (ring) { P.row(.28); P.row(.5); P.row(.72); P.row(.92); } else { P.row(.1); P.row(.82); for (const u of [0, .5]) P.seam(u || .995, 0, .82); } };
    const C = crown({ drop: .014, top: .018, prof: [[0, 1], [.55, .97], [.82, .93], [.91, .86], [.965, .62], [1, 0]] }, painted('crown', 1024, 320, tile, hex, P => draw(P)));
    brim(C, { w: () => geo ? .043 : .047, y: (a, t) => -t * .016 - t * t * .004 + t * t * .004 * Math.sin(a * 3) }, painted('brim', 1024, 160, tile, hex, P => draw(P, true)));
    const web = painted('web', 1024, 48, 'ripstop_charcoal', geo ? '#3a3c4a' : loopHex, P => { P.row(.2, 'rgba(200,200,215,.35)'); P.row(.8, 'rgba(200,200,215,.35)'); });
    band(C, .1, .28, web, .0022);
    for (const g of geo ? [0, 1, 2, 3, 4] : [0, 1, 2]) for (const d of [-.22, .22]) { const a = -Math.PI + (g + .5) * 2 * Math.PI / (geo ? 5 : 3) + d; band(C, .07, .31, solid(geo ? loopHex : '#353740', 'cloth'), .0044, a - .05, a + .05); }
    for (const a of [1.9, 2.15, -1.9, -2.15]) { const g = new THREE.TorusGeometry(.0042 * H, .0014 * H, 6, 14), n = V3(...nrm(C, a, .55)); g.lookAt(n); g.translate(...C.pt(a, .55, .0012 * H)); add(g, solid('#b28a54', 'metal')); }
    if (!geo) chinCord(C, solid('#353740', 'cloth'), .0019);
  }
  function western(tile, hex, bandHex, tech) {
    const draw = (P, ring) => { P.dots(80, 0, 1, tech ? ['#8a8c9c', '#15161c'] : ['#c99268', '#3b2214'], 8, 34, 81, .12);
      if (tech) { if (ring) { P.row(.75, 'rgba(190,190,210,.4)'); for (const u of [.1, .4, .6, .9]) { P.fill(u - .035, u + .035, .84, 1, 'composite_silver', '#b28a54'); } } else for (const [u0, u1] of [[.08, .22], [.78, .92], [.56, .66]]) { P.poly([[u0, .2], [u1, .2], [u1 - .03, .66], [u0 + .02, .66]], 'composite_charcoal', '#4a4d5c'); for (const u of [u0 + .02, u1 - .02]) { P.x.fillStyle = '#b28a54'; P.x.beginPath(); P.x.arc(P.X(u), P.Y(.27), 7, 0, 7); P.x.fill(); } } }
      else if (ring) { P.row(.86, 'rgba(230,200,160,.55)'); P.shade(.8, 1, 'rgba(255,220,170,0)', 'rgba(255,220,170,.3)'); } };
    const C = crown({ drop: .01, top: .048, loose: .005, prof: [[0, 1], [.35, .97], [.65, .91], [.84, .82], [.93, .66], [.98, .4], [1, 0]], def: (p, a, f) => { const q = sm((f - .55) / .4); return [p[0] * (1 - .2 * q * Math.exp(-(((Math.abs(a) - .55) / .3) ** 2))), p[1] - .032 * H * sm((f - .62) / .38) * Math.exp(-((p[0] / (.024 * H)) ** 2)), p[2]]; } }, painted('crown', 1024, 384, tile, hex, P => draw(P)), null, 40);
    const Br = brim(C, { w: a => .05 + .008 * Math.cos(a) ** 2, y: (a, t) => t * t * .046 * Math.sin(a) ** 2 - t * .016 * Math.max(0, Math.cos(a)) ** 2 - t * .008 * Math.max(0, -Math.cos(a)) ** 2 }, painted('brim', 1024, 192, tile, hex, P => draw(P, true)), painted('under', 256, 64, tile, hex));
    tube(Array.from({ length: 96 }, (_, i) => Br.at(-Math.PI + i / 96 * 2 * Math.PI, 1)), .002 * H, painted('edge', 64, 32, tile, hex), true, 192);
    band(C, .03, .17, painted('band', 1024, 48, 'leather_burgundy', bandHex, P => { if (!tech) for (let u = 0; u < 1; u += .03) { P.line([[u, .1], [u + .03, .9]], '#7c5a3c', 5); P.line([[u, .9], [u + .03, .1]], '#7c5a3c', 5); } P.row(.92, 'rgba(230,200,170,.4)'); }), .0028);
    const brass = solid('#b28a54', 'metal'), a = .72, q = C.pt(a, .1, .0055 * H), n = nrm(C, a, .1);
    plate(q, n, ngon(10, .0105 * H), .0022 * H, brass, .0007 * H); ball(C.pt(a, .1, .009 * H), .0038 * H, solid('#e0c48c', 'metal'));
    if (!tech) return;
    for (const s of [-1.5, 2.1, -2.4]) plate(C.pt(s, .1, .0042 * H), nrm(C, s, .1), rect(.022 * H, .016 * H), .003 * H, brass, .0008 * H);
    /* monocle: held on a short arm from the band, above the temple */
    const m = Br.at(.86, .06), o = [m[0] * 1.06, m[1] + .012 * H, cz + (m[2] - cz) * 1.1], d = V3(Math.sin(.72), -.06, Math.cos(.72)).normalize();
    tube([C.pt(1.15, .1, .004 * H), [o[0] * 1.08, o[1] + .006 * H, o[2] - .004 * H], o], .0028 * H, brass);
    const ring = new THREE.TorusGeometry(.017 * H, .0038 * H, 8, 28); ring.lookAt(d); ring.translate(...o); add(ring, brass);
    const lens = new THREE.CircleGeometry(.0165 * H, 28); lens.lookAt(d); lens.translate(...o); add(lens, { kind: 'lens', c: '#db9660', op: .55, ck: null });
    ball([o[0] - .004 * H, o[1] + .006 * H, o[2] + .004 * H], .0022 * H, solid('#ffe2b8', 'metal'), [1.5, 1, .4], 8);
  }
  if (G[id]) G[id]();
  else if (typeof moreHeadwear === 'function') moreHeadwear({ H, NA, V3, lerp, clamp, sm, head, PT, sheet, painted, solid, add, tube, ball, plate, rect, ngon, crown, band, brim, studs, nrm, chinCord, U, cz, eyeYc, lvl, top, lo, id });
}
