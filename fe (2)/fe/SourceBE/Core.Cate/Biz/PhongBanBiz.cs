using System;
using System.Collections.Generic;
using System.Linq;
using Core.Cate.Models;
using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Processors;

namespace Core.Cate.Biz
{
    public class PhongBanBiz
    {
        private const string DATA_PROVIDER_NAME = "CenIT.Provider.Major";
        private readonly string _phongBan_Save = "PhongBan_Save";
        private readonly string _phongBan_Get = "PhongBan_Get";
        private readonly string _phongBan_Delete = "PhongBan_Delete";
        private readonly string _phongBan_GetByID = "PhongBan_GetByID";

        public List<PhongBanModel> LoadList(out int total, BaseSearchModel search)
        {
            search = search ?? new BaseSearchModel
            {
                Search = null,
                Order = "0",
                OrderDir = "ASC",
                StartIndex = 0,
                PageSize = 10
            };

            var data = AppProcessor.ProcedureProvider.ExecuteTypedList<PhongBanModel>(_phongBan_Get,
                DATA_PROVIDER_NAME, search.Search, search.Order, search.OrderDir, search.StartIndex, search.PageSize);
            
            total = 0;
            if (data != null && data.Count > 0)
                total = int.Parse(data.First()?.TotalRow.ToString() ?? "0");
            
            return data;
        }

        public List<PhongBanModel> GetAll()
        {
            int total;
            var list = LoadList(out total, null);
            return list;
        }

        public PhongBanModel LoadDetail(int ID)
        {
            var data = AppProcessor.ProcedureProvider.ExecuteScalarObject<PhongBanModel>(_phongBan_GetByID, DATA_PROVIDER_NAME, ID);
            return data;
        }

        public int Delete(int IDPB)
        {
            var result = AppProcessor.ProcedureProvider.Execute(_phongBan_Delete, DATA_PROVIDER_NAME, IDPB);
            return result.GetValueOrDefault(0);
        }

        public int Save(PhongBanModel model)
        {
            var result = AppProcessor.ProcedureProvider.Execute(_phongBan_Save, DATA_PROVIDER_NAME,
                model.IDPB,
                model.MaPB,
                model.TenPB,
                model.MoTaPB);
            
            return result.GetValueOrDefault(0);
        }
    }
}
