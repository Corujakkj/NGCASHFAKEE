// ─── CONTATOS SALVOS ───────────────────────────────────────
const LS_CONTACTS = 'ngcash_contacts_v1';
let _memoryContacts = [];

function readWindowNameContacts() {
  try {
    if (!window.name || !window.name.startsWith('NGCASH_CONTACTS:')) return null;
    return JSON.parse(window.name.slice('NGCASH_CONTACTS:'.length));
  } catch (e) {
    return null;
  }
}

function writeWindowNameContacts(list) {
  try {
    window.name = 'NGCASH_CONTACTS:' + JSON.stringify(list);
  } catch (e) {}
}

function loadContacts() {
  let fromLS = null;
  try {
    const raw = localStorage.getItem(LS_CONTACTS);
    if (raw) fromLS = JSON.parse(raw);
  } catch (e) {}

  if (Array.isArray(fromLS) && fromLS.length) {
    _memoryContacts = fromLS;
    writeWindowNameContacts(fromLS);
    return fromLS;
  }

  const fromWN = readWindowNameContacts();
  if (Array.isArray(fromWN) && fromWN.length) {
    _memoryContacts = fromWN;
    try { localStorage.setItem(LS_CONTACTS, JSON.stringify(fromWN)); } catch (e) {}
    return fromWN;
  }

  return _memoryContacts;
}

function persistContacts(list) {
  _memoryContacts = Array.isArray(list) ? list : [];
  writeWindowNameContacts(_memoryContacts);
  try {
    localStorage.setItem(LS_CONTACTS, JSON.stringify(_memoryContacts));
  } catch (e) {}
}

function saveContact() {
  const name  = document.getElementById('f-receiver').value.trim();
  const rcpf  = document.getElementById('f-rcpf').value.trim();
  const rbank = document.getElementById('f-rbank').value.trim();
  if (!name) { showToast('Informe o nome do destinatário antes de salvar'); return; }

  const list = [...loadContacts()];
  const dup  = list.find(c => c.name === name && c.rcpf === rcpf);
  if (dup) { showToast('Contato já salvo'); return; }

  list.unshift({ id: Date.now(), name, rcpf, rbank });
  persistContacts(list);
  renderContacts();
  showToast('Contato salvo ✓');
}

function applyContact(c) {
  document.getElementById('f-receiver').value = c.name;
  document.getElementById('f-rcpf').value     = c.rcpf;
  document.getElementById('f-rbank').value    = c.rbank;
  showToast('Dados preenchidos ✓');
}

function deleteContact(id) {
  const list = loadContacts().filter(c => c.id !== id);
  persistContacts(list);
  renderContacts();
}

function renderContacts() {
  const list = loadContacts();
  const el   = document.getElementById('contactList');
  if (!el) return;
  if (!list.length) {
    el.innerHTML = '<div class="contacts-empty">Nenhum contato salvo ainda.</div>';
    return;
  }
  el.innerHTML = list.map(c => `
    <div class="contact-card" onclick="applyContact(${JSON.stringify(c).replace(/"/g,'&quot;')})">
      <div class="contact-info">
        <div class="contact-name">${esc2(c.name)}</div>
        <div class="contact-sub">${esc2(c.rcpf)} · ${esc2(c.rbank)}</div>
      </div>
      <button type="button" class="contact-del" onclick="event.stopPropagation();deleteContact(${c.id})" title="Remover">×</button>
    </div>
  `).join('');
}

function esc2(s) {
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

const _origGoToForm = goToForm;
goToForm = function() {
  _origGoToForm();
  renderContacts();
};
renderContacts();
// ───────────────────────────────────────────────────────────