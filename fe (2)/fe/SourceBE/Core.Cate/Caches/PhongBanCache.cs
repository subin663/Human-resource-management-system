using System.Collections.Generic;
using System.ComponentModel;
using Core.Cate.Models;
using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Models.Caching;
using Core.Cate.Biz;
using TSFramework.Libs.Utils;

namespace Core.Cate.Caches
{
    public class PhongBanCache : CacheLayer
    {
        private PhongBanBiz _phongBanApi;
        protected override string[] MasterCacheKeyArray => new[] { "PhongBanCache", "CENIT.APP.Cache" };

        private PhongBanBiz Api => _phongBanApi ?? (_phongBanApi = new PhongBanBiz());

        [DataObjectMethod(DataObjectMethodType.Delete, false)]
        public int Delete(int IDPB)
        {
            var isDeleted = Api.Delete(IDPB);
            if (isDeleted > 0) InvalidateCache();
            return isDeleted;
        }

        [DataObjectMethod(DataObjectMethodType.Insert, true)]
        public int Save(PhongBanModel model)
        {
            var isSaved = Api.Save(model);
            if (isSaved > 0) InvalidateCache();
            return isSaved;
        }

        [DataObjectMethod(DataObjectMethodType.Select, true)]
        public List<PhongBanModel> GetAll()
        {
            var rawKey = string.Concat("GetAllPhongBan");
            var data = GetCacheItem(rawKey) as List<PhongBanModel>;
            if (data != null) return data;
            data = Api.GetAll();
            AddCacheItem(rawKey, data);
            return data;
        }

        [DataObjectMethod(DataObjectMethodType.Select, true)]
        public PhongBanModel GetById(int ID)
        {
            if (ID < 0) return null;
            var rawKey = string.Concat("GetPhongBanByID_", ID);
            var data = GetCacheItem(rawKey) as PhongBanModel;
            if (data != null) return data;
            data = Api.LoadDetail(ID);
            AddCacheItem(rawKey, data);
            return data;
        }

        [DataObjectMethod(DataObjectMethodType.Select, true)]
        public List<PhongBanModel> Get(out int total, BaseSearchModel search = null)
        {
            var rawKey = string.Concat("GetSearch_PhongBan", UtilEncrypt.FromObject(search));
            var rawKeyTotal = string.Concat(rawKey, "-Total");
            total = 0;
            var cacheTotal = (int?)GetCacheItem(rawKeyTotal);
            total = cacheTotal ?? 0;
            var data = GetCacheItem(rawKey) as List<PhongBanModel>;
            if (data != null) return data;
            data = Api.LoadList(out total, search);
            AddCacheItem(rawKey, data);
            AddCacheItem(rawKeyTotal, total);
            return data;
        }
    }
}
