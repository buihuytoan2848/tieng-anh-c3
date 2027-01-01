(function() {
  function pickVal(selList, fallback) {
    for (var i = 0; i < selList.length; i++) {
      var el = document.querySelector(selList[i]);
      if (el && el.value && el.value.trim()) return el.value.trim();
    }
    return fallback;
  }

  function shuffleArr(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function buildExamData(book, grade, term, mode, seedNum) {
    var questions = [];
    var vocabPool = (typeof DB !== 'undefined' && DB[book] && DB[book][grade]) ? DB[book][grade].slice() : [];
    if (term === 'hk1') vocabPool = vocabPool.slice(0, Math.ceil(vocabPool.length / 2));
    else if (term === 'hk2') vocabPool = vocabPool.slice(Math.floor(vocabPool.length / 2));

    var shufVocab = shuffleArr(vocabPool);
    for (var i = 0; i < Math.min(8, shufVocab.length); i++) {
      var row = shufVocab[i];
      var word = row[1], vi = row[2], ex = row[4] || ('Choose the best meaning for "' + word + '".');
      var distractors = shuffleArr(vocabPool.filter(function(r) { return r[1] !== word; })).slice(0, 3).map(function(r) { return r[2]; });
      while (distractors.length < 3) distractors.push('từ vựng khác');
      var opts = shuffleArr([vi].concat(distractors));
      var ansIdx = opts.indexOf(vi);
      questions.push({
        q: 'Choose the correct Vietnamese meaning of the word "<b>' + word + '</b>" (' + row[0] + '):',
        opts: opts.map(function(o, idx) { return String.fromCharCode(65 + idx) + '. ' + o; }),
        ans: String.fromCharCode(65 + ansIdx),
        exp: '"' + word + '" có nghĩa là "' + vi + '". Ví dụ: ' + ex
      });
    }

    var modelPool = (typeof EXAM_MODELS !== 'undefined' && EXAM_MODELS[book] && EXAM_MODELS[book][grade]) ? shuffleArr(EXAM_MODELS[book][grade]) : [];
    for (var m = 0; m < Math.min(7, modelPool.length); m++) {
      var mq = modelPool[m];
      var mOpts = (mq.opts || []).slice();
      var corrLetter = 'A';
      for (var k = 0; k < mOpts.length; k++) {
        if (mOpts[k] === mq.ans || mOpts[k].indexOf(mq.ans) !== -1) {
          corrLetter = String.fromCharCode(65 + k);
          break;
        }
      }
      questions.push({
        q: String(mq.q || '').replace(/\[([^\]]+)\]/g, '<u>$1</u>'),
        opts: mOpts,
        ans: corrLetter,
        exp: mq.exp || ('Đáp án đúng: ' + mq.ans)
      });
    }

    if (typeof GRAMMAR_UNITS !== 'undefined' && Array.isArray(GRAMMAR_UNITS)) {
      var gPool = [];
      GRAMMAR_UNITS.forEach(function(gu) {
        var allow = (grade === '6' || grade === '7') ? (gu.level === '6-7') : true;
        if (mode === 'adv') allow = true;
        if (allow && Array.isArray(gu.exercises)) {
          gu.exercises.forEach(function(exItem) {
            gPool.push({ q: exItem.q, opts: exItem.opts, ansIdx: exItem.ans, exp: exItem.exp });
          });
        }
      });
      shuffleArr(gPool).slice(0, 5).forEach(function(gq) {
        questions.push({
          q: gq.q,
          opts: gq.opts,
          ans: String.fromCharCode(65 + gq.ansIdx),
          exp: gq.exp
        });
      });
    }
    return questions.slice(0, 20);
  }

  window.exportTeacherWordDoc = function(withKey) {
    var cls = pickVal(['#t-cls', '#teacher-class', 'input[placeholder*="6A"]'], '6A');
    var book = pickVal(['#t-book', '#teacher-book'], 'Global Success');
    var grade = pickVal(['#t-grade', '#teacher-grade'], '7');
    var term = pickVal(['#t-term', '#teacher-term'], 'all');
    var mode = pickVal(['#t-mode', '#teacher-mode'], 'std');
    var examNo = pickVal(['#t-num', '#teacher-num', 'input[type="number"]'], '1');

    var termLabel = (term === 'hk1') ? 'HỌC KỲ I' : (term === 'hk2' ? 'HỌC KỲ II' : 'CẢ NĂM HỌC');
    var modeLabel = (mode === 'adv') ? 'ĐỀ NÂNG CAO' : 'ĐỀ CHUẨN KIẾN THỨC';
    var qs = buildExamData(book, grade, term, mode, examNo);

    var qHtml = qs.map(function(item, idx) {
      var optLine = item.opts.map(function(o) { return '<td style="width:25%;padding:3px 6px;">' + o + '</td>'; }).join('');
      return '<p style="margin:8px 0 3px 0;"><b>Câu ' + (idx + 1) + ':</b> ' + item.q + '</p>' +
             '<table style="width:100%;border-collapse:collapse;margin-bottom:4px;"><tr>' + optLine + '</tr></table>';
    }).join('');

    var keySection = '';
    if (withKey) {
      var keyCells = qs.map(function(item, idx) {
        return '<td style="border:1px solid #000;padding:4px 8px;text-align:center;"><b>' + (idx + 1) + '.' + item.ans + '</b></td>';
      }).join('');
      var expList = qs.map(function(item, idx) {
        return '<p style="margin:3px 0;font-size:12pt;"><b>Câu ' + (idx + 1) + ' (' + item.ans + '):</b> ' + item.exp + '</p>';
      }).join('');
      keySection = '<br clear="all" style="page-break-before:always;" />' +
                   '<h3 style="text-align:center;text-transform:uppercase;">ĐÁP ÁN &amp; HƯỚNG DẪN CHẤM CHI TIẾT (ĐỀ SỐ ' + examNo + ')</h3>' +
                   '<table style="width:100%;border-collapse:collapse;margin:10px 0;"><tr>' + keyCells + '</tr></table>' +
                   '<h4>Giải thích chi tiết từng câu:</h4>' + expList;
    }

    var docHtml = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://w3.org">' +
      '<head><meta charset="utf-8"><title>De Kiem Tra Tieng Anh Lop ' + grade + '</title>' +
      '<style>@page { size: A4; margin: 1.8cm; } body { font-family: "Times New Roman", serif; font-size: 13pt; line-height: 1.45; color: #000; }</style></head><body>' +
      '<table style="width:100%;border-collapse:collapse;margin-bottom:10px;">' +
      '<tr><td style="width:45%;text-align:center;vertical-align:top;"><b>TRƯỜNG THCS ............................</b><br/><b>TỔ NGOẠI NGỮ</b><br/><i>(Đề gồm ' + qs.length + ' câu trắc nghiệm)</i></td>' +
      '<td style="width:55%;text-align:center;vertical-align:top;"><b>ĐỀ KIỂM TRA TIẾNG ANH LỚP ' + grade + '</b><br/><b>' + termLabel + ' — ' + modeLabel + ' (ĐỀ SỐ ' + examNo + ')</b><br/><i>Bộ sách: ' + book + ' • Thời gian: 45 phút</i></td></tr></table>' +
      '<table style="width:100%;border:1px solid #000;border-collapse:collapse;margin-bottom:12px;">' +
      '<tr><td style="border:1px solid #000;padding:6px;width:55%;">Họ và tên: ..............................................................</td>' +
      '<td style="border:1px solid #000;padding:6px;width:20%;">Lớp: <b>' + cls + '</b></td>' +
      '<td style="border:1px solid #000;padding:6px;width:25%;">Điểm: ..................</td></tr></table>' +
      qHtml +
      '<p style="text-align:center;margin-top:14px;"><b>--- HẾT ---</b></p>' +
      keySection +
      '</body></html>';

    var blob = new Blob(['\ufeff', docHtml], { type: 'application/msword;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'De_Tieng_Anh_Lop' + grade + '_' + cls + '_De' + examNo + (withKey ? '_Co_Dap_An.doc' : '_Hoc_Sinh.doc');
    document.body.appendChild(a);
    a.click();
    setTimeout(function() { document.body.removeChild(a); URL.revokeObjectURL(url); }, 300);
  };

  function injectWordButtons() {
    if (document.getElementById('thcs-word-export-bar')) return;
    var btns = Array.prototype.slice.call(document.querySelectorAll('button'));
    var copyBtn = btns.find(function(b) { return b.innerText && b.innerText.indexOf('Copy Link Zalo') !== -1; });
    if (!copyBtn || !copyBtn.parentElement) return;
    var bar = document.createElement('div');
    bar.id = 'thcs-word-export-bar';
    bar.style.cssText = 'margin-top:10px;padding-top:10px;border-top:1px dashed #cbd5e1;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;';
    bar.innerHTML = '<button type="button" id="btn-export-doc-std" onclick="exportTeacherWordDoc(false)" style="background:#1d4ed8;color:#fff;border:none;padding:9px 14px;border-radius:10px;font-weight:700;font-size:13px;cursor:pointer;">📄 Tải File Word Đề Thi (.doc)</button>' +
                    '<button type="button" id="btn-export-doc-key" onclick="exportTeacherWordDoc(true)" style="background:#7e22ce;color:#fff;border:none;padding:9px 14px;border-radius:10px;font-weight:700;font-size:13px;cursor:pointer;">📑 Tải Word Đề + Đáp Án (.doc)</button>';
    copyBtn.parentElement.parentElement.insertBefore(bar, copyBtn.parentElement.nextSibling);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectWordButtons);
  else injectWordButtons();
  setTimeout(injectWordButtons, 600);
})();
