<template>
  <div class="customer-manager">
    <div v-if="showSuccessToast" class="success-toast" :class="{ 'show': showSuccessToast }">
      <span class="icon">✅</span> {{ successMessage }}
    </div>

    <div class="page-header">
      <h1>Quản lý Khách hàng </h1>
      <div class="toolbar">
        <input 
          type="text" 
          v-model="searchQuery" 
          placeholder="Tìm theo tên hoặc số điện thoại..." 
          class="search-input"
        />
        <button @click="openAddModal" class="btn btn-primary">
          <span class="icon">➕</span> Thêm Khách hàng
        </button>
      </div>
    </div>

    <div v-if="pageError" class="error-message page-error">
      {{ pageError }}
    </div>
    <div v-if="loading" class="loading-spinner">
      <div class="spinner"></div>
      Đang tải dữ liệu...
    </div>

    <table v-if="!loading && filteredCustomers.length > 0" class="data-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Tên hiển thị</th>
          <th>Họ tên</th> <th>Username</th>
          <th>Email</th>
          <th>Số điện thoại</th>
          <th>Giới tính</th> <th>Ngày sinh</th> <th>Địa chỉ</th> <th>Hành động</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="customer in filteredCustomers" :key="customer.id">
          <td>{{ customer.id }}</td>
          <td>{{ customer.tenHienThi }}</td>
          <td>{{ customer.hoTen }}</td> <td>{{ customer.username }}</td>
          <td>{{ customer.email }}</td>
          <td>{{ customer.soDienThoai }}</td>
          <td>{{ customer.gioiTinh === 1 ? 'Nam' : 'Nữ' }}</td> <td>{{ formatDateForDisplay(customer.ngaySinh) }}</td> <td>{{ customer.diaChiGiaoHang }}</td> <td class="action-cell">
            <button 
              @click="openEditModal(customer)" 
              class="btn btn-icon btn-edit" 
              title="Chỉnh sửa khách hàng"
            >
              <span class="icon">✏️</span>
            </button>
            <button 
              @click="handleDelete(customer.id)" 
              class="btn btn-icon btn-delete" 
              title="Xóa khách hàng"
            >
              <span class="icon">🗑️</span>
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-if="!loading && filteredCustomers.length === 0" class="empty-state">
      <span class="icon">🤷</span>
      <p v-if="customers.length === 0">Không có khách hàng nào trong hệ thống.</p>
      <p v-else>Không tìm thấy khách hàng nào khớp với tìm kiếm của bạn.</p>
    </div>

    <div v-if="showModal" class="modal-backdrop" @click="closeModal">
      <div class="modal-content" @click.stop>
        <h2>{{ isEditing ? 'Chỉnh sửa Khách hàng' : 'Thêm Khách hàng mới' }}</h2>
        
        <form @submit.prevent="handleSubmit">
          <div class="modal-grid">
            <div class="form-group">
              <label>Username:</label>
              <input type="text" v-model="currentCustomer.username" required />
            </div>
            <div class="form-group">
              <label>Email:</label>
              <input type="email" v-model="currentCustomer.email" required />
            </div>
            <div class="form-group">
              <label>Tên hiển thị:</label>
              <input type="text" v-model="currentCustomer.tenHienThi" required />
            </div>
            <div class="form-group">
              <label>Họ tên:</label>
              <input type="text" v-model="currentCustomer.hoTen" required />
            </div>
            <div class="form-group">
              <label>Số điện thoại:</label>
              <input type="tel" v-model="currentCustomer.soDienThoai" required />
            </div>
             <div class="form-group">
              <label>Ngày sinh:</label>
              <input type="date" :value="formatDateForInput(currentCustomer.ngaySinh)" @input="currentCustomer.ngaySinh = $event.target.value" required />
            </div>
            <div class="form-group span-2"> <label>Địa chỉ giao hàng:</label>
              <input type="text" v-model="currentCustomer.diaChiGiaoHang" required />
            </div>
            <div class="form-group">
              <label>Giới tính:</label>
              <select v-model="currentCustomer.gioiTinh" required>
                <option :value="1">Nam</option>
                <option :value="0">Nữ</option>
              </select>
            </div>
          </div>

          <div v-if="modalError" class="error-message modal-error">
            {{ modalError }}
          </div>

          <div class="modal-actions">
            <button type="button" @click="closeModal" class="btn btn-secondary" :disabled="modalLoading">
              <span class="icon">❌</span> Hủy
            </button>
            <button type="submit" class="btn btn-primary" :disabled="modalLoading">
              <span class="icon" v-if="!modalLoading">💾</span>
              <span class="spinner-small" v-if="modalLoading"></span>
              {{ modalLoading ? 'Đang lưu...' : 'Lưu' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
// Nguồn call api của bạn
import { 
  fetchAllCustomers, 
  createCustomer, 
  updateCustomer, 
  deleteCustomer 
} from '@/service/api';

// Dữ liệu form mặc định
const defaultCustomerForm = {
  id: null,
  username: '',
  email: '',
  tenHienThi: '',
  hoTen: '',
  soDienThoai: '',
  diaChiGiaoHang: '',
  ngaySinh: new Date().toISOString().split('T')[0], // Mặc định hôm nay
  gioiTinh: 1, // Mặc định là Nam
  roleId: 1
};

export default {
  name: 'QuanLyKhachHang',
  data() {
    return {
      customers: [], // Master list
      currentCustomer: { ...defaultCustomerForm }, 
      searchQuery: '', // Dữ liệu ô tìm kiếm
      showModal: false,   
      isEditing: false, 
      loading: false,     
      modalLoading: false, // Loading riêng cho modal
      pageError: null,   // Lỗi cho cả trang (ví dụ: load data)
      modalError: null,  // Lỗi riêng cho modal (ví dụ: submit)
      showSuccessToast: false, // Điều khiển toast
      successMessage: '',      // Nội dung toast
    };
  },
  
  computed: {
    /**
     * Lọc danh sách khách hàng dựa trên searchQuery (Yêu cầu 4)
     */
    filteredCustomers() {
      if (!this.searchQuery) {
        return this.customers;
      }
      const query = this.searchQuery.toLowerCase().trim();
      return this.customers.filter(customer => {
        const tenHienThi = customer.tenHienThi?.toLowerCase() || '';
        const hoTen = customer.hoTen?.toLowerCase() || '';
        const soDienThoai = customer.soDienThoai?.toLowerCase() || '';
        
        return tenHienThi.includes(query) || 
               hoTen.includes(query) || 
               soDienThoai.includes(query);
      });
    }
  },
  
  mounted() {
    this.loadCustomers();
  },
  
  methods: {
    /**
     * Tải danh sách khách hàng (Role 1)
     */
    async loadCustomers() {
      this.loading = true;
      this.pageError = null;
      try {
        this.customers = await fetchAllCustomers();
      } catch (err) {
        this.pageError = 'Lỗi khi tải danh sách khách hàng: ' + (err.response?.data || err.message);
      } finally {
        this.loading = false;
      }
    },

    /**
     * Kích hoạt thông báo thành công (Yêu cầu 2)
     */
    triggerSuccessToast(message) {
      this.successMessage = message;
      this.showSuccessToast = true;
      setTimeout(() => {
        this.showSuccessToast = false;
      }, 5000); // Tự động ẩn sau 5 giây
    },

    /**
     * Mở modal (Thêm/Sửa) và reset lỗi
     */
    openAddModal() {
      this.currentCustomer = { ...defaultCustomerForm };
      this.isEditing = false;
      this.modalError = null; // Reset lỗi modal
      this.showModal = true;
    },
    openEditModal(customer) {
      this.currentCustomer = JSON.parse(JSON.stringify(customer));
      this.isEditing = true;
      this.modalError = null; // Reset lỗi modal
      this.showModal = true;
    },
    closeModal() {
      if (this.modalLoading) return; // Không cho đóng khi đang lưu
      this.showModal = false;
      this.currentCustomer = { ...defaultCustomerForm };
    },

    /**
     * Xử lý submit form (Thêm hoặc Sửa)
     */
    async handleSubmit() {
      this.modalLoading = true;
      this.modalError = null; // Reset lỗi trước khi submit (Yêu cầu 1)
      
      try {
        let message = '';
        if (this.isEditing) {
          // --- Chế độ Sửa ---
          await updateCustomer(this.currentCustomer.id, this.currentCustomer);
          message = 'Cập nhật khách hàng thành công!';
        } else {
          // --- Chế độ Thêm ---
          await createCustomer(this.currentCustomer);
          message = 'Thêm mới khách hàng thành công!';
        }
        
        await this.loadCustomers(); // Tải lại danh sách
        this.closeModal();
        this.triggerSuccessToast(message); // Hiển thị toast (Yêu cầu 2)

      } catch (err) {
        // Hiển thị lỗi BÊN TRONG MODAL (Yêu cầu 1)
        this.modalError = 'Lỗi khi lưu: ' + (err.response?.data || err.message);
      } finally {
        this.modalLoading = false;
      }
    },

    /**
     * Xử lý xóa khách hàng
     */
    async handleDelete(id) {
      if (!window.confirm(`Bạn có chắc chắn muốn xóa khách hàng ID: ${id} không?`)) {
        return;
      }

      this.loading = true; // Dùng loading của trang
      this.pageError = null;
      try {
        await deleteCustomer(id);
        await this.loadCustomers(); // Tải lại danh sách
        this.triggerSuccessToast('Đã xóa khách hàng thành công!'); // Hiển thị toast
      } catch (err) {
        this.pageError = 'Lỗi khi xóa: ' + (err.response?.data || err.message);
      } finally {
        this.loading = false;
      }
    },

    /**
     * Helper để format date cho <input type="date">
     */
    formatDateForInput(dateString) {
      if (!dateString) return '';
      return dateString.split('T')[0]; 
    },

    /**
     * (HÀM MỚI)
     * Helper để format date hiển thị (DD/MM/YYYY)
     * Thêm hàm này để hiển thị ngày sinh trong bảng
     */
    formatDateForDisplay(dateString) {
      if (!dateString) return 'N/A';
      try {
        // Tách chuỗi YYYY-MM-DD để tránh lỗi múi giờ của new Date()
        const parts = dateString.split('T')[0].split('-');
        if (parts.length !== 3) return dateString; // Trả về chuỗi gốc nếu không đúng format
        
        const year = parts[0];
        const month = parts[1];
        const day = parts[2];
        
        // Kiểm tra xem ngày có hợp lệ không
        if (!year || !month || !day) {
             return 'Ngày lỗi';
        }

        return `${day}/${month}/${year}`;
      } catch (e) {
        return dateString; // Fallback nếu có lỗi
      }
    }
  },
};
</script>

<style scoped>
/* Biến màu (Nâng cấp) */
:root {
  --primary-color: #007bff;
  --primary-hover: #0056b3;
  --danger-color: #dc3545;
  --danger-hover: #a71d2a;
  --warning-color: #ffc107;
  --warning-hover: #d39e00;
  --secondary-color: #6c757d;
  --success-color: #28a745;
  --text-color: #212529; /* Đậm hơn */
  --border-color: #dee2e6; /* Nhạt hơn */
  --bg-light: #f8f9fa;
  --bg-white: #ffffff;
}

.customer-manager {
  padding: 32px; /* Tăng padding tổng thể */
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  background-color: var(--bg-light);
  min-height: 100vh;
}

/* 2. HEADER & TOOLBAR */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px; /* Tăng khoảng cách */
  flex-wrap: wrap;
  gap: 16px;
}
.page-header h1 {
  margin: 0;
  color: var(--text-color);
  font-size: 2rem;
  font-weight: 600; /* Chữ đậm vừa phải */
}
.toolbar {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.search-input {
  padding: 10px 14px;
  font-size: 1rem;
  border: 1px solid var(--border-color);
  border-radius: 8px; /* Bo góc */
  width: 280px;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.search-input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(0,123,255,0.2);
}

/* Nút chung */
.btn {
  padding: 10px 16px;
  border: none;
  border-radius: 8px; /* Bo góc */
  cursor: pointer;
  font-weight: 600;
  font-size: 0.95rem;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.btn:hover:not(:disabled) {
  filter: brightness(1.05); /* Hiệu ứng hover sáng */
  box-shadow: 0 4px 8px rgba(0,0,0,0.08); /* Thêm bóng mờ */
}
.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.btn .icon {
  font-size: 1.1em;
}

/* Các loại nút */
.btn-primary {
  background-color: var(--primary-color);
  color: white;
}
.btn-primary:hover:not(:disabled) {
  background-color: var(--primary-hover);
}
.btn-secondary {
  background-color: var(--secondary-color);
  color: white;
}

/* ***** CSS MỚI CHO NÚT ICON ***** */
.btn-icon {
  padding: 0;
  width: 36px;
  height: 36px;
  border-radius: 50%; /* Tròn */
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: transparent;
  border: 1px solid transparent;
  gap: 0;
}
.btn-icon .icon {
  font-size: 1.1rem;
  margin: 0;
}
.btn-icon.btn-edit {
  color: var(--warning-hover); /* Màu đậm */
}
.btn-icon.btn-delete {
  color: var(--danger-color);
}
.btn-icon:hover:not(:disabled) {
  background-color: #f0f0f0; /* Nền xám khi hover */
  filter: none;
  box-shadow: none;
}
/* Căn chỉnh lại cell chứa nút */
.action-cell {
  display: flex;
  gap: 4px;
  justify-content: flex-start;
  align-items: center;
  /* Đảm bảo chiều cao cell ổn định */
  padding-top: 10px; 
  padding-bottom: 10px;
}
/* ***** HẾT CSS MỚI ***** */


/* 3. LỖI & LOADING */
.error-message {
  margin-bottom: 16px;
  padding: 12px;
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
  border-radius: 8px; /* Bo góc */
}
.loading-spinner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  font-size: 1.2rem;
  color: var(--secondary-color);
  gap: 16px;
}
.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
.spinner-small {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255,255,255,0.5);
  border-top: 2px solid var(--bg-white);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 5. BẢNG DỮ LIỆU (Nâng cấp) */
.data-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
  background-color: var(--bg-white);
  box-shadow: 0 4px 12px rgba(0,0,0,0.05); /* Shadow mềm */
  border-radius: 12px; /* Bo góc nhiều */
  overflow: hidden;
  /* Thêm để bảng không bị vỡ layout khi quá nhiều cột */
  display: block;
  overflow-x: auto;
  white-space: nowrap;
}
.data-table th, .data-table td {
  border-bottom: 1px solid var(--border-color);
  padding: 14px 16px;
  text-align: left;
  vertical-align: middle;
  white-space: nowrap; /* Giữ nội dung trên 1 dòng */
}
.data-table th {
  background-color: var(--bg-light);
  font-size: 0.8rem; /* Chữ nhỏ hơn */
  font-weight: 600;
  color: #6c757d; /* Màu nhạt hơn */
  text-transform: uppercase;
  letter-spacing: 0.5px; /* Giãn cách chữ */
}
.data-table tr:last-child td {
  border-bottom: none;
}
.data-table tr:hover {
  background-color: #fafafa; /* Hiệu ứng hover nhẹ */
}

/* 6. TRẠNG THÁI RỖNG (Nâng cấp) */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px;
  background-color: var(--bg-white);
  border-radius: 12px; /* Bo góc */
  box-shadow: 0 4px 12px rgba(0,0,0,0.05); /* Đồng bộ shadow */
  margin-top: 20px;
}
.empty-state .icon {
  font-size: 3rem;
  margin-bottom: 16px;
  opacity: 0.7;
}
.empty-state p {
  font-size: 1.1rem;
  color: var(--secondary-color);
  margin: 0;
}

/* 7. MODAL (Nâng cấp) */
.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease;
}
.modal-content {
  background-color: white;
  padding: 24px 32px;
  border-radius: 12px; /* Bo góc */
  width: 90%;
  max-width: 700px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.2);
  z-index: 1001;
  animation: slideIn 0.3s ease-out;
}
.modal-content h2 {
  margin-top: 0;
  margin-bottom: 24px;
  font-size: 1.75rem;
  color: var(--text-color);
}
.modal-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px 20px;
}
.form-group {
  margin-bottom: 0;
}
.form-group.span-2 {
  grid-column: span 2;
}
.form-group label {
  display: block;
  margin-bottom: 6px;
  font-weight: 600;
  font-size: 0.9rem;
  color: #444;
}
.form-group input[type="text"],
.form-group input[type="email"],
.form-group input[type="tel"],
.form-group input[type="date"],
.form-group select {
  width: 100%;
  padding: 10px;
  box-sizing: border-box;
  border: 1px solid #ccc;
  border-radius: 8px; /* Bo góc */
  font-size: 1rem;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.form-group input:focus, .form-group select:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(0,123,255,0.2);
}
.modal-error {
  margin-top: 20px;
  margin-bottom: 0;
}
.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
  border-top: 1px solid var(--border-color);
  padding-top: 20px;
}

/* 1. TOAST (Nâng cấp) */
.success-toast {
  position: fixed;
  top: 20px;
  right: 20px;
  background-color: var(--success-color);
  color: white;
  padding: 16px 24px;
  border-radius: 12px; /* Bo góc */
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 1rem;
  font-weight: 600;
  z-index: 2000;
  transform: translateX(calc(100% + 20px));
  transition: transform 0.5s ease-in-out;
}
.success-toast.show {
  transform: translateX(0);
}

/* Animation cho modal */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes slideIn {
  from { transform: translateY(-30px) scale(0.95); opacity: 0; }
  to { transform: translateY(0) scale(1); opacity: 1; }
}
</style>