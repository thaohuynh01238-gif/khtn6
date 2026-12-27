/* Chỉ khi mở bằng tệp trên máy giáo viên: nạp danh sách và máy chủ dùng thử từ thư mục RIENG-TU nằm NGOÀI thư mục website. */
if (location.protocol === 'file:') document.write('<script src="../RIENG-TU/du-lieu.js"><\/script><script src="../RIENG-TU/may-thu.js"><\/script>');
