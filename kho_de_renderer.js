(function() {
  window.curUniIdx = 0;
  var curChoices = {};

  function getCurGradeNum() {
    var activeG = document.querySelector('[onclick*="setGrade"].active, [onclick*="selectGrade"].active');
    if (activeG) {
      var m = activeG.textContent.match(/[6-9]/);
      if (m) return m[0];
    }
    return (typeof curGrade !== 'undefined') ? String(curGrade) : '6';
  }

  function getCurTermKey() {
    var activeT = document.querySelector('.h-term-btn.active');
    if (activeT) {
      var txt = activeT.textContent || '';
      if (txt.indexOf('Học Kỳ 2') !== -1) return 'HK2';
      if (txt.indexOf('Cả Năm') !== -1) return 'ALL';
      return 'HK1';
    }
    var t = (typeof curExamTerm !== 'undefined') ? String(curExamTerm) : '1';
    if (t === '2' || t === 'HK2') return 'HK2';
    if (t === 'all' || t === 'ALL' || t === '3') return 'ALL';
    return 'HK1';
  }

  function getTermExams(gKey, hk) {
    var out = [];
    if (gKey === 'Lop_6' && hk === 'HK1' && Array.isArray(window.ALL_HK1_LOP6_14)) {
      out = out.concat(window.ALL_HK1_LOP6_14);
    }
    if (window.KHO_DE_CUSTOM && window.KHO_DE_CUSTOM[gKey] && Array.isArray(window.KHO_DE_CUSTOM[gKey][hk])) {
      out = out.concat(window.KHO_DE_CUSTOM[gKey][hk]);
    }
    return out;
  }

  function buildHk2FallbackQs(gNum, seed) {
    var rows = (typeof DB !== 'undefined' && DB['Global Success'] && DB['Global Success'][gNum]) ? DB['Global Success'][gNum] : [];
    var hk2Rows = rows.filter(function(r) { return /Unit\s*(7|8|9|10|11|12)\b/i.test(r[0] || ''); });
    if (!hk2Rows.length) hk2Rows = rows.slice(Math.floor(rows.length / 2));
    var qs = [];
    for (var i = 0; i < 14 && hk2Rows.length >= 4; i++) {
      var idx = (seed * 5 + i * 3) % hk2Rows.length;
      var item = hk2Rows[idx];
      var opts = [item[2], hk2Rows[(idx + 1) % hk2Rows.length][2], hk2Rows[(idx + 2) % hk2Rows.length][2], hk2Rows[(idx + 3) % hk2Rows.length][2]].sort();
      qs.push({
        q: "[HK2 - " + item[0] + "] Choose the correct meaning of '<b>" + item[1] + "</b>':",
        opts: opts.map(function(o, k) { return String.fromCharCode(65 + k) + ". " + o; }),
        ans: opts.indexOf(item[2]),
        exp: "Từ vựng Học Kỳ 2 (" + item[0] + "): '" + item[1] + "' = '" + item[2] + "'."
      });
    }
    return qs;
  }

  function getOfficialList() {
    var gNum = getCurGradeNum(), gKey = 'Lop_' + gNum, tKey = getCurTermKey();
    if (tKey !== 'ALL') return getTermExams(gKey, tKey);

    var hk1List = getTermExams(gKey, 'HK1');
    var hk2List = getTermExams(gKey, 'HK2');
    var count = Math.max(hk1List.length, hk2List.length);
    if (!count) return [];

    var mixedList = [];
    for (var i = 0; i < count; i++) {
      var ex1 = hk1List.length ? hk1List[i % hk1List.length] : null;
      var ex2 = hk2List.length ? hk2List[i % hk2List.length] : null;
      var q1Pool = ex1 ? ex1.questions.slice(0, 6) : [];
      var q2Pool = ex2 ? ex2.questions.slice(0, 14) : buildHk2FallbackQs(gNum, i + 1);
      mixedList.push({
        title: "Đề Tổng Hợp Cả Năm Số " + (i + 1) + " • Lớp " + gNum + " (Phối trộn 30% HK1 + 70% HK2)",
        audio: (ex2 && ex2.audio) ? ex2.audio : (ex1 ? ex1.audio : ""),
        questions: q1Pool.concat(q2Pool)
      });
    }
    return mixedList;
  }

  function formatQStem(txt) {
    var s = String(txt || '');
    if (/(?:^|\s)a[.)]\s+/i.test(s) && /\sb[.)]\s+/i.test(s) && /\sc[.)]\s+/i.test(s)) {
      s = s.replace(/\s+([a-f][.)]\s+)/g, '<br/><span style="display:inline-block;margin-top:5px;color:#0369a1;"><b>$1</b></span>');
      s = s.replace(/^([a-f][.)]\s+)/, '<br/><span style="display:inline-block;margin-top:5px;color:#0369a1;"><b>$1</b></span>');
    }
    return s;
  }

  function speakTapescript(txt, rate) {
    if (!txt || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(String(txt));
    u.lang = 'en-US'; u.rate = rate || 0.9; window._u = u;
    window.speechSynthesis.speak(u);
  }

  function findInnerExamBox() {
    var all = Array.prototype.slice.call(document.querySelectorAll('div'));
    for (var i = all.length - 1; i >= 0; i--) {
      var el = all[i];
      if (el.closest('#unified-exam-bar') || el.querySelector('.h-term-btn') || el.querySelector('#prof-bar')) continue;
      var txt = el.innerText || '';
      if (txt.indexOf('Exercise 1:') !== -1 && txt.indexOf('Exercise 2:') !== -1 && txt.length < 15000) return el;
    }
    return null;
  }

  function hideOldVongBanner() {
    document.querySelectorAll('div').forEach(function(el) {
      if (el.closest('#unified-exam-bar') || el.querySelector('.h-term-btn')) return;
      var t = (el.textContent || '').trim();
      if ((t.indexOf('Vòng 1 • Đề số') !== -1 || t.indexOf('Không trùng câu') !== -1) && t.length < 220) {
        el.style.setProperty('display', 'none', 'important');
      }
    });
  }

  window.jumpUnifiedExam = function(newIdx) {
    var offList = getOfficialList();
    var tKey = getCurTermKey();
    var legacyTotal = (tKey === 'ALL') ? 41 : (tKey === 'HK2' ? 20 : 21);
    var totalCount = offList.length + legacyTotal;
    if (newIdx < 0) newIdx = 0;
    if (newIdx >= totalCount) newIdx = totalCount - 1;
    window.curUniIdx = newIdx;
    curChoices = {};

    var sel = document.getElementById('uni-exam-select');
    if (sel) {
      var opts = [];
      for (var i = 0; i < totalCount; i++) {
        var label = (i < offList.length)
          ? ('Đề ' + (i + 1) + '/' + totalCount + ' • 🏛️ Đề Chính Thức Số ' + (i + 1))
          : ('Đề ' + (i + 1) + '/' + totalCount + ' • 🤖 Đề Luyện Tập SGK #' + (i - offList.length + 1));
        opts.push('<option value="' + i + '"' + (i === window.curUniIdx ? ' selected' : '') + '>' + label + '</option>');
      }
      sel.innerHTML = opts.join('');
    }

    var offBox = document.getElementById('official-exam-area');
    var legBox = findInnerExamBox();
    if (!offBox) return;

    if (window.curUniIdx < offList.length) {
      if (legBox) legBox.style.setProperty('display', 'none', 'important');
      offBox.style.display = 'block';
      var ex = offList[window.curUniIdx];
      var perQ = (10 / ex.questions.length).toFixed(2);
      var audioBtn = ex.audio ? ('<div style="display:flex;gap:6px;"><button type="button" id="uni-play" style="background:#1cb0f6;color:#fff;border:none;border-bottom:3.5px solid #1899d6;padding:6px 11px;border-radius:10px;font-weight:800;cursor:pointer;">▶️ Nghe Đề</button><button type="button" id="uni-slow" style="background:#0284c7;color:#fff;border:none;border-bottom:3.5px solid #0369a1;padding:6px 11px;border-radius:10px;font-weight:800;cursor:pointer;">🐢 Chậm</button></div>') : '';

      var qHtml = ex.questions.map(function(q, qi) {
        var passCard = q.passage ? ('<div style="background:#fffbeb;border:1.5px solid #fde68a;border-left:4px solid #f59e0b;border-radius:11px;padding:11px 13px;margin-bottom:8px;font-size:13.8px;line-height:1.6;color:#451a03;white-space:pre-line;"><b>📖 Đoạn văn đọc hiểu / điền từ:</b>\n' + q.passage + '</div>') : '';
        var oHtml = q.opts.map(function(o, oi) {
          return '<button type="button" id="uo-' + qi + '-' + oi + '" onclick="pickUniOpt(' + qi + ',' + oi + ')" style="text-align:left;padding:8px 11px;border:2px solid #e5e5e5;border-bottom:3.5px solid #cecece;border-radius:11px;background:#fff;font-weight:700;font-size:13.5px;cursor:pointer;">' + o + '</button>';
        }).join('');
        return passCard + '<div style="background:#f8fafc;border:1.5px solid #e2e8f0;border-radius:12px;padding:11px;margin-bottom:9px;">' +
          '<div style="font-weight:800;font-size:14px;margin-bottom:7px;color:#1e293b;">Câu ' + (qi + 1) + ': ' + formatQStem(q.q) + '</div>' +
          '<div style="display:grid;grid-template-columns:1fr;gap:6px;">' + oHtml + '</div>' +
          '<div id="ue-' + qi + '" style="display:none;margin-top:7px;padding:7px 10px;background:#d7ffb8;border-left:4px solid #58cc02;border-radius:8px;font-size:13px;color:#2b6300;font-weight:700;">💡 ' + (q.exp || 'Đáp án chuẩn.') + '</div></div>';
      }).join('');

      offBox.innerHTML = '<div style="background:#ffffff;border:2px solid #e5e5e5;border-bottom:4px solid #cecece;border-radius:16px;padding:13px;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;background:linear-gradient(135deg,#e0f2fe,#f0f9ff);border:2px solid #7dd3fc;border-radius:13px;padding:11px 13px;margin-bottom:11px;">' +
          '<div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:5px;">' +
              '<span style="background:#0284c7;color:#fff;padding:2px 9px;border-radius:99px;font-size:11.5px;font-weight:800;">🏛️ Đề Chính Thức Số ' + (window.curUniIdx + 1) + '</span>' +
              '<span style="background:#ffffff;color:#0369a1;border:1px solid #bae6fd;padding:2px 9px;border-radius:99px;font-size:11.5px;font-weight:800;">📝 Đủ ' + ex.questions.length + ' Câu</span>' +
              '<span style="background:#ffffff;color:#15803d;border:1px solid #bbf7d0;padding:2px 9px;border-radius:99px;font-size:11.5px;font-weight:800;">🎯 Thang 10 (' + perQ + 'đ/câu)</span>' +
            '</div>' +
            '<strong style="color:#0f172a;font-size:14.5px;line-height:1.4;">' + ex.title + '</strong>' +
          '</div>' + audioBtn +
        '</div>' + qHtml +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:8px;">' +
          '<button type="button" id="btn-grade-uni" onclick="gradeUniExam()" style="background:#58cc02;color:#fff;border:none;border-bottom:4px solid #46a302;padding:10px 18px;border-radius:13px;font-weight:800;font-size:14px;cursor:pointer;">✅ Nộp Bài &amp; Chấm Điểm Thang 10</button>' +
          '<span id="uni-score-out" style="font-weight:800;font-size:15px;color:#46a302;"></span></div></div>';

      if (ex.audio) {
        document.getElementById('uni-play').onclick = function() { speakTapescript(ex.audio, 0.92); };
        document.getElementById('uni-slow').onclick = function() { speakTapescript(ex.audio, 0.72); };
      }
    } else {
      offBox.style.display = 'none';
      if (legBox) legBox.style.removeProperty('display');
      var legIdx = window.curUniIdx - offList.length;
      if (typeof buildTest === 'function') {
        buildTest(legIdx, 'Đề ' + (window.curUniIdx + 1) + '/' + totalCount + ' • Đề Luyện Tập SGK');
      }
      setTimeout(hideOldVongBanner, 60);
    }
  };

  window.pickUniOpt = function(qi, oi) {
    curChoices[qi] = oi;
    var ex = getOfficialList()[window.curUniIdx];
    if (!ex) return;
    ex.questions[qi].opts.forEach(function(_, k) {
      var b = document.getElementById('uo-' + qi + '-' + k);
      if (!b) return;
      b.style.background = (k === oi) ? '#ddf4ff' : '#fff';
      b.style.borderColor = (k === oi) ? '#1cb0f6' : '#e5e5e5';
    });
  };

  window.gradeUniExam = function() {
    var ex = getOfficialList()[window.curUniIdx];
    if (!ex) return;
    var r = 0;
    ex.questions.forEach(function(q, qi) {
      q.opts.forEach(function(_, k) {
        var b = document.getElementById('uo-' + qi + '-' + k);
        if (!b) return;
        if (k === q.ans) { b.style.background = '#d7ffb8'; b.style.borderColor = '#58cc02'; b.style.color = '#2b6300'; }
        else if (curChoices[qi] === k) { b.style.background = '#ffdfe0'; b.style.borderColor = '#ff4b4b'; b.style.color = '#ea2b2b'; }
      });
      if (curChoices[qi] === q.ans) r++;
      var e = document.getElementById('ue-' + qi); if (e) e.style.display = 'block';
    });
    var sc10 = ((r / ex.questions.length) * 10).toFixed(2);
    document.getElementById('uni-score-out').textContent = '🎯 Điểm số: ' + sc10 + '/10 (Đúng ' + r + '/' + ex.questions.length + ' câu)';
    if (r > 0 && typeof window.awardThcsPoints === 'function') window.awardThcsPoints(r * 5, ex.title);
  };

  function initUnifiedNav() {
    if (document.getElementById('unified-exam-bar')) return;
    var termBtn = document.querySelector('.h-term-btn');
    var anchor = termBtn ? (termBtn.closest('.card') || termBtn.parentElement.parentElement) : null;
    if (!anchor) return;

    var wrap = document.createElement('div');
    wrap.id = 'unified-exam-bar';
    wrap.style.cssText = 'max-width:980px;width:100%;box-sizing:border-box;margin:10px auto;padding:0 10px;';
    wrap.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;gap:5px;width:100%;box-sizing:border-box;background:#ffffff;border:2px solid #84d8ff;border-bottom:4px solid #1cb0f6;border-radius:14px;padding:7px 8px;margin-bottom:10px;">' +
      '<button type="button" onclick="jumpUnifiedExam(window.curUniIdx - 1)" style="flex-shrink:0;background:#f0f9ff;color:#0369a1;border:2px solid #bae6fd;border-bottom:3px solid #0284c7;padding:7px 9px;border-radius:10px;font-weight:800;font-size:12px;cursor:pointer;">⬅️ Trước</button>' +
      '<select id="uni-exam-select" onchange="jumpUnifiedExam(Number(this.value))" style="flex:1;min-width:0;max-width:100%;border:2px solid #e5e5e5;border-radius:10px;padding:7px 6px;font-weight:800;font-size:13px;color:#1e293b;background:#f8fafc;outline:none;cursor:pointer;text-overflow:ellipsis;"></select>' +
      '<button type="button" onclick="jumpUnifiedExam(window.curUniIdx + 1)" style="flex-shrink:0;background:#1cb0f6;color:#fff;border:none;border-bottom:3.5px solid #1899d6;padding:7px 9px;border-radius:10px;font-weight:800;font-size:12px;cursor:pointer;">Tiếp ➡️</button>' +
    '</div><div id="official-exam-area"></div>';

    anchor.parentNode.insertBefore(wrap, anchor.nextSibling);
    hideOldVongBanner();
    setTimeout(hideOldVongBanner, 300);
    window.jumpUnifiedExam(0);

    document.addEventListener('click', function(e) {
      if (!e.target) return;
      var btn = e.target.closest('button');
      if (!btn) return;
      var txt = btn.textContent || '';
      if (txt.indexOf('Flashcards') !== -1 || txt.indexOf('Bắt Hình') !== -1 || txt.indexOf('Nối Hình') !== -1 || txt.indexOf('Ghép Chữ') !== -1 || txt.indexOf('Hỏi & Đáp') !== -1 || txt.indexOf('Sắp Xếp') !== -1 || txt.indexOf('Bảng Vàng') !== -1) {
        wrap.style.display = 'none';
      } else if (txt.indexOf('Bộ Đề Thi') !== -1) {
        wrap.style.display = 'block';
        window.jumpUnifiedExam(window.curUniIdx);
      } else if (btn.closest('.h-term-btn') || btn.closest('.h-mode-btn') || (btn.getAttribute('onclick') || '').indexOf('Grade') !== -1 || (btn.getAttribute('onclick') || '').indexOf('Book') !== -1) {
        setTimeout(function() { hideOldVongBanner(); window.jumpUnifiedExam(0); }, 100);
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initUnifiedNav);
  else initUnifiedNav();
  setTimeout(initUnifiedNav, 450);
})();
