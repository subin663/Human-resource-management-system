using Microsoft.Owin;
using Owin;
using System.Web.Http;

[assembly: OwinStartup(typeof(CenIT.Solution.TOC.WebApp.Startup))]

namespace CenIT.Solution.TOC.WebApp
{
    public partial class Startup
    {
        public void Configuration(IAppBuilder app)
        {
            var config = new HttpConfiguration();

            // Attribute Routing
            config.MapHttpAttributeRoutes();

            // Route mặc định cho API
            config.Routes.MapHttpRoute(
                name: "DefaultApi",
                routeTemplate: "api/{controller}/{id}",
                defaults: new { id = RouteParameter.Optional }
            );

            // Swagger
            SwaggerConfig.Register(config);

            ConfigureAuth(app); // REGISTER OAUTH MIDDLEWARE

            app.UseWebApi(config);
        }
    }
}
