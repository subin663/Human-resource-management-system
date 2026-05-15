
import { useState } from 'react';
import { Search, Eye, CheckCircle, Trash2, Mail, Phone, Calendar } from 'lucide-react';

interface Candidate {
    id: number;
    name: string;
    position: string;
    email: string;
    phone: string;
    date: string;
    status: 'new' | 'reviewed' | 'approved';
    viewed: boolean;
}

const MOCK_CANDIDATES: Candidate[] = [
    {
        id: 1,
        name: 'Nguyen Van A',
        position: 'Frontend Developer',
        email: 'vana@gmail.com',
        phone: '0901234567',
        date: '2023-11-01',
        status: 'new',
        viewed: false
    },
    {
        id: 2,
        name: 'Tran Thi B',
        position: 'Marketing Intern',
        email: 'thib@gmail.com',
        phone: '0909876543',
        date: '2023-11-02',
        status: 'new',
        viewed: false
    },
    {
        id: 3,
        name: 'Le Van C',
        position: 'Backend Developer',
        email: 'levanc@gmail.com',
        phone: '0912345678',
        date: '2023-10-28',
        status: 'approved', // Belongs to second tab
        viewed: true
    }
];

export default function RecruitmentPage() {
    const [activeTab, setActiveTab] = useState<'submitted' | 'approved'>('submitted');
    const [searchQuery, setSearchQuery] = useState('');

    const filteredCandidates = MOCK_CANDIDATES.filter(c => {
        if (activeTab === 'submitted' && c.status === 'approved') return false;
        if (activeTab === 'approved' && c.status !== 'approved') return false;

        return c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.position.toLowerCase().includes(searchQuery.toLowerCase());
    });

    const counts = {
        submitted: MOCK_CANDIDATES.filter(c => c.status !== 'approved').length,
        approved: MOCK_CANDIDATES.filter(c => c.status === 'approved').length
    };

    return (
        <div style={{ padding: '0 20px 40px 20px' }}>
            {/* Header */}
            <div style={{ marginBottom: '32px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 8px 0', color: '#111927' }}>Quản lý Tuyển dụng</h1>
                <div style={{ color: '#6C737F', fontSize: '14px' }}>
                    Theo dõi và xử lý hồ sơ ứng viên.
                </div>
            </div>

            {/* Search */}
            <div style={{ marginBottom: '24px', backgroundColor: 'white', padding: '12px 16px', borderRadius: '8px', border: '1px solid #E5E7EB', width: '300px', display: 'flex', alignItems: 'center' }}>
                <Search size={20} color="#9DA4AE" style={{ marginRight: '12px' }} />
                <input
                    type="text"
                    placeholder="Search candidate..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    style={{ border: 'none', outline: 'none', width: '100%', fontSize: '14px', color: '#111927' }}
                />
            </div>

            {/* Tabs */}
            <div style={{ borderBottom: '1px solid #E5E7EB', marginBottom: '24px', display: 'flex', gap: '32px' }}>
                <div
                    onClick={() => setActiveTab('submitted')}
                    style={{
                        paddingBottom: '12px',
                        borderBottom: activeTab === 'submitted' ? '2px solid #6366F1' : '2px solid transparent',
                        color: activeTab === 'submitted' ? '#6366F1' : '#6C737F',
                        fontWeight: 600,
                        cursor: 'pointer',
                        fontSize: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}
                >
                    CV đã nộp
                    <span style={{
                        backgroundColor: activeTab === 'submitted' ? '#E0E7FF' : '#F3F4F6',
                        color: activeTab === 'submitted' ? '#4338CA' : '#6B7280',
                        padding: '2px 8px', borderRadius: '12px', fontSize: '12px'
                    }}>
                        {counts.submitted}
                    </span>
                </div>
                <div
                    onClick={() => setActiveTab('approved')}
                    style={{
                        paddingBottom: '12px',
                        borderBottom: activeTab === 'approved' ? '2px solid #6366F1' : '2px solid transparent',
                        color: activeTab === 'approved' ? '#6366F1' : '#6C737F',
                        fontWeight: 600,
                        cursor: 'pointer',
                        fontSize: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}
                >
                    Đã duyệt / Chờ phỏng vấn
                    <span style={{
                        backgroundColor: activeTab === 'approved' ? '#E0E7FF' : '#F3F4F6',
                        color: activeTab === 'approved' ? '#4338CA' : '#6B7280',
                        padding: '2px 8px', borderRadius: '12px', fontSize: '12px'
                    }}>
                        {counts.approved}
                    </span>
                </div>
            </div>

            {/* Content List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {filteredCandidates.map(candidate => (
                    <div key={candidate.id} style={{
                        backgroundColor: 'white',
                        borderRadius: '12px',
                        padding: '24px',
                        border: '1px solid #E5E7EB',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        {/* Left Info */}
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                                <h3 style={{ fontSize: '16px', fontWeight: 600, margin: 0, color: '#111927' }}>{candidate.name}</h3>
                                {candidate.status === 'new' && (
                                    <span style={{ backgroundColor: '#DBEAFE', color: '#1E40AF', fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '10px' }}>New</span>
                                )}
                            </div>

                            <div style={{ color: '#374151', fontSize: '14px', marginBottom: '12px', fontWeight: 500 }}>
                                {candidate.position}
                            </div>

                            <div style={{ display: 'flex', gap: '24px', color: '#6C737F', fontSize: '13px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <Mail size={16} />
                                    {candidate.email}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <Phone size={16} />
                                    {candidate.phone}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <Calendar size={16} />
                                    Nộp ngày: {candidate.date}
                                </div>
                            </div>
                        </div>

                        {/* Right Actions */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <button style={{
                                display: 'flex', alignItems: 'center', gap: '6px',
                                background: 'none', border: 'none', cursor: 'pointer',
                                color: '#6C737F', fontSize: '14px', fontWeight: 500
                            }}>
                                <Eye size={18} />
                                Xem CV
                            </button>

                            <button style={{
                                display: 'flex', alignItems: 'center', gap: '6px',
                                backgroundColor: '#0052CC', border: 'none', cursor: 'pointer',
                                color: 'white', fontSize: '14px', fontWeight: 500,
                                padding: '8px 16px', borderRadius: '8px'
                            }}>
                                <CheckCircle size={18} />
                                Duyệt đơn
                            </button>

                            <button style={{
                                display: 'flex', alignItems: 'center', gap: '6px',
                                backgroundColor: '#FEF2F2', border: '1px solid #FECACA', cursor: 'pointer',
                                color: '#DC2626', fontSize: '14px', fontWeight: 500,
                                padding: '8px 16px', borderRadius: '8px'
                            }}>
                                <Trash2 size={18} />
                                Xoá đơn
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
