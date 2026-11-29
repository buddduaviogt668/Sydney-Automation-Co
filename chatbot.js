// Muse Diagnostic Assistant — Sydney Automation Co.
// Replaces the old static SAC diagnostic chatbot.
// Conversational, one question at a time: symptom -> system -> scope ->
// when it started -> suburb -> likely cause + one safe thing to try ->
// name + phone -> preferred visit window -> lead via the site's existing
// /api/leads endpoint (path 'muse-diagnostic', added to api/leads.js).
// No new backend. No live Outlook booking from the browser: the visitor
// picks a PREFERRED window and George confirms the exact time by phone.
// The lead email to service@sydneyautomationco.com.au carries the full
// diagnostic transcript and the preferred window, so the job can be
// booked straight into Outlook from that email.
// No pricing, no licence claim, no banned phrases, no unlaunched app,
// no discontinued controller recommended.
// Controller mentioned only where relevant: 5500AC2 is the preferred
// option, 5500NAC2 as the alternative.
(function () {
  'use strict';
  if (window.__sacMuseDiagLoaded) return;
  window.__sacMuseDiagLoaded = true;

  var style = document.createElement('style');
  style.textContent = [
    '#sac-muse-widget{position:fixed;bottom:24px;right:24px;z-index:9999;font-family:\'Barlow\',sans-serif;display:flex;flex-direction:column;align-items:flex-end;gap:12px}',
    '#sac-muse-bubble{width:60px;height:60px;background:#f07020;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(240,112,32,.4);cursor:pointer;border:0;transition:transform .2s,box-shadow .2s;position:relative}',
    '#sac-muse-bubble:hover{transform:scale(1.05);box-shadow:0 6px 16px rgba(240,112,32,.6)}',
    '#sac-muse-bubble span{color:#fff;font-weight:900;font-size:22px;font-family:\'Barlow Condensed\',sans-serif}',
    '#sac-muse-badge{position:absolute;top:-4px;right:-4px;background:#2ecc71;color:#fff;font-size:11px;font-weight:700;border-radius:10px;padding:2px 7px;border:2px solid #0e1f3d;animation:sacMuseBounce 2s infinite}',
    '@keyframes sacMuseBounce{0%,20%,50%,80%,100%{transform:translateY(0)}40%{transform:translateY(-5px)}60%{transform:translateY(-3px)}}',
    '#sac-muse-window{width:370px;max-width:calc(100vw - 32px);height:540px;max-height:calc(100vh - 110px);background:#0d1e3c;border:1px solid #2a4a80;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.5);display:flex;flex-direction:column;transform:translateY(20px);opacity:0;transition:all .3s cubic-bezier(.175,.885,.32,1.275);visibility:hidden;overflow:hidden}',
    '#sac-muse-window.open{transform:translateY(0);opacity:1;visibility:visible}',
    '#sac-muse-header{background:linear-gradient(135deg,#1e3a66 0%,#0d1e3c 100%);padding:14px 18px;border-bottom:1px solid #2a4a80;display:flex;align-items:center;justify-content:space-between}',
    '.sac-muse-title{color:#fff;font-family:\'Barlow Condensed\',sans-serif;font-size:20px;font-weight:800;display:flex;align-items:center;gap:8px}',
    '.sac-muse-dot{width:8px;height:8px;background:#2ecc71;border-radius:50%;display:inline-block}',
    '.sac-muse-sub{color:#a8c0e0;font-size:12px;margin-top:2px}',
    '.sac-muse-close{color:#a8c0e0;cursor:pointer;font-size:26px;line-height:1;background:none;border:0;padding:0 4px}',
    '.sac-muse-close:hover{color:#f07020}',
    '#sac-muse-messages{flex:1;padding:18px;overflow-y:auto;display:flex;flex-direction:column;gap:12px}',
    '.sac-muse-msg{max-width:88%;padding:11px 14px;border-radius:12px;font-size:14px;line-height:1.55;animation:sacMuseFade .3s ease-out;white-space:pre-line}',
    '.sac-muse-msg.bot{background:#132647;color:#f0f4ff;border-bottom-left-radius:4px;align-self:flex-start}',
    '.sac-muse-msg.user{background:#f07020;color:#fff;border-bottom-right-radius:4px;align-self:flex-end}',
    '.sac-muse-typing{display:inline-flex;gap:4px;padding:12px 14px;background:#132647;border-radius:12px;align-self:flex-start}',
    '.sac-muse-typing i{width:7px;height:7px;background:#a8c0e0;border-radius:50%;animation:sacMuseTyping 1s infinite}',
    '.sac-muse-typing i:nth-child(2){animation-delay:.15s}.sac-muse-typing i:nth-child(3){animation-delay:.3s}',
    '@keyframes sacMuseTyping{0%,60%,100%{transform:translateY(0);opacity:.5}30%{transform:translateY(-4px);opacity:1}}',
    '.sac-muse-options{display:flex;flex-direction:column;gap:8px;animation:sacMuseFade .3s ease-out}',
    '.sac-muse-opt{background:rgba(255,255,255,.05);border:1px solid #2a4a80;color:#dbe7f7;padding:11px 14px;border-radius:9px;font-family:\'Barlow\',sans-serif;font-size:14px;font-weight:600;cursor:pointer;text-align:left;transition:all .18s}',
    '.sac-muse-opt:hover{background:rgba(240,112,32,.12);border-color:#f07020;color:#fff}',
    '.sac-muse-input-row{display:flex;gap:8px}',
    '.sac-muse-input-row input{flex:1;background:#071426;color:#f0f4ff;border:1px solid #2a4a80;border-radius:9px;padding:11px 12px;font:15px \'Barlow\',sans-serif;outline:none}',
    '.sac-muse-input-row input:focus{border-color:#f07020}',
    '.sac-muse-send{background:#f07020;color:#fff;border:0;border-radius:9px;padding:11px 16px;font-weight:800;cursor:pointer;font-family:\'Barlow\',sans-serif}',
    '.sac-muse-call{display:block;text-align:center;background:#f07020;color:#fff!important;padding:12px 16px;border-radius:9px;font-weight:800;text-decoration:none;margin-top:4px}',
    '.sac-muse-call:hover{background:#ff8533}',
    '@keyframes sacMuseFade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}',
    '#sac-muse-messages::-webkit-scrollbar{width:6px}',
    '#sac-muse-messages::-webkit-scrollbar-thumb{background:#2a4a80;border-radius:3px}',
    '@media(max-width:480px){#sac-muse-window{width:calc(100vw - 24px);height:calc(100vh - 100px)}#sac-muse-widget{bottom:16px;right:12px}}'
  ].join('\n');
  document.head.appendChild(style);

  var container = document.createElement('div');
  container.id = 'sac-muse-widget';
  container.innerHTML =
    '<div id="sac-muse-window" role="dialog" aria-modal="false" aria-label="Muse diagnostic assistant">' +
      '<div id="sac-muse-header"><div><div class="sac-muse-title"><span class="sac-muse-dot"></span>Muse</div>' +
      '<div class="sac-muse-sub">Diagnostic assistant &middot; replies instantly</div></div>' +
      '<button class="sac-muse-close" type="button" aria-label="Close chat">&times;</button></div>' +
      '<div id="sac-muse-messages"></div>' +
    '</div>' +
    '<button id="sac-muse-bubble" type="button" aria-label="Talk to Muse — start the diagnostic"><span>M</span><span id="sac-muse-badge">1</span></button>';
  document.body.appendChild(container);

  var win = document.getElementById('sac-muse-window');
  var bubble = document.getElementById('sac-muse-bubble');
  var badge = document.getElementById('sac-muse-badge');
  var closeBtn = container.querySelector('.sac-muse-close');
  var messages = document.getElementById('sac-muse-messages');
  var open = false;
  var started = false;
  var answers = {};

  function track(name, params) { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); }
  function scrollDown() { messages.scrollTop = messages.scrollHeight; }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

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
  function freeText(placeholder, buttonLabel, onSubmit) {
    var wrap = document.createElement('div');
    wrap.className = 'sac-muse-options';
    var row = document.createElement('div');
    row.className = 'sac-muse-input-row';
    var input = document.createElement('input');
    input.type = 'text';
    input.placeholder = placeholder;
    input.setAttribute('aria-label', placeholder);
    var send = document.createElement('button');
    send.type = 'button';
    send.className = 'sac-muse-send';
    send.textContent = buttonLabel;
    var go = function () {
      var v = input.value.trim();
      if (!v) { input.focus(); return; }
      wrap.remove();
      user(v);
      onSubmit(v);
    };
    send.onclick = go;
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    row.appendChild(input);
    row.appendChild(send);
    wrap.appendChild(row);
    messages.appendChild(wrap);
    scrollDown();
    setTimeout(function () { input.focus(); }, 100);
  }
  function callLink() {
    var a = document.createElement('a');
    a.className = 'sac-muse-call';
    a.href = 'tel:0422469739';
    a.textContent = 'Call George — 0422 469 739';
    messages.appendChild(a);
    scrollDown();
  }

  // Next 3 working days (Mon-Sat, skip Sundays), morning / afternoon windows.
  // These are PREFERRED windows, not live availability — George confirms
  // the exact time by phone. Never presented as confirmed bookings.
  function nextWorkingDays(n) {
    var days = [];
    var d = new Date();
    while (days.length < n) {
      d = new Date(d.getTime() + 24 * 60 * 60 * 1000);
      if (d.getDay() !== 0) days.push(new Date(d.getTime()));
    }
    return days;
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
      safe: 'Try the wall switch once. If nothing changes, leave it — don\u2019t open the switchboard. Note which lights are stuck on; that helps George a lot.'
    },
    dead: {
      cause: 'Most likely the network power supply, a tripped breaker, or the controller has lost power. If nothing in the house responds, it\u2019s usually power, not the switches.',
      safe: 'Check if any keypad has a light on. If there\u2019s a breaker labelled C-Bus in the switchboard and it\u2019s tripped, you can try resetting it once — if it trips again, leave it off and don\u2019t touch anything else.'
    },
    switches: {
      cause: 'Most likely a keypad fault or a network fault — the switches talk on the network, and when that link drops they go dead even though the lights themselves are fine.',
      safe: 'Try a different switch in another room. If some work and some don\u2019t, tell George which ones — that narrows it down fast.'
    },
    blinds: {
      cause: 'Most likely the automation controller logic is gone — the switches send the signal, but nothing is driving the blind relays any more. That happens when a controller dies or its programming is lost.',
      safe: 'Use the manual override on the blind if it has one. Don\u2019t reprogram anything — the fix is a replacement automation controller, and the 5500AC2 is the preferred option, with the 5500NAC2 as the alternative.'
    },
    selfon: {
      cause: 'Most likely a faulty sensor, a schedule running when it shouldn\u2019t, or a relay fault. Lights turning themselves on is almost never the switch.',
      safe: 'Note the time it happens and which lights come on. That pattern tells George a lot.'
    },
    other: {
      cause: 'Hard to say from that alone — and guessing is how these jobs go wrong. This one needs George on site with the manufacturer software to see what the network is actually doing.',
      safe: 'Don\u2019t reset or reprogram anything. Note what changed just before it started, if anything.'
    }
  };

  async function startConversation() {
    answers = {};
    await bot('Hi, I\u2019m Muse. What\u2019s your C-Bus or Dynalite doing?');
    await bot('Pick the closest one — I\u2019ll ask a few quick questions, then tell you the likely cause.', 400);
    track('muse_diag_started', { page_location: location.pathname });
    options([
      { text: 'Lights stuck on', action: function () { answers.symptom = 'Lights stuck on'; askSystem(); } },
      { text: 'Lights dead / won\u2019t turn on', action: function () { answers.symptom = 'Lights dead / won\u2019t turn on'; askSystem(); } },
      { text: 'Switches not working', action: function () { answers.symptom = 'Switches not working'; askSystem(); } },
      { text: 'Blinds not working', action: function () { answers.symptom = 'Blinds not working'; askSystem(); } },
      { text: 'Lights turning on by themselves', action: function () { answers.symptom = 'Lights turning on by themselves'; askSystem(); } },
      { text: 'Something else', action: function () { answers.symptom = 'Something else'; askSystem(); } }
    ]);
  }

  async function askSystem() {
    await bot('Which system is it?');
    options([
      { text: 'C-Bus', action: function () { answers.system = 'Clipsal C-Bus'; askScope(); } },
      { text: 'Dynalite', action: function () { answers.system = 'Signify Dynalite'; askScope(); } },
      { text: 'Not sure', action: function () { answers.system = 'Not sure'; askScope(); } }
    ]);
  }

  async function askScope() {
    await bot('How much of it is affected?');
    options([
      { text: 'All of it', action: function () { answers.scope = 'All of it'; askWhen(); } },
      { text: 'Some lights or rooms', action: function () { answers.scope = 'Some lights or rooms'; askWhen(); } },
      { text: 'Just one room or switch', action: function () { answers.scope = 'Just one room or switch'; askWhen(); } }
    ]);
  }

  async function askWhen() {
    await bot('When did it start?');
    options([
      { text: 'Just started today', action: function () { answers.when = 'Just started today'; askSuburb(); } },
      { text: 'This week', action: function () { answers.when = 'This week'; askSuburb(); } },
      { text: 'After a storm or power outage', action: function () { answers.when = 'After a storm or power outage'; askSuburb(); } },
      { text: 'Been like this a while', action: function () { answers.when = 'Been like this a while'; askSuburb(); } }
    ]);
  }

  async function askSuburb() {
    await bot('Which suburb are you in?');
    freeText('e.g. Menai, Bondi, Mosman', 'Next', function (v) {
      answers.suburb = v;
      giveDiagnosis();
    });
  }

  function diagnosisKey() {
    var s = answers.symptom || '';
    if (s.indexOf('stuck') === 0) return 'stuck';
    if (s.indexOf('dead') !== -1) return 'dead';
    if (s.indexOf('Switches') === 0) return 'switches';
    if (s.indexOf('Blinds') === 0) return 'blinds';
    if (s.indexOf('themselves') !== -1) return 'selfon';
    return 'other';
  }

  async function giveDiagnosis() {
    var d = DIAGNOSES[diagnosisKey()];
    var extra = '';
    if (answers.when === 'After a storm or power outage') {
      extra = '\nPower events often take out the network power supply or corrupt the controller programming — that fits what you\u2019re describing.';
    }
    await bot('Here\u2019s my best read on it:\n\n' + d.cause + extra, 700);
    await bot('One safe thing to try: ' + d.safe, 600);
    await bot('To know for sure, George diagnoses it on site with the manufacturer software — Toolkit for C-Bus, System Builder for Dynalite. A general electrician can\u2019t see this without it.', 500);
    track('muse_diag_diagnosed', { symptom: answers.symptom, system: answers.system });
    await bot('Want me to book George in? I just need your name and number.', 400);
    freeText('Your name', 'Next', function (name) {
      answers.name = name;
      freeText('Your phone number', 'Next', function (phone) {
        answers.phone = phone;
        askWindow();
      });
    });
  }

  async function askWindow() {
    await bot('Pick a preferred time for the visit — George confirms the exact time by phone.');
    var days = nextWorkingDays(3);
    var list = [];
    days.forEach(function (d) {
      list.push({ text: dayLabel(d) + ' — Morning (7–11am)', action: function () { answers.window = dayLabel(d) + ' morning (7-11am)'; submitLead(); } });
      list.push({ text: dayLabel(d) + ' — Afternoon (12–5pm)', action: function () { answers.window = dayLabel(d) + ' afternoon (12-5pm)'; submitLead(); } });
    });
    list.push({ text: 'As soon as possible', action: function () { answers.window = 'As soon as possible'; submitLead(); } });
    options(list);
  }

  async function submitLead() {
    await bot('Sending that to George now…', 300);
    var transcript = [
      'Muse diagnostic — ' + (answers.symptom || ''),
      'System: ' + (answers.system || 'Not sure'),
      'Scope: ' + (answers.scope || ''),
      'Started: ' + (answers.when || ''),
      'Likely cause: ' + DIAGNOSES[diagnosisKey()].cause,
      'Preferred visit window: ' + (answers.window || ''),
      'Suburb: ' + (answers.suburb || '')
    ].join('\n');
    var urgent = (diagnosisKey() === 'stuck' || diagnosisKey() === 'dead');
    var data = {
      path: 'muse-diagnostic',
      name: answers.name || '',
      phone: answers.phone || '',
      email: '',
      system: answers.system || '',
      location: answers.suburb || '',
      urgency: urgent ? 'System currently down' : 'This week',
      service: 'Diagnostic visit',
      message: transcript,
      website: '',
      sourcePage: location.href,
      submissionId: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2)
    };
    try {
      var r = await fetch('/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      var p = await r.json().catch(function () { return {}; });
      if (!r.ok || !p.ok || !p.id || p.provider === 'fallback') throw new Error(p.error || 'submission_failed');
      track('generate_lead', { lead_path: 'muse-diagnostic', system: data.system });
      await bot('Done — your details are with George, including the likely cause and your preferred time (' + (answers.window || '') + '). He\u2019ll call you back within 2 business hours to confirm the visit.', 400);
      await bot('If it\u2019s urgent, don\u2019t wait — call him now.', 300);
      callLink();
      restartOption();
    } catch (err) {
      track('muse_diag_error', { error: String(err.message || err) });
      await bot('I couldn\u2019t send that just now. Please call George on 0422 469 739, or email service@sydneyautomationco.com.au — and mention: ' + (answers.symptom || '') + ' in ' + (answers.suburb || '') + '.', 400);
      callLink();
      restartOption();
    }
  }

  function restartOption() {
    options([{ text: 'Start again', action: function () { messages.innerHTML = ''; startConversation(); } }]);
  }

  function openChat() {
    if (!open) {
      open = true;
      win.classList.add('open');
      if (badge) badge.style.display = 'none';
      if (!started) { started = true; startConversation(); }
    }
  }
  function closeChat() { open = false; win.classList.remove('open'); }
  window.__sacMuseDiagOpen = openChat;

  bubble.addEventListener('click', function () { open ? closeChat() : openChat(); });
  closeBtn.addEventListener('click', closeChat);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) closeChat(); });
})();
