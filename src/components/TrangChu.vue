<template>
  <div class="shopee-page">
    <div class="sticky-header-wrapper">
      <Header />
    </div>
    <div class="container my-4">
      <div class="row g-3">
        <div class="col-md-8">
          <div
            id="shopeeBanner"
            class="carousel slide carousel-fade shadow rounded-3 overflow-hidden"
            data-bs-ride="carousel"
            data-bs-interval="3000"
          >
            <div class="carousel-indicators">
              <button type="button" data-bs-target="#shopeeBanner" data-bs-slide-to="0" class="active"
                aria-current="true" aria-label="Slide 1"></button>
              <button type="button" data-bs-target="#shopeeBanner" data-bs-slide-to="1" aria-label="Slide 2"></button>
              <button type="button" data-bs-target="#shopeeBanner" data-bs-slide-to="2" aria-label="Slide 3"></button>
              <button type="button" data-bs-target="#shopeeBanner" data-bs-slide-to="3" aria-label="Slide 4"></button>
              <button type="button" data-bs-target="#shopeeBanner" data-bs-slide-to="4" aria-label="Slide 5"></button>
              <button type="button" data-bs-target="#shopeeBanner" data-bs-slide-to="5" aria-label="Slide 6"></button>
              <button type="button" data-bs-target="#shopeeBanner" data-bs-slide-to="6" aria-label="Slide 7"></button>
              <button type="button" data-bs-target="#shopeeBanner" data-bs-slide-to="7" aria-label="Slide 8"></button>
            </div>
            <div class="carousel-inner">
              <div class="carousel-item active">
                <img src="/images/banner/66.jpg" class="d-block w-100 banner-img" alt="Banner 1">
              </div>
              <div class="carousel-item">
                <img src="/images/banner/banner2.webp" class="d-block w-100 banner-img" alt="Banner 2">
              </div>
              <div class="carousel-item">
                <img src="/images/banner/banner3.jpg" class="d-block w-100 banner-img" alt="Banner 3">
              </div>
              <div class="carousel-item">
                <img src="/images/banner/banner1.jpg" class="d-block w-100 banner-img" alt="Banner 4">
              </div>
              <div class="carousel-item">
                <img src="/images/banner/banner1.jpg" class="d-block w-100 banner-img" alt="Banner 5">
              </div>
              <div class="carousel-item">
                <img src="/images/banner/banner5.jpeg" class="d-block w-100 banner-img" alt="Banner 6">
              </div>
              <div class="carousel-item">
                <img src="/images/banner/banner1.jpg" class="d-block w-100 banner-img" alt="Banner 7">
              </div>
              <div class="carousel-item">
                <img src="/images/banner/banner1.jpg" class="d-block w-100 banner-img" alt="Banner 8">
              </div>
            </div>
            <button class="carousel-control-prev" type="button" data-bs-target="#shopeeBanner" data-bs-slide="prev">
              <span class="carousel-control-prev-icon bg-dark rounded-circle p-2"></span>
            </button>
            <button class="carousel-control-next" type="button" data-bs-target="#shopeeBanner" data-bs-slide="next">
              <span class="carousel-control-next-icon bg-dark rounded-circle p-2"></span>
            </button>
          </div>
        </div>
        <div class="col-md-4 d-flex flex-column gap-3">
          <img src="/images/banner/banner4.jpg" class="side-banner rounded-3 shadow-sm" alt="Side banner 1">
          <img src="/images/banner/banner1.jpg" class="side-banner rounded-3 shadow-sm" alt="Side banner 2">
        </div>
      </div>
    </div>

    <div class="container py-4">
      <h5 class="fw-bold mb-4">DANH MỤC</h5>
      <div id="carouselDanhMuc" class="carousel slide carousel-category" data-bs-ride="carousel">
        <div class="carousel-inner">
          <div class="carousel-item active">
            <div class="row row-cols-5 g-4 text-center">
              <div class="col">
                <router-link :to="{ name: 'DanhMucDienThoai', params: { maDanhMuc: 1 } }"
                  class="text-decoration-none text-dark d-flex flex-column align-items-center category-box">
                  <div class="cat-avatar rounded-circle bg-white d-flex align-items-center justify-content-center"
                    style="
                      width: 100px;
                      height: 100px;
                      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
                    ">
                    <img src="/images/DanhMuc/DienThoai.jpg" alt="Danh mục điện thoại"
                      class="img-fluid rounded-circle" style="width: 90px; height: 90px; object-fit: cover;" />
                  </div>

                  <div class="mt-2 small fw-medium text-wrap text-center" style="width: 100px;">
                    Danh mục 1
                  </div>
                </router-link>
              </div>

              <div class="col">
                <router-link :to="{ name: 'DanhMucDienThoai', params: { maDanhMuc: 2 } }"
                  class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 2</div>
                </router-link>
              </div>
              <div class="col">
                <router-link :to="{ name: 'DanhMucDienThoai', params: { maDanhMuc: 3 } }"
                  class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 3</div>
                </router-link>
              </div>
              <div class="col">
                <router-link :to="{ name: 'DanhMucDienThoai', params: { maDanhMuc: 4 } }"
                  class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 4</div>
                </router-link>
              </div>
              <div class="col">
                <router-link :to="{ name: 'DanhMucDienThoai', params: { maDanhMuc: 5 } }"
                  class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 5</div>
                </router-link>
              </div>
              <div class="col">
                <a href="#" class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 6</div>
                </a>
              </div>
              <div class="col">
                <a href="#" class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 7</div>
                </a>
              </div>
              <div class="col">
                <a href="#" class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 8</div>
                </a>
              </div>
              <div class="col">
                <a href="#" class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 9</div>
                </a>
              </div>
              <div class="col">
                <a href="#" class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 10</div>
                </a>
              </div>
            </div>
          </div>
          <div class="carousel-item">
            <div class="row row-cols-5 g-4 text-center">
              <div class="col">
                <router-link :to="{ name: 'DanhMucPK', params: { id: 1 } }"
                  class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 11</div>
                </router-link>
              </div>
              <div class="col">
                <a href="#" class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 12</div>
                </a>
              </div>
              <div class="col">
                <a href="#" class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 13</div>
                </a>
              </div>
              <div class="col">
                <a href="#" class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 14</div>
                </a>
              </div>
              <div class="col">
                <a href="#" class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 15</div>
                </a>
              </div>
              <div class="col">
                <a href="#" class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 16</div>
                </a>
              </div>
              <div class="col">
                <a href="#" class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 17</div>
                </a>
              </div>
              <div class="col">
                <a href="#" class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 18</div>
                </a>
              </div>
              <div class="col">
                <a href="#" class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 19</div>
                </a>
              </div>
              <div class="col">
                <a href="#" class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 20</div>
                </a>
              </div>
            </div>
          </div>
        </div>
        <button class="carousel-control-prev" type="button" data-bs-target="#carouselDanhMuc" data-bs-slide="prev">
          <span class="carousel-control-prev-icon"></span>
        </button>
        <button class="carousel-control-next" type="button" data-bs-target="#carouselDanhMuc" data-bs-slide="next">
          <span class="carousel-control-next-icon"></span>
        </button>
      </div>
    </div>

    <div class="container py-4">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <button class
="btn btn-light rounded-circle shadow-sm" :disabled="currentPage === 1" @click="prevPage"
          aria-label="Trang trước">‹</button>

        <h2 class="shopee-title m-0">
          Danh sách sản phẩm
          <span class="ms-3 fs-6 text-muted">Trang {{ currentPage }} / {{ totalPages }}</span>
        </h2>

        <button class="btn btn-light rounded-circle shadow-sm" :disabled="currentPage === totalPages" @click="nextPage"
          aria-label="Trang sau">›</button>
      </div>

      <div class="product-grid">
        <router-link v-for="p in pageProducts" :key="p.maSanPham"
          :to="{ name: 'SanPhamChiTiet', params: { id: p.maSanPham } }" class="product-card"
          style="position: relative;">
          <div v-if="p.giaBienThe && p.loaiGiam === 1" class="discount-badge">
            Giảm {{ Math.round(p.giaTriGiamKhuyenMai * 100) }}%
          </div>
          <div v-else-if="p.giaBienThe && p.loaiGiam === 0" class="discount-badge">
            -{{ p.giaTriGiamKhuyenMai.toLocaleString() }}đ
          </div>

          <div class="product-image">
            <img :src="`/images/products/${p.maSanPham}.jpg`" :alt="p.tenSanPham" />
          </div>

          <div class="product-name">{{ p.tenSanPham }}</div>
          <div class="product-category">
            Danh mục: <span>{{ p.tenDanhMuc }}</span>
          </div>

          <div v-if="p.giaBienThe" class="product-price">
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
          </div>
          <div v-else class="product-price">
            {{ (p.gia || 0).toLocaleString() }} đ
          </div>

          </router-link>
      </div>
    </div>

    <TrangChuPhuKien />

    </div>
    <Footer />
</template>

<script>
import { SanPham } from "../service/api";
import TrangChuPhuKien from "@/components/TrangChuPhuKien.vue";
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";

export default {
  name: "TrangChu",
  components: {
    TrangChuPhuKien,
    Header,
    Footer
  },

  data() {
    return {
      products: [],
      currentPage: 1,
      perPage: 10,
    };
  },

  async created() {
    try {
      const res = await SanPham();
      this.products = res.data.map(p => ({
        ...p,
        id: p.maSanPham
      }));
    } catch (err) {
      console.error("Lỗi load sản phẩm:", err);
    }
  },

  computed: {
    totalPages() {
      return Math.ceil(this.products.length / this.perPage) || 1;
    },
    pageProducts() {
      const start = (this.currentPage - 1) * this.perPage;
      return this.products.slice(start, start + this.perPage);
    },
  },

  methods: {
    nextPage() {
      if (this.currentPage < this.totalPages) {
        const y = window.scrollY;
        this.currentPage++;
        this.$nextTick(() => window.scrollTo({ top: y, left: 0, behavior: 'auto' }));
      }
    },
    prevPage() {
      if (this.currentPage > 1) {
        const y = window.scrollY;
        this.currentPage--;
        this.$nextTick(() => window.scrollTo({ top: y, left: 0, behavior: 'auto' }));
      }
    },
  }
};
</script>

<style scoped>
/* Áp dụng nền + font cho component */
.shopee-page {
  background-color: #f8f9fa;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.shopee-title {
  font-size: 24px;
  font-weight: bold;
  color: #ee4d2d;
}

/* Banner */
.banner-img {
  height: 450px;
  object-fit: cover;
}

.side-banner {
  height: 215px;
  width: 100%;
  object-fit: cover;
}

/* Danh mục */
.carousel-category .carousel-control-prev,
.carousel-category .carousel-control-next {
  width: 50px;
  height: 50px;
  top: 50%;
  transform: translateY(-50%);
  background-color: #ffffff;
  border-radius: 50%;
  box-shadow: 0 0 8px rgba(0, 0, 0, 0.2);
  opacity: 1;
  transition: all 0.3s;
}

.carousel-category .carousel-control-prev:hover,
.carousel-category .carousel-control-next:hover {
  background-color: #f0532d;
}

.carousel-category .carousel-control-prev-icon,
.carousel-category .carousel-control-next-icon {
  filter: invert(1);
}

.carousel-category .category-box:hover {
  transform: translateY(-5px);
  transition: all 0.3s;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.cat-avatar {
  width: 80px;
  height: 80px;
  border: 1px solid #eee;
}

/* CSS FOOTER ĐÃ BỊ XÓA */

/* Nút phân trang */
.btn[disabled] {
  opacity: .5;
  cursor: not-allowed;
}

/* === CSS CHO SẢN PHẨM (ĐÃ ĐIỀU CHỈNH) === */
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1rem; /* GIẢM TỪ 1.25rem */
}

.product-card {
  position: relative;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 8px; /* GIẢM TỪ 12px */
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
  padding: 10px; /* GIẢM TỪ 12px */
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
}

/* Ảnh */
.product-image {
  position: relative;
  width: 100%;
  padding-top: 100%;
  /* 1:1 Aspect Ratio */
  overflow: hidden;
  border-radius: 10px;
  margin-bottom: 8px; /* GIẢM TỪ 10px */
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
  font-size: 0.9rem; /* GIẢM TỪ 1rem */
  font-weight: 600;
  color: #333;
  margin-bottom: 4px; /* GIẢM TỪ 6px */
  line-height: 1.3;
  min-height: 38px; /* GIẢM TỪ 42px (để vừa 2 dòng 0.9rem) */
}

/* Mô tả (giữ lại nếu bạn cần) */
.product-desc {
  font-size: 0.85rem;
  color: #666;
  margin-bottom: 6px;
}

/* Giá */
.product-price {
  font-size: 1rem; /* GIẢM TỪ 1.1rem */
  font-weight: bold;
  color: #ee4d2d;
  margin-top: auto;
  /* Đẩy giá xuống đáy card */
}

/* Danh mục */
.product-category {
  font-size: 0.85rem;
  color: #999;
  margin-top: 2px; /* GIẢM TỪ 4px */
}
</style>