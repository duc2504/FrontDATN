<template>
  <div class="favorite-list">
    <h2 class="shopee-title">Phụ Kiện Yêu Thích</h2>

    <div v-if="isLoading" class="loading">
      Đang tải danh sách...
    </div>

    <div v-else-if="error" class="error">
      {{ error }}
    </div>

    <div v-else-if="!accessories || accessories.length === 0" class="empty-list">
      Bạn chưa có phụ kiện yêu thích nào.
    </div>

    <div v-else class="product-grid">
      
      <router-link 
        v-for="accessory in accessories" 
        :key="accessory.maPhuKien"
        :to="{ name: 'ChiTietPhuKien', params: { id: accessory.maPhuKien } }" 
        class="product-card"
      >
        <div class="product-image">
          <img :src="`/images/PhuKien//${accessory.maPhuKien}.jpg`" :alt="accessory.tenPhuKien" />
        </div>

        <div class="product-name">{{ accessory.tenPhuKien }}</div>
        
        <div class="product-category">
          Danh mục: <span>{{ accessory.tenDanhMucPhuKien }}</span>
        </div>

        <div class="product-price">
          {{ formatPrice(accessory.gia) }}
        </div>
      </router-link>
      
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
// Sửa đường dẫn này nếu nó sai (ví dụ: @/services/api.js)
import { fetchFavoriteAccessories } from '@/service/api'; 

const accessories = ref([]);
const isLoading = ref(true);
const error = ref(null);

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
    const response = await fetchFavoriteAccessories();
    
    // Đảm bảo accessories luôn là một mảng
    accessories.value = response || []; 
    
  } catch (err) {
    console.error("Lỗi khi tải phụ kiện yêu thích:", err);
    error.value = "Không thể tải danh sách phụ kiện yêu thích. Vui lòng thử lại sau.";
  } finally {
    isLoading.value = false;
  }
});
</script>

<style scoped>
/* CSS của bạn giữ nguyên, không cần thay đổi */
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

.product-name {
  font-size: 0.9rem;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
  line-height: 1.3;
  min-height: 38px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
 
  -webkit-box-orient: vertical;
}

.product-price {
  font-size: 1rem;
  font-weight: bold;
  color: #ee4d2d;
  margin-top: auto;
}

.product-category {
  font-size: 0.85rem;
  color: #999;
  margin-top: 2px;
  margin-bottom: 6px;
}
</style>