/**
 * intl_thpt_engine.js (v102)
 * International Certificates & High School Extensions for LuyenTiengAnh365.com:
 * - Official Score Converters: IELTS Band (4.0-9.0), Digital SAT RW (200-800), VSTEP (B1/B2/C1), TOEIC (10-990 w/ 2-Col L/495 + R/495)
 * - Infinite Exam Generators: Đại Học (40Q/50p), IELTS (24Q), VSTEP (52Q), Digital SAT (54Q/2 Modules/64p), TOEIC (40Q P1-7)
 * - Interactive Writing Labs (IELTS & VSTEP): Real-time Word Counter (150/250w), 60-min Exam Timer, 4-Criteria Rubric, LanguageTool Grammar Check, Band 8.5 / B1-B2 Models
 * - Interactive Speaking Simulators: IELTS Part 2 Cue Card (2-Phase Auto 1m Prep w/ Draft Notes -> 2m Speak w/ AI Mic + Own Voice Replay) & VSTEP 3 Parts + Mind Map
 * - Digital SAT Bluebook Answer Eliminator (⊘ Loại trừ) + 2-Module Switcher (27 Qs / 32 min each)
 * - TOEIC Quick Part 1-7 Switcher + 2-Column PDF Score Card
 */
(function() {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function shuf(arr) {
    var a = (arr || []).slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function cloneQ(q) {
    return Object.assign({}, q, { opts: (q.opts || []).slice() });
  }

  // ==================== 1. INTERNATIONAL SCORE CONVERTERS ====================
  window.ltaConvertIntlScore = function(grade, right, total, items, ansMap) {
    var g = String(grade || '');
    var tot = Math.max(1, Number(total) || 1);
    var ok = Math.max(0, Number(right) || 0);
    var pct = ok / tot;

    if (g === 'ielts') {
      var band = 4.0;
      if (pct >= 0.95) band = 9.0;
      else if (pct >= 0.88) band = 8.5;
      else if (pct >= 0.82) band = 8.0;
      else if (pct >= 0.75) band = 7.5;
      else if (pct >= 0.68) band = 7.0;
      else if (pct >= 0.60) band = 6.5;
      else if (pct >= 0.52) band = 6.0;
      else if (pct >= 0.44) band = 5.5;
      else if (pct >= 0.36) band = 5.0;
      else if (pct >= 0.28) band = 4.5;
      return {
        cert: 'IELTS',
        value: band.toFixed(1),
        label: 'IELTS Band ' + band.toFixed(1) + ' / 9.0',
        shortBadge: '🌍 IELTS Band ' + band.toFixed(1),
        detail: 'Quy đổi chuẩn học thuật IELTS Academic (Band 4.0 – 9.0)',
        color: '#0369a1'
      };
    }

    if (g === 'sat') {
      var sat = Math.min(800, Math.max(200, 200 + Math.round(pct * 60) * 10));
      return {
        cert: 'Digital SAT (RW)',
        value: String(sat),
        label: 'Digital SAT Reading & Writing: ' + sat + ' / 800',
        shortBadge: '📝 SAT ' + sat + ' / 800',
        detail: 'Quy đổi chuẩn College Board Digital SAT Reading & Writing (200 – 800 điểm)',
        color: '#4338ca'
      };
    }

    if (g === 'vstep') {
      var sc10 = Number((pct * 10).toFixed(1));
      var lvl = sc10 >= 8.5 ? 'Đạt C1 (Bậc 5/6)' : (sc10 >= 6.0 ? 'Đạt B2 (Bậc 4/6)' : (sc10 >= 4.0 ? 'Đạt B1 (Bậc 3/6)' : 'Chưa đạt B1 (< 4.0đ)'));
      var col = sc10 >= 8.5 ? '#7c3aed' : (sc10 >= 6.0 ? '#15803d' : (sc10 >= 4.0 ? '#b45309' : '#dc2626'));
      return {
        cert: 'VSTEP',
        value: lvl,
        label: 'Chứng nhận VSTEP: ' + lvl + ' (' + sc10.toFixed(1) + '/10)',
        shortBadge: '🎓 VSTEP ' + lvl,
        detail: 'Khung năng lực ngoại ngữ 6 bậc Bộ GD&ĐT (B1: 4.0–5.5 • B2: 6.0–8.0 • C1: 8.5–10)',
        color: col
      };
    }

    if (g === 'toeic') {
      var lTot = 0, lOk = 0, rTot = 0, rOk = 0;
      if (Array.isArray(items) && ansMap) {
        items.forEach(function(it) {
          var q = it.q || it;
          var s = String(q.sec || '');
          var isL = (s === 'toeic_p1' || s === 'toeic_p2' || s === 'toeic_p3' || s === 'toeic_p4' || s.indexOf('listen') !== -1);
          var isOk = (it.origIdx !== undefined ? ansMap[it.origIdx] : null) === q.ans;
          if (isL) { lTot++; if (isOk) lOk++; }
          else { rTot++; if (isOk) rOk++; }
        });
      }
      var lSc = lTot > 0 ? Math.min(495, Math.max(5, Math.round((5 + (lOk / lTot) * 490) / 5) * 5)) : 5;
      var rSc = rTot > 0 ? Math.min(495, Math.max(5, Math.round((5 + (rOk / rTot) * 490) / 5) * 5)) : 5;
      var toeicScore = (lTot > 0 && rTot > 0) ? (lSc + rSc) : (lTot > 0 ? lSc : (rTot > 0 ? rSc : 10));
      var subTxt = 'Listening ' + (lTot > 0 ? lSc : '—') + '/495 • Reading ' + (rTot > 0 ? rSc : '—') + '/495';
      var twoColHtml =
        '<div id="g6-pdf-toeic-cols" class="lta-toeic-2col" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:8px;">' +
          '<div style="background:#fff7ed;border:2px solid #fb923c;border-radius:10px;padding:8px 10px;text-align:center;">' +
            '<div style="font-size:11.5px;font-weight:800;color:#9a3412;text-transform:uppercase;">🎧 Listening (Part 1–4)</div>' +
            '<div style="font-size:20px;font-weight:900;color:#c2410c;margin:2px 0;">' + (lTot > 0 ? (lSc + ' / 495') : '— / 495') + '</div>' +
            '<div style="font-size:11px;color:#64748b;font-weight:700;">' + (lTot > 0 ? ('Đúng ' + lOk + '/' + lTot + ' câu') : 'Chưa làm phần Nghe') + '</div>' +
          '</div>' +
          '<div style="background:#eff6ff;border:2px solid #60a5fa;border-radius:10px;padding:8px 10px;text-align:center;">' +
            '<div style="font-size:11.5px;font-weight:800;color:#1e3a8a;text-transform:uppercase;">📖 Reading (Part 5–7)</div>' +
            '<div style="font-size:20px;font-weight:900;color:#1d4ed8;margin:2px 0;">' + (rTot > 0 ? (rSc + ' / 495') : '— / 495') + '</div>' +
            '<div style="font-size:11px;color:#64748b;font-weight:700;">' + (rTot > 0 ? ('Đúng ' + rOk + '/' + rTot + ' câu') : 'Chưa làm phần Đọc') + '</div>' +
          '</div>' +
        '</div>';
      return {
        cert: 'TOEIC',
        value: String(toeicScore),
        toeicListening: { score: lTot > 0 ? lSc : 0, ok: lOk, total: lTot },
        toeicReading: { score: rTot > 0 ? rSc : 0, ok: rOk, total: rTot },
        twoColHtml: twoColHtml,
        label: 'TOEIC ' + toeicScore + ' / 990 (' + subTxt + ')',
        shortBadge: '💼 TOEIC ' + toeicScore + ' / 990',
        detail: 'Quy đổi chuẩn ETS TOEIC Listening (/495) & Reading (/495) — Tổng 10–990 điểm',
        color: '#c2410c'
      };
    }

    return null;
  };

  // ==================== 2. INFINITE GENERATORS ====================
  window.buildInfiniteDaiHocExam = function(codeNum, totalCodes) {
    var bank = Array.isArray(window.DAIHOC_EXAMS_10) ? window.DAIHOC_EXAMS_10 : [];
    if (bank.length < 2) return null;
    var idxs = shuf(bank.map(function(_, i) { return i; }));
    var p1 = bank[idxs[0 % idxs.length]].questions.filter(function(q) { return q.sec === 'dh_listening'; }).slice(0, 5).map(cloneQ);
    var p2 = bank[idxs[1 % idxs.length]].questions.filter(function(q) { return q.sec === 'dh_cloze'; }).slice(0, 6).map(cloneQ);
    var allOrd = [];
    bank.forEach(function(ex) { ex.questions.forEach(function(q) { if (q.sec === 'dh_order') allOrd.push(q); }); });
    var p3 = shuf(allOrd).slice(0, 5).map(cloneQ);
    var p4 = bank[idxs[2 % idxs.length]].questions.filter(function(q) { return q.sec === 'dh_cohesion'; }).slice(0, 6).map(cloneQ);
    var p5a = bank[idxs[3 % idxs.length]].questions.filter(function(q) { return q.sec === 'dh_reading_1'; }).slice(0, 8).map(cloneQ);
    var p5b = bank[idxs[4 % idxs.length]].questions.filter(function(q) { return q.sec === 'dh_reading_2'; }).slice(0, 10).map(cloneQ);
    var all40 = p1.concat(p2).concat(p3).concat(p4).concat(p5a).concat(p5b);
    if (typeof window._gShuffleOpts === 'function') all40 = all40.map(window._gShuffleOpts);
    var cStr = (codeNum < 10 ? '0' + codeNum : String(codeNum));
    var tStr = totalCodes ? ('/' + (totalCodes < 10 ? '0' + totalCodes : String(totalCodes))) : '';
    return { title: 'Đề ' + cStr + tStr + ' • Luyện Thi Tốt Nghiệp THPT Tự Sinh (GDPT 2018 • ' + all40.length + ' Câu / 50 Phút)', isFullYear: false, durationSec: 3000, audio: '', questions: all40 };
  };

  window.buildInfiniteIeltsExam = function(codeNum, totalCodes) {
    var M = window.IELTS_MASTER;
    if (!M || !Array.isArray(M.topics) || M.topics.length < 2) return null;
    var tIdxs = shuf(M.topics.map(function(_, i) { return i; }));
    var t1 = M.topics[tIdxs[0]], t2 = M.topics[tIdxs[1]], t3 = M.topics[tIdxs[2 % tIdxs.length]], t4 = M.topics[tIdxs[3 % tIdxs.length]];
    var l1 = (t1.questions || []).filter(function(q) { return q.sec === 'ielts_listening'; }).slice(0, 5).map(cloneQ);
    var l2 = (t2.questions || []).filter(function(q) { return q.sec === 'ielts_listening'; }).slice(0, 5).map(cloneQ);
    var r1 = (t3.questions || []).filter(function(q) { return q.sec === 'ielts_reading'; }).slice(0, 7).map(function(q) { return Object.assign(cloneQ(q), { sec: 'ielts_reading_1' }); });
    var r2 = (t4.questions || []).filter(function(q) { return q.sec === 'ielts_reading'; }).slice(0, 7).map(function(q) { return Object.assign(cloneQ(q), { sec: 'ielts_reading_2' }); });
    var all = l1.concat(l2).concat(r1).concat(r2);
    var cStr = (codeNum < 10 ? '0' + codeNum : String(codeNum));
    var tStr = totalCodes ? ('/' + (totalCodes < 10 ? '0' + totalCodes : String(totalCodes))) : '';
    return { title: 'IELTS Mock ' + cStr + tStr + ' Tự Sinh (' + all.length + ' Câu • Band 4.0–9.0)', isFullYear: false, durationSec: 2400, audio: '', questions: all };
  };

  window.buildInfiniteVstepExam = function(codeNum, totalCodes) {
    var M = window.VSTEP_MASTER;
    if (!M || !Array.isArray(M.mocks) || !M.mocks.length) return null;
    var p1Pool = [], p2Pool = [], p3Pool = [], rGroups = {};
    M.mocks.forEach(function(mk) {
      var l1 = mk.questions.filter(function(q) { return q.sec === 'vstep_l1'; });
      var l2 = mk.questions.filter(function(q) { return q.sec === 'vstep_l2'; });
      var l3 = mk.questions.filter(function(q) { return q.sec === 'vstep_l3'; });
      if (l1.length >= 4) p1Pool.push(l1.slice(0, 4));
      if (l2.length >= 4) p2Pool.push(l2.slice(0, 4));
      if (l3.length >= 4) p3Pool.push(l3.slice(0, 4));
      mk.questions.forEach(function(q) {
        if (q.sec && q.sec.indexOf('vstep_r') === 0 && q.passage) {
          if (!rGroups[q.passage]) rGroups[q.passage] = [];
          if (rGroups[q.passage].length < 10) rGroups[q.passage].push(q);
        }
      });
    });
    var chosenL1 = (shuf(p1Pool)[0] || []).map(cloneQ);
    var chosenL2 = (shuf(p2Pool)[0] || []).map(cloneQ);
    var chosenL3 = (shuf(p3Pool)[0] || []).map(cloneQ);
    var rKeys = shuf(Object.keys(rGroups).filter(function(k) { return rGroups[k].length >= 10; })).slice(0, 4);
    var chosenR = [];
    rKeys.forEach(function(k, idx) {
      rGroups[k].slice(0, 10).forEach(function(q) {
        chosenR.push(Object.assign(cloneQ(q), { sec: 'vstep_r' + (idx + 1) }));
      });
    });
    var all = chosenL1.concat(chosenL2).concat(chosenL3).concat(chosenR);
    var cStr = (codeNum < 10 ? '0' + codeNum : String(codeNum));
    var tStr = totalCodes ? ('/' + (totalCodes < 10 ? '0' + totalCodes : String(totalCodes))) : '';
    return { title: 'VSTEP ' + cStr + tStr + ' Tự Sinh (' + all.length + ' Câu: 3 Part Nghe + 4 Bài Đọc 40 Câu)', isFullYear: false, durationSec: 5400, audio: '', questions: all };
  };

  window.buildInfiniteSatExam = function(codeNum, totalCodes) {
    var M = window.SAT_MASTER;
    if (!M) return null;
    var bank = Array.isArray(M.question_bank) && M.question_bank.length >= 54 ? M.question_bank : [];
    if (!bank.length && Array.isArray(M.topics)) {
      M.topics.forEach(function(t) { bank = bank.concat(t.questions || []); });
    }
    if (bank.length < 54) return null;
    var picked = shuf(bank).slice(0, 54);
    var m1 = picked.slice(0, 27).map(function(q) { return Object.assign(cloneQ(q), { sec: 'sat_mod1' }); });
    var m2 = picked.slice(27, 54).map(function(q) { return Object.assign(cloneQ(q), { sec: 'sat_mod2' }); });
    var all = m1.concat(m2);
    var cStr = (codeNum < 10 ? '0' + codeNum : String(codeNum));
    var tStr = totalCodes ? ('/' + (totalCodes < 10 ? '0' + totalCodes : String(totalCodes))) : '';
    return { title: 'Digital SAT ' + cStr + tStr + ' Tự Sinh (54 Câu • 2 Modules • 64 Phút)', isFullYear: false, durationSec: 3840, audio: '', questions: all };
  };

  window.buildInfiniteToeicExam = function(codeNum, totalCodes) {
    var M = window.TOEIC_MASTER;
    if (!M || !Array.isArray(M.parts)) return null;
    function bySec(partIdx, sec) {
      var pt = M.parts[partIdx];
      return (pt && Array.isArray(pt.questions)) ? pt.questions.filter(function(q) { return !sec || q.sec === sec; }) : [];
    }
    function pickGroups(qs, keyProp, numGroups, perGroup) {
      var grp = {};
      qs.forEach(function(q) {
        var k = q[keyProp] || '_';
        if (!grp[k]) grp[k] = [];
        grp[k].push(q);
      });
      var out = [];
      shuf(Object.keys(grp)).slice(0, numGroups).forEach(function(k) {
        out = out.concat(grp[k].slice(0, perGroup).map(cloneQ));
      });
      return out;
    }
    var p1 = shuf(bySec(0)).slice(0, 3).map(cloneQ);
    var p2 = shuf(bySec(1)).slice(0, 5).map(cloneQ);
    var p3 = pickGroups(bySec(2), 'audioScript', 2, 3);
    var p4 = pickGroups(bySec(3), 'audioScript', 2, 3);
    var p5Pool = (Array.isArray(M.p5_bank) && M.p5_bank.length) ? M.p5_bank : bySec(4);
    var p5 = shuf(p5Pool).slice(0, 10).map(cloneQ);
    var p6 = pickGroups(bySec(5), 'passage', 1, 4);
    var p7 = pickGroups(bySec(6), 'passage', 1, 6);
    var all = p1.concat(p2).concat(p3).concat(p4).concat(p5).concat(p6).concat(p7);
    var cStr = (codeNum < 10 ? '0' + codeNum : String(codeNum));
    var tStr = totalCodes ? ('/' + (totalCodes < 10 ? '0' + totalCodes : String(totalCodes))) : '';
    return { title: 'TOEIC ' + cStr + tStr + ' Tự Sinh (Part 1–7 • ' + all.length + ' Câu • Thang 10–990)', isFullYear: false, durationSec: 2700, audio: '', questions: all };
  };

  // ==================== 3. WRITING LABS (WORD COUNTER + 60-MIN TIMER + 4-CRITERIA RUBRIC + LANGUAGETOOL) ====================
  window._ltaWlabFilter = 'all';
  window._ltaWlabIdx = 0;
  window._ltaWlabTimer = null;
  window._ltaWlabSec = 3600;
  window._ltaWlabRunning = false;
  window._ltaWlabRubric = { ta: 6.5, cc: 6.5, lr: 6.5, gra: 6.5 };

  function fmtMMSS(sec) {
    sec = Math.max(0, sec | 0);
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
  }

  window.ltaWlabCountWords = function(text) {
    var trimmed = String(text || '').trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).filter(function(w) { return /[A-Za-z0-9]/.test(w); }).length;
  };

  window.ltaWlabOnInput = function(ta, targetWords, draftKey) {
    var txt = ta ? ta.value : '';
    try { if (draftKey) sessionStorage.setItem(draftKey, txt); } catch (e) {}
    var wc = window.ltaWlabCountWords(txt);
    var pct = Math.min(100, Math.round((wc / Math.max(1, targetWords)) * 100));
    var reached = wc >= targetWords;
    var badge = document.getElementById('wlab-word-badge');
    var bar = document.getElementById('wlab-word-bar');
    if (badge) {
      badge.className = 'lta-wc-badge ' + (reached ? 'is-reached' : 'is-pending');
      badge.textContent = reached
        ? ('✅ ' + wc + ' / ' + targetWords + ' từ — Đạt chuẩn độ dài!')
        : ('📝 ' + wc + ' / ' + targetWords + ' từ (còn thiếu ' + (targetWords - wc) + ' từ)');
    }
    if (bar) {
      bar.style.width = pct + '%';
      bar.style.background = reached ? 'linear-gradient(90deg,#10b981,#16a34a)' : 'linear-gradient(90deg,#f59e0b,#0ea5e9)';
    }
  };

  window.ltaWlabTimerAction = function(mode, customSec) {
    if (window._ltaWlabTimer) { clearInterval(window._ltaWlabTimer); window._ltaWlabTimer = null; }
    if (mode === 'reset') {
      window._ltaWlabSec = customSec || 3600;
      window._ltaWlabRunning = false;
    } else if (mode === 'toggle') {
      window._ltaWlabRunning = !window._ltaWlabRunning;
    } else if (mode === 'set' && customSec) {
      window._ltaWlabSec = customSec;
      window._ltaWlabRunning = true;
    }
    var disp = document.getElementById('wlab-timer-val');
    var btn = document.getElementById('wlab-timer-toggle');
    if (disp) disp.textContent = fmtMMSS(window._ltaWlabSec);
    if (btn) btn.textContent = window._ltaWlabRunning ? '⏸️ Tạm dừng' : '▶️ Bắt đầu';
    if (window._ltaWlabRunning) {
      window._ltaWlabTimer = setInterval(function() {
        window._ltaWlabSec--;
        var d = document.getElementById('wlab-timer-val');
        if (d) {
          d.textContent = fmtMMSS(window._ltaWlabSec);
          d.style.color = window._ltaWlabSec <= 300 ? '#dc2626' : '#1e3a8a';
        }
        if (window._ltaWlabSec <= 0) {
          clearInterval(window._ltaWlabTimer);
          window._ltaWlabTimer = null;
          window._ltaWlabRunning = false;
          var b = document.getElementById('wlab-timer-toggle');
          if (b) b.textContent = '✅ Hết giờ';
        }
      }, 1000);
    }
  };

  window.ltaWlabUpdateRubric = function(key, val, isVstep) {
    window._ltaWlabRubric[key] = Number(val) || 6.0;
    var r = window._ltaWlabRubric;
    var avg = (r.ta + r.cc + r.lr + r.gra) / 4;
    var rounded = isVstep ? avg.toFixed(1) : (Math.round(avg * 2) / 2).toFixed(1);
    var out = document.getElementById('wlab-rubric-avg');
    if (out) {
      out.textContent = isVstep
        ? ('Điểm tự đánh giá VSTEP: ' + rounded + ' / 10 (' + (avg >= 8.5 ? 'C1' : (avg >= 6.0 ? 'B2' : (avg >= 4.0 ? 'B1' : 'Dưới B1'))) + ')')
        : ('Ước tính IELTS Writing Band: ' + rounded + ' / 9.0');
    }
  };

  window.ltaWlabCheckGrammar = function(targetWords) {
    var ta = document.getElementById('wlab-editor');
    var out = document.getElementById('wlab-lt-result');
    if (!ta || !out) return;
    var text = (ta.value || '').trim();
    if (!text) {
      out.style.display = 'block';
      out.innerHTML = '<span style="color:#dc2626;font-weight:800;">⚠️ Em hãy viết bài vào khung phía trên trước khi bấm Kiểm tra ngữ pháp!</span>';
      return;
    }
    var wc = window.ltaWlabCountWords(text);
    out.style.display = 'block';
    out.innerHTML = '<span style="color:#0284c7;font-weight:800;">⏳ Đang phân tích ngữ pháp chuẩn bằng LanguageTool AI (' + wc + ' từ)...</span>';

    // Instant local rule checks
    var localIssues = [];
    if (wc < targetWords) localIssues.push('Độ dài hiện tại ' + wc + '/' + targetWords + ' từ — nên bổ sung thêm ý & ví dụ để đạt mức tối thiểu.');
    if (/\bi\b/.test(text)) localIssues.push('Đại từ ngôi thứ nhất "i" cần viết hoa thành "I".');
    if (/\b(dont|cant|wont|doesnt|didnt|isnt|arent|wasnt|werent)\b/i.test(text)) localIssues.push('Tránh viết thiếu dấu nháy đơn hoặc viết tắt thân mật (nên dùng "do not / cannot / will not" trong văn học thuật).');
    if (/^[a-z]/.test(text) || /[.!?]\s+[a-z]/.test(text)) localIssues.push('Kiểm tra viết hoa chữ cái đầu câu sau dấu chấm.');
    if (!/[.!?]$/.test(text)) localIssues.push('Câu cuối bài chưa có dấu kết thúc (., !, ?).');

    function renderResult(ltMatches) {
      var items = [];
      if (Array.isArray(ltMatches) && ltMatches.length) {
        ltMatches.slice(0, 8).forEach(function(m) {
          var badSeg = text.substr(m.offset, m.length);
          var rep = (m.replacements && m.replacements[0] && m.replacements[0].value) ? m.replacements[0].value : '';
          items.push('<li><b>"' + esc(badSeg) + '"</b> → ' + (rep ? ('Gợi ý: <b style="color:#15803d;">"' + esc(rep) + '"</b> — ') : '') + esc(m.message || '') + '</li>');
        });
      }
      localIssues.forEach(function(li) { items.push('<li>' + esc(li) + '</li>'); });
      var purpleHtml = (typeof window.icdBuildPurpleHtml === 'function') ? window.icdBuildPurpleHtml('wlab-editor', 'wlab', text) : '';
      if (!items.length) {
        out.innerHTML = '<div style="color:#15803d;font-weight:900;">✅ Tuyệt vời! Không phát hiện lỗi ngữ pháp cơ bản nào (' + wc + '/' + targetWords + ' từ — đạt chuẩn!).</div>' + purpleHtml;
      } else {
        out.innerHTML =
          '<div style="font-weight:900;color:#b45309;margin-bottom:4px;">🔍 Kết quả kiểm tra LanguageTool &amp; Học thuật (' + wc + '/' + targetWords + ' từ):</div>' +
          '<ul style="margin:0 0 0 18px;padding:0;font-size:12.6px;line-height:1.55;">' + items.join('') + '</ul>' + purpleHtml;
      }
    }

    // Try LanguageTool API with short timeout, always graceful fallback
    var done = false;
    var timer = setTimeout(function() { if (!done) { done = true; renderResult([]); } }, 3500);
    try {
      fetch('https://api.languagetool.org/v2/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'language=en-US&text=' + encodeURIComponent(text.slice(0, 4000))
      }).then(function(r) { return r.json(); }).then(function(j) {
        if (!done) { done = true; clearTimeout(timer); renderResult((j && j.matches) || []); }
      }).catch(function() {
        if (!done) { done = true; clearTimeout(timer); renderResult([]); }
      });
    } catch (e) {
      if (!done) { done = true; clearTimeout(timer); renderResult([]); }
    }
  };

  function buildWritingInteractiveShell(grade, item) {
    var isVstep = (grade === 'vstep');
    var isT1 = String(item.task || '').toLowerCase().indexOf('1') !== -1;
    var targetWords = isT1 ? (isVstep ? 120 : 150) : 250;
    var draftKey = 'lta_wlab_draft_' + grade + '_' + (item.title || '').slice(0, 24);
    var saved = '';
    try { saved = sessionStorage.getItem(draftKey) || ''; } catch (e) {}
    var wc = window.ltaWlabCountWords(saved);
    var reached = wc >= targetWords;
    var pct = Math.min(100, Math.round((wc / Math.max(1, targetWords)) * 100));
    var r = window._ltaWlabRubric;
    var optsHtml = function(curVal) {
      var vals = isVstep ? [4.0, 5.0, 6.0, 7.0, 8.0, 9.0, 10.0] : [5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0];
      return vals.map(function(v) {
        return '<option value="' + v + '"' + (Number(curVal) === v ? ' selected' : '') + '>' + (isVstep ? (v.toFixed(1) + 'đ') : ('Band ' + v.toFixed(1))) + '</option>';
      }).join('');
    };

    return '<div class="lta-wlab-editor-wrap">' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:7px;">' +
        '<div style="font-weight:900;font-size:13.5px;color:#0f172a;">✍️ Phòng Luyện Viết Thực Chiến (' + esc(item.task) + ' • Mục tiêu ≥ ' + targetWords + ' từ)</div>' +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:5px;">' +
          '<span id="wlab-timer-val" style="background:#fef3c7;border:2px solid #f59e0b;color:#92400e;padding:3px 10px;border-radius:9px;font-weight:900;font-size:13px;">⏱️ ' + fmtMMSS(window._ltaWlabSec) + '</span>' +
          '<button type="button" id="wlab-timer-toggle" onclick="window.ltaWlabTimerAction(\'toggle\')" style="background:#0284c7;color:#fff;border:none;border-bottom:3px solid #0369a1;padding:4px 9px;border-radius:8px;font-weight:800;font-size:11.5px;cursor:pointer;">' + (window._ltaWlabRunning ? '⏸️ Tạm dừng' : '▶️ Bắt đầu 60p') + '</button>' +
          '<button type="button" onclick="window.ltaWlabTimerAction(\'reset\',3600)" style="background:#e2e8f0;color:#334155;border:none;padding:4px 8px;border-radius:8px;font-weight:800;font-size:11.5px;cursor:pointer;">↺ 60:00</button>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;margin-bottom:5px;">' +
        '<span id="wlab-word-badge" class="lta-wc-badge ' + (reached ? 'is-reached' : 'is-pending') + '">' +
          (reached ? ('✅ ' + wc + ' / ' + targetWords + ' từ — Đạt chuẩn độ dài!') : ('📝 ' + wc + ' / ' + targetWords + ' từ (còn thiếu ' + (targetWords - wc) + ' từ)')) +
        '</span>' +
        '<span style="font-size:11.5px;font-weight:700;color:#64748b;">Task 1 chuẩn ≥ ' + (isVstep ? '120' : '150') + ' từ • Task 2 chuẩn ≥ 250 từ</span>' +
      '</div>' +
      '<div style="height:7px;background:#e2e8f0;border-radius:99px;overflow:hidden;margin-bottom:8px;">' +
        '<div id="wlab-word-bar" style="height:100%;width:' + pct + '%;background:' + (reached ? '#16a34a' : '#0ea5e9') + ';transition:width 0.2s;"></div>' +
      '</div>' +
      '<textarea id="wlab-editor" rows="7" oninput="window.ltaWlabOnInput(this,' + targetWords + ',\'' + esc(draftKey) + '\')" placeholder="Viết bài ' + esc(item.task) + ' của em tại đây (hệ thống tự đếm số từ thời gian thực)..." style="width:100%;box-sizing:border-box;padding:10px 12px;border:2px solid #7dd3fc;border-radius:11px;font-family:\'Lexend\',sans-serif;font-size:13.5px;line-height:1.65;resize:vertical;">' + esc(saved) + '</textarea>' +
      '<div style="display:flex;flex-wrap:wrap;gap:7px;margin-top:8px;">' +
        '<button type="button" id="wlab-lt-check" onclick="window.ltaWlabCheckGrammar(' + targetWords + ')" style="background:linear-gradient(135deg,#0284c7,#2563eb);color:#fff;border:none;border-bottom:3.5px solid #1e3a8a;padding:7px 13px;border-radius:10px;font-weight:800;font-size:12.5px;cursor:pointer;">🔍 Kiểm Tra Ngữ Pháp AI (LanguageTool)</button>' +
      '</div>' +
      '<div id="wlab-lt-result" style="display:none;margin-top:8px;background:#fffbeb;border:1.5px solid #fcd34d;border-left:4px solid #f59e0b;border-radius:9px;padding:9px 11px;font-size:13px;"></div>' +
      '<div id="wlab-rubric" class="lta-rubric-box">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">' +
          '<b style="font-size:12.8px;color:#312e81;">📊 Bảng 4 Tiêu Chí Chấm Điểm Chuẩn (Rubric)</b>' +
          '<span id="wlab-rubric-avg" style="background:#eef2ff;border:1.5px solid #818cf8;color:#312e81;padding:2px 10px;border-radius:99px;font-size:12px;font-weight:900;">' + (isVstep ? 'Điểm tự đánh giá VSTEP: 6.5 / 10 (B2)' : 'Ước tính IELTS Writing Band: 6.5 / 9.0') + '</span>' +
        '</div>' +
        '<div class="lta-rubric-grid">' +
          '<label class="lta-rub-item"><span><b>1. Task Achievement</b><small>Đủ ý, đúng yêu cầu đề &amp; đủ từ</small></span><select onchange="window.ltaWlabUpdateRubric(\'ta\',this.value,' + isVstep + ')">' + optsHtml(r.ta) + '</select></label>' +
          '<label class="lta-rub-item"><span><b>2. Coherence &amp; Cohesion</b><small>Bố cục rõ ràng, từ nối mạch lạc</small></span><select onchange="window.ltaWlabUpdateRubric(\'cc\',this.value,' + isVstep + ')">' + optsHtml(r.cc) + '</select></label>' +
          '<label class="lta-rub-item"><span><b>3. Lexical Resource</b><small>Từ vựng học thuật, collocations</small></span><select onchange="window.ltaWlabUpdateRubric(\'lr\',this.value,' + isVstep + ')">' + optsHtml(r.lr) + '</select></label>' +
          '<label class="lta-rub-item"><span><b>4. Grammatical Range</b><small>Câu phức, đảo ngữ, chuẩn thì</small></span><select onchange="window.ltaWlabUpdateRubric(\'gra\',this.value,' + isVstep + ')">' + optsHtml(r.gra) + '</select></label>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  window.ltaBuildWritingEditorShell = buildWritingInteractiveShell;
  window.ltaRenderWritingLabHtml = function(grade) {
    var g = String(grade || '');
    if (g === 'ielts' && window.IELTS_MASTER && Array.isArray(window.IELTS_MASTER.writing_lab)) {
      var list = window.IELTS_MASTER.writing_lab;
      var flt = window._ltaWlabFilter || 'all';
      var filtered = flt === 'all' ? list : list.filter(function(w) { return String(w.task).toLowerCase().indexOf(flt) !== -1; });
      if (!filtered.length) filtered = list;
      var idx = (window._ltaWlabIdx || 0) % filtered.length;
      var item = filtered[idx];
      return '<div class="lta-wlab-box" id="ielts-writing-lab">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">' +
          '<strong style="font-size:15px;color:#0369a1;">✍️ IELTS Writing Lab — Kho ' + list.length + ' Đề Task 1 &amp; Task 2 (Word Counter + Rubric + Band 8.5)</strong>' +
          '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
            '<button type="button" onclick="window._ltaWlabFilter=\'all\';window._ltaWlabIdx=0;window.renderG6Content();" style="padding:4px 9px;border-radius:8px;border:1.5px solid #0ea5e9;background:' + (flt === 'all' ? '#0ea5e9' : '#fff') + ';color:' + (flt === 'all' ? '#fff' : '#0369a1') + ';font-weight:800;font-size:12px;cursor:pointer;">Tất cả (' + list.length + ')</button>' +
            '<button type="button" onclick="window._ltaWlabFilter=\'task 1\';window._ltaWlabIdx=0;window.renderG6Content();" style="padding:4px 9px;border-radius:8px;border:1.5px solid #0ea5e9;background:' + (flt === 'task 1' ? '#0ea5e9' : '#fff') + ';color:' + (flt === 'task 1' ? '#fff' : '#0369a1') + ';font-weight:800;font-size:12px;cursor:pointer;">Task 1 (≥150w)</button>' +
            '<button type="button" onclick="window._ltaWlabFilter=\'task 2\';window._ltaWlabIdx=0;window.renderG6Content();" style="padding:4px 9px;border-radius:8px;border:1.5px solid #0ea5e9;background:' + (flt === 'task 2' ? '#0ea5e9' : '#fff') + ';color:' + (flt === 'task 2' ? '#fff' : '#0369a1') + ';font-weight:800;font-size:12px;cursor:pointer;">Task 2 (≥250w)</button>' +
          '</div>' +
        '</div>' +
        '<select id="ielts-wlab-sel" onchange="window._ltaWlabIdx=Number(this.value);window.renderG6Content();" style="width:100%;padding:8px 10px;border:2px solid #7dd3fc;border-radius:10px;font-weight:800;font-size:13px;margin-bottom:9px;">' +
          filtered.map(function(w, k) {
            return '<option value="' + k + '"' + (k === idx ? ' selected' : '') + '>[' + esc(w.task) + ' • ' + esc(w.type) + '] ' + esc(w.title) + '</option>';
          }).join('') +
        '</select>' +
        '<div style="background:#f0f9ff;border-left:4px solid #0284c7;border-radius:9px;padding:9px 11px;font-size:13.5px;font-weight:700;margin-bottom:8px;"><b>📋 Đề bài (' + esc(item.task) + ' — ' + esc(item.type) + '):</b><br/>' + esc(item.prompt) + '</div>' +
        buildWritingInteractiveShell('ielts', item) +
        '<div style="background:#fffbeb;border:1.5px solid #fde68a;border-radius:9px;padding:9px 11px;font-size:13px;margin:9px 0 8px;"><b>📋 Dàn ý chi tiết (Outline):</b><ul style="margin:5px 0 0 18px;padding:0;">' +
          (item.outline || []).map(function(o) { return '<li style="margin:3px 0;">' + esc(o) + '</li>'; }).join('') +
        '</ul></div>' +
        '<div style="margin-bottom:8px;"><b style="font-size:12.5px;color:#0f766e;">💎 Từ vựng Band 8.0+:</b><div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:4px;">' +
          (item.band8_vocab || []).map(function(v) {
            return '<span style="background:#ecfdf5;border:1px solid #6ee7b7;color:#065f46;padding:3px 8px;border-radius:8px;font-size:12px;font-weight:700;"><b>' + esc(v[0]) + '</b>: ' + esc(v[1]) + '</span>';
          }).join('') +
        '</div></div>' +
        '<details style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:10px;padding:9px 11px;">' +
          '<summary style="font-weight:900;color:#1d4ed8;cursor:pointer;font-size:13.5px;">📖 Xem Bài Mẫu Band 8.5 &amp; Phân Tích Cấu Trúc</summary>' +
          '<div style="margin-top:8px;font-size:13.5px;line-height:1.7;white-space:pre-line;color:#0f172a;">' + esc(item.model_essay) + '</div>' +
          '<div style="margin-top:8px;padding:8px 10px;background:#dcfce7;border-left:4px solid #16a34a;border-radius:7px;font-size:12.5px;color:#14532d;font-weight:700;"><b>🔍 Phân tích Band 8.5:</b> ' + esc(item.analysis) + '</div>' +
        '</details>' +
      '</div>';
    }

    if (g === 'vstep' && window.VSTEP_MASTER && Array.isArray(window.VSTEP_MASTER.writing_lab)) {
      var vlist = window.VSTEP_MASTER.writing_lab;
      var vflt = window._ltaWlabFilter || 'all';
      var vfiltered = vflt === 'all' ? vlist : vlist.filter(function(w) { return String(w.task).toLowerCase().indexOf(vflt) !== -1; });
      if (!vfiltered.length) vfiltered = vlist;
      var vidx = (window._ltaWlabIdx || 0) % vfiltered.length;
      var vit = vfiltered[vidx];
      return '<div class="lta-wlab-box" id="vstep-writing-lab">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">' +
          '<strong style="font-size:15px;color:#047857;">✍️ VSTEP Writing Lab — ' + vlist.length + ' Đề Task 1 (Thư/Email) &amp; Task 2 (Luận B1–B2)</strong>' +
          '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
            '<button type="button" onclick="window._ltaWlabFilter=\'all\';window._ltaWlabIdx=0;window.renderG6Content();" style="padding:4px 9px;border-radius:8px;border:1.5px solid #10b981;background:' + (vflt === 'all' ? '#10b981' : '#fff') + ';color:' + (vflt === 'all' ? '#fff' : '#047857') + ';font-weight:800;font-size:12px;cursor:pointer;">Tất cả (' + vlist.length + ')</button>' +
            '<button type="button" onclick="window._ltaWlabFilter=\'task 1\';window._ltaWlabIdx=0;window.renderG6Content();" style="padding:4px 9px;border-radius:8px;border:1.5px solid #10b981;background:' + (vflt === 'task 1' ? '#10b981' : '#fff') + ';color:' + (vflt === 'task 1' ? '#fff' : '#047857') + ';font-weight:800;font-size:12px;cursor:pointer;">Task 1 (≥120w)</button>' +
            '<button type="button" onclick="window._ltaWlabFilter=\'task 2\';window._ltaWlabIdx=0;window.renderG6Content();" style="padding:4px 9px;border-radius:8px;border:1.5px solid #10b981;background:' + (vflt === 'task 2' ? '#10b981' : '#fff') + ';color:' + (vflt === 'task 2' ? '#fff' : '#047857') + ';font-weight:800;font-size:12px;cursor:pointer;">Task 2 (≥250w)</button>' +
            '<button type="button" onclick="if(typeof window.openFreeWritingModal===\'function\')window.openFreeWritingModal(\'VSTEP Writing Practice\');" style="padding:4px 9px;border-radius:8px;border:none;border-bottom:2.5px solid #4c1d95;background:linear-gradient(135deg,#7c3aed,#2563eb);color:#fff;font-weight:800;font-size:12px;cursor:pointer;">✨ Tự Viết &amp; Chấm Văn Phong AI</button>' +
          '</div>' +
        '</div>' +
        '<select id="vstep-wlab-sel" onchange="window._ltaWlabIdx=Number(this.value);window.renderG6Content();" style="width:100%;padding:8px 10px;border:2px solid #6ee7b7;border-radius:10px;font-weight:800;font-size:13px;margin-bottom:9px;">' +
          vfiltered.map(function(w, k) {
            return '<option value="' + k + '"' + (k === vidx ? ' selected' : '') + '>[' + esc(w.task) + ' • ' + esc(w.type) + '] ' + esc(w.title) + '</option>';
          }).join('') +
        '</select>' +
        '<div style="background:#ecfdf5;border-left:4px solid #059669;border-radius:9px;padding:9px 11px;font-size:13.5px;font-weight:700;margin-bottom:8px;"><b>📋 Đề bài (' + esc(vit.task) + '):</b><br/>' + esc(vit.prompt) + '</div>' +
        buildWritingInteractiveShell('vstep', vit) +
        '<div style="margin:9px 0 8px;"><b style="font-size:12.5px;color:#047857;">💎 Cụm từ ăn điểm B1–B2:</b><div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:4px;">' +
          (vit.useful_phrases || []).map(function(v) {
            return '<span style="background:#f0fdf4;border:1px solid #86efac;color:#166534;padding:3px 8px;border-radius:8px;font-size:12px;font-weight:700;"><b>' + esc(v[0]) + '</b>: ' + esc(v[1]) + '</span>';
          }).join('') +
        '</div></div>' +
        '<details style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:10px;padding:9px 11px;">' +
          '<summary style="font-weight:900;color:#047857;cursor:pointer;font-size:13.5px;">📖 Xem Bài Mẫu Đạt B1 vs Đạt B2–C1 &amp; So Sánh Tiêu Chí</summary>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:8px;margin-top:8px;">' +
            '<div style="background:#fffbeb;border:1.5px solid #fcd34d;border-radius:10px;padding:9px 11px;"><b style="color:#b45309;">📘 Bài Mẫu Đạt B1:</b><div style="margin-top:6px;font-size:13px;line-height:1.65;white-space:pre-line;">' + esc(vit.b1_model) + '</div></div>' +
            '<div style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:10px;padding:9px 11px;"><b style="color:#15803d;">🏆 Bài Mẫu Đạt B2–C1:</b><div style="margin-top:6px;font-size:13px;line-height:1.65;white-space:pre-line;">' + esc(vit.b2_model) + '</div></div>' +
          '</div>' +
          '<div style="margin-top:8px;padding:8px 10px;background:#e0f2fe;border-left:4px solid #0284c7;border-radius:7px;font-size:12.5px;color:#0c4a6e;font-weight:700;"><b>🔍 So sánh tiêu chí B1 vs B2:</b> ' + esc(vit.analysis) + '</div>' +
        '</details>' +
      '</div>';
    }
    return '';
  };

  // ==================== 4. SPEAKING SIMULATORS (2-PHASE AUTO CUE CARD + NOTES + AI MIC + REPLAY) ====================
  window._ltaSimPart = 2; // Default to Part 2 Cue Card on IELTS so students immediately see 1m/2m simulator, switchable 1/2/3
  window._ltaCueTimer = null;
  window._ltaCuePhase = 'prep';
  window._ltaCueSec = 60;
  window._ltaCueSampleRef = '';

  window.ltaCueTimerAction = function(mode) {
    if (window._ltaCueTimer) { clearInterval(window._ltaCueTimer); window._ltaCueTimer = null; }
    var disp = document.getElementById('ielts-cue-timer');
    var lbl = document.getElementById('ielts-cue-phase');
    var notesWrap = document.getElementById('ielts-cue-notes-wrap');
    var notesEl = document.getElementById('ielts-cue-notes');
    if (mode === 'stop') {
      if (lbl) lbl.textContent = '⏹️ Đã dừng đồng hồ Cue Card';
      return;
    }
    window._ltaCuePhase = (mode === 'speak') ? 'speak' : 'prep';
    window._ltaCueSec = (mode === 'speak') ? 120 : 60;

    var update = function() {
      if (disp) {
        disp.textContent = fmtMMSS(window._ltaCueSec);
        disp.style.color = window._ltaCuePhase === 'speak' ? '#dc2626' : '#5b21b6';
      }
      if (lbl) {
        lbl.textContent = window._ltaCuePhase === 'prep'
          ? '⏱️ Giai đoạn 1: 01:00 Chuẩn bị (Ghi chú ý chính bên dưới)'
          : '🎤 Giai đoạn 2: 02:00 Nói & Ghi Âm (Đang bật Micro AI)';
      }
      if (notesWrap) {
        notesWrap.style.borderColor = window._ltaCuePhase === 'prep' ? '#0ea5e9' : '#f59e0b';
      }
    };

    if (window._ltaCuePhase === 'prep' && notesEl) {
      try { notesEl.focus(); } catch (e) {}
    } else if (window._ltaCuePhase === 'speak' && typeof window.startG6SpeechCheck === 'function') {
      try { window.startG6SpeechCheck(window._ltaCueSampleRef || '', 'g6-spk-result'); } catch (e) {}
    }

    update();
    window._ltaCueTimer = setInterval(function() {
      window._ltaCueSec--;
      update();
      if (window._ltaCueSec <= 0) {
        if (window._ltaCuePhase === 'prep') {
          window._ltaCuePhase = 'speak';
          window._ltaCueSec = 120;
          update();
          if (typeof window.startG6SpeechCheck === 'function') {
            try { window.startG6SpeechCheck(window._ltaCueSampleRef || '', 'g6-spk-result'); } catch (e) {}
          }
        } else {
          clearInterval(window._ltaCueTimer);
          window._ltaCueTimer = null;
          if (lbl) lbl.textContent = '✅ Hết giờ 02:00 Phần Nói Part 2! Em có thể bấm 🎧 Nghe Lại Giọng Em.';
        }
      }
    }, 1000);
  };

  window.ltaRenderSpeakingSimHtml = function(grade, nd) {
    var g = String(grade || '');
    var sp = nd && nd.speak;
    if (!sp) return '';
    var p = window._ltaSimPart || 1;

    if (g === 'ielts') {
      var p1 = Array.isArray(sp.ielts_part1) ? sp.ielts_part1 : [];
      var p2 = sp.ielts_part2 || { cue: sp.free_topic || '', bullets: [], sample: sp.para || '', vi: sp.para_vi || '' };
      var p3 = Array.isArray(sp.ielts_part3) ? sp.ielts_part3 : [];
      window._ltaCueSampleRef = String(p2.sample || '');
      var tabs = '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:10px;">' +
        '<button type="button" id="ielts-sp-tab-1" onclick="window._ltaSimPart=1;if(typeof window._renderIelts3Tier===\'function\'&&String(window.curGMasterGrade)===\'ielts\')window._renderIelts3Tier();else window.renderG6Content();" style="padding:8px 5px;border-radius:10px;border:2px solid #06b6d4;background:' + (p === 1 ? '#06b6d4' : '#ecfeff') + ';color:' + (p === 1 ? '#fff' : '#164e63') + ';font-weight:900;font-size:12.5px;cursor:pointer;">Part 1: Phỏng Vấn</button>' +
        '<button type="button" id="ielts-sp-tab-2" onclick="window._ltaSimPart=2;if(typeof window._renderIelts3Tier===\'function\'&&String(window.curGMasterGrade)===\'ielts\')window._renderIelts3Tier();else window.renderG6Content();" style="padding:8px 5px;border-radius:10px;border:2px solid #06b6d4;background:' + (p === 2 ? '#06b6d4' : '#ecfeff') + ';color:' + (p === 2 ? '#fff' : '#164e63') + ';font-weight:900;font-size:12.5px;cursor:pointer;">Part 2: Cue Card (1p+2p)</button>' +
        '<button type="button" id="ielts-sp-tab-3" onclick="window._ltaSimPart=3;if(typeof window._renderIelts3Tier===\'function\'&&String(window.curGMasterGrade)===\'ielts\')window._renderIelts3Tier();else window.renderG6Content();" style="padding:8px 5px;border-radius:10px;border:2px solid #06b6d4;background:' + (p === 3 ? '#06b6d4' : '#ecfeff') + ';color:' + (p === 3 ? '#fff' : '#164e63') + ';font-weight:900;font-size:12.5px;cursor:pointer;">Part 3: Thảo Luận Sâu</button>' +
      '</div>';
      var content = '';
      if (p === 1) {
        content = p1.map(function(it, i) {
          var safeSample = String(it.sample || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
          return '<div style="background:#f8fafc;border:1.5px solid #bae6fd;border-left:4px solid #0284c7;border-radius:11px;padding:10px 12px;margin-bottom:8px;">' +
            '<div style="font-weight:900;color:#0f172a;font-size:14.5px;margin-bottom:4px;">Q' + (i + 1) + ': ' + esc(it.q) + '</div>' +
            '<div style="font-size:13px;color:#334155;margin-bottom:4px;"><b>💡 Gợi ý Band 8.0:</b> ' + esc(it.sample) + '</div>' +
            '<div style="font-size:12px;color:#64748b;margin-bottom:7px;">🇻🇳 ' + esc(it.vi) + '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
              '<button type="button" class="g6-spk-mini-btn" onclick="window._sayG6(\'' + safeSample + '\',0.92)">🔊 Nghe mẫu</button>' +
              '<button type="button" class="g6-spk-mini-btn is-stop" onclick="window.stopG6Audio()">⏹️ Dừng</button>' +
              '<button type="button" class="g6-spk-mini-btn is-mic" onclick="startG6SpeechCheck(\'' + safeSample + '\',\'g6-spk-result\')">🎤 Thu âm chấm AI</button>' +
              '<button type="button" class="g6-spk-mini-btn is-vi" onclick="window.g6ReplayOwnVoice()">🎧 Nghe Lại Giọng Em</button>' +
            '</div></div>';
        }).join('');
      } else if (p === 2) {
        var safeP2 = String(p2.sample || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
        content = '<div class="lta-cue-card-shell" style="background:linear-gradient(180deg,#fffbeb,#ffffff);border:2.5px solid #f59e0b;border-bottom:5px solid #d97706;border-radius:15px;padding:14px;">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">' +
            '<div style="flex:1;min-width:220px;"><div style="font-size:11.5px;font-weight:900;color:#b45309;text-transform:uppercase;letter-spacing:0.4px;">🎴 IELTS SPEAKING PART 2 — CUE CARD CHUẨN THI THẬT</div><div style="font-size:16px;font-weight:900;color:#0f172a;margin-top:2px;">' + esc(p2.cue) + '</div></div>' +
            '<div style="background:#f5f3ff;border:2px solid #8b5cf6;border-bottom:4px solid #6d28d9;border-radius:13px;padding:8px 13px;text-align:center;min-width:210px;">' +
              '<div id="ielts-cue-phase" style="font-size:11.2px;font-weight:800;color:#6d28d9;">⏱️ 01:00 Chuẩn bị → Tự chuyển 02:00 Nói</div>' +
              '<div id="ielts-cue-timer" style="font-size:26px;font-weight:900;color:#5b21b6;line-height:1.15;margin:2px 0;">01:00</div>' +
              '<div style="display:flex;gap:5px;margin-top:4px;justify-content:center;flex-wrap:wrap;">' +
                '<button type="button" id="btn-cue-prep" onclick="window.ltaCueTimerAction(\'prep\')" style="background:#0ea5e9;color:#fff;border:none;border-bottom:3px solid #0369a1;border-radius:7px;padding:4px 9px;font-size:11.2px;font-weight:800;cursor:pointer;">⏱️ 1p Chuẩn Bị</button>' +
                '<button type="button" id="btn-cue-speak" onclick="window.ltaCueTimerAction(\'speak\')" style="background:#dc2626;color:#fff;border:none;border-bottom:3px solid #991b1b;border-radius:7px;padding:4px 9px;font-size:11.2px;font-weight:800;cursor:pointer;">🎤 2p Nói &amp; Ghi Âm</button>' +
                '<button type="button" onclick="window.ltaCueTimerAction(\'stop\')" style="background:#e2e8f0;color:#334155;border:none;border-radius:7px;padding:4px 8px;font-size:11.2px;font-weight:800;cursor:pointer;">⏹️</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div style="background:#fff;border:1.5px solid #fde68a;border-left:4px solid #f59e0b;border-radius:10px;padding:10px 12px;margin-bottom:9px;font-size:13.5px;font-weight:700;">' +
            '<div style="font-size:11.8px;color:#b45309;margin-bottom:4px;">You should say:</div>' +
            (p2.bullets || []).map(function(b) { return '<div style="margin:3px 0;">• ' + esc(b) + '</div>'; }).join('') +
          '</div>' +
          '<div id="ielts-cue-notes-wrap" style="background:#f0f9ff;border:2px dashed #0ea5e9;border-radius:11px;padding:9px 11px;margin-bottom:10px;">' +
            '<label for="ielts-cue-notes" style="display:block;font-size:12px;font-weight:900;color:#0369a1;margin-bottom:4px;">📝 Ô Ghi Chú Nháp (1 Phút Chuẩn Bị — Gõ nhanh từ khóa / ý chính trước khi nói):</label>' +
            '<textarea id="ielts-cue-notes" rows="3" placeholder="- Main topic / Who / Where...\n- Key details & 2-3 academic collocations...\n- Personal feeling & conclusion..." style="width:100%;box-sizing:border-box;padding:8px 10px;border:1.5px solid #7dd3fc;border-radius:9px;font-family:\'Lexend\',sans-serif;font-size:13px;line-height:1.5;"></textarea>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:9px;">' +
            '<button type="button" class="g6-spk-mini-btn is-mic" onclick="startG6SpeechCheck(\'' + safeP2 + '\',\'g6-spk-result\')">🎤 Thu Âm Part 2 (AI Chấm)</button>' +
            '<button type="button" class="g6-spk-mini-btn is-vi" onclick="window.g6ReplayOwnVoice()">🎧 Nghe Lại Giọng Em</button>' +
            '<button type="button" class="g6-spk-mini-btn" onclick="window._sayG6(\'' + safeP2 + '\',0.90)">🔊 Nghe Mẫu Band 8.5</button>' +
            '<button type="button" class="g6-spk-mini-btn is-stop" onclick="window.stopG6Audio()">⏹️ Dừng</button>' +
          '</div>' +
          '<details style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:9px;padding:8px 10px;"><summary style="font-weight:800;color:#15803d;cursor:pointer;">📖 Xem Bài Nói Mẫu Band 8.5</summary><p style="font-size:13.5px;line-height:1.65;margin:6px 0 4px;">' + esc(p2.sample) + '</p><p style="font-size:12.5px;color:#475569;margin:0;">🇻🇳 ' + esc(p2.vi) + '</p></details>' +
        '</div>';
      } else {
        content = p3.map(function(it, i) {
          var safeP3 = String(it.idea_en || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
          return '<div style="background:#f5f3ff;border:1.5px solid #ddd6fe;border-left:4px solid #7c3aed;border-radius:11px;padding:10px 12px;margin-bottom:8px;">' +
            '<div style="font-weight:900;color:#4c1d95;font-size:14.5px;margin-bottom:4px;">Discussion ' + (i + 1) + ': ' + esc(it.q) + '</div>' +
            '<div style="font-size:13px;color:#1e293b;margin-bottom:4px;"><b>🎯 Band 8.5 Analytical Idea:</b> ' + esc(it.idea_en) + '</div>' +
            '<div style="font-size:12px;color:#64748b;margin-bottom:7px;">🇻🇳 ' + esc(it.idea_vi) + '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
              '<button type="button" class="g6-spk-mini-btn" onclick="window._sayG6(\'' + safeP3 + '\',0.90)">🔊 Nghe mẫu</button>' +
              '<button type="button" class="g6-spk-mini-btn is-stop" onclick="window.stopG6Audio()">⏹️ Dừng</button>' +
              '<button type="button" class="g6-spk-mini-btn is-mic" onclick="startG6SpeechCheck(\'' + safeP3 + '\',\'g6-spk-result\')">🎤 Thu âm chấm AI</button>' +
              '<button type="button" class="g6-spk-mini-btn is-vi" onclick="window.g6ReplayOwnVoice()">🎧 Nghe Lại Giọng Em</button>' +
            '</div></div>';
        }).join('');
      }
      return '<div class="lta-sim-box" id="ielts-speaking-sim">' + tabs + content + '</div>';
    }

    if (g === 'vstep' && sp.vstep_speaking) {
      var vs = sp.vstep_speaking;
      var vtabs = '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:10px;">' +
        '<button type="button" onclick="window._ltaSimPart=1;window.renderG6Content();" style="padding:8px 5px;border-radius:10px;border:2px solid #10b981;background:' + (p === 1 ? '#10b981' : '#ecfdf5') + ';color:' + (p === 1 ? '#fff' : '#065f46') + ';font-weight:900;font-size:12.5px;cursor:pointer;">Part 1: Social Interaction</button>' +
        '<button type="button" onclick="window._ltaSimPart=2;window.renderG6Content();" style="padding:8px 5px;border-radius:10px;border:2px solid #10b981;background:' + (p === 2 ? '#10b981' : '#ecfdf5') + ';color:' + (p === 2 ? '#fff' : '#065f46') + ';font-weight:900;font-size:12.5px;cursor:pointer;">Part 2: Solution Discussion</button>' +
        '<button type="button" onclick="window._ltaSimPart=3;window.renderG6Content();" style="padding:8px 5px;border-radius:10px;border:2px solid #10b981;background:' + (p === 3 ? '#10b981' : '#ecfdf5') + ';color:' + (p === 3 ? '#fff' : '#065f46') + ';font-weight:900;font-size:12.5px;cursor:pointer;">Part 3: Topic Mind Map</button>' +
      '</div>';
      var vbody = '';
      if (p === 1 && vs.part1) {
        vbody = '<div style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:11px;padding:11px;">' +
          '<div style="font-weight:900;color:#065f46;margin-bottom:6px;">💬 Topic 1: ' + esc(vs.part1.topic1) + '</div>' +
          '<ul style="margin:0 0 8px 18px;font-size:13.5px;font-weight:700;">' + (vs.part1.qs1 || []).map(function(q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ul>' +
          '<div style="font-weight:900;color:#065f46;margin-bottom:6px;">💬 Topic 2: ' + esc(vs.part1.topic2) + '</div>' +
          '<ul style="margin:0 0 8px 18px;font-size:13.5px;font-weight:700;">' + (vs.part1.qs2 || []).map(function(q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ul>' +
          '<div style="font-size:12.5px;color:#0f766e;background:#fff;padding:7px 9px;border-radius:8px;margin-bottom:8px;"><b>💡 Mẹo ăn điểm B2:</b> ' + esc(vs.part1.sample_tips) + '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
            '<button type="button" class="g6-spk-mini-btn is-mic" onclick="startG6SpeechCheck(\'\',\'g6-free-transcript\')">🎤 Thu âm Part 1</button>' +
            '<button type="button" class="g6-spk-mini-btn is-vi" onclick="window.g6ReplayOwnVoice()">🎧 Nghe Lại Giọng Em</button>' +
          '</div><div id="g6-free-transcript" style="display:none;margin-top:8px;background:#fff;border:1px solid #cbd5e1;border-radius:8px;padding:8px;"></div></div>';
      } else if (p === 2 && vs.part2) {
        var safeV2 = String(vs.part2.sample || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
        window._ltaCueSampleRef = String(vs.part2.sample || '');
        vbody = '<div style="background:#fffbeb;border:2px solid #f59e0b;border-radius:12px;padding:12px;">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">' +
            '<div style="font-weight:900;color:#92400e;font-size:14.5px;flex:1;min-width:200px;">🎯 Situation: ' + esc(vs.part2.situation) + '</div>' +
            '<div style="background:#f5f3ff;border:2px solid #8b5cf6;border-radius:11px;padding:6px 11px;text-align:center;">' +
              '<div id="ielts-cue-phase" style="font-size:10.8px;font-weight:800;color:#6d28d9;">⏱️ 1p Chuẩn bị → 2p Thảo luận</div>' +
              '<div id="ielts-cue-timer" style="font-size:22px;font-weight:900;color:#5b21b6;">01:00</div>' +
              '<div style="display:flex;gap:4px;justify-content:center;margin-top:3px;">' +
                '<button type="button" onclick="window.ltaCueTimerAction(\'prep\')" style="background:#0ea5e9;color:#fff;border:none;border-radius:6px;padding:3px 7px;font-size:11px;font-weight:800;cursor:pointer;">⏱️ 1p</button>' +
                '<button type="button" onclick="window.ltaCueTimerAction(\'speak\')" style="background:#dc2626;color:#fff;border:none;border-radius:6px;padding:3px 7px;font-size:11px;font-weight:800;cursor:pointer;">🎤 2p</button>' +
                '<button type="button" onclick="window.ltaCueTimerAction(\'stop\')" style="background:#e2e8f0;color:#334155;border:none;border-radius:6px;padding:3px 6px;font-size:11px;font-weight:800;cursor:pointer;">⏹️</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:6px;margin-bottom:9px;">' +
            (vs.part2.options || []).map(function(op, idx) {
              return '<div style="background:#fff;border:2px solid #fcd34d;border-radius:9px;padding:8px;font-weight:800;font-size:13px;text-align:center;">Option ' + (idx + 1) + ': ' + esc(op) + '</div>';
            }).join('') +
          '</div>' +
          '<div id="ielts-cue-notes-wrap" style="background:#f0f9ff;border:2px dashed #0ea5e9;border-radius:10px;padding:8px 10px;margin-bottom:8px;">' +
            '<textarea id="ielts-cue-notes" rows="2" placeholder="Ghi chú nhanh: Chọn Option nào? Lý do chọn & lý do loại 2 phương án còn lại..." style="width:100%;box-sizing:border-box;padding:7px 9px;border:1.5px solid #7dd3fc;border-radius:8px;font-family:\'Lexend\',sans-serif;font-size:12.8px;"></textarea>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">' +
            '<button type="button" class="g6-spk-mini-btn" onclick="window._sayG6(\'' + safeV2 + '\',0.90)">🔊 Nghe Mẫu B2</button>' +
            '<button type="button" class="g6-spk-mini-btn is-stop" onclick="window.stopG6Audio()">⏹️ Dừng</button>' +
            '<button type="button" class="g6-spk-mini-btn is-mic" onclick="startG6SpeechCheck(\'' + safeV2 + '\',\'g6-spk-result\')">🎤 Thu Âm Part 2 (AI Chấm)</button>' +
            '<button type="button" class="g6-spk-mini-btn is-vi" onclick="window.g6ReplayOwnVoice()">🎧 Nghe Lại Giọng Em</button>' +
          '</div>' +
          '<details open style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:9px;padding:8px 10px;"><summary style="font-weight:800;color:#15803d;cursor:pointer;">📖 Bài Mẫu Chọn 1 – Bác Bỏ 2 (B2)</summary><p style="font-size:13.5px;line-height:1.65;margin:6px 0 4px;">' + esc(vs.part2.sample) + '</p><p style="font-size:12.5px;color:#475569;margin:0;">🇻🇳 ' + esc(vs.part2.vi) + '</p></details></div>';
      } else if (vs.part3) {
        var safeV3 = String(vs.part3.sample || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
        vbody = '<div style="background:#f0fdf4;border:2px solid #10b981;border-radius:11px;padding:11px;">' +
          '<div style="font-weight:900;color:#065f46;font-size:13px;text-transform:uppercase;">🧠 Part 3: Topic Development (Sơ Đồ Tư Duy VSTEP)</div>' +
          '<div class="vstep-mindmap">' +
            '<div class="vstep-mm-center">🎯 ' + esc(vs.part3.topic) + '</div>' +
            (vs.part3.branches || []).map(function(br, i) { return '<div class="vstep-mm-branch">🌿 Ý ' + (i + 1) + ': ' + esc(br) + '</div>'; }).join('') +
            '<div class="vstep-mm-branch" style="border-style:dashed;">✨ Your own idea: ' + esc(vs.part3.own_idea || 'Thêm quan điểm cá nhân') + '</div>' +
          '</div>' +
          '<div style="background:#fff;border:1px solid #a7f3d0;border-radius:9px;padding:8px 10px;margin-bottom:8px;font-size:13px;"><b>❓ Follow-up Questions:</b><ul style="margin:4px 0 0 18px;">' +
            (vs.part3.followups || []).map(function(fq) { return '<li>' + esc(fq) + '</li>'; }).join('') +
          '</ul></div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">' +
            '<button type="button" class="g6-spk-mini-btn" onclick="window._sayG6(\'' + safeV3 + '\',0.90)">🔊 Nghe Mẫu B2</button>' +
            '<button type="button" class="g6-spk-mini-btn is-stop" onclick="window.stopG6Audio()">⏹️ Dừng</button>' +
            '<button type="button" class="g6-spk-mini-btn is-mic" onclick="startG6SpeechCheck(\'' + safeV3 + '\',\'g6-spk-result\')">🎤 Thu Âm Part 3 (AI Chấm)</button>' +
            '<button type="button" class="g6-spk-mini-btn is-vi" onclick="window.g6ReplayOwnVoice()">🎧 Nghe Lại Giọng Em</button>' +
          '</div>' +
          '<details open style="background:#fff;border:1.5px solid #86efac;border-radius:9px;padding:8px 10px;"><summary style="font-weight:800;color:#15803d;cursor:pointer;">📖 Bài Nói Mẫu Part 3 (B2)</summary><p style="font-size:13.5px;line-height:1.65;margin:6px 0 4px;">' + esc(vs.part3.sample) + '</p><p style="font-size:12.5px;color:#475569;margin:0;">🇻🇳 ' + esc(vs.part3.vi) + '</p></details></div>';
      }
      return '<div class="lta-sim-box" id="vstep-speaking-sim">' + vtabs + vbody + '</div>';
    }
    return '';
  };

  // ==================== 5. DIGITAL SAT BLUEBOOK ELIMINATOR & 2-MODULE TOOLBAR ====================
  window.curSatElim = {};
  window.curSatModule = 'all';

  window.ltaToggleSatElim = function(qi, oi) {
    var k = qi + '_' + oi;
    window.curSatElim[k] = !window.curSatElim[k];
    var wrap = document.getElementById('sat-opt-wrap-' + qi + '-' + oi);
    var btn = document.getElementById('sat-elim-btn-' + qi + '-' + oi);
    if (wrap) wrap.classList.toggle('is-eliminated', !!window.curSatElim[k]);
    if (btn) {
      btn.classList.toggle('is-on', !!window.curSatElim[k]);
      btn.textContent = window.curSatElim[k] ? '↩' : '⊘';
      btn.title = window.curSatElim[k] ? 'Khôi phục phương án này' : 'Loại trừ phương án sai (Bluebook)';
    }
  };

  window.ltaSetSatModule = function(mod) {
    window.curSatModule = mod || 'all';
    if (mod === 'm1' || mod === 'm2') window.g6ExamSec = 1920; // 32 min per module
    else window.g6ExamSec = 3840; // 64 min full 2 modules
    if (typeof window.renderG6Content === 'function') window.renderG6Content();
  };

  window.ltaRenderSatToolbar = function(nd, ex) {
    var qs = (ex && Array.isArray(ex.questions)) ? ex.questions : [];
    var has2Mods = qs.some(function(q) { return q.sec === 'sat_mod1'; }) && qs.some(function(q) { return q.sec === 'sat_mod2'; });
    var cm = window.curSatModule || 'all';
    var modBtns = has2Mods
      ? ('<div style="display:flex;flex-wrap:wrap;gap:5px;">' +
          '<button type="button" class="sat-mod-pill' + (cm === 'm1' ? ' is-active' : '') + '" onclick="window.ltaSetSatModule(\'m1\')">📘 Module 1 (27 câu • 32p)</button>' +
          '<button type="button" class="sat-mod-pill' + (cm === 'm2' ? ' is-active' : '') + '" onclick="window.ltaSetSatModule(\'m2\')">🚀 Module 2 Adaptive (27 câu • 32p)</button>' +
          '<button type="button" class="sat-mod-pill' + (cm === 'all' ? ' is-active' : '') + '" onclick="window.ltaSetSatModule(\'all\')">🎯 Cả 2 Module (54 câu • 64p)</button>' +
        '</div>')
      : '<span style="font-size:12px;font-weight:800;color:#1e3a8a;">📝 Chế độ Digital SAT Bluebook</span>';
    return '<div id="sat-module-bar" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;background:linear-gradient(135deg,#eef2ff,#e0e7ff);border:2px solid #818cf8;border-bottom:4px solid #4338ca;border-radius:13px;padding:9px 12px;margin-bottom:9px;">' +
      modBtns +
      '<span style="font-size:11.8px;font-weight:800;color:#312e81;background:#fff;border:1.5px solid #a5b4fc;padding:3px 9px;border-radius:99px;">⊘ Bấm nút Loại trừ cạnh A/B/C/D để gạch bỏ đáp án nhiễu</span>' +
    '</div>';
  };

  // ==================== 6. TOEIC PART 1-7 QUICK SWITCHER ====================
  window.ltaRenderToeicPartBar = function() {
    var rm = window.G6_ROADMAP || [];
    if (!rm.length) return '';
    var cur = window.curG6Node || 0;
    return '<div id="toeic-part-bar" style="display:flex;flex-wrap:wrap;align-items:center;gap:5px;background:linear-gradient(135deg,#fff7ed,#ffedd5);border:2px solid #fb923c;border-bottom:4px solid #ea580c;border-radius:13px;padding:8px 11px;margin-bottom:9px;">' +
      '<span style="font-size:12px;font-weight:900;color:#9a3412;margin-right:4px;">💼 Chọn nhanh TOEIC:</span>' +
      [0, 1, 2, 3, 4, 5, 6].map(function(i) {
        if (!rm[i]) return '';
        var act = (cur === i);
        return '<button type="button" onclick="window.selectG6Node(' + i + ');window.selectG6Tab(2);" style="padding:4px 9px;border-radius:8px;border:1.5px solid ' + (act ? '#ea580c' : '#fdba74') + ';background:' + (act ? '#ea580c' : '#fff') + ';color:' + (act ? '#fff' : '#9a3412') + ';font-weight:800;font-size:11.8px;cursor:pointer;">Part ' + (i + 1) + (i < 4 ? ' (L)' : ' (R)') + '</button>';
      }).join('') +
      (rm[7] ? ('<button type="button" onclick="window.selectG6Node(7);window.selectG6Tab(2);" style="padding:4px 10px;border-radius:8px;border:1.5px solid #0284c7;background:' + (cur >= 7 ? '#0284c7' : '#e0f2fe') + ';color:' + (cur >= 7 ? '#fff' : '#0369a1') + ';font-weight:900;font-size:11.8px;cursor:pointer;">🎯 Đề Tổng Hợp (P1–7 • /990)</button>') : '') +
    '</div>';
  };
})();
