
import axios from "axios";

// ==================== Khởi tạo axios ====================
const api = axios.create({
  baseURL: "http://localhost:8081/api",
  headers: {
    "Content-Type": "application/json",
  },
});
// ==================== Utils ====================
// Decode JWT đơn giản (không cần jwt-decode lib)
function decodeJwt(token) {
  try {
    const base64Url = token.split(".")[1]; // payload
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(window.atob(base64));
  } catch (e) {
    return null;
  }
}
export function validateToken() {
  let token = localStorage.getItem("token");

  // Nếu không có token hoặc token null/undefined/chuỗi rỗng -> xoá hết
  if (!token || token.trim() === "" || token === "null" || token === "undefined") {
    localStorage.clear();
    return null;
  }

  try {
    const decoded = decodeJwt(token);
    const now = Date.now() / 1000;

    // Nếu decode lỗi hoặc đã hết hạn -> xoá hết
    if (!decoded || !decoded.exp || decoded.exp < now) {
      console.warn("[AUTH] Token hết hạn hoặc không hợp lệ, xoá toàn bộ localStorage");
      localStorage.clear();
      return null;
    }

    // Kiểm tra quá 10 tiếng từ lúc login
    const loginTime = localStorage.getItem("loginTime");
    const TEN_HOURS = 10 * 60 * 60 * 1000;
    if (loginTime && (Date.now() - parseInt(loginTime, 10)) > TEN_HOURS) {
      console.warn("[AUTH] Đăng nhập quá 10 tiếng, xoá toàn bộ localStorage");
      localStorage.clear();
      return null;
    }

    // Token hợp lệ
    return token;
  } catch (e) {
    console.error("[AUTH] Lỗi khi decode token:", e);
    localStorage.clear();
    return null;
  }
}


// ==================== Interceptors ====================
api.interceptors.request.use(
  (config) => {
    // Mỗi khi có request API (một dạng hoạt động), reset bộ đếm
    resetIdleTimer();

    const token = validateToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.info('[AUTH] Using token:', token);
    } else {
      delete config.headers.Authorization;
      console.info('[AUTH] No token found');
    }
    return config;
  },
  (error) => Promise.reject(error)
);


// ==================== Tự động Đăng xuất khi không hoạt động ====================
// Giá trị cũ: 3600000 (tương đương 1 giờ)

// Giá trị mới: 1800000 (tương đương 30 phút)
let idleTimer = null;
const IDLE_TIMEOUT =  1800000; // 1 giờ = 60 * 60 * 1000 ms

// Hành động sẽ thực hiện khi hết giờ
const handleIdleLogout = async () => {
  // Chỉ logout nếu có token (người dùng đang đăng nhập)
  if (localStorage.getItem("token")) {
      console.warn("[IDLE] Người dùng không hoạt động, tự động đăng xuất.");
      alert("Bạn đã không hoạt động trong một thời gian dài và sẽ được tự động đăng xuất.");
      
      try {
        await logoutApi(); // Gọi API để vô hiệu hóa token ở backend
      } catch (error) {
        console.error("Lỗi khi gọi API logout:", error);
      } finally {
        localStorage.removeItem("token"); // Xóa token ở client
        localStorage.clear(); // Xóa toàn bộ localStorage
        window.location.href = '/login'; // Chuyển hướng về trang đăng nhập
      }
  }
};




// Reset bộ đếm thời gian
const resetIdleTimer = () => {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(handleIdleLogout, IDLE_TIMEOUT);
};



// Bắt đầu theo dõi hoạt động của người dùng
export const startIdleTimer = () => {
  // Lắng nghe các sự kiện hoạt động trên toàn trang
  const events = ['mousemove', 'keydown', 'click', 'scroll'];
  events.forEach(event => {
    window.addEventListener(event, resetIdleTimer, true);
  });
  
  // Khởi động bộ đếm lần đầu
  resetIdleTimer();
  console.log("[IDLE] Bắt đầu theo dõi không hoạt động.");
};

// Dọn dẹp
export const stopIdleTimer = () => {
    clearTimeout(idleTimer);
    const events = ['mousemove', 'keydown', 'click', 'scroll'];
    events.forEach(event => {
      window.removeEventListener(event, resetIdleTimer, true);
    });
    console.log("[IDLE] Dừng theo dõi không hoạt động.");
};


// ======= Auth =======
// Hàm này được gọi bởi handleIdleLogout ở trên
export const logoutApi = async () => {
  return await api.post("/auth/logout");
};


export const loginApi = async (credentials) => {
  const res = await api.post("/auth/login", credentials);
  if (res.data.token) {
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("loginTime", Date.now()); // lưu thời điểm login
    startIdleTimer();
  }
  return res.data;
};
// Login bằng Google (Spring Security OAuth2)
export const loginWithGoogle = () => {
  window.location.href = "http://localhost:8081/oauth2/authorization/google";
};


export const handleGoogleCallback = () => {
  const params = new URLSearchParams(window.location.search);
  const token = params.get("token");
  if (token) {
    localStorage.setItem("token", token);
    localStorage.setItem("loginTime", Date.now()); // lưu thời điểm login
    startIdleTimer();
    return token;
  }
  return null;
};





// ======= Danh Mục =======

export const fetchDanhMuc = async () => {
  const res = await api.get("/danh-muc");
  return res.data;
};
// ======= Danh Mục Phụ Kiện =======
export const fetchDanhMucPhuKien = async () => {
  // Thay đổi endpoint API
  const res = await api.get("/danh-muc-phu-kien"); 
  return res.data;
};
export const getPhuKienByDanhMuc = async (maDanhMuc) => {
  const response = await api.get(`/danh-muc-phu-kien/${maDanhMuc}/DanhMucPhuKien`);
  return response.data;
};

// =========================================== SAN PHAM =========================================== 

export const fetchProducts = async () => {
  const res = await api.get("/"); 
  return res.data;
};

export const SanPham = () => api.get("/sanpham");

export const getDanhMuc = (maDanhMuc) => {
  return api.get(`/sanpham/${maDanhMuc}/DanhMucSanPham`);
};

export const searchSanPham = (tenSanPham) => {
  return api.get(`/sanpham/search`, {
    params: { tenSanPham }
  });
};



export const SanPhamChiTiet = (id) => api.get(`/sanpham/${id}`);






// ======= Users =======
export const fetchUsers = async () => {
  const res = await api.get("/users");
  return res.data;
};
export const fetchUserById = async (id) => {
  const res = await api.get(`/users/${id}`);
  return res.data;
};

export const createUser = async (user) => {
  const res = await api.post("/users", user);
  return res.data;
};

export const updateUser = async (id, user) => {
  const res = await api.put(`/users/${id}`, user);
  return res.data;
};


export const deleteUser = async (id) => {
  return await api.delete(`/users/${id}`);
};

export const getCurrentUser = async () => {
  const res = await api.get("/users/me");
  return res.data;
};

// Trong file /service/api.js của bạn, hãy thêm hàm này:
export const changePassword = async (passwordData) => {
  // passwordData là object: { oldPassword, newPassword, confirmPassword }
  const res = await api.post("/users/change-password", passwordData);
  return res.data; // Backend sẽ trả về message "Đổi mật khẩu thành công"
};



// =================================================================
// === QUẢN LÝ TÀI KHOẢN (THEO YÊU CẦU MỚI) ===
// =================================================================

// ----- Quản lý Khách hàng (Role 1) -----
// API map tới: KhachHangController.java (@RequestMapping("/api/khachhang"))

/**
 * [ADMIN] Lấy danh sách TẤT CẢ khách hàng (role = 1).
 * API: GET /api/khachhang
 */
export const fetchAllCustomers = () => api.get("/khachhang").then(res => res.data);

/**
 * [ADMIN] Lấy chi tiết một khách hàng bằng ID.
 * API: GET /api/khachhang/{id}
 */
export const fetchCustomerById = (id) => api.get(`/khachhang/${id}`).then(res => res.data);

/**
 * [ADMIN] Thêm một khách hàng mới (role = 1).
 * API: POST /api/khachhang
 * @param {object} customerData - DTO của User
 */
export const createCustomer = (customerData) => api.post("/khachhang", customerData).then(res => res.data);

/**
 * [ADMIN] Cập nhật một khách hàng (role = 1).
 * API: PUT /api/khachhang/{id}
 * @param {number} id - ID của khách hàng
 * @param {object} customerData - DTO của User
 */
export const updateCustomer = (id, customerData) => api.put(`/khachhang/${id}`, customerData).then(res => res.data);

/**
 * [ADMIN] Xóa một khách hàng (role = 1).
 * API: DELETE /api/khachhang/{id}
 * @param {number} id - ID của khách hàng
 */
export const deleteCustomer = (id) => api.delete(`/khachhang/${id}`).then(res => res.data);


// ----- Quản lý Nhân viên & Admin (Role 2, 3) -----
// API map tới: NhanVienController.java (@RequestMapping("/api/nhanvien"))

/**
 * [ADMIN] Lấy danh sách TẤT CẢ nhân viên & admin (role = 2, 3).
 * API: GET /api/nhanvien
 */
export const fetchAllEmployees = () => api.get("/nhanvien").then(res => res.data);

/**
 * [ADMIN] Lấy chi tiết một nhân viên/admin bằng ID.
 * API: GET /api/nhanvien/{id}
 */
export const fetchEmployeeById = (id) => api.get(`/nhanvien/${id}`).then(res => res.data);

/**
 * [ADMIN] Thêm một nhân viên/admin mới (role = 2 hoặc 3).
 * API: POST /api/nhanvien
 * @param {object} employeeData - DTO của User (phải có roleId = 2 hoặc 3)
 */
export const createEmployee = (employeeData) => api.post("/nhanvien", employeeData).then(res => res.data);

/**
 * [ADMIN] Cập nhật một nhân viên/admin (role = 2 hoặc 3).
 * API: PUT /api/nhanvien/{id}
 * @param {number} id - ID của nhân viên
 * @param {object} employeeData - DTO của User (phải có roleId = 2 hoặc 3)
 */
export const updateEmployee = (id, employeeData) => api.put(`/nhanvien/${id}`, employeeData).then(res => res.data);

/**
 * [ADMIN] Xóa một nhân viên/admin (role = 2 hoặc 3).
 * API: DELETE /api/nhanvien/{id}
 * @param {number} id - ID của nhân viên
 */
export const deleteEmployee = (id) => api.delete(`/nhanvien/${id}`).then(res => res.data);

// =================================================================
// === KẾT THÚC PHẦN BỔ SUNG ===
// =================================================================



































// =========gio hang==============

export const fetchCart = async () => {
  const res = await api.get("/cart");
  return res.data;
};

export const updateCartQuantity = (updates) => {
  return api.put("/cart/update", updates);
};

export const deleteCartItem = (chiTietId) => {
  return api.delete(`/cart/${chiTietId}`);
};

export const addToCart = (bienTheDTO) => {
  return api.post("/cart/add", bienTheDTO);
};

// ===========don hang===========

export const createOrder = async (order) => {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Chưa đăng nhập, thiếu token");
  }

  const res = await api.post("/donhang/create", order, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data;
};


// ===========voucher===========

export const fetchMyVouchers = async () => {
  const res = await api.get("/voucher/me");
  return res.data;
};

export const fetchActiveVouchers = async () => {
  const response = await api.get("/voucher/active");
  return response.data;
};

export const addUserVoucher = async (codeVoucher) => {
 
  // Body request là một object có key là "codeVoucher"
  const response = await api.post("/user-vouchers/add", { codeVoucher });
  return response.data; // Trả về message từ server { message: "..." } hoặc { error: "..." }
};

export const Voucherforme = async () => {
  const res = await api.get("/voucher/my-vouchers"); // ✅ đúng với controller bạn gửi
  return res.data;
};



export const fetchAllVouchers = async () => {
  const res = await api.get("/voucher");
  return res.data;
};


// =======================================================
// === BỔ SUNG CÁC HÀM CRUD CHO ADMIN VOUCHER ===
// =======================================================

/**
 * [ADMIN] Thêm mới một voucher.
 * API: POST /api/voucher
 * @param {object} voucherData - DTO của Voucher (không cần id)
 */
export const createVoucher = async (voucherData) => {
  const res = await api.post("/voucher", voucherData);
  return res.data;
};

/**
 * [ADMIN] Cập nhật một voucher.
 * API: PUT /api/voucher/{id}
 * @param {number} id - ID của voucher cần cập nhật
 * @param {object} voucherData - DTO của Voucher
 */
export const updateVoucher = async (id, voucherData) => {
  const res = await api.put(`/voucher/${id}`, voucherData);
  return res.data;
};

/**
 * [ADMIN] Xóa một voucher.
 * API: DELETE /api/voucher/{id}
 * @param {number} id - ID của voucher cần xóa
 */
export const deleteVoucher = async (id) => {
  const res = await api.delete(`/voucher/${id}`);
  return res.data; // Sẽ trả về rỗng (No Content) nếu thành công
};
















// =========== feedback ===========
export const fetchFeedbackBySanPham = async (maSanPham) => {
  const res = await api.get(`/feedback/sanpham/${maSanPham}`);
  return res.data;
};

export const addFeedback = async (feedback) => {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Chưa đăng nhập, thiếu token");
  }
  const res = await api.post("/feedback", feedback, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data;
};

export const deleteFeedback = async (feedbackId) => {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Chưa đăng nhập, thiếu token");
  }
  return await api.delete(`/feedback/${feedbackId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};


//=======feedback phu kien

export const fetchFeedbackByPhuKien = async (maPhuKien) => {
  const res = await api.get(`/feedback-phukien/phukien/${maPhuKien}`);
  return res.data;
};
export const addFeedbackPhuKien = async (feedback) => {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Chưa đăng nhập, thiếu token");
  }

  // Gọi đến endpoint POST /api/feedback-phukien
  const res = await api.post("/feedback-phukien", feedback, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data;
};
export const deleteFeedbackPhuKien = async (feedbackId) => {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Chưa đăng nhập, thiếu token");
  }

  // Gọi đến endpoint DELETE /api/feedback-phukien/{id}
  return await api.delete(`/feedback-phukien/${feedbackId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

// ===================================== truy van don hang =====================================
export const fetchMyPendingOrders = async () => {
    const response = await api.get("/donhang/me/cho-xac-nhan");
    return response.data; // Trả về mảng DonHangResponseDTO
};

export const xacNhanDonHang = async (maDonHang, items) => {
    const response = await api.put(`/donhang/${maDonHang}/xac-nhan`, { items });
    return response.data; // Trả về chuỗi "Đơn hàng #... đã được xác nhận..."
};
export const fetchAvailableImeis = async (sku) => {
  // Dùng api.get thay vì fetch để gọi đúng baseURL đã cấu hình
  const response = await api.get(`/donhang/imei-lookup`, {
    params: {
      sku: sku
    }
  });
  
  // Axios sẽ trả về data là null hoặc một mảng rỗng nếu không có nội dung,
  // nên logic kiểm tra 204 không còn cần thiết ở đây.
  // Trả về response.data, nếu không có gì nó sẽ là null/undefined và logic trong component sẽ xử lý.
  return response.data; 
};

export const fetchAllOrdersByStatus = async (trangThai) => {
    // Gọi đến endpoint mới với `trangThai` là một path variable
    const response = await api.get(`/donhang/trang-thai/${trangThai}`);
    return response.data;
};



/**
 * [ADMIN] Hủy một đơn hàng đang ở trạng thái "Chờ xác nhận" (status 0).
 * @param {number} maDonHang - ID của đơn hàng cần hủy.
 * @returns {Promise<string>} - Tin nhắn xác nhận từ server.
 */
export const huyDonHangChoXacNhan = async (maDonHang) => {
    const response = await api.put(`/donhang/${maDonHang}/huy-cho-xac-nhan`);
    return response.data;
};

/**
 * [ADMIN] Hủy một đơn hàng đang ở trạng thái "Đang giao hàng" (status 1).
 * @param {number} maDonHang - ID của đơn hàng cần hủy.
 * @returns {Promise<string>} - Tin nhắn xác nhận từ server.
 */
export const huyDonHangKhiGiao = async (maDonHang) => {
    const response = await api.put(`/donhang/${maDonHang}/huy-khi-giao`);
    return response.data;
};

/**
 * [ADMIN] Cập nhật đơn hàng sang trạng thái "Hoàn thành" (status 2).
 * @param {number} maDonHang - ID của đơn hàng.
 * @returns {Promise<string>} - Tin nhắn xác nhận từ server.
 */
export const hoanThanhDonHang = async (maDonHang) => {
    const response = await api.put(`/donhang/${maDonHang}/hoan-thanh`);
    return response.data;
};


// Trong file api.js

/**
 * [USER] Lấy danh sách đơn hàng của người dùng đang đăng nhập theo trạng thái.
 */
export const fetchOrdersByStatusForUser = async (trangThai) => {
    const response = await api.get(`/donhang/me/trang-thai/${trangThai}`);
    return response.data;
};





export const getAllPhuKien = () => api.get("/phu-kien");

// Lấy chi tiết phụ kiện theo id
export const PhuKienChiTiet = (id) => api.get(`/phu-kien/${id}`);






// ========== Sản phẩm liên quan ==========
export const fetchSanPhamLienQuan = async (id) => {
  const res = await api.get(`/sanpham/${id}/lienquan`);
  return res.data;
};






//===================CRUD san pham======
//================================================================================
//== BẮT ĐẦU PHẦN CẬP NHẬT CHO CRUD SẢN PHẨM ADMIN
//================================================================================

/**
 * Lấy toàn bộ sản phẩm (cho trang admin).
 * @returns {Promise<any>}
 */
export const fetchAllAdminProducts = async () => {
    // ✅ ĐÃ SỬA LẠI ĐƯỜNG DẪN: từ /admin/dto -> /admin/products
    return (await api.get("/admin/products")).data;
};

/**
 * Tạo một sản phẩm mới (bao gồm cả biến thể và thuộc tính).
 * @param {object} productData - DTO của sản phẩm.
 * @returns {Promise<any>}
 */
export const createAdminProduct = async (productData) => {
    // ✅ ĐÃ SỬA LẠI ĐƯỜNG DẪN: từ /admin/sanpham -> /admin/products
    return (await api.post("/admin/products", productData)).data;
};

/**
 * Cập nhật một sản phẩm đã có.
 * @param {number} id - ID của sản phẩm cần cập nhật.
 * @param {object} productData - DTO mới của sản phẩm.
 * @returns {Promise<any>}
 */
export const updateAdminProduct = async (id, productData) => {
    // ✅ ĐÃ SỬA LẠI ĐƯỜNG DẪN: từ /admin/sanpham/{id} -> /admin/products/{id}
    return (await api.put(`/admin/products/${id}`, productData)).data;
};

/**
 * Xóa một sản phẩm.
 * @param {number} id - ID của sản phẩm cần xóa.
 * @returns {Promise<any>}
 */
export const deleteAdminProduct = async (id) => {
    // ✅ ĐÃ SỬA LẠI ĐƯỜNG DẪN: từ /admin/{id} -> /admin/products/{id}
    return (await api.delete(`/admin/products/${id}`)).data;
};

/**
 * ✨ HÀM MỚI: Xóa một biến thể cụ thể.
 * @param {string} sku - Mã SKU của biến thể cần xóa.
 * @returns {Promise<any>}
 */
export const deleteAdminVariant = async (sku) => {
    return (await api.delete(`/admin/products/variants/${sku}`)).data;
};

/**
 * ✨ HÀM MỚI: Xóa một thuộc tính cụ thể.
 * @param {number} id - ID của thuộc tính cần xóa.
 * @returns {Promise<any>}
 */
export const deleteAdminAttribute = async (id) => {
    return (await api.delete(`/admin/products/attributes/${id}`)).data;
};




// ================== IMEI API ==================
// File: service/api.js

export const fetchAllImeis = () => api.get('/admin/imeis').then(res => res.data);
export const createImei = (payload) => api.post('/admin/imeis', payload).then(res => res.data);
export const updateImei = (id, payload) => api.put(`/admin/imeis/${id}`, payload).then(res => res.data);
export const deleteImei = (id) => api.delete(`/admin/imeis/${id}`);

// API cho SKU Sản Phẩm
export const fetchAllProductVariants = () => api.get('/admin/products/variants-summary').then(res => res.data);

// SỬA LẠI ĐÚNG ĐƯỜNG DẪN API CHO SKU PHỤ KIỆN
export const fetchAllAccessoryVariants = () => api.get('/admin/products/accessories/variants-summary').then(res => res.data);

// ================== THÔNG SỐ KỸ THUẬT API ==================
export const fetchThongSoForSanPham = (maSanPham) => api.get(`/admin/sanpham/${maSanPham}/thongso`).then(res => res.data);
export const fetchAvailableLoaiThongSo = (maSanPham) => api.get(`/admin/sanpham/${maSanPham}/available-loai-thongso`).then(res => res.data);
export const createThongSo = (maSanPham, payload) => api.post(`/admin/sanpham/${maSanPham}/thongso`, payload);
export const updateThongSo = (maThongSo, payload) => api.put(`/admin/thongso/${maThongSo}`, payload);
export const deleteThongSo = (maThongSo) => api.delete(`/admin/thongso/${maThongSo}`);

// ... trong file api.js

// ================== LOẠI THÔNG SỐ API ==================
export const fetchAllLoaiThongSo = () => api.get('/admin/loai-thongso').then(res => res.data);
export const createLoaiThongSo = (payload) => api.post('/admin/loai-thongso', payload);
export const updateLoaiThongSo = (id, payload) => api.put(`/admin/loai-thongso/${id}`, payload);
export const deleteLoaiThongSo = (id) => api.delete(`/admin/loai-thongso/${id}`);

// Giả sử bạn đã có API để lấy danh mục
export const fetchAllDanhMucs = () => api.get('/admin/danhmuc').then(res => res.data);



// ================== THÔNG SỐ PHỤ KIỆN API ==================
// export const fetchAllAdminPhuKien = () => api.get('/admin/phukien').then(res => res.data); // Giả sử bạn có endpoint này
// export const fetchThongSoForPhuKien = (maPhuKien) => api.get(`/admin/phukien/${maPhuKien}/thongso`).then(res => res.data);
// export const fetchAvailableLoaiThongSoForPhuKien = (maPhuKien) => api.get(`/admin/phukien/${maPhuKien}/available-loai-thongso`).then(res => res.data);
// export const createThongSoForPhuKien = (maPhuKien, payload) => api.post(`/admin/phukien/${maPhuKien}/thongso`, payload);

// // updateThongSo và deleteThongSo đã có, có thể tái sử dụng
// // export const updateThongSo = (maThongSo, payload) => api.put(`/admin/thongso/${maThongSo}`, payload);
// // export const deleteThongSo = (maThongSo) => api.delete(`/admin/thongso/${maThongSo}`);



// // ✅ HÀM MỚI (để tạo/sửa loại TS cho Phụ kiện)
// export const createLoaiThongSoPhuKien = (payload) => api.post('/admin/loai-thongso-phukien', payload);
// export const updateLoaiThongSoPhuKien = (id, payload) => api.put(`/admin/loai-thongso-phukien/${id}`, payload);
// // Dùng lại deleteLoaiThongSo
// // export const deleteLoaiThongSo = (id) => api.delete(`/admin/loai-thongso/${id}`);

// // ✅ HÀM MỚI (để lấy tất cả Phụ kiện đang hoạt động)
// export const fetchAllActivePhuKien = async () => {
//     // Giả định bạn có endpoint này để lấy Phụ kiện có maDanhMucPhuKien
//     return (await api.get("/phu-kien/active-all")).data;
// };


// ... các hàm api đã có

// ================== PHỤ KIỆN API ==================
// Lấy danh sách tất cả phụ kiện cho admin


// ================== API THÔNG SỐ KỸ THUẬT CHO PHỤ KIỆN ==================
/**
 * Lấy danh sách thông số kỹ thuật của một phụ kiện.
 * @param {number} maPhuKien - ID của phụ kiện.
 */
export const fetchAccessorySpecs = (maPhuKien) => api.get(`/admin/phukien/${maPhuKien}/thongso`).then(res => res.data);

/**
 * Lấy danh sách các loại thông số còn trống, có thể thêm cho phụ kiện.
 * @param {number} maPhuKien - ID của phụ kiện.
 */
export const fetchAccessoryAvailableSpecTypes = (maPhuKien) => api.get(`/admin/phukien/${maPhuKien}/available-loai-thongso`).then(res => res.data);

/**
 * Tạo một thông số kỹ thuật mới cho phụ kiện.
 * @param {number} maPhuKien - ID của phụ kiện.
 * @param {object} payload - Dữ liệu thông số mới.
 */
export const createAccessorySpec = (maPhuKien, payload) => api.post(`/admin/phukien/${maPhuKien}/thongso`, payload);

/**
 * Cập nhật một thông số kỹ thuật đã có.
 * @param {number} maThongSo - ID của thông số (duy nhất).
 * @param {object} payload - Dữ liệu cần cập nhật.
 */
export const updateAccessorySpec = (maThongSo, payload) => api.put(`/admin/thongso/${maThongSo}`, payload);

/**
 * Xóa một thông số kỹ thuật.
 * @param {number} maThongSo - ID của thông số (duy nhất).
 */
export const deleteAccessorySpec = (maThongSo) => api.delete(`/admin/thongso/${maThongSo}`);


// ==================== CRUD Khuyến Mại (Admin) ====================

export const fetchAllKhuyenMai = () => {
    return api.get("/khuyenmai").then(res => res.data);
};

export const createKhuyenMai = (khuyenMaiData) => {
    return api.post("/khuyenmai", khuyenMaiData).then(res => res.data);
};

export const updateKhuyenMai = (id, khuyenMaiData) => {
    return api.put(`/khuyenmai/${id}`, khuyenMaiData).then(res => res.data);
};

export const deleteKhuyenMai = (id) => {
    return api.delete(`/khuyenmai/${id}`);
};

export const fetchAppliedVariantsForKhuyenMai = (khuyenMaiId) => {
    return api.get(`/khuyenmai/${khuyenMaiId}/applied-variants`).then(res => res.data);
};

// Cập nhật danh sách SKU áp dụng cho một Khuyến Mãi
export const applyKhuyenMaiToVariants = (khuyenMaiId, skuList) => {
    return api.put(`/khuyenmai/${khuyenMaiId}/apply-to-variants`, skuList);
};

// Dòng cuối cùng của file




//===================CRUD phu kien======
//================================================================================
//== BẮT ĐẦU PHẦN CẬP NHẬT CHO CRUD PHU KIEN ADMIN

/**
 * Lấy toàn bộ phụ kiện (cho trang admin).
 * @returns {Promise<any>}
 */
export const fetchAllAdminAccessories = async () => {
    return (await api.get("/admin/accessories")).data;
};

/**
 * Tạo một phụ kiện mới (bao gồm cả biến thể và thuộc tính).
 * @param {object} accessoryData - DTO của phụ kiện.
 * @returns {Promise<any>}
 */
export const createAdminAccessory = async (accessoryData) => {
    return (await api.post("/admin/accessories", accessoryData)).data;
};

/**
 * Cập nhật một phụ kiện đã có.
 * @param {number} id - ID của phụ kiện cần cập nhật.
 * @param {object} accessoryData - DTO mới của phụ kiện.
 * @returns {Promise<any>}
 */
export const updateAdminAccessory = async (id, accessoryData) => {
    return (await api.put(`/admin/accessories/${id}`, accessoryData)).data;
};

/**
 * Xóa một phụ kiện.
 * @param {number} id - ID của phụ kiện cần xóa.
 * @returns {Promise<any>}
 */
export const deleteAdminAccessory = async (id) => {
    return (await api.delete(`/admin/accessories/${id}`)).data;
};

/**
 * Xóa một biến thể phụ kiện cụ thể.
 * @param {string} sku - Mã SKU của biến thể cần xóa.
 * @returns {Promise<any>}
 */
export const deleteAdminAccessoryVariant = async (sku) => {
    return (await api.delete(`/admin/accessories/variants/${sku}`)).data;
};

/**
 * Xóa một thuộc tính phụ kiện cụ thể.
 * @param {number} id - ID của thuộc tính cần xóa.
 * @returns {Promise<any>}
 */
export const deleteAdminAccessoryAttribute = async (id) => {
    return (await api.delete(`/admin/accessories/attributes/${id}`)).data;
};























// ==================== Bán Hàng Tại Quầy API ====================

// ===== UNIFIED API (TỐI ƯU NHẤT) =====

/**
 * API thống nhất: Cập nhật trạng thái IMEI (1 hoặc nhiều) với status int
 * @param {Object} data - Dữ liệu gửi lên
 * @param {string} data.imei - IMEI đơn lẻ (nếu cập nhật 1 IMEI)
 * @param {Array} data.imeiList - Danh sách IMEI (nếu cập nhật nhiều IMEI)
 * @param {number} data.status - Trạng thái: 0=bán, 1=còn hàng, 5=tạm giữ
 * @returns {Promise<Object>} Kết quả từ server
 */
export const updateImeiStatus = async (data) => {
  const res = await api.put('/banhangtaiquay/imei/update-status', data);
  return res.data;
};

/**
 * Chuyển IMEI về trạng thái "còn hàng" (status = 1)
 * @param {string|Array} imeiOrList - IMEI đơn lẻ hoặc danh sách IMEI
 * @returns {Promise<Object>} Kết quả từ server
 */
export const setImeiToStock = async (imeiOrList) => {
  const data = Array.isArray(imeiOrList) 
    ? { imeiList: imeiOrList, status: 1 }
    : { imei: imeiOrList, status: 1 };
  return await updateImeiStatus(data);
};

/**
 * Chuyển IMEI về trạng thái "tạm giữ" khi thêm vào giỏ hàng (status = 5)
 * @param {string|Array} imeiOrList - IMEI đơn lẻ hoặc danh sách IMEI
 * @returns {Promise<Object>} Kết quả từ server
 */
export const setImeiToCart = async (imeiOrList) => {
  const data = Array.isArray(imeiOrList) 
    ? { imeiList: imeiOrList, status: 5 }
    : { imei: imeiOrList, status: 5 };
  return await updateImeiStatus(data);
};

/**
 * Chuyển IMEI về trạng thái "đã bán" khi thanh toán (status = 0)
 * @param {string|Array} imeiOrList - IMEI đơn lẻ hoặc danh sách IMEI
 * @returns {Promise<Object>} Kết quả từ server
 */
export const setImeiToSold = async (imeiOrList) => {
  const data = Array.isArray(imeiOrList) 
    ? { imeiList: imeiOrList, status: 0 }
    : { imei: imeiOrList, status: 0 };
  return await updateImeiStatus(data);
};

// ===== KHÁCH HÀNG API =====

/**
 * Tìm kiếm khách hàng theo số điện thoại
 * @param {string} phone - Số điện thoại cần tìm
 * @returns {Promise<Array>} Danh sách khách hàng tìm được
 */
export const searchCustomer = async (phone) => {
  const res = await api.get('/admin/ban-hang-tai-quay/khach-hang/tim-kiem', {
    params: { soDienThoai: phone }
  });
  return res.data;
};

// ===== SẢN PHẨM API =====

/**
 * Tìm kiếm sản phẩm theo SKU
 * @param {string} sku - SKU cần tìm
 * @returns {Promise<Array>} Danh sách sản phẩm tìm được
 */
export const searchProductBySKU = async (sku) => {
  const res = await api.get('/banhangtaiquay/sanpham/search-sku', {
    params: { keyword: sku }
  });
  return res.data;
};

/**
 * ✅ MỚI: Tìm kiếm sản phẩm CHỈ theo SKU (không tìm IMEI)
 * @param {string} sku - SKU cần tìm
 * @returns {Promise<Array>} Danh sách sản phẩm tìm được
 */
export const searchProductBySKUOnly = async (sku) => {
  const res = await api.get('/banhangtaiquay/sanpham/search-sku-only', {
    params: { sku: sku }
  });
  return res.data;
};

/**
 * Tìm kiếm sản phẩm theo IMEI
 * @param {string} imei - IMEI cần tìm
 * @returns {Promise<Array>} Danh sách sản phẩm tìm được
 */
export const searchProductByIMEI = async (imei) => {
  const res = await api.get(`/banhangtaiquay/imei/tim-san-pham/${imei}`);
  return res.data;
};

/**
 * Test kết nối API
 * @returns {Promise<string>} Thông báo trạng thái API
 */
export const testAPI = async () => {
  const res = await api.get('/banhangtaiquay/sanpham/test');
  return res.data;
};

// ===== IMEI API =====

/**
 * Load danh sách IMEI cho sản phẩm chính
 * @param {string} sku - Mã SKU của sản phẩm
 * @returns {Promise<Array>} Danh sách IMEI có sẵn
 */
export const loadIMEIForProduct = async (sku) => {
  const res = await api.get(`/banhangtaiquay/sanpham/${sku}/imei`);
  return res.data;
};

/**
 * Load danh sách IMEI cho phụ kiện
 * @param {string} sku - Mã SKU của phụ kiện
 * @returns {Promise<Array>} Danh sách IMEI có sẵn
 */
export const loadIMEIForAccessory = async (sku) => {
  const res = await api.get(`/banhangtaiquay/imei/lookup-by-sku/${sku}`);
  return res.data;
};

// ==================== VOUCHER BAN HANG TAI QUAY API ====================

/**
 * Lấy danh sách voucher hợp lệ cho bán hàng tại quầy
 * Điều kiện: trangThai = 1, ngày hiện tại trong khoảng ngayBatDau và ngayKetThuc
 * @returns {Promise<Array>} Danh sách voucher hợp lệ
 */
export const fetchVouchersForBanHangTaiQuay = async () => {
  const res = await api.get('/banhangtaiquay/voucher/valid');
  return res.data;
};

/**
 * Lấy danh sách voucher hợp lệ cho bán hàng tại quầy theo tổng tiền đơn hàng
 * Điều kiện: trangThai = 1, ngày hiện tại trong khoảng ngayBatDau và ngayKetThuc, dieuKienGiam <= tongTienDonHang
 * @param {number} tongTienDonHang - Tổng tiền đơn hàng
 * @returns {Promise<Array>} Danh sách voucher hợp lệ
 */
export const fetchVouchersForBanHangTaiQuayByAmount = async (tongTienDonHang) => {
  const res = await api.get('/banhangtaiquay/voucher/valid-by-amount', {
    params: { tongTienDonHang }
  });
  return res.data;
};

/**
 * Kiểm tra voucher có hợp lệ không (theo điều kiện đơn hàng)
 * @param {string} codeVoucher - Mã voucher
 * @param {number} tongTienDonHang - Tổng tiền đơn hàng
 * @returns {Promise<Object>} Thông tin voucher và số tiền giảm
 */
export const validateVoucherForBanHang = async (codeVoucher, tongTienDonHang) => {
  const res = await api.post('/banhangtaiquay/voucher/validate', {
    codeVoucher,
    tongTienDonHang
  });
  return res.data;
};

// ==================== ĐƠN HÀNG BAN HANG TAI QUAY API ====================

/**
 * Lưu đơn hàng với trạng thái = 4 (IMEI status = 5)
 * @param {Object} orderData - Dữ liệu đơn hàng
 * @returns {Promise<Object>} Thông tin đơn hàng đã lưu
 */
export const luuDonHang = async (orderData) => {
  const res = await api.post('/banhangtaiquay/thanh-toan/luu-don', orderData);
  return res.data;
};

/**
 * Thanh toán đơn hàng - Trừ số lượng tồn, cập nhật trạng thái "Đã thanh toán"
 * @param {Object} orderData - Dữ liệu đơn hàng
 * @returns {Promise<Object>} Thông tin đơn hàng đã thanh toán
 */
export const thanhToanDonHang = async (orderData) => {
  const res = await api.post('/banhangtaiquay/thanh-toan/thanh-toan', orderData);
  return res.data;
};

// ==================== ĐƠN HÀNG ĐÃ LƯU API ====================

/**
 * Lấy danh sách đơn hàng đã lưu (trạng thái = 5)
 * @param {number|null} userId - ID của user (null để lấy tất cả)
 * @returns {Promise<Array>} Danh sách đơn hàng đã lưu
 */
export const getDonHangLuu = async (userId = null) => {
  const params = userId ? { userId } : {};
  const res = await api.get('/banhangtaiquay/don-hang-luu', { params });
  return res.data;
};

/**
 * Lấy chi tiết đơn hàng đã lưu theo mã đơn hàng
 * @param {number} maDonHang - Mã đơn hàng
 * @returns {Promise<Object>} Chi tiết đơn hàng đã lưu
 */
export const getDonHangLuuByMaDonHang = async (maDonHang) => {
  const res = await api.get(`/banhangtaiquay/don-hang-luu/${maDonHang}`);
  return res.data;
};

/**
 * Đếm số lượng đơn hàng đã lưu
 * @param {number|null} userId - ID của user (null để đếm tất cả)
 * @returns {Promise<number>} Số lượng đơn hàng
 */
export const countDonHangLuu = async (userId = null) => {
  const params = userId ? { userId } : {};
  const res = await api.get('/banhangtaiquay/don-hang-luu/count', { params });
  return res.data;
};

/**
 * Lấy đơn hàng đã lưu của user hiện tại
 * @param {number} userId - ID của user hiện tại
 * @returns {Promise<Array>} Danh sách đơn hàng của user
 */
export const getMyDonHangLuu = async (userId) => {
  const res = await api.get('/banhangtaiquay/don-hang-luu/my-orders', {
    params: { userId }
  });
  return res.data;
};

/**
 * Xóa đơn hàng đã lưu (chuyển trạng thái 5 → 3 và IMEI về 1)
 * @param {number} maDonHang - Mã đơn hàng
 * @returns {Promise<string>} - Thông báo kết quả
 */
export const xoaDonHangLuu = async (maDonHang) => {
  const res = await api.delete(`/banhangtaiquay/don-hang-luu/${maDonHang}`);
  return res.data;
};

// Dòng cuối cùng của file (trước export default)
// Dòng cuối cùng của file






// ==================== Yêu Thích (Favorite) ====================

/**
 * [USER] Lấy danh sách SẢN PHẨM yêu thích của user đang đăng nhập.
 * API: GET /api/yeu-thich/san-pham
 */
export const fetchFavoriteProducts = async () => {
  // Đường dẫn đúng là "/yeu-thich/san-pham" vì baseURL đã là "/api"
  const res = await api.get("/yeu-thich/san-pham");
  return res.data;
};

/**
 * [USER] Lấy danh sách PHỤ KIỆN yêu thích của user đang đăng nhập.
 * API: GET /api/yeu-thich/phu-kien
 */
export const fetchFavoriteAccessories = async () => {
  const res = await api.get("/yeu-thich/phu-kien");
  return res.data;
};
// ==================== BỔ SUNG CÁC HÀM ADD/REMOVE ====================

/**
 * [USER] Thêm một SẢN PHẨM vào danh sách yêu thích.
 * API: POST /api/yeu-thich/san-pham/{maSanPham}
 * @param {number} maSanPham - ID của sản phẩm cần thêm
 */
export const addFavoriteProduct = async (maSanPham) => {
  const res = await api.post(`/yeu-thich/san-pham/${maSanPham}`);
  return res.data; // Trả về body rỗng (201 Created)
};

/**
 * [USER] Xóa một SẢN PHẨM khỏi danh sách yêu thích.
 * API: DELETE /api/yeu-thich/san-pham/{maSanPham}
 * @param {number} maSanPham - ID của sản phẩm cần xóa
 */
export const removeFavoriteProduct = async (maSanPham) => {
  const res = await api.delete(`/yeu-thich/san-pham/${maSanPham}`);
  return res.data; // Trả về body rỗng (204 No Content)
};

/**
 * [USER] Thêm một PHỤ KIỆN vào danh sách yêu thích.
 * API: POST /api/yeu-thich/phu-kien/{maPhuKien}
 * @param {number} maPhuKien - ID của phụ kiện cần thêm
 */
export const addFavoriteAccessory = async (maPhuKien) => {
  const res = await api.post(`/yeu-thich/phu-kien/${maPhuKien}`);
  return res.data; // Trả về body rỗng (201 Created)
};

/**
 * [USER] Xóa một PHỤ KIỆN khỏi danh sách yêu thích.
 * API: DELETE /api/yeu-thich/phu-kien/{maPhuKien}
 * @param {number} maPhuKien - ID của phụ kiện cần xóa
 */
export const removeFavoriteAccessory = async (maPhuKien) => {
  const res = await api.delete(`/yeu-thich/phu-kien/${maPhuKien}`);
  return res.data; // Trả về body rỗng (204 No Content)
};

// ===================================================================




export default api;


