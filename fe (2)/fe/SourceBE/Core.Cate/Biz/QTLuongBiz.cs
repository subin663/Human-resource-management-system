using System;
using System.Collections.Generic;
using System.Linq;
using Core.Cate.Models;
using TSFramework.Libs.Models.Base;
using TSFramework.Libs.Processors;

namespace Core.Cate.Biz
{
    public class QTLuongBiz
    {
        // Initializing Biz layers
        private NhanVienBiz _nhanVienBiz = new NhanVienBiz();
        private ChucVuBiz _chucVuBiz = new ChucVuBiz();
        private PhuCapBiz _phuCapBiz = new PhuCapBiz();
        private NV_PCBiz _nvPcBiz = new NV_PCBiz();
        private ChamCongBiz _chamCongBiz = new ChamCongBiz();
        private CaLamViecBiz _caLamViecBiz = new CaLamViecBiz();
        private NghiPhepBiz _nghiPhepBiz = new NghiPhepBiz();

        private const string DATA_PROVIDER_NAME = "CenIT.Provider.Major";
        private readonly string _qtLuong_Save = "QTLuong_Save";
        private readonly string _qtLuong_Get = "QTLuong_Get";
        private readonly string _qtLuong_Delete = "QTLuong_Delete";
        private readonly string _qtLuong_GetByID = "QTLuong_GetByID";

        public List<QTLuongModel> LoadList(out int total, QTLuongSearchModel search)
        {
            // 0. Normalize Search Params
            if (search == null) search = new QTLuongSearchModel();
            if (search.PageSize <= 0) search.PageSize = 10;
            if (string.IsNullOrEmpty(search.Order)) search.Order = "0";
            if (string.IsNullOrEmpty(search.OrderDir)) search.OrderDir = "ASC";

            // STRICT REQUIREMENT: Only Admin (Role 1) can view Payroll
            if (search.RequestorRole != 1)
            {
                total = 0;
                return new List<QTLuongModel>();
            }
            
            DateTime targetDate = DateTime.Now;
            if (search.Month.HasValue && search.Year.HasValue)
            {
                 // Start of the selected month
                 targetDate = new DateTime(search.Year.Value, search.Month.Value, 1);
            }

            // 1. Fetch Helper Data (All)
            var employees = _nhanVienBiz.GetAll(); 
            var positions = _chucVuBiz.GetAll();
            var allowances = _phuCapBiz.GetAll();
            var shifts = _caLamViecBiz.GetAll();

            // 2. Fetch Existing Payroll Records (from DB) to get saved IDCV
            // Use Admin Role (1) to ensure we get all records for merging
            // Create a temp search model to fetch all for this month
            var dbSearch = new QTLuongSearchModel 
            { 
                Month = search.Month, 
                Year = search.Year, 
                PageSize = 10000,
                RequestorRole = 1 
            };
            
            var payrollRecords = AppProcessor.ProcedureProvider.ExecuteTypedList<QTLuongModel>(_qtLuong_Get,
                DATA_PROVIDER_NAME, dbSearch.Search, dbSearch.Order, dbSearch.OrderDir, dbSearch.StartIndex, dbSearch.PageSize);
            
            if (payrollRecords == null) payrollRecords = new List<QTLuongModel>();

            // Fetch Transaction Data
            int temp;
            var empAllowances = _nvPcBiz.LoadList(out temp, new BaseSearchModel { PageSize = 2000, RequestorRole = 1 });
            var attendanceList = _chamCongBiz.LoadList(out temp, new BaseSearchModel { PageSize = 5000, RequestorRole = 1 });

            List<QTLuongModel> result = new List<QTLuongModel>();

            foreach (var emp in employees)
            {
                // Try to find existing record in DB
                var dbRecord = payrollRecords.FirstOrDefault(x => x.IDNV == emp.IDNV);

                // Create transient record, preferring DB data for IDCV
                var record = new QTLuongModel
                {
                     IDNV = emp.IDNV,
                     MaNV = emp.MaNV,
                     TenNV = emp.TenNV,
                     // If DB record exists and has IDCV, use it. Else use Employee's IDCV.
                     IDCV = (dbRecord != null && dbRecord.IDCV > 0) ? dbRecord.IDCV : (emp.IDCV ?? 0),
                     IDPB = emp.IDPB ?? 0,
                     NgayBD = targetDate
                };

                // A. Basic Salary (From IDCV in Record)
                var position = positions.FirstOrDefault(p => p.IDCV == record.IDCV);
                if (position != null)
                {
                    record.TenChucVu = position.TenCV;
                    record.LuongCB = position.LuongCB ?? 0;
                }

                // B. Allowances & Manual Deductions (NV_PC)
                var myAllowances = empAllowances.Where(x => x.IDNV == record.IDNV).ToList();
                foreach (var pc in myAllowances)
                {
                    var pcDef = allowances.FirstOrDefault(a => a.IDPC == pc.IDPC);
                    if (pcDef != null)
                    {
                        // Enable support for both Positive and Negative values in DB
                        // We take Absolute value for specific categories because the final formula SUBTRACTS them.
                        decimal rawAmount = (decimal)(pc.SoLuongPC ?? 0) * (pcDef.DonGiaPC ?? 0);
                        decimal absAmount = Math.Abs(rawAmount);

                        string nameLower = pcDef.TenPC.ToLower();
                        
                        // Check if it is a Deduction (Phạt / Khấu trừ)
                        if (nameLower.Contains("phạt") || nameLower.Contains("phat") || nameLower.Contains("deadline") || nameLower.Contains("đi trễ") || nameLower.Contains("di tre"))
                        {
                            if (nameLower.Contains("không phép") || nameLower.Contains("khong phep"))
                            {
                                record.PhatNghiKhongPhep += absAmount;
                            }
                            else if (nameLower.Contains("deadline"))
                            {
                                record.KhauTruDeadline += absAmount;
                            }
                            else if (nameLower.Contains("đi trễ") || nameLower.Contains("di tre"))
                            {
                                record.TienPhat += absAmount;
                            }
                            else
                            {
                                record.KhauTruDeadline += absAmount;
                            }
                        }
                        else
                        {
                            // Income: Keep as is (usually positive)
                            // If user sets negative for income, it will reduce total (correct).
                            record.TongPhuCap += rawAmount; 

                            if (nameLower.Contains("ăn trưa") || nameLower.Contains("an trua")) record.PhuCapAnTrua += rawAmount;
                            else if (nameLower.Contains("xăng") || nameLower.Contains("xang")) record.PhuCapXangXe += rawAmount;
                            else if (nameLower.Contains("điện thoại") || nameLower.Contains("dien thoai")) record.PhuCapDienThoai += rawAmount;
                        }
                    }
                }

                // C. Deductions (ChamCong)
                var myAttendance = attendanceList.Where(x => x.IDNV == record.IDNV && x.TgVao.Month == targetDate.Month && x.TgVao.Year == targetDate.Year).ToList();
                int totalLateMinutes = 0;
                foreach (var att in myAttendance)
                {
                    var shift = shifts.FirstOrDefault(s => s.IDCa == att.IDCa);
                    if (shift != null && shift.TgBD.HasValue)
                    {
                        var shiftStart = shift.TgBD.Value;
                        var checkIn = att.TgVao.TimeOfDay;
                        if (checkIn > shiftStart)
                        {
                            totalLateMinutes += (int)(checkIn - shiftStart).TotalMinutes;
                        }
                    }
                }
                record.SoPhutDiTre = totalLateMinutes;
                record.TienPhat += totalLateMinutes * 5000;

                // Final Calc
                record.ThucLanh = (record.LuongCB + record.TongPhuCap) - (record.TienPhat + record.PhatNghiKhongPhep + record.KhauTruDeadline);
                record.TongThuNhap = record.LuongCB + record.TongPhuCap;

                result.Add(record);
            }
            
            // RBAC Filtering
            if (search.RequestorRole == 0) // Employee
            {
                result = result.Where(x => x.IDNV == search.RequestorIDNV).ToList();
            }
            else if (search.RequestorRole == 2) // Manager
            {
                // result = result.Where(x => x.IDPB == search.RequestorIDPB).ToList();
                // Warning: QTLuongModel transient objects need IDPB populated from Employee. 
                // Currently populate above: IDPB = emp.IDPB.
                result = result.Where(x => x.IDPB == search.RequestorIDPB).ToList();
            }

            total = result.Count; // Update total after filter
            return result;
        }

        public QTLuongModel LoadDetail(int idnv, int idcv, DateTime ngaybd)
        {
            var data = AppProcessor.ProcedureProvider.ExecuteScalarObject<QTLuongModel>(_qtLuong_GetByID, DATA_PROVIDER_NAME, idnv, idcv, ngaybd);
            return data;
        }

        public int Delete(int idnv, int idcv, DateTime ngaybd)
        {
            var result = AppProcessor.ProcedureProvider.Execute(_qtLuong_Delete, DATA_PROVIDER_NAME, idnv, idcv, ngaybd);
            return result.GetValueOrDefault(0);
        }

        public int Save(QTLuongModel model)
        {
            var result = AppProcessor.ProcedureProvider.Execute(_qtLuong_Save, DATA_PROVIDER_NAME,
                model.IDNV,
                model.IDCV,
                model.NgayBD);
            
            return result.GetValueOrDefault(0);
        }
    }
}
