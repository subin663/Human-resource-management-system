using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Attributes;

namespace Core.Cate.Models
{
    public class PhongBanModel : BaseSearchModel
    {
        public int IDPB { get; set; }

        [CustomRequired]
        [CustomDisplayName("Mã phòng ban")]
        public string MaPB { get; set; }

        [CustomRequired]
        [CustomDisplayName("Tên phòng ban")]
        public string TenPB { get; set; }

        [CustomDisplayName("Mô tả")]
        public string MoTaPB { get; set; }

        public int TotalRow { get; set; }
    }
}
