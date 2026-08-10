<script>
	export default {
		data() {
			return {
				audio: null,
				audioStatus: {
					playing: false
				},
			};
		},
		onLaunch() {
			// 初始化音频实例
			this.audio = uni.createInnerAudioContext();
			this.audio.src = 'https://web-ext-storage.dcloud.net.cn/doc/uniapp/ForElise.mp3';
			this.audio.loop = true;
			this.audio.onPlay(() => {
				this.audioStatus.playing = true;
			});
			this.audio.onPause(() => {
				this.audioStatus.playing = false;
			});
			this.audio.onEnded(() => {
				this.audioStatus.playing = false;
			});
			this.audio.onError((err) => {
				console.error('音频加载失败', err);
			});
			// 云开发初始化（只做一次）
			wx.cloud.init({
				env: 'cloud1-d3g291i3c054920de'
			})

			// 预加载图片缓存
			this.loadPhotoCache()
			this.loadBabyPhotoCache()

			//视频缓存
			this.loadVideoCache()
		},
		methods: {
			togglePlay() {
				if (this.audioStatus.playing) {
					this.audio.pause();
				} else {
					this.audio.play();
				}
			},
			play() {
				this.audio && this.audio.play();
			},
			pause() {
				this.audio && this.audio.pause();
			},
			async loadPhotoCache() {
				try {
					const res = await wx.cloud.callFunction({
						name: 'getAllPhotoUrls'
					})
					if (res.result.error) {
						console.error('云函数错误:', res.result.error)
						return
					}
					// 存到本地缓存，key 为 'photo_urls'
					wx.setStorageSync('photo_urls', res.result.urls)
					console.log('图片缓存成功，共', res.result.urls.length, '张')
				} catch (e) {
					console.error('调用云函数失败', e)
				}
			},

			async loadBabyPhotoCache() {
				try {
					const res = await wx.cloud.callFunction({
						name: 'getBabyPhotoUrls'
					})
					if (res.result.error) {
						console.error('云函数错误:', res.result.error)
						return
					}
					// 存到本地缓存，key 为 'photo_urls'
					wx.setStorageSync('photo_baby_urls', res.result.urls)
					console.log('图片缓存成功，共', res.result.urls.length, '张')
				} catch (e) {
					console.error('调用云函数失败', e)
				}
			},

			async loadVideoCache() {
				try {
					const res = await wx.cloud.callFunction({
						name: 'getVideoUrls'
					})
					if (res.result.error) {
						console.error('视频云函数错误:', res.result.error)
						return
					}
					wx.setStorageSync('video_urls', res.result.urls)
					console.log('视频链接缓存成功')
				} catch (e) {
					console.error('调用视频云函数失败', e)
				}
			}
		},
		provide() {
			return {
				audioStatus: this.audioStatus,
				toggle: this.togglePlay,
				play: this.play,
				pause: this.pause,
			};
		}
	};
</script>

<style>
	/* 全局样式 */
	page {
		background-color: #f5f0eb;
		font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', sans-serif;
		height: 100%;
	}
</style>
