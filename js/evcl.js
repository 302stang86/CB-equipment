/* Equipment Visual Construction Library (EVCL) gear: rigid head and face items built to the written sizes.
   Sizes are inches on a 70 inch adult. Wearer's right is -x, the face looks toward +z. */
const EVCL_PAINT = { charcoal: '#444851|rubber', black: '#2b2f36|rubber', sage: '#637b64|cloth', silver: '#9aadb4|metal', amber: '#c49c5a|gloss', slate: '#3d5573|rubber', slateDark: '#323d55|rubber', slateLight: '#5d7896|rubber', teal: '#55959a|gloss', khaki: '#ae9470|cloth', leather: '#6a5446|leather', ochre: '#ba8851|rubber' };

function buildEvcl(k) {
  const { S, H, B, parts, rigid, merge, lerp, cz, res, skinMesh } = k, u = H / 70, id = S.evcl;
  const skin = [skinMesh()], hair = res.parts.filter(p => /^Hair/i.test(p.name || '')).map(p => new THREE.Mesh(p.geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })));
  const caster = new SliceRaycaster();
  const reach = (a, y, list) => { const R = .4 * H, dx = Math.sin(a), dz = Math.cos(a); caster.set(new THREE.Vector3(dx * R, y, cz + dz * R), new THREE.Vector3(-dx, 0, -dz)); const h = caster.intersectObjects(list, false)[0]; return h ? R - h.distance : 0; };
  /* distance from the head axis to the skin (or hair) in one direction */
  const head = (a, y, withHair = true) => { const s = reach(a, y, skin); if (!withHair || !hair.length) return s; const h = reach(a, y, hair); return Math.max(s, Math.min(h, s + 1.6 * u)); };
  const ep = res.parts[1].geo.attributes.position.array; let eyeY = 0, eyeX = 0, eyeN = 0;
  for (let i = 0; i < ep.length; i += 3) { eyeY += ep[i + 1]; if (ep[i] > 0) { eyeX += ep[i]; eyeN++; } }
  eyeY /= ep.length / 3; eyeX /= eyeN || 1;

  const done = [];
  const add = (name, geos, paint) => { if (!geos.length) return; const from = parts.length; rigid(merge(geos), name, { kind: 'cloth', ck: null, c: EVCL_PAINT[paint].split('|')[0], double: true }); parts[from].paint = EVCL_PAINT[paint]; done.push(parts[from]); };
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

  /* painted finish: brush texture plus shade low and light high */
  let y0 = 1e9, y1 = -1e9;
  done.forEach(p => { p.geo.computeBoundingBox(); y0 = Math.min(y0, p.geo.boundingBox.min.y); y1 = Math.max(y1, p.geo.boundingBox.max.y); });
  done.forEach(p => { const pos = p.geo.attributes.position, n = p.geo.attributes.normal, uv = new Float32Array(pos.count * 2), col = new Float32Array(pos.count * 3);
    for (let v = 0; v < pos.count; v++) { const x = pos.getX(v), y = pos.getY(v), z = pos.getZ(v), ny = n.getY(v), nx = Math.abs(n.getX(v));
      uv[v * 2] = (nx > .7 ? z : x) * 6 + .3; uv[v * 2 + 1] = (Math.abs(ny) > .7 ? z : y) * 6 + .2;
      const t = .80 + .28 * (y - y0) / Math.max(.001, y1 - y0) + .1 * Math.max(0, ny); col.set([t * 1.02, t, t * .99], v * 3); }
    p.geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); p.geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); p.tex = false; });
}
