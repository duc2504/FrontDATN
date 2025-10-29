<template>
    <header class="bytetech-header">
        <div class="top-bar">
            <div class="container-fluid px-4">
                <div class="d-flex justify-content-between align-items-center py-1">
                    <div v-if="showOrderSuccessToast" class="order-toast">
                        <div class="toast-glow"></div>
                        <div class="toast-icon">
                            <i class="bi bi-check-circle-fill"></i>
                        </div>
                        <div class="toast-content">
                            <h4>Đặt hàng thành công!</h4>
                            <p>Mã đơn hàng: <strong>{{ successfulOrderCode }}</strong></p>
                        </div>
                        <div class="timer-bar"></div>
                    </div>

                    <div class="d-flex align-items-center gap-3 flex-wrap top-links">
                        <a v-if="showSellerChannel()" href="#" class="top-link" @click.prevent="$router.push('/admin')">
                            <i class="bi bi-shop me-1"></i>
                            <span>Kênh Người Bán</span>
                        </a>
                        <a href="#" class="top-link">
                            <i class="bi bi-phone me-1"></i>
                            <span>Tải ứng dụng</span>
                        </a>
                        <div class="social-connect">
                            <span class="me-2">Kết nối:</span>
                            <a href="#" class="social-icon"><i class="bi bi-facebook"></i></a>
                            <a href="#" class="social-icon"><i class="bi bi-instagram"></i></a>
                            <a href="#" class="social-icon"><i class="bi bi-tiktok"></i></a>
                            <a href="#" class="social-icon"><i class="bi bi-youtube"></i></a>
                        </div>
                    </div>

                    <div class="d-flex align-items-center gap-3">
                        <a href="#" class="top-link">
                            <i class="bi bi-bell me-1"></i>
                            <span>Thông báo</span>
                        </a>
                        <a href="#" class="top-link">
                            <i class="bi bi-headset me-1"></i>
                            <span>Hỗ trợ</span>
                        </a>
                        <div class="language-selector">
                            <i class="bi bi-globe2 me-1"></i>
                            <span>Tiếng Việt</span>
                        </div>

                        <div class="user-section" v-if="tenHienThi" ref="userDropdown">
                            <a href="#" class="user-trigger" @click.prevent="toggleUserDropdown">
                                <img :src="avatarUrl" alt="Avatar" class="user-avatar" />
                                <span class="user-name">{{ tenHienThi }}</span>
                                <i class="bi ms-1" :class="isDropdownOpen ? 'bi-chevron-up' : 'bi-chevron-down'"></i>
                            </a>

                            <div v-if="isDropdownOpen" class="user-dropdown">
                                <div class="dropdown-header">
                                    <img :src="avatarUrl" alt="Avatar" class="dropdown-avatar" />
                                    <div>
                                        <div class="dropdown-name">{{ tenHienThi }}</div>
                                        <div class="dropdown-email">user@bytetech.vn</div>
                                    </div>
                                </div>
                                <nav class="dropdown-menu-links">
                                    <router-link :to="{ path: '/donhang', query: { tab: 'ThongTinTaiKhoan' } }"
                                        class="dropdown-item">
                                        <i class="bi bi-person-circle"></i>
                                        <span>Thông tin cá nhân</span>
                                    </router-link>
                                    <router-link to="/donhang" class="dropdown-item">
                                        <i class="bi bi-bag-check"></i>
                                        <span>Đơn mua</span>
                                    </router-link>
                                    <router-link :to="{ path: '/donhang', query: { tab: 'VoucherCuaToi' } }"
                                        class="dropdown-item">
                                        <i class="bi bi-person-circle"></i>
                                        <span>Voucher của bạn</span>
                                    </router-link>

                                    <template v-if="role === 'admin'">
                                        <div class="dropdown-divider"></div>
                                        <router-link to="/duyet-don" class="dropdown-item admin-item">
                                            <i class="bi bi-shield-check"></i>
                                            <span>Trang quản trị</span>
                                        </router-link>
                                    </template>

                                    <div class="dropdown-divider"></div>
                                    <a class="dropdown-item logout-item" href="#" @click="handleAuth">
                                        <i class="bi bi-box-arrow-right"></i>
                                        <span>Đăng xuất</span>
                                    </a>
                                </nav>
                            </div>
                        </div>

                        <div v-else class="auth-buttons">
                            <router-link to="/dang-ky" class="btn-auth btn-register">Đăng ký</router-link>
                            <router-link to="/login" class="btn-auth btn-login">Đăng nhập</router-link>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="main-header">
            <div class="container-fluid px-4">
                <div class="d-flex justify-content-between align-items-center py-1">
                    <a href="/" class="brand-logo">
                        <div class="logo-icon">
                            <i class="bi bi-cpu"></i>
                        </div>
                        <div class="brand-text">
                            <span class="brand-name">ByteTech</span>
                            <span class="brand-tagline">Premium Tech Store</span>
                        </div>
                    </a>

                    <form @submit.prevent="goToSearch" class="search-container">
                        <div class="search-wrapper">
                            <i class="bi bi-search search-icon"></i>
                            <input type="text" v-model="searchQuery" class="search-input"
                                placeholder="Tìm kiếm sản phẩm công nghệ cao cấp..." />
                            <button class="search-btn" type="submit">
                                <span>Tìm kiếm</span>
                                <i class="bi bi-arrow-right ms-1"></i>
                            </button>
                        </div>
                    </form>

                    <div class="header-actions">
                        <router-link to="/yeuThichSanPham" class="action-btn wishlist-btn">
                            <div class="btn-background"></div>
                            <div class="btn-shine"></div>
                            <div class="action-content">
                                <div class="action-icon">
                                    <i class="bi bi-heart-fill"></i>
                                </div>
                                <span class="action-text">Yêu thích</span>
                            </div>
                        </router-link>

                        <router-link to="/giohang" class="action-btn cart-btn">
                            <div class="btn-background"></div>
                            <div class="btn-shine"></div>
                            <div class="action-content">
                                <div class="action-icon">
                                    <i class="bi bi-cart3"></i>
                                    <span v-if="cartItemCount > 0" class="item-badge">{{ cartItemCount }}</span>
                                </div>
                                <span class="action-text">Giỏ hàng</span>
                            </div>
                        </router-link>

                        <a href="#" class="action-btn settings-btn">
                            <div class="btn-background"></div>
                            <div class="btn-shine"></div>
                            <div class="action-content">
                                <div class="action-icon">
                                    <i class="bi bi-sliders"></i>
                                </div>
                                <span class="action-text">Cài đặt</span>
                            </div>
                        </a>
                    </div>
                </div>
            </div>
        </div>

        <div class="nav-bar">
            <div class="container-fluid px-4">
                <nav class="main-nav">
                    <router-link to="/" class="nav-item">
                        <i class="bi bi-house-door"></i>
                        <span>Trang chủ</span>
                    </router-link>
                    <router-link to="/voucher" class="nav-item">
                        <i class="bi bi-percent"></i>
                        <span>Voucher</span>
                        <span class="nav-badge">HOT</span>
                    </router-link>
                    <div class="nav-item category-nav-item" ref="categoryMenu" @click="toggleCategoryMenu">
                        <i class="bi bi-grid"></i>
                        <span>Danh mục</span>
                        <i class="bi ms-1" :class="open ? 'bi-chevron-up' : 'bi-chevron-down'"></i>

                        <div v-if="open" class="category-dropdown" @click.stop>
                            <div class="category-dropdown-header">
                                <h3>Danh mục sản phẩm</h3>
                                <p>Khám phá các sản phẩm công nghệ hàng đầu</p>
                            </div>
                            <div class="category-grid">
                                <div v-for="dm in danhMuc" :key="dm.id" class="category-item">
                                    <router-link :to="getDanhMucRoute(dm.id)" class="category-link"
                                        @click.native="open = false">
                                        <div class="category-icon-wrapper">
                                            <i :class="getCategoryIcon(dm.id)"></i>
                                        </div>
                                        <span class="category-text">{{ dm.ten }}</span>
                                        <i class="bi bi-arrow-right-short category-arrow"></i>
                                    </router-link>
                                </div>
                            </div>
                        </div>
                    </div>
                    <router-link to="/donhang" class="nav-item">
                        <i class="bi bi-box-seam"></i>
                        <span>Đơn hàng</span>
                    </router-link>
                    <router-link to="/duyet-don" class="nav-item">
                        <i class="bi bi-clipboard-check"></i>
                        <span>Duyệt đơn</span>
                    </router-link>
                    <router-link to="/chat" class="nav-item">
                        <i class="bi bi-chat-dots"></i>
                        <span>Hỗ trợ</span>
                    </router-link>
                </nav>
            </div>
        </div>
    </header>
</template>

<script>
import { SanPham, logoutApi, fetchCart, validateToken } from "../service/api";

export default {
    name: "ByteTechHeader",
    data() {
        return {
            products: [],
            token: localStorage.getItem("token"),
            cart: null,
            showOrderSuccessToast: false,
            successfulOrderCode: '',
            searchQuery: "",
            open: false,
            isDropdownOpen: false,
            role: localStorage.getItem("role"),
            avatarUrl: '/images/avatar/default.png',
            danhMuc: [
                { id: 1, ten: "Điện thoại" },
                { id: 2, ten: "Tablet" },
                { id: 3, ten: "Laptop" },
                { id: 4, ten: "Tai nghe" },
                { id: 5, ten: "Mic thu âm" },
                { id: 6, ten: "Máy in" },
                { id: 7, ten: "Đồng hồ thông minh" },
                { id: 8, ten: "Chuột" },
                { id: 9, ten: "Bàn phím" },
                { id: 10, ten: "Đồ gia dụng" },
                { id: 11, ten: "Củ sạc, Dây sạc" },
                { id: 12, ten: "Sạc dự phòng" },
                { id: 13, ten: "Ốp lưng & Bao da" },
                { id: 14, ten: "Dán màn hình" },
                { id: 15, ten: "Phụ kiện Laptop" },
                { id: 16, ten: "Phụ kiện Apple" },
                { id: 17, ten: "Phụ kiện Âm thanh" },
                { id: 18, ten: "Thiết bị mạng" },
                { id: 19, ten: "Phụ kiện Gaming" },
                { id: 20, ten: "Camera & Phụ kiện" }
            ]
        };
    },

    computed: {
        tenHienThi() {
            const token = validateToken();
            if (token) {
                const tenHienThi = localStorage.getItem("tenHienThi");
                return tenHienThi && tenHienThi.trim() !== "" ? tenHienThi : null;
            }
            return null;
        },
        cartItemCount() {
            if (!this.cart || !this.cart.chiTietList) return 0;
            return this.cart.chiTietList.length;
        }
    },

    async mounted() {
        try {
            this.cart = await fetchCart();
        } catch (e) {
            console.error(e);
        }

        const query = this.$route.query;
        if (query.order_success === 'true' && query.order_code) {
            this.successfulOrderCode = query.order_code;
            this.showOrderSuccessToast = true;
            setTimeout(() => {
                this.showOrderSuccessToast = false;
            }, 5000);
            this.$router.replace({ query: null });
        }

        document.addEventListener('click', this.handleClickOutside);
    },

    beforeDestroy() {
        document.removeEventListener('click', this.handleClickOutside);
    },

    methods: {
        showSellerChannel() {
            const role = localStorage.getItem('role');
            return role === 'ROLE_ADMIN' || role === 'ROLE_STAFF';
        },

        handleClickOutside(event) {
            if (this.isDropdownOpen && this.$refs.userDropdown && !this.$refs.userDropdown.contains(event.target)) {
                this.isDropdownOpen = false;
            }
            if (this.open && this.$refs.categoryMenu && !this.$refs.categoryMenu.contains(event.target)) {
                this.open = false;
            }
        },

        toggleUserDropdown() {
            this.isDropdownOpen = !this.isDropdownOpen;
            if (this.isDropdownOpen) {
                this.open = false;
            }
        },

        toggleCategoryMenu() {
            this.open = !this.open;
            if (this.open) {
                this.isDropdownOpen = false;
            }
        },

        goToSearch() {
            if (this.searchQuery.trim() !== "") {
                this.$router.push({
                    name: "SearchSanPham",
                    query: { tenSanPham: this.searchQuery }
                });
            }
        },

//         goToSearch() {
//             if (this.searchQuery.trim() !== "") {
//                 this.$router.push({
//                     name: "SearchSanPham",
//                     query: { ten: this.searchQuery } // <--- ĐÃ SỬA
//                 });
//             }
//         },


        getDanhMucRoute(id) {
            if (id >= 11) {
                const phuKienId = id - 10;
                return { name: 'DanhMucPK', params: { id: phuKienId } };
            }
            return `/danh-muc/${id}`;
        },

        getCategoryIcon(id) {
            const icons = {
                1: 'bi bi-phone', 2: 'bi bi-tablet', 3: 'bi bi-laptop',
                4: 'bi bi-headphones', 5: 'bi bi-mic', 6: 'bi bi-printer',
                7: 'bi bi-smartwatch', 8: 'bi bi-mouse', 9: 'bi bi-keyboard',
                10: 'bi bi-house-door', 11: 'bi bi-plug', 12: 'bi bi-battery-charging',
                13: 'bi bi-phone-fill', 14: 'bi bi-display', 15: 'bi bi-laptop',
                16: 'bi bi-apple', 17: 'bi bi-headset', 18: 'bi bi-router',
                19: 'bi bi-controller', 20: 'bi bi-camera-video'
            };
            return icons[id] || 'bi bi-circle';
        },

        async handleAuth() {
            if (!this.token) {
                this.$router.push("/login");
                return;
            }

            try {
                await logoutApi();
            } catch (err) {
                console.error("Lỗi logout:", err);
            } finally {
                localStorage.removeItem("token");
                localStorage.removeItem("role");
                localStorage.removeItem("username");
                localStorage.removeItem("tenHienThi");
                this.token = null;
                this.$router.push("/login");
            }
        }
    }
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

.bytetech-header {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
    position: sticky;
    top: 0;
    z-index: 1000;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
}

/* ===== TOP BAR ===== */
.top-bar {
    background: rgba(255, 255, 255, 0.08);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid rgba(255, 255, 255, 0.12);
    font-size: 0.8rem;
    position: relative;
    z-index: 1001;
}

.top-link {
    color: rgba(255, 255, 255, 0.9);
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    padding: 4px 10px;
    border-radius: 8px;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    font-weight: 500;
}

.top-link:hover {
    background: rgba(255, 255, 255, 0.16);
    color: #fff;
    transform: translateY(-1px);
}

.social-connect {
    display: flex;
    align-items: center;
    color: rgba(255, 255, 255, 0.9);
    font-size: 0.8rem;
}

.social-icon {
    color: rgba(255, 255, 255, 0.9);
    width: 28px;
    height: 28px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    margin: 0 3px;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    font-size: 0.95rem;
}

.social-icon:hover {
    background: rgba(255, 255, 255, 0.2);
    color: #fff;
    transform: scale(1.12) rotate(5deg);
}

.language-selector {
    color: rgba(255, 255, 255, 0.9);
    padding: 4px 10px;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    font-size: 0.8rem;
}

.language-selector:hover {
    background: rgba(255, 255, 255, 0.16);
}

/* ===== USER SECTION ===== */
.user-section {
    position: relative;
}

.user-trigger {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 12px;
    background: rgba(255, 255, 255, 0.14);
    border-radius: 50px;
    color: #fff;
    text-decoration: none;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    border: 1px solid rgba(255, 255, 255, 0.24);
}

.user-trigger:hover {
    background: rgba(255, 255, 255, 0.22);
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

.user-avatar {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid rgba(255, 255, 255, 0.6);
}

.user-name {
    font-weight: 600;
    max-width: 100px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 0.85rem;
}

.user-dropdown {
    position: absolute;
    top: calc(100% + 12px);
    right: 0;
    width: 290px;
    background: #fff;
    border-radius: 16px;
    box-shadow: 0 12px 48px rgba(0, 0, 0, 0.22);
    overflow: hidden;
    animation: dropdownSlide 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    z-index: 1010;
}

@keyframes dropdownSlide {
    from {
        opacity: 0;
        transform: translateY(-12px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.dropdown-header {
    padding: 18px;
    background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
    color: #fff;
    display: flex;
    align-items: center;
    gap: 14px;
}

.dropdown-avatar {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    border: 3px solid rgba(255, 255, 255, 0.6);
}

.dropdown-name {
    font-weight: 700;
    font-size: 1.05rem;
}

.dropdown-email {
    font-size: 0.8rem;
    opacity: 0.92;
}

.dropdown-menu-links {
    padding: 10px;
}

.dropdown-divider {
    height: 1px;
    background: #f3f4f6;
    margin: 8px 0;
}

.dropdown-item {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 12px 14px;
    color: #374151;
    text-decoration: none;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    font-weight: 500;
    font-size: 0.9rem;
    border-radius: 10px;
}

.dropdown-item i {
    font-size: 1.3rem;
    width: 24px;
    color: #9ca3af;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.dropdown-item:hover {
    background: #fef2f2;
    color: #DC2626;
    transform: translateX(3px);
}

.dropdown-item:hover i {
    color: #EF4444;
}

.admin-item:hover {
    background: #fef3c7;
    color: #d97706;
}

.admin-item:hover i {
    color: #d97706;
}

.logout-item:hover {
    background: #fee2e2;
    color: #dc2626;
}

.logout-item:hover i {
    color: #dc2626;
}

/* Auth Buttons */
.auth-buttons {
    display: flex;
    gap: 10px;
}

.btn-auth {
    padding: 6px 18px;
    border-radius: 50px;
    font-weight: 600;
    text-decoration: none;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    font-size: 0.8rem;
}

.btn-register {
    color: #fff;
    border: 2px solid rgba(255, 255, 255, 0.5);
}

.btn-register:hover {
    background: rgba(255, 255, 255, 0.16);
    border-color: #fff;
    transform: translateY(-1px);
}

.btn-login {
    background: #fff;
    color: #EF4444;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.btn-login:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
}

/* ===== MAIN HEADER ===== */
.main-header {
    background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
    padding: 6px 0;
    position: relative;
    z-index: 999;
}

.brand-logo {
    display: flex;
    align-items: center;
    gap: 14px;
    text-decoration: none;
    color: #fff;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.brand-logo:hover {
    transform: scale(1.06);
}

.logo-icon {
    width: 42px;
    height: 42px;
    background: rgba(255, 255, 255, 0.16);
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    border: 2px solid rgba(255, 255, 255, 0.32);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.brand-logo:hover .logo-icon {
    transform: rotate(-5deg);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.18);
}

.brand-text {
    display: flex;
    flex-direction: column;
}

.brand-name {
    font-size: 1.4rem;
    font-weight: 800;
    letter-spacing: -0.5px;
    line-height: 1.2;
}

.brand-tagline {
    font-size: 0.68rem;
    opacity: 0.92;
    letter-spacing: 0.6px;
    text-transform: uppercase;
    font-weight: 600;
}

/* ===== SEARCH BAR ===== */
.search-container {
    flex: 1;
    max-width: 620px;
    margin: 0 36px;
}

.search-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    background: #fff;
    border-radius: 50px;
    overflow: hidden;
    box-shadow: 0 6px 24px rgba(0, 0, 0, 0.12);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.search-wrapper:focus-within {
    box-shadow: 0 10px 36px rgba(0, 0, 0, 0.18);
    transform: translateY(-2px);
}

.search-icon {
    position: absolute;
    left: 20px;
    font-size: 1.1rem;
    color: #9ca3af;
    z-index: 1;
    transition: all 0.3s ease;
}

.search-wrapper:focus-within .search-icon {
    color: #EF4444;
}

.search-input {
    flex: 1;
    border: none;
    outline: none;
    padding: 12px 20px 12px 50px;
    font-size: 0.88rem;
    color: #1f2937;
    font-weight: 500;
}

.search-input::placeholder {
    color: #9ca3af;
}

.search-btn {
    background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
    color: #fff;
    border: none;
    padding: 12px 24px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    display: flex;
    align-items: center;
    font-size: 0.88rem;
}

.search-btn:hover {
    background: linear-gradient(135deg, #DC2626 0%, #B91C1C 100%);
    transform: scale(1.02);
}

/* ===== PREMIUM ACTION BUTTONS ===== */
.header-actions {
    display: flex;
    gap: 8px;
    align-items: center;
}

.action-btn {
    position: relative;
    min-width: 65px;
    height: 58px;
    background: rgba(255, 255, 255, 0.95);
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    text-decoration: none;
    overflow: hidden;
    transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
    box-shadow: 0 3px 15px rgba(0, 0, 0, 0.08);
    border: 2px solid rgba(255, 255, 255, 0.5);
}

.action-btn::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg,
            rgba(255, 255, 255, 0.5) 0%,
            rgba(255, 255, 255, 0.1) 50%,
            rgba(255, 255, 255, 0.5) 100%);
    opacity: 0;
    transition: opacity 0.3s ease;
}

.action-btn:hover::before {
    opacity: 1;
}

.btn-background {
    position: absolute;
    inset: 0;
    opacity: 0;
    transition: opacity 0.4s ease;
    z-index: 1;
}

.btn-shine {
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: linear-gradient(45deg,
            transparent 30%,
            rgba(255, 255, 255, 0.3) 50%,
            transparent 70%);
    transform: translateX(-100%) translateY(-100%) rotate(45deg);
    transition: transform 0.6s ease;
    z-index: 2;
}

.action-btn:hover .btn-shine {
    transform: translateX(100%) translateY(100%) rotate(45deg);
}

.action-content {
    position: relative;
    z-index: 3;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
}

.action-icon {
    position: relative;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.action-icon i {
    font-size: 1.2rem;
    transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.action-text {
    font-size: 0.65rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.3px;
    transition: all 0.3s ease;
}

/* Wishlist Button */
.wishlist-btn {
    color: #ec4899;
}

.wishlist-btn .btn-background {
    background: linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%);
}

.wishlist-btn:hover {
    transform: translateY(-4px) scale(1.03);
    box-shadow: 0 10px 30px rgba(236, 72, 153, 0.35);
    border-color: #ec4899;
}

.wishlist-btn:hover .btn-background {
    opacity: 1;
}

.wishlist-btn:hover .action-icon {
    transform: scale(1.12);
}

.wishlist-btn:hover .action-icon i {
    color: #ec4899;
    animation: heartPulse 0.6s ease infinite;
}

@keyframes heartPulse {
    0%, 100% {
        transform: scale(1);
    }
    50% {
        transform: scale(1.2);
    }
}

.wishlist-btn:hover .action-text {
    color: #ec4899;
    transform: translateY(-1px);
}

/* Cart Button */
.cart-btn {
    color: #f97316;
}

.cart-btn .btn-background {
    background: linear-gradient(135deg, #ffedd5 0%, #fed7aa 100%);
}

.cart-btn:hover {
    transform: translateY(-4px) scale(1.03);
    box-shadow: 0 10px 30px rgba(249, 115, 22, 0.35);
    border-color: #f97316;
}

.cart-btn:hover .btn-background {
    opacity: 1;
}

.cart-btn:hover .action-icon {
    transform: scale(1.12);
}

.cart-btn:hover .action-icon i {
    color: #f97316;
    animation: cartBounce 0.6s ease;
}

@keyframes cartBounce {
    0%, 100% {
        transform: translateY(0);
    }
    25% {
        transform: translateY(-5px);
    }
    50% {
        transform: translateY(0);
    }
    75% {
        transform: translateY(-3px);
    }
}

.cart-btn:hover .action-text {
    color: #f97316;
    transform: translateY(-1px);
}

.item-badge {
    position: absolute;
    top: -4px;
    right: -4px;
    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
    color: #fff;
    min-width: 18px;
    height: 18px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.6rem;
    font-weight: 800;
    box-shadow: 0 2px 10px rgba(239, 68, 68, 0.5);
    border: 2px solid #fff;
    animation: badgePulse 2s ease-in-out infinite;
}

@keyframes badgePulse {
    0%, 100% {
        transform: scale(1);
    }
    50% {
        transform: scale(1.15);
    }
}

/* Settings Button */
.settings-btn {
    color: #3b82f6;
}

.settings-btn .btn-background {
    background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
}

.settings-btn:hover {
    transform: translateY(-4px) scale(1.03);
    box-shadow: 0 10px 30px rgba(59, 130, 246, 0.35);
    border-color: #3b82f6;
}

.settings-btn:hover .btn-background {
    opacity: 1;
}

.settings-btn:hover .action-icon {
    transform: scale(1.12);
}

.settings-btn:hover .action-icon i {
    color: #3b82f6;
    animation: settingsRotate 0.8s ease;
}

@keyframes settingsRotate {
    0% {
        transform: rotate(0deg);
    }
    100% {
        transform: rotate(180deg);
    }
}

.settings-btn:hover .action-text {
    color: #3b82f6;
    transform: translateY(-1px);
}

/* Active State */
.action-btn.router-link-active {
    transform: translateY(-3px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

.wishlist-btn.router-link-active {
    border-color: #ec4899;
    box-shadow: 0 6px 20px rgba(236, 72, 153, 0.3);
}

.wishlist-btn.router-link-active .btn-background {
    opacity: 1;
}

.wishlist-btn.router-link-active .action-icon i {
    color: #ec4899;
}

.wishlist-btn.router-link-active .action-text {
    color: #ec4899;
}

.cart-btn.router-link-active {
    border-color: #f97316;
    box-shadow: 0 6px 20px rgba(249, 115, 22, 0.3);
}

.cart-btn.router-link-active .btn-background {
    opacity: 1;
}

.cart-btn.router-link-active .action-icon i {
    color: #f97316;
}

.cart-btn.router-link-active .action-text {
    color: #f97316;
}

.settings-btn.router-link-active {
    border-color: #3b82f6;
    box-shadow: 0 6px 20px rgba(59, 130, 246, 0.3);
}

.settings-btn.router-link-active .btn-background {
    opacity: 1;
}

.settings-btn.router-link-active .action-icon i {
    color: #3b82f6;
}

.settings-btn.router-link-active .action-text {
    color: #3b82f6;
}

/* ===== NAVIGATION BAR ===== */
.nav-bar {
    background: rgba(255, 255, 255, 0.96);
    backdrop-filter: blur(12px);
    border-top: 1px solid rgba(0, 0, 0, 0.06);
    position: relative;
    z-index: 998;
}

.main-nav {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 0;
}

.nav-item {
    position: relative;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 16px;
    color: #374151;
    text-decoration: none;
    border-radius: 10px;
    font-weight: 600;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    font-size: 0.88rem;
    cursor: pointer;
}

.nav-item i {
    font-size: 1.05rem;
}

.nav-item:hover {
    background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
    color: #fff;
    transform: translateY(-2px);
    box-shadow: 0 5px 16px rgba(239, 68, 68, 0.35);
}

.nav-item.router-link-active {
    background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
    color: #fff;
    box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
}

.nav-badge {
    background: #ef4444;
    color: #fff;
    padding: 3px 7px;
    border-radius: 10px;
    font-size: 0.68rem;
    font-weight: 800;
    margin-left: 4px;
    animation: pulse 2s infinite;
}

@keyframes pulse {
    0%, 100% {
        transform: scale(1);
    }
    50% {
        transform: scale(1.08);
    }
}

/* ===== CATEGORY DROPDOWN ===== */
.category-nav-item {
    position: relative;
}

.category-dropdown {
    position: absolute;
    top: calc(100% + 8px);
    left: 0;
    background: #fff;
    border-radius: 16px;
    box-shadow: 0 12px 48px rgba(0, 0, 0, 0.22);
    padding: 20px;
    width: 900px;
    max-height: 600px;
    overflow-y: auto;
    z-index: 1000;
    animation: categoryDropdownSlide 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    border: 1px solid rgba(0, 0, 0, 0.06);
}

@keyframes categoryDropdownSlide {
    from {
        opacity: 0;
        transform: translateY(-12px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.category-dropdown::-webkit-scrollbar {
    width: 8px;
}

.category-dropdown::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 10px;
}

.category-dropdown::-webkit-scrollbar-thumb {
    background: #EF4444;
    border-radius: 10px;
}

.category-dropdown::-webkit-scrollbar-thumb:hover {
    background: #DC2626;
}

.category-dropdown-header {
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 2px solid #f3f4f6;
}

.category-dropdown-header h3 {
    font-size: 1.1rem;
    font-weight: 800;
    color: #1f2937;
    margin: 0 0 4px 0;
    background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.category-dropdown-header p {
    font-size: 0.8rem;
    color: #6b7280;
    margin: 0;
    font-weight: 500;
}

.category-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
}

.category-link {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    color: #374151;
    text-decoration: none;
    border-radius: 10px;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    font-weight: 600;
    font-size: 0.82rem;
    cursor: pointer;
    border: 1.5px solid transparent;
    background: #fafafa;
    position: relative;
    overflow: hidden;
}

.category-link::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, rgba(239, 68, 68, 0.08) 0%, rgba(220, 38, 38, 0.08) 100%);
    opacity: 0;
    transition: opacity 0.25s ease;
}

.category-link:hover::before {
    opacity: 1;
}

.category-icon-wrapper {
    width: 34px;
    height: 34px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
    border-radius: 8px;
    flex-shrink: 0;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.category-icon-wrapper i {
    font-size: 1.1rem;
    color: #EF4444;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.category-text {
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: 1.3;
    position: relative;
    z-index: 1;
}

.category-arrow {
    font-size: 1.3rem;
    color: #d1d5db;
    opacity: 0;
    transform: translateX(-6px);
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    flex-shrink: 0;
}

.category-link:hover {
    border-color: rgba(239, 68, 68, 0.3);
    transform: translateX(4px);
    box-shadow: 0 4px 12px rgba(239, 68, 68, 0.15);
}

.category-link:hover .category-icon-wrapper {
    background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
    transform: rotate(-5deg) scale(1.08);
}

.category-link:hover .category-icon-wrapper i {
    color: #fff;
}

.category-link:hover .category-text {
    color: #EF4444;
}

.category-link:hover .category-arrow {
    opacity: 1;
    transform: translateX(0);
    color: #EF4444;
}

/* ===== ORDER SUCCESS TOAST ===== */
.order-toast {
    position: fixed;
    top: 90px;
    right: 28px;
    z-index: 10000;
    background: #fff;
    border-radius: 16px;
    box-shadow: 0 12px 48px rgba(0, 0, 0, 0.24);
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 18px 22px;
    max-width: 400px;
    overflow: hidden;
    animation: toastSlide 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
    border: 1px solid rgba(16, 185, 129, 0.2);
}

@keyframes toastSlide {
    from {
        transform: translateX(400px);
        opacity: 0;
    }
    to {
        transform: translateX(0);
        opacity: 1;
    }
}

.toast-glow {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, rgba(239, 68, 68, 0.06) 0%, rgba(220, 38, 38, 0.06) 100%);
    pointer-events: none;
}

.toast-icon {
    font-size: 2.8rem;
    color: #10b981;
    display: flex;
    align-items: center;
    justify-content: center;
    animation: iconPop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) 0.3s;
}

@keyframes iconPop {
    0% {
        transform: scale(0);
        opacity: 0;
    }
    50% {
        transform: scale(1.2);
    }
    100% {
        transform: scale(1);
        opacity: 1;
    }
}

.toast-content {
    flex: 1;
}

.toast-content h4 {
    margin: 0 0 4px 0;
    font-size: 1rem;
    font-weight: 800;
    color: #1f2937;
}

.toast-content p {
    margin: 0;
    font-size: 0.85rem;
    color: #6b7280;
    font-weight: 500;
}

.toast-content strong {
    color: #EF4444;
    font-weight: 800;
}

.timer-bar {
    position: absolute;
    bottom: 0;
    left: 0;
    height: 4px;
    width: 100%;
    background: linear-gradient(90deg, #EF4444 0%, #DC2626 100%);
    animation: timerProgress 5s linear forwards;
    border-radius: 0 0 16px 16px;
}

@keyframes timerProgress {
    from {
        width: 100%;
    }
    to {
        width: 0%;
    }
}

/* ===== RESPONSIVE ===== */
@media (max-width: 1200px) {
    .search-container {
        max-width: 480px;
        margin: 0 24px;
    }

    .category-dropdown {
        width: 750px;
    }

    .category-grid {
        grid-template-columns: repeat(3, 1fr);
    }
}

@media (max-width: 992px) {
    .top-bar {
        display: none;
    }

    .brand-name {
        font-size: 1.3rem;
    }

    .main-nav {
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
    }

    .main-nav::-webkit-scrollbar {
        display: none;
    }

    .nav-item {
        white-space: nowrap;
    }

    .category-dropdown {
        width: 600px;
    }

    .category-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

@media (max-width: 768px) {
    .brand-tagline {
        display: none;
    }

    .logo-icon {
        width: 38px;
        height: 38px;
        font-size: 1.4rem;
    }

    .search-container {
        max-width: 300px;
        margin: 0 16px;
    }

    .search-input {
        font-size: 0.82rem;
        padding: 11px 18px 11px 48px;
    }

    .search-btn span {
        display: none;
    }

    .search-btn {
        padding: 11px 18px;
    }

    .header-actions {
        gap: 6px;
    }

    .action-btn {
        min-width: 55px;
        height: 50px;
        border-radius: 10px;
    }

    .action-icon {
        width: 28px;
        height: 28px;
    }

    .action-icon i {
        font-size: 1.1rem;
    }

    .action-text {
        font-size: 0.6rem;
    }

    .item-badge {
        min-width: 16px;
        height: 16px;
        font-size: 0.55rem;
    }

    .nav-item {
        padding: 10px 15px;
        font-size: 0.85rem;
    }

    .category-dropdown {
        width: 500px;
        left: auto;
        right: 0;
    }

    .category-grid {
        grid-template-columns: repeat(2, 1fr);
    }

    .category-link {
        padding: 9px 10px;
        font-size: 0.78rem;
    }

    .category-icon-wrapper {
        width: 30px;
        height: 30px;
    }

    .category-icon-wrapper i {
        font-size: 1rem;
    }
}

@media (max-width: 576px) {
    .bytetech-header {
        position: relative;
    }

    .logo-icon {
        width: 36px;
        height: 36px;
        font-size: 1.3rem;
    }

    .brand-name {
        font-size: 1.15rem;
    }

    .search-container {
        order: 3;
        width: 100%;
        max-width: 100%;
        margin: 12px 0 0 0;
    }

    .main-header > div > div {
        flex-wrap: wrap;
    }

    .order-toast {
        right: 16px;
        left: 16px;
        max-width: calc(100% - 32px);
        padding: 16px 18px;
    }

    .toast-icon {
        font-size: 2.3rem;
    }

    .toast-content h4 {
        font-size: 0.9rem;
    }

    .toast-content p {
        font-size: 0.78rem;
    }

    .category-dropdown {
        width: calc(100vw - 32px);
        left: 16px;
        right: 16px;
        max-height: 70vh;
        padding: 16px;
    }

    .category-dropdown-header h3 {
        font-size: 1rem;
    }

    .category-dropdown-header p {
        font-size: 0.75rem;
    }

    .category-grid {
        grid-template-columns: 1fr;
        gap: 6px;
    }

    .category-link {
        padding: 10px 12px;
    }
}
</style>