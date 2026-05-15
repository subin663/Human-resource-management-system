using System;
using System.Collections.Generic;
using System.Web.Http;
using Core.Cate.Caches;
using Core.Cate.Models;
using TSFramework.Libs.Models.Base;

namespace CenIT.Solution.TOC.WebApp.Controllers.Api
{
    [RoutePrefix("api/chucvu")]
    public class ChucVuController : ApiController
    {
        private ChucVuCache _cache;
        private ChucVuCache Cache => _cache ?? (_cache = new ChucVuCache());

        [HttpPost]
        [Route("list")]
        public IHttpActionResult List([FromBody] BaseSearchModel searchModel)
        {
            try
            {
                if (searchModel == null) searchModel = new BaseSearchModel();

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
        [Route("getbyid")]
        public IHttpActionResult GetByID(int id)
        {
            try
            {
                var item = Cache.GetById(id);

                if (item != null)
                {
                    return Ok(new { success = true, data = item });
                }
                else
                {
                    return Ok(new { success = false, message = "Not found" });
                }
            }
            catch (Exception ex)
            {
                return Ok(new { success = false, message = ex.Message });
            }
        }

        [HttpPost]
        [Route("save")]
        public IHttpActionResult Save([FromBody] ChucVuModel model)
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
                    return Ok(new { success = false, message = "Job position name already exists" });
                }
                else if (result > 0)
                {
                    return Ok(new
                    {
                        success = true,
                        message = model.IDCV == 0 ? "Created successfully" : "Updated successfully",
                        data = new { idcv = result }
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
                        data = new { idcv = result }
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
