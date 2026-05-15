import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface AddDepartmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: any) => Promise<void>;
    initialData?: any;
}

export default function AddDepartmentModal({ isOpen, onClose, onSave, initialData }: AddDepartmentModalProps) {
    const [formData, setFormData] = useState({
        id: 0,
        maPB: '',
        tenPB: '',
        moTaPB: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (isOpen && initialData) {
            setFormData({
                id: initialData.IDPB,
                maPB: initialData.MaPB || '',
                tenPB: initialData.TenPB || '',
                moTaPB: initialData.MoTaPB || ''
            });
        } else if (isOpen && !initialData) {
            setFormData({
                id: 0,
                maPB: '',
                tenPB: '',
                moTaPB: ''
            });
        }
    }, [isOpen, initialData]);

    if (!isOpen) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        const payload = {
            IDPB: formData.id,
            MaPB: formData.maPB,
            TenPB: formData.tenPB,
            MoTaPB: formData.moTaPB
        };

        try {
            await onSave(payload);
            onClose();
        } catch (error) {
            console.error("Save failed", error);
        } finally {
            setIsSubmitting(false);
        }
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
        }}>
            <div style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                width: '500px',
                maxWidth: '90%',
                padding: '24px',
                position: 'relative',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: 600, margin: 0 }}>
                        {initialData ? 'Cập nhật phòng ban' : 'Thêm phòng ban mới'}
                    </h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}>
                        <X size={24} color="#6C737F" />
                    </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px', color: '#111927' }}>Mã Phòng ban</label>
                        <input
                            name="maPB"
                            value={formData.maPB}
                            onChange={handleChange}
                            placeholder="Ví dụ: PB01"
                            style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #E5E7EB', outline: 'none' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px', color: '#111927' }}>Tên Phòng ban</label>
                        <input
                            name="tenPB"
                            value={formData.tenPB}
                            onChange={handleChange}
                            placeholder="Ví dụ: Phòng Kỹ thuật"
                            style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #E5E7EB', outline: 'none' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px', color: '#111927' }}>Mô tả</label>
                        <textarea
                            name="moTaPB"
                            value={formData.moTaPB}
                            onChange={handleChange}
                            placeholder="Mô tả chức năng nhiệm vụ..."
                            style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #E5E7EB', outline: 'none', minHeight: '100px', resize: 'vertical', fontFamily: 'inherit' }}
                        />
                    </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '32px' }}>
                    <button
                        onClick={onClose}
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
                        Huỷ
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        style={{
                            padding: '10px 20px',
                            backgroundColor: '#6366F1',
                            border: 'none',
                            borderRadius: '8px',
                            color: 'white',
                            fontWeight: 600,
                            cursor: 'pointer',
                            opacity: isSubmitting ? 0.7 : 1
                        }}
                    >
                        {isSubmitting ? 'Saving...' : (initialData ? 'Cập nhật' : 'Thêm Phòng ban')}
                    </button>
                </div>
            </div>
        </div>
    );
}
