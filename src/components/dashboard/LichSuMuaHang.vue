<template>
  <div class="page-container">
    <h3 class="fw-bolder text-dark text-center mb-4">Lịch Sử Mua Hàng</h3>

    <div class="d-flex justify-content-center mb-4">
      <div class="filter-tabs" ref="filterTabsContainer">
        <span class="glider" :style="gliderStyle"></span>
        <button v-for="(tab, index) in filterTabsWithCounts" :key="tab.name" :ref="el => { if (el) tabRefs[index] = el }" class="btn" :class="{'active': tab.name === activeFilter}" @click="handleTabClick(tab.name)">
          {{ tab.name }}
          <span v-if="tab.count > 0" class="tab-count">{{ tab.count }}</span>
        </button>
      </div>
    </div>

    <div class="search-bar-container mb-4">
      <div class="input-group shadow-sm">
        <span class="input-group-text" id="search-icon"><i class="bi bi-search"></i></span>
        <input 
          type="text" 
          class="form-control" 
          placeholder="Tìm theo Mã đơn hàng, Tên sản phẩm, hoặc SKU..." 
          v-model="searchQuery"
          aria-label="Tìm kiếm" 
          aria-describedby="search-icon"
        >
      </div>
    </div>

    <div class="content-area">
      <div v-if="isLoading" class="card shadow-sm text-center p-5 border-0">
        <div class="spinner-border text-danger" style="width: 3rem; height: 3rem;" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="text-muted mt-3 fw-bold">Đang tải lịch sử đơn hàng...</p>
      </div>

      <div v-else-if="error" class="alert alert-danger shadow-sm d-flex align-items-center border-0">
        <i class="bi bi-exclamation-triangle-fill fs-4 me-3"></i>
        <div>
          <strong class="d-block">Đã xảy ra lỗi!</strong> {{ error }}
        </div>
      </div>

      <div v-else>
        <div v-if="processedFilteredOrders.length > 0">
          <div v-for="order in processedFilteredOrders" :key="order.maDonHang" class="card shadow-sm mb-4 border-0 order-card">
            
            <div class="card-header bg-white p-3 d-flex justify-content-between align-items-center">
              <div>
                <h5 class="mb-0 fw-bold text-dark">Đơn hàng #{{ order.maDonHang }}</h5>
                <small class="text-muted">Ngày đặt: {{ formatDate(order.ngayDat) }}</small>
              </div>
              <span class="badge fs-6 rounded-pill px-3 py-2" :class="getStatusInfo(order.trangThai).class">
                  <i :class="getStatusInfo(order.trangThai).icon" class="me-1"></i>
                  {{ getStatusInfo(order.trangThai).text }}
              </span>
            </div>
            
            <div class="card-body pb-0 pt-4 px-4">
                <div class="order-timeline">
                    <div class="timeline-step" :class="{ 'active': order.trangThai >= 0, 'completed': order.trangThai > 0 }">
                        <div class="timeline-dot"><i class="bi bi-clock-history"></i></div>
                        <div class="timeline-text">Chờ xác nhận</div>
                    </div>
                    <div class="timeline-line"></div>
                    <div class="timeline-step" :class="{ 'active': order.trangThai >= 1, 'completed': order.trangThai > 1 }">
                        <div class="timeline-dot"><i class="bi bi-truck"></i></div>
                        <div class="timeline-text">Đang giao</div>
                    </div>
                    <div class="timeline-line"></div>
                    <div class="timeline-step" :class="{ 'active': order.trangThai >= 2, 'completed': order.trangThai > 2 }">
                        <div class="timeline-dot"><i class="bi bi-check-circle-fill"></i></div>
                        <div class="timeline-text">Hoàn thành</div>
                    </div>
                </div>
            </div>

            <div class="card-body p-3 p-md-4">
              
              <div class="delivery-info-section mb-0 p-3 rounded">
                <h6 class="section-title"><i class="bi bi-box-seam-fill"></i>Thông tin nhận hàng</h6>
                
                <div class="delivery-details">
                  <div class="detail-item">
                    <i class="bi bi-person-fill"></i>
                    <span><strong>Người nhận:</strong> {{ order.tenNguoiNhan }}</span>
                  </div>
                  <div class="detail-item">
                    <i class="bi bi-telephone-fill"></i>
                    <span><strong>SĐT:</strong> {{ order.soDienThoai }}</span>
                  </div>
                  
                  <div class="detail-item full-width">
                    <i class="bi bi-credit-card-fill"></i>
                    <span><strong>Thanh toán:</strong> {{ order.phuongThucThanhToan }}</span>
                  </div>
                  
                  <div class="detail-item full-width">
                    <i class="bi bi-geo-alt-fill"></i>
                    <span><strong>Địa chỉ:</strong> {{ order.diaChiGiaoHang }}</span>
                  </div>
                </div>
              </div>

              <hr class="my-4">

              <div class="product-list-container">
                <h6 class="section-title"><i class="bi bi-cart-fill"></i>Chi tiết sản phẩm</h6>
                
                <div v-for="(item) in order.groupedChiTietList" :key="item.maSKU" class="order-item-row">
                  
                  <div class="item-image">
                    <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.tenSanPham" class="img-fluid rounded">
                    <div v-else class="image-placeholder">
                        <i class="bi bi-image"></i>
                    </div>
                  </div>

                  <div class="item-info">
                      <span class="fw-bold">{{ item.tenSanPham || item.tenPhuKien }}</span>
                      <small v-if="item.thuocTinh" class="text-muted d-block">{{ item.thuocTinh }}</small>
                      <small class="text-muted d-block">SKU: {{ item.maSKU || item.maSKUPhuKien }}</small>
                      <small v-if="item.imei" class="text-primary d-block fw-bold" style="word-break: break-word;">IMEI: {{ item.imei }}</small>
                  </div>
                  
                  <div class="item-qty">x{{ item.soLuong }}</div>
                  <div class="item-price">{{ formatCurrency(item.gia) }}</div>
                </div>
              </div>

              <div v-if="order.voucher">
                <hr class="my-3">
                <div class="voucher-info p-3 rounded">
                    <div class="voucher-details small">
                      <div class="fw-bold"><i class="bi bi-ticket-detailed me-2"></i>{{ order.voucher.tenVoucher }}</div>
                      <div><span class="badge bg-success-subtle text-success-emphasis">{{ order.voucher.maVoucher }}</span></div>
                    </div>
                </div>
              </div>

            </div>
            
            <div class="card-footer bg-white p-3 d-flex flex-wrap justify-content-between align-items-center gap-3">
              <div class="order-actions">
                  <button v-if="order.trangThai === 0" class="btn btn-sm btn-outline-danger" @click="handleCancelOrder(order)">
                    <i class="bi bi-x-circle me-1"></i>Hủy đơn
                  </button>
                  <button v-else-if="order.trangThai === 3" class="btn btn-sm btn-outline-primary" @click="handleReOrder(order)">
                    <i class="bi bi-arrow-clockwise me-1"></i>Mua lại
                  </button>
                  <button v-else class="btn btn-sm btn-outline-secondary">
                    <i class="bi bi-telephone me-1"></i>Liên hệ hỗ trợ
                  </button>
              </div>
              
              <div class="order-totals text-end">
                  <div class="total-row">
                      <span class="text-muted">Tạm tính:</span>
                      <span class="fw-medium">{{ formatCurrency(order.tongTienTruocGiam) }}</span>
                  </div>
                  <div class="total-row" v-if="order.soTienGiam > 0">
                      <span class="text-muted">Giảm giá:</span>
                      <span class="fw-medium text-success">-{{ formatCurrency(order.soTienGiam) }}</span>
                  </div>
                  <div class="total-row final-total mt-1">
                      <span class="fw-bold fs-5">Tổng tiền:</span>
                      <span class="fw-bolder text-danger fs-5 ms-2">{{ formatCurrency(order.tongTien) }}</span>
                  </div>
              </div>
            </div>
          </div>
        </div>
        
        <div v-else>
          <div v-if="isSearching" class="card shadow-sm text-center p-5 border-0 bg-white empty-state-card">
            <i class="bi bi-search display-3 text-muted mb-3"></i>
            <h5 class="fw-bold">Không tìm thấy kết quả</h5>
            <p class="text-muted mt-2">Không tìm thấy đơn hàng nào khớp với "<strong>{{ searchQuery }}</strong>".</p>
          </div>
          <div v-else class="card shadow-sm text-center p-5 border-0 bg-white empty-state-card">
            <i class="bi bi-box-seam display-3 text-muted mb-3"></i>
            <h5 class="fw-bold">Chưa có đơn hàng</h5>
            <p class="text-muted mt-2">Bạn chưa có đơn hàng nào ở trạng thái này.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { nextTick } from 'vue';
import { 
  fetchOrdersByStatusForUser,
  huyDonHangChoXacNhan 
} from '@/service/api';

const STATUS_MAP = {
  0: { text: "Chờ xác nhận",   class: "bg-warning-subtle text-warning-emphasis", icon: "bi-clock-history" },
  1: { text: "Đang giao hàng",  class: "bg-info-subtle text-info-emphasis",       icon: "bi-truck" },
  2: { text: "Hoàn thành",     class: "bg-success-subtle text-success-emphasis", icon: "bi-check-circle-fill" },
  3: { text: "Đã hủy",        class: "bg-danger-subtle text-danger-emphasis",   icon: "bi-x-circle-fill" },
  4: { text: "Chờ thanh toán", class: "bg-primary-subtle text-primary-emphasis", icon: "bi-credit-card" },
};

const FILTER_TABS = [
  { name: "Chờ xác nhận",   statuses: [0] },
  { name: "Chờ thanh toán", statuses: [4] },
  { name: "Đang giao hàng", statuses: [1] },
  { name: "Hoàn thành",     statuses: [2] },
  { name: "Đã hủy",        statuses: [3] },
];

export default {
  name: 'LichSuDonHang',
  data() {
    return {
      filterTabs: FILTER_TABS,
      activeFilter: "Chờ xác nhận",
      allOrders: [],
      searchQuery: '',
      isLoading: false,
      error: null,
      tabRefs: [],
      gliderStyle: {},
    }
  },
  computed: {
    orderCounts() {
      const counts = {};
      this.filterTabs.forEach(tab => {
        counts[tab.name] = this.allOrders.filter(order => tab.statuses.includes(order.trangThai)).length;
      });
      return counts;
    },
    filterTabsWithCounts() {
      return this.filterTabs.map(tab => ({
        ...tab,
        count: this.orderCounts[tab.name] || 0
      }));
    },
    isSearching() {
      return this.searchQuery && this.searchQuery.trim() !== '';
    },
    filteredOrders() {
      const activeTab = this.filterTabs.find(tab => tab.name === this.activeFilter);
      if (!activeTab) return [];
      
      let orders = this.allOrders
        .filter(order => activeTab.statuses.includes(order.trangThai));

      if (this.isSearching) {
        const query = this.searchQuery.toLowerCase().trim();
        orders = orders.filter(order => {
          const matchOrderId = order.maDonHang.toString().includes(query);
          const matchProduct = (order.chiTietList || []).some(item => 
            (item.tenSanPham && item.tenSanPham.toLowerCase().includes(query)) ||
            (item.maSKU && item.maSKU.toLowerCase().includes(query))
          );
          return matchOrderId || matchProduct;
        });
      }
      return orders.sort((a, b) => new Date(b.ngayDat) - new Date(a.ngayDat));
    },

    // ✅ Gộp chi tiết đơn hàng và tự gán ảnh theo maSKU
    processedFilteredOrders() {
      return this.filteredOrders.map(order => {
        if (!order.chiTietList || !Array.isArray(order.chiTietList)) {
          console.warn(`Đơn hàng #${order.maDonHang} có chiTietList không hợp lệ.`);
          return { ...order, groupedChiTietList: [] };
        }

        const grouped = new Map();

        for (const item of order.chiTietList) {
          if (!item) continue;

          const key = item.maSKU || item.maSKUPhuKien || `unknown_${Math.random()}`;
          if (!grouped.has(key)) {
            grouped.set(key, { 
              ...item, 
              soLuong: 0, 
              imeiList: []
            });
          }

          const groupedItem = grouped.get(key);
          groupedItem.soLuong += (Number(item.soLuong) || 1);
          if (item.imei) groupedItem.imeiList.push(item.imei);
        }

        const groupedChiTietList = Array.from(grouped.values());

        for (const item of groupedChiTietList) {
          if (item.imeiList.length > 0) {
            const uniqueImeis = [...new Set(item.imeiList.filter(Boolean))];
            item.imei = uniqueImeis.join(', ');
          }

          // ✅ Gán ảnh theo maSKU hoặc maSKUPhuKien
          const sku = item.maSKU || item.maSKUPhuKien;
          if (sku) {
            const isAccessory = sku.startsWith('ACC');
            const folder = isAccessory 
              ? 'DanhSachAnhBienThePK' 
              : 'DanhSachAnhBienThe';
            
            // Gán trực tiếp đường dẫn ảnh mặc định (.jpeg)
            item.imageUrl = `/images/${folder}/${sku}.jpeg`;
          }
        }

        return { ...order, groupedChiTietList };
      });
    }
  },
  methods: {
    getStatusInfo(statusId) {
      return STATUS_MAP[statusId] || { text: "Không rõ", class: "bg-secondary-subtle text-secondary-emphasis", icon: "bi-question-circle-fill" };
    },
    updateGlider() {
      const activeTabIndex = this.filterTabs.findIndex(tab => tab.name === this.activeFilter);
      if (activeTabIndex === -1 || !this.tabRefs[activeTabIndex]) return;
      const activeTab = this.tabRefs[activeTabIndex];
      this.gliderStyle = {
        width: `${activeTab.offsetWidth}px`,
        transform: `translateX(${activeTab.offsetLeft}px)`,
      };
    },
    handleTabClick(tabName) {
      this.activeFilter = tabName;
    },
    async loadOrders() {
      this.isLoading = true;
      this.error = null;
      try {
        const statusPromises = [0, 1, 2, 3, 4].map(status => fetchOrdersByStatusForUser(status));
        const results = await Promise.all(statusPromises);
        this.allOrders = results.flat().filter(Boolean);
      } catch (err) {
        console.error("Lỗi khi tải đơn hàng:", err);
        this.error = "Không thể tải được lịch sử đơn hàng của bạn.";
      } finally {
        this.isLoading = false;
        await nextTick();
        this.updateGlider();
      }
    },
    async handleCancelOrder(order) {
      if (!confirm(`Bạn có chắc chắn muốn HỦY đơn hàng #${order.maDonHang} không?`)) {
        return;
      }
      try {
        const message = await huyDonHangChoXacNhan(order.maDonHang);
        alert(message);
        await this.loadOrders();
      } catch (err) {
        const errorMessage = err.response?.data || "Có lỗi xảy ra khi hủy đơn hàng.";
        alert(`Lỗi: ${errorMessage}`);
      }
    },
    handleReOrder(order) {
      alert(`Đang xử lý mua lại đơn hàng #${order.maDonHang}. Tính năng này cần được cài đặt.`);
    },
    formatCurrency(value) {
      return typeof value === 'number'
        ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)
        : "0đ";
    },
    formatDate(dateString) {
      if (!dateString) return '';
      const options = { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' };
      return new Date(dateString).toLocaleDateString('vi-VN', options);
    },
  },
  watch: {
    activeFilter: {
      handler() {
        nextTick(() => {
          this.updateGlider();
        });
      },
      immediate: true
    }
  },
  mounted() {
    this.loadOrders();
    window.addEventListener('resize', this.updateGlider);
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.updateGlider);
  }
};
</script>



<style scoped>
/* ✅ CSS CHO TRẠNG THÁI RỖNG */
.empty-state-card {
  border: 2px dashed #e0e0e0;
  background-color: #fdfdfd !important;
}
.empty-state-card i {
  opacity: 0.6;
}

/* ✅ CSS CHO TIÊU ĐỀ PHÂN KHÚC */
.section-title {
  font-weight: 700;
  color: #343a40;
  margin-bottom: 1rem; /* More space */
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 1.1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #eee; /* Add a subtle line */
}
.section-title i {
  color: #dc3545;
}


/* CSS CHO THANH TÌM KIẾM */
.search-bar-container {
  max-width: 700px;
  margin: 0 auto;
}
.search-bar-container .form-control {
  padding-left: 0;
  border-left: 0;
}
.search-bar-container .form-control:focus {
  box-shadow: 0 0 0 0.25rem rgba(220, 53, 69, 0.25);
  border-color: #ced4da;
}
.search-bar-container .input-group-text {
  border-right: 0;
  background-color: #fff;
}
/* ----- */

.order-timeline {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: 0 1rem;
    position: relative;
}
.timeline-step {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    width: 100px;
    font-size: 0.8rem;
    color: #adb5bd;
    position: relative;
    z-index: 2;
}
.timeline-dot {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background-color: #e9ecef;
    border: 3px solid #dee2e6;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.2rem;
    margin-bottom: 0.5rem;
    transition: all 0.3s ease;
}
.timeline-line {
    position: absolute;
    top: 20px;
    left: 15%;
    right: 15%;
    height: 4px;
    background-color: #dee2e6;
    z-index: 1;
}
.timeline-step.active .timeline-dot {
    border-color: #dc3545;
    background-color: #fff;
    color: #dc3545;
}
.timeline-step.active .timeline-text {
    color: #212529;
    font-weight: 500;
}
.timeline-step.completed .timeline-dot {
    border-color: #198754;
    background-color: #198754;
    color: #fff;
}

.order-item-row {
    display: grid;
    grid-template-columns: 60px 1fr auto auto; 
    gap: 1rem;
    align-items: center;
    padding: 0.75rem 0;
    border-bottom: 1px dashed #e9ecef;
}
.order-item-row:last-child {
    border-bottom: none;
}
.item-qty { 
  text-align: center; 
  color: #6c757d;
  font-size: 0.9rem;
}
.item-price { 
  text-align: right; 
  font-weight: 500;
  white-space: nowrap;
}
.item-info {
  line-height: 1.4;
}

.item-image .img-fluid {
    width: 60px;
    height: 60px;
    object-fit: cover;
    border: 1px solid #dee2e6;
}
.item-image .image-placeholder {
    width: 60px;
    height: 60px;
    background-color: #f8f9fa;
    border: 1px solid #dee2e6;
    border-radius: 0.375rem;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    color: #adb5bd;
}

.delivery-info-section {
    background-color: #fdfdfd;
    border: 1px solid #e9ecef;
}
.delivery-details {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
}
.delivery-details .detail-item {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    font-size: 0.9rem;
}

/* ✅ CSS NÂNG CẤP ICON */
.delivery-details .detail-item i {
    margin-top: 3px;
    font-size: 1.1rem;
    width: 20px;
    text-align: center;
    color: #dc3545;
    opacity: 0.9;
}
.delivery-details .detail-item.full-width {
    grid-column: 1 / -1;
}

.order-totals {
    min-width: 250px;
    font-size: 0.95rem;
}
.order-totals .total-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
}
.order-totals .final-total span {
    line-height: 1.2;
}

@import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700;800&display=swap');
body { font-family: 'Be Vietnam Pro', sans-serif; color: #212529; }
.page-container { background-color: #f8f9fa; padding: 1.5rem; }
.card { border-radius: 0.75rem; }
.filter-tabs { position: relative; display: inline-flex; align-items: center; background-color: white; border-radius: 99px; padding: 5px; box-shadow: 0 2px 10px rgba(0,0,0,0.08); border: 1px solid #dee2e6; }
.filter-tabs .btn { position: relative; z-index: 2; border: none; background: transparent; color: #6c757d; font-weight: 500; padding: 0.5rem 1.25rem; border-radius: 99px; transition: color 0.3s ease-in-out; display: flex; align-items: center; gap: 0.5rem; }
.filter-tabs .btn.active { color: white; }
.glider { position: absolute; z-index: 1; top: 5px; left: 0; height: calc(100% - 10px); background-color: #dc3545; border-radius: 99px; box-shadow: 0 4px 10px rgba(220, 53, 69, 0.3); transition: width 0.3s cubic-bezier(0.25, 0.8, 0.25, 1), transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1); }
.tab-count { background-color: rgba(0,0,0,0.08); color: #6c757d; font-size: 0.75em; padding: 2px 8px; border-radius: 8px; font-weight: 700; transition: all 0.3s ease; }
.filter-tabs .btn.active .tab-count { background-color: rgba(255,255,255,0.25); color: white; }
.order-card { transition: transform 0.2s ease, box-shadow 0.2s ease; }
.order-card:hover { transform: translateY(-5px); box-shadow: 0 .5rem 1.5rem rgba(0,0,0,.08)!important; }

.voucher-info { 
  background-color: #e6f7ff; 
  border: 1px solid #b3e0ff; 
}
.voucher-details { 
  display: flex; 
  justify-content: space-between; 
  align-items: center; 
}

@media (max-width: 768px) {
  .page-container { padding: 1rem; }
  .filter-tabs { width: 100%; overflow-x: auto; justify-content: flex-start; -ms-overflow-style: none; scrollbar-width: none; }
  .filter-tabs::-webkit-scrollbar { display: none; }
  .delivery-details { grid-template-columns: 1fr; }
  .order-item-row {
      grid-template-columns: 50px 1fr auto;
      grid-template-areas: 
       "img info price"
       "img info qty";
      gap: 0.25rem 0.75rem;
  }
  .item-image { grid-area: img; }
  .item-info { grid-area: info; }
  .item-price { 
    grid-area: price; 
    align-self: flex-end; 
  }
  .item-qty { 
    grid-area: qty; 
    text-align: right; 
    align-self: flex-start;
    font-size: 0.9rem;
  }
}
</style>