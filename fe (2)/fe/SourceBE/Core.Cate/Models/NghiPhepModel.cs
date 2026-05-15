using System;
using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Attributes;

namespace Core.Cate.Models
{
    public class NghiPhepModel : BaseSearchModel
    {
        [CustomRequired]
        [CustomDisplayName("ID Nhân viên")]
        public int IDNV { get; set; }

        [CustomRequired]
        [CustomDisplayName("Ngày bắt đầu")]
        public DateTime NgayBD { get; set; }

        [CustomDisplayName("Ngày kết thúc")]
        public DateTime? NgayKT { get; set; }

        [CustomDisplayName("Lý do")]
        public string LyDo { get; set; }

        [CustomDisplayName("Mã NV duyệt")]
        public string MANVDuyet { get; set; }

        [CustomDisplayName("Duyệt")]
        public byte? Duyet { get; set; }

        public int TotalRow { get; set; }
    }
}
