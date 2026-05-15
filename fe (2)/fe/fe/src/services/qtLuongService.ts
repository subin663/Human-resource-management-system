import api from './api';

export interface BangLuongItem {
    IDNV: number;
    MaNV: string;
    TenNV: string;
    TenChucVu: string;
    LuongCB: number;
    NgayCongThucTe: number;
    TongPhuCap: number;
    PhuCapAnTrua: number;
    PhuCapXangXe: number;
    PhuCapDienThoai: number;
    ThucLanh: number;
    SoPhutDiTre: number;
    TienPhat: number;
    PhatNghiKhongPhep: number;
    KhauTruDeadline: number;
    TongThuNhap: number;
}

export const qtLuongService = {
    getBangLuong: async (month: number, year: number): Promise<BangLuongItem[]> => {
        const response = await api.post<{ data: BangLuongItem[] }>('/qtluong/list', { month, year });
        return response.data.data || [];
    }
};
