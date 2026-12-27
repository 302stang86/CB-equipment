/* The missed catalog leg armor. t runs hip to knee on the thigh and knee to ankle on the shin; th = 0 is the front. */
function legArmor(k) {
  const { id, add, thigh, shin, buckle, rivet, sheet, oct, u, lerp, V, waist } = k, PI = Math.PI;
  const can = (a, b, r, seg = 12) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r * u, r * u, d.length(), seg); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()))); g.translate(...A.add(B).multiplyScalar(.5).toArray()); return g; };
  const both = fn => [[true, 'L'], [false, 'R']].forEach(([left, n]) => fn(thigh(left), shin(left), n, left ? -PI / 2 : PI / 2, left));
  const sleeve = (A, t0, t1, o, thick = .1, rows = 14) => [sheet(40, rows, (s, q) => A.at3(lerp(t0, t1, q), s * 2 * PI, o + thick)),
    ...[t0, t1].map((t, i) => sheet(40, 1, (s, q) => A.at3(t, s * 2 * PI, o + (i ? 1 - q : q) * thick)))];
  const spiral = (A, t0, t1, turns, wide, o, phase = 0, dir = 1) => { const na = Math.ceil(turns * 40), P = (s, q, z) => A.at3(lerp(t0, t1, s) + A.dt(wide) * (q - .5), phase + dir * s * turns * 2 * PI, o + z);
    return [sheet(na, 1, (s, q) => P(s, q, .06)), sheet(na, 1, (s, q) => P(s, 0, q * .06)), sheet(na, 1, (s, q) => P(s, 1, (1 - q) * .06))]; };
  const rail = (A, t0, t1, th, half, o, thick = .14, rows = 18) => { const P = (s, q, z) => A.at3(lerp(t0, t1, q), th + (s - .5) * 2 * half, o + z);
    return [sheet(6, rows, (s, q) => P(s, q, thick)), ...[0, 1].map(e => sheet(1, rows, (s, q) => P(e, q, e ? (1 - s) * thick : s * thick))), ...[0, 1].map(e => sheet(6, 1, (s, q) => P(s, e, e ? (1 - q) * thick : q * thick)))]; };
  const shell = (A, t0, t1, a0, a1, o, thick = .2, shape = () => 1) => { const P = (s, q, z) => { const m = (a0 + a1) / 2; return A.at3(lerp(t0, t1, q), m + (s - .5) * (a1 - a0) * shape(q), o + z); };
    return [sheet(24, 16, (s, q) => P(s, q, thick)), sheet(24, 16, (s, q) => P(s, q, 0), true), ...[0, 1].map(e => sheet(1, 16, (s, q) => P(e, q, e ? (1 - s) * thick : s * thick))), ...[0, 1].map(e => sheet(24, 1, (s, q) => P(s, e, e ? (1 - q) * thick : q * thick)))]; };
  const rivets = (A, ts, ths, o, r = .15) => ts.flatMap(t => ths.map(th => rivet(A.at3(t, th, o), r)));
  const strap = (name, A, t, o, th = PI, paint = 'leather', wide = .75, metal = 'silver') => { add('LGStrap' + name, A.band(t, wide, o), paint, A.bi); add('LGBuckle' + name, buckle(A.frame(t, th, o + .2), .75, .95), metal, A.bi); };
  /* rounded cap over the knee, carried by the shin */
  const knee = (name, S, o, r, paint, th = 1.15, tall = 1.2) => { const F = V(...S.at3(.02, 0, o)), g = new THREE.SphereGeometry(r * u, 24, 12, 0, 2 * PI, 0, PI * .5); g.rotateX(PI / 2); g.scale(th, tall, .62); g.translate(F.x, F.y, F.z - .25 * u); add(name, [g], paint, S.bi); return F; };

  if (id === 'lg_chaps') both((T, S, n, out) => { const a = out > 0 ? 1 : -1;
    add('LGChapT' + n, shell(T, .14, 1.02, -2.35, 2.35, .55, .16), 'leather', T.bi); add('LGChapS' + n, shell(S, -.02, .93, -2.35, 2.35, .55, .16, q => 1 - .08 * q), 'leather', S.bi);
    add('LGChapPanelT' + n, rail(T, .18, .98, 0, .5, .74, .1), 'khakiDark', T.bi); add('LGChapPanelS' + n, rail(S, .04, .90, 0, .55, .74, .1), 'khakiDark', S.bi);
    add('LGChapStitchT' + n, Array.from({ length: 20 }, (_, i) => .2 + i * .039).flatMap(t => [-.6, .6].map(th => rivet(T.at3(t, th, .86), .09))), 'sand', T.bi);
    add('LGChapStitchS' + n, Array.from({ length: 20 }, (_, i) => .06 + i * .042).flatMap(t => [-.65, .65].map(th => rivet(S.at3(t, th, .86), .09))), 'sand', S.bi);
    add('LGFringe' + n, Array.from({ length: 34 }, (_, i) => { const P = i < 17 ? T : S, t = i < 17 ? .22 + i * .045 : .02 + (i - 17) * .053; return can(P.at3(t, out, .72), P.at3(t + P.dt(.9), out + a * .12, 1.5), .085, 6); }).slice(0, 17), 'khakiDark', T.bi);
    add('LGFringeS' + n, Array.from({ length: 17 }, (_, i) => { const t = .03 + i * .052; return can(S.at3(t, out, .72), S.at3(t + S.dt(.9), out + a * .12, 1.5), .085, 6); }), 'khakiDark', S.bi);
    add('LGChapBelt' + n, T.band(.12, 1.0, .72), 'black', T.bi); add('LGChapClasp' + n, buckle(T.frame(.12, 0, .95), 1.0, 1.1), 'silver', T.bi); });
  if (id === 'lg_neoprene') both((T, S, n) => {
    add('LGBraceT' + n, sleeve(T, .74, 1.0, .08, .28), 'black', T.bi); add('LGBraceS' + n, sleeve(S, 0, .24, .08, .28), 'black', S.bi);
    add('LGBraceEdge' + n, T.band(.75, .4, .34), 'crimson', T.bi); add('LGBraceEdgeS' + n, S.band(.23, .4, .34), 'crimson', S.bi);
    add('LGKneeHole' + n, shell(S, .0, .085, -.5, .5, .42, .14, q => .5 + Math.sin(PI * (q * .7 + .15)) * .5), 'slateDark', S.bi);
    add('LGStays' + n, [-1.55, 1.55].flatMap(th => rail(S, .01, .21, th, .09, .38, .14, 6)), 'slate', S.bi);
    strap('A' + n, T, .80, .4, PI, 'graphite', .6); strap('B' + n, S, .18, .4, PI, 'graphite', .6); });
  if (id === 'lg_gaiters') both((T, S, n, out) => {
    add('LGGaiter' + n, sleeve(S, .42, .99, .34, .2), 'khaki', S.bi);
    add('LGGaiterFlap' + n, rail(S, .44, .98, out * .35, .28, .56, .12), 'khakiDark', S.bi);
    add('LGGaiterSnaps' + n, [.50, .62, .74, .86].map(t => rivet(S.at3(t, out * .35, .74), .24)), 'ochre', S.bi);
    add('LGGaiterHem' + n, [...S.band(.43, .5, .55), ...S.band(.97, .5, .55)], 'khakiDark', S.bi);
    strap('A' + n, S, .46, .62, out, 'leather', .55, 'ochre'); strap('B' + n, S, .93, .62, out, 'leather', .55, 'ochre'); });
  if (id === 'lg_garters') both((T, S, n) => {
    add('LGGarter' + n, T.band(.36, 1.1, .1), 'black', T.bi); add('LGGarterLow' + n, T.band(.50, .55, .1), 'black', T.bi);
    add('LGGarterTrim' + n, [...T.band(.36 - T.dt(.6), .16, .16), ...T.band(.36 + T.dt(.6), .16, .16)], 'crimson', T.bi);
    add('LGGarterLinks' + n, [-.7, .7, 2.4, -2.4].flatMap(th => rail(T, .37, .50, th, .08, .2, .1, 6)), 'black', T.bi);
    add('LGGarterStuds' + n, Array.from({ length: 12 }, (_, i) => rivet(T.at3(.36, i / 12 * 2 * PI, .34), .14)), 'silver', T.bi);
    add('LGGarterBuckle' + n, buckle(T.frame(.36, 0, .42), .9, 1.1), 'silver', T.bi);
    add('LGGarterRing' + n, [-.7, .7].map(th => { const c = V(...T.at3(.50, th, .32)), g = new THREE.TorusGeometry(.32 * u, .08 * u, 6, 16); g.rotateY(th); g.translate(c.x, c.y, c.z); return g; }), 'silver', T.bi); });
  if (id === 'lg_soccer') both((T, S, n) => {
    add('LGSock' + n, sleeve(S, .62, .97, .3, .08), 'sapphire', S.bi);
    add('LGGuard' + n, shell(S, .14, .80, -.95, .95, .46, .26, q => .55 + .45 * Math.sin(PI * (q * .8 + .1))), 'chrome', S.bi);
    add('LGStripe' + n, [...rail(S, .22, .72, -.22, .08, .73, .07), ...rail(S, .22, .72, .22, .08, .73, .07)], 'crimson', S.bi);
    add('LGAnkle' + n, sleeve(S, .84, .98, .42, .16, 4), 'black', S.bi);
    strap('A' + n, S, .22, .5, PI, 'black', .55); strap('B' + n, S, .68, .5, PI, 'black', .55); });
  if (id === 'lg_composite') both((T, S, n) => {
    add('LGShin' + n, shell(S, .10, .90, -1.3, 1.3, .42, .26, q => 1 - .35 * q), 'slateLight', S.bi);
    add('LGRidge' + n, rail(S, .13, .86, 0, .1, .69, .2), 'chrome', S.bi);
    add('LGVents' + n, [.3, .38, .46].flatMap(t => [-.65, .65].flatMap(th => rail(S, t, t + .035, th, .2, .69, .07, 2))), 'black', S.bi);
    knee('LGKnee' + n, S, .5, 2.3, 'slateDark'); add('LGKneeRim' + n, S.band(.07, .4, .72, -1.2, 1.2), 'chrome', S.bi);
    strap('A' + n, S, .22, .44, PI, 'graphite'); strap('B' + n, S, .72, .44, PI, 'graphite'); strap('K' + n, T, .90, .44, PI, 'graphite'); });
  if (id === 'lg_motocross') both((T, S, n) => {
    add('LGShin' + n, shell(S, .14, .93, -1.45, 1.45, .42, .34, q => 1 - .25 * q), 'black', S.bi);
    add('LGFlash' + n, [...rail(S, .24, .80, -.55, .14, .78, .12), ...rail(S, .24, .80, .55, .14, .78, .12)], 'crimson', S.bi);
    add('LGCenter' + n, rail(S, .18, .88, 0, .26, .78, .2), 'chrome', S.bi);
    add('LGThighCup' + n, shell(T, .72, .95, -1.15, 1.15, .42, .34), 'black', T.bi); add('LGThighTrim' + n, T.band(.73, .5, .78, -1.15, 1.15), 'crimson', T.bi);
    const F = knee('LGKnee' + n, S, .6, 2.55, 'chrome', 1.1, 1.25); add('LGKneeVent' + n, [-.5, 0, .5].map(y => can([F.x - .9 * u, F.y + y * u, F.z + 1.3 * u], [F.x + .9 * u, F.y + y * u, F.z + 1.3 * u], .14, 8)), 'black', S.bi);
    add('LGHinge' + n, [-1.6, 1.6].flatMap(th => [can(S.at3(.02, th, .5), S.at3(.02, th, 1.1), .75, 14)]), 'silver', S.bi);
    strap('A' + n, S, .30, .46, PI, 'black', .9); strap('B' + n, S, .74, .46, PI, 'black', .9); strap('T' + n, T, .80, .46, PI, 'black', .9); });
  if (id === 'lg_goldwrap') both((T, S, n) => {
    add('LGWrap' + n, sleeve(S, .08, .96, .24, .14), 'slateDark', S.bi);
    add('LGCross' + n, [...spiral(S, .12, .92, 3, .55, .42, 0, 1), ...spiral(S, .12, .92, 3, .55, .45, 0, -1)], 'amber', S.bi);
    add('LGGuard' + n, shell(S, .16, .74, -.62, .62, .62, .22, q => 1 - .3 * q), 'black', S.bi);
    add('LGGold' + n, [...rail(S, .18, .72, -.5, .05, .85, .1), ...rail(S, .18, .72, .5, .05, .85, .1), ...rail(S, .22, .66, 0, .05, .85, .1)], 'amber', S.bi);
    add('LGGoldBands' + n, [...S.band(.09, .6, .44), ...S.band(.95, .6, .44)], 'amber', S.bi);
    add('LGStuds' + n, rivets(S, [.09, .95], [-1.2, 0, 1.2], .64, .22), 'ochre', S.bi); });
  if (id === 'lg_skirtrig') { const ring = (y, o, wide) => [sheet(72, 3, (s, q) => waist(y + (q - .5) * wide, s * 2 * PI, o + .16)), sheet(72, 1, (s, q) => waist(y + wide / 2, s * 2 * PI, o + q * .16)), sheet(72, 1, (s, q) => waist(y - wide / 2, s * 2 * PI, o + (1 - q) * .16))];
    add('LGBelt', ring(0, .5, 1.5), 'leather', 0); add('LGBeltLow', [sheet(72, 2, (s, q) => waist(-1.6 - 1.2 * Math.sin(s * 2 * PI) + (q - .5) * .8, s * 2 * PI, .75))], 'khakiDark', 0);
    add('LGBuckle0', buckle({ box: (p, d, x = 0, y = 0, z = 0, bv = .06, h = []) => { const c = waist(0, 0, .85); return k.plate(p, d, [c[0] + x * u, c[1] + y * u, c[2] + z * u], 0, bv, 0, h); } }, 1.8, 1.7), 'silver', 0);
    add('LGStuds', Array.from({ length: 30 }, (_, i) => rivet(waist(0, i / 30 * 2 * PI, .75), .2)), 'silver', 0);
    const panel = (a, w, len) => [sheet(10, 12, (s, q) => waist(-.6 - q * len * (1 - .25 * Math.abs(s - .5)), a + (s - .5) * w, .62 + q * .5))];
    add('LGPanels', [2.0, -2.0, PI - .35, PI + .35].flatMap(a => panel(a, .5, 9)), 'black', 0);
    add('LGPanelEdge', [2.0, -2.0, PI - .35, PI + .35].flatMap(a => [-.25, .25].flatMap(e => Array.from({ length: 8 }, (_, i) => rivet(waist(-1 - i * 1.0, a + e * .85, .95 + i * .06), .12)))), 'silver', 0);
    const chain = (a0, a1, drop, o) => Array.from({ length: 26 }, (_, i) => { const t = i / 25, c = waist(-.9 - Math.sin(PI * t) * drop, lerp(a0, a1, t), o + Math.sin(PI * t) * .35), g = new THREE.TorusGeometry(.3 * u, .085 * u, 5, 10); if (i % 2) g.rotateY(PI / 2); g.rotateY(lerp(a0, a1, t)); g.translate(...c); return g; });
    add('LGChains', [...chain(-1.9, -.2, 5, .9), ...chain(-1.7, -.4, 8, 1.1), ...chain(.3, 1.8, 6, .95), ...chain(1.95, 2.95, 4, 1.2), ...chain(-2.95, -1.95, 4, 1.2)], 'chrome', 0); }
  if (id === 'lg_logger') both((T, S, n, out) => {
    add('LGLegT' + n, sleeve(T, .10, 1.01, .5, .12, 22), 'olive', T.bi); add('LGLegS' + n, sleeve(S, -.01, .92, .5, .12, 22), 'olive', S.bi);
    add('LGPadT' + n, shell(T, .24, .97, -1.25, 1.25, .66, .2), 'ochrePaint', T.bi); add('LGPadS' + n, shell(S, .05, .78, -1.2, 1.2, .66, .2), 'ochrePaint', S.bi);
    add('LGQuiltT' + n, [.36, .50, .64, .78, .90].flatMap(t => T.band(t, .18, .88, -1.2, 1.2, .08)), 'oliveDark', T.bi); add('LGQuiltS' + n, [.16, .30, .44, .58, .70].flatMap(t => S.band(t, .18, .88, -1.15, 1.15, .08)), 'oliveDark', S.bi);
    add('LGReflect' + n, S.band(.84, .9, .66), 'chrome', S.bi); add('LGCuff' + n, S.band(.91, .6, .68), 'charcoal', S.bi); add('LGTop' + n, T.band(.11, .9, .66), 'charcoal', T.bi);
    add('LGClips' + n, [T.frame(.11, out, .95), S.frame(.34, out, .95), S.frame(.62, out, .95)].flatMap(F => [F.box(oct(.7, 1.0, .15), .2)]), 'black', S.bi); });
  if (id === 'lg_riot') both((T, S, n) => {
    add('LGPadS' + n, sleeve(S, .08, .92, .26, .14), 'black', S.bi);
    [[.11, .36], [.34, .60], [.58, .84]].forEach(([a, b], i) => { add('LGPlate' + i + n, shell(S, a, b, -1.5 + i * .12, 1.5 - i * .12, .62 - i * .06, .4), i % 2 ? 'graphite' : 'slateDark', S.bi); add('LGPlateLip' + i + n, S.band(a + .02, .34, 1.04 - i * .06, -1.45 + i * .12, 1.45 - i * .12), 'black', S.bi); });
    add('LGFoot' + n, shell(S, .84, 1.02, -1.3, 1.3, .6, .34, q => 1 + .1 * q), 'black', S.bi);
    knee('LGKnee' + n, S, .72, 2.75, 'slateDark', 1.15, 1.2); add('LGKneeBar' + n, S.band(.03, .55, 1.95, -.6, .6), 'chrome', S.bi);
    add('LGThigh' + n, shell(T, .55, .93, -1.2, 1.2, .45, .34, q => .8 + .2 * q), 'graphite', T.bi);
    add('LGBolts' + n, rivets(S, [.20, .46, .70], [-1.0, 1.0], 1.0, .26), 'silver', S.bi);
    strap('A' + n, S, .24, .46, PI, 'black', 1.0); strap('B' + n, S, .66, .46, PI, 'black', 1.0); strap('T' + n, T, .70, .5, PI, 'black', 1.0); });
  if (id === 'lg_carbon') both((T, S, n, out) => {
    add('LGShin' + n, shell(S, .14, .88, -.85, .85, .4, .2, q => 1 - .2 * Math.sin(PI * q)), 'charcoal', S.bi);
    add('LGWeave' + n, [.24, .36, .60, .72].flatMap(t => S.band(t, .18, .56, -.75, .75, .08)), 'graphite', S.bi);
    add('LGThigh' + n, shell(T, .28, .88, -.8, .8, .4, .2, q => 1 - .2 * q), 'charcoal', T.bi);
    add('LGLines' + n, rail(S, .18, .84, 0, .06, .62, .1), 'tealLight', S.bi); add('LGLinesT' + n, rail(T, .32, .84, 0, .06, .62, .1), 'tealLight', T.bi);
    knee('LGKnee' + n, S, .5, 2.0, 'black', 1.05, 1.15);
    add('LGStrut' + n, [can(T.at3(.60, out, .75), T.at3(.99, out, .9), .32), can(S.at3(.01, out, .9), S.at3(.40, out, .7), .32)], 'silver', S.bi);
    add('LGPivot' + n, [can(S.at3(.0, out, .6), S.at3(.0, out, 1.35), .8, 16)], 'graphite', S.bi);
    strap('A' + n, S, .26, .42, PI, 'black', .6); strap('B' + n, S, .72, .42, PI, 'black', .6); strap('T' + n, T, .40, .42, PI, 'black', .6); strap('U' + n, T, .76, .42, PI, 'black', .6); });
  if (id === 'lg_exo') both((T, S, n, out) => {
    add('LGCuffT' + n, sleeve(T, .38, .56, .4, .26, 4), 'slateDark', T.bi); add('LGCuffS' + n, sleeve(S, .26, .42, .4, .26, 4), 'slateDark', S.bi);
    add('LGCuffTop' + n, sleeve(T, .10, .18, .4, .26, 3), 'slateDark', T.bi);
    for (const [th, i] of [[out, 0], [-out, 1]]) { add('LGBarT' + i + n, [can(T.at3(.14, th, .9), T.at3(1.0, th, .95), .36)], 'silver', T.bi); add('LGBarS' + i + n, [can(S.at3(.0, th, .95), S.at3(.34, th, .9), .36)], 'silver', S.bi);
      add('LGMotor' + i + n, [can(S.at3(.0, th, .55), S.at3(.0, th, 1.75), 1.15, 18)], 'ochrePaint', S.bi); add('LGCap' + i + n, [rivet(S.at3(.0, th, 1.8), .55)], 'black', S.bi); }
    add('LGPiston' + n, [can(T.at3(.50, out, 1.4), T.at3(.86, out, 1.55), .42)], 'black', T.bi); add('LGRod' + n, [can(T.at3(.86, out, 1.55), S.at3(.14, out, 1.5), .2)], 'chrome', T.bi);
    add('LGPadK' + n, shell(S, .0, .09, -.6, .6, .55, .24), 'graphite', S.bi);
    add('LGLight' + n, [rivet(T.at3(.47, 0, .8), .3)], 'tealLight', T.bi); strap('A' + n, T, .47, .66, 0, 'black', .6); });
  if (id === 'lg_hero') both((T, S, n, out) => {
    add('LGBase' + n, sleeve(S, .10, .97, .28, .12), 'sapphire', S.bi);
    add('LGPlate' + n, shell(S, .08, .80, -1.15, 1.15, .48, .3, q => 1 - .45 * q), 'crimson', S.bi);
    add('LGInset' + n, shell(S, .18, .66, -.5, .5, .8, .16, q => 1 - .6 * q), 'chrome', S.bi);
    add('LGEdge' + n, [...rail(S, .10, .72, -.85, .06, .8, .12), ...rail(S, .10, .72, .85, .06, .8, .12)], 'amber', S.bi);
    knee('LGKnee' + n, S, .55, 2.1, 'crimson', 1.0, 1.3); add('LGGem' + n, [rivet(S.at3(.02, 0, 1.85), .5)], 'tealLight', S.bi);
    add('LGWings' + n, [-1, 1].map(s => can(S.at3(.10, s * 1.15, .7), S.at3(-.04, s * 1.6, 1.3), .26, 8)), 'amber', S.bi);
    add('LGAnkleP' + n, shell(S, .80, .99, -1.6, 1.6, .5, .24), 'chrome', S.bi); add('LGCalfBand' + n, S.band(.42, .5, .5), 'chrome', S.bi); });
  if (id === 'lg_socks') both((T, S, n) => {
    add('LGSockT' + n, sleeve(T, .55, 1.01, .06, .12), 'graphite', T.bi); add('LGSockS' + n, sleeve(S, -.01, .99, .06, .12, 20), 'graphite', S.bi);
    add('LGRibS' + n, Array.from({ length: 18 }, (_, i) => rail(S, .10, .90, i / 18 * 2 * PI, .06, .18, .07)).flat(), 'slateLight', S.bi);
    add('LGSlouch' + n, [.84, .88, .92, .96].flatMap((t, i) => S.band(t, .55, .2 + (i % 2) * .18)), 'graphite', S.bi);
    add('LGTopBand' + n, T.band(.56, .9, .2), 'slate', T.bi);
    add('LGClipStrap' + n, [-.6, .6].flatMap(th => rail(T, .20, .55, th, .09, .14, .1, 8)), 'black', T.bi);
    add('LGClip' + n, [-.6, .6].flatMap(th => buckle(T.frame(.55, th, .4), .65, .85)), 'silver', T.bi);
    add('LGWaistLoop' + n, T.band(.20, .6, .14), 'black', T.bi); });
  if (id === 'lg_lead') both((T, S, n, out) => {
    add('LGGuard' + n, shell(T, .18, .94, -1.75, 1.75, .45, .42), 'slate', T.bi);
    add('LGQuilt' + n, [...spiral(T, .24, .88, 2, .12, .9, 0, 1), ...spiral(T, .24, .88, 2, .12, .9, PI, 1)].slice(0, 0).concat([.34, .50, .66, .80].flatMap(t => T.band(t, .16, .9, -1.7, 1.7, .08)), [-1.0, -.33, .33, 1.0].flatMap(th => rail(T, .22, .91, th, .025, .9, .08))), 'slateDark', T.bi);
    add('LGBind' + n, [...T.band(.19, .7, .84, -1.78, 1.78), ...T.band(.93, .7, .84, -1.78, 1.78)], 'ochrePaint', T.bi);
    const F = T.frame(.56, 0, 1.05); add('LGBadge' + n, [F.box(oct(1.9, 1.9, .55), .16)], 'amber', T.bi); add('LGTrefoil' + n, [F.dot(0, 0, .14, .2), F.dot(0, .5, .12, .26), F.dot(-.44, -.27, .12, .26), F.dot(.44, -.27, .12, .26)], 'black', T.bi);
    strap('A' + n, T, .30, .5, PI, 'black', 1.0); strap('B' + n, T, .80, .5, PI, 'black', 1.0);
    add('LGHanger' + n, rail(T, .04, .19, 0, .12, .7, .14, 4), 'black', T.bi); add('LGHip' + n, T.band(.04, .7, .55), 'black', T.bi); });
}
