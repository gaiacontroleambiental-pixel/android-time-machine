/* Android 4.0.4 Messaging attachments (Mms.apk of the Galaxy Nexus IMM76I image; docs/plans/4.0.4-catch-up.md): the
   Attach sources, Play in the audio editor, and the slideshow screens, as 4.3's jb-mms-attach.js has them (the ICS Mms
   has the same AttachmentEditor, SlideshowActivity, SlideshowEditActivity and SlideEditorActivity, with its own art).
   - Capture picture / Capture video open the Camera (IMAGE_CAPTURE, VIDEO_CAPTURE) and come back with what it takes;
     Videos picks one of the phone's videos (GET_CONTENT video/*); Audio is the ringtone picker over every sound of the
     image (MessageUtils.selectAudio: no Default, no Silent, "Select audio"); Slideshow opens the slideshow editor.
     Pictures and Record audio keep their own paths (the photo list, Sound Recorder).
   - AttachmentEditor (image_ / video_ / audio_ / slideshow_attachment_view.xml on attachment_editor_bg): the media with
     View / Play, Replace, Remove (100 x 45 dp buttonStyleSmall, 8 dp in from the right); a slideshow shows its first
     slide in the 240 x 180 dp picture_frame with mms_play_btn and Edit / Send / Remove. With a slideshow the compose
     bar is hidden (drawBottomPanel): the text lives in the slides.
   - View / Play and a message's play button open SlideshowActivity (each slide for its duration, its text on top or at
     the bottom, the sound with playing_audio_info's ic_mms_music and name).
   - SlideshowEditActivity "Edit slideshow" (slideshow_edit_item.xml: ic_attach_slideshow_holo_light 60 dp, "Slide n",
     the text and the duration) and SlideEditorActivity "Part n/N" (edit_slide_activity.xml: the slide in picture_frame
     on editbox_background, ic_maps_back / _next, Preview, Replace picture, Remove slide, the text and Done) with their
     action bar overflow menus (Add slide, Discard slideshow; Preview, Remove text / picture / music / video, Add
     picture / Capture picture / music / video, Add slide, Duration, Layout) and the duration and layout lists.
   Attachments: a picture or video is the item itself (a video has video: true), a sound {kind: 'audio', name, album,
   artist, file?}, a slideshow {kind: 'slideshow', slides: [{image | video, audio, text, duration}], layout}. */
(() => {
  'use strict';
  const e = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const M = key => window.MmsStrings?.t(key) ?? key;
  const DURATION = 5, MAX_SLIDES = 10;
  const kindOf = a => !a ? '' : a.kind || (a.video ? 'video' : 'image');
  const picture = p => p ? window.ICSMedia?.art(p) || '' : '';
  const soundCat = file => Object.keys(window.SystemSounds?.SOUNDS || {}).find(cat => window.SystemSounds.SOUNDS[cat][file]);
  const soundTitle = file => window.SystemSounds?.SOUNDS?.[soundCat(file)]?.[file]?.[0] || file;
  const slidesOf = a => kindOf(a) === 'slideshow' ? a.slides : a ? [kindOf(a) === 'audio' ? {audio: a, text: '', duration: DURATION} : {[kindOf(a)]: a, text: '', duration: DURATION}] : [];
  const secs = n => AndroidStrings.format(M(n === 1 ? '%s sec' : '%s secs'), n);
  const top = ui => (ui.icsmaScreen || []).at(-1);
  const slides = ctx => ctx.draftOf()?.attachment?.slides || [];

  // ---------- The compose screen ----------
  const small = (action, label, id = '') => `<button type="button" class="icsma-btn" data-action="${action}"${id ? ` data-id="${e(id)}"` : ''}>${e(label)}</button>`;
  const three = first => `<span class="icsma-btns">${small('icsma-view', M(first))}${small('icsma-replace', M('Replace'))}${small('mms-remove-attachment', M('Remove'))}</span>`;
  function editor(draft) {
    const a = draft?.attachment, kind = kindOf(a); if (!kind) return '';
    if (kind === 'image') return `<div class="icsma icsma-image"><span class="icsma-media">${picture(a)}</span>${three('View')}</div>`;
    if (kind === 'video') return `<div class="icsma icsma-video"><span class="icsma-media">${picture(a)}<img class="icsma-overlay" src="assets/mms-ic_gallery_video_overlay.png" alt=""></span>${three('View')}</div>`;
    if (kind === 'audio') return `<div class="icsma icsma-audio"><span class="icsma-sound"><img src="assets/mms-ic_attach_capture_audio_holo_light.png" alt=""><b>${e(a.name)}</b>${a.album ? `<small>${e(a.album)}</small>` : ''}${a.artist ? `<small>${e(a.artist)}</small>` : ''}</span>${three('Play')}</div>`;
    const s = a.slides[0] || {};
    return `<div class="icsma icsma-show"><span class="icsma-showbox"><span class="icsma-frame"><span class="icsma-framebody${a.layout === 'top' ? ' top' : ''}"><span class="icsma-framepic">${picture(s.image || s.video)}</span>${s.text ? `<span class="icsma-frametext">${e(s.text)}</span>` : ''}</span><button type="button" class="icsma-play" data-action="icsma-view" aria-label="${e(M('Play'))}"><img src="assets/mms-mms_play_btn.png" alt=""></button></span></span><span class="icsma-btns">${small('icsma-edit', M('Edit'))}${small('mms-send-now', M('Send'))}${small('mms-remove-attachment', M('Remove'))}</span></div>`;
  }
  // A message's attachment: the picture (with mms_play_btn over a video or a slideshow), a sound's icon and name.
  function row(m) {
    const a = m.attachment, kind = kindOf(a); if (!kind || kind === 'image') return '';
    if (kind === 'audio') return `<span class="icsma-row icsma-rowaudio"><span class="mms-audio"><img src="assets/mms-ic_attach_capture_audio_holo_light.png" alt=""><span>${e(a.name)}</span></span><span class="icsma-play" data-action="icsma-rowplay" data-id="${e(m.id)}" role="button" aria-label="${e(M('Play'))}"><img src="assets/mms-mms_play_btn.png" alt=""></span></span>`;
    const first = kind === 'slideshow' ? a.slides[0] || {} : {[kind]: a}, shot = first.image || first.video;
    return `<span class="icsma-row">${shot ? `<span class="mms-photo media-attachment">${picture(shot)}</span>` : '<img class="icsma-rowicon" src="assets/mms-ic_mms_music.png" alt="">'}<span class="icsma-play" data-action="icsma-rowplay" data-id="${e(m.id)}" role="button" aria-label="${e(M('Play'))}"><img src="assets/mms-mms_play_btn.png" alt=""></span></span>`;
  }

  // ---------- Screens over the compose screen (ui.icsmaScreen) ----------
  const bar = (title, menu) => `<header class="mms-header icsma-bar"><button class="mms-up" data-action="back" aria-label="Back"><span>‹</span><img src="assets/messaging.png" alt=""></button><div class="mms-title"><h2>${e(title)}</h2></div>${menu ? '<button data-action="icsma-menu" aria-label="More options"><img src="assets/ic_menu_overflow.png" alt=""></button>' : ''}</header>`;
  function screen(ctx) {
    const id = top(ctx.ui); if (!id) return '';
    if (id === 'show') {
      const sh = ctx.ui.icsmaShow, s = sh?.slides[sh.at]; if (!s) return '';
      const media = s.image || s.video ? picture(s.image || s.video) : s.audio ? `<span class="icsma-playing"><img src="assets/mms-ic_mms_music.png" alt=""><span>${e(s.audio.name)}</span></span>` : '';
      return `<div class="app-view icsma-slideshow${sh.layout === 'top' ? ' top' : ''}" data-no-translate><div class="icsma-slidemedia">${media}</div>${s.text ? `<div class="icsma-slidetext">${e(s.text)}</div>` : ''}</div>`;
    }
    if (id === 'slides') {
      const rows = slides(ctx).map((s, i) => `<button type="button" class="icsma-srow" data-action="icsma-open-slide" data-id="${i}">${s.image || s.video ? `<span class="icsma-sthumb">${picture(s.image || s.video)}</span>` : '<img class="icsma-sthumb icon" src="assets/mms-ic_attach_slideshow_holo_light.png" alt="">'}<span class="icsma-stext"><b>${e(AndroidStrings.format(M('Slide %s'), i + 1))}</b><span class="icsma-sline">${s.text ? `<span class="icsma-sprev">${e(s.text)}</span>` : ''}${s.audio ? `<span class="icsma-sprev">${e(s.audio.name)}</span>` : ''}<span class="icsma-sdur">${e(secs(s.duration))}</span></span></span></button>`).join('');
      return `<div class="app-view mms-app icsma-slides" data-no-translate>${bar(M('Edit slideshow'), true)}<div class="icsma-slist">${rows}<button type="button" class="icsma-srow" data-action="icsma-add-slide"><img class="icsma-sthumb icon" src="assets/mms-ic_attach_slideshow_holo_light.png" alt=""><span class="icsma-stext"><b>${e(M('Add slide'))}</b><span class="icsma-sline"><span class="icsma-sprev">${e(M('Select to create new slide.'))}</span></span></span></button></div></div>`;
    }
    if (id === 'slide') {
      const list = slides(ctx), i = ctx.ui.icsmaSlide ?? 0, s = list[i]; if (!s) return '';
      const btn = (action, inner, on = true) => `<button type="button" class="icsma-small" data-action="${action}"${on ? '' : ' disabled'}>${inner}</button>`;
      return `<div class="app-view mms-app icsma-editor" data-no-translate>${bar(AndroidStrings.format(M('Part %1$s/%2$s'), i + 1, list.length), true)}<div class="icsma-epanel"><div class="icsma-eleft"><span class="icsma-epic">${picture(s.image || s.video)}</span>${s.audio ? `<span class="icsma-eaudio"><img src="assets/mms-ic_mms_music.png" alt=""><span>${e(s.audio.name)}</span></span>` : ''}</div>
        <div class="icsma-ectl"><div class="icsma-enav">${btn('icsma-prev', '<img src="assets/mms-ic_maps_back.png" alt="">', i > 0)}${btn('icsma-next', '<img src="assets/mms-ic_maps_next.png" alt="">', i < list.length - 1)}</div>${btn('icsma-preview', e(M('Preview')))}${btn('icsma-replace-picture', e(M('Replace picture')))}${btn('icsma-remove-slide', e(M('Remove slide')))}</div></div>
        <div class="icsma-ebottom"><input class="icsma-etext" data-icsma-text value="${e(s.text || '')}" placeholder="${e(M('Type message, or leave blank'))}" autocomplete="off" maxlength="2000"><button type="button" class="icsma-done" data-action="icsma-done">${e(M('Done'))}</button></div></div>`;
    }
    return '';
  }

  // ---------- Overlays: the overflow menus, the pickers and the lists ----------
  const menuHtml = items => `<div class="menu-scrim" data-action="close-overlay"></div><div class="holo-menu" data-no-translate>${items.map(([action, label, id = '']) => `<button data-action="${action}" data-id="${e(id)}">${e(label)}</button>`).join('')}</div>`;
  const dialog = (title, icon, body, buttons = '') => `<div class="settings-dialog-scrim" data-action="close-overlay"></div><div class="settings-dialog mms-dialog icsma-dialog" role="dialog" aria-label="${e(title)}" data-no-translate><h3>${icon ? `<img src="assets/${icon}" alt="">` : ''}${e(title)}</h3>${body}${buttons ? `<div class="settings-dialog-actions">${buttons}</div>` : ''}</div>`;
  function overlay(kind, ctx) {
    const {ui, data} = ctx, list = slides(ctx), i = ui.icsmaSlide ?? 0, s = list[i] || {};
    if (kind === 'icsma-menu') {
      if (top(ui) === 'slides') return menuHtml([['icsma-add-slide', M('Add slide')], ['icsma-discard', M('Discard slideshow')]]);
      const items = [['icsma-preview', M('Preview')]];
      if (s.text) items.push(['icsma-remove-part', M('Remove text'), 'text']);
      if (s.image) items.push(['icsma-remove-part', M('Remove picture'), 'image']);
      else if (!s.video) items.push(['icsma-attach', M('Add picture'), 'pictures:slide'], ['icsma-attach', M('Capture picture'), 'capture-picture:slide']);
      if (s.audio) items.push(['icsma-remove-part', M('Remove music'), 'audio']);
      else if (!s.video) items.push(['icsma-music', M('Add music')]);
      if (s.video) items.push(['icsma-remove-part', M('Remove video'), 'video']);
      else if (!s.image && !s.audio) items.push(['icsma-attach', M('Add video'), 'videos:slide']);
      items.push(['icsma-add-slide', M('Add slide')], ['icsma-duration', AndroidStrings.format(M('Duration (%s sec)'), s.duration || DURATION)], ['icsma-layout', M(ctx.draftOf()?.attachment?.layout === 'top' ? 'Layout (top)' : 'Layout (bottom)')]);
      return menuHtml(items);
    }
    if (kind === 'icsma-media') {
      const video = ui.icsmaPick?.type === 'video', items = data.photos.filter(p => video ? p.video : !p.video);
      return dialog(M(video ? 'Videos' : 'Pictures'), '', `<div class="mms-dialog-list">${items.map(p => `<button data-action="icsma-picked" data-id="${p.id}">${window.ICSMessaging.photo(p)}${p.video ? '<img class="icsma-overlay" src="assets/mms-ic_gallery_video_overlay.png" alt="">' : ''}</button>`).join('') || `<p>${e(ctx.t(video ? 'No videos' : 'No photos'))}</p>`}</div>`, `<button data-action="close-overlay">${e(M('Cancel'))}</button>`);
    }
    if (kind === 'icsma-audio') {
      const files = Object.values(window.SystemSounds?.SOUNDS || {}).flatMap(l => Object.keys(l));
      return dialog(M('Select audio'), '', `<div class="icsma-choices">${files.map(f => `<button data-action="icsma-audio-pick" data-id="${e(f)}" role="radio" aria-checked="${ui.icsmaAudio === f}"><span>${e(soundTitle(f))}</span><i class="icsma-radio${ui.icsmaAudio === f ? ' on' : ''}"></i></button>`).join('')}</div>`, `<button data-action="icsma-audio-cancel">${e(M('Cancel'))}</button><button data-action="icsma-audio-ok">OK</button>`);
    }
    if (kind === 'icsma-music') return dialog(M('Add music'), '', `<div class="icsma-choices">${[['audio', 'Audio'], ['record-audio', 'Record audio']].map(([id, key]) => `<button data-action="icsma-attach" data-id="${id}:slide"><span>${e(M(key))}</span></button>`).join('')}</div>`);
    if (kind === 'icsma-duration') return dialog(`${M('Duration for slide ')}${i + 1}/${list.length}`, 'mms-ic_mms_duration.png', `<div class="icsma-choices">${['1 second', '2 seconds', '3 seconds', '4 seconds', '5 seconds', '6 seconds', '7 seconds', '8 seconds', '9 seconds', '10 seconds', 'Other'].map((key, n) => `<button data-action="icsma-duration-pick" data-id="${n}"><span>${e(M(key))}</span></button>`).join('')}</div>`);
    if (kind === 'icsma-duration-other') return dialog(`${M('Duration for slide ')}${i + 1}/${list.length}`, 'mms-ic_mms_duration.png', `<input class="icsma-number" data-icsma-duration type="number" inputmode="numeric" min="1" max="999" value="${s.duration || DURATION}">`, `<button data-action="close-overlay">${e(M('Cancel'))}</button><button data-action="icsma-duration-ok">OK</button>`);
    if (kind === 'icsma-layout') return dialog(`${M('Slideshow layout ')}${i + 1}/${list.length}`, 'mms-ic_mms_layout.png', `<div class="icsma-choices">${[['top', 'Text on top', 'mms-ic_mms_text_top.png'], ['bottom', 'Text on bottom', 'mms-ic_mms_text_bottom.png']].map(([id, key, icon]) => `<button data-action="icsma-layout-pick" data-id="${id}"><img src="assets/${icon}" alt=""><span>${e(M(key))}</span></button>`).join('')}</div>`);
    return null;
  }

  // ---------- Actions ----------
  // ctx: {ui, data, t, draftOf(), save, render, renderOverlay, toast, capture(type, target), record(target), back()}.
  let showTimer = 0;
  const open = (ctx, kind) => { ctx.ui.overlay = kind; ctx.renderOverlay(); };
  const close = ctx => { ctx.ui.overlay = ''; ctx.renderOverlay(); };
  function setAttachment(ctx, a) {
    const draft = ctx.draftOf();
    if (a) draft.attachment = a; else delete draft.attachment;
    draft.updated = Date.now(); ctx.save();
  }
  // What was picked, captured or recorded goes to the draft (a new attachment) or to the slide being edited.
  function apply(ctx, target, part) {
    if (target === 'slide') {
      const s = slides(ctx)[ctx.ui.icsmaSlide ?? 0]; if (!s) return;
      if (part.image) { delete s.video; s.image = part.image; } else if (part.video) { delete s.image; delete s.audio; s.video = part.video; } else if (part.audio) s.audio = part.audio;
      ctx.save(); return;
    }
    setAttachment(ctx, part.image || part.video || part.audio);
  }
  function start(ctx, type, target = 'draft') {
    close(ctx);
    if (type === 'pictures' || type === 'videos') { ctx.ui.icsmaPick = {type: type === 'videos' ? 'video' : 'image', target}; open(ctx, 'icsma-media'); return; }
    if (type === 'capture-picture' || type === 'capture-video') { ctx.capture(type === 'capture-video' ? 'video' : 'image', target); return; }
    if (type === 'audio') { ctx.ui.icsmaPick = {type: 'audio', target}; ctx.ui.icsmaAudio = ''; open(ctx, 'icsma-audio'); return; }
    if (type === 'record-audio') { ctx.record(target); return; }
    if (type === 'slideshow') editSlideshow(ctx);
  }
  // Slideshow: what is attached becomes the first slide, the typed text its text.
  function editSlideshow(ctx) {
    const draft = ctx.draftOf(), a = draft.attachment;
    if (kindOf(a) !== 'slideshow') {
      const list = slidesOf(a);
      if (!list.length) list.push({text: '', duration: DURATION});
      if ((draft.body || '').trim()) { list[0].text = draft.body; draft.body = ''; }
      setAttachment(ctx, {kind: 'slideshow', slides: list, layout: 'bottom'});
    }
    ctx.ui.icsmaScreen = ['slides']; ctx.render();
  }
  // WorkingMessage.correctAttachmentState on leaving the editor: one slide is that slide's attachment, none is none.
  function settle(ctx) {
    const draft = ctx.draftOf(), a = draft.attachment; if (kindOf(a) !== 'slideshow') return;
    if (a.slides.length > 1) return;
    const s = a.slides[0];
    if (s?.text) draft.body = s.text;
    setAttachment(ctx, s ? s.image || s.video || s.audio : null);
  }
  function play(ctx, list, layout) {
    clearTimeout(showTimer);
    ctx.ui.icsmaShow = {slides: list, layout: layout || 'bottom', at: 0};
    (ctx.ui.icsmaScreen ||= []).push('show'); ctx.render();
  }
  // SlideshowActivity's player and the slide editor's text field.
  function mounted(ctx) {
    clearTimeout(showTimer);
    if (top(ctx.ui) === 'show') {
      const sh = ctx.ui.icsmaShow, s = sh?.slides[sh.at]; if (!s) return;
      if (s.audio?.file && soundCat(s.audio.file)) window.SystemSounds.play(soundCat(s.audio.file), s.audio.file);
      showTimer = setTimeout(() => {
        if (top(ctx.ui) !== 'show' || ctx.ui.icsmaShow !== sh) return;
        window.SystemSounds?.stop();
        if (sh.at + 1 < sh.slides.length) sh.at++; else { ctx.ui.icsmaScreen.pop(); ctx.ui.icsmaShow = null; if (!ctx.ui.icsmaScreen.length) ctx.ui.icsmaScreen = null; }
        ctx.render();
      }, (s.audio?.length && !s.image && !s.video ? Math.max(s.duration || DURATION, s.audio.length) : s.duration || DURATION) * 1000);
    }
    const text = ctx.root?.querySelector('[data-icsma-text]');
    if (text) text.addEventListener('input', () => { const s = slides(ctx)[ctx.ui.icsmaSlide ?? 0]; if (s) { s.text = text.value; ctx.save(); } });
  }
  const addSlide = ctx => { if (slides(ctx).length >= MAX_SLIDES) { ctx.toast(M('Cannot add more slides.')); return false; } slides(ctx).push({text: '', duration: DURATION}); ctx.save(); return true; };
  function handle(action, id, ctx) {
    const {ui, data} = ctx, a = () => ctx.draftOf().attachment;
    switch (action) {
      case 'icsma-attach': { const [type, target] = String(id).split(':'); start(ctx, type, target || 'draft'); return true; }
      case 'icsma-picked': { const p = data.photos.find(x => String(x.id) === String(id)); close(ctx); if (p) apply(ctx, ui.icsmaPick?.target, p.video ? {video: structuredClone(p)} : {image: structuredClone(p)}); ui.icsmaPick = null; ctx.render(); return true; }
      case 'icsma-audio-pick': ui.icsmaAudio = id; if (soundCat(id)) window.SystemSounds.play(soundCat(id), id); ctx.renderOverlay(); return true;
      case 'icsma-audio-ok': window.SystemSounds?.stop(); close(ctx); if (ui.icsmaAudio) apply(ctx, ui.icsmaPick?.target, {audio: {kind: 'audio', name: soundTitle(ui.icsmaAudio), file: ui.icsmaAudio}}); ui.icsmaPick = null; ctx.render(); return true;
      case 'icsma-audio-cancel': window.SystemSounds?.stop(); close(ctx); ui.icsmaPick = null; return true;
      case 'icsma-view': play(ctx, slidesOf(a()), a()?.layout); return true;
      case 'icsma-replace': { const kind = kindOf(a()); start(ctx, kind === 'video' ? 'videos' : kind === 'audio' ? 'audio' : 'pictures'); return true; }
      case 'icsma-edit': ui.icsmaScreen = ['slides']; ctx.render(); return true;
      case 'icsma-rowplay': { const m = data.messages.find(x => String(x.id) === String(id)); if (m?.attachment) play(ctx, slidesOf(m.attachment), m.attachment.layout); return true; }
      case 'icsma-menu': open(ctx, 'icsma-menu'); return true;
      case 'icsma-open-slide': ui.icsmaSlide = Number(id); ui.icsmaScreen.push('slide'); ctx.render(); return true;
      case 'icsma-add-slide': close(ctx); if (addSlide(ctx) && top(ui) === 'slide') ui.icsmaSlide = slides(ctx).length - 1; ctx.render(); return true;
      case 'icsma-discard': close(ctx); ui.icsmaScreen = null; setAttachment(ctx, null); ctx.render(); return true;
      case 'icsma-prev': ui.icsmaSlide = Math.max(0, (ui.icsmaSlide ?? 0) - 1); ctx.render(); return true;
      case 'icsma-next': ui.icsmaSlide = Math.min(slides(ctx).length - 1, (ui.icsmaSlide ?? 0) + 1); ctx.render(); return true;
      case 'icsma-preview': close(ctx); play(ctx, slides(ctx), a()?.layout); return true;
      case 'icsma-replace-picture': start(ctx, 'pictures', 'slide'); return true;
      case 'icsma-remove-slide': { const list = slides(ctx), i = ui.icsmaSlide ?? 0; list.splice(i, 1); ctx.save(); if (!list.length) ui.icsmaScreen.pop(); else ui.icsmaSlide = Math.max(0, i - 1); ctx.render(); return true; }
      case 'icsma-done': ctx.back(); return true;
      case 'icsma-remove-part': { const s = slides(ctx)[ui.icsmaSlide ?? 0]; close(ctx); if (s) { if (id === 'text') s.text = ''; else delete s[id]; ctx.save(); } ctx.render(); return true; }
      case 'icsma-music': close(ctx); open(ctx, 'icsma-music'); return true;
      case 'icsma-duration': close(ctx); open(ctx, 'icsma-duration'); return true;
      case 'icsma-duration-pick': { const n = Number(id), s = slides(ctx)[ui.icsmaSlide ?? 0]; close(ctx); if (n === 10) { open(ctx, 'icsma-duration-other'); return true; } if (s) { s.duration = n + 1; ctx.save(); } ctx.render(); return true; }
      case 'icsma-duration-ok': { const n = Math.round(Number(document.querySelector('[data-icsma-duration]')?.value)), s = slides(ctx)[ui.icsmaSlide ?? 0]; if (s && n >= 1 && n <= 999) { s.duration = n; ctx.save(); } close(ctx); ctx.render(); return true; }
      case 'icsma-layout': close(ctx); open(ctx, 'icsma-layout'); return true;
      case 'icsma-layout-pick': close(ctx); if (kindOf(a()) === 'slideshow') { a().layout = id; ctx.save(); } ctx.render(); return true;
    }
    return false;
  }
  // Back: the player stops, the slide editor returns to the list, the list settles the slideshow.
  function back(ctx) {
    const id = top(ctx.ui); if (!id) return false;
    if (id === 'show') { clearTimeout(showTimer); window.SystemSounds?.stop(); ctx.ui.icsmaShow = null; }
    ctx.ui.icsmaScreen.pop();
    if (id === 'slides') { ctx.ui.icsmaScreen = null; settle(ctx); }
    if (!ctx.ui.icsmaScreen?.length) ctx.ui.icsmaScreen = null;
    return true;
  }
  window.ICSMmsAttach = {kindOf, editor, row, screen, overlay, handle, back, mounted, apply, start};
})();
