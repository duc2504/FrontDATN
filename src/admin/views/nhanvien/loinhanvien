<template>
  <div class="employee-manager">
    
<div v-if="showSuccessToast" class="toast-notification success-toast" :class="{ 'show': showSuccessToast }">
      <i class="fas fa-check-circle toast-icon"></i>
      <span>{{ successMessage }}</span>
    </div>
    
    
<div v-if="showErrorToast" class="toast-notification error-toast" :class="{ 'show': showErrorToast }">
      <i class="fas fa-times-circle toast-icon"></i>
      <span>{{ errorMessage }}</span>
    </div>

    
<div class="page-header">
      <h1 class="page-title"><i class="fas fa-user-shield"></i> Quản lý Nhân viên & Admin</h1>
      <div class="toolbar">
        
<!-- BỘ LỌC ROLE (MỚI) -->
<div class="filter-box">
          <i class="fas fa-filter filter-icon"></i>
          <select v-model="roleFilter" class="role-filter-select">
            <option value="all">Tất cả Role</option>
            <option :value="2">Chỉ Admin</option>
            <option :value="3">Chỉ Nhân viên</option>
          </select>
        </div>

        
<div class="search-box">
          <i class="fas fa-search search-icon"></i>
          <input 
            type="text" 
            v-model="searchQuery" 
            placeholder="Tìm theo Tên hiển thị, Họ tên, SĐT..." 
            class="search-input"
          />
        </div>
        
<button @click="openAddModal" class="btn btn-primary">
          <i class="fas fa-plus"></i> Thêm Nhân viên
        </button>
      </div>
    </div>

    
<div v-if="pageError" class="alert alert-danger">
      <i class="fas fa-exclamation-triangle"></i> {{ pageError }}
    </div>

    
<div v-if="loading" class="loading-state">
      <div class="spinner-border text-primary" role="status">
        <span class="sr-only">Loading...</span>
      </div>
      <p>Đang tải dữ liệu nhân viên...</p>
    </div>

    
<div v-if="!loading && filteredEmployees.length > 0" class="card">
      <!-- BỌC TABLE TRONG WRAPPER ĐỂ CUỘN NGANG (MỚI) -->
<div class="table-responsive-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Tên hiển thị</th>
              <th>Họ tên</th> <!-- MỚI -->
              <th>Email</th>
              <th>Số điện thoại</th>
              <th>Ngày sinh</th> <!-- MỚI -->
              <th>Giới tính</th> <!-- MỚI -->
              <th>Role</th> 
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="employee in filteredEmployees" :key="employee.id">
              <td>{{ employee.id }}</td>
              <td>{{ employee.tenHienThi }}</td>
              <td>{{ employee.hoTen }}</td> <!-- MỚI -->
              <td>{{ employee.email }}</td>
              <td>{{ employee.soDienThoai }}</td>
              <td>{{ formatDate(employee.ngaySinh) }}</td> <!-- MỚI -->
              <td>{{ employee.gioiTinh === 1 ? 'Nam' : 'Nữ' }}</td> <!-- MỚI -->
              <td>
                <span :class="['badge', getRoleClass(employee.roleId)]">
                  {{ getRoleName(employee.roleId) }}
                </span>
              </td>
              <td class="action-cell">
                <button @click="openEditModal(employee)" class="btn btn-sm btn-info me-2" title="Chỉnh sửa">
                  <i class="fas fa-edit"></i>
                </button>
                <button @click="handleDelete(employee.id)" class="btn btn-sm btn-danger" title="Xóa">
                  <i class="fas fa-trash-alt"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    
<div v-if="!loading && filteredEmployees.length === 0" class="empty-state">
      <i class="fas fa-box-open empty-icon"></i>
      <p v-if="employees.length === 0">Không có nhân viên nào trong hệ thống.</p>
      <p v-else>Không tìm thấy nhân viên nào khớp với tìm kiếm hoặc bộ lọc.</p>
    </div>

    
<!-- MODAL ĐƯỢC THIẾT KẾ LẠI (MỚI) -->
<div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-container">
        <div class="modal-header">
          <h3 class="modal-title">
            <i :class="isEditing ? 'fas fa-user-edit' : 'fas fa-user-plus'"></i>
            {{ isEditing ? 'Chỉnh sửa Nhân viên' : 'Thêm Nhân viên mới' }}
          </h3>
          <button type="button" class="close-btn" @click="closeModal">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
<div class="modal-body">
          <form @submit.prevent="handleSubmit">
            
<fieldset class="form-section">
              <legend class="section-title">
                <i class="fas fa-shield-alt"></i> Thông tin Tài khoản
              </legend>
              <div class="form-row">
                <div class="form-group col-md-6">
                  <label for="username"><i class="fas fa-user-circle form-icon"></i> Username <span class="required">*</span></label>
                  <input type="text" id="username" v-model="currentEmployee.username" class="form-control" required />
                </div>
                <div class="form-group col-md-6">
                  <label for="email"><i class="fas fa-envelope form-icon"></i> Email <span class="required">*</span></label>
                  <input type="email" id="email" v-model="currentEmployee.email" class="form-control" required />
                </div>
              </div>
              <div class="form-group">
                <label for="roleId"><i class="fas fa-user-tag form-icon"></i> Phân Quyền (Role) <span class="required">*</span></label>
                <select id="roleId" v-model="currentEmployee.roleId" class="form-select" required>
                  <option :value="3">Nhân viên (Staff)</option>
                  <option :value="2">Quản trị viên (Admin)</option>
                </select>
              </div>
            </fieldset>

            
<fieldset class="form-section">
              <legend class="section-title">
                <i class="fas fa-address-card"></i> Thông tin Cá nhân
              </legend>
              <div class="form-row">
                <div class="form-group col-md-6">
                  <label for="tenHienThi"><i class="fas fa-id-badge form-icon"></i> Tên hiển thị <span class="required">*</span></label>
                  <input type="text" id="tenHienThi" v-model="currentEmployee.tenHienThi" class="form-control" required />
                </div>
                <div class="form-group col-md-6">
                  <label for="hoTen"><i class="fas fa-user form-icon"></i> Họ tên <span class="required">*</span></label>
                  <input type="text" id="hoTen" v-model="currentEmployee.hoTen" class="form-control" required />
                </div>
              </div>

              <div class="form-row">
                <div class="form-group col-md-6">
                  <label for="soDienThoai"><i class="fas fa-phone form-icon"></i> Số điện thoại <span class="required">*</span></label>
                  <input type="tel" id="soDienThoai" v-model="currentEmployee.soDienThoai" class="form-control" required />
                </div>
                <div class="form-group col-md-6">
                  <label for="ngaySinh"><i class="fas fa-calendar-alt form-icon"></i> Ngày sinh <span class="required">*</span></label>
                  <input type="date" id="ngaySinh" :value="formatDateForInput(currentEmployee.ngaySinh)" @input="currentEmployee.ngaySinh = $event.target.value" class="form-control" required />
                </div>
              </div>

              <div class="form-group">
                <label for="diaChiGiaoHang"><i class="fas fa-map-marker-alt form-icon"></i> Địa chỉ giao hàng <span class="required">*</span></label>
                <input type="text" id="diaChiGiaoHang" v-model="currentEmployee.diaChiGiaoHang" class="form-control" required />
              </div>
              
              <div class="form-group">
                <label for="gioiTinh"><i class="fas fa-venus-mars form-icon"></i> Giới tính <span class="required">*</span></label>
                <select id="gioiTinh" v-model="currentEmployee.gioiTinh" class="form-select" required>
                  <option :value="1">Nam</option>
                  <option :value="0">Nữ</option>
                </select>
              </div>
            </fieldset>

            
<div v-if="modalError" class="alert alert-danger mt-3">
              <i class="fas fa-exclamation-circle"></i> {{ modalError }}
            </div>

            
<div class="modal-footer">
              <button type="button" class="btn btn-secondary" @click="closeModal" :disabled="modalLoading">
                <i class="fas fa-times-circle"></i> Hủy
              </button>
              <button type="submit" class="btn btn-primary" :disabled="modalLoading">
                <i v-if="!modalLoading" class="fas fa-save"></i>
                <span v-if="modalLoading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                {{ modalLoading ? 'Đang lưu...' : 'Lưu' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
// Thay đổi API import
import { 
  fetchAllEmployees, 
  createEmployee, 
  updateEmployee, 
  deleteEmployee 
} from '@/service/api';

const defaultEmployeeForm = {
  id: null,
  username: '',
  email: '',
  tenHienThi: '',
  hoTen: '',
  soDienThoai: '',
  diaChiGiaoHang: '',
  ngaySinh: new Date().toISOString().split('T')[0],
  gioiTinh: 1, 
  roleId: 3 // Mặc định là Nhân viên (Staff)
};

export default {
  name: 'QuanLyNhanVien', 
  data() {
    return {
      employees: [], 
      currentEmployee: { ...defaultEmployeeForm }, 
      searchQuery: '', 
      roleFilter: 'all', // THÊM BỘ LỌC ROLE
      showModal: false,  
      isEditing: false, 
      loading: false,    
      modalLoading: false, 
      pageError: null,   
      modalError: null,  
      showSuccessToast: false, 
      successMessage: '',      
      showErrorToast: false, 
      errorMessage: '',        
    };
  },
  
  computed: {
    // CẬP NHẬT COMPUTED VỚI BỘ LỌC ROLE
    filteredEmployees() {
      let filtered = this.employees;

      // 1. Lọc theo Role
      if (this.roleFilter !== 'all') {
        // Chuyển đổi roleFilter (từ <select> có thể là string) sang số
        const roleId = parseInt(this.roleFilter, 10);
        filtered = filtered.filter(emp => emp.roleId === roleId);
      }

      // 2. Lọc theo Search Query
      const query = this.searchQuery.toLowerCase().trim();
      if (query) {
        filtered = filtered.filter(employee => { 
          const tenHienThi = employee.tenHienThi?.toLowerCase() || '';
          const hoTen = employee.hoTen?.toLowerCase() || ''; // Đã có từ trước
          const soDienThoai = employee.soDienThoai?.toLowerCase() || ''; // Đã có từ trước
          
          return tenHienThi.includes(query) || 
                 hoTen.includes(query) || 
                 soDienThoai.includes(query);
        });
      }
      
      return filtered;
    }
  },
  
  mounted() {
    this.loadEmployees(); 
  },
  
  methods: {
    
    async loadEmployees() {
      this.loading = true;
      this.pageError = null;
      try {
        this.employees = await fetchAllEmployees(); 
      } catch (err) {
        this.pageError = 'Lỗi khi tải danh sách nhân viên: ' + (err.response?.data || err.message);
        this.triggerErrorToast('Không thể tải dữ liệu nhân viên.'); 
      } finally {
        this.loading = false;
      }
    },

    triggerSuccessToast(message) {
      this.successMessage = message;
      this.showSuccessToast = true;
      setTimeout(() => {
        this.showSuccessToast = false;
      }, 5000); 
    },
    
    triggerErrorToast(message) {
      this.errorMessage = message;
      this.showErrorToast = true;
      setTimeout(() => {
        this.showErrorToast = false;
      }, 5000);
    },

    openAddModal() {
      this.currentEmployee = { ...defaultEmployeeForm }; 
      this.isEditing = false;
      this.modalError = null; 
      this.showModal = true;
    },
    openEditModal(employee) { 
      this.currentEmployee = JSON.parse(JSON.stringify(employee)); 
      this.isEditing = true;
      this.modalError = null; 
      this.showModal = true;
    },
    closeModal() {
      if (this.modalLoading) return; 
      this.showModal = false;
      this.currentEmployee = { ...defaultEmployeeForm }; 
    },

    async handleSubmit() {
      this.modalLoading = true;
      this.modalError = null; 
      
      try {
        let message = '';
        if (this.isEditing) {
          await updateEmployee(this.currentEmployee.id, this.currentEmployee);
          message = 'Cập nhật nhân viên thành công!';
        } else {
          await createEmployee(this.currentEmployee);
          message = 'Thêm mới nhân viên thành công!';
        }
        
        await this.loadEmployees(); 
        this.closeModal();
        this.triggerSuccessToast(message); 

      } catch (err) {
        this.modalError = 'Lỗi khi lưu: ' + (err.response?.data || err.message);
        this.triggerErrorToast('Có lỗi xảy ra khi lưu nhân viên.');
      } finally {
        this.modalLoading = false;
      }
    },

    async handleDelete(id) {
      // Sử dụng confirm dialog tốt hơn
      if (!window.confirm(`Bạn có chắc chắn muốn xóa nhân viên ID: ${id} không? Thao tác này không thể hoàn tác.`)) {
        return;
      }

      this.loading = true; 
      this.pageError = null;
      try {
        await deleteEmployee(id); 
        await this.loadEmployees(); 
        this.triggerSuccessToast('Đã xóa nhân viên thành công!'); 
      } catch (err) {
        this.pageError = 'Lỗi khi xóa: ' + (err.response?.data || err.message);
        this.triggerErrorToast('Có lỗi xảy ra khi xóa nhân viên.');
      } finally {
        this.loading = false;
      }
    },

    formatDateForInput(dateString) {
      if (!dateString) return '';
      try {
        const date = new Date(dateString);
        return date.toISOString().split('T')[0];
      } catch (e) {
        return dateString; 
      }
    },
    
    formatDate(dateString) {
      if (!dateString) return 'N/A';
      try {
        const options = { year: 'numeric', month: '2-digit', day: '2-digit' };
        return new Date(dateString).toLocaleDateString('vi-VN', options);
      } catch (e) {
        return dateString;
      }
    },

    
    getRoleName(roleId) {
      if (roleId === 2) return 'Admin';
      if (roleId === 3) return 'Nhân viên';
      return 'Không rõ';
    },
    
    getRoleClass(roleId) {
      if (roleId === 2) return 'badge-admin'; 
      if (roleId === 3) return 'badge-staff'; 
      return 'badge-secondary';
    }
  },
};
</script>

<style scoped>
/* ========================================================= */
/* BASE STYLES & VARIABLES                                 */
/* ========================================================= */
:root {
  --primary-color: #007bff;
  --primary-hover: #0056b3;
  --primary-light: #e6f2ff; /* Màu nền sáng cho modal section */
  --info-color: #17a2b8; 
  --info-hover: #138496;
  --danger-color: #dc3545;
  --danger-hover: #a71d2a;
  --secondary-color: #6c757d;
  --secondary-hover: #5a6268;
  --success-color: #28a745;
  --error-color: #dc3545; 
  
  --admin-color: #dc3545; 
  --staff-color: #007bff; 

  --text-dark: #343a40;
  --text-muted: #6c757d;
  --border-light: #e9ecef;
  --bg-light: #f8f9fa;
  --bg-white: #ffffff;
  --shadow-light: rgba(0, 0, 0, 0.08);
  --shadow-medium: rgba(0, 0, 0, 0.15);
}

.employee-manager {
  padding: 30px;
  background-color: var(--bg-light);
  min-height: 100vh;
  font-family: 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  color: var(--text-dark);
}

/* ========================================================= */
/* PAGE HEADER & TOOLBAR                                   */
/* ========================================================= */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  flex-wrap: wrap;
  gap: 20px;
}

.page-title {
  margin: 0;
  font-size: 2.2rem;
  color: var(--text-dark);
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 600;
}
.page-title .fas {
  font-size: 1.8rem;
  color: var(--primary-color);
}

.toolbar {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

/* BỘ LỌC ROLE (MỚI) */
.filter-box {
  position: relative;
  width: 180px;
}
.role-filter-select {
  width: 100%;
  padding: 10px 15px 10px 40px; 
  font-size: 1rem;
  border: 1px solid var(--border-light);
  border-radius: 8px;
  box-shadow: 0 2px 4px var(--shadow-light);
  transition: all 0.3s ease;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background-color: var(--bg-white);
  cursor: pointer;
}
.role-filter-select:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.2);
}
.filter-icon {
  position: absolute;
  left: 15px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  font-size: 1rem;
  z-index: 1; /* Nằm trên select */
}
/* Thêm mũi tên dropdown tùy chỉnh */
.filter-box::after {
  content: '\f078'; /* Font Awesome chevron-down */
  font-family: 'Font Awesome 5 Free';
  font-weight: 900;
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none; /* Không cho phép click vào mũi tên */
}


.search-box {
  position: relative;
  width: 300px;
}
.search-input {
  width: 100%;
  padding: 10px 15px 10px 40px; 
  font-size: 1rem;
  border: 1px solid var(--border-light);
  border-radius: 8px;
  box-shadow: 0 2px 4px var(--shadow-light);
  transition: all 0.3s ease;
}
.search-input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.2);
}
.search-icon {
  position: absolute;
  left: 15px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  font-size: 1rem;
}

/* ========================================================= */
/* BUTTONS                                                 */
/* ========================================================= */
.btn {
  padding: 10px 18px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.95rem;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px var(--shadow-light);
}
.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: translateY(0);
  box-shadow: none;
}
.btn-primary {
  background-color: var(--primary-color);
  color: var(--bg-white);
}
.btn-primary:hover:not(:disabled) {
  background-color: var(--primary-hover);
}
.btn-secondary {
  background-color: var(--secondary-color);
  color: var(--bg-white);
}
.btn-secondary:hover:not(:disabled) {
  background-color: var(--secondary-hover);
}
.btn-sm {
  padding: 7px 12px;
  font-size: 0.85rem;
  border-radius: 6px;
}
.btn-info { 
  background-color: var(--info-color);
  color: var(--bg-white);
}
.btn-info:hover:not(:disabled) {
  background-color: var(--info-hover);
}
.btn-danger { 
  background-color: var(--danger-color);
  color: var(--bg-white);
}
.btn-danger:hover:not(:disabled) {
  background-color: var(--danger-hover);
}
.me-2 { margin-right: 0.75rem; } 


/* ========================================================= */
/* ALERTS & LOADING STATES                                 */
/* ========================================================= */
.alert {
  padding: 15px 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 500;
}
.alert-danger {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}
.alert .fas {
  font-size: 1.2rem;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px;
  gap: 15px;
  font-size: 1.1rem;
  color: var(--text-muted);
  background-color: var(--bg-white);
  border-radius: 12px;
  box-shadow: 0 4px 12px var(--shadow-light);
}
.spinner-border {
  display: inline-block;
  width: 2rem;
  height: 2rem;
  vertical-align: -0.125em;
  border: 0.25em solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  -webkit-animation: .75s linear infinite spinner-border;
  animation: .75s linear infinite spinner-border;
}
.spinner-border-sm {
  width: 1rem;
  height: 1rem;
  border-width: 0.2em;
}
.text-primary { color: var(--primary-color) !important; }

@-webkit-keyframes spinner-border {
  to { transform: rotate(360deg); }
}
@keyframes spinner-border {
  to { transform: rotate(360deg); }
}


/* ========================================================= */
/* CARD & TABLE                                            */
/* ========================================================= */
.card {
  background-color: var(--bg-white);
  border-radius: 12px;
  box-shadow: 0 4px 12px var(--shadow-light);
  overflow: hidden; 
  margin-top: 20px;
}
.card-body.p-0 { padding: 0 !important; }

/* BỌC TABLE (MỚI) */
.table-responsive-wrapper {
  overflow-x: auto; /* Cho phép cuộn ngang */
  width: 100%;
}

.data-table {
  width: 100%;
  border-collapse: separate; 
  border-spacing: 0;
  min-width: 1200px; /* Đặt chiều rộng tối thiểu cho bảng */
}
.data-table th, .data-table td {
  padding: 15px 20px;
  text-align: left;
  vertical-align: middle;
  border-bottom: 1px solid var(--border-light);
  white-space: nowrap; 
}
.data-table thead th {
  background-color: var(--bg-light);
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-dark);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  position: sticky; /* Giữ header khi cuộn */
  top: 0;
  z-index: 1;
}
.data-table tbody tr:last-child td {
  border-bottom: none;
}
.data-table tbody tr:hover {
  background-color: #fcfcfc;
}
/* Căn chỉnh cột action (MỚI) */
.action-cell {
  width: 120px; /* Cố định chiều rộng cột action */
  text-align: center;
  white-space: nowrap;
}


/* BADGE STYLES */
.badge {
  padding: 5px 12px;
  border-radius: 20px; 
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--bg-white);
  white-space: nowrap;
}
.badge-admin {
  background-color: var(--admin-color);
  box-shadow: 0 2px 4px rgba(220, 53, 69, 0.4);
}
.badge-staff {
  background-color: var(--staff-color);
  box-shadow: 0 2px 4px rgba(0, 123, 255, 0.4);
}
.badge-secondary {
  background-color: var(--secondary-color);
}


/* ========================================================= */
/* EMPTY STATE                                             */
/* ========================================================= */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px;
  background-color: var(--bg-white);
  border-radius: 12px;
  box-shadow: 0 4px 12px var(--shadow-light);
  margin-top: 20px;
}
.empty-icon {
  font-size: 4rem;
  color: var(--border-light);
  margin-bottom: 20px;
}
.empty-state p {
  font-size: 1.1rem;
  color: var(--text-muted);
  margin: 0;
  text-align: center;
}

/* ========================================================= */
/* MODAL STYLES (NÂNG CẤP)                                 */
/* ========================================================= */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1050;
  animation: fadeIn 0.3s ease-out;
}

.modal-container {
  background-color: var(--bg-white);
  border-radius: 12px;
  width: 95%;
  max-width: 800px; 
  box-shadow: 0 8px 25px var(--shadow-medium);
  z-index: 1051;
  animation: slideInUp 0.3s ease-out;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 30px;
  border-bottom: 1px solid var(--border-light);
}
.modal-title {
  margin: 0;
  font-size: 1.8rem;
  font-weight: 600;
  color: var(--text-dark);
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--primary-color);
}
.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: var(--text-muted);
  cursor: pointer;
  transition: color 0.2s ease;
}
.close-btn:hover {
  color: var(--danger-color);
}

.modal-body {
  padding: 20px 30px 30px 30px;
  overflow-y: auto; 
  max-height: 80vh; 
}

/* NÂNG CẤP FORM (MỚI) */
.form-section {
  border: 1px solid var(--border-light);
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 25px;
  background-color: #fdfdfd;
}
.section-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--primary-color);
  margin-bottom: 15px;
  padding: 0 10px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.form-row {
  display: flex;
  flex-wrap: wrap;
  margin: 0 -10px; 
}
.form-group {
  margin-bottom: 20px;
  padding: 0 10px; 
}
.col-md-6 {
  flex: 0 0 50%; 
  max-width: 50%;
}
.form-group label {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
  font-weight: 600;
  font-size: 0.95rem;
  color: var(--text-dark);
}
.form-icon {
  color: var(--text-muted);
  font-size: 0.9em;
}
.form-group .required {
  color: var(--danger-color);
  margin-left: 4px;
}

.form-control, .form-select {
  width: 100%;
  padding: 10px 15px;
  border: 1px solid var(--border-light);
  border-radius: 6px;
  font-size: 1rem;
  background-color: var(--bg-white); /* Nền trắng rõ ràng */
  box-shadow: inset 0 1px 2px rgba(0,0,0,0.075);
  transition: all 0.2s ease;
}
.form-control:focus, .form-select:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(0,123,255,0.25);
  background-color: var(--bg-white);
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  padding: 20px 30px;
  border-top: 1px solid var(--border-light);
  background-color: var(--bg-light); /* Nền footer modal */
  gap: 12px;
  border-bottom-left-radius: 12px;
  border-bottom-right-radius: 12px;
}

/* ========================================================= */
/* TOAST NOTIFICATIONS                                     */
/* ========================================================= */
.toast-notification {
  position: fixed;
  top: 25px;
  right: 25px;
  padding: 15px 25px;
  border-radius: 8px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 1rem;
  font-weight: 500;
  z-index: 2000;
  transform: translateX(120%); 
  transition: transform 0.5s cubic-bezier(0.68, -0.55, 0.27, 1.55); 
  opacity: 0;
}
.toast-notification.show {
  transform: translateX(0);
  opacity: 1;
}
.success-toast {
  background-color: var(--success-color);
  color: var(--bg-white);
}
.error-toast {
  background-color: var(--error-color);
  color: var(--bg-white);
}
.toast-icon {
  font-size: 1.3rem;
  line-height: 1;
}

/* ========================================================= */
/* ANIMATIONS                                              */
/* ========================================================= */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes slideInUp {
  from { transform: translateY(50px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

/* ========================================================= */
/* RESPONSIVE DESIGN                                       */
/* ========================================================= */
@media (max-width: 992px) {
  .toolbar {
    flex-direction: column;
    align-items: flex-start;
    width: 100%;
  }
  .search-box, .filter-box, .btn-primary {
    width: 100%;
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }
  .page-title {
    font-size: 1.8rem;
  }
  .form-row {
    flex-direction: column;
    margin: 0;
  }
  .col-md-6 {
    flex: 0 0 100%;
    max-width: 100%;
    padding: 0;
  }
  .data-table th, .data-table td {
    white-space: normal; 
  }
  .modal-container {
    max-width: 95%;
  }
  .modal-header, .modal-footer {
    padding: 15px 20px;
  }
  .modal-body {
    padding: 20px;
  }
  .form-section {
    padding: 15px;
  }
}

@media (max-width: 576px) {
  .employee-manager {
    padding: 15px;
  }
  .page-title {
    font-size: 1.5rem;
  }
  .toolbar {
    gap: 10px;
  }
  .toast-notification {
    top: auto;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    width: calc(100% - 40px);
    text-align: center;
    justify-content: center;
  }
  .toast-notification.show {
    transform: translateX(-50%);
  }
}
</style>