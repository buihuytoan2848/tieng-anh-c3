// ============================================================================
// TEACHER VOCABULARY ASSIGNMENT & 5-PART STUDENT ROOM (v76)
// Enhances #g6-tc-modal into 2 Tabs + Student ?vtask=... 5-Part Interactive Room
// ============================================================================
(function() {
  var POS_LABELS = {
    'n': 'Danh từ (n.)',
    'v': 'Động từ (v.)',
    'adj': 'Tính từ (adj.)',
    'adv': 'Trạng từ (adv.)',
    'phr': 'Cụm từ (phr.)',
    'phr.v': 'Cụm động từ (phr.v.)',
    'prep': 'Giới từ (prep.)',
    'conj': 'Liên từ (conj.)'
  };

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function normW(w) { return String(w || '').toLowerCase().replace(/[^a-z0-9'\s-]/g, '').trim(); }
  function stripNonAlnum(w) { return String(w || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }

  function guessPos(word, vi) {
    var w = word.trim().toLowerCase(), v = (vi || '').toLowerCase();
    if (w.indexOf(' ') !== -1) {
      if (/^(look|put|turn|get|come|run|carry|take|give|keep|break|cut|pick|find|set|make|bring|hold)\b/.test(w)) return 'phr.v';
      return 'phr';
    }
    if (/(ly)$/.test(w) && w.length > 4) return 'adv';
    if (/(tion|sion|ment|ness|ity|ship|ence|ance|ism|er|or|ist)$/.test(w)) return 'n';
    if (/(ful|less|ous|ive|able|ible|al|ic|ing|ed)$/.test(w)) return 'adj';
    if (/(ate|ize|ise|ify)$/.test(w)) return 'v';
    if (/^(đi|làm|ăn|uống|xem|nghe|đọc|viết|học|chơi|giúp|bảo vệ|giảm|tăng|gây|tham gia|đăng ký|mua|bán|sử dụng|thực hiện|tìm)/.test(v)) return 'v';
    if (/(rất|đẹp|xanh|sạch|lớn|nhỏ|nhanh|chậm|cao|thấp|tốt|xấu|mới|cũ|bền vững|trôi chảy|thân thiện|quan trọng)/.test(v)) return 'adj';
    return 'n';
  }

  function fullPosLabel(code) {
    var k = String(code || 'n').toLowerCase().replace(/\.$/, '');
    return POS_LABELS[k] || POS_LABELS[code] || 'Danh từ (n.)';
  }

  function makeExampleSent(item) {
    if (item.ex) return item.ex;
    var w = item.w, pos = (item.pos || 'n').toLowerCase().replace(/\.$/, '');
    if (pos === 'v') return 'Students should practise how to ' + w + ' every day.';
    if (pos === 'phr.v') return 'Our class decided to ' + w + ' this important task together.';
    if (pos === 'adj') return 'This is a very ' + w + ' idea for our school project.';
    if (pos === 'adv') return 'She spoke ' + w + ' during the English speaking club.';
    if (pos === 'phr') return 'Remember to use "' + w + '" naturally when writing essays.';
    return 'Learning the word ' + w + ' helps us understand English lessons better.';
  }

  function makeClozeSent(item, idx) {
    var pos = (item.pos || 'n').toLowerCase().replace(/\.$/, '');
    var templates = {
      'v': [
        'Every good student tries to ______ carefully before important exams.',
        'Our teacher asked us to ______ in pairs during today\'s speaking lesson.',
        'We can ______ our English skills faster by practising ten minutes daily.',
        'Please remember to ______ the instructions clearly before starting.'
      ],
      'phr.v': [
        'Don\'t ______ today\'s homework until the last minute before class.',
        'Our team will ______ a quick survey about teen reading habits.',
        'You should always ______ unfamiliar words in a reliable dictionary.',
        'We decided not to ______ the outdoor school trip despite light rain.'
      ],
      'adj': [
        'It is really ______ to review key vocabulary right before bed.',
        'Our neighbourhood feels much more ______ after planting shade trees.',
        'That was an extremely ______ presentation from Group Two.',
        'Modern classrooms are becoming more ______ for young learners.'
      ],
      'adv': [
        'She completed the 40-question mock test ______ and calmly.',
        'Speak ______ so everyone in the hall can hear your answer clearly.',
        'Technology has changed the way students learn very ______.',
        'He revised his notes ______ throughout the final semester.'
      ],
      'phr': [
        'Using the expression ______ makes your English conversation sound natural.',
        'Our school club shared a helpful lesson about ______ this morning.',
        'Many candidates remembered ______ during the entrance speaking interview.',
        'Remember to apply ______ correctly inside formal announcements.'
      ],
      'n': [
        'In Unit review, we discussed the role of ______ in modern daily life.',
        'Protecting local ______ helps keep our community proud and thriving.',
        'My classmate wrote a short paragraph describing ______ clearly.',
        'The school library displays useful books explaining ______ in detail.'
      ]
    };
    var pool = templates[pos] || templates['n'];
    return pool[idx % pool.length];
  }

  // Base64URL UTF-8 helpers (handles Vietnamese diacritics reliably!)
  function encodeTask(obj) {
    var json = JSON.stringify(obj);
    var bytes = new TextEncoder().encode(json);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decodeTask(str) {
    var b64 = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  // Safe shared MediaRecorder playback cache (no crash without mic!)
  window.tvRecUrls = {};
  window.tvMediaStream = null;
  window.tvActiveRecorder = null;

  function findKnownIpa(w) {
    var nk = stripNonAlnum(w);
    var pools = [
      window.G6_UNITS_12, window.G7_UNITS_12, window.G8_UNITS_12, window.G9_UNITS_12,
      window.G10_TRACK_15, window.THPT10_UNITS_10, window.THPT11_UNITS_10,
      window.THPT12_UNITS_10, window.DAIHOC_EXAMS_10,
      window.IELTS_MASTER && window.IELTS_MASTER.topics,
      window.SAT_MASTER && window.SAT_MASTER.topics,
      window.VSTEP_MASTER && window.VSTEP_MASTER.topics,
      window.TOEIC_MASTER && window.TOEIC_MASTER.parts
    ];
    for (var p = 0; p < pools.length; p++) {
      var arr = pools[p];
      if (!Array.isArray(arr)) continue;
      for (var i = 0; i < arr.length; i++) {
        var vc = arr[i].vocab || [];
        for (var j = 0; j < vc.length; j++) {
          if (stripNonAlnum(vc[j][0]) === nk) return vc[j][1];
        }
      }
    }
    return '';
  }

  function parseVocabLines(rawText) {
    var lines = String(rawText || '').split(/\r?\n/).map(function(l){ return l.trim(); }).filter(Boolean);
    var out = [];
    lines.forEach(function(line) {
      var parts;
      if (line.indexOf('|') !== -1) parts = line.split('|').map(function(x){ return x.trim(); });
      else if (line.indexOf(' - ') !== -1) parts = line.split(' - ').map(function(x){ return x.trim(); });
      else if (line.indexOf(':') !== -1) parts = line.split(':').map(function(x){ return x.trim(); });
      else parts = [line];

      var w = parts[0] || '', pos = '', ipa = '', vi = '';
      if (parts.length >= 4) { pos = parts[1]; ipa = parts[2]; vi = parts.slice(3).join(' '); }
      else if (parts.length === 3) {
        if (/^\/.*\/$/.test(parts[1])) { ipa = parts[1]; vi = parts[2]; }
        else { pos = parts[1]; vi = parts[2]; }
      } else if (parts.length === 2) { vi = parts[1]; }
      if (!w) return;
      if (!vi) vi = '(nghĩa tiếng Việt)';
      if (!pos) pos = guessPos(w, vi);
      if (!ipa) ipa = findKnownIpa(w) || ('/' + w.toLowerCase() + '/');
      var item = { w: w, pos: pos.replace(/\.$/, '').toLowerCase(), ipa: ipa, vi: vi };
      item.ex = makeExampleSent(item);
      out.push(item);
    });
    return out;
  }

  // ==================== 1. TEACHER CORNER 2-TAB UPGRADE ====================
  function tvGradeLabel(g) {
    var m = {
      '6': 'Lớp 6', '7': 'Lớp 7', '8': 'Lớp 8', '9': 'Lớp 9',
      '10': 'Ôn Thi Vào 10', 'thpt10': 'Lớp 10 (THPT)',
      'thpt11': 'Lớp 11 (THPT)', 'thpt12': 'Lớp 12 (THPT)',
      'daihoc': 'Thực Chiến Thi Đại Học',
      'ielts': 'Luyện Thi IELTS', 'sat': 'Digital SAT (RW)',
      'vstep': 'VSTEP (B1 – B2)', 'toeic': 'Luyện Thi TOEIC'
    };
    return m[String(g || '6')] || ('Lớp ' + g);
  }
  function tvGetGradeUnits(g) {
    g = String(g || '6');
    if (g === '10' && Array.isArray(window.G10_TRACK_15)) return window.G10_TRACK_15;
    if (g === 'thpt10' && Array.isArray(window.THPT10_UNITS_10)) return window.THPT10_UNITS_10;
    if (g === 'thpt11' && Array.isArray(window.THPT11_UNITS_10)) return window.THPT11_UNITS_10;
    if (g === 'thpt12' && Array.isArray(window.THPT12_UNITS_10)) return window.THPT12_UNITS_10;
    if (g === 'daihoc' && Array.isArray(window.DAIHOC_EXAMS_10)) return window.DAIHOC_EXAMS_10;
    if (g === 'ielts' && window.IELTS_MASTER && Array.isArray(window.IELTS_MASTER.topics)) return window.IELTS_MASTER.topics;
    if (g === 'sat' && window.SAT_MASTER && Array.isArray(window.SAT_MASTER.topics)) return window.SAT_MASTER.topics;
    if (g === 'vstep' && window.VSTEP_MASTER && Array.isArray(window.VSTEP_MASTER.topics)) return window.VSTEP_MASTER.topics;
    if (g === 'toeic' && window.TOEIC_MASTER && Array.isArray(window.TOEIC_MASTER.parts)) return window.TOEIC_MASTER.parts;
    if (typeof window._gGetUnits === 'function') return window._gGetUnits(g);
    return window.G6_UNITS_12 || [];
  }

  window.tvSwitchTcTab = function(tabNum) {
    var t1 = document.getElementById('tc-panel-exam');
    var t2 = document.getElementById('tc-panel-vocab');
    var b1 = document.getElementById('tc-tab-btn-1');
    var b2 = document.getElementById('tc-tab-btn-2');
    if (t1) t1.style.display = (tabNum === 1 ? 'block' : 'none');
    if (t2) t2.style.display = (tabNum === 2 ? 'block' : 'none');
    if (b1) {
      b1.style.background = (tabNum === 1 ? 'linear-gradient(180deg,#38bdf8,#0ea5e9)' : '#f1f5f9');
      b1.style.color = (tabNum === 1 ? '#fff' : '#334155');
      b1.style.borderBottomColor = (tabNum === 1 ? '#0369a1' : '#cbd5e1');
    }
    if (b2) {
      b2.style.background = (tabNum === 2 ? 'linear-gradient(180deg,#a78bfa,#8b5cf6)' : '#f1f5f9');
      b2.style.color = (tabNum === 2 ? '#fff' : '#334155');
      b2.style.borderBottomColor = (tabNum === 2 ? '#6d28d9' : '#cbd5e1');
    }
    if (tabNum === 2) window.tvLoadGradeForVocab(document.getElementById('tv-g-sel')?.value || '6');
  };

  window.tvLoadGradeForVocab = function(g) {
    g = String(g || '6');
    var uSel = document.getElementById('tv-u-sel');
    if (!uSel) return;
    if (typeof window._gIsDataReady === 'function' && !window._gIsDataReady(g)) {
      uSel.innerHTML = '<option>Đang tải...</option>';
      window.ensureGradeDataLoaded(g, function() { window.tvLoadGradeForVocab(g); });
      return;
    }
    var units = tvGetGradeUnits(g);
    uSel.innerHTML = units.map(function(u, i) {
      return '<option value="' + i + '">' + esc(u.name || u.short) + '</option>';
    }).join('');
    window.tvLoadUnitWords();
  };

  window.tvLoadUnitWords = function() {
    var g = document.getElementById('tv-g-sel')?.value || '6';
    var uIdx = parseInt(document.getElementById('tv-u-sel')?.value || '0', 10) || 0;
    var box = document.getElementById('tv-unit-words-box');
    if (!box) return;
    var units = tvGetGradeUnits(g);
    var u = units[uIdx];
    if (!u || !Array.isArray(u.vocab)) { box.innerHTML = '<i>Chưa có từ vựng</i>'; return; }
    box.innerHTML = u.vocab.map(function(v, vi) {
      var pos = (v[3] ? String(v[3]).replace(/\.$/, '').toLowerCase() : '') || guessPos(v[0], v[2]);
      var colNote = v[4] ? (' • ' + v[4]) : '';
      return '<label style="display:flex;align-items:center;gap:5px;padding:4px 7px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:7px;font-size:12px;font-weight:700;cursor:pointer;">' +
        '<input type="checkbox" class="tv-src-wchk" data-w="' + esc(v[0]) + '" data-pos="' + esc(pos) + '" data-ipa="' + esc(v[1]) + '" data-vi="' + esc(v[2] + colNote) + '" checked/> ' +
        '<span>' + esc(v[0]) + ' <small style="color:#64748b;">(' + esc(v[2]) + ')</small></span></label>';
    }).join('');
  };

  window.tvPushSelectedWords = function() {
    var ta = document.getElementById('tv-custom-ta');
    if (!ta) return;
    var lines = [];
    document.querySelectorAll('.tv-src-wchk:checked').forEach(function(c) {
      lines.push(c.dataset.w + ' | ' + c.dataset.pos + ' | ' + c.dataset.ipa + ' | ' + c.dataset.vi);
    });
    if (!lines.length) return;
    ta.value = (ta.value.trim() ? ta.value.trim() + '\n' : '') + lines.join('\n');
    var msg = document.getElementById('tv-export-msg');
    if (msg) { msg.style.color = '#0369a1'; msg.textContent = '✅ Đã nạp ' + lines.length + ' từ vào danh sách giao bài!'; }
  };

  function tvCollectConfig() {
    var title = (document.getElementById('tv-title-inp')?.value || 'Bài Tập Từ Mới & Cụm Từ Mới').trim();
    var g = document.getElementById('tv-g-sel')?.value || '6';
    var ta = document.getElementById('tv-custom-ta')?.value || '';
    var words = parseVocabLines(ta);
    if (!words.length) {
      // Auto-grab checked SGK words if textarea is still empty
      document.querySelectorAll('.tv-src-wchk:checked').forEach(function(c) {
        var it = { w: c.dataset.w, pos: c.dataset.pos, ipa: c.dataset.ipa, vi: c.dataset.vi };
        it.ex = makeExampleSent(it);
        words.push(it);
      });
    }
    var parts = [];
    [1, 2, 3, 4, 5].forEach(function(k) {
      var cb = document.getElementById('tv-part-chk-' + k);
      if (cb && cb.checked) parts.push(k);
    });
    return { t: title, g: String(g), parts: parts, words: words.slice(0, 20) };
  }

  function tvBuildWorksheetHtml(cfg) {
    var partTitles = {
      1: 'PHẦN I. NGHE PHÁT ÂM & XẾP CHỮ CÁI',
      2: 'PHẦN II. LUYỆN ĐỌC PHÁT ÂM AI',
      3: 'PHẦN III. ĐIỀN TỪ MỚI VÀO CHỖ TRỐNG (8 CÂU NGỮ CẢNH)',
      4: 'PHẦN IV. ĐẶT 1 CÂU TIẾNG ANH ỨNG DỤNG CHO MỖI TỪ',
      5: 'PHẦN V. TRẮC NGHIỆM KIỂM TRA NGHĨA NHANH'
    };
    var html = '<div style="font-size:13px;">' +
      '<p style="text-align:center;font-size:16px;font-weight:bold;margin:2px 0;">PHIẾU GIAO TỪ MỚI &amp; CỤM TỪ MỚI — ' + esc(cfg.t.toUpperCase()) + '</p>' +
      '<p style="text-align:center;font-size:12px;margin:2px 0;"><i>Khối: ' + esc(tvGradeLabel(cfg.g)) + ' • Số lượng: ' + cfg.words.length + ' từ • Nhiệm vụ: ' + cfg.parts.map(function(p){ return 'Phần ' + ['I','II','III','IV','V'][p-1]; }).join(', ') + '</i></p>' +
      '<p style="border-bottom:1px dashed #64748b;padding-bottom:6px;"><b>Họ và tên:</b> .............................................. &nbsp;&nbsp; <b>Lớp:</b> ......... &nbsp;&nbsp; <b>Điểm:</b> ......... / 10</p>' +
      '<table border="1" cellspacing="0" cellpadding="5" style="width:100%;border-collapse:collapse;font-size:12px;margin:8px 0;"><tr><th>STT</th><th>Từ / Cụm từ</th><th>Từ loại</th><th>Phiên âm IPA</th><th>Nghĩa tiếng Việt</th></tr>' +
      cfg.words.map(function(it, i) {
        return '<tr><td align="center">' + (i+1) + '</td><td><b>' + esc(it.w) + '</b></td><td>' + esc(fullPosLabel(it.pos)) + '</td><td>' + esc(it.ipa) + '</td><td>' + esc(it.vi) + '</td></tr>';
      }).join('') + '</table>';
    cfg.parts.forEach(function(p) {
      html += '<h4 style="margin:10px 0 4px;color:#1e3a8a;border-bottom:1px solid #cbd5e1;">' + partTitles[p] + '</h4>';
      if (p === 1) html += '<p style="font-size:12px;">Học sinh sắp xếp các chữ cái bị xáo trộn thành từ/cụm từ đúng và đọc to 3 lần.</p>';
      if (p === 2) html += '<p style="font-size:12px;">Học sinh thu âm đọc từng từ bằng AI trên luyentienganh365.com và nghe lại giọng đối chiếu mẫu.</p>';
      if (p === 3) {
        html += '<p style="font-size:12px;"><b>Word bank:</b> ' + cfg.words.map(function(x){ return esc(x.w); }).join(' • ') + '</p>';
        for (var i = 0; i < 8; i++) {
          var wd = cfg.words[i % cfg.words.length];
          html += '<p style="font-size:12px;margin:3px 0;">' + (i+1) + '. ' + esc(makeClozeSent(wd, i)) + '</p>';
        }
      }
      if (p === 4) {
        cfg.words.forEach(function(it, i) {
          html += '<p style="font-size:12px;margin:5px 0;">' + (i+1) + '. <b>' + esc(it.w) + '</b>: ....................................................................................................</p>';
        });
      }
      if (p === 5) {
        cfg.words.forEach(function(it, i) {
          html += '<p style="font-size:12px;margin:3px 0;">' + (i+1) + '. Nghĩa của <b>' + esc(it.w) + '</b> là: ........................................</p>';
        });
      }
    });
    return html + '</div>';
  }

  window.tvExport = function(mode) {
    var msg = document.getElementById('tv-export-msg');
    var cfg = tvCollectConfig();
    if (!cfg.words.length) {
      if (msg) { msg.style.color = '#dc2626'; msg.textContent = '⚠️ Vui lòng chọn hoặc nhập ít nhất 1 từ mới!'; }
      return;
    }
    if (!cfg.parts.length) {
      if (msg) { msg.style.color = '#dc2626'; msg.textContent = '⚠️ Vui lòng tích chọn ít nhất 1 nhiệm vụ (Phần I–V)!'; }
      return;
    }
    try { if (typeof window.gtag === 'function') window.gtag('event', 'teacher_assignment_created', { type: 'vocab', export_mode: String(mode || '') }); } catch (e) {}
    if (mode === 'zalo') {
      var token = encodeTask(cfg);
      var base = (location.protocol === 'file:' ? location.href.split('?')[0] : location.origin + location.pathname);
      var url = base + '?vtask=' + token;
      window._tvLastLink = url;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).catch(function(){});
      if (msg) {
        msg.style.color = '#15803d';
        msg.innerHTML = '✅ Đã tạo &amp; copy link giao bài (' + cfg.words.length + ' từ • ' + cfg.parts.length + ' phần)!<br/>' +
          '<a href="' + url + '" style="color:#0284c7;text-decoration:underline;word-break:break-all;">' + esc(url.slice(0, 110)) + '...</a><br/>' +
          '<button type="button" id="tv-open-preview-btn" onclick="document.getElementById(\'g6-tc-modal\').style.display=\'none\';window.tvOpenStudentRoom(window._tvLastCfg);" style="margin-top:6px;background:#8b5cf6;color:#fff;border:none;border-bottom:3px solid #6d28d9;padding:6px 12px;border-radius:8px;font-weight:800;cursor:pointer;">👁️ Mở Thử Phòng Học Học Sinh</button>';
      }
      window._tvLastCfg = cfg;
      return;
    }
    var sheetHtml = tvBuildWorksheetHtml(cfg);
    if (mode === 'pdf') {
      if (typeof window.openG6PdfReport === 'function') {
        window.openG6PdfReport('teacher_exam', sheetHtml, '📚 PHIẾU GIAO TỪ MỚI & CỤM TỪ MỚI');
      }
      if (msg) { msg.style.color = '#0369a1'; msg.textContent = '✅ Đã mở bản xem trước PDF A4 (' + cfg.words.length + ' từ)!'; }
      return;
    }
    if (mode === 'word') {
      var wordDoc = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Phieu Tu Moi</title><style>body{font-family:Arial,sans-serif;font-size:12pt;}table{border-collapse:collapse;}</style></head><body>' + sheetHtml + '</body></html>';
      try {
        var blob = new Blob(['\ufeff', wordDoc], { type: 'application/msword' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'Phieu_Tu_Moi_Lop' + cfg.g + '.doc';
        document.body.appendChild(a); a.click();
        setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
        if (msg) { msg.style.color = '#1d4ed8'; msg.textContent = '✅ Đã tải file Word: ' + a.download + '!'; }
      } catch (e) {}
    }
  };

  function upgradeTeacherModalTo2Tabs() {
    var m = document.getElementById('g6-tc-modal');
    if (!m || m.dataset.tvUpgraded === '1') return;
    var inner = m.firstElementChild;
    if (!inner) return;
    m.dataset.tvUpgraded = '1';
    inner.style.maxWidth = '720px';

    // Keep existing header (child 0), wrap remaining children into #tc-panel-exam
    var header = inner.children[0];
    if (header) {
      var titleEl = header.querySelector('strong');
      if (titleEl) titleEl.innerHTML = '👩‍🏫 Góc Giáo Viên — Giao Bài &amp; Từ Mới';
    }
    var examPanel = document.createElement('div');
    examPanel.id = 'tc-panel-exam';
    while (inner.children.length > 1) examPanel.appendChild(inner.children[1]);

    var tabBar = document.createElement('div');
    tabBar.style.cssText = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:11px;';
    tabBar.innerHTML =
      '<button type="button" id="tc-tab-btn-1" onclick="window.tvSwitchTcTab(1)" style="padding:9px 8px;border:none;border-bottom:4px solid #0369a1;border-radius:11px;background:linear-gradient(180deg,#38bdf8,#0ea5e9);color:#fff;font-weight:800;font-size:13px;cursor:pointer;">📝 Ra Đề Theo Unit</button>' +
      '<button type="button" id="tc-tab-btn-2" onclick="window.tvSwitchTcTab(2)" style="padding:9px 8px;border:none;border-bottom:4px solid #cbd5e1;border-radius:11px;background:#f1f5f9;color:#334155;font-weight:800;font-size:13px;cursor:pointer;">📚 Giao Từ Mới &amp; Cụm Từ Mới</button>';

    var vocabPanel = document.createElement('div');
    vocabPanel.id = 'tc-panel-vocab';
    vocabPanel.style.display = 'none';
    vocabPanel.innerHTML =
      '<div style="display:grid;gap:8px;font-size:12.5px;">' +
        '<div><label style="font-weight:800;display:block;margin-bottom:3px;">1. Tiêu đề bài giao:</label>' +
          '<input id="tv-title-inp" value="Bài Tập Từ Mới Tuần Này" style="width:100%;padding:7px 9px;border:1.5px solid #cbd5e1;border-radius:8px;font-weight:700;"/></div>' +
        '<div style="background:#f5f3ff;border:1.5px solid #ddd6fe;border-radius:10px;padding:9px;">' +
          '<div style="font-weight:800;color:#5b21b6;margin-bottom:5px;">2A. Chọn nhanh từ kho SGK (tích chọn/bỏ từng từ):</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px;">' +
            '<select id="tv-g-sel" onchange="window.tvLoadGradeForVocab(this.value)" style="padding:6px 8px;border:1.5px solid #c4b5fd;border-radius:7px;font-weight:800;">' +
              '<option value="6">📘 Lớp 6</option><option value="7">📗 Lớp 7</option><option value="8">📙 Lớp 8</option><option value="9">📕 Lớp 9</option><option value="10">🎓 Ôn Thi Vào 10</option>' +
              '<option value="thpt10">🏛️ Lớp 10 (THPT)</option><option value="thpt11">🚀 Lớp 11 (THPT)</option><option value="thpt12">👑 Lớp 12 (THPT)</option><option value="daihoc">🎯 Thực Chiến Thi Đại Học</option>' +
              '<option value="ielts">🌍 Luyện Thi IELTS</option><option value="sat">🇺🇸 Digital SAT (RW)</option><option value="vstep">🎓 VSTEP (B1 – B2)</option><option value="toeic">💼 Luyện Thi TOEIC</option>' +
            '</select>' +
            '<select id="tv-u-sel" onchange="window.tvLoadUnitWords()" style="flex:1;min-width:160px;padding:6px 8px;border:1.5px solid #c4b5fd;border-radius:7px;font-weight:700;"></select>' +
            '<button type="button" onclick="window.tvPushSelectedWords()" style="background:#8b5cf6;color:#fff;border:none;border-bottom:3px solid #6d28d9;padding:6px 10px;border-radius:8px;font-weight:800;cursor:pointer;">➕ Nạp vào danh sách</button>' +
          '</div>' +
          '<div id="tv-unit-words-box" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:4px;max-height:130px;overflow-y:auto;"></div>' +
        '</div>' +
        '<div><label style="font-weight:800;display:block;margin-bottom:3px;">2B. Hoặc tự nhập / dán (mẫu: <code>từ | loại | IPA | nghĩa</code> hoặc <code>từ - nghĩa</code>):</label>' +
          '<textarea id="tv-custom-ta" rows="4" placeholder="VD:\nput off - trì hoãn\nheritage | n | /ˈherɪtɪdʒ/ | di sản" style="width:100%;padding:7px 9px;border:1.5px solid #cbd5e1;border-radius:8px;font-family:inherit;font-size:12.5px;"></textarea></div>' +
        '<div style="background:#f0f9ff;border:1.5px solid #bae6fd;border-radius:10px;padding:9px;">' +
          '<div style="font-weight:800;color:#0369a1;margin-bottom:5px;">3. Tích chọn nhiệm vụ giao cho học sinh (5 Phần):</div>' +
          '<label style="display:flex;gap:6px;margin:3px 0;font-weight:700;"><input type="checkbox" id="tv-part-chk-1" checked/> Phần I. Nghe Phát Âm &amp; Xếp Chữ Cái Nhớ Mặt Từ</label>' +
          '<label style="display:flex;gap:6px;margin:3px 0;font-weight:700;"><input type="checkbox" id="tv-part-chk-2" checked/> Phần II. Luyện Đọc Phát Âm AI (chấm điểm, chỉ lỗi &amp; nghe lại giọng mình)</label>' +
          '<label style="display:flex;gap:6px;margin:3px 0;font-weight:700;"><input type="checkbox" id="tv-part-chk-3" checked/> Phần III. Điền Từ Mới Vào Chỗ Trống (8 Câu Ngữ Cảnh)</label>' +
          '<label style="display:flex;gap:6px;margin:3px 0;font-weight:700;"><input type="checkbox" id="tv-part-chk-4" checked/> Phần IV. Đặt 1 Câu Tiếng Anh Ứng Dụng Cho Mỗi Từ Mới</label>' +
          '<label style="display:flex;gap:6px;margin:3px 0;font-weight:700;"><input type="checkbox" id="tv-part-chk-5" checked/> Phần V. Trắc Nghiệm Kiểm Tra Nghĩa Nhanh</label>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:7px;">' +
          '<button type="button" id="tv-btn-zalo" onclick="window.tvExport(\'zalo\')" style="background:#22c55e;color:#fff;border:none;border-bottom:4px solid #15803d;padding:9px 13px;border-radius:10px;font-weight:800;font-size:12.5px;cursor:pointer;">🔗 Tạo Link Giao Bài (Gửi Zalo)</button>' +
          '<button type="button" id="tv-btn-pdf" onclick="window.tvExport(\'pdf\')" style="background:#ef4444;color:#fff;border:none;border-bottom:4px solid #b91c1c;padding:9px 13px;border-radius:10px;font-weight:800;font-size:12.5px;cursor:pointer;">📕 Xuất Phiếu Từ Mới PDF A4</button>' +
          '<button type="button" id="tv-btn-word" onclick="window.tvExport(\'word\')" style="background:#2563eb;color:#fff;border:none;border-bottom:4px solid #1d4ed8;padding:9px 13px;border-radius:10px;font-weight:800;font-size:12.5px;cursor:pointer;">📄 Tải File Word (.doc)</button>' +
        '</div>' +
        '<div id="tv-export-msg" style="font-size:12.5px;font-weight:800;word-break:break-all;"></div>' +
      '</div>';

    inner.appendChild(tabBar);
    inner.appendChild(examPanel);
    inner.appendChild(vocabPanel);
  }

  // Wrap openG6TeacherUnitModal so 2-Tab upgrade always applies
  var origOpen = window.openG6TeacherUnitModal;
  window.openG6TeacherUnitModal = function() {
    if (typeof origOpen === 'function') origOpen();
    upgradeTeacherModalTo2Tabs();
    window.tvSwitchTcTab(1);
  };
  setTimeout(function() {
    if (typeof window.openG6TeacherUnitModal === 'function' && !window.openG6TeacherUnitModal._tvWrapped) {
      var prev = window.openG6TeacherUnitModal;
      window.openG6TeacherUnitModal = function() {
        prev();
        upgradeTeacherModalTo2Tabs();
      };
      window.openG6TeacherUnitModal._tvWrapped = true;
    }
  }, 600);

  // ==================== 2. STUDENT 5-PART VOCABULARY ROOM ====================
  window.tvState = null;

  function shuf(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function buildScramble(word) {
    var chars = word.replace(/\s+/g, '').split('');
    var s = shuf(chars);
    if (s.join('') === chars.join('') && s.length > 1) s.reverse();
    return s;
  }

  window.tvPlayWord = function(w, rate) {
    if (typeof window._sayG6 === 'function') window._sayG6(w, rate || 0.92);
  };

  window.tvScPick = function(wi, ci) {
    var st = window.tvState.scramble[wi];
    if (!st || st.done || st.picked.indexOf(ci) !== -1) return;
    st.picked.push(ci);
    var built = st.picked.map(function(idx){ return st.pool[idx]; }).join('').toLowerCase();
    var target = window.tvState.cfg.words[wi].w.replace(/\s+/g, '').toLowerCase();
    if (built.length === target.length) {
      st.done = (built === target);
      st.bad = !st.done;
      if (st.done) window.tvPlayWord(window.tvState.cfg.words[wi].w, 0.92);
    } else st.bad = false;
    window.tvRenderRoom();
  };
  window.tvScReset = function(wi) {
    var st = window.tvState.scramble[wi];
    if (!st) return;
    st.picked = []; st.done = false; st.bad = false;
    st.pool = buildScramble(window.tvState.cfg.words[wi].w);
    window.tvRenderRoom();
  };
  window.tvScHint = function(wi) {
    var st = window.tvState.scramble[wi];
    var target = window.tvState.cfg.words[wi].w.replace(/\s+/g, '');
    var okPref = [];
    for (var i = 0; i < st.picked.length; i++) {
      if (st.pool[st.picked[i]].toLowerCase() === target[i].toLowerCase()) okPref.push(st.picked[i]);
      else break;
    }
    st.picked = okPref;
    if (st.picked.length < target.length) {
      var need = target[st.picked.length].toLowerCase();
      for (var j = 0; j < st.pool.length; j++) {
        if (st.pool[j].toLowerCase() === need && st.picked.indexOf(j) === -1) { st.picked.push(j); break; }
      }
    }
    var built = st.picked.map(function(idx){ return st.pool[idx]; }).join('').toLowerCase();
    st.done = (built === target.toLowerCase());
    st.bad = false;
    window.tvRenderRoom();
  };

  // Safe SpeechRecognition + MediaRecorder for Part II (zero crash without physical mic!)
  window.tvReplayOwnVoice = function(wi) {
    var url = window.tvRecUrls[wi];
    var status = document.getElementById('tv-rec-msg-' + wi);
    if (!url) {
      if (status) status.innerHTML = 'ℹ️ Chưa có bản ghi giọng em cho từ này. Hãy bấm <b>🎤 Bấm Để Đọc</b> trên thiết bị có Micro để ghi &amp; nghe lại nhé!';
      return;
    }
    try { new Audio(url).play(); } catch (e) {}
  };

  window.tvEvaluatePron = function(wi, spokenTxt) {
    var target = window.tvState.cfg.words[wi].w;
    var tNorm = normW(target), sNorm = normW(spokenTxt);
    var tWords = tNorm.split(/\s+/).filter(Boolean);
    var sWords = sNorm.split(/\s+/).filter(Boolean);
    var ok = 0, tokensHtml = [], wrongWords = [];
    tWords.forEach(function(tw) {
      var hit = sWords.indexOf(tw) !== -1;
      if (hit) {
        ok++;
        tokensHtml.push('<span style="background:#dcfce7;color:#15803d;border:1px solid #86efac;padding:2px 8px;border-radius:7px;font-weight:800;">✅ ' + esc(tw) + '</span>');
      } else {
        wrongWords.push(tw);
        tokensHtml.push('<button type="button" onclick="window.tvPlayWord(\'' + esc(tw) + '\',0.68)" style="background:#fee2e2;color:#b91c1c;border:1px solid #f87171;padding:2px 8px;border-radius:7px;font-weight:800;cursor:pointer;text-decoration:underline wavy #dc2626;">❌ ' + esc(tw) + '</button>');
      }
    });
    var pct = Math.round((ok / Math.max(1, tWords.length)) * 100);
    window.tvState.pron[wi] = {
      pct: pct,
      heard: spokenTxt || '(chưa nghe rõ)',
      wrongWords: wrongWords,
      html: '<div style="margin-top:6px;padding:8px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:9px;font-size:12.5px;">' +
        '<b>Điểm phát âm: <span style="color:' + (pct>=80?'#15803d':'#dc2626') + ';">' + pct + '%</span></b> • AI nghe: <i>"' + esc(spokenTxt || '...') + '"</i>' +
        '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:5px;">' + tokensHtml.join('') + '</div>' +
        (wrongWords.length ? '<div style="margin-top:5px;color:#b45309;font-weight:700;">💡 Cần sửa: chạm từ màu đỏ để nghe chậm 0.68× rồi đọc rõ lại âm đầu &amp; âm cuối!</div>' : '<div style="margin-top:5px;color:#15803d;font-weight:700;">🌟 Chuẩn xác hoàn toàn!</div>') +
      '</div>'
    };
    window.tvRenderRoom();
  };

  window.tvRecordPron = function(wi) {
    var msg = document.getElementById('tv-rec-msg-' + wi);
    var target = window.tvState.cfg.words[wi].w;
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      if (msg) msg.innerHTML = '⚠️ Trình duyệt/thiết bị này chưa có Micro trực tiếp. Em vẫn bấm <b>🔊 Nghe Giọng Mẫu</b> để luyện đọc nhé!';
      return;
    }
    // Start MediaRecorder softly (non-blocking, zero crash if denied/missing)
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && typeof MediaRecorder !== 'undefined') {
      var chunks = [];
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function(stream) {
        window.tvMediaStream = stream;
        var mr = new MediaRecorder(stream);
        window.tvActiveRecorder = mr;
        mr.ondataavailable = function(ev) { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
        mr.onstop = function() {
          try {
            var blob = new Blob(chunks, { type: 'audio/webm' });
            window.tvRecUrls[wi] = URL.createObjectURL(blob);
            stream.getTracks().forEach(function(tr){ tr.stop(); });
          } catch (e) {}
        };
        mr.start();
        setTimeout(function(){ try { if (mr.state === 'recording') mr.stop(); } catch (e) {} }, 4500);
      }).catch(function() {
        // Silent graceful fallback — no JS crash!
      });
    }
    try {
      var rec = new SR();
      rec.lang = 'en-US';
      rec.interimResults = false;
      if (msg) msg.textContent = '🎙️ Đang nghe... Em đọc to "' + target + '" nhé!';
      rec.onresult = function(e) {
        try { if (window.tvActiveRecorder && window.tvActiveRecorder.state === 'recording') window.tvActiveRecorder.stop(); } catch (err) {}
        window.tvEvaluatePron(wi, (e.results[0][0].transcript || '').trim());
      };
      rec.onerror = function() {
        try { if (window.tvActiveRecorder && window.tvActiveRecorder.state === 'recording') window.tvActiveRecorder.stop(); } catch (err) {}
        if (msg) msg.textContent = '⚠️ Không nghe rõ giọng hoặc chưa cấp quyền Micro. Em hãy thử lại nhé!';
      };
      rec.start();
    } catch (e) {
      if (msg) msg.textContent = '⚠️ Không thể khởi động Micro trên thiết bị này.';
    }
  };

  // Part IV auto 3-criteria sentence checker
  window.tvCheckSent = function(wi) {
    var inp = document.getElementById('tv-sent-inp-' + wi);
    var val = (inp ? inp.value : '').trim();
    var target = window.tvState.cfg.words[wi].w.toLowerCase();
    var hasWord = val.toLowerCase().indexOf(target) !== -1;
    var capAndPunct = /^[A-Z]/.test(val) && /[.!?]$/.test(val);
    var wordCnt = val.split(/\s+/).filter(Boolean).length;
    var lenOk = wordCnt >= 5;
    window.tvState.sents[wi] = { text: val, hasWord: hasWord, capAndPunct: capAndPunct, lenOk: lenOk, wordCnt: wordCnt, ok: hasWord && capAndPunct && lenOk, checked: true };
    window.tvRenderRoom();
  };

  window.tvGradeCloze = function() {
    var st = window.tvState;
    st.clozeGraded = true;
    var ok = 0;
    st.cloze.forEach(function(c, i) {
      var val = (st.clozeAns[i] || '').trim().toLowerCase();
      if (val === c.ans.toLowerCase()) ok++;
    });
    st.clozeScore = ok;
    window.tvRenderRoom();
  };

  window.tvGradeMcq = function() {
    var st = window.tvState;
    st.mcqGraded = true;
    var ok = 0;
    st.mcq.forEach(function(q, i) {
      if (st.mcqAns[i] === q.ans) ok++;
    });
    st.mcqScore = ok;
    window.tvRenderRoom();
  };

  window.tvCompleteAll = function() {
    var st = window.tvState;
    if (st.completed) return;
    // Grade Part III/IV/V automatically if not yet graded
    if (st.cfg.parts.indexOf(3) !== -1 && !st.clozeGraded) {
      st.clozeGraded = true;
      st.clozeScore = st.cloze.filter(function(c, i){ return (st.clozeAns[i]||'').trim().toLowerCase() === c.ans.toLowerCase(); }).length;
    }
    if (st.cfg.parts.indexOf(4) !== -1) {
      st.cfg.words.forEach(function(wd, wi) {
        var inp = document.getElementById('tv-sent-inp-' + wi);
        if (inp) {
          var val = (inp.value || '').trim() || (st.sents[wi] && st.sents[wi].text) || '', target = wd.w.toLowerCase();
          var hasW = val.toLowerCase().indexOf(target) !== -1, cp = /^[A-Z]/.test(val) && /[.!?]$/.test(val), wc = val.split(/\s+/).filter(Boolean).length;
          st.sents[wi] = { text: val, hasWord: hasW, capAndPunct: cp, lenOk: wc >= 5, wordCnt: wc, ok: hasW && cp && wc >= 5, checked: true };
        }
      });
    }
    if (st.cfg.parts.indexOf(5) !== -1 && !st.mcqGraded) {
      st.mcqGraded = true;
      st.mcqScore = st.mcq.filter(function(q, i){ return st.mcqAns[i] === q.ans; }).length;
    }
    st.completed = true;
    var elapsed = Math.floor((Date.now() - st.startTime) / 1000);
    var capKey = 'tv_daily_cap_' + new Date().toDateString();
    var used = 0;
    try { used = parseInt(localStorage.getItem(capKey) || '0', 10) || 0; } catch (e) {}
    if (elapsed < 30) {
      st.rewardMsg = '⛔ Hoàn thành quá nhanh (' + elapsed + 's / tối thiểu 30s) — Không cộng điểm Đua Top.';
    } else if (used >= 3) {
      st.rewardMsg = 'ℹ️ Đã đủ 3 lượt cộng điểm Giao Từ Mới hôm nay (vẫn xuất PDF gửi thầy cô bình thường).';
    } else {
      try { localStorage.setItem(capKey, String(used + 1)); } catch (e) {}
      if (typeof window.awardThcsPoints === 'function') window.awardThcsPoints(25, 'Hoàn thành Giao Từ Mới');
      st.rewardMsg = '🏆 Tuyệt vời! Cộng +25 điểm Đua Top (Lượt ' + (used + 1) + '/3 hôm nay)!';
    }
    window.tvRenderRoom();
  };

  window.tvExportPdfReport = function() {
    var st = window.tvState;
    var cfg = st.cfg;
    var gLbl = cfg.g === '10' ? 'Ôn Thi Vào 10' : ('Lớp ' + cfg.g);

    // Auto-pull student name & class from logged-in Firebase profile or legacy profile
    var defName = '', defCls = cfg.g === '10' ? '9A' : (cfg.g + 'A');
    try {
      var fbProf = JSON.parse(localStorage.getItem('fb_cur_profile_cache') || 'null');
      if (fbProf && fbProf.displayName) defName = fbProf.displayName;
      if (fbProf && fbProf.className) defCls = fbProf.className;
    } catch (e) {}
    try {
      if (!defName && typeof window.getActiveUser === 'function') {
        var u = window.getActiveUser();
        if (u && u.name) defName = u.name;
      }
      if (!defName) defName = localStorage.getItem('g' + cfg.g + '_student_name') || localStorage.getItem('tv_student_name') || '';
      if (!fbProf || !fbProf.className) defCls = localStorage.getItem('g' + cfg.g + '_student_class') || localStorage.getItem('tv_student_class') || defCls;
    } catch (e) {}

    // Score calculations across ONLY assigned parts (Thang 10)
    var partScores = [];
    var xpEarned = st.completed ? 25 : 0;
    var sc1 = cfg.words.filter(function(_, i){ return st.scramble[i] && st.scramble[i].done; }).length;
    if (cfg.parts.indexOf(1) !== -1) partScores.push((sc1 / Math.max(1, cfg.words.length)) * 10);

    var p2Sum = 0, p2ReadCnt = 0;
    cfg.words.forEach(function(_, i) {
      var pr = st.pron[i];
      if (pr && typeof pr.pct === 'number') { p2Sum += pr.pct; p2ReadCnt++; }
    });
    if (cfg.parts.indexOf(2) !== -1) partScores.push(p2ReadCnt ? (p2Sum / cfg.words.length) / 10 : 0);

    var clozeOk = st.cloze.filter(function(c, i) {
      return (st.clozeAns[i] || '').trim().toLowerCase() === c.ans.toLowerCase();
    }).length;
    if (cfg.parts.indexOf(3) !== -1) partScores.push((clozeOk / Math.max(1, st.cloze.length)) * 10);

    var sentOk = cfg.words.filter(function(_, i){ return st.sents[i] && st.sents[i].ok; }).length;
    if (cfg.parts.indexOf(4) !== -1) partScores.push((sentOk / Math.max(1, cfg.words.length)) * 10);

    var mcqOk = st.mcq.filter(function(q, i){ return st.mcqAns[i] === q.ans; }).length;
    if (cfg.parts.indexOf(5) !== -1) partScores.push((mcqOk / Math.max(1, st.mcq.length)) * 10);

    var avg10 = partScores.length
      ? (partScores.reduce(function(a, b){ return a + b; }, 0) / partScores.length).toFixed(1)
      : '0.0';
    var totalXpNow = 0;
    try { totalXpNow = parseInt(localStorage.getItem('tath365_score') || localStorage.getItem('thcs_points') || '0', 10) || 0; } catch (e) {}

    // Header student meta & summary score box
    var html =
      '<div class="g6-pdf-meta pdf-summary-box">' +
        '<div><b>👤 Học sinh:</b> <span id="g6-pdf-name-val">' + esc(defName || ('Học sinh ' + gLbl)) + '</span> &nbsp;|&nbsp; <b>🏫 Lớp:</b> <span id="g6-pdf-class-val">' + esc(defCls) + '</span></div>' +
        '<div><b>📘 Bài giao:</b> ' + esc(cfg.t) + ' &nbsp;|&nbsp; <b>Khối:</b> ' + gLbl + ' &nbsp;|&nbsp; <b>Thời gian:</b> ' + new Date().toLocaleString('vi-VN') + '</div>' +
        '<div style="margin-top:6px;padding:8px 10px;background:linear-gradient(90deg,#f0f9ff,#fefce8);border:2px solid #0ea5e9;border-radius:9px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
          '<span style="font-size:14px;font-weight:900;color:#0369a1;">🏆 TỔNG KẾT ĐIỂM TRUNG BÌNH: <span style="color:#dc2626;font-size:18px;">' + avg10 + ' / 10</span></span>' +
          '<span style="font-size:12.5px;font-weight:800;color:#15803d;">⭐ Điểm Đua Top XP: ' + (xpEarned ? ('+' + xpEarned + ' XP • ') : '') + 'Tổng ' + totalXpNow + ' XP</span>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;font-weight:800;font-size:12px;">' +
        (cfg.parts.indexOf(1)!==-1 ? '<span style="background:#e0f2fe;border:1px solid #7dd3fc;padding:4px 9px;border-radius:8px;color:#0369a1;">Phần I: ' + sc1 + '/' + cfg.words.length + '</span>' : '') +
        (cfg.parts.indexOf(2)!==-1 ? '<span style="background:#f3e8ff;border:1px solid #c4b5fd;padding:4px 9px;border-radius:8px;color:#6d28d9;">Phần II: ' + p2ReadCnt + '/' + cfg.words.length + ' từ đọc</span>' : '') +
        (cfg.parts.indexOf(3)!==-1 ? '<span style="background:#fef3c7;border:1px solid #fcd34d;padding:4px 9px;border-radius:8px;color:#92400e;">Phần III: ' + clozeOk + '/' + st.cloze.length + '</span>' : '') +
        (cfg.parts.indexOf(4)!==-1 ? '<span style="background:#dcfce7;border:1px solid #86efac;padding:4px 9px;border-radius:8px;color:#15803d;">Phần IV: ' + sentOk + '/' + cfg.words.length + '</span>' : '') +
        (cfg.parts.indexOf(5)!==-1 ? '<span style="background:#fce7f3;border:1px solid #f9a8d4;padding:4px 9px;border-radius:8px;color:#9d174d;">Phần V: ' + mcqOk + '/' + st.mcq.length + '</span>' : '') +
      '</div>';

    // Part I detailed table
    if (cfg.parts.indexOf(1) !== -1) {
      var p1Rows = cfg.words.map(function(wd, i) {
        var done = !!(st.scramble[i] && st.scramble[i].done);
        return '<tr style="background:' + (done ? '#f0fdf4' : '#fef2f2') + ';">' +
          '<td align="center" style="font-weight:800;">' + (i + 1) + '</td>' +
          '<td><b>' + esc(wd.w) + '</b> <small style="color:#64748b;">' + esc(wd.ipa || '') + '</small></td>' +
          '<td>' + esc(wd.vi) + '</td>' +
          '<td align="center" style="font-weight:800;color:' + (done ? '#15803d' : '#dc2626') + ';">' + (done ? '✅ Đã xếp đúng' : '❌ Chưa hoàn thành') + '</td></tr>';
      }).join('');
      html += '<div class="pdf-section-block"><h4 style="margin:10px 0 4px;color:#0369a1;">🎧 PHẦN I. NGHE PHÁT ÂM &amp; XẾP CHỮ CÁI NHỚ MẶT TỪ (' + sc1 + '/' + cfg.words.length + ')</h4>' +
        '<table class="g6-pdf-tbl"><thead><tr><th style="width:42px;">STT</th><th>Từ / Cụm từ</th><th>Nghĩa tiếng Việt</th><th style="width:140px;">Trạng thái</th></tr></thead><tbody>' + p1Rows + '</tbody></table></div>';
    }

    // Part II detailed table
    if (cfg.parts.indexOf(2) !== -1) {
      var p2Rows = cfg.words.map(function(wd, i) {
        var pr = st.pron[i];
        var ok = pr && pr.pct >= 70;
        return '<tr style="background:' + (!pr ? '#f8fafc' : (ok ? '#f0fdf4' : '#fef2f2')) + ';">' +
          '<td><b>' + esc(wd.w) + '</b></td>' +
          '<td align="center" style="font-weight:800;">' + (pr ? pr.pct + '%' : 'Chưa đọc') + '</td>' +
          '<td>' + (pr ? esc(pr.wrongWords && pr.wrongWords.length ? 'Cần sửa: ' + pr.wrongWords.join(', ') : 'Đọc chuẩn') : '—') + '</td></tr>';
      }).join('');
      html += '<div class="pdf-section-block"><h4 style="margin:10px 0 4px;color:#5b21b6;">🎤 PHẦN II. KẾT QUẢ LUYỆN ĐỌC PHÁT ÂM AI (' + p2ReadCnt + '/' + cfg.words.length + ' từ)</h4>' +
        '<table class="g6-pdf-tbl"><thead><tr><th>Từ mới</th><th style="width:95px;">Điểm (%)</th><th>Ghi chú lỗi</th></tr></thead><tbody>' + p2Rows + '</tbody></table></div>';
    }

    // Part III detailed table (all 8 context cloze sentences)
    if (cfg.parts.indexOf(3) !== -1) {
      var p3Rows = st.cloze.map(function(c, i) {
        var picked = (st.clozeAns[i] || '').trim();
        var ok = picked && picked.toLowerCase() === c.ans.toLowerCase();
        return '<tr style="background:' + (ok ? '#f0fdf4' : '#fef2f2') + ';">' +
          '<td align="center" style="font-weight:800;">' + (i + 1) + '</td>' +
          '<td>' + esc(c.sent) + '</td>' +
          '<td>' + esc(picked || '(Chưa chọn)') + '</td>' +
          '<td style="font-weight:700;color:#15803d;">' + esc(c.ans) + '</td>' +
          '<td align="center" style="font-weight:800;color:' + (ok ? '#15803d' : '#dc2626') + ';">' + (ok ? '✅ Đúng' : '❌ Sai') + '</td></tr>';
      }).join('');
      html += '<div class="pdf-section-block"><h4 style="margin:10px 0 4px;color:#92400e;">✏️ PHẦN III. ĐIỀN TỪ MỚI VÀO CHỖ TRỐNG — 8 CÂU NGỮ CẢNH (' + clozeOk + '/' + st.cloze.length + ')</h4>' +
        '<table class="g6-pdf-tbl"><thead><tr><th style="width:38px;">Câu</th><th>Câu ngữ cảnh</th><th style="width:105px;">HS chọn</th><th style="width:105px;">Đáp án</th><th style="width:74px;">Kết quả</th></tr></thead><tbody>' + p3Rows + '</tbody></table></div>';
    }

    // Part IV detailed table (verbatim student sentences)
    if (cfg.parts.indexOf(4) !== -1) {
      var p4Rows = cfg.words.map(function(wd, i) {
        var sn = st.sents[i] || { text: '' };
        return '<tr style="background:' + (sn.ok ? '#f0fdf4' : (sn.text ? '#fefce8' : '#fef2f2')) + ';">' +
          '<td><b>' + esc(wd.w) + '</b></td>' +
          '<td>' + esc(sn.text || '(Chưa đặt câu)') + '</td>' +
          '<td align="center" style="font-weight:800;">' + (sn.ok ? '✅ Đạt 3/3' : (sn.text ? '⚠️ Cần chỉnh' : '❌ Chưa làm')) + '</td></tr>';
      }).join('');
      html += '<div class="pdf-section-block"><h4 style="margin:10px 0 4px;color:#15803d;">✍️ PHẦN IV. CÁC CÂU TIẾNG ANH HỌC SINH TỰ ĐẶT (' + sentOk + '/' + cfg.words.length + ')</h4>' +
        '<table class="g6-pdf-tbl"><thead><tr><th style="width:130px;">Từ mới</th><th>Câu học sinh viết</th><th style="width:105px;">Đánh giá</th></tr></thead><tbody>' + p4Rows + '</tbody></table></div>';
    }

    // Part V detailed table (quick meaning MCQ)
    if (cfg.parts.indexOf(5) !== -1) {
      var p5Rows = st.mcq.map(function(q, i) {
        var pIdx = st.mcqAns[i];
        var pickedTxt = (pIdx !== undefined && q.opts[pIdx] !== undefined) ? (['A','B','C','D'][pIdx] + '. ' + q.opts[pIdx]) : '(Chưa chọn)';
        var correctTxt = ['A','B','C','D'][q.ans] + '. ' + q.opts[q.ans];
        var ok = (pIdx === q.ans);
        return '<tr style="background:' + (ok ? '#f0fdf4' : '#fef2f2') + ';">' +
          '<td align="center" style="font-weight:800;">' + (i + 1) + '</td>' +
          '<td>Nghĩa của từ <b>"' + esc(q.w) + '"</b></td>' +
          '<td>' + esc(pickedTxt) + '</td>' +
          '<td style="font-weight:700;color:#15803d;">' + esc(correctTxt) + '</td>' +
          '<td align="center" style="font-weight:800;color:' + (ok ? '#15803d' : '#dc2626') + ';">' + (ok ? '✅ Đúng' : '❌ Sai') + '</td></tr>';
      }).join('');
      html += '<div class="pdf-section-block"><h4 style="margin:10px 0 4px;color:#9d174d;">⚡ PHẦN V. TRẮC NGHIỆM KIỂM TRA NGHĨA NHANH (' + mcqOk + '/' + st.mcq.length + ')</h4>' +
        '<table class="g6-pdf-tbl"><thead><tr><th style="width:38px;">Câu</th><th>Nội dung</th><th style="width:125px;">HS chọn</th><th style="width:125px;">Đáp án chuẩn</th><th style="width:74px;">Kết quả</th></tr></thead><tbody>' + p5Rows + '</tbody></table></div>';
    }

    if (typeof window.openG6PdfReport === 'function') {
      window.openG6PdfReport('vocab_report', html, '📕 PHIẾU HOÀN THÀNH TỪ MỚI GỬI THẦY CÔ');
    }
  };

  window.tvRenderRoom = function() {
    var box = document.getElementById('tv-student-room');
    var st = window.tvState;
    if (!box || !st) return;
    var cfg = st.cfg;
    var out = '<div style="background:var(--et-card,#fff);border:2px solid #c4b5fd;border-bottom:5px solid #8b5cf6;border-radius:16px;padding:14px;box-shadow:0 8px 24px rgba(139,92,246,0.14);">' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;border-bottom:2px dashed #ddd6fe;padding-bottom:8px;">' +
        '<div><strong style="font-size:17px;color:#5b21b6;">📚 Phòng Học Từ Mới: ' + esc(cfg.t) + '</strong>' +
        '<div style="font-size:12.5px;color:#64748b;font-weight:700;">' + cfg.words.length + ' từ/cụm từ • ' + cfg.parts.length + ' phần được giao</div></div>' +
        '<button type="button" onclick="window.tvCloseStudentRoom()" style="background:#e2e8f0;color:#334155;border:none;border-radius:9px;padding:6px 12px;font-weight:800;cursor:pointer;">⬅️ Về Trang Chủ</button>' +
      '</div>';

    // Part I: Listen + IPA + Full POS + Word Scramble
    if (cfg.parts.indexOf(1) !== -1) {
      out += '<div class="g6-part-head"><span>🎧 Phần I. Nghe Phát Âm &amp; Xếp Chữ Cái Nhớ Mặt Từ</span><span>' + cfg.words.length + ' từ</span></div>';
      out += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(265px,1fr));gap:9px;margin-bottom:12px;">';
      out += cfg.words.map(function(wd, wi) {
        var sc = st.scramble[wi];
        var placed = sc.picked.map(function(ci){ return sc.pool[ci]; }).join('');
        return '<div style="background:#f8fafc;border:2px solid ' + (sc.done ? '#22c55e' : '#cbd5e1') + ';border-radius:12px;padding:10px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">' +
            '<span style="font-size:11px;font-weight:800;background:#ede9fe;color:#6d28d9;padding:2px 7px;border-radius:99px;">' + esc(fullPosLabel(wd.pos)) + '</span>' +
            '<span style="font-size:12px;color:#64748b;font-weight:700;">' + esc(wd.ipa) + '</span>' +
          '</div>' +
          '<div style="font-size:16px;font-weight:900;color:#0369a1;margin:5px 0;">🇻🇳 ' + esc(wd.vi) + '</div>' +
          '<div style="display:flex;gap:5px;margin-bottom:7px;">' +
            '<button type="button" class="g6-spk-mini-btn" onclick="window.tvPlayWord(\'' + esc(wd.w).replace(/'/g,"\\'") + '\',0.92)">🔊 Nghe chuẩn</button>' +
            '<button type="button" class="g6-spk-mini-btn is-slow" onclick="window.tvPlayWord(\'' + esc(wd.w).replace(/'/g,"\\'") + '\',0.68)">🐢 Nghe chậm</button>' +
          '</div>' +
          '<div style="min-height:36px;background:#fff;border:2px dashed ' + (sc.done ? '#22c55e' : (sc.bad ? '#ef4444' : '#93c5fd')) + ';border-radius:8px;padding:5px 8px;font-size:16px;font-weight:900;letter-spacing:2px;color:' + (sc.done ? '#15803d' : (sc.bad ? '#dc2626' : '#0f172a')) + ';margin-bottom:6px;">' +
            (sc.done ? ('✅ ' + esc(wd.w)) : (placed ? esc(placed) : '<span style="font-size:11.5px;letter-spacing:0;color:#94a3b8;">Bấm chữ cái bên dưới...</span>')) +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px;">' +
            sc.pool.map(function(ch, ci) {
              var used = sc.picked.indexOf(ci) !== -1;
              return '<button type="button" class="tv-sc-tile" data-w="' + wi + '" data-c="' + ci + '" onclick="window.tvScPick(' + wi + ',' + ci + ')" style="min-width:30px;height:32px;border-radius:7px;border:2px solid #93c5fd;border-bottom:3px solid #2563eb;background:#fff;font-weight:900;font-size:13px;cursor:pointer;opacity:' + (used ? '0.28' : '1') + ';">' + esc(ch) + '</button>';
            }).join('') +
          '</div>' +
          '<div style="display:flex;gap:5px;">' +
            '<button type="button" onclick="window.tvScHint(' + wi + ')" style="padding:3px 8px;border-radius:6px;border:1px solid #7dd3fc;background:#e0f2fe;color:#0369a1;font-size:11px;font-weight:800;cursor:pointer;">💡 Gợi ý</button>' +
            '<button type="button" onclick="window.tvScReset(' + wi + ')" style="padding:3px 8px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;font-size:11px;font-weight:800;cursor:pointer;">↺ Xếp lại</button>' +
          '</div></div>';
      }).join('') + '</div>';
    }

    // Part II: AI Pronunciation + Error Highlight + Replay Own Voice
    if (cfg.parts.indexOf(2) !== -1) {
      out += '<div class="g6-part-head"><span>🎤 Phần II. Luyện Đọc Phát Âm AI &amp; Nghe Lại Giọng Em</span><span>' + cfg.words.length + ' từ</span></div>';
      out += cfg.words.map(function(wd, wi) {
        var pr = st.pron[wi];
        return '<div style="background:#f5f3ff;border:1.5px solid #ddd6fe;border-left:5px solid #8b5cf6;border-radius:11px;padding:10px;margin-bottom:7px;">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;">' +
            '<div><b style="font-size:17px;color:#5b21b6;">' + esc(wd.w) + '</b> <small style="color:#64748b;font-weight:700;">' + esc(wd.ipa) + '</small> — <span style="font-size:13px;font-weight:700;">' + esc(wd.vi) + '</span></div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:5px;">' +
              '<button type="button" class="g6-spk-mini-btn" onclick="window.tvPlayWord(\'' + esc(wd.w).replace(/'/g,"\\'") + '\',0.92)">🔊 Nghe Giọng Mẫu AI</button>' +
              '<button type="button" class="g6-spk-mini-btn is-mic" onclick="window.tvRecordPron(' + wi + ')">🎤 Bấm Để Đọc</button>' +
              '<button type="button" class="tv-replay-btn g6-spk-mini-btn is-vi" onclick="window.tvReplayOwnVoice(' + wi + ')">🎧 Nghe Lại Giọng Em</button>' +
            '</div>' +
          '</div>' +
          '<div id="tv-rec-msg-' + wi + '" style="font-size:12px;color:#64748b;font-weight:700;margin-top:4px;"></div>' +
          (pr ? pr.html : '') +
        '</div>';
      }).join('');
    }

    // Part III: 8 Context Cloze Sentences
    if (cfg.parts.indexOf(3) !== -1) {
      out += '<div class="g6-part-head"><span>✏️ Phần III. Điền Từ Mới Vào Chỗ Trống (8 Câu Ngữ Cảnh)</span><span>8 câu</span></div>';
      out += '<div style="background:#fffbeb;border:1.5px solid #fde68a;border-radius:10px;padding:8px 10px;margin-bottom:8px;display:flex;flex-wrap:wrap;gap:5px;">' +
        '<b style="width:100%;font-size:12px;color:#92400e;">📦 Ngân hàng từ gợi ý:</b>' +
        cfg.words.map(function(wd){ return '<span style="background:#fff;border:1.5px solid #f59e0b;border-radius:7px;padding:2px 8px;font-weight:800;font-size:12.5px;color:#b45309;">' + esc(wd.w) + '</span>'; }).join('') +
      '</div>';
      out += st.cloze.map(function(c, i) {
        var cur = st.clozeAns[i] || '';
        var ok = st.clozeGraded && cur.toLowerCase() === c.ans.toLowerCase();
        var bad = st.clozeGraded && !ok;
        return '<div class="tv-cloze-row" style="background:' + (ok?'#dcfce7':(bad?'#fee2e2':'#f8fafc')) + ';border:1.5px solid #cbd5e1;border-radius:10px;padding:9px;margin-bottom:6px;font-size:13.5px;">' +
          '<b>Câu ' + (i+1) + ':</b> ' + esc(c.sent).replace('______',
            '<select onchange="window.tvState.clozeAns[' + i + ']=this.value" style="padding:3px 7px;border:2px solid #0ea5e9;border-radius:7px;font-weight:800;">' +
              '<option value="">-- chọn từ --</option>' +
              cfg.words.map(function(wd){ return '<option value="' + esc(wd.w) + '"' + (cur===wd.w?' selected':'') + '>' + esc(wd.w) + '</option>'; }).join('') +
            '</select>'
          ) +
          (st.clozeGraded ? ('<div style="font-size:12px;font-weight:700;margin-top:4px;color:' + (ok?'#15803d':'#b91c1c') + ';">' + (ok?'✅ Đúng! ':'❌ Đáp án đúng: <b>' + esc(c.ans) + '</b> • ') + 'Nghĩa từ: ' + esc(c.vi) + '</div>') : '') +
        '</div>';
      }).join('');
      out += '<button type="button" onclick="window.tvGradeCloze()" style="background:#f59e0b;color:#fff;border:none;border-bottom:3px solid #b45309;padding:7px 14px;border-radius:9px;font-weight:800;cursor:pointer;margin-bottom:10px;">✅ Chấm Phần III' + (st.clozeGraded ? (' (' + st.clozeScore + '/8)') : '') + '</button>';
    }

    // Part IV: Write 1 Sentence per Word (3-criteria auto check)
    if (cfg.parts.indexOf(4) !== -1) {
      out += '<div class="g6-part-head"><span>✍️ Phần IV. Đặt 1 Câu Tiếng Anh Ứng Dụng Cho Mỗi Từ Mới</span><span>' + cfg.words.length + ' câu</span></div>';
      out += cfg.words.map(function(wd, wi) {
        var sn = st.sents[wi] || {};
        return '<div class="tv-sent-row" style="background:#f8fafc;border:1.5px solid ' + (sn.checked ? (sn.ok ? '#22c55e' : '#f59e0b') : '#cbd5e1') + ';border-radius:10px;padding:9px;margin-bottom:7px;">' +
          '<div style="font-size:13px;font-weight:800;margin-bottom:4px;">' + (wi+1) + '. <span style="color:#0369a1;">' + esc(wd.w) + '</span> <small style="color:#64748b;">(' + esc(wd.vi) + ')</small></div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
            '<input id="tv-sent-inp-' + wi + '" value="' + esc(sn.text || '') + '" placeholder="Nhập 1 câu tiếng Anh có chứa \'' + esc(wd.w) + '\'..." style="flex:1;min-width:200px;padding:7px 9px;border:1.5px solid #94a3b8;border-radius:8px;font-size:13px;font-weight:700;"/>' +
            '<button type="button" onclick="window.tvCheckSent(' + wi + ')" style="background:#0ea5e9;color:#fff;border:none;border-bottom:3px solid #0284c7;padding:6px 11px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">Kiểm tra</button>' +
            '<button type="button" onclick="var el=document.getElementById(\'tv-ex-' + wi + '\');el.style.display=(el.style.display===\'none\'?\'block\':\'none\');" style="background:#fef3c7;color:#92400e;border:1px solid #f59e0b;padding:6px 9px;border-radius:8px;font-weight:800;font-size:11.5px;cursor:pointer;">💡 Câu mẫu</button>' +
          '</div>' +
          '<div id="tv-ex-' + wi + '" style="display:none;margin-top:5px;font-size:12px;color:#0369a1;font-weight:700;">💡 Tham khảo: <i>"' + esc(wd.ex || makeExampleSent(wd)) + '"</i></div>' +
          (sn.checked ? ('<div style="font-size:11.5px;font-weight:800;margin-top:5px;display:flex;flex-wrap:wrap;gap:8px;">' +
            '<span style="color:' + (sn.hasWord?'#15803d':'#dc2626') + ';">' + (sn.hasWord?'✅':'❌') + ' Chứa "' + esc(wd.w) + '"</span>' +
            '<span style="color:' + (sn.capAndPunct?'#15803d':'#dc2626') + ';">' + (sn.capAndPunct?'✅':'❌') + ' Viết hoa đầu &amp; dấu cuối</span>' +
            '<span style="color:' + (sn.lenOk?'#15803d':'#dc2626') + ';">' + (sn.lenOk?'✅':'❌') + ' ≥5 từ (' + sn.wordCnt + ' từ)</span></div>') : '') +
        '</div>';
      }).join('');
    }

    // Part V: Quick Meaning MCQ
    if (cfg.parts.indexOf(5) !== -1) {
      out += '<div class="g6-part-head"><span>⚡ Phần V. Trắc Nghiệm Kiểm Tra Nghĩa Nhanh</span><span>' + st.mcq.length + ' câu</span></div>';
      out += st.mcq.map(function(q, qi) {
        return '<div class="tv-mcq-row" style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:10px;padding:9px;margin-bottom:7px;">' +
          '<div style="font-weight:800;font-size:13.5px;margin-bottom:5px;">' + (qi+1) + '. Chọn nghĩa tiếng Việt đúng của <b>"' + esc(q.w) + '"</b>:</div>' +
          '<div class="g6-opt-grid">' + q.opts.map(function(o, oi) {
            var cls = 'g6-opt-btn';
            if (st.mcqGraded) { if (oi === q.ans) cls += ' is-ok'; else if (st.mcqAns[qi] === oi) cls += ' is-bad'; }
            else if (st.mcqAns[qi] === oi) cls += ' is-sel';
            return '<button type="button" class="' + cls + '" onclick="window.tvState.mcqAns[' + qi + ']=' + oi + ';window.tvRenderRoom();">' + ['A','B','C','D'][oi] + '. ' + esc(o) + '</button>';
          }).join('') + '</div></div>';
      }).join('');
      out += '<button type="button" onclick="window.tvGradeMcq()" style="background:#8b5cf6;color:#fff;border:none;border-bottom:3px solid #6d28d9;padding:7px 14px;border-radius:9px;font-weight:800;cursor:pointer;margin-bottom:10px;">✅ Chấm Phần V' + (st.mcqGraded ? (' (' + st.mcqScore + '/' + st.mcq.length + ')') : '') + '</button>';
    }

    // Final Summary + PDF Export
    out += '<div style="margin-top:14px;padding:12px;background:#f0fdf4;border:2px solid #86efac;border-radius:12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
        '<button type="button" id="tv-finish-btn" onclick="window.tvCompleteAll()"' + (st.completed ? ' disabled style="background:#64748b;color:#fff;border:none;padding:9px 16px;border-radius:10px;font-weight:800;cursor:not-allowed;"' : ' style="background:#22c55e;color:#fff;border:none;border-bottom:4px solid #15803d;padding:9px 16px;border-radius:10px;font-weight:800;cursor:pointer;"') + '>' + (st.completed ? '🔒 Đã Hoàn Thành' : '✅ Hoàn Thành &amp; Nhận Điểm Đua Top') + '</button>' +
        '<button type="button" id="tv-pdf-complete-btn" onclick="window.tvExportPdfReport()" style="background:#0ea5e9;color:#fff;border:none;border-bottom:4px solid #0369a1;padding:9px 15px;border-radius:10px;font-weight:800;cursor:pointer;">📕 Xuất Phiếu Hoàn Thành Từ Mới PDF Gửi Thầy Cô</button>' +
      '</div>' +
      (st.rewardMsg ? '<div style="font-weight:800;font-size:13px;color:#15803d;">' + esc(st.rewardMsg) + '</div>' : '') +
    '</div></div>';

    box.innerHTML = out;
  };

  window.tvOpenStudentRoom = function(cfg) {
    if (!cfg || !Array.isArray(cfg.words) || !cfg.words.length) return;
    var extraMeanings = ['bảo vệ môi trường', 'tình nguyện viên', 'tắc nghẽn giao thông', 'trôi chảy', 'học bổng', 'địa điểm tổ chức', 'sự mạch lạc', 'bắt buộc'];
    var allMeanings = cfg.words.map(function(x){ return x.vi; }).concat(extraMeanings);
    var cloze = [];
    for (var i = 0; i < 8; i++) {
      var wd = cfg.words[i % cfg.words.length];
      cloze.push({ sent: makeClozeSent(wd, i), ans: wd.w, vi: wd.vi });
    }
    var mcq = cfg.words.map(function(wd) {
      var pool = shuf(allMeanings.filter(function(m){ return m !== wd.vi; }));
      var uniq = [];
      for (var k = 0; k < pool.length && uniq.length < 3; k++) {
        if (uniq.indexOf(pool[k]) === -1) uniq.push(pool[k]);
      }
      var opts = shuf([wd.vi].concat(uniq));
      return { w: wd.w, opts: opts, ans: opts.indexOf(wd.vi) };
    });
    window.tvState = {
      cfg: cfg,
      startTime: Date.now(),
      scramble: cfg.words.map(function(wd){ return { pool: buildScramble(wd.w), picked: [], done: false, bad: false }; }),
      pron: {},
      cloze: cloze,
      clozeAns: {},
      clozeGraded: false,
      clozeScore: 0,
      sents: {},
      mcq: mcq,
      mcqAns: {},
      mcqGraded: false,
      mcqScore: 0,
      completed: false,
      rewardMsg: ''
    };
    var room = document.getElementById('tv-student-room');
    if (!room) {
      room = document.createElement('div');
      room.id = 'tv-student-room';
      room.style.cssText = 'max-width:980px;margin:10px auto;padding:0 10px;';
      var anc = document.getElementById('g6-roadmap-box') || document.getElementById('edtech-hero-wrap') || document.body.firstChild;
      anc.parentNode.insertBefore(room, anc);
    }
    var rb = document.getElementById('g6-roadmap-box');
    if (rb) rb.style.display = 'none';
    room.style.display = 'block';
    window.tvRenderRoom();
  };

  window.tvCloseStudentRoom = function() {
    var room = document.getElementById('tv-student-room');
    if (room) room.style.display = 'none';
    var rb = document.getElementById('g6-roadmap-box');
    if (rb) rb.style.display = 'block';
  };

  // Auto-open student room when URL has ?vtask=...
  function checkUrlVTask() {
    var m = location.search.match(/[?&]vtask=([A-Za-z0-9\-_]+)/);
    if (!m) return;
    try {
      var cfg = decodeTask(m[1]);
      if (cfg && Array.isArray(cfg.words) && cfg.words.length) {
        setTimeout(function() { window.tvOpenStudentRoom(cfg); }, 450);
      }
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', checkUrlVTask);
  else checkUrlVTask();
})();
