// Operation Bar — Bookmarklet
// Source readable. Sera minifié et URL-encodé pour usage en favori.
(function () {
  // CONFIG : URL de ton site déployé. Sera remplacé au runtime par l'install page.
  const SITE_URL = window.__OPERATION_BAR_URL__ || 'https://bar.example.com/';
  
  // Si on est déjà sur le site, juste switcher au tracker
  if (location.hostname === new URL(SITE_URL).hostname) {
    location.href = SITE_URL + '?session=quick';
    return;
  }
  
  // Modal overlay
  const overlay = document.createElement('div');
  overlay.style.cssText = `
    position: fixed; inset: 0; z-index: 999999;
    background: rgba(26, 24, 21, 0.6); backdrop-filter: blur(8px);
    display: flex; align-items: center; justify-content: center;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    animation: ob_fade 0.2s;
  `;
  
  const style = document.createElement('style');
  style.textContent = `
    @keyframes ob_fade { from { opacity: 0 } to { opacity: 1 } }
    @keyframes ob_slide { from { opacity: 0; transform: translateY(20px) } to { opacity: 1; transform: translateY(0) } }
    .ob_modal input, .ob_modal select { box-sizing: border-box; }
    .ob_modal *::selection { background: #7C1F2C; color: white; }
  `;
  document.head.appendChild(style);
  
  const modal = document.createElement('div');
  modal.className = 'ob_modal';
  modal.style.cssText = `
    background: #FAF6EE; color: #1A1815;
    border-radius: 16px; padding: 32px;
    box-shadow: 0 20px 80px rgba(0,0,0,0.3);
    width: 440px; max-width: calc(100vw - 40px);
    animation: ob_slide 0.3s cubic-bezier(0.22, 1, 0.36, 1);
  `;
  
  const subjects = [
    'Torts', 'Contracts', 'Criminal Law/Pro', 'Evidence',
    'Real Property', 'Constitutional Law', 'Civil Procedure',
    'Business Associations', 'Mixed'
  ];
  
  modal.innerHTML = `
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px">
      <div style="width:32px;height:32px;border-radius:50%;background:#7C1F2C;color:white;display:flex;align-items:center;justify-content:center;font-weight:600;font-family:Georgia,serif;font-size:18px">B</div>
      <div>
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.12em;color:#7C1F2C;font-family:'SF Mono',Menlo,monospace">Operation Bar</div>
        <div style="font-weight:600;font-size:15px;color:#1A1815">Logger une session MBE</div>
      </div>
    </div>
    
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:20px">
      <label style="display:flex;flex-direction:column;gap:4px">
        <span style="font-size:10px;text-transform:uppercase;letter-spacing:0.1em;color:#6B6459;font-family:'SF Mono',Menlo,monospace">Questions</span>
        <input id="ob_q" type="number" min="1" max="200" value="25" style="padding:10px;border:1px solid #D8CFC0;border-radius:6px;font-size:14px;background:white">
      </label>
      <label style="display:flex;flex-direction:column;gap:4px">
        <span style="font-size:10px;text-transform:uppercase;letter-spacing:0.1em;color:#6B6459;font-family:'SF Mono',Menlo,monospace">Correctes</span>
        <input id="ob_c" type="number" min="0" max="200" style="padding:10px;border:1px solid #D8CFC0;border-radius:6px;font-size:14px;background:white" autofocus>
      </label>
    </div>
    
    <label style="display:flex;flex-direction:column;gap:4px;margin-top:10px">
      <span style="font-size:10px;text-transform:uppercase;letter-spacing:0.1em;color:#6B6459;font-family:'SF Mono',Menlo,monospace">Matière</span>
      <select id="ob_subj" style="padding:10px;border:1px solid #D8CFC0;border-radius:6px;font-size:14px;background:white">
        ${subjects.map(s => `<option value="${s}">${s}</option>`).join('')}
      </select>
    </label>
    
    <label style="display:flex;flex-direction:column;gap:4px;margin-top:10px">
      <span style="font-size:10px;text-transform:uppercase;letter-spacing:0.1em;color:#6B6459;font-family:'SF Mono',Menlo,monospace">Temps (min, optionnel)</span>
      <input id="ob_t" type="number" min="0" style="padding:10px;border:1px solid #D8CFC0;border-radius:6px;font-size:14px;background:white">
    </label>
    
    <label style="display:flex;flex-direction:column;gap:4px;margin-top:10px">
      <span style="font-size:10px;text-transform:uppercase;letter-spacing:0.1em;color:#6B6459;font-family:'SF Mono',Menlo,monospace">Notes (optionnel)</span>
      <input id="ob_n" type="text" placeholder="Confusion neg per se vs res ipsa" style="padding:10px;border:1px solid #D8CFC0;border-radius:6px;font-size:14px;background:white">
    </label>
    
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:24px">
      <button id="ob_cancel" style="padding:10px 18px;background:transparent;border:1px solid #D8CFC0;border-radius:6px;color:#3D3933;font-size:13px;font-weight:500;cursor:pointer">Annuler</button>
      <button id="ob_save" style="padding:11px 24px;background:#1A1815;color:#F4EFE6;border:1px solid #1A1815;border-radius:6px;font-size:13px;font-weight:500;cursor:pointer;flex:1">Enregistrer & ouvrir le site →</button>
    </div>
    
    <div style="text-align:center;font-size:11px;color:#6B6459;margin-top:14px;font-family:'SF Mono',Menlo,monospace">
      Esc pour annuler · ⏎ pour enregistrer
    </div>
  `;
  
  overlay.appendChild(modal);
  document.body.appendChild(overlay);
  
  const qIn = modal.querySelector('#ob_q');
  const cIn = modal.querySelector('#ob_c');
  const subjIn = modal.querySelector('#ob_subj');
  const tIn = modal.querySelector('#ob_t');
  const nIn = modal.querySelector('#ob_n');
  
  cIn.focus();
  
  const close = () => {
    overlay.remove();
    style.remove();
  };
  
  const save = () => {
    const q = parseInt(qIn.value);
    const c = parseInt(cIn.value);
    if (!q || isNaN(c) || c > q) {
      cIn.style.borderColor = '#B23A48';
      return;
    }
    const url = new URL(SITE_URL);
    url.searchParams.set('mbe', '1');
    url.searchParams.set('q', q);
    url.searchParams.set('c', c);
    url.searchParams.set('subject', subjIn.value);
    if (tIn.value) url.searchParams.set('t', tIn.value);
    if (nIn.value) url.searchParams.set('notes', nIn.value);
    
    // Ouvre dans un nouvel onglet pour ne pas perdre Barbri
    window.open(url.toString(), '_blank');
    close();
  };
  
  modal.querySelector('#ob_cancel').onclick = close;
  modal.querySelector('#ob_save').onclick = save;
  overlay.onclick = (e) => { if (e.target === overlay) close(); };
  document.addEventListener('keydown', function onKey(e) {
    if (e.key === 'Escape') { close(); document.removeEventListener('keydown', onKey); }
    if (e.key === 'Enter' && (e.target === qIn || e.target === cIn || e.target === tIn || e.target === nIn)) {
      e.preventDefault();
      save();
      document.removeEventListener('keydown', onKey);
    }
  });
})();
