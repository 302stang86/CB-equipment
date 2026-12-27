/* The missed catalog lower body items. lx01 and lx02 are printed shorts, lx05 and lx06 use the denim leg cuts, sk01 and sk02 are skirts. */
const lxCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const lxTwill = (hex, dark, light, step = 5) => lxCanvas(512, 512, (g, w, h) => { printCloth(g, 0, 0, w, h, hex, 17); g.lineWidth = 1.6; for (let i = -h; i < w; i += step) { g.strokeStyle = (i / step) % 2 ? dark : light; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); } });
const lxLeather = hex => lxCanvas(512, 512, (g, w, h) => { printCloth(g, 0, 0, w, h, hex, 29); let s = 5; const r = () => ((s = s * 1664525 + 1013904223 | 0) >>> 0) / 4294967296;
  for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, l = 30 + r() * 90; g.strokeStyle = r() < .55 ? 'rgba(200,205,225,.10)' : 'rgba(0,0,0,.28)'; g.lineWidth = 2 + r() * 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * .4, y + 12 - r() * 24, x + l, y + r() * 26 - 13); g.stroke(); } });

/* geometry helpers for small sewn-on parts, weighted to one bone */
const lxPart = (parts, name, geo, bone, spec, uvPaint) => { let g = geo.index ? geo.toNonIndexed() : geo; const c = g.attributes.position.count, si = new Uint16Array(c * 4), sw = new Float32Array(c * 4); for (let i = 0; i < c; i++) { si[i * 4] = bone; sw[i * 4] = 1; }
  if (!g.attributes.normal) g.computeVertexNormals(); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.setIndex(Array.from({ length: c }, (_, i) => i)); const part = Object.assign({ geo: g, name, kind: 'cloth', double: true }, spec); parts.push(part); if (uvPaint) printUV(part, uvPaint, P => P.map(p => [p[0] * 4, p[1] * 4]), 1); return part; };
const lxTube = (pts, r, closed = false, seg) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), closed), seg || pts.length * 5, r, 7, closed);
const lxSnap = (parts, from, dir, out = 0) => { const m = parts.filter(p => /^Bottom/.test(p.name || '') && p.geo).map(p => new THREE.Mesh(p.geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }))), d = new THREE.Vector3(...dir).normalize(), h = new THREE.Raycaster(new THREE.Vector3(...from), d).intersectObjects(m, false)[0]; return h ? h.point.clone().addScaledVector(d, -out).toArray() : null; };

PRINT_ITEMS.lx01 = { kind: 'bottom', second: '#8c7449', accent: '#4d4232', size: 9, waist: 'main', extra(k) {
  const { parts, u, J, key, second, accent, cut, lower, legU, legAng, legX, waistY } = k;
  for (let i = parts.length - 1; i >= 0; i--) if (/^(Bottom)?.*(Cargo|Flap|Snap|BeltLoop|PocketBox|SidePocket)/.test(parts[i].name || '') && /Bottom|Pocket|Cargo/.test(parts[i].name)) parts.splice(i, 1);
  /* bellows cargo pockets with a dark flap and tab */
  const R = 4.2 * u, tile = PRINT_ART.lx01_tile, pk = lxCanvas(256, 288, (g, w, h) => { g.drawImage(tile, 0, 0, w, h); g.fillStyle = 'rgba(30,20,5,.16)'; g.fillRect(w * .40, h * .3, w * .2, h * .7); g.strokeStyle = 'rgba(40,28,10,.55)'; g.lineWidth = 9; g.strokeRect(5, 5, w - 10, h - 10); g.strokeStyle = '#eadcb4'; g.lineWidth = 3; g.setLineDash([10, 7]); g.strokeRect(18, 18, w - 36, h - 36); g.beginPath(); for (const x of [.4, .6]) { g.moveTo(w * x, h * .3); g.lineTo(w * x, h * .96); } g.stroke(); }); printMaterial(key + ':pk', pk);
  const fl = lxCanvas(256, 96, (g, w, h) => { printCloth(g, 0, 0, w, h, '#8c7449', 3); g.strokeStyle = 'rgba(40,28,10,.6)'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); g.strokeStyle = '#eadcb4'; g.lineWidth = 3; g.setLineDash([10, 7]); g.strokeRect(14, 14, w - 28, h - 28); g.setLineDash([]); for (const x of [.2, .8]) { g.fillStyle = '#3a3122'; g.beginPath(); g.arc(w * x, h * .6, 12, 0, 7); g.fill(); g.fillStyle = '#b9a88a'; g.beginPath(); g.arc(w * x, h * .6, 7, 0, 7); g.fill(); } }); printMaterial(key + ':fl', fl);
  const box = (s, a, y, w, h, lift, face) => cut([p => s * p[0], lower, p => w / 2 - Math.abs(legAng(p) - a) * R, p => h / 2 - Math.abs(p[1] - y)], lift, face, P => P.map(p => [.5 - s * (legAng(p) - a) * R / w, .5 + (p[1] - y) / h]));
  for (const s of [1, -1]) { const y = J[13].y - .27 * (J[13].y - J[15].y); box(s, .12, y, 5.2 * u, 5.6 * u, .0062, key + ':pk'); box(s, .12, y + 2.5 * u, 5.6 * u, 1.9 * u, .0098, key + ':fl'); }
  /* drawcord */
  const wy = waistY() - .75 * u; for (const s of [1, -1]) { const p = lxSnap(parts, [s * .55 * u, wy, J[0].z + 16 * u], [0, 0, -1], .14 * u); if (!p) continue; const q = lxSnap(parts, [s * 1.0 * u, wy - 4.2 * u, J[0].z + 16 * u], [0, 0, -1], .2 * u) || p;
    lxPart(parts, 'BottomCord' + s, lxTube([p, [p[0] + s * .3 * u, p[1] - 1.3 * u, Math.max(p[2], q[2]) + .1 * u], q], .13 * u), 0, {}, accent); lxPart(parts, 'BottomAglet' + s, new THREE.CylinderGeometry(.19 * u, .17 * u, .7 * u, 8).translate(q[0], q[1] - .3 * u, q[2]), 0, {}, accent); } } };

PRINT_ITEMS.lx02 = { kind: 'bottom', second: '#8fb0cf', accent: '#c98b52', size: 9, waist: 'main', extra(k) {
  const { parts, u, J, key, second, accent, cut, lower, legU, legAng, legX, waistY } = k, front = p => p[2] - J[13].z;
  /* worn patches and small frayed rips */
  const worn = lxCanvas(256, 192, (g, w, h) => { const c = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w * .48); let s = 9; const r = () => ((s = s * 1664525 + 1013904223 | 0) >>> 0) / 4294967296; for (let i = 0; i < 420; i++) { const a = r() * 6.28, d = Math.sqrt(r()); g.strokeStyle = r() < .6 ? '#c9dbe9' : '#9db9d3'; g.lineWidth = 3 + r() * 3; const x = w / 2 + Math.cos(a) * d * w * .4, y = h / 2 + Math.sin(a) * d * h * .36; g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x + 12, y + r() * 6 - 3); g.stroke(); } g.fillStyle = '#33496a'; for (const y of [.42, .54]) { g.beginPath(); g.ellipse(w / 2, h * y, w * .2, h * .035, 0, 0, 7); g.fill(); } }); printMaterial(key + ':worn', worn, false, true);
  for (const [s, x, y, w, h] of [[1, 3.3, 3.4, 2.8, 2.1], [-1, 4.0, 2.4, 2.2, 1.5]]) { const cy = J[13].y + 1.2 * u - y * u; cut([front, p => w * u / 2 - Math.abs(p[0] - s * x * u), p => h * u / 2 - Math.abs(p[1] - cy)], .0026, key + ':worn', P => P.map(p => [.5 + (p[0] - s * x * u) / (w * u), .5 + (p[1] - cy) / (h * u)])); }
  /* copper topstitching: fly, yoke and front pockets */
  const st = (f, lo) => cut([front, p => .075 * u - Math.abs(f(p)), ...lo], .0024, accent, null, 1);
  for (const s of [1, -1]) st(p => (p[1] - (J[13].y + 1.9 * u)) + Math.pow(Math.max(0, s * p[0] - 2.4 * u) / (3.2 * u), 2) * 2.6 * u, [p => s * p[0] - 2.4 * u, p => p[1] - (J[13].y - 1.6 * u)]);
  const wy = waistY(); for (const d of [.7, 1.75]) { const p = lxSnap(parts, [0, wy - d * u, J[0].z + 16 * u], [0, 0, -1], .06 * u); if (p) lxPart(parts, 'BottomButton' + d, new THREE.CylinderGeometry(.36 * u, .4 * u, .22 * u, 16).rotateX(Math.PI / 2).translate(...p), 0, {}, accent); }
  lxFray(parts, J, u, key, second);
  for (let i = parts.length - 1; i >= 0; i--) if (/BeltLoop/.test(parts[i].name || '')) parts.splice(i, 1);
  /* the high waist sits over a tucked-in tank top */
  const T = TANK_HEM.f; for (const part of parts.filter(p => /^(Bottom|Fly|BackPocket)/.test(p.name || '') && p.geo)) { const a = part.geo.attributes.position, pad = /Button/.test(part.name) ? .017 : /Loop|Fly|Print|Stitch/.test(part.name) ? .014 : /Waistband/.test(part.name) ? .0115 : .005; for (let i = 0; i < a.count; i++) { const y = a.getY(i); if (y < .955) continue; const x = a.getX(i), z = a.getZ(i), r = Math.hypot(x, z) || 1, q = ((Math.atan2(x, z) / (2 * Math.PI) * 36) % 36 + 36) % 36, n = Math.floor(q), f = q - n, row = T[Math.max(0, Math.min(T.length - 1, Math.round((y - 1) / .02)))], need = row[n % 36] * (1 - f) + row[(n + 1) % 36] * f + pad, w = Math.min(1, (y - .955) / .035), want = r + Math.max(0, need - r) * w; a.setX(i, x * want / r); a.setZ(i, z * want / r); } a.needsUpdate = true; } } };

/* loose threads round the raw hem of each leg */
function lxFray(parts, J, u, key, paint) { const list = parts.filter(p => /^Bottom(B|Hem|Rim)?$/.test(p.name || '') && p.geo);
  for (const s of [1, -1]) { const N = 90, low = new Array(N).fill(null), cx = J[s > 0 ? 13 : 16].x, cz = J[13].z;
    for (const p of list) { const a = p.geo.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); if (x * s < .1 * u || y > J[13].y - .5 * u) continue; const b = Math.floor((Math.atan2(x - cx, z - cz) / (2 * Math.PI) + 1) % 1 * N); if (!low[b] || y < low[b][1]) low[b] = [x, y, z]; } }
    const pos = []; low.forEach((q, i) => { if (!q) return; for (let j = 0; j < 3; j++) { const r = .5 + .5 * Math.sin(i * 7.3 + j * 2.9), a = Math.atan2(q[0] - cx, q[2] - cz) + (j - 1) * .022, R = Math.hypot(q[0] - cx, q[2] - cz) + .06 * u, w = .03 * u / R * 2, l = (.45 + .55 * r) * u, o = .1 * u * Math.sin(i * 3.1 + j);
      pos.push(cx + Math.sin(a - w) * R, q[1] + .22 * u, cz + Math.cos(a - w) * R, cx + Math.sin(a + w) * R, q[1] + .22 * u, cz + Math.cos(a + w) * R, cx + Math.sin(a) * (R + .05 * u) + o, q[1] - l, cz + Math.cos(a) * (R + .05 * u)); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); lxPart(parts, 'BottomThreads' + s, g, s > 0 ? 13 : 16, {}, paint); } }

window.printsReady = window.printsReady.then(() => {
  PRINT_ART.lx01_tile = lxTwill('#b39a68', 'rgba(110,84,40,.28)', 'rgba(255,240,200,.22)'); PRINT_ART.lx02_tile = lxCanvas(512, 512, (g, w, h) => { g.drawImage(PRINT_ART.dn05_tile, 0, 0, w, h); g.fillStyle = 'rgba(110,150,195,.34)'; g.fillRect(0, 0, w, h); });
  PRINT_ART.lx05_tile = lxTwill('#2b2d3d', 'rgba(5,6,14,.3)', 'rgba(150,155,190,.12)', 6); PRINT_ART.lx06_tile = lxLeather('#2a2a33'); return true; });

/* hakama: sash with a gold edge, gold hem and pleat lines. Pleats are folded in after the cut is finished */
function lxHakama(k) { const { u, J, legLen, cut, side, lower, legU, legAng, mat, canvas, tile, parts } = k;
  const gold = mat(':gold', canvas(128, 64, (g, w, h) => { printCloth(g, 0, 0, w, h, '#c79a3e', 5); g.strokeStyle = 'rgba(255,235,170,.6)'; g.lineWidth = 3; for (let x = -h; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke(); } }), true), shade = mat(':fold', canvas(64, 64, g => printCloth(g, 0, 0, 64, 64, '#14151f', 5)), true);
  for (const s of [1, -1]) { cut([side(s), lower, p => legU(p) - .93, p => .965 - legU(p)], .006, gold); cut([side(s), lower, p => legU(p) - .975, p => .985 - legU(p)], .006, gold);
  } }
function lxFold(k) { const { u, J, parts, legU, legX } = k; for (const part of parts) { if (!/^Bottom/.test(part.name || '') || !part.geo || /Corset|Knot|Waistband|Button/.test(part.name)) continue; const a = part.geo.attributes.position;
    for (let i = 0; i < a.count; i++) { const p = [a.getX(i), a.getY(i), a.getZ(i)], t = Math.max(0, Math.min(1, legU(p) * 3)); if (t <= 0) continue; const lx = legX(p), dx = p[0] - lx, dz = p[2] - J[13].z, r = Math.hypot(dx, dz) || 1, th = Math.atan2(dz, Math.abs(p[0]) - Math.abs(lx)), f = ((th - .35) / .45) % 1, saw = f < 0 ? f + 1 : f, in0 = Math.min(1, Math.abs(p[0]) / (1.6 * u)), d = (.55 * (Math.abs(saw * 2 - 1) - .55)) * u * t * in0, C = part.geo.attributes.color; if (C && !/Knot/.test(part.name)) { const k2 = 1 - .5 * t * in0 * Math.pow(1 - Math.abs(saw * 2 - 1), 1.5) + .22 * t * Math.pow(Math.abs(saw * 2 - 1), 3); C.setXYZ(i, C.getX(i) * k2, C.getY(i) * k2, C.getZ(i) * k2); } a.setX(i, p[0] + dx / r * d); a.setZ(i, p[2] + dz / r * d); }
    a.needsUpdate = true; part.geo.computeVertexNormals(); } }
/* slashed legs: bound openings that show the skin */
function lxSlash(k) { const { u, J, legLen, cut, side, lower, legU, legAng, mat, canvas, tile, parts, width, run, stitch } = k;
  const face = mat(':slash', canvas(320, 160, (g, w, h) => { g.drawImage(tile, 0, 0, w, w); const lens = (rx, ry) => { g.beginPath(); g.moveTo(w / 2 - rx, h / 2 + 6); g.quadraticCurveTo(w / 2, h / 2 - ry * 2, w / 2 + rx, h / 2 - 6); g.quadraticCurveTo(w / 2, h / 2 + ry * 2, w / 2 - rx, h / 2 + 6); g.closePath(); }; lens(136, 46); g.lineWidth = 12; g.strokeStyle = '#14141a'; g.stroke(); g.lineWidth = 4; g.strokeStyle = '#8b90a0'; g.stroke(); g.save(); lens(128, 40); g.clip(); g.clearRect(0, 0, w, h); g.restore(); }), false, true);
  const list = [[1, .75, .16, 4.8], [1, .6, .235, 4.6], [1, .8, .31, 4.4], [1, .65, .385, 4.0], [-1, .7, .20, 4.8], [-1, .55, .275, 4.4], [-1, .75, .35, 4.2], [1, 1.0, .50, 3.6], [-1, .95, .47, 3.6]];
  for (const [s, a, t, w0] of list) { const R = width(t) * u, w = w0 * u, h = w * .5, y = J[13].y - t * legLen, X = p => (legAng(p) - a) * R, Yy = p => p[1] - y;
    cut([side(s), lower, p => w / 2 - Math.abs(X(p)), p => h / 2 - Math.abs(Yy(p))], .0022, face, P => P.map(p => [.5 - s * X(p) / w, .5 + Yy(p) / h]));
    /* take the leather out from behind the opening */
    for (const part of parts.filter(p => /^(Bottom|BottomB)$/.test(p.name || '') && p.geo)) { const A = part.geo.attributes.position, ix = part.geo.index.array, keep = []; for (let q = 0; q < ix.length; q += 3) { const c = [0, 1, 2].map(e => [A.getX(ix[q + e]), A.getY(ix[q + e]), A.getZ(ix[q + e])]); const inside = c.every(p => p[0] * s > 0 && Math.abs(X(p)) < w * .5 && Math.abs(Yy(p)) < h * .5); if (!inside) keep.push(ix[q], ix[q + 1], ix[q + 2]); } part.geo.setIndex(keep); } }}

/* skirts: the two styles keep the skirt's own weights, so every layer swings with it */
function skirtWear(k) {
  const { S, H, J, parts, rings, rows, wI, wW, MW, NA2, part } = k, u = H / 70, NR = rings.length, id = S.print, TAU = 2 * Math.PI;
  const P = (s, j) => { const f = Math.max(0, s) * (NR - 1), i = Math.min(NR - 2, Math.floor(f)), e = f - i, q = rings[i][j], r = rings[i + 1][j]; return q.map((v, c) => v + (r[c] - v) * e); };
  const cz = s => { const f = Math.min(NR - 1, Math.max(0, Math.round(s * (NR - 1)))); return (rows[f].e.zf + rows[f].e.zb) / 2; };
  /* a layer over the skirt between two heights (s may pass the hem) and two columns; o(s, t) pushes it out, in inches */
  const layer = (name, s0, s1, j0, j1, o, paint, uvf, rowsN = 12, hem = null) => { const pos = [], uv = [], col = [], si = [], sw = [], idx = [], n = j1 - j0;
    for (let r = 0; r <= rowsN; r++) for (let c = 0; c <= n; c++) { const j = ((j0 + c) % NA2 + NA2) % NA2, t = c / n, end = hem ? hem(t) : s1, s = s0 + (end - s0) * r / rowsN, p = P(s, j), C = cz(s), dx = p[0], dz = p[2] - C, R = Math.hypot(dx, dz) || 1, q = (typeof o === 'function' ? o(r / rowsN, t) : o) * u;
      pos.push(p[0] + dx / R * q, p[1], p[2] + dz / R * q); uv.push(...uvf(t, r / rowsN, j)); const sh = .92 + .08 * Math.cos(c * .9); col.push(sh, sh, sh); const v = Math.min(NR - 1, Math.round(Math.min(1, s) * (NR - 1))) * MW + j; si.push(...wI[v]); sw.push(...wW[v]); }
    for (let r = 0; r < rowsN; r++) for (let c = 0; c < n; c++) { const q = r * (n + 1) + c; idx.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(si), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Float32Array(sw), 4)); g.setIndex(idx); g.computeVertexNormals();
    parts.push({ geo: g, name, kind: 'cloth', double: true, tex: false, paint: 'print:' + paint }); };
  const mat = (tag, w, h, draw, repeat, cutout) => { const key = id + tag; if (!printMat(key)) printMaterial(key, lxCanvas(w, h, draw), repeat, cutout); return key; };
  const at = (s, j, o) => { const p = P(s, ((j % NA2) + NA2) % NA2), C = cz(s), dx = p[0], dz = p[2] - C, R = Math.hypot(dx, dz) || 1; return [p[0] + dx / R * o * u, p[1], p[2] + dz / R * o * u]; };
  const nr = (s, j) => { const p = P(s, ((j % NA2) + NA2) % NA2), dx = p[0], dz = p[2] - cz(s), R = Math.hypot(dx, dz) || 1; return new THREE.Vector3(dx / R, 0, dz / R); };
  const hard = (name, geo, s, j, key) => { const g = geo.index ? geo.toNonIndexed() : geo; g.computeVertexNormals(); const c = g.attributes.position.count, v = Math.min(NR - 1, Math.round(s * (NR - 1))) * MW + ((j % NA2) + NA2) % NA2, si = new Uint16Array(c * 4), sw = new Float32Array(c * 4); for (let i = 0; i < c; i++) { si.set(wI[v], i * 4); sw.set(wW[v], i * 4); } for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.setIndex(Array.from({ length: c }, (_, i) => i)); const q = { geo: g, name, kind: 'cloth', double: true }; parts.push(q); printUV(q, key, Q => Q.map(p => [p[0] * 9, p[1] * 9]), 1); };
  const ring = (s, j, o, r, t, key, name) => { const n = nr(s, j), g = new THREE.TorusGeometry(r * u, t * u, 7, 18); g.lookAt(n); g.translate(...at(s, j, o)); hard(name, g, s, j, key); };
  const plateAt = (s, j, o, w, h, d, key, name, hole) => { const sh = new THREE.Shape(); const R = (a, b, q) => { q.moveTo(-a / 2, -b / 2); q.lineTo(a / 2, -b / 2); q.lineTo(a / 2, b / 2); q.lineTo(-a / 2, b / 2); q.closePath(); return q; }; R(w * u, h * u, sh); if (hole) sh.holes.push(R(w * u * hole, h * u * hole, new THREE.Path())); const g = new THREE.ExtrudeGeometry(sh, { depth: d * u, bevelEnabled: true, bevelSize: .05 * u, bevelThickness: .05 * u, bevelSegments: 1 }); g.lookAt(nr(s, j)); g.translate(...at(s, j, o)); hard(name, g, s, j, key); };
  const steel = mat(':steel', 64, 64, g => printCloth(g, 0, 0, 64, 64, '#aeb6c2', 3), true), dark = mat(':dark', 64, 64, g => printCloth(g, 0, 0, 64, 64, '#23252d', 3), true);
  /* the skirt cloth itself, laid out again so the paint runs once round it */
  const cloth = (key, fx, skip) => { parts.splice(parts.indexOf(part), 1); layer('Bottom', 0, 1, 0, NA2, 0, key, (t, r) => [t * fx, 1 - r], NR - 1); const g = parts[parts.length - 1].geo; if (skip) { const ix = g.index.array, keep = []; for (let q = 0; q < ix.length; q += 6) { const v = ix[q]; if (!skip(Math.floor(v / (NA2 + 1)), v % (NA2 + 1))) keep.push(...ix.slice(q, q + 6)); } g.setIndex(keep); } };

  const cfg = SKIRT_ITEMS[id];
  if (cfg) { const slits = (cfg.slit || []).map(([f, s0]) => [Math.round(NA2 * f), Math.round((s0 + .02) * (NR - 1))]);
    cloth(mat(':body', cfg.w || 1024, cfg.h || 512, cfg.draw, !!cfg.rep, !!cfg.cut), cfg.rep || 1, slits.length ? (r, j) => slits.some(([js, r0]) => (j === js) && r >= r0) : null);
    for (const [js, r0] of slits) { const s0 = r0 / (NR - 1), e = []; for (let i = 0; i <= 14; i++) e.push(at(1 - (1 - s0) * i / 14, js, .05)); for (let i = 0; i <= 14; i++) e.push(at(s0 + (1 - s0) * i / 14, js + 1, .05)); hard('BottomSlitEdge' + js, lxTube(e, (cfg.edge || .1) * u, false, 90), .7, js, mat(':edge', 64, 64, g => printCloth(g, 0, 0, 64, 64, cfg.edgeHex || '#222222', 3), true)); }
    if (cfg.extra) cfg.extra({ layer, mat, at, nr, hard, ring, plateAt, NA2, NR, u, steel, dark, S }); return; }
  if (id === 'sk01') { const js = NA2 / 4, S0 = .42; /* wearer's left side */
    cloth(mat(':body', 1024, 512, (g, w, h) => { g.drawImage(PRINT_ART.lx06_tile, 0, 0, w / 2, h); g.drawImage(PRINT_ART.lx06_tile, w / 2, 0, w / 2, h); g.strokeStyle = 'rgba(170,176,195,.65)'; g.lineWidth = 3; g.setLineDash([11, 8]); for (const y of [.115, .955, .975]) { g.beginPath(); g.moveTo(0, h * y); g.lineTo(w, h * y); g.stroke(); } for (const x of [.09, .41, .59, .91, .75]) { g.beginPath(); g.moveTo(w * x, h * .13); g.lineTo(w * x, h * .95); g.stroke(); } }), 1, (r, j) => j === js && r >= Math.round(S0 * (NR - 1)));
    const edge = []; for (let i = 0; i <= 14; i++) edge.push(at(1 - (1 - S0) * i / 14, js, .05)); for (let i = 0; i <= 14; i++) edge.push(at(S0 + (1 - S0) * i / 14, js + 1, .05)); hard('BottomSlitEdge', lxTube(edge, .11 * u, false, 90), .7, js, dark);
    const n = 6, Sx = i => S0 + .04 + i * (.93 - S0) / (n - 1); for (let i = 0; i < n; i++) for (const d of [-1, 2]) { ring(Sx(i), js + d, .1, .27, .1, steel, 'BottomGrommet' + i + d); }
    for (let i = 0; i < n - 1; i++) for (const f of [0, 1]) { const a = at(Sx(i), js + (f ? 2 : -1), .16), b = at(Sx(i + 1), js + (f ? -1 : 2), .16), m = a.map((v, c) => (v + b[c]) / 2), q = nr(Sx(i), js); hard('BottomLacing' + i + f, lxTube([a, [m[0] + q.x * (.12 + f * .14) * u, m[1], m[2] + q.z * (.12 + f * .14) * u], b], .075 * u, false, 12), Sx(i), js, steel); }
    /* grommets round the waistband and down the front seam */
    for (let i = 0; i < 24; i++) ring(.065, Math.round((i + .5) * NA2 / 24), .1, .24, .09, steel, 'BottomGrommetW' + i);
    for (let i = 0; i < 6; i++) ring(.2 + i * .13, NA2 - Math.round(NA2 / 11), .1, .24, .09, steel, 'BottomGrommetF' + i); }

  if (id === 'sk02') {
    const rip = (g, w, h, hex, seed) => { printCloth(g, 0, 0, w, h, hex, seed); g.strokeStyle = 'rgba(190,200,215,.12)'; g.lineWidth = 2; for (let i = 0; i < w; i += 22) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); } for (let i = 0; i < h; i += 22) { g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } };
    cloth(mat(':body', 512, 512, (g, w, h) => rip(g, w, h, '#2d3a38', 7), true), 4);
    /* hexagon ballistic mesh showing below the panels */
    const mesh = mat(':mesh', 256, 256, (g, w, h) => { printCloth(g, 0, 0, w, h, '#515b63', 9); g.globalCompositeOperation = 'destination-out'; const r = 17, dx = 64 / 2 * 1.3333; for (let y = 0; y < 7; y++) for (let x = -1; x < 7; x++) { const cx = x * 42.67 + (y % 2) * 21.33, cy = y * 42.67 + 10; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + TAU / 12; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.fill(); } }, true, true);
    layer('BottomMesh', .34, 1.2, 0, NA2, (r, t) => .16 + .16 * r + .1 * r * Math.sin(t * TAU * 18), mesh, (t, r) => [t * 22, r * 4.6], 12);
    layer('BottomMeshHem', 1.175, 1.215, 0, NA2, (r, t) => .36 + .1 * Math.sin(t * TAU * 18), dark, (t, r) => [t * 20, r], 1);
    /* armor cloth panels, staggered in two tiers */
    const pan = (hex, seed) => mat(':pan' + seed, 256, 256, (g, w, h) => { rip(g, w, h, hex, seed); g.strokeStyle = 'rgba(12,16,20,.7)'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); g.strokeStyle = '#9fb0ae'; g.lineWidth = 3; g.setLineDash([10, 8]); g.strokeRect(20, 20, w - 40, h - 40); g.setLineDash([]); g.fillStyle = 'rgba(12,16,20,.5)'; for (const y of [.42, .56]) g.fillRect(w * .12, h * y, w * .76, 16); });
    const A = pan('#46554d', 11), B = pan('#38444a', 13), N = 6, W = NA2 / N;
    for (let i = 0; i < N; i++) layer('BottomPanelLow' + i, .3, .95, Math.round(i * W + 2), Math.round((i + 1) * W - 2), r => .34 + .2 * r, B, (t, r) => [t, 1 - r], 12, t => .95 - .1 * Math.pow(Math.abs(t * 2 - 1), 3));
    for (let i = 0; i < N; i++) layer('BottomPanelTop' + i, .08, .62, Math.round((i + .5) * W + 1), Math.round((i + 1.5) * W - 1), r => .5 + .24 * r, A, (t, r) => [t, 1 - r], 12, t => .62 - .09 * Math.pow(Math.abs(t * 2 - 1), 3));
    /* webbing belt, side buckle, thigh pouch and hanging strap */
    const web = mat(':web', 256, 64, (g, w, h) => { printCloth(g, 0, 0, w, h, '#23262b', 5); g.strokeStyle = 'rgba(150,165,165,.45)'; g.lineWidth = 3; for (const y of [.12, .88]) { g.beginPath(); g.moveTo(0, h * y); g.lineTo(w, h * y); g.stroke(); } for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 3, h); }, true);
    layer('BottomWeb', .01, .15, 0, NA2, r => .62 + .06 * Math.sin(r * Math.PI), web, (t, r) => [t * 10, r], 3);
    plateAt(.08, 0, .72, 2.5, 1.35, .22, steel, 'BottomBuckle', .58); plateAt(.08, 0, .72, .5, 1.2, .26, dark, 'BottomBuckleBar');
    for (const j of [Math.round(NA2 * .125), Math.round(NA2 * .875), Math.round(NA2 * .37), Math.round(NA2 * .63)]) plateAt(.08, j, .7, .8, 1.5, .14, dark, 'BottomKeeper' + j);
    const jp = Math.round(NA2 * .75); plateAt(.36, jp, .8, 3.0, 3.4, 1.0, A, 'BottomPouch'); plateAt(.265, jp, 1.85, 3.2, 1.3, .16, web, 'BottomPouchFlap'); plateAt(.3, jp, 2.02, .5, 1.1, .12, steel, 'BottomPouchTab');
    ring(.2, Math.round(NA2 * .2), .85, .5, .1, steel, 'BottomDRing'); for (let i = 0; i < N; i++) for (const d of [-.36, .36]) ring(.2, Math.round((i + 1 + d) * W), .72, .13, .08, steel, 'BottomStud' + i + d); }
}
