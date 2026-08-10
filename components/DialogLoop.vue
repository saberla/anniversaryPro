<template>
  <!-- 无界面，纯逻辑，通过触发事件使用 -->
</template>

<script setup>
import { ref, inject } from 'vue';

const props = defineProps({
  dialogList: Array, // [{title, content}]
});

const emit = defineEmits(['confirm', 'cancel']);

let currentIndex = ref(0);
const isActive = ref(false);

function start() {
  if (isActive.value) return;
  isActive.value = true;
  currentIndex.value = 0;
  showDialog(0);
}

function showDialog(index) {
  const list = props.dialogList;
  if (index >= list.length) {
    currentIndex.value = 0;
    showDialog(0);
    return;
  }
  const item = list[index];
  uni.showModal({
    title: item.title,
    content: item.content + `\n\n第 ${index+1}/${list.length} 个`,
    confirmText: '是',
    cancelText: '否',
    success: (res) => {
      if (res.confirm) {
        isActive.value = false;
        emit('confirm'); // 用户选择“是”
      } else {
        const next = (currentIndex.value + 1) % list.length;
        currentIndex.value = next;
        setTimeout(() => showDialog(next), 300);
        emit('cancel'); // 可忽略
      }
    }
  });
}

defineExpose({ start });
</script>
