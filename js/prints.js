/* Printed shirts and patterned bottoms from the painted clothing libraries (PF-GS, PF-FL).
   Art is loaded up front; each garment gets its own painted texture and texture coordinates. */
const PRINT_ITEMS = {
  gs01: { kind: 'shirt', base: '#384b46', second: '#637b64', place: 'front' },
  gs14: { kind: 'shirt', base: '#444851', second: '#79818b', place: 'back', wash: true, sleeve: .56 },
  gs16: { kind: 'shirt', base: '#735b43', second: '#ae9470', place: 'all', sleeve: .42 },
  gs24: { kind: 'shirt', base: '#272d35', second: '#31545b', place: 'shinobi' },
  fl01: { kind: 'bottom', second: '#323d55', accent: '#d8c3a0', size: 9, patch: 1 },
  fl03: { kind: 'bottom', second: '#272d35', accent: '#899da4', size: 11, pleats: 1 },
  fl10: { kind: 'bottom', second: '#323d55', accent: '#d8c3a0', size: 8, cargo: 1 },
  fl20: { kind: 'bottom', second: '#31545b', accent: '#92c1b8', size: 7, circuit: 1 }
};
const PRINT_ART = {}, PRINT_MATS = new Map();
window.printsReady = Promise.all(Object.entries(PRINT_ITEMS).flatMap(([id, d]) =>
  (d.kind === 'shirt' ? [id] : [id + '_tile'].concat(d.patch || d.cargo || d.circuit ? [id + '_detail'] : [])).map(n => new Promise((ok, no) => {
    const im = new Image(); im.onload = () => { PRINT_ART[n] = im; ok(); }; im.onerror = () => no(new Error('missing print ' + n)); im.src = 'assets/prints/' + n + '.png';
  })))).then(() => true);

function printCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
/* soft brush strokes over a flat colour, so plain cloth matches the other painted items */
function printCloth(c, x0, y0, w, h, hex, seed) {
  const n = parseInt(hex.slice(1), 16), rgb = [n >> 16, n >> 8 & 255, n & 255];
  const mix = (to, k) => 'rgb(' + rgb.map((v, i) => Math.round(v + (to[i] - v) * k)).join(',') + ')';
  const d = mix([22, 26, 52], .34), l = mix([255, 236, 196], .24);
  const rnd = () => ((seed = seed * 1664525 + 1013904223 | 0) >>> 0) / 4294967296;
  c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip(); c.fillStyle = hex; c.fillRect(x0, y0, w, h);
  for (let i = 0; i < w * h / 2600; i++) { c.save(); c.translate(x0 + rnd() * w, y0 + rnd() * h); c.rotate(-1.2 + rnd() * .7); c.globalAlpha = .07 + rnd() * .11; c.fillStyle = rnd() < .5 ? d : l;
    const a = 30 + rnd() * 60, b = 6 + rnd() * 18; c.beginPath(); c.ellipse(0, 0, a, b, 0, 0, 7); c.fill(); c.restore(); }
  c.restore();
}
function printMat(key) { return PRINT_MATS.get(key); }
function printMaterial(key, canvas, repeat) {
  const t = new THREE.CanvasTexture(canvas); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  PRINT_MATS.set(key, new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: .93, metalness: 0, skinning: true, side: THREE.DoubleSide }));
}

/* new texture coordinates for a garment piece; fn gets the three corners of a triangle and returns their uvs */
function printUV(part, key, fn, shade = 1) {
  const g = part.geo, p = g.attributes.position, nr = g.attributes.normal, ix = g.index.array, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array;
  const uv = new Float32Array(p.count * 2), col = new Float32Array(p.count * 3);
  for (let t = 0; t < ix.length; t += 3) {
    const v = [ix[t], ix[t + 1], ix[t + 2]], P = v.map(i => [p.getX(i), p.getY(i), p.getZ(i)]), N = [0, 1, 2].map(c => v.reduce((a, i) => a + nr.array[i * 3 + c], 0) / 3);
    const bone = [0, 1, 2, 3].reduce((m, c) => sw[v[0] * 4 + c] > sw[v[0] * 4 + m] ? c : m, 0);
    fn(P, N, si[v[0] * 4 + bone]).forEach((q, e) => { uv[v[e] * 2] = q[0]; uv[v[e] * 2 + 1] = q[1]; });
  }
  for (let i = 0; i < p.count; i++) { const s = shade * (1 + .05 * Math.abs(nr.getY(i))); col.set([s, s, s], i * 3); }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  part.paint = 'print:' + key; part.kind = 'cloth'; part.tex = false; part.pk = undefined;
}

function applyPrint(k) {
  const { S, H, J, Y, parts, stripOn } = k, id = S.print, d = PRINT_ITEMS[id];
  if (!d) return;
  const u = H / 70, sex = J[13].x > 0 ? 1 : 1, key = id + ':' + [H.toFixed(3), J[13].x.toFixed(4), J[2].z.toFixed(4)].join(',');
  const isArm = b => b === 6 || b === 7 || b === 10 || b === 11;
  if (d.kind === 'shirt') {
    const mine = parts.filter(p => /^(Top|OuterFastener)/.test(p.name || '') && p.name !== 'TopUnderShirt' && p.geo);
    const bodyGeo = mine.filter(p => /^(Top|TopB|TopTail)$/.test(p.name));
    let lo = 1e9, hi = -1e9, half = 0;
    const armpit = J[6].y - 4.5 * u;
    for (const part of bodyGeo) { const a = part.geo.attributes.position; for (let i = 0; i < a.count; i++) { const x = Math.abs(a.getX(i)), y = a.getY(i);
      if (x < Math.abs(J[6].x) * 1.02) { lo = Math.min(lo, y); hi = Math.max(hi, y); } if (y < armpit && y > armpit - 6 * u) half = Math.max(half, Math.min(x, Math.abs(J[6].x) * 1.05)); } }
    const W = 1024, FW = 448, torsoH = hi - lo, spanX = half * 2 * 1.12, px = FW / spanX, py = W / torsoH;
    const cv = printCanvas(W, W), c = cv.getContext('2d');
    printCloth(c, 0, 0, FW * 2, W, d.base, 11);
    printCloth(c, FW * 2, 0, W - FW * 2, W / 2, d.base, 23);
    printCloth(c, FW * 2, W / 2, W - FW * 2, W / 2, d.second, 37);
    const art = PRINT_ART[id];
    /* draw art with its true proportions on a panel: width and top edge given in metres */
    const put = (panel, widthM, topM, offM = 0, maxH = 1e9) => { let w = widthM, h = w * art.height / art.width; if (h > maxH) { w *= maxH / h; h = maxH; }
      c.drawImage(art, panel * FW + FW / 2 + (offM - w / 2) * px, topM * py, w * px, h * py); };
    const chest = half * 2;
    if (d.wash) { c.save(); for (let i = 0; i < 60; i++) { const x = (i * 197) % (FW * 2), y = (i * 331) % W, r = 30 + (i * 53) % 90, g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(150,158,168,.20)'); g.addColorStop(1, 'rgba(150,158,168,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } c.restore(); }
    if (d.place === 'front') put(0, chest * .64, torsoH * .27, 0, torsoH * .43);
    if (d.place === 'back') put(1, chest * .78, torsoH * .16, 0, torsoH * .55);
    if (d.place === 'all') { const tw = 11 * u, th = tw * art.height / art.width;
      for (const [x0, x1, y1] of [[0, FW * 2, W], [FW * 2, W, W / 2]]) { c.save(); c.beginPath(); c.rect(x0, 0, x1 - x0, y1); c.clip();
        for (let row = 0, y = -th * .4 * py; y < y1; row++, y += th * 1.04 * py) for (let x = x0 - (row % 2) * tw * px * .5; x < x1; x += tw * px * 1.02) c.drawImage(art, x, y, tw * px, th * py);
        c.restore(); }
      c.fillStyle = 'rgba(40,28,20,.55)'; c.fillRect(FW / 2 - .55 * u * px, 0, 1.1 * u * px, W); c.strokeStyle = d.second; c.lineWidth = 3;
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(FW / 2 + s * .55 * u * px, 0); c.lineTo(FW / 2 + s * .55 * u * px, W); c.stroke(); } }
    if (d.place === 'shinobi') { const P = (x, y) => [FW / 2 + x * chest * px, y * torsoH * py];
      const poly = (pts, fill) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(...P(x, y)) : c.moveTo(...P(x, y))); c.closePath(); c.fillStyle = fill; c.fill(); };
      poly([[-.20, .02], [.12, .02], [.36, .55], [.24, 1], [-.02, 1], [.06, .56]], d.second);
      c.strokeStyle = '#92c1b8'; c.lineWidth = 7; c.beginPath(); [[.12, .02], [.36, .55], [.24, 1]].forEach(([x, y], i) => i ? c.lineTo(...P(x, y)) : c.moveTo(...P(x, y))); c.stroke();
      put(0, chest * .34, torsoH * .24, -chest * .16); }
    printMaterial(key, cv);
    const clampU = (x, a, b) => Math.max(a, Math.min(b, x));
    for (const part of mine) {
      const trim = /Hem|Rim|Collar|Stitch|Cuff|Fastener/.test(part.name);
      printUV(part, key, (P, N, bone) => {
        const cx = (P[0][0] + P[1][0] + P[2][0]) / 3, sleeve = isArm(bone) && Math.abs(cx) > Math.abs(J[6].x) * .98;
        if (trim && d.place !== 'all') return P.map(p => [.90 + (p[0] / u % 6) / 80, d.place === 'shinobi' ? .25 : .75 + (p[1] / u % 6) / 60]);
        if (d.place === 'all' && (sleeve || trim)) return P.map(p => [clampU(FW / W / 2 + (p[2] - J[6].z) * px / W, .002, FW / W - .002), clampU(1 - (torsoH * .22 + Math.abs(p[0]) - Math.abs(J[6].x)) / torsoH, .002, .998)]);
        if (sleeve || trim) return P.map(p => [clampU(.9375 + (p[2] - J[6].z) / (9 * u) * .06, .876, .999), clampU(.75 + (Math.abs(p[0]) - Math.abs(J[6].x)) / (30 * u) * .48, .51, .99)]);
        const back = N[2] < 0, pan = back ? 1 : 0;
        return P.map(p => { const x = (back ? -p[0] : p[0]) * px / W; return [clampU(pan * FW / W + FW / W / 2 + x, pan * FW / W + .002, (pan + 1) * FW / W - .002), clampU(1 - (hi - p[1]) / torsoH, .002, .998)]; });
      }, trim ? .86 : 1);
    }
    return;
  }
  /* bottoms: the fabric tile wraps round each leg at its true size */
  const tile = PRINT_ART[id + '_tile'];
  const cv = printCanvas(512, 512), c = cv.getContext('2d'); c.drawImage(tile, 0, 0, 512, 512); printMaterial(key, cv, true);
  const flat = (name, hex) => { const f = printCanvas(128, 128); printCloth(f.getContext('2d'), 0, 0, 128, 128, hex, 5); printMaterial(key + name, f, true); return key + name; };
  const second = flat(':second', d.second), accent = flat(':accent', d.accent);
  const mine = parts.filter(p => /^(Bottom|BackPocket|SideStripe|Fly|Pocket|Cargo|Knee)/.test(p.name || '') && p.geo);
  const crotch = J[13].y - 3 * u;
  const wrap = part => (P) => {
    const cx = (P[0][0] + P[1][0] + P[2][0]) / 3, cy = (P[0][1] + P[1][1] + P[2][1]) / 3, leg = cy < crotch, side = cx > 0 ? 13 : 16;
    const R = (leg ? 3.3 : 5.6) * u, n = Math.max(1, Math.round(2 * Math.PI * R / (d.size * u))), step = 2 * Math.PI * R / n;
    const ang = P.map(p => { let t = 0; if (leg) { const q = Math.max(0, Math.min(1, (J[side].y - p[1]) / (J[side].y - J[side + 1].y))), ax = J[side].x + (J[side + 1].x - J[side].x) * q; t = Math.atan2(p[0] - ax, p[2] - J[side].z); } else t = Math.atan2(p[0], p[2] - J[0].z); return t; });
    for (let e = 1; e < 3; e++) { while (ang[e] - ang[0] > Math.PI) ang[e] -= 2 * Math.PI; while (ang[e] - ang[0] < -Math.PI) ang[e] += 2 * Math.PI; }
    return P.map((p, e) => [ang[e] / (2 * Math.PI) * n, p[1] / step]);
  };
  for (const part of mine) {
    if (/Stitch|SideStripe|Fly/.test(part.name)) { printUV(part, key, wrap(part), .72); continue; }
    if (/Waistband|BeltLoop/.test(part.name)) { printUV(part, second, (P) => P.map(p => [p[0] / (6 * u), p[1] / (6 * u)])); continue; }
    if (d.cargo && /Flap/.test(part.name)) { printUV(part, second, (P) => P.map(p => [p[0] / (6 * u), p[1] / (6 * u)])); continue; }
    printUV(part, key, wrap(part), /Hem|Rim|Seam/.test(part.name) ? .84 : 1);
  }
  /* patches, pleats, colour blocks and straps cut from the cloth itself */
  const BOT = /^(Bottom|BottomB)$/, legU = p => (J[13].y - p[1]) / (J[13].y - J[15].y);
  const legX = p => { const q = Math.max(0, Math.min(1, legU(p))), j = p[0] > 0 ? 13 : 16; return J[j].x + (J[j + 1].x - J[j].x) * q; };
  const isLeg = b => b >= 13, lower = (p, b) => (isLeg(b) || b === 0) ? 1 : -1;
  const legAng = p => Math.atan2(p[2] - J[13].z, Math.abs(p[0]) - Math.abs(legX(p)));
  let n = 0;
  const cut = (fields, lift, paintKey, uvf, shade = 1) => { const name = 'BottomPrint' + (n++); const before = parts.length; stripOn(BOT, name, fields, Y(lift), { c: '#ffffff', ck: null, tex: false }); if (parts.length > before) printUV(parts[parts.length - 1], paintKey, uvf || ((P) => P.map(p => [p[0] / (6 * u), p[1] / (6 * u)])), shade); };
  if (d.patch) {
    const art = PRINT_ART[id + '_detail'], f = printCanvas(256, 256), g = f.getContext('2d');
    g.drawImage(tile, 0, 0, 256, 256); g.drawImage(art, 2, 2, 252, 252); printMaterial(key + ':patch', f);
    const r = 1.25 * u, px = Math.abs(J[13].x) - .15 * u, py = J[13].y - .1 * u;
    cut([p => p[2] - J[13].z, p => r - Math.hypot(p[0] - px, p[1] - py)], .0022, key + ':patch', (P) => P.map(p => [.5 + (p[0] - px) / (2 * r), .5 + (p[1] - py) / (2 * r)]));
  }
  if (d.pleats) for (const x of [1.5, 2.6]) for (const s of [1, -1]) cut([p => p[2] - J[13].z, p => .09 * u - Math.abs(p[0] - s * (x + Math.max(0, J[13].y + 2 * u - p[1]) / u * .02) * u), p => p[1] - (J[13].y - 4.5 * u), p => J[0].y + 1.0 * u - p[1]], .0018, second);
  if (d.cargo) {
    cut([lower, p => legU(p) - .42, p => .60 - legU(p), p => p[2] - J[13].z], .0018, second);
    for (const t of [.29, .74]) cut([lower, p => legU(p) - t, p => t + .032 - legU(p)], .003, second, null, .8);
    for (const t of [.29, .74]) cut([lower, p => legU(p) - (t - .006), p => t + .038 - legU(p), p => p[2] - J[13].z, p => .75 * u - Math.abs(Math.abs(p[0]) - Math.abs(legX(p)) - .6 * u)], .0042, accent);
    const art = PRINT_ART[id + '_detail'], f = printCanvas(256, 128), g = f.getContext('2d'); g.drawImage(tile, 0, 0, 256, 128); g.drawImage(art, 2, 2, 252, 124); printMaterial(key + ':flap', f);
    const hw = 1.55 * u, hh = hw * art.height / art.width, py = J[13].y - .30 * (J[13].y - J[14].y);
    cut([lower, p => .9 - Math.abs(legAng(p) - .25), p => hw - Math.abs((p[2] - J[13].z) - .4 * u), p => hh - Math.abs(p[1] - py)], .0034, key + ':flap', (P) => P.map(p => [.5 + (p[0] > 0 ? -1 : 1) * ((p[2] - J[13].z) - .4 * u) / (2 * hw), .5 + (p[1] - py) / (2 * hh)]));
  }
  if (d.circuit) {
    const art = PRINT_ART[id + '_detail'], f = printCanvas(256, 256), g = f.getContext('2d'); g.drawImage(tile, 0, 0, 256, 256); g.drawImage(art, 28, 8, 200, 240); printMaterial(key + ':circuit', f);
    const top = J[13].y + .5 * u, h = 5.5 * u;
    for (const s of [1, -1]) cut([p => s * p[0], lower, p => .8 - Math.abs(legAng(p)), p => top - p[1], p => p[1] - (top - h)], .0022, key + ':circuit', (P) => P.map(p => [.5 - s * (p[2] - J[13].z) / (4.6 * u), 1 - (top - p[1]) / h]));
  }
}
