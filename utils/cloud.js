// 超时工具
function withTimeout(promise, ms = 6000) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('云API超时')), ms))
  ])
}

// 分批换取临时链接
async function batchGetTempFileURL(fileIDs) {
  const MAX = 50
  const result = []
  for (let i = 0; i < fileIDs.length; i += MAX) {
    const slice = fileIDs.slice(i, i + MAX)
    const res = await withTimeout(wx.cloud.getTempFileURL({ fileList: slice }))
    result.push(...res.fileList.map(item => item.tempFileURL))
  }
  return result
}

export async function getImageUrls() {
  try {
    // 显式初始化一次（确保上下文正确）
    wx.cloud.init({ env: 'cloud1-d3g291i3c054920de' })

    // 1. 获取 image-list.json 的临时下载链接
    const listRes = await withTimeout(
      wx.cloud.getTempFileURL({
        fileList: ['cloud://cloud1-d3g291i3c054920de.636c-cloud1-d3g291i3c054920de-1461674744/config/image-list.json']
      })
    )
    const listUrl = listRes.fileList[0].tempFileURL

    // 2. 下载 JSON
    const downloadRes = await withTimeout(
      uni.downloadFile({ url: listUrl })
    )
    if (downloadRes.statusCode !== 200) throw new Error('JSON下载失败')

    // 3. 读取并解析
    const fs = wx.getFileSystemManager()
    const dataStr = fs.readFileSync(downloadRes.tempFilePath, 'utf-8')
    const imageFileIDs = JSON.parse(dataStr)

    if (!imageFileIDs.length) return []

    // 4. 换取所有图片临时链接
    const urls = await withTimeout(batchGetTempFileURL(imageFileIDs), 10000)
    return urls
  } catch (e) {
    console.error('获取图片失败', e)
    return []  // 出错时返回空数组，不会让页面崩溃
  }
}
