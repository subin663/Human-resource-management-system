using System;
using System.Web.Http;
using Core.Cate.Biz;
using Core.Cate.Models;

namespace CenIT.Solution.TOC.WebApp.Controllers.Api
{
    [RoutePrefix("api/test")]
    public class TestLoginController : ApiController
    {
        [HttpGet]
        [Route("login")]
        public IHttpActionResult TestLogin(string username, string password)
        {
            var log = "";
            log += $"Input Username: '{username}'\n";
            log += $"Input Password: '{password}'\n";

            try
            {
                var biz = new AccountBiz();
                
                // 1. Test Hash Calculation
                string computedHash = AccountBiz.CreateMD5(password);
                log += $"Computed MD5 Hash: '{computedHash}'\n";

                // 2. Fetch User directly to debug
                var nhanVienBiz = new NhanVienBiz();
                int total;
                var allUsers = nhanVienBiz.LoadList(out total, new TSFramework.Libs.Models.Base.BaseSearchModel { PageSize = 10000 });
                log += $"Total Users Loaded: {total}\n";

                var user = System.Linq.Enumerable.FirstOrDefault(allUsers, x => string.Equals(x.MaNV, username, StringComparison.OrdinalIgnoreCase) 
                                                 || string.Equals(x.Email, username, StringComparison.OrdinalIgnoreCase));

                if (user == null)
                {
                    log += "User NOT FOUND in list.\n";
                    // Dump first 5 users to see what's there
                    log += "Sample Users in DB: " + string.Join(", ", System.Linq.Enumerable.Select(System.Linq.Enumerable.Take(allUsers, 5), u => u.MaNV)) + "\n";
                }
                else
                {
                    log += $"User FOUND. ID: {user.IDNV}, MaNV: {user.MaNV}, HashInDB: '{user.PassWordHash}'\n";
                    
                    if (string.Equals(user.PassWordHash, computedHash, StringComparison.OrdinalIgnoreCase))
                    {
                        log += "SUCCESS: Hash matches!\n";
                    }
                    else
                    {
                        log += "FAILURE: Hash does NOT match.\n";
                    }
                }

                // 3. Test Actual Biz Login
                var loginResult = biz.Login(username, password);
                log += $"AccountBiz.Login Result: {(loginResult != null ? "Success" : "Null")}\n";

                return Ok(new { message = log });
            }
            catch (Exception ex)
            {
                return Ok(new { error = ex.Message, stack = ex.StackTrace, log = log });
            }
        }
    }
}
