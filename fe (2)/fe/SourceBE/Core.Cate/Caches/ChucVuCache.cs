using System.Collections.Generic;
using System.ComponentModel;
using Core.Cate.Models;
using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Models.Caching;
using Core.Cate.Biz;
using TSFramework.Libs.Utils;

namespace Core.Cate.Caches
{
    public class ChucVuCache : CacheLayer
    {
        private ChucVuBiz _chucVuApi;
        protected override string[] MasterCacheKeyArray => new[] { "ChucVuCache", "CENIT.APP.Cache" };

        private ChucVuBiz Api => _chucVuApi ?? (_chucVuApi = new ChucVuBiz());

        [DataObjectMethod(DataObjectMethodType.Delete, false)]
        public int Delete(int id)
        {
            var res = Api.Delete(id);
            if (res > 0) InvalidateCache();
            return res;
        }

        [DataObjectMethod(DataObjectMethodType.Insert, true)]
        public int Save(ChucVuModel model)
        {
            var res = Api.Save(model);
            if (res > 0) InvalidateCache();
            return res;
        }

        [DataObjectMethod(DataObjectMethodType.Select, true)]
        public List<ChucVuModel> GetAll()
        {
            var rawKey = string.Concat("GetAllChucVu");
            var data = GetCacheItem(rawKey) as List<ChucVuModel>;
            if (data != null) return data;
            data = Api.GetAll();
            AddCacheItem(rawKey, data);
            return data;
        }

        [DataObjectMethod(DataObjectMethodType.Select, true)]
        public ChucVuModel GetById(int id)
        {
            if (id < 0) return null;
            var rawKey = string.Concat("GetChucVuByID_", id);
            var data = GetCacheItem(rawKey) as ChucVuModel;
            if (data != null) return data;
            data = Api.LoadDetail(id);
            AddCacheItem(rawKey, data);
            return data;
        }

        [DataObjectMethod(DataObjectMethodType.Select, true)]
        public List<ChucVuModel> Get(out int total, BaseSearchModel search = null)
        {
            var rawKey = string.Concat("GetSearch_ChucVu", UtilEncrypt.FromObject(search));
            var rawKeyTotal = string.Concat(rawKey, "-Total");
            total = 0;
            var cacheTotal = (int?)GetCacheItem(rawKeyTotal);
            total = cacheTotal ?? 0;
            var data = GetCacheItem(rawKey) as List<ChucVuModel>;
            if (data != null) return data;
            data = Api.LoadList(out total, search);
            AddCacheItem(rawKey, data);
            AddCacheItem(rawKeyTotal, total);
            return data;
        }
    }
}
