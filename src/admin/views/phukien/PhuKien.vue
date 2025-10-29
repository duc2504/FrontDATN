<template>
  <div class="container-fluid py-4 px-md-4">
    <div class="d-flex flex-wrap align-items-center justify-content-between mb-4">
      <div class="d-flex align-items-center gap-3">
        <h2 class="mb-0">Quản lý Phụ Kiện</h2>
        <span class="badge bg-primary-subtle text-primary border fs-6">
          {{ totalPhuKiens }} phụ kiện
        </span>
      </div>
      <div class="d-flex align-items-center gap-2 mt-2 mt-md-0">
        <button class="btn btn-outline-secondary" @click="reloadPage">
          <i class="bi bi-arrow-clockwise me-2"></i>Tải lại
        </button>
        <button class="btn btn-primary" @click="openPhuKienModal()">
          <i class="bi bi-plus-circle me-2"></i>Thêm phụ kiện mới
        </button>
      </div>
    </div>

    <div class="card p-3 mb-4 shadow-sm">
      <div class="row g-3 align-items-end">
        <div class="col-lg-3 col-md-6">
          <label class="form-label mb-1 fw-semibold">Tìm kiếm</label>
          <div class="input-group">
            <span class="input-group-text"><i class="bi bi-search"></i></span>
            <input v-model="query" type="text" class="form-control" placeholder="Tên/Mã PK, SKU..." />
            <button class="btn btn-outline-secondary" type="button" @click="query = ''">Xóa</button>
          </div>
        </div>
        <div class="col-lg-3 col-md-6">
          <label class="form-label mb-1 fw-semibold">Lọc theo trạng thái</label>
          <select v-model="statusFilter" class="form-select">
            <option value="">Tất cả trạng thái</option>
            <option value="1">Hoạt động</option>
            <option value="0">Ẩn</option>
          </select>
        </div>
        <div class="col-lg-3 col-md-6">
          <label class="form-label mb-1 fw-semibold">Lọc theo thương hiệu</label>
          <select v-model="brandFilter" class="form-select">
            <option value="">Tất cả thương hiệu</option>
            <option v-for="brand in brands" :key="brand" :value="brand">{{ brand || '—' }}</option>
          </select>
        </div>
        <div class="col-lg-3 col-md-6">
          <label class="form-label mb-1 fw-semibold">Lọc theo danh mục</label>
          <select v-model="categoryFilter" class="form-select">
            <option value="">Tất cả danh mục</option>
            <option v-for="opt in categoryOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
          </select>
        </div>
      </div>
    </div>

    <div class="card shadow-sm">
      <div class="card-body p-0">
        <div v-if="filtered.length" class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th style="width: 48px"></th>
                <th role="button" @click="toggleSort('maPhuKien')">Mã PK <SortIcon :active="sortBy==='maPhuKien'" :dir="sortDir" /></th>
                <th style="min-width: 320px" role="button" @click="toggleSort('tenPhuKien')">Tên phụ kiện <SortIcon :active="sortBy==='tenPhuKien'" :dir="sortDir" /></th>
                <th role="button" @click="toggleSort('thuongHieu')">Thương hiệu <SortIcon :active="sortBy==='thuongHieu'" :dir="sortDir" /></th>
                <th role="button" @click="toggleSort('tenDanhMucPhuKien')">Danh mục <SortIcon :active="sortBy==='tenDanhMucPhuKien'" :dir="sortDir" /></th>
                <th class="text-center" role="button" @click="toggleSort('soLuong')">Tổng SL <SortIcon :active="sortBy==='soLuong'" :dir="sortDir" /></th>
                <th class="text-center" role="button" @click="toggleSort('gia')">Giá thấp nhất <SortIcon :active="sortBy==='gia'" :dir="sortDir" /></th>
                <th class="text-center" style="width: 140px">Trạng thái</th>
                <th class="text-center">Biến thể</th>
                <th style="width: 280px; text-align: center">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              <template v-for="pk in paginated" :key="pk.maPhuKien">
                <tr class="product-row" :class="{ 'product-row-expanded': expanded.has(pk.maPhuKien) }" @click="toggleExpand(pk.maPhuKien)">
                  <td>
                    <button class="btn btn-sm btn-outline-secondary border-0" :title="expanded.has(pk.maPhuKien) ? 'Thu gọn' : 'Xem biến thể'">
                      <i :class="expanded.has(pk.maPhuKien) ? 'bi bi-chevron-up' : 'bi bi-chevron-down'"></i>
                    </button>
                  </td>
                  <td><code>{{ pk.maPhuKien }}</code></td>
                  <td>
                    <div class="d-flex flex-column">
                      <span class="fw-semibold">{{ pk.tenPhuKien }}</span>
                      <small v-if="pk.moTa" class="text-muted d-none d-xl-inline">{{ pk.moTa }}</small>
                    </div>
                  </td>
                  <td><span class="badge bg-light text-dark border">{{ pk.thuongHieu || '—' }}</span></td>
                  <td><span class="badge bg-white text-dark border">{{ displayDanhMuc(pk) }}</span></td>
                  <td class="text-center">{{ pk.soLuong }}</td>
                  <td class="text-center">{{ Number(pk.gia || 0).toLocaleString() }}₫</td>
                  <td @click.stop>
                     <StatusToggle
                      :model-value="pk.trangThai === 1"
                      :loading="loadingStates['accessory-' + pk.maPhuKien]"
                      @change="updatePhuKienStatus(pk, $event)"
                    />
                  </td>
                  <td class="text-center">
                    <span class="badge rounded-pill bg-info text-dark fs-6 fw-bold">
                      {{ (pk.bienThePhuKienList && pk.bienThePhuKienList.length) ? pk.bienThePhuKienList.length : 0 }}
                    </span>
                  </td>
                 <td class="text-center" @click.stop>
                    <div class="d-flex justify-content-center gap-2">
                      <!-- Nút cập nhật -->
                      <button
                        class="btn btn-sm btn-warning"
                        @click="openPhuKienModal(pk)"
                      >
                        <i class="bi bi-pencil-square me-1"></i> Cập nhật
                      </button>

                      <!-- Nút quản lý biến thể -->
                      <button
                        class="btn btn-sm btn-primary"
                        @click="openBienTheModal(pk)"
                      >
                        <i class="bi bi-diagram-3 me-1"></i> Quản lý biến thể
                      </button>

                      <!-- Nút xóa -->
                      <button
                        class="btn btn-sm btn-danger"
                        @click="removePhuKien(pk.maPhuKien)"
                      >
                        <i class="bi bi-trash me-1"></i> Xóa
                      </button>
                    </div>
                  </td>

                </tr>

                <tr v-if="expanded.has(pk.maPhuKien)">
                  <td colspan="10" class="p-0">
                    <div class="variant-container-wrapper">
                      <div class="p-3">
                        <h6 class="mb-3"><i class="bi bi-diagram-3 me-2"></i>Các biến thể của phụ kiện: <span class="fw-normal">{{ pk.tenPhuKien }}</span></h6>
                        <div v-if="pk.bienThePhuKienList && pk.bienThePhuKienList.length" class="table-responsive">
                          <table class="table table-bordered table-light table-sm mb-0">
                            <thead class="table-dark">
                              <tr>
                                <th>SKU</th>
                                <th>Giá bán</th>
                                <th class="text-center">Tồn kho</th>
                                <th class="text-center" style="width: 140px">Trạng thái</th>
                                <th>Thuộc tính</th>
                                <th style="width: 200px">Thao tác</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr v-for="btpk in pk.bienThePhuKienList" :key="btpk.maSKUPhuKien">
                                <td><code>{{ btpk.maSKUPhuKien }}</code></td>
                                <td class="text-primary fw-semibold">{{ Number(btpk.gia || 0).toLocaleString() }}₫</td>
                                <td class="text-center">{{ btpk.soLuong }}</td>
                                <td>
                                  <StatusToggle
                                    :model-value="btpk.trangThai === 1"
                                    :loading="loadingStates['variant-' + btpk.maSKUPhuKien]"
                                    @change="updateBienTheStatus(pk, btpk, $event)"
                                  />
                                </td>
                                <td>
                                  <div class="d-flex flex-wrap align-items-center gap-2">
                                    <span v-for="ttpk in (btpk.thuocTinhPhuKienList || [])" :key="ttpk.maThuocTinhPhuKien" class="badge bg-white text-dark border position-relative pe-4" role="button" title="Nhấn để sửa thuộc tính" @click="openThuocTinhModal(pk, btpk, ttpk)">
                                      {{ ttpk.tenThuocTinh }}: {{ ttpk.giaTriThuocTinh }}
                                      <button @click.stop="removeThuocTinh(ttpk.maThuocTinhPhuKien)" class="btn-close btn-sm position-absolute top-50 translate-middle-y" style="right: 2px" title="Xóa thuộc tính"></button>
                                    </span>
                                    <button class="btn btn-sm btn-outline-primary py-0 px-1" @click="openThuocTinhModal(pk, btpk)" title="Thêm thuộc tính"><i class="bi bi-plus"></i></button>
                                  </div>
                                </td>
                                <td>
                                  <div class="btn-group">
                                    <button class="btn btn-sm btn-outline-warning" @click="openBienTheModal(pk, btpk)"><i class="bi bi-pencil-square me-1"></i>Sửa</button>
                                    <button class="btn btn-sm btn-outline-danger" @click="removeBienThe(btpk.maSKUPhuKien)"><i class="bi bi-trash me-1"></i>Xóa</button>
                                  </div>
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                        <div v-else class="alert alert-secondary py-2 mt-2 mb-0 d-flex justify-content-between align-items-center">
                          <span>Phụ kiện này chưa có biến thể nào.</span>
                          <button class="btn btn-sm btn-primary" @click="openBienTheModal(pk)"><i class="bi bi-plus-circle me-1"></i>Thêm biến thể ngay</button>
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
        <div v-else class="alert alert-info m-3">Chưa có phụ kiện nào hoặc không tìm thấy kết quả phù hợp.</div>
      </div>
    </div>

    <div v-if="filtered.length > pageSize" class="d-flex align-items-center justify-content-between mt-3">
      <div class="text-muted small">
        Hiển thị {{ pageStart + 1 }}–{{ Math.min(pageStart + pageSize, filtered.length) }} trên tổng số {{ filtered.length }} phụ kiện
      </div>
      <nav>
        <ul class="pagination mb-0">
          <li class="page-item" :class="{ disabled: page === 1 }"><button class="page-link" @click="page = Math.max(1, page - 1)">Trước</button></li>
          <li class="page-item" v-for="p in totalPages" :key="p" :class="{ active: page === p }"><button class="page-link" @click="page = p">{{ p }}</button></li>
          <li class="page-item" :class="{ disabled: page === totalPages }"><button class="page-link" @click="page = Math.min(totalPages, page + 1)">Sau</button></li>
        </ul>
      </nav>
    </div>
  </div>

  <div class="modal fade" id="phuKienModal" tabindex="-1" ref="phuKienModalRef">
    <div class="modal-dialog modal-lg">
      <div class="modal-content">
        <form @submit.prevent="savePhuKien">
          <div class="modal-header">
            <h5 class="modal-title">{{ formPhuKien.maPhuKien ? "Cập nhật Phụ kiện" : "Thêm Phụ kiện mới" }}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">Tên phụ kiện</label>
              <input v-model="formPhuKien.tenPhuKien" type="text" class="form-control" required />
            </div>
            <div class="row">
              <div class="col-md-6 mb-3">
                <label class="form-label">Danh mục phụ kiện</label>
                <select v-model.number="formPhuKien.maDanhMucPhuKien" class="form-select" required>
                  <option disabled value="">-- Chọn danh mục --</option>
                  <option v-for="cat in allAccessoryCategories" :key="cat.maDanhMucPhuKien" :value="cat.maDanhMucPhuKien">{{ cat.tenDanhMucPhuKien }}</option>
                </select>
              </div>
              <div class="col-md-6 mb-3">
                <label class="form-label">Thương hiệu</label>
                <input v-model="formPhuKien.thuongHieu" type="text" class="form-control" required />
              </div>
            </div>
            <div class="row">
              <div class="col-md-6 mb-3">
                <label class="form-label">Trạng thái</label>
                <select v-model.number="formPhuKien.trangThai" class="form-select">
                  <option :value="1">Hoạt động</option>
                  <option :value="0">Ẩn</option>
                </select>
              </div>
              <div class="col-md-6 mb-3">
                <label class="form-label">Sản phẩm liên kết (Mã SP)</label>
                <input v-model.number="formPhuKien.maSanPham" type="number" class="form-control" placeholder="Để trống nếu không có" />
              </div>
            </div>
            <div class="mb-3">
              <label class="form-label">Mô tả</label>
              <textarea v-model="formPhuKien.moTa" class="form-control" rows="3"></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Hủy</button>
            <button type="submit" class="btn btn-primary">
              <i :class="formPhuKien.maPhuKien ? 'bi bi-check-circle' : 'bi bi-plus-circle'" class="me-2"></i>
              {{ formPhuKien.maPhuKien ? "Lưu thay đổi" : "Thêm mới" }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>

  <div class="modal fade" id="bienTheModal" tabindex="-1" ref="bienTheModalRef">
    <div class="modal-dialog modal-lg">
      <div class="modal-content">
        <form @submit.prevent="saveBienThe">
          <div class="modal-header">
            <div>
              <h5 class="modal-title">{{ formBienThe.originalMaSKU ? 'Cập nhật biến thể' : 'Thêm biến thể mới' }}</h5>
              <div class="small text-muted mt-1"><i class="bi bi-box-seam"></i> Thuộc phụ kiện: <span class="badge bg-secondary ms-1">{{ parentPhuKien.maPhuKien || '—' }}</span><span class="ms-2">{{ parentPhuKien.tenPhuKien || '—' }}</span></div>
            </div>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div class="row">
              <div class="col-md-6 mb-3">
                <label class="form-label">Mã SKU</label>
                <input v-model="formBienThe.maSKUPhuKien" type="text" class="form-control" :disabled="!!formBienThe.originalMaSKU" required />
                <small v-if="!!formBienThe.originalMaSKU" class="form-text text-muted">Không thể thay đổi SKU.</small>
              </div>
              <div class="col-md-6 mb-3">
                <label class="form-label">Trạng thái</label>
                <select v-model.number="formBienThe.trangThai" class="form-select">
                  <option :value="1">Hoạt động</option>
                  <option :value="0">Ẩn</option>
                </select>
              </div>
            </div>
            <div class="row">
              <div class="col-md-6 mb-3">
                <label class="form-label">Giá bán</label>
                <div class="input-group">
                  <input v-model.number="formBienThe.gia" type="number" class="form-control" min="0" required />
                  <span class="input-group-text">₫</span>
                </div>
              </div>
              <div class="col-md-6 mb-3">
                <label class="form-label">Số lượng tồn kho</label>
                <input v-model.number="formBienThe.soLuong" type="number" class="form-control" min="0" required />
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Đóng</button>
            <button type="submit" class="btn btn-primary" :disabled="isSaving">
              <span v-if="isSaving" class="spinner-border spinner-border-sm me-2"></span> Lưu thay đổi
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>

  <div class="modal fade" id="thuocTinhModal" tabindex="-1" ref="thuocTinhModalRef">
    <div class="modal-dialog">
      <div class="modal-content">
        <form @submit.prevent="saveThuocTinh">
          <div class="modal-header">
            <div>
              <h5 class="modal-title">{{ formThuocTinh.maThuocTinhPhuKien ? 'Cập nhật thuộc tính' : 'Thêm thuộc tính mới' }}</h5>
              <div class="small text-muted mt-1">Thuộc SKU: <code class="ms-1">{{ currentBienTheSKU || '—' }}</code></div>
            </div>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">Tên thuộc tính (VD: Màu sắc)</label>
              <input v-model="formThuocTinh.tenThuocTinh" type="text" class="form-control" required />
            </div>
            <div class="mb-3">
              <label class="form-label">Giá trị thuộc tính (VD: Đỏ)</label>
              <input v-model="formThuocTinh.giaTriThuocTinh" type="text" class="form-control" required />
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Đóng</button>
            <button type="submit" class="btn btn-primary">Lưu thay đổi</button>
          </div>
        </form>
      </div>
    </div>
  </div>

  <div class="modal fade" id="notifyModal" tabindex="-1" ref="notifyModalRef">
    <div class="modal-dialog modal-sm modal-dialog-centered">
      <div class="modal-content" :style="notifyGradientStyle">
        <div class="modal-header border-0 text-white">
          <h5 class="modal-title">
            {{ notify.type === 'success' ? 'Thành công' : 'Lỗi' }}
          </h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body text-white">
          <p class="mb-2">{{ notify.message }}</p>
          <div class="small">Tự đóng sau: <strong>{{ notify.secondsLeft }}</strong>s</div>
          <div class="progress mt-2" style="height: 6px;">
            <div class="progress-bar" role="progressbar"
                 :style="{ width: notifyProgress + '%' }"
                 :aria-valuenow="notifyProgress" aria-valuemin="0" aria-valuemax="100"></div>
          </div>
        </div>
        <div class="modal-footer border-0">
          <button type="button" class="btn btn-light btn-sm" data-bs-dismiss="modal">Đóng ngay</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, h } from "vue";
import { Modal } from 'bootstrap';
import {
  fetchAllAdminAccessories,
  createAdminAccessory,
  updateAdminAccessory,
  deleteAdminAccessory,
  deleteAdminAccessoryVariant,
  deleteAdminAccessoryAttribute,
  fetchDanhMucPhuKien,
} from "@/service/api";
import StatusToggle from '@/components/StatusToggle.vue';

// Sort icon component đã cập nhật
const SortIcon = ({ active, dir }) => {
  if (!active) return h('i', { class: 'bi bi-arrow-down-up ms-1 text-black-50', style: 'font-size: 0.8em;' });
  return dir === 'asc'
    ? h('i', { class: 'bi bi-sort-up ms-1 text-primary' })
    : h('i', { class: 'bi bi-sort-down ms-1 text-primary' });
};

// Data
const phuKiens = ref([]);
const allAccessoryCategories = ref([]);

// UI state
const query = ref("");
const brandFilter = ref("");
const categoryFilter = ref("");
const statusFilter = ref("");
const sortBy = ref("tenPhuKien");
const sortDir = ref("asc");
const isSaving = ref(false);
const loadingStates = ref({});

// Computed properties
const totalPhuKiens = computed(() => filtered.value.length);
const brands = computed(() => Array.from(new Set(phuKiens.value.map(pk => pk.thuongHieu || ""))).sort());
const categoryOptions = computed(() => {
  return allAccessoryCategories.value.map(cat => ({
    value: cat.maDanhMucPhuKien,
    label: cat.tenDanhMucPhuKien,
  })).sort((a, b) => a.label.localeCompare(b.label));
});
const displayDanhMuc = (pk) => pk.tenDanhMucPhuKien || (pk.maDanhMucPhuKien ? `#${pk.maDanhMucPhuKien}` : '—');

// Search & Filter
const normalized = (v) => (v ?? "").toString().toLowerCase();
const filtered = computed(() => {
  return phuKiens.value.filter(pk => {
    const q = normalized(query.value);
    const matchQuery = !q ||
      normalized(pk.tenPhuKien).includes(q) ||
      normalized(pk.maPhuKien).toString().includes(q) ||
      normalized(pk.thuongHieu).includes(q) ||
      (pk.bienThePhuKienList || []).some(btpk => normalized(btpk.maSKUPhuKien).includes(q));
    
    const matchBrand = !brandFilter.value || pk.thuongHieu === brandFilter.value;
    const matchCategory = !categoryFilter.value || pk.maDanhMucPhuKien === categoryFilter.value;
    const matchStatus = statusFilter.value === "" || pk.trangThai === Number(statusFilter.value);
    
    return matchQuery && matchBrand && matchCategory && matchStatus;
  });
});

// Sort
const sorted = computed(() => {
  return [...filtered.value].sort((a, b) => {
    const va = a[sortBy.value];
    const vb = b[sortBy.value];
    const modifier = sortDir.value === 'asc' ? 1 : -1;
    if (va === null || va === undefined) return 1 * modifier;
    if (vb === null || vb === undefined) return -1 * modifier;
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * modifier;
    return normalized(va).localeCompare(normalized(vb)) * modifier;
  });
});

const toggleSort = (key) => {
  if (sortBy.value === key) {
    sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc';
  } else {
    sortBy.value = key;
    sortDir.value = 'asc';
  }
};

// Pagination
const page = ref(1);
const pageSize = ref(8);
const pageStart = computed(() => (page.value - 1) * pageSize.value);
const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize.value)));
const paginated = computed(() => {
    if (page.value > totalPages.value) page.value = totalPages.value;
    return sorted.value.slice(pageStart.value, pageStart.value + pageSize.value)
});
const expanded = ref(new Set());
const toggleExpand = (id) => {
  if (expanded.value.has(id)) expanded.value.delete(id);
  else expanded.value.add(id);
};

// Modals setup
const phuKienModalRef = ref(null);
let phuKienModal = null;
const bienTheModalRef = ref(null);
let bienTheModal = null;
const thuocTinhModalRef = ref(null);
let thuocTinhModal = null;

// Form States
const initialPhuKienState = { maPhuKien: null, tenPhuKien: "", moTa: "", trangThai: 1, maDanhMucPhuKien: '', maSanPham: null, thuongHieu: "", bienThePhuKienList: [] };
const formPhuKien = ref({ ...initialPhuKienState });

const initialBienTheState = { maSKUPhuKien: '', originalMaSKU: null, gia: 0, soLuong: 0, trangThai: 1, thuocTinhPhuKienList: [] };
const formBienThe = ref({ ...initialBienTheState });
const parentPhuKien = ref({});

const initialThuocTinhState = { maThuocTinhPhuKien: null, tenThuocTinh: '', giaTriThuocTinh: '' };
const formThuocTinh = ref({ ...initialThuocTinhState });
const currentBienTheSKU = ref(null);

// Modal Openers
const openPhuKienModal = (pk = null) => {
  formPhuKien.value = pk ? JSON.parse(JSON.stringify(pk)) : { ...initialPhuKienState };
  phuKienModal.show();
};
const openBienTheModal = (pk, btpk = null) => {
  parentPhuKien.value = pk;
  formBienThe.value = btpk ? JSON.parse(JSON.stringify({ ...btpk, originalMaSKU: btpk.maSKUPhuKien })) : { ...initialBienTheState };
  bienTheModal.show();
};
const openThuocTinhModal = (pk, btpk, ttpk = null) => {
  parentPhuKien.value = pk;
  currentBienTheSKU.value = btpk.maSKUPhuKien;
  formThuocTinh.value = ttpk ? JSON.parse(JSON.stringify(ttpk)) : { ...initialThuocTinhState };
  thuocTinhModal.show();
};

// LOGIC MODAL THÔNG BÁO ĐÃ CẬP NHẬT
const notifyModalRef = ref(null);
let notifyModal = null;
const notify = ref({ type: 'success', message: '', secondsLeft: 5 });
let notifyTimer = null;
const notifyDuration = 5;
const notifyProgress = computed(() => (notify.value.secondsLeft / notifyDuration) * 100);
const notifyGradientStyle = computed(() => {
  const [start, end] = notify.value.type === 'success' ? ['#4caf50', '#2e7d32'] : ['#f44336', '#b71c1c'];
  return { background: `linear-gradient(135deg, ${start}, ${end})`, color: '#fff' };
});

const showNotify = (type, message) => {
  notify.value = { type, message, secondsLeft: notifyDuration };
  notifyModal.show();
  clearInterval(notifyTimer);
  notifyTimer = setInterval(() => {
    notify.value.secondsLeft--;
    if (notify.value.secondsLeft <= 0) {
      clearInterval(notifyTimer);
      notifyModal.hide();
    }
  }, 1000);
};

// API Calls
const loadPhuKiens = async () => {
  try {
    phuKiens.value = await fetchAllAdminAccessories();
    allAccessoryCategories.value = await fetchDanhMucPhuKien();
  } catch (error) {
    console.error("Lỗi khi tải dữ liệu:", error);
    showNotify('error', 'Không thể tải dữ liệu từ máy chủ.');
  }
};
const reloadPage = () => { window.location.reload(); };

const savePhuKien = async () => {
  try {
    const payload = formPhuKien.value;
    const isUpdate = !!payload.maPhuKien;
    if (isUpdate) {
      const updated = await updateAdminAccessory(payload.maPhuKien, payload);
      const index = phuKiens.value.findIndex(p => p.maPhuKien === updated.maPhuKien);
      if (index !== -1) phuKiens.value[index] = updated;
    } else {
      const created = await createAdminAccessory(payload);
      phuKiens.value.unshift(created);
    }
    phuKienModal.hide();
    showNotify('success', `${isUpdate ? 'Cập nhật' : 'Thêm mới'} phụ kiện thành công.`);
  } catch(error) {
    console.error("Lỗi khi lưu phụ kiện:", error);
    showNotify('error', 'Lưu phụ kiện thất bại.');
  }
};

const saveBienThe = async () => {
  isSaving.value = true;
  try {
    const accessoryToUpdate = phuKiens.value.find(p => p.maPhuKien === parentPhuKien.value.maPhuKien);
    if (!accessoryToUpdate) throw new Error("Không tìm thấy phụ kiện cha!");
    const { originalMaSKU, ...variantData } = formBienThe.value;
    const payload = JSON.parse(JSON.stringify(accessoryToUpdate));
    if (originalMaSKU) {
      const variantIndex = payload.bienThePhuKienList.findIndex(v => v.maSKUPhuKien === originalMaSKU);
      if (variantIndex !== -1) {
        const oldThuocTinhList = payload.bienThePhuKienList[variantIndex].thuocTinhPhuKienList;
        payload.bienThePhuKienList[variantIndex] = { ...variantData, thuocTinhPhuKienList: oldThuocTinhList || [] };
      }
    } else {
      if (!payload.bienThePhuKienList) payload.bienThePhuKienList = [];
      if (payload.bienThePhuKienList.some(v => v.maSKUPhuKien === variantData.maSKUPhuKien)) {
          showNotify('error', `Mã SKU [${variantData.maSKUPhuKien}] đã tồn tại.`);
          isSaving.value = false;
          return;
      }
      payload.bienThePhuKienList.push(variantData);
    }
    const updated = await updateAdminAccessory(payload.maPhuKien, payload);
    const index = phuKiens.value.findIndex(p => p.maPhuKien === updated.maPhuKien);
    if (index !== -1) phuKiens.value[index] = updated;
    bienTheModal.hide();
    showNotify('success', 'Lưu biến thể thành công.');
  } catch(error) {
    console.error("Lỗi khi lưu biến thể:", error);
    showNotify('error', 'Lưu biến thể thất bại.');
  } finally {
    isSaving.value = false;
  }
};

const saveThuocTinh = async () => {
  try {
    const accessoryToUpdate = phuKiens.value.find(p => p.maPhuKien === parentPhuKien.value.maPhuKien);
    if (!accessoryToUpdate) throw new Error("Không tìm thấy phụ kiện cha!");
    const payload = JSON.parse(JSON.stringify(accessoryToUpdate));
    const variantToUpdate = payload.bienThePhuKienList.find(v => v.maSKUPhuKien === currentBienTheSKU.value);
    if (!variantToUpdate) throw new Error("Không tìm thấy biến thể cha!");
    const attributeData = formThuocTinh.value;
    if (!variantToUpdate.thuocTinhPhuKienList) variantToUpdate.thuocTinhPhuKienList = [];
    if (attributeData.maThuocTinhPhuKien) {
      const attrIndex = variantToUpdate.thuocTinhPhuKienList.findIndex(a => a.maThuocTinhPhuKien === attributeData.maThuocTinhPhuKien);
      if (attrIndex !== -1) variantToUpdate.thuocTinhPhuKienList[attrIndex] = attributeData;
    } else {
      variantToUpdate.thuocTinhPhuKienList.push(attributeData);
    }
    const updated = await updateAdminAccessory(payload.maPhuKien, payload);
    const index = phuKiens.value.findIndex(p => p.maPhuKien === updated.maPhuKien);
    if (index !== -1) phuKiens.value[index] = updated;
    thuocTinhModal.hide();
    showNotify('success', 'Lưu thuộc tính thành công.');
  } catch (error) {
    console.error("Lỗi khi lưu thuộc tính:", error);
    showNotify('error', 'Lưu thuộc tính thất bại.');
  }
};

const updatePhuKienStatus = async (accessory, newStatusBool) => {
  const loadingKey = `accessory-${accessory.maPhuKien}`;
  loadingStates.value[loadingKey] = true;
  try {
    const payload = { ...accessory, trangThai: newStatusBool ? 1 : 0 };
    const updated = await updateAdminAccessory(accessory.maPhuKien, payload);
    const index = phuKiens.value.findIndex(p => p.maPhuKien === updated.maPhuKien);
    if (index !== -1) phuKiens.value[index] = updated;
    showNotify('success', `Cập nhật trạng thái thành công.`);
  } catch (error) {
    console.error("Lỗi cập nhật trạng thái phụ kiện:", error);
    showNotify('error', 'Cập nhật trạng thái thất bại.');
  } finally {
    loadingStates.value[loadingKey] = false;
  }
};

const updateBienTheStatus = async (parentAccessory, variant, newStatusBool) => {
  const loadingKey = `variant-${variant.maSKUPhuKien}`;
  loadingStates.value[loadingKey] = true;
  try {
    const payload = JSON.parse(JSON.stringify(parentAccessory));
    const variantToUpdate = payload.bienThePhuKienList.find(v => v.maSKUPhuKien === variant.maSKUPhuKien);
    if (variantToUpdate) variantToUpdate.trangThai = newStatusBool ? 1 : 0;
    const updated = await updateAdminAccessory(payload.maPhuKien, payload);
    const index = phuKiens.value.findIndex(p => p.maPhuKien === updated.maPhuKien);
    if (index !== -1) phuKiens.value[index] = updated;
    showNotify('success', `Cập nhật trạng thái biến thể thành công.`);
  } catch(error) {
    console.error("Lỗi cập nhật trạng thái biến thể:", error);
    showNotify('error', 'Cập nhật trạng thái thất bại.');
  } finally {
    loadingStates.value[loadingKey] = false;
  }
};

const removePhuKien = async (id) => {
  if (confirm(`Bạn chắc chắn muốn xóa phụ kiện có mã [${id}]?`)) {
    try {
      await deleteAdminAccessory(id);
      await loadPhuKiens();
      showNotify('success', 'Xóa phụ kiện thành công.');
    } catch(error) {
      console.error("Lỗi khi xóa phụ kiện:", error);
      showNotify('error', 'Xóa phụ kiện thất bại.');
    }
  }
};
const removeBienThe = async (sku) => {
  if (confirm(`Bạn chắc chắn muốn xóa biến thể có SKU [${sku}]?`)) {
    try {
      await deleteAdminAccessoryVariant(sku);
      await loadPhuKiens();
      showNotify('success', 'Xóa biến thể thành công.');
    } catch(error) {
      console.error("Lỗi khi xóa biến thể:", error);
      showNotify('error', 'Xóa biến thể thất bại.');
    }
  }
};
const removeThuocTinh = async (id) => {
  if (confirm(`Bạn chắc chắn muốn xóa thuộc tính này?`)) {
    try {
      await deleteAdminAccessoryAttribute(id);
      await loadPhuKiens();
      showNotify('success', 'Xóa thuộc tính thành công.');
    } catch(error) {
      console.error("Lỗi khi xóa thuộc tính:", error);
      showNotify('error', 'Xóa thuộc tính thất bại.');
    }
  }
};

onMounted(() => {
  loadPhuKiens();
  phuKienModal = new Modal(phuKienModalRef.value);
  bienTheModal = new Modal(bienTheModalRef.value);
  thuocTinhModal = new Modal(thuocTinhModalRef.value);
  // Cập nhật khởi tạo modal
  notifyModal = new Modal(notifyModalRef.value, { backdrop: 'static' });
});
</script>

<style scoped>
.product-row { cursor: pointer; transition: background-color 0.15s ease-in-out; }
.product-row:hover { background-color: var(--bs-table-hover-bg); }
.product-row.product-row-expanded { background-color: var(--bs-primary-bg-subtle); --bs-table-accent-bg: var(--bs-primary-bg-subtle); }
.variant-container-wrapper { background-color: #f8f9fa; border-bottom: 1px solid var(--bs-border-color-translucent); border-top: 1px solid var(--bs-border-color-translucent); }
.table > :not(caption) > * > * { vertical-align: middle; }
.progress-bar { transition: width 0.3s ease-in-out !important; }
</style>