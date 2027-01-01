(function() {
  var DAILY_BANK = [
    { cat: "Ngữ âm", q: "Chọn từ có đuôi -ed phát âm khác: A. watched  B. played  C. stopped  D. washed", opts: ["A. watched", "B. played", "C. stopped", "D. washed"], ans: 1 },
    { cat: "Từ vựng", q: "Each of us can lend a hand to ______ the natural environment.", opts: ["A. destroy", "B. pollute", "C. preserve", "D. damage"], ans: 2 },
    { cat: "Ngữ pháp", q: "I don't mind ______ music in the park on weekend mornings.", opts: ["A. play", "B. to play", "C. playing", "D. played"], ans: 2 },
    { cat: "Biển báo 2026", q: "What does 'PLEASE KEEP OFF THE GRASS' mean?", opts: ["A. Do not walk on the grass", "B. Water the grass daily", "C. Cut the grass here", "D. Walk freely on grass"], ans: 0 },
    { cat: "Giao tiếp", q: "Lan: 'Thank you so much for helping me!' — Minh: '______'", opts: ["A. You're welcome!", "B. No, I don't.", "C. Yes, please.", "D. Never mind me."], ans: 0 },
    { cat: "Ngữ âm", q: "Chọn từ có trọng âm khác: A. heritage  B. artisan  C. pottery  D. preserve", opts: ["A. heritage", "B. artisan", "C. pottery", "D. preserve"], ans: 3 },
    { cat: "Từ vựng", q: "The road is narrow, so ______ often occur at rush hour.", opts: ["A. traffic jams", "B. traffic lights", "C. traffic laws", "D. traffic safety"], ans: 0 },
    { cat: "Ngữ pháp", q: "Unless you ______ hard, you won't pass the entrance exam.", opts: ["A. don't study", "B. study", "C. will study", "D. studied"], ans: 1 },
    { cat: "Biển báo 2026", q: "The notice 'LIFT OUT OF ORDER' means:", opts: ["A. The elevator is broken", "B. Use the lift quickly", "C. Free lift tickets", "D. Order food inside"], ans: 0 },
    { cat: "Ngữ pháp", q: "He passed the exam with flying colors, ______ made his parents proud.", opts: ["A. that", "B. who", "C. which", "D. whom"], ans: 2 }
  ];

  function getTodayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  function getToday5() {
    var d = new Date();
    var seed = d.getFullYear() * 31 + (d.getMonth() + 1) * 7 + d.getDate();
    var res = [];
    for (var i = 0; i < 5; i++) {
      res.push(DAILY_BANK[(seed + i * 2) % DAILY_BANK.length]);
    }
    return res;
  }

  function getTotalPts() {
    var pts = 0;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && /pts|score|point|thcs/i.test(k)) {
          var v = parseInt(localStorage.getItem(k), 10);
          if (!isNaN(v) && v > pts && v < 100000) pts = v;
        }
      }
      var bonus = parseInt(localStorage.getItem('thcs_daily_bonus_pts') || '0', 10);
      pts += bonus;
    } catch (e) {}
    return pts;
  }

  function getRankInfo(pts) {
    if (pts >= 500) return { rank: "👑 Quán Quân Tiếng Anh THCS", next: "Đỉnh cao tối đa!" };
    if (pts >= 200) return { rank: "🎯 Cao Thủ Luyện Thi Vào 10", next: "Còn " + (500 - pts) + "đ lên Quán Quân" };
    if (pts >= 50) return { rank: "⚡ Chiến Binh Ngữ Pháp", next: "Còn " + (200 - pts) + "đ lên Cao Thủ" };
    return { rank: "🌱 Tân Binh Tiếng Anh THCS", next: "Còn " + (50 - pts) + "đ lên Chiến Binh" };
  }

  var dailyChoices = {}, todayQs = getToday5();

  window.pickDailyOpt = function(qi, oi) {
    dailyChoices[qi] = oi;
    todayQs[qi].opts.forEach(function(_, k) {
      var b = document.getElementById('dl-' + qi + '-' + k);
      if (b) { b.style.background = (k === oi) ? '#dbeafe' : '#fff'; b.style.borderColor = (k === oi) ? '#2563eb' : '#cbd5e1'; }
    });
  };

  window.gradeDailyChallenge = function() {
    var r = 0;
    todayQs.forEach(function(q, qi) {
      q.opts.forEach(function(_, k) {
        var b = document.getElementById('dl-' + qi + '-' + k);
        if (!b) return;
        if (k === q.ans) { b.style.background = '#dcfce7'; b.style.borderColor = '#16a34a'; b.style.color = '#14532d'; }
        else if (dailyChoices[qi] === k) { b.style.background = '#fee2e2'; b.style.borderColor = '#dc2626'; b.style.color = '#7f1d1d'; }
      });
      if (dailyChoices[qi] === q.ans) r++;
    });
    var resEl = document.getElementById('daily-res-msg');
    var tKey = getTodayKey();
    var already = (localStorage.getItem('thcs_daily_done') === tKey);
    if (r >= 3 && !already) {
      localStorage.setItem('thcs_daily_done', tKey);
      var streak = parseInt(localStorage.getItem('thcs_streak_days') || '0', 10) + 1;
      localStorage.setItem('thcs_streak_days', String(streak));
      var curB = parseInt(localStorage.getItem('thcs_daily_bonus_pts') || '0', 10) + 50;
      localStorage.setItem('thcs_daily_bonus_pts', String(curB));
      if (typeof window.awardThcsPoints === 'function') window.awardThcsPoints(50, 'Thử thách 5 phút mỗi ngày');
      resEl.style.color = '#15803d';
      resEl.textContent = '🎉 Đúng ' + r + '/5 câu! Nhận +50 điểm Đua Top • Chuỗi học: ' + streak + ' ngày liên tiếp!';
      renderRankHeader();
    } else if (already) {
      resEl.style.color = '#0369a1';
      resEl.textContent = '✅ Đúng ' + r + '/5 câu! Em đã nhận thưởng +50đ hôm nay rồi, quay lại vào ngày mai nhé!';
    } else {
      resEl.style.color = '#dc2626';
      resEl.textContent = '💪 Đúng ' + r + '/5 câu (Cần đúng từ 3/5 câu để nhận +50đ). Thử lại nhé!';
    }
  };

  function renderRankHeader() {
    var box = document.getElementById('rank-badge-strip');
    if (!box) return;
    var pts = getTotalPts();
    var info = getRankInfo(pts);
    var streak = parseInt(localStorage.getItem('thcs_streak_days') || '0', 10);
    var b1 = pts >= 10 ? 'opacity:1;' : 'opacity:0.4;';
    var b2 = pts >= 50 ? 'opacity:1;' : 'opacity:0.4;';
    var b3 = streak >= 1 ? 'opacity:1;' : 'opacity:0.4;';
    var b4 = pts >= 200 ? 'opacity:1;' : 'opacity:0.4;';
    box.innerHTML = '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
      '<div><span style="font-weight:800;color:#7e22ce;font-size:14.5px;">' + info.rank + '</span> <span style="font-size:12.5px;color:#64748b;">(' + pts + 'đ • ' + info.next + ')</span></div>' +
      '<div style="display:flex;gap:5px;flex-wrap:wrap;font-size:12px;font-weight:700;">' +
        '<span style="background:#fef3c7;color:#92400e;padding:3px 8px;border-radius:99px;' + b1 + '">🏅 Khởi Đầu</span>' +
        '<span style="background:#dcfce7;color:#166534;padding:3px 8px;border-radius:99px;' + b2 + '">⚡ Chiến Binh</span>' +
        '<span style="background:#fee2e2;color:#991b1b;padding:3px 8px;border-radius:99px;' + b3 + '">🔥 Chuỗi ' + streak + ' Ngày</span>' +
        '<span style="background:#e0f2fe;color:#075985;padding:3px 8px;border-radius:99px;' + b4 + '">👑 Cao Thủ 10</span>' +
      '</div></div>';
  }

  function mountWidget() {
    var anchor = document.getElementById('prof-bar') || document.querySelector('header') || document.body.firstChild;
    if (!anchor || document.getElementById('daily-gamify-card')) return;
    var host = document.createElement('div');
    host.id = 'daily-gamify-card';
    host.style.cssText = 'max-width:980px;margin:10px auto;padding:0 12px;';
    var qHtml = todayQs.map(function(q, qi) {
      return '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:9px 11px;margin-bottom:7px;">' +
        '<div style="font-size:13.5px;font-weight:700;margin-bottom:5px;"><span style="background:#fae8ff;color:#86198f;padding:2px 7px;border-radius:6px;font-size:11.5px;margin-right:5px;">' + q.cat + '</span>' + (qi + 1) + '. ' + q.q + '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:5px;">' + q.opts.map(function(o, oi) {
          return '<button type="button" id="dl-' + qi + '-' + oi + '" onclick="pickDailyOpt(' + qi + ',' + oi + ')" style="border:1.5px solid #cbd5e1;background:#fff;padding:5px 10px;border-radius:7px;font-size:12.5px;font-weight:700;cursor:pointer;">' + o + '</button>';
        }).join('') + '</div></div>';
    }).join('');

    host.innerHTML = '<div style="background:#fff;border-radius:14px;padding:12px 14px;border:1.5px solid #e9d5ff;box-shadow:0 2px 8px rgba(0,0,0,0.04);">' +
      '<div id="rank-badge-strip" style="padding-bottom:8px;margin-bottom:8px;border-bottom:1px dashed #cbd5e1;"></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">' +
        '<strong style="color:#9a3412;font-size:14.5px;">🔥 Thử Thách 5 Phút Hôm Nay (Hoàn thành nhận ngay +50 điểm Đua Top)</strong>' +
        '<button type="button" id="btn-toggle-daily" onclick="var b=document.getElementById(\'daily-q-body\');b.style.display=(b.style.display===\'none\'?\'block\':\'none\');" style="background:#ea580c;color:#fff;border:none;padding:6px 12px;border-radius:8px;font-size:12.5px;font-weight:800;cursor:pointer;">⚡ Làm Thử Thách Ngay</button>' +
      '</div>' +
      '<div id="daily-q-body" style="display:none;margin-top:10px;">' + qHtml +
        '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:6px;">' +
          '<button type="button" id="btn-grade-daily" onclick="gradeDailyChallenge()" style="background:#16a34a;color:#fff;border:none;padding:8px 16px;border-radius:8px;font-weight:800;font-size:13px;cursor:pointer;">✅ Nộp Thử Thách (+50đ)</button>' +
          '<span id="daily-res-msg" style="font-size:13px;font-weight:800;"></span>' +
        '</div></div></div>';

    anchor.parentNode.insertBefore(host, anchor.nextSibling);
    renderRankHeader();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountWidget);
  else mountWidget();
})();
