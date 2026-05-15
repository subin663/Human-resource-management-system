using System;
using System.Collections.Generic;
using System.Linq;
using Core.Cate.Models;
using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Processors;

namespace Core.Cate.Biz
{
    public class TrangThaiBiz
    {
        private const string DATA_PROVIDER_NAME = "CenIT.Provider.Major";
        private readonly string _trangThai_Save = "TrangThai_Save";
        private readonly string _trangThai_Get = "TrangThai_Get";
        private readonly string _trangThai_Delete = "TrangThai_Delete";
        private readonly string _trangThai_GetByID = "TrangThai_GetByID";

        public List<TrangThaiModel> LoadList(out int total, BaseSearchModel search)
        {
            search = search ?? new BaseSearchModel
            {
                Search = null,
                Order = "0",
                OrderDir = "ASC",
                StartIndex = 0,
                PageSize = 10
            };

            var data = AppProcessor.ProcedureProvider.ExecuteTypedList<TrangThaiModel>(_trangThai_Get,
                DATA_PROVIDER_NAME, search.Search, search.Order, search.OrderDir, search.StartIndex, search.PageSize);
            
            total = 0;
            if (data != null && data.Count > 0)
                total = int.Parse(data.First()?.TotalRow.ToString() ?? "0");
            
            return data;
        }

        public List<TrangThaiModel> GetAll()
        {
            int total;
            var list = LoadList(out total, new BaseSearchModel { PageSize = -1 });
            return list;
        }

        public TrangThaiModel LoadDetail(int id)
        {
            var data = AppProcessor.ProcedureProvider.ExecuteScalarObject<TrangThaiModel>(_trangThai_GetByID, DATA_PROVIDER_NAME, id);
            return data;
        }

        public int Delete(int id)
        {
            var result = AppProcessor.ProcedureProvider.Execute(_trangThai_Delete, DATA_PROVIDER_NAME, id);
            return result.GetValueOrDefault(0);
        }

        public int Save(TrangThaiModel model)
        {
            var result = AppProcessor.ProcedureProvider.Execute(_trangThai_Save, DATA_PROVIDER_NAME,
                model.IDTT,
                model.TenTT);
            
            return result.GetValueOrDefault(0);
        }
    }
}
