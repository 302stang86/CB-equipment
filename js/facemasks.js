/* Painted Frontier unisex face masks PF-FM-01..18. Each mask is draped over a smoothed copy of the actual head, so
   male and female get their own fit. a = angle round the head (0 = nose), y = height. */
window.printsReady = Promise.all([window.printsReady, ...'carbon_weave charcoal_rubber cool_polymer cream_filter_fabric khaki_canvas muted_visor_tint olive_rubber rust_polymer sage_canvas slate_knit worn_steel'.split(' ').map(n => new Promise((ok, no) => {
  const im = new Image(); im.onload = () => { HW_ART['fm_' + n] = im; ok(); }; im.onerror = () => no(new Error('missing tile ' + n)); im.src = 'assets/prints/fmt_' + n + '.png'; }))]).then(() => true);

function buildFaceMask(k) {
  const { S, H, parts, rigid, cz, eyeYc, skinGeo } = k, id = S.fm, E = eyeYc;
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  /* ---- the head as a radius map, then draped so cloth bridges from nose to cheek to chin ---- */
  const NA = 144, NY = 100, y0 = E - .13 * H, y1 = E + .085 * H, dY = (y1 - y0) / NY, dA = 2 * Math.PI / NA;
  const raw = Array.from({ length: NY + 1 }, () => new Float32Array(NA));
  { const p = skinGeo.attributes.position, idx = skinGeo.index ? skinGeo.index.array : null, n = idx ? idx.length : p.count;
    for (let t = 0; t < n; t += 3) { const v = [0, 1, 2].map(i => { const q = idx ? idx[t + i] : t + i, x = p.getX(q), y = p.getY(q), z = p.getZ(q) - cz; return [Math.atan2(x, z), y, Math.hypot(x, z)]; });
      if (v.every(q => q[1] < y0 || q[1] > y1) && !(Math.min(...v.map(q => q[1])) < y0 && Math.max(...v.map(q => q[1])) > y1)) continue;
      if (v.some(q => q[2] > .095 * H)) continue;
      for (let i = 1; i < 3; i++) { if (v[i][0] - v[0][0] > Math.PI) v[i][0] -= 2 * Math.PI; else if (v[0][0] - v[i][0] > Math.PI) v[i][0] += 2 * Math.PI; }
      const e = Math.max(...[[0, 1], [1, 2], [2, 0]].map(([i, j]) => Math.hypot((v[i][0] - v[j][0]) * .05 * H, v[i][1] - v[j][1]))), m = Math.max(2, Math.ceil(e / (dY * .5)));
      for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) { const a = i / m, b = j / m, c = 1 - a - b, q = [0, 1, 2].map(d => v[0][d] * c + v[1][d] * a + v[2][d] * b), jy = Math.round((q[1] - y0) / dY); if (jy < 0 || jy > NY) continue;
        const ia = ((Math.round((q[0] + Math.PI) / dA) % NA) + NA) % NA; raw[jy][ia] = Math.max(raw[jy][ia], q[2]); } } }
  const R0 = .05 * H, drape = slope => { const wy = Math.ceil(.03 * H / dY), wa = Math.ceil(.03 * H / (dA * R0)), off = [];
    for (let j = -wy; j <= wy; j++) for (let i = -wa; i <= wa; i++) off.push([i, j, slope * Math.hypot(i * dA * R0, j * dY)]);
    let g = raw.map((r, j) => r.map((_, i) => { let m = 0; for (const [di, dj, c] of off) { const jj = j + dj; if (jj < 0 || jj > NY) continue; const v = raw[jj][(i + di + NA) % NA] - c; if (v > m) m = v; } return m || .03 * H; }));
    for (let it = 0; it < 5; it++) g = g.map((r, j) => r.map((v, i) => Math.max(raw[j][i], (v * 4 + r[(i + 1) % NA] + r[(i + NA - 1) % NA] + g[Math.max(0, j - 1)][i] + g[Math.min(NY, j + 1)][i]) / 8)));
    return (a, y) => { const fy = clamp((y - y0) / dY, 0, NY - .001), fa = (((a + Math.PI) / dA) % NA + NA) % NA, j = Math.floor(fy), i = Math.floor(fa) % NA, e = fy - j, f = fa - Math.floor(fa), at = r => lerp(r[i], r[(i + 1) % NA], f); return lerp(at(g[j]), at(g[j + 1]), e); }; };
  const soft = drape(.55), close = drape(1.6);
  const PT = (a, r, y) => [Math.sin(a) * r, y, cz + Math.cos(a) * r];
  const pt = (a, y, off = 0, S2 = soft) => PT(a, S2(a, y) + off, y);
  /* the chin: the lowest point where the face still reaches forward */
  let chin = E - .05 * H; { const rm = close(0, E - .037 * H); while (chin > E - .085 * H && close(0, chin - .002 * H) > rm - .011 * H) chin -= .002 * H; }
  const Y = f => E + f * (E - chin);                        /* f = 0 eyes, -1 chin */

  /* ---- geometry helpers ---- */
  const sheet = (nu, nv, fn, name, spec, shade, keep) => {
    const pos = [], uv = [], col = [], idx = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv; pos.push(...fn(u, v)); uv.push(u, v); const s = shade ? shade(u, v) : .9 + .14 * v; col.push(s, s, s); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { if (keep && !keep((i + .5) / nu, (j + .5) / nv)) continue; const q = j * (nu + 1) + i; idx.push(q, q + 1, q + nu + 1, q + 1, q + nu + 2, q + nu + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    if (!spec.paint) { g.deleteAttribute('uv'); g.deleteAttribute('color'); }
    rigid(g, 'Mask' + name, Object.assign({ kind: 'cloth', ck: null, double: true, tex: false }, spec));
  };
  let np = 0;
  const painted = (tag, W, Hh, tile, hex, draw) => { const key = ['fm', id, tag].join(':'); if (!printMat(key)) { const P = hwPaint(W, Hh, 'fm_' + tile, hex); if (draw) draw(P); printMaterial(key, P.c, false); } return { paint: 'print:' + key }; };
  const solid = (c, kind = 'hard') => ({ c, ck: null, kind });
  const add = (geo, spec) => { for (const a of Object.keys(geo.attributes)) if (a !== 'position' && !(a === 'uv' && spec.paint)) geo.deleteAttribute(a); if (spec.paint) geo.setAttribute('color', new THREE.Float32BufferAttribute(new Array(geo.attributes.position.count * 3).fill(1), 3)); if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i)); rigid(geo, 'MaskPart' + (np++), Object.assign({ double: true, tex: false }, spec)); };
  const tube = (pts, r, spec, closed = false, seg) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V3(...p)), closed), seg || Math.max(24, pts.length * 2), r, 8, closed), spec);
  const ball = (p, r, spec, sc = [1, 1, 1]) => { const g = new THREE.SphereGeometry(r, 16, 12); g.scale(...sc); g.translate(...p); add(g, spec); };
  /* a flat ribbon strap following a path of [a, y] */
  const strap = (path, w, spec, off = .0026 * H) => { const c = new THREE.CatmullRomCurve3(path.map(([a, y]) => V3(a, y, 0)));
    sheet(64, 2, (u, v) => { const q = c.getPoint(u), y = q.y + (v - .5) * w; return pt(q.x, y, off + (v === .5 ? .0005 * H : 0), close); }, 'Strap' + (np++), spec, () => 1); };
  const band = (a0, y0a, yb, w, spec, off) => { const path = []; for (let i = 0; i <= 14; i++) { const t = i / 14; path.push([lerp(a0, 2 * Math.PI - a0, t), lerp(y0a, yb, Math.sin(Math.PI * t))]); } strap(path, w, spec, off); };
  const earLoop = (s, a, yTop, yBot, spec, w = .0042 * H) => { strap([[s * a, yTop], [s * (a + 1.5) / 2, lerp(yTop, Y(.02), .6)], [s * 1.52, Y(.0)], [s * 1.62, Y(-.2)]], w, spec, .0035 * H); strap([[s * a, yBot], [s * (a + 1.5) / 2, lerp(yBot, Y(-.3), .55)], [s * 1.52, Y(-.28)], [s * 1.62, Y(-.2)]], w, spec, .0035 * H); };

  /* a fabric or shell piece: half angle A, top(a) and bot(a) heights, off(s, v) stand-off (s = -1..1 across) */
  const piece = o => {
    const at = (u, v, extra = 0) => { const s = u * 2 - 1, a = s * o.A, y = lerp(o.bot(a), o.top(a), v); return pt(a, y, (o.off ? o.off(s, v) : .003 * H) + extra, o.surf || soft); };
    sheet(o.nu || 96, o.nv || 56, at, o.name || 'Shell' + (np++), o.spec, o.shade || ((u, v) => .9 + .14 * v), o.keep);
    if (o.rim) { const loop = []; for (let i = 0; i <= 20; i++) loop.push(at(i / 20, 1, .0004 * H)); for (let i = 1; i <= 8; i++) loop.push(at(1, 1 - i / 8, .0004 * H)); for (let i = 1; i <= 20; i++) loop.push(at(1 - i / 20, 0, .0004 * H)); for (let i = 1; i < 8; i++) loop.push(at(0, i / 8, .0004 * H));
      tube(loop, o.rim[0], o.rim[1], true, 220); }
    return at;
  };
  /* a short cylinder (filter canister, cap, stud) standing on the face at (a, y) */
  const can = (a, y, r, depth, body, face, ring, lift = .004 * H, turn = a) => { const n = V3(Math.sin(turn), -.06, Math.cos(turn)).normalize(), base = V3(...pt(a, y, lift)), q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), n);
    const place = (g, d) => { g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q)); const c = base.clone().addScaledVector(n, d); g.translate(c.x, c.y, c.z); return g; };
    add(place(new THREE.CylinderGeometry(r, r * 1.06, depth, 32, 1, true), depth / 2), body);
    add(place(new THREE.CylinderGeometry(r * .99, r * .99, .001 * H, 32), depth), face);
    const torus = (rr, t, d, spec) => { const g = new THREE.TorusGeometry(rr, t, 8, 36); g.rotateX(Math.PI / 2); add(place(g, d), spec); };
    torus(r * .98, r * .13, depth, ring); torus(r * 1.03, r * .07, depth * .42, ring); };
  const slots = (tag, hex, bar) => painted(tag, 128, 128, 'charcoal_rubber', hex, P => { for (let i = 1; i < 9; i++) P.line([[i / 9, .12], [i / 9, .88]], bar, 5); });
  /* a raised plate inside a polygon of [a, y] points; the outline gets a frame */
  const inPoly = (pl, a, y) => { let c = false; for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) if ((pl[i][1] > y) !== (pl[j][1] > y) && a < (pl[j][0] - pl[i][0]) * (y - pl[i][1]) / (pl[j][1] - pl[i][1]) + pl[i][0]) c = !c; return c; };
  const outline = (pl, n = 6) => pl.flatMap((p, i) => { const q = pl[(i + 1) % pl.length]; return Array.from({ length: n }, (_, t) => [lerp(p[0], q[0], t / n), lerp(p[1], q[1], t / n)]); });
  const patch = (pl, off, spec, frame, surf) => { const c = pl.reduce((s, p) => [s[0] + p[0] / pl.length, s[1] + p[1] / pl.length], [0, 0]), ol = outline(pl, 8), S2 = surf || soft, f = typeof off === 'function' ? off : () => off;
    sheet(ol.length, 10, (u, v) => { const p = ol[Math.round(u * ol.length) % ol.length], a = lerp(p[0], c[0], v), y = lerp(p[1], c[1], v); return pt(a, y, f(a, y), S2); }, 'Patch' + (np++), spec, () => 1);
    if (frame) tube(ol.filter((_, i) => i % 2 === 0).map(([a, y]) => pt(a, y, f(a, y) + .0004 * H, S2)), frame[0], frame[1], true, 160); };
  const mirror = pl => pl.map(([a, y]) => [-a, y]);
  const oval = (a, y, ra, ry, n = 20) => Array.from({ length: n }, (_, i) => [a + Math.cos(i / n * 2 * Math.PI) * ra, y + Math.sin(i / n * 2 * Math.PI) * ry]);

  const charcoal = solid('#272d35', 'cloth');
  /* cloth half masks: pleats, centre seam, binding and ear loops */
  const clothMask = o => { const A = o.A || 1.08, top = a => Y(o.topF || -.12) - (a / A) ** 2 * (o.topDrop || .2) * (E - chin), bot = a => Y(-1.08) + (a / A) ** 2 * .3 * (E - chin);
    const off = (s, v) => .0028 * H + (1 - s * s) * Math.sin(Math.PI * v) * (o.puff || .003) * H + (o.pleat ? Math.max(0, Math.sin((v * o.pleat + .15) * 2 * Math.PI)) * .0016 * H * (1 - s * s * .7) * (v > .1 && v < .85 ? 1 : 0) : 0);
    piece({ A, top, bot, off, spec: o.spec, rim: [.0017 * H, o.binding] });
    for (const s of [-1, 1]) earLoop(s, A - .02, top(A) - .002 * H, bot(A) + .003 * H, o.strap || o.binding); return { A, top, bot, off }; };
  /* full-face masks: a shell from forehead to chin with windows cut through it */
  const full = o => { const A = o.A || 1.38, w = a => Math.pow(Math.max(0, 1 - (a / A) ** 4), .5), top = a => lerp(Y(-.15), Y(o.topF || .68), w(a)), bot = a => lerp(Y(-.55), Y(-1.12), w(a));
    const off = (s, v) => .004 * H + (1 - s * s) * (o.bulge || .004) * H * Math.sin(Math.PI * clamp(v * 1.15, 0, 1));
    const offAt = (a, y) => off(a / A, clamp((y - bot(a)) / (top(a) - bot(a)), 0, 1));
    piece({ A, top, bot, off, spec: o.spec, nu: 144, nv: 96, rim: [.0028 * H, o.seal], keep: (u, v) => { const a = (u * 2 - 1) * A, y = lerp(bot(a), top(a), v); return !(o.windows || []).some(pl => inPoly(pl, a, y)); } });
    for (const pl of o.windows || []) { patch(pl, (a, y) => offAt(a, y) + .0012 * H, { kind: 'lens', c: o.lens || '#6f8fa3', op: .42, ck: null }, null); tube(outline(pl).map(([a, y]) => pt(a, y, offAt(a, y) + .001 * H)), o.frameR || .0024 * H, o.frame, true, 200); }
    for (const s of [-1, 1]) { can(s * (A - .03), Y(.12), .006 * H, .004 * H, charcoal, o.seal, o.seal, offAt(A, Y(.12))); strap([[s * A, Y(.38)], [s * 1.9, Y(.62)], [s * 2.6, Y(.35)], [s * Math.PI, Y(.05)]], .0075 * H, charcoal); strap([[s * A * .97, Y(-.55)], [s * 1.9, Y(-.3)], [s * 2.6, Y(-.12)], [s * Math.PI, Y(.05)]], .0075 * H, charcoal); }
    patch(oval(Math.PI, Y(.08), .42, .022 * H), .0046 * H, solid('#272d35', 'cloth'), null, close);
    return { offAt, A, top, bot }; };

  const G = {
    fm01() { const binding = solid('#384b46', 'cloth'); clothMask({ pleat: 3, binding, spec: painted('cloth', 512, 384, 'khaki_canvas', '#735b43', P => { for (const v of [.3, .52, .74]) { P.row(v, 'rgba(216,195,160,.5)'); P.line([[0, v - .03], [1, v - .03]], 'rgba(30,18,8,.3)', 6); } P.seam(.5, .72, 1, 'rgba(216,195,160,.8)');
        const x = P.x; for (const [u, v, rx, ry, al] of [[.28, .24, 46, 24, .55], [.34, .31, 22, 14, .5], [.23, .17, 16, 10, .55], [.68, .2, 30, 12, .3], [.39, .2, 9, 7, .6]]) { x.fillStyle = `rgba(32,26,24,${al})`; x.beginPath(); x.ellipse(P.X(u), P.Y(v), rx, ry, .5, 0, 7); x.fill(); } }) }); },
    fm02() { const binding = solid('#d8c3a0', 'cloth'); clothMask({ pleat: 4, binding, strap: solid('#384b46', 'cloth'), spec: painted('cloth', 512, 384, 'sage_canvas', '#637b64', P => { for (const v of [.28, .48, .68]) P.line([[0, v], [1, v]], 'rgba(20,36,28,.35)', 6); const x = P.x;
        const vine = Array.from({ length: 24 }, (_, i) => [.14 + i / 23 * .3, .14 + i / 23 * .42 + .045 * Math.sin(i * .55)]); P.line(vine, '#d8c3a0', 5);
        for (let i = 2; i < 23; i += 3) { const [u, v] = vine[i], s = i % 2 ? 1 : -1; x.fillStyle = '#c4d0a4'; x.beginPath(); x.ellipse(P.X(u) - s * 14, P.Y(v) - s * 14, 18, 8, s * .8 - .4, 0, 7); x.fill(); }
        for (const [i, c] of [[7, '#e29a78'], [15, '#efb28c'], [23, '#d8c3a0']]) { const [u, v] = vine[i]; for (let p = 0; p < 5; p++) { x.fillStyle = c; x.beginPath(); x.ellipse(P.X(u) + 11 * Math.cos(p * 1.257), P.Y(v) + 11 * Math.sin(p * 1.257), 9, 7, p * 1.257, 0, 7); x.fill(); } x.fillStyle = '#7a4a34'; x.beginPath(); x.arc(P.X(u), P.Y(v), 5, 0, 7); x.fill(); } }) }); },
    fm03() { const A = .98, top = a => Y(-.08) - (a / A) ** 2 * .22 * (E - chin), bot = a => Y(-1.08) + (a / A) ** 2 * .26 * (E - chin), off = (s, v) => .0025 * H + Math.pow(Math.max(0, 1 - s * s), .8) * Math.pow(Math.sin(Math.PI * clamp(.08 + v * .84, 0, 1)), .7) * .0095 * H;
      const at = piece({ A, top, bot, off, rim: [.0017 * H, solid('#899da4', 'cloth')], spec: painted('cup', 512, 384, 'cream_filter_fabric', '#e0d6bf', P => { for (const v of [.07, .93]) P.line([[.04, v], [.96, v]], '#899da4', 4, [3, 12]); P.line([[.06, .42], [.94, .42]], 'rgba(174,148,112,.5)', 4); }) });
      tube(Array.from({ length: 13 }, (_, i) => at(.32 + i * .03, .93 - .05 * Math.abs(i - 6) / 6, .0012 * H)), .0022 * H, solid('#aeb4bc', 'metal'));
      for (const s of [-1, 1]) { strap([[s * A, Y(-.4)], [s * 1.45, Y(.1)], [s * 2.4, Y(.35)], [s * Math.PI, Y(.42)]], .0034 * H, solid('#899da4', 'cloth')); strap([[s * A * .96, Y(-.85)], [s * 1.5, Y(-.62)], [s * 2.4, Y(-.45)], [s * Math.PI, Y(-.4)]], .0034 * H, solid('#899da4', 'cloth')); } },
    fm04() { const A = 1.32, w = a => Math.max(0, 1 - Math.abs(a) / A), top = a => Y(-.1) - (a / A) ** 2 * .2 * (E - chin), bot = a => Y(-.72) - Math.pow(w(a), 1.25) * .98 * (E - chin);
      const camo = painted('cloth', 1024, 512, 'sage_canvas', '#384b46', P => { let s = 5; const r = () => ((s = s * 1664525 + 1013904223 | 0) >>> 0) / 4294967296, cols = ['#31545b', '#a3ad7d', '#31545b', '#5a6b52', '#2b3936'];
        for (let i = 0; i < 46; i++) { const u = r(), v = r(), pts = []; for (let j = 0; j < 9; j++) { const t = j / 9 * 2 * Math.PI, m = .55 + r() * .9; pts.push([u + Math.cos(t) * .055 * m, v + Math.sin(t) * .09 * m]); } P.poly(pts, 'fm_sage_canvas', cols[i % 5]); } P.row(.05, 'rgba(216,195,160,.5)'); P.row(.95, 'rgba(216,195,160,.5)'); });
      piece({ A, top, bot, off: (s, v) => .0035 * H + (1 - Math.abs(s)) * Math.sin(v * 9) * .0007 * H + (1 - s * s) * (1 - v) * .002 * H, spec: camo, rim: [.0015 * H, solid('#31545b', 'cloth')] });
      for (const s of [-1, 1]) strap([[s * A, Y(-.5)], [s * 1.8, Y(-.42)], [s * 2.5, Y(-.34)], [s * Math.PI, Y(-.32)]], .009 * H, camo);
      const kn = pt(Math.PI, Y(-.32), .007 * H, close); ball(kn, .0085 * H, solid('#384b46', 'cloth'), [1.3, .9, .8]);
      for (const s of [-1, 1]) sheet(4, 8, (u, v) => { const p = pt(Math.PI + s * (.1 + .22 * v + (u - .5) * .2), Y(-.34) - v * .02 * H, .006 * H, close); return p; }, 'Tail' + (np++), camo, () => .9); },
    fm05() { const top = a => Y(-.12 - .22 * sm(Math.abs(a) / 1.2) - .16 * sm((Math.abs(a) - 1.6) / 1.4)), bot = a => Y(-1.62) + .1 * (E - chin) * sm((Math.abs(a) - .8) / 1.4);
      const rib = painted('knit', 1024, 256, 'slate_knit', '#323d55', P => { for (let i = 0; i < 56; i++) { P.line([[i / 56, 0], [i / 56, 1]], 'rgba(8,12,28,.5)', 7); P.line([[(i + .5) / 56, 0], [(i + .5) / 56, 1]], 'rgba(120,160,200,.5)', 5); } });
      const off = (a, v) => .0036 * H + .0022 * H * Math.sin(v * 13) * (1 - v) * .5;
      /* below the chin it follows the neck, not the shoulders */
      const neck = (a, y) => y >= Y(-1.05) ? soft(a, y) : Math.min(soft(a, y), close(a, Y(-1.2)) * (1 - sm((Y(-1.2) - y) / (.4 * (E - chin)))) + (close(Math.PI / 2, Y(-1.3)) + .006 * H + .004 * H * sm((Y(-1.3) - y) / (.3 * (E - chin)))) * sm((Y(-1.2) - y) / (.4 * (E - chin))));
      const gp = (a, y, o) => PT(a, neck(a, y) + o, y);
      sheet(192, 56, (u, v) => { const a = (u * 2 - 1) * Math.PI, y = lerp(bot(a), top(a), v); return gp(a, y, off(a, v)); }, 'Gaiter', rib, (u, v) => .86 + .18 * v);
      for (const [v, r, c] of [[1, .0026, '#849db0'], [0, .0028, '#466b91']]) tube(Array.from({ length: 96 }, (_, i) => { const a = -Math.PI + i / 96 * 2 * Math.PI; return gp(a, lerp(bot(a), top(a), v), off(a, v)); }), r * H, solid(c, 'cloth'), true, 192); },
    /* plain dark cloth face cover (Obsidian Directorate) */
    fmod() { const top = a => Y(-.12 - .22 * sm(Math.abs(a) / 1.2) - .16 * sm((Math.abs(a) - 1.6) / 1.4)), bot = a => Y(-1.62) + .1 * (E - chin) * sm((Math.abs(a) - .8) / 1.4);
      const rib = painted('knit', 1024, 256, 'slate_knit', '#1f2023', P => { for (let i = 0; i < 30; i++) { P.line([[i / 30, 0], [i / 30, 1]], 'rgba(6,6,8,.4)', 7); P.line([[(i + .5) / 30, 0], [(i + .5) / 30, 1]], 'rgba(120,120,124,.18)', 5); } });
      const off = (a, v) => .0036 * H + .0022 * H * Math.sin(v * 13) * (1 - v) * .5;
      /* below the chin it follows the neck, not the shoulders */
      const neck = (a, y) => y >= Y(-1.05) ? soft(a, y) : Math.min(soft(a, y), close(a, Y(-1.2)) * (1 - sm((Y(-1.2) - y) / (.4 * (E - chin)))) + (close(Math.PI / 2, Y(-1.3)) + .006 * H + .004 * H * sm((Y(-1.3) - y) / (.3 * (E - chin)))) * sm((Y(-1.2) - y) / (.4 * (E - chin))));
      const gp = (a, y, o) => PT(a, neck(a, y) + o, y);
      sheet(192, 56, (u, v) => { const a = (u * 2 - 1) * Math.PI, y = lerp(bot(a), top(a), v); return gp(a, y, off(a, v)); }, 'Gaiter', rib, (u, v) => .86 + .18 * v);
      for (const [v, r, c] of [[1, .0026, '#36373a'], [0, .0028, '#2a2b2e']]) tube(Array.from({ length: 96 }, (_, i) => { const a = -Math.PI + i / 96 * 2 * Math.PI; return gp(a, lerp(bot(a), top(a), v), off(a, v)); }), r * H, solid(c, 'cloth'), true, 192); },
    fm06() { let R = 0; for (let a = -1; a <= 1; a += .1) for (let y = Y(-1.1); y < Y(.6); y += .006 * H) R = Math.max(R, close(a, y));
      const A = 1.3, top = Y(.66), bot = a => Y(-1.28) + Math.pow(Math.abs(a) / A, 6) * .35 * (E - chin), rad = (a, y) => Math.max(lerp(R + .012 * H, close(A, y) + .012 * H, Math.pow(Math.abs(a) / A, 3)), close(a, y) + .007 * H);
      const at = (u, v) => { const a = (u * 2 - 1) * A, y = lerp(bot(a), top, v); return PT(a, rad(a, y), y); };
      sheet(64, 40, at, 'Visor', { kind: 'lens', c: '#d4eef5', op: .10, ck: null });
      const frame = solid('#31545b');
      tube(Array.from({ length: 41 }, (_, i) => at(i / 40, 1)), .0042 * H, frame);
      tube([...Array.from({ length: 12 }, (_, i) => at(0, 1 - i / 12)), ...Array.from({ length: 33 }, (_, i) => at(i / 32, 0)), ...Array.from({ length: 12 }, (_, i) => at(1, (i + 1) / 12))], .0011 * H, solid('#c0c9c3'), false, 160);
      band(A, top - .002 * H, top + .002 * H, .011 * H, solid('#31545b', 'cloth'), .004 * H);
      for (const s of [-1, 1]) { const p = at(.5 + s * .46, .95); ball(p, .0052 * H, solid('#c0c9c3', 'metal')); strap([[s * A, Y(-.35)], [s * 1.9, Y(-.15)], [s * 2.6, Y(.2)], [s * Math.PI, Y(.35)]], .005 * H, solid('#31545b', 'cloth')); strap([[s * A, rad ? top - .002 * H : top], [s * A, Y(-.35)]], .004 * H, solid('#31545b', 'cloth'), .008 * H); } },
    fm07() { const A = .92, top = a => Y(-.16) - Math.pow(Math.abs(a) / A, 1.3) * .36 * (E - chin), bot = a => Y(-1.08) + (a / A) ** 2 * .28 * (E - chin), off = (s, v) => .0035 * H + (1 - s * s) * Math.sin(Math.PI * clamp(.1 + v * .8, 0, 1)) * .007 * H;
      const rubber = painted('rubber', 512, 384, 'olive_rubber', '#4a5d56', P => { P.shade(.55, 1, 'rgba(255,255,255,0)', 'rgba(200,230,220,.18)'); P.line([[.5, .66], [.5, 1]], 'rgba(15,22,20,.6)', 6); });
      piece({ A, top, bot, off, spec: rubber, rim: [.0036 * H, solid('#272d35')] });
      const body = painted('can', 256, 64, 'olive_rubber', '#384b46', P => { P.row(.5, 'rgba(216,157,118,.5)'); }), face = slots('face', '#272d35', '#d89d76'), rust = solid('#c98e68', 'metal');
      for (const s of [-1, 1]) can(s * .66, Y(-.68), .0185 * H, .014 * H, body, face, rust, .006 * H, s * .8);
      can(0, Y(-.86), .0095 * H, .008 * H, charcoal, slots('exh', '#272d35', '#899da4'), rust, .01 * H);
      for (const s of [-1, 1]) { strap([[s * A, Y(-.55)], [s * 1.45, Y(.0)], [s * 2.3, Y(.42)], [s * Math.PI, Y(.55)]], .0055 * H, charcoal); strap([[s * A * .95, Y(-.88)], [s * 1.6, Y(-.7)], [s * 2.4, Y(-.35)], [s * Math.PI, Y(-.3)]], .0055 * H, charcoal); } },
    fm08() { contour('cool_polymer', '#31545b', '#92c1b8', false); },
    fm09() { const olive = painted('hood', 1024, 768, 'olive_rubber', '#637b64', P => { for (const [u, v] of [[.2, .35], [.8, .35], [.3, .15], [.7, .15], [.5, .93]]) P.line([[u - .07, v + .03], [u, v - .02], [u + .07, v + .02]], 'rgba(20,30,20,.3)', 9); P.shade(.6, 1, 'rgba(255,255,220,0)', 'rgba(255,255,220,.14)'); });
      const w = full({ spec: olive, seal: solid('#3d4a3e'), frame: solid('#cfb36e', 'metal'), frameR: .0032 * H, windows: [oval(.4, Y(.03), .27, .0175 * H), oval(-.4, Y(.03), .27, .0175 * H)], bulge: .005 });
      const ochre = solid('#cfb36e', 'metal');
      can(0, Y(-.7), .0215 * H, .02 * H, painted('can', 256, 64, 'charcoal_rubber', '#4a5648', P => { P.fill(0, 1, .3, .68, 'fm_worn_steel', '#cfb36e'); P.row(.16); }), slots('face', '#272d35', '#cfb36e'), ochre, w.offAt(0, Y(-.7)) + .002 * H);
      tube([pt(-.1, Y(.5), w.offAt(0, Y(.5)) + .001 * H), pt(0, Y(.56), w.offAt(0, Y(.56)) + .001 * H), pt(.1, Y(.5), w.offAt(0, Y(.5)) + .001 * H)], .0017 * H, ochre); },
    fm10() { const pl = [[0, Y(-.3)], [.45, Y(-.36)], [1.0, Y(-.46)], [.86, Y(-.86)], [.4, Y(-1.1)], [0, Y(-1.14)], [-.4, Y(-1.1)], [-.86, Y(-.86)], [-1.0, Y(-.46)], [-.45, Y(-.36)]];
      const off = (a, y) => .004 * H + Math.max(0, 1 - (a / 1.0) ** 2) * .006 * H;
      const mesh = painted('mesh', 512, 512, 'worn_steel', '#4f606a', P => {});
      patch(pl, off, mesh, [.0034 * H, solid('#272d35')]);
      /* the perforations: rows of dark hex pits lying on the plate */
      let row = 0; for (let y = Y(-1.0); y < Y(-.42); y += .0062 * H, row++) for (let a = -.84 + (row % 2) * .07; a < .85; a += .14) if (inPoly(pl, a, y) && inPoly(pl, a * 1.13, y)) { const p = pt(a, y, off(a, y) + .0006 * H), g = new THREE.CircleGeometry(.0024 * H, 6); g.lookAt(V3(Math.sin(a), 0, Math.cos(a))); g.translate(...p); add(g, solid('#161a20')); }
      tube([[-.6, Y(-.52)], [-.36, Y(-.9)], [0, Y(-1.02)], [.36, Y(-.9)], [.6, Y(-.52)]].map(([a, y]) => pt(a, y, off(a, y) + .0014 * H)), .0014 * H, solid('#899da4', 'metal'));
      for (const s of [-1, 1]) { can(s * .98, Y(-.5), .0048 * H, .004 * H, charcoal, charcoal, solid('#899da4', 'metal'), .005 * H); strap([[s * 1.0, Y(-.47)], [s * 1.5, Y(-.05)], [s * 2.4, Y(.1)], [s * Math.PI, Y(.12)]], .0055 * H, charcoal); strap([[s * .86, Y(-.86)], [s * 1.6, Y(-.62)], [s * 2.4, Y(-.45)], [s * Math.PI, Y(-.4)]], .0055 * H, charcoal); } },
    fm11() { const A = 1.08, spec = painted('cloth', 1024, 768, 'charcoal_rubber', '#272d35', P => { const teal = '#92c1b8';
        for (const s of [-1, 1]) { P.line([[.5 + s * .035, .78], [.5 + s * .035, .56], [.5 + s * .12, .48], [.5 + s * .2, .62], [.5 + s * .34, .66]], teal, 20); P.line([[.5 + s * .02, .4], [.5 + s * .11, .28], [.5 + s * .22, .34], [.5 + s * .3, .24]], teal, 14); P.line([[.5 + s * .27, .14], [.5 + s * .36, .24], [.5 + s * .43, .42]], '#d98a78', 13); P.line([[.5 + s * .1, .7], [.5 + s * .26, .8]], '#31545b', 9); P.seam(.5 + s * .24, 0, 1, 'rgba(146,193,184,.3)'); }
        P.seam(.5, .8, 1, 'rgba(146,193,184,.5)'); });
      clothMask({ A, puff: .006, topF: -.1, binding: solid('#31545b', 'cloth'), strap: solid('#31545b', 'cloth'), spec }); },
    fm12() { let R = 0; for (let a = -1; a <= 1; a += .1) for (let y = Y(-1.1); y < Y(.9); y += .006 * H) R = Math.max(R, close(a, y));
      const A = 1.42, top = a => Y(.98) - Math.pow(Math.abs(a) / A, 4) * .25 * (E - chin), bot = a => Y(-1.45) + Math.pow(Math.abs(a) / A, 2) * .55 * (E - chin);
      const rad = (a, y) => Math.max(lerp(R + .016 * H, close(A, y) + .012 * H, Math.pow(Math.abs(a) / A, 2.4)), close(a, y) + .009 * H);
      const win = (a, y) => Math.abs(a) < .62 && y > Y(-.12) && y < Y(.24);
      const shell = painted('shell', 1024, 512, 'charcoal_rubber', '#272d35', P => { P.shade(.6, 1, 'rgba(120,140,160,0)', 'rgba(120,140,160,.25)'); P.line([[.22, .08], [.5, .02], [.78, .08]], '#4f606a', 12); P.line([[.14, .16], [.14, .9]], 'rgba(0,0,0,.5)', 7); P.line([[.86, .16], [.86, .9]], 'rgba(0,0,0,.5)', 7); });
      const at = (u, v) => { const a = (u * 2 - 1) * A, y = lerp(bot(a), top(a), v); return PT(a, rad(a, y), y); };
      sheet(144, 96, at, 'Hood', shell, (u, v) => .88 + .18 * v, (u, v) => { const a = (u * 2 - 1) * A; return !win(a, lerp(bot(a), top(a), v)); });
      for (const v of [0, 1]) tube(Array.from({ length: 41 }, (_, i) => at(i / 40, v)), .0028 * H, solid('#4f606a'));
      const wp = (a, y, o) => PT(a, rad(a, y) + o, y);
      sheet(24, 6, (u, v) => wp(lerp(-.62, .62, u), lerp(Y(-.12), Y(.24), v), -.0012 * H), 'Pane', solid('#24473c', 'metal'));
      const fr = [[-.62, Y(.24)], [.62, Y(.24)], [.62, Y(-.12)], [-.62, Y(-.12)]];
      tube(outline(fr, 12).map(([a, y]) => wp(a, y, .001 * H)), .0042 * H, solid('#4f606a', 'metal'), true, 200);
      tube(outline([[-.7, Y(.34)], [.7, Y(.34)], [.7, Y(-.22)], [-.7, Y(-.22)]], 12).map(([a, y]) => wp(a, y, .0006 * H)), .0016 * H, solid('#d89d76', 'metal'), true, 200);
      for (const s of [-1, 1]) { const y = Y(-.05), a = s * (A - .12); can(a, y, .0125 * H, .007 * H, solid('#d89d76', 'metal'), solid('#b87f5c', 'metal'), solid('#4f606a', 'metal'), rad(a, y) - soft(a, y)); }
      band(A - .04, Y(.62), Y(.9), .012 * H, solid('#4f606a', 'cloth'), .0045 * H);
      for (const s of [-1, 1]) strap([[s * A, Y(-.1)], [s * 2.0, Y(.15)], [s * 2.7, Y(.4)], [s * Math.PI, Y(.5)]], .0065 * H, solid('#4f606a', 'cloth')); },
    fm13() { const shell = painted('shell', 1024, 768, 'charcoal_rubber', '#444851', P => { for (const s of [-1, 1]) { P.line([[.5 + s * .05, .95], [.5 + s * .34, .82], [.5 + s * .4, .5]], 'rgba(150,170,185,.35)', 8); P.line([[.5 + s * .04, .5], [.5 + s * .22, .34], [.5 + s * .34, .42]], 'rgba(12,14,20,.55)', 9); P.line([[.5 + s * .12, .08], [.5 + s * .3, .24]], 'rgba(150,170,185,.35)', 7); } });
      const win = [[.09, Y(.24)], [.66, Y(.27)], [.72, Y(.02)], [.5, Y(-.24)], [.16, Y(-.18)]];
      const w = full({ spec: shell, seal: solid('#272d35'), frame: solid('#899da4', 'metal'), windows: [win, mirror(win)], bulge: .006 });
      const body = painted('can', 256, 64, 'charcoal_rubber', '#3a3e47', P => { P.row(.3); P.row(.7); }), steel = solid('#899da4', 'metal');
      for (const s of [-1, 1]) can(s * .66, Y(-.7), .019 * H, .015 * H, body, slots('face', '#272d35', '#899da4'), steel, w.offAt(.66, Y(-.7)) + .001 * H, s * .8);
      can(0, Y(-.86), .0095 * H, .009 * H, charcoal, slots('exh', '#272d35', '#899da4'), steel, w.offAt(0, Y(-.86)) + .003 * H); },
    fm14() { contour('carbon_weave', '#272d35', '#849db0', true); },
    fm15() { const hood = painted('hood', 1024, 768, 'worn_steel', '#4f606a', P => { for (const s of [-1, 1]) { P.seam(.5 + s * .41, 0, 1, 'rgba(200,215,225,.35)'); P.line([[.5 + s * .06, .95], [.5 + s * .36, .84]], 'rgba(15,20,26,.55)', 9); } });
      const win = [[-.42, Y(.42)], [.42, Y(.42)], [.86, Y(.24)], [.82, Y(-.14)], [.46, Y(-.34)], [-.46, Y(-.34)], [-.82, Y(-.14)], [-.86, Y(.24)]];
      const w = full({ spec: hood, seal: solid('#272d35'), frame: solid('#272d35'), frameR: .0042 * H, windows: [win], lens: '#5b7f95' });
      const lime = solid('#c4df78', 'metal'), o = (a, y) => w.offAt(a, y);
      tube(outline([[-.48, Y(.49)], [.48, Y(.49)], [.96, Y(.27)], [.92, Y(-.18)], [.5, Y(-.41)], [-.5, Y(-.41)], [-.92, Y(-.18)], [-.96, Y(.27)]], 8).map(([a, y]) => pt(a, y, o(a, y) + .0008 * H)), .0009 * H, lime, true, 220);
      const mod = [[-.42, Y(-.55)], [.42, Y(-.55)], [.5, Y(-.78)], [.26, Y(-1.0)], [-.26, Y(-1.0)], [-.5, Y(-.78)]];
      patch(mod, (a, y) => o(a, y) + .006 * H, solid('#272d35'), [.003 * H, solid('#4f606a', 'metal')]);
      for (let a = -.3; a <= .31; a += .1) tube([pt(a, Y(-.66), o(a, Y(-.66)) + .0072 * H), pt(a, Y(-.88), o(a, Y(-.88)) + .0072 * H)], .0011 * H, lime);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const y = Y(-.38 - i * .09), a = s * (.72 - i * .05); tube([pt(a, y, o(a, y) + .0012 * H), pt(a + s * .09, y, o(a, y) + .0012 * H)], .0012 * H, lime); } },
    fm16() { const shell = painted('shell', 1024, 768, 'worn_steel', '#444851', P => { for (const s of [-1, 1]) { P.line([[.5 + s * .04, .98], [.5 + s * .12, .72], [.5 + s * .38, .78]], 'rgba(216,195,160,.5)', 9); P.line([[.5 + s * .1, .45], [.5 + s * .34, .3], [.5 + s * .3, .05]], 'rgba(12,14,18,.6)', 10); } P.line([[.5, .98], [.5, .72]], 'rgba(12,14,18,.6)', 9); });
      const eye = [[.1, Y(.18)], [.3, Y(.27)], [.68, Y(.22)], [.6, Y(-.08)], [.2, Y(-.12)]];
      const w = full({ spec: shell, seal: solid('#272d35'), frame: solid('#d8c3a0'), frameR: .0028 * H, windows: [eye, mirror(eye)], lens: '#2c4050', bulge: .006 });
      const o = (a, y) => w.offAt(a, y), bone = solid('#d8c3a0'), grey = painted('plate', 256, 256, 'worn_steel', '#6c717d');
      for (const s of [1, -1]) { const cheek = [[.45, Y(-.3)], [.92, Y(-.18)], [.86, Y(-.62)], [.52, Y(-.8)]].map(([a, y]) => [a * s, y]); patch(cheek, (a, y) => o(a, y) + .003 * H, grey, [.0019 * H, bone]);
        patch([[.06, Y(.36)], [.55, Y(.44)], [.82, Y(.3)], [.5, Y(.34)]].map(([a, y]) => [a * s, y]), (a, y) => o(a, y) + .0032 * H, grey, [.0012 * H, solid('#272d35')]);
        can(s * .72, Y(-.84), .0105 * H, .009 * H, charcoal, slots('vent', '#272d35', '#d8c3a0'), solid('#6c717d', 'metal'), o(.72, Y(-.84)), s * .85); }
      patch([[0, Y(-.22)], [.13, Y(-.46)], [0, Y(-.4)], [-.13, Y(-.46)]], (a, y) => o(a, y) + .0016 * H, solid('#16181e'), null);
      patch([[-.46, Y(-.62)], [.46, Y(-.62)], [.4, Y(-.98)], [0, Y(-1.06)], [-.4, Y(-.98)]], (a, y) => o(a, y) + .0026 * H, solid('#272d35'), [.002 * H, solid('#6c717d', 'metal')]);
      for (let i = -3; i <= 3; i++) for (const [t, b] of [[-.66, -.8], [-.83, -.97 + Math.abs(i) * .025]]) { const a = i * .11; patch([[a - .043, Y(t)], [a + .043, Y(t)], [a + .036, Y(b)], [a - .036, Y(b)]], (aa, y) => o(aa, y) + .005 * H, bone, null); } },
    fm17() { const A = 1.06, top = a => Y(-.3) - Math.abs(a) * .06 * (E - chin) + Math.max(0, 1 - Math.abs(a) / .3) * .16 * (E - chin), bot = a => Y(-1.12) + (a / A) ** 2 * .36 * (E - chin), off = (s, v) => .004 * H + (1 - s * s) * Math.sin(Math.PI * clamp(.15 + v * .75, 0, 1)) * .007 * H;
      const shell = painted('shell', 1024, 512, 'rust_polymer', '#804d40', P => { P.poly([[.44, 1], [.56, 1], [.54, .42], [.5, .2], [.46, .42]], 'fm_charcoal_rubber', '#272d35'); for (const s of [-1, 1]) { P.line([[.5 + s * .1, .9], [.5 + s * .2, .56], [.5 + s * .42, .62]], '#92c1b8', 8); P.line([[.5 + s * .12, .3], [.5 + s * .24, .14], [.5 + s * .38, .3]], 'rgba(20,10,10,.55)', 9); P.line([[.5 + s * .28, .9], [.5 + s * .34, .72]], 'rgba(255,200,180,.35)', 7); } });
      const at = piece({ A, top, bot, off, spec: shell, rim: [.0028 * H, solid('#272d35')] });
      const o = (a, y) => off(a / A, clamp((y - bot(a)) / (top(a) - bot(a)), 0, 1));
      for (const s of [1, -1]) { patch([[.24, Y(-.46)], [.78, Y(-.44)], [.7, Y(-.76)], [.36, Y(-.84)]].map(([a, y]) => [a * s, y]), (a, y) => o(a, y) + .0028 * H, painted('cheek', 256, 256, 'rust_polymer', '#a8654f'), [.0016 * H, solid('#92c1b8', 'metal')]);
        const base = V3(...pt(s * .27, Y(-.92), o(s * .27, Y(-.92)) + .002 * H)), tip = base.clone().add(V3(s * .001 * H, .019 * H, .006 * H)), dir = tip.clone().sub(base), len = dir.length(), g = new THREE.CylinderGeometry(.0012 * H, .0058 * H, len, 16); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), dir.normalize()))); g.translate(...base.clone().add(tip).multiplyScalar(.5).toArray()); add(g, solid('#e3d4b2')); ball(tip.toArray(), .0012 * H, solid('#e3d4b2'));
        strap([[s * A, Y(-.48)], [s * 1.5, Y(-.1)], [s * 2.4, Y(.08)], [s * Math.PI, Y(.1)]], .0055 * H, charcoal); strap([[s * A * .96, Y(-.74)], [s * 1.6, Y(-.58)], [s * 2.4, Y(-.42)], [s * Math.PI, Y(-.38)]], .0055 * H, charcoal); }
      tube([[-.16, Y(-.4)], [0, Y(-.3)], [.16, Y(-.4)]].map(([a, y]) => pt(a, y, o(a, y) + .0016 * H)), .0019 * H, solid('#92c1b8', 'metal')); },
    fm18() { const shell = painted('shell', 1024, 768, 'cool_polymer', '#31545b', P => { for (const s of [-1, 1]) { P.seam(.5 + s * .42, 0, 1, 'rgba(200,215,220,.45)'); P.line([[.5 + s * .03, .97], [.5 + s * .3, .9], [.5 + s * .44, .68]], '#aeb8c4', 6); P.line([[.5 + s * .2, .1], [.5 + s * .36, .3]], '#aeb8c4', 6); } });
      const win = [...Array.from({ length: 9 }, (_, i) => [lerp(-.8, .8, i / 8), Y(.3 + .16 * Math.sin(Math.PI * i / 8))]), [.94, Y(.08)], [.72, Y(-.28)], [0, Y(-.36)], [-.72, Y(-.28)], [-.94, Y(.08)]];
      const w = full({ spec: shell, seal: solid('#272d35'), frame: solid('#d8c3a0'), frameR: .0032 * H, windows: [win], lens: '#5f7f99', bulge: .006 }), o = (a, y) => w.offAt(a, y), cream = painted('chin', 512, 256, 'cream_filter_fabric', '#d8c3a0');
      patch([[-.5, Y(-.56)], [.5, Y(-.56)], [.56, Y(-.8)], [.3, Y(-1.04)], [-.3, Y(-1.04)], [-.56, Y(-.8)]], (a, y) => o(a, y) + .0065 * H, cream, [.0028 * H, solid('#aeb8c4', 'metal')]);
      patch([[-.3, Y(-.66)], [.3, Y(-.66)], [.22, Y(-.9)], [-.22, Y(-.9)]], (a, y) => o(a, y) + .0082 * H, solid('#272d35'), null);
      for (let a = -.18; a <= .19; a += .09) tube([pt(a, Y(-.69), o(a, Y(-.69)) + .0092 * H), pt(a, Y(-.87), o(a, Y(-.87)) + .0092 * H)], .0012 * H, solid('#d8c3a0'));
      for (const s of [-1, 1]) { can(s * .74, Y(-.72), .0115 * H, .01 * H, solid('#aeb8c4', 'metal'), slots('intake', '#272d35', '#d8c3a0'), solid('#272d35'), o(.74, Y(-.72)), s * .85); for (let i = 0; i < 4; i++) { const a = s * (.92 + i * .09); tube([pt(a, Y(-.45), o(a, Y(-.45)) + .002 * H), pt(a, Y(-.75), o(a, Y(-.75)) + .002 * H)], .002 * H, solid('#272d35')); } } }
  };
  /* low shell respirators (08 and 14) */
  function contour(tile, hex, accent, weave) {
    const A = 1.0, top = a => Y(-.1) - Math.pow(Math.abs(a) / A, 1.1) * .34 * (E - chin), bot = a => Y(-1.08) + Math.abs(a / A) ** 1.6 * .34 * (E - chin), off = (s, v) => .0034 * H + (1 - s * s) * Math.sin(Math.PI * clamp(.12 + v * .8, 0, 1)) * .0065 * H;
    const spec = painted('shell', 1024, 768, tile, hex, P => { if (weave) for (let i = -20; i < 40; i++) { P.line([[i / 20, 0], [i / 20 + .42, 1]], 'rgba(132,157,176,.22)', 12); P.line([[i / 20 + .025, 0], [i / 20 + .445, 1]], 'rgba(0,0,0,.3)', 7); }
      P.line([[.5, 0], [.5, 1]], 'rgba(8,14,18,.6)', 7); for (const s of [-1, 1]) { P.line([[.5 + s * .06, .92], [.5 + s * .4, .58]], accent, 7); P.line([[.5 + s * .1, .08], [.5 + s * .38, .3]], 'rgba(8,14,18,.55)', 10); } P.shade(.6, 1, 'rgba(255,255,255,0)', 'rgba(220,240,240,.16)'); });
    piece({ A, top, bot, off, spec, rim: [.0032 * H, solid('#272d35')] });
    const o = (a, y) => off(a / A, clamp((y - bot(a)) / (top(a) - bot(a)), 0, 1));
    for (const s of [1, -1]) { const vent = (weave ? [[.2, Y(-.56)], [.68, Y(-.44)], [.6, Y(-.68)], [.24, Y(-.82)]] : [[.24, Y(-.5)], [.62, Y(-.5)], [.56, Y(-.8)], [.28, Y(-.8)]]).map(([a, y]) => [a * s, y]);
      patch(vent, (a, y) => o(a, y) + .0024 * H, solid('#1b2027'), [.0019 * H, solid(accent, 'metal')]);
      for (let i = 1; i < 4; i++) { const t = i / 4, p0 = [lerp(vent[0][0], vent[1][0], t), lerp(vent[0][1], vent[1][1], t)], p1 = [lerp(vent[3][0], vent[2][0], t), lerp(vent[3][1], vent[2][1], t)]; tube([p0, p1].map(([a, y]) => pt(a, lerp(y, (p0[1] + p1[1]) / 2, .25), o(a, y) + .0036 * H)), .0011 * H, solid(accent, 'metal')); }
      if (weave) patch([[.74, Y(-.46)], [.94, Y(-.5)], [.9, Y(-.66)], [.72, Y(-.66)]].map(([a, y]) => [a * s, y]), (a, y) => o(a, y) + .003 * H, solid(accent), null);
      strap([[s * A, Y(-.5)], [s * 1.5, Y(-.08)], [s * 2.4, Y(.1)], [s * Math.PI, Y(.12)]], .0055 * H, charcoal); strap([[s * A * .95, Y(-.76)], [s * 1.6, Y(-.6)], [s * 2.4, Y(-.45)], [s * Math.PI, Y(-.4)]], .0055 * H, charcoal); }
  }
  if (G[id]) G[id]();
}
