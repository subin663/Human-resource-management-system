using System;
using System.Collections.Generic;
using System.Linq;
using Core.Cate.Models;
using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Processors;

namespace Core.Cate.Biz
{
    public class ChamCongBiz
    {
        private const string DATA_PROVIDER_NAME = "CenIT.Provider.Major";
        private readonly string _chamCong_Save = "ChamCong_Save";
        private readonly string _chamCong_Get = "ChamCong_Get";
        private readonly string _chamCong_Delete = "ChamCong_Delete";
        private readonly string _chamCong_GetByID = "ChamCong_GetByID";

        public List<ChamCongModel> LoadList(out int total, BaseSearchModel search)
        {
            search = search ?? new BaseSearchModel();

            // RBAC: If filtering by Scope, we must fetch ALL to filter in memory
            if (search.RequestorRole == 0 || search.RequestorRole == 2) 
            {
                search.PageSize = 10000; 
                search.StartIndex = 0;
            }
            if (search.PageSize <= 0) search.PageSize = 10;
            if (string.IsNullOrEmpty(search.Order)) search.Order = "0";
            if (string.IsNullOrEmpty(search.OrderDir)) search.OrderDir = "ASC";

            var data = AppProcessor.ProcedureProvider.ExecuteTypedList<ChamCongModel>(_chamCong_Get,
                DATA_PROVIDER_NAME, search.Search, search.Order, search.OrderDir, search.StartIndex, search.PageSize);
            
            total = 0;
            if (data != null && data.Count > 0)
                total = int.Parse(data.First()?.TotalRow.ToString() ?? "0");
            else
                return new List<ChamCongModel>();

            // RBAC Filtering
            if (search.RequestorRole == 0) // Employee
            {
                data = data.Where(x => x.IDNV == search.RequestorIDNV).ToList();
            }
            else if (search.RequestorRole == 2) // Manager
            {
                var employees = new NhanVienBiz().GetAll();
                data = data.Where(x => 
                {
                    var emp = employees.FirstOrDefault(e => e.IDNV == x.IDNV);
                    return emp != null && emp.IDPB == search.RequestorIDPB;
                }).ToList();
            }

            total = data.Count; // Update total
            return data;
        }

        public List<ChamCongModel> GetByNhanVienID(int idnv)
        {
            var data = AppProcessor.ProcedureProvider.ExecuteTypedList<ChamCongModel>(_chamCong_GetByID, DATA_PROVIDER_NAME, idnv);
            return data;
        }

        public int Delete(int idnv, int idca, DateTime tgvao)
        {
            var result = AppProcessor.ProcedureProvider.Execute(_chamCong_Delete, DATA_PROVIDER_NAME, idnv, idca, tgvao);
            return result.GetValueOrDefault(0);
        }

        public int Save(ChamCongModel model)
        {
            var result = AppProcessor.ProcedureProvider.ExecuteScalar<object>(_chamCong_Save, DATA_PROVIDER_NAME,
                model.IDNV,
                model.IDCa,
                model.TgVao,
                model.TgRa,
                model.MaNVCC);
            
            return Convert.ToInt32(result);
        }
    }
}
