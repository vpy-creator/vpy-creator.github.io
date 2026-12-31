/* Trang hẹn tư vấn riêng của Phi Yên.
   Link chung: lịch mặc định (thứ Ba, thứ Tư chiều; thứ Bảy sáng), khoảng hai tháng tới.
   Link riêng: ?l=<chuỗi> do sổ hẹn của Yên tạo, chỉ hiện những giờ Yên mở cho người đó.
   Thêm ?thu=1 để xem thử mà không gửi gì đi. */
(function () {
  "use strict";
  var TV = window.TV, esc = TV.esc;
  var API = window.TV_API || "";
  var THU_XEM = /[?&]thu=1\b/.test(location.search);
  var q = new URLSearchParams(location.search);
  var RIENG = q.get("l") ? TV.mo(q.get("l")) : null;
  var HA = {
    ten: "chị Nguyễn Hà", noi: "The Gift",
    dt: "0933 34 1982", tel: "+84933341982", email: "info@gift-truth.com",
    diaChi: "Sảnh A Galleria, TAPTU căn số 1.08, tầng 1 (trệt), D6, Tháp A, Khu CC Galleria, 20 Nguyễn Thiện Thành, Phường An Khánh, TP. Hồ Chí Minh"
  };

  var goc = document.getElementById("so-lich");
  var state = { ngay: [], chonNgay: null, chon: null, loi: "yen" };

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function lang(text, cho) {
    goc.innerHTML = "";
    goc.appendChild(el("p", "lang" + (cho ? " cho" : ""), (cho ? "<span></span><span></span><span></span> " : "") + esc(text)));
  }

  /* lời chào trên link riêng */
  if (RIENG) {
    var h = document.getElementById("tieu-de-so");
    if (h) h.textContent = RIENG.n ? "Những giờ tôi mở riêng cho " + RIENG.n : "Những giờ tôi mở riêng cho bạn";
    var dan = document.getElementById("dan-so");
    if (dan) dan.textContent = "Lịch dưới đây tôi mở riêng cho bạn. Bạn chọn giờ hợp với mình nhất, rồi chọn cách chốt lịch ngay bên dưới nhé.";
  }

  function taiBan() {
    if (!API || THU_XEM) return Promise.resolve([]);
    var hetGio = new Promise(function (ok) { setTimeout(function () { ok(null); }, 6000); });
    var goi = fetch(API + "?action=busy&_=" + Date.now()).then(function (r) { return r.json(); })
      .then(function (r) { return r && r.ok ? r.busy : []; }).catch(function () { return []; });
    return Promise.race([goi, hetGio]).then(function (b) { return b || []; });
  }

  function dungLich(ban) {
    var ngay = [];
    if (RIENG) {
      var m = {};
      RIENG.s.slice().sort().forEach(function (id) {
        var s = TV.slot(id);
        if (TV.quaSom(s) || TV.trung(s, ban)) return;
        if (!m[s.ngay.key]) { m[s.ngay.key] = { n: s.ngay, gio: [] }; ngay.push(m[s.ngay.key]); }
        m[s.ngay.key].gio.push({ s: s, mo: true });
      });
    } else {
      TV.cacNgay().forEach(function (n) {
        var mo = TV.MAC_DINH[n.wd];
        if (!mo) return;
        var gio = TV.GIO.map(function (g, k) {
          var s = TV.slot(n.key + "-" + k);
          return { s: s, mo: mo.indexOf(k) >= 0 && !TV.quaSom(s) && !TV.trung(s, ban) };
        });
        if (gio.every(function (x) { return TV.quaSom(x.s); })) return;
        ngay.push({ n: n, gio: gio });
      });
    }
    return ngay;
  }

  function batDau() {
    lang("Tôi đang mở sổ lịch", true);
    taiBan().then(function (ban) {
      state.ngay = dungLich(ban);
      if (!state.ngay.length) {
        lang(RIENG
          ? "Những giờ tôi mở cho bạn đã trôi qua hoặc vừa có người giữ. Bạn nhắn cho tôi một lời, tôi sẽ mở giờ mới cho bạn nhé."
          : "Những giờ sắp tới đều đã kín. Bạn ghé lại sau ít hôm nhé.");
        return;
      }
      ve();
    });
  }

  function ve() {
    goc.innerHTML = "";
    if (THU_XEM) goc.appendChild(el("p", "thu-xem", "Bản xem thử: bấm gửi cũng chỉ là thử, chưa có gì đi khỏi trang."));
    goc.appendChild(el("p", "muigio", "Giờ ở đây là giờ Việt Nam."));
    goc.appendChild(el("p", "buoc", "Chọn ngày"));
    var hang = el("div", "ngay");
    hang.setAttribute("role", "group");
    hang.setAttribute("aria-label", "Những ngày có giờ hẹn");
    goc.appendChild(hang);
    var nhanGio = el("p", "buoc", "Chọn giờ");
    nhanGio.style.marginTop = "30px";
    goc.appendChild(nhanGio);
    var luoi = el("div", "gio");
    goc.appendChild(luoi);
    var phieu = el("div", "phieu");
    phieu.hidden = true;
    goc.appendChild(phieu);

    var dauTien = null;
    state.ngay.forEach(function (d) {
      var conMo = d.gio.some(function (x) { return x.mo; });
      var b = el("button", conMo ? null : "het", "<small>" + d.n.thu + "</small><b>" + d.n.ngay + "</b>" + (conMo ? "" : "<i>đã kín</i>"));
      b.type = "button";
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () { chonNgay(d, b); });
      hang.appendChild(b);
      if (!dauTien && conMo) dauTien = [d, b];
    });
    if (dauTien) chonNgay(dauTien[0], dauTien[1]);

    function chonNgay(d, btn) {
      state.chonNgay = d; state.chon = null; phieu.hidden = true;
      hang.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === btn ? "true" : "false"); });
      luoi.innerHTML = "";
      d.gio.forEach(function (x) {
        var b = el("button", x.mo ? null : "kin",
          "<b>" + x.s.gio.a + "</b><small>" + (x.mo ? "đến " + x.s.gio.b : "đã kín") + "</small>");
        b.type = "button";
        if (!x.mo) { b.disabled = true; b.setAttribute("aria-label", x.s.gio.a + ", đã kín"); }
        else {
          b.setAttribute("aria-pressed", "false");
          b.addEventListener("click", function () {
            state.chon = x.s;
            luoi.querySelectorAll("button").forEach(function (y) { if (!y.disabled) y.setAttribute("aria-pressed", y === b ? "true" : "false"); });
            moPhieu(phieu);
          });
        }
        luoi.appendChild(b);
      });
    }
  }

  function lienHeHa() {
    return '<div class="lien-he"><p class="lh-ten">Chị Nguyễn Hà, The Gift</p>' +
      '<p><a href="tel:' + HA.tel + '">' + HA.dt + '</a><br><a href="mailto:' + HA.email + '">' + HA.email + "</a></p>" +
      '<p class="lh-noi">Gặp trực tiếp tại: ' + esc(HA.diaChi) + "</p></div>";
  }

  function moPhieu(p) {
    var s = state.chon;
    p.innerHTML =
      '<div><p class="buoc">Giờ bạn chọn</p>' +
      '<p class="chon">' + esc(s.ngay.thu + ", ngày " + s.ngay.ngay) + "<em>từ " + s.gio.a + " đến " + s.gio.b + ", giờ Việt Nam</em></p>" +
      '<p class="cach">Bạn có thể gặp tôi online qua Google Meet, hoặc gặp trực tiếp tại TP. Hồ Chí Minh. Cả hai cách đều là một buổi riêng, chỉ có bạn và tôi.</p></div>' +
      "<div>" +
      '<p class="buoc">Bạn muốn chốt lịch với ai?</p>' +
      '<div class="loi-chon" role="radiogroup" aria-label="Cách chốt lịch">' +
      '<label class="the"><input type="radio" name="loi" value="yen" checked><span><b>Viết thẳng cho tôi</b>' +
      "<small>Tôi đọc lời hẹn của bạn, rồi tự tay trả lời qua email: giờ gặp, nơi gặp hoặc phòng Google Meet, và cách thanh toán phí tư vấn.</small></span></label>" +
      '<label class="the"><input type="radio" name="loi" value="ha"><span><b>Qua chị Nguyễn Hà, The Gift</b>' +
      "<small>Chị Hà cùng bạn xác nhận giờ hẹn và hướng dẫn thanh toán phí tư vấn. Gặp trực tiếp thì chúng ta gặp nhau ở The Gift, Galleria.</small></span></label>" +
      "</div>" +
      '<div class="ha-o" hidden>' + lienHeHa() + '<p class="ghi">Bạn gọi hoặc viết cho chị Hà để chốt lịch nhé. Nếu muốn, bạn để lại tên dưới đây để tôi biết trước giờ bạn chọn.</p></div>' +
      '<form id="gui" novalidate>' +
      '<div><label for="ten">Tên của bạn</label><input id="ten" name="ten" autocomplete="name" required></div>' +
      '<div><label for="email">Email <span>(thư trả lời sẽ đến đây)</span></label><input id="email" name="email" type="email" autocomplete="email" inputmode="email" required></div>' +
      '<div><label for="dt">Số điện thoại <span>(không bắt buộc)</span></label><input id="dt" name="dt" type="tel" autocomplete="tel" inputmode="tel"></div>' +
      '<fieldset class="ht"><legend>Bạn muốn gặp thế nào?</legend>' +
      '<label><input type="radio" name="ht" value="online" checked> Online, qua Google Meet</label>' +
      '<label><input type="radio" name="ht" value="offline"> Gặp trực tiếp</label></fieldset>' +
      '<div><label for="nhan">Bạn muốn tôi biết trước điều gì? <span>(không bắt buộc)</span></label><textarea id="nhan" name="nhan"></textarea></div>' +
      '<input class="bay" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<div><button class="cta" type="submit"><em class="nut">Gửi lời hẹn cho Yên</em> <span>↗</span></button></div>' +
      '<p class="msg" aria-live="polite"></p></form></div>';
    if (RIENG && RIENG.n) p.querySelector("#ten").value = RIENG.n;
    p.querySelectorAll('input[name="loi"]').forEach(function (r) {
      r.addEventListener("change", function () {
        state.loi = r.value;
        p.querySelector(".ha-o").hidden = r.value !== "ha";
        p.querySelector(".nut").textContent = r.value === "ha" ? "Báo Yên giờ tôi chọn" : "Gửi lời hẹn cho Yên";
      });
    });
    state.loi = "yen";
    p.querySelector("form").addEventListener("submit", gui);
    p.hidden = false;
    p.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function gui(e) {
    e.preventDefault();
    var f = e.target, btn = f.querySelector("button"), msg = f.querySelector(".msg");
    var data = {
      action: "request", slot: state.chon.id, route: state.loi,
      mode: f.querySelector('input[name="ht"]:checked').value,
      name: f.ten.value.trim(), email: f.email.value.trim(), phone: f.dt.value.trim(), note: f.nhan.value.trim(),
      web: f.web.value, personal: !!RIENG
    };
    if (!data.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) { msg.textContent = "Bạn kiểm tra giúp tôi tên và email nhé, thư trả lời cần một địa chỉ đúng để tìm tới bạn."; return; }
    if (!API && !THU_XEM) { msg.textContent = "Sổ hẹn đang được nối, bạn thử lại sau ít phút nhé."; return; }
    btn.disabled = true;
    var cu = btn.innerHTML;
    btn.innerHTML = "Đang gửi lời hẹn...";
    msg.textContent = "";
    var p = THU_XEM
      ? new Promise(function (ok) { setTimeout(function () { ok({ ok: true }); }, 800); })
      : fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(data) }).then(function (r) { return r.json(); });
    p.then(function (res) {
      if (res && res.ok) { xong(data); return; }
      btn.disabled = false; btn.innerHTML = cu;
      msg.textContent = res && res.error === "invalid"
        ? "Bạn kiểm tra giúp tôi tên, email và giờ đã chọn nhé."
        : "Lời hẹn chưa đi được, có lẽ đường truyền đang chập chờn. Bạn bấm gửi lại giúp tôi nhé.";
    }).catch(function () { btn.disabled = false; btn.innerHTML = cu; msg.textContent = "Lời hẹn chưa đi được, có lẽ đường truyền đang chập chờn. Bạn bấm gửi lại giúp tôi nhé."; });
  }

  function xong(data) {
    var s = state.chon, ha = data.route === "ha";
    goc.innerHTML = "";
    var box = el("div", "xong");
    box.innerHTML =
      '<div class="thiep"><p class="c-top">Lời hẹn của bạn</p>' +
      '<p class="c-ten">Buổi tư vấn riêng</p>' +
      '<p class="c-khi">' + esc(s.ngay.thu + ", ngày " + s.ngay.ngay) + "<br>từ " + s.gio.a + " đến " + s.gio.b + ", giờ Việt Nam</p>" +
      '<p class="c-noi">' + (data.mode === "online" ? "Gặp online qua Google Meet" : "Gặp trực tiếp") + (ha ? ", chốt lịch qua chị Nguyễn Hà" : "") + "</p></div>" +
      '<div class="loi">' + (ha
        ? "<p>Tôi đã ghi lại giờ bạn chọn. Bước tiếp theo, bạn gọi hoặc viết cho chị Nguyễn Hà để chốt lịch và thanh toán phí tư vấn nhé. Giờ này chỉ thật sự là của bạn khi chị Hà xác nhận với bạn.</p>" + lienHeHa()
        : "<p>Tôi đã nhận lời hẹn của bạn. Trong thời gian sớm nhất, tôi sẽ tự tay viết cho bạn qua <b>" + esc(data.email) + "</b> để xác nhận giờ gặp, nơi gặp và cách thanh toán phí tư vấn.</p>" +
          "<p>Giờ này chỉ thật sự là của bạn khi lá thư ấy tới, nên bạn để mắt tới hộp thư giúp tôi nhé, kể cả hộp thư quảng cáo.</p>") +
      '<p class="ky">Hẹn sớm gặp bạn.</p></div>';
    goc.appendChild(box);
    document.getElementById("dat").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* nền sáng mặc định, nút đổi nền dùng chung lựa chọn với hiên nhà */
  var root = document.documentElement, mode = document.getElementById("mode");
  function dat(toi) { root.setAttribute("data-mode", toi ? "dark" : "light"); if (mode) mode.textContent = toi ? "Nền sáng" : "Nền tối"; }
  try { dat(localStorage.getItem("nen") === "toi"); } catch (err) { dat(false); }
  if (mode) mode.addEventListener("click", function () {
    var toi = root.getAttribute("data-mode") !== "dark"; dat(toi);
    try { localStorage.setItem("nen", toi ? "toi" : "sang"); } catch (err) {}
  });

  root.classList.add("js");
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } });
  }, { threshold: .12 }) : null;
  document.querySelectorAll(".rv").forEach(function (x) {
    if (!io || x.closest(".hero")) { setTimeout(function () { x.classList.add("in"); }, 60); return; }
    io.observe(x);
  });

  if (goc) batDau();
})();
