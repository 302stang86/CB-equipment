/* The missed catalog jackets and short cloaks. Long coats are left out (Mitchell, 2026-12-27). Same outline units as js/chestarmor.js. */
PRINT_ITEMS.jkp1 = { kind: 'shirt', base: '#39424f', second: '#22272f', trim: 'second', paint(k) { const { c, poly, line, dot, W, FW } = k;
  for (const p of [0, 1]) { poly(p, [[-.64, 0], [.64, 0], [.64, .2], [.3, .25], [0, .23], [-.3, .25], [-.64, .2]], '#c9682f'); line(p, [[-.64, .2], [-.3, .25], [0, .23], [.3, .25], [.64, .2]], '#22272f', 8);
    for (let i = 0; i < 6; i++) { const y = .34 + i * .115; line(p, [[-.64, y], [0, y + .012], [.64, y]], 'rgba(14,17,24,.75)', 9); line(p, [[-.64, y + .012], [0, y + .024], [.64, y + .012]], 'rgba(190,205,225,.25)', 4); }
    for (const s of [-1, 1]) for (const [w, col] of [[15, 'rgba(255,150,50,.35)'], [6, '#ffb45a']]) line(p, [[s * .38, .3], [s * .31, .4], [s * .38, .52], [s * .29, .64], [s * .38, .76], [s * .31, .9]], col, w); }
  /* sleeves: orange shoulder, quilt lines and the filament */
  c.fillStyle = '#c9682f'; c.fillRect(FW * 2, 215, W - FW * 2, 80); c.fillStyle = '#22272f'; c.fillRect(FW * 2, 209, W - FW * 2, 7); for (let y = 40; y < 205; y += 34) { c.fillStyle = 'rgba(14,17,24,.7)'; c.fillRect(FW * 2, y, W - FW * 2, 5); c.fillStyle = 'rgba(190,205,225,.22)'; c.fillRect(FW * 2, y + 6, W - FW * 2, 3); } for (const y of [58, 126]) { c.fillStyle = '#ffb45a'; c.fillRect(FW * 2, y, W - FW * 2, 4); } } };
PRINT_ITEMS.jkp2 = { kind: 'shirt', base: '#2b2d34', second: '#3f434d', trim: 'second', paint(k) { const { c, poly, line, W, FW } = k;
  for (const p of [0, 1]) { for (const s of [-1, 1]) { poly(p, [[s * .24, 0], [s * .64, 0], [s * .64, .3], [s * .38, .2]], '#3f434d'); line(p, [[s * .24, 0], [s * .38, .2], [s * .64, .3]], '#8d94a3', 3); poly(p, [[s * .36, .4], [s * .64, .34], [s * .64, 1], [s * .42, 1], [s * .32, .7]], '#1d1f25'); line(p, [[s * .64, .34], [s * .36, .4], [s * .32, .7], [s * .42, 1]], '#8d94a3', 3); }
    for (let i = 0; i < 7; i++) line(p, [[-.2, .05 + i * .02], [.2, .05 + i * .02]], 'rgba(150,158,175,.14)', 3); }
  line(1, [[0, 0], [0, 1]], 'rgba(8,9,12,.8)', 5); line(1, [[-.3, .55], [0, .62], [.3, .55]], '#8d94a3', 3);
  c.fillStyle = '#3f434d'; c.fillRect(FW * 2, 205, W - FW * 2, 90); for (let y = 100; y < 160; y += 12) { c.fillStyle = 'rgba(8,9,12,.75)'; c.fillRect(FW * 2, y, W - FW * 2, 4); } c.fillStyle = '#8d94a3'; for (const y of [204, 166, 92]) c.fillRect(FW * 2, y, W - FW * 2, 3); } };

function buildJacket(k) {
  const { id, F, Bk, panel, slab, rect, dot, ribbon, trace, shoulder, across, frameBuckle, capeSurf, capeSheet, roll, sheet, rivet, can, nb, jb, sy, u, lerp, za, J, V, head, eyeY, cz, sstep, B, at } = k, PI = Math.PI;
  const add = (name, geos, paint, b = 2) => k.add((b === 4 ? 'EvclPlague' : /^Cape(Clasp|Chain)/.test(name) ? 'EvclGuardRigid' : /^Cape/.test(name) ? 'EvclMantle' : 'EvclCoat') + 'JK' + name, geos, paint, b);
  const sides = fn => [[1, 'L'], [-1, 'R']].forEach(([s, n]) => fn(s, n)), flip = (p, s) => p.map(([x, y]) => [s * x, y]);
  const vert = (x, y0, y1, w, o, th) => ribbon(trace(F, [0, .2, .4, .6, .8, 1].map(t => [x, lerp(y0, y1, t)]), o), w, th);
  /* short overlapping clumps of fur, or leaves, on any surface P(a, t, lift) */
  const leaf = (root, tip, w, lift, side) => { const m = root.map((v, i) => (v * .45 + tip[i] * .55)), g = new THREE.BufferGeometry(), l = m.map((v, i) => v + side[i] * w), r = m.map((v, i) => v - side[i] * w), c = m.map((v, i) => v + lift[i]);
    g.setAttribute('position', new THREE.Float32BufferAttribute([...root, ...l, ...c, ...r, ...tip], 3)); g.setIndex([0, 1, 2, 0, 2, 3, 2, 1, 4, 2, 4, 3]); g.computeVertexNormals(); return g; };
  const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  const cover = (P, rows, names, len, wide, paints, droop = .0) => { const sets = paints.map(() => []);
    rows.forEach(([t, n], j) => { for (let i = 0; i < n; i++) { const a = -PI + 2 * PI * (i + .5 * (j % 2) + .5 * (hash(i, j) - .5)) / n, l = len * (.75 + .5 * hash(j, i)), rt = Math.max(0, t - l), root = P(a, rt, .15), tip = P(a + .09 * (hash(i, j + 9) - .5), Math.min(1, t), .35 + .5 * hash(i + 5, j)); if (t + .01 >= 1) tip[1] -= (.4 + 1.3 * hash(i, j + 3)) * u; tip[1] -= droop * u;
      const q = P(a + .02, rt, .15), sd = [q[0] - root[0], q[1] - root[1], q[2] - root[2]], L = Math.hypot(...sd) || 1, out = P(a, rt, 1.15).map((v, c) => v - root[c]); sets[Math.floor(hash(i * 3 + 1, j) * paints.length) % paints.length].push(leaf(root, tip, wide * u * (.75 + .5 * hash(j + 2, i)), out.map(v => v * .32), sd.map(v => v / L))); } });
    sets.forEach((s, i) => add(names + i, s, paints[i])); };

  if (id === 'jk_parka') { const bot = jb + .35, C = capeSurf(-2.2, -3.6, -1.4, .6);
    add('Placket', panel(F, rect(0, (bot - 2.6) / 2, 1.9, -2.6 - bot, .2), .1, .2, 8, 34), 'slateDark'); add('Zip', [vert(-1.05, -2.8, bot, .22, .14, .12)], 'silver');
    add('Toggles', [-4, -6.6, -9.2, -11.8, -14.4].filter(y => y > bot + .5).map(y => can(F(-.7 * u, sy + y * u, .5), F(.7 * u, sy + y * u, .5), .2, 10)), 'copper'); add('ToggleCord', [-4, -6.6, -9.2, -11.8, -14.4].filter(y => y > bot + .5).map(y => across(F, -1.7, 1.7, y, .3, .22, .1)), 'black');
    sides((s, n) => { const y = bot + 3; add('Pocket' + n, panel(F, rect(s * 3.7, y, 3.4, 3.5, .5), .12, .45, 12, 12), 'slateDark'); add('Flap' + n, panel(F, rect(s * 3.7, y + 1.6, 3.7, 1.4, .3), .56, .16, 12, 6), 'ochrePaint'); add('Snap' + n, [dot(F, s * 2.5, y + 1.3, .76, .18), dot(F, s * 4.9, y + 1.3, .76, .18)], 'silver'); });
    /* core heating unit on the wearer's left chest, wired to the filaments */
    add('Core', panel(F, rect(3.4, -6.4, 2.9, 2.5, .6), .12, .5, 12, 12), 'charcoal'); add('CoreRim', panel(F, rect(3.4, -6.4, 1.9, 1.5, .4), .64, .1, 8, 8), 'copper'); add('CoreGlow', panel(F, rect(3.4, -6.4, 1.5, 1.1, .3), .76, .08, 8, 8), 'emberGlow');
    add('Wire', [ribbon(trace(F, [[3.4, -7.6], [3.5, -8.6], [3.2, -9.6]], .3), .24, .16)], 'emberGlow');
    /* folded hood with a thick fur edge */
    add('Hood', [roll(C, .35, 1.0, PI * .32, PI * 1.68, .7, .85)], 'slateCloth'); add('HoodInner', [roll(C, .22, .7, PI * .36, PI * 1.64, 1.1, .5)], 'ochreCloth');
    const P = (a, t, d) => { const q = PI + a * .74, ang = t * 2.6 - .5, p = C(q, .24, 1.2), r = (1.15 + .4 * Math.max(0, -Math.cos(q)) + d * .8) * u; return [p[0] + Math.sin(q) * Math.cos(ang) * r * .8, p[1] + Math.sin(ang) * r, p[2] + Math.cos(q) * Math.cos(ang) * r * .8]; };
    cover(P, [[1, 44], [.8, 44], [.6, 44], [.4, 44], [.22, 40]], 'Fur', .34, .34, ['cream', 'sand', 'khaki']); }

  if (id === 'jk_recon') { const bot = jb + .1, zip = [[1.9, -2.6], [1.6, -5], [1.1, -8], [.6, -11], [.2, bot]];
    add('Zip', [ribbon(trace(F, zip, .1), .5, .12)], 'silver'); add('ZipLine', [ribbon(trace(F, zip, .24), .16, .05)], 'black'); add('ZipPull', panel(F, rect(1.8, -3.5, .4, 1.1, .1), .3, .12, 4, 6), 'silver');
    add('Flap', panel(F, [[-2.2, -2.2], [1.7, -2.3], [1.5, -5], [-1.4, -3.9]], .1, .14, 16, 12), 'graphite');
    sides((s, n) => { add('Shoulder' + n, [ribbon(shoulder(s * 4.6, [[s * 4.7, -4.4], [s * 4.6, -2]], [[s * 4.6, -2], [s * 4.7, -4.4]], .16), 2.4, .26)], 'charcoal'); add('ShoulderRib' + n, [-.7, 0, .7].map(d => ribbon(shoulder(s * (4.6 + d), [[s * (4.7 + d), -3.8]], [[s * (4.7 + d), -3.8]], .44), .3, .1)), 'black');
      add('PocketZip' + n, [ribbon(trace(F, [[s * 4.5, bot + 5], [s * 3.7, bot + 3.7], [s * 3.0, bot + 2.6]], .1), .36, .12)], 'silver'); add('ChestZip' + n, [ribbon(trace(F, [[s * 2.6, -7.4], [s * 3.5, -7.1], [s * 4.5, -6.9]], .1), .3, .1)], s > 0 ? 'silver' : 'black'); });
    add('CollarStrap', [across(F, -1.9, 1.9, -1.9, .3, .7, .14)], 'graphite'); add('CollarBuckle', [frameBuckle(F, -.7, -1.9, .5, 1.1, 1.1)], 'silver');
    add('Hem', [across(F, -5, 5, bot + .5, .12, 1.1, .16), across(Bk, -4.8, 4.8, bot + .5, .12, 1.1, .16)], 'charcoal'); add('HemBuckle', [frameBuckle(F, -3.2, bot + .5, .4, 1.4, 1.4), frameBuckle(F, 3.2, bot + .5, .4, 1.4, 1.4)], 'silver');
    add('Patch', panel(F, rect(-3.3, -5.4, 1.7, 1.1, .2), .1, .1, 6, 6), 'teal');
    add('BackPlate', panel(Bk, [[-3, -3], [3, -3], [2.2, -6.6], [0, -8], [-2.2, -6.6]], .1, .16, 18, 16), 'charcoal'); add('BackLine', [ribbon(trace(Bk, [[-2.4, -3.5], [-1.8, -6.2], [0, -7.3], [1.8, -6.2], [2.4, -3.5]], .3), .16, .05)], 'silver'); }

  if (id === 'jk_ghillie') { const C = capeSurf(-14.5, -15.5, 8.6, 5.0);
    add('CapeNet', [capeSheet(C, .02, .98, .15, 88, 26)], 'oliveDark'); add('CapeLining', [capeSheet(C, .04, .97, -.05, 88, 26)], 'wrapDark');
    cover(C, [[1, 74], [.92, 76], [.84, 74], [.76, 70], [.68, 66], [.6, 60], [.52, 54], [.44, 48], [.36, 42], [.28, 36], [.2, 30]], 'CapeLeaf', .13, .52, ['olive', 'oliveDark', 'sageDark', 'khakiDark', 'leafDry', 'sage'], .1);
    /* long loose jute strands */
    add('CapeJute', Array.from({ length: 90 }, (_, i) => { const a = -PI + 2 * PI * (i + hash(i, 4)) / 90, t = .3 + .62 * hash(i, 7), p = C(a, t, .7), q = C(a + .05 * (hash(i, 2) - .5), Math.min(1, t + .1), 1.1); q[1] -= (1 + 2 * hash(i, 5)) * u; const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(...p), V((p[0] + q[0]) / 2 + .2 * u * hash(i, 8), (p[1] + q[1]) / 2, (p[2] + q[2]) / 2), V(...q)]), 5, .07 * u, 4); return g; }), 'leafDry');
    add('CapeHood', [roll(C, .13, .95, -PI, PI, .6, .6)], 'oliveDark'); const H2 = (a, t, d) => { const p = C(a, .13, .6), ang = 2.3 - t * 3, r = (1.0 + .5 * Math.max(0, -Math.cos(a)) + d * .7) * u; return [p[0] + Math.sin(a) * Math.cos(ang) * r * .8, p[1] + Math.sin(ang) * r, p[2] + Math.cos(a) * Math.cos(ang) * r * .8]; };
    cover(H2, [[1, 44], [.8, 42], [.6, 40], [.4, 36], [.24, 30]], 'CapeHoodLeaf', .3, .42, ['olive', 'sageDark', 'leafDry', 'khakiDark']); }

  if (id === 'jk_chameleon') { const C = capeSurf(-9.5, -14.0, 7.4, 4.4), hem = a => 1 - .0 * a;
    add('CapeBase', [capeSheet(C, .02, .99, .15, 88, 22)], 'slateDark'); add('CapeLining', [capeSheet(C, .04, .98, -.05, 88, 22)], 'black');
    /* overlapping hexagon scales that shift colour round the body, as if copying what is behind them */
    const paints = ['cham0', 'cham1', 'cham2', 'cham3', 'cham4', 'cham5'], sets = paints.map(() => []), R = 13;
    for (let j = R; j >= 0; j--) { const t = .1 + .9 * j / R, n = Math.round(lerp(26, 62, Math.sin(t * PI / 2))); for (let i = 0; i < n; i++) { const a = -PI + 2 * PI * (i + .5 * (j % 2)) / n, w = 2 * PI / n * .56, h = .062, o = .34 + .012 * (R - j), pts = [[-.5, -.9], [.5, -.9], [1, .1], [.55, 1], [-.55, 1], [-1, .1]].map(([x, y]) => C(a + x * w, Math.min(1, Math.max(.02, t + y * h)), o + (y > .5 ? .26 : y > 0 ? .16 : 0))), c = C(a, Math.min(1, t + .01), o + .26), g = new THREE.BufferGeometry(); if (j === R) pts.forEach((p, q) => { if (q === 3 || q === 4) p[1] -= .6 * u; });
      g.setAttribute('position', new THREE.Float32BufferAttribute([...c, ...pts.flat()], 3)); g.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5, 0, 5, 6, 0, 6, 1]); g.computeVertexNormals();
      const f = 2.5 + 2.2 * Math.sin(a * 2 + j * .55) + 1.1 * (hash(i, j) - .5); sets[Math.max(0, Math.min(5, Math.round(f)))].push(g); } }
    sets.forEach((s, i) => { if (s.length) add('CapeScale' + i, s, paints[i]); });
    add('CapeHood', [roll(C, .1, .9, -PI, PI, .55, .75), roll(C, .3, .4, PI * .62, PI * 1.38, .7, .3)], 'slateDark'); 
    add('CapeClasp', [-.16, .16].map(a => rivet(C(a, .42, .9), .6)), 'silver'); add('CapeClaspBar', [ribbon([-.16, -.05, .05, .16].map(a => C(a, .42, 1.0)), .5, .2)], 'silver'); add('CapeNode', [-2.5, -1.6, 1.6, 2.5].map(a => rivet(C(a, .5, .55), .34)), 'tealLight'); }

  if (id === 'jk_plague') { const C = capeSurf(-7.0, -12.5, 6.0, 3.6);
    add('Cape', [capeSheet(C, .06, 1, .3, 88, 22)], 'blackLeather');
    add('CapeFolds', Array.from({ length: 26 }, (_, i) => { const a = -PI + (i + .5) / 26 * 2 * PI; return ribbon([.45, .6, .75, .9, 1].map(t => C(a, t, .32)), .4, .12); }), 'charcoalCloth');
    add('CapeHem', [ribbon(Array.from({ length: 65 }, (_, i) => C(lerp(-PI, PI, i / 64), 1, .32)), .5, .16)], 'brownLeather'); add('CapeHemStud', Array.from({ length: 52 }, (_, i) => rivet(C(i / 52 * 2 * PI, .955, .44), .11)), 'copper');
    /* upper shoulder layer and high collar */
    add('CapeUpper', [capeSheet(capeSurf(-3.6, -5.4, 2.6, 2.9), .08, 1, 1.5, 80, 14)], 'brownLeather'); { const U2 = capeSurf(-3.6, -5.4, 2.6, 2.9); add('CapeUpperHem', [ribbon(Array.from({ length: 57 }, (_, i) => U2(lerp(-PI, PI, i / 56), 1, 1.52)), .34, .12)], 'copper'); }
    add('CapeCollar', slab((s, q, d) => { const a = lerp(.42, 2 * PI - .42, s), p = C(a, .1, .5 + d + q * .5); p[1] += (q * 2.1 - .2) * u * (.75 + .25 * Math.max(0, -Math.cos(a))); return p; }, 0, .16, 60, 6), 'blackLeather');
    add('CapeClasp', [-.2, .2].map(a => rivet(C(a, .46, 2.1), .5)), 'ochre'); add('CapeChain', Array.from({ length: 9 }, (_, i) => { const t = i / 8, p = C(lerp(-.18, .18, t), .46 + .1 * Math.sin(PI * t), 2.2), g = new THREE.TorusGeometry(.24 * u, .07 * u, 5, 10); if (i % 2) g.rotateX(PI / 2); g.translate(...p); return g; }), 'ochre');
    /* the beaked mask, on the head bone */
    const top = eyeY + 1.35 * u, bot = Math.min(eyeY - 3.3 * u, B.headBot - .1 * u), AM = 1.15, NA = 44, NR = 22, ys = Array.from({ length: NR + 1 }, (_, j) => lerp(top, bot, j / NR)), R = ys.map(y => Array.from({ length: NA + 1 }, (_, i) => head(lerp(-AM, AM, i / NA), y, false) + .22 * u));
    for (let it = 0; it < 30; it++) for (let j = 0; j <= NR; j++) for (let i = 1; i < NA; i++) R[j][i] = Math.max(R[j][i], (R[j][i - 1] + R[j][i + 1]) / 2, j && j < NR ? (R[j - 1][i] + R[j + 1][i]) / 2 : 0);
    const mp = (s, t, o = 0) => { const a = lerp(-AM, AM, s), e = Math.abs(s * 2 - 1), fi = s * NA, tt = lerp(.08 * e * e, 1 - .26 * e * e, t), fj = tt * NR, i = Math.min(NA - 1, fi | 0), j = Math.min(NR - 1, fj | 0), r = lerp(lerp(R[j][i], R[j][i + 1], fi - i), lerp(R[j + 1][i], R[j + 1][i + 1], fi - i), fj - j) + o * u; return [Math.sin(a) * r, lerp(top, bot, tt), cz + Math.cos(a) * r]; };
    add('Face', [sheet(56, 26, (s, t) => mp(s, t, .1 * Math.sin(PI * t)))], 'brownLeather', 4); add('FaceEdge', [k.strap([...Array.from({ length: 25 }, (_, i) => mp(i / 24, 0, .05)), ...Array.from({ length: 10 }, (_, i) => mp(1, (i + 1) / 10, .05)), ...Array.from({ length: 24 }, (_, i) => mp(1 - (i + 1) / 24, 1, .05)), ...Array.from({ length: 9 }, (_, i) => mp(0, 1 - (i + 1) / 10, .05)), mp(0, 0, .05)], .3, .14)], 'blackLeather', 4);
    const by = eyeY - 1.75 * u, bz = cz + head(0, eyeY - 1.2 * u, false) - .25 * u, beak = (th, t, o = 0) => { const r = lerp(1.62, .16, Math.pow(t, .82)) + o, cy = by - (1.0 * t + 1.9 * t * t) * u, z = bz + (5.6 * t - .5 * t * t) * u; return [Math.sin(th) * r * u * .86, cy + Math.cos(th) * r * u * 1.12, z]; };
    add('Beak', [sheet(36, 26, (s, t) => beak(s * 2 * PI, t)), sheet(36, 2, (s, t) => { const p = beak(s * 2 * PI, 1), c = [0, 0, 0]; beak(0, 1).forEach((v, i) => c[i] = (v + beak(PI, 1)[i]) / 2); return p.map((v, i) => lerp(v, c[i] + (i === 2 ? .2 * u : 0), t)); })], 'brownLeather', 4);
    add('BeakSeam', [k.tube(Array.from({ length: 16 }, (_, i) => beak(0, i / 15, .05)), .08), ...[.9, -.9].map(q => k.tube(Array.from({ length: 16 }, (_, i) => beak(q * 1.55, i / 15, .03)), .06))], 'blackLeather', 4); add('BeakBands', [.12, .4, .66].map((t, n) => k.tube(Array.from({ length: 30 }, (_, i) => beak(i / 30 * 2 * PI, t, .05)), .1, true)), 'copper', 4);
    add('BeakStitch', Array.from({ length: 22 }, (_, i) => [.16, -.16].map(q => rivet(beak(q, .05 + i * .042, .03), .05))).flat(), 'sand', 4); add('BeakVents', [1, -1].flatMap(s => [.2, .27, .34].map(t => rivet(beak(s * 2.0, t, .02), .15))), 'black', 4);
    for (const s of [-1, 1]) { const a = s * .43, y = eyeY + .05 * u, r = Math.max(head(a, y, false), head(a, y + .4 * u, false)) + .5 * u, p = [Math.sin(a) * r, y, cz + Math.cos(a) * r], n = [Math.sin(a), 0, Math.cos(a)], f = d => p.map((v, i) => v + n[i] * d * u), tor = (d, rr, t) => { const g = new THREE.TorusGeometry(rr * u, t * u, 9, 30); g.lookAt(V(...n)); g.translate(...f(d)); return g; };
      add('LensCup' + s, [can(f(-.35), f(.12), 1.02, 28)], 'blackLeather', 4); add('LensRing' + s, [tor(.16, .92, .17), tor(-.2, 1.02, .1)], 'copper', 4); add('Lens' + s, [can(f(.1), f(.2), .82, 28)], 'emberGlow', 4); add('LensBolts' + s, [0, 1, 2, 3, 4, 5].map(i => { const q = i / 6 * 2 * PI, g = f(.32); return rivet([g[0] + Math.cos(q) * .92 * u * Math.cos(a), g[1] + Math.sin(q) * .92 * u, g[2] - Math.cos(q) * .92 * u * Math.sin(a)], .08); }), 'silver', 4);
      add('MaskStrap' + s, [.9, -1.6].map(dy => k.strap([at(s * 1.0, eyeY + dy * u, .16 * u), at(s * 1.5, eyeY + (dy * .8) * u, .16 * u), at(s * 1.9, eyeY + dy * .75 * u, .3 * u), at(s * 2.3, eyeY + dy * .7 * u, .42 * u), at(s * 2.75, eyeY + dy * .65 * u, .46 * u), at(s * (PI + .05), eyeY + dy * .6 * u, .46 * u)], .55, .14)), 'blackLeather', 4); add('MaskBuckle' + s, [.9, -1.6].map(dy => { const g = new THREE.TorusGeometry(.36 * u, .08 * u, 6, 4); g.rotateZ(PI / 4); g.rotateY(s * 1.3); g.translate(...at(s * 1.3, eyeY + dy * .85 * u, .36 * u)); return g; }), 'copper', 4); } }
}
