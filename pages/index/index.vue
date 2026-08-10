<template>
	<BackgroundHeart></BackgroundHeart>
	<view class="container">
		<view class="card">
			<view class="title">❤️ 我们的纪念日</view>
			<view class="subtitle">
				<text>从 {{ startDate }} 开始</text>
				<text>我们已经携手走过了</text>
			</view>
			<view class="days-box">
				<text class="days-number">{{ daysTogether }}</text>
				<text class="days-label">天</text>
			</view>
			<view class="message">
				<text>愿年年有今日，岁岁有今朝 🌹</text>
				<text>与你共度的每一天都是珍贵的回忆✨</text>
			</view>
			<button class="btn-journey" @click="startJourney">开启旅程 ▶</button>
		</view>
	</view>
</template>

<script setup>
	import {
		ref,
		computed,
		inject
	} from 'vue';
	import BackgroundHeart from '@/components/BackgroundHeart.vue'

	const startDate = '2023-08-01';
	const daysTogether = computed(() => {
		const start = new Date(startDate);
		const now = new Date();
		const diff = now - start;
		return Math.floor(diff / (1000 * 60 * 60 * 24));
	});

	// 注入音频控制
	const play = inject('play');
	const audioStatus = inject('audioStatus');

	function startJourney() {
		// 播放音乐
		if (!audioStatus.playing) {
			play();
		}
		// 跳转到版本一的回忆录页面（tab页）
		uni.switchTab({
			url: '/pages/memory/memory'
		});
	}
</script>

<style scoped>
	.container {
		height: calc(100% - 44px - env(safe-area-inset-top));
		background: linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%);
		display: flex;
		justify-content: center;
		align-items: center;
		padding: 20px;
	}

	.card {
		width: 100%;
		max-width: 380px;
		background: rgba(255, 255, 255, 0.85);
		backdrop-filter: blur(12px);
		border-radius: 32px;
		padding: 32px 24px 28px;
		text-align: center;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.12);
	}

	.title {
		font-size: 24px;
		font-weight: 700;
		color: #b3416d;
	}

	.days-box {
		margin: 12px 0;
	}

	.days-number {
		font-size: 64px;
		font-weight: 800;
		background: linear-gradient(135deg, #f093fb, #f5576c);
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
	}

	.days-label {
		font-size: 24px;
		font-weight: 600;
		color: #b3416d;
	}

	.subtitle {
		font-size: 15px;
		color: #7a4b5c;
		line-height: 1.8;
	}

	.message {
		background: rgba(255, 200, 220, 0.3);
		padding: 14px;
		border-radius: 20px;
		margin: 16px 0 20px;
		font-size: 15px;
		color: #5d3a4a;
	}

	.btn-journey {
		width: 100%;
		padding: 16px 0;
		background: linear-gradient(135deg, #f093fb, #f5576c);
		color: #fff;
		font-size: 18px;
		font-weight: 600;
		border: none;
		border-radius: 50px;
		box-shadow: 0 8px 24px rgba(245, 87, 108, 0.4);
	}
</style>
