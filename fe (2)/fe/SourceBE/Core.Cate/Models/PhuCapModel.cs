using System;
using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Attributes;

namespace Core.Cate.Models
{
    public class PhuCapModel : BaseSearchModel
    {
        public int IDPC { get; set; }

        [CustomRequired]
        [CustomDisplayName("Tên phụ cấp")]
        public string TenPC { get; set; }

        [CustomDisplayName("Đơn giá phụ cấp")]
        public decimal? DonGiaPC { get; set; }

        [CustomDisplayName("Đơn vị tiền")]
        public string DonViTien { get; set; }

        [CustomDisplayName("Mô tả")]
        public string MoTaPC { get; set; }

        public int TotalRow { get; set; }
    }
}
