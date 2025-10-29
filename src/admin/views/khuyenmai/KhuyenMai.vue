<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { 
  fetchAllKhuyenMai, createKhuyenMai, updateKhuyenMai, deleteKhuyenMai,
  fetchAllProductVariants, fetchAppliedVariantsForKhuyenMai, applyKhuyenMaiToVariants
} from '@/service/api';

// === STATE ===
const khuyenMaiList = ref([]);
const allVariants = ref([]);
const loading = ref({ list: true, variants: false });
const isSaving = ref(false);
const isModalVisible = ref(false);
const isEditing = ref(false);
const initialFormState = {
  maKhuyenMai: null, tenKhuyenMai: '', moTa: '', loaiGiam: 1,
  giaTriGiam: 0.1, ngayBatDau: '', ngayKetThuc: '', trangThai: 1,
};
const currentKhuyenMaiInForm = ref({ ...initialFormState });
const formErrors = ref({});
const selectedKhuyenMai = ref(null);
const appliedSkus = ref(new Set());
const dirtySkus = ref(false);
const searchQuery = ref('');
const notification = ref({ show: false, message: '', type: 'success' });
const expandedCategories = ref(new Set());

// === COMPUTED ===
const giaTriGiamProps = computed(() => {
  if (currentKhuyenMaiInForm.value.loaiGiam === 1) {
    return { min: 0.01, max: 1, step: 0.01, placeholder: 'VD: 0.1 cho 10%' };
  }
  return { min: 0, step: 1000, placeholder: 'Nhập số tiền giảm' };
});

const filteredVariants = computed(() => {
  if (!searchQuery.value) {
    return allVariants.value;
  }
  const lowerCaseQuery = searchQuery.value.toLowerCase().trim();
  return allVariants.value.filter(variant => 
    variant.tenHienThi.toLowerCase().includes(lowerCaseQuery) ||
    variant.maSKU.toLowerCase().includes(lowerCaseQuery)
  );
});

const groupedVariants = computed(() => {
  return filteredVariants.value.reduce((groups, variant) => {
    const parts = variant.tenHienThi.split(' - ');
    const category = parts[0] || 'Chưa phân loại';
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(variant);
    return groups;
  }, {});
});

const isCategorySelected = (category) => {
    const categoryVariants = groupedVariants.value[category];
    if (!categoryVariants || categoryVariants.length === 0) return false;
    return categoryVariants.every(variant => appliedSkus.value.has(variant.maSKU));
};

// === LOGIC ===
const toggleCategory = (category) => {
  if (expandedCategories.value.has(category)) {
    expandedCategories.value.delete(category);
  } else {
    expandedCategories.value.add(category);
  }
};

watch(searchQuery, (newQuery) => {
  // Khi người dùng tìm kiếm, tự động mở các danh mục có kết quả
  if (newQuery.trim()) {
    expandedCategories.value = new Set(Object.keys(groupedVariants.value));
  }
});

watch(isModalVisible, (isVisible) => {
    if (!isVisible) {
        formErrors.value = {};
    }
});


// === API & DATA LOGIC ===
const loadInitialData = async () => {
  loading.value.list = true;
  try {
    const [khuyenMaiRes, variantsRes] = await Promise.all([
      fetchAllKhuyenMai(),
      fetchAllProductVariants(),
    ]);
    khuyenMaiList.value = khuyenMaiRes;
    allVariants.value = variantsRes;
    if (khuyenMaiList.value.length > 0) {
      await selectKhuyenMai(khuyenMaiList.value[0]);
    }
  } catch (error) {
    showNotification("Không thể tải dữ liệu từ server.", 'error');
  } finally {
    loading.value.list = false;
  }
};

onMounted(loadInitialData);

const selectKhuyenMai = async (km) => {
    if (dirtySkus.value && !confirm('Bạn có thay đổi chưa lưu. Bạn có muốn bỏ qua không?')) return;
    selectedKhuyenMai.value = km;
    loading.value.variants = true;
    try {
        const skus = await fetchAppliedVariantsForKhuyenMai(km.maKhuyenMai);
        appliedSkus.value = new Set(skus);
        dirtySkus.value = false;
        searchQuery.value = '';
        expandedCategories.value = new Set();
    } catch (error) {
        showNotification('Lỗi khi tải danh sách sản phẩm áp dụng.', 'error');
    } finally {
        loading.value.variants = false;
    }
};

// === FORM & MODAL LOGIC ===
const openAddModal = () => {
  isEditing.value = false;
  currentKhuyenMaiInForm.value = { ...initialFormState, ngayBatDau: formatDateForInput(new Date()) };
  isModalVisible.value = true;
};

const openEditModal = (km) => {
  isEditing.value = true;
  currentKhuyenMaiInForm.value = { 
    ...km,
    ngayBatDau: formatDateForInput(km.ngayBatDau),
    ngayKetThuc: formatDateForInput(km.ngayKetThuc),
  };
  isModalVisible.value = true;
};
const closeModal = () => isModalVisible.value = false;

const validateForm = () => {
    const errors = {};
    const form = currentKhuyenMaiInForm.value;

    if (!form.tenKhuyenMai?.trim()) errors.tenKhuyenMai = "Tên khuyến mại không được để trống.";
    if (!form.ngayBatDau) errors.ngayBatDau = "Ngày bắt đầu không được để trống.";
    if (!form.ngayKetThuc) errors.ngayKetThuc = "Ngày kết thúc không được để trống.";
    else if (form.ngayKetThuc < form.ngayBatDau) errors.ngayKetThuc = "Ngày kết thúc không được nhỏ hơn ngày bắt đầu.";

    const giaTriGiam = parseFloat(form.giaTriGiam);
    if (isNaN(giaTriGiam) || giaTriGiam < 0) errors.giaTriGiam = "Giá trị giảm không hợp lệ.";
    else if (form.loaiGiam === 1 && (giaTriGiam <= 0 || giaTriGiam > 1)) {
        errors.giaTriGiam = "Giá trị giảm (%) phải là số thập phân trong khoảng (0, 1].";
    }
    
    formErrors.value = errors;
    return Object.keys(errors).length === 0;
};


// === CRUD OPERATIONS ===
const handleSave = async () => {
  if (!validateForm()) return;

  isSaving.value = true;
  const form = currentKhuyenMaiInForm.value;
  const payload = { 
    ...form, 
    giaTriGiam: parseFloat(form.giaTriGiam),
    ngayBatDau: `${form.ngayBatDau}T00:00:00`,
    ngayKetThuc: `${form.ngayKetThuc}T23:59:59`,
  };
  try {
    if (isEditing.value) {
      await updateKhuyenMai(payload.maKhuyenMai, payload);
    } else {
      await createKhuyenMai(payload);
    }
    showNotification(isEditing.value ? "Cập nhật thành công!" : "Thêm mới thành công!");
    closeModal();
    loadInitialData();
  } catch (error) {
    showNotification(error.response?.data?.message || "Đã có lỗi xảy ra.", 'error');
  } finally {
    isSaving.value = false;
  }
};

const handleApplyChanges = async () => {
    if (!selectedKhuyenMai.value || selectedKhuyenMai.value.trangThai === 0) {
        showNotification("Khuyến mại đang tạm dừng, không thể lưu thay đổi.", 'error');
        return;
    }
    isSaving.value = true;
    try {
        const skuList = Array.from(appliedSkus.value);
        await applyKhuyenMaiToVariants(selectedKhuyenMai.value.maKhuyenMai, skuList);
        showNotification("Cập nhật danh sách sản phẩm thành công!");
        dirtySkus.value = false;
    } catch (error) {
        showNotification("Có lỗi xảy ra khi cập nhật.", 'error');
    } finally {
        isSaving.value = false;
    }
};

const handleDelete = async (km) => {
  if (confirm(`Bạn có chắc chắn muốn xóa khuyến mại "${km.tenKhuyenMai}" không?`)) {
    try {
      await deleteKhuyenMai(km.maKhuyenMai);
      showNotification("Xóa khuyến mại thành công!");
      await loadInitialData();
    } catch (error) {
      showNotification("Không thể xóa khuyến mại.", 'error');
    }
  }
};

const handleVariantToggle = (sku) => {
    if (appliedSkus.value.has(sku)) {
        appliedSkus.value.delete(sku);
    } else {
        appliedSkus.value.add(sku);
    }
    dirtySkus.value = true;
};

const toggleSelectCategory = (category) => {
    const categoryVariants = groupedVariants.value[category];
    if (!categoryVariants) return;

    const shouldSelectAll = !isCategorySelected(category);
    categoryVariants.forEach(variant => {
        if (shouldSelectAll) {
            appliedSkus.value.add(variant.maSKU);
        } else {
            appliedSkus.value.delete(variant.maSKU);
        }
    });
    dirtySkus.value = true;
};

// === UTILS ===
const showNotification = (message, type = 'success') => {
  notification.value = { show: true, message, type };
  setTimeout(() => { notification.value.show = false; }, 3000);
};

const formatDate = (d) => d ? new Intl.DateTimeFormat('vi-VN').format(new Date(d)) : '';
const formatDateForInput = (d) => d ? new Date(d).toISOString().split('T')[0] : '';
const formatValue = (v, t) => {
    if (t === 1) return `${(v * 100).toFixed(0)}%`;
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(v);
};
const formatCurrency = (value) => {
  if (value == null) return '';
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
};
</script>

<template>
  <transition name="fade">
    <div v-if="notification.show" :class="['notification', notification.type]">
      {{ notification.message }}
    </div>
  </transition>

  <div class="page-container">
    <div class="panel promotions-panel">
      <header class="panel-header">
        <h2>Chương trình khuyến mại</h2>
        <button @click="openAddModal" class="btn btn-primary">
          <i class="fas fa-plus"></i> Thêm mới
        </button>
      </header>
      <div v-if="loading.list" class="loading-overlay"><i class="fas fa-spinner fa-spin"></i> Đang tải...</div>
      <div v-else-if="khuyenMaiList.length === 0" class="placeholder">
        <i class="fas fa-tags"></i>
        <span>Chưa có chương trình nào.</span>
      </div>
      <ul v-else class="item-list">
        <li v-for="km in khuyenMaiList" :key="km.maKhuyenMai" 
            @click="selectKhuyenMai(km)"
            :class="{ active: selectedKhuyenMai?.maKhuyenMai === km.maKhuyenMai }">
          
          <div class="card-content">
            <div class="card-header">
                <span class="item-title">{{ km.tenKhuyenMai }}</span>
                 <span :class="['status-badge', km.trangThai === 1 ? 'status-active' : 'status-inactive']">
                    {{ km.trangThai === 1 ? 'Hoạt động' : 'Tạm dừng' }}
                </span>
            </div>
            <p class="card-description">{{ km.moTa }}</p>
            <div class="card-footer">
                <div class="discount-value">
                    <i class="fas fa-tag"></i>
                    <span>{{ formatValue(km.giaTriGiam, km.loaiGiam) }}</span>
                </div>
                 <div class="detail-item">
                    <i class="far fa-calendar-alt"></i>
                    <span>{{ formatDate(km.ngayBatDau) }} - {{ formatDate(km.ngayKetThuc) }}</span>
                </div>
            </div>
          </div>
          <div class="card-actions">
            <button @click.stop="openEditModal(km)" class="btn-icon" title="Sửa"><i class="fas fa-edit"></i></button>
            <button @click.stop="handleDelete(km)" class="btn-icon danger" title="Xóa"><i class="fas fa-trash-alt"></i></button>
          </div>
        </li>
      </ul>
    </div>

    <div class="panel variants-panel">
      <header class="panel-header sticky-header">
        <h2 class="variants-title">
          Sản phẩm áp dụng
          <strong v-if="selectedKhuyenMai">: {{ selectedKhuyenMai.tenKhuyenMai }}</strong>
        </h2>
        <button v-if="dirtySkus" @click="handleApplyChanges" class="btn btn-success" :disabled="isSaving || selectedKhuyenMai?.trangThai === 0">
            <i v-if="isSaving" class="fas fa-spinner fa-spin"></i>
            <span v-else>Lưu thay đổi</span>
        </button>
      </header>
      <div v-if="loading.variants" class="loading-overlay"><i class="fas fa-spinner fa-spin"></i> Đang tải...</div>
      <div v-else-if="!selectedKhuyenMai" class="placeholder">
          <i class="fas fa-hand-pointer"></i>
          <span>Chọn một khuyến mại để xem sản phẩm.</span>
      </div>
      <div v-else class="variants-content">
        <div class="search-container">
            <i class="fas fa-search search-icon"></i>
            <input type="text" v-model="searchQuery" placeholder="Tìm theo tên sản phẩm hoặc SKU..." class="search-input">
        </div>

        <div class="variant-list-wrapper">
          <div v-if="selectedKhuyenMai.trangThai === 0" class="inactive-overlay">
            <div class="overlay-content">
              <i class="fas fa-lock"></i>
              <span>Khuyến mại đang tạm dừng, không thể chỉnh sửa.</span>
            </div>
          </div>
          
          <div class="variant-list">
            <div v-if="Object.keys(groupedVariants).length === 0" class="placeholder small">
                {{ searchQuery ? 'Không tìm thấy sản phẩm nào.' : 'Không có sản phẩm.' }}
            </div>
            
            <div v-for="(variants, category) in groupedVariants" :key="category" class="category-group">
                <h4 class="category-header" @click.self="toggleCategory(category)">
                    <div class="category-title">
                        <input 
                            type="checkbox"
                            class="category-checkbox"
                            :checked="isCategorySelected(category)"
                            @change="toggleSelectCategory(category)"
                            :disabled="selectedKhuyenMai.trangThai === 0"
                        />
                        <span @click="toggleCategory(category)">{{ category }} ({{ variants.length }})</span>
                    </div>
                    <i :class="['fas', 'category-chevron', expandedCategories.has(category) ? 'fa-chevron-down' : 'fa-chevron-right']" @click="toggleCategory(category)"></i>
                </h4>
                <transition name="list-fade">
                    <div v-if="expandedCategories.has(category)" class="variant-items-container">
                        <div v-for="variant in variants" :key="variant.maSKU" class="variant-item">
                            <input 
                                type="checkbox" 
                                :id="variant.maSKU"
                                :checked="appliedSkus.has(variant.maSKU)"
                                @change="handleVariantToggle(variant.maSKU)"
                                :disabled="selectedKhuyenMai.trangThai === 0"
                            >
                            <label :for="variant.maSKU">
                                <div class="variant-info">
                                    <span class="variant-name">{{ variant.tenHienThi.split(' - ').slice(1).join(' - ') }}</span>
                                    <span class="variant-sku">{{ variant.maSKU }}</span>
                                </div>
                                <div class="variant-pricing">
                                     <span class="current-price">
                                        {{ formatCurrency(variant.gia) }}
                                    </span>
                                    <s class="original-price" v-if="variant.gia !== variant.giaKhongKhuyenMai">
                                        {{ formatCurrency(variant.giaKhongKhuyenMai) }}
                                    </s>
                                </div>
                            </label>
                        </div>
                    </div>
                </transition>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  
  <transition name="modal-fade">
    <div v-if="isModalVisible" class="modal-overlay" @click.self="closeModal">
        <div class="modal-content">
        <h2 class="modal-title">{{ isEditing ? 'Chỉnh Sửa Khuyến Mại' : 'Thêm Khuyến Mại Mới' }}</h2>
        <form @submit.prevent="handleSave">
            <div class="form-group">
                <label for="tenKM">Tên khuyến mại</label>
                <input id="tenKM" type="text" v-model="currentKhuyenMaiInForm.tenKhuyenMai" @input="formErrors.tenKhuyenMai = ''" />
                <div v-if="formErrors.tenKhuyenMai" class="error-message">{{ formErrors.tenKhuyenMai }}</div>
            </div>
            <div class="form-group">
                <label for="moTaKM">Mô tả</label>
                <textarea id="moTaKM" v-model="currentKhuyenMaiInForm.moTa" rows="2"></textarea>
            </div>
            <div class="form-row">
                <div class="form-group half-width">
                    <label for="loaiGiam">Loại giảm</label>
                    <select id="loaiGiam" v-model.number="currentKhuyenMaiInForm.loaiGiam">
                        <option :value="1">Giảm theo %</option>
                        <option :value="0">Giảm tiền (VND)</option>
                    </select>
                </div>
                <div class="form-group half-width">
                    <label for="giaTriGiam">Giá trị giảm</label>
                    <input id="giaTriGiam" type="number" 
                           :min="giaTriGiamProps.min" :max="giaTriGiamProps.max" :step="giaTriGiamProps.step"
                           :placeholder="giaTriGiamProps.placeholder"
                           v-model.number="currentKhuyenMaiInForm.giaTriGiam" @input="formErrors.giaTriGiam = ''" />
                    <div v-if="formErrors.giaTriGiam" class="error-message">{{ formErrors.giaTriGiam }}</div>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group half-width">
                    <label for="ngayBatDau">Ngày bắt đầu</label>
                    <input id="ngayBatDau" type="date" v-model="currentKhuyenMaiInForm.ngayBatDau" @input="formErrors.ngayBatDau = ''" />
                    <div v-if="formErrors.ngayBatDau" class="error-message">{{ formErrors.ngayBatDau }}</div>
                </div>
                <div class="form-group half-width">
                    <label for="ngayKetThuc">Ngày kết thúc</label>
                    <input id="ngayKetThuc" type="date" v-model="currentKhuyenMaiInForm.ngayKetThuc" @input="formErrors.ngayKetThuc = ''" />
                    <div v-if="formErrors.ngayKetThuc" class="error-message">{{ formErrors.ngayKetThuc }}</div>
                </div>
            </div>
            <div class="form-group">
                <label>Trạng thái</label>
                <div class="status-toggle-container">
                    <label class="switch">
                        <input type="checkbox" 
                               :checked="currentKhuyenMaiInForm.trangThai === 1"
                               @change="currentKhuyenMaiInForm.trangThai = $event.target.checked ? 1 : 0">
                        <span class="slider round"></span>
                    </label>
                    <span class="status-text">{{ currentKhuyenMaiInForm.trangThai === 1 ? 'Đang hoạt động' : 'Tạm dừng' }}</span>
                </div>
            </div>
            <div class="form-actions">
                <button type="button" @click="closeModal" class="btn btn-secondary">Hủy</button>
                <button type="submit" class="btn btn-success" :disabled="isSaving">
                    <i v-if="isSaving" class="fas fa-spinner fa-spin"></i>
                    <span>{{ isSaving ? 'Đang lưu...' : 'Lưu Lại' }}</span>
                </button>
            </div>
        </form>
        </div>
    </div>
  </transition>
</template>






<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap');
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css');

/* === BẢNG MÀU MỚI: AURORA GLASS THEME === */
:root {
  --primary-color: #8A2BE2;      /* BlueViolet */
  --success-color: #39FF14;     /* Neon Green */
  --danger-color: #FF2D55;       /* Fiesta Pink */

  --bg-color-start: #1D2B64;
  --bg-color-end: #000000;

  --glass-bg: rgba(28, 37, 60, 0.6);
  --glass-border: rgba(255, 255, 255, 0.1);

  --text-primary: #FFFFFF;
  --text-secondary: #B0B8C4;
  --text-light: #7A899E;

  --shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
  --border-radius: 16px; /* Bo tròn mềm mại hơn */

  --font-family: 'Be Vietnam Pro', sans-serif;
}

/* === NỀN CỰC QUANG CHUYỂN ĐỘNG === */
.page-container {
  background: linear-gradient(45deg, var(--bg-color-start), var(--bg-color-end));
  position: relative;
  overflow: hidden; /* Chứa các đốm sáng */
  z-index: 1;
}

.page-container::before,
.page-container::after {
  content: '';
  position: absolute;
  z-index: -1;
  border-radius: 50%;
  filter: blur(100px);
  opacity: 0.5;
}

.page-container::before {
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, var(--primary-color), transparent 70%);
  top: -10%;
  left: -10%;
  animation: move-glow-1 15s infinite alternate ease-in-out;
}

.page-container::after {
  width: 350px;
  height: 350px;
  background: radial-gradient(circle, var(--success-color), transparent 70%);
  bottom: -15%;
  right: -5%;
  animation: move-glow-2 18s infinite alternate ease-in-out;
}

@keyframes move-glow-1 {
  from { transform: translate(-10%, -10%) rotate(0deg); }
  to { transform: translate(20%, 30%) rotate(360deg); }
}

@keyframes move-glow-2 {
  from { transform: translate(10%, 10%) rotate(0deg); }
  to { transform: translate(-20%, -30%) rotate(-360deg); }
}

/* === Bố cục Tổng thể & Hiệu ứng KÍNH MỜ === */
.page-container {
  display: flex;
  height: calc(100vh - 4rem);
  gap: 1.5rem;
  padding: 1.5rem;
  font-family: var(--font-family);
  color: var(--text-primary);
}

.panel {
  display: flex;
  flex-direction: column;
  background: var(--glass-bg);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-radius: var(--border-radius);
  border: 1px solid var(--glass-border);
  box-shadow: var(--shadow);
  overflow: hidden;
  transition: all 0.3s ease;
}

.promotions-panel { flex: 4; min-width: 450px; }
.variants-panel { flex: 3; }

.panel-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 1rem 1.5rem;
  flex-shrink: 0;
  border-bottom: 1px solid var(--glass-border);
}

.sticky-header {
  position: sticky; top: 0; z-index: 2;
  background: rgba(28, 37, 60, 0.7); /* Đậm hơn khi cuộn */
  backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
}

.panel-header h2 { margin: 0; font-size: 1.2rem; font-weight: 600; text-shadow: 0 1px 3px rgba(0,0,0,0.2); }
.variants-title strong { color: var(--primary-color); }

.loading-overlay, .placeholder {
  display: flex; flex-direction: column; justify-content: center;
  align-items: center; gap: 1rem; height: 100%; color: var(--text-secondary);
  text-align: center; padding: 1rem;
}
.placeholder i { font-size: 3rem; opacity: 0.3; }

/* === Danh sách Khuyến mại === */
.item-list { list-style: none; padding: 1rem; margin: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 1rem; }

.item-list li {
  display: flex; border: 1px solid transparent; border-left: 3px solid transparent;
  border-radius: var(--border-radius); cursor: pointer;
  background: rgba(255, 255, 255, 0.05);
  transition: all 0.3s ease-in-out;
}
.item-list li:hover {
  transform: translateY(-5px) scale(1.02);
  background: rgba(255, 255, 255, 0.1);
  border-color: var(--primary-color);
  box-shadow: 0 0 20px rgba(138, 43, 226, 0.3);
}
.item-list li.active {
  background: rgba(138, 43, 226, 0.2);
  border-left-color: var(--primary-color);
  border-color: var(--primary-color);
}

.card-content { flex-grow: 1; padding: 1.25rem; display: flex; flex-direction: column; }
.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; padding: 0; border: none; }
.item-title { font-weight: 600; font-size: 1.1rem; }
.card-description { font-size: 0.9rem; color: var(--text-secondary); margin: 0 0 1rem 0; line-height: 1.6; flex-grow: 1; }
.card-footer { display: flex; justify-content: space-between; align-items: center; font-size: 0.85rem; color: var(--text-secondary); border-top: 1px solid var(--glass-border); padding-top: 1rem; margin-top: auto; }
.detail-item, .discount-value { display: flex; align-items: center; gap: 0.5rem; }
.discount-value { font-weight: 600; color: var(--primary-color); background-color: rgba(138, 43, 226, 0.2); padding: 0.3rem 0.7rem; border-radius: 8px; }
.card-actions { display: flex; flex-direction: column; justify-content: center; gap: 0.5rem; padding: 0 1rem; }

/* === NÚT BẤM GRADIENT & CONTROLS === */
.btn {
  padding: 0.7rem 1.4rem; border: 1px solid rgba(255, 255, 255, 0.2);
  cursor: pointer; border-radius: 10px; color: var(--text-primary);
  font-size: 0.9rem; display: inline-flex; align-items: center; justify-content: center;
  gap: 0.5rem; transition: all 0.3s ease; font-weight: 600;
  text-shadow: 0 1px 2px rgba(0,0,0,0.2);
  box-shadow: 0 4px 15px rgba(0,0,0,0.2);
}
.btn:disabled { opacity: 0.5; cursor: not-allowed; }
.btn:hover:not(:disabled) { transform: translateY(-3px); box-shadow: 0 6px 20px rgba(0,0,0,0.3); }

.btn-primary { background-image: linear-gradient(45deg, #6a11cb 0%, #2575fc 100%); }
.btn-success { background-image: linear-gradient(45deg, #11998e 0%, #38ef7d 100%); }
.btn-secondary { background: rgba(255,255,255,0.1); }

.btn-icon { background: none; border: none; box-shadow: none; color: var(--text-secondary); border-radius: 50%; width: 40px; height: 40px; }
.btn-icon:hover { background: rgba(255,255,255,0.15); color: var(--text-primary); }
.btn-icon.danger:hover { color: var(--danger-color); }

.status-badge { padding: 0.3rem 0.8rem; border-radius: 50px; font-size: 0.75rem; font-weight: 700; color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,0.3); }
.status-active { background: linear-gradient(45deg, #28b485, #7dd56f); }
.status-inactive { background: linear-gradient(45deg, #777, #999); }

/* === Khung Sản phẩm & Form === */
.search-container { position: relative; padding: 1rem 1.5rem; border-bottom: 1px solid var(--glass-border); flex-shrink: 0; }
.search-icon { position: absolute; left: 2.75rem; top: 50%; transform: translateY(-50%); color: var(--text-light); }
.search-input {
  width: 100%; padding: 0.8rem 0.8rem 0.8rem 2.8rem; border-radius: 10px; border: 1px solid var(--glass-border);
  font-size: 1rem; transition: all 0.3s ease; background: rgba(0,0,0,0.2); color: var(--text-primary);
}
.search-input::placeholder { color: var(--text-light); }
.search-input:focus {
  border-color: var(--primary-color); outline: none; box-shadow: 0 0 15px rgba(138, 43, 226, 0.5);
}

.variant-list-wrapper { flex-grow: 1; overflow-y: auto; position: relative; }
.variant-list { padding: 0.5rem 1.5rem; }

.inactive-overlay { position: absolute; inset: 0; background: rgba(0,0,0, 0.7); backdrop-filter: blur(8px); z-index: 10; display: flex; justify-content: center; align-items: center; text-align: center; }
.overlay-content { display: flex; flex-direction: column; align-items: center; gap: 1rem; font-size: 1.1rem; color: var(--text-secondary); }
.overlay-content i { font-size: 2.5rem; color: var(--danger-color); }

.category-group { margin-bottom: 0.75rem; border: none; border-radius: var(--border-radius); overflow: hidden; background: rgba(0,0,0,0.1); }
.category-header { font-size: 1rem; font-weight: 600; color: var(--text-primary); padding: 1rem; margin: 0; cursor: pointer; display: flex; justify-content: space-between; align-items: center; transition: background-color 0.3s ease; }
.category-header:hover { background: rgba(255,255,255,0.05); }
.category-title { display: flex; align-items: center; gap: 1rem; }
.category-checkbox { width: 1.2em; height: 1.2em; accent-color: var(--primary-color); }
.category-chevron { transition: transform 0.3s ease; }

.variant-items-container { border-top: 1px solid var(--glass-border); }
.variant-item { display: flex; align-items: center; padding: 1rem; border-bottom: 1px solid var(--glass-border); transition: background-color 0.3s; }
.variant-item:last-child { border-bottom: none; }
.variant-item:hover { background: rgba(138, 43, 226, 0.1); }
.variant-item input { margin-right: 1.25rem; width: 1.3em; height: 1.3em; }
.variant-item label { cursor: pointer; flex: 1; user-select: none; display: flex; justify-content: space-between; align-items: center; }
.variant-info { display: flex; flex-direction: column; }
.variant-name { font-weight: 500; font-size: 0.95rem; }
.variant-sku { font-size: 0.8rem; color: var(--text-secondary); background: rgba(0,0,0,0.2); padding: 3px 8px; border-radius: 6px; align-self: flex-start; margin-top: 5px; }
.variant-pricing { text-align: right; }
.current-price { font-size: 1rem; color: var(--success-color); font-weight: 600; }
.original-price { font-size: 0.8rem; color: var(--text-light); text-decoration: line-through; display: block; }

/* === Modal === */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; z-index: 1000; backdrop-filter: blur(10px); }
.modal-content { background: var(--glass-bg); backdrop-filter: blur(30px); border-radius: var(--border-radius); border: 1px solid var(--glass-border); box-shadow: var(--shadow); padding: 2.5rem; width: 90%; max-width: 600px; }
.modal-title { margin-top: 0; margin-bottom: 2rem; font-weight: 700; color: var(--text-primary); font-size: 1.8rem; text-align: center; }
.form-group label { display: block; margin-bottom: 0.75rem; font-weight: 500; color: var(--text-secondary); }
.form-group input, .form-group select, .form-group textarea {
  width: 100%; padding: 0.8rem 1rem; box-sizing: border-box;
  border: 1px solid var(--glass-border); border-radius: 10px;
  background: rgba(0,0,0,0.2); font-size: 1rem;
  color: var(--text-primary);
  transition: all 0.3s ease;
}
.form-group input:focus, .form-group select:focus, .form-group textarea:focus {
  border-color: var(--primary-color); outline: none; box-shadow: 0 0 15px rgba(138, 43, 226, 0.5);
}
.form-actions { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 2.5rem; padding-top: 1.5rem; border-top: 1px solid var(--glass-border); }

/* === Thanh Cuộn Tùy Chỉnh === */
*::-webkit-scrollbar { width: 8px; }
*::-webkit-scrollbar-track { background: transparent; }
*::-webkit-scrollbar-thumb { background-color: rgba(138, 43, 226, 0.5); border-radius: 10px; border: 2px solid transparent; background-clip: content-box; }
*::-webkit-scrollbar-thumb:hover { background-color: rgba(138, 43, 226, 0.8); }

/* === Toggle Switch, Thông báo & Hiệu ứng === */
.error-message { color: var(--danger-color); font-size: 0.85rem; margin-top: 8px; }
.status-toggle-container { display: flex; align-items: center; gap: 1rem; }
.switch { position: relative; display: inline-block; width: 50px; height: 28px; }
.switch input { opacity: 0; width: 0; height: 0; }
.slider { position: absolute; cursor: pointer; inset: 0; background-color: rgba(0,0,0,0.3); transition: .4s; }
.slider:before { position: absolute; content: ""; height: 20px; width: 20px; left: 4px; bottom: 4px; background-color: #fff; transition: .4s; }
input:checked + .slider { background-color: var(--success-color); }
input:checked + .slider:before { transform: translateX(22px); }
.slider.round { border-radius: 34px; }
.slider.round:before { border-radius: 50%; }

.notification {
  position: fixed; bottom: 20px; right: 20px;
  padding: 1rem 1.5rem; border-radius: 12px; color: #fff;
  z-index: 2000; font-weight: 600; text-shadow: 0 1px 2px rgba(0,0,0,0.3);
  backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.2);
}
.notification.success { background: linear-gradient(45deg, rgba(17, 153, 142, 0.8), rgba(56, 239, 125, 0.8)); }
.notification.error { background: linear-gradient(45deg, rgba(255, 45, 85, 0.8), rgba(255, 71, 163, 0.8)); }

.fade-enter-active, .fade-leave-active { transition: all 0.5s cubic-bezier(0.68, -0.55, 0.27, 1.55); }
.fade-enter-from, .fade-leave-to { opacity: 0; transform: translate(100%, 10%); }
.modal-fade-enter-active, .modal-fade-leave-active { transition: opacity 0.4s ease; }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }
.list-fade-enter-active, .list-fade-leave-active { transition: all 0.4s ease-out; max-height: 1000px; overflow: hidden; }
.list-fade-enter-from, .list-fade-leave-to { opacity: 0; max-height: 0; padding-top: 0; padding-bottom: 0; margin-top: 0; margin-bottom: 0; border-width: 0; transform: translateY(-20px); }
</style>