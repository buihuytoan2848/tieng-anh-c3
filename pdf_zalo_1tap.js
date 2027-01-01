/* ==========================================================================
   PDF_ZALO_1TAP.JS — 1-Tap Direct PDF Download & Zalo Image Share Engine
   Powered by html2canvas (scale 2x) + jsPDF (multi-page A4) + Web Share API
   Works smoothly on iOS Safari, Android Chrome, and Desktop (ZERO window.print!)
   ========================================================================== */
(function () {
  if (window.PdfZalo1Tap) return;

  var H2C_URLS = [
    "https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"
  ];
  var JSPDF_URLS = [
    "https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"
  ];

  function loadScriptOnce(urls, checkFn) {
    if (checkFn()) return Promise.resolve(true);
    return new Promise(function (resolve, reject) {
      var idx = 0;
      function tryNext() {
        if (checkFn()) return resolve(true);
        if (idx >= urls.length) return reject(new Error("Không tải được thư viện tạo PDF. Vui lòng kiểm tra mạng!"));
        var s = document.createElement("script");
        s.src = urls[idx++];
        s.async = true;
        s.onload = function () {
          if (checkFn()) resolve(true);
          else tryNext();
        };
        s.onerror = function () { tryNext(); };
        document.head.appendChild(s);
      }
      tryNext();
    });
  }

  function ensureLibs(needPdf) {
    var tasks = [
      loadScriptOnce(H2C_URLS, function () { return typeof window.html2canvas === "function"; })
    ];
    if (needPdf) {
      tasks.push(
        loadScriptOnce(JSPDF_URLS, function () {
          return !!(window.jspdf && typeof window.jspdf.jsPDF === "function") || typeof window.jsPDF === "function";
        })
      );
    }
    return Promise.all(tasks);
  }

  function slugName(raw) {
    var s = String(raw || "Hoc_Sinh").trim();
    if (!s) s = "Hoc_Sinh";
    try {
      s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    } catch (e) {}
    s = s.replace(/[đĐ]/g, function (ch) { return ch === "đ" ? "d" : "D"; });
    s = s.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_+|_+$/g, "");
    return s.slice(0, 42) || "Hoc_Sinh";
  }

  function showToast(msg, isErr) {
    var t = document.getElementById("pz1t-toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "pz1t-toast";
      t.style.cssText =
        "position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:200000;" +
        "padding:10px 18px;border-radius:999px;font-family:'Be Vietnam Pro','Nunito',sans-serif;" +
        "font-weight:800;font-size:13.5px;color:#fff;box-shadow:0 8px 24px rgba(15,23,42,0.32);" +
        "max-width:calc(100vw - 24px);text-align:center;transition:opacity .25s ease;pointer-events:none;";
      document.body.appendChild(t);
    }
    t.style.background = isErr ? "#dc2626" : "linear-gradient(135deg,#16a34a,#0ea5e9)";
    t.textContent = msg;
    t.style.opacity = "1";
    clearTimeout(window._pz1tTimer);
    window._pz1tTimer = setTimeout(function () {
      t.style.opacity = "0";
    }, 3600);
  }

  function triggerBlobDownload(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      a.remove();
      URL.revokeObjectURL(url);
    }, 1500);
  }

  function captureElementCanvas(targetEl) {
    return window.html2canvas(targetEl, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#ffffff",
      logging: false,
      scrollX: 0,
      scrollY: 0,
      windowWidth: Math.max(targetEl.scrollWidth || 0, 780),
      ignoreElements: function (el) {
        if (!el || !el.classList) return false;
        return (
          el.classList.contains("no-print-pdf") ||
          el.classList.contains("g6-no-print") ||
          el.classList.contains("no-print") ||
          el.classList.contains("spk")
        );
      }
    });
  }

  function setBusy(btn, busy) {
    if (!btn) return;
    if (busy) {
      btn.dataset._origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.style.opacity = "0.82";
      btn.style.cursor = "wait";
      btn.innerHTML = "⏳ Đang tạo phiếu kết quả...";
    } else {
      btn.disabled = false;
      btn.style.opacity = "1";
      btn.style.cursor = "pointer";
      if (btn.dataset._origHtml) btn.innerHTML = btn.dataset._origHtml;
    }
  }

  function resolveTarget(targetOrId) {
    if (!targetOrId) return null;
    if (typeof targetOrId === "string") return document.getElementById(targetOrId);
    return targetOrId;
  }

  function resolveStudentName(customName) {
    if (customName && String(customName).trim()) return String(customName).trim();
    var g6Inp = document.getElementById("g6-pdf-name-inp");
    if (g6Inp && g6Inp.value.trim()) return g6Inp.value.trim();
    var stInp = document.getElementById("st-name");
    if (stInp && stInp.value.trim()) return stInp.value.trim();
    try {
      if (typeof window.getActiveUser === "function") {
        var u = window.getActiveUser();
        if (u && u.name) return u.name;
      }
    } catch (e) {}
    try {
      var prof = JSON.parse(localStorage.getItem("fb_cur_profile_cache") || "null");
      if (prof && prof.displayName) return prof.displayName;
    } catch (e) {}
    return "Hoc_Sinh";
  }

  function syncG6InputsIfPresent() {
    var nInp = document.getElementById("g6-pdf-name-inp");
    var cInp = document.getElementById("g6-pdf-class-inp");
    var nameOut = document.getElementById("g6-pdf-name-val");
    var clsOut = document.getElementById("g6-pdf-class-val");
    if (nInp && nameOut && nInp.value.trim()) nameOut.textContent = nInp.value.trim();
    if (cInp && clsOut && cInp.value.trim()) clsOut.textContent = cInp.value.trim();
  }

  async function downloadPdf(targetOrId, opts) {
    opts = opts || {};
    var el = resolveTarget(targetOrId);
    var btn = opts.button || null;
    if (!el) {
      showToast("⚠️ Không tìm thấy khung phiếu kết quả!", true);
      return false;
    }
    syncG6InputsIfPresent();
    setBusy(btn, true);
    try {
      await ensureLibs(true);
      await new Promise(function (r) { setTimeout(r, 60); });
      var canvas = await captureElementCanvas(el);
      var jsPDFCtor = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
      var pdf = new jsPDFCtor({ orientation: "p", unit: "mm", format: "a4", compress: true });

      var pageW = 210;
      var pageH = 297;
      var margin = 8;
      var usableW = pageW - margin * 2;
      var usableH = pageH - margin * 2;

      var pxPerMm = canvas.width / usableW;
      var pageSlicePx = Math.floor(usableH * pxPerMm);

      // Collect safe horizontal break points (top edges of rows/headings/sections)
      // so multi-page A4 PDF never slices right through the middle of a line of text!
      var safeBreaks = [];
      try {
        var elRect = el.getBoundingClientRect();
        var domH = Math.max(el.scrollHeight || elRect.height || 1, 1);
        var scaleY = canvas.height / domH;
        el.querySelectorAll("tr, h4, .pdf-section-block, .pdf-summary-box, .g6-pdf-meta").forEach(function (node) {
          var nr = node.getBoundingClientRect();
          if (nr.height <= 0 || nr.height > usableH * pxPerMm * 0.85) return;
          var topPx = Math.round((nr.top - elRect.top) * scaleY);
          if (topPx > 24 && topPx < canvas.height - 24) safeBreaks.push(topPx);
        });
        safeBreaks.sort(function (a, b) { return a - b; });
      } catch (e) {}

      var yOffset = 0;
      var pageIdx = 0;

      while (yOffset < canvas.height) {
        var targetEnd = Math.min(yOffset + pageSlicePx, canvas.height);
        var cutEnd = targetEnd;
        if (targetEnd < canvas.height && safeBreaks.length) {
          var best = -1;
          for (var bi = 0; bi < safeBreaks.length; bi++) {
            var bp = safeBreaks[bi];
            if (bp > yOffset + Math.floor(pageSlicePx * 0.35) && bp <= targetEnd - 6) {
              best = bp;
            }
          }
          if (best !== -1) cutEnd = best;
        }
        var sliceH = Math.max(1, cutEnd - yOffset);
        var pageCanvas = document.createElement("canvas");
        pageCanvas.width = canvas.width;
        pageCanvas.height = sliceH;
        var ctx = pageCanvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
        ctx.drawImage(canvas, 0, yOffset, canvas.width, sliceH, 0, 0, canvas.width, sliceH);

        var imgData = pageCanvas.toDataURL("image/jpeg", 0.92);
        var drawH = sliceH / pxPerMm;
        if (pageIdx > 0) pdf.addPage();
        pdf.addImage(imgData, "JPEG", margin, margin, usableW, drawH, undefined, "FAST");

        yOffset = cutEnd;
        pageIdx++;
      }

      var safeStudent = slugName(resolveStudentName(opts.studentName));
      var prefix = opts.filePrefix || "Phieu_Ket_Qua";
      var fname = prefix + "_" + safeStudent + ".pdf";
      pdf.save(fname);
      showToast("✅ Đã tải xong file " + fname + "!");
      return fname;
    } catch (err) {
      console.error("[PdfZalo1Tap] PDF error:", err);
      showToast("⚠️ Lỗi tạo PDF: " + (err && err.message ? err.message : "Thử lại nhé!"), true);
      return false;
    } finally {
      setBusy(btn, false);
    }
  }

  async function shareZaloImage(targetOrId, opts) {
    opts = opts || {};
    var el = resolveTarget(targetOrId);
    var btn = opts.button || null;
    if (!el) {
      showToast("⚠️ Không tìm thấy khung phiếu kết quả!", true);
      return false;
    }
    syncG6InputsIfPresent();
    setBusy(btn, true);
    try {
      await ensureLibs(false);
      await new Promise(function (r) { setTimeout(r, 60); });
      var canvas = await captureElementCanvas(el);
      var blob = await new Promise(function (resolve) {
        canvas.toBlob(function (b) { resolve(b); }, "image/png", 1.0);
      });
      if (!blob) throw new Error("Không tạo được ảnh PNG.");

      var safeStudent = slugName(resolveStudentName(opts.studentName));
      var prefix = opts.filePrefix || "Phieu_Ket_Qua";
      var pngName = prefix + "_" + safeStudent + ".png";
      var file = null;
      try {
        file = new File([blob], pngName, { type: "image/png" });
      } catch (e) {}

      if (file && navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
        try {
          await navigator.share({
            files: [file],
            title: opts.shareTitle || "Phiếu Kết Quả Học Tập Tiếng Anh",
            text: opts.shareText || "Gửi Thầy/Cô & Phụ huynh phiếu kết quả học tập của em!"
          });
          showToast("✅ Đã mở bảng chia sẻ Zalo thành công!");
          return "shared:" + pngName;
        } catch (shareErr) {
          if (shareErr && shareErr.name === "AbortError") {
            return "cancelled";
          }
        }
      }

      triggerBlobDownload(blob, pngName);
      showToast("📸 Đã tải ảnh " + pngName + "! Kéo thả gửi ngay vào Zalo nhé!");
      return "downloaded:" + pngName;
    } catch (err) {
      console.error("[PdfZalo1Tap] Share error:", err);
      showToast("⚠️ Lỗi xuất ảnh: " + (err && err.message ? err.message : "Thử lại nhé!"), true);
      return false;
    } finally {
      setBusy(btn, false);
    }
  }

  window.PdfZalo1Tap = {
    downloadPdf: downloadPdf,
    shareZaloImage: shareZaloImage,
    slugName: slugName,
    showToast: showToast
  };
})();
