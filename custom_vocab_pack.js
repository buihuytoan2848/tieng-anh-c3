(function() {
  window.encodeVocabPkg = function(obj) {
    return btoa(unescape(encodeURIComponent(JSON.stringify(obj))));
  };
  window.decodeVocabPkg = function(b64) {
    try { return JSON.parse(decodeURIComponent(escape(atob(b64)))); }
    catch (e) { return null; }
  };

  window.DEFAULT_PKG = {
    title: "Unit 10: Nguồn Năng Lượng & Môi Trường",
    cls: "7A",
    tasks: [1, 2, 3, 4, 5, 6],
    items: [
      { en: "protect", vi: "bảo vệ", ex: "Everyone must work together to protect our green environment." },
      { en: "pollute", vi: "gây ô nhiễm", ex: "Smoke from old factories can pollute the air in big cities." },
      { en: "solar energy", vi: "năng lượng mặt trời", ex: "Many families install roof panels to use clean solar energy." },
      { en: "reusable bag", vi: "túi tái sử dụng", ex: "My mother always brings a reusable bag when going shopping." },
      { en: "save electricity", vi: "tiết kiệm điện", ex: "Remember to turn off unused lights to save electricity at home." }
    ]
  };

  window.speakMobileSafe = function(text, rate) {
    var txt = String(text || '').trim();
    if (!txt) return;
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(txt);
        u.lang = 'en-US';
        u.rate = rate || 0.9;
        u.volume = 1.0;
        var voices = window.speechSynthesis.getVoices();
        var enVoice = voices.find(function(v) { return /en[-_]US|en[-_]GB/i.test(v.lang); });
        if (enVoice) u.voice = enVoice;
        window._curUtter = u;
        window.speechSynthesis.speak(u);
        return;
      } catch (e) {}
    }
    try {
      var au = new Audio('https://google.com' + encodeURIComponent(txt));
      au.playbackRate = rate || 0.95;
      au.play();
    } catch (e2) {}
  };

  window.scramblePhrase = function(phrase) {
    return String(phrase || '').trim().split(/\s+/).map(function(word) {
      var chars = word.split('');
      if (chars.length <= 1) return chars;
      var sh = chars.slice();
      for (var t = 0; t < 8; t++) {
        for (var i = sh.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var tmp = sh[i]; sh[i] = sh[j]; sh[j] = tmp;
        }
        if (sh.join('') !== chars.join('')) break;
      }
      return sh;
    });
  };

  window.buildGapFillQuestions = function(items) {
    var qs = [];
    var sgkPool = [];
    if (typeof DB !== 'undefined') {
      Object.keys(DB).forEach(function(bk) {
        Object.keys(DB[bk]).forEach(function(gr) {
          (DB[bk][gr] || []).forEach(function(r) { if (r[4]) sgkPool.push(r[4]); });
        });
      });
    }
    var templates = [
      function(it) { return 'In today\'s lesson, our teacher explained the importance of ______ (' + it.vi + ') in daily life.'; },
      function(it) { return 'Students should learn how to use the phrase "______" (' + it.vi + ') accurately in school exams.'; },
      function(it) { return 'Many people around the world are paying more attention to ______ (' + it.vi + ') nowadays.'; }
    ];

    items.forEach(function(it, idx) {
      var reEsc = it.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      var rx = new RegExp('\\b' + reEsc + '\\b', 'i');
      if (it.ex && rx.test(it.ex)) {
        qs.push({ sentence: it.ex.replace(rx, '__________') + ' (' + it.vi + ')', answer: it.en });
      } else {
        var found = sgkPool.find(function(s) { return rx.test(s); });
        if (found) {
          qs.push({ sentence: found.replace(rx, '__________') + ' (' + it.vi + ')', answer: it.en });
        } else {
          qs.push({ sentence: templates[idx % templates.length](it), answer: it.en });
        }
      }
    });

    var extraIdx = 0;
    while (qs.length < 8 && items.length > 0) {
      var pick = items[extraIdx % items.length];
      var tpl = templates[(extraIdx + 1) % templates.length](pick);
      qs.push({ sentence: tpl, answer: pick.en });
      extraIdx++;
    }
    return qs.slice(0, 10);
  };

  window.checkStudentSentence = function(targetPhrase, sentence) {
    var s = String(sentence || '').trim();
    if (!s) return { ok: false, msg: "⚠️ Em chưa nhập câu tiếng Anh!" };
    if (s.split(/\s+/).filter(Boolean).length < 4) return { ok: false, msg: "⚠️ Câu cần tối thiểu 4 từ đầy đủ chủ ngữ - vị ngữ!" };
    var lowS = s.toLowerCase();
    var tokens = String(targetPhrase || '').toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/).filter(function(w) { return w.length > 2; });
    if (!tokens.length) tokens = [String(targetPhrase || '').toLowerCase().trim()];
    var okW = tokens.every(function(tk) {
      var stem = tk.length > 4 ? tk.slice(0, tk.length - 1) : tk;
      return lowS.indexOf(stem) !== -1;
    });
    if (!okW) return { ok: false, msg: '❌ Câu chưa chứa từ mới "' + targetPhrase + '".' };
    return { ok: true, msg: '✅ Câu hợp lệ và dùng đúng từ "' + targetPhrase + '"!' };
  };

  window.scoreSpeechMatch = function(target, spoken) {
    var tArr = String(target || '').toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);
    var sLow = String(spoken || '').toLowerCase();
    if (!tArr.length) return 0;
    var hit = 0;
    tArr.forEach(function(w) {
      var stem = w.length > 4 ? w.slice(0, w.length - 1) : w;
      if (sLow.indexOf(stem) !== -1) hit++;
    });
    return parseFloat(((hit / tArr.length) * 10).toFixed(1));
  };
})();
