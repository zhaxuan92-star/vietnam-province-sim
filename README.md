# Vietnam Province Sim

Trò chơi mô phỏng Việt Nam với 34 đơn vị hành chính cấp tỉnh theo cấu trúc sau đợt sắp xếp năm 2025.

## Chạy local có AI
1. Cài Node.js và Vercel CLI.
2. Sao chép `.env.example` thành `.env`.
3. Điền khóa Gemini vào `GEMINI_API_KEY`; giữ nguyên hoặc đổi `AI_MODEL`.
4. Chạy `vercel dev` tại thư mục dự án.
5. Mở địa chỉ local do Vercel CLI cung cấp.

**Lưu ý:** `index.html` không tự đọc được `.env`. Tệp `.env` được Vercel CLI nạp vào hàm máy chủ `api/chat.js`; trình duyệt chỉ gọi `/api/chat`. Không commit tệp `.env` thật.

## Triển khai Vercel
Trong Vercel Project → **Settings → Environment Variables**, thêm:
- `GEMINI_API_KEY`: khóa Gemini của bạn.
- `AI_MODEL`: `gemini-2.5-flash` (hoặc model Gemini được tài khoản hỗ trợ).

Sau đó redeploy dự án. Không dùng GitHub Pages cho chế độ AI có API key vì GitHub Pages không chạy được hàm máy chủ `api/chat.js`.

## Hệ thống hiện có
- 34 tỉnh/thành với dân số, GRDP, ngân sách, hạ tầng, công nghệ, lương thực và ổn định.
- Thời gian mô phỏng tự chạy; trạng thái được lưu trên trình duyệt bằng localStorage.
- Bản đồ nền OpenStreetMap; địa giới ADM1 tải từ GeoBoundaries khi dịch vụ khả dụng.
- Kinh tế, đầu tư, an sinh, chính sách tự trị và bảng xếp hạng.
- Quan hệ song phương 0–100; hội thoại/đàm phán AI qua máy chủ, có mô phỏng dự phòng nếu API lỗi.
- Tuyển quân, chiến tranh mô phỏng, ngừng bắn và hậu quả kinh tế/xã hội.

## Lưu ý dữ liệu và bảo mật
Các số dân số, GRDP, ngân sách, quân số và chỉ số khởi tạo là **ước tính phục vụ gameplay**, không phải thống kê chính thức. API key chỉ được đọc ở phía máy chủ từ biến môi trường; không nhập hoặc lưu key trong localStorage hay mã nguồn công khai.

## Quy ước dự án
Tuân thủ `ChatGPT.md`. Các hàm JavaScript được đặt chú thích `//chunfeng` phía trước để dễ nhận diện.
