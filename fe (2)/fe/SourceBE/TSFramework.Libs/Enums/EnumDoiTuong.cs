using System.ComponentModel;

namespace TSFramework.Core.Enums 
{
    public enum EnumDoiTuong
    { 
        // Cơ sở lưu trú
        [Description("CoSoLuuTru")] CoSoLuuTru,
        // Điểm mua sắm
        [Description("DiemMuaSam")] DiemMuaSam,
        // Điểm vui chơi
        [Description("DiemVuiChoi")] DiemVuiChoi,
        // Nhà hàng
        [Description("NhaHang")] NhaHang,
        // Đơn vị lữ hành
        [Description("DonViLuHanh")] DonViLuHanh,
        // Hướng dẫn viên
        [Description("HuongDanVien")] HuongDanVien,
        // Đơn vị cung câp
        [Description("DonViKhac")] DonViKhac,
        // Tài nguyên du lịch
        [Description("TaiNguyenDuLich")] TaiNguyenDuLich,
        // Tài nguyên du lịch văn hóa
        [Description("TaiNguyenDuLichVanHoa")] TaiNguyenDuLichVanHoa,
        // Sản phẩm du lịch
        [Description("SanPhamDuLich")] SanPhamDuLich
    }
}
