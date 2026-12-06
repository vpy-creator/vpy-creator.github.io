/* Sổ lịch của trang hẹn. Mỗi trang chủ đề đặt window.HEN = { topic, chu: {...} } rồi nạp file này.
   Địa chỉ Apps Script nằm trong khung/cau-hinh.js (window.HEN_API).
   Thêm ?thu=1 vào đường dẫn để xem thử với các giờ mẫu. */
(function () {
  "use strict";
  var TZ = "Asia/Ho_Chi_Minh";
  var CFG = window.HEN || {};
  var API = window.HEN_API || "";
  var THU = /[?&]thu=1\b/.test(location.search);
  var CHU = Object.assign({
    dangMo: "Tôi đang mở sổ lịch",
    chuaMo: "Sổ lịch của trang này đang được mở. Bạn ghé lại sau ít phút nhé.",
    khep: "Chủ đề này đang tạm khép sổ. Khi tôi mở lại, đường dẫn này vẫn dùng được như cũ, bạn cứ giữ nó nhé.",
    het: "Những giờ tôi mở lần này đều đã có người giữ. Tôi thường mở thêm giờ mới mỗi tuần, bạn ghé lại sau ít hôm nhé.",
    loiTai: "Sổ lịch chưa tải được, có lẽ đường truyền đang chập chờn. Bạn tải lại trang giúp tôi nhé.",
    gioVN: "Giờ ở đây là giờ Việt Nam.",
    gioKhac: "Giờ ở đây là giờ Việt Nam. Máy của bạn đang ở múi giờ khác, nên dưới mỗi giờ hẹn có ghi kèm giờ bên bạn.",
    cauHoi: "Bạn muốn tôi biết trước điều gì?",
    giu: "Giữ giờ này cho tôi",
    dangGiu: "Đang giữ chỗ cho bạn...",
    sai: "Bạn kiểm tra giúp tôi tên và email nhé, thư mời cần một địa chỉ đúng để tìm tới bạn.",
    truocMat: "Giờ này vừa có người giữ trước bạn một chút. Tôi đã làm mới sổ lịch, bạn chọn một giờ khác nhé.",
    loiGui: "Lời hẹn chưa đi được, có lẽ đường truyền đang chập chờn. Bạn bấm gửi lại giúp tôi nhé.",
    xong: "Tôi đã ghi tên bạn vào lịch. Thư mời của Google Calendar và một lá thư xác nhận đang trên đường tới {email}. Bạn bấm nhận lời trong thư mời để buổi hẹn nằm sẵn trong lịch của mình nhé. Nếu cần đổi giờ, bạn cứ trả lời lá thư ấy.",
    thuXem: "Bản xem thử: các giờ dưới đây là giờ mẫu, bấm giữ chỗ cũng chỉ là thử."
  }, CFG.chu || {});

  var THU_VN = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  var fVN = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short" });
  var fLocal = new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  var localTZ = (Intl.DateTimeFormat().resolvedOptions().timeZone || TZ);
  var lechGio = new Date().getTimezoneOffset() !== -420 && localTZ !== TZ && localTZ !== "Asia/Saigon";
  var WD = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  function vn(d) {
    var o = {};
    fVN.formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
    return { key: o.year + "-" + o.month + "-" + o.day, ngay: +o.day + "/" + +o.month, gio: o.hour + ":" + o.minute, thu: THU_VN[WD[o.weekday]] };
  }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var goc = document.getElementById("so-lich");
  var state = { topic: null, slots: [], ngay: null, gio: null };

  function lang(text, cho) {
    goc.innerHTML = "";
    var p = el("p", "lang" + (cho ? " cho" : ""), cho ? "<span></span><span></span><span></span> " + esc(text) : esc(text));
    goc.appendChild(p);
  }

  function taiGio() {
    if (THU) return Promise.resolve(gioMau());
    if (!API) return Promise.resolve({ ok: false, error: "chua-mo" });
    return fetch(API + "?action=slots&topic=" + encodeURIComponent(CFG.topic) + "&_=" + Date.now())
      .then(function (r) { return r.json(); });
  }

  function gioMau() {
    var out = [], now = Date.now(), base = new Date(now + 86400e3);
    for (var d = 0; d < 9; d++) {
      if (d % 3 === 2) continue;
      [9, 10, 14, 15.5, 19].forEach(function (h, i) {
        if ((d + i) % 4 === 3) return;
        var day = new Date(base.getTime() + d * 86400e3);
        var k = vn(day).key;
        var t = new Date(k + "T00:00:00+07:00").getTime() + h * 3600e3;
        var len = (CFG.phutMau || 30) * 60e3;
        out.push({ start: new Date(t).toISOString(), end: new Date(t + len).toISOString() });
      });
    }
    return { ok: true, topic: { ten: CFG.tenMau || "", phut: CFG.phutMau || 30, gap: CFG.gapMau || "meet", diaDiem: "", cauHoi: "" }, slots: out };
  }

  function batDau() {
    lang(CHU.dangMo, true);
    taiGio().then(function (res) {
      if (!res || !res.ok) {
        lang(res && res.error === "closed" ? CHU.khep : res && res.error === "chua-mo" ? CHU.chuaMo : CHU.loiTai);
        return;
      }
      state.topic = res.topic;
      document.querySelectorAll('[data-hen="phut"]').forEach(function (x) { x.textContent = res.topic.phut + " phút"; });
      document.querySelectorAll('[data-hen="noi"]').forEach(function (x) { x.textContent = res.topic.gap === "meet" ? "Google Meet" : "Gặp trực tiếp"; });
      state.slots = res.slots.map(function (s) { return { start: new Date(s.start), end: new Date(s.end) }; });
      if (!state.slots.length) { lang(CHU.het); return; }
      ve();
    }).catch(function () { lang(CHU.loiTai); });
  }

  function nhomNgay() {
    var m = {}, order = [];
    state.slots.forEach(function (s) {
      var v = vn(s.start);
      if (!m[v.key]) { m[v.key] = { key: v.key, thu: v.thu, ngay: v.ngay, slots: [] }; order.push(v.key); }
      m[v.key].slots.push(s);
    });
    return order.map(function (k) { return m[k]; });
  }

  function ve() {
    goc.innerHTML = "";
    if (THU) goc.appendChild(el("p", "thu-xem", esc(CHU.thuXem)));
    goc.appendChild(el("p", "muigio", esc(lechGio ? CHU.gioKhac : CHU.gioVN)));

    var days = nhomNgay();
    goc.appendChild(el("p", "buoc", "Chọn ngày"));
    var hangNgay = el("div", "ngay");
    hangNgay.setAttribute("role", "group");
    hangNgay.setAttribute("aria-label", "Những ngày còn giờ trống");
    goc.appendChild(hangNgay);
    goc.appendChild(el("p", "buoc", "Chọn giờ")).style.marginTop = "30px";
    var luoi = el("div", "gio");
    goc.appendChild(luoi);
    var phieu = dungPhieu();
    goc.appendChild(phieu);

    days.forEach(function (d, i) {
      var b = el("button", null, "<small>" + d.thu + "</small><b>" + d.ngay + "</b>");
      b.type = "button";
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () { chonNgay(d, b); });
      hangNgay.appendChild(b);
      if (i === 0) chonNgay(d, b);
    });

    function chonNgay(d, btn) {
      state.ngay = d; state.gio = null; phieu.hidden = true;
      hangNgay.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === btn ? "true" : "false"); });
      luoi.innerHTML = "";
      d.slots.forEach(function (s) {
        var a = vn(s.start), z = vn(s.end);
        var html = "<b>" + a.gio + "</b><small>đến " + z.gio + "</small>";
        if (lechGio) html += "<small>bên bạn: " + fLocal.format(s.start) + "</small>";
        var b = el("button", null, html);
        b.type = "button";
        b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", function () {
          state.gio = s;
          luoi.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
          moPhieu(phieu, s);
        });
        luoi.appendChild(b);
      });
    }
  }

  function dungPhieu() {
    var q = (state.topic && state.topic.cauHoi) || CHU.cauHoi;
    var p = el("div", "phieu");
    p.hidden = true;
    p.innerHTML =
      '<div><p class="buoc">Giờ bạn chọn</p><p class="chon" id="chon"></p></div>' +
      '<form id="giu" novalidate>' +
      '<div><label for="ten">Tên của bạn</label><input id="ten" name="name" autocomplete="name" required></div>' +
      '<div><label for="email">Email <span>(thư mời sẽ gửi về đây)</span></label><input id="email" name="email" type="email" autocomplete="email" inputmode="email" required></div>' +
      '<div><label for="nhan">' + esc(q) + ' <span>(không bắt buộc)</span></label><textarea id="nhan" name="note"></textarea></div>' +
      '<input class="bay" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<div><button class="cta" type="submit">' + esc(CHU.giu) + ' <span>↗</span></button></div>' +
      '<p class="msg" id="msg" aria-live="polite"></p>' +
      "</form>";
    p.querySelector("form").addEventListener("submit", gui);
    return p;
  }

  function moPhieu(p, s) {
    var a = vn(s.start), z = vn(s.end);
    p.querySelector("#chon").innerHTML = esc(a.thu + ", ngày " + a.ngay) + "<em>từ " + a.gio + " đến " + z.gio + ", giờ Việt Nam</em>";
    p.querySelector("#msg").textContent = "";
    p.hidden = false;
    p.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function gui(e) {
    e.preventDefault();
    var f = e.target, btn = f.querySelector("button"), msg = f.querySelector("#msg");
    var data = { action: "book", topic: CFG.topic, start: state.gio.start.toISOString(),
      name: f.name.value.trim(), email: f.email.value.trim(), note: f.note.value.trim(), web: f.web.value };
    if (!data.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) { msg.textContent = CHU.sai; return; }
    btn.disabled = true;
    var cu = btn.innerHTML;
    btn.innerHTML = esc(CHU.dangGiu);
    msg.textContent = "";
    var p = THU
      ? new Promise(function (ok) { setTimeout(function () { ok({ ok: true, start: data.start, meet: "https://meet.google.com/thu-xem-mau", diaDiem: "" }); }, 900); })
      : fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(data) }).then(function (r) { return r.json(); });
    p.then(function (res) {
      if (res && res.ok) { xong(res, data); return; }
      btn.disabled = false; btn.innerHTML = cu;
      if (res && res.error === "taken") { msg.textContent = CHU.truocMat; setTimeout(batDau, 2600); }
      else if (res && res.error === "invalid") msg.textContent = CHU.sai;
      else if (res && res.error === "closed") lang(CHU.khep);
      else msg.textContent = CHU.loiGui;
    }).catch(function () { btn.disabled = false; btn.innerHTML = cu; msg.textContent = CHU.loiGui; });
  }

  function xong(res, data) {
    var a = vn(state.gio.start), z = vn(state.gio.end);
    var noi = res.meet
      ? 'Phòng Google Meet: <a href="' + esc(res.meet) + '" target="_blank" rel="noopener">' + esc(res.meet.replace(/^https?:\/\//, "")) + "</a>"
      : res.diaDiem ? "Gặp nhau tại: " + esc(res.diaDiem) : "";
    goc.innerHTML = "";
    var box = el("div", "xong");
    box.innerHTML =
      '<div class="thiep"><p class="c-top">Lịch hẹn của bạn</p>' +
      '<p class="c-ten">' + esc((state.topic && state.topic.ten) || "") + "</p>" +
      '<p class="c-khi">' + esc(a.thu + ", ngày " + a.ngay) + "<br>từ " + a.gio + " đến " + z.gio + ", giờ Việt Nam</p>" +
      (noi ? '<p class="c-noi">' + noi + "</p>" : "") + "</div>" +
      '<div class="loi"><p>' + esc(CHU.xong).replace("{email}", "<b>" + esc(data.email) + "</b>") + "</p>" +
      (CHU.xongKy ? '<p class="ky">' + esc(CHU.xongKy) + "</p>" : "") + "</div>";
    goc.appendChild(box);
    document.getElementById("dat").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* nền sáng mặc định, nút đổi nền */
  var root = document.documentElement, mode = document.getElementById("mode");
  function dat(toi) { root.setAttribute("data-mode", toi ? "dark" : "light"); if (mode) mode.textContent = toi ? "Nền sáng" : "Nền tối"; }
  try { dat(localStorage.getItem("nen") === "toi"); } catch (err) { dat(false); }   // dùng chung lựa chọn với hiên nhà
  if (mode) mode.addEventListener("click", function () {
    var toi = root.getAttribute("data-mode") !== "dark"; dat(toi);
    try { localStorage.setItem("nen", toi ? "toi" : "sang"); } catch (err) {}
  });

  /* hiện dần khi cuộn tới */
  root.classList.add("js");
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } });
  }, { threshold: .12 }) : null;
  document.querySelectorAll(".rv").forEach(function (x) {
    if (!io || x.closest(".hero")) { setTimeout(function () { x.classList.add("in"); }, 60); return; }   // màn đầu hiện ngay
    io.observe(x);
  });

  if (goc) batDau();
})();
