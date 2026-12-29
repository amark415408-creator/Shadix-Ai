/* SHADIX SOUL — Chat Interface with Safe Markdown Rendering */
(() => {
  'use strict';

  const workspace = document.querySelector('.chat-workspace');
  if (!workspace) return;

  let conversationId = Number(workspace.getAttribute('data-conversation-id') || 0);
  let abortController = null;
  const messagesEl = document.getElementById('chat-messages');
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input');
  const stopBtn = document.getElementById('chat-stop-btn');
  const regenBtn = document.getElementById('chat-regenerate-btn');

  function safeUrl(raw) {
    const trimmed = String(raw || '').trim();
    if (/^(https?:\/\/|\/)/i.test(trimmed)) return trimmed;
    return '#';
  }

  function renderSafeMarkdown(text) {
    let html = window.escapeHtml(text || '');
    // Fenced code blocks
    html = html.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) =>
      `<pre data-lang="${lang}"><code>${code}</code></pre>`
    );
    // Inline code
    html = html.replace(/`([^`\n]+)`/g, '<code>$1</code>');
    // Bold & italic
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    // Safe links
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) =>
      `<a href="${safeUrl(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`
    );
    return html.replace(/\n/g, '<br>');
  }

  function appendBubble(role, content, meta = '') {
    messagesEl.querySelector('.chat-empty')?.remove();
    const wrap = document.createElement('div');
    wrap.className = `chat-bubble role-${role}`;
    const body = document.createElement('div');
    body.innerHTML = role === 'assistant' ? renderSafeMarkdown(content) : window.escapeHtml(content).replace(/\n/g, '<br>');
    wrap.appendChild(body);

    const actions = document.createElement('div');
    actions.className = 'bubble-actions';
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn btn-ghost';
    copyBtn.textContent = 'Copy';
    copyBtn.addEventListener('click', () => navigator.clipboard?.writeText(content));
    actions.appendChild(copyBtn);
    if (meta) {
      const m = document.createElement('span');
      m.textContent = meta;
      actions.appendChild(m);
    }
    wrap.appendChild(actions);
    messagesEl.appendChild(wrap);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  async function loadExisting() {
    if (conversationId <= 0) return;
    const res = await window.ShadixAPI(`api/chat.php?conversation_id=${conversationId}`);
    if (res.data.ok && Array.isArray(res.data.messages)) {
      messagesEl.innerHTML = '';
      res.data.messages.forEach((m) => appendBubble(m.role, m.content, m.emotion_state ? `State: ${m.emotion_state}` : ''));
    }
  }

  async function sendMessage(text, regenerate = false) {
    if (!regenerate && !text.trim()) return;
    if (!regenerate) appendBubble('user', text);

    abortController = new AbortController();
    stopBtn.hidden = false;

    try {
      const res = await window.ShadixAPI('api/chat.php', {
        method: 'POST',
        signal: abortController.signal,
        body: JSON.stringify({ conversation_id: conversationId, message: text, regenerate }),
      });
      if (res.data.conversation_id) {
        conversationId = Number(res.data.conversation_id);
        workspace.setAttribute('data-conversation-id', String(conversationId));
      }
      if (res.data.ok) {
        const memCount = Array.isArray(res.data.memories_used) ? res.data.memories_used.length : 0;
        const meta = `${res.data.emotion_state || 'neutral'} · ${res.data.model || res.data.provider || 'ai'}${memCount ? ` · ${memCount} memories` : ''}`;
        appendBubble('assistant', res.data.reply, meta);
        const lbl = document.getElementById('chat-emotion-label');
        if (lbl && res.data.emotion_state) lbl.textContent = res.data.emotion_state;
      } else {
        appendBubble('assistant', res.data.error || 'AI provider is currently unavailable.');
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        appendBubble('assistant', 'Generation stopped.');
      } else {
        appendBubble('assistant', 'Network error while contacting server.');
      }
    } finally {
      stopBtn.hidden = true;
      abortController = null;
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    await sendMessage(text, false);
  });

  stopBtn.addEventListener('click', () => abortController?.abort());
  regenBtn.addEventListener('click', () => sendMessage('', true));
  loadExisting();
})();
