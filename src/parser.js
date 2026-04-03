import { services } from 'fetch-service-parser'
import {Entry} from '~/global'
import { Decrypt } from "~/utils/cryptoTool";

export function requestParser (option) {
  let oldParseResponse = res => res
  const { crypto = false } = option

  if (!option.headers) {
    option.headers = {}
  }

  if (option.parseResponse) {
    oldParseResponse = option.parseResponse
  }

  option.parseResponse = res => {
    if (res && res.body && res.body.code && res.body.code === 401 || res?.code === 401) {
      Entry();
      return;
    }
    if(crypto&&res&&res.body){
      try {
        if(res.body.data){
          res.body.data = Decrypt(res.body.data)
        }else{
          res.body = Decrypt(res.body)
        }
      }catch (e) {
        throw e;
      }
    }

    if (option.useOrigin) {
      return oldParseResponse(res)
    } else if (res && res.success) {
      return oldParseResponse(res.body)
    } else if (res && res.body && res.body.code && res.body.code === 307) {
      let url = res.body.message
      let curUrl = window.location.href
      curUrl = encodeURIComponent(curUrl)
      url = `${url}${curUrl}`
      window.location.replace(url)
    } else {
      if (res.body && res.body.message) {
        throw res.body.message
      } else {
        throw String('网络错误')
      }
    }

  }

  return services.parseRequest(option)
}
