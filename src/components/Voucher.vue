<template>
  <div class="voucher-page">
    <!-- Animated background elements -->
    <div class="bg-decoration">
      <div class="circle circle-1"></div>
      <div class="circle circle-2"></div>
      <div class="circle circle-3"></div>
    </div>

    <div class="content-wrapper">
      <div class="header-section">
        <div class="title-container">
          <div class="icon-wrapper">
            <span class="title-icon">🎟️</span>
          </div>
          <h1 class="title">Ưu Đãi Dành Riêng Cho Bạn</h1>
          <p class="subtitle">Khám phá các voucher hấp dẫn và tiết kiệm ngay hôm nay</p>
        </div>
      </div>

      <div v-if="loading" class="state loading">
        <div class="spinner"></div>
        <p>Đang tải ưu đãi...</p>
      </div>
      <div v-else-if="error" class="state error">
        <span class="error-icon">⚠️</span>
        {{ error }}
      </div>

      <div v-else-if="vouchers.length" class="voucher-grid">
        <div
          v-for="voucher in vouchers"
          :key="voucher.id"
          :class="['voucher-card', {
            'claimed': myVoucherCodes.has(voucher.codeVoucher),
            'expired': isVoucherFullyRedeemed(voucher)
          }]"
        >
          <div
            class="voucher-stub"
            :style="{
              background: `
                radial-gradient(circle at 90% 10%, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 50%),
                radial-gradient(circle at 10% 90%, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 50%),
                ${voucher.loaiGiam === 1
                  ? 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 50%, #c44569 100%)'
                  : 'linear-gradient(135deg, #4facfe 0%, #00f2fe 50%, #0abde3 100%)'
                }
              `
            }"
          >
            <div class="stub-shine"></div>
            <div class="stub-content">
              <div class="stub-badge">{{ voucher.loaiGiam === 1 ? '💰' : '🎁' }}</div>
              <div class="stub-value">{{ formatDiscountDetails(voucher) }}</div>
              <div class="stub-type">
                {{ voucher.loaiGiam === 1 ? 'Giảm theo %' : 'Giảm trực tiếp' }}
              </div>
              <div class="stub-code">
                <span class="code-label">MÃ:</span>
                {{ voucher.codeVoucher }}
              </div>
            </div>
          </div>

          <div class="voucher-details">
            <div class="details-header">
              <h3>
                <span class="title-text">{{ voucher.tenVoucher }}</span>
                <span v-if="!isVoucherFullyRedeemed(voucher) && !myVoucherCodes.has(voucher.codeVoucher)" class="hot-badge">🔥 HOT</span>
              </h3>
              <p class="condition">
                <span v-if="voucher.dieuKienGiam > 0" class="condition-item">
                  <span class="condition-icon">📦</span>
                  Đơn tối thiểu {{ formatCurrency(voucher.dieuKienGiam) }}
                </span>
                <span v-if="voucher.loaiGiam === 1 && voucher.giamToiDa > 0" class="condition-item max-discount">
                  <span class="condition-icon">🎯</span>
                  Giảm tối đa {{ formatCurrency(voucher.giamToiDa) }}
                </span>
              </p>
            </div>

            <div class="details-footer">
              <div class="progress-container">
                <div class="progress-info">
                  <span class="progress-label">
                    <span class="label-icon">👥</span>
                    Đã sử dụng
                  </span>
                  <span class="progress-text">
                    {{ voucher.soLuongDaNhan || 0 }}/{{ voucher.soLuongToiDa || '∞' }}
                  </span>
                </div>
                <div class="progress-bar">
                  <div
                    class="progress-fill"
                    :style="{ width: getUsagePercentage(voucher) + '%', backgroundColor: getProgressColor(voucher) }"
                  >
                    <div class="progress-shine"></div>
                  </div>
                </div>
                <div class="timeline">
                  <span class="timeline-icon">⏰</span>
                  HSD: {{ formatDate(voucher.ngayKetThuc) }}
                </div>
              </div>

              <div class="voucher-action">
                <button
                  v-if="isVoucherFullyRedeemed(voucher)"
                  class="btn btn-disabled"
                  disabled
                >
                  <span class="btn-icon">❌</span>
                  Hết lượt
                </button>

                <button
                  v-else-if="myVoucherCodes.has(voucher.codeVoucher)"
                  class="btn btn-claimed"
                  disabled
                >
                  <span class="btn-icon">✅</span>
                  Đã lưu
                </button>

                <button
                  v-else
                  @click="handleAddVoucher(voucher)"
                  class="btn btn-primary"
                  :disabled="addStatus[voucher.id]?.loading"
                >
                  <span v-if="!addStatus[voucher.id]?.loading" class="btn-icon">💾</span>
                  <span v-if="addStatus[voucher.id]?.loading" class="btn-spinner"></span>
                  {{ addStatus[voucher.id]?.loading ? 'Đang lưu...' : 'Lưu ngay' }}
                </button>
              </div>
            </div>
            
            <transition name="fade">
              <div
                v-if="addStatus[voucher.id]?.message"
                :class="['add-status', { error: addStatus[voucher.id]?.error }]"
              >
                {{ addStatus[voucher.id]?.message }}
              </div>
            </transition>
          </div>
        </div>
      </div>

      <div v-else class="state empty">
        <span class="empty-icon">🎫</span>
        <p>Không có voucher nào hiện tại.</p>
        <p class="empty-subtitle">Hãy quay lại sau để khám phá các ưu đãi mới!</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { fetchActiveVouchers, addUserVoucher, fetchMyVouchers } from '../service/api';

const vouchers = ref([]);
const myVouchers = ref([]);
const loading = ref(true);
const error = ref(null);
const addStatus = ref({});

const myVoucherCodes = computed(() =>
  new Set(myVouchers.value.map(u => u.voucher.codeVoucher))
);

const isVoucherFullyRedeemed = v => v.soLuongToiDa > 0 && v.soLuongDaNhan >= v.soLuongToiDa;
const getUsagePercentage = v => !v.soLuongToiDa ? 0 : Math.min((v.soLuongDaNhan / v.soLuongToiDa) * 100, 100);
const getProgressColor = v => {
  const p = getUsagePercentage(v);
  if (p >= 100) return '#ef4444';
  if (p >= 75) return '#f59e0b';
  return '#22c55e';
};

onMounted(async () => {
  try {
    const [all, mine] = await Promise.all([
      fetchActiveVouchers(),
      fetchMyVouchers().catch(() => [])
    ]);
    vouchers.value = all;
    myVouchers.value = mine;
  } catch {
    error.value = 'Không thể tải dữ liệu. Vui lòng thử lại.';
  } finally {
    loading.value = false;
  }
});

const handleAddVoucher = async (voucher) => {
  addStatus.value[voucher.id] = { loading: true };
  try {
    const res = await addUserVoucher(voucher.codeVoucher);
    myVouchers.value.push({ voucher });
    voucher.soLuongDaNhan++;
    addStatus.value[voucher.id] = { message: res.message, error: false };
  } catch (err) {
    addStatus.value[voucher.id] = { message: err.response?.data?.error || 'Lỗi xảy ra.', error: true };
  } finally {
    setTimeout(() => addStatus.value[voucher.id] = {}, 3000);
  }
};

const formatCurrency = n => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n);
const formatDiscountDetails = v => v.loaiGiam === 1 ? `Giảm ${v.giaTriGiam * 100}%` : `Giảm ${formatCurrency(v.giaTriGiam)}`;
const formatDate = d => new Date(d).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
</script>

<style scoped>
/* ===== ANIMATION KEYFRAMES ===== */
@keyframes float {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(5deg); }
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.05); opacity: 0.8; }
}

@keyframes shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(200%); }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

/* ===== TỔNG QUAN TRANG ===== */
.voucher-page {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
  min-height: 100vh;
  padding: 0;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  position: relative;
  overflow-x: hidden;
}

/* ===== BACKGROUND DECORATION ===== */
.bg-decoration {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
}

.circle-1 {
  width: 400px;
  height: 400px;
  top: -200px;
  right: -100px;
  animation: float 15s ease-in-out infinite;
}

.circle-2 {
  width: 300px;
  height: 300px;
  bottom: -150px;
  left: -50px;
  animation: float 20s ease-in-out infinite reverse;
}

.circle-3 {
  width: 200px;
  height: 200px;
  top: 50%;
  left: 50%;
  animation: float 12s ease-in-out infinite;
  animation-delay: 2s;
}

/* ===== CONTENT WRAPPER ===== */
.content-wrapper {
  position: relative;
  z-index: 1;
  padding: 40px 20px;
}

/* ===== HEADER SECTION ===== */
.header-section {
  margin-bottom: 50px;
}

.title-container {
  text-align: center;
  animation: fadeIn 0.8s ease-out;
}

.icon-wrapper {
  display: inline-block;
  animation: pulse 2s ease-in-out infinite;
}

.title-icon {
  font-size: 4rem;
  display: block;
  filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.2));
}

.title {
  font-size: 3rem;
  font-weight: 900;
  background: linear-gradient(135deg, #fff 0%, #f0f0f0 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 20px 0 10px;
  letter-spacing: -0.5px;
  text-shadow: 0 2px 20px rgba(0, 0, 0, 0.1);
}

.subtitle {
  color: rgba(255, 255, 255, 0.9);
  font-size: 1.125rem;
  margin: 0;
  font-weight: 400;
}

/* ===== TRẠNG THÁI LOADING/ERROR/EMPTY ===== */
.state {
  text-align: center;
  padding: 60px 20px;
  animation: fadeIn 0.6s ease-out;
}

.state.loading {
  color: #fff;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto 20px;
}

.state.error {
  color: #fff;
  background: rgba(239, 68, 68, 0.2);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  max-width: 500px;
  margin: 0 auto;
  padding: 40px;
}

.error-icon {
  font-size: 3rem;
  display: block;
  margin-bottom: 15px;
}

.state.empty {
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  max-width: 500px;
  margin: 0 auto;
  padding: 60px 40px;
}

.empty-icon {
  font-size: 5rem;
  display: block;
  margin-bottom: 20px;
  opacity: 0.7;
}

.empty-subtitle {
  font-size: 0.95rem;
  opacity: 0.8;
  margin-top: 10px;
}

/* ===== LƯỚI VOUCHER ===== */
.voucher-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(550px, 1fr));
  gap: 35px;
  max-width: 1400px;
  margin: 0 auto;
}

/* ===== THẺ VOUCHER ===== */
.voucher-card {
  background: #ffffff;
  border-radius: 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  display: flex;
  position: relative;
  animation: fadeIn 0.6s ease-out backwards;
}

.voucher-card:nth-child(1) { animation-delay: 0.1s; }
.voucher-card:nth-child(2) { animation-delay: 0.2s; }
.voucher-card:nth-child(3) { animation-delay: 0.3s; }
.voucher-card:nth-child(4) { animation-delay: 0.4s; }

.voucher-card:hover {
  transform: translateY(-8px) scale(1.02);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
}

.voucher-card.claimed,
.voucher-card.expired {
  opacity: 0.75;
}

.voucher-card.claimed .voucher-stub,
.voucher-card.expired .voucher-stub {
  filter: grayscale(0.8);
}

.voucher-card.claimed:hover,
.voucher-card.expired:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
}

/* ===== HIỆU ỨNG ĐỤC LỖ ===== */
.voucher-stub::before,
.voucher-stub::after {
  content: '';
  position: absolute;
  width: 24px;
  height: 24px;
  background: #ffffff;
  border-radius: 50%;
  right: -12px;
  z-index: 2;
  box-shadow: inset 0 0 8px rgba(0, 0, 0, 0.1);
}
.voucher-stub::before {
  top: -12px;
}
.voucher-stub::after {
  bottom: -12px;
}

/* ===== PHẦN CUỐNG VÉ (TRÁI) ===== */
.voucher-stub {
  flex: 0 0 170px;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 30px 15px;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.stub-shine {
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: linear-gradient(
    45deg,
    transparent 30%,
    rgba(255, 255, 255, 0.3) 50%,
    transparent 70%
  );
  animation: shimmer 3s infinite;
}

.stub-content {
  position: relative;
  z-index: 1;
}

.stub-badge {
  font-size: 2.5rem;
  margin-bottom: 10px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
}

.stub-value {
  font-size: 1.75rem;
  font-weight: 800;
  line-height: 1.2;
  margin-bottom: 5px;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.stub-type {
  font-size: 0.875rem;
  opacity: 0.95;
  font-weight: 500;
  margin-bottom: 12px;
}

.stub-code {
  font-size: 0.8rem;
  letter-spacing: 1px;
  background: rgba(255, 255, 255, 0.25);
  padding: 6px 12px;
  border-radius: 8px;
  font-weight: 700;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.code-label {
  opacity: 0.8;
  font-size: 0.7rem;
  margin-right: 4px;
}

/* ===== PHẦN THÔNG TIN (PHẢI) ===== */
.voucher-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 24px 28px;
  border-left: 2px dashed #e0e0e0;
  background: linear-gradient(135deg, #ffffff 0%, #f9fafb 100%);
}

.details-header h3 {
  font-size: 1.25rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.title-text {
  flex: 1;
}

.hot-badge {
  font-size: 0.75rem;
  background: linear-gradient(135deg, #ff6b6b, #ee5a6f);
  color: white;
  padding: 4px 10px;
  border-radius: 12px;
  font-weight: 700;
  animation: pulse 1.5s ease-in-out infinite;
  box-shadow: 0 2px 8px rgba(255, 107, 107, 0.4);
}

.condition {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0;
}

.condition-item {
  font-size: 0.9rem;
  color: #4b5563;
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 500;
}

.condition-icon {
  font-size: 1rem;
}

.max-discount {
  color: #059669;
  font-weight: 600;
}

.details-footer {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-top: 20px;
}

/* ===== PROGRESS BAR ===== */
.progress-container {
  flex: 1;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.progress-label {
  font-size: 0.85rem;
  color: #6b7280;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 5px;
}

.label-icon {
  font-size: 1rem;
}

.progress-text {
  font-size: 0.85rem;
  font-weight: 700;
  color: #111827;
}

.progress-bar {
  background: #e5e7eb;
  border-radius: 99px;
  height: 10px;
  overflow: hidden;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.1);
  position: relative;
}

.progress-fill {
  height: 100%;
  transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 99px;
  position: relative;
  overflow: hidden;
}

.progress-shine {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.5),
    transparent
  );
  animation: shimmer 2s infinite;
}

.timeline {
  font-size: 0.8rem;
  color: #9ca3af;
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 5px;
  font-weight: 500;
}

.timeline-icon {
  font-size: 1rem;
}

/* ===== NÚT BẤM ===== */
.voucher-action {
  position: relative;
  flex-shrink: 0;
}

.btn {
  border: none;
  border-radius: 12px;
  padding: 12px 24px;
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  min-width: 120px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.btn-icon {
  font-size: 1.1rem;
}

.btn-primary {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  position: relative;
  overflow: hidden;
}

.btn-primary::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.3),
    transparent
  );
  transition: left 0.5s;
}

.btn-primary:not(:disabled):hover {
  background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(37, 99, 235, 0.4);
}

.btn-primary:not(:disabled):hover::before {
  left: 100%;
}

.btn-primary:disabled {
  background: linear-gradient(135deg, #93c5fd 0%, #bfdbfe 100%);
  cursor: wait;
  opacity: 0.8;
}

.btn-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

.btn-claimed {
  background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
  color: #065f46;
  cursor: not-allowed;
}

.btn-disabled {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
  color: #991b1b;
  cursor: not-allowed;
}

/* ===== THÔNG BÁO ===== */
.add-status {
  position: absolute;
  bottom: -28px;
  right: 0;
  font-size: 0.8rem;
  font-weight: 600;
  color: #16a34a;
  background: rgba(22, 163, 74, 0.1);
  padding: 6px 12px;
  border-radius: 8px;
  white-space: nowrap;
}

.add-status.error {
  color: #ef4444;
  background: rgba(239, 68, 68, 0.1);
}

/* ===== TRANSITIONS ===== */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* ===== RESPONSIVE ===== */
@media (max-width: 768px) {
  .voucher-page {
    padding: 20px 15px;
  }
  
  .title {
    font-size: 2rem;
  }
  
  .voucher-grid {
    grid-template-columns: 1fr;
    gap: 25px;
  }
  
  .voucher-card {
    flex-direction: column;
  }
  
  .voucher-stub {
    flex: 0 0 auto;
    width: 100%;
    padding: 25px;
  }
  
  .voucher-stub::before,
  .voucher-stub::after {
    display: none;
  }
  
  .voucher-details {
    border-left: none;
    border-top: 2px dashed #e0e0e0;
  }
  
  .details-footer {
    flex-direction: column;
    align-items: stretch;
    gap: 15px;
  }
  
  .btn {
    width: 100%;
  }
}
</style>