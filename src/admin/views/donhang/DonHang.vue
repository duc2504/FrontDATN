<template>
  <div class="page-container" data-bs-theme="light">
    <div
      class="modal fade"
      ref="notificationModalRef"
      tabindex="-1"
      aria-hidden="true"
    >
      <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content border-0 shadow-lg notification-modal">
          <div class="modal-body text-center p-4">
            <div :class="`notification-icon icon-${notification.type}`">
              <i class="bi" :class="notification.type === 'success' ? 'bi-check-lg' : 'bi-exclamation-triangle-fill'"></i>
            </div>
            <h4 class="mt-3 fw-bold">{{ notification.title }}</h4>
            <p class="text-muted">{{ notification.message }}</p>
            <button
              type="button"
              class="btn mt-3 w-100"
              :class="notification.type === 'success' ? 'btn-success' : 'btn-danger'"
              @click="hideNotification"
            >
              OK
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="card shadow-sm mb-4 filter-toolbar">
      <div class="card-body">
        <div class="row g-3 align-items-end">
          <div class="col-lg-6 col-md-12">
            <label for="main-search" class="form-label fw-semibold">Tìm kiếm trong tab hiện tại</label>
            <div class="input-group">
              <span class="input-group-text"><i class="bi bi-search"></i></span>
              <input
                id="main-search"
                type="text"
                class="form-control"
                placeholder="Nhập mã ĐH, tên KH, SĐT..."
                v-model.trim="searchQuery"
              />
            </div>
          </div>
          <div class="col-lg-4 col-md-8">
            <label class="form-label fw-semibold">Lọc theo ngày đặt</label>
            <div class="input-group">
              <input type="date" class="form-control" v-model="dateFrom" title="Từ ngày">
              <span class="input-group-text">-</span>
              <input type="date" class="form-control" v-model="dateTo" title="Đến ngày">
            </div>
          </div>
          <div class="col-lg-2 col-md-4 d-flex gap-2">
            <button class="btn btn-outline-secondary w-100" @click="resetFilters" title="Xóa bộ lọc">
              <i class="bi bi-arrow-counterclockwise"></i> Reset
            </button>
            <button class="btn btn-danger w-100" type="button" data-bs-toggle="modal" data-bs-target="#imeiSearchModal">
              <i class="bi bi-upc-scan"></i> IMEI
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="d-flex justify-content-center mb-4">
      <div class="filter-tabs" ref="filterTabsContainer">
        <span class="glider" :style="gliderStyle"></span>
        <button
          v-for="(tab, index) in filterTabsWithCounts"
          :key="tab.name"
          :ref="el => { if (el) tabRefs[index] = el }"
          class="btn"
          :class="{'active': tab.name === activeFilter}"
          @click="handleTabClick(tab.name)"
        >
          {{ tab.name }}
          <span class="tab-count">{{ tab.count }}</span>
        </button>
      </div>
    </div>

    <div class="stats-grid dynamic-stats">
      <div class="stat-card shadow-sm">
        <div class="stat-icon-wrapper bg-primary-subtle text-primary">
          <i class="bi bi-filter-circle-fill"></i>
        </div>
        <div class="stat-content">
          <h3 class="fw-bolder mb-0">{{ displayedOrderCount }}</h3>
          <small class="text-muted">Đơn hàng (kết quả lọc)</small>
        </div>
      </div>
      <div class="stat-card shadow-sm">
        <div class="stat-icon-wrapper bg-success-subtle text-success">
          <i class="bi bi-bar-chart-line-fill"></i>
        </div>
        <div class="stat-content">
          <h3 class="fw-bolder mb-0">{{ formatCurrency(displayedTotalValue) }}</h3>
          <small class="text-muted">Tổng giá trị (kết quả lọc)</small>
        </div>
      </div>
    </div>

    <div class="content-area">
      <div v-if="isLoading" class="card shadow-sm text-center p-5 border-0">
        <div class="spinner-border text-danger" style="width: 3rem; height: 3rem;" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="text-muted mt-3 fw-bold">Đang tải danh sách đơn hàng...</p>
      </div>
      <div v-else-if="error" class="alert alert-danger shadow-sm d-flex align-items-center border-0">
        <i class="bi bi-exclamation-triangle-fill fs-4 me-3"></i>
        <div>
          <strong class="d-block">Đã xảy ra lỗi!</strong> {{ error }}
        </div>
      </div>
      <div v-else>
        <div v-if="filteredOrders.length > 0">
          <div
            v-for="order in filteredOrders"
            :key="order.maDonHang"
            class="card shadow-sm mb-4 border-0 order-card order-card-hover"
          >
            <div class="card-header bg-transparent p-3 d-flex justify-content-between align-items-center">
              <div>
                <h5 class="mb-0 fw-bold text-dark">Đơn hàng #{{ order.maDonHang }}</h5>
                <small class="text-muted">Ngày đặt: {{ formatDate(order.ngayDat) }}</small>
              </div>
              <span class="badge fs-6 rounded-pill px-3 py-2" :class="getStatusInfo(order.trangThai).class">
                <i :class="getStatusInfo(order.trangThai).icon" class="me-1"></i>
                {{ getStatusInfo(order.trangThai).text }}
              </span>
            </div>
            <div class="card-body p-3 p-md-4">
              <div class="customer-info mb-4">
                <div class="row g-3">
                  <div class="col-sm-6 col-lg-4 d-flex align-items-start gap-2">
                    <i class="bi bi-person-circle fs-5 text-muted mt-1"></i>
                    <div><strong class="d-block">Khách hàng</strong> {{ order.tenKhachHang }}</div>
                  </div>
                  <div class="col-sm-6 col-lg-4 d-flex align-items-start gap-2">
                    <i class="bi bi-telephone fs-5 text-muted mt-1"></i>
                    <div><strong class="d-block">Số điện thoại</strong> {{ order.soDienThoai }}</div>
                  </div>
                  <div class="col-sm-12 col-lg-4 d-flex align-items-start gap-2">
                    <i class="bi bi-geo-alt fs-5 text-muted mt-1"></i>
                    <div><strong class="d-block">Địa chỉ</strong> {{ order.diaChiGiaoHang }}</div>
                  </div>
                </div>
              </div>

              <div class="product-list-container">
                <h6 class="fw-bold mb-3 border-bottom pb-2">Chi tiết sản phẩm</h6>
                <div
                  v-for="(item, itemIndex) in order.chiTietListGrouped"
                  :key="item.groupKey"
                  class="order-item-group"
                >
                  <div class="order-item-header" @click="toggleItemExpansion(order.maDonHang, item.groupKey)">
                    <div class="d-flex align-items-center gap-3 flex-grow-1">
                      <span class="item-index fw-bold text-danger">#{{ itemIndex + 1 }}</span>
                      <div
        class="product-thumb border rounded overflow-hidden"
        style="width: 60px; height: 60px; flex-shrink: 0;"
      >
        <img
          :src="getImageUrl(item)"
          alt="Ảnh sản phẩm"
          class="w-100 h-100 object-fit-cover"
        />
      </div>
                      <div>
                        <div class="fw-bold">{{ item.tenSanPham || item.tenPhuKien }}</div>
                        <small class="text-muted font-monospace">SKU: {{ item.maSKU || item.maSKUPhuKien }}</small>
                      </div>
                    </div>
                    <div class="d-flex align-items-center gap-3">
                      <span class="badge bg-secondary-subtle text-secondary-emphasis rounded-pill">
                        SL: {{ item.soLuong }}
                      </span>
                      <i class="toggle-icon bi" :class="isItemExpanded(order.maDonHang, item.groupKey) ? 'bi-chevron-up' : 'bi-chevron-down'"></i>
                    </div>
                  </div>
                  <transition name="slide-fade">
                    <div v-if="isItemExpanded(order.maDonHang, item.groupKey)" class="order-item-details">
                      <div
                        v-for="(subItem, subIndex) in item.items"
                        :key="subItem.uniqueId"
                        class="sub-item-detail"
                      >
                        <div class="sub-item-info">
                          <div class="fw-medium">Sản phẩm #{{ subIndex + 1 }}</div>
                          <div v-if="subItem.thuocTinh" class="small text-muted attributes-list">
                            <span v-for="(attr, i) in formatAttributes(subItem.thuocTinh)" :key="i">{{ attr }}</span>
                          </div>
                        </div>
                        <div class="sub-item-price fw-medium font-monospace">{{ formatCurrency(subItem.gia) }}</div>
                        <div class="sub-item-imei">
                          <input
                            v-if="order.trangThai === 0"
                            type="text"
                            class="form-control form-control-sm"
                            placeholder="Nhập IMEI..."
                            v-model="subItem.imei"
                            :disabled="processingOrderId === order.maDonHang"
                          />
                          <div v-else-if="(order.trangThai === 1 || order.trangThai === 2) && subItem.imei" class="imei-display">
                            <span class="text-muted">IMEI:</span>
                            <strong class="ms-2 font-monospace">{{ subItem.imei }}</strong>
                          </div>
                        </div>
                      </div>
                    </div>
                  </transition>
                </div>
              </div>

              <div v-if="order.voucher" class="voucher-info mt-4 p-3 rounded">
                <h6 class="fw-bold mb-3 d-flex align-items-center gap-2">
                  <i class="bi bi-ticket-detailed"></i> Thông tin Voucher
                </h6>
                <div class="voucher-details small">
                  <div class="detail-label">Mã</div>
                  <div><span class="badge bg-success-subtle text-success-emphasis">{{ order.voucher.maVoucher }}</span></div>
                  <div class="detail-label">Loại giảm</div>
                  <div>{{ order.voucher.loaiGiam }}</div>
                  <div class="detail-label">Giá trị</div>
                  <div>
                    {{ order.voucher.loaiGiam === 'Giảm theo phần trăm' ? (order.voucher.giaTriGiam * 100) + '%' : formatCurrency(order.voucher.giaTriGiam) }}
                  </div>
                  <div class="detail-label">Giảm tối đa</div>
                  <div>{{ formatCurrency(order.voucher.giamToiDa) }}</div>
                  <div class="detail-label">Hiệu lực</div>
                  <div>
                    {{ new Date(order.voucher.ngayBatDau).toLocaleDateString('vi-VN') }} - {{ new Date(order.voucher.ngayKetThuc).toLocaleDateString('vi-VN') }}
                  </div>
                </div>
              </div>
            </div>

            <div class="card-footer p-3 d-flex flex-wrap justify-content-between align-items-center gap-3">
              <div class="order-actions">
                <button v-if="order.trangThai === 2" class="btn btn-sm btn-outline-secondary">
                  <i class="bi bi-printer me-1"></i>In đơn hàng
                </button>
                <button
                  v-if="order.trangThai === 0 || order.trangThai === 1"
                  class="btn btn-sm btn-outline-danger ms-2"
                  @click="handleCancelOrder(order)"
                  :disabled="processingOrderId === order.maDonHang"
                >
                  <i class="bi bi-x-circle me-1"></i>Hủy đơn
                </button>
              </div>
              <div class="d-flex align-items-center gap-3">
                <div class="text-end">
                  <div class="fs-6 text-muted" v-if="order.voucher">
                    <span>Tạm tính:</span>
                    <span class="ms-2 text-decoration-line-through">{{ formatCurrency(calcTotalBeforeVoucher(order)) }}</span>
                  </div>
                  <div class="fs-5">
                    <span class="fw-bold">Thành tiền:</span>
                    <span class="fw-bolder text-danger ms-2">{{ formatCurrency(order.tongTien) }}</span>
                  </div>
                </div>
                <button
                  v-if="order.trangThai === 0"
                  class="btn btn-danger btn-confirm"
                  @click="confirmOrder(order)"
                  :disabled="processingOrderId === order.maDonHang"
                >
                  <span v-if="processingOrderId === order.maDonHang" class="spinner-border spinner-border-sm me-1" role="status"></span>
                  {{ processingOrderId === order.maDonHang ? 'Đang xử lý...' : 'Xác nhận đơn hàng' }}
                </button>
                <button
                  v-if="order.trangThai === 1"
                  class="btn btn-success btn-confirm"
                  @click="handleCompleteOrder(order)"
                  :disabled="processingOrderId === order.maDonHang"
                >
                  <span v-if="processingOrderId === order.maDonHang" class="spinner-border spinner-border-sm me-1" role="status"></span>
                  {{ processingOrderId === order.maDonHang ? 'Đang xử lý...' : 'Xác nhận hoàn thành' }}
                </button>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="card shadow-sm text-center p-5 border-0 bg-white">
          <i class="bi bi-cloud-drizzle fs-1 text-muted"></i>
          <p class="text-muted mt-3 fw-medium">
            Không tìm thấy đơn hàng nào phù hợp với bộ lọc.
          </p>
        </div>
      </div>
    </div>

    <div class="modal fade" id="imeiSearchModal" tabindex="-1" aria-labelledby="imeiSearchModalLabel" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title fw-bold" id="imeiSearchModalLabel">
              <i class="bi bi-upc-scan me-2"></i>Tra cứu IMEI theo SKU
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" @click="resetImeiSearch"></button>
          </div>
          <div class="modal-body">
            <div class="input-group">
              <input
                type="text"
                class="form-control"
                placeholder="Nhập mã SKU sản phẩm..."
                v-model.trim="searchSku"
                @keyup.enter="handleImeiSearch"
              />
              <button class="btn btn-danger" type="button" @click="handleImeiSearch" :disabled="isSearching">
                <span v-if="isSearching" class="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                {{ isSearching ? 'Đang tìm...' : 'Tìm' }}
              </button>
            </div>
            <div v-if="searchResult.length > 0" class="mt-3 imei-result-container">
              <h6 class="fw-bold mb-2">Kết quả cho SKU: <span class="text-danger">{{ searchedSkuValue }}</span></h6>
              <div class="alert alert-success border-0 py-2 px-3 small">
                <strong>Tên sản phẩm:</strong> {{ searchResult[0].tenSanPham }}
              </div>
              <ul class="list-group list-group-flush imei-result-list">
                <li v-for="item in searchResult" :key="item.imei" class="list-group-item d-flex justify-content-between align-items-center">
                  <span>Mã IMEI: <strong class="ms-2 font-monospace">{{ item.imei }}</strong></span>
                  <span class="badge bg-primary rounded-pill">Khả dụng</span>
                </li>
              </ul>
            </div>
            <div v-if="searchError" class="alert alert-warning mt-3 border-0">
              <i class="bi bi-exclamation-triangle me-2"></i>{{ searchError }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount, nextTick, watch, onBeforeUpdate, onUpdated } from 'vue';
import { Modal } from 'bootstrap'; // <-- Import Bootstrap Modal
import {
  fetchAllOrdersByStatus,
  xacNhanDonHang,
  fetchAvailableImeis,
  huyDonHangChoXacNhan,
  huyDonHangKhiGiao,
  hoanThanhDonHang
} from '@/service/api';

// --- Constants ---
const STATUS_MAP = {
  0: { text: "Chờ xác nhận",   class: "bg-warning-subtle text-warning-emphasis", icon: "bi-clock-history" },
  1: { text: "Đang giao hàng",  class: "bg-info-subtle text-info-emphasis",     icon: "bi-truck" },
  2: { text: "Hoàn thành",      class: "bg-success-subtle text-success-emphasis", icon: "bi-check-circle-fill" },
  3: { text: "Đã hủy",          class: "bg-danger-subtle text-danger-emphasis",   icon: "bi-x-circle-fill" },
  4: { text: "Chờ thanh toán",  class: "bg-primary-subtle text-primary-emphasis", icon: "bi-credit-card" },
};

const FILTER_TABS = [
  { name: "Chờ xác nhận",   statuses: [0] },
  { name: "Chờ thanh toán", statuses: [4] },
  { name: "Đang giao hàng",   statuses: [1] },
  { name: "Hoàn thành",       statuses: [2] },
  { name: "Đã hủy",          statuses: [3] },
];

function getImageUrl(item) {
  // Nếu API trả về full URL thì dùng luôn
  if (item.anhSanPham?.startsWith('http')) {
    return item.anhSanPham;
  }
  if (item.anhPhuKien?.startsWith('http')) {
    return item.anhPhuKien;
  }

  // Hàm tự thêm đuôi .jpeg nếu thiếu
  const ensureExtension = (name) => {
    if (!name) return '';
    return name.match(/\.[a-zA-Z0-9]+$/) ? name : `${name}.jpeg`;
  };

  // Dựa vào trường maSKU hoặc maSKUPhuKien khi không có anhSanPham
  const sku = item.maSKU || item.maSKUPhuKien;
  const imageName = ensureExtension(item.anhSanPham || item.anhPhuKien || sku);

  // Nếu là sản phẩm chính
  if (item.anhSanPham || item.maSKU) {
    return `/images/DanhSachAnhBienThe/${imageName}`;
  }

  // Nếu là phụ kiện
  if (item.anhPhuKien || item.maSKUPhuKien) {
    return `/images/DanhSachAnhBienThePK/${imageName}`;
  }

  // fallback: ảnh mặc định
  return '/images/no-image.jpeg';
}




// --- Core State ---
const allOrders = ref([]);
const isLoading = ref(false);
const error = ref(null);
const processingOrderId = ref(null);
const expandedItems = reactive({});

// --- Filtering & Tabs Logic ---
const activeFilter = ref("Chờ xác nhận");
const searchQuery = ref('');
const dateFrom = ref(null);
const dateTo = ref(null);

const orderCounts = computed(() => {
  const counts = {};
  FILTER_TABS.forEach(tab => {
    counts[tab.name] = allOrders.value.filter(order => tab.statuses.includes(order.trangThai)).length;
  });
  return counts;
});

const filterTabsWithCounts = computed(() =>
  FILTER_TABS.map(tab => ({ ...tab, count: orderCounts.value[tab.name] || 0 }))
);

const filteredOrders = computed(() => {
  const activeTab = FILTER_TABS.find(tab => tab.name === activeFilter.value);
  if (!activeTab) return [];

  let orders = allOrders.value.filter(order => activeTab.statuses.includes(order.trangThai));

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    orders = orders.filter(order =>
      String(order.maDonHang).includes(query) ||
      order.tenKhachHang.toLowerCase().includes(query) ||
      order.soDienThoai.includes(query)
    );
  }

  if (dateFrom.value) {
    const startDate = new Date(dateFrom.value);
    startDate.setHours(0, 0, 0, 0);
    orders = orders.filter(order => new Date(order.ngayDat) >= startDate);
  }

  if (dateTo.value) {
    const endDate = new Date(dateTo.value);
    endDate.setHours(23, 59, 59, 999);
    orders = orders.filter(order => new Date(order.ngayDat) <= endDate);
  }

  return orders.sort((a, b) => new Date(b.ngayDat) - new Date(a.ngayDat));
});

function handleTabClick(tabName) {
  activeFilter.value = tabName;
  resetFilters();
}

function resetFilters() {
  searchQuery.value = '';
  dateFrom.value = null;
  dateTo.value = null;
}

// --- Dynamic Stats ---
const displayedOrderCount = computed(() => filteredOrders.value.length);
const displayedTotalValue = computed(() =>
  filteredOrders.value.reduce((total, order) => total + order.tongTien, 0)
);

// --- UI: Tab Glider ---
const filterTabsContainer = ref(null);
const tabRefs = ref([]);
const gliderStyle = ref({});

function updateGlider() {
  const activeTabIndex = FILTER_TABS.findIndex(tab => tab.name === activeFilter.value);
  if (activeTabIndex === -1 || !tabRefs.value[activeTabIndex]) return;

  const activeTab = tabRefs.value[activeTabIndex];
  gliderStyle.value = {
    width: `${activeTab.offsetWidth}px`,
    transform: `translateX(${activeTab.offsetLeft}px)`,
  };
}

watch(activeFilter, () => nextTick(updateGlider), { immediate: true });
onBeforeUpdate(() => { tabRefs.value = []; });
onUpdated(updateGlider);

// --- UI: Item Expansion ---
const toggleItemExpansion = (orderId, groupKey) => {
  const key = `${orderId}-${groupKey}`;
  expandedItems[key] = !expandedItems[key];
};
const isItemExpanded = (orderId, groupKey) => !!expandedItems[`${orderId}-${groupKey}`];


// --- UI: NOTIFICATION MODAL (NÂNG CẤP) ---
const notificationModalRef = ref(null);
let notificationModalInstance = null;

const notification = reactive({
  show: false,
  type: 'success', // 'success' | 'error'
  title: '',
  message: '',
  onClose: null,
});

function showNotification({ type = 'success', title, message, onClose = null }) {
  notification.type = type;
  notification.title = title;
  notification.message = message;
  notification.onClose = onClose;
  notificationModalInstance?.show();
}

function hideNotification() {
  notificationModalInstance?.hide();
}


// --- Data Fetching & Processing ---
function groupItems(items) {
  const grouped = {};
  (items || []).forEach((item) => {
    const key = item.maSKU || item.maSKUPhuKien;
    if (!grouped[key]) {
      grouped[key] = { ...item, soLuong: 0, items: [], groupKey: key };
    }
    grouped[key].soLuong++;
    grouped[key].items.push({
      ...item,
      imei: item.imei || '',
      uniqueId: `${item.maChiTietDonHang}-${grouped[key].soLuong}`
    });
  });
  return Object.values(grouped);
}

async function loadOrders() {
  isLoading.value = true;
  error.value = null;
  try {
    const statusPromises = [0, 1, 2, 3, 4].map(status => fetchAllOrdersByStatus(status));
    const results = await Promise.all(statusPromises);
    const combinedOrders = results.flat().filter(Boolean);

    allOrders.value = (combinedOrders || []).map(order => ({
      ...order,
      chiTietListGrouped: groupItems(order.chiTietList)
    }));
  } catch (err) {
    console.error("Lỗi khi tải đơn hàng:", err);
    error.value = "Không thể tải được danh sách đơn hàng.";
  } finally {
    isLoading.value = false;
    await nextTick(updateGlider);
  }
}

// --- Order Actions (ĐÃ CẬP NHẬT) ---
async function confirmOrder(order) {
  const itemsForApi = [];
  let allImeiFilled = true;
  for (const group of order.chiTietListGrouped) {
    for (const subItem of group.items) {
      if (!subItem.imei || subItem.imei.trim() === '') {
        allImeiFilled = false;
        break;
      }
      itemsForApi.push({
        chiTietDonHangId: subItem.maChiTietDonHang,
        imei: subItem.imei.trim()
      });
    }
    if (!allImeiFilled) break;
  }

  if (!allImeiFilled) {
     showNotification({
      type: 'error',
      title: 'Thiếu thông tin',
      message: 'Vui lòng nhập đầy đủ IMEI cho tất cả sản phẩm.'
    });
    return;
  }

  processingOrderId.value = order.maDonHang;
  try {
    const message = await xacNhanDonHang(order.maDonHang, itemsForApi);
    showNotification({
      title: 'Thành Công',
      message: message,
      onClose: () => loadOrders()
    });
  } catch (err) {
    showNotification({
      type: 'error',
      title: 'Thất Bại',
      message: err.response?.data || "Có lỗi xảy ra, vui lòng thử lại."
    });
  } finally {
    processingOrderId.value = null;
  }
}

async function handleCancelOrder(order) {
  if (!confirm(`Bạn có chắc chắn muốn HỦY đơn hàng #${order.maDonHang} không?`)) return;

  processingOrderId.value = order.maDonHang;
  try {
    let message = '';
    if (order.trangThai === 0) {
      message = await huyDonHangChoXacNhan(order.maDonHang);
    } else if (order.trangThai === 1) {
      message = await huyDonHangKhiGiao(order.maDonHang);
    }
    showNotification({
      title: 'Đã Hủy Đơn Hàng',
      message: message,
      onClose: () => loadOrders()
    });
  } catch (err) {
    showNotification({
      type: 'error',
      title: 'Lỗi',
      message: err.response?.data || "Có lỗi xảy ra khi hủy đơn hàng."
    });
  } finally {
    processingOrderId.value = null;
  }
}

async function handleCompleteOrder(order) {
  if (!confirm(`Xác nhận đơn hàng #${order.maDonHang} đã hoàn thành?`)) return;

  processingOrderId.value = order.maDonHang;
  try {
    const message = await hoanThanhDonHang(order.maDonHang);
    showNotification({
      title: 'Thành Công',
      message: message,
      onClose: () => loadOrders()
    });
  } catch (err) {
     showNotification({
      type: 'error',
      title: 'Lỗi',
      message: err.response?.data || "Có lỗi xảy ra khi cập nhật đơn hàng."
    });
  } finally {
    processingOrderId.value = null;
  }
}

// --- Modal: IMEI Search ---
const searchSku = ref('');
const isSearching = ref(false);
const searchResult = ref([]);
const searchError = ref(null);
const searchedSkuValue = ref('');

function resetImeiSearch() {
  searchSku.value = '';
  searchedSkuValue.value = '';
  searchResult.value = [];
  searchError.value = null;
}

async function handleImeiSearch() {
  if (!searchSku.value) {
    searchError.value = 'Vui lòng nhập mã SKU để tìm kiếm.';
    return;
  }
  isSearching.value = true;
  searchError.value = null;
  searchResult.value = [];
  searchedSkuValue.value = searchSku.value;
  try {
    const result = await fetchAvailableImeis(searchSku.value);
    if (result && result.length > 0) {
      searchResult.value = result;
    } else {
      searchError.value = `Không tìm thấy IMEI khả dụng nào cho SKU "${searchSku.value}".`;
    }
  } catch (error) {
    console.error("Lỗi khi tìm kiếm IMEI:", error);
    searchError.value = 'Đã xảy ra lỗi trong quá trình tìm kiếm.';
  } finally {
    isSearching.value = false;
  }
}

// --- Helpers & Formatters ---
const getStatusInfo = (statusId) => STATUS_MAP[statusId] || { text: "Không rõ", class: "bg-secondary-subtle text-secondary-emphasis", icon: "bi-question-circle-fill" };
const calcTotalBeforeVoucher = (order) => order?.chiTietList?.reduce((total, item) => total + (item.gia * (item.soLuong || 1)), 0) || 0;
const formatAttributes = (str) => str ? str.split(',').map(attr => attr.trim()) : [];
const formatCurrency = (val) => typeof val === 'number' ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val) : "0đ";
const formatDate = (dateStr) => dateStr ? new Date(dateStr).toLocaleDateString('vi-VN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';


// --- Lifecycle Hooks ---
onMounted(() => {
  loadOrders();
  window.addEventListener('resize', updateGlider);

  // Khởi tạo và lắng nghe sự kiện của Modal thông báo
  if (notificationModalRef.value) {
    notificationModalInstance = new Modal(notificationModalRef.value, { backdrop: 'static', keyboard: false });
    notificationModalRef.value.addEventListener('hidden.bs.modal', () => {
      if (typeof notification.onClose === 'function') {
        notification.onClose();
      }
      // Reset state
      notification.title = '';
      notification.message = '';
      notification.onClose = null;
    });
  }
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateGlider);
  notificationModalInstance?.dispose();
});
</script>

<style scoped>
/* Thêm font chữ đẹp hơn */
@import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700;800&display=swap');

/* Biến màu và style chung */
:root {
  --app-bg: #f4f6f9;
  --card-bg: #ffffff;
  --text-color: #212529;
  --text-muted-color: #6c757d;
  --border-color: #dee2e6;
  --primary-color: #0d6efd;
  --danger-color: #dc3545;
  --success-color: #198754;
  --card-border-radius: 0.75rem;
  --card-shadow: 0 .25rem .75rem rgba(0,0,0,.05);
}

body {
  font-family: 'Be Vietnam Pro', sans-serif;
  color: var(--text-color);
}
.page-container {
  background-color: var(--app-bg);
  padding: 1.5rem;
}
.card {
  border-radius: var(--card-border-radius);
  border-color: var(--border-color);
}
.shadow-sm {
  box-shadow: var(--card-shadow) !important;
}


/* --- MODAL THÔNG BÁO MỚI --- */
.notification-modal .modal-body {
  position: relative;
  padding-top: 40px !important;
}
.notification-icon {
  width: 60px; height: 60px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 2rem;
  color: white;
  position: absolute;
  top: -30px;
  left: 50%;
  transform: translateX(-50%);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}
.notification-icon.icon-success { background-color: var(--success-color); }
.notification-icon.icon-error { background-color: var(--danger-color); }

.modal.fade .notification-modal {
  transform: scale(0.8);
  opacity: 0;
  transition: transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1), opacity 0.3s ease;
}
.modal.show .notification-modal {
  transform: scale(1);
  opacity: 1;
}

/* --- TOOLBAR BỘ LỌC --- */
.filter-toolbar .form-control { height: 44px; }
.filter-toolbar .form-control:focus {
  box-shadow: 0 0 0 0.25rem rgba(220, 53, 69, 0.15);
  border-color: rgba(220, 53, 69, 0.5);
}
.imei-result-list { max-height: 300px; overflow-y: auto; }

/* --- TABS LỌC TRẠNG THÁI --- */
.filter-tabs {
  position: relative; display: inline-flex; align-items: center;
  background-color: #e9ecef; border-radius: 99px;
  padding: 5px; box-shadow: inset 0 2px 4px rgba(0,0,0,0.06);
}
.filter-tabs .btn {
  position: relative; z-index: 2; border: none; background: transparent;
  color: var(--text-muted-color); font-weight: 600; padding: 0.5rem 1.25rem;
  border-radius: 99px; transition: color 0.3s ease-in-out;
  display: flex; align-items: center; gap: 0.5rem;
}
.filter-tabs .btn.active { color: white; }
.glider {
  position: absolute; z-index: 1; top: 5px; left: 0;
  height: calc(100% - 10px); background-color: var(--danger-color);
  border-radius: 99px; box-shadow: 0 4px 10px rgba(220, 53, 69, 0.3);
  transition: width 0.3s cubic-bezier(0.25, 0.8, 0.25, 1), transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
}
.tab-count {
  background-color: rgba(0,0,0,0.08); color: var(--text-muted-color);
  font-size: 0.75em; padding: 2px 8px; border-radius: 8px;
  font-weight: 700; transition: all 0.3s ease;
}
.filter-tabs .btn.active .tab-count {
  background-color: rgba(255,255,255,0.25); color: white;
}

/* --- THỐNG KÊ ĐỘNG --- */
.stats-grid.dynamic-stats {
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem; margin-bottom: 1.5rem; display: grid;
}
.stat-card {
  display: flex; align-items: center; gap: 1rem; padding: 1.25rem;
  background-color: var(--card-bg); border: 1px solid var(--border-color);
  border-radius: var(--card-border-radius);
}
.stat-icon-wrapper {
  flex-shrink: 0; width: 50px; height: 50px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 1.75rem;
}

/* --- THẺ ĐƠN HÀNG --- */
.order-card-hover { transition: transform 0.2s ease, box-shadow 0.2s ease; }
.order-card-hover:hover {
  transform: translateY(-5px);
  box-shadow: 0 .5rem 1.5rem rgba(0,0,0,.08)!important;
}
.card-header { border-bottom: 1px solid var(--border-color); }
.card-footer { background-color: #fcfcfd; border-top: 1px solid var(--border-color); }
.customer-info { font-size: 0.9rem; }
.order-item-group { border: 1px solid var(--border-color); border-radius: 0.5rem; overflow: hidden; margin-bottom: 0.75rem; }
.order-item-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 0.75rem 1rem; background-color: #f8f9fa; cursor: pointer;
  transition: background-color 0.2s;
}
.order-item-header:hover { background-color: #e9ecef; }
.toggle-icon { transition: transform 0.3s ease; }
.order-item-details { padding: 1rem; }
.sub-item-detail {
  display: grid; grid-template-areas: "info price imei";
  grid-template-columns: 2fr 1fr 1.5fr; gap: 1rem; align-items: center;
  padding: 0.75rem 0; border-bottom: 1px dashed #e0e0e0;
}
.sub-item-detail:last-child { border-bottom: none; padding-bottom: 0; }
.sub-item-detail:first-child { padding-top: 0; }
.sub-item-info  { grid-area: info; }
.sub-item-price { grid-area: price; text-align: end; }
.sub-item-imei  { grid-area: imei; }
.imei-display {
  padding: 0.375rem 0.75rem; font-size: 0.9rem; background-color: #f8f9fa;
  border: 1px solid #dee2e6; border-radius: 0.375rem;
}
.attributes-list { display: flex; flex-wrap: wrap; gap: 0 0.75rem; }
.attributes-list span:not(:last-child)::after {
  content: '|'; color: #ccc; margin-left: 0.75rem;
}

.voucher-info { background-color: #fff8f0; border: 1px solid #ffe5c4; }
.voucher-details {
  display: grid; grid-template-columns: max-content 1fr;
  gap: 8px 16px; align-items: center;
}
.voucher-details .detail-label { font-weight: 500; color: #856404; }
.btn-confirm { font-weight: 500; padding: 0.5rem 1.25rem; }

/* Hiệu ứng trượt */
.slide-fade-enter-active { transition: all 0.3s ease-out; }
.slide-fade-leave-active { transition: all 0.2s cubic-bezier(1, 0.5, 0.8, 1); }
.slide-fade-enter-from, .slide-fade-leave-to {
  transform: translateY(-10px);
  opacity: 0;
}

/* --- RESPONSIVE DESIGN --- */
@media (max-width: 768px) {
  .page-container { padding: 1rem; }
  .filter-tabs {
    width: 100%; overflow-x: auto; justify-content: flex-start;
    -ms-overflow-style: none; scrollbar-width: none;
  }
  .filter-tabs::-webkit-scrollbar { display: none; }
  .sub-item-detail {
    grid-template-areas: "info price" "imei imei";
    grid-template-columns: 1fr auto; gap: 0.5rem 1rem;
  }
}
@media (max-width: 576px) {
  .card-footer { flex-direction: column; align-items: stretch !important; }
  .order-actions { width: 100%; display: flex; justify-content: space-between; }
  .card-footer .d-flex.align-items-center {
    width: 100%; flex-direction: column; align-items: flex-end !important;
  }
  .btn-confirm { width: 100%; margin-top: 0.75rem; }
}
</style>