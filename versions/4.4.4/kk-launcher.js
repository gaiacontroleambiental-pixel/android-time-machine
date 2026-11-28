/* KitKat Google Now Launcher workspace behaviour (Launcher3 android-4.4.4_r1, which GoogleHome builds on): items move out
   of the way (CellLayout reorder) and widgets resize. DynamicGrid gives the Nexus 5 a 4 x 4 workspace. */
(() => {
  'use strict';
  const COLS = 4, ROWS = 4;
  // Workspace.REORDER_TIMEOUT (350 ms in Launcher3, 250 in Launcher2), CellLayout.REORDER_ANIMATION_DURATION,
  // AppWidgetResizeFrame.RESIZE_THRESHOLD, and Workspace's folder-creation radius (0.55 of the icon size).
  const REORDER_TIMEOUT = 350, REORDER_DURATION = 150, RESIZE_THRESHOLD = .66, FOLDER_RADIUS = .55;
  const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const inside = rect => rect.x >= 0 && rect.y >= 0 && rect.x + rect.w <= COLS && rect.y + rect.h <= ROWS;
  // One page as rectangles: shortcuts/folders are 1 x 1, widgets keep their spans.
  function items(page, widgets, spanOf) {
    const list = [];
    page.forEach((id, slot) => { if (id) list.push({key: `s${slot}`, kind: 'shortcut', id, x: slot % COLS, y: Math.floor(slot / COLS), w: 1, h: 1}); });
    widgets.forEach(widget => { const span = spanOf(widget); list.push({key: `w${widget.id}`, kind: 'widget', id: widget.id, x: widget.x, y: widget.y, w: span.width, h: span.height}); });
    return list;
  }
  /* A simplified CellLayout.findReorderSolution: reserve the drop rectangle, then move each overlapped item to the
     nearest free area, preferring the side the drag came from. Returns null when no arrangement fits. */
  function solve(list, moving, direction = [0, 0]) {
    const target = {x: moving.x, y: moving.y, w: moving.w, h: moving.h};
    if (!inside(target)) return null;
    const others = list.filter(item => item.key !== moving.key);
    const displaced = others.filter(item => overlaps(item, target));
    if (!displaced.length) return {moves: {}};
    const placed = others.filter(item => !displaced.includes(item)).map(item => ({...item}));
    placed.push(target);
    const moves = {};
    displaced.sort((a, b) => (b.w * b.h) - (a.w * a.h) || Math.hypot(a.x - target.x, a.y - target.y) - Math.hypot(b.x - target.x, b.y - target.y));
    for (const item of displaced) {
      let best = null, score = Infinity;
      for (let y = 0; y <= ROWS - item.h; y++) for (let x = 0; x <= COLS - item.w; x++) {
        const rect = {x, y, w: item.w, h: item.h};
        if (placed.some(other => overlaps(rect, other))) continue;
        const dx = x - item.x, dy = y - item.y;
        // Distance, with a small bonus for moving away from the incoming item (Launcher pushes in the drag direction).
        const s = Math.hypot(dx, dy) - .25 * (dx * -direction[0] + dy * -direction[1]) + .001 * (y * COLS + x);
        if (s < score) { score = s; best = rect; }
      }
      if (!best) return null;
      placed.push(best); moves[item.key] = {x: best.x, y: best.y};
    }
    return {moves};
  }
  // Apply a solution to the saved page: shortcut slots move, widget origins change.
  function apply(page, widgets, moves) {
    const next = page.slice(), moved = [];
    for (const [key, to] of Object.entries(moves)) {
      if (key[0] === 's') { const slot = Number(key.slice(1)); moved.push([page[slot], to]); next[slot] = null; }
      else { const widget = widgets.find(item => `w${item.id}` === key); if (widget) { widget.x = to.x; widget.y = to.y; } }
    }
    for (const [id, to] of moved) next[to.y * COLS + to.x] = id;
    return next;
  }
  // AppWidgetResizeFrame: a handle moves the span edge once the drag passes 66% of a cell.
  function resizeSpan(span, delta, cell, min, max) {
    const steps = delta / cell, change = Math.abs(steps - Math.trunc(steps)) > RESIZE_THRESHOLD ? Math.trunc(steps) + Math.sign(steps) : Math.trunc(steps);
    return Math.max(min, Math.min(max, span + change));
  }
  // Workspace.willCreateUserFolder: within 0.55 icon sizes of the icon centre, a drop makes a folder instead.
  const folderZone = (pointer, centre, icon) => Math.hypot(pointer.x - centre.x, pointer.y - centre.y) < FOLDER_RADIUS * icon;
  window.JBLauncher = {COLS, ROWS, REORDER_TIMEOUT, REORDER_DURATION, RESIZE_THRESHOLD, FOLDER_RADIUS, overlaps, items, solve, apply, resizeSpan, folderZone};
})();
/* The Google Now Launcher (Launcher3 of KTU84P) in the 4.4.4 shell (docs/plans/engine-migration.md): the home
   screen with its pages, dock, search bar, shortcuts, folders and widgets, the overview, the all apps / widgets drawer,
   the photo frame's setup and the clings, their taps and Back, moved out of simulator.js. Dragging, the page swipes
   and the long presses stay with the shell's pointer handling. */
(() => {
  'use strict';
  function scope(c) {
    const {addWidget, apps, cancelPhotoWidget, clingLayerRoot, data, deviceDate, digitalClockWidget, drawerAppPages, drawerPageCount, drawerRange, folderName, home, i18n, launcherIcon, musicActive, navigateBrowser, openApp, overlayRoot, pageMarker, positionFolder, render, renderOverlay, safe, save, saveMusic, setHomePage, syncClings, toast, tracks, ui, viewport, widgetArt, widgetSize, widgetTypes} = c;
    function renderHome() {
      const pages = data.homePages.length;
      const nowPane = `<div class="gel-now-layer" ${ui.page === -1 ? '' : 'inert aria-hidden="true"'}>${GELNow.render({data, t: key => i18n.t(key), locale: i18n.locale(), now: deviceDate(), ui})}</div>`;
      return `<div class="home-view kk-home gel-home${ui.overview ? ' kk-overview' : ''}${ui.page === -1 ? ' gel-now-open' : ''}" style="--gnow:${ui.page === -1 ? 1 : 0}">${nowPane}<div class="home-search"><button data-action="browser-search" aria-label="${safe(i18n.t('Search'))}"><img class="kk-qsb-logo" src="assets/gel-ic_google_small_light.png" alt="Google"><span class="gel-hint">${safe(i18n.t('Say “Ok Google”'))}</span></button><button class="voice-search" data-action="voice-search" aria-label="${safe(i18n.t('Voice search'))}"><img class="search-microphone" src="assets/gel-ic_mic_light.png" alt=""></button></div><div class="home-content"><div class="home-pages" style="transform:translateX(${-ui.page * 100}%)">${data.homePages.map((page, index) => `<div class="home-grid" data-home-page="${index}" data-action="kk-overview-page" data-id="${index}" style="--rel:${index - ui.page}" ${index !== ui.page && !ui.overview ? 'inert' : ''}>${page.map((id, slot) => `<div class="home-slot" data-home-slot="${slot}" style="grid-column:${slot % 4 + 1};grid-row:${Math.floor(slot / 4) + 1}">${id ? launcherIcon(id) : ''}</div>`).join('')}${(data.homeWidgets[index] || []).map(homeWidget).join('')}</div>`).join('')}</div></div><div class="page-indicators"><button class="gel-now-marker ${ui.page === -1 ? 'active' : ''}" data-action="page" data-id="-1" aria-label="Google Now">${pageMarker(ui.page === -1)}</button>${Array.from({ length: pages }, (_, i) => `<button class="${i === ui.page ? 'active' : ''}" data-action="page" data-id="${i}" aria-label="${safe(i18n.t('Home screen'))} ${i + 1}">${pageMarker(i === ui.page, ui.extraScreen && i === pages - 1)}</button>`).join('')}</div><div class="dock">${data.dock.map((id, slot) => `<div class="dock-slot" data-dock-slot="${slot}">${id ? launcherIcon(id) : ''}</div>`).join('')}</div><div class="drop-target-bar"><div class="drop-target" data-drop-remove="true"><img src="assets/l3-ic_launcher_clear_normal_holo.png" alt=""><img class="drop-target-active" src="assets/l3-ic_launcher_clear_active_holo.png" alt=""><span>${safe(i18n.t('Remove'))}</span></div><div class="drop-target info-drop-target" data-drop-info="true"><img src="assets/l3-ic_launcher_info_normal_holo.png" alt=""><img class="drop-target-active" src="assets/l3-ic_launcher_info_active_holo.png" alt=""><span>${safe(i18n.t('App info'))}</span></div></div><div class="kk-overview-panel" ${ui.overview ? '' : 'inert'}><button data-action="open-wallpapers" style="--pressed:url('assets/l3-ic_wallpaper_pressed.png')"><img src="assets/l3-ic_wallpaper.png" alt="">${safe(i18n.t('Wallpapers'))}</button><button data-action="kk-overview-widgets" style="--pressed:url('assets/l3-ic_widget_pressed.png')"><img src="assets/l3-ic_widget.png" alt="">${safe(i18n.t('Widgets'))}</button><button data-action="gel-overview-settings" style="--pressed:url('assets/l3-ic_setting_pressed.png')"><img src="assets/l3-ic_setting.png" alt="">${safe(i18n.t('Settings'))}</button></div></div>`;
    }
    function renderDrawer() {
      const appPages = drawerAppPages(), pages = drawerPageCount();
      const [first, last] = drawerRange();
      const current = Math.max(first, Math.min(ui.drawerPage, last));
      const isApps = current < appPages;
      ui.drawerTab = isApps ? 'apps' : 'widgets';
      const sortedApps = [...apps].sort((a,b) => i18n.t(a[1]).localeCompare(i18n.t(b[1]), i18n.locale()));
      const widgetPage = current - appPages;
      const items = isApps ? sortedApps.slice(current * 20, current * 20 + 20).map(app => launcherIcon(app[0])).join('') : widgetTypes.slice(widgetPage * 4, widgetPage * 4 + 4).map(widget => `<button class="drawer-widget" data-action="add-widget" data-widget-type="${widget.type}" aria-label="${safe(widget.name)}"><span class="drawer-widget-title">${safe(widget.name)} <small>${widget.width} × ${widget.height}</small></span><span class="drawer-widget-preview widget-${widget.type}">${widgetArt(widget.type)}</span></button>`).join('');
      return `<div class="drawer-view kk-drawer"><div class="drawer-page ${isApps ? 'drawer-apps' : 'drawer-widgets'}">${items}</div><div class="drawer-indicators">${Array.from({length:pages},(_,i)=>i < first || i > last ? '' : `<button class="${i===current?'active':''}" data-action="drawer-page" data-id="${i}" aria-label="${safe(i18n.t('Page'))} ${i+1}">${pageMarker(i === current)}</button>`).join('')}</div></div>`;
    }
    function widgetBody(widget) {
      const t = key => i18n.t(key);
      if (widget.type === 'calendar') return ICSWidgets.calendar(data, t, i18n.locale(), deviceDate(), !!data.settings.hour24);
      if (widget.type === 'music') return ICSWidgets.music(ui.music, tracks, musicActive(), t);
      if (widget.type === 'photo') return ICSWidgets.photo(data, widget, ui.photoStacks?.[widget.id] || 0, t);
      if (widget.type === 'digitalclock') return digitalClockWidget();
      return null;
    }
    function configurePhotoWidget(options) {
      const widget = pendingPhotoWidget();
      if (widget) Object.assign(widget, options);
      ui.photoWidgetSetup = null; ui.overlay = ''; save(); render(); toast('Widget added');
    }

    function renderFolder() {
      const folder=ICSLauncherFolders.folder(data,ui.folderId);if(!folder){ui.overlay='';return '';}
      const {columns,rows}=ICSLauncherFolders.dimensions(folder.items.length);
      return `<div class="launcher-folder-scrim" data-action="close-overlay"></div><div class="launcher-folder" role="dialog" aria-label="${safe(i18n.t('Folder'))}: ${safe(folderName(ui.folderId))}" style="width:calc(${((columns*74+24)/.906).toFixed(4)} * var(--dp));--folder-columns:${columns}"><div class="launcher-folder-grid">${Array.from({length:columns*rows},(_,slot)=>`<div class="launcher-folder-cell" data-folder-slot="${slot}">${folder.items[slot]?launcherIcon(folder.items[slot]):''}</div>`).join('')}</div><form class="launcher-folder-name" data-form="folder-name"><input name="name" aria-label="Folder name" placeholder="Unnamed folder" maxlength="40" autocomplete="off" value="${safe(folder.name)}"></form></div>`;
    }
    const homeWidget = widget => {
      const spec = widgetSize(widget);
      const body = widgetBody(widget) ?? (widget.type === 'power' ? `<div class="power-widget">${[['wifi','Wi-Fi','wifi'],['bluetooth','Bluetooth','bluetooth'],['gps','GPS satellites','gps'],['autoSync','Auto-sync','sync'],['brightness','Brightness','brightness']].map(([key,title,asset]) => `<button class="power-cell ${data.settings[key] ? 'enabled' : ''}" data-action="power-toggle" data-id="${key}" aria-label="${title}" aria-pressed="${!!data.settings[key]}"><img src="assets/power-${asset}-${key === 'brightness' ? data.settings.brightness > 70 ? 'full' : data.settings.brightness > 25 ? 'half' : 'off' : data.settings[key] ? 'on' : 'off'}.png" alt=""><i></i></button>`).join('')}</div>` : `<button data-action="open-app" data-app="${spec.app || 'gallery'}" aria-label="${safe(spec.name || 'Widget')}">${widgetArt(widget.type)}</button>`);
      const frame = ui.resizeWidget === widget.id && spec.resize ? `<div class="jb-resize-frame" data-resize-frame>${['left', 'top', 'right', 'bottom'].map(edge => `<button class="jb-resize-handle jb-resize-${edge}" data-resize-edge="${edge}" aria-label="${safe(i18n.t('Resize'))}"><img src="assets/l3-widget_resize_handle_${edge}.png" alt=""></button>`).join('')}</div>` : '';
      return `<div class="home-widget widget-${widget.type}${frame ? ' resizing' : ''}" data-widget-id="${safe(widget.id)}" style="grid-column:${widget.x + 1}/span ${spec.width};grid-row:${widget.y + 1}/span ${spec.height}">${body}${frame}</div>`;
    };
    const pendingPhotoWidget = () => ui.photoWidgetSetup && data.homeWidgets[ui.photoWidgetSetup.page]?.find(widget => widget.id === ui.photoWidgetSetup.id);
    return {
      render() {
        return ui.view === 'drawer' ? renderDrawer() : renderHome();
      },
      action(action, button, event) {
        const {id, app, url} = button.dataset;
        switch (action) {
          case 'drawer': ui.view = 'drawer'; ui.sub = ''; ui.overlay = ''; ui.overview = false; ui.drawerWidgets = false; if (ui.drawerPage >= drawerAppPages()) ui.drawerPage = 0; render(); break;
          case 'cling-dismiss': if (data.clings) { data.clings[id] = true; save(); } LauncherClings.dismiss(clingLayerRoot().querySelector(`[data-cling="${id}"]`), () => syncClings()); break;
          case 'folder-open': ui.folderId=button.dataset.folderId;ui.overlay='folder';renderOverlay();break;
          // Overview mode: Widgets opens all apps on the first widget page; a tap on a page returns to it.
          case 'kk-overview-widgets': ui.overview = false; ui.view = 'drawer'; ui.drawerWidgets = true; ui.drawerPage = drawerAppPages(); render(); break;
          case 'gel-overview-settings': openApp('google-search'); ui.sub = 'settings'; ui.ksPage = ''; render(); break;
          case 'kk-overview-page': if (ui.overview) { ui.overview = false; ui.page = Number(id); render(); } break;
          case 'drawer-page': ui.drawerPage = Number(id); render(); break;
          case 'add-widget': { const added = addWidget(button.dataset.widgetType); if (!added) { toast('This home screen is full'); break; } const setup = ui.photoWidgetSetup; ui.photoWidgetSetup = null; home(false); ui.photoWidgetSetup = setup; if (added.type === 'photo') { ui.overlay = 'widget-photo-type'; renderOverlay(); } else toast('Widget added'); break; }
          case 'widget-music-open': openApp('play-music'); break;
          case 'widget-music-next': ICSMusic.step(ui.music, 1); ui.musicActive = true; ui.musicTrack = ui.music.track; saveMusic(); render(); break;
          case 'widget-music-prev': ICSMusic.step(ui.music, -1); ui.musicActive = true; ui.musicTrack = ui.music.track; saveMusic(); render(); break;
          case 'widget-photo-open': { const photo = data.photos.find(item => item.id === Number(id)); if (!photo) break; openApp('gallery'); ui.selectedPhoto = photo.id; ui.galleryAlbum = ICSMedia.album(photo); ui.sub = 'photo'; ui.galleryZoom = false; render(); break; }
          case 'widget-photo-type': if (id === 'shuffle') configurePhotoWidget({source: 'shuffle'}); else { ui.overlay = id === 'album' ? 'widget-photo-album' : 'widget-photo-image'; renderOverlay(); } break;
          case 'widget-photo-album': configurePhotoWidget({source: 'album', album: id}); break;
          case 'widget-photo-image': configurePhotoWidget({source: 'photo', photo: Number(id)}); break;
          case 'widget-photo-cancel': cancelPhotoWidget(); break;
          case 'page': setHomePage(Number(id)); break;
          case 'power-toggle':
            if (id === 'brightness') data.settings.brightness = data.settings.brightness < 30 ? 55 : data.settings.brightness < 80 ? 100 : 20;
            else data.settings[id] = !data.settings[id];
            if(id==='wifi'&&data.settings.wifi)data.settings.portableHotspot=false;
            if(id==='bluetooth'&&!data.settings.bluetooth)data.settings.bluetoothTether=false;
            save(); render(); break;
          case 'widget-music-play': ui.musicActive=true;ui.music.playing=!ui.music.playing;if(ui.music.playing&&ui.music.position>=tracks[ui.music.track].duration)ui.music.position=0;saveMusic();render();break;
          case 'open-contact': { const person = data.contacts.find(p => p.id === Number(id)); openApp('people'); if (person) { ui.selectedContact = person.id; ui.sub = 'detail'; render(); } break; }
          case 'open-web-shortcut': { const item = (data.webShortcuts || []).find(w => String(w.id) === id); if (!item) break; openApp('chrome'); navigateBrowser(item.url); break; }
          case 'music-play': ui.music.playing=!ui.music.playing;if(ui.music.playing&&ui.music.position>=tracks[ui.music.track].duration)ui.music.position=0;saveMusic();render();break;
          case 'music-prev': case 'music-next': ICSMusic.step(ui.music,action==='music-prev'?-1:1);saveMusic();render();break;
          case 'music-shuffle': ui.music.shuffle=!ui.music.shuffle;saveMusic();render();break;
          case 'music-repeat': ui.music.repeat={off:'all',all:'one',one:'off'}[ui.music.repeat];saveMusic();render();break;
          default: return false;
        }
        return true;
      },
      submit(form, event) {
        const values = new FormData(form);
        if(form.dataset.form==='folder-name'){event.target.querySelector('input')?.blur();render();return true;}
        return false;
      },
      input(event) {
        if(event.target.closest('[data-form="folder-name"]')){const folder=ICSLauncherFolders.folder(data,ui.folderId);if(folder){folder.name=event.target.value.slice(0,40);save();for(const button of viewport.querySelectorAll('[data-folder-id]'))if(button.dataset.folderId===ui.folderId){button.setAttribute('aria-label',folderName(ui.folderId));button.lastElementChild.textContent=folderName(ui.folderId);}}return true;}
        if(event.target.dataset.field==='music-position'){ui.music.position=Number(event.target.value);saveMusic();const elapsed=viewport.querySelector('.music-elapsed');if(elapsed)elapsed.textContent=ICSMusic.time(ui.music.position);}
        return false;
      },
      overlay() {
        if (ui.overlay.startsWith('widget-photo')) {
          overlayRoot.innerHTML = ICSWidgets.photoOverlay(data, ui, key => i18n.t(key));
        } else if (ui.overlay === 'folder') {
          overlayRoot.innerHTML = renderFolder();
          positionFolder();
        } else return false;
        return true;
      },
      back() {
        if (ui.view === 'drawer' && ui.drawerWidgets) { ui.drawerWidgets = false; ui.drawerPage = 0; home(false); ui.overview = true; render(); return true; }
        if (ui.view === 'home' && ui.overview) { ui.overview = false; render(); return true; }
        return false;
      }
    };
  }
  /* Moved from kk-core.js (docs/tools/core-move.cjs): the core calls these through launcherApi(c). The
     core's changing bindings (data, dragState, liveOffsetTween, liveWallpaper, pointerStart, suppressClickUntil) are read through the context. */
  function launcherApi(kkc) {
    const {addWidget, appIcon, dp, drawerRange, i18n, liveLayer, openApp, overlayRoot, pageMarker, reducedMotion,
      render, renderOverlay, safe, save, screen, setWallpaperPan, snapResting, toast, ui, viewport,
      wallpaperOffset, widgetArt, widgetFits, widgetSize} = kkc;
    function dragSource(target) {
      const homeWidget = target.closest('.home-widget[data-widget-id]');
      if (homeWidget) {
        const widget = kkc.data.homeWidgets[ui.page].find(item => item.id === homeWidget.dataset.widgetId);
        return widget ? { type: 'widget', id: widget.id, widgetType: widget.type, page: ui.page } : null;
      }
      const drawerWidget = target.closest('.drawer-widget[data-widget-type]');
      if (drawerWidget) return { type: 'drawer-widget', widgetType: drawerWidget.dataset.widgetType };
      const icon = target.closest('.launcher-icon');
      if (!icon) return null;
      const folderSlot=icon.closest('[data-folder-slot]');
      if(folderSlot&&ui.overlay==='folder')return {type:'folder',folderId:ui.folderId,slot:Number(folderSlot.dataset.folderSlot),id:icon.dataset.app};
      const homeSlot = icon.closest('[data-home-slot]');
      if (homeSlot) return { type: 'home', slot: Number(homeSlot.dataset.homeSlot), page: ui.page, id: kkc.data.homePages[ui.page][Number(homeSlot.dataset.homeSlot)] };
      const dockSlot = icon.closest('[data-dock-slot]');
      if (dockSlot && Number(dockSlot.dataset.dockSlot) !== 2) return { type: 'dock', slot: Number(dockSlot.dataset.dockSlot), id: kkc.data.dock[Number(dockSlot.dataset.dockSlot)] };
      if (icon.closest('.drawer-apps')) return { type: 'drawer', id: icon.dataset.app };
      return null;
    }
    function startDrag(x, y) {
      if (!kkc.pointerStart?.source || kkc.dragState) return;
      // Keep touch delivery on the stable screen when a drawer item replaces its view.
      try { screen.setPointerCapture(kkc.pointerStart.pointerId); } catch {}
      kkc.dragState = kkc.pointerStart.source;
      // Workspace.startDrag hides the original view (GONE) while its DragView moves.
      kkc.pointerStart.target.closest('.launcher-icon')?.classList.add('drag-source-icon');
      if (kkc.dragState.type === 'widget') kkc.pointerStart.target.closest('.home-widget')?.classList.add('drag-source-widget');
      if (kkc.dragState.type === 'widget') {
        const rect = kkc.pointerStart.target.closest('.home-widget').getBoundingClientRect();
        kkc.dragState.grabOffset = {x: kkc.pointerStart.x - rect.left, y: kkc.pointerStart.y - rect.top};
      }
      if (kkc.dragState.type === 'drawer' || kkc.dragState.type === 'drawer-widget') { ui.view = 'home'; ui.overlay = ''; render(); }
      if (kkc.dragState.type === 'drawer-widget') {
        const rect = viewport.querySelector('.home-grid:not([inert])').getBoundingClientRect();
        const size = widgetSize(kkc.dragState.widgetType);
        kkc.dragState.grabOffset = {x: (rect.width - 12) / 4 * size.width / 2, y: (rect.height - 5) / 4 * size.height / 2};
      }
      const ghost = document.createElement('div'); ghost.className = `drag-ghost${kkc.dragState.widgetType ? ' widget-ghost' : ''}`; ghost.innerHTML = kkc.dragState.widgetType ? widgetArt(kkc.dragState.widgetType) : appIcon(kkc.dragState.id); screen.append(ghost);
      // Launcher2 drags a widget at its real span: a live copy when moving, the preview image when adding.
      if (kkc.dragState.widgetType && kkc.dragState.grabOffset) {
        const source = kkc.dragState.type === 'widget' ? kkc.pointerStart.target.closest('.home-widget') : null;
        const grid = viewport.querySelector('.home-grid:not([inert])')?.getBoundingClientRect(), size = widgetSize(kkc.dragState.widgetType);
        const box = source ? source.getBoundingClientRect() : grid && {width: (grid.width - 12) / 4 * size.width, height: (grid.height - 5) / 4 * size.height};
        if (box) { ghost.classList.add('widget-span-ghost', `widget-${kkc.dragState.widgetType}`); ghost.style.width = `${box.width}px`; ghost.style.height = `${box.height}px`; }
        if (source) { ghost.innerHTML = source.innerHTML; ghost.querySelectorAll('button,[tabindex]').forEach(node => node.setAttribute('tabindex', '-1')); }
      }
      kkc.dragState.ghost = ghost;
      if (!kkc.dragState.widgetType && !reducedMotion?.matches) ICSTransitions.play(ghost, ICSTransitions.specs['drag-lift'].enter);
      moveGhost(x, y);
      screen.classList.add('dragging');
      screen.classList.toggle('dragging-from-drawer', kkc.dragState.type === 'drawer');
      addExtraEmptyScreen();
      kkc.suppressClickUntil = Date.now() + 500;
    }
    function addExtraEmptyScreen() {
      if (ui.extraScreen) return;
      ui.extraScreen = true;
      kkc.data.homePages.push(Array(16).fill(null)); kkc.data.homeWidgets.push([]);
      const index = kkc.data.homePages.length - 1;
      viewport.querySelector('.home-pages')?.insertAdjacentHTML('beforeend', `<div class="home-grid" data-home-page="${index}" data-action="kk-overview-page" data-id="${index}" style="--rel:${index - ui.page}" inert>${Array.from({length: 16}, (_, slot) => `<div class="home-slot" data-home-slot="${slot}" style="grid-column:${slot % 4 + 1};grid-row:${Math.floor(slot / 4) + 1}"></div>`).join('')}</div>`);
      viewport.querySelector('.page-indicators')?.insertAdjacentHTML('beforeend', `<button data-action="page" data-id="${index}" aria-label="${safe(i18n.t('Home screen'))} ${index + 1}">${pageMarker(false, true)}</button>`);
    }
    // Returns the new index of each old page.
    function stripEmptyScreens() {
      ui.extraScreen = false;
      const empty = page => kkc.data.homePages[page].every(id => !id) && !(kkc.data.homeWidgets[page] || []).length;
      const keep = kkc.data.homePages.map((_, page) => page).filter(page => !empty(page));
      if (!keep.length) keep.push(0);
      const map = new Map(keep.map((page, index) => [page, index]));
      kkc.data.homePages = keep.map(page => kkc.data.homePages[page]); kkc.data.homeWidgets = keep.map(page => kkc.data.homeWidgets[page] || []);
      const current = keep.findIndex(page => page >= ui.page);
      ui.page = current < 0 ? keep.length - 1 : keep[current] === ui.page ? current : Math.max(0, current - 1);
      return map;
    }
    function remapDestination(destination, map) { if (destination?.type === 'home' && map.has(destination.page)) destination.page = map.get(destination.page); return destination; }
    function moveGhost(x, y) {
      if (!kkc.dragState) return;
      const rect = screen.getBoundingClientRect();
      const offset = kkc.dragState.widgetType ? 65 : 27, grab = kkc.dragState.ghost.classList.contains('widget-span-ghost') ? kkc.dragState.grabOffset : null;
      kkc.dragState.ghost.style.left = `${x - rect.left - (grab ? grab.x : offset)}px`;
      kkc.dragState.ghost.style.top = `${y - rect.top - (grab ? grab.y : offset)}px`;
      updateFolderDrag(x,y);
      updateDragOutline(x, y);
      const dropTarget = document.elementFromPoint(x, y)?.closest('[data-drop-remove],[data-drop-info]');
      const removeHover = !!dropTarget?.hasAttribute('data-drop-remove'), infoHover = !!dropTarget?.hasAttribute('data-drop-info') && kkc.dragState.type === 'drawer';
      screen.querySelectorAll('.drop-target').forEach(node => node.classList.toggle('drop-hover', node === dropTarget && (removeHover || infoHover)));
      kkc.dragState.ghost.classList.toggle('tint-delete', removeHover);
      kkc.dragState.ghost.classList.toggle('tint-info', infoHover);
      const direction = ui.overlay ? 0 : x - rect.left < dp(20) ? -1 : rect.right - x < dp(20) ? 1 : 0;
      if (direction !== kkc.dragState.edgeDirection) {
        clearTimeout(kkc.dragState.edgeTimer);
        kkc.dragState.edgeDirection = direction;
        if (direction && y > rect.top + 85 && y < rect.bottom - 120) kkc.dragState.edgeTimer = setTimeout(() => {
          if (kkc.dragState) { setHomePage(ui.page + direction); kkc.dragState.edgeDirection = 0; }
        }, 550);
      }
    }
    /* CellLayout drag outlines: a holo-blue outline marks the cell where the item would land.
       Each outline fades in and out over config_dragOutlineFadeTime (900 ms) to 128/255 alpha, leaving a short trail. */
    /* Jelly Bean reorder: after hovering an occupied area for REORDER_TIMEOUT the items there slide away
       (REORDER_DURATION); the solution is committed on drop and undone when the drag moves on. */
    const gridMetrics = () => { const grid = viewport.querySelector(`.home-grid[data-home-page="${ui.page}"]`); if (!grid) return null; const rect = grid.getBoundingClientRect(), k = rect.width / grid.offsetWidth || 1; return {grid, cellW: (rect.width - 12) / 4 / k, cellH: (rect.height - 5) / 4 / k}; };
    function reorderElement(key) {
      const grid = viewport.querySelector(`.home-grid[data-home-page="${ui.page}"]`);
      return key[0] === 's' ? grid?.querySelector(`[data-home-slot="${key.slice(1)}"] .launcher-icon`) : grid?.querySelector(`.home-widget[data-widget-id="${CSS.escape(key.slice(1))}"]`);
    }
    function showReorder(solution) {
      const metrics = gridMetrics();
      viewport.querySelectorAll('.jb-displaced').forEach(node => { node.classList.remove('jb-displaced'); node.style.transform = ''; });
      if (!solution || !metrics) return;
      const list = JBLauncher.items(kkc.data.homePages[ui.page], kkc.data.homeWidgets[ui.page], widgetSize);
      for (const [key, to] of Object.entries(solution.moves)) {
        const item = list.find(entry => entry.key === key), node = reorderElement(key);
        if (!item || !node) continue;
        node.classList.add('jb-displaced');
        node.style.transform = `translate(${(to.x - item.x) * metrics.cellW}px,${(to.y - item.y) * metrics.cellH}px)`;
      }
    }
    function requestReorder(key, moving) {
      const source = kkc.dragState;
      if (source.wsReorder?.key === key) return source.wsReorder.solution;
      if (source.wsPending === key) return null;
      clearTimeout(source.wsReorderTimer); source.wsPending = key;
      if (source.wsReorder) { source.wsReorder = null; showReorder(null); }
      source.wsReorderTimer = setTimeout(() => {
        if (kkc.dragState !== source || source.wsPending !== key) return;
        const list = JBLauncher.items(kkc.data.homePages[ui.page], kkc.data.homeWidgets[ui.page], widgetSize);
        const solution = JBLauncher.solve(list, moving, source.wsDirection || [0, 0]);
        source.wsReorder = {key, solution, moving}; source.wsPending = '';
        showReorder(solution);
        if (source.lastPointer) updateDragOutline(...source.lastPointer);
      }, JBLauncher.REORDER_TIMEOUT);
      return null;
    }
    function clearReorder() { const source = kkc.dragState; if (!source) return; clearTimeout(source.wsReorderTimer); source.wsPending = ''; if (source.wsReorder) { source.wsReorder = null; showReorder(null); } }
    function dragOutlineTarget(x, y) {
      const source = kkc.dragState;
      if (!source || ui.overlay) return null;
      source.wsCandidate = null;
      if (source.lastPointer) source.wsDirection = [Math.sign(x - source.lastPointer[0]), Math.sign(y - source.lastPointer[1])];
      source.lastPointer = [x, y];
      const target = document.elementFromPoint(x, y), grid = target?.closest('.home-grid:not([inert])');
      if (source.widgetType) {
        if (!grid) return null;
        const rect = grid.getBoundingClientRect(), oldWidget = source.type === 'widget' ? kkc.data.homeWidgets[source.page].find(widget => widget.id === source.id) : null;
        const column = Math.round((x - rect.left - 6 - source.grabOffset.x) / ((rect.width - 12) / 4)), row = Math.round((y - rect.top - 5 - source.grabOffset.y) / ((rect.height - 5) / 4));
        const size = widgetSize(oldWidget || source.widgetType), outline = {key: `w:${ui.page}:${column}:${row}`, container: grid, style: `grid-column:${column + 1}/span ${size.width};grid-row:${row + 1}/span ${size.height}`};
        if (widgetFits(ui.page, column, row, oldWidget || source.widgetType, oldWidget?.id || '')) { clearReorder(); return outline; }
        const movingKey = oldWidget && source.page === ui.page ? `w${oldWidget.id}` : 'new';
        source.wsCandidate = {key: outline.key, moving: {key: movingKey, x: column, y: row, w: size.width, h: size.height}};
        return requestReorder(outline.key, source.wsCandidate.moving) ? outline : null;
      }
      const slot = target?.closest('[data-home-slot],[data-dock-slot]');
      const occupant = slot?.querySelector('.launcher-icon:not(.drag-source-icon)');
      if (slot?.hasAttribute('data-home-slot')) {
        const index = Number(slot.dataset.homeSlot), outline = {key: `h:${ui.page}:${index}`, container: slot};
        const covered = kkc.data.homeWidgets[ui.page].some(widget => index % 4 >= widget.x && index % 4 < widget.x + widgetSize(widget).width && Math.floor(index / 4) >= widget.y && Math.floor(index / 4) < widget.y + widgetSize(widget).height);
        if (!occupant && !covered) { clearReorder(); return outline; }
        // Near an icon's centre the drop makes or fills a folder; elsewhere the occupant moves aside.
        if (occupant) { const box = occupant.querySelector('.app-icon')?.getBoundingClientRect(); if (box && JBLauncher.folderZone({x, y}, {x: box.left + box.width / 2, y: box.top + box.height / 2}, box.width)) { clearReorder(); return null; } }
        if (ICSLauncherFolders.folder(kkc.data, source.id) && occupant?.dataset.folderId) return null;
        const movingKey = source.type === 'home' && source.page === ui.page ? `s${source.slot}` : 'new';
        source.wsCandidate = {key: outline.key, moving: {key: movingKey, x: index % 4, y: Math.floor(index / 4), w: 1, h: 1}};
        return requestReorder(outline.key, source.wsCandidate.moving) ? outline : null;
      }
      if (!slot || occupant) return null;
      return {key: `d:${slot.dataset.dockSlot}`, container: slot};
    }
    function updateDragOutline(x, y) {
      const target = dragOutlineTarget(x, y), source = kkc.dragState;
      if ((target?.key || '') === (source.outlineKey || '')) return;
      source.outlineKey = target?.key || '';
      screen.querySelectorAll('.drag-outline:not(.outline-fading)').forEach(node => { node.classList.add('outline-fading'); setTimeout(() => node.remove(), 900); });
      if (!target) return;
      const outline = document.createElement(source.widgetType ? 'div' : 'span');
      outline.className = source.widgetType ? 'drag-outline widget-outline' : 'drag-outline icon-outline';
      outline.setAttribute('aria-hidden', 'true');
      if (source.widgetType) outline.style.cssText = target.style; else outline.innerHTML = `${appIcon(source.id)}<span class="outline-label">&nbsp;</span>`;
      target.container.append(outline);
      requestAnimationFrame(() => outline.classList.add('outline-visible'));
    }
    const clearDragOutlines = () => screen.querySelectorAll('.drag-outline').forEach(node => node.remove());
    /* DragLayer.animateView: the drag view settles into its final cell (or back to its origin);
       DeleteDropTarget shrinks it into Remove; FolderIcon draws it into the folder preview. */
    function landGhost(ghost, destination, trashRect) {
      const finish = () => ghost.remove();
      if (!destination || reducedMotion?.matches || document.hidden) return finish();
      const screenRect = screen.getBoundingClientRect(), k = screenRect.width / screen.clientWidth || 1;
      const local = rect => ({left: (rect.left - screenRect.left) / k, top: (rect.top - screenRect.top) / k, width: rect.width / k, height: rect.height / k});
      const from = local(ghost.getBoundingClientRect());
      ghost.getAnimations().forEach(animation => animation.cancel());
      Object.assign(ghost.style, {transform: 'none', translate: 'none', transformOrigin: '0 0'});
      const base = local(ghost.getBoundingClientRect());
      let target, options, hidden = null;
      if (destination.trash) {
        if (!trashRect) return finish();
        const bin = local(trashRect), width = from.width * .1, height = from.height * .1;
        target = {left: bin.left + bin.width / 2 - width / 2, top: bin.top + bin.height / 2 - height / 2, width, height};
        options = {duration: 250, motion: 'decelerate2', fade: {to: .1, curve: 'decelerateCubic'}};
      } else {
        const element = dragDestination(destination);
        if (!element) return finish();
        const box = destination.widget ? element : element.querySelector('.app-icon') || element;
        target = local(box.getBoundingClientRect());
        if (!destination.widget && box.classList.contains('launcher-folder-icon') && !ghost.querySelector('.launcher-folder-icon')) {
          const size = target.width * .63;
          target = {left: target.left + target.width / 2 - size / 2, top: target.top + target.height / 2 - size / 2, width: size, height: size};
          options = {duration: 400, motion: 'decelerate2', fade: {to: .5, curve: 'accelerate2'}};
        } else {
          options = {duration: ICSTransitions.dropDuration(Math.hypot(target.left - from.left, target.top - from.top))};
          hidden = element; element.style.visibility = 'hidden';
        }
      }
      const animation = ICSTransitions.fly(ghost, base, from, target, options);
      if (!animation) { finish(); if (hidden) hidden.style.visibility = ''; return; }
      animation.finished.catch(() => {}).then(() => { finish(); if (hidden) hidden.style.visibility = ''; });
    }
    function dragDestination(destination) {
      const grid = page => page === ui.page ? viewport.querySelector(`.home-grid[data-home-page="${page}"]`) : null;
      if (destination.widget) return grid(destination.page)?.querySelector(`.home-widget[data-widget-id="${CSS.escape(destination.widget)}"]`) || null;
      if (destination.type === 'home') return grid(destination.page)?.querySelector(`[data-home-slot="${destination.slot}"] .launcher-icon`) || null;
      if (destination.type === 'dock') return viewport.querySelector(`[data-dock-slot="${destination.slot}"] .launcher-icon`);
      if (destination.type === 'folder') {
        const panel = ui.overlay === 'folder' && ui.folderId === destination.folderId ? overlayRoot.querySelector('.launcher-folder') : null;
        const count = ICSLauncherFolders.folder(kkc.data, destination.folderId)?.items.length || 0;
        if (panel) return panel.querySelector(`[data-folder-slot="${Math.min(destination.slot, count - 1)}"] .launcher-icon`);
        return [...viewport.querySelectorAll('[data-folder-id]')].find(button => button.dataset.folderId === destination.folderId && !button.closest('[inert]')) || null;
      }
      return null;
    }
    /* Folder.realTimeReorder: after hovering a cell for 150 ms, icons between the empty cell and the
       target slide over in 230 ms, each starting 30 ms later than the previous (decaying by 0.9). */
    function folderReorder(x, y, panel) {
      const source = kkc.dragState, folder = ICSLauncherFolders.folder(kkc.data, ui.folderId);
      if (!folder) return;
      const fromHere = source.type === 'folder' && source.folderId === ui.folderId;
      if (!fromHere && folder.items.length >= ICSLauncherFolders.capacity) return;
      const cells = [...panel.querySelectorAll('[data-folder-slot]')];
      const count = Math.min(cells.length, fromHere ? folder.items.length : folder.items.length + 1);
      if (source.reorderPanel !== panel) { source.reorderPanel = panel; source.folderGap = Math.min(fromHere ? source.slot : folder.items.length, count - 1); source.folderGapTarget = source.folderGap; }
      let nearest = 0, distance = Infinity;
      cells.slice(0, count).forEach((cell, index) => { const rect = cell.getBoundingClientRect(), d = Math.hypot(x - rect.left - rect.width / 2, y - rect.top - rect.height / 2); if (d < distance) { distance = d; nearest = index; } });
      if (nearest === source.folderGapTarget) return;
      source.folderGapTarget = nearest;
      clearTimeout(source.reorderTimer);
      source.reorderTimer = setTimeout(() => applyFolderGap(panel, nearest), 150);
    }
    function applyFolderGap(panel, gap) {
      const source = kkc.dragState, folder = ICSLauncherFolders.folder(kkc.data, ui.folderId);
      if (!source || !folder || source.reorderPanel !== panel || !panel.isConnected) return;
      const fromHere = source.type === 'folder' && source.folderId === ui.folderId, previous = source.folderGap;
      const cells = [...panel.querySelectorAll('[data-folder-slot]')], rects = cells.map(cell => cell.getBoundingClientRect());
      const k = screen.getBoundingClientRect().width / screen.clientWidth || 1;
      const remaining = folder.items.map((_, slot) => slot).filter(slot => !(fromHere && slot === source.slot));
      const moves = remaining.map((slot, order) => ({slot, from: order >= previous ? order + 1 : order, to: order >= gap ? order + 1 : order})).filter(move => move.from !== move.to && rects[move.to]);
      moves.sort((a, b) => Math.abs(a.from - previous) - Math.abs(b.from - previous));
      let delay = 0, step = 30;
      for (const move of moves) {
        const icon = cells[move.slot]?.querySelector('.launcher-icon');
        if (!icon) continue;
        const dx = (rects[move.to].left - rects[move.slot].left) / k, dy = (rects[move.to].top - rects[move.slot].top) / k;
        icon.style.transition = reducedMotion?.matches ? 'none' : `transform 230ms cubic-bezier(.37,0,.63,1) ${Math.round(delay)}ms`;
        icon.style.transform = dx || dy ? `translate(${dx}px,${dy}px)` : '';
        delay += step; step *= .9;
      }
      source.folderGap = gap;
    }
    function clearFolderDragFeedback(){screen.querySelectorAll('.folder-drop-target,.folder-reorder-target,.drag-source-icon,.drag-source-widget').forEach(node=>node.classList.remove('folder-drop-target','folder-reorder-target','drag-source-icon','drag-source-widget'));}
    function updateFolderDrag(x,y) {
      const source=kkc.dragState;if(!source||source.widgetType)return;
      screen.querySelectorAll('.folder-drop-target,.folder-reorder-target').forEach(node=>node.classList.remove('folder-drop-target','folder-reorder-target'));
      const target=document.elementFromPoint(x,y),panel=overlayRoot.querySelector('.launcher-folder');
      if(panel){
        const rect=panel.getBoundingClientRect(),inside=x>=rect.left&&x<=rect.right&&y>=rect.top&&y<=rect.bottom;
        if(!inside&&!source.folderExitTimer)source.folderExitTimer=setTimeout(()=>{if(kkc.dragState===source){ui.overlay='';renderOverlay();source.folderExitTimer=null;source.hoverFolder=null;}},800);
        else if(inside){clearTimeout(source.folderExitTimer);source.folderExitTimer=null;folderReorder(x,y,panel);}
        return;
      }
      const slot=target?.closest('[data-home-slot],[data-dock-slot]'),icon=slot?.querySelector('.launcher-icon');
      const sourceIsFolder=!!ICSLauncherFolders.folder(kkc.data,source.id);
      const sameSlot=slot&&(slot.hasAttribute('data-home-slot')?source.type==='home'&&source.page===ui.page&&source.slot===Number(slot.dataset.homeSlot):source.type==='dock'&&source.slot===Number(slot.dataset.dockSlot));
      const folderId=icon?.dataset.folderId;
      const box=icon?.querySelector('.app-icon')?.getBoundingClientRect(),inZone=!!box&&JBLauncher.folderZone({x,y},{x:box.left+box.width/2,y:box.top+box.height/2},box.width);
      if(icon&&inZone&&!sameSlot&&!sourceIsFolder&&icon.dataset.action!=='drawer')icon.classList.add('folder-drop-target');
      const hoverId=!sourceIsFolder&&!sameSlot&&inZone?folderId:null;
      if(hoverId!==source.hoverFolder){
        clearTimeout(source.folderHoverTimer);source.hoverFolder=hoverId;
        if(hoverId)source.folderHoverTimer=setTimeout(()=>{if(kkc.dragState===source&&ICSLauncherFolders.folder(kkc.data,hoverId)?.items.length<ICSLauncherFolders.capacity){ui.folderId=hoverId;ui.overlay='folder';renderOverlay();}},700);
      }
    }
    function finishDrag(x, y) {
      if (!kkc.dragState) return false;
      const source = kkc.dragState;
      let target = document.elementFromPoint(x, y);
      if(ui.overlay==='folder'&&!target?.closest('.launcher-folder')){ui.overlay='';renderOverlay();target=document.elementFromPoint(x,y);}
      const folderSlot=target?.closest('[data-folder-slot]');
      let homeSlot = target?.closest('[data-home-slot]');
      if (target?.closest('[data-resize-frame]')) homeSlot = target.closest('.home-grid')?.querySelector('[data-home-slot]');
      const grid = target?.closest('.home-grid');
      if (!homeSlot && grid) {
        const rect = grid.getBoundingClientRect();
        const column = Math.min(3, Math.max(0, Math.floor((x - rect.left) / rect.width * 4)));
        const row = Math.min(3, Math.max(0, Math.floor((y - rect.top) / rect.height * 4)));
        homeSlot = grid.querySelector(`[data-home-slot="${row * 4 + column}"]`);
      }
      const dockSlot = target?.closest('[data-dock-slot]');
      const pageButton = target?.closest('.page-indicators button');
      const remove = target?.closest('[data-drop-remove]');
      const trashRect = remove?.getBoundingClientRect();
      if (source.type === 'drawer' && target?.closest('[data-drop-info]')) {
        clearTimeout(source.edgeTimer); clearDragOutlines(); source.ghost.remove(); kkc.dragState = null; screen.classList.remove('dragging', 'dragging-from-drawer'); stripEmptyScreens(); save();
        openApp('settings'); ui.settingsApp = source.id; ui.sub = 'app-info'; render(); kkc.suppressClickUntil = Date.now() + 350;
        return true;
      }
      let destination = null;
      // Commit a reorder solution if the drop lands where it was computed.
      let committed = null;
      if (!ui.overlay && source.lastPointer) {
        updateDragOutline(x, y);
        const candidate = source.wsCandidate;
        if (candidate) {
          const solution = source.wsReorder?.key === candidate.key ? source.wsReorder.solution : JBLauncher.solve(JBLauncher.items(kkc.data.homePages[ui.page], kkc.data.homeWidgets[ui.page], widgetSize), candidate.moving, source.wsDirection || [0, 0]);
          if (solution) committed = {key: candidate.key, solution, moving: candidate.moving};
        }
      }
      if (committed) {
        const page = kkc.data.homePages[ui.page], sameIcon = !source.widgetType && source.type === 'home' && source.page === ui.page;
        if (sameIcon) page[source.slot] = null;
        kkc.data.homePages[ui.page] = JBLauncher.apply(page, kkc.data.homeWidgets[ui.page], committed.solution.moves);
        showReorder(null);
        if (sameIcon) { const slot = committed.moving.y * 4 + committed.moving.x; kkc.data.homePages[ui.page][slot] = source.id; homeSlot = null; destination = {type: 'home', page: ui.page, slot}; source.reorderHandled = true; }
      }
      if (source.reorderHandled) { /* placed above */ }
      else if (source.widgetType) {
        const oldWidget = source.type === 'widget' ? kkc.data.homeWidgets[source.page].find(widget => widget.id === source.id) : null;
        if (oldWidget) destination = {widget: oldWidget.id, page: source.page};
        if (remove && oldWidget) { kkc.data.homeWidgets[source.page] = kkc.data.homeWidgets[source.page].filter(widget => widget.id !== source.id); destination = {trash: true}; }
        else if (homeSlot) {
          const rect = homeSlot.closest('.home-grid').getBoundingClientRect();
          const column = Math.round((x - rect.left - 6 - source.grabOffset.x) / ((rect.width - 12) / 4));
          const row = Math.round((y - rect.top - 5 - source.grabOffset.y) / ((rect.height - 5) / 4));
          if (widgetFits(ui.page, column, row, oldWidget || source.widgetType, oldWidget?.id || '')) {
            if (oldWidget) {
              kkc.data.homeWidgets[source.page] = kkc.data.homeWidgets[source.page].filter(widget => widget.id !== source.id);
              oldWidget.x = column; oldWidget.y = row;
              kkc.data.homeWidgets[ui.page].push(oldWidget);
              destination = {widget: oldWidget.id, page: ui.page};
              // Launcher2 shows the resize frame after dropping a resizable widget.
              if (widgetSize(oldWidget).resize) ui.resizeWidget = oldWidget.id;
            }
            else { const added = addWidget(source.widgetType, column, row); if (added) { destination = {widget: added.id, page: ui.page}; if (widgetSize(added).resize) ui.resizeWidget = added.id; } }
          } else toast('This home screen is full');
        }
      } else {
        let result=null,attempt=null;
        const dropAt=location=>{attempt=location;return ICSLauncherFolders.drop(kkc.data,source,location);};
        if(remove)result={ok:ICSLauncherFolders.remove(kkc.data,source)};
        else if((folderSlot||target?.closest('.launcher-folder-grid'))&&source.reorderPanel&&source.reorderPanel===overlayRoot.querySelector('.launcher-folder'))result=dropAt({type:'folder',folderId:ui.folderId,slot:source.folderGap});
        else if(folderSlot)result=dropAt({type:'folder',folderId:ui.folderId,slot:Number(folderSlot.dataset.folderSlot)});
        else if(target?.closest('.launcher-folder-grid'))result=dropAt({type:'folder',folderId:ui.folderId,slot:ICSLauncherFolders.folder(kkc.data,ui.folderId).items.length});
        else if(homeSlot){
          const slot=Number(homeSlot.dataset.homeSlot);
          const covered=kkc.data.homeWidgets[ui.page].some(widget=>slot%4>=widget.x&&slot%4<widget.x+widgetSize(widget).width&&Math.floor(slot/4)>=widget.y&&Math.floor(slot/4)<widget.y+widgetSize(widget).height);
          if(!covered)result=dropAt({type:'home',page:ui.page,slot});
        }else if(dockSlot)result=dropAt({type:'dock',slot:Number(dockSlot.dataset.dockSlot)});
        else if(pageButton){
          const nextPage=Number(pageButton.dataset.id);
          const slot=kkc.data.homePages[nextPage].findIndex((id,index)=>id===null&&!kkc.data.homeWidgets[nextPage].some(widget=>index%4>=widget.x&&index%4<widget.x+widgetSize(widget).width&&Math.floor(index/4)>=widget.y&&Math.floor(index/4)<widget.y+widgetSize(widget).height));
          if(slot>=0){result=dropAt({type:'home',page:nextPage,slot});if(result.ok)ui.page=nextPage;}
          else result={ok:false,error:'This home screen is full'};
        }
        if(result?.error)toast(result.error);
        if(ui.overlay==='folder'&&!ICSLauncherFolders.folder(kkc.data,ui.folderId))ui.overlay='';
        // A folder that received the item may now sit where the target icon was.
        if(remove&&result?.ok)destination={trash:true};
        else if(result?.ok&&attempt)destination=attempt;
        else if(['home','dock','folder'].includes(source.type))destination=source;
      }
      clearTimeout(source.folderExitTimer);clearTimeout(source.folderHoverTimer);clearTimeout(source.reorderTimer);clearTimeout(source.wsReorderTimer);clearFolderDragFeedback();
      clearTimeout(source.edgeTimer); clearDragOutlines(); kkc.dragState = null; screen.classList.remove('dragging', 'dragging-from-drawer');
      const pageMap = stripEmptyScreens(); remapDestination(destination, pageMap);
      save(); render(); kkc.suppressClickUntil = Date.now() + 350;
      landGhost(source.ghost, destination, trashRect);
      return true;
    }
    function setHomePage(page) {
      ui.page = Math.max(kkc.dragState || ui.overview ? 0 : -1, Math.min(kkc.data.homePages.length - 1, page));
      const track = viewport.querySelector('.home-pages');
      if (!track) return;
      const home = viewport.querySelector('.kk-home');
      if (home) { home.style.removeProperty('--gnow-instant'); home.style.setProperty('--gnow', ui.page === -1 ? 1 : 0); home.classList.toggle('gel-now-open', ui.page === -1); home.querySelector('.gel-now-layer').inert = ui.page !== -1; }
      track.style.transition = '';
      track.style.transform = `translateX(${-Math.max(0, ui.page) * 100}%)`; snapResting(track);
      tweenWallpaperOffset(wallpaperOffset(ui.page)); setWallpaperPan(ui.page);
      track.querySelectorAll('.home-grid').forEach((grid, index) => { grid.inert = index !== ui.page && !ui.overview; grid.style.setProperty('--rel', index - ui.page); });
      viewport.querySelectorAll('.page-indicators button').forEach(button => button.classList.toggle('active', Number(button.dataset.id) === ui.page));
      screen.classList.add('show-page-indicator');
      clearTimeout(ui.pageIndicatorTimer);
      ui.pageIndicatorTimer = setTimeout(() => screen.classList.remove('show-page-indicator'), 800);
    }
    /* WallpaperService visibility: the engine draws only while its window shows (home and keyguard, or the picker's
       preview), and the launcher feeds it the workspace scroll as an x offset across the five pages. */
    function syncLiveWallpaper() {
      const preview = ui.view === 'live-wallpapers' && String(ui.sub || '').startsWith('preview:');
      const id = preview ? ui.sub.slice(8) : kkc.data.liveWallpaper?.id || '';
      const visible = !!id && (preview || (ui.view === 'settings' && ui.sub === 'easter') || ['home', 'lock'].includes(ui.view)) && !ui.sleeping && !ui.power;
      const key = id ? `${id}:${preview}` : '';
      if (kkc.liveWallpaper && kkc.liveWallpaper.key !== key) { kkc.liveWallpaper.destroy(); kkc.liveWallpaper = null; }
      if (key && !kkc.liveWallpaper) {
        kkc.liveWallpaper = LiveWallpapers.mount(liveLayer, id, {preview, offset: preview ? .5 : wallpaperOffset(ui.page, true), deviceWidth: 1080});
        if (kkc.liveWallpaper) kkc.liveWallpaper.key = key;
      }
      liveLayer.hidden = !visible; kkc.liveWallpaper?.pause(!visible);
      if (kkc.liveWallpaper && !preview && ui.view === 'home') kkc.liveWallpaper.setOffset(wallpaperOffset(ui.page, true));
      screen.classList.toggle('live-wallpaper', !!kkc.data.liveWallpaper?.id || preview);
    }
    function tweenWallpaperOffset(target) {
      if (!kkc.liveWallpaper) return;
      cancelAnimationFrame(kkc.liveOffsetTween);
      const from = kkc.liveWallpaper.offset ?? target, start = performance.now();
      const step = now => { const t = Math.min(1, (now - start) / 350), value = from + (target - from) * (1 - Math.pow(1 - t, 3)); kkc.liveWallpaper?.setOffset(value); if (kkc.liveWallpaper) kkc.liveWallpaper.offset = value; if (t < 1) kkc.liveOffsetTween = requestAnimationFrame(step); };
      kkc.liveOffsetTween = requestAnimationFrame(step);
    }
    function moveHomePage(dx) {
      const content = viewport.querySelector('.home-pages');
      if (!content) return;
      const home = viewport.querySelector('.kk-home'), width = screen.clientWidth;
      // Scrolling into Google Now: the pane follows the finger and the workspace, dock and indicator slide away.
      if (home && (ui.page === -1 || (ui.page === 0 && dx > 0)) && !ui.overview) {
        const progress = ui.page === -1 ? Math.max(0, Math.min(1, 1 + dx / width)) : Math.max(0, Math.min(1, dx / width));
        home.style.setProperty('--gnow-instant', '1'); home.style.setProperty('--gnow', progress.toFixed(4));
        return;
      }
      const distance = Math.max(-(kkc.data.homePages.length - 1 - ui.page) * screen.clientWidth, Math.min(ui.page * screen.clientWidth, dx));
      content.style.transition = 'none';
      content.style.transform = `translateX(calc(${-ui.page * 100}% + ${distance}px))`;
      if (kkc.liveWallpaper) { const value = wallpaperOffset(ui.page - distance / screen.clientWidth, true); kkc.liveWallpaper.setOffset(value); kkc.liveWallpaper.offset = value; }
      setWallpaperPan(ui.page - distance / screen.clientWidth, false);
    }
    function finishHomePage(dx) {
      const nextPage = Math.max(ui.overview ? 0 : -1, Math.min(kkc.data.homePages.length - 1, ui.page + (dx < 0 ? 1 : -1)));
      screen.classList.remove('page-swiping');
      kkc.suppressClickUntil = Date.now() + 350;
      setHomePage(Math.abs(dx) > dp(50) ? nextPage : ui.page);
    }
    function finishDrawerPage(dx) {
      const [first, last] = drawerRange();
      const nextPage = Math.max(first,Math.min(last,ui.drawerPage + (dx < 0 ? 1 : -1)));
      kkc.suppressClickUntil = Date.now() + 350;
      if (Math.abs(dx) > dp(50) && nextPage !== ui.drawerPage) {
        ui.drawerPage = nextPage; render();
        viewport.querySelector('.drawer-page')?.animate([{transform:`translateX(${dx < 0 ? '100%' : '-100%'})`,opacity:.5},{transform:'translateX(0)',opacity:1}],{duration:210,easing:'ease-out'});
      } else {
        const page = viewport.querySelector('.drawer-page');
        if (page) { page.style.transition = 'transform .18s ease-out'; page.style.transform = ''; }
      }
    }
    return {dragSource, startDrag, addExtraEmptyScreen, stripEmptyScreens, remapDestination, moveGhost, gridMetrics, reorderElement, showReorder, requestReorder, clearReorder, dragOutlineTarget, updateDragOutline, clearDragOutlines, landGhost, dragDestination, folderReorder, applyFolderGap, clearFolderDragFeedback, updateFolderDrag, finishDrag, setHomePage, syncLiveWallpaper, tweenWallpaperOffset, moveHomePage, finishHomePage, finishDrawerPage};
  }

  /* Moved from kk-core.js (docs/tools/core-move.cjs): the core calls these through widgetsApi(c). The
     core's changing bindings (data) are read through the context. */
  function widgetsApi(kkc) {
    const {clock, deviceDate, fullDate, i18n, nextAlarmLabel, overlayRoot, render, safe, save, screen, ui,
      viewport, widgetSize} = kkc;
    function restoreWidgetScroll() {
      ui.widgetScroll = ui.widgetScroll || {};
      viewport.querySelectorAll('.home-widget .calw-list').forEach(list => {
        const id = list.closest('.home-widget').dataset.widgetId;
        list.scrollTop = ui.widgetScroll[id] || 0;
      });
    }
    function analogClock() {
      const now = deviceDate();
      return `<div class="analog-clock" aria-label="${clock()}"><img class="clock-dial" src="assets/appwidget_clock_dial.png" alt=""><img class="clock-hour" src="assets/appwidget_clock_hour.png" alt="" style="transform:rotate(${(now.getHours() % 12) * 30 + now.getMinutes() / 2}deg)"><img class="clock-minute" src="assets/appwidget_clock_minute.png" alt="" style="transform:rotate(${now.getMinutes() * 6}deg)"></div>`;
    }
    // Drawer and drag previews use the providers' original previewImage artwork where AOSP has one.
    function widgetArt(type) {
      if (type === 'analog') return analogClock();
      if (type === 'digitalclock') return '<img class="widget-preview-image" src="assets/jbclock-appwidget_digital_clock_preview.png" alt="">';
      if (type === 'digital') return `<strong class="widget-time">${clock()}</strong><span>${fullDate()}</span>`;
      if (type === 'calendar') return '<img class="widget-preview-image" src="assets/calwidget-calendar_widget_preview.png" alt="">';
      if (type === 'weather') return '<strong class="widget-weather">☀ 22°</strong><span>Sunny · San Francisco</span>';
      // Launcher3 shows the provider's previewImage (Music2's) in the widget tray.
      if (type === 'music') return '<img class="widget-preview-image" src="assets/pmw-widget_preview_music.png" alt="">';
      if (type === 'power') return `<div class="power-widget">${[['wifi','wifi'],['bluetooth','bluetooth'],['gps','gps'],['autoSync','sync'],['brightness','brightness']].map(([key,asset]) => `<span class="power-cell ${kkc.data.settings[key] ? 'enabled' : ''}"><img src="assets/power-${asset}-${key === 'brightness' ? kkc.data.settings.brightness > 70 ? 'full' : kkc.data.settings.brightness > 25 ? 'half' : 'off' : kkc.data.settings[key] ? 'on' : 'off'}.png" alt=""><i></i></span>`).join('')}</div>`;
      return '<img class="widget-preview-image" src="assets/gallery-widget_preview.png" alt="">';
    }
    /* DeskClock 4.3 digital_appwidget / digital_widget_time: bold sans-serif hours and thin minutes (widget_big_font_size
       80dp, scaled down when the widget is narrower than 160dp), then the condensed bold date and the grey next alarm. */
    function digitalClockWidget(tag = 'button') {
      const now = deviceDate(), alarm = nextAlarmLabel(), hour24 = !!kkc.data.settings.hour24;
      const hours = hour24 ? String(now.getHours()).padStart(2, '0') : String(now.getHours() % 12 || 12), minutes = `:${String(now.getMinutes()).padStart(2, '0')}`;
      const attrs = tag === 'button' ? ' data-action="open-app" data-app="clock"' : '';
      return `<${tag} class="jbw-digital"${attrs} aria-label="${safe(clock())}"><span class="jbw-digital-time" aria-hidden="true"><b>${safe(hours)}</b><i>${safe(minutes)}</i></span><span class="jbw-digital-date"><span>${safe(now.toLocaleDateString(i18n.locale(), {weekday: 'short', month: 'short', day: 'numeric'}))}</span>${alarm ? `<span class="jbw-digital-alarm"><img src="assets/jbclock-ic_alarm_small.png" alt="">${safe(alarm)}</span>` : ''}</span></${tag}>`;
    }
    function widgetFits(page, x, y, type, ignoredId = '') {
      const {width, height} = widgetSize(type);
      if (x < 0 || y < 0 || x + width > 4 || y + height > 4) return false;
      for (let row = y; row < y + height; row++) for (let column = x; column < x + width; column++) {
        if (kkc.data.homePages[page][row * 4 + column]) return false;
      }
      return !kkc.data.homeWidgets[page].some(widget => widget.id !== ignoredId && x < widget.x + widgetSize(widget).width && x + width > widget.x && y < widget.y + widgetSize(widget).height && y + height > widget.y);
    }
    function addWidget(type, x = null, y = null) {
      const spots = x === null ? Array.from({length:16}, (_, i) => [i % 4, Math.floor(i / 4)]) : [[x,y]];
      const spot = spots.find(([column,row]) => widgetFits(ui.page, column, row, type));
      if (!spot) return false;
      const widget = {id:`widget-${Date.now()}`,type,x:spot[0],y:spot[1]};
      // Gallery2 declares a configure activity; the widget stays empty until it finishes.
      if (type === 'photo') { widget.source = null; ui.photoWidgetSetup = {page: ui.page, id: widget.id}; ui.overlay = 'widget-photo-type'; }
      kkc.data.homeWidgets[ui.page].push(widget);
      save(); return widget;
    }
    function stepPhotoStack(id, direction) {
      const widget = kkc.data.homeWidgets.flat().find(item => item.id === id);
      if (!widget) return;
      const count = ICSWidgets.photoItems(kkc.data, widget).length;
      if (count < 2) { render(); return; }
      ui.photoStacks = ui.photoStacks || {};
      ui.photoStacks[id] = ICSWidgets.wrap((ui.photoStacks[id] || 0) + direction, count);
      render();
      const stack = viewport.querySelector(`[data-photo-stack="${CSS.escape(id)}"]`);
      if (stack) stack.classList.add(direction > 0 ? 'stack-next' : 'stack-previous');
    }
    // Leaving WidgetConfigure without a choice removes the pending widget, as on Android.
    function cancelPhotoWidget() {
      const setup = ui.photoWidgetSetup;
      if (setup) kkc.data.homeWidgets[setup.page] = kkc.data.homeWidgets[setup.page].filter(widget => widget.id !== setup.id);
      ui.photoWidgetSetup = null; ui.overlay = ''; save(); render();
    }
    // Created on first use: the first render runs before this point of the script.
    function clingLayerRoot() { let node = screen.querySelector('#cling-layer'); if (!node) { node = document.createElement('div'); node.id = 'cling-layer'; screen.append(node); } return node; }
    function clingTarget(kind) {
      const base = clingLayerRoot().getBoundingClientRect();
      // Cling.getWorkspaceCutOutBounds: the screen centre, 30 dp higher.
      if (kind === 'workspace') return {circle: [base.width / 2, base.height / 2 - LauncherClings.RING.lift], radius: LauncherClings.RING.outer};
      if (kind !== 'folder') return {};
      const folder = overlayRoot.querySelector('.launcher-folder')?.getBoundingClientRect();
      return folder ? {rect: {left: folder.left - base.left, top: folder.top - base.top, right: folder.right - base.left, bottom: folder.bottom - base.top}} : {};
    }
    function placeCling(root, kind) { LauncherClings.cut(root, clingTarget(kind)); }
    function syncClings() {
      let kind = ui.power || ui.locked || ui.sleeping ? '' : LauncherClings.wanted(ui, kkc.data.clings);
      if (kind === 'folder' && ui.folderSettled !== ui.folderId) kind = '';
      // initCling(..., dimNavBarVisibility): the launcher asks for SYSTEM_UI_FLAG_LOW_PROFILE while a cling shows.
      screen.classList.toggle('kk-lights-out', !!kind);
      const current = clingLayerRoot().querySelector('.cling:not(.cling-leaving)');
      if (current?.dataset.cling === kind) { placeCling(current, kind); return; }
      current?.remove();
      if (!kind) return;
      clingLayerRoot().insertAdjacentHTML('beforeend', LauncherClings.markup(kind, key => i18n.t(key)));
      const root = clingLayerRoot().lastElementChild;
      placeCling(root, kind);
      // Cling.show: the first run cling appears at once, the workspace cling fades its content in, the folder one fades.
      if (kind === 'folder') LauncherClings.show(root);
      if (kind === 'workspace') { const content = root.querySelector('.kk-cling-content'); content?.animate?.([{opacity: 0}, {opacity: 1}], {duration: LauncherClings.SHOW}); }
      setTimeout(() => { if (root.isConnected) placeCling(root, kind); }, 450);
    }
    function positionFolder() {
      const panel=overlayRoot.querySelector('.launcher-folder');if(!panel)return;
      const icon=[...viewport.querySelectorAll('[data-folder-id]')].find(button=>button.dataset.folderId===ui.folderId&&!button.closest('[inert]'));
      const screenRect=screen.getBoundingClientRect(),rect=icon?.getBoundingClientRect();
      const scale=screenRect.width/screen.clientWidth;
      const x=rect?(rect.left+rect.width/2-screenRect.left)/scale:screen.clientWidth/2;
      const y=rect?(rect.top+rect.height/2-screenRect.top)/scale:screen.clientHeight/2;
      const left=Math.max(8,Math.min(screen.clientWidth-panel.offsetWidth-8,x-panel.offsetWidth/2));
      const top=Math.max(30,Math.min(screen.clientHeight-55-panel.offsetHeight,y-panel.offsetHeight/2));
      panel.style.left=left+'px';panel.style.top=top+'px';panel.style.setProperty('--folder-origin',`${x-left}px ${y-top}px`);
    }
    return {restoreWidgetScroll, analogClock, widgetArt, digitalClockWidget, widgetFits, addWidget, stepPhotoStack, cancelPhotoWidget, clingLayerRoot, clingTarget, placeCling, syncClings, positionFolder};
  }

  const spec = {
    api: c => Object.assign(launcherApi(c), widgetsApi(c)),
    render: c => scope(c).render(),
    action: (name, el, event, c) => scope(c).action(name, el, event),
    submit: (form, event, c) => scope(c).submit(form, event),
    input: (event, c) => scope(c).input(event),
    overlay: c => scope(c).overlay(),
    back: c => scope(c).back()
  };
  if (window.KK) for (const id of ['home', 'drawer']) KK.register(id, spec);
})();
