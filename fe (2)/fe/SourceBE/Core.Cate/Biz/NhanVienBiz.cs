using System;
using System.Collections.Generic;
using System.Linq;
using Core.Cate.Models;
using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Processors;

namespace Core.Cate.Biz
{
    public class NhanVienBiz
    {
        private const string DATA_PROVIDER_NAME = "CenIT.Provider.Major";
        private readonly string _nhanVien_Save = "NhanVien_Save";
        private readonly string _nhanVien_Get = "NhanVien_Get";
        private readonly string _nhanVien_Delete = "NhanVien_Delete";
        private readonly string _nhanVien_GetByID = "NhanVien_GetByID";

        /// <summary>
        /// Lấy danh sách nhân viên với phân trang, tìm kiếm, sắp xếp
        /// </summary>
        /// <returns>Danh sách nhân viên</returns>
        public List<NhanVienModel> LoadList(out int total, BaseSearchModel search)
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

            var data = AppProcessor.ProcedureProvider.ExecuteTypedList<NhanVienModel>(_nhanVien_Get,
                DATA_PROVIDER_NAME, search.Search, search.Order, search.OrderDir, search.StartIndex, search.PageSize);
            
            total = 0;
            if (data != null && data.Count > 0)
                total = int.Parse(data.First()?.TotalRow.ToString() ?? "0");
            else
                return new List<NhanVienModel>();

            // RBAC Filtering
            if (search.RequestorRole == 0) // Employee
            {
                data = data.Where(x => x.IDNV == search.RequestorIDNV).ToList();
            }
            else if (search.RequestorRole == 2) // Manager
            {
                data = data.Where(x => x.IDPB == search.RequestorIDPB).ToList();
            }

            total = data.Count; // Update total
            return data;
        }

        /// <summary>
        /// Lấy toàn bộ danh sách nhân viên
        /// </summary>
        /// <returns>Danh sách nhân viên</returns>
        public List<NhanVienModel> GetAll()
        {
            int total;
            var search = new BaseSearchModel{ PageSize = 1000, RequestorRole = 1 };
            var list = LoadList(out total, search);
            return list;
        }

        /// <summary>
        /// Lấy thông tin nhân viên theo ID
        /// </summary>
        /// <returns>Thông tin nhân viên</returns>
        public NhanVienModel LoadDetail(int ID)
        {
            var data = AppProcessor.ProcedureProvider.ExecuteScalarObject<NhanVienModel>(_nhanVien_GetByID, DATA_PROVIDER_NAME, ID);
            return data;
        }

        public NhanVienModel GetByID(int ID)
        {
            return LoadDetail(ID);
        }

        /// <summary>
        /// Xóa nhân viên theo ID
        /// </summary>
        /// <returns>Kết quả thực hiện</returns>
        public int Delete(int IDNV)
        {
            var result = AppProcessor.ProcedureProvider.Execute(_nhanVien_Delete, DATA_PROVIDER_NAME, IDNV);
            return result.GetValueOrDefault(0);
        }

        /// <summary>
        /// Lưu thông tin nhân viên (thêm mới hoặc cập nhật)
        /// </summary>
        /// <returns>Kết quả thực hiện (ID nhân viên hoặc mã lỗi)</returns>
        public int Save(NhanVienModel model)
        {
            var result = AppProcessor.ProcedureProvider.Execute(_nhanVien_Save, DATA_PROVIDER_NAME,
                model.IDNV,
                model.MaNV,
                model.HoNV,
                model.TenNV,
                model.GioiTinh,
                model.NgaySinh,
                model.DiaChi,
                model.SoDienThoai,
                model.Email,
                model.IDPB,
                model.Admin,
                model.IDTT,
                model.NgayVaoLam,
                model.PassWordHash);
            
            return result.GetValueOrDefault(0);
        }
    }
}
