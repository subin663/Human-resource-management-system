using Core.Cate.Caches;
using System;
using System.Collections.Generic;
using System.Configuration;
using System.Linq;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using TSFramework.Libs.Providers;

namespace Core.Cate.Process
{
    public static class NotificationProcess
    {
        public static void Send(string filePath, string title, string message)
        {
            //Danh sách tất cả deviceToken dưới db
            //var lst_token = new Cate_TravelerCache().DeviceToken_GetAll();
            //List<string> nameList = lst_token.Select(p => p.DeviceToken).ToList();
            ////Đẩy thông báo xuống app
            //Task.Run(async () =>
            //{
            //    await new FirebaseAdminProgram(filePath).PushToDevices(nameList, title, message);
            //});
        }
    }

}
