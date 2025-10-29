<template>
  <div>
    <h2 class="fw-bold mb-4 pb-2 border-bottom">{{ title }}</h2>
    
    <div class="text-center text-muted mt-5 py-5">
      <i class="bi bi-tools" style="font-size: 5rem;"></i>
      <h5 class="mt-4 fw-light">Tính năng đang được xây dựng</h5>
      <p>Nội dung cho mục <span class="fw-medium text-dark">{{ title }}</span> sẽ sớm được cập nhật.<br>Vui lòng quay lại sau. Cảm ơn bạn!</p>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DashboardPlaceholder',
  props: {
    title: {
      type: String,
      default: 'Chức năng'
    }
  }
}
</script>

<style scoped>
/* Thêm style để thông báo trông "mềm" hơn */
.empty-state {
  opacity: 0.75;
}
</style>