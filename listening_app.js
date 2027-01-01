var curLG = '7', curLP = 1, curSetIdx = 0, ansState = {};
function stopAudio() { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); }
function speakText(txt, rate) {
  if (!txt || !('speechSynthesis' in window)) return;
  var u = new SpeechSynthesisUtterance(String(txt));
  u.lang = 'en-US'; u.rate = rate || 0.92; window._curUtter = u;
  if (/Android/i.test(navigator.userAgent)) { window.speechSynthesis.speak(u); return; }
  window.speechSynthesis.cancel();
  setTimeout(function() { window.speechSynthesis.speak(u); }, 40);
}
function playCurScript(partKey, rate) {
  var item = getCurItem(partKey);
  var lines = item ? (item.lines || item.script) : null;
  if (!Array.isArray(lines) || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  var fem = ['Vy', 'Mai', 'Lan', 'Trang', 'Mi', 'Hoa'], idx = 0;
  function next() {
    if (idx >= lines.length) return;
    var it = lines[idx++], u = new SpeechSynthesisUtterance(it.en);
    u.lang = 'en-US'; u.rate = rate || 0.92; u.pitch = (fem.indexOf(it.spk) !== -1) ? 1.18 : 0.9;
    u.onend = function() { setTimeout(next, 200); };
    window._curUtter = u; window.speechSynthesis.speak(u);
  }
  setTimeout(next, 40);
}
function getCurItem(partKey) {
  var raw = LISTENING_DB[curLG][partKey];
  if (Array.isArray(raw)) return raw[curSetIdx % raw.length];
  return raw;
}
function nextListenSet(partKey) {
  stopAudio(); ansState = {};
  var raw = LISTENING_DB[curLG][partKey];
  var total = Array.isArray(raw) ? raw.length : 1;
  curSetIdx = (curSetIdx + 1) % total;
  renderListen();
}
function setLGrade(g, btn) {
  stopAudio(); curLG = g; curSetIdx = 0; ansState = {};
  document.querySelectorAll('.g-btn').forEach(function(b) { b.classList.remove('active'); });
  if (btn) btn.classList.add('active'); renderListen();
}
function setLPart(p, btn) {
  stopAudio(); curLP = p; curSetIdx = 0; ansState = {};
  document.querySelectorAll('.p-btn').forEach(function(b) { b.classList.remove('active'); });
  if (btn) btn.classList.add('active'); renderListen();
}
function toggleTranscript() {
  var el = document.getElementById('script-box');
  if (el) el.style.display = (el.style.display === 'none') ? 'block' : 'none';
}
function switcherBar(partKey) {
  var raw = LISTENING_DB[curLG][partKey];
  var total = Array.isArray(raw) ? raw.length : 1;
  var curNum = (curSetIdx % total) + 1;
  return '<div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;background:#eff6ff;padding:8px 12px;border-radius:10px;">' +
    '<span style="font-weight:800;color:#1d4ed8;font-size:13px;">📂 Đang luyện: Bài ' + curNum + ' / ' + total + '</span>' +
    '<button class="btn-slow" onclick="nextListenSet(\'' + partKey + '\')">🔄 Đổi bài nghe khác</button></div>';
}
function audioCtrl(playFn, hasTrans) {
  return '<div class="audio-bar"><span><strong>🎧 Trình phát âm thanh bài nghe</strong></span><div style="display:flex;gap:6px;flex-wrap:wrap;">' +
    '<button class="btn-play" onclick="' + playFn + ', 0.92)">▶️ Nghe chuẩn</button>' +
    '<button class="btn-slow" onclick="' + playFn + ', 0.75)">🐢 Nghe chậm</button>' +
    '<button class="btn-stop" onclick="stopAudio()">⏹️ Dừng</button>' +
    (hasTrans ? '<button class="btn-trans" onclick="toggleTranscript()">👁️ Transcript</button>' : '') + '</div></div>';
}
function renderListen() {
  var db = LISTENING_DB[curLG], box = document.getElementById('listen-main');
  if (!db) return;
  if (curLP === 1) {
    box.innerHTML = '<div class="card"><h3>Phần 1: Nghe &amp; Lặp Lại (' + db.part1.length + ' cụm từ chuẩn — Lớp ' + curLG + ')</h3></div>' + db.part1.map(function(it, i) {
      return '<div class="card"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
        '<div><strong style="font-size:17px;color:#0f766e;">' + (i + 1) + '. ' + it.en + '</strong> <span style="color:#64748b;">' + it.ipa + '</span>' +
        '<div>Nghĩa: <strong>' + it.vi + '</strong></div><div style="font-size:12.5px;color:#b45309;">💡 ' + it.tip + '</div></div>' +
        '<div style="display:flex;gap:6px;"><button class="btn-play" onclick="speakText(LISTENING_DB[curLG].part1[' + i + '].en, 0.95)">🔊 Chuẩn</button>' +
        '<button class="btn-slow" onclick="speakText(LISTENING_DB[curLG].part1[' + i + '].en, 0.72)">🐢 Chậm</button></div></div></div>';
    }).join('');
  } else if (curLP === 2) {
    box.innerHTML = '<div class="card"><h3>Phần 2: Nghe Từ &amp; Tick Âm IPA Phù Hợp (Lớp ' + curLG + ')</h3></div>' + db.part2.map(function(it, qi) {
      var wFmt = it.word.replace(it.underlined, '<u style="color:#dc2626;font-weight:800;">' + it.underlined + '</u>');
      var opts = it.opts.map(function(o, oi) { return '<button class="opt-btn" id="p2-' + qi + '-' + oi + '" onclick="pickChoice(' + qi + ',' + oi + ',4)">' + o + '</button>'; }).join('');
      return '<div class="card"><div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;"><strong>Câu ' + (qi + 1) + ':</strong> <span style="font-size:18px;font-weight:700;">' + wFmt + '</span>' +
        '<button class="btn-play" onclick="speakText(LISTENING_DB[curLG].part2[' + qi + '].word, 0.85)">🔊 Nghe từ</button></div>' +
        '<div class="opt-row">' + opts + '</div><div class="exp-box" id="exp-' + qi + '">💡 ' + it.exp + '</div></div>';
    }).join('') + '<button class="btn-submit" id="btn-grade-listen" onclick="gradeChoicePart(\'part2\',\'p2\')">✅ Chấm Điểm Phần 2</button> <span id="l-score" style="font-weight:800;margin-left:10px;color:#1e3a8a;"></span>';
  } else if (curLP === 3) {
    box.innerHTML = '<div class="card"><h3>Phần 3: Nghe Tình Huống &amp; Khoanh Tròn (' + db.part3.length + ' câu — Lớp ' + curLG + ')</h3></div>' + db.part3.map(function(it, qi) {
      var opts = it.opts.map(function(o, oi) { return '<button class="opt-btn" id="p3-' + qi + '-' + oi + '" onclick="pickChoice(' + qi + ',' + oi + ',4)">' + o + '</button>'; }).join('');
      return '<div class="card">' + audioCtrl('speakText(LISTENING_DB[curLG].part3[' + qi + '].audio', false) + '<div style="font-weight:700;">Câu ' + (qi + 1) + ': ' + it.q + '</div>' +
        '<div class="opt-row">' + opts + '</div><div class="exp-box" id="exp-' + qi + '">💡 ' + it.exp + '</div></div>';
    }).join('') + '<button class="btn-submit" id="btn-grade-listen" onclick="gradeChoicePart(\'part3\',\'p3\')">✅ Chấm Điểm Phần 3</button> <span id="l-score" style="font-weight:800;margin-left:10px;color:#1e3a8a;"></span>';
  } else if (curLP === 4) {
    var d4 = getCurItem('part4');
    box.innerHTML = '<div class="card"><h3>Phần 4: ' + d4.title + '</h3>' + switcherBar('part4') + '<div style="margin-top:10px;">' + audioCtrl('playCurScript(\'part4\'', false) + '</div>' +
      d4.lines.map(function(ln, li) {
        return '<div class="dial-line"><div style="display:flex;justify-content:space-between;align-items:center;"><div><strong style="color:#0f766e;">' + ln.spk + ':</strong> ' + ln.en + '</div>' +
          '<button class="btn-slow" style="padding:3px 8px;font-size:11px;" onclick="speakText(getCurItem(\'part4\').lines[' + li + '].en, 0.9)">🔊</button></div>' +
          '<div style="font-size:13px;color:#475569;margin-top:2px;">' + ln.vi + '</div></div>';
      }).join('') + '</div>';
  } else if (curLP === 5) {
    var d5 = getCurItem('part5'), sc5 = d5.script.map(function(s) { return '<p><strong>' + s.spk + ':</strong> ' + s.en + '</p>'; }).join('');
    box.innerHTML = '<div class="card"><h3>Phần 5: ' + d5.title + '</h3>' + switcherBar('part5') + '<div style="margin-top:10px;">' + audioCtrl('playCurScript(\'part5\'', true) + '</div>' +
      '<div id="script-box" style="display:none;background:#f8fafc;padding:10px;border-radius:8px;border:1px dashed #94a3b8;font-size:13.5px;">' + sc5 + '</div></div>' +
      d5.questions.map(function(q, qi) {
        var tf = [['T','True (Đúng)'],['F','False (Sai)'],['NG','Not Given']].map(function(p) { return '<button class="opt-btn" id="p5-' + qi + '-' + p[0] + '" onclick="pickTF(' + qi + ',\'' + p[0] + '\')">' + p[1] + '</button>'; }).join('');
        return '<div class="card"><div style="font-weight:700;">Nhận định ' + (qi + 1) + ': ' + q.stmt + '</div><div class="opt-row">' + tf + '</div><div class="exp-box" id="exp-' + qi + '">💡 ' + q.exp + '</div></div>';
      }).join('') + '<button class="btn-submit" id="btn-grade-listen" onclick="gradeTFPart()">✅ Chấm Điểm True / False / NG</button> <span id="l-score" style="font-weight:800;margin-left:10px;color:#1e3a8a;"></span>';
  } else if (curLP === 6) {
    var d6 = getCurItem('part6'), sc6 = d6.script.map(function(s) { return '<p><strong>' + s.spk + ':</strong> ' + s.en + '</p>'; }).join('');
    box.innerHTML = '<div class="card"><h3>Phần 6: ' + d6.title + '</h3>' + switcherBar('part6') + '<div style="margin-top:10px;">' + audioCtrl('playCurScript(\'part6\'', true) + '</div>' +
      '<div id="script-box" style="display:none;background:#f8fafc;padding:10px;border-radius:8px;border:1px dashed #94a3b8;font-size:13.5px;">' + sc6 + '</div></div>' +
      d6.questions.map(function(q, qi) {
        return '<div class="card"><div><strong>Câu ' + (qi + 1) + ':</strong> ' + q.before + ' <input type="text" class="fill-inp" id="fill-inp-' + qi + '" placeholder="Tối đa ' + d6.max_words + ' từ..." oninput="checkWordLimit(' + qi + ',' + d6.max_words + ')"> ' + q.after + '</div>' +
          '<div id="limit-warn-' + qi + '" style="color:#dc2626;font-size:12.5px;font-weight:700;margin-top:4px;"></div><div class="exp-box" id="exp-' + qi + '">💡 ' + q.exp + '</div></div>';
      }).join('') + '<button class="btn-submit" id="btn-grade-listen" onclick="gradeFillPart()">✅ Chấm Điểm Điền Từ</button> <span id="l-score" style="font-weight:800;margin-left:10px;color:#1e3a8a;"></span>';
  } else if (curLP === 7) {
    var d7 = getCurItem('part7'), sc7 = d7.script.map(function(s) { return '<p><strong>' + s.spk + ':</strong> ' + s.en + '</p>'; }).join('');
    box.innerHTML = '<div class="card"><h3>Phần 7: ' + d7.title + '</h3>' + switcherBar('part7') + '<div style="margin-top:10px;">' + audioCtrl('playCurScript(\'part7\'', true) + '</div>' +
      '<div id="script-box" style="display:none;background:#f8fafc;padding:10px;border-radius:8px;border:1px dashed #94a3b8;font-size:13.5px;">' + sc7 + '</div></div>' +
      d7.questions.map(function(it, qi) {
        var opts = it.opts.map(function(o, oi) { return '<button class="opt-btn" id="p7-' + qi + '-' + oi + '" onclick="pickChoice(' + qi + ',' + oi + ',4)">' + o + '</button>'; }).join('');
        return '<div class="card"><div style="font-weight:700;">Câu ' + (qi + 1) + ': ' + it.q + '</div><div class="opt-row">' + opts + '</div><div class="exp-box" id="exp-' + qi + '">💡 ' + it.exp + '</div></div>';
      }).join('') + '<button class="btn-submit" id="btn-grade-listen" onclick="gradeChoicePart(\'part7\',\'p7\')">✅ Chấm Điểm Phần 7</button> <span id="l-score" style="font-weight:800;margin-left:10px;color:#1e3a8a;"></span>';
  }
}
function pickChoice(qi, oi, n) {
  ansState[qi] = oi; var p = (curLP === 2) ? 'p2' : (curLP === 3 ? 'p3' : 'p7');
  for (var i = 0; i < n; i++) { var el = document.getElementById(p + '-' + qi + '-' + i); if (el) { el.classList.remove('sel', 'ok', 'bad'); if (i === oi) el.classList.add('sel'); } }
}
function gradeChoicePart(key, p) {
  var item = getCurItem(key);
  var list = (key === 'part7') ? item.questions : LISTENING_DB[curLG][key], r = 0;
  list.forEach(function(q, qi) {
    q.opts.forEach(function(_, oi) { var el = document.getElementById(p + '-' + qi + '-' + oi); if (el) { el.classList.remove('sel'); if (oi === q.ans) el.classList.add('ok'); else if (ansState[qi] === oi) el.classList.add('bad'); } });
    if (ansState[qi] === q.ans) r++; var ex = document.getElementById('exp-' + qi); if (ex) ex.style.display = 'block';
  });
  document.getElementById('l-score').textContent = 'Kết quả: Đúng ' + r + '/' + list.length + ' câu!';
}
function pickTF(qi, v) { ansState[qi] = v; ['T','F','NG'].forEach(function(k) { var el = document.getElementById('p5-' + qi + '-' + k); if (el) { el.classList.remove('sel', 'ok', 'bad'); if (k === v) el.classList.add('sel'); } }); }
function gradeTFPart() {
  var list = getCurItem('part5').questions, r = 0;
  list.forEach(function(q, qi) {
    ['T','F','NG'].forEach(function(k) { var el = document.getElementById('p5-' + qi + '-' + k); if (el) { el.classList.remove('sel'); if (k === q.ans) el.classList.add('ok'); else if (ansState[qi] === k) el.classList.add('bad'); } });
    if (ansState[qi] === q.ans) r++; var ex = document.getElementById('exp-' + qi); if (ex) ex.style.display = 'block';
  });
  document.getElementById('l-score').textContent = 'Kết quả: Đúng ' + r + '/' + list.length + ' câu!';
}
function checkWordLimit(qi, maxW) {
  var inp = document.getElementById('fill-inp-' + qi), w = document.getElementById('limit-warn-' + qi);
  if (!inp || !w) return; var cnt = inp.value.trim().split(/\s+/).filter(Boolean).length;
  w.textContent = (cnt > maxW) ? ('⚠️ Vượt quá tối đa ' + maxW + ' từ (đang nhập ' + cnt + ' từ)!') : '';
}
function gradeFillPart() {
  var d6 = getCurItem('part6'), r = 0;
  d6.questions.forEach(function(q, qi) {
    var inp = document.getElementById('fill-inp-' + qi), val = (inp ? inp.value : '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (val.split(' ').filter(Boolean).length <= d6.max_words && val === q.ans.toLowerCase()) { r++; if (inp) { inp.style.borderColor = '#16a34a'; inp.style.background = '#dcfce7'; } }
    else if (inp) { inp.style.borderColor = '#dc2626'; inp.style.background = '#fee2e2'; }
    var ex = document.getElementById('exp-' + qi); if (ex) ex.style.display = 'block';
  });
  document.getElementById('l-score').textContent = 'Kết quả: Đúng ' + r + '/' + d6.questions.length + ' câu!';
}
renderListen();
