using System;
using System.Collections.Generic;
using System.Linq;
using Core.Cate.Models;
using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Processors;

namespace Core.Cate.Biz
{
    public class CaLamViecBiz
    {
        private const string DATA_PROVIDER_NAME = "CenIT.Provider.Major";
        private readonly string _caLamViec_Save = "CaLamViec_Save";
        private readonly string _caLamViec_Get = "CaLamViec_Get";
        private readonly string _caLamViec_Delete = "CaLamViec_Delete";
        private readonly string _caLamViec_GetByID = "CaLamViec_GetByID";

        public List<CaLamViecModel> LoadList(out int total, BaseSearchModel search)
        {
            search = search ?? new BaseSearchModel
            {
                Search = null,
                Order = "0",
                OrderDir = "ASC",
                StartIndex = 0,
                PageSize = 10
            };

            var data = AppProcessor.ProcedureProvider.ExecuteTypedList<CaLamViecModel>(_caLamViec_Get,
                DATA_PROVIDER_NAME, search.Search, search.Order, search.OrderDir, search.StartIndex, search.PageSize);
            
            total = 0;
            if (data != null && data.Count > 0)
                total = int.Parse(data.First()?.TotalRow.ToString() ?? "0");
            
            return data;
        }

        public List<CaLamViecModel> GetAll()
        {
            int total;
            var search = new BaseSearchModel { PageSize = 1000 };
            var list = LoadList(out total, search);
            return list;
        }

        public CaLamViecModel LoadDetail(int ID)
        {
            var data = AppProcessor.ProcedureProvider.ExecuteScalarObject<CaLamViecModel>(_caLamViec_GetByID, DATA_PROVIDER_NAME, ID);
            return data;
        }

        public int Delete(int IDCa)
        {
            var result = AppProcessor.ProcedureProvider.Execute(_caLamViec_Delete, DATA_PROVIDER_NAME, IDCa);
            return result.GetValueOrDefault(0);
        }

        public int Save(CaLamViecModel model)
        {
            var result = AppProcessor.ProcedureProvider.Execute(_caLamViec_Save, DATA_PROVIDER_NAME,
                model.IDCa,
                model.TenCa,
                model.TgBD,
                model.TgKT,
                model.HSLTangCa);
            
            return result.GetValueOrDefault(0);
        }
    }
}
