/**
 * firebase_cloud_sync.js (v82)
 * Firebase Realtime Database Cloud Sync + Anti-Cheat Session Lock + Real-Time Top-20 Leaderboard
 * Project: tienganhthcs365 (Singapore - asia-southeast1)
 */
(function() {
  'use strict';

  var FIREBASE_CONFIG = {
    apiKey: "AIzaSyCpskvFfOIFpPu69aXj4qiAPNu6ElmTJdg",
    authDomain: "tienganhthcs365.firebaseapp.com",
    databaseURL: "https://tienganhthcs365-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "tienganhthcs365",
    storageBucket: "tienganhthcs365.firebasestorage.app",
    messagingSenderId: "1040452208705",
    appId: "1:1040452208705:web:b944300ceb2a27924edec0"
  };

  window.FIREBASE_CONFIG = FIREBASE_CONFIG;
  window.FB_SESSION_LOCKED = false;
  window.FB_CONFIG_NEEDS_URL = false;
  window.FB_CONNECTED = false;

  var GRADES = ['6', '7', '8', '9', '10', 'thpt10', 'thpt11', 'thpt12', 'daihoc', 'ielts', 'sat', 'vstep', 'toeic'];
  var LS_USER = 'fb_cur_username';
  var LS_SID = 'fb_local_session_id';
  var LS_PROFILE = 'fb_cur_profile_cache';
  var LS_USERS_CACHE = 'fb_lb_cache_v1';

  var db = null;
  var customAdapter = null; // Optional test/custom DB adapter following { ref(path) } contract
  var unsubUserRef = null;
  var unsubSidRef = null;
  var unsubLbRef = null;
  var lbFilter = 'all';
  var lbRows = [];
  var isApplyingRemote = false;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function normUsername(raw) {
    var s = String(raw || '').trim().toLowerCase();
    // Strip Vietnamese diacritics
    s = s.normalize ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s;
    s = s.replace(/đ/g, 'd').replace(/[^a-z0-9_]/g, '');
    return s;
  }

  function detectDeviceLabel() {
    var ua = navigator.userAgent || '';
    if (/iPhone/i.test(ua)) return 'iPhone';
    if (/iPad/i.test(ua)) return 'iPad';
    if (/Android/i.test(ua)) return 'Android';
    if (/Mac/i.test(ua)) return 'Mac';
    if (/Windows/i.test(ua)) return 'PC Windows';
    return 'Thiết bị web';
  }

  function genSessionId() {
    return 'S-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  // Deterministic salted hash for 4-digit PIN (never store raw PIN)
  function hashPin(username, pin) {
    var str = 'tathcs365::' + username + '::' + String(pin);
    var h1 = 0xdeadbeef ^ str.length, h2 = 0x41c6ce57 ^ str.length;
    for (var i = 0; i < str.length; i++) {
      var ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }

  function isDatabaseUrlComplete(url) {
    if (!url || typeof url !== 'string') return false;
    // A valid RTDB URL MUST include a subdomain before .firebasedatabase.app or .firebaseio.com
    return /^https:\/\/[a-z0-9][a-z0-9-]{2,}\.(?:[a-z0-9-]+\.)?(?:firebasedatabase\.app|firebaseio\.com)(?:\/.*)?$/i.test(url.trim());
  }

  function getDb() {
    if (customAdapter) return customAdapter;
    if (window.FB_CUSTOM_DB && typeof window.FB_CUSTOM_DB.ref === 'function') return window.FB_CUSTOM_DB;
    return db;
  }

  function initFirebase() {
    if (!isDatabaseUrlComplete(FIREBASE_CONFIG.databaseURL)) {
      window.FB_CONFIG_NEEDS_URL = true;
      window.FB_CONNECTED = false;
      return;
    }
    try {
      if (typeof window.firebase === 'undefined' || typeof window.firebase.initializeApp !== 'function') {
        window.FB_CONNECTED = false;
        return;
      }
      if (!window.firebase.apps || !window.firebase.apps.length) {
        window.firebase.initializeApp(FIREBASE_CONFIG);
      }
      db = window.firebase.database();
      window.FB_DB = db;
      window.FB_CONNECTED = true;
      window.FB_CONFIG_NEEDS_URL = false;
      // Track live connection state
      try {
        db.ref('.info/connected').on('value', function(snap) {
          window.FB_CONNECTED = !!snap.val();
          updateHeaderAuthBtn();
        });
      } catch (e) {}
    } catch (err) {
      window.FB_CONNECTED = false;
    }
  }

  // Allow automated tests or custom deployments to plug in a Firebase-compatible RTDB adapter
  window.fbSetDatabaseAdapter = function(adapter) {
    customAdapter = adapter;
    if (adapter) {
      window.FB_CONFIG_NEEDS_URL = false;
      window.FB_CONNECTED = true;
    }
    var curUser = getCurUsername();
    if (curUser) startRealtimeListeners(curUser);
    updateHeaderAuthBtn();
  };

  // ==================== LOCAL DATA COLLECT / MERGE / APPLY ====================
  function getCurUsername() {
    try { return localStorage.getItem(LS_USER) || ''; } catch (e) { return ''; }
  }
  function getLocalSessionId() {
    try { return localStorage.getItem(LS_SID) || ''; } catch (e) { return ''; }
  }
  function getCachedProfile() {
    try { return JSON.parse(localStorage.getItem(LS_PROFILE) || 'null'); } catch (e) { return null; }
  }
  function saveCachedProfile(p) {
    try { localStorage.setItem(LS_PROFILE, JSON.stringify(p)); } catch (e) {}
  }

  function readLocalProgress() {
    var xp = 0, streak = 0;
    try {
      xp = parseInt(localStorage.getItem('tath365_score') || localStorage.getItem('thcs_points') || '0', 10) || 0;
      streak = parseInt(localStorage.getItem('thcs_streak_days') || '0', 10) || 0;
    } catch (e) {}
    var bestScores = {}, badges = {};
    GRADES.forEach(function(g) {
      try { bestScores['g' + g] = JSON.parse(localStorage.getItem('g' + g + '_node_best_scores') || '{}'); } catch (e) { bestScores['g' + g] = {}; }
      try { badges['g' + g] = JSON.parse(localStorage.getItem('g' + g + '_mastery_badges') || '{}'); } catch (e) { badges['g' + g] = {}; }
    });
    var mistakeBank = { qs: [], words: [] };
    try {
      var raw = JSON.parse(localStorage.getItem('edtech_mistake_bank_v1') || '{"qs":[],"words":[]}');
      if (raw && typeof raw === 'object') {
        mistakeBank.qs = Array.isArray(raw.qs) ? raw.qs : [];
        mistakeBank.words = Array.isArray(raw.words) ? raw.words : [];
      }
    } catch (e) {}
    return { xp: xp, streak: streak, bestScores: bestScores, badges: badges, mistakeBank: mistakeBank };
  }

  function mergeProgress(localP, cloudP) {
    cloudP = cloudP || {};
    var xp = Math.max(Number(localP.xp || 0), Number(cloudP.xp || 0));
    var streak = Math.max(Number(localP.streak || 0), Number(cloudP.streak || 0));
    var bestScores = {}, badges = {};
    GRADES.forEach(function(g) {
      var k = 'g' + g;
      var lb = (localP.bestScores && localP.bestScores[k]) || {};
      var cb = (cloudP.bestScores && cloudP.bestScores[k]) || {};
      var mb = {};
      Object.keys(lb).forEach(function(n) { mb[n] = Number(lb[n]); });
      Object.keys(cb).forEach(function(n) {
        var v = Number(cb[n]);
        if (mb[n] === undefined || v > mb[n]) mb[n] = v;
      });
      bestScores[k] = mb;

      var lbg = (localP.badges && localP.badges[k]) || {};
      var cbg = (cloudP.badges && cloudP.badges[k]) || {};
      var mbg = {};
      Object.keys(lbg).forEach(function(n) { mbg[n] = lbg[n]; });
      Object.keys(cbg).forEach(function(n) { if (!mbg[n]) mbg[n] = cbg[n]; });
      badges[k] = mbg;
    });

    // Deduped mistake bank merge
    var lmb = localP.mistakeBank || { qs: [], words: [] };
    var cmb = cloudP.mistakeBank || { qs: [], words: [] };
    var qSeen = {}, qs = [];
    (cmb.qs || []).concat(lmb.qs || []).forEach(function(item) {
      if (!item) return;
      var key = String(item.key || item.q || JSON.stringify(item)).slice(0, 120);
      if (!qSeen[key]) { qSeen[key] = 1; qs.push(item); }
    });
    var wSeen = {}, words = [];
    (cmb.words || []).concat(lmb.words || []).forEach(function(item) {
      if (!item) return;
      var key = String(item.word || item.w || item).toLowerCase().trim();
      if (key && !wSeen[key]) { wSeen[key] = 1; words.push(item); }
    });

    return {
      xp: xp,
      streak: streak,
      bestScores: bestScores,
      badges: badges,
      mistakeBank: { qs: qs.slice(0, 100), words: words.slice(0, 60) }
    };
  }

  function applyProgressToLocal(merged) {
    isApplyingRemote = true;
    try {
      localStorage.setItem('tath365_score', String(merged.xp || 0));
      localStorage.setItem('thcs_points', String(merged.xp || 0));
      localStorage.setItem('total_points', String(merged.xp || 0));
      localStorage.setItem('thcs_streak_days', String(merged.streak || 0));
      GRADES.forEach(function(g) {
        var k = 'g' + g;
        if (merged.bestScores && merged.bestScores[k]) {
          localStorage.setItem(k + '_node_best_scores', JSON.stringify(merged.bestScores[k]));
        }
        if (merged.badges && merged.badges[k]) {
          localStorage.setItem(k + '_mastery_badges', JSON.stringify(merged.badges[k]));
        }
      });
      if (merged.mistakeBank) {
        localStorage.setItem('edtech_mistake_bank_v1', JSON.stringify(merged.mistakeBank));
      }
      // Keep global score variable in sync if defined in index.html
      if (typeof window.totalScore === 'number') window.totalScore = merged.xp || 0;
      document.querySelectorAll('.tot-sc, #tot-sc, #tot-sc-ord').forEach(function(el) { el.textContent = merged.xp || 0; });
      if (typeof window._edtechUpdateChrome === 'function') window._edtechUpdateChrome();
      if (typeof window._g6UpdateRoadmapLabels === 'function') window._g6UpdateRoadmapLabels();
      if (typeof window._g6RenderBadgeStrip === 'function') window._g6RenderBadgeStrip();
      if (window.ieltsMistakeBank && typeof window.ieltsMistakeBank.syncFromCloud === 'function') window.ieltsMistakeBank.syncFromCloud();
    } catch (e) {}
    isApplyingRemote = false;
  }

  function pushProgressToCloud(extraFields) {
    if (window.FB_SESSION_LOCKED || isApplyingRemote) return Promise.resolve(false);
    var uname = getCurUsername();
    var activeDb = getDb();
    if (!uname || !activeDb) return Promise.resolve(false);
    var prof = getCachedProfile() || {};
    var prog = readLocalProgress();
    var patch = {
      username: uname,
      displayName: prof.displayName || uname,
      grade: String(prof.grade || '6'),
      className: prof.className || '',
      xp: prog.xp,
      streak: prog.streak,
      bestScores: prog.bestScores,
      badges: prog.badges,
      mistakeBank: prog.mistakeBank,
      updatedAt: Date.now()
    };
    if (extraFields && typeof extraFields === 'object') {
      Object.keys(extraFields).forEach(function(k) { patch[k] = extraFields[k]; });
    }
    try {
      return activeDb.ref('users/' + uname).update(patch).then(function() {
        var c = getCachedProfile() || {};
        c.xp = prog.xp; c.streak = prog.streak; c.updatedAt = patch.updatedAt;
        saveCachedProfile(c);
        return true;
      }).catch(function() { return false; });
    } catch (e) { return Promise.resolve(false); }
  }
  window.fbSyncNow = function() { return pushProgressToCloud(); };

  // ==================== ANTI-CHEAT SESSION LOCK ====================
  function stopRealtimeListeners() {
    try { if (unsubUserRef) unsubUserRef.off(); } catch (e) {}
    try { if (unsubSidRef) unsubSidRef.off(); } catch (e) {}
    unsubUserRef = null;
    unsubSidRef = null;
  }

  function triggerSessionLock(remoteDevice) {
    if (window.FB_SESSION_LOCKED) return;
    window.FB_SESSION_LOCKED = true;
    updateHeaderAuthBtn();
    var modal = document.getElementById('fb-lock-modal');
    if (modal) {
      var devNote = document.getElementById('fb-lock-dev-note');
      if (devNote) devNote.textContent = remoteDevice ? ('Thiết bị mới: ' + remoteDevice) : '';
      modal.style.display = 'flex';
    }
  }
  window.fbTriggerSessionLock = triggerSessionLock; // Exposed for QA verification

  function startRealtimeListeners(username) {
    stopRealtimeListeners();
    var activeDb = getDb();
    if (!activeDb || !username) return;
    var localSid = getLocalSessionId();

    // 1. Session Lock listener (/users/{username}/activeSessionId)
    try {
      unsubSidRef = activeDb.ref('users/' + username + '/activeSessionId');
      unsubSidRef.on('value', function(snap) {
        var remoteSid = snap && snap.val ? snap.val() : null;
        if (remoteSid && localSid && remoteSid !== localSid) {
          // Fetch remote device label optionally
          activeDb.ref('users/' + username + '/lastDevice').once('value').then(function(dSnap) {
            triggerSessionLock(dSnap && dSnap.val ? dSnap.val() : '');
          }).catch(function() {
            triggerSessionLock('');
          });
        }
      });
    } catch (e) {}

    // 2. Two-way profile & progress sync listener (/users/{username})
    try {
      unsubUserRef = activeDb.ref('users/' + username);
      unsubUserRef.on('value', function(snap) {
        if (window.FB_SESSION_LOCKED) return;
        var data = snap && snap.val ? snap.val() : null;
        if (!data) return;
        if (data.activeSessionId && localSid && data.activeSessionId !== localSid) {
          triggerSessionLock(data.lastDevice || '');
          return;
        }
        var merged = mergeProgress(readLocalProgress(), data);
        applyProgressToLocal(merged);
        saveCachedProfile({
          username: username,
          displayName: data.displayName || username,
          grade: String(data.grade || '6'),
          className: data.className || '',
          xp: merged.xp,
          streak: merged.streak,
          updatedAt: data.updatedAt || Date.now()
        });
        updateHeaderAuthBtn();
      });
    } catch (e) {}
  }

  // ==================== AUTH: REGISTER / LOGIN / LOGOUT ====================
  function showAuthMsg(msg, isOk) {
    var el = document.getElementById('fb-auth-msg');
    if (!el) return;
    el.style.color = isOk ? '#15803d' : '#dc2626';
    el.textContent = msg || '';
  }

  window.fbAuthRegister = function() {
    var rawUser = (document.getElementById('fb-reg-user').value || '').trim();
    var uname = normUsername(rawUser);
    var displayName = (document.getElementById('fb-reg-name').value || '').trim();
    var grade = (document.getElementById('fb-reg-grade').value || '6').trim();
    var className = (document.getElementById('fb-reg-class').value || '').trim().toUpperCase();
    var pin = (document.getElementById('fb-reg-pin').value || '').trim();

    if (!/^[a-z0-9_]{3,24}$/.test(uname)) {
      return showAuthMsg('❌ Tên đăng nhập 3–24 ký tự, chỉ chữ không dấu, số và dấu _.');
    }
    if (!displayName || displayName.length < 2) {
      return showAuthMsg('❌ Vui lòng nhập Họ và tên hiển thị.');
    }
    if (!className) {
      return showAuthMsg('❌ Vui lòng nhập Lớp (VD: 6A1, 9A2).');
    }
    if (!/^\d{4}$/.test(pin)) {
      return showAuthMsg('❌ Mã PIN bảo mật phải đúng 4 chữ số.');
    }

    var pinHash = hashPin(uname, pin);
    var localProg = readLocalProgress();
    var sid = genSessionId();
    var dev = detectDeviceLabel();
    var newUser = {
      username: uname,
      displayName: displayName,
      grade: grade,
      className: className,
      pinHash: pinHash,
      xp: localProg.xp,
      streak: localProg.streak,
      bestScores: localProg.bestScores,
      badges: localProg.badges,
      mistakeBank: localProg.mistakeBank,
      activeSessionId: sid,
      lastDevice: dev,
      updatedAt: Date.now(),
      createdAt: Date.now()
    };

    var activeDb = getDb();
    if (!activeDb) {
      // Graceful local mode when RTDB URL is not yet completed
      try {
        localStorage.setItem(LS_USER, uname);
        localStorage.setItem(LS_SID, sid);
        saveCachedProfile(newUser);
        // Save local mirror so user can test login/register even before adding RTDB subdomain
        var cache = JSON.parse(localStorage.getItem(LS_USERS_CACHE) || '{}');
        cache[uname] = newUser;
        localStorage.setItem(LS_USERS_CACHE, JSON.stringify(cache));
      } catch (e) {}
      window.FB_SESSION_LOCKED = false;
      updateHeaderAuthBtn();
      syncLegacyProfile(newUser);
      showAuthMsg('✅ Đã tạo tài khoản (đang lưu tạm trên máy). Hãy hoàn thiện databaseURL để đồng bộ đám mây!', true);
      setTimeout(renderAuthModalBody, 350);
      return;
    }

    var btn = document.getElementById('fb-reg-submit');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Đang tạo tài khoản...'; }
    activeDb.ref('users/' + uname).once('value').then(function(snap) {
      if (snap && snap.val && snap.val()) {
        showAuthMsg('❌ Tên đăng nhập "' + uname + '" đã tồn tại! Hãy chuyển sang tab Đăng Nhập.');
        if (btn) { btn.disabled = false; btn.textContent = '✨ Đăng Ký & Đồng Bộ Đám Mây'; }
        return null;
      }
      return activeDb.ref('users/' + uname).set(newUser).then(function() {
        localStorage.setItem(LS_USER, uname);
        localStorage.setItem(LS_SID, sid);
        saveCachedProfile(newUser);
        window.FB_SESSION_LOCKED = false;
        syncLegacyProfile(newUser);
        startRealtimeListeners(uname);
        updateHeaderAuthBtn();
        showAuthMsg('✅ Đăng ký & đồng bộ lên Firebase thành công!', true);
        if (btn) { btn.disabled = false; btn.textContent = '✨ Đăng Ký & Đồng Bộ Đám Mây'; }
        setTimeout(renderAuthModalBody, 300);
      });
    }).catch(function(err) {
      showAuthMsg('⚠️ Không kết nối được Firebase: ' + (err && err.message ? err.message : 'kiểm tra Rules/URL'));
      if (btn) { btn.disabled = false; btn.textContent = '✨ Đăng Ký & Đồng Bộ Đám Mây'; }
    });
  };

  window.fbAuthLogin = function() {
    var uname = normUsername(document.getElementById('fb-login-user').value || '');
    var pin = (document.getElementById('fb-login-pin').value || '').trim();
    if (!uname) return showAuthMsg('❌ Vui lòng nhập Tên đăng nhập.');
    if (!/^\d{4}$/.test(pin)) return showAuthMsg('❌ Mã PIN phải gồm đúng 4 chữ số.');

    var pinHash = hashPin(uname, pin);
    var activeDb = getDb();
    if (!activeDb) {
      // Fallback check against local cache
      try {
        var cache = JSON.parse(localStorage.getItem(LS_USERS_CACHE) || '{}');
        var uLocal = cache[uname];
        if (!uLocal) return showAuthMsg('⚠️ Chưa tìm thấy tài khoản cục bộ. Vui lòng Đăng ký hoặc cập nhật databaseURL Firebase.');
        if (uLocal.pinHash !== pinHash) return showAuthMsg('❌ Mã PIN 4 số không đúng!');
        var sidL = genSessionId();
        uLocal.activeSessionId = sidL;
        localStorage.setItem(LS_USER, uname);
        localStorage.setItem(LS_SID, sidL);
        var mergedL = mergeProgress(readLocalProgress(), uLocal);
        applyProgressToLocal(mergedL);
        uLocal.xp = mergedL.xp; uLocal.streak = mergedL.streak;
        saveCachedProfile(uLocal);
        syncLegacyProfile(uLocal);
        window.FB_SESSION_LOCKED = false;
        updateHeaderAuthBtn();
        renderAuthModalBody();
      } catch (e) {}
      return;
    }

    var btn = document.getElementById('fb-login-submit');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Đang đăng nhập...'; }
    activeDb.ref('users/' + uname).once('value').then(function(snap) {
      var data = snap && snap.val ? snap.val() : null;
      if (!data) {
        showAuthMsg('❌ Không tìm thấy tên đăng nhập "' + uname + '".');
        if (btn) { btn.disabled = false; btn.textContent = '🔑 Đăng Nhập & Đồng Bộ'; }
        return;
      }
      if (data.pinHash && data.pinHash !== pinHash) {
        showAuthMsg('❌ Mã PIN 4 số không chính xác!');
        if (btn) { btn.disabled = false; btn.textContent = '🔑 Đăng Nhập & Đồng Bộ'; }
        return;
      }
      // Smart merge guest local progress -> cloud!
      var merged = mergeProgress(readLocalProgress(), data);
      var sid = genSessionId();
      var dev = detectDeviceLabel();
      var patch = {
        xp: merged.xp,
        streak: merged.streak,
        bestScores: merged.bestScores,
        badges: merged.badges,
        mistakeBank: merged.mistakeBank,
        activeSessionId: sid,
        lastDevice: dev,
        updatedAt: Date.now()
      };
      return activeDb.ref('users/' + uname).update(patch).then(function() {
        localStorage.setItem(LS_USER, uname);
        localStorage.setItem(LS_SID, sid);
        window.FB_SESSION_LOCKED = false;
        applyProgressToLocal(merged);
        var prof = {
          username: uname,
          displayName: data.displayName || uname,
          grade: String(data.grade || '6'),
          className: data.className || '',
          xp: merged.xp,
          streak: merged.streak,
          updatedAt: patch.updatedAt
        };
        saveCachedProfile(prof);
        syncLegacyProfile(prof);
        var lockModal = document.getElementById('fb-lock-modal');
        if (lockModal) lockModal.style.display = 'none';
        startRealtimeListeners(uname);
        updateHeaderAuthBtn();
        showAuthMsg('✅ Đăng nhập thành công! Dữ liệu đã đồng bộ 2 chiều.', true);
        if (btn) { btn.disabled = false; btn.textContent = '🔑 Đăng Nhập & Đồng Bộ'; }
        setTimeout(renderAuthModalBody, 250);
      });
    }).catch(function(err) {
      showAuthMsg('⚠️ Lỗi kết nối Firebase: ' + (err && err.message ? err.message : ''));
      if (btn) { btn.disabled = false; btn.textContent = '🔑 Đăng Nhập & Đồng Bộ'; }
    });
  };

  window.fbLogout = function() {
    stopRealtimeListeners();
    window.FB_SESSION_LOCKED = false;
    try {
      localStorage.removeItem(LS_USER);
      localStorage.removeItem(LS_SID);
      localStorage.removeItem(LS_PROFILE);
    } catch (e) {}
    var lockModal = document.getElementById('fb-lock-modal');
    if (lockModal) lockModal.style.display = 'none';
    updateHeaderAuthBtn();
    renderAuthModalBody();
  };

  window.fbReclaimSession = function() {
    var lockModal = document.getElementById('fb-lock-modal');
    if (lockModal) lockModal.style.display = 'none';
    window.openFbAuthModal('login');
    var uname = getCurUsername();
    setTimeout(function() {
      var uInp = document.getElementById('fb-login-user');
      if (uInp && uname) uInp.value = uname;
      var pInp = document.getElementById('fb-login-pin');
      if (pInp) pInp.focus();
    }, 80);
  };

  function syncLegacyProfile(prof) {
    try {
      var list = JSON.parse(localStorage.getItem('tath365_profiles') || '[]');
      var ex = list.find(function(x) { return x.name === prof.displayName; });
      if (ex) { ex.grade = prof.grade; ex.score = prof.xp || 0; }
      else { list.push({ name: prof.displayName, grade: prof.grade, score: prof.xp || 0 }); }
      localStorage.setItem('tath365_profiles', JSON.stringify(list));
      localStorage.setItem('tath365_cur_user', prof.displayName);
      localStorage.setItem('g' + (window.curGMasterGrade || '6') + '_student_name', prof.displayName);
      if (prof.className) localStorage.setItem('g' + (window.curGMasterGrade || '6') + '_student_class', prof.className);
    } catch (e) {}
  }

  // ==================== REAL-TIME LEADERBOARD (TOP 20) ====================
  function renderLbRows() {
    var tb = document.getElementById('fb-lb-tbody');
    if (!tb) return;
    var curU = getCurUsername();
    var filtered = lbRows.slice();
    if (lbFilter !== 'all') {
      filtered = filtered.filter(function(r) { return String(r.grade) === String(lbFilter); });
    }
    filtered.sort(function(a, b) { return Number(b.xp || 0) - Number(a.xp || 0); });
    var top20 = filtered.slice(0, 20);
    if (!top20.length) {
      tb.innerHTML = '<tr><td colspan="5" style="padding:18px;text-align:center;color:#64748b;font-weight:700;">Chưa có học sinh nào trong bảng lọc này. Hãy đăng nhập &amp; làm bài để lên Top 1!</td></tr>';
      return;
    }
    tb.innerHTML = top20.map(function(r, idx) {
      var rank = idx === 0 ? '🥇' : (idx === 1 ? '🥈' : (idx === 2 ? '🥉' : '#' + (idx + 1)));
      var isMe = curU && r.username === curU;
      var gLbl = String(r.grade) === '10' ? 'Vào 10' : ('Lớp ' + esc(r.grade || '6'));
      var cls = r.className ? (' • ' + esc(r.className)) : '';
      var rowBg = isMe ? 'background:#dcfce7;font-weight:900;' : (idx < 3 ? 'background:#fefce8;' : '');
      var rankBadgeHtml = (typeof window.ltaRenderRankPill === 'function') ? window.ltaRenderRankPill(r.xp || 0, true) : '';
      return '<tr style="' + rowBg + '">' +
        '<td style="text-align:center;font-weight:900;font-size:' + (idx < 3 ? '17px' : '13px') + ';">' + rank + '</td>' +
        '<td><div style="font-weight:800;color:' + (isMe ? '#15803d' : '#0f172a') + ';display:flex;flex-wrap:wrap;align-items:center;gap:2px;"><span>' + esc(r.displayName || r.username) + (isMe ? ' ⭐' : '') + '</span>' + rankBadgeHtml + '</div>' +
        '<div style="font-size:11px;color:#64748b;">@' + esc(r.username) + '</div></td>' +
        '<td style="text-align:center;font-size:12px;font-weight:700;">' + gLbl + cls + '</td>' +
        '<td style="text-align:center;font-size:12.5px;font-weight:800;color:#ea580c;">🔥 ' + Number(r.streak || 0) + '</td>' +
        '<td style="text-align:right;font-weight:900;color:#0284c7;">' + Number(r.xp || 0).toLocaleString('vi-VN') + ' XP</td>' +
      '</tr>';
    }).join('');
  }

  window.fbSetLbFilter = function(g) {
    lbFilter = String(g || 'all');
    document.querySelectorAll('.fb-lb-chip').forEach(function(b) {
      b.classList.toggle('is-active', b.getAttribute('data-g') === lbFilter);
    });
    renderLbRows();
  };

  function subscribeLeaderboard() {
    var statusEl = document.getElementById('fb-lb-status');
    var activeDb = getDb();
    if (!activeDb) {
      if (statusEl) {
        statusEl.innerHTML = '🟡 <b>Chờ hoàn thiện URL Realtime Database:</b> Hãy dán <code>databaseURL</code> đầy đủ trong <code>firebase_cloud_sync.js</code> (VD: <code>https://tienganhthcs365-default-rtdb.asia-southeast1.firebasedatabase.app</code>). Đang hiển thị dữ liệu cục bộ.';
      }
      var list = [];
      try {
        var cache = JSON.parse(localStorage.getItem(LS_USERS_CACHE) || '{}');
        Object.keys(cache).forEach(function(k) { list.push(cache[k]); });
      } catch (e) {}
      var p = getCachedProfile();
      var lp = readLocalProgress();
      if (p && !list.find(function(x) { return x.username === p.username; })) {
        list.push({ username: p.username, displayName: p.displayName, grade: p.grade, className: p.className, xp: lp.xp, streak: lp.streak });
      } else if (!list.length) {
        list.push({ username: 'guest', displayName: 'Em (Chưa đăng nhập)', grade: String(window.curGMasterGrade || '6'), className: '', xp: lp.xp, streak: lp.streak });
      }
      lbRows = list;
      renderLbRows();
      return;
    }

    if (statusEl) statusEl.innerHTML = '🟢 <b>Trực tiếp từ Firebase Realtime Database</b> • Top 20 điểm XP cao nhất';
    try { if (unsubLbRef) unsubLbRef.off(); } catch (e) {}
    try {
      unsubLbRef = activeDb.ref('users');
      unsubLbRef.on('value', function(snap) {
        var val = snap && snap.val ? snap.val() : {};
        var arr = [];
        Object.keys(val || {}).forEach(function(k) {
          var u = val[k];
          if (u && typeof u === 'object') {
            arr.push({
              username: u.username || k,
              displayName: u.displayName || k,
              grade: String(u.grade || '6'),
              className: u.className || '',
              xp: Number(u.xp || 0),
              streak: Number(u.streak || 0)
            });
          }
        });
        lbRows = arr;
        renderLbRows();
      });
    } catch (e) {}
  }

  window.openFbLeaderboardModal = function(filter) {
    ensureModals();
    var m = document.getElementById('fb-lb-modal');
    if (m) m.style.display = 'flex';
    if (filter) lbFilter = String(filter);
    document.querySelectorAll('.fb-lb-chip').forEach(function(b) {
      b.classList.toggle('is-active', b.getAttribute('data-g') === lbFilter);
    });
    subscribeLeaderboard();
  };

  window.closeFbLeaderboardModal = function() {
    var m = document.getElementById('fb-lb-modal');
    if (m) m.style.display = 'none';
    try { if (unsubLbRef) unsubLbRef.off(); unsubLbRef = null; } catch (e) {}
  };

  // ==================== HOOK awardThcsPoints & BEST SCORE / BADGE / MISTAKE ====================
  function installHooks() {
    if (typeof window.awardThcsPoints === 'function' && !window._fbWrappedAward) {
      var origAward = window.awardThcsPoints;
      window.awardThcsPoints = function(pts, reason) {
        if (window.FB_SESSION_LOCKED) {
          triggerSessionLock('');
          return;
        }
        var res = origAward.apply(this, arguments);
        pushProgressToCloud();
        return res;
      };
      window._fbWrappedAward = true;
    }
    if (typeof window._g6SaveBestScore === 'function' && !window._fbWrappedBest) {
      var origBest = window._g6SaveBestScore;
      window._g6SaveBestScore = function(nodeId, sc10) {
        var res = origBest.apply(this, arguments);
        pushProgressToCloud();
        return res;
      };
      window._fbWrappedBest = true;
    }
    if (typeof window._g6SaveBadge === 'function' && !window._fbWrappedBadge) {
      var origBadge = window._g6SaveBadge;
      window._g6SaveBadge = function(nodeId, label, sc10) {
        var res = origBadge.apply(this, arguments);
        pushProgressToCloud();
        return res;
      };
      window._fbWrappedBadge = true;
    }
    // Disable legacy Google Apps Script JSONP calls safely
    if (typeof window.syncCloudScore === 'function' && !window._fbWrappedLegacySync) {
      window.syncCloudScore = function() {
        return pushProgressToCloud();
      };
      window._fbWrappedLegacySync = true;
    }
  }

  // ==================== UI: STYLES, HEADER BUTTONS, MODALS ====================
  function injectStyles() {
    if (document.getElementById('fb-cloud-css')) return;
    var st = document.createElement('style');
    st.id = 'fb-cloud-css';
    st.textContent = [
      '.fb-modal-bg { display:none; position:fixed; inset:0; background:rgba(15,23,42,0.7); z-index:100070; align-items:center; justify-content:center; padding:12px; backdrop-filter:blur(3px); }',
      '.fb-modal-card { background:#fff; color:#0f172a; border-radius:20px; width:100%; max-width:520px; max-height:92vh; overflow-y:auto; padding:18px; border:3px solid #0ea5e9; box-shadow:0 20px 50px rgba(0,0,0,0.3); font-family:"Be Vietnam Pro","Nunito",sans-serif; }',
      'body.edtech-dark .fb-modal-card { background:#1e293b; color:#f1f5f9; border-color:#38bdf8; }',
      '.fb-tab-row { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin:10px 0 12px; }',
      '.fb-tab-btn { padding:9px; border-radius:11px; border:2px solid #cbd5e1; border-bottom:4px solid #94a3b8; background:#f8fafc; color:#334155; font-weight:800; font-size:13.5px; cursor:pointer; }',
      '.fb-tab-btn.is-active { background:linear-gradient(180deg,#38bdf8,#0284c7); color:#fff; border-color:#0284c7; border-bottom-color:#0369a1; }',
      '.fb-inp { width:100%; box-sizing:border-box; padding:9px 11px; border:2px solid #cbd5e1; border-radius:10px; font-size:14px; font-weight:700; margin:4px 0 9px; font-family:inherit; background:#fff; color:#0f172a; }',
      'body.edtech-dark .fb-inp { background:#0f172a; color:#f1f5f9; border-color:#475569; }',
      '.fb-lbl { font-size:12.5px; font-weight:800; color:#334155; display:block; }',
      'body.edtech-dark .fb-lbl { color:#cbd5e1; }',
      '.fb-btn-main { width:100%; padding:11px 14px; border:none; border-radius:12px; font-weight:900; font-size:14.5px; cursor:pointer; color:#fff; background:linear-gradient(180deg,#22c55e,#16a34a); border-bottom:4px solid #15803d; min-height:44px; }',
      '.fb-btn-main.is-blue { background:linear-gradient(180deg,#38bdf8,#0284c7); border-bottom-color:#0369a1; }',
      '.fb-btn-main.is-red { background:linear-gradient(180deg,#f87171,#dc2626); border-bottom-color:#991b1b; }',
      '.fb-lb-chips { display:flex; flex-wrap:wrap; gap:5px; margin:8px 0 10px; }',
      '.fb-lb-chip { padding:6px 10px; border-radius:99px; border:2px solid #cbd5e1; background:#fff; color:#334155; font-weight:800; font-size:12px; cursor:pointer; min-height:34px; }',
      '.fb-lb-chip.is-active { background:#0ea5e9; color:#fff; border-color:#0284c7; }',
      '.fb-lb-tbl { width:100%; border-collapse:collapse; font-size:13px; }',
      '.fb-lb-tbl th { background:#fef08a; color:#713f12; padding:8px 6px; font-weight:900; border-bottom:2px solid #eab308; position:sticky; top:0; }',
      '.fb-lb-tbl td { padding:8px 6px; border-bottom:1px solid #e2e8f0; }',
      'body.edtech-dark .fb-lb-tbl td { border-bottom-color:#334155; color:#f1f5f9; }',
      'body.edtech-dark .fb-lb-tbl tr[style*="fefce8"] { background:rgba(234,179,8,0.18) !important; }',
      'body.edtech-dark .fb-lb-tbl tr[style*="dcfce7"] { background:rgba(34,197,94,0.22) !important; }',
      '#fb-auth-btn { background:linear-gradient(135deg,#2563eb 0%,#1d4ed8 100%); color:#fff; border-color:#3b82f6; border-bottom:4px solid #1e3a8a; font-family:"Plus Jakarta Sans",sans-serif; text-shadow:none; box-shadow:0 3px 10px rgba(29,78,216,0.26); }',
      '#fb-auth-btn.is-locked { background:linear-gradient(180deg,#f87171,#dc2626); border-color:#991b1b; }',
      '#fb-lb-btn { background:linear-gradient(135deg,#f59e0b 0%,#d97706 100%); color:#ffffff; border-color:#fbbf24; border-bottom:4px solid #b45309; font-family:"Plus Jakarta Sans",sans-serif; text-shadow:none; box-shadow:0 3px 10px rgba(217,119,6,0.26); }',
      '@media (max-width:560px) { #edtech-sticky-hdr .et-hdr-right { gap:3px !important; } #edtech-sticky-hdr .et-pill { padding:4px 6px !important; font-size:11px !important; min-height:36px !important; } .et-logo-badge { width:30px !important; height:30px !important; font-size:16px !important; } }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function renderAuthModalBody() {
    var body = document.getElementById('fb-auth-body');
    if (!body) return;
    var curUser = getCurUsername();
    var prof = getCachedProfile();
    var cfgWarn = window.FB_CONFIG_NEEDS_URL
      ? '<div style="background:#fef3c7;border:1.5px solid #f59e0b;color:#92400e;border-radius:10px;padding:8px 10px;font-size:11.5px;font-weight:700;margin-bottom:10px;">⚠️ <b>Lưu ý cấu hình:</b> <code>databaseURL</code> hiện đang thiếu subdomain dự án (<code>https://firebasedatabase.app</code>). Vui lòng mở <code>firebase_cloud_sync.js</code> và dán URL RTDB đầy đủ từ Firebase Console để kích hoạt đồng bộ đám mây thật.</div>'
      : '';

    if (curUser && prof && !window._fbAuthForceTab) {
      var lp = readLocalProgress();
      var gLbl = String(prof.grade) === '10' ? 'Ôn Thi Vào 10' : ('Lớp ' + esc(prof.grade || '6'));
      body.innerHTML = cfgWarn +
        '<div style="background:#f0f9ff;border:2px solid #7dd3fc;border-radius:14px;padding:12px;margin-bottom:12px;">' +
          '<div style="font-size:16px;font-weight:900;color:#0369a1;display:flex;flex-wrap:wrap;align-items:center;gap:4px;"><span>👤 ' + esc(prof.displayName || curUser) + '</span>' + (typeof window.ltaRenderRankPill === 'function' ? window.ltaRenderRankPill(lp.xp, false) : '') + '</div>' +
          '<div style="font-size:12.5px;font-weight:700;color:#475569;margin:3px 0;">@' + esc(curUser) + ' • ' + gLbl + (prof.className ? (' • ' + esc(prof.className)) : '') + '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;font-size:13px;font-weight:800;">' +
            '<span style="background:#fef3c7;color:#92400e;padding:4px 10px;border-radius:99px;">⭐ ' + lp.xp + ' XP</span>' +
            '<span style="background:#fee2e2;color:#b91c1c;padding:4px 10px;border-radius:99px;">🔥 Chuỗi ' + lp.streak + ' ngày</span>' +
            '<span style="background:#dcfce7;color:#15803d;padding:4px 10px;border-radius:99px;">' + (window.FB_SESSION_LOCKED ? '🔒 Phiên đã tạm khóa' : (window.FB_CONNECTED ? '🟢 Đang đồng bộ mây' : '🟡 Chế độ cục bộ')) + '</span>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:8px;">' +
          '<button type="button" class="fb-btn-main is-blue" onclick="window.fbSyncNow().then(function(){ document.getElementById(\'fb-auth-msg\').textContent=\'✅ Đã đồng bộ dữ liệu!\'; document.getElementById(\'fb-auth-msg\').style.color=\'#15803d\'; });">🔄 Đồng Bộ Lên Đám Mây Ngay</button>' +
          '<button type="button" class="fb-btn-main is-red" onclick="window.fbLogout()">🚪 Đăng Xuất</button>' +
        '</div>' +
        '<div id="fb-auth-msg" style="min-height:20px;font-size:12.5px;font-weight:800;margin-top:8px;text-align:center;"></div>';
      return;
    }

    var tab = window._fbAuthTab || 'login';
    var tabs = '<div class="fb-tab-row">' +
      '<button type="button" id="fb-tab-login" class="fb-tab-btn ' + (tab === 'login' ? 'is-active' : '') + '" onclick="window._fbAuthTab=\'login\';window._fbAuthForceTab=true;window.fbRenderAuthBody();">🔑 Đăng Nhập</button>' +
      '<button type="button" id="fb-tab-reg" class="fb-tab-btn ' + (tab === 'reg' ? 'is-active' : '') + '" onclick="window._fbAuthTab=\'reg\';window._fbAuthForceTab=true;window.fbRenderAuthBody();">✨ Đăng Ký Mới</button>' +
    '</div>';

    if (tab === 'login') {
      body.innerHTML = cfgWarn + tabs +
        '<label class="fb-lbl">Tên đăng nhập (không dấu, viết liền):</label>' +
        '<input id="fb-login-user" class="fb-inp" placeholder="VD: minhkhoi6a1" autocomplete="username" />' +
        '<label class="fb-lbl">Mã PIN 4 số bảo mật:</label>' +
        '<input id="fb-login-pin" class="fb-inp" type="password" inputmode="numeric" maxlength="4" placeholder="••••" />' +
        '<div id="fb-auth-msg" style="min-height:20px;font-size:12.5px;font-weight:800;margin-bottom:6px;"></div>' +
        '<button type="button" id="fb-login-submit" class="fb-btn-main is-blue" onclick="window.fbAuthLogin()">🔑 Đăng Nhập &amp; Đồng Bộ</button>' +
        '<div style="font-size:11.5px;color:#64748b;margin-top:8px;text-align:center;">💡 Điểm học thử trên máy sẽ tự động gộp lên tài khoản khi đăng nhập!</div>';
    } else {
      body.innerHTML = cfgWarn + tabs +
        '<label class="fb-lbl">Tên đăng nhập (không dấu, viết liền):</label>' +
        '<input id="fb-reg-user" class="fb-inp" placeholder="VD: minhkhoi6a1" autocomplete="username" />' +
        '<label class="fb-lbl">Họ và tên hiển thị:</label>' +
        '<input id="fb-reg-name" class="fb-inp" placeholder="VD: Nguyễn Minh Khôi" />' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
          '<div><label class="fb-lbl">Khối lớp:</label>' +
            '<select id="fb-reg-grade" class="fb-inp">' +
              '<option value="6">Lớp 6</option><option value="7">Lớp 7</option><option value="8">Lớp 8</option><option value="9">Lớp 9</option><option value="10">Ôn Thi Vào 10</option><option value="thpt10">Lớp 10 (THPT)</option><option value="thpt11">Lớp 11 (THPT)</option><option value="thpt12">Lớp 12 (THPT)</option><option value="daihoc">Luyện Thi Tốt Nghiệp THPT</option><option value="ielts">IELTS</option><option value="sat">Digital SAT</option><option value="vstep">VSTEP</option><option value="toeic">TOEIC</option>' +
            '</select></div>' +
          '<div><label class="fb-lbl">Lớp (VD: 6A1):</label>' +
            '<input id="fb-reg-class" class="fb-inp" placeholder="VD: 6A1" /></div>' +
        '</div>' +
        '<label class="fb-lbl">Mã PIN 4 số bảo mật:</label>' +
        '<input id="fb-reg-pin" class="fb-inp" type="password" inputmode="numeric" maxlength="4" placeholder="Nhập 4 chữ số" />' +
        '<div id="fb-auth-msg" style="min-height:20px;font-size:12.5px;font-weight:800;margin-bottom:6px;"></div>' +
        '<button type="button" id="fb-reg-submit" class="fb-btn-main" onclick="window.fbAuthRegister()">✨ Đăng Ký &amp; Đồng Bộ Đám Mây</button>';
    }
  }
  window.fbRenderAuthBody = renderAuthModalBody;

  window.openFbAuthModal = function(tab) {
    ensureModals();
    window._fbAuthForceTab = !!tab;
    if (tab) window._fbAuthTab = tab;
    renderAuthModalBody();
    var m = document.getElementById('fb-auth-modal');
    if (m) m.style.display = 'flex';
  };
  window.closeFbAuthModal = function() {
    window._fbAuthForceTab = false;
    var m = document.getElementById('fb-auth-modal');
    if (m) m.style.display = 'none';
  };

  function ensureModals() {
    injectStyles();
    if (!document.getElementById('fb-auth-modal')) {
      var am = document.createElement('div');
      am.id = 'fb-auth-modal';
      am.className = 'fb-modal-bg';
      am.innerHTML = '<div class="fb-modal-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #e2e8f0;padding-bottom:8px;margin-bottom:10px;">' +
          '<b style="font-size:16px;color:#0369a1;">☁️ Tài Khoản &amp; Đồng Bộ Đám Mây</b>' +
          '<button type="button" onclick="window.closeFbAuthModal()" style="border:none;background:#e2e8f0;color:#334155;width:32px;height:32px;border-radius:50%;font-weight:900;cursor:pointer;">✕</button>' +
        '</div>' +
        '<div id="fb-auth-body"></div>' +
      '</div>';
      document.body.appendChild(am);
    }

    if (!document.getElementById('fb-lb-modal')) {
      var lm = document.createElement('div');
      lm.id = 'fb-lb-modal';
      lm.className = 'fb-modal-bg';
      lm.innerHTML = '<div class="fb-modal-card" style="max-width:640px;border-color:#eab308;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #fde047;padding-bottom:8px;">' +
          '<b style="font-size:16px;color:#a16207;">🏆 Bảng Vàng Đua Top Toàn Trường (Top 20)</b>' +
          '<button type="button" onclick="window.closeFbLeaderboardModal()" style="border:none;background:#e2e8f0;color:#334155;width:32px;height:32px;border-radius:50%;font-weight:900;cursor:pointer;">✕</button>' +
        '</div>' +
        '<div id="fb-lb-status" style="font-size:12px;color:#475569;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:7px 9px;margin-top:8px;">⏳ Đang tải bảng xếp hạng...</div>' +
        '<div class="fb-lb-chips">' +
          '<button type="button" class="fb-lb-chip is-active" data-g="all" onclick="window.fbSetLbFilter(\'all\')">🌟 Toàn trường</button>' +
          '<button type="button" class="fb-lb-chip" data-g="6" onclick="window.fbSetLbFilter(\'6\')">📘 Lớp 6</button>' +
          '<button type="button" class="fb-lb-chip" data-g="7" onclick="window.fbSetLbFilter(\'7\')">📗 Lớp 7</button>' +
          '<button type="button" class="fb-lb-chip" data-g="8" onclick="window.fbSetLbFilter(\'8\')">📙 Lớp 8</button>' +
          '<button type="button" class="fb-lb-chip" data-g="9" onclick="window.fbSetLbFilter(\'9\')">📕 Lớp 9</button>' +
          '<button type="button" class="fb-lb-chip" data-g="10" onclick="window.fbSetLbFilter(\'10\')">🎓 Vào 10</button>' +
          '<button type="button" class="fb-lb-chip" data-g="thpt10" onclick="window.fbSetLbFilter(\'thpt10\')">🏛️ Lớp 10</button>' +
          '<button type="button" class="fb-lb-chip" data-g="thpt11" onclick="window.fbSetLbFilter(\'thpt11\')">🚀 Lớp 11</button>' +
          '<button type="button" class="fb-lb-chip" data-g="thpt12" onclick="window.fbSetLbFilter(\'thpt12\')">👑 Lớp 12</button>' +
          '<button type="button" class="fb-lb-chip" data-g="daihoc" onclick="window.fbSetLbFilter(\'daihoc\')">🎯 TN THPT</button>' +
          '<button type="button" class="fb-lb-chip" data-g="ielts" onclick="window.fbSetLbFilter(\'ielts\')">🌍 IELTS</button>' +
          '<button type="button" class="fb-lb-chip" data-g="sat" onclick="window.fbSetLbFilter(\'sat\')">📝 SAT</button>' +
          '<button type="button" class="fb-lb-chip" data-g="vstep" onclick="window.fbSetLbFilter(\'vstep\')">🎓 VSTEP</button>' +
          '<button type="button" class="fb-lb-chip" data-g="toeic" onclick="window.fbSetLbFilter(\'toeic\')">💼 TOEIC</button>' +
        '</div>' +
        '<div style="max-height:52vh;overflow-y:auto;border:1.5px solid #fde047;border-radius:12px;">' +
          '<table class="fb-lb-tbl"><thead><tr><th>Hạng</th><th style="text-align:left;">Học sinh</th><th>Lớp</th><th>Chuỗi</th><th style="text-align:right;">Điểm XP</th></tr></thead><tbody id="fb-lb-tbody"></tbody></table>' +
        '</div>' +
      '</div>';
      document.body.appendChild(lm);
    }

    if (!document.getElementById('fb-lock-modal')) {
      var km = document.createElement('div');
      km.id = 'fb-lock-modal';
      km.className = 'fb-modal-bg';
      km.style.zIndex = '100095';
      km.innerHTML = '<div class="fb-modal-card" style="max-width:440px;border-color:#dc2626;text-align:center;">' +
        '<div style="font-size:44px;margin-bottom:6px;">🔒</div>' +
        '<h3 style="margin:0 0 8px;color:#b91c1c;font-size:17px;">Phiên Học Đã Tạm Khóa</h3>' +
        '<p id="fb-lock-msg" style="font-size:13.5px;line-height:1.5;font-weight:700;margin:0 0 6px;">⚠️ Tài khoản của em vừa được đăng nhập trên một thiết bị khác! Phiên làm việc trên máy này đã tạm khóa để chống gian lận điểm.</p>' +
        '<div id="fb-lock-dev-note" style="font-size:12px;color:#64748b;font-weight:700;margin-bottom:12px;"></div>' +
        '<div style="display:flex;flex-direction:column;gap:8px;">' +
          '<button type="button" class="fb-btn-main is-blue" onclick="window.fbReclaimSession()">🔑 Đăng Nhập Lại Trên Máy Này</button>' +
          '<button type="button" class="fb-btn-main is-red" onclick="window.fbLogout()">🚪 Đăng Xuất (Chuyển Về Học Thử)</button>' +
        '</div>' +
      '</div>';
      document.body.appendChild(km);
    }
  }

  function updateHeaderAuthBtn() {
    var btn = document.getElementById('fb-auth-btn');
    if (!btn) return;
    var uname = getCurUsername();
    var prof = getCachedProfile();
    if (window.FB_SESSION_LOCKED) {
      btn.classList.add('is-locked');
      btn.innerHTML = '🔒 <span class="et-hide-sm">Đã Khóa</span>';
      return;
    }
    btn.classList.remove('is-locked');
    if (uname && prof) {
      var shortName = (prof.displayName || uname).split(/\s+/).slice(-2).join(' ');
      btn.innerHTML = '👤 <span class="et-hide-sm">' + esc(shortName) + '</span>';
      btn.title = 'Tài khoản: ' + (prof.displayName || uname) + ' (@' + uname + ')';
    } else {
      btn.innerHTML = '👤 <span class="et-hide-sm">Đăng Nhập</span>';
      btn.title = 'Đăng nhập / Đăng ký để đồng bộ điểm qua Firebase';
    }
  }

  function mountHeaderButtons() {
    var right = document.querySelector('#edtech-sticky-hdr .et-hdr-right');
    if (!right) return false;
    injectStyles();
    if (!document.getElementById('fb-lb-btn')) {
      var lbBtn = document.createElement('button');
      lbBtn.type = 'button';
      lbBtn.id = 'fb-lb-btn';
      lbBtn.className = 'et-pill et-btn-3d';
      lbBtn.title = 'Bảng Vàng Đua Top Toàn Trường';
      lbBtn.innerHTML = '🏆 <span class="et-hide-sm">Bảng Vàng</span>';
      lbBtn.onclick = function() { window.openFbLeaderboardModal('all'); };
      right.insertBefore(lbBtn, document.getElementById('edtech-tc-hdr-btn') || null);
    }
    if (!document.getElementById('fb-auth-btn')) {
      var authBtn = document.createElement('button');
      authBtn.type = 'button';
      authBtn.id = 'fb-auth-btn';
      authBtn.className = 'et-pill et-btn-3d';
      authBtn.onclick = function() { window.openFbAuthModal(); };
      right.insertBefore(authBtn, document.getElementById('edtech-theme-btn') || null);
    }
    updateHeaderAuthBtn();
    ensureModals();
    return true;
  }

  function boot() {
    initFirebase();
    installHooks();
    ensureModals();
    if (!mountHeaderButtons()) {
      var tries = 0;
      var tmr = setInterval(function() {
        tries++;
        installHooks();
        if (mountHeaderButtons() || tries > 20) clearInterval(tmr);
      }, 200);
    }
    // Redirect legacy "Xem Top 3" / "#bdg" leaderboard clicks to our live modal
    document.addEventListener('click', function(ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest('a[href$="#bdg"], a#nav-bdg') : null;
      if (a) {
        ev.preventDefault();
        window.openFbLeaderboardModal('all');
      }
    });
    // Auto-resume real-time sync if user was logged in
    var curUser = getCurUsername();
    if (curUser) {
      startRealtimeListeners(curUser);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(installHooks, 800);
  setTimeout(mountHeaderButtons, 900);
})();
