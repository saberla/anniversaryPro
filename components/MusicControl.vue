<template>
  <view class="music-float" @click="toggleMusic">
    <text class="icon">{{ isPlaying ? '⏸️' : '▶️' }}</text>
  </view>
</template>

<script setup>
import { inject, ref, onMounted, onBeforeUnmount } from 'vue';

const isPlaying = inject('isPlaying');
const toggle = inject('toggle');
</script>

<style scoped>
.music-float {
  position: fixed;
  bottom: 100px;
  right: 20px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(255,255,255,0.9);
  box-shadow: 0 4px 20px rgba(0,0,0,0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  z-index: 999;
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255,255,255,0.3);
}
.icon {
  line-height: 1;
}
</style>
