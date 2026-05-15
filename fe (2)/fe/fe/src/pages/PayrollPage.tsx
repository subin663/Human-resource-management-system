
import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, CreditCard, DollarSign, User } from 'lucide-react';
import SalaryTable from '../components/SalaryTable';
import { qtLuongService, type BangLuongItem } from '../services/qtLuongService';

export default function PayrollPage() {
    const [activeTab, setActiveTab] = useState<'payslip' | 'salary_table'>('payslip');
    const [currentDate, setCurrentDate] = useState(new Date());

    // State for Payslip Data
    const [salaryData, setSalaryData] = useState<BangLuongItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);

    useEffect(() => {
        if (activeTab === 'payslip') {
            fetchPayslipData();
        }
    }, [currentDate, activeTab]);

    const fetchPayslipData = async () => {
        setLoading(true);
        try {
            const data = await qtLuongService.getBangLuong(currentDate.getMonth() + 1, currentDate.getFullYear());
            setSalaryData(data);

            // Default select first employee if none selected or current selection not in list
            if (data.length > 0) {
                if (!selectedEmployeeId || !data.find(e => e.IDNV === selectedEmployeeId)) {
                    setSelectedEmployeeId(data[0].IDNV);
                }
            } else {
                setSelectedEmployeeId(null);
            }
        } catch (error) {
            console.error("Failed to fetch payslip data", error);
        } finally {
            setLoading(false);
        }
    };

    const handlePrevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const selectedEmployee = salaryData.find(e => e.IDNV === selectedEmployeeId);

    return (
        <div style={{ padding: '0 20px 40px 20px' }}>
            {/* Header */}
            <div style={{ marginBottom: '24px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#111927', margin: '0 0 8px 0' }}>
                    Phiếu lương
                </h1>
                <div style={{ color: '#6C737F', fontSize: '14px' }}>
                    Quản lý lương và thu nhập của nhân viên
                </div>
            </div>

            {/* Controls Row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                {/* Tabs */}
                <div style={{ display: 'flex', gap: '24px', borderBottom: '1px solid #E5E7EB' }}>
                    <div
                        onClick={() => setActiveTab('payslip')}
                        style={{
                            paddingBottom: '12px',
                            borderBottom: activeTab === 'payslip' ? '2px solid #6366F1' : '2px solid transparent',
                            color: activeTab === 'payslip' ? '#6366F1' : '#6C737F',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        <CreditCard size={18} />
                        Phiếu lương
                    </div>
                    <div
                        onClick={() => setActiveTab('salary_table')}
                        style={{
                            paddingBottom: '12px',
                            borderBottom: activeTab === 'salary_table' ? '2px solid #6366F1' : '2px solid transparent',
                            color: activeTab === 'salary_table' ? '#6366F1' : '#6C737F',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        <DollarSign size={18} />
                        Bảng lương
                    </div>
                </div>

                {/* Period Selector */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    backgroundColor: 'white',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: '1px solid #E5E7EB',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                }}>
                    <button
                        onClick={handlePrevMonth}
                        style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px' }}>
                        <ChevronLeft size={16} color="#6C737F" />
                    </button>
                    <span style={{ fontSize: '14px', fontWeight: 500, color: '#374151' }}>
                        Tháng {currentDate.getMonth() + 1}/{currentDate.getFullYear()}
                    </span>
                    <button
                        onClick={handleNextMonth}
                        style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px' }}>
                        <ChevronRight size={16} color="#6C737F" />
                    </button>
                </div>
            </div>

            {/* Main Content Grid */}
            {activeTab === 'salary_table' ? (
                <SalaryTable month={currentDate.getMonth() + 1} year={currentDate.getFullYear()} />
            ) : (
                <>
                    {/* Employee Selector for Payslip */}
                    <div style={{ marginBottom: '24px', maxWidth: '300px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>
                            Chọn nhân viên
                        </label>
                        <div style={{ position: 'relative' }}>
                            <User size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#6C737F' }} />
                            <select
                                value={selectedEmployeeId || ''}
                                onChange={(e) => setSelectedEmployeeId(Number(e.target.value))}
                                style={{
                                    width: '100%',
                                    padding: '10px 12px 10px 40px',
                                    borderRadius: '8px',
                                    border: '1px solid #E5E7EB',
                                    fontSize: '14px',
                                    outline: 'none',
                                    backgroundColor: 'white',
                                    cursor: 'pointer'
                                }}
                            >
                                {salaryData.map(emp => (
                                    <option key={emp.IDNV} value={emp.IDNV}>{emp.TenNV} ({emp.MaNV})</option>
                                ))}
                                {salaryData.length === 0 && <option value="">Không có dữ liệu</option>}
                            </select>
                        </div>
                    </div>

                    {selectedEmployee ? (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '24px',
                            alignItems: 'stretch'
                        }}>

                            {/* Card 1: Summary */}
                            <div style={{
                                backgroundColor: 'white',
                                borderRadius: '16px',
                                padding: '24px',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                                border: '1px solid #E5E7EB'
                            }}>
                                <div style={{ marginBottom: '24px' }}>
                                    <div style={{ fontSize: '14px', color: '#6C737F', marginBottom: '8px' }}>Tổng thu nhập (1)</div>
                                    <div style={{ fontSize: '24px', fontWeight: 700, color: '#111927' }}>
                                        {((selectedEmployee.LuongCB || 0) + (selectedEmployee.TongPhuCap || 0)).toLocaleString('vi-VN')} ₫
                                    </div>
                                </div>

                                <div style={{ marginBottom: '24px' }}>
                                    <div style={{ fontSize: '14px', color: '#6C737F', marginBottom: '8px' }}>Tổng khấu trừ (2)</div>
                                    <div style={{ fontSize: '24px', fontWeight: 700, color: '#EF4444' }}>
                                        {((selectedEmployee.TienPhat || 0) + (selectedEmployee.PhatNghiKhongPhep || 0) + (selectedEmployee.KhauTruDeadline || 0)).toLocaleString('vi-VN')} ₫
                                    </div>
                                </div>

                                <div style={{ borderTop: '1px solid #E5E7EB', paddingTop: '24px' }}>
                                    <div style={{ fontSize: '14px', color: '#6C737F', marginBottom: '8px' }}>Lương thực lĩnh (3)=(1)-(2)</div>
                                    <div style={{ fontSize: '30px', fontWeight: 700, color: '#10B981' }}>
                                        {(((selectedEmployee.LuongCB || 0) + (selectedEmployee.TongPhuCap || 0)) - ((selectedEmployee.TienPhat || 0) + (selectedEmployee.PhatNghiKhongPhep || 0) + (selectedEmployee.KhauTruDeadline || 0))).toLocaleString('vi-VN')} ₫
                                    </div>
                                </div>

                                <div style={{ marginTop: '24px' }}>
                                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#111927' }}>Chi tiết trả lương</div>
                                </div>
                            </div>

                            {/* Card 2: Salary Info */}
                            <div style={{
                                backgroundColor: 'white',
                                borderRadius: '16px',
                                padding: '24px',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                                border: '1px solid #E5E7EB'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                                    <h3 style={{ fontSize: '16px', fontWeight: 600, margin: 0, color: '#111927' }}>Thông tin lương</h3>
                                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#ECFDF3', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <DollarSign size={16} color="#10B981" />
                                    </div>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                    <span style={{ fontSize: '14px', color: '#6C737F' }}>Lương Cơ Bản</span>
                                    <span style={{ fontSize: '14px', fontWeight: 500, color: '#111927' }}>{(selectedEmployee.LuongCB || 0).toLocaleString('vi-VN')} ₫</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                    <span style={{ fontSize: '14px', fontWeight: 600, color: '#111927' }}>Tổng Phụ Cấp</span>
                                    <span style={{ fontSize: '14px', fontWeight: 700, color: '#111927' }}>{(selectedEmployee.TongPhuCap || 0).toLocaleString('vi-VN')} ₫</span>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '16px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontSize: '14px', color: '#6C737F' }}>Phụ cấp ăn trưa</span>
                                        <span style={{ fontSize: '14px', fontWeight: 500, color: '#111927' }}>{(selectedEmployee.PhuCapAnTrua || 0).toLocaleString('vi-VN')} ₫</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontSize: '14px', color: '#6C737F' }}>Phụ cấp xăng xe</span>
                                        <span style={{ fontSize: '14px', fontWeight: 500, color: '#111927' }}>{(selectedEmployee.PhuCapXangXe || 0).toLocaleString('vi-VN')} ₫</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontSize: '14px', color: '#6C737F' }}>Phụ cấp điện thoại</span>
                                        <span style={{ fontSize: '14px', fontWeight: 500, color: '#111927' }}>{(selectedEmployee.PhuCapDienThoai || 0).toLocaleString('vi-VN')} ₫</span>
                                    </div>
                                </div>

                                <div style={{ borderTop: '1px solid #F3F4F6', margin: '16px 0' }}></div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                    <span style={{ fontSize: '14px', fontWeight: 600, color: '#111927' }}>Khoản khấu trừ</span>
                                    <span style={{ fontSize: '14px', fontWeight: 700, color: '#111927' }}>
                                        {((selectedEmployee.TienPhat || 0) + (selectedEmployee.PhatNghiKhongPhep || 0) + (selectedEmployee.KhauTruDeadline || 0)).toLocaleString('vi-VN')} ₫
                                    </span>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontSize: '14px', color: '#6C737F' }}>Khấu trừ Deadline</span>
                                        <span style={{ fontSize: '14px', fontWeight: 500, color: '#111927' }}>{(selectedEmployee.KhauTruDeadline || 0).toLocaleString('vi-VN')} ₫</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontSize: '14px', color: '#6C737F' }}>Phạt nghỉ không phép</span>
                                        <span style={{ fontSize: '14px', fontWeight: 500, color: '#EF4444' }}>{(selectedEmployee.PhatNghiKhongPhep || 0).toLocaleString('vi-VN')} ₫</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontSize: '14px', color: '#6C737F' }}>Phạt đi muộn ({selectedEmployee.SoPhutDiTre || 0}p)</span>
                                        <span style={{ fontSize: '14px', fontWeight: 500, color: '#EF4444' }}>{(selectedEmployee.TienPhat || 0).toLocaleString('vi-VN')} ₫</span>
                                    </div>
                                </div>
                            </div>



                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#6C737F' }}>
                            {loading ? "Đang tải dữ liệu..." : "Không có dữ liệu phiếu lương cho tháng này."}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
