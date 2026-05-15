using System.Web.Mvc;

namespace CenIT.Solution.TOC.WebApp.Controllers
{
    public class ErrorController : Controller
    {
        public ActionResult NotFound()
        {
            return View();
        }
    }
}
