// C-Bus Doctor & Dynalite Doctor — Sydney Automation Co.
// Smart conversational diagnostic assistant (text-first, Sydney-wide).
// Understands multi-signal free text (fault + platform + scope + timing
// + suburb), answers general questions cleanly without robotic loops,
// gives scope- and timing-aware C-Bus / Dynalite / DALI / Push / Wiser
// likely causes, and captures leads reliably via /api/leads + FormSubmit
// fallbacks. Never states a fee/dollar amount in-chat (George confirms
// pricing & exact visit times by phone). Controller guidance: 5500AC2
// preferred (5500NAC2 alternative); never recommends discontinued L5512RVF.
(function () {
  'use strict';
  if (window.__sacMuseDiagLoaded) return;
  window.__sacMuseDiagLoaded = true;

  var style = document.createElement('style');
  style.textContent = [
    '#sac-muse-widget{position:fixed;bottom:20px;right:20px;z-index:9999;font-family:\'Barlow\',sans-serif;display:flex;flex-direction:column;align-items:flex-end;gap:12px;pointer-events:none}',
    '#sac-muse-bubble{width:64px;height:64px;background:#f07020;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(240,112,32,.4);cursor:pointer;border:0;transition:transform .35s ease,box-shadow .2s,opacity .35s ease;position:relative;opacity:0;transform:translateY(12px);pointer-events:none}',
    '#sac-muse-bubble.show{opacity:1;transform:translateY(0);pointer-events:auto}',
    '#sac-muse-bubble:hover{transform:scale(1.05);box-shadow:0 6px 16px rgba(240,112,32,.6)}',
    '#sac-muse-bubble svg{display:block}',
    '#sac-muse-label{background:#0d1e3c;border:1px solid #2a4a80;color:#f0f4ff;border-radius:999px;padding:11px 16px;font-size:15px;font-weight:700;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.4);opacity:0;transform:translateY(12px);pointer-events:none;transition:transform .35s ease,opacity .35s ease;white-space:nowrap}',
    '#sac-muse-label.show{opacity:1;transform:translateY(0);pointer-events:auto}',
    '#sac-muse-label:hover{border-color:#f07020}',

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
    '#sac-muse-header{background:linear-gradient(135deg,#1e3a66 0%,#0d1e3c 100%);padding:14px 14px 12px 18px;border-bottom:1px solid #2a4a80;display:flex;align-items:center;justify-content:space-between;flex:0 0 auto;gap:8px}',
    '.sac-muse-title{color:#fff;font-family:\'Barlow Condensed\',sans-serif;font-size:23px;font-weight:800;display:flex;align-items:center;gap:8px}',
    '.sac-muse-dot{width:8px;height:8px;background:#2ecc71;border-radius:50%;display:inline-block;flex:0 0 8px}',
    '.sac-muse-sub{color:#a8c0e0;font-size:13px;margin-top:2px}',
    '.sac-muse-hdr-actions{display:flex;align-items:center;gap:4px;flex:0 0 auto}',
    '.sac-muse-hdr-call{background:rgba(240,112,32,.18);border:1px solid #f07020;color:#fff!important;border-radius:999px;padding:7px 12px;font-size:13px;font-weight:700;text-decoration:none;white-space:nowrap;touch-action:manipulation}',
    '.sac-muse-hdr-call:hover{background:#f07020}',
    '.sac-muse-close{color:#a8c0e0;cursor:pointer;font-size:30px;line-height:1;background:none;border:0;padding:0;width:44px;height:44px;display:flex;align-items:center;justify-content:center;flex:0 0 44px;border-radius:8px;touch-action:manipulation}',
    '.sac-muse-close:hover{color:#f07020}',

    '#sac-muse-messages{flex:1;padding:18px 18px 20px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;-webkit-overflow-scrolling:touch}',
    '.sac-muse-msg{max-width:92%;padding:12px 15px;border-radius:12px;font-size:15.5px;line-height:1.58;animation:sacMuseFade .25s ease-out;white-space:pre-line}',
    '.sac-muse-msg.bot{background:#132647;color:#f0f4ff;border-bottom-left-radius:4px;align-self:flex-start}',
    '.sac-muse-msg.user{background:#f07020;color:#fff;border-bottom-right-radius:4px;align-self:flex-end}',
    '.sac-muse-typing{display:inline-flex;gap:5px;padding:13px 16px;background:#132647;border-radius:12px;align-self:flex-start}',
    '.sac-muse-typing i{width:8px;height:8px;background:#a8c0e0;border-radius:50%;animation:sacMuseTyping 1s infinite}',
    '.sac-muse-typing i:nth-child(2){animation-delay:.15s}.sac-muse-typing i:nth-child(3){animation-delay:.3s}',
    '@keyframes sacMuseTyping{0%,60%,100%{transform:translateY(0);opacity:.5}30%{transform:translateY(-4px);opacity:1}}',
    '.sac-muse-options{display:flex;flex-direction:column;gap:8px;animation:sacMuseFade .25s ease-out}',
    '.sac-muse-opt{background:rgba(255,255,255,.05);border:1px solid #2a4a80;color:#dbe7f7;padding:13px 15px;border-radius:9px;font-family:\'Barlow\',sans-serif;font-size:15.5px;font-weight:600;cursor:pointer;text-align:left;transition:all .18s;touch-action:manipulation}',
    '.sac-muse-opt:hover{background:rgba(240,112,32,.14);border-color:#f07020;color:#fff}',
    '.sac-muse-input-row{display:flex;gap:8px}',
    '.sac-muse-input-row input{flex:1;min-width:0;background:#071426;color:#f0f4ff;border:1px solid #2a4a80;border-radius:9px;padding:13px 13px;font:16px \'Barlow\',sans-serif;outline:none}',
    '.sac-muse-input-row input:focus{border-color:#f07020}',
    '.sac-muse-send{background:#f07020;color:#fff;border:0;border-radius:9px;padding:12px 17px;font-size:15.5px;font-weight:800;cursor:pointer;font-family:\'Barlow\',sans-serif;flex:0 0 auto;touch-action:manipulation}',
    '.sac-muse-call{display:block;text-align:center;background:#f07020;color:#fff!important;padding:13px 16px;border-radius:9px;font-size:15.5px;font-weight:800;text-decoration:none;margin-top:2px}',
    '.sac-muse-call:hover{background:#ff8533}',
    '@keyframes sacMuseFade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}',
    '#sac-muse-messages::-webkit-scrollbar{width:6px}',
    '#sac-muse-messages::-webkit-scrollbar-thumb{background:#2a4a80;border-radius:3px}',
    '@media(max-width:767px){#sac-muse-widget{bottom:12px;right:8px;max-width:calc(100vw - 16px)}#sac-muse-widget.sac-open #sac-muse-label,#sac-muse-widget.sac-open #sac-muse-bubble{display:none!important}#sac-muse-window{width:calc(100vw - 16px);max-width:calc(100vw - 16px);height:min(620px,calc(100vh - 24px));height:min(620px,calc(100dvh - 24px));max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px)}.sac-muse-hdr-call{padding:6px 10px;font-size:12.5px}}'
  ].join('\n');
  document.head.appendChild(style);

  var container = document.createElement('div');
  container.id = 'sac-muse-widget';
  container.innerHTML =
    '<div id="sac-doctor-teaser" role="dialog" aria-label="Diagnostic help">' +
      '<button class="sac-teaser-close" type="button" aria-label="Dismiss">&times;</button>' +
      '<p>Ask C-Bus Doctor. C-Bus or Dynalite playing up? Describe what\u2019s happening in your own words for a quick fault check.</p>' +
      '<div class="sac-teaser-btns">' +
        '<button class="sac-teaser-btn" type="button" data-system="cbus">C-Bus Doctor</button>' +
        '<button class="sac-teaser-btn alt" type="button" data-system="dynalite">Dynalite Doctor</button>' +
      '</div>' +
    '</div>' +
    '<div id="sac-muse-window" role="dialog" aria-modal="false" aria-label="C-Bus Doctor diagnostic assistant">' +
      '<div id="sac-muse-header">' +
        '<div>' +
          '<div class="sac-muse-title"><span class="sac-muse-dot"></span><span id="sac-muse-doctor-name">C-Bus Doctor</span></div>' +
          '<div class="sac-muse-sub">C-Bus, Dynalite &amp; DALI triage</div>' +
        '</div>' +
        '<div class="sac-muse-hdr-actions">' +
          '<a class="sac-muse-hdr-call" href="tel:0422469739">Call 0422 469 739</a>' +
          '<button class="sac-muse-close" type="button" aria-label="Close chat">&times;</button>' +
        '</div>' +
      '</div>' +
      '<div id="sac-muse-messages"></div>' +
    '</div>' +
    '<button id="sac-muse-label" type="button">Ask C-Bus Doctor</button>' +
    '<button id="sac-muse-bubble" type="button" aria-label="Ask C-Bus Doctor"><svg viewBox="0 0 24 24" width="28" height="28" fill="#fff" aria-hidden="true"><path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-3 10H7v-2h10v2zm0-4H7V6h10v2z"/></svg></button>';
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

  function isMobileViewport() {
    return (window.matchMedia && window.matchMedia('(max-width: 767px)').matches) || window.innerWidth < 768;
  }
  function track(name, params) { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); }
  function scrollDown() { messages.scrollTop = messages.scrollHeight; }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function setDoctor(name) {
    currentDoctor = name;
    if (doctorNameEl) doctorNameEl.textContent = name;
    win.setAttribute('aria-label', name + ' diagnostic assistant');
  }

  // Gentle launcher: appears 8 seconds after load; chat never auto-opens.
  setTimeout(function () { bubble.classList.add('show'); if (label) label.classList.add('show'); }, 8000);
  if (label) label.addEventListener('click', function () { open ? closeChat() : openChat(); });

  // Desktop exit-intent teaser only (shown once per session, never on mobile).
  var teaserShown = false;
  var teaserDismissed = false;
  try { teaserDismissed = window.sessionStorage && sessionStorage.getItem('sacDoctorTeaserClosed') === '1'; } catch (e) {}
  function hideTeaser() { if (teaser) teaser.classList.remove('show'); }
  function showTeaser() {
    if (open || started || teaserShown || teaserDismissed || !teaser || isMobileViewport()) return;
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

  // Remove any active button groups or input boxes before showing the next step
  // so stale controls never stay clickable or clutter the message history.
  function clearControls() {
    var active = messages.querySelectorAll('.sac-muse-options');
    for (var i = 0; i < active.length; i++) active[i].remove();
  }

  async function bot(text, delay) {
    var typing = document.createElement('div');
    typing.className = 'sac-muse-typing';
    typing.innerHTML = '<i></i><i></i><i></i>';
    messages.appendChild(typing);
    scrollDown();
    await sleep(delay == null ? 360 : delay);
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
  function options(list, keepExisting) {
    if (!keepExisting) clearControls();
    var wrap = document.createElement('div');
    wrap.className = 'sac-muse-options';
    list.forEach(function (opt) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sac-muse-opt';
      b.textContent = opt.text;
      b.onclick = function () {
        clearControls();
        user(opt.text);
        opt.action();
      };
      wrap.appendChild(b);
    });
    messages.appendChild(wrap);
    scrollDown();
  }

  function freeText(placeholder, buttonLabel, onSubmit, opts) {
    opts = opts || {};
    if (!opts.keepExisting) clearControls();
    var wrap = document.createElement('div');
    wrap.className = 'sac-muse-options';
    var row = document.createElement('div');
    row.className = 'sac-muse-input-row';
    var input = document.createElement('input');
    input.type = opts.inputType || 'text';
    if (opts.inputMode) input.inputMode = opts.inputMode;
    if (opts.autocomplete) input.autocomplete = opts.autocomplete;
    input.placeholder = placeholder;
    input.setAttribute('aria-label', placeholder);
    var send = document.createElement('button');
    send.type = 'button';
    send.className = 'sac-muse-send';
    send.textContent = buttonLabel;
    var go = function () {
      var v = input.value.trim();
      if (!v) { input.focus(); return; }
      if (opts.validate) {
        var err = opts.validate(v);
        if (err) {
          bot(err, 220).then(function () { input.focus(); });
          return;
        }
      }
      clearControls();
      user(v);
      onSubmit(v);
    };
    if (opts.skipLabel) {
      var skip = document.createElement('button');
      skip.type = 'button';
      skip.className = 'sac-muse-opt';
      skip.textContent = opts.skipLabel;
      skip.onclick = function () {
        clearControls();
        user(opts.skipLabel);
        onSubmit(null);
      };
      wrap.appendChild(skip);
    }
    send.onclick = go;
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    row.appendChild(input);
    row.appendChild(send);
    wrap.appendChild(row);
    messages.appendChild(wrap);
    scrollDown();
    if (!isMobileViewport()) {
      setTimeout(function () { input.focus(); }, 80);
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
  function photoLink() {
    var a = document.createElement('a');
    a.className = 'sac-muse-opt';
    a.style.textAlign = 'center';
    a.style.textDecoration = 'none';
    a.style.display = 'block';
    a.href = 'sms:+61422469739?body=' + encodeURIComponent('Hi George, here is a photo of my C-Bus/Dynalite switchboard (' + (answers.suburb || 'Sydney') + '):');
    a.textContent = '\uD83D\uDCF7 Text George a switchboard photo';
    messages.appendChild(a);
    scrollDown();
  }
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

  // Visit hours: Mon-Fri 9am-5pm (last booking 4pm). Add future diary blocks here if needed.
  var DIARY_BLOCKS = {};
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
  function nextWorkingDays(n) {
    var days = [];
    var d = new Date();
    while (days.length < n) {
      d = new Date(d.getTime() + 24 * 60 * 60 * 1000);
      if (isWeekday(d) && openSlots(d).length) days.push(new Date(d.getTime()));
    }
    return days;
  }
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

  // ===== SMART DIAGNOSTIC KNOWLEDGE BASE =====
  var DIAGNOSES = {
    flashing_leds: {
      label: 'Keypad LEDs flashing pink / red',
      cause: 'On Clipsal C-Bus, pink and red flashing indicator LEDs on wall switches almost always mean a missing C-Bus clock, a failed network burden, or low bus voltage (below ~15V DC on the network). That happens when a network power supply or clock-holding unit drops off.',
      safe: 'Do not keep pressing switches or factory-reset anything. Check whether any switchboard module shows a dark C-Bus LED, or if a labelled C-Bus breaker tripped. George needs C-Bus Toolkit on site to check bus voltage, clock, and burden.'
    },
    breaker: {
      label: 'Breaker tripping / burning smell / clicking board',
      cause: 'A tripping breaker, buzzing, or clicking inside the automation enclosure points to a failed dimmer/relay module or power supply fault.',
      safe: 'For safety, leave the tripped breaker OFF — do not reset it repeatedly, and do not open the switchboard cover. George can isolate the faulty module on site and restore the rest of your circuits.'
    },
    touchscreen: {
      label: 'Touch screen / eDLT dead or frozen',
      cause: 'Older C-Touch screens, Pascal controllers, and Wiser units eventually suffer backlight, power supply, or flash-memory failure. Your wall switches usually keep working locally, while schedules, scenes, and screen pages drop out.',
      safe: 'Do not factory-reset or unplug programming memory. Note whether the screen is completely black, stuck on a boot logo, or non-responsive to touch — a modern replacement uses the 5500AC2 (or 5500NAC2 alternative) with browser/mobile control.'
    },
    push_controls: {
      label: 'Push Controls dead / discontinued system',
      cause: 'Push Controls has been discontinued, so when its controller or app fails there are no replacement cloud servers or Push hardware updates. Your underlying C-Bus wiring and relays are usually still healthy.',
      safe: 'Do not throw out your wall hardware or rewire — George can bridge your existing C-Bus network onto a current Clipsal 5500AC2 controller (or 5500NAC2 alternative) to bring back scenes and phone control.'
    },
    dali_afss: {
      label: 'DALI / Emergency / Exit lighting fault',
      cause: 'DALI and DALI-2 emergency/exit faults usually come from a failed DALI bus power supply, an unaddressed fitting replacement, a RAPIX/DALI gateway fault, or failed emergency battery packs.',
      safe: 'Note which areas or exit/emergency fittings are affected and whether this is for an AFSS inspection or defect notice. George uses manufacturer DALI/RAPIX commissioning tools to diagnose bus addresses and clear faults.'
    },
    stuck: {
      label: 'Lights stuck on',
      byScope: {
        one: 'When just one light circuit is stuck on, it is usually a welded relay contact inside a C-Bus relay module or a failed dimmer triac — the switch is sending the command, but that single output channel is latched on.',
        all: 'When all or most lights are locked on together, it is usually an emergency/override trigger, a bus power/clock fault, or a failed controller locking channels at 100%.',
        some: 'Most likely a stuck relay output channel, a failed dimmer, or logic/override holding those circuits on.'
      },
      safe: 'Try the wall switch once. If nothing changes, leave it — don\u2019t open the switchboard. Note which rooms are stuck on so George can trace the exact output channel.'
    },
    dead: {
      label: 'Lights dead / won\u2019t turn on',
      byScope: {
        one: 'When only one room or circuit won\u2019t turn on, the main C-Bus network is usually fine — it points to a tripped local lighting circuit, a failed dimmer/relay channel, or a local keypad fault.',
        all: 'When nothing across the property responds, it is almost always the C-Bus network power supply (5500PS), a tripped C-Bus breaker, or one faulty unit pulling the whole bus voltage down.',
        some: 'Most likely a network branch fault, power supply issue, or a failed output module feeding those rooms.'
      },
      safe: 'Check if any keypad LED is lit. If a breaker clearly labelled C-Bus in the switchboard is tripped, you can try resetting it once — if it trips again, leave it off and call George.'
    },
    switches: {
      label: 'Switches not working',
      byScope: {
        one: 'Because the problem is isolated to one switch or room while others work, main network power is healthy — it\u2019s usually a failed keypad (Saturn, Neo, eDLT), a loose pink Cat5 bus connector behind that plate, or a local channel fault.',
        all: 'When every switch across the house stops responding together, it points to the C-Bus network power supply, a lost bus clock/burden, or a damaged bus cable pulling the whole network offline.',
        some: 'Most likely a keypad branch fault or a loose pink bus connection disconnecting that group of switches from the network.'
      },
      safe: 'Try a switch in another room and check whether the little indicator LEDs glow or flash. Telling George which switches light up narrows the fault fast.'
    },
    blinds: {
      label: 'Blinds not working',
      cause: 'When switches click or show LEDs but blinds don\u2019t move, the automation controller logic or shutter relay feed has usually dropped out — very common when an older controller dies or loses programming.',
      safe: 'Use the manual override on the blind motor if fitted, and do not reprogram anything. If the automation controller has failed, the 5500AC2 is the preferred replacement (with the 5500NAC2 as the alternative).'
    },
    selfon: {
      label: 'Lights turning on or off by themselves',
      cause: 'Ghost switching — lights coming on at 2am or turning off unexpectedly — is usually a faulty occupancy/PE sensor, a drifted schedule/timeclock, a sticking keypad button, or corrupt bus messages on a failing power supply.',
      safe: 'Jot down roughly what time it happens and which specific lights trigger. That pattern helps George isolate a sensor vs schedule vs bus noise quickly with Toolkit.'
    },
    flicker: {
      label: 'Lights flickering / dimming',
      cause: 'Flickering or pulsing ceiling lights usually mean a failing C-Bus dimmer channel, a loose neutral/load connection, or newer LED downlights that don\u2019t suit older leading-edge dimmers.',
      safe: 'Note whether the flicker happens in one room or everywhere, and whether any globes or downlights were changed recently. Don\u2019t swap dimmers yourself — George can test dimmer load/compatibility on site.'
    },
    scenes: {
      label: 'Scenes gone',
      cause: 'Scenes (Welcome Home, Goodnight, All Off) live in the automation controller rather than the wall switches, so when a controller fails or loses its memory after a power event, switches may work individually while scenes do nothing.',
      safe: 'Do not factory-reset any controller or touch screen. If the controller has failed, George can recover/rebuild your scenes on a 5500AC2 (preferred) or 5500NAC2.'
    },
    app: {
      label: 'App / remote control not working',
      cause: 'When wall switches still work fine but the app won\u2019t connect, the home controller (Wiser / 5500AC2 / CNI) has usually lost network connection after a modem/NBN swap, power surge, or failed PSU.',
      safe: 'Do not press any factory-reset pinhole on the controller — that wipes all house programming. Note which app you use and whether your modem/router changed recently.'
    },
    other: {
      label: 'Other / complex fault',
      cause: 'This needs a live bus scan with manufacturer diagnostics (C-Bus Toolkit, Dynalite System Builder, or DALI tools) to see the real voltage, units online, and error logs rather than guessing.',
      safe: 'Leave any switchboard breakers as they are (unless tripping) and don\u2019t reset controllers. Note anything that changed right before it started.'
    }
  };

  var DYN_DIAGNOSES = {
    dyn_scenes: {
      label: 'Scenes gone',
      cause: 'Dynalite scenes live in area/system programming across the DyNet network — when scenes vanish while individual circuits work, it usually points to a dropped DyNet link to the controller or lost programming after a power event.',
      safe: 'Do not reset or overwrite programming. Try one scene button and note whether any LEDs react.'
    },
    dyn_keypads: {
      label: 'Keypads not responding',
      cause: 'Most likely a DyNet RS-485 network fault — a loose DyNet connector, damaged cable run, or one failed device pulling the whole DyNet data bus down.',
      safe: 'Check whether keypad backlights or LEDs illuminate, and test a keypad in another area. Which ones light up tells George whether it\u2019s power or data.'
    },
    dyn_stuck: {
      label: 'Lights stuck on',
      cause: 'Usually a stuck relay/dimmer output channel inside the Dynalite load controller, or an active DyNet override holding that area on.',
      safe: 'Try the keypad once and leave the switchboard closed. Note which areas stay on.'
    },
    dyn_dead: {
      label: 'System dead / nothing responds',
      cause: 'Likely a DyNet network power supply failure, a tripped Dynalite feed breaker, or a controller fault taking the bus down.',
      safe: 'Check if any keypad shows light. If a breaker labelled Dynalite has tripped, try resetting it once — if it trips again, leave it off.'
    },
    dyn_other: {
      label: 'Other Dynalite fault',
      cause: 'Needs System Builder plugged into the DyNet network on site to inspect area status, network traffic, and controller health without guesswork.',
      safe: 'Avoid resetting or reprogramming anything before George scans the DyNet bus.'
    }
  };

  // ===== SMART NLU (Extracts intent + system + symptom + scope + when + suburb) =====
  var SYDNEY_SUBURBS = [
    'Menai', 'Bangor', 'Illawong', 'Alfords Point', 'Barden Ridge', 'Sutherland', 'Kirrawee',
    'Gymea', 'Miranda', 'Caringbah', 'Cronulla', 'Woolooware', 'Como', 'Jannali', 'Oyster Bay',
    'Engadine', 'Heathcote', 'Loftus', 'Woronora', 'Bonnet Bay', 'Kareela', 'Sylvania',
    'Mosman', 'Cremorne', 'Neutral Bay', 'Kirribilli', 'North Sydney', 'Lane Cove', 'Chatswood',
    'Willoughby', 'Artarmon', 'Lindfield', 'Killara', 'Gordon', 'Pymble', 'Turramurra',
    'Wahroonga', 'St Ives', 'Hornsby', 'Hunters Hill', 'Gladesville', 'Ryde',
    'Bondi', 'Double Bay', 'Bellevue Hill', 'Vaucluse', 'Rose Bay', 'Darling Point',
    'Point Piper', 'Paddington', 'Woollahra', 'Waverley', 'Bronte', 'Clovelly', 'Coogee',
    'Maroubra', 'Randwick', 'Surry Hills', 'Alexandria', 'Sydney CBD', 'Barangaroo',
    'Parramatta', 'Kellyville', 'Castle Hill', 'Baulkham Hills', 'Dural', 'Pennant Hills',
    'Manly', 'Freshwater', 'Dee Why', 'Mona Vale', 'Avalon', 'Palm Beach', 'Newport',
    'Balmain', 'Rozelle', 'Leichhardt', 'Drummoyne', 'Strathfield', 'Burwood', 'Concord',
    'Hurstville', 'Kogarah', 'Brighton', 'Sans Souci', 'Bankstown', 'Liverpool', 'Penrith',
    'Camden', 'Cronulla', 'Burradoo', 'Bowral', 'Wollongong', 'Brisbane', 'Melbourne', 'Gold Coast'
  ];

  function normText(v) {
    return String(v || '').toLowerCase()
      .replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"')
      .replace(/[^a-z0-9' -]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function hasAny(t, words) {
    for (var i = 0; i < words.length; i++) if (t.indexOf(words[i]) !== -1) return true;
    return false;
  }

  function analyzeInput(raw) {
    var t = normText(raw);
    var res = { intent: 'fault', system: null, key: null, label: null, scope: null, when: null, suburb: null };

    // 1. Check non-fault conversational intents first
    if (!t || t.length < 3 || /^(hi|hello|hey|yo|gday|g'day|help|anyone there|test|ok|yes|no)$/.test(t)) {
      res.intent = 'greeting';
      return res;
    }
    if (hasAny(t, ['how much', 'cost', 'price', 'pricing', 'call out fee', 'callout fee', 'call-out fee', 'rate', 'hourly', 'quote'])) {
      // Only treat as pure pricing query if they haven't also described a fault
      if (!hasAny(t, ['stuck', 'dead', 'flicker', 'flashing', 'broken', 'not working', 'wont', "won't", 'blind', 'scene', 'tripping'])) {
        res.intent = 'pricing';
        return res;
      }
    }
    if (hasAny(t, ['do you cover', 'do you service', 'do you come to', 'where are you', 'what areas', 'outside sydney', 'interstate', 'remote'])) {
      if (!hasAny(t, ['stuck', 'dead', 'flicker', 'flashing', 'not working', 'wont', "won't"])) {
        res.intent = 'coverage';
        return res;
      }
    }

    // 2. Detect platform
    if (hasAny(t, ['dynalite', 'dynet', 'dy net', 'signify', 'antumbra', 'system builder'])) {
      res.system = 'Signify Dynalite';
    } else if (hasAny(t, ['push control', 'push controls'])) {
      res.system = 'Clipsal C-Bus';
      res.key = 'push_controls';
      res.label = DIAGNOSES.push_controls.label;
    } else if (hasAny(t, ['dali', 'rapix', 'afss', 'exit light', 'exit sign', 'emergency light'])) {
      res.system = 'DALI / Emergency';
      res.key = 'dali_afss';
      res.label = DIAGNOSES.dali_afss.label;
    } else if (hasAny(t, ['c-bus', 'cbus', 'c bus', 'clipsal', 'edlt', 'saturn', 'ctouch', 'c-touch', 'wiser', 'shac', '5500', 'l55', 'toolkit', 'cni'])) {
      res.system = 'Clipsal C-Bus';
    }

    // 3. Detect specific symptom (most specific first)
    if (!res.key) {
      if (hasAny(t, ['flashing pink', 'flashing red', 'pink and red', 'red and pink', 'blinking red', 'blinking pink', 'flashing orange', 'led flashing', 'switch flashing', 'switches flashing', 'keypad flashing', 'network burden', 'clock'])) {
        res.key = 'flashing_leds';
      } else if (hasAny(t, ['tripping', 'trip the breaker', 'breaker keeps', 'rcd', 'burning smell', 'clicking in', 'smoke', 'spark'])) {
        res.key = 'breaker';
      } else if (hasAny(t, ['touch screen', 'touchscreen', 'ctouch', 'c-touch', 'screen blank', 'screen black', 'screen dead', 'screen frozen', 'won t boot', "won't boot", 'boot loop'])) {
        res.key = 'touchscreen';
      } else if (hasAny(t, ['blind', 'curtain', 'shutter', 'roller', 'awning', 'somfy'])) {
        res.key = 'blinds';
      } else if (hasAny(t, ['stuck on', 'stuck open', 'wont turn off', "won't turn off", 'will not turn off', 'cant turn off', "can't turn off", 'cannot turn off', 'stays on', 'stay on', 'always on', 'left on', 'wont go off', "won't go off", 'not turning off'])) {
        res.key = 'stuck';
      } else if (hasAny(t, ['by themselves', 'on their own', 'turn themselves', 'turns itself', 'turn off by', 'turns off by', 'middle of the night', 'randomly', 'ghost', 'come on by', 'switch themselves', '2am', '3am', 'schedule', 'timeclock'])) {
        res.key = 'selfon';
      } else if (hasAny(t, ['flicker', 'flashing', 'blinking', 'strobing', 'pulsing', 'buzzing', 'humming', 'dimming', 'goes dim', 'going dim', 'downlight'])) {
        res.key = 'flicker';
      } else if (hasAny(t, ['scene', 'welcome home', 'goodnight', 'good night', 'goodbye', 'all off', 'master off', 'preset'])) {
        res.key = 'scenes';
      } else if (hasAny(t, ['wiser', 'app', 'iphone', 'android', 'phone control', 'remote control', 'cant connect', "can't connect", 'wont connect', 'cni', 'gateway', 'modem', 'router', 'nbn', 'homekit'])) {
        res.key = 'app';
      } else if (hasAny(t, ['dead', 'wont turn on', "won't turn on", 'will not turn on', 'nothing works', 'no power', 'blackout', 'not working', 'not responding', 'nothing responds', 'unresponsive', 'no response', 'everything off', 'stopped working', 'went out', 'no lights'])) {
        res.key = 'dead';
      } else if (hasAny(t, ['switch', 'keypad', 'button', 'edlt', 'saturn', 'neo', 'dlt', 'panel', 'wall plate', 'wall switch'])) {
        res.key = 'switches';
      }
    }

    if (res.key && DIAGNOSES[res.key]) {
      res.label = DIAGNOSES[res.key].label;
    }

    // 4. Extract scope if user already mentioned it
    if (hasAny(t, ['whole house', 'entire house', 'whole building', 'whole place', 'all the lights', 'all lights', 'everything', 'nothing works', 'all switches', 'every switch', 'every room'])) {
      res.scope = 'All of it';
    } else if (hasAny(t, ['half the house', 'half my', 'half of', 'half the', 'few rooms', 'few switches', 'few lights', 'couple of', 'several', 'some lights', 'some rooms', 'some switches', 'upstairs', 'downstairs', 'kitchen and', 'part of'])) {
      res.scope = 'Some lights or rooms';
    } else if (hasAny(t, ['one room', 'one light', 'one switch', 'single switch', 'just the kitchen', 'just one', 'bathroom only', 'bedroom only', 'one keypad', 'hallway only', 'garage only'])) {
      res.scope = 'Just one room or switch';
    }

    // 5. Extract timing if user already mentioned it
    if (hasAny(t, ['storm', 'lightning', 'power outage', 'blackout', 'power cut', 'surge', 'power came back', 'power event'])) {
      res.when = 'After a storm or power outage';
    } else if (hasAny(t, ['today', 'this morning', 'tonight', 'just started', 'hour ago', 'just happened', 'just now'])) {
      res.when = 'Just started today';
    } else if (hasAny(t, ['yesterday', 'this week', 'few days', 'couple of days', 'last night'])) {
      res.when = 'This week';
    } else if (hasAny(t, ['weeks', 'months', 'years', 'ages', 'long time', 'for a while', 'been like this', 'since we moved'])) {
      res.when = 'Been like this a while';
    }

    // 6. Extract Sydney suburb if user already mentioned it
    for (var i = 0; i < SYDNEY_SUBURBS.length; i++) {
      var subLower = SYDNEY_SUBURBS[i].toLowerCase();
      var re = new RegExp('(^|\\s)' + subLower.replace(/ /g, '\\s+') + '($|\\s)');
      if (re.test(t)) { res.suburb = SYDNEY_SUBURBS[i]; break; }
    }

    return res;
  }

  function isDynalite() { return answers.system === 'Signify Dynalite'; }

  function diagnosisKey() {
    var k = answers.diagKey || '';
    if (isDynalite()) {
      if (k === 'scenes') return 'dyn_scenes';
      if (k === 'switches') return 'dyn_keypads';
      if (k === 'stuck') return 'dyn_stuck';
      if (k === 'dead') return 'dyn_dead';
      var s = answers.symptom || '';
      if (s.indexOf('Scenes') === 0) return 'dyn_scenes';
      if (s.indexOf('Keypads') === 0) return 'dyn_keypads';
      if (s.indexOf('stuck') !== -1) return 'dyn_stuck';
      if (s.indexOf('dead') !== -1) return 'dyn_dead';
      return 'dyn_other';
    }
    if (k && DIAGNOSES[k]) return k;
    var sym = (answers.symptom || '').toLowerCase();
    if (sym.indexOf('pink') !== -1 || sym.indexOf('flashing indicator') !== -1) return 'flashing_leds';
    if (sym.indexOf('breaker') !== -1 || sym.indexOf('tripping') !== -1) return 'breaker';
    if (sym.indexOf('touch screen') !== -1) return 'touchscreen';
    if (sym.indexOf('push controls') !== -1) return 'push_controls';
    if (sym.indexOf('dali') !== -1 || sym.indexOf('emergency') !== -1) return 'dali_afss';
    if (sym.indexOf('stuck') !== -1) return 'stuck';
    if (sym.indexOf('flicker') !== -1) return 'flicker';
    if (sym.indexOf('scene') !== -1) return 'scenes';
    if (sym.indexOf('app') !== -1 || sym.indexOf('remote') !== -1) return 'app';
    if (sym.indexOf('dead') !== -1 || sym.indexOf('turn on') !== -1) return 'dead';
    if (sym.indexOf('switch') !== -1 || sym.indexOf('keypad') !== -1) return 'switches';
    if (sym.indexOf('blind') !== -1) return 'blinds';
    if (sym.indexOf('themselves') !== -1 || sym.indexOf('ghost') !== -1) return 'selfon';
    return 'other';
  }

  function recap() {
    var bits = [];
    if (answers.symptom) bits.push(answers.symptom);
    if (answers.scope) bits.push(answers.scope.toLowerCase());
    if (answers.suburb) bits.push('in ' + answers.suburb);
    if (answers.when) bits.push('started ' + answers.when.toLowerCase());
    return bits.join(', ');
  }

  // Advance to whichever question is still unanswered (never re-asking things
  // the visitor already wrote in their opening message).
  function continueTriage() {
    if (!answers.system) { askSystemAfterSymptom(); return; }
    if (isDynalite() && !answers.dynaliteKeypads) { askDynaliteDetail(); return; }
    if (!answers.scope) { askScope(); return; }
    if (!answers.when) { askWhen(); return; }
    if (!answers.suburb) { askSuburb(); return; }
    if (!answers.captured) { captureContact(giveDiagnosis); return; }
    giveDiagnosis();
  }

  async function handleFreeText(v) {
    var a = analyzeInput(v);
    if (a.intent === 'greeting') {
      await bot('Hey there! Tell me briefly what\u2019s playing up \u2014 e.g. \u201ckitchen lights stuck on\u201d, \u201cswitches flashing pink\u201d, or \u201cDynalite scenes gone\u201d \u2014 or pick one below.', 250);
      promptSymptomOrFreeText();
      return;
    }
    if (a.intent === 'pricing') {
      await bot('Using the C-Bus Doctor here is completely free. George handles quoting and any call-out pricing directly once he knows what fault or system you have \u2014 you can call him on 0422 469 739, or tell me what\u2019s playing up and he\u2019ll give you a straight answer on the phone.', 320);
      promptSymptomOrFreeText();
      return;
    }
    if (a.intent === 'coverage') {
      await bot('George covers all of Greater Sydney on site (based in Menai) and handles remote C-Bus & Dynalite programming across Australia. What\u2019s happening with your system?', 320);
      promptSymptomOrFreeText();
      return;
    }

    answers.freeText = v;
    if (a.system) {
      answers.system = a.system;
      setDoctor(a.system === 'Signify Dynalite' ? 'Dynalite Doctor' : 'C-Bus Doctor');
    } else if (!answers.system) {
      answers.system = 'Clipsal C-Bus';
      setDoctor('C-Bus Doctor');
    }
    if (a.key) answers.diagKey = a.key;
    answers.symptom = a.label || v;
    if (a.scope) answers.scope = a.scope;
    if (a.when) answers.when = a.when;
    if (a.suburb) answers.suburb = a.suburb;

    var caught = [answers.symptom];
    if (answers.scope) caught.push(answers.scope.toLowerCase());
    if (answers.when) caught.push(answers.when.toLowerCase());
    if (answers.suburb) caught.push('in ' + answers.suburb);

    await bot('Got it \u2014 I\u2019ve noted: ' + caught.join(' \u00b7 ') + '. Does that cover the main issue?', 320);
    options([
      { text: 'Yes, continue', action: function () { continueTriage(); } },
      { text: 'Pick from the fault list instead', action: function () { if (isDynalite()) dynaliteSymptoms(); else cbusSymptoms(); } },
      { text: 'Let me explain differently', action: function () {
        freeText('Describe what\u2019s happening with your lights, switches or blinds\u2026', 'Send', function (v2) { handleFreeText(v2); });
      } }
    ]);
  }

  function promptSymptomOrFreeText() {
    freeText('e.g. "kitchen switches flashing pink" or "blinds dead"', 'Send', function (v) { handleFreeText(v); });
    options([
      { text: 'C-Bus fault list', action: function () { setDoctor('C-Bus Doctor'); answers.system = 'Clipsal C-Bus'; cbusSymptoms(); } },
      { text: 'Dynalite fault list', action: function () { setDoctor('Dynalite Doctor'); answers.system = 'Signify Dynalite'; dynaliteSymptoms(); } },
      { text: 'DALI / Emergency lighting', action: function () { answers.system = 'DALI / Emergency'; answers.diagKey = 'dali_afss'; answers.symptom = DIAGNOSES.dali_afss.label; continueTriage(); } }
    ], true);
  }

  async function pickSymptom(label, key) {
    answers.symptom = label;
    if (key) answers.diagKey = key;
    await bot('Got it \u2014 ' + label + '.', 260);
    continueTriage();
  }

  function cbusSymptoms(keepExisting) {
    options([
      { text: 'Lights stuck on', action: function () { pickSymptom('Lights stuck on', 'stuck'); } },
      { text: 'Lights dead / won\u2019t turn on', action: function () { pickSymptom('Lights dead / won\u2019t turn on', 'dead'); } },
      { text: 'Switches not working', action: function () { pickSymptom('Switches not working', 'switches'); } },
      { text: 'Switches flashing pink / red', action: function () { pickSymptom('Keypad LEDs flashing pink / red', 'flashing_leds'); } },
      { text: 'Blinds not working', action: function () { pickSymptom('Blinds not working', 'blinds'); } },
      { text: 'Lights turning on by themselves', action: function () { pickSymptom('Lights turning on by themselves', 'selfon'); } },
      { text: 'Lights flickering / dimming', action: function () { pickSymptom('Lights flickering / dimming', 'flicker'); } },
      { text: 'Scenes / Touch screen gone', action: function () { pickSymptom('Scenes gone', 'scenes'); } },
      { text: 'App / Wiser / Push Controls down', action: function () { pickSymptom('App / remote control not working', 'app'); } },
      { text: 'Something else', action: function () {
        freeText('Briefly describe what\u2019s happening\u2026', 'Next', function (v) { handleFreeText(v); });
      } }
    ], keepExisting);
  }

  function dynaliteSymptoms(keepExisting) {
    options([
      { text: 'Scenes gone', action: function () { pickSymptom('Scenes gone', 'scenes'); } },
      { text: 'Keypads not responding', action: function () { pickSymptom('Keypads not responding', 'switches'); } },
      { text: 'Lights stuck on', action: function () { pickSymptom('Lights stuck on', 'stuck'); } },
      { text: 'System dead / nothing responds', action: function () { pickSymptom('System dead / nothing responds', 'dead'); } },
      { text: 'Something else', action: function () {
        freeText('Briefly describe what\u2019s happening\u2026', 'Next', function (v) { handleFreeText(v); });
      } }
    ], keepExisting);
  }

  async function askSystemAfterSymptom() {
    await bot('Which system do you have?');
    options([
      { text: 'Clipsal C-Bus', action: function () { setDoctor('C-Bus Doctor'); answers.system = 'Clipsal C-Bus'; continueTriage(); } },
      { text: 'Signify Dynalite', action: function () { setDoctor('Dynalite Doctor'); answers.system = 'Signify Dynalite'; continueTriage(); } },
      { text: 'DALI / Emergency / RAPIX', action: function () { answers.system = 'DALI / Emergency'; if (!answers.diagKey) answers.diagKey = 'dali_afss'; continueTriage(); } },
      { text: 'Not sure', action: function () { answers.system = 'Not sure'; continueTriage(); } }
    ]);
  }

  async function askDynaliteDetail() {
    await bot('Do the keypads light up at all?');
    options([
      { text: 'Yes, keypads light up', action: function () { answers.dynaliteKeypads = 'Yes, keypads light up'; continueTriage(); } },
      { text: 'No, keypads are dark', action: function () { answers.dynaliteKeypads = 'No, keypads are dark'; continueTriage(); } },
      { text: 'Some do, some don\u2019t', action: function () { answers.dynaliteKeypads = 'Some do, some don\u2019t'; continueTriage(); } }
    ]);
  }

  async function askScope() {
    await bot('How much of the property is affected?');
    options([
      { text: 'All of it', action: function () { answers.scope = 'All of it'; continueTriage(); } },
      { text: 'Some lights or rooms', action: function () { answers.scope = 'Some lights or rooms'; continueTriage(); } },
      { text: 'Just one room or switch', action: function () { answers.scope = 'Just one room or switch'; continueTriage(); } }
    ]);
  }

  async function askWhen() {
    await bot('When did it start?');
    options([
      { text: 'Just started today', action: function () { answers.when = 'Just started today'; continueTriage(); } },
      { text: 'This week', action: function () { answers.when = 'This week'; continueTriage(); } },
      { text: 'After a storm or power outage', action: function () { answers.when = 'After a storm or power outage'; continueTriage(); } },
      { text: 'Been like this a while', action: function () { answers.when = 'Been like this a while'; continueTriage(); } }
    ]);
  }

  async function askSuburb() {
    await bot('Which suburb are you in?');
    freeText('e.g. Menai, Bondi, Mosman', 'Next', function (v) {
      answers.suburb = v;
      continueTriage();
    }, { autocomplete: 'address-level2' });
  }

  function captureContact(next) {
    bot('Before I give you the likely cause \u2014 what\u2019s your name and best phone number? That way George already has your fault summary if you\u2019d like a call-back.', 320).then(function () {
      freeText('Your name', 'Next', function (name) {
        answers.name = name;
        freeText('Your phone number', 'See likely cause', function (phone) {
          answers.phone = phone;
          answers.captured = true;
          next();
        }, {
          inputType: 'tel',
          inputMode: 'tel',
          autocomplete: 'tel',
          validate: function (v) {
            var digits = String(v).replace(/[^0-9]/g, '');
            return digits.length >= 8 ? null : 'That number looks a bit short \u2014 please enter at least 8 digits so George can call you back.';
          }
        });
      }, {
        autocomplete: 'name',
        validate: function (v) {
          return String(v).trim().length >= 2 ? null : 'Please enter your name.';
        }
      });
    });
  }

  function askNamePhone(next) {
    freeText('Your name', 'Next', function (name) {
      answers.name = name;
      freeText('Your phone number', 'Next', function (phone) {
        answers.phone = phone;
        answers.captured = true;
        askEmail(next);
      }, {
        inputType: 'tel',
        inputMode: 'tel',
        autocomplete: 'tel',
        validate: function (v) {
          var digits = String(v).replace(/[^0-9]/g, '');
          return digits.length >= 8 ? null : 'That number looks a bit short \u2014 please check it.';
        }
      });
    }, { autocomplete: 'name' });
  }

  function askEmail(next) {
    answers.emailAsked = true;
    bot('Thanks, ' + (answers.name || 'there') + ' \u2014 what\u2019s your email, so George can send visit confirmation and diagnostic notes?', 320).then(function () {
      freeText('Your email address', 'Next', function (email) {
        answers.email = email || '';
        askAddress(next);
      }, {
        skipLabel: 'Skip \u2014 no email',
        inputType: 'email',
        inputMode: 'email',
        autocomplete: 'email',
        validate: function (v) {
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
            ? null
            : 'That email doesn\u2019t look quite right \u2014 have another go, or tap Skip and we\u2019ll just use your phone.';
        }
      });
    });
  }

  function askAddress(next) {
    bot('One more, ' + (answers.name || 'there') + ' \u2014 is this a home or a business / strata building?', 320).then(function () {
      options([
        { text: 'Home address', action: function () { answers.addressType = 'Home'; askAddressLine(next, 'home'); } },
        { text: 'Business / building address', action: function () { answers.addressType = 'Business / building'; askAddressLine(next, 'business'); } },
        { text: 'Skip \u2014 suburb only', action: function () { answers.addressType = ''; answers.address = ''; next(); } }
      ]);
    });
  }

  function askAddressLine(next, kind) {
    var prompt = kind === 'home' ? 'What\u2019s the street address for the visit?' : 'What\u2019s the building / street address?';
    bot(prompt + ' Tap Skip if you\u2019d rather share it on the phone.', 300).then(function () {
      freeText(kind === 'home' ? 'e.g. 12 Smith St, ' + (answers.suburb || 'Menai') : 'e.g. 10 Smith St, ' + (answers.suburb || 'Sydney'), 'Next', function (address) {
        answers.address = address || '';
        next();
      }, { skipLabel: 'Skip \u2014 suburb only', autocomplete: 'street-address' });
    });
  }

  function askContactDetails(next) {
    if (answers.emailAsked) { next(); return; }
    answers.emailAsked = true;
    askEmail(next);
  }

  async function giveDiagnosis() {
    var dk = diagnosisKey();
    var d = isDynalite() ? DYN_DIAGNOSES[dk] : DIAGNOSES[dk];
    var causeText = d.cause || '';
    if (!causeText && d.byScope) {
      if (answers.scope === 'All of it') causeText = d.byScope.all;
      else if (answers.scope === 'Just one room or switch') causeText = d.byScope.one;
      else causeText = d.byScope.some;
    }

    var extra = '';
    if (answers.when === 'After a storm or power outage') {
      extra += '\n\nBecause this started after a power event, a damaged network power supply, tripped bus feed, or corrupted controller memory is even more likely.';
    }
    if (isDynalite() && answers.dynaliteKeypads) {
      if (answers.dynaliteKeypads.indexOf('No,') === 0) {
        extra += '\n\nDark keypads across the board point to DyNet power supply or cabling rather than individual keypads.';
      } else if (answers.dynaliteKeypads.indexOf('Some') === 0) {
        extra += '\n\nSome keypads lit and some dark usually means a break or failed device part-way along the DyNet loop.';
      } else {
        extra += '\n\nKeypads lighting up but not switching circuits means power is present, so the DyNet data bus or area controller link is down.';
      }
    }

    await bot('Here\u2019s my best read on it (' + recap() + '):\n\n' + causeText + extra, 500);
    await bot('One safe thing to try: ' + d.safe, 420);
    await bot('To pinpoint it without guesswork, George scans the live bus on site with manufacturer software (' + (isDynalite() ? 'Dynalite System Builder' : 'C-Bus Toolkit / PICED / DALI tools') + ').', 380);
    track('doctor_diag_diagnosed', { symptom: answers.symptom, system: answers.system, scope: answers.scope || '' });
    await bot('Does that match what you\u2019re seeing?', 280);
    options([
      { text: 'Yes, that sounds right', action: function () { offerBooking(); } },
      { text: 'Not quite \u2014 let me add detail', action: function () {
        freeText('Add any extra details (module models, lights on/off, etc.)', 'Send', function (v) {
          answers.extraDetail = v;
          bot('Noted \u2014 George will review that too.', 240).then(function () { offerBooking(); });
        });
      } }
    ]);
  }

  async function offerBooking() {
    var morningDay = nextOpenMorning();
    var label = dayLabel(morningDay) + ' morning (9am-12pm)';
    await bot('Want George to pencil you in for ' + dayLabel(morningDay) + ' morning (9am\u201312pm)? Visit hours are Mon\u2013Fri 9am\u20135pm (last booking 4pm) and he\u2019ll confirm the exact time by phone.', 320);
    options([
      { text: 'Yes \u2014 ' + dayLabel(morningDay) + ' morning', action: function () {
        answers.window = label;
        if (answers.captured) askContactDetails(function () { submitLead(false); });
        else askNamePhone(function () { submitLead(false); });
      } },
      { text: 'Pick a different day / time', action: function () {
        if (answers.captured) askContactDetails(askWindow);
        else askNamePhone(askWindow);
      } },
      { text: 'Not yet, just send George my fault notes', action: function () {
        answers.window = 'Diagnosis only — callback requested if needed';
        submitLead(true);
      } }
    ]);
  }

  async function askWindow() {
    await bot('Pick a preferred window (Mon\u2013Fri, 9am\u20135pm, last booking 4pm). George confirms the exact time by phone.');
    var days = nextWorkingDays(3);
    var list = [];
    days.forEach(function (d) {
      if (!slotBlocked(d, 'morning')) list.push({ text: dayLabel(d) + ' \u2014 Morning (9am\u201312pm)', action: function () { answers.window = dayLabel(d) + ' morning (9am-12pm)'; submitLead(false); } });
      if (!slotBlocked(d, 'afternoon')) list.push({ text: dayLabel(d) + ' \u2014 Afternoon (12\u20135pm)', action: function () { answers.window = dayLabel(d) + ' afternoon (12-5pm, last booking 4pm)'; submitLead(false); } });
    });
    list.push({ text: 'As soon as possible', action: function () { answers.window = 'As soon as possible'; submitLead(false); } });
    options(list);
  }

  function buildLeadPayload() {
    var dk = diagnosisKey();
    var d = isDynalite() ? DYN_DIAGNOSES[dk] : DIAGNOSES[dk];
    var cause = d.cause || (d.byScope ? (answers.scope === 'All of it' ? d.byScope.all : answers.scope === 'Just one room or switch' ? d.byScope.one : d.byScope.some) : '');
    var lines = [
      currentDoctor + ' diagnostic \u2014 ' + (answers.symptom || ''),
      'System: ' + (answers.system || 'Not sure'),
      'Scope: ' + (answers.scope || 'Not supplied'),
      'Started: ' + (answers.when || 'Not supplied')
    ];
    if (isDynalite() && answers.dynaliteKeypads) lines.push('Keypads: ' + answers.dynaliteKeypads);
    lines.push('Likely cause: ' + cause);
    if (answers.freeText) lines.push('Visitor words: ' + answers.freeText);
    if (answers.extraDetail) lines.push('Extra notes: ' + answers.extraDetail);
    lines.push('Preferred visit window: ' + (answers.window || 'Diagnosis only / not selected'));
    lines.push('Suburb: ' + (answers.suburb || 'Not supplied'));
    lines.push('Email: ' + (answers.email || 'Not supplied'));
    lines.push('Address type: ' + (answers.addressType || 'Not supplied'));
    lines.push('Visit address: ' + (answers.address || 'Not supplied \u2014 suburb only'));

    var urgent = (dk === 'stuck' || dk === 'dead' || dk === 'breaker' || dk === 'flashing_leds' || dk === 'dyn_stuck' || dk === 'dyn_dead');
    return {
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
      message: lines.join('\n'),
      website: '',
      sourcePage: location.href,
      submissionId: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2)
    };
  }

  // Send captured partial diagnostic once if the visitor closes the tab after
  // entering name+phone without finishing booking (never duplicates submitted leads).
  function sendExitBeacon() {
    if (!answers.captured || answers.submitted || !navigator.sendBeacon) return;
    answers.submitted = true;
    try {
      var data = buildLeadPayload();
      var blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
      navigator.sendBeacon('/api/leads', blob);
    } catch (e) {}
  }
  window.addEventListener('pagehide', sendExitBeacon);

  async function submitLead(diagnosisOnly) {
    answers.submitted = true;
    await bot('Sending your details to George now\u2026', 240);
    var data = buildLeadPayload();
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
          address: data.address, addressType: data.addressType, location: data.location,
          path: 'C-Bus / Dynalite Doctor diagnostic', system: data.system,
          urgency: data.urgency, service: data.service, message: data.message,
          sourcePage: data.sourcePage, submissionId: data.submissionId,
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
            address: data.address, addressType: data.addressType, location: data.location,
            system: data.system, urgency: data.urgency, service: data.service,
            message: data.message, sourcePage: data.sourcePage, submissionId: data.submissionId,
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
      if (diagnosisOnly) {
        await bot('Done \u2014 thanks' + (answers.name ? ', ' + answers.name : '') + '. I\u2019ve sent your fault notes and diagnostic summary to George so he has the context if you decide to go ahead. You can call him anytime on 0422 469 739.', 320);
      } else {
        await bot('Done \u2014 thanks' + (answers.name ? ', ' + answers.name : '') + '. George has your full diagnostic notes and preferred window (' + (answers.window || '') + '). He\u2019ll call you back within 2 business hours to confirm the exact time.', 340);
      }
      await bot('If it\u2019s urgent, don\u2019t wait \u2014 call him directly, or text a photo of your switchboard so he can see the modules before driving out.', 240);
      callLink();
      photoLink();
      await bot('After your visit, if you\u2019re happy with George\u2019s work, a quick Google review really helps other Sydney homeowners find him.', 300);
      reviewLink();
      restartOption();
    } catch (err) {
      answers.submitted = false;
      track('doctor_diag_error', { error: String(err.message || err) });
      await bot('I couldn\u2019t send that just now. Please call George on 0422 469 739, or email service@sydneyautomationco.com.au \u2014 and mention: ' + (answers.symptom || '') + (answers.suburb ? ' in ' + answers.suburb : '') + '.', 300);
      callLink();
      restartOption();
    }
  }

  function restartOption() {
    options([{ text: 'Start a new diagnosis', action: function () { messages.innerHTML = ''; setDoctor('C-Bus Doctor'); startConversation(); } }], true);
  }

  async function startConversation(preset) {
    answers = {};
    track('doctor_diag_started', { page_location: location.pathname, preset: preset || 'pick' });
    if (preset === 'dynalite') {
      setDoctor('Dynalite Doctor');
      answers.system = 'Signify Dynalite';
      await bot('Hi, I\u2019m the Dynalite Doctor. Tell me what\u2019s happening in your own words below (including your suburb or when it started if you know) \u2014 or pick a symptom.');
      freeText('e.g. "scenes gone after storm in Mosman"', 'Send', function (v) { handleFreeText(v); });
      dynaliteSymptoms(true);
      return;
    }
    if (preset === 'cbus') {
      setDoctor('C-Bus Doctor');
      answers.system = 'Clipsal C-Bus';
      await bot('Hi, I\u2019m the C-Bus Doctor. Describe what\u2019s happening in your own words below (you can include your suburb or when it started) \u2014 or tap a symptom.');
      freeText('e.g. "kitchen switches flashing pink in Cronulla"', 'Send', function (v) { handleFreeText(v); });
      cbusSymptoms(true);
      return;
    }
    await bot('Hi, I\u2019m the C-Bus & Dynalite Doctor. Tell me in your own words what your lights, switches or blinds are doing \u2014 or choose your system below.');
    promptSymptomOrFreeText();
  }

  function openChat(preset) {
    if (!open) {
      open = true;
      hideTeaser();
      container.classList.add('sac-open');
      win.classList.add('open');
      if (!started) { started = true; startConversation(preset); }
    }
  }
  function closeChat() {
    open = false;
    win.classList.remove('open');
    container.classList.remove('sac-open');
  }
  window.__sacDoctorOpen = openChat;
  window.__sacCbusDoctorOpen = function () { openChat('cbus'); };
  window.__sacDynaliteDoctorOpen = function () { openChat('dynalite'); };
  window.__sacMuseDiagOpen = openChat;
  window.__sacDoctorLoaded = true;

  bubble.addEventListener('click', function () { open ? closeChat() : openChat(); });
  closeBtn.addEventListener('click', closeChat);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) closeChat(); });
})();
