SMART GARDEN - PHIEN BAN DAY DU
================================

1. CAU TRUC THU MUC

Smart_Garden/
|-- app.py                 Python Flask, xử lý phía máy chủ
|-- database.sql           Tạo bảng plants trong Supabase
|-- requirements.txt       Danh sách thư viện Python
|-- .env.example           Mẫu cấu hình Supabase
|-- .gitignore
|-- templates/
|   |-- index.html         Giao diện HTML
|-- static/
    |-- style.css          Định dạng giao diện
    |-- script.js          Xử lý thao tác trên website

2. TAO CO SO DU LIEU SUPABASE

- Tạo một project mới trên Supabase.
- Mở SQL Editor.
- Sao chép toàn bộ file database.sql và chạy.
- Bảng plants sẽ được tạo.

3. CAU HINH PYTHON

Mở Terminal tại thư mục Smart_Garden và chạy:

    python -m venv venv

Windows:

    venv\Scripts\activate

Cài thư viện:

    pip install -r requirements.txt

4. CAU HINH SUPABASE

- Sao chép file .env.example và đổi tên bản sao thành .env.
- Mở Project Settings > API hoặc API Keys.
- Sao chép Project URL vào SUPABASE_URL.
- Sao chép publishable key hoặc anon key vào SUPABASE_KEY.
- Không dùng service_role hoặc secret key.

5. CHAY WEBSITE

    python app.py

Mở trình duyệt tại:

    http://127.0.0.1:5000

6. KIEM THU

- Thêm cây Rau cải, vị trí Ban công, ngưỡng ẩm 40%, chế độ AUTO.
- Kiểm tra cây xuất hiện trên website.
- Mở Supabase > Table Editor > plants để kiểm tra dữ liệu.
- Nhấn Bật máy bơm, kiểm tra pump_on chuyển thành true.
- Nhấn Tắt máy bơm, kiểm tra pump_on chuyển thành false.

7. LUONG HOAT DONG

Website (HTML/CSS/JavaScript)
        |
        | fetch API
        v
Python Flask (app.py)
        |
        | HTTP REST API
        v
Supabase
        |
        v
PostgreSQL - bảng plants

8. CAC CHUC NANG TRONG PHIEN BAN NAY

- GET: lấy danh sách cây.
- POST: thêm cây mới.
- PATCH: cập nhật trạng thái máy bơm.

LƯU Ý:
- Đây là phiên bản tuần 9-10, chưa kết nối ESP32.
- Nút máy bơm hiện cập nhật trạng thái trong cơ sở dữ liệu,
  chưa bật/tắt máy bơm vật lý.
- Chính sách RLS trong database.sql mở quyền anon để dễ thực hành.
  Chỉ dùng cho môi trường demo, không triển khai công khai như vậy.
- Tên biến và hàm do chúng ta đặt dùng tiếng Việt không dấu.
- Một số tên cột trong JSON và Supabase giữ nguyên để đồng bộ cơ sở dữ liệu.
