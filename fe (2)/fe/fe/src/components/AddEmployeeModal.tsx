import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import api from '../services/api';
import './AddEmployeeModal.css';

interface AddEmployeeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: any) => Promise<void>;
    initialData?: any;
}

interface PhongBan {
    IDPB: number;
    TenPB: string;
}

export default function AddEmployeeModal({ isOpen, onClose, onSave, initialData }: AddEmployeeModalProps) {
    const [formData, setFormData] = useState({
        id: 0,
        maNV: '',
        hoNV: '',
        tenNV: '',
        email: '',
        phone: '',
        department: '',
        status: 'Active',
        ngayVaoLam: new Date().toISOString().split('T')[0],
        sex: 'Nam',
        ngaySinh: new Date().toISOString().split('T')[0],
        diaChi: '',
        Admin: 0
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [departments, setDepartments] = useState<PhongBan[]>([]);

    useEffect(() => {
        const fetchDepartments = async () => {
            try {
                const response = await api.post<{ data: PhongBan[] }>('/phongban/list', {});
                setDepartments(response.data.data);
            } catch (error) {
                console.error("Lỗi khi tải danh sách phòng ban", error);
            }
        };
        fetchDepartments();
    }, []);

    useEffect(() => {
        if (isOpen && initialData) {
            setFormData({
                id: initialData.IDNV,
                maNV: initialData.MaNV || '',
                hoNV: initialData.HoNV || '',
                tenNV: initialData.TenNV || '',
                email: initialData.Email || '',
                phone: initialData.SoDienThoai || '',
                department: initialData.IDPB ? String(initialData.IDPB) : '',
                status: initialData.IDTT === 1 ? 'Active' : 'Inactive',
                ngayVaoLam: initialData.NgayVaoLam ? new Date(initialData.NgayVaoLam).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
                sex: (initialData.GioiTinh === "Nam" || initialData.GioiTinh === "Nữ")
                    ? initialData.GioiTinh
                    : (initialData.GioiTinh === "1" || initialData.GioiTinh === 1 ? 'Nam' : (initialData.GioiTinh === "0" || initialData.GioiTinh === 0 ? 'Nữ' : 'Khác')),
                ngaySinh: initialData.NgaySinh ? new Date(initialData.NgaySinh).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
                diaChi: initialData.DiaChi || '',
                Admin: initialData.Admin || 0
            });
        } else if (isOpen && !initialData) {
            setFormData({
                id: 0,
                maNV: '',
                hoNV: '',
                tenNV: '',
                email: '',
                phone: '',
                department: '',
                status: 'Active',
                ngayVaoLam: new Date().toISOString().split('T')[0],
                sex: 'Nam',
                ngaySinh: new Date().toISOString().split('T')[0],
                diaChi: '',
                Admin: 0
            });
        }
    }, [isOpen, initialData]);

    if (!isOpen) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);

        const payload = {
            IDNV: formData.id,
            MaNV: formData.maNV,
            HoNV: formData.hoNV,
            TenNV: formData.tenNV,
            NgaySinh: formData.ngaySinh,
            GioiTinh: formData.sex,
            DiaChi: formData.diaChi,
            Email: formData.email,
            SoDienThoai: formData.phone,
            NgayVaoLam: formData.ngayVaoLam,
            IDPB: formData.department ? parseInt(formData.department) : (departments.length > 0 ? departments[0].IDPB : 0),
            Admin: formData.Admin,
            IDTT: formData.status === 'Active' ? 1 : 0,
            PassWordHash: "string",
            Search: "string",
            Order: "string",
            OrderDir: "string",
            StartIndex: 0,
            PageSize: 0,
            TotalRow: 0
        };

        try {
            await onSave(payload);
            onClose();
        } catch (error) {
            console.error("Lưu thất bại", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                {/* Header */}
                <div className="modal-header">
                    <h2 className="modal-title">
                        {initialData ? 'Cập nhật nhân viên' : 'Thêm nhân viên mới'}
                    </h2>
                    <button onClick={onClose} className="close-button">
                        <X size={24} />
                    </button>
                </div>

                {/* Form Body */}
                <div className="form-body">
                    {/* Row 1 */}
                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Mã Nhân viên</label>
                            <input
                                className="form-input"
                                name="maNV"
                                value={formData.maNV}
                                onChange={handleChange}
                                placeholder="Ví dụ: NV001"
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Giới tính</label>
                            <select
                                className="form-select"
                                name="sex"
                                value={formData.sex}
                                onChange={handleChange}
                            >
                                <option value="Nam">Nam</option>
                                <option value="Nữ">Nữ</option>
                                <option value="Khác">Khác</option>
                            </select>
                        </div>
                    </div>

                    {/* Row 2 */}
                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Họ</label>
                            <input
                                className="form-input"
                                name="hoNV"
                                value={formData.hoNV}
                                onChange={handleChange}
                                placeholder="Ví dụ: Nguyễn Văn"
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Tên</label>
                            <input
                                className="form-input"
                                name="tenNV"
                                value={formData.tenNV}
                                onChange={handleChange}
                                placeholder="Ví dụ: A"
                            />
                        </div>
                    </div>

                    {/* Row 3 */}
                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Ngày sinh</label>
                            <input
                                type="date"
                                className="form-input"
                                name="ngaySinh"
                                value={formData.ngaySinh}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Phòng ban</label>
                            <select
                                className="form-select"
                                name="department"
                                value={formData.department}
                                onChange={handleChange}
                            >
                                <option value="">Chọn phòng ban</option>
                                {departments.map(dept => (
                                    <option key={dept.IDPB} value={dept.IDPB}>{dept.TenPB}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Row 4: Role */}
                    <div className="form-group">
                        <label className="form-label">Vai trò (Phân quyền)</label>
                        <select
                            className="form-select"
                            name="Admin"
                            value={formData.Admin}
                            onChange={handleChange}
                        >
                            <option value="0">Nhân viên (Xem cá nhân)</option>
                            <option value="2">Trưởng phòng (Xem phòng ban)</option>
                            <option value="1">Giám đốc (Toàn quyền)</option>
                        </select>
                    </div>

                    {/* Row 5 */}
                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Email</label>
                            <input
                                className="form-input"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="email@example.com"
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Số điện thoại</label>
                            <input
                                className="form-input"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="+84 900 000 000"
                            />
                        </div>
                    </div>

                    {/* Row 6 */}
                    <div className="form-group">
                        <label className="form-label">Địa chỉ</label>
                        <input
                            className="form-input"
                            name="diaChi"
                            value={formData.diaChi}
                            onChange={handleChange}
                            placeholder="Địa chỉ liên hệ"
                        />
                    </div>

                    {/* Row 7 */}
                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Ngày vào làm</label>
                            <input
                                type="date"
                                className="form-input"
                                name="ngayVaoLam"
                                value={formData.ngayVaoLam}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Trạng thái</label>
                            <select
                                className="form-select"
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                            >
                                <option value="Active">Hoạt động</option>
                                <option value="Inactive">Không hoạt động</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Footer Actions - Now Inside Modal Content */}
                <div className="modal-footer">
                    <button
                        onClick={onClose}
                        className="btn btn-secondary"
                    >
                        Huỷ
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="btn btn-primary"
                    >
                        {isSubmitting ? 'Đang lưu...' : (initialData ? 'Cập nhật' : 'Thêm nhân viên')}
                    </button>
                </div>
            </div>
        </div>
    );
}
