using System;
using TSFramework.Libs.Attributes;
using TSFramework.Libs.Models.Base;

namespace Core.Cate.Models
{
    public class NhanVienModel : BaseSearchModel
    {
        public int IDNV { get; set; }
        
        [CustomRequired]
        [CustomDisplayName("Mã nhân viên")]
        public string MaNV { get; set; }
        
        [CustomRequired]
        [CustomDisplayName("Họ")]
        public string HoNV { get; set; }
        
        [CustomRequired]
        [CustomDisplayName("Tên")]
        public string TenNV { get; set; }
        
        [CustomDisplayName("Giới tính")]
        public string GioiTinh { get; set; }
        
        [CustomDisplayName("Ngày sinh")]
        public DateTime? NgaySinh { get; set; }
        
        [CustomDisplayName("Địa chỉ")]
        public string DiaChi { get; set; }
        
        [CustomDisplayName("Số điện thoại")]
        public string SoDienThoai { get; set; }
        
        [CustomDisplayName("Email")]
        public string Email { get; set; }
        
        [CustomDisplayName("Phòng ban")]
        public int? IDPB { get; set; }

        [CustomDisplayName("Chức vụ")]
        public int? IDCV { get; set; }
        
        public byte Admin { get; set; }
        
        [CustomDisplayName("Trạng thái")]
        public int? IDTT { get; set; }
        
        [CustomDisplayName("Ngày vào làm")]
        public DateTime? NgayVaoLam { get; set; }
        
        public string PassWordHash { get; set; }

        public int TotalRow { get; set; }

        public string HoTen => HoNV + " " + TenNV;
    }
}
