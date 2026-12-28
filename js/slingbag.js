/* Crossbody Courier Sling Bag: a soft messenger bag low on the back, strap over the wearer's left shoulder. Three (3) inventory slots.
   Its paints are its own, because parts sharing a paint are joined on export and the bag moves as one stiff piece in the game. */
for (const [n, v] of Object.entries({ slBag: '#4f5f66|cloth', slBagDark: '#37444a|cloth', slFlap: '#5b6d75|cloth', slStitch: '#a8b4b8|cloth', slMetal: '#a9adb1|metal', slWeb: '#2f3438|cloth', slWebStitch: '#6f7a80|cloth', slPad: '#3f4a50|cloth', slBuckle: '#9da2a7|metal', slTrim: '#c98a3a|cloth', slWebBack: '#2f3439|cloth' })) csPaint(n, v);
costume('sling', { slot: 'torso', free: 1, extra(k) {
  const { add, raw, panel, Bk, F, rect, line, ribbon, shoulder, sidePanel, frameBuckle, dot, u } = k, bag = (n, g, p) => raw('EvclSolidB' + n, g.filter(Boolean), p, 2);
  const front = [[-6.0, -11.6], [-4.4, -9.9], [-2.0, -7.4], [.8, -4.9], [3.0, -2.9]], back = [[3.2, -2.6], [1.0, -4.8], [-1.0, -6.8], [-2.4, -8.4]];
  const run = d => [ribbon(shoulder(3.5, front.map(([x, y]) => [x + d * .7, y - d * .7]), back.map(([x, y]) => [x + d * .7, y - d * .7]), .62), d ? .08 : 1.6, d ? .30 : .2)];
  add('Strap', run(0), 'slWeb'); add('StrapStitch', [...run(.66), ...run(-.66)], 'slWebStitch');
  add('StrapPad', [ribbon(shoulder(3.5, [[2.2, -3.6], [3.0, -2.9]], [[3.2, -2.6], [2.4, -3.4]], .8), 2.2, .3)], 'slPad');
  add('SideStrap', sidePanel(-1, -12.7, -11.2, .4, .2), 'slWeb'); add('StrapBuckle', [frameBuckle(F, -2.7, -8.1, .6, 2.1, 1.3)], 'slBuckle');
  /* bag body, gusset piping, flap, pocket and hardware */
  const x = -1.1, y = -10.2, w = 9.2, h = 6.6;
  bag('Body', panel(Bk, rect(x, y, w, h, 1.0), .35, 2.5, 18, 16), 'slBag'); bag('Gusset', panel(Bk, rect(x, y, w + .25, h + .25, 1.1), 1.35, .3, 18, 16), 'slBagDark');
  bag('Flap', [...panel(Bk, rect(x, y + 1.15, w + .35, h - 1.7, .9), 2.85, .3, 18, 14)], 'slFlap'); bag('FlapTop', panel(Bk, rect(x, y + h / 2 - .05, w + .3, .55, .2), .5, 2.6, 16, 4), 'slFlap');
  const L = (pts, wd, o, th) => line(Bk, pts, wd, o, th), a = x - w / 2 + .35, b = x + w / 2 - .35, yb = y + 1.15 - (h - 1.7) / 2 + .35, yt = y + h / 2 - .3;
  bag('Stitch', [L([[a, yt], [a, yb + .5], [a + .5, yb], [x, yb], [b - .5, yb], [b, yb + .5], [b, yt]], .09, 3.17, .03)], 'slStitch');
  bag('Trim', [L([[a, y + 2.0], [x, y + 2.0], [b, y + 2.0]], .3, 3.17, .04)], 'slTrim');
  [-2.5, 2.5].forEach((d, i) => { bag('Tab' + i, panel(Bk, rect(x + d, y - 1.0, 1.05, 3.9, .2), 3.18, .18, 4, 10), 'slBagDark'); bag('Clip' + i, [frameBuckle(Bk, x + d, y - 1.55, 3.42, 1.5, 1.1)], 'slMetal'); });
  bag('Handle', [L([[x - 1.5, y + h / 2 - .1], [x - 1.1, y + h / 2 + .75], [x + 1.1, y + h / 2 + .75], [x + 1.5, y + h / 2 - .1]], .5, 1.6, .2)], 'slBagDark');
  /* the strap just above the bag moves with it, so thick hoods and jackets never swallow it */
  bag('Strap', [L([[-2.2, -8.0], [-.6, -6.4], [1.2, -4.6], [2.4, -3.4]], 1.7, .7, .2)], 'slWebBack');
  bag('Rings', [[x - w / 2 + .3, y + h / 2 - .7], [x + w / 2 - .3, y + h / 2 - .7]].map(([p, q]) => dot(Bk, p, q, 3.2, .32)), 'slMetal');
} });
