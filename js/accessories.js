/* Painted Frontier eyewear and belts from the original catalog. Sizes in millimetres. */
function buildAccessory(k) {
  const { S, H, J, parts, rigid, skinGeo, eyeGeo, hairGeos = [] } = k, id = S.ac, m = H / 1750, PI = Math.PI, TAU = 2 * PI;
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const UP = V3(0, 1, 0), X = V3(1, 0, 0), Z = V3(0, 0, 1);
  const caster = new SliceRaycaster(), skin = [new THREE.Mesh(skinGeo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }))];
  const haired = skin.concat(hairGeos.map(g => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }))));
  const cast = (from, to, list = skin) => { caster.set(from, to.clone().sub(from).normalize()); const h = caster.intersectObjects(list, false)[0]; return h ? h.point : null; };
  let np = 0, bone = 4;
  const metal = c => ({ c, kind: 'metal' }), matte = c => ({ c, kind: 'hard' }), lens = (c, op = .42) => ({ c, kind: 'lens', op }), cloth = c => ({ c, kind: 'cloth' });
  const geo = (g, spec) => { for (const a of Object.keys(g.attributes)) if (a !== 'position') g.deleteAttribute(a); if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); rigid(g, 'Acc' + (np++), Object.assign({ ck: null, double: true, tex: false }, spec), bone); };
  const raw = (pos, idx, spec) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); geo(g, spec); };
  const tube = (pts, r, spec, closed = false, seg, rs = 10) => geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), seg || Math.max(32, pts.length * 4), r * m, rs, closed), spec);
  const ball = (p, r, spec, sc = [1, 1, 1]) => { const g = new THREE.SphereGeometry(r * m, 18, 12); g.scale(...sc); g.translate(p.x, p.y, p.z); geo(g, spec); };
  const cyl = (a, b, r0, r1, spec, n = 28, open = false) => { const d = b.clone().sub(a), len = d.length(), g = new THREE.CylinderGeometry(r1 * m, r0 * m, len, n, 1, open); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()))); const c = a.clone().add(b).multiplyScalar(.5); g.translate(c.x, c.y, c.z); geo(g, spec); };
  const torus = (p, R, r, spec, n = Z, sx = 1, sy = 1) => { const g = new THREE.TorusGeometry(R * m, r * m, 10, 40); g.scale(sx, sy, 1); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(Z, n.clone().normalize()))); g.translate(p.x, p.y, p.z); geo(g, spec); };
  const box = (p, w, h, d, spec, x = X, y = UP, z = Z) => { const g = new THREE.BoxGeometry(w * m, h * m, d * m, 2, 2, 2); const a = g.attributes.position, hw = w * m / 2, hh = h * m / 2, hd = d * m / 2, r = Math.min(hw, hh, hd) * .35; for (let i = 0; i < a.count; i++) { let px = a.getX(i), py = a.getY(i), pz = a.getZ(i); const n = (Math.abs(Math.abs(px) - hw) < 1e-9) + (Math.abs(Math.abs(py) - hh) < 1e-9) + (Math.abs(Math.abs(pz) - hd) < 1e-9); if (n > 1) { if (Math.abs(Math.abs(px) - hw) < 1e-9) px -= Math.sign(px) * r * .5; if (Math.abs(Math.abs(py) - hh) < 1e-9) py -= Math.sign(py) * r * .5; if (Math.abs(Math.abs(pz) - hd) < 1e-9) pz -= Math.sign(pz) * r * .5; a.setXYZ(i, px, py, pz); } } g.applyMatrix4(new THREE.Matrix4().makeBasis(x, y, z)); g.translate(p.x, p.y, p.z); geo(g, spec); };

  /* ================= eyewear ================= */
  const eyewear = () => {
    const ep = eyeGeo.attributes.position.array, ex = [0, 0], ey = [0, 0], ez = [-1e9, -1e9], en = [0, 0];
    for (let i = 0; i < ep.length; i += 3) { const j = ep[i] < 0 ? 0 : 1; ex[j] += ep[i]; ey[j] += ep[i + 1]; en[j]++; ez[j] = Math.max(ez[j], ep[i + 2]); }
    for (let j = 0; j < 2; j++) { ex[j] /= en[j]; ey[j] /= en[j]; }
    const gapx = (ex[1] - ex[0]) / 2, yE = (ey[0] + ey[1]) / 2, zE = Math.max(...ez);
    const faceZ = (x, y) => { const p = cast(V3(x, y, zE + .25 * H), V3(x, y, zE - .1 * H)); return p ? p.z : zE; };
    const sideX = (y, z) => { const p = cast(V3(.3 * H, y, z), V3(0, y, z)); return p && p.x < .09 * H ? p.x : .044 * H; };
    const zc = zE - .075 * H, curv = 100 * m;
    const drop = x => { const q = Math.min(Math.abs(x), curv * .9); return curv - Math.sqrt(curv * curv - q * q); };
    let z0 = -1e9; for (let i = 0; i <= 24; i++) { const x = -gapx * 2 + i / 24 * gapx * 4; for (const dy of [-13, 0, 10]) z0 = Math.max(z0, faceZ(x, yE + dy * m) + drop(x) + 3 * m); } z0 = Math.min(z0, faceZ(0, yE) + 16 * m);
    /* a point on the lens sheet: x, y in mm from the middle of the eyes, d in front of it */
    const P = (x, y, d = 0) => V3(x * m, yE + y * m, z0 - drop(x * m) + d * m);
    const gx = gapx / m;
    const loopPts = (cx, cy, fn, n = 56, d = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, [dx, dy] = fn(a); return P(cx + dx, cy + dy, d); });
    const fill = (cx, cy, fn, spec, d = 0, n = 56) => { const pos = [...P(cx, cy, d).toArray()], idx = [], rings = 4; for (let r = 1; r <= rings; r++) for (let i = 0; i < n; i++) { const [dx, dy] = fn(i / n * TAU); pos.push(...P(cx + dx * r / rings, cy + dy * r / rings, d).toArray()); }
      for (let i = 0; i < n; i++) idx.push(0, 1 + i, 1 + (i + 1) % n); for (let r = 0; r < rings - 1; r++) for (let i = 0; i < n; i++) { const a = 1 + r * n + i, b = 1 + r * n + (i + 1) % n, c = a + n, e = b + n; idx.push(a, c, b, b, c, e); } raw(pos, idx, spec); };
    const sup = (w, h, p) => a => [w * Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), p), h * Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), p)];
    const temples = (xOut, y, r, spec, tip, tipR) => { for (const s of [-1, 1]) { const a = P(s * xOut, y), mid = V3(s * (sideX(yE + y * m, zc + .022 * H) + 4 * m), yE + y * m, zc + .022 * H), back = V3(s * (sideX(yE + y * m, zc - .008 * H) + 3 * m), yE + y * m - 2 * m, zc - .008 * H), end = V3(s * (sideX(yE - 24 * m, zc - .025 * H) + 2 * m), yE - 26 * m, zc - .025 * H);
        tube([a, mid, back], r, spec, false, 48); tube([back, V3(back.x, back.y - 9 * m, back.z - 9 * m), end], r, spec); if (tip) tube([mid.clone().lerp(back, .6), back, V3(back.x, back.y - 9 * m, back.z - 9 * m), end], tipR, tip); } };
    /* a strap round the back of the head at height y (mm) */
    const strap = (xOut, y, h, spec, lift = 0) => { const pts = [], yy = yE + y * m; const c = V3(0, yy, zc + .012 * H), a0 = Math.atan2(xOut * m, P(xOut, y).z - c.z);
      for (let i = 0; i <= 48; i++) { const a = lerp(a0 + .2, TAU - a0 - .2, i / 48), dir = V3(Math.sin(a), 0, Math.cos(a)), yl = yy + lift * m * Math.sin(PI * i / 48), o = V3(0, yl, c.z), p = cast(o.clone().addScaledVector(dir, .3 * H), o, haired); const r = p ? Math.hypot(p.x, p.z - c.z) : .05 * H; pts.push({ a, y: yl, r: Math.min(r, .068 * H) + 3.5 * m }); }
      for (let it = 0; it < 30; it++) for (let i = 1; i < 48; i++) pts[i].r = Math.max(pts[i].r, (pts[i - 1].r + pts[i + 1].r) / 2);
      const q = [P(xOut, y), ...pts.map(o => V3(Math.sin(o.a) * o.r, o.y, c.z + Math.cos(o.a) * o.r)), P(-xOut, y)], cv = new THREE.CatmullRomCurve3(q), pos = [], idx = [], N = 120;
      for (let i = 0; i <= N; i++) { const p = cv.getPoint(i / N), out = V3(p.x, 0, p.z - c.z).normalize(); for (const [v, d] of [[-h / 2, 0], [h / 2, 0], [h / 2, 2.2], [-h / 2, 2.2]]) pos.push(...p.clone().addScaledVector(out, d * m).addScaledVector(UP, v * m).toArray()); }
      for (let i = 0; i < N; i++) for (let e = 0; e < 4; e++) { const a = i * 4 + e, b = i * 4 + (e + 1) % 4; idx.push(a, b, a + 4, b, b + 4, a + 4); } raw(pos, idx, spec); return q; };
    const eyepiece = (cx, r, depth, body, rim, glass) => { const a = P(cx, 0, -2), b = P(cx, 0, depth); cyl(a, b, r * 1.04, r, body, 40, true); torus(b, r, 2.4, rim); torus(a, r * 1.04, 3, matte('#2a1c16')); torus(a.clone().lerp(b, .55), r * 1.03, 1.1, rim); ball(P(cx, 0, depth - 1.6), r - 1.6, glass, [1, 1, .16]); };
    const D = {
      brass_rimmed_steampunk_goggles() { const br = metal('#b28a54'), dk = metal('#8a6434'); for (const s of [-1, 1]) { const cx = s * gx * 1.08; eyepiece(cx, 22, 17, br, dk, lens('#8a5a1c', .55));
          for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ball(P(cx + Math.cos(a) * 22, Math.sin(a) * 22, 17.6), 1.7, metal('#d8b878')); } cyl(P(cx + s * 21, 0, 8), P(cx + s * 30, 0, 8), 5, 5.6, dk, 16); ball(P(cx + s * 31, 0, 8), 3, br); }
        tube([P(-gx * 1.08 + 20, 4, 7), P(0, 9, 11), P(gx * 1.08 - 20, 4, 7)], 2.4, br); strap(gx * 1.08 + 24, 0, 17, matte('#4a2f20'), 14); },
      rimless_heart_tinted_club_glasses() { const heart = a => { const t = a + PI / 2, x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); return [-x * 1.5, y * 1.42 + 2.5]; }; const gold = metal('#d8b06a');
        for (const s of [-1, 1]) { fill(s * gx, 0, heart, lens('#e0487c', .55), 0, 96); tube(loopPts(s * gx, 0, heart, 96), .75, gold, true, 192); ball(P(s * (gx + 21), 7, .8), 1.8, gold); ball(P(s * (gx - 18), 7, .8), 1.4, gold); }
        tube([P(-(gx - 18), 7), P(0, 11, 2), P(gx - 18, 7)], 1, gold); temples(gx + 22, 7, 1.1, gold, matte('#c8486c'), 2.4); },
      low_light_night_vision_monocle_rig() { const gun = metal('#4a4e5a'), bk = matte('#23252c'), cx = gx;
        const q = strap(gx + 24, 9, 14, matte('#3c3f36'), 16); tube([P(-gx - 24, 9, 1), P(0, 17, 3), P(cx - 18, 12, 6)], 2.6, matte('#3c3f36')); box(P(cx, 17, 8), 30, 9, 10, gun);
        cyl(P(cx, 0, 0), P(cx, 0, 30), 17, 16, gun, 40, true); cyl(P(cx, 0, 30), P(cx, 0, 44), 19, 19, bk, 40, true); torus(P(cx, 0, 44), 19, 2.2, gun); torus(P(cx, 0, 0), 17, 3.4, bk); for (const d of [10, 16, 22]) torus(P(cx, 0, d), 17, 1.2, bk);
        ball(P(cx, 0, 41), 16.6, lens('#4ae08a', .8), [1, 1, .18]); cyl(P(cx, 0, 2), P(cx, 0, 4), 15, 15, matte('#103a22'), 40); ball(P(cx + 13, 13, 30), 4, metal('#8a8f9e')); ball(P(cx + 13, 13, 33), 1.8, matte('#e8505c'));
        const bx = V3(-(sideX(yE + 14 * m, zc + .012 * H) + 12 * m), yE + 12 * m, zc + .012 * H); box(bx, 14, 26, 40, gun); box(bx.clone().addScaledVector(X, -8 * m), 3, 16, 24, bk); ball(bx.clone().add(V3(-9 * m, 9 * m, 14 * m)), 2.2, matte('#6ae0a0')); tube([bx.clone().add(V3(0, 13 * m, 10 * m)), V3(-(sideX(yE + 26 * m, zc + .05 * H) + 6 * m), yE + 26 * m, zc + .05 * H), P(cx - 24, 24, 0), P(cx - 8, 20, 8)], 1.6, bk); },
      ar_hud_smart_reconnaissance_glasses() { const fr = metal('#5a6072'), glow = matte('#6ae0ff');
        const shape = a => { const [x, y] = sup(25, 13.5, .42)(a); return [x, y + (y < 0 ? Math.abs(x) * .12 : 0)]; };
        for (const s of [-1, 1]) { const f = a => { const [x, y] = shape(a); return [x * 1, y + (x * s > 0 && y > 0 ? x * s * .1 : 0)]; }; fill(s * gx, 1, f, lens('#5ac8f0', .3), 0); tube(loopPts(s * gx, 1, f), 1.5, fr, true, 160);
          tube([P(s * gx - 18, 11, 1), P(s * gx + 18, 13.5 + (s > 0 ? 2 : -2), 1)], .7, glow);
          torus(P(s * gx + s * 9, -1, .8), 4.6, .45, glow); for (const d of [-1, 1]) tube([P(s * gx + s * 9 + d * 5.6, -1, .8), P(s * gx + s * 9 + d * 8.6, -1, .8)], .4, glow); for (const h of [-6, -8.6]) tube([P(s * gx + s * 6, h, .8), P(s * gx + s * 16, h, .8)], .4, glow); }
        tube([P(-gx + 24, 9), P(0, 12, 2), P(gx - 24, 9)], 1.8, fr); temples(gx + 25, 9, 2, fr, matte('#2b2e38'), 2.8);
        box(P(gx + 28, 9, -8), 7, 10, 24, matte('#2b2e38')); cyl(P(gx + 28, 9, 4), P(gx + 28, 9, 9), 3.4, 3, fr, 20); ball(P(gx + 28, 9, 9.4), 2.2, matte('#6ae0ff')); },
      cyberpunk_slit_led_visor_shades() { const bk = matte('#17181f'), w = gx + 30;
        const bar = (y0, y1, spec, d = 0) => { const N = 64, pos = [], idx = []; for (let i = 0; i <= N; i++) { const x = lerp(-w, w, i / N), taper = 1 - .45 * Math.pow(Math.abs(x) / w, 6); pos.push(...P(x, y0 * taper, d).toArray(), ...P(x, y1 * taper, d).toArray(), ...P(x, y1 * taper, d - 3).toArray(), ...P(x, y0 * taper, d - 3).toArray()); }
          for (let i = 0; i < N; i++) for (let e = 0; e < 4; e++) { const a = i * 4 + e, b = i * 4 + (e + 1) % 4; idx.push(a, a + 4, b, b, a + 4, b + 4); } idx.push(0, 1, 2, 0, 2, 3, N * 4, N * 4 + 2, N * 4 + 1, N * 4, N * 4 + 3, N * 4 + 2); raw(pos, idx, spec); };
        bar(9, 19, bk); for (const y of [4, -2.5, -9]) bar(y - 2.2, y + 2.2, bk); bar(-18, -13.5, bk); bar(10.6, 13, matte('#ff3a58'), .6);
        for (const s of [-1, 1]) { tube([P(s * w * .97, 12), P(s * w, 0), P(s * w * .97, -10)], 2.4, bk); box(P(s * (w + 1), 8, -5), 5, 12, 14, metal('#4a4e5a')); ball(P(s * (w + 2), 8, 2.4), 1.6, matte('#ff3a58')); } temples(w, 9, 2.6, bk, matte('#2b2e38'), 3.2); },
      holographic_butterfly_tactical_visor() { const fr = metal('#c2c6d8');
        const wing = s => { const q = [[-19, 3], [-12, 13], [2, 20], [20, 28], [33, 26], [34, 14], [24, 5], [16, 2], [28, -5], [29, -17], [19, -22], [6, -16], [-6, -11], [-17, -7]];
          const c = new THREE.CatmullRomCurve3(q.map(([x, y]) => V3(x * s, y, 0)), true); return a => { let t = (((a / TAU) % 1) + 1) % 1; if (s < 0) t = 1 - t; const p = c.getPoint(t % 1); return [p.x, p.y]; }; };
        for (const s of [-1, 1]) { const f = wing(s); fill(s * gx, 1, f, lens('#8a6ae8', .42), 0); fill(s * (gx + 9), 6, a => f(a).map(v => v * .5), lens('#4ae0d8', .4), .6); fill(s * (gx + 8), -6, a => f(a).map(v => v * .36), lens('#f07ac0', .45), 1.1); tube(loopPts(s * gx, 1, f, 80), 1, fr, true, 200);
          for (const [x, y] of [[30, 17], [24, -10], [8, 8]]) tube([P(s * (gx - 14), 3, 1.4), P(s * (gx + x * .5), 2 + y * .6, 1.6), P(s * (gx + x * .85), 1 + y * .8, 1.4)], .35, fr); ball(P(s * (gx + 33), 17, 1), 1.8, matte('#e8f6ff')); }
        tube([P(-gx + 15, 5), P(0, 11, 2), P(gx - 15, 5)], 1.4, fr); ball(P(0, 11, 3), 3, matte('#8cb8ef')); temples(gx + 30, 10, 1.6, fr, matte('#7a68b8'), 2.6); },
      auto_dimming_welding_core_flash_goggles() { const rub = matte('#2b2c33'), st = metal('#8a8f9e'), sq = sup(27, 20, .45), inner = sup(21, 14.5, .4);
        for (const s of [-1, 1]) { const cx = s * (gx + 5); const back = loopPts(cx, 0, sq, 56, -4), front = loopPts(cx, 0, sq, 56, 12); const pos = [], idx = []; [...back, ...front].forEach(p => pos.push(...p.toArray())); for (let i = 0; i < 56; i++) { const b = (i + 1) % 56; idx.push(i, b, 56 + i, b, 56 + b, 56 + i); } raw(pos, idx, rub);
          tube(front, 2.6, rub, true, 160); tube(back, 3.2, matte('#1a1b20'), true, 160); tube(loopPts(cx, 0, inner, 56, 13), 1.6, st, true, 160); fill(cx, 0, inner, lens('#1c3a24', .88), 12.4); fill(cx - 5, 3, a => inner(a).map(v => v * .35), lens('#7ac890', .35), 13.2);
          for (const [x, y] of [[-23, 16], [23, 16], [-23, -16], [23, -16]]) ball(P(cx + x, y, 13.4), 1.8, st); for (const y of [-6, 0, 6]) box(P(cx + s * 27.5, y, 4), 3, 3, 11, st); }
        tube([P(-7, 6, 9), P(0, 9, 12), P(7, 6, 9)], 3, rub); box(P(0, 9, 14), 9, 7, 4, matte('#c8a23c')); strap(gx + 31, 0, 20, matte('#3a3630'), 12); },
      polarized_floating_watersports_sunglasses() { const fr = matte('#2c4a6a'), or = matte('#e8782c'), sh = a => { const [x, y] = sup(29, 16, .6)(a); return [x, y - (y < 0 ? Math.abs(x) * .06 : 0)]; };
        for (const s of [-1, 1]) { fill(s * (gx + 3), 0, sh, lens('#1c5a78', .72), 0); tube(loopPts(s * (gx + 3), 0, sh), 3.6, fr, true, 160); tube([P(s * (gx - 12), 10, 2.6), P(s * (gx + 16), 13, 2.6)], 1, or); box(P(s * (gx + 30), 9, -1), 8, 11, 9, fr); }
        tube([P(-(gx - 25), 9, 0), P(0, 13, 3), P(gx - 25, 9, 0)], 3, fr); temples(gx + 32, 9, 3.2, fr, or, 4.6);
        /* the cord drops behind the ears and lies round the nape */
        const yn = yE - 56 * m, o = V3(0, yn, zc - .01 * H), nape = a => { const dir = V3(Math.sin(a), 0, Math.cos(a)), p = cast(o.clone().addScaledVector(dir, .3 * H), o); const r = p ? Math.min(.045 * H, Math.hypot(p.x, p.z - o.z)) : .036 * H; return o.clone().addScaledVector(dir, r + 3.5 * m); };
        const e = [-1, 1].map(s => V3(s * (sideX(yE - 24 * m, zc - .025 * H) + 2 * m), yE - 26 * m, zc - .025 * H));
        tube([e[0], ...[-1.9, -2.45, PI, 2.45, 1.9].map(nape), e[1]], 2.2, or, false, 90); }
    };
    D[id] && D[id]();
  };

  /* ================= belts ================= */
  const belt = () => {
    bone = 0;
    const yW = H * .562, N = 96, zc = J[0].z, ease = 2.5 * m;
    const radAt = y => { const R = [...Array(N)].map((_, i) => { const a = i / N * TAU, o = V3(0, y, zc), p = cast(o.clone().add(V3(Math.sin(a) * .3 * H, 0, Math.cos(a) * .3 * H)), o); return p ? Math.min(.13 * H, Math.hypot(p.x, p.z - zc)) : .08 * H; });
      let s = R.slice(); for (let it = 0; it < 30; it++) s = s.map((v, i) => Math.max(R[i], (s[(i + N - 1) % N] + 2 * v + s[(i + 1) % N]) / 4)); return s; };
    const rl = [-45, -22, 0, 22, 40].map(d => radAt(yW + d * m));
    const R = (a, dy) => { const t = clamp(dy, -45, 40), ys = [-45, -22, 0, 22, 40]; let j = 0; while (j < 3 && t > ys[j + 1]) j++; const f = (t - ys[j]) / (ys[j + 1] - ys[j]), i = (((a / TAU) % 1) + 1) % 1 * N, i0 = Math.floor(i) % N, e = i - Math.floor(i); return lerp(lerp(rl[j][i0], rl[j][(i0 + 1) % N], e), lerp(rl[j + 1][i0], rl[j + 1][(i0 + 1) % N], e), f); };
    /* a = angle from the front, dy = height from the belt line (mm), o = stand-off from the skin (mm) */
    const P = (a, dy, o = 9) => { const r = R(a, dy) + o * m + ease; return V3(Math.sin(a) * r, yW + dy * m, zc + Math.cos(a) * r); };
    const frame = a => { const z = P(a, 0, 20).sub(P(a, 0, 0)).setY(0).normalize(), x = UP.clone().cross(z).normalize(); return [x, UP, z]; };
    const band = (h, th, spec, dyf = () => 0, o = 9, a0 = 0, a1 = TAU) => { const M = 160, pos = [], idx = []; for (let i = 0; i <= M; i++) { const a = lerp(a0, a1, i / M), c = dyf(a); for (const [v, d] of [[-h / 2, 0], [h / 2, 0], [h / 2, th], [-h / 2, th]]) pos.push(...P(a, c + v, o + d).toArray()); }
      for (let i = 0; i < M; i++) for (let e = 0; e < 4; e++) { const p = i * 4 + e, q = i * 4 + (e + 1) % 4; idx.push(p, p + 4, q, q, p + 4, q + 4); } raw(pos, idx, spec); };
    const block = (a, dy, w, h, d, spec, o = 11) => { const f = frame(a); box(P(a, dy, o).addScaledVector(f[2], d * m / 2), w, h, d, spec, ...f); };
    const oring = (a, dy, R2, r, spec, o = 14) => torus(P(a, dy, o), R2, r, spec, frame(a)[2]);
    const buckle = (a, dy, w, h, spec, o = 15) => { const [x, y, z] = frame(a), c = P(a, dy, o); for (const [bw, bh, dx, dv] of [[w, 4, 0, h / 2], [w, 4, 0, -h / 2], [4, h, -w / 2, 0], [4, h, w / 2, 0]]) box(c.clone().addScaledVector(x, dx * m).addScaledVector(y, dv * m), bw, bh, 5, spec, x, y, z); tube([c.clone().addScaledVector(x, -w / 2 * m).addScaledVector(z, 3 * m), c.clone().addScaledVector(x, w * .36 * m).addScaledVector(z, 3.4 * m)], 1.5, spec); };
    const stud = (a, dy, r, spec, o = 13) => ball(P(a, dy, o), r, spec);
    const chain = (path, len, r, spec, wid) => { const c = new THREE.CatmullRomCurve3(path), n = Math.max(4, Math.round(c.getLength() / (len * .72 * m))), closed = path[0].distanceTo(path[path.length - 1]) < 1e-6;
      for (let i = 0; i < n; i++) { const t = (i + .5) / n, p = c.getPointAt(t), tan = c.getTangentAt(t).normalize(), out = V3(p.x, 0, p.z - zc).normalize(); out.sub(tan.clone().multiplyScalar(out.dot(tan))).normalize(); const nr = i % 2 ? out : tan.clone().cross(out).normalize(), xx = tan, yy = nr.clone().cross(xx).normalize(); const g = new THREE.TorusGeometry((wid || len * .62) / 2 * m, r * m, 8, 20); g.scale(len / (wid || len * .62), 1, 1); g.applyMatrix4(new THREE.Matrix4().makeBasis(xx, yy, nr)); g.translate(p.x, p.y, p.z); geo(g, spec); } };
    const D = {
      thin_braided_waist_belt() { const c = ['#8a5a36', '#a87048', '#6e4428']; c.forEach((col, k) => tube([...Array(240)].map((_, i) => { const a = i / 240 * TAU, t = a * 38 + k * TAU / 3; return P(a, Math.sin(t) * 3.4, 10 + Math.sin(2 * t) * 1.7); }), 2.3, matte(col), true, 520, 6));
        oring(0, 0, 14, 2.8, metal('#d8b06a'), 17); block(.14, 0, 7, 16, 4, metal('#d8b06a'), 14);
        [-1, 1].forEach(s => { const a = -.06 + s * .05, pts = [P(-.02, -3, 16), P(a, -30, 17), P(a + s * .03, -70, 20), P(a + s * .05, -110, 24)]; tube(pts, 3, matte(c[s > 0 ? 0 : 2])); ball(pts[3], 5.4, matte('#6e4428'), [1, 1.5, 1]); }); },
      faux_leather_ring_buckle_belt() { const le = matte('#6a2f3a'), gold = metal('#c99f5c'); band(34, 4, le); for (const dy of [13, -13]) tube([...Array(160)].map((_, i) => P(i / 160 * TAU, dy, 13.6)), .9, matte('#d8a8a0'), true, 320, 6);
        block(0, 0, 40, 40, 2, le, 12); oring(-.06, 0, 23, 3.8, gold, 18); oring(.1, 0, 23, 3.8, gold, 20.5);
        const t = [[.16, 0, 17], [.3, -6, 17], [.37, -36, 18], [.4, -92, 22]], M = 24, cv = new THREE.CatmullRomCurve3(t.map(q => V3(...q))), pos = [], idx = []; for (let i = 0; i <= M; i++) { const q = cv.getPoint(i / M); for (const [dx, d] of [[-.11, 0], [.11, 0], [.11, 3], [-.11, 3]]) pos.push(...P(q.x + dx * (i === M ? .15 : 1), q.y, q.z + d).toArray()); }
        for (let i = 0; i < M; i++) for (let e = 0; e < 4; e++) { const p = i * 4 + e, q = i * 4 + (e + 1) % 4; idx.push(p, q, p + 4, q, q + 4, p + 4); } raw(pos, idx, le); for (const a of [.55, .72, .89]) stud(a, 0, 3, gold, 14); },
      double_buckle_leather_mercenary_waist_rig() { const le = matte('#5a3a26'), dk = matte('#35231a'), br = metal('#a8854e'); band(72, 5, le); for (const dy of [-22, 22]) { band(17, 2.6, dk, () => dy, 14); buckle(0, dy, 34, 25, br, 19); block(.24, dy, 9, 21, 4, dk, 16); for (const a of [-.55, -.38, -.24, .4, .55]) stud(a, dy, 2.6, br, 18); }
        for (const dy of [-32, 32]) tube([...Array(160)].map((_, i) => P(i / 160 * TAU, dy, 14.6)), 1, matte('#c8a87c'), true, 320, 6);
        for (const [a, w, h] of [[1.2, 62, 80], [-1.2, 62, 80], [-1.85, 44, 66], [2.5, 92, 70], [-2.5, 56, 62]]) { block(a, -22, w, h, 30, le, 14); block(a, -22 + h * .28, w + 4, h * .34, 4, dk, 44); stud(a, -22 + h * .14, 3.6, br, 50); }
        for (const a of [.75, -.75, 1.75]) oring(a, -46, 10, 2.4, br, 17); },
      chain_linked_multi_ring_punk_belt() { const st = metal('#b8bcca'), dk = metal('#6c7080'); const loop = [...Array(64)].map((_, i) => P(i / 64 * TAU, 0, 13)); chain([...loop, loop[0]], 16, 2.3, st, 11);
        for (const a of [0, .9, -.9, 1.9, -1.9, PI]) oring(a, 0, a ? 12 : 19, a ? 2.8 : 3.8, dk, 16);
        chain([P(.9, -6, 17), P(1.15, -58, 22), P(1.5, -72, 24), P(1.9, -6, 17)], 13, 1.9, st, 9); chain([P(.9, -10, 18), P(1.3, -105, 26), P(2.2, -108, 24), P(3.0, -8, 17)], 13, 1.9, dk, 9);
        for (const [a, dy] of [[-.16, -34], [.16, -46]]) { chain([P(0, -12, 18), P(a, dy, 20)], 11, 1.6, st, 8); oring(a, dy - 9, 8, 2, dk, 21); } },
      metallic_o_ring_harness_belt() { const bk = matte('#26272e'), sv = metal('#c8ccd8'); const at = [0, .95, 1.9, PI, -1.9, -.95];
        at.forEach((a, i) => { let b = at[(i + 1) % 6]; while (b <= a) b += TAU; band(26, 3.4, bk, () => 0, 9, a + .15, b - .15); oring(a, 0, 19, 4, sv, 14); for (const e of [a + .17, b - .17]) { block(e, 0, 9, 30, 3, bk, 12); stud(e, 0, 2.8, sv, 17); } });
        for (const s of [-1, 1]) { const a = s * .95; const up = [P(a, -16, 14), P(a * 1.05, -50, 17), P(a * 1.12, -84, 20)]; tube(up, 6, bk, false, 24, 6); oring(a * 1.14, -97, 14, 3.2, sv, 22); tube([P(a * 1.12, -84, 20), P(a * 1.14, -88, 22)], 7, sv); stud(a, -18, 3.2, sv, 20); }
        tube([P(.95, -18, 16), P(.5, -42, 17), P(0, -52, 18), P(-.5, -42, 17), P(-.95, -18, 16)], 1.6, sv, false, 64); }
    };
    D[id] && D[id]();
  };
  if (S.acc === 'eye') eyewear(); else if (S.acc === 'belt') belt();
}
