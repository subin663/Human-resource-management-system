using System;
using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Attributes;

namespace Core.Cate.Models
{
    public class CaLamViecModel : BaseSearchModel
    {
        public int IDCa { get; set; }

        [CustomRequired]
        [CustomDisplayName("Tên ca")]
        public string TenCa { get; set; }

        [CustomDisplayName("Thời gian bắt đầu")]
        public TimeSpan? TgBD { get; set; }

        [CustomDisplayName("Thời gian kết thúc")]
        public TimeSpan? TgKT { get; set; }

        [CustomDisplayName("Hệ số lương tăng ca")]
        public double? HSLTangCa { get; set; }

        public int TotalRow { get; set; }
    }
}
