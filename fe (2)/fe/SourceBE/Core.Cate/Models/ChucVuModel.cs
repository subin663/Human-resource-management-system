using System;
using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Attributes;

namespace Core.Cate.Models
{
    public class ChucVuModel : BaseSearchModel
    {
        public int IDCV { get; set; }

        [CustomRequired]
        [CustomDisplayName("Tên chức vụ")]
        public string TenCV { get; set; }

        [CustomDisplayName("Lương cơ bản")]
        public decimal? LuongCB { get; set; }

        public int TotalRow { get; set; }
    }
}
