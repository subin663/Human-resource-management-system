import api from './api';

export interface DashboardStats {
    TotalEmployees: number;
    TotalDepartments: number;
    TotalSalary: number;
    TotalLateEmployees: number;
    PieChartData: {
        DepartmentName: string;
        Count: number;
    }[];
    BarChartData: {
        DepartmentName: string;
        TotalBasicSalary: number;
        TotalAllowances: number;
        TotalIncome: number;
    }[];
}

const dashboardService = {
    getSummary: async (): Promise<DashboardStats> => {
        const response = await api.get('/dashboard/summary');
        // Check if data is wrapped in { success: true, data: ... }
        if (response.data && response.data.data) {
            return response.data.data;
        }
        return response.data;
    }
};

export default dashboardService;
