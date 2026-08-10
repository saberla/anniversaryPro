const fs = require('fs')
const path = require('path')

// 👇 这里改成你的前缀（从云存储复制过来）
const PREFIX = 'cloud://cloud1-d3g291i3c054920de.636c-cloud1-d3g291i3c054920de-1461674744/baby/'

// 读取本地 static/imgs 文件夹下所有图片文件名
const imgDir = path.join(__dirname, 'static', 'imgs/baby')
const files = fs.readdirSync(imgDir).filter(f => /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(f))

// 拼出所有 fileID
const fileIDs = files.map(file => PREFIX + file)

// 写入 baby-image-list.json
fs.writeFileSync(path.join(__dirname, 'baby-image-list.json'), JSON.stringify(fileIDs, null, 2))

console.log(`✅ 成功生成 baby-image-list.json，共 ${fileIDs.length} 张图片`)
