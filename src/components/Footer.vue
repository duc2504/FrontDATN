<template>
  <footer class="app-footer bg-white border-top mt-5 pt-5 pb-4">
    <div class="container">
      <div class="row gy-4">
        <div class="col-lg-3 col-md-6">
          <h6 class="text-uppercase fw-bold mb-4 footer-title">
            Chăm sóc khách hàng
          </h6>
          <ul class="list-unstyled">
            <li class="mb-2">
              <a href="#" class="footer-link">Trung Tâm Trợ Giúp</a>
            </li>
            <li class="mb-2">
              <a href="#" class="footer-link">Hướng Dẫn Mua Hàng</a>
            </li>
            <li class="mb-2">
              <a href="#" class="footer-link">Thanh Toán & Vận Chuyển</a>
            </li>
            <li class="mb-2">
              <a href="#" class="footer-link">Trả Hàng & Hoàn Tiền</a>
            </li>
            <li class="mb-2">
              <a href="#" class="footer-link">Chính Sách Bảo Hành</a>
            </li>
          </ul>
        </div>

        <div class="col-lg-3 col-md-6">
          <h6 class="text-uppercase fw-bold mb-4 footer-title">
            Về chúng tôi
          </h6>
          <ul class="list-unstyled">
            <li class="mb-2">
              <a href="#" class="footer-link">Giới Thiệu Dự Án</a>
            </li>
            <li class="mb-2">
              <a href="#" class="footer-link">Điều Khoản Dịch Vụ</a>
            </li>
            <li class="mb-2">
              <a href="#" class="footer-link">Chính Sách Bảo Mật</a>
            </li>
            <li class="mb-2">
              <a href="#" class="footer-link">Tuyển Dụng</a>
            </li>
            <li class="mb-2">
              <a href="#" class="footer-link">Liên Hệ Truyền Thông</a>
            </li>
          </ul>
        </div>

        <div class="col-lg-3 col-md-6">
          <h6 class="text-uppercase fw-bold mb-4 footer-title">Liên hệ</h6>
          <ul class="list-unstyled">
            <li class="mb-2 d-flex text-muted align-items-start">
              <i class="bi bi-geo-alt-fill footer-icon me-3 flex-shrink-0"></i>
              <span>Tòa nhà FPT Polytechnic, P. Trịnh Văn Bô, Xuân Phương, Nam Từ Liêm, Hà Nội</span>
            </li>
            <li class="mb-2 d-flex text-muted align-items-center">
              <i class="bi bi-telephone-fill footer-icon me-3"></i>
              <span>0123 456 789</span>
            </li>
            <li class="mb-2 d-flex text-muted align-items-center">
              <i class="bi bi-envelope-fill footer-icon me-3"></i>
              <span>support@yourproject.vn</span>
            </li>
          </ul>
        </div>

        <div class="col-lg-3 col-md-6">
          <h6 class="text-uppercase fw-bold mb-4 footer-title">
            Theo dõi chúng tôi
          </h6>
          <p class="text-muted small">
            Kết nối để nhận thông báo và ưu đãi mới nhất.
          </p>
          <div class="d-flex">
            <a href="#" class="social-link text-muted me-3" aria-label="Facebook">
              <i class="bi bi-facebook fs-4"></i>
            </a>
            <a href="#" class="social-link text-muted me-3" aria-label="Instagram">
              <i class="bi bi-instagram fs-4"></i>
            </a>
            <a href="#" class="social-link text-muted me-3" aria-label="TikTok">
              <i class="bi bi-tiktok fs-4"></i>
            </a>
            <a href="#" class="social-link text-muted" aria-label="Youtube">
              <i class="bi bi-youtube fs-4"></i>
            </a>
          </div>
        </div>
      </div>

      <hr class="my-4" />

      <div class="row align-items-center">
        <div class="col-md-6">
          <div class="text-center text-md-start text-muted small">
            © {{ currentYear }} <strong>[Tên Dự Án Của Bạn]</strong>. Mọi quyền
            được bảo lưu.
          </div>
        </div>
        <div class="col-md-6 text-center text-md-end">
          </div>
      </div>
    </div>
  </footer>
</template>

<script>
export default {
  name: "AppFooter",
  computed: {
    currentYear() {
      return new Date().getFullYear();
    },
  },
};
</script>

<style scoped>
/* Biến màu chính (lấy từ CSS sản phẩm của bạn) */
:root {
  --brand-color: #ee4d2d;
}

.app-footer {
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
  color: #555;
  font-size: 0.95rem;
}

.footer-title {
  color: #333;
  font-size: 1rem;
  letter-spacing: 0.5px;
}

.footer-link {
  color: #555;
  text-decoration: none;
  transition: all 0.3s ease;
}

.footer-link:hover {
  /* Sử dụng màu cam từ trang của bạn */
  color: #ee4d2d;
  padding-left: 5px;
}

.footer-icon {
  /* Sử dụng màu cam cho icon liên hệ */
  color: #ee4d2d;
  font-size: 1.1rem;
  margin-top: 4px;
}

.social-link i {
  transition: all 0.3s ease;
}

.social-link:hover i {
  /* Phóng to và đổi màu khi hover */
  color: #ee4d2d !important;
  transform: scale(1.15) translateY(-2px);
}
</style>