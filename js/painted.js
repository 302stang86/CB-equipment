/* Painted finish for footwear (style test). Set shoePaint to 'canvas' or 'combat'.
   Hand-painted look = a brush-stroke texture per material + position-aware vertex colour
   (shade near the sole, toe and heel wear, flex creases), plus the built details. */
const PAINT_PALETTE = {
  sage:    { d: '#3c5049', m: '#66795a', l: '#9da57a', rough: .93 },
  cream:   { d: '#8f7c62', m: '#c9b794', l: '#e8dcbc', rough: .85 },
  lace:    { d: '#9a8a6c', m: '#d9c9a2', l: '#f1e6c6', rough: .9 },
  tan:     { d: '#5d412e', m: '#94704c', l: '#c29c70', rough: .7 },
  charcoal:{ d: '#17181d', m: '#313238', l: '#5d5c60', rough: .6 },
  rubber:  { d: '#201d1e', m: '#3d383a', l: '#665d5a', rough: .88 },
  ochre:   { d: '#8a5a1e', m: '#c88a2a', l: '#efbd58', rough: .55 },
  steel:   { d: '#4f606a', m: '#899da4', l: '#cfd6cf', rough: .34, metal: .55 }
};
const PAINT_MATS = new Map();
function paintPalette(name) {
  if (PAINT_PALETTE[name]) return PAINT_PALETTE[name];
  const [hex, kind] = name.split('|'), n = parseInt(hex.slice(1), 16), rgb = [n >> 16, n >> 8 & 255, n & 255];
  const mix = (to, k) => '#' + rgb.map((v, i) => Math.round(v + (to[i] - v) * k).toString(16).padStart(2, '0')).join('');
  /* duty (cloth) and hard (polymer): quiet brushwork for uniforms, so dark gear never reads as camouflage */
  const calm = kind === 'duty' || kind === 'hard';
  return { m: hex, d: mix([22, 26, 52], calm ? .17 : .38), l: mix([255, 236, 196], calm ? .10 : .34), rough: { cloth: .93, suede: .9, leather: .62, gloss: .24, rubber: .72, metal: .36, duty: .92, hard: .6 }[kind] || .7, metal: kind === 'metal' ? .55 : 0, kind };
}
function paintedMat(name) {
  if (name.startsWith('print:')) return printMat(name.slice(6));
  if (PAINT_MATS.has(name)) return PAINT_MATS.get(name);
  const p = paintPalette(name), N = 512, cv = document.createElement('canvas'); cv.width = cv.height = N;
  const c = cv.getContext('2d'); let seed = [...name].reduce((a, ch) => a * 31 + ch.charCodeAt(0) | 0, 7);
  const rnd = () => ((seed = seed * 1664525 + 1013904223 | 0) >>> 0) / 4294967296;
  c.fillStyle = p.m; c.fillRect(0, 0, N, N);
  const dab = (col, alpha, w, h, ang, x, y) => {           /* one flat brush dab, drawn wrapped so the tile is seamless */
    for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) {
      c.save(); c.translate(x + ox, y + oy); c.rotate(ang); c.globalAlpha = alpha; c.fillStyle = col;
      c.beginPath(); c.moveTo(-w / 2, -h * .15); c.lineTo(-w * .2, -h / 2); c.lineTo(w / 2, -h * .2); c.lineTo(w * .25, h / 2); c.lineTo(-w * .35, h * .35); c.closePath(); c.fill(); c.restore();
    }
  };
  for (let i = 0; i < 170; i++) dab(rnd() < .5 ? p.d : p.l, .10 + rnd() * .16, 50 + rnd() * 90, 18 + rnd() * 40, -.6 + rnd() * .5, rnd() * N, rnd() * N);
  for (let i = 0; i < 420; i++) dab(rnd() < .55 ? p.d : p.l, .12 + rnd() * .2, 12 + rnd() * 30, 3 + rnd() * 7, -.5 + rnd() * .4, rnd() * N, rnd() * N);
  if (name === 'sage' || name === 'lace' || p.kind === 'cloth' || p.kind === 'duty') { c.globalAlpha = .09; for (let k = 0; k < N; k += 8) { c.fillStyle = p.d; c.fillRect(k, 0, 2, N); c.fillStyle = p.l; c.fillRect(0, k, N, 2); } c.globalAlpha = 1; }
  if (name === 'charcoal' || name === 'tan' || p.kind === 'leather' || p.kind === 'gloss') for (let i = 0; i < 70; i++) dab(p.l, .22, 14 + rnd() * 34, 1.6, rnd() * 3, rnd() * N, rnd() * N);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: p.rough, metalness: p.metal || 0, skinning: true, side: THREE.DoubleSide });
  PAINT_MATS.set(name, m); return m;
}

/* One entry per footwear item. main/sole/accent are paint names; the rest switch built details on.
   The sneaker and combat boot entries are the approved pilot look. */
const PAINT_SHAPE = {
  canvas_deck_shoes:      { st: .022, shaft: .008, main: '#8a5a36|leather', sole: 'cream', moc: 1, laces: 'lace', loop: 1, box: 1, stripe: 'tan' },
  low_top_suede_flats:    { st: .013, shaft: .004, main: '#8a6a55|suede', sole: 'tan', bow: 1, stripe: 'tan', collar: 'tan' },
  worn_canvas_sneakers:   { st: .026, shaft: .012, main: 'sage', sole: 'cream', moc: 1, laces: 'lace', loop: 1, box: 1, stripe: 'tan' },
  scuffed_leather_slip_on_loafers: { st: .016, shaft: .006, main: '#5a3f2c|leather', sole: 'charcoal', moc: 1, penny: 1, stripe: 'tan', loop: 1 },
  strappy_flat_gladiator_sandals:  { st: .015, main: '#7a5232|leather', sole: 'tan', stripe: 'cream', gladiator: 1 },
  colony_issue_rubber_work_boots:  { st: .028, shaft: .15, main: '#3f4a36|rubber', sole: 'rubber', lugs: 1, stripe: 'ochre', topBand: 'ochre' },
  waterproof_insulated_hiking_boots: { st: .027, shaft: .085, main: '#3f4c5c|cloth', sole: 'rubber', lugs: 1, laces: 'tan', loop: 1, stripe: 'cream', toeCap: 'tan', heelCap: 'tan' },
  knee_high_reinforced_riding_boots: { st: .020, main: '#3b261a|leather', sole: 'charcoal', stripe: 'tan', straps: [.96, .58], heelCap: 'tan' },
  black_patrol_boots: { st: .029, shaft: .135, main: '#2b2c30|leather', sole: 'rubber', lugs: 1, laces: '#17181a|cloth', loop: 1, stripe: '#1b1c1f|cloth', toeCap: '#232427|leather', heelCap: '#232427|leather' },
  brown_field_boots: { st: .031, shaft: .125, main: '#5c5041|leather', sole: 'rubber', lugs: 1, laces: '#2f2a24|cloth', loop: 1, stripe: '#3f372d|cloth', toeCap: '#4c4236|leather', heelCap: '#4c4236|leather' },
  black_duty_shoes: { st: .016, shaft: .010, main: '#232428|leather', sole: 'charcoal', laces: '#141518|cloth', stripe: '#17181b|cloth', toeCap: '#1e1f23|leather' },
  redline_steel_toe_boots: { st: .031, shaft: .095, main: '#463930|leather', sole: 'rubber', lugs: 1, laces: 'charcoal', stripe: 'charcoal', toeCap: 'steel', straps: [.92], loop: 1 },
  steel_toe_industrial_mining_boots: { st: .031, shaft: .095, main: '#7a5432|leather', sole: 'rubber', lugs: 1, laces: 'charcoal', stripe: 'ochre', toeCap: 'steel', straps: [.92], loop: 1 },
  suede_desert_chukka_boots:  { base: 'boots', st: .022, shaft: .056, main: '#a8865c|suede', sole: 'cream', laces: 'tan', holes: 2, stripe: 'tan', loop: 1 },
  chunky_platform_combat_boots: { st: .031, shaft: .175, main: 'charcoal', sole: 'rubber', lugs: 1, laces: 'rubber', straps: [.93, .70], plates: 'ochre', toe: 'ochre', loop: 1, stripe: 'charcoal' },
  all_terrain_trail_running_shoes: { st: .030, shaft: .012, main: '#3d6a55|cloth', sole: '#2a2a2c|rubber', lugs: 1, laces: '#e0702c|cloth', loop: 1, stripe: '#e0702c|cloth', toeCap: 'charcoal', heelCap: 'charcoal' },
  shock_absorbing_paratrooper_jump_boots: { st: .030, shaft: .15, main: '#4a3424|leather', sole: 'rubber', lugs: 1, laces: 'charcoal', straps: [.92], toeCap: 'tan', loop: 1, stripe: 'tan' },
  carbon_plated_agile_recon_boots: { st: .024, shaft: .16, main: '#26282e|cloth', sole: 'rubber', straps: [.9, .62], plates: 'steel', toe: 'steel', stripe: '#2f7f86|gloss' },
  magnetic_grip_exo_boots: { st: .034, shaft: .14, main: '#4a525e|metal', sole: 'charcoal', lugs: 1, straps: [.88, .55], plates: '#2fa7b4|gloss', toe: 'steel', stripe: '#2fa7b4|gloss' },
  heavy_cleat_titanium_assault_boots: { base: 'combat', st: .034, shaft: .165, main: '#3a3f46|leather', sole: 'steel', lugs: 1, laces: 'charcoal', straps: [.93, .7], plates: 'steel', toe: 'steel', toeCap: 'steel', stripe: '#a8483a|leather' },
  glossy_thigh_high_tactical_stiletto_boots: { base: 'kneeboot', st: .019, main: '#17171b|gloss', sole: '#2a2026|gloss', thigh: 1, straps: [.98, .5], stiletto: 1, stripe: '#8a2236|gloss' },
  thermal_regulated_crater_crawler_boots: { st: .032, shaft: .175, main: '#6b4f3a|leather', sole: 'rubber', lugs: 1, straps: [.9, .66, .42], plates: '#c0602a|leather', toeCap: 'charcoal', heelCap: 'charcoal', stripe: 'ochre', topBand: 'cream', loop: 1 },
  rubber_flip_flops: { st: .013, main: '#2f7f86|rubber', sole: '#d8a05a|rubber', stripe: 'cream', gladiator: 1, flip: 1 },
  thermal_shearling_suede_winter_boots: { base: 'boots', st: .031, shaft: .15, main: '#8d6a47|suede', sole: 'rubber', lugs: 1, stripe: 'cream', topBand: 'cream', fur: 1, straps: [.72], toeCap: 'tan' },
  titanium_cleat_ice_climbing_crampon_boots: { base: 'combat', st: .034, shaft: .16, main: '#2f5f8a|cloth', sole: 'steel', lugs: 1, laces: 'charcoal', straps: [.92, .62], toe: 'steel', stripe: 'ochre', heelCap: 'charcoal', crampon: 1 }
};

function paintedShoe(k) {
  const { S, parts, from, addW, upPt, rings, sl, NS, width, sbAt, soleOut, ymin, cx, s, fb, sb, bf, Y, sstepF } = k;
  const P = PAINT_SHAPE[S.shoePaint], sandal = !!P.gladiator, main = P.main, foot = () => fb;
  const boot = S.shoes !== 'sneakers' && !sandal && !(P.shaft > 0 && P.shaft < .05);
  /* 1. drop the plain laces and trim that the painted details replace */
  const drop = /^(Laces|VampEyelet|BootEyelet|ShoeQuarterPanel|QuarterStitch|BootTread|ShoeTread|ShoeTongue|BootBuckle|BootStrap|BootReflective|BootAccentBand|BootGlowLine)$/;
  if (P.flip) for (let i = parts.length - 1; i >= from; i--) if (/^(ShoeStraps|SandalHeelStrap)$/.test(parts[i].name)) parts.splice(i, 1);
  for (let i = parts.length - 1; i >= from; i--) if (drop.test(parts[i].name)) parts.splice(i, 1);
  const add = (g, name, paint, bone = foot) => addW(g.index ? g : g.setIndex([...Array(g.attributes.position.count).keys()]), name, { kind: 'cloth', ck: 'shoeColor', paint, double: true }, bone);
  const V = a => new THREE.Vector3(...a);
  const tube = (pts, r, name, paint, bone, seg = pts.length * 4) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V), false, 'catmullrom', .3), seg, Y(r), 5, false), name, paint, bone);
  /* stitches: short raised dashes along a path */
  const stitch = (pts, name, paint, bone, step = .0085) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(V), false, 'catmullrom', .3), n = Math.max(2, Math.floor(curve.getLength() / Y(step))), list = [];
    for (let i = 0; i < n; i++) { const a = curve.getPointAt(i / n), b = curve.getPointAt((i + .55) / n); list.push(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, Y(.0011), 4, false)); }
    add(THREE.BufferGeometryUtils.mergeBufferGeometries(list), name, paint, bone);
  };
  const eyelet = (p, bone, paint, flat) => { const g = new THREE.TorusGeometry(Y(.0042), Y(.0016), 5, 10); if (flat) g.rotateX(-Math.PI / 2); g.translate(...p); add(g, 'PaintEyelet', paint, bone); };
  const laceMat = boot ? 'rubber' : 'lace';
  /* 2. crossed laces over the vamp */
  const vamp = [.44, .52, .60, .68].slice(0, P.holes ? P.holes + 1 : 4).map(u => Math.round(u * NS)), at = (q, th, d = .0045) => upPt(q, th, Y(d));
  const L = 1.02, R = Math.PI - 1.02;
  if (P.laces) {
    vamp.forEach(q => { eyelet(at(q, L, .0035), foot, 'steel', true); eyelet(at(q, R, .0035), foot, 'steel', true); });
    for (let i = 0; i < vamp.length - 1; i++) for (const [a, b] of [[L, R], [R, L]]) tube([at(vamp[i], a), at(Math.round((vamp[i] + vamp[i + 1]) / 2), Math.PI / 2, .0085), at(vamp[i + 1], b)], .0028, 'PaintLace', P.laces, foot, 12);
    tube([at(vamp[0], L), at(vamp[0], Math.PI / 2, .008), at(vamp[0], R)], .0028, 'PaintLace', P.laces, foot, 12);
    /* 3. eyelet facings */
    for (const th of [L - .2, R + .2]) stitch([.40, .48, .56, .64, .72].map(u => at(Math.round(u * NS), th, .0028)), 'PaintFacingStitch', 'lace', foot);
  }
  if (P.moc) {
    const moc = [];
    for (let i = 0; i <= 5; i++) moc.push(at(Math.round((.58 + .06 * i) * NS), .62 + .03 * i, .0032));
    for (let i = 1; i <= 5; i++) moc.push(at(Math.round(.90 * NS), .77 + (Math.PI - 1.54) * i / 6, .0032));
    for (let i = 5; i >= 0; i--) moc.push(at(Math.round((.58 + .06 * i) * NS), Math.PI - .62 - .03 * i, .0032));
    tube(moc.map(p => [p[0], p[1] - Y(.0012), p[2]]), .0022, 'PaintMocSeam', main, foot, 60); stitch(moc.map(p => [p[0], p[1] + Y(.0012), p[2]]), 'PaintMocStitch', 'lace', foot);
  }
  if (P.penny) {
    const band = dq => Array.from({ length: 13 }, (_, i) => at(Math.round(.60 * NS) + dq, .45 + (Math.PI - .9) * i / 12, .006));
    for (const dq of [-2, 0, 2]) tube(band(dq), .0033, 'PaintPenny', 'tan', foot, 30);
    stitch(band(0).map(p => [p[0], p[1] + Y(.0036), p[2]]), 'PaintPennyStitch', 'lace', foot);
  }
  if (P.bow) {
    const c = at(Math.round(.70 * NS), Math.PI / 2, .007);
    for (const d of [-1, 1]) tube([c, [c[0] + d * Y(.017), c[1] + Y(.006), c[2] - Y(.007)], [c[0] + d * Y(.019), c[1] + Y(.001), c[2] + Y(.007)], c], .0028, 'PaintBow', 'tan', foot, 24);
  }
  for (const th of [.42, Math.PI - .42]) for (const [name, paint, us] of [['toe', P.toeCap, [.78, .84, .90, .96]], ['heel', P.heelCap, [.05, .10, .16, .22]]]) if (paint) {
    /* a raised cap over the toe or heel, built once from the left side to the right */
    if (th > 1) continue;
    const rows = us.map(u => Array.from({ length: 17 }, (_, i) => at(Math.round(u * NS), .1 + (Math.PI - .2) * i / 16, .0042)));
    const pos = [], idx = []; rows.flat().forEach(p => pos.push(...p)); for (let a = 0; a < rows.length - 1; a++) for (let b = 0; b < 16; b++) { const q = a * 17 + b; idx.push(q, q + 1, q + 17, q + 1, q + 18, q + 17); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); add(g, 'PaintCap' + name, paint);
    stitch(rows[name === 'toe' ? 0 : rows.length - 1].map(p => [p[0], p[1] + Y(.0012), p[2]]), 'PaintCapStitch', 'lace', foot);
  }
  for (const side of [-1, 1]) {
    const welt = []; for (let q = 2; q <= NS - 2; q += 4) welt.push([cx + side * width(q, soleOut + Y(.0022)), sbAt(q) - Y(.0045), sl[q].z]);
    stitch(welt, 'PaintWeltStitch', 'lace', foot, .0095);
    if (!P.box) continue;
    /* box-and-cross reinforcing stitch at the side */
    const th = side > 0 ? .50 : Math.PI - .50, qa = Math.round(.38 * NS), qb = Math.round(.46 * NS), lo = side > 0 ? -.2 : .2, box = [at(qa, th + lo), at(qb, th + lo), at(qb, th - lo), at(qa, th - lo)];
    for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]]) stitch([box[i], box[j]], 'PaintBoxStitch', 'lace', foot, .006);
  }
  /* 4. sole: midsole stripe, and on the boot a row of chunky lugs */
  const around = (y, grow) => { const pts = []; for (let q = 0; q <= NS; q += 4) pts.push([cx + width(q, soleOut + grow), y, sl[q].z]); for (let q = NS; q >= 0; q -= 4) pts.push([cx - width(q, soleOut + grow), y, sl[q].z]); return pts; };
  const stTall = sbAt(Math.round(NS * .5)) - ymin;
  tube(around(ymin + stTall * .62, Y(.0016)), boot ? .0034 : .0022, 'PaintSoleStripe', P.stripe, foot, 90);
  if (P.lugs) {
    for (let q = 5; q <= NS - 5; q += 6) for (const side of [-1, 1]) {
      const x = cx + side * width(q, soleOut), g = new THREE.CylinderGeometry(Y(.0062), Y(.0075), stTall * .42, 8); g.scale(1, 1, 1.25); g.translate(x - side * Y(.0035), ymin + stTall * .21, sl[q].z); add(g, 'PaintLug', P.sole);
    }
  }
  /* 5. heel pull loop */
  const top = rings.length ? rings[rings.length - 1] : null;
  const rp = (Rg, t, off, dy = 0) => [Rg.px + (Rg.rxs + off) * Math.sin(t), Rg.y + dy, Rg.pz + (Rg.rzs + off) * Math.cos(t)];
  if (P.gladiator) {
    const ankle = sbAt(Math.round(NS * .2)), qb = Math.round(.2 * NS);
    const onLeg = (y, a) => k.legAt(y, a) || [k.legX + Math.sin(a) * Y(.035), y, k.legZ + Math.cos(a) * Y(.038)];
    for (let j = 0; j < (P.flip ? 0 : 3); j++) { const y = ankle + Y(.075 + j * .032); tube(Array.from({ length: 17 }, (_, i) => onLeg(y + Math.sin(i * Math.PI / 8) * Y(.007), i * Math.PI / 8)), .0033, 'PaintAnkleStrap', main, bf, 48); }
    if (P.flip) for (const d of [-1, 1]) {
      /* each half of the thong: from the sole edge, over the top of the foot, down between the toes */
      const qa = Math.round(.46 * NS), qm = Math.round(.62 * NS), qt = Math.round(.77 * NS), zm = sl[qm].z, wa = width(qa, 0), wm = width(qm, 0);
      const pts = [[cx + d * wa * .92, sbAt(qa) + Y(.002), sl[qa].z]];
      for (const [x, z] of [[d * wa * .72, sl[qa].z], [d * wm * .42, zm], [d * wm * .1, sl[qt].z]]) pts.push([cx + x, k.skinTop(cx + x, z) + Y(.0035), z]);
      pts.push([cx, sbAt(qt) + Y(.004), sl[qt].z + Y(.006)]);
      tube(pts, .0042, 'PaintThong', main, foot, 40);
    }
    else for (const d of [-1, 1]) tube([onLeg(ankle + Y(.139), 0), onLeg(ankle + Y(.107), d * .7), onLeg(ankle + Y(.075), 0), at(Math.round(.62 * NS), Math.PI / 2, .002)], .003, 'PaintThong', main, bf, 30);
  }
  if (P.crampon) for (const side of [-1, 1]) for (let q = 4; q <= NS - 4; q += 8) { const g = new THREE.ConeGeometry(Y(.0065), Y(.026), 6); g.rotateX(Math.PI); g.rotateZ(side * .45); g.translate(cx + side * width(q, soleOut + Y(.004)), ymin + Y(.012), sl[q].z); add(g, 'PaintSpike', 'steel'); }
  if (P.fur && top) { const puffs = []; for (let i = 0; i < 44; i++) { const a = i * Math.PI / 22, g = new THREE.IcosahedronGeometry(Y(.0095 + .0035 * Math.sin(i * 2.7)), 0); g.translate(...rp(top, a, Y(.006), Y(.006 * Math.sin(i * 1.9)))); puffs.push(g); } const m = THREE.BufferGeometryUtils.mergeBufferGeometries(puffs); m.setIndex([...Array(m.attributes.position.count).keys()]); add(m, 'PaintFur', 'cream', bf); }
  if (P.stiletto) {
    const q = Math.round(.09 * NS), g = new THREE.CylinderGeometry(Y(.012), Y(.0038), Y(.055), 10); g.translate(cx, ymin + Y(.028), sl[q].z - Y(.004)); add(g, 'PaintHeel', P.sole);
  }
  if (top && P.loop) { const g = new THREE.TorusGeometry(Y(.0075), Y(.0027), 6, 14); g.scale(1, 1.5, 1); g.rotateY(Math.PI / 2); g.translate(...rp(top, Math.PI, Y(.003), -Y(.004))); add(g, 'PaintHeelLoop', 'tan', bf); }
  if (top && P.topBand) tube(Array.from({ length: 25 }, (_, i) => rp(top, i * Math.PI / 12, Y(.0055), -Y(.008))), .0075, 'PaintTopBand', P.topBand, bf, 60);
  if (P.thigh && rings.length > 4) {
    /* carry the shaft above the knee */
    const base = rings[rings.length - 1], rows = [];
    for (let j = 0; j <= 10; j++) { const t = j / 10, y = base.y + (k.hipY - base.y) * .62 * t; rows.push(Array.from({ length: 33 }, (_, i) => { const a = i * Math.PI / 16, r = k.legAt(y, a); return r || rp(base, a, 0, y - base.y); })); }
    const pos = [], idx = []; rows.flat().forEach(p => pos.push(...p)); for (let a = 0; a < 10; a++) for (let b = 0; b < 32; b++) { const q = a * 33 + b; idx.push(q, q + 1, q + 33, q + 1, q + 34, q + 33); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); add(g, 'PaintThigh', main, k.kneeBone);
    tube(rows[10], .006, 'PaintThighBand', P.stripe, k.kneeBone, 64);
  }
  if (!boot || rings.length < 4) return tint();
  /* 6. boot shaft: crossed laces, two buckled straps, ochre plates */
  const shaft = !P.laces ? [] : rings.slice(1, Math.floor(rings.length * (P.straps ? .68 : .96))).filter((_, i) => i % 2 === 0);
  shaft.forEach(Rg => { eyelet(rp(Rg, .58, Y(.0045)), bf, 'steel'); eyelet(rp(Rg, -.58, Y(.0045)), bf, 'steel'); });
  for (let i = 0; i < shaft.length - 1; i++) for (const side of [1, -1]) tube([rp(shaft[i], .58 * side, Y(.006)), rp(shaft[i], 0, Y(.009), (shaft[i + 1].y - shaft[i].y) / 2), rp(shaft[i + 1], -.58 * side, Y(.006))], .0028, 'PaintShaftLace', P.laces, bf, 10);
  const strap = (frac, half) => {
    const Rg = rings[Math.round((rings.length - 1) * frac)], rows = [];
    for (const [off, dy] of [[.004, -half], [.0095, -half * .8], [.0095, half * .8], [.004, half]]) rows.push(Array.from({ length: 33 }, (_, i) => rp(Rg, i * Math.PI / 16, Y(off), Y(dy))));
    const pos = [], idx = []; rows.flat().forEach(p => pos.push(...p)); for (let a = 0; a < 3; a++) for (let b = 0; b < 32; b++) { const q = a * 33 + b; idx.push(q, q + 1, q + 33, q + 1, q + 34, q + 33); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); add(g, 'PaintStrap', boot && main === 'charcoal' ? 'charcoal' : /gloss|metal|cloth/.test(main) ? 'charcoal' : 'tan', bf);
    for (const dy of [-half * .55, half * .55]) stitch(Array.from({ length: 25 }, (_, i) => rp(Rg, i * Math.PI / 12, Y(.0102), Y(dy))), 'PaintStrapStitch', 'tan', bf, .011);
    const c = rp(Rg, s * .72, Y(.0125)), w = .012, h = half * 1.15, wire = (pts, closed, r) => { const g2 = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y]) => V([Y(x), Y(y), 0])), closed, 'catmullrom', .15), 40, Y(r), 6, closed); g2.rotateY(s * .72); g2.translate(...c); add(g2, 'PaintBuckle', 'steel', bf); };
    wire([[-w, -h], [0, -h * 1.04], [w, -h], [w * 1.06, 0], [w, h], [0, h * 1.04], [-w, h], [-w * 1.06, 0]], true, .0025);
    wire([[-w, 0], [0, 0], [w * .85, 0]], false, .0018);
  };
  (P.straps || []).forEach((frac, i) => strap(frac, i ? .0095 : .0125));
  const plate = (p, yaw, r, stretch) => {
    const g = new THREE.CylinderGeometry(Y(r), Y(r * 1.16), Y(.007), 6); g.rotateX(Math.PI / 2); g.scale(1, stretch, 1); g.rotateY(yaw); g.translate(...p); add(g, 'PaintPlate', P.plates, p[1] > ymin + Y(.10) ? bf : foot);
    for (const dy of [-r * .55 * stretch, r * .55 * stretch]) { const n = new THREE.SphereGeometry(Y(.0026), 8, 6); n.translate(p[0] + Math.sin(yaw) * Y(.0048), p[1] + Y(dy), p[2] + Math.cos(yaw) * Y(.0048)); add(n, 'PaintRivet', 'steel', p[1] > ymin + Y(.10) ? bf : foot); }
  };
  if (P.plates) {
  const mid = rings[Math.round((rings.length - 1) * .46)]; plate(rp(mid, s * 2.0, Y(.0055)), s * 2.0, .019, 1.3);
  const q = Math.round(.17 * NS); plate([cx + s * width(q, soleOut + Y(.0026)), sbAt(q) + Y(.026), sl[q].z], s * Math.PI / 2, .021, 1.15);
  }
  if (P.toe) {
  const toeQ = Math.round(.93 * NS), toe = [-1, -.5, 0, .5, 1].map(x => [cx + x * width(toeQ, soleOut) * .8, sbAt(toeQ) + Y(.002), sl[toeQ].z + Y(.008) * (1 - x * x)]);
  tube(toe, .0065, 'PaintToePlate', P.toe, foot, 20);
  }
  tint();

  /* 7. paint light and wear into the vertex colours of this shoe */
  function tint() {
    const zmin = sl[0].z, zmax = sl[NS].z;
    for (let i = from; i < parts.length; i++) {
      const part = parts[i], g = part.geo, p = g.attributes.position, c = g.attributes.color;
      if (!c) continue;
      if (!part.paint) part.paint = part.name === 'ShoeSole' || /ShoeWelt|SolePlatform/.test(part.name) ? P.sole : /Buckle|Eyelet|Hardware/.test(part.name) ? 'steel' : /Collar/.test(part.name) && P.collar ? P.collar : /Collar|HeelCounter/.test(part.name) && main === 'charcoal' ? 'rubber' : main;
      g.computeBoundingBox(); const n = g.attributes.normal;
      for (let v = 0; v < p.count; v++) {
        const u = (p.getZ(v) - zmin) / (zmax - zmin), h = p.getY(v) - ymin, up = n ? Math.abs(n.getY(v)) : 0;
        let k = 0.72 + 0.34 * sstepF(0, Y(.085), h);                        /* cool shade low, lighter toward the top */
        k += 0.10 * up;
        const toeWear = sstepF(.82, .98, u), heelWear = 1 - sstepF(.04, .18, u);
        k += (toeWear + heelWear) * (h < Y(.05) ? .24 : 0);                 /* worn edges */
        if (u > .66 && u < .82 && h < Y(.085)) k -= .20 * Math.max(0, Math.sin((u - .66) / .16 * Math.PI * 3)); /* flex creases */
        const warm = sstepF(Y(.01), Y(.09), h);
        c.setXYZ(v, k * (0.98 + .08 * warm), k * 0.99, k * (1.03 - .10 * warm));
      }
    }
  }
}

/* ---- painted hats and helmets (same approved look): paint names per part plus built details ---- */
const HAT_KIT = {
  wide_brim_canvas_boonie_hat: { main: '#7a7a4e|cloth', trim: 'tan' },
  straw_canvas_sun_visor: { main: '#c9a86c|cloth', trim: 'tan' },
  colony_issue_baseball_cap: { main: '#41576e|cloth', trim: 'cream', patch: 'ochre' },
  neon_cat_ear_headband: { main: '#d1447f|gloss', trim: '#f2a8c9|gloss' },
  knit_fold_over_beanie: { main: '#7a5a4c|cloth', trim: 'tan', ribs: 1, patch: 'tan' },
  osha_rated_construction_hard_hat: { main: '#d99a1c|rubber', trim: 'charcoal' },
  high_cut_tactical_helmet_with_rails: { main: '#3c463a|rubber', trim: 'charcoal', plates: 1 },
  lightweight_recon_ballistic_helmet_with_flip_visor: { main: '#3a4048|rubber', trim: 'charcoal', plates: 1 },
  kevlar_pasgt_military_combat_helmet: { main: '#5a6138|cloth', trim: 'tan', plates: 1, camo: 1 }
};

function paintedHat(k) {
  const { S, parts, H, hg, line, surface, detail, oval, block, bandY, crownY, lerp } = k, P = HAT_KIT[S.hatPaint];
  if (!P) return;
  const add = (name, geos, paint) => { const from = parts.length; detail(name, geos, { kind: 'cloth', ck: 'headColor', double: true }); for (let i = from; i < parts.length; i++) parts[i].paint = paint; };
  const dashes = (y, paint, extra = .0035) => { const n = 46, list = []; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, b = (i + .55) / n * 2 * Math.PI; list.push(line([surface(a, y, extra * H), surface((a + b) / 2, y, extra * H), surface(b, y, extra * H)], .0009 * H)); } add('HatStitch', list, paint); };
  const mid = lerp(bandY, crownY, .5);
  if (hg === 'bucket') { add('HatBandPaint', [line(Array.from({ length: 41 }, (_, i) => surface(i * Math.PI / 20, bandY + .010 * H, .0022 * H)), .0042 * H, true)], P.trim); dashes(bandY + .0215 * H, 'lace'); }
  if (hg === 'bucket') {
    add('HatLoops', Array.from({ length: 10 }, (_, i) => { const q = surface(i * Math.PI / 5 + .2, bandY + .010 * H, .0065 * H), g = block(0, 0, 0, .005, .017, .004); g.rotateY(i * Math.PI / 5 + .2); g.translate(...q); return g; }), 'charcoal');
    add('HatVents', [-1.25, -1.6, 1.25, 1.6].map(a => { const g = new THREE.TorusGeometry(.0035 * H, .0012 * H, 5, 10); g.rotateY(a); g.translate(...surface(a, mid + .012 * H, .002 * H)); return g; }), 'steel');
  }
  if (hg === 'army') dashes(bandY + .012 * H, 'lace', .0042);
  if (P.plates) {
    add('HelmetBandStrap', [line(Array.from({ length: 41 }, (_, i) => surface(i * Math.PI / 20, bandY + .022 * H, .003 * H)), .0038 * H, true)], P.trim);
    add('HelmetRivets', [.7, -.7, 1.57, -1.57, 2.45, -2.45].map(a => oval(...surface(a, bandY + .022 * H, .0075 * H), .0032, .0032, .0032)), 'steel');
  }
  if (P.patch) { const a = hg === 'beanie' ? .55 : 0, y = bandY + (hg === 'beanie' ? .016 : .024) * H, g = block(0, 0, 0, .026, .017, .003); g.rotateY(a); g.translate(...surface(a, y, .005 * H)); add('HatPatch', [g], P.patch); }
  if (P.ribs) add('BeanieRibs', Array.from({ length: 44 }, (_, i) => { const a = i / 44 * 2 * Math.PI, c = Math.cos(a), t = Math.min(1, Math.max(0, (.85 - c) / .7)), lv = k.lvl - .024 * t * t * (3 - 2 * t) * H; return line([.003, .011, .019].map(h => { const r = k.hatRadius(a, lv + h * H) + .0040 * H; return [Math.sin(a) * r, lv + h * H, k.cz + Math.cos(a) * r]; }), .0011 * H); }), P.main);

  /* paint every part of the hat and put light and wear in its vertex colours */
  const mine = parts.filter(p => /Head|Crown|Helmet|Hat|Brim|Animal|Vent|Adjustment|Beanie|Bandana|Mounted/.test(p.name) && !/Lens|Shield$|FaceShield|Reflective/.test(p.name) && p.kind !== 'lens' && p.kind !== 'reflect');
  let y0 = 1e9, y1 = -1e9;
  mine.forEach(p => { p.geo.computeBoundingBox(); y0 = Math.min(y0, p.geo.boundingBox.min.y); y1 = Math.max(y1, p.geo.boundingBox.max.y); });
  mine.forEach(p => {
    if (!p.paint) p.paint = /Netting|Rail|Goggle|Buckle|Clasp|ChinStrap$|Light$|Earpro|Protection|Pivot/.test(p.name) ? (/ChinStrap$/.test(p.name) ? 'charcoal' : 'steel') : /Seam|Stitch|Button/.test(p.name) ? 'tan' : /Lining|Band$|Rim|Lug|Cuff/.test(p.name) ? (/Cuff/.test(p.name) ? P.main : P.trim) : P.main;
    const g = p.geo, pos = g.attributes.position, n = g.attributes.normal;
    const uv = new Float32Array(pos.count * 2), col = new Float32Array(pos.count * 3);
    for (let v = 0; v < pos.count; v++) {
      const x = pos.getX(v), y = pos.getY(v), z = pos.getZ(v), ny = n ? n.getY(v) : 0, nx = n ? Math.abs(n.getX(v)) : 0;
      uv[v * 2] = (nx > .7 ? z : x) * 5 + .3; uv[v * 2 + 1] = (Math.abs(ny) > .7 ? z : y) * 5 + .2;
      let t = .74 + .36 * (y - y0) / Math.max(.001, y1 - y0) + .06 * Math.abs(ny);
      if (P.camo && p.paint === P.main) { const c = Math.sin(x * 95 + Math.sin(y * 70) * 2) + Math.sin(z * 80 + y * 55); if (c > .55) { col.set([t * .62, t * .60, t * .48], v * 3); continue; } if (c < -.8) { col.set([t * 1.28, t * 1.12, t * .86], v * 3); continue; } }
      col.set([t * 1.02, t, t * .99], v * 3);
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    p.kind = 'cloth'; p.ck = 'headColor'; p.pk = undefined; p.tex = false;
  });
}
