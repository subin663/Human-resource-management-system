using System;
using System.Collections.Generic;
using System.Linq;
using Core.Cate.Models;
using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Processors;

namespace Core.Cate.Biz
{
    public class NV_PCBiz
    {
        private const string DATA_PROVIDER_NAME = "CenIT.Provider.Major";
        private readonly string _nv_pc_Save = "NV_PC_Save";
        private readonly string _nv_pc_Get = "NV_PC_Get";
        private readonly string _nv_pc_Delete = "NV_PC_Delete";
        private readonly string _nv_pc_GetByID = "NV_PC_GetByID";

        public List<NV_PCModel> LoadList(out int total, BaseSearchModel search)
        {
            search = search ?? new BaseSearchModel
            {
                Search = null,
                Order = "0",
                OrderDir = "ASC",
                StartIndex = 0,
                PageSize = 10
            };

            var data = AppProcessor.ProcedureProvider.ExecuteTypedList<NV_PCModel>(_nv_pc_Get,
                DATA_PROVIDER_NAME, search.Search, search.Order, search.OrderDir, search.StartIndex, search.PageSize);
            
            total = 0;
            if (data != null && data.Count > 0)
                total = int.Parse(data.First()?.TotalRow.ToString() ?? "0");
            
            return data;
        }

        public NV_PCModel LoadDetail(int idnv, int idpc, DateTime ngaypc)
        {
            var data = AppProcessor.ProcedureProvider.ExecuteScalarObject<NV_PCModel>(_nv_pc_GetByID, DATA_PROVIDER_NAME, idnv, idpc, ngaypc);
            return data;
        }

        public int Delete(int idnv, int idpc, DateTime ngaypc)
        {
            var result = AppProcessor.ProcedureProvider.Execute(_nv_pc_Delete, DATA_PROVIDER_NAME, idnv, idpc, ngaypc);
            return result.GetValueOrDefault(0);
        }

        public int Save(NV_PCModel model)
        {
            var result = AppProcessor.ProcedureProvider.Execute(_nv_pc_Save, DATA_PROVIDER_NAME,
                model.IDNV,
                model.IDPC,
                model.NgayPC,
                model.SoLuongPC);
            
            return result.GetValueOrDefault(0);
        }
    }
}
