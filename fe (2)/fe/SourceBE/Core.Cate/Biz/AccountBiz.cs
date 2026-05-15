using System;
using System.Collections.Generic;
using System.Linq;
using Core.Cate.Models;
using TSFramework.Libs.Processors;
using TSFramework.Libs.Models.Base;

namespace Core.Cate.Biz
{
    public class AccountBiz
    {
        private const string DATA_PROVIDER_NAME = "CenIT.Provider.Major";
        private readonly string _nhanVien_Login = "NhanVien_Login"; // Assuming SP name

        public NhanVienModel Login(string userName, string password)
        {
            if (string.IsNullOrEmpty(userName) || string.IsNullOrEmpty(password)) return null;

            userName = userName.Trim();
            password = password.Trim();

            // 1. Load ALL users to avoid pagination issues
            // Use a large page size to ensure we get everything
            int total;
            var search = new BaseSearchModel { PageSize = 10000 };
            var allUsers = new NhanVienBiz().LoadList(out total, search);

            // 2. Find user by MaNV or Email (Case Insensitive)
            var user = allUsers.FirstOrDefault(x => string.Equals(x.MaNV, userName, StringComparison.OrdinalIgnoreCase) 
                                                 || string.Equals(x.Email, userName, StringComparison.OrdinalIgnoreCase));
            
            if (user != null)
            {
                 // 3. Check Password (MD5 Hash)
                 string w_pass = CreateMD5(password);
                 
                 // Case insensitive check for hash (just in case)
                 if (string.Equals(user.PassWordHash, w_pass, StringComparison.OrdinalIgnoreCase))
                 {
                     return user;
                 }
            }
            return null;
        }

        public static string CreateMD5(string input)
        {
            // Use input string to calculate MD5 hash
            using (System.Security.Cryptography.MD5 md5 = System.Security.Cryptography.MD5.Create())
            {
                byte[] inputBytes = System.Text.Encoding.ASCII.GetBytes(input);
                byte[] hashBytes = md5.ComputeHash(inputBytes);

                // Convert the byte array to hexadecimal string
                System.Text.StringBuilder sb = new System.Text.StringBuilder();
                for (int i = 0; i < hashBytes.Length; i++)
                {
                    sb.Append(hashBytes[i].ToString("X2"));
                }
                return sb.ToString();
            }
        }
    }
}
