import { createRouter, createWebHistory } from "vue-router";
import TrangChu from "../components/TrangChu.vue";
import SanPhamChiTiet from "../components/SanPhamChiTiet.vue";
import Login from "../components/Login.vue";
import Users from "../components/Users.vue";
import Me from "../components/Me.vue";

import GioHang from "../components/GioHang.vue";
const routes = [
  {
    path: "/",
    name: "TrangChu",
    component: TrangChu,
  },
  {
    path: "/sanpham/:id",
    name: "SanPhamChiTiet",
    component: SanPhamChiTiet,
  },
  { 
    path: '/login', 
    name: 'Login', 
    component: Login 
  },

  { 
    path: '/user', 
    name: 'Users', 
    component: Users
  },
  {
    path: "/me",
    component: Me,
    beforeEnter: (to, from, next) => {
      const token = localStorage.getItem("token");
      if (!token) {
        if (confirm("Bạn cần đăng nhập để xem thông tin tài khoản. Bạn có muốn đăng nhập ngay không?")) {
          window.location.href = "/login"; // chuyển sang login
        } else {
          alert("Bạn không thể truy cập trang này nếu không đăng nhập."); 
          next(false); // hủy điều hướng, ở lại trang cũ
        }
      } else {
        next(); // có token thì cho vào
      }
    },
  },

  
  { 
    path: '/giohang', 
    name: 'GioHang', 
    component: GioHang
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});



export default router;
