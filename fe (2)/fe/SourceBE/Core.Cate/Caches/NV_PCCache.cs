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
    public class NV_PCCache : CacheLayer
    {
        private NV_PCBiz _nv_pcApi;
        protected override string[] MasterCacheKeyArray => new[] { "NV_PCCache", "CENIT.APP.Cache" };

        private NV_PCBiz Api => _nv_pcApi ?? (_nv_pcApi = new NV_PCBiz());

        [DataObjectMethod(DataObjectMethodType.Delete, false)]
        public int Delete(int idnv, int idpc, DateTime ngaypc)
        {
            var res = Api.Delete(idnv, idpc, ngaypc);
            if (res > 0) InvalidateCache();
            return res;
        }

        [DataObjectMethod(DataObjectMethodType.Insert, true)]
        public int Save(NV_PCModel model)
        {
            var res = Api.Save(model);
            if (res > 0) InvalidateCache();
            return res;
        }

        [DataObjectMethod(DataObjectMethodType.Select, true)]
        public NV_PCModel GetById(int idnv, int idpc, DateTime ngaypc)
        {
            var rawKey = string.Concat("GetNV_PCByID_", idnv, "_", idpc, "_", ngaypc.ToString("yyyyMMdd"));
            var data = GetCacheItem(rawKey) as NV_PCModel;
            if (data != null) return data;
            data = Api.LoadDetail(idnv, idpc, ngaypc);
            AddCacheItem(rawKey, data);
            return data;
        }

        [DataObjectMethod(DataObjectMethodType.Select, true)]
        public List<NV_PCModel> Get(out int total, BaseSearchModel search = null)
        {
            var rawKey = string.Concat("GetSearch_NV_PC", UtilEncrypt.FromObject(search));
            var rawKeyTotal = string.Concat(rawKey, "-Total");
            total = 0;
            var cacheTotal = (int?)GetCacheItem(rawKeyTotal);
            total = cacheTotal ?? 0;
            var data = GetCacheItem(rawKey) as List<NV_PCModel>;
            if (data != null) return data;
            data = Api.LoadList(out total, search);
            AddCacheItem(rawKey, data);
            AddCacheItem(rawKeyTotal, total);
            return data;
        }
    }
}
