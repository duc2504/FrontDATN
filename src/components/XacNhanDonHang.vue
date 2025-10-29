<template>
  <div class="checkout-container container py-4">
    <h2 class="mb-4 fw-bold text-primary d-flex align-items-center">
      <i class="bi bi-cart-check me-2"></i> Thông tin đặt hàng
    </h2>

    <div class="row g-4">
      <div class="col-lg-8">
        <div v-if="items.length" class="card shadow border-0 rounded-4 overflow-hidden">
          <div class="card-header bg-gradient bg-primary text-white fw-bold fs-5 d-flex align-items-center">
            <i class="bi bi-bag-check-fill me-2"></i> Sản phẩm đã chọn
          </div>

          <ul class="list-group list-group-flush">
            <li
              v-for="item in items"
              :key="item.id"
              class="list-group-item py-3 product-item"
            >
              <div class="d-flex align-items-center">
                <img
                  :src="item.hinhAnh || 'https://via.placeholder.com/80'"
                  class="rounded border me-3"
                  alt="Ảnh sản phẩm"
                  style="width: 80px; height: 80px; object-fit: cover"
                />

                <div class="flex-grow-1">
                  <div class="fw-bold fs-6">
                    {{ item.ten }}
                    <small class="text-muted"> ({{ item.maSKU }})</small>
                  </div>

                  <div v-if="item.thuocTinh" class="small text-muted mt-1">
                    <span
                      v-for="(value, key) in item.thuocTinh"
                      :key="key"
                      class="me-3"
                    >
                      <strong>{{ key }}:</strong> {{ value }}
                    </span>
                  </div>

                  <div class="mt-2">
                    <span class="badge bg-secondary px-2 py-1">SL: {{ item.soLuong }}</span>
                  </div>
                </div>

                <div class="text-end fw-bold fs-5 text-danger">
                  {{ formatCurrency(item.gia * item.soLuong) }}
                  <div v-if="item.soLuong > 1" class="small text-muted fw-normal" style="font-size: 0.8rem;">
                     {{ formatCurrency(item.gia) }} / cái
                  </div>
                </div>
              </div>
            </li>
          </ul>

          <div class="card-footer bg-light p-3">
            <p class="mb-2 d-flex justify-content-between fs-6">
              <strong>Tổng tiền gốc:</strong>
              <span>{{ formatCurrency(totalPrice) }}</span>
            </p>
            <p v-if="selectedVoucher" class="mb-2 text-success d-flex justify-content-between fs-6">
              <span>
                <i class="bi bi-ticket-detailed me-1"></i>
                <strong>Voucher:</strong> {{ selectedVoucher.voucher.codeVoucher }}
              </span>
              <span>-{{ formatCurrency(discountAmount) }}</span>
            </p>
            <p class="fw-bold fs-4 text-primary d-flex justify-content-between align-items-center border-top pt-2 mt-2 mb-0">
              <span>Tổng thanh toán:</span>
              <span>{{ formatCurrency(finalPrice) }}</span>
            </p>
          </div>
        </div>

        <div v-else class="text-center p-5 bg-light rounded-4">
            <i class="bi bi-cart-x" style="font-size: 4rem; color: #6c757d;"></i>
            <h4 class="mt-3 text-muted">Giỏ hàng của bạn đang trống</h4>
            <p>Bạn chưa chọn sản phẩm nào để đặt hàng.</p>
            <button @click="$router.push('/')" class="btn btn-primary rounded-pill px-4">
                <i class="bi bi-arrow-left me-2"></i> Quay lại trang chủ
            </button>
        </div>
      </div>

      <div class="col-lg-4">
        <form v-if="items.length" @submit.prevent="submitOrder" class="card shadow-sm border-0 p-4 rounded-4 sticky-top" style="top: 20px;">
          <h5 class="fw-bold mb-3 d-flex align-items-center">
            <i class="bi bi-truck me-2"></i> Thông tin giao hàng
          </h5>

          <div class="mb-3">
            <label for="tenNguoiNhan" class="form-label fw-medium">Họ và tên người nhận:</label>
            <div class="input-group">
              <span class="input-group-text bg-light"><i class="bi bi-person text-primary"></i></span>
              <input id="tenNguoiNhan" v-model.trim="order.tenNguoiNhan" class="form-control" required placeholder="Nguyễn Văn A" />
            </div>
          </div>

          <div class="mb-3">
            <label for="diaChi" class="form-label fw-medium">Địa chỉ:</label>
             <div class="input-group">
                <span class="input-group-text bg-light"><i class="bi bi-geo-alt text-primary"></i></span>
                <input id="diaChi" v-model.trim="order.diaChiGiaoHang" class="form-control" required placeholder="Số 1, đường ABC, phường XY..." />
              </div>
          </div>

          <div class="mb-3">
            <label for="sdt" class="form-label fw-medium">Số điện thoại:</label>
             <div class="input-group">
                <span class="input-group-text bg-light"><i class="bi bi-telephone text-primary"></i></span>
                <input id="sdt" v-model.trim="order.soDienThoai" class="form-control" required placeholder="09xxxxxxxx" />
              </div>
          </div>
          
          <div class="mb-3">
            <label for="thanhToan" class="form-label fw-medium">Phương thức thanh toán:</label>
            <div class="input-group">
               <span class="input-group-text bg-light"><i class="bi bi-credit-card text-primary"></i></span>
                <select id="thanhToan" v-model="order.phuongThucThanhToan" class="form-select">
                  <option value="COD">Thanh toán khi nhận hàng (COD)</option>
                  <option value="BANK">Chuyển khoản ngân hàng</option>
                </select>
            </div>
          </div>

          <div class="mb-3">
            <label for="ghiChu" class="form-label fw-medium">Ghi chú:</label>
             <div class="input-group">
                 <span class="input-group-text bg-light"><i class="bi bi-pencil-square text-primary"></i></span>
                 <textarea id="ghiChu" v-model="order.ghiChu" class="form-control" rows="2" placeholder="Giao hàng giờ hành chính..."></textarea>
              </div>
          </div>

          <div class="mb-3">
            <label class="form-label fw-medium">🎟️ Voucher:</label>
            <div>
              <button type="button" class="btn btn-outline-primary rounded-3 w-100" @click="showVoucherModal = true">
                <span v-if="!selectedVoucher">Chọn hoặc nhập mã</span>
                <span v-else class="text-truncate">Đã chọn: {{ selectedVoucher.voucher.codeVoucher }}</span>
              </button>
            </div>
          </div>

          <button type="submit" class="btn btn-primary w-100 rounded-3 fw-bold btn-lg">
            <i class="bi bi-bag-check-fill me-2"></i> Xác nhận đặt hàng
          </button>
        </form>
      </div>
    </div>

    <div v-if="showVoucherModal" class="modal-backdrop">
      <div class="modal-dialog">
        <div class="modal-content p-3 rounded-4 shadow-lg">
          <div class="modal-header border-0">
            <h5 class="modal-title fw-bold">Chọn Voucher</h5>
            <button type="button" class="btn-close" @click="showVoucherModal = false"></button>
          </div>

          <div class="modal-body" style="max-height: 400px; overflow-y: auto">
              <div
                v-for="vc in vouchers"
                :key="vc.id"
                class="voucher-item-wrapper"
                @click="!getVoucherDisableReason(vc) && (selectedVoucherId = vc.id)"
              >
                <div
                  class="voucher-item"
                  :class="{
                    'selected': selectedVoucherId === vc.id,
                    'disabled': getVoucherDisableReason(vc)
                  }"
                >
                  <div class="voucher-brand">
                      <i v-if="vc.voucher.loaiGiam === 1" class="bi bi-percent fs-1"></i>
                      <i v-else class="bi bi-tag-fill fs-1"></i>
                  </div>
                  <div class="voucher-content">
                    <h6 class="fw-bold mb-1">{{ vc.voucher.tenVoucher }}</h6>
                    <p class="small text-muted mb-2">Mã: {{ vc.voucher.codeVoucher }}</p>
                    
                    <p class="mb-1 small">
                      <strong>Giảm: </strong>
                      <span v-if="vc.voucher.loaiGiam === 1">
                        {{ vc.voucher.giaTriGiam * 100 }}% (tối đa {{ formatCurrency(vc.voucher.giamToiDa) }})
                      </span>
                      <span v-else>{{ formatCurrency(vc.voucher.giaTriGiam) }}</span>
                    </p>
                    
                    <p v-if="vc.voucher.dieuKienGiam > 0" class="mb-1 small">
                      <strong>Điều kiện: </strong> Đơn tối thiểu {{ formatCurrency(vc.voucher.dieuKienGiam) }}
                    </p>
                    
                      <div class="voucher-expiry mt-2 pt-2 border-top">
                        <div class="d-flex justify-content-between align-items-center">
                            <span class="badge bg-info-subtle text-info-emphasis rounded-pill">
                                <i class="bi bi-ticket-perforated me-1"></i>
                                Còn lại: {{ vc.soLanSuDung }} lượt
                            </span>
                            <span class="d-flex align-items-center">
                                <i class="bi bi-clock me-2"></i>
                                <span v-if="daysLeft(vc.voucher.ngayKetThuc) > 0" class="text-success fw-bold">
                                    Còn {{ daysLeft(vc.voucher.ngayKetThuc) }} ngày
                                </span>
                                <span v-else-if="daysLeft(vc.voucher.ngayKetThuc) === 0" class="text-warning fw-bold">
                                    Hết hạn hôm nay
                                </span>
                                <span v-else class="text-danger fw-bold">
                                    Đã hết hạn
                                </span>
                            </span>
                        </div>
                        </div>

                  </div>
                  <div v-if="getVoucherDisableReason(vc)" class="voucher-disabled-overlay">
                    <span>{{ getVoucherDisableReason(vc) }}</span>
                  </div>
                </div>
              </div>
          </div>

          <div class="modal-footer border-0">
            <button class="btn btn-secondary rounded-3" @click="showVoucherModal = false">Trở lại</button>
            <button class="btn btn-primary rounded-3 fw-bold" @click="confirmVoucher">OK</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
// ✅ Đã xóa import 'fetchMyInfo' để tránh lỗi màn hình trắng
import { createOrder, fetchMyVouchers } from "../service/api.js";

export default {
  name: "Checkout",
  data() {
    return {
      items: [],
      order: {
        tenNguoiNhan: "", // ✅ BỔ SUNG TRƯỜNG MỚI
        diaChiGiaoHang: "",
        soDienThoai: "",
        phuongThucThanhToan: "COD",
        ghiChu: ""
      },
      vouchers: [],
      selectedVoucherId: "",
      showVoucherModal: false,
    };
  },
  computed: {
    totalPrice() {
      return this.items.reduce((sum, item) => sum + item.gia * item.soLuong, 0);
    },
    selectedVoucher() {
      return this.vouchers.find(vc => vc.id === this.selectedVoucherId) || null;
    },
    discountAmount() {
      if (!this.selectedVoucher) return 0;
      const v = this.selectedVoucher.voucher;
      // Sửa điều kiện: dùng >= 0 để cho phép voucher 0đ
      if (this.totalPrice < (v.dieuKienGiam || 0)) return 0;
      
      let giamGia = v.loaiGiam === 0 ? v.giaTriGiam : this.totalPrice * v.giaTriGiam;
      return v.giamToiDa ? Math.min(giamGia, v.giamToiDa) : giamGia;
    },
    finalPrice() {
      return Math.max(this.totalPrice - this.discountAmount, 0);
    }
  },
  async created() {
    // 1. Lấy thông tin sản phẩm từ query
    if (this.$route.query.items) {
      try {
        const parsedItems = JSON.parse(this.$route.query.items);
        this.items = parsedItems.map(item => {
          return {
            ...item,
            ten: item.tenSanPham || item.tenPhuKien, 
            maSKU: item.maSKU || item.maSKUPhuKien 
          };
        });
      } catch (e) {
        console.error("Lỗi phân tích JSON", e);
        this.items = [];
      }
    }

    // 2. Tải voucher
    try {
      this.vouchers = await fetchMyVouchers();
    } catch (err) {
      console.error("❌ Lỗi fetch voucher:", err);
    }

    // 3. ✅ ĐÃ XÓA loadUserInfo() ĐỂ TRÁNH LỖI MÀN HÌNH TRẮNG
    // Giờ người dùng sẽ phải tự điền thông tin
  },
  methods: {
    // ❌ ĐÃ XÓA HÀM loadUserInfo()
    
    async submitOrder() {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          alert("Bạn cần đăng nhập để đặt hàng!");
          this.$router.push("/login");
          return;
        }
        if (!this.items.length) {
          alert("❌ Không có sản phẩm nào để đặt hàng!");
          return;
        }
        
        // Lọc ID sản phẩm và phụ kiện
        const gioHangChiTietSanPhamIds = this.items
          .filter(item => item.maSKU) // Giả định sản phẩm có maSKU
          .map(item => item.id);
        
        const gioHangChiTietPhuKienIds = this.items
          .filter(item => item.maSKUPhuKien) // Giả định phụ kiện có maSKUPhuKien
          .map(item => item.id);
          
        const payload = {
          ...this.order, // order object giờ đã chứa tenNguoiNhan
          gioHangChiTietSanPhamIds: gioHangChiTietSanPhamIds,
          gioHangChiTietPhuKienIds: gioHangChiTietPhuKienIds,
          userVoucherId: this.selectedVoucherId || null
        };
        
        // Kiểm tra lại các trường required
        if (!payload.tenNguoiNhan || !payload.diaChiGiaoHang || !payload.soDienThoai) {
            alert("Vui lòng điền đầy đủ Tên người nhận, Địa chỉ và Số điện thoại.");
            return;
        }

        const res = await createOrder(payload);

        // Chuyển hướng về trang chủ và báo thành công (ví dụ)
        this.$router.push({ 
          name: "TrangChu", 
          query: { 
            order_success: 'true', 
            order_code: res.maDonHang 
          } 
        });

      } catch (err) {
        console.error("❌ Lỗi đặt hàng:", err);
        alert("Đặt hàng thất bại! " + (err.response?.data?.message || err.message));
      }
    },
    confirmVoucher() {
      this.showVoucherModal = false;
    },
    formatCurrency(value) {
      if (!value) return "0 ₫";
      return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);
    },
    formatDate(dateStr) {
      if (!dateStr) return "";
      return new Date(dateStr).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
      });
    },
    getVoucherDisableReason(vc) {
        const today = new Date();
        const end = new Date(vc.voucher.ngayKetThuc);
        
        // Cần setHours để so sánh ngày chính xác
        today.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999); // Voucher có hạn đến hết ngày

        if (vc.soLanSuDung <= 0) { // Sửa từ vc.trangThai === 2
            return "Đã hết lượt sử dụng";
        }
        if (this.totalPrice < (vc.voucher.dieuKienGiam || 0)) {
            return `Cần đơn hàng tối thiểu ${this.formatCurrency(vc.voucher.dieuKienGiam)}`;
        }
        if (today > end) {
            return "Đã hết hạn";
        }
        // Bỏ logic vc.voucher.soLanSuDung <= 0 vì đã check vc.soLanSuDung ở trên
        return null;
    }
  }
};
</script>

<script setup>
// HÀM TÍNH SỐ NGÀY CÒN LẠI
function daysLeft(endDate) {
  if (!endDate) return null;
  const today = new Date();
  const end = new Date(endDate);
  
  // Chuẩn hóa về 0 giờ để so sánh ngày
  today.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);

  const diffTime = end.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}
</script>


<style scoped>
.product-item {
    transition: all 0.2s ease-in-out;
}
.product-item:hover {
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  z-index: 10;
}
.modal-backdrop {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}
.modal-dialog {
  background: #fff;
  border-radius: 12px;
  width: 500px;
  max-width: 95%;
}

/* --- ✅ CSS ĐỂ BO TRÒN INPUT GROUP --- */
.input-group {
    /* Sử dụng biến radius của bootstrap để đồng bộ */
    border-radius: var(--bs-border-radius-lg); /* Dùng bo tròn lớn hơn cho đẹp */
    overflow: hidden; /* Quan trọng: để bo góc hoạt động */
    border: 1px solid #dee2e6;
    transition: box-shadow 0.15s ease-in-out;
}
.input-group .form-control,
.input-group .form-select,
.input-group .input-group-text {
    border: none; /* Bỏ border riêng */
}
.input-group .form-control:focus,
.input-group .form-select:focus {
    box-shadow: none; /* Bỏ shadow khi focus */
    z-index: 0;
}
.input-group:focus-within {
    /* Thêm shadow focus vào cả group */
    box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.25);
    border-color: #86b7fe;
}
.form-label.fw-medium {
    font-weight: 500 !important;
}

/* --- CSS NÂNG CẤP CHO VOUCHER (Giữ nguyên) --- */
.voucher-item-wrapper {
  position: relative;
  margin-bottom: 1rem;
  cursor: pointer;
  border-radius: 8px;
  overflow: hidden;
}

.voucher-item {
  display: flex;
  background-color: #fff;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  transition: all 0.3s ease;
  overflow: hidden;
  position: relative;
}
.voucher-item::before { /* Đường đục lỗ */
    content: '';
    position: absolute;
    left: 80px;
    top: -10px;
    bottom: -10px;
    width: 2px;
    background-image: linear-gradient(to bottom, #ccc 50%, transparent 50%);
    background-size: 1px 10px;
    background-repeat: repeat-y;

}

.voucher-item-wrapper:hover .voucher-item:not(.disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  border-color: #0d6efd;
}

.voucher-brand {
  flex-shrink: 0;
  width: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f0f8ff;
  color: #0d6efd;
}

.voucher-content {
  padding: 1rem;
  flex-grow: 1;
}

.voucher-item.selected {
  border-color: #0d6efd;
  box-shadow: 0 0 0 3px rgba(13, 110, 253, 0.25);
}

/* Dấu tick cho voucher được chọn */
.voucher-item.selected::after {
    content: '✅';
    position: absolute;
    top: 5px;
    right: 10px;
    font-size: 1.2rem;
}

.voucher-item.disabled {
    cursor: not-allowed;
}
.voucher-item.disabled .voucher-brand {
    background-color: #f8f9fa;
    color: #adb5bd;
}

.voucher-item.disabled .voucher-content {
    opacity: 0.6;
}

.voucher-disabled-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(255, 255, 255, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #dc3545;
    font-weight: bold;
    text-align: center;
    padding: 0 1rem;
    font-size: 0.9rem;
}

.voucher-expiry {
    font-size: 0.85rem;
}

</style>