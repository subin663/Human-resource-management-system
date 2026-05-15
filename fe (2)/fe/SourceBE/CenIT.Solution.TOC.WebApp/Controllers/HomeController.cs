using System;
using System.Collections.Generic;
using System.IO;
using System.Threading;
using System.Web.Mvc;

namespace CenIT.Solution.TOC.WebApp.Controllers
{
    public class HomeController : Controller
    {
        // GET: Home
        public ActionResult Index()
        {
            //LoadThongKe();
            //var ip = ClientHelper.GetIPv4OfComputer();
            //var browserInfo = ClientHelper.GetBrowserInfo();

            //var result = _reportRequestSiteCache.Save(new Log_ReportRequestSiteModel
            //{
            //    BrowserClient = browserInfo,
            //    IPClient = ip,
            //});
            //_breadcrumb = new BreadcrumbModel
            //{
            //    Title = "Trang chủ",
            //    Href = "/",
            //    IsCurrent = true
            //};
            //ViewData["Breadcrumb"] = _breadcrumb;

            //return View();
            return RedirectToAction("Index", "Dashboard", new { area = "Dashboard" });
        }
    }
}