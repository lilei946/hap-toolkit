const fs = require('fs')
const path = require('path')

if (process.argv.length < 3) {
  console.log('缺少版本号')
  return
}

const version = process.argv[2]

const cwd = process.cwd()

const map = [
  {
    file: './package.json',
    key: ['version']
  },
  {
    file: './lerna.json',
    key: ['version']
  },
  {
    file: './lerna.json',
    key: ['version']
  },
  {
    file: './packages/hap-compiler/package.json',
    key: [
      'version',
      {
        child: 'dependencies',
        key: ['@hap-toolkit-vivo/shared-utils']
      }
    ]
  },
  {
    file: './packages/hap-debugger/package.json',
    key: [
      'version',
      {
        child: 'dependencies',
        key: ['@hap-toolkit-vivo/shared-utils']
      }
    ]
  },
  {
    file: './packages/hap-dsl-xvm/package.json',
    key: [
      'version',
      {
        child: 'dependencies',
        key: [
          '@hap-toolkit-vivo/compiler',
          '@hap-toolkit-vivo/packager',
          '@hap-toolkit-vivo/shared-utils'
        ]
      }
    ]
  },
  {
    file: './packages/hap-packager/package.json',
    key: [
      'version',
      {
        child: 'dependencies',
        key: ['@hap-toolkit-vivo/compiler', '@hap-toolkit-vivo/shared-utils']
      }
    ]
  },
  {
    file: './packages/hap-server/package.json',
    key: [
      'version',
      {
        child: 'dependencies',
        key: [
          '@hap-toolkit-vivo/debugger',
          '@hap-toolkit-vivo/packager',
          '@hap-toolkit-vivo/shared-utils'
        ]
      }
    ]
  },
  {
    file: './packages/hap-shared-utils/package.json',
    key: ['version']
  },
  {
    file: './packages/hap-toolkit/package.json',
    key: [
      'version',
      {
        child: 'dependencies',
        key: [
          '@hap-toolkit-vivo/compiler',
          '@hap-toolkit-vivo/debugger',
          '@hap-toolkit-vivo/dsl-xvm',
          '@hap-toolkit-vivo/packager',
          '@hap-toolkit-vivo/server',
          '@hap-toolkit-vivo/shared-utils'
        ]
      }
    ]
  }
  // {
  //   file: './packages/hap-dev-utils-vivo/package.json',
  //   key: ['version']
  // },
  // {
  //   file: './packages/integration-tests/package.json',
  //   key: ['version', {
  //     child: 'devDependencies',
  //     key: ['hap-dev-utils-vivo', 'hap-toolkit']
  //   }]
  // },
  // {
  //   file: './examples/sample/package.json',
  //   key: ['version', {
  //     child: 'devDependencies',
  //     key: ['hap-dev-utils-vivo', 'hap-toolkit']
  //   }]
  // }
]

console.log('~~ begin ~~')
map.forEach((item) => {
  let { file, key } = item
  file = path.resolve(cwd, file)
  const data = require(file)
  key.forEach((keyItem) => {
    if (typeof keyItem === 'string') {
      data[keyItem] = version
    } else {
      keyItem.key.forEach((dep) => {
        data[keyItem.child][dep] = `workspace:${version}`
      })
    }
  })
  fs.writeFileSync(file, JSON.stringify(data, null, 2))
})
console.log('~~ done ~~')
