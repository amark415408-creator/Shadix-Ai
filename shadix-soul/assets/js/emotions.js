/* SHADIX SOUL — Emotion Response State Controls */
(() => {
  'use strict';

  const avatar = document.getElementById('emotion-avatar');
  const form = document.getElementById('emotion-form');
  if (!avatar || !form) return;

  const stateInput = document.getElementById('emotion-state-input');
  const activeLabel = document.getElementById('emotion-active-label');
  const intensity = document.getElementById('emotion-intensity');
  const intensityVal = document.getElementById('emotion-intensity-val');

  function applyState(state, label) {
    stateInput.value = state;
    activeLabel.textContent = label || state;
    avatar.className = `avatar-core state-${state} state-idle`;
    document.querySelectorAll('.state-chip').forEach((chip) => {
      chip.classList.toggle('is-active', chip.getAttribute('data-state') === state);
    });
  }

  document.querySelectorAll('.state-chip').forEach((chip) => {
    chip.addEventListener('click', () => applyState(chip.getAttribute('data-state'), chip.textContent.trim()));
  });

  intensity.addEventListener('input', () => { intensityVal.textContent = intensity.value; });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const res = await window.ShadixAPI('api/emotions.php', {
      method: 'POST',
      body: JSON.stringify({
        active_state: stateInput.value,
        response_tone: document.getElementById('emotion-tone').value,
        intensity: Number(intensity.value),
        auto_sentiment_detect: document.getElementById('emotion-auto-detect').checked,
        show_emotion_indicator: document.getElementById('emotion-show-indicator').checked,
        avatar_glow_sync: document.getElementById('emotion-glow-sync').checked,
      }),
    });
    if (res.data.ok) {
      activeLabel.textContent = `${stateInput.value} (saved)`;
    }
  });

  document.getElementById('emotion-reset-btn')?.addEventListener('click', async () => {
    const res = await window.ShadixAPI('api/emotions.php', { method: 'DELETE' });
    if (res.data.ok) {
      applyState(res.data.settings.active_state || 'neutral', 'Neutral');
      intensity.value = String(res.data.settings.intensity || 60);
      intensityVal.textContent = intensity.value;
    }
  });

  document.getElementById('sentiment-test-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = document.getElementById('sentiment-sample').value.trim();
    const out = document.getElementById('sentiment-result');
    if (!text) return;
    const res = await window.ShadixAPI('api/emotions.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'detect', text }),
    });
    if (res.data.ok) {
      out.textContent = `Suggested state: ${res.data.result.state} (confidence ${Math.round(res.data.result.confidence * 100)}%). ${res.data.disclaimer}`;
    } else {
      out.textContent = res.data.error || 'Detection failed.';
    }
  });
})();
