# Nối website với Google Sheets và Google Drive

Làm một lần, khoảng 15 phút, trên máy tính. Nên dùng một Gmail riêng cho lớp, để đủ 15 GB và không lẫn với thư cá nhân.

## A. Tạo máy chủ trên Google
**Bước 1. Mở trang mã.** Đăng nhập Gmail của lớp trên trình duyệt (chỉ đăng nhập một tài khoản, tránh nhầm). Mở https://script.google.com, bấm **Dự án mới**.

**Bước 2. Dán mã.** Vào thư mục `RIENG-TU`, bấm chuột phải tệp `Code-cai-dat.gs`, chọn **Mở bằng** > **Notepad**. Bấm Ctrl+A rồi Ctrl+C. Sang trang mã, bấm vào khung mã, Ctrl+A, Ctrl+V, rồi Ctrl+S để lưu. Phải xoá sạch dòng `function myFunction() {` có sẵn: dòng 1 sau khi dán phải bắt đầu bằng `/* Mã dán vào Apps Script`. Nếu còn, Google sẽ báo "Không tìm thấy hàm tập lệnh: doGet".

**Bước 3. Chạy cài đặt.** Trên thanh công cụ, ở ô chọn hàm, chọn **caiDatLopHoc**, bấm **Chạy**. Google hỏi quyền:
- Bấm **Xem lại quyền**, chọn Gmail của lớp.
- Nếu hiện "Google chưa xác minh ứng dụng này": bấm **Nâng cao**, rồi bấm dòng **Đi tới ... (không an toàn)**. Google báo vậy với mọi mã tự viết; đây là mã của chính thầy/cô.
- Bấm **Cho phép** (nếu có ô vuông thì chọn hết).

Chờ đến khi nhật ký phía dưới hiện "Xong" và "Số tài khoản: 102" (100 học sinh, 1 tài khoản thử, 1 giáo viên).

**Bước 4. Triển khai.** Bấm **Triển khai** > **Tuỳ chọn triển khai mới**. Bấm hình bánh răng, chọn **Ứng dụng web**. Chọn đúng hai ô:
- Thực thi dưới tên: **Tôi**
- Người có quyền truy cập: **Bất kỳ ai** (KHÔNG chọn "Bất kỳ ai có Tài khoản Google")

Bấm **Triển khai**, chép địa chỉ kết thúc bằng `/exec`. Thử ngay: dán địa chỉ vào một cửa sổ ẩn danh, thấy dòng "Địa chỉ nhận phiếu đang hoạt động" là đúng. Nếu Google bắt đăng nhập thì ô thứ hai chọn chưa đúng.

**Bước 5. Nối website.** Mở `web/nhiem-vu/cau-hinh.js` bằng Notepad, dán địa chỉ vào giữa hai dấu nháy rồi lưu:
`window.DIA_CHI_NOP = 'https://script.google.com/macros/s/.../exec';`

**Bước 6. Kiểm tra.** Mở lại `web/index.html`:
1. Đăng nhập giáo viên, đổi mật khẩu.
2. Đăng nhập tài khoản học sinh thử (xem `RIENG-TU/DOC-TRUOC.txt`), làm Bài 18, nộp một phiếu, gửi một ảnh.
3. Mở Google Drive của lớp, vào **Phieu hoc tap KHTN 6**: có phiếu PDF, có ảnh, bảng **Lop hoc KHTN 6** trang BaiLam có thêm một dòng.
4. Kiểm tra xong, vào Quản lí lớp học > lớp Thử > Tài khoản, bấm **Khoá** tài khoản thử, vì mật khẩu của nó rất dễ đoán.

Dữ liệu dùng thử trên máy trước đó không tự chuyển lên Google. Cài đặt bài học (hạn, mở luyện tập) và câu hỏi tự sửa cần làm lại sau khi nối.

## B. Đưa website lên mạng
Chỉ chép thư mục `web`. KHÔNG chép `RIENG-TU`: trong đó có họ tên, ngày sinh học sinh và mật khẩu ban đầu.
Trước khi công khai, hỏi quyền dùng lưới cơ thể người (Anatomy Việt) và Giơ Thẻ.

## Dữ liệu nằm ở đâu
Bảng `Lop hoc KHTN 6`:
- TaiKhoan: danh sách, ngày sinh, khoá hay không. Mật khẩu học sinh đã đổi được mã hoá, không ai đọc được.
- BaiHoc, CauHoi: sửa ở thẻ Bài học trên website, không cần sửa trong bảng.
- BaiLam: mỗi lần nộp một dòng, có điểm và chi tiết từng câu.
- ChuanBi: em nào đã xem bài, nộp phiếu, gửi ảnh.
Ảnh chuẩn bị: Drive, `Phieu hoc tap KHTN 6` / `bai-chuan-bi` / bài / lớp. Phiếu PDF: `Phieu hoc tap KHTN 6` / bài / lớp.
Thư mục và bảng để riêng tư, đừng bật chia sẻ công khai. Riêng ảnh minh hoạ câu hỏi (`anh-cau-hoi`) ai có liên kết cũng xem được.

## Đồng bộ về máy
- Bản chạy trên máy có nút **Đồng bộ dữ liệu** trên thanh trên cùng. Bấm là tải toàn bộ danh sách, câu hỏi, bài làm, ảnh và phiếu về máy; lần sau chỉ tải thêm ảnh, phiếu mới.
- Đã đồng bộ thì mất mạng vẫn xem được điểm, ảnh, thống kê, nhưng chưa sửa được.
- **Lưu tệp .zip**: bảng Excel, ảnh và phiếu xếp theo bài, theo lớp. Dữ liệu đồng bộ nằm trong trình duyệt, xoá lịch sử duyệt web có thể mất, nên thỉnh thoảng lưu tệp .zip.
- Máy dùng chung: xong việc bấm **Xoá khỏi máy này**.

## Khi cần
- Học sinh quên mật khẩu: Quản lí lớp học > Tài khoản > Đổi 4 số khác, rồi đọc số mới cho em. Lộ cả danh sách: chạy hàm `doiHetMatKhau4So` trong trang mã Google.
- Giáo viên quên mật khẩu: trong trang mã Google, sửa mật khẩu mới trong hàm `datLaiMatKhauGV` rồi chạy hàm đó.
- Tài khoản thử thuộc lớp "Thử": không bắt đổi mật khẩu, làm bài không giới hạn số lần, không tính vào thống kê chung và không có trong Giơ Thẻ.
- Sửa mã về sau: **Triển khai** > **Quản lý bản triển khai** > sửa > **Phiên bản mới**, địa chỉ giữ nguyên.
- Mất mạng khi đang dạy: máy đã đăng nhập giáo viên vẫn vào mô phỏng được. Máy chưa đăng nhập: ở màn đăng nhập bấm "Vào xem mô phỏng".

## Thêm phiếu cho bài khác
Chép `nhiem-vu/bai-18` thành thư mục mới, thay `nen.js` (ảnh trang PDF) và danh sách ô trong `index.html`, ghi `"nhiemVu": "nhiem-vu/<bài>/index.html"` cho bài đó trong `tools/menu.json` rồi chạy `python3 tools/build.py`. Bài chưa có phiếu thì học sinh thấy "Cô sẽ đưa lên sau".
