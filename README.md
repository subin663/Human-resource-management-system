# Human Resource Management System (HRMS)

Hệ thống quản lý nhân sự (HRMS) được xây dựng nhằm hỗ trợ doanh nghiệp quản lý nhân viên, phòng ban, chấm công, nghỉ phép và tính lương trên nền tảng Web Application. Dự án được phát triển theo mô hình SPA với Frontend sử dụng ReactJS và Backend sử dụng ASP.NET Core Web API.

---

# Công nghệ sử dụng

## Frontend

* ReactJS
* JavaScript
* HTML5, CSS3
* Axios
* Bootstrap

## Backend

* ASP.NET Core Web API
* Entity Framework Core
* RESTful API
* C#

## Database

* SQL Server

## Công cụ

* Visual Studio
* VS Code
* Git/GitHub

---

# Chức năng chính

## Xác thực và phân quyền

* Đăng nhập hệ thống
* Phân quyền người dùng
* Quản lý vai trò nhân viên / quản trị viên

## Quản lý nhân sự

* Thêm, sửa, xoá nhân viên
* Tìm kiếm và lọc nhân viên
* Quản lý thông tin cá nhân
* Quản lý trạng thái làm việc

## Quản lý phòng ban

* Thêm, sửa, xoá phòng ban
* Quản lý chức vụ
* Phân chia nhân sự theo phòng ban

## Chấm công

* Ghi nhận giờ vào / ra
* Quản lý ca làm việc
* Theo dõi lịch làm việc
* Thống kê đi trễ

## Nghỉ phép

* Gửi đơn xin nghỉ phép
* Duyệt / từ chối đơn nghỉ phép
* Theo dõi trạng thái đơn

## Quản lý lương

* Tính lương theo ngày công
* Quản lý phụ cấp
* Theo dõi bảng lương
* Thống kê quỹ lương

## Dashboard thống kê

* Tổng số nhân viên
* Tổng số phòng ban
* Tổng quỹ lương
* Biểu đồ thống kê nhân sự

---

# Kiến trúc hệ thống

```txt
ReactJS Frontend
        ↓
ASP.NET Core Web API
        ↓
Entity Framework Core
        ↓
SQL Server Database
```

---

# Cấu trúc dự án

```txt
HRMS/
│
├── Backend/
│   ├── Controllers/
│   ├── Models/
│   ├── Services/
│   ├── Repositories/
│   └── Data/
│
├── Frontend/
│   ├── src/
│   ├── components/
│   ├── pages/
│   └── services/
│
└── Database/
    ├── SQL Scripts/
    └── Stored Procedures/
```

---

# Cơ sở dữ liệu

Hệ thống sử dụng SQL Server với các bảng chính:

* NhanVien
* PhongBan
* ChucVu
* ChamCong
* NghiPhep
* CaLamViec
* PhuCap
* QTLuong
* TrangThai

---

# API sử dụng

Hệ thống được xây dựng theo chuẩn RESTful API:

* GET → Lấy dữ liệu
* POST → Thêm dữ liệu
* PUT → Cập nhật dữ liệu
* DELETE → Xoá dữ liệu

Dữ liệu trao đổi giữa Frontend và Backend ở định dạng JSON.

---

# Cài đặt dự án

## Clone repository

```bash
git clone https://github.com/your-username/hrms.git
```

## Backend

```bash
cd Backend
```

* Cấu hình `appsettings.json`
* Chạy migration database
* Start ASP.NET Core Web API

## Frontend

```bash
cd Frontend
npm install
npm start
```

---

# Hướng phát triển

* Chấm công bằng QR Code
* Tích hợp JWT Authentication
* Xuất file Excel/PDF
* Tối ưu UI/UX
* Triển khai Docker
* Tích hợp Cloud Database

---

# Tác giả

**Lê Tấn Vinh**
Sinh viên ngành Hệ thống thông tin – Đại học Nha Trang

GitHub: [https://github.com/subin663](https://github.com/subin663)
