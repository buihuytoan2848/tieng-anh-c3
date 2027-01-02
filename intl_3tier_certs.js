// ============================================================================
// intl_3tier_certs.js (v111)
// Computer-Delivered 3-Tier Multi-Color Pro Suite for Digital SAT, VSTEP, TOEIC:
//   1. Zero-Duplicate Engine: Unique IDs + Per-Account used_ids lock on "Đổi Bài Luyện Mới"
//   2. Split-Screen Reading (VSTEP Reading & TOEIC Part 6-7) + Text Highlighter
//      + Evidence Locator ("Xem Dẫn Chứng Trong Bài") + Pinned Question Palette & Review Flags (🚩)
//      + Answer Eliminator (⊘) across Digital SAT, VSTEP Reading, TOEIC Part 5-7
//   3. VSTEP Virtual Examiner Speaking (Full 3 Parts: P1 -> P2 1m/2m -> P3 Mind Map 1m/3m + WPM)
//      + VSTEP Writing Lab (120w/250w Word Counter + LanguageTool + 1-Tap Purple B2-C1 Upgrader)
//      + TOEIC 4-Accent Listening (US/UK/AU/CA) & Spoiler-Free Dictation Mode
//   4. Branded International Score Prediction Certificates (PNG 1-Tap via html2canvas)
//      + Per-Account Firebase-Synced Mistake Banks (2 consecutive right -> Đã Khắc Phục)
// ============================================================================
(function() {
  'use strict';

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
  function simpleHash(str) {
    var h = 5381, s = String(str || '');
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h) + s.charCodeAt(i);
    return 'm_' + Math.abs(h).toString(36);
  }
  function getCurUid() {
    try { return (localStorage.getItem('fb_cur_username') || '').trim(); } catch (e) { return ''; }
  }
  function getFbDb() {
    return window.FB_CUSTOM_DB || window.FB_DB || null;
  }

  var ICO_WRENCH = '<svg class="ic3-svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>';
  var ICO_GRID = '<svg class="ic3-svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>';
  var ICO_HL = '<svg class="ic3-svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';

  // ==================== SCORE CONVERTERS ====================
  function pctToSat(pct) { return Math.min(800, Math.max(200, Math.round((200 + pct * 600) / 10) * 10)); }
  function satScoreToLvl(sc) { return sc < 600 ? 's500' : (sc < 680 ? 's600' : (sc < 740 ? 's680' : 's740')); }
  function pctToVstep10(pct) { return Math.min(10, Math.max(1.0, Math.round(pct * 20) / 2)); }
  function vstepRank(sc10) {
    if (sc10 >= 8.5) return { code: 'C1', label: 'Đạt Bậc C1 (8.5 – 10)', rec: 'c1', color: '#7c3aed' };
    if (sc10 >= 6.0) return { code: 'B2', label: 'Đạt Bậc B2 (6.0 – 8.0)', rec: 'b2', color: '#059669' };
    if (sc10 >= 4.0) return { code: 'B1', label: 'Đạt Bậc B1 (4.0 – 5.5)', rec: 'b1', color: '#0284c7' };
    return { code: 'A2', label: 'Trình độ A2 (< 4.0) — Cần ôn nền B1', rec: 'b1', color: '#d97706' };
  }
  function pctToToeicHalf(pct) { return Math.min(495, Math.max(5, Math.round((5 + pct * 490) / 5) * 5)); }
  function toeicTotalToLvl(tot) { return tot < 550 ? 't450' : (tot < 700 ? 't600' : (tot < 850 ? 't750' : 't900')); }

  // ==================== PER-ACCOUNT USED_IDS TRACKER (ZERO-DUPLICATE LOCK) ====================
  function makeUsedIdsStore(cert) {
    return {
      key: function() { return 'lta_' + cert + '_used_ids_' + (getCurUid() || 'guest'); },
      load: function() {
        try {
          var raw = JSON.parse(localStorage.getItem(this.key()) || '[]');
          if (Array.isArray(raw)) return raw;
        } catch (e) {}
        return [];
      },
      addMany: function(ids) {
        var cur = new Set(this.load());
        (ids || []).forEach(function(id) { if (id) cur.add(String(id)); });
        var arr = Array.from(cur).slice(-600);
        try { localStorage.setItem(this.key(), JSON.stringify(arr)); } catch (e) {}
        var uid = getCurUid(), db = getFbDb();
        if (uid && db && !window.FB_SESSION_LOCKED) {
          try { db.ref('users/' + uid + '/' + cert + '_used_ids').set(arr).catch(function() {}); } catch (e) {}
        }
        return arr;
      },
      clear: function() {
        try { localStorage.removeItem(this.key()); } catch (e) {}
      }
    };
  }
  window.intlUsedIds = {
    sat: makeUsedIdsStore('sat'),
    vstep: makeUsedIdsStore('vstep'),
    toeic: makeUsedIdsStore('toeic')
  };

  // ==================== PER-CERT & PER-ACCOUNT MISTAKE BANK (Firebase + localStorage) ====================
  function makeMistakeBank(cert) {
    return {
      cert: cert,
      storageKey: function() { return 'lta_' + cert + '_mistakes_' + (getCurUid() || 'guest'); },
      load: function() {
        try {
          var raw = JSON.parse(localStorage.getItem(this.storageKey()) || '[]');
          if (Array.isArray(raw)) return raw;
        } catch (e) {}
        return [];
      },
      save: function(list) {
        var clean = Array.isArray(list) ? list.slice(0, 120) : [];
        try { localStorage.setItem(this.storageKey(), JSON.stringify(clean)); } catch (e) {}
        this.updateBadges(clean.length);
        var uid = getCurUid(), db = getFbDb();
        if (uid && db && !window.FB_SESSION_LOCKED) {
          try {
            db.ref('users/' + uid + '/' + cert + '_mistakes').set({
              items: clean, count: clean.length, updatedAt: Date.now()
            }).catch(function() {});
          } catch (e) {}
        }
        return clean;
      },
      syncFromCloud: function(cb) {
        var self = this, uid = getCurUid(), db = getFbDb();
        if (!uid || !db) {
          self.updateBadges(self.load().length);
          if (typeof cb === 'function') cb(self.load());
          return;
        }
        try {
          db.ref('users/' + uid + '/' + cert + '_mistakes').once('value').then(function(snap) {
            var val = snap && snap.val ? snap.val() : null;
            var remote = (val && Array.isArray(val.items)) ? val.items : [];
            var local = self.load();
            var map = {};
            remote.forEach(function(it) { if (it && it.id) map[it.id] = it; });
            local.forEach(function(it) {
              if (!it || !it.id) return;
              if (!map[it.id] || (it.updatedAt || 0) >= (map[it.id].updatedAt || 0)) map[it.id] = it;
            });
            var merged = Object.keys(map).map(function(k) { return map[k]; })
              .filter(function(it) { return (it.streak || 0) < 2; })
              .sort(function(a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
            try { localStorage.setItem(self.storageKey(), JSON.stringify(merged)); } catch (e) {}
            self.updateBadges(merged.length);
            if (typeof cb === 'function') cb(merged);
          }).catch(function() { self.updateBadges(self.load().length); if (typeof cb === 'function') cb(self.load()); });
        } catch (e) { self.updateBadges(self.load().length); }
      },
      recordQuestion: function(qObj) {
        if (!qObj || !qObj.q) return;
        var id = qObj.id || simpleHash(cert + '|' + qObj.q);
        var list = this.load();
        var idx = list.findIndex(function(x) { return x.id === id; });
        var tag = qObj.domain || (qObj.part ? qObj.part.toUpperCase() : '') || qObj.sec || cert.toUpperCase();
        var entry = {
          id: id, tag: tag, q: qObj.q,
          passage: qObj.passage || '', audioScript: qObj.audioScript || '',
          opts: Array.isArray(qObj.opts) ? qObj.opts.slice() : [],
          ans: (typeof qObj.ans === 'number') ? qObj.ans : 0,
          exp: qObj.exp || '',
          streak: 0,
          wrongCount: idx >= 0 ? ((list[idx].wrongCount || 1) + 1) : 1,
          updatedAt: Date.now()
        };
        if (idx >= 0) list[idx] = entry; else list.unshift(entry);
        this.save(list);
      },
      recordDrill: function(id, isCorrect) {
        var list = this.load();
        var idx = list.findIndex(function(x) { return x.id === id; });
        if (idx < 0) return { resolved: false, streak: 0, remaining: list.length };
        if (isCorrect) {
          list[idx].streak = (list[idx].streak || 0) + 1;
          list[idx].updatedAt = Date.now();
          if (list[idx].streak >= 2) {
            list.splice(idx, 1);
            this.save(list);
            return { resolved: true, streak: 2, remaining: list.length };
          }
          this.save(list);
          return { resolved: false, streak: list[idx].streak, remaining: list.length };
        }
        list[idx].streak = 0;
        list[idx].wrongCount = (list[idx].wrongCount || 1) + 1;
        list[idx].updatedAt = Date.now();
        this.save(list);
        return { resolved: false, streak: 0, remaining: list.length };
      },
      updateBadges: function(cnt) {
        document.querySelectorAll('.ic3-mb-badge-' + cert).forEach(function(el) { el.textContent = String(cnt); });
      }
    };
  }

  window.intlMistakeBanks = {
    sat: makeMistakeBank('sat'),
    vstep: makeMistakeBank('vstep'),
    toeic: makeMistakeBank('toeic')
  };

  // ==================== STATE ====================
  function loadDiag(cert) {
    try { return JSON.parse(localStorage.getItem('lta_' + cert + '_diag_' + (getCurUid() || 'guest')) || 'null'); } catch (e) { return null; }
  }
  function saveDiag(cert, obj) {
    try { localStorage.setItem('lta_' + cert + '_diag_' + (getCurUid() || 'guest'), JSON.stringify(obj)); } catch (e) {}
  }

  function initCertState(cert, defaultLvl, defaultSub, plSec, mockSec) {
    var d = loadDiag(cert);
    return {
      activePane: 'tier2',
      plActive: false, plSecLeft: plSec, plTimerId: null, plAns: {}, plSpkScores: {}, plGraded: false, plResult: d,
      recommendedLvl: (d && d.recommendedLvl) ? d.recommendedLvl : '',
      activeLvl: (d && d.recommendedLvl) ? d.recommendedLvl : defaultLvl,
      activeSkill: defaultSub,
      subIdx: 0,
      passageIdx: 0,
      toeicLMode: 'mcq', // mcq | dictation
      vstepSpkMode: 'practice', // practice | examiner
      // VSTEP Virtual Examiner State (Full 3 Parts: P1 -> P2 1m/2m -> P3 Mind Map 1m/3m)
      vsExStage: 1, vsExPhase: 'prep', vsExSecLeft: 60, vsExTimerId: null,
      vsExMetrics: { words: 0, wpm: 0, fillers: 0, fillerList: [], pronPct: 0 },
      vsExAudioUrl: null, vsExRecorder: null, vsExRecStart: 0,
      t2Ans: {}, t2Graded: false, t2CustomQs: null, t2CustomNote: '',
      t3Tool: '', mockIdx: 0, satMod: 1, mockAns: {}, mockGraded: false, mockSecLeft: mockSec, mockTimerId: null, mockResult: null,
      infMode: 'all', infSeed: 1, infQs: [], infAns: {}, infGraded: false,
      elimMap: {},
      flags: {}, // prefix -> { qi: true }
      mbToast: '', mbDrillState: {}
    };
  }

  window.ic3State = {
    sat:   initCertState('sat',   's500', 'craft',     1080, 3840),
    vstep: initCertState('vstep', 'b1',   'listening', 1200, 3600),
    toeic: initCertState('toeic', 't450', 'p1',        1200, 4500)
  };

  function stopAllCertTimers() {
    ['sat', 'vstep', 'toeic'].forEach(function(c) {
      var st = window.ic3State[c];
      if (st.plTimerId) { clearInterval(st.plTimerId); st.plTimerId = null; }
      if (st.mockTimerId) { clearInterval(st.mockTimerId); st.mockTimerId = null; }
      if (st.vsExTimerId) { clearInterval(st.vsExTimerId); st.vsExTimerId = null; }
    });
  }

  function getMaster(cert) {
    if (cert === 'sat') return window.SAT_MASTER || null;
    if (cert === 'vstep') return window.VSTEP_MASTER || null;
    if (cert === 'toeic') return window.TOEIC_MASTER || null;
    return null;
  }

  // ==================== STYLES ====================
  function injectStyles() {
    if (document.getElementById('lta-ic3-css')) return;
    var st = document.createElement('style');
    st.id = 'lta-ic3-css';
    st.textContent = [
      '#ic3-root { display:flex; flex-direction:column; gap:14px; font-family:"Lexend","Plus Jakarta Sans",sans-serif; }',
      '.ic3-svg { display:inline-block; vertical-align:-2px; margin-right:4px; flex-shrink:0; }',
      '.ic3-tier { border-radius:16px; padding:13px 14px; position:relative; box-sizing:border-box; }',
      '#ic3-tier1-wrap { background:linear-gradient(135deg,#f8fbff 0%,#eff6ff 100%); border:1.5px solid #bfdbfe; border-bottom:2.5px solid #93c5fd; box-shadow:0 4px 14px rgba(37,99,235,0.06); }',
      '#ic3-tier2-wrap { background:linear-gradient(135deg,#ffffff 0%,#f8fafc 100%); border:1.5px solid #e2e8f0; border-bottom:2.5px solid #cbd5e1; box-shadow:0 4px 14px rgba(15,23,42,0.05); }',
      '#ic3-tier3-wrap { background:linear-gradient(135deg,#faf8ff 0%,#f3f0ff 100%); border:1.5px solid #ddd6fe; border-bottom:2.5px solid #c4b5fd; box-shadow:0 4px 14px rgba(109,40,217,0.06); }',
      '#ic3-detail-workspace { border-radius:16px; padding:14px 15px; background:#ffffff; border:1.5px solid #e2e8f0; border-top:3px solid #2563eb; border-bottom:2.5px solid #cbd5e1; box-shadow:0 6px 18px rgba(15,23,42,0.05); box-sizing:border-box; }',
      '#ic3-detail-workspace[data-accent="emerald"] { border-top-color:#059669; }',
      '#ic3-detail-workspace[data-accent="purple"]  { border-top-color:#7c3aed; }',
      '#ic3-detail-workspace[data-accent="amber"]   { border-top-color:#d97706; }',
      '#ic3-detail-workspace[data-accent="rose"]    { border-top-color:#e11d48; }',
      '.ic3-head { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px; }',
      '.ic3-title { font-family:"Plus Jakarta Sans",sans-serif; font-weight:800; font-size:15.5px; color:#0f172a; line-height:1.3; }',
      '.ic3-sub { font-size:12.2px; color:#475569; font-weight:600; margin-top:2px; }',
      '.ic3-cta { position:relative; overflow:hidden; display:inline-flex; align-items:center; justify-content:center; gap:6px; padding:10px 16px; border-radius:12px; border:none; border-bottom:4px solid #0369a1; background:linear-gradient(135deg,#0ea5e9,#2563eb); color:#fff; font-family:"Plus Jakarta Sans",sans-serif; font-weight:800; font-size:13.2px; cursor:pointer; box-shadow:0 5px 15px rgba(37,99,235,0.28); white-space:nowrap; }',
      '.ic3-cta.is-green { background:linear-gradient(135deg,#10b981,#059669); border-bottom-color:#065f46; }',
      '.ic3-cta.is-amber { background:linear-gradient(135deg,#f59e0b,#d97706); border-bottom-color:#92400e; }',
      '.ic3-cta.is-purple { background:linear-gradient(135deg,#8b5cf6,#7c3aed); border-bottom-color:#5b21b6; }',
      '@keyframes ic3Shim { 0%{transform:translateX(-140%) skewX(-22deg);} 55%,100%{transform:translateX(260%) skewX(-22deg);} }',
      '#ic3-pl-start-btn::after { content:""; position:absolute; top:0; left:0; width:46%; height:100%; background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,0.45),rgba(255,255,255,0)); animation:ic3Shim 2.6s ease-in-out infinite; pointer-events:none; }',
      '.ic3-lvl-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; margin-bottom:10px; }',
      '.ic3-lvl-grid.cols-3 { grid-template-columns:repeat(3,minmax(0,1fr)); }',
      '.ic3-lcard { position:relative; overflow:hidden; display:flex; flex-direction:column; align-items:flex-start; justify-content:flex-start; text-align:left; gap:5px; padding:10px 12px; border-radius:12px; border:1.5px solid #e2e8f0; border-bottom:2px solid #cbd5e1; background:#ffffff; color:#0f172a; cursor:pointer; font-family:"Plus Jakarta Sans",sans-serif; box-shadow:0 2px 6px rgba(15,23,42,0.04); transition:transform .13s, box-shadow .18s, border-color .18s, background .18s; }',
      '.ic3-lcard:hover:not(.is-active) { transform:translateY(-1px); background:#f8fafc; border-color:#93c5fd; border-bottom-color:#60a5fa; box-shadow:0 5px 12px rgba(37,99,235,0.08); }',
      '.ic3-lhead { display:flex; align-items:center; gap:6px; width:100%; min-width:0; }',
      '.ic3-lico { font-size:19px; width:22px; height:22px; display:inline-flex; align-items:center; justify-content:center; flex-shrink:0; line-height:1; }',
      '.ic3-lname { font-family:"Plus Jakarta Sans",sans-serif; font-weight:800; font-size:14px; line-height:1.2; color:#0f172a; white-space:nowrap; }',
      '.ic3-lsub { font-size:11.5px; color:#475569; font-weight:600; line-height:1.35; display:block; width:100%; }',
      '.ic3-lcard.is-active { background:linear-gradient(135deg,#2563eb 0%,#1d4ed8 100%) !important; border:1.5px solid #1d4ed8 !important; border-bottom:2px solid #1e40af !important; color:#ffffff !important; box-shadow:0 6px 16px rgba(37,99,235,0.28) !important; transform:translateY(-1px); }',
      '.ic3-lcard.is-active .ic3-lname { color:#ffffff !important; }',
      '.ic3-lcard.is-active .ic3-lsub { color:rgba(255,255,255,0.92) !important; }',
      '@keyframes ic3Glow { 0%,100%{box-shadow:0 0 0 0 rgba(245,158,11,0.45),0 4px 12px rgba(245,158,11,0.20);} 50%{box-shadow:0 0 0 4px rgba(245,158,11,0.16),0 6px 18px rgba(245,158,11,0.32);} }',
      '.ic3-lcard.is-rec:not(.is-active) { border:1.5px solid #f59e0b !important; border-bottom:2.5px solid #d97706 !important; background:#fffbeb !important; animation:ic3Glow 2.2s ease-in-out infinite; }',
      '.ic3-rec-pill { position:absolute; top:3px; right:5px; background:linear-gradient(90deg,#f59e0b,#ea580c); color:#fff; font-size:8.5px; font-weight:800; padding:1px 5px; border-radius:99px; white-space:nowrap; z-index:2; }',
      '.ic3-tabs { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:7px; margin:8px 0 0; }',
      '.ic3-tabs.cols-7 { grid-template-columns:repeat(7,minmax(0,1fr)); }',
      '.ic3-tab { display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:2px; padding:8px 6px; border-radius:11px; border:1.5px solid #e2e8f0; border-bottom:2px solid #cbd5e1; background:#ffffff; color:#1e293b; font-family:"Plus Jakarta Sans",sans-serif; font-weight:800; font-size:12.4px; cursor:pointer; box-shadow:0 1px 4px rgba(15,23,42,0.04); transition:transform .13s, box-shadow .16s, border-color .16s; }',
      '.ic3-tab:hover:not(.is-active) { transform:translateY(-1px); background:#f8fafc; border-color:#93c5fd; border-bottom-color:#60a5fa; }',
      '.ic3-tab.is-active { background:linear-gradient(135deg,#2563eb,#1d4ed8) !important; border:1.5px solid #1d4ed8 !important; border-bottom:2px solid #1e40af !important; color:#ffffff !important; box-shadow:0 5px 14px rgba(37,99,235,0.28) !important; }',
      '.ic3-tab small { font-size:10.6px; font-weight:600; color:#64748b; line-height:1.25; }',
      '.ic3-tab.is-active small { color:rgba(255,255,255,0.90) !important; }',
      '.ic3-t3-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:9px; }',
      '.ic3-tcard { display:flex; flex-direction:column; align-items:flex-start; gap:5px; padding:11px 12px; border-radius:13px; border:1.5px solid #e2e8f0; border-bottom:2px solid #cbd5e1; background:#ffffff; color:#0f172a; text-align:left; cursor:pointer; box-shadow:0 2px 6px rgba(15,23,42,0.04); transition:transform .13s, box-shadow .16s, border-color .16s; }',
      '.ic3-tcard:hover { transform:translateY(-1px); box-shadow:0 6px 14px rgba(15,23,42,0.08); }',
      '.ic3-tcard.c-mk  { background:#f8fbff; border-color:#bfdbfe; border-bottom-color:#93c5fd; }',
      '.ic3-tcard.c-inf { background:#fffaf5; border-color:#fed7aa; border-bottom-color:#fdba74; }',
      '.ic3-tcard.c-trp { background:#fefdf5; border-color:#fde68a; border-bottom-color:#fcd34d; }',
      '.ic3-tcard.c-mb  { background:#fff8f9; border-color:#fecdd3; border-bottom-color:#fda4af; }',
      '.ic3-tcard.is-active { background:linear-gradient(135deg,#eff6ff,#dbeafe); border-color:#2563eb; border-bottom-color:#1d4ed8; box-shadow:0 0 0 2.5px rgba(37,99,235,0.18), 0 6px 14px rgba(37,99,235,0.12); transform:translateY(-1px); }',
      '.ic3-thead { display:flex; align-items:flex-start; gap:7px; width:100%; }',
      '.ic3-tico { font-size:19px; line-height:1.15; flex-shrink:0; }',
      '.ic3-ttitle { font-family:"Plus Jakarta Sans",sans-serif; font-weight:800; font-size:12.8px; color:#0f172a; line-height:1.28; }',
      '.ic3-mb-pill { display:inline-flex; align-items:center; justify-content:center; min-width:22px; height:22px; padding:0 6px; border-radius:99px; background:#e11d48; color:#fff; font-size:11.5px; font-weight:900; margin-left:4px; }',
      /* Eliminator & Flagging & Palette */
      '.ic3-opt-row { display:flex; align-items:stretch; gap:5px; }',
      '.ic3-opt-row .g6-opt-btn { flex:1; }',
      '.ic3-opt-row.is-elim .g6-opt-btn { opacity:0.42; text-decoration:line-through; background:#f1f5f9 !important; }',
      '.ic3-elim-btn { flex-shrink:0; width:36px; border-radius:10px; border:1.5px solid #cbd5e1; background:#f8fafc; color:#64748b; font-weight:900; font-size:14px; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; }',
      '.ic3-opt-row.is-elim .ic3-elim-btn { background:#fee2e2; border-color:#f87171; color:#b91c1c; }',
      '.ic3-flag-btn { float:right; padding:3px 8px; border-radius:99px; border:1.5px solid #cbd5e1; background:#fff; color:#475569; font-size:11px; font-weight:800; cursor:pointer; margin-left:6px; }',
      '.ic3-flag-btn.is-flagged { background:#ffedd5; border-color:#f97316; color:#c2410c; }',
      '.ic3-palette { position:sticky; bottom:0; z-index:30; margin-top:10px; padding:8px 11px; border-radius:13px; background:rgba(255,255,255,0.96); backdrop-filter:blur(6px); border:2px solid #0ea5e9; border-bottom:4px solid #0369a1; display:flex; flex-wrap:wrap; align-items:center; gap:5px; box-shadow:0 -4px 16px rgba(15,23,42,0.1); }',
      '.ic3-pnum { min-width:30px; height:30px; padding:0 6px; border-radius:8px; border:2px solid #cbd5e1; background:#fff; color:#334155; font-family:"Plus Jakarta Sans",sans-serif; font-weight:800; font-size:11.8px; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:2px; }',
      '.ic3-pnum.is-ans { background:#16a34a; border-color:#15803d; color:#fff; }',
      '.ic3-pnum.is-flagged { border:2.5px solid #f97316 !important; box-shadow:0 0 0 2px rgba(249,115,22,0.28); }',
      '.ic3-shuffle-bar { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; padding:8px 10px; background:#f0f9ff; border:1.5px solid #bae6fd; border-radius:12px; margin-bottom:10px; }',
      '.ic3-shuffle-btn { display:inline-flex; align-items:center; gap:5px; padding:6px 12px; border-radius:10px; border:none; border-bottom:3.5px solid #c2410c; background:linear-gradient(135deg,#f97316,#ea580c); color:#fff; font-family:"Plus Jakarta Sans",sans-serif; font-weight:800; font-size:12px; cursor:pointer; white-space:nowrap; }',
      '.ic3-diag-box { background:linear-gradient(135deg,#f0f9ff,#ecfdf5); border:2px solid #0ea5e9; border-radius:14px; padding:12px; margin-top:10px; }',
      '.ic3-diag-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; margin:9px 0; }',
      '.ic3-diag-stat { background:#fff; border:1.5px solid #bae6fd; border-radius:11px; padding:8px; text-align:center; }',
      /* Clean Dark Mode */
      'body.edtech-dark #ic3-tier1-wrap { background:#0f172a; border-color:#334155; border-bottom-color:#1e3a8a; box-shadow:none; }',
      'body.edtech-dark #ic3-tier2-wrap { background:#0f172a; border-color:#334155; border-bottom-color:#475569; box-shadow:none; }',
      'body.edtech-dark #ic3-tier3-wrap { background:#0f172a; border-color:#334155; border-bottom-color:#4c1d95; box-shadow:none; }',
      'body.edtech-dark #ic3-detail-workspace { background:#0f172a; border-color:#334155; color:#f1f5f9; box-shadow:none; }',
      'body.edtech-dark .ic3-title, body.edtech-dark .ic3-ws-h, body.edtech-dark .ic3-ttitle { color:#f8fafc !important; }',
      'body.edtech-dark .ic3-sub, body.edtech-dark .ic3-lsub { color:#94a3b8; }',
      'body.edtech-dark .ic3-lcard:not(.is-active), body.edtech-dark .ic3-tab:not(.is-active), body.edtech-dark .ic3-diag-stat, body.edtech-dark .ic3-shuffle-bar { background:#1e293b; border-color:#334155; border-bottom-color:#475569; color:#f1f5f9; }',
      'body.edtech-dark .ic3-lcard:not(.is-active) .ic3-lname { color:#f8fafc; }',
      'body.edtech-dark .ic3-tab:not(.is-active) small { color:#94a3b8; }',
      'body.edtech-dark .ic3-tcard:not(.is-active) { background:#1e293b !important; border-color:#334155 !important; border-bottom-color:#475569 !important; color:#f1f5f9 !important; }',
      'body.edtech-dark .ic3-tcard.is-active { background:#1e3a8a !important; border-color:#3b82f6 !important; color:#ffffff !important; }',
      'body.edtech-dark .ic3-tcard.is-active .ic3-lsub { color:#dbeafe !important; }',
      'body.edtech-dark .ic3-palette { background:rgba(15,23,42,0.96); border-color:#38bdf8; }',
      'body.edtech-dark .ic3-goal-strip { background:#1e293b !important; border-color:#334155 !important; color:#cbd5e1 !important; }',
      '@media (max-width:960px) { .ic3-lvl-grid, .ic3-t3-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } .ic3-tabs.cols-7 { grid-template-columns:repeat(4,minmax(0,1fr)); } }',
      '@media (max-width:640px) { .ic3-tier, #ic3-detail-workspace { padding:11px 10px; } .ic3-lvl-grid, .ic3-lvl-grid.cols-3 { grid-template-columns:repeat(2,minmax(0,1fr)); gap:7px; } .ic3-lvl-grid.cols-3 .ic3-lcard:last-child { grid-column:1 / -1; } .ic3-tabs { grid-template-columns:repeat(2,minmax(0,1fr)); } .ic3-tabs.cols-7 { grid-template-columns:repeat(3,minmax(0,1fr)); } .ic3-t3-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:7px; } .ic3-diag-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } .ic3-cta { width:100%; } }'
    ].join('\n');
    document.head.appendChild(st);
  }

  // ==================== SHARED AUDIO, HIGHLIGHTER, EVIDENCE, PALETTE & ELIMINATOR ====================
  function renderAudioBox(key, title, script, unlocked) {
    window._g6AudioMap = window._g6AudioMap || {};
    window._g6AudioMap[key] = script || '';
    var tsId = 'ic3_ts_' + key;
    return '<div class="g6-audio-box" data-aud-key="' + esc(key) + '" style="margin-bottom:9px;">' +
      '<div class="g6-audio-head"><span>🎧 ' + esc(title) + '<span class="g6-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></span></div>' +
      '<div class="g6-audio-btns">' +
        '<button type="button" class="g6-aud-btn g6-aud-play-btn" onclick="window.playG6AudioByKey(\'' + esc(key) + '\',0.92)">▶️ Nghe Bài Nghe</button>' +
        '<button type="button" class="g6-aud-btn g6-aud-slow-btn" onclick="window.playG6AudioByKey(\'' + esc(key) + '\',0.75)">🐢 Nghe Chậm (0.75x)</button>' +
        '<button type="button" class="g6-aud-btn g6-aud-stop-btn" onclick="window.stopG6Audio()">⏹️ Dừng Nghe</button>' +
        '<button type="button" class="g6-aud-btn g6-ts-btn ' + (unlocked ? 'is-unlocked' : 'is-locked') + '" onclick="var e=document.getElementById(\'' + tsId + '\');if(e)e.style.display=(e.style.display===\'block\'?\'none\':\'block\');"' + (unlocked ? '' : ' disabled') + '>' + (unlocked ? '📖 Xem Tapescript' : '🔒 Tapescript (Nộp bài để mở)') + '</button>' +
      '</div>' +
      '<div id="' + tsId + '" class="g6-ts-box"><b>📖 Tapescript:</b> ' + esc(script) + '</div>' +
    '</div>';
  }

  window.ic3ToggleElim = function(cert, key) {
    var st = window.ic3State[cert];
    if (!st) return;
    st.elimMap[key] = !st.elimMap[key];
    var row = document.getElementById('ic3_row_' + key);
    if (row) row.classList.toggle('is-elim', !!st.elimMap[key]);
  };

  window.ic3ToggleFlag = function(cert, prefix, qi) {
    var st = window.ic3State[cert];
    if (!st) return;
    if (!st.flags[prefix]) st.flags[prefix] = {};
    st.flags[prefix][qi] = !st.flags[prefix][qi];
    var isFl = !!st.flags[prefix][qi];
    var b = document.getElementById(prefix + '_fl_' + qi);
    if (b) { b.classList.toggle('is-flagged', isFl); b.textContent = isFl ? '🚩 Đã gắm cờ' : '🚩 Xem lại'; }
    var p = document.getElementById(prefix + '_pn_' + qi);
    if (p) { p.classList.toggle('is-flagged', isFl); p.innerHTML = (qi + 1) + (isFl ? '🚩' : ''); }
  };

  window.ic3MarkPalAns = function(prefix, qi) {
    var p = document.getElementById(prefix + '_pn_' + qi);
    if (p) p.classList.add('is-ans');
  };

  window.ic3JumpQ = function(prefix, qi) {
    var el = document.getElementById(prefix + '_q_' + qi);
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  window.ic3LocateInlineEvidence = function(passId, quoteText) {
    if (!quoteText) return;
    var box = document.getElementById(passId);
    if (!box) return;
    box.querySelectorAll('mark.icd-ev-flash').forEach(function(m) { m.outerHTML = m.innerHTML; });
    var raw = box.innerHTML;
    var cleanQ = esc(quoteText).trim();
    var target = raw.indexOf(cleanQ) !== -1 ? cleanQ : cleanQ.slice(0, 50);
    var idx = raw.indexOf(target);
    if (idx !== -1) {
      box.innerHTML = raw.slice(0, idx) + '<mark class="icd-ev-flash" id="' + passId + '_ev">' + raw.slice(idx, idx + target.length) + '</mark>' + raw.slice(idx + target.length);
      var mk = document.getElementById(passId + '_ev');
      if (mk && mk.scrollIntoView) mk.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  function renderPaletteBar(cert, prefix, qs, ansMap, startIdx) {
    var st = window.ic3State[cert], flMap = (st && st.flags[prefix]) || {}, off = startIdx || 0;
    return '<div class="ic3-palette" id="' + prefix + '_palette">' +
      '<span style="font-size:11.6px;font-weight:900;color:#0369a1;display:inline-flex;align-items:center;">' + ICO_GRID + 'Bảng Câu Hỏi (' + (off + 1) + '–' + (off + (qs || []).length) + '):</span>' +
      (qs || []).map(function(q, i) {
        var qi = off + i, isA = ansMap[qi] !== undefined, isF = !!flMap[qi];
        return '<button type="button" id="' + prefix + '_pn_' + qi + '" class="ic3-pnum' + (isA ? ' is-ans' : '') + (isF ? ' is-flagged' : '') + '" onclick="window.ic3JumpQ(\'' + prefix + '\',' + qi + ')">' + (qi + 1) + (isF ? '🚩' : '') + '</button>';
      }).join('') +
      '<span style="margin-left:auto;font-size:11px;font-weight:700;color:#64748b;"><span class="icd-dot-ok"></span>Đã làm • <span class="icd-dot-fl"></span>🚩 Xem lại</span>' +
    '</div>';
  }

  function renderMcqList(cert, qs, ansMap, graded, pickFn, prefix, enableElim, startIdx, withPalette) {
    if (typeof window.icdEnsureHighlighter === 'function') window.icdEnsureHighlighter();
    var lastPass = '', lastPassId = '', lastAud = '', audN = 0, passN = 0, offset = startIdx || 0;
    var st = window.ic3State[cert];
    var elimMap = (st && st.elimMap) || {};
    var flMap = (st && st.flags[prefix]) || {};

    var cards = (qs || []).map(function(q, localIdx) {
      var qi = offset + localIdx;
      var audHtml = '';
      if (q.audioScript && q.audioScript !== lastAud) {
        lastAud = q.audioScript; audN++;
        audHtml = renderAudioBox(prefix + '_a_' + audN, cert.toUpperCase() + ' Listening Audio #' + audN, q.audioScript, graded);
      }
      var passHtml = '';
      if (q.passage && q.passage !== lastPass) {
        lastPass = q.passage; passN++;
        lastPassId = prefix + '_p_' + passN;
        passHtml = '<div class="g6-passage-box" style="background:#fffef7;border:1.5px solid #fcd34d;border-left:4px solid #f59e0b;border-radius:10px;padding:10px 12px;margin:7px 0 9px;font-size:13.5px;line-height:1.68;color:#1e293b;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;font-size:11px;font-weight:800;color:#b45309;"><span>📖 Đoạn văn ngữ liệu</span><span style="display:inline-flex;align-items:center;">' + ICO_HL + 'Bôi đen chữ để tô vàng</span></div>' +
          '<div id="' + lastPassId + '" class="icd-passage-body">' + esc(q.passage).replace(/\n/g, '<br/>') + '</div>' +
        '</div>';
      }
      var picked = ansMap[qi];
      var isFl = !!flMap[qi];
      var badgeTxt = q.domain || (q.part ? q.part.toUpperCase() : '') || '';
      var badge = badgeTxt ? '<span style="display:inline-block;background:#e0f2fe;color:#0369a1;padding:1px 7px;border-radius:99px;font-size:10.6px;font-weight:800;margin-right:6px;">' + esc(badgeTxt) + '</span>' : '';
      var evQuote = q.evidence_quote || '';
      var safeEv = evQuote.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ');
      var optsHtml = (q.opts || []).map(function(o, oi) {
        var cls = 'g6-opt-btn';
        if (graded) {
          if (oi === q.ans) cls += ' is-ok';
          else if (picked === oi) cls += ' is-bad';
        } else if (picked === oi) cls += ' is-sel';
        var inner = (typeof window._formatG6OptHtml === 'function') ? window._formatG6OptHtml(o, oi) : esc(o);
        var btn = '<button type="button" class="' + cls + '" onclick="window.' + pickFn + '(\'' + cert + '\',' + qi + ',' + oi + ');window.ic3MarkPalAns(\'' + prefix + '\',' + qi + ');">' + inner + '</button>';
        if (!enableElim) return btn;
        var ek = prefix + '_' + qi + '_' + oi;
        return '<div id="ic3_row_' + ek + '" class="ic3-opt-row' + (elimMap[ek] ? ' is-elim' : '') + '">' + btn +
          '<button type="button" class="ic3-elim-btn" title="Gạch loại trừ phương án sai (Eliminator)" onclick="window.ic3ToggleElim(\'' + cert + '\',\'' + ek + '\')">⊘</button></div>';
      }).join('');
      return audHtml + passHtml +
        '<div class="g6-qcard-item" id="' + prefix + '_q_' + qi + '">' +
          '<button type="button" id="' + prefix + '_fl_' + qi + '" class="ic3-flag-btn' + (isFl ? ' is-flagged' : '') + '" onclick="window.ic3ToggleFlag(\'' + cert + '\',\'' + prefix + '\',' + qi + ')">' + (isFl ? '🚩 Đã gắm cờ' : '🚩 Xem lại') + '</button>' +
          '<div class="g6-qstem-txt">' + badge + 'Câu ' + (qi + 1) + ': ' + esc(q.q) + '</div>' +
          '<div class="g6-opt-grid"' + (enableElim ? ' style="grid-template-columns:1fr;"' : '') + '>' + optsHtml + '</div>' +
          (graded ? (
            '<div style="margin-top:8px;padding:8px 10px;background:#dcfce7;border-left:4px solid #22c55e;border-radius:8px;font-size:12.4px;color:#14532d;font-weight:600;line-height:1.55;">' +
              '💡 ' + esc(q.exp || '') +
              (evQuote && lastPassId ? ('<div><button type="button" class="icd-ev-btn" onclick="window.ic3LocateInlineEvidence(\'' + lastPassId + '\',\'' + safeEv + '\')">🔍 Xem Dẫn Chứng Trong Bài</button></div>') : '') +
            '</div>'
          ) : '') +
        '</div>';
    }).join('');
    return cards + (withPalette ? renderPaletteBar(cert, prefix, qs, ansMap, offset) : '');
  }

  // Group reading questions by passage for Split-Screen (VSTEP Reading & TOEIC Part 6-7)
  function groupByPassage(qs) {
    var groups = [], map = {};
    (qs || []).forEach(function(q) {
      var key = (q.passage || '').trim();
      if (!key) key = '__NO_PASS__';
      if (!map[key]) { map[key] = { passage: q.passage || '', qs: [] }; groups.push(map[key]); }
      map[key].qs.push(q);
    });
    return groups;
  }

  // ==================== ZERO-DUPLICATE SMART SHUFFLER (USED_IDS LOCK) ====================
  window.ic3SmartNextDrill = function(cert) {
    var st = window.ic3State[cert], m = getMaster(cert);
    if (!st || !m || !m.tier_data) return;
    var bank = (m.tier_data.level_banks || {})[st.activeLvl] || {};
    var fullPool = bank[st.activeSkill] || [];
    if (!fullPool.length) return;
    var used = new Set(window.intlUsedIds[cert].load());
    var fresh = fullPool.filter(function(q) { return !used.has(q.id); });
    st.t2Ans = {}; st.t2Graded = false; st.passageIdx = 0;
    if (fresh.length) {
      st.t2CustomQs = shuf(fresh);
      st.t2CustomNote = '🔒 Đã khóa ' + (fullPool.length - fresh.length) + ' câu đã làm — Đang hiển thị ' + fresh.length + ' câu MỚI 100% (chưa từng gặp)!';
    } else {
      // Every question in this bucket was completed — offer full reshuffle
      st.t2CustomQs = shuf(fullPool);
      st.t2CustomNote = '🎉 Em đã chinh phục 100% (' + fullPool.length + '/' + fullPool.length + ' câu) mục này! Đã xáo trộn lại toàn bộ để ôn củng cố.';
    }
    window._renderIntl3Certs();
  };

  window.ic3ResetUsedHistory = function(cert) {
    window.intlUsedIds[cert].clear();
    var st = window.ic3State[cert];
    if (st) { st.t2CustomQs = null; st.t2CustomNote = '↺ Đã mở lại toàn bộ kho câu hỏi ' + cert.toUpperCase() + '.'; }
    window._renderIntl3Certs();
  };

  // ==================== VSTEP VIRTUAL EXAMINER SPEAKING (P1 -> P2 1m/2m -> P3 MIND MAP 1m/3m + WPM) ====================
  function analyzeWpm(transcript, durSec, refTxt) {
    var words = String(transcript || '').trim().match(/[A-Za-z0-9']+/g) || [];
    var dur = Math.max(4, Number(durSec) || 12);
    var wpm = Math.round((words.length / dur) * 60);
    var fMatches = String(transcript || '').match(/\b(um|uh|er|erm|ah|like|you know|basically)\b/gi) || [];
    var refW = String(refTxt || '').toLowerCase().match(/[a-z]{4,}/g) || [];
    var low = String(transcript || '').toLowerCase();
    var hits = 0;
    refW.slice(0, 12).forEach(function(w) { if (low.indexOf(w) !== -1) hits++; });
    var pron = refW.length ? Math.min(98, Math.max(58, Math.round((hits / Math.min(12, refW.length)) * 62 + 34))) : 80;
    return { words: words.length, wpm: wpm, fillers: fMatches.length, fillerList: fMatches, pronPct: pron };
  }

  window.ic3VsExStage = function(stage) {
    stopAllCertTimers();
    var st = window.ic3State.vstep;
    st.vstepSpkMode = 'examiner';
    st.vsExStage = stage;
    if (stage === 2 || stage === 3) {
      st.vsExPhase = 'prep';
      st.vsExSecLeft = 60;
      var speakDur = stage === 2 ? 120 : 180;
      st.vsExTimerId = setInterval(function() {
        st.vsExSecLeft--;
        var tEl = document.getElementById('ic3-vsex-timer');
        if (tEl) tEl.textContent = fmtMMSS(st.vsExSecLeft);
        if (st.vsExSecLeft <= 0) {
          if (st.vsExPhase === 'prep') {
            st.vsExPhase = 'speak';
            st.vsExSecLeft = speakDur;
            var ph = document.getElementById('ic3-vsex-phase');
            if (ph) ph.textContent = '🎤 GIAI ĐOẠN NÓI (' + (stage === 2 ? '02:00' : '03:00') + ') — ĐANG GHI ÂM';
            if (typeof window.icdSpeakText === 'function') window.icdSpeakText('Your one minute preparation is over. Please begin speaking now.', 0.92, 'en-GB');
          } else {
            stopAllCertTimers();
          }
        }
      }, 1000);
    }
    window._renderIntl3Certs();
  };

  window.ic3VsExAskAndRecord = function(qTxt, refSample) {
    var st = window.ic3State.vstep;
    var statusEl = document.getElementById('ic3-vsex-status');
    if (statusEl) statusEl.innerHTML = '<span style="color:#4338ca;">🔊 Giám khảo VSTEP đang đọc đề...</span>';
    var startMic = function() {
      st.vsExRecStart = Date.now();
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function(stream) {
          var chunks = [], mr = new MediaRecorder(stream);
          st.vsExRecorder = mr;
          mr.ondataavailable = function(e) { if (e.data && e.data.size > 0) chunks.push(e.data); };
          mr.onstop = function() {
            try { stream.getTracks().forEach(function(t) { t.stop(); }); } catch (e) {}
            if (chunks.length) st.vsExAudioUrl = URL.createObjectURL(new Blob(chunks, { type: 'audio/webm' }));
          };
          mr.start();
          setTimeout(function() { if (mr.state === 'recording') mr.stop(); }, 20000);
        }).catch(function() {});
      }
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        st.vsExMetrics = analyzeWpm(refSample, 15, refSample);
        window._renderIntl3Certs();
        return;
      }
      try {
        var rec = new SR(); rec.lang = 'en-GB'; rec.interimResults = false;
        if (statusEl) statusEl.innerHTML = '<span style="color:#dc2626;">🔴 Micro đang mở — Em hãy trả lời bằng tiếng Anh!</span>';
        rec.onresult = function(ev) {
          var said = (ev.results && ev.results[0] && ev.results[0][0]) ? ev.results[0][0].transcript : '';
          var dur = Math.max(3, (Date.now() - st.vsExRecStart) / 1000);
          if (st.vsExRecorder && st.vsExRecorder.state === 'recording') { try { st.vsExRecorder.stop(); } catch (e) {} }
          st.vsExMetrics = analyzeWpm(said, dur, refSample);
          window._renderIntl3Certs();
        };
        rec.onerror = function() {
          if (statusEl) statusEl.innerHTML = '<span style="color:#b45309;">⚠️ Dùng ô đo WPM bên dưới nếu máy không có micro!</span>';
        };
        rec.start();
      } catch (e) {}
    };
    if (typeof window.icdSpeakText === 'function') window.icdSpeakText(qTxt, 0.92, 'en-GB', startMic);
    else startMic();
  };

  window.ic3VsExSim = function() {
    var inp = document.getElementById('ic3-vsex-sim-inp');
    if (!inp || !inp.value.trim()) return;
    window.ic3State.vstep.vsExMetrics = analyzeWpm(inp.value.trim(), 14, '');
    window._renderIntl3Certs();
  };

  window.ic3VsExReplay = function() {
    var u = window.ic3State.vstep.vsExAudioUrl;
    if (u) new Audio(u).play().catch(function() {});
    else if (typeof window.g6ReplayOwnVoice === 'function') window.g6ReplayOwnVoice();
    else alert('Hãy bấm thu âm trả lời giám khảo trước để nghe lại giọng em!');
  };

  function renderVstepExaminer(sDr) {
    var st = window.ic3State.vstep;
    var vs = (sDr && sDr.speak && sDr.speak.vstep_speaking) || {};
    var m = st.vsExMetrics || {};
    var stageHtml = '';
    if (st.vsExStage === 1) {
      var q1 = (vs.part1 && vs.part1.qs1 && vs.part1.qs1[0]) || 'Tell me about your hobbies and daily routine.';
      var safeQ = q1.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      stageHtml = '<div style="background:#fff;border:1.5px solid #c4b5fd;border-radius:12px;padding:11px;">' +
        '<div style="font-size:11.6px;font-weight:900;color:#6d28d9;">🎯 PART 1 — SOCIAL INTERACTION (3 Phút)</div>' +
        '<div style="font-size:14.5px;font-weight:800;margin:5px 0;">Examiner: "' + esc(q1) + '"</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">' +
          '<button type="button" class="ic3-cta" onclick="window.ic3VsExAskAndRecord(\'' + safeQ + '\',\'' + safeQ + '\')">🎤 Giám Khảo Hỏi &amp; Thu Âm</button>' +
          '<button type="button" onclick="window.ic3VsExReplay()" style="background:#0ea5e9;color:#fff;border:none;border-bottom:3px solid #0369a1;padding:8px 12px;border-radius:10px;font-weight:800;font-size:12px;cursor:pointer;">🎧 Nghe Lại Giọng Em</button>' +
          '<button type="button" class="ic3-cta is-amber" onclick="window.ic3VsExStage(2)">➡️ Sang Part 2 (1p Chuẩn bị + 2p Nói)</button>' +
        '</div></div>';
    } else if (st.vsExStage === 2) {
      var p2 = vs.part2 || {};
      var safeS = String(p2.situation || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      var safeRef = String(p2.sample || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      stageHtml = '<div style="background:#fffbeb;border:2px solid #f59e0b;border-radius:12px;padding:11px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
          '<div><div id="ic3-vsex-phase" style="font-size:11.6px;font-weight:900;color:#b45309;">' + (st.vsExPhase === 'prep' ? '⏱️ PART 2 — 01:00 CHUẨN BỊ (CHỌN 1 BÁC BỎ 2)' : '🎤 PART 2 — 02:00 NÓI &amp; GHI ÂM') + '</div>' +
          '<div style="font-size:14.5px;font-weight:900;margin-top:2px;">' + esc(p2.situation) + '</div></div>' +
          '<div id="ic3-vsex-timer" style="font-size:24px;font-weight:900;color:#7c3aed;background:#f5f3ff;border:2px solid #8b5cf6;border-radius:11px;padding:4px 12px;">' + fmtMMSS(st.vsExSecLeft) + '</div>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;margin:7px 0;">' + (p2.options || []).map(function(o, i) { return '<span style="background:#fff;border:1.5px solid #fcd34d;padding:4px 9px;border-radius:8px;font-size:12.2px;font-weight:800;">Option ' + (i + 1) + ': ' + esc(o) + '</span>'; }).join('') + '</div>' +
        '<textarea rows="2" placeholder="Ghi nháp nhanh trong 1 phút chuẩn bị..." style="width:100%;box-sizing:border-box;padding:7px 9px;border:1.5px solid #fcd34d;border-radius:8px;font-size:12.8px;margin-bottom:7px;"></textarea>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
          '<button type="button" class="ic3-cta is-purple" onclick="window.ic3VsExAskAndRecord(\'' + safeS + '\',\'' + safeRef + '\')">🎤 Bắt Đầu Nói Part 2</button>' +
          '<button type="button" onclick="window.ic3VsExReplay()" style="background:#0ea5e9;color:#fff;border:none;border-bottom:3px solid #0369a1;padding:8px 12px;border-radius:10px;font-weight:800;font-size:12px;cursor:pointer;">🎧 Nghe Lại Giọng Em</button>' +
          '<button type="button" class="ic3-cta is-amber" onclick="window.ic3VsExStage(3)">➡️ Sang Part 3 (Mind Map 1p/3p)</button>' +
        '</div></div>';
    } else {
      var p3 = vs.part3 || {};
      var safeT = String(p3.topic || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      var safeR3 = String(p3.sample || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      stageHtml = '<div style="background:#f0fdf4;border:2px solid #10b981;border-radius:12px;padding:11px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
          '<div><div id="ic3-vsex-phase" style="font-size:11.6px;font-weight:900;color:#065f46;">' + (st.vsExPhase === 'prep' ? '⏱️ PART 3 — 01:00 CHUẨN BỊ SƠ ĐỒ TƯ DUY' : '🎤 PART 3 — 03:00 TRÌNH BÀY &amp; FOLLOW-UP') + '</div>' +
          '<div style="font-size:14.5px;font-weight:900;margin-top:2px;">🎯 ' + esc(p3.topic) + '</div></div>' +
          '<div id="ic3-vsex-timer" style="font-size:24px;font-weight:900;color:#059669;background:#ecfdf5;border:2px solid #34d399;border-radius:11px;padding:4px 12px;">' + fmtMMSS(st.vsExSecLeft) + '</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:6px;margin:8px 0;">' +
          (p3.branches || []).map(function(b, i) { return '<div style="background:#fff;border:1.5px solid #86efac;border-radius:9px;padding:6px 8px;font-size:12.2px;font-weight:800;">🌿 Ý ' + (i + 1) + ': ' + esc(b) + '</div>'; }).join('') +
          '<div style="background:#fff;border:1.5px dashed #10b981;border-radius:9px;padding:6px 8px;font-size:12.2px;font-weight:800;">✨ Your own idea</div>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
          '<button type="button" class="ic3-cta is-green" onclick="window.ic3VsExAskAndRecord(\'' + safeT + '\',\'' + safeR3 + '\')">🎤 Trình Bày Part 3 (3p)</button>' +
          '<button type="button" onclick="window.ic3VsExReplay()" style="background:#0ea5e9;color:#fff;border:none;border-bottom:3px solid #0369a1;padding:8px 12px;border-radius:10px;font-weight:800;font-size:12px;cursor:pointer;">🎧 Nghe Lại Giọng Em</button>' +
          '<button type="button" class="ic3-cta" onclick="window.ic3VsExStage(1)">🔄 Thi Lại Từ Part 1</button>' +
        '</div></div>';
    }

    return '<div class="icd-exam-shell" id="ic3-vstep-examiner">' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">' +
        '<strong style="font-size:14.2px;color:#4c1d95;">🎓 Giám Khảo Ảo VSTEP — Thi Nói Liền Mạch 3 Parts (WPM &amp; Ghi Âm)</strong>' +
        '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
          '<button type="button" class="g10-set-btn' + (st.vsExStage === 1 ? ' is-active' : '') + '" onclick="window.ic3VsExStage(1)">Part 1</button>' +
          '<button type="button" class="g10-set-btn' + (st.vsExStage === 2 ? ' is-active' : '') + '" onclick="window.ic3VsExStage(2)">Part 2 (1p/2p)</button>' +
          '<button type="button" class="g10-set-btn' + (st.vsExStage === 3 ? ' is-active' : '') + '" onclick="window.ic3VsExStage(3)">Part 3 Mind Map (1p/3p)</button>' +
        '</div>' +
      '</div>' +
      '<div id="ic3-vsex-status" style="font-size:12.2px;font-weight:800;color:#5b21b6;margin-bottom:7px;">💡 Giám khảo đọc câu hỏi tự động &amp; đo tốc độ nói (WPM) chuẩn phòng thi thật!</div>' +
      stageHtml +
      '<div class="icd-wpm-grid">' +
        '<div class="icd-wpm-card"><div style="font-size:11px;font-weight:800;color:#64748b;">⚡ TỐC ĐỘ NÓI</div><div style="font-size:19px;font-weight:900;color:#4f46e5;">' + (m.wpm || 0) + ' WPM</div></div>' +
        '<div class="icd-wpm-card"><div style="font-size:11px;font-weight:800;color:#64748b;">🚨 TỪ ĐỆM</div><div style="font-size:14px;font-weight:900;margin-top:3px;color:' + (m.fillers ? '#dc2626' : '#15803d') + ';">' + (m.fillers ? ('⚠️ ' + m.fillers + ' từ đệm') : '✅ Sạch (0)') + '</div></div>' +
        '<div class="icd-wpm-card"><div style="font-size:11px;font-weight:800;color:#64748b;">🎯 PHÁT ÂM AI</div><div style="font-size:19px;font-weight:900;color:#15803d;">' + (m.pronPct || 0) + '%</div></div>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:7px;">' +
        '<input id="ic3-vsex-sim-inp" type="text" placeholder="Gõ/dán thử bài nói VSTEP để đo nhanh WPM &amp; từ đệm..." style="flex:1;min-width:200px;padding:7px 9px;border:1.5px solid #c4b5fd;border-radius:8px;font-size:12.6px;" />' +
        '<button type="button" id="ic3-vsex-sim-btn" onclick="window.ic3VsExSim()" style="background:#7c3aed;color:#fff;border:none;border-bottom:3px solid #5b21b6;padding:7px 12px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">📊 Đo WPM</button>' +
      '</div>' +
    '</div>';
  }

  // VSTEP Writing 1-Tap Purple Lexical Upgrade helper
  window.ic3VstepPurpleCheck = function() {
    var ta = document.getElementById('wlab-editor');
    var box = document.getElementById('ic3-vs-purple-mount');
    if (!ta || !box) return;
    var val = (ta.value || '').trim();
    if (!val) { box.innerHTML = '<div style="color:#b45309;font-size:12.4px;font-weight:800;margin-top:6px;">⚠️ Hãy nhập bài viết (Thư ≥120 từ hoặc Luận ≥250 từ) trước khi nâng cấp từ vựng B2–C1!</div>'; return; }
    if (typeof window.icdBuildPurpleHtml === 'function') {
      var h = window.icdBuildPurpleHtml('wlab-editor', 'ic3_vs_w', val);
      box.innerHTML = h || '<div class="icd-purple-box" style="color:#15803d;font-weight:800;">✅ Tuyệt vời! Văn phong bài viết đã đạt mức học thuật B2–C1 sắc nét!</div>';
    }
  };

  // ==================== ACTIONS ====================
  window.ic3StartPlacement = function(cert) {
    var st = window.ic3State[cert], m = getMaster(cert);
    if (!st || !m || !m.tier_data) return;
    stopAllCertTimers();
    st.plActive = true; st.activePane = 'tier1'; st.plGraded = false; st.plAns = {}; st.plSpkScores = {};
    st.plSecLeft = m.tier_data.placement_test.durationSec || 1200;
    window._renderIntl3Certs();
    var ws = document.getElementById('ic3-detail-workspace');
    if (ws && ws.scrollIntoView) ws.scrollIntoView({ behavior: 'smooth', block: 'start' });
    st.plTimerId = setInterval(function() {
      if (!st.plActive || st.plGraded) { stopAllCertTimers(); return; }
      st.plSecLeft--;
      var el = document.getElementById('ic3-pl-timer');
      if (el) el.textContent = '⏱️ ' + fmtMMSS(st.plSecLeft);
      if (st.plSecLeft <= 0) { stopAllCertTimers(); window.ic3GradePlacement(cert); }
    }, 1000);
  };

  window.ic3ClosePlacement = function(cert) {
    stopAllCertTimers();
    var st = window.ic3State[cert];
    if (!st) return;
    st.plActive = false; st.activePane = 'tier2';
    window._renderIntl3Certs();
  };

  window.ic3PickPl = function(cert, qi, oi) {
    var st = window.ic3State[cert];
    if (!st || st.plGraded) return;
    st.plAns[qi] = oi;
    var el = document.getElementById('ic3_pl_q_' + qi);
    if (el) el.querySelectorAll('.g6-opt-btn').forEach(function(b, k) { b.classList.toggle('is-sel', k === oi); });
  };

  window.ic3GradePlacement = function(cert) {
    var st = window.ic3State[cert], m = getMaster(cert);
    if (!st || !m || !m.tier_data) return;
    stopAllCertTimers();
    st.plGraded = true;
    var pl = m.tier_data.placement_test, mb = window.intlMistakeBanks[cert];
    var res = { timeStr: new Date().toLocaleString('vi-VN') };

    if (cert === 'sat') {
      var qs = pl.questions || [], ok = 0;
      qs.forEach(function(q, qi) { if (st.plAns[qi] === q.ans) ok++; else mb.recordQuestion(q); });
      var sc = pctToSat(ok / Math.max(1, qs.length)), rec = satScoreToLvl(sc);
      var lv = (m.tier_data.levels || []).find(function(x) { return x.id === rec; });
      res.headline = 'Điểm SAT RW Ước Tính: ' + sc + ' / 800';
      res.stats = [['📝 ĐÚNG', ok + '/' + qs.length + ' câu', '#0284c7'], ['🎯 SAT RW', sc + ' / 800', '#059669'], ['✨ MỤC TIÊU TẦNG 2', lv ? lv.short : '600–680', '#d97706'], ['📕 SỔ LỖI SAI', mb.load().length + ' câu', '#e11d48']];
      res.recommendedLvl = rec; res.recommendedLabel = lv ? lv.short : '600 – 680';
    } else if (cert === 'vstep') {
      var lqs = pl.listening_questions || [], rqs = pl.reading_questions || [], lOk = 0, rOk = 0;
      lqs.forEach(function(q, i) { if (st.plAns[i] === q.ans) lOk++; else mb.recordQuestion(q); });
      rqs.forEach(function(q, i) { if (st.plAns[lqs.length + i] === q.ans) rOk++; else mb.recordQuestion(q); });
      var lSc = pctToVstep10(lOk / Math.max(1, lqs.length)), rSc = pctToVstep10(rOk / Math.max(1, rqs.length));
      var sSc = pctToVstep10(((st.plSpkScores[0] || 65) + (st.plSpkScores[1] || 65)) / 200);
      var overall = Math.round(((lSc + rSc + sSc) / 3) * 2) / 2, rk = vstepRank(overall);
      var lvV = (m.tier_data.levels || []).find(function(x) { return x.id === rk.rec; });
      res.headline = 'Trình Độ VSTEP: ' + rk.code + ' (' + overall.toFixed(1) + '/10)';
      res.stats = [['🎧 LISTENING', lSc.toFixed(1) + '/10', '#0284c7'], ['📖 READING', rSc.toFixed(1) + '/10', '#059669'], ['🎤 SPEAKING', sSc.toFixed(1) + '/10', '#7c3aed'], ['✨ GỢI Ý TẦNG 2', lvV ? lvV.short : 'Bứt Phá B2', '#d97706']];
      res.recommendedLvl = rk.rec; res.recommendedLabel = lvV ? lvV.short : 'Bứt Phá B2';
    } else {
      var tqs = pl.questions || [], tlOk = 0, tlTot = 0, trOk = 0, trTot = 0;
      tqs.forEach(function(q, qi) {
        var isL = ['p1', 'p2', 'p3', 'p4'].indexOf(q.part) !== -1, ok = st.plAns[qi] === q.ans;
        if (isL) { tlTot++; if (ok) tlOk++; } else { trTot++; if (ok) trOk++; }
        if (!ok) mb.recordQuestion(q);
      });
      var lPts = pctToToeicHalf(tlOk / Math.max(1, tlTot)), rPts = pctToToeicHalf(trOk / Math.max(1, trTot)), tot = lPts + rPts;
      var recT = toeicTotalToLvl(tot), lvT = (m.tier_data.levels || []).find(function(x) { return x.id === recT; });
      res.headline = 'Điểm TOEIC Ước Tính: ' + tot + ' / 990';
      res.stats = [['🎧 LISTENING', lPts + ' / 495', '#0284c7'], ['📖 READING', rPts + ' / 495', '#059669'], ['🏆 TỔNG TOEIC', tot + ' / 990', '#7c3aed'], ['✨ MỤC TIÊU TẦNG 2', lvT ? lvT.short : '600+', '#d97706']];
      res.recommendedLvl = recT; res.recommendedLabel = lvT ? lvT.short : 'Mục Tiêu 600+';
    }
    st.plResult = res; st.recommendedLvl = res.recommendedLvl; st.activeLvl = res.recommendedLvl;
    saveDiag(cert, res);
    window._renderIntl3Certs();
  };

  window.ic3JumpRec = function(cert) {
    var st = window.ic3State[cert];
    if (!st) return;
    if (st.recommendedLvl) st.activeLvl = st.recommendedLvl;
    st.plActive = false; st.activePane = 'tier2';
    window._renderIntl3Certs();
    var el = document.getElementById('ic3-tier2-wrap');
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  window.ic3SelectLvl = function(cert, lvlId) {
    var st = window.ic3State[cert];
    if (!st) return;
    st.activePane = 'tier2'; st.activeLvl = lvlId;
    st.t2Ans = {}; st.t2Graded = false; st.t2CustomQs = null; st.t2CustomNote = ''; st.subIdx = 0; st.passageIdx = 0;
    window._renderIntl3Certs();
  };

  window.ic3SelectSkill = function(cert, sk) {
    var st = window.ic3State[cert];
    if (!st) return;
    st.activePane = 'tier2'; st.activeSkill = sk;
    st.t2Ans = {}; st.t2Graded = false; st.t2CustomQs = null; st.t2CustomNote = ''; st.subIdx = 0; st.passageIdx = 0;
    window._renderIntl3Certs();
  };

  window.ic3PickT2 = function(cert, qi, oi) {
    var st = window.ic3State[cert];
    if (!st || st.t2Graded) return;
    st.t2Ans[qi] = oi;
    var el = document.getElementById('ic3_t2_q_' + qi) || document.getElementById('ic3_cd_t2_q_' + qi);
    if (el) el.querySelectorAll('.g6-opt-btn').forEach(function(b, k) { b.classList.toggle('is-sel', k === oi); });
  };

  window.ic3GradeT2 = function(cert) {
    var st = window.ic3State[cert], qs = window._ic3CurT2Qs || [];
    if (!st || !qs.length) return;
    st.t2Graded = true;
    var ok = 0, mb = window.intlMistakeBanks[cert], doneIds = [];
    qs.forEach(function(q, qi) {
      if (q.id) doneIds.push(q.id);
      if (st.t2Ans[qi] === q.ans) ok++; else mb.recordQuestion(q);
    });
    window.intlUsedIds[cert].addMany(doneIds);
    if (typeof window.awardThcsPoints === 'function' && ok > 0) {
      window.awardThcsPoints(ok * 3, 'Luyện ' + cert.toUpperCase() + ' ' + st.activeLvl);
    }
    window._renderIntl3Certs();
  };

  window.ic3OpenT3 = function(cert, tool) {
    var st = window.ic3State[cert];
    if (!st) return;
    stopAllCertTimers();
    st.t3Tool = tool; st.activePane = 'tier3';
    if (tool === 'mock') {
      st.mockAns = {}; st.mockGraded = false; st.satMod = 1;
      st.mockSecLeft = cert === 'sat' ? 3840 : (cert === 'toeic' ? 4500 : 3600);
      st.mockTimerId = setInterval(function() {
        if (st.t3Tool !== 'mock' || st.mockGraded) { stopAllCertTimers(); return; }
        st.mockSecLeft--;
        var el = document.getElementById('ic3-mock-timer');
        if (el) el.textContent = '⏱️ ' + fmtMMSS(st.mockSecLeft);
      }, 1000);
    } else if (tool === 'infinite') {
      window.ic3GenInfinite(cert, st.infMode, false);
      return;
    } else if (tool === 'mistakes') {
      window.intlMistakeBanks[cert].syncFromCloud(function() { window._renderIntl3Certs(); });
    }
    window._renderIntl3Certs();
    var ws = document.getElementById('ic3-detail-workspace');
    if (ws && ws.scrollIntoView) ws.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  window.ic3SelectMockIdx = function(cert, idx) {
    var st = window.ic3State[cert];
    st.mockIdx = Number(idx) || 0; st.mockAns = {}; st.mockGraded = false; st.satMod = 1;
    window._renderIntl3Certs();
  };

  window.ic3PickMock = function(cert, qi, oi) {
    var st = window.ic3State[cert];
    if (!st || st.mockGraded) return;
    st.mockAns[qi] = oi;
    var el = document.getElementById('ic3_mk_q_' + qi);
    if (el) el.querySelectorAll('.g6-opt-btn').forEach(function(b, k) { b.classList.toggle('is-sel', k === oi); });
  };

  window.ic3GradeMock = function(cert) {
    var st = window.ic3State[cert], m = getMaster(cert), mk = m && (m.mocks || [])[st.mockIdx];
    if (!mk) return;
    stopAllCertTimers();
    st.mockGraded = true;
    var qs = mk.questions || [], mb = window.intlMistakeBanks[cert];
    var ok = 0, lOk = 0, lTot = 0, rOk = 0, rTot = 0, used = [];
    qs.forEach(function(q, qi) {
      if (q.id) used.push(q.id);
      var isOk = st.mockAns[qi] === q.ans;
      if (isOk) ok++; else mb.recordQuestion(q);
      var isL = String(q.sec || '').indexOf('_l') !== -1 || /toeic_p[1-4]/.test(String(q.sec || '')) || !!q.audioScript;
      if (isL) { lTot++; if (isOk) lOk++; } else { rTot++; if (isOk) rOk++; }
    });
    window.intlUsedIds[cert].addMany(used);

    var intlScore = null;
    if (cert === 'sat') {
      var sc = pctToSat(ok / Math.max(1, qs.length));
      var m1Ok = qs.slice(0, 27).filter(function(q, i) { return st.mockAns[i] === q.ans; }).length;
      var m2Ok = qs.slice(27).filter(function(q, i) { return st.mockAns[27 + i] === q.ans; }).length;
      st.mockResult = {
        title: 'SAT Reading & Writing: ' + sc + ' / 800',
        badgeBig: 'SAT RW SCORE: ' + sc + ' / 800',
        sub: 'Đúng ' + ok + '/' + qs.length + ' câu (Module 1: ' + m1Ok + '/27 • Module 2: ' + m2Ok + '/27)',
        certBoxes: [['MODULE 1', m1Ok + '/27', '#38bdf8'], ['MODULE 2', m2Ok + '/27', '#34d399'], ['ACCURACY', Math.round((ok / Math.max(1, qs.length)) * 100) + '%', '#fbbf24']]
      };
      intlScore = { cert: 'SAT', value: sc + '/800', label: 'Digital SAT Reading & Writing: ' + sc + ' / 800 điểm', shortBadge: '📝 SAT ' + sc + '/800', detail: 'Chuẩn 2 Module (54 câu • 64 phút)', color: '#1d4ed8' };
    } else if (cert === 'vstep') {
      var sc10 = pctToVstep10(ok / Math.max(1, qs.length)), rk = vstepRank(sc10);
      var l10 = pctToVstep10(lOk / Math.max(1, lTot)), r10 = pctToVstep10(rOk / Math.max(1, rTot));
      st.mockResult = {
        title: 'VSTEP: ' + sc10.toFixed(1) + '/10 — ' + rk.label,
        badgeBig: 'CHỨNG NHẬN VSTEP: ' + rk.code + ' (' + sc10.toFixed(1) + ' / 10)',
        sub: 'Listening ' + lOk + '/' + lTot + ' (' + l10.toFixed(1) + ') • Reading ' + rOk + '/' + rTot + ' (' + r10.toFixed(1) + ')',
        certBoxes: [['LISTENING', l10.toFixed(1), '#38bdf8'], ['READING', r10.toFixed(1), '#34d399'], ['OVERALL', sc10.toFixed(1) + '/10', '#fbbf24'], ['XẾP BẬC', rk.code, '#c084fc']]
      };
      intlScore = { cert: 'VSTEP', value: rk.code + ' (' + sc10.toFixed(1) + '/10)', label: 'Chứng nhận VSTEP: ' + rk.label + ' (' + sc10.toFixed(1) + '/10)', shortBadge: '🎓 VSTEP ' + rk.code, detail: 'Chuẩn định dạng 6 bậc Bộ GD&ĐT', color: rk.color };
    } else {
      var lPts = pctToToeicHalf(lOk / Math.max(1, lTot)), rPts = pctToToeicHalf(rOk / Math.max(1, rTot)), tot = lPts + rPts;
      st.mockResult = {
        title: 'TOEIC: ' + tot + ' / 990',
        badgeBig: 'TOEIC TOTAL: ' + tot + ' / 990',
        sub: 'Listening: ' + lPts + '/495 (' + lOk + '/' + lTot + ' câu) • Reading: ' + rPts + '/495 (' + rOk + '/' + rTot + ' câu)',
        lPts: lPts, rPts: rPts, tot: tot,
        certBoxes: [['LISTENING', lPts + ' / 495', '#38bdf8'], ['READING', rPts + ' / 495', '#34d399'], ['TOTAL SCORE', tot + ' / 990', '#fbbf24']]
      };
      intlScore = { cert: 'TOEIC', value: tot + '/990', label: 'TOEIC Tổng: ' + tot + ' / 990 (Listening: ' + lPts + '/495 • Reading: ' + rPts + '/495)', shortBadge: '💼 TOEIC ' + tot + '/990', detail: 'Quy đổi chuẩn Format Mới tách 2 cột L/R', color: '#0369a1' };
    }

    window.curG6LastGrade = {
      grade: cert, nodeName: mk.name, examTitle: '🎯 ' + mk.name + ' — ' + st.mockResult.title,
      sc10: Number(((ok / Math.max(1, qs.length)) * 10).toFixed(2)),
      right: ok, total: qs.length, badge: ok / Math.max(1, qs.length) >= 0.7,
      timeStr: new Date().toLocaleString('vi-VN'), intlScore: intlScore,
      rows: qs.map(function(q, i) {
        var u = st.mockAns[i];
        return { num: i + 1, q: String(q.q || ''), picked: (u !== undefined && q.opts[u]) ? q.opts[u] : '(Bỏ trống)', correct: q.opts[q.ans] || '', isOk: u === q.ans, exp: q.exp || '' };
      })
    };
    window._renderIntl3Certs();
  };

  window.ic3GenInfinite = function(cert, mode, skipScroll) {
    var st = window.ic3State[cert], m = getMaster(cert);
    if (!st || !m) return;
    st.t3Tool = 'infinite'; st.activePane = 'tier3'; st.infMode = mode || 'all';
    st.infSeed = (st.infSeed || 1) + 1; st.infAns = {}; st.infGraded = false;
    var used = new Set(window.intlUsedIds[cert].load());
    var pool = [];
    (m.mocks || []).forEach(function(mk) { (mk.questions || []).forEach(function(q) { pool.push(Object.assign({}, q)); }); });
    if (cert === 'toeic' || cert === 'vstep') {
      if (st.infMode === 'listening') pool = pool.filter(function(q) { return !!q.audioScript || /_l|toeic_p[1-4]/.test(String(q.sec || '')); });
      else if (st.infMode === 'reading') pool = pool.filter(function(q) { return !q.audioScript && !/_l|toeic_p[1-4]/.test(String(q.sec || '')); });
    }
    var unseen = pool.filter(function(q) { return !used.has(q.id); });
    var src = unseen.length >= 12 ? unseen : pool;
    st.infQs = shuf(src).slice(0, cert === 'sat' ? 18 : 20);
    window._renderIntl3Certs();
    if (!skipScroll) {
      var ws = document.getElementById('ic3-detail-workspace');
      if (ws && ws.scrollIntoView) ws.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  window.ic3PickInf = function(cert, qi, oi) {
    var st = window.ic3State[cert];
    if (!st || st.infGraded) return;
    st.infAns[qi] = oi;
    var el = document.getElementById('ic3_inf_q_' + qi);
    if (el) el.querySelectorAll('.g6-opt-btn').forEach(function(b, k) { b.classList.toggle('is-sel', k === oi); });
  };

  window.ic3GradeInf = function(cert) {
    var st = window.ic3State[cert], mb = window.intlMistakeBanks[cert], used = [];
    st.infGraded = true;
    (st.infQs || []).forEach(function(q, qi) {
      if (q.id) used.push(q.id);
      if (st.infAns[qi] !== q.ans) mb.recordQuestion(q);
    });
    window.intlUsedIds[cert].addMany(used);
    window._renderIntl3Certs();
  };

  window.ic3MbAnswer = function(cert, id, oi) {
    var mb = window.intlMistakeBanks[cert], st = window.ic3State[cert];
    var item = mb.load().find(function(x) { return x.id === id; });
    if (!item) return;
    var isOk = Number(oi) === Number(item.ans);
    var res = mb.recordDrill(id, isOk);
    if (res.resolved) {
      st.mbToast = '🎉 ✅ Đã Khắc Phục! Bạn đã làm đúng 2 lần liên tiếp và xóa khỏi Sổ Lỗi Sai ' + cert.toUpperCase() + '.';
      delete st.mbDrillState[id];
    } else if (isOk) {
      st.mbToast = '';
      st.mbDrillState[id] = { picked: oi, ok: true, msg: '✅ Chính xác (1/2)! Làm đúng thêm 1 lần nữa để đánh dấu Đã Khắc Phục.' };
    } else {
      st.mbToast = '';
      st.mbDrillState[id] = { picked: oi, ok: false, msg: '❌ Chưa đúng (Chuỗi đặt lại 0/2). Xem giải thích rồi thử lại!' };
    }
    window._renderIntl3Certs();
  };

  // ==================== METADATA PER CERT ====================
  var CERT_META = {
    sat: {
      banner: '📝 Digital SAT (Reading & Writing) — Phòng Thi Bluebook 3 Tầng (200 – 800 Điểm)',
      t1Title: '⚡ Tầng 1 — Test Nhanh Đầu Vào SAT (15 Câu • 18 Phút)',
      t1Sub: 'Đánh giá nhanh đủ 4 lĩnh vực SAT RW → Ước tính điểm (200–800) & tự bật đèn gợi ý mục tiêu Tầng 2.',
      t1Btn: '🚀 Bắt Đầu Test Nhanh SAT (18 Phút)',
      t2Title: '📈 Tầng 2 — Lộ Trình 4 Mốc Điểm SAT (500–800 • 0% Trùng Lặp • Bút Dạ Quang + ⊘)',
      t2Sub: 'Ngân hàng ID độc nhất (khóa câu đã làm) + Bút dạ quang tô vàng + Định vị dẫn chứng + Gạch loại trừ ⊘ Bluebook.',
      t3Title: '🏆 Tầng 3 — Phòng Thi Bluebook 2 Module (1–54), Chứng Nhận PNG & Sổ Lỗi Sai SAT',
      t3Sub: 'Thi thử Full 54 câu/64p (Module 1: 1–27, Module 2: 28–54) kèm Question Palette, Chứng nhận PNG & Sổ Lỗi Sai.',
      mockName: 'Thi Thử Full 2 Module (54 Câu • 64p Bluebook)',
      mockSub: 'Module 1 (1–27) + Module 2 (28–54) • Palette + ⊘ + Chứng Nhận PNG',
      trapName: 'Bí Kíp Loại Trừ Bẫy SAT',
      trapSub: 'Chiến thuật ⊘ Eliminator, Boundaries, Words in Context & Synthesis',
      mbName: 'Sổ Lỗi Sai Tích Lũy SAT'
    },
    vstep: {
      banner: '🎓 Luyện Thi VSTEP (B1 – B2 – C1) — Phòng Thi Máy Tính 3 Tầng Chuẩn Bộ GD&ĐT',
      t1Title: '⚡ Tầng 1 — Test Nhanh Định Vị Bậc VSTEP (20 Phút)',
      t1Sub: '6 câu Listening + 8 câu Reading + 2 câu Speaking AI → Tự xác định trình độ A2 / B1 / B2 / C1 & gợi ý chặng Tầng 2.',
      t1Btn: '🚀 Bắt Đầu Test Định Vị VSTEP (20 Phút)',
      t2Title: '📈 Tầng 2 — Lộ Trình 3 Bậc VSTEP (B1 • B2 • C1 • Split-Screen Reading & Giám Khảo AI)',
      t2Sub: '0% trùng lặp (khóa câu đã làm) • Reading chia đôi màn hình + Bút dạ quang + Speaking 3 Parts WPM + Writing nâng cấp B2–C1.',
      t3Title: '🏆 Tầng 3 — Phòng Thi Full 4 Kỹ Năng, Chứng Nhận B1/B2/C1 PNG & Sổ Lỗi Sai VSTEP',
      t3Sub: '10 bộ đề Full chuẩn Bộ GD&ĐT + Question Palette + Tải Chứng Nhận B1/B2/C1 (PNG) + Sổ Lỗi Sai từng nick.',
      mockName: 'Thi Thử Full 4 Kỹ Năng Chuẩn Bộ GD&ĐT',
      mockSub: '10 bộ đề thực chiến • Question Palette + Chứng nhận B1/B2/C1 (PNG)',
      trapName: 'Mẹo Ăn Điểm VSTEP (B1–C1)',
      trapSub: 'Listening 3 Parts, Reading 40 câu, Writing Thư/Luận & Speaking Mind Map',
      mbName: 'Sổ Lỗi Sai Tích Lũy VSTEP'
    },
    toeic: {
      banner: '💼 Luyện Thi TOEIC (Format Mới 10 – 990) — Phòng Thi 3 Tầng Đa Giọng & Split-Screen',
      t1Title: '⚡ Tầng 1 — Mini-Test Định Vị Điểm TOEIC (25 Câu • 20 Phút)',
      t1Sub: '10 câu Listening (Part 1–4) + 15 câu Reading (Part 5–7) → Ước tính L/495 + R/495 & gợi ý chặng Tầng 2.',
      t1Btn: '🚀 Bắt Đầu Mini-Test TOEIC (20 Phút)',
      t2Title: '📈 Tầng 2 — Lộ Trình 4 Mốc Điểm TOEIC (450+ → 900+ • 4 Giọng US/UK/AU/CA & Part 1–7)',
      t2Sub: '0% trùng lặp • Dictation không lộ đáp án (Part 1–4) • Split-Screen Reading + Dạ quang + Gạch ⊘ (Part 5–7).',
      t3Title: '🏆 Tầng 3 — Phòng Thi Chuẩn Format Mới (L/495 & R/495), Chứng Nhận PNG & Sổ Lỗi Sai TOEIC',
      t3Sub: '10 đề Format mới + Question Palette + Tải Chứng Nhận TOEIC /990 (PNG) + Sổ Lỗi Sai từng nick.',
      mockName: 'Thi Thử Format Mới (L/495 & R/495)',
      mockSub: '10 bộ đề tổng hợp • Tách 2 cột L/R + Chứng Nhận TOEIC (PNG)',
      trapName: 'Bẫy Ngữ Pháp & Từ Vựng Công Sở',
      trapSub: 'Tránh bẫy đồng âm Part 1–2, công thức 15s Part 5 & đối chiếu Part 7',
      mbName: 'Sổ Lỗi Sai Tích Lũy TOEIC'
    }
  };

  // ==================== RENDERERS ====================
  function renderTier1(cert, m, st) {
    var meta = CERT_META[cert], diag = st.plResult, diagHtml = '';
    if (diag) {
      diagHtml = '<div id="ic3-diag-card" class="ic3-diag-box">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
          '<strong style="font-size:14.2px;color:#0369a1;">📊 Chẩn Đoán Đầu Vào ' + cert.toUpperCase() + ' (' + esc(diag.timeStr) + ')</strong>' +
          '<span style="background:linear-gradient(135deg,#0284c7,#2563eb);color:#fff;padding:4px 12px;border-radius:99px;font-weight:900;font-size:13px;">🎯 ' + esc(diag.headline) + '</span>' +
        '</div>' +
        '<div class="ic3-diag-grid">' +
          (diag.stats || []).map(function(s) { return '<div class="ic3-diag-stat"><div style="font-size:10.8px;font-weight:800;color:#64748b;">' + s[0] + '</div><div style="font-size:16.5px;font-weight:900;color:' + s[2] + ';margin-top:2px;">' + esc(s[1]) + '</div></div>'; }).join('') +
        '</div>' +
        '<div style="display:flex;justify-content:flex-end;"><button type="button" class="ic3-cta is-amber" onclick="window.ic3JumpRec(\'' + cert + '\')">🚀 Vào Chặng Gợi Ý: ' + esc(diag.recommendedLabel) + '</button></div>' +
      '</div>';
    }
    return '<section id="ic3-tier1-wrap" class="ic3-tier">' +
      '<div class="ic3-head" style="margin-bottom:' + (diagHtml ? '8px' : '0') + ';">' +
        '<div><div class="ic3-title">' + meta.t1Title + '</div><div class="ic3-sub">' + meta.t1Sub + '</div></div>' +
        '<button type="button" id="ic3-pl-start-btn" class="ic3-cta" onclick="window.ic3StartPlacement(\'' + cert + '\')">' + (st.plActive ? '🔄 Làm Lại Test Đầu Vào' : (diag ? '🔄 Test Lại Định Vị' : meta.t1Btn)) + '</button>' +
      '</div>' + diagHtml +
    '</section>';
  }

  function renderTier2(cert, m, st) {
    var meta = CERT_META[cert], td = m.tier_data, lvls = td.levels || [];
    var curLvl = lvls.find(function(x) { return x.id === st.activeLvl; }) || lvls[0];
    var isT2 = st.activePane === 'tier2';
    var lvlCards = lvls.map(function(l) {
      var isAct = l.id === curLvl.id, isRec = l.id === st.recommendedLvl;
      return '<button type="button" class="ic3-lcard' + (isAct ? ' is-active' : '') + (isRec ? ' is-rec' : '') + '" data-lvl="' + esc(l.id) + '" onclick="window.ic3SelectLvl(\'' + cert + '\',\'' + esc(l.id) + '\')">' +
        (isRec ? '<span class="ic3-rec-pill">✨ GỢI Ý</span>' : '') +
        '<span class="ic3-lhead"><span class="ic3-lico">' + l.icon + '</span><span class="ic3-lname">' + esc(l.short) + '</span></span>' +
        '<span class="ic3-lsub">' + esc(l.sub) + '</span>' +
      '</button>';
    }).join('');
    var tabs = cert === 'sat' ? [
      ['craft', '📖', 'Craft & Structure', 'Từ ngữ & Cấu trúc', 'blue'],
      ['info',  '🎯', 'Information & Ideas', 'Dẫn chứng & Suy luận', 'emerald'],
      ['conv',  '⚡', 'Standard English', 'Ngữ pháp & Dấu câu', 'purple'],
      ['expr',  '✨', 'Expression of Ideas', 'Liên từ & Synthesis', 'amber']
    ] : (cert === 'vstep' ? [
      ['listening', '🎧', 'Listening', 'Nghe 3 Parts', 'blue'],
      ['reading',   '📖', 'Reading', 'Chia đôi + Dạ quang', 'emerald'],
      ['speaking',  '🎤', 'Speaking AI', '3 Parts + Giám khảo', 'purple'],
      ['writing',   '✍️', 'Writing Lab', '120w/250w + Nâng B2–C1', 'amber']
    ] : [
      ['p1', '🖼️', 'Part 1', 'Mô tả tranh', 'blue'],
      ['p2', '💬', 'Part 2', 'Hỏi – Đáp', 'blue'],
      ['p3', '🗣️', 'Part 3', 'Hội thoại', 'blue'],
      ['p4', '🎙️', 'Part 4', 'Bài nói ngắn', 'blue'],
      ['p5', '✍️', 'Part 5', 'Điền câu ⊘', 'emerald'],
      ['p6', '📄', 'Part 6', 'Split-Screen', 'purple'],
      ['p7', '📚', 'Part 7', 'Split-Screen', 'amber']
    ]);
    return '<section id="ic3-tier2-wrap" class="ic3-tier">' +
      '<div class="ic3-head"><div><div class="ic3-title">' + meta.t2Title + '</div><div class="ic3-sub">' + meta.t2Sub + '</div></div></div>' +
      '<div class="ic3-lvl-grid' + (lvls.length === 3 ? ' cols-3' : '') + '">' + lvlCards + '</div>' +
      '<div class="ic3-goal-strip" style="background:rgba(255,255,255,0.78);border:1px solid #e2e8f0;border-radius:10px;padding:7px 10px;font-size:12px;color:#334155;margin-bottom:8px;">' +
        '<b>🎯 ' + (String(curLvl.short || '').indexOf('Mục') === 0 ? '' : 'Mục tiêu ') + esc(curLvl.short) + ':</b> ' + esc((curLvl.goals || []).join(' • ')) +
      '</div>' +
      '<div class="ic3-tabs' + (tabs.length === 7 ? ' cols-7' : '') + '">' +
        tabs.map(function(t) {
          return '<button type="button" class="ic3-tab' + (isT2 && st.activeSkill === t[0] ? ' is-active' : '') + '" data-skill="' + t[0] + '" data-col="' + t[4] + '" onclick="window.ic3SelectSkill(\'' + cert + '\',\'' + t[0] + '\')"><span class="ic3-tab-top"><span class="ic3-tab-ico">' + t[1] + '</span><span>' + t[2] + '</span></span><small>' + t[3] + '</small></button>';
        }).join('') +
      '</div>' +
    '</section>';
  }

  function renderTier3(cert, m, st) {
    var meta = CERT_META[cert], mbCnt = window.intlMistakeBanks[cert].load().length, isT3 = st.activePane === 'tier3';
    return '<section id="ic3-tier3-wrap" class="ic3-tier">' +
      '<div class="ic3-head"><div><div class="ic3-title">' + meta.t3Title + '</div><div class="ic3-sub">' + meta.t3Sub + '</div></div></div>' +
      '<div class="ic3-t3-grid">' +
        '<button type="button" class="ic3-tcard c-mk' + (isT3 && st.t3Tool === 'mock' ? ' is-active' : '') + '" data-t3="mock" onclick="window.ic3OpenT3(\'' + cert + '\',\'mock\')"><span class="ic3-thead"><span class="ic3-tico">🎯</span><span class="ic3-ttitle">' + meta.mockName + '</span></span><span class="ic3-lsub">' + meta.mockSub + '</span></button>' +
        '<button type="button" class="ic3-tcard c-inf' + (isT3 && st.t3Tool === 'infinite' ? ' is-active' : '') + '" data-t3="infinite" onclick="window.ic3OpenT3(\'' + cert + '\',\'infinite\')"><span class="ic3-thead"><span class="ic3-tico">🎲</span><span class="ic3-ttitle">Sinh Đề Vô Hạn</span></span><span class="ic3-lsub">Khóa câu đã làm • Trộn đề mới không trùng lặp</span></button>' +
        '<button type="button" class="ic3-tcard c-trp' + (isT3 && st.t3Tool === 'traps' ? ' is-active' : '') + '" data-t3="traps" onclick="window.ic3OpenT3(\'' + cert + '\',\'traps\')"><span class="ic3-thead"><span class="ic3-tico">💡</span><span class="ic3-ttitle">' + meta.trapName + '</span></span><span class="ic3-lsub">' + meta.trapSub + '</span></button>' +
        '<button type="button" class="ic3-tcard c-mb' + (isT3 && st.t3Tool === 'mistakes' ? ' is-active' : '') + '" data-t3="mistakes" onclick="window.ic3OpenT3(\'' + cert + '\',\'mistakes\')"><span class="ic3-thead"><span class="ic3-tico">📕</span><span class="ic3-ttitle">' + meta.mbName + ' <span class="ic3-mb-pill ic3-mb-badge-' + cert + '">' + mbCnt + '</span></span></span><span class="ic3-lsub">Lưu tự động theo tài khoản • Đúng 2 lần liên tiếp → ✅ Đã Khắc Phục</span></button>' +
      '</div>' +
    '</section>';
  }

  function renderWorkspace(cert, m, st) {
    var td = m.tier_data, html = '', accent = 'blue';
    var isSat = cert === 'sat';

    if (st.activePane === 'tier1' && st.plActive) {
      var pl = td.placement_test, body = '';
      if (cert === 'vstep') {
        var lqs = pl.listening_questions || [], rqs = pl.reading_questions || [];
        var spk = (pl.speaking_prompts || []).map(function(sp, idx) {
          var sc = st.plSpkScores[idx];
          return '<div class="g6-qcard-item" style="border-left-color:#7c3aed;">' +
            '<div style="font-weight:800;font-size:13px;color:#6d28d9;">🎤 Câu ' + (idx + 1) + ' — ' + esc(sp.part) + '</div>' +
            '<div style="font-weight:800;font-size:14px;margin:4px 0;">' + esc(sp.question) + '</div>' +
            '<div style="font-size:12.2px;color:#475569;margin-bottom:6px;">💡 ' + esc(sp.vi) + '</div>' +
            '<div style="background:#f5f3ff;border-radius:8px;padding:7px 9px;font-size:12.5px;margin-bottom:7px;"><b>Mẫu B2:</b> <i>"' + esc(sp.sample) + '"</i></div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
              '<button type="button" onclick="window.ic3State.vstep.plSpkScores[' + idx + ']=60;window._renderIntl3Certs();" style="background:#f1f5f9;border:1px solid #cbd5e1;padding:5px 9px;border-radius:8px;font-size:11.6px;font-weight:800;cursor:pointer;">Đạt mức B1 (60%)</button>' +
              '<button type="button" onclick="window.ic3State.vstep.plSpkScores[' + idx + ']=82;window._renderIntl3Certs();" style="background:#dcfce7;color:#15803d;border:1px solid #86efac;padding:5px 9px;border-radius:8px;font-size:11.6px;font-weight:800;cursor:pointer;">Đạt mức B2–C1 (82%)</button>' +
              (sc ? '<span style="font-size:12px;font-weight:800;color:#15803d;">✅ Đã đánh dấu: ' + sc + '%</span>' : '') +
            '</div></div>';
        }).join('');
        body = '<div class="g6-part-head"><span>🎧 Phần 1: Quick Listening (6 Câu)</span></div>' +
          renderMcqList(cert, lqs, st.plAns, st.plGraded, 'ic3PickPl', 'ic3_pl', false, 0, false) +
          '<div class="g6-part-head"><span>📖 Phần 2: Quick Reading (8 Câu — Bút Dạ Quang &amp; Gạch ⊘)</span></div>' +
          renderMcqList(cert, rqs, st.plAns, st.plGraded, 'ic3PickPl', 'ic3_pl', true, lqs.length, true) +
          '<div class="g6-part-head"><span>🎤 Phần 3: Speaking Phản Xạ (2 Câu)</span></div>' + spk;
      } else {
        body = (cert === 'toeic' && typeof window.icdRenderToeicAccentBar === 'function' ? window.icdRenderToeicAccentBar() : '') +
          renderMcqList(cert, pl.questions || [], st.plAns, st.plGraded, 'ic3PickPl', 'ic3_pl', isSat || cert === 'toeic', 0, true);
      }
      html = '<div id="ic3-pl-room">' +
        '<div class="g6-exam-banner">' +
          '<strong class="g6-exam-banner-title">⚡ ' + CERT_META[cert].t1Title.replace('⚡ Tầng 1 — ', '') + '</strong>' +
          '<span id="ic3-pl-timer" style="background:#fef3c7;border:2px solid #f59e0b;color:#92400e;padding:4px 11px;border-radius:10px;font-weight:900;">⏱️ ' + fmtMMSS(st.plSecLeft) + '</span>' +
          '<button type="button" onclick="window.ic3ClosePlacement(\'' + cert + '\')" style="background:#f8fafc;color:#0f172a;border:1.5px solid #94a3b8;padding:5px 10px;border-radius:9px;font-weight:800;font-size:12px;cursor:pointer;">✕ Thu gọn</button>' +
        '</div>' + body +
        '<div style="margin-top:12px;"><button type="button" id="ic3-pl-submit" class="ic3-cta is-green" onclick="window.ic3GradePlacement(\'' + cert + '\')">✅ Nộp Bài &amp; Chẩn Đoán Trình Độ Ngay</button></div>' +
      '</div>';
    } else if (st.activePane === 'tier3' && st.t3Tool) {
      accent = 'purple';
      if (st.t3Tool === 'mock') {
        var mocks = m.mocks || [], mk = mocks[st.mockIdx] || mocks[0], allQs = mk.questions || [];
        var shownQs = allQs, startI = 0, modBar = '';
        if (cert === 'sat') {
          var half = Math.ceil(allQs.length / 2);
          shownQs = st.satMod === 1 ? allQs.slice(0, half) : allQs.slice(half);
          startI = st.satMod === 1 ? 0 : half;
          modBar = '<div style="display:flex;gap:6px;margin-bottom:9px;flex-wrap:wrap;">' +
            '<button type="button" id="ic3-sat-mod-1" class="g10-set-btn' + (st.satMod === 1 ? ' is-active' : '') + '" onclick="window.ic3State.sat.satMod=1;window._renderIntl3Certs();">📘 Module 1 (Câu 1–' + half + ' • 32p)</button>' +
            '<button type="button" id="ic3-sat-mod-2" class="g10-set-btn' + (st.satMod === 2 ? ' is-active' : '') + '" onclick="window.ic3State.sat.satMod=2;window._renderIntl3Certs();">📙 Module 2 (Câu ' + (half + 1) + '–' + allQs.length + ' • 32p)</button>' +
            '<span style="font-size:11.6px;font-weight:800;color:#475569;align-self:center;">💡 Bôi đen đoạn văn để tô vàng • Bấm ⊘ gạch loại trừ đáp án • Bấm 🚩 gắm cờ xem lại!</span>' +
          '</div>';
        }
        var resBox = '';
        if (st.mockGraded && st.mockResult) {
          resBox = '<div id="ic3-mock-res" class="ic3-diag-box" style="margin-bottom:10px;">' +
            '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
              '<div><strong style="font-size:16px;color:#0369a1;">🏆 ' + esc(st.mockResult.title) + '</strong><div style="font-size:12.6px;font-weight:700;color:#334155;margin-top:2px;">' + esc(st.mockResult.sub) + '</div></div>' +
              '<button type="button" class="ic3-cta" onclick="if(typeof window.openG6PdfReport===\'function\')window.openG6PdfReport(\'exam\',null,\'🎯 PHIẾU ĐIỂM ' + cert.toUpperCase() + '\');">📕 Xuất Phiếu Điểm PDF 1 Chạm</button>' +
            '</div>' +
            (typeof window.icdRenderCertCertificateCard === 'function' ? window.icdRenderCertCertificateCard(cert, st.mockResult) : '') +
          '</div>';
        }
        html = '<div id="ic3-t3-panel">' +
          '<div class="g6-exam-banner">' +
            '<strong class="g6-exam-banner-title">🎯 ' + esc(mk.name) + ' (' + allQs.length + ' Câu • Question Palette)</strong>' +
            '<span id="ic3-mock-timer" style="background:#fef3c7;border:2px solid #f59e0b;color:#92400e;padding:4px 11px;border-radius:10px;font-weight:900;">⏱️ ' + fmtMMSS(st.mockSecLeft) + '</span>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:9px;">' +
            mocks.map(function(x, i) { return '<button type="button" class="g10-set-btn' + (i === st.mockIdx ? ' is-active' : '') + '" onclick="window.ic3SelectMockIdx(\'' + cert + '\',' + i + ')">Đề ' + (i < 9 ? '0' : '') + (i + 1) + '</button>'; }).join('') +
          '</div>' +
          (cert === 'toeic' && typeof window.icdRenderToeicAccentBar === 'function' ? window.icdRenderToeicAccentBar() : '') +
          modBar + resBox +
          renderMcqList(cert, shownQs, st.mockAns, st.mockGraded, 'ic3PickMock', 'ic3_mk', true, startI, true) +
          '<div style="margin-top:11px;"><button type="button" id="ic3-mock-grade-btn" class="ic3-cta is-green" onclick="window.ic3GradeMock(\'' + cert + '\')">✅ Nộp Bài, Quy Đổi Điểm &amp; Tạo Chứng Nhận PNG</button></div>' +
        '</div>';
      } else if (st.t3Tool === 'infinite') {
        var iqs = st.infQs || [], iok = iqs.filter(function(q, i) { return st.infAns[i] === q.ans; }).length;
        html = '<div id="ic3-t3-panel">' +
          '<div class="g6-exam-banner">' +
            '<strong class="g6-exam-banner-title">🎲 Đề ' + cert.toUpperCase() + ' Tự Sinh Mã #' + (100 + st.infSeed) + ' (' + iqs.length + ' Câu — Ưu Tiên Câu Chưa Làm)</strong>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
              (cert !== 'sat' ? ('<button type="button" class="g10-set-btn' + (st.infMode === 'all' ? ' is-active' : '') + '" onclick="window.ic3GenInfinite(\'' + cert + '\',\'all\',true)">Full L+R</button><button type="button" class="g10-set-btn' + (st.infMode === 'listening' ? ' is-active' : '') + '" onclick="window.ic3GenInfinite(\'' + cert + '\',\'listening\',true)">Listening</button><button type="button" class="g10-set-btn' + (st.infMode === 'reading' ? ' is-active' : '') + '" onclick="window.ic3GenInfinite(\'' + cert + '\',\'reading\',true)">Reading</button>') : '') +
              '<button type="button" onclick="window.ic3GenInfinite(\'' + cert + '\',window.ic3State.' + cert + '.infMode,true)" style="background:linear-gradient(135deg,#f97316,#ea580c);color:#fff;border:none;border-bottom:3px solid #c2410c;padding:6px 12px;border-radius:10px;font-weight:800;font-size:12px;cursor:pointer;">🔄 Trộn Đề Mới</button>' +
            '</div>' +
          '</div>' +
          renderMcqList(cert, iqs, st.infAns, st.infGraded, 'ic3PickInf', 'ic3_inf', true, 0, true) +
          '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:10px;">' +
            '<button type="button" class="ic3-cta is-green" onclick="window.ic3GradeInf(\'' + cert + '\')">✅ Chấm Điểm &amp; Lưu Lỗi Sai</button>' +
            (st.infGraded ? '<span style="font-weight:900;color:#15803d;">🏆 Đạt ' + iok + '/' + iqs.length + ' câu</span>' : '') +
          '</div>' +
        '</div>';
      } else if (st.t3Tool === 'traps') {
        accent = 'amber';
        html = '<div id="ic3-t3-panel">' +
          '<div style="font-family:\'Plus Jakarta Sans\',sans-serif;font-weight:800;font-size:15px;color:#b45309;margin-bottom:10px;">💡 ' + CERT_META[cert].trapName + '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:10px;">' +
            (td.trap_guides || []).map(function(g) {
              return '<div style="background:#fff;border:2px solid #fde68a;border-bottom:4px solid #d97706;border-radius:14px;padding:11px 12px;">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;"><strong style="font-size:13.2px;color:#0f172a;">' + g.ico + ' ' + esc(g.title) + '</strong><span style="background:#fef3c7;color:#92400e;font-size:10.5px;font-weight:800;padding:2px 7px;border-radius:99px;white-space:nowrap;">' + esc(g.tag) + '</span></div>' +
                '<ul style="margin:6px 0 0 17px;padding:0;font-size:12.6px;line-height:1.58;">' + (g.rules || []).map(function(r) { return '<li style="margin:4px 0;">' + esc(r) + '</li>'; }).join('') + '</ul>' +
                (g.example ? '<div style="margin-top:7px;background:#fefce8;border-left:3.5px solid #eab308;padding:6px 9px;border-radius:7px;font-size:12px;color:#713f12;"><b>📌 Ví dụ:</b> ' + esc(g.example) + '</div>' : '') +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>';
      } else if (st.t3Tool === 'mistakes') {
        accent = 'rose';
        var mb = window.intlMistakeBanks[cert], list = mb.load(), uid = getCurUid();
        var itemsHtml = !list.length
          ? '<div style="text-align:center;padding:20px;color:#15803d;font-weight:800;">🎉 Tuyệt vời! Chưa có lỗi sai nào tồn đọng trong Sổ Lỗi Sai ' + cert.toUpperCase() + '. Mọi câu làm sai ở Tầng 1, 2 hoặc 3 sẽ tự động lưu về đây!</div>'
          : list.map(function(it) {
              var ds = st.mbDrillState[it.id] || {};
              return '<div class="g6-qcard-item" style="border-left-color:#e11d48;">' +
                '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;margin-bottom:5px;">' +
                  '<span style="font-size:11.2px;font-weight:800;color:#be123c;background:#ffe4e6;padding:2px 8px;border-radius:99px;">' + esc(it.tag) + ' (Sai ' + (it.wrongCount || 1) + ' lần)</span>' +
                  '<span style="font-size:11.5px;font-weight:800;background:#fef3c7;color:#92400e;border:1px solid #f59e0b;padding:2px 9px;border-radius:99px;">🎯 Chuỗi đúng: ' + (it.streak || 0) + '/2</span>' +
                '</div>' +
                (it.passage ? '<div style="background:#fffbeb;border-left:3.5px solid #f59e0b;padding:7px 9px;border-radius:7px;font-size:12.6px;margin-bottom:6px;">' + esc(it.passage).replace(/\n/g, '<br/>') + '</div>' : '') +
                '<div class="g6-qstem-txt">' + esc(it.q) + '</div>' +
                '<div class="g6-opt-grid" style="margin-top:6px;">' +
                  (it.opts || []).map(function(o, oi) {
                    var cls = 'g6-opt-btn' + (ds.picked === oi ? (ds.ok ? ' is-ok' : ' is-bad') : '');
                    var inner = (typeof window._formatG6OptHtml === 'function') ? window._formatG6OptHtml(o, oi) : esc(o);
                    return '<button type="button" class="' + cls + '" onclick="window.ic3MbAnswer(\'' + cert + '\',\'' + esc(it.id) + '\',' + oi + ')">' + inner + '</button>';
                  }).join('') +
                '</div>' +
                (ds.msg ? '<div style="margin-top:7px;font-size:12.4px;font-weight:800;color:' + (ds.ok ? '#15803d' : '#dc2626') + ';">' + esc(ds.msg) + '</div>' : '') +
                (it.exp ? '<div style="margin-top:6px;padding:7px 9px;background:#f0fdf4;border-left:3.5px solid #22c55e;border-radius:7px;font-size:12.2px;color:#14532d;">💡 ' + esc(it.exp) + '</div>' : '') +
              '</div>';
            }).join('');
        html = '<div id="ic3-t3-panel">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">' +
            '<strong style="font-size:15px;color:#be123c;display:inline-flex;align-items:center;">' + ICO_WRENCH + 'Phòng Vá Lỗ Hổng — Sổ Lỗi Sai ' + cert.toUpperCase() + ' (' + (uid ? ('Nick: ' + esc(uid) + ' • ☁️ Cloud Sync') : 'Lưu máy cục bộ') + ')</strong>' +
            '<span style="font-size:11.6px;font-weight:800;color:#15803d;background:#dcfce7;padding:3px 9px;border-radius:99px;">Đúng 2 lần liên tiếp → ✅ Đã Khắc Phục</span>' +
          '</div>' +
          (st.mbToast ? '<div style="background:#dcfce7;border:2px solid #22c55e;color:#14532d;padding:8px 12px;border-radius:10px;font-weight:800;font-size:13px;margin-bottom:8px;">' + esc(st.mbToast) + '</div>' : '') +
          itemsHtml +
        '</div>';
      }
    } else {
      // TIER 2 WORKSPACE
      var lvlObj = (td.levels || []).find(function(x) { return x.id === st.activeLvl; }) || td.levels[0];
      var bank = (td.level_banks || {})[lvlObj.id] || {};
      var sk = st.activeSkill;

      if (cert === 'vstep' && sk === 'speaking') {
        accent = 'purple';
        var sList = bank.speaking || [], si = (st.subIdx || 0) % Math.max(1, sList.length), sDr = sList[si];
        var modeSw = '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:9px;">' +
          '<button type="button" id="ic3-vs-smode-prac" class="g10-set-btn' + (st.vstepSpkMode !== 'examiner' ? ' is-active' : '') + '" onclick="window.ic3State.vstep.vstepSpkMode=\'practice\';window._renderIntl3Certs();">🎤 Luyện Nói Từng Phần (Part 1–3)</button>' +
          '<button type="button" id="ic3-vs-smode-exam" class="g10-set-btn' + (st.vstepSpkMode === 'examiner' ? ' is-active' : '') + '" onclick="window.ic3VsExStage(1);">🎓 Phỏng Vấn Giám Khảo Ảo (Full 3 Parts • WPM • 1p/2p &amp; 1p/3p)</button>' +
        '</div>';
        var sNav = '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:9px;">' +
          sList.map(function(d, i) { return '<button type="button" class="g10-set-btn' + (i === si ? ' is-active' : '') + '" onclick="window.ic3State.vstep.subIdx=' + i + ';window._renderIntl3Certs();">Chủ Đề 0' + (i + 1) + '</button>'; }).join('') +
        '</div>';
        var spContent = st.vstepSpkMode === 'examiner'
          ? renderVstepExaminer(sDr)
          : ((typeof window.ltaRenderSpeakingSimHtml === 'function' ? window.ltaRenderSpeakingSimHtml('vstep', sDr) : '') + '<div id="g6-spk-result" style="margin-top:8px;"></div>');
        html = '<div class="ic3-ws-h" style="font-weight:800;font-size:14.2px;color:#5b21b6;margin-bottom:8px;">🎤 ' + esc(lvlObj.title) + ' — Speaking AI 3 Parts (' + esc(sDr.title) + ')</div>' +
          modeSw + sNav + spContent;
      } else if (cert === 'vstep' && sk === 'writing') {
        accent = 'amber';
        var wList = bank.writing || [], wi = (st.subIdx || 0) % Math.max(1, wList.length), wDr = wList[wi];
        var isT1 = String(wDr.task || '').indexOf('Task 1') !== -1;
        var targetW = isT1 ? 120 : 250;
        var wNav = '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:9px;">' +
          wList.map(function(w, i) { return '<button type="button" class="g10-set-btn' + (i === wi ? ' is-active' : '') + '" onclick="window.ic3State.vstep.subIdx=' + i + ';window._renderIntl3Certs();">' + esc(w.task.replace(' (Email/Letter)', '').replace(' (Essay)', '')) + ' • Đề ' + (i + 1) + '</button>'; }).join('') +
        '</div>';
        var edShell = (typeof window.ltaBuildWritingEditorShell === 'function') ? window.ltaBuildWritingEditorShell('vstep', wDr) : '';
        html = '<div class="ic3-ws-h" style="font-weight:800;font-size:14.2px;color:#b45309;margin-bottom:8px;">✍️ ' + esc(lvlObj.title) + ' — Writing Lab (Word Counter ≥' + targetW + ' từ + LanguageTool + Nâng Cấp Văn Phong B2–C1)</div>' +
          wNav +
          '<div style="background:#fffbeb;border-left:4px solid #d97706;border-radius:9px;padding:9px 11px;font-size:13.4px;font-weight:700;margin-bottom:8px;"><b>📋 [' + esc(wDr.task) + ' • Chuẩn ≥' + targetW + ' từ] ' + esc(wDr.title) + ':</b><br/>' + esc(wDr.prompt) + '</div>' +
          edShell +
          '<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:7px;">' +
            '<button type="button" id="ic3-vs-purple-btn" class="ic3-cta is-purple" style="padding:7px 13px;font-size:12.4px;" onclick="window.ic3VstepPurpleCheck()">✨ Bôi Tím &amp; Nâng Cấp Từ Vựng B2–C1 (1 Chạm)</button>' +
            '<button type="button" onclick="if(typeof window.openFreeWritingModal===\'function\')window.openFreeWritingModal(\'VSTEP Writing — \' + \'' + esc(wDr.title).replace(/'/g, "\\'") + '\');" style="background:#0ea5e9;color:#fff;border:none;border-bottom:3px solid #0369a1;padding:7px 12px;border-radius:10px;font-weight:800;font-size:12.2px;cursor:pointer;">📝 Mở Phòng Tự Viết 3 Lớp AI</button>' +
          '</div>' +
          '<div id="ic3-vs-purple-mount"></div>' +
          '<details style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:10px;padding:9px 11px;margin-top:8px;"><summary style="font-weight:900;color:#1d4ed8;cursor:pointer;">📖 Xem Bài Mẫu B1 &amp; B2/C1</summary>' +
            '<div style="margin-top:8px;font-size:13.2px;line-height:1.68;white-space:pre-line;"><b>🌱 Mẫu B1:</b>\n' + esc(wDr.b1_model || '') + '\n\n<b>🌿 Mẫu B2–C1:</b>\n' + esc(wDr.b2_model || '') + '</div>' +
          '</details>';
      } else if (cert === 'toeic' && ['p1', 'p2', 'p3', 'p4'].indexOf(sk) !== -1 && st.toeicLMode === 'dictation' && typeof window.icdRenderToeicDictationPanel === 'function') {
        var modeSwT = '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:9px;">' +
          '<button type="button" id="ic3-to-lmode-mcq" class="g10-set-btn" onclick="window.ic3State.toeic.toeicLMode=\'mcq\';window._renderIntl3Certs();">🎧 Luyện Nghe Trắc Nghiệm (' + sk.toUpperCase() + ')</button>' +
          '<button type="button" id="ic3-to-lmode-dict" class="g10-set-btn is-active" onclick="window.ic3State.toeic.toeicLMode=\'dictation\';window._renderIntl3Certs();">✍️ Nghe Chép Chính Tả (Dictation • 4 Giọng Mỹ/Anh/Úc/Canada)</button>' +
        '</div>';
        var dictDrills = (td.dictation && td.dictation[lvlObj.id]) || [];
        html = modeSwT + window.icdRenderToeicDictationPanel(dictDrills, lvlObj.short);
      } else {
        // MCQ Practice with Zero-Duplicate used_ids lock + Split-Screen (VSTEP Reading / TOEIC Part 6-7) + Eliminator (⊘)
        var fullQs = bank[sk] || [];
        var qs = Array.isArray(st.t2CustomQs) ? st.t2CustomQs : fullQs;
        var usedSet = new Set(window.intlUsedIds[cert].load());
        var doneInBucket = fullQs.filter(function(q) { return usedSet.has(q.id); }).length;
        var shuffleBar = '<div class="ic3-shuffle-bar">' +
          '<span style="font-size:12px;font-weight:800;color:#0369a1;">🔒 ' + esc(lvlObj.short) + ' • ' + esc(sk.toUpperCase()) + ' (' + doneInBucket + '/' + fullQs.length + ' câu đã làm • 0% trùng lặp)</span>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
            '<button type="button" id="ic3-smart-next-btn" class="ic3-shuffle-btn" onclick="window.ic3SmartNextDrill(\'' + cert + '\')">🔄 Đổi Bài Luyện Mới (Khóa Câu Đã Làm)</button>' +
            (doneInBucket > 0 ? '<button type="button" onclick="window.ic3ResetUsedHistory(\'' + cert + '\')" style="background:#fff;border:1.5px solid #94a3b8;color:#334155;padding:5px 9px;border-radius:9px;font-size:11.2px;font-weight:800;cursor:pointer;">↺ Reset lịch sử</button>' : '') +
          '</div>' +
        '</div>' + (st.t2CustomNote ? '<div id="ic3-custom-note" style="margin-bottom:8px;padding:6px 10px;background:#ecfdf5;border:1.5px solid #6ee7b7;border-radius:9px;font-size:12px;font-weight:800;color:#065f46;">' + esc(st.t2CustomNote) + '</div>' : '');

        var toeicLTop = '';
        if (cert === 'toeic' && ['p1', 'p2', 'p3', 'p4'].indexOf(sk) !== -1) {
          toeicLTop = '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">' +
            '<button type="button" id="ic3-to-lmode-mcq" class="g10-set-btn is-active" onclick="window.ic3State.toeic.toeicLMode=\'mcq\';window._renderIntl3Certs();">🎧 Luyện Nghe Trắc Nghiệm (' + sk.toUpperCase() + ')</button>' +
            '<button type="button" id="ic3-to-lmode-dict" class="g10-set-btn" onclick="window.ic3State.toeic.toeicLMode=\'dictation\';window._renderIntl3Certs();">✍️ Nghe Chép Chính Tả (Dictation • 4 Giọng Mỹ/Anh/Úc/Canada)</button>' +
          '</div>' + (typeof window.icdRenderToeicAccentBar === 'function' ? window.icdRenderToeicAccentBar() : '');
        }

        var svgChevL = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>';
        var svgChevR = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>';
        var svgChevDW = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';
        var svgSpinW = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>';

        // Split-Screen Reading for VSTEP Reading & TOEIC Part 6–7!
        var useSplit = ((cert === 'vstep' && sk === 'reading') || (cert === 'toeic' && (sk === 'p6' || sk === 'p7'))) && typeof window.ltaRenderCdReadingShell === 'function';
        var unifiedNav = '';
        if (useSplit) {
          var groups = groupByPassage(qs).filter(function(g) { return g.passage && g.passage.trim().length > 20; });
          if (groups.length) {
            var pi = Math.max(0, Math.min(groups.length - 1, Number(st.passageIdx) || 0));
            var grp = groups[pi];
            window._ic3CurT2Qs = grp.qs;
            var gOk = grp.qs.filter(function(q, i) { return st.t2Ans[i] === q.ans; }).length;
            var pOpts = groups.map(function(g, i) {
              var n2 = (i < 9 ? '0' : '') + (i + 1);
              var t2 = (groups.length < 10 ? '0' : '') + groups.length;
              return '<option value="' + i + '"' + (i === pi ? ' selected' : '') + '>Bài ' + n2 + '/' + t2 + ' • ' + cert.toUpperCase() + ' ' + sk.toUpperCase() + ' (' + g.qs.length + ' câu)</option>';
            }).join('');
            unifiedNav = '<div class="edtech-nav-bar" id="ic3-unified-nav">' +
              '<div class="edtech-nav-group">' +
                '<button type="button" class="edtech-nav-arrow"' + (pi <= 0 ? ' disabled' : '') + ' onclick="window.ic3State.' + cert + '.passageIdx=' + (pi - 1) + ';window.ic3State.' + cert + '.t2Ans={};window.ic3State.' + cert + '.t2Graded=false;window._renderIntl3Certs();">' + svgChevL + '</button>' +
                '<div class="edtech-select-3d-wrap">' +
                  '<select id="ic3-lesson-sel" class="edtech-select-3d" onchange="window.ic3State.' + cert + '.passageIdx=Number(this.value)||0;window.ic3State.' + cert + '.t2Ans={};window.ic3State.' + cert + '.t2Graded=false;window._renderIntl3Certs();">' + pOpts + '</select>' +
                  '<span class="edtech-select-3d-badge" aria-hidden="true">' + svgChevDW + '</span>' +
                '</div>' +
                '<button type="button" class="edtech-nav-arrow"' + (pi >= groups.length - 1 ? ' disabled' : '') + ' onclick="window.ic3State.' + cert + '.passageIdx=' + (pi + 1) + ';window.ic3State.' + cert + '.t2Ans={};window.ic3State.' + cert + '.t2Graded=false;window._renderIntl3Certs();">' + svgChevR + '</button>' +
              '</div>' +
              '<button type="button" id="ic3-smart-next-btn" class="edtech-inf-btn" onclick="window.ic3SmartNextDrill(\'' + cert + '\')">' + svgSpinW + '<span>Sinh Bài Mới Vô Hạn</span></button>' +
            '</div>';
            var gBtn = '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;">' +
              '<button type="button" id="ic3-t2-grade-btn" class="ic3-cta is-green" onclick="window.ic3GradeT2(\'' + cert + '\')">✅ Chấm Điểm &amp; Mở Dẫn Chứng Trong Bài</button>' +
              (st.t2Graded ? '<span style="font-weight:900;color:#15803d;font-size:13.6px;">🏆 Đạt ' + gOk + '/' + grp.qs.length + ' câu!</span>' : '') +
            '</div>';
            accent = cert === 'vstep' ? 'emerald' : (sk === 'p6' ? 'purple' : 'amber');
            html = unifiedNav + (st.t2CustomNote ? '<div id="ic3-custom-note" style="margin-bottom:8px;padding:6px 10px;background:#ecfdf5;border:1.5px solid #6ee7b7;border-radius:9px;font-size:12px;font-weight:800;color:#065f46;">' + esc(st.t2CustomNote) + '</div>' : '') + window.ltaRenderCdReadingShell('ic3_cd_t2', cert.toUpperCase() + ' ' + sk.toUpperCase() + ' — Bài Đọc 0' + (pi + 1), grp.passage, grp.qs, st.t2Ans, st.t2Graded, 'ic3PickT2', gBtn, { cert: cert, enableElim: true, startIdx: 0 });
          } else {
            useSplit = false;
          }
        }
        if (!useSplit) {
          accent = (sk === 'reading' || sk === 'info' || sk === 'p5') ? 'emerald' : ((sk === 'conv' || sk === 'p6') ? 'purple' : ((sk === 'expr' || sk === 'p7') ? 'amber' : 'blue'));
          // Chunk into clean 5-question lessons navigable via unified [◀] + [Dropdown 3D ⌄] + [▶]
          var chunkSz = 5;
          var totalSets = Math.max(1, Math.ceil(qs.length / chunkSz));
          var curSet = Math.max(0, Math.min(totalSets - 1, Number(st.passageIdx) || 0));
          var shownSetQs = qs.slice(curSet * chunkSz, (curSet + 1) * chunkSz);
          if (!shownSetQs.length) shownSetQs = qs;
          var setOpts = Array.from({ length: totalSets }, function(_, idx) {
            var n2 = (idx < 9 ? '0' : '') + (idx + 1);
            var t2 = (totalSets < 10 ? '0' : '') + totalSets;
            return '<option value="' + idx + '"' + (idx === curSet ? ' selected' : '') + '>Bài ' + n2 + '/' + t2 + ' • ' + esc(lvlObj.short) + ' (' + sk.toUpperCase() + ')</option>';
          }).join('');
          unifiedNav = '<div class="edtech-nav-bar" id="ic3-unified-nav">' +
            '<div class="edtech-nav-group">' +
              '<button type="button" class="edtech-nav-arrow"' + (curSet <= 0 ? ' disabled' : '') + ' onclick="window.ic3State.' + cert + '.passageIdx=' + (curSet - 1) + ';window.ic3State.' + cert + '.t2Ans={};window.ic3State.' + cert + '.t2Graded=false;window._renderIntl3Certs();">' + svgChevL + '</button>' +
              '<div class="edtech-select-3d-wrap">' +
                '<select id="ic3-lesson-sel" class="edtech-select-3d" onchange="window.ic3State.' + cert + '.passageIdx=Number(this.value)||0;window.ic3State.' + cert + '.t2Ans={};window.ic3State.' + cert + '.t2Graded=false;window._renderIntl3Certs();">' + setOpts + '</select>' +
                '<span class="edtech-select-3d-badge" aria-hidden="true">' + svgChevDW + '</span>' +
              '</div>' +
              '<button type="button" class="edtech-nav-arrow"' + (curSet >= totalSets - 1 ? ' disabled' : '') + ' onclick="window.ic3State.' + cert + '.passageIdx=' + (curSet + 1) + ';window.ic3State.' + cert + '.t2Ans={};window.ic3State.' + cert + '.t2Graded=false;window._renderIntl3Certs();">' + svgChevR + '</button>' +
            '</div>' +
            '<button type="button" id="ic3-smart-next-btn" class="edtech-inf-btn" onclick="window.ic3SmartNextDrill(\'' + cert + '\')">' + svgSpinW + '<span>Sinh Bài Mới Vô Hạn</span></button>' +
          '</div>';
          window._ic3CurT2Qs = shownSetQs;
          var ok = shownSetQs.filter(function(q, i) { return st.t2Ans[i] === q.ans; }).length;
          var allowElim = isSat || (cert === 'toeic' && ['p5', 'p6', 'p7'].indexOf(sk) !== -1) || (cert === 'vstep' && sk === 'reading');
          html = toeicLTop + unifiedNav + (st.t2CustomNote ? '<div id="ic3-custom-note" style="margin-bottom:8px;padding:6px 10px;background:#ecfdf5;border:1.5px solid #6ee7b7;border-radius:9px;font-size:12px;font-weight:800;color:#065f46;">' + esc(st.t2CustomNote) + '</div>' : '') +
            renderMcqList(cert, shownSetQs, st.t2Ans, st.t2Graded, 'ic3PickT2', 'ic3_t2', allowElim, 0, true) +
            '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:10px;">' +
              '<button type="button" id="ic3-t2-grade-btn" class="ic3-cta is-green" onclick="window.ic3GradeT2(\'' + cert + '\')">✅ Chấm Điểm, Khóa Câu Đã Làm &amp; Lưu Lỗi Sai</button>' +
              (st.t2Graded ? '<span style="font-weight:900;color:#15803d;font-size:13.8px;">🏆 Đạt ' + ok + '/' + shownSetQs.length + ' câu!</span>' : '') +
            '</div>';
        }
      }
    }

    return '<section id="ic3-detail-workspace" data-accent="' + accent + '">' + html + '</section>';
  }

  // ==================== MOUNT & SYNC ====================
  window._renderIntl3Certs = function() {
    var cert = String(window.curGMasterGrade || '');
    if (cert !== 'sat' && cert !== 'vstep' && cert !== 'toeic') return;
    var root = document.getElementById('ic3-root'), m = getMaster(cert);
    if (!root || !m || !m.tier_data) return;
    var st = window.ic3State[cert];
    root.innerHTML = renderTier1(cert, m, st) + renderTier2(cert, m, st) + renderTier3(cert, m, st) + renderWorkspace(cert, m, st);
    if (typeof window.ltaSyncFocusView === 'function') window.ltaSyncFocusView();
  };

  window._syncIntl3Certs = function() {
    injectStyles();
    var cert = String(window.curGMasterGrade || '');
    var isTarget = (cert === 'sat' || cert === 'vstep' || cert === 'toeic');
    var m = isTarget ? getMaster(cert) : null;
    var active = isTarget && !!(m && m.tier_data);

    var strip = document.getElementById('g6-road-strip');
    var tabsBar = document.getElementById('g6-tabs-bar');
    var stageBody = document.getElementById('g6-stage-body');
    var titleEl = document.getElementById('g6-master-title');
    var cardBox = stageBody ? stageBody.parentNode : document.getElementById('g6-roadmap-box');
    var root = document.getElementById('ic3-root');

    if (!active) {
      stopAllCertTimers();
      if (root) root.style.display = 'none';
      if (cert !== 'ielts' && !(cert === 'daihoc' && window.dhT3State && window.dhT3State.activeMode) && !(cert === '10' && window.g10T3State && window.g10T3State.examActive)) {
        if (strip) strip.style.display = '';
        if (tabsBar) tabsBar.style.display = '';
        if (stageBody) stageBody.style.display = '';
      }
      return;
    }

    if (titleEl) titleEl.innerHTML = CERT_META[cert].banner;
    if (strip) strip.style.display = 'none';
    if (tabsBar) tabsBar.style.display = 'none';
    if (stageBody) { stageBody.innerHTML = ''; stageBody.style.display = 'none'; }

    if (!root && cardBox) {
      root = document.createElement('div');
      root.id = 'ic3-root';
      cardBox.appendChild(root);
    }
    if (root) {
      root.style.display = 'flex';
      window._renderIntl3Certs();
      window.intlMistakeBanks[cert].syncFromCloud(function() {
        if (String(window.curGMasterGrade) === cert) {
          window.intlMistakeBanks[cert].updateBadges(window.intlMistakeBanks[cert].load().length);
        }
      });
    }
  };

  function installHooks() {
    if (typeof window.switchMasterGrade === 'function' && !window._ic3HookedSw) {
      var origSw = window.switchMasterGrade;
      window.switchMasterGrade = function() {
        var r = origSw.apply(this, arguments);
        setTimeout(window._syncIntl3Certs, 55);
        setTimeout(window._syncIntl3Certs, 350);
        return r;
      };
      window._ic3HookedSw = true;
    }
    if (typeof window.renderG6Content === 'function' && !window._ic3HookedRg6) {
      var origRg = window.renderG6Content;
      window.renderG6Content = function() {
        var g = String(window.curGMasterGrade || '');
        if ((g === 'sat' || g === 'vstep' || g === 'toeic') && getMaster(g) && getMaster(g).tier_data) {
          window._syncIntl3Certs();
          return;
        }
        return origRg.apply(this, arguments);
      };
      window._ic3HookedRg6 = true;
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function() { setTimeout(installHooks, 260); });
  else setTimeout(installHooks, 260);
  setTimeout(installHooks, 1000);
})();
