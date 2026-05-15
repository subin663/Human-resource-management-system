import { useState, useEffect } from 'react';
import { X, ChevronDown } from 'lucide-react';

interface RequestLeaveModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: any) => void;
    initialData?: any; // Start treating as optional edit data
}

export default function RequestLeaveModal({ isOpen, onClose, onSave, initialData }: RequestLeaveModalProps) {
    const [leaveType, setLeaveType] = useState('');
    const [duration, setDuration] = useState('single');
    const [date, setDate] = useState('');
    const [endDate, setEndDate] = useState('');

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                // Parse dates as strings to avoid timezone shifts
                const parseDateStr = (d: string) => {
                    if (!d) return '';
                    // If it's ISO like '2023-01-01T00:00:00', split it.
                    // If it's already '2023-01-01', it's fine.
                    if (d.includes('T')) return d.split('T')[0];
                    return d;
                };

                let start = parseDateStr(initialData.NgayBD);
                let end = parseDateStr(initialData.NgayKT);

                // Swap if start > end (Fixes reversed date data)
                if (start && end && start > end) {
                    const temp = start;
                    start = end;
                    end = temp;
                }

                setDate(start);
                setEndDate(end);

                // Determine duration logic
                // If backend 'ThoiLuong' field exists and is reliable, use it.
                // Otherwise, infer from dates.
                if (initialData.ThoiLuong === 'multi' || (start && end && start !== end)) {
                    setDuration('multi');
                } else {
                    setDuration('single');
                }

                // Determine leave type
                setLeaveType(initialData.LyDo);

            } else {
                // Reset for new request
                setLeaveType('');
                setDuration('single');
                setDate('');
                setEndDate('');
            }
        }
    }, [isOpen, initialData]);

    if (!isOpen) return null;

    const handleSubmit = () => {
        // Validation
        if (!date) {
            alert("Vui lòng chọn ngày bắt đầu");
            return;
        }
        if (duration === 'multi') {
            if (!endDate) {
                alert("Vui lòng chọn ngày kết thúc");
                return;
            }
            if (new Date(endDate) < new Date(date)) {
                alert("Ngày kết thúc không thể trước ngày bắt đầu!");
                return;
            }
        }

        // Try sending dd/MM/yyyy format as backend seems to misinterpret ISO
        const formatForApi = (d: string) => {
            if (!d) return '';
            // d is yyyy-MM-dd
            const parts = d.split('-');
            if (parts.length === 3) {
                const [y, m, day] = parts;
                return `${day}/${m}/${y}`;
            }
            return d;
        };

        onSave({
            ...initialData, // Preserve ID if editing
            LoaiNghi: leaveType,
            ThoiLuong: duration,
            NgayBD: formatForApi(date),
            NgayKT: duration === 'multi' ? formatForApi(endDate) : formatForApi(date),
            LyDo: leaveType // Use leaveType directly
        });
        onClose();
    };

    return (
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
        }} onClick={onClose}>
            <div style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                width: '500px',
                maxWidth: '90%',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                overflow: 'hidden'
            }} onClick={e => e.stopPropagation()}>

                {/* Header */}
                <div style={{
                    padding: '20px 24px',
                    borderBottom: '1px solid #E5E7EB',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}>
                    <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#111927' }}>
                        {initialData ? 'Cập nhật nghỉ phép' : 'Xin nghỉ phép'}
                    </h2>
                    <X size={20} color="#6C737F" style={{ cursor: 'pointer' }} onClick={onClose} />
                </div>

                {/* Body */}
                <div style={{ padding: '24px' }}>

                    {/* Leave Type */}
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151', marginBottom: '6px' }}>
                            Loại nghỉ phép
                        </label>
                        <div style={{ position: 'relative' }}>
                            <select
                                value={leaveType}
                                onChange={(e) => setLeaveType(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '10px 12px',
                                    paddingRight: '30px',
                                    borderRadius: '8px',
                                    border: '1px solid #E5E7EB',
                                    fontSize: '14px',
                                    color: '#111927',
                                    outline: 'none',
                                    appearance: 'none',
                                    backgroundColor: 'white'
                                }}
                            >
                                <option value="" disabled>Chọn loại nghỉ phép</option>
                                <option value="Nghỉ phép năm">Nghỉ phép</option>
                                <option value="Nghỉ ốm">Nghỉ ốm</option>
                                <option value="Nghỉ không lương">Nghỉ không lương</option>
                                <option value="Nghỉ việc riêng">Nghỉ việc riêng</option>
                                <option value="Khác">Khác</option>
                            </select>
                            <ChevronDown size={16} color="#6C737F" style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                        </div>
                    </div>



                    {/* Duration */}
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151', marginBottom: '10px' }}>
                            Thời lượng
                        </label>
                        <div style={{ display: 'flex', gap: '20px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', color: '#111927' }}>
                                <input
                                    type="radio"
                                    name="duration"
                                    checked={duration === 'single'}
                                    onChange={() => setDuration('single')}
                                    style={{ accentColor: '#6366F1', width: '16px', height: '16px' }}
                                />
                                Một ngày
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', color: '#111927' }}>
                                <input
                                    type="radio"
                                    name="duration"
                                    checked={duration === 'multi'}
                                    onChange={() => setDuration('multi')}
                                    style={{ accentColor: '#6366F1', width: '16px', height: '16px' }}
                                />
                                Nhiều ngày
                            </label>
                            {/* <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', color: '#111927' }}>
                                <input
                                    type="radio"
                                    name="duration"
                                    checked={duration === 'hours'}
                                    onChange={() => setDuration('hours')}
                                    style={{ accentColor: '#6366F1', width: '16px', height: '16px' }}
                                />
                                Nhiều giờ
                            </label> */}
                        </div>
                    </div>

                    {/* Date */}
                    <div style={{ marginBottom: '20px' }}>
                        {duration === 'single' ? (
                            <>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                    <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151' }}>
                                        Ngày
                                    </label>
                                    <button
                                        onClick={() => setDate(new Date().toISOString().split('T')[0])}
                                        style={{
                                            border: 'none',
                                            backgroundColor: 'transparent',
                                            color: '#6366F1',
                                            fontSize: '12px',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            padding: '0'
                                        }}
                                    >
                                        Hôm nay
                                    </button>
                                </div>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        type="date"
                                        value={date}
                                        onChange={(e) => setDate(e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '10px 12px',
                                            borderRadius: '8px',
                                            border: '1px solid #E5E7EB',
                                            fontSize: '14px',
                                            color: '#111927',
                                            outline: 'none',
                                        }}
                                    />
                                </div>
                            </>
                        ) : (
                            <div style={{ display: 'flex', gap: '16px' }}>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                        <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151' }}>
                                            Từ ngày
                                        </label>
                                        <button
                                            onClick={() => setDate(new Date().toISOString().split('T')[0])}
                                            style={{
                                                border: 'none',
                                                backgroundColor: 'transparent',
                                                color: '#6366F1',
                                                fontSize: '12px',
                                                fontWeight: 600,
                                                cursor: 'pointer',
                                                padding: '0'
                                            }}
                                        >
                                            Hôm nay
                                        </button>
                                    </div>
                                    <input
                                        type="date"
                                        value={date}
                                        onChange={(e) => setDate(e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '10px 12px',
                                            borderRadius: '8px',
                                            border: '1px solid #E5E7EB',
                                            fontSize: '14px',
                                            color: '#111927',
                                            outline: 'none',
                                        }}
                                    />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                        <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151' }}>
                                            Đến ngày
                                        </label>
                                        {/* Optional: 'Today' button for end date too? Probably less useful but consistent */}
                                    </div>
                                    <input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '10px 12px',
                                            borderRadius: '8px',
                                            border: '1px solid #E5E7EB',
                                            fontSize: '14px',
                                            color: '#111927',
                                            outline: 'none',
                                        }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer Button */}
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <button
                            onClick={handleSubmit}
                            style={{
                                backgroundColor: '#6366F1',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                padding: '10px 24px',
                                fontSize: '14px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                width: '100%',
                                maxWidth: '200px'
                            }}
                        >
                            {initialData ? 'Cập nhật' : 'Xin nghỉ phép'}
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
}
