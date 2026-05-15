using System.Collections.Generic;
using System.ComponentModel;
using Core.Cate.Models;
using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Models.Caching;
using Core.Cate.Biz;
using TSFramework.Libs.Utils;

namespace Core.Cate.Caches
{
    public class CaLamViecCache : CacheLayer
    {
        private CaLamViecBiz _caLamViecApi;
        protected override string[] MasterCacheKeyArray => new[] { "CaLamViecCache", "CENIT.APP.Cache" };

        private CaLamViecBiz Api => _caLamViecApi ?? (_caLamViecApi = new CaLamViecBiz());

        [DataObjectMethod(DataObjectMethodType.Delete, false)]
        public int Delete(int IDCa)
        {
            var isDeleted = Api.Delete(IDCa);
            if (isDeleted > 0) InvalidateCache();
            return isDeleted;
        }

        [DataObjectMethod(DataObjectMethodType.Insert, true)]
        public int Save(CaLamViecModel model)
        {
            var isSaved = Api.Save(model);
            if (isSaved > 0) InvalidateCache();
            return isSaved;
        }

        [DataObjectMethod(DataObjectMethodType.Select, true)]
        public List<CaLamViecModel> GetAll()
        {
            var rawKey = string.Concat("GetAllCaLamViec");
            var data = GetCacheItem(rawKey) as List<CaLamViecModel>;
            if (data != null) return data;
            data = Api.GetAll();
            AddCacheItem(rawKey, data);
            return data;
        }

        [DataObjectMethod(DataObjectMethodType.Select, true)]
        public CaLamViecModel GetById(int ID)
        {
            if (ID < 0) return null;
            var rawKey = string.Concat("GetCaLamViecByID_", ID);
            var data = GetCacheItem(rawKey) as CaLamViecModel;
            if (data != null) return data;
            data = Api.LoadDetail(ID);
            AddCacheItem(rawKey, data);
            return data;
        }

        [DataObjectMethod(DataObjectMethodType.Select, true)]
        public List<CaLamViecModel> Get(out int total, BaseSearchModel search = null)
        {
            var rawKey = string.Concat("GetSearch_CaLamViec", UtilEncrypt.FromObject(search));
            var rawKeyTotal = string.Concat(rawKey, "-Total");
            total = 0;
            var cacheTotal = (int?)GetCacheItem(rawKeyTotal);
            total = cacheTotal ?? 0;
            var data = GetCacheItem(rawKey) as List<CaLamViecModel>;
            if (data != null) return data;
            data = Api.LoadList(out total, search);
            AddCacheItem(rawKey, data);
            AddCacheItem(rawKeyTotal, total);
            return data;
        }
    }
}
