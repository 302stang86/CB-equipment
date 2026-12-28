/* Shared parts for the faction uniforms: insignia, plate carriers, belts, knee pads, vests, trousers and caps.
   Measurements are inches. Surfaces are (x, y, lift), so the same badge sits on a chest, a plate or a sleeve. */
const FAC = (() => { const PI = Math.PI, S2 = f => [1, -1].forEach(f), both = f => [0, 1].forEach(f);
  const paints = o => { for (const [n, v] of Object.entries(o)) csPaint(n, v); };
  paints({ fcBlack: '#2a2b2f|hard', fcBlack2: '#1d1e21|hard', fcWeb: '#303238|duty', fcWeb2: '#23252a|duty', fcSteel: '#a3a5a4|metal', fcSteelDk: '#6f7274|metal', fcGrey: '#55585c|hard', fcGreyDk: '#484b4f|hard', fcSilver: '#d2d2ca|duty', fcSilverEdge: '#8d9094|metal', fcPlateText: '#33363b|duty', fcFoam: '#26272b|hard' });
  const inset = (poly, k) => { const c = poly.reduce((s, q) => [s[0] + q[0] / poly.length, s[1] + q[1] / poly.length], [0, 0]); return poly.map(([x, y]) => [c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k]); };
  const circle = (x, y, r, n = 20) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 2 * PI) * r, y - Math.sin(i / n * 2 * PI) * r]);
  const star = (x, y, r, n, q) => Array.from({ length: n * 2 }, (_, i) => { const a = PI / 2 - i / (n * 2) * 2 * PI, d = i % 2 ? r * q : r; return [x + Math.cos(a) * d, y + Math.sin(a) * d]; });
  const shield = (x, y, r) => [[-.78, .92], [0, 1.08], [.78, .92], [.82, .1], [.62, -.45], [0, -1.08], [-.62, -.45], [-.82, .1]].map(([a, b]) => [x + a * r, y + b * r]);
  /* a flat shape of any outline laid on a surface */
  const flat = (k, surf, pts, o) => { const P = pts.map(p => new THREE.Vector2(...p)), tri = THREE.ShapeUtils.triangulateShape(P, []), out = [], { u, sy } = k, split = (a, b, c, d) => { if (!d) { out.push(a, b, c); return; } const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], x = m(a, b), y = m(b, c), z = m(c, a); split(a, x, z, d - 1); split(x, b, y, d - 1); split(z, y, c, d - 1); split(x, y, z, d - 1); };
    const size = Math.max(...pts.map(p => p[0])) - Math.min(...pts.map(p => p[0])), depth = size > 1.6 ? 3 : size > .7 ? 2 : 1; tri.forEach(([a, b, c]) => split(pts[a], pts[b], pts[c], depth));
    const pos = []; for (let i = 0; i < out.length; i += 3) { const t = out.slice(i, i + 3).map(([x, y]) => surf(x * u, sy + y * u, o)); if (t.some(p => !p || !isFinite(p[2]))) continue; pos.push(...t.flat(), ...t[0], ...t[2], ...t[1]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(Array.from({ length: pos.length / 3 }, (_, i) => i)); g.computeVertexNormals(); return g; };
  const stroke = (k, surf, list, w, o, closed) => { const L = closed ? [...list, list[0], list[1]] : list, a = [], b = [], n = L.length; for (let i = 0; i < n; i++) { const p = L[Math.max(0, i - 1)], q = L[Math.min(n - 1, i + 1)], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = -(q[1] - p[1]) / d * w / 2, y = (q[0] - p[0]) / d * w / 2; a.push([L[i][0] + x, L[i][1] + y]); b.push([L[i][0] - x, L[i][1] - y]); }
    return Array.from({ length: n - 1 }, (_, i) => flat(k, surf, [a[i], a[i + 1], b[i + 1], b[i]], o)); };
  /* the outside of a sleeve as a flat surface, centred t of the way down it */
  const sleeve = (k, A, t, turn = 0) => (x, y, o) => A.at3(t - A.dt((y - k.sy) / k.u), turn + x / k.u / 2.1, o);
  /* insignia: each returns [name, geometry, paint] rows */
  const orbit = (k, S, x, y, r, o, col = 'fcSilver') => { const rows = [], arc = (a, b) => Array.from({ length: 15 }, (_, i) => { const g = a + (b - a) * i / 14; return [x + Math.cos(g) * r, y + Math.sin(g) * r]; }), D = PI / 180;
    rows.push(['Orbit', [...[[108, 192], [228, 312], [-12, 72]].flatMap(([a, b]) => stroke(k, S, arc(a * D, b * D), r * .13, o)), ...[90, 210, 330].map(a => flat(k, S, circle(x + Math.cos(a * D) * r, y + Math.sin(a * D) * r, r * .2), o)), flat(k, S, star(x, y, r * .72, 4, .2), o)], col]); return rows; };
  const badge = (k, S, x, y, r, o) => [['BadgeEdge', stroke(k, S, shield(x, y, r * .94), r * .14, o + .06, 1), 'fcSilverEdge'], ['Badge', [flat(k, S, shield(x, y, r * .92), o)], 'fcSilver'], ['BadgeMark', [flat(k, S, star(x, y, r * .5, 4, .3), o + .1)], 'fcSilverEdge']];
  /* a name plate with engraved rules in place of a serial number */
  const serial = (k, S, x, y, w, h, o) => { const R = (a, b) => [[x - a / 2, y + b / 2], [x + a / 2, y + b / 2], [x + a / 2, y - b / 2], [x - a / 2, y - b / 2]]; return [['SerialEdge', stroke(k, S, R(w - .08, h - .08), .09, o + .06, 1), 'fcSilverEdge'], ['Serial', [flat(k, S, R(w - .06, h - .06), o)], 'fcSilver'], ['SerialMark', [...stroke(k, S, [[x - w * .34, y + h * .14], [x + w * .34, y + h * .14]], h * .16, o + .09), ...stroke(k, S, [[x - w * .34, y - h * .16], [x + w * .12, y - h * .16]], h * .16, o + .09)], 'fcPlateText']]; };
  const starShield = (k, S, x, y, r, o) => [['CrestEdge', [flat(k, S, shield(x, y, r), o)], 'amIvory'], ['Crest', [flat(k, S, shield(x, y, r * .84), o + .05)], 'amNavy'], ['CrestStar', [flat(k, S, star(x, y + r * .04, r * .56, 5, .42), o + .1)], 'amGold']];
  const chevrons = (k, S, n, w, o, col) => [['Chevron', Array.from({ length: n }, (_, i) => stroke(k, S, [[-w / 2, -.55 - i * .62], [0, .1 - i * .62], [w / 2, -.55 - i * .62]], .3, o)).flat(), col]];
  const put = (add, rows, tag = '', bone) => rows.forEach(([n, g, p]) => add(n + tag, g, p, bone));

  /* stiff parts, as on the Redline plates */
  const solid = (k, group, bone) => (name, geos, paint) => { const i = group[0] === 'P' ? 6 + +group[1] : 'FBLRT'.indexOf(group) + 1, key = paint + group; if (!EVCL_PAINT[key]) EVCL_PAINT[key] = EVCL_PAINT[paint].replace(/^#(.{5})(.)/, (_, a, c) => '#' + a + (parseInt(c, 16) ^ i).toString(16)); k.raw('EvclSolid' + group + name, geos.filter(Boolean), key, bone); };
  /* a small stiff piece, such as a badge or a pocket, numbered 0 to 9 within its item */
  const bit = (k, n) => solid(k, 'P' + n, 2);
  const stiff = (k, surf, poly, way) => { const { u, sy } = k, xs = poly.map(q => q[0]), ys = poly.map(q => q[1]), pts = [], N = 10; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const x = k.lerp(Math.min(...xs), Math.max(...xs), i / N) * u, y = sy + k.lerp(Math.min(...ys), Math.max(...ys), j / N) * u, p = surf(x, y, 0); if (p && isFinite(p[2])) pts.push([x / u, (y - sy) / u, p[2] / u * way]); }
    const M = Array.from({ length: 3 }, () => [0, 0, 0, 0]); for (const [x, y, z] of pts) { const f = [1, y, x * x]; for (let a = 0; a < 3; a++) { for (let b = 0; b < 3; b++) M[a][b] += f[a] * f[b]; M[a][3] += f[a] * z; } }
    for (let a = 0; a < 3; a++) { const d = M[a][a] || 1e-9; for (let b = a; b < 4; b++) M[a][b] /= d; for (let r = 0; r < 3; r++) if (r !== a) { const q = M[r][a]; for (let b = a; b < 4; b++) M[r][b] -= q * M[a][b]; } }
    let [a, b, c] = M.map(r => r[3]); c = Math.max(-.12, Math.min(-.025, c)); b = Math.max(-.16, Math.min(.16, b)); a = Math.max(...pts.map(([x, y, z]) => z - b * y - c * x * x));
    return (x, y, o) => { const X = x / u, Yy = (y - sy) / u; return [x, y, (a + b * Yy + c * X * X + o) * u * way]; }; };
  /* shoulder straps and side straps that carry a plate. c = { web, edge, pad, metal } */
  const carrier = (k, front, back, c, o = {}) => { const { add, ribbon, shoulder, across, F, Bk, sides, frameBuckle, sidePanel } = k, X = o.x || 3.3, W = o.w || 1.9;
    sides((s, n) => { const x = s * X;
      add('Strap' + n, [ribbon(shoulder(x, [[x, front - .7], [x, -2.2]], [[x, -2.2], [x, back - .7]], .14), W, .34)], c.web); add('StrapPad' + n, [ribbon(shoulder(x, [[x, -1.8]], [[x, -1.8]], .46), W + .5, .28)], c.pad);
      if (o.buckle !== 0) add('StrapBuckle' + n, [frameBuckle(F, x, front + .8, .56, W + .3, 1.0)], c.metal);
      (o.sides || [-8.6, -10.3]).forEach((y, i) => { const h = o.sideH || 1.2; add('Side' + i + n, sidePanel(s, y - h / 2, y + h / 2, .34, .26), c.web); add('SideFront' + i + n, [across(F, s * 3.0, s * 6.3, y, .34, h, .26)], c.web); add('SideBack' + i + n, [across(Bk, s * 3.0, s * 6.3, y, .34, h, .26)], c.web); if (o.sideBuckle !== 0) add('SideBuckle' + i + n, [frameBuckle(F, s * 5.2, y, .62, 1.0, h + .3)], c.metal); }); }); };
  const plate = (k, side, poly, o, th, c, opt = {}) => { const front = side === 'F', S = stiff(k, front ? k.F : k.Bk, poly, front ? 1 : -1), add = solid(k, side, 2), top = o + th; if (!front) add('Pad' + side, k.panel(S, inset(poly, 1.08), .06, o - .04, 18, 18), c.pad);
    add('Edge' + side + (opt.tag || ''), k.panel(S, poly, o, th, 26, 24), c.edge); add('Face' + side + (opt.tag || ''), k.panel(S, inset(poly, opt.in || .955), o + .02, th + .05, 26, 24), c.main);
    if (opt.bolts) add('Bolts' + side, inset(poly, .84).filter((q, i) => opt.bolts.includes(i)).map(([x, y]) => k.dot(S, x, y, top + .06, .2)), c.metal); return { S, add, top: top + .08 }; };
  /* rows of webbing loops */
  const molle = (k, P, x0, x1, ys, col) => { P.add('Molle' + P.S(0, k.sy, 0)[2].toFixed(2).replace(/\W/g, ''), ys.map(y => k.line(P.S, [[x0, y], [(x0 + x1) / 2, y], [x1, y]], .62, P.top, .07)), col); P.add('MolleTack', ys.flatMap(y => Array.from({ length: 5 }, (_, i) => k.line(P.S, [[x0 + (x1 - x0) * i / 4, y - .3], [x0 + (x1 - x0) * i / 4, y + .3]], .08, P.top + .08, .03))), 'fcWeb2'); };
  const pouchOn = (k, P, i, x, y, w, h, d, c) => { const { panel, rect, dot } = k, S = P.S, o = P.top; P.add('Pouch' + i, panel(S, rect(x, y, w, h, .25), o - .05, d, 8, 10), c.pouch); P.add('PouchFlap' + i, [...panel(S, rect(x, y + h * .28, w + .14, h * .46, .2), o + d - .06, .16, 8, 6), ...panel(S, rect(x, y + h / 2, w + .14, .16, .05), o, d + .08, 8, 2)], c.flap); P.add('PouchTab' + i, panel(S, rect(x, y + h * .02, w * .24, h * .34, .06), o + d + .08, .07, 3, 4), c.web); P.add('PouchSnap' + i, [dot(S, x, y - h * .08, o + d + .16, .13)], c.metal); };
  /* belt with pouches: list = [angle, width, height, depth] */
  const belt = (k, c, list, o = {}) => { const { add, onHip, box, ring, rivet, plate, oct } = k, y = -1.1;
    add('Belt', ring(y, o.w || 1.7, .42, .22), c.web, 0); if (c.stitch) add('BeltStitch', [...ring(y + .66, .07, .66, .03), ...ring(y - .66, .07, .66, .03)], c.stitch, 0);
    const p0 = onHip(y, 0, .72); add('BeltBuckle', [plate(oct(2.5, 1.9, .25), .24, p0, 0, .06, 0, [oct(1.7, 1.15, .12).reverse()]), plate(oct(.2, 1.3, .05), .28, p0, 0, .03)], c.metal, 0);
    list.forEach(([a, w, h, d], i) => { const p = onHip(y - .7, a, .55 + d / 2), q = onHip(y - .7 + h * .28, a, .58 + d); add('Pouch' + i, [box(p, w, h, d, a, 0, 0, .16)], c.pouch, 0); add('PouchFlap' + i, [box(q, w * 1.05, h * .46, .16, a, 0, 0, .06), box(onHip(y - .7 + h * .52, a, .55 + d / 2), w * 1.05, .16, d * 1.06, a, 0, 0, .05)], c.flap, 0); add('PouchTab' + i, [box(onHip(y - .7 + h * .02, a, .72 + d), w * .2, h * .34, .1, a, 0, 0, .04)], c.web, 0); add('PouchSnap' + i, [rivet(onHip(y - .7 - h * .06, a, .8 + d), .17)], c.metal, 0); });
    add('BeltLoops', (o.loops || [-.42, .42, 1.9, -1.9]).map(a => box(onHip(y, a, .72), .42, 2.0, .12, a, 0, 0, .04)), c.flap, 0); };
  /* hard knee pads strapped above and below the knee */
  const knees = (k, c) => k.limbs((T, L, s, n) => { const { add, shell, sheet, lerp, rivet, u } = k, b = L.bi, H = (q, p, z) => { const y = lerp(-.13, .17, q), a = (p - .5) * 1.75 * (1 - .22 * Math.pow(Math.abs(q - .5) * 2, 3)), bulge = 1.75 + .75 * Math.sin(q * PI) * Math.cos((p - .5) * PI * .9); return L.at3(y, a, bulge + z); };
      const pad = (q0, q1, p0, p1, o, th) => { const P = (a, q, z) => H(lerp(q0, q1, q), lerp(p0, p1, a), o + z); return [sheet(20, 16, (a, q) => P(a, q, th)), sheet(20, 16, (a, q) => P(a, q, 0), true), ...[0, 1].map(e => sheet(1, 16, (a, q) => P(e, q, e ? (1 - a) * th : a * th))), ...[0, 1].map(e => sheet(20, 1, (a, q) => P(a, e, e ? (1 - q) * th : q * th)))]; };
      add('KneePad' + n, pad(-.04, 1.04, -.05, 1.05, -.45, .5), c.pad, b); add('KneeShell' + n, pad(.03, .97, .04, .96, .05, .22), c.main, b); add('KneeRidge' + n, pad(.24, .76, .26, .74, .26, .14), c.edge, b); add('KneeBolts' + n, [[.12, .16], [.12, .84], [.88, .16], [.88, .84]].map(([q, p]) => rivet(H(q, p, .3), .16)), c.metal, b);
      [-.07, .115].forEach((t, i) => add('KneeStrap' + i + n, L.band(t, .95, 1.25), c.web, b)); });
  /* shoulder caps that follow the arm */
  const cap = (k, s, b0, b1, wrap, lift) => { const { J, topY, u, lerp } = k, j = J[s > 0 ? 6 : 10], top = topY(s * (Math.abs(j.x) - .5 * u), j.z), R = Math.max(2.0 * u, Math.min(3.4 * u, (top ?? j.y + 2.6 * u) - j.y)) + .25 * u;
    return (ss, q, d) => { const b = lerp(b0, b1, ss), f = lerp(wrap, -wrap, q), r = R + (lift + d) * u + .45 * u * Math.max(0, b - 1.3), droop = 1.0 * u * Math.pow(f / wrap, 2); return [j.x + s * Math.sin(b) * r * Math.cos(f * .5), j.y - .2 * u + Math.cos(b) * r * Math.cos(f * .5) - droop, j.z + Math.sin(f) * r]; }; };
  const guards = (k, c, o = {}) => { k.sides((s, n) => { const { slab, rivet, lerp } = k, bone = s > 0 ? 5 : 9, put = solid(k, n, bone), L = o.long || 1.6, P = cap(k, s, -.02, -.02 + L, o.wrap || .92, .55), sq = (a, q, d) => { const e = Math.pow(Math.abs(a - .5) * 2, 6), w = 1 - .12 * e - .06 * a; return P(a, .5 + (q - .5) * w, d); }, sub = (a0, a1, q0, q1) => (a, q, d) => sq(lerp(a0, a1, a), lerp(q0, q1, q), d);
      put('GuardPad' + n, slab((a, q, d) => P(lerp(-.03, 1.02, a), .5 + (q - .5) * 1.03, d), -.35, .3, 16, 18), c.pad); put('GuardEdge' + n, slab(sq, 0, .24, 18, 20), c.edge); put('Guard' + n, slab(sub(.03, .97, .03, .97), .03, .28, 18, 20), c.main); put('GuardStep' + n, slab(sub(.62, .93, .10, .90), .30, .10, 14, 16), c.main); put('GuardBolts' + n, [[.1, .12], [.1, .88], [.52, .1], [.52, .9]].map(([a, q]) => rivet(sq(a, q, .33), .17)), c.metal); });
    k.armz((U, A, s, n) => { k.add('ArmStrap' + n, U.band(.44, .8, .24), c.web, U.bi); }); };

  /* painted cloth */
  const wear = (g, list, hex) => list.forEach(([p, x, y, r]) => { const [a, b] = g.at(p, x, y), q = g.c.createRadialGradient(a, b, 0, a, b, r); q.addColorStop(0, hex); q.addColorStop(1, 'rgba(0,0,0,0)'); g.c.fillStyle = q; g.c.fillRect(a - r, b - r, 2 * r, 2 * r); });
  const slv = (g, y0, y1, hex) => { g.c.fillStyle = hex; g.c.fillRect(g.FW * 2, y0, g.W - g.FW * 2, y1 - y0); };
  /* a collared work shirt: yoke, button front and two flap pockets */
  const shirtArt = o => g => { const D = o.dark, L = o.stitch || 'rgba(230,232,235,.28)', K = 'rgba(8,10,16,.55)';
    both(p => { S2(s => { g.line(p, [[s * .37, .22], [s * .35, .6], [s * .38, 1]], K, 3); }); g.line(p, [[-.64, .165], [0, p ? .20 : .175], [.64, .165]], K, 4); g.line(p, [[-.64, .175], [0, p ? .21 : .185], [.64, .175]], L, 2); });
    S2(s => g.line(1, [[s * .2, .21], [s * .17, 1]], 'rgba(8,10,16,.35)', 3));
    g.poly(0, [[-.042, 0], [.042, 0], [.042, 1], [-.042, 1]], D); S2(s => g.line(0, [[s * .042, 0], [s * .042, 1]], L, 2)); for (let i = 0; i < 7; i++) g.dot(0, 0, .07 + i * .135, 5, o.button || '#9ba0a6');
    if (o.pockets !== 0) S2(s => { const x = s * .215, w = .105, y = .27, h = .17; g.poly(0, [[x - w, y], [x + w, y], [x + w, y + h - .02], [x, y + h], [x - w, y + h - .02]], D); g.line(0, [[x - w, y], [x - w, y + h - .02], [x, y + h], [x + w, y + h - .02], [x + w, y]], L, 2); g.poly(0, [[x - w - .008, y - .012], [x + w + .008, y - .012], [x + w + .008, y + .035], [x, y + .055], [x - w - .008, y + .035]], o.base); g.line(0, [[x - w - .008, y - .012], [x - w - .008, y + .035], [x, y + .055], [x + w + .008, y + .035], [x + w + .008, y - .012], [x - w - .008, y - .012]], K, 3); g.dot(0, x, y + .036, 4, o.button || '#9ba0a6'); });
    if (o.more) o.more(g); };
  /* cargo trousers in one colour, with thigh pockets */
  const cargo = (key, base, dark, o = {}) => costume(key, { b: { second: dark, size: 9, tile: () => csCloth(base), extra: q => { const L = legArt(q); L.both(s => {
    L.stripe(s, .02, .14, .02, .95, dark); L.stripe(s, 0, 4.7, .235, .435, dark, .0034); L.stripe(s, 0, 4.4, .243, .427, base, .0044); L.stripe(s, 0, 4.8, .225, .285, dark, .0054); L.stripe(s, 0, 4.6, .230, .279, base, .0064); [-1, 1].forEach(e => L.disc(s, e * .42, .262, .22, o.snap || '#8d9094', .0076)); L.stripe(s, 0, .1, .29, .42, dark, .0054);
    if (o.knee !== 0) { L.stripe(s, 1.57, 4.5, .455, .645, dark, .0034); L.stripe(s, 1.57, 4.3, .461, .639, o.knee || base, .0044); L.slant(s, 1.57, .52, .07, 0, 4.2, dark, .0056); L.slant(s, 1.57, .58, .07, 0, 4.2, dark, .0056); }
    L.ring(.93, .945, dark, .0034); if (o.more) o.more(L, s); }); } } });
  return { PI, S2, both, paints, inset, circle, star, shield, flat, stroke, sleeve, orbit, badge, serial, starShield, chevrons, put, solid, bit, stiff, carrier, plate, molle, pouchOn, belt, knees, guards, wear, slv, shirtArt, cargo };
})();

/* ---- plain duty gear shared by several factions (no markings) ---- */
(() => { const F = FAC;
  F.paints({ dgBrown: '#54483b|hard', dgBrownFlap: '#463b30|hard', dgBrownWeb: '#3b3229|hard', dgStitch: '#8f8064|duty' });
  costume('duty_belt', { slot: 'torso', free: 1, extra: k => F.belt(k, { web: 'fcBlack2', pouch: 'fcBlack', flap: 'fcBlack2', metal: 'fcSteel' }, [[-.72, 2.0, 2.9, 1.2], [-1.35, 2.5, 3.6, 1.5], [1.2, 2.3, 3.0, 1.3], [2.3, 2.6, 3.0, 1.2], [-2.3, 2.6, 3.0, 1.2]]) });
  costume('field_belt', { slot: 'torso', free: 1, extra: k => F.belt(k, { web: 'dgBrownWeb', pouch: 'dgBrown', flap: 'dgBrownFlap', metal: 'fcSteelDk', stitch: 'dgStitch' }, [[-.78, 2.3, 2.8, 1.2], [-1.4, 2.3, 3.0, 1.3], [1.25, 2.4, 2.9, 1.2], [2.35, 2.3, 2.7, 1.1], [-2.35, 2.3, 2.7, 1.1]]) });
  costume('duty_knees', { slot: 'torso', free: 1, extra: k => F.knees(k, { main: 'fcGrey', edge: 'fcGreyDk', pad: 'fcFoam', web: 'fcWeb', metal: 'fcSteel' }) });
})();

/* ---- Aurelian Commonwealth: E2 Officer, E2 Enforcer, Official ---- */
(() => { const F = FAC;
  F.paints({ acNavy: '#263145|duty', acChar: '#2d3036|duty', acCharDk: '#212327|duty', acPouch: '#33363c|duty', acPipe: '#c9c9c0|duty' });
  const sleeveMark = (k, both) => k.armz((U, A, s, n) => { if (both || s < 0) F.put(k.add, F.orbit(k, F.sleeve(k, U, .42), 0, 0, .95, .34), n, U.bi); });
  costume('ac_shirt', { slot: 'torso', t: { base: '#263145', second: '#1d2636', trim: 'main', paint: F.shirtArt({ base: '#263145', dark: '#1f293a', button: '#a4a5a1' }) }, extra(k) { sleeveMark(k); F.put(F.bit(k, 0), F.badge(k, k.F, 3.0, -4.6, 1.0, .2)); F.put(F.bit(k, 1), F.serial(k, k.F, -3.0, -4.3, 2.4, .85, .2)); } });
  costume('ac_enf_shirt', { slot: 'torso', t: { base: '#2d3036', second: '#212327', trim: 'main', paint: F.shirtArt({ base: '#2d3036', dark: '#26282d', button: '#73767c', pockets: 0 }) }, extra(k) { k.armz((U, A, s, n) => { k.add('SleeveBand' + n, U.band(.60, 1.1, .26), 'acCharDk', U.bi); }); } });
  F.cargo('ac_cargo', '#263145', '#1a2230'); F.cargo('ac_enf_cargo', '#2d3036', '#26282d');
  const C = { web: 'acCharDk', pad: 'fcWeb2', edge: 'acCharDk', main: 'acChar', metal: 'fcSteelDk', pouch: 'acPouch', flap: 'acCharDk' };
  costume('ac_carrier', { slot: 'torso', extra(k) { F.carrier(k, -3.4, -3.2, C, { x: 3.4, w: 2.3, sides: [-11.9], sideH: 4.4, sideBuckle: 0 });
    const P = F.plate(k, 'F', [[-2.9, -2.9], [2.9, -2.9], [4.6, -4.7], [4.9, -7], [4.9, -14.2], [-4.9, -14.2], [-4.9, -7], [-4.6, -4.7]], .36, .5, C, { in: .97 });
    F.put(P.add, F.orbit(k, P.S, 0, -4.9, 1.15, P.top + .04)); F.put(P.add, F.serial(k, P.S, .2, -7.5, 4.0, 1.5, P.top + .04)); P.add('Seam', [k.line(P.S, [[-4.6, -9.9], [0, -9.9], [4.6, -9.9]], .16, P.top, .05)], 'fcWeb2');
    [[-3.3, 2.9], [0, 3.1], [3.3, 2.9]].forEach(([x, w], i) => F.pouchOn(k, P, i, x, -12.1, w, 3.5, 1.1, C));
    const B = F.plate(k, 'B', [[-2.6, -3.0], [2.6, -3.0], [4.3, -4.7], [4.6, -7], [4.4, -13.8], [-4.4, -13.8], [-4.6, -7], [-4.3, -4.7]], .36, .44, C, { in: .97 }); F.molle(k, B, -3.5, 3.5, [-5.6, -7.1, -8.6, -10.1, -11.6], 'acPouch'); } });
  /* the Official's short jacket: silver piping at the shoulders, hem and pockets */
  costume('ac_jacket', { slot: 'torso', t: { base: '#263145', second: '#c9c9c0', trim: 'main', paint: g => { const P = '#c9c9c0', K = 'rgba(8,10,16,.55)'; F.both(p => { [.115, .145].forEach(y => g.line(p, [[-.64, y + .02], [-.16, y - .015], [.16, y - .015], [.64, y + .02]].slice(p ? 0 : 0), P, 5)); [.945, .975].forEach(y => g.line(p, [[-.64, y], [.64, y]], P, 5)); F.S2(s => g.line(p, [[s * .36, .2], [s * .33, .6], [s * .36, .93]], K, 3)); });
    g.poly(0, [[-.055, 0], [.055, 0], [.055, 1], [-.055, 1]], '#1d2636'); F.S2(s => { g.line(0, [[s * .055, 0], [s * .055, 1]], P, 3); g.line(0, [[s * .17, .80], [s * .28, .63]], '#26303f', 13); g.line(0, [[s * .155, .80], [s * .265, .63]], P, 4); g.line(0, [[s * .185, .80], [s * .295, .63]], P, 4); }); g.line(0, [[0, 0], [0, 1]], '#23262b', 12); g.line(0, [[0, 0], [0, 1]], '#b9bbb8', 5); } },
    extra(k) { sleeveMark(k); F.put(F.bit(k, 0), F.orbit(k, k.F, -3.0, -4.6, 1.0, .5)); F.put(F.bit(k, 1), F.badge(k, k.F, 3.0, -4.2, 1.1, .5)); F.put(F.bit(k, 2), F.serial(k, k.F, 3.1, -6.2, 2.4, .85, .5)); k.armz((U, A, s, n) => k.add('CuffPipe' + n, [...A.band(.86, .12, .30), ...A.band(.90, .12, .30)], 'acPipe', A.bi)); } });
})();

/* ---- Aegis Mandate: Guard, Sergeant, Command ---- */
(() => { const F = FAC;
  F.paints({ amNavy: '#222d3d|duty', amNavyLt: '#25303f|duty', amIvory: '#ded6c4|duty', amGold: '#d3a852|duty', amSand: '#a99a80|duty', amSandDk: '#96876c|duty', amSandDeep: '#736751|duty', amPlate: '#a89a81|hard', amPlateDk: '#82755e|hard' });
  const art = { base: '#25303f', dark: '#1e2734', button: '#9e9a91' };
  costume('am_shirt', { slot: 'torso', t: { base: '#25303f', second: '#1e2734', trim: 'main', paint: F.shirtArt(art) }, extra(k) { k.armz((U, A, s, n) => { if (s < 0) F.put(k.add, F.starShield(k, F.sleeve(k, U, .42), 0, 0, 1.05, .34), n, U.bi); }); } });
  costume('am_sgt_shirt', { slot: 'torso', t: { base: '#25303f', second: '#1e2734', trim: 'main', paint: F.shirtArt(art) }, extra(k) { k.armz((U, A, s, n) => F.put(k.add, F.chevrons(k, F.sleeve(k, U, .56), 2, 2.5, .36, 'amGold'), n, U.bi)); } });
  F.cargo('am_cargo', '#25303f', '#19222d');
  /* canvas pocket vest, worn open */
  costume('am_vest', { slot: 'torso', extra(k) { const { add, panel, rect, F: Fr, Bk, sidePanel, ribbon, shoulder, line, dot, sides, nb } = k, y1 = nb + .6, yp = y1 + 2.9;
    sides((s, n) => { const m = p => p.map(([x, y]) => [s * x, y]); add('Front' + n, panel(Fr, m([[2.5, -1.6], [4.9, -2.0], [5.4, -4.2], [6.4, -6.2], [6.3, y1], [1.1, y1], [1.1, -6.2]]), .24, .24, 22, 34), 'amSand'); add('Side' + n, sidePanel(s, y1, -6.8, .04, .14), 'amSand'); add('Shoulder' + n, [ribbon(shoulder(s * 3.7, [[s * 3.7, -3.0], [s * 3.7, -1.6]], [[s * 3.7, -1.6], [s * 3.7, -2.0]], .2), 2.6, .24)], 'amSand');
      add('EdgeTrim' + n, [line(Fr, m([[2.55, -1.8], [1.18, -6.2], [1.18, y1 + .1]]), .34, .5, .08), line(Fr, m([[1.1, y1 + .2], [3.7, y1 + .2], [6.2, y1 + .2]]), .4, .5, .08)], 'amSandDk');
      const pocket = (i, x, y, w, h, d) => { const add = F.bit(k, 1 + i * 2 + (s > 0 ? 0 : 1)); add('Pocket' + i + n, panel(Fr, rect(s * x, y, w, h, .3), .46, d, 10, 12), 'amSandDk'); add('PocketFlap' + i + n, panel(Fr, rect(s * x, y + h * .34, w + .16, h * .34, .22), .44 + d, .16, 10, 6), 'amSand'); add('PocketStitch' + i + n, [line(Fr, [[s * x - w / 2, y + h * .19], [s * x, y + h * .17], [s * x + w / 2, y + h * .19]], .07, .62 + d, .02)], 'amSandDeep'); add('PocketSnap' + i + n, [dot(Fr, s * x, y + h * .27, .62 + d, .15)], 'fcSteelDk'); };
      pocket(0, 3.7, yp, 3.7, 3.7, .7); if (s < 0) pocket(1, 3.6, -7.2, 2.9, 2.9, .55); });
    F.put(F.bit(k, 0), F.starShield(k, Fr, 3.5, -6.4, 1.3, .56));
    add('Back', panel(Bk, [[-4.9, -1.2], [4.9, -1.2], [5.4, -4.2], [6.4, -6.2], [6.3, y1], [-6.3, y1], [-6.4, -6.2], [-5.4, -4.2]], .24, .24, 34, 36), 'amSand'); add('BackSeams', [line(Bk, [[-5.2, -4.0], [0, -4.5], [5.2, -4.0]], .14, .5, .05), line(Bk, [[-6.2, y1 + .3], [0, y1 + .3], [6.2, y1 + .3]], .4, .5, .06)], 'amSandDk'); } });
  const C = { web: 'dgBrownWeb', pad: 'fcWeb2', edge: 'amPlateDk', main: 'amPlate', metal: 'fcSteelDk' };
  costume('am_plate', { slot: 'torso', extra(k) { F.carrier(k, -3.6, -3.4, { ...C, web: 'amSandDk', pad: 'amSandDeep' }, { sides: [-8.4, -10.2] });
    const P = F.plate(k, 'F', [[-2.3, -3.3], [2.3, -3.3], [4.4, -4.3], [4.7, -7.6], [3.9, -8.9], [-3.9, -8.9], [-4.7, -7.6], [-4.4, -4.3]], .4, .38, C, { bolts: [2, 7, 3, 6] }); F.put(P.add, F.starShield(k, P.S, 0, -5.8, 1.35, P.top + .04)); P.add('Belly', k.panel(P.S, [[-3.6, -8.5], [3.6, -8.5], [3.9, -10.2], [2.9, -11.4], [-2.9, -11.4], [-3.9, -10.2]], .5, .5, 20, 12), 'amPlate'); P.add('BellyLine', [k.line(P.S, [[-3.2, -9.6], [0, -9.6], [3.2, -9.6]], .12, 1.02, .03)], 'amPlateDk');
    const B = F.plate(k, 'B', [[-2.5, -3.4], [2.5, -3.4], [3.9, -4.6], [4.0, -10.4], [3.2, -11.2], [-3.2, -11.2], [-4.0, -10.4], [-3.9, -4.6]], .38, .34, C); F.molle(k, B, -3.0, 3.0, [-6.0, -7.4, -8.8], 'amPlateDk'); } });
  costume('am_guards', { slot: 'torso', free: 1, extra: k => F.guards(k, { ...C, web: 'amSandDk' }, { long: 1.5 }) });
  /* Command field jacket: navy yoke over sand canvas, gold piping */
  costume('am_jacket', { slot: 'torso', t: { base: '#a99a80', second: '#25303f', trim: 'main', trim2: 'Collar|Cuff', paint: g => { const N = '#25303f', G = '#c6a05c', K = 'rgba(70,58,40,.6)'; F.both(p => { g.poly(p, [[-.66, 0], [.66, 0], [.66, .30], [.40, .275], [-.40, .275], [-.66, .30]], N); g.line(p, [[-.66, .30], [-.40, .275], [.40, .275], [.66, .30]], G, 5); g.line(p, [[-.64, .10], [-.2, .055]], G, 5); g.line(p, [[.64, .10], [.2, .055]], G, 5); F.S2(s => g.line(p, [[s * .39, .30], [s * .36, .65], [s * .38, 1]], K, 3)); });
    F.slv(g, 224, 512, N); F.slv(g, 219, 224, G); g.line(0, [[0, 0], [0, 1]], '#6f6350', 14); g.line(0, [[0, 0], [0, 1]], '#c9b68f', 4); F.wear(g, [[0, -.3, .85, 60], [1, .2, .7, 80], [0, .35, .6, 50]], 'rgba(110,92,62,.18)'); } },
    extra(k) { const { add, F: Fr, sides, panel, rect, line, dot } = k; F.put(F.bit(k, 0), F.starShield(k, Fr, 3.3, -5.4, 1.35, .5)); F.bit(k, 1)('RankBars', [-4.5, -5.15].flatMap(y => F.stroke(k, Fr, [[-4.0, y], [-2.4, y]], .4, .46)), 'amGold');
      sides((s, n) => { const add = F.bit(k, s > 0 ? 2 : 3); add('Pocket' + n, panel(Fr, rect(s * 3.4, -12.0, 3.5, 3.4, .3), .1, .7, 10, 12), 'amSandDk'); add('PocketFlap' + n, panel(Fr, rect(s * 3.4, -10.9, 3.7, 1.2, .22), .66, .16, 10, 6), 'amSand'); add('PocketSnap' + n, [dot(Fr, s * 3.4, -11.2, .86, .15)], 'fcSteelDk'); }); } });
})();
