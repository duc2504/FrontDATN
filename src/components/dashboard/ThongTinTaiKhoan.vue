<script setup>
import { ref, onMounted } from "vue";
import {
  getCurrentUser,
  updateUser,
  changePassword,
} from "../../service/api.js";

// === STATE CHÍNH ===
const user = ref(null);
const isLoading = ref(true);
const error = ref(null); // Lỗi tải trang ban đầu

// === STATE THÔNG BÁO CHUNG ===
const globalSuccessMessage = ref(null); // <-- BỔ SUNG: Banner thành công chung
let successTimeoutId = null; // Để quản lý timeout

// === STATE CHO CHẾ ĐỘ CHỈNH SỬA ===
const isEditing = ref(false);
const formData = ref(null);
const updateLoading = ref(false);
const updateError = ref(null); // Lỗi cập nhật profile (hiển thị trong form)
// const updateSuccess = ref(null); // <-- XÓA BỎ: Dùng globalSuccessMessage

// === STATE CHO MODAL ĐỔI MẬT KHẨU ===
const showPasswordModal = ref(false);
const passwordForm = ref({
  oldPassword: "",
  newPassword: "",
  confirmPassword: "",
});
const passwordChangeLoading = ref(false);
const passwordChangeError = ref(null); // Lỗi đổi MK (hiển thị trong modal)
// const passwordChangeSuccess = ref(null); // <-- XÓA BỎ: Dùng globalSuccessMessage

// === HÀM HIỂN THỊ THÔNG BÁO THÀNH CÔNG CHUNG ===
const showGlobalSuccess = (message) => {
  // Xóa timeout cũ nếu có
  if (successTimeoutId) {
    clearTimeout(successTimeoutId);
  }
  globalSuccessMessage.value = message;
  // Tự động ẩn sau 5 giây
  successTimeoutId = setTimeout(() => {
    globalSuccessMessage.value = null;
    successTimeoutId = null;
  }, 5000);
};

// === LẤY DỮ LIỆU KHI MOUNT ===
onMounted(async () => {
  try {
    isLoading.value = true;
    error.value = null; // Reset lỗi tải trang
    const data = await getCurrentUser();
    user.value = data;
  } catch (err) {
    console.error("Không lấy được user:", err);
    error.value = "Không thể tải thông tin người dùng. Vui lòng thử lại.";
  } finally {
    isLoading.value = false;
  }
});

// === CÁC HÀM XỬ LÝ CRUD ===

/**
 * Bắt đầu chế độ chỉnh sửa
 */
const startEditing = () => {
  formData.value = JSON.parse(JSON.stringify(user.value.user));
  if (formData.value.ngaySinh) {
    formData.value.ngaySinh = formatDateForInput(formData.value.ngaySinh);
  }
  isEditing.value = true;
  updateError.value = null; // Xóa lỗi form cũ
  globalSuccessMessage.value = null; // Xóa banner thành công cũ
};

/**
 * Hủy chế độ chỉnh sửa
 */
const cancelEditing = () => {
  isEditing.value = false;
  formData.value = null;
  updateError.value = null; // Xóa lỗi form cũ
  // globalSuccessMessage không cần xóa ở đây vì nó tự mất
};

/**
 * Xử lý cập nhật thông tin
 */
// const handleUpdateProfile = async () => {
//   updateLoading.value = true;
//   updateError.value = null; // Xóa lỗi form cũ
//   globalSuccessMessage.value = null; // Xóa banner thành công cũ

//   try {
//     const updatedUserDTO = await updateUser(user.value.user.id, formData.value);
//     user.value.user = updatedUserDTO;
//     user.value.username = updatedUserDTO.username;
//     isEditing.value = false; // Tắt chế độ sửa

//     showGlobalSuccess("Cập nhật thông tin thành công!"); // <-- HIỂN THỊ BANNER CHUNG

//   } catch (err) {
//     console.error("Lỗi khi cập nhật:", err);
//     // Hiển thị lỗi trong form
//     updateError.value =
//       err.response?.data?.message ||
//       err.response?.data ||
//       "Đã xảy ra lỗi. Vui lòng thử lại.";
//   } finally {
//     updateLoading.value = false;
//   }
// };
const handleUpdateProfile = async () => {
  updateLoading.value = true;
  updateError.value = null; // Xóa lỗi form cũ
  globalSuccessMessage.value = null; // Xóa banner thành công cũ

  try {
    // Input type="date" trả về YYYY-MM-DD
    const dataToSend = { ...formData.value };

    // Gọi API update
    const updatedUserDTO = await updateUser(user.value.user.id, dataToSend);

    // Cập nhật state nội bộ
    user.value.user = updatedUserDTO;
    user.value.username = updatedUserDTO.username; // Hoặc user.value.user.username

    // *** THÊM ĐOẠN NÀY VÀO ĐÂY ***
    if (updatedUserDTO.tenHienThi) {
      localStorage.setItem("tenHienThi", updatedUserDTO.tenHienThi); // Lưu tên mới
      console.log("Profile.vue: Đã cập nhật tenHienThi localStorage:", updatedUserDTO.tenHienThi);
    } else {
      localStorage.removeItem("tenHienThi"); // Xóa nếu tên rỗng
      console.log("Profile.vue: Đã xóa tenHienThi khỏi localStorage.");
    }
    // ****************************

    isEditing.value = false; // Tắt chế độ sửa
    showGlobalSuccess("Cập nhật thông tin thành công!"); // Hiển thị banner

  } catch (err) {
    console.error("Lỗi khi cập nhật:", err);
    // Hiển thị lỗi trong form
    updateError.value =
      err.message ||
      err.response?.data?.message ||
      err.response?.data ||
      "Đã xảy ra lỗi. Vui lòng thử lại.";
  } finally {
    updateLoading.value = false;
  }
};

// === CÁC HÀM XỬ LÝ MẬT KHẨU ===

/**
 * Mở modal đổi mật khẩu
 */
const openPasswordModal = () => {
  showPasswordModal.value = true;
  passwordForm.value = { oldPassword: "", newPassword: "", confirmPassword: "" };
  passwordChangeError.value = null; // Xóa lỗi modal cũ
  globalSuccessMessage.value = null; // Xóa banner thành công cũ
};

/**
 * Xử lý gọi API đổi mật khẩu
 */
const handleChangePassword = async () => {
  passwordChangeError.value = null; // Xóa lỗi modal cũ
  globalSuccessMessage.value = null; // Xóa banner thành công cũ

  // Validate Frontend (Giữ nguyên)
  if (!passwordForm.value.oldPassword || !passwordForm.value.newPassword || !passwordForm.value.confirmPassword) {
    passwordChangeError.value = "Vui lòng nhập đầy đủ thông tin."; return;
  }
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    passwordChangeError.value = "Mật khẩu mới và xác nhận mật khẩu không khớp."; return;
  }
  if (passwordForm.value.newPassword.length < 6) {
    passwordChangeError.value = "Mật khẩu mới phải có ít nhất 6 ký tự."; return;
  }

  passwordChangeLoading.value = true;
  try {
    const message = await changePassword(passwordForm.value);

    showPasswordModal.value = false; // <-- ĐÓNG MODAL NGAY LẬP TỨC
    showGlobalSuccess(message || "Đổi mật khẩu thành công!"); // <-- HIỂN THỊ BANNER CHUNG

  } catch (err) {
    console.error("Lỗi khi đổi mật khẩu:", err);
    // Hiển thị lỗi trong modal
    passwordChangeError.value =
      err.response?.data ||
      err.response?.data?.message ||
      "Đã xảy ra lỗi khi đổi mật khẩu.";
  } finally {
    passwordChangeLoading.value = false;
  }
};

// === CÁC HÀM TRỢ GIÚP (HELPERS) (Giữ nguyên) ===
const formatDate = (dateString) => {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString("vi-VN");
};
const formatDateForInput = (dateString) => {
  if (!dateString) return null;
  return new Date(dateString).toISOString().split("T")[0];
};
const formatGender = (gender) => {
  if (gender === 1) return "Nam";
  if (gender === 0) return "Nữ";
  return "—";
};
</script>

<template>
  <div class="user-profile-layout">
    <div class="container py-4">

      <div v-if="globalSuccessMessage" class="alert alert-success alert-dismissible fade show mb-4" role="alert">
        {{ globalSuccessMessage }}
        <button type="button" class="btn-close" @click="globalSuccessMessage = null" aria-label="Close"></button>
      </div>

      <div
        v-if="isLoading"
        class="d-flex justify-content-center align-items-center"
        style="min-height: 400px"
      >
        <div class="text-center text-muted">
          <div class="spinner-border text-primary" role="status" style="width: 3rem; height: 3rem">
            <span class="visually-hidden">Loading...</span>
          </div>
          <h5 class="mt-3 fw-light">Đang tải hồ sơ...</h5>
        </div>
      </div>

      <div v-else-if="error" class="alert alert-danger text-center" role="alert">
        <i class="bi bi-exclamation-triangle-fill me-2"></i>
        {{ error }}
      </div>

      <div v-else-if="user">
        <div class="card shadow-sm border-0 mb-4 card-hover">
          <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
            <h5 class="mb-0 fw-bold text-primary-emphasis">
              <i class="bi bi-person-vcard me-2"></i>Thông tin cá nhân
            </h5>
            <a v-if="!isEditing" href="#" class="btn btn-link text-danger text-decoration-none action-link" @click.prevent="startEditing">
              <i class="bi bi-pencil-fill me-1"></i> Cập nhật
            </a>
          </div>
          <div class="card-body p-4">
            <div v-if="!isEditing" class="row g-4">
              <div class="col-md-6">
                <dl class="row mb-0">
                  <dt class="col-sm-4 text-muted">Username:</dt><dd class="col-sm-8 fw-bold">{{ user.user?.username || "—" }}</dd>
                  <dt class="col-sm-4 text-muted">Họ và tên:</dt><dd class="col-sm-8">{{ user.user?.hoTen || "—" }}</dd>
                  <dt class="col-sm-4 text-muted">Giới tính:</dt><dd class="col-sm-8">{{ formatGender(user.user?.gioiTinh) }}</dd>
                  <dt class="col-sm-4 text-muted">Ngày sinh:</dt><dd class="col-sm-8">{{ formatDate(user.user?.ngaySinh) }}</dd>
                </dl>
              </div>
              <div class="col-md-6">
                <dl class="row mb-0">
                  <dt class="col-sm-4 text-muted">Tên hiển thị:</dt><dd class="col-sm-8">{{ user.user?.tenHienThi || "—" }}</dd>
                  <dt class="col-sm-4 text-muted">Số điện thoại:</dt><dd class="col-sm-8">{{ user.user?.soDienThoai || "—" }}</dd>
                  <dt class="col-sm-4 text-muted">Email:</dt><dd class="col-sm-8">{{ user.user?.email || "—" }}</dd>
                  <dt class="col-sm-4 text-muted">Địa chỉ mặc định:</dt><dd class="col-sm-8">{{ user.user?.diaChiGiaoHang || "—" }}</dd>
                  
                </dl>
              </div>
            </div>
            <form v-else @submit.prevent="handleUpdateProfile">
              <div v-if="updateError" class="alert alert-danger" role="alert">
                Cập nhật thất bại: {{ updateError }}
              </div>
              <div class="row g-3">
                <div class="col-md-6">
                  <label for="username" class="form-label">Username</label>
                  <input type="text" class="form-control" id="username" v-model="formData.username" required />
                </div>
                <div class="col-md-6">
                  <label for="tenHienThi" class="form-label">Tên hiển thị</label>
                  <input type="text" class="form-control" id="tenHienThi" v-model="formData.tenHienThi" />
                </div>
                <div class="col-md-6">
                  <label for="hoTen" class="form-label">Họ và tên</label>
                  <input type="text" class="form-control" id="hoTen" v-model="formData.hoTen" required />
                </div>
                <div class="col-md-6">
                  <label for="gioiTinh" class="form-label">Giới tính</label>
                  <select id="gioiTinh" class="form-select" v-model="formData.gioiTinh">
                    <option :value="1">Nam</option>
                    <option :value="0">Nữ</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label for="ngaySinh" class="form-label">Ngày sinh</label>
                  <input type="date" class="form-control" id="ngaySinh" v-model="formData.ngaySinh" />
                </div>
                <div class="col-md-6">
                  <label for="soDienThoai" class="form-label">Số điện thoại</label>
                  <input type="tel" class="form-control" id="soDienThoai" v-model="formData.soDienThoai" required />
                </div>
                <div class="col-md-6">
                  <label for="email" class="form-label">Email</label>
                  <input type="email" class="form-control" id="email" v-model="formData.email" required />
                </div>
                <div class="col-md-6">
                  <label for="diaChiGiaoHang" class="form-label">Địa chỉ giao hàng</label>
                  <input type="text" class="form-control" id="diaChiGiaoHang" v-model="formData.diaChiGiaoHang" />
                </div>
              </div>
              <div class="mt-4 text-end">
                <button type="button" class="btn btn-secondary me-2" @click="cancelEditing" :disabled="updateLoading">Hủy</button>
                <button type="submit" class="btn btn-danger" :disabled="updateLoading">
                  <span v-if="updateLoading" class="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                  {{ updateLoading ? "Đang lưu..." : "Lưu thay đổi" }}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div class="card shadow-sm border-0 mb-4 card-hover">
             <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                 <h5 class="mb-0 fw-bold text-primary-emphasis"><i class="bi bi-geo-alt-fill me-2"></i>Sổ địa chỉ</h5>
                 <a href="#" class="btn btn-link text-danger text-decoration-none action-link" @click.prevent="startEditing">
                     <i class="bi bi-plus-circle-fill me-1"></i>
                     {{ user.user?.diaChiGiaoHang ? "Cập nhật địa chỉ" : "Thêm địa chỉ" }}
                 </a>
             </div>
             <div class="card-body p-4">
                 <div v-if="user.user?.diaChiGiaoHang" class="border rounded p-3 position-relative">
                     <div class="d-flex justify-content-between">
                         <div>
                             <h6 class="mb-1 fw-bold d-inline-block me-2">{{ user.user?.hoTen || "—" }}</h6>
                             <span class="badge bg-light text-dark border me-1"><i class="bi bi-house-fill text-muted"></i> Nhà</span>
                             <span class="badge bg-primary-subtle text-primary-emphasis border"><i class="bi bi-check-circle-fill"></i> Mặc định</span>
                         </div>
                         <div><a href="#" @click.prevent="startEditing" class="btn btn-link btn-sm text-decoration-none">Cập nhật</a></div>
                     </div>
                     <p class="mb-1 text-muted small">{{ user.user?.soDienThoai || "—" }}</p>
                     <p class="mb-0 text-muted">{{ user.user?.diaChiGiaoHang || "—" }}</p>
                 </div>
                 <div v-else class="text-center text-muted p-3">Bạn chưa có địa chỉ nào.</div>
             </div>
         </div>

        <div class="row">
          <div class="col-lg-6 mb-4">
            <div class="card shadow-sm border-0 h-100 card-hover">
              <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                <h5 class="mb-0 fw-bold text-primary-emphasis"><i class="bi bi-shield-lock-fill me-2"></i>Mật khẩu</h5>
                <a href="#" class="btn btn-link text-danger text-decoration-none action-link" @click.prevent="openPasswordModal">
                  <i class="bi bi-key-fill me-1"></i> Thay đổi mật khẩu
                </a>
              </div>
              <div class="card-body p-4">
                <span class="text-muted">Bạn nên thay đổi mật khẩu định kỳ để bảo mật tài khoản.</span>
              </div>
            </div>
          </div>
          <div class="col-lg-6 mb-4">
            <div class="card shadow-sm border-0 h-100 card-hover">
              <div class="card-header bg-white py-3">
                <h5 class="mb-0 fw-bold text-primary-emphasis"><i class="bi bi-share-fill me-2"></i>Tài khoản liên kết</h5>
              </div>
              <div class="card-body p-4">
                <ul class="list-group list-group-flush">
                  <li class="list-group-item d-flex justify-content-between align-items-center px-0">
                    <div>
                      <i class="bi bi-google fs-4 me-2" style="color: #db4437"></i>
                      <span class="fw-medium">Google</span>
                      <span class="badge bg-success-subtle text-success-emphasis ms-2">Đã liên kết</span>
                    </div>
                    <a href="#" class="btn btn-link text-secondary text-decoration-none">Hủy liên kết</a>
                  </li>
                  <li class="list-group-item d-flex justify-content-between align-items-center px-0">
                    <div>
                      <i class="bi bi-chat-dots-fill fs-4 me-2" style="color: #0068ff"></i>
                      <span class="fw-medium">Zalo</span>
                    </div>
                    <a href="#" class="btn btn-link text-danger text-decoration-none">Liên kết</a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="modal fade" :class="{ show: showPasswordModal }" :style="{ display: showPasswordModal ? 'block' : 'none' }" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Thay đổi mật khẩu</h5>
            <button type="button" class="btn-close" @click="showPasswordModal = false" :disabled="passwordChangeLoading"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="handleChangePassword">
              <div v-if="passwordChangeError" class="alert alert-danger small p-2">
                {{ passwordChangeError }}
              </div>
              <div class="mb-3">
                <label for="oldPassword" class="form-label">Mật khẩu cũ</label>
                <input type="password" class="form-control" id="oldPassword" v-model="passwordForm.oldPassword" required :disabled="passwordChangeLoading" />
              </div>
              <div class="mb-3">
                <label for="newPassword" class="form-label">Mật khẩu mới</label>
                <input type="password" class="form-control" id="newPassword" v-model="passwordForm.newPassword" required :disabled="passwordChangeLoading" />
              </div>
              <div class="mb-3">
                <label for="confirmPassword" class="form-label">Xác nhận mật khẩu mới</label>
                <input type="password" class="form-control" id="confirmPassword" v-model="passwordForm.confirmPassword" required :disabled="passwordChangeLoading" />
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="showPasswordModal = false" :disabled="passwordChangeLoading">Hủy</button>
            <button type="button" class="btn btn-danger" @click="handleChangePassword" :disabled="passwordChangeLoading">
              <span v-if="passwordChangeLoading" class="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
              {{ passwordChangeLoading ? "Đang lưu..." : "Lưu thay đổi" }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showPasswordModal" class="modal-backdrop fade show"></div>
  </div>
</template>

<style scoped>
/* (Toàn bộ style giữ nguyên) */
.user-profile-layout { background-color: #f8f9fa; min-height: 100vh; }
.card-hover { transition: transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out; }
.card-hover:hover { transform: translateY(-4px); box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.1) !important; }
.action-link.btn-link.text-danger { transition: background-color 0.2s ease; border-radius: 0.375rem; padding: 0.375rem 0.75rem; }
.action-link.btn-link.text-danger:hover { background-color: var(--bs-danger-bg-subtle, #f8d7da); }
.card-header { border-bottom: 1px solid #dee2e6; }
dl.row dt { font-weight: 500; }
.modal.show { background-color: rgba(0, 0, 0, 0.4); }

/* BỔ SUNG: Style cho thông báo chung */
.alert-dismissible {
  position: fixed; /* Để nó nổi lên trên */
  top: 1rem;       /* Cách top 1rem */
  right: 1rem;     /* Cách right 1rem */
  z-index: 1056;   /* Cao hơn modal backdrop (1055) */
  min-width: 300px; /* Chiều rộng tối thiểu */
  box-shadow: 0 0.25rem 0.75rem rgba(0, 0, 0, 0.1);
}
</style>