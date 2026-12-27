# Website Mô phỏng KHTN 6 (kiểu VIZ3D Lab)

Mở: bấm đúp `index.html` hoặc biểu tượng trên màn hình nền. Không cần mạng.
Phím tắt: M ẩn/hiện danh sách, [ và ] chuyển bài, giữ T mở hoặc ẩn Giơ Thẻ.

## Đăng nhập, lớp học
- Học sinh: mã số học sinh và mật khẩu 4 số giáo viên phát (Quản lí lớp học, thẻ Tài khoản, nút Xuất danh sách mật khẩu). Giáo viên: thẻ Giáo viên ở màn đăng nhập, vào thẳng mô phỏng.
- Trên cùng có ba nút: Quản lí lớp học (điểm, chuẩn bị bài, tài khoản, xuất Excel) Bài học (mở bài, hạn nộp, nhập đề) và Đồng bộ dữ liệu (tải hết về máy). Thẻ Thống kê nằm trong Quản lí lớp học.
- Chưa nối Google thì website chạy chế độ dùng thử: dữ liệu chỉ ở máy này. Nối Google: xem `HUONG-DAN-GOOGLE-DRIVE.md`.
- Thư mục `RIENG-TU` cạnh thư mục web có thông tin học sinh, không đưa lên mạng.
- Hai lớp 6/8, 6/9 tự có trong Giơ Thẻ, số thẻ là số thứ tự. Lớp Giơ Thẻ đã có cùng tên thì giữ nguyên.

## Nội dung soạn sẵn cho Bài 18, 19, 20, 21, 23, 24
- Chuẩn bị bài: lời dặn và phiếu điền trực tiếp (`nhiem-vu/bai-NN/`), in ra giấy được. Phiếu Bài 18, 19 (hai phần), 20 (hai phần), 21 là phiếu của giáo viên; phiếu 23, 24 do Claude soạn. Bài có hai phiếu thì bấm tên phiếu ở trên cùng để chuyển.
- Luyện tập sau giờ: Bài 18, 19, 20, 21 dùng câu của giáo viên (5, 7, 5, 7 câu); câu Claude soạn cho bốn bài này để tắt, bật lại ở thẻ Bài học, Sửa câu. Bài 23, 24 dùng câu Claude soạn. 15 phút, làm 2 lần. Ban đầu chỉ Bài 18 được mở.
- Xem bài chuẩn bị của học sinh: Quản lí lớp học, thẻ **Bài chuẩn bị**. Chọn lớp, chọn bài, bấm tên em; phím mũi tên trái, phải để lật từng em.
- Màn hình học sinh: một trang duy nhất, xếp theo bài, mỗi bài có thẻ Chuẩn bị bài và thẻ Luyện tập.
- Quét thẻ trong giờ: 8 câu mỗi bài trong Giơ Thẻ, tên có chữ "(quét thẻ)". Đang ở bài nào thì giữ T, đề bài đó được chọn sẵn.
- Xem và in toàn bộ đề, đáp án, gợi ý đáp án phiếu: `RIENG-TU/De-va-dap-an.html`.

## Thêm hoặc sửa bài
1. Chép tệp bài vào thư mục `bai/` (tên không dấu, không khoảng trắng, ví dụ `bai-20.html`).
2. Mở `tools/menu.json`: thêm bài vào `lessons` (`file` là đường dẫn tính từ thư mục này, ví dụ `bai/bai-20.html`), rồi xếp mã bài vào chương trong `menu`.
   `kind`: mp mô phỏng, th thực hành, tm thuyết minh (video), tc trò chơi, mh mô hình, qt quy trình. `so` là số bài trong SGK; mục có `so` sẽ có hai thẻ Học sinh và Giáo viên.
   `nhiemVu` là màn hình của học sinh: ghi tên tệp, ví dụ `"nhiem-vu/bai-19/index.html"`, hoặc ghi danh sách `[["Tên nhiệm vụ", "Hướng dẫn"], ...]`. Để `[]` thì hiện "Chưa có nhiệm vụ".
3. Chạy `python3 tools/build.py` để tạo lại `index.html`. Đừng sửa tay `index.html`.

Phiếu học tập và nơi nhận bài: xem `HUONG-DAN-GOOGLE-DRIVE.md`.

Đổi tên website, lời giới thiệu, ảnh và khối tên ở trang chủ: các mục đầu của `tools/menu.json`.
Thêm mô hình: `python3 tools/them-mo-hinh.py ten.glb`, rồi thêm một dòng vào `mo-hinh/models.js`.

## Giơ Thẻ (trò chơi trắc nghiệm)
- Soạn đề, lớp, in thẻ: nút "Giơ Thẻ" cuối danh sách bên trái. Khi đang dạy: giữ phím T khoảng nửa giây, giữ T lần nữa để về bài. Trong lúc chơi, bấm nhanh T vẫn là thêm 10 giây.
- Đặt tên đề có chữ "Bài 18" thì đang ở Bài 18 giữ T, đề đó được chọn sẵn.
- Đề, lớp, kết quả nằm trong trình duyệt đang dùng. Đổi máy hoặc đổi trình duyệt: Giơ Thẻ, Cài đặt, Tải file sao lưu rồi Khôi phục.
- Có bản Giơ Thẻ mới: `python3 tools/gan-phim-T.py "đường dẫn tệp mới"` rồi `python3 tools/build.py`.
- Thêm hoặc lưu đè tệp bài: chạy `python3 tools/gan-phim-T.py` để bài đó nhận phím T. Gỡ khỏi mọi bài: thêm `--go`.

## Lưu ý
- Mọi tệp bài nằm trong `bai/`, nên chép hoặc dời cả thư mục website đi đâu cũng chạy. Đừng đổi tên tệp trong `bai/`. Lưu đè đúng tên cũ thì website có ngay bản mới.
- Khung trang, trình xem mô hình lấy từ bộ mẫu VIZ3D Lab, giấy phép MIT, © 2026 Nguyễn Cảnh Lâm. Giữ tệp `LICENSE`, `assets/viz3d/THREE_LICENSE.txt` và `design/fonts/OFL-*.txt`.
- Đã khác mẫu: bỏ nút Chú thích (các bài ở đây không nhận lệnh đó); mô hình lưu dạng .js để mở được khi bấm đúp.
- Lưới cơ thể người lấy từ Anatomy Việt 3.3.0: kiểm tra quyền sử dụng trước khi đưa lên mạng.
- Website chạy trên Cloudflare, mỗi tệp tối đa 25 MiB. Thêm hoặc thay tệp trong `bai/` xong thì chạy `python3 tools/tach-tep-lon.py`: bài HTML quá lớn được tách thành các tệp `bai-NN.phan-N.js` (giữ nguyên chất lượng), video quá lớn thì công cụ báo để nén lại. Khi chép một bài đã tách, chép cả các tệp `.phan-N.js`.
