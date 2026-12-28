/* Designer denim (PF-DN-01..18). Each cut gives the leg its own half-width, in inches, down from thigh to hem. */
const DN = (cut, o = {}) => Object.assign({ kind: 'denim', cut, stitch: '#c99a5b' }, o);
const cutp = (thigh, knee, hem, o = {}) => Object.assign({ pts: [[.18, thigh], [.5, knee], [1, hem]], depth: .92, big: 0, hem: 3.2 }, o);
const DENIM_ITEMS = {
  dn01: DN(cutp(3.9, 3.35, 3.4, { big: .16, hem: 2.4 }), { carpenter: 1, pocket: [2.1, 4.6] }),
  dn02: DN(cutp(4.2, 3.0, 2.15, { big: .14, hem: 3.9 }), { high: 1, cuff: 1, pleats: 1, pocket: [1.8, 3.8] }),
  dn03: DN(cutp(4.5, 4.4, 4.8, { depth: .86, big: .42, hem: 1.2 }), { fray: 1, pocket: [2.2, 4.8] }),
  dn04: DN(cutp(3.6, 3.0, 3.05, { big: .14, hem: 2.2 }), { rips: 1, pocket: [1.8, 3.9] }),
  dn05: DN(cutp(3.3, 2.4, 4.4, { pts: [[.18, 3.3], [.5, 2.4], [.62, 2.55], [.8, 3.25], [1, 4.4]], hem: 1.4, big: .06 }), { chaos: .56, pocket: [1.7, 3.6] }),
  dn06: DN(cutp(5.0, 4.1, 2.2, { pts: [[.18, 5.0], [.5, 4.2], [.78, 3.3], [1, 2.15]], big: .3, hem: 3.6 }), { high: 1, cuff: 1, pleats: 1, pocket: [2.0, 4.2] }),
  dn07: DN(cutp(5.3, 5.7, 6.3, { depth: .84, big: .5, hem: 1.0 }), { chaos: .76, moon: 1, pocket: [2.55, 5.5] }),
  dn08: DN(cutp(3.3, 2.5, 6.4, { pts: [[.18, 3.3], [.5, 2.5], [.66, 3.1], [.84, 4.9], [1, 6.4]], depth: .9, big: .18, gather: .55, hem: .9 }), { studs: 1, stitch: '#b9bfc2', pocket: [1.7, 3.5] }),
  dn09: DN(cutp(4.4, 4.4, 2.4, { pts: [[.18, 4.4], [.5, 4.4], [.8, 4.3], [.91, 3.5], [.97, 2.35], [1, 2.45]], depth: .88, big: .42, hem: 2.8 }), { cargo: 2, strap: 1, pocket: [2.1, 4.4], stitch: '#9fb0b6' }),
  dn10: DN(cutp(3.15, 2.35, 1.85, { big: 0, hem: 3.6 }), { ribs: 1, angles: 1, pocket: [1.6, 3.4], stitch: '#7d858e' }),
  dn11: DN(cutp(4.8, 4.9, 5.3, { depth: .86, big: .3, hem: 1.2 }), { patchwork: 1, pocket: [2.1, 4.4], stitch: '#d8c3a0' }),
  dn12: DN(cutp(4.9, 5.1, 5.7, { depth: .86, big: .44, hem: 1.0 }), { chain: 1, pocket: [2.3, 4.8], stitch: '#8c6a48' }),
  dn13: DN(cutp(5.7, 6.2, 6.5, { depth: .84, big: .55, hem: 1.0 }), { piping: '#5fa89b', panels: 1, pocket: [2.4, 5.0], stitch: '#8c6a48' }),
  dn14: DN(cutp(3.25, 2.4, 5.8, { pts: [[.18, 3.25], [.5, 2.4], [.64, 2.9], [.82, 4.3], [1, 5.8]], hem: 1.0, big: .08 }), { buckles: 1, seams: 1, pocket: [1.7, 3.6], stitch: '#b7a996' }),
  dn15: DN(cutp(6.1, 6.6, 7.0, { depth: .82, big: .6, hem: .9 }), { chaos: .76, vein: 1, pocket: [2.6, 5.6] }),
  dn16: DN(cutp(3.8, 3.15, 2.9, { big: .18, hem: 2.8 }), { ribs: 1, cargo: 1, angles: 1, pocket: [1.9, 4.0], stitch: '#8d8f7c' }),
  dn17: DN(cutp(4.6, 5.1, 6.1, { depth: .86, big: .3, hem: 1.0 }), { high: 1, corset: 1, seams: 1, pocket: [2.0, 4.4] }),
  lx05: DN(cutp(4.7, 5.0, 5.5, { depth: .9, big: 0, hem: 1.6 }), { high: 1, corset: 1, stitch: '#c79a3e', plain: 1, hakama: 1 }),
  lx06: DN(cutp(3.2, 2.35, 6.2, { pts: [[.18, 3.2], [.5, 2.35], [.64, 3.0], [.82, 4.7], [1, 6.2]], depth: .9, big: 0, hem: 1.0 }), { stitch: '#6d7282', plain: 1, slash: 1 }),
  dn18: DN(cutp(4.4, 4.5, 5.0, { depth: .86, big: .42, hem: 1.1 }), { seams: 1, pocket: [2.1, 4.4], stitch: '#9a84ac' })
};
/* Taut silhouettes (Mitchell's red-line drawing): the outside of each leg runs in a straight line from the hip to the hem,
   or hip - knee - hem for fitted knees. No balloon at the thigh and no bell at the ankle. dn09 keeps its parachute balloon. */
{ const hemIn = { dn05: 3.9, dn08: 4.6, dn14: 4.4, lx06: 4.6 }, L = 3.6, HIP = 6.9;
  for (const [id, d] of Object.entries(DENIM_ITEMS)) { if (id === 'dn09') continue;
    const old = d.cut.pts, at = t => denimWidth({ pts: old }, t), gap = t => .22 + .3 * t, out = (w, t) => w > L - gap(t) ? gap(t) + 2 * w : L + w, inv = (x, t) => x <= 2 * L - gap(t) ? x - L : (x - gap(t)) / 2;
    const knee = at(.5), hem = hemIn[id] || at(1), wide = hem >= knee && knee >= 3.9;
    const line = wide ? [[0, HIP], [1, out(hem, 1)]] : [[0, HIP], [.5, out(knee, .5)], [1, out(hem, 1)]];
    d.cut.pts = Array.from({ length: 21 }, (_, i) => { const t = i / 20; return [t, inv(denimWidth({ pts: line }, t), t)]; }); } }
/* wide and flared cuts reach the floor and hide the shoe */
for (const id of ['dn03', 'dn07', 'dn08', 'dn11', 'dn12', 'dn13', 'dn14', 'dn15', 'dn17', 'dn18', 'lx06']) { DENIM_ITEMS[id].cut.hem = .2; DENIM_ITEMS[id].floor = 1; }
Object.assign(PRINT_ITEMS, DENIM_ITEMS);
window.printsReady = Promise.all([window.printsReady, ...Object.keys(DENIM_ITEMS).filter(i => i.startsWith('dn')).map(i => i + '_tile').concat('dn_chaos', 'dn_moon', 'dn_vein').map(n => new Promise((ok, no) => {
  const im = new Image(); im.onload = () => { PRINT_ART[n] = im; ok(); }; im.onerror = () => no(new Error('missing print ' + n)); im.src = 'assets/prints/' + n + '.png'; }))]).then(() => true);

/* radius of the fitted tank tops round the waist (36 directions, every 2 cm from 1.00 m), measured from the game models */
const TANK_HEM = {"f":[[0.168,0.17,0.172,0.177,0.182,0.185,0.188,0.189,0.186,0.178,0.169,0.156,0.142,0.128,0.113,0.102,0.094,0.089,0.087,0.089,0.093,0.102,0.113,0.129,0.142,0.157,0.169,0.178,0.186,0.189,0.189,0.186,0.182,0.176,0.173,0.171],[0.168,0.171,0.173,0.177,0.182,0.186,0.188,0.189,0.186,0.179,0.169,0.156,0.143,0.128,0.113,0.102,0.094,0.089,0.087,0.089,0.094,0.102,0.113,0.129,0.143,0.157,0.169,0.179,0.186,0.189,0.189,0.186,0.182,0.177,0.173,0.171],[0.169,0.172,0.172,0.174,0.18,0.184,0.185,0.185,0.183,0.176,0.165,0.149,0.138,0.124,0.11,0.095,0.087,0.08,0.082,0.081,0.088,0.095,0.11,0.124,0.134,0.149,0.165,0.177,0.184,0.186,0.186,0.184,0.181,0.175,0.171,0.171],[0.172,0.173,0.172,0.175,0.181,0.184,0.183,0.183,0.181,0.174,0.154,0.142,0.128,0.111,0.102,0.091,0.072,0.08,0.074,0.066,0.083,0.09,0.102,0.113,0.13,0.141,0.156,0.177,0.184,0.185,0.185,0.184,0.183,0.178,0.172,0.172],[0.172,0.173,0.171,0.175,0.179,0.179,0.179,0.175,0.172,0.158,0.144,0.117,0.101,0.085,0.078,0.07,0.066,0.064,0.055,0.066,0.068,0.07,0.079,0.088,0.104,0.12,0.147,0.16,0.176,0.179,0.178,0.18,0.181,0.178,0.173,0.172],[0.17,0.169,0.169,0.172,0.174,0.175,0.172,0.168,0.162,0.148,0.119,0.102,0.079,0.064,0.057,0.043,0.046,0.042,0.045,0.043,0.048,0.046,0.059,0.065,0.081,0.103,0.131,0.147,0.164,0.172,0.174,0.175,0.177,0.176,0.173,0.17],[0.167,0.168,0.169,0.171,0.171,0.17,0.168,0.158,0.151,0.141,0.114,0.09,0.074,0.058,0.045,0.042,0.04,0.039,0.039,0.039,0.039,0.042,0.047,0.058,0.075,0.09,0.116,0.141,0.153,0.16,0.171,0.173,0.175,0.175,0.174,0.17],[0.169,0.17,0.173,0.175,0.174,0.17,0.163,0.156,0.145,0.134,0.109,0.089,0.073,0.06,0.047,0.042,0.038,0.036,0.036,0.036,0.039,0.039,0.048,0.061,0.073,0.089,0.109,0.13,0.147,0.16,0.166,0.171,0.176,0.179,0.176,0.172]],"m":[[0.15,0.153,0.157,0.161,0.168,0.171,0.172,0.17,0.166,0.157,0.148,0.142,0.135,0.129,0.122,0.112,0.103,0.1,0.097,0.1,0.105,0.111,0.119,0.13,0.136,0.142,0.149,0.158,0.167,0.17,0.172,0.172,0.168,0.161,0.157,0.153],[0.15,0.153,0.157,0.162,0.168,0.172,0.172,0.17,0.166,0.157,0.149,0.142,0.135,0.129,0.122,0.113,0.105,0.1,0.097,0.1,0.105,0.113,0.122,0.13,0.136,0.142,0.149,0.158,0.167,0.171,0.172,0.172,0.168,0.162,0.157,0.153],[0.151,0.154,0.154,0.158,0.164,0.17,0.169,0.166,0.162,0.154,0.145,0.138,0.129,0.125,0.116,0.108,0.1,0.096,0.093,0.096,0.1,0.103,0.111,0.125,0.13,0.138,0.145,0.154,0.164,0.167,0.169,0.17,0.166,0.16,0.155,0.151],[0.153,0.154,0.155,0.159,0.166,0.17,0.169,0.165,0.159,0.152,0.142,0.132,0.125,0.12,0.109,0.098,0.09,0.088,0.084,0.087,0.089,0.095,0.105,0.121,0.127,0.133,0.142,0.153,0.162,0.166,0.169,0.17,0.167,0.162,0.156,0.154],[0.153,0.154,0.154,0.159,0.166,0.168,0.165,0.16,0.154,0.147,0.137,0.121,0.114,0.1,0.095,0.085,0.083,0.079,0.075,0.07,0.078,0.084,0.094,0.102,0.115,0.123,0.14,0.149,0.158,0.162,0.166,0.168,0.167,0.162,0.156,0.154],[0.152,0.153,0.153,0.158,0.163,0.165,0.163,0.159,0.15,0.144,0.13,0.116,0.103,0.092,0.083,0.075,0.069,0.068,0.066,0.067,0.07,0.076,0.085,0.093,0.104,0.116,0.13,0.141,0.149,0.158,0.165,0.165,0.164,0.162,0.156,0.153],[0.15,0.151,0.153,0.158,0.162,0.164,0.161,0.154,0.147,0.138,0.126,0.116,0.103,0.09,0.081,0.073,0.067,0.065,0.064,0.065,0.068,0.075,0.082,0.091,0.104,0.116,0.126,0.138,0.148,0.156,0.164,0.166,0.164,0.161,0.155,0.152],[0.149,0.153,0.157,0.161,0.165,0.165,0.163,0.153,0.145,0.137,0.13,0.117,0.104,0.094,0.08,0.073,0.068,0.066,0.065,0.066,0.069,0.074,0.082,0.095,0.104,0.117,0.13,0.139,0.148,0.156,0.164,0.167,0.166,0.162,0.159,0.154]]};

/* half width of a cut at t (0 hip .. 1 ankle), in inches */
function denimWidth(cut, t) { const p = cut.pts; if (t <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (t <= p[i][0]) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (t - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return p[p.length - 1][1]; }
/* radius of the cut's cross section from the leg bone, pushed outwards so the two legs never cross the middle */
function denimRadius(cut, t, a, side, legX, u) {
  const rx = denimWidth(cut, t) * u, rz = rx * cut.depth, gap = (.22 + .3 * Math.max(0, Math.min(1, t))) * u, off = side * Math.max(0, rx - (Math.abs(legX) - gap)), dx = Math.sin(a), dz = Math.cos(a);
  const A = dx * dx / (rx * rx) + dz * dz / (rz * rz), B = -2 * dx * off / (rx * rx), C = off * off / (rx * rx) - 1;
  return (-B + Math.sqrt(Math.max(0, B * B - 4 * A * C))) / (2 * A);
}

function applyDenim(k, d, id) {
  const { H, J, Y, parts, stripOn } = k, u = H / 70, key = id + ':' + [H.toFixed(3), J[13].x.toFixed(4), J[2].z.toFixed(4)].join(',');
  for (let i = parts.length - 1; i >= 0; i--) if ((d.plain ? /^(BackPocket|Fly|Pocket|BeltLoop|BottomBeltLoop)|Stitch|BeltLoop/ : /^BackPocket/).test(parts[i].name || '')) parts.splice(i, 1);
  let tile = PRINT_ART[id + '_tile'];
  const canvas = (w, h, draw) => { const c = printCanvas(Math.round(w), Math.round(h)); draw(c.getContext('2d'), c.width, c.height); return c; };
  const mat = (suffix, cv, repeat, cut) => { printMaterial(key + suffix, cv, repeat, cut); return key + suffix; };
  const tone = (colour, alpha) => canvas(512, 512, (g, w, h) => { g.drawImage(tile, 0, 0, w, h); g.globalAlpha = alpha; g.fillStyle = colour; g.fillRect(0, 0, w, h); });
  if (d.patchwork) { const c = printCanvas(512, 512), t = tile; c.getContext('2d').drawImage(t, t.width * .53, t.height * .03, t.width * .44, t.height * .44, 0, 0, 512, 512); tile = c; } /* one wash only: the swatch's colour squares are cut as real panels below */
  const main = mat('', tone('#2a2636', d.flat ? .02 : .16), true), light = mat(':light', tone('#c9c2b6', .30), true), dark = mat(':dark', tone('#10131c', .46), true);
  const flat = (suffix, hex) => mat(suffix, canvas(64, 64, g => printCloth(g, 0, 0, 64, 64, hex, 5)), true);
  const stitch = flat(':stitch', d.stitch), metal = flat(':metal', '#b9a88a'), silver = flat(':silver', '#aab0b4'), lace = flat(':lace', '#2a2c33');
  const legLen = J[13].y - J[15].y, legU = p => (J[13].y - p[1]) / legLen;
  const legX = p => { const q = Math.max(0, Math.min(1, legU(p))), j = p[0] > 0 ? 13 : 16; return J[j].x + (J[j + 1].x - J[j].x) * q; };
  const legAng = p => Math.atan2(p[2] - J[13].z, Math.abs(p[0]) - Math.abs(legX(p)));
  const lower = (p, b) => (b >= 13 || b === 0) ? 1 : -1, crotch = J[13].y - 3 * u, size = 13 * u;
  const planar = P => P.map(p => [p[0] / size, p[1] / size]);
  /* the fabric wraps round each leg at its true size */
  const wrap = P => {
    const cy = (P[0][1] + P[1][1] + P[2][1]) / 3, cx = (P[0][0] + P[1][0] + P[2][0]) / 3, leg = cy < crotch, side = cx > 0 ? 13 : 16;
    const R = (leg ? 4.5 : 5.8) * u, n = Math.max(1, Math.round(2 * Math.PI * R / size)), step = 2 * Math.PI * R / n;
    const ang = P.map(p => leg ? Math.atan2(p[0] - legX([cx, p[1], p[2]]), p[2] - J[side].z) : Math.atan2(p[0], p[2] - J[0].z));
    for (let e = 1; e < 3; e++) { while (ang[e] - ang[0] > Math.PI) ang[e] -= 2 * Math.PI; while (ang[e] - ang[0] < -Math.PI) ang[e] += 2 * Math.PI; }
    return P.map((p, e) => [ang[e] / (2 * Math.PI) * n, p[1] / step]);
  };
  for (const part of parts.filter(p => /^(Bottom|Fly|Pocket)/.test(p.name || '') && p.geo)) {
    if (/Stitch/.test(part.name)) printUV(part, stitch, planar, 1);
    else printUV(part, main, wrap, /Hem|Rim|Seam|Waistband|BeltLoop|Fly/.test(part.name) ? .84 : 1);
  }
  const BOT = /^(Bottom|BottomB)$/;
  let n = 0;
  const cut = (fields, lift, paint, uvf, shade = 1) => { const name = 'BottomPrint' + (n++), before = parts.length; stripOn(BOT, name, fields, Y(lift), { c: '#ffffff', ck: null, tex: false }); if (parts.length > before) printUV(parts[parts.length - 1], paint, uvf || planar, shade); };
  const side = s => p => s * p[0];
  /* a strip running down a leg at angle a (0 outside, +front), w inches wide */
  const run = (s, a, w, u0, u1, lift, paint, shade = 1) => cut([side(s), lower, p => legU(p) - u0, p => u1 - legU(p), p => w * u / 2 - Math.abs(legAng(p) - a) * denimWidth(d.cut, legU(p)) * u], lift, paint, null, shade);

  /* a sewn pocket: painted face with a stitched edge, optional flap, point and artwork */
  const pocketFace = (suffix, w, h, o = {}) => mat(suffix, canvas(256, 256 * h / w, (g, W, Hh) => {
    g.drawImage(tile, 0, 0, W, W); g.drawImage(tile, 0, W, W, W); g.fillStyle = o.tint || 'rgba(255,240,215,.07)'; g.fillRect(0, 0, W, Hh);
    const edge = m => { g.beginPath(); g.moveTo(m, m); g.lineTo(W - m, m); g.lineTo(W - m, Hh * (o.point ? .78 : 1) - m); if (o.point) g.lineTo(W / 2, Hh - m * 1.3); g.lineTo(m, Hh * (o.point ? .78 : 1) - m); g.closePath(); g.stroke(); };
    g.lineWidth = 16; g.strokeStyle = 'rgba(14,16,28,.75)'; edge(5); g.lineWidth = 4; g.strokeStyle = d.stitch; edge(17); edge(27);
    if (o.flap) { g.fillStyle = 'rgba(14,16,28,.55)'; g.fillRect(0, Hh * .25, W, 12); g.fillStyle = d.stitch; g.fillRect(12, Hh * .21, W - 24, 4); g.beginPath(); g.arc(W / 2, Hh * .16, 13, 0, 7); g.fill(); g.strokeStyle = 'rgba(14,16,28,.5)'; g.lineWidth = 7; for (const x of [.3, .7]) { g.beginPath(); g.moveTo(W * x, Hh * .33); g.lineTo(W * x, Hh * .9); g.stroke(); } }
    g.fillStyle = '#c99a5b'; for (const x of [26, W - 26]) { g.beginPath(); g.arc(x, 26, 9, 0, 7); g.fill(); }
    if (o.art) { const im = PRINT_ART[o.art], aw = W * o.width, ah = aw * im.height / im.width; g.drawImage(im, (W - aw) / 2, Hh * .42 - ah / 2, aw, ah); }
  }), false, !!o.point);
  /* rear pockets; seen from behind, the wearer's right (-x) is on the viewer's right */
  if (d.pocket) { const [hw, ph] = d.pocket, w = hw * 1.16 * u, h = ph * 1.1 * u, cx = Math.max(Math.abs(J[13].x) + .15 * u, w + .35 * u); let top = -1e9; for (const p of parts.filter(p => p.name === 'BottomWaistband')) { const a = p.geo.attributes.position; for (let i = 0; i < a.count; i++) top = Math.max(top, a.getY(i)); } top -= 1.9 * u;
    for (const s of [1, -1]) { const art = s < 0 && d.chaos ? 'dn_chaos' : s > 0 && d.moon ? 'dn_moon' : null;
      const face = pocketFace(':rear' + s, w * 2, h, { point: 1, art, width: art === 'dn_moon' ? .78 : d.chaos || 0, tint: art ? 'rgba(10,12,22,.12)' : null });
      cut([p => J[13].z - .6 * u - p[2], p => w - Math.abs(p[0] - s * cx), p => top - p[1], p => p[1] - (top - h) - h * .22 * Math.abs(p[0] - s * cx) / w], .0046, face, P => P.map(p => [.5 - (p[0] - s * cx) / (2 * w), 1 - (top - p[1]) / h])); } }
  const patch = (s, a, t, w, h, lift, face) => { const R = denimWidth(d.cut, t) * u, y = J[13].y - t * legLen;
    cut([side(s), lower, p => w * u / 2 - Math.abs(legAng(p) - a) * R, p => h * u / 2 - Math.abs(p[1] - y)], lift, face, P => P.map(p => [.5 - s * (legAng(p) - a) * R / (w * u), .5 + (p[1] - y) / (h * u)])); };
  if (d.carpenter) { const big = pocketFace(':side', 3.4 * u, 5 * u), tool = pocketFace(':tool', 2 * u, 4.4 * u);
    patch(1, .25, .50, 3.6, 5.2, .0046, big); patch(-1, .15, .47, 2.1, 4.6, .0046, tool); run(1, -.25, .55, .26, .30, .009, stitch); run(1, .2, .55, .26, .30, .009, stitch); }
  if (d.cargo) { const big = pocketFace(':cargo', 3.8 * u, 3.8 * u, { flap: 1 });
    for (const s of [1, -1]) { patch(s, .2, .36, d.cargo > 1 ? 4.6 : 3.2, d.cargo > 1 ? 4.6 : 3.6, .008, big); if (d.cargo > 1) patch(s, .35, .66, 4.0, 4.0, .008, big); } }
  if (d.strap) for (const s of [1, -1]) { run(s, -.3, .7, .2, .6, .011, dark); cut([side(s), lower, p => legU(p) - .93, p => .975 - legU(p)], .004, dark); }
  if (d.pleats) for (const x of [1.4, 2.7]) for (const s of [1, -1]) cut([p => p[2] - J[13].z, p => .17 * u - Math.abs(p[0] - s * (x + Math.max(0, J[13].y + 2 * u - p[1]) / u * .05) * u), p => p[1] - (J[13].y - 3.5 * u), p => J[0].y + 1.0 * u - p[1]], .0022, mat(':pleat', tone('#10131c', .22), true));
  /* side seams with topstitching */
  if (!d.slash) for (const s of [1, -1]) { if (!d.hakama) run(s, 0, .36, .1, .985, .0052, stitch, .8); if (d.seams) { run(s, 1.05, .3, .12, .97, .0048, stitch, .9); cut([side(s), lower, p => .15 * u - Math.abs(J[13].y - p[1] - (.52 + .09 * legAng(p)) * legLen)], .0048, stitch); } }
  if (d.piping) { const pipe = flat(':pipe', d.piping); for (const s of [1, -1]) run(s, .55, .75, .06, .98, .009, pipe); }
  if (d.panels) for (const s of [1, -1]) { cut([side(s), lower, p => legU(p) - .47, p => .61 - legU(p)], .0042, dark);
    for (const e of [.478, .5, .58, .602]) cut([side(s), lower, p => .1 * u - Math.abs(J[13].y - p[1] - e * legLen)], .0092, stitch); }
  if (d.patchwork) { /* staggered blocks of faded and dark denim, seamed */
    const softL = mat(':softl', tone('#c9c2b6', .16), true), softD = mat(':softd', tone('#10131c', .24), true);
    const rows = [[.10, .30, .2, 1.5, light], [.30, .52, -1.4, .25, dark], [.30, .50, .35, 1.9, light], [.52, .74, .0, 1.5, light], [.56, .80, -1.3, -.1, dark], [.74, .99, .25, 1.8, dark], [.16, .40, -1.2, .1, light], [.80, .99, -1.0, .15, light]];
    rows.forEach(([u0, u1, a0, a1, paint], i) => { const s = i % 2 ? -1 : 1; for (const q of [s, -s]) { const up = q === s ? 0 : .12; const lo = u0 + up, hi = Math.min(.99, u1 + up), box = [side(q), lower, p => legU(p) - lo, p => hi - legU(p), p => legAng(p) - a0, p => a1 - legAng(p)];
      cut(box, .0028 + i * .0001, q === s ? (paint === light ? softL : softD) : paint === light ? softD : softL);
      const R0 = denimWidth(d.cut, (lo + hi) / 2) * u, edge = p => Math.min((legU(p) - lo) * legLen, (hi - legU(p)) * legLen, (legAng(p) - a0) * R0, (a1 - legAng(p)) * R0);
      cut([...box, p => .2 * u - edge(p)], .0033 + i * .0001, stitch, null, .82); } }); }
  if (d.rips) { const hole = mat(':rip', canvas(256, 192, (g, w, h) => { let seed = 9; const r = () => ((seed = seed * 1664525 + 1013904223 | 0) >>> 0) / 4294967296;
      const blob = (rx, ry) => { g.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * 6.283, q = .78 + r() * .3; g.lineTo(w / 2 + Math.cos(a) * rx * q, h / 2 + Math.sin(a) * ry * q); } g.closePath(); g.fill(); };
      g.fillStyle = 'rgba(150,160,176,.9)'; blob(120, 88); g.fillStyle = d.ripFill || '#161a27'; blob(92, 58);
      g.strokeStyle = 'rgba(170,178,192,.8)'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { const y = h * .3 + r() * h * .4; g.beginPath(); g.moveTo(w * .14 + r() * 40, y); g.lineTo(w * .55 + r() * 80, y + r() * 14 - 7); g.stroke(); } }), false, true);
    patch(1, 1.5, .50, 4.8, 3.8, .0046, hole); patch(-1, 1.6, .53, 4.2, 3.2, .0046, hole); patch(1, 1.2, .25, 3.6, 1.4, .0046, hole); patch(-1, 1.35, .33, 3.0, 1.1, .0046, hole); patch(-1, 1.7, .78, 2.4, .9, .0046, hole); }
  if (d.ribs) for (const s of [1, -1]) { cut([side(s), lower, p => legU(p) - .42, p => .60 - legU(p), p => p[2] - J[13].z + .4 * u], .0034, dark); for (let i = 0; i < 6; i++) cut([side(s), lower, p => .07 * u * 2 - Math.abs(J[13].y - p[1] - (.44 + i * .028) * legLen), p => p[2] - J[13].z + .2 * u], .0062, dark, null, 1.45); }
  if (d.angles) for (const s of [1, -1]) { cut([side(s), lower, p => .11 * u - Math.abs(J[13].y - p[1] - (.20 + .11 * legAng(p)) * legLen), p => p[2] - J[13].z], .003, stitch); cut([side(s), lower, p => .11 * u - Math.abs(J[13].y - p[1] - (.38 - .09 * legAng(p)) * legLen), p => p[2] - J[13].z], .003, stitch); cut([side(s), lower, p => .11 * u - Math.abs(J[13].y - p[1] - (.74 + .08 * legAng(p)) * legLen)], .003, stitch); }
  if (d.vein) { const vein = mat(':vein', PRINT_ART.dn_vein, false, true); patch(1, .55, .66, 8.5, 17, .008, vein); }

  const lx = { u, J, H, legLen, cut, side, lower, legU, legAng, legX, mat, canvas, tile, parts, run, stitch, width: t => denimWidth(d.cut, t) };
  if (d.hakama) lxHakama(lx); if (d.slash) lxSlash(lx);

  /* radius of the bare body and its vest round the hips and waist, so the yoke always sits outside it */
  const bare = parts.filter(p => p.geo && !/^(Bottom|BackPocket|Fly|Pocket)/.test(p.name || '')).map(p => new THREE.Mesh(p.geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })));
  const seen = {}, caster = new THREE.Raycaster(), skinR = (y, a) => { const key = Math.round(y / (.25 * u)) + ',' + Math.round(a * 24);
    if (!(key in seen)) { const yy = Math.round(y / (.25 * u)) * .25 * u, aa = Math.round(a * 24) / 24, dir = new THREE.Vector3(Math.sin(aa), 0, Math.cos(aa));
      caster.set(dir.clone().multiplyScalar(14 * u).add(new THREE.Vector3(0, yy, J[0].z)), dir.clone().negate()); const hit = caster.intersectObjects(bare, false)[0]; seen[key] = hit ? Math.max(0, 14 * u - hit.distance) : 0; }
    return seen[key]; };

  /* the hem of the fitted tank tops reaches into the waist: the band sits just outside it (measured from the game models) */
  const fem = (+k.S.figure) < .5;
  const tank = TANK_HEM[fem ? 'f' : 'm'], overTank = (x, y, z, pad) => { if (y < .965 || y > 1.14) return [x, z]; const r = Math.hypot(x, z) || 1, q = ((Math.atan2(x, z) / (2 * Math.PI) * 36) % 36 + 36) % 36, i = Math.floor(q), f = q - i,
    row = tank[Math.max(0, Math.min(tank.length - 1, Math.round((y - 1) / .02)))], need = (row[i % 36] * (1 - f) + row[(i + 1) % 36] * f + pad) * 1, w = Math.min(1, (y - .965) / .035), want = r + Math.max(0, need - r) * w; return [x * want / r, z * want / r]; };

  /* small solid hardware, snapped to the cloth along a ray */
  const solid = () => parts.filter(p => /^(Bottom|BottomB|BottomWaistband)$/.test(p.name || '') && p.geo).map(p => new THREE.Mesh(p.geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })));
  const surface = solid(), snap = (from, to, out) => { const dir = new THREE.Vector3().subVectors(to, from).normalize(), hit = new THREE.Raycaster(from, dir).intersectObjects(surface, false)[0]; return hit ? hit.point.clone().addScaledVector(dir, -out) : null; };
  const piece = (name, geo, paint, bone) => { const g = geo.index ? geo.toNonIndexed() : geo, c = g.attributes.position.count, si = new Uint16Array(c * 4), sw = new Float32Array(c * 4);
    for (let i = 0; i < c; i++) { si[i * 4] = bone; sw[i * 4] = 1; }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.setIndex(Array.from({ length: c }, (_, i) => i));
    const part = { geo: g, name, kind: 'cloth', double: true }; parts.push(part); printUV(part, paint, planar, 1); return part; };
  const front = (x, y, out) => snap(new THREE.Vector3(x, y, J[0].z + 20 * u), new THREE.Vector3(x, y, J[0].z), out);
  let waist = J[0].y + u; for (const p of parts.filter(p => p.name === 'BottomWaistband')) { const a = p.geo.attributes.position; for (let i = 0; i < a.count; i++) waist = Math.max(waist, a.getY(i)); }
  const knob = (p, r, paint, bone) => { if (p) piece('BottomButton' + (n++), new THREE.SphereGeometry(r * u, 8, 6).translate(p.x, p.y, p.z), paint, bone); };
  if (!d.hakama) knob(front(0, waist - .65 * u, .12 * u), .34, metal, 0);
  if (d.studs) for (const s of [1, -1]) { for (let i = 0; i < 7; i++) knob(front(s * (1.6 + i * .55) * u, waist - (1.4 + Math.pow(i / 6, 1.7) * 2.4) * u, .08 * u), .17, silver, 0);
    for (let i = 0; i < 9; i++) { const t = .2 + i * .085, y = J[13].y - t * legLen, x = J[13].x + (J[15].x - J[13].x) * t; knob(snap(new THREE.Vector3(s * 24 * u, y, J[13].z + 2.5 * u), new THREE.Vector3(s * Math.abs(x), y, J[13].z), .08 * u), .17, silver, t < .5 ? (s > 0 ? 13 : 16) : (s > 0 ? 14 : 17)); } }
  if (d.buckles) for (const s of [1, -1]) { const p = front(s * 3.4 * u, waist - .7 * u, .2 * u); if (p) { for (const [w, h, x, y] of [[1.7, .26, 0, .55], [1.7, .26, 0, -.55], [.26, 1.3, .72, 0], [.26, 1.3, -.72, 0], [.2, 1.2, 0, 0]]) piece('BottomBuckle' + (n++), new THREE.BoxGeometry(w * u, h * u, .28 * u).translate(p.x + x * u, p.y + y * u, p.z), silver, 0); } }
  if (d.carpenter) { const y = J[13].y - .33 * legLen, p = snap(new THREE.Vector3(24 * u, y, J[13].z - 1.4 * u), new THREE.Vector3(J[13].x, y, J[13].z), .1 * u); if (p) piece('BottomLoop', new THREE.TorusGeometry(1.25 * u, .3 * u, 5, 14, Math.PI).rotateZ(-Math.PI / 2).translate(p.x, p.y, p.z), main, 13); }
  if (d.chain) for (const [drop, spread] of [[4.2, 1], [6.6, 1.06]]) { /* two loops of chain from the front loop round the hip to the back pocket */
    const pts = []; for (let i = 0; i <= 44; i++) { const q = i / 44, a = .55 + q * 1.95 * spread, y = waist - .8 * u - Math.sin(q * Math.PI) * drop * u, dir = new THREE.Vector3(Math.sin(a), 0, Math.cos(a)); const p = snap(dir.clone().multiplyScalar(26 * u).add(new THREE.Vector3(0, y, J[0].z)), new THREE.Vector3(0, y, J[0].z), .38 * u); if (p) pts.push(p); }
    const curve = new THREE.CatmullRomCurve3(pts), links = Math.floor(curve.getLength() / (.5 * u));
    for (let i = 0; i <= links; i++) { const p = curve.getPoint(i / links), t = curve.getTangent(i / links), g = new THREE.TorusGeometry(.34 * u, .09 * u, 4, 9).scale(1.35, .85, 1); if (i % 2) g.rotateX(Math.PI / 2);
      g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), t))); piece('BottomChain' + (n++), g.translate(p.x, p.y, p.z), silver, 0); } }
  if (d.corset) { let base = -1e9, rx = 0, zf = -1e9, zb = 1e9; for (const p of parts.filter(p => p.name === 'BottomWaistband')) { const a = p.geo.attributes.position; for (let i = 0; i < a.count; i++) { base = Math.max(base, a.getY(i)); rx = Math.max(rx, Math.abs(a.getX(i))); zf = Math.max(zf, a.getZ(i) - J[0].z); zb = Math.min(zb, a.getZ(i) - J[0].z); } }
    const N = 72, rows = 6, h = 3.6 * u, rz = (zf - zb) / 2, mid = (zf + zb) / 2, grid = [];
    for (let j = 0; j <= rows; j++) { const y = base - .5 * u + h * j / rows, rr = [];
      for (let i = 0; i < N; i++) { const a = i / N * 2 * Math.PI, ex = Math.sin(a) * rx, ez = mid + Math.cos(a) * rz; rr.push(Math.max(Math.hypot(ex, ez), skinR(y, Math.atan2(ex, ez)) + .3 * u)); }
      grid.push(rr.map((r, i) => Math.max(r, [-3, -2, -1, 0, 1, 2, 3].reduce((m, k) => m + rr[(i + k + N) % N], 0) / 7) + .28 * u)); }
    const pos = [], idx = []; for (let j = 0; j <= rows; j++) for (let i = 0; i < N; i++) { const a = i / N * 2 * Math.PI, t = Math.atan2(Math.sin(a) * rx, mid + Math.cos(a) * rz); const y = base - .5 * u + h * j / rows, [ox, oz] = overTank(Math.sin(t) * grid[j][i], Math.min(y, 1.12), J[0].z + Math.cos(t) * grid[j][i], .007); pos.push(ox, y, oz); }
    for (let j = 0; j < rows; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N; idx.push(a, b, a + N, b, b + N, a + N); }
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g = g.toNonIndexed();
    const top = piece('BottomCorset', g, main, 1);
    if (top) { const face = mat(':corset', canvas(1024, 256, (g, w, h) => { for (let x = 0; x < w; x += 256) g.drawImage(tile, x, 0, 256, 256); g.strokeStyle = d.stitch; g.lineWidth = 4; for (const y of [14, 26, h - 14, h - 26]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
        if (d.hakama) { g.fillStyle = '#c79a3e'; for (const y of [18, h - 34]) g.fillRect(0, y, w, 16); g.fillStyle = 'rgba(8,9,16,.45)'; for (const y of [.32, .5, .68]) g.fillRect(0, h * y, w, 7); return; }
        for (const x of [.14, .27, .73, .86]) { g.beginPath(); g.moveTo(w * x, 0); g.lineTo(w * x, h); g.stroke(); }
        g.fillStyle = 'rgba(12,14,24,.45)'; g.fillRect(w / 2 - 44, 0, 88, h); g.strokeStyle = '#23252c'; g.lineWidth = 11; for (let i = 0; i < 4; i++) { const y = 30 + i * 52; g.beginPath(); g.moveTo(w / 2 - 36, y); g.lineTo(w / 2 + 36, y + 46); g.moveTo(w / 2 + 36, y); g.lineTo(w / 2 - 36, y + 46); g.stroke(); }
        g.fillStyle = '#b9a88a'; for (let i = 0; i < 5; i++) for (const x of [-36, 36]) { g.beginPath(); g.arc(w / 2 + x, 30 + i * 49, 9, 0, 7); g.fill(); } }), false);
      let lo = 1e9, hi = -1e9; const a = top.geo.attributes.position; for (let i = 0; i < a.count; i++) { lo = Math.min(lo, a.getY(i)); hi = Math.max(hi, a.getY(i)); }
      printUV(top, face, P => { const t = P.map(p => Math.atan2(p[0], p[2] - J[0].z)); for (let e = 1; e < 3; e++) { while (t[e] - t[0] > Math.PI) t[e] -= 2 * Math.PI; while (t[e] - t[0] < -Math.PI) t[e] += 2 * Math.PI; } return P.map((p, e) => [.5 + t[e] / (2 * Math.PI), (p[1] - lo) / (hi - lo)]); }); }
    if (d.hakama) { /* the tied knot and its two tails */
      const c = front(0, base + .9 * u, 0) || front(0, base - .3 * u, 0), gold = key + ':gold'; if (c) { piece('BottomKnot' + (n++), new THREE.SphereGeometry(1, 16, 12).scale(.95 * u, 1.05 * u, .6 * u).translate(c.x, c.y, c.z + .75 * u), main, 0); for (const s of [1, -1]) { piece('BottomKnotLoop' + (n++), new THREE.TorusGeometry(1.25 * u, .42 * u, 8, 20).scale(1.25, .72, .8).rotateZ(s * .35).translate(c.x + s * 1.75 * u, c.y + .25 * u, c.z + .55 * u), gold, 0);
          const q = front(s * 1.3 * u, base - 7 * u, 0) || c, sh = new THREE.CatmullRomCurve3([new THREE.Vector3(c.x + s * .3 * u, c.y - .5 * u, c.z + .8 * u), new THREE.Vector3(c.x + s * .9 * u, base - 3 * u, Math.max(c.z, q.z) + .9 * u), new THREE.Vector3(c.x + s * 1.5 * u, base - 7.6 * u, q.z + .9 * u)]), pos = []; for (let i = 0; i < 12; i++) { const A = sh.getPoint(i / 12), B = sh.getPoint((i + 1) / 12), w = .75 * u; pos.push(A.x - w, A.y, A.z, A.x + w, A.y, A.z, B.x - w, B.y, B.z, A.x + w, A.y, A.z, B.x + w, B.y, B.z, B.x - w, B.y, B.z); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); piece('BottomKnotTail' + (n++), g, main, 0); piece('BottomKnotTip' + (n++), new THREE.BoxGeometry(1.6 * u, .5 * u, .14 * u).translate(c.x + s * 1.48 * u, base - 7.4 * u, q.z + .92 * u), gold, 0); } } }
    else for (const x of [-.45, .45]) { const p = front(x * u, waist - .5 * u, -.02 * u); if (p) piece('BottomLace' + (n++), new THREE.BoxGeometry(.16 * u, 3.2 * u, .16 * u).rotateZ(x * .3).translate(p.x + x * .4 * u, p.y - 1.4 * u, p.z + .25 * u), lace, 0); } }

  /* worn and faded paint on the thighs, knees and seat */
  for (const part of parts.filter(p => /^(Bottom|BottomB)$/.test(p.name || '') && p.geo)) { const pos = part.geo.attributes.position, col = part.geo.attributes.color; if (!col) continue;
    for (let i = 0; i < pos.count; i++) { const p = [pos.getX(i), pos.getY(i), pos.getZ(i)], t = legU(p), z = p[2] - J[13].z;
      const f = 1 + (z > 0 ? .30 * Math.exp(-(((t - .24) / .14) ** 2)) + .16 * Math.exp(-(((t - .53) / .08) ** 2)) : .22 * Math.exp(-(((t - .05) / .09) ** 2))) * Math.min(1, Math.abs(z) / (2.5 * u)) - .12 * Math.max(0, Math.min(1, (t - .75) / .25));
      /* broad brushed creases: slanting bands that are dark on one side and catch light on the other */
      const a = Math.atan2(p[0] - (t > .15 ? (p[0] > 0 ? 1 : -1) * Math.abs(legX(p)) : 0), z), side = p[0] > 0 ? 1 : -1, v = p[1] / u;
      const wave = Math.sin(v * .95 + side * a * 2.1 + 1.7 * Math.sin(v * .23 + side)) * Math.sin(v * .37 - a * 1.3 + side * 2);
      const c = 1 + (d.cut.big > .25 ? .29 : .19) * Math.sign(wave) * Math.pow(Math.abs(wave), 1.6) * Math.min(1, Math.max(.25, t * 2));
      col.setXYZ(i, col.getX(i) * f * c, col.getY(i) * f * c, col.getZ(i) * f * c * (f * c > 1 ? .975 : 1.03)); } }
  /* the game lights cloth brightly: hold every painted part down to the muted reference colour, and seat the waistband over the shirt */
  for (const part of parts.filter(p => /^Bottom/.test(p.name || '') && p.geo)) { const col = part.geo.attributes.color; if (col) for (let i = 0; i < col.count; i++) col.setXYZ(i, col.getX(i) * .66, col.getY(i) * .66, col.getZ(i) * .68);
    { const a = part.geo.attributes.position, extra = /Waistband|BeltLoop|Button|Buckle|Lace|Print/.test(part.name) ? .2 : /Corset/.test(part.name) ? 0 : .12;
      for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i) - J[0].z; if (y < J[0].y - 3 * u || /Corset/.test(part.name)) continue; const r = Math.hypot(x, z) || 1, ang = Math.atan2(x, z), q = Math.max(r, skinR(y, ang) + .3 * u) + extra * u, [ox, oz] = overTank(x * q / r, y, J[0].z + z * q / r, .004 + (extra > .15 ? .003 : 0)); a.setXYZ(i, ox, y, oz); } a.needsUpdate = true; } }
  /* long cuts fall below the ankle towards the floor; short ones stop above the shoe */
  const hemY = d.cut.hem * u, knee = J[14].y, drop = J[15].y - hemY;
  for (const part of parts.filter(p => /^Bottom/.test(p.name || '') && p.geo)) { const a = part.geo.attributes.position;
    for (let i = 0; i < a.count; i++) { const y = a.getY(i); if (y < knee) a.setY(i, y - drop * Math.pow(Math.min(1, (knee - y) / (knee - J[15].y - .3 * u)), 1.35)); } a.needsUpdate = true; part.geo.computeVertexNormals(); }
  /* floor length: the front of the hem reaches forward over the toes (platform boots included) */
  if (d.floor) for (const part of parts) { if (!/^Bottom/.test(part.name || '') || !part.geo) continue; const a = part.geo.attributes.position, top = 9 * u;
    /* floor length: the front of the hem reaches out over the shoe, the toe just showing */
    for (let i = 0; i < a.count; i++) { const y = a.getY(i), dz = a.getZ(i) - J[15].z; if (y >= top || dz <= 0) continue; a.setZ(i, a.getZ(i) + Math.pow(Math.max(0, top - y) / top, 1.3) * Math.min(1, dz / (4 * u)) * 3.6 * u); }
    a.needsUpdate = true; part.geo.computeVertexNormals(); }
  if (d.hakama) lxFold(lx);
  /* the hem: a turned-up roll, or a loose frayed edge */
  if (d.cuff || d.fray) for (const s of [1, -1]) {
    const bins = 40, rad = new Array(bins).fill(0); let low = 1e9; const list = parts.filter(p => /^Bottom(B|Hem)?$/.test(p.name || '') && p.geo);
    for (const p of list) { const a = p.geo.attributes.position; for (let i = 0; i < a.count; i++) if (a.getX(i) * s > 0 && a.getY(i) < knee) low = Math.min(low, a.getY(i)); }
    const ring = []; for (const p of list) { const a = p.geo.attributes.position; for (let i = 0; i < a.count; i++) if (a.getX(i) * s > 0 && a.getY(i) < low + 1.6 * u) ring.push([a.getX(i), a.getZ(i)]); }
    if (!ring.length) continue; const cx = (Math.min(...ring.map(p => p[0])) + Math.max(...ring.map(p => p[0]))) / 2, cz = (Math.min(...ring.map(p => p[1])) + Math.max(...ring.map(p => p[1]))) / 2;
    for (const [x, z] of ring) { const b = Math.floor((Math.atan2(x - cx, z - cz) / (2 * Math.PI) + 1) % 1 * bins); rad[b] = Math.max(rad[b], Math.hypot(x - cx, z - cz)); }
    for (let i = 0; i < bins; i++) if (!rad[i]) rad[i] = rad[(i + bins - 1) % bins] || rad[(i + 1) % bins];
    const band = (y0, y1, r0, r1) => { const v = [], q = (i, y, o) => { const a = (i + .5) / bins * 2 * Math.PI, r = rad[i % bins] + o; return [cx + Math.sin(a) * r, y, cz + Math.cos(a) * r]; };
      for (let i = 0; i < bins; i++) { const a = q(i, y0, r0), b = q(i + 1, y0, r0), c = q(i + 1, y1, r1), e = q(i, y1, r1); v.push(...a, ...b, ...c, ...a, ...c, ...e); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; };
    if (d.cuff) { piece('BottomTurnUp' + (n++), band(low - .15 * u, low + 1.55 * u, .28 * u, .3 * u), light, s > 0 ? 14 : 17); piece('BottomTurnEdge' + (n++), band(low + 1.5 * u, low + 1.72 * u, .42 * u, .1 * u), stitch, s > 0 ? 14 : 17); }
    else { const face = mat(':fray', canvas(512, 64, (g, w, h) => { let seed = 4; const r = () => ((seed = seed * 1664525 + 1013904223 | 0) >>> 0) / 4294967296; g.fillStyle = '#9aa3ad'; g.fillRect(0, 0, w, 14); for (let x = 0; x < w; x += 4) { g.fillStyle = r() < .5 ? '#c3c9cf' : '#8b95a3'; g.fillRect(x, 6, 2 + r() * 2, 14 + r() * 48); } }), false, true);
      const part = piece('BottomFray' + (n++), band(low - .85 * u, low + .25 * u, .25 * u, .12 * u), face, s > 0 ? 14 : 17);
      printUV(part, face, P => { const t = P.map(p => Math.atan2(p[0] - cx, p[2] - cz)); for (let e = 1; e < 3; e++) { while (t[e] - t[0] > Math.PI) t[e] -= 2 * Math.PI; while (t[e] - t[0] < -Math.PI) t[e] += 2 * Math.PI; } return P.map((p, e) => [(t[e] / (2 * Math.PI) + .5), (p[1] - (low - .85 * u)) / (1.1 * u)]); }); }
  }
}
