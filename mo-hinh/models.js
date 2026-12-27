/* Danh mục Kho mô hình 3D. Mỗi mô hình là một tệp .js trong models/ (tạo từ .glb bằng tools/them-mo-hinh.py) để mở được khi không có máy chủ web. */
window.VIZ3D_SUBJECTS = { "khtn": { "name": "Khoa học tự nhiên", "color": "#33cf74" } };
(function () {
  var K = 'Kho Anatomy-3D-Models, tự dựng bằng Three.js', A = 'Kho Anatomy-3D-Models, có phần từ Anatomy Việt 3.3.0';
  var TB = { 'Chất tế bào': 'Tế bào chất', 'Thể tích và mặt cắt chất tế bào': 'Tế bào chất', 'cytoplasm-surface': 'Tế bào chất', 'wall-surface': 'Thành tế bào', 'membrane-surface': 'Màng tế bào', 'Màng ngoài và viền mặt cắt': 'Màng tế bào' };
  function M(id, title, bai, desc, mb, credit, tags, map) { return { id: id, title: title, subject: 'khtn', grade: 'KHTN 6 · ' + bai, desc: desc, file: 'models/' + id + '.glb', cover: 'thumbs/' + id + '.jpg', credit: credit, mb: mb, tags: tags, nameMap: map }; }
  window.VIZ3D_MODELS = [
    M('cell-shapes', 'Hình dạng một số loại tế bào', 'Bài 18', 'Bốn mẫu ở Hình 18.1: tế bào da, tế bào thần kinh, tế bào vi khuẩn và tế bào lá cây. Mô hình phóng đại, không cùng tỉ lệ.', '19 MB', K, 'da thần kinh vi khuẩn lá'),
    M('animal-cell', 'Tế bào động vật cắt hở', 'Bài 19', 'Màng tế bào, tế bào chất, nhân, ti thể và các bào quan trong tế bào động vật.', '2,6 MB', K, 'nhân ti thể màng', TB),
    M('plant-cell', 'Tế bào thực vật cắt hở', 'Bài 19', 'Thành tế bào, màng tế bào, nhân, lục lạp và không bào lớn trong tế bào thực vật.', '1,1 MB', K, 'lục lạp không bào thành', TB),
    M('human-tissues', 'Một số mô ở cơ thể người', 'Bài 23', 'Mô liên kết, mô cơ và mô biểu bì, kèm vị trí trên cơ thể.', '4,2 MB', A, 'mô cơ biểu bì liên kết'),
    M('plant-tissues', 'Một số mô ở cơ thể thực vật', 'Bài 23', 'Mô biểu bì, mô mạch gỗ và mô mạch rây.', '1,7 MB', K, 'mạch gỗ mạch rây'),
    M('human-organs', 'Một số cơ quan ở cơ thể người', 'Bài 23', 'Não, tim, phổi, gan, dạ dày, thận, ruột trong đầu và thân người.', '3,1 MB', K, 'tim phổi gan não thận'),
    M('stomach', 'Dạ dày', 'Bài 23', 'Dạ dày cùng đoạn cuối thực quản và đầu tá tràng.', '1 MB', K, 'tiêu hoá'),
    M('respiratory-system', 'Hệ hô hấp ở cơ thể người', 'Bài 23', 'Mũi, họng, thanh quản, khí quản, phế quản và phổi.', '1,3 MB', K, 'phổi khí quản'),
    M('flowering-tree', 'Một số cơ quan ở thực vật có hoa', 'Bài 23', 'Rễ, thân, lá, hoa và quả của cây cam.', '1,7 MB', K, 'rễ thân lá hoa quả cam')
  ];
  window.VIZ3D_MODELS[0].featured = true;
})();
