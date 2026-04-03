const path = require('path')
const moment = require('moment')

// 项目根目录
const rootPath = __dirname

// 源码目录
const srcPath = path.resolve(rootPath, 'src/')

const UploadJSSWebpackPlugin = require('@jd/jss-upload-dist-webpack-plugin')
const DuccPublishWebpackPlugin = require('@jd/ducc-publish-webpack-plugin2')

const buildVersion = `${moment().format('YYYYMMDDHHmmss')}`
console.log('buildVersion:', buildVersion)

const IS_TEST = process.env.envConfig === 'dev'
const IS_PROD = process.env.NODE_ENV === 'production'

const duccEnvName = process.env.envConfig == 'prod' ? 'production' : (process.env.envConfig == 'saas'?'pre-test':'prerelease')

console.log(process.env.NODE_ENV,'process.env.NODE_ENV')
const testDuccConfig = IS_TEST ? {
    appName: 'recruit.jd.com',
    namespace: 'recruit.jd.com',
    configurationName: 'jd-campus-gw',
    host: 'test.ducc-api.jd.local',
    envName: 'pro',
} : {
    appName: 'jdos_jd-official-campus',
    namespace: 'jd_campus',
    configurationName: 'switch',
    host: 'ducc-api.jd.local',
    envName: duccEnvName,
}
// 主题色，红
const primaryColor = '#EA1C1C'

const proxyConf = {
  // target: 'http://test.campus.jd.com/',  // 测试环境
  target: 'https://campus-pre.jd.com/', // 预发环境
  // target: 'https://campus.jd.com/', // 线上环境
  secure: true,
  changeOrigin: true,
  logLevel: 'debug',
  cookieDomainRewrite: {
      'jd.com': 'localhost'
  }
}

let devConf = process.env.NODE_ENV == 'development' ? {
  proxy: {
    '/manage': proxyConf,
    '/api': proxyConf,
    '/loginOut': proxyConf,
    '/web': proxyConf,
    '/uploadFile': proxyConf,
  }
} : {}

const updateKeys = ['app.pc.front.version'];

export default {
  plugins: [
    ['umi-plugin-react', {
      dva: {
        immer: true,
      },
      routes: {
        exclude: [/(models|components|containers|api|apis|routes)\//],
      },
      antd: true,
      locale: {
        default: 'zh-CN',
        antd: true
      },
      // hd: true,
      chunks: ['vendors', 'umi']
    }]
  ],
  history: 'hash',
  publicPath: `//storage.360buyimg.com/public.wechat.resume/web/official/${buildVersion}/`,
  mountElementId: 'root',
  theme: {
    "@primary-color": primaryColor,
    "brand-primary": primaryColor,
  },
  externals: {
    "react": "window.React",
    "xlsx": "window.XLSX",
    "react-dom": "window.ReactDOM"
  },
  alias: {
    '~': srcPath,
    '~~': rootPath
  },
  targets: {
    ie: 9,
  },
  ...devConf,
  chainWebpack(config, { webpack }) {
    config.optimization.splitChunks({
      cacheGroups: {
        vendors: {
          name: 'vendors',
          chunks: 'all',
          test: /[\\/]node_modules[\\/]/,
        }
      },
    })
    config.when(IS_PROD, config => {
      config.plugin('jss').use(UploadJSSWebpackPlugin, [{
        folderPath: `web/official/${buildVersion}`,
        bucketName: "public.wechat.resume",
      }])

      config.plugin('ducc').use(DuccPublishWebpackPlugin, [{
        ...testDuccConfig,
        customUpdate: (ducc) => {
          return ducc.getEnvironment().then(env => {
              return Promise.all(updateKeys.map(key => env.updateProfileItem({
                  key,
                  value: buildVersion
              }))).then(() => env)
          }).then(env => {
               return env.publishKeys({
                 versionName: "v1",
                 message: "",
                 keys: updateKeys,
               });
          })
        }
      }])
    })
  },
  define: {
    'process.env.envConfig': process.env.envConfig,
  }
}
