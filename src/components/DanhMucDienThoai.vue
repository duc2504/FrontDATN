<template>
  <div class="container py-4">
    <h4 class="fw-bold mb-4">
      Sản phẩm theo danh mục: {{ categoryName }}
    </h4>

    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status"></div>
      <p class="mt-2">Đang tải sản phẩm...</p>
    </div>

    <div v-else-if="masterProducts.length === 0" class="alert alert-info">
      Không có sản phẩm nào trong danh mục này.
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
            <div class="checkbox-list">
              <div v-for="brand in uniqueBrands" :key="brand" class="form-check mb-2">
                <input class="form-check-input" type="checkbox" :value="brand" :id="'brand-' + brand.replace(/\s+/g, '')" v-model="selectedBrands"/>
                <label class="form-check-label" :for="'brand-' + brand.replace(/\s+/g, '')">{{ brand }}</label>
              </div>
            </div>
          </div>
        </div>
        
        <div class="filter-group-horizontal" v-for="(options, attributeName) in availableAttributes" :key="attributeName">
            <button
            class="filter-button"
            :class="{ 'active': selectedAttributes[attributeName] && selectedAttributes[attributeName].length > 0 }"
            @click.stop="toggleDropdown(attributeName)"
          >
            <span>{{ attributeName }}</span> <span class="arrow-down">▼</span>
          </button>
          <div v-if="activeDropdown === attributeName" class="filter-content-dropdown p-3" @click.stop>
            <div class="checkbox-list">
              <div v-for="option in options" :key="option" class="form-check mb-2">
                <input class="form-check-input" type="checkbox" :value="option" :id="`attr-${attributeName}-${option}`.replace(/\s+/g, '')" v-model="selectedAttributes[attributeName]"/>
                <label class="form-check-label" :for="`attr-${attributeName}-${option}`.replace(/\s+/g, '')">{{ option }}</label>
              </div>
            </div>
          </div>
        </div>

        <div class="filter-group-horizontal" v-for="(options, specName) in availableSpecs" :key="specName">
            <button
            class="filter-button"
            :class="{ 'active': selectedSpecs[specName] && selectedSpecs[specName].length > 0 }"
            @click.stop="toggleDropdown(specName)"
          >
            <span>{{ specName }}</span> <span class="arrow-down">▼</span>
          </button>
          <div v-if="activeDropdown === specName" class="filter-content-dropdown p-3" @click.stop>
            <div class="checkbox-list">
              <div v-for="option in options" :key="option" class="form-check mb-2">
                <input class="form-check-input" type="checkbox" :value="option" :id="`spec-${specName}-${option}`.replace(/\s+/g, '')" v-model="selectedSpecs[specName]"/>
                <label class="form-check-label" :for="`spec-${specName}-${option}`.replace(/\s+/g, '')">{{ option }}</label>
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


      <div class="row">
        <div class="col-12">
          <div v-if="filteredProducts.length === 0" class="alert alert-warning mt-4 mt-lg-0">
            Không tìm thấy sản phẩm nào phù hợp với bộ lọc của bạn.
          </div>

          <div v-else class="product-grid">
              <router-link 
                v-for="p in filteredProducts" 
                :key="p.maSanPham" 
                :to="{ name: 'SanPhamChiTiet', params: { id: p.maSanPham } }" 
                class="product-card position-relative"
              >
                <div v-if="p.giaTriGiamKhuyenMai > 0 && p.loaiGiam === 1" class="discount-badge">Giảm {{ p.giaTriGiamKhuyenMai * 100 }}%</div>
                <div v-else-if="p.giaTriGiamKhuyenMai > 0 && p.loaiGiam === 0" class="discount-badge">-{{ p.giaTriGiamKhuyenMai.toLocaleString() }}đ</div>
                
                <div class="product-image">
                    <img 
                      :src="preloadedImages[p.maSanPham] || '/images/products/no-image.jpg'" 
                      :alt="p.tenSanPham"
                    />
                </div>
                
                <div class="product-name">{{ p.tenSanPham }}</div>
                
                <div class="product-category">Danh mục: <span>{{ p.tenDanhMuc }}</span></div>
                
                <div class="product-price">
                    <span v-if="p.giaBienThe < p.giaKhongKhuyenMaiBienThe" class="text-danger fw-bold">{{ p.giaBienThe.toLocaleString() }} đ</span>
                    <span v-else class="text-danger fw-bold">{{ (p.giaBienThe || 0).toLocaleString() }} đ</span>
                    <span v-if="p.giaBienThe < p.giaKhongKhuyenMaiBienThe" class="text-muted text-decoration-line-through ms-2 small">{{ (p.giaKhongKhuyenMaiBienThe || 0).toLocaleString() }} đ</span>
                </div>
                
                
                <div class="text-muted small mt-2">👆 Xem chi tiết</div>
              </router-link>
          </div>
          </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, computed } from "vue";
import { useRoute } from "vue-router";
import api from "@/service/api";

// --- TOÀN BỘ SCRIPT GIỮ NGUYÊN ---

const route = useRoute();
const masterProducts = ref([]);
const loading = ref(true);
const preloadedImages = ref({});

// --- State cho tất cả các bộ lọc ---
const selectedPriceFilter = ref("all");
const selectedBrands = ref([]);
const selectedAttributes = ref({});
const selectedSpecs = ref({});

// --- Dữ liệu cho bộ lọc giá (ĐÃ CẬP NHẬT) ---
const priceRanges = ref([
  { value: 'all', label: 'Tất cả mức giá', min: 0, max: Infinity },
  { value: 'under_2m', label: 'Dưới 2 triệu', min: 0, max: 2000000 },
  { value: '2m_to_5m', label: 'Từ 2 - 5 triệu', min: 2000000, max: 5000000 },
  { value: '10m_to_20m', label: 'Từ 10 - 20 triệu', min: 10000000, max: 20000000 },
  { value: '20m_to_35m', label: 'Từ 20 - 35 triệu', min: 20000000, max: 35000000 },
  { value: 'over_35m', label: 'Từ 35 triệu trở lên', min: 35000000, max: Infinity },
]);

// --- State cho việc quản lý dropdown nào đang mở ---
const activeDropdown = ref(null);

const toggleDropdown = (filterName) => {
    activeDropdown.value = activeDropdown.value === filterName ? null : filterName;
};

const closeDropdowns = () => {
    activeDropdown.value = null;
};

onMounted(() => {
    window.addEventListener('click', closeDropdowns);
});

onBeforeUnmount(() => {
    window.removeEventListener('click', closeDropdowns);
});

// --- Logic tính toán và lọc ---
const categoryName = computed(() => masterProducts.value.length > 0 ? masterProducts.value[0].tenDanhMuc : "...");

const uniqueBrands = computed(() => {
  const brands = new Set(masterProducts.value.map(p => p.thuongHieu).filter(Boolean));
  return Array.from(brands).sort();
});

const availableAttributes = computed(() => {
    const filters = {};
    masterProducts.value.forEach(product => {
        (product.chiTietThuocTinh || []).forEach(attr => {
            if (!filters[attr.tenThuocTinh]) filters[attr.tenThuocTinh] = new Set();
            filters[attr.tenThuocTinh].add(attr.tenThuocTinhBienThe);
        });
    });
    for (const key in filters) {
        filters[key] = Array.from(filters[key]).sort();
        if (!selectedAttributes.value[key]) selectedAttributes.value[key] = [];
    }
    return filters;
});

const availableSpecs = computed(() => {
    const filters = {};
    masterProducts.value.forEach(product => {
        (product.chiTietThongSo || []).forEach(spec => {
            if (!filters[spec.tenLoaiThongSo]) filters[spec.tenLoaiThongSo] = new Set();
            filters[spec.tenLoaiThongSo].add(spec.giaTriThongSo);
        });
    });
    for (const key in filters) {
        filters[key] = Array.from(filters[key]).sort();
        if (!selectedSpecs.value[key]) selectedSpecs.value[key] = [];
    }
    return filters;
});

const filteredProducts = computed(() => {
  let tempProducts = masterProducts.value;

  // Lọc giá (ĐÃ CẬP NHẬT)
  const selectedRange = priceRanges.value.find(r => r.value === selectedPriceFilter.value);
  if (selectedRange && selectedRange.value !== 'all') {
    tempProducts = tempProducts.filter(p => {
        const price = p.giaBienThe ?? p.gia;
        if (selectedRange.max === Infinity) {
            return price >= selectedRange.min;
        }
        return price >= selectedRange.min && price < selectedRange.max;
    });
  }

  // Lọc thương hiệu (Giữ nguyên)
  if (selectedBrands.value.length > 0) {
    tempProducts = tempProducts.filter(p => selectedBrands.value.includes(p.thuongHieu));
  }

  // Lọc thuộc tính (Giữ nguyên)
  const activeAttrFilters = Object.keys(selectedAttributes.value).filter(k => selectedAttributes.value[k].length > 0);
  if (activeAttrFilters.length > 0) {
    tempProducts = tempProducts.filter(p => {
      return activeAttrFilters.every(attrName => {
        const selectedVals = selectedAttributes.value[attrName];
        return (p.chiTietThuocTinh || []).some(attr => attr.tenThuocTinh === attrName && selectedVals.includes(attr.tenThuocTinhBienThe));
      });
    });
  }
  
  // Lọc thông số (Giữ nguyên)
  const activeSpecFilters = Object.keys(selectedSpecs.value).filter(k => selectedSpecs.value[k].length > 0);
  if (activeSpecFilters.length > 0) {
    tempProducts = tempProducts.filter(p => {
      return activeSpecFilters.every(specName => {
        const selectedVals = selectedSpecs.value[specName];
        return (p.chiTietThongSo || []).some(spec => spec.tenLoaiThongSo === specName && selectedVals.includes(spec.giaTriThongSo));
      });
    });
  }

  return tempProducts;
});

// --- Quản lý các bộ lọc đang hoạt động để hiển thị tag ---
const isFilterActive = computed(() => {
    return selectedPriceFilter.value !== 'all' ||
           selectedBrands.value.length > 0 ||
           Object.values(selectedAttributes.value).some(v => v.length > 0) ||
           Object.values(selectedSpecs.value).some(v => v.length > 0);
});

const activeFilterTags = computed(() => {
    const tags = [];
    
    // Tag Giá (ĐÃ CẬP NHẬT)
    const selectedRange = priceRanges.value.find(r => r.value === selectedPriceFilter.value);
    if (selectedRange && selectedRange.value !== 'all') {
        tags.push({ type: 'price', key: selectedRange.value, value: `Giá: ${selectedRange.label}` });
    }

    // Tag Thương hiệu
    selectedBrands.value.forEach(brand => {
        tags.push({ type: 'brand', key: 'brand', value: brand });
    });
    
    // Tag Thuộc tính
    for (const attrName in selectedAttributes.value) {
        selectedAttributes.value[attrName].forEach(value => {
            tags.push({ type: 'attribute', key: attrName, value: `${attrName}: ${value}` });
        });
    }
    
    // Tag Thông số
    for (const specName in selectedSpecs.value) {
        selectedSpecs.value[specName].forEach(value => {
            tags.push({ type: 'spec', key: specName, value: `${specName}: ${value}` });
        });
    }
    return tags;
});

const removeFilter = (type, key, value) => {
    if (type === 'price') {
        selectedPriceFilter.value = 'all';
    }
    if (type === 'brand') {
        selectedBrands.value = selectedBrands.value.filter(b => b !== value);
    }
    if (type === 'attribute') {
        const actualValue = value.replace(`${key}: `, '');
        selectedAttributes.value[key] = selectedAttributes.value[key].filter(v => v !== actualValue);
    }
    if (type === 'spec') {
        const actualValue = value.replace(`${key}: `, '');
        selectedSpecs.value[key] = selectedSpecs.value[key].filter(v => v !== actualValue);
    }
};

const resetFilters = () => {
    selectedPriceFilter.value = 'all';
    selectedBrands.value = [];
    for (const key in selectedAttributes.value) {
        selectedAttributes.value[key] = [];
    }
    for (const key in selectedSpecs.value) {
        selectedSpecs.value[key] = [];
    }
};

// --- Tải dữ liệu ---
const preloadProductImages = () => {
  masterProducts.value.forEach(product => {
    if (product.hinhAnh) {
      const img = new Image();
      img.src = product.hinhAnh;
      img.onload = () => {
        preloadedImages.value[product.maSanPham] = product.hinhAnh;
      };
      img.onerror = () => {
        preloadedImages.value[product.maSanPham] = '/images/products/no-image.jpg';
      };
    } else {
        preloadedImages.value[product.maSanPham] = '/images/products/no-image.jpg';
    }
  });
};

const fetchProducts = async (maDanhMuc) => {
  loading.value = true;
  preloadedImages.value = {};
  try {
    const res = await api.get(`/sanpham/${maDanhMuc}/DanhMucSanPham`);
    masterProducts.value = res.data || [];
    preloadProductImages(); 
  } catch (err) {
    console.error("Lỗi tải sản phẩm:", err);
    masterProducts.value = [];
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  const maDanhMuc = route.params.maDanhMuc;
  if (maDanhMuc) {
    fetchProducts(maDanhMuc);
  }
});

watch(() => route.params.maDanhMuc, (newVal) => {
  if (newVal) {
    resetFilters();
    fetchProducts(newVal);
  }
});
</script>
<style scoped>
/* === BẮT ĐẦU KHỐI CSS SẢN PHẨM ĐÃ ĐỒNG BỘ TỪ TRANGCHU.VUE === */
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1rem;
  /* Đồng bộ từ 1.25rem về 1rem */
}

.product-card {
  position: relative;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 8px;
  /* Đồng bộ từ 12px về 8px */
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
  padding: 10px;
  /* Đồng bộ từ 12px về 10px */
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
  border-top-left-radius: 6px;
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
  /* Thêm phần tam giác nhỏ */
}

/* Ảnh */
.product-image {
  position: relative;
  width: 100%;
  padding-top: 100%;
  /* 1:1 Aspect Ratio */
  overflow: hidden;
  border-radius: 10px;
  margin-bottom: 8px;
  /* Đồng bộ từ 10px về 8px */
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
  /* Đồng bộ từ 1rem về 0.9rem */
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
  /* Đồng bộ từ 6px về 4px */
  line-height: 1.3;
  min-height: 38px;
  /* Đồng bộ từ 42px về 38px (vừa 2 dòng 0.9rem) */
}

/* Giá */
.product-price {
  font-size: 1rem;
  /* Đồng bộ từ 1.1rem về 1rem */
  font-weight: bold;
  color: #ee4d2d;
  /* Đồng bộ màu giá */
  margin-top: auto;
  /* Đẩy giá xuống đáy card */
}

/* Danh mục */
.product-category {
  font-size: 0.85rem;
  color: #999;
  margin-top: 2px;
  /* Thêm margin top nhỏ */
}

/* === KẾT THÚC KHỐI CSS SẢN PHẨM ĐÃ ĐỒNG BỘ === */


/* === CSS CHO BỘ LỌC NGANG (GIỮ NGUYÊN) === */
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
  /* Thêm khoảng trống cho thanh cuộn */
}

.form-check-label {
  cursor: pointer;
}

/* === CSS CHO TAG LỌC ĐANG ÁP DỤNG (GIỮ NGUYÊN) === */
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