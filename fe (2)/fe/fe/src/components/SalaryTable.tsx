import { useEffect, useState } from 'react';
import { qtLuongService, type BangLuongItem } from '../services/qtLuongService';
import { AlertCircle } from 'lucide-react';

interface SalaryTableProps {
    month: number;
    year: number;
}

export default function SalaryTable({ month, year }: SalaryTableProps) {
    const [data, setData] = useState<BangLuongItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchData();
    }, [month, year]);

    const fetchData = async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await qtLuongService.getBangLuong(month, year);
            setData(result);
        } catch (err) {
            setError('Không thể tải dữ liệu bảng lương.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '40px', color: '#6C737F' }}>Đang tải dữ liệu...</div>;
    }

    if (error) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#EF4444', padding: '20px' }}>
                <AlertCircle size={20} />
                <span>{error}</span>
            </div>
        );
    }

    if (data.length === 0) {
        return <div style={{ textAlign: 'center', padding: '40px', color: '#6C737F' }}>Chưa có dữ liệu lương cho tháng này.</div>;
    }

    return (
        <div style={{ backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid #E5E7EB', overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px' }}>
                    <thead>
                        <tr style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                            <th style={{ padding: '12px 24px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Nhân viên</th>
                            <th style={{ padding: '12px 24px', textAlign: 'right', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Lương cơ bản</th>
                            <th style={{ padding: '12px 24px', textAlign: 'right', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Thưởng (Phụ cấp)</th>
                            <th style={{ padding: '12px 24px', textAlign: 'right', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Khấu trừ</th>
                            <th style={{ padding: '12px 24px', textAlign: 'right', fontSize: '12px', fontWeight: 600, color: '#6C737F', textTransform: 'uppercase' }}>Thực lãnh</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((item) => {
                            const luongCB = item.LuongCB || 0;
                            const tongPhuCap = item.TongPhuCap || 0;
                            const khauTru = (item.TienPhat || 0) + (item.PhatNghiKhongPhep || 0) + (item.KhauTruDeadline || 0);
                            const thucLanh = (luongCB + tongPhuCap) - khauTru;

                            return (
                                <tr key={item.IDNV} style={{ borderBottom: '1px solid #E5E7EB' }}>
                                    <td style={{ padding: '16px 24px' }}>
                                        <div style={{ fontWeight: 500, color: '#111927' }}>{item.TenNV}</div>
                                        <div style={{ fontSize: '13px', color: '#6C737F' }}>{item.TenChucVu}</div>
                                    </td>
                                    <td style={{ padding: '16px 24px', textAlign: 'right', color: '#374151' }}>
                                        {luongCB.toLocaleString('vi-VN')} ₫
                                    </td>
                                    <td style={{ padding: '16px 24px', textAlign: 'right', fontWeight: 600, color: '#059669' }}>
                                        {tongPhuCap.toLocaleString('vi-VN')} ₫
                                    </td>
                                    <td style={{ padding: '16px 24px', textAlign: 'right', color: '#EF4444' }}>
                                        {khauTru.toLocaleString('vi-VN')} ₫
                                    </td>
                                    <td style={{ padding: '16px 24px', textAlign: 'right', fontWeight: 700, color: '#111927', fontSize: '15px' }}>
                                        {thucLanh.toLocaleString('vi-VN')} ₫
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
