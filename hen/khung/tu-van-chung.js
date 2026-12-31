/* Phần dùng chung cho trang hẹn tư vấn riêng và sổ hẹn của Yên.
   Một giờ hẹn được gọi bằng mã "YYYYMMDD-k", k là khung giờ trong ngày (0..3). */
window.TV = (function () {
  "use strict";
  var GIO = [
    { a: "08:30", b: "10:00", buoi: "Buổi sáng" },
    { a: "10:15", b: "11:45", buoi: "Buổi sáng" },
    { a: "13:30", b: "15:00", buoi: "Buổi chiều" },
    { a: "15:15", b: "16:45", buoi: "Buổi chiều" }
  ];
  var THU = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  /* Lịch mặc định: thứ Ba và thứ Tư mở buổi chiều, thứ Bảy mở buổi sáng; buổi còn lại của ba ngày ấy hiện là kín. */
  var MAC_DINH = { 2: [2, 3], 3: [2, 3], 6: [0, 1] };
  var SO_NGAY = 61;                 // lịch mặc định bao trùm khoảng hai tháng tới
  var SOM_NHAT = 12 * 3600e3;       // giờ hẹn phải cách hiện tại ít nhất nửa ngày

  function homNayVN() {
    var p = {};
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit" })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return Date.UTC(+p.year, +p.month - 1, +p.day);
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function ngayTu(utc) {
    var d = new Date(utc);
    var y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, dd = d.getUTCDate();
    return { key: "" + y + pad(m) + pad(dd), iso: y + "-" + pad(m) + "-" + pad(dd), wd: d.getUTCDay(), thu: THU[d.getUTCDay()], ngay: dd + "/" + m, nam: y };
  }
  function ngayCuaKey(key) {
    return ngayTu(Date.UTC(+key.slice(0, 4), +key.slice(4, 6) - 1, +key.slice(6, 8)));
  }
  function slot(id) {
    var m = /^(\d{8})-([0-3])$/.exec(id || "");
    if (!m) return null;
    var n = ngayCuaKey(m[1]), g = GIO[+m[2]];
    return {
      id: id, k: +m[2], ngay: n, gio: g,
      start: Date.parse(n.iso + "T" + g.a + ":00+07:00"),
      end: Date.parse(n.iso + "T" + g.b + ":00+07:00")
    };
  }
  function cacNgay(soNgay) {
    var t0 = homNayVN(), out = [];
    for (var i = 0; i <= (soNgay || SO_NGAY); i++) out.push(ngayTu(t0 + i * 86400e3));
    return out;
  }
  function trung(s, ban) {
    for (var i = 0; i < (ban || []).length; i++) if (s.start < ban[i][1] && s.end > ban[i][0]) return true;
    return false;
  }
  function quaSom(s) { return s.start < Date.now() + SOM_NHAT; }
  function quaGio(s) { return s.start < Date.now(); }   // link riêng: Yên mở giờ nào thì giờ ấy chọn được, miễn là chưa trôi qua

  /* Link riêng: tên người nhận, người chốt lịch (r: "yen" hoặc "ha"), giờ mở (s) và giờ hiện là đã bận (b),
     gói thành một chuỗi base64url. */
  function goi(o) {
    var s = JSON.stringify({ n: o.n || "", r: o.r === "ha" ? "ha" : "yen", s: o.s || [], b: o.b || [] });
    var b = btoa(unescape(encodeURIComponent(s)));
    return b.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function mo(chuoi) {
    try {
      var b = String(chuoi).replace(/-/g, "+").replace(/_/g, "/");
      while (b.length % 4) b += "=";
      var o = JSON.parse(decodeURIComponent(escape(atob(b))));
      var hop = function (a) { return (a || []).filter(function (x) { return !!slot(x); }); };
      return { n: String(o.n || "").slice(0, 80), r: o.r === "ha" ? "ha" : "yen", s: hop(o.s), b: hop(o.b) };
    } catch (e) { return null; }
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  return { GIO: GIO, THU: THU, MAC_DINH: MAC_DINH, SO_NGAY: SO_NGAY, slot: slot, cacNgay: cacNgay, ngayCuaKey: ngayCuaKey, trung: trung, quaSom: quaSom, quaGio: quaGio, goi: goi, mo: mo, esc: esc };
})();
