const { execSync } = require('child_process')
const path = require('path')

if (process.argv.length < 3) {
  console.error('用法: node scripts/release.js <版本号>')
  console.error('示例: node scripts/release.js 2.1.5-alpha.2')
  process.exit(1)
}

const version = process.argv[2]
const root = path.resolve(__dirname, '..')
const scriptsDir = __dirname

const steps = [
  { name: '更新版本号', cmd: `node "${path.join(scriptsDir, 'update.js')}" ${version}` },
  { name: '编译打包', cmd: `node "${path.join(scriptsDir, 'pack.js')}"` },
  { name: '发布到 npm', cmd: `node "${path.join(scriptsDir, 'publish.js')}"` }
]

for (const step of steps) {
  console.log(`\n========== ${step.name} ==========`)
  execSync(step.cmd, {
    cwd: root,
    stdio: [0, 1, 2]
  })
}

console.log('\n========== 全部完成 ==========')
