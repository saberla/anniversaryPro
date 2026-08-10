<template>
	<view class="global-control">
		<!-- 音乐播放器 -->
		<view class="music-player">
			<view class="music-info">
				<text class="music-icon">🎵</text>
				<text class="music-name">{{ musicName }}</text>
			</view>
			<view class="music-controls">
				<view class="play-btn" @click="toggle">
					<text class="icon" v-show="!audioStatus.playing">▶️</text>
					<text class="icon" v-show="audioStatus.playing">⏸️</text>
				</view>
			</view>
		</view>

		<!-- 返回首页按钮（仅在非首页显示） -->
		<view v-if="showHome" class="home-float" @click="goHome">
			<text class="icon">🏠</text>
		</view>
	</view>
</template>

<script setup>
	import {
		ref,
		inject,
		onMounted,
		onBeforeUnmount
	} from 'vue';

	// 注入音频状态和控制方法
	const audioStatus = inject('audioStatus');
	const toggle = inject('toggle');
	const musicName = '我们的歌';

	// 控制返回按钮显示
	const showHome = ref(false);

	// 更新按钮状态
	function updateHomeButton() {
		const pages = getCurrentPages();
		if (pages.length > 0) {
			const cur = pages[pages.length - 1];
			const route = cur.route || '';
			// 如果当前页面是首页，则不显示返回按钮
			showHome.value = route !== 'pages/index/index';
		}
	}

	// 返回首页
	function goHome() {
		uni.reLaunch({
			url: '/pages/index/index'
		});
	}

	// 路由监听（小程序专用）
	let routeListener = null;
	if (typeof uni.onAppRoute === 'function') {
		routeListener = uni.onAppRoute((res) => {
			if (res && res.path) {
				updateHomeButton();
			}
		});
	}

	// 路由拦截器（跨平台兜底）
	function setupRouteInterceptor() {
		const methods = ['navigateTo', 'redirectTo', 'reLaunch', 'switchTab', 'navigateBack'];
		methods.forEach(method => {
			uni.addInterceptor(method, {
				complete: () => {
					setTimeout(() => {
						updateHomeButton();
					}, 100);
				}
			});
		});
	}
	setupRouteInterceptor();

	// 监听应用显示（从后台切回前台）
	if (typeof uni.onAppShow === 'function') {
		uni.onAppShow(() => {
			updateHomeButton();
		});
	}

	// 组件挂载时初始化
	onMounted(() => {
		updateHomeButton();
	});

	// 组件卸载时清理监听
	onBeforeUnmount(() => {
		if (routeListener && typeof uni.offAppRoute === 'function') {
			uni.offAppRoute(routeListener);
		}
	});
</script>

<style scoped lang="scss">
	.global-control {
		width: 750rpx;
		position: fixed;
		top: 44px;
		background-color: transparent;
	}

	.music-player {
		display: flex;
		justify-content: space-between;
		align-items: center;
		background: rgba(255, 255, 255, 0.6);
		border-radius: 50px;
		padding: 3px 12px 3px 18px;
		margin: 0;
		border: 1px solid rgba(255, 120, 160, 0.25);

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

		.play-btn {
			width: auto;
			height: 32px;
			border: none;
			font-size: 22px;
			display: flex;
			align-items: center;
			justify-content: center;
			transition: transform 0.2s;
			line-height: 1;
			padding: 0;
		}
	}

	.home-float {
		position: fixed;
		bottom: 50px;
		right: 0;
		width: 33px;
		height: 33px;
		border-radius: 50%;
		background: rgba(255, 215, 215, 0.9);
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
		font-size: 22px;
		z-index: 999;
		backdrop-filter: blur(8px);
		border: 1px solid rgba(255, 255, 255, 0.3);

		.icon {
			line-height: 1;
			position: relative;
			bottom: 3px;
			left: 3px
		}
	}
</style>
