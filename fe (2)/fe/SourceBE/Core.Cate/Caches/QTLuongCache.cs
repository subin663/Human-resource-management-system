using System;
using System.Collections.Generic;
using System.ComponentModel;
using Core.Cate.Models;
using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Models.Caching;
using Core.Cate.Biz;
using TSFramework.Libs.Utils;

namespace Core.Cate.Caches
{
    public class QTLuongCache : CacheLayer
    {
        private QTLuongBiz _qtLuongApi;
        protected override string[] MasterCacheKeyArray => new[] { "QTLuongCache", "CENIT.APP.Cache" };

        private QTLuongBiz Api => _qtLuongApi ?? (_qtLuongApi = new QTLuongBiz());

        [DataObjectMethod(DataObjectMethodType.Delete, false)]
        public int Delete(int idnv, int idcv, DateTime ngaybd)
        {
            var res = Api.Delete(idnv, idcv, ngaybd);
            if (res > 0) InvalidateCache();
            return res;
        }

        [DataObjectMethod(DataObjectMethodType.Insert, true)]
        public int Save(QTLuongModel model)
        {
            var res = Api.Save(model);
            if (res > 0) InvalidateCache();
            return res;
        }

        [DataObjectMethod(DataObjectMethodType.Select, true)]
        public QTLuongModel GetById(int idnv, int idcv, DateTime ngaybd)
        {
            var rawKey = string.Concat("GetQTLuongByID_", idnv, "_", idcv, "_", ngaybd.ToString("yyyyMMdd"));
            var data = GetCacheItem(rawKey) as QTLuongModel;
            if (data != null) return data;
            data = Api.LoadDetail(idnv, idcv, ngaybd);
            AddCacheItem(rawKey, data);
            return data;
        }

        [DataObjectMethod(DataObjectMethodType.Select, true)]
        public List<QTLuongModel> Get(out int total, QTLuongSearchModel search = null)
        {
            var rawKey = string.Concat("GetSearch_QTLuong", UtilEncrypt.FromObject(search));
            var rawKeyTotal = string.Concat(rawKey, "-Total");
            total = 0;
            var cacheTotal = (int?)GetCacheItem(rawKeyTotal);
            total = cacheTotal ?? 0;
            var data = GetCacheItem(rawKey) as List<QTLuongModel>;
            if (data != null) return data;
            data = Api.LoadList(out total, search);
            AddCacheItem(rawKey, data);
            AddCacheItem(rawKeyTotal, total);
            return data;
        }
    }
}
