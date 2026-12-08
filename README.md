# OPPO Experience & Service Store Bạc Liêu — Sales & Inventory Dashboard

Dashboard quản trị bán hàng, điểm KPI, tồn kho, đánh giá nhân sự và tra cứu khuyến mãi — thiết kế để bạn tự quản lý hoàn toàn (chạy trực tiếp trên trình duyệt hoặc host lên GitHub Pages của riêng bạn, có tùy chọn đồng bộ Supabase riêng).

## Điểm cải tiến so với phiên bản gốc

1. **Sửa toàn bộ lỗi logic đã phát hiện:**
   - Loại bỏ hàm trùng lặp `mgIsCenterSales` — chỉ tính đơn `Hiệu lực` và loại trừ dứt điểm các trạng thái hủy/không hiệu lực.
   - Đồng bộ bộ lọc ngày trên **toàn bộ** giao diện (bao gồm cả thẻ Doanh thu tổng quan).
   - Thống nhất quy tắc doanh thu: ưu tiên **Doanh thu bán lẻ** cho Center SO và **Giá bán lẻ** cho GCSM SO xuyên suốt tất cả bảng, biểu đồ và file xuất.
   - Không tự động ghi đè dữ liệu lên Supabase khi mới mở trang.
2. **Tự quản lý 100%, không phụ thuộc repository bên ngoài:**
   - Tùy chỉnh Tên cửa hàng, Phụ đề, Logo chữ cái viết tắt ngay trong tab **Quản lý dữ liệu & Cài đặt**.
   - Upload trực tiếp file **Tồn kho Center (.csv/.xlsx)**, **Tồn kho >60 ngày (.csv/.xlsx)** và **CSV Khuyến mãi** trên trình duyệt.
   - Trình quản lý **Rule.csv** trực quan: thêm/xóa từng model, upload file `Rule.csv` mới hoặc tải xuống `Rule.csv` sạch.
   - Hỗ trợ **Sao lưu & Khôi phục JSON** toàn bộ dữ liệu + Target + Rule + Tồn kho + Cấu hình.
3. **Bảo vệ quyền Quản trị bằng Mã PIN (tùy chọn):**
   - Bật khóa PIN để ngăn người xem vô tình bấm Upload, sửa Target, sửa Rule hoặc Reset dữ liệu.
   - Nút Reset có hộp thoại xác nhận trước khi xóa.

## Cấu trúc thư mục

- `index.html`: Giao diện 5 tab chính.
- `assets/config.js`: Cấu hình mặc định của cửa hàng (có thể ghi đè qua giao diện web).
- `assets/store.js`: Quản lý state, LocalStorage, Target theo tháng, sao lưu JSON.
- `assets/rule-engine.js`: Bộ đọc Excel/CSV (`Center SO`, `GCSM SO`, `Rule.csv`, `Tồn kho`) và logic tính điểm.
- `assets/admin-lock.js`: Cơ chế khóa mã PIN quản trị.
- `assets/supabase-sync.js`: Đồng bộ Supabase tùy chọn theo Project URL & Key riêng của bạn.
- `assets/app.js`: Render biểu đồ Chart.js, KPI, đánh giá nhân sự, tồn kho, xuất Zalo & Excel ngày.
- `assets/phone-promotions.js` & `assets/promotions.js`: Module tra cứu khuyến mãi.
- `data/`: Chứa `Rule.csv` chuẩn sạch, `default-data.js` (khởi tạo trống + dữ liệu Demo 1-click), và dữ liệu khuyến mãi.

## Hướng dẫn sử dụng nhanh

1. Mở `index.html` qua một web server tĩnh (hoặc deploy lên GitHub Pages của bạn).
2. Nếu muốn thử nhanh giao diện trước khi nạp file thật, bấm nút **Demo** ở góc trên bên phải.
3. Để dùng dữ liệu thực tế:
   - Upload file Excel **Center SO** và **GCSM SO** ở thanh công cụ phía trên.
   - Vào tab **Quản lý dữ liệu & Cài đặt** để điều chỉnh Target tháng, tên cửa hàng, bật khóa PIN hoặc upload file Tồn kho.

## Thiết lập Supabase riêng (Tùy chọn nếu muốn đồng bộ nhiều thiết bị)

1. Tạo project trên Supabase và chạy SQL sau trong **SQL Editor**:

```sql
CREATE TABLE IF NOT EXISTS public.dashboard_state (
  id text PRIMARY KEY,
  data jsonb NOT NULL,
  targets jsonb DEFAULT '{}'::jsonb,
  updated_at timestamptz DEFAULT now(),
  updated_by text,
  client_id text
);

ALTER TABLE public.dashboard_state ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON TABLE public.dashboard_state TO anon, authenticated;

CREATE POLICY "dashboard_state_public_read"
ON public.dashboard_state FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "dashboard_state_public_insert"
ON public.dashboard_state FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "dashboard_state_public_update"
ON public.dashboard_state FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
```

2. Bật Realtime cho bảng `dashboard_state` (Database -> Replication).
3. Điền **Supabase URL** và **Publishable/Anon Key** vào `assets/config.js` hoặc trực tiếp trong tab **Quản lý dữ liệu & Cài đặt**.
