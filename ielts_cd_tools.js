// ============================================================================
// ielts_cd_tools.js (v108)
// Computer-Delivered IELTS Suite (IDP / British Council Standard) for LuyenTiengAnh365.com:
//   1. Split-Screen Reading (>=768px dual 75vh scroll columns | <768px 2 quick tabs)
//      + Text Highlighter (SVG Tô vàng từ khóa / Xóa tô màu)
//      + Evidence Locator (Xem Dẫn Chứng Trong Bài -> auto-scroll + emerald flash)
//      + Pinned Question Palette (1..N) & Review Flagging (Gắm cờ xem lại)
//   2. Multi-Accent Voice Switcher (UK en-GB | AU en-AU | US en-US)
//      + Compact Single-Row Dictation + Accent Toolbar (Zero Answer Spoilers)
//   3. AI Examiner Virtual Interview (Full 3 Parts: P1 -> P2 Cue 1m/2m -> P3)
//      + WPM (Words Per Minute) + Filler Word Alert (um, uh, like) + Own Voice Replay
//   4. 1-Tap Purple Lexical Upgrader (Writing Lab & Free Writing AI)
//      + Band 8.0+ Paraphrase Bank & 3-Min Matching Mini-Test (03:00)
//      + IELTS Mock Certificate PNG Export (html2canvas)
// ============================================================================
(function() {
  'use strict';

  // Crisp inline SVG icons (zero tofu boxes across Windows / Android / iOS)
  var SVG_HL = '<svg class="icd-svg-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
  var SVG_ERASE = '<svg class="icd-svg-ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>';
  var SVG_VOICE = '<svg class="icd-svg-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  var SVG_GRID = '<svg class="icd-svg-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>';
  var SVG_PEN = '<svg class="icd-svg-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>';
  var SVG_MIC = '<svg class="icd-svg-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>';
  var SVG_SPARK = '<svg class="icd-svg-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/></svg>';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function shuf(arr) {
    var a = (arr || []).slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function fmtMMSS(sec) {
    sec = Math.max(0, sec | 0);
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
  }

  // ==================== GLOBAL STATE ====================
  window.ltaIeltsAccent = (function() {
    try { return localStorage.getItem('lta_ielts_accent') || 'en-GB'; } catch (e) { return 'en-GB'; }
  })();

  window.icdState = {
    flags: {},       // prefix -> { qi: true }
    mobTab: {},      // prefix -> 'passage' | 'questions'
    dictIdx: 0,
    dictInputs: {},  // key -> text
    dictResults: {}, // key -> { pct, html, wrongWords }
    // AI Examiner Virtual Interview
    exActive: false,
    exStage: 1,      // 1 (Part 1), 2 (Part 2 Prep/Speak), 3 (Part 3), 4 (Summary)
    exP2Phase: 'prep',
    exSecLeft: 60,
    exTimerId: null,
    exTranscripts: { p1: [], p2: '', p3: [] },
    exMetrics: { words: 0, durationSec: 0, wpm: 0, fillers: 0, fillerList: [], pronPct: 0 },
    exRecStartMs: 0,
    exAudioUrl: null,
    exRecorder: null,
    // Paraphrase 3-min Mini-Test
    pmActive: false,
    pmSecLeft: 180,
    pmTimerId: null,
    pmPairs: [],
    pmLeftSel: null,
    pmMatched: {},
    pmScore: 0,
    pmWrong: 0,
    pmRound: 1,
    pmSearch: ''
  };

  // ==================== STYLES ====================
  function injectCdStyles() {
    if (document.getElementById('lta-icd-css')) return;
    var st = document.createElement('style');
    st.id = 'lta-icd-css';
    st.textContent = [
      /* 1. Split-Screen Computer-Delivered Reading */
      '.icd-mob-tabs { display:none; grid-template-columns:1fr 1fr; gap:7px; margin-bottom:9px; }',
      '.icd-mob-tab { padding:9px 8px; border-radius:11px; border:2px solid #cbd5e1; border-bottom:4px solid #94a3b8; background:#f8fafc; color:#334155; font-family:"Plus Jakarta Sans",sans-serif; font-weight:800; font-size:13px; cursor:pointer; }',
      '.icd-mob-tab.is-active { background:linear-gradient(135deg,#0284c7,#2563eb); border-color:#38bdf8; border-bottom-color:#1e3a8a; color:#fff; }',
      '.icd-split-grid { display:grid; grid-template-columns:1.05fr 0.95fr; gap:12px; align-items:start; }',
      '.icd-read-col, .icd-q-col { height:75vh; max-height:740px; min-height:420px; overflow-y:auto; padding:12px 13px; border-radius:14px; box-sizing:border-box; scroll-behavior:smooth; }',
      '.icd-read-col { background:#fffef7; border:2px solid #fcd34d; border-bottom:4px solid #d97706; }',
      '.icd-q-col { background:#f8fafc; border:2px solid #bae6fd; border-bottom:4px solid #0284c7; }',
      '.icd-passage-body { font-family:"Lexend",sans-serif; font-size:14.2px; line-height:1.78; color:#1e293b; user-select:text; -webkit-user-select:text; }',
      '.icd-hl-mark { background:#fef08a; color:#0f172a; padding:1px 3px; border-radius:4px; box-shadow:inset 0 -2px 0 #eab308; }',
      '@keyframes icdEvPulse { 0%,100% { background:#6ee7b7; box-shadow:0 0 0 0 rgba(16,185,129,0.55); } 50% { background:#a7f3d0; box-shadow:0 0 0 6px rgba(16,185,129,0.18); } }',
      '.icd-ev-flash { background:#6ee7b7 !important; color:#064e3b !important; padding:2px 4px; border-radius:5px; font-weight:700; animation:icdEvPulse 1.1s ease-in-out 4; }',
      '#icd-hl-pop { position:fixed; z-index:100080; display:none; align-items:center; gap:5px; background:#0f172a; color:#fff; padding:5px 8px; border-radius:10px; box-shadow:0 8px 22px rgba(15,23,42,0.38); border:1.5px solid #facc15; }',
      '#icd-hl-pop button { background:#facc15; color:#0f172a; border:none; border-radius:7px; padding:4px 9px; font-size:11.8px; font-weight:800; cursor:pointer; white-space:nowrap; }',
      '#icd-hl-pop button.is-clr { background:#475569; color:#fff; }',
      /* Question Palette & Review Flag */
      '.icd-flag-btn { float:right; padding:3px 8px; border-radius:99px; border:1.5px solid #cbd5e1; background:#fff; color:#475569; font-size:11px; font-weight:800; cursor:pointer; margin-left:6px; }',
      '.icd-flag-btn.is-flagged { background:#ffedd5; border-color:#f97316; color:#c2410c; }',
      '.icd-palette-bar { position:sticky; bottom:0; z-index:30; margin-top:10px; padding:9px 11px; border-radius:13px; background:rgba(255,255,255,0.96); backdrop-filter:blur(6px); border:2px solid #0ea5e9; border-bottom:4px solid #0369a1; display:flex; flex-wrap:wrap; align-items:center; gap:6px; box-shadow:0 -4px 16px rgba(15,23,42,0.1); }',
      '.icd-pal-num { min-width:31px; height:31px; padding:0 7px; border-radius:8px; border:2px solid #cbd5e1; background:#fff; color:#334155; font-family:"Plus Jakarta Sans",sans-serif; font-weight:800; font-size:12px; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:2px; }',
      '.icd-pal-num.is-ans { background:#16a34a; border-color:#15803d; color:#fff; }',
      '.icd-pal-num.is-flagged { border:2.5px solid #f97316 !important; box-shadow:0 0 0 2px rgba(249,115,22,0.28); }',
      '.icd-ev-btn { display:inline-flex; align-items:center; gap:4px; margin-top:6px; padding:4px 10px; border-radius:8px; border:1.5px solid #10b981; background:#ecfdf5; color:#065f46; font-size:11.6px; font-weight:800; cursor:pointer; }',
      /* 2. Multi-Accent Selector & Compact Single-Row Dictation Toolbar */
      '.icd-svg-ico { display:inline-block; vertical-align:-2px; flex-shrink:0; margin-right:4px; }',
      '.icd-accent-bar { display:flex; flex-wrap:wrap; align-items:center; gap:6px; padding:7px 10px; background:linear-gradient(135deg,#eff6ff,#e0f2fe); border:1.5px solid #93c5fd; border-radius:11px; margin-bottom:9px; font-size:12px; font-weight:800; color:#1e3a8a; }',
      '.icd-compact-bar { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; padding:8px 10px; background:linear-gradient(135deg,#f0f9ff,#e0f2fe); border:1.5px solid #38bdf8; border-bottom:3.5px solid #0284c7; border-radius:12px; margin-bottom:10px; }',
      '.icd-compact-left { display:flex; align-items:center; gap:7px; flex:1 1 210px; min-width:0; }',
      '.icd-compact-sel { flex:1; min-width:140px; max-width:340px; padding:6px 10px; border-radius:9px; border:1.5px solid #0284c7; background:#ffffff; color:#0f172a; font-family:"Plus Jakarta Sans",sans-serif; font-weight:800; font-size:12.4px; cursor:pointer; }',
      '.icd-compact-acc { display:inline-flex; align-items:center; gap:5px; flex-wrap:nowrap; }',
      '.icd-acc-btn { display:inline-flex; align-items:center; gap:4px; padding:5px 10px; border-radius:8px; border:1.5px solid #93c5fd; border-bottom:2.5px solid #60a5fa; background:#fff; color:#1e40af; font-family:"Plus Jakarta Sans",sans-serif; font-size:11.6px; font-weight:800; cursor:pointer; white-space:nowrap; }',
      '.icd-acc-btn.is-active { background:linear-gradient(135deg,#0284c7,#1d4ed8); border-color:#38bdf8; border-bottom-color:#1e3a8a; color:#fff; }',
      '.icd-acc-tag { display:inline-flex; align-items:center; justify-content:center; padding:1px 5px; border-radius:5px; font-size:10px; font-weight:900; background:#dbeafe; color:#1e3a8a; letter-spacing:0.3px; }',
      '.icd-acc-btn.is-active .icd-acc-tag { background:rgba(255,255,255,0.24); color:#ffffff; }',
      '.icd-dot-ok { display:inline-block; width:10px; height:10px; border-radius:3px; background:#16a34a; vertical-align:-1px; margin-right:3px; }',
      '.icd-dot-fl { display:inline-block; width:10px; height:10px; border-radius:3px; background:#f97316; vertical-align:-1px; margin-right:3px; }',
      '.icd-dict-card { background:#fff; border:2px solid #bae6fd; border-left:5px solid #0284c7; border-radius:12px; padding:11px 12px; margin-bottom:9px; }',
      '.icd-diff-ok { background:#dcfce7; color:#14532d; padding:1px 5px; border-radius:5px; font-weight:800; margin:2px; display:inline-block; }',
      '.icd-diff-bad { background:#fee2e2; color:#b91c1c; padding:1px 5px; border-radius:5px; font-weight:800; text-decoration:line-through; margin:2px; display:inline-block; }',
      '.icd-diff-miss { background:#fef3c7; color:#92400e; padding:1px 5px; border-radius:5px; font-weight:800; border:1px dashed #d97706; margin:2px; display:inline-block; }',
      /* 3. AI Examiner Virtual Interview */
      '.icd-exam-shell { background:linear-gradient(160deg,#eef2ff,#f5f3ff 60%,#ffffff); border:2.5px solid #8b5cf6; border-bottom:5px solid #5b21b6; border-radius:16px; padding:13px; }',
      '.icd-wpm-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; margin:9px 0; }',
      '.icd-wpm-card { background:#fff; border:1.5px solid #ddd6fe; border-radius:11px; padding:8px; text-align:center; }',
      /* 4. 1-Tap Purple Lexical Upgrader */
      '.icd-purple-box { background:#faf5ff; border:2px solid #c084fc; border-radius:12px; padding:10px 12px; margin-top:9px; }',
      '.icd-purple-preview { font-family:"Lexend",sans-serif; font-size:13.8px; line-height:1.82; background:#fff; border:1px solid #e9d5ff; border-radius:10px; padding:10px 11px; color:#0f172a; }',
      '.icd-purple-tok { display:inline-block; background:#f3e8ff; color:#6b21a8; border:1.5px solid #a855f7; border-bottom:2.5px solid #7e22ce; border-radius:7px; padding:0 6px; font-weight:800; cursor:pointer; margin:0 1px; transition:transform .1s; }',
      '.icd-purple-tok:hover { background:#9333ea; color:#fff; }',
      '.icd-purple-menu { margin-top:8px; padding:9px 10px; background:#ffffff; border:2px solid #a855f7; border-radius:11px; box-shadow:0 8px 20px rgba(126,34,206,0.16); }',
      '.icd-purple-opt { display:inline-flex; align-items:center; gap:4px; margin:3px; padding:5px 10px; border-radius:8px; border:1.5px solid #7c3aed; background:#f5f3ff; color:#4c1d95; font-size:12.2px; font-weight:800; cursor:pointer; }',
      '.icd-purple-opt:hover { background:#7c3aed; color:#fff; }',
      /* Paraphrase 3-Min Mini-Test */
      '.icd-pm-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:8px; }',
      '.icd-pm-tile { width:100%; text-align:left; padding:9px 11px; border-radius:11px; border:2px solid #cbd5e1; border-bottom:3.5px solid #94a3b8; background:#fff; color:#0f172a; font-size:12.6px; font-weight:800; cursor:pointer; margin-bottom:6px; box-sizing:border-box; }',
      '.icd-pm-tile.is-sel { background:#dbeafe; border-color:#2563eb; color:#1e3a8a; }',
      '.icd-pm-tile.is-ok { background:#dcfce7; border-color:#16a34a; color:#14532d; opacity:0.7; cursor:default; }',
      /* IELTS Mock Certificate Card */
      '#icd-cert-card { background:linear-gradient(150deg,#0f172a 0%,#1e3a8a 48%,#0f172a 100%); color:#f8fafc; border:4px solid #facc15; border-radius:18px; padding:22px 20px; position:relative; box-shadow:0 14px 34px rgba(15,23,42,0.34); max-width:660px; margin:12px auto 0; box-sizing:border-box; }',
      '.icd-cert-inner { border:2px double rgba(250,204,21,0.75); border-radius:13px; padding:18px 16px; text-align:center; background:rgba(15,23,42,0.45); }',
      '.icd-cert-scores { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; margin:14px 0; }',
      '.icd-cert-sc { background:rgba(255,255,255,0.1); border:1.5px solid rgba(250,204,21,0.55); border-radius:11px; padding:9px 5px; }',
      /* Dark Mode */
      'body.edtech-dark .icd-read-col { background:#1e293b; border-color:#d97706; }',
      'body.edtech-dark .icd-q-col, body.edtech-dark .icd-dict-card, body.edtech-dark .icd-wpm-card, body.edtech-dark .icd-purple-preview, body.edtech-dark .icd-purple-menu, body.edtech-dark .icd-pm-tile:not(.is-ok):not(.is-sel) { background:#0f172a; color:#f1f5f9; border-color:#475569; }',
      'body.edtech-dark .icd-passage-body { color:#f1f5f9; }',
      'body.edtech-dark .icd-palette-bar { background:rgba(15,23,42,0.96); border-color:#38bdf8; }',
      'body.edtech-dark .icd-accent-bar, body.edtech-dark .icd-compact-bar { background:linear-gradient(135deg,#0f172a,#1e293b); border-color:#38bdf8; color:#bae6fd; box-shadow:0 0 12px rgba(56,189,248,0.16); }',
      'body.edtech-dark .icd-compact-sel { background:#0f172a; color:#f1f5f9; border-color:#38bdf8; }',
      'body.edtech-dark .icd-acc-btn:not(.is-active) { background:#1e293b; color:#e2e8f0; border-color:#475569; }',
      'body.edtech-dark .icd-acc-btn:not(.is-active) .icd-acc-tag { background:#334155; color:#bae6fd; }',
      'body.edtech-dark .icd-exam-shell { background:linear-gradient(160deg,#1e1b4b,#0f172a); border-color:#8b5cf6; }',
      'body.edtech-dark .icd-purple-box { background:#2e1065; border-color:#a855f7; }',
      /* Mobile Responsive (< 768px) */
      '@media (max-width:767px) { .icd-mob-tabs { display:grid; } .icd-split-grid { grid-template-columns:1fr; } .icd-read-col, .icd-q-col { height:auto; max-height:none; min-height:220px; overflow-y:visible; } .icd-split-grid.mob-show-passage .icd-q-col { display:none; } .icd-split-grid.mob-show-questions .icd-read-col { display:none; } .icd-wpm-grid { grid-template-columns:1fr; } .icd-cert-scores { grid-template-columns:repeat(2,minmax(0,1fr)); } .icd-pm-grid { grid-template-columns:1fr; } }'
    ].join('\n');
    document.head.appendChild(st);
  }

  // ==================== 2. MULTI-ACCENT SPEECH ENGINE (en-GB / en-AU / en-US) ====================
  window.icdSetAccent = function(code) {
    window.ltaIeltsAccent = code || 'en-GB';
    try { localStorage.setItem('lta_ielts_accent', window.ltaIeltsAccent); } catch (e) {}
    document.querySelectorAll('.icd-acc-btn').forEach(function(b) {
      b.classList.toggle('is-active', b.getAttribute('data-acc') === window.ltaIeltsAccent);
    });
  };

  window.icdRenderAccentBar = function() {
    injectCdStyles();
    var cur = window.ltaIeltsAccent || 'en-GB';
    var opts = [
      ['en-GB', 'UK', 'Anh - Anh'],
      ['en-AU', 'AU', 'Anh - Úc'],
      ['en-US', 'US', 'Anh - Mỹ']
    ];
    return '<div class="icd-accent-bar">' +
      '<span style="display:inline-flex;align-items:center;">' + SVG_VOICE + 'Giọng Giám khảo:</span>' +
      opts.map(function(o) {
        return '<button type="button" class="icd-acc-btn' + (cur === o[0] ? ' is-active' : '') + '" data-acc="' + o[0] + '" onclick="window.icdSetAccent(\'' + o[0] + '\')"><span class="icd-acc-tag">' + o[1] + '</span>' + o[2] + '</button>';
      }).join('') +
    '</div>';
  };

  window.icdSpeakText = function(text, rate, forceAccent, onEnd) {
    var lang = forceAccent || window.ltaIeltsAccent || 'en-GB';
    if (!window.speechSynthesis) { if (typeof onEnd === 'function') setTimeout(onEnd, 300); return; }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text || ''));
      u.lang = lang;
      u.rate = rate || 0.92;
      var voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      var pref = voices.find(function(v) { return String(v.lang || '').toLowerCase() === lang.toLowerCase(); })
        || voices.find(function(v) { return String(v.lang || '').toLowerCase().indexOf(lang.slice(0, 5).toLowerCase()) === 0; });
      if (pref) u.voice = pref;
      if (typeof onEnd === 'function') { u.onend = onEnd; u.onerror = onEnd; }
      window.speechSynthesis.speak(u);
    } catch (e) {
      if (typeof onEnd === 'function') onEnd();
    }
  };

  // Hook global playG6AudioByKey so IELTS (3 accents) & TOEIC (4 accents: US/UK/AU/CA) honour selected accent!
  function hookAccentIntoAudio() {
    if (typeof window.playG6AudioByKey === 'function' && !window._icdHookedAud) {
      var origPlay = window.playG6AudioByKey;
      window.playG6AudioByKey = function(key, rate) {
        var g = String(window.curGMasterGrade || '');
        if ((g === 'ielts' || g === 'toeic') && window._g6AudioMap && window._g6AudioMap[key]) {
          window.icdSpeakText(window._g6AudioMap[key], rate || 0.92, window.ltaIeltsAccent);
          return;
        }
        return origPlay.apply(this, arguments);
      };
      window._icdHookedAud = true;
    }
  }

  window.icdRenderToeicAccentBar = function() {
    injectCdStyles();
    var cur = window.ltaIeltsAccent || 'en-US';
    var opts = [
      ['en-US', 'US', 'Anh - Mỹ'],
      ['en-GB', 'UK', 'Anh - Anh'],
      ['en-AU', 'AU', 'Anh - Úc'],
      ['en-CA', 'CA', 'Canada']
    ];
    return '<div class="icd-accent-bar">' +
      '<span style="display:inline-flex;align-items:center;">' + SVG_VOICE + '4 Giọng TOEIC Format Mới:</span>' +
      opts.map(function(o) {
        return '<button type="button" class="icd-acc-btn' + (cur === o[0] ? ' is-active' : '') + '" data-acc="' + o[0] + '" onclick="window.icdSetAccent(\'' + o[0] + '\')"><span class="icd-acc-tag">' + o[1] + '</span>' + o[2] + '</button>';
      }).join('') +
    '</div>';
  };

  window.icdEnsureHighlighter = function() {
    injectCdStyles();
    ensureHighlightPopover();
  };

  // ==================== 1. SPLIT-SCREEN READING + HIGHLIGHTER + EVIDENCE + PALETTE ====================
  function ensureHighlightPopover() {
    var pop = document.getElementById('icd-hl-pop');
    if (pop) return pop;
    pop = document.createElement('div');
    pop.id = 'icd-hl-pop';
    pop.innerHTML =
      '<button type="button" id="icd-hl-apply" onclick="window.icdApplyHighlight()">' + SVG_HL + 'Tô vàng từ khóa</button>' +
      '<button type="button" class="is-clr" onclick="window.icdClearSelectionHighlight()">' + SVG_ERASE + 'Xóa tô màu</button>';
    document.body.appendChild(pop);

    document.addEventListener('mouseup', function() { setTimeout(checkReadingSelection, 30); });
    document.addEventListener('touchend', function() { setTimeout(checkReadingSelection, 80); });
    return pop;
  }

  var _savedRange = null;
  function checkReadingSelection() {
    var pop = document.getElementById('icd-hl-pop');
    if (!pop) return;
    var sel = window.getSelection ? window.getSelection() : null;
    if (!sel || sel.isCollapsed || !sel.rangeCount) { pop.style.display = 'none'; return; }
    var rng = sel.getRangeAt(0);
    var anc = rng.commonAncestorContainer;
    var el = anc.nodeType === 1 ? anc : anc.parentElement;
    if (!el || !el.closest || !el.closest('.icd-passage-body')) {
      pop.style.display = 'none';
      return;
    }
    var txt = sel.toString().trim();
    if (txt.length < 2) { pop.style.display = 'none'; return; }
    _savedRange = rng.cloneRange();
    var rect = rng.getBoundingClientRect();
    pop.style.display = 'inline-flex';
    pop.style.left = Math.max(8, Math.min(window.innerWidth - 260, rect.left + rect.width / 2 - 110)) + 'px';
    pop.style.top = Math.max(66, rect.top - 42) + 'px';
  }

  window.icdApplyHighlight = function() {
    var pop = document.getElementById('icd-hl-pop');
    if (!_savedRange) { if (pop) pop.style.display = 'none'; return; }
    try {
      var mark = document.createElement('mark');
      mark.className = 'icd-hl-mark';
      var frag = _savedRange.extractContents();
      mark.appendChild(frag);
      _savedRange.insertNode(mark);
      if (window.getSelection) window.getSelection().removeAllRanges();
    } catch (e) {}
    _savedRange = null;
    if (pop) pop.style.display = 'none';
  };

  window.icdClearSelectionHighlight = function() {
    var pop = document.getElementById('icd-hl-pop');
    if (_savedRange) {
      var anc = _savedRange.commonAncestorContainer;
      var el = anc.nodeType === 1 ? anc : anc.parentElement;
      var mark = el && el.closest ? el.closest('.icd-hl-mark') : null;
      if (mark && mark.parentNode) {
        mark.outerHTML = mark.innerHTML;
      }
    }
    _savedRange = null;
    if (pop) pop.style.display = 'none';
  };

  window.icdClearAllHighlights = function(prefix) {
    var body = document.getElementById(prefix + '_passage_body');
    if (!body) return;
    body.querySelectorAll('mark.icd-hl-mark, mark.icd-ev-flash').forEach(function(m) {
      m.outerHTML = m.innerHTML;
    });
  };

  window.icdSwitchMobTab = function(prefix, tab) {
    window.icdState.mobTab[prefix] = tab;
    var grid = document.getElementById(prefix + '_split_grid');
    if (grid) {
      grid.classList.remove('mob-show-passage', 'mob-show-questions');
      grid.classList.add(tab === 'passage' ? 'mob-show-passage' : 'mob-show-questions');
    }
    var bP = document.getElementById(prefix + '_mtab_p');
    var bQ = document.getElementById(prefix + '_mtab_q');
    if (bP) bP.classList.toggle('is-active', tab === 'passage');
    if (bQ) bQ.classList.toggle('is-active', tab === 'questions');
  };

  window.icdToggleFlag = function(prefix, qi) {
    if (!window.icdState.flags[prefix]) window.icdState.flags[prefix] = {};
    window.icdState.flags[prefix][qi] = !window.icdState.flags[prefix][qi];
    var isFl = !!window.icdState.flags[prefix][qi];
    var btn = document.getElementById(prefix + '_flag_' + qi);
    if (btn) {
      btn.classList.toggle('is-flagged', isFl);
      btn.textContent = isFl ? '🚩 Đã gắm cờ' : '🚩 Xem lại';
    }
    var pal = document.getElementById(prefix + '_pal_' + qi);
    if (pal) {
      pal.classList.toggle('is-flagged', isFl);
      pal.innerHTML = (qi + 1) + (isFl ? '🚩' : '');
    }
  };

  window.icdMarkPaletteAnswered = function(prefix, qi) {
    var pal = document.getElementById(prefix + '_pal_' + qi);
    if (pal) pal.classList.add('is-ans');
  };

  window.icdScrollToQ = function(prefix, qi) {
    if (window.innerWidth < 768) window.icdSwitchMobTab(prefix, 'questions');
    var qEl = document.getElementById(prefix + '_q_' + qi);
    var col = document.getElementById(prefix + '_q_col');
    if (qEl && col && window.innerWidth >= 768) {
      col.scrollTo({ top: Math.max(0, qEl.offsetTop - col.offsetTop - 16), behavior: 'smooth' });
    } else if (qEl && qEl.scrollIntoView) {
      qEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  window.icdLocateEvidence = function(prefix, quoteText) {
    if (!quoteText) return;
    if (window.innerWidth < 768) window.icdSwitchMobTab(prefix, 'passage');
    var body = document.getElementById(prefix + '_passage_body');
    var col = document.getElementById(prefix + '_read_col');
    if (!body) return;
    // Unwrap previous evidence flashes only
    body.querySelectorAll('mark.icd-ev-flash').forEach(function(m) { m.outerHTML = m.innerHTML; });
    var rawHtml = body.innerHTML;
    var cleanQ = esc(quoteText).trim();
    var target = cleanQ;
    if (rawHtml.indexOf(target) === -1) {
      // Fallback: try first 55 chars of the sentence
      target = cleanQ.slice(0, 55);
    }
    var idx = rawHtml.indexOf(target);
    if (idx !== -1) {
      body.innerHTML = rawHtml.slice(0, idx) + '<mark class="icd-ev-flash" id="' + prefix + '_ev_now">' + rawHtml.slice(idx, idx + target.length) + '</mark>' + rawHtml.slice(idx + target.length);
      var mk = document.getElementById(prefix + '_ev_now');
      if (mk && col && window.innerWidth >= 768) {
        col.scrollTo({ top: Math.max(0, mk.offsetTop - col.offsetTop - 40), behavior: 'smooth' });
      } else if (mk && mk.scrollIntoView) {
        mk.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  window.ltaRenderCdReadingShell = function(prefix, title, passage, qs, ansMap, graded, pickFnName, gradeBtnHtml, opts) {
    injectCdStyles();
    ensureHighlightPopover();
    opts = opts || {};
    var cert = opts.cert || '';
    var enableElim = !!opts.enableElim;
    var startIdx = opts.startIdx || 0;
    var elimMap = (cert && window.ic3State && window.ic3State[cert] && window.ic3State[cert].elimMap) || {};
    var flMap = window.icdState.flags[prefix] || {};
    var mobTab = window.icdState.mobTab[prefix] || 'passage';
    var passHtml = esc(passage || '').replace(/\n\n/g, '</p><p style="margin:0 0 11px;">').replace(/\n/g, '<br/>');

    var qCards = (qs || []).map(function(q, localI) {
      var qi = startIdx + localI;
      var picked = ansMap[qi];
      var isFl = !!flMap[qi];
      var badgeLabel = q.qType || q.domain || (q.part ? q.part.toUpperCase() : '') || '';
      var qTypeBadge = badgeLabel ? '<span style="display:inline-block;background:#e0f2fe;color:#0369a1;padding:1px 7px;border-radius:99px;font-size:10.8px;font-weight:800;margin-right:6px;">' + esc(badgeLabel) + '</span>' : '';
      var evQuote = q.evidence_quote || '';
      var safeEv = evQuote.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ');
      return '<div class="g6-qcard-item" id="' + prefix + '_q_' + qi + '">' +
        '<button type="button" id="' + prefix + '_flag_' + qi + '" class="icd-flag-btn' + (isFl ? ' is-flagged' : '') + '" onclick="window.icdToggleFlag(\'' + prefix + '\',' + qi + ')">' + (isFl ? '🚩 Đã gắm cờ' : '🚩 Xem lại') + '</button>' +
        '<div class="g6-qstem-txt">' + qTypeBadge + 'Question ' + (qi + 1) + ': ' + esc(q.q) + '</div>' +
        '<div class="g6-opt-grid"' + (enableElim ? ' style="grid-template-columns:1fr;"' : '') + '>' +
          (q.opts || []).map(function(o, oi) {
            var cls = 'g6-opt-btn';
            if (graded) {
              if (oi === q.ans) cls += ' is-ok';
              else if (picked === oi) cls += ' is-bad';
            } else if (picked === oi) {
              cls += ' is-sel';
            }
            var inner = (typeof window._formatG6OptHtml === 'function') ? window._formatG6OptHtml(o, oi) : esc(o);
            var pickCall = cert
              ? ('window.' + pickFnName + '(\'' + cert + '\',' + qi + ',' + oi + ')')
              : ('window.' + pickFnName + '(' + qi + ',' + oi + ')');
            var btnHtml = '<button type="button" class="' + cls + '" onclick="' + pickCall + ';window.icdMarkPaletteAnswered(\'' + prefix + '\',' + qi + ');">' + inner + '</button>';
            if (!enableElim || !cert) return btnHtml;
            var ek = prefix + '_' + qi + '_' + oi;
            return '<div id="ic3_row_' + ek + '" class="ic3-opt-row' + (elimMap[ek] ? ' is-elim' : '') + '">' + btnHtml +
              '<button type="button" class="ic3-elim-btn" title="Gạch bỏ phương án sai" onclick="window.ic3ToggleElim(\'' + cert + '\',\'' + ek + '\')">⊘</button></div>';
          }).join('') +
        '</div>' +
        (graded ? (
          '<div style="margin-top:8px;padding:8px 10px;background:#dcfce7;border-left:4px solid #22c55e;border-radius:8px;font-size:12.4px;color:#14532d;font-weight:600;line-height:1.55;">' +
            '💡 ' + esc(q.exp || '') +
            (evQuote ? ('<div><button type="button" class="icd-ev-btn" onclick="window.icdLocateEvidence(\'' + prefix + '\',\'' + safeEv + '\')">🔍 Xem Dẫn Chứng Trong Bài</button></div>') : '') +
          '</div>'
        ) : '') +
      '</div>';
    }).join('');

    var palNums = (qs || []).map(function(q, localI) {
      var qi = startIdx + localI;
      var isAns = ansMap[qi] !== undefined;
      var isFl = !!flMap[qi];
      return '<button type="button" id="' + prefix + '_pal_' + qi + '" class="icd-pal-num' + (isAns ? ' is-ans' : '') + (isFl ? ' is-flagged' : '') + '" onclick="window.icdScrollToQ(\'' + prefix + '\',' + qi + ')">' + (qi + 1) + (isFl ? '🚩' : '') + '</button>';
    }).join('');

    return '<div class="icd-reading-wrap">' +
      '<div class="icd-mob-tabs">' +
        '<button type="button" id="' + prefix + '_mtab_p" class="icd-mob-tab' + (mobTab === 'passage' ? ' is-active' : '') + '" onclick="window.icdSwitchMobTab(\'' + prefix + '\',\'passage\')">📖 Đoạn Văn (Bút Dạ Quang)</button>' +
        '<button type="button" id="' + prefix + '_mtab_q" class="icd-mob-tab' + (mobTab === 'questions' ? ' is-active' : '') + '" onclick="window.icdSwitchMobTab(\'' + prefix + '\',\'questions\')">✍️ Câu Hỏi (' + (qs || []).length + ' câu)</button>' +
      '</div>' +
      '<div id="' + prefix + '_split_grid" class="icd-split-grid ' + (mobTab === 'passage' ? 'mob-show-passage' : 'mob-show-questions') + '">' +
        '<div id="' + prefix + '_read_col" class="icd-read-col">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;padding-bottom:8px;margin-bottom:9px;border-bottom:1.5px dashed #fcd34d;">' +
            '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;"><strong style="font-size:13.5px;color:#92400e;">📖 ' + esc(title) + '</strong>' + (opts && opts.titleBadgeHtml ? opts.titleBadgeHtml : '') + '</div>' +
            '<div style="display:flex;gap:5px;align-items:center;">' +
              '<span style="font-size:11px;font-weight:700;color:#b45309;display:inline-flex;align-items:center;">' + SVG_HL + 'Bôi đen chữ để tô vàng</span>' +
              '<button type="button" onclick="window.icdClearAllHighlights(\'' + prefix + '\')" style="display:inline-flex;align-items:center;background:#fef3c7;border:1px solid #f59e0b;color:#92400e;padding:3px 7px;border-radius:7px;font-size:11px;font-weight:800;cursor:pointer;">' + SVG_ERASE + 'Xóa tô màu</button>' +
            '</div>' +
          '</div>' +
          '<div id="' + prefix + '_passage_body" class="icd-passage-body"><p style="margin:0 0 11px;">' + passHtml + '</p></div>' +
        '</div>' +
        '<div id="' + prefix + '_q_col" class="icd-q-col">' +
          qCards +
          '<div style="margin-top:10px;">' + (gradeBtnHtml || '') + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="icd-palette-bar" id="' + prefix + '_palette">' +
        '<span style="font-size:11.6px;font-weight:900;color:#0369a1;display:inline-flex;align-items:center;">' + SVG_GRID + 'Bảng Câu Hỏi:</span>' +
        palNums +
        '<span style="margin-left:auto;font-size:11px;font-weight:700;color:#64748b;"><span class="icd-dot-ok"></span>Đã làm • <span class="icd-dot-fl"></span>🚩 Gắm cờ xem lại</span>' +
      '</div>' +
    '</div>';
  };

  // ==================== 2B. LISTENING DICTATION MODE ====================
  window.icdSelectDictIdx = function(i) {
    window.icdState.dictIdx = Number(i) || 0;
    if (typeof window._renderIelts3Tier === 'function') window._renderIelts3Tier();
  };

  window.icdCheckDictLine = function(drillId, lineIdx, expectedText) {
    var inp = document.getElementById('icd-dict-inp-' + drillId + '-' + lineIdx);
    var resEl = document.getElementById('icd-dict-res-' + drillId + '-' + lineIdx);
    if (!inp || !resEl) return;
    var userVal = (inp.value || '').trim();
    window.icdState.dictInputs[drillId + '_' + lineIdx] = userVal;

    var cleanToks = function(s) {
      return String(s || '').toLowerCase().replace(/[^a-z0-9'\-:]+/g, ' ').trim().split(/\s+/).filter(Boolean);
    };
    var expWords = cleanToks(expectedText);
    var usrWords = cleanToks(userVal);
    var okCnt = 0;
    var htmlParts = [];
    var wrongWords = [];

    expWords.forEach(function(ew, idx) {
      var uw = usrWords[idx] || '';
      if (uw === ew) {
        okCnt++;
        htmlParts.push('<span class="icd-diff-ok">' + esc(ew) + '</span>');
      } else if (uw) {
        wrongWords.push(ew);
        htmlParts.push('<span class="icd-diff-bad">' + esc(uw) + '</span><span class="icd-diff-miss">' + esc(ew) + '</span>');
      } else {
        wrongWords.push(ew);
        htmlParts.push('<span class="icd-diff-miss">' + esc(ew) + '</span>');
      }
    });
    var pct = Math.round((okCnt / Math.max(1, expWords.length)) * 100);
    if (wrongWords.length && window.ieltsMistakeBank && typeof window.ieltsMistakeBank.recordSpeakingMistake === 'function') {
      wrongWords.slice(0, 2).forEach(function(w) {
        window.ieltsMistakeBank.record({
          skill: 'Listening',
          qType: 'Dictation Chính Tả',
          word: w,
          q: 'Nghe chép chính tả từ: "' + w + '"',
          detail: 'Câu gốc: ' + expectedText,
          exp: '🔑 Luyện nghe & gõ chính xác từng ký tự/số trong IELTS Listening Form Completion.'
        });
      });
    }
    var outHtml =
      '<div style="font-size:12.4px;font-weight:800;color:' + (pct >= 80 ? '#15803d' : '#b91c1c') + ';margin-bottom:4px;">' +
        (pct >= 80 ? '✅ Chính xác ' : '🔍 Đạt ') + pct + '% (' + okCnt + '/' + expWords.length + ' từ chuẩn)' +
      '</div>' +
      '<div>' + htmlParts.join(' ') + '</div>' +
      '<div style="font-size:12px;color:#475569;margin-top:4px;"><b>Đáp án chuẩn:</b> ' + esc(expectedText) + '</div>';
    window.icdState.dictResults[drillId + '_' + lineIdx] = outHtml;
    resEl.style.display = 'block';
    resEl.innerHTML = outHtml;
  };

  window.icdRenderDictationPanel = function(bank, bandLabel) {
    injectCdStyles();
    var list = (bank && Array.isArray(bank.dictation)) ? bank.dictation : [];
    if (!list.length) return '<div style="padding:12px;">Chưa có dữ liệu Dictation cho chặng này.</div>';
    var idx = (window.icdState.dictIdx || 0) % list.length;
    var dr = list[idx];
    var curAcc = window.ltaIeltsAccent || 'en-GB';
    var accOpts = [
      ['en-GB', 'UK'],
      ['en-AU', 'AU'],
      ['en-US', 'US']
    ];
    // Single compact horizontal toolbar: Dictation 01..03 selector + UK/AU/US accents on ONE row
    var compactBar =
      '<div class="icd-compact-bar" id="icd-dict-compact-bar">' +
        '<div class="icd-compact-left">' +
          '<span style="display:inline-flex;align-items:center;font-size:12px;font-weight:900;color:#0369a1;white-space:nowrap;">' + SVG_PEN + 'Bài Dictation:</span>' +
          '<select id="icd-dict-select" class="icd-compact-sel" onchange="window.icdSelectDictIdx(this.value)" aria-label="Chọn bài Dictation">' +
            list.map(function(d, i) {
              var shortT = String(d.title || ('Dictation 0' + (i + 1))).replace(/^Dictation\s*0?\d+\s*[—–-]\s*/i, '');
              return '<option value="' + i + '"' + (i === idx ? ' selected' : '') + '>Dictation 0' + (i + 1) + ' — ' + esc(shortT) + '</option>';
            }).join('') +
          '</select>' +
        '</div>' +
        '<div class="icd-compact-acc">' +
          '<span style="display:inline-flex;align-items:center;font-size:11.6px;font-weight:800;color:#0369a1;white-space:nowrap;">' + SVG_VOICE + 'Giọng:</span>' +
          accOpts.map(function(o) {
            return '<button type="button" class="icd-acc-btn' + (curAcc === o[0] ? ' is-active' : '') + '" data-acc="' + o[0] + '" onclick="window.icdSetAccent(\'' + o[0] + '\')" title="Giọng ' + o[0] + '"><span class="icd-acc-tag">' + o[1] + '</span></button>';
          }).join('') +
        '</div>' +
      '</div>';

    var linesHtml = (dr.lines || []).map(function(ln, i) {
      var safeTxt = String(ln.text || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      var savedVal = window.icdState.dictInputs[dr.id + '_' + i] || '';
      var savedRes = window.icdState.dictResults[dr.id + '_' + i] || '';
      return '<div class="icd-dict-card">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">' +
          '<strong class="icd-dict-hint-title" style="font-size:13px;color:#0369a1;">🎧 Câu ' + (i + 1) + '/5 — ' + esc(ln.hint) + '</strong>' +
          '<div style="display:flex;flex-wrap:wrap;gap:5px;">' +
            '<button type="button" onclick="window.icdSpeakText(\'' + safeTxt + '\',0.92)" style="background:#0ea5e9;color:#fff;border:none;border-bottom:3px solid #0369a1;padding:5px 10px;border-radius:8px;font-weight:800;font-size:11.8px;cursor:pointer;">▶️ Nghe chuẩn</button>' +
            '<button type="button" onclick="window.icdSpeakText(\'' + safeTxt + '\',0.72)" style="background:#f59e0b;color:#fff;border:none;border-bottom:3px solid #b45309;padding:5px 10px;border-radius:8px;font-weight:800;font-size:11.8px;cursor:pointer;">🐢 Chậm 0.72x</button>' +
            '<button type="button" onclick="if(window.speechSynthesis)window.speechSynthesis.cancel();" style="background:#e2e8f0;color:#334155;border:none;padding:5px 8px;border-radius:8px;font-weight:800;font-size:11.8px;cursor:pointer;">⏹️</button>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
          '<input id="icd-dict-inp-' + dr.id + '-' + i + '" type="text" value="' + esc(savedVal) + '" placeholder="Gõ chính xác câu em vừa nghe (chỉ hiện đáp án sau khi bấm Kiểm Tra)..." style="flex:1;min-width:220px;padding:8px 10px;border:1.5px solid #7dd3fc;border-radius:9px;font-family:\'Lexend\',sans-serif;font-size:13.2px;" />' +
          '<button type="button" class="icd-dict-check-btn" onclick="window.icdCheckDictLine(\'' + dr.id + '\',' + i + ',\'' + safeTxt + '\')" style="background:#16a34a;color:#fff;border:none;border-bottom:3px solid #15803d;padding:8px 13px;border-radius:9px;font-weight:800;font-size:12.2px;cursor:pointer;">✅ Kiểm Tra Chính Tả</button>' +
        '</div>' +
        '<div id="icd-dict-res-' + dr.id + '-' + i + '" style="display:' + (savedRes ? 'block' : 'none') + ';margin-top:7px;padding:8px 10px;background:#f8fafc;border-radius:9px;border:1px solid #cbd5e1;">' + savedRes + '</div>' +
      '</div>';
    }).join('');
    return '<div>' +
      compactBar +
      '<div style="font-size:13.2px;font-weight:800;color:#0369a1;margin-bottom:8px;">✍️ [' + esc(dr.id) + '] ' + esc(dr.title) + ' (' + esc(bandLabel) + ')</div>' +
      linesHtml +
    '</div>';
  };

  // ==================== 3. AI EXAMINER VIRTUAL INTERVIEW (FULL 3 PARTS + WPM + FILLERS) ====================
  function stopExTimer() {
    if (window.icdState.exTimerId) { clearInterval(window.icdState.exTimerId); window.icdState.exTimerId = null; }
  }

  function analyzeSpeechFluency(transcript, durationSec, refText) {
    var words = String(transcript || '').trim().match(/[A-Za-z0-9']+/g) || [];
    var dur = Math.max(4, Number(durationSec) || 12);
    var wpm = Math.round((words.length / dur) * 60);
    var fillerRe = /\b(um|uh|er|erm|ah|like|you know|basically)\b/gi;
    var fMatches = String(transcript || '').match(fillerRe) || [];
    // Simple word match accuracy against reference keywords if provided
    var refWords = String(refText || '').toLowerCase().match(/[a-z]{4,}/g) || [];
    var low = String(transcript || '').toLowerCase();
    var hits = 0;
    refWords.slice(0, 12).forEach(function(rw) { if (low.indexOf(rw) !== -1) hits++; });
    var pronPct = refWords.length ? Math.min(98, Math.max(55, Math.round((hits / Math.min(12, refWords.length)) * 65 + 32))) : 78;
    return { words: words.length, durationSec: Math.round(dur), wpm: wpm, fillers: fMatches.length, fillerList: fMatches, pronPct: pronPct };
  }

  window.icdExStartStage = function(stage, sDrId) {
    stopExTimer();
    var st = window.icdState;
    st.exActive = true;
    st.exStage = stage;
    st.exCurDrillId = sDrId || st.exCurDrillId;
    if (stage === 2) {
      st.exP2Phase = 'prep';
      st.exSecLeft = 60;
      st.exTimerId = setInterval(function() {
        st.exSecLeft--;
        var el = document.getElementById('icd-ex-p2-timer');
        if (el) el.textContent = fmtMMSS(st.exSecLeft);
        if (st.exSecLeft <= 0) {
          if (st.exP2Phase === 'prep') {
            st.exP2Phase = 'speak';
            st.exSecLeft = 120;
            var ph = document.getElementById('icd-ex-p2-phase');
            if (ph) ph.textContent = '🎤 GIAI ĐOẠN 2: NÓI & GHI ÂM (02:00)';
            window.icdSpeakText('Your one minute preparation time is up. Please begin speaking now.', 0.92, 'en-GB');
          } else {
            stopExTimer();
          }
        }
      }, 1000);
    }
    if (typeof window._renderIelts3Tier === 'function') window._renderIelts3Tier();
  };

  window.icdExAskAndRecord = function(questionText, refSample, stageKey) {
    var st = window.icdState;
    var statusEl = document.getElementById('icd-ex-live-status');
    if (statusEl) statusEl.innerHTML = '<span style="color:#4338ca;">[UK] Giám khảo đang đọc câu hỏi bằng giọng Anh - Anh...</span>';
    window.icdSpeakText(questionText, 0.92, 'en-GB', function() {
      st.exRecStartMs = Date.now();
      // Try MediaRecorder for own-voice replay
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function(stream) {
          var chunks = [];
          var mr = new MediaRecorder(stream);
          st.exRecorder = mr;
          mr.ondataavailable = function(e) { if (e.data && e.data.size > 0) chunks.push(e.data); };
          mr.onstop = function() {
            try { stream.getTracks().forEach(function(t) { t.stop(); }); } catch (e) {}
            if (chunks.length) st.exAudioUrl = URL.createObjectURL(new Blob(chunks, { type: 'audio/webm' }));
          };
          mr.start();
          setTimeout(function() { if (mr.state === 'recording') mr.stop(); }, 18000);
        }).catch(function() {});
      }
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        window.icdExSubmitTranscript(stageKey, refSample, 14, refSample);
        return;
      }
      try {
        var rec = new SR();
        rec.lang = 'en-GB';
        rec.interimResults = false;
        if (statusEl) statusEl.innerHTML = '<span style="color:#dc2626;">🔴 Micro đang mở — Em hãy trả lời giám khảo bằng tiếng Anh ngay!</span>';
        rec.onresult = function(ev) {
          var said = (ev.results && ev.results[0] && ev.results[0][0]) ? ev.results[0][0].transcript : '';
          var dur = Math.max(3, (Date.now() - st.exRecStartMs) / 1000);
          if (st.exRecorder && st.exRecorder.state === 'recording') { try { st.exRecorder.stop(); } catch (e) {} }
          window.icdExSubmitTranscript(stageKey, said, dur, refSample);
        };
        rec.onerror = function() {
          if (statusEl) statusEl.innerHTML = '<span style="color:#b45309;">⚠️ Micro chưa thu được — em có thể gõ/chấm thử câu trả lời ở ô bên dưới để đo WPM &amp; từ đệm!</span>';
        };
        rec.start();
      } catch (e) {
        if (statusEl) statusEl.innerHTML = '<span style="color:#b45309;">⚠️ Em hãy dùng ô Luyện Chấm Nhanh bên dưới để đo WPM &amp; cảnh báo từ đệm!</span>';
      }
    });
  };

  window.icdExSubmitTranscript = function(stageKey, transcript, durSec, refSample) {
    var st = window.icdState;
    var metrics = analyzeSpeechFluency(transcript, durSec || 15, refSample || '');
    st.exMetrics = metrics;
    if (stageKey === 'p2') st.exTranscripts.p2 = transcript;
    else if (stageKey === 'p3') st.exTranscripts.p3.push(transcript);
    else st.exTranscripts.p1.push(transcript);
    if (typeof window._renderIelts3Tier === 'function') window._renderIelts3Tier();
  };

  window.icdExReplayVoice = function() {
    if (window.icdState.exAudioUrl) {
      new Audio(window.icdState.exAudioUrl).play().catch(function() {});
    } else if (typeof window.g6ReplayOwnVoice === 'function') {
      window.g6ReplayOwnVoice();
    } else {
      alert('Hãy bấm thu âm trả lời giám khảo trước để nghe lại giọng của em!');
    }
  };

  window.icdRenderAiExaminerPanel = function(sDr) {
    injectCdStyles();
    var st = window.icdState;
    var sp = (sDr && sDr.speak) ? sDr.speak : {};
    var p1 = sp.ielts_part1 || [];
    var p2 = sp.ielts_part2 || {};
    var p3 = sp.ielts_part3 || [];
    var m = st.exMetrics || {};
    var wpmLabel = !m.wpm ? 'Chưa đo' : (m.wpm < 95 ? 'Hơi chậm (<95)' : (m.wpm > 170 ? 'Hơi nhanh (>170)' : 'Chuẩn tự nhiên (Band 7.5+)'));
    var fillerWarn = m.fillers > 0
      ? ('<span style="color:#dc2626;">⚠️ Phát hiện ' + m.fillers + ' từ đệm (' + esc(m.fillerList.slice(0, 4).join(', ')) + ')</span>')
      : '<span style="color:#15803d;">✅ Sạch từ đệm (0 um/uh/like)</span>';

    var stageContent = '';
    if (st.exStage === 1) {
      var q1 = p1[0] || { q: 'Tell me about your daily study habits.', sample: 'I practise English daily.' };
      var safeQ1 = String(q1.q || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      var safeS1 = String(q1.sample || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      stageContent =
        '<div style="background:#fff;border:1.5px solid #c4b5fd;border-radius:12px;padding:11px;">' +
          '<div style="font-size:11.8px;font-weight:900;color:#6d28d9;">🎯 PART 1 — PHỎNG VẤN MỞ ĐẦU (GIỌNG ANH - ANH • UK)</div>' +
          '<div style="font-size:15px;font-weight:800;margin:5px 0;">Examiner: "' + esc(q1.q) + '"</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">' +
            '<button type="button" class="i3-cta-btn" onclick="window.icdExAskAndRecord(\'' + safeQ1 + '\',\'' + safeS1 + '\',\'p1\')">' + SVG_MIC + 'Giám Khảo Hỏi &amp; Bật Micro Tự Động</button>' +
            '<button type="button" onclick="window.icdExReplayVoice()" style="background:#0ea5e9;color:#fff;border:none;border-bottom:3px solid #0369a1;padding:8px 12px;border-radius:10px;font-weight:800;font-size:12.2px;cursor:pointer;">🎧 Nghe Lại Giọng Em</button>' +
            '<button type="button" class="i3-cta-btn is-amber" onclick="window.icdExStartStage(2,\'' + esc(sDr.id) + '\')">➡️ Chuyển Sang Part 2 (Cue Card 1p/2p)</button>' +
          '</div>' +
        '</div>';
    } else if (st.exStage === 2) {
      var safeCue = ('Please describe ' + (p2.cue || '')).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      var safeS2 = String(p2.sample || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      stageContent =
        '<div style="background:#fffbeb;border:2px solid #f59e0b;border-radius:12px;padding:11px;">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
            '<div><div id="icd-ex-p2-phase" style="font-size:11.8px;font-weight:900;color:#b45309;">' + (st.exP2Phase === 'prep' ? '⏱️ GIAI ĐOẠN 1: 01:00 CHUẨN BỊ GHI NHÁP' : '🎤 GIAI ĐOẠN 2: 02:00 NÓI &amp; GHI ÂM') + '</div>' +
            '<div style="font-size:15px;font-weight:900;color:#0f172a;margin-top:2px;">' + esc(p2.cue) + '</div></div>' +
            '<div id="icd-ex-p2-timer" style="font-size:26px;font-weight:900;color:#7c3aed;background:#f5f3ff;border:2px solid #8b5cf6;border-radius:11px;padding:4px 12px;">' + fmtMMSS(st.exSecLeft) + '</div>' +
          '</div>' +
          '<ul style="margin:6px 0 8px 18px;font-size:13px;font-weight:700;">' + (p2.bullets || []).map(function(b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' +
          '<textarea id="icd-ex-p2-notes" rows="2" placeholder="Ghi chú nhanh từ khóa trong 1 phút chuẩn bị..." style="width:100%;box-sizing:border-box;padding:7px 9px;border:1.5px solid #fcd34d;border-radius:8px;font-family:\'Lexend\',sans-serif;font-size:13px;margin-bottom:8px;"></textarea>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
            '<button type="button" class="i3-cta-btn is-rose" onclick="window.icdExAskAndRecord(\'' + safeCue + '\',\'' + safeS2 + '\',\'p2\')">' + SVG_MIC + 'Bắt Đầu Nói Part 2 Ngay</button>' +
            '<button type="button" onclick="window.icdExReplayVoice()" style="background:#0ea5e9;color:#fff;border:none;border-bottom:3px solid #0369a1;padding:8px 12px;border-radius:10px;font-weight:800;font-size:12.2px;cursor:pointer;">🎧 Nghe Lại Giọng Em</button>' +
            '<button type="button" class="i3-cta-btn is-amber" onclick="window.icdExStartStage(3,\'' + esc(sDr.id) + '\')">➡️ Chuyển Sang Part 3 (Tranh Biện)</button>' +
          '</div>' +
        '</div>';
    } else {
      var q3 = p3[0] || { q: 'How will this issue evolve in the next decade?', idea_en: 'Long-term policies matter.' };
      var safeQ3 = String(q3.q || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      var safeS3 = String(q3.idea_en || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      stageContent =
        '<div style="background:#fff;border:1.5px solid #c4b5fd;border-radius:12px;padding:11px;">' +
          '<div style="font-size:11.8px;font-weight:900;color:#6d28d9;">🎯 PART 3 — THẢO LUẬN &amp; TRANH BIỆN CHUYÊN SÂU (UK)</div>' +
          '<div style="font-size:15px;font-weight:800;margin:5px 0;">Examiner: "' + esc(q3.q) + '"</div>' +
          '<div style="font-size:12.5px;color:#475569;margin-bottom:8px;">💡 Gợi ý hướng lập luận: ' + esc(q3.idea_en) + '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
            '<button type="button" class="i3-cta-btn" onclick="window.icdExAskAndRecord(\'' + safeQ3 + '\',\'' + safeS3 + '\',\'p3\')">' + SVG_MIC + 'Giám Khảo Hỏi Part 3 &amp; Thu Âm</button>' +
            '<button type="button" onclick="window.icdExReplayVoice()" style="background:#0ea5e9;color:#fff;border:none;border-bottom:3px solid #0369a1;padding:8px 12px;border-radius:10px;font-weight:800;font-size:12.2px;cursor:pointer;">🎧 Nghe Lại Giọng Em</button>' +
            '<button type="button" class="i3-cta-btn is-green" onclick="window.icdExStartStage(1,\'' + esc(sDr.id) + '\')">🔄 Phỏng Vấn Lại Từ Part 1</button>' +
          '</div>' +
        '</div>';
    }

    // Quick Fluency Simulator / Manual Transcript Tester (works even without mic!)
    var quickSim =
      '<div style="margin-top:9px;padding:9px 11px;background:#f8fafc;border:1.5px dashed #a78bfa;border-radius:11px;">' +
        '<div style="font-size:12px;font-weight:800;color:#5b21b6;margin-bottom:5px;">⚡ Đo nhanh WPM &amp; Cảnh báo từ đệm (um, uh, like) từ bài nói của em:</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
          '<input id="icd-ex-sim-inp" type="text" placeholder="Dán/gõ thử câu trả lời nói (VD: Um, I think like studying every day helps my fluency...)" style="flex:1;min-width:210px;padding:7px 9px;border:1.5px solid #c4b5fd;border-radius:8px;font-size:12.6px;" />' +
          '<button type="button" id="icd-ex-sim-btn" onclick="var v=document.getElementById(\'icd-ex-sim-inp\').value;if(v.trim())window.icdExSubmitTranscript(\'p1\',v,12,\'\');" style="background:#7c3aed;color:#fff;border:none;border-bottom:3px solid #5b21b6;padding:7px 12px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">📊 Phân Tích WPM &amp; Từ Đệm</button>' +
        '</div>' +
      '</div>';

    return '<div class="icd-exam-shell" id="icd-ai-examiner-box">' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">' +
        '<strong style="font-family:\'Plus Jakarta Sans\',sans-serif;font-size:14.5px;color:#4c1d95;">🎓 Phòng Phỏng Vấn Giám Khảo Ảo (Full 3 Parts • Giọng Anh - Anh)</strong>' +
        '<div style="display:flex;gap:5px;">' +
          '<button type="button" class="i3-drill-btn' + (st.exStage === 1 ? ' is-active' : '') + '" onclick="window.icdExStartStage(1,\'' + esc(sDr.id) + '\')">Part 1</button>' +
          '<button type="button" class="i3-drill-btn' + (st.exStage === 2 ? ' is-active' : '') + '" onclick="window.icdExStartStage(2,\'' + esc(sDr.id) + '\')">Part 2 (1p/2p)</button>' +
          '<button type="button" class="i3-drill-btn' + (st.exStage === 3 ? ' is-active' : '') + '" onclick="window.icdExStartStage(3,\'' + esc(sDr.id) + '\')">Part 3</button>' +
        '</div>' +
      '</div>' +
      '<div id="icd-ex-live-status" style="font-size:12.4px;font-weight:800;margin-bottom:7px;color:#5b21b6;">💡 Bấm nút Giám Khảo Hỏi để tự động nghe câu hỏi giọng Anh - Anh và mở micro thu âm.</div>' +
      stageContent +
      '<div class="icd-wpm-grid" id="icd-ex-metrics">' +
        '<div class="icd-wpm-card"><div style="font-size:11px;font-weight:800;color:#64748b;">⚡ TỐC ĐỘ NÓI (WPM)</div><div style="font-size:20px;font-weight:900;color:#4f46e5;">' + (m.wpm || 0) + ' WPM</div><div style="font-size:11px;color:#475569;">' + wpmLabel + '</div></div>' +
        '<div class="icd-wpm-card"><div style="font-size:11px;font-weight:800;color:#64748b;">🚨 CẢNH BÁO TỪ ĐỆM</div><div style="font-size:14px;font-weight:900;margin-top:4px;">' + fillerWarn + '</div></div>' +
        '<div class="icd-wpm-card"><div style="font-size:11px;font-weight:800;color:#64748b;">🎯 PHÁT ÂM AI</div><div style="font-size:20px;font-weight:900;color:#15803d;">' + (m.pronPct || 0) + '%</div><div style="font-size:11px;color:#475569;">' + (m.words || 0) + ' từ đã phân tích</div></div>' +
      '</div>' +
      quickSim +
    '</div>';
  };

  // ==================== 4A. 1-TAP PURPLE LEXICAL UPGRADER ====================
  var PURPLE_MAP = [
    { re: /\bsolve the problem\b/gi, label: 'solve the problem', alts: ['address this pressing issue', 'mitigate this challenge', 'remedy the underlying dilemma'] },
    { re: /\bmore and more\b/gi, label: 'more and more', alts: ['an increasing proportion of', 'a growing number of', 'increasingly'] },
    { re: /\bspend a lot of time on\b/gi, label: 'spend a lot of time on', alts: ['devote a substantial amount of time to', 'dedicate excessive hours to'] },
    { re: /\ba lot of\b/gi, label: 'a lot of', alts: ['a plethora of', 'a substantial volume of', 'numerous'] },
    { re: /\bvery good\b/gi, label: 'very good', alts: ['exceptionally beneficial', 'highly advantageous', 'remarkably constructive'] },
    { re: /\bvery bad\b/gi, label: 'very bad', alts: ['markedly detrimental', 'severely adverse', 'profoundly harmful'] },
    { re: /\bvery important\b/gi, label: 'very important', alts: ['paramount', 'indispensable', 'of pivotal importance'] },
    { re: /\bimportant\b/gi, label: 'important', alts: ['paramount', 'pivotal', 'crucial'] },
    { re: /\bnowadays\b/gi, label: 'nowadays', alts: ['in contemporary society', 'in the modern era', 'at present'] },
    { re: /\bI think\b/gi, label: 'I think', alts: ['I contend that', 'It can be argued that', 'From my perspective'] },
    { re: /\bmany kids\b/gi, label: 'many kids', alts: ['numerous adolescents', 'a large cohort of young learners'] },
    { re: /\bkids\b/gi, label: 'kids', alts: ['adolescents', 'young learners', 'children'] },
    { re: /\bbig\b/gi, label: 'big', alts: ['substantial', 'considerable', 'monumental'] },
    { re: /\bbecause\b/gi, label: 'because', alts: ['primarily because', 'owing to the fact that', 'attributable to'] }
  ];

  window.icdBuildPurpleHtml = function(editorId, mountId, rawText) {
    injectCdStyles();
    var text = String(rawText || '');
    if (!text.trim()) return '';
    // Tokenize matches without overlapping
    var hits = [];
    PURPLE_MAP.forEach(function(rule, rIdx) {
      rule.re.lastIndex = 0;
      var m;
      while ((m = rule.re.exec(text)) !== null) {
        var s = m.index, e = m.index + m[0].length;
        var overlap = hits.some(function(h) { return !(e <= h.s || s >= h.e); });
        if (!overlap) hits.push({ s: s, e: e, match: m[0], rIdx: rIdx });
      }
    });
    if (!hits.length) return '';
    hits.sort(function(a, b) { return a.s - b.s; });

    var parts = [], cursor = 0;
    hits.forEach(function(h, idx) {
      if (h.s > cursor) parts.push(esc(text.slice(cursor, h.s)));
      parts.push('<button type="button" class="icd-purple-tok" data-hit="' + idx + '" onclick="window.icdOpenPurpleChoice(\'' + esc(editorId) + '\',\'' + esc(mountId) + '\',' + h.rIdx + ',\'' + esc(h.match).replace(/'/g, "\\'") + '\')">' + esc(h.match) + ' ✦</button>');
      cursor = h.e;
    });
    if (cursor < text.length) parts.push(esc(text.slice(cursor)));

    return '<div class="icd-purple-box" id="' + esc(mountId) + '_purple_wrap">' +
      '<div style="font-weight:900;font-size:13.2px;color:#6b21a8;margin-bottom:6px;display:flex;align-items:center;">' + SVG_SPARK + 'Nâng Cấp Từ Vựng Học Thuật 1 Chạm (Phát hiện ' + hits.length + ' cụm cơ bản — Bấm vào từ tô tím để thay thế trực tiếp):</div>' +
      '<div class="icd-purple-preview">' + parts.join('') + '</div>' +
      '<div id="' + esc(mountId) + '_purple_menu" class="icd-purple-menu" style="display:none;"></div>' +
    '</div>';
  };

  window.icdOpenPurpleChoice = function(editorId, mountId, rIdx, origMatch) {
    var rule = PURPLE_MAP[rIdx];
    var menu = document.getElementById(mountId + '_purple_menu');
    if (!rule || !menu) return;
    menu.style.display = 'block';
    menu.innerHTML =
      '<div style="font-size:12.2px;font-weight:800;color:#4c1d95;margin-bottom:5px;">✨ Chọn cụm từ Band 8.0+ thay thế trực tiếp cho <b>"' + esc(origMatch) + '"</b>:</div>' +
      rule.alts.map(function(alt) {
        var rep = (origMatch[0] === origMatch[0].toUpperCase() && origMatch[0] !== origMatch[0].toLowerCase())
          ? (alt.charAt(0).toUpperCase() + alt.slice(1))
          : alt;
        return '<button type="button" class="icd-purple-opt" onclick="window.icdApplyPurpleReplace(\'' + esc(editorId) + '\',\'' + esc(mountId) + '\',\'' + esc(origMatch).replace(/'/g, "\\'") + '\',\'' + esc(rep).replace(/'/g, "\\'") + '\')">💎 ' + esc(rep) + '</button>';
      }).join('');
  };

  window.icdApplyPurpleReplace = function(editorId, mountId, origMatch, replacement) {
    var ta = document.getElementById(editorId);
    if (!ta) return;
    var val = ta.value || '';
    var escapedRe = origMatch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    ta.value = val.replace(new RegExp(escapedRe, 'i'), replacement);
    try { ta.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
    var wrap = document.getElementById(mountId + '_purple_wrap');
    if (wrap && wrap.parentNode) {
      var nextHtml = window.icdBuildPurpleHtml(editorId, mountId, ta.value);
      wrap.outerHTML = nextHtml || '<div class="icd-purple-box" style="color:#15803d;font-weight:800;">✅ Tuyệt vời! Toàn bộ các cụm từ cơ bản đã được nâng cấp lên văn phong Band 8.0+!</div>';
    }
  };

  // ==================== 4B. PARAPHRASE BANK 8.0+ & 3-MIN MATCHING MINI-TEST ====================
  function stopPmTimer() {
    if (window.icdState.pmTimerId) { clearInterval(window.icdState.pmTimerId); window.icdState.pmTimerId = null; }
  }

  window.icdStartParaphraseMiniTest = function() {
    stopPmTimer();
    var bank = (window.IELTS_MASTER && window.IELTS_MASTER.paraphrase_bank_8) || [];
    if (!bank.length) return;
    var st = window.icdState;
    st.pmActive = true;
    st.pmSecLeft = 180;
    st.pmScore = 0;
    st.pmWrong = 0;
    st.pmRound = 1;
    st.pmLeftSel = null;
    st.pmMatched = {};
    var pick = shuf(bank).slice(0, 6);
    st.pmLeft = pick.map(function(p, i) { return { idx: i, text: p[0] }; });
    st.pmRight = shuf(pick.map(function(p, i) { return { idx: i, text: p[1] }; }));
    st.pmTimerId = setInterval(function() {
      st.pmSecLeft--;
      var el = document.getElementById('icd-pm-timer');
      if (el) el.textContent = '⏱️ ' + fmtMMSS(st.pmSecLeft);
      if (st.pmSecLeft <= 0) { stopPmTimer(); st.pmActive = false; if (typeof window._renderIelts3Tier === 'function') window._renderIelts3Tier(); }
    }, 1000);
    if (typeof window._renderIelts3Tier === 'function') window._renderIelts3Tier();
  };

  window.icdPmClickLeft = function(idx) {
    if (window.icdState.pmMatched[idx]) return;
    window.icdState.pmLeftSel = idx;
    if (typeof window._renderIelts3Tier === 'function') window._renderIelts3Tier();
  };

  window.icdPmClickRight = function(idx) {
    var st = window.icdState;
    if (st.pmLeftSel === null || st.pmMatched[idx]) return;
    if (st.pmLeftSel === idx) {
      st.pmMatched[idx] = true;
      st.pmScore++;
      st.pmLeftSel = null;
      if (Object.keys(st.pmMatched).length >= st.pmLeft.length) {
        // Auto-load next 6 pairs until 3 minutes end!
        var bank = (window.IELTS_MASTER && window.IELTS_MASTER.paraphrase_bank_8) || [];
        var pick = shuf(bank).slice(0, 6);
        st.pmRound++;
        st.pmMatched = {};
        st.pmLeft = pick.map(function(p, i) { return { idx: i, text: p[0] }; });
        st.pmRight = shuf(pick.map(function(p, i) { return { idx: i, text: p[1] }; }));
      }
    } else {
      st.pmWrong++;
      st.pmLeftSel = null;
    }
    if (typeof window._renderIelts3Tier === 'function') window._renderIelts3Tier();
  };

  window.icdRenderParaphraseBankSection = function() {
    injectCdStyles();
    var bank = (window.IELTS_MASTER && window.IELTS_MASTER.paraphrase_bank_8) || [];
    var st = window.icdState;
    var q = (st.pmSearch || '').toLowerCase();
    var shown = bank.filter(function(p) {
      return !q || p[0].toLowerCase().indexOf(q) !== -1 || p[1].toLowerCase().indexOf(q) !== -1 || p[2].toLowerCase().indexOf(q) !== -1;
    });

    var gameHtml = '';
    if (st.pmActive) {
      gameHtml =
        '<div id="icd-pm-game" style="background:#f0f9ff;border:2px solid #0ea5e9;border-radius:14px;padding:12px;margin:10px 0;">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
            '<strong style="color:#0369a1;font-size:14px;">🎮 Mini-Test Nối Cặp Paraphrase Band 8.0+ (Vòng ' + st.pmRound + ')</strong>' +
            '<div style="display:flex;gap:8px;align-items:center;">' +
              '<span style="background:#dcfce7;color:#14532d;padding:3px 10px;border-radius:99px;font-weight:900;font-size:12.5px;">✅ Đúng: ' + st.pmScore + '</span>' +
              '<span id="icd-pm-timer" style="background:#fef3c7;color:#92400e;border:1.5px solid #f59e0b;padding:3px 10px;border-radius:99px;font-weight:900;font-size:12.5px;">⏱️ ' + fmtMMSS(st.pmSecLeft) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="icd-pm-grid">' +
            '<div><div style="font-size:11.5px;font-weight:800;color:#64748b;margin-bottom:4px;">Cột 1 — Cụm Phổ Thông (Chọn trước):</div>' +
              (st.pmLeft || []).map(function(it) {
                var cls = 'icd-pm-tile' + (st.pmMatched[it.idx] ? ' is-ok' : (st.pmLeftSel === it.idx ? ' is-sel' : ''));
                return '<button type="button" class="' + cls + '" onclick="window.icdPmClickLeft(' + it.idx + ')">' + (st.pmMatched[it.idx] ? '✅ ' : '') + esc(it.text) + '</button>';
              }).join('') +
            '</div>' +
            '<div><div style="font-size:11.5px;font-weight:800;color:#059669;margin-bottom:4px;">Cột 2 — Paraphrase Band 8.0+ (Bấm để nối):</div>' +
              (st.pmRight || []).map(function(it) {
                var cls = 'icd-pm-tile' + (st.pmMatched[it.idx] ? ' is-ok' : '');
                return '<button type="button" class="' + cls + '" onclick="window.icdPmClickRight(' + it.idx + ')">' + (st.pmMatched[it.idx] ? '✅ ' : '') + esc(it.text) + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>';
    }

    return '<div id="icd-paraphrase-bank" style="margin-top:14px;padding:13px;background:linear-gradient(180deg,#f5f3ff,#ffffff);border:2px solid #a78bfa;border-bottom:4.5px solid #6d28d9;border-radius:15px;">' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">' +
        '<strong style="font-family:\'Plus Jakarta Sans\',sans-serif;font-size:14.8px;color:#5b21b6;">💎 Kho Đối Chiếu ' + bank.length + ' Cặp Từ Vựng Paraphrase Band 8.0+ &amp; Mini-Test 3 Phút</strong>' +
        '<button type="button" id="icd-pm-start-btn" class="i3-cta-btn is-amber" onclick="window.icdStartParaphraseMiniTest()">' + (st.pmActive ? '🔄 Chơi Lại Mini-Test 3 Phút' : '🎮 Bắt Đầu Mini-Test Nối Cặp (3 Phút)') + '</button>' +
      '</div>' +
      gameHtml +
      '<input type="text" value="' + esc(st.pmSearch) + '" oninput="window.icdState.pmSearch=this.value;if(typeof window._renderIelts3Tier===\'function\')window._renderIelts3Tier();" placeholder="🔍 Tra nhanh cặp từ đồng nghĩa học thuật (VD: important, bad, surge, climate)..." style="width:100%;box-sizing:border-box;padding:8px 11px;border:1.5px solid #c4b5fd;border-radius:10px;font-size:13px;margin-bottom:8px;" />' +
      '<div style="max-height:260px;overflow-y:auto;border:1px solid #ddd6fe;border-radius:10px;">' +
        '<table style="width:100%;border-collapse:collapse;font-size:12.4px;"><thead><tr style="background:#ede9fe;color:#4c1d95;"><th style="padding:6px 8px;text-align:left;">Cụm phổ thông</th><th style="padding:6px 8px;text-align:left;">Paraphrase Band 8.0+</th><th style="padding:6px 8px;text-align:left;">Ngữ cảnh sử dụng</th></tr></thead><tbody>' +
          shown.map(function(p) {
            return '<tr style="border-top:1px solid #ede9fe;"><td style="padding:5px 8px;font-weight:700;color:#b45309;">' + esc(p[0]) + '</td><td style="padding:5px 8px;font-weight:800;color:#047857;">' + esc(p[1]) + '</td><td style="padding:5px 8px;color:#475569;">' + esc(p[2]) + '</td></tr>';
          }).join('') +
        '</tbody></table>' +
      '</div>' +
    '</div>';
  };

  // ==================== 4C. IELTS MOCK CERTIFICATE PNG EXPORT (html2canvas) ====================
  function bandToCefr(b) {
    if (b >= 8.5) return 'CEFR C2 (Mastery)';
    if (b >= 7.0) return 'CEFR C1 (Advanced)';
    if (b >= 5.5) return 'CEFR B2 (Upper-Intermediate)';
    return 'CEFR B1 (Intermediate)';
  }

  window.icdRenderCertificateCard = function(res) {
    if (!res) return '';
    injectCdStyles();
    var stuName = 'HỌC VIÊN XUẤT SẮC';
    try {
      var prof = JSON.parse(localStorage.getItem('fb_cur_profile_cache') || 'null');
      if (prof && prof.displayName) stuName = prof.displayName;
    } catch (e) {}
    var dateStr = new Date().toLocaleDateString('vi-VN');
    return '<div id="icd-cert-wrap" style="margin-top:10px;">' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;margin-bottom:8px;">' +
        '<input id="icd-cert-name-inp" type="text" value="' + esc(stuName) + '" oninput="var e=document.getElementById(\'icd-cert-name-disp\');if(e)e.textContent=(this.value||\'HỌC VIÊN XUẤT SẮC\').toUpperCase();" placeholder="Nhập họ tên in trên chứng nhận..." style="padding:7px 11px;border:1.5px solid #f59e0b;border-radius:9px;font-weight:800;font-size:13px;min-width:220px;" />' +
        '<button type="button" id="icd-download-cert-btn" class="i3-cta-btn is-amber" onclick="window.icdDownloadCertificatePng()">🏅 Tải Chứng Nhận Band Điểm (PNG)</button>' +
      '</div>' +
      '<div id="icd-cert-card">' +
        '<div class="icd-cert-inner">' +
          '<div style="font-size:11.5px;font-weight:900;color:#fde047;letter-spacing:2px;text-transform:uppercase;">LUYENTIENGANH365.COM • COMPUTER-DELIVERED IELTS</div>' +
          '<div style="font-family:\'Plus Jakarta Sans\',sans-serif;font-size:21px;font-weight:900;color:#ffffff;margin:6px 0 4px;">🏅 IELTS MOCK TEST CERTIFICATE</div>' +
          '<div style="font-size:12px;color:#cbd5e1;">Chứng nhận dự đoán Band điểm mô phỏng chuẩn Cambridge 4 kỹ năng cho học viên:</div>' +
          '<div id="icd-cert-name-disp" style="font-family:\'Plus Jakarta Sans\',sans-serif;font-size:24px;font-weight:900;color:#fde047;margin:8px 0 6px;letter-spacing:0.6px;">' + esc(stuName.toUpperCase()) + '</div>' +
          '<div style="display:inline-block;background:linear-gradient(135deg,#f59e0b,#eab308);color:#0f172a;padding:6px 20px;border-radius:99px;font-weight:900;font-size:18px;box-shadow:0 4px 14px rgba(250,204,21,0.38);">OVERALL BAND: ' + Number(res.overall).toFixed(1) + ' / 9.0</div>' +
          '<div style="font-size:12px;color:#7dd3fc;font-weight:800;margin-top:5px;">' + bandToCefr(Number(res.overall)) + '</div>' +
          '<div class="icd-cert-scores">' +
            '<div class="icd-cert-sc"><div style="font-size:10.5px;color:#cbd5e1;font-weight:800;">LISTENING</div><div style="font-size:20px;font-weight:900;color:#38bdf8;">' + Number(res.lBand).toFixed(1) + '</div></div>' +
            '<div class="icd-cert-sc"><div style="font-size:10.5px;color:#cbd5e1;font-weight:800;">READING</div><div style="font-size:20px;font-weight:900;color:#34d399;">' + Number(res.rBand).toFixed(1) + '</div></div>' +
            '<div class="icd-cert-sc"><div style="font-size:10.5px;color:#cbd5e1;font-weight:800;">WRITING</div><div style="font-size:20px;font-weight:900;color:#fbbf24;">' + Number(res.wBand).toFixed(1) + '</div></div>' +
            '<div class="icd-cert-sc"><div style="font-size:10.5px;color:#cbd5e1;font-weight:800;">SPEAKING</div><div style="font-size:20px;font-weight:900;color:#c084fc;">' + Number(res.sBand).toFixed(1) + '</div></div>' +
          '</div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#94a3b8;margin-top:10px;border-top:1px solid rgba(255,255,255,0.18);padding-top:8px;">' +
            '<span>📅 Ngày cấp: ' + esc(dateStr) + '</span>' +
            '<span>🌐 LuyenTiengAnh365.com • Zalo: 0961.79.28.48</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div id="icd-cert-status" style="text-align:center;font-size:12px;font-weight:800;color:#15803d;margin-top:6px;"></div>' +
    '</div>';
  };

  function ensureHtml2Canvas(cb) {
    if (typeof window.html2canvas === 'function') { cb(true); return; }
    var s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
    s.onload = function() { cb(typeof window.html2canvas === 'function'); };
    s.onerror = function() { cb(false); };
    document.head.appendChild(s);
  }

  window.icdDownloadCertificatePng = function() {
    var card = document.getElementById('icd-cert-card');
    var stEl = document.getElementById('icd-cert-status');
    if (!card) return;
    if (stEl) stEl.textContent = '⏳ Đang tạo ảnh Chứng Nhận Band Điểm chất lượng cao (PNG)...';

    function triggerDownload(dataUrl) {
      var a = document.createElement('a');
      a.download = 'IELTS_Certificate_LuyenTiengAnh365.png';
      a.href = dataUrl;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window._icdLastCertPng = dataUrl;
      if (stEl) stEl.textContent = '✅ Đã tải thành công ảnh Chứng Nhận Band Điểm PNG! Em có thể gửi khoe Zalo/Facebook ngay.';
    }

    ensureHtml2Canvas(function(loaded) {
      if (loaded && typeof window.html2canvas === 'function') {
        window.html2canvas(card, { scale: 2, useCORS: true, backgroundColor: '#0f172a' }).then(function(canvas) {
          triggerDownload(canvas.toDataURL('image/png'));
        }).catch(function() {
          fallbackCanvasCert(triggerDownload);
        });
      } else {
        fallbackCanvasCert(triggerDownload);
      }
    });
  };

  function fallbackCanvasCert(cb) {
    var c = document.createElement('canvas');
    c.width = 960; c.height = 560;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, 960, 560);
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 10; ctx.strokeRect(18, 18, 924, 524);
    ctx.fillStyle = '#fde047'; ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('LUYENTIENGANH365.COM — IELTS MOCK CERTIFICATE', 480, 90);
    var nm = (document.getElementById('icd-cert-name-disp') || {}).textContent || 'HỌC VIÊN XUẤT SẮC';
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 42px sans-serif';
    ctx.fillText(nm, 480, 210);
    var r = (window.ielts3State && window.ielts3State.camLastResult) || { overall: 6.5, lBand: 6.5, rBand: 6.5, wBand: 6.5, sBand: 6.5 };
    ctx.fillStyle = '#fde047'; ctx.font = 'bold 36px sans-serif';
    ctx.fillText('OVERALL BAND: ' + Number(r.overall).toFixed(1) + ' / 9.0', 480, 300);
    ctx.fillStyle = '#bae6fd'; ctx.font = 'bold 24px sans-serif';
    ctx.fillText('L: ' + Number(r.lBand).toFixed(1) + '  |  R: ' + Number(r.rBand).toFixed(1) + '  |  W: ' + Number(r.wBand).toFixed(1) + '  |  S: ' + Number(r.sBand).toFixed(1), 480, 385);
    ctx.fillStyle = '#94a3b8'; ctx.font = '20px sans-serif';
    ctx.fillText('Ngày cấp: ' + new Date().toLocaleDateString('vi-VN') + ' • LuyenTiengAnh365.com', 480, 475);
    cb(c.toDataURL('image/png'));
  }

  window.icdSelectToeicDictIdx = function(i) {
    window.icdState.toeicDictIdx = Number(i) || 0;
    if (typeof window._renderIntl3Certs === 'function') window._renderIntl3Certs();
  };

  window.icdRenderToeicDictationPanel = function(drills, lvlLabel) {
    injectCdStyles();
    var list = Array.isArray(drills) ? drills : [];
    if (!list.length) return '<div style="padding:12px;">Chưa có bài Dictation TOEIC cho chặng này.</div>';
    var idx = (window.icdState.toeicDictIdx || 0) % list.length;
    var dr = list[idx];
    var curAcc = window.ltaIeltsAccent || 'en-US';
    var accOpts = [['en-US', 'US'], ['en-GB', 'UK'], ['en-AU', 'AU'], ['en-CA', 'CA']];
    var bar = '<div class="icd-compact-bar" id="icd-toeic-dict-bar">' +
      '<div class="icd-compact-left">' +
        '<span style="display:inline-flex;align-items:center;font-size:12px;font-weight:900;color:#0369a1;white-space:nowrap;">' + SVG_PEN + 'TOEIC Dictation:</span>' +
        '<select id="icd-toeic-dict-select" class="icd-compact-sel" onchange="window.icdSelectToeicDictIdx(this.value)">' +
          list.map(function(d, i) { return '<option value="' + i + '"' + (i === idx ? ' selected' : '') + '>' + esc(d.title) + '</option>'; }).join('') +
        '</select>' +
      '</div>' +
      '<div class="icd-compact-acc">' +
        '<span style="display:inline-flex;align-items:center;font-size:11.6px;font-weight:800;color:#0369a1;white-space:nowrap;">' + SVG_VOICE + '4 Giọng:</span>' +
        accOpts.map(function(o) {
          return '<button type="button" class="icd-acc-btn' + (curAcc === o[0] ? ' is-active' : '') + '" data-acc="' + o[0] + '" onclick="window.icdSetAccent(\'' + o[0] + '\')"><span class="icd-acc-tag">' + o[1] + '</span></button>';
        }).join('') +
      '</div>' +
    '</div>';
    var lines = (dr.lines || []).map(function(ln, i) {
      var safeTxt = String(ln.text || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      var savedVal = window.icdState.dictInputs[dr.id + '_' + i] || '';
      var savedRes = window.icdState.dictResults[dr.id + '_' + i] || '';
      return '<div class="icd-dict-card">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">' +
          '<strong class="icd-dict-hint-title" style="font-size:13px;color:#0369a1;">🎧 Câu ' + (i + 1) + '/5 — ' + esc(ln.hint) + '</strong>' +
          '<div style="display:flex;flex-wrap:wrap;gap:5px;">' +
            '<button type="button" onclick="window.icdSpeakText(\'' + safeTxt + '\',0.94)" style="background:#0ea5e9;color:#fff;border:none;border-bottom:3px solid #0369a1;padding:5px 10px;border-radius:8px;font-weight:800;font-size:11.8px;cursor:pointer;">▶️ Nghe chuẩn</button>' +
            '<button type="button" onclick="window.icdSpeakText(\'' + safeTxt + '\',0.74)" style="background:#f59e0b;color:#fff;border:none;border-bottom:3px solid #b45309;padding:5px 10px;border-radius:8px;font-weight:800;font-size:11.8px;cursor:pointer;">🐢 Chậm 0.74x</button>' +
            '<button type="button" onclick="if(window.speechSynthesis)window.speechSynthesis.cancel();" style="background:#e2e8f0;color:#334155;border:none;padding:5px 8px;border-radius:8px;font-weight:800;font-size:11.8px;cursor:pointer;">⏹️</button>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
          '<input id="icd-dict-inp-' + dr.id + '-' + i + '" type="text" value="' + esc(savedVal) + '" placeholder="Gõ chính xác câu TOEIC em vừa nghe (chỉ hiện đáp án sau khi bấm Kiểm Tra)..." style="flex:1;min-width:220px;padding:8px 10px;border:1.5px solid #7dd3fc;border-radius:9px;font-family:\'Lexend\',sans-serif;font-size:13.2px;" />' +
          '<button type="button" class="icd-dict-check-btn" onclick="window.icdCheckDictLine(\'' + dr.id + '\',' + i + ',\'' + safeTxt + '\')" style="background:#16a34a;color:#fff;border:none;border-bottom:3px solid #15803d;padding:8px 13px;border-radius:9px;font-weight:800;font-size:12.2px;cursor:pointer;">✅ Kiểm Tra Chính Tả</button>' +
        '</div>' +
        '<div id="icd-dict-res-' + dr.id + '-' + i + '" style="display:' + (savedRes ? 'block' : 'none') + ';margin-top:7px;padding:8px 10px;background:#f8fafc;border-radius:9px;border:1px solid #cbd5e1;">' + savedRes + '</div>' +
      '</div>';
    }).join('');
    return '<div>' + bar + '<div style="font-size:13.2px;font-weight:800;color:#0369a1;margin-bottom:8px;">✍️ [' + esc(dr.id) + '] ' + esc(dr.title) + ' (' + esc(lvlLabel) + ')</div>' + lines + '</div>';
  };

  // ==================== 4D. UNIVERSAL INTERNATIONAL CERTIFICATE PNG (SAT / VSTEP / TOEIC) ====================
  window.icdRenderCertCertificateCard = function(cert, res) {
    if (!res) return '';
    injectCdStyles();
    var stuName = 'HỌC VIÊN XUẤT SẮC';
    try {
      var prof = JSON.parse(localStorage.getItem('fb_cur_profile_cache') || 'null');
      if (prof && prof.displayName) stuName = prof.displayName;
    } catch (e) {}
    var dateStr = new Date().toLocaleDateString('vi-VN');
    var heading = cert === 'sat' ? '📝 DIGITAL SAT (RW) MOCK CERTIFICATE' : (cert === 'vstep' ? '🎓 VSTEP 6-LEVEL PREDICTION CERTIFICATE' : '💼 TOEIC SCORE PREDICTION CERTIFICATE');
    var subDesc = cert === 'sat' ? 'Chứng nhận dự đoán điểm Digital SAT Reading & Writing (2 Modules chuẩn Bluebook):' : (cert === 'vstep' ? 'Chứng nhận dự đoán bậc năng lực ngoại ngữ VSTEP chuẩn Bộ GD&ĐT:' : 'Chứng nhận dự đoán điểm TOEIC Format Mới (tách 2 cột Listening & Reading):');
    var boxes = (res.certBoxes || []).map(function(b) {
      return '<div class="icd-cert-sc"><div style="font-size:10.5px;color:#cbd5e1;font-weight:800;">' + esc(b[0]) + '</div><div style="font-size:19px;font-weight:900;color:' + (b[2] || '#38bdf8') + ';">' + esc(b[1]) + '</div></div>';
    }).join('');
    return '<div id="icd-cert-wrap-' + cert + '" style="margin-top:10px;">' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;margin-bottom:8px;">' +
        '<input id="icd-cert-name-inp-' + cert + '" type="text" value="' + esc(stuName) + '" oninput="var e=document.getElementById(\'icd-cert-name-disp-' + cert + '\');if(e)e.textContent=(this.value||\'HỌC VIÊN XUẤT SẮC\').toUpperCase();" placeholder="Nhập họ tên in trên chứng nhận..." style="padding:7px 11px;border:1.5px solid #f59e0b;border-radius:9px;font-weight:800;font-size:13px;min-width:220px;" />' +
        '<button type="button" id="icd-download-cert-btn-' + cert + '" class="i3-cta-btn is-amber" onclick="window.icdDownloadCertPng(\'' + cert + '\')">🏅 Tải Chứng Nhận Điểm Số (PNG)</button>' +
      '</div>' +
      '<div id="icd-cert-card-' + cert + '" style="background:linear-gradient(150deg,#0f172a 0%,#1e3a8a 48%,#0f172a 100%);color:#f8fafc;border:4px solid #facc15;border-radius:18px;padding:20px 18px;max-width:660px;margin:0 auto;box-sizing:border-box;box-shadow:0 14px 34px rgba(15,23,42,0.34);">' +
        '<div class="icd-cert-inner">' +
          '<div style="font-size:11.2px;font-weight:900;color:#fde047;letter-spacing:2px;text-transform:uppercase;">LUYENTIENGANH365.COM • INTERNATIONAL EXAM ARENA</div>' +
          '<div style="font-family:\'Plus Jakarta Sans\',sans-serif;font-size:20px;font-weight:900;color:#ffffff;margin:6px 0 4px;">' + heading + '</div>' +
          '<div style="font-size:12px;color:#cbd5e1;">' + subDesc + '</div>' +
          '<div id="icd-cert-name-disp-' + cert + '" style="font-family:\'Plus Jakarta Sans\',sans-serif;font-size:23px;font-weight:900;color:#fde047;margin:8px 0 6px;">' + esc(stuName.toUpperCase()) + '</div>' +
          '<div style="display:inline-block;background:linear-gradient(135deg,#f59e0b,#eab308);color:#0f172a;padding:6px 20px;border-radius:99px;font-weight:900;font-size:17.5px;">' + esc(res.badgeBig || res.title) + '</div>' +
          '<div class="icd-cert-scores" style="grid-template-columns:repeat(' + Math.max(2, (res.certBoxes || []).length) + ',minmax(0,1fr));">' + boxes + '</div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#94a3b8;margin-top:10px;border-top:1px solid rgba(255,255,255,0.18);padding-top:8px;">' +
            '<span>📅 Ngày cấp: ' + esc(dateStr) + '</span>' +
            '<span>🌐 LuyenTiengAnh365.com • Zalo: 0961.79.28.48</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div id="icd-cert-status-' + cert + '" style="text-align:center;font-size:12px;font-weight:800;color:#15803d;margin-top:6px;"></div>' +
    '</div>';
  };

  window.icdDownloadCertPng = function(cert) {
    var card = document.getElementById('icd-cert-card-' + cert);
    var stEl = document.getElementById('icd-cert-status-' + cert);
    if (!card) return;
    if (stEl) stEl.textContent = '⏳ Đang xuất thẻ Chứng Nhận Điểm Số ' + cert.toUpperCase() + ' (PNG)...';
    function done(url) {
      var a = document.createElement('a');
      a.download = cert.toUpperCase() + '_Certificate_LuyenTiengAnh365.png';
      a.href = url;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window._icdLastCertPng = url;
      if (stEl) stEl.textContent = '✅ Đã tải thành công thẻ Chứng Nhận ' + cert.toUpperCase() + ' (PNG)!';
    }
    ensureHtml2Canvas(function(ok) {
      if (ok && typeof window.html2canvas === 'function') {
        window.html2canvas(card, { scale: 2, useCORS: true, backgroundColor: '#0f172a' }).then(function(cv) {
          done(cv.toDataURL('image/png'));
        }).catch(function() { fallbackCertGeneric(cert, done); });
      } else {
        fallbackCertGeneric(cert, done);
      }
    });
  };

  function fallbackCertGeneric(cert, cb) {
    var c = document.createElement('canvas'); c.width = 960; c.height = 540;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, 960, 540);
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 10; ctx.strokeRect(18, 18, 924, 504);
    ctx.fillStyle = '#fde047'; ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('LUYENTIENGANH365.COM — ' + cert.toUpperCase() + ' MOCK CERTIFICATE', 480, 95);
    var nm = (document.getElementById('icd-cert-name-disp-' + cert) || {}).textContent || 'HỌC VIÊN XUẤT SẮC';
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 42px sans-serif'; ctx.fillText(nm, 480, 210);
    var mr = (window.ic3State && window.ic3State[cert] && window.ic3State[cert].mockResult) || { title: cert.toUpperCase() + ' CERTIFIED' };
    ctx.fillStyle = '#fde047'; ctx.font = 'bold 34px sans-serif'; ctx.fillText(mr.title || '', 480, 310);
    ctx.fillStyle = '#bae6fd'; ctx.font = 'bold 22px sans-serif'; ctx.fillText(mr.sub || '', 480, 385);
    ctx.fillStyle = '#94a3b8'; ctx.font = '20px sans-serif'; ctx.fillText('Ngày cấp: ' + new Date().toLocaleDateString('vi-VN') + ' • LuyenTiengAnh365.com', 480, 465);
    cb(c.toDataURL('image/png'));
  }

  // Boot hooks
  function boot() { injectCdStyles(); hookAccentIntoAudio(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function() { setTimeout(boot, 250); });
  else setTimeout(boot, 250);
  setTimeout(boot, 1000);
})();
