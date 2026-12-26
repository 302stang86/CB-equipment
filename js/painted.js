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
function paintedMat(name) {
  if (PAINT_MATS.has(name)) return PAINT_MATS.get(name);
  const p = PAINT_PALETTE[name], N = 512, cv = document.createElement('canvas'); cv.width = cv.height = N;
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
  if (name === 'sage' || name === 'lace') { c.globalAlpha = .09; for (let k = 0; k < N; k += 8) { c.fillStyle = p.d; c.fillRect(k, 0, 2, N); c.fillStyle = p.l; c.fillRect(0, k, N, 2); } c.globalAlpha = 1; }
  if (name === 'charcoal' || name === 'tan') for (let i = 0; i < 70; i++) dab(p.l, .22, 14 + rnd() * 34, 1.6, rnd() * 3, rnd() * N, rnd() * N);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: p.rough, metalness: p.metal || 0, skinning: true, side: THREE.DoubleSide });
  PAINT_MATS.set(name, m); return m;
}

/* The shape changes that make the two pilot items. */
const PAINT_SHAPE = { canvas: { st: 0.026, shaft: 0.012 }, combat: { st: 0.031, shaft: 0.175, bands: 0 } };

function paintedShoe(k) {
  const { S, parts, from, addW, upPt, rings, sl, NS, width, sbAt, soleOut, ymin, cx, s, fb, sb, bf, Y, sstepF } = k;
  const boot = S.shoePaint === 'combat', main = boot ? 'charcoal' : 'sage', foot = () => fb;
  /* 1. drop the plain laces and trim that the painted details replace */
  const drop = boot ? /^(Laces|VampEyelet|BootEyelet|ShoeQuarterPanel|QuarterStitch|BootTread|ShoeTread)$/ : /^(Laces|VampEyelet|ShoeQuarterPanel|QuarterStitch|ShoeTread|ShoeTongue)$/;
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
  const vamp = [.44, .52, .60, .68].map(u => Math.round(u * NS)), at = (q, th, d = .0045) => upPt(q, th, Y(d));
  const L = 1.02, R = Math.PI - 1.02;
  vamp.forEach(q => { eyelet(at(q, L, .0035), foot, 'steel', true); eyelet(at(q, R, .0035), foot, 'steel', true); });
  for (let i = 0; i < vamp.length - 1; i++) for (const [a, b] of [[L, R], [R, L]]) tube([at(vamp[i], a), at(Math.round((vamp[i] + vamp[i + 1]) / 2), Math.PI / 2, .0085), at(vamp[i + 1], b)], .0028, 'PaintLace', laceMat, foot, 12);
  tube([at(vamp[0], L), at(vamp[0], Math.PI / 2, .008), at(vamp[0], R)], .0028, 'PaintLace', laceMat, foot, 12);
  /* 3. eyelet facings, toe seam and welt stitching */
  for (const th of [L - .2, R + .2]) stitch([.40, .48, .56, .64, .72].map(u => at(Math.round(u * NS), th, .0028)), 'PaintFacingStitch', 'lace', foot);
  if (!boot) {
    const moc = [];
    for (let i = 0; i <= 5; i++) moc.push(at(Math.round((.58 + .06 * i) * NS), .62 + .03 * i, .0032));
    for (let i = 1; i <= 5; i++) moc.push(at(Math.round(.90 * NS), .77 + (Math.PI - 1.54) * i / 6, .0032));
    for (let i = 5; i >= 0; i--) moc.push(at(Math.round((.58 + .06 * i) * NS), Math.PI - .62 - .03 * i, .0032));
    tube(moc.map(p => [p[0], p[1] - Y(.0012), p[2]]), .0022, 'PaintMocSeam', 'sage', foot, 60); stitch(moc.map(p => [p[0], p[1] + Y(.0012), p[2]]), 'PaintMocStitch', 'lace', foot);
  }
  for (const side of [-1, 1]) {
    const welt = []; for (let q = 2; q <= NS - 2; q += 4) welt.push([cx + side * width(q, soleOut + Y(.0022)), sbAt(q) - Y(.0045), sl[q].z]);
    stitch(welt, 'PaintWeltStitch', 'lace', foot, .0095);
    /* box-and-cross reinforcing stitch at the side */
    const th = side > 0 ? .50 : Math.PI - .50, qa = Math.round(.38 * NS), qb = Math.round(.46 * NS), lo = side > 0 ? -.2 : .2, box = [at(qa, th + lo), at(qb, th + lo), at(qb, th - lo), at(qa, th - lo)];
    for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]]) stitch([box[i], box[j]], 'PaintBoxStitch', 'lace', foot, .006);
  }
  /* 4. sole: midsole stripe, and on the boot a row of chunky lugs */
  const around = (y, grow) => { const pts = []; for (let q = 0; q <= NS; q += 4) pts.push([cx + width(q, soleOut + grow), y, sl[q].z]); for (let q = NS; q >= 0; q -= 4) pts.push([cx - width(q, soleOut + grow), y, sl[q].z]); return pts; };
  const stTall = sbAt(Math.round(NS * .5)) - ymin;
  tube(around(ymin + stTall * .62, Y(.0016)), boot ? .0034 : .0022, 'PaintSoleStripe', boot ? 'charcoal' : 'tan', foot, 90);
  if (boot) {
    for (let q = 5; q <= NS - 5; q += 6) for (const side of [-1, 1]) {
      const x = cx + side * width(q, soleOut), g = new THREE.CylinderGeometry(Y(.0062), Y(.0075), stTall * .42, 8); g.scale(1, 1, 1.25); g.translate(x - side * Y(.0035), ymin + stTall * .21, sl[q].z); add(g, 'PaintLug', 'rubber');
    }
  }
  const top = rings.length ? rings[rings.length - 1] : null;
  const rp = (Rg, t, off, dy = 0) => [Rg.px + (Rg.rxs + off) * Math.sin(t), Rg.y + dy, Rg.pz + (Rg.rzs + off) * Math.cos(t)];
  /* 5. heel pull loop */
  if (top) { const g = new THREE.TorusGeometry(Y(.0075), Y(.0027), 6, 14); g.scale(1, 1.5, 1); g.rotateY(Math.PI / 2); g.translate(...rp(top, Math.PI, Y(.003), -Y(.004))); add(g, 'PaintHeelLoop', 'tan', bf); }
  if (!boot || rings.length < 5) return tint();
  /* 6. boot shaft: crossed laces, two buckled straps, ochre plates */
  const shaft = rings.slice(1, Math.floor(rings.length * .68)).filter((_, i) => i % 2 === 0);
  shaft.forEach(Rg => { eyelet(rp(Rg, .58, Y(.0045)), bf, 'steel'); eyelet(rp(Rg, -.58, Y(.0045)), bf, 'steel'); });
  for (let i = 0; i < shaft.length - 1; i++) for (const side of [1, -1]) tube([rp(shaft[i], .58 * side, Y(.006)), rp(shaft[i], 0, Y(.009), (shaft[i + 1].y - shaft[i].y) / 2), rp(shaft[i + 1], -.58 * side, Y(.006))], .0028, 'PaintShaftLace', 'rubber', bf, 10);
  const strap = (frac, half) => {
    const Rg = rings[Math.round((rings.length - 1) * frac)], rows = [];
    for (const [off, dy] of [[.004, -half], [.0095, -half * .8], [.0095, half * .8], [.004, half]]) rows.push(Array.from({ length: 33 }, (_, i) => rp(Rg, i * Math.PI / 16, Y(off), Y(dy))));
    const pos = [], idx = []; rows.flat().forEach(p => pos.push(...p)); for (let a = 0; a < 3; a++) for (let b = 0; b < 32; b++) { const q = a * 33 + b; idx.push(q, q + 1, q + 33, q + 1, q + 34, q + 33); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); add(g, 'PaintStrap', 'charcoal', bf);
    for (const dy of [-half * .55, half * .55]) stitch(Array.from({ length: 25 }, (_, i) => rp(Rg, i * Math.PI / 12, Y(.0102), Y(dy))), 'PaintStrapStitch', 'tan', bf, .011);
    const c = rp(Rg, s * .72, Y(.0125)), w = .012, h = half * 1.15, wire = (pts, closed, r) => { const g2 = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y]) => V([Y(x), Y(y), 0])), closed, 'catmullrom', .15), 40, Y(r), 6, closed); g2.rotateY(s * .72); g2.translate(...c); add(g2, 'PaintBuckle', 'steel', bf); };
    wire([[-w, -h], [0, -h * 1.04], [w, -h], [w * 1.06, 0], [w, h], [0, h * 1.04], [-w, h], [-w * 1.06, 0]], true, .0025);
    wire([[-w, 0], [0, 0], [w * .85, 0]], false, .0018);
  };
  strap(.93, .0125); strap(.70, .0095);
  const plate = (p, yaw, r, stretch) => {
    const g = new THREE.CylinderGeometry(Y(r), Y(r * 1.16), Y(.007), 6); g.rotateX(Math.PI / 2); g.scale(1, stretch, 1); g.rotateY(yaw); g.translate(...p); add(g, 'PaintPlate', 'ochre', p[1] > ymin + Y(.10) ? bf : foot);
    for (const dy of [-r * .55 * stretch, r * .55 * stretch]) { const n = new THREE.SphereGeometry(Y(.0026), 8, 6); n.translate(p[0] + Math.sin(yaw) * Y(.0048), p[1] + Y(dy), p[2] + Math.cos(yaw) * Y(.0048)); add(n, 'PaintRivet', 'steel', p[1] > ymin + Y(.10) ? bf : foot); }
  };
  const mid = rings[Math.round((rings.length - 1) * .46)]; plate(rp(mid, s * 2.0, Y(.0055)), s * 2.0, .019, 1.3);
  const q = Math.round(.17 * NS); plate([cx + s * width(q, soleOut + Y(.0026)), sbAt(q) + Y(.026), sl[q].z], s * Math.PI / 2, .021, 1.15);
  const toeQ = Math.round(.93 * NS), toe = [-1, -.5, 0, .5, 1].map(x => [cx + x * width(toeQ, soleOut) * .8, sbAt(toeQ) + Y(.002), sl[toeQ].z + Y(.008) * (1 - x * x)]);
  tube(toe, .0065, 'PaintToePlate', 'ochre', foot, 20);
  tint();

  /* 7. paint light and wear into the vertex colours of this shoe */
  function tint() {
    const zmin = sl[0].z, zmax = sl[NS].z;
    for (let i = from; i < parts.length; i++) {
      const part = parts[i], g = part.geo, p = g.attributes.position, c = g.attributes.color;
      if (!c) continue;
      if (!part.paint) part.paint = part.name === 'ShoeSole' || /ShoeWelt|SolePlatform/.test(part.name) ? (boot ? 'rubber' : 'cream') : /Buckle|Eyelet|Hardware/.test(part.name) ? 'steel' : /Tongue|Collar|HeelCounter/.test(part.name) ? (boot ? 'rubber' : 'sage') : main;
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
