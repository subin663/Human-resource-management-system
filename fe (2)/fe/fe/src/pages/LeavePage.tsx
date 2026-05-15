
import { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, CheckCircle, XCircle } from 'lucide-react';
import api from '../services/api';
import RequestLeaveModal from '../components/RequestLeaveModal';

// Interface matching the actual API response
interface NghiPhep {
    ID?: number;
    IDNV: number;
    NgayBD: string;       // Start Date
    NgayKT: string;       // End Date
    LyDo: string;         // Reason (Mapped to "Loại nghỉ phép")
    Duyet: number;        // Status: 1 = Approved, 0 = Pending/Unknown, -1 = Rejected
    MANVDuyet?: string;
}

export default function LeavePage() {
    const [data, setData] = useState<NghiPhep[]>([]);
    const [employees, setEmployees] = useState<Record<number, string>>({}); // Map IDNV -> Name
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'pending' | 'all'>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
    const [selectedLeave, setSelectedLeave] = useState<NghiPhep | null>(null);



    // Move fetchData outside useEffect to reuse it
    const fetchData = async () => {
        setLoading(true);
        try {
            const [leaveRes, employeeRes] = await Promise.all([
                api.post('/nghiphep/list', { pageSize: 100 }),
                api.post('/nhanvien/list', { pageSize: 1000 })
            ]);

            const empMap: Record<number, string> = {};
            if (Array.isArray(employeeRes.data.data)) {
                employeeRes.data.data.forEach((emp: any) => {
                    const fullName = `${emp.HoNV || ''} ${emp.TenNV || ''} `.trim();
                    empMap[emp.IDNV] = fullName || emp.TenNV || `NV ${emp.MaNV} `;
                });
            }
            setEmployees(empMap);
            console.log("Full Leave Data from API:", leaveRes.data.data);
            if (Array.isArray(leaveRes.data.data)) {
                setData(leaveRes.data.data);
            } else {
                setData([]);
            }

        } catch (err: any) {
            console.error("Error fetching data:", err);
            const errorMsg = err.response?.data?.ExceptionMessage || err.response?.data?.Message || err.message || "Không thể tải dữ liệu nghỉ phép.";
            setError(`Lỗi: ${errorMsg}`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const executeDelete = async (item: NghiPhep) => {
        // Use the raw date string from the item, or format it to YYYY-MM-DD
        // Assuming item.NgayBD is a valid date string (ISO or similar)
        let dateParam = item.NgayBD;

        // Try to ensure it's YYYY-MM-DD in LOCAL TIME
        try {
            const d = new Date(item.NgayBD);
            if (!isNaN(d.getTime())) {
                // Ensure we use local year/month/day to avoid timezone shifting
                // toISOString() converts to UTC, which might be previous day
                const year = d.getFullYear();
                const month = String(d.getMonth() + 1).padStart(2, '0');
                const day = String(d.getDate()).padStart(2, '0');
                dateParam = `${year}-${month}-${day}`;
            }
        } catch (e) {
            console.warn("Could not parse date for delete param, using original:", item.NgayBD);
        }

        console.log("Attempting Delete with params:", { idnv: item.IDNV, ngaybd: dateParam });

        // Pass parameters in the query string
        // Note: Backend expects DateTime. YYYY-MM-DD (ISO 8601 partial) works for default model binding.
        await api.post(`/nghiphep/delete?idnv=${item.IDNV}&ngaybd=${dateParam}`);
    };

    const handleDelete = async (item: NghiPhep) => {
        if (window.confirm('Bạn có chắc chắn muốn xoá đơn nghỉ phép này không?')) {
            try {
                await executeDelete(item);
                fetchData();
            } catch (e: any) {
                console.error("Xoá thất bại Detailed:", e);
                if (e.response) {
                    console.error("Response Status:", e.response.status);
                    console.error("Response Data:", e.response.data);
                }
                alert(`Xoá thất bại: ${e.response?.data?.Message || e.message || 'Lỗi không xác định'}`);
            }
        }
    };

    const handleSaveLeave = async (data: any) => {
        try {
            // If editing, delete the old record first (as primary keys might change)
            if (selectedLeave) {
                try {
                    await executeDelete(selectedLeave);
                } catch (delErr) {
                    console.error("Failed to delete old record during update", delErr);
                }
            }

            // Prepare payload
            const payload = {
                ...data,
                // Ensure IDNV is set
                IDNV: data.IDNV || (Object.keys(employees)[0] ? parseInt(Object.keys(employees)[0]) : 0),
            };

            await api.post('/nghiphep/save', payload);

            setIsRequestModalOpen(false);
            setSelectedLeave(null);
            fetchData();
        } catch (error) {
            console.error("Lưu thất bại", error);
            alert("Lưu thất bại. Vui lòng kiểm tra lại.");
        }
    };



    const getEmployeeName = (idnv: number) => {
        if (idnv === null || idnv === undefined) return '---';
        return employees[idnv] || `#${idnv} `;
    };

    const getStatusBadge = (status: number) => {
        // Map numeric status to UI
        // Assumption: 0 = Pending, 1 = Approved, -1 = Rejected
        switch (status) {
            case 0:
                return { bg: '#FFFAEB', color: '#B54708', text: 'Đang chờ xử lý' };
            case 1:
                return { bg: '#ECFDF3', color: '#027A48', text: 'Đã phê duyệt' };
            case -1:
                return { bg: '#FEF3F2', color: '#B42318', text: 'Đã từ chối' };
            default:
                return { bg: '#F2F4F7', color: '#344054', text: `Trạng thái: ${status} ` };
        }
    };

    const calculateDuration = (start: string, end: string) => {
        if (!start || !end) return '---';
        const d1 = new Date(start);
        const d2 = new Date(end);

        // Reset time to noon to avoid DST/timezone edge cases when diffing by day
        d1.setHours(12, 0, 0, 0);
        d2.setHours(12, 0, 0, 0);

        const diffTime = Math.abs(d2.getTime() - d1.getTime());
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1;
        return `${diffDays} Ngày`;
    };

    // Safe date comparison and filtering
    const filteredData = (Array.isArray(data) ? data : []).filter(item => {
        if (!item) return false;

        try {
            // Tab filtering
            if (activeTab === 'pending' && item.Duyet !== 0) return false;

            // Search filtering
            const employeeName = getEmployeeName(item.IDNV).toLowerCase();
            const reason = (item.LyDo || '').toLowerCase();
            const query = searchQuery.toLowerCase();

            if (!employeeName.includes(query) && !reason.includes(query)) return false;

            return true;
        } catch (e) {
            return false;
        }
    }).sort((a, b) => {
        const timeA = new Date(a.NgayBD || 0).getTime();
        const timeB = new Date(b.NgayBD || 0).getTime();
        return timeB - timeA;
    });

    const handleApprove = async (item: NghiPhep) => {
        if (!window.confirm('Bạn có chắc chắn muốn duyệt đơn này?')) return;
        try {
            const payload = {
                ...item,
                Duyet: 1, // Approved
                MANVDuyet: 1 // Sử dụng ID số để khớp với kiểu int? ở Backend
            };
            await api.post('/nghiphep/save', payload);
            fetchData();
        } catch (e: any) {
            console.error("Duyệt thất bại:", e);
            alert(`Duyệt thất bại: ${e.response?.data?.Message || e.message}`);
        }
    };

    const handleReject = async (item: NghiPhep) => {
        if (!window.confirm('Bạn có chắc chắn muốn từ chối đơn này?')) return;
        try {
            const payload = {
                ...item,
                Duyet: -1, // Rejected
                MANVDuyet: 1
            };
            await api.post('/nghiphep/save', payload);
            fetchData();
        } catch (e: any) {
            console.error("Từ chối thất bại:", e);
            alert(`Từ chối thất bại: ${e.response?.data?.Message || e.message}`);
        }
    };

    return (
        <div style={{ padding: '0 20px' }}>
            {/* Header */}
            <div style={{ marginBottom: '32px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 8px 0', textAlign: 'left' }}>Quản lý Nghỉ phép</h1>
                <div style={{ color: '#6C737F', fontSize: '14px', textAlign: 'left' }}>
                    Xem và duyệt đơn xin nghỉ phép của nhân viên
                </div>
            </div>

            {/* Tabs */}
            <div style={{ borderBottom: '1px solid #E5E7EB', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '24px' }}>
                    <div
                        onClick={() => setActiveTab('all')}
                        style={{
                            paddingBottom: '12px',
                            borderBottom: activeTab === 'all' ? '2px solid #6366F1' : '2px solid transparent',
                            color: activeTab === 'all' ? '#6366F1' : '#6C737F',
                            fontWeight: 600,
                            cursor: 'pointer'
                        }}
                    >
                        Tất cả nghỉ phép
                    </div>
                    <div
                        onClick={() => setActiveTab('pending')}
                        style={{
                            paddingBottom: '12px',
                            borderBottom: activeTab === 'pending' ? '2px solid #6366F1' : '2px solid transparent',
                            color: activeTab === 'pending' ? '#6366F1' : '#6C737F',
                            fontWeight: 600,
                            cursor: 'pointer'
                        }}
                    >
                        Chờ phê duyệt
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', paddingBottom: '12px' }}>
                    <button
                        onClick={() => {
                            setSelectedLeave(null);
                            setIsRequestModalOpen(true);
                        }}
                        style={{
                            backgroundColor: '#6366F1',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '8px 16px',
                            fontSize: '14px',
                            fontWeight: 500,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            cursor: 'pointer'
                        }}
                    >
                        <Plus size={18} />
                        Xin nghỉ phép
                    </button>
                    <button style={{
                        backgroundColor: '#6366F1',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '8px 16px',
                        fontSize: '14px',
                        fontWeight: 500,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer'
                    }}>
                        <Plus size={18} />
                        Chỉ định nghỉ phép
                    </button>
                </div>
            </div>

            {/* Filter Bar */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '24px',
                backgroundColor: 'white',
                padding: '12px 16px',
                borderRadius: '8px',
                border: '1px solid #E5E7EB',
                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
            }}>
                <div style={{ position: 'relative', width: '300px' }}>
                    <Search size={20} color="#9CA3AF" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                        type="text"
                        placeholder="Tìm kiếm nhân viên..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '10px 12px 10px 40px',
                            borderRadius: '8px',
                            border: '1px solid #E5E7EB',
                            fontSize: '14px',
                            outline: 'none',
                            color: '#111927'
                        }}
                    />
                </div>
            </div>

            {/* Content Table */}
            <div style={{
                backgroundColor: 'white',
                borderRadius: '8px',
                border: '1px solid #E5E7EB',
                overflow: 'hidden',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}>
                {loading && <div style={{ padding: '24px', textAlign: 'center' }}>Đang tải dữ liệu...</div>}
                {error && <div style={{ padding: '24px', textAlign: 'center', color: 'red' }}>{error}</div>}

                {!loading && !error && (
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                            <tr>
                                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Tên nhân viên</th>
                                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Loại nghỉ phép</th>
                                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Ngày</th>
                                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Thời lượng</th>
                                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Trạng thái</th>
                                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase', textAlign: 'right' }}>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredData.length === 0 && (
                                <tr>
                                    <td colSpan={6} style={{ padding: '24px', textAlign: 'center', color: '#6B7280', fontSize: '14px' }}>
                                        Không tìm thấy dữ liệu
                                    </td>
                                </tr>
                            )}
                            {filteredData.map((item, index) => {
                                const statusStyle = getStatusBadge(item.Duyet);
                                return (
                                    <tr key={index} style={{ borderBottom: '1px solid #E5E7EB' }}>
                                        <td style={{ padding: '16px', fontSize: '14px', color: '#111927', fontWeight: 500 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#E0E7FF', color: '#4338CA', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 600 }}>
                                                    {getEmployeeName(item.IDNV).charAt(0)}
                                                </div>
                                                {getEmployeeName(item.IDNV)}
                                            </div>
                                        </td>
                                        <td style={{ padding: '16px', fontSize: '14px', color: '#374151' }}>{item.LyDo}</td>
                                        <td style={{ padding: '16px', fontSize: '14px', color: '#374151' }}>
                                            {new Date(item.NgayBD).toLocaleDateString('vi-VN')} {item.NgayBD !== item.NgayKT && ` - ${new Date(item.NgayKT).toLocaleDateString('vi-VN')} `}
                                        </td>
                                        <td style={{ padding: '16px', fontSize: '14px', color: '#374151' }}>{calculateDuration(item.NgayBD, item.NgayKT)}</td>
                                        <td style={{ padding: '16px' }}>
                                            <span style={{
                                                backgroundColor: statusStyle.bg,
                                                color: statusStyle.color,
                                                padding: '2px 8px',
                                                borderRadius: '9999px',
                                                fontSize: '12px',
                                                fontWeight: 500
                                            }}>
                                                {statusStyle.text}
                                            </span>
                                        </td>
                                        <td style={{ padding: '16px', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                                {activeTab === 'pending' && item.Duyet === 0 && (
                                                    <>
                                                        <button
                                                            onClick={() => handleApprove(item)}
                                                            style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px' }}
                                                            title="Duyệt"
                                                        >
                                                            <CheckCircle size={18} color="#059669" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleReject(item)}
                                                            style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px' }}
                                                            title="Từ chối"
                                                        >
                                                            <XCircle size={18} color="#DC2626" />
                                                        </button>
                                                    </>
                                                )}
                                                <button
                                                    onClick={() => {
                                                        setSelectedLeave(item);
                                                        setIsRequestModalOpen(true);
                                                    }}
                                                    style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px' }}
                                                    title="Sửa"
                                                >
                                                    <Edit size={18} color="#6366F1" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(item)}
                                                    style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px' }}
                                                    title="Xoá"
                                                >
                                                    <Trash2 size={18} color="#EF4444" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            <RequestLeaveModal
                isOpen={isRequestModalOpen}
                onClose={() => {
                    setIsRequestModalOpen(false);
                    setSelectedLeave(null);
                }}
                onSave={handleSaveLeave}
                initialData={selectedLeave}
            />
        </div>
    );
}