/* Painted shirts from the missed catalog: cut-outs (mesh, fishnet, halter, open fronts) use real transparency.
   panel 0 = front, 1 = back; x in chest widths from the middle, y from the top of the shirt (0) to the hem (1). */
(() => {
  const each = (fn) => [0, 1].forEach(fn);
  /* holes: rub the cloth away in a mesh or diamond net */
  const hole = (g, f) => { g.c.save(); g.c.globalCompositeOperation = 'destination-out'; f(g.c); g.c.restore(); };
  const clip = (g, x, y, w, h, f) => { g.c.save(); g.c.beginPath(); g.c.rect(x, y, w, h); g.c.clip(); f(); g.c.restore(); };
  const regions = g => [[0, g.FW * 2, g.W], [g.FW * 2, g.W - g.FW * 2, g.W / 2]];
  /* sleeve cloth is stretched along the arm and squeezed around it, so its holes are drawn to match */
  const sleeveHoles = g => { const [x0, w, h] = regions(g)[1]; clip(g, x0, 0, w, h, () => hole(g, c => { for (let y = 40, row = 0; y < h; y += 13, row++) for (let x = x0 + (row % 2) * 4; x < x0 + w; x += 8) { c.beginPath(); c.ellipse(x, y, 2.6, 5.2, 0, 0, 7); c.fill(); } })); };
  const dots = (g, step, r) => { regions(g).slice(0, 1).forEach(([x0, w, h]) => clip(g, x0, 0, w, h, () => hole(g, c => { for (let y = 0, row = 0; y < h + step; y += step * .87, row++) for (let x = x0 + (row % 2) * step / 2; x < x0 + w + step; x += step) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }))); sleeveHoles(g); };
  const net = (g, step, cord, colour) => { regions(g).slice(0, 1).forEach(([x0, w, h]) => clip(g, x0, 0, w, h, () => { g.c.clearRect(x0, 0, w, h); g.c.strokeStyle = colour; g.c.lineWidth = cord;
    for (let k = -h; k < w + h; k += step) { g.c.beginPath(); g.c.moveTo(x0 + k, 0); g.c.lineTo(x0 + k + h, h); g.c.stroke(); g.c.beginPath(); g.c.moveTo(x0 + k, h); g.c.lineTo(x0 + k + h, 0); g.c.stroke(); } }));
    const [x0, w, h] = regions(g)[1]; clip(g, x0, 0, w, h, () => { g.c.clearRect(x0, 0, w, h); g.c.strokeStyle = colour; g.c.lineWidth = 2.4;
      for (let k = -h * .5; k < w + h * .5; k += 13) { g.c.beginPath(); g.c.moveTo(x0 + k, 0); g.c.lineTo(x0 + k + h * .5, h); g.c.stroke(); g.c.beginPath(); g.c.moveTo(x0 + k, h); g.c.lineTo(x0 + k + h * .5, 0); g.c.stroke(); } }); };
  const cut = (g, p, pts) => hole(g, c => clip(g, p * g.FW, 0, g.FW, g.W, () => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(...g.at(p, x, y)) : c.moveTo(...g.at(p, x, y))); c.closePath(); c.fill(); }));
  const stitch = (g, p, pts, col = '#cbbfa0') => { g.c.setLineDash([9, 7]); g.line(p, pts, col, 2); g.c.setLineDash([]); };
  const band = (g, p, y0, y1, fill) => g.poly(p, [[-.62, y0], [.62, y0], [.62, y1], [-.62, y1]], fill);
  /* an opaque close-fitting layer under see-through cloth */
  const under = (g, fill, edge) => each(p => { band(g, p, .13, .40, fill); g.line(p, [[-.62, .13], [.62, .13]], edge, 5); g.line(p, [[-.62, .40], [.62, .40]], edge, 6);
    for (const q of [-.3, .3]) g.poly(p, [[q - .035, 0], [q + .035, 0], [q + .035, .14], [q - .035, .14]], fill); });
  const goldEdge = (g, p, pts, w = 9) => { g.line(p, pts, '#7a5a22', w + 4); g.line(p, pts, '#d7ae55', w); g.line(p, pts, '#f3dc9a', Math.max(2, w / 3)); };
  const P = {
    gx01: { base: '#8e2a26', second: '#4a1614', stand: 0, paint: g => { each(p => { for (const q of [-.36, .36]) stitch(g, p, [[q, .06], [q * 1.05, 1]]); });
      g.poly(0, [[-.05, 0], [.05, 0], [.05, 1], [-.05, 1]], '#73201d'); stitch(g, 0, [[-.05, 0], [-.05, 1]]); stitch(g, 0, [[.05, 0], [.05, 1]]);
      for (let y = .14; y < .95; y += .14) { g.dot(0, 0, y, 9, '#2b2320'); g.dot(0, 0, y, 6, '#b8a077'); g.dot(0, -.005, y - .004, 2, '#efe2bd'); }
      for (const q of [-.25, .25]) { g.poly(0, [[q - .1, .27], [q + .1, .27], [q + .1, .43], [q, .46], [q - .1, .43]], '#7c2421'); stitch(g, 0, [[q - .1, .27], [q - .1, .43], [q, .46], [q + .1, .43], [q + .1, .27], [q - .1, .27]]); g.dot(0, q, .3, 5, '#b8a077'); }
      for (const [x, y] of [[-.3, .7], [.22, .88], [.33, .58]]) g.line(0, [[x, y], [x + .07, y + .025]], 'rgba(30,8,6,.6)', 5); } },
    gx02: { base: '#1f2a36', second: '#2f4a5c', stand: 1, paint: g => { each(p => { g.c.globalAlpha = .32; for (let y = .04; y < 1; y += .03) for (let x = -.56, r = Math.round(y / .03) % 2; x < .56; x += .05) g.dot(p, x + r * .025, y, 3, '#5f8aa0'); g.c.globalAlpha = 1;
      for (const q of [-1, 1]) { g.poly(p, [[q * .5, .2], [q * .36, .3], [q * .24, .62], [q * .34, 1], [q * .62, 1], [q * .62, .2]], '#2f4a5c'); g.line(p, [[q * .5, .2], [q * .36, .3], [q * .24, .62], [q * .34, 1]], '#66d0cf', 5); g.line(p, [[q * .12, 0], [q * .36, .3]], '#66d0cf', 3); } });
      g.line(0, [[0, 0], [0, .5]], '#121a22', 9); g.line(0, [[0, 0], [0, .5]], '#8fb7c4', 2); g.line(1, [[0, 0], [0, 1]], '#2f4a5c', 26); for (let y = .08; y < .95; y += .1) g.line(1, [[-.04, y], [.04, y]], '#66d0cf', 4); } },
    gx03: { base: '#44443c', second: '#2c2d28', paint: g => { each(p => { g.poly(p, [[-.34, .12], [.34, .12], [.4, .42], [.3, .86], [-.3, .86], [-.4, .42]], '#383932');
      g.c.save(); for (let y = .15; y < .85; y += .055) stitch(g, p, [[-.35, y], [.35, y]], 'rgba(190,188,160,.55)'); for (let x = -.3; x <= .31; x += .1) stitch(g, p, [[x, .13], [x, .85]], 'rgba(190,188,160,.4)'); g.c.restore();
      g.line(p, [[-.34, .12], [.34, .12], [.4, .42], [.3, .86], [-.3, .86], [-.4, .42], [-.34, .12]], '#1b1c18', 6); for (const q of [-1, 1]) stitch(g, p, [[q * .42, .1], [q * .44, 1]]); }); } },
    gx04: { base: '#24262e', second: '#c9a04c', stand: 1, trim: 'second', sleeve: -1, paint: g => { each(p => { g.c.globalAlpha = .18; for (let y = .08; y < 1; y += .11) for (let x = -.45; x <= .46; x += .18) { g.line(p, [[x - .03, y], [x, y - .022], [x + .03, y], [x, y + .022], [x - .03, y]], '#d7ae55', 2); } g.c.globalAlpha = 1;
        for (const q of [-1, 1]) goldEdge(g, p, [[q * .21, 0], [q * .36, .08], [q * .42, .24], [q * .5, .32]], 11); goldEdge(g, p, [[-.62, .975], [.62, .975]], 16); goldEdge(g, p, [[-.62, .57], [.62, .57]], 8); band(g, p, .585, .64, '#7a1f2b'); goldEdge(g, p, [[-.62, .655], [.62, .655]], 8); });
      goldEdge(g, 0, [[-.13, 0], [0, .06], [.2, .13], [.27, .57]], 10); for (const [x, y] of [[.04, .075], [.19, .14], [.215, .27], [.245, .41]]) { g.line(0, [[x - .04, y], [x + .045, y + .006]], '#d7ae55', 7); g.dot(0, x + .045, y + .006, 6, '#f3dc9a'); }
      for (const q of [-1, 1]) goldEdge(g, 0, [[q * .03, .66], [q * .1, 1]], 7); } },
    gx05: { base: '#231a22', second: '#5b1f36', cutout: 1, paint: g => { g.line(0, [[-.2, .2], [0, .24], [.2, .2]], '#5b1f36', 8);
      for (let i = 0; i < 6; i++) { const y = .42 + i * .09; g.line(0, [[-.09, y], [.09, y + .08]], '#c9bcc4', 5); g.line(0, [[.09, y], [-.09, y + .08]], '#c9bcc4', 5); for (const q of [-.1, .1]) { g.dot(0, q, y, 8, '#8d8d96'); g.dot(0, q, y, 3, '#201820'); } }
      each(p => { for (const q of [-1, 1]) { g.line(p, [[q * .3, .3], [q * .26, 1]], '#5b1f36', 9); stitch(g, p, [[q * .3, .3], [q * .26, 1]], '#c9a6b4'); } band(g, p, .94, 1, '#5b1f36'); });
      for (const q of [-1, 1]) cut(g, 0, [[q * .12, -.02], [q * .7, -.02], [q * .7, .34], [q * .46, .34], [q * .24, .2]]); cut(g, 0, [[-.05, .05], [.05, .05], [0, .17]]);
      cut(g, 1, [[-.7, .06], [.7, .06], [.7, .36], [.2, .46], [-.2, .46], [-.7, .36]]); band(g, 1, .44, .50, '#5b1f36'); for (let i = 0; i < 4; i++) { const y = .54 + i * .1; g.line(1, [[-.06, y], [.06, y + .09]], '#c9bcc4', 4); g.line(1, [[.06, y], [-.06, y + .09]], '#c9bcc4', 4); }
      for (const q of [-1, 1]) g.line(0, [[q * .12, 0], [q * .24, .2], [q * .46, .34]], '#5b1f36', 11); } },
    gx06: { base: '#3b4148', second: '#8d6a3d', sleeve: .98, paint: g => { regions(g).forEach(([x0, w, h]) => clip(g, x0, 0, w, h, () => { g.c.strokeStyle = 'rgba(214,190,130,.5)'; g.c.lineWidth = 1.6; for (let x = x0; x < x0 + w; x += 16) { g.c.beginPath(); g.c.moveTo(x, 0); g.c.lineTo(x, h); g.c.stroke(); } g.c.strokeStyle = 'rgba(150,162,176,.55)'; for (let y = 0; y < h; y += 16) { g.c.beginPath(); g.c.moveTo(x0, y); g.c.lineTo(x0 + w, y); g.c.stroke(); } }));
      each(p => { for (const q of [-1, 1]) g.line(p, [[q * .4, .1], [q * .2, .34], [q * .2, .8], [q * .08, .9]], '#c98b47', 7); for (const q of [-1, 1]) g.dot(p, q * .08, .9, 9, '#e0b070'); band(g, p, .93, 1, '#2a2e33'); });
      g.dot(0, 0, .3, 26, '#8d6a3d'); g.dot(0, 0, .3, 17, '#2a2e33'); g.line(0, [[.012, .26], [-.035, .31], [.012, .31], [-.012, .345]], '#f3dc9a', 5); g.line(1, [[0, 0], [0, .9]], '#c98b47', 8); } },
    gx07: { base: '#1a1c22', second: '#2d2f38', cutout: 1, sheer: 1, paint: g => { dots(g, 11, 3.9); if (g.female) under(g, '#1a1c22', '#4a4d5a'); else each(p => g.line(p, [[-.62, .1], [.62, .1]], '#2d2f38', 8));
      each(p => { for (const q of [-1, 1]) g.line(p, [[q * .44, .12], [q * .34, 1]], '#2d2f38', 10); g.line(p, [[-.62, .955], [.62, .955]], '#2d2f38', 26); g.line(p, [[-.2, .015], [0, .05], [.2, .015]], '#2d2f38', 14); });
      regions(g).slice(1).forEach(([x0, w]) => { g.c.fillStyle = '#2d2f38'; g.c.fillRect(x0, 0, w, 34); }); } },
    gx08: { base: '#3a3d42', second: '#15161a', cutout: 1, sheer: 1, sleeve: .98, over: 1, paint: g => { const body = g.c.getImageData(0, 0, g.FW * 2, g.W);
      net(g, 34, 5, '#101115'); g.c.putImageData(body, 0, 0);
      each(p => { cut(g, p, [[-.7, .72], [.7, .72], [.7, 1.02], [-.7, 1.02]]); g.c.save(); g.c.beginPath(); g.c.rect(...g.at(p, -.62, .72), 1.24 * g.chest * g.px, .28 * g.torsoH * g.py); g.c.clip(); g.c.strokeStyle = '#101115'; g.c.lineWidth = 5;
          for (let k = -g.W; k < g.W; k += 34) { g.c.beginPath(); g.c.moveTo(p * g.FW + k, 0); g.c.lineTo(p * g.FW + k + g.W, g.W); g.c.stroke(); g.c.beginPath(); g.c.moveTo(p * g.FW + k, g.W); g.c.lineTo(p * g.FW + k + g.W, 0); g.c.stroke(); } g.c.restore();
        g.line(p, [[-.62, .72], [.62, .72]], '#23252b', 16); stitch(g, p, [[-.62, .70], [.62, .70]]); });
      g.poly(0, [[-.2, .2], [.2, .2], [.2, .42], [-.2, .42]], '#d8d2c4'); g.line(0, [[-.17, .26], [.17, .36]], '#8e2a26', 16); g.line(0, [[-.17, .36], [.02, .29]], '#15161a', 9); for (const x of [-.09, 0, .09]) g.dot(0, x, .39, 6, '#15161a');
      g.line(1, [[-.22, .2], [.22, .2], [-.22, .42], [.22, .42]], '#d8d2c4', 12); } },
    gx09: { base: '#4b1631', second: '#c9a04c', cutout: 1, trim: 'second', paint: g => { each(p => { g.c.globalAlpha = .22; for (let x = -.6; x < .62; x += .085) g.line(p, [[x, 0], [x + .07, .3], [x - .02, .6], [x + .05, 1]], '#e9a8c4', 9); g.c.globalAlpha = .3; for (let x = -.56; x < .6; x += .17) g.line(p, [[x, .05], [x - .03, .45], [x + .04, .95]], '#16040d', 14); g.c.globalAlpha = 1; });
      for (const q of [-1, 1]) { g.poly(0, [[q * .2, 0], [q * .35, .1], [q * .22, .26], [q * .07, .66], [q * .13, .12]], '#66204a'); goldEdge(g, 0, [[q * .2, 0], [q * .35, .1], [q * .22, .26], [q * .04, .68]], 6); }
      cut(g, 0, [[-.19, -.02], [.19, -.02], [.14, .2], [0, .64], [-.14, .2]]); goldEdge(g, 0, [[0, .68], [.02, 1]], 5); for (const y of [.73, .83, .93]) g.dot(0, .035, y, 7, '#f3dc9a'); g.line(1, [[-.3, .2], [0, .16], [.3, .2]], '#c9a04c', 4); } },
    gx10: { base: '#d8d0b8', second: '#2f6f73', cutout: 1, trim: 'second', paint: g => { regions(g).forEach(([x0, w, h]) => clip(g, x0, 0, w, h, () => { for (let i = 0; i < w * h / 55; i++) { const x = x0 + (i * 97.13) % w, y = (i * 57.77) % h; g.c.fillStyle = i % 2 ? 'rgba(255,252,240,.7)' : 'rgba(150,135,105,.45)'; g.c.beginPath(); g.c.arc(x, y, 2.2, 0, 7); g.c.fill(); } }));
      each(p => { band(g, p, .80, .86, '#2f6f73'); band(g, p, .875, .895, '#c96f4a'); band(g, p, .965, 1, '#2f6f73'); });
      for (const q of [-1, 1]) { g.poly(0, [[q * .2, 0], [q * .36, .1], [q * .2, .24], [q * .12, .3]], '#e8e1ca'); g.line(0, [[q * .2, 0], [q * .36, .1], [q * .2, .24], [q * .12, .3]], '#2f6f73', 7); g.poly(0, [[q * .2, .56], [q * .38, .56], [q * .38, .76], [q * .2, .76]], '#cfc6ac'); g.line(0, [[q * .2, .56], [q * .38, .56], [q * .38, .76], [q * .2, .76], [q * .2, .56]], '#2f6f73', 4); }
      cut(g, 0, [[-.14, -.02], [.14, -.02], [.075, .5], [.1, 1.02], [-.1, 1.02], [-.075, .5]]); for (const q of [-1, 1]) g.line(0, [[q * .15, 0], [q * .085, .5], [q * .11, 1]], '#2f6f73', 11); } },
    gx11: { base: '#1d3f55', second: '#111c27', stand: 1, paint: g => { each(p => { for (const q of [-1, 1]) { g.poly(p, [[q * .1, 0], [q * .62, 0], [q * .62, .3], [q * .4, .24]], '#111c27'); g.line(p, [[q * .1, 0], [q * .4, .24], [q * .62, .3]], '#e0703c', 6);
          g.poly(p, [[q * .42, .28], [q * .62, .28], [q * .62, 1], [q * .34, 1], [q * .3, .62]], '#111c27'); g.line(p, [[q * .42, .28], [q * .3, .62], [q * .34, 1]], '#7fc6c9', 4); stitch(g, p, [[q * .39, .28], [q * .27, .62], [q * .31, 1]], '#9fb6c2'); } stitch(g, p, [[-.34, .95], [.34, .95]], '#9fb6c2'); });
      g.line(0, [[0, 0], [0, .24]], '#0b1219', 9); g.line(0, [[0, 0], [0, .24]], '#9fb6c2', 2); for (let i = 0; i < 3; i++) g.line(0, [[.12, .34 + i * .045], [.22 - i * .02, .34 + i * .045]], '#e0703c', 7); g.line(1, [[-.16, .34], [0, .28], [.16, .34]], '#7fc6c9', 7); g.line(1, [[-.16, .40], [0, .34], [.16, .40]], '#e0703c', 7); } }
  };
  for (const d of Object.values(P)) d.kind = 'shirt';
  Object.assign(PRINT_ITEMS, P);
})();
