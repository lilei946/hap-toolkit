const fs = require('fs-extra')
const { execSync } = require('child_process')
const path = require('path')
const glob = require('glob')
const del = require('del')
console.log('将临时修改各个模块的 package.json')

const cwd = process.cwd()
const distPath = path.join(cwd, 'dist')
const time = getTime()
let version

function add0(m) {
  return m < 10 ? '0' + m : m
}
function getTime() {
  const time = new Date()
  const m = time.getMonth() + 1
  const d = time.getDate()
  const h = time.getHours()
  const mm = time.getMinutes()
  return `${add0(m)}${add0(d)}${add0(h)}${add0(mm)}`
}

function getPackageJsonFiles() {
  let files = []
  try {
    files = glob.sync('packages/*/package.json', {
      cwd: path.resolve(__dirname, '..')
    })
  } catch (err) {
    console.error(err)
    process.exit(1)
  }
  return files
}

// 临时修改依赖指向：npm pack 前改为版本号，pack 后恢复 workspace
function convert(toVersion, dot) {
  const files = getPackageJsonFiles()
  const pkgNames = files.map((file) => require('../' + file).name)
  files.forEach((file) => {
    const pkgInfo = require('../' + file)
    pkgNames.forEach((pkgName) => {
      version = pkgInfo.version
      if (pkgInfo.dependencies && pkgInfo.dependencies[pkgName]) {
        // same version
        pkgInfo.dependencies[pkgName] = toVersion
          ? `^${pkgInfo.version}`
          : `workspace:${pkgInfo.version}`
      }
      if (pkgInfo.devDependencies && pkgInfo.devDependencies[pkgName]) {
        // same version
        pkgInfo.devDependencies[pkgName] = toVersion
          ? `^${pkgInfo.version}`
          : `workspace:${pkgInfo.version}`
      }
    })

    fs.writeFileSync(file, JSON.stringify(pkgInfo, null, 2) + '\n')
  })
}

function getTgzName(pkgName, pkgVersion) {
  pkgName = pkgName.replace(/^@/, '').replace('/', '-')
  return `${pkgName}-${pkgVersion}.tgz`
}

// 把 npm pack 产物移动到 dist 文件夹
function move(dot) {
  const files = getPackageJsonFiles()
  files.forEach((file) => {
    const pkgInfo = require('../' + file)
    const tgzName = getTgzName(pkgInfo.name, pkgInfo.version)
    const src = path.join(process.cwd(), file, '../', tgzName)
    const dest = path.resolve(distPath, tgzName)
    if (fs.existsSync(src)) {
      fs.moveSync(src, dest, { overwrite: true })
      console.log(`移动文件: ${path.relative(cwd, src)} 到 ${path.relative(cwd, dest)}`)
    } else {
      console.log(`找不到文件: ${src}`)
    }
  })
}

function npmpack(dot) {
  convert(true, dot)
  // del.sync([
  //   path.resolve(cwd, 'packages/*/*.js.map'),
  //   path.resolve(cwd, 'packages/*/lib/*.js.map'),
  //   path.resolve(cwd, 'packages/*/lib/*/*.js.map'),
  //   path.resolve(cwd, 'packages/*/lib/*/*/*.js.map')
  // ])
  execSync('npx lerna exec "npm pack"', {
    cwd: path.resolve(__dirname, '..'),
    stdio: [0, 1, 2]
  })
  convert(false, dot)
}

function zip(dot) {
  let name = `hap-toolkit-${version}`
  if (dot !== '.') {
    name += '-double'
  }
  name += '.zip'
  execSync(`zip -q -r ${name} ./dist`)
  console.log('~~ 打包成功 ~~')
}

function start(dot) {
  npmpack(dot)
  move(dot)
  zip(dot)
}

del([distPath]).then(() => {
  // 编译前置：重新构建 lib/，确保产物引用最新的源码与包名
  console.log('========== 开始编译 ==========')
  execSync('npm run build', {
    cwd: path.resolve(__dirname, '..'),
    stdio: [0, 1, 2]
  })
  console.log('========== 编译完成 ==========\n')

  fs.mkdir(distPath, () => {
    start('.')
    start('..')
  })
})
