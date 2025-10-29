<template>
  <div class="favorite-list">
    <h2 class="shopee-title">Sản Phẩm Yêu Thích</h2>

    <div v-if="isLoading" class="loading">
      Đang tải danh sách...
    </div>

    <div v-else-if="error" class="error">
      {{ error }}
    </div>

    <div v-else-if="products.length === 0" class="empty-list">
      Bạn chưa có sản phẩm yêu thích nào.
    </div>

    <div v-else class="product-grid">
      
      <router-link 
        v-for="product in products" 
        :key="product.maSanPham"
        :to="{ name: 'SanPhamChiTiet', params: { id: product.maSanPham } }" 
        class="product-card"
      >
        <div class="product-image">
          <img :src="`/images/products/${product.maSanPham}.jpg`" :alt="product.tenSanPham" />
        </div>

        <div class="product-name">{{ product.tenSanPham }}</div>
        
        <div class="product-category">
          Danh mục: <span>{{ product.tenDanhMuc }}</span>
        </div>

        <div class="product-price">
          {{ formatPrice(product.gia) }}
        </div>
      </router-link>
      
    </div>
  </div>
  <YeuThichPhuKien />
</template>

<script setup>
import { ref, onMounted } from 'vue';
// Sửa lại đường dẫn nếu cần
import { fetchFavoriteProducts } from '@/service/api'; 
import YeuThichPhuKien from "@/components/YeuThichPhuKien.vue";
components: {
  YeuThichPhuKien
  }
const products = ref([]);
const isLoading = ref(true);
const error = ref(null);

// Hàm helper để định dạng giá tiền (giống với logic getGiaHienThi)
const formatPrice = (value) => {
  if (value == null || isNaN(value)) {
    return "0 đ";
  }
  return new Intl.NumberFormat('vi-VN').format(value) + " đ";
};

onMounted(async () => {
  try {
    isLoading.value = true;
    error.value = null;
    const response = await fetchFavoriteProducts();
    products.value = response; // API trả về FavoriteSanPhamDTO
  } catch (err) {
    console.error("Lỗi khi tải sản phẩm yêu thích:", err);
    error.value = "Không thể tải danh sách sản phẩm yêu thích. Vui lòng thử lại sau.";
  } finally {
    isLoading.value = false;
  }
});
</script>

<style scoped>
/* === TOÀN BỘ CSS TỪ TRANGCHU.VUE === */
/* Áp dụng nền + font */
.favorite-list {
  padding: 20px;
  background-color: #f8f9fa;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.shopee-title {
  font-size: 24px;
  font-weight: bold;
  color: #ee4d2d;
  margin-bottom: 1.5rem;
}

.loading, .empty-list {
  text-align: center;
  color: #666;
  font-style: italic;
  padding: 40px 0;
}

.error {
  color: red;
  font-weight: bold;
  text-align: center;
  padding: 40px 0;
}

/* === CSS CHO SẢN PHẨM (Y HỆT TRANG CHỦ) === */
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

/* Ảnh */
.product-image {
  position: relative;
  width: 100%;
  padding-top: 100%; /* 1:1 Aspect Ratio */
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
  min-height: 38px; /* Vừa 2 dòng */
  /* Cắt bớt text nếu quá dài */
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;

  -webkit-box-orient: vertical;
}

/* Giá */
.product-price {
  font-size: 1rem;
  font-weight: bold;
  color: #ee4d2d;
  margin-top: auto; /* Đẩy giá xuống đáy card */
}

/* Danh mục */
.product-category {
  font-size: 0.85rem;
  color: #999;
  margin-top: 2px;
  margin-bottom: 6px; /* Thêm margin để tách khỏi giá */
}
</style>