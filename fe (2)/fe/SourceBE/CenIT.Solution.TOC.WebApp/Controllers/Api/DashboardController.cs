using System;
using System.Web.Http;
using Core.Cate.Biz;

namespace CenIT.Solution.TOC.WebApp.Controllers.Api
{
    [RoutePrefix("api/dashboard")]
    public class DashboardController : ApiController
    {
        private DashboardBiz _biz = new DashboardBiz();

        [HttpGet]
        [Route("summary")]
        public IHttpActionResult GetSummary()
        {
            try
            {
                var data = _biz.GetStatistics();
                return Ok(new
                {
                    success = true,
                    data = data
                });
            }
            catch (Exception ex)
            {
                return Ok(new { success = false, message = ex.Message });
            }
        }
    }
}
