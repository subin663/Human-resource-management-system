using System;
using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Attributes;

namespace Core.Cate.Models
{
    public class NV_PCModel : BaseSearchModel
    {
        [CustomRequired]
        [CustomDisplayName("ID Nhân viên")]
        public int IDNV { get; set; }

        [CustomRequired]
        [CustomDisplayName("ID Phụ cấp")]
        public int IDPC { get; set; }

        [CustomRequired]
        [CustomDisplayName("Ngày phụ cấp")]
        public DateTime NgayPC { get; set; }

        [CustomDisplayName("Số lượng phụ cấp")]
        public int? SoLuongPC { get; set; }

        public int TotalRow { get; set; }
    }
}
