<template>
	<GlobalControls />
	<BackgroundHeart />
	<view class="page">
		<view class="photo-container">
			<!-- 当前图片（正在淡出） -->
			<image class="photo current" :src="currentPhoto" :class="{ 'fade-out': isFadingOut }" mode="aspectFill" />
			<!-- 下一张图片（即将飘入） -->
			<image class="photo next" :src="nextPhoto" :class="enterClass" v-if="nextPhoto" mode="aspectFill" />
		</view>
		<view class="caption">
			<text>📸 每一张都是回忆 ❤️</text>
			<text class="counter">{{ currentIndex + 1 }} / {{ photos.length }}</text>
		</view>
	</view>
</template>

<script setup>
	import {
		ref,
		onMounted,
		onBeforeUnmount
	} from 'vue';
	import GlobalControls from '@/components/GlobalControls.vue';
	import BackgroundHeart from '@/components/BackgroundHeart.vue'

	// 批量导入 statisc 文件夹下所有图片
	const imageModules = import.meta.glob('/static/imgs/*.{jpg,jpeg,png,gif,webp,svg}', {
		eager: true,
		import: 'default'
	})

	// ---------- 图片列表 ----------
	const photos = ref([])

	// ---------- 状态 ----------
	const currentIndex = ref(0);
	const currentPhoto = ref('');
	const nextPhoto = ref('');
	const isFadingOut = ref(false);
	const enterClass = ref('');
	let timer = null;
	let animationTimer = null;
	let isAnimating = ref(false);

	// ---------- 动画模式列表 ----------
	const enterModes = [
		'enter-slide-left',
		'enter-slide-right',
		'enter-slide-top',
		'enter-slide-bottom',
		'enter-zoom',
		'enter-blur',
		// 四角滑动
		'enter-slide-tl',
		'enter-slide-tr',
		'enter-slide-br',
		'enter-slide-bl',
		// 旋转（中心）
		'enter-rotate-center',
		// 旋转（四角）
		'enter-rotate-tl',
		'enter-rotate-tr',
		'enter-rotate-br',
		'enter-rotate-bl',
	];

	// 随机选择一个模式
	function getRandomMode() {
		return enterModes[Math.floor(Math.random() * enterModes.length)];
	}

	// ---------- 执行一次切换 ----------
	function performSwitch() {
		if (isAnimating.value) return; // 防止重叠
		isAnimating.value = true;

		const nextIndex = (currentIndex.value + 1) % photos.value.length;
		const nextImg = photos.value[nextIndex];

		// 设置下一张图片
		nextPhoto.value = nextImg;
		// 随机选择进入动画
		enterClass.value = getRandomMode();

		// 当前图片开始淡出
		isFadingOut.value = true;

		// 等待动画完成（0.8s 后更新状态）
		animationTimer = setTimeout(() => {
			// 将下一张变为当前
			currentPhoto.value = nextImg;
			currentIndex.value = nextIndex;
			// 重置状态
			nextPhoto.value = '';
			enterClass.value = '';
			isFadingOut.value = false;
			isAnimating.value = false;

			// 安排下一次切换（间隔 1s + 动画后延迟）
			scheduleNext();
		}, 800); // 动画时长 0.8s
	}

	// ---------- 安排下一次切换 ----------
	function scheduleNext() {
		// 清除旧定时器
		if (timer) clearTimeout(timer);
		// 1.2 秒后执行下一次切换（1s 停留 + 0.2s 缓冲）
		timer = setTimeout(() => {
			performSwitch();
		}, 1200);
	}

	// ---------- 启动幻灯片 ----------
	function startSlideshow() {
		// 确保初始状态
		currentPhoto.value = photos.value[0];
		currentIndex.value = 0;
		isFadingOut.value = false;
		nextPhoto.value = '';
		enterClass.value = '';
		isAnimating.value = false;

		// 清除所有定时器
		if (timer) clearTimeout(timer);
		if (animationTimer) clearTimeout(animationTimer);

		// 1.2 秒后开始第一次切换
		timer = setTimeout(() => {
			performSwitch();
		}, 1200);
	}

	// ---------- 生命周期 ----------
	onMounted(async () => {
		// 从本地缓存读取图片链接
		const cached = wx.getStorageSync('photo_urls')
		if (cached && cached.length) {
			photos.value = cached
		} else {
			// 极少数情况缓存未就绪，1秒后重试一次
			setTimeout(() => {
				const retry = wx.getStorageSync('photo_urls')
				photos.value = retry || []
				if (photos.value.length) {
					currentPhoto.value = photos.value[0]
					startSlideshow()
				}
			}, 1000)
			return
		}

		if (photos.value.length > 0) {
			currentPhoto.value = photos.value[0]
			startSlideshow()
		}
	})

	onBeforeUnmount(() => {
		if (timer) clearTimeout(timer);
		if (animationTimer) clearTimeout(animationTimer);
	});
</script>

<style scoped>
	.page {
		display: flex;
		flex-direction: column;
		height: calc(100% - 44px - env(safe-area-inset-top) - var(--tab-bar-height) - env(safe-area-inset-bottom) - 40px);
		background: linear-gradient(180deg, #faf0f5 0%, #f5e6ed 100%);
		padding: 20px;
		padding-top: 20vh;
	}

	.photo-container {
		position: relative;
		width: 100%;
		max-width: 600px;
		aspect-ratio: 4 / 5;
		border-radius: 24px;
		overflow: hidden;
		box-shadow: 0 8px 40px rgba(180, 130, 150, 0.2);
		background: #1a1a2e;
	}

	.photo {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		will-change: transform, opacity, filter;
	}

	/* 当前图片默认显示 */
	.current {
		opacity: 1;
		z-index: 2;
	}

	/* 下一张图片初始透明，准备进入 */
	.next {
		opacity: 0;
		z-index: 3;
	}

	/* ---------- 淡出动画 ---------- */
	.fade-out {
		animation: fadeOut 0.8s ease forwards;
	}

	@keyframes fadeOut {
		0% {
			opacity: 1;
		}

		100% {
			opacity: 0;
		}
	}

	/* ---------- 进入动画（多种模式） ---------- */

	/* 从左滑入 */
	.enter-slide-left {
		animation: slideInLeft 0.8s ease forwards;
	}

	@keyframes slideInLeft {
		0% {
			transform: translateX(-100%);
			opacity: 0;
		}

		100% {
			transform: translateX(0);
			opacity: 1;
		}
	}

	/* 从右滑入 */
	.enter-slide-right {
		animation: slideInRight 0.8s ease forwards;
	}

	@keyframes slideInRight {
		0% {
			transform: translateX(100%);
			opacity: 0;
		}

		100% {
			transform: translateX(0);
			opacity: 1;
		}
	}

	/* 从下滑入 */
	.enter-slide-bottom {
		animation: slideInBottom 0.8s ease forwards;
	}

	@keyframes slideInBottom {
		0% {
			transform: translateY(100%);
			opacity: 0;
		}

		100% {
			transform: translateY(0);
			opacity: 1;
		}
	}

	/* 从上滑入 */
	.enter-slide-top {
		animation: slideInTop 0.8s ease forwards;
	}

	@keyframes slideInTop {
		0% {
			transform: translateY(-100%);
			opacity: 0;
		}

		100% {
			transform: translateY(0);
			opacity: 1;
		}
	}

	/* 缩放进入 */
	.enter-zoom {
		animation: zoomIn 0.8s ease forwards;
	}

	@keyframes zoomIn {
		0% {
			transform: scale(0.3);
			opacity: 0;
		}

		100% {
			transform: scale(1);
			opacity: 1;
		}
	}

	/* 模糊进入 */
	.enter-blur {
		animation: blurIn 0.8s ease forwards;
	}

	@keyframes blurIn {
		0% {
			filter: blur(20px);
			opacity: 0;
		}

		100% {
			filter: blur(0);
			opacity: 1;
		}
	}

	/* 四角滑动 */
	.enter-slide-tl {
		animation: slideInTL 0.8s ease forwards;
	}

	.enter-slide-tr {
		animation: slideInTR 0.8s ease forwards;
	}

	.enter-slide-br {
		animation: slideInBR 0.8s ease forwards;
	}

	.enter-slide-bl {
		animation: slideInBL 0.8s ease forwards;
	}

	@keyframes slideInTL {
		0% {
			transform: translate(-100%, -100%);
			opacity: 0;
		}

		100% {
			transform: translate(0, 0);
			opacity: 1;
		}
	}

	@keyframes slideInTR {
		0% {
			transform: translate(100%, -100%);
			opacity: 0;
		}

		100% {
			transform: translate(0, 0);
			opacity: 1;
		}
	}

	@keyframes slideInBR {
		0% {
			transform: translate(100%, 100%);
			opacity: 0;
		}

		100% {
			transform: translate(0, 0);
			opacity: 1;
		}
	}

	@keyframes slideInBL {
		0% {
			transform: translate(-100%, 100%);
			opacity: 0;
		}

		100% {
			transform: translate(0, 0);
			opacity: 1;
		}
	}

	/* 旋转进入（中心） */
	.enter-rotate-center {
		animation: rotateCenter 0.8s ease forwards;
	}

	@keyframes rotateCenter {
		0% {
			transform: rotate(-180deg) scale(0.2);
			opacity: 0;
		}

		100% {
			transform: rotate(0) scale(1);
			opacity: 1;
		}
	}

	/* 旋转进入（四角） */
	.enter-rotate-tl {
		animation: rotateTL 0.8s ease forwards;
	}

	.enter-rotate-tr {
		animation: rotateTR 0.8s ease forwards;
	}

	.enter-rotate-br {
		animation: rotateBR 0.8s ease forwards;
	}

	.enter-rotate-bl {
		animation: rotateBL 0.8s ease forwards;
	}

	@keyframes rotateTL {
		0% {
			transform-origin: 0% 0%;
			transform: rotate(-90deg) scale(0.2);
			opacity: 0;
		}

		100% {
			transform-origin: 0% 0%;
			transform: rotate(0) scale(1);
			opacity: 1;
		}
	}

	@keyframes rotateTR {
		0% {
			transform-origin: 100% 0%;
			transform: rotate(90deg) scale(0.2);
			opacity: 0;
		}

		100% {
			transform-origin: 100% 0%;
			transform: rotate(0) scale(1);
			opacity: 1;
		}
	}

	@keyframes rotateBR {
		0% {
			transform-origin: 100% 100%;
			transform: rotate(90deg) scale(0.2);
			opacity: 0;
		}

		100% {
			transform-origin: 100% 100%;
			transform: rotate(0) scale(1);
			opacity: 1;
		}
	}

	@keyframes rotateBL {
		0% {
			transform-origin: 0% 100%;
			transform: rotate(-90deg) scale(0.2);
			opacity: 0;
		}

		100% {
			transform-origin: 0% 100%;
			transform: rotate(0) scale(1);
			opacity: 1;
		}
	}

	/* ---------- 底部文字 ---------- */
	.caption {
		margin-top: 16px;
		display: flex;
		justify-content: space-between;
		align-items: center;
		width: 100%;
		max-width: 600px;
		padding: 0 4px;
		font-size: 14px;
		color: #7a4b5c;
		letter-spacing: 1px;
	}

	.counter {
		background: rgba(255, 255, 255, 0.6);
		padding: 4px 14px;
		border-radius: 20px;
		font-size: 13px;
		color: #b3416d;
	}
</style>
