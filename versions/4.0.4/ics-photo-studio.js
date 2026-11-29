/* Photo Studio: com.android.gallery3d.photoeditor.PhotoEditor in the IMM76I GalleryGoogle.apk, opened by Edit on a
   picture (photo.xml and operation.xml's action_edit).
   - photoeditor_main.xml: the PhotoView with the picture fitted on black; over it the translucent ActionBar
     (photoeditor_actionbar.xml: the back arrow and the Gallery icon, "Edit"; Undo, Redo, and SAVE that a ViewSwitcher
     turns into Share once the picture is saved) and the EffectsBar at the bottom: the EffectsMenu's four toggles in
     photoeditor_effects_menu.xml's order (Exposure, Artistic, Color, Fix; photoeditor_tab_selected_holo under the open
     one), above it the open toggle's effects (photoeditor_effects_*.xml, 72dp icons with 100dp labels on #67000000) or
     the active effect's tool panel (photoeditor_effect_tool_panel.xml: #67000000, 10dp padding, the label and the
     tool: a 290 x 27dp ScaleSeekBar on its photoeditor_scale_seekbar_* track, the ColorSeekBar, or a view over the
     photo for Crop, Red Eye, Straighten, Rotate, Flip and Doodle, whose tooltips are toasted when they start).
   - FilterStack: every effect pushes one filter, its tool changes the top one; Undo pops it, Redo pushes it back. The
     effects that take no tool (B&W, Sepia, Negative, Duo-tone #004488 / #ffff00, Cross-process, Posterize, Lomo,
     Documentary) are applied as they are tapped. The scale effects start at 0.5 (Auto-fix, Face Glow, Face Tan,
     Vignette, Film Grain, Fisheye, Sharpen) or at their picker's rest; Rotate snaps to 90 degrees, Flip to 180.
   - SAVE (SaveCopyTask): the spinner, a copy beside the original and the photo_saved toast; Back with edits that are
     not saved asks save_photo with Yes (save), No (leave) and Cancel (YesNoCancelDialogBuilder).
   The image runs these effects on the GPU (android.media.effect); here each is an SVG filter that comes close. */
(() => {
  'use strict';
  const e = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const S = (key, lang) => { const row = window.StockStrings?.photoeditor?.[key]; return row ? AndroidStrings.pick(row, lang, key) : key; };
  // [effect, label, tool, start value, tooltip]: the four layouts' actions in order.
  const TABS = {
    exposure: [['filllight', 'Fill Light', 'light', 0], ['highlight', 'Highlights', 'light', 0], ['shadow', 'Shadows', 'shadow', 0], ['autofix', 'Auto-fix', 'generic', .5]],
    artistic: [['crossprocess', 'Cross-process'], ['posterize', 'Posterize'], ['lomoish', 'Lomo'], ['documentary', 'Documentary'], ['vignette', 'Vignette', 'generic', .5], ['grain', 'Film Grain', 'generic', .5], ['fisheye', 'Fisheye', 'generic', .5]],
    color: [['temperature', 'Warmth', 'color', .5], ['saturation', 'Saturation', 'color', .5], ['grayscale', 'B&W'], ['sepia', 'Sepia'], ['negative', 'Negative'], ['tint', 'Tint', 'hue', 0], ['duotone', 'Duo-tone'], ['doodle', 'Doodle', 'doodle', 0, 'Draw on photo to doodle']],
    fix: [['crop', 'Crop', 'crop', 0, 'Drag markers to crop photo'], ['redeye', 'Red Eye', 'touch', 0, 'Tap to remove red eyes'], ['facelift', 'Face Glow', 'generic', .5], ['facetan', 'Face Tan', 'generic', .5], ['straighten', 'Straighten', 'straighten', 0, 'Drag photo to straighten it'], ['rotate', 'Rotate', 'rotate', 0, 'Drag photo to rotate it'], ['flip', 'Flip', 'flip', 0, 'Drag photo to flip it'], ['sharpen', 'Sharpen', 'generic', .5]]
  };
  const MENU = ['exposure', 'artistic', 'color', 'fix'];
  const EFFECTS = Object.fromEntries(Object.values(TABS).flat().map(([id, label, tool, value, tip]) => [id, {id, label, tool, value, tip}]));
  // ColorSeekBar: the hues across the bar.
  const HUES = ['#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff', '#ff0000'];
  const hueColor = v => { const n = Math.max(0, Math.min(1, Number(v) || 0)) * 6, i = Math.min(5, Math.floor(n)), f = n - i, a = HUES[i], b = HUES[i + 1], ch = (x, k) => parseInt(x.slice(1 + k * 2, 3 + k * 2), 16); return '#' + [0, 1, 2].map(k => Math.round(ch(a, k) + (ch(b, k) - ch(a, k)) * f).toString(16).padStart(2, '0')).join(''); };
  const rgb = hex => [0, 1, 2].map(k => parseInt(String(hex).slice(1 + k * 2, 3 + k * 2), 16) / 255);
  const n4 = v => Number(Number(v).toFixed(4));

  /* The filters (FilterStack's effects), one SVG filter step each. */
  const channels = attrs => ['R', 'G', 'B'].map(c => `<feFunc${c} ${attrs}/>`).join('');
  const transfer = attrs => `<feComponentTransfer>${channels(attrs)}</feComponentTransfer>`;
  const matrix = values => `<feColorMatrix type="matrix" values="${values}"/>`;
  const saturate = v => `<feColorMatrix type="saturate" values="${n4(v)}"/>`;
  const contrast = v => transfer(`type="linear" slope="${n4(v)}" intercept="${n4(.5 - v / 2)}"`);
  const LUMA = '.299 .587 .114 0 0';
  const grainStep = (s, w, h) => `<feTurbulence type="fractalNoise" baseFrequency="${n4(900 / Math.max(w, h))}" numOctaves="2" seed="7" result="noise"/><feColorMatrix in="noise" type="saturate" values="0" result="mono"/><feComposite in="mono" in2="SourceGraphic" operator="arithmetic" k1="0" k2="${n4(.45 * s)}" k3="1" k4="${n4(-.225 * s)}" result="grain"/>`;
  const FILTERS = {
    autofix: s => contrast(1 + .3 * s) + saturate(1 + .3 * s),
    filllight: s => transfer(`type="gamma" amplitude="1" exponent="${n4(1 - .55 * s)}" offset="0"`),
    highlight: s => transfer(`type="table" tableValues="0 .5 ${n4(1 - .35 * s)}"`),
    shadow: s => transfer(`type="gamma" amplitude="1" exponent="${n4(1 + .9 * s)}" offset="0"`),
    temperature: s => { const k = (s - .5) * .5; return matrix(`${n4(1 + k)} 0 0 0 0 0 1 0 0 0 0 0 ${n4(1 - k)} 0 0 0 0 0 1 0`); },
    saturation: s => saturate(2 * s),
    grayscale: () => saturate(0),
    sepia: () => matrix('.393 .769 .189 0 0 .349 .686 .168 0 0 .272 .534 .131 0 0 0 0 0 1 0'),
    negative: () => transfer('type="table" tableValues="1 0"'),
    tint: (s, op) => { const [r, g, b] = rgb(op.color || hueColor(s)), row = (c, own) => [.299, .587, .114].map((l, i) => n4((i === own ? .5 : 0) + .5 * c * l)).join(' ') + ' 0 0'; return matrix(`${row(r, 0)} ${row(g, 1)} ${row(b, 2)} 0 0 0 1 0`); },
    duotone: () => matrix(`${LUMA} ${LUMA} ${LUMA} 0 0 0 1 0`) + `<feComponentTransfer><feFuncR type="table" tableValues="0 1"/><feFuncG type="table" tableValues="${n4(0x44 / 255)} 1"/><feFuncB type="table" tableValues="${n4(0x88 / 255)} 0"/></feComponentTransfer>`,
    crossprocess: () => matrix('1.12 0 0 0 -.04 0 1.06 0 0 0 0 0 .72 0 .12 0 0 0 1 0') + contrast(1.15),
    posterize: () => transfer('type="discrete" tableValues="0 .25 .5 .75 1"'),
    lomoish: () => contrast(1.35) + saturate(1.3),
    documentary: (s, op, w, h) => saturate(.12) + contrast(1.12) + grainStep(.5, w, h),
    grain: (s, op, w, h) => grainStep(s, w, h),
    sharpen: s => { const k = n4(.6 * s); return `<feConvolveMatrix order="3" preserveAlpha="true" edgeMode="duplicate" kernelMatrix="0 ${-k} 0 ${-k} ${n4(1 + 4 * k)} ${-k} 0 ${-k} 0"/>`; },
    facelift: s => `<feGaussianBlur stdDeviation="6" result="soft"/><feComposite in="soft" in2="SourceGraphic" operator="arithmetic" k1="0" k2="${n4(.4 * s)}" k3="${n4(1 - .3 * s)}" k4="${n4(.03 * s)}"/>`,
    facetan: s => matrix(`${n4(1 + .1 * s)} 0 0 0 0 0 1 0 0 0 0 0 ${n4(1 - .14 * s)} 0 0 0 0 0 1 0`)
  };
  // The darkened corners of Vignette, Lomo and Documentary.
  const VIGNETTE = {vignette: s => .85 * s, lomoish: () => .7, documentary: () => .55};

  /* An edited picture: the source drawn through the stack, frame by frame (Crop, Rotate, Straighten and Fisheye change
     or fill the frame; Doodle draws over it). Returns the SVG text and its size. */
  function build(src, width, height, ops) {
    let w = width, h = height, body = `<image href="${e(src)}" width="${w}" height="${h}" preserveAspectRatio="none"/>`, defs = '';
    ops.forEach((op, i) => {
      const s = Number(op.value ?? .5);
      if (op.effect === 'crop' && op.crop) { const c = op.crop, nw = n4(w * c.w), nh = n4(h * c.h); body = `<svg width="${nw}" height="${nh}" viewBox="${n4(w * c.x)} ${n4(h * c.y)} ${nw} ${nh}" preserveAspectRatio="none">${body}</svg>`; w = nw; h = nh; return; }
      if (op.effect === 'rotate') { const d = ((Math.round(s / 90) * 90 % 360) + 360) % 360; if (!d) return; const nw = d % 180 ? h : w, nh = d % 180 ? w : h; body = `<g transform="translate(${nw / 2} ${nh / 2}) rotate(${d}) translate(${-w / 2} ${-h / 2})">${body}</g>`; w = nw; h = nh; return; }
      if (op.effect === 'flip') { if (!op.flipX && !op.flipY) return; body = `<g transform="translate(${op.flipX ? w : 0} ${op.flipY ? h : 0}) scale(${op.flipX ? -1 : 1} ${op.flipY ? -1 : 1})">${body}</g>`; return; }
      if (op.effect === 'straighten' || op.effect === 'fisheye') {
        const a = Math.abs(op.effect === 'straighten' ? s : 0) * Math.PI / 180, scale = op.effect === 'fisheye' ? 1 + .3 * s : Math.max(Math.cos(a) + Math.sin(a) * h / w, Math.cos(a) + Math.sin(a) * w / h);
        if (op.effect === 'straighten' && !s) return;
        body = `<svg width="${w}" height="${h}"><g transform="translate(${w / 2} ${h / 2}) rotate(${op.effect === 'straighten' ? n4(s) : 0}) scale(${n4(scale)}) translate(${-w / 2} ${-h / 2})">${body}</g></svg>`;
        if (op.effect === 'fisheye') { defs += `<radialGradient id="fe${i}" r=".72"><stop offset=".55" stop-opacity="0"/><stop offset="1" stop-opacity="${n4(.4 * s)}"/></radialGradient>`; body = `<g>${body}<rect width="${w}" height="${h}" fill="url(#fe${i})"/></g>`; }
        return;
      }
      if (op.effect === 'doodle') { const width_ = n4(Math.max(w, h) * .012); body = `<g>${body}${(op.paths || []).map(p => `<path d="${p.points.map(([x, y], k) => `${k ? 'L' : 'M'}${n4(x * w)} ${n4(y * h)}`).join('')}" fill="none" stroke="${e(p.color)}" stroke-width="${width_}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g>`; return; }
      const step = FILTERS[op.effect]?.(s, op, w, h);
      if (step) { defs += `<filter id="f${i}" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB">${step}</filter>`; body = `<g filter="url(#f${i})">${body}</g>`; }
      if (VIGNETTE[op.effect]) { defs += `<radialGradient id="v${i}" r=".75"><stop offset=".4" stop-opacity="0"/><stop offset="1" stop-opacity="${n4(VIGNETTE[op.effect](s))}"/></radialGradient>`; body = `<g>${body}<rect width="${w}" height="${h}" fill="url(#v${i})"/></g>`; }
    });
    return {w, h, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${n4(w)}" height="${n4(h)}" viewBox="0 0 ${n4(w)} ${n4(h)}"><defs>${defs}</defs>${body}</svg>`};
  }
  // A saved copy keeps its source and the stack; the Gallery's own Rotate turns the copy after the stack.
  const copyOps = photo => [...(photo.edits || []), ...(photo.rotation ? [{effect: 'rotate', value: photo.rotation}] : [])];
  function image(photo, sourceImage, sourceSize) { const [w, h] = sourceSize(photo.source); return 'data:image/svg+xml,' + encodeURIComponent(build(sourceImage(photo.source), w, h, copyOps(photo)).svg); }
  function size(photo, sourceSize) { const [w, h] = sourceSize(photo.source), r = build('', w, h, copyOps(photo).filter(op => ['crop', 'rotate'].includes(op.effect))); return [Math.round(r.w), Math.round(r.h)]; }
  // The picture as the editor shows it: the original through the stack (an active Crop shows the whole frame under
  // its markers).
  function draft(data, edit, upto = edit.stack.length) {
    const photo = data.photos.find(p => p.id === edit.photoId); if (!photo) return '';
    const [w, h] = ICSMedia.size(photo);
    return build(ICSMedia.image(photo), w, h, edit.stack.slice(0, upto));
  }
  const draftUrl = d => 'data:image/svg+xml,' + encodeURIComponent(d.svg);

  function start(photo) { return {photoId: photo.id, stack: [], redo: [], tab: '', active: false, dirty: false, savedId: null, confirm: false}; }
  const top = edit => edit.active ? edit.stack.at(-1) : null;

  function page(data, ui, lang) {
    const edit = ui.photoEdit, op = top(edit), fx = op && EFFECTS[op.effect];
    const cropping = op?.effect === 'crop', d = draft(data, edit, cropping ? edit.stack.length - 1 : edit.stack.length), pct = v => `${n4(v * 100)}%`;
    const photo = `<div class="pe-photo" data-pe-photo><div class="pe-frame${fx ? ' pe-' + fx.tool : ''}" data-pe-frame${cropping ? ' data-crop-frame' : ''} style="--ar:${n4(d.w / d.h)}"><img src="${draftUrl(d)}" alt="" draggable="false">${cropping ? `<div class="gallery-crop-hl" data-crop-hl style="left:${pct(op.crop.x)};top:${pct(op.crop.y)};width:${pct(op.crop.w)};height:${pct(op.crop.h)}"><i class="l"></i><i class="r"></i><i class="t"></i><i class="b"></i></div>` : ''}${fx?.tool === 'straighten' ? '<i class="pe-grid"></i>' : ''}${fx?.tool === 'doodle' ? '<svg class="pe-ink" data-pe-ink viewBox="0 0 1 1" preserveAspectRatio="none"></svg>' : ''}</div></div>`;
    const canUndo = edit.stack.length > 0, canRedo = edit.redo.length > 0, share = !edit.dirty && edit.savedId;
    const bar = `<header class="pe-bar"><button class="pe-back" data-action="pe-back" aria-label="${e(S('Edit', lang))}"><img class="pe-arrow" src="assets/ic_ab_back_holo_dark.png" alt=""><img class="pe-icon" src="assets/gallery.png" alt=""><span data-no-translate>${e(S('Edit', lang))}</span></button><span class="pe-fill"></span><button class="pe-act" data-action="pe-undo" aria-label="Undo"${canUndo ? '' : ' disabled'}><img src="assets/gallery-photoeditor_undo.png" alt=""></button><button class="pe-act" data-action="pe-redo" aria-label="Redo"${canRedo ? '' : ' disabled'}><img src="assets/gallery-photoeditor_redo.png" alt=""></button>${share ? `<button class="pe-act pe-share" data-action="pe-share" aria-label="${e(S('Share', lang))}"><img src="assets/gallery-ic_menu_share_holo_light.png" alt=""></button>` : `<button class="pe-save" data-action="pe-save" data-no-translate${edit.dirty ? '' : ' disabled'}>${e(S('SAVE', lang))}</button>`}</header>`;
    let panel = '';
    if (fx) {
      const tool = ['light', 'shadow', 'generic', 'color'].includes(fx.tool) ? `<input class="pe-seek pe-seek-${fx.tool}" type="range" min="0" max="100" value="${Math.round((op.value ?? 0) * 100)}" data-pe-seek aria-label="${e(S(fx.label, lang))}">`
        : ['hue', 'doodle'].includes(fx.tool) ? `<input class="pe-seek pe-seek-hue" type="range" min="0" max="100" value="${Math.round((op.hue ?? 0) * 100)}" data-pe-hue aria-label="${e(S(fx.label, lang))}">` : '';
      panel = `<div class="pe-panel"><span class="pe-label" data-no-translate>${e(S(fx.label, lang))}</span>${tool}</div>`;
    } else if (edit.tab) {
      panel = `<div class="pe-gallery"><div class="pe-effects">${TABS[edit.tab].map(([id, label]) => `<button class="pe-effect" data-action="pe-effect" data-id="${id}"><img src="assets/gallery-photoeditor_effect_${id}.png" alt=""><span data-no-translate>${e(S(label, lang))}</span></button>`).join('')}</div></div>`;
    }
    const menu = `<div class="pe-menu"><div class="pe-toggles">${MENU.map(id => `<button class="pe-toggle${edit.tab === id ? ' on' : ''}" data-action="pe-tab" data-id="${id}" aria-pressed="${edit.tab === id}" aria-label="${id}"><img src="assets/gallery-photoeditor_${id}.png" alt=""></button>`).join('')}</div></div>`;
    const confirm = edit.confirm ? `<div class="settings-dialog-scrim" data-action="pe-confirm" data-id="cancel"></div><div class="settings-dialog pe-confirm" role="dialog" aria-label="${e(S('Save edited photo?', lang))}" data-no-translate><p>${e(S('Save edited photo?', lang))}</p><div class="settings-dialog-actions"><button data-action="pe-confirm" data-id="cancel">${e(S('Cancel', lang))}</button><button data-action="pe-confirm" data-id="no">${e(S('No', lang))}</button><button data-action="pe-confirm" data-id="yes">${e(S('Yes', lang))}</button></div></div>` : '';
    const spinner = edit.saving ? `<div class="ga-scrim"></div><div class="pe-spinner" role="progressbar"><span class="ga-spinner" aria-hidden="true"><img src="assets/ga-spinner_48_outer_holo.png" alt=""><img src="assets/ga-spinner_48_inner_holo.png" alt=""></span></div>` : '';
    return `<div class="app-view gallery-app pe" data-pe>${photo}${bar}<div class="pe-effects-bar">${panel}${menu}</div>${confirm}${spinner}</div>`;
  }

  /* EffectsBar.exit: the active effect ends (one that changed nothing leaves no filter) and the open toggle closes. */
  function exitEffect(edit) {
    const op = top(edit);
    if (op && ((op.effect === 'rotate' && !(Math.round((op.value || 0) / 90) % 4)) || (op.effect === 'flip' && !op.flipX && !op.flipY) || (op.effect === 'straighten' && !op.value) || (op.effect === 'doodle' && !op.paths?.length) || (op.effect === 'redeye' && !op.points?.length))) {
      edit.stack.pop(); if (!edit.stack.length && !edit.savedId) edit.dirty = false;
    }
    const was = !!edit.active || !!edit.tab;
    edit.active = false; edit.tab = '';
    return was;
  }
  function push(edit, op) { edit.stack.push(op); edit.redo = []; edit.dirty = true; }

  function saveCopy(c) {
    const {ui, data, save, render, toast} = c, edit = ui.photoEdit, photo = data.photos.find(p => p.id === edit?.photoId);
    if (!photo || !edit.dirty) return;
    exitEffect(edit); edit.saving = true; render();
    setTimeout(() => {
      if (ui.photoEdit !== edit) return;
      const now = new Date(), pad = n => String(n).padStart(2, '0');
      const name = `IMG_${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
      const album = photo.album || (photo.id <= 4 ? 'pictures' : 'camera');
      const source = c.clone(photo), copy = {id: Date.now(), name, album, created: now.getTime(), colors: photo.colors, source, edits: c.clone(edit.stack)};
      delete source.rotation; if (photo.rotation) copy.edits.unshift({effect: 'rotate', value: photo.rotation});
      data.photos.unshift(copy); save();
      edit.savedId = copy.id; edit.dirty = false; edit.saving = false; render();
      toast(AndroidStrings.format(S('Photo saved to %s album', c.lang), c.t(album === 'camera' ? 'Camera' : 'Pictures')));
    }, 600);
  }
  function leave(c) { const {ui, render} = c; ui.photoEdit = null; render(); }

  // ActionBar's back: an active effect or an open toggle closes first; edits that are not saved ask first.
  function back(c) {
    const {ui, render} = c, edit = ui.photoEdit; if (!edit) return false;
    if (edit.saving) return true;
    if (edit.confirm) { edit.confirm = false; render(); return true; }
    if (exitEffect(edit)) { render(); return true; }
    if (edit.dirty) { edit.confirm = true; render(); return true; }
    leave(c); return true;
  }

  /* The tools on the photo: Crop's markers (CropImage's drag), Rotate (a drag around the centre, snapped to 90 degrees),
     Straighten (within 45 degrees), Flip (a drag across, snapped to 180 degrees), Doodle (strokes in the colour
     picked), Red Eye (taps). */
  function drag(event, c) {
    const {ui} = c, edit = ui.photoEdit, op = edit && top(edit), fx = op && EFFECTS[op.effect];
    const frame = event.target.closest?.('[data-pe-frame]');
    if (!fx || !frame || edit.confirm || edit.saving) return false;
    if (fx.tool === 'crop') return ICSMedia.cropDrag(event, frame, op.crop, () => {});
    const box = frame.getBoundingClientRect(), img = frame.querySelector('img'); if (!box.width) return false;
    const cx = box.left + box.width / 2, cy = box.top + box.height / 2, angle = ev => Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180 / Math.PI;
    const a0 = angle(event), x0 = event.clientX, y0 = event.clientY;
    let move = () => {}, up = () => {};
    if (fx.tool === 'rotate') {
      const base = op.value || 0;
      move = ev => { img.style.transform = `rotate(${angle(ev) - a0}deg)`; };
      up = ev => { op.value = base + Math.round((angle(ev) - a0) / 90) * 90; };
    } else if (fx.tool === 'straighten') {
      const base = op.value || 0, clamp = v => Math.max(-45, Math.min(45, v));
      move = ev => { img.style.transform = `rotate(${clamp(base + angle(ev) - a0) - base}deg)`; };
      up = ev => { op.value = n4(clamp(base + angle(ev) - a0)); };
    } else if (fx.tool === 'flip') {
      move = ev => { const dx = (ev.clientX - x0) / box.width, dy = (ev.clientY - y0) / box.height; img.style.transform = Math.abs(dx) >= Math.abs(dy) ? `scaleX(${n4(Math.cos(Math.min(1, Math.abs(dx)) * Math.PI))})` : `scaleY(${n4(Math.cos(Math.min(1, Math.abs(dy)) * Math.PI))})`; };
      up = ev => { const dx = (ev.clientX - x0) / box.width, dy = (ev.clientY - y0) / box.height; if (Math.max(Math.abs(dx), Math.abs(dy)) < .5) return; if (Math.abs(dx) >= Math.abs(dy)) op.flipX = !op.flipX; else op.flipY = !op.flipY; };
    } else if (fx.tool === 'doodle') {
      const ink = frame.querySelector('[data-pe-ink]'), points = [], at = ev => [n4(Math.max(0, Math.min(1, (ev.clientX - box.left) / box.width))), n4(Math.max(0, Math.min(1, (ev.clientY - box.top) / box.height)))];
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'), color = hueColor(op.hue || 0);
      path.setAttribute('fill', 'none'); path.setAttribute('stroke', color); path.setAttribute('stroke-width', '.012'); path.setAttribute('stroke-linecap', 'round'); path.setAttribute('stroke-linejoin', 'round'); path.setAttribute('vector-effect', 'non-scaling-stroke');
      ink?.append(path);
      const add = ev => { points.push(at(ev)); path.setAttribute('d', points.map(([x, y], k) => `${k ? 'L' : 'M'}${x} ${y}`).join('')); };
      add(event); move = add;
      up = () => { if (points.length) (op.paths ||= []).push({color, points: points.length > 1 ? points : [points[0], points[0]]}); };
    } else if (fx.tool === 'touch') {
      up = ev => { (op.points ||= []).push([n4((ev.clientX - box.left) / box.width), n4((ev.clientY - box.top) / box.height)]); };
    } else return false;
    const onMove = ev => move(ev);
    const onUp = ev => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp); up(ev); c.render(); };
    window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onUp);
    return true;
  }

  ICS.register('photostudio', {
    init(c) {
      c.screen.addEventListener('pointerdown', event => {
        const {ui} = c;
        if (ui.view !== 'gallery' || !ui.photoEdit || ui.overlay || (event.pointerType === 'mouse' && event.button !== 0)) return;
        if (event.target.closest('button,input')) return;
        if (drag(event, c)) { event.stopPropagation(); event.preventDefault(); }
      }, true);
    },
    // The seek bars change the top filter; the picture is redrawn as they move.
    input(event, c) {
      const {ui, data, viewport} = c, edit = ui.photoEdit, op = edit && top(edit), el = event.target;
      if (!op || !el.closest?.('[data-pe-seek],[data-pe-hue]')) return false;
      const v = Number(el.value) / 100;
      if (el.matches('[data-pe-seek]')) op.value = v; else { op.hue = v; if (op.effect === 'tint') op.color = hueColor(v); }
      const img = viewport.querySelector('[data-pe-frame] img'); if (img && op.effect !== 'doodle') img.src = draftUrl(draft(data, edit));
      return true;
    },
    action(action, button, c) {
      const {ui, data, render, toast, renderOverlay} = c, {id} = button.dataset, edit = ui.photoEdit;
      if (action === 'gallery-edit') {
        const photo = data.photos.find(p => p.id === Number(id ?? ui.selectedPhoto)) || data.photos.find(p => p.id === ui.selectedPhoto);
        if (!photo || photo.video) return true;
        ui.overlay = ''; renderOverlay(); ui.selectedPhoto = photo.id; ui.sub = 'photo'; ui.photoEdit = start(photo); render(); return true;
      }
      if (!action.startsWith('pe-') || !edit) return false;
      switch (action) {
        case 'pe-back': back(c); break;
        // EffectsMenu: a toggle opens its effects; the open one closes them (an active effect ends first).
        case 'pe-tab': { const open = edit.tab === id; exitEffect(edit); edit.tab = open ? '' : id; render(); break; }
        case 'pe-effect': {
          const fx = EFFECTS[id]; if (!fx) break;
          const op = {effect: id};
          if (fx.tool && !['crop', 'rotate', 'flip', 'straighten', 'touch'].includes(fx.tool)) op.value = fx.value;
          if (fx.tool === 'crop') op.crop = {x: .2, y: .2, w: .6, h: .6};
          if (['rotate', 'straighten'].includes(fx.tool)) op.value = 0;
          if (fx.tool === 'hue' || fx.tool === 'doodle') { op.hue = 0; if (id === 'tint') op.color = hueColor(0); }
          push(edit, op);
          edit.active = !!fx.tool;
          if (!fx.tool) edit.tab = '';
          render();
          if (fx.tip) toast(S(fx.tip, c.lang));
          break;
        }
        // Undo and Redo end the active effect first.
        case 'pe-undo': exitEffect(edit); if (edit.stack.length) { edit.redo.push(edit.stack.pop()); edit.dirty = true; } render(); break;
        case 'pe-redo': exitEffect(edit); if (edit.redo.length) { edit.stack.push(edit.redo.pop()); edit.dirty = true; } render(); break;
        case 'pe-save': saveCopy(c); break;
        // Share sends the saved copy (ACTION_SEND).
        case 'pe-share': if (edit.savedId) { ui.selectedPhoto = edit.savedId; ui.overlay = 'gallery-share'; renderOverlay(); } break;
        case 'pe-confirm': edit.confirm = false; if (id === 'yes') saveCopy(c); else if (id === 'no') leave(c); else render(); break;
        default: return false;
      }
      return true;
    }
  });
  window.ICSPhotoStudio = {page, back, image, size, EFFECTS, TABS};
})();
