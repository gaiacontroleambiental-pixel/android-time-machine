/* Google's other apps of the Galaxy Nexus image (IMM76I, spring 2012), as working screens in their 2012 looks, with the
   APKs' own colours and texts (docs/tools/apk-strings.py):
   - Google+ 2.4.1 (PlusOne.apk): the home grid (home_screen_*_label) under the #292929 title, the Stream with the
     #3c3c3c tab row and its #dd4b39 line (stream_circles / stream_nearby / stream_whats_hot), posts in #333333 with
     #999999 times and #6f8fc7 links, +1s, Photos (the albums of the simulator's pictures) and Circles.
   - Google Talk (Talk.apk): the friends list with your status on top and presence dots on the roster's #edeff7 rows,
     chats on #eeeeee with the names in chat_from #7785e0 and chat_me #3492c5, "Type message". buddy_list_menu.xml's
     Search (a SearchView: search_extra.xml offers "Search chat history for '…'" and "Send invite to '…'", then
     search_results_fragment.xml / search_results_item.xml under 'Chats matching "…"') and Add friend (AddBuddyScreen:
     add_buddy_custom_actionbar.xml's CANCEL / DONE, "Send chat invitation to", the address field; a bare name gets
     @gmail.com; "Invitation sent."), the overflow with global_options.xml's Settings / Help / Send feedback.
   - YouTube 3.5.5 (Theme.Holo.Light.DarkActionBar on #e6e6e6): the bg_stripes_dark action bar with Search and Record,
     the Home / Browse / Account tabs, video_item.xml rows, and the watch page (watch_activity.xml): the player, the
     #3d3d3d Info / Related / Comments tab row, watch_info.xml with the +1 panel and the Like / Dislike image buttons;
     Add to and Share in the action bar, Like, Dislike and Copy URL in its overflow. Search (the SearchView with the
     kept queries, ResultsActivity's time filter), the uploader's channel with Subscribe, the Account tab's lists
     (Uploads, Favorites, History, Playlists, Subscriptions), Record into UploadActivity's form, and Settings.
   - Play Books 2.3.6 (BooksTablet.apk): the library as VolumeCarouselFragment shows it (since audit step 9: the
     carousel or, from the overflow, the list, with each book's offline pin) and a reader. Play Movies 1.4.11 (Videos.apk; since audit step 9 from its layouts):
     VideosActivity on its background.png under the logo-only action bar (ActionBar: displayOptions useLogo|showHome),
     the My Rentals / Personal Videos tabs on tab_selected_holo / tab_unselected_holo, rentals_controller.xml's
     no_rentals_layout for an account without rentals (Top Rentals is server data: status.xml's alert_error, the
     error and Retry), local_videos_controller.xml's status for no personal videos; rentals_menu.xml's Shop and
     overflow, then common_menu.xml.
   - Search (Google Search 1.4.1, the Quick Search Box app before Google Now): "Google Search", recent queries and the
     searchable items; a search opens the Browser.
   - Voice Dialer (AOSP packages/apps/VoiceDialer): "Listening…", then "No results, try again." with its tip.
   All content is offline and made up. */
(() => {
  'use strict';
  const e = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const STRINGS = {
    "Stream": {"res": "PlusOne:home_stream_label", "hu": "Fal", "de": "Stream", "fr": "Flux", "es": "Novedades"},
    "Photos": {"res": "PlusOne:home_screen_photos_label", "hu": "Fotók", "de": "Fotos", "fr": "Photos", "es": "Fotos"},
    "Profile": {"res": "PlusOne:home_screen_profile_label", "hu": "Profil", "de": "Profil", "fr": "Profil", "es": "Perfil"},
    "Circles": {"res": "PlusOne:home_screen_people_label", "hu": "Körök", "de": "Kreise", "fr": "Cercles", "es": "Círculos"},
    "Messenger": {"res": "PlusOne:home_screen_huddle_label", "hu": "Messenger", "de": "Messenger", "fr": "Chat +", "es": "Messenger"},
    "Games": {"res": "PlusOne:home_screen_games_label", "hu": "Játékok", "de": "Spiele", "fr": "Jeux", "es": "Juegos"},
    "All circles": {"res": "PlusOne:stream_circles", "hu": "Az összes kör", "de": "Alle Kreise", "fr": "Tous les cercles", "es": "Todos los círculos"},
    "Nearby": {"res": "PlusOne:stream_nearby", "hu": "Közeli", "de": "In der Nähe", "fr": "À proximité", "es": "Cercanos"},
    "What's hot": {"res": "PlusOne:stream_whats_hot", "hu": "Népszerűek", "de": "Angesagte Beiträge", "fr": "À découvrir", "es": "Temas interesantes"},
    "New post": {"res": "PlusOne:menu_post", "hu": "Új bejegyzés", "de": "Neuer Beitrag", "fr": "Nouveau post", "es": "Publicación nueva"},
    "Your albums": {"res": "PlusOne:photos_home_your_albums_label", "hu": "Albumaid", "de": "Meine Alben", "fr": "Vos albums", "es": "Tus álbumes"},
    "Photos of you": {"res": "PlusOne:photos_home_of_you_label", "hu": "Fotók rólad", "de": "Fotos von mir", "fr": "Photos de vous", "es": "Fotos de ti"},
    "No posts found.": {"res": "PlusOne:no_posts", "hu": "Nincsenek bejegyzések.", "de": "Keine Beiträge gefunden", "fr": "Aucun post", "es": "No hay publicaciones."},
    "Just now": {"res": "PlusOne:posted_just_now", "hu": "Most", "de": "Jetzt gerade", "fr": "À l'instant", "es": "Ahora mismo"},
    "Friends list": {"res": "Talk:menu_view_roster", "hu": "Ismerőslista", "de": "Kontaktliste", "fr": "Liste d'amis", "es": "Lista de amigos"},
    "Talk: Status": {"res": "Talk:set_status_activity_title", "hu": "Állapot", "de": "Status", "fr": "État", "es": "Estado", "en": "Status"},
    "Talk: Status message": {"res": "Talk:custom_status_hint", "hu": "Állapotüzenet", "de": "Statusnachricht", "fr": "Disponibilité", "es": "Mensaje de estado", "en": "Status message"},
    "Talk: recent statuses": {"res": "Talk:choose_custom_status", "hu": "Váltás nemrég használt állapotra...", "de": "Zu einem vor Kurzem verwendeten Status wechseln...", "fr": "Sélectionnez une disponibilité récemment utilisée…", "es": "Cambiar a un estado utilizado recientemente", "en": "Change to a recently-used status…"},
    "Talk: Clear history": {"res": "Talk:clear_status_list", "hu": "Előzmények törlése", "de": "Verlauf löschen", "fr": "Effacer l'historique", "es": "Borrar historial", "en": "Clear history"},
    "Talk: Change picture": {"res": "Talk:change_avatar_dialog_title", "hu": "Kép megváltoztatása", "de": "Bild ändern", "fr": "Changer d'image", "es": "Cambiar imagen", "en": "Change picture"},
    "Talk: Select from Gallery": {"res": "Talk:pick_photo", "hu": "Kiválasztás a Galériából", "de": "Aus Galerie auswählen", "fr": "Sélectionner une image dans la galerie", "es": "Seleccionar de la galería", "en": "Select from Gallery"},
    "Talk: Take with Camera": {"res": "Talk:take_photo", "hu": "Készítés kamerával", "de": "Mit der Kamera aufnehmen", "fr": "Utiliser l'appareil photo", "es": "Usar la cámara", "en": "Take with Camera"},
    "Talk: Remove": {"res": "Talk:remove_photo", "hu": "Eltávolítás", "de": "Entfernen", "fr": "Supprimer", "es": "Eliminar", "en": "Remove"},
    "Available": {"res": "Talk:presence_available", "hu": "Elérhető", "de": "Verfügbar", "fr": "Disponible", "es": "Disponible"},
    "Busy": {"res": "Talk:presence_busy", "hu": "Elfoglalt", "de": "Nicht verfügbar", "fr": "Ne pas déranger", "es": "Ocupado/a"},
    "Away": {"res": "Talk:presence_away", "hu": "Nincs a gépnél", "de": "Nicht da", "fr": "Absent", "es": "Ausente"},
    "Invisible": {"res": "Talk:presence_invisible", "hu": "Láthatatlan", "de": "Unsichtbar", "fr": "Invisible", "es": "Invisible"},
    "Offline": {"res": "Talk:presence_offline", "hu": "Offline", "de": "Offline", "fr": "Non connecté", "es": "Desconectado/a"},
    "Type message": {"res": "Talk:compose_hint", "hu": "Írja be az üzenetet.", "de": "Nachricht schreiben", "fr": "Saisissez un message", "es": "Escribir mensaje"},
    "Add friend": {"res": "Talk:menu_add", "hu": "Ismerős hozzáadása", "de": "Freund hinzufügen", "fr": "Ajouter un ami", "es": "Añadir amigo"},
    "End chat": {"res": "Talk:menu_end_conversation", "hu": "Csevegés befejezése", "de": "Chat beenden", "fr": "Arrêter le chat", "es": "Finalizar chat"},
    "Status message": {"res": "Talk:custom_status_hint", "hu": "Állapotüzenet", "de": "Statusnachricht", "fr": "Disponibilité", "es": "Mensaje de estado"},
    "Home": {"res": "YouTube:tab_feed", "hu": "Főoldal", "de": "Startseite", "fr": "Accueil", "es": "Inicio"},
    "Browse": {"res": "YouTube:tab_categories", "hu": "Böngészés", "de": "Kategorien", "fr": "Parcourir", "es": "Explorar"},
    "Search YouTube": {"res": "YouTube:search_hint", "hu": "Keresés a YouTube-on", "de": "In YouTube suchen", "fr": "Rechercher sur YouTube", "es": "Buscar en YouTube"},
    "Like": {"res": "YouTube:menu_like", "hu": "Tetszik", "de": "Gefällt mir", "fr": "J'aime", "es": "Me gusta"},
    "Dislike": {"res": "YouTube:menu_dislike", "hu": "Nem tetszik", "de": "Mag ich nicht", "fr": "Je n'aime pas", "es": "No me gusta"},
    "Share": {"res": "YouTube:menu_share", "hu": "Megosztás", "de": "Teilen", "fr": "Partager", "es": "Compartir"},
    "Most viewed": {"res": "YouTube:most_viewed_videos", "hu": "Legtöbbször megtekintett", "de": "Meistgesehen", "fr": "Les plus regardées", "es": "Más vistos"},
    "Account": {"res": "YouTube:tab_account", "hu": "Fiók", "de": "Konto", "fr": "Compte", "es": "Cuenta"},
    "Search": {"res": "YouTube:menu_search", "hu": "Keresés", "de": "Suche", "fr": "Rechercher", "es": "Buscar"},
    "Record": {"res": "YouTube:menu_camera", "hu": "Felvétel", "de": "Aufnehmen", "fr": "Enregistrer", "es": "Grabar"},
    "Settings": {"res": "YouTube:menu_settings", "hu": "Beállítások", "de": "Einstellungen", "fr": "Paramètres", "es": "Ajustes"},
    "Feedback": {"res": "YouTube:menu_feedback", "hu": "Visszajelzés", "de": "Feedback", "fr": "Commentaires", "es": "Comentarios"},
    "Help": {"res": "YouTube:menu_help", "hu": "Súgó", "de": "Hilfe", "fr": "Aide", "es": "Ayuda"},
    "Add to": {"res": "YouTube:menu_add_to", "hu": "Hozzáadás ide:", "de": "Hinzufügen zu", "fr": "Ajouter à", "es": "Añadir a"},
    "Info": {"res": "YouTube:video_info", "hu": "Információ", "de": "Info", "fr": "Infos", "es": "Información"},
    "Related": {"res": "YouTube:video_info_related_label_text", "hu": "Kapcsolódó", "de": "Ähnlich", "fr": "Vidéos similaires", "es": "Relacionados"},
    "Comments": {"res": "YouTube:comments", "hu": "Megjegyzések", "de": "Kommentare", "fr": "Commentaires", "es": "Comentarios"},
    "No comments found.": {"res": "YouTube:no_comments_found", "hu": "Nincsenek megjegyzések.", "de": "Keine Kommentare gefunden", "fr": "Aucun commentaire n'a été trouvé.", "es": "No se han encontrado comentarios."},
    "by": {"res": "YouTube:by", "hu": "feltöltötte:", "de": "von", "fr": "par", "es": "de"},
    "Description": {"res": "YouTube:description_label_text", "hu": "Leírás", "de": "Beschreibung", "fr": "Description", "es": "Descripción"},
    "Category": {"res": "YouTube:category_label_text", "hu": "Kategória", "de": "Kategorie", "fr": "Catégorie", "es": "Categoría"},
    "%1$,d views | %2$,d likes | %3$,d dislikes": {"res": "YouTube:num_views_likes_and_dislikes", "hu": "%1$,d megtekintés | %2$,d tetszik, %3$,d nem", "de": "%1$,d Aufrufe | %2$,d_0 pos. | %3$,d neg.", "fr": "%1$,d visionnages | %2$,d \"J'aime\" | %3$,d \"Je n'aime pas\"", "es": "%1$,d reproducciones | %2$,d Me gusta | %3$,d No me gusta"},
    "You like this video.": {"res": "YouTube:rating_like", "hu": "Tetszett ez a videó.", "de": "Du magst dieses Video.", "fr": "Vous aimez cette vidéo.", "es": "Te gusta este vídeo."},
    "You dislike this video.": {"res": "YouTube:rating_dislike", "hu": "Nem tetszett ez a videó.", "de": "Du magst dieses Video nicht.", "fr": "Vous n'aimez pas cette vidéo.", "es": "No te gusta este vídeo."},
    "Your Channel": {"res": "YouTube:menu_my_channel", "hu": "A Te csatornád", "de": "Dein Kanal", "fr": "Votre chaîne", "es": "Tu canal"},
    "Channel views": {"res": "YouTube:channel_stats_views_empty", "hu": "Csatornamegtekintések", "de": "Kanalaufrufe", "fr": "Vues (chaîne)", "es": "Reproducciones de canal"},
    "Uploaded": {"res": "YouTube:channel_stats_uploaded_empty", "hu": "Feltöltve", "de": "Hochgeladen", "fr": "Mise en ligne", "es": "Subidos"},
    "Subscribers": {"res": "YouTube:channel_stats_subscribers_empty", "hu": "Feliratkozók", "de": "Abonnenten", "fr": "Abonnés", "es": "Suscriptores"},
    "Results": {"res": "YouTube:results", "hu": "Találatok", "de": "Ergebnisse", "fr": "Résultats", "es": "Resultados"},
    "No videos found.": {"res": "YouTube:no_videos_found", "hu": "Nem található videó.", "de": "Keine Videos gefunden.", "fr": "Aucune vidéo disponible.", "es": "No se ha encontrado ningún vídeo."},
    "Time filter": {"res": "YouTube:time_filter_dialog_title", "hu": "Időbeli szűrő", "de": "Zeitfilter", "fr": "Filtrer par période", "es": "Filtro de tiempo"},
    "Today": {"res": "YouTube:time_filter_today", "hu": "Ma", "de": "Heute", "fr": "Aujourd'hui", "es": "Hoy"},
    "This week": {"res": "YouTube:time_filter_this_week", "hu": "Ezen a héten", "de": "Diese Woche", "fr": "Cette semaine", "es": "Esta semana"},
    "This month": {"res": "YouTube:time_filter_this_month", "hu": "Ebben a hónapban", "de": "Diesen Monat", "fr": "Ce mois-ci", "es": "Este mes"},
    "All time": {"res": "YouTube:time_filter_all_time", "hu": "Mindenkori", "de": "Gesamte Zeit", "fr": "Toutes périodes", "es": "Siempre"},
    "Copy URL": {"res": "YouTube:menu_copy_url", "hu": "URL másolása", "de": "URL kopieren", "fr": "Copier l'URL", "es": "Copiar URL"},
    "URL copied.": {"res": "YouTube:url_copied", "hu": "Az URL kimásolva", "de": "URL kopiert", "fr": "URL copiée", "es": "URL copiada"},
    "Flag": {"res": "YouTube:menu_flag", "hu": "Megjelölés", "de": "Melden", "fr": "Signaler", "es": "Marcar"},
    "Share this video via": {"res": "YouTube:send_video", "hu": "A videó megosztása a következőn keresztül:", "de": "Video teilen über", "fr": "Partager cette vidéo via...", "es": "Compartir vídeo a través de"},
    "Watch \"%1$s\" on YouTube": {"res": "YouTube:share_subject", "hu": "Nézd meg a YouTube-on: %1$s", "de": "\"%1$s\" auf YouTube ansehen!", "fr": "Regardez \"%1$s\" sur YouTube", "es": "Ver \"%1$s\" en YouTube"},
    "YT Add to": {"res": "YouTube:add_to", "hu": "Hozzáadás:", "de": "Hinzufügen", "fr": "Ajouter à", "es": "Añadir a", "en": "Add to"},
    "Watch later": {"res": "YouTube:channel_watch_later", "hu": "Megnézendő videók", "de": "Später ansehen", "fr": "À regarder plus tard", "es": "Ver más tarde"},
    "Favorites": {"res": "YouTube:channel_favorites", "hu": "Kedvencek", "de": "Favoriten", "fr": "Favoris", "es": "Favoritos"},
    "New playlist…": {"res": "YouTube:create_playlist_entry", "hu": "Új lejátszási lista...", "de": "Neue Playlist...", "fr": "Nouvelle playlist…", "es": "Nueva lista de reproducción..."},
    "New playlist": {"res": "YouTube:create_playlist_dialog_title", "hu": "Új lejátszási lista", "de": "Neue Playlist", "fr": "Nouvelle playlist", "es": "Nueva lista"},
    "Playlist title": {"res": "YouTube:create_playlist_name", "hu": "Cím", "de": "Titel", "fr": "Titre", "es": "Título", "en": "Title"},
    "Playlist private": {"res": "YouTube:create_playlist_private", "hu": "Privát", "de": "Privat", "fr": "Privée", "es": "Privada", "en": "Private"},
    "Video added to favorites.": {"res": "YouTube:add_favorite_done", "hu": "A videó bekerült a kedvencek közé.", "de": "Video zu Favoriten hinzugefügt", "fr": "Vidéo ajoutée aux favoris.", "es": "Vídeo añadido a Favoritos"},
    "Video is already in your favorites.": {"res": "YouTube:add_favorite_duplicate", "hu": "A videó már a kedvencek között van.", "de": "Das Video ist bereits in deinen Favoriten.", "fr": "Cette vidéo figure déjà dans vos favoris.", "es": "El vídeo ya está incluido en Favoritos"},
    "Video added to Watch Later playlist.": {"res": "YouTube:watch_later_done", "hu": "Hozzáadva a megnézendő videók listájához.", "de": "Video zu \"Später ansehen\" hinzugefügt", "fr": "Vidéo ajoutée à playlist \"À regarder plus tard\".", "es": "Vídeo añadido a la lista Ver más tarde"},
    "Video is already in your Watch Later playlist.": {"res": "YouTube:watch_later_duplicate", "hu": "Ez a videó már a megnézendők között van", "de": "Video bereits unter \"Später ansehen\" gespeichert", "fr": "Vidéo déjà dans playlist \"À regarder plus tard\".", "es": "Este vídeo ya está en la lista Ver más tarde"},
    "Video added to %1$s playlist.": {"res": "YouTube:add_to_playlist_done", "hu": "A videó felkerült a(z) %1$s lejátszási listára.", "de": "Video zu Playlist %1$s hinzugefügt", "fr": "Vidéo ajoutée à la playlist \"%1$s\".", "es": "Vídeo añadido a la lista de reproducción %1$s"},
    "No playlists found.": {"res": "YouTube:no_playlists_found", "hu": "Nincs lejátszási lista.", "de": "Keine Playlists gefunden", "fr": "Aucune playlist n'a été trouvée.", "es": "No se han encontrado listas de reproducción."},
    "Uploads": {"res": "YouTube:channel_uploads", "hu": "Feltöltések", "de": "Uploads", "fr": "Vidéos mises en ligne", "es": "Vídeos subidos"},
    "Activity": {"res": "YouTube:channel_activity", "hu": "Tevékenység", "de": "Aktivität", "fr": "Activité", "es": "Actividad"},
    "Playlists": {"res": "YouTube:channel_playlists", "hu": "Lejátszási listák", "de": "Playlists", "fr": "Playlists", "es": "Listas reproducción"},
    "History": {"res": "YouTube:channel_watch_history", "hu": "History", "de": "History", "fr": "History", "es": "History"},
    "Subscriptions": {"res": "YouTube:channel_subscriptions", "hu": "Feliratkozások", "de": "Abos", "fr": "Abonnements", "es": "Suscripciones"},
    "No uploads found.": {"res": "YouTube:no_uploads_found", "hu": "Nincsenek feltöltések.", "de": "Keine Uploads gefunden", "fr": "Aucune vidéo ajoutée", "es": "No se ha encontrado ninguna subida."},
    "No favorites found.": {"res": "YouTube:no_favorites_found", "hu": "Nincsenek kedvencek.", "de": "Keine Favoriten gefunden", "fr": "Aucun favori trouvé.", "es": "No hay favoritos."},
    "No recent activity.": {"res": "YouTube:no_events_found", "hu": "Nincs tevékenység a közelmúltból.", "de": "Zuletzt keine Aktivität", "fr": "Aucune activité récente", "es": "No hay actividad reciente"},
    "No watch history.": {"res": "YouTube:no_watch_history_found", "hu": "No watch history.", "de": "No watch history.", "fr": "No watch history.", "es": "No watch history."},
    "No subscriptions found.": {"res": "YouTube:no_subscriptions_found", "hu": "Nincsenek feliratkozások.", "de": "Keine Abos gefunden.", "fr": "Aucun abonnement n'a été trouvé.", "es": "No se ha encontrado ninguna suscripción."},
    "No videos to watch later.": {"res": "YouTube:no_watch_later_found", "hu": "Nincs megnézendő videó", "de": "Keine Videos unter \"Später ansehen\"", "fr": "Aucune vidéo à regarder plus tard", "es": "No hay vídeos en la lista Ver más tarde."},
    "Subscribe": {"res": "YouTube:menu_subscribe", "hu": "Feliratkozás", "de": "Abonnieren", "fr": "S'inscrire", "es": "Suscribirse"},
    "Unsubscribe": {"res": "YouTube:menu_unsubscribe", "hu": "Leiratkozás", "de": "Abo beenden", "fr": "Se désabonner", "es": "Anular suscripción"},
    "Subscribe to": {"res": "YouTube:subscribe_dialog_title", "hu": "Feliratkozás", "de": "Abonnieren von", "fr": "S'abonner à", "es": "Suscribirse a"},
    "All activity": {"res": "YouTube:subscribe_to_user_activity", "hu": "Minden tevékenység", "de": "Alle Aktivitäten", "fr": "Toutes les activités", "es": "Toda la actividad"},
    "Video uploads only": {"res": "YouTube:subscribe_to_channel", "hu": "Csak videofeltöltés", "de": "Nur Video-Uploads", "fr": "Mises en ligne de vidéos uniquement", "es": "Subidas de vídeo solo"},
    "Subscribed to %1$s's activity.": {"res": "YouTube:subscribed_to_activity", "hu": "Feliratkoztál %1$s tevékenységeire.", "de": "Aktivität von %1$s abonniert", "fr": "Abonné à l'activité de %1$s.", "es": "Suscrito a la actividad de %1$s"},
    "Subscribed to %1$s's uploads.": {"res": "YouTube:subscribed_to_uploads", "hu": "Feliratkoztál %1$s feltöltéseire", "de": "Uploads von %1$s abonniert", "fr": "Abonné aux ajouts de %1$s.", "es": "Te has suscrito a las subidas de %1$s"},
    "Unsubscribed.": {"res": "YouTube:unsubscribed", "hu": "Sikeres leiratkozás.", "de": "Abbestellt", "fr": "Désabonné.", "es": "Se ha anulado tu suscripción."},
    "Upload video": {"res": "YouTube:upload_form_title", "hu": "Videó feltöltése", "de": "Video hochladen", "fr": "Ajouter une vidéo", "es": "Subir vídeo"},
    "Title": {"res": "YouTube:video_title_label", "hu": "Cím", "de": "Titel", "fr": "Titre", "es": "Título"},
    "You can set the title here": {"res": "YouTube:video_title_hint", "hu": "Itt állíthatod be a címet", "de": "Titel hier eingeben", "fr": "Définissez un titre ici", "es": "Puedes definir el título aquí."},
    "Video description": {"res": "YouTube:video_description_label", "hu": "Leírás", "de": "Beschreibung", "fr": "Description", "es": "Descripción", "en": "Description"},
    "Privacy": {"res": "YouTube:video_privacy_label", "hu": "Adatvédelem", "de": "Datenschutz", "fr": "Confidentialité", "es": "Privacidad"},
    "Tags": {"res": "YouTube:video_keywords_label", "hu": "Címkék", "de": "Tags", "fr": "Tags", "es": "Etiquetas"},
    "Comma separated list of tags": {"res": "YouTube:video_keywords_hint", "hu": "Címkék vesszővel elválasztott listája", "de": "Kommagetrennte Tag-Liste", "fr": "Balises séparées par virgules", "es": "Etiquetas separadas por coma"},
    "Upload button": {"res": "YouTube:start_upload_button", "hu": "Feltöltés", "de": "Hochladen", "fr": "Envoyer", "es": "Subir", "en": "Upload"},
    "By uploading you agree to YouTube's Terms of Service.": {"res": "YouTube:upload_terms", "hu": "A feltöltéssel elfogadod a YouTube általános szerződési feltételeit.", "de": "Durch den Upload stimmst du den Nutzungsbedingungen von YouTube zu.", "fr": "En mettant des vidéos en ligne, vous vous engagez à respecter les Conditions d'utilisation de YouTube.", "es": "Al subir un vídeo, aceptas los Términos de uso de YouTube."},
    "Public": {"res": "YouTube:video_privacy_public", "hu": "Nyilvános", "de": "Öffentlich", "fr": "Publique", "es": "Público"},
    "Unlisted": {"res": "YouTube:video_privacy_unlisted", "hu": "Nem listázott", "de": "Nicht gelistet", "fr": "Non répertoriée", "es": "Sin clasificar"},
    "Private": {"res": "YouTube:video_privacy_private", "hu": "Privát", "de": "Privat", "fr": "Privée", "es": "Privado"},
    "Anyone can find it and view it.": {"res": "YouTube:video_privacy_public_description", "hu": "Bárki megtalálhatja és megnézheti.", "de": "Jeder kann es anzeigen und danach suchen.", "fr": "N'importe qui peut trouver et regarder cette vidéo.", "es": "Todos los usuarios pueden buscar el vídeo y verlo."},
    "Only people who know the link can view it.": {"res": "YouTube:video_privacy_unlisted_description", "hu": "Csak azok nézhetik meg, akik ismerik a linket.", "de": "Nur Nutzer, die über den Link verfügen, können es anzeigen.", "fr": "Seuls les utilisateurs qui possèdent le lien peuvent regarder cette vidéo.", "es": "Solo los usuarios que reciban el enlace pueden ver el vídeo."},
    "Only you can view it.": {"res": "YouTube:video_privacy_private_description", "hu": "Csak te nézheted meg.", "de": "Nur du kannst es anzeigen.", "fr": "Vous seul pouvez regarder cette vidéo.", "es": "Solo tú puedes verlo."},
    "Upload": {"res": "YouTube:upload", "hu": "Feltöltés", "de": "Hochladen", "fr": "Envoyer", "es": "Subir"},
    "Depending on your data plan, uploading videos when not connected to Wi-Fi may result in additional charges.": {"res": "YouTube:upload_dialog_message", "hu": "Az adott internetcsomag függvényében a szolgáltató további díjat szabhat ki, ha Wi-Fi kapcsolat nélkül töltesz fel videókat.", "de": "Je nach deinem Datentarif können durch das Hochladen von Videos ohne WLAN-Verbindung zusätzliche Gebühren entstehen.", "fr": "En fonction de votre forfait Internet, la mise en ligne de vidéos sans connexion à un réseau Wi-Fi peut entraîner des frais supplémentaires.", "es": "En función del plan de datos, pueden facturarte cargos adicionales por subir vídeos sin conectarte a una red Wi-Fi."},
    "Only when on Wi-Fi": {"res": "YouTube:upload_when_on_wifi", "hu": "Csak Wi-Fin", "de": "Nur bei WLAN", "fr": "Uniquement sur un réseau Wi-Fi", "es": "Solo en Wi-Fi"},
    "On any network": {"res": "YouTube:upload_on_any_network", "hu": "Bármely hálózaton", "de": "Über beliebiges Netz", "fr": "Sur tous les réseaux", "es": "En cualquier red"},
    "You can change this setting at anytime in the app settings.": {"res": "YouTube:upload_dialog_modify_message", "hu": "Az alkalmazás beállításainál bármikor meg tudod változtatni ezt a beállítást.", "de": "Du kannst diese Einstellung jederzeit in den App-Einstellungen ändern.", "fr": "Vous pouvez modifier ceci à tout moment dans les paramètres de l'application.", "es": "Puedes modificar esta opción a través de los ajustes de aplicación."},
    "Video uploaded successfully.": {"res": "YouTube:upload_finished_notification_title", "hu": "Videó sikeresen feltöltve", "de": "Video hochgeladen", "fr": "Vidéo mise en ligne", "es": "Vídeo subido correctamente"},
    "OK": {"res": "YouTube:ok", "hu": "OK", "de": "OK", "fr": "OK", "es": "Aceptar"},
    "YT General": {"res": "YouTube:pref_general_category", "hu": "Általános beállítások", "de": "Allgemeine Einstellungen", "fr": "Paramètres généraux", "es": "Ajustes generales", "en": "General"},
    "YT Search": {"res": "YouTube:pref_search_category", "hu": "Keresési beállítások", "de": "Sucheinstellungen", "fr": "Paramètres de recherche", "es": "Ajustes de búsqueda", "en": "Search"},
    "YT About": {"res": "YouTube:pref_about_category", "hu": "Névjegy", "de": "Info", "fr": "À propos de", "es": "Acerca de", "en": "About"},
    "High quality on mobile": {"res": "YouTube:pref_default_hq_title", "hu": "Jó minőség mobilon", "de": "Mobil hohe Qualität", "fr": "Vidéo haute qualité sur mobile", "es": "Alta calidad en móvil"},
    "Start videos in high quality when connected to a mobile network. Startup may take longer.": {"res": "YouTube:pref_default_hq_summary", "hu": "Videók elindítása jó minőségben mobilhálózat használata során. A videó elindulása tovább tarthat.", "de": "Bei Verbindung mit einem Mobilfunknetz Videos in hoher Qualität abspielen. Der Start dauert möglicherweise länger.", "fr": "Lancez les vidéos en haute qualité lorsque vous êtes connecté à un réseau mobile. Le démarrage risque de prendre plus de temps.", "es": "Iniciar vídeos en alta calidad cuando se esté conectado a una red móvil. El vídeo puede tardar en empezar"},
    "Caption font size": {"res": "YouTube:pref_subtitles_size_title", "hu": "Képaláírás betűmérete", "de": "Untertitelgröße", "fr": "Taille de police des sous-titres", "es": "Tamaño de los subtítulos"},
    "Sets the font size to use for captions": {"res": "YouTube:pref_subtitles_size_summary", "hu": "Beállítja a képaláírások betűméretét", "de": "Legt die Schriftgröße der Untertitel fest.", "fr": "Définit la taille de caractères à utiliser dans les sous-titres", "es": "Define el tamaño de fuente que se va a utilizar en los subtítulos."},
    "Small": {"res": "YouTube:@array/subtitles_size_entries:0", "hu": "Kicsi", "de": "Klein", "fr": "Petite", "es": "Pequeño"},
    "Medium": {"res": "YouTube:@array/subtitles_size_entries:1", "hu": "Közepes", "de": "Mittel", "fr": "Moyenne", "es": "Mediano"},
    "Large": {"res": "YouTube:@array/subtitles_size_entries:2", "hu": "Nagy", "de": "Groß", "fr": "Grande", "es": "Grande"},
    "Huge": {"res": "YouTube:@array/subtitles_size_entries:3", "hu": "Óriási", "de": "Sehr groß", "fr": "Très grande", "es": "Enorme"},
    "YT Uploads setting": {"res": "YouTube:pref_upload_policy_title", "hu": "Feltöltések", "de": "Uploads", "fr": "Ajouts", "es": "Subidas", "en": "Uploads"},
    "Specify network preferences for uploads": {"res": "YouTube:pref_upload_policy_summary", "hu": "Add meg a hálózati beállításokat a feltöltésekhez", "de": "Lege Netzwerkeinstellungen für Uploads fest.", "fr": "Indiquer les préférences de réseau pour la mise en ligne de vidéos", "es": "Especificar las preferencias de red para realizar subidas"},
    "YT Clear search history": {"res": "YouTube:pref_clear_search_history_title", "hu": "Keresési előzmények törlése", "de": "Suchverlauf löschen", "fr": "Eff. historique recherches", "es": "Borrar historial de búsqueda", "en": "Clear search history"},
    "Clear previous YouTube searches from showing in the Search box": {"res": "YouTube:pref_clear_search_history_summary", "hu": "Korábbi YouTube-keresések törlése a keresőmezőből", "de": "Frühere Suchen auf YouTube aus Suchfeld löschen", "fr": "Supprimer l'historique des recherches YouTube", "es": "Borrar búsquedas anteriores de YouTube para que no aparezcan en el cuadro de búsqueda"},
    "Clear": {"res": "YouTube:confirm_clear_search_title", "hu": "Törlés", "de": "Löschen", "fr": "Effacer", "es": "Borrar"},
    "Search history will be cleared": {"res": "YouTube:confirm_clear_search_text", "hu": "A keresési előzmények törölve lesznek", "de": "Der Suchverlauf wird gelöscht", "fr": "L'historique des recherches sera effacé.", "es": "El historial de búsquedas se borrará."},
    "SafeSearch filtering": {"res": "YouTube:pref_safe_search_title", "hu": "Biztonságos Keresés szűrője", "de": "SafeSearch-Filter", "fr": "Filtrage SafeSearch", "es": "Filtrado de SafeSearch"},
    "Block videos containing restricted content from showing in search results": {"res": "YouTube:pref_safe_search_summary", "hu": "A korlátozott tartalommal rendelkező videók nem jelennek meg a keresési találatok között", "de": "Videos, die zugriffsbeschränkten Content enthalten, nicht in Suchergebnissen anzeigen", "fr": "Retirer des résultats de recherche les vidéos dont le contenu est soumis à restriction", "es": "Bloquear vídeos con contenido restringido en los resultados de búsqueda"},
    "SafeSearch": {"res": "YouTube:safe_search_dialog_title", "hu": "Biztonságos Keresés", "de": "SafeSearch", "fr": "SafeSearch", "es": "SafeSearch"},
    "Don't filter": {"res": "YouTube:@array/safe_search_levels:0", "hu": "Nincs szűrés", "de": "Nicht filtern", "fr": "Ne pas filtrer", "es": "No filtrar"},
    "Moderate": {"res": "YouTube:@array/safe_search_levels:1", "hu": "Közepes", "de": "Moderat", "fr": "Modéré", "es": "Moderado"},
    "Strict": {"res": "YouTube:@array/safe_search_levels:2", "hu": "Szigorú", "de": "Strikt", "fr": "Strict", "es": "Estricto"},
    "YT Help": {"res": "YouTube:pref_help_title", "hu": "Súgó", "de": "Hilfe", "fr": "Aide", "es": "Ayuda", "en": "Help"},
    "Find answers to your YouTube questions here": {"res": "YouTube:pref_help_summary", "hu": "Itt megtalálod a választ a YouTube-bal kapcsolatos kérdéseidre", "de": "Hier findest du Antworten auf deine Fragen zu YouTube.", "fr": "Trouvez ici la réponse à vos questions concernant YouTube", "es": "Encuentra respuestas a tus preguntas de YouTube aquí"},
    "YT Feedback": {"res": "YouTube:pref_feedback_title", "hu": "Visszajelzés", "de": "Feedback", "fr": "Commentaires", "es": "Comentarios", "en": "Feedback"},
    "Help us make YouTube better": {"res": "YouTube:pref_feedback_summary", "hu": "Segíts a YouTube fejlesztésében", "de": "Hilf uns, YouTube zu verbessern", "fr": "Aidez-nous à améliorer YouTube.", "es": "Ayúdanos a mejorar YouTube."},
    "Google Mobile Terms of Service": {"res": "YouTube:pref_mobile_terms_title", "hu": "Google Mobil Általános Szerződési Feltételek", "de": "Nutzungsbedingungen für mobile Google-Dienste", "fr": "Conditions d'utilisation Google Mobile", "es": "Condiciones servicio móviles"},
    "Read Google Mobile Terms of Service": {"res": "YouTube:pref_mobile_terms_summary", "hu": "A Google Mobil Általános Szerződési Feltételek elolvasása", "de": "Nutzungsbedingungen für mobile Google-Dienste lesen", "fr": "Lisez les conditions d'utilisation de Google Mobile.", "es": "Consulta las Condiciones del servicio de Google para móviles"},
    "YouTube Terms of Service": {"res": "YouTube:pref_youtube_terms_title", "hu": "YouTube - ÁSzF", "de": "YouTube-Nutzung", "fr": "Conditions d'utilisation YouTube", "es": "Términos uso de YouTube"},
    "Read YouTube's Terms of Service": {"res": "YouTube:pref_youtube_terms_summary", "hu": "A YouTube Általános Szerződési Feltételeinek elolvasása", "de": "Nutzungsbedingungen von YouTube lesen", "fr": "Lisez les conditions d'utilisation de YouTube.", "es": "Consulta los Términos de uso de YouTube"},
    "Google Mobile Privacy Policy": {"res": "YouTube:pref_mobile_privacy_title", "hu": "Google Mobil - adatvédelmi irányelvek", "de": "Mobile-Datenschutz", "fr": "Règles de confidentialité - Mobile", "es": "Política privacidad móviles"},
    "Read Google Mobile Privacy Policy": {"res": "YouTube:pref_mobile_privacy_summary", "hu": "Google Mobil adatvédelmi irányelveinek elolvasása", "de": "Datenschutzbestimmungen von Google Mobile lesen", "fr": "Lisez les règles de confidentialité de Google Mobile.", "es": "Consulta la Política de privacidad de Google para móviles"},
    "YouTube Privacy Policy": {"res": "YouTube:pref_youtube_privacy_title", "hu": "YouTube -- Adatvédelmi irányelvek", "de": "YouTube-Datenschutz", "fr": "Règles de confidentialité - YouTube", "es": "Política privacidad YouTube"},
    "Read YouTube's Privacy Policy": {"res": "YouTube:pref_youtube_privacy_summary", "hu": "A YouTube adatvédelmi irányelveinek elolvasása", "de": "Datenschutzbestimmungen von YouTube lesen", "fr": "Lisez les règles de confidentialité de YouTube.", "es": "Consulta la Política de privacidad de YouTube"},
    "Open source licenses": {"res": "YouTube:open_source_licenses_title", "hu": "Nyílt forráskódú licencek", "de": "Open-Source-Lizenzen", "fr": "Licences Open Source", "es": "Licencias de software libre"},
    "License details for open source software": {"res": "YouTube:open_source_licenses_description", "hu": "A nyílt forráskódú szoftverekhez kapcsolódó licenc részletei", "de": "Lizenzdetails für Open-Source-Software", "fr": "Informations sur la licence des logiciels Open Source", "es": "Detalles de las licencias de software de código abierto"},
    "App version": {"res": "YouTube:pref_version_title", "hu": "Alkalmazás verziója", "de": "App-Version", "fr": "Version de l'application", "es": "Versión de la aplicación"},
    "Create playlist": {"res": "YouTube:menu_add_playlist", "hu": "Lejátszási lista létrehozása", "de": "Playlist erstellen", "fr": "Créer une playlist", "es": "Crear lista"},
    "Playlist created.": {"res": "YouTube:create_playlist_done", "hu": "Lejátszási lista létrehozva", "de": "Playlist erstellt", "fr": "Playlist créée", "es": "Lista de reproducción creada"},
    "%1$s's activity": {"res": "YouTube:subscription_user", "hu": "%1$s tevékenysége", "de": "%1$s-Aktivität", "fr": "Activité de %1$s", "es": "Actividad de %1$s"},
    "by %1$s": {"res": "YouTube:playlist_details_without_videos", "hu": "összeállította: %1$s", "de": "von %1$s", "fr": "de %1$s", "es": "de %1$s"},
    "by %1$s | 1 video": {"res": "YouTube:playlist_details_with_one_video", "hu": "- %1$s | 1 videó", "de": "von %1$s | 1 Video", "fr": "de %1$s | 1 vidéo", "es": "de %1$s | 1 vídeo"},
    "by %1$s | %2$d videos": {"res": "YouTube:playlist_details_with_several_videos", "hu": "- %1$s | %2$d videó", "de": "von %1$s | %2$d Videos", "fr": "de %1$s | %2$d vidéos", "es": "de %1$s | vídeos de %2$d"},
    "Video chat": {"res": "Talk:menu_video_chat", "hu": "Videocsevegés", "de": "Video-Chat", "fr": "Chat vidéo", "es": "Chat de vídeo"},
    "Voice chat": {"res": "Talk:menu_voice_chat", "hu": "Audiocsevegés", "de": "Sprach-Chat", "fr": "Chat audio", "es": "Chat de voz"},
    "Display options": {"res": "Talk:menu_sort_header", "hu": "Megjelenítési beállítások", "de": "Anzeigeoptionen", "fr": "Options d'affichage", "es": "Mostrar opciones"},
    "End all chats": {"res": "Talk:menu_leave_all_chats", "hu": "Minden csevegés befejezése", "de": "Alle Chats beenden", "fr": "Quitter tous les chats", "es": "Finalizar todos los chats"},
    "Sign out": {"res": "Talk:menu_sign_out", "hu": "Kijelentkezés", "de": "Abmelden", "fr": "Se déconnecter", "es": "Salir"},
    "G+: Refresh": {"res": "PlusOne:menu_refresh", "hu": "Frissítés", "de": "Aktualisieren", "fr": "Actualiser", "es": "Actualizar", "en": "Refresh"},
    "G+: Search": {"res": "PlusOne:menu_search", "hu": "Keresés", "de": "Suchen", "fr": "Rechercher", "es": "Buscar", "en": "Search"},
    "G+: Check in": {"res": "PlusOne:menu_checkin", "hu": "Bejelentkezés", "de": "Check-in", "fr": "Check-in", "es": "Registrar una visita", "en": "Check in"},
    "G+: Choose circles": {"res": "PlusOne:menu_select_circles", "hu": "Körök kiválasztása", "de": "Kreise wählen", "fr": "Choisir des cercles", "es": "Elegir círculos", "en": "Choose circles"},
    "G+: Help": {"res": "PlusOne:menu_home_help", "hu": "Súgó", "de": "Hilfe", "fr": "Aide", "es": "Ayuda", "en": "Help"},
    "Invites": {"res": "Talk:menu_show_invites", "hu": "Meghívások", "de": "Einladungen", "fr": "Invités", "es": "Invitados"},
    "Friend info": {"res": "Talk:menu_user_info", "hu": "Ismerős adatai", "de": "Kontaktinfo", "fr": "Infos sur l'ami", "es": "Información de tu amigo/a"},
    "Add to chat": {"res": "Talk:menu_add_contact", "hu": "Hozzáadás a csevegéshez", "de": "Zum Chatten einladen", "fr": "Ajouter au chat", "es": "Añadir al chat"},
    "Clear chat history": {"res": "Talk:menu_clear_chat", "hu": "Csevegési előzmények törlése", "de": "Chat-Protokoll löschen", "fr": "Effacer l'historique du chat", "es": "Borrar historial de chat"},
    "Shop": {"res": "BooksTablet:menu_shop", "hu": "Bolt", "de": "Kaufmodus", "fr": "Boutique", "es": "Tienda"},
    "Contents": {"res": "BooksTablet:menu_table_of_contents", "hu": "Tartalom", "de": "Inhaltsverzeichnis", "fr": "Table des matières", "es": "Índice"},
    "My Rentals": {"res": "Videos:tab_rentals", "hu": "Saját kölcsönzések", "de": "Meine Leihvideos", "fr": "Mes films", "es": "Mis alquileres"},
    "Personal Videos": {"res": "Videos:tab_personal_videos", "hu": "Személyes videók", "de": "Persönliche Videos", "fr": "Vidéos perso", "es": "Vídeos personales"},
    "Movies: Shop": {"res": "Videos:menu_shop", "hu": "Bolt", "de": "Shop", "fr": "Boutique", "es": "Tienda", "en": "Shop"},
    "Welcome!": {"res": "Videos:welcome_title", "hu": "Üdvözlünk!", "de": "Willkommen!", "fr": "Bienvenue !", "es": "¡Te damos la bienvenida!"},
    "Looks like you don't have any rentals. Touch the shop icon above to browse our full catalog, or select from our most popular rentals below.": {"res": "Videos:welcome_instructions", "hu": "Úgy tűnik, nincsenek kölcsönzéseid. Érintsd meg a bolt fenti ikonját teljes katalógusunk böngészéséhez, vagy válassz a legnépszerűbb kölcsönzéseinkből alább.", "de": "Offenbar hast du noch keine Videos geliehen. Berühre oben das Shop-Symbol, um unseren vollständigen Katalog anzusehen, oder triff unten eine Auswahl aus unseren beliebtesten Leihvideos.", "fr": "Il semble que vous n'ayez aucune location en cours. Appuyez sur l'icône de la boutique ci-dessus pour parcourir notre catalogue complet ou faites votre choix parmi les locations les plus populaires ci-dessous.", "es": "Parece que no tienes alquileres. Toca el icono de tienda situado arriba para consultar todo el catálogo o selecciona uno de los alquileres más populares que aparecen a continuación."},
    "There was a problem with the network": {"res": "Videos:error_network", "hu": "Gond volt a hálózattal", "de": "Es gab ein Problem mit dem Netzwerk", "fr": "Un problème s'est produit au niveau du réseau.", "es": "Ha ocurrido un problema con la red."},
    "Retry": {"res": "Videos:retry", "hu": "Újra", "de": "Wiederholen", "fr": "Réessayer", "es": "Reintentar"},
    "You don't have any personal videos": {"res": "Videos:no_local_videos_found", "hu": "Nincsenek személyes videóid", "de": "Keine persönlichen Videos vorhanden", "fr": "Vous n'avez aucune vidéo personnelle.", "es": "No tienes vídeos personales."},
    "Manage offline rentals": {"res": "Videos:menu_manage_offline", "hu": "Offline kölcsönzések kezelése", "de": "Offline-Leihvideos verwalten", "fr": "Gérer films hors connexion", "es": "Admin alquileres sin conexión"},
    "Movies: Done": {"res": "Videos:done", "hu": "Kész", "de": "Fertig", "fr": "OK", "es": "Listo", "en": "Done"},
    "Movies: Make available offline": {"res": "Videos:make_offline", "hu": "Legyen elérhető kapcsolat nélkül", "de": "Offline bereitstellen", "fr": "Rendre disponible hors connexion", "es": "Disponible sin conexión", "en": "Make available offline"},
    "Movies: %s free": {"res": "Videos:free_space_format", "hu": "%s szabad", "de": "%s verfügbar", "fr": "%s disponible(s)", "es": "%s libres", "en": "%s free"},
    "Movies: no rentals": {"res": "Videos:no_my_purchases_found", "hu": "Nincsenek kölcsönzései", "de": "Du hast keine Leihvideos.", "fr": "Vous n'avez aucune location.", "es": "No tienes alquileres.", "en": "You don't have any rentals"},
    "Movies: Streaming": {"res": "Videos:pref_warning_streaming_bandwidth_title", "hu": "Adatfolyam", "de": "Streaming", "fr": "Streaming", "es": "Streaming", "en": "Streaming"},
    "Movies: Warn me before streaming over a mobile network.": {"res": "Videos:pref_warning_streaming_bandwidth_summary", "hu": "Figyelmeztessen mobilhálózaton keresztüli adatfolyam előtt.", "de": "Mich vor dem Streaming über ein Mobilfunknetz warnen", "fr": "M'avertir avant tout visionnage via un réseau mobile", "es": "Avisarme antes de hacer streaming en red móvil", "en": "Warn me before streaming over a mobile network."},
    "Movies: Downloads": {"res": "Videos:pref_download_policy_title", "hu": "Letöltések", "de": "Downloads", "fr": "Téléchargements", "es": "Descargas", "en": "Downloads"},
    "Movies: Specify network preferences for downloads.": {"res": "Videos:pref_download_policy_summary", "hu": "Adja meg hálózati preferenciáit a letöltésekhez.", "de": "Netzwerkeinstellungen für Downloads festlegen", "fr": "Indiquer les préférences de réseau en matière de téléchargement", "es": "Especificar las preferencias de red para descargar", "en": "Specify network preferences for downloads."},
    "Movies: Caption font size": {"res": "Videos:pref_subtitles_size_title", "hu": "Képaláírás betűmérete", "de": "Untertitelgröße", "fr": "Taille de police des sous-titres", "es": "Tamaño de los subtítulos", "en": "Caption font size"},
    "Movies: Sets the font size to use for on-screen caption text.": {"res": "Videos:pref_subtitles_size_summary", "hu": "A képernyőn megjelenő feliratokhoz használt betűméretet állítja be.", "de": "Legt die zu verwendende Schriftgröße für Bildschirmuntertitel fest", "fr": "Définit la taille de la police à utiliser pour l'affichage des sous-titres.", "es": "Establecer el tamaño de fuente que usará en los subtítulos en pantalla", "en": "Sets the font size to use for on-screen caption text."},
    "Movies: Open source licenses": {"res": "Videos:open_source_licenses_title", "hu": "Nyílt forráskódú licencek", "de": "Open-Source-Lizenzen", "fr": "Licences Open Source", "es": "Licencias de software libre", "en": "Open source licenses"},
    "Movies: License details for open source software": {"res": "Videos:open_source_licenses_description", "hu": "A nyílt forráskódú szoftverekhez kapcsolódó licenc részletei", "de": "Lizenzdetails für Open-Source-Software", "fr": "Informations sur la licence des logiciels Open Source", "es": "Detalles de las licencias de software de código abierto", "en": "License details for open source software"},
    "Movies: Application version": {"res": "Videos:pref_version_title", "hu": "Alkalmazás verziószáma", "de": "App-Version", "fr": "Version de l'application", "es": "Versión de la aplicación", "en": "Application version"},
    "Movies: Download only on WiFi": {"res": "Videos:download_when_on_wifi", "hu": "Letöltés csak Wi-Fin keresztül", "de": "Nur bei aktiver WLAN-Verbindung herunterladen", "fr": "Télécharger uniquement via Wi-Fi", "es": "Descargar solo en Wi-Fi", "en": "Download only on WiFi"},
    "Movies: Download on any network": {"res": "Videos:download_on_any_network", "hu": "Letöltés bármely hálózaton", "de": "Über beliebiges Netz herunterladen", "fr": "Télécharger via n'importe quel réseau", "es": "En cualquier red", "en": "Download on any network"},
    "Movies: Small": {"res": "Videos:@array/subtitles_size_entries:0", "hu": "Kicsi", "de": "Klein", "fr": "Petite", "es": "Pequeño", "en": "Small"},
    "Movies: Medium": {"res": "Videos:@array/subtitles_size_entries:1", "hu": "Közepes", "de": "Mittel", "fr": "Moyenne", "es": "Mediano", "en": "Medium"},
    "Movies: Large": {"res": "Videos:@array/subtitles_size_entries:2", "hu": "Nagy", "de": "Groß", "fr": "Grande", "es": "Grande", "en": "Large"},
    "Movies: Extra Large": {"res": "Videos:@array/subtitles_size_entries:3", "hu": "Extranagy", "de": "Extragroß", "fr": "Très grande", "es": "Muy grande", "en": "Extra Large"},
    "Movies: Cancel": {"res": "Videos:cancel", "hu": "Mégse", "de": "Abbrechen", "fr": "Annuler", "es": "Cancelar", "en": "Cancel"},
    "Movies: OK": {"res": "framework:ok", "hu": "OK", "de": "OK", "fr": "OK", "es": "Aceptar", "en": "OK"},
    "Movies: Top rentals": {"res": "Videos:top_rentals", "hu": "Legnépszerűbb kölcsönzések", "de": "Beliebteste Leihvideos", "fr": "Top des locations", "es": "Más alquilados", "en": "Top Rentals"},
    "Movies: Watch this movie": {"res": "Videos:popup_watch", "hu": "Film megtekintése", "de": "Diesen Film ansehen", "fr": "Visionner ce film", "es": "Ver esta película", "en": "Watch this movie"},
    "Movies: popup offline": {"res": "Videos:popup_available_offline", "hu": "Offline is elérhető", "de": "Offline bereitstellen", "fr": "Consulter hors connex.", "es": "Disponible sin conexión", "en": "Make available offline"},
    "Movies: Watch": {"res": "Videos:title_watch", "hu": "Megtekintés", "de": "Ansehen", "fr": "Visionner", "es": "Ver", "en": "Watch"},
    "Movies: About to expire": {"res": "Videos:about_to_expire", "hu": "Hamarosan lejár", "de": "Läuft gleich ab", "fr": "Sur le point d'expirer", "es": "A punto de caducar", "en": "About to expire"},
    "Expires in 1 day": {"res": "Videos:@plurals/days_remaining:one", "hu": "Lejár 1 nap múlva", "de": "Läuft in 1 Tag ab", "fr": "Expire dans un jour", "es": "Caduca en un día."},
    "Expires in %1$d days": {"res": "Videos:@plurals/days_remaining:other", "hu": "%1$d nap múlva lejár", "de": "Ablauf in %1$d Tagen", "fr": "Expire dans %1$d jours", "es": "Caduca en %1$d días."},
    "Expires in 1 hour": {"res": "Videos:@plurals/hours_remaining:one", "hu": "1 óra múlva lejár", "de": "Läuft in 1 Stunde ab", "fr": "Expire dans une heure", "es": "Caduca en una hora."},
    "Expires in %1$d hours": {"res": "Videos:@plurals/hours_remaining:other", "hu": "%1$d óra múlva lejár", "de": "Ablauf in %1$d Stunden", "fr": "Expire dans %1$d heures", "es": "Caduca en %1$d horas."},
    "Would you like to resume watching from %1$s ?": {"res": "Videos:resume_time_confirmation", "hu": "Szeretné tovább nézni innen: %1$s?", "de": "Möchtest du die Wiedergabe bei %1$s fortsetzen?", "fr": "Souhaitez-vous reprendre le visionnage à partir de %1$s ?", "es": "Te gustaría reanudar la reproducción desde %1$s?"},
    "Would you like to begin playback? This rental will expire %1$d hours after you start watching it.": {"res": "Videos:begin_playback_confirmation", "hu": "Szeretné megkezdeni a lejátszást? Ez a kölcsönzés %1$d órával az után jár le, hogy elkezdi nézni.", "de": "Möchtest du die Wiedergabe starten? Danach hast du noch %1$d Stunden Zeit zum Ansehen.", "fr": "Souhaitez-vous commencer le visionnage ? Cette location expire %1$d heures après le début du visionnage.", "es": "¿Te gustaría iniciar la reproducción? Este alquiler caducará %1$d horas después de comenzar la reproducción."},
    "Movies: Settings title": {"res": "Videos:settings_title", "hu": "Beállítások", "de": "Einstellungen", "fr": "Paramètres", "es": "Ajustes", "en": "Settings"},
    "Movies: Accounts": {"res": "Videos:logout", "hu": "Fiókok", "de": "Konten", "fr": "Comptes", "es": "Cuentas", "en": "Accounts"},
    "Movies: Settings": {"res": "Videos:menu_settings", "hu": "Beállítások", "de": "Einstellungen", "fr": "Paramètres", "es": "Ajustes", "en": "Settings"},
    "Movies: Help": {"res": "Videos:menu_help", "hu": "Súgó", "de": "Hilfe", "fr": "Aide", "es": "Ayuda", "en": "Help"},
    "Movies: Contact us": {"res": "Videos:menu_contact", "hu": "Kapcsolatfelvétel", "de": "Kontakt", "fr": "Nous contacter", "es": "Contacto", "en": "Contact us"},
    "Movies: Send feedback": {"res": "Videos:menu_feedback", "hu": "Visszajelzés küldése", "de": "Feedback geben", "fr": "Commentaires", "es": "Enviar comentarios", "en": "Send feedback"},
    "Google Search": {"res": "GoogleQuickSearchBox:google_search_hint", "hu": "Google Keresés", "de": "Google-Suche", "fr": "Recherche Google", "es": "Búsqueda de Google"},
    "Searchable items": {"res": "GoogleQuickSearchBox:search_sources", "hu": "Kereshető elemek", "de": "Durchsuchbare Elemente", "fr": "Sources", "es": "Elementos de búsqueda"},
    "Choose what to search on the phone": {"res": "GoogleQuickSearchBox:search_sources_summary", "hu": "Válassza ki, mire szeretne keresni a telefonján", "de": "Auswahl für die Suche auf dem Telefon", "fr": "Sélectionner les sources à explorer sur le téléphone lors d'une recherche", "es": "Elegir lo que se quiere buscar en el teléfono"},
    "QSB: Menu": {"res": "GoogleQuickSearchBox:accessibility_menu_button", "hu": "Menü", "de": "Menü", "fr": "Menu", "es": "Menú", "en": "Menu"},
    "QSB: Settings": {"res": "GoogleQuickSearchBox:menu_settings", "hu": "Beállítások", "de": "Einstellungen", "fr": "Paramètres", "es": "Ajustes", "en": "Settings"},
    "QSB: Help": {"res": "GoogleQuickSearchBox:menu_help", "hu": "Súgó", "de": "Hilfe", "fr": "Aide", "es": "Ayuda", "en": "Help"},
    "QSB: Google Search settings": {"res": "GoogleQuickSearchBox:search_settings", "hu": "Google Keresés beállításai", "de": "Google-Sucheinstellungen", "fr": "Param. Recherche Google", "es": "Ajustes búsqueda Google", "en": "Google Search settings"},
    "QSB: Google Search": {"res": "GoogleQuickSearchBox:google_settings_category_title", "hu": "Google Keresés", "de": "Google-Suche", "fr": "Recherche Google", "es": "Búsqueda de Google", "en": "Google Search"},
    "QSB: Google Account": {"res": "GoogleQuickSearchBox:select_google_account", "hu": "Google Fiók", "de": "Google-Konto", "fr": "Compte Google", "es": "Cuenta de Google", "en": "Google Account"},
    "QSB: Use Web History": {"res": "GoogleQuickSearchBox:search_history", "hu": "Internetes előzmények használata", "de": "Webprotokoll verwenden", "fr": "Activer/Désactiver l'historique Web", "es": "Utilizar historial web", "en": "Use Web History"},
    "QSB: history on": {"res": "GoogleQuickSearchBox:search_history_summary_enabled", "hu": "%1$s internetes előzményjavaslatai megjelenítve", "de": "Vorschläge des Webprotokolls von %1$s werden angezeigt.", "fr": "Affichage des suggestions de l'historique Web de %1$s activé", "es": "Mostrando sugerencias del Historial web de %1$s", "en": "Showing Web History suggestions from %1$s"},
    "QSB: history off": {"res": "GoogleQuickSearchBox:search_history_summary_disabled", "hu": "%1$s internetes előzményjavaslatainak megjelenítése", "de": "Vorschläge des Webprotokolls von %1$s anzeigen", "fr": "Afficher les suggestions de l'historique Web de %1$s", "es": "Mostrar sugerencias del Historial web de %1$s", "en": "Show Web History suggestions from %1$s"},
    "QSB: Manage Web History": {"res": "GoogleQuickSearchBox:manage_search_history", "hu": "Internetes előzmények kezelése", "de": "Webprotokoll verwalten", "fr": "Gérer l'historique Web", "es": "Administrar historial web", "en": "Manage Web History"},
    "QSB: manage summary": {"res": "GoogleQuickSearchBox:manage_search_history_summary", "hu": "Jelentkezzen be a(z) %1$s fiókkal a böngészőbe, és nyissa meg az Internetes előzményeket az elemek kezeléséhez", "de": "Melden Sie sich als %1$s im Browser an und öffnen Sie das Webprotokoll zum Pausieren, Löschen oder Entfernen einzelner Einträge.", "fr": "Se connecter à %1$s dans le navigateur et ouvrir l'historique Web pour interrompre, supprimer ou retirer des éléments", "es": "Inicia sesión como %1$s en el navegador y abre el Historial web para pausar o eliminar elementos individuales.", "en": "Sign in as %1$s in the Browser and open Web History to pause, delete or remove individual items."},
    "QSB: Clear on-device search history": {"res": "GoogleQuickSearchBox:clear_shortcuts", "hu": "Keresési előzmények törlése", "de": "Suchverlauf auf Gerät löschen", "fr": "Effacer historique recherche", "es": "Borrar historial de búsqueda", "en": "Clear on-device search history"},
    "QSB: clear prompt": {"res": "GoogleQuickSearchBox:clear_shortcuts_prompt", "hu": "Ezzel törli a legutóbb kiválasztott javaslatokat az eszközön található tartalmakból és alkalmazásokból.\n\n(A böngésző előzményeinek törléséhez használja a böngészőbeállításokat)", "de": "Hiermit wird der Verlauf der kürzlich gewählten Vervollständigungen für Inhalte und Apps auf diesem Gerät gelöscht.\n\nDen Verlauf des Browsers löschen Sie in den Browser-Einstellungen.", "fr": "Cette action effacera l'historique des suggestions récemment sélectionnées pour le contenu et les applications de cet appareil.\n\nPour supprimer l'historique du navigateur, accédez à ses paramètres.", "es": "Se borrará el historial de últimas sugerencias de contenido y aplicaciones seleccionadas en este dispositivo.\n\n(Para eliminar el historial del navegador, utiliza la configuración del navegador).", "en": "This will clear the history of recently chosen suggestions for content and apps on this device.\n\n(To delete the Browser’s history, use the Browser’s settings)"},
    "QSB: Clear history": {"res": "GoogleQuickSearchBox:clear_shortcuts_agree", "hu": "Előzmények törlése", "de": "Verlauf löschen", "fr": "Effacer l'historique", "es": "Borrar historial", "en": "Clear history"},
    "QSB: Don't clear history": {"res": "GoogleQuickSearchBox:clear_shortcuts_disagree", "hu": "Ne törölje az előzményeket", "de": "Verlauf nicht löschen", "fr": "Ne pas effacer l'historique", "es": "No borrar historial", "en": "Don't clear history"},
    "QSB: Use My Location": {"res": "GoogleQuickSearchBox:use_location_title", "hu": "Saját pozíció használata", "de": "Standort verwenden", "fr": "Utiliser Ma position", "es": "Utilizar Mi ubicación", "en": "Use My Location"},
    "QSB: location summary": {"res": "GoogleQuickSearchBox:yes_agree_use_location", "hu": "Google keresési találatok és egyéb Google-szolgáltatások használata Saját pozícióval", "de": "Meinen Standort für Google-Suchergebnisse und andere Google-Dienste verwenden", "fr": "Utiliser ma position pour les résultats de recherche Google et les autres services Google", "es": "Utilizar Mi ubicación para la búsqueda de Google y otros servicios", "en": "Use My Location for Google Search results and other Google services"},
    "QSB: Search on google.com": {"res": "GoogleQuickSearchBox:use_google_com", "hu": "Keresés itt: google.com", "de": "Auf google.com suchen", "fr": "Recherche sur google.com", "es": "Buscar en google.com", "en": "Search on google.com"},
    "QSB: google.com summary": {"res": "GoogleQuickSearchBox:current_search_base_url_google_com", "hu": "A www.google.com címet használja a helyi domain helyett (%1$s)", "de": "Statt Ihrer lokalen Domain (%1$s) wird www.google.com verwendet.", "fr": "Utilisation de www.google.com au lieu de votre domaine local (%1$s)", "es": "Se está utilizando www.google.com en lugar de tu dominio local (%1$s).", "en": "Using www.google.com instead of your local domain (%1$s)"},
    "QSB: Terms of Service": {"res": "GoogleQuickSearchBox:settings_tos_title", "hu": "Általános Szerződési Feltételek", "de": "Nutzungsbedingungen", "fr": "Conditions d'utilisation", "es": "Condiciones del servicio", "en": "Terms of Service"},
    "QSB: Open Source Licenses": {"res": "GoogleQuickSearchBox:license_activity_title", "hu": "Nyílt forráskódú licencek", "de": "Open-Source-Lizenzen", "fr": "Licences Open Source", "es": "Licencias de software libre", "en": "Open Source Licenses"},
    "QSB Apps": {"res": "ApplicationsProvider:search_label", "hu": "Alkalmazások", "de": "Apps", "fr": "Applications", "es": "Aplicaciones", "en": "Apps"},
    "Names of installed applications": {"res": "ApplicationsProvider:settings_description", "hu": "A telepített alkalmazások nevei", "de": "Namen der installierten Apps", "fr": "Noms des applications installées", "es": "Nombres de aplicaciones instaladas"},
    "QSB Play Books": {"res": "BooksTablet:main_activity_name", "hu": "Play Könyvek", "de": "Play Books", "fr": "Play Livres", "es": "Play Books", "en": "Play Books"},
    "Books in your library": {"res": "BooksTablet:search_settings_description", "hu": "Könyvek a könyvtárában", "de": "Bücher in meiner Bibliothek", "fr": "Livres de votre bibliothèque", "es": "Libros de tu biblioteca"},
    "QSB Browser": {"res": "BrowserGoogle:application_name", "hu": "Böngésző", "de": "Browser", "fr": "Navigateur", "es": "Navegador", "en": "Browser"},
    "Bookmarks and web history": {"res": "BrowserGoogle:search_settings_description", "hu": "Könyvjelzők és internetes előzmények", "de": "Lesezeichen und Webprotokoll", "fr": "Favoris et historique Web", "es": "Marcadores e historial web"},
    "QSB People": {"res": "Contacts:people", "hu": "Személyek", "de": "Kontakte", "fr": "Contacts", "es": "Contactos", "en": "People"},
    "Names of your contacts": {"res": "Contacts:search_settings_description", "hu": "Ismerősök nevei", "de": "Namen meiner Kontakte", "fr": "Noms de vos contacts", "es": "Nombres de tus contactos"},
    "QSB Messaging": {"res": "Mms:search", "hu": "Üzenetek", "de": "SMS/MMS", "fr": "SMS/MMS", "es": "Mensajes", "en": "Messaging"},
    "Text in your messages": {"res": "Mms:search_setting_description", "hu": "Üzenetek szövegében", "de": "Text in meinen Nachrichten", "fr": "Texte de vos messages", "es": "Texto de los mensajes"},
    "QSB Play Music": {"res": "Music2:musicbrowserlabel", "hu": "Play Zene", "de": "Play Music", "fr": "Play Musique", "es": "Play Music", "en": "Play Music"},
    "Artists, albums, and tracks": {"res": "Music2:search_settings_description", "hu": "Előadók, albumok és számok", "de": "Interpreten, Alben und Tracks", "fr": "Artistes, albums et morceaux", "es": "Artistas, álbumes y pistas"},
    "QSB Play Movies": {"res": "Videos:application_name", "hu": "Play Filmek", "de": "Play Movies", "fr": "Play Films", "es": "Play Films", "en": "Play Movies"},
    "Rented Movies": {"res": "Videos:global_search_settings_description", "hu": "Kölcsönzött filmek", "de": "Geliehene Videos", "fr": "Films loués", "es": "Películas alquiladas"},
    "QSB Voice Search": {"res": "VoiceSearch:appName", "hu": "Hangalapú keresés", "de": "Sprachsuche", "fr": "Recherche vocale", "es": "Búsqueda por voz", "en": "Voice Search"},
    "Voice Search history": {"res": "VoiceSearch:shortcuts_searchable_description", "hu": "Hangalapú keresés előzményei", "de": "Verlauf der Sprachsuche", "fr": "Historique des recherches vocales", "es": "Historial de Búsqueda por voz"},
    "Listening…": {"res": "VoiceDialer:listening", "hu": "Figyelés...", "de": "Jetzt sprechen...", "fr": "Écoute en cours…", "es": "Escuchando..."},
    "No results, try again.": {"res": "VoiceDialer:no_results_tts", "hu": "Nincs találat, próbálja újra.", "de": "Keine Ergebnisse, versuchen Sie es erneut.", "fr": "Aucun résultat, réessayez.", "es": "No se ha encontrado ningún resultado. Vuelve a intentarlo."},
    "Did you know…": {"res": "VoiceDialer:tool_tip_title", "hu": "Tudta...", "de": "Wussten Sie schon...", "fr": "Saviez-vous que...", "es": "¿Sabías que...?"},
    "Search Google Talk": {"res": "Talk:search_hint", "hu": "Keresés a Google Csevegőben", "de": "In Google Talk suchen", "fr": "Rechercher dans Talk", "es": "Buscar Google Talk"},
    "Search chat history": {"res": "Talk:search_chats_line1", "hu": "Keresés a csevegési előzményekben", "de": "In Chat-Liste suchen", "fr": "Rechercher dans l'historique des chats", "es": "Buscar en el historial de chat"},
    "for '%1$s'": {"res": "Talk:search_chats_line2", "hu": "a következőre: %1$s", "de": "nach \"%1$s\"", "fr": "pour \"%1$s\"", "es": "de \"%1$s\""},
    "Send invite": {"res": "Talk:add_friend_line1", "hu": "Meghívó küldése", "de": "Einladung senden", "fr": "Envoyer une invitation", "es": "Enviar invitación"},
    "to '%1$s'": {"res": "Talk:add_friend_line2", "hu": "a következőnek: %1$s", "de": "an \"%1$s\"", "fr": "à \"%1$s\"", "es": "a \"%1$s\""},
    "Chats matching \"%1$s\"": {"res": "Talk:search_results", "hu": "\"%1$s\" keresésnek megfelelő beszélgetések", "de": "Passende Chats zu \"%1$s\"", "fr": "Chats correspondant à \"%1$s\"", "es": "Chats que coincidan con \"%1$s\""},
    "Invite a friend to chat": {"res": "Talk:invite_buddy", "hu": "Ismerős meghívása csevegésre", "de": "Laden Sie einen Freund zum Chatten ein.", "fr": "Inviter un ami à chatter", "es": "Invitar a un amigo a chatear"},
    "Send chat invitation to": {"res": "Talk:invite_instruction", "hu": "Csevegési meghívás küldése a következőnek:", "de": "Einladung zum Chatten senden an", "fr": "Envoyer une invitation à", "es": "Enviar una invitación de chat a"},
    "Type email address": {"res": "Talk:invite_hint", "hu": "Írjon be egy e-mail címet", "de": "E-Mail-Adresse eingeben", "fr": "Saisissez l'adresse e-mail", "es": "Escribe tu correo"},
    "DONE": {"res": "Talk:invite_label", "hu": "KÉSZ", "de": "FERTIG", "fr": "TERMINÉ", "es": "LISTO"},
    "CANCEL": {"res": "Talk:invite_label_cancel", "hu": "MÉGSE", "de": "Abbrechen", "fr": "ANNULER", "es": "CANCELAR"},
    "Invitation sent.": {"res": "Talk:invitation_sent", "hu": "Meghívó elküldve.", "de": "Einladung gesendet", "fr": "Invitation envoyée.", "es": "Invitación enviada"},
    "Talk settings": {"res": "Talk:menu_settings", "hu": "Beállítások", "de": "Einstellungen", "fr": "Paramètres", "es": "Ajustes", "en": "Settings"},
    "Cancel": {"res": "Talk:cancel", "hu": "Mégse", "de": "Abbrechen", "fr": "Annuler", "es": "Cancelar"},
    "Sort friends by": {"res": "Talk:sort_friends_dialog_title", "hu": "Ismerősök rendezése:", "de": "Freunde sortieren nach", "fr": "Trier mes amis par", "es": "Ordenar amigos por"},
    "Availability": {"res": "Talk:@array/sort_choices:0", "hu": "Elérhetőség szerint", "de": "Verfügbarkeit", "fr": "Disponibilité", "es": "Disponibilidad"},
    "Name": {"res": "Talk:@array/sort_choices:1", "hu": "Név", "de": "Name", "fr": "Nom", "es": "Nombre"},
    "Recency": {"res": "Talk:@array/sort_choices:2", "hu": "Frissesség szerint", "de": "Aktualität", "fr": "Dernière visite", "es": "Fecha más reciente"},
    "Choose friend to invite": {"res": "Talk:group_chat_add_contact", "hu": "A meghívni kívánt ismerős kiválasztása", "de": "Freund auswählen", "fr": "Sélectionner un ami à inviter", "es": "Seleccionar un amigo/a para invitarlo"},
    "Invitation sent to %s": {"res": "Talk:group_chat_invited", "hu": "A meghívó elküldve %s felhasználónak", "de": "Einladung an %s gesendet", "fr": "Invitation envoyée à %s", "es": "Invitación enviada a %s"},
    "This is now a group chat.": {"res": "Talk:convert_to_groupchat", "hu": "Csoportos csevegés zajlik.\nTovábbi személyek meghívásához érintse meg a Csevegő menüt, majd a Hozzáadás a csevegéshez parancsot.", "de": "Dies ist nun ein Gruppen-Chat.\nTippen Sie zum Einladen weiterer Personen auf das Menü \"Chat\" und dann auf \"Zum Chatten einladen\".", "fr": "Ce chat est désormais un chat en groupe.\nPour inviter d'autres personnes, appuyez sur le menu \"Chat\", puis sur \"Ajouter au chat\".", "es": "Esto es un chat de grupo.\nPara invitar a alguien, toca el menú de chat y, a continuación, selecciona Añadir al chat.", "en": "This is now a group chat.\nTo invite others, touch the Chat menu then touch Add to Chat."},
    "Group chat": {"res": "Talk:group_chat", "hu": "Csoportos csevegés", "de": "Gruppen-Chat", "fr": "Chat en groupe", "es": "Chat de grupo"},
    "Block": {"res": "Talk:block_button", "hu": "Letiltás", "de": "Blockieren", "fr": "Bloquer", "es": "Bloquear"},
    "Remove": {"res": "Talk:button_remove", "hu": "Törlés", "de": "Entfernen", "fr": "Supprimer", "es": "Eliminar"},
    "General": {"res": "Talk:gtalk_general_settings", "hu": "Általános", "de": "Allgemein", "fr": "Paramètres généraux", "es": "General"},
    "Mobile indicator": {"res": "Talk:mobile_indicator_title", "hu": "Mobil állapot jelzése", "de": "Mobilanzeige", "fr": "Indicateur de mobile", "es": "Indicar que usas móvil"},
    "Show mobile indicator to friends": {"res": "Talk:mobile_indicator_summary", "hu": "Mobil állapot jelzése az ismerősöknek", "de": "Freunden meinen mobilen Status anzeigen", "fr": "Afficher l'indicateur de mobile pour mes amis", "es": "Mostrar el indicador de que estás usando el móvil a los amigos"},
    "Away when screen off": {"res": "Talk:show_away_on_idle_title", "hu": "Kép. kikapcs. -- Nincs itt", "de": "Abwesend, wenn Bildschirm aus", "fr": "\"Absent\" si écran éteint", "es": "Ausente al apagarse pant"},
    "Change status to away when the screen turns off": {"res": "Talk:show_away_on_idle_summary", "hu": "Nincs a gépnél állapot beállítása, ha a képernyő kikapcsol", "de": "Status in \"Abwesend\" ändern, wenn der Bildschirm ausgeschaltet wird", "fr": "Afficher \"Absent\" lorsque l'écran est éteint", "es": "Cambiar estado a Ausente cuando se apague la pantalla"},
    "Invitation notifications": {"res": "Talk:friend_invite_notification_title", "hu": "Meghívások értesítései", "de": "Einladungsbenachrichtigungen", "fr": "Notifications d'invitations", "es": "Notificaciones de invitaciones"},
    "Show notification when a friend invitation arrives": {"res": "Talk:friend_invite_notification_summary", "hu": "Értesítés megjelenítése ismerősi meghívás érkezésekor", "de": "Bei Eingang einer Einladung von einem Freund Benachrichtigung einblenden", "fr": "Afficher une notification à la réception de l'invitation d'un ami", "es": "Mostrar notificación cuando lleguen invitaciones de amigos"},
    "Chat notifications": {"res": "Talk:notification_group_title", "hu": "Csevegési értesítések", "de": "Chat-Benachrichtigungen", "fr": "Notifications du chat", "es": "Notificaciones de chat"},
    "IM notifications": {"res": "Talk:notification_enabled_title", "hu": "Üzenetküldés – figyelmeztetések", "de": "Chat-Benachrichtigung", "fr": "Notifications", "es": "Notificaciones de MI"},
    "Open dialog": {"res": "Talk:@array/prefEntries_text_notifications:0", "hu": "Párbeszéd megnyitása", "de": "Dialog öffnen", "fr": "Ouvrir une boîte de dialogue", "es": "Abrir cuadro de diálogo"},
    "Show notification": {"res": "Talk:@array/prefEntries_text_notifications:1", "hu": "Értesítés megjelenítése", "de": "Benachrichtigung einblenden", "fr": "Afficher une notification", "es": "Mostrar notificación"},
    "Off": {"res": "Talk:@array/prefEntries_text_notifications:2", "hu": "Ki", "de": "Aus", "fr": "Désactiver", "es": "Desactivadas"},
    "Notification ringtone": {"res": "Talk:notification_ringtone_title", "hu": "Értesítési csengőhang", "de": "Klingelton für Benachrichtigungen", "fr": "Sonnerie de notification", "es": "Tono de notificación"},
    "Vibrate": {"res": "Talk:notification_vibrateWhen_title", "hu": "Rezgés", "de": "Vibration", "fr": "Vibreur", "es": "Vibrar"},
    "Always": {"res": "Talk:@array/prefEntries_vibrateWhen:0", "hu": "Mindig", "de": "Immer", "fr": "Toujours", "es": "Siempre"},
    "Only when silent": {"res": "Talk:@array/prefEntries_vibrateWhen:1", "hu": "Csak néma üzemmódban", "de": "Nur im Lautlos-Modus", "fr": "En mode silencieux", "es": "Solo en modo silencio"},
    "Never": {"res": "Talk:@array/prefEntries_vibrateWhen:2", "hu": "Soha", "de": "Nie", "fr": "Jamais", "es": "Nunca"},
    "Also vibrate with notification": {"res": "Talk:notification_vibrateWhen_summary_always", "hu": "Rezegjen is az értesítéskor", "de": "Bei Benachrichtigung auch vibrieren", "fr": "Vibrer, en plus de la notification", "es": "Vibrar también al recibir notificación"},
    "Voice & video chat": {"res": "Talk:video_chat_group_title", "hu": "Audio- és videocsevegés", "de": "Sprach- und Video-Chats", "fr": "Chat audio et vidéo", "es": "Chat de voz y de vídeo"},
    "Video chat notifications": {"res": "Talk:video_notification_enabled_title", "hu": "Videocsevegés-értesítések", "de": "Benachrichtig. zu Video-Chat", "fr": "Notifications de chat vidéo", "es": "Notificaciones de chat de vídeo"},
    "Video chat ringtone": {"res": "Talk:videochat_ringtone_title", "hu": "Videocsevegés csengőhangja", "de": "Klingelton für Video-Chat", "fr": "Sonnerie du chat vidéo", "es": "Tono de chat de vídeo"},
    "Default video effect": {"res": "Talk:image_stabilization_title", "hu": "Alapértelmezett videoeffekt", "de": "Standard-Videoeffekt", "fr": "Effet vidéo par défaut", "es": "Efecto de vídeo predeterminado"},
    "None": {"res": "Talk:@array/prefEntries_image_stabilization_entries:0", "hu": "Nincs", "de": "Keine", "fr": "Aucune", "es": "Sin estabilización"},
    "Image stabilization: Low": {"res": "Talk:@array/prefEntries_image_stabilization_entries:1", "hu": "Képstabilizálás: alacsony", "de": "Bildstabilisierung: niedrig", "fr": "Stabilisation de l'image : faible", "es": "Estabilización de imagen: baja"},
    "Image stabilization: Medium": {"res": "Talk:@array/prefEntries_image_stabilization_entries:2", "hu": "Képstabilizálás: közepes", "de": "Bildstabilisierung: mittel", "fr": "Stabilisation de l'image : moyenne", "es": "Estabilización de imagen: media"},
    "Face tracking: On": {"res": "Talk:@array/prefEntries_image_stabilization_entries:3", "hu": "Arckövetés: bekapcsolva", "de": "Gesichtserkennung: Ein", "fr": "Détection des visages : activée", "es": "Detección de caras: activada"},
    "Talk account": {"res": "Talk:preferences_account", "hu": "Fiók", "de": "Konto", "fr": "Compte", "es": "Cuenta", "en": "Account"},
    "Blocked friends": {"res": "Talk:pref_gtalk_blocked_buddies_title", "hu": "Letiltott ismerősök", "de": "Gesperrte Freunde", "fr": "Amis bloqués", "es": "Usuarios bloqueados"},
    "You haven't blocked any friends.": {"res": "Talk:blocked_empty", "hu": "Még nem tiltott le ismerőst.", "de": "Sie haben keine Freunde blockiert.", "fr": "Vous n'avez bloqué aucun ami.", "es": "No has bloqueado a ningún amigo."},
    "Clear search history": {"res": "Talk:pref_gtalk_clear_search_history_title", "hu": "Keresési előzmények törlése", "de": "Suchverlauf löschen", "fr": "Historique des recherches", "es": "Borrar historial de búsquedas"},
    "Clear previous Google Talk chat searches from the Search box": {"res": "Talk:pref_gtalk_clear_search_history_summary", "hu": "A Google Csevegő-üzenetek korábbi kereséseinek törlése a keresőmezőből", "de": "Frühere Chat-Suchen in Google Talk aus Suchfeld löschen", "fr": "Supprimer l'historique des recherches Google Talk du champ de recherche", "es": "Borrar búsquedas anteriores de chats de Google Talk del cuadro de búsqueda"},
    "Manage account": {"res": "Talk:pref_gtalk_manage_account_title", "hu": "Fiók kezelése", "de": "Konto verwalten", "fr": "Gérer le compte", "es": "Administrar cuenta"},
    "About": {"res": "Talk:preferences_about", "hu": "Névjegy", "de": "Info", "fr": "À propos de", "es": "Acerca de"},
    "Terms & privacy": {"res": "Talk:preferences_terms_title", "hu": "Feltételek és adatvédelem", "de": "Nutzungsb. & Datenschutz", "fr": "Conditions d'utilisation et confidentialité", "es": "Condiciones y privacidad"},
    "Talk help": {"res": "Talk:menu_help", "hu": "Súgó", "de": "Hilfe", "fr": "Aide", "es": "Ayuda", "en": "Help"},
    "Send feedback": {"res": "Talk:menu_feedback", "hu": "Visszajelzés küldése", "de": "Feedback geben", "fr": "Envoyer des commentaires", "es": "Enviar comentarios"}
  };
  const LANGS = ['hu', 'de', 'fr', 'es'];
  // English reads the image's own text when it differs from the key (the fifth entry).
  const STR = AndroidStrings.table('', STRINGS, AndroidStrings.shared), T = (lang, key) => STR.t(key, lang);
  const APPS = ['google-plus', 'talk', 'youtube', 'play-books', 'play-movies', 'search', 'voice-dialer'];
  // Each app's own picture for a person without a photo: Google+'s default_avatar, Talk's ic_contact_picture_holo (its
  // roster and status layouts, hdpi only in Talk.apk), YouTube's avatar_missing.
  const AVATAR = {gplus: 'assets/ga-gp-default_avatar.png', talk: 'assets/ga-tk-ic_contact_picture_holo.png', youtube: 'assets/ga-yt-avatar_missing.png'};
  const hash = text => [...String(text)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const COLORS = ['#3c5a8a', '#7a3a2a', '#2c6e5a', '#5a2a5e', '#8a6a2a', '#2a5a7a'];
  const art = (title, cls) => `<span class="ga-art ${cls}" style="--c:${COLORS[hash(title) % COLORS.length]}"><em>${e(title)}</em></span>`;
  // Action bars: the framework's up caret (ic_ab_back_holo_dark, or _light on the light bar of Books), the
  // apps' own menu icons (ga-<app>-*.png from their APKs) and the Holo overflow button.
  const LIGHT_BARS = ['ga-books-bar', 'ga-tk-lightbar'];
  const head = (cls, icon, title, actions = '', up = false) => `<header class="ga-bar ${cls}"><button class="ga-home" data-action="${up ? 'back' : 'home'}" aria-label="${e(title)}">${up ? `<img class="ga-back" src="assets/ga-fw-ic_ab_back_holo_${LIGHT_BARS.includes(cls) ? 'light' : 'dark'}.png" alt="">` : ''}<img src="assets/${icon}.png" alt=""></button><h2>${e(title)}</h2>${actions}</header>`;
  const tabs = (items, current, action) => `<nav class="ga-tabs">${items.map(([id, label]) => `<button class="${id === current ? 'on' : ''}" data-action="${action}" data-id="${e(id)}">${e(label)}</button>`).join('')}</nav>`;
  const icon = (action, label, src) => `<button class="ga-icon" data-action="${action}" aria-label="${e(label)}"><img src="assets/${src}.png" alt=""></button>`;
  const more = (light = false) => `<button class="ga-icon" data-action="ga-menu" aria-label="More options"><img src="assets/ic_menu_moreoverflow_normal_holo_${light ? 'light' : 'dark'}.png" alt=""></button>`;

  // ---- Google+ 2.4.1 ----
  const POSTS = [
    {id: 'p1', name: 'Alex Morgan', time: '2h', text: 'First day with the Galaxy Nexus. Face Unlock actually works!', plus: 12, comments: 3},
    {id: 'p2', name: 'Sam Rivera', time: '5h', text: 'Hangout tonight at 9 — bring snacks and your best bad jokes.', plus: 4, comments: 7},
    {id: 'p3', name: 'Android', time: 'Yesterday', text: 'Android 4.0.4 is rolling out to the Galaxy Nexus: faster camera, better rotation and more.', plus: 2381, comments: 412}
  ];
  function gplus(ctx) {
    const {ui, lang, data} = ctx, sub = ui.gaSub || '';
    // New post (post_fragment) and Settings (notifications_preferences.xml) are plus-post.js's; home_menu.xml's
    // New post and the overflow (Settings, Send feedback, Sign out) are on the home and Stream bars.
    const pp = ctx.plus && window.PlusPost?.render({...ctx.plus, bar: ({title, action}) => head('ga-gp-bar', 'google-plus', title, action || '', true)});
    if (pp) return pp;
    const newPost = icon('gpp-new', T(lang, 'New post'), 'ga-gp-ic_menu_new_post_action_bar');
    if (sub === 'stream') {
      const tab = ui.gaStream || 'All circles', plus = data.gaPlus || [];
      const posts = tab === 'Nearby' ? POSTS.slice(0, 1) : tab === "What's hot" ? POSTS.slice(2) : POSTS;
      // streams_menu.xml: Refresh and New post always on the bar; a refresh turns the icon into the bar's progress.
      const refresh = ui.gaGpRefreshing ? '<span class="ga-gp-refreshing" role="progressbar"></span>' : icon('ga-gp-refresh', T(lang, 'G+: Refresh'), 'ga-gp-ic_menu_refresh');
      return `<div class="app-view ga-app ga-gplus">${head('ga-gp-bar', 'google-plus', T(lang, 'Stream'), refresh + newPost + more(), true)}${tabs(['All circles', 'Nearby', "What's hot"].map(t => [t, T(lang, t)]), tab, 'ga-stream')}<div class="ga-scroll ga-gp-stream">${[...(tab === 'All circles' && ctx.plus ? window.PlusPost.posts(ctx.plus) : []), ...posts].map(p => `<article class="ga-post"><header><img src="${AVATAR.gplus}" alt=""><span><b>${e(p.name)}</b><small>${e(p.time)}</small></span></header><p>${e(p.text)}</p>${ctx.plus && p.mine ? window.PlusPost.place(ctx.plus, p) : ''}${p.photo != null && window.StockApps ? `<div class="ga-gp-photo">${StockApps.thumb(p.photo)}</div>` : ''}<footer><button class="ga-plus${plus.includes(p.id) ? ' on' : ''}" data-action="ga-plus" data-id="${p.id}">+${p.plus + (plus.includes(p.id) ? 1 : 0)}</button><span><img src="assets/ga-gp-ic_comment.png" alt=""> ${p.comments ?? 0}</span>${ctx.plus ? window.PlusPost.del(ctx.plus, p) : ''}</footer></article>`).join('')}</div>${window.PlusPost?.overlay(ctx.plus) || ''}</div>`;
    }
    if (sub === 'photos') return `<div class="app-view ga-app ga-gplus">${head('ga-gp-bar', 'google-plus', T(lang, 'Photos'), '', true)}<div class="ga-scroll ga-gp-photos"><h3>${e(T(lang, 'Your albums'))}</h3><div class="ga-grid">${(data.photos || []).map(p => `<span class="ga-photo" style="background:linear-gradient(135deg,${p.colors?.[0] || '#555'},${p.colors?.[2] || '#222'})"><em>${e(p.name)}</em></span>`).join('')}</div></div></div>`;
    if (sub === 'circles') return `<div class="app-view ga-app ga-gplus">${head('ga-gp-bar', 'google-plus', T(lang, 'Circles'), '', true)}<div class="ga-scroll">${(data.contacts || []).map(c => `<div class="ga-person"><img src="${AVATAR.gplus}" alt=""><b>${e(c.name)}</b></div>`).join('')}</div></div>`;
    // home_screen_*_icon_default (xhdpi 128 px) over the labels.
    const tile = (id, label, src) => `<button class="ga-gp-tile" data-action="ga-gp-open" data-id="${id}"><img src="assets/ga-gp-home_screen_${src}_icon_default.png" alt=""><b>${e(T(lang, label))}</b></button>`;
    return `<div class="app-view ga-app ga-gplus ga-gp-home">${head('ga-gp-bar', 'google-plus', 'Google+', newPost + more())}<div class="ga-gp-grid">${tile('stream', 'Stream', 'stream')}${tile('photos', 'Photos', 'photos')}${tile('profile', 'Profile', 'profile')}${tile('circles', 'Circles', 'people')}${tile('messenger', 'Messenger', 'huddle')}${tile('games', 'Games', 'games')}</div></div>`;
  }

  // ---- Google Talk ----
  /* Display options (menu_sort_header): "Sort friends by" sort_choices (Availability, Name, Recency). Friend info
     (buddy_info_phone.xml): the 64 dp picture beside the nickname field, the presence and status in
     textAppearanceLarge, Block / Remove at the bottom. Add to chat: "Choose friend to invite", then group_chat_invited
     and convert_to_groupchat in the chat under "Group chat". Talk settings: gtalk_preferences.xml (Theme.Holo
     preferences on GTalkPreferencesActivity's Theme.Holo.Light, the DependentListPreference greying its rows on Off),
     Blocked friends listing the blocked ones (BuddyInfo is Theme.Holo.Light.DarkActionBar);
     Manage account and Terms & privacy are Google's pages. */
  const TALK_PREFS = lang => [
    ['cat', 'General'], ['check', 'gtalk-mobile-indicator', 'Mobile indicator', 'Show mobile indicator to friends', true],
    ['check', 'gtalk-show-away-on-idle', 'Away when screen off', 'Change status to away when the screen turns off', true],
    ['check', 'gtalk-show-friend-notifications', 'Invitation notifications', 'Show notification when a friend invitation arrives', true],
    ['cat', 'Chat notifications'], ['list', 'gtalk-enable-notifications', 'IM notifications', ['Open dialog', 'Show notification', 'Off'], 1, '', 'value'],
    ['ring', 'gtalk-text-ringtone', 'Notification ringtone', 'gtalk-enable-notifications'],
    ['list', 'gtalk-vibrate-when', 'Vibrate', ['Always', 'Only when silent', 'Never'], 2, 'Also vibrate with notification', '', 'gtalk-enable-notifications'],
    ['cat', 'Voice & video chat'], ['list', 'gtalk-video-enable-notifications', 'Video chat notifications', ['Open dialog', 'Show notification'], 0, '', 'value'],
    ['ring', 'gtalk-video-ringtone', 'Video chat ringtone'],
    ['list', 'gtalk-video-vibrate-when', 'Vibrate', ['Always', 'Only when silent', 'Never'], 2, 'Also vibrate with notification'],
    ['list', 'gtalk-video-image-image-stabilization', 'Default video effect', ['None', 'Image stabilization: Low', 'Image stabilization: Medium', 'Face tracking: On'], 2, '', 'value'],
    ['cat', 'Talk account'], ['open', 'blocked', 'Blocked friends'], ['clear', 'pref_gtalk_clear_history_key', 'Clear search history', 'Clear previous Google Talk chat searches from the Search box'],
    ['remote', 'manage', 'Manage account'], ['cat', 'About'], ['remote', 'terms', 'Terms & privacy']];
  const talkPref = (data, key, def) => data.talkPrefs?.[key] ?? def;
  function talkSettings(ctx) {
    const {lang, data} = ctx, rows = TALK_PREFS(lang), row = r => {
      const [kind, key, title, a, b, c, d, dep] = r;
      if (kind === 'cat') return `<h4 class="nwp-category">${e(T(lang, key))}</h4>`;
      const on = kind === 'ring' ? a : dep, off = on && talkPref(data, on, 1) === 2, dis = off ? ' disabled' : '';
      const sum = kind === 'check' ? T(lang, a) : kind === 'list' ? (d === 'value' ? T(lang, a[talkPref(data, key, b)] || '') : c ? T(lang, c) : '') : kind === 'clear' ? T(lang, a) : kind === 'ring' ? (talkPref(data, key, '') ? window.SystemSounds?.SOUNDS?.notifications?.[talkPref(data, key, '')]?.[0] || '' : '') : '';
      const action = kind === 'check' ? 'ga-tks-check' : kind === 'list' ? 'ga-tks-list' : kind === 'ring' ? 'ga-tks-ring' : kind === 'open' ? 'ga-tks-blocked' : kind === 'clear' ? 'ga-tks-clear' : 'ga-unsupported';
      const box = kind === 'check' ? `<i class="nwp-check${talkPref(data, key, b) ? ' on' : ''}"></i>` : '';
      return `<button class="nwp-row${off ? ' disabled' : ''}" data-action="${off ? '' : action}" data-id="${e(key)}"${dis}${kind === 'check' ? ` role="checkbox" aria-checked="${!!talkPref(data, key, b)}"` : ''}><span><b>${e(T(lang, title))}</b>${sum ? `<small>${e(sum)}</small>` : ''}</span>${box}</button>`;
    };
    return `<div class="app-view ga-app ga-talk nwp">${head('ga-tk-lightbar', 'talk', T(lang, 'Talk settings'), '', true)}<div class="nwp-list">${rows.map(row).join('')}</div>${talkDialog(ctx)}</div>`;
  }
  // The Holo dark dialogs (nwp- styles): the sort list, a list preference, a ringtone, the friend to invite.
  function talkDialog(ctx) {
    const {ui, lang, data} = ctx, d = ui.gaTkDialog; if (!d) return '';
    const shell = (title, body, buttons) => `<div class="nwp-scrim" data-action="ga-tks-cancel"></div><div class="nwp-dialog" role="dialog" aria-label="${e(title)}"><h3>${e(title)}</h3>${body}${buttons ? `<div class="nwp-buttons">${buttons}</div>` : ''}</div>`;
    const radios = (items, current, action) => `<div class="nwp-choices">${items.map(([id, label]) => `<button data-action="${action}" data-id="${e(id)}" role="radio" aria-checked="${String(id) === String(current)}"><span>${e(label)}</span><i class="nwp-radio${String(id) === String(current) ? ' on' : ''}"></i></button>`).join('')}</div>`;
    const cancel = `<button data-action="ga-tks-cancel">${e(T(lang, 'Cancel'))}</button>`;
    if (d.kind === 'sort') return shell(T(lang, 'Sort friends by'), radios(['Availability', 'Name', 'Recency'].map((k, i) => [i, T(lang, k)]), data.talkSort ?? 0, 'ga-talk-sort-pick'), cancel);
    if (d.kind === 'invite') {
      const inChat = [String(ui.gaChat), ...(data.talkGroups?.[ui.gaChat] || [])];
      const list = talkFriends(ctx).filter(c => (PRESENCE[c.id] || 'Offline') !== 'Offline' && !inChat.includes(String(c.id)));
      return shell(T(lang, 'Choose friend to invite'), `<div class="nwp-choices">${list.map(c => `<button data-action="ga-talk-invite-pick" data-id="${c.id}"><span>${e(talkName(data, c))}</span></button>`).join('')}</div>`, cancel);
    }
    if (d.kind === 'list') { const r = TALK_PREFS(lang).find(x => x[1] === d.key); return shell(T(lang, r[2]), radios(r[3].map((k, i) => [i, T(lang, k)]), talkPref(data, d.key, r[4]), 'ga-tks-pick'), cancel); }
    if (d.kind === 'ring') { const sounds = Object.entries(window.SystemSounds?.SOUNDS?.notifications || {}); const r = TALK_PREFS(lang).find(x => x[1] === d.key); return shell(T(lang, r[2]), radios(sounds.map(([file, [title]]) => [file, title]), talkPref(data, d.key, ''), 'ga-tks-ring-pick'), cancel); }
    return '';
  }
  // The roster without blocked or removed friends, in Display options' order, nicknames first.
  const talkName = (data, c) => data.talkNick?.[c.id] || c.name;
  function talkFriends(ctx) {
    const {data} = ctx, gone = [...(data.talkBlocked || []), ...(data.talkRemoved || [])].map(String), chats = data.talkChats || [];
    const list = data.contacts.filter(c => !gone.includes(String(c.id)));
    const sort = data.talkSort ?? 0, rank = c => ['Available', 'Away', 'Busy', 'Offline'].indexOf(PRESENCE[c.id] || 'Offline');
    const recent = c => chats.map(m => String(m.contact)).lastIndexOf(String(c.id));
    return [...list].sort((a, b) => sort === 1 ? talkName(data, a).localeCompare(talkName(data, b)) : sort === 2 ? recent(b) - recent(a) : rank(a) - rank(b) || talkName(data, a).localeCompare(talkName(data, b)));
  }
  // Friend info's nickname field keeps what is typed (the roster and the chat show it).
  let talkCtx = null;
  globalThis.document?.addEventListener('input', event => { const field = event.target.closest?.('[data-ga-tk-nick]'); if (!field || !talkCtx) return; (talkCtx.data.talkNick ||= {})[field.dataset.gaTkNick] = field.value.trim().slice(0, 60); talkCtx.save(); });
  function talkInfo(ctx) {
    const {ui, lang, data} = ctx, c = data.contacts.find(x => String(x.id) === String(ui.gaChat)); if (!c) return '';
    const p = PRESENCE[c.id] || 'Offline';
    return `<div class="app-view ga-app ga-talk ga-tk-info">${head('ga-talk-bar', 'talk', talkName(data, c), '', true)}<div class="ga-tk-info-top"><img src="${AVATAR.talk}" alt=""><input class="ga-tk-nick" data-ga-tk-nick="${c.id}" value="${e(talkName(data, c))}" aria-label="${e(c.name)}" autocomplete="off"></div><div class="ga-tk-info-status"><i class="dot ${p.toLowerCase()}"></i><span>${e(T(lang, p))}</span></div><div class="ga-tk-info-space"></div><div class="ga-tk-info-buttons"><button data-action="ga-talk-block" data-id="${c.id}">${e(T(lang, 'Block'))}</button><button data-action="ga-talk-remove" data-id="${c.id}">${e(T(lang, 'Remove'))}</button></div></div>`;
  }
  function talkBlocked(ctx) {
    const {lang, data} = ctx, list = data.contacts.filter(c => (data.talkBlocked || []).map(String).includes(String(c.id)));
    return `<div class="app-view ga-app ga-talk nwp">${head('ga-tk-lightbar', 'talk', T(lang, 'Blocked friends'), '', true)}<div class="nwp-list">${list.length ? list.map(c => `<button class="nwp-row" data-action="ga-talk-unblock" data-id="${c.id}"><span><b>${e(c.name)}</b></span></button>`).join('') : `<p class="ga-tk-empty">${e(T(lang, "You haven't blocked any friends."))}</p>`}</div></div>`;
  }
  const PRESENCE = {1: 'Available', 2: 'Away', 3: 'Busy', 4: 'Offline'};
  /* SetStatusFragment on a phone (set_status_fragment_phone.xml): the 80 dp avatar, the presence button on its
     colour (holo_green_light, holo_red_light, grey for Invisible), the white Status message field and "Change to a
     recently-used status…"; the avatar opens AvatarPicker's "Change picture" (Select from Gallery, Take with Camera,
     and Remove once there is a picture). */
  const PRESENCE_COLOR = {Available: '#99cc00', Busy: '#ff4444', Invisible: '#888888'};
  const talkAvatar = data => data.talkAvatar && window.ICSMedia ? ICSMedia.image(data.talkAvatar) : AVATAR.talk;
  function talkStatus(ctx) {
    const {ui, lang, data} = ctx, status = ui.gaPresence || 'Available', d = ui.gaTkStatusDialog;
    const rows = (items, action) => items.map(([id, label, on]) => `<button type="button" data-action="${action}" data-id="${e(id)}"${on === undefined ? '' : ` role="radio" aria-checked="${on}"`}><span>${e(label)}</span>${on === undefined ? '' : `<i class="mps-radio${on ? ' on' : ''}"></i>`}</button>`).join('');
    const box = (title, body) => `<button type="button" class="mps-scrim" data-action="ga-tk-status-dialog" data-id="" aria-label="${e(T(lang, 'Cancel'))}"></button><div class="mps-dialog ga-tk-status-dialog" role="dialog" aria-label="${e(title)}"><h3>${e(title)}</h3><div class="mps-choices">${body}</div></div>`;
    const dialog = d === 'avatar' ? box(T(lang, 'Talk: Change picture'), rows([['pick', T(lang, 'Talk: Select from Gallery')], ['take', T(lang, 'Talk: Take with Camera')], ...(data.talkAvatar ? [['remove', T(lang, 'Talk: Remove')]] : [])], 'ga-tk-avatar'))
      : d === 'presence' ? box(T(lang, 'Talk: Status'), rows(['Available', 'Busy', 'Invisible'].map(p => [p, T(lang, p), p === status]), 'ga-tk-presence-pick'))
      : d === 'recent' ? box(T(lang, 'Talk: recent statuses'), rows([...(data.talkRecent || []).map(m => [m, m]), ['', T(lang, 'Talk: Clear history')]], 'ga-tk-recent-pick')) : '';
    return `<div class="app-view ga-app ga-talk ga-tk-status mps-dark">${head('ga-talk-bar', 'talk', T(lang, 'Talk: Status'), '', true)}<div class="ga-tk-status-row"><button class="ga-tk-avatar" data-action="ga-tk-status-dialog" data-id="avatar" aria-label="${e(T(lang, 'Talk: Change picture'))}"><img src="${talkAvatar(data)}" alt=""></button><button class="ga-tk-presence" style="background:${PRESENCE_COLOR[status]}" data-action="ga-tk-status-dialog" data-id="presence">${e(T(lang, status))}</button></div><input class="ga-tk-status-input" data-ga-tk-status value="${e(data.talkStatus || '')}" placeholder="${e(T(lang, 'Talk: Status message'))}" aria-label="${e(T(lang, 'Talk: Status message'))}" maxlength="140"><button class="ga-tk-recent" data-action="ga-tk-status-dialog" data-id="recent"${(data.talkRecent || []).length ? '' : ' disabled'}>${e(T(lang, 'Talk: recent statuses'))}</button>${dialog}</div>`;
  }
  // The status message is kept as it is typed; a finished one joins the recent statuses.
  globalThis.document?.addEventListener('input', event => { if (talkCtx?.ui.view === 'talk' && event.target.matches?.('[data-ga-tk-status]')) { talkCtx.data.talkStatus = event.target.value; talkCtx.save(); } });
  globalThis.document?.addEventListener('change', event => {
    if (talkCtx?.ui.view !== 'talk' || !event.target.matches?.('[data-ga-tk-status]')) return;
    const m = event.target.value.trim(); if (m) { talkCtx.data.talkRecent = [m, ...(talkCtx.data.talkRecent || []).filter(x => x !== m)].slice(0, 10); talkCtx.save(); }
  });
  function talk(ctx) {
    const {ui, lang, data} = ctx, chats = data.talkChats || [];
    talkCtx = ctx;
    if (ui.gaSub === 'status') return talkStatus(ctx);
    if (ui.gaSub === 'settings') return talkSettings(ctx);
    if (ui.gaSub === 'blocked') return talkBlocked(ctx);
    if (ui.gaSub === 'info') return talkInfo(ctx);
    if (ui.gaSub === 'chat') {
      const person = data.contacts.find(c => String(c.id) === String(ui.gaChat)) || {name: '?'};
      const msgs = chats.filter(m => String(m.contact) === String(ui.gaChat)), group = (data.talkGroups?.[ui.gaChat] || []).map(id => data.contacts.find(c => String(c.id) === String(id))).filter(Boolean);
      return `<div class="app-view ga-app ga-talk">${head('ga-talk-bar', 'talk', group.length ? T(lang, 'Group chat') : talkName(data, person), icon('ga-unsupported', T(lang, 'Video chat'), 'ga-tk-ic_video_default_holo_dark') + icon('ga-unsupported', T(lang, 'Voice chat'), 'ga-tk-ic_audio_default_holo_dark') + more(), true)}<div class="ga-scroll ga-talk-chat">${msgs.map(m => m.system ? `<p class="ga-tk-note">${e(m.system === 'invited' ? AndroidStrings.format(T(lang, 'Invitation sent to %s'), m.name) : T(lang, 'This is now a group chat.'))}</p>` : `<p class="${m.mine ? 'me' : 'from'}"><b>${e(m.mine ? 'me' : person.name.split(' ')[0])}:</b> ${e(m.body)}</p>`).join('')}</div><form class="ga-talk-compose" data-form="ga-talk"><input name="body" autocomplete="off" placeholder="${e(T(lang, 'Type message'))}" aria-label="${e(T(lang, 'Type message'))}"><button type="submit" aria-label="Send"><img src="assets/ga-tk-ic_send_holo_light.png" alt=""></button></form>${talkDialog(ctx)}</div>`;
    }
    if (ui.gaSub === 'add') {
      const value = ui.gaInvite || '';
      return `<form class="app-view ga-app ga-talk ga-tk-add" data-form="ga-talk-invite"><header class="ga-bar ga-talk-bar ga-tk-addbar"><button type="button" data-action="ga-talk-add-cancel"><img src="assets/ga-tk-ic_menu_cancel_holo_dark.png" alt=""><span>${e(T(lang, 'CANCEL'))}</span></button><i></i><button type="submit"><img src="assets/ga-tk-ic_menu_done_holo_dark.png" alt=""><span>${e(T(lang, 'DONE'))}</span></button></header><label class="ga-tk-add-label" for="ga-tk-invite">${e(T(lang, 'Send chat invitation to'))}</label><input id="ga-tk-invite" class="ga-tk-add-field" name="email" value="${e(value)}" placeholder="${e(T(lang, 'Type email address'))}" autocomplete="off" spellcheck="false"></form>`;
    }
    // The SearchView expanded in the bar, with search_extra.xml's two rows once there is text.
    if (ui.gaSub === 'search') {
      const q = ui.gaTalkQ || '', rows = q ? [['ga-talk-search-run', 'ic_menu_search_holo_light', 'Search chat history', "for '%1$s'"], ['ga-talk-invite-from', 'ic_menu_invite', 'Send invite', "to '%1$s'"]].map(([action, img, one, two]) => `<button class="ga-tk-extra" data-action="${action}" data-id="${e(q)}"><img src="assets/ga-tk-${img}.png" alt=""><span><b>${e(T(lang, one))}</b><small>${e(AndroidStrings.format(T(lang, two), q))}</small></span></button>`).join('') : '';
      return `<div class="app-view ga-app ga-talk"><form class="ga-bar ga-talk-bar ga-tk-sv" data-form="ga-talk-search"><button type="button" class="ga-home" data-action="back" aria-label="${e(T(lang, 'Search'))}"><img class="ga-back" src="assets/ga-fw-ic_ab_back_holo_dark.png" alt=""><img src="assets/talk.png" alt=""></button><input name="query" value="${e(q)}" placeholder="${e(T(lang, 'Search Google Talk'))}" autocomplete="off" spellcheck="false"></form><div class="ga-scroll ga-tk-extras">${rows}</div></div>`;
    }
    // SearchActivity: the chats whose messages match, newest message first.
    if (ui.gaSub === 'results') {
      const q = (ui.gaTalkQ || '').toLocaleLowerCase(), hits = data.contacts.map(c => ({c, m: chats.filter(m => String(m.contact) === String(c.id) && m.body.toLocaleLowerCase().includes(q)).pop()})).filter(h => h.m);
      return `<div class="app-view ga-app ga-talk">${head('ga-talk-bar', 'talk', AndroidStrings.format(T(lang, 'Chats matching "%1$s"'), ui.gaTalkQ || ''), '', true)}<div class="ga-tk-results-head"><span></span><span>${hits.length}</span></div><div class="ga-scroll ga-tk-results">${hits.map(({c, m}) => `<button class="ga-tk-hit" data-action="ga-talk-open" data-id="${c.id}"><b>${e(c.name)}</b><span>${e(m.body)}</span><small><img src="assets/ga-tk-ic_email_caret_double.png" alt="">${e(m.mine ? ctx.account : c.name)}</small></button>`).join('')}</div></div>`;
    }
    const status = ctx.ui.gaPresence || 'Available';
    return `<div class="app-view ga-app ga-talk">${head('ga-talk-bar', 'talk', T(lang, 'Friends list'), icon('ga-talk-search', T(lang, 'Search'), 'ga-tk-ic_menu_search_holo_dark') + icon('ga-talk-add', T(lang, 'Add friend'), 'ga-tk-ic_menu_add_buddy_holo_light') + more())}<button class="ga-talk-self" data-action="ga-tk-status"><img src="${talkAvatar(data)}" alt=""><span><b>${e(ctx.account)}</b><small><i class="dot ${status.toLowerCase()}"></i>${e(data.talkStatus || T(lang, status))}</small></span></button><div class="ga-scroll">${talkFriends(ctx).map(c => { const p = PRESENCE[c.id] || 'Offline'; return `<button class="ga-buddy ${p === 'Offline' ? 'off' : ''}" data-action="ga-talk-open" data-id="${c.id}"><img src="${AVATAR.talk}" alt=""><span><b>${e(talkName(data, c))}</b><small>${e(T(lang, p))}</small></span><i class="dot ${p.toLowerCase()}"></i></button>`; }).join('')}</div>${talkDialog(ctx)}</div>`;
  }

  // ---- YouTube 3.5.5 ----
  // key: the demo video's id in its watch URL (http://www.youtube.com/watch?v=…, the app's watchUri).
  const VIDEOS = [
    {id: 'v1', key: 'Gx7nQ2pLk4E', title: 'Galaxy Nexus — hands-on and first impressions', channel: 'Gadget Weekly', views: 1204311, likes: 8312, dislikes: 214, len: '8:42', hd: true, added: '2011-11-21', category: 'Science & Technology', text: 'Our first day with the Galaxy Nexus and Ice Cream Sandwich: the screen, the camera and Face Unlock.'},
    {id: 'v2', key: 'tR5mW8vJc1A', title: 'Ice Cream Sandwich: 10 tips for Android 4.0', channel: 'Droid Corner', views: 486020, likes: 5120, dislikes: 61, len: '6:15', hd: true, added: '2012-01-09', category: 'Howto & Style', text: 'Folders, the people app, screenshots, data usage and six more things to try.'},
    {id: 'v3', key: 'Zb3yH6dNf9U', title: 'Panorama mode test on a mountain trail', channel: 'Trail & Summit', views: 52977, likes: 640, dislikes: 9, len: '3:08', hd: false, added: '2012-03-18', category: 'Travel & Events', text: 'One sweep from the ridge with the stock camera.'}
  ];
  const num = (lang, n) => Number(n).toLocaleString(lang === 'en' ? 'en-US' : lang);
  const ytRating = (data, id) => (data.gaYtRatings || {})[id] || ((data.gaYtLikes || []).includes(id) ? 'like' : '');
  /* What the app keeps on the phone (data.gaYt): the SearchView's recent queries (SuggestionProvider), Watch later,
     Favorites and the playlists of the Add to dialog, the channels subscribed to with their kind, the watch history and
     the videos uploaded from the phone; SettingsActivity's "youtube" preferences are data.gaYtPrefs. */
  const ytStore = data => { const s = data.gaYt ||= {}; for (const k of ['searches', 'later', 'favorites', 'playlists', 'uploads', 'history']) s[k] ||= []; s.subs ||= {}; return s; };
  const ytPref = (data, key, def) => data.gaYtPrefs?.[key] ?? def;
  const watchUrl = v => `http://www.youtube.com/watch?v=${v.key}`;
  // An upload is a video of the account's channel; its thumbnail is the clip's frame in the Gallery.
  const ytUploads = ctx => ytStore(ctx.data).uploads.map(u => ({...u, channel: ctx.account, views: 0, likes: 0, dislikes: 0, hd: false, mine: true}));
  const ytVideos = ctx => [...VIDEOS, ...ytUploads(ctx)];
  const ytVideo = (ctx, id) => ytVideos(ctx).find(v => v.id === id);
  // Video.Privacy: PUBLIC 0, UNLISTED 1, PRIVATE 2; only a public upload is found by search or seen on its channel.
  const ytListed = v => !v.mine || !v.privacy;
  const ytThumb = (ctx, v, cls) => { const p = v.photo != null && ctx.data.photos?.find(x => x.id === v.photo); return p && window.ICSMedia ? `<span class="ga-art ${cls}" style="background:#000 url('${ICSMedia.image(p)}') center/cover"></span>` : art(v.title, cls); };
  // The bar is bg_stripes_dark tiled; the top level shows the launcher icon (ActionBar.TopLevel has no logo), other
  // screens the up caret and ic_logo_square, with no title (displayOptions useLogo | showHome) unless the activity
  // sets one (SettingsActivity adds showTitle).
  const ytBar = (up, actions, title = '') => `<header class="ga-bar ga-yt-bar"><button class="ga-home" data-action="${up ? 'back' : 'home'}" aria-label="YouTube">${up ? '<img class="ga-back" src="assets/ga-fw-ic_ab_back_holo_dark.png" alt=""><img src="assets/ga-yt-ic_logo_square.png" alt="">' : '<img src="assets/youtube.png" alt="">'}</button>${title ? `<h2>${e(title)}</h2>` : '<span class="ga-yt-fill"></span>'}${actions}</header>`;
  const ytItem = (ctx, v) => `<button class="ga-yt-row" data-action="ga-yt-watch" data-id="${v.id}"><span class="ga-yt-thumb">${ytThumb(ctx, v, 'thumb')}<i>${e(v.len)}</i></span><span class="ga-yt-details"><b>${e(v.title)}</b><small>${e(v.channel)}</small><small>${e(AndroidStrings.format(T(ctx.lang, '%1$,d views | %2$,d likes | %3$,d dislikes').split(' | ')[0], num(ctx.lang, v.views)))}${v.hd ? '<img src="assets/ga-yt-ic_hd.png" alt="HD">' : ''}</small></span></button>`;
  const ytNone = (lang, key) => `<p class="ga-yt-none">${e(T(lang, key))}</p>`;
  // A spinner's open dropdown closes on a touch outside it.
  const ytScrim = '<button type="button" class="ga-yt-drop-scrim" data-action="ga-yt-drop" aria-label="Close"></button>';
  // Each screen is an activity of its own (WatchActivity, ResultsActivity, ChannelActivity, the My… lists, UploadActivity,
  // SettingsActivity): Back returns to the one under it.
  const YT_STATE = ['gaSub', 'gaVideo', 'gaYtWatchTab', 'gaYtQ', 'gaYtChannel', 'gaYtChTab', 'gaYtList', 'gaYtPrefPage'];
  function ytGo(ui, sub, extra = {}) { (ui.gaYtStack ||= []).push(Object.fromEntries(YT_STATE.map(k => [k, ui[k]]))); Object.assign(ui, {gaSub: sub, gaYtDialog: null, gaYtDrop: ''}, extra); }
  // The watch screen: the rental begins (24 hours left), playback runs on a one-second clock, leaving keeps the place.
  function mvPlay(ctx, id, at) {
    const {ui, data} = ctx, state = {...((data.gaMvRentals || {})[id] || {})};
    if (!rental(data, RENTALS.find(x => x.id === id) || RENTALS[0]).begun) Object.assign(state, {begun: true, hours: RENTAL_HOURS});
    data.gaMvRentals = {...(data.gaMvRentals || {}), [id]: state}; ctx.save();
    Object.assign(ui, {gaSub: 'mv-watch', gaMvWatch: id, gaMvAt: at, gaMvPlaying: true, gaMvBars: true});
    clearInterval(ui.gaMvTimer);
    ui.gaMvTimer = setInterval(() => {
      if (ui.view !== 'play-movies' || ui.gaSub !== 'mv-watch') { clearInterval(ui.gaMvTimer); return; }
      if (!ui.gaMvPlaying) return;
      const r = RENTALS.find(x => x.id === ui.gaMvWatch), total = r.mins * 60; ui.gaMvAt = Math.min(total, (ui.gaMvAt || 0) + 1);
      const root = globalThis.document?.querySelector('.ga-mv-watch'); if (root) { root.querySelector('[data-mv-at]').textContent = mvClock(ui.gaMvAt); root.querySelector('[data-mv-bar]').style.width = `${(ui.gaMvAt / total * 100).toFixed(2)}%`; }
    }, 1000);
    ctx.render();
  }
  function mvLeave(ctx) {
    const {ui, data} = ctx, id = ui.gaMvWatch; clearInterval(ui.gaMvTimer);
    data.gaMvRentals = {...(data.gaMvRentals || {}), [id]: {...((data.gaMvRentals || {})[id] || {}), position: ui.gaMvAt || 0}}; ctx.save();
  }
  function back(ctx) {
    const {ui} = ctx;
    if (ctx.view === 'search') {
      if (ui.gaQsbDialog) ui.gaQsbDialog = ''; else if (['google', 'sources'].includes(ui.gaSub)) ui.gaSub = 'settings'; else if (ui.gaSub === 'licenses') ui.gaSub = 'google'; else if (ui.gaSub) ui.gaSub = ''; else return false;
      ctx.render(); return true;
    }
    // Play Movies: a dialog, Licenses, Settings, then offline mode.
    if (ctx.view === 'play-movies') {
      if (ui.gaMvAsk) ui.gaMvAsk = null; else if (ui.gaSub === 'mv-watch') { mvLeave(ctx); ui.gaSub = ''; } else if (ui.gaMvDialog) ui.gaMvDialog = null; else if (ui.gaSub === 'mv-licenses') ui.gaSub = 'mv-settings'; else if (ui.gaSub) ui.gaSub = ''; else if (ui.gaMvOffline) ui.gaMvOffline = false; else return false;
      ctx.render(); return true;
    }
    // Play Books: the share chooser or the About popup, the SearchView, then the offline panel.
    if (ctx.view === 'play-books') {
      const f = ui.gaBkFind;
      if (f?.ask) f.ask = false; else if (f && (f.editing || f.list)) { if (f.hits && !f.editing) f.list = false; else if (f.hits) f.editing = false; else ui.gaBkFind = null; } else if (ui.gaBkPopup) ui.gaBkPopup = null; else if (ui.gaBkDialog) ui.gaBkDialog = ''; else if (ui.gaBkAbout) ui.gaBkAbout = false; else if (ui.gaBkSearch) { ui.gaBkSearch = false; ui.gaBkQ = ''; } else if (ui.gaBkOffline && ui.gaSub !== 'read') ui.gaBkOffline = false; else return false;
      ctx.render(); return true;
    }
    if (ctx.view !== 'youtube') return false;
    if (ui.gaYtDialog || ui.gaYtDrop) { ui.gaYtDialog = null; ui.gaYtDrop = ''; ctx.render(); return true; }
    const prev = (ui.gaYtStack || []).pop(); if (!prev) return false;
    Object.assign(ui, prev); ctx.render(); return true;
  }

  // menu.xml's Search: the SearchView expanded in the bar (searchable.xml's hint) over the recent queries that start with
  // the text, as SearchRecentSuggestions lists them (ic_menu_recent_history).
  const ytSuggestions = (ctx, q) => ytStore(ctx.data).searches.filter(s => s.toLocaleLowerCase().startsWith(q.toLocaleLowerCase())).map(s => `<button class="ga-yt-suggest" data-action="ga-yt-search-run" data-id="${e(s)}"><img src="assets/ga-fw-ic_menu_recent_history.png" alt=""><span>${e(s)}</span></button>`).join('');
  function ytSearch(ctx) {
    const {lang, ui} = ctx, q = ui.gaYtQ || '';
    return `<div class="app-view ga-app ga-yt"><form class="ga-bar ga-yt-bar ga-yt-sv" data-form="ga-yt-search"><button type="button" class="ga-home" data-action="back" aria-label="YouTube"><img class="ga-back" src="assets/ga-fw-ic_ab_back_holo_dark.png" alt=""><img src="assets/ga-yt-ic_logo_square.png" alt=""></button><input name="query" value="${e(q)}" placeholder="${e(T(lang, 'Search YouTube'))}" autocomplete="off" spellcheck="false" aria-label="${e(T(lang, 'Search YouTube'))}"></form><div class="ga-scroll ga-yt-suggestions">${ytSuggestions(ctx, q)}</div></div>`;
  }
  // A query is kept for the suggestions (the newest first) and opens ResultsActivity in place of the SearchView.
  function ytRunSearch(ctx, q) {
    const s = ytStore(ctx.data); s.searches = [q, ...s.searches.filter(x => x !== q)].slice(0, 20); ctx.save();
    if (ctx.ui.gaSub !== 'search') ytGo(ctx.ui, 'results');
    Object.assign(ctx.ui, {gaSub: 'results', gaYtQ: q, gaYtTime: 3, gaYtDrop: ''}); ctx.render();
  }
  // ResultsActivity (results_activity.xml): the ics_dark_grey "Results" row with the time filter (DropdownSpinner: Today,
  // This week, This month, All time), then the videos whose title, channel, description or category hold every word.
  const TIME_FILTERS = [['Today', 1], ['This week', 7], ['This month', 31], ['All time', 0]];
  function ytResults(ctx) {
    const {lang, ui} = ctx, at = ui.gaYtTime ?? 3, days = TIME_FILTERS[at][1], words = (ui.gaYtQ || '').toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const hits = ytVideos(ctx).filter(ytListed).filter(v => words.every(w => `${v.title} ${v.channel} ${v.text || ''} ${v.category || ''}`.toLocaleLowerCase().includes(w)))
      .filter(v => !days || ctx.now - new Date(`${v.added}T00:00`).getTime() < days * 864e5);
    const open = ui.gaYtDrop === 'time', drop = open ? `<div class="ga-yt-drop" role="listbox">${TIME_FILTERS.map(([label], i) => `<button type="button" data-action="ga-yt-time" data-id="${i}" role="option" aria-selected="${i === at}">${e(T(lang, label))}</button>`).join('')}</div>` : '';
    return `<div class="app-view ga-app ga-yt">${ytBar(true, icon('ga-yt-search', T(lang, 'Search'), 'ga-yt-ic_menu_search') + more())}${open ? ytScrim : ''}<div class="ga-yt-results-head"><span>${e(T(lang, 'Results'))}</span><button class="ga-yt-spin" data-action="ga-yt-drop" data-id="time">${e(T(lang, TIME_FILTERS[at][0]))}</button>${drop}</div><div class="ga-scroll">${hits.length ? hits.map(v => ytItem(ctx, v)).join('') : ytNone(lang, 'No videos found.')}</div></div>`;
  }

  // The watch page (watch_activity.xml): the player, the #3d3d3d Info / Related / Comments tab row, watch_info.xml with
  // the +1 panel and the Like / Dislike image buttons and the "by" button to the uploader's channel; watch_menu.xml's
  // Add to and Share in the bar.
  function ytWatch(ctx) {
    const {ui, lang, data} = ctx, v = ytVideo(ctx, ui.gaVideo) || VIDEOS[0], rating = ytRating(data, v.id), plus = (data.gaYtPlus || []).includes(v.id);
    const wtab = ui.gaYtWatchTab || 'info', likes = v.likes + (rating === 'like'), dislikes = v.dislikes + (rating === 'dislike');
    const stats = AndroidStrings.format(T(lang, '%1$,d views | %2$,d likes | %3$,d dislikes'), num(lang, v.views), num(lang, likes), num(lang, dislikes));
    const rate = (kind, label) => `<button class="ga-yt-rate" data-action="ga-yt-rate" data-id="${kind}" aria-label="${e(T(lang, label))}"${rating ? ' disabled' : ''}><img src="assets/ga-yt-ic_${kind}${rating ? '_disabled' : ''}.png" alt=""></button>`;
    const info = `<div class="ga-yt-info"><h3>${e(v.title)}</h3><small>${e(new Date(v.added + 'T12:00').toLocaleDateString(lang === 'en' ? 'en-US' : lang, {year: 'numeric', month: 'short', day: 'numeric'}))}</small><small>${e(stats)}</small><div class="ga-yt-panel"><button class="ga-yt-plus" data-action="ga-yt-plus" aria-label="+1"><img src="assets/ga-yt-ic_plusone_standard_${plus ? 'on' : 'off'}.png" alt=""></button><i></i>${rate('like', 'Like')}${rate('dislike', 'Dislike')}</div><button class="ga-yt-channel" data-action="ga-yt-channel" data-id="${e(v.channel)}">${e(T(lang, 'by'))} <b>${e(v.channel)}</b></button>${v.text ? `<h4>${e(T(lang, 'Description'))}</h4><p>${e(v.text)}</p>` : ''}${v.category ? `<h4>${e(T(lang, 'Category'))}</h4><p class="dim">${e(v.category)}</p>` : ''}</div>`;
    const pane = wtab === 'related' ? VIDEOS.filter(x => x.id !== v.id).map(x => ytItem(ctx, x)).join('') : wtab === 'comments' ? ytNone(lang, 'No comments found.') : info;
    return `<div class="app-view ga-app ga-yt">${ytBar(true, icon('ga-yt-addto', T(lang, 'Add to'), 'ga-yt-ic_menu_add_to_playlist') + icon('ga-yt-share', T(lang, 'Share'), 'ga-yt-ic_menu_share') + icon('ga-yt-search', T(lang, 'Search'), 'ga-yt-ic_menu_search') + more())}<button class="ga-yt-video${ui.gaPaused ? ' paused' : ''}" data-action="ga-yt-toggle">${ytThumb(ctx, v, 'wide')}<img src="assets/ga-yt-ic_vidcontrol_${ui.gaPaused ? 'play' : 'pause'}.png" alt=""></button><nav class="ga-yt-tabrow">${[['info', 'Info'], ['related', 'Related'], ['comments', 'Comments']].map(([id, label]) => `<button class="${id === wtab ? 'on' : ''}" data-action="ga-yt-wtab" data-id="${id}">${e(T(lang, label))}</button>`).join('')}</nav><div class="ga-scroll ga-yt-pane">${pane}</div>${ytDialog(ctx)}</div>`;
  }

  // ChannelActivity (channel_activity.xml): channel_header.xml on bg_stripes_medium (the 76 dp avatar in avatar_border,
  // the 18 dp bold name in white, the 12 dp grey stats), the #3d3d3d tab row of Uploads / Favorites / Activity /
  // Playlists; channel_menu.xml's Subscribe or Unsubscribe in the overflow.
  const CHANNEL_TABS = [['uploads', 'Uploads', 'No uploads found.'], ['favorites', 'Favorites', 'No favorites found.'], ['activity', 'Activity', 'No recent activity.'], ['playlists', 'Playlists', 'No playlists found.']];
  function ytChannel(ctx) {
    const {lang, ui} = ctx, name = ui.gaYtChannel || '', tab = CHANNEL_TABS.find(t => t[0] === ui.gaYtChTab) || CHANNEL_TABS[0];
    const vids = ytVideos(ctx).filter(v => v.channel === name && ytListed(v));
    const body = tab[0] === 'uploads' && vids.length ? vids.map(v => ytItem(ctx, v)).join('') : ytNone(lang, tab[2]);
    return `<div class="app-view ga-app ga-yt">${ytBar(true, icon('ga-yt-search', T(lang, 'Search'), 'ga-yt-ic_menu_search') + more())}<div class="ga-yt-chhead"><img src="${AVATAR.youtube}" alt=""><span><b>${e(name)}</b><small>${e(T(lang, 'Channel views'))}</small><small>${e(T(lang, 'Uploaded'))}</small><small>${e(T(lang, 'Subscribers'))}</small></span></div><nav class="ga-yt-tabrow">${CHANNEL_TABS.map(([id, label]) => `<button class="${id === tab[0] ? 'on' : ''}" data-action="ga-yt-chtab" data-id="${id}">${e(T(lang, label))}</button>`).join('')}</nav><div class="ga-scroll ga-yt-pane">${body}</div>${ytDialog(ctx)}</div>`;
  }

  /* The Account tab (home_activity.xml): my_channel_header.xml on bg_stripes_light, then my_channel_stack_buttons.xml's
     StackButtons (bg_stack_normal with the ic_stack_* picture, the 16 dp label under it): Uploads, Favorites, History;
     Playlists, Subscriptions. Each opens its My… activity: MyUploads, MyFavorites, WatchHistory (video_item rows),
     MyPlaylists (stack_playlist_item rows: Watch later, Favorites, then the playlists; my_playlists_menu's Create
     playlist), MySubscriptions (subscription_item rows: "<name>'s activity" or the channel's name for uploads only). */
  const STACKS = [['uploads', 'Uploads', 'uploads'], ['favorites', 'Favorites', 'favorites'], ['history', 'History', 'history'], ['playlists', 'Playlists', 'playlists'], ['subscriptions', 'Subscriptions', 'subscriptions']];
  const stack = (lang, [id, label, icon], row = false) => `<button class="ga-yt-stack${row ? ' row' : ''}" data-action="ga-yt-list" data-id="${id}"><span class="ga-yt-card"><img src="assets/ga-yt-ic_stack_${icon}.png" alt=""></span><b>${e(T(lang, label))}</b></button>`;
  function ytAccount(ctx) {
    const {lang} = ctx;
    return `<div class="ga-yt-channelhead"><img src="${AVATAR.youtube}" alt=""><span><b>${e(ctx.account)}</b><small>${e(T(lang, 'Channel views'))}</small><small>${e(T(lang, 'Uploaded'))}</small><small>${e(T(lang, 'Subscribers'))}</small></span></div><div class="ga-yt-stacks">${STACKS.slice(0, 3).map(s => stack(lang, s)).join('')}</div><div class="ga-yt-stacks">${STACKS.slice(3).map(s => stack(lang, s)).join('')}</div>`;
  }
  const LISTS = {uploads: ['Uploads', 'No uploads found.'], favorites: ['Favorites', 'No favorites found.'], history: ['History', 'No watch history.'], later: ['Watch later', 'No videos to watch later.'], playlists: ['Playlists', 'No playlists found.'], subscriptions: ['Subscriptions', 'No subscriptions found.']};
  function ytList(ctx) {
    const {lang, ui} = ctx, s = ytStore(ctx.data), id = ui.gaYtList || 'uploads', videos = ids => ids.map(x => ytVideo(ctx, x)).filter(Boolean);
    let title, body;
    if (id.startsWith('pl:')) {
      // PlaylistActivity (playlist_activity.xml): the title and "by <account> | n videos" on bg_stripes_light.
      const pl = s.playlists.find(p => p.id === id.slice(3)); if (!pl) return '';
      const n = pl.videos.length, details = AndroidStrings.format(T(lang, n === 1 ? 'by %1$s | 1 video' : n ? 'by %1$s | %2$d videos' : 'by %1$s'), ctx.account, n);
      return `<div class="app-view ga-app ga-yt">${ytBar(true, icon('ga-yt-search', T(lang, 'Search'), 'ga-yt-ic_menu_search') + more())}<div class="ga-yt-plhead"><b>${e(pl.name)}</b><small>${e(details)}</small></div><div class="ga-scroll">${n ? videos(pl.videos).map(v => ytItem(ctx, v)).join('') : ytNone(lang, 'No videos found.')}</div></div>`;
    }
    [title] = LISTS[id];
    if (id === 'playlists') body = [['later', 'Watch later', 'watchlater'], ['favorites', 'Favorites', 'favorites'], ...s.playlists.map(p => [`pl:${p.id}`, p.name, 'playlists'])].map(([key, label, icon]) => `<button class="ga-yt-stack row" data-action="ga-yt-list" data-id="${e(key)}"><span class="ga-yt-card"><img src="assets/ga-yt-ic_stack_${icon}.png" alt=""></span><b>${e(key.startsWith('pl:') ? label : T(lang, label))}</b></button>`).join('');
    else if (id === 'subscriptions') { const subs = Object.entries(s.subs); body = subs.length ? subs.map(([name, kind]) => `<button class="ga-yt-sub" data-action="ga-yt-channel" data-id="${e(name)}">${e(kind === 'activity' ? AndroidStrings.format(T(lang, "%1$s's activity"), name) : name)}</button>`).join('') : ytNone(lang, LISTS[id][1]); }
    else { const list = videos(id === 'uploads' ? s.uploads.map(u => u.id) : s[id]); body = list.length ? list.map(v => ytItem(ctx, v)).join('') : ytNone(lang, LISTS[id][1]); }
    return `<div class="app-view ga-app ga-yt">${ytBar(true, icon('ga-yt-search', T(lang, 'Search'), 'ga-yt-ic_menu_search') + more(), T(lang, title))}<div class="ga-scroll">${body}</div>${ytDialog(ctx)}</div>`;
  }

  /* UploadActivity (upload_form.xml): home_menu.xml's Record starts the camcorder (VIDEO_CAPTURE with quickCapture),
     its clip comes back to "Upload video": upload_form_video_frame.xml (the 105 × 66 dp thumbnail, the file name and
     the account on bg_stripes_light), Title, Description, Privacy (PrivacySpinner: privacy_item.xml with ic_yt_locked
     or ic_yt_unlocked, privacy_dropdown.xml adding the description), Tags, and the Upload button over the terms. An
     empty title uploads under the file name; the privacy is kept as upload_privacy. Before the first upload, upload_policy
     is asked (upload_policy_dialog.xml, Only when on Wi-Fi checked). */
  const PRIVACY = [['Public', 'Anyone can find it and view it.'], ['Unlisted', 'Only people who know the link can view it.'], ['Private', 'Only you can view it.']];
  const lock = p => `<img src="assets/ga-yt-ic_yt_${p === 2 ? 'locked' : 'unlocked'}.png" alt="">`;
  function ytUpload(ctx) {
    const {lang, ui} = ctx, up = ui.gaYtUp || {}, clip = ctx.data.photos?.find(p => p.id === up.photo); if (!clip) return '';
    const privacy = up.privacy ?? ytPref(ctx.data, 'upload_privacy', 0), file = `${clip.name}.mp4`;
    const open = ui.gaYtDrop === 'privacy', drop = open ? `<div class="ga-yt-drop ga-yt-privacy-drop" role="listbox">${PRIVACY.map(([label, text], i) => `<button type="button" data-action="ga-yt-privacy" data-id="${i}" role="option" aria-selected="${i === privacy}">${lock(i)}<span><b>${e(T(lang, label))}</b><small>${e(T(lang, text))}</small></span></button>`).join('')}</div>` : '';
    const field = (name, label, hint, value, lines = 1) => `<label class="ga-yt-label" for="ga-yt-${name}">${e(T(lang, label))}</label>${lines > 1 ? `<textarea id="ga-yt-${name}" name="${name}" rows="2" maxlength="200" data-ga-yt-up="${name}">${e(value)}</textarea>` : `<input id="ga-yt-${name}" name="${name}" value="${e(value)}" maxlength="${name === 'title' ? 50 : 200}" placeholder="${e(hint ? T(lang, hint) : '')}" autocomplete="off" data-ga-yt-up="${name}">`}`;
    return `<form class="app-view ga-app ga-yt ga-yt-upload" data-form="ga-yt-upload">${ytBar(true, more(), T(lang, 'Upload video'))}<div class="ga-scroll"><div class="ga-yt-upframe"><span class="ga-yt-thumb">${ytThumb(ctx, {title: file, photo: clip.id}, 'thumb')}</span><span class="ga-yt-details"><b>${e(file)}</b><small>${e(ctx.account)}</small></span></div>${field('title', 'Title', 'You can set the title here', up.title || '')}${field('text', 'Video description', '', up.text || '', 2)}<span class="ga-yt-label">${e(T(lang, 'Privacy'))}</span>${open ? ytScrim : ''}<div class="ga-yt-anchor"><button type="button" class="ga-yt-privacy" data-action="ga-yt-drop" data-id="privacy">${lock(privacy)}<span>${e(T(lang, PRIVACY[privacy][0]))}</span></button>${drop}</div>${field('tags', 'Tags', 'Comma separated list of tags', up.tags || '')}</div><div class="ga-yt-upbuttons"><button type="submit">${e(T(lang, 'Upload button'))}</button><small>${e(T(lang, "By uploading you agree to YouTube's Terms of Service."))}</small></div>${ytDialog(ctx)}</form>`;
  }

  /* SettingsActivity: preference_headers.xml's General, Search and About (PreferenceActivity's headers on the phone),
     each header's fragment under its title. General (general_prefs.xml; prefetch and auto-sync are removed on this
     build): High quality on mobile, Caption font size, Uploads. Search (search_prefs.xml): Clear search history behind its
     "Clear" confirmation, SafeSearch filtering in the "SafeSearch" single-choice dialog. About (about_prefs.xml): Help,
     Feedback and the four terms are Google's pages; Open source licenses is LicensesActivity's licenses.html; App
     version is the APK's 3.5.5. */
  const YT_PREFS = {
    general: [['check', 'default_hq', 'High quality on mobile', 'Start videos in high quality when connected to a mobile network. Startup may take longer.', false],
      ['list', 'subtitles_size', 'Caption font size', 'Sets the font size to use for captions', 1, ['Small', 'Medium', 'Large', 'Huge']],
      ['list', 'upload_policy', 'YT Uploads setting', 'Specify network preferences for uploads', -1, ['Only when on Wi-Fi', 'On any network']]],
    search: [['clear', 'clear_history', 'YT Clear search history', 'Clear previous YouTube searches from showing in the Search box'],
      ['list', 'safe_search', 'SafeSearch filtering', 'Block videos containing restricted content from showing in search results', 1, ["Don't filter", 'Moderate', 'Strict'], 'SafeSearch']],
    about: [['web', 'help', 'YT Help', 'Find answers to your YouTube questions here'], ['web', 'feedback', 'YT Feedback', 'Help us make YouTube better'],
      ['web', 'mobile_terms', 'Google Mobile Terms of Service', 'Read Google Mobile Terms of Service'], ['web', 'youtube_terms', 'YouTube Terms of Service', "Read YouTube's Terms of Service"],
      ['web', 'mobile_privacy', 'Google Mobile Privacy Policy', 'Read Google Mobile Privacy Policy'], ['web', 'youtube_privacy', 'YouTube Privacy Policy', "Read YouTube's Privacy Policy"],
      ['licenses', 'open_source_licenses', 'Open source licenses', 'License details for open source software'], ['info', 'version', 'App version', '3.5.5']]
  };
  const HEADERS = [['general', 'YT General'], ['search', 'YT Search'], ['about', 'YT About']];
  const ytPrefRow = key => Object.values(YT_PREFS).flat().find(r => r[1] === key);
  function ytSettings(ctx) {
    const {lang, ui, data} = ctx, page = ui.gaYtPrefPage || '';
    if (page === 'licenses') return `<div class="app-view ga-app ga-yt ga-yt-licenses">${ytBar(true, '', T(lang, 'Open source licenses'))}<iframe src="assets/ga-yt-licenses.html" title="${e(T(lang, 'Open source licenses'))}"></iframe></div>`;
    const rows = page ? YT_PREFS[page].map(([kind, key, title, summary, def]) => {
      const box = kind === 'check' ? `<i class="mps-check${ytPref(data, key, def) ? ' on' : ''}"></i>` : '', info = kind === 'info';
      return `<button class="mps-row${info ? ' mps-info disabled' : ''}" data-action="${info ? '' : `ga-yts-${kind}`}" data-id="${key}"${info ? ' disabled' : ''}${kind === 'check' ? ` role="checkbox" aria-checked="${!!ytPref(data, key, def)}"` : ''}><span><b>${e(T(lang, title))}</b><small>${e(info ? summary : T(lang, summary))}</small></span>${box}</button>`;
    }) : HEADERS.map(([id, title]) => `<button class="mps-row ga-yt-header" data-action="ga-yts-page" data-id="${id}"><span><b>${e(T(lang, title))}</b></span></button>`);
    return `<div class="app-view ga-app ga-yt mps ga-yt-prefs">${ytBar(true, '', T(lang, page ? HEADERS.find(h => h[0] === page)[1] : 'Settings'))}<div class="ga-scroll mps-list">${rows.join('')}</div>${ytDialog(ctx)}</div>`;
  }

  /* The dialogs (ui.gaYtDialog), Theme.Holo.Light's AlertDialogs (the mps- styles) except the chooser:
     - addto: "Add to" over add_to_dialog.xml's list (playlist_chooser_item.xml: Watch later, Favorites, New playlist…
       with ic_list_watch_later / ic_list_favorite / ic_list_add_new, then the playlists);
     - newlist: "New playlist" (create_playlist_dialog.xml: the Title field and Private), OK adds the video to it;
     - share: the framework chooser "Share this video via" for ACTION_SEND text/plain (Theme.Holo.Dialog.Alert), with the
       image's apps that take text: Email, Gmail and Messaging;
     - subscribe: "Subscribe to" with All activity / Video uploads only;
     - clear: "Clear" with ic_dialog_alert, "Search history will be cleared", OK / Cancel;
     - list: a ListPreference (SafeSearch's dialog title is "SafeSearch");
     - policy: "Upload" with upload_policy_dialog.xml and OK. */
  function ytDialog(ctx) {
    const {lang, ui, data} = ctx, d = ui.gaYtDialog; if (!d) return '';
    const shell = (title, body, buttons, icon = '') => `<button type="button" class="mps-scrim" data-action="ga-yt-dialog-cancel" aria-label="${e(T(lang, 'Cancel'))}"></button><div class="mps-dialog ga-yt-dialog" role="dialog" aria-label="${e(title)}"><h3>${icon}${e(title)}</h3>${body}${buttons ? `<div class="mps-buttons">${buttons}</div>` : ''}</div>`;
    const cancel = `<button type="button" data-action="ga-yt-dialog-cancel">${e(T(lang, 'Cancel'))}</button>`;
    const radios = (items, current, action) => `<div class="mps-choices">${items.map((label, i) => `<button type="button" data-action="${action}" data-id="${i}" role="radio" aria-checked="${i === current}"><span>${e(label)}</span><i class="mps-radio${i === current ? ' on' : ''}"></i></button>`).join('')}</div>`;
    if (d.kind === 'addto') {
      const rows = [['later', T(lang, 'Watch later'), 'watch_later'], ['favorites', T(lang, 'Favorites'), 'favorite'], ['new', T(lang, 'New playlist…'), 'add_new'], ...ytStore(data).playlists.map(p => [`pl:${p.id}`, p.name, ''])];
      return shell(T(lang, 'YT Add to'), `<div class="mps-choices ga-yt-chooser">${rows.map(([id, label, img]) => `<button type="button" data-action="ga-yt-addto-pick" data-id="${e(id)}"><span>${e(label)}</span>${img ? `<img src="assets/ga-yt-ic_list_${img}.png" alt="">` : ''}</button>`).join('')}</div>`, '');
    }
    if (d.kind === 'newlist') return shell(T(lang, 'New playlist'), `<input data-ga-yt-newlist maxlength="50" placeholder="${e(T(lang, 'Playlist title'))}" autocomplete="off"><label class="ga-yt-private"><input type="checkbox" data-ga-yt-private><span>${e(T(lang, 'Playlist private'))}</span></label>`, `${cancel}<button type="button" data-action="ga-yt-newlist-ok">${e(T(lang, 'OK'))}</button>`);
    if (d.kind === 'share') return `<button type="button" class="nwp-scrim" data-action="ga-yt-dialog-cancel" aria-label="${e(T(lang, 'Cancel'))}"></button><div class="nwp-dialog ga-yt-share" role="dialog" aria-label="${e(T(lang, 'Share this video via'))}"><h3>${e(T(lang, 'Share this video via'))}</h3><div class="nwp-choices">${[['email', 'Email'], ['gmail', 'Gmail'], ['messaging', 'Messaging']].map(([app, name]) => `<button type="button" data-action="ga-yt-share-to" data-id="${app}"><img src="assets/${app}.png" alt=""><span>${e(ctx.t(name))}</span></button>`).join('')}</div></div>`;
    if (d.kind === 'subscribe') return shell(T(lang, 'Subscribe to'), radios([T(lang, 'All activity'), T(lang, 'Video uploads only')], -1, 'ga-yt-subscribe-pick'), '');
    if (d.kind === 'clear') return shell(T(lang, 'Clear'), `<p>${e(T(lang, 'Search history will be cleared'))}</p>`, `${cancel}<button type="button" data-action="ga-yts-clear-ok">${e(T(lang, 'OK'))}</button>`, '<img class="ga-yt-alert" src="assets/em-ic_dialog_alert_holo_light.png" alt="">');
    if (d.kind === 'list') { const [, key, title, , def, entries, dialogTitle] = ytPrefRow(d.key); return shell(T(lang, dialogTitle || title), radios(entries.map(x => T(lang, x)), Number(ytPref(data, key, def)), 'ga-yts-pick'), dialogTitle ? '' : cancel); }
    if (d.kind === 'policy') return shell(T(lang, 'Upload'), `<div class="ga-yt-policy"><p>${e(T(lang, 'Depending on your data plan, uploading videos when not connected to Wi-Fi may result in additional charges.'))}</p>${radios([T(lang, 'Only when on Wi-Fi'), T(lang, 'On any network')], d.pick ?? 0, 'ga-yt-policy-pick')}<p class="note">${e(T(lang, 'You can change this setting at anytime in the app settings.'))}</p></div>`, `<button type="button" data-action="ga-yt-policy-ok">${e(T(lang, 'OK'))}</button>`);
    return '';
  }

  function youtube(ctx) {
    const {ui, lang} = ctx;
    ytCtx = ctx;
    if (ui.gaSub === 'watch') return ytWatch(ctx);
    if (ui.gaSub === 'search') return ytSearch(ctx);
    if (ui.gaSub === 'results') return ytResults(ctx);
    if (ui.gaSub === 'channel') return ytChannel(ctx);
    if (ui.gaSub === 'list') return ytList(ctx);
    if (ui.gaSub === 'upload') return ytUpload(ctx);
    if (ui.gaSub === 'settings') return ytSettings(ctx);
    const tab = ui.gaYtTab || 'Home';
    const body = tab === 'Account' ? ytAccount(ctx)
      : `${tab === 'Browse' ? `<h3 class="ga-yt-head">${e(T(lang, 'Most viewed'))}</h3>` : ''}${(tab === 'Home' ? VIDEOS : [...VIDEOS].sort((a, b) => b.views - a.views)).map(v => ytItem(ctx, v)).join('')}`;
    return `<div class="app-view ga-app ga-yt">${ytBar(false, icon('ga-yt-search', T(lang, 'Search'), 'ga-yt-ic_menu_search') + icon('ga-yt-record', T(lang, 'Record'), 'ga-yt-ic_menu_capture') + more())}<nav class="ga-yt-tabs">${[['Home', 'Home'], ['Browse', 'Browse'], ['Account', 'Account']].map(([id, label]) => `<button class="${id === tab ? 'on' : ''}" data-action="ga-yt-tab" data-id="${id}">${e(T(lang, label))}</button>`).join('')}</nav><div class="ga-scroll">${body}</div></div>`;
  }
  // The search field's suggestions follow the text, and the upload form keeps what is typed across its redraws.
  let ytCtx = null;
  globalThis.document?.addEventListener('input', event => {
    if (ytCtx && ytCtx.ui.view === 'play-books' && event.target.closest?.('.ga-bk-sv')) { ytCtx.ui.gaBkQ = event.target.value; const box = document.querySelector('#viewport .ga-bk-suggestions'); if (box) box.innerHTML = bookSuggestions(ytCtx.lang, event.target.value); return; }
    if (!ytCtx || ytCtx.ui.view !== 'youtube') return;
    if (event.target.closest?.('.ga-yt-sv')) { ytCtx.ui.gaYtQ = event.target.value; const box = document.querySelector('#viewport .ga-yt-suggestions'); if (box) box.innerHTML = ytSuggestions(ytCtx, event.target.value); return; }
    const up = event.target.dataset?.gaYtUp; if (up && ytCtx.ui.gaYtUp) ytCtx.ui.gaYtUp[up] = event.target.value;
  });
  // The recorded clip (VIDEO_CAPTURE's result) opens the upload form.
  function captured(clip, ctx) { ytGo(ctx.ui, 'upload', {gaYtUp: {photo: clip.id}}); ctx.render(); }
  function ytUploadNow(ctx) {
    const {ui, data} = ctx, up = ui.gaYtUp || {}, clip = data.photos?.find(p => p.id === up.photo); if (!clip) return;
    const privacy = up.privacy ?? ytPref(data, 'upload_privacy', 0), s = ytStore(data), seconds = Math.round((clip.duration || 0) / 1000);
    s.uploads.unshift({id: `u${clip.id}`, key: clip.id.toString(36).padStart(11, '0'), photo: clip.id, title: (up.title || '').trim() || `${clip.name}.mp4`, text: (up.text || '').trim(), tags: (up.tags || '').trim(), privacy, len: `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`, added: new Date(ctx.now).toISOString().slice(0, 10)});
    (data.gaYtPrefs ||= {}).upload_privacy = privacy; ui.gaYtUp = null; ctx.save();
    back(ctx); ctx.notify?.(T(ctx.lang, 'Video uploaded successfully.'));
  }
  // The action bar overflow of the screen on show (the apps' menu XML; showAsAction="never" items).
  function menu(ctx) {
    const {ui, lang} = ctx, item = (action, title, id = '') => ({action, title: T(lang, title), id});
    // Play Books' fragment_reader.xml: Contents is the action item; the rest of reader_items fills the overflow.
    // Available offline is checkable (menu_keep_on_device); Read aloud turns into Stop reading aloud while it speaks and
    // is disabled without a speech engine (getSpeechIsAvailable).
    if (ctx.view === 'play-books' && ui.gaSub === 'read') {
      const b = readingBook(ui), bk = (action, key, extra = {}) => ({action, title: BS(lang, key), id: '', ...extra});
      const findOn = ui.gaBkFind && ui.gaBkFind.book === b.id && ui.gaBkFind.hits;
      return [...(findOn ? [bk('ga-bk-find-exit', 'Done with this search')] : []), bk('ga-bk-options', 'Display options'), bk('ga-bk-about', 'About the book'), bk('ga-bk-share', 'Share'), bk('ga-bk-keep', 'Available offline', {checked: !!(ctx.data?.gaBkPinned || {})[b.id]}),
        bk('ga-bk-aloud', ui.gaBkAloud ? 'Stop reading aloud' : 'Read aloud', {disabled: !globalThis.speechSynthesis}), bk('ga-unsupported', 'Help')];
    }
    // home.xml's overflow, then fragment_carousel.xml's: Make available offline is hidden while its panel shows.
    if (ctx.view === 'google-plus' && ui.gaSub === 'stream' && !ui.gppDraft && !ui.gppPrefs) return [item('ga-unsupported', 'G+: Search'), item('ga-unsupported', 'G+: Check in'), item('ga-unsupported', 'G+: Choose circles'), item('gpp-settings', 'Settings'), item('ga-unsupported', 'Send feedback'), item('ga-unsupported', 'G+: Help')];
    if (ctx.view === 'google-plus') return ui.gppDraft || ui.gppPrefs ? [] : [item('gpp-settings', 'Settings'), item('ga-unsupported', 'Send feedback'), item('ga-unsupported', 'Sign out')];
    if (ctx.view === 'play-books') return [['ga-bk-refresh', 'Refresh'], ['ga-unsupported', 'Accounts'], ['ga-unsupported', 'Help'], ...(ui.gaBkOffline ? [] : [['ga-bk-offline', 'Make available offline']]), ctx.data?.gaBkView === 'list' ? ['ga-bk-view', 'View as carousel'] : ['ga-bk-view', 'View as list']].map(([action, key]) => ({action, title: BS(lang, key), id: ''}));
    if (ctx.view === 'search') return [item('ga-qsb-page', 'QSB: Settings', 'settings'), item('ga-qsb-help', 'QSB: Help')];
    if (ctx.view === 'play-movies') return [item('ga-mv-offline', 'Manage offline rentals'), ...['Movies: Accounts'].map(key => item('ga-unsupported', key)), item('ga-mv-settings', 'Movies: Settings'), ...['Movies: Help', 'Movies: Contact us', 'Movies: Send feedback'].map(key => item('ga-unsupported', key))];
    // YouTube: each activity's own items, then menu.xml's Settings, Feedback and Help (YouTubeActivity's MenuHelper).
    if (ctx.view === 'youtube') {
      const base = [item('ga-yt-settings', 'Settings'), item('ga-unsupported', 'Feedback'), item('ga-unsupported', 'Help')], name = ui.gaYtChannel;
      if (ui.gaSub === 'watch') return [item('ga-yt-rate', 'Like', 'like'), item('ga-yt-rate', 'Dislike', 'dislike'), item('ga-yt-copy', 'Copy URL'), item('ga-unsupported', 'Flag'), ...base];
      if (ui.gaSub === 'channel') return [...(name === ctx.account ? [] : ytStore(ctx.data).subs[name] ? [item('ga-yt-unsubscribe', 'Unsubscribe')] : [item('ga-yt-subscribe', 'Subscribe')]), ...base];
      if (ui.gaSub === 'list' && ui.gaYtList === 'playlists') return [item('ga-yt-newlist', 'Create playlist'), ...base];
      return base;
    }
    if (ctx.view === 'talk') return ui.gaSub === 'chat' ? [item('ga-talk-end', 'End chat'), item('ga-talk-info', 'Friend info'), item('ga-talk-add-to-chat', 'Add to chat'), item('ga-talk-clear', 'Clear chat history')]
      : [item('ga-talk-display', 'Display options'), item('ga-talk-end-all', 'End all chats'), item('ga-unsupported', 'Sign out'), item('ga-talk-settings', 'Talk settings'), item('ga-unsupported', 'Talk help'), item('ga-unsupported', 'Send feedback')];
    return [];
  }

  // ---- Play Books 2.3.6 ----
  // BooksTablet.apk's own strings (stock-strings.js, group books).
  const BS = (lang, key) => { const row = window.StockStrings?.books?.[key]; return row ? AndroidStrings.pick(row, lang, key) : key; };
  const BOOKS = [
    {id: "b1", title: "Alice’s Adventures in Wonderland", author: "Lewis Carroll", store: "book-alice", year: 1865, pages: [
      "CHAPTER I.\nDown the Rabbit-Hole",
      "Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do: once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it, “and what is the use of a book,” thought Alice “without pictures or conversations?”",
      "So she was considering in her own mind (as well as she could, for the hot day made her feel very sleepy and stupid), whether the pleasure of making a daisy-chain would be worth the trouble of getting up and picking the daisies, when suddenly a White Rabbit with pink eyes ran close by her.",
      "There was nothing so very remarkable in that; nor did Alice think it so very much out of the way to hear the Rabbit say to itself, “Oh dear! Oh dear! I shall be late!”",
      "CHAPTER II.\nThe Pool of Tears",
      "“Curiouser and curiouser!” cried Alice (she was so much surprised, that for the moment she quite forgot how to speak good English); “now I’m opening out like the largest telescope that ever was! Good-bye, feet!”",
      "CHAPTER III.\nA Caucus-Race and a Long Tale",
      "They were indeed a queer-looking party that assembled on the bank—the birds with draggled feathers, the animals with their fur clinging close to them, and all dripping wet, cross, and uncomfortable."]},
    {id: "b2", title: "The Adventures of Sherlock Holmes", author: "Arthur Conan Doyle", store: "book-holmes", year: 1892, pages: [
      "I. A Scandal in Bohemia",
      "To Sherlock Holmes she is always the woman. I have seldom heard him mention her under any other name. In his eyes she eclipses and predominates the whole of her sex.",
      "It was not that he felt any emotion akin to love for Irene Adler. All emotions, and that one particularly, were abhorrent to his cold, precise but admirably balanced mind.",
      "II. The Red-Headed League",
      "I had called upon my friend, Mr. Sherlock Holmes, one day in the autumn of last year and found him in deep conversation with a very stout, florid-faced, elderly gentleman with fiery red hair."]}
  ];
  // Each chapter opens on its heading page; the Contents popup lists them.
  BOOKS.forEach(book => { book.starts = book.pages.map((page, i) => /^(CHAPTER [IVX]+\.|Chapter \d+|\d+\. |[IVX]+\. )/.test(page) ? i : -1).filter(i => i >= 0); });
  // LocalPreferences: themes 0 Day / 1 Night, typeface2, justification2, the window brightness (-1 follows the system),
  // textZoom (TextZoomPreference: steps of 0.1, never below 0.1) and lineHeight2 (LineHeightPreference: 1.55, which is
  // also the least, in steps of 0.25).
  const BOOK_PREFS = {theme: '0', typeface: 'default', justification: 'default', brightness: -1, textZoom: 1, lineHeight: 1.55};
  const ZOOM_STEP = .1, LINE_STEP = .25, LINE_MIN = 1.55;
  const bookPrefs = data => ({...BOOK_PREFS, ...(data.gaBookPrefs || {})});
  function stepPref(pr, key, dir) {
    if (key === 'textZoom') return dir < 0 && pr.textZoom <= ZOOM_STEP + 1e-6 ? pr.textZoom : Math.max(ZOOM_STEP, Math.round((pr.textZoom + dir * ZOOM_STEP) * 10) / 10);
    return Math.max(LINE_MIN, Math.round((pr.lineHeight + dir * LINE_STEP) * 100) / 100);
  }
  // TabletSpinnerPreference rows: arrays themes / typeface / justification with their entryIcons.
  const PREF_SPINNERS = {
    theme: [['Day', 'Night'], ['0', '1'], ['day', 'night']],
    typeface: [['Default', 'Sans', 'Serif', 'Merriweather', 'Sorts Mill Goudy', 'Vollkorn'], ['default', 'sans', 'serif', 'Merriweather', 'OFLGoudyStMTT', 'Vollkorn'], ['default', 'font', 'font', 'font', 'font', 'font']],
    justification: [['Default', 'Left', 'Justify'], ['default', 'left', 'justify'], ['default', 'align_left', 'align_justified']]
  };
  // ReaderSettingsFragment (layout-port/fragment_reader_settings.xml): the settings_panel under the action bar with the
  // THEME, TYPEFACE, TEXT ALIGNMENT and BRIGHTNESS rows in one column, then FONT SIZE and LINE HEIGHT side by side
  // (Preference.SegmentedButtons with the smaller / larger icons).
  function bookSettings(lang, ui, pr) {
    const b = key => BS(lang, key), open = ui.gaBkSpin;
    const head = key => `<b class="ga-bk-sub">${e(b(key))}</b>`;
    const spinner = key => {
      const [entries, values, icons] = PREF_SPINNERS[key], at = Math.max(0, values.indexOf(String(pr[key])));
      const iconOf = n => `<img src="assets/ga-bk-23-ic_settings_${icons[n]}_on.png" alt="">`;
      return `<div class="ga-bk-spin-wrap"><button class="ga-bk-spin" data-action="ga-bk-spin" data-id="${key}">${iconOf(at)}<span>${e(b(entries[at]))}</span></button>${open === key ? `<div class="ga-bk-drop">${entries.map((entry, n) => `<button data-action="ga-bk-pref" data-id="${key}:${values[n]}">${iconOf(n)}<span>${e(b(entry))}</span></button>`).join('')}</div>` : ''}</div>`;
    };
    const auto = pr.brightness < 0;
    const bright = `<div class="ga-bk-bright"><button class="ga-bk-auto${auto ? ' on' : ''}" data-action="ga-bk-auto" aria-pressed="${auto}"><span>${e(b('AUTO'))}</span></button><input type="range" min="5" max="100" value="${auto ? 100 : pr.brightness}" data-ga-bk-bright aria-label="${e(b('BRIGHTNESS'))}"${auto ? ' disabled' : ''}></div>`;
    const seg = (key, kind, smaller, larger, canSmaller) => `<div class="ga-bk-seg"><button data-action="ga-bk-step" data-id="${key}:-1" aria-label="${e(b(smaller))}"${canSmaller ? '' : ' disabled'}><img src="assets/ga-bk-23-ic_settings_${kind}_smaller_${canSmaller ? 'on' : 'off'}.png" alt=""></button><button data-action="ga-bk-step" data-id="${key}:1" aria-label="${e(b(larger))}"><img src="assets/ga-bk-23-ic_settings_${kind}_larger_on.png" alt=""></button></div>`;
    return `<div class="ga-bk-settings-scrim" data-action="ga-bk-options"></div><div class="ga-bk-settings"><div class="ga-bk-col">${head('THEME')}${spinner('theme')}<i></i>${head('TYPEFACE')}${spinner('typeface')}<i></i>${head('TEXT ALIGNMENT')}${spinner('justification')}<i></i>${head('BRIGHTNESS')}${bright}</div><i></i><div class="ga-bk-cols"><div class="ga-bk-col">${head('FONT SIZE')}${seg('textZoom', 'fontsize', 'Decrease font size', 'Increase font size', pr.textZoom > ZOOM_STEP + 1e-6)}</div><div class="ga-bk-col">${head('LINE HEIGHT')}${seg('lineHeight', 'lineheight', 'Decrease line height', 'Increase line height', pr.lineHeight > LINE_MIN + 1e-6)}</div></div></div>`;
  }
  // TableOfContentsActionItem.show: a ListPopupWindow (300 dp) under the button with list_item_navigation.xml rows, the
  // current chapter's title and page bold.
  function bookContents(book, index) {
    const current = book.starts.filter(start => start <= index).length - 1;
    return `<div class="ga-bk-toc-scrim" data-action="ga-bk-toc"></div><div class="ga-bk-toc">${book.starts.map((start, n) => `<button class="${n === current ? 'current' : ''}" data-action="ga-bk-chapter" data-id="${start}"><span>${e(book.pages[start].replace(/\n/g, ' '))}</span><em>${start + 1}</em></button>`).join('')}</div>`;
  }
  const readingBook = ui => BOOKS.find(x => x.id === ui.gaBook) || BOOKS[0];
  /* About the book's popup (ReaderFragment.toggleAboutTheBook, touching the title): about_the_book_popup.xml — the
     #3d3f40 head with the 120 dp cover, the 24 sp white title and the 18 sp #848484 author, the 2 dp #3f9ddd rule,
     "Published %1$s" (no publisher) and "%1$d pages" at 18 sp, then the 2 dp #bdbdbd rule. */
  function aboutPopup(lang, b) {
    return `<div class="ga-bk-about-scrim" data-action="ga-bk-about-popup"></div><div class="ga-bk-about" role="dialog" aria-label="${e(b.title)}"><div class="ga-bk-about-head">${art(b.title, 'ga-bk-cover')}<span><b>${e(b.title)}</b><small>${e(b.author)}</small></span></div><i class="blue"></i><p>${e(AndroidStrings.format(BS(lang, 'Published %1$s'), b.year))}</p><p class="last">${e(AndroidStrings.format(BS(lang, '%1$d pages'), b.pages.length))}</p><i></i></div>`;
  }
  // Share: the chooser (share_dialog_title) over the image's apps that take ACTION_SEND text/plain.
  function bookShare(ctx, b) {
    const {lang} = ctx, title = AndroidStrings.format(BS(lang, 'Share "%1$s" via'), b.title);
    return `<button type="button" class="nwp-scrim" data-action="ga-bk-dialog-cancel" aria-label="${e(T(lang, 'Cancel'))}"></button><div class="nwp-dialog ga-yt-share" role="dialog" aria-label="${e(title)}"><h3>${e(title)}</h3><div class="nwp-choices">${[['email', 'Email'], ['gmail', 'Gmail'], ['messaging', 'Messaging']].map(([app, name]) => `<button type="button" data-action="ga-bk-share-to" data-id="${app}"><img src="assets/${app}.png" alt=""><span>${e(ctx.t(name))}</span></button>`).join('')}</div></div>`;
  }
  /* Search (HomeMenuFragment): the SearchView expanded in the bar with search_hint; its LocalSearchAdapter lists the
     library's books whose title or author has the text (title COLLATE NOCASE ASC) as list_item_suggest_volume.xml rows
     (40 dp cover, List.VolumeSuggest.Title 18 sp, .Creator 14 sp), then list_item_suggest_market.xml's "Search online". */
  const bookMatches = q => q ? BOOKS.filter(b => `${b.title}\n${b.author}`.toLocaleLowerCase().includes(q.toLocaleLowerCase())).sort((a, b) => a.title.localeCompare(b.title, undefined, {sensitivity: 'base'})) : [];
  const bookSuggestions = (lang, q) => { const hits = bookMatches(q); return hits.length ? hits.map(b => `<button class="ga-bk-suggest" data-action="ga-bk-suggest" data-id="${b.id}">${art(b.title, 'ga-bk-cover')}<span><b>${e(b.title)}</b><small>${e(b.author)}</small></span></button>`).join('') + `<button class="ga-bk-suggest ga-bk-online" data-action="ga-bk-search-online"><span><b>${e(BS(lang, 'Search online'))}</b></span></button>` : ''; };
  /* Make available offline (VolumeCarouselFragment.setShowOfflineUi): the pins show on the books, a touch on a cover
     pins it, and manage_offline_view.xml (#222222 at 96 %) sits at the bottom: Done (ic_cab_done_holo_dark), a 15 %
     white rule, the storage indicator (secondaryProgress: used + 10 MB per newly pinned book) and the legend with
     "%s FREE" — the demo phone's 9.93 GB free of 13.33 GB. */
  const GB = 1024 ** 3, TOTAL = 13.33 * GB, FREE = 9.93 * GB, PIN_BYTES = 10e6;
  const fileSize = bytes => { let v = bytes, u = 0; while (v > 900 && u < 3) { v /= 1024; u++; } return `${v < 100 ? v.toFixed(2) : v.toFixed(0)} ${['B', 'KB', 'MB', 'GB'][u]}`; };
  function offlinePanel(ctx) {
    const {lang, ui, data} = ctx, pinned = data.gaBkPinned || {}, start = ui.gaBkOfflineStart || {};
    const delta = BOOKS.reduce((sum, b) => sum + (!!pinned[b.id] === !!start[b.id] ? 0 : pinned[b.id] ? PIN_BYTES : -PIN_BYTES), 0), used = TOTAL - FREE + delta;
    return `<footer class="ga-bk-manage"><button data-action="ga-bk-offline-done" aria-label="${e(BS(lang, 'Done'))}"><img src="assets/ga-bk-ic_cab_done_holo_dark.png" alt=""></button><i></i><div class="ga-bk-storage"><span class="ga-bk-meter"><b style="width:${(used / TOTAL * 100).toFixed(2)}%"></b></span><span class="ga-bk-legend"><img src="assets/ga-bk-ic_make_avaiable_offline_legend.png" alt=""><span>${e(BS(lang, 'Offline legend'))}</span><small>${e(AndroidStrings.format(BS(lang, '%s FREE'), fileSize(TOTAL - used)))}</small></span></div></footer>`;
  }
  function stopAloud(ui) { ui.gaBkAloud = ''; globalThis.speechSynthesis?.cancel(); }
  // Read aloud (TextToSpeechController): the page's text through the speech engine, turning the pages as it goes.
  function speakPage(ctx) {
    const {ui, data} = ctx, b = readingBook(ui), synth = globalThis.speechSynthesis; if (!synth || ui.gaBkAloud !== b.id) return;
    const page = Math.min((data.gaBookPages || {})[b.id] || 0, b.pages.length - 1), say = new SpeechSynthesisUtterance(b.pages[page].replace(/\n/g, '. '));
    say.lang = 'en-US';
    say.onend = () => {
      if (ui.gaBkAloud !== b.id || ui.view !== 'play-books' || ui.gaSub !== 'read') return;
      if (page + 1 >= b.pages.length) { stopAloud(ui); return; }
      (data.gaBookPages ||= {})[b.id] = page + 1; ctx.save(); ctx.render(); speakPage(ctx);
    };
    synth.cancel(); synth.speak(say);
  }
  function books(ctx) {
    const {ui, lang, data} = ctx;
    if (ui.gaSub === 'read') {
      const b = BOOKS.find(x => x.id === ui.gaBook) || BOOKS[0], page = Math.min((data.gaBookPages || {})[b.id] || 0, b.pages.length - 1), pr = bookPrefs(data);
      const text = b.pages[page].split('\n').filter(Boolean).map((p, i) => b.starts.includes(page) ? `<h3${i ? ' class="sub"' : ''}>${e(p)}</h3>` : `<p>${e(p)}</p>`).join('');
      const style = `--bk-zoom:${pr.textZoom};--bk-lh:${(pr.lineHeight / 1.55).toFixed(4)};--bk-dim:${pr.brightness < 0 ? 0 : ((100 - pr.brightness) / 100 * .7).toFixed(3)}`;
      /* Search inside (fragment_reader.xml's Search, ifRoom|collapseActionView): the SearchView with
         search_inside_volume_hint, the matching pages (list_item_search_within_volume: the page, the passage), then
         search_scrub_bar.xml's previous / next while the results are walked; Done with this search ends it. */
      const finding = ui.gaBkFind && ui.gaBkFind.book === b.id ? ui.gaBkFind : null;
      const bar = finding?.editing
        ? `<form class="ga-bar ga-books-bar ga-bk-sv" data-form="ga-bk-find"><button type="button" class="ga-home" data-action="ga-bk-find-close" aria-label="${e(BS(lang, 'Reader search'))}"><img class="ga-back" src="assets/ga-fw-ic_ab_back_holo_light.png" alt=""><img src="assets/play-books.png" alt=""></button><input name="query" value="${e(finding.q || '')}" placeholder="${e(BS(lang, 'Search in book'))}" autocomplete="off" spellcheck="false" aria-label="${e(BS(lang, 'Search in book'))}"></form>`
        : head('ga-books-bar', 'play-books', b.title, icon('ga-bk-find', BS(lang, 'Reader search'), 'ga-bk-ic_menu_search_light') + icon('ga-bk-toc', BS(lang, 'Contents'), 'ga-bk-ic_menu_toc_light') + more(true), true).replace('<h2>', '<h2 class="ga-bk-title" data-action="ga-bk-about-popup" role="button">');
      const hits = finding?.hits, listOpen = finding && hits && finding.list;
      const results = listOpen ? `<div class="ga-bk-hits" role="listbox">${hits.length ? hits.map((h, i) => `<button type="button" class="ga-bk-hit" data-action="ga-bk-find-go" data-id="${i}"><b>${h.page + 1}</b><span>${e(h.snippet)}</span></button>`).join('') : `<p class="ga-bk-nohits">${e(BS(lang, 'No results found.'))}</p>`}</div>` : '';
      const scrub = finding && hits?.length && !finding.list ? `<div class="ga-bk-scrub"><button type="button" data-action="ga-bk-find-step" data-id="-1" aria-label="Previous"${finding.at > 0 ? '' : ' disabled'}>‹</button><span><b>${e(finding.q)}</b><small>${finding.at + 1} / ${hits.length}</small></span><button type="button" data-action="ga-bk-find-step" data-id="1" aria-label="Next"${finding.at < hits.length - 1 ? '' : ' disabled'}>›</button></div>` : '';
      const exitAsk = finding?.ask ? `<button type="button" class="nwp-scrim" data-action="ga-bk-find-ask" data-id="" aria-label="${e(T(lang, 'Cancel'))}"></button><div class="nwp-dialog ga-bk-exit" role="dialog" aria-label="${e(BS(lang, 'Done with this search'))}"><div class="nwp-choices"><button type="button" data-action="ga-bk-find-done" data-id="return"><span>${e(AndroidStrings.format(BS(lang, 'Return to page %1$s'), finding.from + 1))}</span></button><button type="button" data-action="ga-bk-find-done" data-id="stay"><span>${e(BS(lang, 'Stay on this page'))}</span></button></div></div>` : '';
      return `<div class="app-view ga-app ga-books ga-bk-reader ga-bk-${pr.theme === '1' ? 'night' : 'day'} ga-bk-face-${e(pr.typeface)} ga-bk-just-${e(pr.justification)}${ui.gaBkAloud ? ' ga-bk-aloud' : ''}" style="${style}">${bar}<button class="ga-page" data-action="ga-book-turn"><span class="ga-bk-text">${text}</span><small>${page + 1} / ${b.pages.length}</small></button>${ui.gaBkToc ? bookContents(b, page) : ''}${ui.gaBkOptions ? bookSettings(lang, ui, pr) : ''}${ui.gaBkAbout ? aboutPopup(lang, b) : ''}${ui.gaBkDialog === 'share' ? bookShare(ctx, b) : ''}${results}${scrub}${exitAsk}<div class="ga-bk-dim"></div></div>`;
    }
    /* The library (Theme.Light: the action bar overlays carousel_bg; home.xml's Shop and Search in the bar).
       LocalPreferences' default view mode is "carousel": the covers on a turntable over volume_detail_view.xml (the btn_pin
       offline toggle, the 14 sp bold title and 14 sp author); "View as list" switches to fragment_carousel.xml's
       ListView of books_list_item.xml rows (36 dp cover, List.TitleText medium bold and List.AuthorText small at 75 %,
       the 30 dp pin). The covers are drawn: the books are public-domain demo texts without cover art. */
    const pinned = data.gaBkPinned || {}, pin = b => `<button class="ga-bk-pin${pinned[b.id] ? ' on' : ''}" data-action="ga-bk-pin" data-id="${b.id}" aria-pressed="${!!pinned[b.id]}" aria-label="${e(BS(lang, 'Make available offline'))}"></button>`;
    const q = ui.gaBkQ || '', offline = !!ui.gaBkOffline, open = offline ? 'ga-bk-pin' : 'ga-book';
    const bar = ui.gaBkSearch
      ? `<form class="ga-bar ga-books-bar ga-bk-sv" data-form="ga-bk-search"><button type="button" class="ga-home" data-action="back" aria-label="Play Books"><img class="ga-back" src="assets/ga-fw-ic_ab_back_holo_light.png" alt=""><img src="assets/play-books.png" alt=""></button><input name="query" value="${e(q)}" placeholder="${e(BS(lang, 'Search for books'))}" autocomplete="off" spellcheck="false" aria-label="${e(BS(lang, 'Search for books'))}"></form><div class="ga-bk-suggestions">${bookSuggestions(lang, q)}</div>`
      : head('ga-books-bar', 'play-books', 'Play Books', icon('ga-shop', T(lang, 'Shop'), 'ga-bk-ic_menu_market_light') + icon('ga-bk-search', BS(lang, 'Search'), 'ga-bk-ic_menu_search_light') + more(true));
    const home = `app-view ga-app ga-books ga-bk-home${offline ? ' ga-bk-offline' : ''}${ui.gaBkSyncing ? ' ga-bk-syncing' : ''}`, panel = offline ? offlinePanel(ctx) : '';
    /* VolumeCarouselFragment.populateBookMenu: book_popup (About this book, Make available offline, Remove from my
       library, Remove from this device: only for a book partly or fully on the device: one opened or pinned here). */
    const shelf = BOOKS.filter(b => !(data.gaBkRemoved || []).includes(b.id)), popup = bookPopup(ctx);
    if (data.gaBkView === 'list') return `<div class="${home}">${bar}<div class="ga-scroll ga-bk-list">${shelf.map(b => `<div class="ga-bk-row" data-ga-bk-hold="${b.id}"><button class="ga-bk-open" data-action="${open}" data-id="${b.id}">${art(b.title, 'ga-bk-cover')}<span><b>${e(b.title)}</b><small>${e(b.author)}</small></span></button>${pin(b)}</div>`).join('')}</div>${panel}${popup}</div>`;
    if (!shelf.length) return `<div class="${home}">${bar}<div class="ga-bk-carousel"></div>${panel}${popup}</div>`;
    const at = Math.min(Math.max(ui.gaBkAt || 0, 0), shelf.length - 1), b = shelf[at];
    const covers = shelf.map((x, i) => `<button class="ga-bk-slot" data-ga-bk-hold="${x.id}" style="--d:${i - at};--a:${Math.min(1, Math.abs(i - at))};z-index:${10 - Math.abs(i - at)}" data-action="${i === at ? open : 'ga-bk-at'}" data-id="${i === at ? x.id : i}" aria-label="${e(x.title)}">${art(x.title, 'ga-bk-cover')}</button>`).join('');
    return `<div class="${home}">${bar}<div class="ga-bk-carousel">${covers}</div><div class="ga-bk-detail">${pin(b)}<b>${e(b.title)}</b><span>${e(b.author)}</span></div>${panel}${popup}</div>`;
  }
  const bookOnDevice = (data, id) => !!(data.gaBkPinned || {})[id] || (data.gaBkLocal || []).includes(id);
  function bookPopup(ctx) {
    const {ui, data, lang} = ctx, p = ui.gaBkPopup, b = p && BOOKS.find(x => x.id === p.id);
    if (!b) return '';
    if (p.ask) {
      const msg = AndroidStrings.format(BS(lang, p.ask === 'library' ? 'Remove "%s" from My Library?' : 'Remove "%s" from this device only?'), b.title);
      return `<button type="button" class="nwp-scrim" data-action="ga-bk-popup-close" aria-label="${e(BS(lang, 'Cancel'))}"></button><div class="nwp-dialog ga-bk-remove" role="dialog" aria-label="${e(BS(lang, 'Remove'))}"><p>${e(msg)}</p><div class="nwp-buttons"><button type="button" data-action="ga-bk-popup-close">${e(BS(lang, 'Cancel'))}</button><button type="button" data-action="ga-bk-remove-ok">${e(BS(lang, 'Remove'))}</button></div></div>`;
    }
    const items = [['ga-bk-popup-about', 'About this book'], ['ga-bk-popup-offline', 'Popup: Make available offline'], ['ga-bk-popup-remove', 'Remove from my library'], ...(bookOnDevice(data, b.id) ? [['ga-bk-popup-device', 'Remove from this device']] : [])];
    return `<button type="button" class="ga-bk-popup-scrim" data-action="ga-bk-popup-close" aria-label="${e(BS(lang, 'Cancel'))}"></button><div class="holo-menu ga-bk-popup" role="menu" style="top:${p.top}px;left:${p.left}px">${items.map(([action, key]) => `<button data-action="${action}" data-id="${b.id}">${e(BS(lang, key))}</button>`).join('')}</div>`;
  }

  // ---- Play Movies 1.4.11 ----
  /* The demo account's rentals (docs/demo-data.md): The Last Lighthouse, started, with 18 hours left of its 24 and a
     place to resume from; Paper Planes, not started yet, 27 days left of its 30 to begin. Their state (begun, where
     playback stopped) lives in data.gaMvRentals, the pins in data.gaMvPinned. */
  const RENTALS = [
    {id: 'mv1', title: 'The Last Lighthouse', mins: 104, genres: 'Drama', actors: 'Ana Ruiz, Tom Hale', begun: true, hours: 18, position: 2621},
    {id: 'mv2', title: 'Paper Planes', mins: 96, genres: 'Family, Comedy', actors: 'Lily Chen, Sam Ortiz', begun: false, days: 27, position: 0}
  ];
  const RENTAL_HOURS = 24;
  const rental = (data, r) => ({...r, ...((data.gaMvRentals || {})[r.id] || {})});
  const mvClock = sec => `${Math.floor(sec / 3600)}:${String(Math.floor(sec / 60) % 60).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  function expiresIn(lang, r) {
    if (r.begun) return r.hours <= 1 ? T(lang, 'Movies: About to expire') : AndroidStrings.format(T(lang, 'Expires in %1$d hours'), r.hours);
    return r.days === 1 ? T(lang, 'Expires in 1 day') : AndroidStrings.format(T(lang, 'Expires in %1$d days'), r.days);
  }
  // rental_item.xml: the 98 × 148 dp poster, title (white), genres (light_grey), actors, the red expiry, btn_pin.
  function rentalRows(ctx) {
    const {data, lang} = ctx, pinned = data.gaMvPinned || [];
    return RENTALS.map(base => { const r = rental(data, base), on = pinned.includes(r.id); return `<div class="ga-mv-rental"><button class="ga-mv-rental-open" data-action="ga-mv-popup" data-id="${r.id}">${art(r.title, 'ga-mv-poster')}<span><b>${e(r.title)}</b><small>${e(r.genres)}</small><small>${e(r.actors)}</small><em>${e(expiresIn(lang, r))}</em></span></button><button class="ga-mv-pin${on ? ' on' : ''}" data-action="ga-mv-pin" data-id="${r.id}" role="checkbox" aria-checked="${on}" aria-label="${e(T(lang, 'Movies: Make available offline'))}"></button></div>`; }).join('');
  }
  // The rental popup, the playback questions and the watch screen.
  function mvDialog(ctx) {
    const {ui, data, lang} = ctx, d = ui.gaMvAsk; if (!d) return '';
    const r = rental(data, RENTALS.find(x => x.id === d.id) || RENTALS[0]);
    if (d.kind === 'popup') return `<button type="button" class="mps-scrim" data-action="ga-mv-ask-close" aria-label="${e(T(lang, 'Movies: Cancel'))}"></button><div class="mps-dialog ga-mv-popup" role="dialog" aria-label="${e(r.title)}"><h3>${e(r.title)}</h3><div class="mps-choices"><button type="button" data-action="ga-mv-watch" data-id="${r.id}"><span>${e(T(lang, 'Movies: Watch this movie'))}</span></button><button type="button" data-action="ga-mv-pin" data-id="${r.id}" role="checkbox" aria-checked="${(data.gaMvPinned || []).includes(r.id)}"><span>${e(T(lang, 'Movies: popup offline'))}</span><i class="mps-check${(data.gaMvPinned || []).includes(r.id) ? ' on' : ''}"></i></button></div></div>`;
    const text = d.kind === 'begin' ? AndroidStrings.format(T(lang, 'Would you like to begin playback? This rental will expire %1$d hours after you start watching it.'), RENTAL_HOURS) : AndroidStrings.format(T(lang, 'Would you like to resume watching from %1$s ?'), mvClock(r.position));
    return `<button type="button" class="mps-scrim" data-action="ga-mv-ask-close" aria-label="${e(T(lang, 'Movies: Cancel'))}"></button><div class="mps-dialog ga-mv-ask" role="dialog" aria-label="${e(T(lang, 'Movies: Watch'))}"><h3>${e(T(lang, 'Movies: Watch'))}</h3><p>${e(text)}</p><div class="mps-buttons"><button type="button" data-action="${d.kind === 'begin' ? 'ga-mv-ask-close' : 'ga-mv-play'}" data-id="${d.kind === 'begin' ? '' : r.id + '|0'}">${e(T(lang, 'Movies: Cancel'))}</button><button type="button" data-action="ga-mv-play" data-id="${r.id}|${d.kind === 'begin' ? 0 : r.position}">${e(T(lang, 'Movies: OK'))}</button></div></div>`;
  }
  function mvWatch(ctx) {
    const {ui, data, lang} = ctx, r = rental(data, RENTALS.find(x => x.id === ui.gaMvWatch) || RENTALS[0]), total = r.mins * 60, at = Math.min(total, ui.gaMvAt || 0);
    return `<div class="app-view ga-app ga-mv-watch${ui.gaMvBars === false ? ' bare' : ''}" data-action="ga-mv-bars"><div class="ga-mv-frame">${art(r.title, 'ga-mv-frame-art')}</div><header class="ga-bar ga-movies-bar ga-mv-watchbar"><button class="ga-home" data-action="back" aria-label="${e(T(lang, 'Movies: Watch'))}"><img class="ga-back" src="assets/ga-fw-ic_ab_back_holo_dark.png" alt=""><img src="assets/play-movies.png" alt=""></button><b class="ga-mv-title">${e(r.title)}</b></header><div class="ga-mv-controls"><button class="ga-mv-playpause${ui.gaMvPlaying ? ' playing' : ''}" data-action="ga-mv-playpause" aria-label="${ui.gaMvPlaying ? 'Pause' : 'Play'}"></button><div class="ga-mv-time"><span data-mv-at>${mvClock(at)}</span><i class="ga-mv-track"><b data-mv-bar style="width:${(at / total * 100).toFixed(2)}%"></b></i><span>${mvClock(total)}</span></div></div></div>`;
  }
  // status.xml: the 15 dp light_grey message between alert_error and Retry, centred.
  const mvStatus = (lang, message, error = false) => `<div class="ga-mv-status">${error ? '<img src="assets/ga-mv-alert_error.png" alt="">' : ''}<span>${e(T(lang, message))}</span>${error ? `<button class="ga-mv-retry" data-action="ga-mv-retry">${e(T(lang, 'Retry'))}</button>` : ''}</div>`;
  // list_status_item.xml's ProgressBar while Top Rentals is asked for again.
  const mvLoading = '<div class="ga-mv-status"><span class="ga-mv-spinner" role="progressbar"></span></div>';
  /* Manage offline rentals: My Rentals in offline mode with offline_footer.xml (#F0000000, 64 dp): Done, the storage
     indicator with "Make available offline" (ic_manage_pin) and "%s free" — the demo phone's 9.93 GB of 13.33 GB. The
     account has no rentals, so there is nothing to pin. */
  const mvFooter = lang => `<footer class="ga-mv-offline"><button type="button" data-action="ga-mv-offline-done">${e(T(lang, 'Movies: Done'))}</button><i></i><div class="ga-mv-storage"><span class="ga-mv-bar"><b style="width:25.5%"></b></span><span class="ga-mv-pinline"><span>${e(T(lang, 'Movies: Make available offline'))}</span><img src="assets/ga-mv-ic_manage_pin.png" alt=""></span><span class="ga-mv-free">${e(AndroidStrings.format(T(lang, 'Movies: %s free'), '9.93 GB'))}</span></div></footer>`;
  /* Settings (honeycomb SettingsActivity, general_prefs.xml): Streaming (on), Downloads (download_policy: "ask" until
     chosen, so nothing is ticked), Caption font size (Medium), Open source licenses (LicensesActivity over the APK's
     assets/licenses.html), Application version. Kept in data.gaMvPrefs. */
  const MV_LISTS = {download_policy: [['wifi', 'Movies: Download only on WiFi'], ['any', 'Movies: Download on any network']], subtitles_size: [['1', 'Movies: Small'], ['2', 'Movies: Medium'], ['3', 'Movies: Large'], ['4', 'Movies: Extra Large']]};
  const mvPref = (data, key) => ({warning_streaming_bandwidth: true, download_policy: 'ask', subtitles_size: '2', ...data.gaMvPrefs})[key];
  function mvSettings(ctx) {
    const {lang, data, ui} = ctx, t = key => T(lang, key);
    if (ui.gaSub === 'mv-licenses') return `<div class="app-view ga-app ga-movies"><header class="ga-bar ga-movies-bar"><button class="ga-home" data-action="back" aria-label="${e(t('Navigate up'))}"><img src="assets/play-movies.png" alt=""></button><b class="ga-mv-title">${e(t('Movies: Open source licenses'))}</b></header><iframe class="ga-mv-licenses" src="assets/ga-mv-licenses.html" title="${e(t('Movies: Open source licenses'))}"></iframe></div>`;
    const row = (title, summary, action, id = '', right = '') => `<button class="ga-mv-pref" ${action ? `data-action="${action}" data-id="${id}"` : 'disabled'}><span><b>${e(t(title))}</b><small>${e(summary)}</small></span>${right}</button>`;
    const on = !!mvPref(data, 'warning_streaming_bandwidth');
    const d = ui.gaMvDialog, list = d ? MV_LISTS[d] : null, current = d ? mvPref(data, d) : '';
    const dialog = list ? `<button type="button" class="mps-scrim" data-action="ga-mv-dialog-cancel" aria-label="${e(t('Movies: Cancel'))}"></button><div class="mps-dialog ga-mv-dialog" role="dialog"><h3>${e(t(d === 'download_policy' ? 'Movies: Downloads' : 'Movies: Caption font size'))}</h3><div class="mps-choices">${list.map(([v, label]) => `<button type="button" data-action="ga-mv-pick" data-id="${v}" role="radio" aria-checked="${v === current}"><span>${e(t(label))}</span><i class="mps-radio${v === current ? ' on' : ''}"></i></button>`).join('')}</div><div class="mps-buttons"><button type="button" data-action="ga-mv-dialog-cancel">${e(t('Movies: Cancel'))}</button></div></div>` : '';
    return `<div class="app-view ga-app ga-movies"><header class="ga-bar ga-movies-bar"><button class="ga-home" data-action="back" aria-label="${e(t('Navigate up'))}"><img src="assets/play-movies.png" alt=""></button><b class="ga-mv-title">${e(t('Movies: Settings title'))}</b></header><div class="ga-scroll ga-mv-prefs">`
      + row('Movies: Streaming', t('Movies: Warn me before streaming over a mobile network.'), 'ga-mv-toggle', 'warning_streaming_bandwidth', `<img class="holo-checkbox" src="assets/btn_check_${on ? 'on' : 'off'}_holo_dark.png" alt="">`)
      + row('Movies: Downloads', t('Movies: Specify network preferences for downloads.'), 'ga-mv-list', 'download_policy')
      + row('Movies: Caption font size', t('Movies: Sets the font size to use for on-screen caption text.'), 'ga-mv-list', 'subtitles_size')
      + row('Movies: Open source licenses', t('Movies: License details for open source software'), 'ga-mv-licenses')
      + row('Movies: Application version', '1.4.11', '') + `</div>${dialog}</div>`;
  }
  function movies(ctx) {
    const {ui, lang} = ctx, tab = ui.gaMoviesTab || 'rentals';
    if (ui.gaSub === 'mv-settings' || ui.gaSub === 'mv-licenses') return mvSettings(ctx);
    if (ui.gaSub === 'mv-watch') return mvWatch(ctx);
    const offline = !!ui.gaMvOffline;
    // The rentals, then (online) Top Rentals, which the simulator's Google Play never sends: the network error and Retry.
    const body = tab === 'rentals' && RENTALS.length ? `<div class="ga-mv-rentals">${rentalRows(ctx)}</div>${offline ? '' : `<h3 class="ga-mv-top">${e(T(lang, 'Movies: Top rentals'))}</h3>${ui.gaMvLoading ? mvLoading : mvStatus(lang, 'There was a problem with the network', true)}`}`
      : tab === 'rentals'
      ? `<h3 class="ga-mv-welcome">${e(T(lang, 'Welcome!'))}</h3><p class="ga-mv-intro">${e(T(lang, "Looks like you don't have any rentals. Touch the shop icon above to browse our full catalog, or select from our most popular rentals below."))}</p><hr class="ga-mv-rule">${ui.gaMvLoading ? mvLoading : mvStatus(lang, 'There was a problem with the network', true)}`
      : mvStatus(lang, "You don't have any personal videos");
    return `<div class="app-view ga-app ga-movies mps-dark"><header class="ga-bar ga-movies-bar"><button class="ga-home" data-action="home" aria-label="${e(T(lang, 'Play Movies'))}"><img src="assets/play-movies.png" alt=""></button><span class="ga-mv-fill"></span>${icon('ga-shop', T(lang, 'Movies: Shop'), 'ga-mv-ic_menu_shop_holo_dark')}${more()}</header><nav class="ga-mv-tabs">${[['rentals', 'My Rentals'], ['personal', 'Personal Videos']].map(([id, label]) => `<button class="${id === tab ? 'on' : ''}" data-action="ga-movies-tab" data-id="${id}">${e(T(lang, label))}</button>`).join('')}</nav><div class="ga-scroll ga-mv-page${tab === 'personal' ? ' ga-mv-empty' : ''}">${body}</div>${offline ? mvFooter(lang) : ''}${mvDialog(ctx)}</div>`;
  }

  // ---- Google Search 1.4.1 (Quick Search Box) ----
  /* The searchable items: every app of the image whose searchable has includeInGlobalSearch, named by its searchable
     activity's label (or the app's) with its searchSettingsDescription, on as default_source_suggest_uris has them
     (Messaging and Voice Search start off). Typing searches the items that are on and lists their suggestions under the
     query (suggestion.xml: the source's icon, text1 and text2); a touch opens the item in its app. SearchSettingsActivity
     shows them as searchable_item_preference.xml rows (the 48 dp icon, the title, the summary, the check box) under
     "Searchable items" (Theme.Holo). Voice Search keeps no history here; Play Movies offers the account's rentals. */
  const SOURCES = [
    ['apps', 'QSB Apps', 'Names of installed applications', true, 'assets/apps.png'],
    ['play-books', 'QSB Play Books', 'Books in your library', true, 'assets/play-books.png'],
    ['browser', 'QSB Browser', 'Bookmarks and web history', true, 'assets/browser.png'],
    ['people', 'QSB People', 'Names of your contacts', true, 'assets/people.png'],
    ['messaging', 'QSB Messaging', 'Text in your messages', false, 'assets/messaging.png'],
    ['play-music', 'QSB Play Music', 'Artists, albums, and tracks', true, 'assets/play-music.png'],
    ['play-movies', 'QSB Play Movies', 'Rented Movies', true, 'assets/play-movies.png'],
    ['voice-search', 'QSB Voice Search', 'Voice Search history', false, 'assets/ga-vs-ic_launcher_voicesearch.png']
  ];
  // GoogleSearchFragment's check boxes (Use Web History on, the others off) and the local Google domain that Search on
  // google.com replaces.
  const qsbPrefs = data => ({history: true, location: false, googleCom: false, ...(data.gaQsbPrefs || {})});
  const LOCAL_DOMAINS = {hu: 'www.google.hu', de: 'www.google.de', fr: 'www.google.fr', es: 'www.google.es'};
  const sourceOn = (data, id) => data.gaQsbSources?.[id] ?? SOURCES.find(x => x[0] === id)[3];
  const sources = lang => [...SOURCES].sort((a, b) => T(lang, a[1]).localeCompare(T(lang, b[1]), lang));
  // [action, id, text1, text2] per item, the words of the query each starting a word of the text.
  function suggestions(ctx, q) {
    const {data} = ctx, words = q.toLocaleLowerCase().split(/\s+/).filter(Boolean), hit = text => words.length && words.every(w => String(text).toLocaleLowerCase().split(/[^\p{L}\p{N}]+/u).some(t => t.startsWith(w)));
    const out = [];
    for (const [id, , , , icon] of sources(ctx.lang)) {
      if (!sourceOn(data, id)) continue;
      const add = rows => rows.slice(0, 3).forEach(r => out.push([r[0], r[1], r[2], r[3], r[4] || icon]));
      // An app's suggestion carries the app's own icon.
      if (id === 'apps') add((ctx.apps || []).filter(([, name]) => hit(name)).map(([app, name, src]) => ['ga-qsb-app', app, name, '', src]));
      if (id === 'play-books') add(BOOKS.filter(b => hit(`${b.title} ${b.author}`)).map(b => ['ga-qsb-book', b.id, b.title, b.author]));
      if (id === 'browser') add([...new Set([...(data.bookmarks || []), ...[...(data.browserHistory || [])].reverse()])].filter(u => !String(u).startsWith('search:') && hit(u)).map(u => ['ga-qsb-url', u, u, '']));
      if (id === 'people') add((data.contacts || []).filter(c => hit(c.name)).map(c => ['ga-qsb-contact', c.id, c.name, c.phone || '']));
      if (id === 'messaging') add((data.messages || []).filter(m => hit(m.body)).reverse().map(m => ['ga-qsb-thread', m.contact, data.contacts?.find(c => c.id === m.contact)?.name || '', m.body]));
      if (id === 'play-movies') add(RENTALS.filter(r => hit(r.title)).map(r => ['ga-qsb-movie', r.id, r.title, r.genres]));
      if (id === 'play-music') add((window.ICSMusic?.tracks || []).filter(t => hit(`${t.title} ${t.artist} ${t.album}`)).map(t => ['ga-qsb-music', t.title, t.title, `${t.artist} – ${t.album}`]));
    }
    return out;
  }
  const suggestionRows = (ctx, q) => suggestions(ctx, q).map(([action, id, one, two, icon]) => `<button class="ga-suggest ga-qsb-hit" data-action="${action}" data-id="${e(id)}"><img src="${icon}" alt=""><span><b>${e(one)}</b>${two ? `<small>${e(two)}</small>` : ''}</span></button>`).join('');
  function search(ctx) {
    const {lang, data, ui} = ctx, recent = data.gaSearches || ['nexus 4 release date', 'ice cream sandwich update', 'weather'];
    qsbCtx = ctx;
    /* SearchSettingsActivity ("Google Search settings", preferences_headers.xml): Searchable items and Google Search.
       GoogleSearchFragment (google_search_preferences.xml): the account (one here, so the ListPreference shows it), Use
       Web History (on by default; its summary names the account), Manage Web History (the account's history page),
       Clear on-device search history (OkCancelPreference over the recent queries), Use My Location and Search on
       google.com (off by default; the latter names the local domain while on), Terms of Service (tos_url) and Open
       Source Licenses (LicenseActivity over the APK's assets/licenses.txt). */
    if (ui.gaSub === 'settings') {
      const header = (id, title) => `<button class="ga-qsb-source ga-qsb-header" data-action="ga-qsb-page" data-id="${id}"><span><b>${e(title)}</b></span></button>`;
      return `<div class="app-view ga-app ga-search ga-qsb-prefs">${head('ga-qsb-bar', 'search', T(lang, 'QSB: Google Search settings'), '', true)}<div class="ga-scroll">${header('sources', T(lang, 'Searchable items'))}${header('google', T(lang, 'QSB: Google Search'))}</div></div>`;
    }
    if (ui.gaSub === 'licenses') return `<div class="app-view ga-app ga-search ga-qsb-prefs">${head('ga-qsb-bar', 'search', T(lang, 'QSB: Open Source Licenses'), '', true)}<iframe class="ga-mv-licenses" src="assets/ga-qsb-licenses.html" title="${e(T(lang, 'QSB: Open Source Licenses'))}"></iframe></div>`;
    if (ui.gaSub === 'google') {
      const p = qsbPrefs(data), acc = ctx.account, fmt = (key, ...args) => AndroidStrings.format(T(lang, key), ...args);
      const row = (action, title, summary = '', on) => `<button class="ga-qsb-source ga-qsb-row" data-action="${action}"${on === undefined ? '' : ` role="checkbox" aria-checked="${on}"`}><span><b>${e(title)}</b>${summary ? `<small>${e(summary)}</small>` : ''}</span>${on === undefined ? '' : `<i class="nwp-check${on ? ' on' : ''}"></i>`}</button>`;
      const local = LOCAL_DOMAINS[String(lang).slice(0, 2)] || 'www.google.com';
      const dialog = ui.gaQsbDialog === 'account'
        ? `<button type="button" class="mps-scrim" data-action="ga-qsb-dialog" data-id="" aria-label="${e(T(lang, 'Cancel'))}"></button><div class="mps-dialog ga-qsb-dialog" role="dialog" aria-label="${e(T(lang, 'QSB: Google Account'))}"><h3>${e(T(lang, 'QSB: Google Account'))}</h3><div class="mps-choices"><button type="button" data-action="ga-qsb-dialog" data-id="" role="radio" aria-checked="true"><span>${e(acc)}</span><i class="mps-radio on"></i></button></div><div class="mps-buttons"><button data-action="ga-qsb-dialog" data-id="">${e(T(lang, 'Cancel'))}</button></div></div>`
        : ui.gaQsbDialog === 'clear'
        ? `<button type="button" class="mps-scrim" data-action="ga-qsb-dialog" data-id="" aria-label="${e(T(lang, 'Cancel'))}"></button><div class="mps-dialog ga-qsb-dialog" role="dialog" aria-label="${e(T(lang, 'QSB: Clear on-device search history'))}"><h3>${e(T(lang, 'QSB: Clear on-device search history'))}</h3><p>${e(T(lang, 'QSB: clear prompt'))}</p><div class="mps-buttons"><button data-action="ga-qsb-dialog" data-id="">${e(T(lang, "QSB: Don't clear history"))}</button><button data-action="ga-qsb-clear">${e(T(lang, 'QSB: Clear history'))}</button></div></div>` : '';
      return `<div class="app-view ga-app ga-search ga-qsb-prefs mps-dark">${head('ga-qsb-bar', 'search', T(lang, 'QSB: Google Search'), '', true)}<div class="ga-scroll">${row('ga-qsb-account', T(lang, 'QSB: Google Account'), acc)}${row('ga-qsb-pref" data-id="history', T(lang, 'QSB: Use Web History'), fmt(p.history ? 'QSB: history on' : 'QSB: history off', acc), p.history)}${row('ga-qsb-manage', T(lang, 'QSB: Manage Web History'), fmt('QSB: manage summary', acc))}${row('ga-qsb-clear-ask', T(lang, 'QSB: Clear on-device search history'))}${row('ga-qsb-pref" data-id="location', T(lang, 'QSB: Use My Location'), T(lang, 'QSB: location summary'), p.location)}${row('ga-qsb-pref" data-id="googleCom', T(lang, 'QSB: Search on google.com'), p.googleCom && local !== 'www.google.com' ? fmt('QSB: google.com summary', local) : '', p.googleCom)}${row('ga-qsb-tos', T(lang, 'QSB: Terms of Service'))}${row('ga-qsb-licenses', T(lang, 'QSB: Open Source Licenses'))}</div>${dialog}</div>`;
    }
    if (ui.gaSub === 'sources') {
      const rows = sources(lang).map(([id, title, summary, , icon]) => { const on = sourceOn(data, id); return `<button class="ga-qsb-source" data-action="ga-qsb-source" data-id="${id}" role="checkbox" aria-checked="${on}"><img src="${icon}" alt=""><span><b>${e(T(lang, title))}</b><small>${e(T(lang, summary))}</small></span><i class="nwp-check${on ? ' on' : ''}"></i></button>`; }).join('');
      return `<div class="app-view ga-app ga-search ga-qsb-prefs">${head('ga-qsb-bar', 'search', T(lang, 'Searchable items'), '', true)}<p class="ga-qsb-note">${e(T(lang, 'Choose what to search on the phone'))}</p><div class="ga-scroll">${rows}</div></div>`;
    }
    const q = ui.gaQsbQ || '';
    return `<div class="app-view ga-app ga-search"><form class="ga-qsb" data-form="ga-search"><img src="assets/search.png" alt=""><input name="query" value="${e(q)}" autocomplete="off" placeholder="${e(T(lang, 'Google Search'))}" aria-label="${e(T(lang, 'Google Search'))}" data-ga-qsb><button type="submit" aria-label="Search"><img src="assets/ga-qsb-ic_search_normal.png" alt=""></button><button type="button" class="ga-qsb-menu" data-action="ga-menu" aria-label="${e(T(lang, 'QSB: Menu'))}"><img src="assets/ga-qsb-ic_overflow_normal.png" alt=""></button></form><div class="ga-scroll"><div class="ga-qsb-hits">${q ? suggestionRows(ctx, q) : ''}</div>${recent.map(r => `<button class="ga-suggest" data-action="ga-search-run" data-id="${e(r)}"><img src="assets/ga-qsb-ic_history_suggestion_normal.png" alt="">${e(r)}</button>`).join('')}</div></div>`;
  }
  // The suggestions follow the typed text.
  let qsbCtx = null;
  globalThis.document?.addEventListener('input', event => {
    if (!qsbCtx || qsbCtx.ui.view !== 'search' || !event.target.matches?.('[data-ga-qsb]')) return;
    qsbCtx.ui.gaQsbQ = event.target.value; const box = document.querySelector('#viewport .ga-qsb-hits'); if (box) box.innerHTML = event.target.value.trim() ? suggestionRows(qsbCtx, event.target.value.trim()) : '';
  });

  // ---- Voice Dialer (AOSP) ----
  function voiceDialer(ctx) {
    const {ui, lang} = ctx, failed = ui.gaVoice === 'failed';
    return `<div class="app-view ga-app ga-voice"><h2>${e(T(lang, 'Voice Dialer'))}</h2><button class="ga-voice-mic" data-action="ga-voice-listen" aria-label="${e(T(lang, 'Listening…'))}"><img src="assets/ga-vd-ic_vd_${failed ? 'retry' : 'mic_on'}.png" alt=""></button><p>${e(T(lang, failed ? 'No results, try again.' : 'Listening…'))}</p><div class="ga-voice-tip"><b>${e(T(lang, 'Did you know…'))}</b><span>“Call Alex Morgan”, “Dial 202-555-0148”, “Open Calendar”</span></div></div>`;
  }

  function render(app, ctx) {
    if (app === 'play-books') ytCtx = ctx;
    return ({'google-plus': gplus, talk, youtube, 'play-books': books, 'play-movies': movies, search, 'voice-dialer': voiceDialer}[app] || (() => ''))(ctx);
  }
  // ctx: {data, ui, lang, account, save, render, toast, openApp, browse(query), listen()}.
  function handle(action, id, ctx) {
    const {ui, data} = ctx;
    switch (action) {
      case 'ga-gp-open': if (['stream', 'photos', 'circles'].includes(id)) { ui.gaSub = id; ctx.render(); } else if (id === 'messenger') ctx.openApp('messenger'); else ctx.toast('This feature is not part of the simulator.'); break;
      case 'ga-stream': ui.gaStream = id; ctx.render(); break;
      case 'ga-gp-refresh': ui.gaGpRefreshing = true; ctx.render(); setTimeout(() => { ui.gaGpRefreshing = false; if (ui.view === 'google-plus') ctx.render(); }, 1200); break;
      case 'ga-plus': { const list = data.gaPlus || []; data.gaPlus = list.includes(id) ? list.filter(x => x !== id) : [...list, id]; ctx.save(); ctx.render(); break; }
      case 'ga-presence': ui.gaPresence = {Available: 'Busy', Busy: 'Invisible', Invisible: 'Available'}[ui.gaPresence || 'Available']; ctx.render(); break;
      case 'ga-tk-status': ui.gaSub = 'status'; ui.gaTkStatusDialog = ''; ctx.render(); break;
      case 'ga-tk-status-dialog': ui.gaTkStatusDialog = id || ''; ctx.render(); break;
      case 'ga-tk-presence-pick': ui.gaPresence = id; ui.gaTkStatusDialog = ''; ctx.render(); break;
      case 'ga-tk-recent-pick': if (id) data.talkStatus = id; else data.talkRecent = []; ui.gaTkStatusDialog = ''; ctx.save(); ctx.render(); break;
      // AvatarPicker: the Gallery's picker (GET_CONTENT) or the Camera's capture request, then back to the status.
      case 'ga-tk-avatar': {
        ui.gaTkStatusDialog = '';
        if (id === 'remove') { delete data.talkAvatar; ctx.save(); ctx.render(); break; }
        if (id === 'pick') { ctx.openApp('gallery'); ui.galleryPick = 'talk'; ui.galleryAlbum = ''; ui.sub = ''; ctx.render(); break; }
        const home = () => { ctx.openApp('talk', true); ui.gaSub = 'status'; ctx.render(); };
        ctx.openApp('camera'); ui.cameraMode = 'camera'; ui.icsPano = null;
        const intent = {type: 'image', taken: null, done() { data.talkAvatar = JSON.parse(JSON.stringify(intent.taken)); ui.camIntent = null; ctx.save(); home(); }, cancel() { ui.camIntent = null; home(); }};
        ui.camIntent = intent; ctx.render(); break;
      }
      case 'ga-talk-open': ui.gaChat = id; ui.gaSub = 'chat'; ctx.render(); break;
      case 'ga-talk-search': ui.gaSub = 'search'; ui.gaTalkQ = ''; ctx.render(); ctx.focus?.('.ga-tk-sv input'); break;
      case 'ga-talk-search-run': ui.gaTalkQ = id; ui.gaSub = 'results'; ctx.render(); break;
      case 'ga-talk-add': ui.gaSub = 'add'; ui.gaInvite = ''; ctx.render(); ctx.focus?.('.ga-tk-add-field'); break;
      case 'ga-talk-invite-from': ui.gaSub = 'add'; ui.gaInvite = id; ctx.render(); break;
      case 'ga-talk-add-cancel': ui.gaSub = ''; ctx.render(); break;
      case 'ga-menu': ui.overlay = 'ga-menu'; ctx.renderOverlay(); break;
      case 'ga-talk-end': case 'ga-talk-end-all': ctx.closeOverlay(); ui.gaSub = ''; ctx.render(); break;
      // Display options, Friend info, Add to chat and Talk settings.
      case 'ga-talk-display': ctx.closeOverlay(); ui.gaTkDialog = {kind: 'sort'}; ctx.render(); break;
      case 'ga-talk-sort-pick': data.talkSort = Number(id); ui.gaTkDialog = null; ctx.save(); ctx.render(); break;
      case 'ga-talk-info': ctx.closeOverlay(); ui.gaSub = 'info'; ctx.render(); break;
      case 'ga-talk-block': (data.talkBlocked ||= []).push(String(id)); ui.gaSub = ''; ctx.save(); ctx.render(); break;
      case 'ga-talk-remove': (data.talkRemoved ||= []).push(String(id)); ui.gaSub = ''; ctx.save(); ctx.render(); break;
      case 'ga-talk-unblock': data.talkBlocked = (data.talkBlocked || []).filter(x => String(x) !== String(id)); ctx.save(); ctx.render(); break;
      case 'ga-talk-add-to-chat': ctx.closeOverlay(); ui.gaTkDialog = {kind: 'invite'}; ctx.render(); break;
      case 'ga-talk-invite-pick': { const c = data.contacts.find(x => String(x.id) === String(id)), host = String(ui.gaChat); ui.gaTkDialog = null; if (!c) { ctx.render(); break; }
        const list = (data.talkGroups ||= {})[host] ||= []; data.talkChats ||= [];
        if (!list.includes(String(c.id))) { if (!list.length) data.talkChats.push({contact: host, system: 'group'}); list.push(String(c.id)); data.talkChats.push({contact: host, system: 'invited', name: talkName(data, c)}); }
        ctx.save(); ctx.render(); break; }
      case 'ga-talk-settings': ctx.closeOverlay(); ui.gaSub = 'settings'; ctx.render(); break;
      case 'ga-tks-check': { const r = TALK_PREFS().find(x => x[1] === id); (data.talkPrefs ||= {})[id] = !talkPref(data, id, r?.[4]); ctx.save(); ctx.render(); break; }
      case 'ga-tks-list': ui.gaTkDialog = {kind: 'list', key: id}; ctx.render(); break;
      case 'ga-tks-pick': (data.talkPrefs ||= {})[ui.gaTkDialog.key] = Number(id); ui.gaTkDialog = null; ctx.save(); ctx.render(); break;
      case 'ga-tks-ring': ui.gaTkDialog = {kind: 'ring', key: id}; ctx.render(); break;
      case 'ga-tks-ring-pick': (data.talkPrefs ||= {})[ui.gaTkDialog.key] = id; window.SystemSounds?.play('notifications', id); ui.gaTkDialog = null; ctx.save(); ctx.render(); break;
      case 'ga-tks-cancel': window.SystemSounds?.stop(); ui.gaTkDialog = null; ctx.render(); break;
      case 'ga-tks-blocked': ui.gaSub = 'blocked'; ctx.render(); break;
      case 'ga-tks-clear': data.talkSearches = []; ctx.save(); break;
      case 'ga-talk-clear': ctx.closeOverlay(); data.talkChats = (data.talkChats || []).filter(m => String(m.contact) !== String(ui.gaChat)); ctx.save(); ctx.render(); break;
      case 'ga-yt-tab': ui.gaYtTab = id; ctx.render(); break;
      // A watched video goes to the top of History.
      case 'ga-yt-watch': { ytGo(ui, 'watch', {gaVideo: id, gaYtWatchTab: 'info'}); ui.gaPaused = false; const s = ytStore(data); s.history = [id, ...s.history.filter(x => x !== id)].slice(0, 50); ctx.save(); ctx.render(); break; }
      case 'ga-yt-search': ctx.closeOverlay(); ytGo(ui, 'search', {gaYtQ: ''}); ctx.render(); ctx.focus?.('.ga-yt-sv input'); break;
      case 'ga-yt-search-run': ytRunSearch(ctx, id); break;
      case 'ga-yt-drop': ui.gaYtDrop = id && ui.gaYtDrop !== id ? id : ''; ctx.render(); break;
      case 'ga-yt-time': ui.gaYtTime = Number(id); ui.gaYtDrop = ''; ctx.render(); break;
      case 'ga-yt-privacy': if (ui.gaYtUp) ui.gaYtUp.privacy = Number(id); ui.gaYtDrop = ''; ctx.render(); break;
      case 'ga-yt-record': ctx.record(); break;
      // Add to: Watch later and Favorites refuse a video already in them; a playlist takes it again.
      case 'ga-yt-addto': ctx.closeOverlay(); ui.gaYtDialog = {kind: 'addto'}; ctx.render(); break;
      case 'ga-yt-addto-pick': {
        const s = ytStore(data), v = ui.gaVideo;
        if (id === 'new') { ui.gaYtDialog = {kind: 'newlist', video: v}; ctx.render(); ctx.focus?.('[data-ga-yt-newlist]'); break; }
        ui.gaYtDialog = null;
        if (id === 'later' || id === 'favorites') {
          const dup = s[id].includes(v); if (!dup) s[id].unshift(v);
          ctx.save(); ctx.render(); ctx.toast(T(ctx.lang, id === 'later' ? (dup ? 'Video is already in your Watch Later playlist.' : 'Video added to Watch Later playlist.') : (dup ? 'Video is already in your favorites.' : 'Video added to favorites.'))); break;
        }
        const pl = s.playlists.find(p => `pl:${p.id}` === id); if (pl) { pl.videos.push(v); ctx.save(); ctx.toast(AndroidStrings.format(T(ctx.lang, 'Video added to %1$s playlist.'), pl.name)); }
        ctx.render(); break;
      }
      case 'ga-yt-newlist': ctx.closeOverlay(); ui.gaYtDialog = {kind: 'newlist'}; ctx.render(); ctx.focus?.('[data-ga-yt-newlist]'); break;
      case 'ga-yt-newlist-ok': {
        const d = ui.gaYtDialog, name = document.querySelector('#viewport [data-ga-yt-newlist]')?.value.trim() || '', priv = !!document.querySelector('#viewport [data-ga-yt-private]')?.checked;
        ui.gaYtDialog = null; if (!name) { ctx.render(); break; }
        const s = ytStore(data), pl = {id: String(Date.now()), name: name.slice(0, 50), private: priv, videos: d?.video ? [d.video] : []}; s.playlists.push(pl); ctx.save(); ctx.render();
        ctx.toast(d?.video ? AndroidStrings.format(T(ctx.lang, 'Video added to %1$s playlist.'), pl.name) : T(ctx.lang, 'Playlist created.')); break;
      }
      case 'ga-yt-share': ui.gaYtDialog = {kind: 'share'}; ctx.render(); break;
      case 'ga-yt-share-to': { const v = ytVideo(ctx, ui.gaVideo); ui.gaYtDialog = null; if (v) ctx.share(id, AndroidStrings.format(T(ctx.lang, 'Watch "%1$s" on YouTube'), v.title), watchUrl(v)); break; }
      case 'ga-yt-copy': { ctx.closeOverlay(); const v = ytVideo(ctx, ui.gaVideo); if (v) navigator.clipboard?.writeText(watchUrl(v)).catch(() => {}); ctx.toast(T(ctx.lang, 'URL copied.')); break; }
      case 'ga-yt-channel': ytGo(ui, 'channel', {gaYtChannel: id, gaYtChTab: 'uploads'}); ctx.render(); break;
      case 'ga-yt-chtab': ui.gaYtChTab = id; ctx.render(); break;
      case 'ga-yt-subscribe': ctx.closeOverlay(); ui.gaYtDialog = {kind: 'subscribe'}; ctx.render(); break;
      case 'ga-yt-subscribe-pick': { const name = ui.gaYtChannel, all = id === '0'; ytStore(data).subs[name] = all ? 'activity' : 'uploads'; ui.gaYtDialog = null; ctx.save(); ctx.render(); ctx.toast(AndroidStrings.format(T(ctx.lang, all ? "Subscribed to %1$s's activity." : "Subscribed to %1$s's uploads."), name)); break; }
      case 'ga-yt-unsubscribe': ctx.closeOverlay(); delete ytStore(data).subs[ui.gaYtChannel]; ctx.save(); ctx.render(); ctx.toast(T(ctx.lang, 'Unsubscribed.')); break;
      case 'ga-yt-list': ytGo(ui, 'list', {gaYtList: id}); ctx.render(); break;
      case 'ga-yt-dialog-cancel': ui.gaYtDialog = null; ctx.render(); break;
      case 'ga-yt-policy-pick': ui.gaYtDialog.pick = Number(id); ctx.render(); break;
      case 'ga-yt-policy-ok': (data.gaYtPrefs ||= {}).upload_policy = ui.gaYtDialog?.pick ?? 0; ui.gaYtDialog = null; ctx.save(); ytUploadNow(ctx); break;
      // YouTube's Settings.
      case 'ga-yt-settings': ctx.closeOverlay(); ytGo(ui, 'settings', {gaYtPrefPage: ''}); ctx.render(); break;
      case 'ga-yts-page': ytGo(ui, 'settings', {gaYtPrefPage: id}); ctx.render(); break;
      case 'ga-yts-licenses': ytGo(ui, 'settings', {gaYtPrefPage: 'licenses'}); ctx.render(); break;
      case 'ga-yts-check': (data.gaYtPrefs ||= {})[id] = !ytPref(data, id, ytPrefRow(id)[4]); ctx.save(); ctx.render(); break;
      case 'ga-yts-list': ui.gaYtDialog = {kind: 'list', key: id}; ctx.render(); break;
      case 'ga-yts-pick': (data.gaYtPrefs ||= {})[ui.gaYtDialog.key] = Number(id); ui.gaYtDialog = null; ctx.save(); ctx.render(); break;
      case 'ga-yts-clear': ui.gaYtDialog = {kind: 'clear'}; ctx.render(); break;
      case 'ga-yts-clear-ok': ytStore(data).searches = []; ui.gaYtDialog = null; ctx.save(); ctx.render(); break;
      case 'ga-yt-wtab': ui.gaYtWatchTab = id; ctx.render(); break;
      case 'ga-yt-toggle': ui.gaPaused = !ui.gaPaused; ctx.render(); break;
      // A rating is final (the buttons turn ic_like_disabled / ic_dislike_disabled) and toasts rating_like / rating_dislike.
      case 'ga-yt-rate': {
        ctx.closeOverlay(); const v = ui.gaVideo || VIDEOS[0].id; if (ytRating(data, v)) break;
        (data.gaYtRatings ||= {})[v] = id; ctx.save(); ctx.render(); ctx.toast(T(ctx.lang, id === 'like' ? 'You like this video.' : 'You dislike this video.')); break;
      }
      case 'ga-yt-plus': { const v = ui.gaVideo || VIDEOS[0].id, list = data.gaYtPlus || []; data.gaYtPlus = list.includes(v) ? list.filter(x => x !== v) : [...list, v]; ctx.save(); ctx.render(); break; }
      case 'ga-book': if (ui.gaBkAloud && ui.gaBkAloud !== id) stopAloud(ui); data.gaBkLocal = [...new Set([...(data.gaBkLocal || []), id])]; ctx.save(); ui.gaBook = id; ui.gaSub = 'read'; ui.gaBkAbout = false; ctx.render(); break;
      case 'ga-book-turn': { const b = BOOKS.find(x => x.id === ui.gaBook) || BOOKS[0]; data.gaBookPages ||= {}; data.gaBookPages[b.id] = ((data.gaBookPages[b.id] || 0) + 1) % b.pages.length; ctx.save(); ctx.render(); break; }
      // Play Books 2.3.6's reader: the Contents popup (TableOfContentsActionItem) and Display options (ReaderSettingsFragment).
      case 'ga-bk-toc': ui.gaBkToc = !ui.gaBkToc; ui.gaBkOptions = false; ui.gaBkSpin = ''; ctx.render(); break;
      case 'ga-bk-chapter': data.gaBookPages ||= {}; data.gaBookPages[ui.gaBook || BOOKS[0].id] = Number(id) || 0; ui.gaBkToc = false; ctx.save(); ctx.render(); break;
      case 'ga-bk-options': ctx.closeOverlay(); ui.gaBkOptions = !ui.gaBkOptions; ui.gaBkToc = false; ui.gaBkSpin = ''; ctx.render(); break;
      case 'ga-bk-spin': ui.gaBkSpin = ui.gaBkSpin === id ? '' : id; ctx.render(); break;
      case 'ga-bk-pref': case 'ga-bk-step': {
        const [key, value] = String(id).split(':'), prefs = bookPrefs(data);
        data.gaBookPrefs = {...prefs, [key]: action === 'ga-bk-pref' ? value : stepPref(prefs, key, Number(value))}; ui.gaBkSpin = ''; ctx.save(); ctx.render(); break;
      }
      case 'ga-bk-auto': { const prefs = bookPrefs(data); data.gaBookPrefs = {...prefs, brightness: prefs.brightness < 0 ? Math.max(5, Math.round(data.settings?.brightness ?? 100)) : -1}; ctx.save(); ctx.render(); break; }
      case 'ga-bk-view': ctx.closeOverlay(); data.gaBkView = data.gaBkView === 'list' ? 'carousel' : 'list'; ctx.save(); ctx.render(); break;
      case 'ga-bk-at': ui.gaBkAt = Number(id); ctx.render(); break;
      case 'ga-bk-pin': (data.gaBkPinned ||= {})[id] = !data.gaBkPinned[id]; ctx.save(); ctx.render(); break;
      // The reader's overflow: About the book is the book's page in the Play Store (startAboutVolume); a touch on the
      // title toggles the About popup; Share sends the canonical URL with share_subject; Available offline pins it.
      case 'ga-bk-about': { const b = readingBook(ui); ctx.closeOverlay(); stopAloud(ui); ctx.play({page: 'detail', selected: b.store}); break; }
      case 'ga-bk-about-popup': ui.gaBkAbout = !ui.gaBkAbout; ui.gaBkToc = false; ctx.render(); break;
      case 'ga-bk-share': ctx.closeOverlay(); ui.gaBkDialog = 'share'; ctx.render(); break;
      case 'ga-bk-share-to': { const b = readingBook(ui); ui.gaBkDialog = ''; stopAloud(ui); ctx.share(id, AndroidStrings.format(BS(ctx.lang, 'Check out "%1$s"'), b.title), `http://books.google.com/books?id=${b.id}`); break; }
      case 'ga-bk-dialog-cancel': ui.gaBkDialog = ''; ctx.render(); break;
      // book_popup's items: About (the book's store page), Make available offline (pin it and show the offline panel),
      // and the two removals behind their questions.
      case 'ga-bk-popup-close': ui.gaBkPopup = null; ctx.render(); break;
      case 'ga-bk-popup-about': { const b = BOOKS.find(x => x.id === id); ui.gaBkPopup = null; if (b) ctx.play({page: 'detail', selected: b.store}); break; }
      case 'ga-bk-popup-offline': ui.gaBkPopup = null; data.gaBkPinned = {...(data.gaBkPinned || {}), [id]: true}; ui.gaBkOffline = true; ctx.save(); ctx.render(); break;
      case 'ga-bk-popup-remove': ui.gaBkPopup = {...ui.gaBkPopup, ask: 'library'}; ctx.render(); break;
      case 'ga-bk-popup-device': ui.gaBkPopup = {...ui.gaBkPopup, ask: 'device'}; ctx.render(); break;
      case 'ga-bk-remove-ok': {
        const p = ui.gaBkPopup; ui.gaBkPopup = null; if (!p) break;
        const pinned = {...(data.gaBkPinned || {})}; delete pinned[p.id]; data.gaBkPinned = pinned; data.gaBkLocal = (data.gaBkLocal || []).filter(x => x !== p.id);
        if (p.ask === 'library') { data.gaBkRemoved = [...new Set([...(data.gaBkRemoved || []), p.id])]; ui.gaBkAt = 0; }
        ctx.save(); ctx.render(); break;
      }
      case 'ga-bk-keep': { const b = readingBook(ui); ctx.closeOverlay(); (data.gaBkPinned ||= {})[b.id] = !data.gaBkPinned[b.id]; ctx.save(); ctx.render(); break; }
      case 'ga-bk-aloud': ctx.closeOverlay(); if (ui.gaBkAloud) stopAloud(ui); else { ui.gaBkAloud = readingBook(ui).id; speakPage(ctx); } ctx.render(); break;
      // The library: Search, Refresh (a forced sync: the status bar's sync icon), Make available offline.
      case 'ga-bk-find': { const b = readingBook(ui); ui.gaBkFind = {book: b.id, editing: true, q: '', from: Math.min((data.gaBookPages || {})[b.id] || 0, b.pages.length - 1)}; ctx.render(); ctx.focus?.('.ga-bk-sv input'); break; }
      case 'ga-bk-find-close': if (ui.gaBkFind?.hits) { ui.gaBkFind.editing = false; ui.gaBkFind.list = false; } else ui.gaBkFind = null; ctx.render(); break;
      case 'ga-bk-find-go': case 'ga-bk-find-step': {
        const f = ui.gaBkFind; if (!f?.hits?.length) break;
        f.at = action === 'ga-bk-find-go' ? Number(id) : Math.max(0, Math.min(f.hits.length - 1, f.at + Number(id)));
        f.list = false; f.editing = false; data.gaBookPages = {...(data.gaBookPages || {}), [f.book]: f.hits[f.at].page}; ctx.save(); ctx.render(); break;
      }
      case 'ga-bk-find-exit': ctx.closeOverlay(); if (ui.gaBkFind) ui.gaBkFind.ask = true; ctx.render(); break;
      case 'ga-bk-find-ask': if (ui.gaBkFind) ui.gaBkFind.ask = false; ctx.render(); break;
      case 'ga-bk-find-done': { const f = ui.gaBkFind; ui.gaBkFind = null; if (f && id === 'return') { data.gaBookPages = {...(data.gaBookPages || {}), [f.book]: f.from}; ctx.save(); } ctx.render(); break; }
      case 'ga-bk-search': ui.gaBkSearch = true; ui.gaBkQ = ''; ctx.render(); ctx.focus?.('.ga-bk-sv input'); break;
      case 'ga-bk-suggest': ui.gaBkSearch = false; ui.gaBkQ = ''; ui.gaBook = id; ui.gaSub = 'read'; ctx.render(); break;
      case 'ga-bk-search-online': { const query = ui.gaBkQ || ''; ui.gaBkSearch = false; ui.gaBkQ = ''; ctx.play({page: 'search', query}); break; }
      case 'ga-bk-refresh': ctx.closeOverlay(); ctx.sync(1500); break;
      case 'ga-bk-offline': ctx.closeOverlay(); ui.gaBkOffline = true; ui.gaBkOfflineStart = {...(data.gaBkPinned || {})}; ctx.render(); break;
      case 'ga-bk-offline-done': ui.gaBkOffline = false; ctx.render(); break;
      case 'ga-movies-tab': ui.gaMoviesTab = id; ctx.render(); break;
      case 'ga-mv-retry': ui.gaMvLoading = true; ctx.render(); setTimeout(() => { ui.gaMvLoading = false; if (ctx.view === 'play-movies') ctx.render(); }, 1500); break;
      case 'ga-mv-offline': ctx.closeOverlay(); ui.gaMvOffline = true; ui.gaMoviesTab = 'rentals'; ctx.render(); break;
      case 'ga-mv-offline-done': ui.gaMvOffline = false; ctx.render(); break;
      case 'ga-mv-popup': ui.gaMvAsk = {kind: 'popup', id}; ctx.render(); break;
      case 'ga-mv-ask-close': ui.gaMvAsk = null; ctx.render(); break;
      case 'ga-mv-pin': { const list = data.gaMvPinned || []; data.gaMvPinned = list.includes(id) ? list.filter(x => x !== id) : [...list, id]; ctx.save(); ctx.render(); break; }
      // Watch: a rental not begun asks first (its 24 hours start), one with a place to resume from offers it.
      case 'ga-mv-watch': { const r = rental(data, RENTALS.find(x => x.id === id) || RENTALS[0]); ui.gaMvAsk = !r.begun ? {kind: 'begin', id} : r.position > 0 ? {kind: 'resume', id} : null; if (!ui.gaMvAsk) mvPlay(ctx, id, 0); ctx.render(); break; }
      case 'ga-mv-play': { const [rid, at] = String(id).split('|'); ui.gaMvAsk = null; mvPlay(ctx, rid, Number(at) || 0); break; }
      case 'ga-mv-playpause': ui.gaMvPlaying = !ui.gaMvPlaying; ctx.render(); break;
      case 'ga-mv-bars': ui.gaMvBars = ui.gaMvBars === false; ctx.render(); break;
      case 'ga-mv-settings': ctx.closeOverlay(); ui.gaSub = 'mv-settings'; ctx.render(); break;
      case 'ga-mv-licenses': ui.gaSub = 'mv-licenses'; ctx.render(); break;
      case 'ga-mv-toggle': (data.gaMvPrefs ||= {})[id] = !mvPref(data, id); ctx.save(); ctx.render(); break;
      case 'ga-mv-list': ui.gaMvDialog = id; ctx.render(); break;
      case 'ga-mv-pick': (data.gaMvPrefs ||= {})[ui.gaMvDialog] = id; ui.gaMvDialog = null; ctx.save(); ctx.render(); break;
      case 'ga-mv-dialog-cancel': ui.gaMvDialog = null; ctx.render(); break;
      case 'ga-shop': ctx.openApp('play-store'); break;
      case 'ga-search-run': ctx.browse(id); break;
      // Google Search's searchable items and the suggestions they give.
      case 'ga-qsb-sources': ui.gaSub = 'sources'; ctx.render(); break;
      case 'ga-qsb-page': ui.overlay = ''; ctx.renderOverlay(); ui.gaSub = id; ui.gaQsbDialog = ''; ctx.render(); break;
      case 'ga-qsb-help': ui.overlay = ''; ctx.renderOverlay(); ctx.openUrl(`http://www.google.com/support/mobile/?hl=${String(ctx.lang).slice(0, 2)}`); break;
      case 'ga-qsb-pref': (data.gaQsbPrefs ||= {})[id] = !qsbPrefs(data)[id]; ctx.save(); ctx.render(); break;
      case 'ga-qsb-account': ui.gaQsbDialog = 'account'; ctx.render(); break;
      case 'ga-qsb-clear-ask': ui.gaQsbDialog = 'clear'; ctx.render(); break;
      case 'ga-qsb-dialog': ui.gaQsbDialog = id || ''; ctx.render(); break;
      case 'ga-qsb-clear': data.gaSearches = []; ui.gaQsbDialog = ''; ctx.save(); ctx.render(); break;
      case 'ga-qsb-manage': ctx.openUrl('https://www.google.com/history/edit'); break;
      case 'ga-qsb-tos': ctx.openUrl('http://m.google.com/tos'); break;
      case 'ga-qsb-licenses': ui.gaSub = 'licenses'; ctx.render(); break;
      case 'ga-qsb-source': (data.gaQsbSources ||= {})[id] = !sourceOn(data, id); ctx.save(); ctx.render(); break;
      case 'ga-qsb-app': ctx.openApp(id); break;
      case 'ga-qsb-book': ctx.openApp('play-books'); ui.gaBook = id; ui.gaSub = 'read'; ctx.render(); break;
      case 'ga-qsb-url': ctx.openUrl(id); break;
      case 'ga-qsb-contact': ctx.openContact(Number(id)); break;
      case 'ga-qsb-thread': ctx.openThread(String(id)); break;
      case 'ga-qsb-music': ctx.openApp('play-music'); break;
      case 'ga-qsb-movie': ctx.openApp('play-movies'); ui.gaMoviesTab = 'rentals'; ui.gaMvAsk = {kind: 'popup', id}; ctx.render(); break;
      case 'ga-voice-listen': ctx.listen(); break;
      case 'ga-unsupported': case 'ga-yts-web': ctx.closeOverlay(); ctx.toast('This feature is not part of the simulator.'); break;
      default: return false;
    }
    return true;
  }
  function submit(form, values, ctx) {
    const {ui, data} = ctx;
    if (form === 'ga-talk') {
      const body = String(values.get('body') || '').trim(); if (!body) return true;
      data.talkChats ||= []; data.talkChats.push({contact: ui.gaChat, body, mine: true});
      ctx.save(); ctx.render(); return true;
    }
    if (form === 'ga-yt-search') { const q = String(values.get('query') || '').trim(); if (q) ytRunSearch(ctx, q); return true; }
    // Books' SearchView: a query goes to the Play Store's book search (startSearch).
    // Search inside: the pages whose text holds the query, each with its passage.
    if (form === 'ga-bk-find') {
      const f = ui.gaBkFind, q = String(values.get('query') || '').trim(); if (!f || !q) return true;
      const b = BOOKS.find(x => x.id === f.book) || BOOKS[0], low = q.toLocaleLowerCase();
      f.q = q; f.editing = false; f.list = true; f.at = 0;
      f.hits = b.pages.map((text, page) => ({page, at: text.toLocaleLowerCase().indexOf(low), text})).filter(h => h.at >= 0).map(h => ({page: h.page, snippet: `${h.at > 30 ? '…' : ''}${h.text.slice(Math.max(0, h.at - 30), h.at + q.length + 50).replace(/\s+/g, ' ')}${h.at + q.length + 50 < h.text.length ? '…' : ''}`}));
      ctx.render(); return true;
    }
    if (form === 'ga-bk-search') { const q = String(values.get('query') || '').trim(); if (q) { ui.gaBkSearch = false; ui.gaBkQ = ''; ctx.play({page: 'search', query: q}); } return true; }
    // The Upload button asks for upload_policy first if it was never set.
    if (form === 'ga-yt-upload') { if (ytPref(data, 'upload_policy', -1) < 0) { ui.gaYtDialog = {kind: 'policy', pick: 0}; ctx.render(); } else ytUploadNow(ctx); return true; }
    if (form === 'ga-talk-search') { const q = String(values.get('query') || '').trim(); if (q) { ui.gaTalkQ = q; ui.gaSub = 'results'; ctx.render(); } return true; }
    if (form === 'ga-talk-invite') {
      const emails = String(values.get('email') || '').split(/[,;\s]+/).filter(Boolean).map(x => x.includes('@') ? x : `${x}@gmail.com`);
      if (!emails.length) return true;
      data.talkInvites = [...new Set([...(data.talkInvites || []), ...emails])]; ui.gaSub = ''; ctx.save(); ctx.render(); ctx.toast(T(ctx.lang, 'Invitation sent.')); return true;
    }
    if (form === 'ga-search') {
      const q = String(values.get('query') || '').trim(); if (!q) return true;
      data.gaSearches = [q, ...(data.gaSearches || []).filter(x => x !== q)].slice(0, 5); ctx.save(); ctx.browse(q); return true;
    }
    return false;
  }
  window.ICSGoogleApps = {APPS, render, handle, submit, menu, back, captured, books: {BOOKS, BOOK_PREFS, bookPrefs, stepPref, stopAloud}};
})();
