/* Daydream of the 4.4.4 shell (docs/plans/engine-migration.md): the dream that shows (clock, colors, photo frame or
   the Dessert Case) and the touch that ends it, moved out of simulator.js. Settings › Display › Daydream is
   kk-settings.js's. */
(() => {
  'use strict';
  function scope(c) {
    const {overlayRoot, reducedMotion, renderDream, renderOverlay, ui} = c;
    return {
      action(action, button, event) {
        const {id, app, url} = button.dataset;
        switch (action) {
          case 'dream-exit': ui.overlay = ''; renderOverlay(); break;
          default: return false;
        }
        return true;
      },
      overlay() {
        if (ui.overlay === 'dream') {
          overlayRoot.innerHTML = renderDream();
          const dessertDream = overlayRoot.querySelector('[data-kk-dream-dessert]');
          if (dessertDream) requestAnimationFrame(() => { if (dessertDream.isConnected) KKEgg.dessertCase(dessertDream, {reduced: !!reducedMotion?.matches}); });
        } else return false;
        return true;
      }
    };
  }
  /* Moved from kk-core.js (docs/tools/core-move.cjs): the core calls these through dreamApi(c). The
     core's changing bindings (data) are read through the context. */
  function dreamApi(kkc) {
    const {deviceDate, i18n, nextAlarmLabel, safe} = kkc;
    // Dreams: DeskClock Screensaver (dimmed clock that moves every minute), SystemUI Colors and a photo slideshow.
    function renderDream() {
      const type = kkc.data.settings.daydreamType || 'clock', now = deviceDate();
      if (type === 'colors') return '<div class="jb-dream jb-dream-colors" data-action="dream-exit" role="button" tabindex="0" aria-label="Daydream"></div>';
      if (type === 'dessert' && kkc.data.settings.dessertCaseUnlocked) return '<div class="jb-dream kk-dessert" data-kk-dream-dessert data-action="dream-exit" role="button" tabindex="0" aria-label="Daydream"></div>';
      if (type === 'photoframe') { const photo = kkc.data.photos[Math.floor(Date.now() / 6000) % Math.max(1, kkc.data.photos.length)]; return `<div class="jb-dream jb-dream-photo" data-action="dream-exit" role="button" tabindex="0" aria-label="Daydream">${photo ? `<img src="${ICSMedia.image(photo)}" alt="">` : ''}</div>`; }
      const time = now.toLocaleTimeString(i18n.locale(), {hour: kkc.data.settings.hour24 ? '2-digit' : 'numeric', minute: '2-digit', hour12: !kkc.data.settings.hour24}), [hours, rest = ''] = time.split(/[:.]/);
      const spot = Math.floor(Date.now() / 60000) % 4;
      return `<div class="jb-dream jb-dream-clock" data-action="dream-exit" role="button" tabindex="0" aria-label="Daydream"><div class="jb-dream-saver" style="--spot:${spot}"><div class="jbclock-time"><span class="jbclock-hours">${safe(hours)}</span><span class="jbclock-minutes">:${safe(rest.replace(/\s?[^\d].*$/, ''))}</span></div><div class="jbclock-date">${safe(now.toLocaleDateString(i18n.locale(), {weekday: 'short', month: 'short', day: 'numeric'}).toLocaleUpperCase(i18n.locale()))}${nextAlarmLabel() ? ` <img src="assets/jbclock-ic_alarm_small.png" alt="">${safe(nextAlarmLabel())}` : ''}</div></div></div>`;
    }
    return {renderDream};
  }

  const spec = {
    api: c => dreamApi(c),
    action: (name, el, event, c) => scope(c).action(name, el, event),
    overlay: c => scope(c).overlay()
  };
  for (const id of ['dream']) KK.register(id, spec);
})();
