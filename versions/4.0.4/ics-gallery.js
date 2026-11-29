/* Gallery (IMM76I Gallery2.apk), moved out of simulator.js (docs/plans/engine-migration.md). media.js draws the albums,
   the photo page, the crop screen and the dialogs (also the Camera's), ics-movie.js the MovieActivity; this module is
   the app around them:
   - albums, the photo page (a sideways swipe or the computer's arrow keys move through the album, the slideshow moves
     every 3 s), zoom, rotate, Crop (CropImage saves a cropped copy beside the picture), Delete, Set as wallpaper, Share
     to Messaging, the clips' movie player
   - the albums' cluster spinner (Albums, Locations, Times, People, Tags), an album's Group by (its clusters in an
     AlbumSetPage), Set picture as (Contact photo through Contacts' picker, Wallpaper through CropImage)
   - GET_CONTENT for Email's and Gmail's Attach file and Talk's Change picture: a picked picture goes back to the app that asked; Back returns
     without one. */
(() => {
  'use strict';
  let movieCtl = null;

  function galleryStep(c, direction) {
    const {ui, data, render} = c;
    const items=ICSMedia.photos(data,ui.galleryAlbum); if(!items.length)return;
    const index=Math.max(0,items.findIndex(p=>p.id===ui.selectedPhoto));
    ui.selectedPhoto=items[(index+direction+items.length)%items.length].id;ui.galleryZoom=false;render();
  }

  // What a selection can pick: the album set's groups or the album's pictures; the pictures behind a selection.
  function selectable(cx) {
    const {ui, data} = cx;
    if (ui.gallerySel?.mode === 'items') return ICSMedia.photos(data, ui.galleryAlbum).map(p => p.id);
    const scoped = ui.sub === 'albumset', cluster = scoped ? ui.galleryScopeCluster || 'album' : ui.galleryCluster || 'album';
    return ICSMedia.groups(data, cluster, scoped ? ui.galleryScope || '' : '').map(g => g.key);
  }
  function selectedPhotos(cx) {
    const {ui, data} = cx, ids = ui.gallerySel?.ids || [];
    if (ui.gallerySel?.mode === 'items') return data.photos.filter(p => ids.includes(p.id));
    const seen = new Set(); return ids.flatMap(key => ICSMedia.photos(data, key)).filter(p => !seen.has(p.id) && seen.add(p.id));
  }
  ICS.register('gallery', {
    scroller: '.gallery-scroll',
    // CropImage's CropView owns its drags: they never reach the screen's swipe and long-press handling.
    init(c) {
      c.screen.addEventListener('pointerdown', event => {
        const {ui} = c;
        if (ui.view !== 'gallery' || !ui.galleryCrop || ui.overlay || (event.pointerType === 'mouse' && event.button !== 0)) return;
        const frame = event.target.closest('.gallery-crop')?.querySelector('[data-crop-frame]');
        if (!frame || event.target.closest('button')) return;
        if (ICSMedia.cropDrag(event, frame, ui.galleryCrop, () => {})) { event.stopPropagation(); event.preventDefault(); }
      }, true);
    },
    open(c) { c.ui.galleryPick = ''; c.ui.photoEdit = null; c.ui.gallerySel = null; },
    render(c) { const {data, ui, i18n} = c; return ICSMedia.gallery(data,ui,key=>i18n.t(key),i18n.language); },
    // The Gallery's and the Camera's dialogs (media.js).
    overlay(c) {
      const {ui, data, i18n} = c;
      if (ui.overlay.startsWith('gallery-') || ui.overlay.startsWith('camera-')) return ICSMedia.overlay(data,ui,key=>i18n.t(key),i18n.locale(),i18n.language);
    },
    // A clip's MovieActivity (ics-movie.js): its controller is rebuilt when its root is redrawn.
    rendered(cx) {
      const {ui, data, viewport, render} = cx;
      if (movieCtl && !viewport.querySelector('[data-icm]')?.isSameNode(movieCtl.root)) { movieCtl.destroy(); movieCtl = null; }
      const icm = viewport.querySelector('[data-icm]'), clip = data.photos.find(p => p.id === ui.selectedPhoto);
      if (icm && clip && !movieCtl) movieCtl = {...ICSMovie.attach(icm, {photo: clip, ui, rerender: render, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches}), root: icm};
    },
    action(action, button, cx) {
      const {ui, data, save, render, renderOverlay, toast, openApp, clone} = cx, {id} = button.dataset;
      switch (action) {
        case 'gallery-camera': openApp('camera'); break;
        // Selection mode: the picked albums (cluster keys) or pictures, Select all / Deselect all, and what they can do.
        case 'gallery-set-menu': ui.overlay='gallery-set-menu';renderOverlay();break;
        case 'gallery-unsupported': ui.overlay='';renderOverlay();toast('This feature is not part of the simulator.');break;
        case 'gallery-sel-start': ui.overlay='';renderOverlay();ui.gallerySel={mode:id,ids:[]};ui.gallerySelAll=false;render();break;
        case 'gallery-sel-done': ui.gallerySel=null;render();break;
        case 'gallery-sel-toggle': {const s=ui.gallerySel;if(!s)break;const key=s.mode==='items'?Number(id):id;s.ids=s.ids.includes(key)?s.ids.filter(x=>x!==key):[...s.ids,key];ui.gallerySelAll=s.ids.length===selectable(cx).length;render();break;}
        case 'gallery-sel-menu': ui.overlay='gallery-sel-menu';renderOverlay();break;
        case 'gallery-sel-all': {const s=ui.gallerySel;if(!s)break;s.ids=id==='all'?selectable(cx):[];ui.gallerySelAll=id==='all';ui.overlay='';renderOverlay();render();break;}
        case 'gallery-sel-more': ui.overlay='gallery-sel-more';renderOverlay();break;
        case 'gallery-sel-delete': ui.overlay='gallery-sel-confirm';renderOverlay();break;
        case 'gallery-sel-delete-ok': {const gone=new Set(selectedPhotos(cx).map(p=>p.id));data.photos=data.photos.filter(p=>!gone.has(p.id));save();ui.gallerySel=null;ui.overlay='';renderOverlay();render();break;}
        case 'gallery-sel-share': {const first=selectedPhotos(cx)[0];if(!first)break;ui.selectedPhoto=first.id;ui.overlay='gallery-share';renderOverlay();break;}
        case 'gallery-sel-rotate': {const gone=new Set(ui.gallerySel?.ids||[]);data.photos.forEach(p=>{if(gone.has(p.id))p.rotation=((p.rotation||0)+Number(id)+360)%360;});save();ui.overlay='';renderOverlay();render();break;}
        // A one-picture operation opens on its photo page, as PhotoPage would after the action mode.
        case 'gallery-sel-single': {const one=selectedPhotos(cx)[0];ui.overlay='';renderOverlay();if(!one)break;ui.gallerySel=null;ui.selectedPhoto=one.id;ui.sub='photo';render();const b=document.createElement('button');b.dataset.action=id;b.dataset.id=String(one.id);cx.viewport.firstElementChild.append(b);b.click();b.remove();break;}
        case 'gallery-album': ui.galleryAlbum=id; ui.sub='album';ui.gallerySlideshow=false;ui.gallerySel=null;render();break;
        // GET_CONTENT hands the picture back to whichever app asked: Email or Gmail.
        case 'gallery-pick': { const photo = data.photos.find(p => p.id === Number(id)), caller = ui.galleryPick; ui.galleryPick = ''; ui.sub = ''; openApp(caller, true); if (caller === 'talk') { if (photo) data.talkAvatar = clone(photo); ui.gaSub = 'status'; save(); render(); break; } if (caller === 'gmail') ICSGmail.attach(cx.gmailContext(), photo); else ICSEmail.attach(cx.emailContext(), photo); render(); break; }
        case 'gallery-pick-cancel': { const caller = ui.galleryPick || 'email'; ui.galleryPick = ''; ui.sub = ''; openApp(caller, true); break; }
        case 'photo': ui.selectedPhoto=Number(id);if(!ICSMedia.photos(data,ui.galleryAlbum).some(p=>p.id===Number(id)))ui.galleryAlbum=ICSMedia.album(data.photos.find(p=>p.id===Number(id))||{});ui.sub='photo';ui.galleryZoom=false;render();break;
        case 'gallery-step': galleryStep(cx, Number(id));break;
        case 'gallery-photo-zoom': ui.galleryZoom=!ui.galleryZoom;render();break;
        case 'gallery-menu': case 'gallery-share': case 'gallery-details': ui.overlay=action;renderOverlay();break;
        case 'gallery-cluster-menu': ui.overlay='gallery-cluster';renderOverlay();break;
        case 'gallery-cluster': ui.galleryCluster=id;ui.overlay='';renderOverlay();ui.sub='';render();break;
        case 'gallery-groupby': ui.overlay='gallery-groupby';renderOverlay();break;
        // AlbumPage.doCluster: the album's pictures clustered in an AlbumSetPage.
        case 'gallery-groupby-pick': ui.overlay='';renderOverlay();ui.galleryScope=ui.galleryAlbum;ui.galleryScopeCluster=id;ui.sub='albumset';render();break;
        case 'gallery-setas': ui.selectedPhoto=Number(id)||ui.selectedPhoto;ui.overlay='gallery-setas';renderOverlay();break;
        // Wallpaper: CropImage with set-as-wallpaper; Contact photo: Contacts' picker, then the picture is the contact's.
        case 'gallery-setas-pick': ui.overlay='';renderOverlay();if(id==='wallpaper'){ui.galleryZoom=false;ui.gallerySlideshow=false;ui.galleryCrop={...ICSMedia.cropDefault(),purpose:'wallpaper'};}else ui.sub='setas-contact';render();break;
        case 'gallery-setas-contact': {const person=(data.contacts||[]).find(p=>String(p.id)===String(id));if(person){person.photo=ui.selectedPhoto;save();}ui.sub='photo';render();break;}
        // PhotoPage's Crop starts CropImage; Crop saves <name>-<n>.jpg beside the picture with its title and date
        // (saveLocalImage), and REQUEST_CROP's result shows the new picture. Cancel, Up and Back leave it unsaved.
        case 'gallery-crop': {const photo=data.photos.find(p=>p.id===Number(id));ui.overlay='';if(photo&&!photo.video){ui.selectedPhoto=photo.id;ui.galleryZoom=false;ui.gallerySlideshow=false;ui.galleryCrop=ICSMedia.cropDefault();}render();break;}
        case 'gallery-crop-cancel': ui.galleryCrop=null;render();break;
        case 'gallery-crop-save': {
          const photo=data.photos.find(p=>p.id===ui.selectedPhoto),c=ui.galleryCrop;
          if(!photo||!c){ui.galleryCrop=null;render();break;}
          // Set picture as › Wallpaper: the selection becomes the wallpaper ("Setting wallpaper…"), no copy is saved.
          if(c.purpose==='wallpaper'){
            ui.overlay='gallery-wallpaper-saving';renderOverlay();
            setTimeout(()=>{const data=cx.data;data.wallpaper=11;delete data.liveWallpaper;data.customWallpaper=photo.colors;data.customWallpaperPhoto={...clone(photo),id:Date.now(),source:clone(photo),crop:{x:c.x,y:c.y,w:c.w,h:c.h},rotation:0,zoom:1};save();ui.galleryCrop=null;if(ui.overlay==='gallery-wallpaper-saving')ui.overlay='';render();renderOverlay();},600);
            break;
          }
          ui.overlay='gallery-crop-saving';renderOverlay();
          setTimeout(()=>{
            const data=cx.data, copy={...clone(photo),id:Date.now(),album:ICSMedia.album(photo),source:clone(photo),crop:{x:c.x,y:c.y,w:c.w,h:c.h},rotation:0,zoom:1};
            data.photos.splice(Math.max(0,data.photos.indexOf(photo)),0,copy);save();
            ui.selectedPhoto=copy.id;ui.galleryCrop=null;if(ui.overlay==='gallery-crop-saving')ui.overlay='';render();renderOverlay();
          },600);
          break;
        }
        case 'gallery-rotate': {const photo=data.photos.find(p=>p.id===ui.selectedPhoto);if(photo)photo.rotation=((photo.rotation||0)+Number(id)+360)%360;save();ui.overlay='';render();break;}
        case 'gallery-slideshow': {const items=ICSMedia.photos(data,ui.galleryAlbum);if(!items.length)break;if(ui.sub!=='photo')ui.selectedPhoto=items[0].id;ui.sub='photo';ui.overlay='';ui.gallerySlideshow=true;ui.gallerySlideAt=Date.now();render();break;}
        case 'gallery-stop': ui.gallerySlideshow=false;render();break;
        case 'gallery-share-message': {const photo=data.photos.find(p=>p.id===ui.selectedPhoto);if(!photo)break;openApp('messaging');ui.sub='new';cx.messageDraft().attachment=clone(photo);save();render();break;}
        case 'photo-delete': ui.selectedPhoto=Number(id);ui.overlay='gallery-delete';renderOverlay();break;
        case 'gallery-confirm-delete': {
          const items=ICSMedia.photos(data,ui.galleryAlbum);const index=items.findIndex(p=>p.id===ui.selectedPhoto);
          data.photos=data.photos.filter(p=>p.id!==ui.selectedPhoto);save();ui.overlay='';
          const remaining=ICSMedia.photos(data,ui.galleryAlbum);if(remaining.length)ui.selectedPhoto=remaining[Math.min(index,remaining.length-1)].id;else ui.sub='album';
          render();toast('Photo deleted');break;
        }
        case 'photo-wallpaper': {const photo=data.photos.find(p=>p.id===Number(id));if(!photo)break;data.wallpaper=11;delete data.liveWallpaper;data.customWallpaper=photo.colors;data.customWallpaperPhoto=clone(photo);save();ui.overlay='';render();toast('Wallpaper set');break;}
        case 'gallery-movie': ui.sub='movie';ui.galleryMovie=null;render();break;
        default: return false;
      }
      return true;
    },
    // A long press on an album or a picture starts the selection with it picked.
    contextmenu(event, c) {
      const {ui, render} = c, slot = ui.view === 'gallery' && !ui.overlay && !ui.galleryPick && ['', 'albumset', 'album'].includes(ui.sub || '') && event.target.closest?.('[data-gallery-hold]');
      if (!slot) return;
      event.preventDefault();
      const mode = ui.sub === 'album' ? 'items' : 'sets', key = mode === 'items' ? Number(slot.dataset.galleryHold) : slot.dataset.galleryHold;
      if (ui.gallerySel?.mode !== mode) ui.gallerySel = {mode, ids: []};
      if (!ui.gallerySel.ids.includes(key)) ui.gallerySel.ids.push(key);
      ui.gallerySelAll = ui.gallerySel.ids.length === selectable(c).length; render();
    },
    back(c) {
      const {ui, render, openApp} = c;
      // Photo Studio (ics-photo-studio.js) has its own back.
      if (ui.view === 'gallery' && ui.photoEdit && window.ICSPhotoStudio) return ICSPhotoStudio.back(c);
      // The action mode ends first.
      if (ui.view === 'gallery' && ui.gallerySel && !ui.overlay) { ui.gallerySel = null; render(); return true; }
      // The Gallery's picker (GET_CONTENT from Email's Attach file) returns without a picture.
      if (ui.view === 'gallery' && ui.galleryPick && !ui.sub && !ui.overlay) { const caller = ui.galleryPick; ui.galleryPick = ''; openApp(caller, true); return true; }
      if (ui.overlay === 'gallery-crop-saving' || ui.overlay === 'gallery-wallpaper-saving') return true;
      if (ui.overlay) return false;
      if (ui.view === 'gallery' && ui.galleryCrop) { ui.galleryCrop=null;render();return true; }
      if (ui.view === 'gallery' && ui.gallerySlideshow) { ui.gallerySlideshow=false;render();return true; }
      if (ui.view === 'gallery' && ui.sub === 'movie') { ui.sub='photo';ui.galleryMovie=null;render();return true; }
      if (ui.view === 'gallery' && ui.sub === 'photo') { ui.sub='album';ui.galleryZoom=false;render();return true; }
      if (ui.view === 'gallery' && ui.sub === 'setas-contact') { ui.sub='photo';render();return true; }
      // A clustered album set returns to its album; a cluster's album to its set.
      if (ui.view === 'gallery' && ui.sub === 'albumset') { ui.sub='album';ui.galleryAlbum=ui.galleryScope;render();return true; }
      if (ui.view === 'gallery' && ui.sub === 'album') { const k=ICSMedia.parseKey(ui.galleryAlbum); if (k && k.scope) { ui.sub='albumset';ui.galleryScope=k.scope;ui.galleryScopeCluster=k.cluster;render();return true; } }
      return false;
    },
    // The photo page follows a sideways drag and moves to the next or previous picture past 53 dp.
    pointermove(event, p, dx, dy, c) {
      const {ui, screen, viewport, dp} = c;
      if (ui.view==='gallery' && ui.sub==='photo' && !ui.overlay && p.target.closest('[data-gallery-swipe]') && Math.abs(dx)>dp(12) && Math.abs(dx)>Math.abs(dy)) {
        p.gallerySwiping=true;c.suppressClick(350);event.preventDefault();
        try{screen.setPointerCapture(event.pointerId);}catch{}
        const picture=viewport.querySelector('.gallery-image');if(picture)picture.style.transform=`translateX(${dx}px)`;return true;
      }
    },
    pointerup(event, p, dx, dy, c) {
      if (p.gallerySwiping) { if(Math.abs(dx)>c.dp(53))galleryStep(c, dx<0?1:-1);else c.render();c.suppressClick(350);return true; }
    },
    pointercancel(c) { const photo=c.viewport.querySelector('.gallery-image');if(photo)photo.style.transform=''; },
    key(event, c) {
      const {ui} = c;
      if(ui.view==='gallery' && ui.sub==='photo' && !ui.overlay && ['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();galleryStep(c, event.key==='ArrowLeft'?-1:1);return true;}
    },
    // The slideshow's next picture.
    tick(c) {
      const {ui} = c;
      if(ui.view==='gallery' && ui.sub==='photo' && ui.gallerySlideshow && !ui.overlay && Date.now()-ui.gallerySlideAt>=3000){ui.gallerySlideAt=Date.now();galleryStep(c, 1);}
    },
    clearData(c) { c.data.photos=c.clone(c.defaults.photos); }
  });
})();
