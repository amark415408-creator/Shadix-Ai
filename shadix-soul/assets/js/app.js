/* SHADIX SOUL — Shared Frontend Utilities */
(() => {
  'use strict';

  const csrfMeta = document.querySelector('meta[name="csrf-token"]');
  const csrfToken = csrfMeta ? csrfMeta.getAttribute('content') || '' : '';

  window.ShadixAPI = async function (url, options = {}) {
    const headers = Object.assign({
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'X-CSRF-Token': csrfToken,
    }, options.headers || {});
    const response = await fetch(url, Object.assign({}, options, { headers }));
    const data = await response.json().catch(() => ({ ok: false, error: 'Invalid server response.' }));
    return { status: response.status, ok: response.ok, data };
  };

  window.escapeHtml = function (str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  window.addEventListener('DOMContentLoaded', () => {
    const loader = document.getElementById('page-loader');
    if (loader) {
      setTimeout(() => loader.classList.add('is-hidden'), 180);
    }

    const toggleTheme = async () => {
      const html = document.documentElement;
      const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      html.setAttribute('data-theme', next);
      await window.ShadixAPI('api/settings.php', {
        method: 'POST',
        body: JSON.stringify({ theme: next }),
      }).catch(() => {});
    };

    document.querySelectorAll('#theme-toggle, [data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', toggleTheme);
    });

    // History rename/delete handlers
    document.querySelectorAll('[data-delete-conv]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.getAttribute('data-delete-conv'));
        if (!id || !confirm('Delete this conversation permanently?')) return;
        const res = await window.ShadixAPI('api/history.php', { method: 'DELETE', body: JSON.stringify({ id }) });
        if (res.data.ok) {
          btn.closest('[data-conv-id]')?.remove();
        }
      });
    });

    document.querySelectorAll('[data-rename-conv]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.getAttribute('data-rename-conv'));
        const next = prompt('New conversation title:', btn.getAttribute('data-current-title') || '');
        if (!next || !next.trim()) return;
        const res = await window.ShadixAPI('api/history.php', { method: 'PUT', body: JSON.stringify({ id, title: next.trim() }) });
        if (res.data.ok) window.location.reload();
      });
    });

    // Settings form
    const settingsForm = document.getElementById('settings-form');
    if (settingsForm) {
      settingsForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const theme = document.getElementById('setting-theme').value;
        const payload = {
          theme,
          save_conversations: document.getElementById('setting-save-conv').checked,
          memory_enabled: document.getElementById('setting-memory-enabled').checked,
          reduced_motion: document.getElementById('setting-reduced-motion').checked,
          default_code_language: document.getElementById('setting-code-lang').value,
        };
        const res = await window.ShadixAPI('api/settings.php', { method: 'POST', body: JSON.stringify(payload) });
        const fb = document.getElementById('settings-feedback');
        if (res.data.ok) {
          document.documentElement.setAttribute('data-theme', theme);
          document.body.classList.toggle('reduced-motion', payload.reduced_motion);
          if (fb) fb.textContent = 'Settings saved.';
        } else if (fb) {
          fb.textContent = res.data.error || 'Could not save settings.';
        }
      });
    }

    // Code assistant form
    const codeForm = document.getElementById('code-form');
    if (codeForm) {
      const resultEl = document.getElementById('code-result');
      const sandboxEl = document.getElementById('code-sandbox');
      codeForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const lang = document.getElementById('code-language').value;
        const mode = document.getElementById('code-mode').value;
        const prompt = document.getElementById('code-prompt').value.trim();
        if (!prompt) return;
        resultEl.textContent = 'Contacting configured AI provider...';
        const res = await window.ShadixAPI('api/chat.php', {
          method: 'POST',
          body: JSON.stringify({
            message: `[${mode.toUpperCase()} ${lang.toUpperCase()}]\n${prompt}`,
            context_type: 'code',
            code_language: lang,
          }),
        });
        resultEl.textContent = res.data.ok ? res.data.reply : (res.data.error || 'AI provider unavailable.');
      });
      document.getElementById('code-preview-btn')?.addEventListener('click', () => {
        sandboxEl.srcdoc = document.getElementById('code-prompt').value;
      });
      document.getElementById('code-copy-btn')?.addEventListener('click', () => {
        navigator.clipboard?.writeText(resultEl.textContent || '');
      });
      document.getElementById('code-download-btn')?.addEventListener('click', () => {
        const blob = new Blob([resultEl.textContent || ''], { type: 'text/plain;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `shadix-snippet-${document.getElementById('code-language').value}.txt`;
        a.click();
        URL.revokeObjectURL(a.href);
      });
    }
  });
})();
