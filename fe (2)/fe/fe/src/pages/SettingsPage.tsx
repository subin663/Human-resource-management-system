
import { useState } from 'react';
import { Save, Bell, Lock, Building } from 'lucide-react';

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState('general');

    const renderContent = () => {
        switch (activeTab) {
            case 'general':
                return (
                    <div>
                        <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#111927', marginBottom: '24px' }}>Cài đặt chung</h3>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151', marginBottom: '8px' }}>
                                    Tên công ty
                                </label>
                                <input
                                    type="text"
                                    defaultValue="Công ty VNPT"
                                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #E5E7EB', outline: 'none' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151', marginBottom: '8px' }}>
                                    Email liên hệ
                                </label>
                                <input
                                    type="email"
                                    defaultValue="lvinh5559@gmail.com"
                                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #E5E7EB', outline: 'none' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151', marginBottom: '8px' }}>
                                    Số điện thoại
                                </label>
                                <input
                                    type="text"
                                    defaultValue="036.6082.663"
                                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #E5E7EB', outline: 'none' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151', marginBottom: '8px' }}>
                                    Múi giờ
                                </label>
                                <select style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #E5E7EB', outline: 'none', backgroundColor: 'white' }}>
                                    <option>(GMT+07:00) Bangkok, Hanoi, Jakarta</option>
                                    <option>(GMT+08:00) Beijing, Chongqing, Hong Kong</option>
                                </select>
                            </div>
                        </div>

                        <div style={{ padding: '24px', backgroundColor: '#F9FAFB', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
                            <h4 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 600 }}>Ngôn ngữ & Khu vực</h4>
                            <div style={{ display: 'flex', gap: '24px' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151', marginBottom: '8px' }}>
                                        Ngôn ngữ
                                    </label>
                                    <select style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #E5E7EB', outline: 'none', backgroundColor: 'white' }}>
                                        <option>Tiếng Việt</option>
                                        <option>English</option>
                                    </select>
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151', marginBottom: '8px' }}>
                                        Định dạng ngày
                                    </label>
                                    <select style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #E5E7EB', outline: 'none', backgroundColor: 'white' }}>
                                        <option>DD/MM/YYYY</option>
                                        <option>MM/DD/YYYY</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 'notifications':
                return (
                    <div>
                        <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#111927', marginBottom: '24px' }}>Cấu hình thông báo</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {[
                                'Thông báo khi có nhân viên mới',
                                'Thông báo khi có đơn xin nghỉ phép',
                                'Thông báo khi bảng lương được duyệt',
                                'Nhắc nhở chấm công hàng ngày'
                            ].map((item, idx) => (
                                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderBottom: '1px solid #F3F4F6' }}>
                                    <span style={{ color: '#374151', fontWeight: 500 }}>{item}</span>
                                    <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '24px' }}>
                                        <input type="checkbox" defaultChecked style={{ opacity: 0, width: 0, height: 0 }} />
                                        <span className="slider round" style={{
                                            position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0,
                                            backgroundColor: '#10B981', transition: '.4s', borderRadius: '34px'
                                        }}>
                                            <span style={{
                                                position: 'absolute', content: '""', height: '20px', width: '20px', left: '22px', bottom: '2px', backgroundColor: 'white', transition: '.4s', borderRadius: '50%'
                                            }} />
                                        </span>
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            case 'security':
                return (
                    <div>
                        <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#111927', marginBottom: '24px' }}>Bảo mật</h3>
                        <div style={{ marginBottom: '32px' }}>
                            <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151', marginBottom: '8px' }}>
                                Mật khẩu hiện tại
                            </label>
                            <input
                                type="password"
                                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #E5E7EB', outline: 'none', maxWidth: '400px' }}
                            />
                        </div>
                        <div style={{ marginBottom: '32px' }}>
                            <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151', marginBottom: '8px' }}>
                                Mật khẩu mới
                            </label>
                            <input
                                type="password"
                                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #E5E7EB', outline: 'none', maxWidth: '400px' }}
                            />
                        </div>
                        <div style={{ padding: '20px', backgroundColor: '#FEF2F2', borderRadius: '8px', border: '1px solid #FECACA', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <div style={{ fontWeight: 600, color: '#991B1B' }}>Đăng xuất khỏi mọi thiết bị</div>
                                <div style={{ fontSize: '13px', color: '#B91C1C' }}>Thao tác này sẽ force logout tài khoản này trên tất cả các trình duyệt.</div>
                            </div>
                            <button style={{ backgroundColor: '#DC2626', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: 500, cursor: 'pointer' }}>
                                Đăng xuất
                            </button>
                        </div>
                    </div>
                );
            default: return null;
        }
    };

    return (
        <div style={{ padding: '0 20px 40px 20px' }}>
            {/* Page Header */}
            <div style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 8px 0', color: '#111927' }}>Cài đặt hệ thống</h1>
                    <div style={{ color: '#6C737F', fontSize: '14px' }}>
                        Quản lý thông tin công ty và cấu hình hệ thống.
                    </div>
                </div>
                <button style={{
                    backgroundColor: '#6366F1',
                    color: 'white',
                    border: 'none',
                    padding: '10px 24px',
                    borderRadius: '8px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                }} onClick={() => alert('Đã lưu cấu hình!')}>
                    <Save size={18} />
                    Lưu thay đổi
                </button>
            </div>

            <div style={{ display: 'flex', gap: '32px', alignItems: 'flex-start' }}>
                {/* Sidebar Navigation */}
                <div style={{ width: '240px', flexShrink: 0 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div
                            onClick={() => setActiveTab('general')}
                            style={{
                                padding: '12px 16px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                backgroundColor: activeTab === 'general' ? 'white' : 'transparent',
                                color: activeTab === 'general' ? '#6366F1' : '#6C737F',
                                fontWeight: activeTab === 'general' ? 600 : 500,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                boxShadow: activeTab === 'general' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
                            }}
                        >
                            <Building size={18} />
                            Chung
                        </div>
                        <div
                            onClick={() => setActiveTab('notifications')}
                            style={{
                                padding: '12px 16px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                backgroundColor: activeTab === 'notifications' ? 'white' : 'transparent',
                                color: activeTab === 'notifications' ? '#6366F1' : '#6C737F',
                                fontWeight: activeTab === 'notifications' ? 600 : 500,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                boxShadow: activeTab === 'notifications' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
                            }}
                        >
                            <Bell size={18} />
                            Thông báo
                        </div>
                        <div
                            onClick={() => setActiveTab('security')}
                            style={{
                                padding: '12px 16px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                backgroundColor: activeTab === 'security' ? 'white' : 'transparent',
                                color: activeTab === 'security' ? '#6366F1' : '#6C737F',
                                fontWeight: activeTab === 'security' ? 600 : 500,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                boxShadow: activeTab === 'security' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
                            }}
                        >
                            <Lock size={18} />
                            Bảo mật
                        </div>
                    </div>
                </div>

                {/* Content Area */}
                <div style={{
                    flex: 1,
                    backgroundColor: 'white',
                    borderRadius: '16px',
                    border: '1px solid #E5E7EB',
                    padding: '32px',
                    minHeight: '500px'
                }}>
                    {renderContent()}
                </div>
            </div>
        </div>
    );
}
