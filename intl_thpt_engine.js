/**
 * intl_thpt_engine.js (v95)
 * International Certificates & High School Extensions:
 * - Official Score Converters: IELTS Band (4.0-9.0), Digital SAT RW (200-800), VSTEP (B1/B2/C1), TOEIC (10-990)
 * - Infinite Exam Generators: Đại Học (40Q/50p), IELTS (24Q), VSTEP (52Q = 12L+40R), Digital SAT (54Q/2 Modules/64p), TOEIC (40Q P1-7 & 30Q P5)
 * - Interactive Writing Labs: IELTS Writing Lab (20 prompts Task 1 & Task 2) & VSTEP Writing Lab (20 prompts B1/B2)
 * - Interactive Speaking Simulators: IELTS Speaking 3 Parts (1-min prep + 2-min speak timer) & VSTEP Speaking 3 Parts (Visual Mind Map)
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
        detail: 'Quy đổi học thuật IELTS Academic (Band 4.0 – 9.0)',
        color: '#0369a1'
      };
    }

    if (g === 'sat') {
      var sat = Math.min(800, Math.max(200, 200 + Math.round(pct * 60) * 10));
      return {
        cert: 'Digital SAT (RW)',
        value: String(sat),
        label: 'Digital SAT Reading & Writing: ' + sat + ' / 800',
        shortBadge: '🇺🇸 SAT ' + sat + ' / 800',
        detail: 'Quy đổi chuẩn College Board Digital SAT RW (200 – 800 điểm)',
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
      var toeicScore = 10, subTxt = '';
      if (lTot > 0 && rTot > 0) {
        var lSc = Math.min(495, Math.max(5, Math.round((5 + (lOk / lTot) * 490) / 5) * 5));
        var rSc = Math.min(495, Math.max(5, Math.round((5 + (rOk / rTot) * 490) / 5) * 5));
        toeicScore = lSc + rSc;
        subTxt = 'Listening ' + lSc + '/495 • Reading ' + rSc + '/495';
      } else {
        toeicScore = Math.min(990, Math.max(10, Math.round((10 + pct * 980) / 5) * 5));
      }
      return {
        cert: 'TOEIC',
        value: String(toeicScore),
        label: 'TOEIC ' + toeicScore + ' / 990' + (subTxt ? (' (' + subTxt + ')') : ''),
        shortBadge: '💼 TOEIC ' + toeicScore + ' / 990',
        detail: 'Quy đổi chuẩn ETS TOEIC Listening & Reading (10 – 990 điểm)',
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
    return { title: 'Đề ' + cStr + tStr + ' • Thực Chiến Thi Đại Học Tự Sinh (GDPT 2018 • ' + all40.length + ' Câu / 50 Phút)', isFullYear: false, durationSec: 3000, audio: '', questions: all40 };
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

  // ==================== 3. WRITING LABS (IELTS 20 PROMPTS & VSTEP 20 PROMPTS) ====================
  window._ltaWlabFilter = 'all';
  window._ltaWlabIdx = 0;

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
          '<strong style="font-size:15px;color:#0369a1;">✍️ IELTS Writing Lab — Kho ' + list.length + ' Đề Task 1 &amp; Task 2 (Band 8.5)</strong>' +
          '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
            '<button type="button" onclick="window._ltaWlabFilter=\'all\';window._ltaWlabIdx=0;window.renderG6Content();" style="padding:4px 9px;border-radius:8px;border:1.5px solid #0ea5e9;background:' + (flt === 'all' ? '#0ea5e9' : '#fff') + ';color:' + (flt === 'all' ? '#fff' : '#0369a1') + ';font-weight:800;font-size:12px;cursor:pointer;">Tất cả (' + list.length + ')</button>' +
            '<button type="button" onclick="window._ltaWlabFilter=\'task 1\';window._ltaWlabIdx=0;window.renderG6Content();" style="padding:4px 9px;border-radius:8px;border:1.5px solid #0ea5e9;background:' + (flt === 'task 1' ? '#0ea5e9' : '#fff') + ';color:' + (flt === 'task 1' ? '#fff' : '#0369a1') + ';font-weight:800;font-size:12px;cursor:pointer;">Task 1</button>' +
            '<button type="button" onclick="window._ltaWlabFilter=\'task 2\';window._ltaWlabIdx=0;window.renderG6Content();" style="padding:4px 9px;border-radius:8px;border:1.5px solid #0ea5e9;background:' + (flt === 'task 2' ? '#0ea5e9' : '#fff') + ';color:' + (flt === 'task 2' ? '#fff' : '#0369a1') + ';font-weight:800;font-size:12px;cursor:pointer;">Task 2</button>' +
          '</div>' +
        '</div>' +
        '<select id="ielts-wlab-sel" onchange="window._ltaWlabIdx=Number(this.value);window.renderG6Content();" style="width:100%;padding:8px 10px;border:2px solid #7dd3fc;border-radius:10px;font-weight:800;font-size:13px;margin-bottom:9px;">' +
          filtered.map(function(w, k) {
            return '<option value="' + k + '"' + (k === idx ? ' selected' : '') + '>[' + esc(w.task) + ' • ' + esc(w.type) + '] ' + esc(w.title) + '</option>';
          }).join('') +
        '</select>' +
        '<div style="background:#f0f9ff;border-left:4px solid #0284c7;border-radius:9px;padding:9px 11px;font-size:13.5px;font-weight:700;margin-bottom:8px;"><b>📋 Đề bài (' + esc(item.task) + ' — ' + esc(item.type) + '):</b><br/>' + esc(item.prompt) + '</div>' +
        '<div style="background:#fffbeb;border:1.5px solid #fde68a;border-radius:9px;padding:9px 11px;font-size:13px;margin-bottom:8px;"><b>🧭 Dàn ý chi tiết (Outline):</b><ul style="margin:5px 0 0 18px;padding:0;">' +
          (item.outline || []).map(function(o) { return '<li style="margin:3px 0;">' + esc(o) + '</li>'; }).join('') +
        '</ul></div>' +
        '<div style="margin-bottom:8px;"><b style="font-size:12.5px;color:#0f766e;">💎 Từ vựng Band 8.0+:</b><div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:4px;">' +
          (item.band8_vocab || []).map(function(v) {
            return '<span style="background:#ecfdf5;border:1px solid #6ee7b7;color:#065f46;padding:3px 8px;border-radius:8px;font-size:12px;font-weight:700;"><b>' + esc(v[0]) + '</b>: ' + esc(v[1]) + '</span>';
          }).join('') +
        '</div></div>' +
        '<details open style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:10px;padding:9px 11px;">' +
          '<summary style="font-weight:900;color:#1d4ed8;cursor:pointer;font-size:13.5px;">📖 Bài Mẫu Band 8.5 &amp; Phân Tích Cấu Trúc</summary>' +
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
            '<button type="button" onclick="window._ltaWlabFilter=\'task 1\';window._ltaWlabIdx=0;window.renderG6Content();" style="padding:4px 9px;border-radius:8px;border:1.5px solid #10b981;background:' + (vflt === 'task 1' ? '#10b981' : '#fff') + ';color:' + (vflt === 'task 1' ? '#fff' : '#047857') + ';font-weight:800;font-size:12px;cursor:pointer;">Task 1 (Email)</button>' +
            '<button type="button" onclick="window._ltaWlabFilter=\'task 2\';window._ltaWlabIdx=0;window.renderG6Content();" style="padding:4px 9px;border-radius:8px;border:1.5px solid #10b981;background:' + (vflt === 'task 2' ? '#10b981' : '#fff') + ';color:' + (vflt === 'task 2' ? '#fff' : '#047857') + ';font-weight:800;font-size:12px;cursor:pointer;">Task 2 (Luận)</button>' +
          '</div>' +
        '</div>' +
        '<select id="vstep-wlab-sel" onchange="window._ltaWlabIdx=Number(this.value);window.renderG6Content();" style="width:100%;padding:8px 10px;border:2px solid #6ee7b7;border-radius:10px;font-weight:800;font-size:13px;margin-bottom:9px;">' +
          vfiltered.map(function(w, k) {
            return '<option value="' + k + '"' + (k === vidx ? ' selected' : '') + '>[' + esc(w.task) + ' • ' + esc(w.type) + '] ' + esc(w.title) + '</option>';
          }).join('') +
        '</select>' +
        '<div style="background:#ecfdf5;border-left:4px solid #059669;border-radius:9px;padding:9px 11px;font-size:13.5px;font-weight:700;margin-bottom:8px;"><b>📋 Đề bài (' + esc(vit.task) + '):</b><br/>' + esc(vit.prompt) + '</div>' +
        '<div style="margin-bottom:8px;"><b style="font-size:12.5px;color:#047857;">💎 Cụm từ ăn điểm B1–B2:</b><div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:4px;">' +
          (vit.useful_phrases || []).map(function(v) {
            return '<span style="background:#f0fdf4;border:1px solid #86efac;color:#166534;padding:3px 8px;border-radius:8px;font-size:12px;font-weight:700;"><b>' + esc(v[0]) + '</b>: ' + esc(v[1]) + '</span>';
          }).join('') +
        '</div></div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:8px;">' +
          '<div style="background:#fffbeb;border:1.5px solid #fcd34d;border-radius:10px;padding:9px 11px;"><b style="color:#b45309;">📘 Bài Mẫu Đạt B1:</b><div style="margin-top:6px;font-size:13px;line-height:1.65;white-space:pre-line;">' + esc(vit.b1_model) + '</div></div>' +
          '<div style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:10px;padding:9px 11px;"><b style="color:#15803d;">🏆 Bài Mẫu Đạt B2–C1:</b><div style="margin-top:6px;font-size:13px;line-height:1.65;white-space:pre-line;">' + esc(vit.b2_model) + '</div></div>' +
        '</div>' +
        '<div style="margin-top:8px;padding:8px 10px;background:#e0f2fe;border-left:4px solid #0284c7;border-radius:7px;font-size:12.5px;color:#0c4a6e;font-weight:700;"><b>🔍 So sánh tiêu chí B1 vs B2:</b> ' + esc(vit.analysis) + '</div>' +
      '</div>';
    }
    return '';
  };

  // ==================== 4. SPEAKING SIMULATORS (IELTS 3 PARTS & VSTEP 3 PARTS + MIND MAP) ====================
  window._ltaSimPart = 1;
  window._ltaCueTimer = null;
  window._ltaCuePhase = 'prep';
  window._ltaCueSec = 60;

  window.ltaCueTimerAction = function(mode) {
    if (window._ltaCueTimer) { clearInterval(window._ltaCueTimer); window._ltaCueTimer = null; }
    var disp = document.getElementById('ielts-cue-timer');
    var lbl = document.getElementById('ielts-cue-phase');
    if (mode === 'stop') return;
    window._ltaCuePhase = (mode === 'speak') ? 'speak' : 'prep';
    window._ltaCueSec = (mode === 'speak') ? 120 : 60;
    var fmt = function(s) { var m = Math.floor(s / 60), r = s % 60; return (m < 10 ? '0' + m : m) + ':' + (r < 10 ? '0' + r : r); };
    var update = function() {
      if (disp) disp.textContent = fmt(window._ltaCueSec);
      if (lbl) lbl.textContent = window._ltaCuePhase === 'prep' ? '⏳ 1 Phút Chuẩn Bị (Take Notes)' : '🎙️ 2 Phút Trình Bày (Cue Card)';
    };
    update();
    window._ltaCueTimer = setInterval(function() {
      window._ltaCueSec--;
      update();
      if (window._ltaCueSec <= 0) {
        if (window._ltaCuePhase === 'prep') {
          window._ltaCuePhase = 'speak';
          window._ltaCueSec = 120;
          update();
        } else {
          clearInterval(window._ltaCueTimer);
          window._ltaCueTimer = null;
          if (lbl) lbl.textContent = '✅ Hết giờ 2 phút Part 2!';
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
      var tabs = '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:10px;">' +
        '<button type="button" onclick="window._ltaSimPart=1;window.renderG6Content();" style="padding:8px 5px;border-radius:10px;border:2px solid #06b6d4;background:' + (p === 1 ? '#06b6d4' : '#ecfeff') + ';color:' + (p === 1 ? '#fff' : '#164e63') + ';font-weight:900;font-size:12.5px;cursor:pointer;">Part 1: Phỏng Vấn</button>' +
        '<button type="button" onclick="window._ltaSimPart=2;window.renderG6Content();" style="padding:8px 5px;border-radius:10px;border:2px solid #06b6d4;background:' + (p === 2 ? '#06b6d4' : '#ecfeff') + ';color:' + (p === 2 ? '#fff' : '#164e63') + ';font-weight:900;font-size:12.5px;cursor:pointer;">Part 2: Cue Card (1p+2p)</button>' +
        '<button type="button" onclick="window._ltaSimPart=3;window.renderG6Content();" style="padding:8px 5px;border-radius:10px;border:2px solid #06b6d4;background:' + (p === 3 ? '#06b6d4' : '#ecfeff') + ';color:' + (p === 3 ? '#fff' : '#164e63') + ';font-weight:900;font-size:12.5px;cursor:pointer;">Part 3: Thảo Luận Sâu</button>' +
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
        content = '<div style="background:#fffbeb;border:2px solid #f59e0b;border-radius:13px;padding:13px;">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:9px;">' +
            '<div><div style="font-size:11.5px;font-weight:900;color:#b45309;text-transform:uppercase;">🎴 IELTS SPEAKING PART 2 — CUE CARD</div><div style="font-size:15.5px;font-weight:900;color:#0f172a;">' + esc(p2.cue) + '</div></div>' +
            '<div style="background:#f5f3ff;border:2px solid #8b5cf6;border-radius:12px;padding:7px 12px;text-align:center;">' +
              '<div id="ielts-cue-phase" style="font-size:11px;font-weight:800;color:#6d28d9;">⏳ Đồng hồ 1p chuẩn bị + 2p nói</div>' +
              '<div id="ielts-cue-timer" style="font-size:24px;font-weight:900;color:#5b21b6;line-height:1.15;">01:00</div>' +
              '<div style="display:flex;gap:4px;margin-top:4px;justify-content:center;">' +
                '<button type="button" onclick="window.ltaCueTimerAction(\'prep\')" style="background:#0ea5e9;color:#fff;border:none;border-radius:6px;padding:4px 8px;font-size:11px;font-weight:800;cursor:pointer;">⏱️ 1p Chuẩn Bị</button>' +
                '<button type="button" onclick="window.ltaCueTimerAction(\'speak\')" style="background:#dc2626;color:#fff;border:none;border-radius:6px;padding:4px 8px;font-size:11px;font-weight:800;cursor:pointer;">🎙️ 2p Nói</button>' +
                '<button type="button" onclick="window.ltaCueTimerAction(\'stop\')" style="background:#e2e8f0;color:#334155;border:none;border-radius:6px;padding:4px 7px;font-size:11px;font-weight:800;cursor:pointer;">⏹️</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div style="background:#fff;border:1.5px solid #fde68a;border-radius:10px;padding:9px 12px;margin-bottom:9px;font-size:13.5px;font-weight:700;">' +
            (p2.bullets || []).map(function(b) { return '<div style="margin:3px 0;">• ' + esc(b) + '</div>'; }).join('') +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:9px;">' +
            '<button type="button" class="g6-spk-mini-btn is-mic" onclick="startG6SpeechCheck(\'' + safeP2 + '\',\'g6-spk-result\')">🎙️ Thu Âm Part 2 (AI Chấm)</button>' +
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
            '<button type="button" class="g6-spk-mini-btn is-mic" onclick="startG6SpeechCheck(\'\',\'g6-free-transcript\')">🎙️ Thu âm Part 1</button>' +
            '<button type="button" class="g6-spk-mini-btn is-vi" onclick="window.g6ReplayOwnVoice()">🎧 Nghe Lại Giọng Em</button>' +
          '</div><div id="g6-free-transcript" style="display:none;margin-top:8px;background:#fff;border:1px solid #cbd5e1;border-radius:8px;padding:8px;"></div></div>';
      } else if (p === 2 && vs.part2) {
        var safeV2 = String(vs.part2.sample || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
        vbody = '<div style="background:#fffbeb;border:2px solid #f59e0b;border-radius:11px;padding:11px;">' +
          '<div style="font-weight:900;color:#92400e;font-size:14.5px;margin-bottom:7px;">🧭 Situation: ' + esc(vs.part2.situation) + '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:6px;margin-bottom:9px;">' +
            (vs.part2.options || []).map(function(op, idx) {
              return '<div style="background:#fff;border:2px solid #fcd34d;border-radius:9px;padding:8px;font-weight:800;font-size:13px;text-align:center;">Option ' + (idx + 1) + ': ' + esc(op) + '</div>';
            }).join('') +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">' +
            '<button type="button" class="g6-spk-mini-btn" onclick="window._sayG6(\'' + safeV2 + '\',0.90)">🔊 Nghe Mẫu B2</button>' +
            '<button type="button" class="g6-spk-mini-btn is-stop" onclick="window.stopG6Audio()">⏹️ Dừng</button>' +
            '<button type="button" class="g6-spk-mini-btn is-mic" onclick="startG6SpeechCheck(\'' + safeV2 + '\',\'g6-spk-result\')">🎙️ Thu Âm Part 2 (AI Chấm)</button>' +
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
            '<button type="button" class="g6-spk-mini-btn is-mic" onclick="startG6SpeechCheck(\'' + safeV3 + '\',\'g6-spk-result\')">🎙️ Thu Âm Part 3 (AI Chấm)</button>' +
            '<button type="button" class="g6-spk-mini-btn is-vi" onclick="window.g6ReplayOwnVoice()">🎧 Nghe Lại Giọng Em</button>' +
          '</div>' +
          '<details open style="background:#fff;border:1.5px solid #86efac;border-radius:9px;padding:8px 10px;"><summary style="font-weight:800;color:#15803d;cursor:pointer;">📖 Bài Nói Mẫu Part 3 (B2)</summary><p style="font-size:13.5px;line-height:1.65;margin:6px 0 4px;">' + esc(vs.part3.sample) + '</p><p style="font-size:12.5px;color:#475569;margin:0;">🇻🇳 ' + esc(vs.part3.vi) + '</p></details></div>';
      }
      return '<div class="lta-sim-box" id="vstep-speaking-sim">' + vtabs + vbody + '</div>';
    }
    return '';
  };
})();
