/* The missed catalog head items. Hats use the painted hat helpers; helmets, the cowl and the eye mask are built on their own shells. */
const HW_NO_HAIR = new Set(['hx_dirtbike', 'hx_fullface', 'hx_cowl', 'hx_hazmat', 'hx_scooter']);
function moreHeadwear(k) {
  const { H, NA, V3, lerp, clamp, sm, head, PT, sheet, painted, solid, add, tube, ball, plate, rect, ngon, crown, band, brim, studs, nrm, chinCord, U, cz, eyeYc: E, lvl, top, lo, id } = k, PI = Math.PI;
  let np = 0; const nm = s => 'Headgear' + s + 'X' + (np++);
  const inPoly = (pl, a, y) => { let c = false; for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) if ((pl[i][1] > y) !== (pl[j][1] > y) && a < (pl[j][0] - pl[i][0]) * (y - pl[i][1]) / (pl[j][1] - pl[i][1]) + pl[i][0]) c = !c; return c; };
  /* rounded outline in (angle, height); w and h are half sizes, p the squareness */
  const oval = (a0, y0, w, h, p = 2, n = 48, shape = null) => Array.from({ length: n }, (_, i) => { const t = i / n * 2 * PI, c = Math.cos(t), s = Math.sin(t), q = [Math.sign(c) * Math.pow(Math.abs(c), 2 / p), Math.sign(s) * Math.pow(Math.abs(s), 2 / p)]; const r = shape ? shape(q[0], q[1]) : q; return [a0 + r[0] * w, y0 + r[1] * h * H]; });
  /* a hard shell round the whole head: an oval in plan, straight below and domed above */
  const shellOf = o => { const ys = Array.from({ length: 24 }, (_, i) => lerp(E - .03 * H, E + .06 * H, i / 23)), far = a => Math.max(...ys.map(y => head(a, y))), cl = (o.clear || .011) * H;
    const rx = Math.max(far(PI / 2), far(-PI / 2)) + cl, zf = Math.max(...ys.filter(y => y > E - .005 * H).map(y => head(0, y))) + cl, zb = far(PI) + cl, yt = top + (o.top || .016) * H, yd = E + (o.shoulder === undefined ? .012 : o.shoulder) * H;
    const base = a => { const z = Math.cos(a) > 0 ? zf : zb; return 1 / Math.sqrt((Math.sin(a) / rx) ** 2 + (Math.cos(a) / z) ** 2); }, bot = o.bot;
    const rad = (a, y) => { const q = clamp((y - yd) / (yt - yd), 0, 1); let r = base(a) * Math.pow(Math.max(0, 1 - Math.pow(q, o.pow || 2.25)), .5); if (y < yd) r *= 1 - (o.taper || 0) * Math.pow((yd - y) / (.1 * H), 2);
      if (o.bump) r += o.bump(a, y) * H; if (q < .8) r = Math.max(r, head(a, y) + cl * .55); return r; };
    const yOf = (a, f) => { const S = .5, b = bot(a), m = Math.max(yd, b + .004 * H); if (f < S) return lerp(b, m, f / S); return m + (yt - m) * Math.sin((f - S) / (1 - S) * PI / 2); };
    const pt = (a, y, off = 0) => PT(a, Math.max(0, rad(a, y)) + off * H, y);
    const n = (a, y) => { const e = .01, p = V3(...pt(a, y)), v = V3(...pt(a + e, y)).sub(p).cross(V3(...pt(a, y + .002 * H)).sub(p)).normalize(); if (v.x * Math.sin(a) + v.z * Math.cos(a) < 0) v.negate(); return v.toArray(); };
    return { pt, rad, yOf, bot, yt, yd, normal: n,
      skin(spec, holes = [], off = 0, nu = 160, nv = 84) { const keep = holes.length ? (u, v) => { const a = U(u), y = yOf(a, v); return !holes.some(h => inPoly(h, a, y)); } : null;
        sheet(nu, nv, (u, v) => { const a = U(u); return pt(a, yOf(a, v), off + (v > .999 ? 0 : 0)); }, nm('Shell'), spec, (u, v) => .84 + .2 * v, keep);
        sheet(nu / 2, nv / 2, (u, v) => { const a = U(u); return pt(a, yOf(a, v * .96), off - .0045); }, nm('Liner'), solid('#24262e', 'cloth'), () => .8, keep);
        tube(Array.from({ length: 72 }, (_, i) => { const a = -PI + i / 72 * 2 * PI; return pt(a, bot(a), off); }), .0032 * H, solid('#1d2027'), true, 144); },
      rim(poly, r, spec, off = 0) { tube(poly.map(([a, y]) => pt(a, y, off)), r * H, spec, true, 200); },
      /* a panel filling an outline, lifted off the shell */
      panel(poly, off, spec, rows = 12, dome = 0) { const c = poly.reduce((s, p) => [s[0] + p[0] / poly.length, s[1] + p[1] / poly.length], [0, 0]), m = poly.length;
        sheet(m * 2, rows, (u, v) => { const f = u * m, i = Math.floor(f) % m, t = f - Math.floor(f), p = poly[i], q = poly[(i + 1) % m], x = lerp(lerp(p[0], q[0], t), c[0], v), y = lerp(lerp(p[1], q[1], t), c[1], v); return pt(x, y, off + dome * Math.sin(v * PI / 2)); }, nm('Panel'), spec, () => 1);
        if (off > .001) sheet(m * 2, 1, (u, v) => { const f = u * m, i = Math.floor(f) % m, t = f - Math.floor(f), p = poly[i], q = poly[(i + 1) % m]; return pt(lerp(p[0], q[0], t), lerp(p[1], q[1], t), off * v); }, nm('PanelEdge'), spec, () => .75); },
      /* a rounded grille with straight slots */
      grille(a0, y0, w, h, off, spec) { sheet(18, 12, (u, v) => { const y = (v * 2 - 1) * .985, x = (u * 2 - 1) * Math.pow(1 - Math.pow(Math.abs(y), 3), 1 / 3); return pt(a0 + x * w, y0 + y * h * H, off); }, nm('Grille'), spec, () => 1); },
      line(list, r, spec, off = .001) { tube(list.map(([a, y]) => pt(a, y, off)), r * H, spec, false, list.length * 8); },
      bolt(a, y, r, spec, off = .001) { ball(pt(a, y, off), r * H, spec, [1, 1, 1], 10); } }; };
  const mirror = pl => pl.map(([a, y]) => [-a, y]), dark = solid('#1d2027'), steel = solid('#aeb4c4', 'metal'), brass = solid('#b28a54', 'metal'), rubber = solid('#2b2e37', 'cloth');
  const lens = (c, op) => ({ kind: 'lens', c, op, ck: null });
  const slots = (tag, tile, hex, n = 6) => painted(tag, 128, 128, tile, hex, P => { for (let i = 1; i < n; i++) P.line([[.14, i / n], [.86, i / n]], '#101218', 9); });
  /* flat ribbon following (angle, height) points on any radius function */
  const ribbon = (at, path, w, spec, seg = 40) => { const c = new THREE.CatmullRomCurve3(path.map(([a, y]) => V3(a, y, 0))); sheet(seg, 2, (u, v) => { const q = c.getPoint(u); return at(q.x, q.y + (v - .5) * w * H); }, nm('Strap'), spec, () => 1); };
  const cyl = (p, n, r0, r1, d, spec, open = false, seg = 28) => { const nn = V3(...n).normalize(), g = new THREE.CylinderGeometry(r1 * H, r0 * H, d * H, seg, 1, open); g.translate(0, d * H / 2, 0); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), nn))); g.translate(...p); add(g, spec); return p.map((v, i) => v + nn.getComponent(i) * d * H); };
  const ringAt = (p, n, r, t, spec) => { const g = new THREE.TorusGeometry(r * H, t * H, 8, 32); g.lookAt(V3(...n)); g.translate(...p); add(g, spec); };
  const face = (a, y, off = .003) => PT(a, head(a, Math.max(y, lo)) + off * H, y);

  if (id === 'hx_sunhat') {
    const straw = (tag, Hh, draw) => painted(tag, 1024, Hh, 'woven_sand', '#c9b083', P => { P.dots(90, 0, 1, ['#e6d6ae', '#8d7345'], 6, 26, 21, .16); if (draw) draw(P); });
    const C = crown({ drop: .012, top: .03, loose: .0045, prof: [[0, 1], [.4, .985], [.72, .94], [.86, .86], [.94, .7], [.985, .42], [1, 0]], def: (p, a, f) => [p[0], p[1] - .016 * H * sm((f - .7) / .3) * Math.exp(-((p[0] / (.02 * H)) ** 2)), p[2]] }, straw('crown', 320, P => { for (const u of [0, .5]) P.seam(u || .995, 0, .8); for (const u of [.2, .24, .76, .8]) for (const v of [.42, .52]) { P.x.fillStyle = '#4a3a22'; P.x.beginPath(); P.x.arc(P.X(u), P.Y(v), 8, 0, 7); P.x.fill(); P.x.strokeStyle = '#b28a54'; P.x.lineWidth = 4; P.x.stroke(); } }), null, 36);
    const Br = brim(C, { w: a => .074 + .008 * Math.max(0, -Math.cos(a)), y: (a, t) => -t * .014 - t * t * .014 * Math.max(0, -Math.cos(a)) + t * t * .006 * Math.sin(a) ** 2 }, straw('brim', 256, P => { for (const v of [.2, .36, .52, .68, .84, .95]) P.row(v, 'rgba(110,80,40,.55)'); }), painted('under', 512, 64, 'canvas_sand', '#8f9a72'));
    tube(Array.from({ length: 96 }, (_, i) => Br.at(-PI + i / 96 * 2 * PI, 1)), .0024 * H, painted('edge', 64, 32, 'canvas_sand', '#6b7349'), true, 192);
    band(C, .03, .25, painted('band', 1024, 72, 'canvas_sand', '#6b7349', P => { for (const v of [.14, .24, .76, .86]) P.row(v, '#efe0b8'); for (let u = 0; u < 1; u += .025) { P.line([[u, .34], [u + .0125, .66]], '#efe0b8', 4); P.line([[u + .0125, .66], [u + .025, .34]], '#efe0b8', 4); } }), .003);
    plate(C.pt(1.25, .14, .0052 * H), nrm(C, 1.25, .14), rect(.02 * H, .018 * H), .002 * H, solid('#76503c', 'cloth'), .0006 * H); ball(C.pt(1.25, .14, .009 * H), .0032 * H, brass);
    chinCord(C, solid('#76503c', 'cloth'), .0019); }

  if (id === 'hx_aviator') {
    const le = (tag, W, Hh, draw) => painted(tag, W, Hh, 'leather_tobacco', '#7a5236', P => { P.dots(W * Hh / 3600, 0, 1, ['#3a2214', '#c69a70', '#a9764c'], 8, 38, 31, .2); for (let i = 0; i < 16; i++) { const u = (i * .137) % 1, v = (i * .31) % 1; P.line([[u, v], [u + .02, v + .06], [u + .015, v + .13]], 'rgba(225,185,140,.3)', 3); } if (draw) draw(P); });
    const C = crown({ drop: .034, top: .012, loose: .004, lift: -.004, band: a => -.012 * Math.exp(-(((Math.abs(a) - 1.5) / .5) ** 2)) }, le('crown', 1024, 320, P => { for (const u of [.36, .64, .5, 0]) P.seam(u || .995); P.row(.08); }));
    const flap = (s, u, v, out) => { const d = 1 - v, a0 = lerp(1.0, 1.02, d), a1 = lerp(2.35, 1.62, d * d), a = s * lerp(a0, a1, u), e = Math.abs(u - .5) * 2, y = C.yb(a) + .012 * H - d * (.092 - .026 * e * e * e) * H; return PT(a, Math.max(head(a, Math.max(y, lo)), head(a, Math.max(y + .012 * H, lo)) * .98) + out * H, y); };
    for (const s of [-1, 1]) { sheet(20, 20, (u, v) => flap(s, u, v, .0085), nm('Flap'), le('flap', 256, 384, P => { P.row(.1); P.seam(.5, .55, 1); }), (u, v) => .9 + .1 * v);
      sheet(20, 20, (u, v) => flap(s, u, v, .0035), nm('FlapFur'), painted('fur', 128, 128, 'fleece_rose', '#a98f66', P => P.dots(70, 0, 1, ['#fff4e0', '#bfa784'], 4, 10, 71, .7)), () => .9);
      tube(Array.from({ length: 41 }, (_, i) => { const t = i / 40, [u, v] = t < .33 ? [0, 1 - t / .33] : t < .67 ? [(t - .33) / .34, 0] : [1, (t - .67) / .33]; return flap(s, u, v, .006); }), .0034 * H, painted('piping', 64, 32, 'fleece_rose', '#a98f66'), false, 120);
      const p = flap(s, .5, .55, .0095), n = [p[0], 0, p[2] - cz]; cyl(p, n, .013, .011, .005, le('cup', 64, 64)); ringAt(flap(s, .5, .55, .014), n, .012, .0018, brass); for (const [du, dv] of [[-.08, .5], [.08, .5], [0, .6], [0, .5]]) ball(flap(s, .5 + du * 1.2, dv + .02, .0155), .0016 * H, dark); 
      const b = flap(s, .32, .03, .009); tube([b, [b[0] * .96, b[1] - .02 * H, b[2] + .003 * H], [b[0] * .9, b[1] - .045 * H, b[2] + .004 * H]], .0026 * H, le('strap', 64, 32)); if (s > 0) ringAt([b[0] * .92, b[1] - .04 * H, b[2] + .004 * H], n, .006, .0014, brass); }
    /* goggles pushed up on the forehead, on a strap round the cap */
    band(C, .13, .25, painted('gstrap', 1024, 48, 'ripstop_charcoal', '#3a3230', P => { P.row(.2, 'rgba(230,200,160,.4)'); P.row(.8, 'rgba(230,200,160,.4)'); }), .003);
    for (const a of [-.4, .4]) { const n = nrm(C, a, .2), p = C.pt(a, .2, .002 * H); const f = cyl(p, n, .0235, .0215, .011, le('cup2', 64, 64), true); ringAt(f, n, .021, .0036, brass); ringAt(p, n, .0232, .0026, le('cup3', 64, 64)); cyl(f.map((v, i) => v - n[i] * .003 * H), n, .02, .02, .001, solid('#5b7f8c', 'metal')); ball(f.map((v, i) => v + n[i] * .001 * H + [-.006 * H, .007 * H, 0][i]), .0028 * H, solid('#dfeefa', 'metal'), [1.5, 1, .5], 8); }
    tube([C.pt(-.12, .2, .012 * H), C.pt(0, .21, .015 * H), C.pt(.12, .2, .012 * H)], .0032 * H, brass); }

  if (id === 'hx_scooter') {
    const bot = a => E + lerp(.05, -.066, sm((Math.abs(a) - .92) / .34)) * H, S = shellOf({ clear: .014, top: .022, bot, taper: .05 });
    S.skin(painted('shell', 1024, 512, 'composite_silver', '#86b8b0', P => { P.poly([[.455, 0], [.545, 0], [.545, 1], [.455, 1]], 'composite_silver', '#efe6d2'); P.poly([[-.01, 0], [.045, 0], [.045, 1], [-.01, 1]], 'composite_silver', '#efe6d2'); P.poly([[.955, 0], [1.01, 0], [1.01, 1], [.955, 1]], 'composite_silver', '#efe6d2'); for (const u of [.445, .555, .055, .945]) P.line([[u, 0], [u, 1]], '#c2673f', 9); P.shade(.75, 1, 'rgba(255,255,255,0)', 'rgba(255,255,255,.18)'); }));
    /* stitched leather edging all round the opening */
    tube(Array.from({ length: 121 }, (_, i) => { const a = -PI + i / 120 * 2 * PI; return S.pt(a, bot(a) + .001 * H, .001); }), .0055 * H, painted('trim', 256, 32, 'leather_tobacco', '#7a4a30'), true, 260);
    const pk = (u, t, off) => { const a = lerp(-.86, .86, u), e = Math.pow(Math.max(0, Math.cos(a * PI / 1.72)), .5), p = S.pt(a, E + .063 * H, .001), w = t * .043 * e * H; return [p[0] + Math.sin(a) * w, p[1] - t * t * .014 * H - off * H, p[2] + Math.cos(a) * w]; };
    const tile = painted('peak', 256, 64, 'composite_silver', '#efe6d2', P => P.row(.85, 'rgba(194,103,63,.9)')); sheet(48, 10, (u, t) => pk(u, t, 0), nm('Peak'), tile, () => 1); sheet(48, 10, (u, t) => pk(u, t, .003), nm('PeakUnder'), dark, () => .8); sheet(48, 1, (u, t) => pk(u, 1, t * .003), nm('PeakEdge'), dark, () => .8);
    for (const a of [-.62, 0, .62]) { const p = S.pt(a, E + .068 * H, .001); cyl(p, S.normal(a, E + .068 * H), .0052, .0045, .003, steel); }
    for (const s of [-1, 1]) { const p = S.pt(s * 1.5, E - .02 * H, .001), n = S.normal(s * 1.5, E - .02 * H); cyl(p, n, .013, .012, .004, painted('disc', 64, 64, 'leather_tobacco', '#7a4a30')); ball(S.pt(s * 1.5, E - .02 * H, .005), .0036 * H, steel);
      ribbon((a, y) => face(a, y, .0045), [[s * 1.35, E - .055 * H], [s * 1.05, E - .078 * H], [s * .55, E - .094 * H], [0, E - .099 * H]].map(([a, y]) => [a, y]), .012, painted('chin', 256, 32, 'leather_tobacco', '#7a4a30', P => { P.row(.2); P.row(.8); })); }
    }

  if (id === 'hx_fullface' || id === 'hx_dirtbike') { const dirt = id === 'hx_dirtbike';
    const bot = a => E - (dirt ? .098 - .024 * sm((Math.abs(a) - .9) / .5) + .006 * back2(a) : .094 - .012 * Math.sin(a) ** 2 - .008 * Math.max(0, -Math.cos(a))) * H; function back2(a) { return Math.max(0, -Math.cos(a)); }
    const S = shellOf({ clear: .013, top: .02, bot, taper: .05, bump: (a, y) => { const f = Math.exp(-((a / (dirt ? .55 : .8)) ** 2)), q = sm((E - .022 * H - y) / (.03 * H)); return (dirt ? .034 : .013) * f * q; } });
    const port = dirt ? oval(0, E + .004 * H, 1.12, .039, 3.2, 64, (x, y) => [x, y * (1 - .16 * x * x) + (y < 0 ? .1 * (1 - Math.abs(x)) : 0)]) : oval(0, E + .002 * H, 1.25, .032, 3.4, 64);
    const art = dirt ? P => { P.fill(0, 1, 0, .2, 'composite_charcoal', '#2f3340');
        for (const s of [0, 1]) { const m = u => s ? 1 - u : u; P.poly([[m(.02), .42], [m(.2), .3], [m(.36), .55], [m(.44), .8], [m(.34), .74], [m(.18), .5]], 'composite_silver', '#b3372c'); P.poly([[m(.0), .26], [m(.16), .2], [m(.34), .42], [m(.24), .36], [m(.1), .36]], 'composite_silver', '#27406e'); P.line([[m(.02), .45], [m(.18), .53], [m(.34), .77]], '#f3eee0', 7); P.poly([[m(.36), .06], [m(.45), .06], [m(.47), .26], [m(.38), .24]], 'composite_silver', '#b3372c'); } P.poly([[.47, .72], [.53, .72], [.52, 1], [.48, 1]], 'composite_silver', '#27406e'); }
      : P => { for (const s of [0, 1]) { const m = u => s ? 1 - u : u; P.poly([[m(0), .5], [m(.14), .44], [m(.3), .62], [m(.42), .9], [m(.3), .84], [m(.14), .62]], 'composite_silver', '#8f98a8'); P.line([[m(0), .53], [m(.14), .47], [m(.3), .65], [m(.41), .9]], '#c2673f', 8); P.line([[m(.06), .12], [m(.3), .16], [m(.42), .08]], '#c2673f', 6); } P.shade(.7, 1, 'rgba(255,255,255,0)', 'rgba(210,225,255,.16)'); };
    S.skin(painted('shell', 1024, 512, dirt ? 'composite_silver' : 'composite_charcoal', dirt ? '#ded8c8' : '#39404f', art), [port]);
    S.rim(port, .0042, dark);
    if (dirt) {
      /* long visor peak bolted to the brow */
      const pk = (u, t, off) => { const x = u * 2 - 1, a = x * .74, p = S.pt(a, E + (.062 + .006 * (1 - x * x)) * H, .003), w = lerp(1, .78, t); return [p[0] * w, p[1] + (-.006 * t + .006 * Math.sin(t * PI) - .012 * x * x * (.4 + t) + .004 * Math.exp(-((x / .16) ** 2)) - off) * H, p[2] + t * (.082 - .012 * x * x) * H]; };
      sheet(48, 16, (u, t) => pk(u, t, 0), nm('Peak'), painted('peak', 512, 256, 'composite_silver', '#b3372c', P => { P.poly([[.42, 0], [.58, 0], [.55, 1], [.45, 1]], 'composite_silver', '#ded8c8'); for (const u of [.2, .8]) P.line([[u, .1], [u * .8 + .1, .9]], '#ded8c8', 14); }), () => 1); sheet(48, 16, (u, t) => pk(u, t, .0035), nm('PeakUnder'), dark, () => .8);
      tube([...Array.from({ length: 13 }, (_, i) => pk(0, i / 12, .0017)), ...Array.from({ length: 17 }, (_, i) => pk((i + 1) / 18, 1, .0017)), ...Array.from({ length: 13 }, (_, i) => pk(1, 1 - i / 12, .0017))], .0024 * H, dark, false, 160);
      for (const a of [-.7, 0, .7]) { const y = E + .064 * H; cyl(S.pt(a, y, .003), S.normal(a, y), .0065, .0055, .005, steel); }
      /* chin bar vents and guard */
      for (const s of [-1, 1]) { S.grille(s * .3, E - .066 * H, .13, .013, .0025, slots('vent', 'composite_charcoal', '#2f3340', 5)); S.rim(oval(s * .3, E - .066 * H, .13, .013, 3, 24), .0016, steel, .0025); }
      S.grille(0, E - .066 * H, .1, .014, .003, slots('mouth', 'composite_charcoal', '#2f3340', 6)); S.rim(oval(0, E - .066 * H, .1, .014, 3, 24), .0018, solid('#b3372c'), .003);
      /* goggles in the eye port with their strap over the shell */
      const G = oval(0, E + .001 * H, .74, .025, 2.8, 56, (x, y) => [x, y + (y < 0 ? .5 * Math.exp(-((x / .16) ** 2)) : 0)]), gp = (a, y, o) => PT(a, Math.max(head(a, y), head(a * .8, y) * .97, S.rad(a, y) - .024 * H) + o * H, y);
      tube(G.map(([a, y]) => gp(a, y, .009)), .0045 * H, solid('#ded8c8'), true, 180); { const m = G.length; sheet(m, 8, (u, v) => { const p = G[Math.round(u * m) % m]; return gp(p[0] * (1 - v), lerp(p[1], E + .002 * H, v), .0095); }, nm('Lens'), lens('#d98a3d', .82)); sheet(m, 1, (u, v) => { const p = G[Math.round(u * m) % m]; return gp(p[0], p[1], .009 * v); }, nm('Foam'), rubber, () => .9); }
      for (const s of [-1, 1]) ribbon((a, y) => S.pt(a, y, a * s < 1.16 ? -.004 : .0035), [[s * .8, E], [s * 1.2, E + .002 * H], [s * 2, E + .004 * H], [s * PI, E + .004 * H]], .02, painted('gstrap', 512, 64, 'ripstop_charcoal', '#23262f', P => { P.fill(0, 1, .36, .64, 'canvas_rust', '#b3372c'); P.row(.12, 'rgba(230,230,240,.4)'); P.row(.88, 'rgba(230,230,240,.4)'); }), 48);
    } else {
      const V = oval(0, E + .002 * H, 1.32, .036, 3.4, 64); S.panel(V, .004, lens('#1b2633', .9), 14); S.rim(V, .0018, solid('#0f1218'), .004);
      S.line([[-.9, E + .022 * H], [-.5, E + .027 * H], [-.1, E + .028 * H]], .0011, lens('#a9c6e6', .55), .0052);
      for (const s of [-1, 1]) { const y = E + .002 * H, n = S.normal(s * 1.42, y); cyl(S.pt(s * 1.42, y, .002), n, .0125, .0115, .006, dark); cyl(S.pt(s * 1.42, y, .008), n, .006, .005, .002, steel);
        S.grille(s * .3, E + .068 * H, .1, .006, .0035, slots('brow' + s, 'composite_charcoal', '#20242e', 4)); S.line([[s * .75, E - .076 * H], [s * 1.2, E - .07 * H], [s * 1.7, E - .078 * H]], .0016, solid('#c2673f')); }
      S.grille(0, E - .066 * H, .3, .012, .003, slots('chin', 'composite_charcoal', '#20242e', 5)); S.rim(oval(0, E - .066 * H, .3, .012, 3, 32), .0017, steel, .003);
      S.panel(oval(0, E - .04 * H, .07, .0035, 3, 16), .0065, solid('#c2673f'), 4);
      /* rear spoiler and exhaust vents */
      for (const s of [-1, 1]) S.grille(PI + s * .3, E + .045 * H, .16, .008, .003, slots('rear' + s, 'composite_charcoal', '#20242e', 4));
      sheet(32, 6, (u, t) => { const a = PI + lerp(-.62, .62, u), p = S.pt(a, E + .068 * H, .001), e = Math.pow(Math.max(0, Math.cos((u - .5) * PI)), .5); return [p[0] + Math.sin(a) * t * .018 * e * H, p[1] + t * .004 * H, p[2] + Math.cos(a) * t * .018 * e * H]; }, nm('Spoiler'), painted('spoiler', 128, 32, 'composite_charcoal', '#39404f'), () => 1); }
    }

  if (id === 'hx_hazmat') {
    const bot = a => E - (.098 - .014 * Math.sin(a) ** 2 - .006 * Math.max(0, -Math.cos(a))) * H, S = shellOf({ clear: .021, top: .032, bot, taper: .02, pow: 2.5, bump: (a, y) => .012 * Math.exp(-((a / .75) ** 2)) * sm((E - .03 * H - y) / (.03 * H)) });
    const port = oval(0, E - .004 * H, 1.0, .05, 3.2, 64);
    S.skin(painted('shell', 1024, 512, 'composite_silver', '#d9a62e', P => { P.fill(0, 1, 0, .1, 'composite_charcoal', '#34373f'); P.dots(120, .1, 1, ['#f3d27a', '#8a6415', '#6b4b10'], 6, 28, 41, .14); for (const u of [.25, .75]) P.seam(u, .1, 1, 'rgba(60,40,8,.5)'); P.row(.13, 'rgba(60,40,8,.6)');
      for (let i = -1; i < 6; i++) { P.poly([[.02 + i * .03, .3], [.035 + i * .03, .3], [.05 + i * .03, .4], [.035 + i * .03, .4]], null, '#22242b'); P.poly([[.83 + i * .03, .3], [.845 + i * .03, .3], [.86 + i * .03, .4], [.845 + i * .03, .4]], null, '#22242b'); } }), [port]);
    S.rim(port, .0085, rubber, .002); S.rim(oval(0, E - .004 * H, 1.07, .056, 3.2, 64), .0028, steel, .004); S.panel(port, .002, lens('#a9d3da', .3), 14, .004);
    for (let i = 0; i < 14; i++) { const [a, y] = oval(0, E - .004 * H, 1.1, .0575, 3.2, 14)[i]; S.bolt(a, y, .0032, steel, .003); }
    S.line([[-.7, E + .026 * H], [-.45, E + .034 * H], [-.15, E + .037 * H]], .0013, lens('#eefaff', .6), .0065);
    /* twin filters low on the cheeks, breathing valve between them */
    for (const s of [-1, 1]) { const a = s * .78, y = E - .071 * H, n0 = S.normal(a, y), n = [n0[0], n0[1] - .25, n0[2]], p = S.pt(a, y, -.004); let q = cyl(p, n, .021, .021, .009, rubber); q = cyl(q, n, .0245, .0245, .02, painted('can', 256, 64, 'composite_charcoal', '#4c5a4a', P => { for (const v of [.2, .5, .8]) P.row(v, '#22242b'); P.fill(0, 1, .56, .74, 'composite_silver', '#c9682f'); })); ringAt(q, n, .0235, .0024, steel); cyl(q, n, .0228, .0228, .001, slots('grill', 'composite_charcoal', '#34373f', 7));
      tube([S.pt(s * 1.12, E - .073 * H, .004), S.pt(s * 1.5, E - .066 * H, .012), S.pt(s * 2.1, E - .064 * H, .012), S.pt(s * 2.65, E - .07 * H, .004)], .0065 * H, painted('hose', 256, 32, 'ripstop_charcoal', '#3a3d47', P => { for (let u = 0; u < 1; u += .035) P.line([[u, 0], [u, 1]], '#15171c', 5); }), false, 60);
      const e = s * 1.55, ye = E + .012 * H, ne = S.normal(e, ye); cyl(cyl(S.pt(e, ye, .001), ne, .021, .02, .006, solid('#34373f')), ne, .012, .011, .004, solid('#c9682f')); }
    { const y = E - .076 * H, n = S.normal(0, y); cyl(cyl(S.pt(0, y, 0), n, .0165, .0155, .008, solid('#34373f')), n, .0125, .0125, .001, slots('valve', 'composite_charcoal', '#22242b', 6)); }
    /* mining lamp */
    { const y = E + .075 * H, n = [0, .12, 1], p = S.pt(0, y, -.004); const q = cyl(p, n, .02, .018, .014, solid('#34373f')); ringAt(q, n, .017, .003, steel); cyl(q, n, .0155, .0155, .001, solid('#fff0c0', 'metal')); }
    tube(Array.from({ length: 48 }, (_, i) => { const a = -PI + i / 48 * 2 * PI; return S.pt(a, bot(a) - .004 * H, .002); }), .0085 * H, rubber, true, 144); tube(Array.from({ length: 48 }, (_, i) => { const a = -PI + i / 48 * 2 * PI; return S.pt(a, bot(a) + .006 * H, .003); }), .003 * H, steel, true, 144);
    sheet(48, 3, (u, v) => { const a = lerp(-2.4, 2.4, u) + PI; return S.pt(a, lerp(E + .085 * H, E + .095 * H, v), .002); }, nm('Ridge'), solid('#34373f')); }

  if (id === 'hx_cowl') {
    /* a close hood: the head itself, bridged between brow, nose and chin */
    const yb = E - .108 * H, yT = top + .008 * H, ys = Array.from({ length: 61 }, (_, j) => lerp(yb, yT, j / 60)), N = 96;
    let R = ys.map(y => Array.from({ length: N }, (_, i) => { const a = i / N * 2 * PI, c = Math.max(0, Math.cos(a)); let r = head(a, clamp(y, lo, top - .004 * H)); if (y < lo + .006 * H) r *= 1 - .24 * c * sm((lo + .006 * H - y) / (.03 * H)); return r + (.0046 + .0115 * Math.exp(-(((a > PI ? a - 2 * PI : a) / .2) ** 2)) * sm((y - E + .05 * H) / (.014 * H)) * sm((E - .002 * H - y) / (.02 * H))) * H; }));
    for (let it = 0; it < 14; it++) R = R.map((r, j) => r.map((v, i) => Math.max(v, (r[(i + 1) % N] + r[(i + N - 1) % N]) / 2, j && j < 60 ? (R[j - 1][i] + R[j + 1][i]) / 2 - .0002 * H : 0)));
    const at = (a, y, o = 0) => { const f = clamp((y - yb) / (yT - yb), 0, .9999) * 60, j = Math.floor(f), e = f - j, g = ((a / (2 * PI)) % 1 + 1) % 1 * N, i = Math.floor(g) % N, t = g - Math.floor(g), q = r => lerp(r[i], r[(i + 1) % N], t); let r = lerp(q(R[j]), q(R[Math.min(60, j + 1)]), e); const d = clamp((y - (top - .035 * H)) / (yT - top + .035 * H), 0, 1); r = Math.min(r, (R[Math.floor((top - .035 * H - yb) / (yT - yb) * 60)][i] + .003 * H) * Math.sqrt(Math.max(0, 1 - Math.pow(d, 2.1)))); return PT(a, r + o * H, y); };
    const eye = s => oval(s * .33, E + .001 * H, .25, .0125, 2.4, 40, (x, y) => [x, y + .28 * x * s - (y > 0 ? .25 * (1 - x * s) * .5 : 0)]), eyes = [eye(-1), eye(1)];
    const mat = painted('hood', 1024, 512, 'ripstop_charcoal', '#33363f', P => { for (const u of [.36, .64, 0]) P.seam(u || .995, 0, 1, 'rgba(170,176,190,.28)'); P.row(.05, 'rgba(170,176,190,.35)'); P.row(.1, 'rgba(170,176,190,.35)'); P.fill(.44, .56, .02, .34, 'composite_charcoal', '#262932'); });
    sheet(176, 100, (u, v) => { const a = U(u), y = v < .8 ? lerp(yb, top - .035 * H, v / .8) : top - .035 * H + (yT - top + .035 * H) * Math.sin((v - .8) / .2 * PI / 2); return at(a, y); }, nm('Hood'), mat, (u, v) => .88 + .14 * v, (u, v) => { const a = U(u), y = lerp(yb, top - .035 * H, v / .8); return v > .8 || !eyes.some(e => inPoly(e, a, y)); });
    for (const e of eyes) { tube(e.map(([a, y]) => at(a, y, .0016)), .0028 * H, solid('#15171c'), true, 120); const m = e.length, c = e.reduce((s, p) => [s[0] + p[0] / m, s[1] + p[1] / m], [0, 0]); sheet(m, 5, (u, v) => { const p = e[Math.round(u * m) % m]; return at(lerp(p[0], c[0], v), lerp(p[1], c[1], v), .0012); }, nm('Lens'), lens('#5fb3b0', .85)); }
    const panel = (poly, off, spec, rim) => { const m = poly.length, c = poly.reduce((s, p) => [s[0] + p[0] / m, s[1] + p[1] / m], [0, 0]); sheet(m, 8, (u, v) => { const p = poly[Math.round(u * m) % m]; return at(lerp(p[0], c[0], v), lerp(p[1], c[1], v), off); }, nm('Plate'), spec, () => 1); sheet(m, 1, (u, v) => { const p = poly[Math.round(u * m) % m]; return at(p[0], p[1], off * v); }, nm('PlateEdge'), spec, () => .7); if (rim) tube(poly.map(([a, y]) => at(a, y, off)), .0012 * H, rim, true, 120); };
    const pts = (list, n = 8) => list.flatMap((p, i) => { const q = list[(i + 1) % list.length]; return Array.from({ length: n }, (_, t) => [lerp(p[0], q[0], t / n), E + lerp(p[1], q[1], t / n) * H]); });
    const plateM = tag => painted(tag, 256, 128, 'composite_charcoal', '#3f434e', P => P.shade(.6, 1, 'rgba(200,210,230,0)', 'rgba(200,210,230,.16)')), edge = solid('#5a606e');
    panel(pts([[-.1, .014], [0, .009], [.1, .014], [.72, .029], [.66, .043], [.12, .036], [0, .05], [-.12, .036], [-.66, .043], [-.72, .029]], 6), .0045, plateM('brow'), edge);
    panel(pts([[0, -.007], [.09, -.012], [.16, -.026], [.3, -.031], [.42, -.058], [.24, -.08], [0, -.086], [-.24, -.08], [-.42, -.058], [-.3, -.031], [-.16, -.026], [-.09, -.012]]), .0052, plateM('jaw'), edge);
    for (const s of [-1, 1]) { sheet(14, 10, (u, v) => { const y = (v * 2 - 1) * .985, x = (u * 2 - 1) * Math.pow(1 - Math.pow(Math.abs(y), 3), 1 / 3); return at(s * .2 + x * .1, E - .056 * H + y * .011 * H, .0062); }, nm('Mesh'), slots('mesh' + s, 'composite_charcoal', '#262932', 6), () => 1); panel(pts([[s * .5, -.034], [s * .95, -.02], [s * 1.1, -.05], [s * .7, -.07]]), .004, plateM('cheek' + s), edge);
      const p = at(s * 1.55, E - .004 * H, .002), n = [Math.sin(s * 1.55), 0, Math.cos(1.55)]; const q = cyl(p, n, .018, .0165, .006, solid('#2a2d36')); ringAt(q, n, .0125, .0016, solid('#5fb3b0', 'metal')); cyl(q, n, .008, .007, .003, solid('#444955')); }
    { const p = at(-1.62, E + .012 * H, .006); tube([p, [p[0] - .004 * H, p[1] + .03 * H, p[2] - .004 * H], [p[0] - .002 * H, p[1] + .06 * H, p[2] - .01 * H]], .0014 * H, solid('#2a2d36')); }
    tube(Array.from({ length: 25 }, (_, i) => { const y = lerp(E + .05 * H, yT, Math.sin(i / 24 * PI / 2)); return at(0, y, .002); }), .0035 * H, solid('#2a2d36'), false, 60);
    tube(Array.from({ length: 64 }, (_, i) => at(-PI + i / 64 * 2 * PI, yb, .001)), .003 * H, solid('#22252d', 'cloth'), true, 128); }

  /* a band over the crown from ear to ear, following the outside of the hair: th 0 is the top */
  const X0 = Math.max(...[.03, .04, .05].map(h => { const r = head(PI / 2, E + h * H); return Math.sqrt(Math.max(0, r * r - (.012 * H) ** 2)); })) + .001 * H, Y1 = top - .001 * H - (E + .012 * H);
  const overTop = th => 1 / Math.sqrt((Math.sin(th) / X0) ** 2 + (Math.max(0, Math.cos(th)) / Y1) ** 2) * (1 + .035 * Math.sin(Math.min(PI, Math.abs(th) * 2)) ** 2);
  const arcs = new Map(), arcR = th => { if (!arcs.size) { const n = 80, raw = Array.from({ length: n + 1 }, (_, i) => overTop(lerp(-1.75, 1.75, i / n), 0, 0)); let g = raw; for (let it = 0; it < 6; it++) g = g.map((v, i) => Math.max(raw[i], (g[Math.max(0, i - 1)] + v * 2 + g[Math.min(n, i + 1)]) / 4)); g.forEach((v, i) => arcs.set(i, v)); } const f = clamp((th + 1.75) / 3.5, 0, .9999) * 80, i = Math.floor(f); return lerp(arcs.get(i), arcs.get(i + 1), f - i); };
  const onTop = (th, up, dz) => { const d = arcR(th) + up * H; return [Math.sin(th) * d, E + .012 * H + Math.cos(th) * d, cz + (.012 + dz) * H]; };

  if (id === 'hx_maid') {
    /* a satin band over the crown from ear to ear, with a standing frill of lace */
    const at = (t, w, up) => onTop(lerp(-1.6, 1.6, t), up, w);
    sheet(64, 4, (u, v) => at(u, (v - .5) * .02, .0015 + .0015 * Math.sin(v * PI)), nm('Band'), painted('satin', 512, 64, 'composite_charcoal', '#2c2b34', P => { P.row(.12, 'rgba(230,225,215,.5)'); P.row(.88, 'rgba(230,225,215,.5)'); }), () => 1);
    const lace = painted('lace', 1024, 128, 'canvas_sand', '#f4efe4', P => { const x = P.x; x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 30; i++) { const u = (i + .5) / 30; x.beginPath(); x.arc(P.X(u), P.Y(.72), 6, 0, 7); x.fill(); x.beginPath(); x.arc(P.X(u + 1 / 60), P.Y(.5), 4, 0, 7); x.fill(); x.beginPath(); x.moveTo(P.X(i / 30) - 9, 0); x.quadraticCurveTo(P.X(i / 30), 30, P.X(i / 30) + 9, 0); x.fill(); } x.globalCompositeOperation = 'source-over'; P.line([[0, .3], [1, .3]], '#cfc6b4', 4); P.line([[0, .06], [1, .06]], '#ded6c6', 5); }, true);
    const frill = (h, w0, lean, n, ph, t0 = .1, t1 = .9) => sheet(260, 6, (u, v) => { const t = lerp(t0, t1, u), e = Math.pow(Math.sin(PI * u), .45), q = at(t, w0 + v * lean + .0055 * Math.sin(u * n * PI * 2 + ph) * v, .003 + v * h * e); return q; }, nm('Frill'), lace, (u, v) => .9 + .12 * Math.sin(u * n * PI * 2 + ph) * v + .06 * v);
    frill(.024, .001, .003, 15, 0, .16, .84); frill(.015, .008, .009, 15, 1.6, .18, .82);
    const beads = 22; for (let i = 0; i < beads; i++) ball(at(lerp(.19, .81, i / (beads - 1)), .011, .0035), .0022 * H, solid('#efe6d2', 'metal'), [1, 1, 1], 8);
    for (const s of [0, 1]) { const p = at(s ? .955 : .045, .006, .004), sx = s ? 1 : -1, ribbonM = painted('bow', 128, 64, 'composite_charcoal', '#2c2b34', P => P.row(.12, 'rgba(230,225,215,.5)'));
      for (const d of [-1, 1]) sheet(14, 10, (u, v) => { const t = u * 2 * PI, w = Math.sin(t / 2); return [p[0] + sx * (.004 + .005 * w * Math.sin(t)) * H, p[1] + (v - .5) * .015 * H * (.45 + w), p[2] + d * (.024 * (1 - Math.cos(t)) / 2) * H]; }, nm('Bow'), ribbonM, () => 1);
      ball([p[0] + sx * .005 * H, p[1], p[2]], .0052 * H, solid('#2c2b34', 'cloth')); for (const d of [-1, 1]) sheet(4, 10, (u, v) => [p[0] + sx * (.004 + .004 * Math.sin(v * 3)) * H, p[1] - v * .058 * H, p[2] + (d * v * .013 + (u - .5) * .011) * H], nm('Tail'), ribbonM, () => 1); } }

  if (id === 'hx_catmask') {
    const le = (tag, W, Hh, draw) => painted(tag, W, Hh, 'leather_navy', '#2f2a35', P => { P.dots(60, 0, 1, ['#5a5264', '#17141c'], 6, 24, 91, .2); if (draw) draw(P); });
    /* the bare face, smoothed only sideways, so the mask sits on the brow, nose and cheekbones */
    const rel = (a, y) => Math.max(head(a, y), (head(a - .06, y) + head(a + .06, y)) / 2, (head(a, y - .004 * H) + head(a, y + .004 * H)) / 2), at = (a, y, o = 0) => PT(a, rel(a, y) + (.0028 + o) * H, y);
    const hi = a => E + (.0175 + .021 * sm(Math.abs(a) / .95) - .004 * Math.exp(-((a / .1) ** 2))) * H, low = a => E - (.02 + .004 * Math.exp(-((a / .13) ** 2)) - .024 * sm((Math.abs(a) - .3) / .65)) * H, A = .98;
    const eye = s => oval(s * .33, E + .0005 * H, .2, .0095, 2, 36, (x, y) => [x, y * (1 - .25 * x * s) + .3 * x * s]), eyes = [eye(-1), eye(1)];
    const P2 = (u, v, o) => { const a = lerp(-A, A, u); return at(a, lerp(low(a), hi(a), v), o); };
    const keep = (u, v) => { const a = lerp(-A, A, u); return !eyes.some(e => inPoly(e, a, lerp(low(a), hi(a), v))); };
    sheet(150, 48, (u, v) => P2(u, v, .0022 * Math.sin(PI * v)), nm('Mask'), le('mask', 512, 160, P => { P.row(.07, 'rgba(210,190,220,.4)'); P.row(.93, 'rgba(210,190,220,.4)'); P.seam(.5, .5, 1, 'rgba(210,190,220,.35)'); }), (u, v) => .9 + .16 * v, keep);
    tube([...Array.from({ length: 41 }, (_, i) => P2(i / 40, 1, .0004)), ...Array.from({ length: 41 }, (_, i) => P2(1 - i / 40, 0, .0004))], .0018 * H, solid('#4b4356', 'cloth'), true, 300);
    for (const e of eyes) { tube(e.map(([a, y]) => at(a, y, .0016)), .0017 * H, steel, true, 120); }
    /* sculpted brow and cheek ridges */
    for (const s of [-1, 1]) { tube([[.06, .012], [.2, .017], [.42, .025], [.66, .032], [.88, .036]].map(([a, y]) => at(s * a, E + y * H, .0025)), .0028 * H, le('ridge', 64, 32), false, 60); tube([[.16, -.02], [.36, -.0165], [.6, -.007], [.8, .006]].map(([a, y]) => at(s * a, E + y * H, .002)), .002 * H, le('ridge2', 64, 32), false, 50);
      for (const [a, y] of [[.72, .022], [.79, .0245], [.86, .027]]) ball(at(s * a, E + y * H, .003), .002 * H, steel, [1, 1, 1], 8);
      ribbon((a, y) => PT(a, head(a, y) + .004 * H, y), [[s * .9, E + .028 * H], [s * 1.5, E + .036 * H], [s * 2.3, E + .034 * H], [s * PI, E + .03 * H]], .012, le('strap', 256, 32, P => { P.row(.2, 'rgba(210,190,220,.4)'); P.row(.8, 'rgba(210,190,220,.4)'); }), 48);
      /* ears: a curved leather shell with a softer lining, standing on the band over the crown */
      const ear = (u, v, inn) => { const g = lerp(-1, 1, u), w = Math.pow(1 - v, .8) * (1 + .25 * Math.sin(PI * v)), th = s * .58 + g * .27 * w + s * .05 * v, b = onTop(th, v * .041 + .0005, 0), c = Math.cos(g * PI / 2); return [b[0], b[1], b[2] + (inn ? .002 - .006 * c * (1 - v) : -.012 * c * (1 - v)) * H]; };
      sheet(18, 18, (u, v) => ear(u, v, false), nm('Ear'), le('ear', 128, 128, P => P.shade(0, 1, 'rgba(0,0,0,.2)', 'rgba(190,170,210,.14)')), () => 1); sheet(18, 18, (u, v) => ear(lerp(.08, .92, u), v * .9, true), nm('EarIn'), painted('earin', 64, 64, 'fleece_rose', '#7d4f66'), () => .95);
      tube([...Array.from({ length: 13 }, (_, i) => ear(0, i / 12, false)), ...Array.from({ length: 12 }, (_, i) => ear(1, 1 - (i + 1) / 12, false))], .0018 * H, solid('#4b4356', 'cloth'), false, 80); }
    /* band over the top of the head carrying the ears */
    sheet(60, 2, (u, v) => onTop(lerp(-1.6, 1.6, u), .001, (v - .5) * .012), nm('HeadBand'), le('hband', 256, 32), () => 1); }
}
