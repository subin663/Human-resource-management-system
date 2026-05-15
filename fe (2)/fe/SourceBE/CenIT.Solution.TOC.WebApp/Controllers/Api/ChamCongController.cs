using System;
using System.Collections.Generic;
using System.Web.Http;
using Core.Cate.Caches;
using Core.Cate.Models;
using TSFramework.Libs.Models.Base;

namespace CenIT.Solution.TOC.WebApp.Controllers.Api
{
    [RoutePrefix("api/chamcong")]
    public class ChamCongController : ApiController
    {
        private ChamCongCache _cache;
        private ChamCongCache Cache => _cache ?? (_cache = new ChamCongCache());

        [HttpPost]
        [Route("list")]
        public IHttpActionResult List([FromBody] BaseSearchModel searchModel)
        {
            try
            {
                if (searchModel == null) searchModel = new BaseSearchModel();

                // RBAC: Populate Scope from Claims
                var identity = User.Identity as System.Security.Claims.ClaimsIdentity;
                if (identity != null)
                {
                    var claimIdNv = identity.FindFirst("idnv");
                    var claimIdPb = identity.FindFirst("idpb");
                    var claimRole = identity.FindFirst("role");

                    if (claimIdNv != null) searchModel.RequestorIDNV = int.Parse(claimIdNv.Value);
                    if (claimIdPb != null) searchModel.RequestorIDPB = int.Parse(claimIdPb.Value);
                    if (claimRole != null) searchModel.RequestorRole = byte.Parse(claimRole.Value);
                }

                int totalRow;
                var list = Cache.Get(out totalRow, searchModel);

                return Ok(new
                {
                    data = list,
                    total = totalRow
                });
            }
            catch (Exception ex)
            {
                return Ok(new { success = false, message = ex.Message });
            }
        }

        [HttpPost]
        [Route("getbynhanvienid")]
        public IHttpActionResult GetByNhanVienID(int idnv)
        {
            try
            {
                var list = Cache.GetByNhanVienID(idnv);
                return Ok(new { success = true, data = list });
            }
            catch (Exception ex)
            {
                return Ok(new { success = false, message = ex.Message });
            }
        }

        [HttpPost]
        [Route("save")]
        public IHttpActionResult Save([FromBody] ChamCongModel model)
        {
            try
            {
                if (model == null)
                {
                    return Ok(new { success = false, message = "Invalid data" });
                }

                var result = Cache.Save(model);

                if (result > 0)
                {
                    return Ok(new
                    {
                        success = true,
                        message = result == 1 ? "Check-in successful" : "Check-out/Update successful",
                        data = new { result = result }
                    });
                }
                else
                {
                    return Ok(new { success = false, message = "Save failed" });
                }
            }
            catch (Exception ex)
            {
                return Ok(new { success = false, message = ex.Message });
            }
        }

        [HttpPost]
        [Route("delete")]
        public IHttpActionResult Delete(int idnv, int idca, DateTime tgvao)
        {
            try
            {
                var result = Cache.Delete(idnv, idca, tgvao);

                if (result > 0)
                {
                    return Ok(new
                    {
                        success = true,
                        message = "Deleted successfully"
                    });
                }
                else
                {
                    return Ok(new { success = false, message = "Delete failed or record not found" });
                }
            }
            catch (Exception ex)
            {
                return Ok(new { success = false, message = ex.Message });
            }
        }
    }
}
