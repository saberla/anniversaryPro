<template>
	<view class="page-container">
		<!-- 标题区域 -->
		<view class="title-section">
			<text class="title-icon">🍽️</text>
			<text class="title-text">今天吃什么？</text>
			<text class="title-text">我来帮你决定！</text>
			<text class="title-sub">210种美食 · 随机{{displayCount}}选1</text>
		</view>

		<!-- 转盘容器 -->
		<view class="wheel-wrapper">
			<!-- CSS固定指针（覆盖在Canvas上方） -->
			<view class="pointer-fixed">
				<view class="pointer-triangle"></view>
				<view class="pointer-dot"></view>
			</view>
			<!-- Canvas转盘 -->
			<canvas type="2d" id="wheelCanvas" class="wheel-canvas" :style="canvasStyle" @tap="onCanvasTap"></canvas>
		</view>

		<!-- 按钮组 -->
		<view class="btn-section">
			<view class="btn-row">
				<button class="btn btn-refresh" :disabled="isSpinning" @tap="onRefresh">
					🔄 换一批
				</button>
				<button class="btn btn-spin" :disabled="isSpinning" @tap="onSpin">
					🎯 {{ isSpinning ? '旋转中...' : '开始旋转' }}
				</button>
			</view>
		</view>

		<!-- 提示信息 -->
		<view class="info-tip">
			<view class="footer">Made with 💖</view>
			<view class="footer">😘😘😘</view>
		</view>

		<!-- 结果弹窗 -->
		<view v-if="showResult" class="modal-overlay" @tap="closeResult">
			<view class="modal-card" @tap.stop>
				<view class="modal-emoji">🎉</view>
				<view class="modal-title">命运的抉择</view>
				<view class="modal-dish-name">{{ resultDish }}</view>
				<view class="modal-tagline">{{ randomTagline }}</view>
				<view class="modal-btns">
					<button class="modal-btn modal-btn-again" @tap="onSpinAgain">🔄 再转一次</button>
					<button class="modal-btn modal-btn-close" @tap="closeResult">👌 就它了</button>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
	import {
		ref,
		reactive,
		computed,
		getCurrentInstance,
		onUnmounted
	} from 'vue';
	import {
		onLoad,
		onShow,
		onReady
	} from '@dcloudio/uni-app'

	// ==================== 菜品库 ====================
	const allDishes = [
		// 中式主食 (20)
		'麻辣香锅', '馒头', '花卷', '包子', '饺子', '馄饨', '面条', '炒面', '汤面', '拌面',
		'油条', '豆浆', '豆腐脑', '煎饼果子', '手抓饼', '肉夹馍', '粽子', '烧饼', '葱油饼', '鸡蛋灌饼',
		// 中式炒菜 (40)
		'宫保鸡丁', '鱼香肉丝', '回锅肉', '麻婆豆腐', '红烧肉', '糖醋排骨', '水煮鱼', '酸菜鱼',
		'辣子鸡', '东坡肉', '红烧狮子头', '糖醋里脊', '京酱肉丝', '葱爆羊肉', '锅包肉', '地三鲜',
		'干煸豆角', '鱼香茄子', '蒜蓉西兰花', '蚝油生菜', '土豆炖牛肉', '西红柿炒蛋', '青椒肉丝',
		'蒜苔炒肉', '韭黄炒蛋', '木须肉', '溜肉段', '红烧排骨', '剁椒鱼头', '清蒸鲈鱼', '干锅花菜',
		'酸辣土豆丝', '家常豆腐', '啤酒鸭', '可乐鸡翅', '椒盐虾', '葱油鸡', '白切鸡', '夫妻肺片',
		// 中式汤羹 (10)
		'番茄蛋汤', '紫菜蛋花汤', '酸辣汤', '排骨汤', '鸡汤', '牛肉汤', '冬瓜排骨汤', '玉米排骨汤',
		'银耳莲子羹', '胡辣汤',
		// 中式面食 (20)
		'兰州拉面', '炸酱面', '热干面', '刀削面', '担担面', '重庆小面', '阳春面', '葱油拌面',
		'油泼面', 'biangbiang面', '臊子面', '冷面', '牛肉板面', '安徽板面', '烩面', '炒河粉',
		'干炒牛河', '桂林米粉', '螺丝粉', '过桥米线',
		// 米饭系列 (10)
		'蛋炒饭', '扬州炒饭', '盖浇饭', '煲仔饭', '卤肉饭', '黄焖鸡米饭', '咖喱饭', '石锅拌饭',
		'腊味煲仔饭', '芝士焗饭',
		// 中式小吃夜宵 (20)
		'麻辣烫', '串串香', '烧烤', '烤鱼', '小龙虾', '臭豆腐', '烤冷面', '铁板鱿鱼',
		'章鱼小丸子', '关东煮', '炸串', '煎饼', '肉松小贝', '鸡蛋仔', '糖葫芦', '炒年糕',
		'炸鸡排', '盐酥鸡', '烤面筋', '狼牙土豆',
		// 火锅类 (10)
		'火锅', '涮羊肉', '毛肚火锅', '鸳鸯火锅', '番茄火锅', '麻辣香锅', '菌汤火锅', '潮汕牛肉火锅',
		'羊蝎子火锅', '寿喜烧',
		// 西式快餐 (20)
		'汉堡', '芝士汉堡', '披萨', '意大利面', '炸鸡', '薯条', '热狗', '三明治', '沙拉',
		'牛排', '烤鸡', '墨西哥卷饼', '焗饭', '奶油蘑菇汤', '凯撒沙拉', '田园沙拉', '炸鱼薯条',
		'烤玉米', '洋葱圈', '鸡肉卷',
		// 日韩料理 (20)
		'寿司', '刺身', '日式拉面', '乌冬面', '天妇罗', '照烧鸡饭', '味噌汤', '韩式烤肉',
		'泡菜汤', '紫菜包饭', '日式咖喱饭', '鳗鱼饭', '大阪烧', '章鱼烧', '石锅拌饭', '大酱汤',
		'韩式炸鸡', '冷荞麦面', '亲子丼', '牛丼',
		// 东南亚及异国 (20)
		'越南河粉', '泰式咖喱', '冬阴功汤', '海南鸡饭', '肉骨茶', '印尼炒饭', '芒果糯米饭',
		'沙爹肉串', '绿咖喱鸡', '菠萝饭', '马来炒粿条', '印度飞饼', '咖喱角', '土耳其烤肉',
		'摩洛哥炖菜', '塔吉锅', '俄式红菜汤', '西班牙海鲜饭', '意大利千层面', '墨西哥塔可',
		// 甜品饮品 (10)
		'冰淇淋', '芒果布丁', '双皮奶', '杨枝甘露', '烧仙草', '奶茶', '水果捞', '西米露',
		'提拉米苏', '芝士蛋糕',
		// 额外添加至210种 (已足够)
		'烤全羊', '北京烤鸭', '叫花鸡', '东坡肘子', '龙井虾仁', '蟹黄豆腐', '蒜蓉粉丝虾', '干煸四季豆',
		'蚂蚁上树', '毛血旺', '酸汤肥牛', '溜肥肠', '爆炒猪肝', '辣炒蛤蜊', '葱姜炒蟹', '椒盐皮皮虾'
	]

	const displayCount = 90 // 转盘展示数量
	const wheelItems = ref([])

	// ==================== 响应式数据 ====================
	const showResult = ref(false)
	const resultDish = ref('')
	const isSpinning = ref(false)
	const currentRotation = ref(0)
	const randomTagline = ref('')
	const taglines = [
		'就是它了！', '口水直流~', '胃在欢呼！', '别犹豫，下单吧！',
		'这道菜绝对美味', '今天运气真棒！', '吃饱才有力气减肥', '命运的完美安排',
		'美食不可辜负', '你的胃说了算', '吃好喝好快乐加倍', '神之选择！'
	]

	// Canvas相关（非响应式）
	let canvasNode = null
	let ctx = null
	let canvasWidth = 0
	let canvasHeight = 0
	let centerX = 0
	let centerY = 0
	let wheelRadius = 0
	let dpr = 1
	let animationId = null
	let animationStartTime = 0
	let animationDuration = 0
	let startRotation = 0
	let totalSpinRotation = 0
	let cachedColors = []

	const DISPLAY_SIZE = 320 // 逻辑像素
	const canvasStyle = computed(() => `width: ${DISPLAY_SIZE}px; height: ${DISPLAY_SIZE}px;`)

	// ==================== 工具函数 ====================
	function pickRandom(arr, n) {
		const shuffled = [...arr]
		for (let i = shuffled.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
		}
		return shuffled.slice(0, n)
	}

	function getRandomTagline() {
		return taglines[Math.floor(Math.random() * taglines.length)]
	}

	// 工具：HSL 转 RGB 字符串
	function hslToRgb(h, s, l) {
		h = h % 360
		s = s / 100
		l = l / 100
		const c = (1 - Math.abs(2 * l - 1)) * s
		const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
		const m = l - c / 2
		let r, g, b
		if (h < 60) {
			r = c;
			g = x;
			b = 0
		} else if (h < 120) {
			r = x;
			g = c;
			b = 0
		} else if (h < 180) {
			r = 0;
			g = c;
			b = x
		} else if (h < 240) {
			r = 0;
			g = x;
			b = c
		} else if (h < 300) {
			r = x;
			g = 0;
			b = c
		} else {
			r = c;
			g = 0;
			b = x
		}
		const to255 = (val) => Math.round((val + m) * 255)
		return `rgb(${to255(r)}, ${to255(g)}, ${to255(b)})`
	}

	// 动态生成50种扇区颜色
	function generateColors(count) {
		const baseHue = 300
		const colors = []
		for (let i = 0; i < count; i++) {
			const hue = (baseHue + (i * 360) / count) % 360
			colors.push(hslToRgb(hue, 70, 65))
		}
		return colors
	}

	// ==================== Canvas初始化 ====================
	function initCanvas() {
		const query = uni.createSelectorQuery()
		query.select('#wheelCanvas')
			.fields({
				node: true,
				size: true
			})
			.exec((res) => {
				if (!res[0] || !res[0].node) {
					console.error('Canvas节点获取失败')
					return
				}
				canvasNode = res[0].node
				ctx = canvasNode.getContext('2d')
				const sysInfo = uni.getSystemInfoSync()
				dpr = Math.min(sysInfo.pixelRatio || 2, 2)
				canvasWidth = DISPLAY_SIZE * dpr
				canvasHeight = DISPLAY_SIZE * dpr
				canvasNode.width = canvasWidth
				canvasNode.height = canvasHeight
				ctx.scale(dpr, dpr)
				centerX = DISPLAY_SIZE / 2
				centerY = DISPLAY_SIZE / 2
				wheelRadius = DISPLAY_SIZE / 2 - 12
				// 初始加载
				wheelItems.value = pickRandom(allDishes, displayCount)
				cachedColors = generateColors(displayCount)
				drawWheel(currentRotation.value)
			})
	}

	// ==================== 绘制转盘 ====================
	function drawWheel(rotation) {
		if (!ctx) return
		const cx = centerX
		const cy = centerY
		const r = wheelRadius
		const items = wheelItems.value
		const count = items.length
		const sliceAngle = (2 * Math.PI) / count

		ctx.clearRect(0, 0, DISPLAY_SIZE, DISPLAY_SIZE)

		// 外圈装饰
		ctx.save()
		ctx.beginPath()
		ctx.arc(cx, cy, r + 4, 0, Math.PI * 2)
		ctx.strokeStyle = '#C8956C'
		ctx.lineWidth = 5
		ctx.stroke()
		ctx.restore()

		// 绘制扇区
		for (let i = 0; i < count; i++) {
			const startAngle = i * sliceAngle + rotation
			const endAngle = (i + 1) * sliceAngle + rotation
			const midAngle = startAngle + sliceAngle / 2

			// 扇区
			ctx.save()
			ctx.beginPath()
			ctx.moveTo(cx, cy)
			ctx.arc(cx, cy, r, startAngle, endAngle)
			ctx.closePath()
			ctx.fillStyle = cachedColors[i]
			ctx.fill()
			ctx.strokeStyle = 'rgba(255,255,255,0.4)'
			ctx.lineWidth = 0.8
			ctx.stroke()
			ctx.restore()

			// 文字（适应50个扇区的小尺寸）
			ctx.save()
			ctx.translate(cx, cy)
			ctx.rotate(midAngle)
			const name = items[i]
			// 动态计算字体大小：扇区多时字体更小
			const fontSize = count > 30 ? 7 : 11
			ctx.font = `bold ${fontSize}px sans-serif`
			ctx.textAlign = 'center'
			ctx.textBaseline = 'middle'
			const textRadius = r * 0.75 // 文字放在半径中间偏外
			// 白色描边增强可读性
			ctx.strokeStyle = 'rgba(255,255,255,0.8)'
			ctx.lineWidth = 2.5
			ctx.strokeText(name, textRadius, 0)
			ctx.fillStyle = '#1e272e'
			ctx.fillText(name, textRadius, 0)
			ctx.restore()
		}

		// 中心装饰
		ctx.save()
		ctx.beginPath()
		ctx.arc(cx, cy, 20, 0, 2 * Math.PI)
		const grad = ctx.createRadialGradient(cx - 4, cy - 4, 4, cx, cy, 28)
		grad.addColorStop(0, '#fff')
		grad.addColorStop(0.7, '#f0f0f0')
		grad.addColorStop(1, '#ccc')
		ctx.fillStyle = grad
		ctx.fill()
		ctx.strokeStyle = '#C8956C'
		ctx.lineWidth = 2
		ctx.stroke()
		ctx.fillStyle = '#e74c3c'
		ctx.font = 'bold 14px sans-serif'
		ctx.textAlign = 'center'
		ctx.textBaseline = 'middle'
		ctx.fillText('GO', cx, cy)
		ctx.restore()
	}

	// ==================== 事件处理 ====================
	function onCanvasTap(e) {
		if (isSpinning.value) return
		const x = e.detail?.x
		const y = e.detail?.y
		if (x == null || y == null) return
		const dist = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2)
		if (dist <= 32) { // 点击中心GO按钮
			startSpin()
		}
	}

	function onSpin() {
		if (isSpinning.value) return
		startSpin()
	}

	function startSpin() {
		if (isSpinning.value || wheelItems.value.length === 0) return
		isSpinning.value = true
		showResult.value = false

		const sliceAngle = (2 * Math.PI) / wheelItems.value.length
		const circles = 6 + Math.floor(Math.random() * 6) // 6-11圈
		const randomOffset = (Math.random() * 0.7 + 0.15) * sliceAngle
		const microOffset = Math.random() * 0.1 * sliceAngle
		totalSpinRotation = circles * 2 * Math.PI + randomOffset + microOffset
		startRotation = currentRotation.value
		animationDuration = 3200 + Math.random() * 1000

		animationStartTime = Date.now()
		animateSpin()
	}

	function animateSpin() {
		const elapsed = Date.now() - animationStartTime
		if (elapsed >= animationDuration) {
			// 动画结束
			currentRotation.value = (startRotation + totalSpinRotation) % (2 * Math.PI)
			drawWheel(currentRotation.value)
			isSpinning.value = false
			// 计算结果
			const pointerAngle = (3 * Math.PI) / 2 // 12点方向
			const sliceAngle = (2 * Math.PI) / wheelItems.value.length
			let angle = pointerAngle - currentRotation.value
			angle = ((angle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
			const idx = Math.floor(angle / sliceAngle) % wheelItems.value.length
			resultDish.value = wheelItems.value[idx]
			randomTagline.value = getRandomTagline()
			try {
				uni.vibrateShort({
					type: 'medium'
				})
			} catch (e) {}
			setTimeout(() => {
				showResult.value = true
			}, 400)
			animationId = null
			return
		}
		const t = elapsed / animationDuration
		const easeOut = 1 - Math.pow(1 - t, 3)
		const angle = (startRotation + totalSpinRotation * easeOut) % (2 * Math.PI)
		currentRotation.value = angle
		drawWheel(angle)
		// ★ 关键修复：使用canvas节点的requestAnimationFrame
		if (canvasNode && canvasNode.requestAnimationFrame) {
			animationId = canvasNode.requestAnimationFrame(animateSpin)
		} else {
			// 降级方案（基本不会触发）
			animationId = setTimeout(() => animateSpin(), 16)
		}
	}

	function onRefresh() {
		if (isSpinning.value) {
			uni.showToast({
				title: '旋转中，请稍候',
				icon: 'none'
			})
			return
		}
		showResult.value = false
		wheelItems.value = pickRandom(allDishes, displayCount)
		cachedColors = generateColors(displayCount)
		drawWheel(currentRotation.value)
		try {
			uni.vibrateShort({
				type: 'light'
			})
		} catch (e) {}
	}

	function closeResult() {
		showResult.value = false
	}

	function onSpinAgain() {
		showResult.value = false
		cachedColors = generateColors(displayCount)
		wheelItems.value = pickRandom(allDishes, displayCount)
		drawWheel(currentRotation.value)
		setTimeout(() => startSpin(), 350)
	}

	// ==================== 生命周期 ====================
	onReady(() => {
		setTimeout(() => initCanvas(), 150)
	})

	onUnmounted(() => {
		if (animationId) {
			if (canvasNode && canvasNode.cancelAnimationFrame) {
				canvasNode.cancelAnimationFrame(animationId)
			} else {
				clearTimeout(animationId)
			}
		}
	})
</script>

<style lang="scss" scoped>
	.footer {
		font-size: 12px;
		color: #b48a9a;
		margin-top: 8px;
		letter-spacing: 1px;
	}

	.page-container {
		min-height: 100vh;
		background: linear-gradient(180deg, #FFF8F0 0%, #FFF3E6 30%, #FFECD6 100%);
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 30rpx 20rpx 60rpx;
		box-sizing: border-box;
	}

	.title-section {
		text-align: center;
		margin-bottom: 30rpx;
	}

	.title-icon {
		font-size: 60rpx;
		display: block;
	}

	.title-text {
		font-size: 44rpx;
		font-weight: bold;
		color: #4a3728;
		display: block;
		margin-top: 8rpx;
		letter-spacing: 4rpx;
	}

	.title-sub {
		font-size: 24rpx;
		color: #a0806c;
		display: block;
		margin-top: 6rpx;
	}

	.wheel-wrapper {
		position: relative;
		width: 640rpx;
		height: 640rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.pointer-fixed {
		position: absolute;
		top: -10rpx;
		left: 50%;
		transform: translateX(-50%);
		z-index: 10;
		display: flex;
		flex-direction: column;
		align-items: center;
		pointer-events: none;
	}

	.pointer-triangle {
		width: 0;
		height: 0;
		border-left: 24rpx solid transparent;
		border-right: 24rpx solid transparent;
		border-top: 44rpx solid #e74c3c;
		filter: drop-shadow(0 4rpx 6rpx rgba(0, 0, 0, 0.25));
	}

	.pointer-dot {
		width: 12rpx;
		height: 12rpx;
		background: #fff;
		border-radius: 50%;
		margin-top: -36rpx;
		border: 3rpx solid #c0392b;
		box-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.2);
	}

	.wheel-canvas {
		width: 640rpx;
		height: 640rpx;
		border-radius: 50%;
		box-shadow: 0 12rpx 40rpx rgba(0, 0, 0, 0.18), 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
	}

	.btn-section {
		margin-top: 40rpx;
		width: 100%;
		max-width: 640rpx;
	}

	.btn-row {
		display: flex;
		gap: 24rpx;
		justify-content: center;
	}

	.btn {
		flex: 1;
		max-width: 280rpx;
		height: 88rpx;
		border-radius: 44rpx;
		font-size: 30rpx;
		font-weight: bold;
		display: flex;
		align-items: center;
		justify-content: center;
		border: none;
		transition: all 0.2s ease;

		&:active {
			transform: scale(0.95);
			opacity: 0.85;
		}

		&[disabled] {
			opacity: 0.55;
			transform: none;
		}
	}

	.btn-refresh {
		background: #fff;
		color: #4a3728;
		border: 3rpx solid #e0d0c0;
		box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
	}

	.btn-spin {
		background: linear-gradient(135deg, #ff6b6b, #e74c3c);
		color: #fff;
		box-shadow: 0 6rpx 24rpx rgba(231, 76, 60, 0.35);
		letter-spacing: 2rpx;
	}

	.info-tip {
		margin-top: 30rpx;
		text-align: center;
		font-size: 24rpx;
		color: #b8a090;
	}

	.modal-overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.55);
		z-index: 1000;
		display: flex;
		align-items: center;
		justify-content: center;
		animation: fadeIn 0.25s ease;
	}

	.modal-card {
		background: #fff;
		border-radius: 32rpx;
		padding: 50rpx 40rpx 40rpx;
		width: 560rpx;
		max-width: 90vw;
		text-align: center;
		box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.25);
		animation: popIn 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275);
	}

	.modal-emoji {
		font-size: 80rpx;
		margin-bottom: 10rpx;
	}

	.modal-title {
		font-size: 30rpx;
		color: #999;
		margin-bottom: 16rpx;
	}

	.modal-dish-name {
		font-size: 50rpx;
		font-weight: bold;
		color: #e74c3c;
		margin-bottom: 12rpx;
		letter-spacing: 4rpx;
	}

	.modal-tagline {
		font-size: 28rpx;
		color: #666;
		margin-bottom: 36rpx;
		font-style: italic;
	}

	.modal-btns {
		display: flex;
		gap: 20rpx;
		justify-content: center;
	}

	.modal-btn {
		flex: 1;
		height: 80rpx;
		border-radius: 40rpx;
		font-size: 28rpx;
		font-weight: bold;
		border: none;
		display: flex;
		align-items: center;
		justify-content: center;

		&:active {
			transform: scale(0.94);
			opacity: 0.8;
		}
	}

	.modal-btn-again {
		background: linear-gradient(135deg, #ff6b6b, #e74c3c);
		color: #fff;
		box-shadow: 0 4rpx 16rpx rgba(231, 76, 60, 0.3);
	}

	.modal-btn-close {
		background: #f5f5f5;
		color: #555;
		border: 2rpx solid #e0e0e0;
	}

	@keyframes fadeIn {
		from {
			opacity: 0;
		}

		to {
			opacity: 1;
		}
	}

	@keyframes popIn {
		from {
			opacity: 0;
			transform: scale(0.75) translateY(30rpx);
		}

		to {
			opacity: 1;
			transform: scale(1) translateY(0);
		}
	}
</style>
