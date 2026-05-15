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
    public class NhanVienCache : CacheLayer
    {
        private NhanVienBiz _nhanVienApi;
        protected override string[] MasterCacheKeyArray => new[] { "NhanVienCache", "CENIT.APP.Cache" };

        private NhanVienBiz Api => _nhanVienApi ?? (_nhanVienApi = new NhanVienBiz());

        /// <summary>
        /// Xóa nhân viên theo ID
        /// </summary>
        /// <returns>Kết quả thực hiện</returns>
        [DataObjectMethod(DataObjectMethodType.Delete, false)]
        public int Delete(int IDNV)
        {
            var isDeleted = Api.Delete(IDNV);
            if (isDeleted > 0) InvalidateCache();
            return isDeleted;
        }

        /// <summary>
        /// Lưu thông tin nhân viên
        /// </summary>
        /// <returns>Kết quả thực hiện</returns>
        [DataObjectMethod(DataObjectMethodType.Insert, true)]
        public int Save(NhanVienModel model)
        {
            var isSaved = Api.Save(model);
            if (isSaved > 0) InvalidateCache();
            return isSaved;
        }

        /// <summary>
        /// Lấy toàn bộ danh sách nhân viên
        /// </summary>
        /// <returns>Kết quả thực hiện</returns>
        [DataObjectMethod(DataObjectMethodType.Select, true)]
        public List<NhanVienModel> GetAll()
        {
            var rawKey = string.Concat("GetAllNhanVien");
            var data = GetCacheItem(rawKey) as List<NhanVienModel>;
            if (data != null) return data;
            data = Api.GetAll();
            AddCacheItem(rawKey, data);
            return data;
        }

        /// <summary>
        /// Lấy thông tin nhân viên theo ID
        /// </summary>
        /// <returns>Kết quả thực hiện</returns>
        [DataObjectMethod(DataObjectMethodType.Select, true)]
        public NhanVienModel GetById(int ID)
        {
            if (ID < 0) return null;
            var rawKey = string.Concat("GetNhanVienByID_", ID);
            var data = GetCacheItem(rawKey) as NhanVienModel;
            if (data != null) return data;
            data = Api.LoadDetail(ID);
            AddCacheItem(rawKey, data);
            return data;
        }

        /// <summary>
        /// Lấy danh sách nhân viên với tìm kiếm, phân trang
        /// </summary>
        /// <returns>Kết quả thực hiện</returns>
        [DataObjectMethod(DataObjectMethodType.Select, true)]
        public List<NhanVienModel> Get(out int total, BaseSearchModel search = null)
        {
            var rawKey = string.Concat("GetSearch_NhanVien", UtilEncrypt.FromObject(search));
            var rawKeyTotal = string.Concat(rawKey, "-Total");
            total = 0;
            var cacheTotal = (int?)GetCacheItem(rawKeyTotal);
            total = cacheTotal ?? 0;
            var data = GetCacheItem(rawKey) as List<NhanVienModel>;
            if (data != null) return data;
            data = Api.LoadList(out total, search);
            AddCacheItem(rawKey, data);
            AddCacheItem(rawKeyTotal, total);
            return data;
        }
    }
}
