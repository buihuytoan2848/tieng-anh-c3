// ============================================================================
// ielts_3tier_engine.js (v108)
// Closed-Loop 3-Tier IELTS Architecture for LuyenTiengAnh365.com:
//   - Tier 1: Quick 20-Min Entry Placement Test -> Band Diagnostic + Auto Tier-2 Glow
//   - Tier 2: 5-Level Band Progression (4.0-5.0 -> 8.0-9.0) x 5 Color-Coded Skill Tabs + Level-Up
//   - Tier 3 (Directly below Tier 2): Cambridge Full 4-Skill Mock | Infinite Generator
//             | Trap Handbook | Per-Account Mistake Bank (Firebase + localStorage)
//   - Detail Workspace (#ielts-detail-workspace): Cleanly below all 3 Tiers!
// ============================================================================
(function() {
  'use strict';

  var I3_ICO_HEAD = '<svg class="i3-svg-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>';
  var I3_ICO_BOOK = '<svg class="i3-svg-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>';
  var I3_ICO_MIC = '<svg class="i3-svg-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>';
  var I3_ICO_PEN = '<svg class="i3-svg-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>';
  var I3_ICO_WRENCH = '<svg class="i3-svg-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>';
  var I3_ICO_LIST = '<svg class="i3-svg-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>';
  var I3_ICO_CHEV_L = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>';
  var I3_ICO_CHEV_R = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>';
  var I3_ICO_CHEV_D_W = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';
  var I3_ICO_SPIN_W = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>';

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

  function pctToIeltsBand(pct) {
    if (pct >= 0.94) return 9.0;
    if (pct >= 0.87) return 8.5;
    if (pct >= 0.80) return 8.0;
    if (pct >= 0.72) return 7.5;
    if (pct >= 0.64) return 7.0;
    if (pct >= 0.56) return 6.5;
    if (pct >= 0.48) return 6.0;
    if (pct >= 0.40) return 5.5;
    if (pct >= 0.30) return 5.0;
    if (pct >= 0.20) return 4.5;
    return 4.0;
  }

  function roundHalfBand(val) {
    return Math.min(9.0, Math.max(4.0, Math.round(val * 2) / 2));
  }

  function bandToRecommendedTier(band) {
    if (band < 5.0) return 'b45';
    if (band < 6.0) return 'b56';
    if (band < 7.0) return 'b67';
    if (band < 8.0) return 'b78';
    return 'b89';
  }

  function simpleHash(str) {
    var h = 5381;
    var s = String(str || '');
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h) + s.charCodeAt(i);
    return 'm_' + Math.abs(h).toString(36);
  }

  // ==================== PER-ACCOUNT IELTS MISTAKE BANK + FIREBASE SYNC ====================
  function getCurUid() {
    try { return (localStorage.getItem('fb_cur_username') || '').trim(); } catch (e) { return ''; }
  }
  function getFbDb() {
    return window.FB_CUSTOM_DB || window.FB_DB || null;
  }

  window.ieltsMistakeBank = {
    getUid: getCurUid,
    storageKey: function() {
      var u = getCurUid();
      return 'lta_ielts_mistakes_' + (u || 'guest');
    },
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
      var uid = getCurUid();
      var db = getFbDb();
      if (uid && db && !window.FB_SESSION_LOCKED) {
        try {
          db.ref('users/' + uid + '/ielts_mistakes').set({
            items: clean,
            count: clean.length,
            updatedAt: Date.now()
          }).catch(function() {});
        } catch (e) {}
      }
      return clean;
    },
    syncFromCloud: function(cb) {
      var self = this;
      var uid = getCurUid();
      var db = getFbDb();
      if (!uid || !db) {
        self.updateBadges(self.load().length);
        if (typeof cb === 'function') cb(self.load());
        return;
      }
      try {
        db.ref('users/' + uid + '/ielts_mistakes').once('value').then(function(snap) {
          var val = snap && snap.val ? snap.val() : null;
          var remote = (val && Array.isArray(val.items)) ? val.items : [];
          var local = self.load();
          var map = {};
          remote.forEach(function(it) { if (it && it.id) map[it.id] = it; });
          local.forEach(function(it) {
            if (!it || !it.id) return;
            if (!map[it.id] || (it.updatedAt || 0) >= (map[it.id].updatedAt || 0)) {
              map[it.id] = it;
            }
          });
          var merged = Object.keys(map).map(function(k) { return map[k]; })
            .filter(function(it) { return (it.streak || 0) < 2; })
            .sort(function(a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
          try { localStorage.setItem(self.storageKey(), JSON.stringify(merged)); } catch (e) {}
          self.updateBadges(merged.length);
          if (typeof cb === 'function') cb(merged);
        }).catch(function() {
          self.updateBadges(self.load().length);
          if (typeof cb === 'function') cb(self.load());
        });
      } catch (e) {
        self.updateBadges(self.load().length);
      }
    },
    record: function(item) {
      if (!item) return;
      var id = item.id || simpleHash((item.skill || '') + '|' + (item.q || item.word || item.detail || ''));
      var list = this.load();
      var idx = list.findIndex(function(x) { return x.id === id; });
      var entry = {
        id: id,
        skill: item.skill || 'Reading',
        qType: item.qType || 'Reading Comprehension',
        q: item.q || '',
        passage: item.passage || '',
        audioScript: item.audioScript || '',
        opts: Array.isArray(item.opts) ? item.opts.slice() : [],
        ans: (typeof item.ans === 'number') ? item.ans : 0,
        exp: item.exp || '',
        word: item.word || '',
        detail: item.detail || '',
        streak: 0,
        wrongCount: idx >= 0 ? ((list[idx].wrongCount || 1) + 1) : 1,
        updatedAt: Date.now()
      };
      if (idx >= 0) list[idx] = entry;
      else list.unshift(entry);
      this.save(list);
      return entry;
    },
    recordQuestionMistake: function(qObj) {
      if (!qObj || !qObj.q) return;
      var isL = String(qObj.sec || '').toLowerCase().indexOf('listen') !== -1 || !!qObj.audioScript;
      return this.record({
        id: qObj.id || simpleHash('q|' + qObj.q),
        skill: isL ? 'Listening' : 'Reading',
        qType: qObj.qType || (isL ? 'Listening Detail' : 'Reading Comprehension'),
        q: qObj.q,
        passage: qObj.passage || '',
        audioScript: qObj.audioScript || '',
        opts: qObj.opts || [],
        ans: qObj.ans,
        exp: qObj.exp || ''
      });
    },
    recordSpeakingMistake: function(word, contextSent, pct) {
      if (!word) return;
      return this.record({
        id: simpleHash('spk|' + String(word).toLowerCase()),
        skill: 'Speaking',
        qType: 'Phát âm',
        word: String(word).trim(),
        q: 'Phát âm chuẩn từ/cụm từ học thuật: "' + String(word).trim() + '"',
        detail: contextSent ? ('Ngữ cảnh: ' + contextSent + (pct !== undefined ? (' (Lần trước: ' + pct + '%)') : '')) : '',
        exp: '🔑 Mẹo phát âm IELTS: Nhấn đúng trọng âm, bật rõ âm cuối (ending sounds /s/, /t/, /d/, /k/) và luyện lại câu mẫu 2 lần liên tiếp để xóa lỗi.'
      });
    },
    recordWritingMistake: function(badSeg, suggestion, message) {
      if (!badSeg && !message) return;
      var keyStr = String(badSeg || message).slice(0, 60);
      return this.record({
        id: simpleHash('wrt|' + keyStr.toLowerCase()),
        skill: 'Writing',
        qType: 'Ngữ pháp Writing',
        q: badSeg ? ('Lỗi ngữ pháp Writing: "' + badSeg + '"' + (suggestion ? (' → Gợi ý sửa: "' + suggestion + '"') : '')) : ('Lỗi Writing: ' + message),
        detail: message || '',
        word: suggestion || '',
        exp: '🔑 Lưu ý GRA (Grammatical Range & Accuracy): Sửa chuẩn cụm từ trên và viết lại câu hoàn chỉnh đúng ngữ pháp 2 lần liên tiếp để khắc phục triệt để.'
      });
    },
    recordDrillResult: function(id, isCorrect) {
      var list = this.load();
      var idx = list.findIndex(function(x) { return x.id === id; });
      if (idx < 0) return { resolved: false, streak: 0, remaining: list.length };
      if (isCorrect) {
        list[idx].streak = (list[idx].streak || 0) + 1;
        list[idx].updatedAt = Date.now();
        if (list[idx].streak >= 2) {
          var resolvedItem = list.splice(idx, 1)[0];
          this.save(list);
          return { resolved: true, item: resolvedItem, streak: 2, remaining: list.length };
        }
        this.save(list);
        return { resolved: false, item: list[idx], streak: list[idx].streak, remaining: list.length };
      } else {
        list[idx].streak = 0;
        list[idx].wrongCount = (list[idx].wrongCount || 1) + 1;
        list[idx].updatedAt = Date.now();
        this.save(list);
        return { resolved: false, item: list[idx], streak: 0, remaining: list.length };
      }
    },
    updateBadges: function(cnt) {
      document.querySelectorAll('.ielts-mb-cnt-badge').forEach(function(el) {
        el.textContent = String(cnt);
      });
    }
  };

  // ==================== STATE ====================
  function loadSavedDiag() {
    try {
      var k = 'lta_ielts_diag_' + (getCurUid() || 'guest');
      return JSON.parse(localStorage.getItem(k) || 'null');
    } catch (e) { return null; }
  }
  function saveDiag(obj) {
    try {
      var k = 'lta_ielts_diag_' + (getCurUid() || 'guest');
      localStorage.setItem(k, JSON.stringify(obj));
    } catch (e) {}
  }
  function loadMasteredBands() {
    try {
      var k = 'lta_ielts_bands_ok_' + (getCurUid() || 'guest');
      return JSON.parse(localStorage.getItem(k) || '{}') || {};
    } catch (e) { return {}; }
  }
  function markMasteredBand(bandId, bandVal) {
    var m = loadMasteredBands();
    m[bandId] = bandVal;
    try {
      var k = 'lta_ielts_bands_ok_' + (getCurUid() || 'guest');
      localStorage.setItem(k, JSON.stringify(m));
    } catch (e) {}
  }
  function loadBandScores() {
    try {
      var k = 'lta_ielts_band_scores_' + (getCurUid() || 'guest');
      return JSON.parse(localStorage.getItem(k) || '{}') || {};
    } catch (e) { return {}; }
  }
  function saveBandScore(bandId, drillId, score10) {
    if (!bandId || !drillId) return;
    var sc = loadBandScores();
    var prev = sc[drillId];
    var best = prev && typeof prev.score10 === 'number' ? Math.max(prev.score10, score10) : score10;
    sc[drillId] = { bandId: bandId, score10: Math.round(best * 10) / 10, at: Date.now() };
    try {
      var k = 'lta_ielts_band_scores_' + (getCurUid() || 'guest');
      localStorage.setItem(k, JSON.stringify(sc));
    } catch (e) {}
  }
  function computeBandReadiness(bandId) {
    var pxMap = { b45: 'B45_', b56: 'B56_', b67: 'B67_', b78: 'B78_', b89: 'B89_' };
    var px = pxMap[bandId] || '';
    var doneMap = loadDoneDrills();
    var scoreMap = loadBandScores();
    var doneIds = {};
    Object.keys(doneMap).forEach(function(id) { if (px && id.indexOf(px) === 0) doneIds[id] = true; });
    Object.keys(scoreMap).forEach(function(id) {
      if ((scoreMap[id] && scoreMap[id].bandId === bandId) || (px && id.indexOf(px) === 0)) doneIds[id] = true;
    });
    var ids = Object.keys(doneIds);
    var doneCnt = ids.length;
    if (!doneCnt) return { doneCnt: 0, avg10: 0, pct: 0, ready: false };
    var sum = 0;
    ids.forEach(function(id) {
      sum += (scoreMap[id] && typeof scoreMap[id].score10 === 'number') ? scoreMap[id].score10 : 8.0;
    });
    var avg10 = Math.round((sum / doneCnt) * 10) / 10;
    var volPart = Math.min(1, doneCnt / 10) * 50;
    var scPart = Math.min(1, avg10 / 7.5) * 50;
    var pct = Math.min(100, Math.round(volPart + scPart));
    return { doneCnt: doneCnt, avg10: avg10, pct: pct, ready: doneCnt >= 10 && avg10 >= 7.5 };
  }

  window.ielts3State = {
    // Active detail workspace pane below all 3 tiers: default to Tier 3 Cambridge 01->20 open immediately!
    activePane: 'tier3',

    // Tier 1 Placement
    plActive: false,
    plSecLeft: 1200,
    plTimerId: null,
    plAns: {},
    plSpkScores: {}, // idx -> 0..100
    plGraded: false,
    plResult: loadSavedDiag(),

    // Tier 2 Band Progression (5 Independent Band Banks — 0% Overlap)
    recommendedBandId: (loadSavedDiag() && loadSavedDiag().recommendedBandId) ? loadSavedDiag().recommendedBandId : '',
    activeBandId: (loadSavedDiag() && loadSavedDiag().recommendedBandId) ? loadSavedDiag().recommendedBandId : 'b45',
    activeTopicId: '',
    activeSkill: 'listening', // listening | reading | speaking | writing | freewrite | levelup
    t2ListenMode: 'mcq', // mcq | dictation
    t2SpeakMode: 'practice', // practice | examiner
    t2DrillIdx: { listening: 0, reading: 0, speaking: 0, writing: 0 },
    t2InfDrill: null, // dynamically generated infinite drill for active band/skill
    t2InfSeed: 100,
    t2ShuffledQs: null,
    t2ShuffleKey: '',
    t2Ans: {},
    t2Graded: false,
    t2LvlQs: [],
    t2LvlAns: {},
    t2LvlGraded: false,

    // Tier 3 Arena (Default open: 'cambridge' so Cam 01..20 + 10 Topics + Split-Screen appear immediately!)
    t3Tool: 'cambridge', // '' | 'cambridge' | 'infinite' | 'traps' | 'mistakes'
    camIdx: 0,
    camAns: {},
    camSpkBand: 6.0,
    camWrtBand: 6.0,
    camGraded: false,
    camSecLeft: 3600,
    camTimerId: null,

    infSkill: 'both', // both | listening | reading
    infSeed: 1,
    infQs: [],
    infAns: {},
    infGraded: false,

    mbFilter: 'all',
    mbToast: '',
    mbDrillState: {} // id -> { picked, lastMsg }
  };

  function stopTimers() {
    if (window.ielts3State.plTimerId) { clearInterval(window.ielts3State.plTimerId); window.ielts3State.plTimerId = null; }
    if (window.ielts3State.camTimerId) { clearInterval(window.ielts3State.camTimerId); window.ielts3State.camTimerId = null; }
  }

  // ==================== STYLES ====================
  function injectIelts3Styles() {
    if (document.getElementById('lta-ielts-3tier-css')) return;
    var st = document.createElement('style');
    st.id = 'lta-ielts-3tier-css';
    st.textContent = [
      '#ielts-3tier-root { display:flex; flex-direction:column; gap:14px; font-family:"Lexend","Plus Jakarta Sans",sans-serif; }',
      '.i3-svg-ico { display:inline-block; vertical-align:-2px; flex-shrink:0; margin-right:4px; }',
      '.i3-tier { border-radius:18px; padding:14px 15px; position:relative; box-sizing:border-box; transition:box-shadow .2s; }',
      /* Tier 1: Placement — Ice Emerald-Sky Gradient Glass Card */
      '#ielts-tier1-wrap { background:linear-gradient(135deg,#f0f9ff 0%,#e0f2fe 100%); border:2px solid #38bdf8; border-bottom:5px solid #0284c7; box-shadow:0 10px 24px rgba(2,132,199,0.14); }',
      /* Tier 2: 5-Band Roadmap — Soft Emerald Gradient Glass Card */
      '#ielts-tier2-wrap { background:linear-gradient(135deg,#ffffff 0%,#ecfdf5 100%); border:2px solid #34d399; border-bottom:5px solid #059669; box-shadow:0 10px 24px rgba(5,150,105,0.13); }',
      /* Tier 3: Simulation & Mistake Bank — Royal Lavender Gradient Glass Card */
      '#ielts-tier3-wrap { background:linear-gradient(135deg,#f5f3ff 0%,#ede9fe 100%); border:2px solid #a78bfa; border-bottom:5px solid #6d28d9; box-shadow:0 10px 26px rgba(109,40,217,0.14); }',
      /* Detail Workspace cleanly below all 3 Tiers */
      '#ielts-detail-workspace { border-radius:18px; padding:14px 15px; background:linear-gradient(180deg,#ffffff 0%,#f8fafc 100%); border:2px solid #cbd5e1; border-top:4px solid #0284c7; border-bottom:5px solid #94a3b8; box-shadow:0 12px 28px rgba(15,23,42,0.09); box-sizing:border-box; }',
      '#ielts-detail-workspace[data-accent="listening"] { border-color:#7dd3fc; border-top-color:#0284c7; border-bottom-color:#0369a1; }',
      '#ielts-detail-workspace[data-accent="reading"]   { border-color:#6ee7b7; border-top-color:#059669; border-bottom-color:#047857; }',
      '#ielts-detail-workspace[data-accent="speaking"]  { border-color:#c4b5fd; border-top-color:#7c3aed; border-bottom-color:#5b21b6; }',
      '#ielts-detail-workspace[data-accent="writing"]   { border-color:#fcd34d; border-top-color:#d97706; border-bottom-color:#b45309; }',
      '#ielts-detail-workspace[data-accent="freewrite"] { border-color:#fda4af; border-top-color:#e11d48; border-bottom-color:#be123c; }',
      '#ielts-detail-workspace[data-accent="tier1"]     { border-color:#38bdf8; border-top-color:#0284c7; border-bottom-color:#0284c7; }',
      '#ielts-detail-workspace[data-accent="tier3"]     { border-color:#a78bfa; border-top-color:#6d28d9; border-bottom-color:#6d28d9; }',
      '.i3-head { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px; }',
      '.i3-title { font-family:"Plus Jakarta Sans",sans-serif; font-weight:800; font-size:15.5px; color:#0f172a; line-height:1.3; }',
      '.i3-sub { font-size:12.2px; color:#475569; font-weight:600; margin-top:2px; }',
      '.i3-cta-btn { position:relative; overflow:hidden; display:inline-flex; align-items:center; justify-content:center; gap:7px; padding:10px 16px; border-radius:12px; border:none; border-bottom:4px solid #0369a1; background:linear-gradient(135deg,#0ea5e9,#2563eb); color:#fff; font-family:"Plus Jakarta Sans",sans-serif; font-weight:800; font-size:13.2px; cursor:pointer; box-shadow:0 5px 15px rgba(37,99,235,0.28); transition:transform .1s; white-space:nowrap; }',
      '.i3-cta-btn:active { transform:translateY(2px); }',
      /* Shimmer light-sweep animation on Tier 1 Placement CTA */
      '@keyframes i3ShimmerSweep { 0% { transform:translateX(-140%) skewX(-22deg); } 55%,100% { transform:translateX(260%) skewX(-22deg); } }',
      '#ielts-pl-start-btn::after { content:""; position:absolute; top:0; left:0; width:46%; height:100%; background:linear-gradient(90deg,rgba(255,255,255,0) 0%,rgba(255,255,255,0.45) 50%,rgba(255,255,255,0) 100%); animation:i3ShimmerSweep 2.6s ease-in-out infinite; pointer-events:none; }',
      '.i3-cta-btn.is-green { background:linear-gradient(135deg,#10b981,#059669); border-bottom-color:#065f46; box-shadow:0 5px 14px rgba(5,150,105,0.28); }',
      '.i3-cta-btn.is-amber { background:linear-gradient(135deg,#f59e0b,#d97706); border-bottom-color:#92400e; box-shadow:0 5px 14px rgba(217,119,6,0.28); }',
      '.i3-cta-btn.is-rose { background:linear-gradient(135deg,#f43f5e,#e11d48); border-bottom-color:#9f1239; box-shadow:0 5px 14px rgba(225,29,72,0.28); }',
      /* 5 Band Cards Grid — Pro 3D Multicolor Borders + Shimmer Sweep (v118) */
      '.i3-band-grid { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:8px; margin-bottom:10px; }',
      '.i3-bcard { position:relative; overflow:hidden; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:3px; padding:10px 7px; min-height:82px; border-radius:15px; border:2px solid #cbd5e1; border-bottom:4px solid #94a3b8; background:#ffffff; color:#0f172a; cursor:pointer; font-family:"Plus Jakarta Sans",sans-serif; transition:transform .14s, box-shadow .18s, filter .18s; }',
      '.i3-bcard::after { content:""; position:absolute; top:0; left:-130%; width:55%; height:100%; background:linear-gradient(100deg,rgba(255,255,255,0) 0%,rgba(255,255,255,0.52) 50%,rgba(255,255,255,0) 100%); transform:skewX(-20deg); transition:left .55s ease; pointer-events:none; }',
      '.i3-bcard:hover::after { left:165%; }',
      '.i3-bcard:hover { transform:translateY(-2px); box-shadow:0 9px 20px rgba(15,23,42,0.14); }',
      /* Distinct Pastel Gradient + Thick 2px Border + 4px 3D Bevel per Band (Inactive) */
      '.i3-bcard[data-band="b45"] { background:linear-gradient(155deg,#ffffff 0%,#ecfdf5 100%); border:2px solid #10b981; border-bottom:4px solid #059669; box-shadow:0 4px 12px rgba(16,185,129,0.14); }',
      '.i3-bcard[data-band="b56"] { background:linear-gradient(155deg,#ffffff 0%,#f0f9ff 100%); border:2px solid #0ea5e9; border-bottom:4px solid #0284c7; box-shadow:0 4px 12px rgba(14,165,233,0.14); }',
      '.i3-bcard[data-band="b67"] { background:linear-gradient(155deg,#ffffff 0%,#eef2ff 100%); border:2px solid #6366f1; border-bottom:4px solid #4f46e5; box-shadow:0 4px 12px rgba(99,102,241,0.14); }',
      '.i3-bcard[data-band="b78"] { background:linear-gradient(155deg,#ffffff 0%,#fffbeb 100%); border:2px solid #f59e0b; border-bottom:4px solid #d97706; box-shadow:0 4px 12px rgba(245,158,11,0.15); }',
      '.i3-bcard[data-band="b89"] { background:linear-gradient(155deg,#ffffff 0%,#fdf2f8 100%); border:2px solid #ec4899; border-bottom:4px solid #be185d; box-shadow:0 4px 12px rgba(236,72,153,0.15); }',
      '.i3-bcard[data-band="b45"] .i3-bname { color:#065f46; }',
      '.i3-bcard[data-band="b56"] .i3-bname { color:#0369a1; }',
      '.i3-bcard[data-band="b67"] .i3-bname { color:#3730a3; }',
      '.i3-bcard[data-band="b78"] .i3-bname { color:#92400e; }',
      '.i3-bcard[data-band="b89"] .i3-bname { color:#9d174d; }',
      /* Vivid Luminous Gradient + Pure White Text when Active */
      '.i3-bcard.is-active { color:#fff !important; transform:translateY(-2px); }',
      '.i3-bcard.is-active .i3-bname { color:#fff !important; }',
      '.i3-bcard.is-active .i3-bsub { color:rgba(255,255,255,0.92) !important; }',
      '.i3-bcard.is-active[data-band="b45"] { background:linear-gradient(135deg,#10b981,#059669); border-color:#6ee7b7; border-bottom-color:#065f46; box-shadow:0 0 0 3px rgba(16,185,129,0.28), 0 8px 20px rgba(5,150,105,0.36); }',
      '.i3-bcard.is-active[data-band="b56"] { background:linear-gradient(135deg,#0ea5e9,#0284c7); border-color:#7dd3fc; border-bottom-color:#075985; box-shadow:0 0 0 3px rgba(14,165,233,0.28), 0 8px 20px rgba(2,132,199,0.36); }',
      '.i3-bcard.is-active[data-band="b67"] { background:linear-gradient(135deg,#6366f1,#4f46e5); border-color:#a5b4fc; border-bottom-color:#3730a3; box-shadow:0 0 0 3px rgba(99,102,241,0.28), 0 8px 20px rgba(79,70,229,0.36); }',
      '.i3-bcard.is-active[data-band="b78"] { background:linear-gradient(135deg,#f59e0b,#d97706); border-color:#fde68a; border-bottom-color:#92400e; box-shadow:0 0 0 3px rgba(245,158,11,0.30), 0 8px 20px rgba(217,119,6,0.38); }',
      '.i3-bcard.is-active[data-band="b89"] { background:linear-gradient(135deg,#ec4899,#be185d); border-color:#f9a8d4; border-bottom-color:#831843; box-shadow:0 0 0 3px rgba(236,72,153,0.30), 0 8px 20px rgba(190,24,93,0.38); }',
      '@keyframes i3GlowPulse { 0%,100% { box-shadow:0 0 0 0 rgba(245,158,11,0.55), 0 8px 20px rgba(245,158,11,0.28); } 50% { box-shadow:0 0 0 6px rgba(245,158,11,0.18), 0 10px 26px rgba(245,158,11,0.42); } }',
      '.i3-bcard.is-recommended { border:2.5px solid #f59e0b !important; border-bottom:5px solid #b45309 !important; animation:i3GlowPulse 2s ease-in-out infinite; }',
      '.i3-rec-pill { position:absolute; top:3px; right:4px; background:linear-gradient(90deg,#f59e0b,#ef4444); color:#fff; font-size:9px; font-weight:900; padding:1.5px 6px; border-radius:99px; white-space:nowrap; box-shadow:0 2px 6px rgba(239,68,68,0.35); letter-spacing:0.2px; z-index:2; }',
      '.i3-bico { font-size:20px; line-height:1; }',
      '.i3-bname { font-weight:800; font-size:12.6px; }',
      '.i3-bsub { font-size:10.4px; color:#475569; font-weight:600; line-height:1.25; }',
      /* 5 Color-Coded Skill Tabs inside Tier 2 */
      '.i3-skill-tabs { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:7px; margin:8px 0; }',
      '.i3-drill-bar { display:flex; flex-wrap:wrap; align-items:center; gap:6px; padding:9px 10px; background:#f0f9ff; border:1.5px solid #bae6fd; border-radius:12px; margin-bottom:10px; }',
      '.i3-drill-btn { display:inline-flex; align-items:center; gap:4px; padding:6px 10px; border-radius:10px; border:1.5px solid #93c5fd; border-bottom:3px solid #3b82f6; background:#fff; color:#1e3a8a; font-family:"Plus Jakarta Sans",sans-serif; font-weight:800; font-size:12px; cursor:pointer; }',
      '.i3-drill-btn.is-active { background:linear-gradient(135deg,#0284c7,#2563eb); border-color:#38bdf8; border-bottom-color:#1e3a8a; color:#fff; }',
      '.i3-drill-btn.is-done { border-color:#34d399; border-bottom-color:#059669; }',
      '.i3-drill-btn.is-done:not(.is-active) { background:#ecfdf5; color:#065f46; }',
      '#ielts-t2-shuffle-btn { margin-left:auto; display:inline-flex; align-items:center; gap:5px; padding:6px 12px; border-radius:10px; border:none; border-bottom:3.5px solid #c2410c; background:linear-gradient(135deg,#f97316,#ea580c); color:#fff; font-family:"Plus Jakarta Sans",sans-serif; font-weight:800; font-size:12px; cursor:pointer; white-space:nowrap; }',
      'body.edtech-dark .i3-drill-bar { background:#0f172a; border-color:#334155; }',
      'body.edtech-dark .i3-drill-btn:not(.is-active) { background:#1e293b; color:#e2e8f0; border-color:#475569; }',
      /* 5 Dual-Tone 3D Bevel Skill Tabs (Color-Coded even when inactive!) */
      '.i3-stab { position:relative; overflow:hidden; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; padding:9px 6px; border-radius:12px; border:2px solid #cbd5e1; border-bottom:4px solid #94a3b8; background:#fff; color:#334155; font-family:"Plus Jakarta Sans",sans-serif; font-weight:800; font-size:12.5px; cursor:pointer; transition:transform .13s, box-shadow .18s; }',
      '.i3-stab:hover { transform:translateY(-2px); box-shadow:0 7px 16px rgba(15,23,42,0.12); }',
      '.i3-stab > span { display:inline-flex; align-items:center; justify-content:center; }',
      '.i3-stab[data-skill="listening"] { background:linear-gradient(160deg,#ffffff 0%,#e0f2fe 100%); border:2px solid #0284c7; border-bottom:4px solid #0369a1; color:#0369a1; box-shadow:0 3px 10px rgba(2,132,199,0.13); }',
      '.i3-stab[data-skill="reading"]   { background:linear-gradient(160deg,#ffffff 0%,#d1fae5 100%); border:2px solid #059669; border-bottom:4px solid #047857; color:#047857; box-shadow:0 3px 10px rgba(5,150,105,0.13); }',
      '.i3-stab[data-skill="speaking"]  { background:linear-gradient(160deg,#ffffff 0%,#ede9fe 100%); border:2px solid #7c3aed; border-bottom:4px solid #5b21b6; color:#5b21b6; box-shadow:0 3px 10px rgba(124,58,237,0.13); }',
      '.i3-stab[data-skill="writing"]   { background:linear-gradient(160deg,#ffffff 0%,#fef3c7 100%); border:2px solid #d97706; border-bottom:4px solid #b45309; color:#b45309; box-shadow:0 3px 10px rgba(217,119,6,0.14); }',
      '.i3-stab[data-skill="freewrite"] { background:linear-gradient(160deg,#ffffff 0%,#ffe4e6 100%); border:2px solid #e11d48; border-bottom:4px solid #be123c; color:#be123c; box-shadow:0 3px 10px rgba(225,29,72,0.14); }',
      '.i3-stab.is-active[data-skill="listening"] { background:linear-gradient(135deg,#0284c7,#0369a1); border-color:#38bdf8; border-bottom-color:#075985; color:#fff; box-shadow:0 0 0 3px rgba(56,189,248,0.28), 0 6px 16px rgba(2,132,199,0.36); }',
      '.i3-stab.is-active[data-skill="reading"]   { background:linear-gradient(135deg,#059669,#047857); border-color:#34d399; border-bottom-color:#065f46; color:#fff; box-shadow:0 0 0 3px rgba(52,211,153,0.28), 0 6px 16px rgba(5,150,105,0.36); }',
      '.i3-stab.is-active[data-skill="speaking"]  { background:linear-gradient(135deg,#7c3aed,#6d28d9); border-color:#a78bfa; border-bottom-color:#4c1d95; color:#fff; box-shadow:0 0 0 3px rgba(167,139,250,0.28), 0 6px 16px rgba(124,58,237,0.36); }',
      '.i3-stab.is-active[data-skill="writing"]   { background:linear-gradient(135deg,#d97706,#b45309); border-color:#fbbf24; border-bottom-color:#78350f; color:#fff; box-shadow:0 0 0 3px rgba(251,191,36,0.28), 0 6px 16px rgba(217,119,6,0.36); }',
      '.i3-stab.is-active[data-skill="freewrite"] { background:linear-gradient(135deg,#e11d48,#be123c); border-color:#fb7185; border-bottom-color:#881337; color:#fff; box-shadow:0 0 0 3px rgba(251,113,133,0.28), 0 6px 16px rgba(225,29,72,0.36); }',
      '.i3-stab small { font-size:10.2px; font-weight:700; opacity:0.88; }',
      /* Tier 3 4-Tool Grid */
      '.i3-t3-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:9px; }',
      '.i3-tool-card { position:relative; display:flex; flex-direction:column; align-items:flex-start; gap:4px; padding:12px 11px; border-radius:15px; border:2px solid #cbd5e1; border-bottom:4.5px solid #94a3b8; background:#fff; color:#0f172a; text-align:left; cursor:pointer; transition:transform .12s, box-shadow .18s; }',
      '.i3-tool-card:hover { transform:translateY(-2px); box-shadow:0 8px 18px rgba(15,23,42,0.12); }',
      '.i3-tool-card.t-cam { background:linear-gradient(160deg,#eff6ff,#dbeafe); border-color:#60a5fa; border-bottom-color:#1d4ed8; }',
      '.i3-tool-card.t-inf { background:linear-gradient(160deg,#fff7ed,#ffedd5); border-color:#fb923c; border-bottom-color:#c2410c; }',
      '.i3-tool-card.t-trp { background:linear-gradient(160deg,#fefce8,#fef3c7); border-color:#facc15; border-bottom-color:#b45309; }',
      '.i3-tool-card.t-mb  { background:linear-gradient(160deg,#fff1f2,#ffe4e6); border-color:#fb7185; border-bottom-color:#be123c; }',
      '.i3-tool-card.is-active { box-shadow:0 0 0 3px rgba(109,40,217,0.36), 0 10px 22px rgba(15,23,42,0.16); transform:translateY(-2px); }',
      '.i3-tool-ico { font-size:22px; line-height:1; }',
      '.i3-tool-title { font-family:"Plus Jakarta Sans",sans-serif; font-weight:800; font-size:12.8px; color:#0f172a; line-height:1.25; }',
      '.i3-tool-sub { font-size:11px; color:#475569; font-weight:600; line-height:1.3; }',
      '.ielts-mb-cnt-badge { display:inline-flex; align-items:center; justify-content:center; min-width:22px; height:22px; padding:0 6px; border-radius:99px; background:#e11d48; color:#fff; font-size:11.5px; font-weight:900; margin-left:4px; }',
      /* Panels & Diagnostic Box */
      '.i3-panel { background:#ffffff; border:2px solid #cbd5e1; border-radius:15px; padding:13px; margin-top:10px; box-shadow:0 4px 14px rgba(15,23,42,0.06); }',
      '.i3-diag-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; margin:10px 0; }',
      '.i3-diag-stat { background:#f8fafc; border:1.5px solid #bae6fd; border-radius:12px; padding:9px 8px; text-align:center; }',
      '.i3-topic-pill { padding:6px 11px; border-radius:99px; border:1.5px solid #6ee7b7; background:#ecfdf5; color:#065f46; font-size:12px; font-weight:800; cursor:pointer; }',
      '.i3-topic-pill.is-active { background:#059669; border-color:#047857; color:#fff; }',
      '.i3-streak-pill { display:inline-flex; align-items:center; gap:4px; padding:2px 9px; border-radius:99px; font-size:11.5px; font-weight:800; background:#fef3c7; color:#92400e; border:1px solid #f59e0b; }',
      /* Neon Dark Mode (#0f172a / #1e293b + Soft Neon Glow Borders) */
      'body.edtech-dark #ielts-tier1-wrap { background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%); border-color:#38bdf8; border-bottom-color:#0284c7; box-shadow:0 0 20px rgba(56,189,248,0.22); }',
      'body.edtech-dark #ielts-tier2-wrap { background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%); border-color:#34d399; border-bottom-color:#059669; box-shadow:0 0 20px rgba(52,211,153,0.20); }',
      'body.edtech-dark #ielts-tier3-wrap { background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%); border-color:#a78bfa; border-bottom-color:#7c3aed; box-shadow:0 0 20px rgba(167,139,250,0.22); }',
      'body.edtech-dark #ielts-detail-workspace { background:linear-gradient(180deg,#0f172a 0%,#1e293b 100%); color:#f1f5f9; box-shadow:0 0 22px rgba(56,189,248,0.14); }',
      'body.edtech-dark .i3-goal-strip { background:rgba(15,23,42,0.72) !important; border-color:#34d399 !important; color:#d1fae5 !important; }',
      'body.edtech-dark .i3-ws-title { color:#f8fafc !important; }',
      'body.edtech-dark .i3-title, body.edtech-dark .i3-tool-title { color:#f8fafc; }',
      'body.edtech-dark .i3-sub, body.edtech-dark .i3-tool-sub, body.edtech-dark .i3-bsub { color:#cbd5e1; }',
      'body.edtech-dark .i3-panel, body.edtech-dark .i3-diag-stat { background:#1e293b; border-color:#475569; color:#f1f5f9; }',
      /* Dark Mode Luminous Multicolor 3D Borders for Band Cards & Skill Tabs */
      'body.edtech-dark .i3-bcard:not(.is-active) { background:linear-gradient(160deg,#0f172a,#1e293b); color:#f1f5f9; }',
      'body.edtech-dark .i3-bcard:not(.is-active)[data-band="b45"] { border-color:#10b981; border-bottom-color:#059669; } body.edtech-dark .i3-bcard:not(.is-active)[data-band="b45"] .i3-bname { color:#6ee7b7; }',
      'body.edtech-dark .i3-bcard:not(.is-active)[data-band="b56"] { border-color:#0ea5e9; border-bottom-color:#0284c7; } body.edtech-dark .i3-bcard:not(.is-active)[data-band="b56"] .i3-bname { color:#7dd3fc; }',
      'body.edtech-dark .i3-bcard:not(.is-active)[data-band="b67"] { border-color:#6366f1; border-bottom-color:#4f46e5; } body.edtech-dark .i3-bcard:not(.is-active)[data-band="b67"] .i3-bname { color:#a5b4fc; }',
      'body.edtech-dark .i3-bcard:not(.is-active)[data-band="b78"] { border-color:#f59e0b; border-bottom-color:#d97706; } body.edtech-dark .i3-bcard:not(.is-active)[data-band="b78"] .i3-bname { color:#fcd34d; }',
      'body.edtech-dark .i3-bcard:not(.is-active)[data-band="b89"] { border-color:#ec4899; border-bottom-color:#be185d; } body.edtech-dark .i3-bcard:not(.is-active)[data-band="b89"] .i3-bname { color:#f9a8d4; }',
      'body.edtech-dark .i3-stab:not(.is-active) { background:linear-gradient(160deg,#0f172a,#1e293b); }',
      'body.edtech-dark .i3-stab:not(.is-active)[data-skill="listening"] { border-color:#38bdf8; border-bottom-color:#0284c7; color:#7dd3fc; }',
      'body.edtech-dark .i3-stab:not(.is-active)[data-skill="reading"]   { border-color:#34d399; border-bottom-color:#059669; color:#6ee7b7; }',
      'body.edtech-dark .i3-stab:not(.is-active)[data-skill="speaking"]  { border-color:#a78bfa; border-bottom-color:#7c3aed; color:#c4b5fd; }',
      'body.edtech-dark .i3-stab:not(.is-active)[data-skill="writing"]   { border-color:#fbbf24; border-bottom-color:#d97706; color:#fde68a; }',
      'body.edtech-dark .i3-stab:not(.is-active)[data-skill="freewrite"] { border-color:#fb7185; border-bottom-color:#e11d48; color:#fda4af; }',
      'body.edtech-dark .i3-tool-card { background:#1e293b !important; color:#f1f5f9 !important; }',
      /* Responsive */
      '@media (max-width:960px) { .i3-band-grid { grid-template-columns:repeat(3,minmax(0,1fr)); } .i3-t3-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } .i3-skill-tabs { grid-template-columns:repeat(3,minmax(0,1fr)); } }',
      '@media (max-width:640px) { .i3-tier, #ielts-detail-workspace { padding:11px 10px; } .i3-band-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:7px; } .i3-skill-tabs { grid-template-columns:repeat(2,minmax(0,1fr)); } .i3-skill-tabs .i3-stab:last-child { grid-column:1 / -1; } #ielts-t2-shuffle-btn { margin-left:0; width:100%; justify-content:center; } .i3-t3-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:7px; } .i3-diag-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } .i3-cta-btn { width:100%; } }'
    ].join('\n');
    document.head.appendChild(st);
  }

  // ==================== HELPER: AUDIO + QUESTION RENDERER ====================
  function renderAudioBox(key, title, script, unlocked) {
    window._g6AudioMap = window._g6AudioMap || {};
    window._g6AudioMap[key] = script || '';
    var tsId = 'ts_' + key;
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

  function renderMcqList(qs, ansMap, graded, pickFnName, prefixId) {
    var lastPass = '', lastAud = '', audN = 0;
    return (qs || []).map(function(q, qi) {
      var audHtml = '';
      if (q.audioScript && q.audioScript !== lastAud) {
        lastAud = q.audioScript;
        audN++;
        audHtml = renderAudioBox(prefixId + '_a_' + audN, 'IELTS Listening Track ' + audN, q.audioScript, graded);
      }
      var passHtml = '';
      if (q.passage && q.passage !== lastPass) {
        lastPass = q.passage;
        passHtml = '<div class="g6-passage-box" style="background:#fffbeb;border:1.5px solid #fde68a;border-left:4px solid #f59e0b;border-radius:10px;padding:11px 13px;margin:7px 0 9px;font-size:13.5px;line-height:1.68;color:#451a03;"><b>📖 IELTS Academic Reading Passage:</b><br/>' + esc(q.passage).replace(/\n/g, '<br/>') + '</div>';
      }
      var picked = ansMap[qi];
      var qTypeBadge = q.qType ? '<span style="display:inline-block;background:#e0f2fe;color:#0369a1;padding:1px 7px;border-radius:99px;font-size:10.8px;font-weight:800;margin-right:6px;">' + esc(q.qType) + '</span>' : '';
      return audHtml + passHtml +
        '<div class="g6-qcard-item" id="' + prefixId + '_q_' + qi + '">' +
          '<div class="g6-qstem-txt">' + qTypeBadge + 'Question ' + (qi + 1) + ': ' + esc(q.q) + '</div>' +
          '<div class="g6-opt-grid">' +
            (q.opts || []).map(function(o, oi) {
              var cls = 'g6-opt-btn';
              if (graded) {
                if (oi === q.ans) cls += ' is-ok';
                else if (picked === oi) cls += ' is-bad';
              } else if (picked === oi) {
                cls += ' is-sel';
              }
              var inner = (typeof window._formatG6OptHtml === 'function') ? window._formatG6OptHtml(o, oi) : esc(o);
              return '<button type="button" class="' + cls + '" onclick="window.' + pickFnName + '(' + qi + ',' + oi + ')">' + inner + '</button>';
            }).join('') +
          '</div>' +
          (graded ? '<div style="margin-top:8px;padding:8px 10px;background:#dcfce7;border-left:4px solid #22c55e;border-radius:8px;font-size:12.6px;color:#14532d;font-weight:600;line-height:1.55;">💡 ' + esc(q.exp || '') + '</div>' : '') +
        '</div>';
    }).join('');
  }

  // ==================== TIER 1: QUICK 20-MIN PLACEMENT TEST ====================
  window.ieltsStartPlacement = function() {
    var st = window.ielts3State;
    stopTimers();
    st.plActive = true;
    st.activePane = 'tier1';
    st.plGraded = false;
    st.plAns = {};
    st.plSpkScores = {};
    st.plSecLeft = 1200;
    window._renderIelts3Tier();
    var ws = document.getElementById('ielts-detail-workspace');
    if (ws && ws.scrollIntoView) ws.scrollIntoView({ behavior: 'smooth', block: 'start' });
    st.plTimerId = setInterval(function() {
      if (!st.plActive || st.plGraded) { stopTimers(); return; }
      st.plSecLeft--;
      var el = document.getElementById('ielts-pl-timer');
      if (el) el.textContent = '⏱️ ' + fmtMMSS(st.plSecLeft);
      if (st.plSecLeft <= 0) { stopTimers(); window.ieltsGradePlacement(); }
    }, 1000);
  };

  window.ieltsClosePlacement = function() {
    stopTimers();
    window.ielts3State.plActive = false;
    window.ielts3State.activePane = 'tier2';
    window._renderIelts3Tier();
  };

  window.ieltsPickPl = function(qi, oi) {
    if (window.ielts3State.plGraded) return;
    window.ielts3State.plAns[qi] = oi;
    var qEl = document.getElementById('ielts_pl_q_' + qi);
    if (qEl) {
      qEl.querySelectorAll('.g6-opt-btn').forEach(function(b, k) { b.classList.toggle('is-sel', k === oi); });
    }
  };

  window.ieltsSpeakPlRecord = function(idx) {
    var im = window.IELTS_MASTER;
    var sp = im && im.placement_test && im.placement_test.speaking_prompts && im.placement_test.speaking_prompts[idx];
    if (!sp) return;
    var stEl = document.getElementById('ielts-pl-spk-st-' + idx);
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      window.ielts3State.plSpkScores[idx] = 75;
      if (stEl) stEl.innerHTML = '<span style="color:#15803d;">✅ Thiết bị không hỗ trợ Web Speech — đã ghi nhận điểm Speaking phản xạ 75% (Band 6.5)!</span>';
      return;
    }
    try {
      var rec = new SR();
      rec.lang = 'en-US';
      rec.interimResults = false;
      if (stEl) stEl.innerHTML = '<span style="color:#dc2626;">🔴 Đang nghe em trả lời bằng tiếng Anh... Hãy đọc rõ ràng!</span>';
      rec.onresult = function(ev) {
        var said = (ev.results && ev.results[0] && ev.results[0][0]) ? ev.results[0][0].transcript : '';
        var low = said.toLowerCase();
        var kws = sp.keywords || [];
        var hit = 0;
        kws.forEach(function(kw) {
          if (low.indexOf(kw.toLowerCase()) !== -1) hit++;
          else window.ieltsMistakeBank.recordSpeakingMistake(kw, sp.sample, 45);
        });
        var pct = Math.min(100, Math.max(40, Math.round((hit / Math.max(1, kws.length)) * 85 + Math.min(15, said.split(/\s+/).length))));
        window.ielts3State.plSpkScores[idx] = pct;
        if (stEl) stEl.innerHTML = '<span style="color:#15803d;">✅ AI ghi nhận: <i>"' + esc(said) + '"</i> — Điểm phát âm &amp; từ khóa: <b>' + pct + '%</b></span>';
      };
      rec.onerror = function() {
        window.ielts3State.plSpkScores[idx] = 65;
        if (stEl) stEl.innerHTML = '<span style="color:#b45309;">⚠️ Không thu được micro — đã chuyển sang tự đánh giá nhanh (65%).</span>';
      };
      rec.start();
    } catch (e) {
      window.ielts3State.plSpkScores[idx] = 65;
      if (stEl) stEl.innerHTML = '<span style="color:#b45309;">⚠️ Đã ghi nhận câu trả lời mẫu (65%).</span>';
    }
  };

  window.ieltsSetPlSpkQuick = function(idx, pct) {
    window.ielts3State.plSpkScores[idx] = Number(pct) || 60;
    var stEl = document.getElementById('ielts-pl-spk-st-' + idx);
    if (stEl) stEl.innerHTML = '<span style="color:#15803d;">✅ Đã đánh dấu mức tự tin Speaking câu ' + (idx + 1) + ': <b>' + pct + '%</b></span>';
  };

  window.ieltsGradePlacement = function() {
    var im = window.IELTS_MASTER;
    var pl = im && im.placement_test;
    if (!pl) return;
    stopTimers();
    var st = window.ielts3State;
    st.plGraded = true;
    var lQs = pl.listening_questions || [];
    var rQs = pl.reading_questions || [];
    var allQs = lQs.concat(rQs);
    var lOk = 0, rOk = 0;

    allQs.forEach(function(q, qi) {
      var isOk = st.plAns[qi] === q.ans;
      if (qi < lQs.length) { if (isOk) lOk++; }
      else { if (isOk) rOk++; }
      if (!isOk) window.ieltsMistakeBank.recordQuestionMistake(q);
    });

    var lBand = pctToIeltsBand(lOk / Math.max(1, lQs.length));
    var rBand = pctToIeltsBand(rOk / Math.max(1, rQs.length));
    var spkArr = [0, 1, 2].map(function(i) { return st.plSpkScores[i] !== undefined ? st.plSpkScores[i] : 55; });
    var spkAvg = spkArr.reduce(function(a, b) { return a + b; }, 0) / 3;
    var sBand = pctToIeltsBand(spkAvg / 100);
    var overall = roundHalfBand((lBand + rBand + sBand) / 3);
    var recBandId = bandToRecommendedTier(overall);
    var bandObj = (im.band_levels || []).find(function(b) { return b.id === recBandId; }) || (im.band_levels || [])[0];

    var skills = [
      { name: 'Listening', band: lBand },
      { name: 'Reading', band: rBand },
      { name: 'Speaking AI', band: sBand }
    ].sort(function(a, b) { return b.band - a.band; });

    st.plResult = {
      overall: overall,
      lBand: lBand, lOk: lOk, lTot: lQs.length,
      rBand: rBand, rOk: rOk, rTot: rQs.length,
      sBand: sBand,
      strongest: skills[0].name + ' (Band ' + skills[0].band.toFixed(1) + ')',
      weakest: skills[skills.length - 1].name + ' (Band ' + skills[skills.length - 1].band.toFixed(1) + ')',
      recommendedBandId: recBandId,
      recommendedLabel: bandObj ? bandObj.short : 'Band 5.0 – 6.0',
      timeStr: new Date().toLocaleString('vi-VN')
    };
    st.recommendedBandId = recBandId;
    st.activeBandId = recBandId;
    saveDiag(st.plResult);
    window._renderIelts3Tier();
  };

  window.ieltsJumpToRecommendedBand = function() {
    var st = window.ielts3State;
    if (st.recommendedBandId) st.activeBandId = st.recommendedBandId;
    st.plActive = false;
    st.activePane = 'tier2';
    window._renderIelts3Tier();
    var t2 = document.getElementById('ielts-tier2-wrap');
    if (t2 && t2.scrollIntoView) t2.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // ==================== TIER 2: 5 INDEPENDENT BAND BANKS + SMART DRILL SHUFFLER ====================
  function loadDoneDrills() {
    try {
      var k = 'lta_ielts_done_drills_' + (getCurUid() || 'guest');
      return JSON.parse(localStorage.getItem(k) || '{}') || {};
    } catch (e) { return {}; }
  }
  function saveDoneDrill(drillId) {
    if (!drillId) return;
    var map = loadDoneDrills();
    map[drillId] = Date.now();
    try {
      var k = 'lta_ielts_done_drills_' + (getCurUid() || 'guest');
      localStorage.setItem(k, JSON.stringify(map));
    } catch (e) {}
    var uid = getCurUid();
    var db = getFbDb();
    if (uid && db && !window.FB_SESSION_LOCKED) {
      try { db.ref('users/' + uid + '/ielts_done_drills/' + drillId).set(Date.now()).catch(function() {}); } catch (e) {}
    }
  }
  function getBandBank(im, bandId) {
    var banks = (im && im.band_banks) ? im.band_banks : {};
    return banks[bandId] || banks['b45'] || null;
  }
  function shuffleQuestionWithOpts(q) {
    var letters = ['A. ', 'B. ', 'C. ', 'D. '];
    var origOpts = (q.opts || []).slice();
    var tagged = origOpts.map(function(txt, i) {
      return { text: String(txt || '').replace(/^[A-D]\.\s*/, '').trim(), isAns: i === q.ans };
    });
    var mixed = shuf(tagged);
    var newAns = 0;
    var newOpts = mixed.map(function(it, i) {
      if (it.isAns) newAns = i;
      return (letters[i] || '') + it.text;
    });
    return Object.assign({}, q, { opts: newOpts, ans: newAns });
  }
  function prepareT2Questions(drill, isListening, doShuffle) {
    var base = (drill && Array.isArray(drill.questions)) ? drill.questions : [];
    var mapped = base.map(function(q) {
      var qc = Object.assign({}, q, { opts: (q.opts || []).slice() });
      if (isListening && drill.script) qc.audioScript = drill.script;
      if (!isListening && drill.passage) qc.passage = drill.passage;
      return doShuffle ? shuffleQuestionWithOpts(qc) : qc;
    });
    return doShuffle ? shuf(mapped) : mapped;
  }

  window.ieltsSelectBand = function(bandId) {
    var st = window.ielts3State;
    st.activePane = 'tier2';
    st.activeBandId = bandId;
    st.activeTopicId = '';
    st.activeSkill = 'listening';
    st.t2ListenMode = 'mcq';
    st.t2DrillIdx = { listening: 0, reading: 0, speaking: 0, writing: 0 };
    st.t2InfDrill = null;
    st.t2ShuffledQs = null;
    st.t2ShuffleKey = '';
    st.t2Ans = {};
    st.t2Graded = false;
    st.t2LvlGraded = false;
    window._renderIelts3Tier();
  };

  window.ieltsSelectT2Drill = function(idx) {
    var st = window.ielts3State;
    st.activePane = 'tier2';
    if (!st.t2DrillIdx) st.t2DrillIdx = { listening: 0, reading: 0, speaking: 0, writing: 0 };
    st.t2DrillIdx[st.activeSkill] = Math.max(0, Number(idx) || 0);
    st.t2InfDrill = null;
    st.t2ShuffledQs = null;
    st.t2ShuffleKey = '';
    st.t2Ans = {};
    st.t2Graded = false;
    window._renderIelts3Tier();
  };

  // Infinite Band-Matrix Drill Generator (white SVG rotating arrows button)
  window.ieltsGenBandInfiniteDrill = function() {
    var im = window.IELTS_MASTER;
    var st = window.ielts3State;
    var bank = getBandBank(im, st.activeBandId);
    if (!bank) return;
    var sk = st.activeSkill;
    st.t2InfSeed = (st.t2InfSeed || 100) + 1;
    st.t2Ans = {};
    st.t2Graded = false;
    st.t2ShuffledQs = null;
    st.t2ShuffleKey = '';
    var code = (st.activeBandId || 'b45').toUpperCase() + '_INF' + st.t2InfSeed;

    if (sk === 'listening') {
      var lPool = [];
      (bank.listening || []).forEach(function(dr) {
        if (!dr.isDictation) prepareT2Questions(dr, true, true).forEach(function(q) { lPool.push(q); });
      });
      var picked = shuf(lPool).slice(0, 6);
      st.t2InfDrill = {
        bandId: st.activeBandId,
        skill: 'listening',
        id: code,
        title: 'Đề Listening Tổng Hợp Sinh Tự Động #' + st.t2InfSeed + ' (Chuẩn ' + st.activeBandId.toUpperCase() + ')',
        questions: picked
      };
    } else if (sk === 'reading') {
      var rArr = bank.reading || [];
      var pickR = rArr[Math.floor(Math.random() * rArr.length)];
      st.t2InfDrill = {
        bandId: st.activeBandId,
        skill: 'reading',
        id: code,
        title: 'Bài Reading Trộn Mới #' + st.t2InfSeed + ': ' + (pickR ? pickR.title : ''),
        passage: pickR ? pickR.passage : '',
        questions: pickR ? prepareT2Questions(pickR, false, true) : []
      };
    } else {
      st.t2InfDrill = null;
      window.ieltsSmartNextDrill();
      return;
    }
    window._renderIelts3Tier();
  };

  window.ieltsSmartNextDrill = function() {
    var im = window.IELTS_MASTER;
    var st = window.ielts3State;
    var bank = getBandBank(im, st.activeBandId);
    if (!bank) return;
    var sk = st.activeSkill;
    var arr = bank[sk] || [];
    if (!arr.length) return;
    var doneMap = loadDoneDrills();
    var curIdx = (st.t2DrillIdx && st.t2DrillIdx[sk]) || 0;
    // Prioritize first UNCOMPLETED drill different from current
    var nextIdx = -1;
    for (var i = 1; i <= arr.length; i++) {
      var cand = (curIdx + i) % arr.length;
      if (!doneMap[arr[cand].id]) { nextIdx = cand; break; }
    }
    if (nextIdx < 0) nextIdx = (curIdx + 1) % arr.length;
    if (!st.t2DrillIdx) st.t2DrillIdx = { listening: 0, reading: 0, speaking: 0, writing: 0 };
    st.t2DrillIdx[sk] = nextIdx;
    st.t2Ans = {};
    st.t2Graded = false;
    if (sk === 'listening' || sk === 'reading') {
      st.t2ShuffledQs = prepareT2Questions(arr[nextIdx], sk === 'listening', true);
      st.t2ShuffleKey = st.activeBandId + '|' + sk + '|' + arr[nextIdx].id;
    } else {
      st.t2ShuffledQs = null;
      st.t2ShuffleKey = '';
    }
    window._renderIelts3Tier();
  };

  window.ieltsMarkT2DrillDone = function(drillId) {
    saveDoneDrill(drillId);
    saveBandScore(window.ielts3State.activeBandId, drillId, 8.2);
    if (typeof window.awardThcsPoints === 'function') window.awardThcsPoints(10, 'Hoàn thành bài IELTS ' + drillId);
    window._renderIelts3Tier();
  };

  window.ieltsSelectBandSkill = function(skill) {
    var st = window.ielts3State;
    st.activePane = 'tier2';
    st.activeSkill = skill;
    st.t2InfDrill = null;
    st.t2Ans = {};
    st.t2Graded = false;
    st.t2ShuffledQs = null;
    st.t2ShuffleKey = '';
    if (skill === 'writing' && window.icpState) window.icpState.wMode = 'band';
    if (skill === 'levelup') {
      var im = window.IELTS_MASTER;
      var bank = getBandBank(im, st.activeBandId);
      var lPool = [], rPool = [];
      if (bank) {
        (bank.listening || []).forEach(function(dr) {
          prepareT2Questions(dr, true, false).slice(0, 2).forEach(function(q) { lPool.push(q); });
        });
        (bank.reading || []).forEach(function(dr) {
          prepareT2Questions(dr, false, false).slice(0, 2).forEach(function(q) { rPool.push(q); });
        });
      }
      st.t2LvlQs = lPool.slice(0, 5).concat(rPool.slice(0, 7));
      st.t2LvlAns = {};
      st.t2LvlGraded = false;
    }
    window._renderIelts3Tier();
  };

  window.ieltsPickT2 = function(qi, oi) {
    if (window.ielts3State.t2Graded) return;
    window.ielts3State.t2Ans[qi] = oi;
    var qEl = document.getElementById('ielts_t2_q_' + qi);
    if (qEl) qEl.querySelectorAll('.g6-opt-btn').forEach(function(b, k) { b.classList.toggle('is-sel', k === oi); });
  };

  window.ieltsGradeT2 = function() {
    var st = window.ielts3State;
    var qs = window._ieltsCurT2Qs || [];
    if (!qs.length) return;
    st.t2Graded = true;
    var ok = 0;
    qs.forEach(function(q, qi) {
      if (st.t2Ans[qi] === q.ans) ok++;
      else window.ieltsMistakeBank.recordQuestionMistake(q);
    });
    if (window._ieltsCurDrillId) {
      saveDoneDrill(window._ieltsCurDrillId);
      saveBandScore(st.activeBandId, window._ieltsCurDrillId, (ok / Math.max(1, qs.length)) * 10);
    }
    if (typeof window.awardThcsPoints === 'function' && ok > 0) {
      window.awardThcsPoints(ok * 3, 'Luyện IELTS ' + (window._ieltsCurDrillId || st.activeBandId));
    }
    window._renderIelts3Tier();
  };

  window.ieltsPickLvl = function(qi, oi) {
    if (window.ielts3State.t2LvlGraded) return;
    window.ielts3State.t2LvlAns[qi] = oi;
    var qEl = document.getElementById('ielts_lvl_q_' + qi);
    if (qEl) qEl.querySelectorAll('.g6-opt-btn').forEach(function(b, k) { b.classList.toggle('is-sel', k === oi); });
  };

  window.ieltsGradeLvl = function() {
    var st = window.ielts3State;
    var qs = st.t2LvlQs || [];
    if (!qs.length) return;
    st.t2LvlGraded = true;
    var ok = 0;
    qs.forEach(function(q, qi) {
      if (st.t2LvlAns[qi] === q.ans) ok++;
      else window.ieltsMistakeBank.recordQuestionMistake(q);
    });
    var band = pctToIeltsBand(ok / Math.max(1, qs.length));
    var b = (window.IELTS_MASTER.band_levels || []).find(function(x) { return x.id === st.activeBandId; });
    if (b && band >= b.minBand + 0.5) {
      markMasteredBand(b.id, band);
      if (b.nextBandId && b.nextBandId !== b.id) st.recommendedBandId = b.nextBandId;
    }
    window._renderIelts3Tier();
  };

  // ==================== TIER 3: CAMBRIDGE FULL 4-SKILL MOCK, INFINITE, TRAPS, MISTAKE BANK ====================
  window.ieltsOpenT3Tool = function(tool) {
    var st = window.ielts3State;
    stopTimers();
    st.t3Tool = tool;
    st.activePane = 'tier3';
    if (tool === 'cambridge') {
      st.camAns = {};
      st.camGraded = false;
      st.camSecLeft = 3600;
      st.camTimerId = setInterval(function() {
        if (st.t3Tool !== 'cambridge' || st.camGraded) { stopTimers(); return; }
        st.camSecLeft--;
        var el = document.getElementById('ielts-cam-timer');
        if (el) el.textContent = '⏱️ ' + fmtMMSS(st.camSecLeft);
      }, 1000);
    } else if (tool === 'infinite') {
      window.ieltsGenInfinite(st.infSkill, false);
      return;
    } else if (tool === 'mistakes') {
      window.ieltsMistakeBank.syncFromCloud(function() { window._renderIelts3Tier(); });
    }
    window._renderIelts3Tier();
    var box = document.getElementById('ielts-detail-workspace') || document.getElementById('ielts-t3-panel');
    if (box && box.scrollIntoView) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  window.ieltsSelectCamIdx = function(idx) {
    var st = window.ielts3State;
    st.camIdx = Number(idx) || 0;
    st.camAns = {};
    st.camGraded = false;
    st.camSecLeft = 3600;
    window._renderIelts3Tier();
  };

  window.ieltsPickCam = function(qi, oi) {
    if (window.ielts3State.camGraded) return;
    window.ielts3State.camAns[qi] = oi;
    var qEl = document.getElementById('ielts_cam_q_' + qi);
    if (qEl) qEl.querySelectorAll('.g6-opt-btn').forEach(function(b, k) { b.classList.toggle('is-sel', k === oi); });
  };

  window.ieltsGradeCam = function() {
    var im = window.IELTS_MASTER;
    var st = window.ielts3State;
    var mk = (im.mocks || [])[st.camIdx];
    if (!mk) return;
    stopTimers();
    st.camGraded = true;
    var qs = mk.questions || [];
    var lTot = 0, lOk = 0, rTot = 0, rOk = 0;
    qs.forEach(function(q, qi) {
      var isL = String(q.sec || '').indexOf('listen') !== -1;
      var ok = st.camAns[qi] === q.ans;
      if (isL) { lTot++; if (ok) lOk++; } else { rTot++; if (ok) rOk++; }
      if (!ok) window.ieltsMistakeBank.recordQuestionMistake(q);
    });
    var lBand = pctToIeltsBand(lOk / Math.max(1, lTot));
    var rBand = pctToIeltsBand(rOk / Math.max(1, rTot));
    var sBand = Number(st.camSpkBand) || 6.0;
    var wBand = Number(st.camWrtBand) || 6.0;
    var overall = roundHalfBand((lBand + rBand + sBand + wBand) / 4);
    st.camLastResult = { lBand: lBand, lOk: lOk, lTot: lTot, rBand: rBand, rOk: rOk, rTot: rTot, sBand: sBand, wBand: wBand, overall: overall };

    // Populate curG6LastGrade so 1-Tap PDF works seamlessly!
    var totOk = lOk + rOk;
    window.curG6LastGrade = {
      grade: 'ielts',
      nodeName: mk.name + ' — Overall Band ' + overall.toFixed(1),
      examTitle: '🎯 ' + mk.name + ' (Cambridge Full 4 Skills • Overall Band ' + overall.toFixed(1) + ')',
      sc10: Number(((overall / 9) * 10).toFixed(2)),
      right: totOk,
      total: qs.length,
      badge: overall >= 7.0,
      timeStr: new Date().toLocaleString('vi-VN'),
      intlScore: {
        cert: 'IELTS',
        value: overall.toFixed(1),
        label: 'IELTS Overall Band ' + overall.toFixed(1) + ' / 9.0 (L: ' + lBand.toFixed(1) + ' • R: ' + rBand.toFixed(1) + ' • S: ' + sBand.toFixed(1) + ' • W: ' + wBand.toFixed(1) + ')',
        shortBadge: '🌍 IELTS Band ' + overall.toFixed(1),
        detail: 'Phiếu Điểm Mô Phỏng Chuẩn Cambridge 4 Kỹ Năng (Listening • Reading • Speaking • Writing)',
        color: '#0369a1'
      },
      rows: qs.map(function(q, i) {
        var uIdx = st.camAns[i];
        return {
          num: i + 1,
          q: String(q.q || ''),
          picked: (uIdx !== undefined && q.opts[uIdx]) ? q.opts[uIdx] : '(Bỏ trống)',
          correct: q.opts[q.ans] || '',
          isOk: uIdx === q.ans,
          exp: q.exp || ''
        };
      })
    };
    window._renderIelts3Tier();
  };

  window.ieltsGenInfinite = function(skill, skipScroll) {
    var im = window.IELTS_MASTER;
    var st = window.ielts3State;
    st.t3Tool = 'infinite';
    st.activePane = 'tier3';
    st.infSkill = skill || 'both';
    st.infSeed = (st.infSeed || 1) + 1;
    st.infAns = {};
    st.infGraded = false;

    var lPool = [], rPool = [];
    (im.mocks || []).concat(im.topics || []).forEach(function(item) {
      var lScript = (item.listening && item.listening.script) ? item.listening.script : '';
      (item.questions || []).forEach(function(q) {
        var qc = Object.assign({}, q, { opts: (q.opts || []).slice() });
        if (String(q.sec || '').indexOf('listen') !== -1) {
          if (!qc.audioScript && lScript) qc.audioScript = lScript;
          lPool.push(qc);
        } else {
          rPool.push(qc);
        }
      });
    });

    if (st.infSkill === 'listening') {
      st.infQs = shuf(lPool).slice(0, 12);
    } else if (st.infSkill === 'reading') {
      st.infQs = shuf(rPool).slice(0, 14);
    } else {
      st.infQs = shuf(lPool).slice(0, 8).concat(shuf(rPool).slice(0, 12));
    }
    window._renderIelts3Tier();
    if (!skipScroll) {
      var box = document.getElementById('ielts-detail-workspace') || document.getElementById('ielts-t3-panel');
      if (box && box.scrollIntoView) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  window.ieltsPickInf = function(qi, oi) {
    if (window.ielts3State.infGraded) return;
    window.ielts3State.infAns[qi] = oi;
    var qEl = document.getElementById('ielts_inf_q_' + qi);
    if (qEl) qEl.querySelectorAll('.g6-opt-btn').forEach(function(b, k) { b.classList.toggle('is-sel', k === oi); });
  };

  window.ieltsGradeInf = function() {
    var st = window.ielts3State;
    st.infGraded = true;
    (st.infQs || []).forEach(function(q, qi) {
      if (st.infAns[qi] !== q.ans) window.ieltsMistakeBank.recordQuestionMistake(q);
    });
    window._renderIelts3Tier();
  };

  // ==================== MISTAKE BANK GAP-PATCHING DRILL ====================
  window.ieltsMbSetFilter = function(f) {
    window.ielts3State.mbFilter = f || 'all';
    window._renderIelts3Tier();
  };

  window.ieltsMbAnswerMcq = function(id, oi) {
    var list = window.ieltsMistakeBank.load();
    var item = list.find(function(x) { return x.id === id; });
    if (!item) return;
    var isOk = (Number(oi) === Number(item.ans));
    var res = window.ieltsMistakeBank.recordDrillResult(id, isOk);
    if (res.resolved) {
      window.ielts3State.mbToast = '🎉 ✅ Đã Khắc Phục! Bạn đã làm đúng 2 lần liên tiếp và xóa khỏi Sổ Lỗi Sai.';
      delete window.ielts3State.mbDrillState[id];
    } else if (isOk) {
      window.ielts3State.mbToast = '';
      window.ielts3State.mbDrillState[id] = { picked: oi, ok: true, msg: '✅ Chính xác (1/2)! Làm đúng thêm 1 lần nữa để đánh dấu Đã Khắc Phục & xóa lỗi.' };
    } else {
      window.ielts3State.mbToast = '';
      window.ielts3State.mbDrillState[id] = { picked: oi, ok: false, msg: '❌ Chưa đúng (Chuỗi đặt lại 0/2). Đọc kỹ Paraphrase bên dưới rồi thử lại!' };
    }
    window._renderIelts3Tier();
  };

  window.ieltsMbPassSkillItem = function(id) {
    var res = window.ieltsMistakeBank.recordDrillResult(id, true);
    if (res.resolved) {
      window.ielts3State.mbToast = '🎉 ✅ Đã Khắc Phục! Hoàn thành 2 lần luyện chuẩn liên tiếp — đã xóa khỏi Sổ Lỗi Sai.';
      delete window.ielts3State.mbDrillState[id];
    } else {
      window.ielts3State.mbToast = '';
      window.ielts3State.mbDrillState[id] = { ok: true, msg: '✅ Đạt lần 1/2! Hãy luyện chuẩn thêm 1 lần nữa để xóa vĩnh viễn lỗi này.' };
    }
    window._renderIelts3Tier();
  };

  // ==================== MAIN RENDERER (STRICT ORDER: T1 -> T2 -> T3 -> DETAIL WORKSPACE) ====================
  function renderTier1Header(im, st) {
    var diag = st.plResult;
    var diagHtml = '';
    if (diag) {
      diagHtml =
        '<div id="ielts-diag-card" class="i3-panel" style="border-color:#0ea5e9;background:linear-gradient(135deg,#f0f9ff,#ecfdf5);">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
            '<strong style="font-size:14.5px;color:#0369a1;">📊 Bảng Chẩn Đoán Năng Lực Đầu Vào (Lưu lúc ' + esc(diag.timeStr) + ')</strong>' +
            '<span style="background:linear-gradient(135deg,#0284c7,#2563eb);color:#fff;padding:4px 12px;border-radius:99px;font-weight:900;font-size:13.5px;">🎯 Band Hiện Tại: ' + Number(diag.overall).toFixed(1) + ' / 9.0</span>' +
          '</div>' +
          '<div class="i3-diag-grid">' +
            '<div class="i3-diag-stat"><div style="font-size:11px;font-weight:800;color:#64748b;">🎧 LISTENING</div><div style="font-size:19px;font-weight:900;color:#0284c7;">Band ' + Number(diag.lBand).toFixed(1) + '</div><div style="font-size:11px;color:#475569;">' + diag.lOk + '/' + diag.lTot + ' câu</div></div>' +
            '<div class="i3-diag-stat"><div style="font-size:11px;font-weight:800;color:#64748b;">📖 READING</div><div style="font-size:19px;font-weight:900;color:#059669;">Band ' + Number(diag.rBand).toFixed(1) + '</div><div style="font-size:11px;color:#475569;">' + diag.rOk + '/' + diag.rTot + ' câu</div></div>' +
            '<div class="i3-diag-stat"><div style="font-size:11px;font-weight:800;color:#64748b;">🎤 SPEAKING AI</div><div style="font-size:19px;font-weight:900;color:#7c3aed;">Band ' + Number(diag.sBand).toFixed(1) + '</div><div style="font-size:11px;color:#475569;">3 câu phỏng vấn</div></div>' +
            '<div class="i3-diag-stat" style="border-color:#f59e0b;background:#fffbeb;"><div style="font-size:11px;font-weight:800;color:#b45309;">✨ LỘ TRÌNH GỢI Ý</div><div style="font-size:15px;font-weight:900;color:#dc2626;margin-top:3px;">' + esc(diag.recommendedLabel) + '</div><div style="font-size:10.5px;color:#92400e;">Đã bật đèn ở Tầng 2</div></div>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;font-size:12.6px;font-weight:700;">' +
            '<div>💪 <b>Điểm mạnh:</b> <span style="color:#15803d;">' + esc(diag.strongest) + '</span> • 🎯 <b>Cần ưu tiên bù:</b> <span style="color:#dc2626;">' + esc(diag.weakest) + '</span></div>' +
            '<button type="button" class="i3-cta-btn is-amber" onclick="window.ieltsJumpToRecommendedBand()">🚀 Chinh Phục ' + esc(diag.recommendedLabel) + ' Ngay</button>' +
          '</div>' +
        '</div>';
    }

    return '<section id="ielts-tier1-wrap" class="i3-tier">' +
      '<div class="i3-head" style="margin-bottom:' + (diagHtml ? '8px' : '0') + ';">' +
        '<div>' +
          '<div class="i3-title">⚡ Tầng 1 — Test Nhanh Đầu Vào (20 Phút — Định Vị Band &amp; Lộ Trình)</div>' +
          '<div class="i3-sub">Ngắn gọn, không gây ngợp: 6 câu Listening + 8 câu Reading + 3 câu Speaking AI → Tự chẩn đoán Band &amp; bật đèn gợi ý lộ trình Tầng 2.</div>' +
        '</div>' +
        '<button type="button" id="ielts-pl-start-btn" class="i3-cta-btn" onclick="window.ieltsStartPlacement()">' + (st.plActive ? '🔄 Làm Lại Test 20 Phút' : (diag ? '🔄 Test Lại Định Vị Band' : '🚀 Bắt Đầu Test Nhanh 20 Phút')) + '</button>' +
      '</div>' +
      diagHtml +
    '</section>';
  }

  function renderTier1Room(im, st) {
    var pl = im.placement_test;
    if (!st.plActive || !pl) return '';
    var spkHtml = (pl.speaking_prompts || []).map(function(sp, i) {
      var sc = st.plSpkScores[i];
      return '<div class="g6-qcard-item" style="border-left-color:#7c3aed;">' +
        '<div style="font-weight:800;font-size:13px;color:#6d28d9;margin-bottom:4px;">🎤 Câu ' + (i + 1) + ' — ' + esc(sp.part) + '</div>' +
        '<div style="font-weight:800;font-size:14px;margin-bottom:5px;">' + esc(sp.question) + '</div>' +
        '<div style="font-size:12.2px;color:#475569;margin-bottom:6px;">💡 ' + esc(sp.vi) + '</div>' +
        '<div style="background:#f5f3ff;border-radius:8px;padding:7px 9px;font-size:12.5px;margin-bottom:7px;"><b>Câu mẫu Band 7.5+:</b> <i>"' + esc(sp.sample) + '"</i></div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
          '<button type="button" onclick="if(typeof window.playG6AudioByKey===\'function\'){window._g6AudioMap[\'pl_sp_' + i + '\']=\'' + esc(sp.sample).replace(/'/g, "\\'") + '\';window.playG6AudioByKey(\'pl_sp_' + i + '\',0.92);}" style="background:#0ea5e9;color:#fff;border:none;border-bottom:3px solid #0369a1;padding:6px 10px;border-radius:9px;font-weight:800;font-size:12px;cursor:pointer;">🔊 Nghe Mẫu</button>' +
          '<button type="button" onclick="window.ieltsSpeakPlRecord(' + i + ')" style="background:#7c3aed;color:#fff;border:none;border-bottom:3px solid #5b21b6;padding:6px 11px;border-radius:9px;font-weight:800;font-size:12px;cursor:pointer;">🎤 Nói Chấm AI</button>' +
          '<button type="button" onclick="window.ieltsSetPlSpkQuick(' + i + ',55)" style="background:#f1f5f9;color:#334155;border:1px solid #cbd5e1;padding:5px 8px;border-radius:8px;font-size:11.5px;font-weight:800;cursor:pointer;">Tự đánh giá: Trung bình</button>' +
          '<button type="button" onclick="window.ieltsSetPlSpkQuick(' + i + ',82)" style="background:#dcfce7;color:#15803d;border:1px solid #86efac;padding:5px 8px;border-radius:8px;font-size:11.5px;font-weight:800;cursor:pointer;">Tự đánh giá: Trôi chảy</button>' +
        '</div>' +
        '<div id="ielts-pl-spk-st-' + i + '" style="margin-top:6px;font-size:12.2px;font-weight:800;">' + (sc !== undefined ? ('<span style="color:#15803d;">✅ Đã ghi nhận Speaking câu ' + (i + 1) + ': ' + sc + '%</span>') : '') + '</div>' +
      '</div>';
    }).join('');

    return '<div id="ielts-tier1-room">' +
      '<div class="g6-exam-banner">' +
        '<strong class="g6-exam-banner-title">⚡ IELTS Quick Placement Test (20 Phút • 6 Nghe + 8 Đọc + 3 Nói AI)</strong>' +
        '<span id="ielts-pl-timer" style="background:#fef3c7;border:2px solid #f59e0b;color:#92400e;padding:4px 11px;border-radius:10px;font-weight:900;font-size:13.5px;">⏱️ ' + fmtMMSS(st.plSecLeft) + '</span>' +
        '<button type="button" onclick="window.ieltsClosePlacement()" style="background:#f8fafc;color:#0f172a;border:1.5px solid #94a3b8;padding:5px 10px;border-radius:9px;font-weight:800;font-size:12px;cursor:pointer;">✕ Thu gọn</button>' +
      '</div>' +
      '<div class="g6-part-head"><span>🎧 Phần 1: Quick Listening (6 Câu — Band 4.5 → 8.0)</span></div>' +
      renderMcqList(pl.listening_questions, st.plAns, st.plGraded, 'ieltsPickPl', 'ielts_pl') +
      '<div class="g6-part-head"><span>📖 Phần 2: Short Academic Reading (8 Câu — Band 4.5 → 8.5)</span></div>' +
      renderMcqList(pl.reading_questions.map(function(q) { return q; }),
        (function() {
          var m = {};
          for (var k = 0; k < (pl.reading_questions || []).length; k++) {
            var gi = k + (pl.listening_questions || []).length;
            if (st.plAns[gi] !== undefined) m[k] = st.plAns[gi];
          }
          return m;
        })(),
        st.plGraded,
        'ieltsPickPlReading',
        'ielts_pl_r'
      ) +
      '<div class="g6-part-head"><span>🎤 Phần 3: Speaking AI Interview (3 Câu Phỏng Vấn Nhanh)</span></div>' +
      spkHtml +
      '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px;">' +
        '<button type="button" id="ielts-pl-submit-btn" class="i3-cta-btn is-green" onclick="window.ieltsGradePlacement()">✅ Nộp Bài &amp; Chẩn Đoán Band Ngay</button>' +
        '<span style="font-size:12px;color:#64748b;font-weight:700;">Chấm điểm tức thì • Gợi ý chặng Tầng 2 • Lưu câu sai vào Sổ Lỗi Sai</span>' +
      '</div>' +
    '</div>';
  }

  window.ieltsPickPlReading = function(rIdx, oi) {
    var im = window.IELTS_MASTER;
    var offset = (im && im.placement_test && im.placement_test.listening_questions) ? im.placement_test.listening_questions.length : 6;
    if (window.ielts3State.plGraded) return;
    window.ielts3State.plAns[offset + rIdx] = oi;
    var qEl = document.getElementById('ielts_pl_r_q_' + rIdx);
    if (qEl) qEl.querySelectorAll('.g6-opt-btn').forEach(function(b, k) { b.classList.toggle('is-sel', k === oi); });
  };

  function renderDrillBar(drills, activeIdx, doneMap, skillLabel) {
    var list = drills || [];
    var tot = list.length;
    var cur = Math.max(0, Math.min(Math.max(0, tot - 1), Number(activeIdx) || 0));
    var optsHtml = list.map(function(dr, i) {
      var num2 = (i < 9 ? '0' : '') + (i + 1);
      var tot2 = (tot < 10 ? '0' : '') + tot;
      var shortTitle = String(dr.title || '').replace(/\s*\(Band [^)]+\)\s*$/i, '');
      if (shortTitle.length > 46) shortTitle = shortTitle.slice(0, 45) + '…';
      var isDone = !!doneMap[dr.id];
      return '<option value="' + i + '"' + (i === cur ? ' selected' : '') + '>' + (isDone ? '✅ ' : '') + 'Bài ' + num2 + '/' + tot2 + ' • ' + esc(shortTitle) + '</option>';
    }).join('');
    return '<div class="edtech-nav-bar" id="ielts-t2-drill-bar">' +
      '<div class="edtech-nav-group">' +
        '<button type="button" id="ielts-t2-prev-btn" class="edtech-nav-arrow" title="Bài trước"' + (cur <= 0 ? ' disabled' : '') + ' onclick="window.ieltsSelectT2Drill(' + (cur - 1) + ')">' + I3_ICO_CHEV_L + '</button>' +
        '<div class="edtech-select-3d-wrap">' +
          '<select id="ielts-t2-lesson-sel" class="edtech-select-3d" aria-label="Chọn bài luyện ' + esc(skillLabel) + '" onchange="window.ieltsSelectT2Drill(this.value)">' + optsHtml + '</select>' +
          '<span class="edtech-select-3d-badge" aria-hidden="true">' + I3_ICO_CHEV_D_W + '</span>' +
        '</div>' +
        '<button type="button" id="ielts-t2-next-btn" class="edtech-nav-arrow" title="Bài kế tiếp"' + (cur >= tot - 1 ? ' disabled' : '') + ' onclick="window.ieltsSelectT2Drill(' + (cur + 1) + ')">' + I3_ICO_CHEV_R + '</button>' +
      '</div>' +
      '<button type="button" id="ielts-t2-infinite-btn" class="edtech-inf-btn" onclick="window.ieltsGenBandInfiniteDrill()">' + I3_ICO_SPIN_W + '<span>Sinh Bài Luyện Mới Vô Hạn</span></button>' +
    '</div>';
  }

  function renderTier2Controls(im, st) {
    var bands = im.band_levels || [];
    var mastered = loadMasteredBands();
    var curBand = bands.find(function(b) { return b.id === st.activeBandId; }) || bands[0];
    var nextBandObj = bands.find(function(b) { return b.id === curBand.nextBandId; }) || curBand;
    var rd = computeBandReadiness(curBand.id);

    var isT2Active = (st.activePane === 'tier2');
    var bandCardsHtml = bands.map(function(b) {
      var isAct = isT2Active && (b.id === curBand.id);
      var isRec = b.id === st.recommendedBandId;
      var isOk = !!mastered[b.id];
      return '<button type="button" class="i3-bcard' + (isAct ? ' is-active' : '') + (isRec ? ' is-recommended' : '') + '" data-band="' + esc(b.id) + '" onclick="window.ieltsSelectBand(\'' + esc(b.id) + '\')">' +
        (isRec ? '<span class="i3-rec-pill">✨ GỢI Ý CHO BẠN</span>' : (isOk ? '<span class="i3-rec-pill" style="background:#16a34a;">✅ ĐẠT BAND ' + mastered[b.id] + '</span>' : '')) +
        '<span class="i3-bico">' + b.icon + '</span>' +
        '<span class="i3-bname">' + esc(b.short) + '</span>' +
        '<span class="i3-bsub">' + esc(b.sub) + '</span>' +
      '</button>';
    }).join('');

    return '<section id="ielts-tier2-wrap" class="i3-tier">' +
      '<div class="i3-head">' +
        '<div>' +
          '<div class="i3-title">📈 Tầng 2 — Lộ Trình Luyện Tập Nâng Band (5 Cấp Độ Độc Lập • 300 Bài 0% Trùng Lặp)</div>' +
          '<div class="i3-sub">Mỗi mốc Band có 60 bài riêng (15 Listening • 15 Reading • 15 Speaking AI • 15 Writing Lab) + Sinh đề vô hạn.</div>' +
        '</div>' +
      '</div>' +
      '<div class="i3-band-grid">' + bandCardsHtml + '</div>' +
      '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:8px;">' +
        '<div id="ielts-band-readiness" class="i3-readiness-box">' +
          '<div class="i3-readiness-top">' +
            '<span>📊 Độ sẵn sàng lên ' + esc(nextBandObj.short) + ': <b id="ielts-rd-pct" style="color:#0284c7;">' + rd.pct + '%</b></span>' +
            '<span style="font-size:11.2px;color:' + (rd.ready ? '#15803d' : '#0369a1') + ';">' + (rd.ready ? '🚀 Đủ điều kiện bứt phá Band!' : ('Đã xong ' + rd.doneCnt + '/10 bài • TB: ' + rd.avg10.toFixed(1) + '/10')) + '</span>' +
          '</div>' +
          '<div class="i3-readiness-track"><div class="i3-readiness-fill" style="width:' + rd.pct + '%;"></div></div>' +
          '<div class="i3-readiness-sub">Hoàn thành ≥ 10 bài với điểm TB ≥ 7.5 để sẵn sàng bứt phá Band.</div>' +
        '</div>' +
        '<button type="button" id="ielts-levelup-btn" class="i3-cta-btn is-amber" style="padding:10px 14px;font-size:12.6px;" onclick="window.ieltsSelectBandSkill(\'levelup\')">🔄 Thi Đánh Giá Lên Band (' + esc(curBand.short) + ')</button>' +
      '</div>' +
      '<div class="i3-goal-strip" style="background:rgba(255,255,255,0.75);border:1px solid #a7f3d0;border-radius:10px;padding:7px 10px;font-size:12px;color:#065f46;margin-bottom:8px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;">' +
        '<span><b>🎯 Mục tiêu ' + esc(curBand.short) + ':</b> ' + esc((curBand.goals || []).join(' • ')) + '</span>' +
        '<span id="ielts-band-total-pill" style="background:#dcfce7;color:#14532d;padding:2px 9px;border-radius:99px;font-size:11.2px;font-weight:800;">🔒 60 bài độc lập + Sinh đề vô hạn</span>' +
      '</div>' +
      '<div class="i3-skill-tabs">' +
        '<button type="button" class="i3-stab' + (isT2Active && st.activeSkill === 'listening' ? ' is-active' : '') + '" data-skill="listening" onclick="window.ieltsSelectBandSkill(\'listening\')"><span>' + I3_ICO_HEAD + 'Listening</span><small>15 Bài + Dictation</small></button>' +
        '<button type="button" class="i3-stab' + (isT2Active && st.activeSkill === 'reading' ? ' is-active' : '') + '" data-skill="reading" onclick="window.ieltsSelectBandSkill(\'reading\')"><span>' + I3_ICO_BOOK + 'Reading</span><small>15 Bài Chia Đôi</small></button>' +
        '<button type="button" class="i3-stab' + (isT2Active && st.activeSkill === 'speaking' ? ' is-active' : '') + '" data-skill="speaking" onclick="window.ieltsSelectBandSkill(\'speaking\')"><span>' + I3_ICO_MIC + 'Speaking AI</span><small>15 Đề + Giám Khảo</small></button>' +
        '<button type="button" class="i3-stab' + (isT2Active && st.activeSkill === 'writing' ? ' is-active' : '') + '" data-skill="writing" onclick="window.ieltsSelectBandSkill(\'writing\')"><span>' + I3_ICO_PEN + 'Writing Lab</span><small>15 Đề Chuẩn Band</small></button>' +
        '<button type="button" class="i3-stab' + (isT2Active && st.activeSkill === 'freewrite' ? ' is-active' : '') + '" data-skill="freewrite" onclick="window.ieltsSelectBandSkill(\'freewrite\')"><span>✨ Tự Viết AI</span><small>Chấm Văn Phong</small></button>' +
      '</div>' +
    '</section>';
  }

  function renderTier2Workspace(im, st) {
    var bands = im.band_levels || [];
    var doneMap = loadDoneDrills();
    var curBand = bands.find(function(b) { return b.id === st.activeBandId; }) || bands[0];
    var bank = getBandBank(im, curBand.id);
    if (!st.t2DrillIdx) st.t2DrillIdx = { listening: 0, reading: 0, speaking: 0, writing: 0 };

    var skillBody = '';
    if (st.activeSkill === 'listening' && bank) {
      var lDrills = bank.listening || [];
      var li = (st.t2DrillIdx.listening || 0) % Math.max(1, lDrills.length);
      var useInfL = st.t2InfDrill && st.t2InfDrill.bandId === curBand.id && st.t2InfDrill.skill === 'listening';
      var lDr = useInfL ? st.t2InfDrill : lDrills[li];
      var isDictLesson = !useInfL && lDr && lDr.isDictation;
      var navBarL = renderDrillBar(lDrills, li, doneMap, 'Listening ' + curBand.short);
      if (isDictLesson && typeof window.icdRenderDictationPanel === 'function') {
        if (window.icdState && typeof lDr.dictationIdx === 'number') window.icdState.dictIdx = lDr.dictationIdx;
        skillBody = navBarL +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">' +
            '<strong style="font-size:13.5px;color:#0369a1;">✍️ [' + esc(lDr.id) + '] ' + esc(lDr.title) + '</strong>' +
            '<button type="button" onclick="window.ieltsMarkT2DrillDone(\'' + esc(lDr.id) + '\')" style="background:#16a34a;color:#fff;border:none;border-bottom:3px solid #15803d;padding:5px 10px;border-radius:9px;font-weight:800;font-size:11.8px;cursor:pointer;">' + (doneMap[lDr.id] ? '✅ Đã Hoàn Thành' : '☑️ Đánh Dấu Hoàn Thành') + '</button>' +
          '</div>' +
          window.icdRenderDictationPanel(bank, curBand.short);
      } else {
        var lKey = curBand.id + '|listening|' + (lDr ? lDr.id : '');
        var lQs = useInfL ? (lDr.questions || [])
          : ((st.t2ShuffleKey === lKey && Array.isArray(st.t2ShuffledQs)) ? st.t2ShuffledQs : prepareT2Questions(lDr, true, false));
        window._ieltsCurT2Qs = lQs;
        window._ieltsCurDrillId = lDr ? lDr.id : '';
        var lOk = lQs.filter(function(q, i) { return st.t2Ans[i] === q.ans; }).length;
        skillBody =
          navBarL +
          (typeof window.icdRenderAccentBar === 'function' ? window.icdRenderAccentBar() : '') +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">' +
            '<strong style="font-size:13.5px;color:#0369a1;">🎧 [' + esc(lDr.id) + '] ' + esc(lDr.title) + ' (' + lQs.length + ' câu • Độc lập 100%)</strong>' +
            (useInfL ? '<span style="background:#ffedd5;color:#c2410c;padding:2px 9px;border-radius:99px;font-size:11px;font-weight:800;">🎲 Đề tự sinh vô hạn theo ma trận ' + esc(curBand.short) + '</span>' : '') +
          '</div>' +
          renderMcqList(lQs, st.t2Ans, st.t2Graded, 'ieltsPickT2', 'ielts_t2') +
          '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:10px;">' +
            '<button type="button" id="ielts-t2-grade-btn" class="i3-cta-btn is-green" onclick="window.ieltsGradeT2()">✅ Chấm Điểm Listening &amp; Cập Nhật Độ Sẵn Sàng</button>' +
            (st.t2Graded ? '<span style="font-weight:900;color:#15803d;font-size:13.8px;">🏆 Đạt ' + lOk + '/' + lQs.length + ' câu (Band ' + pctToIeltsBand(lOk / Math.max(1, lQs.length)).toFixed(1) + ') • Đã tích xanh ✅ ' + esc(lDr.id) + '!</span>' : '') +
          '</div>';
      }
    } else if (st.activeSkill === 'reading' && bank) {
      var rDrills = bank.reading || [];
      var ri = (st.t2DrillIdx.reading || 0) % Math.max(1, rDrills.length);
      var useInfR = st.t2InfDrill && st.t2InfDrill.bandId === curBand.id && st.t2InfDrill.skill === 'reading';
      var rDr = useInfR ? st.t2InfDrill : rDrills[ri];
      var rKey = curBand.id + '|reading|' + (rDr ? rDr.id : '');
      var rQs = useInfR ? (rDr.questions || [])
        : ((st.t2ShuffleKey === rKey && Array.isArray(st.t2ShuffledQs)) ? st.t2ShuffledQs : prepareT2Questions(rDr, false, false));
      window._ieltsCurT2Qs = rQs;
      window._ieltsCurDrillId = rDr ? rDr.id : '';
      var rOk = rQs.filter(function(q, i) { return st.t2Ans[i] === q.ans; }).length;
      var rGradeHtml =
        '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;">' +
          '<button type="button" id="ielts-t2-grade-btn" class="i3-cta-btn is-green" onclick="window.ieltsGradeT2()">✅ Chấm Điểm Reading &amp; Mở Dẫn Chứng</button>' +
          (st.t2Graded ? '<span style="font-weight:900;color:#15803d;font-size:13.5px;">🏆 Đạt ' + rOk + '/' + rQs.length + ' câu (Band ' + pctToIeltsBand(rOk / Math.max(1, rQs.length)).toFixed(1) + ') • ✅ ' + esc(rDr.id) + '!</span>' : '') +
        '</div>';
      var rContent = (typeof window.ltaRenderCdReadingShell === 'function')
        ? window.ltaRenderCdReadingShell('ielts_t2', '[' + rDr.id + '] ' + rDr.title, rDr.passage, rQs, st.t2Ans, st.t2Graded, 'ieltsPickT2', rGradeHtml)
        : (renderMcqList(rQs, st.t2Ans, st.t2Graded, 'ieltsPickT2', 'ielts_t2') + rGradeHtml);
      skillBody =
        renderDrillBar(rDrills, ri, doneMap, 'Reading ' + curBand.short) +
        (useInfR ? '<div style="margin-bottom:6px;"><span style="background:#ffedd5;color:#c2410c;padding:2px 9px;border-radius:99px;font-size:11px;font-weight:800;">🎲 Đề Reading tự sinh &amp; xáo trộn câu hỏi + đáp án</span></div>' : '') +
        rContent;
    } else if (st.activeSkill === 'speaking' && bank) {
      var sDrills = bank.speaking || [];
      var si = (st.t2DrillIdx.speaking || 0) % Math.max(1, sDrills.length);
      var sDr = sDrills[si];
      window._ieltsCurDrillId = sDr ? sDr.id : '';
      var spModeBar =
        '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:9px;">' +
          '<button type="button" id="ielts-smode-prac" class="i3-drill-btn' + (st.t2SpeakMode !== 'examiner' ? ' is-active' : '') + '" onclick="window.ielts3State.t2SpeakMode=\'practice\';window._renderIelts3Tier();">' + I3_ICO_MIC + 'Luyện Nói Từng Phần (Part 1–3)</button>' +
          '<button type="button" id="ielts-smode-exam" class="i3-drill-btn' + (st.t2SpeakMode === 'examiner' ? ' is-active' : '') + '" onclick="window.ielts3State.t2SpeakMode=\'examiner\';window.icdExStartStage(1,\'' + esc(sDr.id) + '\');">🎓 Phỏng Vấn Giám Khảo Ảo (Full 3 Parts • WPM &amp; Từ Đệm)</button>' +
        '</div>';
      var vocStrip = (sDr.vocab || []).map(function(v) {
        return '<button type="button" onclick="if(typeof window.playG6AudioByKey===\'function\'){window._g6AudioMap[\'v_' + esc(v[0]) + '\']=\'' + esc(v[0]).replace(/'/g, "\\'") + '\';window.playG6AudioByKey(\'v_' + esc(v[0]) + '\',0.9);}" style="background:#f5f3ff;border:1.5px solid #c4b5fd;color:#5b21b6;padding:4px 9px;border-radius:99px;font-size:12px;font-weight:800;cursor:pointer;">🔊 ' + esc(v[0]) + ' <small style="opacity:.8;">' + esc(v[1] || '') + ' • ' + esc(v[2] || '') + '</small></button>';
      }).join('');
      var spBody = (st.t2SpeakMode === 'examiner' && typeof window.icdRenderAiExaminerPanel === 'function')
        ? window.icdRenderAiExaminerPanel(sDr)
        : ((typeof window.ltaRenderSpeakingSimHtml === 'function' ? window.ltaRenderSpeakingSimHtml('ielts', sDr) : '') + '<div id="g6-spk-result" style="margin-top:8px;"></div>');
      skillBody =
        spModeBar +
        renderDrillBar(sDrills, si, doneMap, 'Speaking AI (15 Đề ' + curBand.short + ')') +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;margin-bottom:7px;">' +
          '<strong style="font-size:13.5px;color:#6d28d9;">🎤 [' + esc(sDr.id) + '] ' + esc(sDr.title) + ' (Part 1 • Cue Card 1p/2p • Part 3 • Nghe Lại Giọng Em)</strong>' +
          '<button type="button" onclick="window.ieltsMarkT2DrillDone(\'' + esc(sDr.id) + '\')" style="background:#16a34a;color:#fff;border:none;border-bottom:3px solid #15803d;padding:5px 10px;border-radius:9px;font-weight:800;font-size:11.8px;cursor:pointer;">' + (doneMap[sDr.id] ? '✅ Đã Hoàn Thành' : '☑️ Đánh Dấu Đã Luyện Nói') + '</button>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px;">' + vocStrip + '</div>' +
        spBody;
    } else if (st.activeSkill === 'writing' && bank) {
      var wUse80 = window.icpState && window.icpState.wMode === 'bank80';
      var modeToggle =
        '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:9px;">' +
          '<button type="button" id="icp-t2-wmode-band" class="g10-set-btn' + (!wUse80 ? ' is-active' : '') + '" onclick="if(window.icpState)window.icpState.wMode=\'band\';window._renderIelts3Tier();">✍️ 15 Đề Chuẩn ' + esc(curBand.short) + ' (7 T1 + 8 T2)</button>' +
          '<button type="button" id="icp-t2-wmode-80" class="g10-set-btn' + (wUse80 ? ' is-active' : '') + '" onclick="if(window.icpState)window.icpState.wMode=\'bank80\';window._renderIelts3Tier();">📚 Kho 80 Đề Writing Chuẩn Cambridge (2-Way AI)</button>' +
        '</div>';
      if (wUse80 && typeof window.icpRenderWriting80Panel === 'function') {
        skillBody = modeToggle + window.icpRenderWriting80Panel();
      } else {
      var wDrills = bank.writing || [];
      var wi = (st.t2DrillIdx.writing || 0) % Math.max(1, wDrills.length);
      var wDr = wDrills[wi];
      window._ieltsCurDrillId = wDr ? wDr.id : '';
      var editorShell = (typeof window.ltaBuildWritingEditorShell === 'function')
        ? window.ltaBuildWritingEditorShell('ielts', wDr)
        : '';
      skillBody = modeToggle +
        renderDrillBar(wDrills, wi, doneMap, 'Writing Lab (' + curBand.short + ')') +
        '<div class="lta-wlab-box" id="ielts-writing-lab">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">' +
            '<strong style="font-size:14.2px;color:#b45309;">✍️ [' + esc(wDr.id) + ' • ' + esc(wDr.task) + ' — ' + esc(wDr.type) + '] ' + esc(wDr.title) + '</strong>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
              '<button type="button" onclick="window.ieltsSelectBandSkill(\'freewrite\')" style="background:linear-gradient(135deg,#e11d48,#be123c);color:#fff;border:none;border-bottom:3px solid #881337;padding:5px 10px;border-radius:9px;font-weight:800;font-size:11.8px;cursor:pointer;">✨ Chấm Văn Phong AI Tự Do</button>' +
              '<button type="button" onclick="window.ieltsMarkT2DrillDone(\'' + esc(wDr.id) + '\')" style="background:#16a34a;color:#fff;border:none;border-bottom:3px solid #15803d;padding:5px 10px;border-radius:9px;font-weight:800;font-size:11.8px;cursor:pointer;">' + (doneMap[wDr.id] ? '✅ Đã Hoàn Thành' : '☑️ Đánh Dấu Hoàn Thành') + '</button>' +
            '</div>' +
          '</div>' +
          '<div style="background:#fffbeb;border-left:4px solid #d97706;border-radius:9px;padding:9px 11px;font-size:13.4px;font-weight:700;margin-bottom:8px;"><b>📋 Đề bài (' + esc(wDr.task) + ' — ' + esc(wDr.type) + '):</b><br/>' + esc(wDr.prompt) + '</div>' +
          editorShell +
          '<div style="background:#fffbeb;border:1.5px solid #fde68a;border-radius:9px;padding:9px 11px;font-size:13px;margin:9px 0 8px;"><b>' + I3_ICO_LIST + 'Dàn ý chuẩn ' + esc(curBand.short) + ':</b><ul style="margin:5px 0 0 18px;padding:0;">' +
            (wDr.outline || []).map(function(o) { return '<li style="margin:3px 0;">' + esc(o) + '</li>'; }).join('') +
          '</ul></div>' +
          '<div style="margin-bottom:8px;"><b style="font-size:12.5px;color:#0f766e;">💎 Từ vựng &amp; Collocations ăn điểm:</b><div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:4px;">' +
            (wDr.band8_vocab || []).map(function(v) {
              var txt = Array.isArray(v) ? (v[0] + ': ' + v[1]) : String(v);
              return '<span style="background:#ecfdf5;border:1px solid #6ee7b7;color:#065f46;padding:3px 8px;border-radius:8px;font-size:12px;font-weight:700;">' + esc(txt) + '</span>';
            }).join('') +
          '</div></div>' +
          '<details style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:10px;padding:9px 11px;"><summary style="font-weight:900;color:#1d4ed8;cursor:pointer;font-size:13.4px;">📖 Xem Bài Mẫu Đạt Chuẩn ' + esc(curBand.short) + '</summary><div style="margin-top:8px;font-size:13.4px;line-height:1.7;white-space:pre-line;color:#0f172a;">' + esc(wDr.model || wDr.model_essay || '') + '</div></details>' +
        '</div>';
      }
    } else if (st.activeSkill === 'freewrite') {
      skillBody = (typeof window.ltaRenderFreeWritingHtml === 'function')
        ? window.ltaRenderFreeWritingHtml('fwa_ielts', 'IELTS Writing Practice — ' + curBand.short)
        : '<div style="padding:12px;">Đang nạp Phòng Tự Viết &amp; Chấm Văn Phong AI...</div>';
    } else if (st.activeSkill === 'levelup') {
      var lqs = st.t2LvlQs || [];
      var lok = lqs.filter(function(q, i) { return st.t2LvlAns[i] === q.ans; }).length;
      var lband = pctToIeltsBand(lok / Math.max(1, lqs.length));
      var passed = lband >= (curBand.minBand + 0.5);
      skillBody =
        '<div class="g6-exam-banner">' +
          '<strong class="g6-exam-banner-title">🔄 Bài Thi Đánh Giá Lên Band — ' + esc(curBand.short) + ' (' + lqs.length + ' Câu Tổng Hợp Độc Lập)</strong>' +
          '<span style="background:#fef3c7;color:#92400e;padding:4px 10px;border-radius:9px;font-weight:900;font-size:12.5px;">Mục tiêu đạt: ≥ Band ' + (curBand.minBand + 0.5).toFixed(1) + '</span>' +
        '</div>' +
        renderMcqList(lqs, st.t2LvlAns, st.t2LvlGraded, 'ieltsPickLvl', 'ielts_lvl') +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:10px;">' +
          '<button type="button" class="i3-cta-btn is-amber" onclick="window.ieltsGradeLvl()">🏆 Nộp Bài Đánh Giá Lên Band</button>' +
          (st.t2LvlGraded ? ('<span style="font-weight:900;font-size:14px;color:' + (passed ? '#15803d' : '#dc2626') + ';">' + (passed ? ('🎉 CHÚC MỪNG LÊN BAND! Đạt Band ' + lband.toFixed(1) + ' (' + lok + '/' + lqs.length + ' câu) — Đã mở khóa chặng kế tiếp!') : ('📌 Đạt Band ' + lband.toFixed(1) + ' (' + lok + '/' + lqs.length + ' câu) — Hãy ôn lại Sổ Lỗi Sai rồi thi lại!')) + '</span>') : '') +
        '</div>';
    }

    return '<div id="ielts-t2-workspace">' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:9px;padding-bottom:8px;border-bottom:1.5px dashed #cbd5e1;">' +
        '<strong class="i3-ws-title" style="font-size:14.2px;color:#0f172a;">' + esc(curBand.title) + '</strong>' +
        '<span style="background:#dcfce7;color:#14532d;padding:3px 9px;border-radius:99px;font-size:11.4px;font-weight:800;">🔒 Kho riêng ' + esc(curBand.short) + ' • 60 bài độc lập + Sinh đề vô hạn</span>' +
      '</div>' +
      '<div id="ielts-t2-skill-body">' + skillBody + '</div>' +
    '</div>';
  }

  function renderTier3Controls(im, st) {
    var mbList = window.ieltsMistakeBank.load();
    var mbCount = mbList.length;
    var isT3 = (st.activePane === 'tier3');

    return '<section id="ielts-tier3-wrap" class="i3-tier">' +
      '<div class="i3-head">' +
        '<div>' +
          '<div class="i3-title">🏆 Tầng 3 — Phòng Thi Mô Phỏng Thực Chiến &amp; Sổ Lỗi Sai Tích Lũy</div>' +
          '<div class="i3-sub">Thi thử chuẩn Cambridge 4 kỹ năng, trộn đề vô hạn, cẩm nang tránh bẫy hay sai và phòng vá lỗ hổng đồng bộ riêng cho từng nick.</div>' +
        '</div>' +
      '</div>' +
      '<div class="i3-t3-grid">' +
        '<button type="button" class="i3-tool-card t-cam' + (isT3 && (st.t3Tool === 'cambridge' || st.t3Tool === 'writing80') ? ' is-active' : '') + '" data-t3="cambridge" onclick="window.ieltsOpenT3Tool(\'cambridge\')">' +
          '<span class="i3-tool-ico">🎯</span>' +
          '<span class="i3-tool-title">20 Bộ Đề Chuẩn Cambridge (Cam 01 → 20)</span>' +
          '<span class="i3-tool-sub">1.600 câu (40L + 40R) • Lọc 10 Chủ đề • Split-Screen • 80 Đề Writing</span>' +
        '</button>' +
        '<button type="button" class="i3-tool-card t-inf' + (isT3 && st.t3Tool === 'infinite' ? ' is-active' : '') + '" data-t3="infinite" onclick="window.ieltsOpenT3Tool(\'infinite\')">' +
          '<span class="i3-tool-ico">🎲</span>' +
          '<span class="i3-tool-title">Sinh Đề Thi Mô Phỏng Vô Hạn</span>' +
          '<span class="i3-tool-sub">Tự động trộn đề mới không trùng lặp theo từng kỹ năng L / R</span>' +
        '</button>' +
        '<button type="button" class="i3-tool-card t-trp' + (isT3 && st.t3Tool === 'traps' ? ' is-active' : '') + '" data-t3="traps" onclick="window.ieltsOpenT3Tool(\'traps\')">' +
          '<span class="i3-tool-ico">💡</span>' +
          '<span class="i3-tool-title">25 Bí Kíp Tránh Bẫy &amp; 200 Paraphrase</span>' +
          '<span class="i3-tool-sub">25 Chiến thuật Cambridge 1–20 + Kho 200 từ Band 8.0+ &amp; Mini-Test 3p</span>' +
        '</button>' +
        '<button type="button" class="i3-tool-card t-mb' + (isT3 && st.t3Tool === 'mistakes' ? ' is-active' : '') + '" data-t3="mistakes" onclick="window.ieltsOpenT3Tool(\'mistakes\')">' +
          '<span class="i3-tool-ico">📕</span>' +
          '<span class="i3-tool-title">Sổ Lỗi Sai Tích Lũy Của Nick <span class="ielts-mb-cnt-badge">' + mbCount + '</span></span>' +
          '<span class="i3-tool-sub">Đồng bộ Firebase • Làm đúng 2 lần liên tiếp tự động ✅ Đã Khắc Phục</span>' +
        '</button>' +
      '</div>' +
    '</section>';
  }

  function renderTier3Panel(im, st) {
    var mbList = window.ieltsMistakeBank.load();
    var uid = getCurUid();
    var panelHtml = '';
    if (st.t3Tool === 'cambridge') {
      if (typeof window.icpRenderCam20Panel === 'function') {
        panelHtml = window.icpRenderCam20Panel();
      } else {
        panelHtml = '<div id="ielts-t3-panel">Đang tải 20 Bộ Đề Cambridge...</div>';
      }
    } else if (st.t3Tool === 'writing80') {
      panelHtml = '<div id="ielts-t3-panel">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;margin-bottom:10px;">' +
          '<strong id="icp-w80-main-title" style="flex:1 1 240px;min-width:0;font-size:15px;color:#1e3a8a;word-wrap:break-word;overflow-wrap:break-word;white-space:normal;line-height:1.4;">✍️ Kho 80 Đề Writing Chuẩn Cambridge (40 Task 1 + 40 Task 2 • Liên Kết 2 Chiều)</strong>' +
          '<button type="button" class="g10-set-btn" style="flex-shrink:0;" onclick="window.ieltsOpenT3Tool(\'cambridge\')">⬅️ Quay lại 20 Đề Cambridge</button>' +
        '</div>' +
        (typeof window.icpRenderWriting80Panel === 'function' ? window.icpRenderWriting80Panel() : '') +
      '</div>';
    } else if (st.t3Tool === 'infinite') {
      var iqs = st.infQs || [];
      var iok = iqs.filter(function(q, i) { return st.infAns[i] === q.ans; }).length;
      panelHtml =
        '<div id="ielts-t3-panel">' +
          '<div class="g6-exam-banner">' +
            '<strong class="g6-exam-banner-title">🎲 Đề Mô Phỏng IELTS Tự Sinh Mã #' + (100 + st.infSeed) + ' (' + iqs.length + ' Câu Không Trùng Lặp)</strong>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
              '<button type="button" class="g10-set-btn' + (st.infSkill === 'both' ? ' is-active' : '') + '" onclick="window.ieltsGenInfinite(\'both\',true)">Full L+R</button>' +
              '<button type="button" class="g10-set-btn' + (st.infSkill === 'listening' ? ' is-active' : '') + '" onclick="window.ieltsGenInfinite(\'listening\',true)">Chỉ Listening</button>' +
              '<button type="button" class="g10-set-btn' + (st.infSkill === 'reading' ? ' is-active' : '') + '" onclick="window.ieltsGenInfinite(\'reading\',true)">Chỉ Reading</button>' +
              '<button type="button" id="ielts-inf-regen-btn" onclick="window.ieltsGenInfinite(window.ielts3State.infSkill,true)" style="display:inline-flex;align-items:center;gap:5px;background:linear-gradient(135deg,#f97316,#ea580c);color:#fff;border:none;border-bottom:3.5px solid #c2410c;padding:6px 12px;border-radius:10px;font-weight:800;font-size:12px;cursor:pointer;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg><span>Trộn Đề Mới</span></button>' +
            '</div>' +
          '</div>' +
          renderMcqList(iqs, st.infAns, st.infGraded, 'ieltsPickInf', 'ielts_inf') +
          '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:10px;">' +
            '<button type="button" class="i3-cta-btn is-green" onclick="window.ieltsGradeInf()">✅ Chấm Điểm &amp; Lưu Câu Sai</button>' +
            (st.infGraded ? '<span style="font-weight:900;color:#15803d;">🏆 Đạt ' + iok + '/' + iqs.length + ' câu — Quy đổi Band ' + pctToIeltsBand(iok / Math.max(1, iqs.length)).toFixed(1) + '</span>' : '') +
          '</div>' +
        '</div>';
    } else if (st.t3Tool === 'traps') {
      panelHtml = (typeof window.icpRenderTraps25Panel === 'function')
        ? window.icpRenderTraps25Panel()
        : '<div id="ielts-t3-panel">Đang tải 25 Chiến thuật &amp; 200 Paraphrase...</div>';
    } else if (st.t3Tool === 'mistakes') {
      var flt = st.mbFilter || 'all';
      var filtered = mbList.filter(function(it) {
        if (flt === 'all') return true;
        if (flt === 'tfng') return (it.qType || '').toLowerCase().indexOf('not given') !== -1;
        if (flt === 'matching') return (it.qType || '').toLowerCase().indexOf('matching') !== -1;
        return String(it.skill || '').toLowerCase() === flt;
      });
      var filterBtns = [
        ['all', 'Tất cả (' + mbList.length + ')'],
        ['listening', '🎧 Listening'],
        ['reading', '📖 Reading'],
        ['tfng', '🎯 T/F/NG'],
        ['matching', '📑 Matching'],
        ['speaking', '🎤 Phát âm'],
        ['writing', '✍️ Ngữ pháp']
      ].map(function(f) {
        return '<button type="button" class="g10-set-btn' + (flt === f[0] ? ' is-active' : '') + '" onclick="window.ieltsMbSetFilter(\'' + f[0] + '\')">' + f[1] + '</button>';
      }).join('');

      var itemsHtml = !filtered.length
        ? '<div style="text-align:center;padding:20px;color:#15803d;font-weight:800;">🎉 Tuyệt vời! Không có lỗi sai nào đang tồn đọng trong mục này. Làm bài tập ở Tầng 1, 2 hoặc 3 — mọi câu sai sẽ tự động được gom về đây để vá lỗ hổng!</div>'
        : filtered.map(function(it, idx) {
            var ds = st.mbDrillState[it.id] || {};
            var isMcq = Array.isArray(it.opts) && it.opts.length >= 2;
            var actionHtml = '';
            if (isMcq) {
              actionHtml = '<div class="g6-opt-grid" style="margin-top:6px;">' +
                it.opts.map(function(o, oi) {
                  var cls = 'g6-opt-btn';
                  if (ds.picked === oi) cls += ds.ok ? ' is-ok' : ' is-bad';
                  var inner = (typeof window._formatG6OptHtml === 'function') ? window._formatG6OptHtml(o, oi) : esc(o);
                  return '<button type="button" class="' + cls + '" onclick="window.ieltsMbAnswerMcq(\'' + esc(it.id) + '\',' + oi + ')">' + inner + '</button>';
                }).join('') +
              '</div>';
            } else {
              actionHtml =
                (it.detail ? '<div style="font-size:12.4px;color:#475569;margin:4px 0;">' + esc(it.detail) + '</div>' : '') +
                '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:7px;">' +
                  (it.word ? '<button type="button" onclick="if(typeof window.playG6AudioByKey===\'function\'){window._g6AudioMap[\'mbw_' + idx + '\']=\'' + esc(it.word).replace(/'/g, "\\'") + '\';window.playG6AudioByKey(\'mbw_' + idx + '\',0.88);}" style="background:#0ea5e9;color:#fff;border:none;border-bottom:3px solid #0369a1;padding:6px 10px;border-radius:9px;font-weight:800;font-size:12px;cursor:pointer;">🔊 Nghe Phát Âm Chuẩn</button>' : '') +
                  '<button type="button" class="i3-cta-btn is-green" style="padding:6px 12px;font-size:12px;" onclick="window.ieltsMbPassSkillItem(\'' + esc(it.id) + '\')">✅ Xác Nhận Luyện Chuẩn (+1/2)</button>' +
                '</div>';
            }
            return '<div class="g6-qcard-item" data-mb-id="' + esc(it.id) + '" style="border-left-color:#e11d48;">' +
              '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;margin-bottom:5px;">' +
                '<span style="font-size:11.2px;font-weight:800;color:#be123c;background:#ffe4e6;padding:2px 8px;border-radius:99px;">' + esc(it.skill) + ' • ' + esc(it.qType) + ' (Sai ' + (it.wrongCount || 1) + ' lần)</span>' +
                '<span class="i3-streak-pill">🎯 Chuỗi đúng liên tiếp: ' + (it.streak || 0) + '/2</span>' +
              '</div>' +
              '<div class="g6-qstem-txt">' + esc(it.q) + '</div>' +
              actionHtml +
              (ds.msg ? '<div style="margin-top:7px;font-size:12.4px;font-weight:800;color:' + (ds.ok ? '#15803d' : '#dc2626') + ';">' + esc(ds.msg) + '</div>' : '') +
              (it.exp ? '<div style="margin-top:6px;padding:7px 9px;background:#f0fdf4;border-left:3.5px solid #22c55e;border-radius:7px;font-size:12.2px;color:#14532d;">💡 ' + esc(it.exp) + '</div>' : '') +
            '</div>';
          }).join('');

      panelHtml =
        '<div id="ielts-t3-panel">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">' +
            '<strong style="font-family:\'Plus Jakarta Sans\',sans-serif;font-size:15px;color:#be123c;display:inline-flex;align-items:center;">' + I3_ICO_WRENCH + 'Phòng Ôn Tập Vá Lỗ Hổng — Sổ Lỗi Sai Tích Lũy (' + (uid ? ('Nick: ' + esc(uid) + ' • ☁️ Firebase Sync') : 'Chế độ Học Thử • Lưu máy') + ')</strong>' +
            '<span style="font-size:11.8px;font-weight:800;color:#15803d;background:#dcfce7;padding:3px 9px;border-radius:99px;">Quy tắc: Đúng 2 lần liên tiếp → ✅ Đã Khắc Phục &amp; tự xóa</span>' +
          '</div>' +
          (st.mbToast ? '<div id="ielts-mb-toast" style="background:#dcfce7;border:2px solid #22c55e;color:#14532d;padding:8px 12px;border-radius:10px;font-weight:800;font-size:13px;margin-bottom:8px;">' + esc(st.mbToast) + '</div>' : '') +
          '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px;">' + filterBtns + '</div>' +
          itemsHtml +
        '</div>';
    }
    return panelHtml;
  }

  function renderDetailWorkspace(im, st) {
    var inner = '';
    var accent = st.activeSkill || 'listening';
    if (st.activePane === 'tier1' && st.plActive) {
      accent = 'tier1';
      inner = renderTier1Room(im, st);
    } else if (st.activePane === 'tier3' && st.t3Tool) {
      accent = 'tier3';
      inner = renderTier3Panel(im, st);
    } else {
      st.activePane = 'tier2';
      accent = st.activeSkill || 'listening';
      inner = renderTier2Workspace(im, st);
    }
    return '<section id="ielts-detail-workspace" data-accent="' + esc(accent) + '">' + inner + '</section>';
  }

  window._renderIelts3Tier = function() {
    var root = document.getElementById('ielts-3tier-root');
    if (!root || !window.IELTS_MASTER) return;
    var im = window.IELTS_MASTER;
    var st = window.ielts3State;
    root.innerHTML =
      renderTier1Header(im, st) +
      renderTier2Controls(im, st) +
      renderTier3Controls(im, st) +
      renderDetailWorkspace(im, st);
  };

  window._syncIeltsThreeTiers = function() {
    injectIelts3Styles();
    var isIelts = (String(window.curGMasterGrade) === 'ielts') && !!(window.IELTS_MASTER && window.IELTS_MASTER.placement_test);
    var strip = document.getElementById('g6-road-strip');
    var tabsBar = document.getElementById('g6-tabs-bar');
    var stageBody = document.getElementById('g6-stage-body');
    var titleEl = document.getElementById('g6-master-title');
    var cardBox = stageBody ? stageBody.parentNode : document.getElementById('g6-roadmap-box');
    var root = document.getElementById('ielts-3tier-root');

    if (!isIelts) {
      stopTimers();
      if (root) root.style.display = 'none';
      if (strip) strip.style.display = '';
      if (tabsBar && !(String(window.curGMasterGrade) === 'daihoc' && window.dhT3State && window.dhT3State.activeMode)) tabsBar.style.display = '';
      if (stageBody && !(String(window.curGMasterGrade) === '10' && window.g10T3State && window.g10T3State.examActive) && !(String(window.curGMasterGrade) === 'daihoc' && window.dhT3State && window.dhT3State.activeMode)) {
        stageBody.style.display = '';
      }
      return;
    }

    if (titleEl) {
      titleEl.innerHTML = '🌍 Luyện Thi IELTS Academic — Hệ Thống 3 Tầng Khép Kín (Test Đầu Vào • 5 Mốc Band • Phòng Thi Cambridge)';
    }
    if (strip) strip.style.display = 'none';
    if (tabsBar) tabsBar.style.display = 'none';
    if (stageBody) {
      stageBody.innerHTML = '';
      stageBody.style.display = 'none';
    }

    if (!root && cardBox) {
      root = document.createElement('div');
      root.id = 'ielts-3tier-root';
      cardBox.appendChild(root);
    }
    if (root) {
      root.style.display = 'flex';
      // Ensure Cambridge 01..20 data lazy-loads immediately when IELTS opens with default Cambridge active!
      if (window.ielts3State.activePane === 'tier3' && window.ielts3State.t3Tool === 'cambridge' && typeof window.icpEnsureCam20Data === 'function') {
        window.icpEnsureCam20Data(function() {
          if (String(window.curGMasterGrade) === 'ielts') window._renderIelts3Tier();
        });
      }
      window._renderIelts3Tier();
      window.ieltsMistakeBank.syncFromCloud(function() {
        if (String(window.curGMasterGrade) === 'ielts') {
          window.ieltsMistakeBank.updateBadges(window.ieltsMistakeBank.load().length);
        }
      });
    }
  };

  // Hook Speaking & Writing grammar checks to auto-record mistakes in IELTS Mistake Bank
  function installIeltsHooks() {
    if (typeof window.switchMasterGrade === 'function' && !window._ielts3HookedSw) {
      var origSw = window.switchMasterGrade;
      window.switchMasterGrade = function() {
        var r = origSw.apply(this, arguments);
        setTimeout(window._syncIeltsThreeTiers, 40);
        return r;
      };
      window._ielts3HookedSw = true;
    }
    if (typeof window.ltaWlabCheckGrammar === 'function' && !window._ielts3HookedWlab) {
      var origW = window.ltaWlabCheckGrammar;
      window.ltaWlabCheckGrammar = function(targetWords) {
        var r = origW.apply(this, arguments);
        if (String(window.curGMasterGrade) === 'ielts') {
          try {
            var ta = document.getElementById('wlab-editor');
            var text = ta ? (ta.value || '').trim() : '';
            if (text) {
              if (/\bi\b/.test(text)) window.ieltsMistakeBank.recordWritingMistake('i', 'I', 'Đại từ ngôi thứ nhất "i" cần viết hoa thành "I".');
              var mCont = text.match(/\b(dont|cant|wont|doesnt|didnt|isnt|arent)\b/i);
              if (mCont) window.ieltsMistakeBank.recordWritingMistake(mCont[0], 'do not / cannot / will not', 'Tránh viết tắt thiếu dấu nháy đơn trong IELTS Academic Writing.');
            }
          } catch (e) {}
        }
        return r;
      };
      window._ielts3HookedWlab = true;
    }
    if (typeof window.g6EvaluateSpeech === 'function' && !window._ielts3HookedSpk) {
      var origSp = window.g6EvaluateSpeech;
      window.g6EvaluateSpeech = function(targetTxt, saidTxt) {
        var res = origSp.apply(this, arguments);
        if (String(window.curGMasterGrade) === 'ielts' && res && Number(res.pct) < 80 && Array.isArray(res.missed) && res.missed.length) {
          res.missed.slice(0, 3).forEach(function(w) {
            window.ieltsMistakeBank.recordSpeakingMistake(w, targetTxt, res.pct);
          });
        }
        return res;
      };
      window._ielts3HookedSpk = true;
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function() { setTimeout(installIeltsHooks, 220); });
  else setTimeout(installIeltsHooks, 220);
  setTimeout(installIeltsHooks, 950);
})();
