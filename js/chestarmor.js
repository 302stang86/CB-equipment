/* The missed catalog chest armor. Outlines are inches: x from the middle (wearer left is +), y down from the shoulder top. F lies on the chest, Bk on the back. */
function chestArmor(k) {
  const { id, add: add0, F, Bk, panel: panel0, slab, rect, dot, ribbon, trace, shoulder, sideStrap, sidePanel, across, frameBuckle, capeSurf, capeSheet, sheet, rivet, can, plate, oct, nb, sy, u, lerp, clamp, topY, frontZ, za, J, V, hwAt } = k, PI = Math.PI;
  /* the game spreads chest gear evenly over the shirt below by these names, and moves round hard parts as solid pieces */
  const add = (name, geos, paint, b) => {
    /* pieces sharing a paint are joined on export, so a part that must move on its own gets a paint one shade step away */
    const own = /^CA(SRing|SHubStud|SHub)F|^CAH(Seat|Ring|Core|Spokes)/.test(name) ? 1 : /^CAS(Ring|HubStud|Hub)B|^CAHCell.*L$/.test(name) ? 2 : /^CAHCell.*R$/.test(name) ? 3 : b === 0 || /^CAW(Bib|Stitch|Corner)/.test(name) ? 4 : 0;
    if (own) { const key = paint + own; EVCL_PAINT[key] = EVCL_PAINT[paint].replace(/^#(.{5})(.)/, (_, a, c) => '#' + a + (parseInt(c, 16) ^ own).toString(16)); paint = key; }
    add0((own === 4 ? 'EvclApron' : own ? 'EvclGuardRigid' : b === 2 ? 'EvclVest' : 'EvclGuardCap') + name, geos, paint, b); };
  /* fine enough that stacked pieces follow the same curve */
  const panel = (f, p, o, t, a = 14, b = 14) => { const xs = p.map(q => q[0]), ys = p.map(q => q[1]); return panel0(f, p, o, t, Math.max(a, Math.ceil((Math.max(...xs) - Math.min(...xs)) * 3)), Math.max(b, Math.ceil((Math.max(...ys) - Math.min(...ys)) * 3))); };
  const sides = fn => [[1, 'L'], [-1, 'R']].forEach(([s, n]) => fn(s, n));
  const flip = (poly, s) => poly.map(([x, y]) => [s * x, y]);
  /* two layers of a line of stitches or studs along a path on the body */
  const along = (surf, list, n, o, r) => { const c = new THREE.CatmullRomCurve3(list.map(([x, y]) => V(x, y, 0))); return Array.from({ length: n }, (_, i) => { const p = c.getPoint(i / (n - 1)); return dot(surf, p.x, p.y, o, r); }); };
  const line = (surf, list, w, o, th = .06) => ribbon(trace(surf, list, o), w, th);
  const vert = (surf, x, y0, y1, w, o, th = .06) => line(surf, [0, .25, .5, .75, 1].map(t => [x, lerp(y0, y1, t)]), w, o, th);
  /* a sleeveless vest shell in one paint: two fronts, back, sides and shoulders */
  const vest = (paint, bot, vee, o, t, open = .06, sideTop = -8) => {
    const half = [[2.7, -1.5], [4.9, -1.6], [4.7, -4.6], [5.4, -6.8], [6.2, -8], [6.1, bot], [open, bot], [open, vee], [1.7, (vee - 1.5) / 2]];
    sides((s, n) => { add('CAFront' + n, panel(F, flip(half, s), o, t, 18, 26), paint, 2); add('CASide' + n, sidePanel(s, bot + .02, sideTop, o - .06, t), paint, 2);
      add('CAShoulder' + n, [ribbon(shoulder(s * 3.8, [[s * 3.8, -3], [s * 3.8, -1.7]], [[s * 3.8, -1.7], [s * 3.8, -3]], o + .02), 2.2, t)], paint, 2); });
    add('CABack', panel(Bk, [[-3, -1.3], [3, -1.3], [4.9, -1.7], [4.6, -5], [5.7, -8], [5.8, bot], [-5.8, bot], [-5.7, -8], [-4.6, -5], [-4.9, -1.7]], o, t, 28, 26), paint, 2); };
  /* neck edge from the front opening over the shoulders and round the back */
  const neck = (vee, o, w, th, x0 = .3) => [ribbon([...trace(F, [[-x0, vee], [-1.6, (vee - 1.7) / 2], [-2.6, -1.7]], o), ...[Bk(-2.7 * u, sy - 1.0 * u, o)], ...trace(Bk, [[-1.4, -1.0], [0, -1.1], [1.4, -1.0]], o), Bk(2.7 * u, sy - 1.0 * u, o), ...trace(F, [[2.6, -1.7], [1.6, (vee - 1.7) / 2], [x0, vee]], o)], w, th)];
  /* a collar lying round the neck and open at the front; up lifts its inner edge into a stand collar */
  const collar = (name, paint, t0, t1, gap, up = 0, d0 = .55) => { const C = capeSurf(-2.0, -1.4, -2.2, 3.5 - Math.abs(J[6].x) / u), P = (s, q, d) => { const a = lerp(gap, 2 * PI - gap, s), e = Math.min(1, Math.min(s, 1 - s) / .16), k = e * e * (3 - 2 * e), p = C(a, lerp(t0, lerp(t0 + (t1 - t0) * .35, t1, k), q), d0 + d + .12 * Math.sin(PI * q)); p[1] += up * (1 - q) * k * u; return p; }; add(name, slab(P, 0, .16, 60, 8), paint, 2); };
  const lapel = (name, vee, o, paint, w = 1.7) => { collar(name + 'Collar', paint, .3, 1, .8, .35, .1);
    sides((s, n) => add(name + 'Lapel' + n, panel(F, flip([[2.2, -1.7], [3.4, -2.3], [w + 1.6, -3.7], [w + .5, -4.0], [.12, vee - .1], [.12, vee + .5]], s), o, .16), paint, 2)); };
  const pocket = (name, cx, cy, w, h, o, body, flap, stud, lift = .3) => { add(name, panel(F, rect(cx, cy, w, h, .35), o, lift, 10, 10), body, 2); add(name + 'Flap', panel(F, [[cx - w / 2 - .08, cy + h / 2 + .15], [cx + w / 2 + .08, cy + h / 2 + .15], [cx + w / 2 + .08, cy + h / 2 - .75], [cx, cy + h / 2 - 1.25], [cx - w / 2 - .08, cy + h / 2 - .75]], o + lift, .13, 10, 6), flap, 2); add(name + 'Snap', [dot(F, cx, cy + h / 2 - .75, o + lift + .17, .17)], stud, 2); };
  /* plate domed over a shoulder; rides on the collar bone, as the arms hang */
  const cap = (s, b0, b1, half, lift, taper = .84) => { const j = J[s > 0 ? 6 : 10], top = topY(s * (Math.abs(j.x) - .5 * u), j.z), R = clamp((top ?? j.y + 2.6 * u) - j.y, 2 * u, 3.4 * u) + .3 * u;
    return (ss, q0, d) => { const w = lerp(1, taper, ss) * (1 - .1 * Math.pow(Math.abs(ss - .5) * 2, 4)), q = .5 + (q0 - .5) * w, b = lerp(b0, b1, ss), f = lerp(half, -half, q), r = R + (lift + d) * u + .45 * u * Math.max(0, b - 1.3), droop = u * Math.pow(f / half, 2);
      return [j.x + s * Math.sin(b) * r * Math.cos(f * .5), j.y - .2 * u + Math.cos(b) * r * Math.cos(f * .5) - droop, j.z + Math.sin(f) * r]; }; };
  const bone = s => s > 0 ? 5 : 9;
  const pauldron = (s, n, layers, size = 1) => layers.forEach(([b0, b1, half, lift, t, paint], i) => add('CAPauldron' + i + n, slab(cap(s, b0, b1 * size, half, lift), 0, t, 14, 18), paint, bone(s)));
  const ringOn = (surf, x, y, o, r, tube, paint, name) => { const g = new THREE.TorusGeometry(r * u, tube * u, 10, 32); g.translate(...surf(x * u, sy + y * u, o)); add(name, [g], paint, 2); };
  const disc = (surf, x, y, o, r, h, seg = 32) => { const p = surf(x * u, sy + y * u, o), sg = surf === F ? 1 : -1; return can(p, [p[0], p[1], p[2] + sg * h * u], r, seg); };
  const belts = (name, y, o, w, paint, metal = 'silver') => sides((s, n) => { add(name + n, [ribbon(sideStrap(s, y, o), w, .16)], paint, 2); add(name + 'Bk' + n, [frameBuckle(F, s * 4.9, y, o + .36, w * 1.05, w * 1.3)], metal, 2); });

  if (id === 'ca_fieldvest') { const bot = nb - .5, vee = -5.2;
    vest('oliveDark', bot, vee, .3, .26);
    const q = (surf, xs, y0, y1, n) => { const out = []; for (let i = 0; i < n; i++) { const y = lerp(y0, y1, (i + .5) / n), h = (y0 - y1) / n; for (let j = 0; j < xs.length - 1; j++) { const a = xs[j], b = xs[j + 1], up = (i + j) % 2 ? 1 : -1; out.push(line(surf, [[a, y - up * h / 2], [(a + b) / 2, y], [b, y + up * h / 2]], .1, .55, .05)); } } return out; };
    sides((s, n) => { add('CAQuiltF' + n, q(F, [.5, 1.9, 3.3, 4.7, 5.7].map(x => s * x), -6.2, bot + .5, 6), 'olive', 2); pocket('CAPocketLow' + n, s * 3.4, bot + 2.9, 3.7, 3.6, .56, 'olive', 'khakiDark', 'copper'); });
    pocket('CAPocketChest', 3.1, -6.4, 2.8, 2.6, .56, 'olive', 'khakiDark', 'copper', .2);
    add('CAQuiltB', q(Bk, [-5, -3.33, -1.67, 0, 1.67, 3.33, 5], -2.6, bot + .5, 8), 'olive', 2);
    lapel('CAVest', vee, .6, 'khakiDark');
    add('CAPlacket', panel(F, rect(.35, (vee + bot) / 2, 1.0, vee - bot, .1), .56, .1, 4, 20), 'khakiDark', 2);
    add('CASnaps', [0, 1, 2, 3, 4].map(i => dot(F, .35, lerp(vee - .6, bot + .7, i / 4), .72, .22)), 'copper', 2);
    add('CAHem', [across(F, -5.7, 5.7, bot + .2, .54, .5, .08), across(Bk, -5.6, 5.6, bot + .2, .54, .5, .08)], 'khakiDark', 2);
    add('CATabs', [across(Bk, -4.6, -2.2, bot + 2.6, .56, .9, .12), across(Bk, 2.2, 4.6, bot + 2.6, .56, .9, .12)], 'khakiDark', 2); }

  if (id === 'ca_denimvest') { const bot = Math.max(nb + 3.4, -12), vee = -5.4;
    vest('denim', bot, vee, .3, .18, .25);
    lapel('CADenim', vee, .5, 'denimDark');
    sides((s, n) => { pocket('CADPocket' + n, s * 3.3, -7.2, 2.6, 2.4, .48, 'denim', 'denimDark', 'copper', .14);
      add('CADSeam' + n, [line(F, [[s * 2.1, -8.6], [s * 1.8, -10], [s * 1.6, bot + .8]], .1, .5, .04), line(F, [[s * 4.5, -8.6], [s * 4.4, -10], [s * 4.1, bot + .8]], .1, .5, .04), line(F, [[s * .55, vee - .4], [s * .55, -8], [s * .55, bot + .2]], .09, .5, .04)], 'ochre', 2);
      add('CADArm' + n, [ribbon(shoulder(s * 4.95, [[s * 5.3, -6.6], [s * 4.8, -4.4], [s * 4.95, -1.8]], [[s * 4.95, -1.8], [s * 4.7, -4.6], [s * 5.4, -7.2]], .42), .3, .2)], 'denimPale', 2); });
    add('CADYoke', [line(Bk, [[-4.6, -5], [-2.4, -5.3], [0, -5.7], [2.4, -5.3], [4.6, -5]], .12, .5, .04), line(Bk, [[-2.6, -5.6], [-2.2, -8], [-1.9, bot + .8]], .1, .5, .04), line(Bk, [[2.6, -5.6], [2.2, -8], [1.9, bot + .8]], .1, .5, .04)], 'ochre', 2);
    add('CADBand', [across(F, -5.7, -.3, bot + .4, .48, .95, .1), across(F, .3, 5.7, bot + .4, .48, .95, .1), across(Bk, -5.5, 5.5, bot + .4, .48, .95, .1)], 'denimDark', 2);
    /* frayed raw hem */
    const fray = (surf, a, b, n) => Array.from({ length: n }, (_, i) => { const x = lerp(a, b, i / (n - 1)), l = .35 + .25 * Math.abs(Math.sin(i * 5.3)); return can(surf(x * u, sy + bot * u, .4), surf((x + .1 * Math.sin(i * 2.1)) * u, sy + (bot - l) * u, .42), .045, 5); });
    add('CADFray', [...fray(F, -5.8, -.4, 34), ...fray(F, .4, 5.8, 34), ...fray(Bk, -5.6, 5.6, 64)], 'denimPale', 2);
    add('CADButtons', [0, 1, 2, 3].map(i => dot(F, .6, lerp(vee - .7, bot + .4, i / 3), .6, .2)), 'copper', 2);
    add('CADTape', [across(Bk, -2.6, -.9, -7.3, .5, 1.1, .08), across(Bk, .9, 2.6, -7.3, .5, 1.1, .08)], 'khakiDark', 2); }

  if (id === 'ca_motovest') { const bot = nb + .8, zip = [[2.4, -3.2], [1.9, -6], [1.2, -9], [.6, -12], [.3, bot + .3]];
    vest('blackLeather', bot, -4.6, .3, .2);
    lapel('CAMoto', -5.0, .52, 'blackLeather', 2.1);
    add('CAMOver', panel(F, [[-.6, -5.4], [2.6, -4.6], [2.5, -6], [1.8, -9], [1.1, -12], [.8, bot], [-.6, bot]], .5, .12), 'blackLeather', 2);
    add('CAMZip', [line(F, zip, .55, .86, .1)], 'chrome', 2); add('CAMZipTape', [line(F, zip, .16, 1.0, .06)], 'black', 2);
    add('CAMZipPull', panel(F, rect(2.2, -4.6, .4, 1.1, .1), 1.0, .14), 'chrome', 2);
    sides((s, n) => { add('CAMPad' + n, [-.75, -.37, 0, .37, .75].map(d => ribbon(shoulder(s * (3.85 + d), [[s * (3.85 + d), -2.8]], [[s * (3.85 + d), -2.8]], .5), .24, .14)), 'graphite', 2);
      add('CAMPocketZip' + n, [line(F, [[s * 4.6, bot + 4.4], [s * 3.8, bot + 3.4], [s * 3.1, bot + 2.5]], .36, .5, .08)], 'chrome', 2);
      add('CAMDart' + n, [line(F, [[s * 4.5, -5], [s * 3.6, -8], [s * 3.2, -10.6], [s * 3.8, bot + .6]], .1, .5, .05)], 'black', 2);
      add('CAMLace' + n, [0, 1, 2, 3, 4].flatMap(i => { const y = bot + 1.4 + i * 1.1, P = sideStrap(s, y, .4), Q = sideStrap(s, y + .8, .4); return [can(P[2], Q[4], .06, 6), can(P[4], Q[2], .06, 6)]; }), 'silver', 2); });
    add('CAMSnaps', [[-2.9, -3.8], [2.9, -3.8], [-3.0, -2.5], [3.0, -2.5]].map(([x, y]) => dot(F, x, y, .74, .15)), 'chrome', 2);
    add('CAMBelt', [across(F, -5.8, 5.8, bot + .7, .54, 1.2, .16), across(Bk, -5.6, 5.6, bot + .7, .54, 1.2, .16)], 'blackLeather', 2);
    add('CAMBuckle', [frameBuckle(F, -1.0, bot + .7, .86, 1.7, 1.6)], 'chrome', 2);
    add('CAMBackSeams', [line(Bk, [[-4.5, -4.6], [0, -5.2], [4.5, -4.6]], .1, .52, .05), vert(Bk, -2.3, -5.2, bot + 1.4, .1, .52), vert(Bk, 2.3, -5.2, bot + 1.4, .1, .52)], 'graphite', 2); }

  if (id === 'ca_motocross') { const b = -11.4;
    add('CAXPadF', panel(F, [[-3, -2.4], [3, -2.4], [4.7, -4.4], [5.6, -7.6], [5, b], [-5, b], [-5.6, -7.6], [-4.7, -4.4]], .28, .26, 28, 20), 'black', 2);
    add('CAXPadB', panel(Bk, [[-3, -1.8], [3, -1.8], [4.6, -4.6], [5.2, -7.6], [4.6, b], [-4.6, b], [-5.2, -7.6], [-4.6, -4.6]], .28, .26, 28, 20), 'black', 2);
    sides((s, n) => { add('CAXPlate' + n, panel(F, flip([[.5, -3], [2.8, -3], [4.4, -4.8], [5.1, -7.4], [3.6, -8.8], [.5, -8]], s), .56, .32, 14, 16), 'crimson', 2);
      add('CAXLow' + n, panel(F, flip([[.5, -8.5], [3.5, -9.3], [4.5, -8.6], [4.2, -10.8], [.5, -11]], s), .56, .26, 14, 8), 'chrome', 2);
      add('CAXVents' + n, [0, 1, 2].map(i => line(F, [[s * 1.3, -4.6 - i], [s * 2.5, -4.9 - i], [s * 3.6, -5.5 - i]], .34, .88, .05)), 'black', 2);
      add('CAXFlash' + n, [line(F, [[s * .9, -3.5], [s * 2.8, -3.6], [s * 4.1, -5.2], [s * 4.6, -7.2]], .26, .88, .06)], 'chrome', 2);
      add('CAXStrap' + n, [ribbon(shoulder(s * 3.6, [[s * 3.4, -3.4], [s * 3.6, -1.7]], [[s * 3.6, -1.7], [s * 3.4, -3.4]], .5), 1.9, .2)], 'black', 2); add('CAXClip' + n, [frameBuckle(F, s * 3.5, -2.4, .84, 1.9, 1.0)], 'silver', 2);
      pauldron(s, n, [[-.02, 1.45, .8, .05, .2, 'black'], [.08, 1.3, .68, .28, .24, 'crimson'], [.5, .95, .3, .55, .1, 'chrome']]); });
    add('CAXSpine', [0, 1, 2, 3, 4].flatMap(i => panel(Bk, [[-1.9 + i * .14, -3 - i * 1.6], [1.9 - i * .14, -3 - i * 1.6], [1.6 - i * .14, -4.4 - i * 1.6], [-1.6 + i * .14, -4.4 - i * 1.6]], .56, .4, 10, 5)), 'crimson', 2);
    add('CAXSpineLine', [0, 1, 2, 3, 4].flatMap(i => panel(Bk, rect(0, -3.7 - i * 1.6, .7, 1.0, .15), .98, .08, 4, 4)), 'chrome', 2);
    add('CAXWing', [-1, 1].flatMap(s => panel(Bk, flip([[2.1, -3.4], [3.6, -3.6], [4.6, -7], [3.6, -9.4], [1.9, -9]], s), .56, .24, 10, 12)), 'chrome', 2);
    add('CAXBolts', [[1, -3.3], [4.6, -7.9], [1, -7.7], [3.9, -10.3]].flatMap(([x, y]) => [-1, 1].map(s => dot(F, s * x, y, .92, .16))), 'silver', 2);
    belts('CAXBelt', -9.9, .4, 1.1, 'black'); }

  if (id === 'ca_riot') { const b = nb + 1.2;
    vest('black', b, -3.4, .34, .5, .02, -7.6);
    sides((s, n) => { add('CARChest' + n, panel(F, flip([[.35, -3], [3.2, -2.9], [4.6, -4.4], [5.3, -7], [4.4, -8.2], [.35, -8.2]], s), .84, .5, 14, 14), 'slateDark', 2);
      add('CARRim' + n, [line(F, [[s * .9, -3.6], [s * 3.1, -3.5], [s * 4.3, -5], [s * 4.8, -7], [s * 4.1, -7.7], [s * .9, -7.7]], .2, 1.36, .06)], 'graphite', 2);
      [0, 1, 2].forEach(i => add('CARAb' + i + n, panel(F, flip([[.25, -8.6 - i * 1.9], [4.2 - i * .1, -8.6 - i * 1.9], [4.4 - i * .1, -9.4 - i * 1.9], [4.0 - i * .1, -10.2 - i * 1.9], [.25, -10.2 - i * 1.9]], s), .84, .42, 12, 6), i % 2 ? 'graphite' : 'slateDark', 2));
      pauldron(s, n, [[-.15, 1.75, 1.05, .1, .3, 'black'], [-.1, 1.0, .98, .42, .32, 'slateDark'], [.8, 1.75, .9, .38, .26, 'graphite']]);
      add('CARPins' + n, [[.15, .15], [.15, .85], [.8, .18], [.8, .82]].map(([a, c]) => rivet(cap(s, -.1, 1.0, .98, .76)(a, c, 0), .18)), 'silver', bone(s)); });
collar('CARCollar', 'black', .25, .95, .85, 1.0, .3);
    [0, 1, 2, 3].forEach(i => add('CARBack' + i, panel(Bk, [[-4.4 + i * .2, -3 - i * 2.5], [4.4 - i * .2, -3 - i * 2.5], [4.2 - i * .2, -5.1 - i * 2.5], [-4.2 + i * .2, -5.1 - i * 2.5]].map(([x, y]) => [x, Math.max(y, b + .2)]), .84, .42, 24, 8), i % 2 ? 'graphite' : 'slateDark', 2));
    add('CARLabel', panel(F, rect(2.4, -5.0, 2.6, 1.0, .1), 1.34, .06), 'chrome', 2);
    [-9.6, -12.6].filter(y => y > b + .8).forEach((y, i) => belts('CARBelt' + i, y, 1.15, 1.3, 'graphite')); }

  if (id === 'ca_studharness') { const hub = -8.2, low = -12.4;
    const xs = s => shoulder(s * 3.8, [[s * .9, hub + .6], [s * 2.3, -5.6], [s * 3.5, -3.4], [s * 3.8, -1.7]], [[s * 3.8, -1.7], [s * 2.6, -4.2], [s * .8, -7.2]], .22);
    sides((s, n) => { add('CASStrap' + n, [ribbon(xs(s), 1.8, .22)], 'leather', 2); add('CASEdge' + n, [ribbon(shoulder(s * 3.8, [[s * .9, hub + .6], [s * 2.3, -5.6], [s * 3.5, -3.4], [s * 3.8, -1.7]], [[s * 3.8, -1.7], [s * 2.6, -4.2], [s * .8, -7.2]], .46), 1.1, .07)], 'brownLeather', 2);
      add('CASStuds' + n, [...along(F, [[s * 1.1, hub + 1.0], [s * 2.3, -5.6], [s * 3.5, -3.4]], 7, .6, .2), ...along(Bk, [[s * 3.6, -2.4], [s * 2.6, -4.2], [s * 1.2, -6.6]], 6, .6, .2)], 'chrome', 2);
      const lo = [[s * .9, hub - .6], [s * 2.6, -10.2], [s * 4.6, low]], lb = [[s * .8, -8.4], [s * 2.6, -10.4], [s * 4.4, low]];
      add('CASLow' + n, [line(F, lo, 1.6, .22, .22), line(Bk, lb, 1.6, .22, .22), ribbon(sideStrap(s, low, .14), 1.6, .22)], 'leather', 2);
      add('CASLowStuds' + n, [...along(F, [[s * 1.7, -9.3], [s * 3, -10.6], [s * 4.2, -11.9]], 5, .5, .2), ...along(Bk, [[s * 1.6, -9.3], [s * 3, -10.8], [s * 4.1, -11.9]], 5, .5, .2)], 'chrome', 2);
      add('CASBuckle' + n, [frameBuckle(F, s * 3.1, -4.2, .6, 2.1, 1.7, -s * .5), frameBuckle(F, s * 4.7, low, .6, 1.5, 2.0)], 'silver', 2); });
    add('CASBand', [across(F, -4.6, 4.6, low, .2, 1.6, .22), across(Bk, -4.4, 4.4, low, .2, 1.6, .22)], 'leather', 2);
    add('CASBandStuds', [...along(F, [[-3.4, low], [0, low], [3.4, low]], 9, .48, .18), ...along(Bk, [[-3.4, low], [0, low], [3.4, low]], 9, .48, .18)], 'chrome', 2);
    for (const [surf, y, n] of [[F, hub, 'F'], [Bk, -7.8, 'B']]) { add('CASHub' + n, [disc(surf, 0, y, .24, 1.35, .26)], 'brownLeather', 2); ringOn(surf, 0, y, .62, 1.3, .2, 'chrome', 'CASRing' + n); add('CASHubStud' + n, [dot(surf, 0, y, .5, .42)], 'silver', 2); } }

  if (id === 'ca_underbust') { const t = -10.0, b = Math.max(nb + 1.6, -13.6), m = (t + b) / 2;
    add('CAUBandF', panel(F, [[-5.6, t + .3], [-2.6, t - .1], [0, t + .5], [2.6, t - .1], [5.6, t + .3], [5.5, b], [1.2, b - .3], [0, b - 1.0], [-1.2, b - .3], [-5.5, b]], .24, .22, 30, 14), 'blackLeather', 2);
    add('CAUBandB', panel(Bk, [[-5.4, t + .3], [5.4, t + .3], [5.4, b], [-5.4, b]], .24, .22, 24, 10), 'blackLeather', 2);
    sides((s, n) => { add('CAUSide' + n, sidePanel(s, b, t + .3, .18, .22), 'blackLeather', 2);
      add('CAUStrap' + n, [ribbon(shoulder(s * 3.7, [[s * 4.5, t + .1], [s * 4.8, -7.4], [s * 4.3, -4.6], [s * 3.7, -1.7]], [[s * 3.7, -1.7], [s * 2.8, -4.6], [s * 1.4, -7.4], [s * 1.0, t + .2]], .26), 1.0, .18), line(F, [[s * 4.4, -5], [s * 3, -4.6], [s * 1.4, -4.4], [0, -4.4]], .7, .28, .16)], 'blackLeather', 2);
      add('CAURings' + n, [], 'chrome', 2); ringOn(F, s * 4.35, -5.0, .5, .55, .11, 'chrome', 'CAURing' + n);
      add('CAUBuckleS' + n, [frameBuckle(F, s * 4.75, -7.2, .55, 1.3, 1.3), frameBuckle(Bk, s * 2.2, -5.8, .5, 1.3, 1.2, s * .5)], 'chrome', 2);
      add('CAUPiping' + n, [line(F, [[s * 5.4, t + .1], [s * 2.6, t - .25], [s * .3, t + .15]], .14, .48, .06), line(F, [[s * 5.4, b + .2], [s * 1.3, b - .05]], .14, .48, .06), vert(F, s * 2.3, t - .4, b + .3, .12, .48), vert(F, s * 3.9, t - .2, b + .3, .12, .48)], 'graphite', 2); });
    [t - .7, m, b + .6].forEach((y, i) => { add('CAUStrapF' + i, [across(F, -1.9, 1.9, y, .5, .8, .14)], 'brownLeather', 2); add('CAUBuckF' + i, [frameBuckle(F, 0, y, .78, 1.2, 1.2)], 'chrome', 2); add('CAURiv' + i, [-1.6, 1.6].map(x => dot(F, x, y, .68, .14)), 'chrome', 2); });
    const n = 6; add('CAULace', Array.from({ length: n - 1 }, (_, i) => [lerp(t, b + .4, i / (n - 1)), lerp(t, b + .4, (i + 1) / (n - 1))]).flatMap(([a, c]) => [line(Bk, [[-.8, a], [0, (a + c) / 2], [.8, c]], .14, .54, .1), line(Bk, [[.8, a], [0, (a + c) / 2], [-.8, c]], .14, .56, .1)]), 'silver', 2);
    add('CAUEyelets', Array.from({ length: n }, (_, i) => lerp(t, b + .4, i / (n - 1))).flatMap(y => [-.95, .95].map(x => dot(Bk, x, y, .5, .15))), 'chrome', 2); }

  if (id === 'ca_welder') {
    /* the bib lies on the chest; from the waist the skirt hangs clear of the thighs */
    const top = -4.2, wy = nb + .6, end = nb - 17, Z = []; for (let i = 0; i <= 40; i++) Z.push(frontZ(sy + lerp(wy, end, i / 40) * u));
    let mx = 0; const zr = Z.map((z, i) => (mx = Math.max(z, mx - .06 * u, i ? mx - .03 * u : z)) + 1.0 * u);
    const half = y => y > wy ? lerp(4.9, 6.6, clamp((top - y) / (top - wy), 0, 1)) - (y > -6 ? (y + 6) * .7 : 0) : lerp(6.6, 7.6, clamp((wy - y) / (wy - end), 0, 1));
    const P = (x, y, o) => { const z1 = () => { const f = clamp((wy - y) / (wy - end), 0, 1) * 40, i = Math.min(39, f | 0); return lerp(zr[i], zr[i + 1], f - i) - .03 * x * x * u; }; const a = F(x * u, sy + Math.max(y, wy) * u, .3)[2]; const q = clamp((wy + 1.5 - y) / 3, 0, 1); return [x * u, sy + y * u, lerp(a, Math.max(a - 1.2 * u, z1()), y < wy ? 1 : q * .5) + (o + .18 * Math.sin(x * 1.5) * clamp((wy - y) / 8, 0, 1)) * u]; };
    add('CAWBib', slab((s, q, d) => { const y = lerp(top, wy, q), h = half(y); return P(lerp(-h, h, s), y, d); }, .25, .2, 30, 22), 'leather', 2);
    add('CAWSkirt', [...slab((s, q, d) => { const y = lerp(wy + .1, end, q), h = half(y); return P(lerp(-h, h, s), y, d); }, 0, .2, 30, 30), sheet(30, 30, (s, q) => { const y = lerp(wy + .1, end, q), h = half(y); return P(lerp(h, -h, s), y, 0); })], 'leather', 0);
    const st = (f, n, o = .47) => Array.from({ length: n }, (_, i) => { const [x, y] = f(i / (n - 1)); return rivet(P(x, y, o), .07); });
    sides((s, n) => { add('CAWStitch' + n, st(t => { const y = lerp(top - .5, wy, t); return [s * (half(y) - .4), y]; }, 26), 'sand', 2); add('CAWStitchLow' + n, st(t => { const y = lerp(wy, end + .4, t); return [s * (half(y) - .4), y]; }, 44, .24), 'sand', 0);
      add('CAWNeck' + n, [ribbon(shoulder(s * 3.4, [[s * 3.3, top - .4], [s * 3.4, -1.7]], [[s * 3.4, -1.7], [s * 1.4, -5.6], [-s * 1.6, -9.6], [-s * 4.4, wy]], .4 + (s > 0 ? .08 : 0)), 1.2, .18)], 'brownLeather', 2);
      add('CAWTie' + n, [ribbon(sideStrap(s, wy, .3), 1.2, .18)], 'brownLeather', 2); add('CAWCorner' + n, [-.35, .35].map(d => rivet(P(s * 5.8, wy + .35 + d, .25), .2)), 'copper', 2);
      add('CAWKnee' + n, slab((a, q, d) => P(s * 3.5 + (a - .5) * 5.2, lerp(wy - 8.4, wy - 14.6, q), d), .22, .14, 14, 14), 'brownLeather', 0); });
    add('CAWBelt', [across(Bk, -4.8, 4.8, wy, .4, 1.2, .18)], 'brownLeather', 2); add('CAWBeltBuckle', [frameBuckle(Bk, 0, wy, .7, 1.6, 1.7)], 'copper', 2);
    add('CAWPocket', slab((a, q, d) => P((a - .5) * 7.6, lerp(wy - 1.8, wy - 6.6, q), d), .22, .2, 16, 10), 'brownLeather', 0);
    add('CAWPocketStitch', [...st(t => [lerp(-3.5, 3.5, t), wy - 6.3], 26, .46), ...st(t => [0, lerp(wy - 2.0, wy - 6.3, t)], 16, .46)], 'sand', 0);
    add('CAWRivets', [[-3.6, -2.1], [3.6, -2.1], [-3.6, -6.3], [3.6, -6.3]].map(([x, y]) => rivet(P(x, wy + y, .46), .18)), 'copper', 0);
    /* the mantle: a short leather cape with a stand collar */
    const C = capeSurf(-4.4, -5.6, 3.2, 2.6);
    add('CAWMantle', [sheet(72, 14, (s, q) => C(lerp(-PI, PI, s), lerp(.1, 1, q), .3 + .55 * Math.sin(PI * q)))], 'brownLeather', 2);
    add('CAWMantleHem', [ribbon(Array.from({ length: 49 }, (_, i) => C(lerp(-PI, PI, i / 48), 1, .3)), .34, .14)], 'leather', 2);
    add('CAWMantleStitch', Array.from({ length: 90 }, (_, i) => rivet(C(i / 90 * 2 * PI, .92, .36), .06)), 'sand', 2);
    add('CAWCollar', [ribbon(Array.from({ length: 41 }, (_, i) => C(lerp(-PI, PI, i / 40), .12, .32)), 1.0, .2)], 'leather', 2);
    add('CAWClasp', [-.13, .13].map(a => rivet(C(a, .5, .95), .3)).concat([-.13, .13].map(a => rivet(C(a, .76, .8), .3))), 'copper', 2); }

  if (id === 'ca_exoframe') { const b = nb + 1.6;
    vest('graphite', b, -3.0, .3, .2, .02, -7.6);
    sides((s, n) => { add('CAEPec' + n, panel(F, flip([[.6, -3.2], [3.4, -3.0], [4.7, -4.6], [5.2, -7.2], [3.2, -8.4], [.6, -7.4]], s), .6, .4, 14, 14), 'silver', 2);
      add('CAEPecIn' + n, panel(F, flip([[1.3, -4.1], [3.2, -3.9], [4.0, -5.2], [4.2, -6.7], [3.0, -7.3], [1.3, -6.6]], s), 1.02, .12, 12, 10), 'slate', 2);
      [0, 1, 2].forEach(i => add('CAERib' + i + n, [line(F, [[s * .9, -9 - i * 1.7], [s * 2.6, -9.5 - i * 1.7], [s * 4.6, -9.1 - i * 1.7]].map(([x, y]) => [x, Math.max(y, b + .3)]), .95, .56, .34), ribbon(sideStrap(s, Math.max(-9.1 - i * 1.7, b + .3), .46), .7, .24)], 'silver', 2));
      add('CAEStrut' + n, [ribbon(shoulder(s * 3.7, [[s * 3.8, -3.4], [s * 3.7, -1.7]], [[s * 3.7, -1.7], [s * 3.2, -3.4], [s * 2.2, -5.4]], .6), 1.3, .36)], 'silver', 2);
      add('CAEStrutLine' + n, [ribbon(shoulder(s * 3.7, [[s * 3.8, -3.2], [s * 3.7, -1.7]], [[s * 3.7, -1.7], [s * 3.2, -3.2]], 1.0), .3, .06)], 'copper', 2);
      add('CAEPiston' + n, [can(Bk(s * 3.6 * u, sy - 5.6 * u, 1.0), Bk(s * 3.3 * u, sy - 8.6 * u, 1.0), .42, 16)], 'black', 2); add('CAERod' + n, [can(Bk(s * 3.3 * u, sy - 8.6 * u, 1.0), Bk(s * 3.0 * u, sy - 11.4 * u, 1.0), .22, 12)], 'chrome', 2);
      add('CAEJoint' + n, [disc(Bk, s * 3.6, -5.4, .5, .75, .8, 20), disc(Bk, s * 3.0, -11.6, .5, .65, .8, 20)], 'copper', 2);
      pauldron(s, n, [[-.05, 1.5, .85, .12, .18, 'graphite'], [0, .85, .78, .34, .26, 'silver'], [.75, 1.45, .7, .32, .22, 'silver']]);
      add('CAEPins' + n, [[.9, -3.5], [4.6, -7], [3.2, -8.0], [.9, -7.2]].map(([x, y]) => dot(F, s * x, y, 1.04, .15)), 'copper', 2); });
    add('CAESternum', panel(F, [[-.55, -3.3], [.55, -3.3], [.9, -5.6], [.55, -8.2], [.7, b + .3], [-.7, b + .3], [-.55, -8.2], [-.9, -5.6]], .74, .4, 8, 22), 'slateDark', 2);
    add('CAECore', panel(F, rect(0, -5.6, 1.0, 1.7, .3), 1.16, .14), 'tealLight', 2);
    add('CAESpine', [0, 1, 2, 3, 4, 5, 6].filter(i => -3 - i * 1.6 > b + .8).flatMap(i => panel(Bk, [[-1.25, -2.6 - i * 1.6], [1.25, -2.6 - i * 1.6], [.85, -3.9 - i * 1.6], [-.85, -3.9 - i * 1.6]], .54, .6, 8, 4)), 'silver', 2);
    add('CAESpineCable', [-1, 1].map(s => vert(Bk, s * 1.7, -2.8, b + .6, .3, .56, .3)), 'black', 2); }

  if (id === 'ca_recon') { const b = nb + 1.6;
    vest('graphite', b, -3.2, .28, .18, .02, -7.8);
    collar('CACCollar', 'charcoal', .25, .85, .8, .8, .2);
    sides((s, n) => { add('CACUp' + n, panel(F, flip([[.3, -3.4], [2.9, -2.9], [4.6, -4.8], [5.2, -7.4], [2.6, -7.8], [.3, -6.4]], s), .5, .2, 14, 14), 'charcoal', 2);
      add('CACLow' + n, panel(F, flip([[.3, -6.8], [2.6, -8.2], [5.1, -7.8], [4.6, -10.2], [2.0, -10.6], [.3, -9.6]], s), .42, .2, 14, 12), 'black', 2);
      add('CACAb' + n, panel(F, flip([[.3, -10.0], [2.0, -11.0], [4.5, -10.6], [4.2, Math.max(b + .2, -13.4)], [.3, Math.max(b + .2, -13.4)]], s), .34, .2, 14, 10), 'charcoal', 2);
      add('CACWeave' + n, Array.from({ length: 5 }, (_, i) => line(F, [[s * (.9 + i * .75), -3.7 - i * .25], [s * (1.35 + i * .75), -5.0 - i * .25], [s * (1.8 + i * .62), -6.3 - i * .2]], .1, .72, .03)), 'graphite', 2);
      add('CACGlow' + n, [line(F, [[s * .3, -6.6], [s * 2.6, -8.0], [s * 5.0, -7.6]], .14, .64, .06), line(F, [[s * .3, -9.8], [s * 2.0, -10.8], [s * 4.5, -10.4]], .14, .56, .06)], 'tealLight', 2);
      add('CACStrap' + n, [ribbon(shoulder(s * 3.7, [[s * 3.6, -3.2], [s * 3.7, -1.7]], [[s * 3.7, -1.7], [s * 3.4, -3.4]], .5), 1.7, .16)], 'black', 2); add('CACClip' + n, [frameBuckle(F, s * 3.6, -2.6, .76, 1.7, .9)], 'silver', 2);
      add('CACPouch' + n, panel(F, rect(s * 3.5, Math.max(b + 1.3, -12.2), 1.9, 2.2, .3), .56, .6, 8, 8), 'graphite', 2); add('CACPouchFlap' + n, panel(F, rect(s * 3.5, Math.max(b + 2.0, -11.5), 2.0, .9, .2), 1.16, .12, 8, 4), 'black', 2);
      add('CACBackP' + n, panel(Bk, flip([[1.0, -2.8], [3.2, -2.8], [4.4, -5], [4.2, -8], [1.0, -9.2]], s), .48, .2, 12, 14), 'charcoal', 2); add('CACBackL' + n, panel(Bk, flip([[1.0, -9.7], [4.4, -8.4], [4.6, -11], [1.0, -12]], s), .48, .18, 12, 8), 'black', 2); });
    add('CACSpine', panel(Bk, rect(0, -7.2, 1.4, 9.2, .3), .5, .28, 6, 20), 'black', 2); add('CACSpineGlow', [vert(Bk, 0, -3.4, -11, .16, .8)], 'tealLight', 2);
    add('CACRadio', panel(F, rect(-3.2, -4.7, 1.3, 2.1, .2), .72, .5, 6, 6), 'black', 2); add('CACAntenna', [can(F(-3.6 * u, sy - 3.7 * u, 1.0), F(-3.7 * u, sy - 1.9 * u, 1.5), .08, 8)], 'silver', 2);
    [-9.0, -11.2].filter(y => y > b + .6).forEach((y, i) => belts('CACBelt' + i, y, .36, .9, 'black')); }

  if (id === 'ca_multibelt') { const low = nb + 1.4;
    sides((s, n) => add('CABase' + n, [ribbon(sideStrap(s, low, .2), 1.7, .2)], 'brownLeather', 2));
    add('CABBand', [across(F, -5, 5, low, .22, 1.7, .2), across(Bk, -5, 5, low, .22, 1.7, .2)], 'brownLeather', 2); add('CABBandBuckle', [frameBuckle(F, 1.2, low, .6, 2.0, 2.1)], 'ochre', 2);
    /* everything hangs from the left shoulder */
    add('CABPlateF', panel(F, [[2.2, -2.4], [4.8, -2.4], [5.3, -6.8], [3.4, -8.6], [1.4, -7.4], [.8, -4.6]], .26, .26, 14, 16), 'leather', 2);
    add('CABPlateB', panel(Bk, [[2.2, -2.2], [4.7, -2.2], [5.1, -7], [2.6, -8.4], [.8, -5]], .26, .26, 14, 16), 'leather', 2);
    const over1 = ribbon(shoulder(3.7, [[3.7, -3.2], [3.7, -1.7]], [[3.7, -1.7], [3.7, -3.2]], .4), 2.4, .22); add('CABTop', [over1], 'leather', 2);
    const D = [[[-5.0, -10.4], [-2.6, -8.0], [.4, -5.6], [3.0, -3.6]], [[-5.0, -12.6], [-2.2, -10.0], [1.0, -7.4], [3.8, -5.2]], [[-3.6, low + .4], [-1.0, -11.8], [2.0, -9.4], [4.6, -7.2]]];
    D.forEach((p, i) => { add('CABDiag' + i, [line(F, p, 1.25, .72 + .05 * i, .18), line(Bk, p.map(([x, y], j) => [x, i === 2 && !j ? low : y + .5]), 1.25, .72 + .05 * i, .18)], i === 1 ? 'blackLeather' : 'brownLeather', 2);
      const a = p[1], c = p[2], r = Math.atan2(c[1] - a[1], c[0] - a[0]); add('CABDiagB' + i, [frameBuckle(F, (a[0] * (2 - i * .5) + c[0] * (1 + i * .5)) / 3, (a[1] * (2 - i * .5) + c[1] * (1 + i * .5)) / 3, .1 + .98, 1.6, 1.7, r)], i === 1 ? 'silver' : 'ochre', 2);
      add('CABHoles' + i, [.12, .2, .28].map(t => { const q = new THREE.CatmullRomCurve3(p.map(([x, y]) => V(x, y, 0))).getPoint(t); return dot(F, q.x, q.y, .92 + .05 * i, .11); }), 'silver', 2); });
    add('CABSideR', [ribbon(sideStrap(-1, -10.6, .34), 1.25, .18), ribbon(sideStrap(-1, -12.6, .38), 1.25, .18)], 'blackLeather', 2);
    pauldron(1, 'L', [[-.35, 2.1, 1.12, .12, .26, 'brownLeather'], [-.3, .55, 1.08, .42, .26, 'silver'], [.35, 1.15, 1.04, .38, .26, 'silver'], [.95, 1.7, .96, .34, .26, 'silver'], [1.5, 2.15, .86, .28, .24, 'silver']]);
    [[-.3, .55, 1.08, .7], [.35, 1.15, 1.04, .66], [.95, 1.7, .96, .62], [1.5, 2.15, .86, .54]].forEach(([a, b, h, o], i) => add('CABPins' + i, [.1, .37, .63, .9].map(q => rivet(cap(1, a, b, h, o)(.5, q, 0), .17)), 'ochre', 5));
    add('CABGuard', slab(cap(1, -.42, -.12, .8, .7, 1), 0, .9, 4, 16), 'silver', 5);
    add('CABPouch', panel(F, rect(-3.2, low + .2, 2.6, 2.9, .4), .46, .9, 8, 8), 'leather', 2); add('CABPouchFlap', panel(F, rect(-3.2, low + 1.1, 2.8, 1.5, .4), 1.36, .16, 8, 5), 'brownLeather', 2); add('CABPouchStud', [dot(F, -3.2, low + .65, 1.58, .2)], 'ochre', 2); }

  if (id === 'ca_dualstrap') { const low = nb + 1.6;
    sides((s, n) => { add('CATStrap' + n, [ribbon(shoulder(s * 3.6, [[s * 4.2, low], [s * 4.1, -9], [s * 3.9, -5.6], [s * 3.6, -1.7]], [[s * 3.6, -1.7], [s * 3.0, -4.6], [s * 1.2, -7.4], [-s * 1.4, -10.4], [-s * 3.8, low]], .3 + (s > 0 ? .1 : 0)), 1.9, .2)], 'graphite', 2);
      add('CATPad' + n, [ribbon(shoulder(s * 3.6, [[s * 3.75, -4.0], [s * 3.6, -1.7]], [[s * 3.6, -1.7], [s * 3.3, -3.6]], .56), 2.5, .26)], 'black', 2);
      add('CATLoops' + n, [-6.2, -7.5, -8.8].map(y => line(F, [[s * 3.05, y], [s * 4.0, y], [s * 4.95, y]], .55, .56, .12)), 'black', 2);
      add('CATBuckle' + n, [frameBuckle(F, s * 3.85, -4.9, .7, 2.3, 1.3), frameBuckle(F, s * 4.15, -10.2, .6, 2.2, 1.3)], 'silver', 2);
      add('CATSide' + n, [ribbon(sideStrap(s, low, .26), 1.9, .2)], 'graphite', 2); });
    add('CATBelt', [across(F, -4.8, 4.8, low, .28, 1.9, .2), across(Bk, -4.8, 4.8, low, .28, 1.9, .2)], 'graphite', 2);
    add('CATBeltLine', [across(F, -4.8, 4.8, low, .5, .5, .05), across(Bk, -4.8, 4.8, low, .5, .5, .05)], 'khakiStrap', 2); add('CATClasp', [frameBuckle(F, 0, low, .64, 2.3, 2.1)], 'silver', 2);
    add('CATChest', [across(F, -3.2, 3.2, -6.8, .5, 1.0, .14)], 'black', 2); add('CATChestClip', panel(F, rect(0, -6.8, 1.8, 1.3, .25), .66, .26, 6, 6), 'charcoal', 2);
    const pouch = (m, x, y, w, h, d, p, f) => { add('CATPouch' + m, panel(F, rect(x, y, w, h, .35), .5, d, 10, 10), p, 2); add('CATFlap' + m, panel(F, rect(x, y + h * .3, w + .2, h * .46, .3), .5 + d, .16, 10, 6), f, 2); add('CATTab' + m, panel(F, rect(x, y + h * .08, .6, h * .34, .1), .68 + d, .1, 4, 4), 'khakiStrap', 2); add('CATSnap' + m, [dot(F, x, y + h * .0, .8 + d, .15)], 'silver', 2); };
    pouch('A', -2.9, low + .2, 2.7, 3.3, 1.0, 'khakiDark', 'khaki'); pouch('B', 2.9, low + .2, 2.7, 3.3, 1.0, 'khakiDark', 'khaki');
    /* radio on the wearer's left strap, light on the right */
    add('CATRadio', panel(F, rect(4.0, -7.6, 1.8, 3.2, .25), .7, .85, 8, 10), 'black', 2); add('CATRadioFace', panel(F, rect(4.0, -7.0, 1.2, .9, .1), 1.56, .06, 4, 4), 'teal', 2); add('CATAntenna', [can(F(4.5 * u, sy - 6.1 * u, 1.2), F(4.7 * u, sy - 3.4 * u, 2.0), .1, 8)], 'charcoal', 2);
    add('CATTorch', [can(F(-4.0 * u, sy - 9.0 * u, 1.15), F(-4.0 * u, sy - 5.9 * u, 1.15), .5, 16)], 'charcoal', 2); add('CATTorchHead', [can(F(-4.0 * u, sy - 6.0 * u, 1.15), F(-4.0 * u, sy - 5.1 * u, 1.15), .68, 18)], 'silver', 2); add('CATTorchLens', [can(F(-4.0 * u, sy - 5.12 * u, 1.15), F(-4.0 * u, sy - 5.0 * u, 1.15), .56, 18)], 'tealLight', 2);
    /* back: crossing plate and drag handle */
    add('CATCross', panel(Bk, [[-1.7, -7.2], [1.7, -7.2], [2.0, -8.6], [1.4, -10.2], [-1.4, -10.2], [-2.0, -8.6]], .66, .26, 12, 12), 'black', 2); add('CATCrossRiv', [[-1.2, -7.8], [1.2, -7.8], [-1, -9.7], [1, -9.7]].map(([x, y]) => dot(Bk, x, y, .96, .17)), 'silver', 2);
    add('CATHandle', [ribbon([Bk(-1.2 * u, sy - 5.6 * u, .3), Bk(-.8 * u, sy - 4.9 * u, 1.1), Bk(.8 * u, sy - 4.9 * u, 1.1), Bk(1.2 * u, sy - 5.6 * u, .3)], .8, .2), across(Bk, -2.4, 2.4, -5.9, .4, .9, .14)], 'khakiStrap', 2); }

  if (id === 'ca_corsetplate') { const b = nb - .3;
    add('CAKBase', panel(F, [[-3.4, -5.4], [3.4, -5.4], [5.6, -7.6], [5.4, b + .1], [-5.4, b + .1], [-5.6, -7.6]], .22, .14, 34, 30), 'graphite', 2);
    sides((s, n) => { add('CAKBust' + n, panel(F, flip([[.2, -5.6], [2.2, -4.3], [4.4, -4.9], [5.5, -7.4], [5.3, -8.8], [2.8, -9.9], [.2, -8.8]], s), .34, .3, 18, 18), 'charcoal', 2);
      add('CAKEdge' + n, [line(F, [[s * .3, -5.7], [s * 2.2, -4.5], [s * 4.3, -5.1], [s * 5.3, -7.4]], .3, .64, .1)], 'silver', 2);
      add('CAKRib' + n, panel(F, flip([[.7, -9.4], [2.8, -10.3], [5.4, -9.2], [5.0, -12.0], [.7, -12.3]], s), .42, .28, 16, 10), 'graphite', 2);
      add('CAKWaist' + n, panel(F, flip([[.7, -12.2], [5.0, -11.9], [5.3, b], [2.4, b - .3], [.7, b]], s), .36, .28, 16, 10), 'charcoal', 2);
      add('CAKBone' + n, [line(F, [[s * 2.6, -10.5], [s * 2.3, -12], [s * 2.7, b + .2]], .2, .7, .1), line(F, [[s * 4.3, -10.1], [s * 3.8, -12], [s * 4.3, b + .2]], .2, .7, .1)], 'silver', 2);
      add('CAKSide' + n, sidePanel(s, b, -8, .26, .24), 'graphite', 2);
      add('CAKStrap' + n, [ribbon(shoulder(s * 3.7, [[s * 3.6, -5], [s * 3.8, -3.4], [s * 3.7, -1.7]], [[s * 3.7, -1.7], [s * 3.4, -3.8], [s * 3.0, -5.6]], .32), 1.4, .18)], 'black', 2); add('CAKClip' + n, [frameBuckle(F, s * 3.75, -3.5, .6, 1.8, 1.2)], 'silver', 2);
      add('CAKBackP' + n, panel(Bk, flip([[.9, -5.2], [4.4, -5.2], [5.4, -7.8], [5.3, b], [.9, b]], s), .3, .26, 16, 20), 'charcoal', 2);
      add('CAKBackB' + n, [vert(Bk, s * 2.6, -5.8, b + .3, .2, .58, .1)], 'silver', 2); });
    add('CAKBusk', panel(F, [[-.6, -8.9], [.6, -8.9], [.75, -11], [.6, b - .3], [0, b - 1.0], [-.6, b - .3], [-.75, -11]], .56, .34, 6, 18), 'black', 2);
    [-9.8, -11.3, -12.8, -14.3].filter(y => y > b + .3).forEach((y, i) => add('CAKLatch' + i, [...panel(F, rect(0, y, 1.9, .6, .15), .94, .16, 6, 4)], 'silver', 2));
    add('CAKModesty', panel(Bk, rect(0, (b - 5.4) / 2, 2.4, -5.4 - b, .1), .22, .1, 6, 20), 'black', 2);
    const n = 8, Y = Array.from({ length: n }, (_, i) => lerp(-5.8, b + .5, i / (n - 1)));
    add('CAKLace', Y.slice(1).flatMap((y, i) => [line(Bk, [[-1.1, Y[i]], [0, (Y[i] + y) / 2], [1.1, y]], .16, .6, .1), line(Bk, [[1.1, Y[i]], [0, (Y[i] + y) / 2], [-1.1, y]], .16, .62, .1)]), 'khakiStrap', 2); add('CAKEyelets', Y.flatMap(y => [-1.2, 1.2].map(x => dot(Bk, x, y, .56, .17))), 'silver', 2);
    add('CAKMolle', [-1, 1].flatMap(s => [0, 1].map(i => line(F, [[s * 1.2, -12.9 - i], [s * 3, -12.9 - i], [s * 4.7, -12.8 - i]], .5, .68, .1)).filter((_, i) => -12.9 - i > b + .4)), 'black', 2); }

  if (id === 'ca_hazard') { const b = nb + 1.8, core = -6.4;
    vest('graphite', b, -3.0, .3, .22, .02, -7.6);
    sides((s, n) => { add('CAHPlate' + n, panel(F, flip([[.9, -3.0], [3.5, -2.9], [4.8, -4.6], [5.4, -7.4], [4.2, -9.4], [.9, -9.4]], s), .54, .42, 16, 16), 'ochrePaint', 2);
      const bar = i => flip([[3.0 + i * .62, -7.0 - i * .1], [3.3 + i * .62, -7.0 - i * .1], [2.9 + i * .62, -9.0 + i * .2], [2.6 + i * .62, -9.0 + i * .2]], s); add('CAHStripe' + n, [0, 1, 2].flatMap(i => panel(F, bar(i), .97, .06, 3, 8)), 'black', 2);
      add('CAHLow' + n, panel(F, flip([[.5, -9.9], [4.3, -9.8], [4.6, -11.6], [3.6, b + .2], [.5, b + .2]], s), .54, .34, 14, 10), 'charcoal', 2);
      add('CAHTube' + n, [can(F(s * 1.5 * u, sy + (core - 1.6) * u, 1.1), F(s * 2.2 * u, sy - 10.4 * u, 1.1), .26, 12), can(F(s * 2.2 * u, sy - 10.4 * u, 1.1), F(s * 3.6 * u, sy - 11 * u, 1.0), .26, 12)], 'teal', 2); add('CAHFit' + n, [rivet(F(s * 2.2 * u, sy - 10.4 * u, 1.1), .34), rivet(F(s * 3.6 * u, sy - 11 * u, 1.0), .4)], 'silver', 2);
      add('CAHStrap' + n, [ribbon(shoulder(s * 3.7, [[s * 3.7, -3.2], [s * 3.7, -1.7]], [[s * 3.7, -1.7], [s * 3.5, -3.4]], .52), 1.9, .24)], 'black', 2); add('CAHClip' + n, [frameBuckle(F, s * 3.7, -2.5, .84, 2.0, 1.0)], 'silver', 2);
      pauldron(s, n, [[-.05, 1.35, .85, .12, .2, 'charcoal'], [.02, 1.2, .74, .36, .26, 'ochrePaint'], [.45, .7, .7, .63, .06, 'black']]);
      add('CAHBolts' + n, [[1.3, -3.5], [4.3, -4.9], [4.8, -7.0], [1.3, -9.0]].map(([x, y]) => dot(F, s * x, y, 1.0, .17)), 'silver', 2);
      add('CAHCell' + n, [can(Bk(s * 2.0 * u, sy - 4.0 * u, 1.3), Bk(s * 2.0 * u, sy - 10.2 * u, 1.3), .85, 20)], 'charcoal', 2); add('CAHCellGlow' + n, [-5.2, -7.1, -9.0].map(y => can(Bk(s * 2.0 * u, sy + (y + .35) * u, 1.3), Bk(s * 2.0 * u, sy + (y - .35) * u, 1.3), .9, 20)), 'tealLight', 2); });
    add('CAHSeat', [disc(F, 0, core, .3, 2.35, .85, 40)], 'charcoal', 2); ringOn(F, 0, core, 1.2, 2.05, .28, 'silver', 'CAHRing'); add('CAHCore', [disc(F, 0, core, 1.05, 1.45, .22, 40)], 'tealLight', 2); ringOn(F, 0, core, 1.32, 1.4, .13, 'black', 'CAHRingIn');
    add('CAHSpokes', [0, 1, 2].map(i => { const a = i / 3 * 2 * PI + PI / 2, c = F(0, sy + core * u, 1.38); return can([c[0] + Math.cos(a) * .5 * u, c[1] + Math.sin(a) * .5 * u, c[2]], [c[0] + Math.cos(a) * 2 * u, c[1] + Math.sin(a) * 2 * u, c[2]], .17, 8); }), 'silver', 2);
    add('CAHBackP', panel(Bk, [[-3.4, -2.6], [3.4, -2.6], [4.4, -5], [4.2, -10.6], [3, -11.8], [-3, -11.8], [-4.2, -10.6], [-4.4, -5]], .54, .3, 24, 18), 'ochrePaint', 2);
    add('CAHBackBar', [across(Bk, -3.6, 3.6, -3.6, 1.1, .8, .4), across(Bk, -3.6, 3.6, -10.8, .9, .8, .4)], 'silver', 2);
    belts('CAHBelt', -9.6, .5, 1.1, 'black'); }
}
