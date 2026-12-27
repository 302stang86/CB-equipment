/* Equipment Visual Construction Library (EVCL) gear: rigid head and face items built to the written sizes.
   Sizes are inches on a 70 inch adult. Wearer's right is -x, the face looks toward +z. */
const EVCL_PAINT = { emberGlow: '#ffa84a|gloss', slateCloth: '#39424f|cloth', ochreCloth: '#c9682f|cloth', charcoalCloth: '#37343a|cloth', crimsonCloth: '#7a2a2c|cloth', leafDry: '#8f7f4a|cloth', cham0: '#2f6f73|cloth', cham1: '#4a9a86|cloth', cham2: '#7f9a5a|cloth', cham3: '#a9824f|cloth', cham4: '#7d5a86|cloth', cham5: '#4a5fa0|cloth', denim: '#5f7ea3|cloth', denimDark: '#3f587a|cloth', denimPale: '#a9bfd6|cloth', blackLeather: '#2d2a2c|leather', brownLeather: '#4d392e|leather', crimson: '#a8322c|rubber', copper: '#c4774a|metal', chrome: '#d5dbe2|metal', sapphire: '#527e9f|cloth', civic: '#3a3e47|cloth', charcoal: '#444851|rubber', black: '#2b2f36|rubber', sage: '#637b64|cloth', silver: '#9aadb4|metal', amber: '#c49c5a|gloss', slate: '#3d5573|rubber', slateDark: '#323d55|rubber', slateLight: '#5d7896|rubber', teal: '#55959a|gloss', khaki: '#ae9470|cloth', leather: '#6a5446|leather', ochre: '#ba8851|rubber', tealLight: '#92c1b8|gloss', khakiDark: '#735b43|cloth', sageDark: '#4c6150|cloth', sand: '#d8c3a0|cloth', silverPaint: '#aeb7b6|rubber', rust: '#b16f59|rubber', tan: '#ae9470|leather', ochrePaint: '#ba8851|rubber', khakiStrap: '#735b43|cloth', amberGlass: '#c49c5a|gloss', graphite: '#3b414b|cloth', olive: '#6b7349|cloth', oliveDark: '#545b39|cloth', rustCloth: '#a9644a|cloth', rustDeep: '#804d40|cloth', pileA: '#596273|cloth', pileB: '#3f485b|cloth', pileC: '#747e8d|cloth', cream: '#c3b5a0|cloth', lime: '#b6d94b|gloss', wrap: '#637b64|cloth', wrapDark: '#46584a|cloth' };

/* ---- groups 9 and 10: colour blocking cut from the garment itself, so it bends with the cloth ---- */
function evclSuit(k) {
  const { S, H, J, Y, parts, stripOn } = k, id = S.evcl, u = H / 70;
  if (!['longcoat', 'impactsuit', 'liner', 'foldsuit', 'orbital', 'civicjacket', 'civictrousers', 'civicshirt'].includes(id)) return;
  const za = (J[2].z + J[3].z) / 2, sy = J[6].y + 2 * u, waist = J[0].y + 1.3 * u;
  const TOP = /^(Top|TopB)$/, BOT = /^(Bottom|BottomB)$/, ALL = /^(Top|TopB|Bottom|BottomB)$/, TAIL = /^TopTail$/;
  const isArm = b => b === 6 || b === 7 || b === 10 || b === 11, isLeg = b => b >= 13, isBody = b => !isArm(b) && !isLeg(b) && b !== 4;
  const ax = Math.abs(J[6].x), aw = Math.abs(J[8].x), armU = p => (Math.abs(p[0]) - ax) / (aw - ax), legU = p => (J[13].y - p[1]) / (J[13].y - J[15].y);
  let n = 0;
  const cut = (src, fields, c, lift = .0013) => stripOn(src, 'EvclSuit' + (n++), fields, Y(lift), { c, ck: null, tex: false });
  const body = (p, b) => isBody(b) ? 1 : -1, arm = (p, b) => isArm(b) ? 1 : -1, leg = (p, b) => isLeg(b) ? 1 : -1;
  const front = p => p[2] - za, back = p => za - p[2];
  /* a convex shape on the trunk: corners in inches, x from the middle, y down from the shoulders; side 1 front, -1 back */
  const shape = (pts, side, c, lift, mirror = false, src = ALL) => {
    for (const m of mirror ? [1, -1] : [1]) { const P = pts.map(([x, y]) => [m * x * u, sy + y * u]);
      let area = 0; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; area += a[0] * b[1] - b[0] * a[1]; });
      const sign = area > 0 ? 1 : -1;
      cut(src, [body, side > 0 ? front : back, ...P.map((a, i) => { const b = P[(i + 1) % P.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return p => sign * (dx * (p[1] - a[1]) - dy * (p[0] - a[0])) / l; })], c, lift); } };
  /* a stripe through a list of points */
  const pipe = (pts, w, side, c, lift, mirror = true, src = ALL) => { for (let i = 0; i + 1 < pts.length; i++) { const [ax0, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax0, dy = by - ay, l = Math.hypot(dx, dy), nx = -dy / l * w / 2, ny = dx / l * w / 2, ex = dx / l * w * .4, ey = dy / l * w * .4;
      shape([[ax0 - ex + nx, ay - ey + ny], [bx + ex + nx, by + ey + ny], [bx + ex - nx, by + ey - ny], [ax0 - ex - nx, ay - ey - ny]], side, c, lift, mirror, src); } };
  /* rings round the arms and legs between two fractions of the limb */
  const armBand = (a, b, c, lift, src = TOP) => cut(src, [arm, p => armU(p) - a, p => b - armU(p)], c, lift);
  const legBand = (a, b, c, lift, src = BOT) => cut(src, [leg, p => legU(p) - a, p => b - legU(p)], c, lift);
  /* a stripe down the outer side of the arms (top) and legs (side), and patches on them */
  const legAng = p => Math.atan2(p[2] - J[13].z, Math.abs(p[0]) - Math.abs(lerp(J[13].x, J[15].x, clamp(legU(p), 0, 1))));
  const legPatch = (u0, u1, a0, a1, c, lift) => cut(BOT, [leg, p => legU(p) - u0, p => u1 - legU(p), p => (legAng(p) - a0) * .1, p => (a1 - legAng(p)) * .1], c, lift);
  const armTop = (u0, u1, half, c, lift) => cut(TOP, [arm, p => armU(p) - u0, p => u1 - armU(p), p => p[1] - (J[6].y - half * u)], c, lift);
  const belowWaist = (a, b) => (p) => Math.min(p[1] - (waist - a * u), (waist - b * u) - p[1]);

  if (id === 'longcoat') {
    const sand = '#ae9470', dark = '#272d35', seam = '#849db0';
    armBand(.84, 1.2, sand, .0022); armBand(.83, .845, dark, .0026); armBand(.965, .98, dark, .0026);
    const hemY = J[14].y + 2 * u;
    cut(TAIL, [p => hemY + 3.4 * u - p[1]], '#735b43', .0018); cut(TAIL, [p => hemY + 3.7 * u - p[1], p => p[1] - (hemY + 3.4 * u)], sand, .002);
    /* back vent from the hem and side slits, painted as dark openings */
    cut(TAIL, [back, p => Math.min(.02 * u + (hemY + 8 * u - p[1]) * .09, .75 * u) - Math.abs(p[0]), p => hemY + 8 * u - p[1]], '#15181d', .0026);
    for (const s of [1, -1]) cut(TAIL, [p => s * p[0], p => .16 * u - Math.abs(p[2] - za), p => hemY + 5 * u - p[1]], '#15181d', .0026);
    for (const s of [1, -1]) cut(TAIL, [front, p => .12 * u - Math.abs(s * p[0] - 1.1 * u)], sand, .0023);
    shape([[-7.5, -1], [7.5, -1], [6.2, -4.2], [-6.2, -4.2]], -1, '#2c3447', .002, false, TOP);
    pipe([[6.2, -4.2], [0, -4.6]], .3, -1, sand, .0028, true, TOP); pipe([[0, -4.6], [0, -15]], .18, -1, dark, .0028, false, TOP);
    pipe([[4.3, -3], [2.9, -9], [2.4, -15]], .3, 1, seam, .0022, true, TOP);
  }

  if (id === 'impactsuit') {
    const slate = '#466b91', rust = '#b16f59', shade = '#323d55';
    shape([[.35, -2.9], [5.4, -2.4], [5.2, -5.6], [3.2, -6.9], [.35, -6.0]], 1, rust, .0016, true);
    shape([[.7, -3.25], [5.0, -2.8], [4.8, -5.35], [3.15, -6.45], [.7, -5.7]], 1, slate, .0024, true);
    shape([[.3, -7.0], [3.4, -7.8], [2.6, -13.2], [.3, -14]], 1, shade, .0016, true);
    pipe([[3.6, -7.8], [2.8, -13.6], [4.6, -17]], .35, 1, rust, .0022);
    /* segmented spine */
    for (let i = 0; i < 6; i++) { const y = -2.6 - i * 2.1; shape([[-1.05, y], [1.05, y], [.8, y - 1.75], [-.8, y - 1.75]], -1, slate, .0022); shape([[-.3, y - .3], [.3, y - .3], [.25, y - 1.4], [-.25, y - 1.4]], -1, shade, .003); }
    pipe([[1.5, -2], [5.6, -3.4], [3.4, -8], [1.4, -15.5]], .35, -1, rust, .0018);
    shape([[1.2, -16.2], [5.6, -15.4], [5.0, -18.6], [1.4, -19.2]], -1, shade, .0018, true);
    /* elbows, knees, thighs, shins */
    armTop(0, .34, .2, slate, .0016); armBand(.42, .47, rust, .0016); armBand(.47, .58, shade, .0016); armBand(.58, .63, rust, .0016); armTop(.68, .98, .1, slate, .0016); armBand(.955, .99, rust, .0022);
    legPatch(.04, .40, -.75, .75, slate, .0016); legPatch(.02, .43, .8, .93, rust, .0018); legPatch(.43, .47, -3.2, 3.2, rust, .0018); legPatch(.47, .55, .55, 2.6, shade, .0018); legPatch(.55, .59, -3.2, 3.2, rust, .0018);
    legPatch(.64, .93, .7, 2.4, slate, .0016); legPatch(.64, .93, .55, .7, rust, .0018); legPatch(.64, .93, 2.4, 2.55, rust, .0018);
  }

  if (id === 'liner') {
    const cream = '#c3b5a0', slate = '#466b91', deep = '#4e6350';
    pipe([[.9, -.6], [5.4, -2.2], [5.0, -7], [3.0, -11], [3.8, -15], [4.6, -19]], .26, 1, cream, .002);
    pipe([[.9, -.6], [5.4, -2.2], [3.4, -8], [2.2, -13], [3.8, -18.5]], .26, -1, cream, .002);
    pipe([[0, -1], [0, -19]], .5, -1, slate, .0016, false); pipe([[0, -1], [0, -19]], .12, -1, cream, .0026, false);
    shape([[-5.4, -2.2], [5.4, -2.2], [3.2, -5.2], [-3.2, -5.2]], -1, deep, .0014); pipe([[0, -5.2], [3.2, -5.2], [5.4, -2.2]], .26, -1, cream, .0024);
    pipe([[0, -10.6], [3.6, -12.4]], .24, 1, cream, .0022);
    for (const t of [.45, .49, .53, .57]) { armBand(t, t + .022, deep, .0018); }
    armBand(.425, .442, cream, .002); armBand(.592, .609, cream, .002); armBand(.93, .99, deep, .0016); armBand(.92, .935, cream, .0022);
    cut(TOP, [arm, p => armU(p) - .02, p => .41 - armU(p), p => .14 * u - Math.abs(p[2] - J[6].z), p => p[1] - J[6].y], cream, .0022);
    legPatch(.42, .60, .55, 2.6, slate, .0016); for (const t of [.45, .49, .53, .57]) legPatch(t, t + .014, .55, 2.6, deep, .0024);
    legPatch(.405, .42, -3.2, 3.2, cream, .002); legPatch(.60, .615, -3.2, 3.2, cream, .002);
    legPatch(.02, .40, -.12, .12, cream, .002); legPatch(.62, .94, -.12, .12, cream, .002); legBand(.93, .99, deep, .0018); legBand(.915, .93, cream, .0024);
    cut(ALL, [body, p => .3 * u - Math.abs(p[1] - (waist - 2.5 * u))], cream, .0018);
  }

  if (id === 'foldsuit') {
    const ch = '#3a3f48', deep = '#804d40', khaki = '#8f7a5a';
    shape([[1.0, -.6], [6.5, -1.2], [5.2, -9.5], [3.0, -13], [1.6, -5]], 1, ch, .0016, true, TOP);
    shape([[-7.5, -1], [7.5, -1], [4.0, -8], [-4.0, -8]], -1, ch, .0016, false, TOP);
    armTop(0, .30, -.2, ch, .0016); armBand(.43, .60, ch, .0016); armBand(.90, .99, '#272d35', .002);
    for (const t of [.44, .50, .56]) armBand(t, t + .012, '#272d35', .0024);
    legPatch(.40, .63, .4, 2.75, ch, .0016); legPatch(.06, .30, -.6, .6, ch, .0016); legPatch(.90, .995, -3.2, 3.2, '#272d35', .002);
    for (const t of [.38, .65]) legPatch(t, t + .012, -3.2, 3.2, deep, .0022);
    cut(ALL, [body, belowWaist(1.0, -.6)], '#272d35', .003);
    pipe([[0, -1.5], [0, -19]], .3, 1, khaki, .0026, false, ALL);
  }

  if (id === 'orbital') {
    const teal = '#55959a', tdeep = '#31545b', line = '#899da4', dark = '#4f606a';
    shape([[1.3, -.2], [8.5, -.4], [8.5, -3.6], [3.6, -4.4]], 1, teal, .0018, true, TOP);
    shape([[1.3, -.2], [8.5, -.4], [8.5, -3.0], [0, -5.2], [0, -.6]], -1, teal, .0018, true, TOP);
    pipe([[8.5, -3.6], [3.6, -4.4], [1.3, -.2]], .22, 1, tdeep, .0026, true, TOP); pipe([[8.5, -3.0], [0, -5.2]], .22, -1, tdeep, .0026, true, TOP);
    armTop(0, .34, -.1, teal, .0018); armBand(.90, .985, dark, .002); armBand(.47, .485, line, .0022); armBand(.555, .57, line, .0022);
    legPatch(.43, .61, .55, 2.6, line, .0016); legBand(.90, .99, dark, .002);
    pipe([[0, -5.2], [0, -19]], .14, -1, line, .0022, false);
    pipe([[3.4, -10], [2.2, -14.5]], .14, 1, line, .0022);
  }

  if (id === 'civicjacket') {
    const sapphire = '#527e9f', crease = '#2c3038';
    armBand(.955, .97, sapphire, .002);
    pipe([[0, -2], [0, -16]], .12, -1, crease, .0022, false, TOP);
    const hemY = .47 * H;
    cut(TAIL, [back, p => .12 * u - Math.abs(p[0]), p => hemY + 6 * u - p[1]], '#15181d', .0026);
    for (const s of [1, -1]) cut(TAIL, [back, p => 1.8 * u - Math.abs(s * p[0] - 3.4 * u), p => .16 * u - Math.abs(p[1] - (hemY + 4.4 * u))], '#4a505c', .0024);
  }

  if (id === 'civictrousers') {
    const crease = '#5a606c';
    legPatch(.08, .985, 1.54, 1.62, '#4a505c', .0016); legPatch(.08, .985, -1.62, -1.54, '#353a44', .0016);
  }
}

function buildEvcl(k) {
  const { S, H, B, parts, rigid, merge, lerp, cz, res, skinMesh, J, addSheet } = k, u = H / 70, id = S.evcl;
  const skin = [skinMesh()], hair = res.parts.filter(p => /^Hair/i.test(p.name || '')).map(p => new THREE.Mesh(p.geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })));
  const caster = new SliceRaycaster();
  const reach = (a, y, list) => { const R = .4 * H, dx = Math.sin(a), dz = Math.cos(a); caster.set(new THREE.Vector3(dx * R, y, cz + dz * R), new THREE.Vector3(-dx, 0, -dz)); const h = caster.intersectObjects(list, false)[0]; return h ? R - h.distance : 0; };
  /* distance from the head axis to the skin (or hair) in one direction */
  const head = (a, y, withHair = true) => { const s = reach(a, y, skin); if (!withHair || !hair.length) return s; const h = reach(a, y, hair); return Math.max(s, Math.min(h, s + 1.6 * u)); };
  const ep = res.parts[1].geo.attributes.position.array; let eyeY = 0, eyeX = 0, eyeN = 0;
  for (let i = 0; i < ep.length; i += 3) { eyeY += ep[i + 1]; if (ep[i] > 0) { eyeX += ep[i]; eyeN++; } }
  eyeY /= ep.length / 3; eyeX /= eyeN || 1;

  /* a costume puts on its borrowed gear first, in its own colours */
  if (String(id).startsWith('cs_')) for (const [gear, map] of COSTUMES[id].gear) buildEvcl(Object.assign({}, k, { S: Object.assign({}, S, { evcl: gear }), over: true, remap: map || {} }));
  let legKit = null, armKit = null; const CS_ = String(id).startsWith('cs_');
  const done = [];
  const add = (name, geos, paint, bone = 4) => { if (!geos.length) return; paint = (k.remap && k.remap[paint]) || paint; if (paint === 'none') return; const from = parts.length; rigid(merge(geos), name, { kind: 'cloth', ck: null, c: EVCL_PAINT[paint].split('|')[0], double: true }, bone); parts[from].paint = EVCL_PAINT[paint]; done.push(parts[from]); };
  const at = (a, y, o = 0, hairToo = true) => { const r = head(a, y, hairToo) + o; return [Math.sin(a) * r, y, cz + Math.cos(a) * r]; };

  /* a flat bevelled plate: outline in inches, turned to face angle a, centre at p */
  const plate = (pts, depth, p, a = 0, bevel = .07, tilt = 0, holes = []) => {
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x * u, y * u) : sh.moveTo(x * u, y * u)); sh.closePath();
    for (const h of holes) { const q = new THREE.Path(); h.forEach(([x, y], i) => i ? q.lineTo(x * u, y * u) : q.moveTo(x * u, y * u)); q.closePath(); sh.holes.push(q); }
    const g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(.02, depth - 2 * bevel) * u, bevelEnabled: bevel > 0, bevelThickness: bevel * u, bevelSize: bevel * u, bevelOffset: -bevel * u, bevelSegments: 2, steps: 1 });
    g.translate(0, 0, -Math.max(.02, depth - 2 * bevel) * u / 2); if (tilt) g.rotateX(tilt); g.rotateY(a); g.translate(...p); return g; };
  /* rectangle with cut corners */
  const oct = (w, h, c = Math.min(w, h) * .28) => [[-w / 2 + c, -h / 2], [w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2, h / 2 - c], [w / 2 - c, h / 2], [-w / 2 + c, h / 2], [-w / 2, h / 2 - c], [-w / 2, -h / 2 + c]];
  const oval = (w, h, n = 24) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * 2 * Math.PI) * w / 2, Math.sin(i / n * 2 * Math.PI) * h / 2]);
  /* a flat strap or band through a list of points; each gets a width (up and down) and a thickness */
  const strap = (pts, width, thick = .14) => { const P = pts.map(p => new THREE.Vector3(...p)), curve = new THREE.CatmullRomCurve3(P), N = Math.max(24, pts.length * 4), pos = [], idx = [];
    for (let i = 0; i <= N; i++) { const t = i / N, c = curve.getPoint(t), tan = curve.getTangent(t).normalize(), out = new THREE.Vector3(c.x, 0, c.z - cz).normalize(), up = new THREE.Vector3().crossVectors(out, tan).normalize(); if (up.y < 0) up.negate();
      for (const [a, b] of [[-1, 0], [-1, 1], [1, 1], [1, 0]]) { const q = c.clone().addScaledVector(up, a * width * u / 2).addScaledVector(out, b * thick * u); pos.push(q.x, q.y, q.z); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a = i * 4 + j, b = i * 4 + (j + 1) % 4; idx.push(a, a + 4, b, b, a + 4, b + 4); }
    idx.push(0, 1, 2, 0, 2, 3, N * 4, N * 4 + 2, N * 4 + 1, N * 4, N * 4 + 3, N * 4 + 2);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  /* strap that follows the head from one angle and height to another */
  const wrap = (a0, y0, a1, y1, width, o = .12, thick = .14, n = 16) => strap(Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return at(lerp(a0, a1, t), lerp(y0, y1, t), o * u); }), width, thick);
  const sheet = (na, nr, fn, flip = false) => { const pos = [], idx = []; for (let j = 0; j <= nr; j++) for (let i = 0; i <= na; i++) pos.push(...fn(i / na, j / nr));
    for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) { const q = j * (na + 1) + i; if (flip) idx.push(q, q + 1, q + na + 1, q + 1, q + na + 2, q + na + 1); else idx.push(q, q + na + 1, q + 1, q + 1, q + na + 1, q + na + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const rivet = (p, r = .11) => { const g = new THREE.SphereGeometry(r * u, 10, 8); g.translate(...p); return g; };
  /* a point out from a face at angle a: x along the face, y up, z outward */
  const off = (p, a, x, y, z) => [p[0] + (x * Math.cos(a) + z * Math.sin(a)) * u, p[1] + y * u, p[2] + (-x * Math.sin(a) + z * Math.cos(a)) * u];
  /* front of the face in front of a point (x, y) */
  const faceZ = (x, y) => { caster.set(new THREE.Vector3(x, y, cz + .4 * H), new THREE.Vector3(0, 0, -1)); const h = caster.intersectObjects(skin, false)[0]; return h ? cz + .4 * H - h.distance : cz; };

  if (id === 'monocle') {
    let front = faceZ(-eyeX, eyeY + .75 * u); for (let i = 0; i < ep.length; i += 3) if (ep[i] < 0) front = Math.max(front, ep[i + 2]);
    const x = -eyeX, z = front + .36 * u, y = eyeY, p = [x, y, z];
    add('EvclMonocleRim', [plate(oct(2.1, 1.5, .4), .26, p, 0, .07, 0, [oct(1.72, 1.12, .3).reverse()])], 'charcoal');
    add('EvclMonocleLens', [plate(oct(1.74, 1.14, .3), .12, off(p, 0, 0, 0, .02), 0, .03)], 'amber');
    add('EvclMonocleBrow', [plate(oct(1.0, .2, .08), .34, off(p, 0, 0, .78, 0))], 'black');
    const hingeP = off(p, 0, -1.18, 0, -.05), podA = -1.62, podY = eyeY - .05 * u, pod = at(podA, podY, .42 * u);
    add('EvclMonocleArm', [strap([off(p, 0, -1.0, 0, -.05), at(-.82, y, .34 * u), at(-1.2, y - .02 * u, .3 * u), at(podA + .2, podY, .3 * u)], .32, .2)], 'charcoal');
    add('EvclMonocleHinge', [plate(oct(.42, .56, .12), .34, hingeP, -.28), rivet(off(hingeP, -.28, 0, 0, .2))], 'silver');
    add('EvclMonoclePod', [plate(oct(1.7, .95, .28), .6, pod, -Math.PI / 2, .14)], 'sage');
    add('EvclMonoclePodTrim', [...[-.2, .12, .44].map(dx => plate(oct(.13, .48, .05), .06, off(pod, -Math.PI / 2, dx, 0, .31), -Math.PI / 2, .015)), rivet(off(pod, -Math.PI / 2, -.56, 0, .3))], 'black');
    const padA = 1.55, pad = at(padA, podY, .22 * u);
    add('EvclMonocleStrap', [wrap(podA - .2, podY, -Math.PI, eyeY + .25 * u, .55), wrap(Math.PI, eyeY + .25 * u, padA + .1, podY, .55)], 'leather');
    add('EvclMonocleCounterPad', [plate(oct(.85, .72, .22), .34, pad, Math.PI / 2, .09)], 'sage');
    add('EvclMonocleRivets', [rivet(off(pad, Math.PI / 2, 0, 0, .2))], 'silver');
  }

  if (id === 'visor') {
    const y = eyeY, brow = a => Math.max(head(a, y + 1.0 * u, false), head(a, y + .55 * u, false), head(a, y + 1.6 * u)) + .42 * u;
    const A = 1.12, bandPt = (a, v, o = 0) => { const r = brow(a) + o, edge = Math.abs(a) / A, lo = y + (.40 + .06 * edge) * u, hi = y + (1.72 - .42 * edge * edge * edge) * u; return [Math.sin(a) * r, lerp(lo, hi, v), cz + Math.cos(a) * r - 0]; };
    add('EvclVisorBand', [sheet(48, 6, (s, t) => bandPt(lerp(-A, A, s), t, Math.sin(Math.PI * t) * .14 * u), true), sheet(48, 6, (s, t) => bandPt(lerp(-A, A, s), t, -.28 * u)), sheet(48, 1, (s, t) => bandPt(lerp(-A, A, s), 1, -t * .28 * u)), sheet(48, 1, (s, t) => bandPt(lerp(-A, A, s), 0, (t - 1) * .28 * u))], 'slate');
    add('EvclVisorBandLip', [strap(Array.from({ length: 25 }, (_, i) => bandPt(lerp(-A, A, i / 24), 1, .02 * u)), .12, .12)], 'khaki');
    const lensA = .36, lr = brow(lensA) + .02 * u;
    for (const s of [-1, 1]) { const a = s * lensA, p = [Math.sin(a) * lr, y - .02 * u, cz + Math.cos(a) * lr];
      add('EvclVisorFrame' + (s < 0 ? 'R' : 'L'), [plate(oct(2.04, .98, .28), .3, p, a, .08, 0, [oct(1.7, .65, .2).reverse()])], 'black');
      add('EvclVisorLens' + (s < 0 ? 'R' : 'L'), [plate(oct(1.72, .67, .2), .1, off(p, a, 0, 0, -.02), a, .025)], 'teal'); }
    add('EvclVisorBridge', [plate(oct(.62, .3, .1), .24, [0, y + .12 * u, cz + brow(0) - .02 * u])], 'black');
    for (const s of [-1, 1]) { const a = s * 1.28, p = at(a, y + .45 * u, .42 * u);
      add('EvclVisorHinge' + (s < 0 ? 'R' : 'L'), [plate(oct(1.0, .66, .18), .35, p, a, .09), plate(oct(.62, .92, .2), .24, off(p, a, -s * .2, -.1, -.02), a, .06)], 'khaki');
      add('EvclVisorHingePin' + (s < 0 ? 'R' : 'L'), [rivet(off(p, a, 0, 0, .2), .17)], 'silver');
      add('EvclVisorSide' + (s < 0 ? 'R' : 'L'), [wrap(s * 1.02, y + .5 * u, s * 1.3, y + .45 * u, .6, .26, .16, 6)], 'black'); }
    add('EvclVisorStrap', [wrap(-1.34, y + .45 * u, -Math.PI, y + .5 * u, .75), wrap(Math.PI, y + .5 * u, 1.34, y + .45 * u, .75)], 'leather');
    const ba = -2.65, bp = at(ba, y + .5 * u, .32 * u);
    add('EvclVisorBuckle', [plate(oct(.82, .92, .12), .18, bp, ba, .04, 0, [oct(.46, .56, .08).reverse()]), plate(oct(.14, .6, .04), .2, bp, ba, .03)], 'silver');
  }

  if (id === 'mask') {
    const top = eyeY - .42 * u, bot = Math.min(eyeY - 3.55 * u, B.headBot - .05 * u), AM = 1.12;
    /* a smooth envelope round nose, mouth and chin */
    const NA = 40, NR = 18, ys = Array.from({ length: NR + 1 }, (_, j) => lerp(top, bot, j / NR)), R = ys.map(y => Array.from({ length: NA + 1 }, (_, i) => { const a = lerp(-AM, AM, i / NA); return (head(a, y, false) || head(a, y + .5 * u, false) * .9) + .26 * u; }));
    for (let it = 0; it < 40; it++) for (let j = 0; j <= NR; j++) for (let i = 1; i < NA; i++) { const v = j && j < NR ? (R[j - 1][i] + R[j + 1][i]) / 2 : 0; R[j][i] = Math.max(R[j][i], (R[j][i - 1] + R[j][i + 1]) / 2, v); }
    const rAt = (a, y) => { const i = clamp((a + AM) / (2 * AM), 0, 1) * NA, j = clamp((top - y) / (top - bot), 0, 1) * NR, i0 = Math.min(NA - 1, i | 0), j0 = Math.min(NR - 1, j | 0); return lerp(lerp(R[j0][i0], R[j0][i0 + 1], i - i0), lerp(R[j0 + 1][i0], R[j0 + 1][i0 + 1], i - i0), j - j0); };
    const hiAt = a => top - .9 * u * sstep(.08, .55, Math.abs(a)) - .1 * u, loAt = a => bot + .75 * u * sstep(.25, 1.1, Math.abs(a));
    const mp = (s, t, o = 0) => { const a = lerp(-AM, AM, s), y = lerp(hiAt(a), loAt(a), t), r = rAt(a, y) + o; return [Math.sin(a) * r, y, cz + Math.cos(a) * r]; };
    add('EvclMaskShell', [sheet(48, 18, (s, t) => mp(s, t, Math.sin(Math.PI * t) * .1 * u))], 'charcoal');
    add('EvclMaskLip', [strap([...Array.from({ length: 21 }, (_, i) => mp(i / 20, 0, .02 * u))], .2, .2), strap([...Array.from({ length: 21 }, (_, i) => mp(i / 20, 1, .02 * u))], .2, .2), strap([mp(0, 0), mp(0, .5, .05 * u), mp(0, 1)], .2, .2), strap([mp(1, 0), mp(1, .5, .05 * u), mp(1, 1)], .2, .2)], 'black');
    const iy = eyeY - 2.45 * u, iz = cz + rAt(0, iy) + .32 * u;
    add('EvclMaskIntakeSeat', [plate(oct(1.75, 1.4, .4), .5, [0, iy, iz - .2 * u], 0, .1)], 'black');
    add('EvclMaskIntake', [plate(oct(1.4, 1.05, .3), .36, [0, iy, iz + .08 * u], 0, .09)], 'silver');
    add('EvclMaskIntakeSlots', [-.34, -.17, 0, .17, .34].map(dy => plate(oct(.86, .09, .03), .05, [0, iy + dy * u, iz + .27 * u], 0, .01)), 'black');
    for (const s of [-1, 1]) { const a = s * .78, py = eyeY - 2.5 * u, r = rAt(a, py) + .34 * u, p = [Math.sin(a) * r, py, cz + Math.cos(a) * r], n = s < 0 ? 'R' : 'L';
      add('EvclMaskPodBase' + n, [plate(oct(1.95, 2.2, .55), .36, off(p, a, 0, 0, -.2), a, .1)], 'black');
      add('EvclMaskPod' + n, [plate(oct(1.7, 2.0, .5), .66, off(p, a, 0, 0, .12), a, .2)], 'sage');
      add('EvclMaskPodSlots' + n, [-.34, 0, .34].map(dx => plate(oct(.13, 1.0, .05), .05, off(p, a, dx, -.05, .45), a, .01)), 'black');
      add('EvclMaskPodRivets' + n, [rivet(off(p, a, -s * .55, .72, .42)), rivet(off(p, a, s * .55, -.72, .42))], 'silver');
      /* straps: the upper one crosses down to the far side of the nape, the lower one crosses up */
      const ua = s * .95, uy = eyeY - 1.25 * u, la = s * 1.1, ly = eyeY - 3.0 * u;
      add('EvclMaskStrapHigh' + n, [strap([mp((ua + AM) / (2 * AM), .08, .12 * u), at(s * 1.45, eyeY - .55 * u, .16 * u), at(s * 2.0, eyeY - .1 * u, .16 * u), at(s * 2.55, eyeY - 1.1 * u, .18 * u), at(s * Math.PI, eyeY - 2.0 * u, (.2 + .05 * s) * u), at(s * (Math.PI + .6), eyeY - 2.8 * u, .18 * u), at(s * (Math.PI + 1.2), ly, .16 * u)], .6)], 'leather');
      add('EvclMaskStrapLow' + n, [strap([p, at(la * 1.25, ly, .14 * u), at(s * 2.1, ly, .14 * u), at(s * 2.7, ly + .1 * u, .16 * u)], .6)], 'leather');
      const b1 = at(s * 1.38, eyeY - .66 * u, .34 * u), b2 = at(s * 1.75, ly, .34 * u);
      add('EvclMaskBuckle' + n, [plate(oct(.85, .8, .1), .2, b1, s * 1.38, .04, 0, [oct(.45, .42, .06).reverse()]), plate(oct(.66, .8, .1), .2, b2, s * 1.75, .04, 0, [oct(.3, .42, .06).reverse()])], 'silver'); }
    add('EvclMaskNapeAdjuster', [plate(oct(.95, .8, .12), .22, at(-2.85, eyeY - 2.35 * u, .42 * u), -2.85, .05, 0, [oct(.5, .4, .06).reverse()])], 'silver');
  }

  if (id === 'helm') {
    const top = B.headTop + .72 * u, chin = B.headBot - 1.05 * u, NA = 72, NR = 30;
    const angs = Array.from({ length: NA + 1 }, (_, i) => -Math.PI + 2 * Math.PI * i / NA);
    const bottom = a => { const f = Math.cos(a); return chin + 1.95 * u * sstep(.1, .85, -f) + 1.2 * u * Math.pow(Math.abs(Math.sin(a)), 4); };
    const ys = Array.from({ length: NR + 1 }, (_, j) => j / NR);
    /* envelope of the skull at each height, then the clearance and shell thickness */
    const widest = Math.max(...angs.map(a => head(a, eyeY + 1.0 * u, false)));
    const R = ys.map(t => angs.map(a => { const y = lerp(bottom(a), top, t), yy = Math.min(y, B.headTop - .35 * u); let r = head(a, yy, false);
      if (y < eyeY - 1.4 * u) r = Math.max(r, head(a, eyeY - 1.4 * u, false) * lerp(.72, .98, sstep(chin, eyeY - 1.4 * u, y)));
      if (y < eyeY + 1 * u) r = Math.max(r, widest * (Math.cos(a) < -.2 ? .9 : .8));
      return r + .63 * u; }));
    for (let it = 0; it < 90; it++) for (let j = 0; j <= NR; j++) for (let i = 0; i < NA; i++) { const h = (R[j][(i + NA - 1) % NA] + R[j][(i + 1) % NA]) / 2, v = j && j < NR - 3 ? (R[j - 1][i] + R[j + 1][i]) / 2 : 0; R[j][i] = Math.max(R[j][i], h, v); R[j][NA] = R[j][0]; }
    /* round the crown over */
    const domeFrom = (eyeY + 1.5 * u);
    const rad = (a, y) => { let aa = a; while (aa > Math.PI) aa -= 2 * Math.PI; while (aa < -Math.PI) aa += 2 * Math.PI;
      const i = (aa + Math.PI) / (2 * Math.PI) * NA, i0 = Math.min(NA - 1, i | 0), lo = bottom(aa), j = clamp((Math.min(y, domeFrom) - lo) / (top - lo), 0, 1) * NR, j0 = Math.min(NR - 1, j | 0);
      let r = lerp(lerp(R[j0][i0], R[j0][i0 + 1], i - i0), lerp(R[j0 + 1][i0], R[j0 + 1][i0 + 1], i - i0), j - j0);
      if (y > domeFrom) { const q = clamp((y - domeFrom) / (top - domeFrom), 0, 1); r *= Math.pow(Math.max(0, 1 - Math.pow(q, 2.3)), .5); }
      return r; };
    const pt = (a, y, o = 0) => { const r = rad(a, y) + o; return [Math.sin(a) * r, y, cz + Math.cos(a) * r]; };
    /* a raised panel lying on the shell between two angles and two heights (edges may vary) */
    const panel = (a0, a1, y0, y1, lift = .14, na = 16, nr = 8) => { const f = typeof y0 === 'function' ? y0 : () => y0, g = typeof y1 === 'function' ? y1 : () => y1;
      const P = (s, t, o) => { const a = lerp(a0, a1, s); return pt(a, lerp(f(s), g(s), t), o); };
      const out = sheet(na, nr, (s, t) => P(s, t, lift * u)), e = [sheet(na, 1, (s, t) => P(s, 0, t * lift * u)), sheet(na, 1, (s, t) => P(s, 1, (1 - t) * lift * u)), sheet(nr, 1, (s, t) => P(0, s, (1 - t) * lift * u), true), sheet(nr, 1, (s, t) => P(1, s, t * lift * u), true)];
      return [out, ...e]; };
    const seam = (name, a0, a1, y0, y1, lift, w = .11) => { const f = typeof y0 === 'function' ? y0 : () => y0, g = typeof y1 === 'function' ? y1 : () => y1, P = (s, y) => pt(lerp(a0, a1, s), y, lift * u), line = fn => strap(Array.from({ length: 13 }, (_, i) => fn(i / 12)), w, .05);
      add(name, [line(s => P(s, f(s))), line(s => P(s, g(s))), line(t => P(0, lerp(f(0), g(0), t))), line(t => P(1, lerp(f(1), g(1), t)))], 'black'); };
    add('EvclHelmShell', [sheet(NA, 40, (s, t) => { const a = lerp(-Math.PI, Math.PI, s); return pt(a, lerp(bottom(a), top, t)); })], 'slate');
    add('EvclHelmEdge', [strap(angs.map(a => pt(a, bottom(a) + .1 * u, .02 * u)), .26, .2)], 'black');
    /* visor: a dark frame with three teal segments, shifted a quarter inch to the wearer's right */
    const rv = rad(0, eyeY), mid = -.25 * u / rv, half = 2.2 * u / rv;
    add('EvclHelmVisorFrame', panel(mid - half - .06, mid + half + .06, eyeY - .7 * u, eyeY + .68 * u, .1, 24, 6), 'black');
    add('EvclHelmVisor', [0, 1, 2].flatMap(n => panel(mid - half + n * 2 * half / 3 + .025, mid - half + (n + 1) * 2 * half / 3 - .025, eyeY - .47 * u, eyeY + .48 * u, .17, 8, 4)), 'teal');
    add('EvclHelmBrow', [...panel(mid - half - .17, mid + half + .17, eyeY + .74 * u, s => eyeY + (1.19 + .16 * Math.sin(Math.PI * s)) * u, .27, 24, 3)], 'silver');
    add('EvclHelmBrowRivets', [-1, 1].map(s => rivet(pt(mid + s * (half + .08), eyeY + .98 * u, .29 * u), .13)), 'silver');
    /* cheek vents, ear housings and the jaw guard */
    const jawTop = eyeY - 1.15 * u, jawLow = s => bottom(lerp(-.5, .5, s)) + .18 * u, jawHi = s => jawTop - .55 * u * Math.pow(Math.abs(s - .5) * 2, 3);
    add('EvclHelmJaw', panel(-.5, .5, jawLow, jawHi, .3, 16, 7), 'slate'); seam('EvclHelmJawSeam', -.5, .5, jawLow, jawHi, .31);
    add('EvclHelmJawKeel', panel(-.17, .17, s => bottom(0) + .35 * u, s => jawTop - .2 * u, .46, 6, 5), 'slateDark');
    add('EvclHelmChinRivets', [-.38, .38].map(a => rivet(pt(a, bottom(a) + .55 * u, .34 * u), .15)), 'silver');
    for (const s of [-1, 1]) { const a = s * .76, y = eyeY - 1.95 * u, n = s < 0 ? 'R' : 'L';
      const lo = q => y - (.62 - .2 * (s < 0 ? 1 - q : q)) * u, hi = q => y + (.62 - .06 * (s < 0 ? q : 1 - q)) * u;
      add('EvclHelmVent' + n, panel(a - .2, a + .2, lo, hi, .52, 10, 5), 'ochre'); seam('EvclHelmVentSeam' + n, a - .2, a + .2, lo, hi, .53);
      add('EvclHelmVentSlots' + n, [-.24, .2].flatMap(d => panel(a - .13, a + .13, y + (d - .08) * u, y + (d + .08) * u, .56, 6, 1)), 'black');
      const e = s * 1.55, p = pt(e, eyeY - .35 * u, .2 * u);
      add('EvclHelmEarSeat' + n, [plate(oct(2.3, 2.6, .75), .42, p, e, .12)], 'black');
      add('EvclHelmEar' + n, [plate(oct(1.95, 2.25, .66), .42, off(p, e, 0, 0, .18), e, .16)], 'slateDark');
      add('EvclHelmEarPins' + n, [rivet(off(p, e, 0, -.6, .42), .2), rivet(off(p, e, 0, .6, .42), .13)], 'silver'); }
    /* crown ridge from brow to nape, in two staggered rear panels */
    const arc = (a, y0, y1, w, lift, name, paint) => add(name, [sheet(6, 18, (s, t) => { const y = lerp(y0, y1, t), r = Math.max(.3 * u, rad(a, y)), da = Math.min(1.2, w * u / r) * (s - .5); return pt(a + da, y, lift * u); }, a !== 0)], paint);
    arc(0, eyeY + 1.45 * u, top - .12 * u, 1.3, .13, 'EvclHelmRidgeFront', 'slateLight');
    arc(Math.PI, eyeY + 1.2 * u, top - .12 * u, 1.5, .15, 'EvclHelmRidgeRear', 'slateLight');
    for (const d of [-.95, .95]) { const line = (y0, y1, a) => strap(Array.from({ length: 15 }, (_, i) => { const y = lerp(y0, y1, i / 14), r = Math.max(.6 * u, rad(a, y)); return pt(a + d * u / r, y, .16 * u); }), .13, .06);
      add('EvclHelmRidgeSeam' + (d < 0 ? 'R' : 'L'), [line(eyeY + 1.45 * u, top - .35 * u, 0), line(eyeY + 1.2 * u, top - .35 * u, Math.PI)], 'black'); }
    const rl = bottom(Math.PI) + .65 * u;
    add('EvclHelmRearUpper', panel(Math.PI - .72, Math.PI + .72, eyeY - .15 * u, eyeY + 1.0 * u, .12, 14, 4), 'slate'); seam('EvclHelmRearUpperSeam', Math.PI - .72, Math.PI + .72, eyeY - .15 * u, eyeY + 1.0 * u, .13);
    add('EvclHelmRearLower', panel(Math.PI - .58, Math.PI + .58, rl, eyeY - .35 * u, .15, 12, 4), 'slateDark'); seam('EvclHelmRearLowerSeam', Math.PI - .58, Math.PI + .58, rl, eyeY - .35 * u, .16);
    add('EvclHelmRearPlate', panel(Math.PI - .34, Math.PI + .34, eyeY + .62 * u, eyeY + 1.32 * u, .26, 8, 3), 'silver');
    add('EvclHelmNeckLip', panel(Math.PI - .8, Math.PI + .8, bottom(Math.PI) + .02 * u, bottom(Math.PI) + .52 * u, .24, 16, 2), 'black');
  }

  /* ---- group 2 ---- */
  if (id === 'rangefinder') {
    let front = faceZ(0, eyeY + .75 * u); for (let i = 0; i < ep.length; i += 3) front = Math.max(front, ep[i + 2]);
    const y = eyeY, barrel = (x, d, n) => {
      const cyl = (r0, r1, len, z, open = false) => { const g = new THREE.CylinderGeometry(r1 * u, r0 * u, len * u, 28, 1, open); g.rotateX(Math.PI / 2); g.translate(x, y, front + z * u); return g; };
      const tor = (r, t, z) => { const g = new THREE.TorusGeometry(r * u, t * u, 10, 32); g.translate(x, y, front + z * u); return g; };
      add('EvclRfCup' + n, [cyl(d * .47, d * .43, .3, .3), tor(d * .43, .09, .2)], 'charcoal');
      add('EvclRfBody' + n, [cyl(d * .43, d * .43, .75, .8, true)], 'slate');
      add('EvclRfRim' + n, [cyl(d * .5, d * .5, .34, 1.3, true), tor(d * .445, .11, 1.47), tor(d * .5, .05, 1.14), tor(d * .44, .05, .72)], 'ochre');
      add('EvclRfLens' + n, [cyl(d * .4, d * .4, .08, 1.34)], 'slateDark');
      add('EvclRfGlint' + n, [(() => { const g = new THREE.CircleGeometry(d * .09 * u, 16); g.translate(x - d * .15 * u, y + d * .15 * u, front + 1.39 * u); return g; })()], 'tealLight'); };
    barrel(-eyeX, 1.65, 'R'); barrel(eyeX * 1.04, 1.4, 'L');
    add('EvclRfBridge', [plate(oct(2 * eyeX / u - 1.2, .55, .12), .5, [eyeX * .08, y + .05 * u, front + .62 * u])], 'charcoal');
    add('EvclRfBridgeScrews', [rivet([eyeX * .08, y + .05 * u, front + .9 * u], .12)], 'silver');
    for (const s of [-1, 1]) { const d = s < 0 ? 1.65 : 1.4, x = s < 0 ? -eyeX : eyeX * 1.04, a = s * 1.22, p = at(a, y + .15 * u, .34 * u), n = s < 0 ? 'R' : 'L';
      add('EvclRfTemple' + n, [strap([[x + s * d * .42 * u, y + .1 * u, front + .6 * u], at(s * .9, y + .12 * u, .42 * u), p], .42, .2)], 'slateDark');
      add('EvclRfPivot' + n, [plate(oct(.62, .8, .14), .36, p, a, .08)], 'charcoal');
      add('EvclRfPivotPin' + n, [rivet(off(p, a, 0, 0, .22), .16)], 'ochre');
    }
    add('EvclRfBrowStrap', [strap([-1.22, -.85, -.42, 0, .42, .85, 1.22].map(a => at(a, y + (.3 + 1.6 * (1 - Math.pow(Math.abs(a) / 1.22, 2))) * u, .22 * u)), .5, .16)], 'leather');
    add('EvclRfStrap', [wrap(-1.28, y + .2 * u, -Math.PI, y + .55 * u, .8, .16), wrap(Math.PI, y + .55 * u, 1.28, y + .2 * u, .8, .16)], 'leather');
    const bp = at(Math.PI, y + .55 * u, .42 * u);
    add('EvclRfBuckle', [plate(oct(1.0, 1.1, .16), .2, bp, Math.PI, .05, 0, [oct(.55, .68, .1).reverse()]), plate(oct(.16, .72, .05), .22, bp, Math.PI, .03)], 'ochre');
  }

  /* neck measured from outside toward its own axis */
  const V = (x, y, z) => new THREE.Vector3(x, y, z), nz = (J[3].z + J[4].z) / 2;
  const around = (a, y, z0, R = .36 * H) => { const dx = Math.sin(a), dz = Math.cos(a); caster.set(V(dx * R, y, z0 + dz * R), V(-dx, 0, -dz)); const h = caster.intersectObjects(skin, false)[0]; return h ? R - h.distance : 0; };

  if (id === 'collar') {
    const nape = lerp(J[3].y, J[4].y, .62), chinY = lerp(J[3].y, B.headBot, .25);
    const mid = a => lerp(nape, chinY, Math.pow((1 + Math.cos(a)) / 2, 1.3)), tall = a => (1.0 + .9 * Math.pow(Math.max(0, Math.cos(a)), 6)) * u;
    const N = 72, raw = Array.from({ length: N }, (_, i) => { const a = i / N * 2 * Math.PI; let r = 0; for (const t of [-.45, 0, .45]) { const v = around(a, mid(a) + t * u, nz, .1 * H); r = Math.max(r, v); } return r || 2.4 * u; });
    const rr = raw.map((_, i) => { let m = 0; for (let d = -4; d <= 4; d++) m += raw[(i + d + N) % N]; return Math.max(raw[i], m / 9) + .35 * u; });
    const rAt = a => { const x = ((a / (2 * Math.PI)) % 1 + 1) % 1 * N, i = x | 0; return lerp(rr[i % N], rr[(i + 1) % N], x - i); };
    const pt = (a, v, o = 0) => { const r = rAt(a) + o * u; return [Math.sin(a) * r, mid(a) + v * u, nz + Math.cos(a) * r]; };
    const seg = (a0, a1, v0, v1, o, t) => { const f = typeof v0 === 'function' ? v0 : () => v0, g = typeof v1 === 'function' ? v1 : () => v1, P = (s, q, d) => { const a = lerp(a0, a1, s); return pt(a, lerp(f(a), g(a), q), d); };
      return [sheet(12, 3, (s, q) => P(s, q, o + t)), sheet(12, 3, (s, q) => P(s, q, o), true), sheet(12, 1, (s, q) => P(s, 0, o + q * t), true), sheet(12, 1, (s, q) => P(s, 1, o + q * t)), sheet(3, 1, (s, q) => P(0, s, o + q * t)), sheet(3, 1, (s, q) => P(1, s, o + q * t), true)]; };
    const half = a => tall(a) / u / 2;
    /* dark liner open at the back, closure shifted to the left */
    const gap = Math.PI - .45;
    add('EvclCollarLiner', seg(-Math.PI - .1, gap - .1, a => -half(a) - .06, a => half(a) + .06, -.08, .14).concat(seg(gap + .1, Math.PI - .1, -.3, .3, -.08, .12)), 'charcoal', 3);
    const pads = [[.62, 1.12], [1.18, 1.75], [1.81, 2.5]];
    add('EvclCollarPads', pads.flatMap(([a0, a1]) => [...seg(a0, a1, .02, a => half(a), .06, .3), ...seg(-a1, -a0, .02, a => half(a), .06, .3)]), 'silverPaint', 3);
    add('EvclCollarRear', [...seg(2.58, gap - .06, -.1, .5, .08, .3), ...seg(-Math.PI + .12, -2.58, -.1, .5, .08, .3)], 'silverPaint', 3);
    add('EvclCollarShell', pads.flatMap(([a0, a1]) => [...seg(a0, a1, a => -half(a), -.06, .05, .24), ...seg(-a1, -a0, a => -half(a), -.06, .05, .24)]).concat(seg(2.72, Math.PI - .02, a => -half(a) - .35, -.14, .08, .24)), 'slate', 3);
    add('EvclCollarThroat', seg(-.55, .55, a => -half(a) + .02, a => half(a) - .1 - .55 * Math.max(0, 1 - Math.abs(a) / .3), .12, .36), 'slateDark', 3);
    add('EvclCollarJaw', [...seg(.3, .58, -.05, .65, .4, .2), ...seg(-.58, -.3, -.05, .65, .4, .2)], 'slate', 3);
    add('EvclCollarSlots', [-.36, -.02].flatMap(v => seg(-.2, .2, v - .48, v - .34, .47, .04)), 'black', 3);
    add('EvclCollarStatus', seg(.33, .45, .18, .32, .6, .04), 'tealLight', 3);
    add('EvclCollarRivets', [-2.3, -1.9, -1.5, -.75, .75, 1.5, 1.9, 2.3].map(a => rivet(pt(a, half(a) - .2, .38), .11)), 'black', 3);
  }

  /* forearm frame: t along the arm from elbow to wrist, angle th around it, 0 = outer face */
  const forearm = left => { const bi = left ? 7 : 11, e = V(J[bi].x, J[bi].y, J[bi].z), w = V(J[bi + 1].x, J[bi + 1].y, J[bi + 1].z), d = w.clone().sub(e).normalize(), side = left ? 1 : -1;
    const n0 = V(0, 1, .75); n0.addScaledVector(d, -n0.dot(d)).normalize(); const m0 = d.clone().cross(n0).normalize(), ray = new THREE.Raycaster();
    const radius = (t, th) => { const c = e.clone().lerp(w, t), dir = n0.clone().multiplyScalar(Math.cos(th)).addScaledVector(m0, Math.sin(th)); ray.set(c.clone().addScaledVector(dir, 4 * u), dir.clone().negate()); const h = ray.intersectObjects(skin, false)[0]; return h ? Math.min(2.6 * u, Math.max(.6 * u, 4 * u - h.distance)) : 1.3 * u; };
    const at3 = (t, th, o = 0) => { const c = e.clone().lerp(w, t), dir = n0.clone().multiplyScalar(Math.cos(th)).addScaledVector(m0, Math.sin(th)); return c.addScaledVector(dir, radius(t, th) + o * u).toArray(); };
    const len = e.distanceTo(w), dt = x => x * u / len;
    /* a band round the arm: wide inches along it, between two angles */
    const band = (t, wide, o, th0 = 0, th1 = 2 * Math.PI, thick = .14) => { const na = 48, P = (s, q, k) => at3(t + dt(wide) * (q - .5), lerp(th0, th1, s), o + k * thick);
      return [sheet(na, 2, (s, q) => P(s, q, 1)), sheet(na, 1, (s, q) => P(s, 0, q)), sheet(na, 1, (s, q) => P(s, 1, 1 - q)), sheet(2, 1, (s, q) => P(0, s, q)), sheet(2, 1, (s, q) => P(1, s, q))]; };
    /* a flat frame on the outer (or inner) face: x across, y toward the elbow, z outward (inches) */
    const frame = (t, th, lift, tilt = 0) => { let r = 0; for (const q of [-1, 0, 1]) r = Math.max(r, radius(t + dt(q), th)); const c = e.clone().lerp(w, t), Z = n0.clone().multiplyScalar(Math.cos(th)).addScaledVector(m0, Math.sin(th)).normalize(), Y = d.clone().negate(), X = Y.clone().cross(Z).normalize();
      const M = new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(c.addScaledVector(Z, r + lift * u));
      const put = g => { if (tilt) g.rotateX(tilt); g.applyMatrix4(M); return g; };
      return { box: (pts, depth, x = 0, y = 0, z = 0, bevel = .06, holes = []) => put(plate(pts, depth, [x * u, y * u, z * u], 0, bevel, 0, holes)), dot: (x, y, z, r = .1) => put(rivet([x * u, y * u, z * u], r)) }; };
    return { bi, band, frame, at3, dt }; };
  const buckle = (F, w = .62, h = .9) => [F.box(oct(w, h, .1), .16, 0, 0, 0, .04, [oct(w * .55, h * .6, .06).reverse()]), F.box(oct(.1, h * .7, .03), .2)];

  /* ---- hand and wrist group (EVCL 09 to 12) ---- */
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  /* a closed tube round the forearm from t0 to t1 (0 elbow, 1 wrist), following its taper */
  const sleeve = (A, t0, t1, o, thick = .1, rows = 14) => [
    sheet(40, rows, (s, q) => A.at3(lerp(t0, t1, q), s * 2 * Math.PI, o + thick)),
    ...[t0, t1].map((t, i) => sheet(40, 1, (s, q) => A.at3(t, s * 2 * Math.PI, o + (i ? 1 - q : q) * thick)))];
  /* the gloved hand: which way it points, which way its back faces, and its surface */
  const handOf = left => { const bi = left ? 8 : 12, side = left ? 1 : -1, w = V(J[bi].x, J[bi].y, J[bi].z), e = V(J[bi - 1].x, J[bi - 1].y, J[bi - 1].z), d = w.clone().sub(e).normalize();
    const gl = parts.filter(p => /^Gloves/.test(p.name || '') && p.geo).map(p => p.geo), pts = [];
    for (const g of gl) { const a = g.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const v = V3(a[i], a[i + 1], a[i + 2]); if (v.x * side > 0 && v.clone().sub(w).dot(d) > 0) pts.push(v); } }
    let len = 0; for (const v of pts) len = Math.max(len, v.clone().sub(w).dot(d));
    /* across the knuckles the hand is widest; its back is at right angles to that */
    const up = V(0, 1, 0).addScaledVector(d, -d.y).normalize(), fw = d.clone().cross(up).normalize(), mid = pts.filter(v => Math.abs(v.clone().sub(w).dot(d) / len - .42) < .08);
    let best = 0, span = 1e9; for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI, n = up.clone().multiplyScalar(Math.cos(a)).addScaledVector(fw, Math.sin(a)); let lo = 1e9, hi = -1e9; for (const v of mid) { const q = v.dot(n); lo = Math.min(lo, q); hi = Math.max(hi, q); } if (hi - lo < span) { span = hi - lo; best = a; } }
    const N = up.clone().multiplyScalar(Math.cos(best)).addScaledVector(fw, Math.sin(best)).normalize(); if (N.y < 0) N.negate();
    const Y = d.clone().negate(), X = Y.clone().cross(N).normalize(), meshes = gl.map(g => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }))), ray = new THREE.Raycaster();
    /* the middle of the hand at a distance along it */
    const centre = f => { const near = mid.length ? pts.filter(v => Math.abs(v.clone().sub(w).dot(d) / len - f) < .06) : pts; let lx = 1e9, hx = -1e9, ln = 1e9, hn = -1e9; for (const v of near) { const q = v.clone().sub(w), x = q.dot(X), n = q.dot(N); lx = Math.min(lx, x); hx = Math.max(hx, x); ln = Math.min(ln, n); hn = Math.max(hn, n); } return { c: w.clone().addScaledVector(d, len * f).addScaledVector(X, (lx + hx) / 2).addScaledVector(N, (ln + hn) / 2), wide: hx - lx, thick: hn - ln }; };
    /* a frame on the back (dir 1) or palm (dir -1) of the hand */
    const frame = (f, dir = 1, lift = .1) => { const { c, thick } = centre(f), Z = N.clone().multiplyScalar(dir), Xf = Y.clone().cross(Z).normalize(); ray.set(c.clone().addScaledVector(Z, 4 * u), Z.clone().negate()); const h = ray.intersectObjects(meshes, false)[0]; const r = h ? 4 * u - h.distance : thick / 2;
      const M = new THREE.Matrix4().makeBasis(Xf, Y, Z).setPosition(c.addScaledVector(Z, r + lift * u)), put = g => { g.applyMatrix4(M); return g; };
      return { box: (p, depth, x = 0, y = 0, z = 0, bevel = .06, holes = []) => put(plate(p, depth, [x * u, y * u, z * u], 0, bevel, 0, holes)), dot: (x, y, z, r = .1) => put(rivet([x * u, y * u, z * u], r)) }; };
    return { bi, frame, centre, len }; };

  if (String(id).startsWith('lg_') || CS_) { /* leg frames: rays go outward from inside the limb, so the other leg is never picked up */
    /* armor worn over trousers is measured on the trousers as well as the skin */
    /* binned surface samples instead of rays: trousers are too dense to raycast. Points are vertices, edge midpoints and face centres */
    const pts = [];
    for (const g of [skin[0].geometry, ...parts.filter(p => /^Bottom/.test(p.name || '') && p.geo).map(p => p.geo)]) {
      const P = g.attributes.position, I = g.index ? g.index.array : null, n = I ? I.length : P.count;
      for (let f = 0; f < n; f += 3) { const q = [0, 1, 2].map(k => { const v = I ? I[f + k] : f + k; return [P.getX(v), P.getY(v), P.getZ(v)]; });
        pts.push(...q, q[0].map((v, k) => (v + q[1][k] + q[2][k]) / 3));
        for (let k = 0; k < 3; k++) pts.push(q[k].map((v, c) => (v + q[(k + 1) % 3][c]) / 2)); } }
    const fill = (g, W, H, fallback) => { for (let pass = 0; pass < 30 && g.some(v => !v); pass++) { const src = g.slice(); for (let i = 0; i < H; i++) for (let j = 0; j < W; j++) if (!src[i * W + j]) { let sum = 0, c = 0; for (const [a, b] of [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]]) { if (a < 0 || a >= H) continue; const v = src[a * W + (b + W) % W]; if (v) { sum += v; c++; } } if (c) g[i * W + j] = sum / c; } } for (let k = 0; k < g.length; k++) if (!g[k]) g[k] = fallback; return g; };
    const limb = (bi, max) => { const e = V(J[bi].x, J[bi].y, J[bi].z), w = V(J[bi + 1].x, J[bi + 1].y, J[bi + 1].z), d = w.clone().sub(e).normalize(), n0 = V(0, 0, 1); n0.addScaledVector(d, -n0.dot(d)).normalize(); const m0 = d.clone().cross(n0).normalize(), ray = new THREE.Raycaster();
      const dirOf = th => n0.clone().multiplyScalar(Math.cos(th)).addScaledVector(m0, Math.sin(th));
      const grid = new Array(41 * 48).fill(0), ax = w.clone().sub(e), L2 = ax.lengthSq(), side = bi < 16 ? 1 : -1;
      for (const p of pts) { if (p[0] * side <= 0) continue; const x = p[0] - e.x, y = p[1] - e.y, z = p[2] - e.z, t = (x * ax.x + y * ax.y + z * ax.z) / L2; if (t < -.02 || t > 1.02) continue;
        const rx = x - ax.x * t, ry = y - ax.y * t, rz = z - ax.z * t, r = Math.hypot(rx, ry, rz); if (r > max * u) continue;
        const th = Math.atan2(rx * m0.x + ry * m0.y + rz * m0.z, rx * n0.x + ry * n0.y + rz * n0.z), i = Math.min(40, Math.max(0, Math.round(t * 40))), j = (Math.round(th / (2 * Math.PI) * 48) + 48) % 48;
        if (r > grid[i * 48 + j]) grid[i * 48 + j] = Math.max(1.1 * u, r); }
      fill(grid, 48, 41, 2 * u);
      const cast = (i, j) => grid[Math.min(40, Math.max(0, i)) * 48 + j];
      const radius = (t, th) => { const x = t * 40, y = th / (2 * Math.PI) * 48, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, J0 = ((j % 48) + 48) % 48, J1 = (J0 + 1) % 48;
        return (cast(i, J0) * (1 - a) + cast(i + 1, J0) * a) * (1 - b) + (cast(i, J1) * (1 - a) + cast(i + 1, J1) * a) * b; };
      const at3 = (t, th, o = 0) => e.clone().lerp(w, t).addScaledVector(dirOf(th), radius(t, th) + o * u).toArray(), len = e.distanceTo(w), dt = x => x * u / len;
      const band = (t, wide, o, th0 = 0, th1 = 2 * Math.PI, thick = .14) => { const na = 48, P = (s, q, k) => at3(t + dt(wide) * (q - .5), lerp(th0, th1, s), o + k * thick);
        return [sheet(na, 2, (s, q) => P(s, q, 1)), sheet(na, 1, (s, q) => P(s, 0, q)), sheet(na, 1, (s, q) => P(s, 1, 1 - q)), sheet(2, 1, (s, q) => P(0, s, q)), sheet(2, 1, (s, q) => P(1, s, q))]; };
      const frame = (t, th, lift) => { const Z = dirOf(th).normalize(), Y = d.clone().negate(), X = Y.clone().cross(Z).normalize(), M = new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(e.clone().lerp(w, t).addScaledVector(Z, radius(t, th) + lift * u)), put = g => { g.applyMatrix4(M); return g; };
        return { box: (pts, depth, x = 0, y = 0, z = 0, bevel = .06, holes = []) => put(plate(pts, depth, [x * u, y * u, z * u], 0, bevel, 0, holes)), dot: (x, y, z, r = .1) => put(rivet([x * u, y * u, z * u], r)) }; };
      return { bi, band, frame, at3, dt }; };
    /* round the hips: y in inches below the top of the hips, a = 0 in front */
    const top = J[0].y + 1.3 * u, wg = new Array(40 * 72).fill(0);
    /* belts of a costume go over its shirt as well */
    const hipPts = CS_ || k.over ? pts.concat(parts.filter(p => /^Top(B|Tail|Hem)?$/.test(p.name || '') && p.geo).flatMap(p => { const a = p.geo.attributes.position, o = []; for (let i = 0; i < a.count; i++) if (a.getY(i) < J[0].y + 3 * u && Math.abs(a.getX(i)) < 8.4 * u) o.push([a.getX(i), a.getY(i), a.getZ(i)]); return o; })) : pts;
    for (const p of hipPts) { const i = Math.round((top - p[1]) / (.5 * u)); if (i < 0 || i >= 40) continue; const x = p[0] - J[0].x, z = p[2] - J[0].z, r = Math.hypot(x, z); if (r > 9 * u) continue; const j = (Math.round(Math.atan2(x, z) / (2 * Math.PI) * 72) + 72) % 72; if (r > wg[i * 72 + j]) wg[i * 72 + j] = r; }
    fill(wg, 72, 40, 5 * u);
    const wcast = (i, j) => wg[Math.min(39, i) * 72 + j];
    const waist = (y, a, o) => { const down = -y, i = Math.max(0, Math.round(down / .5)); let j = Math.round(a / (2 * Math.PI) * 72); j = ((j % 72) + 72) % 72; let r = 0; for (let q = 0; q <= Math.min(i, 8); q++) r = Math.max(r, wcast(q, j)); r = Math.max(r, wcast(i, j)) + o * u; return [J[0].x + Math.sin(a) * r, top + y * u, J[0].z + Math.cos(a) * r]; };
    legKit = { thigh: left => limb(left ? 13 : 16, 5.4), shin: left => limb(left ? 14 : 17, 4.6), waist };
    if (!CS_) legArmor({ id, add, thigh: left => limb(left ? 13 : 16, 5.4), shin: left => limb(left ? 14 : 17, 4.6), buckle, rivet, sheet, oct, plate, u, lerp, waist, V: (x, y, z) => new THREE.Vector3(x, y, z) });
  }

  if (String(id).startsWith('aa_') || CS_) {
    const cloth = k.over || CS_ ? parts.filter(p => /^Top(B|Tail)?$/.test(p.name || '') && p.geo).map(p => new THREE.Mesh(p.geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }))) : []; /* the upper arm uses the same frame as the forearm, from shoulder to elbow */
    const arm = (bi) => { const e = V(J[bi].x, J[bi].y, J[bi].z), w = V(J[bi + 1].x, J[bi + 1].y, J[bi + 1].z), d = w.clone().sub(e).normalize();
      const n0 = bi === 6 || bi === 10 ? V(bi === 6 ? 1 : -1, .25, .1) : V(0, 1, .75); n0.addScaledVector(d, -n0.dot(d)).normalize(); const m0 = d.clone().cross(n0).normalize(), ray = new THREE.Raycaster(), max = (bi === 6 || bi === 10 ? 2.6 : 2.6) * u;
      const dirOf = th => n0.clone().multiplyScalar(Math.cos(th)).addScaledVector(m0, Math.sin(th));
      /* rays are costly, so each arm is measured once on a grid and read between the points */
      const seen = new Map(), cast = (i, j) => { const key = i * 1000 + j; let r = seen.get(key); if (r === undefined) { const c = e.clone().lerp(w, i / 40), dir = dirOf(j / 48 * 2 * Math.PI); ray.set(c.clone().addScaledVector(dir, 4 * u), dir.clone().negate()); const h = (cloth.length ? ray.intersectObjects([skin[0], ...cloth], false) : ray.intersectObject(skin[0], false))[0]; r = h ? Math.min(max, Math.max(.6 * u, 4 * u - h.distance)) : 1.3 * u; seen.set(key, r); } return r; };
      const radius = (t, th) => { const x = t * 40, y = th / (2 * Math.PI) * 48, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, J0 = ((j % 48) + 48) % 48, J1 = (J0 + 1) % 48;
        return (cast(i, J0) * (1 - a) + cast(i + 1, J0) * a) * (1 - b) + (cast(i, J1) * (1 - a) + cast(i + 1, J1) * a) * b; };
      const at3 = (t, th, o = 0) => e.clone().lerp(w, t).addScaledVector(dirOf(th), radius(t, th) + o * u).toArray(), len = e.distanceTo(w), dt = x => x * u / len;
      const band = (t, wide, o, th0 = 0, th1 = 2 * Math.PI, thick = .14) => { const na = 48, P = (s, q, k) => at3(t + dt(wide) * (q - .5), lerp(th0, th1, s), o + k * thick);
        return [sheet(na, 2, (s, q) => P(s, q, 1)), sheet(na, 1, (s, q) => P(s, 0, q)), sheet(na, 1, (s, q) => P(s, 1, 1 - q)), sheet(2, 1, (s, q) => P(0, s, q)), sheet(2, 1, (s, q) => P(1, s, q))]; };
      const frame = (t, th, lift) => { const Z = dirOf(th).normalize(), Y = d.clone().negate(), X = Y.clone().cross(Z).normalize(), M = new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(e.clone().lerp(w, t).addScaledVector(Z, radius(t, th) + lift * u)), put = g => { g.applyMatrix4(M); return g; };
        return { box: (pts, depth, x = 0, y = 0, z = 0, bevel = .06, holes = []) => put(plate(pts, depth, [x * u, y * u, z * u], 0, bevel, 0, holes)), dot: (x, y, z, r = .1) => put(rivet([x * u, y * u, z * u], r)) }; };
      const backTh = t => { let best = 0, z = 1e9; for (let i = 0; i < 48; i++) { const th = i / 48 * 2 * Math.PI, q = dirOf(th).z; if (q < z) { z = q; best = th; } } return best; };
      return { bi, band, frame, at3, dt, backTh }; };
    armKit = { fore: left => arm(left ? 7 : 11), upper: left => arm(left ? 6 : 10) };
    if (!CS_) armArmor({ id, add, forearm: left => arm(left ? 7 : 11), upper: left => arm(left ? 6 : 10), sleeve, buckle, rivet, sheet, oct, u, lerp, V: (x, y, z) => new THREE.Vector3(x, y, z) });
  }

  if (id === 'bracers') {
    for (const [left, n] of [[true, 'L'], [false, 'R']]) {
      const A = forearm(left), bone = A.bi, t1 = 1 - A.dt(1.0), t0 = t1 - A.dt(5.3), mid = (t0 + t1) / 2;
      add('EvclBracerSleeve' + n, sleeve(A, t0, t1, .02), 'charcoal', bone);
      add('EvclBracerCuffs' + n, [...A.band(t0 + A.dt(.22), .42, .1), ...A.band(t1 - A.dt(.22), .42, .1)], 'black', bone);
      for (const [q, k] of [[mid - A.dt(1.25), 'A'], [mid + A.dt(1.25), 'B']]) {
        add('EvclBracerStrap' + k + n, A.band(q, .75, .14), 'leather', bone);
        add('EvclBracerBuckle' + k + n, buckle(A.frame(q, Math.PI, .34), .72, .9), 'ochre', bone); }
      const F = A.frame(mid, 0, .42, -.07);
      add('EvclBracerPlate' + n, [F.box(oct(2.0, 4.0, .55), .42, 0, 0, 0, .1)], 'sage', bone);
      add('EvclBracerCover' + n, [F.box(oct(1.05, 2.4, .2), .26, 0, -.3, .3, .07)], 'silverPaint', bone);
      add('EvclBracerHinge' + n, [F.box(oct(1.15, .42, .2), .34, 0, 1.08, .36, .12), F.dot(-.68, 1.08, .34, .17), F.dot(.68, 1.08, .34, .17)], 'silver', bone);
      add('EvclBracerSlits' + n, [-1.15, -.78].map(y => F.box([[-.3, -.14], [-.2, -.2], [.3, .12], [.2, .18]], .05, 0, y, .44, .008)), 'black', bone);
      add('EvclBracerPins' + n, [[-.7, 1.65], [.7, 1.65], [-.7, -1.65], [.7, -1.65]].map(([x, y]) => F.dot(x, y, .2, .1)), 'silver', bone);
    }
  }

  if (id === 'impact') {
    for (const [left, n] of [[true, 'L'], [false, 'R']]) {
      const A = forearm(left), H2 = handOf(left), t = 1 - A.dt(1.05), bone = A.bi;
      add('EvclImpactShell' + n, sleeve(A, t - A.dt(.8), t + A.dt(.8), .08, .3, 4), 'rust', bone);
      add('EvclImpactShellRims' + n, [...A.band(t - A.dt(.82), .22, .34), ...A.band(t + A.dt(.82), .22, .34)], 'charcoal', bone);
      const F = A.frame(t, 0, .62);
      add('EvclImpactPistonBed' + n, [F.box(oct(.95, 1.75, .2), .3, 0, 0, -.08)], 'charcoal', bone);
      add('EvclImpactPiston' + n, [F.box(oct(.45, 1.4, .2), .42, 0, 0, .18, .16)], 'silver', bone);
      add('EvclImpactPistonRings' + n, [-.55, .1, .55].map(y => F.box(oct(.6, .16, .05), .5, 0, y, .18, .05)), 'black', bone);
      add('EvclImpactClosure' + n, buckle(A.frame(t, Math.PI, .5), .75, 1.0), 'silver', bone);
      /* knuckle plate, 3.1 by 1.0 at adult hand width */
      const wide = Math.min(3.1, H2.centre(.44).wide / u * .96), K = H2.frame(.42, 1, .12);
      add('EvclImpactPlate' + n, [K.box(oct(wide, 1.0, .28), .35, 0, 0, 0, .1)], 'rust', H2.bi);
      add('EvclImpactPlatePins' + n, [-1, 1].map(s => K.dot(s * (wide / 2 - .28), .05, .2, .14)), 'silver', H2.bi);
      const K2 = H2.frame(.56, 1, .08), step = wide / 4;
      add('EvclImpactKnuckles' + n, [0, 1, 2, 3].map(i => K2.box(oct(step * .84, .72, .2), .34, (i - 1.5) * step, 0, 0, .14)), 'silver', H2.bi);
      add('EvclImpactPalm' + n, [H2.frame(.3, -1, .02).box(oct(Math.min(2.7, wide * .9), 2.1, .5), .12, 0, 0, 0, .04)], 'black', H2.bi);
    }
  }

  if (id === 'shield') {
    const A = forearm(true), bone = A.bi, t1 = 1 - A.dt(1.0), t0 = t1 - A.dt(4.2), mid = (t0 + t1) / 2;
    add('EvclShieldCuff', sleeve(A, t0, t1, .03, .16), 'charcoal', bone);
    add('EvclShieldRims', [...A.band(t0 + A.dt(.25), .5, .18), ...A.band(t1 - A.dt(.25), .5, .18)], 'slateDark', bone);
    add('EvclShieldStrap', A.band(mid, 1.2, .2), 'leather', bone);
    add('EvclShieldTabs', [mid - A.dt(1.1), mid + A.dt(1.1)].flatMap(q => buckle(A.frame(q, Math.PI, .32), .7, .7)), 'silver', bone);
    const F = A.frame(mid, 0, .4, -.05);
    add('EvclShieldHousing', [F.box(oct(2.05, 3.2, .55), .34, 0, 0, 0, .12)], 'slate', bone);
    add('EvclShieldBezel', [F.box(oct(1.86, 2.96, .58), .22, 0, 0, .2, .08, [oct(1.7, 2.8, .56).reverse()])], 'slateDark', bone);
    add('EvclShieldFacetA', [F.box([[-.85, .5], [-.3, 1.4], [.3, 1.4], [.85, .9], [-.85, .42]], .22, 0, 0, .2, .07)], 'tealLight', bone);
    add('EvclShieldFacetB', [F.box([[-.85, .34], [.85, .82], [.85, -.5], [-.85, -.98]], .2, 0, 0, .2, .07)], 'teal', bone);
    add('EvclShieldFacetC', [F.box([[-.85, -1.06], [.85, -.58], [.85, -.9], [.3, -1.4], [-.3, -1.4], [-.85, -.95]], .22, 0, 0, .2, .07)], 'tealLight', bone);
    add('EvclShieldCorners', [[-.68, 1.34], [.68, 1.34], [-.68, -1.34], [.68, -1.34]].map(([x, y]) => F.dot(x, y, .2, .11)), 'silver', bone);
  }

  if (id === 'wraps') {
    for (const [left, n] of [[true, 'L'], [false, 'R']]) {
      const A = forearm(left), bone = A.bi, t1 = 1 - A.dt(.5), t0 = t1 - A.dt(5.0), H2 = handOf(left);
      add('EvclWrapBase' + n, sleeve(A, t0, t1, .01, .06), 'wrapDark', bone);
      for (let i = 0; i < 5; i++) {
        const tc = t0 + A.dt(.5 + i), lean = i % 2 ? -.38 : .38, P = (s, q, o) => A.at3(clamp(tc + A.dt(lean * Math.sin(s * 2 * Math.PI + i) + (q - .5) * .9), t0, t1), s * 2 * Math.PI, o);
        add('EvclWrapBand' + i + n, [sheet(40, 2, (s, q) => P(s, q, .17 + .016 * i)), sheet(40, 1, (s, q) => P(s, 0, .06 + q * (.11 + .016 * i))), sheet(40, 1, (s, q) => P(s, 1, .17 + .016 * i - q * (.11 + .016 * i)))], i % 2 ? 'sage' : 'wrap', bone); }
      const F = A.frame((t0 + t1) / 2, 0, .28, -.07);
      add('EvclWrapStrip' + n, [F.box(oct(.7, 3.0, .22), .14, 0, 0, 0, .04)], 'slateDark', bone);
      add('EvclWrapStripSlots' + n, [-.9, 0, .9].map(y => F.box(oct(.34, .5, .1), .05, 0, y, .09, .008)), 'black', bone);
      add('EvclWrapStripPins' + n, [-1.3, 1.3].map(y => F.dot(0, y, .08, .11)), 'silver', bone);
      add('EvclWrapWrist' + n, A.band(t1, .5, .1), 'charcoal', bone);
      add('EvclWrapBack' + n, [H2.frame(.28, 1, .03).box(oct(2.0, 1.5, .4), .14, 0, 0, 0, .04)], 'slateDark', H2.bi);
      add('EvclWrapPalm' + n, [H2.frame(.3, -1, .02).box(oct(2.3, 1.7, .45), .1, 0, 0, 0, .03)], 'slate', H2.bi);
    }
  }

  if (id === 'terminal') {
    const A = forearm(true), t = .6, bone = A.bi;
    add('EvclTermPad', A.band(t, 3.7, .03, -1.5, 1.5, .16), 'charcoal', bone);
    for (const [q, n] of [[t - A.dt(1.05), 'A'], [t + A.dt(1.05), 'B']]) {
      add('EvclTermStrap' + n, A.band(q, .8, .2), 'leather', bone);
      add('EvclTermBuckle' + n, buckle(A.frame(q, Math.PI, .4), .8, 1.0), 'ochre', bone); }
    const F = A.frame(t, 0, .62, -.09);
    add('EvclTermCase', [F.box(oct(2.2, 3.1, .4), .6, 0, 0, -.06, .1)], 'charcoal', bone);
    add('EvclTermFrame', [F.box(oct(2.05, 2.95, .45), .34, 0, 0, .3, .1, [oct(1.4, 2.0, .18).reverse()])], 'sage', bone);
    add('EvclTermScreen', [F.box(oct(1.45, 2.05, .18), .1, 0, .2, .28, .02)], 'teal', bone);
    const ln = (x, y, w, h) => F.box(oct(w, h, .01), .04, x, y, .345, .005);
    add('EvclTermLines', [ln(-.12, .98, .8, .09), ln(0, .5, 1.05, .03), ln(0, -.02, 1.05, .03), ln(0, -.5, 1.05, .03), ln(-.25, .2, .03, 1.3), ln(.25, .2, .03, 1.3), ...[[-.45, -.15], [-.3, .0], [-.15, .25], [0, .42], [.15, .18], [.3, .28], [.45, .05]].map(([x, y]) => F.dot(x, y, .35, .07))], 'tealLight', bone);
    add('EvclTermButtons', [-.5, 0, .5].map(x => F.box(oct(.28, .26, .06), .16, x, -1.12, .5, .04)), 'silver', bone);
    add('EvclTermScrews', [[-.82, 1.2], [.82, 1.2], [-.82, -1.2], [.82, -1.2]].map(([x, y]) => F.dot(x, y, .47, .09)), 'black', bone);
  }

  if (id === 'gpspad') {
    const A = forearm(true), t = .56, bone = A.bi;
    add('EvclGpsCuff', A.band(t, 5.2, .05, -1.7, 1.7, .2), 'charcoal', bone);
    for (const [q, n] of [[t - A.dt(1.7), 'A'], [t + A.dt(1.7), 'B']]) {
      add('EvclGpsStrap' + n, A.band(q, 1.0, .26), 'slateDark', bone);
      add('EvclGpsBuckle' + n, buckle(A.frame(q, Math.PI, .46), .9, 1.2), 'silver', bone); }
    const F = A.frame(t, 0, .66, -.09);
    add('EvclGpsCase', [F.box(oct(2.7, 3.9, .5), .66, 0, 0, -.06, .12)], 'slate', bone);
    add('EvclGpsFrame', [F.box(oct(2.45, 3.0, .35), .3, 0, .35, .34, .08, [oct(2.0, 2.45, .2).reverse()])], 'charcoal', bone);
    add('EvclGpsScreen', [F.box(oct(2.05, 2.5, .2), .1, 0, .35, .32, .02)], 'teal', bone);
    const ring = r => F.box(oval(r, r, 40), .04, 0, .35, .4, .004, [oval(r - .07, r - .07, 40).reverse()]);
    add('EvclGpsRings', [ring(.55), ring(1.15), ring(1.75), F.box(oct(.05, 2.2, .01), .04, 0, .35, .41, .004), F.box(oct(1.8, .05, .01), .04, 0, .35, .41, .004)], 'sand', bone);
    add('EvclGpsBlips', [[.42, .72], [-.55, .05], [.2, -.2]].map(([x, y]) => F.dot(x, y, .45, .11)), 'ochre', bone);
    add('EvclGpsKeys', [-.75, 0, .75].map(x => F.box(oct(.55, .4, .1), .2, x, -1.5, .5, .05)), 'sageDark', bone);
    add('EvclGpsAntenna', [F.box(oct(.45, 1.1, .2), .45, .95, 2.35, -.02, .08)], 'charcoal', bone);
    add('EvclGpsScanner', [F.box(oval(.95, .95, 24), .5, -.6, 2.15, .0, .1)], 'silver', bone);
    add('EvclGpsLens', [F.dot(-.6, 2.15, .34, .26)], 'teal', bone);
  }

  if (id === 'kcuff') {
    const A = forearm(false), t = .84, bone = A.bi;
    add('EvclKcuffBody', A.band(t, 2.3, .1), 'slateDark', bone);
    for (const [q, n] of [[t - A.dt(.95), 'A'], [t + A.dt(.95), 'B']]) add('EvclKcuffEdge' + n, A.band(q, .35, .26), 'silver', bone);
    for (let i = 0; i < 8; i++) { const F = A.frame(t, i / 8 * 2 * Math.PI, .3);
      add('EvclKcuffCell' + i, [F.box(oct(.75, 1.35, .2), .26, 0, 0, 0, .07)], i % 2 ? 'slate' : 'ochre', bone);
      add('EvclKcuffGlow' + i, [F.box(oct(.14, .9, .04), .06, 0, 0, .2, .01)], 'teal', bone); }
    add('EvclKcuffCore', [A.frame(t, 0, .55).box(oval(1.05, 1.05, 28), .3, 0, 0, 0, .08)], 'silver', bone);
    add('EvclKcuffCoreGlow', [A.frame(t, 0, .76).dot(0, 0, 0, .3)], 'teal', bone);
  }

  if (id === 'wristband') {
    const A = forearm(false), t = .86, bone = A.bi;
    add('EvclBandStrap', A.band(t, .75, .03), 'sageDark', bone);
    const F = A.frame(t, 0, .34);
    add('EvclBandCase', [F.box(oct(1.55, 1.55, .5), .35, 0, 0, -.02, .09)], 'sage', bone);
    add('EvclBandDial', [F.box(oval(1.4, 1.4, 32), .24, 0, 0, .2, .05, [oval(1.05, 1.05, 32).reverse()])], 'silver', bone);
    add('EvclBandFace', [F.box(oval(1.08, 1.08, 32), .08, 0, 0, .2, .01)], 'slateDark', bone);
    add('EvclBandTicks', Array.from({ length: 8 }, (_, i) => F.dot(Math.sin(i / 8 * 2 * Math.PI) * .38, Math.cos(i / 8 * 2 * Math.PI) * .38, .25, i % 2 ? .035 : .06)).concat(F.box([[-.07, -.06], [.07, -.06], [0, .36]], .04, 0, 0, .27, .005)), 'sand', bone);
    add('EvclBandInset', [F.box(oct(.8, .45, .1), .22, 0, -1.02, .02, .05)], 'slate', bone);
    add('EvclBandBuckle', buckle(A.frame(t, Math.PI, .24), .65, .85), 'silver', bone);
  }

  if (id === 'mantle') {
    /* the body is built with the arms out, so the cape is laid over the shoulders and upper arms and follows them down */
    const az = J[3].z, sh = J[6], sx = Math.abs(sh.x), neckY = J[3].y - .2 * u, O = V(0, sh.y - 5 * u, az), waist = sh.y - 17.5 * u, ray = new THREE.Raycaster();
    const dirAt = (a, p) => V(Math.sin(a) * Math.cos(p), Math.sin(p), Math.cos(a) * Math.cos(p));
    const reachO = (a, p) => { const d = dirAt(a, p), R = 22 * u; ray.set(O.clone().addScaledVector(d, R), d.clone().negate()); const h = ray.intersectObjects(skin, false).find(q => q.point.y < neckY + .3 * u); return h ? R - h.distance : 0; };
    const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
    const start = 1.2, endF = Math.atan2(.6 * u, 5 * u), endS = Math.atan2(sh.y + 2 * u - O.y, sx + 6 * u), endB = Math.atan2(waist + 3 * u - O.y, 4.8 * u);
    const end = a => { const c = Math.cos(a); let p = c > 0 ? lerp(endS, endF, Math.pow(c, 1.4)) : lerp(endS, endB, Math.pow(-c, 1.8)); const back = Math.PI - Math.abs(wrapA(a)); if (back < .1) p += .2 * (1 - back / .1); return p; };
    const NA = 96, NQ = 34, ang = i => i / NA * 2 * Math.PI;
    const elev = (a, q) => lerp(start, end(a), q);
    const raw = Array.from({ length: NQ + 1 }, (_, j) => Array.from({ length: NA }, (_, i) => reachO(ang(i), elev(ang(i), j / NQ)) || 5 * u));
    let R = raw.map(r => r.slice());
    for (let it = 0; it < 5; it++) R = R.map((row, j) => row.map((v, i) => Math.max(raw[j][i], (v * 2 + row[(i + 1) % NA] + row[(i + NA - 1) % NA] + (R[j - 1] || R[j])[i] + (R[j + 1] || R[j])[i]) / 6)));
    const rAt = (a, q) => { const x = ((a / (2 * Math.PI)) % 1 + 1) % 1 * NA, i = x | 0, v = clamp(q, 0, 1) * NQ, j = Math.min(NQ - 1, v | 0); return lerp(lerp(R[j][i % NA], R[j][(i + 1) % NA], x - i), lerp(R[j + 1][i % NA], R[j + 1][(i + 1) % NA], x - i), v - j); };
    const pt = (a, q, o = 0) => { const p = elev(a, q), fold = .16 * u * Math.sin(a * 13) * q, r = rAt(a, q) + (.75 + o) * u + fold; return O.clone().addScaledVector(dirAt(a, p), r).toArray(); };
    const angle = (s, q) => { const g = lerp(.3, .46, q); return lerp(g, 2 * Math.PI - g, s); };
    const lay = (rows, name, paint, passes) => { const from = parts.length; addSheet(rows, false, name, { ck: null, c: EVCL_PAINT[paint].split('|')[0], double: true }, passes); parts[from].paint = EVCL_PAINT[paint]; done.push(parts[from]); };
    const cloth = (name, q0, q1, paint, o, nr) => lay(Array.from({ length: nr + 1 }, (_, j) => { const q = lerp(q0, q1, j / nr); return Array.from({ length: 121 }, (_, i) => pt(angle(i / 120, q), q, o)); }), name, paint, 6);
    cloth('EvclMantle', 0, .93, 'sage', 0, 30);
    cloth('EvclMantleHem', .928, 1, 'khaki', .04, 3);
    for (const [sd, n] of [[0, 'L'], [1, 'R']]) lay([0, 1].map(k => Array.from({ length: 31 }, (_, j) => { const q = j / 30; return pt(angle(sd, q) + (sd ? -k : k) * .09, q, .07); })), 'EvclMantleEdge' + n, 'khaki', 4);
    /* standing collar, 1.2 high */
    const nr0 = Array.from({ length: 73 }, (_, i) => around(i / 72 * 2 * Math.PI, neckY + .4 * u, az, .12 * H) || 2.6 * u);
    const ring = (i, v, o) => { const a = i / 72 * 2 * Math.PI, A = lerp(.3, 2 * Math.PI - .3, i / 72), r = (nr0[Math.round(((A / (2 * Math.PI)) % 1) * 72)] || 2.6 * u) + (.45 + o) * u; return [Math.sin(A) * r, neckY - .2 * u + v * u - .45 * u * Math.max(0, Math.cos(A)), az + Math.cos(A) * r]; };
    add('EvclMantleCollar', [sheet(72, 1, (s, q) => ring(Math.round(s * 72), q * 1.2, q * .3)), sheet(72, 1, (s, q) => ring(Math.round(s * 72), (1 - q) * 1.2, (1 - q) * .3 + .2))], 'sageDark', 3);
    const qc = .72, zf = (a, o) => pt(a, qc, o);
    add('EvclMantleClaspStrap', [strap([-.5, -.25, 0, .25, .5].map(a => zf(a, .12 + .1 * (1 - Math.abs(a) / .5))), .55, .14)], 'leather', 2);
    const cp = zf(-.16, .4);
    add('EvclMantleClasp', [plate(oct(1.1, .8, .16), .22, cp, -.16, .05, 0, [oct(.55, .38, .08).reverse()]), plate(oct(.14, .56, .04), .26, cp, -.16, .03), rivet(zf(.42, .32), .2), rivet(zf(-.44, .32), .2)], 'silver', 2);
  }

  /* ---- group 4 (EVCL 13 to 16) ---- */
  /* a short capped cylinder between two points */
  const can = (a, b, r, seg = 24) => { const A = V3(...a), B2 = V3(...b), d = B2.clone().sub(A), g = new THREE.CylinderGeometry(r * u, r * u, d.length(), seg); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()))); g.translate(...A.add(B2).multiplyScalar(.5).toArray()); return g; };

  if (id === 'servo') {
    const A = forearm(false), bone = A.bi, t1 = 1 - A.dt(.6), t0 = t1 - A.dt(6.0), mid = (t0 + t1) / 2;
    add('EvclServoSleeve', sleeve(A, t0, t1, .02, .14), 'charcoal', bone);
    add('EvclServoCuffs', [...A.band(t0 + A.dt(.3), .55, .16), ...A.band(t1 - A.dt(.3), .55, .16)], 'black', bone);
    for (const [q, k] of [[mid - A.dt(1.5), 'A'], [mid + A.dt(1.6), 'B']]) {
      add('EvclServoStrap' + k, A.band(q, 1.0, .2), 'khakiStrap', bone);
      add('EvclServoBuckle' + k, buckle(A.frame(q, Math.PI, .42), .7, 1.1), 'silver', bone); }
    /* curved rust cover over the outer face, raised at the elbow end */
    add('EvclServoCoverRim', A.band(mid - A.dt(.1), 4.9, .3, -1.02, .92, .1), 'slateDark', bone);
    add('EvclServoCover', A.band(mid - A.dt(.1), 4.6, .4, -.95, .85, .2), 'rust', bone);
    add('EvclServoCoverRidge', A.band(mid - A.dt(.55), 2.9, .6, -.42, .32, .12), 'rust', bone);
    add('EvclServoCoverPins', [-.72, .62].flatMap(th => [-2.0, 2.0].map(y => rivet(A.at3(mid + A.dt(y), th, .66), .12))), 'silver', bone);
    const H0 = A.at3(t0 + A.dt(.75), .95, .35), H1 = A.at3(t0 + A.dt(.75), .95, .9);
    add('EvclServoHinge', [can(H0, H1, .62)], 'slateDark', bone);
    add('EvclServoHingeCap', [can(H1, A.at3(t0 + A.dt(.75), .95, 1.02), .36), rivet(A.at3(t0 + A.dt(.75), .95, 1.06), .14)], 'silver', bone);
    /* capped canister on the side, 2.5 long */
    const th = 1.4, c0 = mid - A.dt(1.0), c1 = mid + A.dt(1.5), P0 = A.at3(c0, th, .72), P1 = A.at3(c1, th, .72), L = q => V3(...P0).lerp(V3(...P1), q).toArray();
    add('EvclServoCanister', [can(L(0), L(1), .45)], 'silver', bone);
    add('EvclServoCanisterCaps', [can(L(-.09), L(.07), .48), can(L(.93), L(1.09), .48), can(L(.55), L(.63), .48)], 'slateDark', bone);
    add('EvclServoCanisterStripe', [can(L(.64), L(.72), .465)], 'ochrePaint', bone);
    add('EvclServoCradle', [...A.band(c0 + A.dt(.35), .35, .2, th - .45, th + .45, .2), ...A.band(c1 - A.dt(.35), .35, .2, th - .45, th + .45, .2)], 'black', bone);
    add('EvclServoHose', [can(H1, A.at3(c0 - A.dt(.2), th, .75), .09, 10)], 'black', bone);
  }

  if (id === 'gauntlet') {
    /* a single right work glove: the left one is taken away */
    for (const p of parts) if (/^Glove/.test(p.name || '') && p.geo) { const g = p.geo, a = g.attributes.position, ix = g.index ? g.index.array : null, n = ix ? ix.length : a.count, keep = [];
      for (let i = 0; i < n; i += 3) { const t = [0, 1, 2].map(k => ix ? ix[i + k] : i + k); if (a.getX(t[0]) + a.getX(t[1]) + a.getX(t[2]) < 0) keep.push(...t); } g.setIndex(keep); }
    const A = forearm(false), H2 = handOf(false), bone = A.bi, t1 = 1 - A.dt(.8), t0 = t1 - A.dt(4.8), mid = (t0 + t1) / 2;
    add('EvclGauntletCuffLiner', sleeve(A, t0 + A.dt(.3), 1 - A.dt(.1), .02, .08), 'sageDark', bone);
    add('EvclGauntletFixture', sleeve(A, t0, t1, .14, .24, 8), 'ochrePaint', bone);
    add('EvclGauntletFixtureRims', [...A.band(t0 + A.dt(.2), .4, .34), ...A.band(t1 - A.dt(.2), .4, .34)], 'ochre', bone);
    add('EvclGauntletPanels', [...A.band(mid, 2.6, .39, -.55, .55, .08), ...A.band(mid, 2.6, .39, Math.PI - .55, Math.PI + .55, .08)], 'tan', bone);
    add('EvclGauntletPins', [-1.0, 1.0].flatMap(th => [-1.9, 1.9].map(y => rivet(A.at3(mid + A.dt(y), th, .52), .12))), 'silver', bone);
    /* capped tool socket on the outer side, 1.2 across */
    const th = 1.5, S0 = A.at3(mid, th, .3), S1 = A.at3(mid, th, .85);
    add('EvclGauntletSocketSeat', [can(S0, A.at3(mid, th, .5), .72)], 'slateDark', bone);
    add('EvclGauntletSocket', [can(S0, S1, .56)], 'silver', bone);
    add('EvclGauntletSocketCap', [can(S1, A.at3(mid, th, 1.0), .38)], 'charcoal', bone);
    add('EvclGauntletLanyard', [can(A.at3(mid, th, .9), A.at3(mid + A.dt(1.15), th - .12, .75), .06, 8), can(A.at3(mid + A.dt(1.15), th - .12, .75), A.at3(mid + A.dt(1.55), th - .4, .4), .06, 8)], 'silver', bone);
    add('EvclGauntletStrap', A.band(1 - A.dt(.35), .7, .16), 'leather', bone);
    add('EvclGauntletBuckle', buckle(A.frame(1 - A.dt(.35), 0, .34), .75, .85), 'silver', bone);
    const wide = Math.min(2.6, H2.centre(.44).wide / u * .8);
    add('EvclGauntletKnuckle', [H2.frame(.46, 1, .2).box(oct(wide, 1.0, .3), .22, 0, 0, 0, .08)], 'tan', H2.bi);
    add('EvclGauntletBackPanel', [H2.frame(.22, 1, .03).box(oct(wide * .62, 1.1, .3), .1, 0, 0, 0, .03)], 'sageDark', H2.bi);
    add('EvclGauntletPalm', [H2.frame(.3, -1, .03).box(oct(Math.min(2.6, wide * .9), 2.0, .5), .14, 0, 0, 0, .04)], 'tan', H2.bi);
  }

  if (id === 'toolbelt') {
    const z0 = J[0].z, wy = J[0].y + 1.3 * u, N = 96;
    const raw = Array.from({ length: N }, (_, i) => { const a = i / N * 2 * Math.PI; let r = 0; for (const t of [-.8, 0, .8]) r = Math.max(r, around(a, wy + t * u, z0)); return r || 5 * u; });
    const env = raw.map((v, i) => { let m = 0; for (let d = -5; d <= 5; d++) m += raw[(i + d + N) % N]; return Math.max(v, m / 11) + .2 * u; });
    const rAt = a => { const x = ((a / (2 * Math.PI)) % 1 + 1) % 1 * N, i = x | 0; return lerp(env[i % N], env[(i + 1) % N], x - i); };
    const pt = (a, y, o = 0) => { const r = rAt(a) + o * u; return [Math.sin(a) * r, y, z0 + Math.cos(a) * r]; };
    const hoop = (name, v0, v1, o, t, paint) => add(name, [sheet(96, 2, (s, q) => pt(s * 2 * Math.PI, wy + lerp(v0, v1, q) * u, o + t)), sheet(96, 1, (s, q) => pt(s * 2 * Math.PI, wy + v0 * u, o + q * t), true), sheet(96, 1, (s, q) => pt(s * 2 * Math.PI, wy + v1 * u, o + (1 - q) * t), true)], paint, 0);
    hoop('EvclBeltWeb', -.85, .85, .02, .2, 'khakiStrap');
    hoop('EvclBeltStitchA', .5, .58, .23, .03, 'tan'); hoop('EvclBeltStitchB', -.58, -.5, .23, .03, 'tan');
    /* a part hung on the belt: centre at angle a, dy below the belt line, o out from the body */
    const on = (a, dy, o) => { const p = pt(a, wy + dy * u, o); return { box: (pts, depth, x = 0, y = 0, z = 0, bevel = .1) => plate(pts, depth, off(p, a, x, y, z), a, bevel), dot: (x, y, z, r = .13) => rivet(off(p, a, x, y, z), r), p }; };
    const F = on(0, 0, .45);
    add('EvclBeltBuckle', [F.box(oct(1.8, 1.25, .2), .3), F.box(oct(.3, 1.55, .08), .34, -.55), F.box(oct(.3, 1.55, .08), .34, .55)], 'silver', 0);
    add('EvclBeltBuckleSlot', [F.box(oct(.55, .5, .1), .06, 0, 0, .18, .01)], 'slateDark', 0);
    add('EvclBeltKeepers', [-.42, .42, -1.0, 1.05, Math.PI, Math.PI - .62, Math.PI + .62].map(a => on(a, 0, .3).box(oct(.75, 2.0, .15), .2)), 'tan', 0);
    const pouch = (a, w, h, depth, n) => { const C = on(a, -h / 2 - .1, .3 + depth / 2);
      add('EvclBeltPouch' + n, [C.box(oct(w, h, .55), depth, 0, 0, 0, .3), on(a, -.2, .35).box(oct(w * .55, 1.6, .15), .24)], 'ochrePaint', 0);
      add('EvclBeltPouchFlap' + n, [C.box(oct(w + .16, h * .42, .4), depth + .22, 0, h * .31, .06, .14)], 'ochre', 0);
      add('EvclBeltPouchTab' + n, [C.box(oct(.6, h * .5, .1), .14, 0, h * .14, depth / 2 + .2, .03)], 'khakiStrap', 0);
      add('EvclBeltPouchSnap' + n, [C.box(oct(.82, .5, .1), .12, 0, h * .02, depth / 2 + .3, .02), C.dot(-w / 2 + .35, -h / 2 + .35, depth / 2), C.dot(w / 2 - .35, -h / 2 + .35, depth / 2)], 'silver', 0); };
    pouch(.78, 4.0, 4.5, 1.5, 'Front'); pouch(2.42, 4.0, 3.5, 1.3, 'Rear');
    /* right front loop */
    add('EvclBeltLoopTab', [on(-.62, -1.5, .38).box(oct(.85, 1.6, .15), .18)], 'slateDark', 0);
    const L = on(-.62, -3.0, .5); add('EvclBeltLoop', [plate(oct(1.7, 2.0, .6), .28, L.p, -.62, .08, 0, [oct(1.1, 1.4, .4).reverse()])], 'silver', 0);
    /* holster on the right side, 5 by 2.4, standing just clear of the thigh */
    const ha = -1.36, hr = Math.max(rAt(ha), ...[-2, -4, -6, -7].map(d => around(ha, wy + d * u, z0) || 0)) + 1.0 * u, hp = (dy, o = 0) => [Math.sin(ha) * (hr + o * u), wy + dy * u, z0 + Math.cos(ha) * (hr + o * u)];
    add('EvclBeltHolsterHanger', [strap([pt(ha, wy, .3), hp(-1.6, -.2), hp(-3.0, -.2)], 1.5, .16)], 'leather', 0);
    add('EvclBeltHolsterBack', [plate([[-1.3, 2.3], [1.3, 2.3], [1.3, -1.2], [.5, -2.8], [-.7, -2.8], [-1.3, -1.6]], .45, hp(-4.4, -.1), ha, .1)], 'leather', 0);
    add('EvclBeltHolsterShell', [plate([[-1.2, .9], [1.2, .5], [1.0, -1.5], [.35, -2.6], [-.65, -2.6], [-1.2, -1.4]], .9, hp(-4.7, .4), ha, .28)], 'slate', 0);
    add('EvclBeltHolsterChape', [plate([[-1.0, -.1], [.9, -.1], [.35, -.95], [-.6, -.95]], 1.0, hp(-6.5, .4), ha, .08)], 'ochre', 0);
    add('EvclBeltHolsterPins', [[-.8, -3.9], [.8, -4.1], [-.15, -6.9]].map(([x, y]) => rivet(off(hp(y, .9), ha, x, 0, 0), .14)), 'silver', 0);
  }

  if (id === 'lamp') {
    const za = (J[2].z + J[3].z) / 2, shX = 4.3 * u, ray = new THREE.Raycaster();
    const cast = (from, dir) => { ray.set(from, dir); return ray.intersectObjects(skin, false)[0]; };
    const front = (x, y) => { const h = cast(V3(x, y, za + .4 * H), V3(0, 0, -1)); return h ? h.point.z : null; };
    const back = (x, y) => { const h = cast(V3(x, y, za - .4 * H), V3(0, 0, 1)); return h ? h.point.z : null; };
    const topY = (x, z) => { const h = cast(V3(x, J[4].y + 6 * u, z), V3(0, -1, 0)); return h ? h.point.y : null; };
    const sy = topY(shX, za) || J[6].y + 2 * u, lowY = J[6].y - 14 * u, side = -(around(-Math.PI / 2, lowY, za) || 5.5 * u);
    const zf = front(shX, sy - 1.6 * u) ?? za + 2 * u, zb = back(shX, sy - 1.6 * u) ?? za - 2 * u;
    /* one face of the sash, from the shoulder down to the right side; the straight run is held off the dips */
    const run = (surf, sign, z0) => { const n = 30, pts = []; let last = z0; for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(shX, side + .5 * u, t), y = lerp(sy - 1.6 * u, lowY, Math.pow(t, .92)); let z = null; for (const dy of [-.7, 0, .7]) { const v = surf(x, y + dy * u); if (v !== null && (z === null || v * sign > z * sign)) z = v; } last = z ?? last; pts.push([x, y, last]); }
      for (let k = 0; k < 14; k++) for (let i = 1; i < n; i++) { const m = (pts[i - 1][2] + pts[i + 1][2]) / 2; if (m * sign > pts[i][2] * sign) pts[i][2] = m; }
      return pts.map(p => [p[0], p[1], p[2] + sign * .28 * u]); };
    const F = run(front, 1, zf), Bk = run(back, -1, zb);
    /* over the top of the shoulder, front to back */
    const over = Array.from({ length: 9 }, (_, i) => { const t = (i + 1) / 10, z = lerp(zf, zb, t), yy = topY(shX, z); return [shX, Math.max(yy ?? sy, lerp(sy - 1.6 * u, sy, Math.sin(Math.PI * t))) + .28 * u, z]; });
    const end = F[F.length - 1], endB = Bk[Bk.length - 1], turn = [[side - .3 * u, lowY, lerp(end[2], endB[2], .25)], [side - .35 * u, lowY, za], [side - .3 * u, lowY, lerp(end[2], endB[2], .75)]];
    const path = [...F.slice().reverse(), ...over, ...Bk, ...turn.slice().reverse(), F[F.length - 1]];
    /* a flat ribbon lying on the body */
    const ribbon = (pts, width, thick = .16, lift = 0) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), N = pts.length * 4, pos = [], idx = [], mid = V3(0, J[2].y - 2 * u, za);
      for (let i = 0; i <= N; i++) { const t = i / N, p = c.getPoint(t), tan = c.getTangent(t).normalize(), out = p.clone().sub(mid); out.y *= p.y > sy - 2 * u ? 1.6 : .1; out.addScaledVector(tan, -out.dot(tan)).normalize(); const w = tan.clone().cross(out).normalize();
        for (const [a, b] of [[-1, 0], [-1, 1], [1, 1], [1, 0]]) { const q = p.clone().addScaledVector(w, a * width * u / 2).addScaledVector(out, (lift + b * thick) * u); pos.push(q.x, q.y, q.z); } }
      for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a = i * 4 + j, b = i * 4 + (j + 1) % 4; idx.push(a, b, a + 4, b, b + 4, a + 4); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
    add('EvclLampStrap', [ribbon(path, 1.5)], 'leather', 2);
    add('EvclLampStrapStitch', [ribbon(path, .12, .03, .17)], 'tan', 2);
    add('EvclLampPad', [ribbon([F[4], F[2], F[0], ...over, Bk[0], Bk[2], Bk[5]], 2.5, .3, .05)], 'leather', 2);
    const face = (p, sign) => { const a = sign > 0 ? 0 : Math.PI; return [p[0], p[1], p[2] + sign * .28 * u]; };
    for (const [R, sign, n] of [[F, 1, 'Front'], [Bk, -1, 'Back']]) { const i = 13, p = face(R[i], sign), q = R[i + 1], roll = Math.atan2(q[1] - R[i][1], q[0] - R[i][0]);
      const fr = plate(oct(1.0, 1.9, .2), .2, [0, 0, 0], 0, .05, 0, [oct(.55, 1.45, .1).reverse()]); fr.rotateZ(roll); fr.translate(...p); add('EvclLampBuckle' + n, [fr], 'silver', 2); }
    add('EvclLampPadTab', [plate(oct(2.0, .8, .15), .2, face(Bk[4], -1), Math.PI, .05)], 'khakiStrap', 2);
    add('EvclLampPadRivets', [-.7, .7].map(dx => rivet([Bk[4][0] + dx * u, Bk[4][1], Bk[4][2] - .45 * u], .14)), 'silver', 2);
    /* the lamp: 2.3 by 1.6 by .8, tipped a little down, off (no light) */
    const ly = sy - 1.35 * u, lz = Math.max(...[-.8, 0, .8].flatMap(dy => [-1, 0, 1].map(dx => front(shX + dx * u, ly + dy * u) ?? zf))), at0 = [shX - .1 * u, ly + .35 * u, lz + 1.3 * u], tip = .2;
    const put = g => { g.rotateX(tip); g.translate(...at0); return g; }, flat = (pts, depth, z, bevel = .1, holes = []) => put(plate(pts, depth, [0, 0, z * u], 0, bevel, 0, holes));
    add('EvclLampHeadMount', [flat(oct(1.9, 1.3, .3), 1.0, -.8)], 'charcoal', 5);
    add('EvclLampHeadHousing', [flat(oct(2.2, 1.55, .4), .8, -.05, .2)], 'sage', 5);
    add('EvclLampHeadBezel', [flat(oct(2.3, 1.62, .4), .3, .42, .08, [oct(1.5, .9, .2).reverse()])], 'silver', 5);
    add('EvclLampHeadLens', [flat(oct(1.52, .92, .2), .14, .42, .05)], 'amberGlass', 5);
    add('EvclLampHeadScrews', [[-.95, .6], [.95, .6], [-.95, -.6], [.95, -.6]].map(([x, y]) => put(rivet([x * u, y * u, .58 * u], .09))), 'charcoal', 5);
  }

  /* ---- group 5 (EVCL 17 to 20): chest rigs and shoulder guards ---- */
  if (['chestplate', 'weightvest', 'harness', 'guards', 'utilvest', 'ridgeplate', 'ridgemantle', 'lamellar', 'glidermantle', 'investigator', 'stabilizer', 'medharness', 'powerpack', 'samplepack', 'surveyrig', 'glider', 'manipulators', 'hydration'].includes(id) || /^(ca|jk|cs)_/.test(String(id))) {
    const CA = /^(ca|jk|cs)_/.test(String(id)), za = (J[2].z + J[3].z) / 2, ray = new THREE.Raycaster();
    const worn = /^jk_(parka|recon)$/.test(String(id)) || k.over || CS_ ? parts.filter(p => /^Top(B|Tail)?$/.test(p.name || '') && p.geo).map(p => new THREE.Mesh(p.geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }))) : [], solid = [...skin, ...worn];
    const cast = (from, dir) => { if (CA) { caster.set(from, dir); return caster.intersectObjects(solid, false)[0]; } ray.set(from, dir); return ray.intersectObjects(skin, false)[0]; };
    const tops = new Map(), topY = (x, z) => { if (!CA) return topY0(x, z); const key = Math.round(x / u * 25) + ',' + Math.round(z / u * 25); if (!tops.has(key)) tops.set(key, topY0(x, z)); return tops.get(key); };
    const topY0 = (x, z) => { const h = cast(V3(x, J[4].y + 6 * u, z), V3(0, -1, 0)); return h ? h.point.y : null; };
    const sy = topY(4.0 * u, za) || J[6].y + 2 * u, waist = J[0].y + 1.3 * u, yLo = waist - 1 * u, yHi = sy + .5 * u;
    /* half width of the trunk at a height; above the armpit the arms are in the way, so the armpit value carries on */
    const pit = J[6].y - 4.5 * u, hwAt = y => (Math.min(around(Math.PI / 2, Math.min(y, pit), za), 9.5 * u) || 6 * u);
    /* front and back of the trunk as height maps, bridged over hollows so hard pieces lie flat */
    const NX = 40, NY = 56, XM = 9.5 * u, map = sign => { const G = [];
      for (let j = 0; j <= NY; j++) { const y = lerp(yLo, yHi, j / NY), hw = hwAt(y), row = [];
        for (let i = 0; i <= NX; i++) { const x = clamp(lerp(-XM, XM, i / NX), -hw * .9, hw * .9); const h = cast(V3(x, y, za + sign * .4 * H), V3(0, 0, -sign)); row.push(h ? (h.point.z - za) * sign : null); }
        for (let i = 0; i <= NX; i++) if (row[i] === null) row[i] = 0;
        G.push(row); }
      for (let it = 0; it < 7; it++) for (let j = 1; j < NY; j++) for (let i = 1; i < NX; i++) G[j][i] = Math.max(G[j][i], (G[j][i - 1] + G[j][i + 1]) / 2, (G[j - 1][i] + G[j + 1][i]) / 2 - .02 * u);
      if (CA) { /* molded gear spans the chest in one smooth curve, so stacked layers never cross */
        for (let it = 0; it < 26; it++) for (let j = 1; j < NY; j++) for (let i = 1; i < NX; i++) G[j][i] = Math.max(G[j][i], (G[j][i - 1] + G[j][i + 1]) / 2 - .004 * u, (G[j - 1][i] + G[j + 1][i]) / 2 - .012 * u);
        for (let it = 0; it < 5; it++) { const Q = G.map(r => r.slice()); for (let j = 1; j < NY; j++) for (let i = 1; i < NX; i++) G[j][i] = (Q[j][i] * 4 + Q[j][i - 1] + Q[j][i + 1] + Q[j - 1][i] + Q[j + 1][i]) / 8; }
        for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) G[j][i] += .1 * u; }
      return (x, y) => { const fi = clamp((x + XM) / (2 * XM), 0, 1) * NX, fj = clamp((y - yLo) / (yHi - yLo), 0, 1) * NY, i = Math.min(NX - 1, fi | 0), j = Math.min(NY - 1, fj | 0); return lerp(lerp(G[j][i], G[j][i + 1], fi - i), lerp(G[j + 1][i], G[j + 1][i + 1], fi - i), fj - j); }; };
    const fz = map(1), bz = map(-1);
    /* on a slope a lift straight out is thinner than it looks, so it grows with the slope */
    const steep = (f, x, y) => { if (!CA) return 1; const e = .5 * u, gx = (f(x + e, y) - f(x - e, y)) / (2 * e), gy = (f(x, y + e) - f(x, y - e)) / (2 * e); return Math.min(1.9, Math.sqrt(1 + gx * gx + gy * gy)); };
    const zf = (x, y, o = 0) => za + fz(x, y) + o * u * steep(fz, x, y), zb = (x, y, o = 0) => za - bz(x, y) - o * u * steep(bz, x, y);
    const F = (x, y, o) => [x, y, zf(x, y, o)], Bk = (x, y, o) => [x, y, zb(x, y, o)];
    /* a slab lying on a surface function P(s, t, lift) */
    const slab = (P, o, t, ns = 18, nt = 14) => [sheet(ns, nt, (s, q) => P(s, q, o + t)), sheet(ns, 1, (s, q) => P(s, 0, o + q * t)), sheet(ns, 1, (s, q) => P(s, 1, o + q * t)), sheet(nt, 1, (s, q) => P(0, s, o + q * t)), sheet(nt, 1, (s, q) => P(1, s, o + q * t))];
    /* a panel on the chest or back from an outline given in inches: x from the middle, y down from the shoulder top. Each row spans the outline */
    const span = (poly, y) => { const xs = []; for (let i = 0; i < poly.length; i++) { const [ax, ay] = poly[i], [bx, by] = poly[(i + 1) % poly.length]; if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (bx - ax) * (y - ay) / (by - ay)); } return xs.length ? [Math.min(...xs), Math.max(...xs)] : [0, 0]; };
    const panel = (surf, poly, o, t, ns, nt) => { const ys = poly.map(p => p[1]), a = Math.min(...ys) + .02, b = Math.max(...ys) - .02;
      return slab((s, q, d) => { const yi = lerp(a, b, q), [l, r] = span(poly, yi), x = lerp(l, r, s) * u, y = sy + yi * u; return surf(x, y, d); }, o, t, ns, nt); };
    const rect = (cx, cy, w, h, c = Math.min(w, h) * .2) => oct(w, h, c).map(([x, y]) => [x + cx, y + cy]);
    const dot = (surf, x, y, o, r = .13) => rivet(surf(x * u, sy + y * u, o), r);
    /* a flat ribbon lying on the body through a list of points */
    const ribbon = (pts, width, thick = .16, lift = 0) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), N = pts.length * 6, pos = [], idx = [], mid = V3(0, J[2].y - 2 * u, za);
      for (let i = 0; i <= N; i++) { const t = i / N, p = c.getPoint(t), tan = c.getTangent(t).normalize(), out = p.clone().sub(mid); out.y *= p.y > sy - 2 * u ? 1.6 : .1; out.addScaledVector(tan, -out.dot(tan)).normalize(); const w = tan.clone().cross(out).normalize();
        for (const [a, b] of [[-1, 0], [-1, 1], [1, 1], [1, 0]]) { const q = p.clone().addScaledVector(w, a * width * u / 2).addScaledVector(out, (lift + b * thick) * u); pos.push(q.x, q.y, q.z); } }
      for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a = i * 4 + j, b = i * 4 + (j + 1) % 4; idx.push(a, b, a + 4, b, b + 4, a + 4); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
    /* a path on the chest or back through [x, y] inches */
    const trace = (surf, list, o) => list.map(([x, y]) => surf(x * u, sy + y * u, o));
    /* over the top of a shoulder from the front to the back */
    const over = (x, o) => { const a = zf(x, sy - 1.6 * u, o), b = zb(x, sy - 1.6 * u, o); return Array.from({ length: 7 }, (_, i) => { const t = (i + 1) / 8, z = lerp(a, b, t), yy = topY(x, z); /* never up into the jaw or ear above */
      return [x, Math.min(sy + 1.0 * u, Math.max(yy ?? sy, sy - 1.6 * u + 1.2 * u * Math.sin(Math.PI * t))) + o * u, z]; }); };
    const shoulder = (sx, front, back, o) => [...trace(F, front, o), ...over(sx * u, CA ? o + .2 : o), ...trace(Bk, back, o)];
    /* from the front edge round one side to the back edge */
    const arounds = new Map(), roundCA = (a, y) => { const key = Math.round(a * 200) + ',' + Math.round(y / u * 20); if (!arounds.has(key)) arounds.set(key, Math.min(around(a, y, za), 9.8 * u)); return arounds.get(key); };
    const sideStrap = (s, y, o) => { if (CA) { const yy = sy + y * u, x = s * hwAt(yy) * .84, A = F(x, yy, o), Z = Bk(x, yy, o), a0 = Math.atan2(Math.abs(x), A[2] - za), a1 = Math.atan2(Math.abs(x), Z[2] - za), r0 = Math.hypot(x, A[2] - za), r1 = Math.hypot(x, Z[2] - za), n = 9;
        const rr = Array.from({ length: n }, (_, i) => { const a = lerp(a0, a1, (i + 1) / (n + 1)); return Math.max(...[-.8, 0, .8].map(d => roundCA(s * a, Math.min(yy + d * u, pit - 1.3 * u)))) + (o + .2) * u; });
        const all = [r0, ...rr, r1]; for (let it = 0; it < 12; it++) for (let i = 1; i <= n; i++) all[i] = Math.max(all[i], (all[i - 1] + all[i + 1]) / 2);
        return all.map((r, i) => { const a = lerp(a0, a1, i / (n + 1)); return [s * Math.sin(a) * r, yy, za + Math.cos(a) * r]; }); } const yy = sy + y * u, rad = (a, v) => Math.min(around(s * a, Math.min(v, pit), za), 9.8 * u), hw = hwAt(yy), x = s * hw * .84;
      const pts = [62, 76, 90, 104, 118].map(deg => { const a = deg * Math.PI / 180, r = Math.max(...[-.8, 0, .8].map(dy => rad(a, yy + dy * u))) || hw, q = r + (o + .22) * u; return [s * Math.sin(a) * q, yy, za + Math.cos(a) * q]; });
      return [F(x, yy, o + .1), ...pts, Bk(x, yy, o + .1)]; };
    const frameBuckle = (surf, x, y, o, w, h, roll = 0) => { const g = plate(oct(w, h, .15), .18, [0, 0, 0], 0, .05, 0, [oct(w * .55, h * .5, .08).reverse()]); g.rotateZ(roll); g.translate(...surf(x * u, sy + y * u, o)); return g; };

    if (id === 'chestplate') {
      const back = Math.PI;
      add('EvclPlateCarrierF', panel(F, [[-3.2, -1.6], [3.2, -1.6], [4.6, -4], [6.2, -7], [6.2, -12.6], [4.6, -13.6], [-4.6, -13.6], [-6.2, -12.6], [-6.2, -7], [-4.6, -4]], .2, .22), 'charcoal', 2);
      add('EvclPlateCarrierB', panel(Bk, [[-3.4, -1.4], [3.4, -1.4], [4.4, -4], [5.6, -7], [5.6, -12], [3.6, -13.4], [-3.6, -13.4], [-5.6, -12], [-5.6, -7], [-4.4, -4]], .2, .22), 'charcoal', 2);
      for (const s of [-1, 1]) { const n = s < 0 ? 'R' : 'L';
        add('EvclPlateStraps' + n, [ribbon(shoulder(s * 3.7, [[s * 4.2, -5.2], [s * 3.8, -3], [s * 3.7, -1.6]], [[s * 3.7, -1.6], [s * 3.6, -3.2], [s * 3.4, -5]], .35), 2.0, .18), ribbon(sideStrap(s, -9, .3), 1.2), ribbon(sideStrap(s, -12, .3), 1.2)], 'black', 2);
        add('EvclPlateBuckles' + n, [frameBuckle(F, s * 3.8, -2.6, .75, 2.2, 1.3, s * .12), frameBuckle(Bk, s * 3.6, -2.6, .75, 2.2, 1.3, 0), frameBuckle(F, s * 5.6, -9, .65, 1.1, 1.6), frameBuckle(F, s * 5.6, -12, .65, 1.1, 1.6)], 'ochre', 2); }
      /* front plates: the wearer's right is -x. 0.30 thick on a 0.35 gap */
      add('EvclPlateUpperA', panel(F, [[-5.0, -4.2], [-1.6, -2.4], [.9, -3.2], [.5, -5.4], [-3.8, -6.4]], .7, .3), 'silverPaint', 2);
      add('EvclPlateUpperB', panel(F, [[-3.9, -6.6], [.5, -5.7], [1.0, -8.2], [-2.9, -9.3]], .55, .3), 'silverPaint', 2);
      add('EvclPlateSide', panel(F, [[1.2, -3.8], [4.2, -5.2], [4.6, -8.2], [1.6, -11.6], [-1.2, -10.2], [-.4, -8.6], [1.0, -7.8]], .75, .3), 'ochrePaint', 2);
      add('EvclPlateLowerA', panel(F, [[-4.6, -9.7], [-2.2, -9.6], [-1.6, -12.6], [-4.0, -13.0]], .6, .3), 'slate', 2);
      add('EvclPlateLowerB', panel(F, [[2.6, -10.8], [5.0, -8.8], [5.2, -11.4], [3.0, -13.0]], .6, .3), 'slate', 2);
      add('EvclPlatePins', [[-4.5, -4.5], [.3, -3.5], [-3.5, -5.8], [-3.3, -7.0], [-2.5, -8.8], [3.8, -5.6], [4.0, -7.9], [1.6, -10.9], [-.4, -10], [-4.1, -10.2], [-3.7, -12.4], [4.6, -9.7], [3.2, -12.3]].map(([x, y]) => dot(F, x, y, 1.08, .15)), 'silver', 2);
      /* back: 8 by 7 plate with a curved lower edge, two segments */
      add('EvclPlateBackUpper', panel(Bk, [[-2.4, -3.2], [2.4, -3.2], [4.0, -5.4], [3.2, -7.8], [-3.2, -7.8], [-4.0, -5.4]], .5, .3), 'charcoal', 2);
      add('EvclPlateBackLower', panel(Bk, [[-3.6, -8.2], [3.6, -8.2], [3.8, -10.6], [2.4, -11.8], [0, -12.3], [-2.4, -11.8], [-3.8, -10.6]], .5, .3), 'charcoal', 2);
      add('EvclPlateSpine', panel(Bk, rect(0, -7.9, .5, 8.4, .2), .82, .05), 'black', 2);
    }

    if (id === 'weightvest') {
      const bottom = (waist + 2 * u - sy) / u;
      const front = [[-3.0, -3.0], [-1.6, -4.0], [1.6, -4.0], [3.0, -3.0], [3.3, -1.4], [4.9, -1.6], [4.7, -5], [6.3, -8], [6.2, bottom], [-6.2, bottom], [-6.3, -8], [-4.7, -5], [-4.9, -1.6], [-3.3, -1.4]];
      const half = sx => front.map(([x, y]) => [sx < 0 ? Math.min(x, -.06) : Math.max(x, .06), y]);
      for (const s of [-1, 1]) add('EvclVestFront' + (s < 0 ? 'R' : 'L'), panel(F, half(s), .25, .35), 'sage', 2);
      add('EvclVestBackUpper', panel(Bk, [[-3.2, -1.6], [3.2, -1.6], [4.9, -1.8], [4.7, -5], [5.8, -8], [-5.8, -8], [-4.7, -5], [-4.9, -1.8]], .25, .35), 'sage', 2);
      add('EvclVestBackLower', panel(Bk, [[-5.8, -8.7], [5.8, -8.7], [5.9, bottom], [-5.9, bottom]], .25, .35), 'sage', 2);
      add('EvclVestBackSeam', panel(Bk, rect(0, -8.35, 11.2, .6, .1), .25, .1), 'sageDark', 2);
      add('EvclVestQuilt', [-4.4, -6.4].map(y => ribbon(trace(Bk, [[-4.4, y], [-2, y], [0, y], [2, y], [4.4, y]], .62), .12, .04)).concat([-10.6, -12.4].map(y => ribbon(trace(Bk, [[-5.4, y], [-2.7, y], [0, y], [2.7, y], [5.4, y]], .62), .12, .04))), 'sageDark', 2);
      add('EvclVestShoulders', [-1, 1].map(s => ribbon(shoulder(s * 4.0, [[s * 4.1, -3], [s * 4.0, -1.8]], [[s * 4.0, -1.8], [s * 4.0, -3]], .35), 2.0, .3)), 'sage', 2);
      for (const s of [-1, 1]) { const n = s < 0 ? 'R' : 'L';
        const paths = new Map(), side = (ss, q, d) => { const y = lerp(bottom + .1, -7.8, q), key = y + ' ' + d; if (!paths.has(key)) paths.set(key, new THREE.CatmullRomCurve3(sideStrap(s, y, d - .1).map(p => V3(...p)))); return paths.get(key).getPoint(ss).toArray(); };
        add('EvclVestSide' + n, slab(side, .18, .3, 14, 8), 'sage', 2);
        add('EvclVestWebbing' + n, [ribbon(shoulder(s * 4.0, [[s * 4.3, -5.4], [s * 4.1, -3], [s * 4.0, -1.8]], [[s * 4.0, -1.8], [s * 4.1, -3], [s * 4.2, -5.4]], .72), 1.6, .15), ribbon(sideStrap(s, -9.4, .58), 1.3), ribbon(sideStrap(s, bottom + 2.0, .58), 1.3)], 'black', 2);
        add('EvclVestBuckles' + n, [frameBuckle(F, s * 4.15, -3.4, 1.0, 1.9, 1.1), frameBuckle(Bk, s * 4.1, -3.4, 1.0, 1.9, 1.1)], 'charcoal', 2);
        /* four insert pockets, 3.3 by 4.2, standing 0.6 off the vest, 0.4 apart */
        for (const [k, cy] of [[0, bottom + 7.1], [1, bottom + 2.5]]) { const cx = s * 2.3;
          add('EvclVestPocket' + n + k, panel(F, rect(cx, cy, 3.3, 4.2, .5), .6, .6), 'khaki', 2);
          add('EvclVestFlap' + n + k, panel(F, rect(cx, cy + 1.45, 3.5, 1.4, .35), 1.18, .18), 'sand', 2);
          add('EvclVestTab' + n + k, panel(F, rect(cx, cy + .75, .6, 1.2, .1), 1.36, .1), 'khakiStrap', 2); } }
      add('EvclVestZip', [ribbon(trace(F, [[0, -4.0], [0, -6], [0, -8], [0, -10], [0, -12], [0, bottom + .2]], .66), .28, .06)], 'silver', 2);
      add('EvclVestZipPull', panel(F, rect(0, -4.6, .35, .8, .1), .74, .1), 'silver', 2);
      add('EvclVestBinding', [ribbon(trace(F, [[-3.2, -1.7], [-2.9, -3.1], [-1.6, -4.05], [0, -4.05], [1.6, -4.05], [2.9, -3.1], [3.2, -1.7]], .55), .35, .12), ribbon(trace(F, [[-6.0, bottom + .15], [-3, bottom + .15], [0, bottom + .15], [3, bottom + .15], [6.0, bottom + .15]], .55), .35, .12)], 'sageDark', 2);
    }

    if (id === 'harness') {
      for (const s of [-1, 1]) { const n = s < 0 ? 'R' : 'L';
        add('EvclHarnessStrap' + n, [ribbon(shoulder(s * 3.6, [[s * 5.0, -11.4], [s * 3.6, -9.2], [s * 1.7, -7.4], [s * 1.6, -6.2], [s * 2.9, -3.8], [s * 3.6, -1.8]], [[s * 3.6, -1.8], [s * 2.2, -3.8], [0, -6.2], [-s * 2.4, -8.6], [-s * 3.8, -11.4]], .18 + (s > 0 ? .06 : 0)), 1.6, .18)], 'rust', 2);
        add('EvclHarnessKeeper' + n, [frameBuckle(F, s * 3.2, -3.2, .55, 2.0, .7, -s * .4)], 'charcoal', 2);
        /* teal lower rib pads, 4 by 1.7, 0.3 thick */
        add('EvclHarnessPad' + n, panel(F, rect(s * 4.2, -12, 4.0, 1.7, .5), .2, .3), 'teal', 2);
        add('EvclHarnessPadTrim' + n, panel(F, rect(s * 4.2, -12, 3.0, .35, .1), .52, .05), 'charcoal', 2);
        add('EvclHarnessSide' + n, [ribbon(sideStrap(s, -11.6, .15), 1.0)], 'rust', 2);
        add('EvclHarnessSideBuckle' + n, [frameBuckle(() => [0, 0, 0], 0, 0, 0, 1.2, 1.2)].map(g => { const yy = sy - 11.6 * u; g.computeBoundingBox(); const c = g.boundingBox.getCenter(V3(0, 0, 0)); g.translate(-c.x, -c.y, -c.z); g.rotateY(s * Math.PI / 2); g.translate(s * (hwAt(yy) + .45 * u), yy, za); return g; }), 'silver', 2);
        add('EvclHarnessAnchor' + n, [ribbon(trace(Bk, [[s * 3.3, -6.6], [s * 3.4, -8.5], [s * 3.5, -10.5], [s * 3.6, -11.6]], .2), 1.0)], 'rust', 2); }
      add('EvclHarnessClaspBar', [ribbon(trace(F, [[-1.8, -6.8], [-.6, -6.8], [.6, -6.8], [1.8, -6.8]], .3), .9, .12)], 'rust', 2);
      add('EvclHarnessClasp', panel(F, rect(0, -6.8, 2.1, 1.3, .3), .48, .35), 'slate', 2);
      add('EvclHarnessClaspGrip', panel(F, rect(0, -6.8, .8, .7, .15), .84, .12), 'slateDark', 2);
      add('EvclHarnessBand', panel(Bk, rect(0, -12, 9.6, 1.8, .6), .18, .3), 'charcoal', 2);
      add('EvclHarnessBandPad', panel(Bk, rect(0, -12, 6.0, .9, .3), .5, .12), 'teal', 2);
      add('EvclHarnessHub', panel(Bk, rect(0, -6.2, 2.2, 1.5, .3), .55, .25), 'slate', 2);
    }

    if (id === 'guards') {
      /* a plate domed over the shoulder, made for the arm hanging down, so it rides on the clavicle bone (which is not posed).
         b runs from the neck side over the top and down the outer arm (0 is straight up), q goes from front to back */
      const cap = (s, b0, b1, wrapHalf, lift) => { const j = J[s > 0 ? 6 : 10], top = topY(s * (Math.abs(j.x) - .5 * u), j.z), R = clamp((top ?? j.y + 2.6 * u) - j.y, 2.0 * u, 3.4 * u) + .25 * u;
        return (ss, q, d) => { const b = lerp(b0, b1, ss), f = lerp(wrapHalf, -wrapHalf, q), r = R + (lift + d) * u + .45 * u * Math.max(0, b - 1.3), droop = 1.0 * u * Math.pow(f / wrapHalf, 2);
          return [j.x + s * Math.sin(b) * r * Math.cos(f * .5), j.y - .2 * u + Math.cos(b) * r * Math.cos(f * .5) - droop, j.z + Math.sin(f) * r]; }; };
      /* rounded trapezoid: narrower at the outer end */
      const trap = (P, taper) => (s, q, d) => { const w = lerp(1, taper, s) * (1 - .1 * Math.pow(Math.abs(s - .5) * 2, 4)); return P(s, .5 + (q - .5) * w, d); };
      for (const [s, k, wrapHalf, main, under, n] of [[1, 1, 1.05, 'rust', 'charcoal', 'L'], [-1, .8, .9, 'silverPaint', 'slate', 'R']]) {
        const bone = s > 0 ? 5 : 9, b0 = -.2, b1 = b0 + 2.3 * k;
        add('EvclGuardRigidPad' + n, slab(trap(cap(s, b0 - .08, b1 - .12, wrapHalf + .06, 0), .86), 0, .3, 14, 16), 'black', bone);
        add('EvclGuardRigidUnder' + n, slab(trap(cap(s, b0, b1 + .1, wrapHalf, 0), .8), .3, .12, 14, 16), under, bone);
        add('EvclGuardRigidPlate' + n, slab(trap(cap(s, b0, b0 + 1.55 * k, wrapHalf - .04, 0), .92), .56, .25, 12, 16), main, bone);
        add('EvclGuardRigidLame' + n, slab(trap(cap(s, b0 + 1.3 * k, b1, wrapHalf - .1, 0), .76), .46, .22, 8, 16), main, bone);
        const P = trap(cap(s, b0, b1, wrapHalf, 0), .82);
        add('EvclGuardRigidPins' + n, [[.1, .14], [.1, .86], [.5, .16], [.5, .84], [.86, .2], [.86, .8]].map(([a, c]) => rivet(P(a, c, a > .7 ? .72 : .82), .16)), 'silver', bone);
      }
      /* two adjustable straps, 0.9 wide, across the chest and the back */
      const line = (surf, y, o) => ribbon(trace(surf, [[-6.6, y + 1.9], [-4.6, y + .5], [-2.4, y], [0, y - .1], [2.4, y], [4.6, y + .5], [6.6, y + 1.9]], o), .9, .15);
      add('EvclGuardStrap', [line(F, -6.6, .2), line(Bk, -6.6, .2), ...[-1, 1].flatMap(s => [ribbon(shoulder(s * 4.9, [[s * 5.2, -5.4], [s * 5.1, -3.4], [s * 4.9, -1.8]], [[s * 4.9, -1.8], [s * 5.1, -3.4], [s * 5.2, -5.4]], .25), .9, .15)])], 'leather', 2);
      add('EvclGuardBuckle', [frameBuckle(F, 0, -6.7, .5, 1.3, 1.5), frameBuckle(Bk, 2.6, -6.6, .5, 1.3, 1.5), frameBuckle(F, -4.3, -6.0, .5, 1.0, 1.3, -.5), frameBuckle(F, 4.3, -6.0, .5, 1.0, 1.3, .5)], 'ochre', 2);
    }

    /* ---- group 6 ---- */
    /* a closed side panel from the front piece round to the back piece, between two depths below the shoulder */
    const sidePanel = (side, y0, y1, o, t) => { const paths = new Map(); return slab((ss, q, d) => { const y = lerp(y0, y1, q), key = y + ' ' + d; if (!paths.has(key)) paths.set(key, new THREE.CatmullRomCurve3(sideStrap(side, y, d - .1).map(p => V3(...p)))); return paths.get(key).getPoint(ss).toArray(); }, o, t, 14, 8); };
    const across = (surf, x0, x1, y, o, w, th = .15) => ribbon(trace(surf, [0, .25, .5, .75, 1].map(i => [lerp(x0, x1, i), y]), o), w, th);
    const nb = (waist - sy) / u;

    if (id === 'utilvest') {
      const bot = nb + 3, pc = bot + 1.9;
      for (const s of [-1, 1]) { const n = s < 0 ? 'R' : 'L';
        add('EvclVestUtilStrap' + n, [ribbon(shoulder(s * 3.8, [[s * 3.7, -8.6], [s * 3.8, -6], [s * 3.8, -3.6], [s * 3.8, -1.8]], [[s * 3.8, -1.8], [s * 2.2, -3.9], [0, -6.4], [-s * 2.4, -9], [-s * 4.4, pc]], .3 + (s > 0 ? .07 : 0)), 1.6, .18)], 'khaki', 2);
        add('EvclVestUtilYoke' + n, panel(F, [[s * 2.6, -8.0], [s * 4.8, -8.0], [s * 6.3, pc + 1.2], [s * 5.8, bot], [s * .6, bot], [s * .6, pc + 1.6]], .25, .25), 'khaki', 2);
        add('EvclVestUtilAdjust' + n, [frameBuckle(F, s * 3.8, -3.4, .7, 1.9, 1.1), frameBuckle(F, s * 3.7, -7.6, .7, 1.5, 1.4)], 'silver', 2);
        for (const [k, x] of [[0, 1.85], [1, 4.5]]) { const cx = s * x;
          add('EvclVestUtilPouch' + n + k, panel(F, rect(cx, pc, 2.5, 3.5, .5), .5, .95, 8, 8), 'sand', 2);
          add('EvclVestUtilFlap' + n + k, panel(F, rect(cx, pc + 1.2, 2.65, 1.3, .35), 1.45, .18, 8, 4), 'khaki', 2);
          add('EvclVestUtilSnap' + n + k, [dot(F, cx, pc + .75, 1.68, .18)], 'silver', 2); }
        add('EvclVestUtilSide' + n, [ribbon(sideStrap(s, pc, .2), 1.2, .18)], 'khaki', 2);
        add('EvclVestUtilSideBuckle' + n, [frameBuckle(Bk, s * 4.0, pc, .55, 1.0, 1.4)], 'silver', 2); }
      add('EvclVestUtilLink', [across(F, -.9, .9, pc, .55, .7)], 'khakiStrap', 2);
      add('EvclVestUtilLinkBuckle', [frameBuckle(F, 0, pc, .8, .9, 1.0)], 'silver', 2);
      add('EvclVestUtilBand', [across(Bk, -5.2, 5.2, pc, .2, 1.2, .18)], 'khaki', 2);
      add('EvclVestUtilCross', panel(Bk, rect(0, -6.4, 1.7, 1.7, .2), .62, .12, 6, 6), 'sand', 2);
    }

    if (id === 'ridgeplate') {
      add('EvclPlateRidgeLinerF', panel(F, [[-3.2, -2.0], [3.2, -2.0], [4.9, -5], [5.2, -10.6], [3.4, -12], [-3.4, -12], [-5.2, -10.6], [-4.9, -5]], .18, .2), 'khakiDark', 2);
      add('EvclPlateRidgeLinerB', panel(Bk, [[-3.2, -1.8], [3.2, -1.8], [4.8, -5], [5.0, -10.4], [3.2, -11.8], [-3.2, -11.8], [-5.0, -10.4], [-4.8, -5]], .18, .2), 'khakiDark', 2);
      const segs = [[[-2.6, -2.9], [2.6, -2.9], [4.25, -5.0], [3.6, -6.0], [-3.6, -6.0], [-4.25, -5.0]], [[-4.0, -5.6], [4.0, -5.6], [3.7, -8.0], [2.8, -8.5], [-2.8, -8.5], [-3.7, -8.0]], [[-3.4, -8.1], [3.4, -8.1], [3.0, -10.6], [1.6, -11.4], [-1.6, -11.4], [-3.0, -10.6]]];
      segs.forEach((poly, i) => { add('EvclPlateRidgeSeg' + i, panel(F, poly, .8 - .17 * i, .28), 'charcoal', 2);
        const ys = poly.map(p => p[1]), low = Math.min(...ys), [l, r] = span(poly, low + .35);
        add('EvclPlateRidgeLip' + i, [ribbon(trace(F, [l + .3, l / 2, 0, r / 2, r - .3].map(x => [x, low + .28]), 1.1 - .17 * i), .22, .05)], 'graphite', 2);
        add('EvclPlateRidgePins' + i, [-1, 1].map(s => dot(F, s * (Math.max(...poly.map(p => p[0])) - .75), Math.max(...ys) - .65, 1.12 - .17 * i, .15)), 'silver', 2); });
      add('EvclPlateRidgeBackA', panel(Bk, [[-2.6, -3.0], [2.6, -3.0], [4.0, -5.4], [3.3, -7.2], [-3.3, -7.2], [-4.0, -5.4]], .55, .28), 'charcoal', 2);
      add('EvclPlateRidgeBackB', panel(Bk, [[-3.5, -6.8], [3.5, -6.8], [3.2, -9.0], [1.6, -10.4], [-1.6, -10.4], [-3.2, -9.0]], .4, .28), 'charcoal', 2);
      for (const s of [-1, 1]) { const n = s < 0 ? 'R' : 'L';
        add('EvclPlateRidgeStrap' + n, [ribbon(shoulder(s * 3.5, [[s * 3.3, -3.6], [s * 3.5, -1.8]], [[s * 3.5, -1.8], [s * 3.2, -3.8]], .35), 1.7, .18)], 'graphite', 2);
        add('EvclPlateRidgeSide' + n, [ribbon(sideStrap(s, -7.4, .2), 1.0), ribbon(sideStrap(s, -9.8, .2), 1.0)], 'khakiStrap', 2);
        add('EvclPlateRidgeBuckle' + n, [frameBuckle(F, s * 3.45, -2.6, .8, 1.9, 1.2, s * .15), frameBuckle(F, s * 4.6, -7.4, .65, 1.0, 1.4), frameBuckle(F, s * 4.4, -9.8, .65, 1.0, 1.4)], 'silver', 2); }
    }

    /* a cape over the shoulders, shaped for arms hanging down: a round the neck (0 front), t from the collar to the hem */
    const capeSurf = (frontY, backY, sideDrop, reachX) => { const ny = sy + .8 * u, nzz = (J[3].z + J[4].z) / 2, nr = Math.max(...[0, 1.57, 3.14].map(a => around(a, J[3].y + .9 * u, nzz, .12 * H))) || 2.6 * u, X = Math.abs(J[6].x) + reachX * u, pts = new Map();
      return (a, t, d = 0) => { const c = Math.cos(a), sn = Math.sin(a), side = Math.pow(Math.abs(sn), 2.2), h = Math.sin(clamp(t, 0, 1) * Math.PI / 2), R = nr + .35 * u;
        const Dz = c > 0 ? zf(0, sy - 4.5 * u) - za + .9 * u : za - zb(0, sy - 5 * u) + .9 * u;
        const ox = Math.sign(sn) * Math.pow(Math.abs(sn), .75) * X, oz = za + c * Dz, oy = lerp(sy + (c > 0 ? frontY : backY) * u, J[6].y - sideDrop * u, side);
        const x = lerp(sn * R, ox, h), y0 = lerp(ny - .9 * u * Math.max(0, c), oy, Math.pow(clamp(t, 0, 1), 1.9)); let z = lerp(nzz + c * R, oz, h), y = y0;
        const inner = Math.abs(x) < hwAt(y) * .95;
        if (inner && c > .25) z = Math.max(z, zf(x, y) + .5 * u); else if (inner && c < -.25) z = Math.min(z, zb(x, y) - .5 * u);
        if (Math.abs(x) < Math.abs(J[6].x) - .3 * u) { const top = topY(x, z); if (top !== null && top < sy + 2 * u && !(CA && top - y > 2.2 * u)) y = Math.max(y, top + .4 * u); }
        const out = V3(sn * (.4 + side), .75 * (1 - t) + .3, c).normalize(); return [x + out.x * d * u, y + out.y * d * u, z + out.z * d * u]; }; };
    const capeSheet = (S0, t0, t1, d, na = 64, nt = 12, a0 = -Math.PI, a1 = Math.PI) => sheet(na, nt, (s, q) => S0(lerp(a0, a1, s), lerp(t0, t1, q), d));
    const roll = (S0, t, rad, a0, a1, d, grow = 0) => sheet(64, 10, (s, q) => { const a = lerp(a0, a1, s), p = S0(a, t, d), r = (rad + grow * Math.pow(Math.max(0, -Math.cos(a)), 2)) * u, v = q * 2 * Math.PI, k = Math.cos(v) * r; return [p[0] + Math.sin(a) * k * .7, p[1] + Math.sin(v) * r, p[2] + Math.cos(a) * k * .7]; });

    if (CS_) buildCostume({ parts, S, skinG: skin[0].geometry, id, add, F, Bk, panel, slab, rect, dot, ribbon, trace, shoulder, sideStrap, sidePanel, across, frameBuckle, capeSurf, capeSheet, roll, sheet, rivet, plate, oct, nb, sy, u, lerp, za, J, V: V3, head, eyeY, eyeX, cz, sstep, B, at, strap, hwAt, topY, legs: legKit, arms: armKit,
      can: (a, b, r, seg = 12) => { const A = V3(...a), B2 = V3(...b), d = B2.clone().sub(A), g = new THREE.CylinderGeometry(r * u, r * u, d.length(), seg); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()))); g.translate(...A.add(B2).multiplyScalar(.5).toArray()); return g; } });
    if (String(id).startsWith('jk_')) buildJacket({ jb: (() => { let lo = 1e9; for (const m of worn) { const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) if (Math.abs(a.getX(i)) < 5 * u) lo = Math.min(lo, a.getY(i)); } return lo < 1e8 ? (lo - sy) / u : nb; })(), id, add, F, Bk, panel, slab, rect, dot, ribbon, trace, shoulder, across, frameBuckle, capeSurf, capeSheet, roll, sheet, rivet, nb, sy, u, lerp, za, J, V: V3, head, eyeY, cz, sstep, B, at, strap,
      tube: (pts, r, closed = false) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V3(...p)), closed), pts.length * 3, r * u, 7, closed); return g; },
      can: (a, b, r, seg = 12) => { const A = V3(...a), B2 = V3(...b), d = B2.clone().sub(A), g = new THREE.CylinderGeometry(r * u, r * u, d.length(), seg); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()))); g.translate(...A.add(B2).multiplyScalar(.5).toArray()); return g; } });
    if (String(id).startsWith('ca_')) { /* frontmost skin at a height, for aprons that hang clear of the legs */
      const frontZ = y => Math.max(...[-5, -4, -3, -2, 0, 2, 3, 4, 5].map(x => { const h = cast(V3(x * u, y, za + .4 * H), V3(0, 0, -1)); return h ? h.point.z : za; }));
      chestArmor({ id, add, F, Bk, panel, slab, rect, dot, ribbon, trace, shoulder, sideStrap, sidePanel, across, frameBuckle, capeSurf, capeSheet, sheet, rivet, plate, oct, nb, sy, u, lerp, clamp, topY, frontZ, za, J, V: V3, hwAt,
        can: (a, b, r, seg = 12) => { const A = V3(...a), B = V3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r * u, r * u, d.length(), seg); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()))); g.translate(...A.add(B).multiplyScalar(.5).toArray()); return g; } });
    }

    if (id === 'ridgemantle') {
      const C = capeSurf(-4.6, -6.0, 2.4, 2.7);
      add('EvclMantlePileUnder', [capeSheet(C, 0, .92, -.05)], 'pileB', 2);
      add('EvclMantlePileLining', [capeSheet(C, .05, .9, -.2)], 'khakiDark', 2);
      /* synthetic pile: short overlapping clumps in rows, the lower rows first */
      const tufts = { pileA: [], pileB: [], pileC: [] };
      [[1.0, 56], [.84, 50], [.68, 42], [.52, 34], [.36, 26], [.22, 20]].forEach(([t, n], row) => { for (let i = 0; i < n; i++) { const da = 2 * Math.PI / n, a = -Math.PI + da * (i + .5 * (row % 2)) + .25 * da * Math.sin(i * 7.3 + row), len = .24 + .05 * Math.sin(i * 3.7 + row * 2);
        const root = C(a, t - len, .12), l = C(a - da * .8, t - len * .42, .3), r = C(a + da * .8, t - len * .42, .3), tip = C(a + da * .2 * Math.sin(i * 5.1), Math.min(1, t + .02), .38), mid = C(a, t - len * .45, .5);
        if (t >= 1) tip[1] -= .5 * u;
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...root, ...l, ...mid, ...r, ...tip], 3)); g.setIndex([0, 1, 2, 0, 2, 3, 2, 1, 4, 2, 4, 3]); g.computeVertexNormals(); tufts[['pileA', 'pileB', 'pileC'][(i * 5 + row * 3) % 7 % 3]].push(g); } });
      for (const k in tufts) add('EvclMantlePile' + k.slice(-1), tufts[k], k, 2);
      add('EvclMantleCollar', [roll(C, .03, .45, -Math.PI, Math.PI, .15)], 'graphite', 2);
      add('EvclMantleToggle', [-1, 1].map(s => can(C(s * .22, .42, .75), C(-s * .02, .42, .85), .22)), 'silver', 2);
      add('EvclMantleToggleCord', [-1, 1].map(s => can(C(s * .22, .42, .7), C(s * .42, .4, .45), .07, 8)), 'leather', 2);
    }

    if (id === 'glidermantle') {
      const C = capeSurf(-6.0, -8.5, 4.6, 2.9);
      add('EvclMantleGliderCape', [capeSheet(C, 0, 1, .18, 72, 16)], 'rustCloth', 2);
      add('EvclMantleGliderLining', [capeSheet(C, .02, .99, 0, 72, 16)], 'rustDeep', 2);
      add('EvclMantleGliderStripe', [capeSheet(C, .82, .89, .26, 72, 2)], 'sand', 2);
      add('EvclMantleGliderHem', [ribbon(Array.from({ length: 49 }, (_, i) => C(lerp(-Math.PI, Math.PI, i / 48), 1, .2)), .28, .12)], 'rustDeep', 2);
      /* the folded hood: a thick roll round the neck, fuller at the back, and the crossed front fold */
      add('EvclMantleGliderHood', [roll(C, .08, .75, -Math.PI, Math.PI, .45, .7), roll(C, .3, .45, Math.PI * .6, Math.PI * 1.4, .55, .35)], 'rustCloth', 2);
      add('EvclMantleGliderFold', [ribbon([C(-1.3, .25, .55), C(-.5, .4, .7), C(.25, .46, .8), C(.55, .42, .6)], 1.3, .25)], 'rustCloth', 2);
      /* the folded wings lie flat on the back, held by two straps */
      add('EvclMantleGliderWingA', panel(Bk, [[-6.2, -3.2], [6.2, -3.2], [5.0, -9.0], [0, -12.2], [-5.0, -9.0]], 1.0, .45), 'rustDeep', 2);
      add('EvclMantleGliderWingB', panel(Bk, [[-5.0, -3.6], [5.0, -3.6], [3.8, -8.0], [0, -10.4], [-3.8, -8.0]], 1.5, .45), 'rustCloth', 2);
      add('EvclMantleGliderWingStripe', [ribbon(trace(Bk, [[-3.7, -7.6], [-1.9, -8.8], [0, -9.9], [1.9, -8.8], [3.7, -7.6]], 2.05), .45, .06)], 'sand', 2);
      add('EvclMantleGliderStraps', [-1, 1].map(s => ribbon(trace(Bk, [[s * 2.6, -3.0], [s * 2.6, -5], [s * 2.6, -7], [s * 2.6, -9.4]], 2.15), 1.3, .14)), 'leather', 2);
      add('EvclMantleGliderBuckles', [-1, 1].map(s => frameBuckle(Bk, s * 2.6, -5.2, 2.4, 1.6, 1.2)), 'silver', 2);
      add('EvclMantleGliderClasp', [-.5, .42].map(a => rivet(C(a, .44, .9), .45)), 'silver', 2);
    }

    if (id === 'lamellar') {
      const bot = nb + 2;
      const front = [[-2.6, -2.6], [-.9, -5.0], [.9, -5.0], [2.6, -2.6], [3.0, -1.4], [4.8, -1.6], [4.6, -5], [6.0, -8], [5.9, bot], [-5.9, bot], [-6.0, -8], [-4.6, -5], [-4.8, -1.6], [-3.0, -1.4]];
      for (const s of [-1, 1]) add('EvclVestLamFront' + (s < 0 ? 'R' : 'L'), panel(F, front.map(([x, y]) => [s < 0 ? Math.min(x, -.08) : Math.max(x, .08), y]), .22, .25), 'olive', 2);
      add('EvclVestLamBack', panel(Bk, [[-3.2, -1.5], [3.2, -1.5], [4.8, -1.8], [4.6, -5], [5.7, -8], [5.7, bot], [-5.7, bot], [-5.7, -8], [-4.6, -5], [-4.8, -1.8]], .22, .25), 'olive', 2);
      add('EvclVestLamShoulder', [-1, 1].map(s => ribbon(shoulder(s * 3.9, [[s * 3.9, -3], [s * 3.9, -1.8]], [[s * 3.9, -1.8], [s * 3.9, -3]], .28), 1.9, .25)), 'olive', 2);
      for (const s of [-1, 1]) { const n = s < 0 ? 'R' : 'L';
        add('EvclVestLamSide' + n, sidePanel(s, bot + .1, -8.2, .16, .25), 'olive', 2);
        add('EvclVestLamBelt' + n, [ribbon(sideStrap(s, bot + 1.6, .52), 1.1)], 'leather', 2);
        add('EvclVestLamBeltBuckle' + n, [frameBuckle(F, s * 4.6, bot + 1.6, .85, 1.3, 1.5), frameBuckle(Bk, s * 4.4, bot + 1.6, .75, 1.3, 1.5)], 'ochre', 2); }
      /* broad tiles, 1.5 by 2, each row lying over the one below */
      const tile = (cx, cy) => [[cx - .71, cy + 1.0], [cx + .71, cy + 1.0], [cx + .73, cy - .6], [cx + .4, cy - 1.0], [cx - .4, cy - 1.0], [cx - .73, cy - .6]];
      const rows = (surf, xs, ys, name) => ys.forEach((cy, j) => { const o = .62 + .12 * (ys.length - 1 - j);
        add('EvclVestLam' + name + 'Tiles' + j, xs.flatMap(cx => panel(surf, tile(cx, cy), o, .14, 4, 6)), 'khakiDark', 2);
        add('EvclVestLam' + name + 'Edges' + j, xs.map(cx => ribbon(trace(surf, [[cx - .55, cy - .72], [cx, cy - .76], [cx + .55, cy - .72]], o + .16), .22, .04)), 'ochre', 2);
        add('EvclVestLam' + name + 'Studs' + j, xs.map(cx => dot(surf, cx, cy + .6, o + .2, .11)), 'silver', 2); });
      rows(F, [-3.9, -2.38, -.86].concat([.86, 2.38, 3.9]), [-5.9, -7.65, -9.4], 'F');
      rows(Bk, [-3.0, -1.5, 0, 1.5, 3.0], [-6.0, -7.75], 'B');
      add('EvclVestLamZip', [ribbon(trace(F, [[0, -5.1], [0, -7], [0, -9], [0, -11], [0, bot + .2]], .55), .26, .06)], 'silver', 2);
      add('EvclVestLamBinding', [across(F, -5.6, 5.6, bot + .2, .5, .4, .1), across(Bk, -5.4, 5.4, bot + .2, .5, .4, .1)], 'oliveDark', 2);
    }

    if (id === 'investigator') {
      const belt = -11.6;
      for (const s of [-1, 1]) { const n = s < 0 ? 'R' : 'L';
        add('EvclHarnessInvStrap' + n, [ribbon(shoulder(s * 3.7, [[-s * 4.4, belt], [-s * 2.0, -9.3], [0, -7.3], [s * 2.0, -5.3], [s * 3.5, -3.2], [s * 3.7, -1.7]], [[s * 3.7, -1.7], [s * 2.0, -4.2], [0, -6.6], [-s * 2.2, -9.1], [-s * 4.3, belt]], .2 + (s > 0 ? .1 : 0)), 1.5, .18)], 'graphite', 2);
        add('EvclHarnessInvPad' + n, [ribbon(shoulder(s * 3.7, [[s * 3.5, -3.6], [s * 3.7, -1.7]], [[s * 3.7, -1.7], [s * 2.8, -3.2]], .12), 2.1, .3)], 'black', 2);
        add('EvclHarnessInvSlide' + n, [frameBuckle(F, s * 3.45, -3.0, .75, 1.8, .9, -s * .5)], 'silver', 2);
        add('EvclHarnessInvSide' + n, [ribbon(sideStrap(s, belt, .2), 1.2, .18)], 'graphite', 2); }
      add('EvclHarnessInvBelt', [across(F, -5.0, 5.0, belt, .22, 1.2, .18), across(Bk, -5.0, 5.0, belt, .22, 1.2, .18)], 'graphite', 2);
      add('EvclHarnessInvCenter', [frameBuckle(F, 0, -7.3, .75, 2.0, 1.5)], 'silver', 2);
      add('EvclHarnessInvPatch', panel(Bk, rect(0, -6.6, 1.9, 1.9, .25), .62, .15, 6, 6), 'leather', 2);
      add('EvclHarnessInvRelease', [frameBuckle(Bk, 2.4, belt, .65, 1.3, 1.5)], 'silver', 2);
      /* lamp on the wearer's left strap, 1.2 by 1.8, off */
      add('EvclHarnessInvLampBody', panel(F, rect(3.0, -4.6, 1.6, 2.4, .35), .55, .7, 4, 4), 'black', 2);
      add('EvclHarnessInvLampLens', panel(F, rect(3.0, -4.6, 1.1, 1.5, .25), 1.26, .14, 4, 4), 'amberGlass', 2);
      add('EvclHarnessInvLampCaps', [panel(F, rect(3.0, -3.55, 1.7, .45, .1), 1.2, .22, 4, 2), panel(F, rect(3.0, -5.65, 1.7, .45, .1), 1.2, .22, 4, 2)].flat(), 'silver', 2);
      /* medical pouch on the wearer's right, 4 by 3 by 1.2, and a small one on the left */
      const pouch = (name, cx, cy, w, h, depth) => { add('EvclHarnessInvPouch' + name, panel(F, rect(cx, cy, w, h, .55), .4, depth, 8, 8), 'khakiDark', 2);
        add('EvclHarnessInvFlap' + name, panel(F, rect(cx, cy + h / 2 - .6, w + .15, 1.2, .3), depth + .4, .18, 8, 4), 'khaki', 2);
        add('EvclHarnessInvTab' + name, panel(F, rect(cx, cy + h / 2 - 1.1, .6, 1.1, .1), depth + .58, .1, 3, 4), 'leather', 2);
        add('EvclHarnessInvSnap' + name, [dot(F, cx, cy + h / 2 - 1.35, depth + .74, .17)], 'silver', 2); };
      pouch('Med', -4.0, belt + .2, 4.0, 3.0, 1.2); pouch('Side', 4.3, belt, 2.2, 2.8, .9);
    }

    /* ---- group 7 ---- */
    /* shoulder straps over to the front and down the ribs */
    const packStraps = (s, width, low) => ribbon(shoulder(s * 3.7, [[s * 4.6, low], [s * 4.1, -8.4], [s * 3.8, -5], [s * 3.7, -1.8]], [[s * 3.7, -1.8], [s * 3.4, -3.6], [s * 2.8, -5.4]], .34), width, .28);
    /* the flat of the back a pack rests against */
    const backPlane = (top, bot, w) => { let z = 1e9; for (let i = 0; i <= 8; i++) for (let j = 0; j <= 10; j++) z = Math.min(z, zb(lerp(-w / 2, w / 2, i / 8) * u, lerp(sy + bot * u, sy + top * u, j / 10), 0)); return z; };
    const block = (x, y, z, w, h, d, c, bevel = .12) => plate(oct(w, h, c), d, [x * u, y, z], 0, bevel);

    if (id === 'stabilizer') {
      for (const s of [-1, 1]) { const n = s < 0 ? 'R' : 'L';
        add('EvclHarnessStabStrap' + n, [ribbon(shoulder(s * 3.8, [[-s * 4.6, -11.2], [-s * 2.2, -9.6], [0, -8.0], [s * 2.2, -5.6], [s * 3.6, -3.2], [s * 3.8, -1.7]], [[s * 3.8, -1.7], [s * 2.1, -4.4], [0, -6.6], [-s * 2.2, -9.0], [-s * 4.5, -11.2]], .2 + (s > 0 ? .1 : 0)), 1.5, .2)], 'graphite', 2);
        add('EvclHarnessStabPad' + n, [ribbon(shoulder(s * 3.8, [[s * 3.6, -3.8], [s * 3.8, -1.7]], [[s * 3.8, -1.7], [s * 2.9, -3.2]], .1), 2.2, .32)], 'black', 2);
        add('EvclHarnessStabSlide' + n, [frameBuckle(F, s * 3.5, -3.0, .85, 1.8, .9, -s * .5), frameBuckle(Bk, s * 3.0, -3.6, .75, 1.8, .9, s * .6)], 'silver', 2);
        add('EvclHarnessStabSide' + n, [ribbon(sideStrap(s, -11.2, .2), 1.5, .2)], 'graphite', 2); }
      add('EvclHarnessStabBand', [across(F, -5.2, 5.2, -11.2, .24, 1.5, .2), across(Bk, -5.2, 5.2, -11.2, .24, 1.4, .2)], 'graphite', 2);
      add('EvclHarnessStabClasp', [frameBuckle(F, -3.7, -11.2, .75, 1.8, 1.7)], 'silver', 2);
      add('EvclHarnessStabRear', panel(Bk, rect(0, -6.8, 3.0, 5.0, .7), .55, .25, 8, 10), 'charcoal', 2);
      add('EvclHarnessStabRearSlots', [-1, 0, 1].flatMap(i => panel(Bk, rect(0, -6.8 + i * 1.1, 1.7, .45, .1), .82, .08, 4, 2)), 'black', 2);
      /* the shielded cassette on the wearer's left, 4.5 by 3.5 and 1.0 deep */
      const cx = 2.9, cy = -7.8;
      add('EvclHarnessStabCase', panel(F, [[cx - 1.9, cy + 1.75], [cx + 2.25, cy + 1.75], [cx + 2.25, cy - .8], [cx + 1.3, cy - 1.75], [cx - 2.25, cy - 1.75], [cx - 2.25, cy + 1.0]], .42, .85, 10, 10), 'charcoal', 2);
      add('EvclHarnessStabRibs', [.95, .05, -.85].map(d => ribbon(trace(F, [[cx - 2.05, cy + d], [cx - .9, cy + d], [cx + .35, cy + d]], 1.34), .55, .28)), 'silver', 2);
      add('EvclHarnessStabGuard', [ribbon(trace(F, [[cx - .5, cy + 1.6], [cx + 1.4, cy + 1.55], [cx + 1.75, cy + .9], [cx + 1.0, cy - .2], [cx + .9, cy - 1.5]], 1.45), .6, .24)], 'silverPaint', 2);
      add('EvclHarnessStabStatus', [1.45, 1.95].flatMap(x => panel(F, rect(cx + x - .25, cy - .9, .25, .55, .05), 1.3, .1, 2, 3)), 'lime', 2);
      add('EvclHarnessStabScrews', [[-1.9, 1.35], [1.9, 1.35], [1.0, -1.35], [-1.9, -1.35]].map(([x, y]) => dot(F, cx + x, cy + y, 1.34, .13)), 'silver', 2);
    }

    if (id === 'medharness') {
      const belt = -11.4;
      for (const s of [-1, 1]) { const n = s < 0 ? 'R' : 'L';
        add('EvclHarnessMedWeb' + n, [ribbon(shoulder(s * 3.6, [[s * 3.4, belt], [s * 3.5, -8], [s * 3.6, -4.5], [s * 3.6, -1.8]], [[s * 3.6, -1.8], [s * 2.4, -4.0], [.0 + s * .5, -6.6], [-s * 1.6, -9.0], [-s * 2.8, belt]], .22 + (s > 0 ? .08 : 0)), 1.8, .2)], 'cream', 2);
        add('EvclHarnessMedUnder' + n, [ribbon(shoulder(s * 3.6, [[s * 3.5, -4.4], [s * 3.6, -1.8]], [[s * 3.6, -1.8], [s * 2.6, -3.6]], .08), 2.3, .12)], 'sage', 2);
        add('EvclHarnessMedSlide' + n, [frameBuckle(F, s * 3.55, -3.4, .72, 2.0, 1.1, -s * .1)], 'silver', 2);
        add('EvclHarnessMedRing' + n, [frameBuckle(F, s * 4.7, -6.2, .72, 1.0, 1.0)], 'silver', 2);
        add('EvclHarnessMedSide' + n, [ribbon(sideStrap(s, belt, .2), 1.5, .2)], 'cream', 2);
        add('EvclHarnessMedPouch' + n, panel(F, rect(s * 4.45, belt - .2, 2.5, 3.0, .5), .45, 1.1, 8, 8), 'sage', 2);
        add('EvclHarnessMedPouchFlap' + n, panel(F, rect(s * 4.45, belt + .75, 2.6, 1.15, .3), 1.55, .18, 8, 4), 'sageDark', 2);
        add('EvclHarnessMedPouchSnap' + n, [dot(F, s * 4.45, belt + .4, 1.8, .18)], 'silver', 2);
        add('EvclHarnessMedLoop' + n, [ribbon(trace(Bk, [[s * 4.0, belt - .5], [s * 4.3, belt - 1.6], [s * 3.6, belt - 1.8], [s * 3.1, belt - .9]], .35), .25, .2)], 'silver', 2); }
      add('EvclHarnessMedBand', [across(F, -4.8, 4.8, belt, .26, 1.5, .2), across(Bk, -5.0, 5.0, belt, .26, 1.5, .2)], 'cream', 2);
      add('EvclHarnessMedSternum', [across(F, -3.4, 3.4, -6.4, .45, .8, .15)], 'cream', 2);
      add('EvclHarnessMedClip', [frameBuckle(F, .3, -6.4, .75, 1.7, 1.2)], 'charcoal', 2);
      add('EvclHarnessMedPack', panel(F, rect(0, belt - .2, 4.5, 4.0, .7), .5, 1.5, 12, 12), 'rust', 2);
      add('EvclHarnessMedPackFlap', panel(F, rect(0, belt + .95, 4.7, 1.75, .4), 2.0, .2, 12, 6), 'rustDeep', 2);
      add('EvclHarnessMedPackClasps', [-1.2, 1.2].flatMap(x => [panel(F, rect(x, belt - .15, .65, 1.2, .1), 2.22, .14, 3, 4)].flat()), 'silver', 2);
      add('EvclHarnessMedPanel', panel(Bk, [[-2.0, -5.0], [2.0, -5.0], [1.1, -10.8], [-1.1, -10.8]], .12, .12), 'sage', 2);
      add('EvclHarnessMedHandle', [ribbon(trace(Bk, [[-1.75, -5.4], [-1.45, -4.55], [0, -4.3], [1.45, -4.55], [1.75, -5.4]], .85), .9, .22)], 'cream', 2);
    }

    if (id === 'powerpack') {
      const bot = nb + 3.0, top = bot + 15, mid = sy + (bot + 7.5) * u, face = backPlane(top, bot, 12) - .6 * u, zc = face - 2.5 * u, rear = face - 5 * u;
      add('PackEvclPowerBody', [block(0, mid, zc, 11.2, 15, 4.4, 2.0, .5)], 'slateDark', 2);
      add('PackEvclPowerFrame', [block(0, mid, zc, 12, 13.2, 2.2, 1.6, .3)], 'charcoal', 2);
      add('PackEvclPowerLid', [block(0, mid + .4 * u, rear - .1 * u, 6, 7, .8, .9, .2)], 'charcoal', 2);
      const fins = [];
      for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) fins.push(block(s * (3.55 + i * .42), mid - .2 * u, rear - .25 * u, .24, 9.0 - (i === 4 ? 1.2 : 0), .9, .08, .06));
        for (let i = 0; i < 6; i++) fins.push(block(s * 6.05, mid + (3.6 - i * 1.4) * u, zc, .45, .6, 3.4, .1, .08)); }
      for (let i = 0; i < 9; i++) fins.push(block(-2.6 + i * .65, mid - 5.2 * u, rear - .25 * u, .34, 3.0, .9, .1, .07));
      add('PackEvclPowerFins', fins, 'silverPaint', 2);
      add('PackEvclPowerWindowFrame', [block(0, mid + 5.6 * u, rear - .2 * u, 3.0, 1.9, .7, .45, .15)], 'silverPaint', 2);
      add('PackEvclPowerWindow', [block(0, mid + 5.6 * u, rear - .52 * u, 2.0, 1.0, .25, .25, .06)], 'amberGlass', 2);
      add('PackEvclPowerCoils', [-.55, 0, .55].map(x => block(x, mid + 5.6 * u, rear - .68 * u, .16, .8, .1, .03, .02)), 'ochrePaint', 2);
      add('PackEvclPowerLidPins', [[-2.4, 3.3], [2.4, 3.3], [-2.4, -2.5], [2.4, -2.5]].map(([x, y]) => rivet([x * u, mid + y * u, rear - .55 * u], .22)), 'silverPaint', 2);
      add('PackEvclPowerHandle', [can([-1.6 * u, mid + 8.3 * u, zc], [1.6 * u, mid + 8.3 * u, zc], .3, 12), can([-1.6 * u, mid + 7.3 * u, zc], [-1.6 * u, mid + 8.45 * u, zc], .28, 12), can([1.6 * u, mid + 7.3 * u, zc], [1.6 * u, mid + 8.45 * u, zc], .28, 12)], 'charcoal', 2);
      for (const s of [-1, 1]) { const n = s < 0 ? 'R' : 'L';
        add('PackHarnessEvclPower' + n, [packStraps(s, 2.2, -11.2), ribbon(sideStrap(s, -11.2, .25), 1.1, .18)], 'black', 2);
        add('PackHarnessEvclPowerSlide' + n, [frameBuckle(F, s * 3.75, -4.2, .9, 2.4, 1.0), frameBuckle(F, s * 4.35, -9.8, .9, 2.2, 1.5, s * .15)], 'ochre', 2); }
      add('PackHarnessEvclPowerSternum', [across(F, -3.6, 3.6, -7.0, .5, .8, .15)], 'black', 2);
      add('PackHarnessEvclPowerClip', [frameBuckle(F, 0, -7.0, .8, 1.3, 1.2)], 'ochre', 2);
    }

    if (id === 'samplepack') {
      const bot = nb + 2.2, top = bot + 15, mid = sy + (bot + 7.5) * u, face = backPlane(top, bot, 12) - .6 * u, zc = face - 2.25 * u, rear = face - 4.5 * u;
      add('PackEvclSampleBody', [block(0, mid, zc, 12, 15, 4.5, 2.2, .7)], 'slateDark', 2);
      add('PackEvclSampleShields', [-1, 1].map(s => block(s * 4.1, mid - .4 * u, rear - .08 * u, 3.0, 10, .45, .7, .15)), 'silverPaint', 2);
      const glass = [], caps = [], bands = [];
      for (const s of [-1, 1]) { const x = s * 4.1 * u, z = rear - 1.45 * u, y0 = mid - 4.65 * u, y1 = mid + 3.85 * u;
        glass.push(can([x, y0 + .9 * u, z], [x, y1 - .9 * u, z], 1.05));
        caps.push(can([x, y0, z], [x, y0 + 1.0 * u, z], 1.2), can([x, y1 - 1.0 * u, z], [x, y1, z], 1.2), can([x, y1, z], [x, y1 + .35 * u, z], .7));
        for (const y of [y0 + 2.6 * u, y1 - 2.6 * u]) bands.push(can([x, y - .3 * u, z], [x, y + .3 * u, z], 1.14)); }
      add('PackEvclSampleGlass', glass, 'amberGlass', 2);
      add('PackEvclSampleCaps', caps, 'silver', 2);
      add('PackEvclSampleBands', bands, 'khaki', 2);
      add('PackEvclSampleFlap', [block(0, mid + .2 * u, rear - .2 * u, 5, 8, .75, .9, .25)], 'sand', 2);
      add('PackEvclSampleLid', [block(0, mid + 6.3 * u, zc - .1 * u, 10.4, 3.0, 5.2, .9, .35)], 'sand', 2);
      add('PackEvclSampleBase', [block(0, mid - 6.4 * u, zc - .1 * u, 11.4, 2.2, 5.0, .7, .35)], 'khaki', 2);
      add('PackEvclSampleSnaps', [[-3.2, 5.6], [3.2, 5.6], [-1.5, -2.9], [1.5, -2.9]].map(([x, y]) => rivet([x * u, mid + y * u, rear - (Math.abs(y) > 5 ? .95 : .65) * u], .42)), 'silver', 2);
      add('PackEvclSampleHandle', [can([-1.5 * u, mid + 8.5 * u, zc], [1.5 * u, mid + 8.5 * u, zc], .3, 12), can([-1.5 * u, mid + 7.4 * u, zc], [-1.5 * u, mid + 8.65 * u, zc], .28, 12), can([1.5 * u, mid + 7.4 * u, zc], [1.5 * u, mid + 8.65 * u, zc], .28, 12)], 'charcoal', 2);
      const belt = nb + 1.6;
      for (const s of [-1, 1]) { const n = s < 0 ? 'R' : 'L';
        add('PackHarnessEvclSample' + n, [packStraps(s, 2.0, -10.6)], 'khakiStrap', 2);
        add('PackHarnessEvclSampleLower' + n, [ribbon(sideStrap(s, -10.6, .25), 1.1, .18)], 'black', 2);
        add('PackHarnessEvclSampleSlide' + n, [frameBuckle(F, s * 3.75, -4.4, .9, 2.2, 1.0), frameBuckle(F, s * 4.3, -9.2, .9, 2.0, 1.2, s * .15)], 'ochre', 2);
        add('PackHarnessEvclSampleBelt' + n, [ribbon(sideStrap(s, belt, .3), 1.8, .35)], 'khakiStrap', 2); }
      add('PackHarnessEvclSampleBeltFront', [across(F, -5.0, 5.0, belt, .3, 1.8, .3)], 'black', 2);
      add('PackHarnessEvclSampleBuckle', [frameBuckle(F, 0, belt, 1.0, 1.9, 1.5)], 'ochre', 2);
      add('PackHarnessEvclSampleSternum', [across(F, -3.6, 3.6, -6.8, .5, .8, .15)], 'black', 2);
      add('PackHarnessEvclSampleClip', [frameBuckle(F, 0, -6.8, .8, 1.3, 1.2)], 'ochre', 2);
    }

    /* ---- group 8 ---- */
    /* brown web straps, sternum strap and waist belt shared by the frame rigs */
    const rigStraps = (tag, waistBelt = true, width = 1.8) => {
      for (const s of [-1, 1]) { const n = s < 0 ? 'R' : 'L';
        add('PackHarnessEvcl' + tag + n, [packStraps(s, width, -10.6), ribbon(sideStrap(s, -10.6, .25), 1.1, .18)], 'leather', 2);
        add('PackHarnessEvcl' + tag + 'Slide' + n, [frameBuckle(F, s * 3.75, -3.8, .9, width + .3, 1.0), frameBuckle(F, s * 4.3, -9.4, .9, width + .2, 1.2, s * .15)], 'tan', 2);
        if (waistBelt) add('PackHarnessEvcl' + tag + 'Belt' + n, [ribbon(sideStrap(s, nb + 1.5, .3), 1.5, .25)], 'leather', 2); }
      add('PackHarnessEvcl' + tag + 'Sternum', [across(F, -3.6, 3.6, -6.8, .5, .9, .15)], 'leather', 2);
      add('PackHarnessEvcl' + tag + 'Clip', [frameBuckle(F, 0, -6.8, .8, 1.3, 1.2)], 'tan', 2);
      if (waistBelt) { add('PackHarnessEvcl' + tag + 'BeltFront', [across(F, -5.0, 5.0, nb + 1.5, .3, 1.5, .25)], 'leather', 2);
        add('PackHarnessEvcl' + tag + 'Buckle', [frameBuckle(F, 0, nb + 1.5, .95, 1.8, 1.5)], 'tan', 2); } };
    const tube = (pts, r, seg = 40, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V3(...p)), closed), seg, r * u, 10, closed);

    if (id === 'surveyrig') {
      const py = nb + 9, mid = sy + py * u, face = backPlane(py + 5, py - 7, 12) - .6 * u, zc = face - 1.0 * u, rear = face - 2.0 * u;
      const Y = d => mid + d * u;
      add('PackEvclSurveyPlate', [block(0, mid, zc, 12, 10, 2.0, 1.6, .35), block(0, Y(5.2), zc, 5.5, 1.6, 1.6, .5, .2), block(0, Y(-5.6), zc, 8.5, 2.2, 1.6, .7, .3)], 'charcoal', 2);
      for (const s of [-1, 1]) { const n = s < 0 ? 'R' : 'L', x = s * 4.0 * u, z = rear - 1.5 * u;
        add('PackEvclSurveyDrum' + n, [can([x - .9 * u, Y(.6), z], [x + .9 * u, Y(.6), z], 2.1, 32)], 'sage', 2);
        add('PackEvclSurveyGuard' + n, [plate(oct(2.3, 1.1, .3), .5, [x, Y(3.0), z], 0, .1), plate(oct(2.3, 1.1, .3), .5, [x, Y(-1.8), z], 0, .1)], 'sageDark', 2);
        add('PackEvclSurveyHub' + n, [can([x + s * .9 * u, Y(.6), z], [x + s * 1.15 * u, Y(.6), z], 1.3), can([x + s * 1.15 * u, Y(.6), z], [x + s * 1.35 * u, Y(.6), z], .5)], 'silver', 2);
        add('PackEvclSurveyPort' + n, [can([x, Y(3.4), z], [x, Y(4.2), z], .55)], 'silverPaint', 2);
        const cx = s * 3.5 * u, cz2 = rear - .95 * u;
        add('PackEvclSurveyCell' + n, [can([cx, Y(-7.0), cz2], [cx, Y(-2.6), cz2], 1.0)], 'sand', 2);
        add('PackEvclSurveyCellCap' + n, [-7.0, -5.9, -3.7, -2.6].map(y => can([cx, Y(y - .22), cz2], [cx, Y(y + .22), cz2], 1.1)).concat(can([cx, Y(-2.6), cz2], [cx, Y(-2.0), cz2], .5)), 'silver', 2); }
      add('PackEvclSurveyBox', [block(0, Y(3.0), rear - .4 * u, 2.2, 2.4, .8, .4, .15)], 'slateDark', 2);
      const loop = (w, h, cy, o) => tube(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 2 * Math.PI; return [Math.cos(a) * w * u, Y(cy + Math.sin(a) * h), rear - o * u]; }), .24, 48, true);
      add('PackEvclSurveyCable', [loop(1.1, 4.2, -3.0, .3), loop(.7, 3.7, -3.2, .55), loop(1.45, 3.6, -2.6, .15)], 'black', 2);
      add('PackEvclSurveyClip', [block(0, Y(-3.4), rear - .75 * u, 3.4, .9, .5, .15, .08)], 'khaki', 2);
      rigStraps('Survey');
    }

    if (id === 'glider') {
      const top = .4, bot = top - 19, mid = sy + (top - 9.5) * u, face = backPlane(top, nb + 1, 11) - .6 * u, zc = face - .9 * u, rear = face - 1.8 * u, Y = d => mid + d * u;
      add('PackEvclGliderBase', [plate([[-4.6, -9.5], [4.6, -9.5], [5.6, -7.5], [5.0, 7.8], [3.4, 9.5], [-3.4, 9.5], [-5.0, 7.8], [-5.6, -7.5]], 1.8, [0, mid, zc], 0, .35)], 'charcoal', 2);
      add('PackEvclGliderSpine', [block(0, Y(-.3), rear - .45 * u, 3.6, 16.5, 1.2, 1.0, .3)], 'slateDark', 2);
      add('PackEvclGliderSpineCap', [block(0, Y(4.5), rear - 1.15 * u, 1.0, 4.0, .4, .3, .1), block(0, Y(-6.8), rear - 1.15 * u, 2.2, 2.0, .4, .35, .1)], 'slate', 2);
      for (const s of [-1, 1]) { const n = s < 0 ? 'R' : 'L';
        const blade = (poly, o) => plate((s > 0 ? poly : poly.map(([x, y]) => [-x, y]).reverse()), .28, [0, mid, rear - o * u], 0, .08);
        add('PackEvclGliderFinLow' + n, [blade([[5.0, 7.6], [7.0, 2.0], [6.6, -6.6], [4.8, -8.2], [3.4, -4.0]], .2)], 'silverPaint', 2);
        add('PackEvclGliderFabric' + n, [blade([[2.6, 6.2], [4.2, 7.4], [6.2, -4.8], [5.2, -7.6], [2.4, -1.0]], .55)], 'sage', 2);
        add('PackEvclGliderFinMid' + n, [blade([[2.0, 7.8], [3.4, 8.6], [6.2, -1.0], [5.4, -5.6], [2.2, 2.2]], .9)], 'silverPaint', 2);
        add('PackEvclGliderRib' + n, [blade([[2.5, 7.0], [3.0, 7.4], [5.7, -2.0], [5.3, -2.6]], 1.2)], 'sageDark', 2);
        add('PackEvclGliderHinge' + n, [can([s * 4.4 * u, Y(-7.4), rear - .2 * u], [s * 4.4 * u, Y(-7.4), rear - 1.3 * u], .65), can([s * 4.4 * u, Y(-7.4), rear - 1.3 * u], [s * 4.4 * u, Y(-7.4), rear - 1.55 * u], .3)], 'silver', 2); }
      add('PackEvclGliderHandle', [tube([[-1.5 * u, Y(9.2), zc], [-1.2 * u, Y(10.3), zc], [1.2 * u, Y(10.3), zc], [1.5 * u, Y(9.2), zc]], .28, 24)], 'black', 2);
      rigStraps('Glider', true, 2.0);
    }

    if (id === 'manipulators') {
      const py = -8.0, mid = sy + py * u, face = backPlane(-1, -15, 10) - .6 * u, zc = face - 1.75 * u, rear = face - 3.5 * u, z = rear - .55 * u;
      add('PackEvclArmsPlate', [block(0, mid, zc, 10, 14, 3.5, 2.0, .45)], 'charcoal', 2);
      add('PackEvclArmsHatch', [block(0, mid - .8 * u, rear - .15 * u, 3.6, 8.4, .6, .6, .15), block(0, mid + 5.2 * u, rear - .15 * u, 3.0, 1.5, .6, .4, .12)], 'slateDark', 2);
      add('PackEvclArmsBolts', [[-3.8, 6.0], [3.8, 6.0], [-3.8, -5.6], [3.8, -5.6], [-1.2, 3.0], [1.2, 3.0], [-1.2, -4.4], [1.2, -4.4]].map(([x, y]) => rivet([x * u, mid + y * u, rear - .4 * u], .28)), 'silver', 2);
      add('PackEvclArmsVents', [-2.0, -3.0, -4.0].flatMap(y => [-1, 1].map(s => block(s * 3.2, mid + y * u, rear - .1 * u, 1.6, .4, .35, .1, .05))), 'black', 2);
      for (const s of [-1, 1]) { const n = s < 0 ? 'R' : 'L';
        const P = [[3.7, -4.6], [6.3, -7.6], [7.6, -4.4], [7.6, -1.5]].map(([x, y]) => [s * x * u, sy + y * u, z]);
        const link = (a, b, w, d) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), g = plate(oct(w, L / u, .35), d, [0, 0, 0], 0, .15); g.rotateZ(-Math.atan2(dx, dy)); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]); return g; };
        add('PackEvclArmsOuter' + n, [link(P[0], P[1], 2.3, 1.2), link(P[2], P[3], 1.9, 1.1)], 'rust', 2);
        add('PackEvclArmsInner' + n, [link(P[1], P[2], 1.7, .95)], 'slate', 2);
        add('PackEvclArmsCaps' + n, P.map(([x, y]) => can([x, y, z + .3 * u], [x, y, z - .75 * u], .7)).concat(P.map(([x, y]) => can([x, y, z - .75 * u], [x, y, z - .95 * u], .3))), 'silver', 2);
        add('PackEvclArmsMount' + n, [block(s * 4.3, sy - 4.6 * u, zc - .4 * u, 2.6, 2.4, 3.4, .6, .25)], 'slateDark', 2);
        /* closed clamp jaws above the shoulder */
        const jx = P[3][0], jy = P[3][1], jaw = d => plate([[d * .15, .5], [d * 1.0, .9], [d * 1.05, 2.3], [d * .12, 3.1], [d * .12, 2.5], [d * .6, 2.0], [d * .55, 1.2], [d * .12, .9]].slice(), .7, [jx, jy, z], 0, .1);
        add('PackEvclArmsWrist' + n, [block(jx / u, jy + .45 * u, z, 1.5, .9, 1.0, .25, .1)], 'charcoal', 2);
        add('PackEvclArmsJaw' + n, [jaw(1), jaw(-1)], 'silverPaint', 2); }
      rigStraps('Arms');
    }

    if (id === 'hydration') {
      const top = -2.6, mid = sy + (top - 5.5) * u, face = backPlane(top, top - 11, 8.5) - .6 * u, zc = face - 1.4 * u, rear = face - 2.8 * u, Y = d => mid + d * u;
      add('PackEvclHydroBody', [block(0, mid, zc, 8.5, 11, 2.8, 2.4, .7)], 'slateDark', 2);
      add('PackEvclHydroPanel', [block(0, Y(-.4), rear - .05 * u, 6.6, 7.4, .7, 1.6, .25)], 'teal', 2);
      add('PackEvclHydroLid', [block(0, Y(.4), rear - .5 * u, 4.6, 7.6, .55, 1.0, .2)], 'charcoal', 2);
      add('PackEvclHydroStrap', [block(0, Y(-.9), rear - .85 * u, 1.1, 8.0, .25, .2, .06)], 'khaki', 2);
      add('PackEvclHydroBuckle', [block(0, Y(-2.6), rear - 1.1 * u, 1.6, 1.3, .4, .3, .1)], 'silver', 2);
      add('PackEvclHydroCap', [can([-2.0 * u, Y(5.3), zc], [-2.0 * u, Y(6.4), zc], .6)], 'silverPaint', 2);
      add('PackEvclHydroHandle', [tube([[-1.3 * u, Y(5.3), zc], [-1.0 * u, Y(6.5), zc], [1.0 * u, Y(6.5), zc], [1.3 * u, Y(5.3), zc]], .25, 20)], 'charcoal', 2);
      /* the hose goes over the right shoulder and clips to the strap */
      const over = [[-2.0 * u, Y(6.3), zc], [-2.2 * u, sy - .9 * u, zb(-2.4 * u, sy - 1.6 * u, 1.1)], [-2.5 * u, sy + 1.0 * u, za - 1.0 * u], [-2.5 * u, sy + .7 * u, za + 1.5 * u], F(-2.4 * u, sy - 1.8 * u, .9), F(-2.5 * u, sy - 3.8 * u, .85), F(-3.2 * u, sy - 4.9 * u, 1.0)];
      add('PackHarnessEvclHydroHose', [tube(over, .34, 60)], 'black', 2);
      add('PackHarnessEvclHydroClip', [frameBuckle(F, -3.4, -4.9, 1.15, 1.5, .9)], 'silver', 2);
      rigStraps('Hydro', false, 1.4);
    }
  }

  if (id === 'neckwrap') {
    const nape = lerp(J[3].y, J[4].y, .5), low = J[3].y - .2 * u, mid = a => lerp(nape, low, Math.pow((1 + Math.cos(a)) / 2, 1.5));
    const N = 72, raw = Array.from({ length: N }, (_, i) => { const a = i / N * 2 * Math.PI; let r = 0; for (const t of [-.6, 0, .6]) r = Math.max(r, around(a, mid(a) + t * u, nz, .1 * H)); return r || 2.4 * u; });
    const rr = raw.map((_, i) => { let m = 0; for (let d = -4; d <= 4; d++) m += raw[(i + d + N) % N]; return Math.max(raw[i], m / 9) + .35 * u; });
    const rAt = a => { const x = ((a / (2 * Math.PI)) % 1 + 1) % 1 * N, i = x | 0; return lerp(rr[i % N], rr[(i + 1) % N], x - i); };
    /* v up the wrap, o out from the neck, both in inches */
    const pt = (a, v, o) => { const r = rAt(a) + o * u; return [Math.sin(a) * r, mid(a) + v * u, nz + Math.cos(a) * r]; };
    const gap = .3, sect = (a, th, g = 1) => pt(a, Math.sin(th) * .75 * g, .46 + Math.cos(th) * .52 * g);
    const roll = (a0, a1, grow, na) => sheet(na, 16, (s, q) => { const a = lerp(a0, a1, s), end = Math.min(1, Math.min(a - a0, a1 - a) / .14 + .35); return sect(a, q * 2 * Math.PI, grow * Math.sqrt(end)); });
    add('EvclNeckwrapPad', [roll(gap, 2 * Math.PI - gap, 1, 96)], 'sage', 3);
    add('EvclNeckwrapSeams', [1.25, 2.2, 3.14, 4.08, 5.03].map(a => sheet(2, 16, (s, q) => sect(a + (s - .5) * .05, q * 2 * Math.PI, 1.05))), 'sageDark', 3);
    add('EvclNeckwrapInsert', [sheet(14, 4, (s, q) => { const a = lerp(.42, 1.3, s); return pt(a, (q - .5) * .8, 1.02); })], 'teal', 3);
    add('EvclNeckwrapClasp', [-1, 1].map(s => { const p = pt(s * .37, 0, 1.06); return plate(oct(.75, 1.0, .15), .25, p, s * .37, .06); }), 'silver', 3);
    add('EvclNeckwrapTab', [sheet(10, 2, (s, q) => pt(lerp(-.34, .34, s), (q - .5) * .4, 1.1 - .1 * Math.sin(s * Math.PI)))], 'charcoal', 3);
  }

  if (id === 'ridgewrist') {
    for (const left of [true, false]) { const A = forearm(left), bone = A.bi, n = left ? 'L' : 'R', t1 = 1 - A.dt(.3), t0 = t1 - A.dt(3.2), mid = (t0 + t1) / 2;
      add('EvclWristGuardCuff' + n, sleeve(A, t0, t1, .02, .14), 'graphite', bone);
      const G = A.frame(mid, 0, .42);
      add('EvclWristGuardPlate' + n, [G.box(oct(1.8, 3.0, .45), .28, 0, 0, 0, .12)], 'charcoal', bone);
      add('EvclWristGuardRidge' + n, [G.box(oct(.5, 2.5, .2), .14, 0, 0, .18, .06)], 'graphite', bone);
      add('EvclWristGuardPins' + n, [[-.6, 1.15], [.6, 1.15], [-.6, -1.15], [.6, -1.15]].map(([x, y]) => G.dot(x, y, .2, .12)), 'silver', bone);
      add('EvclWristGuardStraps' + n, [t0 + A.dt(.55), t1 - A.dt(.55)].flatMap(q => A.band(q, .45, .2)), 'khakiStrap', bone);
      add('EvclWristGuardBuckles' + n, [t0 + A.dt(.55), t1 - A.dt(.55)].flatMap(q => buckle(A.frame(q, Math.PI, .4), .6, .65)), 'silver', bone); }
  }

  if (id === 'quietboots') {
    for (let i = parts.length - 1; i >= 0; i--) if (parts[i].name === 'BootReflective') parts.splice(i, 1);
    const shoeParts = parts.filter(p => /^(Shoe|Boot)/.test(p.name || '') && p.geo);
    for (const s of [1, -1]) { const fb = s > 0 ? 15 : 18, sb = fb - 1, a0 = J[fb], n = s > 0 ? 'L' : 'R', ray = new THREE.Raycaster();
      const mine = shoeParts.filter(p => { p.geo.computeBoundingBox(); return (p.geo.boundingBox.min.x + p.geo.boundingBox.max.x) * s > 0; }).map(p => new THREE.Mesh(p.geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })));
      const box = new THREE.Box3(); mine.forEach(m => box.union(m.geometry.boundingBox));
      const rim = new THREE.Box3(); shoeParts.filter(p => /^(ShoeCollar|ShoeShaft)/.test(p.name)).forEach(p => { p.geo.computeBoundingBox(); rim.union(p.geo.boundingBox); });
      const top = rim.isEmpty() ? box.max.y : rim.max.y, tip = box.max.z;
      /* a point standing off the boot at a height and an angle round the ankle (0 is the front) */
      const round = (a, y, o = 0) => { const dir = V3(Math.sin(a), 0, Math.cos(a)), c = V3(a0.x, y, a0.z); ray.set(c.clone().addScaledVector(dir, 3.6 * u), dir.clone().negate()); const h = ray.intersectObjects(mine, false)[0]; const r = h ? 3.6 * u - h.distance : 2.0 * u; return [a0.x + dir.x * (r + o * u), y, a0.z + dir.z * (r + o * u)]; };
      const down = (x, z, o = 0) => { ray.set(V3(x, top + 3 * u, z), V3(0, -1, 0)); const h = ray.intersectObjects(mine, false)[0]; return [x, (h ? h.point.y : box.min.y + u) + o * u, z]; };
      const flat = (pts, width, thick, outOf) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), N = pts.length * 5, pos = [], idx = [];
        for (let i = 0; i <= N; i++) { const t = i / N, p = c.getPoint(t), tan = c.getTangent(t).normalize(), out = outOf(p); out.addScaledVector(tan, -out.dot(tan)).normalize(); const w = tan.clone().cross(out).normalize();
          for (const [a, b] of [[-1, 0], [-1, 1], [1, 1], [1, 0]]) { const q = p.clone().addScaledVector(w, a * width * u / 2).addScaledVector(out, b * thick * u); pos.push(q.x, q.y, q.z); } }
        for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a = i * 4 + j, b = i * 4 + (j + 1) % 4; idx.push(a, b, a + 4, b, b + 4, a + 4); }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
      const fromAxis = p => V3(p.x - a0.x, 0, p.z - a0.z).normalize(), upward = () => V3(0, 1, 0);
      const hoop = (y, w, a1 = -Math.PI, a2 = Math.PI, rise = 0, o = .08) => flat(Array.from({ length: 29 }, (_, i) => { const t = i / 28, a = lerp(a1, a2, t); return round(a, y + rise * (t - .5), o); }), w, .16, fromAxis);
      /* three laced cross bands: two crossing over the instep and one round the ankle */
      add('EvclBootCross' + n, [hoop(a0.y + 1.5 * u, .65, -1.9, 1.9, 1.7 * u, .1), hoop(a0.y + 1.5 * u, .65, -1.9, 1.9, -1.7 * u, .24)], 'sageDark', sb);
      add('EvclBootAnkle' + n, [hoop(a0.y + 2.9 * u, .7)], 'sageDark', sb);
      add('EvclBootBuckle' + n, [(() => { const p = round(s * 1.25, a0.y + 2.9 * u, .3), g = plate(oct(.9, .85, .15), .18, [0, 0, 0], 0, .05, 0, [oct(.48, .42, .06).reverse()]); g.rotateY(s * 1.25); g.translate(...p); return g; })()], 'ochre', sb);
      add('EvclBootCuff' + n, [hoop(top - .75 * u, .5, -Math.PI, Math.PI, 0, .03)], 'sageDark', sb);
      add('EvclBootTab' + n, [flat([round(Math.PI, top - 1.1 * u, .15), round(Math.PI, top - .2 * u, .25), round(Math.PI, top + .7 * u, .35), round(Math.PI, top + .5 * u, .05), round(Math.PI, top - .4 * u, .05)], .7, .14, () => V3(0, 0, -1))], 'khaki', sb);
      const zt = tip - 1.5 * u, zg = tip - 3.0 * u, line = (z, w, o) => [-1.7, -.9, 0, .9, 1.7].map(x => down(a0.x + x * u * w, z, o));
      add('EvclBootToeSeam' + n, [flat(line(zt, 1, .04), .22, .08, upward)], 'khaki', fb);
      add('EvclBootGroove' + n, [flat(line(zg, 1.05, .03), .18, .06, upward)], 'black', fb);
    }
  }

  /* ---- groups 9 and 10: hardware and shells over the suits ---- */
  if (['longcoat', 'impactsuit', 'liner', 'foldsuit', 'foldshells', 'orbital', 'civicjacket', 'civicshirt', 'civictrousers'].includes(id)) {
    const za = (J[2].z + J[3].z) / 2, ray = new THREE.Raycaster();
    const cloth = [...skin, ...parts.filter(p => /^(Top|Bottom)/.test(p.name || '') && p.geo).map(p => new THREE.Mesh(p.geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })))];
    const sy = J[6].y + 2 * u, waist = J[0].y + 1.3 * u;
    const hit = (x, y, side) => { ray.set(V3(x, y, za + side * .4 * H), V3(0, 0, -side)); const h = ray.intersectObjects(cloth, false)[0]; return h ? h.point.z : za + side * 4 * u; };
    /* a point on the front (side 1) or back of the clothing: x and y in inches, y from the shoulders */
    const on = (side, x, y, o = 0) => [x * u, sy + y * u, hit(x * u, sy + y * u, side) + side * o * u];
    /* a flat piece standing clear of the highest cloth under it */
    const flat = (side, x, y, w, h, d, o = 0, c) => { let z = null; for (const i of [-.45, 0, .45]) for (const j of [-.45, 0, .45]) { const v = hit((x + i * w) * u, sy + (y + j * h) * u, side); if (z === null || v * side > z * side) z = v; }
      return plate(oct(w, h, c ?? Math.min(w, h) * .2), d, [x * u, sy + y * u, z + side * (d / 2 + o) * u], side > 0 ? 0 : Math.PI, Math.min(.1, d * .3)); };
    const dot = (side, x, y, o = .1, r = .16) => rivet(on(side, x, y, o), r);
    /* a soft pad that follows the cloth, from an outline given as left and right edges at top and bottom */
    const pad = (side, x, y, w, h, o, t, taper = 0) => { const P = (s, q, d) => on(side, x + (s - .5) * w * (1 - taper * (1 - q)), y + (q - .5) * h, d);
      return [sheet(10, 10, (s, q) => P(s, q, o + t), side < 0), sheet(10, 1, (s, q) => P(s, 0, o + q * t)), sheet(10, 1, (s, q) => P(s, 1, o + q * t)), sheet(10, 1, (s, q) => P(0, s, o + q * t)), sheet(10, 1, (s, q) => P(1, s, o + q * t))]; };
    /* a belt round the clothing */
    const beltRound = (y, h, o, t, paint) => { const N = 72, raw = Array.from({ length: N }, (_, i) => { const a = i / N * 2 * Math.PI; let r = 0; for (const d of [-h / 2, 0, h / 2]) { const yy = y + d * u; ray.set(V3(Math.sin(a) * 14 * u, yy, za + Math.cos(a) * 14 * u), V3(-Math.sin(a), 0, -Math.cos(a))); const q = ray.intersectObjects(cloth, false)[0]; if (q) r = Math.max(r, 14 * u - q.distance); } return r || 6 * u; });
      const env = raw.map((v, i) => Math.max(v, (raw[(i + N - 2) % N] + raw[(i + N - 1) % N] + v + raw[(i + 1) % N] + raw[(i + 2) % N]) / 5));
      const rAt = a => { const x = ((a / (2 * Math.PI)) % 1 + 1) % 1 * N, i = x | 0; return lerp(env[i % N], env[(i + 1) % N], x - i); };
      const pt = (a, v, d) => { const r = rAt(a) + d * u; return [Math.sin(a) * r, y + v * u, za + Math.cos(a) * r]; };
      return [sheet(72, 1, (s, q) => pt(s * 2 * Math.PI, (q - .5) * h, o + t)), sheet(72, 1, (s, q) => pt(s * 2 * Math.PI, -h / 2, o + q * t), true), sheet(72, 1, (s, q) => pt(s * 2 * Math.PI, h / 2, o + (1 - q) * t), true)]; };
    const wy = (waist - sy) / u;

    if (id === 'longcoat') {
      for (const s of [1, -1]) { const n = s > 0 ? 'L' : 'R';
        /* broad sand lapels and a tall collar leaf */
        const L = [[s * 1.0, -.3], [s * 4.4, -1.6], [s * 3.1, -3.2], [s * 3.7, -3.7], [s * .5, -9.6]];
        const lap = sheet(12, 12, (a, b) => { const y = lerp(-.3, -9.6, b), xo = y > -1.6 ? lerp(1.0, 4.4, (-.3 - y) / 1.3) : y > -3.2 ? lerp(4.4, 3.1, (-1.6 - y) / 1.6) : y > -3.7 ? lerp(3.1, 3.7, (-3.2 - y) / .5) : lerp(3.7, .5, (-3.7 - y) / 5.9), xi = lerp(.55, .2, b); return on(1, s * lerp(xi, Math.max(xi + .2, xo), a), y, .62 - .14 * a); }, s < 0);
        add('EvclCoatLapel' + n, [lap], 'khaki', 2);
        add('EvclCoatClosure' + n, [flat(1, s * .9, -10.6 - (s < 0 ? 2.2 : 0), 1.9, .9, .25, .1)], 'ochre', 2);
        add('EvclCoatPocketFlap' + n, [...pad(1, s * 3.8, wy - 2.0, 4.2, 1.7, .08, .24), ...pad(1, s * 3.6, wy + 3.8, 3.4, .5, .08, .18)], 'slateDark', 1);
        add('EvclCoatPocketSnap' + n, [dot(1, s * 3.8, wy - 2.4, .36, .22)], 'silver', 1); }
      add('EvclCoatClosureSnaps', [dot(1, 1.5, -10.6, .45), dot(1, -1.5, -12.8, .45), dot(1, .3, -10.6, .45), dot(1, -.3, -12.8, .45)], 'silver', 2);
      /* standing collar round the back and sides of the neck */
      const cy = J[3].y, rr = a => Math.max(around(a, cy, nz, .1 * H) || 2.4 * u, around(a, cy + .8 * u, nz, .1 * H) || 0) + .45 * u;
      const col = (s, q, d) => { const a = lerp(.75, 2 * Math.PI - .75, s), r = rr(a) + (q * .55 + d) * u; return [Math.sin(a) * r, cy - .5 * u + q * 1.8 * u - .5 * u * Math.max(0, Math.cos(a)), nz + Math.cos(a) * r]; };
      add('EvclCoatCollar', [sheet(48, 4, (s, q) => col(s, q, .2), true), sheet(48, 4, (s, q) => col(s, q, 0)), sheet(48, 1, (s, q) => col(s, 1, q * .2), true)], 'khaki', 3);
    }

    if (id === 'impactsuit') {
      add('EvclImpactCellFrame', [flat(1, 0, -5.4, 2.9, 2.6, .35, .05, .7)], 'slateDark', 2);
      add('EvclImpactCells', [flat(1, 0, -4.85, 1.9, .65, .25, .42), flat(1, 0, -5.65, 1.5, .55, .25, .42), flat(1, 0, -6.35, 1.0, .4, .25, .42)], 'lime', 2);
      for (const s of [1, -1]) add('EvclImpactHipCell' + (s > 0 ? 'L' : 'R'), [flat(1, s * 4.6, wy - 3.2, .75, .5, .22, .05), flat(1, s * 4.6, wy - 4.0, .75, .5, .22, .05)], 'lime', s > 0 ? 13 : 16);
      add('EvclImpactCollar', beltRound(J[3].y - .1 * u, .9, -3.2, .18, 'charcoal').filter(() => false), 'charcoal', 3);
      add('EvclImpactZip', [flat(1, 0, -2.2, .35, 2.4, .2, .05), flat(1, 0, -3.3, .6, .5, .3, .08)], 'silver', 2);
      add('EvclImpactHipFlex', beltRound(waist - .2 * u, 1.3, .05, .22), 'rustDeep', 0);
      add('EvclImpactBelt', [flat(1, 0, wy - .2, 2.2, 1.5, .4, .25)], 'slate', 0);
    }

    if (id === 'liner') {
      add('EvclLinerSeal', [flat(1, 0, -1.6, .45, 1.0, .2, .05)], 'silver', 2);
      add('EvclLinerClosure', [pad(-1, 0, -9, .55, 14, .08, .16)].flat(), 'cream', 2);
    }

    if (id === 'foldsuit') {
      add('EvclFoldZip', [flat(1, 0, -2.4, .55, .9, .25, .08)], 'silver', 2);
      add('EvclFoldBelt', beltRound(waist - .1 * u, 1.3, .12, .2), 'black', 0);
      add('EvclFoldBeltBuckle', [flat(1, 0, wy - .1, 2.1, 1.6, .35, .35)], 'silver', 0);
      for (const s of [1, -1]) add('EvclFoldChestFlap' + (s > 0 ? 'L' : 'R'), [flat(1, s * 3.0, -5.4, 2.6, .9, .25, .06)], 'rustDeep', 2);
    }

    if (id === 'foldshells') {
      const top = x => { ray.set(V3(x, J[4].y + 6 * u, za), V3(0, -1, 0)); const h = ray.intersectObjects(cloth, false)[0]; return h ? h.point.y : sy; };
      for (const s of [1, -1]) { const n = s > 0 ? 'L' : 'R', arm = s > 0 ? 6 : 10;
        /* shoulder shell: a cap over the deltoid, running from the collarbone out along the upper arm */
        const x0 = 3.7 * u, x1 = Math.abs(J[6].x) + 4.2 * u, cy = J[6].y, cz0 = J[6].z;
        const rad = (x, th) => { const dir = V3(0, Math.cos(th), Math.sin(th)); ray.set(V3(s * x, cy, cz0).addScaledVector(dir, 7 * u), dir.clone().negate()); const h = ray.intersectObjects(cloth, false)[0]; const r = h ? 7 * u - h.distance : 2.4 * u; return clamp(r, 1.9 * u, 3.6 * u); };
        const RN = 8, TN = 18, grid = Array.from({ length: RN + 1 }, (_, i) => Array.from({ length: TN + 1 }, (_, j) => rad(Math.max(lerp(x0, x1, i / RN), Math.abs(J[6].x) - .6 * u), lerp(-1.75, 1.75, j / TN))));
        for (let it = 0; it < 6; it++) for (let i = 1; i < RN; i++) for (let j = 1; j < TN; j++) grid[i][j] = Math.max(grid[i][j], (grid[i - 1][j] + grid[i + 1][j]) / 2, (grid[i][j - 1] + grid[i][j + 1]) / 2);
        const P = (a, b, d) => { const i = a * RN, j = b * TN, i0 = Math.min(RN - 1, i | 0), j0 = Math.min(TN - 1, j | 0), r = lerp(lerp(grid[i0][j0], grid[i0][j0 + 1], j - j0), lerp(grid[i0 + 1][j0], grid[i0 + 1][j0 + 1], j - j0), i - i0) + d * u, th = lerp(-1.75, 1.75, b) * (1 - .22 * a * a);
          return [s * lerp(x0, x1, a), cy + Math.cos(th) * r, cz0 + Math.sin(th) * r]; };
        const shell = (a0, a1, o, t) => { const Q = (a, b, d) => P(lerp(a0, a1, a), b, d); return [sheet(10, 18, (a, b) => Q(a, b, o + t), s > 0), sheet(10, 18, (a, b) => Q(a, b, o), s < 0), sheet(10, 1, (a, q) => Q(a, 0, o + q * t)), sheet(10, 1, (a, q) => Q(a, 1, o + q * t)), sheet(18, 1, (b, q) => Q(0, b, o + q * t)), sheet(18, 1, (b, q) => Q(1, b, o + q * t))]; };
        add('EvclShellShoulder' + n, shell(0, 1, .3, .3), 'sage', arm);
        add('EvclShellShoulderRim' + n, shell(.84, 1, .62, .16), 'sageDark', arm);
        add('EvclShellShoulderPins' + n, [[.15, .28], [.15, .72], [.72, .22], [.72, .78]].map(([a, b]) => rivet(P(a, b, .65), .2)), 'silver', arm);
        add('EvclShellChest' + n, [flat(1, s * 3.6, -5.2, 3.9, 4.8, .35, .1, .9)], 'sage', 2);
        add('EvclShellChestRidge' + n, [flat(1, s * 3.6, -4.2, 2.6, .5, .2, .5)], 'sageDark', 2);
        add('EvclShellChestPins' + n, [dot(1, s * 2.3, -3.6, .75), dot(1, s * 4.9, -3.6, .75), dot(1, s * 4.9, -6.8, .75)], 'silver', 2);
        add('EvclShellStrap' + n, [strap([on(1, s * 3.4, -3.0, .25), [s * 3.4 * u, top(s * 3.4 * u) + .45 * u, za], on(-1, s * 3.4, -3.0, .25)], 1.3, .18)], 'charcoal', 2);
        /* hip panel hung from the belt */
        const leg = s > 0 ? 13 : 16, hy = waist - 3.6 * u, hx = (() => { ray.set(V3(s * 16 * u, hy, J[13].z), V3(-s, 0, 0)); let h = ray.intersectObjects(cloth, false)[0]; return h ? Math.abs(h.point.x) : 6.5 * u; })();
        add('EvclShellHip' + n, [plate(oct(3.2, 4.2, .7), .7, [s * (hx + .55 * u), hy, J[13].z], s * Math.PI / 2, .2)], 'sage', leg);
        add('EvclShellHipFlap' + n, [plate(oct(3.4, 1.2, .3), .25, [s * (hx + 1.0 * u), hy + 1.5 * u, J[13].z], s * Math.PI / 2, .06)], 'sageDark', leg);
        add('EvclShellHipPins' + n, [-1, 1].map(d => rivet([s * (hx + 1.17 * u), hy + 1.3 * u, J[13].z + d * 1.1 * u], .18)), 'silver', leg);
        add('EvclShellHipHanger' + n, [plate(oct(1.1, 2.0, .2), .2, [s * (hx + .35 * u), waist - .9 * u, J[13].z], s * Math.PI / 2, .05)], 'charcoal', 0);
      }
      add('EvclShellYoke', [pad(-1, 0, -3.3, 8.5, 3.0, .12, .24, -.25)].flat(), 'charcoal', 2);
      add('EvclShellBackUpper', [flat(-1, 0, -7.0, 5.2, 3.9, .4, .12, .9)], 'sage', 2);
      add('EvclShellBackLower', [flat(-1, 0, -11.3, 4.6, 3.6, .4, .12, .9)], 'sage', 1);
      add('EvclShellBackSeams', [flat(-1, 0, -7.0, 3.6, .35, .18, .55), flat(-1, 0, -11.3, 3.1, .35, .18, .55)], 'sageDark', 2);
      add('EvclShellHipBelt', beltRound(waist - .1 * u, 1.0, .35, .16), 'khakiStrap', 0);
      add('EvclShellHipBuckle', [flat(1, 0, wy - .1, 1.7, 1.3, .35, .55)], 'silver', 0);
    }

    if (id === 'orbital') {
      add('EvclOrbitalZip', [flat(1, 0, -1.8, .5, .9, .25, .08)], 'silver', 2);
      add('EvclOrbitalBelt', beltRound(waist - .1 * u, 1.3, .1, .18), 'slateDark', 0);
      add('EvclOrbitalBeltBuckle', [flat(1, 0, wy - .1, 2.0, 1.5, .35, .3)], 'silver', 0);
      for (const s of [1, -1]) { const n = s > 0 ? 'L' : 'R', leg = s > 0 ? 13 : 16;
        add('EvclOrbitalChestFlap' + n, [flat(1, s * 3.2, -5.6, 3.6, 1.6, .28, .05)], 'silverPaint', 2);
        add('EvclOrbitalChestPocket' + n, [flat(1, s * 3.2, -6.9, 3.4, 2.4, .15, .02)], 'silverPaint', 2);
        add('EvclOrbitalChestSnap' + n, [dot(1, s * 3.2, -6.1, .55)], 'slateDark', 2);
        /* thigh cargo pocket on the side front */
        const y = J[13].y - .52 * (J[13].y - J[14].y) - 1.5 * u, a = s * .85, dir = V3(Math.sin(a), 0, Math.cos(a)), ax = lerp(J[leg].x, J[leg + 1].x, .6), az = J[leg].z;
        const out = dy => { ray.set(V3(ax, y + dy * u, az).addScaledVector(dir, 6 * u), dir.clone().negate()); const h = ray.intersectObjects(cloth, false)[0]; return h ? 6 * u - h.distance : 3.2 * u; };
        const r = Math.max(out(-1.6), out(0), out(1.6)) + .3 * u, at1 = (dy, o) => [ax + dir.x * (r + o * u), y + dy * u, az + dir.z * (r + o * u)];
        add('EvclOrbitalCargo' + n, [plate(oct(3.8, 4.0, .6), .55, at1(0, 0), a, .18)], 'silverPaint', leg);
        add('EvclOrbitalCargoFlap' + n, [plate(oct(4.1, 1.3, .3), .3, at1(1.8, .35), a, .08)], 'silverPaint', leg);
        add('EvclOrbitalCargoSnap' + n, [rivet(at1(1.6, .55), .2)], 'slateDark', leg);
        /* rear thigh pocket */
        add('EvclOrbitalRearPocket' + n, [(() => { const x = lerp(J[leg].x, J[leg + 1].x, .4), yy = J[13].y - .45 * (J[13].y - J[14].y); let z = 1e9; for (const d of [-1.4, 0, 1.4]) { ray.set(V3(x, yy + d * u, az - .4 * H), V3(0, 0, 1)); const h = ray.intersectObjects(cloth, false)[0]; if (h) z = Math.min(z, h.point.z); } return plate(oct(3.8, 3.0, .5), .22, [x, yy, z - .12 * u], Math.PI, .06); })()], 'silverPaint', leg);
        /* upper arm side panel */
        const bx = Math.abs(J[6].x) + 4.2 * u; ray.set(V3(s * bx, J[6].y + 7 * u, J[6].z), V3(0, -1, 0)); const h = ray.intersectObjects(cloth, false)[0], ty = h ? h.point.y : J[6].y + 2 * u;
        const tab = plate(oct(2.3, 1.1, .25), .25, [0, 0, 0], 0, .08); tab.rotateX(-Math.PI / 2); tab.translate(s * bx, ty + .12 * u, J[6].z);
        add('EvclOrbitalArmTab' + n, [tab], 'teal', s > 0 ? 6 : 10); }
    }

    if (id === 'civicshirt') {
      add('EvclShirtPlacket', [pad(1, 0, -8, .55, 12.5, .04, .1)].flat(), 'cream', 2);
      add('EvclShirtButtons', [-3.4, -5.8, -8.2, -10.6, -13].map(y => dot(1, 0, y, .2, .15)), 'tan', 2);
    }

    if (id === 'civicjacket') {
      for (const s of [1, -1]) { const n = s > 0 ? 'L' : 'R';
        add('EvclSuitLapel' + n, [sheet(10, 14, (a, b) => { const y = lerp(-.5, -12.0, b), xo = y > -3.0 ? lerp(1.6, 3.0, (-.5 - y) / 2.5) : y > -3.6 ? lerp(3.0, 2.3, (-3.0 - y) / .6) : y > -4.3 ? lerp(2.3, 2.7, (-3.6 - y) / .7) : lerp(2.7, .3, (-4.3 - y) / 7.7), xi = lerp(.95, .1, b); return on(1, s * lerp(xi, Math.max(xi + .15, xo), a), y, .36 - .08 * a); }, s < 0)], 'civic', 2);
        add('EvclSuitLapelPipe' + n, [strap([on(1, s * 1.55, -.6, .42), on(1, s * 3.0, -3.0, .45), on(1, s * 2.3, -3.6, .45), on(1, s * 2.7, -4.3, .45), on(1, s * 1.4, -8.0, .4), on(1, s * .25, -12.2, .38)], .22, .12)], 'sapphire', 2);
        add('EvclSuitFlap' + n, pad(1, s * 3.9, wy - 1.8, 3.4, .75, .06, .18), 'civic', 1);
        add('EvclSuitFlapPipe' + n, pad(1, s * 3.9, wy - 1.45, 3.4, .2, .24, .06), 'sapphire', 1); }
      { const cy = J[3].y - .3 * u, rr = a => Math.max(around(a, cy, nz, .1 * H) || 2.4 * u, around(a, cy + .6 * u, nz, .1 * H) || 0) + .4 * u;
        const col = (p, q, d) => { const a = lerp(.7, 2 * Math.PI - .7, p), r = rr(a) + (q * .25 + d) * u; return [Math.sin(a) * r, cy - .35 * u + q * 1.0 * u - .5 * u * Math.max(0, Math.cos(a)), nz + Math.cos(a) * r]; };
        add('EvclSuitCollar', [sheet(40, 3, (p, q) => col(p, q, .14), true), sheet(40, 3, (p, q) => col(p, q, 0)), sheet(40, 1, (p, q) => col(p, 1, q * .14), true)], 'civic', 3); }
      add('EvclSuitButtons', [dot(1, .15, -12.6, .42, .3), dot(1, .15, -14.6, .42, .3)], 'charcoal', 1);
    }

    if (id === 'civictrousers') {
      add('EvclTrouserWaist', beltRound(waist - .25 * u, .9, .04, .12), 'civic', 0);
      add('EvclTrouserClasp', [flat(1, 0, wy - .25, 1.0, .65, .2, .12)], 'silver', 0);
    }
  }

  if (id === 'civiccuff') {
    const A = forearm(true), bone = A.bi, t1 = 1 - A.dt(.55), t0 = t1 - A.dt(.75), mid = (t0 + t1) / 2;
    add('EvclSignalStrap', sleeve(A, t0 + A.dt(.04), t1 - A.dt(.04), .03, .16), 'charcoal', bone);
    const G = A.frame(mid, 0, .3);
    add('EvclSignalCase', [G.box(oct(1.6, 1.05, .25), .34, 0, 0, 0, .1)], 'slate', bone);
    add('EvclSignalBezel', [G.box(oct(1.25, .72, .15), .12, 0, 0, .2, .03)], 'black', bone);
    add('EvclSignalDisplay', [G.box(oct(.95, .48, .08), .08, -.08, 0, .27, .02)], 'teal', bone);
    add('EvclSignalDot', [G.dot(.5, 0, .3, .08)], 'lime', bone);
    add('EvclSignalClasp', buckle(A.frame(mid, Math.PI, .25), .55, .65), 'silver', bone);
  }

  if (id === 'greaves') {
    for (const s of [1, -1]) { const n = s > 0 ? 'L' : 'R', sb = s > 0 ? 14 : 17, K = J[sb], An = J[sb + 1], ray = new THREE.Raycaster();
      const y1 = K.y - 2 * u, y0 = y1 - 8.5 * u;
      const axis = y => { const t = clamp((K.y - y) / (K.y - An.y), 0, 1); return [lerp(K.x, An.x, t), lerp(K.z, An.z, t)]; };
      const RN = 12, AN = 36, R = Array.from({ length: RN + 1 }, (_, j) => { const y = lerp(y0, y1, j / RN), [x, z] = axis(y); return Array.from({ length: AN }, (_, i) => { const a = i / AN * 2 * Math.PI, dir = V3(Math.sin(a), 0, Math.cos(a)); ray.set(V3(x, y, z).addScaledVector(dir, 3.6 * u), dir.clone().negate()); const h = ray.intersectObjects(skin, false)[0]; return h && h.distance < 3.6 * u ? 3.6 * u - h.distance : 2.0 * u; }); });
      for (let it = 0; it < 8; it++) for (let j = 1; j < RN; j++) for (let i = 0; i < AN; i++) R[j][i] = Math.max(R[j][i], (R[j - 1][i] + R[j + 1][i]) / 2, (R[j][(i + AN - 1) % AN] + R[j][(i + 1) % AN]) / 2);
      /* angle 0 is the front; v 0 at the bottom; o in inches outside the trouser leg */
      const P = (a, v, o) => { const fj = clamp(v, 0, 1) * RN, j = Math.min(RN - 1, fj | 0), fi = ((a / (2 * Math.PI)) % 1 + 1) % 1 * AN, i = fi | 0, r = lerp(lerp(R[j][i % AN], R[j][(i + 1) % AN], fi - i), lerp(R[j + 1][i % AN], R[j + 1][(i + 1) % AN], fi - i), fj - j) + (1.0 + o) * u, y = lerp(y0, y1, v), [x, z] = axis(y); return [x + Math.sin(a) * r, y, z + Math.cos(a) * r]; };
      const patch = (a0, a1, v0, v1, o, t, bow = 0) => { const Q = (p, q, d) => { const a = lerp(a0, a1, p), v = lerp(v0(a), v1(a), q); return P(a, v, d + bow * Math.sin(Math.PI * p)); }; return [sheet(24, 10, (p, q) => Q(p, q, o + t)), sheet(24, 1, (p, k) => Q(p, 0, o + k * t)), sheet(24, 1, (p, k) => Q(p, 1, o + k * t)), sheet(10, 1, (q, k) => Q(0, q, o + k * t)), sheet(10, 1, (q, k) => Q(1, q, o + k * t))]; };
      const c = v => () => v;
      add('EvclGreaveShell' + n, patch(-1.9, 1.9, a => .04 * Math.abs(a), a => 1 - .11 * Math.abs(a), 0, .22), 'slate', sb);
      add('EvclGreaveLip' + n, patch(-1.75, 1.75, a => .86 - .11 * Math.abs(a), a => .99 - .11 * Math.abs(a), .22, .18), 'slateDark', sb);
      add('EvclGreaveAccent' + n, patch(-.5, .5, c(.2), c(.78), .22, .16, .08), 'rustDeep', sb);
      add('EvclGreaveCrest' + n, patch(-.11, .11, c(.14), c(.84), .38, .16), 'silverPaint', sb);
      add('EvclGreaveVents' + n, [0, 1, 2].flatMap(i => patch(s * 1.05, s * 1.65, c(.38 + i * .13), c(.45 + i * .13), .22, .14)), 'silverPaint', sb);
      for (const [v, m] of [[.78, 'Top'], [.1, 'Low']]) { const h = .15;
        add('EvclGreaveStrap' + m + n, patch(1.7, 2 * Math.PI - 1.7, c(v - h / 2), c(v + h / 2), -.12, .2), 'charcoal', sb);
        add('EvclGreaveBuckle' + m + n, [plate(oct(1.3, 1.3, .25), .3, P(s * 1.82, v, .4), s * 1.82, .08)], 'silver', sb); }
      add('EvclGreavePins' + n, [[-1.35, .12], [1.35, .12], [-1.3, .74], [1.3, .74]].map(([a, v]) => rivet(P(a, v, .25), .17)), 'silver', sb);
    }
  }

  if (id === 'vectorboots' || id === 'orbitalboots') {
    for (let i = parts.length - 1; i >= 0; i--) if (parts[i].name === 'BootReflective') parts.splice(i, 1);
    const shoeParts = parts.filter(p => /^(Shoe|Boot)/.test(p.name || '') && p.geo);
    for (const s of [1, -1]) { const fb = s > 0 ? 15 : 18, sb = fb - 1, a0 = J[fb], n = s > 0 ? 'L' : 'R', ray = new THREE.Raycaster();
      const mine = shoeParts.filter(p => { p.geo.computeBoundingBox(); return (p.geo.boundingBox.min.x + p.geo.boundingBox.max.x) * s > 0; }).map(p => new THREE.Mesh(p.geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })));
      const box = new THREE.Box3(); mine.forEach(m => box.union(m.geometry.boundingBox));
      const round = (a, y, o = 0) => { const dir = V3(Math.sin(a), 0, Math.cos(a)), c = V3(a0.x, y, a0.z); ray.set(c.clone().addScaledVector(dir, 5 * u), dir.clone().negate()); const h = ray.intersectObjects(mine, false)[0]; const r = h ? 5 * u - h.distance : 2.0 * u; return [a0.x + dir.x * (r + o * u), y, a0.z + dir.z * (r + o * u)]; };
      const back = y => { let z = 1e9; for (const x of [-.6, 0, .6]) { ray.set(V3(a0.x + x * u, y, a0.z - 8 * u), V3(0, 0, 1)); const h = ray.intersectObjects(mine, false)[0]; if (h) z = Math.min(z, h.point.z); } return z > 1e8 ? a0.z - 2.4 * u : z; };
      const low = box.min.y, top = box.max.y, tip = box.max.z, heelY = low + 2.3 * u;
      const hoop = (y, h, o, t, a1 = -Math.PI, a2 = Math.PI) => [sheet(32, 1, (p, q) => round(lerp(a1, a2, p), y + (q - .5) * h * u, o + t)), sheet(32, 1, (p, q) => round(lerp(a1, a2, p), y - h * u / 2, o + q * t)), sheet(32, 1, (p, q) => round(lerp(a1, a2, p), y + h * u / 2, o + q * t))];
      if (id === 'vectorboots') {
        const hz = back(heelY) - .45 * u;
        add('EvclVectorHeel' + n, [plate(oct(2.1, 2.5, .5), 1.0, [a0.x, heelY, hz], Math.PI, .25)], 'rustDeep', fb);
        add('EvclVectorHeelPlate' + n, [plate(oct(1.25, 1.4, .25), .2, [a0.x, heelY, hz - .55 * u], Math.PI, .06)], 'silverPaint', fb);
        add('EvclVectorHeelSlots' + n, [-.3, .3].map(d => plate(oct(.85, .22, .05), .1, [a0.x, heelY + d * u, hz - .68 * u], Math.PI, .02)), 'black', fb);
        for (const k of [1, -1]) { const p = round(k * Math.PI / 2 + (k > 0 ? .5 : -.5), heelY, .2), g = can(V3(p[0], p[1], p[2]).toArray(), V3(p[0] + k * .35 * u, p[1], p[2]).toArray(), .75); add('EvclVectorPivot' + n + (k > 0 ? 'A' : 'B'), [g], 'silver', fb); }
        add('EvclVectorStrap' + n, hoop(low + 4.3 * u, 1.2, .05, .22), 'slateDark', fb);
        add('EvclVectorStrapClip' + n, [plate(oct(1.4, 1.0, .2), .3, round(s * .9, low + 4.3 * u, .4), s * .9, .08)], 'silver', fb);
        const zc = tip - 1.6 * u, toe = (x, z, o) => { ray.set(V3(x, top + 3 * u, z), V3(0, -1, 0)); const h = ray.intersectObjects(mine, false)[0]; return [x, (h ? h.point.y : low + 1.6 * u) + o * u, z]; };
        const cap = (p, q, d) => { const w = 1.75 * Math.sqrt(Math.max(.15, 1 - q * q * .8)), x = a0.x + (p - .5) * 2 * w * u; return toe(x, zc - .5 * u + q * 1.7 * u, d); };
        add('EvclVectorToe' + n, [sheet(12, 8, (p, q) => cap(p, q, .28)), sheet(12, 1, (p, k) => cap(p, 0, .03 + k * .25)), sheet(12, 1, (p, k) => cap(p, 1, .03 + k * .25)), sheet(8, 1, (q, k) => cap(0, q, .03 + k * .25)), sheet(8, 1, (q, k) => cap(1, q, .03 + k * .25))], 'slate', fb);
        add('EvclVectorToeStrip' + n, [sheet(10, 1, (p, q) => cap(.15 + p * .7, .68 + q * .16, .38))], 'silverPaint', fb);
      } else {
        add('EvclOrbitalBootStrap' + n, hoop(a0.y + 2.6 * u, .8, .05, .18), 'slateDark', sb);
        add('EvclOrbitalBootClip' + n, [plate(oct(1.0, 1.0, .2), .25, round(s * 1.2, a0.y + 2.6 * u, .35), s * 1.2, .07)], 'silver', sb);
        add('EvclOrbitalBootHeel' + n, [plate(oct(2.3, 2.2, .7), .35, [a0.x, low + 2.0 * u, back(low + 2.0 * u) - .1 * u], Math.PI, .12)], 'slateDark', fb);
        add('EvclOrbitalBootLoop' + n, [plate(oct(.9, 1.7, .3), .22, [a0.x, top - .2 * u, back(top - .8 * u) - .2 * u], Math.PI, .06, 0, [oct(.35, .8, .1).reverse()])], 'teal', sb);
      }
    }
  }

  /* painted finish: brush texture plus shade low and light high */
  let y0 = 1e9, y1 = -1e9;
  done.forEach(p => { p.geo.computeBoundingBox(); y0 = Math.min(y0, p.geo.boundingBox.min.y); y1 = Math.max(y1, p.geo.boundingBox.max.y); });
  done.forEach(p => { const pos = p.geo.attributes.position, n = p.geo.attributes.normal, uv = new Float32Array(pos.count * 2), col = new Float32Array(pos.count * 3);
    for (let v = 0; v < pos.count; v++) { const x = pos.getX(v), y = pos.getY(v), z = pos.getZ(v), ny = n.getY(v), nx = Math.abs(n.getX(v));
      uv[v * 2] = (nx > .7 ? z : x) * 6 + .3; uv[v * 2 + 1] = (Math.abs(ny) > .7 ? z : y) * 6 + .2;
      const t = .80 + .28 * (y - y0) / Math.max(.001, y1 - y0) + .1 * Math.max(0, ny); col.set([t * 1.02, t, t * .99], v * 3); }
    p.geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); p.geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); p.tex = false; });
}
