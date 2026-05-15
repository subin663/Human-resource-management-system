import { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { Save, ChevronDown, Check, User } from 'lucide-react';
import './PermissionPage.css';

interface UserPermission {
    IDNV: number;
    Permissions: string[];
}

interface NhanVien {
    IDNV: number;
    MaNV: string;
    HoNV: string;
    TenNV: string;
}

const AVAILABLE_PERMISSIONS = [
    { code: 'VIEW_SELF', label: 'Xem dữ liệu cá nhân' },
    { code: 'VIEW_DEPT', label: 'Xem dữ liệu phòng ban' },
    { code: 'VIEW_ALL', label: 'Xem toàn bộ dữ liệu (Giám đốc)' },
    { code: 'APPROVE_LEAVE', label: 'Duyệt nghỉ phép' },
    { code: 'MANAGE_SALARY', label: 'Quản lý bảng lương' },
    { code: 'MANAGE_STAFF', label: 'Quản lý nhân sự' },
    { code: 'MANAGE_SETTINGS', label: 'Cấu hình hệ thống' },
    { code: 'EDIT_TIMESHEET', label: 'Chỉnh sửa chấm công' },
];

export default function PermissionPage() {
    const [employees, setEmployees] = useState<NhanVien[]>([]);
    const [filteredEmps, setFilteredEmps] = useState<NhanVien[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);

    // Selected state
    const [selectedEmp, setSelectedEmp] = useState<NhanVien | null>(null);
    const [currentPerms, setCurrentPerms] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);

    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        loadEmployees();

        // Click outside to close dropdown
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const loadEmployees = async () => {
        try {
            const res = await api.post('/nhanvien/list', { PageSize: 1000 });
            const emps = res.data.data;
            setEmployees(emps);
            setFilteredEmps(emps);

            // Select first employee by default
            if (emps && emps.length > 0) {
                handleSelectEmployee(emps[0]);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        const term = e.target.value;
        setSearchTerm(term);
        setShowDropdown(true);

        const filtered = employees.filter(emp =>
            emp.HoNV.toLowerCase().includes(term.toLowerCase()) ||
            emp.TenNV.toLowerCase().includes(term.toLowerCase()) ||
            emp.MaNV.toLowerCase().includes(term.toLowerCase())
        );
        setFilteredEmps(filtered);
    };

    const handleSelectEmployee = (emp: NhanVien) => {
        setSelectedEmp(emp);
        setSearchTerm(`${emp.HoNV} ${emp.TenNV}`);
        setShowDropdown(false);
        loadUserPermissions(emp.IDNV);
    };

    const loadUserPermissions = async (idnv: number) => {
        setLoading(true);
        try {
            const res = await api.get('/permission/getall');
            const allPerms: UserPermission[] = res.data.data;
            const userPerm = allPerms.find(x => x.IDNV === idnv);
            setCurrentPerms(userPerm ? userPerm.Permissions : []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleTogglePerm = (code: string) => {
        setCurrentPerms(prev =>
            prev.includes(code)
                ? prev.filter(p => p !== code)
                : [...prev, code]
        );
    };

    const handleSave = async () => {
        if (!selectedEmp) return;
        try {
            await api.post('/permission/save', {
                IDNV: selectedEmp.IDNV,
                Permissions: currentPerms
            });
            alert('Đã lưu quyền hạn thành công!');
        } catch (err) {
            alert('Lưu thất bại');
        }
    };

    return (
        <div className="permission-container">
            <div className="permission-header">
                <h1>Phân quyền Chức năng</h1>
                <div className="permission-subtitle">Tìm kiếm nhân viên và cấp quyền truy cập hệ thống chi tiết</div>
            </div>

            {/* Search Section */}
            <div className="search-section" ref={dropdownRef}>
                <label className="search-label">Chọn nhân viên</label>
                <div className="search-input-wrapper">
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Nhập tên hoặc mã nhân viên để tìm..."
                        value={searchTerm}
                        onChange={handleSearch}
                        onFocus={() => setShowDropdown(true)}
                    />
                    <ChevronDown className="search-icon" size={20} />


                    {showDropdown && filteredEmps.length > 0 && (
                        <div className="dropdown-results">
                            {filteredEmps.map(emp => (
                                <div
                                    key={emp.IDNV}
                                    className="dropdown-item"
                                    onClick={() => handleSelectEmployee(emp)}
                                >
                                    <span className="emp-name">{emp.HoNV} {emp.TenNV}</span>
                                    <span className="emp-code">{emp.MaNV}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Main Content Area */}
            {selectedEmp ? (
                <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #E5E7EB' }}>
                    <div className="selected-emp-header">
                        <div className="emp-info">
                            <h2>{selectedEmp.HoNV} {selectedEmp.TenNV}</h2>
                            <p>Mã NV: <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{selectedEmp.MaNV}</span></p>
                        </div>
                        <button className="save-btn" onClick={handleSave}>
                            <Save size={18} />
                            Lưu cấu hình
                        </button>
                    </div>

                    {loading ? (
                        <div style={{ padding: '40px', textAlign: 'center' }}>Đang tải quyền...</div>
                    ) : (
                        <div className="permission-grid">
                            {AVAILABLE_PERMISSIONS.map(perm => (
                                <div
                                    key={perm.code}
                                    className={`perm-card ${currentPerms.includes(perm.code) ? 'active' : ''}`}
                                    onClick={() => handleTogglePerm(perm.code)}
                                >
                                    <div className="checkbox-visual">
                                        {currentPerms.includes(perm.code) && <Check size={14} />}
                                    </div>
                                    <div className="perm-content">
                                        <span className="perm-label">{perm.label}</span>
                                        <span className="perm-code">{perm.code}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ) : (
                <div className="empty-state">
                    <User size={64} color="#E5E7EB" style={{ marginBottom: '16px' }} />
                    <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Chưa chọn nhân viên</h3>
                    <p>Vui lòng tìm kiếm và chọn một nhân viên ở trên để bắt đầu phân quyền.</p>
                </div>
            )}
        </div>
    );
}
