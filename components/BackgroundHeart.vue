<template>
	<view class="hearts-container">
		<view v-for="i in 88" :key="i" class="heart" :style="getHeartStyle(i)"></view>
	</view>
</template>

<script setup>
	// 随机生成浮动爱心样式
	function getHeartStyle(index) {
		const size = 14 + Math.random() * 20; // 14~34px
		const left = Math.random() * 100;
		const delay = Math.random() * 10;
		const duration = 8 + Math.random() * 12;
		return {
			width: size + 'px',
			height: size + 'px',
			left: left + '%',
			animationDelay: delay + 's',
			animationDuration: duration + 's',
		};
	}
</script>

<style lang="less">
	/* ---------- 浮动爱心背景 ---------- */
	.hearts-container {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		/* 不影响点击 */
		overflow: hidden;
	}

	.heart {
		position: absolute;
		bottom: -20px;
		background: rgba(255, 80, 120, 0.25);
		clip-path: path('M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z');
		background: #ff6b8a;
		opacity: 0.3;
		animation: floatUp linear infinite;
		transform-origin: center;
	}

	@keyframes floatUp {
		0% {
			transform: translateY(0) scale(0.8) rotate(0deg);
			opacity: 0.3;
		}

		50% {
			opacity: 0.6;
			transform: translateY(-50vh) scale(1.2) rotate(15deg);
		}

		100% {
			transform: translateY(-110vh) scale(0.9) rotate(-10deg);
			opacity: 0;
		}
	}
</style>
