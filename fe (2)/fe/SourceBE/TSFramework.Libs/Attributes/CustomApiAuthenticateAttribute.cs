using System.Linq;
using System.Net;
using System.Net.Http;
using System.Security.Claims;
using System.Web.Http;
using System.Web.Http.Controllers;
using TSFramework.Libs.Processors;

namespace TSFramework.Libs.Attributes
{
    public class CustomApiAuthorizeAttribute : AuthorizeAttribute
    {
        //private AppPrincipal User => HttpContext.Current.User as AppPrincipal;

        protected override void HandleUnauthorizedRequest(HttpActionContext actionContext)
        {
            var context = actionContext.RequestContext;

            if (AllowAnonymous(actionContext)) return;
            var ci = context.Principal.Identity as ClaimsIdentity;
            var authHeader = actionContext.Request.Headers.Authorization;
            if (authHeader == null || authHeader.Scheme.ToLower() != "bearer")
            {
                actionContext.Response = new HttpResponseMessage
                {
                    StatusCode = HttpStatusCode.Unauthorized,
                    Content = new StringContent(AppProcessor.Messagor.GetMessage("Authorize_AuthenticationRequired"))
                };
            }
            else if (ci != null && !ci.IsAuthenticated)
            {
                actionContext.Response = new HttpResponseMessage
                {
                    StatusCode = HttpStatusCode.Unauthorized,
                    Content = new StringContent(AppProcessor.Messagor.GetMessage("Authorize_AuthenticationTokenExpired"))
                };
            }

            //base.HandleUnauthorizedRequest(actionContext);
        }

        private static bool AllowAnonymous(HttpActionContext actionContext)
        {
            return actionContext.ActionDescriptor.GetCustomAttributes<AllowAnonymousAttribute>().Any()
                   || actionContext.ActionDescriptor.ControllerDescriptor
                       .GetCustomAttributes<AllowAnonymousAttribute>().Any();
        }
    }
}