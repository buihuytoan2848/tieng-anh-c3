/**
 * ielts_cambridge_pro.js (v115)
 * Lazy-Loaded IELTS Pro Suite for LuyenTiengAnh365.com (Sandbox THPT):
 *   1. 20 Full Cambridge-Format Tests (Cam Series 01 -> 20): 40 Listening + 40 Split-Screen Reading = 1,600 Unique Qs
 *   2. 10-Topic Quick Filter + Prominent Topic & Question-Type Badges on Every Reading Passage & Listening Part
 *   3. 80-Prompt Writing Lab (40 Task 1 across 7 chart types + 40 Task 2 across 5 essay types) with 2-Way Links:
 *        - [💎 Tra Kho 200 Paraphrase Theo Chủ Đề Này] (pre-filtered 20 topic pairs + 1-click insert into essay)
 *        - [✨ Chấm Ngữ Pháp & Văn Phong AI Ngay] (pushes essay to 3-Layer AI Style Analyzer)
 *   4. 200-Paraphrase Bank (10 Topic Filter + Non-Repeating 3-Min Mini-Test) + 25 Classic Exam Traps
 */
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
  function pctToBand(pct) {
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
  function roundHalf(v) { return Math.min(9.0, Math.max(4.0, Math.round(v * 2) / 2)); }
  function countWords(txt) {
    var m = String(txt || '').trim().match(/[A-Za-z0-9'-]+/g);
    return m ? m.length : 0;
  }

  // ==================== LAZY LOADER FOR data_ielts_cambridge.js ====================
  var camLoading = false;
  var camCbs = [];
  window.icpEnsureCam20Data = function(cb) {
    if (window.IELTS_CAMBRIDGE_20_DATA && Array.isArray(window.IELTS_CAMBRIDGE_20_DATA.cambridge_20)) {
      if (typeof cb === 'function') cb(window.IELTS_CAMBRIDGE_20_DATA);
      return true;
    }
    if (typeof cb === 'function') camCbs.push(cb);
    if (camLoading) return false;
    camLoading = true;
    var s = document.createElement('script');
    s.src = 'data_ielts_cambridge.js?v=115';
    s.onload = function() {
      camLoading = false;
      var d = window.IELTS_CAMBRIDGE_20_DATA || null;
      var q = camCbs.slice(); camCbs = [];
      q.forEach(function(fn) { try { fn(d); } catch (e) {} });
      if (typeof window._renderIelts3Tier === 'function') window._renderIelts3Tier();
    };
    s.onerror = function() {
      camLoading = false;
      var q = camCbs.slice(); camCbs = [];
      q.forEach(function(fn) { try { fn(null); } catch (e) {} });
    };
    document.head.appendChild(s);
    return false;
  };

  // ==================== STATE ====================
  window.icpState = {
    // Cambridge 01..20
    camIdx: 0,         // 0..19
    camSection: 'reading', // 'listening' | 'reading'
    camLPart: 0,       // 0..3 (Parts 1..4)
    camRPass: 0,       // 0..2 (Passages 1..3)
    camTopicFilter: 'all',
    camLAns: {},       // { '0_0': oi ... } keyed by 'camIdx_qIdx' (0..39)
    camRAns: {},       // { '0_0': oi ... } keyed by 'camIdx_qIdx' (0..39)
    camLFlags: {},     // { '0_0': true }
    camGraded: {},     // { '0': true }
    camResult: {},     // { '0': {...} }
    camSpkBand: 6.5,
    camWrtBand: 6.5,
    // 80-Prompt Writing Lab
    wMode: 'bank80',   // 'band' | 'bank80'
    wTask: 'Task 1',   // 'Task 1' | 'Task 2'
    wSubType: 'all',
    wTopic: 'all',
    wSelectedId: 'W_T1_01',
    wDrafts: {},       // { promptId: text }
    // 25 Traps + 200 Paraphrases
    trapSkill: 'all',
    paraTopic: 'all',
    paraSearch: '',
    // Non-repeating 3-min Mini-Test deck
    pmActive: false,
    pmSecLeft: 180,
    pmTimerId: null,
    pmScore: 0,
    pmWrong: 0,
    pmRound: 1,
    pmLeftSel: null,
    pmMatched: {},
    pmLeft: [],
    pmRight: [],
    pmUsedDeck: []
  };

  function injectStyles() {
    if (document.getElementById('icp-v115-css')) return;
    var st = document.createElement('style');
    st.id = 'icp-v115-css';
    st.textContent = [
      '.icp-ctrl-bar { display:flex; flex-wrap:wrap; align-items:center; gap:6px 8px; padding:6px 9px; margin-bottom:7px; border-radius:12px; background:linear-gradient(135deg,#f8fafc 0%,#eff6ff 100%); border:1.5px solid #93c5fd; border-bottom:3.5px solid #2563eb; box-sizing:border-box; }',
      'body.edtech-dark .icp-ctrl-bar { background:linear-gradient(135deg,#0f172a,#1e293b); border-color:#38bdf8; }',
      '.icp-sel-grp { display:inline-flex; align-items:center; gap:3px; flex-shrink:0; }',
      '.icp-arr-btn { width:28px; height:32px; border-radius:8px; border:1.5px solid #93c5fd; border-bottom:3px solid #2563eb; background:#fff; color:#1d4ed8; font-weight:900; font-size:11.5px; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; padding:0; }',
      '.icp-arr-btn:hover { background:#dbeafe; }',
      '.icp-arr-btn:disabled { opacity:0.4; cursor:not-allowed; }',
      '.icp-sel { height:32px; padding:0 7px; border-radius:8px; border:1.5px solid #93c5fd; border-bottom:3px solid #2563eb; background:#fff; color:#0f172a; font-family:inherit; font-size:12px; font-weight:800; cursor:pointer; max-width:170px; }',
      '#icp-cam20-select { max-width:118px; }',
      'body.edtech-dark .icp-sel, body.edtech-dark .icp-arr-btn { background:#0f172a; color:#f1f5f9; border-color:#38bdf8; }',
      '.icp-mode-grp { display:inline-flex; align-items:center; gap:5px; margin-left:auto; flex-wrap:nowrap; }',
      '.icp-mbtn { height:32px; padding:0 9px; border-radius:8px; border:1.5px solid #cbd5e1; border-bottom:3px solid #94a3b8; background:#fff; color:#334155; font-family:inherit; font-size:11.6px; font-weight:800; cursor:pointer; white-space:nowrap; display:inline-flex; align-items:center; gap:4px; }',
      '.icp-mbtn.is-active { background:linear-gradient(135deg,#059669,#10b981); color:#fff; border-color:#34d399; border-bottom-color:#047857; }',
      '.icp-mbtn.is-l.is-active { background:linear-gradient(135deg,#0284c7,#2563eb); border-color:#38bdf8; border-bottom-color:#1d4ed8; }',
      '.icp-mbtn.is-w { background:#fffbeb; border-color:#fcd34d; border-bottom-color:#d97706; color:#92400e; }',
      'body.edtech-dark .icp-mbtn { background:#1e293b; color:#e2e8f0; border-color:#475569; }',
      '.icp-pass-row { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:6px; margin-bottom:8px; }',
      '.icp-pass-row.cols-4 { grid-template-columns:repeat(4,minmax(0,1fr)); }',
      '.icp-ptab { padding:6px 8px; border-radius:10px; border:1.5px solid #c4b5fd; border-bottom:3px solid #7c3aed; background:#ffffff; color:#4c1d95; font-family:inherit; font-size:12.2px; font-weight:800; cursor:pointer; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; text-align:center; }',
      '.icp-ptab.is-active { background:linear-gradient(135deg,#059669,#10b981); color:#fff; border-color:#34d399; border-bottom-color:#047857; }',
      '.icp-ptab.is-l.is-active { background:linear-gradient(135deg,#0284c7,#2563eb); border-color:#38bdf8; border-bottom-color:#1d4ed8; }',
      'body.edtech-dark .icp-ptab { background:#1e293b; color:#e2e8f0; border-color:#6d28d9; }',
      '.icp-inline-topic { display:inline-flex; align-items:center; gap:3px; padding:2px 8px; border-radius:99px; font-size:11.2px; font-weight:800; background:#dcfce7; color:#15803d; border:1px solid #86efac; white-space:nowrap; }',
      '.icp-inline-qtype { display:inline-flex; align-items:center; gap:3px; padding:2px 8px; border-radius:99px; font-size:10.8px; font-weight:800; background:#ede9fe; color:#5b21b6; border:1px solid #c4b5fd; white-space:nowrap; }',
      '@media (max-width:640px) { .icp-ctrl-bar { gap:5px; padding:6px 7px; } .icp-mode-grp { margin-left:0; width:100%; display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:4px; } .icp-mbtn { justify-content:center; padding:0 4px; font-size:11.2px; overflow:hidden; text-overflow:ellipsis; min-width:0; } .icp-m-cnt { display:none; } .icp-sel-grp { flex:1 1 auto; min-width:0; } .icp-sel { width:100%; max-width:none; font-size:11.4px; padding:0 5px; } .icp-ptab { font-size:10.2px; padding:6px 2px; } .icp-pass-row.cols-4 { grid-template-columns:repeat(2,minmax(0,1fr)); } }',
      '.icp-topic-bar { display:flex; flex-wrap:wrap; gap:5px; margin:8px 0 10px; }',
      '.icp-tchip { padding:5px 10px; border-radius:99px; border:1.5px solid #cbd5e1; border-bottom:3px solid #94a3b8; background:#fff; color:#334155; font-size:11.6px; font-weight:800; cursor:pointer; font-family:inherit; white-space:nowrap; transition:all .12s; }',
      '.icp-tchip.is-active { background:linear-gradient(135deg,#0ea5e9,#2563eb); color:#fff; border-color:#38bdf8; border-bottom-color:#1d4ed8; }',
      'body.edtech-dark .icp-tchip { background:#1e293b; color:#e2e8f0; border-color:#475569; }',
      '.icp-badge-row { display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin-bottom:9px; padding:8px 11px; border-radius:12px; background:linear-gradient(135deg,#f0f9ff,#ecfdf5); border:1.5px solid #7dd3fc; }',
      'body.edtech-dark .icp-badge-row { background:linear-gradient(135deg,#0f172a,#1e293b); border-color:#38bdf8; }',
      '.icp-b-series { background:#1e3a8a; color:#fde047; padding:3px 10px; border-radius:99px; font-size:11.6px; font-weight:900; }',
      '.icp-b-topic { background:#dcfce7; color:#15803d; border:1px solid #86efac; padding:3px 10px; border-radius:99px; font-size:11.6px; font-weight:800; }',
      '.icp-b-qtype { background:#ede9fe; color:#5b21b6; border:1px solid #c4b5fd; padding:3px 10px; border-radius:99px; font-size:11.6px; font-weight:800; }',
      '.icp-cam-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(92px,1fr)); gap:5px; margin-bottom:10px; }',
      '.icp-cam-btn { padding:6px 5px; border-radius:10px; border:1.5px solid #cbd5e1; border-bottom:3px solid #94a3b8; background:#fff; color:#1e293b; font-size:11.6px; font-weight:800; cursor:pointer; font-family:inherit; text-align:center; }',
      '.icp-cam-btn.is-active { background:linear-gradient(135deg,#7c3aed,#4f46e5); color:#fff; border-color:#a78bfa; border-bottom-color:#4c1d95; }',
      'body.edtech-dark .icp-cam-btn { background:#1e293b; color:#e2e8f0; border-color:#475569; }',
      '.icp-w80-grid { display:grid; grid-template-columns:280px 1fr; gap:12px; align-items:start; }',
      '.icp-w80-list { max-height:540px; overflow-y:auto; display:flex; flex-direction:column; gap:6px; padding-right:4px; }',
      '.icp-w80-item { text-align:left; padding:8px 10px; border-radius:11px; border:1.5px solid #e2e8f0; border-bottom:3px solid #cbd5e1; background:#fff; color:#0f172a; cursor:pointer; font-family:inherit; }',
      '.icp-w80-item.is-active { background:linear-gradient(135deg,#fffbeb,#fef3c7); border-color:#f59e0b; border-bottom-color:#d97706; }',
      'body.edtech-dark .icp-w80-item { background:#1e293b; border-color:#334155; color:#f1f5f9; }',
      'body.edtech-dark .icp-w80-item.is-active { background:#451a03; border-color:#f59e0b; }',
      '.icp-2way-bar { display:flex; flex-wrap:wrap; gap:8px; margin:9px 0; }',
      '.icp-2way-btn { display:inline-flex; align-items:center; gap:6px; padding:8px 13px; border-radius:11px; border:none; font-family:inherit; font-weight:800; font-size:12.4px; cursor:pointer; color:#fff; }',
      '.icp-2way-btn.is-para { background:linear-gradient(135deg,#7c3aed,#6d28d9); border-bottom:3.5px solid #4c1d95; }',
      '.icp-2way-btn.is-ai { background:linear-gradient(135deg,#e11d48,#be123c); border-bottom:3.5px solid #881337; }',
      '#icp-para-drawer-bd { display:none; position:fixed; inset:0; background:rgba(15,23,42,0.58); backdrop-filter:blur(3px); z-index:100180; align-items:center; justify-content:center; padding:12px; }',
      '#icp-para-drawer-bd.show { display:flex; }',
      '.icp-para-drawer { width:100%; max-width:760px; max-height:88vh; overflow-y:auto; background:#fff; border:2.5px solid #a78bfa; border-bottom:6px solid #6d28d9; border-radius:18px; padding:15px 16px; color:#0f172a; box-shadow:0 22px 50px rgba(15,23,42,0.34); font-family:"Plus Jakarta Sans","Lexend",sans-serif; }',
      'body.edtech-dark .icp-para-drawer { background:#0f172a; color:#f1f5f9; border-color:#a78bfa; }',
      '.icp-lpal { display:flex; flex-wrap:wrap; gap:4px; align-items:center; background:#f8fafc; border:1.5px solid #bae6fd; border-radius:12px; padding:8px 10px; margin-top:10px; }',
      '.icp-lpbtn { min-width:30px; height:28px; border-radius:8px; border:1.5px solid #cbd5e1; background:#fff; color:#334155; font-size:11.5px; font-weight:800; cursor:pointer; padding:0 5px; }',
      '.icp-lpbtn.is-ans { background:#dcfce7; border-color:#22c55e; color:#15803d; }',
      '.icp-lpbtn.is-fl { border-color:#f97316; background:#fff7ed; color:#c2410c; }',
      '.icp-lpbtn.is-cur { box-shadow:0 0 0 2px #0284c7; }',
      '@media (max-width:860px) { .icp-w80-grid { grid-template-columns:1fr; } .icp-w80-list { max-height:220px; } }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function rerender() {
    if (typeof window._renderIelts3Tier === 'function') window._renderIelts3Tier();
  }

  // ==================== 1. CAMBRIDGE 01..20 INTERACTIONS ====================
  window.icpSelectCam = function(idx) {
    window.icpState.camIdx = Math.max(0, Math.min(19, Number(idx) || 0));
    window.icpState.camLPart = 0;
    window.icpState.camRPass = 0;
    rerender();
  };
  window.icpSetCamSection = function(sec) { window.icpState.camSection = sec; rerender(); };
  window.icpSetCamLPart = function(p) { window.icpState.camLPart = p; rerender(); };
  window.icpSetCamRPass = function(p) { window.icpState.camRPass = p; rerender(); };
  window.icpSetCamTopic = function(tid) { window.icpState.camTopicFilter = tid; rerender(); };
  window.icpJumpCamUnit = function(camIdx, sec, subIdx) {
    window.icpState.camIdx = camIdx;
    window.icpState.camSection = sec;
    if (sec === 'listening') window.icpState.camLPart = subIdx;
    else window.icpState.camRPass = subIdx;
    window.icpState.camTopicFilter = 'all';
    rerender();
  };
  window.icpPickCamL = function(qGlobalIdx, oi) {
    var st = window.icpState, k = st.camIdx + '_' + qGlobalIdx;
    if (st.camGraded[st.camIdx]) return;
    st.camLAns[k] = oi;
    var card = document.getElementById('icp_l_q_' + qGlobalIdx);
    if (card) card.querySelectorAll('.g6-opt-btn').forEach(function(b, i) { b.classList.toggle('is-sel', i === oi); });
    var pn = document.getElementById('icp_l_pn_' + qGlobalIdx);
    if (pn) pn.classList.add('is-ans');
  };
  window.icpToggleCamLFlag = function(qGlobalIdx) {
    var st = window.icpState, k = st.camIdx + '_' + qGlobalIdx;
    st.camLFlags[k] = !st.camLFlags[k];
    var btn = document.getElementById('icp_l_fl_' + qGlobalIdx);
    if (btn) { btn.textContent = st.camLFlags[k] ? '🚩 Đã gắm cờ' : '🚩 Xem lại'; btn.style.background = st.camLFlags[k] ? '#ffedd5' : '#f8fafc'; }
    var pn = document.getElementById('icp_l_pn_' + qGlobalIdx);
    if (pn) pn.classList.toggle('is-fl', !!st.camLFlags[k]);
  };
  window.icpJumpCamLQ = function(qGlobalIdx) {
    var partIdx = Math.floor(qGlobalIdx / 10);
    if (window.icpState.camLPart !== partIdx) {
      window.icpState.camLPart = partIdx;
      rerender();
    }
    setTimeout(function() {
      var el = document.getElementById('icp_l_q_' + qGlobalIdx);
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };
  window.icpPickCamR = function(globalQi, oi) {
    var st = window.icpState;
    if (st.camGraded[st.camIdx]) return;
    st.camRAns[st.camIdx + '_' + globalQi] = oi;
    var card = document.getElementById('icp_cam_r_q_' + globalQi);
    if (card) card.querySelectorAll('.g6-opt-btn').forEach(function(b, i) { b.classList.toggle('is-sel', i === oi); });
    var p40 = document.getElementById('icp_r40_pn_' + globalQi);
    if (p40) p40.classList.add('is-ans');
  };
  window.icpGradeCam20 = function() {
    var d = window.IELTS_CAMBRIDGE_20_DATA;
    var st = window.icpState;
    if (!d || !d.cambridge_20) return;
    var cam = d.cambridge_20[st.camIdx];
    if (!cam) return;
    st.camGraded[st.camIdx] = true;

    var lOk = 0, lTot = 0, rOk = 0, rTot = 0, rows = [], recMb = 0;
    var mbOk = window.ieltsMistakeBank && typeof window.ieltsMistakeBank.recordQuestionMistake === 'function';
    var lIdx = 0;
    (cam.listeningParts || []).forEach(function(pt) {
      (pt.questions || []).forEach(function(q) {
        var u = st.camLAns[st.camIdx + '_' + lIdx];
        var ok = u === q.ans;
        lTot++; if (ok) lOk++;
        else if (mbOk && recMb < 10) { recMb++; window.ieltsMistakeBank.recordQuestionMistake(Object.assign({ skill: 'Listening' }, q)); }
        rows.push({ num: lIdx + 1, q: '[L-P' + pt.partNum + '] ' + q.q, picked: (u !== undefined && q.opts[u]) ? q.opts[u] : '(Bỏ trống)', correct: q.opts[q.ans] || '', isOk: ok, exp: q.exp || '' });
        lIdx++;
      });
    });
    var rIdx = 0;
    (cam.readingPassages || []).forEach(function(ps) {
      (ps.questions || []).forEach(function(q) {
        var u = st.camRAns[st.camIdx + '_' + rIdx];
        var ok = u === q.ans;
        rTot++; if (ok) rOk++;
        else if (mbOk && recMb < 20) { recMb++; window.ieltsMistakeBank.recordQuestionMistake(Object.assign({ skill: 'Reading' }, q)); }
        rows.push({ num: 40 + rIdx + 1, q: '[R-P' + ps.passageNum + '] ' + q.q, picked: (u !== undefined && q.opts[u]) ? q.opts[u] : '(Bỏ trống)', correct: q.opts[q.ans] || '', isOk: ok, exp: q.exp || '' });
        rIdx++;
      });
    });

    var lBand = pctToBand(lOk / Math.max(1, lTot));
    var rBand = pctToBand(rOk / Math.max(1, rTot));
    var sBand = Number(st.camSpkBand || 6.5);
    var wBand = Number(st.camWrtBand || 6.5);
    var overall = roundHalf((lBand + rBand + sBand + wBand) / 4);
    var res = { camName: cam.name, lOk: lOk, lTot: lTot, lBand: lBand, rOk: rOk, rTot: rTot, rBand: rBand, sBand: sBand, wBand: wBand, overall: overall };
    st.camResult[st.camIdx] = res;

    window.curG6LastGrade = {
      grade: 'ielts', nodeName: cam.name,
      examTitle: '🎯 ' + cam.name + ' (Cambridge Full 4 Skills • Overall Band ' + overall.toFixed(1) + ')',
      sc10: Number((((lOk + rOk) / Math.max(1, lTot + rTot)) * 10).toFixed(2)),
      right: lOk + rOk, total: lTot + rTot, badge: overall >= 6.5,
      timeStr: new Date().toLocaleString('vi-VN'),
      intlScore: { cert: 'IELTS', value: 'Band ' + overall.toFixed(1), label: 'IELTS Overall Band ' + overall.toFixed(1) + ' (L:' + lBand.toFixed(1) + ' • R:' + rBand.toFixed(1) + ' • S:' + sBand.toFixed(1) + ' • W:' + wBand.toFixed(1) + ')', shortBadge: '🌍 Band ' + overall.toFixed(1), detail: cam.name + ' — 40 Listening + 40 Reading + Speaking + Writing', color: '#0369a1' },
      rows: rows
    };
    if (overall >= 6.5 && typeof window.ltaFireConfetti === 'function') window.ltaFireConfetti('cambridge_target_band');
    if (typeof window.awardThcsPoints === 'function' && (lOk + rOk) > 0) window.awardThcsPoints(Math.min(50, (lOk + rOk)), 'Thi thử ' + cam.name);
    rerender();
  };

  window.icpRenderCam20Panel = function() {
    injectStyles();
    if (!window.IELTS_CAMBRIDGE_20_DATA) {
      window.icpEnsureCam20Data();
      return '<div id="ielts-t3-panel" style="text-align:center;padding:28px;font-weight:800;color:#4338ca;">⏳ Đang nạp lười 20 Bộ Đề Cambridge (1.600 câu hỏi), 80 Đề Writing &amp; 200 Paraphrase (data_ielts_cambridge.js)...</div>';
    }
    var d = window.IELTS_CAMBRIDGE_20_DATA;
    var st = window.icpState;
    var cams = d.cambridge_20 || [];
    var cam = cams[st.camIdx] || cams[0];
    var isGraded = !!st.camGraded[st.camIdx];
    var res = st.camResult[st.camIdx] || null;

    // ROW 1: Single Compact Horizontal Control Toolbar (Cam 01..20 Select + ◀ ▶ + Topic Select + 3 Skill Mode Buttons)
    var ctrlBar =
      '<div class="icp-ctrl-bar" id="icp-cam-ctrl-bar">' +
        '<div class="icp-sel-grp">' +
          '<button type="button" id="icp-cam-prev" class="icp-arr-btn" title="Bộ đề trước"' + (st.camIdx <= 0 ? ' disabled' : '') + ' onclick="window.icpSelectCam(' + (st.camIdx - 1) + ')">◀</button>' +
          '<select id="icp-cam20-select" class="icp-sel" aria-label="Chọn bộ đề Cambridge" onchange="window.icpSelectCam(this.value)">' +
            cams.map(function(c, i) {
              var num2 = (c.num < 10 ? '0' : '') + c.num;
              return '<option value="' + i + '"' + (i === st.camIdx ? ' selected' : '') + '>📚 Cam ' + num2 + (st.camGraded[i] ? ' ✅' : '') + '</option>';
            }).join('') +
          '</select>' +
          '<button type="button" id="icp-cam-next" class="icp-arr-btn" title="Bộ đề kế tiếp"' + (st.camIdx >= cams.length - 1 ? ' disabled' : '') + ' onclick="window.icpSelectCam(' + (st.camIdx + 1) + ')">▶</button>' +
        '</div>' +
        '<div class="icp-sel-grp">' +
          '<select id="icp-topic-select" class="icp-sel" aria-label="Lọc theo 10 chủ đề" onchange="window.icpSetCamTopic(this.value)">' +
            '<option value="all"' + (st.camTopicFilter === 'all' ? ' selected' : '') + '>🏷️ Tất cả 10 chủ đề</option>' +
            (d.topics || []).map(function(t) {
              return '<option value="' + esc(t.id) + '"' + (st.camTopicFilter === t.id ? ' selected' : '') + '>' + t.ico + ' ' + esc(t.name) + '</option>';
            }).join('') +
          '</select>' +
        '</div>' +
        '<div class="icp-mode-grp">' +
          '<button type="button" id="icp-sec-reading" class="icp-mbtn' + (st.camSection === 'reading' ? ' is-active' : '') + '" onclick="window.icpSetCamSection(\'reading\')">📖 Reading<span class="icp-m-cnt"> (40 câu)</span></button>' +
          '<button type="button" id="icp-sec-listening" class="icp-mbtn is-l' + (st.camSection === 'listening' ? ' is-active' : '') + '" onclick="window.icpSetCamSection(\'listening\')">🎧 Listening<span class="icp-m-cnt"> (40 câu)</span></button>' +
          '<button type="button" id="icp-sec-writing80" class="icp-mbtn is-w" onclick="window.ieltsOpenT3Tool(\'writing80\')">✍️ 80<span class="icp-m-cnt"> Đề</span> Writing</button>' +
        '</div>' +
      '</div>';

    // Topic Match Quick Drawer (only appears when user picks a specific topic in Select 2)
    var topicMatchesHtml = '';
    if (st.camTopicFilter !== 'all') {
      var hits = [];
      cams.forEach(function(c, ci) {
        (c.readingPassages || []).forEach(function(rp, pi) {
          if (rp.topicId === st.camTopicFilter) hits.push({ ci: ci, sec: 'reading', sub: pi, badge: '📖 ' + c.name + ' • P' + rp.passageNum, title: rp.title, qTypes: rp.qTypes });
        });
        (c.listeningParts || []).forEach(function(lp, pi) {
          if (lp.topicId === st.camTopicFilter) hits.push({ ci: ci, sec: 'listening', sub: pi, badge: '🎧 ' + c.name + ' • Part ' + lp.partNum, title: lp.title, qTypes: lp.qTypes });
        });
      });
      topicMatchesHtml =
        '<div id="icp-topic-matches" style="background:#ecfdf5;border:2px solid #34d399;border-radius:12px;padding:9px 11px;margin-bottom:9px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">' +
            '<strong style="font-size:12.6px;color:#065f46;">✨ Tìm thấy ' + hits.length + ' bài Reading &amp; Listening thuộc chủ đề đã chọn:</strong>' +
            '<button type="button" class="icp-tchip" onclick="window.icpSetCamTopic(\'all\')">✕ Bỏ lọc</button>' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px;max-height:190px;overflow-y:auto;">' +
            hits.slice(0, 18).map(function(h) {
              return '<button type="button" onclick="window.icpJumpCamUnit(' + h.ci + ',\'' + h.sec + '\',' + h.sub + ')" style="text-align:left;background:#fff;border:1.5px solid #6ee7b7;border-radius:9px;padding:6px 8px;cursor:pointer;font-family:inherit;">' +
                '<div style="font-size:11px;font-weight:900;color:#047857;">' + esc(h.badge) + '</div>' +
                '<div style="font-size:12px;font-weight:800;color:#0f172a;margin:2px 0;">' + esc(h.title) + '</div>' +
                '<div style="font-size:10.6px;color:#6d28d9;font-weight:700;">' + esc(h.qTypes) + ' →</div>' +
              '</button>';
            }).join('') +
          '</div>' +
        '</div>';
    }

    // Result Banner + Mock Certificate PNG
    var resHtml = '';
    if (isGraded && res) {
      resHtml =
        '<div id="ielts-cam-result" class="i3-panel" style="border-color:#0ea5e9;background:linear-gradient(135deg,#f0f9ff,#ecfdf5);margin-bottom:9px;">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
            '<strong style="font-size:15px;color:#0369a1;">🏆 PHIẾU ĐIỂM ' + esc(res.camName.toUpperCase()) + ' (FULL 4 KỸ NĂNG)</strong>' +
            '<span style="background:linear-gradient(135deg,#0284c7,#1d4ed8);color:#fff;padding:5px 14px;border-radius:99px;font-weight:900;font-size:15px;">🌍 Overall Band: ' + res.overall.toFixed(1) + ' / 9.0</span>' +
          '</div>' +
          '<div class="i3-diag-grid">' +
            '<div class="i3-diag-stat"><div style="font-size:11px;font-weight:800;color:#64748b;">🎧 LISTENING</div><div style="font-size:19px;font-weight:900;color:#0284c7;">' + res.lBand.toFixed(1) + '</div><div style="font-size:11px;">' + res.lOk + '/' + res.lTot + ' câu</div></div>' +
            '<div class="i3-diag-stat"><div style="font-size:11px;font-weight:800;color:#64748b;">📖 READING</div><div style="font-size:19px;font-weight:900;color:#059669;">' + res.rBand.toFixed(1) + '</div><div style="font-size:11px;">' + res.rOk + '/' + res.rTot + ' câu</div></div>' +
            '<div class="i3-diag-stat"><div style="font-size:11px;font-weight:800;color:#64748b;">🎤 SPEAKING</div><div style="font-size:19px;font-weight:900;color:#7c3aed;">' + res.sBand.toFixed(1) + '</div><div style="font-size:11px;">3 Parts AI</div></div>' +
            '<div class="i3-diag-stat"><div style="font-size:11px;font-weight:800;color:#64748b;">✍️ WRITING</div><div style="font-size:19px;font-weight:900;color:#d97706;">' + res.wBand.toFixed(1) + '</div><div style="font-size:11px;">Task 1 &amp; 2</div></div>' +
          '</div>' +
          '<button type="button" class="i3-cta-btn" onclick="if(typeof window.openG6PdfReport===\'function\')window.openG6PdfReport(\'exam\',null,\'🌍 PHIẾU ĐIỂM ' + esc(res.camName.toUpperCase()) + '\');">📕 Xuất Phiếu Điểm IELTS PDF 1 Chạm</button>' +
          (typeof window.icdRenderCertificateCard === 'function' ? window.icdRenderCertificateCard(res) : '') +
        '</div>';
    }

    var bodyHtml = '';
    if (st.camSection === 'listening') {
      // ROW 2 (Listening): 4 Parts cleanly balanced on 1 horizontal row
      var lParts = cam.listeningParts || [];
      var lp = lParts[st.camLPart] || lParts[0];
      var partTabs = '<div class="icp-pass-row cols-4" id="icp-pass-row">' +
        lParts.map(function(p, idx) {
          return '<button type="button" class="icp-ptab is-l' + (idx === st.camLPart ? ' is-active' : '') + '" onclick="window.icpSetCamLPart(' + idx + ')">Part ' + p.partNum + ' (Q' + (idx * 10 + 1) + '–' + (idx * 10 + 10) + ')</button>';
        }).join('') +
      '</div>';
      var audId = 'icp_aud_' + cam.num + '_' + lp.partNum;
      var safeSc = String(lp.script || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ');
      var audBox =
        '<div style="background:#f0f9ff;border:1.5px solid #7dd3fc;border-radius:12px;padding:9px 11px;margin-bottom:9px;">' +
          '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:6px;">' +
            '<strong style="font-size:13px;color:#0369a1;">🎧 ' + esc(lp.title) + '</strong>' +
            '<span class="icp-inline-topic">' + esc(lp.topicLabel) + '</span>' +
            '<span class="icp-inline-qtype">' + esc(lp.qTypes) + '</span>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
            '<button type="button" onclick="if(typeof window.playG6Audio===\'function\')window.playG6Audio(\'' + safeSc + '\',1.0,\'' + audId + '\');" style="background:#0284c7;color:#fff;border:none;border-bottom:3px solid #0369a1;padding:6px 12px;border-radius:9px;font-weight:800;font-size:12px;cursor:pointer;">▶ Nghe Bài Nghe</button>' +
            '<button type="button" onclick="if(typeof window.playG6Audio===\'function\')window.playG6Audio(\'' + safeSc + '\',0.78,\'' + audId + '\');" style="background:#10b981;color:#fff;border:none;border-bottom:3px solid #047857;padding:6px 12px;border-radius:9px;font-weight:800;font-size:12px;cursor:pointer;">🐢 Nghe Chậm (0.78x)</button>' +
            '<button type="button" onclick="if(typeof window.stopG6Audio===\'function\')window.stopG6Audio();" style="background:#ef4444;color:#fff;border:none;border-bottom:3px solid #b91c1c;padding:6px 12px;border-radius:9px;font-weight:800;font-size:12px;cursor:pointer;">⏹ Dừng</button>' +
            '<button type="button" ' + (isGraded ? ('onclick="var t=document.getElementById(\'' + audId + '_ts\');if(t)t.style.display=(t.style.display===\'none\'?\'block\':\'none\');"') : 'disabled') + ' style="background:' + (isGraded ? '#7c3aed' : '#cbd5e1') + ';color:' + (isGraded ? '#fff' : '#475569') + ';border:none;padding:6px 12px;border-radius:9px;font-weight:800;font-size:12px;cursor:' + (isGraded ? 'pointer' : 'not-allowed') + ';">' + (isGraded ? '📖 Xem Tapescript' : '🔒 Khóa Tapescript') + '</button>' +
          '</div>' +
          '<div id="' + audId + '_ts" style="display:none;margin-top:8px;padding:9px 11px;background:#fff;border:1px dashed #93c5fd;border-radius:9px;font-size:12.6px;line-height:1.62;color:#1e293b;">' + esc(lp.script) + '</div>' +
        '</div>';
      var baseIdx = st.camLPart * 10;
      var qCards = (lp.questions || []).map(function(q, li) {
        var gi = baseIdx + li;
        var k = st.camIdx + '_' + gi;
        var picked = st.camLAns[k];
        var fl = !!st.camLFlags[k];
        return '<div class="g6-qcard-item" id="icp_l_q_' + gi + '">' +
          '<button type="button" id="icp_l_fl_' + gi + '" onclick="window.icpToggleCamLFlag(' + gi + ')" style="float:right;background:' + (fl ? '#ffedd5' : '#f8fafc') + ';border:1px solid #cbd5e1;border-radius:8px;padding:3px 8px;font-size:11px;font-weight:800;cursor:pointer;">' + (fl ? '🚩 Đã gắm cờ' : '🚩 Xem lại') + '</button>' +
          '<div class="g6-qstem-txt">Câu ' + (gi + 1) + '/40: ' + esc(q.q) + '</div>' +
          '<div class="g6-opt-grid">' +
            (q.opts || []).map(function(o, oi) {
              var cls = 'g6-opt-btn';
              if (isGraded) { if (oi === q.ans) cls += ' is-ok'; else if (picked === oi) cls += ' is-bad'; }
              else if (picked === oi) cls += ' is-sel';
              return '<button type="button" class="' + cls + '" onclick="window.icpPickCamL(' + gi + ',' + oi + ')">' + esc(o) + '</button>';
            }).join('') +
          '</div>' +
          (isGraded ? '<div style="margin-top:7px;padding:7px 9px;background:#dcfce7;border-left:4px solid #22c55e;border-radius:8px;font-size:12.2px;color:#14532d;font-weight:600;">💡 ' + esc(q.exp) + '</div>' : '') +
        '</div>';
      }).join('');
      var pal40 = '<div class="icp-lpal" id="icp-cam-l-palette"><strong style="font-size:11.6px;color:#0369a1;margin-right:4px;">📋 Palette 40 Câu Listening:</strong>' +
        Array.from({ length: 40 }, function(_, gi) {
          var k = st.camIdx + '_' + gi;
          var cls = 'icp-lpbtn' + (st.camLAns[k] !== undefined ? ' is-ans' : '') + (st.camLFlags[k] ? ' is-fl' : '') + (Math.floor(gi / 10) === st.camLPart ? ' is-cur' : '');
          return '<button type="button" id="icp_l_pn_' + gi + '" class="' + cls + '" onclick="window.icpJumpCamLQ(' + gi + ')">' + (gi + 1) + '</button>';
        }).join('') +
      '</div>';
      bodyHtml = partTabs + (typeof window.icdRenderAccentBar === 'function' ? window.icdRenderAccentBar() : '') + audBox + qCards + pal40;
    } else {
      // ROW 2 (Reading): 3 Passage tabs strictly on 1 single balanced horizontal row + NO redundant badge strip!
      var rPassages = cam.readingPassages || [];
      var rp = rPassages[st.camRPass] || rPassages[0];
      var off = st.camRPass === 0 ? 0 : (st.camRPass === 1 ? 13 : 26);
      var passTabs = '<div class="icp-pass-row" id="icp-pass-row">' +
        rPassages.map(function(p, idx) {
          var sN = idx === 0 ? 1 : (idx === 1 ? 14 : 27);
          var eN = idx === 0 ? 13 : (idx === 1 ? 26 : 40);
          return '<button type="button" class="icp-ptab' + (idx === st.camRPass ? ' is-active' : '') + '" data-pass-idx="' + idx + '" onclick="window.icpSetCamRPass(' + idx + ')">Passage ' + p.passageNum + ' (Q' + sN + '–' + eN + ')</button>';
        }).join('') +
      '</div>';
      var globalAns = {};
      for (var gi = 0; gi < 40; gi++) {
        var gk = st.camIdx + '_' + gi;
        if (st.camRAns[gk] !== undefined) globalAns[gi] = st.camRAns[gk];
      }
      var cleanTitle = String(rp.title || '').replace(/\s*\(Cam Series \d+\)\s*$/i, '');
      var inlineBadge = '<span class="icp-inline-topic" id="icp-inline-topic-pill">' + esc(rp.topicLabel) + '</span>' +
        '<span class="icp-inline-qtype">' + esc(rp.qTypes) + '</span>';
      var gradeBtnHtml = '<button type="button" id="icp-cam-grade-inline" class="i3-cta-btn is-green" onclick="window.icpGradeCam20()">✅ Nộp Bài ' + esc(cam.name) + ' &amp; Mở Dẫn Chứng Trong Bài</button>';
      var splitHtml = (typeof window.ltaRenderCdReadingShell === 'function')
        ? window.ltaRenderCdReadingShell('icp_cam_r', 'Cam ' + (cam.num < 10 ? '0' : '') + cam.num + ' • P' + rp.passageNum + ': ' + cleanTitle, rp.passage, rp.questions, globalAns, isGraded, 'icpPickCamR', gradeBtnHtml, { startIdx: off, titleBadgeHtml: inlineBadge })
        : '';
      var rPal40 = '<div class="icp-lpal" id="icp-cam-r-palette40"><strong style="font-size:11.6px;color:#059669;margin-right:4px;">📋 Tổng Quan 40 Câu Reading (P1: 1–13 • P2: 14–26 • P3: 27–40):</strong>' +
        Array.from({ length: 40 }, function(_, gi) {
          var pIdx = gi < 13 ? 0 : (gi < 26 ? 1 : 2);
          var k = st.camIdx + '_' + gi;
          var cls = 'icp-lpbtn' + (st.camRAns[k] !== undefined ? ' is-ans' : '') + (pIdx === st.camRPass ? ' is-cur' : '');
          return '<button type="button" id="icp_r40_pn_' + gi + '" class="' + cls + '" onclick="window.icpSetCamRPass(' + pIdx + ')">' + (gi + 1) + '</button>';
        }).join('') +
      '</div>';
      bodyHtml = passTabs + splitHtml + rPal40;
    }

    var bandOpts = function(cur) {
      return [4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0].map(function(v) {
        return '<option value="' + v + '"' + (Number(cur) === v ? ' selected' : '') + '>Band ' + v.toFixed(1) + '</option>';
      }).join('');
    };

    return '<div id="ielts-t3-panel">' +
      ctrlBar + topicMatchesHtml + resHtml + bodyHtml +
      '<div style="background:#f5f3ff;border:1.5px solid #c4b5fd;border-radius:12px;padding:10px 12px;margin:10px 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">' +
        '<div><b style="font-size:12.6px;color:#5b21b6;">🎤 Speaking Band (AI / Tự chấm):</b><br/><select onchange="window.icpState.camSpkBand=Number(this.value)" style="margin-top:4px;padding:6px 10px;border-radius:8px;border:1.5px solid #a78bfa;font-weight:800;width:100%;">' + bandOpts(st.camSpkBand) + '</select></div>' +
        '<div><b style="font-size:12.6px;color:#b45309;">✍️ Writing Band (Rubric / AI):</b><br/><select onchange="window.icpState.camWrtBand=Number(this.value)" style="margin-top:4px;padding:6px 10px;border-radius:8px;border:1.5px solid #f59e0b;font-weight:800;width:100%;">' + bandOpts(st.camWrtBand) + '</select></div>' +
      '</div>' +
      '<button type="button" id="ielts-cam-grade-btn" class="i3-cta-btn is-green" onclick="window.icpGradeCam20()">✅ Nộp Bài ' + esc(cam.name) + ' &amp; Quy Đổi Overall Band 4.0–9.0</button>' +
    '</div>';
  };

  // ==================== 2. 80-PROMPT WRITING LAB + 2-WAY LINKS ====================
  window.icpSetWTask = function(task) {
    window.icpState.wTask = task;
    window.icpState.wSubType = 'all';
    window.icpState.wTopic = 'all';
    window.icpState.wSelectedId = task === 'Task 1' ? 'W_T1_01' : 'W_T2_01';
    rerender();
  };
  window.icpSetWSubType = function(st) { window.icpState.wSubType = st; rerender(); };
  window.icpSetWTopic = function(tp) { window.icpState.wTopic = tp; rerender(); };
  window.icpSelectWPrompt = function(id) { window.icpState.wSelectedId = id; rerender(); };
  window.icpUpdateWDraft = function(id, val, minW) {
    window.icpState.wDrafts[id] = val;
    var wc = countWords(val);
    var el = document.getElementById('icp-w80-wc');
    if (el) {
      el.textContent = '📝 ' + wc + ' / ' + minW + ' từ ' + (wc >= minW ? '✅ Đạt chuẩn' : '(Đang viết...)');
      el.style.background = wc >= minW ? '#dcfce7' : '#fef3c7';
      el.style.color = wc >= minW ? '#15803d' : '#92400e';
    }
  };

  // 2-Way Link #1: Open Topic-Filtered 200-Paraphrase Drawer right beside Writing!
  window.icpOpenTopicParaphraseDrawer = function(topicId, promptId) {
    injectStyles();
    var d = window.IELTS_CAMBRIDGE_20_DATA;
    if (!d) { window.icpEnsureCam20Data(function() { window.icpOpenTopicParaphraseDrawer(topicId, promptId); }); return; }
    var bd = document.getElementById('icp-para-drawer-bd');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'icp-para-drawer-bd';
      bd.innerHTML = '<div class="icp-para-drawer" id="icp-para-drawer-box"></div>';
      bd.addEventListener('click', function(ev) { if (ev.target === bd) bd.classList.remove('show'); });
      document.body.appendChild(bd);
    }
    var tinfo = (d.topics || []).find(function(x) { return x.id === topicId; }) || { ico: '💎', name: topicId };
    var pairs = (d.paraphrase_200 || []).filter(function(p) { return p[3] === topicId; });
    var box = document.getElementById('icp-para-drawer-box');
    box.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:2px solid #ede9fe;padding-bottom:8px;margin-bottom:10px;">' +
        '<div><strong style="font-size:15.5px;color:#5b21b6;">💎 Kho Paraphrase Band 8.0+ — Chủ đề: ' + tinfo.ico + ' ' + esc(tinfo.name) + ' (' + pairs.length + ' cặp)</strong><div style="font-size:12px;color:#64748b;">Bấm "+ Chèn vào bài" để áp dụng trực tiếp cụm học thuật vào bài viết của em!</div></div>' +
        '<button type="button" onclick="document.getElementById(\'icp-para-drawer-bd\').classList.remove(\'show\')" style="background:#f1f5f9;border:1px solid #cbd5e1;border-radius:9px;width:32px;height:32px;font-weight:900;cursor:pointer;">✕</button>' +
      '</div>' +
      '<div style="display:grid;gap:6px;">' +
        pairs.map(function(p) {
          var safePhrase = String(p[1] || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
          return '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;background:#faf5ff;border:1.5px solid #ddd6fe;border-radius:10px;padding:7px 10px;">' +
            '<div><span style="color:#b45309;font-weight:700;font-size:12.4px;">' + esc(p[0]) + '</span> → <strong style="color:#047857;font-size:13.2px;">' + esc(p[1]) + '</strong><div style="font-size:11.4px;color:#475569;">' + esc(p[2]) + '</div></div>' +
            '<button type="button" class="icp-insert-para-btn" onclick="window.icpInsertParaIntoEssay(\'' + esc(promptId) + '\',\'' + safePhrase + '\')" style="background:#7c3aed;color:#fff;border:none;border-bottom:3px solid #4c1d95;padding:5px 10px;border-radius:8px;font-size:11.6px;font-weight:800;cursor:pointer;white-space:nowrap;">+ Chèn vào bài</button>' +
          '</div>';
        }).join('') +
      '</div>';
    bd.classList.add('show');
  };

  window.icpInsertParaIntoEssay = function(promptId, phrase) {
    var ta = document.getElementById('icp-w80-editor');
    if (ta) {
      var cur = ta.value || '';
      ta.value = cur + (cur && !/\s$/.test(cur) ? ' ' : '') + phrase + ' ';
      var minW = Number(ta.getAttribute('data-minw') || 250);
      window.icpUpdateWDraft(promptId, ta.value, minW);
    }
    var bd = document.getElementById('icp-para-drawer-bd');
    if (bd) bd.classList.remove('show');
  };

  // 2-Way Link #2: Send Writing essay directly into 3-Layer AI Grammar & Style Analyzer!
  window.icpSendToAiGrader = function(promptId, promptTitle) {
    var ta = document.getElementById('icp-w80-editor');
    var txt = (ta && ta.value) ? ta.value.trim() : String(window.icpState.wDrafts[promptId] || '').trim();
    if (!txt) {
      txt = 'Nowadays, many kids and people think this issue is very important and a lot of problems happen because of bad policies.';
    }
    if (typeof window.openFreeWritingModal === 'function') {
      window.openFreeWritingModal(promptTitle);
      setTimeout(function() {
        var ed = document.getElementById('fwa_m-editor');
        if (ed) {
          ed.value = txt;
          if (typeof window.ltaFwaUpdateCounter === 'function') window.ltaFwaUpdateCounter('fwa_m');
          if (typeof window.ltaRunFreeWritingAnalysis === 'function') window.ltaRunFreeWritingAnalysis('fwa_m');
        }
      }, 90);
    }
  };

  window.icpRenderWriting80Panel = function() {
    injectStyles();
    if (!window.IELTS_CAMBRIDGE_20_DATA) {
      window.icpEnsureCam20Data();
      return '<div style="text-align:center;padding:24px;font-weight:800;color:#b45309;">⏳ Đang nạp lười Kho 80 Đề Writing Chuẩn Cambridge...</div>';
    }
    var d = window.IELTS_CAMBRIDGE_20_DATA;
    var st = window.icpState;
    var allW = d.writing_80 || [];
    var byTask = allW.filter(function(w) { return w.task === st.wTask; });
    var subTypes = st.wTask === 'Task 1'
      ? ['Line Graph', 'Bar Chart', 'Pie Chart', 'Table', 'Mixed Charts', 'Map', 'Process']
      : ['Opinion', 'Discussion', 'Adv/Disadv', 'Problem-Solution', 'Two-Part'];
    var filtered = byTask.filter(function(w) {
      var okType = st.wSubType === 'all' || w.subType === st.wSubType;
      var okTopic = st.wTopic === 'all' || w.topicId === st.wTopic;
      return okType && okTopic;
    });
    var active = filtered.find(function(w) { return w.id === st.wSelectedId; }) || filtered[0] || byTask[0];
    if (active) st.wSelectedId = active.id;

    var draft = (active && st.wDrafts[active.id]) || '';
    var wc = countWords(draft);
    var minW = active ? active.minWords : 250;

    return '<div id="icp-writing80-wrap">' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:9px;">' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          '<button type="button" id="icp-w80-tab-t1" class="g10-set-btn' + (st.wTask === 'Task 1' ? ' is-active' : '') + '" onclick="window.icpSetWTask(\'Task 1\')">📊 40 Đề Task 1 (7 Dạng Biểu Đồ)</button>' +
          '<button type="button" id="icp-w80-tab-t2" class="g10-set-btn' + (st.wTask === 'Task 2' ? ' is-active' : '') + '" onclick="window.icpSetWTask(\'Task 2\')">📝 40 Đề Task 2 (5 Dạng Bài Luận)</button>' +
        '</div>' +
        '<span style="font-size:11.6px;font-weight:800;color:#b45309;background:#fef3c7;padding:3px 10px;border-radius:99px;">Hiển thị: ' + filtered.length + '/' + byTask.length + ' đề ' + esc(st.wTask) + '</span>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">' +
        '<select id="icp-w80-type-sel" onchange="window.icpSetWSubType(this.value)" style="padding:6px 10px;border-radius:9px;border:1.5px solid #f59e0b;font-weight:800;font-size:12.2px;">' +
          '<option value="all">🔖 Tất cả dạng bài ' + esc(st.wTask) + '</option>' +
          subTypes.map(function(s) { return '<option value="' + esc(s) + '"' + (st.wSubType === s ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') +
        '</select>' +
        '<select id="icp-w80-topic-sel" onchange="window.icpSetWTopic(this.value)" style="padding:6px 10px;border-radius:9px;border:1.5px solid #38bdf8;font-weight:800;font-size:12.2px;">' +
          '<option value="all">🌍 Tất cả 10 chủ đề</option>' +
          (d.topics || []).map(function(t) { return '<option value="' + esc(t.id) + '"' + (st.wTopic === t.id ? ' selected' : '') + '>' + t.ico + ' ' + esc(t.name) + '</option>'; }).join('') +
        '</select>' +
      '</div>' +
      '<div class="icp-w80-grid">' +
        '<div class="icp-w80-list" id="icp-w80-list">' +
          filtered.map(function(w) {
            return '<button type="button" class="icp-w80-item' + (active && w.id === active.id ? ' is-active' : '') + '" data-wid="' + esc(w.id) + '" onclick="window.icpSelectWPrompt(\'' + esc(w.id) + '\')">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;font-size:10.6px;font-weight:900;color:#b45309;"><span>' + esc(w.task) + ' • Đề ' + (w.num < 10 ? '0' : '') + w.num + '</span><span>' + esc(w.typeBadge) + '</span></div>' +
              '<div style="font-size:12.2px;font-weight:800;margin:3px 0;line-height:1.3;">' + esc(w.title) + '</div>' +
              '<div style="font-size:10.8px;font-weight:700;color:#047857;">' + esc(w.topicLabel) + '</div>' +
            '</button>';
          }).join('') +
        '</div>' +
        (active ? (
          '<div id="icp-w80-detail" style="background:#fff;border:2px solid #fcd34d;border-bottom:4px solid #d97706;border-radius:14px;padding:12px 13px;">' +
            '<div class="icp-badge-row" style="margin-bottom:8px;">' +
              '<span class="icp-b-series">📊 ' + esc(active.task) + ' — Đề ' + (active.num < 10 ? '0' : '') + active.num + '</span>' +
              '<span class="icp-b-qtype">Dạng: ' + esc(active.typeBadge) + '</span>' +
              '<span class="icp-b-topic">Chủ đề: ' + esc(active.topicLabel) + '</span>' +
            '</div>' +
            '<div style="background:#fffbeb;border-left:4px solid #d97706;border-radius:9px;padding:9px 11px;font-size:13.2px;font-weight:700;color:#0f172a;margin-bottom:9px;">' + esc(active.prompt) + '</div>' +
            '<div class="icp-2way-bar">' +
              '<button type="button" id="icp-w80-para-btn" class="icp-2way-btn is-para" onclick="window.icpOpenTopicParaphraseDrawer(\'' + esc(active.topicId) + '\',\'' + esc(active.id) + '\')">💎 Tra Kho 200 Paraphrase Theo Chủ Đề Này</button>' +
              '<button type="button" id="icp-w80-ai-btn" class="icp-2way-btn is-ai" onclick="window.icpSendToAiGrader(\'' + esc(active.id) + '\',\'' + esc(active.title).replace(/'/g, "\\'") + '\')">✨ Chấm Ngữ Pháp &amp; Văn Phong AI Ngay</button>' +
            '</div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">' +
              '<strong style="font-size:12.4px;color:#334155;">✍️ Khung Soạn Thảo Bài Viết:</strong>' +
              '<span id="icp-w80-wc" style="padding:3px 10px;border-radius:99px;font-size:11.8px;font-weight:900;background:' + (wc >= minW ? '#dcfce7' : '#fef3c7') + ';color:' + (wc >= minW ? '#15803d' : '#92400e') + ';">📝 ' + wc + ' / ' + minW + ' từ ' + (wc >= minW ? '✅ Đạt chuẩn' : '(Đang viết...)') + '</span>' +
            '</div>' +
            '<textarea id="icp-w80-editor" data-minw="' + minW + '" rows="7" oninput="window.icpUpdateWDraft(\'' + esc(active.id) + '\',this.value,' + minW + ')" placeholder="Viết bài luận ' + esc(active.task) + ' (tối thiểu ' + minW + ' từ)... Bấm nút tím phía trên để chèn nhanh cụm Paraphrase Band 8.0+ đúng chủ đề!" style="width:100%;box-sizing:border-box;padding:10px;border:2px solid #cbd5e1;border-radius:11px;font-size:13.4px;line-height:1.62;font-family:inherit;">' + esc(draft) + '</textarea>' +
            '<div style="background:#f8fafc;border:1.5px solid #e2e8f0;border-radius:10px;padding:9px 11px;margin-top:9px;font-size:12.4px;">' +
              '<strong style="color:#0369a1;">📋 Dàn ý chuẩn Band 8.0+:</strong>' +
              '<ul style="margin:5px 0 0 18px;padding:0;">' + (active.outline || []).map(function(o) { return '<li style="margin:3px 0;">' + esc(o) + '</li>'; }).join('') + '</ul>' +
            '</div>' +
            '<details style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:10px;padding:9px 11px;margin-top:8px;">' +
              '<summary style="font-weight:900;color:#15803d;cursor:pointer;font-size:13px;">📖 Xem Bài Mẫu Band 8.0+ (' + esc(active.task) + ')</summary>' +
              '<div style="margin-top:7px;font-size:13px;line-height:1.68;white-space:pre-line;color:#0f172a;">' + esc(active.model) + '</div>' +
            '</details>' +
          '</div>'
        ) : '') +
      '</div>' +
    '</div>';
  };

  // ==================== 3. 25 TRAPS + 200 PARAPHRASE BANK & NON-REPEATING 3-MIN MINI-TEST ====================
  function stopIcpPmTimer() {
    if (window.icpState.pmTimerId) { clearInterval(window.icpState.pmTimerId); window.icpState.pmTimerId = null; }
  }
  function drawNextNonRepeatingRound(pool) {
    var st = window.icpState;
    var avail = [];
    for (var i = 0; i < pool.length; i++) {
      if (st.pmUsedDeck.indexOf(i) === -1) avail.push(i);
    }
    if (avail.length < 6) {
      st.pmUsedDeck = [];
      avail = pool.map(function(_, idx) { return idx; });
    }
    var chosen = shuf(avail).slice(0, 6);
    st.pmUsedDeck = st.pmUsedDeck.concat(chosen);
    st.pmMatched = {};
    st.pmLeftSel = null;
    st.pmLeft = chosen.map(function(pi, li) { return { idx: li, text: pool[pi][0] }; });
    st.pmRight = shuf(chosen.map(function(pi, li) { return { idx: li, text: pool[pi][1] }; }));
  }

  window.icpStartParaMiniTest = function() {
    var d = window.IELTS_CAMBRIDGE_20_DATA;
    if (!d || !d.paraphrase_200) return;
    stopIcpPmTimer();
    var st = window.icpState;
    st.pmActive = true;
    st.pmSecLeft = 180;
    st.pmScore = 0;
    st.pmWrong = 0;
    st.pmRound = 1;
    var pool = st.paraTopic === 'all' ? d.paraphrase_200 : d.paraphrase_200.filter(function(p) { return p[3] === st.paraTopic; });
    if (pool.length < 6) pool = d.paraphrase_200;
    drawNextNonRepeatingRound(pool);
    st.pmTimerId = setInterval(function() {
      st.pmSecLeft--;
      var el = document.getElementById('icp-pm-timer');
      if (el) el.textContent = '⏱️ ' + fmtMMSS(st.pmSecLeft);
      if (st.pmSecLeft <= 0) { stopIcpPmTimer(); st.pmActive = false; rerender(); }
    }, 1000);
    rerender();
  };
  window.icpPmLeft = function(idx) {
    if (window.icpState.pmMatched[idx]) return;
    window.icpState.pmLeftSel = idx;
    rerender();
  };
  window.icpPmRight = function(idx) {
    var st = window.icpState, d = window.IELTS_CAMBRIDGE_20_DATA;
    if (st.pmLeftSel === null || st.pmMatched[idx]) return;
    if (st.pmLeftSel === idx) {
      st.pmMatched[idx] = true;
      st.pmScore++;
      st.pmLeftSel = null;
      if (Object.keys(st.pmMatched).length >= st.pmLeft.length && d && d.paraphrase_200) {
        st.pmRound++;
        var pool = st.paraTopic === 'all' ? d.paraphrase_200 : d.paraphrase_200.filter(function(p) { return p[3] === st.paraTopic; });
        if (pool.length < 6) pool = d.paraphrase_200;
        drawNextNonRepeatingRound(pool);
      }
    } else {
      st.pmWrong++;
      st.pmLeftSel = null;
    }
    rerender();
  };

  window.icpRenderTraps25Panel = function() {
    injectStyles();
    if (!window.IELTS_CAMBRIDGE_20_DATA) {
      window.icpEnsureCam20Data();
      return '<div id="ielts-t3-panel" style="text-align:center;padding:28px;font-weight:800;color:#b45309;">⏳ Đang nạp 25 Chiến Thuật Tránh Bẫy &amp; Kho 200 Cặp Paraphrase Band 8.0+...</div>';
    }
    var d = window.IELTS_CAMBRIDGE_20_DATA;
    var st = window.icpState;
    var traps = d.traps_25 || [];
    var fTraps = st.trapSkill === 'all' ? traps : traps.filter(function(t) { return t.skill === st.trapSkill; });
    var skillFilters = [
      ['all', '💡 Tất cả (' + traps.length + ')'],
      ['Listening', '🎧 Listening (6)'],
      ['Reading', '📖 Reading (10)'],
      ['Writing', '✍️ Writing (5)'],
      ['Speaking', '🎤 Speaking (4)']
    ].map(function(f) {
      return '<button type="button" class="icp-tchip' + (st.trapSkill === f[0] ? ' is-active' : '') + '" onclick="window.icpState.trapSkill=\'' + f[0] + '\';window._renderIelts3Tier();">' + f[1] + '</button>';
    }).join('');

    var bank = d.paraphrase_200 || [];
    var q = (st.paraSearch || '').toLowerCase();
    var shownPara = bank.filter(function(p) {
      var okTopic = st.paraTopic === 'all' || p[3] === st.paraTopic;
      var okQ = !q || p[0].toLowerCase().indexOf(q) !== -1 || p[1].toLowerCase().indexOf(q) !== -1 || p[2].toLowerCase().indexOf(q) !== -1;
      return okTopic && okQ;
    });

    var pmHtml = '';
    if (st.pmActive) {
      pmHtml =
        '<div id="icp-pm-game" style="background:#f0f9ff;border:2px solid #0ea5e9;border-radius:14px;padding:12px;margin:10px 0;">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">' +
            '<strong style="color:#0369a1;font-size:13.8px;">🎮 Mini-Test Nối Cặp Không Trùng Lặp (Vòng ' + st.pmRound + ' • Đã rút ' + st.pmUsedDeck.length + '/' + bank.length + ' cặp)</strong>' +
            '<div style="display:flex;gap:8px;align-items:center;">' +
              '<span style="background:#dcfce7;color:#14532d;padding:3px 10px;border-radius:99px;font-weight:900;font-size:12.2px;">✅ Đúng: ' + st.pmScore + '</span>' +
              '<span id="icp-pm-timer" style="background:#fef3c7;color:#92400e;border:1.5px solid #f59e0b;padding:3px 10px;border-radius:99px;font-weight:900;font-size:12.2px;">⏱️ ' + fmtMMSS(st.pmSecLeft) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="icd-pm-grid">' +
            '<div><div style="font-size:11.5px;font-weight:800;color:#64748b;margin-bottom:4px;">Cột 1 — Cụm Phổ Thông:</div>' +
              st.pmLeft.map(function(it) {
                var cls = 'icd-pm-tile' + (st.pmMatched[it.idx] ? ' is-ok' : (st.pmLeftSel === it.idx ? ' is-sel' : ''));
                return '<button type="button" class="' + cls + '" onclick="window.icpPmLeft(' + it.idx + ')">' + (st.pmMatched[it.idx] ? '✅ ' : '') + esc(it.text) + '</button>';
              }).join('') +
            '</div>' +
            '<div><div style="font-size:11.5px;font-weight:800;color:#059669;margin-bottom:4px;">Cột 2 — Paraphrase Band 8.0+:</div>' +
              st.pmRight.map(function(it) {
                var cls = 'icd-pm-tile' + (st.pmMatched[it.idx] ? ' is-ok' : '');
                return '<button type="button" class="' + cls + '" onclick="window.icpPmRight(' + it.idx + ')">' + (st.pmMatched[it.idx] ? '✅ ' : '') + esc(it.text) + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>';
    }

    return '<div id="ielts-t3-panel">' +
      '<div style="font-family:\'Plus Jakarta Sans\',sans-serif;font-weight:900;font-size:15.5px;color:#b45309;margin-bottom:7px;">💡 25 Chiến Thuật Giải Đề &amp; Bẫy Kinh Điển Cambridge 1–20</div>' +
      '<div class="icp-topic-bar">' + skillFilters + '</div>' +
      '<div id="icp-traps25-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:9px;margin-bottom:14px;">' +
        fTraps.map(function(g) {
          return '<div class="icp-trap-card" style="background:#fff;border:2px solid #fde68a;border-bottom:4px solid #d97706;border-radius:14px;padding:10px 12px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;"><strong style="font-size:13px;color:#0f172a;">' + g.ico + ' [' + esc(g.id) + '] ' + esc(g.title) + '</strong><span style="background:#fef3c7;color:#92400e;font-size:10.4px;font-weight:800;padding:2px 7px;border-radius:99px;white-space:nowrap;">' + esc(g.tag) + '</span></div>' +
            '<ul style="margin:6px 0 0 16px;padding:0;font-size:12.4px;line-height:1.55;">' + (g.rules || []).map(function(r) { return '<li style="margin:3px 0;">' + esc(r) + '</li>'; }).join('') + '</ul>' +
            (g.example ? '<div style="margin-top:6px;background:#fefce8;border-left:3.5px solid #eab308;padding:6px 8px;border-radius:7px;font-size:11.8px;color:#713f12;"><b>📌 Ví dụ:</b> ' + esc(g.example) + '</div>' : '') +
          '</div>';
        }).join('') +
      '</div>' +
      '<div id="icd-paraphrase-bank" style="padding:13px;background:linear-gradient(180deg,#f5f3ff,#ffffff);border:2px solid #a78bfa;border-bottom:4.5px solid #6d28d9;border-radius:15px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">' +
          '<strong style="font-family:\'Plus Jakarta Sans\',sans-serif;font-size:15px;color:#5b21b6;">💎 Kho Đối Chiếu ' + bank.length + ' Cặp Paraphrase &amp; Keyword Table Cambridge 1–20</strong>' +
          '<button type="button" id="icp-pm-start-btn" class="i3-cta-btn is-amber" onclick="window.icpStartParaMiniTest()">' + (st.pmActive ? '🔄 Chơi Lại Mini-Test 3 Phút' : '🎮 Mini-Test Nối Cặp (3 Phút)') + '</button>' +
        '</div>' +
        pmHtml +
        '<div class="icp-topic-bar">' +
          '<button type="button" class="icp-tchip' + (st.paraTopic === 'all' ? ' is-active' : '') + '" onclick="window.icpState.paraTopic=\'all\';window._renderIelts3Tier();">📚 Tất cả (' + bank.length + ')</button>' +
          (d.topics || []).map(function(t) {
            return '<button type="button" class="icp-tchip' + (st.paraTopic === t.id ? ' is-active' : '') + '" data-para-topic="' + esc(t.id) + '" onclick="window.icpState.paraTopic=\'' + esc(t.id) + '\';window._renderIelts3Tier();">' + t.ico + ' ' + esc(t.name) + ' (20)</button>';
          }).join('') +
        '</div>' +
        '<input id="icp-para-search" type="text" value="' + esc(st.paraSearch) + '" oninput="window.icpState.paraSearch=this.value;window._renderIelts3Tier();" placeholder="🔍 Tìm nhanh trong 200 cặp Paraphrase Band 8.0+ (VD: university, climate, AI, obesity)..." style="width:100%;box-sizing:border-box;padding:8px 11px;border:1.5px solid #c4b5fd;border-radius:10px;font-size:13px;margin-bottom:8px;" />' +
        '<div style="max-height:320px;overflow-y:auto;border:1px solid #ddd6fe;border-radius:10px;">' +
          '<table style="width:100%;border-collapse:collapse;font-size:12.4px;"><thead><tr style="background:#ede9fe;color:#4c1d95;"><th style="padding:6px 8px;text-align:left;">Cụm phổ thông</th><th style="padding:6px 8px;text-align:left;">Paraphrase Band 8.0+</th><th style="padding:6px 8px;text-align:left;">Chủ đề</th><th style="padding:6px 8px;text-align:left;">Ngữ cảnh sử dụng</th></tr></thead><tbody id="icp-para-tbody">' +
            shownPara.map(function(p) {
              return '<tr style="border-top:1px solid #ede9fe;"><td style="padding:5px 8px;font-weight:700;color:#b45309;">' + esc(p[0]) + '</td><td style="padding:5px 8px;font-weight:800;color:#047857;">' + esc(p[1]) + '</td><td style="padding:5px 8px;font-size:11.4px;font-weight:800;color:#6d28d9;white-space:nowrap;">' + esc(p[4]) + '</td><td style="padding:5px 8px;color:#475569;">' + esc(p[2]) + '</td></tr>';
            }).join('') +
          '</tbody></table>' +
        '</div>' +
      '</div>' +
    '</div>';
  };
})();
