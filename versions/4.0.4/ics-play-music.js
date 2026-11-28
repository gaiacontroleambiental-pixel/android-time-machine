/* Google Play Music 4.1.513 on the Galaxy Nexus (IMM76I), from the image's Music2.apk: a dark Holo app under the
   transparent dark action bar (top_action_bar: the headphones home icon, Search), the scrolling tab row of 140 dp tabs in
   12 sp (tab_layout: Recent, Artists, Albums, Songs, Playlists, Genres), the Recent carousel of album covers on its
   carousel_background #1a1a4d, art walls for artists, albums, playlists and genres (wall_*_label: the name over the
   count), song rows with 64 dp album art and the blue playing indicator (played_text #33b5e5), the now-playing bar, and
   the player (nowplaying: big art, the track in white, album and artist at 75 %, the timecodes in #dddddd). It plays the
   simulator's demo library through the shared music engine (music.js), so AOSP Music and Play Music share the queue.
   Texts are Music2.apk's (docs/tools/apk-strings.py); covers are drawn. */
(() => {
  'use strict';
  const e = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const STRINGS = {
    "Recent": {"res": "Music2:spinner_carousel", "hu": "Legutóbbiak", "de": "Letzte", "fr": "Sélections récentes", "es": "Reciente"},
    "Artists": {"res": "Music2:artists_title", "hu": "Előadók", "de": "Musiker", "fr": "Artistes", "es": "Artistas"},
    "Albums": {"res": "Music2:albums_title", "hu": "Albumok", "de": "Alben", "fr": "Albums", "es": "Álbumes"},
    "Songs": {"res": "Music2:tracks_title", "hu": "Dalok", "de": "Titel", "fr": "Titres", "es": "Canciones"},
    "Playlists": {"res": "Music2:playlists_title", "hu": "Lejátszási listák", "de": "Playlists", "fr": "Playlists", "es": "Listas"},
    "Genres": {"res": "Music2:genres_title", "hu": "Műfajok", "de": "Genres", "fr": "Genres", "es": "Géneros"},
    "Search music": {"res": "Music2:search_hint", "hu": "Zene keresése", "de": "In Musik suchen", "fr": "Recherchez musique", "es": "Buscar música"},
    "Shuffle all": {"res": "Music2:shuffle_all", "hu": "Keverés", "de": "Alle zufällig wiedergeben", "fr": "Lecture aléatoire", "es": "Aleatorio"},
    "Now playing": {"res": "Music2:nowplaying_title", "hu": "Most hallható", "de": "Aktuelle Wiedergabe", "fr": "À l’écoute", "es": "Reproduciendo"},
    "Shuffle": {"res": "Music2:shuffle", "hu": "Véletlen sorrendű lejátszás", "de": "Zufallsmix", "fr": "Lecture aléatoire", "es": "Reproducción aleatoria"},
    "Make instant mix": {"res": "Music2:menu_make_instant_mix", "hu": "Azonnali egyveleg készítése", "de": "Schnellmix erstellen", "fr": "Créer un mix instantané", "es": "Mix instantáneo"},
    "Add to playlist": {"res": "Music2:add_to_playlist", "hu": "Hozzáadás lejátszási listához", "de": "Zu Playlist hinzufügen", "fr": "Ajouter à la playlist", "es": "Añadir a lista"},
    "New playlist": {"res": "Music2:new_playlist_title", "hu": "Új lejátszási lista", "de": "Neue Playlist", "fr": "Nouvelle playlist", "es": "Nueva lista"},
    "Remove from playlist": {"res": "Music2:remove_from_playlist", "hu": "Eltávolítás a lejátszási listából", "de": "Aus Playlist entfernen", "fr": "Supprimer de la playlist", "es": "Eliminar de lista de reproducción"},
    "All songs": {"res": "Music2:all_songs_list", "hu": "Minden dal", "de": "Alle Titel", "fr": "Tous les titres", "es": "Todas las canciones"},
    "No songs": {"res": "Music2:no_tracks_title", "hu": "Nincsenek dalok", "de": "Keine Titel", "fr": "Aucun titre", "es": "Ninguna canción"},
    "More by artist": {"res": "Music2:more_by_artist", "hu": "Még több ettől az előadótól", "de": "Mehr vom Interpreten", "fr": "Autres albums de cet artiste", "es": "Más de este artista"},
    "Current playlist": {"res": "Music2:queue", "hu": "Jelenlegi lejátszási lista", "de": "Aktuelle Playlist", "fr": "Playlist actuelle", "es": "Lista de reproducción actual"},
    "Settings": {"res": "Music2:settings", "hu": "Beállítások", "de": "Einstellungen", "fr": "Paramètres", "es": "Ajustes"},
    "Help": {"res": "Music2:help_title", "hu": "Súgó", "de": "Hilfe", "fr": "Aide", "es": "Ayuda"},
    "Unknown artist": {"res": "Music2:unknown_artist_name", "hu": "Ismeretlen előadó", "de": "Unbekannter Musiker", "fr": "Artiste inconnu", "es": "Artista desconocido"},
    "ARTISTS": {"res": "Music2:search_section_header_artists", "hu": "ELŐADÓK", "de": "Interpreten", "fr": "ARTISTES", "es": "ARTISTAS"},
    "ALBUMS": {"res": "Music2:search_section_header_albums", "hu": "ALBUMOK", "de": "Alben", "fr": "ALBUMS", "es": "ÁLBUMES"},
    "SONGS": {"res": "Music2:search_section_header_songs", "hu": "DALOK", "de": "Titel", "fr": "MORCEAUX", "es": "CANCIONES"},
    "PLAYLISTS": {"res": "Music2:search_section_header_playlists", "hu": "LEJÁTSZÁSI LISTÁK", "de": "Playlists", "fr": "PLAYLISTS", "es": "LISTAS DE REPRODUCCIÓN"},
    "Cancel current search": {"res": "Music2:accessibility_search_cancel", "hu": "Aktuális keresés elvetése", "de": "Aktuelle Suche abbrechen", "fr": "Annuler la recherche actuelle", "es": "Cancelar búsqueda actual"},
    "%s Mix": {"res": "Music2:instant_mix_default_name", "hu": "%s egyveleg", "de": "%s-Mix", "fr": "Mix %s", "es": "Lista variada instantánea %s"},
    "Adding an instant mix to playlists, based on %s.": {"res": "Music2:creating_instant_mix_with_seed", "hu": "Azonnali egyveleg hozzáadása\nlejátszási listákhoz a következő alapján:\n%s.", "de": "Schnellmix\nbasierend auf\n%s zu Playlists hinzufügen", "fr": "Ajout d'un mix instantané\naux playlists, créé à partir de\n\"%s\"…", "es": "Añadiendo un mix instantáneo\na las listas basándose en\n%s...", "en": "Adding an instant mix\nto playlists, based on\n%s."},
    "Cancel": {"res": "Music2:cancel", "hu": "Mégse", "de": "Abbrechen", "fr": "Annuler", "es": "Cancelar"},
    "Music settings": {"res": "Music2:stream_settings", "hu": "Zenebeállítások", "de": "Einstellungen für Google Music", "fr": "Paramètres Google Musique", "es": "Ajustes de Google Music"},
    "Google Play account": {"res": "Music2:account_settings_title", "hu": "Google Play-fiók", "de": "Google Play-Konto", "fr": "Compte Google Play", "es": "Cuenta de Google Play"},
    "Connect to Google Play using %s": {"res": "Music2:account_selected_summary", "hu": "Csatlakozás a Google Playhez a következő fiókkal: %s", "de": "Über %s mit Google Play verbinden", "fr": "Se connecter à Google Play avec %s", "es": "Conectarse a Google Play con %s"},
    "Hide unavailable music": {"res": "Music2:hide_when_not_connected_title", "hu": "Nem elérhető zenék elrejtése", "de": "Nicht Verfügbares ausblenden", "fr": "Masquer la musique indisponible", "es": "Solo música disponible"},
    "Show only available music when offline": {"res": "Music2:hide_when_not_connected_summary", "hu": "Offline állapotban csak a rendelkezésre álló zene megjelenítése", "de": "Offline nur verfügbare Musik anzeigen", "fr": "Afficher uniquement la musique disponible hors connexion", "es": "Mostrar solo música disponible sin conexión"},
    "Cache music": {"res": "Music2:cache_streamed_title", "hu": "Zene gyorsítótár", "de": "Musik zwischenspeichern", "fr": "Musique en cache", "es": "Música en caché"},
    "Temporarily store streamed music": {"res": "Music2:cache_streamed_summary", "hu": "Adatfolyamként használt zene ideiglenes tárolása", "de": "Gestreamte Musik vorübergehend speichern", "fr": "Stocker temporairement la musique écoutée en streaming", "es": "Almacenar temporalmente música en streaming"},
    "Stream via Wi-Fi only": {"res": "Music2:stream_only_on_wifi_title", "hu": "Csak Wi-Fivel", "de": "Nur über WLAN streamen", "fr": "Streaming via Wi-Fi uniquement", "es": "Reproducir solo por Wi-Fi"},
    "Stream music only when connected via Wi-Fi": {"res": "Music2:stream_only_on_wifi_summary", "hu": "Online zenehallgatás kizárólag Wi-Fi kapcsolat esetén", "de": "Musik nur bei aktiver WLAN-Verbindung streamen", "fr": "Écouter de la musique en streaming via Wi-Fi uniquement", "es": "Reproducir música solo cuando se esté conectado a una red Wi-Fi"},
    "Stream high quality": {"res": "Music2:stream_only_hq_title", "hu": "Jó minőségben", "de": "Hohe Qualität streamen", "fr": "Streaming qlté sup.", "es": "Reproducir con calidad"},
    "Always stream music at the highest quality": {"res": "Music2:stream_only_hq_summary", "hu": "Adatfolyam útján történő zeneelérés a legjobb minőségben", "de": "Musik immer in höchster Qualität streamen", "fr": "Toujours écouter de la musique en streaming en haute qualité", "es": "Reproducir siempre la música con la mejor calidad posible"},
    "Refresh": {"res": "Music2:refresh_title", "hu": "Frissítés", "de": "Aktualisieren", "fr": "Actualiser", "es": "Actualizar"},
    "Refresh music from Google Play": {"res": "Music2:refresh_summary", "hu": "Zenék frissítése a Google Playen", "de": "Musik von Google Play aktualisieren", "fr": "Actualiser les titres de Google Play", "es": "Actualizar música de Google Play"},
    "Download via Wi-Fi only": {"res": "Music2:offlinedl_only_on_wifi_title", "hu": "Letöltés csak Wi-Fivel", "de": "Nur über WLAN herunterladen", "fr": "Télécharger uniquement via Wi-Fi", "es": "Descargar solo por Wi-Fi"},
    "Download music for availablility offline only via Wi-Fi": {"res": "Music2:offlinedl_only_on_wifi_summary", "hu": "Zene letöltése offline használatra kizárólag Wi-Fin keresztül", "de": "Musik nur über WLAN für den Offlinezugriff herunterladen", "fr": "Télécharger de la musique disponible hors connexion uniquement via Wi-Fi", "es": "Descargar música para que esté disponible sin conexión solo por Wi-Fi"},
    "Download queue": {"res": "Music2:download_queue_title", "hu": "Letöltési sor", "de": "Download-Warteschlange", "fr": "En téléchargement", "es": "Cola de descargas"},
    "Show the songs currently being downloaded": {"res": "Music2:download_queue_summary", "hu": "Letöltés alatt álló számok megjelenítése", "de": "Titel zeigen, die gerade heruntergeladen werden", "fr": "Afficher les morceaux en cours de téléchargement", "es": "Mostrar las canciones que se están descargando"},
    "No songs queued for download": {"res": "Music2:show_no_downloads_title", "hu": "Nincs letöltésre váró dal.", "de": "Keine Titel in der Download-Warteschlange", "fr": "Aucun titre en attente de téléchargement", "es": "No hay canciones en cola para descargar."},
    "Lock screen controls": {"res": "Music2:lock_screen_controls_title", "hu": "Vezérlő zárolása", "de": "Display-Sperre", "fr": "Verr. commandes écran", "es": "Controles en pantalla bloq."},
    "Show music controls on top of the lock screen": {"res": "Music2:lock_screen_controls_summary", "hu": "Zenevezérlők megjelenítése a zárolt képernyő tetején", "de": "Musiknavigation über Bildschirmsperre anzeigen", "fr": "Afficher commandes musicales en haut écran de verrouillage", "es": "Mostrar controles de música en la parte superior de la pantalla bloqueo"},
    "Open source licenses": {"res": "Music2:license_title", "hu": "Nyílt forráskódú licencek", "de": "Open-Source-Lizenzen", "fr": "Licences Open Source", "es": "Licencias de software libre"},
    "Music version": {"res": "Music2:music_version_title", "hu": "Zenék verziója", "de": "Google Music-Version", "fr": "Version de Google Musique", "es": "Versión de Google Music"},
    "Play": {"res": "Music2:play_selection", "hu": "Lejátszás", "de": "Wiedergeben", "fr": "Écouter", "es": "Reproducir"},
    "Shop for artist": {"res": "Music2:shop_artist", "hu": "Vásárlás előadó alapján", "de": "Musik kaufen", "fr": "Acheter des titres de cet artiste", "es": "Comprar por artista"},
    "Delete": {"res": "Music2:delete", "hu": "Törlés", "de": "Löschen", "fr": "Supprimer", "es": "Eliminar"},
    "Rename": {"res": "Music2:rename_playlist_menu", "hu": "Átnevezés", "de": "Umbenennen", "fr": "Renommer", "es": "Cambiar nombre"},
    "Rename button": {"res": "Music2:rename_playlist_rename_text", "hu": "Átnevezés", "de": "Umbenennen", "fr": "Renommer", "es": "Cambiar nombre", "en": "Rename"},
    "Rename \"%s\" to": {"res": "Music2:rename_playlist_title", "hu": "\"%s\" átnevezése a következőre:", "de": "\"%s\" umbenennen in", "fr": "Renommer \"%s\"", "es": "Cambiar el nombre de \"%s\" a"},
    "Do you want to delete playlist \"%s\"?": {"res": "Music2:playlist_delete_confirmation", "hu": "Szeretné törölni a(z) \"%s\" lejátszási listát?", "de": "Möchten Sie die Playlist \"%s\" löschen?", "fr": "Voulez-vous supprimer la playlist \"%s\" ?", "es": "¿Quieres eliminar la lista de reproducción \"%s\"?"},
    "Delete playlist button": {"res": "Music2:delete_playlist_button_confirm", "hu": "Törlés", "de": "Löschen", "fr": "Supprimer", "es": "Eliminar", "en": "Delete"},
    "Playlist deleted.": {"res": "Music2:playlist_deleted_message", "hu": "A lejátszási lista törlésre került.", "de": "Playlist gelöscht", "fr": "Playlist supprimée.", "es": "Se ha eliminado la lista de reproducción."},
    "Playlist \"%s\" created.": {"res": "Music2:playlist_created_message", "hu": "\"%s\" lejátszási lista létrehozva.", "de": "Playlist \"%s\" erstellt", "fr": "Playlist \"%s\" créée.", "es": "Se ha creado la lista de reproducción \"%s\"."},
    "Playlist renamed \"%s\".": {"res": "Music2:playlist_renamed_message", "hu": "A lejátszási lista új neve: \"%s\".", "de": "Playlist umbenannt in \"%s\"", "fr": "Playlist renommée \"%s\".", "es": "Se ha cambiado el nombre de la lista de reproducción a \"%s\"."},
    "Playlist %d": {"res": "Music2:new_playlist_name_template", "hu": "Lejátszási lista %d", "de": "Playlist %d", "fr": "Playlist %d", "es": "Lista de reproducción %d"},
    "Create": {"res": "Music2:create_playlist_create_text", "hu": "OK", "de": "OK", "fr": "OK", "es": "Aceptar", "en": "OK"},
    "New playlist item": {"res": "Music2:new_playlist_for_content", "hu": "Új lejátszási lista", "de": "Neue Playlist", "fr": "Nouvelle playlist", "es": "Nueva lista de reproducción", "en": "New playlist"},
    "Do you want to delete \"%s\"?": {"res": "Music2:confirm_delete_local_only", "hu": "Biztosan törölni szeretné a következőt: \"%s\"?", "de": "Möchten Sie \"%s\" löschen?", "fr": "Voulez-vous supprimer \"%s\" ?", "es": "¿Quieres eliminar \"%s\"?"},
    "Thumbs up": {"res": "Music2:accessibility_thumbsUp", "hu": "Tetszik", "de": "Daumen hoch", "fr": "J'aime", "es": "Me gusta"},
    "Thumbs down": {"res": "Music2:accessibility_thumbsDown", "hu": "Leszavazás", "de": "Daumen runter", "fr": "Je n'aime pas", "es": "No me gusta"},
    "Shop for music": {"res": "Music2:accessibility_shop", "hu": "Zenevásárlás", "de": "Musik kaufen", "fr": "Acheter de la musique", "es": "Comprar música"},
    "1 song added to %2$s.": {"res": "Music2:@plurals/NNNtrackstoplaylist:one", "hu": "1 dal felkerült a(z) %2$s lejátszási listára.", "de": "1 Titel zu %2$s hinzugefügt", "fr": "1 titre ajouté à %2$s", "es": "Se ha añadido una canción a la lista %2$s."},
    "%1$d songs added to %2$s.": {"res": "Music2:@plurals/NNNtrackstoplaylist:other", "hu": "%1$d dal felkerült a(z) %2$s lejátszási listára.", "de": "%1$d Titel zu %2$s hinzugefügt", "fr": "%1$d titres ajoutés à %2$s.", "es": "Se han añadido %1$d canciones a %2$s."}
  };
  const STR = AndroidStrings.table('', STRINGS, AndroidStrings.shared), T = (lang, key) => STR.t(key, lang);
  const TABS = ['Recent', 'Artists', 'Albums', 'Songs', 'Playlists', 'Genres'];
  const GENRE = {'The Demo Tapes': 'Electronic', 'Paper Satellites': 'Indie'};
  const PALETTE = [['#3c5a8a', '#f1b45d'], ['#5a2a5e', '#e0805c'], ['#2c6e5a', '#cfe08a'], ['#7a3a2a', '#f0c070'], ['#2a3a6a', '#8fc0f0']];
  const hash = text => [...String(text)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  // A drawn cover: two colours, a disc and the name.
  function cover(name, size = '') {
    const [a, b] = PALETTE[hash(name) % PALETTE.length];
    return `<span class="pm4-cover ${size}" style="--a:${a};--b:${b}"><i></i><em>${e(name)}</em></span>`;
  }
  const albums = tracks => [...new Set(tracks.map(t => t.album))];
  const artists = tracks => [...new Set(tracks.map(t => t.artist))];
  const genres = tracks => [...new Set(tracks.map(t => GENRE[t.artist] || 'Pop'))];
  function members(tracks, music, kind, id) {
    const all = tracks.map((t, i) => [t, i]);
    if (kind === 'album') return all.filter(([t]) => t.album === id).map(([, i]) => i);
    if (kind === 'artist') return all.filter(([t]) => t.artist === id).map(([, i]) => i);
    if (kind === 'genre') return all.filter(([t]) => (GENRE[t.artist] || 'Pop') === id).map(([, i]) => i);
    if (kind === 'playlist') return (music.playlists.find(p => String(p.id) === String(id))?.tracks || []);
    return all.map(([, i]) => i);
  }
  function bar(ctx, {up = false, title = ''} = {}) {
    return `<header class="pm4-bar"><button class="pm4-home" data-action="${up ? 'back' : 'home'}" aria-label="Play Music">${up ? '<span class="pm4-back">‹</span>' : ''}<img src="assets/play-music.png" alt=""></button>${title ? `<b class="pm4-title">${e(title)}</b>` : '<span class="pm4-spacer"></span>'}${!up && !title ? `<button class="pm4-icon" data-action="pm4-shop" aria-label="${e(T(ctx.lang, 'Shop for music'))}"><img src="assets/pm4-ic_menu_shop_holo_dark.png" alt=""></button>` : ''}<button class="pm4-icon" data-action="pm4-search" aria-label="${e(T(ctx.lang, 'Search music'))}"><img src="assets/pm4-ic_menu_search_holo_dark.png" alt=""></button><button class="pm4-icon" data-action="pm4-menu" aria-label="${e(T(ctx.lang, 'More options'))}"><img src="assets/pm4-ic_menu_moreoverflow_normal_holo_dark.png" alt=""></button></header>`;
  }
  const gone = ctx => ctx.music.deleted || [];
  const liveTracks = ctx => ctx.tracks.filter((_, i) => !gone(ctx).includes(i));
  /* ContextMenuManager's menus (MusicDropdownMenu, opened from list_item_common's context_menu button,
     btn_context_menu_*_holo_dark), for the demo's local songs (no instant mix or Available offline, which need Google
     Play streaming; Use as ringtone waits for a Gservices flag; Search, MEDIA_SEARCH to other apps, is left out):
     a song Play, Add to playlist, Remove from playlist (in a playlist), More by artist (not in an artist), Shop for
     artist, Delete; an album Play, Add to playlist, More by artist, Shop for artist; an artist Play, Add to playlist,
     Shop for artist; a genre Play; a playlist Play, Rename, Delete. The menu's header is the item's name. */
  const ctxButton = (doc, label) => `<button class="pm4-ctx" data-action="pm4-ctx" data-id="${e(doc)}" aria-label="${e(label)}"></button>`;
  function songRows(ctx, ids, queue) {
    const {tracks, music} = ctx;
    ids = ids.filter(i => !gone(ctx).includes(i));
    if (!ids.length) return `<p class="pm4-empty">${e(T(ctx.lang, 'No songs'))}</p>`;
    return ids.map(i => { const t = tracks[i]; return `<div class="pm4-song-row"><button class="pm4-song${music.track === i ? ' playing' : ''}" data-action="pm4-play" data-id="${i}" data-queue="${e(queue)}">${cover(t.album, 'small')}<span class="pm4-song-copy"><b>${e(t.title)}</b><small>${e(t.artist)}</small></span>${music.track === i && music.playing ? '<i class="pm4-indicator" aria-hidden="true"><b></b><b></b><b></b></i>' : ''}</button>${ctxButton(`track:${i}|${queue}`, t.title)}</div>`; }).join('');
  }
  const wall = (kind, items) => `<div class="pm4-wall">${items.map(([id, name, sub]) => `<div class="pm4-tile-wrap"><button class="pm4-tile" data-action="pm4-group" data-id="${e(kind + ':' + id)}">${cover(name, 'big')}<span class="pm4-label"><b>${e(name)}</b><small>${e(sub)}</small></span></button>${ctxButton(`${kind}:${id}`, name)}</div>`).join('')}</div>`;
  function tabContent(ctx, tab) {
    const {tracks, music, lang} = ctx, count = n => `${n} ${T(lang, 'Songs').toLocaleLowerCase()}`;
    if (tab === 'Recent') {
      const list = albums(liveTracks(ctx)), center = Math.max(0, list.indexOf(tracks[music.track]?.album));
      return `<div class="pm4-carousel">${list.map((name, i) => `<button class="pm4-carousel-item" style="--d:${i - center}" data-action="pm4-group" data-id="album:${e(name)}">${cover(name, 'big')}</button>`).join('')}<div class="pm4-carousel-caption"><b>${e(list[center] || '')}</b><small>${e(tracks.find(t => t.album === list[center])?.artist || '')}</small></div><button class="pm4-shuffle-all" data-action="pm4-shuffle-all">${e(T(lang, 'Shuffle all'))}</button></div>`;
    }
    if (tab === 'Artists') return wall('artist', artists(liveTracks(ctx)).map(a => [a, a, count(members(tracks, music, 'artist', a).length)]));
    if (tab === 'Albums') return wall('album', albums(liveTracks(ctx)).map(a => [a, a, tracks.find(t => t.album === a).artist]));
    if (tab === 'Genres') return wall('genre', genres(liveTracks(ctx)).map(g => [g, g, count(members(tracks, music, 'genre', g).length)]));
    if (tab === 'Playlists') return music.playlists.length ? wall('playlist', music.playlists.map(p => [p.id, p.name, count(p.tracks.length)])) : `<p class="pm4-empty">${e(T(lang, 'No songs'))}</p>`;
    return songRows(ctx, tracks.map((_, i) => i), 'all');
  }
  function nowBar(ctx) {
    const {tracks, music} = ctx, t = tracks[music.track]; if (!t) return '';
    return `<div class="pm4-nowbar"><button class="pm4-nowbar-open" data-action="pm4-player">${cover(t.album, 'small')}<span><b>${e(t.title)}</b><small>${e(t.artist)}</small></span></button><button class="pm4-nowbar-play" data-action="music-play" aria-label="${music.playing ? 'Pause' : 'Play'}">${music.playing ? '❚❚' : '▶'}</button></div>`;
  }
  function library(ctx) {
    const {ui, lang} = ctx, tab = TABS.includes(ui.pm4Tab) ? ui.pm4Tab : 'Recent';
    return `<div class="app-view pm4-app">${bar(ctx)}<nav class="pm4-tabs" role="tablist">${TABS.map(name => `<button role="tab" aria-selected="${name === tab}" class="${name === tab ? 'on' : ''}" data-action="pm4-tab" data-id="${name}">${e(T(lang, name))}</button>`).join('')}</nav><div class="pm4-scroll${tab === 'Recent' ? ' pm4-recent' : ''}">${tabContent(ctx, tab)}</div>${nowBar(ctx)}</div>`;
  }
  function group(ctx) {
    const {ui, tracks, music, lang} = ctx, [kind, ...rest] = String(ui.pm4Group || 'album:').split(':'), id = rest.join(':');
    const name = kind === 'playlist' ? music.playlists.find(p => String(p.id) === id)?.name || '' : id;
    const ids = members(tracks, music, kind, id);
    const sub = kind === 'album' ? tracks.find(t => t.album === id)?.artist || T(lang, 'Unknown artist') : `${ids.length} ${T(lang, 'Songs').toLocaleLowerCase()}`;
    return `<div class="app-view pm4-app">${bar(ctx, {up: true})}<div class="pm4-scroll"><div class="pm4-group-head">${cover(name, 'big')}<span><b>${e(name)}</b><small>${e(sub)}</small><button data-action="pm4-play" data-id="${ids[0] ?? ''}" data-queue="${e(ui.pm4Group)}">${e(T(lang, 'Shuffle all'))}</button></span></div>${songRows(ctx, ids, ui.pm4Group)}</div>${nowBar(ctx)}</div>`;
  }
  function player(ctx) {
    const {tracks, music, lang, time} = ctx, t = tracks[music.track] || tracks[0];
    const p = Math.min(100, music.position / t.duration * 100);
    const rating = (ctx.data?.pm4Ratings || {})[`${t.artist}|${t.title}`] || 0, thumb = (dir, on) => `<button class="pm4-thumb" data-action="pm4-rate" data-id="${dir}" aria-label="${e(T(lang, dir === 'up' ? 'Thumbs up' : 'Thumbs down'))}" aria-pressed="${on}"><img src="assets/pm4-btn_rating_${dir === 'up' ? 'plus' : 'minus'}_${on ? 'on' : 'off'}_normal.png" alt=""></button>`;
    const thumbs = ctx.ui.pm4Expanded ? `<div class="pm4-rating">${thumb('up', rating === 5)}${thumb('down', rating === 1)}</div>` : '';
    return `<div class="app-view pm4-app pm4-player${ctx.ui.pm4Expanded ? ' pm4-expanded' : ''}">${bar(ctx, {up: true})}<div class="pm4-np-head" data-action="pm4-expand"><span class="pm4-np-label">${e(T(lang, 'Now playing'))}</span><b>${e(t.title)}</b><small>${e(t.album)} · ${e(t.artist)}</small></div><div class="pm4-np-art">${cover(t.album, 'huge')}${thumbs}</div><div class="pm4-np-seek"><time class="music-elapsed">${e(time(music.position))}</time><span class="pm4-np-track"><i style="width:${p.toFixed(1)}%"></i></span><time>${e(time(t.duration))}</time></div><div class="pm4-np-controls"><button data-action="music-shuffle" class="${music.shuffle ? 'on' : ''}" aria-label="${e(T(lang, 'Shuffle'))}">⤨</button><button data-action="music-prev" aria-label="Previous">⏮</button><button class="pm4-np-play" data-action="music-play" aria-label="${music.playing ? 'Pause' : 'Play'}">${music.playing ? '❚❚' : '▶'}</button><button data-action="music-next" aria-label="Next">⏭</button><button data-action="music-repeat" class="${music.repeat !== 'off' ? 'on' : ''}" aria-label="Repeat">${music.repeat === 'one' ? '↻¹' : '↻'}</button></div></div>`;
  }
  // Search (the action bar's SearchView with search_hint): the matches in track_list_item_search sections (ARTISTS,
  // ALBUMS, SONGS, PLAYLISTS: a 32 dp header, then 64 dp rows with the art, the name and the artist).
  function search(ctx) {
    const {ui, tracks, music, lang} = ctx, q = String(ui.pm4Query || '').trim().toLocaleLowerCase(), has = text => String(text).toLocaleLowerCase().includes(q);
    const row = (action, id, name, sub, extra = '') => `<button class="pm4-song" data-action="${action}" data-id="${e(id)}"${extra}>${cover(name, 'small')}<span class="pm4-song-copy"><b>${e(name)}</b><small>${e(sub)}</small></span></button>`;
    const section = (title, rows) => rows.length ? `<h3 class="pm4-search-head">${e(T(lang, title))}</h3>${rows.join('')}` : '';
    const body = q ? section('ARTISTS', artists(tracks).filter(has).map(a => row('pm4-group', `artist:${a}`, a, `${members(tracks, music, 'artist', a).length} ${T(lang, 'Songs').toLocaleLowerCase()}`)))
      + section('ALBUMS', albums(tracks).filter(has).map(a => row('pm4-group', `album:${a}`, a, tracks.find(t => t.album === a).artist)))
      + section('SONGS', tracks.map((t, i) => [t, i]).filter(([t]) => has(t.title)).map(([t, i]) => row('pm4-play', i, t.title, t.artist, ' data-queue="all"')))
      + section('PLAYLISTS', music.playlists.filter(p => has(p.name)).map(p => row('pm4-group', `playlist:${p.id}`, p.name, `${p.tracks.length} ${T(lang, 'Songs').toLocaleLowerCase()}`))) : '';
    return `<div class="app-view pm4-app"><form class="pm4-bar pm4-searchbar" data-form="pm4-search"><button type="button" class="pm4-home" data-action="back" aria-label="Back"><span class="pm4-back">‹</span><img src="assets/play-music.png" alt=""></button><input data-pm4-query value="${e(ui.pm4Query || '')}" placeholder="${e(T(lang, 'Search music'))}" aria-label="${e(T(lang, 'Search music'))}" autocomplete="off" spellcheck="false">${ui.pm4Query ? `<button type="button" class="pm4-icon" data-action="pm4-search-clear" aria-label="${e(T(lang, 'Cancel current search'))}">✕</button>` : ''}</form><div class="pm4-scroll">${body || (q ? `<p class="pm4-empty">${e(T(lang, 'No songs'))}</p>` : '')}</div>${nowBar(ctx)}</div>`;
  }
  // MusicSettingsActivity (music_settings.xml, Holo dark): the account, then the check boxes in their order; the
  // values are kept (data.pm4Prefs) though nothing streams here.
  const PREFS = {hideUnavailable: false, cacheStreamed: true, streamWifi: false, streamHq: false, downloadWifi: true, lockControls: true};
  const prefs = data => ({...PREFS, ...(data.pm4Prefs || {})});
  function settings(ctx) {
    const {lang} = ctx, p = prefs(ctx.data), M = key => T(lang, key);
    const row = (action, title, summary = '') => `<button class="pm4-pref" data-action="${action}"><span><b>${e(M(title))}</b>${summary ? `<small>${e(summary)}</small>` : ''}</span></button>`;
    const chk = (key, title, summary) => `<button class="pm4-pref" data-action="pm4-pref" data-id="${key}" role="checkbox" aria-checked="${!!p[key]}"><span><b>${e(M(title))}</b><small>${e(M(summary))}</small></span><img src="assets/btn_check_${p[key] ? 'on' : 'off'}_holo_dark.png" alt=""></button>`;
    return `<div class="app-view pm4-app pm4-settings">${bar(ctx, {up: true, title: M('Music settings')})}<div class="pm4-scroll">${row('pm4-unsupported', 'Google Play account', AndroidStrings.format(M('Connect to Google Play using %s'), ctx.account || 'icecream.demo@gmail.com'))}${chk('hideUnavailable', 'Hide unavailable music', 'Show only available music when offline')}${chk('cacheStreamed', 'Cache music', 'Temporarily store streamed music')}${chk('streamWifi', 'Stream via Wi-Fi only', 'Stream music only when connected via Wi-Fi')}${chk('streamHq', 'Stream high quality', 'Always stream music at the highest quality')}${row('pm4-refresh', 'Refresh', M('Refresh music from Google Play'))}${chk('downloadWifi', 'Download via Wi-Fi only', 'Download music for availablility offline only via Wi-Fi')}${row('pm4-download-queue', 'Download queue', M('Show the songs currently being downloaded'))}${chk('lockControls', 'Lock screen controls', 'Show music controls on top of the lock screen')}${row('pm4-unsupported', 'Open source licenses')}<div class="pm4-pref info"><span><b>${e(M('Music version'))}</b><small>4.1.513</small></span></div></div></div>`;
  }
  const downloadQueue = ctx => `<div class="app-view pm4-app pm4-settings">${bar(ctx, {up: true, title: T(ctx.lang, 'Download queue')})}<div class="pm4-scroll"><p class="pm4-empty">${e(T(ctx.lang, 'No songs queued for download'))}</p></div></div>`;
  function render(ctx) {
    if (ctx.ui.sub === 'search') return search(ctx);
    if (ctx.ui.sub === 'settings') return settings(ctx);
    if (ctx.ui.sub === 'download-queue') return downloadQueue(ctx);
    if (ctx.ui.sub === 'player') return player(ctx);
    if (ctx.ui.sub === 'group') return group(ctx);
    return library(ctx);
  }
  function overlay(ctx) {
    // create_instant_mix: the progress, "Adding an instant mix to playlists, based on %s." and Cancel.
    if (ctx.ui.overlay === 'pm4-mixing') { const t = ctx.tracks[ctx.music.track] || ctx.tracks[0]; return `<div class="settings-dialog-scrim"></div><div class="settings-dialog pm4-mixing" role="dialog"><i class="pm4-spinner" aria-hidden="true"></i><p>${e(AndroidStrings.format(T(ctx.lang, 'Adding an instant mix to playlists, based on %s.'), t.title))}</p><div class="settings-dialog-actions"><button data-action="pm4-mix-cancel">${e(T(ctx.lang, 'Cancel'))}</button></div></div>`; }
    const dlg = ctxDialog(ctx); if (dlg !== null) return dlg;
    if (ctx.ui.overlay !== 'pm4-menu') return null;
    const item = (action, label) => `<button data-action="${action}">${e(T(ctx.lang, label))}</button>`;
    return `<div class="menu-scrim" data-action="close-overlay"></div><div class="holo-menu pm4-menu" role="menu">${item('pm4-shuffle-all', 'Shuffle all')}${item('pm4-mix', 'Make instant mix')}${item('pm4-settings', 'Settings')}${item('pm4-unsupported', 'Help')}</div>`;
  }
  // A context menu's subject: its songs, its name and what it offers.
  function subject(ctx, doc) {
    const {tracks, music, lang} = ctx, [head, queue = ''] = String(doc).split('|'), [kind, ...rest] = head.split(':'), id = rest.join(':');
    const live = ids => ids.filter(i => !gone(ctx).includes(i)), group = String(queue).split(':')[0];
    if (kind === 'track') { const i = Number(id), t = tracks[i]; return {kind, ids: [i], name: t.title, artist: t.artist, queue, items: [['play', 'Play'], ['addto', 'Add to playlist'], ...(group === 'playlist' ? [['remove', 'Remove from playlist']] : []), ...(group === 'artist' ? [] : [['artist', 'More by artist']]), ['shop', 'Shop for artist'], ['delete', 'Delete']]}; }
    const ids = live(members(tracks, music, kind, id));
    if (kind === 'album') return {kind, id, ids, name: id, artist: tracks.find(t => t.album === id)?.artist || '', items: [['play', 'Play'], ['addto', 'Add to playlist'], ['artist', 'More by artist'], ['shop', 'Shop for artist']]};
    if (kind === 'artist') return {kind, id, ids, name: id, artist: id, items: [['play', 'Play'], ['addto', 'Add to playlist'], ['shop', 'Shop for artist']]};
    if (kind === 'playlist') return {kind, id, ids, name: music.playlists.find(p => String(p.id) === id)?.name || '', items: [['play', 'Play'], ['rename', 'Rename'], ['delete', 'Delete']]};
    return {kind, id, ids, name: id || T(lang, 'Unknown artist'), items: [['play', 'Play']]};
  }
  function ctxDialog(ctx) {
    const {ui, music, lang} = ctx, d = ui.pm4Dialog, M = key => T(lang, key);
    if (ui.overlay === 'pm4-ctx' && ui.pm4Ctx) {
      const s = subject(ctx, ui.pm4Ctx), pos = ui.pm4CtxPos;
      return `<div class="menu-scrim" data-action="close-overlay"></div><div class="holo-menu pm4-menu pm4-ctx-menu" role="menu"${pos ? ` style="${pos.bottom !== undefined ? `top:auto;bottom:${pos.bottom}px` : `top:${pos.top}px`};right:${pos.right}px"` : ''} data-no-translate><h4>${e(s.name)}</h4>${s.items.map(([id, label]) => `<button data-action="pm4-ctx-do" data-id="${id}">${e(M(label))}</button>`).join('')}</div>`;
    }
    if (ui.overlay !== 'pm4-dialog' || !d) return null;
    const box = (title, body, buttons) => `<div class="settings-dialog-scrim" data-action="pm4-dialog-cancel"></div><div class="settings-dialog pm4-dialog" role="dialog" aria-label="${e(title)}" data-no-translate><h3>${e(title)}</h3>${body}<div class="settings-dialog-actions">${buttons}</div></div>`;
    const cancel = `<button data-action="pm4-dialog-cancel">${e(M('Cancel'))}</button>`;
    // Add to playlist: "New playlist", then the playlists.
    if (d.type === 'addto') return box(M('Add to playlist'), `<div class="pm4-dialog-list"><button data-action="pm4-addto" data-id="new">${e(M('New playlist item'))}</button>${music.playlists.map(p => `<button data-action="pm4-addto" data-id="${p.id}">${e(p.name)}</button>`).join('')}</div>`, cancel);
    if (d.type === 'new' || d.type === 'rename') {
      const title = d.type === 'new' ? M('New playlist') : AndroidStrings.format(M('Rename "%s" to'), d.name);
      return box(title, `<input class="pm4-dialog-input" data-pm4-name value="${e(d.value)}" maxlength="64" autocomplete="off">`, cancel + `<button data-action="pm4-name-ok">${e(M(d.type === 'new' ? 'Create' : 'Rename button'))}</button>`);
    }
    if (d.type === 'delete') return box(M('Delete'), `<p>${e(AndroidStrings.format(M(d.kind === 'playlist' ? 'Do you want to delete playlist "%s"?' : 'Do you want to delete "%s"?'), d.name))}</p>`, cancel + `<button data-action="pm4-delete-ok">${e(M(d.kind === 'playlist' ? 'Delete playlist button' : 'Delete'))}</button>`);
    return null;
  }
  // The songs join the playlist: "1 song added to %2$s." / "%1$d songs added to %2$s."
  function addTo(ctx, playlist, ids) {
    playlist.tracks.push(...ids);
    ctx.toast(AndroidStrings.format(T(ctx.lang, ids.length === 1 ? '1 song added to %2$s.' : '%1$d songs added to %2$s.'), ids.length, playlist.name));
  }
  // ctx: {tracks, music, ui, lang, time, play(ids, track), save, render, renderOverlay, toast}.
  function handle(action, id, ctx, button) {
    const {ui, tracks, music} = ctx;
    const close = () => { ui.overlay = ''; ui.pm4Dialog = null; ctx.renderOverlay(); };
    switch (action) {
      case 'pm4-ctx': {
        // The dropdown opens under its button, right-aligned with it.
        const screen = button?.closest('.screen'), b = button?.getBoundingClientRect(), sr = screen?.getBoundingClientRect(), k = screen && sr.width ? screen.offsetWidth / sr.width : 1;
        ui.pm4Ctx = id; const top = b && sr ? Math.round((b.bottom - sr.top) * k) : NaN, right = b && sr ? Math.round((sr.right - b.right) * k) : NaN;
        const above = b && sr ? Math.round((sr.bottom - b.top) * k) : NaN, low = screen && top > screen.offsetHeight / 2;
        ui.pm4CtxPos = Number.isFinite(top) && Number.isFinite(right) ? (low ? {bottom: above, right} : {top, right}) : null;
        ui.overlay = 'pm4-ctx'; ctx.renderOverlay(); break;
      }
      case 'pm4-ctx-do': {
        const s = subject(ctx, ui.pm4Ctx); close();
        if (id === 'play' && s.ids.length) { if (s.kind === 'track') { const [g] = String(s.queue).split('|'); const q = g && g !== 'all' ? members(tracks, music, ...String(g).split(/:(.*)/).slice(0, 2)) : tracks.map((_, i) => i); ctx.play(q.filter(i => !gone(ctx).includes(i)), s.ids[0]); } else ctx.play(s.ids, s.ids[0]); ui.sub = 'player'; ctx.render(); }
        if (id === 'addto') { ui.pm4Dialog = {type: 'addto', ids: s.ids}; ui.overlay = 'pm4-dialog'; ctx.renderOverlay(); }
        if (id === 'remove') { const pid = String(s.queue).split(':')[1], p = music.playlists.find(x => String(x.id) === pid); if (p) { const at = p.tracks.indexOf(s.ids[0]); if (at >= 0) p.tracks.splice(at, 1); ctx.save(); ctx.render(); } }
        if (id === 'artist') { ui.pm4Group = `artist:${s.artist}`; ui.sub = 'group'; ctx.render(); }
        if (id === 'shop') ctx.openApp?.('play-store');
        if (id === 'rename') { ui.pm4Dialog = {type: 'rename', id: s.id, name: s.name, value: s.name}; ui.overlay = 'pm4-dialog'; ctx.renderOverlay(); ctx.focus('[data-pm4-name]'); }
        if (id === 'delete') { ui.pm4Dialog = {type: 'delete', kind: s.kind, id: s.kind === 'track' ? s.ids[0] : s.id, name: s.name}; ui.overlay = 'pm4-dialog'; ctx.renderOverlay(); }
        break;
      }
      case 'pm4-dialog-cancel': close(); break;
      case 'pm4-addto': {
        const d = ui.pm4Dialog; if (!d) break;
        if (id === 'new') { const n = music.playlists.length + 1; ui.pm4Dialog = {type: 'new', ids: d.ids, value: AndroidStrings.format(T(ctx.lang, 'Playlist %d'), n)}; ctx.renderOverlay(); ctx.focus('[data-pm4-name]'); break; }
        const p = music.playlists.find(x => String(x.id) === id); if (p) addTo(ctx, p, d.ids);
        close(); ctx.save(); ctx.render(); break;
      }
      case 'pm4-name-ok': {
        const d = ui.pm4Dialog, name = String(document.querySelector('[data-pm4-name]')?.value || '').trim(); if (!d || !name) break;
        if (d.type === 'new') { const p = {id: Date.now(), name, tracks: []}; music.playlists.push(p); ctx.toast(AndroidStrings.format(T(ctx.lang, 'Playlist "%s" created.'), name)); if (d.ids?.length) addTo(ctx, p, d.ids); }
        else { const p = music.playlists.find(x => String(x.id) === String(d.id)); if (p) { p.name = name; ctx.toast(AndroidStrings.format(T(ctx.lang, 'Playlist renamed "%s".'), name)); } }
        close(); ctx.save(); ctx.render(); break;
      }
      case 'pm4-delete-ok': {
        const d = ui.pm4Dialog; if (!d) break;
        if (d.kind === 'playlist') { music.playlists = music.playlists.filter(p => String(p.id) !== String(d.id)); ctx.toast(T(ctx.lang, 'Playlist deleted.')); if (ui.pm4Group === `playlist:${d.id}`) ui.sub = ''; }
        else music.deleted = [...new Set([...gone(ctx), Number(d.id)])];
        close(); ctx.save(); ctx.render(); break;
      }
      case 'pm4-shop': ctx.openApp?.('play-store'); break;
      case 'pm4-expand': ui.pm4Expanded = !ui.pm4Expanded; ctx.render(); break;
      // RatingSelector: thumbs up (5) or down (1); the same thumb again clears it.
      case 'pm4-rate': {
        const t = tracks[music.track] || tracks[0], key = `${t.artist}|${t.title}`, value = id === 'up' ? 5 : 1, r = (ctx.data.pm4Ratings ||= {});
        if (r[key] === value) delete r[key]; else r[key] = value;
        ctx.save(); ctx.render(); break;
      }
      case 'pm4-tab': ui.pm4Tab = id; ui.sub = ''; ctx.render(); break;
      case 'pm4-group': ui.pm4FromSearch = ui.sub === 'search'; if (ui.pm4FromSearch) ui.pm4From = 'search'; ui.pm4Group = id; ui.sub = 'group'; ctx.render(); break;
      case 'pm4-player': ui.sub = 'player'; ctx.render(); break;
      case 'pm4-play': {
        const queue = button?.dataset.queue || 'all', [kind, ...rest] = queue.split(':');
        const ids = queue === 'all' ? tracks.map((_, i) => i) : members(tracks, music, kind, rest.join(':'));
        if (id === '' || !ids.length) break;
        ctx.play(ids, Number(id)); ui.sub = 'player'; ctx.render(); break;
      }
      case 'pm4-shuffle-all': { const ids = tracks.map((_, i) => i); music.shuffle = true; ctx.play(ids, ids[Math.floor(Math.random() * ids.length)]); ui.overlay = ''; ctx.renderOverlay(); ui.sub = 'player'; ctx.render(); break; }
      case 'pm4-menu': ui.overlay = 'pm4-menu'; ctx.renderOverlay(); break;
      case 'pm4-search': ui.pm4Query = ''; ui.pm4From = ui.sub; ui.sub = 'search'; ui.overlay = ''; ctx.renderOverlay(); ctx.render(); ctx.focus('[data-pm4-query]'); break;
      case 'pm4-search-clear': ui.pm4Query = ''; ctx.render(); ctx.focus('[data-pm4-query]'); break;
      case 'pm4-settings': ui.overlay = ''; ctx.renderOverlay(); ui.pm4From = ui.sub; ui.sub = 'settings'; ctx.render(); break;
      case 'pm4-download-queue': ui.sub = 'download-queue'; ctx.render(); break;
      case 'pm4-refresh': ctx.render(); break;
      case 'pm4-pref': { const p = prefs(ctx.data); ctx.data.pm4Prefs = {...p, [id]: !p[id]}; ctx.save(); ctx.render(); break; }
      // Make instant mix from the playing song: a "%s Mix" playlist of it and its genre's and artist's songs first,
      // then the rest of the collection, added to Playlists and played.
      case 'pm4-mix': {
        ui.overlay = 'pm4-mixing'; ctx.renderOverlay();
        clearTimeout(ui.pm4MixTimer);
        ui.pm4MixTimer = setTimeout(() => {
          if (ui.overlay !== 'pm4-mixing') return;
          const seed = tracks[music.track] ? music.track : 0, s = tracks[seed], genre = t => GENRE[t.artist] || 'Pop';
          const rank = t => (t.artist === s.artist ? 0 : genre(t) === genre(s) ? 1 : 2);
          const ids = [seed, ...tracks.map((t, i) => [t, i]).filter(([, i]) => i !== seed).sort((a, b) => rank(a[0]) - rank(b[0])).map(([, i]) => i)];
          const id = Date.now(); music.playlists = [...music.playlists, {id, name: AndroidStrings.format(T(ctx.lang, '%s Mix'), s.title), tracks: ids}];
          ui.overlay = ''; ctx.renderOverlay(); ctx.play(ids, seed); ui.pm4Group = `playlist:${id}`; ui.sub = 'group'; ctx.render();
        }, 1500);
        break;
      }
      case 'pm4-mix-cancel': clearTimeout(ui.pm4MixTimer); ui.overlay = ''; ctx.renderOverlay(); break;
      case 'pm4-unsupported': ui.overlay = ''; ctx.renderOverlay(); ctx.toast('This feature is not part of the simulator.'); break;
      default: return false;
    }
    return true;
  }
  // Back: search and settings go back where they opened from, the download queue to the settings.
  function back(ui) {
    if (ui.sub === 'download-queue') { ui.sub = 'settings'; return true; }
    if (ui.sub === 'search' || ui.sub === 'settings') { ui.sub = ui.pm4From && ui.pm4From !== 'search' ? ui.pm4From : ''; return true; }
    if (ui.sub === 'group' && ui.pm4From === 'search' && ui.pm4FromSearch) { ui.sub = 'search'; ui.pm4FromSearch = false; return true; }
    return false;
  }
  window.ICSPlayMusic = {TABS, PREFS, prefs, render, overlay, handle, back};
})();
