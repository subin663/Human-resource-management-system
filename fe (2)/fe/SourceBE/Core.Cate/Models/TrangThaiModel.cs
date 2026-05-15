using System;
using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Attributes;

namespace Core.Cate.Models
{
    public class TrangThaiModel : BaseSearchModel
    {
        public int IDTT { get; set; }

        [CustomRequired]
        [CustomDisplayName("Tên trạng thái")]
        public string TenTT { get; set; }

        public int TotalRow { get; set; }
    }
}
