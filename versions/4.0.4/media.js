/* Offline Camera/Gallery presentation. Scenes are local illustrations, never device captures. */
(() => {
  'use strict';
  const e=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const palettes=[['#96c8d0','#e8ad7a','#364e59'],['#223850','#ce6979','#101d32'],['#67aab6','#f3d3a0','#21617a']];
  const album=photo=>photo.album || (photo.id<=4?'pictures':'camera');
  /* GalleryActionBar.sClusterItems (the IMM76I odex's <clinit>): the action bar's spinner titles, the Group by dialog's
     titles and the clusterBy subtitle of a clustered album; no size cluster in this release. */
  const CLUSTERS=[['album','Albums','By album',''],['location','Locations','By location','Location'],['time','Times','By time','Time'],['people','People','By people',''],['tag','Tags','By tags','']];
  const base=(data,key)=>data.photos.filter(p=>!key||album(p)===key);
  // A cluster's key is cluster|scope|id (scope '' is every picture, else the album or cluster it was grouped from).
  const parseKey=key=>{const parts=String(key||'').split('|');return parts.length<3?null:{cluster:parts[0],scope:parts.slice(1,-1).join('|'),id:parts.at(-1)};};
  /* FilterUtils' clustering of a set: By album its albums, LocationClustering one "No location" group (no picture here
     has a place), TimeClustering a group per capture day, FaceClustering none, TagClustering "Untagged". */
  function groups(data,cluster,scope='',locale='en-US') {
    const list=photos(data,scope),key=id=>`${cluster}|${scope}|${id}`;
    if(cluster==='location')return list.length?[{key:key('none'),name:'No location',translate:true,items:list}]:[];
    if(cluster==='people')return [];
    if(cluster==='tag')return list.length?[{key:key('none'),name:'Untagged',translate:true,items:list}]:[];
    if(cluster==='time'){
      const map=new Map();
      for(const p of list){const day=p.created?new Date(p.created):null,id=day?`${day.getFullYear()}-${day.getMonth()+1}-${day.getDate()}`:'unknown';if(!map.has(id))map.set(id,{key:key(id),name:day?day.toLocaleDateString(locale,{month:'short',day:'numeric',year:'numeric'}):'Unknown',translate:!day,items:[]});map.get(id).items.push(p);}
      return [...map.values()];
    }
    return ['camera','pictures'].map(id=>({key:scope?key(id):id,name:id==='camera'?'Camera':'Pictures',translate:true,camera:id==='camera',items:list.filter(p=>album(p)===id)})).filter(g=>g.items.length);
  }
  function photos(data,key){const k=parseKey(key);return k?groups(data,k.cluster,k.scope).find(g=>g.key===key)?.items||[]:base(data,key);}
  function settings(data) { return {flash:'auto',balance:'auto',exposure:0,scene:'auto',location:false,size:'2592x1944',focus:'auto',zoom:1,front:false,...data.cameraSettings}; }
  function scene(data) { const s=settings(data);return {colors:palettes[s.front?1:0],zoom:s.zoom,balance:s.balance,exposure:s.exposure,front:s.front}; }
  // A cropped copy (CropImage's saved picture) keeps its source and the crop as fractions of the source's picture;
  // it draws the source inside its own frame, so later rotations turn the cropped picture.
  function size(photo) {
    // A Photo Studio copy keeps its source and the editor's stack (ics-photo-studio.js); a crop of it is a crop copy.
    if(photo.edits&&photo.source&&!photo.crop&&window.ICSPhotoStudio)return ICSPhotoStudio.size(photo,size);
    const rotation=((Number(photo.rotation)||0)%360+360)%360;
    let width=1024,height=768;
    if(photo.source&&photo.crop){const [w,h]=size(photo.source);width=Math.max(1,Math.round(w*photo.crop.w));height=Math.max(1,Math.round(h*photo.crop.h));}
    return rotation%180?[height,width]:[width,height];
  }
  // A panorama (PANO_*): the scene three times across, the middle one mirrored so the hills meet, one sun.
  function panoImage(photo) {
    const colors=(photo.colors||palettes[0]).map((c,i)=>/^#[\da-f]{6}$/i.test(c)?c:palettes[0][i%3]);
    const [sky,sun,land]=[...colors,...palettes[0]],width=3072,height=768;
    const hills=`<path d="M0 610 260 250 565 580 780 320 1024 610V768H0Z" fill="${land}"/><path d="m170 375 90-125 105 126-98-40Z" fill="#ffffffa0"/><path d="M0 630Q260 510 510 665T1024 610V768H0Z" fill="${sky}" opacity=".7"/><path d="M0 710Q300 630 550 738T1024 700V768H0Z" fill="${land}"/>`;
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${sun}"/></linearGradient></defs><rect width="${width}" height="${height}" fill="url(#sky)"/><circle cx="1790" cy="200" r="65" fill="${sun}"/>${hills}<g transform="translate(2048 0) scale(-1 1)">${hills}</g><g transform="translate(2048 0)">${hills}</g></svg>`;
    return 'data:image/svg+xml,'+encodeURIComponent(svg);
  }
  function image(photo) {
    if(photo.edits&&photo.source&&!photo.crop&&window.ICSPhotoStudio)return ICSPhotoStudio.image(photo,image,size);
    if(photo.pano)return panoImage(photo);
    if(photo.source&&photo.crop){
      const [sw,sh]=size(photo.source),c=photo.crop,rotation=((Number(photo.rotation)||0)%360+360)%360;
      const cw=Math.max(1,Math.round(sw*c.w)),ch=Math.max(1,Math.round(sh*c.h)),[width,height]=size(photo);
      return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><g transform="translate(${width/2} ${height/2}) rotate(${rotation}) translate(${-cw/2} ${-ch/2})"><svg width="${cw}" height="${ch}" viewBox="${(sw*c.x).toFixed(2)} ${(sh*c.y).toFixed(2)} ${(sw*c.w).toFixed(2)} ${(sh*c.h).toFixed(2)}" preserveAspectRatio="none"><image href="${image(photo.source)}" width="${sw}" height="${sh}"/></svg></g></svg>`);
    }
    const colors=(photo.colors||palettes[0]).map((c,i)=>/^#[\da-f]{6}$/i.test(c)?c:palettes[0][i%3]);
    const [sky,sun,land]=[...colors,...palettes[0]];
    const rotation=((Number(photo.rotation)||0)%360+360)%360,zoom=Math.min(4,Math.max(1,Number(photo.zoom)||1));
    const width=rotation%180?768:1024,height=rotation%180?1024:768;
    const exposure=Math.min(2,Math.max(-2,Number(photo.exposure)||0));
    const tint=photo.balance==='incandescent'?'#7899ff':photo.balance==='cloudy'||photo.balance==='cloudy-daylight'?'#ffbb66':photo.balance==='fluorescent'?'#d8ffe8':photo.balance==='daylight'?'#ffe7a0':null;
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${sun}"/></linearGradient></defs><rect width="${width}" height="${height}" fill="${land}"/><g transform="translate(${width/2} ${height/2}) rotate(${rotation}) scale(${photo.front?-zoom:zoom} ${zoom}) translate(-512 -384)"><rect width="1024" height="768" fill="url(#sky)"/><circle cx="755" cy="200" r="65" fill="${sun}"/><path d="M0 610 260 250 565 580 780 320 1024 610V768H0Z" fill="${land}"/><path d="m170 375 90-125 105 126-98-40Z" fill="#ffffffa0"/><path d="M0 630Q260 510 510 665T1024 610V768H0Z" fill="${sky}" opacity=".7"/><path d="M0 710Q300 630 550 738T1024 700V768H0Z" fill="${land}"/></g>${tint?`<rect width="${width}" height="${height}" fill="${tint}" opacity=".22"/>`:''}${exposure?`<rect width="${width}" height="${height}" fill="${exposure>0?'white':'black'}" opacity="${Math.abs(exposure)*.14}"/>`:''}</svg>`;
    return 'data:image/svg+xml,'+encodeURIComponent(svg);
  }
  const art=photo=>`<img class="media-photo" src="${image(photo)}" alt="${e(photo.name||'')}">`;
  const icon=(action,label,file,id='')=>`<button data-action="${action}" data-id="${e(id)}" aria-label="${e(label)}"><img src="assets/${file}" alt=""></button>`;
  // Gallery2's own strings (stock-strings.js, group gallery): crop_action, crop_label, menu/crop.xml's cancel and
  // crop_save_text, saving_image.
  const G=(key,lang)=>{const row=window.StockStrings?.gallery?.[key];return row ? AndroidStrings.pick(row, lang, key) :key;};
  const groupName=(g,t,lang)=>!g.translate?g.name:window.StockStrings?.gallery?.[g.name]?G(g.name,lang):t(g.name);
  const setName=(data,key,t,lang)=>{const k=parseKey(key);if(!k)return t(key==='camera'?'Camera':'Pictures');const g=groups(data,k.cluster,k.scope,lang).find(g=>g.key===key);return g?groupName(g,t,lang):'';};
  // CropImage (com.android.gallery3d.app): the overlay action bar titled crop_label with menu/crop.xml's Cancel and Crop
  // (ifRoom|withText), and the CropView: the picture fitted to the view, HighlightRectangle's selection (setInitRectangle:
  // 0.3 either side of the centre on both axes when no aspect is asked for) outlined 3 px #008aff over a #a0000000
  // shade, with camera_crop_holo on the edges' midpoints (all four at rest, only the dragged edges while resizing, none
  // while the box moves).
  const CROP={hit:30/2*.85,min:16/2*.85};
  const cropDefault=()=>({x:.2,y:.2,w:.6,h:.6});
  function crop(data,ui,t,lang) {
    const photo=data.photos.find(p=>p.id===ui.selectedPhoto),c=ui.galleryCrop,[w,h]=size(photo),pct=n=>`${(n*100).toFixed(3)}%`;
    return `<div class="app-view gallery-app gallery-crop"><header class="gallery-header">${icon('gallery-crop-cancel','Navigate up','gallery.png')}<h2>${e(G('Crop picture',lang))}</h2><button class="gallery-pick-cancel" data-action="gallery-crop-cancel">${e(G('Cancel',lang))}</button><button class="gallery-pick-cancel" data-action="gallery-crop-save">${e(G('Crop save',lang))}</button></header><div class="gallery-crop-stage"><div class="gallery-crop-frame" data-crop-frame style="--ar:${(w/h).toFixed(5)}"><img src="${image(photo)}" alt="${e(photo.name||'')}"><div class="gallery-crop-hl" data-crop-hl style="left:${pct(c.x)};top:${pct(c.y)};width:${pct(c.w)};height:${pct(c.h)}"><i class="l"></i><i class="r"></i><i class="t"></i><i class="b"></i></div></div></div></div>`;
  }
  // HighlightRectangle.setMovingEdges / moveEdges: within 30 px of an edge drags that edge (the nearer one when both
  // sides are close), inside drags the box; edges keep 16 px apart and everything stays on the picture.
  function cropDrag(event,frame,c,done) {
    const box=frame.getBoundingClientRect(),hl=frame.querySelector('[data-crop-hl]');
    if(!box.width||!hl)return false;
    const W=box.width,H=box.height,x=event.clientX-box.left,y=event.clientY-box.top,tol=CROP.hit;
    const r={l:c.x*W,t:c.y*H,r:(c.x+c.w)*W,b:(c.y+c.h)*H};
    if(!(r.l-tol<=x&&x<=r.r+tol&&r.t-tol<=y&&y<=r.b+tol))return false;
    const edge={l:Math.abs(x-r.l)<=tol,r:Math.abs(x-r.r)<=tol,t:Math.abs(y-r.t)<=tol,b:Math.abs(y-r.b)<=tol};
    if(edge.l&&edge.r){if(Math.abs(x-r.l)<Math.abs(x-r.r))edge.r=false;else edge.l=false;}
    if(edge.t&&edge.b){if(Math.abs(y-r.t)<Math.abs(y-r.b))edge.b=false;else edge.t=false;}
    const edges=Object.keys(edge).filter(k=>edge[k]),inside=x>=r.l&&x<=r.r&&y>=r.t&&y<=r.b;
    if(!edges.length&&!inside)return false;
    const start={...r},clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v)),min=CROP.min;
    hl.classList.add(edges.length?'resizing':'moving',...edges);
    const onMove=ev=>{
      const dx=ev.clientX-event.clientX,dy=ev.clientY-event.clientY,n={...start};
      if(!edges.length){const mx=clamp(dx,-start.l,W-start.r),my=clamp(dy,-start.t,H-start.b);n.l+=mx;n.r+=mx;n.t+=my;n.b+=my;}
      else{if(edge.l)n.l=clamp(start.l+dx,0,start.r-min);if(edge.r)n.r=clamp(start.r+dx,start.l+min,W);if(edge.t)n.t=clamp(start.t+dy,0,start.b-min);if(edge.b)n.b=clamp(start.b+dy,start.t+min,H);}
      c.x=n.l/W;c.y=n.t/H;c.w=(n.r-n.l)/W;c.h=(n.b-n.t)/H;
      Object.assign(hl.style,{left:`${c.x*100}%`,top:`${c.y*100}%`,width:`${c.w*100}%`,height:`${c.h*100}%`});
    };
    const onUp=()=>{window.removeEventListener('pointermove',onMove);window.removeEventListener('pointerup',onUp);window.removeEventListener('pointercancel',onUp);hl.className='gallery-crop-hl';done();};
    window.addEventListener('pointermove',onMove);window.addEventListener('pointerup',onUp);window.addEventListener('pointercancel',onUp);
    return true;
  }
  function gallery(data,ui,t,lang) {
    if(ui.sub==='photo'&&ui.photoEdit&&window.ICSPhotoStudio&&data.photos.some(p=>p.id===ui.photoEdit.photoId))return ICSPhotoStudio.page(data,ui,lang);
    if(ui.sub==='photo'&&ui.galleryCrop&&data.photos.some(p=>p.id===ui.selectedPhoto))return crop(data,ui,t,lang);
    const photo=data.photos.find(p=>p.id===ui.selectedPhoto),inPhoto=ui.sub==='photo',inAlbum=ui.sub==='album';
    // Set picture as › Contact photo: Contacts' ContactSelectionActivity ("Choose a contact") lists the contacts.
    if(ui.sub==='setas-contact'){
      const people=[...(data.contacts||[])].sort((a,b)=>String(a.name).localeCompare(String(b.name),lang)),pic=c=>{const ph=c.photo!=null&&data.photos.find(p=>String(p.id)===String(c.photo));return ph?image(ph):'assets/ic_contact_picture_holo_dark.png';};
      return `<div class="app-view gallery-app gallery-setas-contacts"><header class="gallery-header">${icon('back','Back','people.png')}<h2 data-no-translate>${e(G('Choose a contact',lang))}</h2></header><div class="gallery-scroll">${people.map(c=>`<button class="gallery-contact-row" data-action="gallery-setas-contact" data-id="${c.id}"><img src="${pic(c)}" alt=""><span data-no-translate>${e(c.name)}</span></button>`).join('')}</div></div>`;
    }
    const items=photos(data,ui.galleryAlbum),title=inPhoto?photo?.name||t('Photo unavailable'):inAlbum?setName(data,ui.galleryAlbum,t,lang):t('Albums');
    // GET_CONTENT (Email's Attach file): AlbumSetPage titles the picker select_image and shows menu/pickup.xml's Cancel.
    if(ui.galleryPick&&!inPhoto)return `<div class="app-view gallery-app">${`<header class="gallery-header">${icon('back','Back','gallery.png')}<h2>${e(inAlbum?title:t('Select photo'))}</h2><button class="gallery-pick-cancel" data-action="gallery-pick-cancel">${e(t('Cancel'))}</button></header>`}<div class="gallery-scroll ${inAlbum?'gallery-photo-grid':'gallery-albums'}">${inAlbum?items.map(p=>`<button data-action="gallery-pick" data-id="${p.id}" aria-label="${e(p.name)}">${art(p)}</button>`).join(''):['camera','pictures'].map(key=>{const group=photos(data,key);return group.length?`<button class="gallery-album" data-action="gallery-album" data-id="${key}">${art(group[0])}<span><img src="assets/gallery-frame_overlay_gallery_${key==='camera'?'camera':'folder'}.png" alt="">${e(t(key==='camera'?'Camera':'Pictures'))}<small>${group.length}</small></span></button>`:'';}).join('')}</div></div>`;
    const header=`<header class="gallery-header">${icon('back','Back','gallery.png')}<h2>${e(title)}</h2>${inPhoto?icon('gallery-share','Share','gallery-ic_menu_share_holo_light.png'):!inAlbum?icon('gallery-camera','Camera','gallery-ic_menu_camera_holo_light.png'):icon('gallery-slideshow','Slideshow','gallery-ic_menu_slideshow_holo_light.png')}${(inPhoto||inAlbum)?icon('gallery-menu','More options','ic_menu_overflow.png'):''}</header>`;
    if(ui.sub==='movie'&&photo?.video&&window.ICSMovie)return ICSMovie.render(photo,{ui,t,art:art(photo),header:`<header class="gallery-header icm-bar">${icon('back','Back','gallery.png')}<h2>${e(photo.name)}</h2>${icon('gallery-share','Share','gallery-ic_menu_share_holo_light.png')}</header>`});
    if(inPhoto && photo)return `<div class="app-view gallery-app ${ui.gallerySlideshow?'gallery-slideshow':''}">${header}<div class="gallery-stage" data-gallery-swipe><button data-action="gallery-photo-zoom" class="gallery-image ${ui.galleryZoom?'zoomed':''}" aria-label="Zoom">${art(photo)}</button>${window.ICSMovie?ICSMovie.play(photo,t('Play video')):''}<button class="gallery-previous" data-action="gallery-step" data-id="-1" aria-label="Previous photo">‹</button><button class="gallery-next" data-action="gallery-step" data-id="1" aria-label="Next photo">›</button>${ui.gallerySlideshow?'<button class="gallery-stop" data-action="gallery-stop">Stop slideshow</button>':''}</div><div class="gallery-filmstrip">${items.map(p=>`<button class="${p.id===photo.id?'selected':''}" data-action="photo" data-id="${p.id}" aria-label="${e(p.name)}">${art(p)}</button>`).join('')}</div></div>`;
    /* ActionModeHandler: Done (ic_cab_done_holo_dark), cab_divider_vertical_dark, the selection_menu button on
       dropdown_normal_holo_dark ("Select item" until something is picked, then "%1$d selected"), and operation.xml's
       Share and Delete as icons; a picked slot wears grid_selected. */
    const sel=ui.gallerySel,selIds=sel?.ids||[];
    const selBar=kind=>{const n=selIds.length,title=n?AndroidStrings.format(G(AndroidStrings.quantity(n,lang)==='one'?'n selected one':'n selected other',lang),n):G(kind,lang);
      const ops=n?`${icon('gallery-sel-share',G('Share',lang),'gallery-ic_menu_share_holo_light.png')}${icon('gallery-sel-delete',G('Delete',lang),'gallery-ic_menu_trash_holo_light.png')}${sel.mode==='items'?icon('gallery-sel-more','More options','ic_menu_overflow.png'):''}`:'';
      return `<header class="gallery-header gallery-cab"><button class="gallery-cab-done" data-action="gallery-sel-done" aria-label="Done"><img src="assets/ic_cab_done_holo_dark.png" alt=""></button><i class="gallery-cab-divider"></i><button class="gallery-sel-menu" data-action="gallery-sel-menu" data-no-translate>${e(title)}</button><span class="gallery-cab-fill"></span>${ops}</header>`;};
    if(inAlbum){const selecting=sel?.mode==='items';return `<div class="app-view gallery-app">${selecting?selBar('Select item'):header}<div class="gallery-scroll gallery-photo-grid${selecting?' gallery-selecting':''}">${items.map(p=>`<button data-action="${selecting?'gallery-sel-toggle':'photo'}" data-id="${p.id}" data-gallery-hold="${p.id}" aria-label="${e(p.name)}"${selecting?` aria-pressed="${selIds.includes(p.id)}"`:''}>${art(p)}${window.ICSMovie?ICSMovie.slot(p):''}</button>`).join('')||'<p class="empty-note">No photos</p>'}</div></div>`;}
    /* AlbumSetPage: at the top GalleryActionBar's list navigation (Albums, Locations, Times, People, Tags) clusters every
       picture; from Group by it shows the album's clusters under the album's name with the cluster as the subtitle. */
    const scoped=ui.sub==='albumset',cluster=scoped?ui.galleryScopeCluster||'album':ui.galleryCluster||'album',spec=CLUSTERS.find(c=>c[0]===cluster)||CLUSTERS[0];
    const sets=groups(data,cluster,scoped?ui.galleryScope||'':'',lang);
    const head=scoped?`<h2 class="gallery-two-line" data-no-translate>${e(setName(data,ui.galleryScope,t,lang))}${spec[3]?`<small>${e(G(spec[3],lang))}</small>`:''}</h2>`:`<button class="gallery-spinner" data-action="gallery-cluster-menu" data-no-translate>${e(G(spec[1],lang))}</button>`;
    // albumset.xml: Switch to Camera on the bar; Select album (Select group when clustered), Make available offline,
    // Refresh and Settings in the overflow.
    const selecting=sel?.mode==='sets';
    const setHeader=selecting?selBar(cluster==='album'?'Select album':'Select group'):`<header class="gallery-header">${icon('back','Back','gallery.png')}${head}${icon('gallery-camera','Camera','gallery-ic_menu_camera_holo_light.png')}${icon('gallery-set-menu','More options','ic_menu_overflow.png')}</header>`;
    return `<div class="app-view gallery-app">${setHeader}<div class="gallery-scroll gallery-albums${selecting?' gallery-selecting':''}">${sets.map(g=>`<button class="gallery-album" data-action="${selecting?'gallery-sel-toggle':'gallery-album'}" data-id="${e(g.key)}" data-gallery-hold="${e(g.key)}"${selecting?` aria-pressed="${selIds.includes(g.key)}"`:''}>${art(g.items[0])}<span><img src="assets/gallery-frame_overlay_gallery_${g.camera?'camera':'folder'}.png" alt="">${e(groupName(g,t,lang))}<small>${g.items.length}</small></span></button>`).join('')||(data.photos.length?'':'<p class="empty-note">No photos</p>')}</div></div>`;
  }
  /* Camera (CameraGoogle 4.0.4), portrait camera.xml: preview_frame.xml (the preview, focus_indicator's 120 dp ring,
     indicator_bar.xml's 48 dp bar along its bottom) over camera_control.xml's 76 dp bg_camera_pattern panel (mode_picker's
     55 dp current mode with the video / camera / panorama icons, the shutter, the 52 dp review thumbnail). The first-level
     bar (IndicatorControlBar.initialize) has the settings icon, the ZoomControlBar (ic_zoom_out, ic_zoom_big_dark, the
     ic_zoom_slider knob, ic_zoom_in) and the camera picker (ic_switch_photo_facing_holo_light); the settings icon opens the
     second level on indicator_background #40000000: btn_close_settings, then Camera.initializeIndicatorControl's keys
     (flash, white balance, exposure, scene mode, each IconListPreference's icon) and ic_menu_overflow for the other
     settings (store location, picture size, focus mode). camera_preferences.xml's titles, entries and icons.
     The mode picker switches to VideoCamera (video_camera.xml: the same panels, btn_video_shutter_holo, red
     btn_video_shutter_recording_holo while recording, ic_recording_indicator with the white elapsed time
     (recording_time_elapsed_text) on the preview, the video-facing switch) and to PanoramaActivity (ics-pano.js, without
     the indicator bar, btn_pan_shutter_holo / btn_pan_shutter_recording_holo). The current mode's icon is the bright one. */
  const CS=(key,lang)=>{const row=window.StockStrings?.camera?.[key];return row ? AndroidStrings.pick(row, lang||window.AndroidI18n?.language, key) :key;};
  const PREF={
    flash:{title:'pref_camera_flashmode_title',values:['auto','on','off'],entries:['flashmode_entry_auto','flashmode_entry_on','flashmode_entry_off'],icons:['ic_flash_auto_holo_light','ic_flash_on_holo_light','ic_flash_off_holo_light']},
    balance:{title:'pref_camera_whitebalance_title',values:['auto','incandescent','daylight','fluorescent','cloudy-daylight'],entries:['whitebalance_entry_auto','whitebalance_entry_incandescent','whitebalance_entry_daylight','whitebalance_entry_fluorescent','whitebalance_entry_cloudy'],icons:['ic_white_balance_auto_holo_light','ic_white_balance_incandescent_holo_light','ic_white_balance_sunlight_holo_light','ic_white_balance_fluorescent_holo_light','ic_white_balance_cloudy_holo_light']},
    exposure:{title:'pref_exposure_title',values:[2,1,0,-1,-2],icon:'ic_exposure_holo_light'},
    scene:{title:'pref_camera_scenemode_title',values:['auto','action','night','sunset','party'],entries:['scenemode_entry_auto','scenemode_entry_action','scenemode_entry_night','scenemode_entry_sunset','scenemode_entry_party'],icon:'ic_scn_holo_light'},
    size:{title:'pref_camera_picturesize_title',values:['2592x1944','2048x1536','1600x1200','1280x960','1024x768','640x480','320x240'],entries:['picturesize_entry_2592x1936','picturesize_entry_2048x1536','picturesize_entry_1600x1200','picturesize_entry_1280x960','picturesize_entry_1024x768','picturesize_entry_640x480','picturesize_entry_320x240']},
    focus:{title:'pref_camera_focusmode_title',values:['auto','infinity','macro'],entries:['focusmode_entry_auto','focusmode_entry_infinity','focusmode_entry_macro']}
  };
  const entry=(key,value)=>{const p=PREF[key],i=p.values.indexOf(value);return p.entries?CS('pref_camera_'+p.entries[Math.max(0,i)]):(value>0?'+':'')+value;};
  const prefIcon=(key,value)=>{const p=PREF[key];return p.icons?p.icons[Math.max(0,p.values.indexOf(value))]:p.icon;};
  function camera(data,ui,t) {
    const s=settings(data),last=photos(data,'camera')[0],mode=ui.cameraMode||'camera',rec=mode==='video'&&ui.cameraRec;
    const btn=(action,label,src,id='')=>`<button class="camera-ind" data-action="${action}" data-id="${e(id)}" aria-label="${e(label)}"><img src="assets/camera-${src}.png" alt=""></button>`;
    const bar=ui.cameraLevel2
      ?`<div class="camera-bar camera-bar2">${btn('camera-level','Close setting controls','btn_close_settings')}<i class="camera-bar-divider"></i>${['flash','balance','exposure','scene'].map(key=>btn('camera-setting',CS(PREF[key].title),prefIcon(key,s[key]),key)).join('')}${btn('camera-setting','Camera settings','ic_menu_overflow','other')}</div>`
      :`<div class="camera-bar">${btn('camera-level','More setting controls','ic_settings_holo_light')}<label class="camera-zoom"><img src="assets/camera-ic_zoom_out_holo_light.png" alt=""><input type="range" min="1" max="4" step=".1" value="${s.zoom}" aria-label="Zoom control"><img src="assets/camera-ic_zoom_in_holo_light.png" alt=""></label>${btn('camera-flip','Front and back camera switch',mode==='video'?'ic_switch_video_facing_holo_light':'ic_switch_photo_facing_holo_light')}</div>`;
    const modes=ui.cameraModes?`<div class="camera-mode-selection">${[['camera','switch_to_camera_label','ic_switch_camera_holo_light'],['video','switch_to_video_label','ic_switch_video_holo_light'],['panorama','switch_to_panorama_label','ic_switch_pan_holo_light']].map(([id,label,src])=>`<button data-action="camera-mode" data-id="${id}" aria-label="${e(CS(label))}"><img src="assets/camera-${src}.png" alt=""></button>`).join('')}</div>`:'';
    const pano=mode==='panorama'&&window.ICSPano,review=pano&&ui.icsPano?.state==='review';
    const timer=rec?`<div class="camera-rec"><img src="assets/camera-ic_recording_indicator.png" alt=""><span data-camera-rec>00:00</span></div>`:'';
    const preview=pano?ICSPano.render(data,ui,CS,{image,scene}):`<button class="camera-focus-area" data-action="camera-focus" aria-label="Focus">${art(scene(data))}<span class="camera-focus-ring"></span></button>${timer}${bar}`;
    const on=id=>mode===id?' on':'';
    /* A capture request (ui.camIntent, review_control.xml): Cancel (ic_menu_cancel_holo_light, 20 dp from the left), the
       shutter; once taken the picture fills the preview, btn_shutter_retake takes the shutter's place and Done
       (ic_menu_done_holo_light) sits 20 dp from the right. No mode switcher and no thumbnail in a request. */
    const intent=ui.camIntent;
    if(intent){
      const taken=intent.taken,rev=(action,cls,label,src)=>`<button class="camera-review-icon ${cls}" data-action="${action}" aria-label="${e(label)}"><img src="assets/camera-${src}.png" alt=""></button>`;
      const shot=taken?`<div class="camera-focus-area camera-taken">${art(taken)}</div>`:preview;
      return `<div class="app-view camera-app camera-${mode} camera-capture${taken?' camera-taken-review':''}"><div class="camera-preview">${shot}</div><div class="camera-bottom">${rev('cam-review-cancel','cancel','Cancel','ic_menu_cancel_holo_light')}${taken?`<button class="camera-retake" data-action="cam-review-retake" aria-label="Retake"></button>${rev('cam-review-done','done','Done','ic_menu_done_holo_light')}`:`<button class="camera-shutter${mode==='camera'?'':' '+mode}${rec?' recording':''}" data-action="shoot" aria-label="Shutter button"></button>`}</div></div>`;
    }
    return `<div class="app-view camera-app camera-${mode}${review?' camera-review':''}"><div class="camera-preview">${preview}</div><div class="camera-bottom"><button class="camera-mode" data-action="camera-modes" aria-label="Camera, video, or panorama selector"${rec?' disabled':''}><img class="m0${on('video')}" src="assets/camera-ic_switch_video_holo_light.png" alt=""><img class="m1${on('camera')}" src="assets/camera-ic_switch_camera_holo_light.png" alt=""><img class="m2${on('panorama')}" src="assets/camera-ic_switch_pan_holo_light.png" alt=""></button>${modes}<button class="camera-shutter${mode==='camera'?'':' '+mode}${rec||(pano&&ui.icsPano?.state==='capture')?' recording':''}" data-action="shoot" aria-label="Shutter button"></button>${last?`<button class="camera-thumbnail" data-action="camera-review" aria-label="Most recent photo">${art(last)}</button>`:''}</div></div>`;
  }
  // BasicSettingPopup (basic_setting_popup.xml: the 22 dp #33b5e5 title over a 2 dp rule, setting_item.xml rows of 50 dp
  // with the 18 sp entry and its 28 dp icon) and OtherSettingsPopup (in-line rows: the store location switch, the
  // picture size and focus mode knobs), above the indicator bar.
  function cameraPopup(data,ui) {
    const s=settings(data),key=ui.cameraSetting;
    const shell=(title,body,wide)=>`<div class="camera-popup-scrim" data-action="close-overlay"></div><div class="camera-popup${wide?' wide':''}" role="dialog" aria-label="${e(title)}"><h3>${e(title)}</h3><div class="camera-popup-list">${body}</div></div>`;
    if(key==='other'){
      const knob=k=>{const p=PREF[k],i=p.values.indexOf(s[k]);return `<div class="camera-row"><span>${e(CS(p.title))}</span><button class="camera-knob" data-action="camera-knob" data-id="${k}:-1" ${i<=0?'disabled':''}>&lt;</button><b>${e(entry(k,s[k]))}</b><button class="camera-knob" data-action="camera-knob" data-id="${k}:1" ${i>=p.values.length-1?'disabled':''}>&gt;</button></div>`;};
      return shell(CS('pref_camera_settings_category'),`<button class="camera-row" data-action="camera-location" role="switch" aria-checked="${s.location}"><span>${e(CS('pref_camera_recordlocation_title'))}</span><i class="camera-switch${s.location?' on':''}"></i></button>${knob('size')}${knob('focus')}`,true);
    }
    const p=PREF[key];if(!p)return '';
    return shell(CS(p.title),p.values.map(v=>`<button class="camera-row${String(v)===String(s[key])?' on':''}" data-action="camera-pick" data-id="${e(v)}" role="radio" aria-checked="${String(v)===String(s[key])}"><span>${e(entry(key,v))}</span>${p.icons?`<img src="assets/camera-${prefIcon(key,v)}.png" alt="">`:''}</button>`).join(''));
  }
  function overlay(data,ui,t,locale,lang) {
    const p=data.photos.find(p=>p.id===ui.selectedPhoto),s=settings(data);
    const menu=body=>`<div class="menu-scrim" data-action="close-overlay"></div><div class="holo-menu media-menu">${body}</div>`;
    const item=(action,label,id='')=>`<button data-action="${action}" data-id="${e(id)}">${e(t(label))}</button>`;
    const image_=p&&!p.video;
    if(ui.overlay==='gallery-menu')return menu(ui.sub==='photo'?item('photo-delete','Delete',p?.id)+item('gallery-slideshow','Slideshow')+(image_?`<button data-action="gallery-edit" data-id="${p.id}" data-no-translate>${e(G('Edit',lang))}</button>`+item('gallery-rotate','Rotate left','-90')+item('gallery-rotate','Rotate right','90')+`<button data-action="gallery-crop" data-id="${p.id}">${e(G('Crop',lang))}</button>`:'')+item('gallery-details','Details')+(image_?`<button data-action="gallery-setas" data-id="${p.id}" data-no-translate>${e(G('Set picture as',lang))}</button>`:''):`<button data-action="gallery-sel-start" data-id="items" data-no-translate>${e(G('Select item',lang))}</button><button data-action="gallery-groupby" data-no-translate>${e(G('Group by',lang))}</button>`);
    if(ui.overlay==='gallery-set-menu'){const clustered=(ui.sub==='albumset'?ui.galleryScopeCluster:ui.galleryCluster)&&(ui.sub==='albumset'?ui.galleryScopeCluster:ui.galleryCluster)!=='album';return `<div class="menu-scrim" data-action="close-overlay"></div><div class="holo-menu media-menu" data-no-translate><button data-action="gallery-sel-start" data-id="sets">${e(G(clustered?'Select group':'Select album',lang))}</button><button data-action="gallery-unsupported">${e(G('Make available offline',lang))}</button><button data-action="gallery-unsupported">${e(G('Refresh',lang))}</button><button data-action="gallery-unsupported">${e(G('Settings',lang))}</button></div>`;}
    // The selection_menu dropdown: Select all, or Deselect all once everything is picked.
    if(ui.overlay==='gallery-sel-menu'){const all=ui.gallerySelAll;return `<div class="menu-scrim" data-action="close-overlay"></div><div class="holo-menu media-menu gallery-sel-drop" data-no-translate><button data-action="gallery-sel-all" data-id="${all?'none':'all'}">${e(G(all?'Deselect all':'Select all',lang))}</button></div>`;}
    // operation.xml's other items for the picked pictures: Rotate left / right for pictures, Crop, Set picture as and
    // Details for one picture.
    if(ui.overlay==='gallery-sel-more'){const picked=(ui.gallerySel?.ids||[]).map(id=>data.photos.find(x=>x.id===id)).filter(Boolean),images=picked.length&&picked.every(x=>!x.video),one=picked.length===1;return menu(`${images&&one?`<button data-action="gallery-sel-single" data-id="gallery-edit" data-no-translate>${e(G('Edit',lang))}</button>`:''}${images?`<button data-action="gallery-sel-rotate" data-id="-90" data-no-translate>${e(G('Rotate left',lang))}</button><button data-action="gallery-sel-rotate" data-id="90" data-no-translate>${e(G('Rotate right',lang))}</button>`:''}${images&&one?`<button data-action="gallery-sel-single" data-id="gallery-crop" data-no-translate>${e(G('Crop',lang))}</button><button data-action="gallery-sel-single" data-id="gallery-setas" data-no-translate>${e(G('Set picture as',lang))}</button>`:''}${one?`<button data-action="gallery-sel-single" data-id="gallery-details" data-no-translate>${e(G('Details',lang))}</button>`:''}`);}
    // Delete's submenu: Delete or Cancel.
    if(ui.overlay==='gallery-sel-confirm')return `<div class="menu-scrim" data-action="close-overlay"></div><div class="holo-menu media-menu" data-no-translate><button data-action="gallery-sel-delete-ok">${e(G('Confirm delete',lang))}</button><button data-action="close-overlay">${e(G('Cancel',lang))}</button></div>`;
    // GalleryActionBar's list navigation, and showClusterDialog's "Group by" (FilterUtils.setupMenuItems: By album only
    // in a plain album, an applied cluster left out).
    if(ui.overlay==='gallery-cluster'){const now=ui.galleryCluster||'album';return `<div class="menu-scrim" data-action="close-overlay"></div><div class="holo-menu media-menu gallery-cluster-menu" role="listbox" data-no-translate>${CLUSTERS.map(([id,label])=>`<button data-action="gallery-cluster" data-id="${id}" role="option" aria-selected="${id===now}">${e(G(label,lang))}</button>`).join('')}</div>`;}
    if(ui.overlay==='gallery-groupby'){const k=parseKey(ui.galleryAlbum),applied=new Set();for(let x=k;x;x=parseKey(x.scope))applied.add(x.cluster);const rows=CLUSTERS.filter(([id])=>!applied.has(id)&&(id!=='album'||!k));return `<div class="settings-dialog-scrim" data-action="close-overlay"></div><div class="settings-dialog gallery-groupby" role="dialog" aria-label="${e(G('Group by',lang))}" data-no-translate><h3>${e(G('Group by',lang))}</h3>${rows.map(([id,,label])=>`<button class="gallery-dialog-row" data-action="gallery-groupby-pick" data-id="${id}">${e(G(label,lang))}</button>`).join('')}</div>`;}
    // Set picture as: Intent.createChooser over ACTION_ATTACH_DATA's two handlers in the image, Contacts'
    // AttachPhotoActivity ("Contact photo") and Gallery's Wallpaper ("Wallpaper").
    if(ui.overlay==='gallery-setas')return `<div class="settings-dialog-scrim" data-action="close-overlay"></div><div class="settings-dialog gallery-setas" role="dialog" aria-label="${e(G('Set picture as',lang))}" data-no-translate><h3>${e(G('Set picture as',lang))}</h3>${[['contact','people.png','Contact photo'],['wallpaper','gallery.png','Wallpaper']].map(([id,src,label])=>`<button class="gallery-dialog-row" data-action="gallery-setas-pick" data-id="${id}"><img src="assets/${src}" alt=""><span>${e(G(label,lang))}</span></button>`).join('')}</div>`;
    if(ui.overlay==='gallery-wallpaper-saving')return `<div class="ga-scrim"></div><div class="ga-dialog ga-alert" role="alertdialog" aria-label="${e(G('Setting wallpaper…',lang))}"><div class="ga-progress"><span class="ga-spinner" aria-hidden="true"><img src="assets/ga-spinner_48_outer_holo.png" alt=""><img src="assets/ga-spinner_48_inner_holo.png" alt=""></span><span>${e(G('Setting wallpaper…',lang))}</span></div></div>`;
    if(ui.overlay==='gallery-crop-saving')return `<div class="ga-scrim"></div><div class="ga-dialog ga-alert" role="alertdialog" aria-label="${e(G('Saving picture…',lang))}"><div class="ga-progress"><span class="ga-spinner" aria-hidden="true"><img src="assets/ga-spinner_48_outer_holo.png" alt=""><img src="assets/ga-spinner_48_inner_holo.png" alt=""></span><span>${e(G('Saving picture…',lang))}</span></div></div>`;
    if(ui.overlay==='gallery-share')return menu(item('gallery-share-message','Messaging'));
    if(ui.overlay==='camera-setting')return cameraPopup(data,ui);
    if(ui.overlay==='gallery-delete')return `<div class="settings-dialog-scrim" data-action="close-overlay"></div><div class="settings-dialog" role="dialog" aria-label="Delete photo?"><h3>Delete photo?</h3><p>${e(p?.name)}</p><div class="settings-dialog-actions">${item('close-overlay','Cancel')}${item('gallery-confirm-delete','Delete')}</div></div>`;
    if(ui.overlay==='gallery-details')return `<div class="settings-dialog-scrim" data-action="close-overlay"></div><div class="settings-dialog media-details" role="dialog" aria-label="Details"><h3>Details</h3><dl><dt>Name</dt><dd>${e(p?.name)}</dd><dt>Album</dt><dd>${e(t(album(p||{})==='camera'?'Camera':'Pictures'))}</dd><dt>Dimensions</dt><dd>${p?size(p).join(' × '):''}</dd><dt>Rotation</dt><dd>${p?.rotation||0}°</dd>${p?.created?`<dt>Date</dt><dd>${e(new Date(p.created).toLocaleString(locale))}</dd>`:''}</dl><div class="settings-dialog-actions">${item('close-overlay','OK')}</div></div>`;
    return '';
  }
  window.ICSMedia={CLUSTERS,groups,parseKey,size,image,art,album,photos,settings,scene,gallery,camera,overlay,cropDefault,cropDrag,PREF};
})();
