using System;
using System.Collections.Generic;
using System.Web.Http;
using Core.Cate.Caches;
using Core.Cate.Models;
using TSFramework.Libs.Models.Base;

namespace CenIT.Solution.TOC.WebApp.Controllers.Api
{
    [RoutePrefix("api/nhanvien")]
    public class NhanVienController : ApiController
    {
        private NhanVienCache _cache;
        private NhanVienCache Cache => _cache ?? (_cache = new NhanVienCache());

        // Lấy danh sách (Theo yêu cầu Frontend - POST để gửi SearchModel)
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
                var employees = Cache.Get(out totalRow, searchModel);

                return Ok(new
                {
                    data = employees,
                    total = totalRow
                });
            }
            catch (Exception ex)
            {
                return Ok(new { success = false, message = ex.Message });
            }
        }

        [HttpPost]
        [Route("getbyid")]
        public IHttpActionResult GetByID(int id)
        {
            try
            {
                var employee = Cache.GetById(id);

                if (employee != null)
                {
                    return Ok(new { success = true, data = employee });
                }
                else
                {
                    return Ok(new { success = false, message = "Employee not found" });
                }
            }
            catch (Exception ex)
            {
                return Ok(new { success = false, message = ex.Message });
            }
        }

        [HttpPost]
        [Route("save")]
        public IHttpActionResult Save([FromBody] NhanVienModel model)
        {
            try
            {
                if (model == null)
                {
                    return Ok(new { success = false, message = "Invalid data" });
                }

                var result = Cache.Save(model);

                if (result == -9)
                {
                    return Ok(new { success = false, message = "Employee code (MaNV) already exists" });
                }
                else if (result > 0)
                {
                    return Ok(new
                    {
                        success = true,
                        message = model.IDNV == 0 ? "Created successfully" : "Updated successfully",
                        data = new { idnv = result }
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
        public IHttpActionResult Delete(int id)
        {
            try
            {
                var result = Cache.Delete(id);

                if (result > 0)
                {
                    return Ok(new
                    {
                        success = true,
                        message = "Deleted successfully",
                        data = new { idnv = result }
                    });
                }
                else
                {
                    return Ok(new { success = false, message = "Delete failed" });
                }
            }
            catch (Exception ex)
            {
                return Ok(new { success = false, message = ex.Message });
            }
        }
    }
}
