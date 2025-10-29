<template>
  <div class="voucher-container">
    <div class="header-actions">
      <h1 class="page-title">🎟️ Quản lý Voucher</h1>
      <button class="btn btn-primary" @click="openAddModal">
        <span class="icon">＋</span> Thêm Voucher mới
      </button>
    </div>

    <div class="toolbar">
      <div class="form-group">
        <label for="statusFilter">Lọc theo trạng thái:</label>
        <select id="statusFilter" v-model="statusFilter" class="form-control">
          <option value="all">Tất cả</option>
          <option :value="1">Hoạt động</option>
          <option :value="0">Không hoạt động</option>
        </select>
      </div>
      <div class="voucher-count">
        <p>Hiển thị: <strong>{{ filteredVouchers.length }}</strong> / {{ vouchers.length }} vouchers</p>
      </div>
    </div>


    <div v-if="isLoading" class="state loading">
      <div class="spinner"></div>
      <p>Đang tải dữ liệu...</p>
    </div>

    <div v-else-if="error" class="state error">
      <p>❌ Đã xảy ra lỗi khi tải dữ liệu:</p>
      <pre>{{ error.message }}</pre>
    </div>

    <div v-else>
      <div v-if="filteredVouchers.length === 0" class="state empty">
        <p>📭 Không tìm thấy voucher nào khớp với bộ lọc.</p>
      </div>

      <div v-else class="table-wrapper">
        <table class="voucher-table">
          <thead>
            <tr>
              <th class="col-id">ID</th>
              <th class="col-code">Mã Voucher</th>
              <th class="col-name">Tên Voucher</th>
              <th class="col-number">Số lần SD</th>
              <th class="col-number">SL Tối Đa</th>
              <th class="col-number">SL Đã Nhận</th>
              <th class="col-desc">Mô tả</th>
              <th class="col-value">Giá trị giảm</th>
              <th class="col-money">Điều kiện TT</th>
              <th class="col-money">Giảm tối đa</th>
              <th class="col-date">Ngày bắt đầu</th>
              <th class="col-date">Ngày kết thúc</th>
              <th class="col-status">Trạng thái</th>
              <th class="col-actions">Hành động</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="voucher in filteredVouchers" :key="voucher.id">
              <td class="col-id">{{ voucher.id }}</td>
              <td class="col-code">
                <span class="code" :title="voucher.codeVoucher">
                  {{ voucher.codeVoucher }}
                </span>
              </td>
              <td class="col-name" :title="voucher.tenVoucher">
                {{ voucher.tenVoucher }}
              </td>
              <td class="col-number">{{ voucher.soLanSuDung }}</td>
              <td class="col-number">
                <span class="badge badge-limit">
                  {{ formatSoLuongToiDa(voucher.soLuongToiDa) }}
                </span>
              </td>
              <td class="col-number">
                <span :class="['badge', getQuantityClass(voucher)]">
                  {{ voucher.soLuongDaNhan || 0 }}
                </span>
              </td>
              <td class="col-desc" :title="voucher.moTa">
                {{ voucher.moTa }}
              </td>
              <td class="col-value">
                <span class="highlight">{{ formatGiaTriGiam(voucher) }}</span>
              </td>
              <td class="col-money">{{ formatTien(voucher.dieuKienGiam) }}</td>
              <td class="col-money">{{ formatTien(voucher.giamToiDa) }}</td>
              <td class="col-date">
                <div class="date-info">
                  <span class="date-time">{{ formatTime(voucher.ngayBatDau) }}</span>
                  <span class="date-day">{{ formatDate(voucher.ngayBatDau) }}</span>
                </div>
              </td>
              <td class="col-date">
                <div class="date-info">
                  <span class="date-time">{{ formatTime(voucher.ngayKetThuc) }}</span>
                  <span class="date-day">{{ formatDate(voucher.ngayKetThuc) }}</span>
                </div>
              </td>
              <td class="col-status">
                <span
                  :class="[
                    'status',
                    voucher.trangThai === 1 ? 'active' : 'inactive',
                  ]"
                >
                  {{ formatTrangThai(voucher.trangThai) }}
                </span>
              </td>
              <td class="col-actions">
                <div class="action-buttons">
                  <button class="btn-icon btn-edit" title="Sửa" @click="openEditModal(voucher)">
                    ✏️
                  </button>
                  <button class="btn-icon btn-delete" title="Xóa" @click="handleDelete(voucher)">
                    🗑️
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="isModalOpen" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content">
        <form @submit.prevent="handleSave">
          <div class="modal-header">
            <h2 class="modal-title">
              {{ isEditMode ? "✏️ Chỉnh sửa Voucher" : "✨ Thêm Voucher mới" }}
            </h2>
            <button type="button" class="btn-close" @click="closeModal">
              &times;
            </button>
          </div>

          <div class="modal-body">
            <div class="form-grid">
              <div class="form-column">
                <div class="form-group">
                  <label for="codeVoucher">Mã Voucher</label>
                  <input
                    id="codeVoucher"
                    v-model="currentVoucher.codeVoucher"
                    type="text"
                    class="form-control"
                    required
                  />
                </div>

                <div class="form-group">
                  <label for="tenVoucher">Tên Voucher</label>
                  <input
                    id="tenVoucher"
                    v-model="currentVoucher.tenVoucher"
                    type="text"
                    class="form-control"
                    required
                  />
                </div>

                <div class="form-group">
                  <label for="moTa">Mô tả</label>
                  <textarea
                    id="moTa"
                    v-model="currentVoucher.moTa"
                    class="form-control"
                    rows="3"
                  ></textarea>
                </div>

                <div class="form-group">
                  <label for="loaiGiam">Loại giảm</label>
                  <select
                    id="loaiGiam"
                    v-model="currentVoucher.loaiGiam"
                    class="form-control"
                  >
                    <option :value="1">Giảm theo Phần trăm (%)</option>
                    <option :value="0">Giảm theo Số tiền (VND)</option>
                  </select>
                </div>

                <div class="form-group">
                  <label for="giaTriGiam">
                    Giá trị giảm
                    <span v-if="currentVoucher.loaiGiam == 1">(%)</span>
                    <span v-else>(VND)</span>
                  </label>
                  <input
                    id="giaTriGiam"
                    v-model="currentVoucher.giaTriGiam"
                    type="number"
                    class="form-control"
                    required
                    :min="giaTriGiamMin"
                    :max="giaTriGiamMax"
                    step="any"
                  />
                </div>

                 <div v-if="currentVoucher.loaiGiam == 1" class="form-group">
                  <label for="giamToiDa">Giảm tối đa (VND)</label>
                  <input
                    id="giamToiDa"
                    v-model="currentVoucher.giamToiDa"
                    type="number"
                    class="form-control"
                    min="0"
                    max="9999999999"
                    placeholder="Bỏ trống nếu không giới hạn"
                  />
                </div>
              </div>

              <div class="form-column">
                <div class="form-group">
                  <label for="dieuKienGiam">Điều kiện tối thiểu (VND)</label>
                  <input
                    id="dieuKienGiam"
                    v-model="currentVoucher.dieuKienGiam"
                    type="number"
                    class="form-control"
                    min="0"
                    max="9999999999"
                    required
                    :disabled="currentVoucher.loaiGiam == 0"
                    title="Trường này tự động bằng Giá trị giảm nếu là loại giảm tiền"
                  />
                </div>

                 <div class="form-group">
                  <label for="soLanSuDung">Số lần sử dụng / 1 user</label>
                  <input
                    id="soLanSuDung"
                    v-model="currentVoucher.soLanSuDung"
                    type="number"
                    class="form-control"
                    min="1"
                    required
                  />
                </div>

                <div class="form-group">
                  <label for="soLuongToiDa">Số lượng tối đa</label>
                  <input
                    id="soLuongToiDa"
                    v-model="currentVoucher.soLuongToiDa"
                    type="number"
                    class="form-control"
                    min="1"
                    placeholder="Bỏ trống nếu không giới hạn"
                  />
                </div>
               
                <div class="form-group">
                  <label for="ngayBatDau">Ngày bắt đầu</label>
                  <input
                    id="ngayBatDau"
                    v-model="currentVoucher.ngayBatDau"
                    type="date"
                    class="form-control"
                    required
                  />
                </div>

                <div class="form-group">
                  <label for="ngayKetThuc">Ngày kết thúc</label>
                  <input
                    id="ngayKetThuc"
                    v-model="currentVoucher.ngayKetThuc"
                    type="date"
                    class="form-control"
                    required
                  />
                </div>

                </div>
            </div>
          </div>

          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-secondary"
              @click="closeModal"
              :disabled="isSaving"
            >
              Hủy
            </button>
            <button type="submit" class="btn btn-primary" :disabled="isSaving">
              <span v-if="isSaving" class="spinner-small"></span>
              {{ isSaving ? "Đang lưu..." : "Lưu lại" }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from "vue";
import {
  fetchAllVouchers,
  createVoucher,
  updateVoucher,
  deleteVoucher,
} from "@/service/api";

// --- STATE CÓ SẴN ---
const vouchers = ref([]); // Danh sách gốc từ API
const isLoading = ref(true);
const error = ref(null);

// --- STATE MỚI CHO MODAL & CRUD ---
const isModalOpen = ref(false);
const isEditMode = ref(false);
const isSaving = ref(false);

// --- STATE MỚI CHO BỘ LỌC ---
const statusFilter = ref('all'); // 'all', 1, 0

// Hàm tạo voucher mặc định cho form "Thêm mới"
const defaultVoucher = () => ({
  id: null,
  codeVoucher: "",
  tenVoucher: "",
  soLanSuDung: 1,
  moTa: "",
  loaiGiam: 1, // Mặc định là %
  giaTriGiam: 10, // Mặc định 10%
  dieuKienGiam: 0,
  giamToiDa: 0,
  soLuongToiDa: null,
  soLuongDaNhan: 0,
  ngayBatDau: new Date().toISOString().split("T")[0], // Mặc định hôm nay
  ngayKetThuc: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0], // Mặc định 7 ngày sau
  // trangThai: 1, // ĐÃ XÓA - Sẽ để CSDL tự gán DEFAULT 1
});

const currentVoucher = ref(defaultVoucher());

// --- LOGIC TẢI DỮ LIỆU (CÓ SẴN) ---
const loadVouchers = async () => {
  try {
    isLoading.value = true;
    error.value = null;
    vouchers.value = await fetchAllVouchers(); // Tải vào danh sách gốc
  } catch (err) {
    error.value = err;
  } finally {
    isLoading.value = false;
  }
};

onMounted(loadVouchers);

// --- CÁC HÀM HELPER FORMAT (CÓ SẴN) ---
const formatTime = (dateString) => {
  if (!dateString) return "";
  const d = new Date(dateString);
  return `${d.getHours().toString().padStart(2, "0")}:${d
    .getMinutes()
    .toString()
    .padStart(2, "0")}`;
};

const formatDate = (dateString) => {
  if (!dateString) return "";
  const d = new Date(dateString);
  return `${d.getDate().toString().padStart(2, "0")}/${(d.getMonth() + 1)
    .toString()
    .padStart(2, "0")}/${d.getFullYear()}`;
};

const formatTien = (v) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(v || 0);

const formatGiaTriGiam = (v) =>
  v.loaiGiam === 1 ? `${v.giaTriGiam * 100}%` : formatTien(v.giaTriGiam);

const formatSoLuongToiDa = (v) => (v ? v : "∞");

const formatTrangThai = (st) =>
  st === 1 ? "Hoạt động" : st === 0 ? "Không hoạt động" : "Khác";

const getQuantityClass = (voucher) => {
  if (!voucher.soLuongToiDa || voucher.soLuongToiDa === 0) return "badge-normal";
  const ratio = (voucher.soLuongDaNhan || 0) / voucher.soLuongToiDa;
  if (ratio >= 1) return "badge-full";
  if (ratio >= 0.8) return "badge-warning";
  return "badge-normal";
};

// --- HÀM HELPER (CÓ SẴN) ---
const formatDateForInput = (dateString) => {
  if (!dateString) return new Date().toISOString().split("T")[0];
  try {
    const dateOnly = dateString.substring(0, 10);
    return new Date(dateOnly).toISOString().split("T")[0];
  } catch (e) {
    return new Date().toISOString().split("T")[0];
  }
};

// =======================================================
// ===== BỔ SUNG: LOGIC BỘ LỌC VÀ BỘ ĐẾM =====
// =======================================================
const filteredVouchers = computed(() => {
  if (statusFilter.value === 'all') {
    return vouchers.value; // Trả về danh sách gốc
  }
  // Chuyển đổi statusFilter.value sang số để so sánh
  const status = parseInt(statusFilter.value, 10);
  return vouchers.value.filter(v => v.trangThai === status);
});


// =======================================================
// ===== LOGIC VALIDATION VÀ AUTO-FILL =====
// =======================================================
const giaTriGiamMin = computed(() => {
  return currentVoucher.value.loaiGiam == 1 ? 1 : 0;
});

const giaTriGiamMax = computed(() => {
  if (currentVoucher.value.loaiGiam == 1) { // Loại %
    return 100; // Max 100%
  } else { // Loại tiền (loaiGiam == 0)
    return 99999999; // Giới hạn 8 chữ số (cho DECIMAL(10,2))
  }
});

watch(
  () => [currentVoucher.value.giaTriGiam, currentVoucher.value.loaiGiam],
  ([newGiaTri, newLoaiGiam]) => {
    const numericValue = parseFloat(newGiaTri) || 0;
    
    if (newLoaiGiam == 0) { // Giảm theo tiền
      currentVoucher.value.dieuKienGiam = numericValue;
    }
  },
  { immediate: true }
);


// --- LOGIC MODAL & CRUD ---

const openAddModal = () => {
  currentVoucher.value = defaultVoucher();
  isEditMode.value = false;
  isModalOpen.value = true;
};

const openEditModal = (voucher) => {
  const voucherCopy = { ...voucher };

  if (voucherCopy.loaiGiam === 1) {
    voucherCopy.giaTriGiam = voucherCopy.giaTriGiam * 100;
  }
  
  currentVoucher.value = {
    ...voucherCopy,
    ngayBatDau: formatDateForInput(voucher.ngayBatDau),
    ngayKetThuc: formatDateForInput(voucher.ngayKetThuc),
  };
  
  isEditMode.value = true;
  isModalOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
};

// ===== THAY ĐỔI: LOGIC TRONG handleSave =====
const handleSave = async () => {
  isSaving.value = true;
  const mainError = ref(null); 
  
  try {
    let giaTriGiamPayload = parseFloat(currentVoucher.value.giaTriGiam);
    
    if (parseInt(currentVoucher.value.loaiGiam, 10) === 1) {
      if (giaTriGiamPayload < 1 || giaTriGiamPayload > 100) {
        alert("Giá trị giảm (%) phải nằm trong khoảng từ 1 đến 100.");
        isSaving.value = false;
        return;
      }
      giaTriGiamPayload = giaTriGiamPayload / 100;
    } else {
      if (giaTriGiamPayload < 0) {
         alert("Giá trị giảm (VND) không được âm.");
         isSaving.value = false;
         return;
      }
      if (giaTriGiamPayload > 99999999) {
         alert("Giá trị giảm (VND) quá lớn, tối đa là 99,999,999.");
         isSaving.value = false;
         return;
      }
    }
    
    const payload = {
      ...currentVoucher.value,
      loaiGiam: parseInt(currentVoucher.value.loaiGiam, 10),
      // --- ĐÃ XÓA TRƯỜNG TRẠNG THÁI ---
      // trangThai: parseInt(currentVoucher.value.trangThai, 10),
      giaTriGiam: giaTriGiamPayload,
      soLanSuDung: parseInt(currentVoucher.value.soLanSuDung, 10),
      dieuKienGiam: parseFloat(currentVoucher.value.dieuKienGiam) || 0,
      giamToiDa: parseFloat(currentVoucher.value.giamToiDa) || 0,
      soLuongToiDa: currentVoucher.value.soLuongToiDa
        ? parseInt(currentVoucher.value.soLuongToiDa, 10)
        : null,
        
      ngayBatDau: `${currentVoucher.value.ngayBatDau}T00:00:00`,
      ngayKetThuc: `${currentVoucher.value.ngayKetThuc}T23:59:59`,
    };
    
    // Khi thêm mới, trường trangThai sẽ là undefined (do đã xóa khỏi default)
    // -> backend sẽ không nhận được và CSDL sẽ dùng DEFAULT 1.
    // Khi sửa, trường trangThai (ví dụ = 0) vẫn có trong ...currentVoucher.value
    // -> backend sẽ nhận được và cập nhật (giữ nguyên).
    // => Logic này ĐÚNG.

    if (payload.loaiGiam === 0) {
      payload.giamToiDa = null;
    }

    if (isEditMode.value) {
      await updateVoucher(payload.id, payload);
      alert("Cập nhật voucher thành công! Trang sẽ được tải lại.");
    } else {
      await createVoucher(payload);
      alert("Thêm voucher thành công! Trang sẽ được tải lại.");
    }

    closeModal();
    window.location.reload(); 

  } catch (err) {
    console.error("Lỗi khi lưu voucher:", err);
    mainError.value = err; 
    alert(
      `Đã xảy ra lỗi khi lưu: ${
        err.response?.data?.message || err.message
      }`
    );
  } finally {
    isSaving.value = false;
  }
};

// Logic xử lý xóa (giữ nguyên logic reload)
const handleDelete = async (voucher) => {
  if (
    !window.confirm(
      `Bạn có chắc muốn xóa voucher "${voucher.codeVoucher}" (ID: ${voucher.id})?\nThao tác này không thể hoàn tác.`
    )
  ) {
    return;
  }

  try {
    await deleteVoucher(voucher.id);
    alert("Xóa voucher thành công! Trang sẽ được tải lại.");
    window.location.reload(); 

  } catch (err)
 {
    console.error("Lỗi khi xóa voucher:", err);
    alert(
      `Đã xảy ra lỗi khi xóa: ${err.response?.data?.message || err.message}`
    );
  }
};
</script>

<style scoped>
/* Import font */
@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap");

/* Tổng thể */
.voucher-container {
  max-width: 100%;
  margin: 20px auto;
  padding: 20px;
  font-family: "Inter", sans-serif;
  color: #1f2937;
  box-sizing: border-box;
}

/* Header và Nút Thêm */
.header-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px; /* Giảm margin 1 chút */
  flex-wrap: wrap;
  gap: 15px;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.5px;
  margin: 0;
}

/* Nút Bấm */
.btn {
  padding: 10px 18px;
  border: none;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}
.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.btn .icon {
  font-size: 1.1rem;
}
.btn-primary {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  box-shadow: 0 4px 10px rgba(59, 130, 246, 0.3);
}
.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 14px rgba(59, 130, 246, 0.4);
}
.btn-secondary {
  background-color: #e5e7eb;
  color: #374151;
}
.btn-secondary:hover:not(:disabled) {
  background-color: #d1d5db;
}

.btn-icon {
  background: none;
  border: none;
  padding: 5px;
  font-size: 1.1rem;
  cursor: pointer;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}
.btn-edit {
  color: #2563eb;
}
.btn-edit:hover {
  background-color: #dbeafe;
}
.btn-delete {
  color: #dc2626;
}
.btn-delete:hover {
  background-color: #fee2e2;
}

/* =========================================== */
/* ===== STYLE MỚI: Toolbar Lọc & Đếm ===== */
/* =========================================== */
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 20px;
  padding: 15px;
  background: #f9fafb;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  flex-wrap: wrap;
  gap: 20px;
}

.toolbar .form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 0; 
}

.toolbar .form-group label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #374151;
}

.toolbar .form-control {
  width: 200px;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.9rem;
  font-family: 'Inter', sans-serif;
  transition: border-color 0.2s, box-shadow 0.2s;
  box-sizing: border-box; 
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  background-size: 1.25em 1.25em;
  padding-right: 2.5rem;
  cursor: pointer;
}
.toolbar .form-control:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
}

.voucher-count {
  color: #374151;
  font-size: 0.95rem;
}
.voucher-count p {
  margin: 0;
}
.voucher-count strong {
  font-weight: 700;
  font-size: 1.1rem;
  color: #1e40af;
}

/* Trạng thái hiển thị */
.state {
  text-align: center;
  padding: 60px 40px;
  font-size: 1.1rem;
  border-radius: 16px;
  background: #ffffff;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}
.state.loading p { color: #3b82f6; font-weight: 500; }
.state.error { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; }
.state.empty { color: #6b7280; font-weight: 500; }
.spinner { width: 50px; height: 50px; border: 4px solid #e5e7eb; border-top-color: #3b82f6; border-radius: 50%; animation: spin 0.8s linear infinite; margin: 0 auto 20px; }
@keyframes spin { to { transform: rotate(360deg); } }

/* Bảng voucher */
.table-wrapper {
  overflow-x: auto;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  border: 1px solid #e5e7eb;
}
.voucher-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8rem;
  table-layout: auto;
}

/* Định nghĩa độ rộng cột */
.col-id { width: 50px; min-width: 50px; }
.col-code { width: 110px; min-width: 110px; }
.col-name { width: 150px; min-width: 150px; }
.col-number { width: 80px; min-width: 80px; text-align: center; }
.col-desc { width: 180px; min-width: 180px; }
.col-value { width: 100px; min-width: 100px; }
.col-money { width: 110px; min-width: 110px; }
.col-date { width: 110px; min-width: 110px; }
.col-status { width: 100px; min-width: 100px; text-align: center; }
.col-actions {
  width: 100px;
  min-width: 100px;
  text-align: center;
  position: sticky;
  right: 0;
  background: linear-gradient(to right, transparent, #ffffff 10px);
}
.action-buttons {
  display: flex;
  justify-content: center;
  gap: 8px;
}
.voucher-table th.col-actions {
  background: linear-gradient(to right, transparent, #f3f4f6 10px);
  z-index: 11;
}

/* Header */
.voucher-table th {
  background: linear-gradient(to bottom, #f9fafb, #f3f4f6);
  font-weight: 600;
  padding: 10px 8px;
  text-align: left;
  border-bottom: 2px solid #d1d5db;
  white-space: nowrap;
  position: sticky;
  top: 0;
  z-index: 10;
  color: #374151;
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

/* Dòng dữ liệu */
.voucher-table td {
  padding: 10px 8px;
  border-bottom: 1px solid #f3f4f6;
  vertical-align: middle;
  transition: all 0.2s ease;
  word-wrap: break-word;
  overflow-wrap: break-word;
  font-size: 0.8rem;
}
.voucher-table tbody tr {
  transition: all 0.2s ease;
  background: #ffffff;
}
.voucher-table tbody tr:nth-child(even) {
  background: #f9fafb;
}
.voucher-table tbody tr:hover {
  background: #eff6ff !important;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}
.voucher-table td.col-actions {
  background: linear-gradient(to right, transparent, #ffffff 10px);
}
.voucher-table tr:nth-child(even) td.col-actions {
  background: linear-gradient(to right, transparent, #f9fafb 10px);
}
.voucher-table tr:hover td.col-actions {
  background: linear-gradient(to right, transparent, #eff6ff 10px) !important;
}

.code { background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%); color: #1e40af; padding: 4px 8px; border-radius: 6px; font-weight: 600; display: inline-block; font-family: 'Courier New', monospace; letter-spacing: 0.3px; font-size: 0.75rem; border: 1px solid #93c5fd; cursor: help; transition: all 0.2s ease; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.code:hover { transform: scale(1.05); box-shadow: 0 2px 6px rgba(59, 130, 246, 0.3); }
.col-desc { color: #6b7280; font-size: 0.75rem; line-height: 1.3; cursor: help; word-break: break-word; white-space: normal; }
.badge { display: inline-block; padding: 3px 8px; border-radius: 10px; font-weight: 600; font-size: 0.7rem; white-space: nowrap; transition: all 0.2s ease; }
.badge-limit { background: #f3f4f6; color: #6b7280; border: 1px solid #e5e7eb; }
.badge-normal { background: #d1fae5; color: #065f46; border: 1px solid #6ee7b7; }
.badge-warning { background: #fed7aa; color: #92400e; border: 1px solid #fdba74; font-weight: 700; }
.badge-full { background: #fecaca; color: #991b1b; border: 1px solid #f87171; font-weight: 700; }
.highlight { color: #dc2626; font-weight: 700; font-size: 0.85rem; }
.date-info { display: flex; flex-direction: column; gap: 1px; }
.date-time { font-weight: 600; color: #374151; font-size: 0.75rem; }
.date-day { font-size: 0.7rem; color: #9ca3af; }
.status { display: inline-block; padding: 4px 10px; border-radius: 16px; font-weight: 600; font-size: 0.7rem; white-space: nowrap; transition: all 0.2s ease; }
.status.active { background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%); color: #065f46; border: 1px solid #6ee7b7; }
.status.inactive { background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%); color: #991b1b; border: 1px solid #f87171; }
.status:hover { transform: scale(1.05); }


/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(5px);
  padding: 20px;
  box-sizing: border-box;
}

.modal-content {
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 800px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: modal-fade-in 0.3s cubic-bezier(0.165, 0.84, 0.44, 1);
}

@keyframes modal-fade-in {
  from {
    opacity: 0;
    transform: scale(0.9) translateY(20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 25px;
  border-bottom: 1px solid #e5e7eb;
}

.modal-title {
  font-size: 1.3rem;
  font-weight: 700;
  color: #111827;
  margin: 0;
}

.btn-close {
  background: none;
  border: none;
  font-size: 1.8rem;
  color: #9ca3af;
  cursor: pointer;
  line-height: 1;
  padding: 0;
  transition: color 0.2s;
}
.btn-close:hover {
  color: #1f2937;
}

.modal-body {
  padding: 25px;
  overflow-y: auto;
  flex-grow: 1;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 18px 25px;
  background-color: #f9fafb;
  border-top: 1px solid #e5e7eb;
}

/* Form */
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}
.form-column {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.modal-body .form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.modal-body .form-group label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #374151;
}
.modal-body .form-control {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.9rem;
  font-family: 'Inter', sans-serif;
  color: #1f2937;
  transition: border-color 0.2s, box-shadow 0.2s;
  box-sizing: border-box; 
}
.modal-body .form-control:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
}
.modal-body .form-control:disabled {
  background-color: #f3f4f6;
  color: #6b7280;
  cursor: not-allowed;
}

textarea.form-control {
  resize: vertical;
  min-height: 80px;
}
select.form-control {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  background-size: 1.25em 1.25em;
  padding-right: 2.5rem;
  cursor: pointer;
}

/* Spinner nhỏ cho nút Save */
.spinner-small {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
  display: inline-block;
  vertical-align: middle;
}

/* Responsive */
@media (max-width: 1400px) {
  .voucher-container {
    max-width: 100%;
    padding: 15px;
  }
  .page-title {
    font-size: 1.6rem;
  }
}
@media (max-width: 768px) {
  .header-actions {
    flex-direction: column;
    align-items: stretch;
  }
  .page-title {
    text-align: center;
  }
  /* Bổ sung cho toolbar */
  .toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: 15px;
  }
  .toolbar .form-control {
    width: 100%; /* Full width on mobile */
  }
  .voucher-count {
    text-align: center;
  }
  /* Bổ sung cho modal */
  .form-grid {
    grid-template-columns: 1fr;
  }
  .modal-content {
    max-width: 95vw;
  }
}

/* Scrollbar styling */
.table-wrapper::-webkit-scrollbar { height: 10px; }
.table-wrapper::-webkit-scrollbar-track { background: #f3f4f6; border-radius: 10px; }
.table-wrapper::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 10px; transition: background 0.2s; }
.table-wrapper::-webkit-scrollbar-thumb:hover { background: #9ca3af; }
</style>