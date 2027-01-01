// ============================================================================
// grade10_3tier_patterns.js (v96)
// - Grade 10 ("Ôn Thi Vào 10") 3-Tier Seamless Architecture:
//     Tier 1: 10 Core Topics (2x5 grid, handled in data_lop6_units_master.js)
//     Tier 2: 5 Prominent 3D "Vũ Khí Chuyên Sâu" Buttons
//     Tier 3: Embedded "Đề Chuẩn 34 Tỉnh / Thành Phố (2026)" Exam Arena
//             (Hệ Thường, Chuyên Anh, 34 Sở GD&ĐT, Chuẩn 2026, Luyện Tập 1-4, Vô Hạn)
// - Grades 6–9 Unit Knowledge Tab 1 Block 3:
//     "💬 Mẫu Câu Cần Nhớ & Giao Tiếp Của Unit" (6 patterns + 3D audio)
// ============================================================================
(function() {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function injectV96Styles() {
    if (document.getElementById('lta-v96-css')) return;
    var st = document.createElement('style');
    st.id = 'lta-v96-css';
    st.textContent = [
      /* Tier 1 Grade-10 balanced 2x5 grid */
      '#g6-road-strip.is-g10-grid { display:grid !important; grid-template-columns:repeat(5,minmax(0,1fr)); gap:7px; }',
      '#g6-road-strip.is-g10-grid .g6-node-btn { width:100%; justify-content:center; text-align:center; padding:8px 6px; font-family:"Plus Jakarta Sans",sans-serif; font-weight:800; font-size:12px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }',
      '@media (max-width:768px) { #g6-road-strip.is-g10-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }',
      /* Tier 2: 5 Prominent 3D Weapon Cards */
      '#g10-tier2-wrap { margin:12px 0 0; padding:12px 13px; border-radius:16px; background:linear-gradient(180deg,#fffbeb 0%,#ffffff 100%); border:2.5px solid #fbbf24; border-bottom:5px solid #d97706; box-shadow:0 8px 22px rgba(217,119,6,0.12); }',
      '.g10-t2-grid { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:8px; margin-top:8px; }',
      '.g10-wbtn { display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:3px; padding:9px 7px; min-height:68px; border-radius:13px; border:2px solid #cbd5e1; border-bottom:4.5px solid #94a3b8; background:#fff; color:#0f172a; text-decoration:none; cursor:pointer; font-family:"Plus Jakarta Sans",sans-serif; font-weight:800; font-size:12.1px; line-height:1.25; transition:transform .12s, box-shadow .16s; box-sizing:border-box; }',
      '.g10-wbtn:hover { transform:translateY(-2px); box-shadow:0 8px 18px rgba(15,23,42,0.12); }',
      '.g10-wbtn:active { transform:translateY(1px); border-bottom-width:2px; }',
      '.g10-wbtn .g10-wico { font-size:21px; }',
      '.g10-wbtn .g10-wsub { font-family:"Lexend",sans-serif; font-size:10.5px; font-weight:500; opacity:0.86; }',
      '.g10-wbtn.w1 { background:linear-gradient(180deg,#eff6ff,#dbeafe); border-color:#60a5fa; border-bottom-color:#2563eb; color:#1e3a8a; }',
      '.g10-wbtn.w2 { background:linear-gradient(180deg,#fff7ed,#ffedd5); border-color:#fb923c; border-bottom-color:#ea580c; color:#9a3412; }',
      '.g10-wbtn.w3 { background:linear-gradient(180deg,#ecfdf5,#d1fae5); border-color:#34d399; border-bottom-color:#059669; color:#065f46; }',
      '.g10-wbtn.w4 { background:linear-gradient(180deg,#fefce8,#fef08a); border-color:#facc15; border-bottom-color:#ca8a04; color:#713f12; }',
      '.g10-wbtn.w5 { background:linear-gradient(180deg,#f5f3ff,#ede9fe); border-color:#a78bfa; border-bottom-color:#7c3aed; color:#4c1d95; }',
      '@media (max-width:920px) { .g10-t2-grid { grid-template-columns:repeat(3,minmax(0,1fr)); } }',
      '@media (max-width:560px) { .g10-t2-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } .g10-t2-grid .g10-wbtn:last-child { grid-column:1 / -1; min-height:58px; flex-direction:row; gap:8px; } }',
      /* Tier 3: Modern EdTech 3D 34-Provinces Selector + Separate Detail Exam Area */
      '#g10-tier3-wrap { margin:12px 0 12px; padding:14px 15px; border-radius:18px; background:linear-gradient(180deg,#f0f9ff 0%,#e0f2fe 45%,#f8fafc 100%); border:2.5px solid #0ea5e9; border-bottom:5.5px solid #0369a1; box-shadow:0 10px 26px rgba(14,165,233,0.16); color:#0f172a; }',
      '#g10-tier3-exam-area { margin:0 0 12px; padding:13px 14px; border-radius:16px; background:linear-gradient(180deg,#f8fafc 0%,#ffffff 100%); border:2.5px solid #38bdf8; border-bottom:5px solid #0284c7; box-shadow:0 8px 20px rgba(2,132,199,0.10); color:#0f172a; }',
      '.g10-t3-head { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:6px; margin-bottom:10px; }',
      '.g10-t3-title { font-family:"Plus Jakarta Sans",sans-serif; font-size:15.2px; font-weight:800; color:#0f172a; display:flex; align-items:center; gap:6px; }',
      '.g10-t3-sub { font-family:"Lexend",sans-serif; font-size:11.9px; color:#334155; margin-top:2px; }',
      '.g10-t3-badge { display:inline-flex; align-items:center; gap:4px; padding:4px 10px; border-radius:999px; background:linear-gradient(135deg,#0284c7,#0ea5e9); color:#fff; font-family:"Plus Jakarta Sans",sans-serif; font-size:11.2px; font-weight:700; box-shadow:0 3px 10px rgba(2,132,199,0.28); }',
      /* Row 1: Province Select + 6 Quick Pills */
      '.g10-t3-row { display:flex; flex-wrap:wrap; align-items:center; gap:7px; }',
      '.g10-t3-row + .g10-t3-row { margin-top:10px; padding-top:10px; border-top:1.5px dashed rgba(14,165,233,0.32); }',
      '.g10-t3-rowlabel { font-family:"Plus Jakarta Sans",sans-serif; font-size:11.2px; font-weight:800; text-transform:uppercase; letter-spacing:.03em; color:#0369a1; white-space:nowrap; margin-right:2px; }',
      '.g10-t3-rowlabel.is-set { color:#047857; }',
      '.g10-select-wrap { position:relative; display:inline-flex; align-items:center; width:245px; max-width:100%; flex:0 0 245px; }',
      '.g10-select-wrap::after { content:"▾"; position:absolute; right:9px; top:50%; transform:translateY(-50%); width:20px; height:20px; border-radius:50%; background:linear-gradient(135deg,#0284c7,#0ea5e9); color:#fff; font-size:11px; font-weight:800; display:flex; align-items:center; justify-content:center; pointer-events:none; box-shadow:0 2px 6px rgba(2,132,199,0.28); }',
      '#g6-roadmap-box #g10-prov-select { appearance:none; -webkit-appearance:none; width:100%; padding:7.5px 34px 7.5px 11px; border-radius:12px; border:2px solid #38bdf8; border-bottom:4px solid #0284c7; background:linear-gradient(180deg,#f0f9ff 0%,#e0f2fe 100%); color:#0f172a; font-family:"Plus Jakarta Sans",sans-serif !important; font-weight:700 !important; font-size:12.1px; cursor:pointer; outline:none; transition:border-color .15s, box-shadow .15s; text-overflow:ellipsis; }',
      '#g6-roadmap-box #g10-prov-select:hover, #g6-roadmap-box #g10-prov-select:focus { border-color:#0284c7; box-shadow:0 0 0 3px rgba(14,165,233,0.18); }',
      '.g10-p-pills { display:flex; flex-wrap:wrap; align-items:center; gap:5.5px; flex:1 1 540px; min-width:0; }',
      '#g6-roadmap-box .g10-pill { padding:6.5px 10px; border-radius:11px; border:2px solid #cbd5e1; border-bottom:4px solid #94a3b8; background:linear-gradient(180deg,#ffffff 0%,#f8fafc 100%); color:#1e293b; font-family:"Plus Jakarta Sans",sans-serif !important; font-weight:700 !important; font-size:11.6px; cursor:pointer; white-space:nowrap; transition:transform .12s, box-shadow .16s, background .16s; box-shadow:0 3px 8px rgba(15,23,42,0.06); }',
      '.g10-pill:hover { transform:translateY(-1.5px); border-color:#38bdf8; color:#0369a1; box-shadow:0 6px 14px rgba(14,165,233,0.18); }',
      '.g10-pill:active { transform:translateY(1px); border-bottom-width:2px; }',
      '#g6-roadmap-box .g10-pill.is-spec { border-color:#fcd34d; border-bottom-color:#f59e0b; background:linear-gradient(180deg,#fffbeb 0%,#fef3c7 100%); color:#92400e; }',
      '.g10-pill.is-active { background:linear-gradient(135deg,#0284c7 0%,#0ea5e9 100%) !important; border-color:#0284c7 !important; border-bottom:4px solid #0369a1 !important; color:#ffffff !important; box-shadow:0 6px 16px rgba(2,132,199,0.34) !important; }',
      '.g10-pill.is-spec.is-active { background:linear-gradient(135deg,#d97706 0%,#f59e0b 100%) !important; border-color:#d97706 !important; border-bottom:4px solid #b45309 !important; color:#ffffff !important; box-shadow:0 6px 16px rgba(217,119,6,0.38) !important; }',
      /* Row 2: Distinct Exam Set Buttons (Emerald Active / Pastel Indigo Idle) + Amber Shimmer Regen */
      '#g6-roadmap-box .g10-set-btn { padding:6.5px 11px; border-radius:11px; border:2px solid #c4b5fd; border-bottom:4px solid #8b5cf6; background:linear-gradient(180deg,#faf5ff 0%,#ede9fe 100%); color:#4c1d95; font-family:"Plus Jakarta Sans",sans-serif !important; font-weight:700 !important; font-size:11.8px; cursor:pointer; white-space:nowrap; transition:transform .12s, box-shadow .16s; box-shadow:0 3px 8px rgba(109,40,217,0.10); }',
      '.g10-set-btn:hover { transform:translateY(-1.5px); border-color:#7c3aed; box-shadow:0 6px 14px rgba(124,58,237,0.20); }',
      '.g10-set-btn:active { transform:translateY(1px); border-bottom-width:2px; }',
      '.g10-set-btn.is-active { background:linear-gradient(135deg,#10b981 0%,#059669 100%) !important; border-color:#059669 !important; border-bottom:4px solid #047857 !important; color:#ffffff !important; box-shadow:0 0 0 2.5px rgba(16,185,129,0.22), 0 6px 16px rgba(5,150,105,0.34) !important; }',
      '@keyframes g10ShimmerSweep { 0% { left:-75%; } 100% { left:125%; } }',
      '#g6-roadmap-box #g10-t3-regen-btn { position:relative; overflow:hidden; display:inline-flex; align-items:center; gap:6px; background:linear-gradient(135deg,#f97316 0%,#ea580c 100%); color:#ffffff; border:1.5px solid #fdba74; border-bottom:4px solid #c2410c; padding:7px 14px; border-radius:11px; font-family:"Plus Jakarta Sans",sans-serif !important; font-weight:800 !important; font-size:12px; text-shadow:none !important; cursor:pointer; white-space:nowrap; box-shadow:0 5px 14px rgba(234,88,12,0.32); transition:transform .12s; margin-left:auto; -webkit-font-smoothing:antialiased; }',
      '#g10-t3-regen-btn::after { content:""; position:absolute; top:0; left:-75%; width:45%; height:100%; background:linear-gradient(110deg,transparent 0%,rgba(255,255,255,0.52) 50%,transparent 100%); transform:skewX(-22deg); animation:g10ShimmerSweep 2.8s ease-in-out infinite; pointer-events:none; }',
      '#g10-t3-regen-btn:hover { transform:translateY(-1.5px); }',
      '#g10-t3-regen-btn:active { transform:translateY(1px); border-bottom-width:2px; }',
      '@media (max-width:640px) { .g10-select-wrap { width:100%; flex:1 1 100%; } .g10-p-pills { flex:1 1 100%; } .g10-t3-rowlabel { width:100%; } #g10-t3-regen-btn { margin-left:0; } }',
      /* Global Slate/Navy typography harmony inside Grade 10 panels */
      '#g6-roadmap-box h1, #g6-roadmap-box h2, #g6-roadmap-box h3, #g6-roadmap-box button { font-family:"Plus Jakarta Sans",sans-serif; }',
      '.g10-qcard { background:#fff; border:2px solid #bae6fd; border-left:4.5px solid #0ea5e9; border-bottom:3.5px solid #7dd3fc; border-radius:12px; padding:10px 12px; margin-bottom:8px; font-family:"Lexend",sans-serif; }',
      '.g10-qopts { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:6px; margin-top:7px; }',
      '@media (max-width:600px) { .g10-qopts { grid-template-columns:1fr; } }',
      '.g10-opt { text-align:left; padding:8px 10px; border-radius:9px; border:1.5px solid #cbd5e1; border-bottom:3px solid #94a3b8; background:#f8fafc; color:#0f172a; font-family:"Lexend",sans-serif; font-size:13px; font-weight:500; cursor:pointer; }',
      '.g10-opt.is-sel { background:#e0f2fe; border-color:#0284c7; color:#0369a1; font-weight:700; }',
      '.g10-opt.is-ok { background:#dcfce7 !important; border-color:#16a34a !important; color:#14532d !important; font-weight:700; }',
      '.g10-opt.is-bad { background:#fee2e2 !important; border-color:#dc2626 !important; color:#7f1d1d !important; }',
      /* Unit Sentence Patterns Block (Grades 6–9 Tab 1 Block 3) */
      '#g6-patterns-wrap { margin-top:16px; padding:13px; border-radius:16px; background:linear-gradient(180deg,#fffbeb 0%,#ffffff 100%); border:2.5px solid #fbbf24; border-bottom:5px solid #d97706; box-shadow:0 8px 22px rgba(217,119,6,0.12); }',
      '.g6-pat-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; margin-top:9px; }',
      '@media (max-width:700px) { .g6-pat-grid { grid-template-columns:1fr; } }',
      '.g6-pat-card { display:flex; justify-content:space-between; align-items:flex-start; gap:8px; padding:10px 12px; border-radius:12px; background:#ffffff; border:2px solid #fde68a; border-left:4.5px solid #f59e0b; border-bottom:3.5px solid #fcd34d; transition:transform .12s, box-shadow .16s; }',
      '.g6-pat-card:hover { transform:translateY(-2px); box-shadow:0 6px 16px rgba(245,158,11,0.18); }',
      '.g6-pat-formula { display:inline-block; background:#fef3c7; color:#92400e; border:1px solid #fbbf24; padding:2px 8px; border-radius:7px; font-family:"Plus Jakarta Sans",sans-serif; font-size:11.8px; font-weight:800; margin-bottom:4px; }',
      '.g6-pat-en { font-family:"Lexend",sans-serif; font-size:13.4px; font-weight:600; color:#0f172a; line-height:1.45; }',
      '.g6-pat-vi { font-family:"Lexend",sans-serif; font-size:12.2px; font-weight:400; color:#475569; margin-top:2px; }',
      /* Dark mode */
      'body.edtech-dark #g10-tier2-wrap, body.edtech-dark #g6-patterns-wrap { background:linear-gradient(180deg,#1e293b,#0f172a); border-color:#fbbf24; }',
      'body.edtech-dark #g10-tier3-wrap { background:linear-gradient(180deg,#1e293b,#0f172a); border-color:#38bdf8; color:#f1f5f9; }',
      'body.edtech-dark #g10-tier3-exam-area { background:linear-gradient(180deg,#1e293b,#0f172a); border-color:#38bdf8; color:#f1f5f9; }',
      'body.edtech-dark .g10-t3-title { color:#f8fafc; }',
      'body.edtech-dark .g10-t3-sub { color:#cbd5e1; }',
      'body.edtech-dark .g10-t3-rowlabel { color:#7dd3fc; }',
      'body.edtech-dark .g10-t3-rowlabel.is-set { color:#6ee7b7; }',
      'body.edtech-dark #g6-roadmap-box #g10-prov-select { background:#0f172a; color:#f1f5f9; border-color:#38bdf8; }',
      'body.edtech-dark .g10-qcard, body.edtech-dark .g6-pat-card { background:#1e293b; border-color:#38bdf8; color:#f1f5f9; }',
      'body.edtech-dark .g6-pat-card { border-color:#fbbf24; }',
      'body.edtech-dark .g6-pat-en { color:#f8fafc; }',
      'body.edtech-dark .g6-pat-vi { color:#cbd5e1; }',
      'body.edtech-dark #g6-roadmap-box .g10-pill { background:#1e293b; color:#e2e8f0; border-color:#475569; border-bottom-color:#334155; }',
      'body.edtech-dark #g6-roadmap-box .g10-pill.is-spec { background:#422006; color:#fde68a; border-color:#d97706; border-bottom-color:#b45309; }',
      'body.edtech-dark #g6-roadmap-box .g10-set-btn { background:#2e1065; color:#ddd6fe; border-color:#7c3aed; border-bottom-color:#5b21b6; }',
      'body.edtech-dark .g10-opt { background:#0f172a; color:#e2e8f0; border-color:#475569; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  // ==================== BLOCK 3: UNIT SENTENCE PATTERNS & COLLOCATIONS (GRADES 6–12) ====================
  window._renderUnitPatternsBlock = function(grade, nd) {
    injectV96Styles();
    var g = String(grade || window.curGMasterGrade || '6');
    if (!nd || !nd.id) return '';
    var giu = (typeof window.g6GetUnitGiuInfo === 'function') ? window.g6GetUnitGiuInfo(g, nd) : { url: 'grammar-in-use.html', title: '24 Chuyên Đề Ngữ Pháp' };
    var giuFooter =
      '<div style="margin-top:11px;padding-top:9px;border-top:1.5px dashed #fcd34d;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">' +
        '<a class="g6-grammar-link" href="' + esc(giu.url) + '" style="margin-top:0;">' +
          '<span>👉 Học chi tiết tại:</span>' +
          '<span style="background:#2563eb;color:#fff;padding:3px 9px;border-radius:8px;font-size:12.5px;">📘 Grammar in Use — ' + esc(giu.title) + '</span>' +
        '</a>' +
      '</div>';

    if (['6', '7', '8', '9'].indexOf(g) !== -1) {
      var db = window.UNIT_SENTENCE_PATTERNS || {};
      var gMap = db[g] || {};
      var list = gMap[nd.id];
      if (!Array.isArray(list) || !list.length) return '';
      return '<div id="g6-patterns-wrap">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;">' +
          '<strong style="font-family:\'Plus Jakarta Sans\',sans-serif;font-size:14.5px;color:#b45309;">💬 Mẫu Câu Cần Nhớ &amp; Giao Tiếp Của ' + esc(nd.short || nd.name) + '</strong>' +
          '<span style="background:#fef3c7;color:#92400e;border:1.5px solid #fbbf24;padding:2px 9px;border-radius:99px;font-size:11.8px;font-weight:800;">' + list.length + ' mẫu câu chuẩn SGK</span>' +
        '</div>' +
        '<div class="g6-pat-grid">' +
          list.map(function(p) {
            var safeEn = String(p[1] || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
            return '<div class="g6-pat-card">' +
              '<div style="min-width:0;flex:1;">' +
                '<span class="g6-pat-formula">' + esc(p[0]) + '</span>' +
                '<div class="g6-pat-en">' + esc(p[1]) + '</div>' +
                '<div class="g6-pat-vi">' + esc(p[2]) + '</div>' +
              '</div>' +
              '<button type="button" onclick="if(typeof window._sayG6===\'function\')window._sayG6(\'' + safeEn + '\')" style="background:#f59e0b;color:#fff;border:none;border-bottom:3px solid #b45309;padding:6px 10px;border-radius:9px;cursor:pointer;flex-shrink:0;" aria-label="Nghe mẫu câu">🔊</button>' +
            '</div>';
          }).join('') +
        '</div>' +
        giuFooter +
      '</div>';
    }

    if (['thpt10', 'thpt11', 'thpt12'].indexOf(g) !== -1) {
      var cards = [];
      var sents = (nd.speak && Array.isArray(nd.speak.sents)) ? nd.speak.sents : [];
      var sentsVi = (nd.speak && Array.isArray(nd.speak.sents_vi)) ? nd.speak.sents_vi : [];
      for (var i = 0; i < Math.min(6, sents.length); i++) {
        cards.push(['Mẫu câu trọng tâm #' + (i + 1), sents[i], sentsVi[i] || 'Mẫu câu học thuật trọng tâm của Unit.']);
      }
      var vocs = Array.isArray(nd.vocab) ? nd.vocab : [];
      var collAdded = 0;
      for (var j = 0; j < vocs.length && collAdded < 4; j++) {
        if (vocs[j][4]) {
          var rawC = String(vocs[j][4]);
          var enC = rawC.split('(')[0].trim();
          var viC = rawC.indexOf('(') !== -1 ? rawC.slice(rawC.indexOf('(') + 1).replace(/\)$/, '').trim() : vocs[j][2];
          cards.push(['Collocation • ' + vocs[j][0], enC, viC]);
          collAdded++;
        }
      }
      if (!cards.length) return '';
      return '<div id="g6-patterns-wrap">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;">' +
          '<strong style="font-family:\'Plus Jakarta Sans\',sans-serif;font-size:14.5px;color:#b45309;">💬 Mẫu Câu &amp; Collocation Cần Nhớ — ' + esc(nd.short || nd.name) + '</strong>' +
          '<span style="background:#fef3c7;color:#92400e;border:1.5px solid #fbbf24;padding:2px 9px;border-radius:99px;font-size:11.8px;font-weight:800;">' + cards.length + ' mẫu câu &amp; collocation học thuật</span>' +
        '</div>' +
        '<div class="g6-pat-grid">' +
          cards.map(function(p) {
            var safeEn = String(p[1] || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
            return '<div class="g6-pat-card">' +
              '<div style="min-width:0;flex:1;">' +
                '<span class="g6-pat-formula">' + esc(p[0]) + '</span>' +
                '<div class="g6-pat-en">' + esc(p[1]) + '</div>' +
                '<div class="g6-pat-vi">' + esc(p[2]) + '</div>' +
              '</div>' +
              '<button type="button" onclick="if(typeof window._sayG6===\'function\')window._sayG6(\'' + safeEn + '\')" style="background:#f59e0b;color:#fff;border:none;border-bottom:3px solid #b45309;padding:6px 10px;border-radius:9px;cursor:pointer;flex-shrink:0;" aria-label="Nghe mẫu câu">🔊</button>' +
            '</div>';
          }).join('') +
        '</div>' +
        giuFooter +
        '<div style="margin-top:8px;"><button type="button" onclick="if(typeof window.openFreeWritingModal===\'function\')window.openFreeWritingModal(\'' + esc(nd.name || '') + '\');" style="width:100%;padding:9px 12px;border-radius:11px;border:none;border-bottom:3.5px solid #4c1d95;background:linear-gradient(135deg,#7c3aed,#2563eb);color:#fff;font-family:\'Plus Jakarta Sans\',sans-serif;font-weight:800;font-size:12.8px;cursor:pointer;">✨ Phòng Tự Viết Đoạn Văn &amp; Chấm Văn Phong AI (LanguageTool + Nâng Band)</button></div>' +
      '</div>';
    }
    return '';
  };

  // ==================== TIER 2 & TIER 3 FOR GRADE 10 ("Ôn Thi Vào 10") ====================
  var p34Promise = null;
  window.g10T3State = {
    prov: 'regular',
    examIdx: 0,
    seed: 101,
    customExam: null,
    ans: {},
    graded: false,
    examActive: false
  };

  function loadScriptOnce(src) {
    return new Promise(function(resolve) {
      if (document.querySelector('script[data-lta-src="' + src + '"]')) { resolve(true); return; }
      var s = document.createElement('script');
      s.src = src;
      s.setAttribute('data-lta-src', src);
      s.onload = function() { resolve(true); };
      s.onerror = function() { resolve(false); };
      document.head.appendChild(s);
    });
  }

  function ensure34Data() {
    if (window.VAO10_PROVINCES && window.REGIONS_34_DATA) return Promise.resolve(true);
    if (p34Promise) return p34Promise;
    p34Promise = Promise.all([
      loadScriptOnce('data_vao10_full.js?v=96'),
      loadScriptOnce('data_34_tinh_10.js?v=96')
    ]).then(function() { return true; });
    return p34Promise;
  }

  function getActive34Exam() {
    var st = window.g10T3State;
    if (st.customExam) return st.customExam;
    var VP = window.VAO10_PROVINCES || {};
    if (VP[st.prov] && Array.isArray(VP[st.prov].exams) && VP[st.prov].exams[st.examIdx]) {
      return VP[st.prov].exams[st.examIdx];
    }
    if (typeof window.getExamForProvince === 'function') {
      try {
        var pe = window.getExamForProvince(st.prov, st.examIdx);
        if (pe) return pe;
      } catch (e) {}
    }
    if (VP.regular && VP.regular.exams && VP.regular.exams[0]) return VP.regular.exams[0];
    return null;
  }

  function shuffleArr(arr, seed) {
    var a = arr.slice();
    var s = seed || 1;
    function rnd() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  window._g10ShowTopicContent = function() {
    window.g10T3State.examActive = false;
    var examArea = document.getElementById('g10-tier3-exam-area');
    var stageBody = document.getElementById('g6-stage-body');
    if (examArea) examArea.style.display = 'none';
    if (stageBody) stageBody.style.display = '';
  };

  window.g10CloseProvExam = function() {
    window._g10ShowTopicContent();
    var sb = document.getElementById('g6-stage-body');
    if (sb && sb.scrollIntoView) sb.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  window.g10SelectProvince = function(provKey, scrollToT3) {
    window.g10T3State.prov = provKey || 'regular';
    window.g10T3State.examIdx = 0;
    window.g10T3State.customExam = null;
    window.g10T3State.ans = {};
    window.g10T3State.graded = false;
    window.g10T3State.examActive = true;
    window.renderG10Tier3();
    if (scrollToT3) {
      setTimeout(function() {
        var el = document.getElementById('g10-tier3-exam-area') || document.getElementById('g10-tier3-wrap');
        if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  };

  window.g10SelectProvExam = function(idx) {
    window.g10T3State.examIdx = Number(idx) || 0;
    window.g10T3State.customExam = null;
    window.g10T3State.ans = {};
    window.g10T3State.graded = false;
    window.g10T3State.examActive = true;
    window.renderG10Tier3();
  };

  window.g10RegenInfiniteExam = function() {
    var st = window.g10T3State;
    st.seed = (st.seed || 101) + 1;
    st.ans = {};
    st.graded = false;
    st.examActive = true;
    var baseEx = getActive34Exam();
    if (baseEx && Array.isArray(baseEx.questions) && baseEx.questions.length) {
      var shufQs = baseEx.questions.map(function(q, qi) {
        if (!Array.isArray(q.opts) || q.opts.length !== 4) return Object.assign({}, q);
        var cleanOpts = q.opts.map(function(o, oi) {
          return { txt: String(o || '').replace(/^[A-D]\.\s*/, ''), isAns: oi === q.ans };
        });
        var mixed = shuffleArr(cleanOpts, st.seed * 31 + qi * 7);
        var newAns = 0;
        var outOpts = mixed.map(function(m, mi) {
          if (m.isAns) newAns = mi;
          return ['A', 'B', 'C', 'D'][mi] + '. ' + m.txt;
        });
        return Object.assign({}, q, { opts: outOpts, ans: newAns });
      });
      st.customExam = Object.assign({}, baseEx, {
        label: 'Mã Vô Hạn #' + st.seed,
        title: String(baseEx.title || 'Đề Thực Chiến Vào 10').replace(/\(Mã.*?\)/, '') + ' • Mã Trộn #' + st.seed,
        questions: shufQs
      });
    } else if (typeof window.buildInfiniteGrade10Exam === 'function') {
      var inf = window.buildInfiniteGrade10Exam(st.seed, 10);
      st.customExam = {
        label: 'Mã Vô Hạn #' + st.seed,
        title: inf.title,
        duration: 60,
        passages: {},
        questions: inf.questions
      };
    }
    window.renderG10Tier3();
  };

  window.g10T3Pick = function(qi, oi) {
    if (window.g10T3State.graded) return;
    window.g10T3State.ans[qi] = oi;
    var row = document.getElementById('g10-t3-q-' + qi);
    if (row) {
      row.querySelectorAll('.g10-opt').forEach(function(b, k) {
        b.classList.toggle('is-sel', k === oi);
      });
    }
    var cnt = Object.keys(window.g10T3State.ans).length;
    var pEl = document.getElementById('g10-t3-prog');
    var ex = getActive34Exam();
    if (pEl && ex && ex.questions) pEl.textContent = '📊 Đã làm ' + cnt + '/' + ex.questions.length + ' câu';
  };

  window.g10T3Grade = function() {
    var ex = getActive34Exam();
    if (!ex || !Array.isArray(ex.questions)) return;
    window.g10T3State.graded = true;
    var ok = 0;
    ex.questions.forEach(function(q, qi) {
      var picked = window.g10T3State.ans[qi];
      if (picked === q.ans) ok++;
      var row = document.getElementById('g10-t3-q-' + qi);
      if (row) {
        row.querySelectorAll('.g10-opt').forEach(function(b, k) {
          b.classList.remove('is-sel');
          if (k === q.ans) b.classList.add('is-ok');
          else if (picked === k) b.classList.add('is-bad');
        });
        var e = row.querySelector('.g10-exp');
        if (e) e.style.display = 'block';
      }
    });
    var sc10 = ((ok / Math.max(1, ex.questions.length)) * 10).toFixed(2);
    var res = document.getElementById('g10-t3-res');
    if (res) res.innerHTML = '🎯 Kết quả: <b>' + sc10 + '/10</b> (' + ok + '/' + ex.questions.length + ' câu đúng)!';
  };

  window.g10PlayAudio = function(which, rate) {
    var ex = getActive34Exam();
    var script = ex ? (which === 2 ? ex.audio2 : ex.audio1) : '';
    if (!script) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(script);
      u.lang = 'en-US';
      u.rate = rate || 0.92;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  };

  window.renderG10Tier3 = function() {
    var wrap = document.getElementById('g10-tier3-wrap');
    var examArea = document.getElementById('g10-tier3-exam-area');
    var stageBody = document.getElementById('g6-stage-body');
    if (!wrap) return;
    if (!window.VAO10_PROVINCES && !window.REGIONS_34_DATA) {
      wrap.innerHTML = '<div style="padding:12px;text-align:center;font-weight:800;color:#0369a1;">⏳ Đang tải kho Đề Chuẩn 34 Tỉnh / Thành Phố (2026)...</div>';
      if (examArea) examArea.style.display = 'none';
      if (stageBody && String(window.curGMasterGrade) === '10') stageBody.style.display = '';
      ensure34Data().then(function() { window.renderG10Tier3(); });
      return;
    }
    var st = window.g10T3State;
    var quickProvs = [
      ['regular', '📘 Hệ Thường', false],
      ['specialized', '🏆 Chuyên Anh', true],
      ['haiphong', '⚓ Sở Hải Phòng', false],
      ['hanoi', '🏛️ Sở Hà Nội', false],
      ['hcm', '🏙️ Sở TP.HCM', false],
      ['bacninh', '🏯 Sở Bắc Ninh', false]
    ];
    var regions = Array.isArray(window.REGIONS_34_DATA) ? window.REGIONS_34_DATA : [];
    var selOpts = regions.map(function(reg) {
      return '<optgroup label="' + esc(reg[0]) + '">' +
        (reg[1] || []).map(function(pr) {
          return '<option value="' + esc(pr[0]) + '"' + (st.prov === pr[0] ? ' selected' : '') + '>' + esc(pr[1]) + '</option>';
        }).join('') + '</optgroup>';
    }).join('');

    var ex = getActive34Exam();
    var exBtns = ['🔥 Chuẩn 2026', 'Luyện Tập 1', 'Luyện Tập 2', 'Luyện Tập 3', 'Luyện Tập 4'].map(function(lbl, idx) {
      var active = (!st.customExam && st.examIdx === idx);
      return '<button type="button" class="g10-set-btn' + (active ? ' is-active' : '') + '" data-exam-idx="' + idx + '" onclick="window.g10SelectProvExam(' + idx + ')">' + lbl + '</button>';
    }).join('');

    wrap.innerHTML =
      '<div class="g10-t3-head">' +
        '<div>' +
          '<div class="g10-t3-title">🏛️ Tầng 3: Đề Chuẩn 34 Tỉnh / Thành Phố (2026)</div>' +
          '<div class="g10-t3-sub">Chọn Sở GD&amp;ĐT ở Hàng 1 và Bộ Đề ở Hàng 2 — đề 40 câu / 60 phút mở ngay phía dưới</div>' +
        '</div>' +
        '<span class="g10-t3-badge">⚡ 34 Sở GD&amp;ĐT • 40 Câu</span>' +
      '</div>' +
      '<div class="g10-t3-row">' +
        '<div class="g10-select-wrap">' +
          '<select id="g10-prov-select" aria-label="Chọn nhanh 34 Sở GD&ĐT" onchange="window.g10SelectProvince(this.value,true)">' + selOpts + '</select>' +
        '</div>' +
        '<div class="g10-p-pills">' +
          quickProvs.map(function(qp) {
            var isAct = (st.prov === qp[0]);
            var cls = 'g10-pill' + (qp[2] ? ' is-spec' : '') + (isAct ? ' is-active' : '');
            return '<button type="button" class="' + cls + '" data-prov="' + qp[0] + '" onclick="window.g10SelectProvince(\'' + qp[0] + '\',true)">' + qp[1] + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div class="g10-t3-row">' +
        '<span class="g10-t3-rowlabel is-set">📋 Bộ đề:</span>' +
        exBtns +
        '<button type="button" id="g10-t3-regen-btn" onclick="window.g10RegenInfiniteExam()"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg><span>Tạo Mã Đề Mới Vô Hạn</span></button>' +
      '</div>';

    if (!examArea) return;
    if (!st.examActive || !ex || !Array.isArray(ex.questions)) {
      examArea.style.display = 'none';
      examArea.innerHTML = '';
      if (stageBody && String(window.curGMasterGrade) === '10') stageBody.style.display = '';
      return;
    }

    var audioBar = '';
    if (ex.audio1) {
      audioBar += '<div style="background:#f0f9ff;border:1.5px solid #7dd3fc;border-radius:11px;padding:8px 10px;margin:8px 0;display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
        '<b style="color:#0369a1;font-size:12.5px;">🎧 Audio 1:</b>' +
        '<button type="button" onclick="window.g10PlayAudio(1,0.92)" style="background:#0ea5e9;color:#fff;border:none;border-bottom:3px solid #0284c7;padding:5px 10px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">▶️ Nghe</button>' +
        '<button type="button" onclick="window.g10PlayAudio(1,0.75)" style="background:#0f766e;color:#fff;border:none;border-bottom:3px solid #115e59;padding:5px 10px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">🐢 Chậm 0.75x</button>' +
        '<button type="button" onclick="try{window.speechSynthesis.cancel()}catch(e){}" style="background:#ef4444;color:#fff;border:none;border-bottom:3px solid #b91c1c;padding:5px 10px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">⏹️ Dừng</button>' +
        (ex.audio2 ? ('<span style="margin-left:8px;color:#5b21b6;font-weight:800;font-size:12.5px;">🎧 Audio 2:</span>' +
          '<button type="button" onclick="window.g10PlayAudio(2,0.92)" style="background:#8b5cf6;color:#fff;border:none;border-bottom:3px solid #6d28d9;padding:5px 10px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">▶️ Nghe 2</button>') : '') +
      '</div>';
    }
    var lastPart = '';
    var qsHtml = ex.questions.slice(0, 40).map(function(q, qi) {
      var partHead = '';
      if (q.part && q.part !== lastPart) {
        lastPart = q.part;
        partHead = '<div style="margin:10px 0 6px;padding:6px 11px;border-radius:9px;background:linear-gradient(90deg,#0f172a,#1e3a8a);color:#fff;font-family:\'Plus Jakarta Sans\',sans-serif;font-size:12.5px;font-weight:800;">' + esc(q.part) + '</div>';
      }
      var pText = (q.passage && ex.passages && ex.passages[q.passage]) ? ex.passages[q.passage] : '';
      var pBox = pText ? '<div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-left:4px solid #0284c7;border-radius:8px;padding:8px 10px;font-size:12.8px;line-height:1.55;margin-bottom:6px;white-space:pre-line;">' + esc(pText) + '</div>' : '';
      return partHead + pBox +
        '<div class="g10-qcard" id="g10-t3-q-' + qi + '">' +
          '<div style="font-size:13.3px;font-weight:700;line-height:1.45;">' + (q.q || '') + '</div>' +
          '<div class="g10-qopts">' + (q.opts || []).map(function(o, oi) {
            var cls = 'g10-opt' + (st.ans[qi] === oi ? ' is-sel' : '');
            return '<button type="button" class="' + cls + '" onclick="window.g10T3Pick(' + qi + ',' + oi + ')">' + o + '</button>';
          }).join('') + '</div>' +
          '<div class="g10-exp" style="display:none;margin-top:6px;padding:6px 9px;background:#f0fdf4;border-left:3px solid #16a34a;border-radius:7px;font-size:12px;color:#14532d;font-weight:600;">💡 ' + esc(q.exp || '') + '</div>' +
        '</div>';
    }).join('');

    examArea.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;padding:8px 11px;border-radius:10px;background:#dcfce7;border:1.5px solid #86efac;">' +
        '<strong style="color:#14532d;font-size:13.2px;">📝 ' + esc(ex.title || ex.label) + '</strong>' +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">' +
          '<span id="g10-t3-prog" style="font-size:12px;font-weight:800;color:#0369a1;">📊 Đã làm ' + Object.keys(st.ans).length + '/' + ex.questions.length + ' câu</span>' +
          '<button type="button" onclick="window.g10CloseProvExam()" style="background:#fff;color:#0f172a;border:1.5px solid #94a3b8;border-bottom:3px solid #64748b;padding:4px 10px;border-radius:8px;font-size:11.8px;font-weight:800;cursor:pointer;">↩️ Quay lại bài Chuyên đề</button>' +
        '</div>' +
      '</div>' +
      audioBar +
      '<div style="margin-top:8px;">' + qsHtml + '</div>' +
      '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:10px;">' +
        '<button type="button" id="g10-t3-grade-btn" onclick="window.g10T3Grade()" style="background:#22c55e;color:#fff;border:none;border-bottom:4px solid #15803d;padding:9px 18px;border-radius:11px;font-weight:800;font-size:13.5px;cursor:pointer;">✅ Nộp Bài &amp; Chấm Điểm Đề Tỉnh</button>' +
        '<div id="g10-t3-res" style="font-size:14px;color:#15803d;font-weight:800;"></div>' +
      '</div>';

    examArea.style.display = 'block';
    if (stageBody) stageBody.style.display = 'none';
  };

  window._syncG10ThreeTiers = function() {
    injectV96Styles();
    var host = document.getElementById('g6-roadmap-box');
    var stageBody = document.getElementById('g6-stage-body');
    var cardBox = stageBody ? stageBody.parentNode : host;
    var strip = document.getElementById('g6-road-strip');
    var titleEl = document.getElementById('g6-master-title');
    var isG10 = (String(window.curGMasterGrade) === '10');
    if (strip) strip.classList.toggle('is-g10-grid', isG10 || String(window.curGMasterGrade) === 'daihoc');
    if (isG10 && titleEl) {
      titleEl.innerHTML = '🎓 Ôn Thi Vào 10 — Tầng 1: 10 Chuyên Đề Cốt Lõi';
    }
    var t2 = document.getElementById('g10-tier2-wrap');
    var t3 = document.getElementById('g10-tier3-wrap');
    var examArea = document.getElementById('g10-tier3-exam-area');
    if (!isG10) {
      if (t2) t2.style.display = 'none';
      if (t3) t3.style.display = 'none';
      if (examArea) examArea.style.display = 'none';
      if (stageBody) stageBody.style.display = '';
      window.g10T3State.examActive = false;
      return;
    }
    if (!cardBox) return;
    if (!t2) {
      t2 = document.createElement('section');
      t2.id = 'g10-tier2-wrap';
      t2.innerHTML =
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;">' +
          '<strong style="font-family:\'Plus Jakarta Sans\',sans-serif;font-size:14.8px;color:#b45309;">🔥 Tầng 2: Vũ Khí Chuyên Sâu Vào 10 (5 Chuyên Đề Ăn Điểm Cao)</strong>' +
          '<span style="font-size:11.3px;font-weight:800;color:#92400e;">Bấm mở trực tiếp • Không ẩn trong menu</span>' +
        '</div>' +
        '<div class="g10-t2-grid">' +
          '<a class="g10-wbtn w1" href="trong-am-thcs.html"><span class="g10-wico">🎯</span><span>Luyện Trọng Âm</span><span class="g10-wsub">Quy tắc &amp; trắc nghiệm</span></a>' +
          '<a class="g10-wbtn w2" href="doc-hieu-2026.html?mode=signs"><span class="g10-wico">🚦</span><span>Biển Báo &amp; Thông Báo (2026)</span><span class="g10-wsub">12 câu chuẩn dạng mới</span></a>' +
          '<a class="g10-wbtn w3" href="doc-hieu-2026.html?mode=read"><span class="g10-wico">📖</span><span>Đọc Hiểu Chuyên Sâu (2026)</span><span class="g10-wsub">Mở thẳng 3 bài đọc</span></a>' +
          '<button type="button" class="g10-wbtn w4" onclick="window.g10SelectProvince(\'specialized\',true)"><span class="g10-wico">🏆</span><span>Chinh Phục Đề Chuyên Anh</span><span class="g10-wsub">Đề nâng cao 40 câu</span></button>' +
          '<a class="g10-wbtn w5" href="meo-thi-10.html"><span class="g10-wico">⚡</span><span>Mẹo Thi 10 &amp; Nghe Chép</span><span class="g10-wsub">Chiến thuật &amp; truyện song ngữ</span></a>' +
        '</div>';
    }
    if (!t3) {
      t3 = document.createElement('section');
      t3.id = 'g10-tier3-wrap';
    }
    if (!examArea) {
      examArea = document.createElement('section');
      examArea.id = 'g10-tier3-exam-area';
    }
    // Mount in strict top-to-bottom order ABOVE #g6-stage-body:
    // Tier 1 (title + 10 topics + 4 tabs) -> Tier 2 -> Tier 3 -> Detail Area (examArea OR stageBody)
    if (stageBody && stageBody.parentNode === cardBox) {
      cardBox.insertBefore(t2, stageBody);
      cardBox.insertBefore(t3, stageBody);
      cardBox.insertBefore(examArea, stageBody);
    } else {
      cardBox.appendChild(t2);
      cardBox.appendChild(t3);
      cardBox.appendChild(examArea);
    }
    t2.style.display = 'block';
    t3.style.display = 'block';
    window.renderG10Tier3();
  };

  function boot() {
    injectV96Styles();
    window._syncG10ThreeTiers();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 600);
})();
