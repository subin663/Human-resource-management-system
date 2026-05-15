using System;
using System.Collections.Generic;
using System.Linq;
using Core.Cate.Models;
using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Processors;

namespace Core.Cate.Biz
{
    public class NghiPhepBiz
    {
        private const string DATA_PROVIDER_NAME = "CenIT.Provider.Major";
        private readonly string _nghiPhep_Save = "NghiPhep_Save";
        private readonly string _nghiPhep_Get = "NghiPhep_Get";
        private readonly string _nghiPhep_Delete = "NghiPhep_Delete";
        private readonly string _nghiPhep_GetByID = "NghiPhep_GetByID";

        public List<NghiPhepModel> LoadList(out int total, BaseSearchModel search)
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

            var data = AppProcessor.ProcedureProvider.ExecuteTypedList<NghiPhepModel>(_nghiPhep_Get,
                DATA_PROVIDER_NAME, search.Search, search.Order, search.OrderDir, search.StartIndex, search.PageSize);
            
            total = 0;
            if (data != null && data.Count > 0)
                total = int.Parse(data.First()?.TotalRow.ToString() ?? "0");
            else
                return new List<NghiPhepModel>();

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

        public NghiPhepModel LoadDetail(int idnv, DateTime ngaybd)
        {
            var data = AppProcessor.ProcedureProvider.ExecuteScalarObject<NghiPhepModel>(_nghiPhep_GetByID, DATA_PROVIDER_NAME, idnv, ngaybd);
            return data;
        }

        public int Delete(int idnv, DateTime ngaybd)
        {
            var result = AppProcessor.ProcedureProvider.Execute(_nghiPhep_Delete, DATA_PROVIDER_NAME, idnv, ngaybd);
            return result.GetValueOrDefault(0);
        }

        public int Save(NghiPhepModel model)
        {
            var result = AppProcessor.ProcedureProvider.Execute(_nghiPhep_Save, DATA_PROVIDER_NAME,
                model.IDNV,
                model.NgayBD,
                model.NgayKT,
                model.LyDo,
                model.MANVDuyet,
                model.Duyet);
            
            return result.GetValueOrDefault(0);
        }
    }
}
