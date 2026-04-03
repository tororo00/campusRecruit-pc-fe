import './regist'
import moment from 'moment'
import 'moment/locale/zh-cn'
import { NEW_LOGIN_URL, LOGIN_URL, M_MAIN_DOMAIN, LOGIN_DOMAIN } from '~/constrants'
import { convertProvinceCity } from "~/utils";
moment.locale('zh-cn')
// 解析Url参数
export const urlParams = (location) => {
  let str = location.href.includes('?')
    && location.href.split('?')[1]
    || null // 获取url中"?"符后的字串
  let theRequest = {}
  if (str) {
    let strs = str.split('&')
    for (var i = 0; i < strs.length; i++) {
      theRequest[strs[i].split('=')[0]] = unescape(strs[i].split('=')[1])
    }
  }
  return theRequest
}

// base64 转 Blob
export const dataURItoBlob = (dataURI) => {
  var byteString = atob(dataURI.split(',')[1])
  var mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0]
  var ab = new ArrayBuffer(byteString.length)
  var ia = new Uint8Array(ab)
  for (var i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i)
  }
  return new Blob([ab], { type: mimeString })
}

export function getImageBlob (url) {
  const xhr = new XMLHttpRequest()
  xhr.open('GET', url, true)
  xhr.responseType = 'blob'

  return new Promise((resolve, reject) => {
    xhr.onload = function () {
      if (parseInt(this.status, 10) === 200) {
        resolve(URL.createObjectURL(this.response))
      }
    }
    xhr.send()
  })
}

export function getImage (e) {
  const img = new Image()

  return new Promise((resolve, reject) => {
    img.src = e
    img.onload = function () {
      resolve(img)
    }
    img.onerror = function (err) {
      reject(err)
    }
  })
}

// 设置cookie, 支持域名、路径参数
export function setCookie (name, value, expires, domain, path = '/') {
  let cookieText = encodeURIComponent(name) + '=' + encodeURIComponent(value)
  if (expires instanceof Date) {
    cookieText += '; expires=' + expires.toUTCString()
  }
  if (domain) {
    cookieText += '; domain=' + domain
  }
  // 强制添加路径参数，默认为根路径
  cookieText += '; path=' + path
  document.cookie = cookieText
}

// 获取cookie
export function getCookie (name) {
  let cookieArr = document.cookie.split('; ')
  for (let i = 0; i < cookieArr.length; i++) {
    let cookiePair = cookieArr[i].split('=')
    if (name === cookiePair[0]) {
      return decodeURIComponent(cookiePair[1])
    }
  }
  return null
}

// 移除cookie, 支持复杂域名场景下的深度清理
export function removeCookie (name, domain) {
  const expiration = new Date(0);

  const getMainDomain = (subDomain) => {
    const parts = subDomain.split('.');
    if (parts.length > 2) return '.' + parts.slice(-2).join('.');
    return subDomain.startsWith('.') ? subDomain : '.' + subDomain;
  };

  if (domain) {
      setCookie(name, '', expiration, domain);
      const mainDomain = getMainDomain(domain);
      setCookie(name, '', expiration, mainDomain);
      setCookie(name, '', expiration, mainDomain.substring(1)); // 兼容无前缀域名

    // 尝试不带前缀的域名（部分浏览器特殊处理）
    if (domain.startsWith('.')) {
        setCookie(name, '', expiration, domain.substring(1));
    }
  } else {
    // 未指定域名时的全路径删除
      setCookie(name, '', expiration, null);
  }
}

export function Entry (err={}) {
  const ssoLoginUrls = ['/manage/internalRecommend/recommendCode','/manage/getOrganization','/manage/internalRecommend/recommendList']
  const requestUrl = err?.url||''
  let url = requestUrl && ssoLoginUrls.some(item => requestUrl.includes(item)) ? 'https://ssa.jd.com/sso/login?ReturnUrl=' : `${LOGIN_DOMAIN}/?ReturnUrl=`
  let curUrl = window.location.href
  curUrl = encodeURIComponent(curUrl)
  url = `${url}${curUrl}`
  window.location.replace(url)
}

export function EntryMobile () {
  //  let url = M_MAIN_DOMAIN + '/m/pages/login/jd?returnUrl='
  let url = 'https://plogin.m.jd.com/user/login.action?appid=1206&wxautologin=false&returnurl='
  let curUrl = window.location.href
  curUrl = encodeURIComponent(curUrl)
  url = `${url}${curUrl}`
  window.location.replace(url)
}

export function transferCity (text, maxNum) {
  if (text) {
    text = text.split('/')
    text.forEach((item, index) => {
      text[index] = convertProvinceCity(item)
    })
    try{
      if(maxNum > 0 && text.length > maxNum){
        return text.slice(0, maxNum).join('/') + `……等${text.length}个工作地点`
      }
    }catch(e){

    }

    text = text.join('/')
  }
  return text || ''
}

updateShareLink('list')

export function updateShareLink (pageType, entryType, url, positionName) {
  if (pageType === 'list' && !url) {
    if (!entryType) {
      entryType = 'present'
      if (window.location.search && window.location.search.type) {
        entryType = window.location.search.type
      }
    }
    url = getUrlPositionList(entryType)
  }
}

// 获取职位列表的路径
export function getUrlPositionList (type) {
  let url = window.location.href
  url = url.split('?')[0]
  return `${url}?type=${type}`
}

// 元素动画
export function animation(dom, fromStyle, toStyle, time) {
  time = time || 300;
  let fps = 60;
  let count = time/fps;
  let num = 0;
  let gap = (toStyle.marginLeft - fromStyle.marginLeft)/count;
  let timer = setInterval(() => {
    if (num >= count) {
      clearInterval(timer);
      timer = null;
      return;
    }
    num++;

    dom.style.marginLeft = fromStyle.marginLeft + num*gap + 'px';
  }, 1/fps);
}

export function toTop() {
  let scrollTop = document.documentElement.scrollTop || document.body.scrollTop
  if (scrollTop) {
    document.documentElement.scrollTop = document.body.scrollTop = 0
  }
}
