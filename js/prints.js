/* Printed shirts and patterned bottoms from the painted clothing libraries (PF-GS, PF-FL).
   Art is loaded up front; each garment gets its own painted texture and texture coordinates. */
const PRINT_ITEMS = {
  gs01: { base: '#384b46', second: '#637b64', art: { w: .6, top: .27, maxH: .43 } },
  gs02: { base: '#323d55', second: '#466b91', art: { w: .56, top: .24, maxH: .45 } },
  gs03: { base: '#e0d6bf', second: '#ae9470', art: { w: .48, top: .24, maxH: .45 } },
  gs04: { base: '#272d35', second: '#444851', art: { w: .62, top: .25, maxH: .42 } },
  gs05: { base: '#e0d6bf', second: '#804d40', art: { w: .55, top: .24, maxH: .45 }, trim: 'second' },
  gs06: { base: '#735b43', second: '#ae9470', art: { w: .52, top: .22, maxH: .46 }, grease: 1 },
  gs07: { base: '#272d35', second: '#444851', art: { w: .48, top: .26, maxH: .45 }, trim: 'second' },
  gs08: { base: '#323d55', second: '#466b91', cover: 1, over: 1, sleeve: .58 },
  gs09: { base: '#272d35', second: '#444851', art: { w: .66, top: .24, maxH: .45 }, trim: 'second' },
  gs10: { base: '#444851', second: '#b16f59', art: { w: .9, top: .2, maxH: .32 }, trim: 'second', placket: [3, .32] },
  gs11: { base: '#272d35', second: '#31545b', art: { w: .5, top: .24, maxH: .45 }, mesh: 1 },
  gs12: { base: '#e0d6bf', second: '#466b91', art: { w: .34, top: .25, maxH: .28 }, sleeve: .72, sleeveColor: 'second', raglan: 1, trim: 'second' },
  gs13: { base: '#637b64', second: '#384b46', art: { w: .24, top: .25, off: .2 }, placket: [3, .28], shoulders: 1, trim: 'second' },
  gs14: { base: '#444851', second: '#79818b', art: { panel: 1, w: .78, top: .16, maxH: .55 }, wash: 1, over: 1, sleeve: .56 },
  gs15: { base: '#31545b', second: '#323d55', art: { w: .66, top: .24, maxH: .42 }, sides: 1, tight: 1 },
  gs16: { base: '#735b43', second: '#ae9470', all: 1, sleeve: .42 },
  gs17: { base: '#272d35', second: '#444851', art: { w: .56, top: .23, maxH: .45 } },
  gs18: { base: '#272d35', second: '#444851', art: { w: .8, top: .1, maxH: .42 }, tight: 1, trim: 'second' },
  gs19: { base: '#384b46', second: '#323d55', cover: 1, trim: 'second' },
  gs20: { base: '#323d55', second: '#cfb36e', art: { w: .52, top: .25, maxH: .42 }, command: 1, stand: 1, trim: 'second' },
  gs21: { base: '#31545b', second: '#272d35', art: { w: .34, top: .2, off: .14, maxH: .65 }, tight: 1, trim: 'second' },
  gs22: { base: '#272d35', second: '#444851', art: { w: .66, top: .14, maxH: .4 }, sides: 1, tight: 1 },
  gs23: { base: '#323d55', second: '#466b91', art: { w: .66, top: .22, maxH: .48 } },
  gs24: { base: '#272d35', second: '#31545b', art: { w: .34, top: .24, off: -.16 }, shinobi: 1, stand: 1 },
  fl01: { second: '#323d55', accent: '#d8c3a0', size: 9, patch: 1 },
  fl02: { second: '#323d55', size: 20 },
  fl03: { second: '#272d35', size: 11, pleats: 1 },
  fl04: { second: '#323d55', size: 8 },
  fl05: { second: '#466b91', size: 10 },
  fl06: { second: '#384b46', size: 6, det: [{ s: 2, u: [.78, .97], a: .2, w: 2.1 }] },
  fl07: { second: '#735b43', accent: '#e0d6bf', size: 9, paperbag: 1 },
  fl08: { second: '#849db0', size: 7, waist: 'main' },
  fl09: { second: '#444851', size: 10, det: [{ s: 2, u: [.02, .82], a: 0, w: 1.5 }] },
  fl10: { second: '#323d55', accent: '#d8c3a0', size: 8, cargo: 1 },
  fl11: { second: '#31545b', size: 10, det: [{ s: 2, u: [.0, .62], a: .1, w: 1.8 }] },
  fl12: { second: '#444851', accent: '#cfb36e', size: 12, buttons: 1 },
  fl13: { second: '#31545b', size: 9, det: [{ s: -1, u: [.12, .4], a: .35, w: 1.0 }], band: [.3, .34] },
  fl14: { second: '#ae9470', size: 10, det: [{ s: 1, u: [.52, .96], a: .8, w: 2.2 }], flat: 1 },
  fl15: { second: '#31545b', size: 10, det: [{ s: 2, u: [.0, .93], a: 0, w: .75 }] },
  fl16: { second: '#272d35', size: 9, det: [{ s: 2, u: [-.02, .27], a: 0, w: 1.3 }] },
  fl17: { second: '#323d55', size: 6, det: [{ s: 2, u: [.04, .96], a: .25, w: 1.6 }] },
  fl18: { second: '#272d35', accent: '#cfb36e', size: 11, piping: 1, badge: 1 },
  fl19: { second: '#384b46', size: 6, det: [{ s: 2, u: [.08, .42], a: 0, w: 1.0 }], knees: 1 },
  fl20: { second: '#31545b', size: 7, circuit: 1 },
  fl21: { second: '#272d35', size: 11, pleats: 1, det: [{ s: 2, u: [.04, .27], a: .9, w: 1.7 }] },
  fl22: { second: '#272d35', size: 9, det: [{ s: 2, u: [.5, .97], a: .35, w: 1.8 }], knees: 1 },
  fl23: { second: '#323d55', accent: '#c0c9c3', size: 10, bands: 1 },
  fl24: { second: '#444851', size: 7, det: [{ s: 2, u: [.06, .36], a: 1.1, w: 1.8 }], band: [.36, .4] }
};
for (const [id, d] of Object.entries(PRINT_ITEMS)) d.kind = id.startsWith('gs') ? 'shirt' : 'bottom';
const PRINT_ART = {}, PRINT_MATS = new Map();
window.printsReady = Promise.all(Object.entries(PRINT_ITEMS).flatMap(([id, d]) =>
  (d.kind === 'shirt' ? [id] : [id + '_tile'].concat(d.patch || d.cargo || d.circuit || d.det || d.paperbag || d.badge ? [id + '_detail'] : [])).map(n => new Promise((ok, no) => {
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
function printMaterial(key, canvas, repeat, cut) {
  const t = new THREE.CanvasTexture(canvas); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  PRINT_MATS.set(key, new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: .93, metalness: 0, skinning: true, side: THREE.DoubleSide, alphaTest: cut ? .4 : 0 }));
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

/* loose drop-shoulder cut: the cloth hangs straight from the chest and back, and the sleeves stand off the arm */
function printOversize(mine, J, u) {
  const ax = Math.abs(J[6].x), zc = J[2].z, armpit = J[6].y - 4.5 * u, N = 48, step = u, y0 = J[0].y - 8 * u, M = Math.ceil((J[6].y + 3 * u - y0) / step);
  const sm = q => { q = Math.max(0, Math.min(1, q)); return q * q * (3 - 2 * q); };
  const at = (x, z) => ((Math.atan2(x, z - zc) / (2 * Math.PI)) * N + N) % N;
  /* the outer surface of the torso, by direction and height */
  const R = Array.from({ length: M }, () => new Array(N).fill(0));
  for (const part of mine.filter(p => /^(Top|TopB|TopTail)$/.test(p.name))) { const a = part.geo.attributes.position, ix = part.geo.index.array;
    for (let t = 0; t < ix.length; t += 3) for (let q = 0; q < 10; q++) { const w = [[1,0,0],[0,1,0],[0,0,1],[.5,.5,0],[0,.5,.5],[.5,0,.5],[.34,.33,.33],[.67,.17,.16],[.16,.67,.17],[.17,.16,.67]][q];
      let x = 0, y = 0, z = 0; for (let c = 0; c < 3; c++) { const i = ix[t + c]; x += w[c] * a.getX(i); y += w[c] * a.getY(i); z += w[c] * a.getZ(i); }
      if (Math.abs(x) > ax * .95) continue; const m = Math.round((y - y0) / step), n = Math.round(at(x, z)) % N; if (m >= 0 && m < M) R[m][n] = Math.max(R[m][n], Math.hypot(x, z - zc)); } }
  for (const row of R) { if (!row.some(v => v)) continue; for (let n = 0; n < N; n++) if (!row[n]) for (let q = 1; q < N; q++) { const v = row[(n + q) % N] || row[(n - q + N) % N]; if (v) { row[n] = v; break; } } }
  const env = new Array(N).fill(0);
  for (let m = 0; m < M; m++) { const y = y0 + m * step; if (y < armpit + u && y > armpit - 6 * u) for (let n = 0; n < N; n++) env[n] = Math.max(env[n], R[m][n]); }
  for (let p = 0; p < 3; p++) { const c = env.slice(); for (let n = 0; n < N; n++) env[n] = Math.max(c[n] * .97, (c[(n + N - 1) % N] + c[n] + c[(n + 1) % N]) / 3); }
  /* how far the cloth has to move out to hang straight; every layer at a spot moves the same distance, so none cross */
  let D = R.map(row => row.map((r, n) => r ? Math.max(0, env[n] - r) : 0));
  for (let p = 0; p < 3; p++) D = D.map((row, m) => row.map((v, n) => (v * 2 + row[(n + 1) % N] + row[(n + N - 1) % N] + D[Math.max(0, m - 1)][n] + D[Math.min(M - 1, m + 1)][n]) / 6));
  const push = (y, n) => { const fm = Math.max(0, Math.min(M - 1.001, (y - y0) / step)), m = Math.floor(fm), t = fm - m, i = Math.floor(n) % N, s = n - Math.floor(n), j = (i + 1) % N;
    return (D[m][i] * (1 - s) + D[m][j] * s) * (1 - t) + (D[m + 1][i] * (1 - s) + D[m + 1][j] * s) * t; };
  for (const part of mine) { const a = part.geo.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i);
    const arm = sm((Math.abs(x) - (ax - 2 * u)) / (5 * u)), low = sm((armpit + 1.5 * u - y) / (4 * u)), neck = sm((J[6].y + 1.6 * u - y) / (3 * u));
    const r = Math.hypot(x, z - zc) || 1e-6, k = 1 + (push(y, at(x, z)) * low + .45 * u * neck) * (1 - arm) / r;
    let nx = x * k, ny = y, nz = zc + (z - zc) * k;
    if (arm > 0) { const dy = y - J[6].y, dz = z - J[6].z, rr = Math.hypot(dy, dz) || 1e-6, grow = .55 * u * arm / rr; ny += dy * grow - .12 * u * arm; nz += dz * grow; }
    a.setXYZ(i, nx, ny, nz); }
    a.needsUpdate = true; part.geo.computeVertexNormals(); }
}
/* a band standing on the top edge of a garment piece: a stand collar, or the gathered top of paperbag shorts */
function printRing(parts, sources, name, cz, maxR, h, lean, wave) {
  const N = 72, V = [], top = new Array(N).fill(null);
  for (const part of parts.filter(p => sources.test(p.name || '') && p.geo)) { const A = part.geo.attributes;
    for (let i = 0; i < A.position.count; i++) { const x = A.position.getX(i), y = A.position.getY(i), z = A.position.getZ(i), r = Math.hypot(x, z - cz);
      if (r > maxR) continue;
      V.push({ b: ((Math.round(Math.atan2(x, z - cz) / (2 * Math.PI) * N) % N) + N) % N, r, y, si: [0, 1, 2, 3].map(c => A.skinIndex.array[i * 4 + c]), sw: [0, 1, 2, 3].map(c => A.skinWeight.array[i * 4 + c]) }); } }
  if (!V.length) return null;
  /* in every direction: the height of the top edge, and the widest point just under it */
  for (const v of V) if (!top[v.b] || v.y > top[v.b].y) top[v.b] = Object.assign({}, v);
  for (const v of V) if (wave && v.y > top[v.b].y - h) top[v.b].r = Math.max(top[v.b].r, v.r);
  for (let p = 0; p < N; p++) if (!top[p]) for (let q = 1; q < N; q++) { const t = top[(p + q) % N] || top[(p - q + N) % N]; if (t) { top[p] = t; break; } }
  const smooth = k => top.map((t, i) => [-3, -2, -1, 0, 1, 2, 3].reduce((a, d) => a + top[(i + d + N) % N][k], 0) / 7), Rm = smooth('r'), Y0 = smooth('y');
  const pos = [], nr = [], si = [], sw = [], idx = [], rows = 4;
  for (let j = 0; j <= rows; j++) for (let i = 0; i < N; i++) { const q = j / rows, an = i * 2 * Math.PI / N, sx = Math.sin(an), sz = Math.cos(an);
    const rr = Math.max(Rm[i], top[i].r) + lean * q + (wave ? wave * q * Math.sin(an * 18) : 0) + h * .1;
    pos.push(sx * rr, Y0[i] - h * .2 + h * q * 1.2, cz + sz * rr); nr.push(sx, 0, sz); si.push(...top[i].si); sw.push(...top[i].sw); }
  for (let j = 0; j < rows; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N; idx.push(a, b, a + N, b, b + N, a + N); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nr, 3));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(si), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Float32Array(sw), 4)); g.setIndex(idx);
  const part = { geo: g, name, kind: 'cloth', double: true }; parts.push(part); return part;
}
/* small raised hardware (buttons, buckles, tie tails) on the front or side of a garment */
function printBox(parts, sources, name, from, dir, size, bone) {
  const meshes = parts.filter(p => sources.test(p.name || '') && p.geo).map(p => new THREE.Mesh(p.geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })));
  const hit = new THREE.Raycaster(new THREE.Vector3(...from), new THREE.Vector3(...dir).normalize()).intersectObjects(meshes, false)[0];
  if (!hit) return null;
  const g = new THREE.BoxGeometry(...size).toNonIndexed(), p = hit.point.clone().addScaledVector(new THREE.Vector3(...dir).normalize(), -size[2] * .35);
  g.rotateY(Math.atan2(-dir[0], -dir[2])); g.translate(p.x, p.y, p.z);
  const n = g.attributes.position.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { si[i * 4] = bone; sw[i * 4] = 1; }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.setIndex(Array.from({ length: n }, (_, i) => i));
  const part = { geo: g, name, kind: 'cloth', double: true }; parts.push(part); return part;
}

function applyPrint(k) {
  const { S, H, J, Y, parts, stripOn } = k, id = S.print, d = PRINT_ITEMS[id];
  if (!d) return;
  if (d.kind === 'denim') return applyDenim(k, d, id);
  const u = H / 70, sex = J[13].x > 0 ? 1 : 1, key = id + ':' + (d.paint ? S.sex + ':' : '') + [H.toFixed(3), J[13].x.toFixed(4), J[2].z.toFixed(4)].join(',');
  const isArm = b => b === 6 || b === 7 || b === 10 || b === 11;
  if (d.kind === 'shirt') {
    const mine = parts.filter(p => /^(Top|OuterFastener)/.test(p.name || '') && p.name !== 'TopUnderShirt' && p.geo);
    const bodyGeo = mine.filter(p => /^(Top|TopB|TopTail)$/.test(p.name));
    if (d.cutout) for (let i = parts.length - 1; i >= 0; i--) if (parts[i].name === 'TopUnderShirt') parts.splice(i, 1); // open and see-through cloth shows the body
    if (d.over) printOversize(mine, J, u);
    let lo = 1e9, hi = -1e9, half = 0;
    const armpit = J[6].y - 4.5 * u;
    for (const part of bodyGeo) { const a = part.geo.attributes.position; for (let i = 0; i < a.count; i++) { const x = Math.abs(a.getX(i)), y = a.getY(i);
      if (x < Math.abs(J[6].x) * 1.02) { lo = Math.min(lo, y); hi = Math.max(hi, y); } if (y < armpit && y > armpit - 6 * u) half = Math.max(half, Math.min(x, Math.abs(J[6].x) * 1.05)); } }
    const W = 1024, FW = 448, torsoH = hi - lo, spanX = half * 2 * 1.12, px = FW / spanX, py = W / torsoH, chest = half * 2;
    const cv = printCanvas(W, W), c = cv.getContext('2d');
    printCloth(c, 0, 0, FW * 2, W, d.base, 11);
    printCloth(c, FW * 2, 0, W - FW * 2, W / 2, d.sleeveColor === 'second' ? d.second : d.base, 23);
    printCloth(c, FW * 2, W / 2, W - FW * 2, W / 2, d.second, 37);
    const art = PRINT_ART[id];
    /* a point on a panel: x in chest widths from the middle, y as a fraction of the torso from the top */
    const at = (panel, x, y) => [panel * FW + FW / 2 + x * chest * px, y * torsoH * py];
    const poly = (panel, pts, fill, alpha = 1) => { c.save(); c.beginPath(); c.rect(panel * FW, 0, FW, W); c.clip(); c.globalAlpha = alpha; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(...at(panel, x, y)) : c.moveTo(...at(panel, x, y))); c.closePath(); c.fillStyle = fill; c.fill(); c.restore(); };
    const line = (panel, pts, colour, width) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(...at(panel, x, y)) : c.moveTo(...at(panel, x, y))); c.strokeStyle = colour; c.lineWidth = width; c.stroke(); };
    const dot = (panel, x, y, r, fill) => { const [a, b] = at(panel, x, y); c.beginPath(); c.arc(a, b, r, 0, 7); c.fillStyle = fill; c.fill(); };
    if (d.wash) for (let i = 0; i < 60; i++) { const x = (i * 197) % (FW * 2), y = (i * 331) % W, r = 30 + (i * 53) % 90, g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(150,158,168,.20)'); g.addColorStop(1, 'rgba(150,158,168,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    if (d.cover) for (const [x0, w, h] of [[0, FW, W], [FW, FW, W], [FW * 2, W - FW * 2, W / 2]]) { c.save(); c.beginPath(); c.rect(x0, 0, w, h); c.clip();
        const sc = Math.max(w / art.width, h / art.height) * 1.08; c.drawImage(art, x0 + (w - art.width * sc) / 2, (h - art.height * sc) / 2, art.width * sc, art.height * sc); c.restore(); }
    if (d.all) { const tw = 11 * u, th = tw * art.height / art.width;
      for (const [x0, x1, y1] of [[0, FW * 2, W], [FW * 2, W, W / 2]]) { c.save(); c.beginPath(); c.rect(x0, 0, x1 - x0, y1); c.clip();
        for (let row = 0, y = -th * .4 * py; y < y1; row++, y += th * 1.04 * py) for (let x = x0 - (row % 2) * tw * px * .5; x < x1; x += tw * px * 1.02) c.drawImage(art, x, y, tw * px, th * py);
        c.restore(); }
      c.fillStyle = 'rgba(40,28,20,.55)'; c.fillRect(FW / 2 - .55 * u * px, 0, 1.1 * u * px, W);
      for (const q of [-.55, .55]) { c.fillStyle = d.second; c.fillRect(FW / 2 + q * u * px - 1.5, 0, 3, W); } }
    for (const p of [0, 1]) {
      if (d.mesh) for (const q of [-1, 1]) { poly(p, [[q * .34, .2], [q * .62, .12], [q * .62, 1], [q * .3, 1]], '#1c2228'); for (let y = .2; y < 1; y += .022) for (let x = .34; x < .56; x += .045) dot(p, q * x, y, 2.6, d.second); line(p, [[q * .34, .2], [q * .3, 1]], d.second, 4); }
      if (d.sides) for (const q of [-1, 1]) { poly(p, [[q * .34, .18], [q * .62, .12], [q * .62, 1], [q * .36, 1], [q * .27, .6]], d.second); line(p, [[q * .34, .18], [q * .27, .6], [q * .36, 1]], id === 'gs22' ? '#d89d76' : '#92c1b8', 3); }
      if (d.raglan) for (const q of [-1, 1]) { poly(p, [[q * .13, 0], [q * .62, 0], [q * .62, .34], [q * .42, .3]], d.second); line(p, [[q * .13, 0], [q * .42, .3]], '#323d55', 4); }
      if (d.shoulders) { poly(p, [[.1, 0], [.62, 0], [.62, .2], [.14, .15]], d.second); poly(p, [[-.1, 0], [-.62, 0], [-.62, .12], [-.14, .09]], d.second); line(p, [[.14, .15], [.62, .2]], '#e0d6bf', 2); }
      if (d.command) { poly(p, [[-.62, 0], [.62, 0], [.62, .18], [0, .23], [-.62, .18]], '#272d35'); line(p, [[-.62, .18], [0, .23], [.62, .18]], d.second, 7); for (const q of [-1, 1]) line(p, [[q * .33, .2], [q * .3, 1]], d.second, 3); }
      if (d.grease) for (const [x, y, r] of [[-.22, .84, 26], [.18, .9, 34], [.31, .76, 18], [-.05, .95, 22]]) { const [a, b] = at(p, x * (p ? -1 : 1), y), g = c.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, 'rgba(46,32,22,.75)'); g.addColorStop(1, 'rgba(46,32,22,0)'); c.fillStyle = g; c.fillRect(a - r, b - r, r * 2, r * 2); }
    }
    if (d.placket) { const [n, len] = d.placket; poly(0, [[-.045, 0], [.045, 0], [.045, len], [-.045, len]], 'rgba(30,26,24,.35)'); for (const q of [-.045, .045]) line(0, [[q, 0], [q, len]], 'rgba(235,225,200,.55)', 2); for (let i = 0; i < n; i++) dot(0, 0, len * (.28 + i * .62 / Math.max(1, n - 1)), 6, '#d8c3a0'); }
    if (d.shinobi) { poly(0, [[-.20, .02], [.12, .02], [.36, .55], [.24, 1], [-.02, 1], [.06, .56]], d.second); line(0, [[.12, .02], [.36, .55], [.24, 1]], '#92c1b8', 7); }
    if (d.art) { const A = d.art; let w = chest * A.w, h = w * art.height / art.width; const maxH = torsoH * (A.maxH || 1); if (h > maxH) { w *= maxH / h; h = maxH; }
      c.drawImage(art, (A.panel || 0) * FW + FW / 2 + ((A.off || 0) * chest - w / 2) * px, torsoH * A.top * py, w * px, h * py); }
    if (d.paint) d.paint({ c, at, poly, line, dot, W, FW, px, py, torsoH, chest, u, female: S.sex === 'female' });
    printMaterial(key, cv, false, d.cutout);
    const clampU = (x, a, b) => Math.max(a, Math.min(b, x));
    if (d.stand) { const ring = printRing(parts, /^Top(Collar|Rim)?$/, 'TopStandCollar', J[3].z + .4 * u, 4.2 * u, 1.55 * u, -.12 * u, 0); if (ring) mine.push(ring); }
    for (const part of mine) {
      const trim = /Hem|Rim|Collar|Stitch|Cuff|Fastener/.test(part.name) && !(d.hemBody && /Hem/.test(part.name));
      const trimV = d.trim === 'second' || d.trim2 && new RegExp(d.trim2).test(part.name) ? .25 : .75;
      printUV(part, key, (P, N, bone) => {
        const cx = (P[0][0] + P[1][0] + P[2][0]) / 3, sleeve = isArm(bone) && Math.abs(cx) > Math.abs(J[6].x) * .98;
        if (trim && !d.all && !d.cover) return P.map(p => [.90 + (((p[0] / u) % 6 + 6) % 6) / 80, trimV + (((p[1] / u) % 6 + 6) % 6) / 60]);
        if ((d.all || d.cover) && (sleeve || trim)) return P.map(p => [clampU(FW / W / 2 + (p[2] - J[6].z) * px / W, .002, FW / W - .002), clampU(1 - (torsoH * .22 + Math.abs(p[0]) - Math.abs(J[6].x)) / torsoH, .002, .998)]);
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
  const second = flat(':second', d.second), accent = flat(':accent', d.accent || d.second);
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
    if (d.waist !== 'main' && /Waistband|BeltLoop/.test(part.name)) { printUV(part, second, (P) => P.map(p => [p[0] / (6 * u), p[1] / (6 * u)])); continue; }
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
  /* artwork laid along a leg: cut out of the cloth, so the fabric shows round it. s: 1 left, -1 right, 2 both */
  if (d.det) { const art = PRINT_ART[id + '_detail'], f = printCanvas(art.width, art.height); f.getContext('2d').drawImage(art, 0, 0); printMaterial(key + ':det', f, false, true);
    for (const D of d.det) for (const s of D.s === 2 ? [1, -1] : [D.s]) { const [u0, u1] = D.u, R = 3.3 * u, hw = D.w * u;
      cut([p => s * p[0], lower, p => legU(p) - u0, p => u1 - legU(p), p => hw - Math.abs(legAng(p) - D.a) * R], .0026, key + ':det', (P) => P.map(p => [.5 - s * (legAng(p) - D.a) * R / (2 * hw), 1 - (legU(p) - u0) / (u1 - u0)])); } }
  if (d.band) cut([lower, p => legU(p) - d.band[0], p => d.band[1] - legU(p)], .0032, second, null, .85);
  if (d.knees) cut([lower, p => 1 - Math.hypot((legU(p) - .50) / .095, (Math.abs(p[0]) - Math.abs(legX(p))) / (2.3 * u)), p => p[2] - J[13].z], .0022, second);
  if (d.bands) for (const t of [.68, .76, .88]) cut([lower, p => legU(p) - t, p => t + .035 - legU(p)], .002, accent);
  if (d.piping) { for (const s of [1, -1]) cut([p => s * p[0], lower, p => .24 * u - legAng(p) * 3.3 * u, p => .24 * u + legAng(p) * 3.3 * u, p => .97 - legU(p)], .0065, accent);
    cut([p => p[1] - (J[0].y - .04 * u), p => J[0].y + .44 * u - p[1]], .007, accent); }
  const front = (name, x, y, size) => printBox(parts, /^Bottom/, name, [x, y, J[0].z + 14 * u], [0, 0, -1], size, 0);
  const tint = (part, paintKey) => { if (part) printUV(part, paintKey, (P) => P.map(p => [p[0] / (2 * u), p[1] / (2 * u)])); };
  const waistY = () => { let y = -1e9; for (const p of parts.filter(p => /^BottomWaistband$/.test(p.name))) { const a = p.geo.attributes.position; for (let i = 0; i < a.count; i++) y = Math.max(y, a.getY(i)); } return y > -1e9 ? y : J[0].y + u; };
  if (d.extra) d.extra({ parts, u, J, key, second, accent, cut, lower, legU, legAng, legX, waistY });
  if (d.buttons) { const y = waistY() - .6 * u; for (const x of [-.75, .75]) tint(front('BottomButton', x * u, y, [.55 * u, .55 * u, .25 * u]), accent); }
  if (d.badge) { const art = PRINT_ART[id + '_detail'], f = printCanvas(art.width, art.height); f.getContext('2d').drawImage(art, 0, 0); printMaterial(key + ':badge', f, false, true);
    const bx = 3.0 * u, by = J[13].y - .4 * u, r = 1.0 * u;
    cut([p => p[2] - J[13].z, p => r - Math.abs(p[0] - bx), p => r - Math.abs(p[1] - by)], .003, key + ':badge', (P) => P.map(p => [.5 + (p[0] - bx) / (2 * r), .5 + (p[1] - by) / (2 * r)])); }
  if (d.paperbag) { const ring = printRing(parts, /^BottomWaistband$/, 'BottomPaperbag', J[0].z, 12 * u, 1.0 * u, .3 * u, .16 * u); if (ring) printUV(ring, key, wrap(ring), .95);
    const y = waistY() - 1.5 * u; tint(front('BottomTieKnot', 0, y, [1.2 * u, 1.0 * u, .6 * u]), accent);
    for (const s of [1, -1]) { tint(front('BottomTieLoop' + s, s * .95 * u, y + .1 * u, [1.1 * u, .55 * u, .25 * u]), accent); tint(front('BottomTieTail' + s, s * .45 * u, y - 1.7 * u, [.42 * u, 2.4 * u, .25 * u]), accent); } }
  if (d.cargo) for (const t of [.29, .74]) for (const s of [1, -1]) { const q = t + .016, j = s > 0 ? 13 : 16, y = J[j].y - (J[j].y - J[j + 2].y) * q, x = J[j].x + (J[j + 1].x - J[j].x) * Math.min(1, q) + s * .6 * u;
    tint(printBox(parts, /^Bottom/, 'BottomBuckle', [x, y, J[j].z + 14 * u], [0, 0, -1], [1.5 * u, 1.0 * u, .45 * u], q < .5 ? j : j + 1), accent); }
}
