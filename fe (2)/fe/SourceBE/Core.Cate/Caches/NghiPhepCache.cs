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
    public class NghiPhepCache : CacheLayer
    {
        private NghiPhepBiz _nghiPhepApi;
        protected override string[] MasterCacheKeyArray => new[] { "NghiPhepCache", "CENIT.APP.Cache" };

        private NghiPhepBiz Api => _nghiPhepApi ?? (_nghiPhepApi = new NghiPhepBiz());

        [DataObjectMethod(DataObjectMethodType.Delete, false)]
        public int Delete(int idnv, DateTime ngaybd)
        {
            var res = Api.Delete(idnv, ngaybd);
            if (res > 0) InvalidateCache();
            return res;
        }

        [DataObjectMethod(DataObjectMethodType.Insert, true)]
        public int Save(NghiPhepModel model)
        {
            var res = Api.Save(model);
            if (res > 0) InvalidateCache();
            return res;
        }

        [DataObjectMethod(DataObjectMethodType.Select, true)]
        public NghiPhepModel GetById(int idnv, DateTime ngaybd)
        {
            var rawKey = string.Concat("GetNghiPhepByID_", idnv, "_", ngaybd.ToString("yyyyMMdd"));
            var data = GetCacheItem(rawKey) as NghiPhepModel;
            if (data != null) return data;
            data = Api.LoadDetail(idnv, ngaybd);
            AddCacheItem(rawKey, data);
            return data;
        }

        [DataObjectMethod(DataObjectMethodType.Select, true)]
        public List<NghiPhepModel> Get(out int total, BaseSearchModel search = null)
        {
            var rawKey = string.Concat("GetSearch_NghiPhep", UtilEncrypt.FromObject(search));
            var rawKeyTotal = string.Concat(rawKey, "-Total");
            total = 0;
            var cacheTotal = (int?)GetCacheItem(rawKeyTotal);
            total = cacheTotal ?? 0;
            var data = GetCacheItem(rawKey) as List<NghiPhepModel>;
            if (data != null) return data;
            data = Api.LoadList(out total, search);
            AddCacheItem(rawKey, data);
            AddCacheItem(rawKeyTotal, total);
            return data;
        }
    }
}
