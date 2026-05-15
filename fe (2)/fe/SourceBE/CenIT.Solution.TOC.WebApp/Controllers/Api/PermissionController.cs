using System;
using System.Collections.Generic;
using System.Web.Http;
using Core.Cate.Helpers;
using TSFramework.Libs.Models.Base;

namespace CenIT.Solution.TOC.WebApp.Controllers.Api
{
    [RoutePrefix("api/permission")]
    public class PermissionController : ApiController
    {
        [HttpGet]
        [Route("getall")]
        public IHttpActionResult GetAll()
        {
            try
            {
                var perms = PermissionHelper.GetAll();
                return Ok(new { success = true, data = perms });
            }
            catch (Exception ex)
            {
                return Ok(new { success = false, message = ex.Message });
            }
        }

        [HttpPost]
        [Route("save")]
        public IHttpActionResult Save([FromBody] UserPermission model)
        {
            try
            {
                if (model == null) return Ok(new { success = false, message = "Invalid data" });
                
                PermissionHelper.SetPermissions(model.IDNV, model.Permissions);
                return Ok(new { success = true, message = "Permissions saved successfully" });
            }
            catch (Exception ex)
            {
                return Ok(new { success = false, message = ex.Message });
            }
        }
        
        [HttpGet]
        [Route("getmynode")]
        public IHttpActionResult GetMyNode()
        {
             // Helper for Frontend to get current user permissions
             var identity = User.Identity as System.Security.Claims.ClaimsIdentity;
             if (identity != null)
             {
                 var claimIdNv = identity.FindFirst("idnv");
                 if (claimIdNv != null) 
                 {
                     int idnv = int.Parse(claimIdNv.Value);
                     var perms = PermissionHelper.GetPermissions(idnv);
                     return Ok(new { success = true, data = perms });
                 }
             }
             return Ok(new { success = false, message = "User not identified" });
        }
    }
}
