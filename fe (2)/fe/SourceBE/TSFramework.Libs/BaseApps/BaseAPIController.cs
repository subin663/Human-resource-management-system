using System.Web.Http;
using TSFramework.Libs.Attributes;

namespace TSFramework.Libs.BaseApps
{
    [CustomApiAuthorize]
    [ApiActionFilter]
    public class BaseApiController : ApiController
    {
    }
}