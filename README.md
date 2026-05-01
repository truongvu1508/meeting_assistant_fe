# 🎙️ Meeting Assistant - Frontend

Chào mừng bạn đến với repository của **Meeting Assistant Frontend**. Đây là giao diện quản trị doanh nghiệp hiện đại dành cho hệ thống trợ lý cuộc họp thông minh, được xây dựng để hỗ trợ ghi âm, chuyển đổi văn bản và phân tích cuộc họp bằng AI.

## 🚀 Công nghệ sử dụng

Dự án được xây dựng trên nền tảng công nghệ mới nhất để đảm bảo hiệu năng và khả năng mở rộng:

- **Framework:** [React 19](https://react.dev/)
- **Build Tool:** [Vite 8](https://vitejs.dev/)
- **Styling:** [Tailwind CSS 4](https://tailwindcss.com/) & [Vanilla CSS](https://developer.mozilla.org/en-US/docs/Web/CSS)
- **UI Components:** [Ant Design (antd)](https://ant.design/)
- **State Management:** [Redux Toolkit](https://redux-toolkit.js.org/)
- **Routing:** [React Router 7](https://reactrouter.com/)
- **HTTP Client:** [Axios](https://axios-http.com/)
- **Icons:** [Ant Design Icons](https://ant.design/components/icon/)

## 📂 Cấu trúc thư mục

Cấu trúc source code được tổ chức theo module chuyên nghiệp:

```text
src/
├── api/             # Các API modules chia theo từng Microservice
├── components/      # Các UI components dùng chung
├── layouts/         # Các khung giao diện chính (MainLayout, AuthLayout)
├── pages/           # Các màn hình chức năng (Auth, Dashboard, Meetings, Members, Settings)
├── redux/           # Quản lý State tập trung (Store & Slices)
├── routes/          # Cấu hình điều hướng (AppRoutes)
├── utils/           # Các hàm tiện ích dùng chung
├── App.jsx          # Component gốc
└── main.jsx         # Entry point của ứng dụng
```

## 🛠️ Cài đặt & Chạy ứng dụng

### 1. Yêu cầu hệ thống

- **Node.js**: Phiên bản 20 trở lên.
- **npm** hoặc **yarn**.

### 2. Cài đặt Dependencies

```bash
npm install
```

### 3. Cấu hình môi trường

Tạo file `.env` dựa trên `.env.example`:

```bash
VITE_URL_BACKEND=http://localhost:8000
```

### 4. Chạy chế độ Development

```bash
npm run dev
```

Ứng dụng sẽ chạy tại địa chỉ: `http://localhost:5173`

## ✨ Các tính năng chính

Hệ thống hiện tại đang triển khai bộ khung cho 18 màn hình bao gồm:

1.  **Hệ thống Auth:** Đăng ký doanh nghiệp, Đăng nhập.
2.  **Onboarding:** Quy trình 3 bước thiết lập doanh nghiệp và kết nối Trello.
3.  **Quản lý Cuộc họp:** Upload file (mp3/mp4), xử lý AI, Review bản gỡ băng (Transcript).
4.  **AI Intelligence:** Tóm tắt nội dung cuộc họp và tự động trích xuất Task lên Trello.
5.  **Quản lý Thành viên:** Quản lý voice enrollment để nhận dạng người nói.
6.  **Tích hợp:** Kết nối Trello, Google Calendar.

## 🤝 Đóng góp

Dự án đang trong quá trình phát triển tích cực. Mọi đóng góp hoặc báo lỗi vui lòng mở **Issue** hoặc tạo **Pull Request**.

---

_Phát triển bởi BHTV Team_
