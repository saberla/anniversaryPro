<template>
	<BackgroundHeart></BackgroundHeart>
	<scroll-view class="page" scroll-y>
		<view class="section">
			<view class="section-title">👨‍👩‍👦 我们和宝宝</view>
			<!-- <view class="media-grid">
				<image v-for="(img, idx) in photos" :key="idx" :src="img" class="grid-img" mode="aspectFill" />
			</view> -->
			<view class="photo-container">
				<!-- 当前图片（正在淡出） -->
				<image class="photo current" :src="currentPhoto" :class="{ 'fade-out': isFadingOut }"
					mode="aspectFill" />
				<!-- 下一张图片（即将飘入） -->
				<image class="photo next" :src="nextPhoto" :class="enterClass" v-if="nextPhoto" mode="aspectFill" />
			</view>
		</view>
		<view class="section">
			<view class="section-title">🎬 宝宝视频</view>
			<video :src="familyVideo" controls class="family-video" />
		</view>
		<view class="section">
			<view class="section-title">📝 我心向往</view>
			<view class="poem">
				<text v-for="(line, idx) in dreams" :key="idx" class="poem-line">{{ line }}</text>
			</view>
		</view>
	</scroll-view>
</template>

<script setup>
	import {
		ref,
		onBeforeUnmount,
		onMounted
	} from 'vue';
	import BackgroundHeart from '@/components/BackgroundHeart.vue'

	// 批量导入 statisc 文件夹下所有图片
	const imageModules = import.meta.glob('/static/imgs/baby/*.{jpg,jpeg,png,gif,webp,svg}', {
		eager: true,
		import: 'default'
	})

	const photos = ref([])
	const familyVideo = ref('');
	const dreams = ref([
		'今年我们迎来了我们的小宝宝，小葡萄🎉🎉🎉',
		'作为妈妈小朋友牺牲了所有的时间，全身心投入我们宝宝身上,让我们宝宝茁壮成长,开心生活.在我看来,小朋友就是最伟大的妈妈,最漂亮的小朋友!✨💕',
		'当然,照顾我们宝宝的时候,我也希望小朋友能照顾好自己,不要所有的事都压在自己身上.我们宝宝很健康、很聪明,她一定会健健康康长大.小朋友也该给自己一些休息时间,只有保证自己的身体健康,才能更好的陪我们的宝宝一起长大👪',
		'愿我们继续高高兴兴地走完每一个春夏秋冬,看着宝宝健健康康的一天天长大🎈',
		'今后我们一家三口一起去看遍世界，探索未知,收获快乐!',
		'相守到白头，爱意永不变💑'
	]);

	// ---------- 图片列表 ----------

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
	onMounted(() => {
		// 从本地缓存读取图片链接
		const cached = wx.getStorageSync('photo_baby_urls')
		if (cached && cached.length) {
			photos.value = cached
		} else {
			// 极少数情况缓存未就绪，1秒后重试一次
			setTimeout(() => {
				const retry = wx.getStorageSync('photo_baby_urls')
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

		const cachedVideo = wx.getStorageSync('video_urls')
		if (cachedVideo && cachedVideo.length) {
			familyVideo.value = cachedVideo[1]
		} else {
			// 极少数情况缓存未就绪，1秒后重试一次
			setTimeout(() => {
				const retryVideo = wx.getStorageSync('video_urls')
				familyVideo.value = retryVideo[1] || ''
			}, 1000)
			return
		}
	});

	onBeforeUnmount(() => {
		if (timer) clearTimeout(timer);
		if (animationTimer) clearTimeout(animationTimer);
	});
</script>

<style scoped>
	.page {
		height: calc(100% - env(safe-area-inset-top));
		background: linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%);
		display: flex;
		justify-content: center;
		align-items: center;
	}

	.section {
		margin-bottom: 30px;
	}

	.section-title {
		font-size: 20px;
		font-weight: 600;
		color: #b3416d;
		margin-bottom: 12px;
	}

	.media-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 8px;
	}

	.grid-img {
		width: 100%;
		height: 200px;
		border-radius: 12px;
		object-fit: cover;
	}

	.family-video {
		width: 100%;
		height: 200px;
		border-radius: 16px;
		background: #000;
	}

	.poem {
		background: rgba(255, 200, 220, 0.2);
		padding: 16px;
		border-radius: 20px;
		line-height: 2;
	}

	.poem-line {
		display: block;
		font-size: 16px;
		color: #5d3a4a;
		text-align: center;
		font-style: italic;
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
</style>
