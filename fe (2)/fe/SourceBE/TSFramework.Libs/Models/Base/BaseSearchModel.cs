using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace TSFramework.Libs.Models.Base
{
    public class BaseSearchModel
    {
        public int PageIndex { get; set; } = 1;
        public int PageSize { get; set; } = 20;
        public string Keywords { get; set; }
        public string Search { get; set; }

        // RBAC Context properties for data scope filtering
        public int? RequestorIDNV { get; set; }
        public int? RequestorIDPB { get; set; }
        public int? RequestorRole { get; set; }

        public string Order { get; set; }
        public string OrderDir { get; set; }
        public int StartIndex { get; set; }
    }
}
