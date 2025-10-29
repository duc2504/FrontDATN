<template>
  <div class="container py-4">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <button
        class="btn btn-light rounded-circle shadow-sm"
        :disabled="currentPage === 1"
        @click="prevPage"
        aria-label="Trang trước"
      >
        ‹
      </button>

      <h2 class="shopee-title m-0">
        Phụ Kiện Dành Cho Bạn
        <span class="ms-3 fs-6 text-muted">Trang {{ currentPage }} / {{ totalPages }}</span>
      </h2>

      <button
        class="btn btn-light rounded-circle shadow-sm"
        :disabled="currentPage === totalPages"
        @click="nextPage"
        aria-label="Trang sau"
      >
        ›
      </button>
    </div>

    <div v-if="isLoading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Đang tải...</span>
      </div>
      <p class="mt-2">Đang tải danh sách phụ kiện...</p>
    </div>

    <div v-else-if="error" class="alert alert-danger">
      <p class="fw-bold">Đã xảy ra lỗi!</p>
      {{ error }}
    </div>

    <div v-else-if="phukien.length > 0" class="product-grid">
      <router-link
        v-for="item in pageItems"
        :key="item.maPhuKien"
        :to="`/phukien/${item.maPhuKien}`"
        class="product-card"
      >
        <div class="product-image">
          <img
            :src="`/images/PhuKien/${item.maPhuKien}.jpg`"
            :alt="item.tenPhuKien"
            @error="handleImageError(item)"
          />
        </div>

        <div class="product-name">{{ item.tenPhuKien }}</div>

        <div class="product-category">
          Danh mục: <span>{{ item.tenDanhMucPhuKien || "Chưa phân loại" }}</span>
        </div>

        <div class="product-price">
          <span v-if="item.gia != null" class="text-danger fw-bold">{{ formatCurrency(item.gia) }}</span>
          <span v-else class="text-secondary fw-bold">Liên hệ</span>
        </div>

      </router-link>
    </div>

    <div v-else class="text-center py-5">
      <p class="text-muted">Hiện chưa có phụ kiện nào để hiển thị.</p>
    </div>
  </div>
</template>

<script>
import { getAllPhuKien } from "../service/api";

// --- SCRIPT GỐC ĐƯỢC GIỮ NGUYÊN (THEO YÊU CẦU) ---
export default {
  name: "DanhSachPhuKien",
  data() {
    return {
      phukien: [],
      isLoading: true,
      error: null,

      // Phân trang
      currentPage: 1,
      perPage: 10,
    };
  },
  async created() {
    await this.fetchData();
  },
  computed: {
    totalPages() {
      return Math.ceil(this.phukien.length / this.perPage) || 1;
    },
    pageItems() {
      const start = (this.currentPage - 1) * this.perPage;
      return this.phukien.slice(start, start + this.perPage);
    },
  },
  watch: {
    phukien() {
      this.currentPage = 1;
    },
  },
  methods: {
    async fetchData() {
      this.isLoading = true;
      this.error = null;
      try {
        const response = await getAllPhuKien();
        const list = Array.isArray(response.data) ? response.data : [];
        this.phukien = list.map((p) => ({ ...p, hasError: false }));
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu phụ kiện:", err);
        this.error = "Không thể tải phụ kiện.";
      } finally {
        this.isLoading = false;
      }
    },
    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++;
      }
    },
    prevPage() {
      if (this.currentPage > 1) {
        this.currentPage--;
      }
    },
    formatCurrency(value) {
      try {
        return new Intl.NumberFormat("vi-VN", {
          style: "currency",
          currency: "VND",
        }).format(value);
      } catch {
        return `${value?.toLocaleString?.("vi-VN") ?? value} đ`;
      }
    },
    getImageSrc(item) {
      // Sử dụng hinhAnhUrl nếu có, nếu không thì dùng đường dẫn mặc định
      if (item.hinhAnhUrl) {
        return item.hasError ? 'https://via.placeholder.com/300?text=No+Image' : item.hinhAnhUrl;
      }
      return item.hasError
        ? "https://via.placeholder.com/300?text=No+Image"
        : `/images/accessories/${item.maPhuKien}.jpg`;
    },
    handleImageError(item) {
      // Logic xử lý lỗi ảnh được giữ nguyên
      return () => {
        if (!item.hasError) {
          item.hasError = true;
        }
      };
    },
  },
};
</script>

<style scoped>
/* --- CSS ĐÃ ĐƯỢC ĐỒNG BỘ VỚI MẪU CHUẨN (TRANGCHU.VUE) --- */
.shopee-title {
  font-size: 24px;
  font-weight: bold;
  color: #ee4d2d;
}

.btn[disabled] {
  opacity: .5;
  cursor: not-allowed;
}

/* === CSS CHO SẢN PHẨM (ĐỒNG BỘ TỪ MẪU CHUẨN) === */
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
  padding-top: 100%;
  /* 1:1 Aspect Ratio */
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
  /* (để vừa 2 dòng 0.9rem) */
}

/* Giá */
.product-price {
  font-size: 1rem;
  font-weight: bold;
  color: #ee4d2d;
  margin-top: auto;
  /* Đẩy giá xuống đáy card */
}

/* Danh mục (thay thế cho .product-desc) */
.product-category {
  font-size: 0.85rem;
  color: #999;
  margin-top: 2px;
  margin-bottom: 8px; /* Thêm khoảng cách trước giá */
}
</style>