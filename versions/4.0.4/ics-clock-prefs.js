/* DeskClock 2.0.3's alarm list menu and Settings on Android 4.0.4 (DeskClockGoogle of IMM76I; docs/plans/4.0.4-catch-up.md,
   item 3). The texts are the APK's (ics-clock-strings.js, docs/tools/clock-prefs-strings.py).
   - AlarmClock's action bar (alarm_list_menu.xml): Done (showAsAction always|withText, the action mode's check, its text
     dropped on a phone) back to the clock, and the overflow's Desk clock, Add alarm and Settings.
   - SettingsActivity (settings.xml, no up caret): Alarm in silent mode (checked while the alarm stream is outside
     MODE_RINGER_STREAMS_AFFECTED, as by default), Alarm volume (VolumePreference on STREAM_ALARM: Settings › Sound ›
     Volumes' Alarms, data.settings.alarmVolume), Snooze duration (snooze_duration_entries 5–30, default 10; its entry as
     the summary), Auto-silence (auto_silence_entries Off / 5–30, default 10; updateAutoSnoozeSummary: "Alarms will
     silence after %d minutes" or Off), Volume buttons (None / Snooze / Dismiss, default 2, a fixed summary) and Set
     default ringtone (AlarmPreference with showSilent, setChangeDefault: the ringtone's title as the summary).
   - What they change here: Snooze waits the snooze duration, an alarm left ringing stops after Auto-silence, the
     volume keys snooze or dismiss a ringing alarm (AlarmAlertFullScreen.dispatchKeyEvent consumes them either way) and
     a new alarm takes the default ringtone. The simulator's alarm makes no sound, so Alarm in silent mode and the volume
     are kept, as 4.3's Alarm volume is. The values live in data.icsClock. */
(() => {
  'use strict';
  const e = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const T = () => window.ClockPrefStrings || {strings: {}, arrays: {}, values: {}};
  const lang = ctx => String(ctx.locale || 'en').slice(0, 2);
  const S = (ctx, key) => { const row = T().strings[key]; return row ? AndroidStrings.pick(row, lang(ctx), row.en || key) : ctx.t(key); };
  const A = (ctx, name) => { const list = T().arrays[name] || {}; return list[lang(ctx)] || list.en || []; };
  const V = name => T().values[name] || [];
  // The image's alarm sounds (desk-clock.js's list); the picker shows Silent first (showSilent, no default item).
  const TONES = ['Cesium', 'Fermium', 'Hassium', 'Neptunium', 'Nobelium', 'Plutonium'];
  function prefs(data) {
    const p = data.icsClock?.prefs || {};
    return {silentMode: p.silentMode !== false, snooze: String(p.snooze ?? '10'), silence: String(p.silence ?? '10'), buttons: String(p.buttons ?? '2'), tone: p.tone || 'Cesium'};
  }
  const set = (data, key, value) => { ((data.icsClock ||= {}).prefs ||= {})[key] = value; };
  const entry = (ctx, list, values, value) => A(ctx, list)[V(values).indexOf(value)] || '';
  function summary(ctx, key) {
    const p = prefs(ctx.data);
    if (key === 'snooze') return entry(ctx, 'snooze_duration_entries', 'snooze_duration_values', p.snooze);
    if (key === 'silence') return p.silence === '-1' ? S(ctx, 'Off') : AndroidStrings.format(S(ctx, 'Auto-silence summary'), Number(p.silence));
    if (key === 'tone') return p.tone === 'Silent' ? S(ctx, 'Silent') : ctx.t(p.tone);
    return '';
  }
  // The alarm list's action bar: Done and the overflow (desk-clock.js draws the list under it).
  function bar(ctx) {
    return `<button type="button" class="desk-ab-done" data-action="clock-done" aria-label="${e(S(ctx, 'Done'))}"><img src="assets/ic_cab_done_holo_dark.png" alt=""></button><button type="button" class="desk-ab-menu" data-action="clock-menu" aria-label="${e(ctx.t('More options'))}"><img src="assets/ic_menu_moreoverflow_normal_holo_dark.png" alt=""></button>`;
  }
  function menu(ctx) {
    const items = [['clock-desk', S(ctx, 'Desk clock')], ['alarm-new', S(ctx, 'Add alarm')], ['cpref-open', S(ctx, 'Settings')]];
    return `<div class="menu-scrim" data-action="close-overlay"></div><div class="holo-menu desk-menu" data-no-translate>${items.map(([action, label]) => `<button data-action="${action}">${e(label)}</button>`).join('')}</div>`;
  }
  function dialog(ctx) {
    const {ui, data} = ctx, d = ui.clockDialog, p = prefs(data);
    if (!d) return '';
    const shell = (title, body, buttons) => `<div class="settings-dialog-scrim" data-action="cpref-dialog" data-id=""></div><div class="settings-dialog desk-dialog cpref-dialog" role="dialog" aria-label="${e(title)}" data-no-translate><h3>${e(title)}</h3>${body}<div class="settings-dialog-actions">${buttons}</div></div>`;
    const cancel = `<button type="button" data-action="cpref-dialog" data-id="">${e(ctx.t('Cancel'))}</button>`;
    const radio = (action, id, label, on) => `<button type="button" class="desk-day cpref-choice" data-action="${action}" data-id="${e(id)}" role="radio" aria-checked="${on}"><span>${e(label)}</span><img src="assets/btn_radio_${on ? 'on' : 'off'}_holo_dark.png" alt=""></button>`;
    if (['snooze', 'silence', 'buttons'].includes(d)) {
      const [title, list, values, value] = d === 'snooze' ? [S(ctx, 'Snooze duration'), 'snooze_duration_entries', 'snooze_duration_values', p.snooze]
        : d === 'silence' ? [S(ctx, 'Auto-silence'), 'auto_silence_entries', 'auto_silence_values', p.silence]
        : [S(ctx, 'Button effect'), 'volume_button_setting_entries', 'volume_button_setting_values', p.buttons];
      return shell(title, `<div class="desk-dialog-scroll">${A(ctx, list).map((label, i) => radio('cpref-pick', V(values)[i], label, V(values)[i] === value)).join('')}</div>`, cancel);
    }
    if (d === 'tone') {
      const current = ui.clockDraft ?? p.tone;
      return shell(S(ctx, 'Set default ringtone'), `<div class="desk-dialog-scroll">${['Silent', ...TONES].map(name => radio('cpref-tone', name, name === 'Silent' ? S(ctx, 'Silent') : ctx.t(name), current === name)).join('')}</div>`, `${cancel}<button type="button" data-action="cpref-save" data-id="tone">${e(ctx.t('OK'))}</button>`);
    }
    if (d === 'volume') {
      const n = ui.clockDraft ?? Number(data.settings.alarmVolume ?? 80);
      return shell(S(ctx, 'Alarm volume'), `<div class="cpref-volume"><img src="assets/ic_audio_alarm.png" alt=""><input type="range" min="0" max="100" value="${n}" data-cpref-volume aria-label="${e(S(ctx, 'Alarm volume'))}"></div>`, `${cancel}<button type="button" data-action="cpref-save" data-id="volume">${e(ctx.t('OK'))}</button>`);
    }
    return '';
  }
  function settings(ctx) {
    const p = prefs(ctx.data);
    const row = (action, id, title, small = '', extra = '') => `<button type="button" class="desk-preference" data-action="${action}" data-id="${id}"><span>${e(title)}${small ? `<small>${e(small)}</small>` : ''}</span>${extra}</button>`;
    const check = on => `<img class="holo-checkbox" src="assets/btn_check_${on ? 'on' : 'off'}_holo_dark.png" alt="" role="checkbox" aria-checked="${on}">`;
    const body = row('cpref-toggle', 'silentMode', S(ctx, 'Alarm in silent mode'), S(ctx, 'Alarm in silent mode summary'), check(p.silentMode))
      + row('cpref-dialog', 'volume', S(ctx, 'Alarm volume'), S(ctx, 'Alarm volume summary'))
      + row('cpref-dialog', 'snooze', S(ctx, 'Snooze duration'), summary(ctx, 'snooze'))
      + row('cpref-dialog', 'silence', S(ctx, 'Auto-silence'), summary(ctx, 'silence'))
      + row('cpref-dialog', 'buttons', S(ctx, 'Volume buttons'), S(ctx, 'Volume buttons summary'))
      + row('cpref-dialog', 'tone', S(ctx, 'Set default ringtone'), summary(ctx, 'tone'));
    return `<div class="app-view desk-app cpref-app"><header class="desk-header"><button data-action="back" aria-label="Back"><img src="assets/clock.png" alt=""></button><h2 data-no-translate>${e(S(ctx, 'Settings'))}</h2></header><div class="desk-scroll desk-preferences" data-no-translate>${body}</div>${dialog(ctx)}</div>`;
  }
  /* A Settings action; returns true when it was one. */
  function handle(action, id, ctx) {
    const {data, ui} = ctx, p = prefs(data);
    switch (action) {
      case 'cpref-open': ui.overlay = ''; ctx.renderOverlay(); ui.clockBack = ui.sub || ''; ui.sub = 'clock-settings'; ui.clockDialog = ''; break;
      case 'cpref-toggle': set(data, id, !p[id]); ctx.save(); break;
      case 'cpref-dialog': ui.clockDialog = id; ui.clockDraft = undefined; break;
      case 'cpref-pick': set(data, ui.clockDialog, id); ui.clockDialog = ''; ctx.save(); break;
      case 'cpref-tone': ui.clockDraft = id; break;
      case 'cpref-save':
        if (ui.clockDraft !== undefined) { if (id === 'volume') data.settings.alarmVolume = Math.max(0, Math.min(100, Number(ui.clockDraft))); else set(data, id, ui.clockDraft); }
        ui.clockDialog = ''; ui.clockDraft = undefined; ctx.save(); break;
      default: return false;
    }
    ctx.render(); return true;
  }
  // The volume slider keeps its value until OK.
  const input = (event, ui) => { if (!event.target.matches?.('[data-cpref-volume]')) return false; ui.clockDraft = Number(event.target.value); return true; };
  function back(ui) {
    if (ui.clockDialog) { ui.clockDialog = ''; ui.clockDraft = undefined; return true; }
    if (ui.sub === 'clock-settings') { ui.sub = ui.clockBack || 'alarms'; return true; }
    return false;
  }
  // The ringing alarm: the snooze length, Auto-silence and what the volume keys do.
  const snoozeMinutes = data => Number(prefs(data).snooze) || 10;
  const silenceMinutes = data => Number(prefs(data).silence);
  const buttons = data => prefs(data).buttons;
  window.ICSClockPrefs = {prefs, summary, bar, menu, settings, dialog, handle, input, back, snoozeMinutes, silenceMinutes, buttons};
})();
