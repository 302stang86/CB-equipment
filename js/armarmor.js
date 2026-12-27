/* The missed catalog arm armor. t runs elbow to wrist on the forearm (shoulder to elbow on the upper arm), th = 0 is the outer face. */
function armArmor(k) {
  const { id, add, forearm, upper, sleeve, buckle, rivet, sheet, oct, u, lerp, V } = k, PI = Math.PI;
  const can = (a, b, r, seg = 24) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r * u, r * u, d.length(), seg); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()))); g.translate(...A.add(B).multiplyScalar(.5).toArray()); return g; };
  const both = fn => [[true, 'L'], [false, 'R']].forEach(([left, n]) => fn(forearm(left), n, left));
  /* a band wound round the arm from t0 to t1 */
  const spiral = (A, t0, t1, turns, wide, o, phase = 0, dir = 1) => { const na = Math.ceil(turns * 40), P = (s, q, z) => A.at3(lerp(t0, t1, s) + A.dt(wide) * (q - .5), phase + dir * s * turns * 2 * PI, o + z);
    return [sheet(na, 1, (s, q) => P(s, q, .06)), sheet(na, 1, (s, q) => P(s, 0, q * .06)), sheet(na, 1, (s, q) => P(s, 1, (1 - q) * .06))]; };
  /* a strip along the arm at one angle */
  const rail = (A, t0, t1, th, half, o, thick = .14, rows = 16) => { const P = (s, q, z) => A.at3(lerp(t0, t1, q), th + (s - .5) * 2 * half, o + z);
    return [sheet(6, rows, (s, q) => P(s, q, thick)), ...[0, 1].map(e => sheet(1, rows, (s, q) => P(e, q, e ? (1 - s) * thick : s * thick))), ...[0, 1].map(e => sheet(6, 1, (s, q) => P(s, e, e ? (1 - q) * thick : q * thick)))]; };
  /* a curved shell over part of the arm; shape(q) narrows it along its length */
  const shell = (A, t0, t1, a0, a1, o, thick = .2, shape = () => 1) => { const P = (s, q, z) => { const m = (a0 + a1) / 2; return A.at3(lerp(t0, t1, q), m + (s - .5) * (a1 - a0) * shape(q), o + z); };
    return [sheet(24, 14, (s, q) => P(s, q, thick)), sheet(24, 14, (s, q) => P(s, q, 0), true), ...[0, 1].map(e => sheet(1, 14, (s, q) => P(e, q, e ? (1 - s) * thick : s * thick))), ...[0, 1].map(e => sheet(24, 1, (s, q) => P(s, e, e ? (1 - q) * thick : q * thick)))]; };
  const rivets = (A, ts, ths, o, r = .13) => ts.flatMap(t => ths.map(th => rivet(A.at3(t, th, o), r)));
  const straps = (A, n, ts, o, paint = 'leather', metal = 'silver') => ts.forEach((t, i) => { add('AAStrap' + n + i, A.band(t, .55, o), paint, A.bi); add('AABuckle' + n + i, buckle(A.frame(t, PI, o + .18), .55, .7), metal, A.bi); });

  if (id === 'aa_archer') { const A = forearm(true), b = A.bi, t0 = .26, t1 = .88, th = PI * .82;
    add('AAGuard', shell(A, t0, t1, th - 1.15, th + 1.15, .12, .2, q => 1 - .38 * q), 'leather', b);
    add('AAGuardSpine', rail(A, t0 + .05, t1 - .05, th, .16, .34, .12), 'khakiDark', b);
    add('AAGuardStitch', [-1, 1].flatMap(s => Array.from({ length: 16 }, (_, i) => rivet(A.at3(t0 + .04 + i * .035, th + s * (1.0 - i * .022), .36), .07))), 'sand', b);
    straps(A, 'L', [.34, .56, .78], .14, 'khakiDark', 'ochre'); }
  if (id === 'aa_cuffs') both((A, n) => { const b = A.bi, t0 = .74, t1 = .98;
    add('AACuff' + n, sleeve(A, t0, t1, .06, .22, 6), 'leather', b);
    add('AACuffEdge' + n, [...A.band(t0, .22, .22), ...A.band(t1, .22, .22)], 'khakiDark', b);
    add('AACuffStitch' + n, [t0 + A.dt(.35), t1 - A.dt(.35)].flatMap(t => Array.from({ length: 22 }, (_, i) => rivet(A.at3(t, i / 22 * 2 * PI, .32), .065))), 'sand', b);
    straps(A, n, [(t0 + t1) / 2], .3, 'khakiDark', 'silver'); });
  if (id === 'aa_magwrap') both((A, n) => { const b = A.bi;
    add('AAWrap' + n, sleeve(A, .24, .95, .05, .14), 'graphite', b);
    add('AAWrapTurns' + n, spiral(A, .28, .92, 5.5, .75, .2), 'slateDark', b);
    add('AATape' + n, [...spiral(A, .40, .47, 1.15, .7, .3, .4), ...spiral(A, .76, .84, 1.2, .7, .3, 2.1, -1), ...A.band(.93, .5, .28)], 'silverPaint', b);
    for (const [th, i] of [[-.55, 0], [.55, 1]]) { const F = A.frame(.60, th, .52); add('AAMag' + n + i, [F.box(oct(.95, 3.6, .18), .72, 0, 0, 0, .09)], 'black', b);
      add('AAMagBase' + n + i, [F.box(oct(1.1, .45, .1), .86, 0, -1.9, 0, .05)], 'charcoal', b); add('AAMagRound' + n + i, [F.box(oct(.55, .35, .12), .4, 0, 1.95, .05, .06)], 'ochre', b); }
    add('AAMagTape' + n, [...A.band(.53, .6, 1.3, -1.15, 1.15), ...A.band(.70, .6, 1.3, -1.15, 1.15)], 'silverPaint', b); });
  if (id === 'aa_elbow') for (const left of [true, false]) { const A = forearm(left), U = upper(left), n = left ? 'L' : 'R';
    add('AAElbowLow' + n, sleeve(A, .0, .34, .05, .16), 'slateLight', A.bi); add('AAElbowHigh' + n, sleeve(U, .68, 1.0, .05, .16), 'slateLight', U.bi);
    add('AAElbowRibLow' + n, [.25, .28, .31].flatMap(t => A.band(t, .2, .2)), 'slate', A.bi); add('AAElbowRibHigh' + n, [.71, .74, .77].flatMap(t => U.band(t, .2, .2)), 'slate', U.bi);
    const th = A.backTh(.08); add('AAElbowPad' + n, shell(A, .0, .19, th - 1.15, th + 1.15, .22, .42, q => .6 + .4 * Math.sin(Math.PI * (q * .8 + .1))), 'cream', A.bi);
    add('AAElbowPadTop' + n, shell(U, .84, 1.0, U.backTh(.92) - 1.1, U.backTh(.92) + 1.1, .22, .36, q => .55 + .45 * q), 'cream', U.bi);
    add('AAElbowStitch' + n, [-.6, 0, .6].flatMap(d => Array.from({ length: 6 }, (_, i) => rivet(A.at3(.02 + i * .03, th + d, .68), .07))), 'khaki', A.bi); }
  if (id === 'aa_ribbon') both((A, n) => { const b = A.bi;
    add('AAWrap' + n, sleeve(A, .30, .97, .04, .1), 'black', b);
    add('AARibbonA' + n, spiral(A, .34, .93, 3.6, .34, .17, 0, 1), 'crimson', b); add('AARibbonB' + n, spiral(A, .34, .93, 3.6, .34, .2, PI, -1), 'crimson', b);
    add('AARibbonEnds' + n, [...A.band(.32, .34, .22), ...A.band(.95, .38, .22)], 'crimson', b);
    const c = V(...A.at3(.93, 0, .42)), loops = [-1, 1].map(s => { const g = new THREE.TorusGeometry(.62 * u, .14 * u, 6, 16); g.scale(1, .62, 1); g.rotateX(-PI / 2); g.translate(c.x + s * .62 * u, c.y, c.z); return g; });
    add('AABow' + n, [...loops, rivet([c.x, c.y, c.z], .26)], 'crimson', b);
    add('AABowTails' + n, [-.35, .35].flatMap(th => rail(A, .80, .93, th, .09, .3, .07, 6)), 'crimson', b); });
  if (id === 'aa_riot') both((A, n) => { const b = A.bi;
    add('AAPadSleeve' + n, sleeve(A, .24, .9, .06, .18), 'black', b);
    add('AAShield' + n, shell(A, .10, 1.04, -1.25, 1.25, .95, .16, q => 1 - .16 * Math.abs(q - .4)), 'tealLight', b);
    add('AAShieldRim' + n, [...rail(A, .10, 1.04, -1.14, .07, 1.08, .12), ...rail(A, .10, 1.04, 1.14, .07, 1.08, .12), ...A.band(.11, .28, 1.08, -1.2, 1.2), ...A.band(1.03, .28, 1.08, -1.15, 1.15)], 'black', b);
    add('AAShieldRib' + n, rail(A, .18, .96, 0, .09, 1.1, .12), 'silver', b);
    add('AAShieldBolts' + n, rivets(A, [.2, .55, .92], [-.75, .75], 1.18, .18), 'silver', b);
    add('AAStandoff' + n, [.3, .8].flatMap(t => [-.6, .6].map(th => can(A.at3(t, th, .2), A.at3(t, th, 1.0), .2, 8))), 'charcoal', b);
    straps(A, n, [.34, .80], .24, 'graphite', 'silver'); });
  if (id === 'aa_kevlar') both((A, n) => { const b = A.bi;
    add('AASleeve' + n, sleeve(A, .10, .96, .04, .12), 'olive', b);
    add('AAWeave' + n, [...spiral(A, .14, .92, 4, .12, .17, 0, 1), ...spiral(A, .14, .92, 4, .12, .17, 0, -1), ...spiral(A, .14, .92, 4, .12, .17, PI, 1), ...spiral(A, .14, .92, 4, .12, .17, PI, -1)], 'oliveDark', b);
    add('AACuffs' + n, [...A.band(.12, .55, .18), ...A.band(.94, .55, .18)], 'charcoal', b);
    add('AAPlate' + n, shell(A, .34, .84, -.75, .75, .22, .2, q => 1 - .25 * q), 'graphite', b);
    add('AAPlateLine' + n, rail(A, .38, .80, 0, .07, .43, .08), 'khaki', b); });
  if (id === 'aa_pauldron') { const U = upper(true), b = U.bi, A = forearm(true);
    [[.0, .20, .95], [.12, .31, .75], [.23, .42, .55], [.34, .52, .36]].forEach(([t0, t1, o], i) => { add('AALame' + i, shell(U, t0, t1, -1.75 + i * .1, 1.75 - i * .1, o, .24), i % 2 ? 'khakiDark' : 'leather', b);
      add('AALameEdge' + i, U.band(t1 - U.dt(.14), .26, o + .2, -1.7 + i * .1, 1.7 - i * .1), 'khaki', b);
      add('AALameRivets' + i, rivets(U, [t1 - U.dt(.5)], [-1.3, -.45, .45, 1.3], o + .3, .15), 'silver', b); });
    { /* domed cap over the point of the shoulder */
      const S0 = V(...U.at3(0, 0, -.2)), S1 = V(...U.at3(.16, 0, .6)), E = V(...U.at3(.5, 0, 0)), down = E.clone().sub(S0).normalize(), out = V(1, .9, 0).normalize();
      const dome = (r, th, o) => { const g = new THREE.SphereGeometry(r * u, 24, 10, 0, 2 * PI, 0, th); g.scale(1, .72, 1.05); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), out))); const c = S1.clone().addScaledVector(out, o * u); g.translate(c.x, c.y, c.z); return g; };
      add('AACap', [dome(2.25, PI * .44, -.55)], 'leather', b); add('AACapStud', [rivet(S1.clone().addScaledVector(out, 1.1 * u).toArray(), .34)], 'silver', b); }
    add('AACrest', rail(U, .0, .30, 0, .16, 1.2, .2, 8), 'khakiDark', b);
    add('AAArmStrap', [...U.band(.56, .6, .2), ...buckle(U.frame(.56, 0, .4), .6, .75)], 'leather', b);
    add('AAVambrace', sleeve(A, .42, .92, .08, .2), 'leather', A.bi); add('AAVambraceBands', [...A.band(.46, .5, .28), ...A.band(.88, .5, .28)], 'khakiDark', A.bi); }
  if (id === 'aa_meshback') both((A, n) => { const b = A.bi;
    add('AAMeshBase' + n, sleeve(A, .28, .94, .03, .06), 'slateDark', b);
    add('AAMesh' + n, [...spiral(A, .3, .92, 5, .07, .11, 0, 1), ...spiral(A, .3, .92, 5, .07, .11, 0, -1), ...spiral(A, .3, .92, 5, .07, .11, 2.1, 1), ...spiral(A, .3, .92, 5, .07, .11, 2.1, -1), ...spiral(A, .3, .92, 5, .07, .11, 4.2, 1), ...spiral(A, .3, .92, 5, .07, .11, 4.2, -1)], 'silverPaint', b);
    add('AAShell' + n, shell(A, .32, .91, -1.2, 1.2, .18, .22, q => 1 - .34 * q), 'sapphire', b);
    add('AAShellTrim' + n, [...rail(A, .35, .88, 0, .07, .4, .09), ...A.band(.33, .24, .36, -1.15, 1.15), ...A.band(.90, .24, .36, -.78, .78)], 'silver', b);
    straps(A, n, [.42, .80], .12, 'black', 'silver'); });
  if (id === 'aa_butcher') both((A, n) => { const b = A.bi;
    add('AAChainBase' + n, sleeve(A, .14, .99, .05, .1), 'slateDark', b);
    add('AAChainRows' + n, Array.from({ length: 22 }, (_, i) => .16 + i * .038).flatMap(t => A.band(t, .17, .15, 0, 2 * PI, .1)), 'silver', b);
    add('AAChainLinks' + n, [...spiral(A, .16, .97, 2.2, .1, .27, 0, 1), ...spiral(A, .16, .97, 2.2, .1, .27, PI, 1), ...spiral(A, .16, .97, 2.2, .1, .27, 0, -1), ...spiral(A, .16, .97, 2.2, .1, .27, PI, -1)], 'silverPaint', b);
    add('AAChainCuffs' + n, [...A.band(.16, .85, .3), ...A.band(.96, .7, .3)], 'leather', b);
    add('AAChainGuard' + n, shell(A, .40, .84, -.7, .7, .36, .18), 'silver', b);
    add('AAChainRivets' + n, rivets(A, [.45, .62, .79], [-.52, .52], .58), 'ochre', b); });
  if (id === 'aa_pneumatic') both((A, n) => { const b = A.bi;
    add('AASleeve' + n, sleeve(A, .24, .95, .05, .14), 'charcoal', b);
    add('AAShell' + n, shell(A, .28, .90, -1.15, 1.15, .24, .34, q => 1 - .2 * q), 'ochrePaint', b);
    add('AARings' + n, [...A.band(.29, .5, .34), ...A.band(.91, .5, .34)], 'slateDark', b);
    for (const [th, i] of [[-1.55, 0], [1.55, 1]]) { add('AACylinder' + n + i, [can(A.at3(.34, th, .7), A.at3(.66, th, .7), .36, 12)], 'slateDark', b); add('AARod' + n + i, [can(A.at3(.66, th, .7), A.at3(.90, th, .6), .18, 10)], 'silver', b);
      add('AAMount' + n + i, [rivet(A.at3(.34, th, .7), .42), rivet(A.at3(.90, th, .6), .32)], 'black', b); }
    add('AATank' + n, [can(A.at3(.40, 0, .92), A.at3(.66, 0, .92), .45, 14)], 'silver', b);
    add('AAHose' + n, [can(A.at3(.66, 0, .92), A.at3(.76, -.8, .9), .1, 8), can(A.at3(.76, -.8, .9), A.at3(.66, -1.55, .9), .1, 8), can(A.at3(.40, 0, .92), A.at3(.32, .9, .9), .1, 8), can(A.at3(.32, .9, .9), A.at3(.36, 1.55, .9), .1, 8)], 'black', b);
    add('AAGauge' + n, [rivet(A.at3(.82, 0, .7), .34)], 'amber', b); });
  if (id === 'aa_carbon') for (const left of [true, false]) { const A = forearm(left), U = upper(left), n = left ? 'L' : 'R';
    for (const [P, t0, t1, tag] of [[A, 0, .95, 'F'], [U, .50, 1.0, 'U']]) { add('AASleeve' + tag + n, sleeve(P, t0, t1, .04, .08), 'black', P.bi);
      add('AAWeave' + tag + n, [0, PI / 2, PI, PI * 1.5].flatMap(ph => [...spiral(P, t0 + .03, t1 - .03, (t1 - t0) * 3, .09, .13, ph, 1), ...spiral(P, t0 + .03, t1 - .03, (t1 - t0) * 3, .09, .13, ph, -1)]), 'graphite', P.bi); }
    add('AACuffs' + n, A.band(.93, .6, .16), 'charcoal', A.bi); add('AATopBand' + n, U.band(.52, .6, .16), 'charcoal', U.bi);
    add('AAAccent' + n, rail(A, .30, .88, 0, .07, .16, .06), 'tealLight', A.bi); }
  if (id === 'aa_titanium') both((A, n) => { const b = A.bi;
    add('AAUnder' + n, sleeve(A, .20, .96, .03, .1), 'charcoal', b);
    add('AAVamb' + n, shell(A, .22, .93, -1.75, 1.75, .18, .24), 'silver', b);
    add('AAVambInner' + n, [.34, .58, .82].flatMap(t => A.band(t, .7, .14, 1.7, 2 * PI - 1.7, .1)), 'silverPaint', b);
    add('AARidge' + n, rail(A, .24, .91, 0, .1, .42, .2), 'silverPaint', b);
    add('AAFlutes' + n, [-.85, .85].flatMap(th => rail(A, .28, .88, th, .05, .42, .1)), 'silverPaint', b);
    add('AARims' + n, [...A.band(.23, .42, .36, -1.78, 1.78), ...A.band(.92, .42, .36, -1.78, 1.78)], 'silverPaint', b);
    add('AAHinges' + n, rivets(A, [.27, .57, .87], [-1.6, 1.6], .46, .2), 'slate', b);
    straps(A, n, [.42, .72], .16, 'leather', 'silver'); });
  if (id === 'aa_redpipe') both((A, n) => { const b = A.bi;
    add('AAUnder' + n, sleeve(A, .24, .95, .04, .12), 'black', b);
    add('AAGuard' + n, shell(A, .26, .92, -1.55, 1.55, .2, .26, q => 1 - .12 * q), 'graphite', b);
    add('AAPipe' + n, [...rail(A, .28, .90, -.62, .055, .48, .1), ...rail(A, .28, .90, .62, .055, .48, .1), ...A.band(.275, .24, .42, -1.55, 1.55), ...A.band(.905, .24, .42, -1.38, 1.38)], 'crimson', b);
    add('AAKnuck' + n, shell(A, .40, .76, -.42, .42, .46, .2), 'black', b);
    add('AAScrews' + n, rivets(A, [.34, .84], [-1.1, 1.1], .5), 'silver', b);
    straps(A, n, [.40, .78], .18, 'black', 'silver'); });
  if (id === 'aa_valkyrie') both((A, n) => { const b = A.bi;
    add('AAUnder' + n, sleeve(A, .28, .95, .03, .08), 'slateDark', b);
    [[.30, .62, .22], [.50, .80, .34], [.68, .95, .46]].forEach(([t0, t1, o], i) => add('AAFeather' + i + n, shell(A, t0, t1, -1.35 + i * .12, 1.35 - i * .12, o - .1, .18, q => q < .7 ? 1 : 1 - (q - .7) * 2.6), 'chrome', b));
    add('AAWing' + n, [-1, 1].flatMap(s => [0, 1, 2].flatMap(i => { const root = .50 - i * .07, th = s * (.95 + i * .26), tip = .16 - i * .05;
      return [sheet(8, 4, (q, w) => A.at3(lerp(root, tip, q) + A.dt(1.1 - i * .12) * (w - .5) * (1 - q * .92), th + s * q * .3, .34 + q * q * (.8 + i * .3) + .1 * Math.sin(Math.PI * w)))]; })), 'chrome', b);
    add('AASpine' + n, rail(A, .32, .90, 0, .075, .56, .12), 'amber', b);
    add('AAGemSeat' + n, [rivet(A.at3(.44, 0, .62), .5)], 'chrome', b); add('AAGem' + n, [rivet(A.at3(.44, 0, .92), .3)], 'sapphire', b);
    add('AAWristBand' + n, A.band(.95, .4, .2), 'chrome', b); });
  if (id === 'aa_copper') both((A, n) => { const b = A.bi;
    add('AASleeve' + n, sleeve(A, .22, .97, .05, .14), 'leather', b);
    add('AACoil' + n, spiral(A, .34, .84, 10, .2, .34), 'copper', b);
    add('AAInsulators' + n, [...A.band(.31, .5, .3), ...A.band(.87, .5, .3)], 'cream', b);
    add('AACaps' + n, [...A.band(.25, .34, .26), ...A.band(.94, .34, .26)], 'charcoal', b);
    add('AAShield' + n, shell(A, .42, .76, -.62, .62, .55, .2), 'slateDark', b);
    add('AAEmitter' + n, [rivet(A.at3(.59, 0, .92), .45)], 'tealLight', b);
    add('AAPosts' + n, rivets(A, [.45, .73], [-.45, .45], .82, .2), 'copper', b);
    add('AAGround' + n, [can(A.at3(.34, 1.8, .45), A.at3(.18, 2.2, .35), .11, 8), can(A.at3(.18, 2.2, .35), A.at3(.06, 2.6, .25), .11, 8), rivet(A.at3(.06, 2.6, .25), .24)], 'copper', b); });
}
