using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Web;
using Newtonsoft.Json;

namespace Core.Cate.Helpers
{
    public class UserPermission
    {
        public int IDNV { get; set; }
        public List<string> Permissions { get; set; }
    }

    public static class PermissionHelper
    {
        private static string _filePath = HttpContext.Current.Server.MapPath("~/App_Data/UserPermissions.json");

        public static List<UserPermission> GetAll()
        {
            if (!File.Exists(_filePath)) return new List<UserPermission>();
            var json = File.ReadAllText(_filePath);
            return JsonConvert.DeserializeObject<List<UserPermission>>(json) ?? new List<UserPermission>();
        }

        public static void Save(List<UserPermission> permissions)
        {
            var json = JsonConvert.SerializeObject(permissions, Formatting.Indented);
            File.WriteAllText(_filePath, json);
        }

        public static List<string> GetPermissions(int idnv)
        {
            var all = GetAll();
            var userPerm = all.FirstOrDefault(x => x.IDNV == idnv);
            return userPerm != null ? userPerm.Permissions : new List<string>();
        }

        public static void SetPermissions(int idnv, List<string> permissions)
        {
            var all = GetAll();
            var userPerm = all.FirstOrDefault(x => x.IDNV == idnv);
            if (userPerm != null)
            {
                userPerm.Permissions = permissions;
            }
            else
            {
                all.Add(new UserPermission { IDNV = idnv, Permissions = permissions });
            }
            Save(all);
        }
    }
}
