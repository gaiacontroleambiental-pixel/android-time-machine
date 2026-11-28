/* Sound Recorder on Android 4.0.4 (SoundRecorder.apk of IMM76I; docs/plans/4.0.4-catch-up.md). It has no launcher icon:
   Messaging's Attach › Record audio starts it (ics-mms-attach.js, ui.srReturn says where to go back). The screen is
   sound-recorder.js's; here: record, play, stop, Done / Discard, the tick and Back (stop, then leave with or without the
   recording), as 4.3's jb-sound-recorder.js. */
(() => {
  'use strict';
  /* The recording runs until stopped or until the MMS size limit (SoundRecorder.LIMIT seconds, then "Maximum length
     reached"); playback runs to the end of the sample. The view repaints four times a second. */
  function tick(c) {
    const {ui, render} = c;
    clearInterval(ui.srTimer);
    ui.srTimer = setInterval(() => {
      if (ui.view !== 'sound-recorder' || ui.sr.state === 'idle') { clearInterval(ui.srTimer); return; }
      const t = SoundRecorder.progress(ui.sr);
      if (ui.sr.state === 'recording' && t >= SoundRecorder.LIMIT) ui.sr = {...ui.sr, state: 'idle', length: SoundRecorder.LIMIT, interrupted: true, error: 'max_length_reached'};
      else if (ui.sr.state === 'playing' && t >= ui.sr.length) ui.sr = {...ui.sr, state: 'idle'};
      render();
    }, 250);
    render();
  }
  function start(c) { const {ui} = c; if (ui.sr.state === 'recording') return; ui.sr = {...SoundRecorder.initial(), state: 'recording', started: Date.now()}; tick(c); }
  function stop(c) {
    const {ui, render} = c;
    if (ui.sr.state === 'recording') ui.sr = {...ui.sr, state: 'idle', length: Math.max(1, SoundRecorder.progress(ui.sr))};
    else if (ui.sr.state === 'playing') ui.sr = {...ui.sr, state: 'idle'};
    clearInterval(ui.srTimer); render();
  }
  // Back in Messaging: saveSample's result becomes the draft's (or the slide's) audio.
  function finish(c, keep) {
    const {ui, i18n, save, render} = c;
    clearInterval(ui.srTimer);
    const ret = ui.srReturn || {view: 'messaging', sub: ''};
    ui.view = ret.view; ui.sub = ret.sub; ui.thread = ret.thread; ui.icsmaScreen = ret.screen || null; ui.icsmaSlide = ret.slide; ui.srReturn = null;
    if (keep && ui.sr.length > 0) ICSMmsAttach.apply(c.icsmaContext(), ret.target === 'slide' ? 'slide' : 'draft', {audio: SoundRecorder.sample(ui.sr, i18n.language)});
    save(); ui.sr = SoundRecorder.initial(); render();
  }
  ICS.register('sound-recorder', {
    title: 'Sound Recorder',
    render(c) { const {ui, i18n} = c; return SoundRecorder.render(ui.sr ||= SoundRecorder.initial(), i18n.language); },
    action(action, button, c) {
      const {ui} = c;
      switch (action) {
        case 'sr-record': start(c); break;
        case 'sr-play': if (ui.sr.state === 'idle' && ui.sr.length) { ui.sr = {...ui.sr, state: 'playing', started: Date.now(), interrupted: false, error: ''}; tick(c); } break;
        case 'sr-stop': stop(c); break;
        case 'sr-accept': stop(c); finish(c, true); break;
        case 'sr-discard': stop(c); finish(c, false); break;
        default: return false;
      }
      return true;
    },
    back(c) {
      const {ui, render} = c;
      if (ui.view !== 'sound-recorder' || ui.overlay) return false;
      const st = ui.sr.state;
      if (st === 'idle') finish(c, ui.sr.length > 0); else if (st === 'playing') stop(c); else { clearInterval(ui.srTimer); ui.sr = SoundRecorder.initial(); render(); }
      return true;
    }
  });
})();
