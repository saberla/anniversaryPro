<template>
	<view class="container">
		<view class="header">
			<text class="title">这是我们一起度过的美好回忆,你想看吗🥰</text>
			<text class="subtitle">点击下方按钮，开始我们的回忆之旅吧🎆</text>
		</view>

		<button class="btn-primary" @click="startFlow">
			开始观看
		</button>

		<!-- <view class="status-tip">
			<text v-if="!isActive && !finished">💡 点击「开始问答」体验循环弹窗</text>
			<text v-else-if="finished">✅ 你选择了「是」，流程已结束！</text>
			<text v-else-if="isActive && currentTip">🔄 {{ currentTip }}</text>
			<text v-else>⏳ 流程进行中…</text>
		</view> -->
		<video :src="videoUrl" controls class="play-video" v-if="showVideo" />
	</view>
</template>

<script setup>
	import {
		ref,
		onMounted
	} from 'vue';
	import {
		onLoad,
		onShow,
		onReady
	} from '@dcloudio/uni-app'

	const videoUrl = ref('');
	onMounted(async () => {
		const cached = wx.getStorageSync('video_urls')
		if (cached && cached.length) {
			videoUrl.value = cached[0]
		} else {
			// 极少数情况缓存未就绪，1秒后重试一次
			setTimeout(() => {
				const retry = wx.getStorageSync('video_urls')
				videoUrl.value = retry[0] || ''
			}, 1000)
			return
		}
	})

	// ---------- 自定义弹窗数据（可随意增删改） ----------
	const dialogList = [{
			title: '🌱 嗨呀~',
			content: '你是真的想看吗？'
		},
		{
			title: '😡 什么!',
			content: '你居然不想看,再给你一次机会吧'
		},
		{
			title: '👿 生气了!',
			content: '不过我比较大度,再选一次吧'
		},
		{
			title: '😔 好吧',
			content: '你真的不想看也没关系,关闭按钮在下面'
		}
	];

	// ---------- 状态 ----------
	const currentIndex = ref(0); // 当前弹窗索引
	const isActive = ref(false); // 是否在流程中
	const finished = ref(false); // 是否已完成（选“是”）
	const currentTip = ref(''); // 底部提示文字

	// ---------- 显示弹窗 ----------
	function showDialog(index) {
		// 边界保护：若索引越界则回到第一个
		// if (index >= dialogList.length) {
		// 	currentIndex.value = 0;
		// 	showDialog(0);
		// 	return;
		// }

		const dialog = dialogList[index];
		const total = dialogList.length;

		// 更新底部提示（显示当前步骤）
		currentTip.value = `正在显示「${dialog.title}」`;
		if (index < dialogList.length - 1) {
			// 调用 uni-app 原生弹窗
			uni.showModal({
				title: dialog.title,
				content: `${dialog.content}`,
				confirmText: index == 0 ? '不看' : (index == 1 ? '是不想看' : '就不想看'),
				cancelText: index == 0 ? '否' : (index == 1 ? '不想看' : '就不看'),
				success: (res) => {
					if (res.confirm) {
						// 用户点击「是」→ 结束流程
						handleCancel();
					} else if (res.cancel) {
						// 用户点击「否」→ 切换到下一个弹窗
						handleCancel();
					}
				},
				fail: (err) => {
					console.error('showModal 失败', err);
					isActive.value = false;
					finished.value = false;
					currentTip.value = '⚠️ 弹窗异常，请重试';
				}
			});
		} else {
			// 调用 uni-app 原生弹窗
			uni.showModal({
				title: dialog.title,
				content: `${dialog.content}`,
				confirmText: '关闭',
				showCancel: false,
				success: (res) => {
					if (res.confirm) {
						// 用户点击「是」→ 结束流程
						handleConfirm();
					} else if (res.cancel) {
						// 用户点击「否」→ 切换到下一个弹窗
						handleConfirm();
					}
				},
				fail: (err) => {
					console.error('showModal 失败', err);
					isActive.value = false;
					finished.value = false;
					currentTip.value = '⚠️ 弹窗异常，请重试';
				}
			});
		}
	}

	const showVideo = ref(false);
	// ---------- 点击「是」 ----------
	function handleConfirm() {
		setTimeout(() => {
			uni.showModal({
				title: '😁 哈哈哈',
				content: `我知道你还是想看的, 那就给你看吧`,
				confirmText: '观看',
				showCancel: false,
				success: (res) => {
					if (res.confirm) {
						isActive.value = false;
						finished.value = true;
						currentTip.value = '';
						currentIndex.value = 0;
						showVideo.value = true;

					} else if (res.cancel) {
						// 用户点击「否」→ 切换到下一个弹窗
						isActive.value = false;
						finished.value = true;
						currentTip.value = '';
						currentIndex.value = 0;
						showVideo.value = true;
					}
				},
				fail: (err) => {
					console.error('showModal 失败', err);
					isActive.value = false;
					finished.value = false;
					currentTip.value = '⚠️ 弹窗异常，请重试';
				}
			});
		}, 5000)

	}

	// ---------- 点击「否」 ----------
	function handleCancel() {
		// 计算下一个索引（循环）
		const nextIndex = (currentIndex.value + 1) % dialogList.length;
		currentIndex.value = nextIndex;

		// 如果回到第一个，提示循环
		if (nextIndex === 0) {
			currentTip.value = '已循环回到第一个弹窗 🔄';
		} else {
			currentTip.value = `切换到第 ${nextIndex + 1} 个弹窗 ➡️`;
		}

		// 延迟一小段时间再弹出下一个，让用户看到状态变化
		setTimeout(() => {
			showDialog(nextIndex);
		}, 200);
	}

	// ---------- 点击主按钮：启动流程 ----------
	function startFlow() {
		if (isActive.value) {
			uni.showToast({
				title: '流程进行中，请先完成当前弹窗',
				icon: 'none',
				duration: 1500
			});
			return;
		}

		// 重置状态
		currentIndex.value = 0;
		finished.value = false;
		isActive.value = true;
		currentTip.value = '🚀 开始问答，第 1 个弹窗即将弹出...';

		// 延迟一点点弹出第一个弹窗
		setTimeout(() => {
			showDialog(0);
		}, 200);
	}
</script>

<style scoped>
	.container {
		height: calc(90% - env(safe-area-inset-top));
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 40px 24px 32px;
		background: #ffffff;
		border-radius: 24px;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.06);
		max-width: 420px;
		margin: 0 auto;
		min-height: 300px;
	}

	.header {
		text-align: center;
		margin-bottom: 32px;
	}

	.play-video {
		width: 100%;
		margin-top: 20px;
	}

	.title {
		display: block;
		font-size: 22px;
		font-weight: 600;
		color: #1a1a2e;
		margin-bottom: 8px;
	}

	.subtitle {
		display: block;
		font-size: 14px;
		color: #888;
		line-height: 1.5;
	}

	.btn-primary {
		width: 100%;
		padding: 16px 0;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: #fff;
		font-size: 18px;
		font-weight: 500;
		border: none;
		border-radius: 16px;
		cursor: pointer;
		transition: all 0.3s ease;
		box-shadow: 0 8px 24px rgba(102, 126, 234, 0.35);
		letter-spacing: 1px;
		text-align: center;
	}

	.btn-primary:active {
		transform: scale(0.97);
		opacity: 0.9;
	}

	.status-tip {
		margin-top: 24px;
		padding: 12px 16px;
		background: #f8f9fe;
		border-radius: 12px;
		font-size: 13px;
		color: #555;
		border: 1px solid #eef0f8;
		min-height: 44px;
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		text-align: center;
		line-height: 1.6;
	}
</style>
