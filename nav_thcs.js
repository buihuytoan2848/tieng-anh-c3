(function() {
  var css = [
    "/* === HE THONG GIAO DIEN 3D CHUAN DUOLINGO + ELSA SPEAK === */",
    "body{background:#f7f9fa!important;color:#3c3c3c!important;font-family:'Nunito',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif!important}",
    ".card,.q-card,.w-card,.t-card,.group-card,.ctrl-card,.head-card,.row-box{background:#ffffff!important;border:2px solid #e5e5e5!important;border-bottom:4px solid #d4d4d8!important;border-radius:16px!important;box-shadow:0 3px 10px rgba(0,0,0,0.03)!important}",
    "/* Nut dap an & chon muc kieu the 3D Duolingo */",
    ".v-opt,.opt-btn,.sel-btn,.t-btn,.g-btn,.pill,.q-opt{background:#ffffff!important;color:#4b4b4b!important;border:2px solid #e5e5e5!important;border-bottom:4px solid #cecece!important;border-radius:13px!important;font-weight:800!important;transition:transform 0.07s ease,border-bottom-width 0.07s ease,background 0.12s!important}",
    ".v-opt:hover,.opt-btn:hover,.sel-btn:hover,.t-btn:hover,.g-btn:hover,.pill:hover,.q-opt:hover{background:#f0f9ff!important;border-color:#bae6fd!important}",
    ".v-opt:active,.opt-btn:active,.sel-btn:active,.t-btn:active,.g-btn:active,.pill:active,.q-opt:active,.btn:active,.btn-sub:active,.act-btn:active,.nav-v3-item:active{transform:translateY(3px)!important;border-bottom-width:1.5px!important}",
    "/* Trang thai Dang Chon (Xanh Duolingo #1cb0f6) */",
    ".sel-btn.active,.t-btn.active,.g-btn.active,.pill.active,.t-pill.active,.v-opt.sel,.opt-btn.sel{background:#ddf4ff!important;color:#1899d6!important;border:2px solid #84d8ff!important;border-bottom:4px solid #1cb0f6!important}",
    "/* Nut De Thi / Chu De (Vang Ho Phach #ff9600) */",
    ".sub-btn,.u-tile{background:#fffbeb!important;color:#b45309!important;border:2px solid #fde68a!important;border-bottom:4px solid #f59e0b!important;border-radius:13px!important;font-weight:800!important}",
    ".sub-btn.active,.u-tile.active{background:#ff9600!important;color:#ffffff!important;border-color:#e58600!important;border-bottom:4px solid #cc7800!important}",
    "/* Trang thai Dung (Xanh La Duolingo #58cc02) & Sai (Do #ff4b4b) */",
    ".v-opt.ok,.opt-btn.ok,.q-opt.ok{background:#d7ffb8!important;color:#46a302!important;border:2px solid #a5ed6e!important;border-bottom:4px solid #58cc02!important}",
    ".v-opt.bad,.opt-btn.bad,.q-opt.bad{background:#ffdfe0!important;color:#ea2b2b!important;border:2px solid #ff9696!important;border-bottom:4px solid #ff4b4b!important}",
    "/* Nut hanh dong chinh (Nop bai, Cham diem, Nghe) */",
    ".btn-sub,#btn-grade-all,#btn-grade-doc,#btn-submit-all,#btn-check-dict{background:#58cc02!important;color:#ffffff!important;border:2px solid #58cc02!important;border-bottom:4px solid #46a302!important;border-radius:14px!important;font-weight:800!important;letter-spacing:0.2px}",
    ".btn-blue,.spk-btn{background:#1cb0f6!important;color:#ffffff!important;border:1.5px solid #1cb0f6!important;border-bottom:3.5px solid #1899d6!important;border-radius:11px!important;font-weight:800!important}",
    ".btn-purple{background:#7c3aed!important;color:#ffffff!important;border:1.5px solid #7c3aed!important;border-bottom:3.5px solid #5b21b6!important;border-radius:12px!important}",
    ".btn-red{background:#ff4b4b!important;color:#ffffff!important;border:1.5px solid #ff4b4b!important;border-bottom:3.5px solid #d33131!important;border-radius:12px!important}",
    "/* === THANH MENU TRANG SU 3D KIEU DUOLINGO WEB === */",
    "#thcs-v3-nav{background:#ffffff;padding:10px 12px;position:sticky;top:0;z-index:999;border-bottom:3px solid #e5e5e5;box-shadow:0 3px 12px rgba(0,0,0,0.04)}",
    ".nav-v3-wrap{max-width:1240px;margin:0 auto}",
    ".mob-nav-bar{display:none}",
    ".nav-v3-row1,.nav-v3-row2{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;width:100%;margin-bottom:6px}",
    ".nav-v3-item{display:inline-flex;align-items:center;gap:5px;text-decoration:none;font-size:12.5px;font-weight:800;padding:6px 11px;border-radius:12px;background:#ffffff;color:#4b4b4b!important;border:2px solid #e5e5e5;border-bottom:3.5px solid #cecece;cursor:pointer;transition:transform 0.07s ease}",
    ".nav-v3-item:hover{background:#f7f7f7;border-color:#d4d4d8}",
    ".nav-v3-item.cur{background:#ddf4ff!important;color:#1899d6!important;border:2px solid #84d8ff!important;border-bottom:3.5px solid #1cb0f6!important}",
    ".tc-dd-wrap{position:relative;display:inline-block}",
    ".tc-btn-3d{background:#ff9600!important;color:#ffffff!important;border:2px solid #ff9600!important;border-bottom:3.5px solid #cc7800!important}",
    ".tc-dd-menu{display:none;position:absolute;top:100%;right:0;margin-top:6px;min-width:235px;background:#ffffff;border:2px solid #e5e5e5;border-bottom:4px solid #cecece;border-radius:14px;padding:6px;z-index:1005;box-shadow:0 10px 25px rgba(0,0,0,0.12)}",
    ".tc-dd-wrap:hover .tc-dd-menu,.tc-dd-wrap.open .tc-dd-menu{display:block}",
    ".tc-sub-link{display:block;padding:9px 11px;border-radius:10px;color:#3c3c3c;text-decoration:none;font-size:13px;font-weight:800}",
    ".tc-sub-link:hover{background:#ddf4ff;color:#1899d6}",
    "#thcs-v3-footer{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px 14px;width:100%;clear:both;background:#ffffff;color:#475569;padding:6px 16px;margin:8px 0 0 0;font-size:12.5px;line-height:1.25;border-top:2px solid #e2e8f0;box-sizing:border-box}",
    "#thcs-v3-footer a{color:#0284c7;text-decoration:none;font-weight:700;margin:0}",
    "#thcs-v3-footer .lta-ft-brand{color:#0f172a;font-weight:900;white-space:nowrap}",
    "#thcs-v3-footer .lta-ft-sep{color:#94a3b8;font-weight:700;user-select:none}",
    "#thcs-v3-footer .lta-ft-pill{display:inline-flex;align-items:center;gap:4px;padding:2px 9px;border-radius:99px;font-size:11.6px;font-weight:800;line-height:1.3;color:#ffffff!important;text-decoration:none;white-space:nowrap;box-shadow:0 1px 4px rgba(15,23,42,0.14)}",
    "#thcs-v3-footer .lta-ft-pill.is-call{background:linear-gradient(180deg,#22c55e,#16a34a)}",
    "#thcs-v3-footer .lta-ft-pill.is-zalo{background:linear-gradient(180deg,#3b82f6,#0068ff)}",
    "body.edtech-dark #thcs-v3-footer{background:#0f172a!important;color:#94a3b8!important;border-top-color:#1e293b!important}",
    "body.edtech-dark #thcs-v3-footer .lta-ft-brand{color:#f8fafc!important}",
    "body.edtech-dark #thcs-v3-footer a:not(.lta-ft-pill){color:#38bdf8!important}",
    "@media (max-width: 768px){",
    "  .mob-nav-bar{display:flex;justify-content:space-between;align-items:center;gap:8px}",
    "  .nav-v3-rows{display:none;margin-top:8px;padding-top:8px;border-top:2px dashed #e5e5e5}",
    "  .nav-v3-rows.mob-open{display:block}",
    "  .nav-v3-row1,.nav-v3-row2{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-bottom:6px}",
    "  .nav-v3-item{justify-content:center;padding:8px 6px;font-size:12.5px}",
    "  .tc-dd-wrap{grid-column:1/-1;width:100%}",
    "  .tc-dd-wrap .nav-v3-item{width:100%}",
    "  .tc-dd-menu{position:static;width:100%;margin-top:4px;box-shadow:none}",
    "}"
  ].join("\n");
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  if (!document.querySelector('link[href*="lta365_glass3d_v84.css"]')) {
    var gl = document.createElement("link");
    gl.rel = "stylesheet";
    gl.href = "lta365_glass3d_v84.css?v=84";
    document.head.appendChild(gl);
  }

  var r1 = [
    ["index.html", "🏠 Trang Chủ"],
    ["luyen-noi-thcs.html", "🎤 Luyện Nói AI"],
    ["luyen-viet-thcs.html", "✍️ Luyện Viết AI"],
    ["tu-vung-thcs.html", "📚 Từ Vựng"],
    ["grammar-in-use.html", "📘 Grammar"]
  ];
  var r2 = [
    ["trong-am-thcs.html", "🎯 Trọng Âm"],
    ["luyen-nghe-thcs.html", "🎧 Luyện Nghe"],
    ["on-thi-vao-10.html", "🎓 Ôn Thi Vào 10"],
    ["mau-cau-thcs.html", "💬 Mẫu Câu"],
    ["doc-hieu-2026.html", "📖 Đọc Hiểu 2026"],
    ["meo-thi-10.html", "⚡ Mẹo Thi 10"],
    ["nghe-chep-truyen.html", "🎧 Nghe Chép"]
  ];

  var cur = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  function mk(a) {
    return '<a class="nav-v3-item' + (cur === a[0] ? ' cur' : '') + '" href="' + a[0] + '">' + a[1] + '</a>';
  }

  window.openTeacherReadyExam = function(e) {
    if (cur === "index.html" || cur === "") {
      if (e) e.preventDefault();
      var box = document.getElementById("tc-dd-box"); if (box) box.classList.remove("open");
      var rows = document.getElementById("nav-v3-rows"); if (rows) rows.classList.remove("mob-open");
      if (typeof window.openTeacherModal === "function") window.openTeacherModal();
    }
  };

  var dd = '<div class="tc-dd-wrap" id="tc-dd-box">' +
    '<button type="button" class="nav-v3-item tc-btn-3d" id="btn-nav-teacher" onclick="document.getElementById(\'tc-dd-box\').classList.toggle(\'open\')">👩‍🏫 Góc Giáo Viên ▾</button>' +
    '<div class="tc-dd-menu"><a class="tc-sub-link" href="index.html#teacher-hub" onclick="openTeacherReadyExam(event)">📋 Giao HS đề có sẵn</a><a class="tc-sub-link" href="giao-tu-moi.html?role=teacher">📝 Giao HS Từ/Cụm từ mới</a></div></div>';

  var nh = document.getElementById("app-nav") || document.body.insertBefore(document.createElement("div"), document.body.firstChild);
  nh.id = "app-nav";
  nh.innerHTML = '<nav id="thcs-v3-nav"><div class="nav-v3-wrap">' +
    '<div class="mob-nav-bar">' +
      '<button type="button" id="btn-mob-menu" onclick="document.getElementById(\'nav-v3-rows\').classList.toggle(\'mob-open\')" style="background:#ffffff;color:#1899d6;border:2px solid #84d8ff;border-bottom:3.5px solid #1cb0f6;padding:6px 12px;border-radius:12px;font-weight:800;font-size:13px;cursor:pointer;">☰ Danh Mục (13 Trang)</button>' +
      '<a href="giao-tu-moi.html?role=teacher" style="background:#ff9600;color:#fff;border:2px solid #ff9600;border-bottom:3.5px solid #cc7800;padding:6px 11px;border-radius:12px;font-weight:800;font-size:12.5px;text-decoration:none;">👩‍🏫 Góc Giáo Viên</a>' +
    '</div>' +
    '<div class="nav-v3-rows" id="nav-v3-rows"><div class="nav-v3-row1">' + r1.map(mk).join("") + '</div><div class="nav-v3-row2">' + r2.map(mk).join("") + dd + '</div></div>' +
  '</div></nav>';

  var dupLabels = ["Kho Từ Vựng", "Từ Vựng Nâng Cao", "Grammar in Use", "Trọng Âm", "Luyện Nghe", "Luyện Nói AI", "Luyện Viết AI", "Ôn Thi Vào 10", "Bài Hát Karaoke", "Mẫu Câu Cần Nhớ", "Giao Từ Mới", "Giới thiệu", "Bảo mật", "Liên hệ"];
  function cleanDupAndStyleGames() {
    var bt = document.getElementById("btn-teacher-assign");
    if (bt) bt.style.setProperty("display", "none", "important");
    document.querySelectorAll("a, button").forEach(function(el) {
      if (el.closest("#thcs-v3-nav") || el.closest("#thcs-v3-footer") || el.closest("#lta-smart-nav")) return;
      var txt = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (dupLabels.some(function(lbl) { return txt.indexOf(lbl) !== -1 && txt.length <= lbl.length + 6; })) {
        el.style.setProperty("display", "none", "important");
      } else if (el.parentElement && el.parentElement.innerText && el.parentElement.innerText.indexOf("Flashcards") !== -1) {
        el.style.setProperty("background", "#ffffff", "important");
        el.style.setProperty("color", "#4b4b4b", "important");
        el.style.setProperty("border", "2px solid #e5e5e5", "important");
        el.style.setProperty("border-bottom", "3.5px solid #cecece", "important");
        el.style.setProperty("border-radius", "12px", "important");
        el.style.setProperty("font-weight", "800", "important");
      }
    });
    var ft = document.getElementById("thcs-v3-footer");
    if (!ft) {
      ft = document.createElement("footer"); ft.id = "thcs-v3-footer";
      ft.innerHTML =
        '<b class="lta-ft-brand">LuyenTiengAnh365.com</b>' +
        '<span class="lta-ft-sep">•</span>' +
        '<a href="tel:0961792848" class="lta-ft-pill is-call">📞 0961.79.28.48</a>' +
        '<a href="https://zalo.me/0961792848" target="_blank" rel="noopener" class="lta-ft-pill is-zalo">💬 Zalo</a>' +
        '<span class="lta-ft-sep">•</span>' +
        '<a href="gioi-thieu.html">Giới thiệu</a>' +
        '<span class="lta-ft-sep">•</span>' +
        '<a href="chinh-sach-bao-mat.html">Chính sách bảo mật</a>' +
        '<span class="lta-ft-sep">•</span>' +
        '<a href="lien-he.html">Liên hệ</a>';
    }
    if (document.body.lastElementChild !== ft) document.body.appendChild(ft);
  }

  cleanDupAndStyleGames();
  setTimeout(cleanDupAndStyleGames, 400);
  setTimeout(cleanDupAndStyleGames, 1200);

  if (!document.getElementById("thcs-fab-box")) {
    var fab = document.createElement("div"); fab.id = "thcs-fab-box"; fab.className = "thcs-fab-box";
    fab.innerHTML = '<button type="button" class="thcs-fab-btn" title="Bật/Tắt Nền Dịu Mắt" style="background:#ffffff;color:#3c3c3c;border:2px solid #e5e5e5;border-bottom:3.5px solid #cecece;" onclick="document.body.classList.toggle(\'warm-eye-mode\')">🌙</button>' +
      '<button type="button" class="thcs-fab-btn" title="Lên Đầu Trang" style="background:#1cb0f6;color:#fff;border:2px solid #1cb0f6;border-bottom:3.5px solid #1899d6;" onclick="window.scrollTo({top:0,behavior:\'smooth\'})">⬆️</button>';
    document.body.appendChild(fab);
  }
})();
