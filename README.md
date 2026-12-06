# Vietnam Province Sim

Trò chơi mô phỏng Việt Nam với 34 đơn vị hành chính cấp tỉnh theo cấu trúc sau đợt sắp xếp năm 2025.

## Chạy thử
Mở `index.html` bằng trình duyệt hoặc bật GitHub Pages tại **Settings → Pages → Deploy from a branch → main / root**.

## Hệ thống hiện có
- 34 tỉnh/thành với dân số, GRDP, ngân sách, hạ tầng, công nghệ, lương thực và ổn định.
- Thời gian mô phỏng tự chạy; trạng thái được lưu trên trình duyệt bằng localStorage.
- Bản đồ nền OpenStreetMap; địa giới ADM1 tải từ GeoBoundaries khi dịch vụ khả dụng.
- Kinh tế, đầu tư, an sinh, chính sách tự trị và bảng xếp hạng.
- Quan hệ song phương 0–100; hội thoại/đàm phán AI mô phỏng theo tính cách và lợi ích; hợp tác và thay đổi quan hệ.
- Tuyển quân, chiến tranh mô phỏng, ngừng bắn và hậu quả kinh tế/xã hội.
- Có chỗ cấu hình endpoint/model/API key tương thích OpenAI, lưu cục bộ. **Kết nối gọi API thực tế chưa được triển khai trong phiên bản này**; chế độ AI mặc định là mô phỏng tích hợp và không cần khóa.

## Lưu ý dữ liệu
Các số dân số, GRDP, ngân sách, quân số và chỉ số khởi tạo là **ước tính phục vụ gameplay**, không phải thống kê chính thức hoặc dữ liệu quân sự thực tế. Bản đồ địa giới phụ thuộc GeoBoundaries; bản đồ nền ghi công OpenStreetMap.

## Hướng phát triển
1. Kết nối dữ liệu thống kê chính thức theo năm và ghi rõ nguồn.
2. Backend để đồng bộ thế giới giữa thiết bị.
3. AI agent riêng cho từng tỉnh, có bộ nhớ, mục tiêu, ngân sách và giao thức đàm phán.
4. Thương mại, dân cư, thiên tai, bầu cử, luật và ngoại giao sâu hơn.

## Quy ước dự án
Tuân thủ `ChatGPT.md`. Các hàm JavaScript được đặt chú thích `//chunfeng` phía trước để dễ nhận diện.
