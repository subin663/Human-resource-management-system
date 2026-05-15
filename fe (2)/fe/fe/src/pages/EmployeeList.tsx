import { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2 } from 'lucide-react';
import api from '../services/api';
import AddEmployeeModal from '../components/AddEmployeeModal';

interface NhanVien {
    IDNV: number;
    MaNV: string;
    HoNV: string;
    TenNV: string;
    Email: string;
    SoDienThoai: string;
    NgayVaoLam: string;
}

export default function EmployeeList() {
    const [data, setData] = useState<NhanVien[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState<NhanVien | null>(null);

    // Pagination State
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize] = useState(6);
    const [totalRows, setTotalRows] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await api.post('/nhanvien/list', {
                Index: pageIndex, // Current logic might expect 'StartIndex' or 'PageIndex' depending on BaseSearchModel mapping in SP.
                // Biz layer uses: search.StartIndex, search.PageSize. And SP uses: @PageIndex, @PageSize.
                // NhanVienBiz maps model directly. BaseSearchModel usually has StartIndex, PageSize.
                // SP NhanVien_Get logic: WHERE ... BETWEEN @PageIndex + 1 AND ...
                // Wait, SP uses @PageIndex as an OFFSET if logic is `OFFSET @PageIndex ROWS`.
                // Looking at User's SP: `BETWEEN @PageIndex + 1 AND @PageIndex + @PageSize`
                // This means @PageIndex is acting as "StartIndex" (ROW_NUMBER based). 
                // So if Page 1 (0-indexed), StartIndex should be 0.
                // If Page 2, StartIndex should be 10.
                // So we pass StartIndex = pageIndex * pageSize.

                StartIndex: pageIndex * pageSize,
                PageSize: pageSize,
                Search: searchTerm,
                Order: "0",
                OrderDir: "ASC"
            });

            // Response format from Controller: { data: [...], total: ... }
            if (response.data && Array.isArray(response.data.data)) {
                setData(response.data.data);
                setTotalRows(response.data.total);
            } else {
                // Fallback / Safety
                setData([]);
                setTotalRows(0);
            }
        } catch (err: any) {
            console.error("Error fetching data:", err);
            setError(`Lỗi: ${err.message}`);
            setData([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [pageIndex, pageSize, searchTerm]); // Reload when these change

    const handleSaveEmployee = async (newEmployeeData: any) => {
        try {
            const response = await api.post('/nhanvien/save', newEmployeeData);
            if (response.status === 200) {
                alert("Lưu thành công!");
            }
            await fetchData();
            setEditingEmployee(null);
        } catch (err: any) {
            console.error("Failed to save employee", err);
            const errorMessage = err.response?.data?.title || err.response?.data || err.message || "Lỗi không xác định";
            alert(`Lỗi khi lưu nhân viên: ${JSON.stringify(errorMessage)}`);
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Bạn có chắc chắn muốn xoá nhân viên này?")) return;
        try {
            await api.post(`/nhanvien/delete?id=${id}`);
            await fetchData();
        } catch (err: any) {
            console.error("Failed to delete employee", err);
            alert("Lỗi khi xoá nhân viên");
        }
    };

    const handleEdit = (employee: NhanVien) => {
        setEditingEmployee(employee);
        setIsAddModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsAddModalOpen(false);
        setEditingEmployee(null);
    };

    const totalPages = Math.ceil(totalRows / pageSize);

    return (
        <div style={{ padding: '0 20px 40px 20px' }}>
            {/* Page Header */}
            <div style={{ marginBottom: '32px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 8px 0', textAlign: 'left' }}>Quản lý Nhân sự</h1>
                <div style={{ color: '#6C737F', fontSize: '14px', textAlign: 'left' }}>
                    Quản lý hồ sơ và tài khoản nhân viên
                </div>
            </div>

            {/* Action Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div style={{ position: 'relative', width: '300px' }}>
                    <Search size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9DA4AE' }} />
                    <input
                        type="text"
                        placeholder="Tìm kiếm nhân viên"
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setPageIndex(0); // Reset to page 1 on search
                        }}
                        style={{
                            width: '100%',
                            padding: '10px 10px 10px 40px',
                            borderRadius: '8px',
                            border: '1px solid #E5E7EB',
                            outline: 'none'
                        }}
                    />
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button
                        onClick={() => {
                            setEditingEmployee(null);
                            setIsAddModalOpen(true);
                        }}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px 16px',
                            backgroundColor: '#6366F1',
                            border: 'none',
                            borderRadius: '8px',
                            color: 'white',
                            fontWeight: 600,
                            cursor: 'pointer'
                        }}>
                        <Plus size={20} />
                        Thêm Nhân viên
                    </button>
                </div>
            </div>

            {/* Table Card */}
            <div style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.08)',
                overflow: 'hidden',
                border: '1px solid #E5E7EB',
                marginBottom: '80px' // Add space for fixed footer
            }}>
                {loading && <div style={{ padding: '24px', textAlign: 'center' }}>Đang tải dữ liệu...</div>}

                {!loading && (
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Tên</th>
                                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Mã NV</th>
                                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Email</th>
                                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Số điện thoại</th>
                                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Ngày vào làm</th>
                                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase', textAlign: 'right' }}>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.length > 0 ? (
                                data.map((item) => (
                                    <tr key={item.IDNV} style={{ borderBottom: '1px solid #E5E7EB' }}>
                                        <td style={{ padding: '16px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#E0E7FF', color: '#6366F1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600 }}>
                                                    {item.TenNV ? item.TenNV.charAt(0).toUpperCase() : '?'}
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: 600, color: '#111927' }}>{item.HoNV} {item.TenNV}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '16px', color: '#6C737F' }}>{item.MaNV}</td>
                                        <td style={{ padding: '16px', color: '#6C737F' }}>{item.Email}</td>
                                        <td style={{ padding: '16px', color: '#6C737F' }}>{item.SoDienThoai}</td>
                                        <td style={{ padding: '16px', color: '#6C737F' }}>
                                            {item.NgayVaoLam ? new Date(item.NgayVaoLam).toLocaleDateString('vi-VN') : 'N/A'}
                                        </td>
                                        <td style={{ padding: '16px', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', color: '#9DA4AE' }}>
                                                <Edit2
                                                    size={18}
                                                    style={{ cursor: 'pointer', color: '#6366F1' }}
                                                    onClick={() => handleEdit(item)}
                                                />
                                                <Trash2
                                                    size={18}
                                                    style={{ cursor: 'pointer', color: '#F04438' }}
                                                    onClick={() => handleDelete(item.IDNV)}
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} style={{ padding: '24px', textAlign: 'center', color: '#6C737F' }}>
                                        Không tìm thấy dữ liệu
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Pagination Controls - Fixed Bottom */}
            <div style={{
                position: 'fixed',
                bottom: 0,
                left: 280, // Adjust based on sidebar width
                right: 0,
                backgroundColor: 'white',
                borderTop: '1px solid #E5E7EB',
                padding: '16px 24px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                zIndex: 10
            }}>
                <div style={{ color: '#6C737F', fontSize: '14px' }}>
                    Trang {pageIndex + 1} / {totalPages || 1} • Tổng {totalRows} nhân viên
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                    {/* Previous Page */}


                    {/* Page Numbers */}
                    {[...Array(totalPages)].map((_, i) => (
                        <button
                            key={i}
                            onClick={() => setPageIndex(i)}
                            style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                width: '36px', height: '36px',
                                borderRadius: '6px',
                                border: i === pageIndex ? '1px solid #6366F1' : '1px solid #E5E7EB',
                                backgroundColor: i === pageIndex ? '#6366F1' : 'white',
                                color: i === pageIndex ? 'white' : '#111927',
                                fontWeight: i === pageIndex ? 600 : 400,
                                cursor: 'pointer'
                            }}
                        >
                            {i + 1}
                        </button>
                    ))}


                </div>
            </div>

            <AddEmployeeModal
                isOpen={isAddModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveEmployee}
                initialData={editingEmployee}
            />
        </div>
    );
}
