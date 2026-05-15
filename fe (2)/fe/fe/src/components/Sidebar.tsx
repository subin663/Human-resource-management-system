
import { useNavigate } from 'react-router-dom';
import {
    Users,
    Clock,
    Calendar,
    DollarSign,
    Shield,
    Settings,
    LayoutDashboard,
    LogOut,
    Building2
} from 'lucide-react';

interface SidebarProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
}

const MENU_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'nhanvien', label: 'Nhân sự', icon: Users },
    { id: 'phongban', label: 'Phòng ban', icon: Building2 },
    { id: 'chamcong', label: 'Chấm công', icon: Clock },
    { id: 'nghiphep', label: 'Nghỉ phép', icon: Calendar },
    { id: 'qtluong', label: 'Lương', icon: DollarSign },
    { id: 'quyen', label: 'Quyền', icon: Shield },
    { id: 'caidat', label: 'Cài đặt', icon: Settings },
];

export default function Sidebar({ activeTab, onTabChange }: SidebarProps) {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <div style={{
            width: '280px',
            height: '100vh',
            backgroundColor: '#1C2536',
            color: '#9DA4AE',
            display: 'flex',
            flexDirection: 'column',
            position: 'fixed',
            left: 0,
            top: 0
        }}>
            {/* Logo */}
            <div style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: '#6366F1',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: '20px'
                }}>
                    D
                </div>
                <div style={{ color: 'white', fontWeight: 'bold', fontSize: '18px' }}>DeviasKit</div>
            </div>

            {/* Menu */}
            <div style={{ flex: 1, padding: '0 16px' }}>
                {MENU_ITEMS.filter(item => {
                    const userStr = localStorage.getItem('user');
                    if (!userStr) return false;
                    const user = JSON.parse(userStr);
                    const role = user.role !== undefined ? parseInt(user.role) : 0;

                    // 1. Admin (1): Show All
                    if (role === 1) return true;

                    // 2. Manager (2): Hide restricted items
                    if (role === 2) {
                        return !['phongban', 'quyen', 'caidat'].includes(item.id);
                    }

                    // 3. Employee (0): Hide more items
                    if (role === 0) {
                        return !['dashboard', 'nhanvien', 'phongban', 'quyen', 'caidat'].includes(item.id);
                    }

                    return false;
                }).map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;

                    return (
                        <div
                            key={item.id}
                            onClick={() => navigate(`/${item.id}`)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                padding: '12px 16px',
                                cursor: 'pointer',
                                borderRadius: '8px',
                                marginBottom: '4px',
                                backgroundColor: isActive ? 'rgba(255, 255, 255, 0.04)' : 'transparent',
                                color: isActive ? '#FFFFFF' : '#9DA4AE',
                                fontWeight: isActive ? 600 : 500
                            }}
                        >
                            <Icon size={20} color={isActive ? '#6366F1' : '#9DA4AE'} />
                            <span>{item.label}</span>
                        </div>
                    );
                })}
            </div>

            {/* Footer / Logout */}
            <div style={{ padding: '24px', borderTop: '1px solid rgba(255, 255, 255, 0.12)' }}>
                <div
                    onClick={handleLogout}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '12px 16px',
                        cursor: 'pointer',
                        color: '#9DA4AE'
                    }}>
                    <LogOut size={20} />
                    <span>Đăng xuất</span>
                </div>
            </div>
        </div>
    );
}
