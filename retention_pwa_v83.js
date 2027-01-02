/**
 * retention_pwa_v83.js
 * Smart 4-Group Navigation + Legacy Cleanup + Daily Quests & Reward Chest
 * + Real-Time Monthly Countdown & Live Top 3 + PWA Install Banner (Android & iOS Safari)
 * Brand: LuyenTiengAnh365.com
 */
(function() {
  'use strict';

  /* BETA_BADGE_FLAG */
  window.LTA365_IS_BETA = false;
  /* THPT_TEST_BADGE_FLAG */
  window.LTA365_IS_THPT_TEST = true;

  var QUEST_PREFIX = 'lta365_dq_';
  var PWA_DISMISS_KEY = 'lta365_pwa_dismissed';
  var deferredInstallPrompt = null;
  var cdTimerId = null;

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function loadQuests() {
    var k = QUEST_PREFIX + todayKey();
    try {
      var raw = JSON.parse(localStorage.getItem(k) || 'null');
      if (raw && typeof raw === 'object') return raw;
    } catch (e) {}
    return { q1: false, q2: false, q3Count: 0, q3: false, chestClaimed: false };
  }
  function saveQuests(st) {
    try { localStorage.setItem(QUEST_PREFIX + todayKey(), JSON.stringify(st)); } catch (e) {}
  }

  function awardQuiet(pts, reason) {
    if (typeof window.awardThcsPoints === 'function' && !window.FB_SESSION_LOCKED) {
      window.awardThcsPoints(pts, reason);
    }
  }

  window.ltaMarkQuest = function(type, val) {
    var st = loadQuests();
    var changed = false;
    if (type === 'exam' && Number(val) >= 7.0 && !st.q1) {
      st.q1 = true; changed = true; awardQuiet(25, 'Nhiệm vụ ngày: Đề đạt ≥7.0đ');
    } else if (type === 'speak' && Number(val) >= 85 && !st.q2) {
      st.q2 = true; changed = true; awardQuiet(15, 'Nhiệm vụ ngày: Luyện nói AI ≥85%');
    } else if (type === 'mistake' && !st.q3) {
      st.q3Count = Math.min(5, (st.q3Count || 0) + (Number(val) || 1));
      changed = true;
      if (st.q3Count >= 5) { st.q3 = true; awardQuiet(10, 'Nhiệm vụ ngày: Ôn 5 câu Lỗi Sai'); }
    }
    if (changed) { saveQuests(st); renderDailyQuests(); }
  };

  window.ltaClaimChest = function() {
    var st = loadQuests();
    if (!(st.q1 && st.q2 && st.q3) || st.chestClaimed) return;
    st.chestClaimed = true;
    saveQuests(st);
    awardQuiet(30, 'Rương Quà Hoàn Thành 3 Nhiệm Vụ Ngày');
    renderDailyQuests();
  };

  // ==================== COUNTDOWN (21:00 ngày 27 hàng tháng - UTC+7) ====================
  function getCountdownVN() {
    var now = new Date();
    var vn = new Date(now.getTime() + 7 * 3600 * 1000);
    var y = vn.getUTCFullYear(), m = vn.getUTCMonth();
    // 21:00 VN = 14:00 UTC
    var targetUtc = Date.UTC(y, m, 27, 14, 0, 0);
    if (now.getTime() >= targetUtc) {
      targetUtc = Date.UTC(y, m + 1, 27, 14, 0, 0);
    }
    var diff = Math.max(0, targetUtc - now.getTime());
    var dd = Math.floor(diff / 86400000);
    var hh = Math.floor((diff % 86400000) / 3600000);
    var mm = Math.floor((diff % 3600000) / 60000);
    var ss = Math.floor((diff % 60000) / 1000);
    return dd + ' ngày ' + String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
  }

  function getCountdownCompactVN() {
    var now = new Date();
    var vn = new Date(now.getTime() + 7 * 3600 * 1000);
    var y = vn.getUTCFullYear(), m = vn.getUTCMonth();
    var targetUtc = Date.UTC(y, m, 27, 14, 0, 0);
    if (now.getTime() >= targetUtc) {
      targetUtc = Date.UTC(y, m + 1, 27, 14, 0, 0);
    }
    var diff = Math.max(0, targetUtc - now.getTime());
    var dd = Math.floor(diff / 86400000);
    var hh = Math.floor((diff % 86400000) / 3600000);
    var mm = Math.floor((diff % 3600000) / 60000);
    return dd + ' ngày ' + String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
  }

  function updateCountdownDisplay() {
    var el = document.getElementById('lta-cd-val');
    if (el) el.textContent = getCountdownCompactVN();
    var old = document.getElementById('cd-timer');
    if (old) old.textContent = getCountdownVN();
  }

  // ==================== ELECTRONIC CERTIFICATE (LuyenTiengAnh365.com) ====================
  window.ltaOpenCertModal = function() {
    var name = 'Học Sinh Xuất Sắc';
    var cls = '';
    var xp = 0;
    try {
      var prof = JSON.parse(localStorage.getItem('fb_cur_profile_cache') || 'null');
      if (prof && prof.displayName) { name = prof.displayName; cls = prof.className || ''; }
      xp = parseInt(localStorage.getItem('tath365_score') || localStorage.getItem('thcs_points') || '0', 10) || 0;
    } catch (e) {}
    var rankInfo = (typeof window.ltaGetRankBadge === 'function') ? window.ltaGetRankBadge(xp) : { full: '🌱 Tân Binh' };
    var rankPill = (typeof window.ltaRenderRankPill === 'function') ? window.ltaRenderRankPill(xp, false) : ('<span>' + esc(rankInfo.full) + '</span>');
    var html =
      '<div style="border:6px double #eab308;background:linear-gradient(180deg,#fffef5,#fefce8);border-radius:16px;padding:24px 18px;text-align:center;">' +
        '<div style="font-size:13px;font-weight:900;color:#0284c7;letter-spacing:1px;">LUYENTIENGANH365.COM</div>' +
        '<h2 style="margin:6px 0;font-size:24px;color:#1e3a8a;">🏆 BẰNG KHEN ĐIỆN TỬ</h2>' +
        '<p style="margin:4px 0;font-size:13.5px;color:#475569;font-weight:700;">Chúc mừng em:</p>' +
        '<div style="font-size:26px;font-weight:900;color:#dc2626;margin:6px 0;">' + esc(name.toUpperCase()) + (cls ? (' • ' + esc(cls)) : '') + '</div>' +
        '<div style="margin:6px 0 8px;">Danh hiệu: ' + rankPill + '</div>' +
        '<p style="margin:6px 0;font-size:14.5px;font-weight:800;color:#15803d;">Đã tích lũy xuất sắc <b>' + xp.toLocaleString('vi-VN') + ' điểm XP</b> trên hệ thống!</p>' +
        '<div style="font-size:12px;color:#64748b;margin-top:10px;">Ngày cấp: ' + new Date().toLocaleDateString('vi-VN') + ' • Hotline / Zalo: 0961.79.28.48</div>' +
      '</div>';
    if (typeof window.openG6PdfReport === 'function') {
      window.openG6PdfReport('teacher_exam', html, '🎓 BẰNG KHEN THÀNH TÍCH HỌC TẬP');
    }
  };

  // ==================== TOP 3 LIVE PREVIEW (COMPACT RIBBON + DRAWER) ====================
  function subscribeTop3Preview() {
    var box = document.getElementById('lta-top3-list');
    var lead = document.getElementById('lta-leader-chip');
    var activeDb = window.FB_CUSTOM_DB || window.FB_DB || null;
    if (!activeDb) {
      if (lead) lead.innerHTML = '🏆 Dẫn đầu: <b>Top 3 Bảng Vàng</b>';
      if (box) box.innerHTML = '<span style="color:#64748b;font-weight:700;">Bấm Bảng Vàng để xem xếp hạng trực tiếp.</span>';
      return;
    }
    try {
      activeDb.ref('users').once('value').then(function(snap) {
        var val = (snap && snap.val) ? (snap.val() || {}) : {};
        var arr = Object.keys(val).map(function(k) { return val[k]; }).filter(function(u) { return u && typeof u === 'object'; });
        arr.sort(function(a, b) { return Number(b.xp || 0) - Number(a.xp || 0); });
        var top3 = arr.slice(0, 3);
        if (!top3.length) {
          if (lead) lead.innerHTML = '🏆 Dẫn đầu: <b>Chưa có hạng</b>';
          if (box) box.innerHTML = '<span style="color:#64748b;font-weight:700;">Đang chờ học sinh đầu tiên ghi điểm trên Bảng Vàng!</span>';
          return;
        }
        var u0 = top3[0];
        var rk0 = (typeof window.ltaGetRankBadge === 'function') ? window.ltaGetRankBadge(u0.xp || 0) : { icon: '🌱' };
        if (lead) {
          lead.innerHTML = '🏆 Dẫn đầu: ' + rk0.icon + ' <b>' + esc(u0.displayName || u0.username) + '</b> <span class="lta-lead-xp">(' + Number(u0.xp || 0) + ' XP)</span>';
        }
        var medals = ['🥇', '🥈', '🥉'];
        if (box) {
          box.innerHTML = top3.map(function(u, i) {
            var rk = (typeof window.ltaRenderRankPill === 'function') ? window.ltaRenderRankPill(u.xp || 0, true) : '';
            return '<span class="lta-t3-chip">' + medals[i] + ' <b>' + esc(u.displayName || u.username) + '</b>' + rk + ' <small>(' + Number(u.xp || 0) + ' XP)</small></span>';
          }).join('');
        }
      }).catch(function() {
        if (lead) lead.innerHTML = '🏆 Dẫn đầu: <b>Top 3 Bảng Vàng</b>';
      });
    } catch (e) {}
  }

  // ==================== STYLES ====================
  function injectStyles() {
    if (document.getElementById('lta-v83-css')) return;
    var st = document.createElement('style');
    st.id = 'lta-v83-css';
    st.textContent = [
      /* Beta approval ribbon */
      '#lta365-beta-badge { display:flex; align-items:center; justify-content:center; gap:6px; background:linear-gradient(90deg,#fef08a,#fde047,#fef08a); color:#713f12; font-size:11.5px; font-weight:900; padding:5px 10px; border-bottom:2px solid #eab308; text-align:center; letter-spacing:0.2px; }',
      /* Fix sticky header scroll-off bug observed on live site */
      'html body #edtech-sticky-hdr { position:fixed !important; top:0 !important; left:0 !important; right:0 !important; width:100% !important; z-index:9990 !important; }',
      'html body { padding-top:60px !important; }',
      'html body #lta365-beta-badge { position:relative; z-index:9980; }',
      /* Force hide legacy overlapping sections cleanly */
      'html body #thcs-main-header, html body .top-nav, html body #book-bar, html body #step1-grade-label, html body #grade-bar, html body #exam-hierarchy-ui, html body #mode-bar, html body #top-event-banner, html body #prof-bar, html body #thcs-v3-nav, html body #reg-modal { display:none !important; }',
      'html body #sec-exam { display:none !important; }',
      /* Smart 5-Item Navigation v95: Plus Jakarta Sans + Animated Border Beam + Circular Arrow Badge */
      '@property --lta-angle { syntax:"<angle>"; initial-value:0deg; inherits:false; }',
      '@keyframes ltaBeamSpin { 0% { --lta-angle:0deg; } 100% { --lta-angle:360deg; } }',
      '@keyframes ltaBeamPulse { 0%,100% { box-shadow:0 4px 14px rgba(14,165,233,0.18); } 50% { box-shadow:0 6px 20px rgba(14,165,233,0.34); } }',
      '#lta-smart-nav { max-width:1200px; margin:10px auto 0; padding:0 10px; position:relative; z-index:990; box-sizing:border-box; }',
      '.lta-nav-grid { display:flex; flex-wrap:nowrap; justify-content:center; align-items:stretch; gap:8px; }',
      '.lta-ng { position:relative; flex:1 0 auto; min-width:0; }',
      '.lta-beam-wrap { position:relative; padding:2.5px; border-radius:15px; background:conic-gradient(from var(--lta-angle), rgba(14,165,233,0.14) 0deg, rgba(14,165,233,0.14) 220deg, #38bdf8 290deg, #0284c7 330deg, rgba(14,165,233,0.14) 360deg); animation:ltaBeamSpin 3.8s linear infinite, ltaBeamPulse 3.8s ease-in-out infinite; }',
      '#lta-ng-2 .lta-beam-wrap { background:conic-gradient(from var(--lta-angle), rgba(139,92,246,0.14) 0deg, rgba(139,92,246,0.14) 220deg, #c084fc 290deg, #7c3aed 330deg, rgba(139,92,246,0.14) 360deg); }',
      '#lta-ng-4 .lta-beam-wrap { background:conic-gradient(from var(--lta-angle), rgba(245,158,11,0.16) 0deg, rgba(245,158,11,0.16) 215deg, #fbbf24 285deg, #10b981 330deg, rgba(245,158,11,0.16) 360deg); }',
      '.lta-ng-btn { width:100%; box-sizing:border-box; display:inline-flex; flex-direction:row !important; flex-wrap:nowrap !important; align-items:center; justify-content:center; gap:6px; padding:9px 10px; min-height:44px; border-radius:13px; border:2px solid #cbd5e1; border-bottom:4px solid #94a3b8; background:#fff; color:#0f172a; font-weight:800; font-size:12.5px; letter-spacing:-0.01em; text-decoration:none; cursor:pointer; font-family:"Plus Jakarta Sans","Lexend",sans-serif; white-space:nowrap !important; overflow:visible; transition:transform .1s, box-shadow .18s, background .18s; }',
      '.lta-ng-btn > span:first-child { white-space:nowrap !important; display:inline-block; line-height:1.2; }',
      '.lta-beam-wrap .lta-ng-btn { border:none; border-bottom:3px solid rgba(15,23,42,0.12); min-height:41px; border-radius:12.5px; }',
      '.lta-ng-btn:active { transform:translateY(1px); }',
      '.lta-ng-btn.c1 { background:linear-gradient(180deg,#f0f9ff 0%,#e0f2fe 100%); color:#0369a1; }',
      '.lta-ng-btn.c-gram { display:flex !important; background:linear-gradient(180deg,#eef2ff 0%,#e0e7ff 100%); border-color:#818cf8; border-bottom-color:#4338ca; color:#312e81; box-shadow:0 4px 12px rgba(67,56,202,0.15); }',
      '.lta-ng-btn.c-gram:hover { background:linear-gradient(180deg,#6366f1 0%,#4f46e5 100%); color:#ffffff; border-color:#4f46e5; border-bottom-color:#3730a3; }',
      '.lta-ng-btn.c2 { background:linear-gradient(180deg,#faf5ff 0%,#f3e8ff 100%); color:#6d28d9; }',
      '.lta-ng-btn.c3 { background:linear-gradient(180deg,#fffbeb 0%,#fef3c7 100%); border-color:#fcd34d; border-bottom-color:#d97706; color:#92400e; }',
      '.lta-ng-btn.c4 { background:linear-gradient(180deg,#f0fdf4 0%,#dcfce7 100%); color:#15803d; }',
      '.lta-arr-badge { width:22px; height:22px; min-width:22px; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; color:#ffffff; box-shadow:0 2px 6px rgba(15,23,42,0.2); transition:transform .24s cubic-bezier(.34,1.56,.64,1); flex-shrink:0; }',
      '.lta-arr-badge svg { width:11px; height:11px; display:block; }',
      '.c1 .lta-arr-badge { background:linear-gradient(180deg,#0ea5e9,#0284c7); }',
      '.c2 .lta-arr-badge { background:linear-gradient(180deg,#a855f7,#7c3aed); }',
      '.c3 .lta-arr-badge { background:linear-gradient(180deg,#f59e0b,#d97706); }',
      '.c4 .lta-arr-badge { background:linear-gradient(180deg,#22c55e,#15803d); }',
      '.lta-ng.is-open .lta-arr-badge { transform:rotate(180deg); }',
      '.lta-ng-menu { display:none; position:absolute; top:calc(100% + 8px); left:0; min-width:280px; max-width:min(320px,calc(100vw - 24px)); background:linear-gradient(180deg,#ffffff 0%,#f8fbff 100%); border:2.5px solid #7dd3fc; border-bottom:5px solid #0284c7; border-radius:16px; padding:8px; box-shadow:0 18px 42px rgba(2,132,199,0.22), 0 4px 12px rgba(15,23,42,0.08); z-index:10002; animation:ltaDropIn .18s ease-out; }',
      '@keyframes ltaDropIn { from { opacity:0; transform:translateY(-6px) scale(.98); } to { opacity:1; transform:translateY(0) scale(1); } }',
      '#lta-ng-2 .lta-ng-menu { border-color:#d8b4fe; border-bottom-color:#7c3aed; }',
      '#lta-ng-3 .lta-ng-menu { border-color:#fcd34d; border-bottom-color:#d97706; }',
      '#lta-ng-4 .lta-ng-menu { border-color:#86efac; border-bottom-color:#15803d; left:auto; right:0; }',
      '.lta-ng.is-open .lta-ng-menu { display:grid; gap:4px; }',
      '.lta-nm-item { display:flex; align-items:center; gap:10px; width:100%; text-align:left; padding:9px 10px; border-radius:12px; border:1.5px solid transparent; background:transparent; color:#0f172a; text-decoration:none; cursor:pointer; box-sizing:border-box; transition:background .15s, border-color .15s, transform .1s; }',
      '.lta-nm-item:hover { background:#e0f2fe; border-color:#7dd3fc; transform:translateX(2px); }',
      '#lta-ng-2 .lta-nm-item:hover { background:#f3e8ff; border-color:#d8b4fe; }',
      '#lta-ng-3 .lta-nm-item:hover { background:#fef3c7; border-color:#fcd34d; }',
      '#lta-ng-4 .lta-nm-item:hover { background:#dcfce7; border-color:#86efac; }',
      '.lta-nm-ico { width:36px; height:36px; min-width:36px; border-radius:11px; background:#f1f5f9; display:flex; align-items:center; justify-content:center; font-size:18px; box-shadow:inset 0 -2px 0 rgba(15,23,42,0.08); }',
      '.lta-nm-txt { display:flex; flex-direction:column; gap:1px; min-width:0; }',
      '.lta-nm-title { font-family:"Plus Jakarta Sans",sans-serif; font-size:13px; font-weight:800; color:#0f172a; line-height:1.25; }',
      '.lta-nm-desc { font-family:"Lexend",sans-serif; font-size:11.2px; font-weight:400; color:#64748b; line-height:1.25; }',
      'body.edtech-dark .lta-ng-btn.c1 { background:#1e293b; color:#7dd3fc; }',
      'body.edtech-dark .lta-ng-btn.c2 { background:#1e293b; color:#d8b4fe; }',
      'body.edtech-dark .lta-ng-btn.c3 { background:#1e293b; color:#fde047; border-color:#ca8a04; }',
      'body.edtech-dark .lta-ng-btn.c4 { background:#1e293b; color:#86efac; }',
      'body.edtech-dark .lta-ng-menu { background:linear-gradient(180deg,#1e293b,#0f172a); border-color:#38bdf8; }',
      'body.edtech-dark .lta-nm-ico { background:#334155; }',
      'body.edtech-dark .lta-nm-title { color:#f8fafc; }',
      'body.edtech-dark .lta-nm-desc { color:#94a3b8; }',
      'body.edtech-dark .lta-nm-item:hover { background:#334155; border-color:#38bdf8; }',
      /* Compact Single-Row Status Ribbon (max 56px on Desktop) + Collapsible Quest Drawer */
      '#lta-retention-grid { max-width:1120px; margin:10px auto 6px; padding:0 10px; box-sizing:border-box; position:relative; z-index:60; }',
      '.lta-compact-ribbon { display:flex; align-items:center; justify-content:space-between; flex-wrap:nowrap; gap:8px; min-height:46px; max-height:56px; padding:6px 11px; background:linear-gradient(135deg,#ffffff 0%,#f0f9ff 60%,#fffbeb 100%); border:2px solid #7dd3fc; border-bottom:4px solid #0284c7; border-radius:14px; box-shadow:0 6px 16px rgba(2,132,199,0.11); box-sizing:border-box; font-family:"Plus Jakarta Sans","Lexend",sans-serif; }',
      '.lta-rib-pill { display:inline-flex; align-items:center; gap:5px; padding:5px 10px; border-radius:10px; font-size:12.2px; font-weight:700; white-space:nowrap; line-height:1.2; box-sizing:border-box; }',
      '.lta-rib-pill.is-quest { border:1.5px solid #38bdf8; border-bottom:3px solid #0284c7; background:#e0f2fe; color:#0369a1; cursor:pointer; font-family:inherit; font-weight:800; transition:transform .1s, background .15s; }',
      '.lta-rib-pill.is-quest:hover { background:#bae6fd; }',
      '.lta-rib-pill.is-quest.is-open .lta-rib-caret { transform:rotate(180deg); }',
      '.lta-rib-caret { display:inline-block; transition:transform .18s; font-size:11px; }',
      '.lta-rib-pill.is-cd { background:#fef3c7; border:1.5px solid #fcd34d; color:#92400e; }',
      '.lta-rib-pill.is-cd b { color:#dc2626; font-weight:900; }',
      '.lta-rib-pill.is-lead { background:#fffbeb; border:1.5px solid #fde047; color:#713f12; cursor:pointer; font-family:inherit; max-width:290px; overflow:hidden; text-overflow:ellipsis; }',
      '.lta-rib-pill.is-lead:hover { background:#fef08a; }',
      '.lta-lead-xp { color:#b45309; font-weight:800; }',
      '.lta-rib-actions { display:inline-flex; align-items:center; gap:6px; flex-shrink:0; }',
      '.lta-rib-btn { display:inline-flex; align-items:center; justify-content:center; gap:4px; padding:6px 11px; border-radius:10px; border:none; font-family:inherit; font-weight:800; font-size:12px; cursor:pointer; white-space:nowrap; transition:transform .1s; }',
      '.lta-rib-btn:active { transform:translateY(1px); }',
      '.lta-rib-btn.is-gold { background:linear-gradient(180deg,#fde047,#facc15); border-bottom:3px solid #ca8a04; color:#713f12; }',
      '.lta-rib-btn.is-sky { background:linear-gradient(180deg,#8b5cf6,#7c3aed); border-bottom:3px solid #5b21b6; color:#ffffff; box-shadow:0 3px 10px rgba(124,58,237,0.26); }',
      '.lta-rib-btn.is-sky:hover { background:linear-gradient(180deg,#7c3aed,#6d28d9); }',
      '.lta-dq-drawer { position:relative; z-index:65; margin-top:7px; background:#ffffff; border:2px solid #38bdf8; border-bottom:4px solid #0284c7; border-radius:14px; padding:11px 13px; box-shadow:0 12px 26px rgba(2,132,199,0.18); animation:ltaDropIn .16s ease-out; }',
      'html, html body { padding-bottom:0 !important; margin-bottom:0 !important; }',
      'html body main, html body .wrap { padding-bottom:0 !important; margin-bottom:0 !important; }',
      'html body #thcs-v3-footer { display:flex !important; flex-wrap:wrap !important; justify-content:center !important; align-items:center !important; gap:6px 14px !important; padding:6px 16px !important; margin:8px 0 0 0 !important; font-size:12.5px !important; line-height:1.25 !important; border-top:2px solid #38bdf8 !important; box-sizing:border-box !important; position:relative; z-index:10; }',
      '@media (max-width:600px) { html body #thcs-v3-footer { padding:5px 8px !important; gap:4px 8px !important; font-size:11.2px !important; } html body #thcs-v3-footer .lta-ft-sep { display:none !important; } html body #thcs-v3-footer .lta-ft-pill { padding:1.5px 7px !important; font-size:11px !important; } }',
      '.lta-card { background:#fff; border:2px solid #e2e8f0; border-bottom:4px solid #cbd5e1; border-radius:15px; padding:11px 13px; }',
      'body.edtech-dark .lta-compact-ribbon { background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%); border-color:#38bdf8; border-bottom-color:#0284c7; box-shadow:0 0 14px rgba(56,189,248,0.18); }',
      'body.edtech-dark .lta-rib-pill.is-quest { background:#0c4a6e; border-color:#38bdf8; color:#e0f2fe; }',
      'body.edtech-dark .lta-rib-pill.is-cd { background:#451a03; border-color:#f59e0b; color:#fde68a; }',
      'body.edtech-dark .lta-rib-pill.is-cd b { color:#fca5a5; }',
      'body.edtech-dark .lta-rib-pill.is-lead { background:#422006; border-color:#eab308; color:#fef08a; }',
      'body.edtech-dark .lta-lead-xp { color:#fde047; }',
      'body.edtech-dark .lta-dq-drawer, body.edtech-dark .lta-card { background:#1e293b; border-color:#38bdf8; color:#f1f5f9; }',
      '.lta-q-row { display:flex; justify-content:space-between; align-items:center; gap:6px; font-size:12.5px; font-weight:700; padding:6px 8px; border-radius:9px; background:#f8fafc; border:1px solid #e2e8f0; margin-top:5px; }',
      '.lta-q-row.is-done { background:#dcfce7; border-color:#86efac; color:#15803d; }',
      'body.edtech-dark .lta-q-row { background:#0f172a; border-color:#334155; color:#e2e8f0; }',
      'body.edtech-dark .lta-q-row.is-done { background:rgba(34,197,94,0.2); border-color:#22c55e; color:#86efac; }',
      '.lta-t3-chip { display:inline-flex; align-items:center; gap:4px; background:#fefce8; border:1.5px solid #fde047; color:#713f12; padding:3px 8px; border-radius:99px; font-size:11.8px; font-weight:800; }',
      'body.edtech-dark .lta-t3-chip { background:rgba(234,179,8,0.18); color:#fef08a; border-color:#ca8a04; }',
      /* Slim 1-Line Footer Ecosystem Card + Automatic Focus View during Exams */
      'html body #seo-guide-box { max-width:1120px !important; margin:6px auto 6px !important; padding:7px 14px !important; border-radius:12px !important; border:1.5px solid #bae6fd !important; border-bottom:3px solid #0284c7 !important; background:linear-gradient(90deg,#f8fafc 0%,#f0f9ff 100%) !important; box-shadow:0 3px 10px rgba(2,132,199,0.08) !important; box-sizing:border-box !important; }',
      'html body #seo-guide-box p.lta-eco-line { margin:0 !important; font-size:12.2px !important; line-height:1.45 !important; color:#334155 !important; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }',
      'body.edtech-dark #seo-guide-box { background:linear-gradient(90deg,#0f172a 0%,#1e293b 100%) !important; border-color:#38bdf8 !important; }',
      'body.edtech-dark #seo-guide-box p.lta-eco-line { color:#cbd5e1 !important; }',
      'body.lta-focus-exam #seo-guide-box, body.lta-focus-exam #thcs-v3-footer { display:none !important; }',
      /* Purple 3D PWA Button on Toolbar + Compact On-Demand Sheet (NO auto-banner on load!) */
      '#lta-btn-pwa { display:inline-flex; align-items:center; justify-content:center; gap:4px; padding:6px 11px; border-radius:11px; border:2px solid #818cf8; border-bottom:4px solid #3730a3; background:linear-gradient(135deg,#6366f1 0%,#4f46e5 100%); color:#ffffff !important; font-size:12.5px; font-weight:800; cursor:pointer; white-space:nowrap; font-family:"Plus Jakarta Sans","Lexend",sans-serif; text-shadow:none; transition:transform .1s; box-shadow:0 3px 10px rgba(79,70,229,0.28); }',
      '#lta-btn-pwa:active { transform:translateY(2px); border-bottom-width:2px; }',
      '#lta-pwa-backdrop { display:none; position:fixed; inset:0; background:rgba(15,23,42,0.52); backdrop-filter:blur(2px); z-index:100060; align-items:flex-end; justify-content:center; padding:12px 12px 18px; font-family:"Plus Jakarta Sans","Lexend",sans-serif; }',
      '#lta-pwa-backdrop.show { display:flex; }',
      '#lta-pwa-backdrop.center-mode { align-items:center; }',
      '.lta-pwa-sheet { width:100%; max-width:400px; background:linear-gradient(155deg,#ffffff 0%,#f0f9ff 65%,#ecfdf5 100%); border:2.5px solid #0ea5e9; border-bottom:5px solid #0284c7; border-radius:20px; padding:15px 16px; box-shadow:0 18px 42px rgba(15,23,42,0.34); color:#0f172a; animation:ltaSheetUp .24s cubic-bezier(.34,1.56,.64,1); }',
      '@keyframes ltaSheetUp { 0%{transform:translateY(18px) scale(.96);opacity:0;} 100%{transform:translateY(0) scale(1);opacity:1;} }',
      '.lta-pwa-step { display:block; background:#fff; border:2px solid #bae6fd; border-radius:11px; padding:8px 11px; font-size:12.5px; font-weight:800; color:#0f172a; line-height:1.45; margin-bottom:7px; }',
      '.lta-pwa-copy { width:100%; background:linear-gradient(180deg,#9333ea,#7e22ce); color:#fff; border:none; border-bottom:4px solid #581c87; border-radius:13px; padding:11px 14px; font-size:14px; font-weight:900; cursor:pointer; box-shadow:0 5px 14px rgba(147,51,234,0.32); }',
      '.lta-ios-arrow { display:inline-flex; animation:ltaBounceArrow .9s infinite ease-in-out; }',
      '@keyframes ltaBounceArrow { 0%,100%{transform:translateY(0);opacity:1;} 50%{transform:translateY(8px);opacity:.45;} }',
      /* Responsive */
      '@media (max-width:1100px) { .lta-compact-ribbon { flex-wrap:wrap; max-height:none; gap:6px; padding:7px 10px; } .lta-rib-pill { font-size:11.6px; padding:4px 8px; } .lta-rib-btn { font-size:11.5px; padding:5px 9px; } html body #seo-guide-box p.lta-eco-line { white-space:normal; } }',
      '@media (max-width:980px) { .lta-nav-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:7px; } .lta-ng { flex:none; } }',
      '@media (max-width:768px) { .lta-nav-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:6px; } #lta-ng-4 { grid-column:1 / -1; } #lta-ng-2 .lta-ng-menu, #lta-ng-3 .lta-ng-menu { left:auto; right:0; } .lta-rib-pill.is-lead { max-width:100%; } .lta-rib-actions { margin-left:auto; } }',
      '@media (max-width:480px) { #lta-smart-nav { padding:0 6px; } #lta-retention-grid { padding:0 6px; } .lta-compact-ribbon { gap:5px; padding:6px 8px; } .lta-rib-pill { font-size:11px; padding:4px 7px; } .lta-rib-actions { width:100%; display:grid; grid-template-columns:1fr 1fr; gap:5px; } .lta-rib-btn { width:100%; font-size:11.2px; padding:5px 6px; } .lta-ng-btn { font-size:10.7px; padding:7.5px 5px; gap:3.5px; white-space:nowrap !important; flex-wrap:nowrap !important; } .lta-arr-badge { width:17px; height:17px; min-width:17px; } .lta-arr-badge svg { width:9px; height:9px; } #lta-btn-pwa { padding:5px 8px; font-size:11.5px; } }'
    ].join('\n');
    document.head.appendChild(st);
  }

  var ARROW_BADGE_HTML = '<span class="lta-arr-badge" aria-hidden="true"><svg viewBox="0 0 12 12" fill="none"><path d="M2.2 4.2L6 8.1L9.8 4.2" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';

  function navItemHtml(tag, attr, ico, title, desc) {
    return '<' + tag + ' class="lta-nm-item" ' + attr + '>' +
      '<span class="lta-nm-ico">' + ico + '</span>' +
      '<span class="lta-nm-txt"><span class="lta-nm-title">' + title + '</span><span class="lta-nm-desc">' + desc + '</span></span>' +
    '</' + tag + '>';
  }

  // ==================== BUILD SMART 5-TAB NAV (v95) ====================
  function mountSmartNav() {
    if (document.getElementById('lta-smart-nav')) return;
    var anchor = document.getElementById('edtech-hero-wrap') || document.getElementById('g6-roadmap-box') || document.body.firstChild;
    if (!anchor || !anchor.parentNode) return;
    var nav = document.createElement('nav');
    nav.id = 'lta-smart-nav';
    nav.setAttribute('aria-label', 'Điều hướng thông minh LuyenTiengAnh365');
    nav.innerHTML =
      '<div class="lta-nav-grid">' +
        '<div class="lta-ng" id="lta-ng-1">' +
          '<div class="lta-beam-wrap"><button type="button" class="lta-ng-btn c1" onclick="window.ltaToggleNavGroup(\'lta-ng-1\')"><span>🧭 Lộ Trình &amp; Đề Thi</span>' + ARROW_BADGE_HTML + '</button></div>' +
          '<div class="lta-ng-menu">' +
            navItemHtml('button', 'type="button" onclick="window.ltaCloseNav();if(typeof window.edtechSelectGradeCard===\'function\')window.edtechSelectGradeCard(\'6\');"', '📘', 'Lộ Trình Lớp 6–9', 'Đủ 12 Unit SGK &amp; 5 đề định kỳ') +
            navItemHtml('button', 'type="button" onclick="window.ltaCloseNav();if(typeof window.edtechSelectGradeCard===\'function\')window.edtechSelectGradeCard(\'10\');"', '🎓', 'Ôn Thi Vào 10', '10 chuyên đề &amp; đề chuẩn 34 Tỉnh/TP') +
            navItemHtml('button', 'type="button" onclick="window.ltaCloseNav();if(typeof window.edtechSelectGradeCard===\'function\')window.edtechSelectGradeCard(\'thpt10\');"', '🏛️', 'Khối THPT (Lớp 10–12)', '30 Units Global Success • 34 từ/Unit') +
            navItemHtml('button', 'type="button" onclick="window.ltaCloseNav();if(typeof window.edtechSelectGradeCard===\'function\')window.edtechSelectGradeCard(\'daihoc\');"', '🎯', 'Luyện Thi Tốt Nghiệp THPT', '3 Tầng: 10 CĐ • 5 Vũ Khí • 10 Đề Bộ &amp; Sở') +
            navItemHtml('button', 'type="button" onclick="window.ltaCloseNav();if(typeof window.edtechSelectGradeCard===\'function\')window.edtechSelectGradeCard(\'ielts\');"', '🌍', 'Chứng Chỉ Quốc Tế', 'IELTS • Digital SAT • VSTEP • TOEIC') +
            navItemHtml('a', 'href="doc-hieu-2026.html"', '📖', 'Đọc Hiểu &amp; Biển Báo', 'Dạng bài mới GDPT 2018') +
            navItemHtml('a', 'href="meo-thi-10.html"', '⚡', 'Mẹo Giải Nhanh Vào 10', 'Chiến thuật ăn điểm tối đa') +
          '</div>' +
        '</div>' +
        '<div class="lta-ng" id="lta-ng-gram">' +
          '<a id="lta-btn-grammar" class="lta-ng-btn c-gram" href="grammar-in-use.html">📘 Grammar in Use</a>' +
        '</div>' +
        '<div class="lta-ng" id="lta-ng-2">' +
          '<div class="lta-beam-wrap"><button type="button" class="lta-ng-btn c2" onclick="window.ltaToggleNavGroup(\'lta-ng-2\')"><span>🎙️ Nói &amp; Viết AI</span>' + ARROW_BADGE_HTML + '</button></div>' +
          '<div class="lta-ng-menu">' +
            navItemHtml('a', 'href="luyen-noi-thcs.html"', '🎤', 'Luyện Nói AI Chuyên Sâu', 'Chấm từng từ &amp; nghe lại giọng') +
            navItemHtml('button', 'type="button" onclick="window.ltaCloseNav();if(typeof window.openFreeWritingModal===\'function\')window.openFreeWritingModal();"', '✨', 'Tự Viết &amp; Chấm Văn Phong AI', 'LanguageTool + Nâng Band 8.5 + Viết lại chuẩn') +
            navItemHtml('a', 'href="luyen-viet-thcs.html"', '✍️', 'Luyện Viết AI Thang 10', 'Sửa lỗi ngữ pháp &amp; gợi ý câu') +
            navItemHtml('a', 'href="luyen-nghe-thcs.html"', '🎧', 'Luyện Nghe 7 Dạng Bài', 'Audio chuẩn kèm tapescript') +
            navItemHtml('a', 'href="nghe-chep-truyen.html"', '📚', 'Nghe Chép Song Ngữ', 'Truyện ngắn Anh – Việt dễ nhớ') +
          '</div>' +
        '</div>' +
        '<div class="lta-ng" id="lta-ng-3">' +
          '<button type="button" class="lta-ng-btn c3" onclick="window.ltaToggleNavGroup(\'lta-ng-3\')"><span>🎮 Trò Chơi &amp; Từ Vựng</span>' + ARROW_BADGE_HTML + '</button>' +
          '<div class="lta-ng-menu">' +
            navItemHtml('a', 'href="tu-vung-thcs.html"', '📚', 'Kho Từ Vựng SGK', 'Từ vựng kèm IPA &amp; phát âm') +
            navItemHtml('a', 'href="tu-vung-nang-cao.html"', '🚀', 'Từ Vựng Nâng Cao', 'Mở rộng cho thi HSG &amp; Vào 10') +
            navItemHtml('a', 'href="grammar-in-use.html"', '📘', 'Grammar in Use', '24 chuyên đề ngữ pháp cốt lõi') +
            navItemHtml('a', 'href="trong-am-thcs.html"', '🎯', 'Luyện Trọng Âm', 'Quy tắc nhấn âm &amp; bài tập') +
            navItemHtml('a', 'href="mau-cau-thcs.html#ord"', '🧩', 'Trò Chơi Xếp Câu', 'Phản xạ trật tự từ tiếng Anh') +
            navItemHtml('a', 'href="bai-hat-tieng-anh.html"', '🎵', 'Bài Hát Karaoke', 'Học tiếng Anh qua âm nhạc') +
          '</div>' +
        '</div>' +
        '<div class="lta-ng" id="lta-ng-4">' +
          '<div class="lta-beam-wrap"><button type="button" class="lta-ng-btn c4" onclick="window.ltaToggleNavGroup(\'lta-ng-4\')"><span>🏆 Bảng Vàng &amp; GV</span>' + ARROW_BADGE_HTML + '</button></div>' +
          '<div class="lta-ng-menu">' +
            navItemHtml('button', 'type="button" onclick="window.ltaCloseNav();if(typeof window.openFbLeaderboardModal===\'function\')window.openFbLeaderboardModal(\'all\');"', '🏆', 'Bảng Vàng Top 20', 'Xếp hạng XP trực tiếp Firebase') +
            navItemHtml('button', 'type="button" onclick="window.ltaCloseNav();window.ltaOpenCertModal();"', '🎓', 'Xuất Bằng Khen PDF', 'Bằng khen điện tử LuyenTiengAnh365') +
            navItemHtml('button', 'type="button" onclick="window.ltaCloseNav();if(typeof window.openG6TeacherUnitModal===\'function\')window.openG6TeacherUnitModal();"', '👩‍🏫', 'Góc Giáo Viên (Ra Đề)', 'Tạo mã đề 50/50, PDF &amp; Word') +
            navItemHtml('button', 'type="button" onclick="window.ltaCloseNav();if(typeof window.openG6TeacherUnitModal===\'function\'){window.openG6TeacherUnitModal();setTimeout(function(){if(typeof window.tvSwitchTcTab===\'function\')window.tvSwitchTcTab(2);},100);}"', '📚', 'Giao Từ Mới &amp; Cụm Từ', 'Link rút gọn ?t= &amp; thống kê') +
          '</div>' +
        '</div>' +
      '</div>';
    anchor.parentNode.insertBefore(nav, anchor);
  }

  window.ltaCloseNav = function() {
    document.querySelectorAll('.lta-ng.is-open').forEach(function(el) { el.classList.remove('is-open'); });
  };
  window.ltaToggleNavGroup = function(id) {
    var el = document.getElementById(id);
    if (!el) return;
    var wasOpen = el.classList.contains('is-open');
    window.ltaCloseNav();
    if (!wasOpen) el.classList.add('is-open');
  };
  document.addEventListener('click', function(ev) {
    if (!ev.target || !ev.target.closest || !ev.target.closest('#lta-smart-nav')) {
      window.ltaCloseNav();
    }
  });

  // ==================== COMPACT RIBBON + COLLAPSIBLE QUEST DRAWER + AUTO FOCUS VIEW ====================
  window.ltaToggleQuestDrawer = function(forceOpen) {
    var dr = document.getElementById('lta-dq-drawer');
    var btn = document.getElementById('lta-dq-toggle-btn');
    if (!dr) return;
    var show = (typeof forceOpen === 'boolean') ? forceOpen : (dr.style.display === 'none' || !dr.style.display);
    dr.style.display = show ? 'block' : 'none';
    if (btn) {
      btn.classList.toggle('is-open', show);
      btn.setAttribute('aria-expanded', show ? 'true' : 'false');
    }
    if (show && dr.scrollIntoView) {
      setTimeout(function() { try { dr.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {} }, 40);
    }
  };

  function renderDailyQuests() {
    var st = loadQuests();
    var doneCnt = (st.q1 ? 1 : 0) + (st.q2 ? 1 : 0) + (st.q3 ? 1 : 0);
    var pct = Math.round((doneCnt / 3) * 100);
    var cntEl = document.getElementById('lta-dq-cnt');
    if (cntEl) cntEl.textContent = doneCnt + '/3';
    var wrap = document.getElementById('lta-quests-body');
    if (!wrap) return;
    wrap.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:900;">' +
        '<span>🎯 Nhiệm Vụ Hàng Ngày</span>' +
        '<span style="color:#0284c7;">' + doneCnt + '/3 (' + pct + '%)</span>' +
      '</div>' +
      '<div style="height:7px;background:#e2e8f0;border-radius:99px;overflow:hidden;margin:6px 0 4px;"><div style="height:100%;width:' + pct + '%;background:linear-gradient(90deg,#38bdf8,#22c55e);transition:width .3s;"></div></div>' +
      '<div class="lta-q-row ' + (st.q1 ? 'is-done' : '') + '"><span>' + (st.q1 ? '✅' : '⬜') + ' 1. Đạt ≥7.0đ 1 đề Unit/Chuyên đề</span><b>+25 XP</b></div>' +
      '<div class="lta-q-row ' + (st.q2 ? 'is-done' : '') + '"><span>' + (st.q2 ? '✅' : '⬜') + ' 2. Luyện nói AI đạt ≥85%</span><b>+15 XP</b></div>' +
      '<div class="lta-q-row ' + (st.q3 ? 'is-done' : '') + '"><span>' + (st.q3 ? '✅' : '⬜') + ' 3. Ôn 5 câu Kho Lỗi Sai (' + (st.q3Count || 0) + '/5)</span><b>+10 XP</b></div>' +
      '<div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
        '<span style="font-size:11.5px;color:#64748b;font-weight:700;">Hoàn thành đủ 3 nhiệm vụ để mở rương quà!</span>' +
        '<button type="button" id="lta-chest-btn" onclick="window.ltaClaimChest()" ' + ((doneCnt === 3 && !st.chestClaimed) ? '' : 'disabled') +
          ' style="padding:5px 11px;border-radius:99px;border:none;font-weight:900;font-size:12px;cursor:' + ((doneCnt === 3 && !st.chestClaimed) ? 'pointer' : 'not-allowed') + ';background:' + (st.chestClaimed ? '#94a3b8' : (doneCnt === 3 ? 'linear-gradient(180deg,#fde047,#eab308)' : '#e2e8f0')) + ';color:' + (doneCnt === 3 && !st.chestClaimed ? '#713f12' : '#475569') + ';">' +
          (st.chestClaimed ? '🎉 Đã Nhận +30 XP' : (doneCnt === 3 ? '🎁 Mở Rương (+30 XP)' : '🔒 Rương Quà (+30 XP)')) +
        '</button>' +
      '</div>';
  }

  function mountRetentionPanel() {
    var existing = document.getElementById('lta-retention-grid');
    var seoBox = document.getElementById('seo-guide-box');
    var roadmapBox = document.getElementById('g6-roadmap-box');
    // Mount Compact Ribbon RIGHT BELOW the workspace and ABOVE the slim 1-line Footer Ecosystem card
    if (existing) {
      if (seoBox && seoBox.parentNode && existing.nextElementSibling !== seoBox) {
        seoBox.parentNode.insertBefore(existing, seoBox);
      }
      return;
    }
    var parent = (seoBox && seoBox.parentNode) || (roadmapBox && roadmapBox.parentNode);
    if (!parent) return;
    var grid = document.createElement('div');
    grid.id = 'lta-retention-grid';
    grid.innerHTML =
      '<div class="lta-compact-ribbon" id="lta-compact-ribbon">' +
        '<button type="button" id="lta-dq-toggle-btn" class="lta-rib-pill is-quest" onclick="window.ltaToggleQuestDrawer()" aria-expanded="false">🎯 Nhiệm vụ: <b id="lta-dq-cnt">0/3</b> <span class="lta-rib-caret">▾</span></button>' +
        '<span class="lta-rib-pill is-cd" title="Chốt giải Đua Top lúc 21:00 ngày 27 hàng tháng">⏳ Chốt giải: <b id="lta-cd-val">-- ngày --:--</b></span>' +
        '<button type="button" id="lta-leader-chip" class="lta-rib-pill is-lead" onclick="if(typeof window.openFbLeaderboardModal===\'function\')window.openFbLeaderboardModal(\'all\')" title="Xem Top 3 Bảng Vàng">🏆 Dẫn đầu: <b>Top 3 Bảng Vàng</b></button>' +
        '<div class="lta-rib-actions">' +
          '<button type="button" class="lta-rib-btn is-gold" onclick="if(typeof window.openFbLeaderboardModal===\'function\')window.openFbLeaderboardModal(\'all\')">🏆 Bảng Vàng</button>' +
          '<button type="button" class="lta-rib-btn is-sky" onclick="window.ltaOpenCertModal()">🎓 Bằng Khen PDF</button>' +
        '</div>' +
      '</div>' +
      '<div id="lta-dq-drawer" class="lta-dq-drawer" style="display:none;">' +
        '<div id="lta-quests-body"></div>' +
        '<div style="margin-top:9px;padding-top:8px;border-top:1px dashed #cbd5e1;display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:12px;">' +
          '<strong style="color:#475569;">🏆 Top 3 Bảng Vàng:</strong>' +
          '<div id="lta-top3-list" style="display:flex;flex-wrap:wrap;gap:5px;">⏳ Đang tải...</div>' +
        '</div>' +
      '</div>';
    if (seoBox && seoBox.parentNode) seoBox.parentNode.insertBefore(grid, seoBox);
    else if (roadmapBox && roadmapBox.parentNode) roadmapBox.parentNode.insertBefore(grid, roadmapBox.nextSibling);

    renderDailyQuests();
    updateCountdownDisplay();
    if (cdTimerId) clearInterval(cdTimerId);
    cdTimerId = setInterval(updateCountdownDisplay, 1000);
    setTimeout(subscribeTop3Preview, 1200);
    setTimeout(subscribeTop3Preview, 3500);
  }

  // ==================== AUTOMATIC FOCUS VIEW (HIDE FOOTER CARD DURING EXAMS) ====================
  window.ltaSyncFocusView = function() {
    var g = String(window.curGMasterGrade || '');
    var tab = String(window.curG6Tab || '');
    var isFocus = false;

    // 1. Standard Exam (Tab 2), Vocab/Flashcard Games (Tab 3), or Speaking AI (Tab 4) across Grades 6-12 & Vào 10
    if (tab === '2' || tab === '3' || tab === '4' || tab === 'exam' || tab === 'speak' || tab === 'vocab' || tab === 'fc' || tab === 'flashcard') isFocus = true;

    // 2. Ôn Thi Vào 10 active mock exam
    if (!isFocus && g === '10' && window.g10T3State && window.g10T3State.examActive) isFocus = true;

    // 3. Luyện Thi Tốt Nghiệp THPT 3-Tier active exam / drill
    if (!isFocus && g === 'daihoc') {
      if ((window.dhT3State && window.dhT3State.activeMode) || document.querySelector('#dh-t3-workspace .g6-qcard-item')) {
        isFocus = true;
      }
    }

    // 4. IELTS Reading Split-Screen / Listening / Speaking AI / Writing / Level-Up / Placement / Cambridge / Infinite
    if (!isFocus && g === 'ielts' && window.ielts3State) {
      var st = window.ielts3State;
      if (st.activePane === 'tier1' && st.plActive) isFocus = true;
      else if (st.activePane === 'tier3' && (st.t3Tool === 'cambridge' || st.t3Tool === 'infinite' || st.t3Tool === 'mistakes')) isFocus = true;
      else if (st.activePane === 'tier2' && (st.activeSkill === 'listening' || st.activeSkill === 'reading' || st.activeSkill === 'speaking' || st.activeSkill === 'writing' || st.activeSkill === 'levelup')) isFocus = true;
    }

    // 4b. SAT / VSTEP / TOEIC 3-Tier Engine Focus View (Reading Split-Screen, Speaking AI, Writing, Listening, Mocks)
    if (!isFocus && (g === 'sat' || g === 'vstep' || g === 'toeic') && window.ic3State && window.ic3State[g]) {
      var cst = window.ic3State[g];
      if (cst.activePane === 'tier1' && cst.plActive) isFocus = true;
      else if (cst.activePane === 'tier3' && (cst.t3Tool === 'mock' || cst.t3Tool === 'infinite' || cst.t3Tool === 'mistakes')) isFocus = true;
      else if (cst.activePane === 'tier2') isFocus = true;
    }

    // 5. Split-Screen Reading, Exam Banner, Speaking AI, or Flashcard/Vocab Practice VISIBLE on stage
    if (!isFocus) {
      var actEl = document.querySelector('.icd-split-grid, #g6-spk-box, .g6-fc-card');
      if (actEl && actEl.offsetParent !== null) {
        isFocus = true;
      }
      var sb = document.getElementById('g6-stage-body');
      if (!isFocus && sb && sb.style.display !== 'none' && sb.querySelector('.g6-exam-banner, .g6-qcard-item')) {
        isFocus = true;
      }
    }

    var wasFocus = document.body.classList.contains('lta-focus-exam');
    document.body.classList.toggle('lta-focus-exam', isFocus);
    if (isFocus && !wasFocus) {
      window.ltaToggleQuestDrawer(false);
    }
    return isFocus;
  };

  function installFocusViewObserver() {
    if (window._ltaFocusObsInstalled) return;
    window._ltaFocusObsInstalled = true;
    var rafPending = false;
    var scheduleSync = function() {
      if (rafPending) return;
      rafPending = true;
      setTimeout(function() { rafPending = false; window.ltaSyncFocusView(); }, 60);
    };
    var rm = document.getElementById('g6-roadmap-box');
    if (rm && typeof MutationObserver === 'function') {
      try {
        var obs = new MutationObserver(scheduleSync);
        obs.observe(rm, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class', 'data-accent'] });
      } catch (e) {}
    }
    document.addEventListener('click', function(ev) {
      if (ev.target && ev.target.closest && !ev.target.closest('#lta-retention-grid')) {
        window.ltaToggleQuestDrawer(false);
      }
      scheduleSync();
    });
    window.ltaSyncFocusView();
  }

  // ==================== HOOK EXAMS, SPEAKING, MISTAKES FOR DAILY QUESTS ====================
  function installQuestHooks() {
    if (typeof window.gradeG6Node === 'function' && !window._ltaWrappedGrade) {
      var origG = window.gradeG6Node;
      window.gradeG6Node = function() {
        var r = origG.apply(this, arguments);
        try {
          if (window.curG6LastReport && Number(window.curG6LastReport.sc10) >= 7.0) {
            window.ltaMarkQuest('exam', window.curG6LastReport.sc10);
          }
        } catch (e) {}
        return r;
      };
      window._ltaWrappedGrade = true;
    }
    if (typeof window.g6EvaluateSpeech === 'function' && !window._ltaWrappedSpk) {
      var origS = window.g6EvaluateSpeech;
      window.g6EvaluateSpeech = function() {
        var r = origS.apply(this, arguments);
        try {
          if (r && Number(r.pct) >= 85) window.ltaMarkQuest('speak', r.pct);
        } catch (e) {}
        return r;
      };
      window._ltaWrappedSpk = true;
    }
    if (typeof window.openMistakeBankModal === 'function' && !window._ltaWrappedMb) {
      var origMb = window.openMistakeBankModal;
      window.openMistakeBankModal = function() {
        window.ltaMarkQuest('mistake', 1);
        return origMb.apply(this, arguments);
      };
      window._ltaWrappedMb = true;
    }
  }

  // ==================== BETA BADGE ====================
  function mountThptTestRibbon() {
    if (!window.LTA365_IS_THPT_TEST) return;
    if (document.getElementById('lta365-thpt-test-ribbon')) return;
    var r = document.createElement('div');
    r.id = 'lta365-thpt-test-ribbon';
    r.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:99990;background:linear-gradient(135deg,#0f172a,#1e3a8a);color:#fde047;border:2px solid #facc15;border-radius:99px;padding:5px 13px;font-family:"Plus Jakarta Sans",sans-serif;font-size:11px;font-weight:800;box-shadow:0 4px 14px rgba(15,23,42,0.35);pointer-events:none;letter-spacing:0.3px;box-sizing:border-box;max-width:calc(100vw - 28px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
    r.textContent = '[MÔI TRƯỜNG TEST THPT & ĐẠI HỌC]';
    document.body.appendChild(r);
  }

  function mountBetaBadge() {
    mountThptTestRibbon();
    if (!window.LTA365_IS_BETA) return;
    if (document.getElementById('lta365-beta-badge')) return;
    var b = document.createElement('div');
    b.id = 'lta365-beta-badge';
    b.innerHTML = '🧪 <b>[BẢN THỬ NGHIỆM BETA - ĐANG DUYỆT]</b> • Kiểm tra giao diện trước khi xuất bản chính thức lên LuyenTiengAnh365.com';
    var hdr = document.getElementById('edtech-sticky-hdr');
    if (hdr && hdr.parentNode) hdr.parentNode.insertBefore(b, hdr.nextSibling);
    else document.body.insertBefore(b, document.body.firstChild);
  }

  // ==================== PWA SERVICE WORKER & ON-DEMAND 1-TAP / SMART IOS-ZALO INSTALL ====================
  function isStandaloneMode() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  }
  function isIOSDevice() {
    var ua = navigator.userAgent || '';
    return (/iPhone|iPad|iPod/i.test(ua) && !window.MSStream) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }
  function isInAppBrowser() {
    var ua = navigator.userAgent || '';
    return /Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram|Line/i.test(ua);
  }

  function copyLinkSafe(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(txt).catch(function() {
        var ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0;';
        document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove();
      });
    }
    var ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0;';
    document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove();
    return Promise.resolve();
  }

  function mountPwaToolbarBtn() {
    if (isStandaloneMode()) return;
    if (document.getElementById('lta-btn-pwa')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'lta-btn-pwa';
    btn.innerHTML = '📲 <span class="et-hide-sm">Cài App</span>';
    btn.title = 'Cài ứng dụng LuyenTiengAnh365 ra màn hình chính';
    btn.addEventListener('click', function() { window.ltaTriggerInstall(); });

    var hdrRight = document.querySelector('#edtech-sticky-hdr .et-hdr-right');
    if (hdrRight) {
      hdrRight.insertBefore(btn, hdrRight.firstChild);
      return;
    }
    var nav = document.getElementById('lta-smart-nav');
    if (nav) {
      var bar = document.createElement('div');
      bar.style.cssText = 'display:flex;justify-content:flex-end;margin-bottom:6px;';
      bar.appendChild(btn);
      nav.insertBefore(bar, nav.firstChild);
    }
  }

  window.ltaClosePwaSheet = function() {
    var bd = document.getElementById('lta-pwa-backdrop');
    if (bd) bd.classList.remove('show');
  };
  window.ltaDismissPwaBanner = window.ltaClosePwaSheet;

  function showPwaSheet(mode) {
    var bd = document.getElementById('lta-pwa-backdrop');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'lta-pwa-backdrop';
      bd.setAttribute('role', 'dialog');
      bd.setAttribute('aria-modal', 'true');
      bd.addEventListener('click', function(ev) { if (ev.target === bd) window.ltaClosePwaSheet(); });
      document.body.appendChild(bd);
    }
    bd.classList.toggle('center-mode', mode !== 'ios-safari');

    var shareSvg = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#0284c7" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;"><path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
    var addSvg = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#16a34a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
    var arrowSvg = '<svg viewBox="0 0 36 36" width="34" height="34" fill="none"><path d="M18 4v22M9 19l9 10 9-10" stroke="#0284c7" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var iconSrc = (mode === 'ios-safari' || mode === 'ios-inapp') ? '/apple-touch-icon.png' : '/icon-192.png';

    if (mode === 'ios-inapp') {
      bd.innerHTML =
        '<div class="lta-pwa-sheet" data-pwa-sheet="ios-inapp">' +
          '<div style="display:flex;align-items:center;gap:10px;margin-bottom:9px;">' +
            '<img src="' + iconSrc + '" alt="App" style="width:46px;height:46px;border-radius:12px;border:2px solid #fff;box-shadow:0 3px 8px rgba(2,132,199,.3);"/>' +
            '<div style="font-size:14.5px;font-weight:900;color:#0369a1;flex:1;">📲 Mở Bằng Safari Để Cài App</div>' +
            '<button type="button" onclick="window.ltaClosePwaSheet()" style="background:#e2e8f0;color:#334155;border:none;border-radius:9px;width:28px;height:28px;font-weight:900;cursor:pointer;">✕</button>' +
          '</div>' +
          '<div style="font-size:12.5px;font-weight:700;color:#334155;line-height:1.45;margin-bottom:9px;">Bạn đang mở trong trình duyệt mini của <b>Zalo / Facebook</b>. Hãy thực hiện nhanh:</div>' +
          '<div class="lta-pwa-step">1️⃣ Bấm dấu <b>•••</b> góc trên phải → chọn <b>Mở bằng trình duyệt Safari</b></div>' +
          '<div class="lta-pwa-step">2️⃣ Hoặc copy link bên dưới rồi dán vào Safari:</div>' +
          '<button type="button" class="lta-pwa-copy" id="lta-pwa-copy-btn">📋 Copy Link Mở Safari</button>' +
        '</div>';
    } else if (mode === 'ios-safari') {
      bd.innerHTML =
        '<div class="lta-pwa-sheet" data-pwa-sheet="ios-safari">' +
          '<div style="display:flex;align-items:center;gap:10px;margin-bottom:9px;">' +
            '<img src="' + iconSrc + '" alt="App" style="width:46px;height:46px;border-radius:12px;border:2px solid #fff;box-shadow:0 3px 8px rgba(2,132,199,.3);"/>' +
            '<div style="font-size:14.5px;font-weight:900;color:#0369a1;flex:1;">📲 Cài App Trong 2 Giây (Safari)</div>' +
            '<button type="button" onclick="window.ltaClosePwaSheet()" style="background:#e2e8f0;color:#334155;border:none;border-radius:9px;width:28px;height:28px;font-weight:900;cursor:pointer;">✕</button>' +
          '</div>' +
          '<div class="lta-pwa-step">1️⃣ Bấm biểu tượng <b>Chia sẻ</b> ' + shareSvg + ' ở thanh dưới màn hình</div>' +
          '<div class="lta-pwa-step">2️⃣ Chọn <b>Thêm vào Màn hình chính</b> ' + addSvg + ' → bấm <b>Thêm</b></div>' +
          '<div style="display:flex;flex-direction:column;align-items:center;margin-top:6px;color:#0284c7;font-size:12px;font-weight:900;">' +
            '<span>Bấm biểu tượng Chia sẻ ' + shareSvg + ' ngay bên dưới</span>' +
            '<span class="lta-ios-arrow" id="lta-ios-bounce-arrow">' + arrowSvg + '</span>' +
          '</div>' +
        '</div>';
    } else if (mode === 'android-inapp') {
      bd.innerHTML =
        '<div class="lta-pwa-sheet" data-pwa-sheet="android-inapp">' +
          '<div style="display:flex;align-items:center;gap:10px;margin-bottom:9px;">' +
            '<img src="' + iconSrc + '" alt="App" style="width:46px;height:46px;border-radius:12px;border:2px solid #fff;"/>' +
            '<div style="font-size:14.5px;font-weight:900;color:#0369a1;flex:1;">📲 Mở Bằng Chrome Để Cài App</div>' +
            '<button type="button" onclick="window.ltaClosePwaSheet()" style="background:#e2e8f0;color:#334155;border:none;border-radius:9px;width:28px;height:28px;font-weight:900;cursor:pointer;">✕</button>' +
          '</div>' +
          '<div style="font-size:12.5px;font-weight:700;color:#334155;line-height:1.45;margin-bottom:10px;">Bạn đang mở trong <b>Zalo / Facebook</b>. Bấm dấu <b>⋮ / •••</b> góc trên → chọn <b>Mở bằng Chrome</b> để cài App 1 chạm!</div>' +
          '<button type="button" class="lta-pwa-copy" id="lta-pwa-copy-btn">📋 Copy Link Mở Chrome</button>' +
        '</div>';
    } else {
      bd.innerHTML =
        '<div class="lta-pwa-sheet" data-pwa-sheet="fallback">' +
          '<div style="display:flex;align-items:center;gap:10px;margin-bottom:9px;">' +
            '<img src="' + iconSrc + '" alt="App" style="width:46px;height:46px;border-radius:12px;border:2px solid #fff;"/>' +
            '<div style="font-size:14.5px;font-weight:900;color:#0369a1;flex:1;">📲 Cài App LuyenTiengAnh365</div>' +
            '<button type="button" onclick="window.ltaClosePwaSheet()" style="background:#e2e8f0;color:#334155;border:none;border-radius:9px;width:28px;height:28px;font-weight:900;cursor:pointer;">✕</button>' +
          '</div>' +
          '<div style="font-size:12.5px;font-weight:700;color:#334155;line-height:1.45;">Bấm biểu tượng <b>Cài đặt (⊕)</b> trên thanh địa chỉ hoặc menu <b>⋮</b> góc trên phải → chọn <b>Cài đặt ứng dụng / Thêm vào Màn hình chính</b>!</div>' +
        '</div>';
    }
    bd.classList.add('show');
    var cpBtn = document.getElementById('lta-pwa-copy-btn');
    if (cpBtn) {
      cpBtn.addEventListener('click', function() {
        copyLinkSafe(window.location.href).then(function() {
          cpBtn.textContent = '✅ Đã Copy Link! Hãy dán vào trình duyệt';
          cpBtn.style.background = 'linear-gradient(180deg,#58cc02,#46a302)';
          cpBtn.style.borderBottomColor = '#3c9400';
        });
      });
    }
  }
  window.ltaShowPwaBanner = showPwaSheet;

  window.ltaTriggerInstall = function() {
    if (isStandaloneMode()) return;
    // 1. Android Chrome/Edge & PC: TRUE 1-TAP NATIVE INSTALL DIALOG!
    if (deferredInstallPrompt) {
      try {
        deferredInstallPrompt.prompt();
        deferredInstallPrompt.userChoice.then(function(choice) {
          if (choice && choice.outcome === 'accepted') {
            var b = document.getElementById('lta-btn-pwa');
            if (b) b.style.display = 'none';
          }
          deferredInstallPrompt = null;
        }).catch(function() {});
        return;
      } catch (e) {}
    }
    // 2. iOS: Zalo/Facebook in-app vs Safari animated arrow guide
    if (isIOSDevice()) {
      showPwaSheet(isInAppBrowser() ? 'ios-inapp' : 'ios-safari');
      return;
    }
    // 3. Android in-app vs fallback
    if (isInAppBrowser()) {
      showPwaSheet('android-inapp');
      return;
    }
    showPwaSheet('fallback');
  };

  // Capture beforeinstallprompt silently (NO big banner on page load!)
  window.addEventListener('beforeinstallprompt', function(ev) {
    ev.preventDefault();
    deferredInstallPrompt = ev;
  });

  window.addEventListener('appinstalled', function() {
    deferredInstallPrompt = null;
    window.ltaClosePwaSheet();
    var b = document.getElementById('lta-btn-pwa');
    if (b) b.style.display = 'none';
  });

  function registerSW() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === '127.0.0.1' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('/sw.js').catch(function() {});
    }
  }

  function boot() {
    injectStyles();
    mountBetaBadge();
    mountSmartNav();
    mountPwaToolbarBtn();
    mountRetentionPanel();
    installQuestHooks();
    installFocusViewObserver();
    registerSW();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function() { setTimeout(boot, 260); });
  else setTimeout(boot, 260);
  setTimeout(function() {
    mountBetaBadge();
    mountSmartNav();
    mountPwaToolbarBtn();
    mountRetentionPanel();
    installQuestHooks();
    installFocusViewObserver();
    window.ltaSyncFocusView();
  }, 1100);
})();
