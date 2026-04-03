const path = require('path')

// 项目根目录
const rootPath = __dirname

// 源码目录
const srcPath = path.resolve(rootPath, 'src/')

module.exports = {
  resolve: {
    alias: {
      '~': srcPath,
      '~~': rootPath
    }
  }
}
