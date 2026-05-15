import React, { useEffect, useState } from 'react';
import {
    Users,
    Building2,
    DollarSign,
    Clock,
    LayoutDashboard
} from 'lucide-react';
import {
    PieChart, Pie, Cell,
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import dashboardService, { type DashboardStats } from '../services/dashboardService';
import './Dashboard.css';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

const DashboardPage = () => {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await dashboardService.getSummary();
                setStats(data);
            } catch (error) {
                console.error("Failed to fetch dashboard stats", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) {
        return <div className="loading-container">Đang tải dữ liệu...</div>;
    }

    if (!stats) {
        return <div className="error-message">Không thể tải dữ liệu thống kê.</div>;
    }

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
    };

    return (
        <div className="dashboard-container">
            <div className="dashboard-header">
                <LayoutDashboard className="dashboard-icon" />
                <div>
                    <h1>Tổng quan nhân sự</h1>
                    <p className="dashboard-subtitle">Số liệu thống kê thời gian thực</p>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="summary-grid">
                <StatCard
                    icon={<Users className="stat-icon" />}
                    title="Tổng Nhân viên"
                    value={stats.TotalEmployees}
                    colorClass="bg-blue"
                />
                <StatCard
                    icon={<Building2 className="stat-icon" />}
                    title="Phòng ban"
                    value={stats.TotalDepartments}
                    colorClass="bg-green"
                />
                <StatCard
                    icon={<DollarSign className="stat-icon" />}
                    title="Quỹ lương tháng này"
                    value={formatCurrency(stats.TotalSalary)}
                    colorClass="bg-purple"
                />
                <StatCard
                    icon={<Clock className="stat-icon" />}
                    title="Nhân viên đi trễ"
                    value={stats.TotalLateEmployees}
                    colorClass="bg-orange"
                />
            </div>

            {/* Charts */}
            <div className="charts-grid">
                {/* Pie Chart: Employee per Dept */}
                <div className="chart-container">
                    <h3 className="chart-title">Phân bổ nhân sự</h3>
                    <div style={{ height: '320px', width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={stats.PieChartData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
                                    outerRadius={100}
                                    fill="#8884d8"
                                    dataKey="Count"
                                    nameKey="DepartmentName"
                                >
                                    {stats.PieChartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Bar Chart: Income Structure */}
                <div className="chart-container">
                    <h3 className="chart-title">Cấu trúc thu nhập (Trung bình)</h3>
                    <div style={{ height: '320px', width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={stats.BarChartData}
                                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="DepartmentName" interval={0} tick={{ fontSize: 12 }} />
                                <YAxis />
                                <Tooltip formatter={(value?: number) => formatCurrency(value || 0)} />
                                <Legend />
                                <Bar dataKey="TotalBasicSalary" name="Lương CB" stackId="a" fill="#8884d8" />
                                <Bar dataKey="TotalAllowances" name="Phụ cấp" stackId="a" fill="#82ca9d" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ icon, title, value, colorClass }: { icon: React.ReactNode, title: string, value: string | number, colorClass: string }) => (
    <div className="stat-card">
        <div className={`stat-icon-wrapper ${colorClass}`}>
            {icon}
        </div>
        <div>
            <p className="stat-title">{title}</p>
            <h3 className="stat-value">{value}</h3>
        </div>
    </div>
);

export default DashboardPage;
