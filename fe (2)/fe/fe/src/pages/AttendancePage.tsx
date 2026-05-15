import { useState, useEffect } from 'react';
import { Search, Calendar, Clock, X, CheckCircle } from 'lucide-react';
import api from '../services/api';

// Interface matching the C# backend model (inferred)
interface ChamCong {
    IDNV: number;
    IDCa: number;
    HoTen?: string;
    TenNV?: string;
    TgVao: string;  // DateTime
    TgRa?: string;  // DateTime (nullable)
    ThoiGianLam?: string; // Optional, might need calculation
}

interface CaLamViec {
    IDCa: number;
    TenCa: string;
    TgBD: string; // TimeSpan string "hh:mm:ss"
    TgKT: string; // TimeSpan string "hh:mm:ss"
}

export default function AttendancePage() {
    const [data, setData] = useState<ChamCong[]>([]);
    const [employees, setEmployees] = useState<Record<string | number, string>>({});
    const [shifts, setShifts] = useState<Record<number, CaLamViec>>({});
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [showQR, setShowQR] = useState(false);
    const [showSchedule, setShowSchedule] = useState(false);

    // Date filter state, default to sessionStorage or today
    const [fromDate, setFromDate] = useState<string>(() => {
        return sessionStorage.getItem('attendance_from_date') || new Date().toISOString().split('T')[0];
    });
    const [toDate, setToDate] = useState<string>(() => {
        return sessionStorage.getItem('attendance_to_date') || new Date().toISOString().split('T')[0];
    });

    // Save date to sessionStorage when it changes
    useEffect(() => {
        sessionStorage.setItem('attendance_from_date', fromDate);
        sessionStorage.setItem('attendance_to_date', toDate);
    }, [fromDate, toDate]);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                // Fetch Attendance, Employees, and WorkShifts using POST
                const [attendanceRes, employeeRes, shiftRes] = await Promise.all([
                    api.post('/chamcong/list', { pageSize: 100 }),
                    api.post('/nhanvien/list', { pageSize: 1000 }),
                    api.post('/calamviec/list', { pageSize: 100 })
                ]);

                console.log("Attendance Data:", attendanceRes.data);
                console.log("Employee Data:", employeeRes.data);
                console.log("Shift Data:", shiftRes.data);

                if (attendanceRes.data && Array.isArray(attendanceRes.data.data)) {
                    setData(attendanceRes.data.data);
                } else {
                    setData([]);
                }

                // Process employees
                const empMap: Record<number, string> = {};
                if (Array.isArray(employeeRes.data.data)) {
                    employeeRes.data.data.forEach((emp: any) => {
                        const fullName = `${emp.HoNV || ''} ${emp.TenNV || ''}`.trim();
                        empMap[emp.IDNV] = fullName || emp.TenNV || `NV ${emp.MaNV}`;
                    });
                }
                setEmployees(empMap);

                // Process shifts
                const shiftMap: Record<number, CaLamViec> = {};
                if (Array.isArray(shiftRes.data.data)) {
                    shiftRes.data.data.forEach((shift: CaLamViec) => {
                        shiftMap[shift.IDCa] = shift;
                    });
                }
                setShifts(shiftMap);

            } catch (err: any) {
                console.error("Error fetching data:", err);
                const errorMsg = err.response?.data?.ExceptionMessage || err.response?.data?.Message || err.message || "Không thể tải dữ liệu.";
                setError(`Lỗi: ${errorMsg}`);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Helper to get Time from DateTime string
    const formatTime = (dateString?: string) => {
        if (!dateString) return '--:--';
        return new Date(dateString).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    };

    // Helper to get Date from DateTime string
    const formatDate = (dateString?: string) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString('vi-VN');
    };



    const getEmployeeName = (idnv: number) => {
        return employees[idnv] || `#${idnv}`;
    };

    // Safe date comparison
    const filteredData = (Array.isArray(data) ? data : []).filter(item => {
        if (!item.TgVao) return false;
        try {
            const date = new Date(item.TgVao);
            if (isNaN(date.getTime())) return false;
            const itemDate = date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
            return itemDate >= fromDate && itemDate <= toDate;
        } catch (e) {
            return false;
        }
    }).sort((a, b) => {
        const timeA = new Date(a.TgVao || 0).getTime();
        const timeB = new Date(b.TgVao || 0).getTime();
        return timeB - timeA;
    });

    const calculateLateMinutes = (item: ChamCong) => {
        const shift = shifts[item.IDCa];
        if (!shift || !shift.TgBD || !item.TgVao) return 0;

        try {
            const checkIn = new Date(item.TgVao);
            if (isNaN(checkIn.getTime())) return 0;

            const dateStr = item.TgVao.includes('T') ? item.TgVao.split('T')[0] : item.TgVao.split(' ')[0];
            const shiftStart = new Date(`${dateStr}T${shift.TgBD}`);

            if (isNaN(shiftStart.getTime())) return 0;

            if (checkIn > shiftStart) {
                const diffMs = checkIn.getTime() - shiftStart.getTime();
                return Math.floor(diffMs / 60000); // Minutes
            }
        } catch (e) {
            return 0;
        }
        return 0;
    };

    return (
        <div style={{ padding: '0 20px' }}>
            {/* Page Header */}
            <div style={{ marginBottom: '32px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 8px 0', textAlign: 'left' }}>Quản lý Chấm công</h1>
                <div style={{ color: '#6C737F', fontSize: '14px', textAlign: 'left' }}>
                    Theo dõi thời gian làm việc của nhân viên
                </div>
            </div>

            {/* Action Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div style={{ position: 'relative', width: '300px' }}>
                    <Search size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9DA4AE' }} />
                    <input
                        type="text"
                        placeholder="Tìm kiếm nhân viên..."
                        style={{
                            width: '100%',
                            padding: '10px 10px 10px 40px',
                            borderRadius: '8px',
                            border: '1px solid #E5E7EB',
                            outline: 'none'
                        }}
                    />
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <button
                        onClick={() => setShowSchedule(true)}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px 16px',
                            backgroundColor: 'white',
                            border: '1px solid #E5E7EB',
                            borderRadius: '8px',
                            color: '#111927',
                            fontWeight: 600,
                            cursor: 'pointer'
                        }}>
                        <Clock size={20} />
                        Lịch làm việc
                    </button>

                    {/* Attendance Button Logic */}
                    {(() => {
                        // 1. Get current user
                        const userStr = localStorage.getItem('user');
                        let userId = -1;
                        if (userStr) {
                            try {
                                const user = JSON.parse(userStr);
                                userId = user.idnv || user.IDNV;
                            } catch (e) {
                                console.error("Error parsing user from localStorage", e);
                            }
                        }

                        // 2. Determine today's state
                        const todayStr = new Date().toISOString().split('T')[0];
                        const todayRecord = data.find(item => {
                            if (item.IDNV !== userId) return false;
                            if (!item.TgVao) return false;
                            const itemDate = item.TgVao.split('T')[0];
                            return itemDate === todayStr;
                        });

                        let attendanceState: 'NONE' | 'CHECKED_IN' | 'COMPLETED' = 'NONE';
                        if (todayRecord) {
                            if (todayRecord.TgRa) {
                                attendanceState = 'COMPLETED';
                            } else {
                                attendanceState = 'CHECKED_IN';
                            }
                        }

                        // 3. Helper to get current shift
                        const getCurrentShift = () => {
                            const now = new Date();
                            const currentTimeStr = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); // HH:mm:ss

                            const shiftList = Object.values(shifts);
                            if (shiftList.length === 0) return null;

                            // Sort shifts by start time to handle "upcoming" logic correctly
                            shiftList.sort((a, b) => (a.TgBD || '').localeCompare(b.TgBD || ''));

                            // Try to find a shift that we are currently in
                            const current = shiftList.find(s => {
                                if (!s.TgBD || !s.TgKT) return false;
                                return currentTimeStr >= s.TgBD && currentTimeStr <= s.TgKT;
                            });
                            if (current) return current;

                            // If not in any shift, find the next one
                            const next = shiftList.find(s => {
                                if (!s.TgBD) return false;
                                return currentTimeStr < s.TgBD;
                            });
                            if (next) return next;

                            // If all else fails (e.g. late night), return the first one or the last one? 
                            // Defaulting to the first shift usually makes sense for a fresh day.
                            return shiftList[0];
                        };

                        const handleAttendance = async () => {
                            const actionName = attendanceState === 'NONE' ? 'Vào Ca' : 'Ra Ca';
                            if (!window.confirm(`Bạn có chắc muốn ${actionName} lúc này?`)) return;

                            try {
                                if (userId === -1) {
                                    alert('Không tìm thấy thông tin đăng nhập!');
                                    return;
                                }
                                const user = JSON.parse(userStr || '{}');

                                // Smart shift selection
                                const workingShift = getCurrentShift();
                                // If checked in, use the shift from the record if possible, otherwise current logic
                                const idCa = (todayRecord && todayRecord.IDCa) ? todayRecord.IDCa : (workingShift ? workingShift.IDCa : 1);

                                const now = new Date();

                                const payload = {
                                    IDNV: userId,
                                    IDCa: idCa,
                                    TgVao: now.toISOString(),
                                    MaNVCC: user.MaNV || user.userName || 'SELF'
                                };

                                const res = await api.post('/chamcong/save', payload);
                                if (res.data && res.data.success) {
                                    alert(res.data.message);
                                    // Reload data without full page reload
                                    // Since we don't have the fetchData function exposed here easily without refactoring, 
                                    // a reload is acceptable for now, but strictly we should refactor fetchData to be reusable.
                                    // For this edit, let's trigger a reload to be safe.
                                    window.location.reload();
                                } else {
                                    alert('Chấm công thất bại: ' + (res.data?.message || 'Lỗi không xác định'));
                                }
                            } catch (err: any) {
                                console.error(err);
                                alert('Có lỗi xảy ra: ' + (err.response?.data?.Message || err.message));
                            }
                        };

                        // Render based on state
                        if (attendanceState === 'COMPLETED') {
                            return (
                                <button
                                    disabled
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        padding: '8px 16px',
                                        backgroundColor: '#9DA4AE',
                                        border: 'none',
                                        borderRadius: '8px',
                                        color: 'white',
                                        fontWeight: 600,
                                        cursor: 'not-allowed'
                                    }}>
                                    <CheckCircle size={20} />
                                    Đã hoàn thành
                                </button>
                            );
                        }

                        return (
                            <button
                                onClick={handleAttendance}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    padding: '8px 16px',
                                    backgroundColor: attendanceState === 'NONE' ? '#10B981' : '#F59E0B', // Green for Check-in, Orange for Check-out
                                    border: 'none',
                                    borderRadius: '8px',
                                    color: 'white',
                                    fontWeight: 600,
                                    cursor: 'pointer'
                                }}>
                                <CheckCircle size={20} />
                                {attendanceState === 'NONE' ? 'Vào Ca' : 'Ra Ca'}
                            </button>
                        );
                    })()}

                    {/* Date Picker Range */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        backgroundColor: 'white',
                        border: '1px solid #E5E7EB',
                        borderRadius: '8px',
                        padding: '4px 8px',
                        gap: '8px'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <span style={{ fontSize: '12px', color: '#6C737F', fontWeight: 500 }}>Từ:</span>
                            <input
                                type="date"
                                value={fromDate}
                                onChange={(e) => setFromDate(e.target.value)}
                                style={{
                                    border: 'none',
                                    outline: 'none',
                                    color: '#111927',
                                    fontWeight: 500,
                                    fontFamily: 'inherit',
                                    fontSize: '13px'
                                }}
                            />
                        </div>
                        <div style={{ width: '1px', height: '20px', backgroundColor: '#E5E7EB' }}></div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <span style={{ fontSize: '12px', color: '#6C737F', fontWeight: 500 }}>Đến:</span>
                            <input
                                type="date"
                                value={toDate}
                                onChange={(e) => setToDate(e.target.value)}
                                style={{
                                    border: 'none',
                                    outline: 'none',
                                    color: '#111927',
                                    fontWeight: 500,
                                    fontFamily: 'inherit',
                                    fontSize: '13px'
                                }}
                            />
                        </div>
                    </div>

                    <button
                        onClick={() => {
                            const today = new Date().toISOString().split('T')[0];
                            setFromDate(today);
                            setToDate(today);
                        }}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px 16px',
                            backgroundColor: 'white',
                            border: '1px solid #E5E7EB',
                            borderRadius: '8px',
                            color: '#111927',
                            fontWeight: 600,
                            cursor: 'pointer'
                        }}>
                        <Calendar size={20} />
                        Hôm nay
                    </button>
                    {/* Filter button - kept for future use or removed if redundant */}
                    {/* <button style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 16px',
                        backgroundColor: 'white',
                        border: '1px solid #E5E7EB',
                        borderRadius: '8px',
                        color: '#111927',
                        fontWeight: 600,
                        cursor: 'pointer'
                    }}>
                        <Filter size={20} />
                        Lọc
                    </button> */}
                </div>
            </div>

            {/* Table Card */}
            <div style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.08)',
                overflow: 'hidden',
                border: '1px solid #E5E7EB'
            }}>
                {loading && <div style={{ padding: '24px', textAlign: 'center' }}>Đang tải dữ liệu...</div>}
                {error && <div style={{ padding: '24px', textAlign: 'center', color: 'red' }}>{error}</div>}

                {!loading && !error && (
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Nhân viên</th>
                                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Ngày</th>
                                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Giờ vào</th>
                                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Phút trễ</th>
                                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Giờ ra</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredData.length === 0 && !loading && !error && (
                                <tr>
                                    <td colSpan={5} style={{ padding: '24px', textAlign: 'center', color: '#999' }}>
                                        Không có dữ liệu chấm công từ {formatDate(fromDate)} đến {formatDate(toDate)}.
                                    </td>
                                </tr>
                            )}

                            {filteredData.map((item, index) => (
                                <tr key={index} style={{ borderBottom: '1px solid #E5E7EB' }}>
                                    <td style={{ padding: '16px', fontWeight: 500, color: '#111927' }}>
                                        {getEmployeeName(item.IDNV)}
                                    </td>
                                    <td style={{ padding: '16px', color: '#6C737F' }}>
                                        {formatDate(item.TgVao)}
                                    </td>
                                    <td style={{ padding: '16px', color: '#047857', fontWeight: 500 }}>{formatTime(item.TgVao)}</td>
                                    <td style={{ padding: '16px', color: calculateLateMinutes(item) > 0 ? '#B91C1C' : '#6C737F', fontWeight: 500 }}>
                                        {calculateLateMinutes(item) > 0 ? `${calculateLateMinutes(item)} phút` : '-'}
                                    </td>
                                    <td style={{ padding: '16px', color: '#B91C1C', fontWeight: 500 }}>{formatTime(item.TgRa)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* QR Code Modal */}
            {showQR && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }} onClick={() => setShowQR(false)}>
                    <div style={{
                        backgroundColor: 'white',
                        padding: '32px',
                        borderRadius: '16px',
                        textAlign: 'center',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                        maxWidth: '400px',
                        width: '90%'
                    }} onClick={e => e.stopPropagation()}>
                        <h2 style={{ marginTop: 0, marginBottom: '16px', color: '#111927' }}>Quét mã để chấm công</h2>
                        <div style={{ marginBottom: '24px', padding: '16px', backgroundColor: '#F9FAFB', borderRadius: '12px', display: 'inline-block' }}>
                            <img
                                src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=CheckIn_${new Date().toISOString()}`}
                                alt="Check-in QR Code"
                                style={{ display: 'block' }}
                            />
                        </div>
                        <p style={{ color: '#6C737F', marginBottom: '24px' }}>
                            Sử dụng ứng dụng chấm công để quét mã này. Mã sẽ hết hạn sau {new Date().toLocaleTimeString()}.
                        </p>
                        <button
                            onClick={() => setShowQR(false)}
                            style={{
                                padding: '10px 24px',
                                backgroundColor: '#6366F1',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                width: '100%'
                            }}
                        >
                            Đóng
                        </button>
                    </div>
                </div>
            )}

            {/* Schedule Modal */}
            {showSchedule && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }} onClick={() => setShowSchedule(false)}>
                    <div style={{
                        backgroundColor: 'white',
                        borderRadius: '16px',
                        width: '500px',
                        maxWidth: '90%',
                        padding: '24px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }} onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <h2 style={{ fontSize: '20px', fontWeight: 600, margin: 0 }}>Lịch làm việc chi tiết</h2>
                            <button onClick={() => setShowSchedule(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}>
                                <X size={24} color="#6C737F" />
                            </button>
                        </div>

                        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                                        <th style={{ padding: '12px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Tên Ca</th>
                                        <th style={{ padding: '12px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Bắt đầu</th>
                                        <th style={{ padding: '12px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Kết thúc</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {Object.values(shifts).map((shift) => (
                                        <tr key={shift.IDCa} style={{ borderBottom: '1px solid #E5E7EB' }}>
                                            <td style={{ padding: '12px', fontWeight: 600, color: '#111927' }}>{shift.TenCa}</td>
                                            <td style={{ padding: '12px', color: '#047857', fontWeight: 500 }}>{shift.TgBD}</td>
                                            <td style={{ padding: '12px', color: '#B91C1C', fontWeight: 500 }}>{shift.TgKT}</td>
                                        </tr>
                                    ))}
                                    {Object.keys(shifts).length === 0 && (
                                        <tr>
                                            <td colSpan={3} style={{ padding: '24px', textAlign: 'center', color: '#6C737F' }}>
                                                Chưa có dữ liệu ca làm việc.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div style={{ marginTop: '24px', textAlign: 'right' }}>
                            <button
                                onClick={() => setShowSchedule(false)}
                                style={{
                                    padding: '10px 20px',
                                    backgroundColor: 'white',
                                    border: '1px solid #E5E7EB',
                                    borderRadius: '8px',
                                    color: '#111927',
                                    fontWeight: 600,
                                    cursor: 'pointer'
                                }}
                            >
                                Đóng
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
