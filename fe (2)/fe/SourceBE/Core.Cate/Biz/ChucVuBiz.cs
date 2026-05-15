using System;
using System.Collections.Generic;
using System.Linq;
using Core.Cate.Models;
using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Processors;

namespace Core.Cate.Biz
{
    public class ChucVuBiz
    {
        private const string DATA_PROVIDER_NAME = "CenIT.Provider.Major";
        private readonly string _chucVu_Save = "ChucVu_Save";
        private readonly string _chucVu_Get = "ChucVu_Get";
        private readonly string _chucVu_Delete = "ChucVu_Delete";
        private readonly string _chucVu_GetByID = "ChucVu_GetByID";

        public List<ChucVuModel> LoadList(out int total, BaseSearchModel search)
        {
            search = search ?? new BaseSearchModel
            {
                Search = null,
                Order = "0",
                OrderDir = "ASC",
                StartIndex = 0,
                PageSize = 10
            };

            var data = AppProcessor.ProcedureProvider.ExecuteTypedList<ChucVuModel>(_chucVu_Get,
                DATA_PROVIDER_NAME, search.Search, search.Order, search.OrderDir, search.StartIndex, search.PageSize);
            
            total = 0;
            if (data != null && data.Count > 0)
                total = int.Parse(data.First()?.TotalRow.ToString() ?? "0");
            
            return data;
        }

        public List<ChucVuModel> GetAll()
        {
            int total;
            var search = new BaseSearchModel { PageSize = 1000 };
            var list = LoadList(out total, search);
            return list;
        }

        public ChucVuModel LoadDetail(int id)
        {
            var data = AppProcessor.ProcedureProvider.ExecuteScalarObject<ChucVuModel>(_chucVu_GetByID, DATA_PROVIDER_NAME, id);
            return data;
        }

        public int Delete(int id)
        {
            var result = AppProcessor.ProcedureProvider.Execute(_chucVu_Delete, DATA_PROVIDER_NAME, id);
            return result.GetValueOrDefault(0);
        }

        public int Save(ChucVuModel model)
        {
            var result = AppProcessor.ProcedureProvider.Execute(_chucVu_Save, DATA_PROVIDER_NAME,
                model.IDCV,
                model.TenCV,
                model.LuongCB);
            
            return result.GetValueOrDefault(0);
        }
    }
}
