// ============================================================================
// thpt_3tier_exam.js (v103)
// 3-Tier Seamless Architecture for "🎯 Luyện Thi Tốt Nghiệp THPT" (GDPT 2018):
//   - Tier 1: 10 Core Topics (2x5 grid inside #g6-road-strip)
//   - Tier 2: 5 Prominent 3D "Vũ Khí Phân Hóa Điểm 9–10" Buttons
//             (Announcement/Leaflet, Arrangement a-e, Sentence Insertion,
//              Deep Reading 8-10 Qs, C1 Vocab & Collocation Traps)
//   - Tier 3: National Mock Exam Arena (10 Đề Minh Họa Bộ GD&ĐT + 7 Sở GD&ĐT /
//             Trường Chuyên + Infinite 40-Q / 50-min GDPT 2018 Generator)
// ============================================================================
(function() {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function seededRng(seed) {
    var s = Number(seed) || 2026;
    return function() {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
  }

  function seededShuffle(arr, rng) {
    var a = (arr || []).slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  var DH_SOURCES = [
    { id: 'bogd', label: '🏛️ 10 Đề Minh Họa Bộ GD&ĐT', short: '🏛️ Bộ GD&ĐT (10 Đề)', count: 10, seedBase: 1000, isSpec: false },
    { id: 'haiphong', label: '🌊 Sở GD&ĐT Hải Phòng', short: '🌊 Sở Hải Phòng', count: 4, seedBase: 2100, isSpec: false },
    { id: 'hanoi', label: '🏛️ Sở GD&ĐT Hà Nội', short: '🏛️ Sở Hà Nội', count: 4, seedBase: 2200, isSpec: false },
    { id: 'nghean', label: '🔥 Sở GD&ĐT Nghệ An', short: '🔥 Sở Nghệ An', count: 4, seedBase: 2300, isSpec: false },
    { id: 'thanhhoa', label: '⭐ Sở GD&ĐT Thanh Hóa', short: '⭐ Sở Thanh Hóa', count: 4, seedBase: 2400, isSpec: false },
    { id: 'pbc', label: '🏆 Chuyên Phan Bội Châu', short: '🏆 Chuyên PBC', count: 4, seedBase: 3100, isSpec: true },
    { id: 'khtn', label: '👑 Chuyên KHTN (ĐHQG HN)', short: '👑 Chuyên KHTN', count: 4, seedBase: 3200, isSpec: true },
    { id: 'lhp', label: '🎓 Chuyên Lê Hồng Phong / Ams', short: '🎓 Chuyên LHP / Ams', count: 4, seedBase: 3300, isSpec: true }
  ];

  var DH_WEAPONS = [
    { id: 'leaflet', cls: 'w1', ico: '📢', title: 'Điền Thông Báo / Tờ Rơi', sub: 'Announcement & Leaflet Cloze' },
    { id: 'order', cls: 'w2', ico: '🧩', title: 'Sắp Xếp Đoạn Văn (a–e)', sub: 'Hội thoại • Lá thư • Đoạn văn' },
    { id: 'cohesion', cls: 'w3', ico: '🔗', title: 'Điền Câu Vào Đoạn Văn', sub: 'Sentence Insertion & Cohesion' },
    { id: 'reading', cls: 'w4', ico: '📖', title: 'Đọc Hiểu Chuyên Sâu', sub: '8–10 Câu • Inference & Quy chiếu' },
    { id: 'c1traps', cls: 'w5', ico: '🧠', title: 'Bẫy Từ Vựng C1 & Colloc', sub: 'Phân hóa điểm 9–10 THPT' }
  ];

  window.dhT3State = {
    source: 'bogd',
    examIdx: 0,
    seed: 101,
    activeMode: '', // '' | 'weapon' | 'exam'
    weaponId: '',
    curExam: null,
    ans: {},
    graded: false,
    secLeft: 3000,
    timerId: null
  };

  function stopDhTimer() {
    if (window.dhT3State.timerId) {
      clearInterval(window.dhT3State.timerId);
      window.dhT3State.timerId = null;
    }
  }

  function fmtTime(sec) {
    sec = Math.max(0, sec | 0);
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
  }

  function startDhTimer(totalSec) {
    stopDhTimer();
    window.dhT3State.secLeft = totalSec || 3000;
    window.dhT3State.timerId = setInterval(function() {
      if (!window.dhT3State.activeMode || window.dhT3State.graded) { stopDhTimer(); return; }
      window.dhT3State.secLeft--;
      var el = document.getElementById('dh-t3-timer');
      if (el) {
        el.textContent = '⏱️ ' + fmtTime(window.dhT3State.secLeft);
        if (window.dhT3State.secLeft <= 300) el.style.color = '#dc2626';
      }
      if (window.dhT3State.secLeft <= 0) {
        stopDhTimer();
        window.dhT3Grade();
      }
    }, 1000);
  }

  function injectDh3TierStyles() {
    if (document.getElementById('lta-dh-3tier-css')) return;
    var st = document.createElement('style');
    st.id = 'lta-dh-3tier-css';
    st.textContent = [
      '#dh-tier2-wrap { margin:12px 0 0; padding:12px 13px; border-radius:16px; background:linear-gradient(180deg,#fff1f2 0%,#ffffff 100%); border:2.5px solid #fb7185; border-bottom:5px solid #e11d48; box-shadow:0 8px 22px rgba(225,29,72,0.12); }',
      '#dh-tier3-wrap { margin:12px 0 12px; padding:14px 15px; border-radius:18px; background:linear-gradient(180deg,#eef2ff 0%,#e0e7ff 45%,#f8fafc 100%); border:2.5px solid #6366f1; border-bottom:5.5px solid #4338ca; box-shadow:0 10px 26px rgba(79,70,229,0.15); color:#0f172a; }',
      '#dh-tier3-exam-area { margin:0 0 12px; padding:14px; border-radius:16px; background:linear-gradient(180deg,#f8fafc 0%,#ffffff 100%); border:2.5px solid #38bdf8; border-bottom:5px solid #0284c7; box-shadow:0 8px 20px rgba(2,132,199,0.12); color:#0f172a; }',
      '#dh-t3-regen-btn { position:relative; overflow:hidden; display:inline-flex; align-items:center; gap:6px; background:linear-gradient(135deg,#f97316 0%,#ea580c 100%); color:#ffffff; border:1.5px solid #fdba74; border-bottom:4px solid #c2410c; padding:7px 14px; border-radius:11px; font-family:"Plus Jakarta Sans",sans-serif !important; font-weight:800 !important; font-size:12px; cursor:pointer; white-space:nowrap; box-shadow:0 5px 14px rgba(234,88,12,0.32); margin-left:auto; }',
      '#dh-t3-regen-btn svg { flex-shrink:0; display:block; }',
      '#dh-tier2-wrap .g10-wbtn.is-active { box-shadow:0 0 0 3px rgba(225,29,72,0.28), 0 8px 18px rgba(15,23,42,0.16); transform:translateY(-2px); }',
      'body.edtech-dark #dh-tier2-wrap { background:linear-gradient(180deg,#3b0a1a,#0f172a); border-color:#fb7185; }',
      'body.edtech-dark #dh-tier3-wrap { background:linear-gradient(180deg,#1e1b4b,#0f172a); border-color:#818cf8; color:#f1f5f9; }',
      'body.edtech-dark #dh-tier3-exam-area { background:linear-gradient(180deg,#1e293b,#0f172a); border-color:#38bdf8; color:#f1f5f9; }',
      '@media (max-width:640px) { #dh-t3-regen-btn { margin-left:0; } }'
    ].join('\n');
    document.head.appendChild(st);
  }

  // Build 40-Q / 50-min GDPT 2018 Exam for any Source (Bộ GD&ĐT 01-10 or Provincial/Specialized School)
  function buildSourceExam(sourceId, examIdx, customSeed) {
    var bank = Array.isArray(window.DAIHOC_EXAMS_10) ? window.DAIHOC_EXAMS_10 : [];
    if (!bank.length) return null;
    var srcMeta = DH_SOURCES.find(function(s) { return s.id === sourceId; }) || DH_SOURCES[0];

    // Official 10 Bộ GD&ĐT Mock Exams (direct curated 40Q exams!)
    if (sourceId === 'bogd' && !customSeed && bank[examIdx]) {
      var ex = bank[examIdx];
      var num = (examIdx < 9 ? '0' : '') + (examIdx + 1);
      return {
        title: 'Đề Minh Họa Bộ GD&ĐT Số ' + num + '/10 (40 Câu / 50 Phút • Chuẩn GDPT 2018)',
        durationSec: 3000,
        questions: (ex.questions || []).map(function(q) { return Object.assign({}, q, { opts: (q.opts || []).slice() }); })
      };
    }

    // Provincial / Specialized School / Infinite Exam: assemble authentic 40Q/50m GDPT 2018 matrix
    var seed = customSeed || (srcMeta.seedBase + examIdx * 37 + 17);
    var rng = seededRng(seed);
    var idxs = seededShuffle(bank.map(function(_, i) { return i; }), rng);

    var p1 = (bank[idxs[0 % idxs.length]].questions || []).filter(function(q) { return q.sec === 'dh_listening'; }).slice(0, 5);
    var p2 = (bank[idxs[1 % idxs.length]].questions || []).filter(function(q) { return q.sec === 'dh_cloze'; }).slice(0, 6);
    var allOrd = [];
    bank.forEach(function(e) { (e.questions || []).forEach(function(q) { if (q.sec === 'dh_order') allOrd.push(q); }); });
    var p3 = seededShuffle(allOrd, rng).slice(0, 5);
    var p4 = (bank[idxs[2 % idxs.length]].questions || []).filter(function(q) { return q.sec === 'dh_cohesion'; }).slice(0, 6);
    var p5a = (bank[idxs[3 % idxs.length]].questions || []).filter(function(q) { return q.sec === 'dh_reading_1'; }).slice(0, 8);
    var p5b = (bank[idxs[4 % idxs.length]].questions || []).filter(function(q) { return q.sec === 'dh_reading_2'; }).slice(0, 10);

    var all40 = p1.concat(p2).concat(p3).concat(p4).concat(p5a).concat(p5b).map(function(q) {
      return Object.assign({}, q, { opts: (q.opts || []).slice() });
    });
    var codeLbl = customSeed ? ('Mã Tự Sinh #' + customSeed) : ('Đề Số 0' + (examIdx + 1));
    return {
      title: srcMeta.label + ' — ' + codeLbl + ' (40 Câu / 50 Phút • GDPT 2018)',
      durationSec: 3000,
      questions: all40
    };
  }

  // Build Specialized Tier 2 Weapon Drill (9-10pt differentiation)
  function buildWeaponDrill(weaponId, seed) {
    var bank = Array.isArray(window.DAIHOC_EXAMS_10) ? window.DAIHOC_EXAMS_10 : [];
    var rng = seededRng(seed || Date.now() % 9999);
    var idxs = seededShuffle(bank.map(function(_, i) { return i; }), rng);
    var qs = [];
    var title = '';
    var dur = 1200;

    if (weaponId === 'leaflet') {
      title = '📢 Vũ Khí #1: Điền Thông Báo / Tờ Rơi (Announcement & Leaflet Cloze • 12 Câu)';
      var b1 = (bank[idxs[0 % idxs.length]]?.questions || []).filter(function(q) { return q.sec === 'dh_cloze'; }).slice(0, 6);
      var b2 = (bank[idxs[1 % idxs.length]]?.questions || []).filter(function(q) { return q.sec === 'dh_cloze'; }).slice(0, 6);
      qs = b1.concat(b2);
      dur = 900;
    } else if (weaponId === 'order') {
      title = '🧩 Vũ Khí #2: Sắp Xếp Hội Thoại / Lá Thư / Đoạn Văn (a–b–c–d–e • 10 Câu)';
      var allO = [];
      bank.forEach(function(e) { (e.questions || []).forEach(function(q) { if (q.sec === 'dh_order') allO.push(q); }); });
      qs = seededShuffle(allO, rng).slice(0, 10);
      dur = 900;
    } else if (weaponId === 'cohesion') {
      title = '🔗 Vũ Khí #3: Điền Cụm Từ / Mệnh Đề Vào Đoạn Văn (Sentence Insertion & Cohesion • 12 Câu)';
      var c1 = (bank[idxs[0 % idxs.length]]?.questions || []).filter(function(q) { return q.sec === 'dh_cohesion'; }).slice(0, 6);
      var c2 = (bank[idxs[1 % idxs.length]]?.questions || []).filter(function(q) { return q.sec === 'dh_cohesion'; }).slice(0, 6);
      qs = c1.concat(c2);
      dur = 1200;
    } else if (weaponId === 'reading') {
      title = '📖 Vũ Khí #4: Đọc Hiểu Chuyên Sâu 8–10 Câu (Inference • Paraphrase • Quy Chiếu • 18 Câu)';
      var r1 = (bank[idxs[0 % idxs.length]]?.questions || []).filter(function(q) { return q.sec === 'dh_reading_1'; }).slice(0, 8);
      var r2 = (bank[idxs[1 % idxs.length]]?.questions || []).filter(function(q) { return q.sec === 'dh_reading_2'; }).slice(0, 10);
      qs = r1.concat(r2);
      dur = 1500;
    } else {
      title = '🧠 Vũ Khí #5: Bẫy Từ Vựng C1 & Collocations (Phân Hóa Điểm 9–10 • 20 Câu)';
      var traps = Array.isArray(window.DAIHOC_C1_TRAPS) ? window.DAIHOC_C1_TRAPS : [];
      qs = seededShuffle(traps, rng).slice(0, 20);
      dur = 1200;
    }
    return {
      title: title,
      durationSec: dur,
      questions: qs.map(function(q) { return Object.assign({}, q, { opts: (q.opts || []).slice() }); })
    };
  }

  window.dhOpenWeapon = function(weaponId) {
    window.dhT3State.activeMode = 'weapon';
    window.dhT3State.weaponId = weaponId;
    window.dhT3State.seed = (window.dhT3State.seed || 101) + 7;
    window.dhT3State.curExam = buildWeaponDrill(weaponId, window.dhT3State.seed);
    window.dhT3State.ans = {};
    window.dhT3State.graded = false;
    window.dhT3State.secLeft = window.dhT3State.curExam.durationSec || 1200;
    window._renderDhTier2And3();
    startDhTimer(window.dhT3State.secLeft);
    var area = document.getElementById('dh-tier3-exam-area');
    if (area && area.scrollIntoView) area.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  window.dhSelectSource = function(srcId) {
    window.dhT3State.source = srcId;
    window.dhT3State.examIdx = 0;
    window.dhT3State.activeMode = 'exam';
    window.dhT3State.weaponId = '';
    window.dhT3State.curExam = buildSourceExam(srcId, 0, 0);
    window.dhT3State.ans = {};
    window.dhT3State.graded = false;
    window.dhT3State.secLeft = 3000;
    window._renderDhTier2And3();
    startDhTimer(3000);
  };

  window.dhSelectExamIdx = function(idx) {
    window.dhT3State.examIdx = idx;
    window.dhT3State.activeMode = 'exam';
    window.dhT3State.weaponId = '';
    window.dhT3State.curExam = buildSourceExam(window.dhT3State.source, idx, 0);
    window.dhT3State.ans = {};
    window.dhT3State.graded = false;
    window.dhT3State.secLeft = 3000;
    window._renderDhTier2And3();
    startDhTimer(3000);
  };

  window.dhRegenInfiniteExam = function() {
    window.dhT3State.seed = (window.dhT3State.seed || 101) + 1;
    window.dhT3State.activeMode = 'exam';
    window.dhT3State.weaponId = '';
    window.dhT3State.curExam = buildSourceExam(window.dhT3State.source, window.dhT3State.examIdx, window.dhT3State.seed);
    window.dhT3State.ans = {};
    window.dhT3State.graded = false;
    window.dhT3State.secLeft = 3000;
    window._renderDhTier2And3();
    startDhTimer(3000);
  };

  window.dhCloseExamArea = function() {
    stopDhTimer();
    if (typeof window.stopG6Audio === 'function') window.stopG6Audio();
    window.dhT3State.activeMode = '';
    window.dhT3State.weaponId = '';
    window._renderDhTier2And3();
  };

  window.dhT3Pick = function(qi, oi) {
    if (window.dhT3State.graded) return;
    window.dhT3State.ans[qi] = oi;
    var qEl = document.getElementById('dh-t3-q-' + qi);
    if (qEl) {
      qEl.querySelectorAll('.g6-opt-btn').forEach(function(b, k) {
        b.classList.toggle('is-sel', k === oi);
      });
    }
    var prog = document.getElementById('dh-t3-prog');
    if (prog && window.dhT3State.curExam) {
      prog.textContent = '📊 Đã làm ' + Object.keys(window.dhT3State.ans).length + '/' + window.dhT3State.curExam.questions.length + ' câu';
    }
  };

  window.dhT3Grade = function() {
    var st = window.dhT3State;
    if (!st.curExam || st.graded) return;
    stopDhTimer();
    if (typeof window.stopG6Audio === 'function') window.stopG6Audio();
    st.graded = true;
    var qs = st.curExam.questions || [];
    var right = 0;
    qs.forEach(function(q, qi) {
      var picked = st.ans[qi];
      if (picked === q.ans) right++;
      var qEl = document.getElementById('dh-t3-q-' + qi);
      if (qEl) {
        qEl.querySelectorAll('.g6-opt-btn').forEach(function(b, k) {
          b.classList.remove('is-sel');
          if (k === q.ans) b.classList.add('is-ok');
          else if (picked === k) b.classList.add('is-bad');
        });
        var expEl = qEl.querySelector('.dh-exp');
        if (expEl) expEl.style.display = 'block';
      }
    });
    document.querySelectorAll('#dh-tier3-exam-area .g6-ts-btn').forEach(function(btn) {
      btn.disabled = false;
      btn.classList.remove('is-locked');
      btn.classList.add('is-unlocked');
      btn.textContent = '📖 Xem Tapescript';
    });
    var sc10 = Number(((right / Math.max(1, qs.length)) * 10).toFixed(2));
    var res = document.getElementById('dh-t3-res');
    if (res) {
      res.innerHTML = '🏆 Kết quả: <b style="color:#dc2626;font-size:16px;">' + sc10 + '/10</b> (' + right + '/' + qs.length + ' câu đúng) ' +
        '<button type="button" onclick="window.dhExportPdf()" style="margin-left:8px;background:linear-gradient(180deg,#38bdf8,#0ea5e9);color:#fff;border:none;border-bottom:3px solid #0369a1;padding:6px 12px;border-radius:9px;font-weight:800;font-size:12.5px;cursor:pointer;">📕 Xuất Phiếu PDF 1 Chạm</button>';
    }
    var gBtn = document.getElementById('dh-t3-grade-btn');
    if (gBtn) { gBtn.disabled = true; gBtn.style.background = '#64748b'; gBtn.textContent = '🔒 Đã Nộp Bài'; }
    window.curG6LastGrade = {
      grade: 'daihoc',
      nodeName: st.curExam.title,
      examTitle: st.curExam.title,
      sc10: sc10,
      right: right,
      total: qs.length,
      badge: sc10 >= 8.5,
      timeStr: new Date().toLocaleString('vi-VN'),
      rows: qs.map(function(q, i) {
        var uIdx = st.ans[i];
        return {
          num: i + 1,
          q: String(q.q || '').replace(/<[^>]+>/g, ''),
          picked: (uIdx !== undefined && q.opts[uIdx]) ? q.opts[uIdx].replace(/<[^>]+>/g, '') : '(Bỏ trống)',
          correct: (q.opts[q.ans] || '').replace(/<[^>]+>/g, ''),
          isOk: uIdx === q.ans,
          exp: q.exp || ''
        };
      })
    };
    if (typeof window.awardThcsPoints === 'function' && sc10 >= 5.0) {
      window.awardThcsPoints(sc10 >= 8.5 ? 50 : (sc10 >= 7.0 ? 25 : 10), st.curExam.title);
    }
  };

  window.dhExportPdf = function() {
    if (typeof window.openG6PdfReport === 'function') {
      window.openG6PdfReport('exam', null, '🎓 PHIẾU KẾT QUẢ LUYỆN THI TỐT NGHIỆP THPT (GDPT 2018)');
    }
  };

  window.dhToggleTs = function(boxId) {
    if (!window.dhT3State.graded) return;
    var el = document.getElementById(boxId);
    if (el) el.style.display = (el.style.display === 'block') ? 'none' : 'block';
  };

  window._renderDhTier2And3 = function() {
    injectDh3TierStyles();
    var t2 = document.getElementById('dh-tier2-wrap');
    var t3 = document.getElementById('dh-tier3-wrap');
    var area = document.getElementById('dh-tier3-exam-area');
    var stageBody = document.getElementById('g6-stage-body');
    var tabsBar = document.getElementById('g6-tabs-bar');
    if (!t2 || !t3 || !area) return;

    var st = window.dhT3State;

    // Render Tier 2: 5 Prominent 3D "Vũ Khí Phân Hóa Điểm 9–10" Buttons
    t2.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;">' +
        '<strong style="font-family:\'Plus Jakarta Sans\',sans-serif;font-size:14.2px;color:#be123c;">⚡ Tầng 2 — Vũ Khí Phân Hóa Điểm 9–10 (5 Dạng Bài Trọng Điểm GDPT 2018)</strong>' +
        '<span style="font-size:11.5px;font-weight:800;color:#9f1239;background:#ffe4e6;padding:2px 9px;border-radius:99px;">Bấm để luyện chuyên sâu ngay</span>' +
      '</div>' +
      '<div class="g10-t2-grid">' +
        DH_WEAPONS.map(function(w) {
          var act = (st.activeMode === 'weapon' && st.weaponId === w.id) ? ' is-active' : '';
          return '<button type="button" class="g10-wbtn ' + w.cls + act + '" data-weapon="' + w.id + '" onclick="window.dhOpenWeapon(\'' + w.id + '\')">' +
            '<span class="g10-wico">' + w.ico + '</span>' +
            '<span>' + esc(w.title) + '</span>' +
            '<span class="g10-wsub">' + esc(w.sub) + '</span>' +
          '</button>';
        }).join('') +
      '</div>';

    // Render Tier 3: National Mock Exam Arena (10 Đề Minh Họa Bộ GD&ĐT + Sở GD&ĐT & Trường Chuyên + Infinite)
    var curSrc = DH_SOURCES.find(function(s) { return s.id === st.source; }) || DH_SOURCES[0];
    var pillsHtml = DH_SOURCES.map(function(s) {
      var cls = 'g10-pill' + (s.isSpec ? ' is-spec' : '') + (s.id === st.source ? ' is-active' : '');
      return '<button type="button" class="' + cls + '" onclick="window.dhSelectSource(\'' + s.id + '\')">' + s.short + '</button>';
    }).join('');
    var setBtnsHtml = '';
    for (var k = 0; k < curSrc.count; k++) {
      var numStr = (k < 9 ? '0' : '') + (k + 1);
      var lbl = (curSrc.id === 'bogd') ? ('Đề Minh Họa ' + numStr) : ('Đề Số ' + numStr);
      var isAct = (st.activeMode === 'exam' && st.examIdx === k) ? ' is-active' : '';
      setBtnsHtml += '<button type="button" class="g10-set-btn' + isAct + '" onclick="window.dhSelectExamIdx(' + k + ')">' + lbl + '</button>';
    }

    t3.innerHTML =
      '<div class="g10-t3-head">' +
        '<div>' +
          '<div class="g10-t3-title">🏛️ Tầng 3 — Kho Đề Thi Thử Tốt Nghiệp THPT Chuẩn Bộ GD&amp;ĐT &amp; Các Sở / Trường Chuyên</div>' +
          '<div class="g10-t3-sub">10 Đề Minh Họa Bộ GD&amp;ĐT • Sở Hải Phòng, Hà Nội, Nghệ An, Thanh Hóa • Chuyên Phan Bội Châu, Chuyên KHTN (40 câu / 50 phút)</div>' +
        '</div>' +
        '<span class="g10-t3-badge">🎯 Chuẩn GDPT 2018</span>' +
      '</div>' +
      '<div class="g10-t3-row">' +
        '<span class="g10-t3-rowlabel">Nguồn đề:</span>' +
        '<div class="g10-select-wrap">' +
          '<select id="dh-src-select" onchange="window.dhSelectSource(this.value)" style="appearance:none;-webkit-appearance:none;width:100%;padding:7.5px 34px 7.5px 11px;border-radius:12px;border:2px solid #818cf8;border-bottom:4px solid #4338ca;background:linear-gradient(180deg,#eef2ff,#e0e7ff);color:#0f172a;font-family:\'Plus Jakarta Sans\',sans-serif;font-weight:700;font-size:12.1px;cursor:pointer;">' +
            DH_SOURCES.map(function(s) {
              return '<option value="' + s.id + '"' + (s.id === st.source ? ' selected' : '') + '>' + s.label + '</option>';
            }).join('') +
          '</select>' +
        '</div>' +
        '<div class="g10-p-pills">' + pillsHtml + '</div>' +
      '</div>' +
      '<div class="g10-t3-row">' +
        '<span class="g10-t3-rowlabel is-set">Chọn đề:</span>' +
        setBtnsHtml +
        '<button type="button" id="dh-t3-regen-btn" onclick="window.dhRegenInfiniteExam()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg><span>🎲 Tạo Mã Đề Mới Vô Hạn</span></button>' +
      '</div>';

    if (!st.activeMode || !st.curExam) {
      area.style.display = 'none';
      area.innerHTML = '';
      if (stageBody && String(window.curGMasterGrade) === 'daihoc') stageBody.style.display = '';
      if (tabsBar && String(window.curGMasterGrade) === 'daihoc') tabsBar.style.display = '';
      return;
    }

    // Render active Tier 2 Weapon Drill OR Tier 3 40-Q Full Mock Exam!
    var ex = st.curExam;
    var qs = ex.questions || [];
    var secNames = {
      dh_listening: 'Part I. Listening Comprehension (5 Câu)',
      dh_cloze: 'Part II. Announcement & Leaflet Cloze (6 Câu)',
      dh_order: 'Part III. Logical Arrangement a–b–c–d–e (5 Câu)',
      dh_cohesion: 'Part IV. Sentence Insertion & Cohesion (6 Câu)',
      dh_reading_1: 'Part V-A. Academic Reading Passage 1 (8 Câu)',
      dh_reading_2: 'Part V-B. Academic Reading Passage 2 (10 Câu)',
      c1_traps: '🧠 Bẫy Từ Vựng C1 & Collocations Phân Hóa Điểm 9–10'
    };
    window._g6AudioMap = window._g6AudioMap || {};
    var lastSec = '', lastPass = '', lastAud = '', audIdx = 0;

    var qHtml = qs.map(function(q, qi) {
      var pHead = '';
      if (q.sec && q.sec !== lastSec) {
        lastSec = q.sec;
        pHead = '<div class="g6-part-head"><span>📘 ' + (secNames[q.sec] || q.sec) + '</span></div>';
      }
      var audHtml = '';
      if (q.audioScript && q.audioScript !== lastAud) {
        lastAud = q.audioScript;
        audIdx++;
        var aKey = 'dh_aud_' + audIdx;
        var tsId = 'dh-ts-' + audIdx;
        window._g6AudioMap[aKey] = q.audioScript;
        audHtml = '<div class="g6-audio-box" data-aud-key="' + aKey + '">' +
          '<div class="g6-audio-head"><span>🎧 Listening Track ' + audIdx + ' — Chuẩn Thi Tốt Nghiệp THPT<span class="g6-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></span></div>' +
          '<div class="g6-audio-btns">' +
            '<button type="button" class="g6-aud-btn g6-aud-play-btn" onclick="window.playG6AudioByKey(\'' + aKey + '\',0.92)">▶️ Nghe Bài Nghe</button>' +
            '<button type="button" class="g6-aud-btn g6-aud-slow-btn" onclick="window.playG6AudioByKey(\'' + aKey + '\',0.75)">🐢 Nghe Chậm (0.75x)</button>' +
            '<button type="button" class="g6-aud-btn g6-aud-stop-btn" onclick="window.stopG6Audio()">⏹️ Dừng Nghe</button>' +
            '<button type="button" class="g6-aud-btn g6-ts-btn ' + (st.graded ? 'is-unlocked' : 'is-locked') + '" onclick="window.dhToggleTs(\'' + tsId + '\')"' + (st.graded ? '' : ' disabled') + '>' + (st.graded ? '📖 Xem Tapescript' : '🔒 Tapescript (Nộp bài để mở)') + '</button>' +
          '</div>' +
          '<div id="' + tsId + '" class="g6-ts-box"><b>📖 Tapescript:</b> ' + esc(q.audioScript) + '</div>' +
        '</div>';
      }
      var passHtml = '';
      if (q.passage && q.passage !== lastPass) {
        lastPass = q.passage;
        var isLf = (q.sec === 'dh_cloze') || /^(ANNOUNCEMENT|LEAFLET|NOTICE|ADVERTISEMENT|FLYER)\b/i.test(String(q.passage).trim());
        if (isLf) {
          var pLines = String(q.passage).split(/\r?\n/).map(function(x) { return x.trim(); }).filter(Boolean);
          var lfH = pLines.length > 1 ? pLines[0] : '📢 ANNOUNCEMENT / LEAFLET (GDPT 2018)';
          var lfB = pLines.length > 1 ? pLines.slice(1).join('<br/><br/>') : String(q.passage);
          passHtml = '<div class="lta-leaflet-card"><div class="lta-leaflet-tag">📌 THÔNG BÁO / TỜ RƠI THỰC TẾ (GDPT 2018)</div><div class="lta-leaflet-head">' + lfH + '</div><div class="lta-leaflet-body">' + lfB + '</div></div>';
        } else {
          passHtml = '<div class="g6-passage-box" style="background:#fffbeb;border:1.5px solid #fde68a;border-left:4px solid #f59e0b;border-radius:10px;padding:11px 13px;margin:7px 0 9px;font-size:13.8px;line-height:1.68;color:#451a03;"><b>📖 Reading Passage:</b><br/>' + String(q.passage).replace(/\n/g, '<br/>') + '</div>';
        }
      }
      var stem = (typeof window.formatG6QStem === 'function') ? window.formatG6QStem(q.q) : esc(q.q);
      return pHead + audHtml + passHtml +
        '<div class="g6-qcard-item" id="dh-t3-q-' + qi + '">' +
          '<div class="g6-qstem-txt">Question ' + (qi + 1) + ': ' + stem + '</div>' +
          '<div class="g6-opt-grid">' +
            (q.opts || []).map(function(o, oi) {
              var cls = 'g6-opt-btn' + (st.ans[qi] === oi ? ' is-sel' : '');
              var inner = (typeof window._formatG6OptHtml === 'function') ? window._formatG6OptHtml(o, oi) : esc(o);
              return '<button type="button" class="' + cls + '" onclick="window.dhT3Pick(' + qi + ',' + oi + ')">' + inner + '</button>';
            }).join('') +
          '</div>' +
          '<div class="dh-exp" style="display:' + (st.graded ? 'block' : 'none') + ';margin-top:8px;padding:8px 10px;background:#dcfce7;border-left:4px solid #22c55e;border-radius:8px;font-family:\'Lexend\',sans-serif;font-size:12.8px;color:#14532d;font-weight:600;">💡 ' + (q.exp || '') + '</div>' +
        '</div>';
    }).join('');

    area.innerHTML =
      '<div class="g6-exam-banner">' +
        '<strong class="g6-exam-banner-title">' + esc(ex.title) + '</strong>' +
        '<span id="dh-t3-timer" style="background:linear-gradient(180deg,#fffbeb,#fef3c7);border:2px solid #fbbf24;border-bottom:3.5px solid #d97706;color:#92400e;padding:5px 12px;border-radius:10px;font-family:\'Plus Jakarta Sans\',sans-serif;font-weight:800;font-size:13.4px;white-space:nowrap;">⏱️ ' + fmtTime(st.secLeft) + '</span>' +
        '<button type="button" onclick="window.dhCloseExamArea()" style="background:#f8fafc;color:#0f172a;border:2px solid #cbd5e1;border-bottom:3.5px solid #94a3b8;padding:6px 12px;border-radius:10px;font-weight:800;font-size:12px;cursor:pointer;white-space:nowrap;">↩️ Quay lại 10 Chuyên đề</button>' +
      '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;font-size:13px;font-weight:800;color:#0369a1;">' +
        '<span id="dh-t3-prog">📊 Đã làm ' + Object.keys(st.ans).length + '/' + qs.length + ' câu</span>' +
        '<span style="font-size:11.8px;color:#475569;">💡 Nộp bài để xem Lời Giải Chiến Thuật 3 Bước &amp; Xuất PDF 1 chạm</span>' +
      '</div>' +
      qHtml +
      '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px;">' +
        '<button type="button" id="dh-t3-grade-btn" onclick="window.dhT3Grade()" style="background:linear-gradient(180deg,#4ade80,#22c55e);color:#fff;border:none;border-bottom:4px solid #15803d;padding:11px 20px;border-radius:13px;font-weight:800;font-size:14.5px;cursor:pointer;box-shadow:0 4px 12px rgba(34,197,94,0.3);">✅ Nộp Bài &amp; Chấm Điểm Chuẩn THPT</button>' +
        '<div id="dh-t3-res" style="font-weight:800;font-size:13.8px;color:#15803d;"></div>' +
      '</div>';

    area.style.display = 'block';
    if (stageBody) stageBody.style.display = 'none';
    if (tabsBar) tabsBar.style.display = 'none';
  };

  window._syncDhThreeTiers = function() {
    injectDh3TierStyles();
    var host = document.getElementById('g6-roadmap-box');
    var stageBody = document.getElementById('g6-stage-body');
    var tabsBar = document.getElementById('g6-tabs-bar');
    var cardBox = stageBody ? stageBody.parentNode : host;
    var strip = document.getElementById('g6-road-strip');
    var titleEl = document.getElementById('g6-master-title');
    var isDh = (String(window.curGMasterGrade) === 'daihoc');

    if (strip && (isDh || String(window.curGMasterGrade) === '10')) {
      strip.classList.add('is-g10-grid');
    } else if (strip) {
      strip.classList.remove('is-g10-grid');
    }

    if (isDh && titleEl) {
      titleEl.innerHTML = '🎯 Luyện Thi Tốt Nghiệp THPT — Tầng 1: 10 Chuyên Đề Trọng Tâm';
    }

    var t2 = document.getElementById('dh-tier2-wrap');
    var t3 = document.getElementById('dh-tier3-wrap');
    var area = document.getElementById('dh-tier3-exam-area');
    if (!isDh) {
      stopDhTimer();
      window.dhT3State.activeMode = '';
      if (t2) t2.style.display = 'none';
      if (t3) t3.style.display = 'none';
      if (area) area.style.display = 'none';
      if (tabsBar) tabsBar.style.display = '';
      if (stageBody && String(window.curGMasterGrade) !== '10') stageBody.style.display = '';
      return;
    }

    if (!cardBox || !strip) return;
    if (!t2) {
      t2 = document.createElement('div');
      t2.id = 'dh-tier2-wrap';
      strip.parentNode.insertBefore(t2, strip.nextSibling);
    }
    if (!t3) {
      t3 = document.createElement('div');
      t3.id = 'dh-tier3-wrap';
      t2.parentNode.insertBefore(t3, t2.nextSibling);
    }
    if (!area) {
      area = document.createElement('div');
      area.id = 'dh-tier3-exam-area';
      area.style.display = 'none';
      t3.parentNode.insertBefore(area, t3.nextSibling);
    }
    t2.style.display = 'block';
    t3.style.display = 'block';
    window._renderDhTier2And3();
  };

  // Hook into grade/node/tab switching seamlessly
  function installDhHooks() {
    if (typeof window.switchMasterGrade === 'function' && !window._dhHookedSwitch) {
      var origSw = window.switchMasterGrade;
      window.switchMasterGrade = function(g) {
        var r = origSw.apply(this, arguments);
        setTimeout(window._syncDhThreeTiers, 40);
        return r;
      };
      window._dhHookedSwitch = true;
    }
    if (typeof window.selectG6Node === 'function' && !window._dhHookedNode) {
      var origNd = window.selectG6Node;
      window.selectG6Node = function() {
        if (String(window.curGMasterGrade) === 'daihoc') {
          window.dhT3State.activeMode = '';
          window.dhT3State.weaponId = '';
        }
        var r = origNd.apply(this, arguments);
        setTimeout(window._syncDhThreeTiers, 30);
        return r;
      };
      window._dhHookedNode = true;
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function() { setTimeout(installDhHooks, 200); });
  else setTimeout(installDhHooks, 200);
  setTimeout(installDhHooks, 900);
})();
