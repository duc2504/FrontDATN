<template>
  <div class="container py-4">
    <h4 class="fw-bold mb-4">
      Kết quả tìm kiếm: "{{ keyword }}"
    </h4>

    <div v-if="loading" class="text-center py-5 state-container">
      <div class="spinner-border text-primary mb-3" role="status"></div>
      <p class="text-muted">Đang tìm sản phẩm...</p>
    </div>

    <div v-else-if="!products || products.length === 0" class="text-center py-5 state-container">
      <i class="bi bi-search fs-1 text-muted mb-3"></i>
      <h5 class="fw-bold">Không tìm thấy kết quả</h5>
      <p class="text-muted">Không tìm thấy sản phẩm nào khớp với từ khóa "{{ keyword }}".</p>
    </div>

    <div v-else>
      <div class="filter-bar-container mb-4">
        <strong class="filter-bar-title">Lọc theo:</strong>

        <div class="filter-group-horizontal">
          <button 
            class="filter-button" 
            :class="{ 'active': selectedPriceFilter !== 'all' }"
            @click.stop="toggleDropdown('price')"
          >
            <span>Giá</span> <span class="arrow-down">▼</span>
          </button>
          <div v-if="activeDropdown === 'price'" class="filter-content-dropdown p-3" @click.stop>
              <div class="filter-options-list">
                <div v-for="range in priceRanges" :key="range.value" class="form-check mb-2">
                    <input 
                        class="form-check-input" 
                        type="radio" 
                        :id="'price-' + range.value" 
                        :value="range.value" 
                        v-model="selectedPriceFilter"
                    />
                    <label class="form-check-label" :for="'price-' + range.value">{{ range.label }}</label>
                </div>
              </div>
          </div>
        </div>

        <div class="filter-group-horizontal" v-if="uniqueBrands.length > 0">
          <button 
            class="filter-button" 
            :class="{ 'active': selectedBrands.length > 0 }"
            @click.stop="toggleDropdown('brand')"
          >
            <span>Thương hiệu</span> <span class="arrow-down">▼</span>
          </button>
          <div v-if="activeDropdown === 'brand'" class="filter-content-dropdown p-3" @click.stop>
            <div class="filter-options-list checkbox-list">
              <div v-for="brand in uniqueBrands" :key="brand" class="form-check mb-2">
                <input class="form-check-input" type="checkbox" :value="brand" :id="'brand-' + brand" v-model="selectedBrands"/>
                <label class="form-check-label" :for="'brand-' + brand">{{ brand }}</label>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div v-if="isFilterActive" class="active-filters-container mb-3">
        <span>Đang lọc theo:</span>
        <span v-for="tag in activeFilterTags" :key="tag.value" class="filter-tag">
          {{ tag.value }}
          <button @click="removeFilter(tag.type, tag.key, tag.value)" class="remove-tag-btn">&times;</button>
        </span>
        <button class="btn btn-sm btn-outline-danger ms-2" @click="resetFilters">Xóa tất cả</button>
      </div>

      <div v-if="filteredProducts.length === 0" class="alert alert-warning mt-4">
        Không tìm thấy sản phẩm nào phù hợp với bộ lọc của bạn.
      </div>
      
      <div v-else class="product-grid">
        <component
          v-for="p in filteredProducts"
          :key="p.type + '-' + p.maSanPham"
          :is="getComponentType(p)"
          :to="getRoute(p)"
          class="product-card"
        >
          <div v-if="p.giaBienThe && p.loaiGiam === 1" class="discount-badge">
            Giảm {{ Math.round(p.giaTriGiamKhuyenMai * 100) }}%
          </div>
          <div v-else-if="p.giaBienThe && p.loaiGiam === 0" class="discount-badge">
            -{{ p.giaTriGiamKhuyenMai.toLocaleString() }}đ
          </div>

          <div class="product-image">
            <img
              :src="getImageUrl(p)"
              :alt="p.tenSanPham"
            />
          </div>

          <div class="product-name">{{ p.tenSanPham }}</div>
          
          <div class="product-desc">{{ p.moTa }}</div>
          <div class="product-desc">Số lượng: <span>{{ p.soLuong }}</span></div>

          <div class="product-price">
            <template v-if="p.giaBienThe">
              <span v-if="p.giaKhongKhuyenMaiBienThe === p.giaBienThe" class="text-danger fw-bold">
                {{ p.giaBienThe.toLocaleString() }} đ
              </span>
              <template v-else>
                <span class="text-danger fw-bold">
                  {{ p.giaBienThe.toLocaleString() }} đ
                </span>
                <span class="text-muted text-decoration-line-through ms-2 small">
                  {{ p.giaKhongKhuyenMaiBienThe.toLocaleString() }} đ
                </span>
              </template>
            </template>
            <span v-else class="text-danger fw-bold">
              {{ p.gia.toLocaleString() }} đ
            </span>
          </div>

          <div class="product-category">
            Danh mục: <span>{{ p.tenDanhMuc }}</span>
          </div>

          <div class="text-muted small mt-2">👆 Xem chi tiết</div>
        </component>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed, onBeforeUnmount } from "vue"; // Thêm onBeforeUnmount
import { useRoute, RouterLink } from "vue-router";
import { searchSanPham } from "@/service/api";

const route = useRoute();
const keyword = ref(route.query.tenSanPham || "");
const products = ref([]);
const loading = ref(true);
const preloadedImages = ref({});

// === LOGIC CHO BỘ LỌC (ĐÃ CẬP NHẬT/THÊM MỚI) ===
const selectedPriceFilter = ref("all");
const selectedBrands = ref([]);
const activeDropdown = ref(null); // (Mới)

// (Mới) Dữ liệu cho bộ lọc giá (thay thế <select>)
const priceRanges = ref([
  { value: 'all', label: 'Tất cả mức giá', min: 0, max: Infinity },
  { value: 'under_2m', label: 'Dưới 2 triệu', min: 0, max: 2000000 },
  { value: '2m_to_5m', label: 'Từ 2 - 5 triệu', min: 2000000, max: 5000000 },
  { value: '10m_to_20m', label: 'Từ 10 - 20 triệu', min: 10000000, max: 20000000 },
  { value: '20m_to_35m', label: 'Từ 20 - 35 triệu', min: 20000000, max: 35000000 },
  { value: 'over_35m', label: 'Từ 35 triệu trở lên', min: 35000000, max: Infinity },
]);

// (Mới) Quản lý dropdown
const toggleDropdown = (name) => {
  activeDropdown.value = activeDropdown.value === name ? null : name;
};
const closeDropdowns = () => {
  activeDropdown.value = null;
};
// === KẾT THÚC LOGIC BỘ LỌC ===


// --- Computed Properties ---
const uniqueBrands = computed(() => {
  if (!Array.isArray(products.value)) {
    return [];
  }
  const brands = products.value.map(p => p.thuongHieu).filter(Boolean);
  return [...new Set(brands)];
});

// (ĐÃ THAY THẾ) Logic lọc chính, sử dụng priceRanges thay vì priceFilters
const filteredProducts = computed(() => {
  const selectedRange = priceRanges.value.find(r => r.value === selectedPriceFilter.value);

  if (!Array.isArray(products.value)) {
    return [];
  }

  return products.value
    .filter(p => { // Lọc giá (logic mới)
      if (!selectedRange || selectedRange.value === 'all') return true;
      const price = p.giaBienThe ?? p.gia;
      
      if (selectedRange.max === Infinity) {
        return price >= selectedRange.min;
      }
      return price >= selectedRange.min && price < selectedRange.max;
    })
    .filter(p => { // Lọc thương hiệu (như cũ)
      return selectedBrands.value.length === 0 || selectedBrands.value.includes(p.thuongHieu);
    });
});

// (Mới) Computed cho Thẻ tag bộ lọc
const isFilterActive = computed(() => {
  return selectedPriceFilter.value !== 'all' ||
         selectedBrands.value.length > 0;
});

const activeFilterTags = computed(() => {
  const tags = [];
  // Tag giá
  const selectedRange = priceRanges.value.find(r => r.value === selectedPriceFilter.value);
  if (selectedRange && selectedRange.value !== 'all') {
    tags.push({ type: 'price', key: selectedRange.value, value: `Giá: ${selectedRange.label}` });
  }
  // Tag thương hiệu
  selectedBrands.value.forEach(brand => {
    tags.push({ type: 'brand', key: 'brand', value: brand });
  });
  return tags;
});

// --- Functions ---

// (Mới) Methods để xóa/reset bộ lọc
const removeFilter = (type, key, value) => {
  if (type === 'price') {
    selectedPriceFilter.value = 'all';
  }
  if (type === 'brand') {
    selectedBrands.value = selectedBrands.value.filter(b => b !== value);
  }
};
const resetFilters = () => {
  selectedPriceFilter.value = 'all';
  selectedBrands.value = [];
};

// Các hàm xử lý dữ liệu (giữ nguyên)
const preloadImage = (maSanPham) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = `/images/products/${maSanPham}.jpg`;
    img.onload = () => {
      preloadedImages.value[maSanPham] = img.src;
      resolve();
    };
    img.onerror = () => {
      preloadedImages.value[maSanPham] = "/images/products/no-image.jpg";
      resolve();
    };
  });
};

const fetchProducts = async (kw, showLoading = false) => {
  if (showLoading) loading.value = true;
  try {
    const res = await searchSanPham(kw);
    
    const sanPhamList = res.data.sanPham || [];
    const phuKienList = res.data.phuKien || [];

    const normalizedSanPham = sanPhamList.map(sp => ({
      ...sp,
      type: 'sanPham'
    }));

    const normalizedPhuKien = phuKienList.map(pk => ({
      maSanPham: pk.maPhuKien,
      tenSanPham: pk.tenPhuKien,
      moTa: pk.moTa,
      thuongHieu: pk.thuongHieu,
      soLuong: pk.soLuong,
      gia: pk.gia,
      tenDanhMuc: pk.tenDanhMucPhuKien,
      giaBienThe: pk.gia,
      giaKhongKhuyenMaiBienThe: pk.gia,
      loaiGiam: null,
      giaTriGiamKhuyenMai: 0,
      type: 'phuKien',
      originalId: pk.maPhuKien
    }));

    products.value = [...normalizedSanPham, ...normalizedPhuKien];

    if (Array.isArray(products.value)) {
        await Promise.all(products.value.map((p) => preloadImage(p.maSanPham)));
    }

  } catch (err) {
    console.error("Lỗi tìm kiếm sản phẩm:", err);
    products.value = [];
  } finally {
    if (showLoading) loading.value = false;
  }
};

const getImageUrl = (product) => {
  return preloadedImages.value[product.maSanPham] || '/images/products/no-image.jpg';
};

const getComponentType = (product) => {
  // ===>>> HÃY THAY 'ChiTietPhuKien' BẰNG TÊN ROUTE CỦA BẠN
  if (product.type === 'sanPham') {
    return RouterLink;
  }
  if (product.type === 'phuKien') {
     // return RouterLink; // Nếu bạn có trang chi tiết phụ kiện
     return 'div'; // Nếu không có
  }
  return 'div';
};

const getRoute = (product) => {
  // ===>>> HÃY THAY 'ChiTietPhuKien' BẰNG TÊN ROUTE CỦA BẠN
  if (product.type === 'sanPham') {
    return { name: 'SanPhamChiTiet', params: { id: product.maSanPham } };
  }
  if (product.type === 'phuKien') {
    // return { name: 'ChiTietPhuKien', params: { id: product.originalId } };
    return null; // Nếu không có
  }
  return null;
};


// --- Lifecycle và Watchers ---
onMounted(() => {
  if (keyword.value) {
    fetchProducts(keyword.value, true);
  }
  // (Mới) Thêm listener để đóng dropdown khi click ra ngoài
  window.addEventListener('click', closeDropdowns);
});

// (Mới) Xóa listener
onBeforeUnmount(() => {
  window.removeEventListener('click', closeDropdowns);
});

watch(
  () => route.query.tenSanPham,
  (newVal, oldVal) => {
    if (newVal && newVal !== oldVal) {
      keyword.value = newVal;
      resetFilters(); // (Mới) Reset bộ lọc khi tìm kiếm mới
      fetchProducts(newVal, true);
    }
  }
);
</script>

<style scoped>
/* === TOÀN BỘ CSS ĐÃ ĐƯỢC ĐỒNG BỘ TỪ BỘ NHỚ === */

/* CSS cho trạng thái loading/empty (mới thêm) */
.state-container {
  min-height: 300px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

/* === BẮT ĐẦU KHỐI CSS SẢN PHẨM ĐÃ ĐỒNG BỘ === */
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1rem;
}

.product-card {
  position: relative;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
  padding: 10px;
  text-decoration: none;
  color: inherit;
  transition: all 0.2s ease;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.12);
}

/* Badge giảm giá */
.discount-badge {
  position: absolute;
  top: 0;
  left: 0;
  background: #d0011b;
  color: #fff;
  font-size: 0.85rem;
  font-weight: bold;
  padding: 4px 10px;
  border-top-left-radius: 6px; /* Cập nhật theo radius card */
  border-bottom-right-radius: 6px;
  z-index: 10;
}

.discount-badge::after {
  content: "";
  position: absolute;
  bottom: -6px;
  left: 0;
  width: 0;
  height: 0;
  border-left: 6px solid transparent;
  border-top: 6px solid #b80012;
}

/* Ảnh */
.product-image {
  position: relative;
  width: 100%;
  padding-top: 100%;
  overflow: hidden;
  border-radius: 10px;
  margin-bottom: 8px;
  background-color: #f0f0f0;
}

.product-image img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.product-card:hover .product-image img {
  transform: scale(1.05);
}

/* Tên */
.product-name {
  font-size: 0.9rem;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
  line-height: 1.3;
  min-height: 38px; 
}

/* (ĐÃ THÊM) CSS cho mô tả (vì trang này có) */
.product-desc { 
  font-size: .85rem; 
  color:#666; 
  margin-bottom: 4px; 
  /* Cắt bớt nếu quá dài */
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Giá */
.product-price {
  font-size: 1rem;
  font-weight: bold;
  color: #ee4d2d;
  margin-top: auto; 
  padding-top: 4px; /* Thêm khoảng cách nhỏ với desc */
}

/* Danh mục */
.product-category {
  font-size: 0.85rem;
  color: #999;
  margin-top: 2px;
}

/* === KẾT THÚC KHỐI CSS SẢN PHẨM === */


/* === CSS CHO BỘ LỌC NGANG === */
.filter-bar-container {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background-color: #f8f9fa;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, .07);
}

.filter-bar-title {
  font-size: 1rem;
  color: #333;
  margin-right: .5rem;
}

.filter-group-horizontal {
  position: relative;
}

.filter-button {
  background-color: #fff;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 0.5rem 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  transition: all 0.2s ease;
}

.filter-button:hover {
  background-color: #e9ecef;
}

.filter-button.active {
  border-color: #0d6efd;
  box-shadow: 0 0 0 1px rgba(13, 110, 253, 0.25);
}

.arrow-down {
  font-size: 0.7rem;
  color: #6c757d;
}

.filter-content-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  background-color: #fff;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, .15);
  z-index: 1000;
  min-width: 250px;
  border: 1px solid #e9ecef;
}

.filter-options-list {
  display: flex;
  flex-direction: column;
}

.checkbox-list {
  max-height: 250px;
  overflow-y: auto;
  padding-right: 0.5rem;
}

.form-check-label {
  cursor: pointer;
}

/* === CSS CHO TAG LỌC ĐANG ÁP DỤNG === */
.active-filters-container {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.filter-tag {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.75rem;
  background-color: #e7f1ff;
  border: 1px solid #b3d1ff;
  color: #0056b3;
  border-radius: 20px;
  font-size: 0.85rem;
}

.remove-tag-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  line-height: 1;
  margin-left: 0.5rem;
  cursor: pointer;
  color: #0056b3;
  opacity: 0.7;
  padding: 0;
}

.remove-tag-btn:hover {
  opacity: 1;
}
</style>