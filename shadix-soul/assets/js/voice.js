/* SHADIX SOUL — Voice Assistant (getUserMedia, Web Speech API, SpeechSynthesis) */
(() => {
  'use strict';

  const micBtn = document.getElementById('voice-mic-btn');
  if (!micBtn) return;

  const stopBtn = document.getElementById('voice-stop-btn');
  const muteBtn = document.getElementById('voice-mute-btn');
  const statusEl = document.getElementById('voice-status');
  const avatarEl = document.getElementById('voice-avatar');
  const canvas = document.getElementById('voice-waveform');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const compatNote = document.getElementById('voice-compat-note');

  const langSelect = document.getElementById('voice-language');
  const voiceSelect = document.getElementById('voice-name');
  const rateInput = document.getElementById('voice-rate');
  const pitchInput = document.getElementById('voice-pitch');
  const autoSpeak = document.getElementById('voice-auto-speak');

  let muted = muteBtn.getAttribute('aria-pressed') === 'true';
  let recognition = null;
  let mediaStream = null;
  let audioCtx = null;
  let rafId = null;

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec && compatNote) {
    compatNote.textContent = 'Web Speech Recognition is unavailable in this browser. Text input below always works.';
  }

  function setState(state, label) {
    statusEl.textContent = label;
    avatarEl.classList.remove('state-idle', 'state-listening', 'state-thinking', 'state-speaking');
    avatarEl.classList.add(`state-${state}`);
  }

  function populateVoices() {
    if (!('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    const keep = voiceSelect.value;
    voiceSelect.innerHTML = '<option value="">Browser Default</option>';
    voices.forEach((v) => {
      const opt = document.createElement('option');
      opt.value = v.name;
      opt.textContent = `${v.name} (${v.lang})`;
      if (v.name === keep) opt.selected = true;
      voiceSelect.appendChild(opt);
    });
  }
  if ('speechSynthesis' in window) {
    populateVoices();
    window.speechSynthesis.onvoiceschanged = populateVoices;
  }

  function stopWaveform() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    if (mediaStream) {
      mediaStream.getTracks().forEach((t) => t.stop());
      mediaStream = null;
    }
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function startWaveform(stream) {
    if (!ctx || !canvas) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = new AC();
    const src = audioCtx.createMediaStreamSource(stream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 64;
    src.connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);

    const draw = () => {
      rafId = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(data);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const barW = canvas.width / data.length;
      for (let i = 0; i < data.length; i++) {
        const h = (data[i] / 255) * (canvas.height - 10);
        ctx.fillStyle = i % 2 === 0 ? '#00E5FF' : '#8B5CF6';
        ctx.fillRect(i * barW + 2, (canvas.height - h) / 2, barW - 4, Math.max(4, h));
      }
    };
    draw();
  }

  function speakText(text) {
    if (muted || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = langSelect.value;
    utter.rate = Number(rateInput.value);
    utter.pitch = Number(pitchInput.value);
    const selected = window.speechSynthesis.getVoices().find((v) => v.name === voiceSelect.value);
    if (selected) utter.voice = selected;
    utter.onstart = () => setState('speaking', 'Speaking...');
    utter.onend = () => setState('idle', 'Idle — ready when you are');
    window.speechSynthesis.speak(utter);
  }

  async function processTranscript(text) {
    setState('thinking', `Processing: "${text}"`);
    const res = await window.ShadixAPI('api/chat.php', {
      method: 'POST',
      body: JSON.stringify({ message: text, context_type: 'voice' }),
    });
    const output = res.data.ok ? res.data.reply : (res.data.error || 'AI provider unavailable.');
    setState('idle', output.slice(0, 140));
    if (autoSpeak.checked && res.data.ok) speakText(output);
  }

  micBtn.addEventListener('click', async () => {
    if (!SpeechRec) {
      setState('idle', 'Speech recognition not supported. Use text input below.');
      return;
    }
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      startWaveform(mediaStream);
      recognition = new SpeechRec();
      recognition.lang = langSelect.value;
      recognition.interimResults = false;
      recognition.onstart = () => setState('listening', 'Listening... speak now');
      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript || '';
        stopWaveform();
        if (transcript) processTranscript(transcript);
      };
      recognition.onerror = () => {
        stopWaveform();
        setState('idle', 'Microphone stopped or permission denied.');
      };
      recognition.start();
    } catch {
      stopWaveform();
      setState('idle', 'Microphone permission denied. Use text input below.');
    }
  });

  stopBtn.addEventListener('click', () => {
    recognition?.stop();
    stopWaveform();
    window.speechSynthesis?.cancel();
    setState('idle', 'Stopped');
  });

  muteBtn.addEventListener('click', () => {
    muted = !muted;
    muteBtn.setAttribute('aria-pressed', String(muted));
    muteBtn.textContent = muted ? 'Unmute' : 'Mute';
    if (muted) window.speechSynthesis?.cancel();
  });

  document.getElementById('voice-text-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const el = document.getElementById('voice-text-input');
    const txt = el.value.trim();
    if (!txt) return;
    el.value = '';
    processTranscript(txt);
  });

  rateInput.addEventListener('input', () => { document.getElementById('voice-rate-val').textContent = rateInput.value; });
  pitchInput.addEventListener('input', () => { document.getElementById('voice-pitch-val').textContent = pitchInput.value; });

  document.getElementById('voice-settings-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    await window.ShadixAPI('api/voice.php', {
      method: 'POST',
      body: JSON.stringify({
        language: langSelect.value,
        voice_name: voiceSelect.value,
        speech_rate: Number(rateInput.value),
        speech_pitch: Number(pitchInput.value),
        auto_speak_replies: autoSpeak.checked,
        muted,
      }),
    });
    setState('idle', 'Voice settings saved.');
  });
})();
