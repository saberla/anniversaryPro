<template>
  <view class="home-float" @click="goHome">
    <text class="icon">🏠</text>
  </view>
</template>

<script setup>
function goHome() {
  uni.reLaunch({
    url: '/pages/index/index'
  });
}
</script>

<style scoped>
.home-float {
  position: fixed;
  bottom: 170px;
  right: 20px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(255, 215, 215, 0.9);
  box-shadow: 0 4px 20px rgba(0,0,0,0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  z-index: 999;
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255,255,255,0.3);
}
.icon {
  line-height: 1;
}
</style>
