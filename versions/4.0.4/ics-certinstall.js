/* Settings › Security › Install from storage on the IMM76I image: CertInstaller's CertInstallerMain
   (Credentials.INSTALL_ACTION) over the demo USB storage's root, which holds one CA certificate and one damaged file
   (docs/plans/4.0.4-catch-up.md, item 5; 4.3's jb-certinstall.js in Ice Cream Sandwich's form):
   - more than one file: CertFileList, an activity of its own under the app's label ("Certificate Installer") listing
     the files (pick_file_pref.xml); none: "No certificate file found in USB storage.";
   - a file that does not parse: "The certificate is invalid.";
   - a good one: name_credential_dialog.xml, "Name the certificate" with Certificate name (the file's name) and "The
     package contains: one CA certificate"; no Credential use spinner before 4.3. An empty name or one with other than
     letters and numbers shows its red error line ("Please enter a name." ...);
   - credential storage needs a PIN or password screen lock first (CredentialStorage's ConfigureKeyGuardDialog: OK opens
     the screen lock choice);
   - then "%s is installed." and the certificate joins the demo credential storage (data.userCredentials).
   Only the simulator's own storage and credential store are touched. */
(() => {
  'use strict';
  const e = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const S = (ctx, key) => { const row = window.StockStrings?.certinstall?.[key]; return row ? AndroidStrings.pick(row, ctx.language, row.en || key) : key; };
  // The demo USB storage's root: what CertInstallerMain finds (*.crt, *.cer, *.p12, *.pfx).
  const STORAGE = [{name: 'OfficeWiFi.crt', valid: true}, {name: 'router-backup.cer', valid: false}];
  const base = file => file.replace(/\.[^.]+$/, '');
  const secure = data => window.ICSLockscreen?.secure ? ICSLockscreen.secure(data) : ['pattern', 'pin', 'password'].includes(data.settings?.screenLock);
  // CertFileList finishes with the installer: back to the page that asked.
  function finish(ctx) {
    const {ui} = ctx;
    ui.certFlow = null; ctx.close();
    if (ui.sub === 'cert-files') { ui.sub = ui.certBack || 'security'; ctx.render(); }
  }
  function start(ctx) {
    const {ui} = ctx;
    ui.certFlow = {};
    if (!STORAGE.length) { ui.certFlow = null; ctx.toast(S(ctx, 'No certificate file found in USB storage.')); return; }
    if (STORAGE.length > 1) { ui.certBack = ui.sub; ui.sub = 'cert-files'; ctx.render(); return; }
    pick(ctx, STORAGE[0].name);
  }
  function pick(ctx, name) {
    const {ui} = ctx, file = STORAGE.find(f => f.name === name);
    ui.certFlow ||= {};
    if (!file || !file.valid) { ctx.toast(S(ctx, 'The certificate is invalid.')); finish(ctx); return; }
    Object.assign(ui.certFlow, {step: 'name', file: file.name, error: '', draft: undefined});
    ctx.open();
  }
  // CertFileList's screen: the files as preferences, titled with their names.
  function page(ctx) {
    if (ctx.ui.sub !== 'cert-files') return null;
    return {title: S(ctx, 'Certificate Installer'), body: STORAGE.map(file => `<button class="settings-row" data-action="cert-pick" data-id="${e(file.name)}"><span class="row-copy">${e(file.name)}</span></button>`).join('')};
  }
  function overlay(ctx) {
    const f = ctx.ui.certFlow; if (!f) return '';
    const box = (title, body, buttons = '') => `<div class="settings-dialog-scrim" data-action="cert-cancel"></div><div class="settings-dialog cert-dialog" role="dialog" aria-label="${e(title)}" data-no-translate><h3>${e(title)}</h3>${body}${buttons ? `<div class="settings-dialog-actions">${buttons}</div>` : ''}</div>`;
    const cancel = `<button data-action="cert-cancel">${e(S(ctx, 'Cancel'))}</button>`;
    if (f.step === 'lock') return box(S(ctx, 'Attention'), `<p>${e(S(ctx, 'You need to set a lock screen PIN or password before you can use credential storage.'))}</p>`, cancel + `<button data-action="cert-lock">${e(S(ctx, 'OK'))}</button>`);
    if (f.step === 'name') return box(S(ctx, 'Name the certificate'), `<div class="cert-form">${f.error ? `<p class="cert-error">${e(S(ctx, f.error))}</p>` : ''}<label>${e(S(ctx, 'Certificate name:'))}<input data-cert-name value="${e(f.draft ?? base(f.file))}" maxlength="64" autocomplete="off"></label><p class="cert-info">${e(S(ctx, 'The package contains:'))}<br>${e(S(ctx, 'one CA certificate'))}</p></div>`, cancel + `<button data-action="cert-ok">${e(S(ctx, 'OK'))}</button>`);
    return '';
  }
  function handle(action, id, ctx) {
    const {ui, data} = ctx, f = ui.certFlow;
    switch (action) {
      case 'cert-install': start(ctx); return true;
      case 'cert-pick': pick(ctx, id); return true;
      case 'cert-cancel': finish(ctx); return true;
      case 'cert-lock': finish(ctx); ctx.lockSettings(); return true;
      case 'cert-ok': {
        if (!f) return true;
        const name = String(ctx.root.querySelector('[data-cert-name]')?.value || '').trim();
        f.draft = name;
        if (!name) { f.error = 'Please enter a name.'; ctx.open(); return true; }
        if (!/^[\p{L}\p{N}]+$/u.test(name)) { f.error = 'Please enter a name that contains only letters and numbers.'; ctx.open(); return true; }
        if (!secure(data)) { f.step = 'lock'; ctx.open(); return true; }
        data.userCredentials = [...(data.userCredentials || []).filter(c => c.name !== name), {name, file: f.file, kind: 'ca', installed: Date.now()}];
        ctx.save(); finish(ctx); ctx.toast(AndroidStrings.format(S(ctx, '%s is installed.'), name)); return true;
      }
      default: return false;
    }
  }
  // Back on the file list leaves the installer.
  function back(ctx) { if (ctx.ui.sub !== 'cert-files') return false; finish(ctx); return true; }
  window.ICSCertInstall = {STORAGE, start, page, overlay, handle, back};
})();
