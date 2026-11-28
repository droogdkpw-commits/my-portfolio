/* =========================================================
   SFX — tiny WebAudio sound engine (no audio files)
   ========================================================= */
(function () {
  'use strict';
  var KEY = 'droog_sound';
  var enabled = localStorage.getItem(KEY) !== 'off';
  var ctx = null;
  var noiseBuf = null;

  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch (e) { return null; }
    }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    if (!noiseBuf) {
      var len = Math.floor(ctx.sampleRate * 0.4);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    return ctx;
  }

  document.addEventListener('pointerdown', ensure, { once: true });
  document.addEventListener('keydown', ensure, { once: true });

  function tone(freq, endFreq, dur, type, vol, delay) {
    if (!enabled) return;
    var c = ensure();
    if (!c) return;
    var t0 = c.currentTime + (delay || 0);
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq && endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.04, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol, filterFreq, sweepTo) {
    if (!enabled) return;
    var c = ensure();
    if (!c || !noiseBuf) return;
    var t0 = c.currentTime;
    var src = c.createBufferSource();
    src.buffer = noiseBuf;
    var filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq || 900, t0);
    if (sweepTo) filter.frequency.exponentialRampToValueAtTime(Math.max(80, sweepTo), t0 + dur);
    filter.Q.value = 1.2;
    var gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.035, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(c.destination);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  var SFX = {
    ensure: ensure,
    isOn: function () { return enabled; },
    toggle: function () {
      enabled = !enabled;
      localStorage.setItem(KEY, enabled ? 'on' : 'off');
      if (enabled) { ensure(); tone(520, 880, 0.12, 'sine', 0.04); }
      return enabled;
    },
    flip: function () {
      noise(0.22, 0.03, 700, 2200);
      tone(520, 1040, 0.18, 'triangle', 0.035);
    },
    hover: function () { tone(1400, 1200, 0.04, 'sine', 0.012); },
    open: function () {
      noise(0.3, 0.025, 400, 1600);
      tone(180, 720, 0.3, 'sawtooth', 0.028);
    },
    close: function () {
      noise(0.2, 0.02, 1200, 300);
      tone(640, 180, 0.22, 'sine', 0.03);
    },
    tick: function () { tone(1800, 1600, 0.035, 'square', 0.014); },
    success: function () {
      tone(660, 660, 0.12, 'sine', 0.045);
      tone(990, 990, 0.16, 'sine', 0.04, 0.12);
    },
    error: function () { tone(220, 120, 0.2, 'sawtooth', 0.035); }
  };

  window.SFX = SFX;
  SFX.play = {
    flip: SFX.flip,
    hover: SFX.hover,
    open: SFX.open,
    close: SFX.close,
    tick: SFX.tick,
    success: SFX.success,
    error: SFX.error
  };
})();
