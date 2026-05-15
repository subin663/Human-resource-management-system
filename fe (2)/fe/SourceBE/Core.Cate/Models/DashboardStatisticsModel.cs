using System;
using System.Collections.Generic;

namespace Core.Cate.Models
{
    public class DashboardStatisticsModel
    {
        // Summary Cards
        public int TotalEmployees { get; set; }
        public int TotalDepartments { get; set; }
        public decimal TotalSalary { get; set; } // Current Month
        public int TotalLateEmployees { get; set; } // Current Month

        // Charts
        public List<DeptEmployeeStat> PieChartData { get; set; }
        public List<DeptIncomeStat> BarChartData { get; set; }

        public DashboardStatisticsModel()
        {
            PieChartData = new List<DeptEmployeeStat>();
            BarChartData = new List<DeptIncomeStat>();
        }
    }

    public class DeptEmployeeStat
    {
        public string DepartmentName { get; set; }
        public int Count { get; set; }
    }

    public class DeptIncomeStat
    {
        public string DepartmentName { get; set; }
        public decimal TotalBasicSalary { get; set; }
        public decimal TotalAllowances { get; set; }
        public decimal TotalIncome { get; set; } // Sum of both
    }
}
