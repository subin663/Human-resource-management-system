using System;
using System.Collections.Generic;
using System.Linq;
using Core.Cate.Models;
using TSFramework.Libs.Models.Base;

namespace Core.Cate.Biz
{
    public class DashboardBiz
    {
        private NhanVienBiz _nhanVienBiz = new NhanVienBiz();
        private PhongBanBiz _phongBanBiz = new PhongBanBiz();
        private QTLuongBiz _qtLuongBiz = new QTLuongBiz();
        private ChamCongBiz _chamCongBiz = new ChamCongBiz();

        public DashboardStatisticsModel GetStatistics()
        {
            var result = new DashboardStatisticsModel();
            var searchAll = new BaseSearchModel { PageSize = 10000, RequestorRole = 1 }; // Run as Admin to get all data

            // 1. Fetch Basic Lists
            var employees = _nhanVienBiz.GetAll();
            var departments = _phongBanBiz.GetAll();

            result.TotalEmployees = employees.Count;
            result.TotalDepartments = departments.Count;

            // 2. Fetch Payroll for Current Month
            int total;
            var qtSearch = new Models.QTLuongSearchModel 
            { 
                Month = DateTime.Now.Month, 
                Year = DateTime.Now.Year,
                PageSize = 10000,
                RequestorRole = 1 // Admin
            };
            var payrolls = _qtLuongBiz.LoadList(out total, qtSearch);

            result.TotalSalary = payrolls.Sum(x => x.ThucLanh);
            result.TotalLateEmployees = payrolls.Count(x => x.SoPhutDiTre > 0);

            // 3. Process Pie Chart (Employees per Dept)
            // Group employees by IDPB
            var empByDept = employees.GroupBy(x => x.IDPB ?? 0).ToList();
            foreach (var group in empByDept)
            {
                var dept = departments.FirstOrDefault(d => d.IDPB == group.Key);
                string deptName = (dept != null) ? dept.TenPB : "Chưa phân loại";
                
                result.PieChartData.Add(new DeptEmployeeStat
                {
                    DepartmentName = deptName,
                    Count = group.Count()
                });
            }

            // 4. Process Bar Chart (Income Structure per Dept)
            // Group payrolls by IDPB (Note: Payroll items might need IDPB from Employee matching if missing)
            var payrollByDept = payrolls.GroupBy(x => x.IDPB ?? 0).ToList();
            foreach (var group in payrollByDept)
            {
                var dept = departments.FirstOrDefault(d => d.IDPB == group.Key);
                string deptName = (dept != null) ? dept.TenPB : "Chưa phân loại";

                result.BarChartData.Add(new DeptIncomeStat
                {
                    DepartmentName = deptName,
                    TotalBasicSalary = group.Sum(x => x.LuongCB),
                    TotalAllowances = group.Sum(x => x.TongPhuCap),
                    TotalIncome = group.Sum(x => x.TongThuNhap)
                });
            }

            return result;
        }
    }
}
