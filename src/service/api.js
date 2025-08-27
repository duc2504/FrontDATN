// src/service/api.js
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8081/api",
  headers: {
    "Content-Type": "application/json",
  },
});


// Hàm decode JWT đơn giản (không cần jwt-decode lib)
function decodeJwt(token) {
  try {
    const base64Url = token.split(".")[1]; // payload
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(window.atob(base64));
  } catch (e) {
    return null;
  }
}

// Gắn token tự động nếu có và còn hạn
api.interceptors.request.use(
  (config) => {
    let token = localStorage.getItem("token");

    if (token && token.trim() !== "" && token !== "null" && token !== "undefined") {
      const decoded = decodeJwt(token);
      const now = Date.now() / 1000;

      // Nếu token lỗi hoặc hết hạn → xoá và coi như chưa login
      if (!decoded || decoded.exp < now) {
        localStorage.removeItem("token");
        token = null;
      }
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      delete config.headers.Authorization;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Gắn token tự động nếu có
// api.interceptors.request.use(
//   (config) => {
//     const token = localStorage.getItem("token");
//     if (token && token.trim() !== "") {
//       config.headers.Authorization = `Bearer ${token}`;
//     }
//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// ======= Auth =======
export const logoutApi = async () => {
  return await api.post("/auth/logout");
};

// ======= Products =======
export const fetchProducts = async () => {
  const res = await api.get("/"); 
  return res.data;
};

export const SanPham = () => api.get("/sanpham"); // public cũng gọi chung api

export const SanPhamChiTiet = (id) => api.get(`/sanpham/${id}`); // nếu có token thì kèm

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


// =========gio hang==============
export const fetchCart = async () => {
  const res = await api.get("/cart");
  return res.data; // trả về GioHangDTO
};

export const updateCartQuantity = (updates) => {
  return api.put("/cart/update", updates); // nhận mảng [{chiTietId, soLuong}]
};

// Xóa chi tiết giỏ hàng theo id
export const deleteCartItem = (chiTietId) => {
  return api.delete(`/cart/${chiTietId}`);
};
// Thêm sản phẩm vào giỏ hàng
export const addToCart = (bienTheDTO) => {
  return api.post("/cart/add", bienTheDTO); // nhận BienTheDTO { maSKU, gia, soLuong, thuocTinh, ... }
};


export default api;
