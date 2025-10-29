<template>
  <div class="container-fluid py-4 px-md-4 bg-light-subtle imei-management-page">
    <div class="card shadow-sm border-0 mb-4 page-header-card">
        <div class="card-body d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div class="d-flex align-items-center">
                <div class="icon-container bg-info-subtle text-info me-3">
                    <i class="bi bi-headphones fs-2"></i>
                </div>
                <div>
                    <h2 class="mb-0 h4">Quản lý IMEI/Serial Phụ Kiện</h2>
                    <p class="mb-0 text-muted small">Nhập và theo dõi số serial/IMEI cho từng biến thể sản phẩm.</p>
                </div>
            </div>
            <button class="btn btn-primary d-flex align-items-center px-3 py-2" @click="openModal()">
                <i class="bi bi-plus-circle-fill me-2"></i>Nhập IMEI Phụ Kiện
            </button>
        </div>
    </div>

    <div class="bg-body p-3 rounded-3 mb-4 shadow-sm">
        <div class="row g-3 align-items-end">
            <div class="col">
                <label for="searchInput" class="form-label fw-semibold text-muted small">Tìm kiếm thông tin</label>
                <div class="input-group">
                    <span class="input-group-text bg-light border-end-0"><i class="bi bi-search"></i></span>
                    <input v-model="searchQuery" id="searchInput" type="text" class="form-control border-start-0" placeholder="Tên phụ kiện, SKU, hoặc IMEI..." />
                    <button v-if="searchQuery" class="btn btn-outline-secondary border-start-0" @click="searchQuery = ''"><i class="bi bi-x-lg"></i></button>
                </div>
            </div>
        </div>
    </div>

    <div v-if="Object.keys(filteredData).length > 0">
        <div v-for="(accessory, groupKey) in paginatedData" :key="groupKey" class="card shadow-sm mb-3 border-0 product-card">
            <div class="card-header bg-body p-3" @click="toggleExpansion(groupKey)" role="button">
                <div class="d-flex justify-content-between align-items-center gap-3">
                    <div class="flex-grow-1">
                        <h4 class="mb-1 accessory-title"><i class="bi bi-box-seam me-2 align-middle"></i>{{ accessory.tenPhuKien }}</h4>
                        <div v-if="!isExpanded(groupKey)" class="d-flex flex-wrap gap-1 mt-2">
                             <span v-for="sku in Object.keys(accessory.variants).slice(0, 3)" :key="sku" class="badge sku-badge">
                                 {{ sku }}
                             </span>
                             <span v-if="Object.keys(accessory.variants).length > 3" class="badge sku-badge">...</span>
                        </div>
                    </div>
                    <div class="d-flex align-items-center gap-3">
                        <div class="text-end">
                            <span class="fw-bold fs-5">{{ accessory.totalImeiCount }}</span>
                            <span class="text-muted">/ {{ accessory.totalSoLuong }}</span>
                            <span class="text-muted small d-block">Đã nhập IMEI</span>
                            <div class="progress mt-1" style="height: 6px; width: 120px;">
                                <div class="progress-bar bg-info" role="progressbar" :style="{ width: (accessory.totalSoLuong > 0 ? (accessory.totalImeiCount / accessory.totalSoLuong * 100) : 0) + '%' }"></div>
                            </div>
                        </div>
                        <i class="bi fs-4 transition-transform text-secondary" :class="isExpanded(groupKey) ? 'bi-chevron-up' : 'bi-chevron-down'"></i>
                    </div>
                </div>
            </div>
            <div class="accordion-collapse collapse" :class="{ show: isExpanded(groupKey) }">
                <div class="card-body p-0">
                    <div v-for="(variant, maSKUPhuKien) in accessory.variants" :key="maSKUPhuKien" class="variant-section">
                        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 p-3 bg-light-subtle variant-header">
                            <div class="sku-display">
                                <span class="sku-label">SKU</span>
                                <span class="sku-value">{{ maSKUPhuKien }}</span>
                            </div>
                            <div class="d-flex align-items-center gap-3">
                                <div style="width: 180px;">
                                    <select v-model="variantStatusFilters[maSKUPhuKien]" class="form-select form-select-sm">
                                        <option value="">Tất cả trạng thái</option>
                                        <option value="1">Còn trong kho</option>
                                        <option value="0">Đã bán</option>
                                    </select>
                                </div>
                                <span class="badge text-bg-light border fw-medium">
                                    {{ getFilteredImeisForVariant(maSKUPhuKien, true) }} / {{ variant.soLuongBienThe }}
                                </span>
                            </div>
                        </div>
                        <div class="table-responsive">
                            <table class="table table-sm table-hover table-striped table-borderless mb-0 align-middle variant-table">
                                <thead>
                                    <tr>
                                        <th class="ps-3">IMEI / Serial</th>
                                        <th>Ngày nhập</th>
                                        <th class="text-center">Trạng thái</th>
                                        <th class="text-center pe-3">Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="imei in getFilteredImeisForVariant(maSKUPhuKien)" :key="imei.id">
                                        <td class="fw-bold ps-3 imei-cell">
                                            <span>{{ imei.imei }}</span>
                                            <button @click.stop="copyToClipboard(imei.imei, $event)" class="btn btn-sm btn-icon copy-btn" title="Sao chép IMEI">
                                                <i class="bi bi-clipboard"></i>
                                            </button>
                                        </td>
                                        <td>{{ formatDateTime(imei.ngayNhapKho) }}</td>
                                        <td class="text-center">
                                            <span :class="getStatusClass(imei.trangThai)" class="badge d-inline-flex align-items-center">
                                                <i class="bi me-1" :class="getStatusIcon(imei.trangThai)"></i>
                                                {{ getStatusText(imei.trangThai) }}
                                            </span>
                                        </td>
                                        <td class="text-center pe-3">
                                            <button class="btn btn-sm btn-icon" :class="{ 'disabled-button': imei.trangThai === 0 }" title="Sửa IMEI" @click="openModal(imei)">
                                                <i class="bi bi-pencil-square"></i>
                                            </button>
                                            <button class="btn btn-sm btn-icon text-danger" :class="{ 'disabled-button': imei.trangThai === 0 }" title="Xóa IMEI" @click="handleDelete(imei)">
                                                <i class="bi bi-trash"></i>
                                            </button>
                                        </td>
                                    </tr>
                                    <tr v-if="getFilteredImeisForVariant(maSKUPhuKien).length === 0">
                                        <td colspan="4" class="text-center text-muted fst-italic py-4">Không có IMEI nào phù hợp.</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <div v-else class="text-center p-5 bg-body rounded-3 shadow-sm">
        <i class="bi bi-inbox fs-1 text-muted"></i>
        <h4 class="mt-3">Không tìm thấy dữ liệu</h4>
        <p class="text-muted">Không có phụ kiện hoặc IMEI nào khớp với tìm kiếm của bạn.</p>
    </div>

    <div v-if="totalPages > 1" class="d-flex align-items-center justify-content-between mt-4">
        <div class="text-muted small">
            Hiển thị <b>{{ Object.keys(paginatedData).length }}</b> trên tổng số <b>{{ Object.keys(filteredData).length }}</b> phụ kiện
        </div>
        <nav>
            <ul class="pagination pagination-sm mb-0">
                <li class="page-item" :class="{ disabled: page === 1 }"><button class="page-link" @click="page--">&laquo;</button></li>
                <li v-for="p in displayedPages" :key="p" class="page-item" :class="{ active: page === p, disabled: p === '...' }">
                    <button class="page-link" @click="page = p" :disabled="p === '...'">{{ p }}</button>
                </li>
                <li class="page-item" :class="{ disabled: page === totalPages }"><button class="page-link" @click="page++">&raquo;</button></li>
            </ul>
        </nav>
    </div>

    <div class="modal fade" id="imeiAccessoryModal" tabindex="-1" ref="imeiModalRef">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content border-0 shadow-lg">
                <form @submit.prevent="handleSubmit">
                    <div class="modal-header border-0 pb-0">
                        <h5 class="modal-title fw-bold">{{ form.id ? 'Cập nhật IMEI Phụ Kiện' : 'Thêm mới IMEI Phụ Kiện' }}</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body p-4">
                        <div class="form-card mb-3">
                            <div class="d-flex align-items-center">
                                <div class="form-card-icon bg-primary-subtle text-primary">
                                    <i class="bi bi-upc-scan"></i>
                                </div>
                                <div class="w-100">
                                    <label class="form-label small text-muted mb-0">IMEI / Serial (*)</label>
                                    <input v-model.trim="form.imei" type="text" class="form-control-plaintext" required placeholder="Nhập IMEI...">
                                </div>
                            </div>
                        </div>
                        <div class="form-card mb-3">
                            <div class="d-flex align-items-center">
                                <div class="form-card-icon bg-info-subtle text-info">
                                    <i class="bi bi-tags-fill"></i>
                                </div>
                                <div class="w-100">
                                    <label class="form-label small text-muted mb-0">Biến thể phụ kiện (SKU) (*)</label>
                                    <v-select
                                        v-model="form.maSKUPhuKien"
                                        :options="variantOptions"
                                        :reduce="option => option.maSKUPhuKien"
                                        placeholder="Chọn SKU..."
                                        :disabled="!!form.id"
                                        class="v-select-modal"
                                    >
                                        <template #option="{ tenHienThi, maSKUPhuKien }">
                                            <div class="d-flex flex-column">
                                                <span class="v-select-option-title">{{ tenHienThi }}</span>
                                                <span class="v-select-option-sku">SKU: {{ maSKUPhuKien }}</span>
                                            </div>
                                        </template>
                                        <template #selected-option="{ tenHienThi, maSKUPhuKien }">
                                            <div class="d-flex flex-column" v-if="tenHienThi">
                                                <span class="v-select-option-title">{{ tenHienThi }}</span>
                                                <span class="v-select-option-sku">SKU: {{ maSKUPhuKien }}</span>
                                            </div>
                                            <span v-else>{{ maSKUPhuKien }}</span>
                                        </template>
                                    </v-select>
                                    <small v-if="form.id" class="form-text text-danger mt-1 d-block px-2">Không thể thay đổi SKU của IMEI đã tồn tại.</small>
                                </div>
                            </div>
                        </div>
                        <div class="form-card">
                            <div class="d-flex align-items-center">
                                <div class="form-card-icon bg-success-subtle text-success">
                                    <i class="bi bi-check-circle-fill"></i>
                                </div>
                                <div class="w-100">
                                    <label class="form-label small text-muted mb-0">Trạng thái</label>
                                    <select v-model.number="form.trangThai" class="form-select-plaintext">
                                        <option value="1">Còn trong kho</option>
                                        <option value="0">Đã bán</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer flex-nowrap border-0">
                        <button type="button" class="btn btn-lg btn-secondary w-100" data-bs-dismiss="modal">
                            <i class="bi bi-x-lg me-2"></i>Hủy
                        </button>
                        <button type="submit" class="btn btn-lg btn-primary w-100">
                            <i class="bi bi-save-fill me-2"></i>Lưu
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
    
    <div class="modal fade" id="confirmDeleteModal" tabindex="-1" ref="confirmDeleteModalRef">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header bg-danger text-white">
                    <h5 class="modal-title">Xác nhận Xóa</h5>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <p>Bạn có chắc chắn muốn xóa IMEI/Serial này không?</p>
                    <div v-if="itemToDelete" class="alert alert-danger">
                        <strong>IMEI:</strong> {{ itemToDelete.imei }} <br>
                        <strong>SKU:</strong> {{ itemToDelete.maSKUPhuKien }}
                    </div>
                    <p class="text-danger fw-bold">Hành động này không thể hoàn tác.</p>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Hủy</button>
                    <button type="button" class="btn btn-danger" @click="confirmDelete">Xác nhận Xóa</button>
                </div>
            </div>
        </div>
    </div>

    <div class="toast-container position-fixed top-0 end-0 p-3">
        <div ref="toastRef" class="toast" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="toast-header">
                <i :class="toast.icon" class="me-2"></i>
                <strong class="me-auto">{{ toast.title }}</strong>
                <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
            <div class="toast-body">
                {{ toast.message }}
            </div>
        </div>
    </div>
  </div>
</template>

<style>
/* Style cho vue-select */
@import "vue-select/dist/vue-select.css";

:root {
  --bs-light-subtle: #f8f9fa;
  --bs-tertiary-bg: #f1f3f5;
}

.imei-management-page {
    background-color: var(--bs-light-subtle);
}

/* Page Header */
.page-header-card {
  background: linear-gradient(90deg, var(--bs-body-bg) 0%, var(--bs-light-subtle) 100%);
}
.icon-container {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--bs-border-radius-lg);
}

/* Accessory Card */
.accessory-title {
  font-weight: 600;
  color: var(--bs-primary-emphasis);
}
.sku-badge {
  background-color: var(--bs-gray-200);
  color: var(--bs-gray-700);
  font-weight: 500;
}
.product-card {
  transition: transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out;
}
.product-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.1) !important;
}
.product-card .card-header {
  transition: background-color 0.2s ease-in-out;
}
.product-card .card-header:hover {
  background-color: var(--bs-tertiary-bg) !important;
}
.transition-transform {
  transition: transform 0.2s ease-in-out;
}

/* Variant Section Styling */
.variant-section {
    border-top: 1px solid var(--bs-border-color-translucent);
}
.variant-section:first-child {
    border-top: none;
}
.variant-header {
    border-bottom: 1px solid var(--bs-border-color-translucent);
}

/* === YÊU CẦU: CẢI TIẾN HIỂN THỊ SKU === */
.sku-display {
    display: inline-flex;
    align-items: center;
    background-color: var(--bs-body-bg);
    border: 1px solid var(--bs-border-color);
    border-radius: var(--bs-border-radius-pill);
    overflow: hidden;
    font-size: 0.9rem;
    box-shadow: 0 1px 2px rgba(0,0,0,0.05);
}
.sku-label {
    background-color: var(--bs-primary-bg-subtle);
    padding: 0.3rem 0.8rem;
    font-weight: 600;
    color: var(--bs-primary-emphasis);
    border-right: 1px solid var(--bs-border-color);
}
.sku-value {
    padding: 0.3rem 1rem;
    font-family: var(--bs-font-monospace);
    font-weight: 700;
    color: var(--bs-body-color);
}
/* === KẾT THÚC CẢI TIẾN SKU === */

.variant-table thead tr {
    border-bottom: 2px solid var(--bs-border-color-translucent);
}
.variant-table th {
    font-weight: 600;
    font-size: 0.8rem;
    text-transform: uppercase;
    color: var(--bs-secondary-color);
    padding-top: 1rem;
    padding-bottom: 1rem;
}
.variant-table tr {
  transition: background-color 0.2s ease;
}
.imei-cell {
  position: relative;
}
.imei-cell .copy-btn {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.2s ease, visibility 0.2s ease;
}
.variant-table tbody tr:hover .copy-btn {
  opacity: 1;
  visibility: visible;
}

.btn-icon {
  background: transparent;
  border: none;
  color: var(--bs-secondary-color);
  border-radius: var(--bs-border-radius-sm);
}
.btn-icon:hover {
  color: var(--bs-primary);
  background-color: var(--bs-primary-bg-subtle);
}
.btn-icon.text-danger:hover {
  color: var(--bs-danger-dark) !important;
  background-color: var(--bs-danger-bg-subtle);
}
.disabled-button {
  opacity: 0.5;
  cursor: not-allowed;
  pointer-events: auto !important;
}
.pagination .page-item .page-link:disabled {
    cursor: not-allowed;
}

/* V-Select Customization for Modal */
.v-select-modal .vs__dropdown-toggle {
  border: none;
  padding: 0;
  height: auto;
  min-height: 2.5rem;
  align-items: stretch;
}
.v-select-modal .vs__selected-options {
    padding: 0;
}
.v-select-modal .vs__search {
  padding-left: 0 !important;
  margin: 0;
  font-weight: 600;
}
.v-select-modal .vs__selected, .v-select-modal .vs__placeholder {
  font-weight: 600;
  margin: 0;
  padding: 0;
  display: flex;
  align-items: center;
}
.v-select-modal.vs--disabled .vs__dropdown-toggle {
    background-color: transparent;
}
.v-select-option-title {
    font-weight: 600;
    color: var(--bs-body-color);
}
.v-select-option-sku {
    font-size: 0.8em;
    color: var(--bs-secondary-color);
}
.vs__dropdown-menu .vs__dropdown-option--highlight .v-select-option-title,
.vs__dropdown-menu .vs__dropdown-option--highlight .v-select-option-sku {
    color: #fff;
}

/* Modal form styles */
.form-card {
  background-color: var(--bs-tertiary-bg);
  border: 1px solid var(--bs-border-color-translucent);
  border-radius: var(--bs-border-radius-lg);
  padding: 0.5rem;
  transition: box-shadow 0.2s ease, border-color 0.2s ease;
}
.form-card:focus-within {
  border-color: var(--bs-primary);
  box-shadow: 0 0 0 0.25rem rgba(var(--bs-primary-rgb), 0.25);
}
.form-card-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: var(--bs-border-radius);
  margin-right: 1rem;
  font-size: 1.25rem;
}
.form-control-plaintext, .form-select-plaintext {
  border: none !important;
  background: none !important;
  padding: 0;
  font-weight: 600;
  min-height: 2.5rem;
  display: flex;
  align-items: center;
  color: var(--bs-body-color);
}
.form-control-plaintext:focus, .form-select-plaintext:focus {
  box-shadow: none;
}
</style>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { Modal, Toast } from 'bootstrap';
import { fetchAllImeis, createImei, updateImei, deleteImei, fetchAllAccessoryVariants } from '@/service/api';
import VSelect from 'vue-select';

// State Management
const imeiList = ref([]);
const variantOptions = ref([]);
const searchQuery = ref('');
const page = ref(1);
const pageSize = ref(5);
const expandedItems = ref(new Set());
const initialFormState = { id: null, imei: '', maSKU: null, maSKUPhuKien: null, trangThai: 1 };
const form = ref({ ...initialFormState });
const variantStatusFilters = ref({});
const itemToDelete = ref(null);

// Bootstrap Instance Refs
const imeiModalRef = ref(null);
const confirmDeleteModalRef = ref(null);
const toastRef = ref(null);
let imeiModal = null;
let confirmDeleteModal = null;
let bsToast = null;

const toast = ref({
    title: '',
    message: '',
    icon: ''
});

// UI Interaction Functions
const toggleExpansion = (groupKey) => {
  if (expandedItems.value.has(groupKey)) {
    expandedItems.value.delete(groupKey);
  } else {
    expandedItems.value.add(groupKey);
  }
};
const isExpanded = (groupKey) => expandedItems.value.has(groupKey);

// Data Grouping & Filtering
const groupedData = computed(() => {
  const groups = {};
  for (const imei of imeiList.value) {
    if (!imei.maSKUPhuKien || !imei.tenPhuKien) continue;

    const groupKey = imei.tenPhuKien;
    if (!groups[groupKey]) {
      groups[groupKey] = {
        tenPhuKien: imei.tenPhuKien,
        variants: {},
        totalSoLuong: 0,
        totalImeiCount: 0,
      };
    }

    const accessoryGroup = groups[groupKey];
    if (!accessoryGroup.variants[imei.maSKUPhuKien]) {
      accessoryGroup.variants[imei.maSKUPhuKien] = {
        soLuongBienThe: imei.soLuongBienThe || 0,
        imeis: [],
      };
    }
    accessoryGroup.variants[imei.maSKUPhuKien].imeis.push(imei);
  }

  for(const key in groups) {
    const group = groups[key];
    group.totalImeiCount = Object.values(group.variants).reduce((sum, v) => sum + v.imeis.length, 0);
    group.totalSoLuong = Object.values(group.variants).reduce((sum, v) => sum + v.soLuongBienThe, 0);
  }
  return groups;
});

const filteredData = computed(() => {
  page.value = 1;
  const q = searchQuery.value.toLowerCase().trim();
  if (!q) return groupedData.value;

  const filteredGroups = {};
  for (const key in groupedData.value) {
    const accessory = groupedData.value[key];
    const nameMatches = accessory.tenPhuKien.toLowerCase().includes(q);
    const matchingVariants = {};
    for (const maSKUPhuKien in accessory.variants) {
      const variant = accessory.variants[maSKUPhuKien];
      const skuMatches = maSKUPhuKien.toLowerCase().includes(q);
      const imeiMatches = variant.imeis.some(imei => imei.imei.toLowerCase().includes(q));
      if (nameMatches || skuMatches || imeiMatches) {
        matchingVariants[maSKUPhuKien] = variant;
      }
    }
    if (Object.keys(matchingVariants).length > 0) {
      filteredGroups[key] = { ...accessory, variants: matchingVariants };
    }
  }
  return filteredGroups;
});

const getFilteredImeisForVariant = (maSKUPhuKien, returnCount = false) => {
  for (const groupKey in filteredData.value) {
    const group = filteredData.value[groupKey];
    if (group.variants[maSKUPhuKien]) {
      const variant = group.variants[maSKUPhuKien];
      const status = variantStatusFilters.value[maSKUPhuKien] || '';
      const result = status === ''
        ? variant.imeis
        : variant.imeis.filter(imei => imei.trangThai === Number(status));
      return returnCount ? result.length : result;
    }
  }
  return returnCount ? 0 : [];
};

// Pagination Logic
const totalPages = computed(() => Math.ceil(Object.keys(filteredData.value).length / pageSize.value));
const paginatedData = computed(() => {
  const keys = Object.keys(filteredData.value);
  const start = (page.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  const paginatedKeys = keys.slice(start, end);
  const result = {};
  for (const key of paginatedKeys) {
    result[key] = filteredData.value[key];
  }
  return result;
});

const displayedPages = computed(() => {
  const total = totalPages.value;
  if (total <= 1) return []; // Don't show pagination for a single page
  if(total <= 7) return Array.from({length: total}, (_, i) => i + 1);

  const current = page.value;
  const range = [1];
  if (current > 3) range.push('...');
  
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  for (let i = start; i <= end; i++) {
    range.push(i);
  }

  if (current < total - 2) range.push('...');
  range.push(total);
  
  return range;
});

// Data Fetching
const loadData = async () => {
  try {
    const [imeis, accessoryVariants] = await Promise.all([
      fetchAllImeis(),
      fetchAllAccessoryVariants()
    ]);
    imeiList.value = imeis;
    variantOptions.value = accessoryVariants;

    const initialFilters = {};
    imeis.forEach(imei => {
      if (imei.maSKUPhuKien && !initialFilters[imei.maSKUPhuKien]) {
        initialFilters[imei.maSKUPhuKien] = '';
      }
    });
    variantStatusFilters.value = initialFilters;
  } catch (error) {
    console.error("Lỗi tải dữ liệu phụ kiện:", error);
    showToast('Tải dữ liệu thất bại', 'error');
  }
};

// Modal and Form Handling
const openModal = (item = null) => {
  if (item && item.trangThai === 0) {
    showToast('Không thể sửa IMEI đã bán.', 'warning');
    return;
  }
  form.value = item ? { ...item } : { ...initialFormState };
  imeiModal.show();
};

const handleSubmit = async () => {
  if (!form.value.maSKUPhuKien) {
    showToast('Vui lòng chọn biến thể phụ kiện.', 'warning');
    return;
  }
  try {
    const payload = { ...form.value, maSKU: null };
    if (form.value.id) {
      await updateImei(form.value.id, payload);
      showToast('Cập nhật IMEI thành công!', 'success');
    } else {
      await createImei(payload);
      showToast('Thêm mới IMEI thành công!', 'success');
    }
    imeiModal.hide();
    await loadData();
  } catch (error) {
    console.error("Lỗi khi lưu IMEI phụ kiện:", error);
    const errorMessage = error.response?.data?.message || "Thao tác thất bại.";
    showToast(errorMessage, 'error');
  }
};

const handleDelete = (item) => {
  if (item.trangThai === 0) {
    showToast('Không thể xóa IMEI đã bán.', 'warning');
    return;
  }
  itemToDelete.value = item;
  confirmDeleteModal.show();
};

const confirmDelete = async () => {
    if (!itemToDelete.value) return;
    try {
        await deleteImei(itemToDelete.value.id);
        await loadData();
        showToast(`Đã xóa IMEI [${itemToDelete.value.imei}]`, 'success');
    } catch (error) {
        console.error("Lỗi khi xóa IMEI:", error);
        showToast('Không thể xóa IMEI. Vui lòng thử lại.', 'error');
    } finally {
        confirmDeleteModal.hide();
        itemToDelete.value = null;
    }
};

// Utility Functions
const showToast = (message, type = 'success') => {
    const toastClasses = {
        success: { title: 'Thành công', icon: 'bi bi-check-circle-fill text-success' },
        error: { title: 'Lỗi', icon: 'bi bi-exclamation-triangle-fill text-danger' },
        warning: { title: 'Cảnh báo', icon: 'bi bi-exclamation-triangle-fill text-warning' }
    };
    const config = toastClasses[type] || toastClasses.success;
    toast.value.title = config.title;
    toast.value.message = message;
    toast.value.icon = config.icon;
    bsToast.show();
};

const copyToClipboard = async (text, event) => {
    try {
        await navigator.clipboard.writeText(text);
        showToast(`Đã sao chép: ${text}`, 'success');
        
        const iconElement = event.currentTarget.querySelector('i');
        if (iconElement) {
            iconElement.classList.remove('bi-clipboard');
            iconElement.classList.add('bi-clipboard-check-fill', 'text-success');
            setTimeout(() => {
                iconElement.classList.remove('bi-clipboard-check-fill', 'text-success');
                iconElement.classList.add('bi-clipboard');
            }, 1500);
        }
    } catch (err) {
        console.error('Lỗi khi sao chép:', err);
        showToast('Sao chép thất bại.', 'error');
    }
};

const formatDateTime = (dateTimeString) => {
  if (!dateTimeString) return 'N/A';
  const options = { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' };
  return new Date(dateTimeString).toLocaleString('vi-VN', options);
};

const getStatusClass = (status) => status === 1 ? 'text-bg-success' : 'text-bg-secondary';
const getStatusText = (status) => status === 1 ? 'Trong kho' : 'Đã bán';
const getStatusIcon = (status) => status === 1 ? 'bi-box-seam' : 'bi-cart-check-fill';

// Lifecycle Hooks
onMounted(async () => {
  imeiModal = new Modal(imeiModalRef.value);
  confirmDeleteModal = new Modal(confirmDeleteModalRef.value);
  bsToast = new Toast(toastRef.value);
  await loadData();
});
</script>