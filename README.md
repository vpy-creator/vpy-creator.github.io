# Ngôi nhà của Vũ Phi Yên · phiyenvu.com

Trang web cá nhân, dựng bằng HTML tĩnh trên GitHub Pages, mỗi căn phòng là một thư mục riêng. Tên miền chính là `phiyenvu.com` (file `CNAME`); địa chỉ `vpy-creator.github.io` và `my-treasure-map.vercel.app` đều chuyển hướng về đây.

## Cây thư mục

```
vpy-creator.github.io/
├── index.html              Hiên nhà (trang chủ)
├── assets/                 ảnh và nhạc của hiên nhà: bàn trà, chân dung, bìa sách (sach/), nhạc
├── phong-khach/            Phòng khách (bảng khóa học, tủ sách, cửa sổ, cây quà tặng, hộp thư)
├── phong-tuong-lai/        Phòng Tương lai (song ngữ Việt và Anh)
├── my-treasure-map/        My Treasure Map (trang khóa học)
│   ├── dau-cham-dau-tien/  món quà Dấu chấm đầu tiên (thiếp về Sheet, thư đúc kết gửi cho người làm)
│   ├── viet-cho-yen/       hộp thư của hành trình (vào tab "Thông điệp" cùng Sheet với món quà)
│   └── assets/
├── soul-of-life/           Soul of Life (trang khóa học, có form Đăng ký giữ chỗ và form Viết cho Yên)
├── hen/                    trang đặt lịch hẹn theo chủ đề (link riêng, không gắn vào trang nào)
│   ├── khung/              khung chung: dat-lich.css, dat-lich.js, cau-hinh.js (địa chỉ Apps Script)
│   └── <chủ-đề>-<mã>/      mỗi chủ đề một thư mục, tên có đuôi ngẫu nhiên cho khó đoán
├── tools/kiem-ga.sh        kiểm và gắn thẻ Google Analytics
├── .github/workflows/      workflow tự gắn thẻ Analytics cho trang mới
├── .nojekyll               GitHub Pages phục vụ file y nguyên, bỏ qua Jekyll
└── README.md
```

Địa chỉ khi lên mạng:

- Hiên nhà: `https://phiyenvu.com/`
- Phòng khách: `https://phiyenvu.com/phong-khach/`
- Phòng Tương lai: `https://phiyenvu.com/phong-tuong-lai/`
- My Treasure Map: `https://phiyenvu.com/my-treasure-map/`
- Dấu chấm đầu tiên: `https://phiyenvu.com/my-treasure-map/dau-cham-dau-tien/`
- Viết cho Yên (hộp thư hành trình): `https://phiyenvu.com/my-treasure-map/viet-cho-yen/` (tham số `?tu=dau-cham` hoặc `?tu=hanh-trinh` chọn sẵn lối vào)
- Soul of Life: `https://phiyenvu.com/soul-of-life/`

## Hậu trường: form nào đi về đâu

Website không có máy chủ riêng. Mọi form gửi JSON tới một Web App Apps Script, Apps Script ghi vào Google Sheet và gửi email. Có hai Apps Script:

| Form trên trang | Apps Script (script.google.com) | Google Sheet | Email |
|---|---|---|---|
| Thư ở Hiên nhà, Phòng khách, Phòng Tương lai, Soul of Life; form Đăng ký giữ chỗ Soul of Life | **Website Vũ Phi Yên - Hộp thư các phòng**, endpoint `.../AKfycbwmw1mWdW33.../exec` | **Website Vũ Phi Yên - Thư từ các phòng** (ID `1Qp3aThlNAn6xjb66ly8iCsHovT2q_GWdXVDJ1ULevuI`): tab "Tất cả" và một tab cho mỗi mã `phong` (`hien-nha`, `phong-khach`, `phong-tuong-lai`, `soul-of-life`, `soul-of-life-dang-ky`) | Báo về email của Yên, reply-to là người viết |
| Món quà Dấu chấm đầu tiên; hộp thư Viết cho Yên của My Treasure Map | **MTM Dau cham dau tien - nhan thiep**, endpoint `.../AKfycbyxJ0UFruthjMgBRSfPk.../exec` | **My Treasure Map · Dấu chấm đầu tiên (món quà)** (ID `1JwZ3W7WiFoBacseQhF9Lc2p5t1rjRG2S1jlARZwDBME`): tab "Thiếp nhận được", tab "Thông điệp", tab "Theo dõi đăng ký" | Thiếp: gửi thư đúc kết cho người làm. Thông điệp: báo về email của Yên, reply-to là người viết |

### Sổ theo dõi (nút "Báo cho tôi khi có gì mới" ở cuối Hiên nhà)

Cùng Apps Script **Hộp thư các phòng**, cùng Sheet **Thư từ các phòng**, nhưng gửi với `loai: "theo-doi"` nên đi vào tab **"Theo dõi"** (Thời gian, Email, Trang, Trạng thái, Mã hủy, Thư báo cuối). Người để lại email nhận ngay một lá thư xác nhận có đường dẫn hủy theo dõi (`.../exec?huy=<mã>`); nhấn vào là trạng thái đổi thành "Đã hủy". Email đã có trong sổ thì không ghi trùng. Yên không nhận email báo cho mỗi lần đăng ký; mở tab "Theo dõi" là thấy.

Gửi thư báo khi có quà mới, khóa học mới, sách mới:

1. Mở tab **"Thư báo"** của Sheet, thêm một dòng mới: *Mã đợt* (ví dụ `2026-12-sach-moi`), *Tiêu đề*, *Nội dung* (văn bản thường hoặc HTML). Hàm luôn lấy dòng cuối cùng.
2. Trong trình soạn Apps Script, chạy `guiThuBaoThu()` để nhận bản xem trước về email của mình.
3. Ưng rồi thì chạy `guiThuBao()`. Hàm gửi cho mọi người "Đang theo dõi" chưa nhận đợt này, tự thêm chân thư có dòng thôi nhận, và ghi mã đợt vào cột "Thư báo cuối" của từng người nên không ai nhận hai lần.
4. Tài khoản Gmail thường gửi được khoảng một trăm thư mỗi ngày qua Apps Script. Khi sổ đông hơn thế, hàm tự dừng lúc gần hết hạn mức và ghi vào Logger số người còn chờ; hôm sau chạy lại `guiThuBao()` là gửi tiếp cho đúng những người ấy.

Bản lưu mã của hai Apps Script nằm trong Dropbox:

- Hộp thư các phòng: `[PROJECT 67] Single page website/I am a futurist/hop-thu-Code.gs`
- Món quà và Viết cho Yên: `[PROJECT 37] Product sprint Flowcation/OUTPUT/MTM_22-11-2026/backend-apps-script/dau-cham-dau-tien.gs`

Sửa mã Apps Script: mở dự án trên script.google.com, dán mã mới, Lưu, rồi Deploy → Manage deployments → bút chì → Version: New version → Deploy. Làm vậy thì địa chỉ `/exec` giữ nguyên, các trang không phải sửa. Tạo "New deployment" sẽ sinh địa chỉ mới và phải thay vào các trang. Kiểm nhanh bản đang chạy: mở địa chỉ `/exec` trên trình duyệt, nó trả về `{"status":"ready","v":N}`; `v` tăng mỗi lần mã được sửa.

Đăng ký và thanh toán My Treasure Map đi qua trang Solo2OS (`gateway.solo2os.com/pay/...`), không qua Apps Script. Người đã đăng ký được theo dõi bằng tay trong tab "Theo dõi đăng ký" của Sheet món quà (cột trạng thái có danh sách chọn, khối Tổng quan tự đếm).

## Thêm một căn phòng mới

1. Tạo thư mục mới ở gốc, tên viết thường, gạch nối, không dấu: `hoc-cung-yen/`, `xem-phim/`.
2. Đặt trang của phòng tên `index.html` trong thư mục ấy; ảnh và nhạc của riêng phòng để trong `assets/` của chính thư mục đó, gọi bằng đường dẫn tương đối `assets/...`.
3. Nút về nhà trong phòng trỏ về `../`.
4. Mở `index.html` ở gốc, tìm căn phòng ấy trong bản vẽ ngôi nhà và trong phần "Lối lên tầng cao", đổi đường dẫn thành tên thư mục mới.
5. Nếu phòng có khung thư, chép khối `HOP_THU` ở cuối một trang có sẵn và đặt mã `phong` mới; Apps Script tự mở tab cho mã ấy.
6. Thẻ `og:image` và mọi đường dẫn tuyệt đối dùng `https://phiyenvu.com/...`.

## Cách đưa lên mạng

```
git add -A
git commit -m "Mô tả thay đổi"
git push
```

GitHub Pages tự dựng lại trong khoảng một phút. Bản làm việc trên máy của Yên là thư mục Dropbox `[PROJECT 67] Single page website/vpy-creator.github.io`.

## Trang đặt lịch hẹn (hen/)

Mỗi chủ đề hẹn (ví dụ các bạn Spiral-Up hỏi về hành trình, khách đặt buổi thôi miên) có một trang riêng trong `hen/`, đuôi thư mục ngẫu nhiên, gắn `noindex`, và không có lối vào từ trang nào khác của website. Danh sách đường dẫn đầy đủ nằm ở cột "Trang đặt lịch" trong Google Sheet **Sổ đặt lịch · Phi Yên** (tab "Chủ đề"), không ghi ở đây.

Hậu trường: Apps Script **Sổ đặt lịch · Phi Yên** gắn với chính Sheet ấy. Trang hỏi `?action=slots&topic=<mã>` để lấy giờ trống và gửi `action: "book"` để giữ chỗ. Yên mở giờ bằng cách tạo trong Google Calendar (tài khoản vuphiyen2013@gmail.com) một sự kiện tên `Mở · <mã chủ đề>`; script cắt khoảng ấy thành các buổi theo độ dài trong Sheet, bỏ giờ đã bận (kể cả lịch yen.vu@betterliving.edu.vn), tạo sự kiện có Google Meet hoặc địa điểm, gửi thư mời và một lá thư xác nhận tiếng Việt. Địa chỉ `/exec` của script nằm trong `hen/khung/cau-hinh.js`. Thêm `?thu=1` vào đường dẫn một trang hẹn để xem thử với giờ mẫu.

## Google Analytics

Mọi trang gắn cùng thẻ `G-NNE6620MNK`, đặt ngay sau `<meta charset="utf-8">`. Khi mở phòng mới, chép thẻ từ `index.html` của Hiên nhà; nếu quên, workflow `.github/workflows/google-analytics.yml` chạy `tools/kiem-ga.sh --gan` sau mỗi lần đẩy lên `main` và tự gắn. Kiểm trên máy: `bash tools/kiem-ga.sh`.

## Quà dưới gốc mộc lan

Trong `phong-khach/index.html`, mảng `QUA` giữ các gói quà, mảng `SACH` giữ những cuốn sách thắt nơ. Thêm một cuốn: đặt bìa 360 x 480 vào `phong-khach/assets/sach-qua/`, rồi thêm một dòng vào `SACH` (tên, tác giả, một câu giới thiệu, bìa, đường dẫn, độ nghiêng; bìa sáng màu thì thêm `chu` là màu chữ dát). Tuyệt đối không đặt link Phòng sách quý lên website, chỉ đặt link riêng của từng cuốn.

## Giọng văn

Mọi chữ tiếng Việt trên website viết theo giọng của Yên (skill `giong-yen`). Trước khi đẩy một trang có chữ mới, quét bằng `quet_giong.py` của skill ấy; lời brochure gốc, lịch học và danh mục sách được giữ nguyên.
