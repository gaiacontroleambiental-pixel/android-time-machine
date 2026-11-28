/* Android 4.4.4 (Nexus 5, KTU84P): the core. Logic only, nothing of a look (docs/plans/engine-migration.md, laid out
   like versions/2.1/ec-core.js):
   - the saved state (AndroidState, key android-time-machine-kk-v1) and the on-screen state (ui, never saved)
   - the screens: ui.view is the open screen ('home', 'lock', 'drawer', an app), ui.sub its page, ui.overlay a dialog,
     menu or panel
   - one click handler: data-action="name" goes to the modules (and the store apps' host), then to the core's own
     actions; the same for forms and typing
   - the shared pointer handling (drag and drop, page swipes, the shade pull, long presses), the modules' gestures in it
   - the keys: the navigation bar on the screen (Back, Home, Recent apps, the search swipe), the side keys: power (held:
     the power menu) and volume
   - the site controls around the phone: language, full screen, reset; the device clock
   Every screen is drawn by a kk- module that registers itself (KK is store-apps/legacy-host.js's host, which also carries
   the store apps):
     KK.register(id, {render(c), mount(c, root), back(c), backAlways(c), key(event, c), open(c, resume), clearData(c),
                      tick(c), action(name, el, event, c), submit(form, event, c), input(event, c), overlay(c),
                      gestureDown(event, c), gestureMove(event, dx, dy, c), gestureUp(event, dx, dy, c), gestureCancel(c),
                      second(now, c), init(c), api(c)})
   render to tick are the host's hooks for the screen in front (backAlways also runs with an overlay open). The others are
   the core's: action, submit, input and overlay are offered to every module in turn until one takes them (a case can be
   reached from the shade, a widget or another app), the gestures join the shared pointer handling (pointerStart), second
   runs with the device clock and init once when the core has started; api gives the module's functions to the core.
   The hooks return true when they handled the event. A module's context c is kkScope (the core's bindings by name) with
   the host's c.dialog(spec) and c.menu(items). */
(() => {
  'use strict';
  window.KK = window.StoreHost;

  function start() {
    // ---- The saved state and ui ----
    // (The saved state (AndroidState, key android-time-machine-kk-v1) and the on-screen state (ui, never saved))
    const STORE = 'android-time-machine-kk-v1';
    const localDate = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const defaultData = {
      // Launcher2 shows its clings on the first run; saved desktops from before count as dismissed.
      clings: LauncherClings.fresh(),
      wallpaper: 0,
      // Stock Nexus 5 (Google Now Launcher): one home pane right of Google Now with the Google folder and Play Store on
      // the bottom row; the dock holds Phone, Hangouts, all apps, Chrome and Camera. Revision 5 adds the DeskClock
      // digital clock across the top two rows (owner request: a clock on the home screen by default).
      layoutRevision: 6,
      homePages: [Array.from({length: 16}, (_, slot) => slot === 12 ? 'folder-google' : slot === 15 ? 'play-store' : null)],
      homeWidgets: [[{id: 'default-digital', type: 'digitalclock', x: 0, y: 0, width: 4, height: 2}]],
      folders: {'folder-google': {name: 'Google', items: ['gmail', 'google-plus', 'photos', 'maps', 'people', 'calendar', 'keep', 'drive', 'youtube', 'play-music', 'play-games']}},
      keepNotes: StockApps.DEFAULT_NOTES.map(note => ({...note})),
      dock: ['phone', 'hangouts', 'apps', 'chrome', 'camera'],
      settings: { wifi: true, wifiNetwork: 'AndroidAP', wifiNotify: true, bluetooth: false, bluetoothVisible: false, pairedDevice: '', airplane: false, nfc: true, androidBeam: true, wifiDirect: false, portableHotspot: false, dataEnabled: true, dataRoaming: false, developerUnlocked: false, silent: false, rotate: true, brightness: 68, autoSync: true, networkLocation: true, gps: false, visiblePasswords: false, unknownSources: false, backup: true, autoRestore: true, largeText: false, speakPasswords: false, usbDebug: false, stayAwake: false, mockLocations: false, showTouches: false },
      contacts: [
        { id: 1, name: 'Alex Morgan', phone: '202-555-0148', email: 'alex@example.com' },
        { id: 2, name: 'Sam Rivera', phone: '202-555-0192', email: 'sam@example.com' },
        { id: 3, name: 'Taylor Lee', phone: '202-555-0116', email: 'taylor@example.com' },
        { id: 4, name: 'Mom', phone: '202-555-0107', email: 'mom@example.com', favorite: true }
      ],
      // A used phone's call log: yesterday's call with Mom, then a missed call from Alex and the call back.
      callHistory: [
        { number: '202-555-0107', time: Date.now() - 26 * 3600000, duration: 754, connected: true, type: 'incoming' },
        { number: '202-555-0148', time: Date.now() - 3 * 3600000, duration: 0, connected: false, type: 'missed' },
        { number: '202-555-0148', time: Date.now() - 2.6 * 3600000, duration: 132, connected: true, type: 'outgoing' }
      ],
      demoCalls: 1,
      contactGroups: [{id:'friends',name:'Friends',members:[1,2,3]},{id:'family',name:'Family',members:[4]}],
      messages: [
        { id: 1, contact: 1, body: 'Hey! Are we still on for coffee tomorrow?', mine: false, time: '10:42' },
        { id: 2, contact: 1, body: 'Absolutely. See you at 11!', mine: true, time: '10:45' },
        { id: 3, contact: 4, body: 'Don’t forget to call this weekend ☺', mine: false, time: 'Yesterday' }
      ],
      // The Downloads root (DocumentsUI): what the demo phone downloaded, as 4.0.4 / 4.3 show it; a picture opens in
      // Photos, a PDF in the PDF chooser. A save made before 2026-11-23 whose Downloads is empty gets them once.
      downloads: [
        { name: 'beach-panorama.jpg', size: 1384448, time: Date.now() - 40 * 60000, photoId: 3 },
        { name: 'Nexus-5-guide.pdf', size: 3227648, time: Date.now() - 5 * 3600000, pdf: { name: 'Nexus-5-guide', title: 'Nexus 5 guide', lines: ['Welcome to Nexus 5.', 'Swipe left from the Home screen to see Google Now.', 'Say "OK Google" on the Home screen to search by voice.'], image: '' } },
        { name: 'Meetup-slides.pdf', size: 2480000, time: Date.now() - 3 * 86400000, pdf: { name: 'Meetup-slides', title: 'Meetup slides', lines: ['What’s new in KitKat', '• Immersive mode', '• Printing', '• Host card emulation'], image: '' } }
      ],
      demoDownloads: 1,
      photos: [
        { id: 1, name: 'Mountain afternoon', colors: ['#96c8d0', '#e8ad7a', '#364e59'] },
        { id: 2, name: 'City lights', colors: ['#223850', '#ce6979', '#101d32'] },
        { id: 3, name: 'By the sea', colors: ['#67aab6', '#f3d3a0', '#21617a'] },
        { id: 4, name: 'Sunset', colors: ['#d97475', '#f0bf74', '#4e486b'] }
      ],
      events: [{ id: 1, date: localDate(), title: 'Coffee with Alex', time: '11:00' }],
      alarms: [{ id: 1, time: '07:00', enabled: true }, { id: 2, time: '08:30', enabled: false }],
      bookmarks: ['www.google.com', 'www.android.com', 'en.wikipedia.org/wiki/Android'],
      browserHistory: ['www.google.com'],
      sentEmails: [],
      notifications: [
        { id: 1, title: 'Welcome to Android 4.4', detail: 'Your phone is ready to explore.' },
        { id: 2, title: 'New message from Alex', detail: 'See you at 11!' }
      ]
    };

    function clone(value) { return JSON.parse(JSON.stringify(value)); }
    // state.js reads the save: unreadable JSON is kept aside, a field of the wrong kind takes its default alone, and an
    // error in one of the upgrade steps below is reported by name while the others still run.
    function load() {
      return AndroidState.load(STORE, defaultData, saved => ({ ...clone(defaultData), ...saved, settings: { ...defaultData.settings, ...saved.settings } }), [
        ['demo downloads', (result, saved) => {
          if (saved.demoDownloads) return;
          if (!Array.isArray(saved.downloads) || !saved.downloads.length) result.downloads = clone(defaultData.downloads);
          result.demoDownloads = 1;
        }],
        // The demo's call log and starred Mom came on 2026-11-23: a save made before gets them once (a log the visitor
        // already has and a contact they starred or unstarred stay as they are).
        ['demo call log and starred Mom', (result, saved) => {
          if (saved.demoCalls) return;
          if (!Array.isArray(saved.callHistory) || !saved.callHistory.length) result.callHistory = clone(defaultData.callHistory);
          const mom = result.contacts?.find(person => person.id === 4 && person.phone === '202-555-0107');
          if (mom && !result.contacts.some(person => person.favorite)) mom.favorite = true;
          result.demoCalls = 1;
        }],
        ['clings of an older save', (result, saved) => {
          if (!saved.clings) result.clings = LauncherClings.dismissedAll();
        }],
        ['old third page shortcuts', (result, saved) => {
          if (JSON.stringify(result.homePages?.[2]) === JSON.stringify([null,null,null,null,null,null,null,null,'calendar','gallery','settings','music'])) result.homePages[2] = clone(defaultData.homePages[2]);
        }],
        ['pages of 12 cells to 16', (result, saved) => {
          result.homePages = result.homePages.map(page => page.length === 12 ? [null, null, null, null, ...page] : page);
        }],
        ['missing widget pages', (result, saved) => {
          if (!Array.isArray(saved.homeWidgets)) result.homeWidgets = clone(defaultData.homeWidgets);
        }],
        // Replace only the untouched old demo layout; preserve customized desktops.
        ['layout revision 2', (result, saved) => {
          if (!saved.layoutRevision) {
            const oldShortcuts = [['calendar','music',null,null],['camera','gallery','email',null],['camera',null,null,'google'],['email','camera','clock',null],['calculator','settings',null,null]].map(items => [...Array(12).fill(null), ...items]);
            const oldWidgets = ['digital','weather','analog','music','calendar'].map((type, i) => [{id: ['default-clock','default-weather','default-analog','default-music','default-calendar'][i], type, x: 1, y: 0}]);
            if (JSON.stringify(result.homePages) === JSON.stringify(oldShortcuts) && JSON.stringify(result.homeWidgets) === JSON.stringify(oldWidgets)) {
              result.homePages = clone(defaultData.homePages);
              result.homeWidgets = clone(defaultData.homeWidgets);
            } else result.homeWidgets.flat().forEach(widget => { widget.width = 2; widget.height = 2; });
            result.layoutRevision = 2;
          }
        }],
        // The KitKat scaffold started from the Jelly Bean desktop; switch it to the Launcher3 one.
        ['layout revision 3', (result, saved) => {
          if ((saved.layoutRevision || 0) < 3) { result.clings = clone(defaultData.clings); }
        }],
        // Revision 4 moves the desktop from the AOSP Launcher3 layout to the stock Nexus 5 one.
        ['layout revision 4', (result, saved) => {
          if ((saved.layoutRevision || 0) < 4) { result.homePages = clone(defaultData.homePages); result.homeWidgets = clone(defaultData.homeWidgets); result.dock = clone(defaultData.dock); result.folders = clone(defaultData.folders); result.layoutRevision = 4; }
        }],
        ['widget page for every page', (result, saved) => {
          while (result.homeWidgets.length < result.homePages.length) result.homeWidgets.push([]);
        }],
        ['no widget page without a page', (result, saved) => {
          result.homeWidgets.length = result.homePages.length;
        }],
        // Revision 5: the default clock goes on the first page only where its two rows are still empty.
        ['layout revision 5', (result, saved) => {
          if ((saved.layoutRevision || 0) < 5) {
            const page = result.homePages[0] || [], widgets = result.homeWidgets[0] || [];
            const free = page.slice(0, 8).every(slot => !slot) && !widgets.some(widget => (widget.y || 0) < 2);
            if (free && !widgets.some(widget => widget.type === 'digitalclock')) widgets.push(clone(defaultData.homeWidgets[0][0]));
            result.homeWidgets[0] = widgets; result.layoutRevision = 5;
          }
        }],
        // Revision 6: the Google folder gets GSMArena's launch contents unless it was edited.
        ['layout revision 6', (result, saved) => {
          if ((saved.layoutRevision || 0) < 6) {
            const folder = result.folders?.['folder-google'];
            if (folder && JSON.stringify(folder.items) === JSON.stringify(['gmail', 'play-movies', 'play-music', 'play-books', 'play-games', 'photos'])) folder.items = clone(defaultData.folders['folder-google'].items);
            result.layoutRevision = 6;
          }
        }],
        // Earlier photo frames were 2 × 2 and showed the first picture; keep their footprint.
        ['old photo frame size', (result, saved) => {
          result.homeWidgets.flat().forEach(widget => { if (widget?.type === 'photo' && !('source' in widget) && !widget.width) { widget.width = 2; widget.height = 2; } });
        }],
        // A reload during Gallery widget configuration leaves no completed choice.
        ['unfinished photo frame', (result, saved) => {
          result.homeWidgets = result.homeWidgets.map(page => Array.isArray(page) ? page.filter(widget => widget && !(widget.type === 'photo' && widget.source === null)) : []);
        }],
        ['custom wallpaper slot', (result, saved) => {
          if (result.wallpaper === 4 && result.customWallpaper) result.wallpaper = 11;
        }],
        // The AOSP Browser, Messaging and Music left the drawer: drop their shortcuts.
        ['apps no longer on the image', (result, saved) => {
          const gone = ['browser', 'messaging', 'music'], keep = id => !gone.includes(id);
          result.homePages = result.homePages.map(page => page.map(id => keep(id) ? id : null));
          result.dock = (result.dock || []).map(id => keep(id) ? id : null);
          Object.values(result.folders || {}).forEach(folder => { if (Array.isArray(folder.items)) folder.items = folder.items.filter(keep); });
        }],
        // Only Sun Beam is left of the live wallpapers offered before the picker followed the KTU84P image.
        ['live wallpapers of the image', (result, saved) => {
          if (result.liveWallpaper && result.liveWallpaper.id !== 'sunbeam') delete result.liveWallpaper; delete result.lwPrefs;
        }]
      ]);
    }
    let data = load();
    AndroidState.onProblem(problem => setTimeout(() => toast(i18n.t({unreadable: 'The saved data could not be read, so the phone started fresh. A copy of it was kept.', repaired: 'Some saved data was damaged and has been reset.', upgrade: 'Your saved data was kept, but part of it could not be updated.', unsaved: 'Changes can’t be saved: this browser’s storage is full or turned off.'}[problem.kind])), 1200));
    data.settings={...ICSSettingsDetail.defaults,...ICSSystemSettings.defaults,...JBDeveloperOptions.DEFAULTS,spellChecker:true,imeLatin:true,...data.settings};
    if(!data.sleepNever){data.sleepNever=true;if(data.settings.sleep===30)data.settings.sleep=-1;}
    ICSLockscreen.initialize(data);
    function save() { AndroidState.save(STORE, data); }
    const ui = {
      view: 'home', sub: '', page: 0, drawerTab: 'apps', drawerPage: 0, overlay: '', overview: false,
      selectedContact: 1, thread: 1, selectedPhoto: 1,
      dial: '', callNumber: '', aboutTaps: 0, buildTaps: 0, easterNyan: false, settingsRootScroll: 0,
      browserUrl: data.browserHistory.at(-1) || 'www.google.com', browserHistory: [...data.browserHistory], browserIndex: data.browserHistory.length - 1, browserTabs: [data.browserHistory.at(-1) || 'www.google.com'], browserTab: 0,
      calendarMode: ['Day','Week','Month','Agenda'].includes(data.calendarMode)?data.calendarMode:'Month', selectedDate: localDate(ICSSystemSettings.wallDate(data)),
      calc: '', calcFresh: false, calcPanel: 0, calcHistoryIndex: -1, phoneTab: 'dialpad',
      play: ICSPlayStore.initial(), playHistory: [],
      musicPlaying: false, musicTrack: 0, musicPosition: 0,
      emailId: 1, recent: [], recentSnapshots: {}, toastTimer: null, wifiTarget: '', bluetoothScanned: false
    };
    const emailData = [
      { id: 1, from: 'Android Team', subject: 'Welcome to Android', body: 'Your Nexus 5 is ready. Explore Android 4.4 KitKat, customize your home screen, and discover the little surprise hidden in Settings.', time: '9:41 AM' },
      { id: 2, from: 'Alex Morgan', subject: 'Photos from the weekend', body: 'I added a few pictures to our album. Take a look when you have a moment!', time: 'Yesterday' },
      { id: 3, from: 'Calendar', subject: 'Coffee with Alex', body: 'Reminder: Coffee with Alex at 11:00.', time: 'Yesterday' }
    ];
    const tracks = ICSMusic.tracks;
    data.mailbox=ICSEmail.restore(data.mailbox,emailData,data.sentEmails);
    data.gmailbox=GmailApp.restore(data.gmailbox);
    ui.music=ICSMusic.restore(data.music);
    ui.musicTrack=ui.music.track;
    ui.browserSession = ICSBrowserSession.restore(data.browserSession,data.browserHistory);
    // Chrome and the AOSP Browser keep separate tabs; ui.browserSession is the one of the browser in front.
    ui.browserOwner = 'browser'; ui.browserSessions = {};
    syncBrowserState();
    /* The Nexus 5 KTU84P app drawer: every launcher activity of the factory image that is enabled after setup. There is
       no AOSP Browser, Messaging or Music (Chrome, Hangouts with SMS and Play Music stand in), and Cloud Print's launcher
       alias is enabled by @bool/launcher_enabled, false from v19 on. */
    const apps = [
      ['phone', 'Phone', '☎', '#3dc484', '#217258'], ['people', 'People', '◉', '#efa96f', '#a45142'],
      ['camera', 'Camera', '▣', '#c8cbd0', '#6b7a87'], ['gallery', 'Gallery', '▧', '#e9b674', '#8d673c'],
      ['settings', 'Settings', '⚙', '#b7c5ce', '#53606f'], ['clock', 'Clock', '◷', '#71b7dc', '#3d6e8d'],
      ['calendar', 'Calendar', '31', '#7ec7e7', '#397c9e'], ['calculator', 'Calculator', '＋', '#7cb4bd', '#32727f'],
      ['email', 'Email', '✉', '#75b7df', '#326b9e'],
      ['play-store', 'Play Store', '▶', '#b5d26d', '#53732f'], ['downloads', 'Downloads', '⬇', '#8bc34a', '#33691e'],
      // Google apps of the stock Nexus 5 (Google Now Launcher build).
      ['hangouts', 'Hangouts', '❝', '#8bc34a', '#33691e'], ['chrome', 'Chrome', '◎', '#4285f4', '#db4437'], ['gmail', 'Gmail', '✉', '#ffffff', '#db4437'],
      ['photos', 'Photos', '✿', '#fbbc05', '#34a853'], ['play-books', 'Play Books', '▤', '#4285f4', '#1a73e8'], ['play-games', 'Play Games', '✚', '#8bc34a', '#558b2f'],
      ['play-movies', 'Play Movies & TV', '▶', '#e53935', '#b71c1c'], ['play-music', 'Play Music', '♫', '#ff9800', '#e65100'], ['google-settings', 'Google Settings', 'g', '#757575', '#424242'],
      // The rest of the stock Nexus 5 drawer (stock-apps.js), with icons drawn after their 2013 looks.
      ['google-plus', 'Google+', 'g+', '#dd4b39', '#b03a2e'], ['maps', 'Maps', '⌖', '#cfe6b8', '#4285f4'], ['keep', 'Keep', '✎', '#f7c600', '#d9a800'],
      ['drive', 'Drive', '△', '#0da960', '#4688f4'], ['youtube', 'YouTube', '▶', '#e62117', '#b31217'], ['earth', 'Earth', '◍', '#1f6fd1', '#0b2f73'],
      ['google-search', 'Google', 'g', '#4285f4', '#3367d6'], ['news-weather', 'News & Weather', '☼', '#4285f4', '#9e9e9e'], ['voice-search', 'Voice Search', '🎤', '#eeeeee', '#5f6368'],
      // kk-extra-apps.js: Play Newsstand 3.0.1, Quickoffice 6.3.1 and Wallet 2.0 as simple screens.
      ['newsstand', 'Play Newsstand', '▥', '#15a0c8', '#0f708c'], ['quickoffice', 'Quickoffice', '▤', '#ef851c', '#a75d14'], ['wallet', 'Wallet', '▣', '#33b5e5', '#0099cc']
    ];
    const GEL_ALIASES = {};
    const GEL_UNSIMULATED = [];
    // Play Music, Movies & TV, Books and Games (play-apps.js).
    const PLAY_APPS = ['play-music', 'play-movies', 'play-books', 'play-games'];
    const wifiNetworks = [
      { name: 'AndroidAP', security: 'WPA2', strength: 4 },
      { name: 'CoffeeShop', security: 'Open', strength: 3 },
      { name: 'Home Network', security: 'WPA2', strength: 4 },
      { name: 'Library Wi-Fi', security: 'Open', strength: 2 }
    ];
    /* Index 0 is the framework default_wallpaper from the hammerhead overlay (2160 x 1920); 1-8 are the Google Now
       Launcher's bundled wallpapers in the order of GoogleHome.apk's R.array.wallpapers (KTU84P, stored 1280 px tall);
       11 is a picked photo. */
    const wallpaperFiles = ['', 'wallpaper_15', 'wallpaper_16', 'wallpaper_17', 'wallpaper_19', 'wallpaper_20', 'wallpaper_22', 'wallpaper_50', 'wallpaper_51'];
    const wallpaperUrl = index => index === 0 || !wallpaperFiles[index] ? 'assets/kk-default_wallpaper.jpg' : `assets/gh-${wallpaperFiles[index]}.jpg`;
    const homePageCount = () => data.homePages.length - (ui.extraScreen ? 1 : 0);
    /* Workspace.wallpaperOffsetForCurrentScroll: a still wallpaper spans at least MIN_PARALLAX_PAGE_SPAN (3) page
       gaps, a live one exactly the pages there are; the extra empty screen added while dragging does not count. */
    function wallpaperOffset(page, live = !!liveWallpaper) {
      const pages = homePageCount(), span = live ? pages - 1 : Math.max(3, pages - 1);
      return span > 0 ? Math.max(0, Math.min(pages - 1, page)) / span : 0;
    }
    function setWallpaperPan(page, animate = true) {
      if (data.wallpaper === 11) return;
      screen.style.transition = animate ? 'background-position .35s cubic-bezier(.215,.61,.355,1)' : 'none';
      screen.style.backgroundPosition = `${(wallpaperOffset(page, false) * 100).toFixed(3)}% center`;
    }
    const widgetTypes = [
      { type: 'analog', name: 'Analog clock', app: 'clock', width: 2, height: 2 },
      { type: 'calendar', name: 'Calendar', app: 'calendar', width: 2, height: 3, resize: {minWidth: 2, minHeight: 2} },
      { type: 'digitalclock', name: 'Digital clock', app: 'clock', width: 3, height: 2, resize: {minWidth: 2, minHeight: 1} },
      // KTU84P has no AOSP Music; the music widget is Play Music's.
      { type: 'music', name: 'Google Play Music', app: 'play-music', width: 4, height: 1 },
      // Gallery2 asks for 180dp plus ICS default widget padding: 3 × 3 Launcher cells.
      { type: 'photo', name: 'Photo Gallery', app: 'gallery', width: 3, height: 3 },
      { type: 'power', name: 'Power control', app: 'settings', width: 4, height: 1 }
    ];
    const widgetSize = value => {
      const widget = typeof value === 'string' ? {type: value} : value;
      return {...(widgetTypes.find(item => item.type === widget.type) || {width: 2, height: 2}), ...widget};
    };
    const iconAssets = new Set(['phone', 'people', 'camera', 'gallery', 'settings', 'clock', 'calendar', 'calculator', 'email', 'apps', 'downloads', 'hangouts', 'chrome', 'gmail', 'photos', 'play-books', 'play-games', 'play-movies', 'play-music', 'google-settings', 'google-plus', 'maps', 'earth', 'google-search', 'keep', 'drive', 'youtube', 'news-weather', 'voice-search', 'newsstand', 'quickoffice', 'wallet']);
    const i18n = window.AndroidI18n;
    const appNames = Object.fromEntries(apps.map(app => [app[0], app[1]]));
    appNames.google = 'Google';
    /* The store apps that work (docs/plans/play-apps.md, store-apps/legacy-host.js): the store's installed ones join the
       launcher's apps (icon assets/<id>.png) while installed, open as StoreHost modules, and leave with their icons and
       data when uninstalled. */
    function storeAppsSync() {
      const want = (data.marketInstalled || []).map(id => StoreHost.runtime(id)).filter(Boolean);
      for (const id of want) if (!apps.some(a => a[0] === id)) { const m = StoreHost.module(id); apps.push([id, m.title, '', m.color || '#888', m.dark || '#444']); appNames[id] = m.title; iconAssets.add(id); }
      for (let i = apps.length - 1; i >= 0; i--) if (String(apps[i][0]).startsWith('store-') && !want.includes(apps[i][0])) { delete appNames[apps[i][0]]; apps.splice(i, 1); }
    }
    storeAppsSync();
    // ---- The context c and the module dispatch ----
    // (The context `c` the modules get (kkScope) and the module dispatch)
    /* kk-scope: what the kk-*.js modules use of the core, by name (each module lists them in its scope's `const {...} = c`
       line); getters, so a binding the core reassigns (data on a reset) stays current, and setters for the few the
       modules assign. store-apps/legacy-host.js hands it to them as `c`. */
    const kkScope = {
      get A11Y() { return A11Y; }, get HOLD_NAMES() { return HOLD_NAMES; }, get PLAY_APPS() { return PLAY_APPS; },
      get REPLIES() { return REPLIES; }, get addNotification() { return addNotification; },
      get addWidget() { return addWidget; }, get appIcon() { return appIcon; }, get appNames() { return appNames; },
      get appView() { return appView; }, get applyMagnification() { return applyMagnification; },
      get apps() { return apps; }, get calendarEdit() { return calendarEdit; },
      get cameraShoot() { return cameraShoot; }, get cancelPhotoWidget() { return cancelPhotoWidget; },
      get captureRecentView() { return captureRecentView; }, get carrierName() { return carrierName; },
      get clearAppData() { return clearAppData; }, get clingLayerRoot() { return clingLayerRoot; },
      get clock() { return clock; }, get clone() { return clone; }, get closeRecents() { return closeRecents; },
      get composeEmail() { return composeEmail; }, get connectivityRow() { return connectivityRow; },
      get connectivitySwitch() { return connectivitySwitch; }, get contact() { return contact; },
      get contactByPhone() { return contactByPhone; }, get data() { return data; },
      get deviceDate() { return deviceDate; }, get digitalClockWidget() { return digitalClockWidget; },
      get dp() { return dp; }, get drawerAppPages() { return drawerAppPages; },
      get drawerPageCount() { return drawerPageCount; }, get drawerRange() { return drawerRange; },
      get driveShareFile() { return driveShareFile; }, get driveShareText() { return driveShareText; },
      get earthContext() { return earthContext; }, get editPerson() { return editPerson; },
      get folderName() { return folderName; }, get fullDate() { return fullDate; },
      get galleryWallpaper() { return galleryWallpaper; }, get hangoutsTakePhoto() { return hangoutsTakePhoto; },
      get holdDelay() { return holdDelay; }, get home() { return home; },
      get homeLongPressTimer() { return homeLongPressTimer; }, get i18n() { return i18n; },
      get jbPlayContext() { return jbPlayContext; }, get keepAttach() { return keepAttach; },
      get keepCurrent() { return keepCurrent; }, get keepMoreContext() { return keepMoreContext; },
      get keyguardParts() { return keyguardParts; }, get label() { return label; },
      get launcherIcon() { return launcherIcon; }, get listenVoice() { return listenVoice; },
      get lockControls() { return lockControls; }, get lockRelease() { return lockRelease; },
      get lockScreen() { return lockScreen; }, get mailbox() { return mailbox; },
      get messageDraft() { return messageDraft; }, get messageHoldTimer() { return messageHoldTimer; },
      get musicActive() { return musicActive; }, get navRoot() { return navRoot; },
      get navigateBrowser() { return navigateBrowser; }, get nextAlarmLabel() { return nextAlarmLabel; },
      get officeFiles() { return officeFiles; }, get openApp() { return openApp; },
      get openMessageThread() { return openMessageThread; }, get overlayRoot() { return overlayRoot; },
      get pageMarker() { return pageMarker; }, get photosContext() { return photosContext; },
      get placeContactShortcut() { return placeContactShortcut; }, get placeShortcut() { return placeShortcut; },
      get plusContext() { return plusContext; }, get pointerStart() { return pointerStart; },
      get positionFolder() { return positionFolder; }, get powerOff() { return powerOff; },
      get prefRow() { return prefRow; }, get printContext() { return printContext; },
      get reducedMotion() { return reducedMotion; }, get removeTask() { return removeTask; },
      get render() { return render; }, get renderDream() { return renderDream; },
      get renderOverlay() { return renderOverlay; }, get renderStatus() { return renderStatus; },
      get renderStockApp() { return renderStockApp; }, get resetSimulator() { return resetSimulator; },
      get row() { return row; }, get safe() { return safe; }, get save() { return save; },
      get saveBrowserState() { return saveBrowserState; }, get saveKeepNote() { return saveKeepNote; },
      get saveMusic() { return saveMusic; }, get screen() { return screen; },
      get scrollMessages() { return scrollMessages; }, get setHomePage() { return setHomePage; },
      get shareVcard() { return shareVcard; }, get snapResting() { return snapResting; },
      get startPhoneCall() { return startPhoneCall; }, get statusRoot() { return statusRoot; },
      get storeAppsSync() { return storeAppsSync; }, get storeContext() { return storeContext; },
      get storeInstalled() { return storeInstalled; }, get storeUninstall() { return storeUninstall; },
      get suppressClickUntil() { return suppressClickUntil; },
      get suppressReleaseClick() { return suppressReleaseClick; }, get syncClings() { return syncClings; },
      get toast() { return toast; }, get today() { return today; }, get toggleRow() { return toggleRow; },
      get tracks() { return tracks; }, get ui() { return ui; }, get viewport() { return viewport; },
      get volumeLayer() { return volumeLayer; }, get wallpaperFiles() { return wallpaperFiles; },
      get widgetArt() { return widgetArt; }, get widgetSize() { return widgetSize; },
      get widgetTypes() { return widgetTypes; }, get wifiNetworks() { return wifiNetworks; },
      get wirelessCheckRow() { return wirelessCheckRow; }, get wirelessRow() { return wirelessRow; },
      set homeLongPressTimer(value) { homeLongPressTimer = value; },
      set messageHoldTimer(value) { messageHoldTimer = value; }, set pointerStart(value) { pointerStart = value; },
      set suppressClickUntil(value) { suppressClickUntil = value; }, get lang() { return i18n.language; },
      get locale() { return i18n.locale(); }, t: key => i18n.t(key),
      notify: (title, text) => addNotification(title, text),
      // For kk-launcher.js's launcherApi.
      get dragState() { return dragState; }, get liveLayer() { return liveLayer; },
      get liveOffsetTween() { return liveOffsetTween; }, get liveWallpaper() { return liveWallpaper; },
      get setWallpaperPan() { return setWallpaperPan; }, get wallpaperOffset() { return wallpaperOffset; },
      get widgetFits() { return widgetFits; }, set data(value) { data = value; },
      set dragState(value) { dragState = value; }, set liveOffsetTween(value) { liveOffsetTween = value; },
      set liveWallpaper(value) { liveWallpaper = value; },
      // For kk-keyguard.js's keyguardApi.
      get lockWave() { return lockWave; },
      // For kk-chrome.js's browserApi.
      get syncBrowserState() { return syncBrowserState; },
      // For kk-hangouts.js's hangoutsApi.
      get cameraIntent() { return cameraIntent; }
    };
    function storeContext() { return StoreHost.context(kkScope); }
    /* The kk-*.js modules (docs/plans/engine-migration.md, kk-core.js): besides the view hooks StoreHost calls (render,
       mount, back, key, open, clearData, tick), the core offers every module (not the store-<id> apps) the click, submit
       and input events and the
       overlay to draw, in the order the page loads them, until one takes it; init runs once when the core has started. */
    const kkModules = () => KK.ids().filter(id => !id.startsWith('store-')).map(id => KK.module(id)).filter((m, i, list) => list.indexOf(m) === i);
    function kkOffer(hook, ...args) { for (const m of kkModules()) if (m[hook] && m[hook](...args) !== false) return true; return false; }
    function kkEach(hook, ...args) { for (const m of kkModules()) m[hook]?.(...args); }
    // Installed from the store: the app joins the launcher and, with the store's shortcut setting on, the home screen.
    function storeInstalled(id) { const r = StoreHost.runtime(id); if (!r) return; storeAppsSync(); if (jbPlayContext().prefs.shortcuts) placeShortcut(r, appNames[r]); }
    // Uninstalled (the store or Settings › Apps): the app, its icons and its data go.
    function storeUninstall(id) {
      data.marketInstalled = (data.marketInstalled || []).filter(x => x !== id);
      const r = StoreHost.runtime(id); if (!r) return;
      StoreHost.module(r).clearData?.(storeContext());
      data.homePages = data.homePages.map(page => page.map(x => x === r ? null : x));
      if (Array.isArray(data.dock)) data.dock = data.dock.map(x => x === r ? null : x);
      for (const f of Object.values(data.folders || {})) if (Array.isArray(f.items)) f.items = f.items.filter(x => x !== r);
      ui.recent = (ui.recent || []).filter(x => x !== r);
      if (ui.view === r) { ui.view = 'home'; ui.sub = ''; }
      storeAppsSync();
    }
    StoreHost.provide(storeContext);
    ICSLauncherFolders.initialize(data,apps.map(app=>app[0]));
    const screen = document.querySelector('#screen');
    // dp → CSS px now: the display is 360 dp wide (the desktop frame's width, the whole width on a phone).
    const dp = n => n * screen.clientWidth / 360;
    const viewport = document.querySelector('#viewport');
    const statusRoot = document.querySelector('#status-bar');
    const navRoot = document.querySelector('#nav-bar');
    const overlayRoot = document.querySelector('#overlay-root');
    // The wallpaper window: a live wallpaper draws here, behind the status bar, the launcher and the keyguard.
    const liveLayer = document.createElement('div'); liveLayer.id = 'live-wallpaper'; liveLayer.hidden = true; screen.prepend(liveLayer);
    let liveWallpaper = null, liveOffsetTween = 0;
    const safe = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
    const deviceDate = () => ICSSystemSettings.wallDate(data);
    const today = () => localDate(deviceDate());
    const clock = () => deviceDate().toLocaleTimeString(i18n.locale(), { hour: 'numeric', minute: '2-digit', hour12: !data.settings.hour24 });
    const fullDate = () => deviceDate().toLocaleDateString(i18n.locale(), { weekday: 'long', month: 'long', day: 'numeric' });
    const shadeDate = () => deviceDate().toLocaleDateString(i18n.locale(), { weekday: 'short', month: 'short', day: 'numeric' });
    const contact = id => data.contacts.find(item => item.id === Number(id));
    const webShortcut = id => String(id).startsWith('web:') ? (data.webShortcuts || []).find(w => String(w.id) === String(id).slice(4)) || {title: ''} : null;
    const appIcon = id => {
      if (webShortcut(id)) return '<span class="app-icon"><img src="assets/c32-app_shortcut_icon.png" alt=""></span>';
      const person = contactShortcut(id);
      if (person) return `<span class="app-icon contact-shortcut-icon">${window.KKDialer ? KKDialer.letterTile(person, 'contact-shortcut-tile') : ''}</span>`;
      if (id === 'play-store') return '<span class="app-icon"><img src="assets/play-store.svg?v=2" alt=""></span>';
      if (id === 'apps') return '<span class="app-icon"><img src="assets/l3-ic_allapps.png" alt=""></span>';
      const folder=ICSLauncherFolders.folder(data,id);
      if(folder)return `<span class="app-icon launcher-folder-icon">${folder.items.slice(0,3).map(app=>`<span class="folder-preview-item">${appIcon(app)}</span>`).join('')}</span>`;
      const item = apps.find(app => app[0] === id);
      if (!item) return '';
      return iconAssets.has(id)
        ? `<span class="app-icon"><img src="assets/${id}.png" alt=""></span>`
        : `<span class="app-icon fallback" style="--icon-light:${item[3]};--icon-dark:${item[4]}">${item[2]}</span>`;
    };
    const folderName=id=>ICSLauncherFolders.folder(data,id)?.name||i18n.t('Unnamed folder');
    /* Contacts' Place on Home screen: an INSTALL_SHORTCUT whose shortcut opens the contact (QuickContact), its photo or
       the image's contact picture as the icon, the name as the label. Launcher3's InstallShortcutReceiver adds it on the first free cell from the second screen on (startSearchPageIndex), a new screen when all are full; the toast names it (shortcut_installed). */
    const contactShortcut = id => String(id).startsWith('contact:') ? data.contacts.find(p => p.id === Number(String(id).slice(8))) || {name: ''} : null;
    const VCARD = key => { const row = window.StockStrings?.vcard?.[key]; return row ? AndroidStrings.pick(row, i18n.language, key) : key; };
    function placeContactShortcut(person) { if (person) placeShortcut(`contact:${person.id}`, person.name); }
    function placeShortcut(key, label) {
      const free = page => (data.homePages[page] || []).findIndex((id, index) => !id && !(data.homeWidgets[page] || []).some(w => { const s = widgetSize(w); return index % 4 >= w.x && index % 4 < w.x + s.width && Math.floor(index / 4) >= w.y && Math.floor(index / 4) < w.y + s.height; }));
      const count = homePageCount ? homePageCount() : data.homePages.length;
      const order = Array.from({length: Math.max(0, count - 1)}, (_, i) => i + 1);
      let page = order.find(i => free(i) >= 0);
      if (page === undefined) { data.homePages.splice(count, 0, Array(16).fill(null)); data.homeWidgets.splice(count, 0, []); page = count; }
      data.homePages[page][free(page)] = key; save();
      toast(AndroidStrings.format(VCARD('Shortcut "%s" created.'), label));
    }
    const launcherIcon = id => webShortcut(id) ? `<button class="launcher-icon" data-action="open-web-shortcut" data-id="${safe(String(id).slice(4))}" aria-label="${safe(webShortcut(id).title)}" data-no-translate>${appIcon(id)}<span>${safe(webShortcut(id).title)}</span></button>` : contactShortcut(id) ? `<button class="launcher-icon contact-shortcut" data-action="open-contact" data-id="${safe(String(id).slice(8))}" aria-label="${safe(contactShortcut(id).name)}" data-no-translate>${appIcon(id)}<span>${safe(contactShortcut(id).name)}</span></button>` : ICSLauncherFolders.folder(data,id)
      ? `<button class="launcher-icon" data-action="folder-open" data-folder-id="${safe(id)}" aria-label="${safe(folderName(id))}" data-no-translate>${appIcon(id)}<span>${safe(folderName(id))}</span></button>`
      : `<button class="launcher-icon" data-action="${id==='apps'?'drawer':'open-app'}" ${id==='apps'?'':`data-app="${id}"`} aria-label="${safe(appNames[id]||'Apps')}">${appIcon(id)}<span>${safe(appNames[id]||'Apps')}</span></button>`;
    const actionbar = (title, right = '') => `<div class="actionbar"><button class="up" data-action="${ui.view === 'settings' && !ui.sub ? 'noop' : 'back'}" aria-label="${ui.view === 'settings' && !ui.sub ? 'Settings' : 'Back'}">${ui.view === 'settings' ? `${ui.sub ? '<img class="up-chevron" src="assets/ic_ab_back_holo_dark.png" alt="">' : ''}<img class="settings-header-icon" src="assets/settings.png" alt="">` : '‹'}</button><h2>${safe(title)}</h2>${right}</div>`;
    const content = (inner, theme = '') => `<div class="app-content ${theme}">${inner}</div>`;
    const appView = (title, inner, theme = '', right = '') => `<div class="app-view ${ui.view === 'settings' ? `settings-app ${!ui.sub ? 'settings-main' : ''}` : ''}">${actionbar(title, right)}${content(inner, ui.view === 'settings' ? `settings-dark ${theme}` : theme)}</div>`;
    const settingIcon = (id, fallback) => ui.view === 'settings' && ['wireless','bluetooth','data','sound','display','storage','battery','apps','language','date','about','sync','location','security','backup','accessibility','development','nfc-payment','print'].includes(id) ? `<img src="assets/setting-${id}.png${id === 'bluetooth' ? '?v=2' : ''}" alt="">` : fallback;
    const row = (title, subtitle, action, id, icon = '') => `<button class="settings-row" data-action="${action}" data-id="${safe(id)}"><span class="row-icon">${icon === null ? '' : settingIcon(id, icon)}</span><span class="row-copy">${safe(title)}${subtitle ? `<small>${safe(subtitle)}</small>` : ''}</span><span class="chevron">›</span></button>`;
    const toggleRow = (title, subtitle, key) => wirelessCheckRow(title, subtitle, key);
    const connectivitySwitch = (key, title, inHeader = false) => `<button class="holo-switch ${data.settings[key] ? 'on' : ''} ${inHeader ? 'settings-action-switch' : ''}" data-action="toggle-setting" data-id="${key}" role="switch" aria-label="${safe(title)}" aria-checked="${data.settings[key]}"><span class="switch-label" aria-hidden="true">${data.settings[key] ? 'ON' : 'OFF'}</span></button>`;
    const connectivityRow = (title, key) => `<div class="settings-row connectivity-row"><button class="connectivity-open" data-action="settings-sub" data-id="${key}"><span class="row-icon">${settingIcon(key === 'wifi' ? 'wireless' : key, '')}</span><span class="row-copy">${safe(title)}</span></button>${connectivitySwitch(key, title)}</div>`;
    const wirelessRow = (title, subtitle, id) => `<button class="settings-row wireless-row" data-action="settings-sub" data-id="${id}"><span class="row-copy">${safe(title)}${subtitle ? `<small>${safe(subtitle)}</small>` : ''}</span></button>`;
    const wirelessCheckRow = (title, subtitle, key) => `<button class="settings-row wireless-row" data-action="toggle-setting" data-id="${key}" role="checkbox" aria-checked="${data.settings[key]}"><span class="row-copy">${safe(title)}${subtitle ? `<small>${safe(subtitle)}</small>` : ''}</span><img class="holo-checkbox" src="assets/btn_check_${data.settings[key] ? 'on' : 'off'}_holo_dark.png" alt=""></button>`;
    const label = text => `<div class="section-label">${safe(text)}</div>`;
    // Plain 4.3 preference rows (no icon or chevron); rows without their own screen explain that in a toast.
    // Accessibility texts from the image's Settings (stock-strings.js).
    const A11Y = key => { const row = window.StockStrings?.a11y?.[key]; return row ? AndroidStrings.pick(row, i18n.language, key) : i18n.t(key); };
    // Touch & hold delay: Settings' long_press_timeout_selector values (500 / 1000 / 1500 ms); the simulator's own
    // long-press timers stretch by the same amount.
    const HOLD = [500, 1000, 1500], HOLD_NAMES = ['Short', 'Medium', 'Long'];
    const holdDelay = ms => ms + (HOLD[data.settings.longPressTimeout || 0] - 500);
    const prefRow = (title, summary, action = 'dev-info', id = '') => `<button class="settings-row wireless-row" data-action="${action}" data-id="${safe(id || title)}"><span class="row-copy">${safe(i18n.t(title))}${summary ? `<small>${safe(i18n.t(summary))}</small>` : ''}</span></button>`;
    const carrierName = () => data.settings.airplane ? i18n.t('No service.') : safe(data.settings.networkOperator||'Telekom');
    let lastActivity=Date.now();
    for(const name of ['pointerdown','keydown','input','wheel'])document.addEventListener(name,()=>{lastActivity=Date.now();},{passive:true,capture:true});
    const lockControls=ICSLockscreen.controller({getData:()=>data,getUI:()=>ui,t:key=>i18n.t(key),save,render,clock,date:fullDate,carrier:()=>data.settings.airplane?i18n.t('No service.'):data.settings.networkOperator||'Telekom',toast,unlock:()=>{ui.locked=false;ui.sleeping=false;const pending=ui.kgPending;ui.kgPending=null;ui.kgBouncing=false;ui.kgUp=true;home(false);if(pending)afterKeyguardDismiss(pending);},
      // Android 4.3 security views (KeyguardPatternView/PINView/PasswordView) inside the SlidingChallengeLayout.
      look:{wrong:kind=>JBKeyguard.WRONG[kind],clearMs:JBKeyguard.S.clear,message:({state,remaining})=>JBKeyguard.securityMessage({error:state.error,errorAt:state.errorAt,remaining,owner:data.settings.showOwner?data.settings.ownerInfo:''},key=>i18n.t(key)),renderLock:api=>renderSecureKeyguard(api)}});
    ui.locked=ICSLockscreen.secure(data);if(ui.locked)ui.view='lock';lockControls.lock();lockControls.bind(screen);
    const statusBarHeight = () => statusRoot.offsetHeight || 22.65;
    // Launcher3 and the keyguard draw under translucent system bars; apps get opaque ones.
    // ---- Drawing: render and renderOverlay ----
    // (The system bars)
    function updateBarMode() {
      screen.classList.toggle('kk-translucent', ['home', 'lock', 'drawer'].includes(ui.view) && !ui.sleeping);
      // PlatLogoActivity is fullscreen; the Dessert Case hides both bars (immersive sticky).
      const egg = ui.view === 'settings' && ['easter', 'dessert'].includes(ui.sub);
      // Theme.WallpaperPicker is fullscreen as well.
      screen.classList.toggle('kk-hide-status', egg || ui.view === 'wallpaper-picker');
      screen.classList.toggle('kk-immersive', egg && ui.sub === 'dessert');
      if (!egg) screen.classList.remove('kk-bars-peek');
    }

    function renderStatus() {
      updateBarMode();
      statusRoot.innerHTML = StoreHost.render('statusbar', storeContext());
      i18n.translateDOM(statusRoot);
    }
    function renderNav() {
      navRoot.innerHTML = `<button class="nav-key nav-back" data-action="back" aria-label="Back"><img src="assets/kk-ic_sysbar_back.png" alt=""></button><button class="nav-key nav-home" data-action="home" aria-label="Home screen"><img src="assets/kk-ic_sysbar_home.png" alt=""></button><button class="nav-key nav-recent" data-action="recent" aria-label="Recent apps"><img src="assets/kk-ic_sysbar_recent.png" alt=""></button>`;
      if(ui.locked)navRoot.querySelectorAll('.nav-home,.nav-recent').forEach(button=>{button.disabled=true;button.setAttribute('aria-hidden','true');});
    }
    // Window transitions: the outgoing view is kept in a temporary layer while both animate.
    let lastScene = null, pendingNav = '', activeTransition = null, launchFrom = null;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const animationScale = name => { const value = Number(data.settings[name === 'unlock' ? 'windowScale' : 'transitionScale']); return name.startsWith('drawer-') ? 1 : Number.isFinite(value) ? value : 1; };
    function endTransition() {
      if (!activeTransition) return;
      clearTimeout(activeTransition.timer);
      activeTransition.layers.forEach(layer => layer.remove());
      activeTransition.animations.forEach(animation => animation.cancel());
      screen.classList.remove('transitioning');
      activeTransition = null;
    }
    function startTransition(name, outgoing, incoming, override = null) {
      endTransition();
      const spec = override || ICSTransitions.specs[name], factor = animationScale(name);
      if (!spec || !factor || reducedMotion?.matches || document.hidden) return;
      const box = {top: viewport.offsetTop, left: viewport.offsetLeft, width: viewport.offsetWidth, height: viewport.offsetHeight};
      const layer = (className, child) => { const node = document.createElement('div'); node.className = `transition-layer ${className}`; node.setAttribute('aria-hidden', 'true'); node.inert = true; Object.assign(node.style, {top: `${box.top}px`, left: `${box.left}px`, width: `${box.width}px`, height: `${box.height}px`}); if (child) node.append(child); screen.insertBefore(node, overlayRoot); return node; };
      const layers = [];
      if (spec.black) layers.push(layer('transition-backdrop'));
      if (outgoing) layers.push(layer(spec.exit.top ? 'transition-over' : 'transition-under', outgoing));
      screen.classList.add('transitioning');
      const animations = [...ICSTransitions.play(outgoing, spec.exit, factor), ...ICSTransitions.play(incoming, spec.enter, factor)];
      activeTransition = {name, spec, factor, start: performance.now(), layers, animations, timer: setTimeout(endTransition, ICSTransitions.length(spec) * factor + 40)};
    }
    /* A nine-patch (border-image) under a transform that is not a whole number of device pixels draws with hairline
       seams at its slice edges, so the resting home page and calculator panel tracks get their percentage offsets rounded
       to device pixels (the percentage stays, so a resize keeps them in place; the px correction is under one pixel). */
    function snapResting(root) {
      const d = window.devicePixelRatio || 1, sel = '.home-pages, .calc-panels';
      for (const el of root.matches?.(sel) ? [root] : root.querySelectorAll(sel)) {
        const m = /^translateX\((?:calc\()?(-?[\d.]+)%(?: ([+-]) ([\d.]+)px\))?\)$/.exec(el.style.transform);
        if (!m) continue;
        const percent = +m[1], px = m[2] === '-' ? -m[3] : +(m[3] || 0), x = el.getBoundingClientRect().width * percent / 100 + px;
        el.style.transform = `translateX(calc(${percent}% + ${(px + Math.round(x * d) / d - x).toFixed(4)}px))`;
      }
    }
    // render / renderOverlay
    function render() {
      if(ui.view!=='keep')window.KeepMore?.leave(ui);
      if(ui.kpSyncReturn&&(ui.view!=='settings'||ui.sub!=='sync-google'))ui.kpSyncReturn=false;
      updateBarMode();
      viewport.querySelectorAll('.home-widget .calw-list').forEach(list => { (ui.widgetScroll ||= {})[list.closest('.home-widget').dataset.widgetId] = list.scrollTop; });
      if(ui.locked)ui.view='lock';
      const outgoing = viewport.firstElementChild;
      screen.className = `screen${activeTransition ? ' transitioning' : ''} wallpaper-${data.wallpaper}${data.settings.largeText ? ' large-text' : ''}${ui.sleeping?' sleeping':''}${ui.locked?' credential-locked':''}`;
      screen.style.background = data.wallpaper === 11 && data.customWallpaperPhoto ? `#080d14 url('${ICSMedia.image(data.customWallpaperPhoto)}') center / cover no-repeat` : data.wallpaper === 11 && data.customWallpaper ? `linear-gradient(160deg, ${data.customWallpaper[0]}, ${data.customWallpaper[1]} 53%, ${data.customWallpaper[2]})` : `#080d14 url('${wallpaperUrl(data.wallpaper)}') ${(wallpaperOffset(['home', 'drawer'].includes(ui.view) ? ui.page : 0, false) * 100).toFixed(3)}% center / auto 100% no-repeat`;
      screen.style.transition = 'none';
      screen.style.filter = `brightness(${.5 + data.settings.brightness / 135})`;
      renderStatus(); renderNav(); syncLiveWallpaper();
      document.querySelector('.notification-led')?.classList.toggle('on', !!ui.sleeping && !ui.power && data.settings.pulse !== false && data.notifications.length > 0);
      JBDeveloperOptions.apply(screen, data.settings);
      if (ui.view !== 'lock' && ui.kgPad) { ui.kgPad.destroy(); ui.kgPad = null; }
      if (ui.view !== 'lock' && ui.kgChallenge) { ui.kgChallenge.destroy(); ui.kgChallenge = null; }
      if (ui.view === 'lock') { viewport.innerHTML = StoreHost.render(ui.view, storeContext()); attachKeyguard(); }
      else if (ui.view === 'home') { viewport.innerHTML = StoreHost.render(ui.view, storeContext()); restoreWidgetScroll(); }
      else if (ui.view === 'drawer') viewport.innerHTML = StoreHost.render(ui.view, storeContext());
      else viewport.innerHTML = renderApp();
      snapResting(viewport);
      renderOverlay();
      i18n.translateDOM(screen);
      if (StoreHost.has(ui.view)) StoreHost.mount(ui.view, storeContext(), viewport);
      const scene = {view: ui.view, sub: ui.sub}, transit = ui.sleeping ? '' : ICSTransitions.kind(lastScene, scene, pendingNav);
      lastScene = scene;
      // Launcher icons, folders and the drawer start apps with a scale-up from the tapped icon.
      const launch = launchFrom && (transit === 'wallpaper-close' || launchFrom.recents) ? ICSTransitions.scaleUp(launchFrom, viewport.offsetWidth, viewport.offsetHeight) : null;
      const transitName = transit || (launch ? 'task-open' : '');
      launchFrom = null;
      if (transitName) startTransition(transitName, launch ? null : outgoing, viewport.firstElementChild, launch);
      else if (activeTransition) {
        // A same-screen re-render during a transition continues the incoming animation.
        const elapsed = performance.now() - activeTransition.start;
        ICSTransitions.play(viewport.firstElementChild, activeTransition.spec.enter, activeTransition.factor).forEach(animation => { animation.currentTime = elapsed; activeTransition.animations.push(animation); });
      }
      if (ui.jbgal && !viewport.querySelector('[data-jbgal]')?.isSameNode(ui.jbgal.root)) { ui.jbgal.destroy(); ui.jbgal = null; }
      const galRoot = viewport.querySelector('[data-jbgal]');
      if (galRoot && !ui.jbgal) ui.jbgal = {...JBGallery.attach(galRoot, {data, ui, t: key => i18n.t(key), media: ICSMedia, locale: i18n.locale(), save, render, toast, openCamera: () => { ui.galleryFromCamera = false; openApp('camera'); }, setWallpaper: galleryWallpaper, reduced: !!reducedMotion?.matches}), root: galRoot};
      if (ui.jbcam && !viewport.querySelector('[data-jbcam]')?.isSameNode(ui.jbcam.root)) { ui.jbcam.destroy(); ui.jbcam = null; }
      const camRoot = viewport.querySelector('[data-jbcam]');
      if (camRoot && !ui.jbcam) ui.jbcam = {...JBCamera.attach(camRoot, {data, ui, t: key => i18n.t(key), media: ICSMedia, save, render, shoot: cameraShoot, gallery: cameraGallery, toast, reduced: !!reducedMotion?.matches}), root: camRoot};
      if (ui.kkEgg && !viewport.querySelector('[data-kk-platlogo]')?.isSameNode(ui.kkEgg.root)) { ui.kkEgg.destroy(); ui.kkEgg = null; }
      const eggRoot = viewport.querySelector('[data-kk-platlogo]');
      if (eggRoot && !ui.kkEgg) ui.kkEgg = KKEgg.platLogo(eggRoot, {reduced: !!reducedMotion?.matches, onDessert: () => { data.settings.dessertCaseUnlocked = data.settings.dessertCaseUnlocked || Date.now(); save(); ui.sub = 'dessert'; render(); }});
      if (ui.dessert && !viewport.querySelector('[data-kk-dessert]')?.isSameNode(ui.dessert.root)) { ui.dessert.stop(); ui.dessert = null; }
      const dessertRoot = viewport.querySelector('[data-kk-dessert]');
      if (dessertRoot && !ui.dessert) requestAnimationFrame(() => { if (dessertRoot.isConnected && !ui.dessert) ui.dessert = KKEgg.dessertCase(dessertRoot, {reduced: !!reducedMotion?.matches}); });
      // VideoViewActivity's player (photos-video.js).
      if (ui.gpv && !viewport.querySelector('[data-gpv-root]')?.isSameNode(ui.gpv.root)) { ui.gpv.destroy(); ui.gpv = null; }
      const gpvRoot = viewport.querySelector('[data-gpv-root]');
      if (gpvRoot && !ui.gpv) { const photo = PhotosApp.list(photosContext())[ui.photosIndex]; if (photo) ui.gpv = {...GPVideo.attach(gpvRoot, {photo, ui, rerender: render, reduced: !!reducedMotion?.matches}), root: gpvRoot}; }
    }
    function restoreWidgetScroll(...args) { return KK.module('home').api(storeContext()).restoreWidgetScroll(...args); }
    // recents_return_to_launcher: Recents fades out while the launcher fades back in (250 ms).
    function closeRecents() {
      const panel = overlayRoot.querySelector('.recent-panel'); ui.recentPopup = null;
      JBRecents.close(panel, () => { ui.overlay = ''; renderOverlay(); if (!reducedMotion?.matches) viewport.firstElementChild?.animate([{opacity: 0}, {opacity: 1}], {duration: JBRecents.R.window, easing: 'cubic-bezier(.215,.61,.355,1)'}); }, !!reducedMotion?.matches);
    }
    /* SearchPanelView: an upward swipe of navbar_search_up_threshhold (40dp) from the navigation bar shows the ring;
       releasing on the assist target starts search (the Google Search app on Google builds, Browser here). */
    // PointerLocationView: the bar at the top follows the primary pointer while the option is on.
    let pointerDownCount = 0;
    screen.addEventListener('pointerdown', event => { pointerDownCount++; if (data.settings.pointerLocation) JBDeveloperOptions.pointerMove(screen, event, true, 1); }, true);
    screen.addEventListener('pointermove', event => { if (data.settings.pointerLocation) JBDeveloperOptions.pointerMove(screen, event, event.buttons > 0, 1); }, true);
    window.addEventListener('pointerup', event => { if (data.settings.pointerLocation) JBDeveloperOptions.pointerMove(screen, event, false, 1); }, true);
    let searchSwipe = null;
    navRoot.addEventListener('pointerdown', event => { if (ui.locked || ui.view === 'lock' || event.button > 0) return; searchSwipe = {id: event.pointerId, x: event.clientX, y: event.clientY, panel: null}; }, true);
    window.addEventListener('pointermove', event => {
      if (!searchSwipe || event.pointerId !== searchSwipe.id) return;
      const box = overlayRoot.getBoundingClientRect(), k = box.width / overlayRoot.offsetWidth || 1;
      if (!searchSwipe.panel) {
        if ((searchSwipe.y - event.clientY) / k < JBSearchPanel.S.up) return;
        const home = navRoot.querySelector('.nav-home').getBoundingClientRect();
        ui.overlay = 'search'; overlayRoot.innerHTML = ''; renderOverlay();
        searchSwipe.panel = JBSearchPanel.attach(overlayRoot.querySelector('[data-jb-search]'), {homeX: (home.left + home.width / 2 - box.left) / k, haptic: () => data.settings.haptic !== false, reduced: !!reducedMotion?.matches,
          onLaunch: () => { ui.overlay = ''; renderOverlay(); openApp('google-search'); },
          onClose: () => { if (ui.overlay === 'search') { ui.overlay = ''; renderOverlay(); } }});
        suppressClickUntil = Infinity;
      }
      const panel = overlayRoot.querySelector('[data-jb-search]').getBoundingClientRect();
      searchSwipe.panel.move((event.clientX - panel.left) / k, (event.clientY - panel.top) / k);
    }, true);
    const endSearchSwipe = event => {
      if (!searchSwipe || event.pointerId !== searchSwipe.id) return;
      const panel = searchSwipe.panel; searchSwipe = null;
      if (!panel) return;
      suppressClickUntil = Date.now() + 350;
      event.type === 'pointercancel' ? panel.cancel() : panel.release();
    };
    window.addEventListener('pointerup', endSearchSwipe, true); window.addEventListener('pointercancel', endSearchSwipe, true);
    function lockScreen(...args) { return KK.module('lock').api(storeContext()).lockScreen(...args); }
    /* MultiWaveView (keyguard_screen_tab_unlock): targets sit on the ring (radius 135dp), the handle follows the
       finger inside it and snaps to a target within the 60dp hit radius. Release elsewhere returns the handle in
       300 ms (Quart ease-out), fades the targets after 200 ms over 1200 ms, then pings the right chevrons
       (three, 160 ms apart, 850 ms Quad ease-out, scale 0.5 -> 2, alpha 1 -> 0). */
    const lockWave = {radius: 112, hit: 54};
    function lockPing(...args) { return KK.module('lock').api(storeContext()).lockPing(...args); }
    function lockMove(...args) { return KK.module('lock').api(storeContext()).lockMove(...args); }
    function lockRelease(...args) { return KK.module('lock').api(storeContext()).lockRelease(...args); }
    function renderDream(...args) { return KK.module('dream').api(storeContext()).renderDream(...args); }
    function renderSecureKeyguard(...args) { return KK.module('lock').api(storeContext()).renderSecureKeyguard(...args); }
    function keyguardParts(...args) { return KK.module('lock').api(storeContext()).keyguardParts(...args); }
    function keyguardWidget(...args) { return KK.module('lock').api(storeContext()).keyguardWidget(...args); }
    function requestBouncer(...args) { return KK.module('lock').api(storeContext()).requestBouncer(...args); }
    function afterKeyguardDismiss(...args) { return KK.module('lock').api(storeContext()).afterKeyguardDismiss(...args); }
    function attachKeyguard(...args) { return KK.module('lock').api(storeContext()).attachKeyguard(...args); }
    function analogClock(...args) { return KK.module('home').api(storeContext()).analogClock(...args); }
    function widgetArt(...args) { return KK.module('home').api(storeContext()).widgetArt(...args); }
    const musicActive = () => ui.music.playing || ui.music.position > 0 || !!ui.musicActive;
    function digitalClockWidget(...args) { return KK.module('home').api(storeContext()).digitalClockWidget(...args); }
    const pageMarker = (active, add = false) => `<img class="kk-pi-off" src="assets/l3-ic_pageindicator_${add ? 'add' : 'default'}.png" alt=""><img class="kk-pi-on" src="assets/l3-ic_pageindicator_current.png" alt="">`;
    const drawerAppPages = () => Math.ceil(apps.length / 20);
    const drawerPageCount = () => drawerAppPages() + Math.ceil(widgetTypes.length / 4);
    const drawerRange = () => ui.drawerWidgets ? [drawerAppPages(), drawerPageCount() - 1] : [0, drawerAppPages() - 1];
    function widgetFits(...args) { return KK.module('home').api(storeContext()).widgetFits(...args); }
    function addWidget(...args) { return KK.module('home').api(storeContext()).addWidget(...args); }
    function stepPhotoStack(...args) { return KK.module('home').api(storeContext()).stepPhotoStack(...args); }
    function cancelPhotoWidget(...args) { return KK.module('home').api(storeContext()).cancelPhotoWidget(...args); }
    viewport.addEventListener('click', event => {
      if (ui.view !== 'home' || !liveWallpaper || event.target.closest('button,a,input,[data-action],.widget,.home-search,.dock')) return;
      const r = screen.getBoundingClientRect(); liveWallpaper.tap(event.clientX - r.left, event.clientY - r.top);
    });
    // The Google apps of stock-apps.js (kk-maps.js, kk-keep.js ...) draw through one renderer.
    function renderStockApp() { return StockApps.render(ui.view, {earthCtx: ui.view === 'earth' ? earthContext() : null, plusCtx: ui.view === 'google-plus' ? plusContext() : null, ui, data, t: key => i18n.t(key), lang: i18n.language, locale: i18n.locale(), now: deviceDate(), account: GmailApp.account}); }
    function renderApp() {
      if (StoreHost.has(ui.view)) return StoreHost.render(ui.view, storeContext());
      switch (ui.view) {
        default: return StoreHost.render('home', storeContext());
      }
    }
    // ---- Opening, home and Back ----
    // (open / home / back)
    function openApp(app, resume = false) {
      if (['newsstand'].includes(app) && !resume) NewsReader.open(ui);
      if (app === 'google-plus' && !resume) PlusPost.open(ui);
      if (app === 'earth' && !resume) EarthApp.open(ui);
      if(app==='quickoffice'&&!resume){ui.qox=null;ui.qoxDoc=null;}
      // A fresh start of Maps (or Latitude) opens on the map, not on its settings (maps-prefs.js).
      if (!resume) { ui.camIntent = null; ui.mapsPrefs = null; ui.mpsDialog = null; ui.yt5Dialog = null; ui.ksPage = ''; ui.ksDialog = null; ui.hgPage = ''; ui.hgStack = []; ui.hgDialog = ''; ui.driveFolder = ''; ui.driveFilter = ''; ui.driveNavItem = 'my'; ui.driveStack = []; ui.driveDialog = ''; ui.driveDetail = ''; ui.paStack = []; ui.paMore = ''; }
      if(ui.locked)return;
      if (app === 'news-weather' && !resume) { ui.newsSub = ''; ui.nwpScreen = ''; ui.nwpDialog = ''; }
      if (GEL_ALIASES[app]) app = GEL_ALIASES[app];
      if (!appNames[app]) return;
      if (app === 'chrome') useBrowserSession(app);
      if (app === 'email' || app === 'gmail') useMailApp(app);
      if (app === 'voice-search') setTimeout(listenVoice);
      if (app === 'keep' && !Array.isArray(data.keepNotes)) data.keepNotes = clone(defaultData.keepNotes);
      captureRecentView();
      if (app === 'play-store' && !resume) { ui.play = ICSPlayStore.initial(); ui.playHistory = []; ui.market = {page: 'home'}; ui.marketHistory = []; ui.marketSearching = false; }
      ui.view = app; ui.sub = resume ? ui.recentState?.[app]?.sub || '' : ''; ui.overlay = ''; if (app === 'settings' && !resume) ui.settingsRootScroll = 0;
      ui.recent = [app, ...ui.recent.filter(id => id !== app)].slice(0, 7);
      render();
      if (resume && viewport.firstElementChild) appScrollContainer(app).scrollTop = ui.recentState?.[app]?.scrollTop || 0;
    }
    function appScrollContainer(app) {
      return viewport.querySelector(app === 'play-store' ? '.jbp-scroll' : ['messaging', 'hangouts'].includes(app) ? '.mms-scroll' : ['email', 'gmail'].includes(app) ? '.email-scroll' : app === 'music' ? '.music-library-scroll' : app === 'calendar' ? '.cal-scroll' : app === 'gallery' ? '.gallery-scroll' : app === 'clock' ? '.desk-scroll' : app === 'people' ? '.people-scroll' : app === 'browser' ? '.browser-page,.web-tabs,.web-library' : app === 'chrome' ? '.chr-ntp-scroll,.chr-history,.chr-stack,.browser-page' : app === 'photos' ? '.ph-scroll' : StockApps.APPS.includes(app) ? '.sa-scroll,.gnow-scroll' : PLAY_APPS.includes(app) ? '.pa-scroll,.pm-queue' : '.app-view') || viewport.firstElementChild;
    }
    function captureRecentView() {
      if (appNames[ui.view] && viewport.firstElementChild) {
        ui.recentSnapshots[ui.view] = viewport.innerHTML;
        ui.recentState ||= {};
        ui.recentState[ui.view] = {sub: ui.sub, scrollTop: appScrollContainer(ui.view).scrollTop};
      }
    }
    function home(resetPage = true) { if(ui.locked)return;if(ui.photoWidgetSetup){const setup=ui.photoWidgetSetup;data.homeWidgets[setup.page]=data.homeWidgets[setup.page].filter(widget=>widget.id!==setup.id);ui.photoWidgetSetup=null;save();}if(ui.sub==='lock-setup')lockControls.lock();captureRecentView(); ui.view = 'home'; ui.sub = ''; ui.overlay = ''; ui.overview = false; if (resetPage) ui.page = 0; render(); }
    function back() { pendingNav = 'back'; try { navigateBack(); } finally { pendingNav = ''; } }
    // Drive's files as the apps change them (Quickoffice, Drive).
    const officeFiles = () => data.driveFiles || StockApps.FILES;
    // Google+ posting and settings (plus-post.js): Google+ 4.2.3's New post, own posts and Settings.
    const plusContext = () => { PlusPost.bind(ui); return {ui, data, t: key => i18n.t(key), S: key => { const row = window.StockStrings?.gplus?.[key]; return row ? AndroidStrings.pick(row, i18n.language, key) : i18n.t(key); }, version: '4.2.3', me: i18n.t('Me'), account: 'kitkat.demo@gmail.com', now: deviceDate(), locale: i18n.locale(), save, render, thumb: i => StockApps.thumb(i), openMessengerSettings: () => { openApp('messenger'); ui.gpmPrefs = true; render(); }}; };
    // Earth (earth-app.js): Earth 7.1.3's settings, search, My location and Share.
    const earthContext = () => ({ui, data, t: key => i18n.t(key), lang: i18n.language, save, render, toast: message => toast(message), earth: '7.1.3', account: 'kitkat.demo@gmail.com', dark: true, dot: 'assets/ea7-bluedot.png', shareTargets: [['hangouts', 'Hangouts']], share: (app, text, subject) => { ui.overlay = ''; renderOverlay(); openApp(app); ui.sub = 'new'; Object.assign(messageDraft(), {body: text, updated: Date.now()}); save(); render(); }, openLocation: () => { openApp('settings'); ui.sub = 'location'; render(); }});
    const printContext = () => ({ui, data, root: overlayRoot, language: i18n.language, locale: i18n.locale(), t: key => i18n.t(key), save, renderOverlay, toast: message => toast(i18n.t(message)), mime: name => KKDownloads.mime(name), saved: () => { if (ui.view === 'downloads') render(); }});
    function navigateBack() {
      if ((ui.overlay === 'store-host' || !ui.overlay && StoreHost.has(ui.view)) && StoreHost.back(storeContext())) return;
      // A module's Back that also runs while an overlay is open.
      if (StoreHost.has(ui.view) && KK.module(ui.view).backAlways?.(storeContext())) return;
      if (ui.overlay === 'print') { const u = ui.print; if (u?.step === 'printers') { u.step = 'config'; renderOverlay(); } else if (u?.expanded) { u.expanded = false; renderOverlay(); } else { ui.print = null; ui.overlay = ''; renderOverlay(); } return; }
      if (ui.overlay.startsWith('widget-photo')) { cancelPhotoWidget(); return; }
      if (ui.overlay) { ui.overlay = ''; render(); return; }
      if (ui.gnowSpin) { ui.gnowSpin = ''; render(); return; }
      if (ui.gnowDraft || ui.gnowDialog) { ui.gnowDraft = null; ui.gnowDialog = ''; render(); return; }
      if (StockApps.APPS.includes(ui.view) && ui.sub) { if (ui.view === 'keep') saveKeepNote(true); ui.sub = ''; render(); return; }
      if(ui.view==='music' && ui.sub==='queue'){ui.sub='player';render();return;}
      if (ui.view === 'drawer' || ui.view === 'wallpaper-picker') { home(false); return; }
      if (ui.sub) { ui.sub = ''; render(); if (ui.view === 'settings') viewport.querySelector('.settings-app').scrollTop = ui.settingsRootScroll; return; }
      home(false);
    }
    // PlatLogoActivity's custom toast: "Android 4.3" in Roboto Light over a bold "JELLY BEAN".
    function toast(message) {
      document.querySelector('.toast')?.remove();
      const element = document.createElement('div'); element.className = 'toast'; element.textContent = i18n.t(message);
      screen.append(element);
      clearTimeout(ui.toastTimer); ui.toastTimer = setTimeout(() => element.remove(), 2500);
    }
    let openFolderId = '';
    /* RecentsPanelView.handleSwipe and the card's "Remove from list": ActivityManager.removeTask(id, REMOVE_TASK_KILL_PROCESS).
       The task and its saved state go; when it is the app on screen, that app is gone too, so once the panel closes (Back,
       the Recent apps key, the scrim, the last card) the home screen is there, with no app-closing transition. */
    function removeTask(id) {
      ui.recent = ui.recent.filter(item => item !== id);
      delete ui.recentState?.[id]; delete ui.recentSnapshots[id];
      if (ui.view === id) ui.removedTask = id;
    }
    function renderOverlay() {
      if (ui.removedTask && ui.overlay !== 'recent') {
        const gone = ui.removedTask; ui.removedTask = null;
        if (ui.view === gone) { ui.view = 'home'; ui.sub = ''; lastScene = {view: 'home', sub: ''}; render(); return; }
      }
      const closingFolder = overlayRoot.querySelector('.launcher-folder');
      if (ui.overlay === 'store-host') {
        overlayRoot.innerHTML = StoreHost.overlay(storeContext()); StoreHost.mountOverlay(storeContext(), overlayRoot);
      } else if (!kkOffer('overlay', storeContext())) overlayRoot.innerHTML = '';
      i18n.translateDOM(overlayRoot);
      // Folder.animateOpen/animateClosed run only when the folder actually opens or closes, not on content updates.
      const folderPanel = ui.overlay === 'folder' ? overlayRoot.querySelector('.launcher-folder') : null;
      if (folderPanel && openFolderId !== ui.folderId) {
        ui.folderSettled = '';
        const animations = ICSTransitions.play(folderPanel, ICSTransitions.specs['folder-open'].enter);
        animations.forEach(animation => animation.finished.then(() => animation.cancel(), () => {}));
        const folderId = ui.folderId;
        Promise.all(animations.map(animation => animation.finished)).catch(() => {}).then(() => { if (ui.overlay === 'folder' && ui.folderId === folderId) { ui.folderSettled = folderId; syncClings(); } });
      }
      if (!folderPanel && openFolderId && clingLayerRoot().querySelector('[data-cling="folder"]') && data.clings) { data.clings.folder = true; save(); }
      else if (!folderPanel && closingFolder && openFolderId) {
        closingFolder.inert = true; closingFolder.classList.add('launcher-folder-closing'); overlayRoot.append(closingFolder);
        const animations = ICSTransitions.play(closingFolder, ICSTransitions.specs['folder-close'].exit);
        Promise.all(animations.map(animation => animation.finished)).catch(() => {}).then(() => closingFolder.remove());
        if (!animations.length) closingFolder.remove();
      }
      openFolderId = folderPanel ? ui.folderId : '';
      if (!folderPanel) ui.folderSettled = '';
      syncClings();
    }
    function clingLayerRoot(...args) { return KK.module('home').api(storeContext()).clingLayerRoot(...args); }
    function clingTarget(...args) { return KK.module('home').api(storeContext()).clingTarget(...args); }
    function placeCling(...args) { return KK.module('home').api(storeContext()).placeCling(...args); }
    function syncClings(...args) { return KK.module('home').api(storeContext()).syncClings(...args); }

    window.addEventListener('resize', () => syncClings());
    function positionFolder(...args) { return KK.module('home').api(storeContext()).positionFolder(...args); }
    window.addEventListener('resize',()=>{if(ui.overlay==='folder')positionFolder();});
    function normalizeAddress(...args) { return KK.module('chrome').api(storeContext()).normalizeAddress(...args); }
    function syncBrowserState() {
      const tab = ICSBrowserSession.current(ui.browserSession);
      ui.browserUrl = ICSBrowserSession.url(ui.browserSession);
      ui.browserHistory = tab.history; ui.browserIndex = tab.index;
      ui.browserTab = ui.browserSession.active;
      ui.browserTabs = ui.browserSession.tabs.map(tab => tab.history[tab.index]);
    }
    function saveBrowserState(...args) { return KK.module('chrome').api(storeContext()).saveBrowserState(...args); }
    function restoreChrome(...args) { return KK.module('chrome').api(storeContext()).restoreChrome(...args); }
    function useBrowserSession(...args) { return KK.module('chrome').api(storeContext()).useBrowserSession(...args); }
    function navigateBrowser(...args) { return KK.module('chrome').api(storeContext()).navigateBrowser(...args); }
    function jbPlayContext(...args) { return KK.module('play-store').api(storeContext()).jbPlayContext(...args); }
    function contactByPhone(...args) { return KK.module('phone').api(storeContext()).contactByPhone(...args); }
    function startPhoneCall(...args) { return KK.module('phone').api(storeContext()).startPhoneCall(...args); }
    function editPerson(...args) { return KK.module('people').api(storeContext()).editPerson(...args); }
    function messageDraft(...args) { return KK.module('hangouts').api(storeContext()).messageDraft(...args); }
    function openMessageThread(...args) { return KK.module('hangouts').api(storeContext()).openMessageThread(...args); }
    function scrollMessages(...args) { return KK.module('hangouts').api(storeContext()).scrollMessages(...args); }
    function photosContext(...args) { return KK.module('photos').api(storeContext()).photosContext(...args); }
    function galleryWallpaper(...args) { return KK.module('gallery').api(storeContext()).galleryWallpaper(...args); }
    function cameraShoot(...args) { return KK.module('camera').api(storeContext()).cameraShoot(...args); }
    function cameraIntent(...args) { return KK.module('camera').api(storeContext()).cameraIntent(...args); }
    function hangoutsTakePhoto(...args) { return KK.module('hangouts').api(storeContext()).hangoutsTakePhoto(...args); }
    function cameraGallery(...args) { return KK.module('camera').api(storeContext()).cameraGallery(...args); }
    function calendarEdit(...args) { return KK.module('calendar').api(storeContext()).calendarEdit(...args); }
    function saveMusic() {
      ui.musicTrack=ui.music.track;ui.musicPlaying=ui.music.playing;ui.musicPosition=ui.music.position;
      data.music=clone(ui.music);delete data.music.playing;save();
    }
    function tickMusic() {
      if(!ui.music.playing)return;
      const previous=ui.music.track;ICSMusic.tick(ui.music);
      ui.musicTrack=ui.music.track;ui.musicPlaying=ui.music.playing;
      if(previous!==ui.music.track || !ui.music.playing){saveMusic();if(ui.view==='music'||ui.view==='play-music'||ui.view==='home'||ui.view==='lock'&&!pointerStart)render();}
      else if(Math.floor(ui.music.position)%10===0)saveMusic();
      const progress=viewport.querySelector('.music-progress');if(progress&&document.activeElement!==progress){progress.value=ui.music.position;progress.style.setProperty('--p',`${(ui.music.position/tracks[ui.music.track].duration*100).toFixed(2)}%`);}
      const elapsed=viewport.querySelector('.music-elapsed');if(elapsed)elapsed.textContent=ICSMusic.time(ui.music.position);
    }
    // Voice Search listens for three seconds, then asks to try again.
    let voiceTimer = null;
    function listenVoice() {
      clearTimeout(voiceTimer); ui.voiceState = 'listening'; if (ui.view === 'voice-search') render();
      voiceTimer = setTimeout(() => { ui.voiceState = 'retry'; if (ui.view === 'voice-search') render(); }, 3000);
    }
    const keepMoreContext=()=>({data,ui,t:key=>i18n.t(key),locale:i18n.locale(),account:GmailApp.account,save,render,renderOverlay,saveNote:saveKeepNote,
      sync(){ui.kpScreen='';openApp('settings');ui.kpSyncReturn=true;ui.sub='sync-google';render();},
      website(url){ui.kpScreen='';openApp('chrome');navigateBrowser(url);},
      send(app,spec){ui.kpScreen='';ui.overlay='';renderOverlay();openApp(app);composeEmail();const draft=(app==='gmail'?data.gmailbox:data.mailbox).find(m=>m.id===ui.emailId);if(draft){draft.body=spec.text;draft.subject=spec.text.split('\n')[0]||'';if(spec.audio)draft.attachment={...clone(spec.audio),kind:'audio',vcard:true};else if(spec.photo)draft.attachment=clone(data.photos.find(p=>p.id===spec.photo));}save();render();}
    });
    function keepCurrent(...args) { return KK.module('keep').api(storeContext()).keepCurrent(...args); }
    function saveKeepNote(...args) { return KK.module('keep').api(storeContext()).saveKeepNote(...args); }
    function keepAttach(...args) { return KK.module('keep').api(storeContext()).keepAttach(...args); }
    function mailbox(...args) { return KK.module('email').api(storeContext()).mailbox(...args); }
    function useMailApp(...args) { return KK.module('email').api(storeContext()).useMailApp(...args); }
    function driveShareFile(...args) { return KK.module('drive').api(storeContext()).driveShareFile(...args); }
    function driveShareText(...args) { return KK.module('drive').api(storeContext()).driveShareText(...args); }
    function shareVcard(...args) { return KK.module('people').api(storeContext()).shareVcard(...args); }
    function composeEmail(...args) { return KK.module('email').api(storeContext()).composeEmail(...args); }
    function resetSimulator() {
      data=clone(defaultData);data.settings={...ICSSettingsDetail.defaults,...ICSSystemSettings.defaults,...data.settings};
      data.mailbox=ICSEmail.restore(null,emailData,[]);data.gmailbox=GmailApp.restore(null);ui.mailApp='';ui.mailStates={};ui.music=ICSMusic.restore();ui.musicActive=false;ui.photoStacks={};ui.photoWidgetSetup=null;ui.musicTrack=0;ui.musicPlaying=false;ui.musicPosition=0;
      ui.activeCall=null;ui.sleeping=false;ui.locked=false;ui.vpnConnected=null;ui.calendarMode='Month';ui.emailFolder='Inbox';ui.emailQuery=undefined;ui.emailSelected=[];ui.recent=[];ui.recentState={};ui.recentSnapshots={};
      ICSLauncherFolders.initialize(data,apps.map(app=>app[0]));
      ui.browserSession=ICSBrowserSession.restore(null,data.browserHistory);ui.browserOwner='browser';ui.browserSessions={};syncBrowserState();ui.peopleDraft=null;ui.peopleQuery='';ui.peopleTab='all';save();home();
    }
    function clearAppData(id) {
      if(window.StoreHost?.has(id)){StoreHost.module(id).clearData?.(storeContext());save();}
      if(id==='chrome'){delete data.chromeSession;delete ui.browserSessions.chrome;if(ui.browserOwner==='chrome'){ui.browserSession=restoreChrome();syncBrowserState();}save();}
      if(id==='browser'){delete data.browserSession;data.browserHistory=clone(defaultData.browserHistory);data.bookmarks=clone(defaultData.bookmarks||[]);data.savedPages=[];ui.browserSession=ICSBrowserSession.restore(null,data.browserHistory);syncBrowserState();}
      if(id==='music'){ui.music=ICSMusic.restore();saveMusic();}
      if(id==='gmail'){data.gmailbox=GmailApp.restore(null);delete data.gmailWelcomeSeen;delete data.gmailTeaserDismissed;delete data.gmailSeen;if(ui.mailApp==='gmail'){ui.emailFolder='Primary';ui.emailSelected=[];}}
      if(id==='email'){data.mailbox=ICSEmail.restore(null,emailData,[]);data.sentEmails=[];ui.emailFolder='Inbox';ui.emailQuery=undefined;ui.emailSelected=[];}
      if(id==='clock')data.alarms=clone(defaultData.alarms);
      if(id==='calendar')data.events=clone(defaultData.events);
      if(id==='people'){data.contacts=clone(defaultData.contacts);data.contactGroups=clone(defaultData.contactGroups);ui.peopleDraft=null;}
      if(id==='messaging'||id==='hangouts'){data.messages=clone(defaultData.messages);data.messageDrafts={};}
      if(id==='gallery'){data.photos=clone(defaultData.photos);}
      if(id==='camera')delete data.cameraSettings;
      if(id==='phone'){data.callHistory=[];ui.activeCall=null;}
      if(id==='play-store')delete data.playRatings;
      ui.recent=ui.recent.filter(app=>app!==id);delete ui.recentState?.[id];delete ui.recentSnapshots[id];save();
    }
    // NotificationPanelView wraps its content (header, list, carrier label and handle); the rest is scrim.
    function shadeFullHeight(shade) {
      // Measure the open panel: its CSS top and bottom, not the drag's explicit height or bottom:auto.
      const previous = shade.style.height, previousBottom = shade.style.bottom; shade.style.height = ''; shade.style.bottom = '';
      const full = Math.min(shade.offsetHeight, screen.clientHeight - shade.offsetTop - navRoot.offsetHeight);
      shade.style.height = previous; shade.style.bottom = previousBottom; return full;
    }
    // Settings.System.NEXT_ALARM_FORMATTED, shown by the temporary alarm tile.
    function nextAlarmLabel() {
      const next = data.alarms.filter(alarm => alarm.enabled).map(alarm => ICSDeskClock.nextOccurrence(alarm, deviceDate())).filter(Boolean).sort((a, b) => a - b)[0];
      return next ? next.toLocaleString(i18n.locale(), {weekday: 'short', hour: 'numeric', minute: '2-digit', hour12: !data.settings.hour24}) : '';
    }
    function addNotification(title, detail) { data.notifications.unshift({ id: Date.now(), title, detail }); save(); renderStatus(); }
    /* A demo contact texts back once a few seconds after a message (per contact and session). Hangouts posts the answer
       as an SMS notification unless SMS notifications are off, the conversation's Notifications are off or a snooze runs
       (hangouts-prefs.js). */
    const REPLIES = {1: 'Sounds good, see you then!', 2: 'Got it, thanks!', 3: 'Haha, nice 😄', 4: 'Love you! Talk soon ♥'};

    let suppressClickUntil = 0;
    // ---- The click, form, field and key dispatch ----
    // (The click, form and input dispatch)
    document.addEventListener('click', event => {
      const button = event.target.closest('[data-action]');
      if (!button || !screen.contains(button)) return;
      event.preventDefault();
      if (Date.now() < suppressClickUntil) return;
      const { action, id, app, url } = button.dataset;
      if (ui.view === 'gallery' && ui.galleryPopup && action !== 'gallery-menu') ui.galleryPopup = '';
      // A tap outside the Recents popup menu only dismisses it.
      if (ui.overlay === 'recent' && ui.recentPopup && !['remove-recent', 'recent-app-info'].includes(action)) { ui.recentPopup = null; renderOverlay(); return; }
      if(ui.locked){
        // KeyguardHostView: launching from a widget or adding one needs the bouncer first.
        const pending={'kg-add-widget':{type:'add'},'widget-calendar-open':{type:'calendar'},'widget-calendar-event':{type:'calendar',id,date:button.dataset.date}}[action];
        if(pending&&ui.view==='lock'){requestBouncer(pending);return;}
        if(!['back','alarm-dismiss','alarm-snooze','lock-media'].includes(action))return;
      }
      // A store app's own controls and the host's dialog and menu (store-apps/legacy-host.js).
      if ((action.startsWith('sth-') || ui.view.startsWith('store-') && StoreHost.has(ui.view)) && StoreHost.action(action, button, storeContext())) return;
      if (kkOffer('action', action, button, event, storeContext())) return;
      switch (action) {
        case 'open-app': if (GEL_UNSIMULATED.includes(app)) { toast(i18n.t('This app is not part of the simulator.')); break; } {
          const icon = button.closest('.launcher-icon, .drawer-app, .dock-app') || button;
          // Launcher icons start apps with makeScaleUpAnimation; Recents uses makeThumbnailScaleUpAnimation from the thumbnail.
          const source = button.closest('.recent-item') ? button.closest('.recent-item').querySelector('.recent-thumbnail') : ['home', 'drawer'].includes(ui.view) ? icon : null;
          if (source) { const box = source.getBoundingClientRect(), frame = viewport.getBoundingClientRect(), k = frame.width / viewport.offsetWidth || 1; launchFrom = {left: (box.left - frame.left) / k, top: (box.top - frame.top) / k, width: box.width / k, height: box.height / k, recents: !!button.closest('.recent-item')}; }
          openApp(app || id, !!button.closest('.recent-item')); break;
        }
        case 'home': if (ui.view !== 'lock') home(); break;
        case 'back': back(); break;
        case 'close-overlay': if (ui.overlay === 'recent') { closeRecents(); break; } ui.overlay = ''; renderOverlay(); break;
        case 'toast': toast(id); break;
        case 'noop': break;
        default: break;
      }
    });

    document.addEventListener('submit', event => {
      const form = event.target.closest('[data-form]');
      if (!form || !screen.contains(form)) return;
      event.preventDefault(); const values = new FormData(form);
      if (kkOffer('submit', form, event, storeContext())) return;
      switch (form.dataset.form) {
        default: break;
      }
    });
    document.addEventListener('input', event => {
      if (kkOffer('input', event, storeContext())) return;
    });

    let pointerStart = null, eggTimer = null, dragTimer = null, dragState = null;
    // ---- Gestures ----
    // (The shared pointer handling: drag and drop, page swipes, the shade pull, long presses)
    function dragSource(...args) { return KK.module('home').api(storeContext()).dragSource(...args); }
    function startDrag(...args) { return KK.module('home').api(storeContext()).startDrag(...args); }
    function addExtraEmptyScreen(...args) { return KK.module('home').api(storeContext()).addExtraEmptyScreen(...args); }
    function stripEmptyScreens(...args) { return KK.module('home').api(storeContext()).stripEmptyScreens(...args); }
    function remapDestination(...args) { return KK.module('home').api(storeContext()).remapDestination(...args); }
    function moveGhost(...args) { return KK.module('home').api(storeContext()).moveGhost(...args); }
    function gridMetrics(...args) { return KK.module('home').api(storeContext()).gridMetrics(...args); }
    function reorderElement(...args) { return KK.module('home').api(storeContext()).reorderElement(...args); }
    function showReorder(...args) { return KK.module('home').api(storeContext()).showReorder(...args); }
    function requestReorder(...args) { return KK.module('home').api(storeContext()).requestReorder(...args); }
    function clearReorder(...args) { return KK.module('home').api(storeContext()).clearReorder(...args); }
    function dragOutlineTarget(...args) { return KK.module('home').api(storeContext()).dragOutlineTarget(...args); }
    function updateDragOutline(...args) { return KK.module('home').api(storeContext()).updateDragOutline(...args); }
    function clearDragOutlines(...args) { return KK.module('home').api(storeContext()).clearDragOutlines(...args); }
    function landGhost(...args) { return KK.module('home').api(storeContext()).landGhost(...args); }
    function dragDestination(...args) { return KK.module('home').api(storeContext()).dragDestination(...args); }
    function folderReorder(...args) { return KK.module('home').api(storeContext()).folderReorder(...args); }
    function applyFolderGap(...args) { return KK.module('home').api(storeContext()).applyFolderGap(...args); }
    function clearFolderDragFeedback(...args) { return KK.module('home').api(storeContext()).clearFolderDragFeedback(...args); }
    function updateFolderDrag(...args) { return KK.module('home').api(storeContext()).updateFolderDrag(...args); }
    function finishDrag(...args) { return KK.module('home').api(storeContext()).finishDrag(...args); }
    function setHomePage(...args) { return KK.module('home').api(storeContext()).setHomePage(...args); }
    function syncLiveWallpaper(...args) { return KK.module('home').api(storeContext()).syncLiveWallpaper(...args); }
    function tweenWallpaperOffset(...args) { return KK.module('home').api(storeContext()).tweenWallpaperOffset(...args); }
    function moveHomePage(...args) { return KK.module('home').api(storeContext()).moveHomePage(...args); }
    function finishHomePage(...args) { return KK.module('home').api(storeContext()).finishHomePage(...args); }
    function finishDrawerPage(...args) { return KK.module('home').api(storeContext()).finishDrawerPage(...args); }
    let lastWheelPage = 0;
    /* Jelly Bean notifications expand with a two-finger swipe down or a pinch out (trackpad pinches arrive as
       Ctrl+wheel), and collapse with the opposite gesture. */
    function setNoteExpanded(id, expanded) {
      ui.noteExpanded = {...ui.noteExpanded, [id]: expanded};
      renderOverlay();
    }
    screen.addEventListener('wheel', event => {
      const note = ui.overlay === 'shade' && event.ctrlKey ? event.target.closest('.jb-note') : null;
      if (!note) return;
      event.preventDefault(); event.stopImmediatePropagation();
      setNoteExpanded(note.dataset.id, event.deltaY < 0);
    }, {passive: false, capture: true});
    let noteGesture = null;
    screen.addEventListener('touchstart', event => {
      const note = ui.overlay === 'shade' && event.touches.length === 2 ? event.target.closest('.jb-note') : null;
      noteGesture = note ? {id: note.dataset.id, y: (event.touches[0].clientY + event.touches[1].clientY) / 2} : null;
    }, {passive: true});
    screen.addEventListener('touchmove', event => {
      if (!noteGesture || event.touches.length !== 2) return;
      const y = (event.touches[0].clientY + event.touches[1].clientY) / 2;
      if (Math.abs(y - noteGesture.y) > 30) { const {id} = noteGesture, down = y > noteGesture.y; noteGesture = null; setNoteExpanded(id, down); }
    }, {passive: true});
    screen.addEventListener('wheel', event => {
      if (ui.view !== 'home' || ui.overlay || dragState || !event.target.closest('.home-content')) return;
      const widgetList = event.target.closest('.calw-list');
      if (widgetList && Math.abs(event.deltaY) > Math.abs(event.deltaX) && widgetList.scrollHeight > widgetList.clientHeight) return;
      event.preventDefault();
      const stack = event.target.closest('[data-photo-stack]');
      if (stack && Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
        if (Math.abs(event.deltaY) >= 8 && performance.now() - lastWheelPage >= 300) { lastWheelPage = performance.now(); stepPhotoStack(stack.dataset.photoStack, event.deltaY > 0 ? 1 : -1); }
        return;
      }
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (Math.abs(delta) < 8 || performance.now() - lastWheelPage < 300) return;
      lastWheelPage = performance.now();
      setHomePage(ui.page + Math.sign(delta));
    }, {passive:false});
    screen.addEventListener('dragstart', event => event.preventDefault());
    let homeLongPressTimer = null, messageHoldTimer = null;
    let barsPeekTimer = 0;
    screen.addEventListener('pointerdown', event => {
      if (!screen.classList.contains('kk-immersive')) return;
      const rect = screen.getBoundingClientRect(), y = event.clientY - rect.top;
      if (y > 24 && y < rect.height - 24) return;
      screen.classList.add('kk-bars-peek'); clearTimeout(barsPeekTimer);
      barsPeekTimer = setTimeout(() => screen.classList.remove('kk-bars-peek'), 3000);
    }, true);
    screen.addEventListener('contextmenu', event => {
      if (event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
      event.preventDefault();
      const message = event.target.closest('.mms-message');
      if (message && !ui.overlay) { ui.mmsMessage = message.dataset.id; ui.overlay = 'mms-message'; renderOverlay(); }
      const qo = event.target.closest('[data-qo-hold]');
      if (qo && !ui.overlay) { ui.qoFile = qo.dataset.qoHold; ui.overlay = 'qo-file'; renderOverlay(); }
      const driveItem = event.target.closest('[data-drive-hold]');
      if (driveItem && !ui.overlay && !ui.driveDialog) KKDrive.handle('drv-hold', driveItem.dataset.driveHold, {data, ui, save, render, toast, root: viewport});
      if (!dragState && ui.view === 'home' && !ui.overlay && !ui.overview && event.button === 2 && event.target.closest('.home-slot') && !event.target.closest('.launcher-icon')) { ui.overview = true; render(); }
    });
    // Older WebKit versions may still start page rubber-banding during a custom
    // gesture. Cancel only gestures owned by the simulator; lists scroll natively.
    screen.addEventListener('touchmove', event => {
      if (event.touches.length !== 1 || !pointerStart || event.target.closest('input, textarea, select')) return;
      if (pointerStart.source || pointerStart.target.closest('#status-bar, #nav-bar, .home-view, .drawer-view, .lock-view, .shade-top, .shade-handle, .calc-pager, .easter-robot')) {
        if (event.cancelable) event.preventDefault();
      }
    }, { passive: false });
    // A long press opens a dialog under the finger; the release must not activate it (Android ignores it too).
    // Magnification gestures (Settings > Accessibility): a triple tap (taps within the 300 ms double-tap timeout) zooms
    // everything but the navigation bar to ScreenMagnifier's default 2x around the tap, inside magnified_region_frame;
    // another triple tap zooms out. Two-finger drags (a trackpad scroll or the mouse wheel) pan, a pinch (ctrl + wheel)
    // changes the scale between 1 and 5.
    let magnifyTaps = [];
    function applyMagnification() {
      const m = ui.magnify;
      screen.classList.toggle('magnified', !!m);
      for (const child of screen.children) {
        if (child.id === 'nav-bar' || child.tagName.toLowerCase() === 'svg' || child.classList.contains('magnify-frame')) continue;
        child.style.transformOrigin = m ? '0 0' : '';
        child.style.transform = m ? `translate(${m.tx + (m.s - 1) * child.offsetLeft}px, ${m.ty + (m.s - 1) * child.offsetTop}px) scale(${m.s})` : '';
      }
      if (m && !screen.querySelector('.magnify-frame')) screen.insertAdjacentHTML('beforeend', '<i class="magnify-frame" aria-hidden="true"></i>');
      if (!m) screen.querySelector('.magnify-frame')?.remove();
    }
    const magnifyClamp = m => { const w = screen.clientWidth, h = screen.clientHeight; m.tx = Math.min(0, Math.max(w * (1 - m.s), m.tx)); m.ty = Math.min(0, Math.max(h * (1 - m.s), m.ty)); return m; };
    screen.addEventListener('pointerdown', event => {
      if (!data.settings.magnification || event.button) { magnifyTaps = []; return; }
      const r = screen.getBoundingClientRect(), k = screen.clientWidth / r.width, x = (event.clientX - r.left) * k, y = (event.clientY - r.top) * k, now = performance.now();
      const last = magnifyTaps[magnifyTaps.length - 1];
      if (last && (now - last.time > 300 || Math.hypot(last.x - x, last.y - y) > dp(44))) magnifyTaps = [];
      magnifyTaps.push({time: now, x, y});
      if (magnifyTaps.length < 3) return;
      magnifyTaps = [];
      ui.magnify = ui.magnify ? null : magnifyClamp({s: 2, tx: -x, ty: -y});
      applyMagnification(); event.stopPropagation(); event.preventDefault(); suppressReleaseClick();
    }, true);
    screen.addEventListener('wheel', event => {
      if (!ui.magnify) return;
      event.preventDefault();
      const m = ui.magnify, r = screen.getBoundingClientRect(), k = screen.clientWidth / r.width;
      if (event.ctrlKey) { const x = (event.clientX - r.left) * k, y = (event.clientY - r.top) * k, s = Math.min(5, Math.max(1, m.s * Math.exp(-event.deltaY * 0.01))); m.tx = x - (x - m.tx) * s / m.s; m.ty = y - (y - m.ty) * s / m.s; m.s = s; }
      else { m.tx -= event.deltaX * k; m.ty -= event.deltaY * k; }
      magnifyClamp(m); applyMagnification();
    }, {passive: false});
    function suppressReleaseClick() {
      suppressClickUntil = Infinity;
      window.addEventListener('pointerup', () => { suppressClickUntil = Date.now() + 350; }, {once: true, capture: true});
      window.addEventListener('pointercancel', () => { suppressClickUntil = Date.now() + 350; }, {once: true, capture: true});
    }
    /* AppWidgetResizeFrame: handles grow or shrink the span in whole cells (66% threshold) between the provider's
       minimum resize span and the grid; neighbours move aside with the reorder solver and the result persists. */
    let resizeState = null;
    screen.addEventListener('pointerdown', event => {
      const handle = event.target.closest('[data-resize-edge]');
      if (!handle) {
        if (ui.resizeWidget && ui.view === 'home' && !event.target.closest('[data-resize-frame]')) { ui.resizeWidget = null; viewport.querySelectorAll('.home-widget.resizing').forEach(node => { node.classList.remove('resizing'); node.querySelector('[data-resize-frame]')?.remove(); }); }
        return;
      }
      event.preventDefault(); event.stopPropagation();
      const widget = data.homeWidgets[ui.page].find(item => item.id === ui.resizeWidget), metrics = gridMetrics();
      if (!widget || !metrics) return;
      const span = widgetSize(widget);
      resizeState = {pointerId: event.pointerId, edge: handle.dataset.resizeEdge, x: event.clientX, y: event.clientY, widget, metrics, start: {x: widget.x, y: widget.y, w: span.width, h: span.height}, min: span.resize, rect: null, solution: null};
      try { screen.setPointerCapture(event.pointerId); } catch {}
    }, true);
    window.addEventListener('pointermove', event => {
      if (!resizeState || event.pointerId !== resizeState.pointerId) return;
      event.preventDefault();
      const r = resizeState, k = screen.getBoundingClientRect().width / screen.clientWidth || 1, dx = (event.clientX - r.x) / k, dy = (event.clientY - r.y) / k, start = r.start;
      let {x, y, w, h} = start;
      if (r.edge === 'right') w = JBLauncher.resizeSpan(start.w, dx, r.metrics.cellW, r.min.minWidth, 4 - start.x);
      if (r.edge === 'left') { w = JBLauncher.resizeSpan(start.w, -dx, r.metrics.cellW, r.min.minWidth, start.x + start.w); x = start.x + start.w - w; }
      if (r.edge === 'bottom') h = JBLauncher.resizeSpan(start.h, dy, r.metrics.cellH, r.min.minHeight, 4 - start.y);
      if (r.edge === 'top') { h = JBLauncher.resizeSpan(start.h, -dy, r.metrics.cellH, r.min.minHeight, start.y + start.h); y = start.y + start.h - h; }
      if (r.rect && r.rect.x === x && r.rect.y === y && r.rect.w === w && r.rect.h === h) return;
      // Shortcut cells under the new area must be able to move away, as in CellLayout.createAreaForResize.
      const list = JBLauncher.items(data.homePages[ui.page], data.homeWidgets[ui.page], widgetSize);
      const solution = JBLauncher.solve(list, {key: `w${r.widget.id}`, x, y, w, h}, [Math.sign(dx), Math.sign(dy)]);
      if (!solution) return;
      r.rect = {x, y, w, h}; r.solution = solution;
      const node = reorderElement(`w${r.widget.id}`);
      if (node) node.style.gridArea = `${y + 1} / ${x + 1} / span ${h} / span ${w}`;
      showReorder(solution);
    });
    const endResize = event => {
      if (!resizeState || event.pointerId !== resizeState.pointerId) return;
      const r = resizeState; resizeState = null;
      if (r.rect && r.solution) {
        data.homePages[ui.page] = JBLauncher.apply(data.homePages[ui.page], data.homeWidgets[ui.page], r.solution.moves);
        Object.assign(r.widget, {x: r.rect.x, y: r.rect.y, width: r.rect.w, height: r.rect.h}); save();
      }
      suppressClickUntil = Date.now() + 350; render();
    };
    window.addEventListener('pointerup', endResize); window.addEventListener('pointercancel', endResize);
    const activeTouches = new Set();
    window.addEventListener('pointerdown', event => { if (event.pointerType === 'touch') activeTouches.add(event.pointerId); }, true);
    for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, event => activeTouches.delete(event.pointerId), true);
    screen.addEventListener('pointerdown', event => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      if (data.settings.showTouches) { const dot = document.createElement('span'); const rect = screen.getBoundingClientRect(); dot.className = 'touch-indicator'; dot.style.left = `${event.clientX - rect.left}px`; dot.style.top = `${event.clientY - rect.top}px`; screen.append(dot); setTimeout(() => dot.remove(), 400); }
      const widgetList = ui.view === 'home' && !ui.overlay ? event.target.closest('.calw-list') : null;
      const scrollTarget = widgetList || (event.pointerType === 'mouse' && !ui.overlay && !event.target.closest('input, select, textarea, .wallpaper-choice')
        ? (ui.view === 'settings' && event.target.closest('.settings-app .app-content') ? event.target.closest('.settings-app') : event.target.closest('.jbp-scroll,.play-content,.mms-scroll,.people-scroll,.browser-page,.web-tabs,.web-library,.desk-scroll,.gallery-scroll,.cal-scroll,.music-library-scroll,.email-scroll')) : null);
      pointerStart = { x: event.clientX, y: event.clientY, target: event.target, source: dragSource(event.target), pointerType: event.pointerType, pointerId: event.pointerId, downTime: performance.now(), scrollTarget, scrollTop: scrollTarget?.scrollTop || 0, lockDrag: ui.view === 'lock' && !!event.target.closest('.lock-handle'), shadeDragEligible: !ui.overlay && !!event.target.closest('#status-bar'), shadeCloseEligible: ui.overlay === 'shade' && !!event.target.closest('.shade-handle,.shade-top'), pageSwipeEligible: ui.view === 'home' && !ui.overlay && !!event.target.closest('.home-view') && !event.target.closest('.dock, .page-indicators, .home-search'), drawerSwipeEligible: ui.view === 'drawer' && !!event.target.closest('.drawer-page') };
      const qsToggle = ui.overlay === 'shade' ? event.target.closest('[data-qs-toggle]') : null;
      if (qsToggle) homeLongPressTimer = setTimeout(() => { const key = qsToggle.dataset.qsToggle; data.settings[key] = !data.settings[key]; if (data.settings[key]) data.settings.airplane = false; if (key === 'wifi' && data.settings.wifi) data.settings.portableHotspot = false; save(); renderStatus(); renderOverlay(); pointerStart = null; suppressReleaseClick(); }, holdDelay(500));
      if (ui.view === 'home' && event.target.closest('.kk-cling-workspace .cling-shade')) homeLongPressTimer = setTimeout(() => { data.clings.workspace = true; save(); LauncherClings.dismiss(clingLayerRoot().querySelector('[data-cling="workspace"]'), () => { ui.overview = true; render(); }); pointerStart = null; suppressReleaseClick(); }, holdDelay(550));
      if (ui.view === 'home' && !ui.overlay && !ui.overview && event.target.closest('.home-slot') && !pointerStart.source) homeLongPressTimer = setTimeout(() => { ui.overview = true; render(); pointerStart = null; suppressReleaseClick(); }, holdDelay(550));
      if (pointerStart.lockDrag) { clearTimeout(ui.lockReleaseTimer); viewport.querySelectorAll('.lock-chevron').forEach(chevron => chevron.getAnimations().forEach(animation => animation.cancel())); screen.classList.remove('lock-releasing'); screen.classList.add('lock-dragging'); try { screen.setPointerCapture(event.pointerId); } catch {} }
      else if (ui.view === 'lock' && !ui.locked && event.target.closest('.lock-wave')) lockPing();
      kkEach('gestureDown', event, storeContext());
      if (ui.view === 'home' && !ui.overlay) pointerStart.photoStack = event.target.closest('[data-photo-stack]')?.dataset.photoStack || '';
      if (pointerStart.source) dragTimer = setTimeout(() => startDrag(event.clientX, event.clientY), holdDelay(440));
    });
    window.addEventListener('pointermove', event => {
      if (!pointerStart || event.pointerId !== pointerStart.pointerId) return;
      if (dragState) { moveGhost(event.clientX, event.clientY); return; }
      const dx = event.clientX - pointerStart.x, dy = event.clientY - pointerStart.y;
      if (Math.hypot(dx,dy) > dp(9)) { clearTimeout(homeLongPressTimer); clearTimeout(messageHoldTimer); }
      // The wallpaper strip scrolls sideways under a mouse drag as it would under a finger.
      if (kkOffer('gestureMove', event, dx, dy, storeContext())) return;
      if (pointerStart.drawerSwipeEligible && (pointerStart.drawerSwiping || Math.abs(dx) > dp(13) && Math.abs(dx) > Math.abs(dy) * 1.1)) {
        pointerStart.drawerSwiping = true;
        clearTimeout(dragTimer);
        event.preventDefault();
        try { screen.setPointerCapture(event.pointerId); } catch {}
        const page = viewport.querySelector('.drawer-page');
        if (page) { page.style.transition = 'none'; page.style.transform = `translateX(${Math.max(-screen.clientWidth*.65,Math.min(screen.clientWidth*.65,dx))}px)`; }
        return;
      }
      const recentCard = ui.overlay === 'recent' ? pointerStart.target.closest('.recent-item') : ui.overlay === 'shade' ? pointerStart.target.closest('.notification') : null;
      if (recentCard && (pointerStart.recentSwiping || Math.abs(dx) > dp(10) && Math.abs(dx) > Math.abs(dy))) {
        pointerStart.recentSwiping = true;
        suppressClickUntil = Date.now() + 350;
        event.preventDefault();
        try { screen.setPointerCapture(event.pointerId); } catch {}
        recentCard.style.transform = `translateX(${dx}px)`;
        recentCard.style.opacity = String(Math.max(.25, 1 - Math.abs(dx) / 240));
        return;
      }
      if (pointerStart.lockDrag) { event.preventDefault(); pointerStart.lockActive = lockMove(dx, dy); return; }
      if (pointerStart.shadeDragging || pointerStart.shadeDragEligible && dy > dp(9) && dy > Math.abs(dx) || pointerStart.shadeCloseEligible && dy < -dp(9) && -dy > Math.abs(dx)) {
        if (!pointerStart.shadeDragging) { pointerStart.shadeDragging = true; if (ui.overlay !== 'shade') ui.shadeSettings = activeTouches.size >= 2; ui.overlay = 'shade'; renderOverlay(); try { screen.setPointerCapture(event.pointerId); } catch {} }
        event.preventDefault();
        const shade = overlayRoot.querySelector('.notification-shade');
        if (shade) {
          shade.style.animation = 'none';
          shade.style.bottom = 'auto';
          // The panel follows the finger; released, it opens fully to the navigation bar (handled below).
          const full = shadeFullHeight(shade), max = screen.clientHeight - shade.offsetTop - navRoot.offsetHeight;
          shade.style.height = `${Math.max(dp(86.0928), Math.min(max, pointerStart.shadeCloseEligible ? full + dy : dy))}px`;
          overlayRoot.querySelector('.jb-shade-scrim')?.style.setProperty('opacity', String(Math.min(1, shade.offsetHeight / full)));
        }
        return;
      }
      // StackView: a vertical fling on the front picture moves through the stack.
      if (pointerStart.photoStack && (pointerStart.photoSwiping || Math.abs(dy) > dp(7) && Math.abs(dy) > Math.abs(dx) * 1.2)) {
        if (!pointerStart.photoSwiping) { pointerStart.photoSwiping = true; clearTimeout(dragTimer); suppressClickUntil = Date.now() + 350; try { screen.setPointerCapture(event.pointerId); } catch {} }
        event.preventDefault();
        const front = viewport.querySelector(`[data-photo-stack="${CSS.escape(pointerStart.photoStack)}"] .phw-front`);
        if (front) { front.style.transition = 'none'; front.style.transform = `translateY(${Math.max(-60, Math.min(90, dy))}px) rotate(${Math.max(-6, Math.min(6, dy / 15))}deg)`; front.style.opacity = String(Math.max(.35, 1 - Math.abs(dy) / 160)); }
        return;
      }
      if (pointerStart.scrolling) { event.preventDefault(); pointerStart.scrollTarget.scrollTop = pointerStart.scrollTop - dy; return; }
      if (pointerStart.scrollTarget && Math.abs(dy) > dp(7) && Math.abs(dy) > Math.abs(dx)) {
        clearTimeout(dragTimer);
        pointerStart.scrolling = true; screen.classList.add('settings-scrolling');
        try { screen.setPointerCapture(event.pointerId); } catch {}
        suppressClickUntil = Date.now() + 350;
        event.preventDefault(); pointerStart.scrollTarget.scrollTop = pointerStart.scrollTop - dy; return;
      }
      if (pointerStart.swiping) { event.preventDefault(); moveHomePage(dx); return; }
      const distance = Math.hypot(dx, dy);
      if (distance > 9) clearTimeout(dragTimer);
      const horizontal = Math.abs(dx) > Math.abs(dy) * 1.1;
      const quickHomeIcon = ['home','widget'].includes(pointerStart.source?.type) && performance.now() - pointerStart.downTime < 260;
      if (pointerStart.pageSwipeEligible && horizontal && Math.abs(dx) > (pointerStart.source ? 28 : 10) && (!pointerStart.source || quickHomeIcon)) {
        pointerStart.swiping = true;
        screen.classList.add('page-swiping');
        try { screen.setPointerCapture(event.pointerId); } catch {}
        suppressClickUntil = Date.now() + 350;
        event.preventDefault();
        moveHomePage(dx);
        return;
      }
      // A sideways drag in the drawer turns its page however slowly it starts, also from an icon (PagedView takes the
      // gesture past the touch slop, before the long press); the mouse's quick drag to the home screen is a vertical one.
      if (pointerStart.source && event.pointerType === 'mouse' && distance > 8 && !(quickHomeIcon && horizontal) && !(pointerStart.drawerSwipeEligible && horizontal)) startDrag(event.clientX, event.clientY);
    });
    window.addEventListener('pointerup', event => {
      if (!pointerStart || event.pointerId !== pointerStart.pointerId) return;
      clearTimeout(eggTimer); clearTimeout(dragTimer); clearTimeout(homeLongPressTimer); clearTimeout(messageHoldTimer);
      const dx = event.clientX - pointerStart.x, dy = event.clientY - pointerStart.y;
      if (kkOffer('gestureUp', event, dx, dy, storeContext())) return;
      if (pointerStart.photoSwiping) { if (Math.abs(dy) > dp(33)) stepPhotoStack(pointerStart.photoStack, dy > 0 ? 1 : -1); else render(); suppressClickUntil = Date.now() + 350; pointerStart = null; return; }
      if (pointerStart.drawerSwiping) { finishDrawerPage(dx); pointerStart = null; return; }
      if (pointerStart.recentSwiping) {
        const card = pointerStart.target.closest('.recent-item, .notification');
        if (card) {
          card.style.transition = 'transform .16s ease-out, opacity .16s ease-out';
          if (Math.abs(dx) > dp(61)) {
            const id = card.dataset.app;
            card.style.transform = `translateX(${Math.sign(dx || 1) * screen.clientWidth}px)`;
            card.style.opacity = '0';
            setTimeout(() => {
              if (card.classList.contains('notification')) {
                data.notifications = data.notifications.filter(item => item.id !== Number(card.dataset.id));
                save(); renderStatus();
                if (ui.overlay === 'shade') { if (!data.notifications.length) ui.overlay = ''; renderOverlay(); }
                return;
              }
              removeTask(id);
              if (ui.overlay !== 'recent') return;
              if (!ui.recent.length) ui.overlay = '';
              renderOverlay();
            }, 160);
          } else { card.style.transform = ''; card.style.opacity = ''; }
        }
        suppressClickUntil = Date.now() + 350;
        pointerStart = null; return;
      }
      if (pointerStart.shadeDragging) {
        suppressClickUntil = Date.now() + 350;
        const close = pointerStart.shadeCloseEligible ? dy < -dp(61) : dy < dp(83);
        if (close) { ui.overlay = ''; renderOverlay(); }
        else {
          const shade = overlayRoot.querySelector('.notification-shade');
          if (shade) { const height = shade.clientHeight, full = shadeFullHeight(shade); shade.style.removeProperty('height'); shade.style.removeProperty('bottom'); overlayRoot.querySelector('.jb-shade-scrim')?.style.removeProperty('opacity'); shade.animate([{height:`${height}px`},{height:`${full}px`}], {duration:180,easing:'ease-out'}); }
        }
        pointerStart = null; return;
      }
      if (pointerStart.lockDrag) {
        const active = lockMove(dx, dy);
        if (!active && Math.hypot(dx, dy) > dp(7)) suppressClickUntil = Date.now() + 350;
        lockRelease(active);
        pointerStart = null; return;
      }
      if (pointerStart.scrolling) { screen.classList.remove('settings-scrolling'); suppressClickUntil = Date.now() + 350; pointerStart = null; return; }
      if (pointerStart.swiping || pointerStart.pageSwipeEligible && !dragState && Math.abs(dx) > dp(50) && Math.abs(dx) > Math.abs(dy) && (!pointerStart.source || pointerStart.source.type === 'home' && performance.now() - pointerStart.downTime < 260)) {
        finishHomePage(dx); pointerStart = null; return;
      }
      if (!dragState && pointerStart?.source && !['drawer', 'drawer-widget'].includes(pointerStart.source.type) && Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > dp(10)) startDrag(event.clientX, event.clientY);
      if (finishDrag(event.clientX, event.clientY)) { pointerStart = null; return; }
      if (!pointerStart) return;
      if (ui.overlay === 'shade' && pointerStart.target.closest('.notification') && Math.abs(dx) > dp(61)) { const id = Number(pointerStart.target.closest('.notification').dataset.id); data.notifications = data.notifications.filter(n => n.id !== id); save(); renderStatus(); renderOverlay(); pointerStart = null; return; }
      if (!ui.overlay && pointerStart.target.closest('#status-bar') && dy > dp(50)) { ui.overlay = 'shade'; renderOverlay(); }
      pointerStart = null;
    });
    window.addEventListener('pointercancel', () => { kkEach('gestureCancel', storeContext()); clearTimeout(messageHoldTimer); clearTimeout(eggTimer); clearTimeout(dragTimer); clearTimeout(homeLongPressTimer); clearTimeout(dragState?.edgeTimer);clearTimeout(dragState?.folderExitTimer);clearTimeout(dragState?.folderHoverTimer);clearFolderDragFeedback();dragState?.ghost.remove(); clearDragOutlines(); dragState = null; screen.classList.remove('dragging', 'page-swiping', 'settings-scrolling', 'lock-dragging'); if (ui.extraScreen) { stripEmptyScreens(); save(); if (ui.view === 'home') render(); } setHomePage(ui.page); const drawerPage = viewport.querySelector('.drawer-page'); if (drawerPage) drawerPage.style.transform = ''; const lockHandle = viewport.querySelector('.lock-handle'); if (lockHandle) lockHandle.style.removeProperty('--lock-x'); if (pointerStart?.shadeDragging || ui.overlay === 'recent' || ui.overlay === 'shade' || ui.overlay === 'folder') renderOverlay(); pointerStart = null; });
    // ---- The keys ----
    document.addEventListener('keydown', event => {
      const focusedStack = ui.view === 'home' && !ui.overlay && document.activeElement?.closest?.('[data-photo-stack]');
      if (focusedStack && ['ArrowUp','ArrowDown'].includes(event.key)) { event.preventDefault(); const id = focusedStack.dataset.photoStack; stepPhotoStack(id, event.key === 'ArrowDown' ? 1 : -1); viewport.querySelector(`[data-photo-stack="${CSS.escape(id)}"] .phw-front`)?.focus(); return; }
      if (event.target.matches('.recent-item,.web-tab-preview') && ['Enter',' '].includes(event.key)) { event.preventDefault(); event.target.click(); return; }
      // A module's keys (a store app's key is its data key, not a hook).
      if (!ui.view.startsWith('store-') && StoreHost.has(ui.view) && StoreHost.key(event, storeContext())) return;
      if (event.key === 'Escape' || event.key === 'Backspace' && !['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)) { event.preventDefault(); back(); }
      else if (event.key === 'Home' && !['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)) { event.preventDefault(); if (ui.view !== 'lock') home(); }

    });
    // Power and volume keys
    function powerKey() { if (ui.power === 'off') { bootUp(false); return; } if (ui.power || ui.overlay === 'power-progress') return; if(ui.locked){ui.sleeping=!ui.sleeping;lockControls.lock();render();}else if(ui.sleeping||ui.view==='lock'){ui.sleeping=false;home(false);}else lockScreen(); }
    // PhoneWindowManager: holding the key opens GlobalActions only while the screen is on; otherwise it just wakes.
    function powerHold() { if (ui.power || ui.sleeping || ui.overlay === 'power-progress') { powerKey(); return; } ui.overlay = 'power-menu'; render(); }
    for (const key of [document.querySelector('#power-button'), document.querySelector('.power-key')]) { key.addEventListener('click', powerKey); GlobalActions.hold(key, powerHold); }
    function powerOff(reboot) {
      if (ui.activeCall) ui.activeCall = null;
      if (ui.music) ui.music.playing = false;
      ui.overlay = ''; ui.view = 'home'; ui.sub = ''; ui.recent = []; ui.recentState = {}; ui.recentSnapshots = {}; ui.safeMode = false; ui.power = 'off';
      render(); renderPower();
      if (reboot) setTimeout(() => bootUp(true), 900);
    }
    function bootUp(safeMode, booted) {
      booted ||= AndroidBoot.prepare({markup: apps.map(app => appIcon(app[0])).join('')});
      ui.power = 'boot'; ui.safeMode = safeMode; renderPower();
      // Finish after the native movie, or after a requested skip once startup resources are ready.
      let finished = false, stop = () => {};
      const finish = () => { if (finished) return; finished = true; stop(); AndroidBoot.complete('4.4.4'); ui.power = ''; lockScreen(); ui.sleeping = false; if (!ui.locked && ui.view !== 'lock') home(); else render(); renderPower(); lastActivity = Date.now(); };
      stop = GlobalActions.playBoot(powerLayer.firstElementChild, finish, booted);
      return finish;
    }
    /* A fresh tab always shows the image's boot movie, including reduced-motion/private browsing.
       Its exit waits for decoded launcher/keyguard resources; a requested skip cannot reveal unloaded icons. */
    function coldBoot() {
      if (!AndroidBoot.shouldBoot('4.4.4')) return;
      const booted = AndroidBoot.prepare({markup: apps.map(app => appIcon(app[0])).join('')});
      const finish = bootUp(false, booted);
      const skip = event => { off(); if (ui.power !== 'boot') return; event.preventDefault(); event.stopPropagation(); suppressClickUntil = Date.now() + 350; booted.then(finish); };
      const off = () => { powerLayer.removeEventListener('pointerdown', skip); window.removeEventListener('keydown', skip, true); };
      powerLayer.addEventListener('pointerdown', skip); window.addEventListener('keydown', skip, true);
    }
    // Volume keys: the active stream's slider, a 3 s timeout, and a touch anywhere else closes it.
    const volumeLayer = document.createElement('div'); volumeLayer.id = 'volume-layer'; screen.append(volumeLayer);
    let volumePrevious = 0;
    // The panel (kk-volume.js).
    const showVolume = stream => KK.module('volume').api(storeContext()).showVolume(stream), hideVolume = () => KK.module('volume').api(storeContext()).hideVolume();
    const volumeStream = () => VolumePanel.activeStream({inCall: !!ui.activeCall, musicActive: !!ui.music?.playing});
    function volumeKey(direction) {
      const buttons = ClockPrefs.prefs(data).buttons;
      if (ui.overlay === 'clock-ringing' && buttons !== '0') { const b = document.createElement('button'); b.dataset.action = buttons === '1' ? 'alarm-snooze' : 'alarm-dismiss'; viewport.append(b); b.click(); b.remove(); return; }
      if (ui.power) return;
      const stream = volumeStream();
      // With the screen off the keys only reach music that is playing, and no panel is shown.
      if (ui.sleeping && stream !== 'music') return;
      const result = VolumePanel.adjust(data.settings, stream, direction, volumePrevious); volumePrevious = direction;
      save(); renderStatus();
      if (result.vibrate) setTimeout(() => navigator.vibrate?.(VolumePanel.VIBRATE_DURATION), VolumePanel.VIBRATE_DELAY);
      if (!ui.sleeping) showVolume(stream);
    }
    document.addEventListener('pointerdown', event => { if (volumeLayer.firstElementChild && !volumeLayer.contains(event.target) && !event.target.closest?.('.volume-key,.volume-rocker')) hideVolume(); }, true);
    // Held keys repeat after config_keyRepeatTimeout (500 ms) every 50 ms, as key repeats do.
    function bindVolumeKey(element, direction) {
      let delay = 0, repeat = 0;
      const stop = () => { clearTimeout(delay); clearInterval(repeat); };
      element.addEventListener('pointerdown', event => { if (event.button) return; event.preventDefault(); const dir = typeof direction === 'function' ? direction(event) : direction; volumeKey(dir); stop(); delay = setTimeout(() => { repeat = setInterval(() => volumeKey(dir), 50); }, 500); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(type => element.addEventListener(type, stop));
      element.addEventListener('click', event => { if (event.detail === 0) volumeKey(typeof direction === 'function' ? 1 : direction); });
    }
    bindVolumeKey(document.querySelector('#volume-down'), -1);
    bindVolumeKey(document.querySelector('#volume-up'), 1);
    bindVolumeKey(document.querySelector('.volume-rocker'), event => event.offsetY < event.currentTarget.clientHeight / 2 ? 1 : -1);
    const powerLayer = document.createElement('div'); powerLayer.id = 'power-layer'; screen.append(powerLayer);
    function renderPower() { if (ui.power === 'boot' && powerLayer.querySelector('.ga-boot')) return; powerLayer.innerHTML = ui.power === 'off' ? '<div class="ga-off"></div>' : ui.power === 'boot' ? GlobalActions.boot() : ui.safeMode ? GlobalActions.safeMode(key => i18n.t(key)) : ''; }
    screen.addEventListener('pointerdown',()=>{if(ui.sleeping){ui.sleeping=false;suppressClickUntil=Date.now()+350;if(ui.locked)render();else home(false);}},true);
    // ---- The site controls around the phone ----
    // The site controls around the phone: full screen, language, reset
    // Full screen (Fullscreen API): hides the browser chrome on phones and keeps portrait where the browser allows it.
    const fullscreenButton = document.querySelector('#fullscreen-button');
    const fullscreenElement = () => document.fullscreenElement || document.webkitFullscreenElement;
    if (!(document.fullscreenEnabled || document.webkitFullscreenEnabled)) fullscreenButton.hidden = true;
    fullscreenButton.addEventListener('click', () => {
      if (fullscreenElement()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else { const root = document.documentElement, request = root.requestFullscreen || root.webkitRequestFullscreen; Promise.resolve(request.call(root, {navigationUI: 'hide'})).then(() => screen.orientation?.lock?.('portrait')).catch(() => {}); }
    });
    const syncFullscreen = () => {
      const active = !!fullscreenElement(), label = i18n.t(active ? 'Exit full screen' : 'Full screen');
      document.documentElement.classList.toggle('is-fullscreen', active);
      fullscreenButton.title = label; fullscreenButton.setAttribute('aria-label', label);
    };
    document.addEventListener('fullscreenchange', syncFullscreen); document.addEventListener('webkitfullscreenchange', syncFullscreen);
    // The handle slides the header in; it hides again 4 s after the last touch on it.
    let peekTimer = 0;
    const peek = () => { document.documentElement.classList.add('header-peek'); clearTimeout(peekTimer); peekTimer = setTimeout(() => document.documentElement.classList.remove('header-peek'), 4000); };
    document.querySelector('#header-handle').addEventListener('click', peek);
    document.querySelector('.site-header').addEventListener('pointerdown', () => { if (document.documentElement.classList.contains('header-peek')) peek(); });
    document.addEventListener('fullscreenchange', () => { if (!fullscreenElement()) { clearTimeout(peekTimer); document.documentElement.classList.remove('header-peek'); } });
    const languageSelect = document.querySelector('#language-select');
    languageSelect.value = i18n.language;
    languageSelect.addEventListener('change', event => { i18n.setLanguage(event.target.value); location.reload(); });
    document.querySelector('#reset-button').addEventListener('click', () => {
      if (!confirm(i18n.t('Reset all local KitKat simulator data?'))) return;
      resetSimulator();
    });
    // ---- The device clock ----
    let lastWidgetMinute = '';
    setInterval(() => {
      const cpu = screen.querySelector('.dev-cpu'); if (cpu) JBDeveloperOptions.updateCpu(cpu);
      lockControls.tick();
      document.querySelectorAll('.status-clock').forEach(node => { node.textContent = clock(); });
      const now = deviceDate();
      if(!document.hidden && !ui.sleeping && ui.view!=='lock' && !ui.overlay && !ui.activeCall && !dragState && data.settings.sleep>0&&Date.now()-lastActivity>=data.settings.sleep*1000){captureRecentView();lockScreen();lastActivity=Date.now();}
      if(ui.activeCall){
        const dialing=Date.now()<ui.activeCall.connected;
        const elapsed=viewport.querySelector('.incall-elapsed'),state=viewport.querySelector('.incall-state');
        if(elapsed)elapsed.textContent=dialing?'':ICSPhoneCall.duration(ICSPhoneCall.elapsed(ui.activeCall));
        if(state)state.textContent=i18n.t(dialing?'Calling…':ui.activeCall.hold?'On hold':'In call');
      }
      kkEach('second', now, storeContext());
      // Dreams redraw only when the saver moves (each minute) or the slideshow advances; otherwise just the text changes.
      if (ui.overlay === 'dream' && !pointerStart) {
        const key = `${data.settings.daydreamType}:${Math.floor(Date.now() / 60000)}:${Math.floor(Date.now() / 6000)}`, type = data.settings.daydreamType || 'clock';
        const changed = type === 'clock' ? key.split(':')[1] !== ui.dreamKey?.split(':')[1] : type === 'photoframe' ? key !== ui.dreamKey : false;
        if (changed || !ui.dreamKey) { ui.dreamKey = key; renderOverlay(); }
        else { const fresh = document.createElement('div'); fresh.innerHTML = renderDream(); const saver = overlayRoot.querySelector('.jb-dream-saver'), next = fresh.querySelector('.jb-dream-saver'); if (saver && next) { saver.querySelector('.jbclock-time').innerHTML = next.querySelector('.jbclock-time').innerHTML; } }
      }
      const deskTime=document.querySelector('.desk-time');
      if(deskTime) {
        deskTime.textContent=now.toLocaleTimeString(i18n.locale(),{hour:'2-digit',minute:'2-digit',hour12:!data.settings.hour24});
        document.querySelector('.desk-date').textContent=now.toLocaleDateString(i18n.locale(),{weekday:'long',month:'long',day:'numeric'});
      }
      document.querySelectorAll('.analog-clock').forEach(node => {
        node.setAttribute('aria-label', clock());
        node.querySelector('.clock-hour').style.transform = `rotate(${now.getHours() % 12 * 30 + now.getMinutes() / 2}deg)`;
        node.querySelector('.clock-minute').style.transform = `rotate(${now.getMinutes() * 6}deg)`;
      });
      const lockTime = document.querySelector('.lock-time'); if (lockTime) lockTime.textContent = clock();
      const kgClock = viewport.querySelector('.jbk-clock'); if (kgClock && !pointerStart) { const hour24 = !!data.settings.hour24; kgClock.firstChild.textContent = now.toLocaleTimeString(i18n.locale(), {hour: hour24 ? '2-digit' : 'numeric', minute: '2-digit', hour12: !hour24}).replace(/\s?[AaPp]\.?\s?[Mm]\.?$/, ''); }
      tickMusic();
      const minute = stamp => `${stamp.toDateString()} ${stamp.getHours()}:${stamp.getMinutes()}`;
      if (minute(now) !== lastWidgetMinute) {
        lastWidgetMinute = minute(now);
        if (ui.view === 'home' && !ui.overlay && !pointerStart && !dragState && viewport.querySelector('.calw')) render();
      }
    }, 1000);

    kkEach('init', storeContext());
    i18n.translateDOM(document.body);
    render();
    coldBoot();
  }
  document.addEventListener('DOMContentLoaded', start);
})();
