<template>
  <div class="cart-container">
    <h2 class="cart-title">Giỏ hàng của bạn</h2>

    <div v-if="cart && cart.chiTietList.length">
      <div class="cart-info">
        <p><strong>Người dùng:</strong> {{ cart.userId }}</p>
        <p><strong>Ngày tạo:</strong> {{ cart.ngayTao }}</p>
        <p class="cart-total"><strong>Tổng tiền:</strong> {{ totalPrice | currency }}</p>
      </div>

      <div v-for="item in cart.chiTietList" :key="item.id" class="cart-item">
        <input type="checkbox" v-model="item.selected" class="select-item" />

        <div class="item-image">
          <img src="https://via.placeholder.com/100" alt="product" />
        </div>

        <div class="item-details">
          <h3 class="item-title">{{ item.tenSanPham }}</h3>
          <p class="item-sku">SKU: {{ item.maSKU }}</p>

          <ul class="item-attributes">
            <li v-for="(value, key) in item.thuocTinh" :key="key">
              <span class="attr-key">{{ key }}:</span> {{ value }}
            </li>
          </ul>

          <div class="quantity-control">
            <button @click="decreaseQty(item)">-</button>
            <span>{{ item.soLuong }}</span>
            <button @click="increaseQty(item)">+</button>
          </div>

          <div class="item-prices">
            <p class="unit-price">Đơn giá: {{ item.gia | currency }}</p>
            <p class="total-price">Thành tiền: {{ (item.gia * item.soLuong) | currency }}</p>
          </div>

          <!-- Nút xóa riêng cho từng sản phẩm -->
          <button class="btn-delete" @click="removeItem(item)">Xóa</button>
        </div>
      </div>

      <div class="order-action">
        <button class="btn-create" @click="createOrder">
          Tạo đơn hàng từ sản phẩm đã chọn
        </button>
      </div>
    </div>

    <div v-else class="empty-cart">
      <p>Giỏ hàng trống hoặc không thể tải dữ liệu.</p>
    </div>
  </div>
</template>

<script>
import { fetchCart, updateCartQuantity, deleteCartItem } from "../service/api.js";

export default {
  name: "Cart",
  data() {
    return {
      cart: null
    };
  },
  mounted() {
    this.loadCart();
  },
  computed: {
    totalPrice() {
      if (!this.cart) return 0;
      return this.cart.chiTietList
        .filter(item => item.selected)
        .reduce((sum, item) => sum + item.gia * item.soLuong, 0);
    },
    selectedItems() {
      if (!this.cart) return [];
      return this.cart.chiTietList.filter(item => item.selected);
    }
  },
  methods: {
    async loadCart() {
      try {
        this.cart = await fetchCart();
        this.cart.chiTietList.forEach(item => item.selected = false);
      } catch (error) {
        console.error("Lấy giỏ hàng thất bại", error);
      }
    },

    async increaseQty(item) {
  if (item.soLuongTon && item.soLuong < item.soLuongTon) {
    item.soLuong++;
    await this.updateQtyBackend(item);
  } else {
    alert(`Bạn chỉ có thể mua tối đa ${item.soLuongTon} sản phẩm này.`);
  }
},


    async decreaseQty(item) {
      if (item.soLuong > 1) {
        item.soLuong--;
        await this.updateQtyBackend(item);
      }
    },

    async updateQtyBackend(item) {
      try {
        await updateCartQuantity([{ id: item.id, soLuong: item.soLuong }]);
      } catch (err) {
        console.error("Lỗi update số lượng:", err);
      }
    },

    async removeItem(item) {
      if (confirm(`Bạn có chắc muốn xóa ${item.tenSanPham} khỏi giỏ hàng?`)) {
        try {
          await deleteCartItem(item.id); // Gọi API backend xóa chi tiết
          this.cart.chiTietList = this.cart.chiTietList.filter(i => i.id !== item.id);
        } catch (err) {
          console.error("Lỗi xóa chi tiết giỏ hàng:", err);
        }
      }
    },

    createOrder() {
      if (this.selectedItems.length === 0) {
        alert("Vui lòng chọn ít nhất một sản phẩm để tạo đơn hàng.");
        return;
      }
      console.log("Sản phẩm được chọn để tạo đơn:", this.selectedItems);
      // TODO: gọi API tạo đơn hàng
    }
  },
  filters: {
    currency(value) {
      if (!value) return '';
      return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
    }
  }
};
</script>

<style scoped>
.cart-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px;
}

.cart-title {
  font-size: 2rem;
  font-weight: bold;
  margin-bottom: 20px;
  color: #333;
}

.cart-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  flex-wrap: wrap;
}

.cart-total {
  font-size: 1.2rem;
  color: #e53935;
  font-weight: bold;
}

.cart-item {
  display: flex;
  align-items: flex-start;
  gap: 15px;
  border: 1px solid #ddd;
  padding: 15px;
  margin-bottom: 15px;
  border-radius: 10px;
  background-color: #fff;
  transition: box-shadow 0.3s ease;
}
.cart-item:hover {
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
}

.select-item {
  margin-top: 10px;
}

.item-image img {
  width: 100px;
  height: 100px;
  object-fit: cover;
  border-radius: 6px;
}

.item-details {
  flex: 1;
}

.item-title {
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0;
}

.item-sku {
  font-size: 0.85rem;
  color: #777;
  margin-bottom: 8px;
}

.item-attributes {
  list-style: none;
  padding: 0;
  margin-bottom: 10px;
}

.item-attributes li {
  font-size: 0.9rem;
  margin-bottom: 3px;
}

.attr-key {
  font-weight: 600;
}

.quantity-control {
  display: flex;
  align-items: center;
  margin: 10px 0;
}

.quantity-control button {
  width: 35px;
  height: 35px;
  border: 1px solid #ccc;
  background-color: #f8f8f8;
  cursor: pointer;
  border-radius: 5px;
  font-weight: bold;
  font-size: 1rem;
  transition: background 0.2s;
}

.quantity-control button:hover {
  background-color: #e0e0e0;
}

.quantity-control span {
  margin: 0 10px;
  min-width: 25px;
  text-align: center;
  font-weight: bold;
}

.item-prices {
  display: flex;
  gap: 20px;
  font-size: 0.95rem;
}

.unit-price {
  color: #555;
}

.total-price {
  color: #e53935;
  font-weight: bold;
}

.btn-delete {
  background-color: #f44336;
  color: #fff;
  border: none;
  padding: 5px 15px;
  border-radius: 5px;
  cursor: pointer;
  margin-top: 10px;
  transition: background 0.3s;
}
.btn-delete:hover {
  background-color: #d32f2f;
}

.order-action {
  text-align: right;
  margin-top: 20px;
}

.btn-create {
  background-color: #e53935;
  color: #fff;
  border: none;
  padding: 10px 25px;
  font-size: 1rem;
  border-radius: 5px;
  cursor: pointer;
  transition: background 0.3s;
}
.btn-create:hover {
  background-color: #d32f2f;
}

.empty-cart {
  text-align: center;
  font-size: 1.1rem;
  color: #555;
  margin-top: 50px;
}
</style>
