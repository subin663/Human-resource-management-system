import { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, Building2 } from 'lucide-react';
import api from '../services/api';
import AddDepartmentModal from '../components/AddDepartmentModal';

interface PhongBan {
    IDPB: number;
    MaPB: string;
    TenPB: string;
    MoTaPB: string;
}

export default function DepartmentPage() {
    const [data, setData] = useState<PhongBan[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingDepartment, setEditingDepartment] = useState<PhongBan | null>(null);

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await api.post<{ data: PhongBan[], total: number }>('/phongban/list', {});
            setData(response.data.data);
        } catch (err: any) {
            console.error("Error fetching data:", err);
            setError(`Lỗi: ${err.message}. ${err.response ? 'Status: ' + err.response.status : ''}`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSaveDepartment = async (newDepartmentData: any) => {
        try {
            const response = await api.post('/phongban/save', newDepartmentData);
            if (response.status === 200) {
                alert("Lưu thành công!");
            }
            await fetchData();
            setEditingDepartment(null);
        } catch (err: any) {
            console.error("Failed to save department", err);
            const errorMessage = err.response?.data?.title || err.response?.data || err.message || "Lỗi không xác định";
            alert(`Lỗi khi lưu phòng ban: ${JSON.stringify(errorMessage)}`);
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Bạn có chắc chắn muốn xoá phòng ban này?")) return;

        try {
            await api.post(`/phongban/delete?id=${id}`);
            await fetchData();
        } catch (err: any) {
            console.error("Failed to delete department", err);
            alert("Lỗi khi xoá phòng ban");
        }
    };

    const handleEdit = (department: PhongBan) => {
        setEditingDepartment(department);
        setIsAddModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsAddModalOpen(false);
        setEditingDepartment(null);
    };

    return (
        <div style={{ padding: '0 20px' }}>
            <div style={{ marginBottom: '32px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 8px 0', textAlign: 'left' }}>Quản lý Phòng ban</h1>
                <div style={{ color: '#6C737F', fontSize: '14px', textAlign: 'left' }}>
                    Quản lý danh sách các phòng ban trong công ty
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div style={{ position: 'relative', width: '300px' }}>
                    <Search size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9DA4AE' }} />
                    <input
                        type="text"
                        placeholder="Tìm kiếm phòng ban"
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
                            setEditingDepartment(null);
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
                        Thêm Phòng ban
                    </button>
                </div>
            </div>

            <div style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.08)',
                overflow: 'hidden',
                border: '1px solid #E5E7EB'
            }}>
                {loading && <div style={{ padding: '24px', textAlign: 'center' }}>Loading...</div>}
                {error && <div style={{ padding: '24px', textAlign: 'center', color: 'red' }}>{error}</div>}

                {!loading && !error && (
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Mã PB</th>
                                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Tên Phòng Ban</th>
                                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Mô tả</th>
                                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase', textAlign: 'right' }}>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((item) => (
                                <tr key={item.IDPB} style={{ borderBottom: '1px solid #E5E7EB' }}>
                                    <td style={{ padding: '16px', fontWeight: 600, color: '#111927' }}>{item.MaPB}</td>
                                    <td style={{ padding: '16px', color: '#111927' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Building2 size={16} color="#6C737F" />
                                            {item.TenPB}
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px', color: '#6C737F' }}>{item.MoTaPB}</td>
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
                                                onClick={() => handleDelete(item.IDPB)}
                                            />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <AddDepartmentModal
                isOpen={isAddModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveDepartment}
                initialData={editingDepartment}
            />
        </div>
    );
}
