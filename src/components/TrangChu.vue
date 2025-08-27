<template>
  <div class="shopee-page">
    <!-- Header -->
    <header class="shopee-header px-5 py-3">
      <!-- Top bar -->
      <div
        class="d-flex justify-content-between align-items-center top-bar mb-2 flex-wrap py-2"
        style="font-size: 1.05rem; font-weight: 500;"
      >
        <div class="d-flex align-items-center gap-3 flex-wrap text-white">
          <a href="#" class="text-white text-decoration-none">
            <i class="bi bi-shop-window me-1"></i> Kênh Người Bán
          </a>

          <a href="#" class="text-white text-decoration-none">
            <i class="bi bi-cloud-arrow-down me-1"></i> Tải ứng dụng
          </a>
          <span class="mx-2">|</span>
          <span>Kết nối:</span>
          <a href="#" class="text-white fs-5"><i class="bi bi-facebook"></i></a>
          <a href="#" class="text-white fs-5"><i class="bi bi-instagram"></i></a>
          <a href="#" class="text-white fs-5"><i class="bi bi-tiktok"></i></a>
          <a href="#" class="text-white fs-5"><i class="bi bi-youtube"></i></a>
        </div>

        <div class="d-flex align-items-center gap-3 flex-wrap text-white">
          <a href="#" class="text-white text-decoration-none">
            <i class="bi bi-bell-fill me-1"></i> Thông báo
          </a>
          <a href="#" class="text-white text-decoration-none">
            <i class="bi bi-question-circle-fill me-1"></i> Hỗ trợ
          </a>
          <div class="text-white">
            <i class="bi bi-translate me-1"></i> Tiếng Việt
          </div>
          <div class="dropdown">
            <a
              href="#"
              class="fw-bold text-warning text-decoration-none dropdown-toggle"
              id="userDropdown"
              role="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              <i class="bi bi-person-circle me-1"></i>
              <span>Tên người dùng</span>
            </a>
            <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="userDropdown">
              <li>
                <a class="dropdown-item" href="#">
                  <i class="bi bi-speedometer2 me-1"></i> Trang quản trị
                </a>
              </li>
              <li>
                <a class="dropdown-item" href="#">
                  <i class="bi bi-box-arrow-right me-1"></i> Đăng xuất
                </a>

                

              </li>
            </ul>
          </div>
        </div>
      </div>

   
  <button @click="handleAuth">{{ buttonText }}</button>


      <!-- Main header -->
      <div class="d-flex justify-content-between align-items-center flex-wrap">
        <!-- Logo -->
        <a href="#" class="brand text-white text-decoration-none fs-3 fw-bold d-flex align-items-center gap-2">
          <span class="logo-placeholder"></span> Shopee Mini
        </a>

        <!-- Search -->
        <form action="#" method="get" class="d-flex flex-grow-1 mx-4 search-form" style="max-width: 800px;">
          <input
            type="text"
            name="tenSanPham"
            class="form-control me-2 rounded-1 shadow-sm"
            placeholder="🔍 Tìm kiếm sản phẩm"
          />
          <button class="btn btn-light rounded-1 px-4 fw-bold" type="submit">Tìm</button>
        </form>

        <!-- Icons -->
       <div class="d-flex align-items-center gap-4 text-white fs-5">
    <a href="#" class="text-white position-relative hover-link">
      <i class="bi bi-heart"></i>
    </a>

    <!-- Nút giỏ hàng chuyển hướng -->
    <router-link to="/giohang" class="text-white position-relative hover-link">
      <i class="bi bi-cart3"></i>
      <span
        class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-warning text-dark"
      >
        {{ cartItemCount }}
      </span>
    </router-link>

    <!-- Button chuyển hướng mới -->
    <button 
      class="btn btn-outline-light"
      @click="$router.push('/giohang')"
    >
      Xem giỏ hàng
    </button>

    <a href="#" class="text-white hover-link"><i class="bi bi-gear-fill"></i></a>
  </div>


      </div>
    </header>

    <!-- Navigation -->
   <div class="bg-white shadow-sm py-2">
  <div class="container d-flex justify-content-around flex-wrap custom-nav">
    <router-link to="/" class="text-dark">🏠 Trang chủ</router-link>
    <router-link to="/voucher" class="text-dark">🔥 Voucher</router-link>
    <router-link to="/danh-muc" class="text-dark">📚 Danh mục</router-link>
    <router-link to="/me" class="text-dark">👤 Tài khoản</router-link>
    <router-link to="/don-hang" class="text-dark">📦 Đơn hàng</router-link>
    <router-link to="/duyet-don" class="text-dark">🛠 Duyệt đơn hàng</router-link>
  </div>
</div>

    <!-- Banner -->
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
              <div class="carousel-item active"><div class="banner-placeholder"></div></div>
              <div class="carousel-item"><div class="banner-placeholder"></div></div>
              <div class="carousel-item"><div class="banner-placeholder"></div></div>
              <div class="carousel-item"><div class="banner-placeholder"></div></div>
              <div class="carousel-item"><div class="banner-placeholder"></div></div>
              <div class="carousel-item"><div class="banner-placeholder"></div></div>
              <div class="carousel-item"><div class="banner-placeholder"></div></div>
              <div class="carousel-item"><div class="banner-placeholder"></div></div>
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
          <div class="side-banner-placeholder"></div>
          <div class="side-banner-placeholder"></div>
        </div>
      </div>
    </div>

    <!-- Danh mục -->
    <div class="container py-4">
      <h5 class="fw-bold mb-4">DANH MỤC</h5>

      <div id="carouselDanhMuc" class="carousel slide carousel-category" data-bs-ride="carousel">
        <div class="carousel-inner">
          <!-- Slide 1 -->
          <div class="carousel-item active">
            <div class="row row-cols-5 row-cols-md-10 g-4 text-center">
              <div class="col">
                <a href="#" class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 1</div>
                </a>
              </div>
              <div class="col">
                <a href="#" class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 2</div>
                </a>
              </div>
              <div class="col">
                <a href="#" class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 3</div>
                </a>
              </div>
              <div class="col">
                <a href="#" class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 4</div>
                </a>
              </div>
              <div class="col">
                <a href="#" class="text-decoration-none text-dark d-block category-box">
                  <div class="cat-avatar rounded-circle bg-white"></div>
                  <div class="mt-2 small fw-medium text-wrap">Danh mục 5</div>
                </a>
              </div>
            </div>
          </div>

          <!-- Slide 2 -->
          <div class="carousel-item">
            <div class="row row-cols-5 row-cols-md-10 g-4 text-center">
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
        </div>

        <!-- Nút điều hướng -->
        <button class="carousel-control-prev" type="button" data-bs-target="#carouselDanhMuc" data-bs-slide="prev">
          <span class="carousel-control-prev-icon"></span>
        </button>
        <button class="carousel-control-next" type="button" data-bs-target="#carouselDanhMuc" data-bs-slide="next">
          <span class="carousel-control-next-icon"></span>
        </button>
      </div>
    </div>

    <!-- Product List -->
    <div class="container py-4">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h2 class="shopee-title">Danh sách sản phẩm</h2>
      </div>

                    


                    <div class="product-grid">
                        <router-link
                          v-for="p in products"
                          :key="p.id"
                          :to="{ name: 'SanPhamChiTiet', params: { id: p.id } }"
                          class="product-card"
                        >
                          <div class="product-image">
                            <img 
                              :src="`/images/products/${p.id}.jpg`"
                              :alt="p.tenSanPham" 
                              class="img-fluid"
                              @error="handleImageError($event)"
                            />
                          </div>
                          <div class="product-name">{{ p.tenSanPham }}</div>
                          <div class="product-desc">{{ p.moTa }}</div>
                          <div class="product-desc">Số lượng: <span>{{ p.soLuong }}</span></div>
                          <div class="product-price">{{ p.gia.toLocaleString() }} đ</div>
                          <div class="product-category">Danh mục: <span>{{ p.tenDanhMuc }}</span></div>
                          <div class="text-muted small mt-2">👆 Xem chi tiết</div>
                        </router-link>
                      </div>

    </div>

    <!-- Footer -->
    <footer class="shopee-footer mt-5 pt-5 border-top">
      <div class="container">
        <div class="row row-cols-2 row-cols-md-4 g-4">
          <div class="col">
            <h6 class="text-uppercase fw-bold mb-3">CHĂM SÓC KHÁCH HÀNG</h6>
            <ul class="list-unstyled small">
              <li><a href="#" class="text-decoration-none text-muted">Trung Tâm Trợ Giúp</a></li>
              <li><a href="#" class="text-decoration-none text-muted">Hướng Dẫn Mua Hàng</a></li>
              <li><a href="#" class="text-decoration-none text-muted">Thanh Toán</a></li>
              <li><a href="#" class="text-decoration-none text-muted">Vận Chuyển</a></li>
              <li><a href="#" class="text-decoration-none text-muted">Trả Hàng & Hoàn Tiền</a></li>
            </ul>
          </div>

          <div class="col">
            <h6 class="text-uppercase fw-bold mb-3">VỀ SHOPEE MINI</h6>
            <ul class="list-unstyled small">
              <li><a href="#" class="text-decoration-none text-muted">Giới Thiệu Về Dự Án</a></li>
              <li><a href="#" class="text-decoration-none text-muted">Điều Khoản</a></li>
              <li><a href="#" class="text-decoration-none text-muted">Chính Sách Bảo Mật</a></li>
              <li><a href="#" class="text-decoration-none text-muted">Liên Hệ</a></li>
            </ul>
          </div>

          <div class="col">
            <h6 class="text-uppercase fw-bold mb-3">THEO DÕI CHÚNG TÔI</h6>
            <ul class="list-unstyled small">
              <li><a href="#" class="text-decoration-none text-muted">Facebook</a></li>
              <li><a href="#" class="text-decoration-none text-muted">Instagram</a></li>
              <li><a href="#" class="text-decoration-none text-muted">TikTok</a></li>
              <li><a href="#" class="text-decoration-none text-muted">Youtube</a></li>
            </ul>
          </div>

          <div class="col">
            <h6 class="text-uppercase fw-bold mb-3">LIÊN HỆ</h6>
            <ul class="list-unstyled small">
              <li class="text-muted">📍 FPT Polytechnic, Việt Nam</li>
              <li class="text-muted">📞 0123 456 789</li>
              <li class="text-muted">📧 support@shopee-mini.vn</li>
            </ul>
          </div>
        </div>

        <hr class="my-4" />

        <div class="text-center small text-muted">
          © 2025 <strong>Shopee Mini</strong>. Thiết kế bởi <strong>bạn</strong> & <strong>ChatGPT</strong>. Mọi quyền được bảo
          lưu.
        </div>
      </div>
    </footer>
  </div>
</template>

<script>
import { SanPham , logoutApi , fetchCart  } from "../service/api";


export default {
  name: "ProductList",
  data() {
    return {
      products: [],
      imageExists: {} ,// lưu trạng thái ảnh tồn tại
      token: localStorage.getItem("token") ,// đọc ban đầu
       cart: null // <<< thêm này
    };
  },
  async created() {
    try {
      const res = await SanPham();
      this.products = res.data.map(p => ({
        ...p,
        id: p.maSanPham
      }));
      // mặc định tất cả ảnh tồn tại
      this.products.forEach(p => {
        this.$set(this.imageExists, p.maSanPham, true);
      });
    } catch (err) {
      console.error("Lỗi load sản phẩm:", err);
    }
  },
  computed: {
  buttonText() {
   
    if(!this.token){
      return "Đăng nhập";
    } 
    else {
      return "Đăng xuat";
    }
  },
 
    cartItemCount() {
      if (!this.cart || !this.cart.chiTietList) return 0;
      return this.cart.chiTietList.length; // tổng số sản phẩm
    }


  },
  async mounted() {
  try {
    this.cart = await fetchCart();
  } catch (e) { console.error(e); }
},
  methods: {
    handleImageError(maSanPham) {
      this.$set(this.imageExists, maSanPham, false); // nếu lỗi load ảnh, dùng ảnh mặc định
    },
    async handleAuth() {
      if (!this.token) {
        // Chưa login → chuyển sang login
        this.$router.push("/login");
        return;
      }

      // Có token → thực hiện logout
      try {
        await logoutApi(); // gọi backend logout nếu cần
        console.log("✅ Logout backend thành công");
      } catch (err) {
        console.error("⚠️ Lỗi logout backend:", err);
      } finally {
        // Xóa token và dữ liệu liên quan
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("username");
        console.log("🗑️ Token đã xóa khỏi localStorage");

        console.log("📦 localStorage hiện tại:");
            for (let i = 0; i < localStorage.length; i++) {
              const key = localStorage.key(i);
              console.log(`${key}: ${localStorage.getItem(key)}`);
            }


        // Cập nhật state token để nút tự đổi chữ
        this.token = null;

        // Chuyển hướng về login
        this.$router.push("/login");
      }
    }

  }
};
</script>







<style scoped>
/* Áp dụng nền + font cho component (thay vì body vì scoped) */
.shopee-page {
  background-color: #f8f9fa;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

/* Header */
.shopee-header {
  background: linear-gradient(90deg, #f53d2d, #f63);
  color: white;
  font-size: 15px;
}
.shopee-header a {
  color: white;
  text-decoration: none;
  transition: all 0.2s ease-in-out;
}
.shopee-header a:hover,
.shopee-header .hover-link:hover {
  color: #ffd5bd;
  text-decoration: underline;
}
.shopee-title {
  font-size: 24px;
  font-weight: bold;
  color: #ee4d2d;
}

/* Logo giả lập */
.logo-placeholder {
  width: 40px;
  height: 40px;
  display: inline-block;
  background: rgba(255, 255, 255, 0.25);
  border-radius: 8px;
}

/* Banners giả lập */
.banner-placeholder {
  width: 100%;
  height: 450px;
  background: #e9ecef;
}
.side-banner-placeholder {
  width: 100%;
  height: 215px;
  background: #e9ecef;
  border-radius: 12px;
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

/* Navigation */
.custom-nav a {
  position: relative;
  padding: 10px 16px;
  font-weight: 600;
  color: #333;
  text-decoration: none;
  transition: color 0.3s ease;
}
.custom-nav a::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: 5px;
  width: 0;
  height: 2px;
  background-color: #ff5722;
  transition: width 0.3s ease;
}
.custom-nav a:hover {
  color: #ff5722;
}
.custom-nav a:hover::after,
.custom-nav a.active::after {
  width: 100%;
}
.custom-nav a.active {
  color: #ff5722;
}

@media (max-width: 768px) {
  .custom-nav {
    flex-direction: column;
    gap: 0.75rem;
    text-align: center;
  }
}

/* Product grid */
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}
.product-card {
  background: #fff;
  border-radius: 12px;
  padding: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  text-decoration: none;
  color: inherit;
}
.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}
.product-image .img-placeholder {
  width: 100%;
  height: 200px;
  border-radius: 8px;
  background: #e9ecef;
}
.product-name {
  font-size: 16px;
  font-weight: 600;
}
.product-desc {
  font-size: 14px;
  color: #6c757d;
  min-height: 40px;
}
.product-price {
  color: #ee4d2d;
  font-weight: bold;
  font-size: 16px;
}
.product-category {
  font-size: 13px;
  color: #888;
}

/* Footer */
.shopee-footer {
  background-color: #fff;
  padding: 20px;
  border-top: 1px solid #eee;
  text-align: center;
  font-size: 14px;
  color: #666;
  margin-top: 40px;
}

/* Dropdown */
.dropdown-menu a.dropdown-item {
  color: #212529 !important;
  font-weight: 500;
  text-decoration: none !important;
}
.dropdown-menu a.dropdown-item:hover {
  background-color: #f53d2d;
  color: white !important;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px;
}

.product-card {
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.08);
  padding: 12px;
  text-decoration: none;
  color: inherit;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0,0,0,0.12);
}

.product-image {
  position: relative;
  width: 100%;
  padding-top: 100%; /* tạo khung vuông */
  overflow: hidden;
  border-radius: 10px;
  margin-bottom: 10px;
}

.product-image img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover; /* giữ tỷ lệ, không méo */
  transition: transform 0.3s ease;
}

.product-card:hover .product-image img {
  transform: scale(1.05);
}

.product-name {
  font-size: 1rem;
  font-weight: 600;
  color: #333;
  margin-bottom: 6px;
  line-height: 1.3;
  display: -webkit-box;

  overflow: hidden;
}

.product-desc {
  font-size: 0.85rem;
  color: #666;
  margin-bottom: 6px;
}

.product-price {
  font-size: 1.1rem;
  font-weight: bold;
  color: #e53935;
  margin-top: auto; /* đẩy xuống dưới */
}

.product-category {
  font-size: 0.85rem;
  color: #999;
}

</style>
