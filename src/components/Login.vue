<template>
  <div class="container d-flex justify-content-center align-items-center vh-100">
    <div class="card shadow p-4" style="width: 400px;">
      <h3 class="text-center mb-3">Đăng nhập</h3>
      <div class="mb-3">
        <label class="form-label">Username</label>
        <input v-model="form.username" type="text" class="form-control" placeholder="Nhập username" />
      </div>
      <div class="mb-3">
        <label class="form-label">Password</label>
        <input v-model="form.passwords" type="password" class="form-control" placeholder="Nhập mật khẩu" />
      </div>
      <button class="btn btn-primary w-100" @click="login">Đăng nhập</button>
      <p v-if="error" class="text-danger mt-2">{{ error }}</p>
    </div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  name: "Login",
  data() {
    return {
      form: {
        username: "",
        passwords: ""
      },
      error: null
    };
  },
  methods: {
    async login() {
      try {
        console.log("📤 Gửi request login với data:", this.form);

        const res = await axios.post("http://localhost:8081/api/auth/login", this.form);

        console.log("✅ Login thành công, response:", res.data);

        // Lưu token & role vào localStorage
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("role", res.data.role);
        localStorage.setItem("username", res.data.username);

        console.log("💾 Đã lưu vào localStorage:");
        console.log("token:", localStorage.getItem("token"));
        console.log("role:", localStorage.getItem("role"));
        console.log("username:", localStorage.getItem("username"));

        // Chuyển hướng sang TrangChu
        this.$router.push("/");
      } catch (err) {
        console.error("❌ Lỗi login:", err);
        this.error = "Sai username hoặc password!";
      }
    }
  }
};
</script>
