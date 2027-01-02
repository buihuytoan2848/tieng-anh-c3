/**
 * edutainment_duel_gamify.js (v112)
 * 1. Lazy-Loaded Bilingual Stories & Mini-News (data_stories.js) + 1-Tap Click-to-Speak & Save Vocab Notebook
 * 2. Social 1v1 Friend Duel (?duel=XXXXXX) synced via Firebase RTDB (/duels/{code}) + Copy Zalo Link + Win/Loss Arena
 * 3. Smart 15-Min Daily Study Planner (visible when logged in)
 * 4. XP Rank Badge System (Tân Binh -> Học Giả -> Chuyên Gia -> Bậc Thầy Ngôn Ngữ)
 * 5. Celebratory Confetti Engine (canvas-confetti CDN + crisp built-in Canvas fallback)
 * Strict Sandbox Scope: C:\Tieng anh THCS\sandbox_thpt\
 */
(function() {
  'use strict';

  var LS_VOCAB = 'lta365_my_vocab_notebook_v1';
  var LS_DUELS = 'lta365_local_duels_v1';
  var LS_PLAN_DONE = 'lta365_plan15_done_';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function getActiveDb() {
    if (window.FB_CUSTOM_DB && typeof window.FB_CUSTOM_DB.ref === 'function') return window.FB_CUSTOM_DB;
    if (window.FB_DB && typeof window.FB_DB.ref === 'function') return window.FB_DB;
    try {
      if (window.firebase && window.firebase.apps && window.firebase.apps.length && typeof window.firebase.database === 'function') {
        return window.firebase.database();
      }
    } catch (e) {}
    return null;
  }

  function getCurrentUser() {
    try {
      var uname = localStorage.getItem('fb_cur_username') || '';
      var prof = JSON.parse(localStorage.getItem('fb_cur_profile_cache') || 'null');
      if (!uname && !(prof && prof.username)) return null;
      var xp = parseInt(localStorage.getItem('tath365_score') || localStorage.getItem('thcs_points') || (prof && prof.xp) || '0', 10) || 0;
      return {
        username: uname || (prof && prof.username) || '',
        displayName: (prof && prof.displayName) || uname || 'Học sinh',
        grade: String((prof && prof.grade) || window.curGMasterGrade || '6'),
        className: (prof && prof.className) || '',
        xp: Math.max(xp, Number((prof && prof.xp) || 0))
      };
    } catch (e) { return null; }
  }

  function speakEn(text, rate) {
    try {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text || ''));
      u.lang = 'en-US';
      u.rate = rate || 0.94;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function copyTextSafe(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(txt).catch(function() { fallbackCopy(txt); });
    }
    fallbackCopy(txt);
    return Promise.resolve();
  }
  function fallbackCopy(txt) {
    var ta = document.createElement('textarea');
    ta.value = txt;
    ta.style.cssText = 'position:fixed;opacity:0;left:-9999px;';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
  }

  // ==================== 1. XP RANK BADGE SYSTEM ====================
  window.ltaGetRankBadge = function(xp) {
    var n = Number(xp) || 0;
    if (n >= 1500) {
      return { key: 'master', icon: '👑', label: 'Bậc Thầy Ngôn Ngữ', full: '👑 Bậc Thầy Ngôn Ngữ', bg: 'linear-gradient(135deg,#7c3aed,#db2777)', color: '#ffffff', border: '#a855f7', min: 1500 };
    }
    if (n >= 500) {
      return { key: 'expert', icon: '🔥', label: 'Chuyên Gia', full: '🔥 Chuyên Gia', bg: 'linear-gradient(135deg,#f97316,#ea580c)', color: '#ffffff', border: '#fb923c', min: 500 };
    }
    if (n >= 100) {
      return { key: 'scholar', icon: '📘', label: 'Học Giả', full: '📘 Học Giả', bg: 'linear-gradient(135deg,#0ea5e9,#2563eb)', color: '#ffffff', border: '#38bdf8', min: 100 };
    }
    return { key: 'rookie', icon: '🌱', label: 'Tân Binh', full: '🌱 Tân Binh', bg: '#dcfce7', color: '#15803d', border: '#86efac', min: 0 };
  };

  window.ltaRenderRankPill = function(xp, compact) {
    var r = window.ltaGetRankBadge(xp);
    return '<span class="lta-rank-pill is-' + r.key + '" title="' + esc(r.full) + ' (' + (Number(xp) || 0) + ' XP)" style="display:inline-flex;align-items:center;gap:3px;padding:' + (compact ? '1px 6px' : '2px 8px') + ';border-radius:99px;font-size:' + (compact ? '10.2px' : '10.8px') + ';font-weight:800;background:' + r.bg + ';color:' + r.color + ';border:1px solid ' + r.border + ';vertical-align:middle;white-space:nowrap;margin-left:5px;line-height:1.35;">' + r.full + '</span>';
  };

  // ==================== 2. CELEBRATORY CONFETTI ENGINE (canvas-confetti + Fallback) ====================
  var confettiLibLoaded = false;
  function ensureConfettiLib() {
    if (typeof window.confetti === 'function' || confettiLibLoaded) return;
    confettiLibLoaded = true;
    var s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js';
    s.async = true;
    s.onerror = function() { confettiLibLoaded = false; };
    document.head.appendChild(s);
  }
  setTimeout(ensureConfettiLib, 1800);

  function fireCanvasFallback() {
    var cv = document.getElementById('lta-confetti-canvas');
    if (!cv) {
      cv = document.createElement('canvas');
      cv.id = 'lta-confetti-canvas';
      cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:200000;';
      document.body.appendChild(cv);
    }
    cv.width = window.innerWidth;
    cv.height = window.innerHeight;
    var ctx = cv.getContext('2d');
    if (!ctx) return;
    var colors = ['#facc15', '#38bdf8', '#22c55e', '#f43f5e', '#a855f7', '#fb923c'];
    var parts = [];
    for (var i = 0; i < 95; i++) {
      var fromLeft = i % 2 === 0;
      parts.push({
        x: fromLeft ? cv.width * 0.15 : cv.width * 0.85,
        y: cv.height * 0.62,
        vx: (fromLeft ? 1 : -1) * (3 + Math.random() * 8) + (Math.random() - 0.5) * 4,
        vy: -(8 + Math.random() * 10),
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.25,
        c: colors[i % colors.length],
        life: 0,
        maxLife: 80 + Math.random() * 45
      });
    }
    function frame() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      var alive = 0;
      for (var k = 0; k < parts.length; k++) {
        var p = parts[k];
        p.life++;
        if (p.life > p.maxLife) continue;
        alive++;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.32;
        p.rot += p.vr;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (alive > 0) requestAnimationFrame(frame);
      else if (cv.parentNode) cv.parentNode.removeChild(cv);
    }
    requestAnimationFrame(frame);
  }

  window._ltaConfettiCount = 0;
  window._ltaLastConfettiReason = '';
  window.ltaFireConfetti = function(reason) {
    window._ltaConfettiCount = (window._ltaConfettiCount || 0) + 1;
    window._ltaLastConfettiReason = String(reason || 'achievement');
    try {
      if (typeof window.confetti === 'function') {
        window.confetti({ particleCount: 70, spread: 72, origin: { x: 0.22, y: 0.65 }, zIndex: 200000 });
        window.confetti({ particleCount: 70, spread: 72, origin: { x: 0.78, y: 0.65 }, zIndex: 200000 });
        return true;
      }
    } catch (e) {}
    fireCanvasFallback();
    return true;
  };

  // ==================== 3. STYLES ====================
  function injectStyles() {
    if (document.getElementById('lta-v112-css')) return;
    var st = document.createElement('style');
    st.id = 'lta-v112-css';
    st.textContent = [
      /* 15-Min Smart Planner Bar (Top of page when logged in) */
      '#lta-smart-planner { max-width:1200px; margin:9px auto 2px; padding:0 10px; box-sizing:border-box; font-family:"Plus Jakarta Sans","Lexend",sans-serif; }',
      '.lta-pl-card { background:linear-gradient(135deg,#f0f9ff 0%,#ecfdf5 55%,#fefce8 100%); border:2px solid #38bdf8; border-bottom:4px solid #0284c7; border-radius:16px; padding:9px 13px; box-shadow:0 6px 18px rgba(2,132,199,0.12); }',
      '.lta-pl-top { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; }',
      '.lta-pl-steps { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; margin-top:8px; }',
      '.lta-pl-step { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:7px 10px; border-radius:12px; background:rgba(255,255,255,0.92); border:1.5px solid #bae6fd; border-bottom:3px solid #7dd3fc; cursor:pointer; text-align:left; font-family:inherit; transition:transform .1s, border-color .15s; box-sizing:border-box; width:100%; }',
      '.lta-pl-step:hover { border-color:#0284c7; transform:translateY(-1px); }',
      '.lta-pl-step.is-done { background:#dcfce7; border-color:#4ade80; border-bottom-color:#16a34a; }',
      '.lta-pl-snum { width:22px; height:22px; min-width:22px; border-radius:50%; background:linear-gradient(135deg,#0ea5e9,#2563eb); color:#fff; font-size:11.5px; font-weight:900; display:inline-flex; align-items:center; justify-content:center; }',
      '.lta-pl-step.is-done .lta-pl-snum { background:#16a34a; }',
      'body.edtech-dark .lta-pl-card { background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%); border-color:#38bdf8; box-shadow:0 0 16px rgba(56,189,248,0.18); color:#f8fafc; }',
      'body.edtech-dark .lta-pl-step { background:#0f172a; border-color:#334155; border-bottom-color:#0284c7; color:#e2e8f0; }',
      'body.edtech-dark .lta-pl-step.is-done { background:rgba(22,163,74,0.22); border-color:#22c55e; }',
      'body.lta-focus-exam #lta-smart-planner .lta-pl-steps { display:none; }',

      /* Shared Glass-3D Modals (Stories & 1v1 Duel) */
      '.lta-modal-bd { display:none; position:fixed; inset:0; background:rgba(15,23,42,0.62); backdrop-filter:blur(4px); z-index:100120; align-items:center; justify-content:center; padding:12px; box-sizing:border-box; font-family:"Plus Jakarta Sans","Lexend",sans-serif; }',
      '.lta-modal-bd.show { display:flex; }',
      '.lta-modal-box { width:100%; max-width:960px; max-height:92vh; overflow-y:auto; background:linear-gradient(180deg,#ffffff 0%,#f8fbff 100%); border:2.5px solid #38bdf8; border-bottom:6px solid #0284c7; border-radius:20px; padding:16px 18px; box-shadow:0 22px 54px rgba(15,23,42,0.34); color:#0f172a; box-sizing:border-box; position:relative; }',
      'body.edtech-dark .lta-modal-box { background:linear-gradient(180deg,#0f172a 0%,#1e293b 100%); color:#f1f5f9; border-color:#38bdf8; }',
      '.lta-mhdr { display:flex; justify-content:space-between; align-items:center; gap:10px; border-bottom:2px solid #e2e8f0; padding-bottom:10px; margin-bottom:12px; flex-wrap:wrap; }',
      'body.edtech-dark .lta-mhdr { border-bottom-color:#334155; }',
      '.lta-mclose { background:#f1f5f9; color:#334155; border:1.5px solid #cbd5e1; border-radius:10px; width:34px; height:34px; font-weight:900; font-size:16px; cursor:pointer; }',
      'body.edtech-dark .lta-mclose { background:#334155; color:#f8fafc; border-color:#475569; }',

      /* Bilingual Stories Grid + Tap-to-Translate Word */
      '.lta-st-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(255px,1fr)); gap:10px; }',
      '.lta-st-card { background:#fff; border:2px solid #e2e8f0; border-bottom:4px solid #cbd5e1; border-radius:15px; padding:12px; cursor:pointer; text-align:left; font-family:inherit; transition:transform .12s, border-color .15s, box-shadow .15s; display:flex; flex-direction:column; gap:5px; }',
      '.lta-st-card:hover { border-color:#38bdf8; border-bottom-color:#0284c7; transform:translateY(-2px); box-shadow:0 8px 18px rgba(2,132,199,0.14); }',
      'body.edtech-dark .lta-st-card { background:#1e293b; border-color:#334155; color:#f1f5f9; }',
      '.lta-st-sent { background:#fffef8; border:1.5px solid #fde68a; border-left:4px solid #f59e0b; border-radius:12px; padding:10px 12px; margin-bottom:9px; }',
      'body.edtech-dark .lta-st-sent { background:#0f172a; border-color:#475569; border-left-color:#fbbf24; }',
      '.lta-tap-word { display:inline; padding:1px 2.5px; border-radius:5px; cursor:pointer; transition:background .12s, color .12s; }',
      '.lta-tap-word:hover { background:#fef08a; color:#0f172a; }',
      '.lta-tap-word.is-key { border-bottom:1.5px dotted #0284c7; font-weight:600; }',
      '.lta-tap-word.is-picked { background:#38bdf8 !important; color:#ffffff !important; }',
      '#lta-word-pop { position:fixed; z-index:100250; max-width:300px; min-width:225px; background:linear-gradient(155deg,#ffffff,#f0f9ff); border:2px solid #0284c7; border-bottom:5px solid #0369a1; border-radius:15px; padding:11px 13px; box-shadow:0 16px 36px rgba(15,23,42,0.28); color:#0f172a; font-family:"Plus Jakarta Sans","Lexend",sans-serif; display:none; }',
      'body.edtech-dark #lta-word-pop { background:linear-gradient(155deg,#1e293b,#0f172a); color:#f8fafc; border-color:#38bdf8; }',

      /* 1v1 Duel Arena */
      '.lta-duel-hero { background:linear-gradient(135deg,#312e81 0%,#4f46e5 55%,#7c3aed 100%); color:#fff; border-radius:16px; padding:14px 16px; margin-bottom:12px; border:2px solid #a78bfa; border-bottom:5px solid #4c1d95; }',
      '.lta-duel-code { display:inline-block; background:#fde047; color:#713f12; font-weight:900; font-size:20px; letter-spacing:2.5px; padding:5px 14px; border-radius:12px; border:2px solid #eab308; }',
      '.lta-duel-vs { display:grid; grid-template-columns:1fr auto 1fr; gap:10px; align-items:center; margin:12px 0; }',
      '.lta-duel-side { background:#f8fafc; border:2px solid #cbd5e1; border-bottom:4px solid #94a3b8; border-radius:15px; padding:12px; text-align:center; }',
      '.lta-duel-side.is-win { background:linear-gradient(180deg,#f0fdf4,#dcfce7); border-color:#22c55e; border-bottom-color:#15803d; }',
      'body.edtech-dark .lta-duel-side { background:#0f172a; border-color:#475569; color:#f1f5f9; }',
      'body.edtech-dark .lta-duel-side.is-win { background:rgba(22,163,74,0.22); border-color:#22c55e; }',
      '.lta-btn-3d { display:inline-flex; align-items:center; justify-content:center; gap:6px; padding:8px 14px; border-radius:12px; border:none; font-family:inherit; font-weight:800; font-size:13px; cursor:pointer; color:#fff; transition:transform .1s; }',
      '.lta-btn-3d:active { transform:translateY(2px); }',
      '.lta-btn-3d.blue { background:linear-gradient(180deg,#38bdf8,#0284c7); border-bottom:4px solid #0369a1; }',
      '.lta-btn-3d.green { background:linear-gradient(180deg,#22c55e,#16a34a); border-bottom:4px solid #15803d; }',
      '.lta-btn-3d.purple { background:linear-gradient(180deg,#a855f7,#7c3aed); border-bottom:4px solid #5b21b6; }',
      '.lta-btn-3d.amber { background:linear-gradient(180deg,#fbbf24,#d97706); border-bottom:4px solid #b45309; }',
      '.lta-btn-3d.rose { background:linear-gradient(180deg,#fb7185,#e11d48); border-bottom:4px solid #be123c; }',
      '.lta-pill-tab { padding:6px 12px; border-radius:99px; border:2px solid #cbd5e1; border-bottom:3px solid #94a3b8; background:#fff; color:#334155; font-weight:800; font-size:12.2px; cursor:pointer; font-family:inherit; }',
      '.lta-pill-tab.is-active { background:linear-gradient(135deg,#0284c7,#2563eb); color:#fff; border-color:#38bdf8; border-bottom-color:#1d4ed8; }',
      'body.edtech-dark .lta-pill-tab { background:#1e293b; color:#e2e8f0; border-color:#475569; }',

      /* YouTube Sitcom Click-to-Play Stage (16:9) + Slang Chips + Dialogue */
      '.lta-mode-bar { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:12px; }',
      '.lta-mode-btn { display:flex; align-items:center; justify-content:center; gap:7px; padding:10px 12px; border-radius:14px; border:2px solid #cbd5e1; border-bottom:4px solid #94a3b8; background:#f8fafc; color:#334155; font-weight:900; font-size:13.2px; cursor:pointer; font-family:inherit; transition:all .15s; }',
      '.lta-mode-btn.is-active { background:linear-gradient(135deg,#ef4444,#dc2626); color:#fff; border-color:#f87171; border-bottom-color:#991b1b; box-shadow:0 6px 16px rgba(220,38,38,0.25); }',
      '.lta-mode-btn.is-stories.is-active { background:linear-gradient(135deg,#0284c7,#2563eb); border-color:#38bdf8; border-bottom-color:#1d4ed8; box-shadow:0 6px 16px rgba(2,132,199,0.25); }',
      'body.edtech-dark .lta-mode-btn { background:#1e293b; color:#e2e8f0; border-color:#475569; }',
      '.lta-sc-card { background:#fff; border:2px solid #e2e8f0; border-bottom:4px solid #cbd5e1; border-radius:15px; overflow:hidden; cursor:pointer; text-align:left; font-family:inherit; padding:0; display:flex; flex-direction:column; transition:transform .12s, border-color .15s, box-shadow .15s; }',
      '.lta-sc-card:hover { border-color:#ef4444; border-bottom-color:#dc2626; transform:translateY(-2px); box-shadow:0 10px 22px rgba(220,38,38,0.16); }',
      'body.edtech-dark .lta-sc-card { background:#1e293b; border-color:#334155; color:#f1f5f9; }',
      '.lta-sc-thumb-wrap { position:relative; width:100%; aspect-ratio:16/9; background:linear-gradient(135deg,#0f172a,#1e3a8a,#7c2d12); overflow:hidden; }',
      '.lta-sc-thumb-wrap img { width:100%; height:100%; object-fit:cover; display:block; }',
      '.lta-yt-stage { position:relative; width:100%; aspect-ratio:16/9; background:linear-gradient(135deg,#0f172a 0%,#1e1b4b 55%,#312e81 100%); border-radius:16px; overflow:hidden; border:2.5px solid #ef4444; border-bottom:5px solid #991b1b; box-shadow:0 14px 32px rgba(15,23,42,0.28); margin-bottom:10px; }',
      '.lta-yt-cover { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:16px; text-align:center; background:linear-gradient(180deg,rgba(15,23,42,0.45) 0%,rgba(15,23,42,0.78) 100%); }',
      '.lta-yt-thumb-bg { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; opacity:0.62; }',
      '.lta-yt-confirm-btn { position:relative; z-index:2; display:inline-flex; align-items:center; justify-content:center; gap:8px; padding:13px 22px; border-radius:16px; border:2px solid #fca5a5; border-bottom:5px solid #991b1b; background:linear-gradient(180deg,#ef4444 0%,#dc2626 100%); color:#ffffff; font-family:inherit; font-weight:900; font-size:14.5px; cursor:pointer; box-shadow:0 10px 28px rgba(220,38,38,0.48); transition:transform .12s, box-shadow .15s; max-width:92%; }',
      '.lta-yt-confirm-btn:hover { transform:scale(1.03); box-shadow:0 14px 32px rgba(239,68,68,0.58); }',
      '.lta-yt-stage iframe { position:absolute; inset:0; width:100%; height:100%; border:0; display:block; }',
      '.lta-yt-bar { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; background:linear-gradient(135deg,#fff1f2,#fffbeb); border:1.5px solid #fecdd3; border-radius:13px; padding:9px 11px; margin-bottom:12px; }',
      'body.edtech-dark .lta-yt-bar { background:linear-gradient(135deg,#1e293b,#0f172a); border-color:#475569; }',
      '.lta-slang-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:7px; margin:8px 0 12px; }',
      '.lta-slang-chip { background:#f5f3ff; border:1.5px solid #c4b5fd; border-bottom:3px solid #7c3aed; border-radius:11px; padding:8px 10px; text-align:left; cursor:pointer; font-family:inherit; transition:transform .1s; color:#1e1b4b; }',
      '.lta-slang-chip:hover { transform:translateY(-1px); background:#ede9fe; }',
      'body.edtech-dark .lta-slang-chip { background:#1e1b4b; border-color:#8b5cf6; color:#ede9fe; }',
      '.lta-spk-pill { display:inline-block; padding:2px 8px; border-radius:99px; font-size:11.2px; font-weight:900; margin-right:6px; background:#e0f2fe; color:#0369a1; }',

      '@media (max-width:780px) { .lta-pl-steps { grid-template-columns:1fr; } .lta-duel-vs { grid-template-columns:1fr; } .lta-modal-box { padding:12px; } .lta-mode-bar { grid-template-columns:1fr; } .lta-yt-confirm-btn { font-size:12.6px; padding:10px 14px; } }'
    ].join('\n');
    document.head.appendChild(st);
  }

  // ==================== 4. VOCAB NOTEBOOK (SAVED WORDS FROM STORIES) ====================
  function loadVocabBook() {
    try {
      var arr = JSON.parse(localStorage.getItem(LS_VOCAB) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function saveVocabBook(arr) {
    try { localStorage.setItem(LS_VOCAB, JSON.stringify(arr.slice(0, 200))); } catch (e) {}
    var u = getCurrentUser(), db = getActiveDb();
    if (u && u.username && db) {
      try {
        db.ref('users/' + u.username + '/vocabNotebook').set(arr.slice(0, 200), function() {});
      } catch (e) {}
    }
  }
  window.ltaSaveNotebookWord = function(word, ipa, pos, vi, storyTitle) {
    var clean = String(word || '').trim();
    if (!clean) return false;
    var list = loadVocabBook();
    var ex = list.find(function(x) { return x.word.toLowerCase() === clean.toLowerCase(); });
    if (!ex) {
      list.unshift({ word: clean, ipa: ipa || '', pos: pos || '', vi: vi || '', story: storyTitle || '', savedAt: Date.now() });
      saveVocabBook(list);
    }
    var btn = document.getElementById('lta-pop-save-btn');
    if (btn) { btn.textContent = '✅ Đã lưu vào Sổ Từ Vựng (' + list.length + ')'; btn.style.background = 'linear-gradient(180deg,#22c55e,#16a34a)'; }
    var nbCnt = document.getElementById('lta-st-nb-cnt');
    if (nbCnt) nbCnt.textContent = String(list.length);
    return true;
  };
  window.ltaRemoveNotebookWord = function(word) {
    var list = loadVocabBook().filter(function(x) { return x.word.toLowerCase() !== String(word || '').toLowerCase(); });
    saveVocabBook(list);
    renderStoriesModal();
  };

  // ==================== 5. BILINGUAL STORIES & YOUTUBE SITCOMS (LAZY-LOADED data_stories.js) ====================
  var LS_SITCOM_DONE = 'lta365_sitcom_done_v1';
  var stState = { mode: 'sitcoms', level: 'all', activeId: null, activeSitcomId: null, ytActivated: false, showVi: true, showNotebook: false, quizAns: {}, quizGraded: false, scToast: '' };
  var storiesLoading = false;

  function loadSitcomsDone() {
    try {
      var arr = JSON.parse(localStorage.getItem(LS_SITCOM_DONE) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function saveSitcomDone(id) {
    var list = loadSitcomsDone();
    if (list.indexOf(id) === -1) list.push(id);
    try { localStorage.setItem(LS_SITCOM_DONE, JSON.stringify(list)); } catch (e) {}
    var u = getCurrentUser(), db = getActiveDb();
    if (u && u.username && db) {
      try { db.ref('users/' + u.username + '/sitcomsDone').set(list, function() {}); } catch (e) {}
    }
    return list;
  }

  function ensureStoriesData(cb) {
    if (window.LTA_STORIES_DATA && Array.isArray(window.LTA_STORIES_DATA.stories)) {
      cb(window.LTA_STORIES_DATA);
      return;
    }
    if (storiesLoading) {
      setTimeout(function() { ensureStoriesData(cb); }, 120);
      return;
    }
    storiesLoading = true;
    var s = document.createElement('script');
    s.src = 'data_stories.js?v=113';
    s.onload = function() {
      storiesLoading = false;
      cb(window.LTA_STORIES_DATA || { stories: [], sitcoms: [], commonDict: {} });
    };
    s.onerror = function() {
      storiesLoading = false;
      cb({ stories: [], sitcoms: [], commonDict: {} });
    };
    document.head.appendChild(s);
  }

  function getActiveEdutainmentItem() {
    var data = window.LTA_STORIES_DATA || {};
    if (stState.activeSitcomId) {
      return (data.sitcoms || []).find(function(x) { return x.id === stState.activeSitcomId; }) || null;
    }
    if (stState.activeId) {
      return (data.stories || []).find(function(x) { return x.id === stState.activeId; }) || null;
    }
    return null;
  }

  function lookupWord(rawWord, item) {
    var clean = String(rawWord || '').replace(/^[^A-Za-z'-]+|[^A-Za-z'-]+$/g, '');
    var low = clean.toLowerCase();
    var data = window.LTA_STORIES_DATA || {};
    var sd = (item && item.dict) || {};
    var cd = data.commonDict || {};
    var hit = sd[low] || cd[low];
    if (!hit && low.endsWith('s') && low.length > 3) hit = sd[low.slice(0, -1)] || cd[low.slice(0, -1)];
    if (!hit && low.endsWith('es') && low.length > 4) hit = sd[low.slice(0, -2)] || cd[low.slice(0, -2)];
    if (!hit && low.endsWith('ed') && low.length > 4) hit = sd[low.slice(0, -2)] || cd[low.slice(0, -2)] || sd[low.slice(0, -1)] || cd[low.slice(0, -1)];
    if (!hit && low.endsWith('ing') && low.length > 5) hit = sd[low.slice(0, -3)] || cd[low.slice(0, -3)];
    if (!hit && item && Array.isArray(item.slangHighlights)) {
      var sl = item.slangHighlights.find(function(x) { return String(x.phrase || '').toLowerCase().indexOf(low) !== -1; });
      if (sl) return { word: sl.phrase, ipa: sl.ipa || '', pos: 'slang/idiom', vi: sl.vi + (sl.note ? (' (' + sl.note + ')') : ''), isExact: true };
    }
    if (hit) return { word: clean, ipa: hit[0], pos: hit[1], vi: hit[2], isExact: true };
    return { word: clean, ipa: '/' + low + '/', pos: 'word', vi: 'Bấm loa để nghe phát âm & lưu vào Sổ Từ Vựng học theo ngữ cảnh câu dịch bên dưới', isExact: false };
  }

  function tokenizeSentenceHtml(enText, item) {
    var sd = (item && item.dict) || {};
    return String(enText || '').split(/(\s+)/).map(function(tok) {
      if (!/[A-Za-z]/.test(tok)) return esc(tok);
      var m = tok.match(/^([^A-Za-z']*)([A-Za-z][A-Za-z'-]*)([^A-Za-z']*)$/);
      if (!m) return esc(tok);
      var core = m[2], low = core.toLowerCase();
      var isKey = !!sd[low];
      return esc(m[1]) + '<span class="lta-tap-word' + (isKey ? ' is-key' : '') + '" data-w="' + esc(core) + '" onclick="window.ltaTapStoryWord(this,event)">' + esc(core) + '</span>' + esc(m[3]);
    }).join('');
  }

  window.ltaHideWordPop = function() {
    var pop = document.getElementById('lta-word-pop');
    if (pop) pop.style.display = 'none';
    document.querySelectorAll('.lta-tap-word.is-picked').forEach(function(el) { el.classList.remove('is-picked'); });
  };

  var activePopPayload = null;
  window.ltaSpeakActivePopWord = function() {
    if (activePopPayload && activePopPayload.word) speakEn(activePopPayload.word, 0.9);
  };
  window.ltaSaveActivePopWord = function() {
    if (!activePopPayload) return false;
    return window.ltaSaveNotebookWord(activePopPayload.word, activePopPayload.ipa, activePopPayload.pos, activePopPayload.vi, activePopPayload.sourceTitle);
  };

  function showWordPopoverAt(el, info, sourceTitle) {
    activePopPayload = { word: info.word || '', ipa: info.ipa || '', pos: info.pos || '', vi: info.vi || '', sourceTitle: sourceTitle || '' };
    var already = loadVocabBook().some(function(x) { return x.word.toLowerCase() === info.word.toLowerCase(); });
    var pop = document.getElementById('lta-word-pop');
    if (!pop) {
      pop = document.createElement('div');
      pop.id = 'lta-word-pop';
      document.body.appendChild(pop);
    }

    pop.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:5px;">' +
        '<div><strong style="font-size:15.5px;color:#0369a1;">' + esc(info.word) + '</strong> <span style="font-size:12px;color:#64748b;font-weight:700;">' + esc(info.ipa) + '</span> <span style="background:#e0f2fe;color:#0369a1;padding:1px 6px;border-radius:6px;font-size:10.5px;font-weight:800;">' + esc(info.pos) + '</span></div>' +
        '<button type="button" onclick="window.ltaHideWordPop()" style="background:none;border:none;font-weight:900;font-size:15px;cursor:pointer;color:#64748b;">✕</button>' +
      '</div>' +
      '<div style="font-size:13px;font-weight:700;line-height:1.45;margin-bottom:8px;">🇻🇳 ' + esc(info.vi) + '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
        '<button type="button" class="lta-btn-3d blue" style="padding:5px 10px;font-size:11.8px;" onclick="window.ltaSpeakActivePopWord()">🔊 Nghe lại</button>' +
        '<button type="button" id="lta-pop-save-btn" class="lta-btn-3d ' + (already ? 'green' : 'purple') + '" style="padding:5px 10px;font-size:11.8px;flex:1;" onclick="window.ltaSaveActivePopWord()">' + (already ? '✅ Đã có trong Sổ Từ Vựng' : '+ Lưu vào Sổ Từ Vựng') + '</button>' +
      '</div>';

    var rect = el.getBoundingClientRect();
    pop.style.display = 'block';
    var left = Math.min(window.innerWidth - 315, Math.max(10, rect.left));
    var top = rect.bottom + 8;
    if (top + 145 > window.innerHeight) top = Math.max(10, rect.top - 145);
    pop.style.left = left + 'px';
    pop.style.top = top + 'px';
  }

  window.ltaTapStoryWord = function(el, ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    var w = el.getAttribute('data-w') || el.textContent || '';
    document.querySelectorAll('.lta-tap-word.is-picked').forEach(function(x) { x.classList.remove('is-picked'); });
    el.classList.add('is-picked');
    speakEn(w, 0.92);
    var item = getActiveEdutainmentItem();
    var info = lookupWord(w, item);
    showWordPopoverAt(el, info, item ? item.title : '');
  };

  window.ltaTapSlangChip = function(idx, el, ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    var item = getActiveEdutainmentItem();
    if (!item || !item.slangHighlights || !item.slangHighlights[idx]) return;
    var sl = item.slangHighlights[idx];
    speakEn(sl.phrase, 0.9);
    showWordPopoverAt(el, { word: sl.phrase, ipa: sl.ipa || '', pos: 'slang/idiom', vi: sl.vi + (sl.note ? (' • ' + sl.note) : '') }, item.title);
  };

  window.ltaSpeakWord = function(w) { speakEn(w, 0.9); };

  function ensureStoriesModal() {
    var bd = document.getElementById('lta-stories-modal');
    if (bd) return bd;
    bd = document.createElement('div');
    bd.id = 'lta-stories-modal';
    bd.className = 'lta-modal-bd';
    bd.innerHTML = '<div class="lta-modal-box" id="lta-stories-box"></div>';
    bd.addEventListener('click', function(ev) {
      if (ev.target === bd) window.ltaCloseStoriesModal();
      else if (!ev.target.closest('#lta-word-pop') && !ev.target.classList.contains('lta-tap-word') && !ev.target.closest('.lta-slang-chip')) window.ltaHideWordPop();
    });
    document.body.appendChild(bd);
    return bd;
  }

  window.ltaCloseStoriesModal = function() {
    window.ltaHideWordPop();
    stState.ytActivated = false;
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    var bd = document.getElementById('lta-stories-modal');
    if (bd) bd.classList.remove('show');
  };

  window.openBilingualStoriesModal = function(initialModeOrLevel) {
    if (typeof window.ltaCloseNav === 'function') window.ltaCloseNav();
    if (initialModeOrLevel === 'stories' || initialModeOrLevel === 'sitcoms') {
      stState.mode = initialModeOrLevel;
      stState.activeId = null; stState.activeSitcomId = null; stState.ytActivated = false;
    } else if (initialModeOrLevel) {
      stState.level = initialModeOrLevel;
    }
    var bd = ensureStoriesModal();
    var box = document.getElementById('lta-stories-box');
    bd.classList.add('show');
    if (!window.LTA_STORIES_DATA) {
      box.innerHTML = '<div style="text-align:center;padding:34px;font-weight:800;color:#0369a1;">⏳ Đang nạp lười 18 Truyện &amp; 10 Phim Hài Song Ngữ YouTube (data_stories.js)...</div>';
    }
    ensureStoriesData(function() { renderStoriesModal(); });
  };

  window.ltaEdutainSetMode = function(m) {
    stState.mode = m; stState.activeId = null; stState.activeSitcomId = null;
    stState.ytActivated = false; stState.showNotebook = false; stState.scToast = '';
    window.ltaHideWordPop();
    renderStoriesModal();
  };
  window.ltaStorySetLevel = function(lvl) { stState.level = lvl; stState.activeId = null; stState.activeSitcomId = null; stState.ytActivated = false; stState.showNotebook = false; renderStoriesModal(); };
  window.ltaStoryOpen = function(id) { stState.mode = 'stories'; stState.activeId = id; stState.activeSitcomId = null; stState.showNotebook = false; stState.quizAns = {}; stState.quizGraded = false; window.ltaHideWordPop(); renderStoriesModal(); };
  window.ltaSitcomOpen = function(id) { stState.mode = 'sitcoms'; stState.activeSitcomId = id; stState.activeId = null; stState.ytActivated = false; stState.showNotebook = false; stState.quizAns = {}; stState.quizGraded = false; stState.scToast = ''; window.ltaHideWordPop(); renderStoriesModal(); };
  window.ltaConfirmPlayYt = function() {
    var sc = getActiveEdutainmentItem();
    if (!sc || !sc.youtubeId) return;
    stState.ytActivated = true;
    var stage = document.getElementById('lta-yt-stage');
    if (stage) {
      // STRICT YouTube policy compliance: NO autoplay=1! User clicks Play directly on YouTube iframe for 100% genuine view counting.
      stage.innerHTML = '<iframe id="lta-yt-iframe" src="https://www.youtube.com/embed/' + encodeURIComponent(sc.youtubeId) + '?rel=0" title="' + esc(sc.title) + '" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
    }
  };
  window.ltaSitcomReadAll = function(id) {
    var sc = ((window.LTA_STORIES_DATA && window.LTA_STORIES_DATA.sitcoms) || []).find(function(x) { return x.id === id; });
    if (!sc) return;
    speakEn((sc.dialogues || []).map(function(d) { return d.en; }).join(' '), 0.9);
  };
  window.ltaSitcomGradeQuiz = function(id) {
    var sc = ((window.LTA_STORIES_DATA && window.LTA_STORIES_DATA.sitcoms) || []).find(function(x) { return x.id === id; });
    if (!sc) return;
    stState.quizGraded = true;
    var ok = (sc.quiz || []).filter(function(q, i) { return stState.quizAns[i] === q.ans; }).length;
    stState.scToast = '🎯 Em làm đúng ' + ok + '/' + (sc.quiz || []).length + ' câu hỏi hiểu tình huống hài! Bấm "✅ Xác Nhận Đã Xem Xong (+15 XP)" ngay phía trên để nhận thưởng và mở khóa bài tiếp theo!';
    renderStoriesModal();
  };
  window.ltaConfirmWatchedSitcom = function(id) {
    var sc = ((window.LTA_STORIES_DATA && window.LTA_STORIES_DATA.sitcoms) || []).find(function(x) { return x.id === id; });
    if (!sc) return;
    if (!stState.quizGraded) {
      stState.scToast = '💡 Hãy làm và bấm chấm 3 câu hỏi hiểu tình huống hài bên dưới trước khi nhận +15 XP nhé!';
      renderStoriesModal();
      var qBox = document.getElementById('lta-sc-quiz-box');
      if (qBox && qBox.scrollIntoView) qBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    var already = loadSitcomsDone().indexOf(id) !== -1;
    saveSitcomDone(id);
    if (!already) {
      if (typeof window.awardThcsPoints === 'function') window.awardThcsPoints(15, 'Học Phim Hài Song Ngữ: ' + sc.title);
      window.ltaFireConfetti('sitcom_completed');
      markPlanStepDone(1);
      stState.scToast = '🎉 Chúc mừng! Em đã hoàn thành trích đoạn "' + sc.title + '" (+15 XP) và mở khóa bài tiếp theo!';
    } else {
      stState.scToast = '✅ Em đã nhận +15 XP cho trích đoạn này rồi! Bấm "Bài Tiếp Theo →" để học tiếp nhé!';
    }
    renderStoriesModal();
  };
  window.ltaStoryToggleVi = function() { stState.showVi = !stState.showVi; renderStoriesModal(); };
  window.ltaStoryToggleNotebook = function() { stState.showNotebook = !stState.showNotebook; stState.activeId = null; stState.activeSitcomId = null; stState.ytActivated = false; renderStoriesModal(); };
  window.ltaStoryReadAll = function(id) {
    var s = ((window.LTA_STORIES_DATA && window.LTA_STORIES_DATA.stories) || []).find(function(x) { return x.id === id; });
    if (!s) return;
    speakEn(s.sentences.map(function(x) { return x.en; }).join(' '), 0.9);
  };
  window.ltaStoryPickQuiz = function(qi, oi) { if (stState.quizGraded) return; stState.quizAns[qi] = oi; renderStoriesModal(); };
  window.ltaStoryGradeQuiz = function(id) {
    var s = ((window.LTA_STORIES_DATA && window.LTA_STORIES_DATA.stories) || []).find(function(x) { return x.id === id; });
    if (!s) return;
    stState.quizGraded = true;
    var ok = (s.quiz || []).filter(function(q, i) { return stState.quizAns[i] === q.ans; }).length;
    if (ok === (s.quiz || []).length && ok > 0) {
      if (typeof window.awardThcsPoints === 'function') window.awardThcsPoints(10, 'Đọc hiểu Truyện Song Ngữ: ' + s.title);
      window.ltaFireConfetti('story_perfect');
      markPlanStepDone(1);
    }
    renderStoriesModal();
  };

  function renderStoriesModal() {
    var box = document.getElementById('lta-stories-box');
    if (!box) return;
    var stories = (window.LTA_STORIES_DATA && window.LTA_STORIES_DATA.stories) || [];
    var sitcoms = (window.LTA_STORIES_DATA && window.LTA_STORIES_DATA.sitcoms) || [];
    var doneSc = loadSitcomsDone();
    var nb = loadVocabBook();
    var hdr =
      '<div class="lta-mhdr">' +
        '<div>' +
          '<div style="font-size:17px;font-weight:900;color:#0369a1;">🎬 Truyện &amp; Phim Hài Song Ngữ (Edutainment • Bấm Từ Nghe &amp; Tra Nghĩa)</div>' +
          '<div style="font-size:12px;color:#64748b;font-weight:600;">10 Trích Đoạn Phim Hài YouTube (Click-to-Play chuẩn) • 18 Truyện &amp; Tin Ngắn (Lazy Load)</div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:7px;">' +
          '<button type="button" id="lta-btn-open-vocab-nb" class="lta-btn-3d purple" style="padding:6px 11px;font-size:12px;" onclick="window.ltaStoryToggleNotebook()">📒 Sổ Từ Vựng (<span id="lta-st-nb-cnt">' + nb.length + '</span>)</button>' +
          '<button type="button" class="lta-mclose" onclick="window.ltaCloseStoriesModal()">✕</button>' +
        '</div>' +
      '</div>';

    if (stState.showNotebook) {
      var nbHtml = !nb.length
        ? '<div style="text-align:center;padding:24px;color:#64748b;font-weight:700;">Chưa có từ nào trong Sổ Từ Vựng. Hãy mở 1 phim hài hoặc truyện bất kỳ và bấm vào từ tiếng Anh để lưu nhé!</div>'
        : '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px;">' +
            nb.map(function(w) {
              var sw = w.word.replace(/'/g, "\\'");
              return '<div style="background:#fff;border:1.5px solid #cbd5e1;border-bottom:3px solid #94a3b8;border-radius:12px;padding:9px 11px;">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
                  '<div><strong style="color:#0369a1;font-size:14.5px;">' + esc(w.word) + '</strong> <small style="color:#64748b;">' + esc(w.ipa) + '</small></div>' +
                  '<div style="display:flex;gap:4px;">' +
                    '<button type="button" onclick="window.ltaSpeakWord(\'' + sw + '\')" style="background:#e0f2fe;border:none;border-radius:7px;padding:3px 7px;cursor:pointer;font-weight:800;">🔊</button>' +
                    '<button type="button" onclick="window.ltaRemoveNotebookWord(\'' + sw + '\')" style="background:#fee2e2;color:#dc2626;border:none;border-radius:7px;padding:3px 7px;cursor:pointer;font-weight:800;">🗑️</button>' +
                  '</div>' +
                '</div>' +
                '<div style="font-size:12.5px;font-weight:700;margin-top:4px;color:#1e293b;">' + esc(w.vi) + '</div>' +
                (w.story ? '<div style="font-size:10.8px;color:#64748b;margin-top:3px;">🎬 ' + esc(w.story) + '</div>' : '') +
              '</div>';
            }).join('') +
          '</div>';
      box.innerHTML = hdr +
        '<div style="margin-bottom:10px;"><button type="button" class="lta-pill-tab" onclick="window.ltaStoryToggleNotebook()">⬅️ Quay lại Truyện &amp; Phim Hài Song Ngữ</button></div>' +
        '<div style="font-weight:900;font-size:14.5px;color:#6d28d9;margin-bottom:8px;">📒 Sổ Từ Vựng Cá Nhân (' + nb.length + ' từ đã lưu)</div>' + nbHtml;
      return;
    }

    // ---- SITCOM DETAIL VIEW (YouTube 16:9 Click-to-Play + Bilingual Script + 3 Quiz Questions) ----
    if (stState.activeSitcomId) {
      var sc = sitcoms.find(function(x) { return x.id === stState.activeSitcomId; });
      if (!sc) { stState.activeSitcomId = null; renderStoriesModal(); return; }
      var scIdx = sitcoms.indexOf(sc);
      var nextSc = sitcoms[scIdx + 1] || null;
      var isDone = doneSc.indexOf(sc.id) !== -1;
      var ytThumb = 'https://i.ytimg.com/vi/' + encodeURIComponent(sc.youtubeId) + '/hqdefault.jpg';
      var ytWatchUrl = 'https://www.youtube.com/watch?v=' + encodeURIComponent(sc.youtubeId);

      var stageInner = stState.ytActivated
        ? '<iframe id="lta-yt-iframe" src="https://www.youtube.com/embed/' + encodeURIComponent(sc.youtubeId) + '?rel=0" title="' + esc(sc.title) + '" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>'
        : '<img class="lta-yt-thumb-bg" src="' + ytThumb + '" alt="' + esc(sc.title) + '" onerror="this.style.display=\'none\'" />' +
          '<div class="lta-yt-cover">' +
            '<span style="background:rgba(15,23,42,0.82);color:#fde047;border:1px solid #facc15;padding:3px 11px;border-radius:99px;font-size:11.5px;font-weight:900;margin-bottom:10px;">🎬 ' + esc(sc.show) + ' • ' + esc(sc.episode) + ' • ⏱️ ' + esc(sc.duration) + '</span>' +
            '<button type="button" id="lta-yt-confirm-play-btn" class="lta-yt-confirm-btn" onclick="window.ltaConfirmPlayYt()">▶️ Bấm Xác Nhận Phát Video Học Nghe (YouTube)</button>' +
            '<div style="color:#e2e8f0;font-size:11.6px;font-weight:700;margin-top:9px;text-shadow:0 1px 4px rgba(0,0,0,0.6);">✨ Click-to-Play chuẩn YouTube (KHÔNG tự phát ngầm) • Ghi nhận 100% lượt xem thật</div>' +
          '</div>';

      var slangHtml = (sc.slangHighlights || []).map(function(sl, i) {
        return '<button type="button" class="lta-slang-chip" onclick="window.ltaTapSlangChip(' + i + ',this,event)">' +
          '<div style="font-weight:900;font-size:13px;color:#6d28d9;">🔥 ' + esc(sl.phrase) + ' <small style="font-weight:600;color:#64748b;">' + esc(sl.ipa) + '</small></div>' +
          '<div style="font-size:12px;font-weight:700;margin-top:2px;">' + esc(sl.vi) + '</div>' +
        '</button>';
      }).join('');

      var dlgHtml = (sc.dialogues || []).map(function(d) {
        return '<div class="lta-st-sent">' +
          '<div style="font-size:15px;line-height:1.72;color:inherit;"><span class="lta-spk-pill">' + esc(d.speaker) + '</span>' + tokenizeSentenceHtml(d.en, sc) + '</div>' +
          (stState.showVi ? '<div style="margin-top:5px;font-size:12.8px;color:#475569;font-weight:600;border-top:1px dashed #fde68a;padding-top:4px;">🇻🇳 ' + esc(d.vi) + '</div>' : '') +
        '</div>';
      }).join('');

      var scQHtml = (sc.quiz || []).map(function(q, qi) {
        var picked = stState.quizAns[qi];
        return '<div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:12px;padding:10px 12px;margin-top:8px;">' +
          '<div style="font-weight:800;font-size:13.2px;margin-bottom:6px;color:#0f172a;">Câu ' + (qi + 1) + '/3: ' + esc(q.q) + '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:6px;">' +
            q.opts.map(function(o, oi) {
              var bg = '#fff', bd = '#cbd5e1', col = '#0f172a';
              if (stState.quizGraded) {
                if (oi === q.ans) { bg = '#dcfce7'; bd = '#22c55e'; col = '#14532d'; }
                else if (picked === oi) { bg = '#fee2e2'; bd = '#ef4444'; col = '#991b1b'; }
              } else if (picked === oi) { bg = '#e0f2fe'; bd = '#0284c7'; col = '#0369a1'; }
              return '<button type="button" class="lta-sc-qopt" onclick="window.ltaStoryPickQuiz(' + qi + ',' + oi + ')" style="text-align:left;padding:7px 10px;border-radius:10px;border:2px solid ' + bd + ';background:' + bg + ';color:' + col + ';font-weight:700;font-size:12.4px;cursor:pointer;">' + esc(o) + '</button>';
            }).join('') +
          '</div>' +
          (stState.quizGraded ? '<div style="margin-top:6px;font-size:12.2px;color:#15803d;font-weight:700;">💡 ' + esc(q.exp) + '</div>' : '') +
        '</div>';
      }).join('');

      box.innerHTML = hdr +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:7px;margin-bottom:10px;">' +
          '<button type="button" class="lta-pill-tab" onclick="window.ltaEdutainSetMode(\'sitcoms\')">⬅️ Danh sách 10 Phim Hài</button>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
            '<button type="button" class="lta-btn-3d blue" style="padding:6px 11px;font-size:12px;" onclick="window.ltaSitcomReadAll(\'' + esc(sc.id) + '\')">🔊 Đọc Lời Thoại</button>' +
            '<button type="button" class="lta-btn-3d amber" style="padding:6px 11px;font-size:12px;" onclick="window.ltaStoryToggleVi()">' + (stState.showVi ? '🙈 Ẩn Dịch Việt' : '🇻🇳 Hiện Dịch Việt') + '</button>' +
            (nextSc ? '<button type="button" id="lta-sc-next-btn" class="lta-btn-3d purple" style="padding:6px 11px;font-size:12px;" onclick="window.ltaSitcomOpen(\'' + esc(nextSc.id) + '\')">Bài Tiếp Theo →</button>' : '') +
          '</div>' +
        '</div>' +
        '<div style="margin-bottom:9px;">' +
          '<div style="font-size:11.6px;font-weight:800;color:#dc2626;">' + esc(sc.levelLabel) + ' • Tập ' + sc.order + '/10 ' + (isDone ? '• <span style="color:#16a34a;">✅ Đã hoàn thành (+15 XP)</span>' : '') + '</div>' +
          '<h3 style="margin:2px 0;font-size:17.5px;">' + sc.emoji + ' ' + esc(sc.title) + '</h3>' +
          '<div style="font-size:12.8px;color:#475569;font-weight:600;">' + esc(sc.summary_vi) + '</div>' +
        '</div>' +
        '<div class="lta-yt-stage" id="lta-yt-stage">' + stageInner + '</div>' +
        '<div class="lta-yt-bar">' +
          '<div style="display:flex;flex-wrap:wrap;gap:7px;align-items:center;">' +
            '<a id="lta-yt-open-ext" href="' + ytWatchUrl + '" target="_blank" rel="noopener" class="lta-btn-3d rose" style="text-decoration:none;padding:7px 13px;font-size:12.4px;">📺 Mở Trên Kênh YouTube (Toàn Màn Hình)</a>' +
            '<a href="' + esc(sc.channelUrl) + '" target="_blank" rel="noopener" style="font-size:12px;font-weight:800;color:#0369a1;text-decoration:none;padding:5px 9px;background:#e0f2fe;border-radius:9px;">🔔 Xem Kênh YouTube</a>' +
          '</div>' +
          '<button type="button" id="lta-yt-done-xp-btn" class="lta-btn-3d green" style="padding:7px 14px;font-size:12.6px;" onclick="window.ltaConfirmWatchedSitcom(\'' + esc(sc.id) + '\')">' + (isDone ? '✅ Đã Hoàn Thành (+15 XP)' : '✅ Xác Nhận Đã Xem Xong (+15 XP)') + '</button>' +
        '</div>' +
        (stState.scToast ? '<div id="lta-sc-toast" style="margin-bottom:10px;padding:8px 12px;border-radius:11px;background:#ecfdf5;border:1.5px solid #34d399;color:#065f46;font-size:12.8px;font-weight:800;">' + esc(stState.scToast) + '</div>' : '') +
        '<div style="font-weight:900;font-size:13.8px;color:#6d28d9;margin-bottom:4px;">🔥 Từ Lóng &amp; Thành Ngữ Đời Sống Trong Clip (Bấm để nghe &amp; lưu Sổ Từ Vựng)</div>' +
        '<div class="lta-slang-grid">' + slangHtml + '</div>' +
        '<div style="font-weight:900;font-size:13.8px;color:#0369a1;margin:8px 0 6px;">💬 Phụ Đề Hội Thoại Song Ngữ (👆 Bấm bất kỳ từ tiếng Anh nào để phát âm &amp; tra nghĩa)</div>' +
        dlgHtml +
        '<div id="lta-sc-quiz-box" style="margin-top:12px;border-top:2px dashed #cbd5e1;padding-top:10px;">' +
          '<strong style="font-size:14.2px;color:#dc2626;">🎯 Kiểm Tra Hiểu Tình Huống Hài (3 Câu Trắc Nghiệm)</strong>' +
          scQHtml +
          '<div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
            '<button type="button" id="lta-sc-grade-btn" class="lta-btn-3d blue" onclick="window.ltaSitcomGradeQuiz(\'' + esc(sc.id) + '\')">✅ Chấm 3 Câu Hiểu Phim</button>' +
            (stState.quizGraded ? '<button type="button" class="lta-btn-3d green" onclick="window.ltaConfirmWatchedSitcom(\'' + esc(sc.id) + '\')">🎁 Xác Nhận Hoàn Thành (+15 XP)</button>' : '') +
          '</div>' +
        '</div>';
      return;
    }

    if (stState.activeId) {
      var story = stories.find(function(s) { return s.id === stState.activeId; });
      if (!story) { stState.activeId = null; renderStoriesModal(); return; }
      var sentsHtml = story.sentences.map(function(s, i) {
        return '<div class="lta-st-sent">' +
          '<div style="font-size:15.2px;line-height:1.72;color:inherit;"><b>' + (i + 1) + '.</b> ' + tokenizeSentenceHtml(s.en, story) + '</div>' +
          (stState.showVi ? '<div style="margin-top:5px;font-size:13px;color:#475569;font-weight:600;border-top:1px dashed #fde68a;padding-top:4px;">🇻🇳 ' + esc(s.vi) + '</div>' : '') +
        '</div>';
      }).join('');
      var qHtml = (story.quiz || []).map(function(q, qi) {
        var picked = stState.quizAns[qi];
        return '<div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:12px;padding:10px 12px;margin-top:8px;">' +
          '<div style="font-weight:800;font-size:13.2px;margin-bottom:6px;color:#0f172a;">Câu ' + (qi + 1) + ': ' + esc(q.q) + '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:6px;">' +
            q.opts.map(function(o, oi) {
              var bg = '#fff', bd = '#cbd5e1', col = '#0f172a';
              if (stState.quizGraded) {
                if (oi === q.ans) { bg = '#dcfce7'; bd = '#22c55e'; col = '#14532d'; }
                else if (picked === oi) { bg = '#fee2e2'; bd = '#ef4444'; col = '#991b1b'; }
              } else if (picked === oi) { bg = '#e0f2fe'; bd = '#0284c7'; col = '#0369a1'; }
              return '<button type="button" onclick="window.ltaStoryPickQuiz(' + qi + ',' + oi + ')" style="text-align:left;padding:7px 10px;border-radius:10px;border:2px solid ' + bd + ';background:' + bg + ';color:' + col + ';font-weight:700;font-size:12.4px;cursor:pointer;">' + esc(o) + '</button>';
            }).join('') +
          '</div>' +
          (stState.quizGraded ? '<div style="margin-top:6px;font-size:12.2px;color:#15803d;font-weight:700;">💡 ' + esc(q.exp) + '</div>' : '') +
        '</div>';
      }).join('');
      box.innerHTML = hdr +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:7px;margin-bottom:10px;">' +
          '<button type="button" class="lta-pill-tab" onclick="window.ltaEdutainSetMode(\'stories\')">⬅️ Danh sách 18 truyện</button>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
            '<button type="button" class="lta-btn-3d blue" style="padding:6px 11px;font-size:12px;" onclick="window.ltaStoryReadAll(\'' + esc(story.id) + '\')">🔊 Nghe Đọc Toàn Bài</button>' +
            '<button type="button" class="lta-btn-3d amber" style="padding:6px 11px;font-size:12px;" onclick="window.ltaStoryToggleVi()">' + (stState.showVi ? '🙈 Ẩn Dịch Việt' : '🇻🇳 Hiện Dịch Việt') + '</button>' +
          '</div>' +
        '</div>' +
        '<div style="background:linear-gradient(135deg,#e0f2fe,#ede9fe);border-radius:14px;padding:11px 14px;margin-bottom:10px;color:#0f172a;">' +
          '<div style="font-size:11.5px;font-weight:800;color:#4338ca;">' + esc(story.levelLabel) + ' • ' + esc(story.category) + ' • ⏱️ ' + esc(story.readTime) + '</div>' +
          '<h3 style="margin:3px 0 2px;font-size:17.5px;">' + story.emoji + ' ' + esc(story.title) + '</h3>' +
          '<div style="font-size:13px;font-weight:700;color:#334155;">' + esc(story.title_vi) + '</div>' +
          '<div style="margin-top:6px;font-size:11.8px;font-weight:800;color:#0369a1;">👆 Mẹo: Bấm vào BẤT KỲ từ tiếng Anh nào bên dưới để nghe phát âm, xem nghĩa tiếng Việt &amp; lưu vào Sổ Từ Vựng!</div>' +
        '</div>' +
        sentsHtml +
        '<div style="margin-top:12px;border-top:2px dashed #cbd5e1;padding-top:10px;">' +
          '<strong style="font-size:14px;color:#0369a1;">🎯 Kiểm Tra Hiểu Nhanh (+10 XP)</strong>' +
          qHtml +
          '<div style="margin-top:9px;"><button type="button" class="lta-btn-3d green" onclick="window.ltaStoryGradeQuiz(\'' + esc(story.id) + '\')">✅ Chấm Đọc Hiểu Truyện</button></div>' +
        '</div>';
      return;
    }

    var modeBar =
      '<div class="lta-mode-bar">' +
        '<button type="button" id="lta-mode-sitcoms-btn" class="lta-mode-btn' + (stState.mode === 'sitcoms' ? ' is-active' : '') + '" onclick="window.ltaEdutainSetMode(\'sitcoms\')">🎬 Phim Hài Song Ngữ YouTube (' + sitcoms.length + ' Trích Đoạn • ' + doneSc.length + '/' + sitcoms.length + ')</button>' +
        '<button type="button" id="lta-mode-stories-btn" class="lta-mode-btn is-stories' + (stState.mode === 'stories' ? ' is-active' : '') + '" onclick="window.ltaEdutainSetMode(\'stories\')">📖 Truyện Song Ngữ &amp; Tin Ngắn (' + stories.length + ' Bài)</button>' +
      '</div>';

    var tabs = [
      ['all', stState.mode === 'sitcoms' ? ('🎬 Tất cả (' + sitcoms.length + ')') : ('📚 Tất cả (' + stories.length + ')')],
      ['basic', '🌱 Cơ Bản (Lớp 6–9)'],
      ['intermediate', '🚀 Trung Cấp (Lớp 10–12)'],
      ['academic', '👑 Học Thuật (IELTS / SAT)']
    ].map(function(t) {
      return '<button type="button" class="lta-pill-tab' + (stState.level === t[0] ? ' is-active' : '') + '" data-stlvl="' + t[0] + '" onclick="window.ltaStorySetLevel(\'' + t[0] + '\')">' + t[1] + '</button>';
    }).join('');

    if (stState.mode === 'sitcoms') {
      var scList = stState.level === 'all' ? sitcoms : sitcoms.filter(function(s) { return s.level === stState.level; });
      box.innerHTML = hdr + modeBar +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">' + tabs + '</div>' +
        '<div class="lta-st-grid">' +
          scList.map(function(sc) {
            var isD = doneSc.indexOf(sc.id) !== -1;
            var th = 'https://i.ytimg.com/vi/' + encodeURIComponent(sc.youtubeId) + '/hqdefault.jpg';
            return '<button type="button" class="lta-sc-card" data-sitcom-id="' + esc(sc.id) + '" onclick="window.ltaSitcomOpen(\'' + esc(sc.id) + '\')">' +
              '<div class="lta-sc-thumb-wrap">' +
                '<img src="' + th + '" alt="' + esc(sc.title) + '" loading="lazy" onerror="this.style.display=\'none\'" />' +
                '<span style="position:absolute;top:7px;left:7px;background:rgba(15,23,42,0.84);color:#fde047;padding:2px 8px;border-radius:99px;font-size:10.5px;font-weight:900;">' + esc(sc.show) + ' • ' + esc(sc.episode) + '</span>' +
                '<span style="position:absolute;bottom:7px;right:7px;background:rgba(220,38,38,0.92);color:#fff;padding:2px 8px;border-radius:7px;font-size:10.8px;font-weight:900;">▶ ' + esc(sc.duration) + '</span>' +
                (isD ? '<span style="position:absolute;top:7px;right:7px;background:#16a34a;color:#fff;padding:2px 8px;border-radius:99px;font-size:10.5px;font-weight:900;">✅ +15 XP</span>' : '') +
              '</div>' +
              '<div style="padding:10px 11px;display:flex;flex-direction:column;gap:4px;flex:1;">' +
                '<div style="font-size:13.8px;font-weight:900;line-height:1.3;">' + sc.emoji + ' ' + esc(sc.title) + '</div>' +
                '<div style="font-size:12px;color:#64748b;font-weight:600;">' + esc(sc.title_vi) + '</div>' +
                '<div style="margin-top:auto;padding-top:5px;font-size:11px;font-weight:800;color:#dc2626;">' + esc(sc.levelLabel) + ' • 3 câu hỏi →</div>' +
              '</div>' +
            '</button>';
          }).join('') +
        '</div>';
      return;
    }

    var filtered = stState.level === 'all' ? stories : stories.filter(function(s) { return s.level === stState.level; });
    box.innerHTML = hdr + modeBar +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">' + tabs + '</div>' +
      '<div class="lta-st-grid">' +
        filtered.map(function(s) {
          return '<button type="button" class="lta-st-card" data-story-id="' + esc(s.id) + '" onclick="window.ltaStoryOpen(\'' + esc(s.id) + '\')">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:800;color:#0284c7;"><span>' + esc(s.category) + '</span><span>⏱️ ' + esc(s.readTime) + '</span></div>' +
            '<div style="font-size:14.5px;font-weight:900;line-height:1.3;">' + s.emoji + ' ' + esc(s.title) + '</div>' +
            '<div style="font-size:12.2px;color:#64748b;font-weight:600;">' + esc(s.title_vi) + '</div>' +
            '<div style="margin-top:auto;padding-top:6px;font-size:11px;font-weight:800;color:#6d28d9;">' + esc(s.levelLabel) + ' • ' + Object.keys(s.dict || {}).length + ' từ trọng tâm →</div>' +
          '</button>';
        }).join('') +
      '</div>';
  }

  // ==================== 6. SOCIAL 1v1 FRIEND DUEL (?duel=XXXXXX) ====================
  var DUEL_BANK = {
    thcs: [
      { q: "She ______ to the school library every Friday afternoon.", opts: ["A. go", "B. goes", "C. going", "D. went"], ans: 1, exp: "Hiện tại đơn với chủ ngữ số ít 'She' + 'every Friday' → goes." },
      { q: "Choose the word with a different '-ed' pronunciation:", opts: ["A. watched", "B. washed", "C. played", "D. stopped"], ans: 2, exp: "played đọc /d/; watched, washed, stopped đọc /t/." },
      { q: "We should plant more trees to ______ the environment.", opts: ["A. protect", "B. destroy", "C. pollute", "D. waste"], ans: 0, exp: "protect the environment = bảo vệ môi trường." },
      { q: "My brother enjoys ______ chess with our grandfather.", opts: ["A. play", "B. to play", "C. playing", "D. played"], ans: 2, exp: "enjoy + V-ing → playing." },
      { q: "This bridge is ______ than the old wooden one.", opts: ["A. strong", "B. stronger", "C. strongest", "D. more strong"], ans: 1, exp: "So sánh hơn của tính từ ngắn 'strong' → stronger." },
      { q: "If it ______ tomorrow, we will stay home and read.", opts: ["A. rain", "B. rains", "C. will rain", "D. rained"], ans: 1, exp: "Câu điều kiện loại 1: If + S + V(hiện tại đơn) → rains." },
      { q: "The students ______ a science experiment at 9 a.m. yesterday.", opts: ["A. did", "B. were doing", "C. are doing", "D. do"], ans: 1, exp: "Thời điểm xác định trong quá khứ 'at 9 a.m. yesterday' → quá khứ tiếp diễn." },
      { q: "Lan: 'Thank you for lending me your dictionary!' — Nam: '______'", opts: ["A. You're welcome!", "B. No, I don't.", "C. Yes, I am.", "D. Good luck!"], ans: 0, exp: "Đáp lại lời cảm ơn lịch sự: You're welcome!" },
      { q: "What does the sign 'KEEP OFF THE GRASS' mean?", opts: ["A. Do not walk on the grass", "B. Water the grass", "C. Cut the grass", "D. Play football here"], ans: 0, exp: "Keep off = không giẫm lên / tránh xa." },
      { q: "They have lived in Hai Phong ______ 2018.", opts: ["A. for", "B. since", "C. in", "D. at"], ans: 1, exp: "Hiện tại hoàn thành + mốc thời gian → since 2018." }
    ],
    thpt: [
      { q: "Had she prepared more thoroughly, she ______ the scholarship interview.", opts: ["A. would pass", "B. would have passed", "C. will pass", "D. passed"], ans: 1, exp: "Đảo ngữ điều kiện loại 3: Had + S + V3, S + would have + V3." },
      { q: "The startup's rapid growth is largely ______ to its customer-focused design.", opts: ["A. attributable", "B. compatible", "C. susceptible", "D. negligible"], ans: 0, exp: "be attributable to = là do / bắt nguồn từ." },
      { q: "Not only ______ the national exam, but he also won first prize in physics.", opts: ["A. he passed", "B. did he pass", "C. he did pass", "D. passed he"], ans: 1, exp: "Đảo ngữ với Not only đứng đầu câu: Not only + trợ động từ + S + V." },
      { q: "We need to ______ a viable solution before the environmental crisis worsens.", opts: ["A. come up with", "B. put up with", "C. look down on", "D. run out of"], ans: 0, exp: "come up with = nghĩ ra, đề xuất giải pháp." },
      { q: "The historic citadel, ______ was restored last year, attracts thousands of visitors.", opts: ["A. that", "B. which", "C. who", "D. where"], ans: 1, exp: "Mệnh đề quan hệ không xác định (sau dấu phẩy) chỉ vật → which (không dùng that)." },
      { q: "She decided to turn ______ the job offer abroad to stay close to her family.", opts: ["A. up", "B. down", "C. on", "D. into"], ans: 1, exp: "turn down = từ chối." },
      { q: "By the time the train arrives, we ______ for nearly two hours.", opts: ["A. will wait", "B. will have been waiting", "C. waited", "D. have waited"], ans: 1, exp: "By the time + hiện tại đơn → tương lai hoàn thành (tiếp diễn)." },
      { q: "Renewable energy plays a ______ role in combating global climate change.", opts: ["A. pivotal", "B. trivial", "C. fragile", "D. vague"], ans: 0, exp: "play a pivotal role = đóng vai trò then chốt." },
      { q: "______ tired after the marathon, Minh still smiled for the team photo.", opts: ["A. Despite", "B. Because", "C. Although", "D. However"], ans: 2, exp: "Rút gọn mệnh đề trạng ngữ nhượng bộ: Although (he was) tired..." },
      { q: "It is imperative that every citizen ______ energy consumption at home.", opts: ["A. reduces", "B. reduce", "C. reduced", "D. reducing"], ans: 1, exp: "Thức giả định: It is imperative that + S + V(nguyên mẫu không to)." }
    ],
    intl: [
      { q: "The researcher's findings ______ earlier assumptions, forcing the committee to revise its policy.", opts: ["A. corroborated", "B. refuted", "C. mirrored", "D. endorsed"], ans: 1, exp: "'forcing the committee to revise' chứng tỏ phát hiện đã bác bỏ (refuted) giả định cũ." },
      { q: "Which punctuation correctly completes the SAT sentence: 'The archive holds 400 maps ______ however, only twelve are digitized.'?", opts: ["A. ,", "B. ;", "C. :", "D. —"], ans: 1, exp: "Nối hai mệnh đề độc lập trước trạng từ liên kết 'however' dùng dấu chấm phẩy (;)." },
      { q: "To remain competitive, the logistics firm must ______ its regional supply chain.", opts: ["A. streamline", "B. stagnate", "C. undermine", "D. postpone"], ans: 0, exp: "streamline = tinh gọn, tối ưu hóa quy trình (TOEIC/IELTS C1)." },
      { q: "All reimbursement claims must be submitted ______ five business days of travel.", opts: ["A. within", "B. among", "C. during", "D. between"], ans: 0, exp: "within + khoảng thời gian = trong vòng 5 ngày làm việc." },
      { q: "Although the initial prototype appeared ______, subsequent trials exposed severe battery drain.", opts: ["A. promising", "B. obsolete", "C. perilous", "D. redundant"], ans: 0, exp: "Tương phản với 'severe battery drain' → ban đầu đầy hứa hẹn (promising)." },
      { q: "Hardly ______ the quarterly report when the board requested an updated forecast.", opts: ["A. the team finished", "B. had the team finished", "C. did the team finish", "D. the team had finished"], ans: 1, exp: "Cấu trúc đảo ngữ Hardly + had + S + V3 + when + S + V2." },
      { q: "The museum curator emphasized that the sculpture's ______ had been verified by carbon dating.", opts: ["A. authenticity", "B. ambiguity", "C. velocity", "D. scarcity"], ans: 0, exp: "authenticity = tính xác thực, nguyên bản." },
      { q: "Because the venue reached maximum capacity, latecomers were ______ redirected to the annex hall.", opts: ["A. courteously", "B. courteous", "C. courtesy", "D. courteousness"], ans: 0, exp: "Cần trạng từ bổ nghĩa cho động từ 'redirected' → courteously." },
      { q: "In IELTS Academic Writing, which phrase best upgrades 'a lot of problems'?", opts: ["A. tons of trouble", "B. a plethora of challenges", "C. very big issues", "D. super bad things"], ans: 1, exp: "'a plethora of challenges' mang văn phong học thuật Band 8.0+." },
      { q: "The municipality invested in green corridors, ______ mitigating urban heat-island effects.", opts: ["A. thereby", "B. whereas", "C. lest", "D. unless"], ans: 0, exp: "thereby + V-ing = qua đó, nhờ vậy mà làm giảm hiệu ứng đảo nhiệt." }
    ]
  };

  var duelState = {
    view: 'lobby', // lobby | playing | created | joined_intro | result
    track: 'thcs',
    code: '',
    duelObj: null,
    qs: [],
    ans: {},
    secElapsed: 0,
    timerId: null,
    myScore: 0,
    mySec: 0,
    isOpponent: false
  };

  function genDuelCode() {
    var letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    var digits = '23456789';
    var code = '';
    for (var i = 0; i < 2; i++) code += letters[Math.floor(Math.random() * letters.length)];
    for (var j = 0; j < 4; j++) code += digits[Math.floor(Math.random() * digits.length)];
    return code;
  }

  function saveLocalDuel(obj) {
    try {
      var map = JSON.parse(localStorage.getItem(LS_DUELS) || '{}');
      map[obj.code] = obj;
      localStorage.setItem(LS_DUELS, JSON.stringify(map));
    } catch (e) {}
  }

  function loadLocalDuel(code) {
    try {
      var map = JSON.parse(localStorage.getItem(LS_DUELS) || '{}');
      return map[String(code || '').toUpperCase()] || null;
    } catch (e) { return null; }
  }

  function persistDuelToCloud(obj) {
    saveLocalDuel(obj);
    var db = getActiveDb();
    if (!db) return Promise.resolve(obj);
    return new Promise(function(resolve) {
      try {
        db.ref('duels/' + obj.code).set(obj, function(err) {
          if (err) {
            try { db.ref('shared_tasks/duel_' + obj.code).set(obj, function() { resolve(obj); }); } catch (e2) { resolve(obj); }
          } else {
            resolve(obj);
          }
        });
      } catch (e) { resolve(obj); }
    });
  }

  function fetchDuelByCode(code) {
    var clean = String(code || '').trim().toUpperCase();
    var db = getActiveDb();
    if (db) {
      return new Promise(function(resolve) {
        try {
          db.ref('duels/' + clean).once('value', function(snap) {
            var v = snap && snap.val ? snap.val() : null;
            if (v) return resolve(v);
            try {
              db.ref('shared_tasks/duel_' + clean).once('value', function(s2) {
                var v2 = s2 && s2.val ? s2.val() : null;
                resolve(v2 || loadLocalDuel(clean));
              }, function() { resolve(loadLocalDuel(clean)); });
            } catch (e2) { resolve(loadLocalDuel(clean)); }
          }, function() {
            try {
              db.ref('shared_tasks/duel_' + clean).once('value', function(s2) {
                var v2 = s2 && s2.val ? s2.val() : null;
                resolve(v2 || loadLocalDuel(clean));
              }, function() { resolve(loadLocalDuel(clean)); });
            } catch (e3) { resolve(loadLocalDuel(clean)); }
          });
        } catch (e) { resolve(loadLocalDuel(clean)); }
      });
    }
    return Promise.resolve(loadLocalDuel(clean));
  }

  function stopDuelTimer() {
    if (duelState.timerId) { clearInterval(duelState.timerId); duelState.timerId = null; }
  }

  function ensureDuelModal() {
    var bd = document.getElementById('lta-duel-modal');
    if (bd) return bd;
    bd = document.createElement('div');
    bd.id = 'lta-duel-modal';
    bd.className = 'lta-modal-bd';
    bd.innerHTML = '<div class="lta-modal-box" id="lta-duel-box"></div>';
    bd.addEventListener('click', function(ev) { if (ev.target === bd) window.ltaCloseDuelModal(); });
    document.body.appendChild(bd);
    return bd;
  }

  window.ltaCloseDuelModal = function() {
    stopDuelTimer();
    var bd = document.getElementById('lta-duel-modal');
    if (bd) bd.classList.remove('show');
  };

  window.openSocialDuelModal = function(opts) {
    if (typeof window.ltaCloseNav === 'function') window.ltaCloseNav();
    stopDuelTimer();
    opts = opts || {};
    var bd = ensureDuelModal();
    bd.classList.add('show');

    // If opened directly from a just-graded exam, create duel immediately from those 10 questions!
    if (opts.fromLastGrade && window.curG6LastGrade && Array.isArray(window.curG6LastGrade.rows) && window.curG6LastGrade.rows.length) {
      var u = getCurrentUser();
      var lg = window.curG6LastGrade;
      var qSource = [];
      try {
        var nd = window.G6_ROADMAP && window.G6_ROADMAP[window.curG6Node];
        var ex = nd && (nd.examList[window.curG6SubExam] || nd.examList[0]);
        if (ex && Array.isArray(ex.questions) && ex.questions.length) {
          qSource = ex.questions.slice(0, 10).map(function(q) {
            return { q: String(q.q || '').replace(/<[^>]+>/g, ''), opts: (q.opts || []).map(function(o) { return String(o || '').replace(/<[^>]+>/g, ''); }), ans: Number(q.ans) || 0, exp: String(q.exp || '') };
          });
        }
      } catch (e) {}
      if (qSource.length < 10) qSource = DUEL_BANK.thcs.slice(0, 10);
      var scaledScore = Math.min(10, Math.round((Number(lg.right || 0) / Math.max(1, Number(lg.total || 10))) * 10));
      var code = genDuelCode();
      var obj = {
        code: code,
        topic: lg.examTitle || 'Thách Đấu 10 Câu Tốc Độ',
        creatorName: (u && u.displayName) || (document.getElementById('g6-stu-name') && document.getElementById('g6-stu-name').value) || 'Chiến Binh 365',
        creatorXp: (u && u.xp) || 0,
        creatorScore: scaledScore,
        creatorTotal: qSource.length,
        creatorSec: Math.max(15, Math.floor((Date.now() - (window.g6ExamStartTime || (Date.now() - 45000))) / 1000)),
        questions: qSource,
        createdAt: Date.now()
      };
      duelState.view = 'created';
      duelState.code = code;
      duelState.duelObj = obj;
      duelState.isOpponent = false;
      persistDuelToCloud(obj);
      renderDuelModal();
      return;
    }

    if (opts.joinCode) {
      var box = document.getElementById('lta-duel-box');
      if (box) box.innerHTML = '<div style="text-align:center;padding:30px;font-weight:800;color:#4f46e5;">⏳ Đang tải phòng Thách Đấu mã <b>' + esc(opts.joinCode) + '</b>...</div>';
      fetchDuelByCode(opts.joinCode).then(function(found) {
        if (!found) {
          duelState.view = 'lobby';
          duelState.errMsg = '⚠️ Không tìm thấy mã thách đấu "' + opts.joinCode + '". Bạn có thể tạo phòng mới bên dưới!';
          renderDuelModal();
          return;
        }
        duelState.view = 'joined_intro';
        duelState.code = found.code;
        duelState.duelObj = found;
        duelState.qs = found.questions || DUEL_BANK.thcs;
        duelState.isOpponent = true;
        renderDuelModal();
      });
      return;
    }

    duelState.view = 'lobby';
    duelState.errMsg = '';
    duelState.isOpponent = false;
    renderDuelModal();
  };

  window.ltaDuelSetTrack = function(t) { duelState.track = t; renderDuelModal(); };

  window.ltaDuelStartPlay = function(asOpponent) {
    stopDuelTimer();
    duelState.isOpponent = !!asOpponent;
    if (!asOpponent) {
      duelState.qs = (DUEL_BANK[duelState.track] || DUEL_BANK.thcs).slice(0, 10);
    } else if (duelState.duelObj && duelState.duelObj.questions) {
      duelState.qs = duelState.duelObj.questions.slice(0, 10);
    }
    duelState.ans = {};
    duelState.secElapsed = 0;
    duelState.view = 'playing';
    duelState.timerId = setInterval(function() {
      duelState.secElapsed++;
      var el = document.getElementById('lta-duel-clock');
      if (el) {
        var mm = String(Math.floor(duelState.secElapsed / 60)).padStart(2, '0');
        var ss = String(duelState.secElapsed % 60).padStart(2, '0');
        el.textContent = '⏱️ ' + mm + ':' + ss;
      }
    }, 1000);
    renderDuelModal();
  };

  window.ltaDuelPick = function(qi, oi) {
    duelState.ans[qi] = oi;
    var card = document.getElementById('lta-dq-' + qi);
    if (card) {
      card.querySelectorAll('.lta-dopt').forEach(function(b, k) {
        b.style.background = k === oi ? '#e0f2fe' : '#fff';
        b.style.borderColor = k === oi ? '#0284c7' : '#cbd5e1';
        b.style.color = k === oi ? '#0369a1' : '#0f172a';
      });
    }
  };

  window.ltaDuelSubmit = function() {
    stopDuelTimer();
    var u = getCurrentUser();
    var myName = (u && u.displayName) || (document.getElementById('lta-duel-player-name') && document.getElementById('lta-duel-player-name').value.trim()) || (duelState.isOpponent ? 'Đối Thủ Thách Đấu' : 'Chiến Binh 365');
    var myXp = (u && u.xp) || 0;
    var ok = 0;
    duelState.qs.forEach(function(q, qi) { if (duelState.ans[qi] === q.ans) ok++; });
    duelState.myScore = ok;
    duelState.mySec = Math.max(1, duelState.secElapsed);
    markPlanStepDone(3);

    if (!duelState.isOpponent) {
      var code = genDuelCode();
      var trackLabels = { thcs: 'Thách Đấu 10 Câu THCS (Lớp 6–9)', thpt: 'Thách Đấu 10 Câu THPT & Đại Học', intl: 'Thách Đấu 10 Câu IELTS / SAT / TOEIC' };
      var obj = {
        code: code,
        topic: trackLabels[duelState.track] || 'Thách Đấu 10 Câu Tốc Độ',
        creatorName: myName,
        creatorXp: myXp,
        creatorScore: ok,
        creatorTotal: duelState.qs.length,
        creatorSec: duelState.mySec,
        questions: duelState.qs,
        createdAt: Date.now()
      };
      duelState.code = code;
      duelState.duelObj = obj;
      duelState.view = 'created';
      persistDuelToCloud(obj);
      if (ok >= 8) window.ltaFireConfetti('duel_created_high');
      if (typeof window.awardThcsPoints === 'function' && ok >= 5) window.awardThcsPoints(ok * 2, 'Tạo Thách Đấu 1v1 #' + code);
    } else {
      duelState.view = 'result';
      duelState.oppName = myName;
      duelState.oppXp = myXp;
      var cr = duelState.duelObj || { creatorScore: 0, creatorSec: 999 };
      var won = (ok > cr.creatorScore) || (ok === cr.creatorScore && duelState.mySec < cr.creatorSec);
      duelState.outcome = won ? 'win' : ((ok === cr.creatorScore && duelState.mySec === cr.creatorSec) ? 'draw' : 'lose');
      var db = getActiveDb();
      if (db && duelState.code) {
        try {
          var chRec = { name: myName, score: ok, sec: duelState.mySec, outcome: duelState.outcome, at: Date.now() };
          db.ref('duels/' + duelState.code + '/challengers').push(chRec, function(err) {
            if (err) {
              try { db.ref('shared_tasks/duel_' + duelState.code + '/challengers').push(chRec, function() {}); } catch (e2) {}
            }
          });
        } catch (e) {}
      }
      if (won) {
        window.ltaFireConfetti('duel_win');
        if (typeof window.awardThcsPoints === 'function') window.awardThcsPoints(25, 'Chiến thắng Thách Đấu 1v1 #' + duelState.code);
      } else if (ok >= 8) {
        window.ltaFireConfetti('duel_score8');
      }
    }
    renderDuelModal();
  };

  window.ltaDuelJoinByInput = function() {
    var inp = document.getElementById('lta-duel-join-inp');
    var code = inp ? inp.value.trim().toUpperCase() : '';
    if (!code) return;
    window.openSocialDuelModal({ joinCode: code });
  };

  window.ltaDuelCopyZalo = function(code) {
    var base = window.location.origin + window.location.pathname;
    var link = base + '?duel=' + encodeURIComponent(code);
    var d = duelState.duelObj || {};
    var msg = '⚔️ THÁCH ĐẤU TIẾNG ANH 1v1 (LuyenTiengAnh365.com)\n' +
      (d.creatorName || 'Mình') + ' vừa đạt ' + (d.creatorScore || 0) + '/' + (d.creatorTotal || 10) + ' câu trong ' + (d.creatorSec || 0) + ' giây!\n' +
      '👉 Dám phá kỷ lục của mình không? Mở link thi ngay (Mã ' + code + '): ' + link;
    copyTextSafe(msg).then(function() {
      var btn = document.getElementById('lta-duel-copy-btn');
      if (btn) {
        btn.textContent = '✅ Đã Copy Link & Lời Mời Gửi Zalo!';
        btn.className = 'lta-btn-3d green';
      }
    });
  };

  function renderDuelModal() {
    var box = document.getElementById('lta-duel-box');
    if (!box) return;
    var u = getCurrentUser();
    var hdr =
      '<div class="lta-mhdr">' +
        '<div>' +
          '<div style="font-size:17px;font-weight:900;color:#4f46e5;">⚔️ Thách Đấu Bạn Bè 1v1 Qua Zalo (10 Câu Tốc Độ)</div>' +
          '<div style="font-size:12px;color:#64748b;font-weight:600;">Sinh mã ngắn 6 ký tự (?duel=XXXXXX) • Thi cùng 10 câu hỏi • Bảng So Sánh Thắng / Thua trực tiếp</div>' +
        '</div>' +
        '<button type="button" class="lta-mclose" onclick="window.ltaCloseDuelModal()">✕</button>' +
      '</div>';

    if (duelState.view === 'lobby') {
      box.innerHTML = hdr +
        (duelState.errMsg ? '<div style="background:#fef2f2;border:1.5px solid #fca5a5;color:#b91c1c;padding:8px 11px;border-radius:10px;font-size:12.6px;font-weight:700;margin-bottom:10px;">' + esc(duelState.errMsg) + '</div>' : '') +
        '<div class="lta-duel-hero">' +
          '<div style="font-size:15.5px;font-weight:900;">🔥 Tạo Trận Thách Đấu Mới (10 Câu Hỏi)</div>' +
          '<div style="font-size:12.5px;opacity:0.92;margin:4px 0 10px;">Hoàn thành 10 câu nhanh nhất → Hệ thống cấp Mã 6 ký tự &amp; Link gửi bạn qua Zalo để so điểm!</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">' +
            [['thcs', '📘 THCS (Lớp 6–9)'], ['thpt', '🏛️ THPT & Tốt Nghiệp'], ['intl', '🌍 IELTS / SAT / TOEIC']].map(function(t) {
              return '<button type="button" class="lta-pill-tab' + (duelState.track === t[0] ? ' is-active' : '') + '" onclick="window.ltaDuelSetTrack(\'' + t[0] + '\')">' + t[1] + '</button>';
            }).join('') +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
            '<input id="lta-duel-player-name" type="text" placeholder="Tên của bạn (VD: Minh 9A1)" value="' + esc(u ? u.displayName : '') + '" style="flex:1;min-width:180px;padding:8px 11px;border-radius:10px;border:2px solid #c4b5fd;font-weight:700;font-size:13px;color:#0f172a;"/>' +
            '<button type="button" id="lta-duel-start-btn" class="lta-btn-3d amber" onclick="window.ltaDuelStartPlay(false)">⚡ Bắt Đầu 10 Câu &amp; Tạo Mã Thách Đấu</button>' +
          '</div>' +
        '</div>' +
        '<div style="background:#f8fafc;border:2px dashed #cbd5e1;border-radius:14px;padding:12px;">' +
          '<div style="font-weight:800;font-size:13.5px;color:#0f172a;margin-bottom:7px;">🔑 Đã có Mã Thách Đấu 6 ký tự từ bạn bè?</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<input id="lta-duel-join-inp" type="text" maxlength="8" placeholder="Nhập mã (VD: KD8392)" style="flex:1;min-width:160px;padding:8px 11px;border-radius:10px;border:2px solid #cbd5e1;font-weight:800;text-transform:uppercase;letter-spacing:1.5px;color:#0f172a;"/>' +
            '<button type="button" id="lta-duel-join-btn" class="lta-btn-3d purple" onclick="window.ltaDuelJoinByInput()">⚔️ Vào Thi Đấu Ngay</button>' +
          '</div>' +
        '</div>';
      return;
    }

    if (duelState.view === 'joined_intro' && duelState.duelObj) {
      var d = duelState.duelObj;
      box.innerHTML = hdr +
        '<div class="lta-duel-hero" style="text-align:center;">' +
          '<div style="font-size:12.5px;font-weight:800;opacity:0.9;">⚔️ LỜI THÁCH ĐẤU TỪ BẠN CÙNG LỚP • MÃ ' + esc(d.code) + '</div>' +
          '<h3 style="margin:6px 0;font-size:20px;">' + esc(d.creatorName) + window.ltaRenderRankPill(d.creatorXp || 0, true) + '</h3>' +
          '<div style="font-size:15px;font-weight:800;color:#fde047;">Kỷ lục cần vượt qua: ' + d.creatorScore + '/' + (d.creatorTotal || 10) + ' câu • ⏱️ ' + d.creatorSec + ' giây</div>' +
          '<div style="font-size:12.5px;margin-top:4px;opacity:0.9;">Chủ đề: ' + esc(d.topic) + ' (Thi trên ĐÚNG 10 câu hỏi đó!)</div>' +
          '<div style="margin-top:12px;display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">' +
            '<input id="lta-duel-player-name" type="text" placeholder="Nhập tên của bạn..." value="' + esc(u ? u.displayName : '') + '" style="min-width:190px;padding:8px 11px;border-radius:10px;border:2px solid #c4b5fd;font-weight:700;color:#0f172a;"/>' +
            '<button type="button" id="lta-duel-accept-btn" class="lta-btn-3d green" onclick="window.ltaDuelStartPlay(true)">🔥 Chấp Nhận &amp; Thi Đấu Ngay!</button>' +
          '</div>' +
        '</div>';
      return;
    }

    if (duelState.view === 'playing') {
      var qCards = duelState.qs.map(function(q, qi) {
        return '<div id="lta-dq-' + qi + '" style="background:#fff;border:1.5px solid #cbd5e1;border-left:4px solid #6366f1;border-radius:12px;padding:10px 12px;margin-bottom:8px;color:#0f172a;">' +
          '<div style="font-weight:800;font-size:13.5px;margin-bottom:7px;">Câu ' + (qi + 1) + '/10: ' + esc(q.q) + '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:6px;">' +
            (q.opts || []).map(function(o, oi) {
              return '<button type="button" class="lta-dopt" onclick="window.ltaDuelPick(' + qi + ',' + oi + ')" style="text-align:left;padding:7px 10px;border-radius:9px;border:2px solid #cbd5e1;background:#fff;color:#0f172a;font-weight:700;font-size:12.6px;cursor:pointer;">' + esc(o) + '</button>';
            }).join('') +
          '</div>' +
        '</div>';
      }).join('');
      box.innerHTML = hdr +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;background:#eef2ff;border:2px solid #818cf8;border-radius:12px;padding:8px 12px;margin-bottom:10px;color:#312e81;">' +
          '<strong style="font-size:13.5px;">' + (duelState.isOpponent ? ('⚔️ Đang đấu với ' + esc(duelState.duelObj.creatorName) + ' (Mã ' + esc(duelState.code) + ')') : '⚡ Hoàn thành 10 câu để tạo Mã Thách Đấu') + '</strong>' +
          '<span id="lta-duel-clock" style="background:#fef3c7;border:2px solid #f59e0b;color:#92400e;padding:4px 10px;border-radius:9px;font-weight:900;">⏱️ 00:00</span>' +
        '</div>' +
        qCards +
        '<div style="margin-top:10px;display:flex;justify-content:flex-end;">' +
          '<button type="button" id="lta-duel-submit-btn" class="lta-btn-3d green" onclick="window.ltaDuelSubmit()">🏁 Nộp Bài &amp; ' + (duelState.isOpponent ? 'So Sánh Thắng / Thua!' : 'Sinh Mã Thách Đấu Gửi Zalo') + '</button>' +
        '</div>';
      return;
    }

    if (duelState.view === 'created' && duelState.duelObj) {
      var c = duelState.duelObj;
      var shortUrl = window.location.origin + window.location.pathname + '?duel=' + c.code;
      box.innerHTML = hdr +
        '<div class="lta-duel-hero" style="text-align:center;">' +
          '<div style="font-size:13px;font-weight:800;color:#bbf7d0;">🎉 ĐÃ TẠO PHÒNG THÁCH ĐẤU 1v1 THÀNH CÔNG!</div>' +
          '<div style="margin:8px 0;"><span class="lta-duel-code" id="lta-duel-code-val">' + esc(c.code) + '</span></div>' +
          '<div style="font-size:14.5px;font-weight:800;">Thành tích của ' + esc(c.creatorName) + ': <span style="color:#fde047;">' + c.creatorScore + '/' + c.creatorTotal + ' câu</span> • ⏱️ ' + c.creatorSec + ' giây</div>' +
          '<div style="margin:10px auto;max-width:560px;background:rgba(15,23,42,0.35);border:1.5px solid rgba(255,255,255,0.28);border-radius:10px;padding:7px 10px;font-size:12.5px;word-break:break-all;" id="lta-duel-link-val">' + esc(shortUrl) + '</div>' +
          '<div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:10px;">' +
            '<button type="button" id="lta-duel-copy-btn" class="lta-btn-3d amber" onclick="window.ltaDuelCopyZalo(\'' + esc(c.code) + '\')">🔗 Copy Link Thách Đấu Gửi Zalo</button>' +
            '<button type="button" id="lta-duel-sim-opp-btn" class="lta-btn-3d blue" onclick="window.openSocialDuelModal({joinCode:\'' + esc(c.code) + '\'})">⚔️ Mở Thử Như Đối Thủ</button>' +
          '</div>' +
        '</div>';
      return;
    }

    if (duelState.view === 'result' && duelState.duelObj) {
      var orig = duelState.duelObj;
      var won = duelState.outcome === 'win', draw = duelState.outcome === 'draw';
      var banner = won ? '🏆 CHÚC MỪNG! BẠN ĐÃ CHIẾN THẮNG THÁCH ĐẤU 1v1! (+25 XP)' : (draw ? '🤝 HÒA NGANG TÀI NGANG SỨC!' : '💪 CHƯA VƯỢT QUA — BẤM TÁI ĐẤU PHỤC THÙ NGAY!');
      box.innerHTML = hdr +
        '<div id="lta-duel-result-banner" style="text-align:center;padding:12px;border-radius:14px;font-size:16px;font-weight:900;background:' + (won ? 'linear-gradient(135deg,#22c55e,#16a34a)' : (draw ? 'linear-gradient(135deg,#0ea5e9,#2563eb)' : 'linear-gradient(135deg,#f97316,#e11d48)')) + ';color:#fff;">' + banner + '</div>' +
        '<div class="lta-duel-vs">' +
          '<div class="lta-duel-side' + (!won && !draw ? ' is-win' : '') + '">' +
            '<div style="font-size:11.5px;font-weight:800;color:#64748b;">NGƯỜI THÁCH ĐẤU</div>' +
            '<div style="font-size:15.5px;font-weight:900;margin:4px 0;">' + esc(orig.creatorName) + window.ltaRenderRankPill(orig.creatorXp || 0, true) + '</div>' +
            '<div style="font-size:24px;font-weight:900;color:#4f46e5;">' + orig.creatorScore + ' / ' + (orig.creatorTotal || 10) + '</div>' +
            '<div style="font-size:12.5px;font-weight:700;color:#475569;">⏱️ ' + orig.creatorSec + ' giây</div>' +
          '</div>' +
          '<div style="font-size:26px;font-weight:900;text-align:center;color:#e11d48;">VS</div>' +
          '<div class="lta-duel-side' + (won ? ' is-win' : '') + '">' +
            '<div style="font-size:11.5px;font-weight:800;color:#64748b;">BẠN (ĐỐI THỦ)</div>' +
            '<div style="font-size:15.5px;font-weight:900;margin:4px 0;">' + esc(duelState.oppName || 'Bạn') + window.ltaRenderRankPill(duelState.oppXp || 0, true) + '</div>' +
            '<div style="font-size:24px;font-weight:900;color:#16a34a;">' + duelState.myScore + ' / ' + duelState.qs.length + '</div>' +
            '<div style="font-size:12.5px;font-weight:700;color:#475569;">⏱️ ' + duelState.mySec + ' giây</div>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:10px;">' +
          '<button type="button" class="lta-btn-3d purple" onclick="window.openSocialDuelModal()">⚔️ Tạo Trận Thách Đấu Mới Gửi Lại</button>' +
          '<button type="button" class="lta-btn-3d blue" onclick="window.ltaCloseDuelModal()">Đóng</button>' +
        '</div>';
    }
  }

  // Auto-open Duel Arena if URL contains ?duel=XXXXXX
  function checkDuelQueryParam() {
    try {
      var sp = new URLSearchParams(window.location.search || '');
      var code = sp.get('duel');
      if (code && /^[A-Za-z0-9]{4,10}$/.test(code.trim())) {
        setTimeout(function() { window.openSocialDuelModal({ joinCode: code.trim().toUpperCase() }); }, 450);
      }
    } catch (e) {}
  }

  // ==================== 7. SMART 15-MINUTE DAILY PLANNER (LOGGED-IN USERS) ====================
  function loadPlanDone() {
    try { return JSON.parse(localStorage.getItem(LS_PLAN_DONE + todayKey()) || '{}'); } catch (e) { return {}; }
  }
  function markPlanStepDone(stepNum) {
    var st = loadPlanDone();
    if (!st['s' + stepNum]) {
      st['s' + stepNum] = true;
      try { localStorage.setItem(LS_PLAN_DONE + todayKey(), JSON.stringify(st)); } catch (e) {}
      renderSmartPlanner();
      if (st.s1 && st.s2 && st.s3) window.ltaFireConfetti('planner_15min_done');
    }
  }
  window.ltaRunPlanStep = function(stepNum) {
    markPlanStepDone(stepNum);
    if (stepNum === 1) {
      var mbCnt = countTotalMistakes();
      if (mbCnt > 0 && typeof window.openMistakeBankModal === 'function') window.openMistakeBankModal();
      else window.openBilingualStoriesModal();
    } else if (stepNum === 2) {
      if (typeof window.switchG6Tab === 'function' && document.querySelector('#g6-tabs-bar [data-tab="speak"]')) {
        window.switchG6Tab('speak');
      } else {
        window.open('luyen-noi-thcs.html', '_self');
      }
    } else {
      window.openSocialDuelModal();
    }
  };

  function countTotalMistakes() {
    var tot = 0;
    try {
      var mb = JSON.parse(localStorage.getItem('edtech_mistake_bank_v1') || '{"qs":[]}');
      tot += (mb.qs || []).length;
    } catch (e) {}
    ['ielts', 'sat', 'vstep', 'toeic'].forEach(function(c) {
      try {
        var b = (c === 'ielts' ? window.ieltsMistakeBank : (window.intlMistakeBanks && window.intlMistakeBanks[c]));
        if (b && typeof b.load === 'function') tot += b.load().length;
      } catch (e) {}
    });
    return tot;
  }

  function renderSmartPlanner() {
    var u = getCurrentUser();
    var host = document.getElementById('lta-smart-planner');
    if (!u) {
      if (host) host.style.display = 'none';
      return;
    }
    var nav = document.getElementById('lta-smart-nav');
    if (!host) {
      host = document.createElement('section');
      host.id = 'lta-smart-planner';
      host.setAttribute('aria-label', 'Kế hoạch học 15 phút hôm nay');
      if (nav && nav.parentNode) nav.parentNode.insertBefore(host, nav.nextSibling);
      else {
        var hero = document.getElementById('edtech-hero-wrap') || document.getElementById('g6-roadmap-box');
        if (hero && hero.parentNode) hero.parentNode.insertBefore(host, hero);
        else return;
      }
    }
    host.style.display = 'block';
    var done = loadPlanDone();
    var doneCnt = (done.s1 ? 1 : 0) + (done.s2 ? 1 : 0) + (done.s3 ? 1 : 0);
    var mbCnt = countTotalMistakes();
    var s1Text = mbCnt > 0 ? ('Ôn ' + Math.min(5, mbCnt) + ' câu Sổ Lỗi Sai') : 'Đọc 1 Truyện Song Ngữ';
    var rankPill = window.ltaRenderRankPill(u.xp, false);

    host.innerHTML =
      '<div class="lta-pl-card">' +
        '<div class="lta-pl-top">' +
          '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:13px;font-weight:900;color:#0369a1;">' +
            '<span>🧭 Gợi Ý Hôm Nay (15 Phút) cho <b>' + esc(u.displayName) + '</b></span>' + rankPill +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:7px;">' +
            '<span style="background:#dcfce7;color:#15803d;border:1px solid #86efac;padding:2px 9px;border-radius:99px;font-size:11.5px;font-weight:900;">' + doneCnt + '/3 bước</span>' +
            '<button type="button" onclick="var b=document.getElementById(\'lta-pl-steps-row\');if(b)b.style.display=(b.style.display===\'none\'?\'grid\':\'none\');" style="background:rgba(255,255,255,0.85);border:1.5px solid #cbd5e1;border-radius:8px;padding:3px 8px;font-size:11.2px;font-weight:800;cursor:pointer;color:#475569;">Thu gọn ▾</button>' +
          '</div>' +
        '</div>' +
        '<div id="lta-pl-steps-row" class="lta-pl-steps">' +
          '<button type="button" class="lta-pl-step' + (done.s1 ? ' is-done' : '') + '" onclick="window.ltaRunPlanStep(1)">' +
            '<span style="display:flex;align-items:center;gap:7px;"><span class="lta-pl-snum">' + (done.s1 ? '✓' : '1') + '</span><span><b style="font-size:12.4px;display:block;">' + s1Text + '</b><small style="color:#64748b;font-size:11px;">⏱️ 5 phút • Vá lỗ hổng</small></span></span>' +
            '<span style="font-size:12px;font-weight:900;color:#0284c7;">Mở →</span>' +
          '</button>' +
          '<button type="button" class="lta-pl-step' + (done.s2 ? ' is-done' : '') + '" onclick="window.ltaRunPlanStep(2)">' +
            '<span style="display:flex;align-items:center;gap:7px;"><span class="lta-pl-snum">' + (done.s2 ? '✓' : '2') + '</span><span><b style="font-size:12.4px;display:block;">Luyện nói 2 câu AI</b><small style="color:#64748b;font-size:11px;">⏱️ 5 phút • Phản xạ phát âm</small></span></span>' +
            '<span style="font-size:12px;font-weight:900;color:#7c3aed;">Nói →</span>' +
          '</button>' +
          '<button type="button" class="lta-pl-step' + (done.s3 ? ' is-done' : '') + '" onclick="window.ltaRunPlanStep(3)">' +
            '<span style="display:flex;align-items:center;gap:7px;"><span class="lta-pl-snum">' + (done.s3 ? '✓' : '3') + '</span><span><b style="font-size:12.4px;display:block;">Mini-test 10 câu / Đấu 1v1</b><small style="color:#64748b;font-size:11px;">⏱️ 5 phút • Săn XP &amp; Thách bạn</small></span></span>' +
            '<span style="font-size:12px;font-weight:900;color:#ea580c;">Thi →</span>' +
          '</button>' +
        '</div>' +
      '</div>';
  }
  window.ltaRefreshSmartPlanner = renderSmartPlanner;

  // ==================== 8. INTEGRATE INTO NAV, EXAM GRADING, DAILY QUESTS & CERTIFICATES ====================
  function injectNavEntries() {
    var menu = document.querySelector('#lta-ng-3 .lta-ng-menu');
    if (!menu || document.getElementById('lta-nav-stories-item')) return;
    var storiesBtn = document.createElement('button');
    storiesBtn.type = 'button';
    storiesBtn.id = 'lta-nav-stories-item';
    storiesBtn.className = 'lta-nm-item';
    storiesBtn.setAttribute('onclick', 'window.openBilingualStoriesModal()');
    storiesBtn.innerHTML =
      '<span class="lta-nm-ico">🎬</span>' +
      '<span class="lta-nm-txt"><span class="lta-nm-title">Truyện &amp; Phim Hài Song Ngữ</span><span class="lta-nm-desc">10 Phim Hài YouTube + 18 Truyện • Bấm từ tra nghĩa</span></span>';

    var duelBtn = document.createElement('button');
    duelBtn.type = 'button';
    duelBtn.id = 'lta-nav-duel-item';
    duelBtn.className = 'lta-nm-item';
    duelBtn.setAttribute('onclick', 'window.openSocialDuelModal()');
    duelBtn.innerHTML =
      '<span class="lta-nm-ico">⚔️</span>' +
      '<span class="lta-nm-txt"><span class="lta-nm-title">Thách Đấu Bạn Bè 1v1</span><span class="lta-nm-desc">Tạo mã 6 ký tự gửi Zalo so điểm 10 câu</span></span>';

    menu.insertBefore(duelBtn, menu.firstChild);
    menu.insertBefore(storiesBtn, menu.firstChild);
  }

  function installGamifyHooks() {
    // 1. Hook gradeG6Node -> Confetti >= 8.0, Daily Quest #1 >= 7.0, inject 1v1 Challenge button!
    if (typeof window.gradeG6Node === 'function' && !window._lta112HookGrade) {
      var origG = window.gradeG6Node;
      window.gradeG6Node = function() {
        var r = origG.apply(this, arguments);
        try {
          var lg = window.curG6LastGrade;
          if (lg) {
            if (Number(lg.sc10) >= 7.0 && typeof window.ltaMarkQuest === 'function') window.ltaMarkQuest('exam', lg.sc10);
            if (Number(lg.sc10) >= 8.0) window.ltaFireConfetti('exam_8plus');
            markPlanStepDone(3);
            var actBar = document.getElementById('g6-post-grade-actions');
            if (actBar && !document.getElementById('btn-duel-after-exam')) {
              var db = document.createElement('button');
              db.type = 'button';
              db.id = 'btn-duel-after-exam';
              db.className = 'lta-btn-3d purple';
              db.textContent = '⚔️ Thách Đấu Bạn Bè 1v1 Qua Zalo';
              db.onclick = function() { window.openSocialDuelModal({ fromLastGrade: true }); };
              actBar.appendChild(db);
            }
          }
        } catch (e) {}
        return r;
      };
      window._lta112HookGrade = true;
    }

    // 2. Hook ltaMarkQuest & ltaClaimChest -> Fire Confetti on completing 3/3 Daily Quests!
    if (typeof window.ltaMarkQuest === 'function' && !window._lta112HookQ) {
      var origQ = window.ltaMarkQuest;
      window.ltaMarkQuest = function() {
        var r = origQ.apply(this, arguments);
        try {
          var st = JSON.parse(localStorage.getItem('lta365_dq_' + todayKey()) || 'null');
          if (st && st.q1 && st.q2 && st.q3 && !window._lta112QuestConfettiFired) {
            window._lta112QuestConfettiFired = true;
            window.ltaFireConfetti('daily_quests_3of3');
          }
        } catch (e) {}
        return r;
      };
      window._lta112HookQ = true;
    }
    if (typeof window.ltaClaimChest === 'function' && !window._lta112HookCh) {
      var origCh = window.ltaClaimChest;
      window.ltaClaimChest = function() {
        var r = origCh.apply(this, arguments);
        window.ltaFireConfetti('daily_chest');
        return r;
      };
      window._lta112HookCh = true;
    }

    // 3. Hook International Mocks (IELTS, SAT, VSTEP, TOEIC) -> Confetti when hitting target Band/Score!
    if (typeof window.ic3GradeMock === 'function' && !window._lta112HookIc3) {
      var origIc3 = window.ic3GradeMock;
      window.ic3GradeMock = function(cert) {
        var r = origIc3.apply(this, arguments);
        try {
          var lg = window.curG6LastGrade;
          if (lg && Number(lg.sc10) >= 6.0) window.ltaFireConfetti('intl_target_' + cert);
        } catch (e) {}
        return r;
      };
      window._lta112HookIc3 = true;
    }
    if (typeof window.ielts3GradeCambridge === 'function' && !window._lta112HookIelts) {
      var origI = window.ielts3GradeCambridge;
      window.ielts3GradeCambridge = function() {
        var r = origI.apply(this, arguments);
        try {
          if (window.ielts3State && window.ielts3State.camResult && Number(window.ielts3State.camResult.overall) >= 6.5) {
            window.ltaFireConfetti('ielts_target_band');
          }
        } catch (e) {}
        return r;
      };
      window._lta112HookIelts = true;
    }

    // 4. Refresh Smart Planner after login/logout
    ['fbAuthLogin', 'fbAuthRegister', 'fbLogout'].forEach(function(fn) {
      if (typeof window[fn] === 'function' && !window['_lta112_' + fn]) {
        var orig = window[fn];
        window[fn] = function() {
          var r = orig.apply(this, arguments);
          setTimeout(renderSmartPlanner, 400);
          setTimeout(renderSmartPlanner, 1200);
          return r;
        };
        window['_lta112_' + fn] = true;
      }
    });
  }

  function boot() {
    injectStyles();
    injectNavEntries();
    renderSmartPlanner();
    installGamifyHooks();
    checkDuelQueryParam();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      setTimeout(boot, 220);
      setTimeout(boot, 900);
    });
  } else {
    setTimeout(boot, 220);
    setTimeout(boot, 900);
  }
})();
