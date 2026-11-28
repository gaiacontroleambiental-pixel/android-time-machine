/* Clock (IMM76I DeskClock.apk), moved out of simulator.js (docs/plans/engine-migration.md). desk-clock.js draws the
   clock face, the alarm list, SetAlarm and the dialogs; this module is the app around it:
   - the alarm list, SetAlarm (time through the framework's TimePickerDialog, ics-calendar.js's pickers), repeat, ringtone
     and label dialogs, Delete alarm
   - AlarmAlertFullScreen: an alarm due rings over whatever is on screen (also over the keyguard), Snooze (10 min) or
     Dismiss; an alarm without repeat days turns itself off once rung
   - the clock face's time and date every second
   - the alarm list's Done and overflow (Desk clock, Add alarm, Settings) and Settings (ics-clock-prefs.js): Snooze
     waits the snooze duration, Auto-silence stops an alarm left ringing, a new alarm takes the default ringtone. */
(() => {
  'use strict';

  function editAlarm(c, id) {
    const {ui, data, render} = c;
    // A new alarm rings the default ringtone (Settings › Set default ringtone).
    ui.alarmDraft=ICSDeskClock.normalize(data.alarms.find(alarm=>alarm.id===Number(id)) || {tone:ICSClockPrefs.prefs(data).tone});
    ui.sub='alarm-edit'; if(ui.overlay){ui.overlay='';c.renderOverlay();} render();
  }
  function checkAlarms(c, now) {
    const {ui, data, save, renderOverlay, clone} = c;
    if(ui.overlay==='clock-ringing')return;
    const alarm=data.alarms.find(alarm=>ICSDeskClock.due(alarm,now));
    if(!alarm)return;
    alarm.lastFiredMinute=Math.floor(now.getTime()/60000);
    delete alarm.snoozedUntil;
    if(!ICSDeskClock.normalize(alarm).days.length)alarm.enabled=false;
    ui.ringingAlarm=clone(alarm); save(); ui.overlay='clock-ringing'; renderOverlay();
    // Auto-silence: an alarm left ringing stops by itself (AlarmKlaxon's timeout).
    clearTimeout(silenceTimer); { const after = ICSClockPrefs.silenceMinutes(data), ringing = ui.ringingAlarm; if (after > 0) silenceTimer = setTimeout(() => { if (ui.overlay === 'clock-ringing' && ui.ringingAlarm === ringing) { ui.overlay = ''; renderOverlay(); c.render(); } }, after * 60000); }
  }
  let silenceTimer = 0;
  const prefsCtx = c => ({data: c.data, ui: c.ui, t: key => c.i18n.t(key), locale: c.i18n.locale(), save: c.save, render: c.render, renderOverlay: c.renderOverlay});

  ICS.register('clock', {
    scroller: '.desk-scroll',
    render(c) { const {data, ui, i18n, deviceDate} = c; if (ui.sub === 'clock-settings') return ICSClockPrefs.settings(prefsCtx(c)); return ICSDeskClock.render(data,ui,key=>i18n.t(key),i18n.locale(),deviceDate()); },
    overlay(c) {
      const {ui, data, i18n, deviceDate} = c;
      if (ui.overlay === 'clock-menu') return ICSClockPrefs.menu(prefsCtx(c));
      if (ui.overlay.startsWith('clock-')) return ICSDeskClock.overlay(ui,key=>i18n.t(key),{hour24:!!data.settings.hour24,locale:i18n.locale(),now:deviceDate()});
    },
    mountOverlay(c, root) { if(c.ui.overlay==='clock-ringing')ICSDeskClock.bindRinging?.(root); },
    action(action, button, c) {
      const {ui, data, save, render, renderOverlay, toast, i18n, deviceDate} = c, {id} = button.dataset;
      if (action.startsWith('cpref-') && ICSClockPrefs.handle(action, id, prefsCtx(c))) return true;
      switch (action) {
        case 'clock-alarms': ui.sub='alarms'; render(); break;
        // AlarmClock's action bar: Done and Desk clock return to the clock, the overflow pops its menu.
        case 'clock-menu': ui.overlay='clock-menu'; renderOverlay(); break;
        case 'clock-done': case 'clock-desk': ui.overlay=''; renderOverlay(); ui.sub=''; render(); break;
        case 'clock-dim': ui.clockDim=!ui.clockDim; render(); break;
        case 'alarm-new': editAlarm(c); break;
        case 'alarm-edit': editAlarm(c, id); break;
        case 'alarm-cancel': ui.alarmDraft=null; ui.sub='alarms'; render(); break;
        case 'alarm-draft-toggle': ui.alarmDraft[id]=!ui.alarmDraft[id]; render(); break;
        // SetAlarm's time preference opens the framework's TimePickerDialog (Holo dark, like DeskClock).
        case 'alarm-field': if(id==='time'){ui.icsPicker=ICSPickers.fromValue('time',ICSDeskClock.normalize(ui.alarmDraft).time,{theme:'dark',setAction:'alarm-time-pick',hour24:!!data.settings.hour24});ui.overlay='icpk';renderOverlay();break;} ui.overlay='clock-'+id; renderOverlay(); break;
        case 'alarm-time-pick': ui.alarmDraft.time=ICSPickers.hhmm(ui.icsPicker); ui.overlay=''; renderOverlay(); render(); break;
        case 'alarm-save': {
          const alarm=ICSDeskClock.normalize(ui.alarmDraft); delete alarm.snoozedUntil; delete alarm.lastFiredMinute;
          const index=data.alarms.findIndex(item=>item.id===alarm.id);
          if(index<0){alarm.id=Date.now();data.alarms.push(alarm);}else data.alarms[index]=alarm;
          save(); ui.alarmDraft=null; ui.sub='alarms'; render(); toast('Alarm set'); break;
        }
        case 'alarm-delete': ui.overlay='clock-delete'; renderOverlay(); break;
        case 'alarm-confirm-delete': data.alarms=data.alarms.filter(alarm=>alarm.id!==ui.alarmDraft.id); save(); ui.alarmDraft=null; ui.overlay=''; ui.sub='alarms'; render(); break;
        case 'alarm-snooze': {
          const alarm=data.alarms.find(item=>item.id===ui.ringingAlarm.id);
          const minutes=ICSClockPrefs.snoozeMinutes(data);
          if(alarm){alarm.enabled=true;alarm.snoozedUntil=deviceDate().getTime()+minutes*60000;save();}
          ui.overlay='';render();{const message=ICSDeskClock.snoozeMessage(new Date(alarm?.snoozedUntil||deviceDate().getTime()+minutes*60000),{hour24:!!data.settings.hour24,locale:i18n.locale()},minutes);if(message)toast(message);}break;
        }
        case 'alarm-dismiss': ui.overlay=''; render(); break;
        case 'alarm-ctx-toggle': { const alarm = data.alarms.find(item => item.id === Number(id)); if (alarm) { alarm.enabled = !ICSDeskClock.normalize(alarm).enabled; delete alarm.snoozedUntil; } save(); ui.overlay = ''; renderOverlay(); render(); break; }
        case 'alarm-ctx-delete': ui.overlay = 'clock-ctx-delete'; renderOverlay(); break;
        case 'alarm-ctx-delete-ok': data.alarms = data.alarms.filter(alarm => alarm.id !== Number(id)); save(); ui.overlay = ''; ui.clockCtx = null; renderOverlay(); render(); break;
        case 'alarm-toggle': { const alarm = data.alarms.find(item => item.id === Number(id)); if (alarm) { alarm.enabled = !alarm.enabled; delete alarm.snoozedUntil; } save(); render(); break; }
        default: return false;
      }
      return true;
    },
    submit(form, values, c) {
      const {ui, render} = c;
      switch (form.dataset.form) {
        case 'alarm-days': ui.alarmDraft.days=values.getAll('days').map(Number);ui.overlay='';render();break;
        case 'alarm-tone': ui.alarmDraft.tone=String(values.get('tone'));ui.overlay='';render();break;
        case 'alarm-label': ui.alarmDraft.label=String(values.get('label')||'').trim();ui.overlay='';render();break;
        default: return false;
      }
      return true;
    },
    // A long press on an alarm opens its context menu.
    contextmenu(event, c) {
      const {ui, data, renderOverlay} = c, row = ui.view === 'clock' && ui.sub === 'alarms' && !ui.overlay && event.target.closest?.('[data-alarm-hold]');
      if (!row) return;
      const alarm = data.alarms.find(item => item.id === Number(row.dataset.alarmHold)); if (!alarm) return;
      event.preventDefault(); ui.clockCtx = c.clone(alarm); ui.overlay = 'clock-ctx'; renderOverlay();
    },
    // Alarm volume's slider keeps its value until OK.
    input(event, c) { if (ICSClockPrefs.input(event, c.ui)) return true; },
    back(c) {
      const {ui, render} = c;
      if (ui.overlay) return false;
      if (ui.view === 'clock' && ICSClockPrefs.back(ui)) { render(); return true; }
      if (ui.view === 'clock' && ui.sub === 'alarm-edit') { ui.alarmDraft=null; ui.sub='alarms'; render(); return true; }
      return false;
    },
    // Every second: a due alarm rings; the clock face's time and date follow the device clock.
    tick(c, now = c.deviceDate()) {
      const {data, i18n} = c;
      checkAlarms(c, now);
      const deskTime=document.querySelector('.desk-time');
      if(deskTime) {
        deskTime.textContent=now.toLocaleTimeString(i18n.locale(),{hour:'2-digit',minute:'2-digit',hour12:!data.settings.hour24});
        document.querySelector('.desk-date').textContent=now.toLocaleDateString(i18n.locale(),{weekday:'long',month:'long',day:'numeric'});
      }
    },
    clearData(c) { c.data.alarms=c.clone(c.defaults.alarms); }
  });
})();
