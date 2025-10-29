<template>
  <main class="imei-management-page">
    <header class="page-header">
      <div class="d-flex align-items-center">
        <div class="page-header__icon-wrapper">
          <i class="bi bi-upc-scan"></i>
        </div>
        <div>
          <h1 class="page-header__title">Quản lý Kho IMEI/Serial</h1>
          <p class="page-header__subtitle">Theo dõi, tìm kiếm và quản lý vòng đời của từng IMEI.</p>
        </div>
      </div>
      <button class="btn btn-primary btn-lg d-flex align-items-center" @click="openModal()">
        <i class="bi bi-plus-circle-fill me-2"></i>Nhập IMEI
      </button>
    </header>

    <div class="controls-card">
      <div class="row g-3">
        <div class="col-12">
          <div class="input-group">
            <span class="input-group-text"><i class="bi bi-search"></i></span>
            <input
              v-model="searchQueryRaw"
              type="text"
              class="form-control"
              placeholder="Tìm theo tên sản phẩm (sp:), SKU (sku:), hoặc IMEI (imei:)... Ví dụ: sp:iphone sku:13 imei:3567"
            />
          </div>
          <small class="text-muted d-block mt-1">
            Mẹo: Có thể kết hợp nhiều điều kiện. Không phân biệt hoa thường, tự động bỏ dấu tiếng Việt.
          </small>
        </div>

        <div class="col-lg-3 col-md-6">
          <select v-model.number="pageSize" class="form-select">
            <option value="5">Hiển thị 5 sản phẩm</option>
            <option value="10">Hiển thị 10 sản phẩm</option>
            <option value="20">Hiển thị 20 sản phẩm</option>
          </select>
        </div>

        <!-- ✅ NEW: Global status filter -->
        <div class="col-lg-3 col-md-6">
          <select v-model="globalStatusFilter" class="form-select">
            <option :value="undefined">Tất cả trạng thái</option>
            <option value="1">Còn trong kho</option>
            <option value="0">Đã bán</option>
          </select>
        </div>

        <!-- ✅ NEW: Date range filters -->
        <div class="col-lg-3 col-md-6">
          <div class="input-group">
            <span class="input-group-text"><i class="bi bi-calendar-event"></i></span>
            <input v-model="dateFrom" type="date" class="form-control" />
          </div>
          <small class="text-muted d-block mt-1">Từ ngày nhập kho</small>
        </div>
        <div class="col-lg-3 col-md-6">
          <div class="input-group">
            <span class="input-group-text"><i class="bi bi-calendar-check"></i></span>
            <input v-model="dateTo" type="date" class="form-control" />
          </div>
          <small class="text-muted d-block mt-1">Đến ngày nhập kho</small>
        </div>

        <div class="col-12 d-flex gap-2">
          <button class="btn btn-outline-secondary" @click="clearFilters">
            <i class="bi bi-arrow-counterclockwise me-2"></i> Xóa bộ lọc
          </button>
        </div>
      </div>
    </div>

    <div v-if="isLoading" class="skeleton-loader-container">
      <div v-for="i in 3" :key="i" class="skeleton-item">
        <div class="skeleton-line-large"></div>
        <div class="skeleton-line-small"></div>
      </div>
    </div>

    <div v-else>
      <TransitionGroup name="list" tag="div">
        <div v-if="Object.keys(paginatedData).length > 0" key="product-list">
          <div
            v-for="(product, maSanPham) in paginatedData"
            :key="maSanPham"
            class="product-item"
          >
            <header class="product-item__header" @click="toggleProductExpansion(maSanPham)">
              <div class="product-info">
                <h3 class="product-info__name">{{ product.tenSanPham }}</h3>
                <span class="product-info__code">Mã SP: {{ maSanPham }}</span>
              </div>
              <div class="product-summary">
                <div class="progress-indicator">
                  <span class="progress-indicator__text">{{ product.totalImeiCount }} / {{ product.totalSoLuong }}</span>
                  <div class="progress" role="progressbar">
                    <div class="progress-bar" :style="{ width: getProgress(product) + '%' }"></div>
                  </div>
                </div>
                <i class="bi toggle-icon" :class="isProductExpanded(maSanPham) ? 'bi-chevron-up' : 'bi-chevron-down'"></i>
              </div>
            </header>

            <Transition name="expand">
              <div v-if="isProductExpanded(maSanPham)" class="product-item__body">
                <div
                  v-for="(variant, maSKU) in product.variants"
                  :key="maSKU"
                  class="variant-block"
                >
                  <div class="variant-block__header">
                    <h4>SKU: <code>{{ maSKU }}</code></h4>
                    <div class="d-flex align-items-center gap-3">
                      <span class="badge text-bg-light">{{ variant.imeis.length }} / {{ variant.soLuongBienThe }} IMEI</span>
                      <select v-model="variantStatusFilters[maSKU]" class="form-select form-select-sm w-auto" @click.stop>
                        <option :value="undefined">Tất cả trạng thái</option>
                        <option value="1">Còn trong kho</option>
                        <option value="0">Đã bán</option>
                      </select>
                    </div>
                  </div>

                  <div class="table-responsive">
                    <table class="table table-hover align-middle mb-0">
                      <thead>
                        <tr>
                          <th>IMEI / Serial</th>
                          <th>Ngày nhập kho</th>
                          <th class="text-center">Trạng thái</th>
                          <th class="text-end">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr
                          v-for="imei in getFilteredImeisForVariant(variant, maSKU)"
                          :key="imei.id"
                        >
                          <td><strong>{{ imei.imei }}</strong></td>
                          <td>{{ formatDateTime(imei.ngayNhapKho) }}</td>
                          <td class="text-center">
                            <span :class="getStatusClass(imei.trangThai)" class="status-badge">
                              <i :class="getStatusIcon(imei.trangThai)"></i> {{ getStatusText(imei.trangThai) }}
                            </span>
                          </td>
                          <td class="text-end">
                            <button class="btn btn-icon" :disabled="imei.trangThai === 0" title="Sửa IMEI" @click="openModal(imei)">
                              <i class="bi bi-pencil-square"></i>
                            </button>
                            <button class="btn btn-icon btn-icon--danger" :disabled="imei.trangThai === 0" title="Xóa IMEI" @click="handleDelete(imei)">
                              <i class="bi bi-trash3"></i>
                            </button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </Transition>
          </div>
        </div>

        <div v-else key="empty-state" class="empty-state">
          <img src="https://i.imgur.com/u15j68C.png" alt="No data found" class="empty-state__image" />
          <h3 class="empty-state__title">Không tìm thấy dữ liệu</h3>
          <p class="empty-state__message">Vui lòng thử lại với từ khóa hoặc bộ lọc khác.</p>
          <button class="btn btn-outline-secondary" @click="clearFilters">
            <i class="bi bi-arrow-counterclockwise me-2"></i> Xóa bộ lọc
          </button>
        </div>
      </TransitionGroup>

      <nav v-if="totalPages > 1" class="d-flex justify-content-between align-items-center mt-4">
        <span class="text-muted small">Hiển thị <b>{{ Object.keys(paginatedData).length }}</b> trên <b>{{ Object.keys(filteredData).length }}</b> sản phẩm</span>
        <ul class="pagination mb-0">
          <li class="page-item" :class="{ disabled: page === 1 }"><a class="page-link" href="#" @click.prevent="page--">&laquo;</a></li>
          <li v-for="p in displayedPages" :key="p" class="page-item" :class="{ active: page === p, disabled: p === '...' }">
            <a class="page-link" href="#" @click.prevent="page = p">{{ p }}</a>
          </li>
          <li class="page-item" :class="{ disabled: page === totalPages }"><a class="page-link" href="#" @click.prevent="page++">&raquo;</a></li>
        </ul>
      </nav>
    </div>

    <div class="toast-container">
      <TransitionGroup name="toast">
        <div v-for="toast in toasts" :key="toast.id" :class="['toast-item', `toast-item--${toast.type}`]">
          <div class="toast-item__icon">
            <i v-if="toast.type === 'success'" class="bi bi-check-circle-fill"></i>
            <i v-if="toast.type === 'danger'" class="bi bi-x-circle-fill"></i>
          </div>
          <p class="toast-item__message">{{ toast.message }}</p>
          <div class="toast-item__progress"></div>
        </div>
      </TransitionGroup>
    </div>

    <div class="modal fade" id="imeiModal" tabindex="-1" ref="imeiModalRef">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <form @submit.prevent="handleSubmit">
            <div class="modal-header">
              <h5 class="modal-title fw-bold">
                <i :class="form.id ? 'bi-pencil-square' : 'bi-plus-circle'" class="me-2"></i>
                {{ form.id ? 'Cập nhật IMEI' : 'Thêm IMEI mới' }}
              </h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div v-if="form.id" class="form-group-custom">
                <label for="imei-input-edit"><i class="bi bi-hash"></i> IMEI / Serial</label>
                <input id="imei-input-edit" v-model.trim="form.imei" type="text" class="form-control" required>
              </div>

              <div v-else class="form-group-custom">
                <label for="imei-input-add"><i class="bi bi-body-text"></i> Danh sách IMEI / Serial</label>
                <textarea id="imei-input-add" v-model.trim="form.imei" class="form-control" rows="5" placeholder="123456789012345&#10;123456789012346&#10;123456789012347" required></textarea>
                <small class="form-text text-muted">Nhập nhiều IMEI, mỗi IMEI trên một dòng. <strong>Đã nhập: {{ imeiAddCount }}</strong></small>
              </div>

              <div class="form-group-custom">
                <label for="sku-select"><i class="bi bi-box-seam"></i> Biến thể sản phẩm (SKU)</label>
                <v-select id="sku-select" v-model="form.maSKU" :options="variantOptions" :reduce="option => option.maSKU" label="tenHienThi" placeholder="Chọn hoặc tìm SKU..." :disabled="!!form.id"></v-select>
              </div>

              <div class="form-group-custom">
                <label for="status-select"><i class="bi bi-toggles"></i> Trạng thái</label>
                <select id="status-select" v-model.number="form.trangThai" class="form-select" :disabled="!!form.id && form.trangThai === 0">
                  <option value="1">Còn trong kho</option>
                  <option value="0">Đã bán</option>
                </select>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Hủy bỏ</button>
              <button type="submit" class="btn btn-primary" :disabled="isSaving">
                <span v-if="isSaving" class="spinner-border spinner-border-sm me-2" role="status"></span>
                {{ isSaving ? 'Đang lưu...' : 'Lưu lại' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
@import "vue-select/dist/vue-select.css";

/* --- General & Controls --- */
.imei-management-page { background-color: #f7f9fc; padding: 2rem; font-family: 'Inter', sans-serif; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; flex-wrap: wrap; gap: 1.5rem; }
.page-header__icon-wrapper { background-color: var(--bs-primary-bg-subtle); color: var(--bs-primary); width: 60px; height: 60px; display: grid; place-items: center; border-radius: 12px; font-size: 1.75rem; margin-right: 1rem; }
.page-header__title { font-size: 1.75rem; font-weight: 700; margin: 0; }
.page-header__subtitle { margin: 0; color: #6c757d; }
.controls-card { background: #fff; padding: 1.5rem; border-radius: 12px; border: 1px solid #e9ecef; margin-bottom: 2rem; }
.form-control, .form-select { padding: 0.75rem 1rem; }

/* --- Product Item & Skeleton --- */
.product-item { background-color: #fff; border: 1px solid #e9ecef; border-radius: 12px; margin-bottom: 1rem; transition: all 0.3s ease; }
.product-item:hover { border-color: var(--bs-primary); box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05); }
.product-item__header { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.5rem; cursor: pointer; }
.product-info__name { font-size: 1.2rem; font-weight: 600; margin: 0; }
.product-info__code { font-size: 0.85rem; color: #6c757d; }
.product-summary { display: flex; align-items: center; gap: 1.5rem; }
.progress-indicator { width: 150px; }
.progress-indicator__text { font-weight: 600; }
.progress { height: 6px; }
.toggle-icon { font-size: 1.5rem; color: #6c757d; transition: transform 0.3s ease; }
.product-item__header:hover .toggle-icon { color: var(--bs-primary); }
.product-item__body { padding: 0 1.5rem 1.5rem; border-top: 1px solid #e9ecef; }
.variant-block { background: #f7f9fc; border: 1px solid #e9ecef; border-radius: 8px; margin-top: 1rem; overflow: hidden; }
.variant-block__header { padding: 0.75rem 1.25rem; display: flex; justify-content: space-between; align-items: center; background: #f1f3f5; }
.variant-block__header h4 { font-size: 1rem; margin: 0; }
.table { font-size: 0.9rem; }
.table th { color: #6c757d; font-weight: 500; }
.status-badge { display: inline-flex; align-items: center; gap: 0.5em; padding: 0.4em 0.8em; border-radius: 20px; font-weight: 500; }
.status-badge--in-stock { background-color: var(--bs-success-bg-subtle); color: var(--bs-success-text-emphasis); }
.status-badge--sold { background-color: var(--bs-secondary-bg-subtle); color: var(--bs-secondary-text-emphasis); }
.btn-icon { background: transparent; border: none; color: #6c757d; font-size: 1.1rem; padding: 0.25rem 0.5rem; border-radius: 6px; transition: all 0.2s ease; }
.btn-icon:hover { background-color: #e9ecef; color: var(--bs-primary); }
.btn-icon--danger:hover { color: var(--bs-danger); }
.btn-icon:disabled { opacity: 0.5; cursor: not-allowed; background-color: transparent; }
.empty-state { text-align: center; padding: 4rem 2rem; background: #fff; border-radius: 12px; border: 1px solid #e9ecef; }
.empty-state__image { max-width: 150px; margin-bottom: 1.5rem; }
.empty-state__title { font-weight: 700; }
.empty-state__message { color: #6c757d; max-width: 400px; margin: 0 auto 1.5rem; }
@keyframes shimmer { 100% { transform: translateX(100%); } }
.skeleton-item { background: #fff; border: 1px solid #e9ecef; border-radius: 12px; padding: 1rem 1.5rem; margin-bottom: 1rem; }
.skeleton-line-large, .skeleton-line-small { height: 20px; border-radius: 4px; background: #e9ecef; position: relative; overflow: hidden; }
.skeleton-line-large { width: 40%; margin-bottom: 0.5rem; }
.skeleton-line-small { width: 20%; height: 16px; }
.skeleton-line-large::after, .skeleton-line-small::after { content: ''; position: absolute; top: 0; left: 0; right: 0; bottom: 0; transform: translateX(-100%); background: linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent); animation: shimmer 1.5s infinite; }
.list-move, .list-enter-active, .list-leave-active { transition: all 0.5s cubic-bezier(0.55, 0, 0.1, 1); }
.list-enter-from, .list-leave-to { opacity: 0; transform: scaleY(0.01) translate(30px, 0); }
.list-leave-active { position: absolute; }
.expand-enter-active, .expand-leave-active { transition: all 0.3s ease-out; overflow: hidden; }
.expand-enter-from, .expand-leave-to { max-height: 0; opacity: 0; transform: translateY(-10px); }
.expand-enter-to, .expand-leave-from { max-height: 1000px; opacity: 1; transform: translateY(0); }
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

/* --- Modal Form UX --- */
.modal-content { border: none; border-radius: 12px; }
.modal-header, .modal-footer { border: none; }
.form-group-custom { margin-bottom: 1.5rem; }
.form-group-custom label { font-weight: 500; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem; }
:deep(.vs__dropdown-toggle) { padding: 0.5rem 0.75rem !important; border-color: #ced4da; }

/* --- Toast Notification Styling --- */
.toast-container { position: fixed; bottom: 1rem; right: 1rem; z-index: 1100; display: flex; flex-direction: column; gap: 0.5rem; }
.toast-item { background: #fff; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); display: flex; align-items: center; padding: 0.75rem 1rem; width: 350px; max-width: 90vw; position: relative; overflow: hidden; border-left: 5px solid; }
.toast-item--success { border-color: var(--bs-success); }
.toast-item--danger { border-color: var(--bs-danger); }
.toast-item__icon { font-size: 1.5rem; margin-right: 1rem; }
.toast-item--success .toast-item__icon { color: var(--bs-success); }
.toast-item--danger .toast-item__icon { color: var(--bs-danger); }
.toast-item__message { margin: 0; font-size: 0.9rem; color: #343a40; }
.toast-item__progress { position: absolute; bottom: 0; left: 0; height: 4px; width: 100%; animation: progress-bar 5s linear forwards; }
.toast-item--success .toast-item__progress { background: var(--bs-success); }
.toast-item--danger .toast-item__progress { background: var(--bs-danger); }
@keyframes progress-bar { from { transform: scaleX(1); } to { transform: scaleX(0); } }
.toast-enter-active, .toast-leave-active { transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1); }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateX(100%); }
</style>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { Modal } from 'bootstrap';
import { fetchAllImeis, createImei, updateImei, deleteImei, fetchAllProductVariants } from '@/service/api';
import VSelect from 'vue-select';

/**
 * ✅ Utility: remove Vietnamese diacritics & normalize for search
 */
const removeDiacritics = (s) => s
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/đ/g, 'd')
  .replace(/Đ/g, 'D');

const norm = (s) => removeDiacritics(String(s || '')).toLowerCase();

/**
 * ✅ Parse structured query: supports sp:, sku:, imei: and free tokens (AND)
 * Example: "sp:iphone sku:13 imei:3567 blue"
 */
const parseQuery = (qRaw) => {
  const q = (qRaw || '').trim();
  if (!q) return { freeTokens: [], sp: null, sku: null, imei: null };

  const tokens = q.split(/\s+/);
  const result = { freeTokens: [], sp: null, sku: null, imei: null };

  tokens.forEach(t => {
    const low = t.toLowerCase();
    if (low.startsWith('sp:')) {
      result.sp = low.slice(3);
    } else if (low.startsWith('sku:')) {
      result.sku = low.slice(4);
    } else if (low.startsWith('imei:')) {
      result.imei = low.slice(5);
    } else {
      result.freeTokens.push(low);
    }
  });

  return result;
};

// --- Reactive State ---
const imeiList = ref([]);
const variantOptions = ref([]);

// Raw search + debounced value
const searchQueryRaw = ref('');
const searchQueryDebounced = ref('');
let searchTimer = null;

// NEW: global filters
const globalStatusFilter = ref(undefined); // undefined | '0' | '1'
const dateFrom = ref('');
const dateTo = ref('');

const page = ref(1);
const pageSize = ref(5);
const expandedProducts = ref(new Set());
const isLoading = ref(true);
const isSaving = ref(false);
const toasts = ref([]);
const initialFormState = { id: null, imei: '', maSKU: '', trangThai: 1 };
const form = ref({ ...initialFormState });
let imeiModal = null;

// ✅ Per-variant status filters (giữ nguyên)
const variantStatusFilters = ref({});

// --- Watchers ---
watch([pageSize, searchQueryDebounced, globalStatusFilter, dateFrom, dateTo], () => { page.value = 1; });

// Debounce search input
watch(searchQueryRaw, (newVal) => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    searchQueryDebounced.value = newVal;
  }, 250);
});

// --- Computed: group data by product -> variants ---
const groupedData = computed(() => {
  const groups = {};
  imeiList.value.forEach(imei => {
    if (!imei.maSanPham) return;
    if (!groups[imei.maSanPham]) {
      groups[imei.maSanPham] = {
        maSanPham: imei.maSanPham,
        tenSanPham: imei.tenSanPham,
        variants: {},
        totalSoLuong: 0,
        totalImeiCount: 0,
      };
    }
    const sku = imei.maSKU || imei.maSKUPhuKien;
    if (!groups[imei.maSanPham].variants[sku]) {
      groups[imei.maSanPham].variants[sku] = {
        soLuongBienThe: imei.soLuongBienThe,
        imeis: [],
      };
    }
    groups[imei.maSanPham].variants[sku].imeis.push(imei);
  });
  for (const maSanPham in groups) {
    const product = groups[maSanPham];
    const skus = Object.keys(product.variants);
    product.totalSoLuong = skus.reduce((sum, sku) => sum + (product.variants[sku]?.soLuongBienThe || 0), 0);
    product.totalImeiCount = skus.reduce((sum, sku) => sum + (product.variants[sku]?.imeis.length || 0), 0);
  }
  return groups;
});

/**
 * ✅ Helpers to match based on parsed query and filters
 */
const inDateRange = (dateStr) => {
  if (!dateFrom.value && !dateTo.value) return true;
  if (!dateStr) return false;
  const d = new Date(dateStr);
  if (dateFrom.value) {
    const from = new Date(dateFrom.value);
    if (d < from) return false;
  }
  if (dateTo.value) {
    const to = new Date(dateTo.value);
    // include the whole day
    to.setHours(23, 59, 59, 999);
    if (d > to) return false;
  }
  return true;
};

const matchesGlobalStatus = (status) => {
  if (globalStatusFilter.value === undefined || globalStatusFilter.value === null || globalStatusFilter.value === '') {
    return true;
  }
  return Number(status) === Number(globalStatusFilter.value);
};

const matchesTokens = (text, tokens) => {
  const ntext = norm(text);
  return tokens.every(tok => ntext.includes(removeDiacritics(tok)));
};

const filteredData = computed(() => {
  const { freeTokens, sp, sku, imei } = parseQuery(searchQueryDebounced.value);

  // Nếu không có query và không có filter ngày/trạng thái -> trả về nhóm gốc
  const noQuery = !freeTokens.length && !sp && !sku && !imei;
  const noDateFilter = !dateFrom.value && !dateTo.value;
  const noStatusFilter = globalStatusFilter.value === undefined || globalStatusFilter.value === null || globalStatusFilter.value === '';

  if (noQuery && noDateFilter && noStatusFilter) {
    return groupedData.value;
  }

  const filteredGroups = {};

  for (const maSanPham in groupedData.value) {
    const product = groupedData.value[maSanPham];
    const productNameNorm = norm(product.tenSanPham);

    // Check product-level match for sp: and free tokens against product name
    const productMatchesSp = sp ? productNameNorm.includes(removeDiacritics(sp)) : true;
    const productMatchesFree = freeTokens.length ? matchesTokens(product.tenSanPham, freeTokens) : true;

    let matchingVariants = {};
    let hasMatchingContent = false;

    for (const maSKU in product.variants) {
      const variant = product.variants[maSKU];
      const skuNorm = norm(maSKU);

      const skuMatches = sku ? skuNorm.includes(removeDiacritics(sku)) : true;
      const skuMatchesFree = freeTokens.length ? matchesTokens(maSKU, freeTokens) : true;

      // Check IMEI list level against imei: and free tokens; also status/date filters
      const imeisMatched = variant.imeis.filter(item => {
        const imeiNorm = norm(item.imei);

        const matchesImeiToken = imei ? imeiNorm.includes(removeDiacritics(imei)) : true;
        const matchesImeiFree = freeTokens.length ? freeTokens.some(tok => imeiNorm.includes(removeDiacritics(tok))) : true;

        const matchesStatus = matchesGlobalStatus(item.trangThai);
        const matchesDate = inDateRange(item.ngayNhapKho);

        // Overall matching rule:
        // - Must satisfy field-specific tokens (sp:, sku:, imei:) where present
        // - AND satisfy global status/date filters
        // - AND at least one of: product free tokens, sku free tokens, imei free tokens (nếu có freeTokens)
        const fieldMatch = productMatchesSp && skuMatches && matchesImeiToken;
        const freeMatch = freeTokens.length ? (productMatchesFree || skuMatchesFree || matchesImeiFree) : true;

        return fieldMatch && freeMatch && matchesStatus && matchesDate;
      });

      if (imeisMatched.length > 0) {
        // Keep only matched IMEIs in this variant
        matchingVariants[maSKU] = {
          ...variant,
          imeis: imeisMatched
        };
        hasMatchingContent = true;
      }
    }

    if (hasMatchingContent) {
      filteredGroups[maSanPham] = { ...product, variants: matchingVariants };
    }
  }

  return filteredGroups;
});

const totalPages = computed(() => Math.ceil(Object.keys(filteredData.value).length / pageSize.value));
const paginatedData = computed(() => {
  const keys = Object.keys(filteredData.value);
  const start = (page.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  const paginatedKeys = keys.slice(start, end);
  return paginatedKeys.reduce((result, key) => ({ ...result, [key]: filteredData.value[key] }), {});
});

const displayedPages = computed(() => {
  const total = totalPages.value;
  if (total <= 1) return [];
  const current = page.value;
  const delta = 1;
  const range = [1];
  for (let i = current - delta; i <= current + delta; i++) {
    if (i > 1 && i < total) range.push(i);
  }
  if (total > 1) range.push(total);
  const rangeWithDots = [];
  let l;
  for (const i of range) {
    if (l && i - l > 1) rangeWithDots.push('...');
    rangeWithDots.push(i);
    l = i;
  }
  return rangeWithDots;
});

// ✅ Count IMEI in add form
const imeiAddCount = computed(() => {
  if (!form.value.imei) return 0;
  return form.value.imei.split('\n').map(line => line.trim()).filter(Boolean).length;
});

// ✅ Selected variant info (giữ logic cũ)
const selectedVariantInfo = computed(() => {
  if (!form.value.maSKU) return null;
  const variantOption = variantOptions.value.find(v => v.maSKU === form.value.maSKU);
  if (!variantOption) return null;

  const totalCapacity = variantOption.soLuongBienThe;
  let currentCount = 0;

  for (const maSanPham in groupedData.value) {
    const product = groupedData.value[maSanPham];
    if (product.variants[form.value.maSKU]) {
      currentCount = product.variants[form.value.maSKU].imeis.length;
      break;
    }
  }

  return {
    totalCapacity,
    currentCount,
    progress: totalCapacity > 0 ? (currentCount / totalCapacity * 100) : 0,
  };
});

// --- Methods ---
const showToast = (message, type = 'success') => {
  const id = Date.now();
  toasts.value.push({ id, message, type });
  setTimeout(() => {
    toasts.value = toasts.value.filter(t => t.id !== id);
  }, 5000);
};

const handleUpdate = async (payload) => {
  await updateImei(payload.id, payload);
  showToast('Cập nhật IMEI thành công!');
};

const handleCreate = async (payload) => {
  const imeisToCreate = payload.imei
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0);

  if (imeisToCreate.length === 0) {
    showToast('Vui lòng nhập ít nhất một IMEI.', 'danger');
    return;
  }

  const createPromises = imeisToCreate.map(imei => createImei({ ...payload, imei }));
  await Promise.all(createPromises);
  showToast(`Thêm thành công ${imeisToCreate.length} IMEI mới!`);
};

const handleSubmit = async () => {
  if (!form.value.maSKU) {
    showToast('Vui lòng chọn biến thể sản phẩm (SKU).', 'danger');
    return;
  }
  isSaving.value = true;
  try {
    const payload = { ...form.value };
    if (form.value.id) {
      await handleUpdate(payload);
    } else {
      await handleCreate(payload);
    }
    imeiModal.hide();
    await loadData();
  } catch (error) {
    console.error("API Error: Failed to save IMEI", error);
    showToast(error.response?.data?.message || "Thao tác thất bại!", 'danger');
  } finally {
    isSaving.value = false;
  }
};

const handleDelete = async (item) => {
  if (item?.trangThai === 0) return;
  if (confirm(`Bạn chắc chắn muốn xóa IMEI [${item.imei}]?`)) {
    try {
      await deleteImei(item.id);
      showToast(`Đã xóa IMEI [${item.imei}].`, 'success');
      await loadData();
    } catch (error) {
      console.error("API Error: Failed to delete IMEI", error);
      showToast('Xóa IMEI thất bại!', 'danger');
    }
  }
};

// --- Data loading ---
const loadData = async () => {
  isLoading.value = true;
  try {
    imeiList.value = await fetchAllImeis();
  } catch (error) {
    console.error("API Error: Failed to load IMEI list", error);
  } finally {
    setTimeout(() => { isLoading.value = false; }, 500);
  }
};
const loadVariantOptions = async () => {
  try {
    variantOptions.value = await fetchAllProductVariants();
  } catch (error) {
    console.error("API Error: Failed to load variant options", error);
  }
};

const openModal = (item = null) => {
  if (item?.trangThai === 0) return;
  form.value = item ? { ...item, maSKU: item.maSKU || item.maSKUPhuKien } : { ...initialFormState };
  imeiModal.show();
};

const toggleProductExpansion = (maSanPham) => {
  expandedProducts.value.has(maSanPham) ? expandedProducts.value.delete(maSanPham) : expandedProducts.value.add(maSanPham);
};

const clearFilters = () => {
  searchQueryRaw.value = '';
  searchQueryDebounced.value = '';
  globalStatusFilter.value = undefined;
  dateFrom.value = '';
  dateTo.value = '';
  variantStatusFilters.value = {}; // Clear all variant filters
};

const isProductExpanded = (maSanPham) => expandedProducts.value.has(maSanPham);
const formatDateTime = (dateStr) => dateStr ? new Date(dateStr).toLocaleDateString('vi-VN') : 'N/A';
const getStatusClass = (status) => status === 1 ? 'status-badge--in-stock' : 'status-badge--sold';
const getStatusText = (status) => status === 1 ? 'Trong kho' : 'Đã bán';
const getStatusIcon = (status) => status === 1 ? 'bi bi-box-seam' : 'bi bi-check-circle';
const getProgress = (product) => product.totalSoLuong > 0 ? (product.totalImeiCount / product.totalSoLuong * 100) : 0;

// ✅ Keep per-variant filter behavior, but now also respect global filters (status/date) automatically
const getFilteredImeisForVariant = (variant, maSKU) => {
  const perVariantStatus = variantStatusFilters.value[maSKU];
  return variant.imeis.filter(imei => {
    const matchPerVariant = (perVariantStatus === undefined || perVariantStatus === null || perVariantStatus === '') ? true : (Number(imei.trangThai) === Number(perVariantStatus));
    const matchGlobal = matchesGlobalStatus(imei.trangThai) && inDateRange(imei.ngayNhapKho);
    return matchPerVariant && matchGlobal;
  });
};

// --- Lifecycle ---
onMounted(async () => {
  imeiModal = new Modal(document.getElementById('imeiModal'));
  await Promise.all([loadData(), loadVariantOptions()]);
});
</script>