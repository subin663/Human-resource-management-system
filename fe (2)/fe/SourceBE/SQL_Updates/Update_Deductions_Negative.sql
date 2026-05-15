-- 1. Cập nhật các khoản Phạt thành số Âm
UPDATE PhuCap 
SET DonGiaPC = -ABS(DonGiaPC) 
WHERE (TenPC LIKE N'%Phạt%' OR TenPC LIKE N'%Khấu trừ%');

-- 2. Kiểm tra lại dữ liệu
SELECT * FROM PhuCap;

-- 3. (Quan trọng) Đảm bảo nhân viên đã được gán chức vụ và phụ cấp
-- Kiểm tra NV01 đã có IDCV (để tính lương cơ bản) chưa
SELECT MaNV, TenNV, IDCV FROM NhanVien WHERE MaNV = 'nv01';

-- Kiểm tra NV01 đã có số lượng phụ cấp (trong bảng NV_PC) chưa
SELECT nv.MaNV, pc.TenPC, nvpc.SoLuongPC 
FROM NV_PC nvpc
JOIN NhanVien nv ON nv.IDNV = nvpc.IDNV
JOIN PhuCap pc ON pc.IDPC = nvpc.IDPC
WHERE nv.MaNV = 'nv01';
