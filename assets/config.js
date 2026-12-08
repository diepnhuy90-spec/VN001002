/**
 * Cấu hình mặc định cho Store KPI & Sales Dashboard.
 * Bạn có thể chỉnh trực tiếp tại đây hoặc thay đổi ngay trên giao diện (Tab Quản Lý Dữ Liệu).
 */
window.STORE_DEFAULT_CONFIG = {
  shopName: 'OPPO Experience & Service Store Bạc Liêu',
  subtitle: 'Sales, KPI & Inventory Management Dashboard',
  brandCode: 'VN001002',
  // Tùy chọn: điền link Raw GitHub nếu bạn muốn tự động tải Rule.csv / Tồn kho từ repo riêng của bạn.
  // Để trống nếu bạn upload file trực tiếp trên giao diện web.
  remoteRuleCsvUrl: '',
  remoteInventoryUrl: '',
  remoteAgedInventoryUrl: '',
  // Tùy chọn: điền thông tin Supabase project của riêng bạn để đồng bộ đa thiết bị.
  supabaseUrl: '',
  supabaseAnonKey: '',
  supabaseTable: 'dashboard_state',
  supabaseRowId: 'main',
  // Mã PIN mặc định để mở khóa quyền Quản trị (Upload, Target, Rule, Reset).
  // Có thể đổi hoặc tắt trong tab Quản Lý Dữ Liệu -> Bảo mật & Đồng bộ.
  defaultAdminPin: '1234',
  requirePinForAdmin: false,
  // Target mặc định theo từng tháng (YYYY-MM)
  defaultMonthlyTargets: {
    '2026-12': {
      TOTAL: 417,
      PHONE: 178,
      'TAI NGHE': 33,
      PAD: 16,
      'ỐP LƯNG': 24,
      'OPPO CARE': 48,
      MDCL: 93,
      'SẠC DỰ PHÒNG': 9,
      WATCH: 16
    }
  }
};
