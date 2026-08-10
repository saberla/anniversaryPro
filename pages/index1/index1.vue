<template>
	<view class="container">
		<!-- 背景浮动爱心（纯 CSS） -->
		<view class="hearts-container">
			<view v-for="i in 66" :key="i" class="heart" :style="getHeartStyle(i)"></view>
		</view>

		<!-- 主内容卡片 -->
		<view class="card">
			<view class="title">❤️ 我们的纪念日</view>

			<view class="days-box">
				<text class="days-number">{{ daysTogether }}</text>
				<text class="days-label">天</text>
			</view>

			<view class="subtitle">
				<text>从 {{ startDate }} 开始</text>
				<text>我们已经携手走过了</text>
			</view>

			<view class="message">
				<text>愿年年有今日，岁岁有今朝 🌹</text>
				<text>与你共度的每一天都是奇迹</text>
			</view>

			<!-- 音乐播放器 -->
			<view class="music-player">
				<view class="music-info">
					<text class="music-icon">🎵</text>
					<text class="music-name">{{ CONFIG.musicName }}</text>
				</view>
				<view class="music-controls">
					<button class="play-btn" @click="togglePlay">
						{{ isPlaying ? '⏸️' : '▶️' }}
					</button>
				</view>
			</view>

			<!-- 底部小签名 -->
			<view class="footer">Made with 💖</view>
		</view>
	</view>
</template>

<script setup>
	import {
		ref,
		computed,
		onMounted,
		onBeforeUnmount
	} from 'vue';

	// ---------- 配置项（请按需修改） ----------
	const CONFIG = {
		// 纪念日日期（年月日）
		startDate: '2023-06-18',
		// 音乐文件地址（支持网络或本地，示例为免费音乐）
		musicUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
		// 显示的音乐名称
		musicName: '我们的歌',
	};

	// ---------- 状态 ----------
	const isPlaying = ref(false);
	let audioContext = null;

	// 计算在一起的天数
	const startDate = CONFIG.startDate;
	const daysTogether = computed(() => {
		const start = new Date(startDate);
		const now = new Date();
		const diff = now - start;
		return Math.floor(diff / (1000 * 60 * 60 * 24));
	});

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

	// ---------- 音乐控制 ----------
	function initAudio() {
		// #ifdef APP-PLUS || H5
		audioContext = uni.createInnerAudioContext();
		audioContext.src = CONFIG.musicUrl;
		audioContext.autoplay = false;
		audioContext.loop = true; // 循环播放
		audioContext.onPlay(() => {
			isPlaying.value = true;
		});
		audioContext.onPause(() => {
			isPlaying.value = false;
		});
		audioContext.onEnded(() => {
			// 循环模式下不会触发
			isPlaying.value = false;
		});
		audioContext.onError((err) => {
			console.error('播放失败', err);
			uni.showToast({
				title: '音乐加载失败，请检查地址',
				icon: 'none'
			});
			isPlaying.value = false;
		});
		// #endif
	}

	function togglePlay() {
		if (!audioContext) {
			initAudio();
			// 初始化后需要再次调用以播放
			setTimeout(() => togglePlay(), 100);
			return;
		}
		if (isPlaying.value) {
			audioContext.pause();
		} else {
			audioContext.play();
		}
	}

	// 生命周期
	onMounted(() => {
		initAudio();
	});

	onBeforeUnmount(() => {
		if (audioContext) {
			audioContext.stop();
			audioContext.destroy();
			audioContext = null;
		}
	});
</script>

<style scoped>
	/* ---------- 全局重置 & 容器 ---------- */
	.container {
		position: relative;
		width: 100%;
		min-height: 100vh;
		background: linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%);
		display: flex;
		justify-content: center;
		align-items: center;
		padding: 20px;
		overflow: hidden;
	}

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

	/* ---------- 卡片 ---------- */
	.card {
		position: relative;
		width: 100%;
		max-width: 380px;
		background: rgba(255, 255, 255, 0.85);
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
		border-radius: 32px;
		padding: 32px 24px 28px;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.12);
		text-align: center;
		border: 1px solid rgba(255, 255, 255, 0.4);
		z-index: 2;
	}

	.title {
		font-size: 24px;
		font-weight: 700;
		color: #b3416d;
		margin-bottom: 16px;
		letter-spacing: 2px;
	}

	.days-box {
		display: flex;
		align-items: baseline;
		justify-content: center;
		margin: 12px 0;
	}

	.days-number {
		font-size: 64px;
		font-weight: 800;
		background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
		line-height: 1;
	}

	.days-label {
		font-size: 24px;
		font-weight: 600;
		color: #b3416d;
		margin-left: 6px;
	}

	.subtitle {
		font-size: 15px;
		color: #7a4b5c;
		line-height: 1.8;
		margin: 8px 0 16px;
	}

	.subtitle text {
		display: block;
	}

	.message {
		background: rgba(255, 200, 220, 0.3);
		padding: 14px 12px;
		border-radius: 20px;
		margin: 16px 0 20px;
		font-size: 15px;
		color: #5d3a4a;
		line-height: 1.7;
		border: 1px solid rgba(255, 120, 160, 0.2);
	}

	.message text {
		display: block;
	}

	/* ---------- 音乐播放器 ---------- */
	.music-player {
		display: flex;
		justify-content: space-between;
		align-items: center;
		background: rgba(255, 255, 255, 0.6);
		border-radius: 50px;
		padding: 8px 12px 8px 18px;
		margin: 16px 0 20px;
		border: 1px solid rgba(255, 120, 160, 0.25);
	}

	.music-info {
		display: flex;
		align-items: center;
		gap: 8px;
		flex: 1;
		overflow: hidden;
	}

	.music-icon {
		font-size: 20px;
	}

	.music-name {
		font-size: 15px;
		font-weight: 500;
		color: #4a2e3a;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.music-controls {
		display: flex;
		align-items: center;
	}

	.play-btn {
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
		border: none;
		color: #fff;
		font-size: 22px;
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: 0 4px 12px rgba(245, 87, 108, 0.3);
		transition: transform 0.2s;
		line-height: 1;
		padding: 0;
	}

	.play-btn:active {
		transform: scale(0.92);
	}

	.footer {
		font-size: 12px;
		color: #b48a9a;
		margin-top: 8px;
		letter-spacing: 1px;
	}

	/* 按钮在 uni-app 中默认有边框，移除 */
	button::after {
		border: none;
	}
</style>
