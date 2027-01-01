// ============================================================================
// teacher_shortlink_analytics.js (v93)
// - Short Firebase Assignment Links (?t=DE4829 / ?t=TV9104)
// - Cloud Task Storage (/shared_tasks/{code}) + localStorage History & Mirror
// - Auto Student Submission Tracker (/shared_tasks/{code}/submissions/)
// - Teacher Modal Tab 3: "📊 Bài Đã Giao & Thống Kê" + CSV & PDF Class Report
// ============================================================================
(function() {
  'use strict';

  var LS_HISTORY = 'lta_teacher_task_history_v1';
  var LS_MIRROR = 'lta_shared_tasks_mirror_v1';
  var LS_CUR_CODE = 'lta_active_shared_code_v1';
  var PROD_DOMAIN = 'https://luyentienganh365.com/';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function getDb() {
    if (window.FB_CUSTOM_DB && typeof window.FB_CUSTOM_DB.ref === 'function') return window.FB_CUSTOM_DB;
    if (window.FB_DB && typeof window.FB_DB.ref === 'function') return window.FB_DB;
    try {
      if (window.firebase && typeof window.firebase.database === 'function' && window.firebase.apps && window.firebase.apps.length) {
        return window.firebase.database();
      }
    } catch (e) {}
    return null;
  }

  function readJsonLS(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function writeJsonLS(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  function getHistory() { return readJsonLS(LS_HISTORY, []); }
  function saveHistory(arr) { writeJsonLS(LS_HISTORY, (arr || []).slice(0, 120)); }
  function getMirror() { return readJsonLS(LS_MIRROR, {}); }
  function saveMirror(obj) { writeJsonLS(LS_MIRROR, obj || {}); }

  function addToHistory(meta) {
    var list = getHistory().filter(function(it) { return it && it.code !== meta.code; });
    list.unshift({
      code: meta.code,
      type: meta.type,
      title: meta.title,
      grade: String(meta.grade || '6'),
      createdAt: meta.createdAt || Date.now()
    });
    saveHistory(list);
  }

  function genCode(type) {
    var prefix = (type === 'vocab') ? 'TV' : 'DE';
    var existing = {};
    getHistory().forEach(function(it) { if (it && it.code) existing[it.code] = 1; });
    var mir = getMirror();
    for (var k in mir) existing[k] = 1;
    for (var attempt = 0; attempt < 40; attempt++) {
      var num = Math.floor(1000 + Math.random() * 9000);
      var code = prefix + String(num);
      if (!existing[code]) return code;
    }
    return prefix + String(Date.now()).slice(-4);
  }

  function buildShortUrl(code) {
    var c = String(code || '').toUpperCase().trim();
    if (/luyentienganh365\.com/i.test(location.hostname)) {
      return PROD_DOMAIN + '?t=' + c;
    }
    var base = (location.protocol === 'file:' ? location.href.split('?')[0] : (location.origin + location.pathname));
    return base + '?t=' + c;
  }

  function displayShortUrl(code) {
    return PROD_DOMAIN + '?t=' + String(code || '').toUpperCase().trim();
  }

  function getStudentIdentity(defaultGrade) {
    var name = '', cls = '';
    try {
      var fb = JSON.parse(localStorage.getItem('fb_cur_profile_cache') || 'null');
      if (fb) {
        if (fb.displayName) name = fb.displayName;
        if (fb.className) cls = fb.className;
      }
    } catch (e) {}
    try {
      if (!name && typeof window.getActiveUser === 'function') {
        var u = window.getActiveUser();
        if (u && u.name) name = u.name;
      }
      var g = String(defaultGrade || window.curGMasterGrade || '6');
      if (!name) name = localStorage.getItem('g' + g + '_student_name') || localStorage.getItem('tv_student_name') || localStorage.getItem('lta_shared_student_name') || '';
      if (!cls) cls = localStorage.getItem('g' + g + '_student_class') || localStorage.getItem('lta_shared_student_class') || (g === '10' ? '9A' : (g + 'A'));
    } catch (e) {}
    return {
      name: (name || '').trim() || 'Học sinh',
      cls: (cls || '').trim() || (String(defaultGrade) === '10' ? '9A' : (String(defaultGrade || '6') + 'A'))
    };
  }

  function fmtDur(sec) {
    sec = Math.max(0, Math.round(Number(sec) || 0));
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m > 0 ? (m + 'p ') : '') + s + 's';
  }

  function fmtTime(ts) {
    if (!ts) return '—';
    try {
      var d = new Date(ts);
      var pad = function(n) { return n < 10 ? ('0' + n) : String(n); };
      return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ' ' + pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear();
    } catch (e) { return String(ts); }
  }

  function withTimeout(promise, ms) {
    return new Promise(function(resolve, reject) {
      var done = false;
      var t = setTimeout(function() { if (!done) { done = true; reject(new Error('timeout')); } }, ms || 4500);
      Promise.resolve(promise).then(function(v) {
        if (!done) { done = true; clearTimeout(t); resolve(v); }
      }, function(e) {
        if (!done) { done = true; clearTimeout(t); reject(e); }
      });
    });
  }

  // ==================== 1. SAVE / LOAD / SUBMIT SHARED TASK ====================
  function saveTask(opts) {
    var code = (opts.code || genCode(opts.type)).toUpperCase();
    var rec = {
      code: code,
      type: opts.type === 'vocab' ? 'vocab' : 'exam',
      title: String(opts.title || (opts.type === 'vocab' ? 'Bài Tập Từ Mới' : 'Đề Kiểm Tra Tiếng Anh')).trim(),
      grade: String(opts.grade || '6'),
      createdAt: Date.now(),
      teacherName: String(opts.teacherName || '').trim(),
      payload: opts.payload || {}
    };
    // Always store local mirror & device history immediately
    var mir = getMirror();
    mir[code] = Object.assign({}, rec, { submissions: (mir[code] && mir[code].submissions) || {} });
    saveMirror(mir);
    addToHistory(rec);

    var url = buildShortUrl(code);
    var dispUrl = displayShortUrl(code);
    var db = getDb();
    if (!db) {
      return Promise.resolve({ code: code, url: url, displayUrl: dispUrl, synced: false, task: rec });
    }
    return withTimeout(db.ref('shared_tasks/' + code).set(rec), 4500)
      .then(function() {
        return { code: code, url: url, displayUrl: dispUrl, synced: true, task: rec };
      })
      .catch(function() {
        return { code: code, url: url, displayUrl: dispUrl, synced: false, task: rec };
      });
  }

  function loadTask(code) {
    code = String(code || '').toUpperCase().trim();
    if (!code) return Promise.resolve(null);
    var db = getDb();
    var mir = getMirror();
    var localRec = mir[code] || null;
    if (!db) return Promise.resolve(localRec);
    return withTimeout(db.ref('shared_tasks/' + code).once('value'), 4500)
      .then(function(snap) {
        var val = snap && typeof snap.val === 'function' ? snap.val() : null;
        if (val) {
          // Merge local metadata + submissions so partial remote nodes never wipe title/code/payload
          var mergedSubs = Object.assign({}, (localRec && localRec.submissions) || {}, val.submissions || {});
          var merged = Object.assign({}, localRec || {}, val, { code: val.code || code, submissions: mergedSubs });
          var m2 = getMirror();
          m2[code] = merged;
          saveMirror(m2);
          return merged;
        }
        return localRec;
      })
      .catch(function() { return localRec; });
  }

  function recordSubmission(code, sub) {
    code = String(code || '').toUpperCase().trim();
    if (!code) return Promise.resolve({ ok: false, synced: false });
    var entry = {
      studentName: String(sub.studentName || 'Học sinh').trim(),
      studentClass: String(sub.studentClass || '—').trim(),
      score10: Number(Number(sub.score10 || 0).toFixed(2)),
      correctCount: Number(sub.correctCount || 0),
      totalCount: Number(sub.totalCount || 0),
      durationSeconds: Math.max(0, Math.round(Number(sub.durationSeconds || 0))),
      wrongItems: Array.isArray(sub.wrongItems) ? sub.wrongItems.slice(0, 60) : [],
      submittedAt: Date.now()
    };
    // Dedup guard: prevent duplicate submission within 3s for same task & student
    var dedupKey = code + '|' + entry.studentName + '|' + entry.score10;
    if (window._ltaLastSubSig === dedupKey && (Date.now() - (window._ltaLastSubTs || 0)) < 3000) {
      return Promise.resolve({ ok: true, synced: false, dedup: true, entry: entry });
    }
    window._ltaLastSubSig = dedupKey;
    window._ltaLastSubTs = Date.now();
    var localKey = 'sub_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
    var mir = getMirror();
    if (!mir[code]) mir[code] = { code: code, submissions: {} };
    if (!mir[code].submissions) mir[code].submissions = {};
    mir[code].submissions[localKey] = entry;
    saveMirror(mir);

    var db = getDb();
    if (!db) return Promise.resolve({ ok: true, synced: false, key: localKey, entry: entry });
    return withTimeout(db.ref('shared_tasks/' + code + '/submissions/' + localKey).set(entry), 4500)
      .then(function() {
        return { ok: true, synced: true, key: localKey, entry: entry };
      })
      .catch(function() {
        return { ok: true, synced: false, key: localKey, entry: entry };
      });
  }

  // ==================== 2. STUDENT OPENS ?t=CODE ====================
  function showActiveTaskBanner(task, parentId) {
    var parent = document.getElementById(parentId);
    if (!parent) return;
    var old = document.getElementById('lta-active-task-bar');
    if (old) old.remove();
    var id = getStudentIdentity(task.grade);
    var bar = document.createElement('div');
    bar.id = 'lta-active-task-bar';
    bar.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:8px;justify-content:space-between;background:linear-gradient(90deg,#fff7ed,#fef3c7);border:2px solid #f59e0b;border-left:5px solid #d97706;border-radius:12px;padding:9px 12px;margin:0 0 10px;font-size:12.5px;color:#78350f;';
    bar.innerHTML =
      '<div style="font-weight:800;">📌 Bài giao của thầy cô • <span style="background:#d97706;color:#fff;padding:2px 8px;border-radius:7px;letter-spacing:0.5px;">Mã ' + esc(task.code) + '</span> — ' + esc(task.title) + '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
        '<input id="lta-stu-name" placeholder="Họ và tên HS" value="' + esc(id.name === 'Học sinh' ? '' : id.name) + '" oninput="try{localStorage.setItem(\'lta_shared_student_name\',this.value);localStorage.setItem(\'tv_student_name\',this.value);}catch(e){}" style="padding:5px 8px;border:1.5px solid #fbbf24;border-radius:8px;font-weight:700;font-size:12px;width:150px;"/>' +
        '<input id="lta-stu-class" placeholder="Lớp (VD: 6A1)" value="' + esc(id.cls) + '" oninput="try{localStorage.setItem(\'lta_shared_student_class\',this.value);}catch(e){}" style="padding:5px 8px;border:1.5px solid #fbbf24;border-radius:8px;font-weight:700;font-size:12px;width:90px;"/>' +
      '</div>';
    parent.insertBefore(bar, parent.firstChild);
  }

  function getLiveStudentId(defaultGrade) {
    var base = getStudentIdentity(defaultGrade);
    var nEl = document.getElementById('lta-stu-name');
    var cEl = document.getElementById('lta-stu-class');
    return {
      name: (nEl && nEl.value.trim()) ? nEl.value.trim() : base.name,
      cls: (cEl && cEl.value.trim()) ? cEl.value.trim() : base.cls
    };
  }

  function openExamSharedTask(task) {
    var g = String(task.grade || '6');
    var pl = task.payload || {};
    function mountExamNode() {
      try {
        if (typeof window.switchMasterGrade === 'function' && String(window.curGMasterGrade) !== g) {
          window.switchMasterGrade(g);
        }
      } catch (e) {}
      var uIds = Array.isArray(pl.unitIds) && pl.unitIds.length ? pl.unitIds : ['u1'];
      var nodeObj = null;
      if (typeof window._makeG6Ms === 'function') {
        nodeObj = window._makeG6Ms('gv_' + task.code, '👩‍🏫 ' + task.title + ' (' + task.code + ')', uIds, false, g);
      }
      if (nodeObj && Array.isArray(pl.questions) && pl.questions.length) {
        nodeObj.examList = [{ title: task.title + ' • Mã ' + task.code, questions: pl.questions }];
      }
      if (nodeObj && Array.isArray(window.G6_ROADMAP)) {
        window.G6_ROADMAP.push(nodeObj);
        var idx = window.G6_ROADMAP.length - 1;
        var strip = document.getElementById('g6-road-strip');
        if (strip) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'g6-node-btn';
          btn.textContent = '📌 Đề ' + task.code;
          btn.onclick = function() { window.selectG6Node(idx); };
          strip.appendChild(btn);
        }
        window.selectG6Node(idx);
        window.selectG6Tab(2);
      }
      showActiveTaskBanner(task, 'g6-stage-body');
    }
    if (typeof window.ensureGradeDataLoaded === 'function' && typeof window._gIsDataReady === 'function' && !window._gIsDataReady(g)) {
      window.ensureGradeDataLoaded(g, function() { setTimeout(mountExamNode, 200); });
    } else {
      setTimeout(mountExamNode, 350);
    }
  }

  function openVocabSharedTask(task) {
    var pl = task.payload || {};
    if (!Array.isArray(pl.words) || !pl.words.length) return;
    function go() {
      if (typeof window.tvOpenStudentRoom === 'function') {
        window.tvOpenStudentRoom(pl);
        showActiveTaskBanner(task, 'tv-student-room');
      } else {
        setTimeout(go, 200);
      }
    }
    setTimeout(go, 300);
  }

  function checkUrlShortTask() {
    var m = location.search.match(/[?&]t=([A-Za-z0-9]{4,12})/);
    if (!m) return;
    var code = m[1].toUpperCase();
    try { sessionStorage.setItem(LS_CUR_CODE, code); } catch (e) {}
    loadTask(code).then(function(task) {
      if (!task) {
        var box = document.getElementById('g6-stage-body') || document.body;
        var warn = document.createElement('div');
        warn.style.cssText = 'max-width:720px;margin:12px auto;padding:12px;background:#fef2f2;border:2px solid #ef4444;border-radius:12px;color:#b91c1c;font-weight:800;text-align:center;';
        warn.textContent = '⚠️ Không tìm thấy bài giao mã "' + code + '". Vui lòng kiểm tra lại link thầy cô gửi!';
        box.insertBefore(warn, box.firstChild);
        return;
      }
      window._activeSharedTask = Object.assign({}, task, { openedAt: Date.now() });
      if (task.type === 'vocab') openVocabSharedTask(task);
      else openExamSharedTask(task);
    });
  }

  // ==================== 3. HOOK SUBMISSION (EXAMS & VOCAB ROOM) ====================
  function showSubmitStatusToast(containerId, code, synced) {
    var c = document.getElementById(containerId);
    if (!c) return;
    var old = document.getElementById('lta-sub-toast');
    if (old) old.remove();
    var div = document.createElement('div');
    div.id = 'lta-sub-toast';
    div.style.cssText = 'margin:8px 0;padding:9px 12px;border-radius:10px;background:#dcfce7;border:2px solid #22c55e;color:#14532d;font-size:12.5px;font-weight:800;';
    div.textContent = synced
      ? ('☁️ Đã gửi kết quả bài làm (Mã ' + code + ') lên Bảng Thống Kê Firebase của thầy cô!')
      : ('💾 Đã ghi nhận kết quả bài làm (Mã ' + code + ') vào Bảng Thống Kê!');
    c.insertBefore(div, c.firstChild);
  }

  function installSubmissionHooks() {
    // Exam submit hook (single global flag so outer wrappers from other scripts never cause double-wrapping!)
    if (typeof window.gradeG6Node === 'function' && !window._ltaExamHookInstalled) {
      window._ltaExamHookInstalled = true;
      var origGrade = window.gradeG6Node;
      window.gradeG6Node = function() {
        var r = origGrade.apply(this, arguments);
        try {
          var t = window._activeSharedTask;
          if (t && t.type === 'exam' && window.curG6LastGrade && !Array.isArray(window.curG6RetryIndices)) {
            var rep = window.curG6LastGrade;
            var id = getLiveStudentId(t.grade);
            var wrongItems = [];
            (rep.rows || []).forEach(function(rw) {
              if (!rw.isOk) {
                wrongItems.push('Câu ' + rw.num + ': ' + String(rw.q || '').trim().slice(0, 70));
              }
            });
            var dur = Math.floor((Date.now() - (window.g6ExamStartTime || t.openedAt || Date.now())) / 1000);
            recordSubmission(t.code, {
              studentName: id.name,
              studentClass: id.cls,
              score10: Number(rep.sc10 || 0),
              correctCount: Number(rep.right || 0),
              totalCount: Number(rep.total || 0),
              durationSeconds: dur,
              wrongItems: wrongItems
            }).then(function(res) {
              showSubmitStatusToast('g6-grade-msg', t.code, res.synced);
            });
          }
        } catch (e) {}
        return r;
      };
      window.gradeG6Node._ltaTracked = true;
    }

    // Vocab 5-part submit hook
    if (typeof window.tvCompleteAll === 'function' && !window._ltaVocabHookInstalled) {
      window._ltaVocabHookInstalled = true;
      var origComplete = window.tvCompleteAll;
      window.tvCompleteAll = function() {
        var r = origComplete.apply(this, arguments);
        try {
          var t = window._activeSharedTask;
          var st = window.tvState;
          if (t && t.type === 'vocab' && st && st.cfg && st.completed) {
            var cfg = st.cfg;
            var partScores = [], wrongItems = [], okSum = 0, totSum = 0;
            if (cfg.parts.indexOf(1) !== -1) {
              var s1 = 0;
              cfg.words.forEach(function(wd, i) {
                totSum++;
                if (st.scramble[i] && st.scramble[i].done) { s1++; okSum++; }
                else wrongItems.push('Phần I - ' + wd.w);
              });
              partScores.push((s1 / Math.max(1, cfg.words.length)) * 10);
            }
            if (cfg.parts.indexOf(2) !== -1) {
              var p2 = 0;
              cfg.words.forEach(function(wd, i) {
                var pr = st.pron[i];
                if (pr && typeof pr.pct === 'number') {
                  p2 += pr.pct;
                  if (pr.pct < 70) wrongItems.push('Phần II - ' + wd.w);
                } else wrongItems.push('Phần II - ' + wd.w);
              });
              partScores.push((p2 / Math.max(1, cfg.words.length)) / 10);
            }
            if (cfg.parts.indexOf(3) !== -1) {
              var s3 = 0;
              st.cloze.forEach(function(c, i) {
                totSum++;
                if ((st.clozeAns[i] || '').trim().toLowerCase() === c.ans.toLowerCase()) { s3++; okSum++; }
                else wrongItems.push('Phần III - ' + c.ans);
              });
              partScores.push((s3 / Math.max(1, st.cloze.length)) * 10);
            }
            if (cfg.parts.indexOf(4) !== -1) {
              var s4 = 0;
              cfg.words.forEach(function(wd, i) {
                totSum++;
                if (st.sents[i] && st.sents[i].ok) { s4++; okSum++; }
                else wrongItems.push('Phần IV - ' + wd.w);
              });
              partScores.push((s4 / Math.max(1, cfg.words.length)) * 10);
            }
            if (cfg.parts.indexOf(5) !== -1) {
              var s5 = 0;
              st.mcq.forEach(function(q, i) {
                totSum++;
                if (st.mcqAns[i] === q.ans) { s5++; okSum++; }
                else wrongItems.push('Phần V - ' + q.w);
              });
              partScores.push((s5 / Math.max(1, st.mcq.length)) * 10);
            }
            var avg10 = partScores.length ? Number((partScores.reduce(function(a, b){ return a + b; }, 0) / partScores.length).toFixed(2)) : 0;
            var id = getLiveStudentId(t.grade);
            var dur = Math.floor((Date.now() - (st.startTime || t.openedAt || Date.now())) / 1000);
            recordSubmission(t.code, {
              studentName: id.name,
              studentClass: id.cls,
              score10: avg10,
              correctCount: okSum,
              totalCount: totSum,
              durationSeconds: dur,
              wrongItems: wrongItems
            }).then(function(res) {
              showSubmitStatusToast('tv-student-room', t.code, res.synced);
            });
          }
        } catch (e) {}
        return r;
      };
      window.tvCompleteAll._ltaTracked = true;
    }

    // Wrap Tab 1 Zalo export to create short ?t=DExxxx link on Firebase!
    if (typeof window.tcExportSelected === 'function' && !window._ltaTcExportWrapped) {
      window._ltaTcExportWrapped = true;
      var origTcExport = window.tcExportSelected;
      window.tcExportSelected = function(mode) {
        if (mode !== 'zalo') return origTcExport.apply(this, arguments);
        var g = window._tcSelectedGrade || '6';
        var p = Array.from(document.querySelectorAll('.g6-u-chk:checked')).map(function(c) { return c.value; });
        var msg = document.getElementById('g6-lmsg');
        if (!p.length) {
          if (msg) { msg.style.color = '#dc2626'; msg.textContent = '⚠️ Vui lòng tích chọn ít nhất 1 Unit!'; }
          return;
        }
        var examCode = window._tcExamCode || 101;
        var shuf = !!(document.getElementById('tc-shuffle-per-student') && document.getElementById('tc-shuffle-per-student').checked);
        var built = null;
        try {
          if (typeof window.tcBuildExamPayload === 'function') built = window.tcBuildExamPayload(g, p, examCode);
        } catch (e) {}
        var title = 'Đề Kiểm Tra Lớp ' + g + ' (' + p.map(function(x){ return x.toUpperCase(); }).join(', ') + ') • Mã #' + examCode;
        if (msg) { msg.style.color = '#0284c7'; msg.textContent = '⏳ Đang tạo link rút gọn Firebase...'; }
        return saveTask({
          type: 'exam',
          title: title,
          grade: g,
          payload: {
            unitIds: p,
            seed: examCode,
            shuffle: shuf,
            mix5050: !!window._tcBalanced5050,
            questions: built && Array.isArray(built.questions) ? built.questions : []
          }
        }).then(function(res) {
          window._lastCreatedShortTask = res.task;
          try { if (typeof window.gtag === 'function') window.gtag('event', 'teacher_assignment_created', { type: 'exam', grade: String(g), code: res.code }); } catch (e) {}
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(res.url).catch(function(){});
          if (msg) {
            msg.style.color = '#15803d';
            msg.innerHTML =
              '✅ <b>Đã tạo Link siêu ngắn (' + (res.synced ? '☁️ Firebase' : '💾 Thiết bị') + ') • Mã: <span style="background:#15803d;color:#fff;padding:1px 7px;border-radius:6px;">' + esc(res.code) + '</span></b><br/>' +
              '<a href="' + esc(res.url) + '" style="color:#0284c7;text-decoration:underline;font-weight:900;">' + esc(res.url) + '</a><br/>' +
              '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">' +
                '<button type="button" onclick="window.ltaCopyText(\'' + esc(res.url) + '\')" style="background:#0ea5e9;color:#fff;border:none;border-bottom:3px solid #0369a1;padding:5px 10px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">📋 Copy Link</button>' +
                '<button type="button" onclick="window.tvSwitchTcTab(3);window.ltaOpenStatsDetail(\'' + esc(res.code) + '\')" style="background:#f59e0b;color:#fff;border:none;border-bottom:3px solid #b45309;padding:5px 10px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">📊 Xem Thống Kê</button>' +
              '</div>';
          }
          return res;
        });
      };
      window.tcExportSelected._ltaShort = true;
    }

    // Wrap Tab 2 Vocab Zalo export to ALSO create short ?t=TVxxxx link on Firebase!
    if (typeof window.tvExport === 'function' && !window._ltaTvExportWrapped) {
      window._ltaTvExportWrapped = true;
      var origTvExport = window.tvExport;
      window.tvExport = function(mode) {
        if (mode !== 'zalo') return origTvExport.apply(this, arguments);
        return Promise.resolve(origTvExport.apply(this, arguments)).then(function(ok) {
          if (!ok || !window._tvLastCfg) return ok;
          var cfg = window._tvLastCfg;
          var msg = document.getElementById('tv-export-msg');
          return saveTask({
            type: 'vocab',
            title: cfg.t || 'Bài Tập Từ Mới',
            grade: cfg.g || '6',
            payload: cfg
          }).then(function(res) {
            window._tvLastLink = res.url;
            window._lastCreatedShortTask = res.task;
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(res.url).catch(function(){});
            if (msg) {
              msg.style.color = '#15803d';
              msg.innerHTML =
                '✅ <b>Đã tạo Link từ mới siêu ngắn (' + (res.synced ? '☁️ Firebase' : '💾 Thiết bị') + ') • Mã: <span style="background:#7c3aed;color:#fff;padding:1px 7px;border-radius:6px;">' + esc(res.code) + '</span></b><br/>' +
                '<a href="' + esc(res.url) + '" style="color:#0284c7;text-decoration:underline;font-weight:900;">' + esc(res.url) + '</a><br/>' +
                '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">' +
                  '<button type="button" id="tv-open-preview-btn" onclick="document.getElementById(\'g6-tc-modal\').style.display=\'none\';window._activeSharedTask=window._lastCreatedShortTask;window._activeSharedTask.openedAt=Date.now();window.tvOpenStudentRoom(window._tvLastCfg);if(window.LtaSharedTasks)window.LtaSharedTasks.showBanner(window._activeSharedTask,\'tv-student-room\');" style="background:#8b5cf6;color:#fff;border:none;border-bottom:3px solid #6d28d9;padding:5px 10px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">👁️ Mở Thử Phòng Học HS</button>' +
                  '<button type="button" onclick="window.ltaCopyText(\'' + esc(res.url) + '\')" style="background:#0ea5e9;color:#fff;border:none;border-bottom:3px solid #0369a1;padding:5px 10px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">📋 Copy Link</button>' +
                  '<button type="button" onclick="window.tvSwitchTcTab(3);window.ltaOpenStatsDetail(\'' + esc(res.code) + '\')" style="background:#f59e0b;color:#fff;border:none;border-bottom:3px solid #b45309;padding:5px 10px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">📊 Xem Thống Kê</button>' +
                '</div>';
            }
            return true;
          });
        });
      };
      window.tvExport._ltaShort = true;
    }
  }

  // ==================== 4. TEACHER MODAL TAB 3: ANALYTICS UI ====================
  window.ltaCopyText = function(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).catch(function(){});
    }
  };

  window.ltaCurStatsTask = null;

  function ensureTab3InTeacherModal() {
    var m = document.getElementById('g6-tc-modal');
    if (!m || document.getElementById('tc-panel-stats')) return;
    var inner = m.firstElementChild;
    var b1 = document.getElementById('tc-tab-btn-1');
    var b2 = document.getElementById('tc-tab-btn-2');
    if (!inner || !b1 || !b2 || !b1.parentNode) return;
    inner.style.maxWidth = '820px';
    var bar = b1.parentNode;
    bar.style.gridTemplateColumns = 'repeat(3, minmax(0, 1fr))';
    b1.style.fontSize = '12px';
    b2.style.fontSize = '12px';
    b2.innerHTML = '📚 Giao Từ Mới';

    var b3 = document.createElement('button');
    b3.type = 'button';
    b3.id = 'tc-tab-btn-3';
    b3.setAttribute('onclick', 'window.tvSwitchTcTab(3)');
    b3.style.cssText = 'padding:9px 6px;border:none;border-bottom:4px solid #cbd5e1;border-radius:11px;background:#f1f5f9;color:#334155;font-weight:800;font-size:12px;cursor:pointer;';
    b3.innerHTML = '📊 Bài Đã Giao &amp; Thống Kê';
    bar.appendChild(b3);

    var panel = document.createElement('div');
    panel.id = 'tc-panel-stats';
    panel.style.display = 'none';
    panel.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;background:#fffbeb;border:1.5px solid #fbbf24;border-radius:11px;padding:9px;margin-bottom:10px;">' +
        '<b style="color:#92400e;font-size:12.5px;">🔎 Tra cứu theo mã bài 6 ký tự:</b>' +
        '<input id="lta-lookup-code" placeholder="VD: DE4829 hoặc TV9104" style="flex:1;min-width:150px;padding:6px 10px;border:1.5px solid #f59e0b;border-radius:8px;font-weight:800;text-transform:uppercase;font-size:13px;"/>' +
        '<button type="button" id="lta-lookup-btn" onclick="window.ltaOpenStatsDetail(document.getElementById(\'lta-lookup-code\').value)" style="background:#f59e0b;color:#fff;border:none;border-bottom:3px solid #b45309;padding:6px 13px;border-radius:8px;font-weight:800;font-size:12.5px;cursor:pointer;">🔍 Tra Cứu</button>' +
      '</div>' +
      '<div id="tc-stats-list-wrap"></div>' +
      '<div id="tc-stats-detail-wrap" style="display:none;"></div>';
    inner.appendChild(panel);
  }

  function wrapSwitchTcTab() {
    if (typeof window.tvSwitchTcTab !== 'function' || window.tvSwitchTcTab._lta3) return;
    var origSw = window.tvSwitchTcTab;
    window.tvSwitchTcTab = function(tabNum) {
      ensureTab3InTeacherModal();
      if (tabNum === 3) {
        var t1 = document.getElementById('tc-panel-exam');
        var t2 = document.getElementById('tc-panel-vocab');
        var t3 = document.getElementById('tc-panel-stats');
        var b1 = document.getElementById('tc-tab-btn-1');
        var b2 = document.getElementById('tc-tab-btn-2');
        var b3 = document.getElementById('tc-tab-btn-3');
        if (t1) t1.style.display = 'none';
        if (t2) t2.style.display = 'none';
        if (t3) t3.style.display = 'block';
        [b1, b2].forEach(function(b) {
          if (b) { b.style.background = '#f1f5f9'; b.style.color = '#334155'; b.style.borderBottomColor = '#cbd5e1'; }
        });
        if (b3) { b3.style.background = 'linear-gradient(180deg,#fbbf24,#f59e0b)'; b3.style.color = '#713f12'; b3.style.borderBottomColor = '#b45309'; }
        window.ltaRenderStatsList();
        return;
      }
      var p3 = document.getElementById('tc-panel-stats');
      var btn3 = document.getElementById('tc-tab-btn-3');
      if (p3) p3.style.display = 'none';
      if (btn3) { btn3.style.background = '#f1f5f9'; btn3.style.color = '#334155'; btn3.style.borderBottomColor = '#cbd5e1'; }
      return origSw.apply(this, arguments);
    };
    window.tvSwitchTcTab._lta3 = true;
  }

  window.ltaRenderStatsList = function() {
    var listWrap = document.getElementById('tc-stats-list-wrap');
    var detWrap = document.getElementById('tc-stats-detail-wrap');
    if (!listWrap) return;
    if (detWrap) detWrap.style.display = 'none';
    listWrap.style.display = 'block';
    var items = getHistory();
    if (!items.length) {
      listWrap.innerHTML = '<div style="padding:18px;text-align:center;color:#64748b;background:#f8fafc;border:2px dashed #cbd5e1;border-radius:12px;font-weight:700;">Chưa có bài giao nào được tạo trên thiết bị này.<br/><small>Hãy tạo link ở Tab 1 hoặc Tab 2, hoặc nhập mã bài 6 ký tự ở ô phía trên để xem thống kê!</small></div>';
      return;
    }
    listWrap.innerHTML = '<div style="display:grid;gap:8px;max-height:360px;overflow-y:auto;">' +
      items.map(function(it) {
        var url = buildShortUrl(it.code);
        var isVoc = it.type === 'vocab';
        return '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;background:#fff;border:2px solid #bae6fd;border-left:4px solid ' + (isVoc ? '#8b5cf6' : '#0ea5e9') + ';border-radius:11px;">' +
          '<div style="min-width:180px;flex:1;">' +
            '<div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center;">' +
              '<span style="background:' + (isVoc ? '#7c3aed' : '#0284c7') + ';color:#fff;padding:2px 8px;border-radius:7px;font-weight:900;font-size:12px;">' + esc(it.code) + '</span>' +
              '<span style="font-size:11px;font-weight:800;color:#475569;background:#f1f5f9;padding:2px 7px;border-radius:6px;">' + (isVoc ? '📚 Từ mới' : '📝 Đề thi') + ' • ' + (it.grade === '10' ? 'Vào 10' : ('Lớp ' + esc(it.grade))) + '</span>' +
            '</div>' +
            '<div style="font-weight:800;color:#0f172a;font-size:13px;margin-top:3px;">' + esc(it.title) + '</div>' +
            '<div style="font-size:11px;color:#64748b;">Tạo lúc: ' + fmtTime(it.createdAt) + '</div>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:5px;">' +
            '<button type="button" onclick="window.ltaOpenStatsDetail(\'' + esc(it.code) + '\')" style="background:#f59e0b;color:#fff;border:none;border-bottom:3px solid #b45309;padding:6px 10px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">📊 Xem thống kê</button>' +
            '<button type="button" onclick="window.ltaCopyText(\'' + esc(url) + '\')" style="background:#0ea5e9;color:#fff;border:none;border-bottom:3px solid #0369a1;padding:6px 10px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">📋 Copy Link</button>' +
            '<button type="button" onclick="window.ltaDeleteHistoryItem(\'' + esc(it.code) + '\')" style="background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5;padding:6px 8px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;" title="Ẩn khỏi danh sách">🗑️</button>' +
          '</div></div>';
      }).join('') + '</div>';
  };

  window.ltaDeleteHistoryItem = function(code) {
    saveHistory(getHistory().filter(function(it) { return it && it.code !== code; }));
    window.ltaRenderStatsList();
  };

  function computeAnalytics(task) {
    var subsMap = (task && task.submissions) || {};
    var rows = Object.keys(subsMap).map(function(k) { return subsMap[k]; }).filter(Boolean);
    rows.sort(function(a, b) { return (b.submittedAt || 0) - (a.submittedAt || 0); });
    var total = rows.length;
    var avg10 = total ? (rows.reduce(function(s, r){ return s + Number(r.score10 || 0); }, 0) / total) : 0;
    var passCnt = rows.filter(function(r){ return Number(r.score10 || 0) >= 5.0; }).length;
    var passPct = total ? Math.round((passCnt / total) * 100) : 0;
    var freq = {};
    rows.forEach(function(r) {
      (r.wrongItems || []).forEach(function(w) {
        var key = String(w || '').trim();
        if (!key) return;
        freq[key] = (freq[key] || 0) + 1;
      });
    });
    var topWrong = Object.keys(freq).map(function(k) { return { item: k, count: freq[k] }; })
      .sort(function(a, b) { return b.count - a.count; }).slice(0, 8);
    return { rows: rows, total: total, avg10: Number(avg10.toFixed(2)), passPct: passPct, topWrong: topWrong };
  }

  window.ltaOpenStatsDetail = function(rawCode) {
    ensureTab3InTeacherModal();
    var code = String(rawCode || '').toUpperCase().trim();
    var listWrap = document.getElementById('tc-stats-list-wrap');
    var detWrap = document.getElementById('tc-stats-detail-wrap');
    if (!detWrap) return;
    if (listWrap) listWrap.style.display = 'none';
    detWrap.style.display = 'block';
    if (!code) {
      detWrap.innerHTML = '<div style="color:#dc2626;font-weight:800;padding:10px;">⚠️ Vui lòng nhập mã bài 6 ký tự!</div>';
      return;
    }
    detWrap.innerHTML = '<div style="padding:14px;text-align:center;color:#0284c7;font-weight:800;">⏳ Đang tải dữ liệu thống kê mã ' + esc(code) + '...</div>';
    loadTask(code).then(function(task) {
      if (!task) {
        detWrap.innerHTML = '<div style="padding:14px;background:#fef2f2;border:2px solid #ef4444;border-radius:10px;color:#b91c1c;font-weight:800;">❌ Không tìm thấy mã bài "' + esc(code) + '". <button type="button" onclick="window.ltaRenderStatsList()" style="margin-left:8px;padding:4px 9px;border-radius:7px;border:1px solid #b91c1c;background:#fff;cursor:pointer;">⬅️ Quay lại</button></div>';
        return;
      }
      window.ltaCurStatsTask = task;
      var an = computeAnalytics(task);
      var url = buildShortUrl(task.code);
      var topWrongHtml = an.topWrong.length
        ? an.topWrong.map(function(x) {
            return '<span style="display:inline-flex;align-items:center;gap:5px;background:#fef2f2;border:1.5px solid #fca5a5;color:#991b1b;padding:4px 9px;border-radius:8px;font-size:12px;font-weight:800;">❌ ' + esc(x.item) + ' <b style="background:#dc2626;color:#fff;padding:0 6px;border-radius:99px;font-size:11px;">' + x.count + ' HS sai</b></span>';
          }).join('')
        : '<span style="color:#15803d;font-weight:700;font-size:12.5px;">🎉 Chưa có câu/từ sai nào được ghi nhận!</span>';

      var tableRows = an.rows.length
        ? an.rows.map(function(r, i) {
            var sc = Number(r.score10 || 0);
            var col = sc >= 8 ? '#15803d' : (sc >= 5 ? '#b45309' : '#dc2626');
            return '<tr style="border-bottom:1px solid #e2e8f0;">' +
              '<td align="center" style="padding:6px;">' + (i + 1) + '</td>' +
              '<td style="padding:6px;font-weight:800;">' + esc(r.studentName) + '</td>' +
              '<td align="center" style="padding:6px;">' + esc(r.studentClass) + '</td>' +
              '<td align="center" style="padding:6px;font-weight:900;color:' + col + ';">' + sc.toFixed(1) + '</td>' +
              '<td align="center" style="padding:6px;">' + r.correctCount + '/' + r.totalCount + '</td>' +
              '<td align="center" style="padding:6px;">' + fmtDur(r.durationSeconds) + '</td>' +
              '<td align="center" style="padding:6px;font-size:11px;color:#475569;">' + fmtTime(r.submittedAt) + '</td></tr>';
          }).join('')
        : '<tr><td colspan="7" align="center" style="padding:14px;color:#64748b;font-weight:700;">Chưa có học sinh nào nộp bài cho mã ' + esc(task.code) + '.</td></tr>';

      detWrap.innerHTML =
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">' +
          '<button type="button" onclick="window.ltaRenderStatsList()" style="background:#e2e8f0;color:#1e293b;border:none;border-bottom:3px solid #94a3b8;padding:6px 10px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">⬅️ Danh sách</button>' +
          '<div style="font-weight:900;color:#0369a1;font-size:13.5px;">Mã ' + esc(task.code) + ' — ' + esc(task.title) + '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:5px;">' +
            '<button type="button" onclick="window.ltaOpenStatsDetail(\'' + esc(task.code) + '\')" style="background:#e0f2fe;color:#0369a1;border:1px solid #7dd3fc;padding:5px 9px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">🔄 Làm mới</button>' +
            '<button type="button" onclick="window.ltaCopyText(\'' + esc(url) + '\')" style="background:#0ea5e9;color:#fff;border:none;border-bottom:3px solid #0369a1;padding:5px 10px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">📋 Copy Link Bài</button>' +
            '<button type="button" id="lta-export-csv-btn" onclick="window.ltaExportClassCsv()" style="background:#16a34a;color:#fff;border:none;border-bottom:3px solid #15803d;padding:5px 10px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">📥 Xuất Excel (.csv)</button>' +
            '<button type="button" id="lta-export-cls-pdf-btn" onclick="window.ltaExportClassPdf()" style="background:#ef4444;color:#fff;border:none;border-bottom:3px solid #b91c1c;padding:5px 10px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">📕 Báo Cáo Lớp PDF</button>' +
          '</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:9px;">' +
          '<div style="background:#f0f9ff;border:2px solid #7dd3fc;border-radius:11px;padding:8px;text-align:center;"><div style="font-size:22px;font-weight:900;color:#0284c7;">' + an.total + '</div><div style="font-size:11.5px;font-weight:800;color:#0369a1;">👥 Tổng HS đã nộp</div></div>' +
          '<div style="background:#fefce8;border:2px solid #fde047;border-radius:11px;padding:8px;text-align:center;"><div style="font-size:22px;font-weight:900;color:#b45309;">' + an.avg10.toFixed(1) + 'đ</div><div style="font-size:11.5px;font-weight:800;color:#92400e;">📈 Điểm TB lớp</div></div>' +
          '<div style="background:#f0fdf4;border:2px solid #86efac;border-radius:11px;padding:8px;text-align:center;"><div style="font-size:22px;font-weight:900;color:#15803d;">' + an.passPct + '%</div><div style="font-size:11.5px;font-weight:800;color:#166534;">🎯 Đạt (≥ 5.0đ)</div></div>' +
        '</div>' +
        '<div style="background:#fff;border:1.5px solid #fecaca;border-radius:11px;padding:9px;margin-bottom:9px;">' +
          '<div style="font-size:12.5px;font-weight:900;color:#991b1b;margin-bottom:5px;">🔥 Top câu / từ học sinh sai nhiều nhất:</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:5px;">' + topWrongHtml + '</div>' +
        '</div>' +
        '<div style="overflow-x:auto;border:1.5px solid #cbd5e1;border-radius:10px;">' +
          '<table style="width:100%;border-collapse:collapse;font-size:12px;min-width:520px;">' +
            '<thead><tr style="background:#e0f2fe;color:#0369a1;">' +
              '<th style="padding:7px;width:40px;">STT</th><th style="padding:7px;text-align:left;">Họ tên</th><th style="padding:7px;width:72px;">Lớp</th><th style="padding:7px;width:76px;">Điểm</th><th style="padding:7px;width:76px;">Đúng/Tổng</th><th style="padding:7px;width:82px;">Thời gian</th><th style="padding:7px;width:128px;">Giờ nộp</th>' +
            '</tr></thead><tbody>' + tableRows + '</tbody>' +
          '</table>' +
        '</div>';
    });
  };

  window.ltaExportClassCsv = function() {
    var task = window.ltaCurStatsTask;
    if (!task) return;
    var an = computeAnalytics(task);
    var lines = ['STT,Ho ten,Lop,Diem (thang 10),So cau dung,Tong cau,Thoi gian (giay),Gio nop,Cac muc sai'];
    an.rows.forEach(function(r, i) {
      function csvCell(v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }
      lines.push([i + 1, csvCell(r.studentName), csvCell(r.studentClass), r.score10, r.correctCount, r.totalCount, r.durationSeconds, csvCell(fmtTime(r.submittedAt)), csvCell((r.wrongItems || []).join(' | '))].join(','));
    });
    var blob = new Blob(['\ufeff', lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'Bang_Diem_' + task.code + '.csv';
    document.body.appendChild(a); a.click();
    setTimeout(function() { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };

  window.ltaExportClassPdf = function() {
    var task = window.ltaCurStatsTask;
    if (!task || typeof window.openG6PdfReport !== 'function') return;
    var an = computeAnalytics(task);
    var html =
      '<div style="font-size:13px;">' +
        '<p><b>Mã bài giao:</b> ' + esc(task.code) + ' &nbsp;|&nbsp; <b>Loại:</b> ' + (task.type === 'vocab' ? 'Bài từ mới' : 'Đề thi') + ' &nbsp;|&nbsp; <b>Tổng HS đã nộp:</b> ' + an.total + ' &nbsp;|&nbsp; <b>Điểm TB:</b> ' + an.avg10.toFixed(1) + '/10 &nbsp;|&nbsp; <b>Tỷ lệ đạt:</b> ' + an.passPct + '%</p>' +
        '<p><b>Link bài học sinh:</b> ' + esc(displayShortUrl(task.code)) + '</p>' +
        '<h4 style="margin:8px 0 4px;color:#991b1b;">Top câu / từ sai nhiều nhất</h4>' +
        '<p>' + (an.topWrong.length ? an.topWrong.map(function(x){ return '• ' + esc(x.item) + ' (' + x.count + ' HS sai)'; }).join('<br/>') : 'Chưa có câu sai.') + '</p>' +
        '<h4 style="margin:8px 0 4px;color:#0369a1;">Bảng kết quả chi tiết học sinh</h4>' +
        '<table border="1" cellspacing="0" cellpadding="5" style="width:100%;border-collapse:collapse;font-size:12px;">' +
          '<tr style="background:#e0f2fe;"><th>STT</th><th>Họ tên</th><th>Lớp</th><th>Điểm (/10)</th><th>Đúng/Tổng</th><th>Thời gian</th><th>Giờ nộp</th></tr>' +
          an.rows.map(function(r, i) {
            return '<tr><td align="center">' + (i + 1) + '</td><td>' + esc(r.studentName) + '</td><td align="center">' + esc(r.studentClass) + '</td><td align="center"><b>' + Number(r.score10 || 0).toFixed(1) + '</b></td><td align="center">' + r.correctCount + '/' + r.totalCount + '</td><td align="center">' + fmtDur(r.durationSeconds) + '</td><td align="center">' + fmtTime(r.submittedAt) + '</td></tr>';
          }).join('') +
        '</table>' +
      '</div>';
    window.openG6PdfReport('teacher_exam', html, '📊 BÁO CÁO KẾT QUẢ LỚP — MÃ ' + task.code);
  };

  function wrapOpenTeacherModal() {
    if (typeof window.openG6TeacherUnitModal !== 'function' || window.openG6TeacherUnitModal._lta3) return;
    var prev = window.openG6TeacherUnitModal;
    window.openG6TeacherUnitModal = function() {
      var r = prev.apply(this, arguments);
      ensureTab3InTeacherModal();
      wrapSwitchTcTab();
      installSubmissionHooks();
      return r;
    };
    window.openG6TeacherUnitModal._lta3 = true;
  }

  // Expose helper API
  window.LtaSharedTasks = {
    saveTask: saveTask,
    loadTask: loadTask,
    recordSubmission: recordSubmission,
    buildShortUrl: buildShortUrl,
    showBanner: showActiveTaskBanner,
    getHistory: getHistory
  };

  function boot() {
    wrapOpenTeacherModal();
    wrapSwitchTcTab();
    installSubmissionHooks();
    checkUrlShortTask();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 500);
  setTimeout(installSubmissionHooks, 1200);
  setTimeout(wrapOpenTeacherModal, 1200);
})();
