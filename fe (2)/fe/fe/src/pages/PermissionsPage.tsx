
import { useState } from 'react';
import { Shield, Plus, Users, Edit2, X, Save, Check } from 'lucide-react';

interface Role {
    id: string;
    name: string;
    description: string;
    usersCount: number;
    isSystem?: boolean;
}

interface PermissionGroup {
    id: string;
    label: string;
    permissions: {
        id: string;
        label: string;
        enabled: boolean;
    }[];
}

const MOCK_ROLES: Role[] = [
    { id: 'director', name: 'Giám đốc', description: 'Quản trị viên hệ thống, toàn quyền', usersCount: 1, isSystem: true },
    { id: 'team_lead', name: 'Tổ trưởng', description: 'Quản lý nhóm và nhân viên cấp dưới', usersCount: 5 },
    { id: 'staff', name: 'Nhân viên', description: 'Nhân viên chính thức', usersCount: 45 },
];

const INITIAL_PERMISSIONS: PermissionGroup[] = [
    {
        id: 'employee',
        label: 'Quản lý Nhân sự',
        permissions: [
            { id: 'view_emp', label: 'Xem danh sách', enabled: true },
            { id: 'create_emp', label: 'Thêm mới', enabled: false },
            { id: 'edit_emp', label: 'Chỉnh sửa', enabled: false },
            { id: 'delete_emp', label: 'Xoá', enabled: false },
        ]
    },
    {
        id: 'attendance',
        label: 'Chấm công',
        permissions: [
            { id: 'view_att', label: 'Xem công', enabled: true },
            { id: 'approve_leave', label: 'Duyệt nghỉ phép', enabled: false },
        ]
    },
    {
        id: 'payroll',
        label: 'Lương',
        permissions: [
            { id: 'view_payroll', label: 'Xem bảng lương', enabled: false },
            { id: 'calc_payroll', label: 'Tính lương', enabled: false },
        ]
    },
    {
        id: 'recruitment',
        label: 'Tuyển dụng',
        permissions: [
            { id: 'view_cv', label: 'Xem CV', enabled: false },
            { id: 'process_cv', label: 'Duyệt CV', enabled: false },
        ]
    }
];

export default function PermissionsPage() {
    // Permission Matrix Modal State
    const [isPermModalOpen, setIsPermModalOpen] = useState(false);
    const [selectedRoleForPerms, setSelectedRoleForPerms] = useState<Role | null>(null);

    // Role Info Modal State (Add/Edit)
    const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
    const [editingRole, setEditingRole] = useState<Role | null>(null); // If null, it's Add mode
    const [roleFormData, setRoleFormData] = useState({ name: '', description: '' });

    // Data State
    const [roles, setRoles] = useState<Role[]>(MOCK_ROLES);
    const [permissions, setPermissions] = useState<PermissionGroup[]>(INITIAL_PERMISSIONS);

    // --- Role CRUD ---

    const handleAddRoleClick = () => {
        setEditingRole(null);
        setRoleFormData({ name: '', description: '' });
        setIsRoleModalOpen(true);
    };

    const handleEditRoleInfoClick = (role: Role) => {
        setEditingRole(role);
        setRoleFormData({ name: role.name, description: role.description });
        setIsRoleModalOpen(true);
    };

    const handleDeleteRole = (id: string) => {
        if (confirm('Bạn có chắc chắn muốn xoá vai trò này? Hành động này không thể hoàn tác.')) {
            setRoles(prev => prev.filter(r => r.id !== id));
        }
    };

    const handleSaveRoleInfo = () => {
        if (!roleFormData.name.trim()) return;

        if (editingRole) {
            // Update
            setRoles(prev => prev.map(r =>
                r.id === editingRole.id
                    ? { ...r, name: roleFormData.name, description: roleFormData.description }
                    : r
            ));
        } else {
            // Create
            const newRole: Role = {
                id: `role_${Date.now()}`,
                name: roleFormData.name,
                description: roleFormData.description,
                usersCount: 0,
                isSystem: false
            };
            setRoles(prev => [...prev, newRole]);
        }
        setIsRoleModalOpen(false);
    };

    // --- Permission Editing ---

    const handleEditPermissionsClick = (role: Role) => {
        setSelectedRoleForPerms(role);
        // Reset permissions or fetch specific permissions for this role
        // For visual demo we just keep the current static state
        setIsPermModalOpen(true);
    };

    const handleTogglePermission = (groupId: string, permId: string) => {
        setPermissions(prev => prev.map(group => {
            if (group.id !== groupId) return group;
            return {
                ...group,
                permissions: group.permissions.map(p => {
                    if (p.id !== permId) return p;
                    return { ...p, enabled: !p.enabled };
                })
            };
        }));
    };

    const handleSavePermissions = () => {
        alert(`Đã cập nhật quyền hạn cho vai trò ${selectedRoleForPerms?.name}`);
        setIsPermModalOpen(false);
    };

    return (
        <div style={{ padding: '0 20px 40px 20px' }}>
            {/* Header */}
            <div style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 8px 0', color: '#111927' }}>Phân quyền</h1>
                    <div style={{ color: '#6C737F', fontSize: '14px' }}>
                        Quản lý các vai trò và quyền hạn trong hệ thống.
                    </div>
                </div>
                <button
                    onClick={handleAddRoleClick}
                    style={{
                        backgroundColor: '#6366F1',
                        color: 'white',
                        border: 'none',
                        padding: '10px 16px',
                        borderRadius: '8px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}>
                    <Plus size={20} />
                    Thêm vai trò
                </button>
            </div>

            {/* Role List */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
                {roles.map(role => (
                    <div key={role.id} style={{
                        backgroundColor: 'white',
                        borderRadius: '12px',
                        border: '1px solid #E5E7EB',
                        padding: '24px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                        position: 'relative'
                    }}>
                        {/* Card Actions (Edit Info / Delete) */}
                        <div style={{ position: 'absolute', top: '16px', right: '16px', display: 'flex', gap: '8px' }}>
                            {!role.isSystem && (
                                <>
                                    <button
                                        onClick={() => handleEditRoleInfoClick(role)}
                                        style={{ padding: '4px', border: 'none', background: 'none', cursor: 'pointer', color: '#9CA3AF' }}
                                        title="Sửa thông tin"
                                    >
                                        <Edit2 size={16} />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteRole(role.id)}
                                        style={{ padding: '4px', border: 'none', background: 'none', cursor: 'pointer', color: '#F87171' }}
                                        title="Xoá vai trò"
                                    >
                                        <X size={16} />
                                    </button>
                                </>
                            )}
                        </div>

                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                                <div style={{
                                    width: '48px', height: '48px',
                                    borderRadius: '12px',
                                    backgroundColor: '#EEF2FF',
                                    color: '#6366F1',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                                }}>
                                    <Shield size={24} />
                                </div>
                                <div style={{
                                    backgroundColor: '#F3F4F6', color: '#374151',
                                    fontSize: '12px', fontWeight: 600,
                                    padding: '4px 8px', borderRadius: '16px',
                                    display: 'flex', alignItems: 'center', gap: '4px'
                                }}>
                                    <Users size={12} />
                                    {role.usersCount}
                                </div>
                            </div>
                            <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#111927', margin: '0 0 8px 0', paddingRight: '40px' }}>
                                {role.name}
                            </h3>
                            <p style={{ fontSize: '14px', color: '#6B7280', margin: 0, lineHeight: '1.5', minHeight: '42px' }}>
                                {role.description}
                            </p>
                        </div>

                        <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid #F3F4F6' }}>
                            <button
                                onClick={() => handleEditPermissionsClick(role)}
                                style={{
                                    width: '100%',
                                    padding: '8px',
                                    backgroundColor: 'white',
                                    border: '1px solid #E5E7EB',
                                    borderRadius: '8px',
                                    color: '#374151',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '8px',
                                    transition: 'all 0.2s'
                                }}
                                onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#F9FAFB'}
                                onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'white'}
                            >
                                <Shield size={16} />
                                Cập nhật quyền
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal: Permission Editing */}
            {isPermModalOpen && selectedRoleForPerms && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        backgroundColor: 'white',
                        borderRadius: '16px',
                        width: '800px',
                        maxWidth: '95%',
                        maxHeight: '90vh',
                        display: 'flex',
                        flexDirection: 'column',
                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
                    }}>
                        {/* Perm Modal Header */}
                        <div style={{ padding: '24px', borderBottom: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h2 style={{ fontSize: '20px', fontWeight: 700, margin: '0 0 4px 0', color: '#111927' }}>
                                    {selectedRoleForPerms.name}
                                </h2>
                                <div style={{ fontSize: '14px', color: '#6B7280' }}>Cập nhật quyền hạn truy cập</div>
                            </div>
                            <button onClick={() => setIsPermModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}>
                                <X size={24} color="#6B7280" />
                            </button>
                        </div>

                        {/* Perm Modal Body */}
                        <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
                                {permissions.map(group => (
                                    <div key={group.id}>
                                        <h4 style={{ fontSize: '16px', fontWeight: 600, color: '#111927', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <div style={{ width: '4px', height: '16px', backgroundColor: '#6366F1', borderRadius: '2px' }}></div>
                                            {group.label}
                                        </h4>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                            {group.permissions.map(perm => (
                                                <div
                                                    key={perm.id}
                                                    onClick={() => handleTogglePermission(group.id, perm.id)}
                                                    style={{
                                                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                                        padding: '12px', borderRadius: '8px',
                                                        border: perm.enabled ? '1px solid #C7D2FE' : '1px solid #E5E7EB',
                                                        backgroundColor: perm.enabled ? '#EEF2FF' : 'white',
                                                        cursor: 'pointer',
                                                        transition: 'all 0.2s'
                                                    }}
                                                >
                                                    <span style={{ fontSize: '14px', fontWeight: 500, color: perm.enabled ? '#3730A3' : '#374151' }}>
                                                        {perm.label}
                                                    </span>
                                                    <div style={{
                                                        width: '20px', height: '20px', borderRadius: '4px',
                                                        border: perm.enabled ? 'none' : '2px solid #D1D5DB',
                                                        backgroundColor: perm.enabled ? '#4F46E5' : 'transparent',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                                                    }}>
                                                        {perm.enabled && <Check size={14} color="white" strokeWidth={3} />}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Perm Modal Footer */}
                        <div style={{ padding: '24px', borderTop: '1px solid #E5E7EB', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                            <button onClick={() => setIsPermModalOpen(false)} style={{ padding: '10px 20px', backgroundColor: 'white', border: '1px solid #D1D5DB', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', color: '#374151' }}>
                                Huỷ
                            </button>
                            <button onClick={handleSavePermissions} style={{ padding: '10px 20px', backgroundColor: '#6366F1', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Save size={18} />
                                Lưu thay đổi
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal: Add/Edit Role Info */}
            {isRoleModalOpen && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 1050
                }}>
                    <div style={{
                        backgroundColor: 'white',
                        borderRadius: '12px',
                        width: '500px',
                        maxWidth: '90%',
                        padding: '24px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <h2 style={{ fontSize: '20px', fontWeight: 600, margin: 0 }}>
                                {editingRole ? 'Cập nhật vai trò' : 'Thêm vai trò mới'}
                            </h2>
                            <button onClick={() => setIsRoleModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                <X size={24} color="#6C737F" />
                            </button>
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px' }}>Tên vai trò</label>
                            <input
                                value={roleFormData.name}
                                onChange={e => setRoleFormData({ ...roleFormData, name: e.target.value })}
                                placeholder="Ví dụ: Quản lý kho"
                                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #E5E7EB', outline: 'none' }}
                            />
                        </div>
                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, fontSize: '14px' }}>Mô tả</label>
                            <textarea
                                value={roleFormData.description}
                                onChange={e => setRoleFormData({ ...roleFormData, description: e.target.value })}
                                placeholder="Mô tả ngắn về vai trò này..."
                                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #E5E7EB', outline: 'none', minHeight: '80px' }}
                            />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                            <button onClick={() => setIsRoleModalOpen(false)} style={{ padding: '10px 20px', backgroundColor: 'white', border: '1px solid #D1D5DB', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', color: '#374151' }}>
                                Huỷ
                            </button>
                            <button onClick={handleSaveRoleInfo} style={{ padding: '10px 20px', backgroundColor: '#6366F1', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', color: 'white' }}>
                                {editingRole ? 'Lưu cập nhật' : 'Tạo mới'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
