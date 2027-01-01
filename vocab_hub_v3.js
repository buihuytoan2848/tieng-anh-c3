(function() {
  var books = (typeof DB !== 'undefined') ? Object.keys(DB) : ['Global Success', 'Friends Plus', 'i-Learn Smart World'];
  var curBook = books[0], curGrade = '7', curUnit = 'ALL', hideVi = false, autoTimer = null, autoIdx = 0;

  function getUnitIcon(uName) {
    var s = String(uName || '').toLowerCase();
    if (s === 'all') return '🌟';
    if (/hobb|free time|leisure/.test(s)) return '🎨';
    if (/health|living|fit/.test(s)) return '🥗';
    if (/community|service|volunteer/.test(s)) return '🤝';
    if (/music|art/.test(s)) return '🎵';
    if (/food|drink|cuisine/.test(s)) return '🍜';
    if (/school|education|study/.test(s)) return '🏫';
    if (/traffic|transport/.test(s)) return '🚦';
    if (/film|movie|cinema/.test(s)) return '🎬';
    if (/festival|celebrat|tet/.test(s)) return '🏮';
    if (/energy|power|solar/.test(s)) return '⚡';
    if (/travel|future|space/.test(s)) return '🚀';
    if (/english|country|world|global/.test(s)) return '🌍';
    if (/environment|green|nature|pollution/.test(s)) return '🌱';
    if (/tech|robot|science|digital/.test(s)) return '🤖';
    if (/tourism|wonder|heritage|city|village/.test(s)) return '🏛️';
    if (/career|job|work/.test(s)) return '💼';
    return '📖';
  }

  window.speakVWord = function(txt, rate) {
    if (!txt || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(String(txt));
    u.lang = 'en-US'; u.rate = rate || 0.9; window._curUtter = u;
    window.speechSynthesis.speak(u);
  };

  function renderBookBtns() {
    var shortMap = { 'Global Success': 'Global Success', 'Friends Plus': 'Friends Plus', 'i-Learn Smart World': 'Smart World' };
    document.getElementById('v-book-bar').innerHTML = books.map(function(b) {
      var lbl = shortMap[b] || b;
      return '<button class="sel-btn' + (b === curBook ? ' active' : '') + '" onclick="setVBook(\'' + b.replace(/'/g, "\\'") + '\')">' + lbl + '</button>';
    }).join('');
  }

  window.setVBook = function(b) { curBook = b; curUnit = 'ALL'; stopAutoPlay(); renderBookBtns(); renderUnitTiles(); renderWordCards(); };
  window.setVGrade = function(g, btn) {
    curGrade = g; curUnit = 'ALL'; stopAutoPlay();
    document.querySelectorAll('#v-grade-bar .sel-btn').forEach(function(x) { x.classList.remove('active'); });
    if (btn) btn.classList.add('active');
    renderUnitTiles(); renderWordCards();
  };
  window.setVUnit = function(u) { curUnit = u; stopAutoPlay(); renderUnitTiles(); renderWordCards(); };

  function getGradeRows() {
    return (typeof DB !== 'undefined' && DB[curBook] && DB[curBook][curGrade]) ? DB[curBook][curGrade] : [];
  }

  function renderUnitTiles() {
    var rows = getGradeRows();
    var counts = {}, order = [];
    rows.forEach(function(r) {
      var u = r[0] || 'Khác';
      if (!counts[u]) { counts[u] = 0; order.push(u); }
      counts[u]++;
    });
    var html = '<button class="u-tile' + (curUnit === 'ALL' ? ' active' : '') + '" onclick="setVUnit(\'ALL\')">🌟 Tất cả (' + rows.length + ' từ)</button>';
    order.forEach(function(u) {
      var icon = getUnitIcon(u);
      var esc = u.replace(/'/g, "\\'");
      html += '<button class="u-tile' + (curUnit === u ? ' active' : '') + '" title="' + u + '" onclick="setVUnit(\'' + esc + '\')">' + icon + ' ' + u + ' (' + counts[u] + ')</button>';
    });
    document.getElementById('v-unit-grid').innerHTML = html;
  }

  window.getFilteredWords = function() {
    var rows = getGradeRows();
    var q = (document.getElementById('v-search').value || '').trim().toLowerCase();
    return rows.filter(function(r) {
      if (curUnit !== 'ALL' && r[0] !== curUnit) return false;
      if (!q) return true;
      return (r[1] && r[1].toLowerCase().indexOf(q) !== -1) || (r[2] && r[2].toLowerCase().indexOf(q) !== -1);
    });
  };

  window.renderWordCards = function() {
    var list = window.getFilteredWords();
    var wrap = document.getElementById('v-cards-wrap');
    if (!list.length) {
      wrap.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:24px;background:#fff;border-radius:12px;color:#64748b;">Không tìm thấy từ vựng phù hợp.</div>';
      return;
    }
    wrap.innerHTML = list.map(function(r, idx) {
      var en = r[1] || '', vi = r[2] || '', ipa = r[3] || '', ex = r[4] || '';
      var escEn = en.replace(/'/g, "\\'");
      return '<div class="w-card" id="wc-' + idx + '">' +
        '<div><div class="w-top"><div><span class="w-en">' + (idx + 1) + '. ' + en + '</span><span class="w-ipa">' + ipa + '</span></div>' +
        '<div style="display:flex;gap:4px;"><button class="spk-btn" onclick="speakVWord(\'' + escEn + '\',0.9)">🔊</button>' +
        '<button class="spk-btn" onclick="speakVWord(\'' + escEn + '\',0.68)">🐢</button></div></div>' +
        '<div class="w-vi' + (hideVi ? ' hidden-vi' : '') + '" onclick="this.classList.remove(\'hidden-vi\')">🇻🇳 ' + vi + '</div></div>' +
        (ex ? ('<div class="w-ex">💬 ' + ex + '</div>') : '') + '</div>';
    }).join('');
  };

  window.toggleHideVi = function() {
    hideVi = !hideVi;
    var btn = document.getElementById('btn-toggle-vi');
    btn.textContent = hideVi ? '👀 Hiện Lại Nghĩa Việt' : '👁️ Ẩn Nghĩa (Tự Dò Bài)';
    renderWordCards();
  };

  function stopAutoPlay() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    var btn = document.getElementById('btn-auto-play');
    if (btn) { btn.textContent = '🔊 Đọc Cả Unit'; btn.style.background = '#059669'; }
  }

  window.toggleAutoPlay = function() {
    if (autoTimer) { stopAutoPlay(); return; }
    var list = window.getFilteredWords();
    if (!list.length) return;
    autoIdx = 0;
    var btn = document.getElementById('btn-auto-play');
    btn.textContent = '⏹️ Dừng Đọc'; btn.style.background = '#dc2626';
    function step() {
      if (autoIdx >= list.length) { stopAutoPlay(); return; }
      window.speakVWord(list[autoIdx][1], 0.88);
      document.querySelectorAll('.w-card').forEach(function(c) { c.style.outline = 'none'; });
      var curCard = document.getElementById('wc-' + autoIdx);
      if (curCard) { curCard.style.outline = '2px solid #0284c7'; curCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
      autoIdx++;
    }
    step();
    autoTimer = setInterval(step, 2400);
  };

  renderBookBtns(); renderUnitTiles(); renderWordCards();
})();
