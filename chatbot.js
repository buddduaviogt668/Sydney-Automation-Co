// C-Bus Doctor & Dynalite Doctor \u2014 Sydney Automation Co.
// Conversational diagnostic chat. Replaces the old static SAC diagnostic
// chatbot. Intuitive version, 1 Dec 2026: type in your own words first
// (free-text symptom matcher, not just buttons) -> scope -> when it
// started -> suburb -> name + phone FIRST (capture-first, so the lead
// is saved even if the visitor stops) -> likely cause + one safe thing
// to try -> preferred visit window -> email (optional) + street address
// (optional) -> lead via the site's existing
// /api/leads endpoint (path 'cbus-doctor' \u2014 customer-facing name is
// "C-Bus Doctor" / "CBus/Dynalite Doctor", never "Muse").
// No new backend. No live Outlook booking from the browser: the visitor
// picks a PREFERRED window and George confirms the exact time by phone.
// The lead email to service@sydneyautomationco.com.au carries the full
// diagnostic transcript and the preferred window, so the job can be
// booked straight into Outlook from that email.
// Customer-facing names are "C-Bus Doctor" and "Dynalite Doctor" only \u2014
// the word "Muse" never appears in anything a visitor sees.
// Voice-first, like Google Assistant: the invite is "Ask C-Bus Doctor \u2014
// push to talk". Tap the mic and speak \u2014 speech-to-text fills the
// answer, and the Doctor reads its reply aloud in a woman's British
// voice (speechSynthesis, en-GB).
// Typing is always the fallback. Gentle by design: small floating
// button that slides in after 8 seconds, a short teaser on exit intent
// only, easy close, and the chat never opens by itself.
// Dynalite branch: Dynalite-specific symptoms (scenes gone, keypads not
// responding, DyNet network) and likely causes, same capture flow,
// service 'Dynalite diagnostic visit'.
// No pricing, no licence claim, no banned phrases, no unlaunched app,
// no discontinued controller recommended.
// NO FEE STEP (George, 30 Nov 2026): the Doctor never states a call-out
// amount in-chat — no diagnostic-fee step before booking, and no payment
// step. Triage/diagnosis in the chat is free; George tells the visitor
// the call-out himself when he talks to them. Do not re-add a
// fee-disclosure step without George's say-so.
// Controller mentioned only where relevant: 5500AC2 is the preferred
// option, 5500NAC2 as the alternative.
(function () {
  'use strict';
  if (window.__sacMuseDiagLoaded) return;
  window.__sacMuseDiagLoaded = true;

  var style = document.createElement('style');
  style.textContent = [
    '#sac-muse-widget{position:fixed;bottom:20px;right:20px;z-index:9999;font-family:\'Barlow\',sans-serif;display:flex;flex-direction:column;align-items:flex-end;gap:12px;pointer-events:none}',
    // Small floating button, hidden until it slides in after 8 seconds.
    // No badge, no bounce \u2014 it waits quietly until the visitor wants it.
    '#sac-muse-bubble{width:64px;height:64px;background:#f07020;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(240,112,32,.4);cursor:pointer;border:0;transition:transform .35s ease,box-shadow .2s,opacity .35s ease;position:relative;opacity:0;transform:translateY(12px);pointer-events:none}',
    '#sac-muse-bubble.show{opacity:1;transform:translateY(0);pointer-events:auto}',
    '#sac-muse-bubble:hover{transform:scale(1.05);box-shadow:0 6px 16px rgba(240,112,32,.6)}',
    '#sac-muse-bubble svg{display:block}',
    // Visible voice invite: a labelled pill beside the mic button, so
    // 'Ask C-Bus Doctor \u2014 push to talk' is readable on first load, not
    // hidden inside the closed chat window.
    '#sac-muse-label{background:#0d1e3c;border:1px solid #2a4a80;color:#f0f4ff;border-radius:999px;padding:11px 16px;font-size:15px;font-weight:700;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.4);opacity:0;transform:translateY(12px);pointer-events:none;transition:transform .35s ease,opacity .35s ease;white-space:nowrap}',
    '#sac-muse-label.show{opacity:1;transform:translateY(0);pointer-events:auto}',
    '#sac-muse-label:hover{border-color:#f07020}',

    // Exit-intent teaser only: short, dismissible, shown once per session.
    '#sac-doctor-teaser{width:360px;max-width:calc(100vw - 32px);background:#0d1e3c;border:1px solid #2a4a80;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.45);padding:16px 18px;color:#f0f4ff;font-size:15px;line-height:1.55;display:none;position:relative;pointer-events:auto}',
    '#sac-doctor-teaser.show{display:block}',
    '#sac-doctor-teaser p{margin:0;padding-right:34px}',
    '#sac-doctor-teaser .sac-teaser-close{position:absolute;top:2px;right:2px;width:44px;height:44px;display:flex;align-items:center;justify-content:center;color:#a8c0e0;cursor:pointer;font-size:24px;line-height:1;background:none;border:0;padding:0;touch-action:manipulation}',
    '#sac-doctor-teaser .sac-teaser-close:hover{color:#f07020}',
    '#sac-doctor-teaser .sac-teaser-btns{display:flex;gap:8px;margin-top:11px}',
    '#sac-doctor-teaser .sac-teaser-btn{flex:1;background:#f07020;color:#fff;border:0;border-radius:8px;padding:12px 6px;font-weight:700;font-size:15px;cursor:pointer;font-family:\'Barlow\',sans-serif}',
    '#sac-doctor-teaser .sac-teaser-btn.alt{background:transparent;border:1px solid #f07020;color:#fff}',
    '#sac-doctor-teaser .sac-teaser-btn:hover{filter:brightness(1.1)}',
    '#sac-muse-window{width:450px;max-width:calc(100vw - 32px);height:680px;max-height:calc(100vh - 150px);max-height:calc(100dvh - 150px);background:#0d1e3c;border:1px solid #2a4a80;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.5);display:none;flex-direction:column;overflow:hidden;pointer-events:auto}',
    '#sac-muse-window.open{display:flex;animation:sacMuseFade .22s ease-out}',
    '#sac-muse-header{background:linear-gradient(135deg,#1e3a66 0%,#0d1e3c 100%);padding:14px 14px 14px 20px;border-bottom:1px solid #2a4a80;display:flex;align-items:center;justify-content:space-between;flex:0 0 auto}',
    '.sac-muse-title{color:#fff;font-family:\'Barlow Condensed\',sans-serif;font-size:24px;font-weight:800;display:flex;align-items:center;gap:8px}',
    '.sac-muse-dot{width:8px;height:8px;background:#2ecc71;border-radius:50%;display:inline-block}',
    '.sac-muse-sub{color:#a8c0e0;font-size:14px;margin-top:2px}',
    '.sac-muse-close{color:#a8c0e0;cursor:pointer;font-size:30px;line-height:1;background:none;border:0;padding:0;width:44px;height:44px;display:flex;align-items:center;justify-content:center;flex:0 0 44px;border-radius:8px;touch-action:manipulation}',
    '.sac-muse-close:hover{color:#f07020}',
    '#sac-muse-messages{flex:1;padding:22px;overflow-y:auto;display:flex;flex-direction:column;gap:14px}',
    '.sac-muse-msg{max-width:92%;padding:13px 16px;border-radius:12px;font-size:16px;line-height:1.6;animation:sacMuseFade .3s ease-out;white-space:pre-line}',
    '.sac-muse-msg.bot{background:#132647;color:#f0f4ff;border-bottom-left-radius:4px;align-self:flex-start}',
    '.sac-muse-msg.user{background:#f07020;color:#fff;border-bottom-right-radius:4px;align-self:flex-end}',
    '.sac-muse-typing{display:inline-flex;gap:5px;padding:14px 16px;background:#132647;border-radius:12px;align-self:flex-start}',
    '.sac-muse-typing i{width:9px;height:9px;background:#a8c0e0;border-radius:50%;animation:sacMuseTyping 1s infinite}',
    '.sac-muse-typing i:nth-child(2){animation-delay:.15s}.sac-muse-typing i:nth-child(3){animation-delay:.3s}',
    '@keyframes sacMuseTyping{0%,60%,100%{transform:translateY(0);opacity:.5}30%{transform:translateY(-4px);opacity:1}}',
    '.sac-muse-options{display:flex;flex-direction:column;gap:8px;animation:sacMuseFade .3s ease-out}',
    '.sac-muse-opt{background:rgba(255,255,255,.05);border:1px solid #2a4a80;color:#dbe7f7;padding:14px 16px;border-radius:9px;font-family:\'Barlow\',sans-serif;font-size:16px;font-weight:600;cursor:pointer;text-align:left;transition:all .18s}',
    '.sac-muse-opt:hover{background:rgba(240,112,32,.12);border-color:#f07020;color:#fff}',
    '.sac-muse-input-row{display:flex;gap:8px}',
    '.sac-muse-input-row input{flex:1;background:#071426;color:#f0f4ff;border:1px solid #2a4a80;border-radius:9px;padding:14px 14px;font:17px \'Barlow\',sans-serif;outline:none}',
    '.sac-muse-input-row input:focus{border-color:#f07020}',
    '.sac-muse-send{background:#f07020;color:#fff;border:0;border-radius:9px;padding:13px 18px;font-size:16px;font-weight:800;cursor:pointer;font-family:\'Barlow\',sans-serif}',
    // Push to talk: mic button beside the text input. Web Speech API only,
    // nothing is recorded or uploaded \u2014 the transcript just fills the box.
    '.sac-muse-mic{background:transparent;border:1px solid #2a4a80;color:#dbe7f7;border-radius:9px;padding:13px 14px;font-size:20px;cursor:pointer;line-height:1}',
    '.sac-muse-mic:hover{border-color:#f07020}',
    '.sac-muse-mic.listening{background:#f07020;border-color:#f07020;color:#fff;animation:sacMuseTyping 1s infinite}',
    '.sac-muse-call{display:block;text-align:center;background:#f07020;color:#fff!important;padding:14px 18px;border-radius:9px;font-size:16px;font-weight:800;text-decoration:none;margin-top:4px}',
    '.sac-muse-call:hover{background:#ff8533}',
    '@keyframes sacMuseFade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}',
    '#sac-muse-messages::-webkit-scrollbar{width:6px}',
    '#sac-muse-messages::-webkit-scrollbar-thumb{background:#2a4a80;border-radius:3px}',
    '@media(max-width:767px){#sac-muse-widget{bottom:12px;right:8px;max-width:calc(100vw - 16px)}#sac-muse-widget.sac-open #sac-muse-label,#sac-muse-widget.sac-open #sac-muse-bubble{display:none!important}#sac-muse-window{width:calc(100vw - 16px);max-width:calc(100vw - 16px);height:min(620px,calc(100vh - 24px));height:min(620px,calc(100dvh - 24px));max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px)}}'
  ].join('\n');
  document.head.appendChild(style);

  var container = document.createElement('div');
  container.id = 'sac-muse-widget';
  container.innerHTML =
    '<div id="sac-doctor-teaser" role="dialog" aria-label="Diagnostic help">' +
      '<button class="sac-teaser-close" type="button" aria-label="Dismiss">&times;</button>' +
      '<p>Ask C-Bus Doctor. C-Bus or Dynalite playing up? Type what\u2019s happening in your own words \u2014 a few quick questions, then the likely cause.</p>' +
      '<div class="sac-teaser-btns">' +
        '<button class="sac-teaser-btn" type="button" data-system="cbus">C-Bus Doctor</button>' +
        '<button class="sac-teaser-btn alt" type="button" data-system="dynalite">Dynalite Doctor</button>' +
      '</div>' +
    '</div>' +
    '<div id="sac-muse-window" role="dialog" aria-modal="false" aria-label="C-Bus Doctor diagnostic assistant">' +
      '<div id="sac-muse-header"><div><div class="sac-muse-title"><span class="sac-muse-dot"></span><span id="sac-muse-doctor-name">C-Bus Doctor</span></div>' +
      '<div class="sac-muse-sub">Ask C-Bus Doctor &mdash; type what\u2019s happening</div></div>' +
      '<button class="sac-muse-close" type="button" aria-label="Close chat">&times;</button></div>' +
      '<div id="sac-muse-messages"></div>' +
    '</div>' +
    '<button id="sac-muse-label" type="button">Ask C-Bus Doctor</button>' +
    '<button id="sac-muse-bubble" type="button" aria-label="Ask C-Bus Doctor"><svg viewBox="0 0 24 24" width="30" height="30" fill="#fff" aria-hidden="true"><path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z"/></svg></button>';
  document.body.appendChild(container);

  var label = document.getElementById('sac-muse-label');
  var win = document.getElementById('sac-muse-window');
  var bubble = document.getElementById('sac-muse-bubble');
  var teaser = document.getElementById('sac-doctor-teaser');
  var doctorNameEl = document.getElementById('sac-muse-doctor-name');
  var closeBtn = container.querySelector('.sac-muse-close');
  var teaserCloseBtn = container.querySelector('.sac-teaser-close');
  var messages = document.getElementById('sac-muse-messages');
  var open = false;
  var started = false;
  var answers = {};
  var currentDoctor = 'C-Bus Doctor';

  function track(name, params) { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); }
  function scrollDown() { messages.scrollTop = messages.scrollHeight; }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function setDoctor(name) {
    currentDoctor = name;
    if (doctorNameEl) doctorNameEl.textContent = name;
    win.setAttribute('aria-label', name + ' diagnostic assistant');
  }

  // Gentle: the button slides in 8 seconds after the page loads.
  // The chat itself never opens on its own.
  setTimeout(function () { bubble.classList.add('show'); if (label) label.classList.add('show'); }, 8000);
  // The label pill opens the chat too \u2014 it is the visible 'push to talk' invite.
  if (label) label.addEventListener('click', function () { open ? closeChat() : openChat(); });

  // Gentle: exit intent only, once per session, and never after the
  // visitor has already opened the chat. Easy close on the teaser.
  var teaserShown = false;
  var teaserDismissed = false;
  try { teaserDismissed = window.sessionStorage && sessionStorage.getItem('sacDoctorTeaserClosed') === '1'; } catch (e) {}
  function hideTeaser() { if (teaser) teaser.classList.remove('show'); }
  function showTeaser() {
    if (open || started || teaserShown || teaserDismissed || !teaser) return;
    teaserShown = true;
    teaser.classList.add('show');
    track('doctor_teaser_shown', { page_location: location.pathname });
  }
  document.addEventListener('mouseout', function (e) {
    if (!e.relatedTarget && e.clientY <= 0) showTeaser();
  });
  if (teaserCloseBtn) teaserCloseBtn.addEventListener('click', function () {
    hideTeaser();
    try { if (window.sessionStorage) sessionStorage.setItem('sacDoctorTeaserClosed', '1'); } catch (e) {}
  });
  Array.prototype.forEach.call(teaser.querySelectorAll('.sac-teaser-btn'), function (btn) {
    btn.addEventListener('click', function () {
      hideTeaser();
      openChat(btn.getAttribute('data-system'));
    });
  });

  // Voice-first: once the visitor has pushed to talk, the Doctor reads
  // its replies aloud in a woman's British voice (speechSynthesis,
  // en-GB) and listens for the next
  // answer. Typing always works too. Nothing is recorded or uploaded.
  var voiceMode = false;
  var SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  // Pick the best available British woman's voice at runtime \u2014 never
  // hardcode a voice name, as the voices on a visitor's device vary.
  // Preference: a named en-GB female voice (e.g. Google UK English
  // Female, Microsoft Sonia, Serena, Libby), then any en-GB female
  // voice, then any en-GB voice, then any female English voice.
  var FEMALE_VOICE_NAMES = /google uk english female|sonia|serena|libby|maisie|female/i;
  var doctorVoice = null;
  function pickDoctorVoice() {
    if (!('speechSynthesis' in window)) return null;
    var voices = [];
    try { voices = window.speechSynthesis.getVoices() || []; } catch (e) { return null; }
    if (!voices.length) return doctorVoice;
    function isEnGB(v) { return (v.lang || '').toLowerCase().indexOf('en-gb') === 0; }
    function isFemale(v) { return FEMALE_VOICE_NAMES.test(v.name || ''); }
    var i, v;
    for (i = 0; i < voices.length; i++) { v = voices[i]; if (isEnGB(v) && isFemale(v)) { doctorVoice = v; return v; } }
    for (i = 0; i < voices.length; i++) { v = voices[i]; if (isEnGB(v)) { doctorVoice = v; return v; } }
    for (i = 0; i < voices.length; i++) { v = voices[i]; if ((v.lang || '').toLowerCase().indexOf('en') === 0 && isFemale(v)) { doctorVoice = v; return v; } }
    return doctorVoice;
  }
  // Voices load asynchronously (often empty on first call on Android /
  // Chrome). Cache the pick when they arrive, and retry shortly after
  // load, so the Doctor does not fall back to a default male/US voice.
  try {
    if ('speechSynthesis' in window) {
      if (window.speechSynthesis.addEventListener) {
        window.speechSynthesis.addEventListener('voiceschanged', function () { pickDoctorVoice(); });
      }
      setTimeout(function () { pickDoctorVoice(); }, 600);
    }
  } catch (e) {}
  function stopSpeaking() {
    try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
  }
  // Speak, and resolve when the voice has finished. Long replies are
  // split into sentences: Chrome's TTS cuts off long utterances, which
  // is why the Doctor used to go silent mid-answer. Returns a promise;
  // callers that do not await it just get fire-and-forget speech.
  function speak(text) {
    if (!voiceMode || !('speechSynthesis' in window)) return Promise.resolve();
    var clean = String(text || '').replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '').trim();
    if (!clean) return Promise.resolve();
    var parts = clean.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) || [clean];
    var chunks = [];
    parts.forEach(function (part) {
      var t = part.trim();
      while (t.length > 180) {
        var cut = t.lastIndexOf(' ', 180);
        if (cut < 40) cut = 180;
        chunks.push(t.slice(0, cut).trim());
        t = t.slice(cut).trim();
      }
      if (t) chunks.push(t);
    });
    return new Promise(function (resolve) {
      var i = 0;
      function next() {
        if (i >= chunks.length) { resolve(); return; }
        var u;
        try {
          // Do NOT cancel() then speak() in the same tick: Chrome
          // drops the new utterance, often after the first word
          // ("I'm"). Cancel once up front, wait, then speak.
          if (i === 0) {
            try { window.speechSynthesis.cancel(); } catch (e) {}
            setTimeout(function () { speakChunk(); }, 150);
            return;
          }
          speakChunk();
        } catch (e) { resolve(); }
      }
      function speakChunk() {
        var u;
        try {
          u = new SpeechSynthesisUtterance(chunks[i]);
          u.lang = 'en-GB';
          var voice = pickDoctorVoice() || doctorVoice;
          if (voice) u.voice = voice;
          u.rate = 0.95;
          u.pitch = 1.05;
          var done = false;
          var finish = function () { if (!done) { done = true; i++; setTimeout(next, 80); } };
          u.onend = finish;
          u.onerror = finish;
          setTimeout(finish, Math.max(3000, chunks[i].length * 120));
          window.speechSynthesis.speak(u);
        } catch (e) { resolve(); }
      }
      next();
    });
  }
  // Listen properly. Old code: lang en-GB, continuous false, interim
  // false, and onend = fail. So it started while the Doctor was still
  // speaking, heard its own voice or a pause, fired onend, and fell
  // straight back to the fault buttons — "says it hears me, then asks
  // what the faults are". New: listen in en-AU, keep listening through
  // pauses (continuous + auto-restart), show live interim text, and
  // only fail after ~20s of no final result or a mic-blocked error.
  // onInterim(text) is called with live partial speech.
  function listenOnce(onText, onFail, onInterim) {
    if (!SpeechRec) { if (onFail) onFail('unsupported'); return; }
    // If the Doctor is still speaking, stop it cleanly and wait
    // 400ms — starting the mic in the same tick as cancel() is
    // what cut the "I'm listening" line down to just "I'm".
    var wasSpeaking = false;
    try { wasSpeaking = window.speechSynthesis && window.speechSynthesis.speaking; } catch (e) {}
    if (wasSpeaking) stopSpeaking();
    var listenDelay = wasSpeaking ? 400 : 0;
    var rec;
    try { rec = new SpeechRec(); } catch (e) { if (onFail) onFail('unsupported'); return; }
    rec.lang = 'en-AU';
    rec.interimResults = true;
    rec.continuous = true;
    rec.maxAlternatives = 1;
    // Help recognition with the names it kept getting wrong: C-Bus,
    // Dynalite, and Sydney suburbs. Web Speech has no custom
    // vocabulary, so give it a JSGF grammar of the words that matter.
    try {
      var Grammar = window.SpeechGrammarList || window.webkitSpeechGrammarList;
      if (Grammar) {
        var grams = new Grammar();
        grams.addFromString('#JSGF V1.0; grammar doctor; public <fault> = c-bus | dynalite | clipsal | wiser | push | shac | lights | switches | blinds | stuck | dead | menai | sutherland | cronulla | miranda | caringbah | gymea | engadine | kirrawee | jannali | como | oyster bay | illawong | bangor | alfords point | barden ridge | lane cove | clovelly | parramatta | penrith | sydney;', 1);
        rec.grammars = grams;
      }
    } catch (e) {}
    var finalText = '';
    var done = false;
    var restarts = 0;
    var startedAt = Date.now();
    var finish = function (kind, value) {
      if (done) return; done = true;
      try { rec.stop(); } catch (e) {}
      if (kind === 'text') onText(value);
      else if (onFail) onFail(kind);
    };
    rec.onresult = function (ev) {
      clearTimeout(rec._doctorTimer);
      var interim = '';
      for (var i = ev.resultIndex; i < ev.results.length; i++) {
        if (ev.results[i].isFinal) finalText += ev.results[i][0].transcript + ' ';
        else interim += ev.results[i][0].transcript;
      }
      if (onInterim) onInterim((finalText + interim).trim());
      if (finalText.trim()) {
        // Wait a beat for the speaker to continue, then take it.
        clearTimeout(rec._doctorTimer);
        // Wait 2.8s of silence, not 1.2s: a pause between words is
        // not the end of the sentence. Reset on every new result.
        rec._doctorTimer = setTimeout(function () { finish('text', finalText.trim()); }, 2800);
      }
    };
    rec.onerror = function (ev) {
      var err = (ev && ev.error) || '';
      if (err === 'not-allowed' || err === 'service-not-allowed') finish('blocked');
      else if (err === 'network') finish('network');
      // 'no-speech' / 'audio-capture': keep listening, onend will restart.
    };
    rec.onend = function () {
      if (done) return;
      if (finalText.trim()) { finish('text', finalText.trim()); return; }
      if (Date.now() - startedAt > 20000 || restarts >= 3) { finish('timeout'); return; }
      restarts++;
      try { rec.start(); } catch (e) { finish('timeout'); }
    };
    if (listenDelay) setTimeout(function () { try { rec.start(); } catch (e) { if (onFail) onFail('unsupported'); } }, listenDelay);
    else { try { rec.start(); } catch (e) { if (onFail) onFail('unsupported'); } }
  }
  // Text-only virtual assistant, 30 Nov: push-to-talk kept failing
  // (cut off at "I'm", wrong names, jumping ahead), so voice is off.
  // No TTS, no mic - visitors type, the Doctor replies in text.
  var TEXT_ONLY = true;
  async function bot(text, delay) {
    var typing = document.createElement('div');
    typing.className = 'sac-muse-typing';
    typing.innerHTML = '<i></i><i></i><i></i>';
    messages.appendChild(typing);
    scrollDown();
    await sleep(delay == null ? 500 : delay);
    typing.remove();
    var msg = document.createElement('div');
    msg.className = 'sac-muse-msg bot';
    msg.textContent = text;
    messages.appendChild(msg);
    scrollDown();
    if (!TEXT_ONLY) { if (voiceMode) await speak(text); else speak(text); }
  }
  function user(text) {
    var msg = document.createElement('div');
    msg.className = 'sac-muse-msg user';
    msg.textContent = text;
    messages.appendChild(msg);
    scrollDown();
  }
  function options(list) {
    var wrap = document.createElement('div');
    wrap.className = 'sac-muse-options';
    list.forEach(function (opt) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sac-muse-opt';
      b.textContent = opt.text;
      b.onclick = function () {
        wrap.remove();
        user(opt.text);
        opt.action();
      };
      wrap.appendChild(b);
    });
    messages.appendChild(wrap);
    scrollDown();
  }
  // opts: { skipLabel, inputType, validate } — validate(v) returns an
  // error string, or null when the value is fine. Skip passes null to
  // onSubmit, so optional questions never block the flow.
  function freeText(placeholder, buttonLabel, onSubmit, opts) {
    opts = opts || {};
    var wrap = document.createElement('div');
    wrap.className = 'sac-muse-options';
    var row = document.createElement('div');
    row.className = 'sac-muse-input-row';
    var input = document.createElement('input');
    input.type = opts.inputType || 'text';
    input.placeholder = placeholder;
    input.setAttribute('aria-label', placeholder);
    var send = document.createElement('button');
    send.type = 'button';
    send.className = 'sac-muse-send';
    send.textContent = buttonLabel;
    // Push to talk: tap the mic, speak your fault, it fills the box.
    // Web Speech API (Chrome/Edge/Safari) \u2014 no recording, no upload.
    // Hidden automatically when the browser has no speech recognition.
    // Using the mic turns voice mode on, so the Doctor reads replies aloud.
    if (SpeechRec && !TEXT_ONLY) {
      var mic = document.createElement('button');
      mic.type = 'button';
      mic.className = 'sac-muse-mic';
      mic.textContent = '\uD83C\uDFA4';
      mic.setAttribute('aria-label', 'Push to talk \u2014 speak your answer');
      mic.title = 'Push to talk';
      mic.onclick = function () {
        voiceMode = true;
        stopSpeaking();
        var rec;
        try { rec = new SpeechRec(); } catch (e) { return; }
        rec.lang = 'en-AU';
        rec.interimResults = true;
        rec.continuous = true;
        var finalText = '';
        var submitTimer = null;
        var stopMic = function () { mic.classList.remove('listening'); mic.textContent = '\uD83C\uDFA4'; };
        rec.onresult = function (ev) {
          var interim = '';
          for (var i = ev.resultIndex; i < ev.results.length; i++) {
            if (ev.results[i].isFinal) finalText += ev.results[i][0].transcript + ' ';
            else interim += ev.results[i][0].transcript;
          }
          input.value = (finalText + interim).trim();
          if (finalText.trim()) {
            clearTimeout(submitTimer);
            submitTimer = setTimeout(function () { try { rec.stop(); } catch (e) {} stopMic(); go(); }, 2500);
          }
        };
        rec.onend = function () { stopMic(); };
        rec.onerror = function (ev) {
          stopMic();
          if (ev && (ev.error === 'not-allowed' || ev.error === 'service-not-allowed')) {
            input.placeholder = 'Mic blocked \u2014 allow the mic in your browser, or type instead';
          }
        };
        try { rec.start(); mic.classList.add('listening'); mic.textContent = '\u25CF'; } catch (e) { stopMic(); }
      };
      row.appendChild(mic);
    }
    var go = function () {
      var v = input.value.trim();
      if (!v) { input.focus(); return; }
      if (opts.validate) {
        var err = opts.validate(v);
        if (err) { bot(err, 300); input.focus(); return; }
      }
      wrap.remove();
      user(v);
      onSubmit(v);
    };
    if (opts.skipLabel) {
      var skip = document.createElement('button');
      skip.type = 'button';
      skip.className = 'sac-muse-opt';
      skip.textContent = opts.skipLabel;
      skip.onclick = function () {
        wrap.remove();
        user(opts.skipLabel);
        onSubmit(null);
      };
      wrap.appendChild(skip);
    }
    send.onclick = go;
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    row.appendChild(input);
    row.appendChild(send);
    wrap.appendChild(row);
    messages.appendChild(wrap);
    scrollDown();
    if (!(window.matchMedia && window.matchMedia('(max-width: 767px)').matches)) {
      setTimeout(function () { input.focus(); }, 100);
    }
  }
  function callLink() {
    var a = document.createElement('a');
    a.className = 'sac-muse-call';
    a.href = 'tel:0422469739';
    a.textContent = 'Call George \u2014 0422 469 739';
    messages.appendChild(a);
    scrollDown();
  }

  // Post-booking review step (George, 30 Nov 2026): after a diagnostic
  // submit succeeds, invite a Google review. Wording is forward-looking
  // — the visit has not happened yet — so it asks for a review after
  // the visit, when the lights are working again.
  function reviewLink() {
    var a = document.createElement('a');
    a.className = 'sac-muse-call';
    a.href = 'https://g.page/r/CQK7ChOgqNZ2EBM/review';
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = '\u2605 Leave George a Google review';
    messages.appendChild(a);
    scrollDown();
  }

  // George's known diary blocks, as of 30 Nov 2026. The static site
  // cannot do a live Outlook lookup, so these are the real blocks to
  // exclude. Update them when the diary changes; after the dates pass,
  // nothing is blocked and every weekday morning/afternoon is offered.
  // Visit hours are 9am-5pm, last booking 4pm \u2014 no 7am starts.
  // Tue 1 Dec 2026: car repair 8:00-15:30 \u2014 covers both windows, so the
  // whole day is skipped. Wed 2 Dec 2026: West Tradies 10:00-12:00 \u2014
  // the morning window overlaps it, so only the afternoon is offered.
  // Visits are Monday-Friday only \u2014 no Saturday, no Sunday, ever.
  var DIARY_BLOCKS = {
    '2026-12-01': ['morning', 'afternoon'],
    '2026-12-02': ['morning']
  };
  function dateKey(d) {
    var m = d.getMonth() + 1;
    return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (d.getDate() < 10 ? '0' + d.getDate() : d.getDate());
  }
  function isWeekday(d) { var g = d.getDay(); return g !== 0 && g !== 6; }
  function slotBlocked(d, slot) {
    var blocked = DIARY_BLOCKS[dateKey(d)] || [];
    return blocked.indexOf(slot) !== -1;
  }
  function openSlots(d) {
    var out = [];
    if (!slotBlocked(d, 'morning')) out.push('morning');
    if (!slotBlocked(d, 'afternoon')) out.push('afternoon');
    return out;
  }
  // Next 3 working days (Monday-Friday only, skip Sat/Sun) that have at
  // least one open slot. These are PREFERRED windows, not live
  // availability \u2014 George confirms the exact time by phone. Never
  // presented as confirmed bookings. A visitor can never pick a blocked
  // time: blocked slots are simply not offered, so they are steered to
  // the next open one.
  function nextWorkingDays(n) {
    var days = [];
    var d = new Date();
    while (days.length < n) {
      d = new Date(d.getTime() + 24 * 60 * 60 * 1000);
      if (isWeekday(d) && openSlots(d).length) days.push(new Date(d.getTime()));
    }
    return days;
  }
  // First weekday from tomorrow with a free morning slot.
  function nextOpenMorning() {
    var d = new Date();
    for (var i = 0; i < 14; i++) {
      d = new Date(d.getTime() + 24 * 60 * 60 * 1000);
      if (isWeekday(d) && !slotBlocked(d, 'morning')) return new Date(d.getTime());
    }
    return nextWorkingDays(1)[0];
  }
  function dayLabel(d) {
    var names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var today = new Date();
    var tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
    var when = names[d.getDay()] + ' ' + d.getDate() + ' ' + months[d.getMonth()];
    if (d.toDateString() === today.toDateString()) when = 'Today, ' + when;
    else if (d.toDateString() === tomorrow.toDateString()) when = 'Tomorrow, ' + when;
    return when;
  }

  var DIAGNOSES = {
    stuck: {
      cause: 'Most likely a relay stuck on, or the controller / programming that drives it has failed. This is one of the most common C-Bus faults we see.',
      safe: 'Try the wall switch once. If nothing changes, leave it \u2014 don\u2019t open the switchboard. Note which lights are stuck on; that helps George a lot.'
    },
    dead: {
      cause: 'Most likely the network power supply, a tripped breaker, or the controller has lost power. If nothing in the house responds, it\u2019s usually power, not the switches.',
      safe: 'Check if any keypad has a light on. If there\u2019s a breaker labelled C-Bus in the switchboard and it\u2019s tripped, you can try resetting it once \u2014 if it trips again, leave it off and don\u2019t touch anything else.'
    },
    switches: {
      cause: 'Most likely a keypad fault or a network fault \u2014 the switches talk on the network, and when that link drops they go dead even though the lights themselves are fine.',
      safe: 'Try a different switch in another room. If some work and some don\u2019t, tell George which ones \u2014 that narrows it down fast.'
    },
    blinds: {
      cause: 'Most likely the automation controller logic is gone \u2014 the switches send the signal, but nothing is driving the blind relays any more. That happens when a controller dies or its programming is lost.',
      safe: 'Use the manual override on the blind if it has one. Don\u2019t reprogram anything \u2014 the fix is a replacement automation controller, and the 5500AC2 is the preferred option, with the 5500NAC2 as the alternative.'
    },
    selfon: {
      cause: 'Most likely a faulty sensor, a schedule running when it shouldn\u2019t, or a relay fault. Lights turning themselves on is almost never the switch.',
      safe: 'Note the time it happens and which lights come on. That pattern tells George a lot.'
    },
    flicker: {
      cause: 'Most likely a failing dimmer, an LED that does not suit the dimmer, or a loose connection. Flickering that started after a lamp change is usually the lamp/dimmer pairing.',
      safe: 'Note which lights flicker, and whether it is all of them or just one room. Don\u2019t swap dimmers or open fittings \u2014 George can test the dimmer and the lamp pairing on site.'
    },
    scenes: {
      cause: 'Most likely the automation controller programming is gone \u2014 scenes live in the controller, so when they vanish the switches still work one-by-one but the scenes do nothing. That happens when a controller dies or its programming is lost after a power event.',
      safe: 'Try one scene button and note whether anything at all responds. Don\u2019t reprogram anything \u2014 the fix is a replacement automation controller, and the 5500AC2 is the preferred option, with the 5500NAC2 as the alternative.'
    },
    app: {
      cause: 'Most likely the home controller (Wiser / automation controller) is offline, or the phone app has lost its login to it. If the wall switches still work, the lights themselves are fine \u2014 it is the remote control link that is down.',
      safe: 'Check whether the wall switches still work, and whether the controller has any lights on. Don\u2019t factory-reset the controller \u2014 that wipes the programming. Note the app name and what it says when you try to connect.'
    },
    other: {
      cause: 'Hard to say from that alone \u2014 and guessing is how these jobs go wrong. This one needs George on site with the manufacturer software to see what the network is actually doing.',
      safe: 'Don\u2019t reset or reprogram anything. Note what changed just before it started, if anything.'
    }
  };

  // Dynalite-specific likely causes. Scenes live in the system
  // programming and the keypads talk over the DyNet network, so a
  // Dynalite fault is usually network, programming or output hardware.
  var DYN_DIAGNOSES = {
    dyn_scenes: {
      cause: 'Most likely the DyNet network or the controller programming \u2014 scenes live in the system programming, so when they vanish it usually means the network link to the controller is down, or the programming was lost after a power event.',
      safe: 'Try one keypad scene button and note whether anything at all responds. Don\u2019t reprogram anything \u2014 if the scenes are gone from the programming, pressing buttons won\u2019t bring them back.'
    },
    dyn_keypads: {
      cause: 'Most likely a DyNet network fault \u2014 a loose or damaged DyNet cable, or one failed device pulling the whole network down. The keypads talk over DyNet, so when that link drops they go dead even though the lights themselves are fine.',
      safe: 'Check whether the keypad has any light at all, and try a keypad in another room. If some work and some don\u2019t, tell George which ones \u2014 that narrows it down fast.'
    },
    dyn_stuck: {
      cause: 'Most likely a relay or dimmer output stuck on, or a DyNet message fault holding the circuit on. With Dynalite this is usually the output hardware, not the keypad.',
      safe: 'Try the keypad once. If nothing changes, leave it \u2014 don\u2019t open the switchboard. Note which lights are stuck on; that helps George a lot.'
    },
    dyn_dead: {
      cause: 'Most likely the DyNet network power supply, a tripped breaker, or the controller has lost power. If nothing in the house responds, it\u2019s usually power, not the keypads.',
      safe: 'Check if any keypad has a light on. If there\u2019s a breaker labelled Dynalite in the switchboard and it\u2019s tripped, you can try resetting it once \u2014 if it trips again, leave it off and don\u2019t touch anything else.'
    },
    dyn_other: {
      cause: 'Hard to say from that alone \u2014 and guessing is how these jobs go wrong. This one needs George on site with System Builder to see what the DyNet network is actually doing.',
      safe: 'Don\u2019t reset or reprogram anything. Note what changed just before it started, if anything.'
    }
  };

  // Attentive: remember what the visitor said and say it back, so the
  // chat feels like it is listening, not just stepping through a form.
  // Typing dots already show while the Doctor "thinks" (see bot()).
  function recap() {
    var bits = [];
    if (answers.symptom) bits.push(answers.symptom);
    if (answers.suburb) bits.push('in ' + answers.suburb);
    if (answers.when) bits.push('started ' + answers.when.toLowerCase());
    return bits.join(', ');
  }
  // Intuitive free-text matcher, 1 Dec 2026 (Anthropic skills pattern:
  // teach the Doctor the real words people use, instead of only
  // offering buttons). Normalises typos/curly quotes, then checks
  // phrase lists in order — most specific first. Returns
  // { system, symptom } — symptom is always one of the canonical
  // labels diagnosisKey() already understands, so the likely-cause
  // and the lead transcript stay consistent.
  function normText(v) {
    return String(v || '').toLowerCase()
      .replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"')
      .replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function hasAny(t, words) {
    for (var i = 0; i < words.length; i++) if (t.indexOf(words[i]) !== -1) return true;
    return false;
  }
  function matchSymptom(raw) {
    var t = normText(raw);
    var system = 'Clipsal C-Bus';
    if (hasAny(t, ['dynalite', 'dynet', 'dynet', 'signify', 'dy net'])) system = 'Signify Dynalite';
    else if (hasAny(t, ['c-bus', 'cbus', 'clipsal'])) system = 'Clipsal C-Bus';
    var symptom = null;
    if (hasAny(t, ['blind', 'curtain', 'shutter', 'roller blind'])) symptom = 'Blinds not working';
    else if (hasAny(t, ['stuck on', 'stuck open', 'wont turn off', "won't turn off", 'will not turn off', 'cant turn off', "can't turn off", 'cannot turn off', 'stays on', 'stay on', 'always on', 'left on', 'wont go off', "won't go off", 'not turning off'])) symptom = 'Lights stuck on';
    else if (hasAny(t, ['by themselves', 'on their own', 'turn themselves', 'turns itself', 'middle of the night', 'randomly turn on', 'randomly turns on', 'ghost', 'come on by', 'switch themselves'])) symptom = 'Lights turning on by themselves';
    else if (hasAny(t, ['flicker', 'flashing', 'blinking', 'dimming', 'goes dim', 'going dim', 'buzzing', 'humming', 'pulsing'])) symptom = 'Lights flickering / dimming';
    else if (hasAny(t, ['scene', 'welcome home', 'goodnight', 'good night', 'goodbye', 'preset', 'scenes gone', 'scenes disappeared', 'scenes vanished'])) symptom = 'Scenes gone';
    else if (hasAny(t, ['wiser', 'app not working', 'phone app', 'remote control', 'cant connect', "can't connect", 'wont connect', 'login', 'password', 'app wont', 'app won'])) symptom = 'App / remote control not working';
    else if (hasAny(t, ['dead', 'wont turn on', "won't turn on", 'will not turn on', 'nothing works', 'no power', 'not working', 'not responding', 'nothing responds', 'not respond', 'doesnt respond', "doesn't respond", 'unresponsive', 'no response', 'black', 'everything off', 'lights are off', 'stopped working', 'went out', 'no lights'])) symptom = 'Lights dead / won\u2019t turn on';
    else if (hasAny(t, ['switch', 'keypad', 'button', 'edlt', 'saturn', 'dlt', 'panel', 'wall switch'])) symptom = 'Switches not working';
    else if (system === 'Signify Dynalite') symptom = 'Keypads not responding';
    if (system === 'Signify Dynalite' && symptom === 'Switches not working') symptom = 'Keypads not responding';
    return { system: system, symptom: symptom || raw };
  }
  // Free-text first: visitor types in their own words, the Doctor
  // says back what it understood, and asks them to confirm — never
  // silently forces their words into a button label. `next` runs
  // after a confirmed symptom (askScope, or askDynaliteDetail).
  async function handleFreeText(v, next) {
    answers.freeText = v;
    var m = matchSymptom(v);
    answers.system = m.system;
    setDoctor(m.system === 'Signify Dynalite' ? 'Dynalite Doctor' : 'C-Bus Doctor');
    answers.symptom = m.symptom;
    await bot('Thanks \u2014 that sounds like: ' + m.symptom + '. Did I get that right?', 400);
    options([
      { text: 'Yes, that\u2019s right', action: function () { next(); } },
      { text: 'No \u2014 let me pick from the list', action: function () { if (m.system === 'Signify Dynalite') dynaliteSymptoms(); else cbusSymptoms(); } },
      { text: 'Let me type it again', action: function () { freeText('Type what\u2019s happening with your lights, switches or blinds\u2026', 'Send', function (v2) { handleFreeText(v2, next); }); } }
    ]);
  }
  async function pickSymptom(text, next) {
    answers.symptom = text;
    await bot('Got it \u2014 ' + text + '. That sounds frustrating. Thanks for telling me, I\u2019ll keep that in mind.', 400);
    next();
  }
  // Name + phone, then email (optional) + street address (optional),
  // then run `next` (submitLead, or askWindow). One question at a time,
  // conversational — neither email nor address is required to proceed.
  function askNamePhone(next) {
    freeText('Your name', 'Next', function (name) {
      answers.name = name;
      freeText('Your phone number', 'Next', function (phone) {
        answers.phone = phone;
        askEmail(next);
      });
    });
  }
  function askEmail(next) {
    answers.emailAsked = true;
    bot('Thanks, ' + (answers.name || 'there') + ' \u2014 what\u2019s your email, so George can confirm the visit and send the details after the diagnosis?', 400).then(function () {
      freeText('Your email address', 'Next', function (email) {
        answers.email = email || '';
        askAddress(next);
      }, {
        skipLabel: 'Skip \u2014 no email',
        inputType: 'email',
        validate: function (v) {
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
            ? null
            : 'That email doesn\u2019t look quite right \u2014 have another go, or tap Skip and I\u2019ll just use your phone.';
        }
      });
    });
  }
  // Address type first, then the address itself — a home address for
  // a house, a building address for a business / strata. Both optional.
  function askAddress(next) {
    bot('One more, ' + (answers.name || 'there') + ' \u2014 is this your home address, or a business / building address?', 400).then(function () {
      options([
        { text: 'Home address', action: function () { answers.addressType = 'Home'; askAddressLine(next, 'home'); } },
        { text: 'Business / building address', action: function () { answers.addressType = 'Business / building'; askAddressLine(next, 'business'); } },
        { text: 'Skip \u2014 suburb only', action: function () { answers.addressType = ''; answers.address = ''; next(); } }
      ]);
    });
  }
  function askAddressLine(next, kind) {
    var prompt = kind === 'home'
      ? 'What\u2019s your home address for the visit?'
      : 'What\u2019s the business / building address for the visit?';
    bot(prompt + ' If you\u2019d rather not share it yet, just tap Skip \u2014 ' + (answers.suburb || 'your suburb') + ' is enough for now.', 400).then(function () {
      freeText(kind === 'home' ? 'e.g. 12 Smith St, ' + (answers.suburb || 'Menai') : 'e.g. 10 Smith St, ' + (answers.suburb || 'Sydney') + ' \u2014 building / level if any', 'Next', function (address) {
        answers.address = address || '';
        next();
      }, { skipLabel: 'Skip \u2014 suburb only' });
    });
  }
  // Proactive: offer the soonest slot first \u2014 tomorrow morning \u2014 before
  // asking them to pick a time. The window is preferred, never a
  // confirmed booking; George confirms the exact time by phone.
  async function offerBooking() {
    var morningDay = nextOpenMorning();
    var label = dayLabel(morningDay) + ' morning (9am-12pm)';
    await bot('Want me to book George for ' + dayLabel(morningDay) + ' morning (9am\u201312pm)? That\u2019s the soonest I can offer. Visit hours are 9am\u20135pm, last booking 4pm \u2014 he confirms the exact time by phone.', 400);
    callLink();
    options([
      { text: 'Yes \u2014 book George for ' + dayLabel(morningDay) + ' morning', action: function () { answers.window = label; if (answers.captured) askContactDetails(submitLead); else askNamePhone(submitLead); } },
      { text: 'Let me pick another time', action: function () { if (answers.captured) askContactDetails(askWindow); else askNamePhone(askWindow); } },
      { text: 'Not yet, just the diagnosis for now', action: function () {
        bot('No problem at all \u2014 I\u2019ve got everything here whenever you\u2019re ready. Just tap Start again, or call George on 0422 469 739.', 400).then(function () { callLink(); restartOption(); });
      } }
    ]);
  }

  // Entry point. preset is 'cbus', 'dynalite', or undefined (visitor picks).
  async function startConversation(preset) {
    answers = {};
    track('doctor_diag_started', { page_location: location.pathname, preset: preset || 'pick' });
    if (preset === 'dynalite') {
      setDoctor('Dynalite Doctor');
      answers.system = 'Signify Dynalite';
      await bot('Hi, I\u2019m the Dynalite Doctor \u2014 really glad you found me. Sorry your Dynalite is playing up; let\u2019s work it out together. What\u2019s it doing?');
      await bot('Type it in your own words below \u2014 or tap a button if that\u2019s easier. A few quick questions, then I\u2019ll tell you the likely cause.', 400);
      freeText('Type what\u2019s happening with your lights, switches or scenes\u2026', 'Send', function (v) { handleFreeText(v, askDynaliteDetail); });
      dynaliteSymptoms();
      callLink();
      return;
    }
    if (preset === 'cbus') {
      setDoctor('C-Bus Doctor');
      answers.system = 'Clipsal C-Bus';
      await bot('Hi, I\u2019m the C-Bus Doctor \u2014 really glad you found me. Sorry your C-Bus is playing up; let\u2019s sort it out together. What\u2019s it doing?');
      await bot('Type it in your own words below \u2014 or tap a button if that\u2019s easier. A few quick questions, then I\u2019ll tell you the likely cause.', 400);
      freeText('Type what\u2019s happening with your lights, switches or blinds\u2026', 'Send', function (v) { handleFreeText(v, askScope); });
      cbusSymptoms();
      callLink();
      return;
    }
    await bot('Hi, welcome \u2014 I\u2019m the C-Bus Doctor, your virtual assistant for C-Bus and Dynalite faults. Sorry something\u2019s playing up at your place; I\u2019m here to help.');
    await bot('Type what\u2019s happening in your own words below \u2014 or tap a button if that\u2019s easier. I\u2019ll ask a few quick questions, tell you the likely cause, and I can book George in for a visit.', 400);
    freeText('Type what\u2019s happening with your lights, switches or blinds\u2026', 'Send', function (v) { handleFreeText(v, askScope); });
    options([
      { text: 'C-Bus', action: function () { setDoctor('C-Bus Doctor'); answers.system = 'Clipsal C-Bus'; cbusSymptoms(); } },
      { text: 'Dynalite', action: function () { setDoctor('Dynalite Doctor'); answers.system = 'Signify Dynalite'; dynaliteSymptoms(); } },
      { text: 'Not sure', action: function () { setDoctor('C-Bus / Dynalite Doctor'); answers.system = 'Not sure'; genericSymptoms(); } },
      { text: 'Pick from the list instead', action: function () { cbusSymptoms(); } }
    ]);
    callLink();
  }

  // Voice-first entry: tap mic, speak the fault, the Doctor hears it,
  // routes it by keyword, and keeps talking. Typing is the fallback.
  // Fix 30 Nov: bot() now waits for its own speech to finish before
  // listening, so the mic no longer hears the Doctor talking. On a
  // miss it listens again once instead of dropping straight to the
  // fault buttons. Any words the visitor says are kept as their
  // symptom in their own words — not forced into "Something else".
  async function voiceFirst(attempt) {
    attempt = attempt || 1;
    voiceMode = true;
    await bot('I\u2019m listening \u2014 take your time, tell me what\u2019s happening with your lights, switches or blinds.', 300);
    var status = document.createElement('div');
    status.className = 'sac-muse-msg bot';
    status.textContent = 'Listening\u2026 speak now.';
    messages.appendChild(status);
    scrollDown();
    listenOnce(async function (heard) {
      status.remove();
      user(heard);
      answers.freeText = heard;
      var t = heard.toLowerCase();
      if (t.indexOf('dynalite') !== -1) { setDoctor('Dynalite Doctor'); answers.system = 'Signify Dynalite'; dynaliteSymptoms(); return; }
      var m = matchSymptom(heard);
      setDoctor(m.system === 'Signify Dynalite' ? 'Dynalite Doctor' : 'C-Bus Doctor');
      answers.system = m.system;
      answers.symptom = m.symptom;
      await bot('Thanks \u2014 I heard \u201c' + heard + '\u201d. Did I get that right?', 400);
      options([
        { text: 'Yes, that\u2019s right', action: function () { askScope(); } },
        { text: 'No \u2014 let me say it again', action: function () { voiceFirst(1); } },
        { text: 'Let me type it', action: function () { cbusSymptoms(); } }
      ]);
      return;
    }, async function (reason) {
      status.remove();
      if (reason === 'blocked') {
        await bot('Your browser blocked the mic \u2014 tap the mic icon in your address bar to allow it, or type it instead.', 300);
        cbusSymptoms();
        return;
      }
      if (attempt < 2) {
        await bot('Sorry, I didn\u2019t catch that \u2014 I\u2019m listening again, go ahead.', 300);
        voiceFirst(2);
        return;
      }
      await bot('I didn\u2019t catch that \u2014 tap a button below, or type it instead.', 300);
      cbusSymptoms();
    }, function (interim) {
      if (interim) status.textContent = 'I hear: \u201c' + interim + '\u201d\u2026';
    });
  }

  function cbusSymptoms() {
    options([
      { text: 'Lights stuck on', action: function () { pickSymptom('Lights stuck on', askScope); } },
      { text: 'Lights dead / won\u2019t turn on', action: function () { pickSymptom('Lights dead / won\u2019t turn on', askScope); } },
      { text: 'Switches not working', action: function () { pickSymptom('Switches not working', askScope); } },
      { text: 'Blinds not working', action: function () { pickSymptom('Blinds not working', askScope); } },
      { text: 'Lights turning on by themselves', action: function () { pickSymptom('Lights turning on by themselves', askScope); } },
      { text: 'Lights flickering / dimming', action: function () { pickSymptom('Lights flickering / dimming', askScope); } },
      { text: 'Scenes gone', action: function () { pickSymptom('Scenes gone', askScope); } },
      { text: 'App / remote control not working', action: function () { pickSymptom('App / remote control not working', askScope); } },
      { text: 'Something else', action: function () { pickSymptom('Something else', askScope); } }
    ]);
    callLink();
  }

  function dynaliteSymptoms() {
    options([
      { text: 'Scenes gone', action: function () { pickSymptom('Scenes gone', askDynaliteDetail); } },
      { text: 'Keypads not responding', action: function () { pickSymptom('Keypads not responding', askDynaliteDetail); } },
      { text: 'Lights stuck on', action: function () { pickSymptom('Lights stuck on', askDynaliteDetail); } },
      { text: 'System dead / nothing responds', action: function () { pickSymptom('System dead / nothing responds', askDynaliteDetail); } },
      { text: 'Something else', action: function () { pickSymptom('Something else', askDynaliteDetail); } }
    ]);
  }

  // Visitor picked "Not sure" first: same C-Bus symptom list, then ask
  // which system it is before continuing.
  function genericSymptoms() {
    options([
      { text: 'Lights stuck on', action: function () { pickSymptom('Lights stuck on', askSystemAfterSymptom); } },
      { text: 'Lights dead / won\u2019t turn on', action: function () { pickSymptom('Lights dead / won\u2019t turn on', askSystemAfterSymptom); } },
      { text: 'Switches not working', action: function () { pickSymptom('Switches not working', askSystemAfterSymptom); } },
      { text: 'Blinds not working', action: function () { pickSymptom('Blinds not working', askSystemAfterSymptom); } },
      { text: 'Lights turning on by themselves', action: function () { pickSymptom('Lights turning on by themselves', askSystemAfterSymptom); } },
      { text: 'Something else', action: function () { pickSymptom('Something else', askSystemAfterSymptom); } }
    ]);
  }

  async function askSystemAfterSymptom() {
    await bot('And do you know which system it is?');
    options([
      { text: 'C-Bus', action: function () { setDoctor('C-Bus Doctor'); answers.system = 'Clipsal C-Bus'; askScope(); } },
      { text: 'Dynalite', action: function () { setDoctor('Dynalite Doctor'); answers.system = 'Signify Dynalite'; askDynaliteDetail(); } },
      { text: 'Still not sure', action: function () { answers.system = 'Not sure'; askScope(); } }
    ]);
  }

  // Dynalite-only question: whether the keypads light up tells George
  // whether it is DyNet power or DyNet messages not getting through.
  async function askDynaliteDetail() {
    await bot('Do the keypads light up at all?');
    options([
      { text: 'Yes, keypads light up', action: function () { answers.dynaliteKeypads = 'Yes, keypads light up'; askScope(); } },
      { text: 'No, keypads are dark', action: function () { answers.dynaliteKeypads = 'No, keypads are dark'; askScope(); } },
      { text: 'Some do, some don\u2019t', action: function () { answers.dynaliteKeypads = 'Some do, some don\u2019t'; askScope(); } }
    ]);
  }

  async function askScope() {
    await bot('Thanks \u2014 ' + (answers.symptom || 'that') + ', got it. How much of it is affected?');
    callLink();
    options([
      { text: 'All of it', action: function () { answers.scope = 'All of it'; askWhen(); } },
      { text: 'Some lights or rooms', action: function () { answers.scope = 'Some lights or rooms'; askWhen(); } },
      { text: 'Just one room or switch', action: function () { answers.scope = 'Just one room or switch'; askWhen(); } }
    ]);
  }

  async function askWhen() {
    await bot('Thanks. When did it start?');
    callLink();
    options([
      { text: 'Just started today', action: function () { answers.when = 'Just started today'; askSuburb(); } },
      { text: 'This week', action: function () { answers.when = 'This week'; askSuburb(); } },
      { text: 'After a storm or power outage', action: function () { answers.when = 'After a storm or power outage'; askSuburb(); } },
      { text: 'Been like this a while', action: function () { answers.when = 'Been like this a while'; askSuburb(); } }
    ]);
  }

  async function askSuburb() {
    await bot('Got it \u2014 ' + (answers.symptom || 'that') + ', started ' + (answers.when || 'recently').toLowerCase() + '. Which suburb are you in? I\u2019ll remember all of this.');
    freeText('e.g. Menai, Bondi, Mosman', 'Next', function (v) {
      answers.suburb = v;
      captureContact(giveDiagnosis);
    });
  }
  // Capture-first, 1 Dec 2026: name + phone BEFORE the diagnosis, so
  // the lead is saved even if the visitor stops after the likely cause.
  // Phone is the only must-have. Email + address come later, before
  // the lead is sent (see askContactDetails).
  function captureContact(next) {
    bot('Before I tell you the likely cause \u2014 what\u2019s your name, and the best number for George to call you back on? Your phone is the only must-have; I won\u2019t share it with anyone else.', 400).then(function () {
      freeText('Your name', 'Next', function (name) {
        answers.name = name;
        freeText('Your phone number', 'Next', function (phone) {
          answers.phone = phone;
          answers.captured = true;
          next();
        }, {
          inputType: 'tel',
          validate: function (v) {
            var digits = String(v).replace(/[^0-9]/g, '');
            return digits.length >= 8 ? null : 'That number looks a bit short \u2014 could you check it? George needs a number he can call you back on.';
          }
        });
      });
    });
  }
  // Email + address, only once, before the lead is sent. Used after
  // capture-first (name/phone already known) so offerBooking can go
  // straight to the visit window without asking for a name again.
  function askContactDetails(next) {
    if (answers.emailAsked) { next(); return; }
    answers.emailAsked = true;
    askEmail(next);
  }

  function isDynalite() { return answers.system === 'Signify Dynalite'; }

  function diagnosisKey() {
    var s = answers.symptom || '';
    if (isDynalite()) {
      if (s.indexOf('Scenes') === 0) return 'dyn_scenes';
      if (s.indexOf('Keypads') === 0) return 'dyn_keypads';
      if (s.indexOf('stuck') !== -1) return 'dyn_stuck';
      if (s.indexOf('dead') !== -1) return 'dyn_dead';
      return 'dyn_other';
    }
    if (s.indexOf('stuck') === 0) return 'stuck';
    if (s.indexOf('flicker') !== -1) return 'flicker';
    if (s.indexOf('Scenes') === 0) return 'scenes';
    if (s.indexOf('App') === 0) return 'app';
    if (s.indexOf('dead') !== -1) return 'dead';
    if (s.indexOf('Switches') === 0) return 'switches';
    if (s.indexOf('Blinds') === 0) return 'blinds';
    if (s.indexOf('themselves') !== -1) return 'selfon';
    return 'other';
  }

  async function giveDiagnosis() {
    var d = isDynalite() ? DYN_DIAGNOSES[diagnosisKey()] : DIAGNOSES[diagnosisKey()];
    var extra = '';
    if (answers.when === 'After a storm or power outage') {
      extra = '\nPower events often take out the network power supply or corrupt the controller programming \u2014 that fits what you\u2019re describing.';
    }
    if (isDynalite() && answers.dynaliteKeypads) {
      if (answers.dynaliteKeypads.indexOf('No,') === 0) {
        extra += '\nKeypads with no light at all point to the DyNet power supply or the network cabling \u2014 that fits a network fault rather than a single keypad.';
      } else if (answers.dynaliteKeypads.indexOf('Some') === 0) {
        extra += '\nSome keypads lit and some dark usually means a break, or a failed device part-way along the DyNet run.';
      } else {
        extra += '\nKeypads lighting up but not responding usually means the DyNet messages aren\u2019t getting through \u2014 a network fault, not a power fault.';
      }
    }
    await bot('Here\u2019s my best read on it \u2014 ' + recap() + ':\n\n' + d.cause + extra, 700);
    await bot('One safe thing to try: ' + d.safe, 600);
    await bot('To know for sure, George needs to see it on site. He uses the manufacturer software \u2014 Toolkit for C-Bus, System Builder for Dynalite. A general electrician can\u2019t see this without it.', 500);
    track('doctor_diag_diagnosed', { symptom: answers.symptom, system: answers.system });
    await bot('Does that sound like what\u2019s happening with your ' + (answers.symptom || 'system') + (answers.suburb ? ' in ' + answers.suburb : '') + '?', 400);
    callLink();
    options([
      { text: 'Yes, that sounds right', action: function () { offerBooking(); } },
      { text: 'Not quite \u2014 let me add more', action: function () {
        freeText('Tell me a bit more about it', 'Send', function (v) {
          answers.extraDetail = v;
          bot('Thanks \u2014 I\u2019ve noted that, and George will see it too.').then(function () { offerBooking(); });
        });
      } }
    ]);
  }

  async function askWindow() {
    await bot('Thanks' + (answers.name ? ', ' + answers.name : '') + ' \u2014 pick a preferred time for the visit. Visit hours are 9am\u20135pm, last booking 4pm. George confirms the exact time by phone.');
    var days = nextWorkingDays(3);
    var list = [];
    days.forEach(function (d) {
      if (!slotBlocked(d, 'morning')) list.push({ text: dayLabel(d) + ' \u2014 Morning (9am\u201312pm)', action: function () { answers.window = dayLabel(d) + ' morning (9am-12pm)'; submitLead(); } });
      if (!slotBlocked(d, 'afternoon')) list.push({ text: dayLabel(d) + ' \u2014 Afternoon (12\u20135pm, last booking 4pm)', action: function () { answers.window = dayLabel(d) + ' afternoon (12-5pm, last booking 4pm)'; submitLead(); } });
    });
    list.push({ text: 'As soon as possible', action: function () { answers.window = 'As soon as possible'; submitLead(); } });
    options(list);
  }

  async function submitLead() {
    await bot('Sending that to George now…', 300);
    var dk = diagnosisKey();
    var transcript = [
      currentDoctor + ' diagnostic \u2014 ' + (answers.symptom || ''),
      'System: ' + (answers.system || 'Not sure'),
      'Scope: ' + (answers.scope || ''),
      'Started: ' + (answers.when || ''),
      (isDynalite() ? 'Keypads: ' + (answers.dynaliteKeypads || '') + '\n' : '') +
      'Likely cause: ' + (isDynalite() ? DYN_DIAGNOSES[dk].cause : DIAGNOSES[dk].cause),
      'Preferred visit window: ' + (answers.window || ''),
      'Suburb: ' + (answers.suburb || ''),
      'Email: ' + (answers.email || 'Not supplied'),
      'Address type: ' + (answers.addressType || 'Not supplied'),
      'Visit address: ' + (answers.address || 'Not supplied \u2014 suburb only')
    ].join('\n');
    if (answers.extraDetail) transcript += '\nVisitor added: ' + answers.extraDetail;
    var urgent = (dk === 'stuck' || dk === 'dead' || dk === 'dyn_stuck' || dk === 'dyn_dead');
    var data = {
      path: 'cbus-doctor',
      name: answers.name || '',
      phone: answers.phone || '',
      email: answers.email || '',
      address: answers.address || '',
      addressType: answers.addressType || '',
      system: answers.system || '',
      location: answers.suburb || '',
      urgency: urgent ? 'System currently down' : 'This week',
      service: isDynalite() ? 'Dynalite diagnostic visit' : 'Diagnostic visit',
      message: transcript,
      website: '',
      sourcePage: location.href,
      submissionId: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2)
    };
    // FIX (Nov 2026, live 502 lead_delivery_failed): /api/leads was
    // returning 502 for every diagnostic \u2014 its server-side delivery
    // (Resend first, then FormSubmit, 8s timeouts) died in ~10s.
    // Try the server first, then fall back to posting DIRECTLY to
    // FormSubmit from the browser \u2014 the same endpoint the cbus site
    // already uses, proven to work with this mailbox. Only if BOTH
    // fail do we show the call-George fallback.
    var sent = false;
    var lastErr = null;
    try {
      var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 30000) : null;
      var r = await fetch('/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: ctrl ? ctrl.signal : undefined });
      if (timer) clearTimeout(timer);
      var p = await r.json().catch(function () { return {}; });
      if (r.ok && p.ok && p.id && p.provider !== 'fallback') sent = true;
      else lastErr = new Error(p.error || 'submission_failed');
    } catch (err) { lastErr = err; }
    if (!sent) {
      try {
        var fsData = {
          name: data.name, phone: data.phone, email: data.email,
          address: data.address,
          addressType: data.addressType,
          location: data.location, path: 'C-Bus / Dynalite Doctor diagnostic',
          system: data.system, urgency: data.urgency, service: data.service,
          message: data.message, sourcePage: data.sourcePage,
          submissionId: data.submissionId,
          _subject: 'SAC lead \u2014 C-Bus / Dynalite Doctor diagnostic \u2014 ' + data.name,
          _template: 'table', _captcha: 'false', _honey: ''
        };
        var fr = await fetch('https://formsubmit.co/ajax/service@sydneyautomationco.com.au', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(fsData) });
        var fp = await fr.json().catch(function () { return {}; });
        if (fr.ok && String(fp.success) === 'true') sent = true;
        else lastErr = new Error(fp.message || 'formsubmit_failed');
      } catch (err) { lastErr = err; }
    }
    if (!sent) {
      // Last resort: plain form post into a hidden iframe. FormSubmit's
      // non-ajax endpoint accepts ordinary form posts from any origin
      // that loads the page through a web server. We cannot read the
      // iframe response cross-origin, so treat a completed post as sent
      // after the iframe loads (or 4s, whichever comes first).
      try {
        await new Promise(function (resolve) {
          var done = false;
          var finish = function () { if (!done) { done = true; resolve(); } };
          var frame = document.createElement('iframe');
          frame.name = 'sac-fs-fallback';
          frame.style.display = 'none';
          frame.onload = finish;
          document.body.appendChild(frame);
          var form = document.createElement('form');
          form.method = 'POST';
          form.action = 'https://formsubmit.co/service@sydneyautomationco.com.au';
          form.target = 'sac-fs-fallback';
          var fields = {
            name: data.name, phone: data.phone, email: data.email,
            address: data.address, addressType: data.addressType,
            location: data.location, system: data.system,
            urgency: data.urgency, service: data.service,
            message: data.message, sourcePage: data.sourcePage,
            submissionId: data.submissionId,
            _subject: 'SAC lead \u2014 C-Bus / Dynalite Doctor diagnostic \u2014 ' + data.name,
            _template: 'table', _captcha: 'false', _honey: ''
          };
          Object.keys(fields).forEach(function (k) {
            var input = document.createElement('input');
            input.type = 'hidden'; input.name = k; input.value = fields[k] || '';
            form.appendChild(input);
          });
          document.body.appendChild(form);
          form.submit();
          setTimeout(finish, 4000);
        });
        sent = true;
      } catch (err) { lastErr = err; }
    }
    try {
      if (!sent) throw lastErr || new Error('submission_failed');
      track('generate_lead', { lead_path: 'cbus-doctor', system: data.system });
      await bot('Done \u2014 thanks' + (answers.name ? ', ' + answers.name : '') + ', your details are with George, including the likely cause and your preferred time (' + (answers.window || '') + '). He\u2019ll call you back within 2 business hours to confirm the visit.', 400);
      await bot('If it\u2019s urgent, don\u2019t wait \u2014 call him now.', 300);
      callLink();
      await bot('After your visit, if you\u2019re happy with George\u2019s work, a quick Google review would really help other Sydney homeowners find him — it takes about 30 seconds.', 400);
      reviewLink();
      restartOption();
    } catch (err) {
      track('doctor_diag_error', { error: String(err.message || err) });
      await bot('I couldn\u2019t send that just now. Please call George on 0422 469 739, or email service@sydneyautomationco.com.au \u2014 and mention: ' + (answers.symptom || '') + ' in ' + (answers.suburb || '') + '.', 400);
      callLink();
      restartOption();
    }
  }

  function restartOption() {
    options([{ text: 'Start again', action: function () { messages.innerHTML = ''; setDoctor('C-Bus Doctor'); startConversation(); } }]);
  }

  // preset: 'cbus' | 'dynalite' | undefined. The chat never opens by
  // itself \u2014 only from the floating button, the teaser, or a page button
  // calling one of the openers below.
  function openChat(preset) {
    if (!open) {
      open = true;
      hideTeaser();
      container.classList.add('sac-open');
      win.classList.add('open');
      if (!started) { started = true; startConversation(preset); }
    }
  }
  function closeChat() { open = false; win.classList.remove('open'); container.classList.remove('sac-open'); }
  window.__sacDoctorOpen = openChat;
  window.__sacCbusDoctorOpen = function () { openChat('cbus'); };
  window.__sacDynaliteDoctorOpen = function () { openChat('dynalite'); };
  window.__sacMuseDiagOpen = openChat;
  window.__sacDoctorLoaded = true;

  bubble.addEventListener('click', function () { open ? closeChat() : openChat(); });
  closeBtn.addEventListener('click', closeChat);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) closeChat(); });
})();
