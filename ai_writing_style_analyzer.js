// ============================================================================
// ai_writing_style_analyzer.js (v105)
// "Phòng Tự Viết Đoạn Văn & Chấm Văn Phong AI" (Free Writing & Style Analyzer)
//   - Layer 1: Grammar & Spelling (LanguageTool API + Deterministic Local Rules)
//              -> Auto-syncs detected grammar errors to Per-Account Mistake Bank
//   - Layer 2: Academic Style & Lexical Upgrade (45+ Informal -> Band 8.0+ rules
//              + Cohesive Devices Diversity Audit)
//   - Layer 3: 4-Criteria Score Dashboard (Grammar, Lexical, Cohesion, Formal Style)
//              + Smooth Rewritten Academic Version ("💎 Bản Gợi Ý Nâng Cấp Văn Phong")
// Available inline (IELTS Tier 2, VSTEP, THPT) & as instant modal from Top Nav!
// ============================================================================
(function() {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function countWords(txt) {
    var m = String(txt || '').trim().match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g);
    return m ? m.length : 0;
  }

  function countSentences(txt) {
    var parts = String(txt || '').trim().split(/[.!?]+/).map(function(s) { return s.trim(); }).filter(Boolean);
    return parts.length;
  }

  function preserveCase(orig, rep) {
    if (!orig) return rep;
    if (orig[0] === orig[0].toUpperCase() && orig[0] !== orig[0].toLowerCase()) {
      return rep.charAt(0).toUpperCase() + rep.slice(1);
    }
    return rep;
  }

  // ==================== ACADEMIC LEXICAL UPGRADE MATRIX (LONGEST FIRST) ====================
  var LEXICAL_RULES = [
    { re: /\bspend a lot of time on\b/gi, orig: 'spend a lot of time on', up: 'devote a substantial amount of time to', note: 'Nâng cấp cụm động từ văn nói thành Collocation Band 8.0 (devote ... to).' },
    { re: /\bspends a lot of time on\b/gi, orig: 'spends a lot of time on', up: 'devotes a substantial amount of time to', note: 'Nâng cấp cụm động từ văn nói thành Collocation Band 8.0 (devotes ... to).' },
    { re: /\bspend a lot of time\b/gi, orig: 'spend a lot of time', up: 'devote a substantial amount of time', note: 'Dùng "devote a substantial amount of time" thay cho "spend a lot of time".' },
    { re: /\bvery bad for their study\b/gi, orig: 'very bad for their study', up: 'markedly detrimental to their academic performance', note: 'Nâng cấp "very bad for their study" → "markedly detrimental to their academic performance" (Band 8.5).' },
    { re: /\bvery bad for\b/gi, orig: 'very bad for', up: 'markedly detrimental to', note: 'Thay "very bad for" bằng tính từ học thuật "markedly detrimental to".' },
    { re: /\bvery good for\b/gi, orig: 'very good for', up: 'exceptionally beneficial to', note: 'Thay "very good for" bằng "exceptionally beneficial to".' },
    { re: /\bfor their study\b/gi, orig: 'for their study', up: 'to their academic studies', note: 'Trong văn học thuật, việc học tập dùng số nhiều "studies" hoặc "academic performance".' },
    { re: /\bI think it is\b/gi, orig: 'I think it is', up: 'I contend that this tendency is', note: 'Thay mở đầu chủ quan "I think it is" bằng lập luận học thuật "I contend that...".' },
    { re: /\bI think that\b/gi, orig: 'I think that', up: 'I contend that', note: 'Nâng cấp động từ nêu quan điểm "think" → "contend / maintain".' },
    { re: /\bI think\b/gi, orig: 'I think', up: 'I contend that', note: 'Thay "I think" (văn nói) bằng "I contend that / It can be argued that".' },
    { re: /\bin my opinion\b/gi, orig: 'in my opinion', up: 'from my perspective', note: 'Nâng cấp cụm mở đầu ý kiến thành "from my perspective".' },
    { re: /\bmany kids\b/gi, orig: 'many kids', up: 'numerous adolescents', note: 'Thay từ thân mật "many kids" bằng danh từ học thuật "numerous adolescents".' },
    { re: /\bkids\b/gi, orig: 'kids', up: 'adolescents', note: 'Tránh dùng "kids" trong bài viết học thuật → dùng "children / adolescents / young learners".' },
    { re: /\bnowadays\b/gi, orig: 'nowadays', up: 'in contemporary society', note: 'Thay "nowadays" (phổ thông) bằng cụm trạng ngữ Band 7.5+ "in contemporary society".' },
    { re: /\ba lot of\b/gi, orig: 'a lot of', up: 'a plethora of', note: 'Tránh lượng từ văn nói "a lot of" → dùng "a plethora of / a substantial number of".' },
    { re: /\blots of\b/gi, orig: 'lots of', up: 'a wide array of', note: 'Tránh "lots of" (informal) → dùng "a wide array of / numerous".' },
    { re: /\bvery bad\b/gi, orig: 'very bad', up: 'severely detrimental', note: 'Loại bỏ "very + tính từ yếu" → dùng "severely detrimental / adverse".' },
    { re: /\bvery good\b/gi, orig: 'very good', up: 'highly beneficial', note: 'Loại bỏ "very good" → dùng "highly beneficial / advantageous".' },
    { re: /\bvery important\b/gi, orig: 'very important', up: 'paramount', note: 'Nâng cấp "very important" → "paramount / pivotal".' },
    { re: /\bimportant\b/gi, orig: 'important', up: 'pivotal', note: 'Đa dạng hóa từ vựng: thay "important" bằng "pivotal / crucial / paramount".' },
    { re: /\bvery big\b/gi, orig: 'very big', up: 'monumental', note: 'Nâng cấp "very big" → "monumental / substantial".' },
    { re: /\bbig\b/gi, orig: 'big', up: 'substantial', note: 'Thay tính từ đơn giản "big" bằng "substantial / significant".' },
    { re: /\bmore and more\b/gi, orig: 'more and more', up: 'an increasing number of', note: 'Nâng cấp cấu trúc lặp "more and more" thành "an increasing number of / increasingly".' },
    { re: /\bmany people\b/gi, orig: 'many people', up: 'a substantial proportion of the population', note: 'Thay "many people" chung chung bằng cụm học thuật chính xác hơn.' },
    { re: /\bbecause\b/gi, orig: 'because', up: 'primarily because', note: 'Làm sắc nét nguyên nhân bằng "primarily because / owing to the fact that".' },
    { re: /\bso,\b/gi, orig: 'so,', up: 'consequently,', note: 'Nâng cấp liên từ văn nói "so" thành "consequently / therefore".' },
    { re: /\bbut\b/gi, orig: 'but', up: 'nevertheless', note: 'Dùng từ nối đối lập trang trọng "however / nevertheless" thay cho "but".' },
    { re: /\balso\b/gi, orig: 'also', up: 'furthermore', note: 'Thay "also" bằng liên từ học thuật "furthermore / moreover".' },
    { re: /\bproblems\b/gi, orig: 'problems', up: 'pressing challenges', note: 'Nâng cấp "problems" thành collocation "pressing challenges / issues".' },
    { re: /\bproblem\b/gi, orig: 'problem', up: 'pressing issue', note: 'Nâng cấp "problem" thành "pressing issue / dilemma".' },
    { re: /\bgood\b/gi, orig: 'good', up: 'beneficial', note: 'Thay tính từ phổ thông "good" bằng "beneficial / constructive".' },
    { re: /\bbad\b/gi, orig: 'bad', up: 'adverse', note: 'Thay tính từ phổ thông "bad" bằng "adverse / detrimental".' },
    { re: /\bhelp\b/gi, orig: 'help', up: 'facilitate', note: 'Nâng cấp động từ "help" thành "facilitate / foster".' },
    { re: /\bget\b/gi, orig: 'get', up: 'obtain', note: 'Tránh động từ đa nghĩa văn nói "get" → dùng "obtain / acquire".' },
    { re: /\buse\b/gi, orig: 'use', up: 'utilise', note: 'Nâng cấp "use" → "utilise / leverage".' },
    { re: /\bthings\b/gi, orig: 'things', up: 'factors', note: 'Tránh danh từ mơ hồ "things" → thay bằng "factors / aspects / elements".' },
    { re: /\bthing\b/gi, orig: 'thing', up: 'aspect', note: 'Tránh danh từ mơ hồ "thing" → thay bằng "aspect / element".' },
    { re: /\breally\b/gi, orig: 'really', up: 'substantially', note: 'Tránh trạng từ văn nói "really" → dùng "substantially / markedly".' },
    { re: /\bvery\b/gi, orig: 'very', up: 'remarkably', note: 'Hạn chế lạm dụng "very" trong văn viết học thuật → dùng trạng từ sắc nét hơn.' }
  ];

  var COHESIVE_DEVICES = [
    'however', 'nevertheless', 'moreover', 'furthermore', 'consequently', 'therefore',
    'in addition', 'additionally', 'on the other hand', 'in contrast', 'by contrast',
    'although', 'even though', 'whereas', 'while', 'as a result', 'for instance',
    'for example', 'firstly', 'secondly', 'finally', 'in conclusion', 'to sum up',
    'overall', 'despite', 'in spite of', 'owing to', 'due to', 'thereby', 'hence'
  ];

  // ==================== LAYER 1: DETERMINISTIC ACADEMIC GRAMMAR RULES ====================
  function runLocalGrammarCheck(text) {
    var issues = [];
    var fixed = text;

    // 1. Contractions / missing apostrophes
    var contMap = {
      "dont": "do not", "don't": "do not", "cant": "cannot", "can't": "cannot",
      "wont": "will not", "won't": "will not", "doesnt": "does not", "doesn't": "does not",
      "didnt": "did not", "didn't": "did not", "isnt": "is not", "isn't": "is not",
      "arent": "are not", "aren't": "are not", "it's": "it is", "they're": "they are",
      "we're": "we are", "you're": "you are", "i'm": "I am"
    };
    Object.keys(contMap).forEach(function(k) {
      var re = new RegExp('\\b' + k.replace("'", "\\'") + '\\b', 'gi');
      var m = fixed.match(re);
      if (m) {
        issues.push({
          bad: m[0],
          rep: contMap[k],
          msg: 'Tránh viết tắt/thiếu dấu nháy trong văn viết học thuật — nên viết đầy đủ "' + contMap[k] + '".'
        });
        fixed = fixed.replace(re, function(seg) { return preserveCase(seg, contMap[k]); });
      }
    });

    // 2. Lowercase pronoun 'i'
    if (/\bi\b/.test(fixed)) {
      issues.push({ bad: 'i', rep: 'I', msg: 'Đại từ ngôi thứ nhất "i" luôn phải viết hoa thành "I".' });
      fixed = fixed.replace(/\bi\b/g, 'I');
    }

    // 3. Common Vietnamese-English academic grammar errors
    var svRules = [
      { re: /\bfor their study\b/gi, rep: 'for their studies', msg: 'Danh từ "study" khi chỉ việc học tập ở trường/đại học của nhiều học sinh nên dùng số nhiều "their studies" (hoặc "academic performance").' },
      { re: /\bpeople is\b/gi, rep: 'people are', msg: '"People" là danh từ số nhiều → động từ chia "are".' },
      { re: /\bchildren is\b/gi, rep: 'children are', msg: '"Children" là danh từ số nhiều → động từ chia "are".' },
      { re: /\bstudents has\b/gi, rep: 'students have', msg: 'Chủ ngữ số nhiều "students" đi với "have".' },
      { re: /\bthere is many\b/gi, rep: 'there are many', msg: 'Đi với "many + N số nhiều" phải dùng "there are many".' },
      { re: /\bmuch people\b/gi, rep: 'many people', msg: '"People" là danh từ đếm được số nhiều → dùng "many" thay cho "much".' },
      { re: /\bmany information\b/gi, rep: 'much information', msg: '"Information" là danh từ không đếm được → dùng "much / a great deal of".' },
      { re: /\badvices\b/gi, rep: 'advice', msg: '"Advice" là danh từ không đếm được, không thêm "-s".' },
      { re: /\binformations\b/gi, rep: 'information', msg: '"Information" là danh từ không đếm được, không thêm "-s".' },
      { re: /\bhe go\b/gi, rep: 'he goes', msg: 'Ngôi thứ 3 số ít hiện tại đơn "he" → "goes".' },
      { re: /\bshe go\b/gi, rep: 'she goes', msg: 'Ngôi thứ 3 số ít hiện tại đơn "she" → "goes".' },
      { re: /\bit make\b/gi, rep: 'it makes', msg: 'Ngôi thứ 3 số ít "it" → "makes".' },
      { re: /\bstudent spend\b/gi, rep: 'students spend', msg: 'Kiểm tra hòa hợp chủ vị: "students spend" hoặc "a student spends".' }
    ];
    svRules.forEach(function(r) {
      var m = fixed.match(r.re);
      if (m) {
        issues.push({ bad: m[0], rep: r.rep, msg: r.msg });
        fixed = fixed.replace(r.re, function(seg) { return preserveCase(seg, r.rep); });
      }
    });

    // 4. Sentence-initial capitalization
    if (/^[a-z]/.test(fixed)) {
      issues.push({ bad: fixed.slice(0, 1), rep: fixed.slice(0, 1).toUpperCase(), msg: 'Chữ cái đầu đoạn văn phải viết hoa.' });
      fixed = fixed.charAt(0).toUpperCase() + fixed.slice(1);
    }
    if (/[.!?]\s+[a-z]/.test(fixed)) {
      issues.push({ bad: 'chữ thường sau dấu chấm', rep: 'Viết hoa đầu câu', msg: 'Chữ cái đầu câu sau dấu chấm/hỏi/than phải viết hoa.' });
      fixed = fixed.replace(/([.!?]\s+)([a-z])/g, function(_, a, b) { return a + b.toUpperCase(); });
    }

    // 5. Missing terminal punctuation
    if (fixed.trim() && !/[.!?]$/.test(fixed.trim())) {
      issues.push({ bad: '(thiếu dấu cuối câu)', rep: '.', msg: 'Câu cuối đoạn văn cần có dấu chấm kết thúc (.).' });
      fixed = fixed.trim() + '.';
    }

    // 6. Double spaces
    if (/\s{2,}/.test(fixed)) {
      fixed = fixed.replace(/\s{2,}/g, ' ');
    }

    return { issues: issues, fixedText: fixed };
  }

  // ==================== LAYER 2 & 3: STYLE & LEXICAL UPGRADE ====================
  function runStyleAndRewrite(cleanGrammarText) {
    var upgrades = [];
    var upgraded = cleanGrammarText;
    var usedKeys = {};

    LEXICAL_RULES.forEach(function(rule) {
      if (rule.re.test(upgraded)) {
        rule.re.lastIndex = 0;
        var matched = upgraded.match(rule.re);
        if (matched && !usedKeys[rule.orig.toLowerCase()]) {
          usedKeys[rule.orig.toLowerCase()] = true;
          upgrades.push({
            from: matched[0],
            to: rule.up,
            note: rule.note
          });
          upgraded = upgraded.replace(rule.re, function(seg) {
            return preserveCase(seg, rule.up);
          });
        }
      }
    });

    // Fix minor post-replacement artifacts (e.g., "that that", "to to", double spaces)
    upgraded = upgraded
      .replace(/\bthat\s+that\b/gi, 'that')
      .replace(/\bto\s+to\b/gi, 'to')
      .replace(/\bfor\s+to\b/gi, 'to')
      .replace(/\s{2,}/g, ' ')
      .replace(/\s+([.,!?])/g, '$1')
      .trim();

    // Ensure sentence capitalization after replacements
    upgraded = upgraded.replace(/(^|[.!?]\s+)([a-z])/g, function(_, a, b) { return a + b.toUpperCase(); });

    // Cohesive devices audit
    var low = cleanGrammarText.toLowerCase();
    var foundCohesives = COHESIVE_DEVICES.filter(function(cd) {
      return new RegExp('\\b' + cd.replace(/\s+/g, '\\s+') + '\\b', 'i').test(low);
    });

    return {
      upgrades: upgrades,
      upgradedText: upgraded,
      foundCohesives: foundCohesives
    };
  }

  function computeFourScores(wc, sents, gramCount, upgCount, cohCount) {
    var gram = Math.max(4.5, Math.min(9.0, 8.5 - gramCount * 0.6));
    var lex = Math.max(4.5, Math.min(9.0, 8.0 - upgCount * 0.45 + (wc >= 60 ? 0.5 : 0)));
    var coh = Math.max(4.5, Math.min(9.0, 5.5 + Math.min(2.5, cohCount * 0.8) + (sents >= 3 ? 0.5 : 0)));
    var formal = Math.max(4.5, Math.min(9.0, 8.5 - upgCount * 0.5 - Math.min(1.5, gramCount * 0.3)));
    var roundH = function(v) { return (Math.round(v * 2) / 2).toFixed(1); };
    var overall = roundH((gram + lex + coh + formal) / 4);
    return {
      grammar: roundH(gram),
      lexical: roundH(lex),
      cohesion: roundH(coh),
      formal: roundH(formal),
      overall: overall
    };
  }

  // ==================== STYLES ====================
  function injectFwaStyles() {
    if (document.getElementById('lta-fwa-css')) return;
    var st = document.createElement('style');
    st.id = 'lta-fwa-css';
    st.textContent = [
      '.fwa-shell { background:linear-gradient(180deg,#f8fafc,#ffffff); border:2.5px solid #38bdf8; border-bottom:5px solid #0284c7; border-radius:16px; padding:14px; font-family:"Lexend","Plus Jakarta Sans",sans-serif; color:#0f172a; box-sizing:border-box; }',
      '.fwa-head { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px; }',
      '.fwa-title { font-family:"Plus Jakarta Sans",sans-serif; font-weight:800; font-size:15.5px; color:#0369a1; }',
      '.fwa-inp { width:100%; box-sizing:border-box; padding:8px 11px; border:1.5px solid #bae6fd; border-radius:10px; font-family:"Lexend",sans-serif; font-size:13px; margin-bottom:8px; background:#fff; color:#0f172a; }',
      '.fwa-ta { width:100%; box-sizing:border-box; padding:11px 12px; border:2px solid #0ea5e9; border-radius:12px; font-family:"Lexend",sans-serif; font-size:14px; line-height:1.68; resize:vertical; background:#fff; color:#0f172a; }',
      '.fwa-stats { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:6px; margin:7px 0 9px; font-size:12px; font-weight:800; }',
      '.fwa-pill { display:inline-flex; align-items:center; gap:4px; padding:3px 10px; border-radius:99px; background:#e0f2fe; color:#0369a1; }',
      '.fwa-btn { display:inline-flex; align-items:center; justify-content:center; gap:6px; padding:10px 16px; border-radius:12px; border:none; border-bottom:4px solid #1e3a8a; background:linear-gradient(135deg,#0284c7,#2563eb); color:#fff; font-family:"Plus Jakarta Sans",sans-serif; font-weight:800; font-size:13.4px; cursor:pointer; box-shadow:0 5px 14px rgba(37,99,235,0.28); }',
      '.fwa-btn:active { transform:translateY(2px); }',
      '.fwa-sample-btn { padding:5px 9px; border-radius:9px; border:1.5px solid #cbd5e1; background:#f1f5f9; color:#334155; font-size:11.6px; font-weight:800; cursor:pointer; }',
      '.fwa-layer { border-radius:13px; padding:12px; margin-top:10px; border:2px solid #e2e8f0; }',
      '.fwa-layer.l1 { background:#fff1f2; border-color:#fda4af; border-left:5px solid #e11d48; }',
      '.fwa-layer.l2 { background:#fffbeb; border-color:#fcd34d; border-left:5px solid #d97706; }',
      '.fwa-layer.l3 { background:linear-gradient(135deg,#f0fdf4,#ecfeff); border-color:#34d399; border-left:5px solid #059669; }',
      '.fwa-score-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; margin:9px 0; }',
      '.fwa-sc-card { background:#fff; border:1.5px solid #a7f3d0; border-radius:11px; padding:8px 6px; text-align:center; }',
      '.fwa-upg-tbl { width:100%; border-collapse:collapse; margin-top:7px; font-size:12.4px; background:#fff; border-radius:10px; overflow:hidden; }',
      '.fwa-upg-tbl th, .fwa-upg-tbl td { border:1px solid #fde68a; padding:6px 8px; text-align:left; vertical-align:top; }',
      '.fwa-upg-tbl th { background:#fef3c7; color:#92400e; font-weight:800; }',
      '#fwa-modal-bg { position:fixed; inset:0; background:rgba(15,23,42,0.68); backdrop-filter:blur(3px); z-index:100075; display:none; align-items:center; justify-content:center; padding:10px; }',
      '#fwa-modal-card { width:100%; max-width:860px; max-height:92vh; overflow-y:auto; background:#fff; border-radius:18px; padding:12px; box-shadow:0 18px 46px rgba(15,23,42,0.38); }',
      'body.edtech-dark .fwa-shell, body.edtech-dark #fwa-modal-card { background:#1e293b; color:#f1f5f9; border-color:#38bdf8; }',
      'body.edtech-dark .fwa-inp, body.edtech-dark .fwa-ta, body.edtech-dark .fwa-sc-card, body.edtech-dark .fwa-upg-tbl { background:#0f172a; color:#f1f5f9; border-color:#475569; }',
      'body.edtech-dark .fwa-layer.l1 { background:#2f1219; border-color:#fb7185; }',
      'body.edtech-dark .fwa-layer.l2 { background:#2d2410; border-color:#f59e0b; }',
      'body.edtech-dark .fwa-layer.l3 { background:#0e2a24; border-color:#34d399; }',
      'body.edtech-dark .fwa-upg-tbl th { background:#451a03; color:#fde68a; }',
      '@media (max-width:640px) { .fwa-score-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } .fwa-btn { width:100%; } }'
    ].join('\n');
    document.head.appendChild(st);
  }

  // ==================== RENDERER ====================
  window.ltaRenderFreeWritingHtml = function(prefix, defaultTopic) {
    injectFwaStyles();
    var p = prefix || 'fwa';
    return '<div class="fwa-shell" id="' + p + '-root">' +
      '<div class="fwa-head">' +
        '<div>' +
          '<div class="fwa-title">✍️ Phòng Tự Viết Đoạn Văn &amp; Chấm Văn Phong AI (3 Lớp Chuyên Sâu)</div>' +
          '<div style="font-size:12px;color:#475569;font-weight:600;">Dán hoặc gõ bất kỳ đoạn văn / bài luận tiếng Anh nào → Soi lỗi LanguageTool + Nâng cấp từ vựng Band 7.5–8.5+ + Viết lại chuẩn văn phong!</div>' +
        '</div>' +
      '</div>' +
      '<input id="' + p + '-topic" class="fwa-inp" value="' + esc(defaultTopic || '') + '" placeholder="Chủ đề bài viết (tùy chọn — VD: Impacts of Social Media on Students)..." />' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:7px;">' +
        '<button type="button" class="fwa-sample-btn" onclick="window.ltaFwaLoadSample(\'' + p + '\',1)">📝 Ví dụ mẫu 1 (TikTok &amp; Học tập)</button>' +
        '<button type="button" class="fwa-sample-btn" onclick="window.ltaFwaLoadSample(\'' + p + '\',2)">📝 Ví dụ mẫu 2 (AI &amp; Giáo dục)</button>' +
        '<button type="button" class="fwa-sample-btn" onclick="window.ltaFwaLoadSample(\'' + p + '\',0)"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:3px;"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>Xóa trắng</button>' +
      '</div>' +
      '<textarea id="' + p + '-editor" class="fwa-ta" rows="6" oninput="window.ltaFwaUpdateCounter(\'' + p + '\')" placeholder="Nhập hoặc dán đoạn văn tiếng Anh của em vào đây...&#10;VD: Nowadays, many kids spend a lot of time on TikTok. I think it is very bad for their study."></textarea>' +
      '<div class="fwa-stats">' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
          '<span class="fwa-pill" id="' + p + '-wc">📝 0 từ</span>' +
          '<span class="fwa-pill" id="' + p + '-sc">📄 0 câu</span>' +
        '</div>' +
        '<span style="font-size:11.4px;color:#64748b;">Lỗi ngữ pháp tự động lưu vào 📕 Sổ Lỗi Sai Tích Lũy</span>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
        '<button type="button" id="' + p + '-analyze-btn" class="fwa-btn" onclick="window.ltaRunFreeWritingAnalysis(\'' + p + '\')">✨ Chấm Ngữ Pháp &amp; Văn Phong AI</button>' +
      '</div>' +
      '<div id="' + p + '-output"></div>' +
    '</div>';
  };

  window.ltaFwaUpdateCounter = function(p) {
    var ta = document.getElementById(p + '-editor');
    var wcEl = document.getElementById(p + '-wc');
    var scEl = document.getElementById(p + '-sc');
    if (!ta) return;
    var wc = countWords(ta.value);
    var sc = countSentences(ta.value);
    if (wcEl) wcEl.textContent = '📝 ' + wc + ' từ';
    if (scEl) scEl.textContent = '📄 ' + sc + ' câu';
  };

  window.ltaFwaLoadSample = function(p, num) {
    var ta = document.getElementById(p + '-editor');
    var tp = document.getElementById(p + '-topic');
    if (!ta) return;
    if (num === 1) {
      if (tp) tp.value = 'Effects of Short-Form Video Platforms on Teenagers';
      ta.value = 'Nowadays, many kids spend a lot of time on TikTok. I think it is very bad for their study.';
    } else if (num === 2) {
      if (tp) tp.value = 'Artificial Intelligence in Modern Classrooms';
      ta.value = 'Nowadays, many people use AI in schools. i think it is very good because it can help students get a lot of information fast, but it also has big problems.';
    } else {
      ta.value = '';
    }
    window.ltaFwaUpdateCounter(p);
  };

  window.ltaFwaCopyText = function(p) {
    var el = document.getElementById(p + '-upgraded-text');
    if (!el) return;
    var txt = el.textContent || '';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).catch(function() {});
    }
    var btn = document.getElementById(p + '-copy-btn');
    if (btn) { btn.textContent = '✅ Đã Sao Chép!'; setTimeout(function() { btn.textContent = '📋 Sao Chép Bản Nâng Cấp'; }, 1600); }
  };

  window.ltaFwaSpeakUpgraded = function(p) {
    var el = document.getElementById(p + '-upgraded-text');
    if (!el) return;
    var txt = el.textContent || '';
    if (typeof window.playG6AudioByKey === 'function') {
      window._g6AudioMap = window._g6AudioMap || {};
      window._g6AudioMap['fwa_up_' + p] = txt;
      window.playG6AudioByKey('fwa_up_' + p, 0.90);
    } else if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(txt); u.lang = 'en-US'; u.rate = 0.9; window.speechSynthesis.speak(u); } catch (e) {}
    }
  };

  window.ltaRunFreeWritingAnalysis = function(prefix) {
    var p = prefix || 'fwa';
    var ta = document.getElementById(p + '-editor');
    var out = document.getElementById(p + '-output');
    if (!ta || !out) return;
    var raw = (ta.value || '').trim();
    if (!raw) {
      out.innerHTML = '<div class="fwa-layer l1" style="font-weight:800;color:#be123c;">⚠️ Em hãy nhập hoặc dán một đoạn văn tiếng Anh trước khi bấm Chấm Ngữ Pháp &amp; Văn Phong AI!</div>';
      return;
    }

    var wc = countWords(raw);
    var sc = countSentences(raw);
    out.innerHTML = '<div style="margin-top:10px;padding:12px;border-radius:12px;background:#f0f9ff;border:1.5px solid #38bdf8;font-weight:800;color:#0369a1;">⏳ Đang chạy 3 lớp phân tích (LanguageTool Grammar + Academic Lexical Upgrade + Style Rewriter)...</div>';

    var localGram = runLocalGrammarCheck(raw);
    // Run 4-Layer Applied Linguistic Engine (v117) sentence-by-sentence on raw text too!
    var v4ExtraIssues = [];
    var v4HighlightedParts = [];
    var v4RewrittenParts = [];
    if (window.LtaGrammarEngineV4 && typeof window.LtaGrammarEngineV4.checkSync === 'function') {
      var rawSents = raw.match(/[^.!?]+[.!?]*/g) || [raw];
      rawSents.forEach(function(seg) {
        var tr = seg.trim();
        if (!tr) return;
        var r4 = window.LtaGrammarEngineV4.checkSync(tr);
        v4HighlightedParts.push(r4.highlightedHtml || esc(tr));
        v4RewrittenParts.push(r4.rewritten || tr);
        (r4.spanIssues || []).forEach(function(sp) {
          v4ExtraIssues.push({ bad: sp.bad, rep: sp.rep, msg: sp.msg });
        });
      });
    }

    function finishRender(ltMatches) {
      var allIssues = [];
      var seenBad = {};
      var gramFixed = v4ExtraIssues.length ? v4RewrittenParts.join(' ') : localGram.fixedText;

      v4ExtraIssues.forEach(function(v4i) {
        var key = (v4i.bad || '').toLowerCase();
        if (key && !seenBad[key]) {
          seenBad[key] = true;
          allIssues.push(v4i);
        }
      });

      // Merge LanguageTool API matches (if returned) with deterministic local rules
      if (Array.isArray(ltMatches)) {
        ltMatches.slice(0, 8).forEach(function(m) {
          var seg = raw.substr(m.offset, m.length);
          var rep = (m.replacements && m.replacements[0] && m.replacements[0].value) ? m.replacements[0].value : '';
          var key = (seg || '').toLowerCase();
          if (seg && !seenBad[key]) {
            seenBad[key] = true;
            allIssues.push({ bad: seg, rep: rep, msg: m.message || 'Lỗi ngữ pháp/chính tả (LanguageTool).' });
          }
        });
      }
      localGram.issues.forEach(function(li) {
        var key = (li.bad || '').toLowerCase();
        if (!seenBad[key]) {
          seenBad[key] = true;
          allIssues.push(li);
        }
      });

      // Sync grammar mistakes into Per-Account Mistake Bank (Firebase + localStorage)
      if (window.ieltsMistakeBank && typeof window.ieltsMistakeBank.recordWritingMistake === 'function') {
        allIssues.slice(0, 5).forEach(function(iss) {
          window.ieltsMistakeBank.recordWritingMistake(iss.bad, iss.rep, iss.msg);
        });
      }

      var styleRes = runStyleAndRewrite(gramFixed);
      var scores = computeFourScores(wc, sc, allIssues.length, styleRes.upgrades.length, styleRes.foundCohesives.length);

      // Layer 1 HTML (with Inline Wavy-Red Highlight!)
      var inlineHlBox = (allIssues.length && v4HighlightedParts.length)
        ? '<div style="margin:6px 0;padding:8px 10px;background:#fff;border:1.5px solid #fca5a5;border-radius:9px;font-size:13px;line-height:1.65;"><b>Câu của em:</b> ' + v4HighlightedParts.join(' ') + '</div>'
        : '';
      var l1Body = !allIssues.length
        ? '<div style="color:#15803d;font-weight:800;font-size:13px;">✅ Xuất sắc! Không phát hiện lỗi ngữ pháp/chính tả nào qua cả 4 lớp kiểm tra.</div>'
        : inlineHlBox + '<ul style="margin:6px 0 6px 18px;padding:0;font-size:12.8px;line-height:1.58;">' +
            allIssues.map(function(iss) {
              return '<li style="margin:4px 0;"><span style="background:#fecdd3;color:#9f1239;padding:1px 6px;border-radius:5px;font-weight:800;text-decoration:line-through;">' + esc(iss.bad) + '</span>' +
                (iss.rep ? (' → <span style="background:#dcfce7;color:#14532d;padding:1px 6px;border-radius:5px;font-weight:800;">' + esc(iss.rep) + '</span>') : '') +
                ' — ' + esc(iss.msg) + '</li>';
            }).join('') +
          '</ul>' +
          '<div style="background:#fff;border:1px solid #fecdd3;border-radius:9px;padding:8px 10px;font-size:12.8px;margin-top:6px;"><b>✅ Bản sửa sạch lỗi ngữ pháp:</b> ' + esc(gramFixed) + '</div>';

      // Layer 2 HTML
      var l2Table = !styleRes.upgrades.length
        ? '<div style="color:#15803d;font-weight:800;font-size:13px;">✅ Vốn từ của em đã mang sắc thái học thuật tốt!</div>'
        : '<table class="fwa-upg-tbl"><thead><tr><th>Từ/Cụm văn nói phát hiện</th><th>Nâng cấp Học thuật (Band 7.5–8.5+)</th><th>Phân tích văn phong</th></tr></thead><tbody>' +
            styleRes.upgrades.map(function(u) {
              return '<tr><td><b style="color:#b45309;">' + esc(u.from) + '</b></td><td><b style="color:#047857;">' + esc(u.to) + '</b></td><td>' + esc(u.note) + '</td></tr>';
            }).join('') +
          '</tbody></table>';

      var cohHtml = '<div style="margin-top:8px;font-size:12.4px;"><b>🔗 Đánh giá Từ Nối Mạch Lạc (Cohesive Devices):</b> ' +
        (styleRes.foundCohesives.length
          ? ('Đã dùng <b>' + styleRes.foundCohesives.length + '</b> từ nối học thuật (' + styleRes.foundCohesives.map(function(c) { return '<span style="background:#dbeafe;color:#1e40af;padding:1px 6px;border-radius:99px;font-weight:800;margin-right:3px;">' + esc(c) + '</span>'; }).join('') + ').')
          : '<span style="color:#b45309;font-weight:700;">Chưa sử dụng từ nối học thuật! Nên bổ sung: <i>Furthermore, Nevertheless, Consequently, For instance, In addition</i> để tăng điểm Coherence &amp; Cohesion.</span>') +
      '</div>';

      // Layer 3 HTML
      var l3Html =
        '<div id="' + p + '-layer3" class="fwa-layer l3">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;">' +
            '<strong style="font-size:14.2px;color:#065f46;">🏆 Lớp 3 — Bảng Điểm 4 Tiêu Chí &amp; Bản Viết Lại Chuẩn Văn Phong</strong>' +
            '<span style="background:linear-gradient(135deg,#059669,#0284c7);color:#fff;padding:4px 12px;border-radius:99px;font-weight:900;font-size:13px;">🎯 Ước tính Writing: Band ' + scores.overall + ' / 9.0</span>' +
          '</div>' +
          '<div class="fwa-score-grid">' +
            '<div class="fwa-sc-card"><div style="font-size:11px;font-weight:800;color:#64748b;">NGỮ PHÁP</div><div style="font-size:19px;font-weight:900;color:#0284c7;">' + scores.grammar + '</div><div style="font-size:10.5px;">Grammar</div></div>' +
            '<div class="fwa-sc-card"><div style="font-size:11px;font-weight:800;color:#64748b;">VỐN TỪ HỌC THUẬT</div><div style="font-size:19px;font-weight:900;color:#059669;">' + scores.lexical + '</div><div style="font-size:10.5px;">Lexical</div></div>' +
            '<div class="fwa-sc-card"><div style="font-size:11px;font-weight:800;color:#64748b;">TÍNH MẠCH LẠC</div><div style="font-size:19px;font-weight:900;color:#7c3aed;">' + scores.cohesion + '</div><div style="font-size:10.5px;">Cohesion</div></div>' +
            '<div class="fwa-sc-card"><div style="font-size:11px;font-weight:800;color:#64748b;">VĂN PHONG TRANG TRỌNG</div><div style="font-size:19px;font-weight:900;color:#d97706;">' + scores.formal + '</div><div style="font-size:10.5px;">Formal Style</div></div>' +
          '</div>' +
          '<div style="background:#ffffff;border:2px solid #10b981;border-radius:12px;padding:11px 13px;margin-top:8px;">' +
            '<div style="font-weight:900;color:#047857;font-size:13.4px;margin-bottom:5px;">💎 Bản Gợi Ý Nâng Cấp Văn Phong Học Thuật (Band 8.0+ Style):</div>' +
            '<div id="' + p + '-upgraded-text" style="font-size:14.2px;line-height:1.72;color:#0f172a;font-weight:600;">' + esc(styleRes.upgradedText) + '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:7px;margin-top:9px;">' +
              '<button type="button" id="' + p + '-copy-btn" onclick="window.ltaFwaCopyText(\'' + p + '\')" style="background:#059669;color:#fff;border:none;border-bottom:3px solid #065f46;padding:6px 12px;border-radius:9px;font-weight:800;font-size:12px;cursor:pointer;">📋 Sao Chép Bản Nâng Cấp</button>' +
              '<button type="button" onclick="window.ltaFwaSpeakUpgraded(\'' + p + '\')" style="background:#0ea5e9;color:#fff;border:none;border-bottom:3px solid #0369a1;padding:6px 12px;border-radius:9px;font-weight:800;font-size:12px;cursor:pointer;">🔊 Nghe Đọc Bản Nâng Cấp</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      out.innerHTML =
        '<div id="' + p + '-layer1" class="fwa-layer l1">' +
          '<strong style="font-size:14px;color:#be123c;">🔍 Lớp 1 — Soi Lỗi Ngữ Pháp &amp; Chính Tả (LanguageTool AI • ' + allIssues.length + ' lưu ý)</strong>' +
          l1Body +
        '</div>' +
        '<div id="' + p + '-layer2" class="fwa-layer l2">' +
          '<strong style="font-size:14px;color:#b45309;">💎 Lớp 2 — Chấm Văn Phong &amp; Nâng Cấp Từ Vựng Học Thuật (' + styleRes.upgrades.length + ' cụm có thể nâng Band)</strong>' +
          (typeof window.icdBuildPurpleHtml === 'function' ? window.icdBuildPurpleHtml(p + '-editor', p, raw) : '') +
          l2Table +
          cohHtml +
        '</div>' +
        l3Html;
    }

    var done = false;
    var tmr = setTimeout(function() { if (!done) { done = true; finishRender([]); } }, 2800);
    try {
      fetch('https://api.languagetool.org/v2/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'language=en-US&text=' + encodeURIComponent(raw.slice(0, 4000))
      }).then(function(r) { return r.json(); }).then(function(j) {
        if (!done) { done = true; clearTimeout(tmr); finishRender((j && j.matches) || []); }
      }).catch(function() {
        if (!done) { done = true; clearTimeout(tmr); finishRender([]); }
      });
    } catch (e) {
      if (!done) { done = true; clearTimeout(tmr); finishRender([]); }
    }
  };

  // ==================== INSTANT GLOBAL MODAL (Accessible from Top Nav, VSTEP, THPT) ====================
  window.openFreeWritingModal = function(defaultTopic) {
    injectFwaStyles();
    var bg = document.getElementById('fwa-modal-bg');
    if (!bg) {
      bg = document.createElement('div');
      bg.id = 'fwa-modal-bg';
      bg.innerHTML =
        '<div id="fwa-modal-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
            '<strong style="font-family:\'Plus Jakarta Sans\',sans-serif;font-size:15.5px;color:#0369a1;">✨ Phòng Tự Viết Đoạn Văn &amp; Chấm Văn Phong AI</strong>' +
            '<button type="button" onclick="window.closeFreeWritingModal()" style="border:none;background:#e2e8f0;color:#334155;width:32px;height:32px;border-radius:50%;font-weight:900;cursor:pointer;">✕</button>' +
          '</div>' +
          '<div id="fwa-modal-body"></div>' +
        '</div>';
      bg.addEventListener('click', function(ev) { if (ev.target === bg) window.closeFreeWritingModal(); });
      document.body.appendChild(bg);
    }
    var body = document.getElementById('fwa-modal-body');
    if (body) body.innerHTML = window.ltaRenderFreeWritingHtml('fwa_m', defaultTopic || '');
    bg.style.display = 'flex';
  };
  window.closeFreeWritingModal = function() {
    var bg = document.getElementById('fwa-modal-bg');
    if (bg) bg.style.display = 'none';
  };
})();
