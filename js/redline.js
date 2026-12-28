/* Faction militia: Redline Cartel (Enforcer, Raider, Taskmaster). Every piece is its own item.
   Two red bands rise toward the wearer's left on the chest. No letters or numbers (Mitchell, 2026-12-27). */
for (const [n, v] of Object.entries({ rlSteel: '#4f5053|rubber', rlSteelDark: '#333437|rubber', rlEdge: '#8b8985|metal', rlRed: '#a83c30|cloth', rlRedDark: '#7d2c25|cloth', rlBolt: '#a5a29a|metal', rlCloth: '#38383a|cloth', rlClothLight: '#4c4c4f|cloth', rlDark: '#27282a|cloth', rlWeb: '#6a5c4c|leather', rlWebDark: '#4b4035|leather',
  rlPouch: '#6f5b45|leather', rlPouchFlap: '#5d4a38|leather', rlTan: '#94866f|rubber', rlTanDark: '#655b4b|rubber', rlScratch: '#2b2a28|cloth', rlHood: '#7d6f5e|cloth', rlHoodDark: '#5a4f43|cloth', rlHoodGrey: '#4a4b4f|cloth', rlHoodGreyDark: '#333438|cloth', rlSand: '#cdbb98|cloth', rlLens: '#6d7f86|gloss', rlEar: '#a5342a|rubber', rlFoam: '#232426|rubber' })) csPaint(n, v);

(() => { const PI = Math.PI, both = f => [0, 1].forEach(f), S2 = f => [1, -1].forEach(f);
  const slv = (g, y0, y1, hex) => { g.c.fillStyle = hex; g.c.fillRect(g.FW * 2, y0, g.W - g.FW * 2, y1 - y0); };
  /* the part of a convex outline between two parallel lines: nx x + ny y from d0 to d1 */
  const band = (poly, nx, ny, d0, d1) => { let p = poly; for (const [a, b, c] of [[nx, ny, -d0], [-nx, -ny, d1]]) { const o = []; p.forEach((q, i) => { const r = p[(i + 1) % p.length], u = a * q[0] + b * q[1] + c, v = a * r[0] + b * r[1] + c; if (u >= 0) o.push(q); if (u * v < 0) { const t = u / (u - v); o.push([q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t]); } }); p = o; if (p.length < 3) return null; } return p; };
  const inset = (poly, k) => { const c = poly.reduce((s, q) => [s[0] + q[0] / poly.length, s[1] + q[1] / poly.length], [0, 0]); return poly.map(([x, y]) => [c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k]); };
  const rnd = i => { const s = Math.sin(i * 91.7 + 13.1) * 43758.5; return s - Math.floor(s); };
  /* a salvaged plate with a pale worn edge, two red bands, chipped paint and bolts. way: 1 = bands rise to +x */
  /* Parts named EvclSolid<group> move together as one stiff piece in the game. Each group gets its own shade of paint, because parts sharing a paint are joined on export. */
  const solid = (k, group, bone) => (name, geos, paint) => { const i = 'FBLRT'.indexOf(group) + 1, key = paint + group; if (!EVCL_PAINT[key]) EVCL_PAINT[key] = EVCL_PAINT[paint].replace(/^#(.{5})(.)/, (_, a, c) => '#' + a + (parseInt(c, 16) ^ i).toString(16)); k.raw('EvclSolid' + group + name, geos.filter(Boolean), key, bone); };
  /* the smooth sheet of steel nearest to the body under an outline: straight up and down, gently curved across, never touching the skin */
  const stiff = (k, surf, poly, way) => { const { u, sy } = k, xs = poly.map(q => q[0]), ys = poly.map(q => q[1]), pts = [], N = 10; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const x = k.lerp(Math.min(...xs), Math.max(...xs), i / N) * u, y = sy + k.lerp(Math.min(...ys), Math.max(...ys), j / N) * u, p = surf(x, y, 0); if (p && isFinite(p[2])) pts.push([x / u, (y - sy) / u, p[2] / u * way]); }
    const M = Array.from({ length: 3 }, () => [0, 0, 0, 0]); for (const [x, y, z] of pts) { const f = [1, y, x * x]; for (let a = 0; a < 3; a++) { for (let b = 0; b < 3; b++) M[a][b] += f[a] * f[b]; M[a][3] += f[a] * z; } }
    for (let a = 0; a < 3; a++) { const d = M[a][a] || 1e-9; for (let b = a; b < 4; b++) M[a][b] /= d; for (let r = 0; r < 3; r++) if (r !== a) { const q = M[r][a]; for (let b = a; b < 4; b++) M[r][b] -= q * M[a][b]; } }
    let [a, b, c] = M.map(r => r[3]); c = Math.max(-.12, Math.min(-.025, c)); b = Math.max(-.16, Math.min(.16, b)); a = Math.max(...pts.map(([x, y, z]) => z - b * y - c * x * x));
    return (x, y, o) => { const X = x / u, Yy = (y - sy) / u; return [x, y, (a + b * Yy + c * X * X + o) * u * way]; }; };
  const plateSet = (k, name, surf0, poly, o, th, way, opts = {}) => { const { panel, dot, line } = k, fwd = name === 'Front' ? 1 : -1, surf = stiff(k, surf0, poly, fwd), add = solid(k, fwd > 0 ? 'F' : 'B', 2), c = poly.reduce((s, q) => [s[0] + q[0] / poly.length, s[1] + q[1] / poly.length], [0, 0]), n = Math.SQRT1_2, top = o + th;
    add(name + 'Edge', panel(surf, poly, o, th, 26, 24), 'rlEdge'); add(name, panel(surf, inset(poly, .955), o + .02, th + .05, 26, 24), 'rlSteel');
    if (fwd < 0) add('Pad', panel(surf, inset(poly, 1.09), .06, o - .06, 18, 18), 'rlDark'); const inner = inset(poly, .93), at = -way * n * c[0] + n * c[1], w = opts.wide || 1.55, gap = opts.gap || .95;
    [[-gap / 2 - w, -gap / 2], [gap / 2, gap / 2 + w]].forEach(([a, b], i) => { const s = band(inner, -way * n, n, at + a, at + b); if (s) add(name + 'Band' + i, panel(surf, s, top + .04, .07, 26, 24), 'rlRed'); });
    /* chips where the red has worn to steel, kept small so the bands always read */
    const chips = []; for (let i = 0; i < 26; i++) { const x = c[0] + (rnd(i) - .5) * 6.6, y = c[1] + (rnd(i + 40) - .5) * 6.2, d = -way * n * x + n * y - at; if (Math.abs(d) < gap / 2 - .1 || Math.abs(d) > gap / 2 + w) continue; const near = Math.min(Math.abs(Math.abs(d) - gap / 2), Math.abs(Math.abs(d) - gap / 2 - w)); if (near > .34 || !inner.every((q, j) => { const r = inner[(j + 1) % inner.length]; return ((r[0] - q[0]) * (y - q[1]) - (r[1] - q[1]) * (x - q[0])) * (opts.cw ? -1 : 1) < -.25 * Math.hypot(r[0] - q[0], r[1] - q[1]) ? true : false; })) continue;
      const s = .14 + .2 * rnd(i + 80); chips.push(...panel(surf, [0, 1, 2, 3, 4].map(q => { const a = q / 5 * 2 * PI + rnd(i + q), r = s * (.6 + .7 * rnd(i * 7 + q)); return [x + Math.cos(a) * r * 1.5, y - Math.sin(a) * r]; }), top + .1, .035, 3, 3)); }
    if (chips.length) add(name + 'Chips', chips, 'rlSteelDark');
    add(name + 'Scrapes', [[-.55, .62, .5, .1], [.35, -.72, .4, -.08], [-.2, -.35, .3, .14]].map(([x, y, l, r]) => line(surf, [[c[0] + x * 3, c[1] + y * 3], [c[0] + x * 3 + l * 2, c[1] + y * 3 + r * 2]], .09, top + .07, .03)), 'rlEdge');
    add(name + 'Bolts', inset(poly, .82).filter((q, i) => !opts.skip || !opts.skip.includes(i)).map(([x, y]) => dot(surf, x, y, top + .07, .24)), 'rlBolt'); return surf; };
  /* padded webbing over both shoulders, side straps and buckles: the carrier under every Redline plate */
  const carrier = (k, front, back) => { const { add, ribbon, shoulder, across, F, Bk, sides, frameBuckle, panel, rect, sidePanel, u } = k;
    sides((s, n) => { const x = s * 3.3;
      add('Strap' + n, [ribbon(shoulder(x, [[x, front[0] - .5], [x, -2.2]], [[x, -2.2], [x, back[0] - .5]], .12), 1.7, .3)], 'rlWeb'); add('StrapStitch' + n, [-.62, .62].map(d => ribbon(shoulder(x + d, [[x + d, front[0] - .4], [x + d, -2.2]], [[x + d, -2.2], [x + d, back[0] - .4]], .44), .09, .03)), 'rlSand');
      add('StrapPad' + n, [ribbon(shoulder(x, [[x, -1.6]], [[x, -1.6]], .4), 2.1, .24)], 'rlWebDark');
      add('StrapBuckle' + n, [frameBuckle(F, x, front[0] + .7, .5, 2.0, 1.1)], 'rlBolt');
      [front[1] + 2.4, front[1] + 4.3].forEach((y, i) => { add('Side' + i + n, sidePanel(s, y - .55, y + .55, .34, .24), 'rlWeb'); add('SideFront' + i + n, [across(F, s * 3.2, s * 6.3, y, .34, 1.1, .24)], 'rlWeb'); add('SideBack' + i + n, [across(Bk, s * 3.2, s * 6.3, y, .34, 1.1, .24)], 'rlWeb'); add('SideBuckle' + i + n, [frameBuckle(F, s * 5.1, y, .60, 1.2, 1.5)], 'rlBolt'); }); });
  };
  const backPlate = k => plateSet(k, 'Back', k.Bk, [[-2.7, -3.6], [2.7, -3.6], [3.3, -4.3], [3.3, -9.9], [2.7, -10.6], [-2.7, -10.6], [-3.3, -9.9], [-3.3, -4.3]], .36, .3, -1, { wide: 1.35 });

  costume('rl_plate_e', { slot: 'torso', extra(k) { carrier(k, [-4.0, -10.6], [-3.6, -10.6]);
    plateSet(k, 'Front', k.F, [[-2.0, -3.7], [1.6, -3.5], [3.9, -4.1], [4.1, -9.6], [3.3, -10.5], [-2.9, -10.7], [-3.4, -9.9], [-3.0, -6.0]], .40, .36, 1); backPlate(k); } });
  costume('rl_plate_r', { slot: 'torso', extra(k) { carrier(k, [-4.6, -10.2], [-3.6, -10.6]);
    const FS = plateSet(k, 'Front', k.F, [[-2.6, -4.3], [2.4, -4.4], [4.2, -5.0], [4.0, -9.4], [2.9, -10.1], [-1.6, -10.3], [-3.6, -8.6], [-3.4, -5.4]], .40, .34, 1, { wide: 1.35 });
    solid(k, 'F', 2)('Defaced', [[-2.5, -5.6, -.9, -5.1], [-2.6, -6.1, -.8, -5.7], [-2.2, -6.5, -1.0, -5.0]].map(([a, b, c, d]) => k.line(FS, [[a, b], [c, d]], .1, .86, .03)), 'rlEdge'); backPlate(k); } });
  costume('rl_plate_t', { slot: 'torso', extra(k) { carrier(k, [-3.8, -10.9], [-3.6, -10.6]);
    const FS = plateSet(k, 'Front', k.F, [[-3.4, -3.3], [2.9, -3.1], [4.2, -4.0], [4.0, -10.0], [3.0, -10.8], [-2.8, -11.0], [-3.8, -10.0], [-3.9, -4.2]], .40, .38, 1, { wide: 1.65 });
    /* command triangle on the wearer's right */
    const { line } = k, T = [[-2.9, -4.9], [-1.4, -4.9], [-2.15, -6.2]]; solid(k, 'F', 2)('Mark', T.map((q, i) => line(FS, [q, T[(i + 1) % 3]], .17, .87, .05)), 'rlSand'); backPlate(k); } });

  /* shoulder plates ride on the collarbone so they follow the arm hanging down */
  const cap = (k, s, b0, b1, wrap, lift) => { const { J, topY, u, lerp } = k, j = J[s > 0 ? 6 : 10], top = topY(s * (Math.abs(j.x) - .5 * u), j.z), R = Math.max(2.0 * u, Math.min(3.4 * u, (top ?? j.y + 2.6 * u) - j.y)) + .25 * u;
    return (ss, q, d) => { const b = lerp(b0, b1, ss), f = lerp(wrap, -wrap, q), r = R + (lift + d) * u + .45 * u * Math.max(0, b - 1.3), droop = 1.0 * u * Math.pow(f / wrap, 2); return [j.x + s * Math.sin(b) * r * Math.cos(f * .5), j.y - .2 * u + Math.cos(b) * r * Math.cos(f * .5) - droop, j.z + Math.sin(f) * r]; }; };
  const guard = (k, s, n, o) => { const { slab, rivet, lerp } = k, bone = s > 0 ? 5 : 9, put = solid(k, n, bone), add = (nm, g, p) => put(nm, g, p), L = o.long || 1.72, P = cap(k, s, -.12, -.12 + L, 1.0, o.lift || .55), sq = (a, q, d) => { const e = Math.pow(Math.abs(a - .5) * 2, 6), w = 1 - .10 * e - .06 * a; return P(a, .5 + (q - .5) * w, d); }, sub = (a0, a1, q0, q1) => (a, q, d) => sq(lerp(a0, a1, a), lerp(q0, q1, q), d);
    add('GuardPad' + n, slab((a, q, d) => P(lerp(-.03, 1.02, a), .5 + (q - .5) * 1.03, d), -.35, .3, 16, 18), 'rlDark', bone);
    add('GuardEdge' + n, slab(sq, 0, .24, 18, 20), o.edge, bone); add('Guard' + n, slab(sub(.03, .97, .03, .97), .03, .28, 18, 20), o.main, bone);
    if (o.red) { /* two slanted red bands across the plate */
      const strip = (c0, w) => (a, q, d) => { const v = c0 + (q - .5) * w + (a - .5) * -.62; return sq(lerp(.05, .95, a), Math.max(.05, Math.min(.95, v)), d); };
      add('GuardBands' + n, [.27, .74].flatMap(c => slab(strip(c, .27), .32, .05, 20, 6)), 'rlRed', bone);
      add('GuardChips' + n, [[.2, .30], [.45, .16], [.62, .72], [.80, .60], [.35, .85]].flatMap(([a, q]) => slab((x, y, d) => sq(a + (x - .5) * .07, q + (y - .5) * .06, d), .37, .03, 2, 2)), 'rlSteelDark', bone); }
    if (o.score) add('GuardScore' + n, [...[.30, .42, .54, .66].flatMap(q => slab((a, x, d) => sq(lerp(.34, .74, a), q + (x - .5) * .028 + (a - .5) * .05, d), .31, .03, 8, 1)), ...slab((a, x, d) => sq(.54 + (x - .5) * .035 + (a - .5) * .16, lerp(.22, .74, a), d), .32, .03, 8, 1)], 'rlScratch', bone);
    add('GuardBolts' + n, [[.1, .1], [.1, .9], [.9, .14], [.9, .86]].map(([a, q]) => rivet(sq(a, q, .33), .19)), 'rlBolt', bone); };
  const armStrap = (k, side) => k.armz((U, A, s, n) => { if (side && side !== n) return; k.add('ArmStrap' + n, U.band(.44, .8, .24), 'rlWeb', U.bi); k.add('ArmBuckle' + n, k.shell(U, .41, .47, -.28, .28, .44, .12), 'rlBolt', U.bi); });
  costume('rl_guards', { slot: 'torso', free: 1, extra(k) { k.sides((s, n) => guard(k, s, n, { main: 'rlSteel', edge: 'rlEdge', red: 1 })); armStrap(k); } });
  costume('rl_scored', { slot: 'torso', free: 1, extra(k) { guard(k, -1, 'R', { main: 'rlTan', edge: 'rlTanDark', score: 1, long: 1.85, lift: .6 }); armStrap(k, 'R'); } });

  /* one plate on the wearer's right thigh, hung from two straps */
  costume('rl_thigh', { slot: 'torso', free: 1, extra(k) { const { add, legs, shell, sheet, lerp, rivet, u } = k, T = legs.thigh(false), b = T.bi, a0 = .98, half = .70, t0 = .17, t1 = .58, o = 1.0;
    add('ThighPad', shell(T, t0 - .02, t1 + .02, a0 - half - .04, a0 + half + .04, .62, .36), 'rlWebDark', b); add('ThighEdge', shell(T, t0, t1, a0 - half, a0 + half, o, .2), 'rlEdge', b); add('ThighPlate', shell(T, t0 + .012, t1 - .012, a0 - half + .05, a0 + half - .05, o + .02, .24), 'rlSteel', b);
    const strip = c => { const P = (s, q, z) => { const v = c + (q - .5) * .30 + (s - .5) * .62; return T.at3(lerp(t0 + .03, t1 - .03, Math.max(.01, Math.min(.99, v))), lerp(a0 + half - .09, a0 - half + .09, s), o + .40 + z); }; return [sheet(40, 16, (s, q) => P(s, q, .05)), sheet(40, 16, (s, q) => P(s, 1 - q, .05))]; };
    add('ThighBands', [.26, .78].flatMap(strip), 'rlRed', b);
    add('ThighBolts', [t0 + .035, t1 - .035].flatMap(t => [-1, 1].map(s => rivet(T.at3(t, a0 + s * (half - .13), o + .3), .2))), 'rlBolt', b);
    [.27, .53].forEach((t, i) => { add('ThighStrap' + i, T.band(t, 1.0, .62), 'rlWeb', b); add('ThighBuckle' + i, shell(T, t - .022, t + .022, -.72, -.30, .84, .14), 'rlBolt', b); });
    add('ThighHanger', shell(T, .02, t0 + .03, a0 - .18, a0 + .18, .6, .2), 'rlWeb', b); } });

  /* leather belt with worn pouches */
  costume('rl_belt', { slot: 'torso', free: 1, extra(k) { const { add, onHip, box, ring, rivet, plate, oct, u } = k, y = -1.1;
    add('Belt', ring(y, 1.7, .42, .22), 'rlWebDark', 0); add('BeltStitch', [...ring(y + .68, .07, .66, .03), ...ring(y - .68, .07, .66, .03)], 'rlSand', 0);
    const c = onHip(y, 0, .72); add('BeltBuckle', [plate(oct(2.5, 1.9, .25), .24, c, 0, .06, 0, [oct(1.7, 1.15, .12).reverse()]), plate(oct(.2, 1.3, .05), .28, c, 0, .03)], 'rlBolt', 0);
    const pouch = (n, a, w, h, d) => { const p = onHip(y - .9, a, .55 + d / 2), q = onHip(y - .9 + h * .28, a, .58 + d); add('Pouch' + n, [box(p, w, h, d, a, 0, 0, .16)], 'rlPouch', 0); add('PouchFlap' + n, [box(q, w * 1.05, h * .46, .16, a, 0, 0, .06), box(onHip(y - .9 + h * .52, a, .55 + d / 2), w * 1.05, .16, d * 1.06, a, 0, 0, .05)], 'rlPouchFlap', 0);
      add('PouchTab' + n, [box(onHip(y - .9 + h * .02, a, .72 + d), w * .2, h * .34, .1, a, 0, 0, .04)], 'rlWebDark', 0); add('PouchSnap' + n, [rivet(onHip(y - .9 - h * .06, a, .8 + d), .17)], 'rlBolt', 0); };
    pouch('A', -.80, 2.7, 3.7, 1.5); pouch('B', -1.50, 2.9, 3.9, 1.6); pouch('C', 1.30, 2.5, 3.4, 1.4); pouch('D', 2.35, 2.3, 3.0, 1.2); pouch('E', -2.35, 2.3, 3.0, 1.2);
    add('BeltLoops', [-.42, .42, .85, 1.75, -1.95, 2.9].map(a => box(onHip(y, a, .72), .42, 2.0, .12, a, 0, 0, .04)), 'rlPouchFlap', 0);
    /* a steel clip on the wearer's right */
    add('BeltClip', [k.tor(onHip(y - 2.1, -.36, .75), [Math.sin(-.36), 0, Math.cos(-.36)], .62, .1, 24)], 'rlBolt', 0); } });

  /* folded hood behind the neck */
  const hoodDown = (k, a, b) => { const { add, capeSurf, roll } = k, C = capeSurf(-2.2, -3.4, -1.2, .4); add('HoodDown', [roll(C, .34, 1.0, PI * .26, PI * 1.74, .62, .95)], a); add('HoodInner', [roll(C, .20, .72, PI * .30, PI * 1.70, 1.0, .5)], b); };

  const wear = (g, list, hex) => list.forEach(([p, x, y, r]) => { const [a, b] = g.at(p, x, y), q = g.c.createRadialGradient(a, b, 0, a, b, r); q.addColorStop(0, hex); q.addColorStop(1, 'rgba(0,0,0,0)'); g.c.fillStyle = q; g.c.fillRect(a - r, b - r, 2 * r, 2 * r); });
  /* Enforcer: reinforced field shirt, sleeves rolled */
  costume('rl_shirt', { t: { base: '#38383a', second: '#2b2c2f', trim: 'second', paint: g => { both(p => { S2(s => { g.poly(p, [[s * .16, 0], [s * .64, 0], [s * .64, .22], [s * .30, .17]], '#5b4f43'); g.line(p, [[s * .16, 0], [s * .30, .17], [s * .64, .22]], '#1c1d1f', 5); g.line(p, [[s * .19, .01], [s * .32, .155], [s * .64, .205]], 'rgba(205,187,152,.55)', 2); g.line(p, [[s * .36, .24], [s * .33, .6], [s * .37, 1]], 'rgba(15,15,18,.65)', 4); }); g.line(p, [[-.64, .84], [0, .86], [.64, .84]], 'rgba(15,15,18,.5)', 3); });
    g.poly(0, [[-.045, 0], [.045, 0], [.045, .42], [-.045, .42]], '#2b2c2f'); for (const q of [-.045, .045]) g.line(0, [[q, 0], [q, .42]], 'rgba(205,187,152,.4)', 2); for (let i = 0; i < 4; i++) g.dot(0, 0, .06 + i * .1, 6, '#8b8985'); wear(g, [[0, -.3, .8, 60], [1, .25, .7, 70], [0, .35, .5, 40]], 'rgba(120,100,78,.22)'); slv(g, 60, 66, 'rgba(15,15,18,.6)'); slv(g, 150, 156, 'rgba(15,15,18,.45)'); } } });
  /* Raider: brown-grey work hoodie, hood down */
  costume('rl_hoodie', { slot: 'torso', t: { base: '#75685a', second: '#5a4f43', trim: 'second', paint: g => { both(p => { S2(s => g.line(p, [[s * .40, .10], [s * .37, .5], [s * .40, 1]], 'rgba(30,25,20,.45)', 3)); });
    g.poly(0, [[-.27, .66], [.27, .66], [.36, .90], [-.36, .90]], '#695d50'); g.line(0, [[-.36, .90], [-.27, .66], [.27, .66], [.36, .90]], 'rgba(30,25,20,.7)', 4); g.line(0, [[-.35, .885], [-.255, .67], [.255, .67], [.35, .885]], 'rgba(205,187,152,.45)', 2);
    wear(g, [[0, .2, .45, 55], [1, -.2, .6, 70], [0, -.35, .85, 60], [1, .3, .25, 45]], 'rgba(45,36,28,.28)'); } }, extra(k) { hoodDown(k, 'rlHood', 'rlHoodDark'); } });
  /* Taskmaster: short dark jacket over a grey hood */
  costume('rl_jacket', { slot: 'torso', t: { base: '#333437', second: '#26272a', trim: 'second', paint: g => { both(p => { S2(s => { g.poly(p, [[s * .20, 0], [s * .64, 0], [s * .64, .27], [s * .34, .22]], '#26272a'); g.line(p, [[s * .20, 0], [s * .34, .22], [s * .64, .27]], '#5b5c60', 3); g.line(p, [[s * .38, .28], [s * .36, 1]], 'rgba(10,10,12,.6)', 4); }); });
    g.line(0, [[0, 0], [0, 1]], '#17181a', 12); g.line(0, [[0, 0], [0, 1]], '#8b8985', 4); S2(s => { g.line(0, [[s * .16, .80], [s * .30, .66]], '#17181a', 8); g.line(0, [[s * .16, .80], [s * .30, .66]], '#8b8985', 2); }); wear(g, [[0, -.3, .6, 60], [0, .3, .85, 60], [1, .1, .5, 80]], 'rgba(130,120,105,.14)'); slv(g, 0, 78, '#26272a'); slv(g, 78, 82, '#5b5c60'); } }, extra(k) { hoodDown(k, 'rlHoodGrey', 'rlHoodGreyDark'); k.add('ZipPull', [k.box(k.F(0, k.sy - 3.2 * k.u, .5), .34, .9, .12)], 'rlBolt'); } });

  /* cargo trousers: thigh pockets, bolted knee panels, worn hems */
  const cargo = (key, base, dark, knee, more) => costume(key, { b: { second: dark, size: 9, tile: () => csCloth(base, (g, w, h) => { for (let i = 0; i < 40; i++) { g.globalAlpha = .06; g.fillStyle = rnd(i) < .5 ? '#8a7458' : '#101012'; g.beginPath(); g.ellipse(rnd(i + 3) * w, rnd(i + 9) * h, 20 + 50 * rnd(i + 5), 8 + 18 * rnd(i + 7), rnd(i) * 3, 0, 7); g.fill(); } g.globalAlpha = 1; }), extra: q => { const L = legArt(q); L.both(s => {
    L.stripe(s, .02, .16, .02, .95, dark); L.stripe(s, 0, 4.6, .235, .425, dark, .0034); L.stripe(s, 0, 4.2, .245, .415, base, .0044); L.stripe(s, 0, 4.7, .225, .275, dark, .0054); [-1, 1].forEach(e => L.disc(s, e * .42, .245, .26, '#8b8985', .0064)); L.stripe(s, 0, .1, .28, .41, dark, .0054);
    L.stripe(s, 1.57, 4.5, .465, .635, '#241f1b', .0034); L.stripe(s, 1.57, 4.2, .474, .626, knee, .0044); [[1.10, .486], [2.04, .486], [1.10, .614], [2.04, .614]].forEach(([a, t]) => L.disc(s, a, t, .2, '#a5a29a', .0056)); L.slant(s, 1.57, .53, .1, .5, 2.4, '#3a3029', .0056); L.ring(.905, .925, dark, .0034); if (more) more(L, s); }); } } });
  cargo('rl_cargo_e', '#3a393a', '#262628', '#6a5747');
  cargo('rl_cargo_r', '#4b4237', '#312b25', '#5d5246', (L, s) => { if (s > 0) { L.stripe(s, 1.35, 3.2, .46, .60, '#8a7c66', .0066); L.slant(s, 1.35, .50, .14, .3, 3.0, '#3a332b', .0076); L.slant(s, 1.35, .56, .14, .3, 3.0, '#3a332b', .0076); } else { L.stripe(s, 1.9, 2.6, .70, .80, '#6b5f4f', .0036); L.slant(s, 1.9, .70, .1, 0, 2.6, '#cdbb98', .0046); } });
  cargo('rl_cargo_t', '#42392f', '#2a2521', '#5a4838', (L, s) => { if (s < 0) { L.slant(s, 0, .30, .62, .9, 3.4, '#a83c30', .0058); L.slant(s, 0, .365, .62, .9, 3.4, '#a83c30', .0058); } });

  /* industrial ear defenders */
  costume('rl_ears', { slot: 'torso', free: 1, extra(k) { const { add, sheet, lerp, crown, sides, ball, tor, can, V, u } = k;
    add('EarBand', [sheet(48, 3, (s, q) => crown(lerp(-1.42, 1.42, s), .28 + .1 * Math.sin(q * PI), (q - .5) * 1.0)), sheet(48, 3, (s, q) => crown(lerp(-1.42, 1.42, s), .1, (.5 - q) * 1.0))], 'rlFoam', 4); add('EarBandWire', [k.tube(Array.from({ length: 25 }, (_, i) => crown(lerp(-1.55, 1.55, i / 24), .46, .3)), .1), k.tube(Array.from({ length: 25 }, (_, i) => crown(lerp(-1.55, 1.55, i / 24), .46, -.3)), .1)], 'rlBolt', 4);
    sides((s, n) => { const e = k.at(s * PI / 2, k.eyeY - .35 * u, .0), x = z => [e[0] + s * z * u, e[1], e[2] + .1 * u];
      const oval = (z0, z1, r0, r1) => { const N = 40, P = (a, q) => { const r = lerp(r0, r1, q), g = a * 2 * PI; return [e[0] + s * lerp(z0, z1, q) * u, e[1] + Math.sin(g) * r * 1.22 * u, e[2] + .1 * u + Math.cos(g) * r * u]; }; return sheet(N, 3, P); };
      const lid = (z, r) => sheet(40, 5, (a, q) => { const g = a * 2 * PI, w = r * (1 - q), h = .28 * Math.sqrt(1 - Math.pow(1 - q, 2)); return [e[0] + s * (z + h) * u, e[1] + Math.sin(g) * w * 1.22 * u, e[2] + .1 * u + Math.cos(g) * w * u]; });
      add('EarFoam' + n, [oval(.0, .5, 1.32, 1.36), oval(.5, .62, 1.36, 1.1)], 'rlFoam', 4); add('EarCup' + n, [oval(.5, .62, 1.18, 1.36), oval(.62, 1.25, 1.36, 1.16), lid(1.25, 1.16)], 'rlEar', 4); add('EarRing' + n, [tor(x(.62), [1, 0, 0], 1.0, .07, 36)], 'rlBolt', 4); add('EarMark' + n, [oval(1.44, 1.5, .55, .5), lid(1.42, .52)], 'rlFoam', 4); }); } });

  /* work goggles pushed up on the forehead */
  costume('rl_goggles', { slot: 'torso', free: 1, extra(k) { const { add, strap, at, can, tor, V, u, eyeY, sides, tube, rivet } = k, y = eyeY + 2.35 * u;
    add('GogStrap', [strap(Array.from({ length: 49 }, (_, i) => at(lerp2(.42, 2 * PI - .42, i / 48), y + .15 * u * Math.sin(i / 48 * PI), .22 * u)), .95, .16)], 'rlWebDark', 4); add('GogBuckle', [strap(Array.from({ length: 7 }, (_, i) => at(PI / 2 + (i / 6 - .5) * .22, y + .1 * u, .42 * u)), 1.15, .12)], 'rlBolt', 4);
    sides((s, n) => { const a = s * .30, c = at(a, y, .15 * u), d = [Math.sin(a * .8), .26, Math.cos(a * .8)], p = q => c.map((v, i) => v + d[i] * q * u);
      add('GogPad' + n, [tor(p(.05), d, 1.06, .24, 36)], 'rlFoam', 4); add('GogCup' + n, [can(p(-.2), p(.62), 1.16, 36)], 'rlHoodDark', 4); add('GogRim' + n, [tor(p(.64), d, 1.06, .16, 36)], 'rlBolt', 4); add('GogLens' + n, [can(p(.5), p(.72), .98, 36)], 'rlLens', 4); add('GogGlint' + n, [tor(p(.745), d, .74, .035, 30)], 'rlEdge', 4); });
    add('GogBridge', [tube([at(-.12, y, .55 * u), at(0, y + .1 * u, .62 * u), at(.12, y, .55 * u)], .17)], 'rlBolt', 4); } });
  function lerp2(a, b, t) { return a + (b - a) * t; }
})();
