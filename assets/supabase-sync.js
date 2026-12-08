/**
 * Đồng bộ dữ liệu tùy chọn qua Supabase của riêng bạn.
 * Chỉ hoạt động khi bạn điền Supabase URL và Publishable/Anon Key trong cấu hình.
 * Lưu ý: KHÔNG tự động ghi đè state khi mới mở trang để tránh xung đột dữ liệu giữa các thiết bị.
 */
(function () {
  let client = null;
  let channel = null;
  let saveTimer = null;
  let saving = false;
  let pending = false;
  let remoteReady = false;

  function setStatus(message, kind = 'neutral') {
    const el = document.getElementById('syncStatusText');
    if (!el) return;
    el.textContent = message;
    el.className =
      'text-[10px] font-semibold ' +
      (kind === 'good' ? 'text-emerald-700' : kind === 'bad' ? 'text-rose-600' : 'text-slate-500');
  }

  function isConfigured() {
    const cfg = window.AppStore.getConfig();
    return Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);
  }

  function validRemoteData(data) {
    return Boolean(
      data &&
      Array.isArray(data.categories) &&
      Array.isArray(data.centerRecords) &&
      Array.isArray(data.gcsmRecords)
    );
  }

  function applyRemoteRow(row) {
    if (!row || !validRemoteData(row.data)) return false;
    window.AppStore.state.data = row.data;
    window.AppStore.state.storageSource = 'supabase';
    window.AppStore.saveJson(window.AppStore.KEYS.DATA, row.data);
    if (row.targets && typeof row.targets === 'object') {
      window.AppStore.saveJson(window.AppStore.KEYS.TARGETS, row.targets);
      window.AppStore.state.targets = row.targets;
    }
    remoteReady = true;
    if (typeof window.renderDashboard === 'function') {
      window.renderDashboard();
    }
    const when = row.updated_at ? new Date(row.updated_at).toLocaleString('vi-VN') : '';
    setStatus('Supabase đã đồng bộ' + (when ? ' • ' + when : ''), 'good');
    return true;
  }

  async function loadSharedState() {
    if (!client) return;
    const cfg = window.AppStore.getConfig();
    const table = cfg.supabaseTable || 'dashboard_state';
    const rowId = cfg.supabaseRowId || 'main';
    setStatus('Đang kết nối Supabase…');

    const { data, error } = await client
      .from(table)
      .select('id,data,targets,updated_at,client_id')
      .eq('id', rowId)
      .maybeSingle();

    if (error) {
      setStatus('Lỗi đọc Supabase (kiểm tra bảng/RLS)', 'bad');
      console.error('Supabase read error:', error);
      return;
    }
    if (data) {
      applyRemoteRow(data);
      return;
    }
    remoteReady = true;
    setStatus('Supabase sẵn sàng (chưa có bản ghi chung)', 'neutral');
  }

  async function saveNow() {
    if (!pending || !client || !window.AppStore.state.data || saving) return;
    pending = false;
    saving = true;
    setStatus('Đang đồng bộ lên Supabase…');

    const cfg = window.AppStore.getConfig();
    const table = cfg.supabaseTable || 'dashboard_state';
    const rowId = cfg.supabaseRowId || 'main';
    const targets = window.AppStore.loadJson(window.AppStore.KEYS.TARGETS, {});
    const payload = {
      id: rowId,
      data: window.AppStore.state.data,
      targets,
      updated_at: new Date().toISOString(),
      updated_by: null,
      client_id: window.AppStore.getClientId()
    };

    const { error } = await client.from(table).upsert(payload, { onConflict: 'id' });
    saving = false;

    if (error) {
      setStatus('Đồng bộ thất bại • kiểm tra RLS/Key', 'bad');
      console.error('Supabase write error:', error);
      if (typeof window.showToast === 'function') {
        window.showToast('Không lưu được lên Supabase: ' + error.message, 'error');
      }
      return;
    }

    setStatus('Đã lưu đồng bộ Supabase', 'good');
    if (pending) queueSave();
  }

  function queueSave() {
    if (!client || !remoteReady) return;
    pending = true;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 800);
  }

  function subscribe() {
    if (!client) return;
    const cfg = window.AppStore.getConfig();
    const table = cfg.supabaseTable || 'dashboard_state';
    const rowId = cfg.supabaseRowId || 'main';
    const myId = window.AppStore.getClientId();

    if (channel) client.removeChannel(channel);
    channel = client
      .channel(`store-sync-${rowId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table, filter: `id=eq.${rowId}` },
        (payload) => {
          const row = payload.new;
          if (!row || row.client_id === myId || pending || saving) return;
          applyRemoteRow(row);
        }
      )
      .subscribe();
  }

  async function reconnect() {
    remoteReady = false;
    if (channel && client) {
      client.removeChannel(channel);
      channel = null;
    }
    client = null;

    if (!isConfigured()) {
      setStatus('Chế độ cục bộ (LocalStorage)', 'neutral');
      return;
    }
    if (!window.supabase || !window.supabase.createClient) {
      setStatus('Không tải được SDK Supabase', 'bad');
      return;
    }

    const cfg = window.AppStore.getConfig();
    try {
      client = window.supabase.createClient(cfg.supabaseUrl.trim(), cfg.supabaseAnonKey.trim(), {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
      });
      await loadSharedState();
      subscribe();
    } catch (err) {
      setStatus('Cấu hình Supabase không hợp lệ', 'bad');
      console.error('Supabase init error:', err);
    }
  }

  window.StoreSync = {
    reconnect,
    queueSave,
    isConfigured,
    isReady: () => remoteReady
  };
})();
