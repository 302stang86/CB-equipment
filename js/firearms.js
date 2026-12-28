/* =====================================================================
   FIREARMS
   Original models made for looks only: no brands, no logos, no working parts.
   Every model is in metres with the barrel along +Z, up along +Y and the
   shooter's left along +X. The origin is the middle of the rear grip, so a
   hand, holster or sling can place any of them the same way.
   ===================================================================== */
const FIREARMS = {
  pistol:   { name: 'Pistol', front: [0.020, -0.016, 0.012], butt: -0.05, muzzle: 0.152, top: 0.07, bottom: -0.075, half: 0.018 },
  shotgun:  { name: 'Pump shotgun', front: [0, 0.040, 0.335], butt: -0.33, muzzle: 0.60, top: 0.125, bottom: -0.07, half: 0.030, slingRear: [0, 0.015, -0.29], slingFront: [0, 0.045, 0.50], backSide: 1 },
  carbine:  { name: 'Carbine rifle', front: [0, 0.067, 0.275], butt: -0.275, muzzle: 0.555, top: 0.175, bottom: -0.13, half: 0.030, slingRear: [0, 0.045, -0.235], slingFront: [0, 0.062, 0.385], backSide: 1 },
  scoped:   { name: 'Scoped rifle', front: [0, 0.039, 0.250], butt: -0.335, muzzle: 0.78, top: 0.195, bottom: -0.07, half: 0.034, slingRear: [0, 0.010, -0.30], slingFront: [0, 0.045, 0.385], backSide: -1 }
};
const LONG_GUNS = ['shotgun', 'carbine', 'scoped'];
const GUN_FINISHES = [['black', 'Black'], ['gray', 'Dark gray'], ['tan', 'Desert tan'], ['green', 'Olive green'], ['wood', 'Walnut wood']];
const GUN_FURNITURE = { black: '#222428', gray: '#4a4e54', tan: '#9a8360', green: '#4c5340', wood: '#5e3820' };

const Firearm = (() => {
  const cache = new Map();

  /* parts are collected by surface: metal, furniture (grips and stocks), glass */
  const builder = () => {
    const out = []; let node = 'Body';                      // node: which moving part a piece belongs to (Body, Slide, Mag ...)
    const on = n => { node = n; };
    const add = (geo, tag) => { const g = geo.index ? geo.toNonIndexed() : geo; out.push({ pos: g.attributes.position.array, tag, node }); geo.dispose(); };
    /* side outline [z, y] pushed sideways to a width, with rounded edges */
    const plate = (tag, pts, width, o = {}) => {
      const bevel = Math.min(o.bevel ?? 0.002, width * 0.45), path = list => { const p = new THREE.Shape(); list.forEach(([z, y], i) => i ? p.lineTo(z, y) : p.moveTo(z, y)); p.closePath(); return p; };
      const shape = path(pts);
      // an opening has to run the other way round from the outline, or its inside walls face backwards
      const turn = list => list.reduce((sum, [x, y], i) => { const [u, v] = list[(i + 1) % list.length]; return sum + x * v - u * y; }, 0) > 0;
      for (const hole of o.holes || []) shape.holes.push(path(turn(hole) === turn(pts) ? hole.slice().reverse() : hole));
      const g = new THREE.ExtrudeGeometry(shape, { depth: width - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelOffset: -bevel * 0.8, bevelSegments: o.round || 1, curveSegments: 6 });
      g.translate(0, 0, -width / 2 + bevel);
      g.applyMatrix4(new THREE.Matrix4().set(0, 0, -1, o.x || 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1));
      add(g, tag);
    };
    const rod = (tag, r0, r1, z0, z1, x, y, seg = 18) => { const g = new THREE.CylinderGeometry(r1, r0, z1 - z0, seg); g.rotateX(Math.PI / 2); g.translate(x, y, (z0 + z1) / 2); add(g, tag); };
    const ring = (tag, rOut, rIn, z0, z1, x, y, seg = 20) => { const g = new THREE.LatheGeometry([[rIn, z0], [rOut, z0], [rOut, z1], [rIn, z1], [rIn, z0]].map(p => new THREE.Vector2(p[0], p[1])), seg); g.rotateX(Math.PI / 2); g.translate(x, y, 0); add(g, tag); };
    const box = (tag, w, h, l, x, y, z, rx = 0, ry = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, l); g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x, y, z); add(g, tag); };
    const ball = (tag, r, x, y, z) => { const g = new THREE.SphereGeometry(r, 12, 8); g.translate(x, y, z); add(g, tag); };
    const upright = (tag, r, h, x, y, z, seg = 14) => { const g = new THREE.CylinderGeometry(r, r, h, seg); g.translate(x, y, z); add(g, tag); };
    const across = (tag, r, w, x, y, z, seg = 12) => { const g = new THREE.CylinderGeometry(r, r, w, seg); g.rotateZ(Math.PI / 2); g.translate(x, y, z); add(g, tag); };
    /* toothed accessory rail */
    const rail = (tag, z0, z1, y, w = 0.021) => { box(tag, w * 0.72, 0.004, z1 - z0, 0, y + 0.001, (z0 + z1) / 2); const n = Math.round((z1 - z0) / 0.0105); for (let i = 0; i < n; i++) box(tag, w, 0.0045, 0.0062, 0, y + 0.0048, z0 + (i + 0.5) * (z1 - z0) / n); };
    /* pistol grip shared by the long guns, with finger grooves and side texture */
    const grip = (tag) => {
      plate(tag, [[-0.026, 0.040], [0.022, 0.040], [0.020, 0.018], [0.0165, 0.006], [0.0145, -0.004], [0.0085, -0.018], [0.0085, -0.028], [0.001, -0.046], [-0.003, -0.066], [-0.046, -0.066], [-0.044, -0.050], [-0.036, -0.026], [-0.029, 0.002], [-0.034, 0.024]], 0.031, { bevel: 0.008, round: 3 });
      for (const s of [-1, 1]) for (let i = 0; i < 7; i++) box('dark', 0.0012, 0.0022, 0.022, s * 0.0155, 0.004 - i * 0.0085, -0.0115 - i * 0.0028);
    };
    const guard = (tag, z0, z1, y0, y1) => plate(tag, [[z0, y1], [z0 + 0.004, y0 + 0.006], [z0 + 0.012, y0], [z1 - 0.012, y0], [z1 - 0.002, y0 + 0.008], [z1, y1]], 0.011, { bevel: 0.0015, holes: [[[z0 + 0.005, y1 - 0.003], [z1 - 0.004, y1 - 0.003], [z1 - 0.006, y0 + 0.0095], [z1 - 0.0135, y0 + 0.0035], [z0 + 0.0135, y0 + 0.0035], [z0 + 0.0085, y0 + 0.0085]]] });
    const trigger = (z, y) => plate('metal', [[z - 0.002, y], [z + 0.005, y], [z + 0.0025, y - 0.010], [z + 0.0055, y - 0.020], [z + 0.002, y - 0.0205], [z - 0.0015, y - 0.010]], 0.006, { bevel: 0.001 });
    const bore = (r, y, z) => { const g = new THREE.CircleGeometry(r, 16); g.translate(0, y, z); add(g, 'hole'); };
    const screws = list => list.forEach(([x, y, z]) => { across('steel', 0.0026, 0.0016, x, y, z, 10); });
    /* rounded body along the barrel, from [z, top, bottom, half width] stations; from/to/grow take a slightly larger band of the same body */
    const loft = (tag, pts, o = {}) => {
      const n = pts.length, zs = pts.map(p => p[0]), at = z => {      // smooth, never overshooting between stations
        let i = 0; while (i < n - 2 && z > zs[i + 1]) i++; const h = zs[i + 1] - zs[i], t = clamp((z - zs[i]) / h, 0, 1);
        return [1, 2, 3].map(k => { const sl = j => (pts[j + 1][k] - pts[j][k]) / (zs[j + 1] - zs[j]), m = j => { if (j === 0) return sl(0); if (j === n - 1) return sl(n - 2); const a = sl(j - 1), c = sl(j); return a * c <= 0 ? 0 : 2 * a * c / (a + c); }; return (2 * t ** 3 - 3 * t * t + 1) * pts[i][k] + (t ** 3 - 2 * t * t + t) * h * m(i) + (3 * t * t - 2 * t ** 3) * pts[i + 1][k] + (t ** 3 - t * t) * h * m(i + 1); }); };
      const z0 = o.from ?? zs[0], z1 = o.to ?? zs[n - 1], N = 32, S = o.steps || 44, e = 2 / (o.e || 2.6), grow = o.grow || 0, v = [];
      const row = i => { const z = z0 + (z1 - z0) * i / S, [t, b, w] = at(z), c = (t + b) / 2, h = (t - b) / 2 + grow; return Array.from({ length: N }, (_, j) => { const a = j / N * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), Y = c + Math.sign(y) * Math.abs(y) ** e * h; return [Math.sign(x) * Math.abs(x) ** e * (w + grow), Y, z + (o.lean || 0) * (Y - c)]; }); };
      const R = Array.from({ length: S + 1 }, (_, i) => row(i)), mid = q => q.reduce((a, p) => a.map((c, k) => c + p[k] / N), [0, 0, 0]);
      for (let i = 0; i < S; i++) for (let j = 0; j < N; j++) { const k = (j + 1) % N; v.push(...R[i][j], ...R[i][k], ...R[i + 1][k], ...R[i][j], ...R[i + 1][k], ...R[i + 1][j]); }
      const A = mid(R[0]), B = mid(R[S]); for (let j = 0; j < N; j++) { const k = (j + 1) % N; v.push(...A, ...R[0][k], ...R[0][j], ...B, ...R[S][j], ...R[S][k]); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); add(g, tag);
    };
    const bar = (tag, r, a, c, seg = 12) => { const A = new THREE.Vector3(...a), C = new THREE.Vector3(...c), g = new THREE.CylinderGeometry(r, r, A.distanceTo(C), seg); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), C.clone().sub(A).normalize()))); g.translate((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2); add(g, tag); };
    const hoop = (tag, R, r, x, y, z, way) => { const g = new THREE.TorusGeometry(R, r, 8, 22); if (way === 'side') g.rotateY(Math.PI / 2); g.translate(x, y, z); add(g, tag); };
    return { out, loft, bar, hoop, on, add, plate, rod, ring, box, ball, upright, across, rail, grip, guard, trigger, bore, screws };
  };

  /* turns points read off an approved side-view sheet (x right, y down, muzzle to the left) into [z, y] metres */
  const sheet = (x0, y0, size) => list => list.map(([x, y]) => [(x0 - x) * size, (y0 - y) * size]);

  const MODELS = {
    /* approved style sheets, Batch 1 (2026-12-28): forge_sidearm, new_pulse_pistol, weapon_knife */
    handgun(b) {
      const k = 0.0002385, P = sheet(1290, 384, k), at = (x, y) => P([[x, y]])[0];
      b.on('Slide');
      b.plate('metal', P([[538, 132], [566, 105], [1355, 105], [1383, 131], [1383, 180], [1366, 200], [1212, 200], [1184, 217], [800, 217], [768, 245], [566, 245], [538, 219]]), 0.0320, { bevel: 0.0048, round: 2 });
      { const [z, y] = at(538, 160); b.ring('steel', 0.0082, 0.0056, z - 0.006, z + 0.0022, 0, y, 28); b.bore(0.0058, y, z + 0.0006); }
      b.plate('dark', P([[1166, 107], [1172, 92], [1338, 92], [1350, 107]]), 0.0200, { bevel: 0.0016 });                       // rear sight with its notch
      for (const s of [-1, 1]) b.plate('dark', P([[1306, 94], [1306, 76], [1334, 76], [1342, 94]]), 0.0055, { x: s * 0.0062, bevel: 0.0009 });
      b.plate('dark', P([[590, 107], [596, 78], [618, 78], [640, 107]]), 0.0042, { bevel: 0.0008 });
      b.plate('steel', P([[890, 128], [1030, 128], [1030, 176], [890, 176]]), 0.0016, { x: -0.0158, bevel: 0.0006 });
      for (let i = 0; i < 5; i++) for (const s of [-1, 1]) b.plate('dark', P([[1236 + i * 24, 120], [1246 + i * 24, 120], [1240 + i * 24, 186], [1230 + i * 24, 186]]), 0.0012, { x: s * 0.0159, bevel: 0 });
      b.on('Body');
      b.plate('poly', P([[566, 212], [566, 306], [592, 332], [905, 332], [938, 350], [964, 384], [990, 398], [1086, 398], [1132, 391], [1160, 408], [1196, 534], [1226, 552], [1364, 545], [1408, 488], [1404, 468], [1336, 304], [1329, 280], [1370, 226], [1370, 190], [1214, 190]]), 0.0282, { bevel: 0.0042, round: 2, holes: [P([[992, 281], [970, 303], [970, 354], [992, 376], [1095, 376], [1117, 354], [1117, 303], [1095, 281]])] });
      for (const s of [-1, 1]) {
        b.plate('furn', P([[1198, 262], [1268, 250], [1292, 260], [1302, 312], [1384, 480], [1364, 512], [1262, 521], [1243, 506], [1176, 322], [1176, 286]]), 0.0086, { x: s * 0.0166, bevel: 0.0030, round: 2 });
        for (const [x, y] of [[1262, 293], [1338, 474]]) { const [z, h] = at(x, y); b.across('steel', 0.0040, 0.0022, s * 0.0212, h, z, 18); b.box('dark', 0.0010, 0.0010, 0.0066, s * 0.0222, h, z, 0.5); }
      }
      b.plate('steel', P([[1048, 276], [1098, 276], [1093, 318], [1078, 352], [1056, 368], [1050, 361], [1068, 334], [1071, 304]]), 0.0080, { bevel: 0.0007 });
      b.across('steel', 0.0028, 0.0300, 0, ...(([z, y]) => [y, z])(at(1130, 252)), 14);
      b.on('Mag');
      b.plate('metal', P([[1212, 300], [1290, 300], [1372, 520], [1236, 535]]), 0.0190, { bevel: 0.0015 });
      b.plate('dark', P([[1212, 543], [1366, 535], [1380, 556], [1366, 568], [1224, 574]]), 0.0262, { bevel: 0.0028, round: 2 });
    },

    pulse(b) {
      const k = 0.0002304, P = sheet(1275, 360, k), at = (x, y) => P([[x, y]])[0];
      b.plate('slate', P([[592, 236], [592, 112], [655, 97], [1010, 95], [1046, 81], [1214, 81], [1240, 100], [1338, 150], [1345, 192], [1200, 172], [1112, 238], [942, 242], [872, 327], [738, 327], [672, 236]]), 0.0300, { bevel: 0.0036, round: 2 });
      b.plate('slate', P([[668, 104], [1008, 98], [1044, 82], [1212, 82], [1176, 104], [1100, 130], [700, 118]]), 0.0225, { bevel: 0.0040, round: 2 });
      for (const s of [-1, 1]) b.plate('ivory', P([[486, 150], [496, 128], [524, 108], [664, 96], [610, 124], [596, 134], [682, 117], [850, 117], [915, 143], [1086, 143], [1172, 92], [1298, 92], [1350, 164], [1338, 180], [1196, 155], [1106, 212], [962, 222], [880, 273], [760, 273], [806, 232], [766, 194], [500, 194]]), 0.0088, { x: s * 0.0144, bevel: 0.0028, round: 2 });
      b.plate('ivory', P([[486, 150], [497, 128], [524, 108], [560, 104], [566, 192], [502, 192]]), 0.0300, { bevel: 0.0034, round: 2 });
      b.plate('ivory', P([[1186, 95], [1296, 95], [1346, 164], [1334, 176], [1210, 152]]), 0.0300, { bevel: 0.0036, round: 2 });
      b.plate('ivory', P([[496, 246], [640, 239], [672, 250], [738, 330], [706, 335], [655, 318], [546, 300], [498, 270]]), 0.0352, { bevel: 0.0044, round: 2 });
      { const [z0, y] = at(471, 207), w = 0.0150, h = 0.0122, sh = (a, c, q) => { const p = new THREE.Shape(); p.moveTo(-a + q, -c); p.lineTo(a - q, -c); p.lineTo(a, -c + q); p.lineTo(a, c - q); p.lineTo(a - q, c); p.lineTo(-a + q, c); p.lineTo(-a, c - q); p.lineTo(-a, -c + q); p.closePath(); return p; };
        const s = sh(w, h, 0.0030); s.holes.push(sh(w - 0.0048, h - 0.0044, 0.0018)); const g = new THREE.ExtrudeGeometry(s, { depth: 0.0070, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.0010, bevelSegments: 1 }); g.translate(0, y, z0 - 0.0082); b.add(g, 'steel');
        b.box('hole', 0.0200, 0.0154, 0.0010, 0, y, z0 - 0.0085); b.box('hole', 0.0310, 0.0098, 0.0180, 0, at(0, 216)[1], at(552, 0)[0]); }
      b.plate('ivory', P([[866, 327], [940, 236], [994, 236], [946, 292], [966, 345], [1110, 346], [1162, 366], [1206, 420], [1216, 456], [1200, 464], [1148, 394], [1108, 377], [944, 377]]), 0.0150, { bevel: 0.0032, round: 2 });
      b.plate('steel', P([[1063, 232], [1113, 232], [1110, 276], [1095, 310], [1054, 335], [1047, 328], [1074, 300], [1080, 266]]), 0.0076, { bevel: 0.0007 });
      b.plate('rubber', P([[1110, 246], [1202, 172], [1345, 190], [1328, 226], [1364, 285], [1408, 350], [1428, 408], [1420, 446], [1272, 512], [1250, 512], [1206, 480], [1213, 440], [1196, 400], [1152, 350], [1157, 312], [1136, 272]]), 0.0318, { bevel: 0.0085, round: 3 });
      b.plate('steel', P([[1298, 92], [1322, 91], [1368, 154], [1364, 168], [1346, 164], [1300, 106]]), 0.0165, { bevel: 0.0022, round: 2 });
      const cap = (x0, y0, x1, y1, r) => { const a = Math.atan2(y1 - y0, x1 - x0), l = []; for (let i = 0; i <= 8; i++) { const t = a + Math.PI / 2 + i * Math.PI / 8; l.push([x0 + Math.cos(t) * r, y0 + Math.sin(t) * r]); } for (let i = 0; i <= 8; i++) { const t = a - Math.PI / 2 + i * Math.PI / 8; l.push([x1 + Math.cos(t) * r, y1 + Math.sin(t) * r]); } return P(l); };
      for (const s of [-1, 1]) {
        for (const [x, y] of [[1190, 128], [1085, 173]]) { const [z, h] = at(x, y); b.across('steel', 0.0038, 0.0024, s * 0.0194, h, z, 18); b.across('steel', 0.0022, 0.0012, s * 0.0210, h, z, 14); }
        b.plate('steel', cap(1307, 314, 1338, 386, 27), 0.0050, { x: s * 0.0152, bevel: 0.0014, round: 2 }); b.plate('hole', cap(1308, 316, 1337, 384, 18), 0.0010, { x: s * 0.0178, bevel: 0 }); b.plate('glow', cap(1308, 316, 1337, 384, 15), 0.0030, { x: s * 0.0174, bevel: 0.0008, round: 2 });
      }
      b.on('Mag');
      b.plate('steel', P([[1250, 514], [1290, 471], [1394, 452], [1410, 430], [1437, 430], [1433, 494], [1416, 507], [1270, 522]]), 0.0336, { bevel: 0.0034, round: 2 });
      b.plate('metal', P([[1215, 300], [1300, 270], [1392, 450], [1280, 490]]), 0.0180, { bevel: 0.0015 }); b.plate('glow', P([[1240, 330], [1300, 306], [1352, 420], [1286, 446]]), 0.0186, { bevel: 0.0008 });
      for (const s of [-1, 1]) { const [z, h] = at(1315, 488); b.across('steel', 0.0030, 0.0016, s * 0.0172, h, z, 14); }
    },

    knife(b) {      // tip along +Z, cutting edge down
      const k = 0.0001709, P = sheet(1550, 268, k);
      b.plate('blade', P([[126, 266], [380, 174], [1176, 172], [1176, 362], [1112, 362], [1076, 352], [490, 357], [350, 350], [215, 318]]), 0.0092, { bevel: 0.0012 });
      const wedge = (tag, inner, outer, t0, t1) => { const I = P(inner), O = P(outer), v = []; for (let i = 0; i < I.length - 1; i++) for (const s of [-1, 1]) { const q = [[s * t0, I[i]], [s * t1, O[i]], [s * t1, O[i + 1]], [s * t0, I[i + 1]]].map(([x, p]) => [x, p[1], p[0]]), n = (a, c, d) => { const u = c.map((e, j) => e - a[j]), w = d.map((e, j) => e - a[j]); return u[1] * w[2] - u[2] * w[1]; }; const f = n(q[0], q[1], q[2]) * s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]; f.forEach(j => v.push(...q[j])); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); b.add(g, tag); };
      wedge('edge', [[126, 266], [215, 318], [350, 350], [490, 357], [1076, 352], [1112, 362]], [[72, 257], [190, 325], [330, 372], [480, 390], [1070, 385], [1112, 367]], 0.0045, 0.0003);
      wedge('edge', [[126, 266], [380, 177]], [[72, 257], [370, 168]], 0.0045, 0.0012);
      b.plate('blade', P([[1118, 166], [1178, 166], [1178, 370], [1118, 370]]), 0.0112, { bevel: 0.0014 });
      b.plate('bronze', P([[1172, 104], [1190, 84], [1224, 84], [1241, 102], [1241, 420], [1224, 438], [1188, 438], [1174, 420]]), 0.0350, { bevel: 0.0042, round: 2 });
      const band = (z0, z1, r0, r1, lean) => { const g = new THREE.CylinderGeometry(r1, r0, z1 - z0, 30, 1); g.rotateX(Math.PI / 2); g.translate(0, 0, (z0 + z1) / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { p.setZ(i, p.getZ(i) + p.getY(i) * lean); p.setX(i, p.getX(i) * 0.77); } b.add(g, 'wrap'); };
      band(-0.0480, 0.0530, 0.0158, 0.0154, 0); band(-0.0522, -0.0470, 0.0138, 0.0166, 0);
      for (let i = 0; i < 7; i++) band(-0.0465 + i * 0.0136, -0.0465 + i * 0.0136 + 0.0158, 0.0176 - (i > 4 ? 0.0006 : 0), 0.0163, i % 3 === 1 ? 0.42 : 0.26);
    },

    /* Batch 2 (2026-12-28), shapes by Claude from the written colour and material notes */
    holdout(b) {
      b.on('Slide');
      b.plate('metal', [[-0.046, 0.026], [-0.050, 0.034], [-0.046, 0.0465], [-0.034, 0.0505], [0.074, 0.0505], [0.087, 0.0445], [0.0898, 0.034], [0.088, 0.026]], 0.0205, { bevel: 0.0052, round: 3 });
      b.ring('steel', 0.0068, 0.0046, 0.086, 0.0912, 0, 0.0375, 24); b.bore(0.0047, 0.0375, 0.0905);
      b.plate('steel', [[0.014, 0.0385], [0.042, 0.0385], [0.042, 0.0485], [0.014, 0.0485]], 0.0014, { x: -0.0100, bevel: 0.0005 });
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) b.plate('dark', [[-0.038 + i * 0.0052, 0.030], [-0.0362 + i * 0.0052, 0.030], [-0.0352 + i * 0.0052, 0.0455], [-0.037 + i * 0.0052, 0.0455]], 0.0010, { x: s * 0.0101, bevel: 0 });
      b.plate('dark', [[0.072, 0.0495], [0.080, 0.0485], [0.077, 0.0540], [0.0735, 0.0540]], 0.0030, { bevel: 0.0005 }); for (const s of [-1, 1]) b.plate('dark', [[-0.038, 0.0490], [-0.029, 0.0495], [-0.030, 0.0540], [-0.037, 0.0540]], 0.0034, { x: s * 0.0038, bevel: 0.0005 });
      b.on('Body');
      b.plate('poly', [[0.087, 0.0275], [0.085, 0.0165], [0.056, 0.0130], [0.051, -0.004], [0.041, -0.0100], [0.018, -0.0100], [0.0115, -0.015], [0.0060, -0.043], [-0.038, -0.045], [-0.034, -0.026], [-0.0275, 0.000], [-0.031, 0.013], [-0.049, 0.0215], [-0.047, 0.0275]], 0.0190, { bevel: 0.0042, round: 3, holes: [[[0.0465, 0.0105], [0.0430, -0.0015], [0.0375, -0.0052], [0.0215, -0.0052], [0.0165, 0.0005], [0.0165, 0.0105]]] });
      b.plate('steel', [[0.031, 0.013], [0.0365, 0.013], [0.0345, 0.005], [0.0365, -0.003], [0.0340, -0.0035], [0.0312, 0.004]], 0.0050, { bevel: 0.0007 });
      for (const s of [-1, 1]) {
        b.plate('furn', [[0.0035, 0.014], [0.0090, -0.010], [0.0030, -0.0385], [-0.0330, -0.0402], [-0.0225, -0.002], [-0.0250, 0.0125]], 0.0072, { x: s * 0.0104, bevel: 0.0030, round: 3 });
        b.across('steel', 0.0034, 0.0020, s * 0.0144, -0.011, -0.0105, 18); b.box('dark', 0.0010, 0.0009, 0.0056, s * 0.0152, -0.011, -0.0105, 0.6);
        b.across('steel', 0.0024, 0.0016, s * 0.0098, 0.0200, 0.028, 14);
      }
      b.on('Mag'); b.plate('metal', [[-0.026, 0.010], [0.004, 0.010], [-0.001, -0.042], [-0.034, -0.042]], 0.0120, { bevel: 0.001 });
      b.plate('dark', [[-0.0395, -0.0440], [0.0065, -0.0420], [0.0085, -0.0485], [-0.0405, -0.0505]], 0.0200, { bevel: 0.0024, round: 2 });
    },

    doublebarrel(b) {
      const ax = 0.078, stock = [[-0.350, 0.045, -0.088, 0.0195], [-0.200, 0.055, -0.046, 0.0200], [-0.110, 0.0625, -0.015, 0.0172], [-0.082, 0.0650, -0.013, 0.0162], [-0.056, 0.0665, -0.026, 0.0162], [-0.036, 0.0680, -0.038, 0.0162], [-0.018, 0.0700, -0.034, 0.0162], [-0.002, 0.0730, -0.008, 0.0170], [0.010, 0.0780, 0.020, 0.0195], [0.022, 0.0820, 0.032, 0.0215]];
      b.loft('furn', stock); b.loft('leather', stock, { from: -0.262, to: -0.160, grow: 0.0022, steps: 14 });
      for (let i = 0; i < 6; i++) b.box('cloth', 0.0014, 0.0135, 0.0022, 0.0222, 0.036 - i * 0.0128, -0.211 + (i % 2 ? 0.003 : -0.003), i % 2 ? 0.5 : -0.5);
      b.loft('rubber', [[-0.362, 0.0405, -0.0880, 0.0180], [-0.3585, 0.0450, -0.0915, 0.0195], [-0.346, 0.0455, -0.0890, 0.0199]], { steps: 8 });
      // action body, with its engraved-looking bronze side plates kept plain
      b.plate('navy', [[0.010, 0.036], [0.006, 0.076], [0.018, 0.0915], [0.034, 0.0945], [0.104, 0.0945], [0.104, 0.036], [0.092, 0.029], [0.030, 0.029]], 0.0480, { bevel: 0.0080, round: 3 });
      for (const s of [-1, 1]) { b.plate('bronze', [[0.020, 0.044], [0.024, 0.070], [0.040, 0.080], [0.074, 0.076], [0.090, 0.058], [0.082, 0.042], [0.050, 0.037]], 0.0030, { x: s * 0.0242, bevel: 0.0010, round: 2 }); b.across('steel', 0.0042, 0.0026, s * 0.0262, 0.058, 0.076, 18); b.across('steel', 0.0030, 0.0026, s * 0.0262, 0.057, 0.034, 14); }
      for (const s of [-1, 1]) { b.plate('dark', [[0.020, 0.080], [0.034, 0.080], [0.030, 0.100], [0.018, 0.112], [0.006, 0.1155], [0.0045, 0.110], [0.0145, 0.102]], 0.0080, { x: s * 0.0125, bevel: 0.0016, round: 2 }); }
      b.plate('steel', [[-0.022, 0.0715], [0.040, 0.0935], [0.042, 0.0975], [0.010, 0.0925], [-0.026, 0.0765]], 0.0080, { bevel: 0.0016, round: 2 });
      b.guard('bronze', 0.014, 0.090, 0.000, 0.032); for (const z of [0.040, 0.060]) b.trigger(z, 0.0325);
      // the two barrels and the rib between them; they swing down together to load
      b.on('Barrels'); for (const s of [-1, 1]) { const g = new THREE.CircleGeometry(0.0098, 18); g.rotateY(Math.PI); g.translate(s * 0.0124, ax, 0.0994); b.add(g, 'hole'); }
      for (const s of [-1, 1]) { b.rod('navy', 0.0128, 0.0112, 0.100, 0.697, s * 0.0124, ax, 24); b.ring('navy', 0.0121, 0.0088, 0.690, 0.705, s * 0.0118, ax, 24); { const g = new THREE.CircleGeometry(0.0090, 18); g.translate(s * 0.0118, ax, 0.700); b.add(g, 'hole'); } }
      b.plate('dark', [[0.100, 0.083], [0.700, 0.083], [0.700, 0.0905], [0.100, 0.0925]], 0.0080, { bevel: 0.0010 }); b.plate('dark', [[0.300, 0.066], [0.698, 0.068], [0.698, 0.074], [0.300, 0.074]], 0.0070, { bevel: 0.001 });
      b.ball('brass', 0.0032, 0, 0.0925, 0.690);
      const fore = [[0.110, 0.074, 0.0330, 0.0258], [0.200, 0.074, 0.0330, 0.0268], [0.320, 0.075, 0.0400, 0.0250], [0.362, 0.076, 0.0510, 0.0205], [0.374, 0.076, 0.0600, 0.0150]];
      b.loft('furn', fore); b.loft('bronze', fore, { from: 0.103, to: 0.119, grow: 0.0010, steps: 3 });
      b.on('Shell'); b.upright('shell', 0.0098, 0.046, 0, 0.010, 0, 18); b.upright('brass', 0.0102, 0.014, 0, -0.018, 0, 18); b.on('Body');
      b.bar('steel', 0.0022, [-0.0085, -0.066, -0.290], [0.0085, -0.066, -0.290]); b.hoop('steel', 0.0110, 0.0017, 0, -0.082, -0.290);
    },

    lever(b) {
      const ax = 0.086, stock = [[-0.326, 0.032, -0.086, 0.0178], [-0.200, 0.046, -0.046, 0.0190], [-0.095, 0.057, -0.006, 0.0174], [-0.035, 0.063, 0.011, 0.0164], [0.010, 0.069, 0.019, 0.0160], [0.026, 0.074, 0.030, 0.0148]];
      b.loft('chest', stock);
      b.plate('brass', [[-0.325, 0.034], [-0.337, 0.040], [-0.331, 0.010], [-0.330, -0.030], [-0.335, -0.066], [-0.345, -0.095], [-0.328, -0.090], [-0.319, -0.050], [-0.319, 0.000]], 0.0345, { bevel: 0.0060, round: 3 });
      // central body
      b.plate('brass', [[0.022, 0.027], [0.018, 0.068], [0.030, 0.094], [0.050, 0.1055], [0.156, 0.1055], [0.170, 0.098], [0.170, 0.030], [0.160, 0.026]], 0.0345, { bevel: 0.0052, round: 3 });
      for (const s of [-1, 1]) for (const [y, z] of [[0.045, 0.040], [0.040, 0.128], [0.078, 0.062]]) { b.across('steel', 0.0038, 0.0020, s * 0.0175, y, z, 18); b.box('dark', 0.0010, 0.0009, 0.0062, s * 0.0184, y, z, z * 20); }
      b.plate('steel', [[0.082, 0.050], [0.092, 0.044], [0.122, 0.044], [0.132, 0.050], [0.132, 0.058], [0.122, 0.064], [0.092, 0.064], [0.082, 0.058]], 0.0020, { x: -0.0172, bevel: 0.0008 });
      b.plate('dark', [[0.066, 0.1035], [0.142, 0.1035], [0.142, 0.1075], [0.066, 0.1075]], 0.0170, { bevel: 0.0010 });
      b.plate('dark', [[0.020, 0.082], [0.036, 0.092], [0.034, 0.108], [0.022, 0.118], [0.009, 0.121], [0.0075, 0.115], [0.017, 0.107], [0.018, 0.094]], 0.0090, { bevel: 0.0018, round: 2 });
      // the loop under the grip
      b.on('Lever'); b.plate('dark', [[0.132, 0.030], [0.128, 0.021], [0.100, 0.018], [0.096, -0.004], [0.086, -0.012], [0.062, -0.012], [0.054, -0.030], [0.036, -0.049], [0.010, -0.056], [-0.028, -0.052], [-0.054, -0.034], [-0.068, -0.006], [-0.073, 0.010], [-0.064, 0.012], [-0.059, -0.005], [-0.046, -0.028], [-0.024, -0.0445], [0.010, -0.0480], [0.031, -0.0415], [0.0455, -0.026], [0.052, 0.004], [0.050, 0.030]], 0.0105, { bevel: 0.0024, round: 2, holes: [[[0.092, 0.0225], [0.0885, 0.000], [0.082, -0.0045], [0.066, -0.0045], [0.0595, 0.002], [0.0590, 0.0225]]] });
      b.on('Shell'); b.upright('brass', 0.0052, 0.030, 0, 0, 0, 16); b.upright('bronze', 0.0040, 0.014, 0, 0.021, 0, 16); b.on('Body');
      b.trigger(0.073, 0.0270);
      const oct = (tag, r0, r1, z0, z1, y) => { const g = new THREE.CylinderGeometry(r1, r0, z1 - z0, 8); g.rotateY(Math.PI / 8); g.rotateX(Math.PI / 2); g.translate(0, y, (z0 + z1) / 2); b.add(g, tag); };
      oct('metal', 0.0138, 0.0122, 0.168, 0.630, ax); b.bore(0.0056, ax, 0.6305); b.rod('metal', 0.0096, 0.0096, 0.168, 0.600, 0, 0.0595, 20); b.rod('dark', 0.0102, 0.0086, 0.598, 0.608, 0, 0.0595, 18);
      const fore = [[0.170, 0.084, 0.0400, 0.0190], [0.250, 0.084, 0.0380, 0.0205], [0.350, 0.084, 0.0430, 0.0192], [0.378, 0.083, 0.0465, 0.0178]];
      b.loft('chest', fore); b.loft('dark', [[0.374, 0.086, 0.0455, 0.0184], [0.392, 0.085, 0.0470, 0.0172], [0.400, 0.082, 0.0500, 0.0140]], { steps: 10 });
      b.plate('dark', [[0.540, 0.049], [0.552, 0.049], [0.552, 0.098], [0.540, 0.098]], 0.0270, { bevel: 0.0060, round: 3 });
      b.plate('dark', [[0.600, 0.096], [0.620, 0.096], [0.614, 0.110], [0.607, 0.111]], 0.0034, { bevel: 0.0006 }); b.ball('brass', 0.0021, 0, 0.1105, 0.6085);
      for (const s of [-1, 1]) b.plate('dark', [[0.196, 0.097], [0.222, 0.097], [0.204, 0.112], [0.197, 0.112]], 0.0040, { x: s * 0.0052, bevel: 0.0007 }); b.plate('dark', [[0.194, 0.096], [0.236, 0.096], [0.232, 0.101], [0.194, 0.103]], 0.0140, { bevel: 0.0010 });
      b.hoop('steel', 0.0130, 0.0020, -0.0245, 0.056, 0.030, 'side'); b.bar('steel', 0.0026, [-0.016, 0.069, 0.030], [-0.0245, 0.069, 0.030]);
    },

    salvage(b) {
      const ax = 0.086;
      b.plate('navy', [[-0.034, 0.042], [-0.038, 0.098], [-0.028, 0.108], [0.150, 0.110], [0.162, 0.102], [0.162, 0.050], [0.140, 0.040], [0.066, 0.040]], 0.0370, { bevel: 0.0042, round: 2 });
      // mismatched patches, bolted on where the shell was broken
      const patch = (x, pts, bolts) => { b.plate('rust', pts, 0.0042, { x, bevel: 0.0011 }); bolts.forEach(([z, y], i) => b.across(i % 2 ? 'bronze' : 'steel', 0.0036, 0.0036, x + Math.sign(x) * 0.0034, y, z, 6)); };
      patch(0.0196, [[0.054, 0.049], [0.060, 0.097], [0.118, 0.103], [0.155, 0.096], [0.150, 0.054], [0.104, 0.046]], [[0.066, 0.056], [0.069, 0.090], [0.144, 0.092], [0.140, 0.059]]);
      patch(-0.0196, [[-0.027, 0.055], [-0.030, 0.095], [0.030, 0.102], [0.046, 0.082], [0.034, 0.052]], [[-0.019, 0.062], [-0.021, 0.089], [0.026, 0.094], [0.029, 0.060]]);
      b.box('steel', 0.0014, 0.017, 0.060, -0.0184, 0.088, 0.098); b.plate('khaki', [[-0.018, 0.048], [-0.018, 0.084], [0.022, 0.080], [0.040, 0.050]], 0.0016, { x: 0.0188, bevel: 0.0005 });
      b.plate('rust', [[-0.022, 0.106], [0.052, 0.107], [0.050, 0.1125], [-0.020, 0.1115]], 0.0270, { bevel: 0.0012 }); for (const [z, s] of [[-0.012, 1], [0.040, -1]]) b.upright('steel', 0.0032, 0.0030, s * 0.008, 0.1135, z, 6);
      b.on('Handle'); b.bar('steel', 0.0040, [-0.017, 0.094, 0.082], [-0.043, 0.094, 0.082], 12); b.ball('brown', 0.0088, -0.047, 0.094, 0.082); b.on('Body');
      b.guard('metal', 0.016, 0.075, 0.006, 0.042); b.trigger(0.040, 0.041);
      b.grip('brown'); for (let i = 0; i < 5; i++) b.plate('cloth', [[-0.0335 - i * 0.0027, 0.008 - i * 0.0122], [0.0205 - i * 0.0034, 0.0145 - i * 0.0122], [0.0180 - i * 0.0034, 0.0005 - i * 0.0122], [-0.0350 - i * 0.0027, -0.0055 - i * 0.0122]], 0.0345 - (i % 2) * 0.0008, { bevel: 0.0062, round: 3 });
      // box magazine, taped
      b.on('Mag'); b.plate('metal', [[0.082, 0.044], [0.132, 0.044], [0.144, -0.072], [0.094, -0.078]], 0.0230, { bevel: 0.0026, round: 2 }); b.plate('rust', [[0.091, -0.075], [0.147, -0.068], [0.148, -0.079], [0.091, -0.086]], 0.0275, { bevel: 0.0022 });
      b.plate('cloth', [[0.0845, -0.004], [0.1410, 0.002], [0.1435, -0.026], [0.0875, -0.032]], 0.0258, { bevel: 0.0016 }); b.plate('cloth', [[0.0865, -0.021], [0.1430, -0.019], [0.1445, -0.036], [0.0885, -0.038]], 0.0268, { bevel: 0.0016 }); b.on('Body');
      // pipe front end: a sleeve, a rusty repair and clamps
      b.rod('navy', 0.0205, 0.0205, 0.158, 0.386, 0, ax, 26); b.ring('metal', 0.0228, 0.0100, 0.158, 0.172, 0, ax, 26); b.ring('metal', 0.0222, 0.0100, 0.376, 0.394, 0, ax, 8);
      b.ring('rust', 0.0222, 0.0190, 0.212, 0.292, 0, ax, 26); const clamp = (z, r) => { b.ring('steel', r, r - 0.0030, z - 0.0042, z + 0.0042, 0, ax, 26); b.box('steel', 0.0095, 0.0070, 0.0120, 0.004, ax + r + 0.0022, z); b.across('dark', 0.0026, 0.0160, 0.004, ax + r + 0.0024, z, 8); };
      clamp(0.216, 0.0240); clamp(0.288, 0.0240); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const h = [[0.314, 0], [0.336, 0], [0.358, 0]][i]; b.across('hole', 0.0052, 0.0012, s * 0.0203, ax, h[0], 14); }
      const wrap = []; for (let i = 0; i <= 14; i++) wrap.push([0.224 + i * 0.0040, ax + 0.0232 + (i % 3) * 0.0005, ax - 0.0236 - (i % 2) * 0.0007, 0.0234 + (i % 2) * 0.0005]); b.loft('cloth', wrap, { steps: 28, e: 2 }); b.plate('cloth', [[0.268, 0.066], [0.279, 0.064], [0.284, 0.030], [0.277, 0.026], [0.271, 0.031]], 0.0022, { x: 0.0215, bevel: 0.0006 });
      b.rod('metal', 0.0116, 0.0110, 0.390, 0.622, 0, ax, 20); b.rod('rust', 0.0158, 0.0158, 0.462, 0.500, 0, ax, 8); b.ring('metal', 0.0172, 0.0100, 0.498, 0.507, 0, ax, 20); b.ring('metal', 0.0172, 0.0100, 0.455, 0.464, 0, ax, 20);
      b.ring('steel', 0.0152, 0.0072, 0.594, 0.630, 0, ax, 6); b.bore(0.0074, ax, 0.6225); for (let i = 0; i < 4; i++) b.ring('bronze', 0.0132, 0.0100, 0.540 + i * 0.0055, 0.5440 + i * 0.0055, 0, ax, 18);
      b.upright('steel', 0.0024, 0.026, 0, ax + 0.0240, 0.572, 10); b.ring('metal', 0.0150, 0.0100, 0.564, 0.580, 0, ax, 18); b.ring('steel', 0.0088, 0.0048, 0.000, 0.0055, 0, 0.1215, 6);
      // tube stock with a padded cheek and a board at the shoulder
      b.bar('metal', 0.0102, [0, 0.090, -0.030], [0, 0.082, -0.318], 18); b.bar('metal', 0.0086, [0, 0.050, -0.030], [0, -0.034, -0.318], 18); b.bar('rust', 0.0072, [0, 0.080, -0.196], [0, 0.002, -0.200], 14);
      const pad = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pad.push([-0.262 + t * 0.150, 0.1005 + t * 0.002 + (i % 3) * 0.0007, 0.0665 + t * 0.003 - (i % 2) * 0.0009, 0.0172 + (i % 2) * 0.0007]); } b.loft('cloth', pad, { steps: 34, e: 2.2 });
      b.plate('brown', [[-0.312, 0.104], [-0.335, 0.100], [-0.335, -0.056], [-0.314, -0.062]], 0.0360, { bevel: 0.0060, round: 3 }); b.plate('rust', [[-0.306, 0.092], [-0.314, 0.092], [-0.314, -0.046], [-0.306, -0.046]], 0.0260, { bevel: 0.0012 });
    },

    hunting(b) {
      const ax = 0.084, stock = [[-0.346, 0.050, -0.086, 0.0195], [-0.220, 0.0560, -0.050, 0.0202], [-0.120, 0.0580, -0.020, 0.0182], [-0.090, 0.0560, -0.018, 0.0168], [-0.064, 0.0530, -0.031, 0.0168], [-0.042, 0.0525, -0.046, 0.0170], [-0.022, 0.0550, -0.044, 0.0170], [-0.006, 0.0600, -0.022, 0.0172], [0.012, 0.0680, 0.010, 0.0184], [0.034, 0.0740, 0.028, 0.0208], [0.100, 0.0760, 0.031, 0.0222], [0.240, 0.0760, 0.036, 0.0212], [0.400, 0.0745, 0.046, 0.0172]];
      b.loft('furn', stock, { steps: 74 }); b.loft('dark', [[0.396, 0.0755, 0.0452, 0.0178], [0.420, 0.0740, 0.0480, 0.0168], [0.436, 0.0700, 0.0540, 0.0120]], { steps: 12 });
      b.loft('rubber', [[-0.360, 0.0460, -0.0860, 0.0180], [-0.3565, 0.0500, -0.0895, 0.0196], [-0.342, 0.0505, -0.0868, 0.0200]], { steps: 8 });
      // metalwork
      b.rod('metal', 0.0160, 0.0160, -0.026, 0.172, 0, ax, 24); b.on('Bolt'); b.rod('metal', 0.0085, 0.0150, -0.052, -0.0262, 0, ax - 0.002, 20); b.rod('steel', 0.0108, 0.0108, -0.0262, 0.060, 0, ax, 20); b.on('Body'); b.box('steel', 0.0014, 0.0130, 0.066, -0.0157, ax + 0.004, 0.086);
      b.rod('metal', 0.0155, 0.0120, 0.172, 0.250, 0, ax, 24); b.rod('metal', 0.0120, 0.0086, 0.250, 0.752, 0, ax, 24); b.ring('metal', 0.0092, 0.0046, 0.746, 0.758, 0, ax, 20); b.bore(0.0048, ax, 0.7530);
      b.on('Bolt'); b.bar('steel', 0.0044, [-0.010, ax, -0.006], [-0.040, ax - 0.014, -0.012], 14); b.bar('steel', 0.0040, [-0.040, ax - 0.014, -0.012], [-0.050, ax - 0.036, -0.020], 14); b.ball('dark', 0.0092, -0.052, ax - 0.042, -0.022); b.on('Body');
      b.guard('dark', 0.004, 0.074, -0.004, 0.032); b.trigger(0.036, 0.0300); b.plate('dark', [[0.070, 0.0345], [0.150, 0.0360], [0.150, 0.0295], [0.074, 0.0265]], 0.0200, { bevel: 0.0020 }); b.on('Mag'); b.plate('metal', [[0.086, 0.040], [0.138, 0.040], [0.138, 0.0165], [0.086, 0.0135]], 0.0165, { bevel: 0.0022, round: 2 }); b.on('Body');
      b.plate('dark', [[0.726, 0.090], [0.742, 0.090], [0.738, 0.104], [0.732, 0.104]], 0.0030, { bevel: 0.0005 });
      // plain scope
      const sy = 0.125; for (const z of [0.006, 0.140]) { b.plate('dark', [[z - 0.010, 0.098], [z + 0.010, 0.098], [z + 0.008, sy - 0.004], [z - 0.008, sy - 0.004]], 0.0180, { bevel: 0.0020 }); b.ring('dark', 0.0166, 0.0110, z - 0.008, z + 0.008, 0, sy, 22); b.across('steel', 0.0030, 0.0360, 0, sy - 0.010, z, 12); }
      b.rod('metal', 0.0128, 0.0128, -0.050, 0.200, 0, sy, 24); b.rod('metal', 0.0175, 0.0175, -0.096, -0.062, 0, sy, 24); b.rod('metal', 0.0175, 0.0128, -0.062, -0.046, 0, sy, 24); b.rod('metal', 0.0128, 0.0200, 0.198, 0.232, 0, sy, 24); b.rod('metal', 0.0200, 0.0200, 0.232, 0.262, 0, sy, 24);
      b.ring('metal', 0.0212, 0.0172, 0.256, 0.268, 0, sy, 26); b.ring('dark', 0.0184, 0.0140, -0.104, -0.092, 0, sy, 24); b.upright('metal', 0.0088, 0.016, 0, sy + 0.0170, 0.074, 20); b.across('metal', 0.0088, 0.016, -0.0170, sy, 0.074, 20); b.upright('steel', 0.0076, 0.004, 0, sy + 0.0265, 0.074, 20);
      for (const [r, z, q] of [[0.0176, 0.2626, 1], [0.0144, -0.0966, -1]]) { const g = new THREE.CircleGeometry(r, 24); if (q < 0) g.rotateY(Math.PI); g.translate(0, sy, z); b.add(g, 'lens'); }
      // leather sling loops
      for (const [z0, z1] of [[-0.276, -0.246], [0.316, 0.340]]) b.loft('leather', stock, { from: z0, to: z1, grow: 0.0020, steps: 5 });
      for (const [z, y] of [[-0.261, -0.072], [0.328, 0.029]]) { b.box('leather', 0.0120, 0.020, 0.0040, 0, y, z); b.hoop('steel', 0.0125, 0.0019, 0, y - 0.018, z); b.across('steel', 0.0030, 0.0170, 0, y + 0.004, z, 12); }
    },

    survivor(b) {
      const ax = 0.090;
      b.plate('metal', [[-0.032, 0.040], [-0.036, 0.066], [0.150, 0.076], [0.150, 0.034], [0.142, 0.020], [0.076, 0.020], [0.070, 0.040]], 0.0235, { bevel: 0.0030, round: 2 });
      b.plate('navy', [[-0.036, 0.066], [-0.036, 0.101], [-0.026, 0.111], [0.146, 0.111], [0.158, 0.104], [0.158, 0.072], [0.146, 0.070]], 0.0275, { bevel: 0.0052, round: 3 });
      b.box('steel', 0.0014, 0.0140, 0.056, -0.0138, 0.0915, 0.070); b.box('dark', 0.0024, 0.0040, 0.060, -0.0142, 0.0822, 0.070); b.plate('khaki', [[0.082, 0.079], [0.080, 0.103], [0.128, 0.105], [0.136, 0.092], [0.126, 0.078]], 0.0018, { x: 0.0142, bevel: 0.0006 }); for (const [y, z] of [[0.084, 0.087], [0.099, 0.123]]) b.across('steel', 0.0026, 0.0022, 0.0156, y, z, 12);
      b.box('dark', 0.0012, 0.0052, 0.052, 0.0139, 0.097, 0.012); b.on('Handle'); b.bar('steel', 0.0036, [0.012, 0.097, 0.034], [0.030, 0.097, 0.034], 12); b.ball('dark', 0.0066, 0.033, 0.097, 0.034); b.on('Body');
      b.guard('metal', 0.018, 0.077, 0.010, 0.041); b.trigger(0.040, 0.040); b.screws([[0.0122, 0.058, 0.136], [-0.0122, 0.058, 0.136], [0.0122, 0.050, -0.018], [-0.0122, 0.050, -0.018]]);
      b.plate('furn', [[-0.026, 0.040], [0.022, 0.040], [0.0195, 0.018], [0.0145, -0.004], [0.0060, -0.030], [-0.001, -0.062], [-0.044, -0.064], [-0.036, -0.026], [-0.029, 0.002], [-0.033, 0.024]], 0.0310, { bevel: 0.0085, round: 3 }); for (const s of [-1, 1]) b.across('steel', 0.0036, 0.0020, s * 0.0158, -0.020, -0.016, 16);
      // short straight magazine with tape
      b.on('Mag'); b.plate('metal', [[0.080, 0.036], [0.138, 0.036], [0.144, -0.066], [0.086, -0.070]], 0.0215, { bevel: 0.0028, round: 2 }); b.plate('dark', [[0.083, -0.067], [0.147, -0.063], [0.148, -0.073], [0.083, -0.078]], 0.0262, { bevel: 0.0022 }); b.plate('cloth', [[0.0815, -0.018], [0.1425, -0.014], [0.1440, -0.040], [0.0830, -0.044]], 0.0238, { bevel: 0.0014 }); b.on('Body');
      // plain wooden stock with a cloth wrap
      const stock = [[-0.272, 0.108, -0.028, 0.0190], [-0.200, 0.108, 0.002, 0.0194], [-0.120, 0.107, 0.038, 0.0180], [-0.060, 0.106, 0.057, 0.0165], [-0.030, 0.105, 0.062, 0.0158]];
      b.loft('furn', stock); b.loft('rubber', [[-0.285, 0.1050, -0.0300, 0.0176], [-0.2815, 0.1085, -0.0345, 0.0190], [-0.268, 0.1085, -0.0300, 0.0195]], { steps: 8 }); b.ring('metal', 0.0200, 0.0100, -0.040, -0.030, 0, 0.086, 20);
      for (let i = 0; i < 6; i++) b.loft('cloth', stock, { from: -0.226 + i * 0.0135, to: -0.2095 + i * 0.0135, grow: 0.0018 + (i % 2) * 0.0010, steps: 4, lean: 0.16 });
      // round fore-end, taped, then the bare barrel and a tall fixed front sight
      const fore = [[0.158, ax + 0.0235, ax - 0.0250, 0.0230], [0.172, ax + 0.0245, ax - 0.0275, 0.0245], [0.290, ax + 0.0240, ax - 0.0270, 0.0242], [0.372, ax + 0.0205, ax - 0.0225, 0.0208], [0.384, ax + 0.0175, ax - 0.0190, 0.0178]];
      b.loft('khaki', fore); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.plate('hole', [[0.186 + i * 0.026, ax + 0.004], [0.189 + i * 0.026, ax + 0.001], [0.200 + i * 0.026, ax + 0.001], [0.203 + i * 0.026, ax + 0.004], [0.200 + i * 0.026, ax + 0.007], [0.189 + i * 0.026, ax + 0.007]], 0.0014, { x: s * 0.0242, bevel: 0 });
      for (let i = 0; i < 4; i++) b.loft('cloth', fore, { from: 0.300 + i * 0.0128, to: 0.3155 + i * 0.0128, grow: 0.0014 + (i % 2) * 0.0008, steps: 4, lean: -0.14 });
      b.rod('metal', 0.0094, 0.0084, 0.380, 0.530, 0, ax, 20); b.ring('metal', 0.0118, 0.0056, 0.524, 0.553, 0, ax, 20); b.bore(0.0058, ax, 0.5475);
      b.plate('dark', [[0.398, ax - 0.013], [0.446, ax - 0.013], [0.446, ax + 0.010], [0.430, ax + 0.050], [0.418, ax + 0.050], [0.398, ax + 0.012]], 0.0140, { bevel: 0.0024, round: 2, holes: [[[0.411, ax + 0.014], [0.438, ax + 0.014], [0.4265, ax + 0.040], [0.4215, ax + 0.040]]] });
      b.plate('dark', [[-0.026, 0.109], [0.030, 0.109], [0.026, 0.120], [0.004, 0.137], [-0.012, 0.137], [-0.020, 0.122]], 0.0150, { bevel: 0.0022, round: 2, holes: [[[-0.010, 0.120], [0.012, 0.120], [0.002, 0.130], [-0.008, 0.130]]] });
      for (const [z, y] of [[-0.236, -0.026], [0.404, 0.064]]) b.hoop('steel', 0.0120, 0.0018, 0, y, z);
    },

    pistol(b) {
      // slide
      b.plate('metal', [[-0.044, 0.044], [-0.046, 0.066], [-0.040, 0.0705], [0.138, 0.0705], [0.146, 0.065], [0.146, 0.044]], 0.0265, { bevel: 0.0035, round: 2 });
      for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) b.box('dark', 0.001, 0.020, 0.0021, s * 0.0133, 0.0565, -0.037 + i * 0.0048, 0.16); for (let i = 0; i < 5; i++) b.box('dark', 0.001, 0.018, 0.0021, s * 0.0133, 0.0565, 0.112 + i * 0.0048, 0.16); }
      b.box('steel', 0.0012, 0.012, 0.034, -0.0130, 0.0625, 0.050); b.box('steel', 0.012, 0.0012, 0.034, -0.006, 0.0704, 0.050);
      b.rod('steel', 0.0072, 0.0072, 0.140, 0.1495, 0, 0.0575); b.bore(0.0047, 0.0575, 0.1497);
      b.rod('dark', 0.0035, 0.0035, 0.140, 0.1475, 0, 0.0468, 10);
      // sights
      b.plate('dark', [[0.126, 0.0700], [0.137, 0.0700], [0.134, 0.0755], [0.1285, 0.0755]], 0.0035, { bevel: 0.0005 });
      for (const s of [-1, 1]) b.box('dark', 0.0065, 0.0068, 0.009, s * 0.0062, 0.0728, -0.036); b.box('dark', 0.020, 0.003, 0.009, 0, 0.0708, -0.036);
      b.box('white', 0.0022, 0.0022, 0.0006, 0, 0.0742, 0.1282); for (const s of [-1, 1]) b.box('white', 0.0018, 0.0018, 0.0006, s * 0.0062, 0.0738, -0.0408);
      // frame and grip
      b.plate('furn', [[-0.040, 0.0445], [0.140, 0.0445], [0.140, 0.0315], [0.078, 0.0295], [0.070, 0.0255], [0.026, 0.0255], [0.0215, 0.014], [0.0185, 0.000], [0.0145, -0.012], [0.0115, -0.026], [0.0055, -0.044], [0.0015, -0.064], [-0.046, -0.064], [-0.0445, -0.052], [-0.037, -0.030], [-0.030, -0.006], [-0.0295, 0.014], [-0.036, 0.028], [-0.052, 0.0365], [-0.050, 0.0425]], 0.0275, { bevel: 0.0062, round: 3 });
      for (const s of [-1, 1]) for (let i = 0; i < 9; i++) b.box('dark', 0.0012, 0.0019, 0.026, s * 0.0138, 0.010 - i * 0.0070, -0.0085 - i * 0.0026);
      b.guard('furn', 0.022, 0.078, -0.004, 0.030); b.trigger(0.041, 0.0285);
      for (let i = 0; i < 3; i++) b.box('dark', 0.0245, 0.003, 0.004, 0, 0.0308, 0.094 + i * 0.013);
      b.plate('dark', [[-0.0475, -0.062], [0.0035, -0.062], [0.0065, -0.0715], [-0.048, -0.0735]], 0.0285, { bevel: 0.003, round: 2 });
      b.box('metal', 0.0025, 0.0045, 0.026, 0.0143, 0.0415, 0.012); b.across('metal', 0.0036, 0.0305, 0, 0.0185, 0.0185, 12); b.screws([[0.0138, 0.037, 0.060], [-0.0138, 0.037, 0.060]]);
    },

    carbine(b) {
      const ax = 0.094;
      // lower and upper receiver
      b.plate('metal', [[-0.030, 0.040], [-0.034, 0.066], [0.150, 0.076], [0.150, 0.036], [0.142, 0.020], [0.076, 0.020], [0.070, 0.040]], 0.0225, { bevel: 0.0025, round: 2 });
      b.plate('metal', [[-0.034, 0.066], [-0.034, 0.104], [-0.026, 0.1135], [0.158, 0.1135], [0.158, 0.074], [0.146, 0.072]], 0.0255, { bevel: 0.004, round: 2 });
      b.box('steel', 0.0012, 0.0135, 0.052, -0.0129, 0.0935, 0.070); b.box('dark', 0.0022, 0.0040, 0.056, -0.0132, 0.0845, 0.070); b.plate('metal', [[0.018, 0.088], [0.034, 0.088], [0.030, 0.103], [0.018, 0.1]], 0.006, { x: -0.0145, bevel: 0.001 });
      b.rod('metal', 0.0052, 0.0052, 0.004, 0.018, -0.0145, 0.094, 12); b.box('metal', 0.030, 0.0055, 0.011, 0, 0.1075, -0.036); b.box('dark', 0.040, 0.0045, 0.006, 0.004, 0.1075, -0.041);
      b.guard('metal', 0.018, 0.077, 0.010, 0.041); b.trigger(0.040, 0.040);
      b.screws([[0.0118, 0.060, 0.140], [-0.0118, 0.060, 0.140], [0.0118, 0.052, -0.018], [-0.0118, 0.052, -0.018]]); b.box('metal', 0.002, 0.0035, 0.018, 0.0125, 0.050, -0.002); b.upright('metal', 0.004, 0.003, -0.0115, 0.048, 0.082, 10); b.box('metal', 0.0024, 0.018, 0.008, 0.0120, 0.056, 0.084);
      b.grip('furn');
      // magazine: gently curved box
      const mag = (t, front) => [0.078 + (front ? 0.060 : 0) + 0.030 * t * t, 0.036 - 0.170 * t];
      const edge = front => Array.from({ length: 7 }, (_, i) => mag(i / 6, front));
      b.plate('poly', [...edge(true), ...edge(false).reverse()], 0.0215, { bevel: 0.003, round: 2 });
      for (const s of [-1, 1]) for (const f of [0.28, 0.5, 0.72]) b.plate('dark', [0.32, 0.46, 0.60, 0.74, 0.88].map(t => { const p = mag(t), q = mag(t, true); return [p[0] + (q[0] - p[0]) * f - 0.0015, p[1]]; }).concat([0.88, 0.74, 0.60, 0.46, 0.32].map(t => { const p = mag(t), q = mag(t, true); return [p[0] + (q[0] - p[0]) * f + 0.0015, p[1]]; })), 0.0012, { x: s * 0.0108, bevel: 0 });
      b.plate('poly', [[0.104, -0.128], [0.172, -0.128], [0.174, -0.1385], [0.104, -0.1385]], 0.026, { bevel: 0.002 });
      // stock on its tube
      b.rod('metal', 0.0145, 0.0145, -0.215, -0.030, 0, ax, 18); b.ring('metal', 0.0175, 0.010, -0.042, -0.033, 0, ax, 14);
      b.plate('furn', [[-0.098, 0.1125], [-0.255, 0.1155], [-0.272, 0.110], [-0.272, -0.018], [-0.256, -0.018], [-0.226, 0.030], [-0.170, 0.062], [-0.104, 0.074]], 0.036, { bevel: 0.0075, round: 3, holes: [[[-0.206, 0.062], [-0.246, 0.022], [-0.246, 0.062]]] });
      b.plate('rubber', [[-0.270, 0.1125], [-0.281, 0.106], [-0.281, -0.014], [-0.270, -0.020]], 0.034, { bevel: 0.004, round: 2 }); b.box('dark', 0.010, 0.006, 0.030, 0, 0.0655, -0.128);
      // handguard with side slots, barrel and muzzle device
      const hex = r => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4; return [Math.cos(a) * r, Math.sin(a) * r * 1.08]; });
      { const s = new THREE.Shape(); hex(0.0245).forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.240, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.0015, bevelSegments: 1 }); g.translate(0, ax - 0.002, 0.160); const n = g.toNonIndexed ? (g.index ? g.toNonIndexed() : g) : g; b.out.push({ pos: n.attributes.position.array, tag: 'furn' }); }
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { b.plate('hole', [[0.176 + i * 0.036, ax - 0.008], [0.200 + i * 0.036, ax - 0.008], [0.204 + i * 0.036, ax - 0.002], [0.200 + i * 0.036, ax + 0.004], [0.176 + i * 0.036, ax + 0.004], [0.172 + i * 0.036, ax - 0.002]], 0.0012, { x: s * 0.0240, bevel: 0 }); }
      b.rod('metal', 0.0095, 0.0085, 0.395, 0.505, 0, ax); b.rod('metal', 0.0125, 0.0125, 0.425, 0.447, 0, ax); b.rod('metal', 0.0110, 0.0110, 0.505, 0.548, 0, ax, 16); b.ring('metal', 0.0115, 0.0055, 0.546, 0.553, 0, ax, 16); b.bore(0.0056, ax, 0.5485);
      for (let i = 0; i < 5; i++) { const a = -0.4 + i * Math.PI * 0.32; b.box('hole', 0.0035, 0.0016, 0.026, Math.cos(a) * 0.0108, ax + Math.sin(a) * 0.0108, 0.526, 0, 0, a - Math.PI / 2); }
      // top rail, optic and folded sights
      b.rail('dark', -0.030, 0.396, 0.1155);
      b.plate('metal', [[0.052, 0.123], [0.118, 0.123], [0.118, 0.131], [0.112, 0.136], [0.058, 0.136], [0.052, 0.131]], 0.027, { bevel: 0.002 }); b.ring('metal', 0.0205, 0.0165, 0.050, 0.122, 0, 0.1535, 22); b.across('metal', 0.0065, 0.014, -0.022, 0.1535, 0.086, 14); b.upright('metal', 0.0065, 0.010, 0, 0.1765, 0.086, 14);
      { for (const z of [0.0565, 0.1155]) { const g = new THREE.CircleGeometry(0.0167, 20); g.translate(0, 0.1535, z); b.out.push({ pos: g.toNonIndexed().attributes.position.array, tag: 'glass' }); const h = new THREE.CircleGeometry(0.0167, 20); h.rotateY(Math.PI); h.translate(0, 0.1535, z - 0.0002); b.out.push({ pos: h.toNonIndexed().attributes.position.array, tag: 'glass' }); } }
      b.plate('dark', [[-0.026, 0.122], [0.006, 0.122], [0.006, 0.128], [-0.022, 0.132]], 0.018, { bevel: 0.001 }); b.plate('dark', [[0.352, 0.122], [0.390, 0.122], [0.386, 0.132], [0.352, 0.128]], 0.018, { bevel: 0.001 });
    },

    shotgun(b) {
      const ax = 0.094, tube = 0.0655;
      b.plate('metal', [[-0.030, 0.040], [-0.034, 0.082], [-0.018, 0.1095], [0.176, 0.1115], [0.184, 0.106], [0.184, 0.048], [0.172, 0.040]], 0.030, { bevel: 0.0055, round: 3 });
      b.box('steel', 0.0014, 0.020, 0.062, -0.0150, 0.088, 0.098); b.box('hole', 0.022, 0.0014, 0.074, 0, 0.0398, 0.110); b.screws([[0.0152, 0.052, 0.020], [-0.0152, 0.052, 0.020], [0.0152, 0.052, 0.072], [-0.0152, 0.052, 0.072]]);
      b.guard('metal', 0.018, 0.077, 0.008, 0.042); b.trigger(0.040, 0.040); b.across('metal', 0.0032, 0.015, 0, 0.034, 0.072, 10);
      b.grip('furn');
      // fixed stock with a raised comb
      b.plate('furn', [[-0.024, 0.084], [-0.030, 0.040], [-0.060, 0.034], [-0.150, 0.016], [-0.316, -0.032], [-0.324, 0.090], [-0.300, 0.0965], [-0.110, 0.0985], [-0.060, 0.0935]], 0.038, { bevel: 0.011, round: 4 });
      b.plate('rubber', [[-0.314, -0.034], [-0.332, -0.032], [-0.340, 0.030], [-0.336, 0.091], [-0.321, 0.093]], 0.037, { bevel: 0.008, round: 3 });
      // barrel above the magazine tube
      b.rod('metal', 0.0125, 0.0112, 0.180, 0.596, 0, ax, 20); b.ring('metal', 0.0122, 0.0095, 0.590, 0.600, 0, ax, 18); b.bore(0.0097, ax, 0.5965);
      b.rod('metal', 0.0130, 0.0130, 0.180, 0.540, 0, tube, 20); b.rod('metal', 0.0142, 0.0125, 0.540, 0.556, 0, tube, 18); b.plate('metal', [[0.496, 0.052], [0.514, 0.052], [0.514, 0.106], [0.496, 0.106]], 0.029, { bevel: 0.006, round: 2 });
      b.plate('dark', [[0.578, 0.1045], [0.592, 0.1045], [0.590, 0.114], [0.586, 0.114]], 0.003, { bevel: 0.0005 }); b.rail('dark', 0.000, 0.150, 0.1125); b.plate('dark', [[0.010, 0.118], [0.030, 0.118], [0.030, 0.124], [0.010, 0.135]], 0.020, { bevel: 0.0015, holes: [] });
      // ribbed pump
      b.on('Pump');
      b.rod('furn', 0.0215, 0.0225, 0.246, 0.262, 0, tube - 0.001, 20); b.rod('furn', 0.0225, 0.0225, 0.262, 0.408, 0, tube - 0.001, 20); b.rod('furn', 0.0225, 0.0185, 0.408, 0.424, 0, tube - 0.001, 20);
      for (let i = 0; i < 10; i++) b.ring('furn', 0.0243, 0.018, 0.270 + i * 0.0135, 0.2765 + i * 0.0135, 0, tube - 0.001, 20);
      for (const s of [-1, 1]) b.box('steel', 0.0022, 0.008, 0.070, s * 0.0135, tube + 0.002, 0.216);
      b.on('Shell'); b.upright('shell', 0.0098, 0.046, 0, 0.010, 0, 18); b.upright('brass', 0.0102, 0.014, 0, -0.018, 0, 18); b.upright('brass', 0.0112, 0.0022, 0, -0.026, 0, 18); b.on('Body');
      // spare shells on the left side of the receiver
      b.plate('dark', [[0.036, 0.048], [0.166, 0.048], [0.166, 0.104], [0.036, 0.104]], 0.003, { x: 0.0165, bevel: 0.001 });
      for (let i = 0; i < 5; i++) { const z = 0.050 + i * 0.0255; b.upright('shell', 0.0098, 0.046, 0.0265, 0.083, z, 14); b.upright('brass', 0.0102, 0.014, 0.0265, 0.053, z, 14); b.upright('brass', 0.0112, 0.0022, 0.0265, 0.0455, z, 14); } b.box('dark', 0.0035, 0.012, 0.130, 0.0372, 0.078, 0.101);
    },

    scoped(b) {
      const ax = 0.096;
      // one-piece stock with an adjustable cheek rest
      b.plate('furn', [[-0.034, 0.040], [-0.036, 0.078], [-0.026, 0.087], [0.366, 0.087], [0.392, 0.078], [0.394, 0.056], [0.372, 0.044], [0.180, 0.034], [0.074, 0.034], [0.066, 0.040]], 0.044, { bevel: 0.010, round: 3 });
      b.plate('furn', [[-0.030, 0.082], [-0.034, 0.044], [-0.070, 0.042], [-0.128, 0.030], [-0.170, -0.010], [-0.322, -0.026], [-0.322, 0.086], [-0.120, 0.086], [-0.072, 0.084]], 0.036, { bevel: 0.009, round: 3, holes: [[[-0.176, 0.012], [-0.146, 0.046], [-0.190, 0.054], [-0.270, 0.054], [-0.270, 0.004]]] });
      b.plate('furn', [[-0.112, 0.094], [-0.262, 0.094], [-0.262, 0.112], [-0.250, 0.120], [-0.122, 0.120], [-0.112, 0.113]], 0.034, { bevel: 0.010, round: 3 }); for (const z of [-0.150, -0.224]) b.upright('steel', 0.004, 0.020, 0, 0.090, z, 10);
      b.plate('rubber', [[-0.326, -0.028], [-0.342, -0.026], [-0.342, 0.090], [-0.326, 0.092]], 0.037, { bevel: 0.006, round: 3 }); for (const y of [0.000, 0.060]) b.rod('steel', 0.004, 0.004, -0.328, -0.320, 0, y, 10);
      b.grip('furn'); b.guard('metal', 0.018, 0.077, 0.006, 0.042); b.trigger(0.040, 0.040);
      // receiver, bolt and barrel
      b.rod('metal', 0.0175, 0.0175, -0.050, 0.190, 0, ax, 22); b.rod('steel', 0.0110, 0.0110, -0.080, -0.050, 0, ax, 16); b.box('steel', 0.0012, 0.013, 0.070, -0.0174, ax + 0.004, 0.090);
      { const g = new THREE.CylinderGeometry(0.0042, 0.0050, 0.052, 10); g.translate(0, 0.026, 0); g.rotateZ(1.95); g.rotateY(0.22); g.translate(-0.012, ax, -0.012); const n = g.toNonIndexed(); b.out.push({ pos: n.attributes.position.array, tag: 'steel' }); b.ball('dark', 0.0100, -0.0605, ax - 0.0205, -0.0005); }
      b.rod('metal', 0.0160, 0.0135, 0.188, 0.260, 0, ax, 20); b.rod('metal', 0.0135, 0.0105, 0.260, 0.712, 0, ax, 20); b.rod('metal', 0.0150, 0.0150, 0.712, 0.774, 0, ax, 18); b.ring('metal', 0.0148, 0.0052, 0.772, 0.778, 0, ax, 18); b.bore(0.0054, ax, 0.7745);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.box('hole', 0.0012, 0.015, 0.009, s * 0.0149, ax, 0.725 + i * 0.017);
      b.plate('dark', [[0.084, 0.036], [0.158, 0.036], [0.164, -0.020], [0.092, -0.020]], 0.024, { bevel: 0.003, round: 2 }); b.plate('dark', [[0.089, -0.018], [0.167, -0.018], [0.168, -0.026], [0.089, -0.026]], 0.027, { bevel: 0.002 });
      // telescopic sight
      const sy = 0.158; b.rail('dark', -0.036, 0.186, 0.1115);
      for (const z of [0.004, 0.142]) { b.plate('metal', [[z - 0.011, 0.118], [z + 0.011, 0.118], [z + 0.011, sy - 0.006], [z - 0.011, sy - 0.006]], 0.024, { bevel: 0.002 }); b.ring('metal', 0.0205, 0.014, z - 0.010, z + 0.010, 0, sy, 20); for (const s of [-1, 1]) b.box('steel', 0.006, 0.006, 0.014, s * 0.0205, sy, z); }
      b.rod('metal', 0.0150, 0.0150, -0.030, 0.196, 0, sy, 22); b.rod('metal', 0.0205, 0.0205, -0.092, -0.044, 0, sy, 22); b.rod('metal', 0.0205, 0.0150, -0.044, -0.028, 0, sy, 22); b.rod('metal', 0.0150, 0.0265, 0.196, 0.232, 0, sy, 22); b.rod('metal', 0.0265, 0.0265, 0.232, 0.274, 0, sy, 24); b.ring('metal', 0.0282, 0.0235, 0.268, 0.282, 0, sy, 24); b.ring('metal', 0.0215, 0.0170, -0.098, -0.088, 0, sy, 22); b.ring('dark', 0.0222, 0.015, -0.066, -0.052, 0, sy, 18);
      { const g = new THREE.CircleGeometry(0.0240, 24); g.translate(0, sy, 0.2752); b.out.push({ pos: g.toNonIndexed().attributes.position.array, tag: 'glass' }); const h = new THREE.CircleGeometry(0.0175, 20); h.rotateY(Math.PI); h.translate(0, sy, -0.0926); b.out.push({ pos: h.toNonIndexed().attributes.position.array, tag: 'glass' }); }
      b.rod('metal', 0.0190, 0.0190, 0.058, 0.092, 0, sy, 18); b.upright('dark', 0.0105, 0.018, 0, sy + 0.0235, 0.075, 18); b.across('dark', 0.0105, 0.018, -0.0235, sy, 0.075, 18); b.across('dark', 0.0105, 0.014, 0.0220, sy, 0.075, 18);
      // folded two-leg rest under the fore-end
      b.plate('metal', [[0.318, 0.048], [0.352, 0.046], [0.348, 0.034], [0.322, 0.034]], 0.032, { bevel: 0.003 });
      for (const s of [-1, 1]) { b.rod('metal', 0.0055, 0.0055, 0.336, 0.500, s * 0.019, 0.038, 12); b.rod('steel', 0.0040, 0.0040, 0.500, 0.556, s * 0.019, 0.038, 10); b.rod('rubber', 0.0065, 0.0065, 0.556, 0.578, s * 0.019, 0.038, 10); }
    }
  };

  /* averaged normals inside each smooth patch, sharp across real edges */
  const geometry = type => {
    if (cache.has(type)) return cache.get(type);
    const b = builder(); MODELS[type](b);
    const groups = { metal: [], furn: [], glass: [] };
    for (const p of b.out) groups[p.tag === 'glass' ? 'glass' : ['furn', 'poly', 'rubber', 'shell', 'hole', 'chest', 'brown', 'khaki', 'cloth', 'leather'].includes(p.tag) ? 'furn' : 'metal'].push({ ...p, normal: creaseNormals(p.pos, 0.62) });
    cache.set(type, groups); return groups;
  };

  const TAGS = { navy: '#4a525f', rust: '#7c4e3c', chest: '#784630', brown: '#5c4536', khaki: '#85765b', cloth: '#938572', leather: '#735b43', lens: '#2c4a63', slate: '#466b91', ivory: '#d8c3a0', wrap: '#33363b', glow: '#60b8dc', blade: '#3b4048', edge: '#aeb0ae', bronze: '#96683a', metal: '#24262a', steel: '#6d7278', dark: '#141518', poly: '#1c1d20', rubber: '#121315', hole: '#050506', shell: '#8d2018', brass: '#b08a3c', white: '#d8ddd6', glass: '#1c3550' };
  const SURFACE = { metal: { roughness: 0.44, metalness: 0.62 }, furn: { roughness: 0.74, metalness: 0.02 }, glass: { roughness: 0.08, metalness: 0.55 } };

  /* a separate object, so a game can hide it, swap it or drop it */
  const object = (type, finish = 'black', label = FIREARMS[type].name) => {
    const group = new THREE.Group(); group.name = 'Weapon_' + label.replace(/[^\w]+/g, '_');
    for (const [surface, all] of Object.entries(geometry(type))) {
      const list = all.filter(p => p.node !== 'Shell');      // the loose shell is only for the game's reloading
      if (!list.length) continue;
      let n = 0; list.forEach(p => n += p.pos.length);
      const pos = new Float32Array(n), nor = new Float32Array(n), col = new Float32Array(n); let o = 0;
      for (const p of list) {
        const c = new THREE.Color(p.tag === 'furn' ? GUN_FURNITURE[finish] || GUN_FURNITURE.black : TAGS[p.tag]).convertSRGBToLinear();
        pos.set(p.pos, o); nor.set(p.normal, o); for (let i = 0; i < p.pos.length; i += 3) { col[o + i] = c.r; col[o + i + 1] = c.g; col[o + i + 2] = c.b; } o += p.pos.length;
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, ...SURFACE[surface] }));
      mesh.name = group.name + '_' + ({ metal: 'Metal', furn: 'Grip_and_Stock', glass: 'Glass' })[surface]; mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false; group.add(mesh);
    }
    return group;
  };
  /* points of the outside of a model, used to rest it against clothing */
  const outline = type => { const out = []; for (const list of Object.values(geometry(type))) for (const p of list) if (p.node !== 'Shell') for (let i = 0; i < p.pos.length; i += 9) out.push([p.pos[i], p.pos[i + 1], p.pos[i + 2]]); return out; };
  return { object, outline, parts: geometry, tags: TAGS, surface: SURFACE };   // parts: every separate piece, so moving parts can be exported on their own
})();

/* =====================================================================
   HOLDING A FIREARM
   The gun is placed against the chest, then both arms are bent to reach it,
   so the hands stay on the grips for every body shape and every animation.
   ===================================================================== */
let guns = [];
const handGun = () => state.longGun !== 'none' && state.longCarry === 'hands' ? state.longGun : state.pistol === 'hand' ? 'pistol' : null;
const gunSize = () => clamp(Number(state.gunScale) || 1, 0.6, 1.4);
const gv3 = (x, y, z) => new THREE.Vector3(x, y, z);
const frameOf = (x, y, z) => new THREE.Matrix4().makeBasis(x, y, z);

/* fingers, palm and thumb directions of a hand in the T-pose, measured from the skeleton */
function handFrame(side) {
  const J = lastRes.J, w = J[side === 'L' ? 8 : 12], k = J[FI[side][2][0]], reach = k.distanceTo(w);
  const d = k.clone().sub(w).normalize(), t = gv3(0, 0, 1).addScaledVector(d, -d.z).normalize();
  const n = side === 'L' ? gv3().crossVectors(d, t) : gv3().crossVectors(t, d); if (n.y > 0) n.negate();
  return { d, n, t, reach };
}
/* where the gun sits in the right hand */
function gunInHand() {
  const h = handFrame('R'), m = frameOf(h.n, h.t, h.d), at = h.d.clone().multiplyScalar(h.reach * 0.80).addScaledVector(h.n, 0.0235).addScaledVector(h.t, -0.004);
  return { pos: at, quat: new THREE.Quaternion().setFromRotationMatrix(m) };
}
const GUN_FINGERS = { R: { thumb: [18, 30, 34], index: [16, 22, 12], rest: [58, 82, 50] }, L: { thumb: [20, 22, 20], index: [46, 58, 34], rest: [52, 62, 36] }, Lpistol: { thumb: [8, 12, 12], index: [44, 70, 40], rest: [50, 74, 44] } };
function gunFingers(pose, plan) {
  const p = { ...pose }, put = (sd, K) => { for (let f = 0; f < 5; f++) for (let k = 0; k < 3; k++) { const d = BONES[FI[sd][f][k]], v = [0, 0, 0]; if (f === 0) v[0] = K.thumb[k]; else { v[d.curlC] = (f === 1 ? K.index : K.rest)[k]; } p[d.n] = v; } };
  put('R', GUN_FINGERS.R); if (plan.left) put('L', plan.type === 'pistol' ? GUN_FINGERS.Lpistol : GUN_FINGERS.L);
  if (plan.stance === 'aim' && plan.type !== 'pistol') { const h = p.Head || [0, 0, 0], n = p.Neck || [0, 0, 0]; p.Head = [h[0] + 8, h[1], h[2] - 4]; p.Neck = [n[0] + 12, n[1], n[2] - 9]; }
  if (plan.stance === 'aim') for (const sd of plan.type === 'pistol' ? ['L', 'R'] : ['L']) { const c = p['Clavicle_' + sd] || [0, 0, 0]; p['Clavicle_' + sd] = [c[0], c[1] + 16, c[2]]; }
  return p;
}
/* which hands stay on the gun during a clip; null leaves the pose alone */
function gunPlan(clipName = '') {
  const type = handGun(); if (!type) return null;
  const n = String(clipName), busy = /climb|ladder|swim|fall|defeat|death|eliminat|respawn|sit|victory|dance|pickup|interact|throw|punch|roll|spell/i.test(n);
  const stance = state.gunStance || 'ready';
  if (stance === 'free' || busy) return { type, stance: 'free', right: false, left: false };
  if (/reload/i.test(n)) return { type, stance: 'ready', right: type !== 'pistol', left: false };
  if (/fire|shoot|aim/i.test(n)) return { type, stance: 'aim', right: true, left: true };
  return { type, stance, right: true, left: true };
}
function poseBones(pose, root, clipName) {
  const plan = gunPlan(clipName);
  applyPoseToBones(bones, lastRes.J, plan ? gunFingers(pose, plan) : pose, root, state);
  if (plan && plan.right) holdGun(plan);
}
function solveArm(side, wrist, handQuat, pole) {
  const [u, f, h] = side === 'L' ? [6, 7, 8] : [10, 11, 12], up = bones[u], fo = bones[f], ha = bones[h];
  up.parent.updateWorldMatrix(true, false);
  const S = up.position.clone().applyMatrix4(up.parent.matrixWorld), L1 = fo.position.length(), L2 = ha.position.length();
  const to = wrist.clone().sub(S), dist = clamp(to.length(), Math.abs(L1 - L2) + 0.02, (L1 + L2) * 0.992); to.normalize();
  const T = S.clone().addScaledVector(to, dist), a = (L1 * L1 - L2 * L2 + dist * dist) / (2 * dist), out = pole.clone().addScaledVector(to, -pole.dot(to)).normalize();
  const E = S.clone().addScaledVector(to, a).addScaledVector(out, Math.sqrt(Math.max(0, L1 * L1 - a * a)));
  const basis = (x, hinge) => { const X = x.clone().normalize(), Y = hinge.clone().addScaledVector(X, -hinge.dot(X)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(frameOf(X, Y, gv3().crossVectors(X, Y))); };
  const fwd = gv3(0, 0, 1), h0 = gv3().crossVectors(fo.position, fwd), h1 = gv3().crossVectors(E.clone().sub(S), T.clone().sub(E));
  const qU = basis(E.clone().sub(S), h1).multiply(basis(fo.position, h0).invert()), qF = basis(T.clone().sub(E), h1).multiply(basis(ha.position, h0).invert());
  // the forearm takes half of the turn of the wrist
  const rel = qF.clone().invert().multiply(handQuat), ax = ha.position.clone().normalize(), dot = rel.x * ax.x + rel.y * ax.y + rel.z * ax.z, tw = new THREE.Quaternion(ax.x * dot, ax.y * dot, ax.z * dot, rel.w).normalize(); if (tw.w < 0) tw.set(-tw.x, -tw.y, -tw.z, -tw.w);
  qF.multiply(new THREE.Quaternion().slerp(tw, 0.5));
  const qp = up.parent.getWorldQuaternion(new THREE.Quaternion());
  up.quaternion.copy(qp.invert().multiply(qU)); fo.quaternion.copy(qU.clone().invert().multiply(qF)); ha.quaternion.copy(qF.clone().invert().multiply(handQuat));
  up.updateMatrixWorld(true);
  return T.distanceTo(wrist);
}
function holdGun(plan) {
  const spec = FIREARMS[plan.type], k = gunSize(), J = lastRes.J, H = state.height, chest = bones[2], pistol = plan.type === 'pistol', aim = plan.stance === 'aim', deg = Math.PI / 180;
  rigGroup.updateMatrixWorld(true);
  const C = chest.matrixWorld, cq = chest.getWorldQuaternion(new THREE.Quaternion()), sx = Math.abs(J[10].x), front = (lastRes.mounts?.chestFront ?? J[2].z + 0.075 * H) - J[2].z;
  const yaw = (pistol ? (aim ? 4 : 10) : aim ? 10 : 26) * deg, pitch = (pistol ? (aim ? 0 : 42) : aim ? 0 : 34) * deg;
  const dir = gv3(Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).applyQuaternion(cq), up = gv3(0, 1, 0);
  if (aim) { dir.y *= 0.12; dir.normalize(); } else up.applyQuaternion(cq);
  const left = gv3().crossVectors(up, dir).normalize(), gq = new THREE.Quaternion().setFromRotationMatrix(frameOf(left, gv3().crossVectors(dir, left), dir));
  let origin;
  if (pistol) origin = gv3(aim ? -0.012 * H : -0.018 * H, J[10].y - J[2].y + (aim ? 0.030 : -0.125) * H, front + (aim ? 0.235 : 0.125) * H).applyMatrix4(C);
  else { // the end of the stock rests in the pocket of the shoulder
    const pocket = gv3(-sx * (aim ? 0.60 : 0.66), J[10].y - J[2].y + (aim ? 0.020 : -0.052) * H, front + 0.004).applyMatrix4(C);
    origin = pocket.sub(gv3(0, aim ? 0.072 : 0.060, spec.butt).multiplyScalar(k).applyQuaternion(gq));
  }
  const g = gunInHand(), hq = gq.clone().multiply(g.quat.clone().invert()), wrist = origin.clone().sub(g.pos.clone().applyQuaternion(hq));
  const pole = (x, y, z) => gv3(x, y, z).applyQuaternion(cq);
  solveArm('R', wrist, hq, pole(aim && !pistol ? -0.9 : -0.62, -1, -0.30));
  if (!plan.left) return;
  // the support hand goes to wherever the gun really ended up
  const hand = bones[12]; hand.updateWorldMatrix(true, false);
  const q2 = hand.getWorldQuaternion(new THREE.Quaternion()).multiply(g.quat), o2 = g.pos.clone().applyMatrix4(hand.matrixWorld);
  const f = handFrame('L'), d = (pistol ? gv3(-0.30, -0.16, 0.94) : gv3(-0.66, 0.16, 0.73)).normalize(), n0 = pistol ? gv3(-1, 0.05, 0) : gv3(-0.20, 1, 0), n = n0.addScaledVector(d, -n0.dot(d)).normalize(), t = gv3().crossVectors(n, d);
  const lq = q2.clone().multiply(new THREE.Quaternion().setFromRotationMatrix(frameOf(d, n, gv3().crossVectors(d, n))).multiply(new THREE.Quaternion().setFromRotationMatrix(frameOf(f.d, f.n, gv3().crossVectors(f.d, f.n))).invert()));
  const touch = gv3(...spec.front).multiplyScalar(k).addScaledVector(n, -0.017).addScaledVector(d, -f.reach * 0.80);
  solveArm('L', touch.applyQuaternion(q2).add(o2), lq, pole(0.50, -1, 0.05));
}

/* put the chosen firearms on the figure; run after every rebuild */
function refreshGuns() {
  guns.forEach(g => { g.obj.parent && g.obj.parent.remove(g.obj); disposeTree(g.obj); }); guns = [];
  if (!lastRes || !bones.length) return;
  const put = (type, finish, bone, pos, quat, scale, label) => { const obj = Firearm.object(type, finish, label); obj.position.copy(pos); obj.quaternion.copy(quat); obj.scale.setScalar(scale); bones[bone].add(obj); guns.push({ type, obj }); };
  const rest = (type, finish, m, label) => { const p = gv3(), q = new THREE.Quaternion(), s = gv3(); m.matrix.decompose(p, q, s); put(type, finish, m.bone, p.sub(lastRes.J[m.bone]), q, s.x, label); };
  const held = handGun(), m = lastRes.mounts || {};
  if (held) { const g = gunInHand(); put(held, held === 'pistol' ? state.pistolFinish : state.gunFinish, 12, g.pos, g.quat, gunSize(), FIREARMS[held].name); }
  if (state.longGun !== 'none' && state.longCarry !== 'hands' && m.long) rest(state.longGun, state.gunFinish, m.long, FIREARMS[state.longGun].name);
  if (state.pistol === 'holster' && m.pistol) rest('pistol', state.pistolFinish, m.pistol, 'Pistol');
}

/* ---- wardrobe rules for firearms ---- */
const HOLSTER_SLOTS = ['slimHolster', 'thighHolster', 'shoulderHolster', 'ankleHolster'];
function gunRules(slot) {
  const worn = () => HOLSTER_SLOTS.some(h => state[h] && state[h] !== 'none');
  if (HOLSTER_SLOTS.includes(slot) && state[slot] !== 'none' && state.pistol === 'none') state.pistol = 'holster';
  if (HOLSTER_SLOTS.includes(slot) && state[slot] === 'none' && state.pistol === 'holster' && !worn()) state.pistol = 'none';
  if (slot === 'pistol' && state.pistol === 'holster' && !worn()) state.slimHolster = 'right';
  // only one firearm can be held at a time
  if (state.pistol === 'hand' && state.longGun !== 'none' && state.longCarry === 'hands') {
    if (slot === 'pistol') state.longCarry = 'back';
    else { if (!worn()) state.slimHolster = 'right'; state.pistol = 'holster'; }
  }
}
/* saves from before the pistol option had a holster and no pistol field */
function fixGunState(st, saved) {
  if (saved && !('protection' in saved)) st.protection = saved.kitPodBelt && saved.kitChest ? 'both' : saved.kitPodBelt ? 'pods' : saved.kitChest ? 'chest' : 'none';
  if (saved && !('pistol' in saved) && HOLSTER_SLOTS.some(h => saved[h] && saved[h] !== 'none')) st.pistol = 'holster';
}
/* listed in the exported file so a game can find each firearm */
function gunTag() {
  if (state.gunExport === false || !guns.length) return {};
  return { weapons: guns.map(g => ({ node: g.obj.name, type: g.type, carried: g.obj.parent === bones[12] ? 'hand' : g.type === 'pistol' ? 'holster' : state.longCarry })) };
}