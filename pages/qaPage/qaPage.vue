<template>
	<view class="container">
		<view class="header">
			<text class="title">🧭 引导问答</text>
			<text class="subtitle">点击下方按钮，开始一系列弹窗问答</text>
		</view>

		<button class="btn-primary" @click="startFlow">
			开始问答
		</button>

		<view class="status-tip">
			<text v-if="!isActive && !finished">💡 点击「开始问答」体验循环弹窗</text>
			<text v-else-if="finished">✅ 你选择了「是」，流程已结束！</text>
			<text v-else-if="isActive && currentTip">🔄 {{ currentTip }}</text>
			<text v-else>⏳ 流程进行中…</text>
		</view>
	</view>
</template>

<script setup>
	import {
		ref
	} from 'vue';

	// ---------- 自定义弹窗数据（可随意增删改） ----------
	const dialogList = [{
			title: '🌱 第一步',
			content: '这是第一个弹窗。\n你确定要继续这个旅程吗？'
		},
		{
			title: '🌿 第二步',
			content: '第二个弹窗来啦！\n内容已经完全不同了，还要继续吗？'
		},
		{
			title: '🌸 第三步',
			content: '第三个弹窗 ✨\n你已经坚持到第三步了，真棒！还要继续吗？'
		},
		{
			title: '🌺 第四步',
			content: '第四个弹窗 🌟\n再点「否」就会循环到第一个哦！'
		},
		{
			title: '🏁 第五步（终点站）',
			content: '这是最后一个弹窗啦！\n点「是」结束，点「否」回到第一个重新开始。'
		},
		{
			title: '🎯 额外彩蛋',
			content: '惊喜弹窗！\n你居然又循环到了这里，再点「否」还会继续循环哟~'
		},
		{
			title: '🌈 无限循环',
			content: '只要你不点「是」，\n我就会一直换着花样问你 😄'
		},
	];

	// ---------- 状态 ----------
	const currentIndex = ref(0); // 当前弹窗索引
	const isActive = ref(false); // 是否在流程中
	const finished = ref(false); // 是否已完成（选“是”）
	const currentTip = ref(''); // 底部提示文字

	// ---------- 显示弹窗 ----------
	function showDialog(index) {
		// 边界保护：若索引越界则回到第一个
		if (index >= dialogList.length) {
			currentIndex.value = 0;
			showDialog(0);
			return;
		}

		const dialog = dialogList[index];
		const total = dialogList.length;
		const progress = `第 ${index + 1} / ${total} 个弹窗`;

		// 更新底部提示（显示当前步骤）
		currentTip.value = `正在显示「${dialog.title}」`;

		// 调用 uni-app 原生弹窗
		uni.showModal({
			title: dialog.title,
			content: `${dialog.content}\n\n${progress}`,
			confirmText: '是',
			cancelText: '否',
			success: (res) => {
				if (res.confirm) {
					// 用户点击「是」→ 结束流程
					handleConfirm();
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
	}

	// ---------- 点击「是」 ----------
	function handleConfirm() {
		isActive.value = false;
		finished.value = true;
		currentTip.value = '';
		// 重置索引，方便下次从头开始
		currentIndex.value = 0;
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
		}, 300);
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
		}, 300);
	}
</script>

<style scoped>
	.container {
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
