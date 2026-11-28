/* Settings › Security's Trusted credentials and Clear credentials on the IMM76I image (docs/plans/4.0.4-catch-up.md,
   ICS-only extras):
   - TrustedCredentialsSettings (trusted_credentials.xml): the System and User tabs; trusted_credential.xml rows (the
     subject's O over its CN, a check box that shows whether the certificate is trusted). System lists the image's CA
     store (system-cacerts.js, docs/tools/system-cacerts.py), User the certificates installed through CertInstaller.
     A touch opens SslCertificate's view in a "Security certificate" dialog with OK and Disable / Enable (System) or
     Remove (User), each asking first.
   - Clear credentials (CredentialStorage's reset dialog): "Attention", "Remove all the contents?", then "Credential
     storage is erased."; only while the storage holds something (the user certificates).
   Texts: stock-strings.js, group credentials. Only the simulator's own credential store is touched. */
(() => {
  'use strict';
  const e = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const S = (ctx, key) => { const row = window.StockStrings?.credentials?.[key]; return row ? AndroidStrings.pick(row, ctx.language, row.en || key) : key; };
  const system = () => window.SystemCaCerts || [];
  const user = data => (data.userCredentials || []).map(c => [`user:${c.name}`, c.name, c.file || '', c.name, '', '', c.name, '', '', '', '']);
  const disabled = data => data.disabledCaCerts || [];
  const find = (data, alias) => system().find(c => c[0] === alias) || user(data).find(c => c[0] === alias);
  function page(ctx) {
    const {ui, data} = ctx; if (ui.sub !== 'trusted-creds') return null;
    const tab = ui.credTab === 'user' ? 'user' : 'system', list = tab === 'system' ? system() : user(data);
    const tabs = `<div class="cred-tabs" role="tablist">${[['system', 'System'], ['user', 'User']].map(([id, key]) => `<button role="tab" aria-selected="${id === tab}" class="${id === tab ? 'on' : ''}" data-action="cred-tab" data-id="${id}">${e(S(ctx, key))}</button>`).join('')}</div>`;
    const rows = list.map(c => { const on = tab === 'user' || !disabled(data).includes(c[0]); return `<button class="settings-row cred-row" data-action="cred-open" data-id="${e(c[0])}"><span class="row-copy">${e(c[1])}${c[2] ? `<small>${e(c[2])}</small>` : ''}</span><img class="holo-checkbox" src="assets/btn_check_${on ? 'on' : 'off'}_holo_dark.png" alt="" role="checkbox" aria-checked="${on}"></button>`; }).join('');
    return {title: S(ctx, 'Trusted credentials'), body: tabs + `<div class="cred-list">${rows}</div>`};
  }
  function overlay(ctx) {
    const {ui, data} = ctx, d = ui.credDialog; if (!d) return '';
    const box = (title, body, buttons) => `<div class="settings-dialog-scrim" data-action="cred-close"></div><div class="settings-dialog cred-dialog" role="dialog" aria-label="${e(title)}" data-no-translate><h3>${e(title)}</h3>${body}<div class="settings-dialog-actions">${buttons}</div></div>`;
    if (d.kind === 'reset') return box(S(ctx, 'Attention'), `<p>${e(S(ctx, 'Remove all the contents?'))}</p>`, `<button data-action="cred-close">${e(S(ctx, 'Cancel'))}</button><button data-action="cred-reset-ok">${e(S(ctx, 'OK'))}</button>`);
    const c = find(data, d.alias); if (!c) return '';
    const isUser = c[0].startsWith('user:'), off = disabled(data).includes(c[0]);
    if (d.kind === 'ask') {
      const q = isUser ? 'Permanently remove the user CA certificate?' : off ? 'Enable the system CA certificate?' : 'Disable the system CA certificate?';
      return box(S(ctx, 'Security certificate'), `<p>${e(S(ctx, q))}</p>`, `<button data-action="cred-open" data-id="${e(c[0])}">${e(S(ctx, 'Cancel'))}</button><button data-action="cred-apply" data-id="${e(c[0])}">${e(S(ctx, 'OK'))}</button>`);
    }
    // SslCertificate.inflateCertificateView: Issued to, Issued by (Common name, Organization, Organizational unit), Validity.
    const date = iso => iso ? new Date(`${iso}T12:00:00Z`).toLocaleDateString(ctx.locale, {year: 'numeric', month: 'short', day: 'numeric'}) : '';
    const line = (key, value) => `<div class="cred-line"><span>${e(S(ctx, key))}</span><b>${e(value)}</b></div>`;
    const part = key => `<h4>${e(S(ctx, key))}</h4>`;
    const view = `<div class="cred-view">${part('Issued to:')}${line('Common name:', c[3])}${line('Organization:', c[4])}${line('Organizational unit:', c[5])}${part('Issued by:')}${line('Common name:', c[6])}${line('Organization:', c[7])}${line('Organizational unit:', c[8])}${part('Validity:')}${line('Issued on:', date(c[9]))}${line('Expires on:', date(c[10]))}</div>`;
    const action = isUser ? 'Remove' : off ? 'Enable' : 'Disable';
    return box(S(ctx, 'Security certificate'), view, `<button data-action="cred-ask" data-id="${e(c[0])}">${e(S(ctx, action))}</button><button data-action="cred-close">${e(S(ctx, 'OK'))}</button>`);
  }
  function handle(action, id, ctx) {
    const {ui, data} = ctx;
    switch (action) {
      case 'cred-tab': ui.credTab = id; ctx.render(); return true;
      case 'cred-open': ui.credDialog = {kind: 'view', alias: id}; ctx.open(); return true;
      case 'cred-ask': ui.credDialog = {kind: 'ask', alias: id}; ctx.open(); return true;
      case 'cred-apply': {
        if (id.startsWith('user:')) data.userCredentials = (data.userCredentials || []).filter(c => `user:${c.name}` !== id);
        else data.disabledCaCerts = disabled(data).includes(id) ? disabled(data).filter(x => x !== id) : [...disabled(data), id];
        ctx.save(); ui.credDialog = null; ctx.close(); ctx.render(); return true;
      }
      case 'cred-close': ui.credDialog = null; ctx.close(); return true;
      case 'creds-reset': ui.credDialog = {kind: 'reset'}; ctx.open(); return true;
      case 'cred-reset-ok': data.userCredentials = []; ctx.save(); ui.credDialog = null; ctx.close(); ctx.render(); ctx.toast(S(ctx, 'Credential storage is erased.')); return true;
      default: return false;
    }
  }
  function back(ctx) {
    const {ui} = ctx;
    if (ui.credDialog) { ui.credDialog = null; ctx.close(); return true; }
    if (ui.sub === 'trusted-creds') { ui.sub = 'security'; ctx.render(); return true; }
    return false;
  }
  window.ICSCredentials = {page, overlay, handle, back};
})();
