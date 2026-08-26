const fs = require('fs-extra')
const { execSync } = require('child_process')
const path = require('path')
const glob = require('glob')

const cwd = process.cwd()
const distPath = path.join(cwd, 'dist')

// 按依赖顺序排列：被依赖的包先发布
const publishOrder = [
  '@hap-toolkit-vivo/shared-utils',
  '@hap-toolkit-vivo/compiler',
  '@hap-toolkit-vivo/debugger',
  '@hap-toolkit-vivo/server',
  '@hap-toolkit-vivo/packager',
  '@hap-toolkit-vivo/dsl-xvm',
  'hap-toolkit-vivo'
]

// 根据版本号决定发布 tag：包含 alpha 则发布 alpha，包含 beta 则发布 beta，否则发布 latest
function getPublishTag() {
  const lernaInfo = require(path.join(cwd, 'lerna.json'))
  const version = lernaInfo.version
  if (version.includes('alpha')) {
    return 'alpha'
  }
  if (version.includes('beta')) {
    return 'beta'
  }
  return 'latest'
}

function getTgzName(pkgName) {
  const name = pkgName.replace(/^@/, '').replace('/', '-')
  const files = glob.sync(`${name}-*.tgz`, { cwd: distPath })
  return files.length > 0 ? files[0] : null
}

function publish() {
  if (!fs.existsSync(distPath)) {
    console.error('dist 目录不存在，请先运行 node scripts/pack.js')
    process.exit(1)
  }

  const publishTag = getPublishTag()
  console.log(`========== 开始发布到 npm.vmic.xyz（tag: ${publishTag}） ==========\n`)

  let successCount = 0
  let failCount = 0

  for (const pkgName of publishOrder) {
    const tgzFile = getTgzName(pkgName)
    if (!tgzFile) {
      console.log(`[跳过] ${pkgName} - 未找到对应 tgz 文件`)
      continue
    }

    const tgzPath = path.join(distPath, tgzFile)
    console.log(`[发布] ${pkgName} → ${tgzFile}`)

    try {
      execSync(`npm publish "${tgzPath}" --tag ${publishTag} --registry https://npm.vmic.xyz/`, {
        cwd,
        stdio: [0, 1, 2]
      })
      console.log(`[成功] ${pkgName} 发布完成\n`)
      successCount++
    } catch (err) {
      console.error(`[失败] ${pkgName} 发布失败: ${err.message}\n`)
      failCount++
    }
  }

  console.log('========== 发布结束 ==========')
  console.log(`成功: ${successCount}, 失败: ${failCount}`)
}

publish()
