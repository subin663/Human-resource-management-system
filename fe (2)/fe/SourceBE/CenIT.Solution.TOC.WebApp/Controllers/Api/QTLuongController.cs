using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Web.Http;
using Core.Cate.Biz;
using Core.Cate.Models;

namespace CenIT.Solution.TOC.WebApp.Controllers.Api
{
    [RoutePrefix("api/qtluong")]
    public class QTLuongController : ApiController
    {
        private QTLuongBiz _biz = new QTLuongBiz();

        [HttpPost]
        [Route("list")]
        public IHttpActionResult GetList(QTLuongSearchModel model)
        {
            if (model == null) model = new QTLuongSearchModel();

            // RBAC: Populate Requestor Info from Claims
            var identity = User.Identity as ClaimsIdentity;
            if (identity != null)
            {
                var roleClaim = identity.FindFirst("role"); // Extract using simple string key
                var idnvClaim = identity.FindFirst("idnv");
                var idpbClaim = identity.FindFirst("idpb");

                if (roleClaim != null) model.RequestorRole = byte.Parse(roleClaim.Value);
                if (idnvClaim != null) model.RequestorIDNV = int.Parse(idnvClaim.Value);
                if (idpbClaim != null) model.RequestorIDPB = int.Parse(idpbClaim.Value);
            }

            int total;
            var data = _biz.LoadList(out total, model);
            return Ok(new 
            {
                data = data,
                total = total
            });
        }

        [HttpGet]
        [Route("getbyid")]
        public IHttpActionResult GetByID(int idnv, int idcv, DateTime ngaybd)
        {
            var data = _biz.LoadDetail(idnv, idcv, ngaybd);
            return Ok(data);
        }

        [HttpPost]
        [Route("save")]
        public IHttpActionResult Save(QTLuongModel model)
        {
            var result = _biz.Save(model);
            return Ok(result);
        }

        [HttpPost]
        [Route("delete")]
        public IHttpActionResult Delete(int idnv, int idcv, DateTime ngaybd)
        {
            var result = _biz.Delete(idnv, idcv, ngaybd);
            return Ok(result);
        }
    }
}
