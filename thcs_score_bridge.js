(function() {
  window.awardThcsPoints = function(pts, reason) {
    if (!pts || pts <= 0) return;
    try {
      var curPts = parseInt(localStorage.getItem('thcs_points') || localStorage.getItem('total_points') || '0', 10) || 0;
      var newPts = curPts + pts;
      localStorage.setItem('thcs_points', String(newPts));
      localStorage.setItem('total_points', String(newPts));
      var toast = document.getElementById('thcs-pts-toast');
      if (!toast) {
        toast = document.createElement('div');
        toast.id = 'thcs-pts-toast';
        toast.style.cssText = 'position:fixed;bottom:18px;right:18px;background:#15803d;color:#fff;padding:10px 16px;border-radius:12px;font-weight:800;font-size:13.5px;box-shadow:0 4px 14px rgba(0,0,0,0.25);z-index:9999;';
        document.body.appendChild(toast);
      }
      toast.textContent = '🎉 +' + pts + ' điểm Đua Top (' + (reason || 'Luyện tập') + ') • Tổng: ' + newPts + 'đ';
      toast.style.display = 'block';
      clearTimeout(window._toastTmr);
      window._toastTmr = setTimeout(function() { toast.style.display = 'none'; }, 3500);
    } catch (e) {}
  };

  document.addEventListener('click', function(e) {
    var btn = e.target && e.target.closest('button');
    if (!btn) return;
    var bid = btn.id || '';
    if (bid === 'btn-check-grammar' || bid === 'btn-submit-stress' || bid === 'btn-grade-listen' || bid === 'btn-grade-v10') {
      if (btn.dataset.scored === '1') return;
      setTimeout(function() {
        var resEl = document.getElementById('grammar-score-res') || document.getElementById('stress-quiz-res') || document.getElementById('l-score') || document.getElementById('v10-score');
        if (!resEl) return;
        var m = resEl.textContent.match(/Đúng\s+(\d+)\s*\//);
        if (m && parseInt(m[1], 10) > 0) {
          var rightCount = parseInt(m[1], 10);
          btn.dataset.scored = '1';
          window.awardThcsPoints(rightCount * 5, 'Đúng ' + rightCount + ' câu');
        }
      }, 120);
    }
  });
})();
