import { useState, useEffect } from 'react';
import './App.css';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import EmployeeList from './pages/EmployeeList';
import DepartmentPage from './pages/DepartmentPage';
import AttendancePage from './pages/AttendancePage';
import LeavePage from './pages/LeavePage';
import PayrollPage from './pages/PayrollPage';
import PermissionPage from './pages/PermissionPage';
import SettingsPage from './pages/SettingsPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';

// Placeholder for other pages
const PlaceholderPage = ({ title }: { title: string }) => (
  <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
    <h2>{title}</h2>
    <p>Chức năng đang phát triển...</p>
  </div>
);

// Private Route Wrapper
const PrivateRoute = () => {
  // Check if authenticated
  const token = localStorage.getItem('token');
  return token ? <Outlet /> : <Navigate to="/login" />;
};

// Layout Component for Protected Pages
const MainLayout = () => {
  const [activeTab, setActiveTab] = useState('nhanvien');
  const location = useLocation();

  // Sync activeTab with URL path
  useEffect(() => {
    const path = location.pathname.replace('/', '');
    if (path && path !== activeTab) {
      setActiveTab(path);
    }
  }, [location.pathname]);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F9FAFB' }}>
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <main style={{
        flex: 1,
        marginLeft: '280px',
        padding: '32px',
        backgroundColor: '#F9FAFB',
        minHeight: '100vh'
      }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '32px', gap: '16px', padding: '0 20px' }}>
          {/* Header items */}
        </div>
        <Outlet />
      </main>
    </div>
  );
};

// ...

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<PrivateRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/nhanvien" element={<EmployeeList />} />
            <Route path="/phongban" element={<DepartmentPage />} />
            <Route path="/chamcong" element={<AttendancePage />} />
            <Route path="/nghiphep" element={<LeavePage />} />
            <Route path="/qtluong" element={<PayrollPage />} />
            <Route path="/quyen" element={<PermissionPage />} />
            <Route path="/caidat" element={<SettingsPage />} />
            <Route path="*" element={<PlaceholderPage title="Page Not Found" />} />
          </Route>
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
