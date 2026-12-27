/* Equipment Studio: save the clothing on screen as a game item for both bodies. */
const EQ_SLOTS = ['underwear_bottom','underwear_top','shirt','pants','socks','footwear','outer_torso','outer_legs','torso_armor','head','face','neck','gloves','back','belt','holster_left','holster_right','pouch_1','pouch_2','main_hand','off_hand','arm_armor','leg_armor','eyewear','ring','wrist','full_body'];
const EQ_LAYERS = ['underwear','clothing','outer'], EQ_RARITY = ['common','uncommon','rare'];
/* State keys that describe the body. Everything else is what the body is wearing. */
const EQ_BODY = ['sex','fit','bodyFat','bicepSz','calfSz','postCurve','postSlump','postHead','postPelvis','height','figure','build','muscle','torsoLen','chestW','chestD','waistW','hipsW','shoulderW','belly','bust','glutes','headSize','neckLen','neckThk','jaw','earSize','eyeSize','noseSize','linkSides','skinKind','mhAge','mhRace','mh','pose','root', ...SIDE_KEYS.flatMap(k => [k + '_L', k + '_R'])];
const eqRead = (k, d) => { try { return JSON.parse(localStorage.getItem(STORE + k)) ?? d; } catch (e) { return d; } };
const eqWrite = (k, v) => { try { writeStore(k, v); return true; } catch (e) { toast('Browser storage is full'); return false; } };
let eqForm = eqRead('form', { bodies: 'both', id: '', name: '', slot: 'shirt', layer: 'clothing', rarity: 'common', weight: 1, stats: '', male: '', female: '' });
let eqPick = {};
/* Which parts start ticked for each slot, so choosing "shirt" picks the shirt's parts. */
const EQ_MATCH = { underwear_bottom: /^baseBottom/i, underwear_top: /^baseTop/i, shirt: /^top/i, outer_torso: /^top/i, pants: /^bottom/i, outer_legs: /^bottom/i, socks: /^sock/i, footwear: /shoe|boot|heel|lace|vamp/i, head: /head|crown|vent|adjustment/i, gloves: /glove/i, belt: /^belt/i, back: /pack/i, face: /mask|glass|goggle/i, neck: /choker|scarf|tie/i, torso_armor: /armor|vest/i };
/* A catalog item is loaded with nothing else on, so all of its parts belong to it. */
const eqTicked = k => eqPick[k] ?? (eqForm.fromCatalog || !!EQ_MATCH[eqForm.slot]?.test(k));

const eqKey = m => m.userData.spec.name + '|' + (m.userData.spec.ck || m.userData.spec.c || '');
const eqIsBody = s => /^(skin|eye|eyes|hair|brow|lash)/i.test(s.kind || '') || /^(skin|eye|hair|brow|lash|graphic$)/i.test(s.name || '');
const eqGarments = () => meshes.filter(m => !eqIsBody(m.userData.spec) && (eqForm.layer === 'underwear' || !/^base(Top|Bottom)/.test(m.userData.spec.name)));
const eqSlug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

async function eqExportBody(sex, keys) {
  const c = GAME.characters.find(x => x.id === eqForm[sex]), d = c && (c.id === GAME.active ? { state } : storedDesign(c));
  if (!d) throw new Error('Pick the ' + sex + ' base character');
  const worn = state;
  const next = Object.assign(newState(), clone(worn));
  for (const k of EQ_BODY) if (d.state[k] !== undefined) next[k] = clone(d.state[k]);
  const names = [];
  try {
    state = next; rebuild(false);
    applyPoseToBones(bones, lastRes.J, restPose(), [0, 0, 0]); resetHairMotion();
    let count = 0, tris = 0;
    /* a hat on the male body carries the hair as it sits under that hat; the game hides the base hair */
    const hatHair = next.headgear && next.headgear !== 'none' && !(typeof HW_NO_HAIR !== 'undefined' && HW_NO_HAIR.has(next.hw));
    meshes.forEach(m => {
      m.visible = keys.has(eqKey(m)) || (hatHair && /^Hair/.test(m.userData.spec.name));
      if (m.visible) { count++; tris += (m.geometry.index || m.geometry.attributes.position).count / 3; }
    });
    if (!count) throw new Error('None of the ticked parts exist on the ' + sex + ' body');
    /* only the skeleton and the ticked meshes go into the file */
    const extra = rigGroup.children.filter(o => o !== bones[0] && !meshes.includes(o)); extra.forEach(o => { o.visible = false; });
    rigGroup.position.y = 0;
    bones.forEach(b => { names.push(b.name); b.name = exportBoneName(b.name); });
    rigGroup.updateMatrixWorld(true);
    const data = await new Promise(res => new THREE.GLTFExporter().parse(rigGroup, res, { binary: true, onlyVisible: true }));
    return { data, tris: Math.round(tris) };
  } finally {
    names.forEach((n, i) => { bones[i].name = n; });
    state = worn; rebuild(false);
  }
}

async function eqSaveItem() {
  if (exporting) return;
  const id = eqSlug(eqForm.id || eqForm.name), keys = new Set(eqGarments().map(eqKey).filter(eqTicked));
  if (!id) { toast('Give the item a name'); return; }
  if (!keys.size) { toast('Put clothing on in Wardrobe, then tick its parts'); return; }
  if (!(Number(eqForm.weight) >= 0)) { toast('Weight must be a number'); return; }
  stopWardrobePreview(); exporting = true; $('app').inert = true; playing = false;
  try {
    const sexes = eqForm.bodies === 'male' || eqForm.bodies === 'female' ? [eqForm.bodies] : ['male', 'female'];
    const files = {}, triangles = {};
    for (const sex of sexes) {
      const out = await eqExportBody(sex, keys), file = id + '_' + sex[0] + '.glb';
      download(new Blob([out.data], { type: 'model/gltf-binary' }), file);
      files[sex] = file; triangles[sex] = out.tris;
    }
    const stats = Object.fromEntries(eqForm.stats.split(',').map(s => s.split('=').map(x => x.trim())).filter(p => p[0] && p[1] !== undefined && !isNaN(p[1])).map(p => [p[0], Number(p[1])]));
    const item = { id, name: eqForm.name || id, slot: eqForm.slot, layer: eqForm.layer, rarity: '', weight_lb: Number(eqForm.weight), stats,
      files, triangles };
    const items = eqRead('catalog', []).filter(x => x.id !== id); items.push(item);
    eqWrite('catalog', items); eqDownloadCatalog(items);
    toast('Saved ' + item.name + ' for ' + sexes.join(' and '));
  } catch (e) { console.error(e); toast(e.message); }
  finally { exporting = false; $('app').inert = false; renderTab(); }
}
function eqDownloadCatalog(items = eqRead('catalog', [])) {
  download(new Blob([JSON.stringify({ format: 'outer-corefall-items', v: 1, items }, null, 2)], { type: 'application/json' }), 'items.json');
}

/* Put one catalog item, and nothing else, on the body and fill in its details. */
function eqLoadCatalog(entry) {
  stopWardrobePreview();
  const wanted = entry.bodies === 'both' ? null : eqForm[entry.bodies];
  if (wanted && GAME.active !== wanted) { save(); openCharacter(wanted); }
  const next = Object.assign(newState(), clone(state));
  for (const k of Object.keys(DEFAULTS)) if (!EQ_BODY.includes(k) && !/^(hair|brow|eye(Color|Size)|skin|lip|face(Detail)|lashes)/.test(k)) next[k] = clone(DEFAULTS[k]);
  for (const k of Object.keys(next)) if (k.startsWith('g_')) next[k] = 'none';
  /* keep the base underwear on for the preview; it is left out of the exported item */
  const base = (GAME.active === eqForm.female ? EQ_BASES.female : EQ_BASES.male).state;
  if (!/^underwear/.test(entry.slot)) for (const k of ['baseTop', 'baseTopColor', 'baseBottom', 'baseBottomColor']) next[k] = base[k];
  state = Object.assign(next, entry.set); eqPick = {};
  Object.assign(eqForm, { id: '', name: entry.name, slot: entry.slot, rarity: entry.rarity, weight: entry.weight, stats: '', bodies: entry.bodies, fromCatalog: true,
    layer: /^underwear/.test(entry.slot) ? 'underwear' : /^(outer|torso|arm|leg|back)/.test(entry.slot) ? 'outer' : 'clothing' });
  eqWrite('form', eqForm);
  rebuild(false); save(); renderTab();
}
let eqCategory = '';
function eqCatalogList(body, head) {
  head('Catalog');
  const cats = [...new Set(EQ_CATALOG.map(e => e.category))];
  if (!cats.includes(eqCategory)) eqCategory = cats[0];
  const s = mkEl('select'); s.replaceChildren(...cats.map(c => new Option(c, c))); s.value = eqCategory;
  s.onchange = () => { eqCategory = s.value; renderTab(); }; body.appendChild(s);
  const saved = new Set(eqRead('catalog', []).map(x => x.id));
  for (const e of EQ_CATALOG.filter(x => x.category === eqCategory)) {
    const b = mkEl('button', 'btn'); b.disabled = e.status === 'new';
    const tag = saved.has(eqSlug(e.name)) ? 'saved' : { ready: 'ready', close: 'needs detail', new: 'not built yet' }[e.status];
    b.textContent = e.name + ' (' + e.rarity + ', ' + tag + ')';
    b.onclick = () => eqLoadCatalog(e); body.appendChild(b);
  }
}

function tabEquip(body) {
  const head = t => { const h = mkEl('div', 'h'); h.textContent = t; body.appendChild(h); };
  const field = (label, key, control) => {
    const l = mkEl('label', 'ctl'), s = mkEl('span'); s.textContent = label; l.append(s, control); body.appendChild(l);
    control.value = eqForm[key]; control.onchange = () => { eqForm[key] = control.value; eqWrite('form', eqForm); if (key === 'slot') { eqPick = {}; eqForm.fromCatalog = false; if (/^underwear/.test(eqForm.slot)) eqForm.layer = 'underwear'; else if (eqForm.layer === 'underwear') eqForm.layer = 'clothing'; } if (key === 'layer' || key === 'slot') renderTab(); };
  };
  const text = () => { const i = mkEl('input', 'txt'); i.type = 'text'; return i; };
  const pick = list => { const s = mkEl('select'); s.replaceChildren(...list.map(([v, t]) => new Option(t, v))); return s; };
  head('Base bodies');
  for (const [key, label] of [['male', 'Male base'], ['female', 'Female base']]) {
    if (!GAME.characters.some(c => c.id === eqForm[key])) eqForm[key] = GAME.characters.find(c => new RegExp('base ' + key + '$', 'i').test(c.name))?.id || '';
    field(label, key, pick([['', 'Choose'], ...GAME.characters.map(c => [c.id, c.name])]));
  }
  eqCatalogList(body, head);
  head('Item');
  field('Name', 'name', text());
  field('Slot', 'slot', pick(EQ_SLOTS.map(x => [x, x.replace(/_/g, ' ')])));
  field('Layer', 'layer', pick(EQ_LAYERS.map(x => [x, x])));
  field('Made for', 'bodies', pick([['both', 'Male and female'], ['male', 'Male only'], ['female', 'Female only']]));
  field('Rarity', 'rarity', pick(EQ_RARITY.map(x => [x, x])));
  field('Weight (lb)', 'weight', Object.assign(text(), { inputMode: 'decimal' }));
  field('Stats (like warmth=1, armor=2)', 'stats', text());
  head('Parts in this item');
  const parts = [...new Set(eqGarments().map(eqKey))];
  if (!parts.length) { const n = mkEl('div', 'note'); n.textContent = 'Nothing to save yet. Choose clothing in the Wardrobe tab.'; body.appendChild(n); }
  parts.forEach(k => {
    const l = mkEl('label', 'ctl'), c = mkEl('input'), s = mkEl('span'); c.type = 'checkbox'; c.checked = eqTicked(k);
    c.onchange = () => { eqPick[k] = c.checked; }; s.textContent = k.replace('|', ' · '); l.append(c, s); body.appendChild(l);
  });
  const save = mkEl('button', 'tb pri'); save.textContent = 'Save as equipment item'; save.onclick = eqSaveItem; body.appendChild(save);
  head('Item list (' + eqRead('catalog', []).length + ')');
  const dl = mkEl('button', 'tb'); dl.textContent = 'Download items.json'; dl.onclick = () => eqDownloadCatalog(); body.appendChild(dl);
}

/* First run: make a game holding the two saved base characters and open it. */
(() => {
  if (GAMES.some(g => g.id === 'corefall_gear')) return;
  const characters = [{ id: 'eq_base_male', name: 'Base male' }, { id: 'eq_base_female', name: 'Base female' }];
  const game = cleanGame({ ...builtInGames()[0], id: 'corefall_gear', name: 'Outer Corefall equipment', locked: false, boneNames: 'studio', characters, active: 'eq_base_male' });
  writeDesign('eq_base_male', clone(EQ_BASES.male), game);
  writeDesign('eq_base_female', clone(EQ_BASES.female), game);
  GAMES.push(game); writeStore('games', GAMES); writeStore('activeGame', game.id); location.reload();
})();
