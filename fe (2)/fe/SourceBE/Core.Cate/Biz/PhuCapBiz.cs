using System;
using System.Collections.Generic;
using System.Linq;
using Core.Cate.Models;
using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Processors;

namespace Core.Cate.Biz
{
    public class PhuCapBiz
    {
        private const string DATA_PROVIDER_NAME = "CenIT.Provider.Major";
        private readonly string _phuCap_Save = "PhuCap_Save";
        private readonly string _phuCap_Get = "PhuCap_Get";
        private readonly string _phuCap_Delete = "PhuCap_Delete";
        private readonly string _phuCap_GetByID = "PhuCap_GetByID";

        public List<PhuCapModel> LoadList(out int total, BaseSearchModel search)
        {
            search = search ?? new BaseSearchModel
            {
                Search = null,
                Order = "0",
                OrderDir = "ASC",
                StartIndex = 0,
                PageSize = 10
            };

            var data = AppProcessor.ProcedureProvider.ExecuteTypedList<PhuCapModel>(_phuCap_Get,
                DATA_PROVIDER_NAME, search.Search, search.Order, search.OrderDir, search.StartIndex, search.PageSize);
            
            total = 0;
            if (data != null && data.Count > 0)
                total = int.Parse(data.First()?.TotalRow.ToString() ?? "0");
            
            return data;
        }

        public List<PhuCapModel> GetAll()
        {
            int total;
            var search = new BaseSearchModel { PageSize = 1000 };
            var list = LoadList(out total, search);
            return list;
        }

        public PhuCapModel LoadDetail(int id)
        {
            var data = AppProcessor.ProcedureProvider.ExecuteScalarObject<PhuCapModel>(_phuCap_GetByID, DATA_PROVIDER_NAME, id);
            return data;
        }

        public int Delete(int id)
        {
            var result = AppProcessor.ProcedureProvider.Execute(_phuCap_Delete, DATA_PROVIDER_NAME, id);
            return result.GetValueOrDefault(0);
        }

        public int Save(PhuCapModel model)
        {
            var result = AppProcessor.ProcedureProvider.Execute(_phuCap_Save, DATA_PROVIDER_NAME,
                model.IDPC,
                model.TenPC,
                model.DonGiaPC,
                model.DonViTien,
                model.MoTaPC);
            
            return result.GetValueOrDefault(0);
        }
    }
}
