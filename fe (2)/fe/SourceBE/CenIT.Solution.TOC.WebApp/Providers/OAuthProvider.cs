using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.Owin.Security;
using Microsoft.Owin.Security.OAuth;
using Core.Cate.Biz;
using Core.Cate.Models;

namespace CenIT.Solution.TOC.WebApp.Providers
{
    public class OAuthProvider : OAuthAuthorizationServerProvider
    {
        private readonly string _publicClientId;

        public OAuthProvider(string publicClientId)
        {
            if (publicClientId == null)
            {
                throw new ArgumentNullException("publicClientId");
            }

            _publicClientId = publicClientId;
        }

        public override async Task GrantResourceOwnerCredentials(OAuthGrantResourceOwnerCredentialsContext context)
        {
            // Allow cross-domain
            context.OwinContext.Response.Headers.Add("Access-Control-Allow-Origin", new[] { "*" });

            var accountBiz = new AccountBiz();
            var nhanVienBiz = new NhanVienBiz();
            var user = accountBiz.Login(context.UserName, context.Password);

            if (user == null)
            {
                context.SetError("invalid_grant", "Tên đăng nhập hoặc mật khẩu không đúng.");
                return;
            }

            var identity = new ClaimsIdentity(context.Options.AuthenticationType);
            identity.AddClaim(new Claim(ClaimTypes.Name, context.UserName));
            identity.AddClaim(new Claim("idnv", user.IDNV.ToString()));
            
            // Get Employee details for Role and Department
            var employee = nhanVienBiz.GetByID(user.IDNV);
            if (employee != null)
            {
                identity.AddClaim(new Claim(ClaimTypes.Role, employee.Admin.ToString())); // 0: User, 1: Admin, 2: Manager
                identity.AddClaim(new Claim("role", employee.Admin.ToString()));
                identity.AddClaim(new Claim("idpb", employee.IDPB.ToString()));
                identity.AddClaim(new Claim("fullname", employee.HoTen));
            }

            // Create Authentication Properties
            var data = new Dictionary<string, string>
            {
                { "userName", context.UserName },
                { "idnv", user.IDNV.ToString() },
                { "role", employee != null ? employee.Admin.ToString() : "0" },
                { "idpb", employee != null ? employee.IDPB.ToString() : "0" }
            };

            var properties = new AuthenticationProperties(data);
            var ticket = new AuthenticationTicket(identity, properties);

            context.Validated(ticket);
        }

        public override Task TokenEndpoint(OAuthTokenEndpointContext context)
        {
            foreach (KeyValuePair<string, string> property in context.Properties.Dictionary)
            {
                context.AdditionalResponseParameters.Add(property.Key, property.Value);
            }

            return Task.FromResult<object>(null);
        }

        public override Task ValidateClientAuthentication(OAuthValidateClientAuthenticationContext context)
        {
            // Resource owner password credentials does not provide a client ID.
            if (context.ClientId == null)
            {
                context.Validated();
            }

            return Task.FromResult<object>(null);
        }

        public override Task ValidateClientRedirectUri(OAuthValidateClientRedirectUriContext context)
        {
            if (context.ClientId == _publicClientId)
            {
                Uri expectedRootUri = new Uri(context.Request.Uri, "/");

                if (expectedRootUri.AbsoluteUri == context.RedirectUri)
                {
                    context.Validated();
                }
            }

            return Task.FromResult<object>(null);
        }

        public static AuthenticationProperties CreateProperties(string userName)
        {
            IDictionary<string, string> data = new Dictionary<string, string>
            {
                { "userName", userName }
            };
            return new AuthenticationProperties(data);
        }
    }
}
