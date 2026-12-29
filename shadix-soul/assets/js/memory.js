/* SHADIX SOUL — Persistent Memory Management */
(() => {
  'use strict';

  const listEl = document.getElementById('memory-list');
  const form = document.getElementById('memory-form');
  if (!listEl || !form) return;

  const idInput = document.getElementById('memory-id');
  const catInput = document.getElementById('memory-category');
  const keyInput = document.getElementById('memory-key');
  const valInput = document.getElementById('memory-value');
  const impInput = document.getElementById('memory-importance');
  const cancelBtn = document.getElementById('memory-cancel-edit');
  const titleEl = document.getElementById('memory-form-title');
  const searchEl = document.getElementById('memory-search');
  const toggleEl = document.getElementById('memory-enabled-toggle');

  async function loadMemories(q = '') {
    const res = await window.ShadixAPI(`api/memory.php?q=${encodeURIComponent(q)}`);
    if (!res.data.ok) {
      listEl.textContent = res.data.error || 'Could not load memories.';
      return;
    }
    const items = res.data.items || [];
    if (items.length === 0) {
      listEl.innerHTML = '<p class="empty-copy">No saved memories yet.</p>';
      return;
    }
    listEl.innerHTML = items.map((m) => `
      <div class="history-row" data-mem-id="${m.id}">
        <div>
          <strong>${window.escapeHtml(m.memory_key)}</strong>
          <p>${window.escapeHtml(m.memory_value)}</p>
          <span class="muted">${window.escapeHtml(m.category)} &middot; Importance ${m.importance}/5</span>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn-ghost" data-edit="${m.id}">Edit</button>
          <button type="button" class="btn btn-ghost danger-text" data-del="${m.id}">Delete</button>
        </div>
      </div>
    `).join('');

    items.forEach((m) => {
      listEl.querySelector(`[data-edit="${m.id}"]`)?.addEventListener('click', () => {
        idInput.value = String(m.id);
        catInput.value = m.category;
        keyInput.value = m.memory_key;
        valInput.value = m.memory_value;
        impInput.value = String(m.importance);
        titleEl.textContent = 'Edit Memory';
        cancelBtn.hidden = false;
      });
      listEl.querySelector(`[data-del="${m.id}"]`)?.addEventListener('click', async () => {
        if (!confirm('Delete this memory?')) return;
        const del = await window.ShadixAPI('api/memory.php', { method: 'DELETE', body: JSON.stringify({ id: m.id }) });
        if (del.data.ok) loadMemories(searchEl.value);
      });
    });
  }

  function resetForm() {
    idInput.value = '';
    form.reset();
    titleEl.textContent = 'Add Memory';
    cancelBtn.hidden = true;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const editingId = Number(idInput.value || 0);
    const payload = {
      id: editingId,
      category: catInput.value,
      memory_key: keyInput.value.trim(),
      memory_value: valInput.value.trim(),
      importance: Number(impInput.value || 3),
      is_active: true,
    };
    const res = await window.ShadixAPI('api/memory.php', {
      method: editingId > 0 ? 'PUT' : 'POST',
      body: JSON.stringify(payload),
    });
    if (res.data.ok) {
      resetForm();
      loadMemories(searchEl.value);
    } else {
      alert(res.data.error || 'Could not save memory.');
    }
  });

  cancelBtn.addEventListener('click', resetForm);
  searchEl.addEventListener('input', () => loadMemories(searchEl.value));
  toggleEl?.addEventListener('change', () => {
    window.ShadixAPI('api/settings.php', { method: 'POST', body: JSON.stringify({ memory_enabled: toggleEl.checked }) });
  });

  loadMemories();
})();
