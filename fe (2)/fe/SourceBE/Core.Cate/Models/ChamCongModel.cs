using System;
using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Attributes;

namespace Core.Cate.Models
{
    public class ChamCongModel : BaseSearchModel
    {
        [CustomRequired]
        [CustomDisplayName("ID Nhân viên")]
        public int IDNV { get; set; }

        [CustomRequired]
        [CustomDisplayName("ID Ca")]
        public int IDCa { get; set; }

        [CustomRequired]
        [CustomDisplayName("Thời gian vào")]
        public DateTime TgVao { get; set; }

        [CustomDisplayName("Thời gian ra")]
        public DateTime? TgRa { get; set; }

        [CustomDisplayName("Mã NV chấm công")]
        public string MaNVCC { get; set; }

        public int TotalRow { get; set; }
    }
}
