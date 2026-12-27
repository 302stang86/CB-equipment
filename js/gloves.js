/* The missed catalog gloves: a fitted shell over the hand and arm, then cuffs, panels, knuckle guards and claws. */
function buildGloves(k) {
  const { S, H, J, Y, parts, shellF, stripOn, addSkinned, dom, armT, along, HAND, OUT, armLen, P, color } = k, id = S.glv;
  const C = (hex, sh = 1, lift) => ({ kind: 'cloth', c: hex, ck: null, tex: false, sh });
  const shell = (name, hex, start, open, off) => shellF(name, null, v => { const b = dom(v);
    if (HAND.has(b)) return name === 'Gloves' ? (open && b !== 8 && b !== 12 ? OUT : 0.01) : OUT;
    const side = P[v * 3] > 0 ? 1 : -1;
    if (b === 7 || b === 11) { const f = (along(v, b, b + 1)), L = J[b + 1].distanceTo(J[b]); return (f - start) * L; }
    if ((b === 6 || b === 10) && start < 0) return (along(v, b, b + 1) - (1 + start)) * J[b + 1].distanceTo(J[b]);
    return OUT; }, off || 0.0035, { c: hex, ck: null, fab: 'leather', tex: false });
  const sides = [1, -1].map(s => { const e = J[s > 0 ? 7 : 11], w = J[s > 0 ? 8 : 12], d = w.clone().sub(e), L = d.length(), ax = d.clone().normalize();
    const mine = p => p[0] * s, past = p => (p[0] - w.x) * ax.x + (p[1] - w.y) * ax.y + (p[2] - w.z) * ax.z, t = p => 1 + past(p) / L;
    const u = new THREE.Vector3(0, 0, 1).addScaledVector(ax, -ax.z).normalize(), n = new THREE.Vector3().crossVectors(ax, u);
    const ang = p => { const q = new THREE.Vector3(p[0] - w.x, p[1] - w.y, p[2] - w.z); return Math.atan2(q.dot(n), q.dot(u)); };
    return { s, e, w, L, ax, mine, past, t, ang }; });
  const back = (side, p) => p[1] - (side.w.y - Y(.004));
  /* a band round the forearm from a to b (0 elbow, 1 wrist); wave makes a scalloped lower edge */
  const band = (re, name, a, b, lift, spec, wave) => sides.forEach(q => stripOn(re, name, [q.mine, p => (q.t(p) - a) * q.L, p => (b - q.t(p)) * q.L + (wave ? Y(wave) * (Math.abs(Math.sin(q.ang(p) * 7)) - .6) : 0)], Y(lift), spec));
  /* lengthwise stripes round the forearm */
  const ribs = (re, name, a, b, n, lift, spec) => sides.forEach(q => { for (let i = 0; i < n; i++) { const c = -Math.PI + (i + .5) * 2 * Math.PI / n; stripOn(re, name, [q.mine, p => (q.t(p) - a) * q.L, p => (b - q.t(p)) * q.L, p => (Math.PI / n * .48 - Math.abs(Math.atan2(Math.sin(q.ang(p) - c), Math.cos(q.ang(p) - c)))) * .03], Y(lift), spec); } });
  const hand = (name, from, to, top, lift, spec) => sides.forEach(q => stripOn(/^Gloves$/, name, [q.mine, p => q.past(p) - Y(from), p => Y(to) - q.past(p), p => top * back(q, p)], Y(lift), spec));
  /* the outer surface of the glove above a point */
  const surf = () => { const list = parts.filter(p => p.name === 'Gloves' && p.geo).map(p => p.geo.attributes.position);
    return (x, z, y0, r = .010) => { let best = y0 + .004 * H; for (const a of list) for (let i = 0; i < a.count; i++) { const dx = a.getX(i) - x, dz = a.getZ(i) - z, y = a.getY(i); if (dx * dx + dz * dz < r * r * H * H * .25 && y > best && y < y0 + .025 * H) best = y; } return best; }; };
  const fingers = () => { const out = []; for (let b = 19; b < 49; b += 3) if (J[b + 2]) out.push([b, b + 1, b + 2]); return out; };
  const ball = (name, pos, rx, ry, rz, hex) => { const g = new THREE.SphereGeometry(1, 10, 8); g.scale(rx * H, ry * H, rz * H); g.translate(pos.x, pos.y, pos.z); addSkinned(g, name, C(hex)); };
  const rod = (name, a, b, r, hex) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r * H, r * H, d.length(), 8); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()))); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); addSkinned(g, name, C(hex)); };
  /* finger tips: the skinned point farthest along each last finger bone */
  const tips = () => fingers().map(([a, b, c]) => { const dir = J[c].clone().sub(J[b]).normalize(); let best = J[c].clone(), bd = 0;
    for (let v = 0; v < P.length / 3; v++) if (dom(v) === c) { const q = new THREE.Vector3(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]), d = q.clone().sub(J[c]).dot(dir); if (d > bd) { bd = d; best = q; } } return { a, b, c, tip: best, dir }; });
  const knuckles = (hex, r, flat) => { const at = surf(); fingers().forEach(([a], i) => { const j = J[a]; if (i % 5 === 0) return; const p = j.clone(); p.y = at(j.x, j.z, j.y) + Y(.0006); ball('GloveKnuckleGuard', p, r, r * flat, r, hex); }); };
  /* the topmost point of the glove where it crosses the forearm at t */
  const crest = (q, t) => { let best = null, bt = .03; for (const part of parts) { if (!/^Glove(s|Gauntlet)$/.test(part.name || '') || !part.geo) continue; const a = part.geo.attributes.position;
      for (let v = 0; v < a.count; v++) { const p = [a.getX(v), a.getY(v), a.getZ(v)]; if (p[0] * q.s < 0 || Math.abs(q.t(p) - t) > bt) continue; if (!best || p[1] > best.y) best = new THREE.Vector3(...p); } }
    if (best) best.y += .0022 * H; return best || q.e.clone().lerp(q.w, t); };
  const studs = (name, t, n, r, hex, q) => { const pos = parts.filter(p => /^Glove/.test(p.name || '') && p.geo).map(p => p.geo.attributes.position);
    for (let i = 0; i < n; i++) { const c = -Math.PI + (i + .5) * 2 * Math.PI / n; let best = null, bd = 1e9;
      for (const a of pos) for (let v = 0; v < a.count; v++) { const p = [a.getX(v), a.getY(v), a.getZ(v)]; if (p[0] * q.s < 0) continue; const d = Math.abs(q.t(p) - t) * q.L * 3 + Math.abs(Math.atan2(Math.sin(q.ang(p) - c), Math.cos(q.ang(p) - c))) * .02; if (d < bd) { bd = d; best = p; } }
      if (best) ball(name, new THREE.Vector3(...best), r, r, r, hex); } };

  if (id === 'lace') { shell('Gloves', '#2a1b2c', .74, true);
    band(/^Gloves$/, 'GloveLace', .70, .84, .0022, C('#d9cbd6'), .006); band(/^Gloves$/, 'GloveRibbon', .80, .835, .0034, C('#6d2a52'));
    hand('GloveLaceHand', .045, .066, 1, .0018, C('#d9cbd6'));
    sides.forEach(q => { studs('GloveLacePearl', .76, 12, .0022, '#efe6ee', q); const p = crest(q, .95); for (const d of [-1, 1]) { const g = new THREE.TorusGeometry(.0065 * H, .0022 * H, 6, 12); g.rotateX(Math.PI / 2); g.scale(1, 1, .6); g.translate(p.x + d * .007 * H, p.y, p.z); addSkinned(g, 'GloveBow', C('#8c3468')); } ball('GloveBowKnot', p, .0035, .0035, .0035, '#6d2a52'); }); }
  if (id === 'satin') { shell('Gloves', '#5c1230', -.14, false, 0.0026);
    sides.forEach(q => { stripOn(/^Gloves$/, 'GloveSheen', [q.mine, p => (q.t(p) - .05) * q.L, p => (.98 - q.t(p)) * q.L, p => (.34 - Math.abs(q.ang(p) - 1.1)) * .03], Y(.0006), C('#8e2a4e'));
      stripOn(/^Gloves$/, 'GloveTopHem', [q.mine, p => -q.past(p) - q.L * 1.09], Y(.0014), C('#7d1c42')); });
    for (const d of [-.010, 0, .010]) sides.forEach(q => stripOn(/^Gloves$/, 'GlovePoint', [q.mine, p => q.past(p) - Y(.012), p => Y(.052) - q.past(p), p => back(q, p), p => Y(.0012) - Math.abs(p[2] - q.w.z - Y(d))], Y(.0012), C('#3f0b20'))); }
  if (id === 'biker') { shell('Gloves', '#1c1a1b', .82, false); shell('GloveGauntlet', '#242021', .50, false, 0.0095);
    band(/^GloveGauntlet$/, 'GauntletTop', .50, .54, .0022, C('#3a2e28')); band(/^GloveGauntlet$/, 'GauntletStrap', .74, .80, .0030, C('#4a3526'));
    for (const t of [.58, .62, .66]) band(/^GloveGauntlet$/, 'GauntletStitch', t, t + .008, .0012, C('#c9b48a'));
    sides.forEach(q => { const p = crest(q, .77); const g = new THREE.TorusGeometry(.0075 * H, .0017 * H, 6, 4); g.rotateX(Math.PI / 2); g.translate(p.x, p.y, p.z); addSkinned(g, 'GauntletBuckle', C('#b9b4a8')); });
    hand('GloveKnucklePad', .050, .078, 1, .0040, C('#2f2a2c')); hand('GloveKnuckleStitch', .045, .048, 1, .0046, C('#c9b48a')); knuckles('#4a4446', .0060, .55); }
  if (id === 'warmers') { shell('Gloves', '#4d4a58', .06, true, 0.0042);
    ribs(/^Gloves$/, 'WarmerRib', .08, .90, 16, .0022, C('#6a667a')); band(/^Gloves$/, 'WarmerTop', .06, .13, .0036, C('#38353f')); band(/^Gloves$/, 'WarmerStripe', .16, .19, .0040, C('#a96f86')); band(/^Gloves$/, 'WarmerStripe2', .21, .225, .0040, C('#a96f86')); band(/^Gloves$/, 'WarmerWrist', .88, .97, .0036, C('#38353f')); }
  if (id === 'servo') { shell('Gloves', '#343a40', .80, false, 0.0046); shell('GloveGauntlet', '#4b535b', .52, false, 0.0100);
    band(/^GloveGauntlet$/, 'ServoBandA', .52, .57, .0030, C('#d9822b')); band(/^GloveGauntlet$/, 'ServoBandB', .82, .88, .0034, C('#1d2125'));
    hand('ServoHandPlate', .012, .056, 1, .0036, C('#8b949c'));
    const at = surf(); fingers().forEach(([a, b, c], i) => { const pts = [J[a], J[b], J[c]].map(j => { const p = j.clone(); p.y = at(j.x, j.z, j.y) + Y(.0022); return p; });
      rod('ServoLink', pts[0], pts[1], .0021, '#b8c0c6'); rod('ServoLink', pts[1], pts[2], .0019, '#b8c0c6'); pts.forEach(p => ball('ServoJoint', p, .0034, .0034, .0034, '#2a2f34')); });
    sides.forEach(q => { const a = q.e.clone().lerp(q.w, .60), b = q.e.clone().lerp(q.w, .90); for (const d of [-.014, .014]) { const o = new THREE.Vector3(0, .030 * H, d * H); rod('ServoPiston', a.clone().add(o), b.clone().add(o), .0035, '#2a2f34'); rod('ServoPistonShaft', b.clone().add(o), q.w.clone().add(new THREE.Vector3(0, .022 * H, d * H * .8)), .0022, '#c8ced2'); } const m = crest(q, .66); ball('ServoMotor', m, .012, .009, .012, '#d9822b'); }); }
  if (id === 'kevlar') { shell('Gloves', '#6b6a45', .80, false);
    for (let i = 0; i < 6; i++) hand('KevlarWeave', .004 + i * .011, .0062 + i * .011, 1, .0012, C('#a39a5c'));
    hand('KevlarGripPalm', .010, .062, -1, .0022, C('#2c2b24')); hand('KevlarKnuckle', .048, .070, 1, .0032, C('#33321f'));
    band(/^Gloves$/, 'KevlarCuff', .80, .92, .0024, C('#3a3928')); band(/^Gloves$/, 'KevlarStrap', .935, .975, .0034, C('#22221c')); }
  if (id === 'hardknuckle') { shell('Gloves', '#232528', .78, false);
    hand('KnuckleCarrier', .048, .076, 1, .0030, C('#35383c')); hand('BackPlate', .014, .040, 1, .0026, C('#2e3134')); hand('PalmPatch', .010, .060, -1, .0020, C('#4a4438'));
    knuckles('#14161a', .0085, .75); band(/^Gloves$/, 'WristStrap', .90, .965, .0036, C('#121316')); band(/^Gloves$/, 'CuffEdge', .78, .80, .0022, C('#4a4e54'));
    sides.forEach(q => { const p = crest(q, .93); ball('StrapTab', p, .010, .003, .008, '#8a8f96'); }); }
  if (id === 'hero') { shell('Gloves', '#1f2b4d', .80, false); shell('GloveGauntlet', '#2b3d70', .48, false, 0.0090);
    for (const [a, b] of [[.54, .63], [.66, .75], [.78, .87]]) { band(/^GloveGauntlet$/, 'HeroPlate', a, b, .0038, C('#aeb7c6')); band(/^GloveGauntlet$/, 'HeroGlow', b + .004, b + .016, .0026, C('#48e2ff', 1.5)); }
    band(/^GloveGauntlet$/, 'HeroTopRim', .48, .515, .0040, C('#c43b3b'));
    hand('HeroHandPlate', .012, .046, 1, .0034, C('#aeb7c6')); hand('HeroHandGlow', .052, .058, 1, .0032, C('#48e2ff', 1.5)); knuckles('#c43b3b', .0056, .6);
    sides.forEach(q => { const p = q.w.clone().addScaledVector(q.ax, .026 * H); p.y += .020 * H; ball('HeroCore', p, .0075, .004, .0075, '#48e2ff'); }); }
  if (id === 'clawed') { shell('Gloves', '#17141a', -.14, false, 0.0028);
    sides.forEach(q => { stripOn(/^Gloves$/, 'GloveSheen', [q.mine, p => (q.t(p) - .05) * q.L, p => (.98 - q.t(p)) * q.L, p => (.20 - Math.abs(q.ang(p) - 1.1)) * .03], Y(.0006), C('#38323f'));
      stripOn(/^Gloves$/, 'ClawTopRim', [q.mine, p => -q.past(p) - q.L * 1.085], Y(.0022), C('#c3c7cf')); });
    band(/^Gloves$/, 'ClawWristBand', .93, .965, .0026, C('#c3c7cf'));
    tips().forEach(({ b, c, tip, dir }) => { const d = dir.clone(); d.y -= .25; d.normalize(); const g = new THREE.ConeGeometry(.0042 * H, .024 * H, 8); g.translate(0, .012 * H, 0); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)));
      const base = tip.clone().addScaledVector(dir, -.004 * H); g.translate(base.x, base.y, base.z); addSkinned(g, 'GloveClaw', C('#d5d9e0')); rod('ClawSheath', J[c].clone().lerp(tip, .25), tip.clone().addScaledVector(dir, -.002 * H), .0052, '#9ea3ad'); }); }
}
