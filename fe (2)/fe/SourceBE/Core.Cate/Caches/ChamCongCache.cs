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
    public class ChamCongCache : CacheLayer
    {
        private ChamCongBiz _chamCongApi;
        protected override string[] MasterCacheKeyArray => new[] { "ChamCongCache", "CENIT.APP.Cache" };

        private ChamCongBiz Api => _chamCongApi ?? (_chamCongApi = new ChamCongBiz());

        [DataObjectMethod(DataObjectMethodType.Delete, false)]
        public int Delete(int idnv, int idca, DateTime tgvao)
        {
            var res = Api.Delete(idnv, idca, tgvao);
            if (res > 0) InvalidateCache();
            return res;
        }

        [DataObjectMethod(DataObjectMethodType.Insert, true)]
        public int Save(ChamCongModel model)
        {
            var res = Api.Save(model);
            if (res > 0) InvalidateCache();
            return res;
        }

        [DataObjectMethod(DataObjectMethodType.Select, true)]
        public List<ChamCongModel> GetByNhanVienID(int idnv)
        {
            var rawKey = string.Concat("GetChamCongByNhanVienID_", idnv);
            var data = GetCacheItem(rawKey) as List<ChamCongModel>;
            if (data != null) return data;
            data = Api.GetByNhanVienID(idnv);
            AddCacheItem(rawKey, data);
            return data;
        }

        [DataObjectMethod(DataObjectMethodType.Select, true)]
        public List<ChamCongModel> Get(out int total, BaseSearchModel search = null)
        {
            var rawKey = string.Concat("GetSearch_ChamCong", UtilEncrypt.FromObject(search));
            var rawKeyTotal = string.Concat(rawKey, "-Total");
            total = 0;
            var cacheTotal = (int?)GetCacheItem(rawKeyTotal);
            total = cacheTotal ?? 0;
            var data = GetCacheItem(rawKey) as List<ChamCongModel>;
            if (data != null) return data;
            data = Api.LoadList(out total, search);
            AddCacheItem(rawKey, data);
            AddCacheItem(rawKeyTotal, total);
            return data;
        }
    }
}
