import { services } from 'fetch-service-parser'
import { message } from 'antd';
import {Entry} from '~/global'

// 请求失败
services.on('error', (err) => {
  let str = '网络错误请重试'
  if(err?.status === 401){
    Entry(err);
  }
  if (typeof err === 'string') {
    str = err
  } else if (err && err.body && err.body.message) {
    str = err.body.message
  } else if (err instanceof Error) {
    str = err.toString()
  } else if (err && err.status === 204) {
    // location = err.headers.get('location')
  }
  message.error(str);
})
