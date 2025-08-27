<template>
  <div class="container mt-4" v-if="sanPham">
    <div class="row product-box">
      <!-- Ảnh sản phẩm -->
      <div class="col-md-5 text-center">
        <img :src="mainImage" class="main-image" alt="Ảnh chính" />
        <div>
          <img
            v-for="(img, index) in thumbnails"
            :key="index"
            :src="img"
            class="thumbnail-img"
            :class="{ active: img === mainImage }"
            @click="changeImage(img)"
          />
        </div>
      </div>

      <!-- Thông tin sản phẩm -->
      <div class="col-md-7">
        <h3 class="mb-3 text-uppercase text-primary">{{ sanPham.tenSanPham }}</h3>
        <div class="mb-2">
          <span class="section-title">💰 Giá:</span>
          <span class="text-danger fw-bold">
            {{ selectedVariant ? selectedVariant.gia.toLocaleString() + ' đ' : 'Vui lòng chọn thuộc tính' }}
          </span>
        </div>
        <div class="mb-2">
          <span class="section-title">📦 Mã SKU:</span>
          <span>{{ selectedVariant ? selectedVariant.maSKU : '---' }}</span>
        </div>
        <div class="mb-3">
          <span class="section-title">📊 Tồn kho:</span>
          <span>{{ selectedVariant ? selectedVariant.soLuong : '---' }}</span>
        </div>

        <!-- Thuộc tính -->
        <div v-for="(options, key) in attributes" :key="key" class="mb-3">
          <label class="form-label fw-semibold">{{ key }}</label>
          <div>
            <button
              v-for="value in options"
              :key="value"
              type="button"
              class="thuoc-tinh-btn"
              :class="{
                selected: selectedValues[key] === value,
                readonly: !isOptionAvailable(key, value)
              }"
              @click="selectAttribute(key, value)"
            >
              {{ value }}
            </button>
          </div>
          <small class="text-muted">Đã chọn: <span>{{ selectedValues[key] || '---' }}</span></small>
        </div>

        <!-- Nút reset lựa chọn -->
        <div class="reset-btn">
          <button type="button" class="btn btn-outline-secondary btn-sm" @click="resetSelection">
            🗘 Chọn lại biến thể
          </button>
        </div>

        <!-- Đặt hàng -->
        <div class="mb-3 mt-3">
          <label class="form-label">Số lượng:</label>
          <div class="input-group">
            <button type="button" class="btn btn-outline-secondary" @click="changeQuantity(-1)">-</button>
            <input type="number" v-model.number="quantity" min="1" class="form-control text-center" readonly />
            <button type="button" class="btn btn-outline-secondary" @click="changeQuantity(1)">+</button>
          </div>
        </div>
        <button type="button" class="btn btn-danger w-100" @click="buyNow">🛒 Mua ngay</button>
      </div>
    </div>

    <div class="back-btn mt-3">
      <router-link to="/" class="btn btn-outline-dark">← Quay lại trang chủ</router-link>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted } from "vue";
import axios from "axios";
import { useRoute, useRouter } from "vue-router";
import { addToCart } from "../service/api.js";

export default {
  setup() {
    const route = useRoute();
    const router = useRouter();

    const sanPham = ref(null);
    const selectedValues = reactive({});
    const selectedVariant = ref(null);
    const quantity = ref(1);
    const mainImage = ref("placeholder-main.jpg");
    const thumbnails = ref([]);
    const attributes = ref({});

    const fetchSanPhamChiTiet = async () => {
      try {
        const res = await axios.get(`http://localhost:8081/api/sanpham/${route.params.id}`);
        sanPham.value = res.data;
        sanPham.value.bienTheList = sanPham.value.bienTheList.filter(bt => bt.trangThai === 1);

        const attrMap = {};
        sanPham.value.bienTheList.forEach(bt => {
          for (const key in bt.thuocTinh) {
            if (!attrMap[key]) attrMap[key] = [];
            if (!attrMap[key].includes(bt.thuocTinh[key])) attrMap[key].push(bt.thuocTinh[key]);
          }
        });
        attributes.value = attrMap;

        if (sanPham.value.bienTheList.length > 0) {
          thumbnails.value = sanPham.value.bienTheList.map(bt => `/images/${sanPham.value.maSanPham}/${bt.maSKU}-1.png`);
        }

        selectDefaultVariant();
      } catch (error) {
        console.error("Lỗi khi lấy sản phẩm:", error);
      }
    };

    const selectDefaultVariant = () => {
      if (!sanPham.value || sanPham.value.bienTheList.length === 0) return;
      const minPriceVariant = sanPham.value.bienTheList.reduce((prev, curr) => prev.gia < curr.gia ? prev : curr);
      selectedVariant.value = minPriceVariant;
      for (const key in minPriceVariant.thuocTinh) selectedValues[key] = minPriceVariant.thuocTinh[key];
      mainImage.value = `/images/${sanPham.value.maSanPham}/${minPriceVariant.maSKU}-1.png`;
      quantity.value = 1;
    };

    const selectAttribute = (key, value) => {
      selectedValues[key] = value;
      updateSelectedVariant();
    };

    const isOptionAvailable = (key, value) => {
      const temp = { ...selectedValues, [key]: value };
      return sanPham.value.bienTheList.some(bt =>
        Object.entries(temp).every(([k, v]) => bt.thuocTinh[k] === v)
      );
    };

    const updateSelectedVariant = () => {
      selectedVariant.value = sanPham.value.bienTheList.find(bt =>
        Object.entries(selectedValues).every(([k, v]) => bt.thuocTinh[k] === v)
      ) || null;

      if (selectedVariant.value) {
        mainImage.value = `/images/${sanPham.value.maSanPham}/${selectedVariant.value.maSKU}-1.png`;
        quantity.value = 1;
      }
    };

    const resetSelection = () => {
      for (const key in selectedValues) delete selectedValues[key];
      selectedVariant.value = null;
      quantity.value = 1;
      if (sanPham.value.bienTheList.length > 0) {
        mainImage.value = `/images/${sanPham.value.maSanPham}/${sanPham.value.bienTheList[0].maSKU}-1.png`;
      }
    };

    const changeQuantity = (delta) => {
      if (!selectedVariant.value) return;
      const newQty = quantity.value + delta;
      if (newQty < 1) quantity.value = 1;
      else if (newQty > selectedVariant.value.soLuong) quantity.value = selectedVariant.value.soLuong;
      else quantity.value = newQty;
    };

    const changeImage = (src) => {
      mainImage.value = src;
    };

    const buyNow = async () => {
      // Kiểm tra đã chọn đầy đủ tất cả thuộc tính chưa
      const requiredKeys = Object.keys(attributes.value);
      const chosenKeys = Object.keys(selectedValues);

      if (requiredKeys.some(k => !selectedValues[k])) {
        alert("⚠️ Vui lòng chọn đầy đủ biến thể sản phẩm trước khi đặt hàng!");
        return;
      }

      // Kiểm tra biến thể hợp lệ
      if (!selectedVariant.value) {
        alert("⚠️ Biến thể không hợp lệ, vui lòng chọn lại!");
        return;
      }

      // Kiểm tra tồn kho
      if (selectedVariant.value.soLuong === 0) {
        alert("❌ Biến thể này đã hết hàng, vui lòng chọn biến thể khác.");
        return;
      }

      try {
        const bienTheDTO = {
          maSKU: selectedVariant.value.maSKU,
          gia: selectedVariant.value.gia,
          soLuong: quantity.value,
          thuocTinh: selectedVariant.value.thuocTinh
        };

        await addToCart(bienTheDTO);

        // Thông báo thành công
        alert("✅ Đặt hàng thành công! Cảm ơn Quý khách đã tin tưởng và mua sắm tại cửa hàng chúng tôi.");

        // reset số lượng về 1
        quantity.value = 1;

        // điều hướng sang giỏ hàng
        router.push("/giohang");
      } catch (error) {
        console.error("Lỗi thêm vào giỏ hàng:", error);
        alert("❌ Thêm vào giỏ hàng thất bại, vui lòng thử lại!");
      }
    };

    onMounted(() => {
      fetchSanPhamChiTiet();
    });

    return {
      sanPham,
      selectedValues,
      selectedVariant,
      quantity,
      mainImage,
      thumbnails,
      attributes,
      selectAttribute,
      isOptionAvailable,
      resetSelection,
      changeQuantity,
      changeImage,
      buyNow,
    };
  },
};
</script>

<style scoped>
body {
  background-color: #f5f5f5;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.product-box {
  background-color: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
}

.main-image {
  width: 100%;
  max-width: 400px;
  height: 400px;
  object-fit: contain;
  border: 1px solid #ddd;
  border-radius: 10px;
  margin-bottom: 12px;
}

.thumbnail-img {
  width: 64px;
  height: 64px;
  object-fit: cover;
  border-radius: 6px;
  border: 2px solid transparent;
  cursor: pointer;
  margin-right: 6px;
  transition: border-color 0.3s;
}

.thumbnail-img:hover,
.thumbnail-img.active {
  border-color: #ee4d2d;
}

.thuoc-tinh-btn {
  margin: 4px 6px 4px 0;
  padding: 8px 14px;
  border: 1px solid #ccc;
  border-radius: 6px;
  background-color: #fff;
  cursor: pointer;
  transition: background-color 0.2s;
}

.thuoc-tinh-btn.selected {
  background-color: #ee4d2d;
  color: white;
  border-color: #ee4d2d;
}

.thuoc-tinh-btn.readonly {
  opacity: 0.6;
  pointer-events: none;
}

.input-group {
  max-width: 160px;
}

.form-control:read-only {
  background-color: #fff;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 8px;
  color: #333;
}

.back-btn, .reset-btn {
  margin-top: 20px;
}

.main-image { width: 100%; max-width: 400px; height: 400px; object-fit: cover
; border: 1px solid #ddd; border-radius: 10px; margin-bottom: 12px; }
</style>
