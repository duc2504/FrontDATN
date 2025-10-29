<template>
  <div class="sticky-header-wrapper">
    <Header />
  </div>
  <div v-if="showFeedbackSuccessToast" class="feedback-success-toast">
    <div class="toast-icon">
      <i class="bi bi-check-circle-fill"></i>
    </div>
    <div class="toast-content">
      <h4>Gửi đánh giá thành công!</h4>
      <p>Cảm ơn bạn đã chia sẻ trải nghiệm.</p>
    </div>
    <div class="toast-timer"></div>
  </div>

  <div class="container mt-4" v-if="sanPham">
    <div class="back-btn mt-3">
      <button class="btn btn-outline-dark" @click="goBack">
        ← Quay lại
      </button>
    </div>
    <br />

    <div class="row product-box">
      <div class="col-md-5 text-center">
        <img :src="mainImage" class="main-image" alt="Ảnh chính" />
        <div class="thumbnail-container mt-2">
          <img v-for="(img, index) in thumbnails" :key="index" :src="img" class="thumbnail-img"
            :class="{ active: img === mainImage }" @click="changeImage(img)" />
        </div>
      </div>
      <div class="col-md-7">

        <div class="favorite-toggle-wrapper">
          <h4 class="text-uppercase text-primary fw-bold">{{ sanPham.tenSanPham }}</h4>
          <button class="favorite-btn" @click="toggleFavorite"
            :title="isFavorited ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'">
            <i v-if="isFavorited" class="bi bi-heart-fill"></i>
            <i v-else class="bi bi-heart"></i>
          </button>
        </div>
        <div class="product-price-new">
          <span v-if="selectedVariant">
            <span class="price-label-new">Giá sản phẩm</span>
            <div class="price-values-new">
              <span class="discounted-price-new">
                {{ selectedVariant.gia.toLocaleString() + ' đ' }}
              </span>
              <span v-if="selectedVariant.maKhuyenMai" class="original-price-new">
                {{ selectedVariant.giaKhongKhuyenMai.toLocaleString() + ' đ' }}
              </span>
            </div>
          </span>
          <span v-else class="price-placeholder-new">
            Vui lòng chọn đầy đủ phiên bản
          </span>
        </div>

        <div class="mb-3">
          <span class="section-title-span">📊 Tồn kho:</span> <span>{{ selectedVariant ? selectedVariant.soLuong : '---'
            }}</span>
        </div>

        <div v-for="(options, key) in attributes" :key="key" class="variant-group">
          <label class="variant-group-title">
            {{ key }}:
            <span class="selected-value-display">{{ selectedValues[key] || '' }}</span>
          </label>
          <div class="variant-options-container">
            <div v-for="value in options" :key="value" class="variant-option" :class="{
              selected: selectedValues[key] === value,
              disabled: !isOptionAvailable(key, value),
            }" @click="isOptionAvailable(key, value) && selectAttribute(key, value)">
              <span class="option-value">{{ value }}</span>
              <i v-if="selectedValues[key] === value" class="bi bi-check-circle-fill checkmark-icon"></i>
            </div>
          </div>
        </div>

        <div class="mb-3 mt-3">
          <label class="form-label fw-semibold">Số lượng:</label>
          <div class="input-group" style="max-width: 150px;">
            <button type="button" class="btn btn-outline-secondary" @click="changeQuantity(-1)">-</button>
            <input type="number" v-model.number="quantity" min="1" class="form-control text-center" readonly />
            <button type="button" class="btn btn-outline-secondary" @click="changeQuantity(1)">+</button>
          </div>
        </div>

        <button type="button" class="btn btn-danger w-100 py-2 fw-bold" @click="buyNow">
          🛒 THÊM VÀO GIỎ HÀNG
        </button>
      </div>
    </div>

    <div class="row mt-4">
      <div class="col-md-6" v-if="sanPham.loaiThongSoList && sanPham.loaiThongSoList.length > 0">
        <div class="thong-so-box">
          <h4 class="section-title">⚙️ Thông số kỹ thuật</h4>
          <div v-if="displayedThongSo.length > 0">
            <table class="table table-bordered align-middle thong-so-table">
              <tbody>
                <tr v-for="(ts, idx) in displayedThongSo" :key="idx">
                  <td class="w-25 bg-light fw-semibold">{{ ts.tenThongSo }}</td>
                  <td>{{ ts.giaTriThongSo }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else-if="sanPham">
            <p>Sản phẩm này chưa có thông số kỹ thuật.</p>
          </div>
          <br></br>
          <button class="btn btn-outline-primary" type="button" data-bs-toggle="offcanvas"
            data-bs-target="#offcanvasThongSo">
            Xem tất cả thông số
          </button>
        </div>
      </div>
      <div class="col-md-6" v-if="sanPham.phuKienList && sanPham.phuKienList.length > 0">
        <div class="phu-kien-box">
          <h4 class="section-title">🎁 Phụ kiện đi kèm</h4>
          <div class="row g-3">
            <div v-for="pk in sanPham.phuKienList" :key="pk.maPhuKien" class="col-6">
              <div class="card h-100" @click="openPhuKienModal(pk)" style="cursor: pointer;">
                <div class="card-img-wrapper">
                  <img :src="`/images/PhuKien/${pk.maPhuKien}.jpg`" class="card-img-top" :alt="pk.tenPhuKien">
                </div>
                <div class="card-body d-flex flex-column text-center">
                  <h5 class="card-title">{{ pk.tenPhuKien }}</h5>
                  <p class="card-price text-danger fw-bold" v-if="pk.bienTheList && pk.bienTheList.length > 0">
                    Giá: {{ pk.bienTheList[0].gia.toLocaleString() }} đ
                  </p>
                  <p class="card-price" v-else>
                    Giá: Liên hệ
                  </p>
                  <div class="card-actions mt-auto">
                    <router-link :to="`/phukien/${pk.maPhuKien}`" class="btn btn-sm btn-outline-primary" @click.stop>
                      Xem chi tiết
                    </router-link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="offcanvas offcanvas-end offcanvas-40" tabindex="-1" id="offcanvasThongSo"
      aria-labelledby="offcanvasThongSoLabel">
      <div class="offcanvas-header">
        <h5 id="offcanvasThongSoLabel">📑 Tất cả thông số kỹ thuật</h5>
        <button type="button" class="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Đóng"></button>
      </div>
      <div class="offcanvas-body">
        <div v-for="loai in sanPham.loaiThongSoList" :key="loai.id" class="mb-4">
          <h6 class="fw-bold">{{ loai.tenLoaiThongSo }}</h6>
          <table class="table table-bordered align-middle thong-so-table">
            <tbody>
              <tr v-for="(ts, idx) in loai.thongSoList" :key="idx">
                <td class="w-25 bg-light fw-semibold">{{ ts.tenThongSo }}</td>
                <td>{{ ts.giaTriThongSo }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="feedback-box mt-4">
      <h4 class="section-title">💬 Đánh giá sản phẩm</h4>
      <div class="mb-3">
        <span v-if="feedbacks.length > 0" class="fw-bold text-warning">
          ⭐ {{ averageRating.toFixed(1) }} / 5 ({{ feedbacks.length }} lượt đánh giá)
        </span>
        <span v-else class="text-muted">Chưa có đánh giá</span>
      </div>
      <button class="btn btn-primary mb-3" data-bs-toggle="modal" data-bs-target="#feedbackModal">
        ➕ Tạo đánh giá
      </button>
      <div v-if="feedbacks.length > 0">
        <div v-for="fb in displayedFeedbacks" :key="fb.id" class="feedback-item">
          <p>
            <strong>{{ fb.tenHienThi }}</strong> -
            <span class="text-warning">{{ "⭐".repeat(fb.danhGia) }}</span>
          </p>
          <p>{{ fb.noiDung }}</p>
          <small class="text-muted">{{ formatDate(fb.ngayDanhGia) }}</small>
          <div>
            <button v-if="isMyFeedback(fb)" class="btn btn-sm btn-outline-danger mt-1" @click="deleteFeedback(fb.id)">
              Xóa
            </button>
          </div>
          <hr />
        </div>
        <div v-if="feedbacks.length > initialFeedbackCount" class="text-center mt-3">
          <button v-if="visibleFeedbacksCount < feedbacks.length" class="btn btn-sm btn-outline-primary me-2"
            @click="loadMoreFeedbacks">
            Xem thêm đánh giá
          </button>
          <button v-if="visibleFeedbacksCount > initialFeedbackCount" class="btn btn-sm btn-outline-secondary"
            @click="collapseFeedbacks">
            Thu gọn
          </button>
        </div>
      </div>
      <p v-else>Chưa có đánh giá nào cho sản phẩm này.</p>
    </div>

    <div v-if="sanPhamLienQuan.length > 0" class="related-products-section mt-5">
      <div class="section-header">
        <h4 class="section-title mb-4">🔗 Sản phẩm liên quan</h4>
        <div class="carousel-controls" v-if="totalPages > 1">
          <button class="carousel-btn prev-btn" @click="prevPage" :disabled="currentPage === 0"
            :class="{ disabled: currentPage === 0 }">
            <i class="bi bi-chevron-left"></i>
          </button>
          <div class="page-indicator">
            <span class="current-page">{{ currentPage + 1 }}</span>
            <span class="separator">/</span>
            <span class="total-pages">{{ totalPages }}</span>
          </div>
          <button class="carousel-btn next-btn" @click="nextPage" :disabled="currentPage === totalPages - 1"
            :class="{ disabled: currentPage === totalPages - 1 }">
            <i class="bi bi-chevron-right"></i>
          </button>
        </div>
      </div>
      <div v-if="isLoadingSanPhamLienQuan" class="text-center py-4">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Đang tải...</span>
        </div>
      </div>
      <div v-else-if="sanPhamLienQuanError" class="alert alert-warning">
        {{ sanPhamLienQuanError }}
      </div>
      <div v-else class="products-carousel-container">
        <div class="products-carousel" :style="carouselStyle">
          <div v-for="(pageProducts, pageIndex) in paginatedProducts" :key="pageIndex" class="carousel-page">
            <div class="product-grid">
              <router-link v-for="p in pageProducts" :key="p.maSanPham"
                :to="{ name: 'SanPhamChiTiet', params: { id: p.maSanPham } }" class="product-card position-relative">
                <div v-if="p.giaBienThe && p.loaiGiam === 1" class="discount-badge">
                  Giảm {{ Math.round(p.giaTriGiamKhuyenMai * 100) }}%
                </div>
                <div v-else-if="p.giaBienThe && p.loaiGiam === 0" class="discount-badge">
                  -{{ p.giaTriGiamKhuyenMai.toLocaleString() }}đ
                </div>
                <div class="product-image">
                  <img :src="`/images/products/${p.maSanPham}.jpg`" :alt="p.tenSanPham" class="img-fluid"
                    @error="handleImageError($event)" />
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
                  {{ p.gia.toLocaleString() }} đ
                </div>
                <div class="text-muted small mt-2">👆 Xem chi tiết</div>
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="modal fade" id="feedbackModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">✍️ Thêm đánh giá</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Đóng"></button>
          </div>
          <div class="modal-body">
            <textarea v-model="newFeedback.noiDung" class="form-control" rows="3"
              placeholder="Nhập nội dung đánh giá..."></textarea>
            <div class="rating-stars mt-3">
              <span v-for="i in 5" :key="i" class="star" :class="{ active: i <= newFeedback.danhGia }"
                @click="newFeedback.danhGia = i">★</span>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" data-bs-dismiss="modal">Đóng</button>
            <button class="btn btn-primary" @click="addFeedback" data-bs-dismiss="modal">Gửi đánh giá</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showPhuKienModal && selectedPhuKien" class="pk-modal-overlay" @click.self="closePhuKienModal">
      <div class="pk-modal-container">
        <div class="pk-modal-content">
          <div class="pk-modal-header">
            <h5 class="pk-modal-title">Chọn biến thể phụ kiện</h5>
            <button type="button" class="pk-close-btn" @click="closePhuKienModal">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>
          <div class="pk-modal-body">
            <div class="pk-info-card">
              <img src="https://placehold.co/80x80/667eea/ffffff?text=PK" class="pk-image" alt="Phụ kiện">
              <div class="pk-details">
                <h6 class="pk-name">{{ selectedPhuKien.tenPhuKien }}</h6>
                <div class="pk-price">
                  {{ selectedPhuKienVariant ? selectedPhuKienVariant.gia.toLocaleString() + ' ₫' : 'Vui lòng chọn' }}
                </div>
                <div class="pk-stock" v-if="selectedPhuKienVariant">
                  <span v-if="selectedPhuKienVariant.soLuong > 0" class="text-success">
                    <i class="bi bi-check-circle-fill"></i> Còn hàng
                  </span>
                  <span v-else class="text-danger">
                    <i class="bi bi-x-circle-fill"></i> Hết hàng
                  </span>
                </div>
              </div>
            </div>
            <div class="pk-attributes-section">
              <div v-for="(options, key) in phuKienAttributes" :key="key" class="pk-attribute-group">
                <label class="pk-attribute-label">{{ key }}</label>
                <div class="pk-attribute-options">
                  <button v-for="value in options" :key="value" type="button" class="pk-attribute-option"
                    :class="{ 'is-selected': selectedPhuKienValues[key] === value }"
                    @click="selectPhuKienAttribute(key, value)">
                    {{ value }}
                  </button>
                </div>
              </div>
            </div>
            <div class="pk-quantity-section">
              <label class="pk-quantity-label">Số lượng</label>
              <div class="pk-quantity-controls">
                <button type="button" class="pk-quantity-btn" @click="changePhuKienQuantity(-1)"
                  :disabled="phuKienQuantity <= 1">-</button>
                <input type="number" class="pk-quantity-display" v-model.number="phuKienQuantity" readonly>
                <button type="button" class="pk-quantity-btn" @click="changePhuKienQuantity(1)"
                  :disabled="selectedPhuKienVariant && phuKienQuantity >= selectedPhuKienVariant.soLuong">+</button>
              </div>
              <small v-if="selectedPhuKienVariant" class="pk-stock-info">
                Còn {{ selectedPhuKienVariant.soLuong }} sản phẩm
              </small>
            </div>
          </div>
          <div class="pk-modal-footer">
            <button type="button" class="pk-btn-cancel" @click="closePhuKienModal">
              Hủy
            </button>
            <button type="button" class="pk-btn-add-cart" @click="buyPhuKienNow"
              :disabled="!selectedPhuKienVariant || selectedPhuKienVariant.soLuong === 0">
              <i class="bi bi-cart-plus"></i>
              <span>Thêm vào giỏ hàng</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="toast-container-fixed">
      <div v-for="toast in toasts" :key="toast.id" class="add-to-cart-toast-fixed" @click.stop>
        <div class="toast-icon-cart-fixed">
          <i class="bi bi-check-circle-fill"></i>
        </div>
        <div class="toast-content-fixed">
          <h5 class="toast-title-cart-fixed">Đã thêm vào giỏ hàng!</h5>
          <div class="toast-actions-fixed">
            <button class="btn btn-sm btn-light toast-btn-continue" @click.stop="handleContinueShopping(toast.id)"
              type="button">
              Mua tiếp
            </button>
            <button class="btn btn-sm btn-primary toast-btn-cart" @click.stop="handleViewCart(toast.id)" type="button">
              Xem giỏ hàng
            </button>
          </div>
        </div>
        <button class="toast-close-btn-fixed" @click.stop="handleCloseToast(toast.id)" type="button">
          ×
        </button>
        <div class="toast-timer-bar-fixed"></div>
      </div>
    </div>
  </div>
  <Footer />
</template>
<script>
import { ref, reactive, onMounted, computed, watch } from "vue";
import axios from "axios"; // Vẫn giữ lại axios nếu feedback chưa dùng hàm API
import { useRoute, useRouter } from "vue-router";
import {
  addToCart,
  fetchCart, // Giả sử fetchCart có tồn tại và dùng cho header
  fetchSanPhamLienQuan,
  // === ✨ IMPORT THÊM CHO YÊU THÍCH SẢN PHẨM ===
  fetchFavoriteProducts,
  addFavoriteProduct,
  removeFavoriteProduct,
  // === ✨ IMPORT THÊM CHO FEEDBACK (nếu chưa có) ===
  // fetchFeedbackBySanPham, // Nên dùng hàm này thay axios trực tiếp
  // addFeedback,
  // deleteFeedback,
  validateToken // Import để kiểm tra đăng nhập
} from "../service/api.js";
import Header from "@/components/Header.vue";
import Footer from "@/components/Footer.vue";

export default {
  name: "SanPhamChiTiet", // Đổi tên component cho phù hợp
  components: {
    Header,
    Footer
  },

  methods: {
    handleImageError(e) {
      e.target.src = "https://placehold.co/400x300/e0e0e0/666666?text=No+Image";
      e.target.alt = "Hình ảnh không khả dụng";
    },
    goBack() { // Thêm hàm goBack vào methods
      if (window.history.length > 1) {
        this.$router.back();
      } else {
        this.$router.push('/');
      }
    }
  },

  setup() {
    const route = useRoute();
    const router = useRouter();
    const token = validateToken(); // Kiểm tra token khi setup

    // ============= STATE CHÍNH =============
    const sanPham = ref(null);
    const selectedValues = reactive({});
    const selectedVariant = ref(null);
    const quantity = ref(1);
    const mainImage = ref("https://placehold.co/400x300/e0e0e0/666666?text=Image");
    const thumbnails = ref([]);
    const attributes = ref({});

    // === ✨ LOGIC YÊU THÍCH SẢN PHẨM ===
    const favoriteProductIds = ref(new Set());

    const isFavorited = computed(() => {
      if (!sanPham.value || !sanPham.value.maSanPham) return false;
      return favoriteProductIds.value.has(sanPham.value.maSanPham);
    });

    const loadFavoriteStatus = async () => {
      if (token) { // Chỉ tải nếu đã đăng nhập
        try {
          const favList = await fetchFavoriteProducts(); // Gọi API lấy SP yêu thích
          const ids = favList.map(fav => fav.maSanPham);
          favoriteProductIds.value = new Set(ids);
          console.log("Đã tải danh sách ID sản phẩm yêu thích:", favoriteProductIds.value);
        } catch (e) {
          console.error("Lỗi khi tải danh sách sản phẩm yêu thích:", e);
        }
      }
    };

    const toggleFavorite = async () => {
      if (!token) {
        alert("Bạn cần đăng nhập để sử dụng chức năng này.");
        router.push("/login");
        return;
      }
      if (!sanPham.value || !sanPham.value.maSanPham) return;

      const maSP = sanPham.value.maSanPham;

      try {
        if (isFavorited.value) {
          await removeFavoriteProduct(maSP); // Gọi API xóa
          favoriteProductIds.value.delete(maSP);
          console.log("Đã BỎ yêu thích sản phẩm:", maSP);
        } else {
          await addFavoriteProduct(maSP); // Gọi API thêm
          favoriteProductIds.value.add(maSP);
          console.log("Đã THÊM yêu thích sản phẩm:", maSP);
        }
      } catch (err) {
        console.error("Lỗi khi thay đổi yêu thích sản phẩm:", err);
        alert("Đã xảy ra lỗi. Vui lòng thử lại.");
      }
    };
    // === KẾT THÚC LOGIC YÊU THÍCH ===

    const getAccessoryVariantPrice = (bt) => {
      if (typeof bt.gia === 'number' && bt.maKhuyenMai) return bt.gia;
      if (typeof bt.giaKhongKhuyenMai === 'number') return bt.giaKhongKhuyenMai;
      return bt.gia ?? Infinity;
    };

    const displayedThongSo = computed(() => {
      if (!sanPham.value || !sanPham.value.loaiThongSoList) return [];
      const allSpecs = sanPham.value.loaiThongSoList.flatMap(loai => loai.thongSoList || []);
      return allSpecs.filter(ts => ts.trangThai === 1).slice(0, 16);
    });

    // ============= SẢN PHẨM LIÊN QUAN & CAROUSEL (Giữ nguyên) =============
    const sanPhamLienQuan = ref([]);
    const isLoadingSanPhamLienQuan = ref(false);
    const sanPhamLienQuanError = ref(null);
    const currentPage = ref(0);
    const itemsPerPage = 4;
    const totalPages = computed(() => Math.ceil(sanPhamLienQuan.value.length / itemsPerPage));
    const paginatedProducts = computed(() => {
      const pages = [];
      for (let i = 0; i < sanPhamLienQuan.value.length; i += itemsPerPage) {
        pages.push(sanPhamLienQuan.value.slice(i, i + itemsPerPage));
      }
      return pages;
    });
    const carouselStyle = computed(() => ({
      transform: `translateX(-${currentPage.value * 100}%)`,
      transition: "transform 0.3s ease-in-out",
    }));
    const nextPage = () => { if (currentPage.value < totalPages.value - 1) currentPage.value++; };
    const prevPage = () => { if (currentPage.value > 0) currentPage.value--; };

    // ============= FEEDBACK (Giữ nguyên, nên dùng hàm API thay vì axios trực tiếp) =============
    const feedbacks = ref([]);
    const newFeedback = reactive({ noiDung: "", danhGia: 0 });
    const initialFeedbackCount = 3;
    const visibleFeedbacksCount = ref(initialFeedbackCount);
    const showFeedbackSuccessToast = ref(false);
    const averageRating = computed(() => {
      if (!feedbacks.value.length) return 0;
      const sum = feedbacks.value.reduce((acc, fb) => acc + fb.danhGia, 0);
      return sum / feedbacks.value.length;
    });
    const displayedFeedbacks = computed(() => feedbacks.value.slice(0, visibleFeedbacksCount.value));
    const addFeedback = async () => {
      // const token = localStorage.getItem("token"); // Đã có token ở trên
      if (!newFeedback.noiDung || !newFeedback.danhGia) return alert("Vui lòng nhập nội dung và chọn số sao!");
      if (!token) { alert("Bạn chưa đăng nhập!"); return router.push('/login'); }
      try {
        // Nên dùng hàm addFeedback(data) từ api.js thay vì axios trực tiếp
        await axios.post("http://localhost:8081/api/feedback", {
          maSanPham: sanPham.value.maSanPham,
          noiDung: newFeedback.noiDung,
          danhGia: newFeedback.danhGia,
        }, { headers: { Authorization: `Bearer ${token}` } });
        newFeedback.noiDung = ""; newFeedback.danhGia = 0;
        await fetchFeedbacksFor(sanPham.value.maSanPham);
        showFeedbackSuccessToast.value = true;
        setTimeout(() => (showFeedbackSuccessToast.value = false), 5000);
      } catch (err) { console.error("Lỗi thêm feedback:", err); }
    };
    const deleteFeedback = async (id) => {
      // const token = localStorage.getItem("token"); // Đã có token ở trên
      if (!token) { alert("Bạn chưa đăng nhập!"); return router.push('/login'); }
      if (!confirm("Bạn có chắc muốn xóa đánh giá này?")) return;
      try {
        // Nên dùng hàm deleteFeedback(id) từ api.js
        await axios.delete(`http://localhost:8081/api/feedback/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        await fetchFeedbacksFor(sanPham.value.maSanPham);
        alert("✅ Xóa đánh giá thành công!");
      } catch (err) { console.error("Lỗi xóa feedback:", err); }
    };
    const isMyFeedback = (fb) => {
      // Nên lấy userId từ localStorage thay vì username để so sánh chính xác hơn
      const currentUserId = parseInt(localStorage.getItem("userId")); // Giả sử lưu userId
      return fb.userId === currentUserId; // So sánh userId
    };
    const formatDate = (dateString) => dateString ? new Date(dateString).toLocaleString("vi-VN") : "";
    const loadMoreFeedbacks = () => visibleFeedbacksCount.value += 3;
    const collapseFeedbacks = () => visibleFeedbacksCount.value = initialFeedbackCount;

    // ============= TOAST GIỎ HÀNG (Giữ nguyên) =============
    const toasts = ref([]);
    const showSuccessToast = () => { /* ... giữ nguyên ... */
      const id = Date.now() + Math.random();
      toasts.value.push({ id });
      setTimeout(() => handleCloseToast(id), 8000);
    };
    const handleContinueShopping = (id) => { toasts.value = toasts.value.filter(t => t.id !== id); };
    const handleViewCart = (id) => { toasts.value = toasts.value.filter(t => t.id !== id); router.push("/giohang"); };
    const handleCloseToast = (id) => { toasts.value = toasts.value.filter(t => t.id !== id); };

    // ============= BIẾN THỂ SẢN PHẨM CHÍNH (Giữ nguyên) =============
    const selectDefaultVariant = () => { /* ... giữ nguyên ... */
      const list = sanPham.value?.bienTheList || [];
      if (!list.length) { selectedVariant.value = null; return; }
      const cheapestVariant = list.reduce((min, current) => current.gia < min.gia ? current : min, list[0]);
      if (cheapestVariant && cheapestVariant.thuocTinhList) {
        cheapestVariant.thuocTinhList.forEach(attr => { selectedValues[attr.tenThuocTinh] = attr.giaTriThuocTinh; });
        updateSelectedVariant();
      }
    };
    const getPriceForOption = (key, value) => { /* ... giữ nguyên ... */
      if (!sanPham.value || !sanPham.value.bienTheList) return null;
      const otherSelections = { ...selectedValues }; delete otherSelections[key];
      const potentialMatches = sanPham.value.bienTheList.filter(variant => {
        const hasCurrentOption = variant.thuocTinhList.some(tt => tt.tenThuocTinh === key && tt.giaTriThuocTinh === value);
        if (!hasCurrentOption) return false;
        return Object.entries(otherSelections).every(([otherKey, otherValue]) =>
          variant.thuocTinhList.some(tt => tt.tenThuocTinh === otherKey && tt.giaTriThuocTinh === otherValue)
        );
      });
      if (potentialMatches.length === 0) return null;
      const cheapestVariant = potentialMatches.reduce((min, current) => current.gia < min.gia ? current : min, potentialMatches[0]);
      return cheapestVariant.gia;
    };
    const selectAttribute = (key, value) => { /* ... giữ nguyên ... */
      if (selectedValues[key] === value) delete selectedValues[key];
      else selectedValues[key] = value;
      updateSelectedVariant();
    };
    const isOptionAvailable = (key, value) => { /* ... giữ nguyên ... */
      const otherSelections = { ...selectedValues }; delete otherSelections[key];
      const list = sanPham.value?.bienTheList || [];
      return list.some((variant) => {
        const hasOption = (variant.thuocTinhList || []).some(tt => tt.tenThuocTinh === key && tt.giaTriThuocTinh === value);
        if (!hasOption) return false;
        const isCompatible = Object.entries(otherSelections).every(([otherKey, otherValue]) =>
          (variant.thuocTinhList || []).some(tt => tt.tenThuocTinh === otherKey && tt.giaTriThuocTinh === otherValue)
        );
        return isCompatible;
      });
    };
    const updateSelectedVariant = () => { /* ... giữ nguyên ... */
      const requiredKeys = Object.keys(attributes.value);
      const ok = requiredKeys.every((k) => selectedValues[k]);
      if (!ok) { selectedVariant.value = null; return; }
      const list = sanPham.value?.bienTheList || [];
      selectedVariant.value = list.find((bt) =>
        Object.entries(selectedValues).every(([k, v]) =>
          (bt.thuocTinhList || []).some(tt => tt.tenThuocTinh === k && tt.giaTriThuocTinh === v)
        )
      ) || null;
      if (selectedVariant.value) {
        mainImage.value = `/images/DanhSachAnhBienThe/${selectedVariant.value.maSKU}.jpeg`;
        quantity.value = 1;
      }
    };
    const resetSelection = () => { /* ... giữ nguyên ... */
      Object.keys(selectedValues).forEach((k) => delete selectedValues[k]);
      selectedVariant.value = null; quantity.value = 1;
      const first = sanPham.value?.bienTheList?.[0];
      if (first) mainImage.value = `/images/DanhSachAnhBienThe/${first.maSKU}.jpeg`;
    };
    const changeQuantity = (delta) => { /* ... giữ nguyên ... */
      if (!selectedVariant.value) return;
      const newQty = quantity.value + delta;
      if (newQty >= 1 && newQty <= selectedVariant.value.soLuong) quantity.value = newQty;
    };
    const changeImage = (src) => (mainImage.value = src);

    // ============= MUA HÀNG (Giữ nguyên) =============
    const buyNow = async () => { /* ... giữ nguyên ... */
      if (!selectedVariant.value) return alert("Vui lòng chọn đầy đủ thuộc tính sản phẩm!");
      if (selectedVariant.value.soLuong === 0) return alert("Sản phẩm này đã hết hàng.");
      try {
        await addToCart({ maSKU: selectedVariant.value.maSKU, soLuong: quantity.value });
        showSuccessToast();
        // Cân nhắc fetch lại sản phẩm để cập nhật tồn kho nếu cần
        // await fetchSanPhamChiTiet(route.params.id);
      } catch (error) {
        console.error("Lỗi thêm vào giỏ hàng:", error);
        alert(`Thêm vào giỏ hàng thất bại! ${error.response?.data || error.message}`);
      }
    };

    // ============= MODAL PHỤ KIỆN (Giữ nguyên) =============
    const showPhuKienModal = ref(false);
    const selectedPhuKien = ref(null);
    const selectedPhuKienValues = reactive({});
    const selectedPhuKienVariant = ref(null);
    const phuKienQuantity = ref(1);
    const phuKienAttributes = ref({});
    const openPhuKienModal = (pk) => { /* ... giữ nguyên ... */
      selectedPhuKien.value = pk; phuKienQuantity.value = 1;
      for (const key in selectedPhuKienValues) delete selectedPhuKienValues[key];
      selectedPhuKienVariant.value = null; const pkAttrMap = {};
      (pk.bienTheList || []).forEach(bt => {
        (bt.thuocTinhList || []).forEach(tt => {
          (pkAttrMap[tt.tenThuocTinh] ||= new Set()).add(tt.giaTriThuocTinh);
        });
      });
      phuKienAttributes.value = {};
      for (const key in pkAttrMap) phuKienAttributes.value[key] = Array.from(pkAttrMap[key]);
      if (pk.bienTheList && pk.bienTheList.length > 0) {
        const cheapest = pk.bienTheList.reduce((min, v) => getAccessoryVariantPrice(v) < getAccessoryVariantPrice(min) ? v : min, pk.bienTheList[0]);
        selectedPhuKienVariant.value = cheapest;
        (cheapest.thuocTinhList || []).forEach(tt => { selectedPhuKienValues[tt.tenThuocTinh] = tt.giaTriThuocTinh; });
      }
      showPhuKienModal.value = true;
    };
    const closePhuKienModal = () => { showPhuKienModal.value = false; selectedPhuKien.value = null; };
    const selectPhuKienAttribute = (key, value) => { selectedPhuKienValues[key] = value; updateSelectedPhuKienVariant(); };
    const updateSelectedPhuKienVariant = () => { /* ... giữ nguyên ... */
      if (!selectedPhuKien.value) return;
      const requiredKeys = Object.keys(phuKienAttributes.value);
      if (Object.keys(selectedPhuKienValues).length < requiredKeys.length) { selectedPhuKienVariant.value = null; return; }
      selectedPhuKienVariant.value = (selectedPhuKien.value.bienTheList || []).find(bt =>
        requiredKeys.every(key => {
          const tt = (bt.thuocTinhList || []).find(t => t.tenThuocTinh === key);
          return tt && tt.giaTriThuocTinh === selectedPhuKienValues[key];
        })
      ) || null;
    };
    const changePhuKienQuantity = (delta) => { /* ... giữ nguyên ... */
      if (!selectedPhuKienVariant.value) return;
      const newQty = phuKienQuantity.value + delta;
      if (newQty >= 1 && newQty <= selectedPhuKienVariant.value.soLuong) phuKienQuantity.value = newQty;
    };
    const buyPhuKienNow = async () => { /* ... giữ nguyên ... */
      if (!selectedPhuKienVariant.value) return alert("Vui lòng chọn đầy đủ thuộc tính cho phụ kiện!");
      if (selectedPhuKienVariant.value.soLuong === 0) return alert("Phụ kiện này đã hết hàng.");
      try {
        await addToCart({ maSKU: selectedPhuKienVariant.value.maSKUPhuKien, soLuong: phuKienQuantity.value });
        closePhuKienModal(); showSuccessToast(); console.log('✅ Accessory added to cart');
      } catch (error) {
        console.error("❌ Error adding accessory:", error);
        alert(`❌ Thêm phụ kiện thất bại! ${error.response?.data || error.message}`);
      }
    };
    watch(showPhuKienModal, (isOpen) => { document.body.style.overflow = isOpen ? "hidden" : ""; }, { immediate: true });

    // ============= GUARD + RESET STATE (Giữ nguyên) =============
    const activeRequestId = ref(0);
    const resetState = () => { /* ... giữ nguyên ... */
      sanPham.value = null; Object.keys(selectedValues).forEach(k => delete selectedValues[k]);
      selectedVariant.value = null; quantity.value = 1;
      mainImage.value = "https://placehold.co/400x300/e0e0e0/666666?text=Loading...";
      thumbnails.value = []; attributes.value = {}; sanPhamLienQuan.value = []; currentPage.value = 0;
      feedbacks.value = []; visibleFeedbacksCount.value = initialFeedbackCount;
    };

    // ============= API CALLS (Giữ nguyên) =============
    const fetchSanPhamChiTiet = async (productId) => { /* ... giữ nguyên ... */
      if (!productId) return; resetState();
      const reqId = ++activeRequestId.value;
      try {
        const res = await axios.get(`http://localhost:8081/api/sanpham/${productId}`);
        if (reqId !== activeRequestId.value) return; // Guard
        sanPham.value = res.data || null;
        if (!sanPham.value) return; // Thoát nếu không có sản phẩm

        const list = (sanPham.value.bienTheList || []).filter(bt => bt.trangThai === 1);
        sanPham.value.bienTheList = list; // Ghi đè lại list chỉ chứa biến thể hoạt động
        const attrMap = {};
        list.forEach(bt => {
          (bt.thuocTinhList || []).forEach(tt => {
            (attrMap[tt.tenThuocTinh] ||= new Set()).add(tt.giaTriThuocTinh);
          });
        });
        attributes.value = {};
        for (const k in attrMap) attributes.value[k] = Array.from(attrMap[k]);

        if (list.length) {
          thumbnails.value = list.map(bt => `/images/DanhSachAnhBienThe/${bt.maSKU}.jpeg`);
          mainImage.value = thumbnails.value[0] || mainImage.value;
        } else {
          thumbnails.value = [];
          mainImage.value = `https://placehold.co/400x300/e0e0e0/666666?text=${sanPham.value?.tenSanPham || "Image"}`;
        }
        selectDefaultVariant(); // Chọn biến thể mặc định (giá rẻ nhất)
        await fetchFeedbacksFor(productId); // Tải feedback
        await loadSanPhamLienQuan(productId); // Tải SP liên quan
      } catch (err) { console.error("Lỗi khi lấy sản phẩm:", err); }
    };
    const fetchFeedbacksFor = async (productId) => { /* ... giữ nguyên ... */
      try {
        // Nên dùng hàm fetchFeedbackBySanPham(productId) từ api.js
        const res = await axios.get(`http://localhost:8081/api/feedback/sanpham/${productId}`);
        feedbacks.value = Array.isArray(res.data) ? res.data : [];
      } catch (err) { console.error("Lỗi lấy feedback:", err); feedbacks.value = []; }
    };
    const loadSanPhamLienQuan = async (productId) => { /* ... giữ nguyên ... */
      if (!productId) return;
      try {
        isLoadingSanPhamLienQuan.value = true; sanPhamLienQuanError.value = null;
        const data = await fetchSanPhamLienQuan(productId);
        sanPhamLienQuan.value = Array.isArray(data) ? data : [];
        currentPage.value = 0; // Reset carousel về trang đầu
      } catch (error) {
        console.error("❌ Error loading related products:", error);
        sanPhamLienQuan.value = []; sanPhamLienQuanError.value = "Không tải được sản phẩm liên quan.";
      } finally { isLoadingSanPhamLienQuan.value = false; }
    };

    // ============= WATCHER (Giữ nguyên) =============
    watch(() => route.params.id, async (newId, oldId) => {
      if (!newId || newId === oldId) return;
      await fetchSanPhamChiTiet(newId);
      await loadFavoriteStatus(); // ✨ Tải lại trạng thái yêu thích khi đổi sản phẩm
      window.scrollTo(0, 0);
    }, { immediate: true });

    // ============= RETURN (Thêm isFavorited, toggleFavorite) =============
    return {
      sanPham, selectedValues, selectedVariant, quantity, mainImage, thumbnails, attributes, sanPhamLienQuan,
      isLoadingSanPhamLienQuan, sanPhamLienQuanError, currentPage, itemsPerPage, totalPages, paginatedProducts,
      carouselStyle, nextPage, prevPage, feedbacks, newFeedback, averageRating, displayedFeedbacks,
      addFeedback, deleteFeedback, isMyFeedback, formatDate, initialFeedbackCount, visibleFeedbacksCount,
      loadMoreFeedbacks, collapseFeedbacks, showFeedbackSuccessToast, toasts, showSuccessToast,
      handleContinueShopping, handleViewCart, handleCloseToast, selectAttribute, isOptionAvailable,
      resetSelection, changeQuantity, changeImage, buyNow, selectDefaultVariant, getPriceForOption,
      showPhuKienModal, selectedPhuKien, selectedPhuKienValues, selectedPhuKienVariant, phuKienQuantity,
      phuKienAttributes, openPhuKienModal, closePhuKienModal, selectPhuKienAttribute, changePhuKienQuantity,
      buyPhuKienNow, displayedThongSo,
      // === ✨ Trả về cho template ===
      isFavorited, toggleFavorite,
      // goBack // goBack đã được chuyển ra ngoài setup() vào methods
    };
  },
};
</script>

<style scoped>
/* ✅ GLOBAL STYLES */
:global(body.modal-open) {
  overflow: hidden;
}

/* ✅ PRODUCT STYLES */
.product-box {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
  /* Giảm padding */
}

.thumbnail-container {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 1rem;
  flex-wrap: wrap;
}

/* Style cho tiêu đề h4 (vd: Thông số kỹ thuật) */
.section-title {
  font-weight: 600;
  font-size: 1.25rem;
  color: #333;
  margin-bottom: 1rem;
}

/* Style cho span "Tồn kho" cũ */
.section-title-span {
  font-weight: bold;
  font-size: 1.1em;
  color: #555;
  margin-right: 0.5rem;
}

/* ✅ NEW VARIANT SELECTION STYLES */
.variant-group {
  margin-bottom: 1.25rem;
}

.variant-group-title {
  font-weight: 600;
  font-size: 1rem;
  margin-bottom: 0.75rem;
  color: #333;
  display: block;
}

.selected-value-display {
  color: #ee4d2d;
  font-weight: bold;
  margin-left: 8px;
}

.variant-options-container {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.variant-option {
  flex-grow: 1;
  min-width: 120px;
  padding: 0.5rem 0.75rem;
  /* Giảm padding dọc */
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  text-align: center;
  position: relative;
  background-color: #fff;
}

.variant-option:hover {
  border-color: #d70018;
}

.variant-option.selected {
  border-color: #d70018;
  background-color: #fff7f4;
}

.variant-option.disabled {
  background-color: #f8f9fa;
  border-color: #e9ecef;
  cursor: not-allowed;
  color: #adb5bd;
}

.variant-option.disabled .option-value {
  text-decoration: line-through;
}

.option-value {
  display: block;
  font-weight: 500;
  font-size: 0.95rem;
  color: #212529;
}

/* .option-price { } */
/* Commented out as likely unused here */

.variant-option.disabled .option-price,
.variant-option.disabled .option-value {
  color: #ced4da;
}

.checkmark-icon {
  position: absolute;
  top: 5px;
  right: 5px;
  font-size: 1rem;
  color: #d70018;
  background-color: white;
  border-radius: 50%;
}

/* ✅ PRICE STYLES */
.product-price-new {
  background-color: #f3f8fe;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 1.5rem;
}

.price-label-new {
  font-size: 14px;
  color: #555;
}

.price-values-new {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-top: 4px;
}

.discounted-price-new {
  font-size: 24px;
  /* Giảm cỡ chữ */
  font-weight: 700;
  color: #d70018;
}

.original-price-new {
  font-size: 1rem;
  /* Giảm cỡ chữ */
  color: #888;
  text-decoration: line-through;
}

.price-placeholder-new {
  color: #888;
}

/* ✅ FEEDBACK STYLES */
.feedback-box {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
  /* Giảm padding */
}

.rating-stars .star {
  font-size: 2rem;
  color: #ddd;
  cursor: pointer;
  transition: color 0.2s;
}

.rating-stars .star.active {
  color: #ffc107;
}

.feedback-item {
  padding: 1rem 0;
}

/* ✅ FEEDBACK SUCCESS TOAST */
.feedback-success-toast {
  position: fixed;
  top: 20px;
  right: 20px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  display: flex;
  align-items: center;
  padding: 16px;
  z-index: 2000;
  overflow: hidden;
  border-left: 5px solid #28a745;
}

.feedback-success-toast .toast-icon {
  font-size: 24px;
  color: #28a745;
  margin-right: 16px;
}

.feedback-success-toast .toast-content h4 {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #333;
}

.feedback-success-toast .toast-content p {
  margin: 4px 0 0;
  font-size: 0.9rem;
  color: #666;
}

.feedback-success-toast .toast-timer {
  position: absolute;
  bottom: 0;
  left: 0;
  height: 4px;
  background: linear-gradient(90deg, #667eea, #764ba2, #4caf50);
  animation: countdown 5s linear forwards;
}

/* ✅ THÔNG SỐ & PHỤ KIỆN BOX */
.thong-so-box,
.phu-kien-box {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
  /* Giảm padding */
  height: 100%;
  /* Đảm bảo chiều cao bằng nhau */
}

/* ✅ ACCESSORY MODAL */
.pk-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.pk-modal-container {
  width: 90%;
  max-width: 500px;
  background-color: #fff;
  border-radius: 12px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
  overflow: hidden;
  animation: zoomIn 0.3s ease-out;
}

.pk-modal-content {
  display: flex;
  flex-direction: column;
}

.pk-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #eee;
}

.pk-modal-title {
  font-size: 1.25rem;
  font-weight: 600;
}

.pk-close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #888;
  cursor: pointer;
  transition: color 0.2s;
}

.pk-close-btn:hover {
  color: #333;
}

.pk-modal-body {
  padding: 1.5rem;
}

.pk-info-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
  padding: 1rem;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.pk-image {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 6px;
}

.pk-details {
  flex-grow: 1;
}

.pk-name {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.pk-price {
  font-size: 1.2rem;
  font-weight: bold;
  color: #ee4d2d;
}

.pk-stock span {
  font-size: 0.9rem;
}

/* Added basic style for stock */
.pk-attributes-section {
  margin-bottom: 1.5rem;
}

.pk-attribute-group {
  margin-bottom: 1rem;
}

.pk-attribute-label {
  font-weight: 600;
  display: block;
  margin-bottom: 0.5rem;
}

.pk-attribute-options {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.pk-attribute-option {
  padding: 0.5rem 1rem;
  border: 1px solid #ccc;
  border-radius: 20px;
  background-color: #fff;
  cursor: pointer;
  transition: all 0.2s;
}

.pk-attribute-option:hover {
  border-color: #ee4d2d;
}

.pk-attribute-option.is-selected {
  background-color: #ee4d2d;
  color: #fff;
  border-color: #ee4d2d;
}

.pk-quantity-section {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.pk-quantity-label {
  font-weight: 600;
}

.pk-quantity-controls {
  display: flex;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.pk-quantity-btn {
  background-color: #f0f0f0;
  border: none;
  padding: 0.25rem 0.75rem;
  cursor: pointer;
}

.pk-quantity-btn:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.pk-quantity-display {
  width: 50px;
  text-align: center;
  border: none;
  background: #fff;
  font-weight: 500;
}

.pk-stock-info {
  font-size: 0.85rem;
  color: #6c757d;
}

/* Added style for stock info */
.pk-modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid #eee;
}

.pk-btn-cancel,
.pk-btn-add-cart {
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s;
}

.pk-btn-cancel {
  background-color: #f0f0f0;
  color: #333;
  border: none;
}

.pk-btn-add-cart {
  background-color: #ee4d2d;
  color: #fff;
  border: none;
}

.pk-btn-add-cart:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

/* ✅ FIXED TOAST SYSTEM */
.toast-container-fixed {
  position: fixed !important;
  top: 80px !important;
  right: 20px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 12px !important;
  z-index: 999999 !important;
  pointer-events: auto !important;
}

.add-to-cart-toast-fixed {
  display: flex !important;
  align-items: center !important;
  gap: 10px !important;
  background: #fff !important;
  border: 1px solid #ccc !important;
  padding: 12px 16px !important;
  border-radius: 8px !important;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1) !important;
  min-width: 320px !important;
  animation: fadeInFixed 0.3s ease !important;
  position: relative !important;
  z-index: 999999 !important;
  pointer-events: auto !important;
}

.toast-icon-cart-fixed {
  color: #28a745 !important;
  font-size: 22px !important;
  pointer-events: auto !important;
}

.toast-content-fixed {
  flex-grow: 1 !important;
  pointer-events: auto !important;
}

.toast-title-cart-fixed {
  font-size: 16px !important;
  margin: 0 !important;
  font-weight: 600 !important;
  color: #333 !important;
  pointer-events: auto !important;
}

.toast-actions-fixed {
  display: flex !important;
  gap: 8px !important;
  margin-top: 6px !important;
  pointer-events: auto !important;
}

.toast-btn-continue,
.toast-btn-cart {
  pointer-events: auto !important;
  cursor: pointer !important;
  z-index: 999999 !important;
  position: relative !important;
  background-color: var(--bs-btn-bg) !important;
  border: var(--bs-btn-border-width) solid var(--bs-btn-border-color) !important;
  color: var(--bs-btn-color) !important;
  padding: 0.25rem 0.5rem !important;
  font-size: 0.875rem !important;
  border-radius: 0.375rem !important;
  text-decoration: none !important;
  transition: all 0.15s ease-in-out !important;
}

.toast-btn-continue:hover,
.toast-btn-cart:hover {
  transform: translateY(-1px) !important;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1) !important;
}

.toast-btn-continue:active,
.toast-btn-cart:active {
  transform: translateY(0) !important;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1) !important;
}

.toast-close-btn-fixed {
  background: transparent !important;
  border: none !important;
  font-size: 20px !important;
  cursor: pointer !important;
  color: #666 !important;
  position: absolute !important;
  top: 8px !important;
  right: 8px !important;
  width: 24px !important;
  height: 24px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  pointer-events: auto !important;
  z-index: 999999 !important;
}

.toast-close-btn-fixed:hover {
  color: #333 !important;
  background-color: #f0f0f0 !important;
  border-radius: 50% !important;
}

.toast-timer-bar-fixed {
  position: absolute !important;
  bottom: 0 !important;
  left: 0 !important;
  height: 3px !important;
  width: 100% !important;
  background: #007bff !important;
  animation: timerFixed 8s linear forwards !important;
  pointer-events: none !important;
}

/* ✅ RELATED PRODUCTS CAROUSEL SECTION */
.related-products-section {
  margin-top: 2rem;
  padding: 1.5rem;
  background-color: #f8f9fa;
  border-radius: 12px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.carousel-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.carousel-btn {
  width: 40px;
  height: 40px;
  border: 2px solid #ee4d2d;
  background: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1.2rem;
  color: #ee4d2d;
}

.carousel-btn:hover:not(.disabled) {
  background: #ee4d2d;
  color: white;
  transform: scale(1.05);
}

.carousel-btn.disabled {
  border-color: #ddd;
  color: #ddd;
  cursor: not-allowed;
  opacity: 0.5;
}

.page-indicator {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-weight: 600;
  color: #2c3e50;
  font-size: 1rem;
}

.current-page {
  color: #ee4d2d;
  font-size: 1.1rem;
}

.products-carousel-container {
  overflow: hidden;
  border-radius: 10px;
  padding-top: 5px;
  /* Added padding */
}

.products-carousel {
  display: flex;
  width: 100%;
  transition: transform 0.3s ease-in-out;
}

.carousel-page {
  min-width: 100%;
  flex-shrink: 0;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
}

.product-card {
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.08);
  padding: 0.75rem;
  text-decoration: none;
  color: inherit;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  position: relative;
  border: 1px solid #f0f0f0;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
  border-color: #ee4d2d;
}

.product-image {
  position: relative;
  width: 100%;
  padding-top: 75%;
  overflow: hidden;
  border-radius: 8px;
  margin-bottom: 0.5rem;
  background: #f8f9fa;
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
  color: #2c3e50;
  margin-bottom: 0.25rem;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 2.3rem;
 
}

.product-price {
  font-size: 1rem;
  font-weight: bold;
  color: #e53935;
  margin: 0.25rem 0;
}

.product-category {
  font-size: 0.75rem;
  color: #666;
  margin-bottom: 0.25rem;
  font-weight: 500;
}

.discount-badge {
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  background: linear-gradient(135deg, #d0011b, #b80012);
  color: #fff;
  font-size: 0.7rem;
  font-weight: bold;
  padding: 0.25rem 0.5rem;
  border-radius: 6px;
  z-index: 10;
  box-shadow: 0 2px 6px rgba(208, 1, 27, 0.3);
}

.text-muted.small {
  font-size: 0.75rem !important;
  font-weight: 500;
  color: #666 !important;
  text-align: center;
  margin-top: auto;
}

/* ✅ ANIMATIONS */
@keyframes fadeInFixed {
  from {
    opacity: 0;
    transform: translateX(30px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes timerFixed {
  from {
    width: 100%;
  }

  to {
    width: 0;
  }
}

@keyframes countdown {
  from {
    width: 100%;
  }

  to {
    width: 0%;
  }
}

@keyframes zoomIn {
  from {
    transform: scale(0.8);
    opacity: 0;
  }

  to {
    transform: scale(1);
    opacity: 1;
  }
}

/* ✅ RESPONSIVE DESIGN */
@media (max-width: 1200px) {
  .product-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
  }
}

@media (max-width: 768px) {
  .toast-container-fixed {
    right: 10px !important;
    left: 10px !important;
    top: 60px !important;
  }

  .add-to-cart-toast-fixed {
    min-width: auto !important;
    max-width: 100% !important;
  }

  .toast-actions-fixed {
    flex-direction: column !important;
    gap: 4px !important;
  }

  .toast-btn-continue,
  .toast-btn-cart {
    width: 100% !important;
    text-align: center !important;
  }

  .section-header {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }

  .product-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
  }

  .carousel-controls {
    align-self: flex-end;
  }

  .related-products-section {
    padding: 1rem;
    margin-top: 1.5rem;
  }

  .section-title {
    font-size: 1.15rem;
    /* Giảm thêm */
  }
}

@media (max-width: 576px) {
  .product-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .carousel-btn {
    width: 35px;
    height: 35px;
    font-size: 1rem;
  }
}

.offcanvas.offcanvas-40 {
  width: 40% !important;
  max-width: none;
}

/* --- Image Styles --- */
.main-image {
  width: 100%;
  max-width: 650px;
  height: auto;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  margin-bottom: 12px;
  background-color: #f9f9f9;
}

.thumbnail-img {
  width: 60px;
  height: 60px;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  border: 2px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  opacity: 0.7;
}

.thumbnail-img:hover {
  border-color: #0d6efd;
  opacity: 1;
}

.thumbnail-img.active {
  border-color: #0d6efd;
  box-shadow: 0 0 0 2px rgba(13, 110, 253, 0.5);
  opacity: 1;
  transform: scale(1.05);
}

/* --- Phụ kiện Card --- */
.card-img-wrapper {
  height: 150px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 0.5rem;
  border-bottom: 1px solid #eee;
}

.card-img-wrapper .card-img-top {
  max-height: 100%;
  width: auto;
  max-width: 100%;
  object-fit: contain;
}

.card-title {
  font-size: 0.95rem;
  font-weight: 600;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  min-height: 44px;

}

.card-price {
  font-size: 0.9rem;
  margin-bottom: 0.75rem;
}

.phu-kien-box .card {
  transition: all 0.2s ease-in-out;
}

.phu-kien-box .card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

/* === ✨ CSS CHO NÚT YÊU THÍCH SẢN PHẨM === */
.favorite-toggle-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1rem;
}

.favorite-toggle-wrapper h4 {
  flex-grow: 1;
  margin-bottom: 0 !important;
}

.favorite-btn {
  border: none;
  background: transparent;
  padding: 0;
  margin-top: 5px;
  cursor: pointer;
  font-size: 2rem;
  line-height: 1;
  transition: transform 0.2s ease, color 0.2s ease;
}

.favorite-btn:hover {
  transform: scale(1.15);
}

.favorite-btn .bi-heart-fill {
  color: #d70018;
  /* Màu đỏ */
}

.favorite-btn .bi-heart {
  color: #6c757d;
  /* Màu xám */
}

/* Thêm table styles nếu cần */
.thong-so-table {
  margin-bottom: 0;
  /* Loại bỏ margin mặc định của table */
}

.thong-so-table td {
  padding: 0.5rem;
  /* Điều chỉnh padding */
}
</style>