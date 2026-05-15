using System;
using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Attributes;

namespace Core.Cate.Models
{
    public class QTLuongModel : BaseSearchModel
    {
        [CustomRequired]
        [CustomDisplayName("ID Nhân viên")]
        public int IDNV { get; set; }

        [CustomRequired]
        [CustomDisplayName("ID Chức vụ")]
        public int IDCV { get; set; }

        [CustomRequired]
        [CustomDisplayName("Ngày bắt đầu")]
        public DateTime NgayBD { get; set; }

        // START: Display & Calculation Fields (Mapped in Biz)
        public string MaNV { get; set; }
        public string TenNV { get; set; }
        public string TenChucVu { get; set; }
        public int? IDPB { get; set; } // Added for RBAC

        public decimal LuongCB { get; set; }

        public decimal TongPhuCap { get; set; }
        public decimal PhuCapAnTrua { get; set; }
        public decimal PhuCapXangXe { get; set; }
        public decimal PhuCapDienThoai { get; set; }

        public decimal TienPhat { get; set; }
        public int SoPhutDiTre { get; set; }
        public decimal PhatNghiKhongPhep { get; set; }
        public decimal KhauTruDeadline { get; set; }

        public decimal ThucLanh { get; set; }
        public decimal TongThuNhap { get; set; }
        // END: Display & Calculation Fields

        public int TotalRow { get; set; }
    }

}
