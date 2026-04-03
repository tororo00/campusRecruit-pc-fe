import { requestParser } from '~/parser';
import { REQUEST_DOMAIN } from '~/constrants';
const ROOT = ''
const DEBUG = false
/**
 * 获取验证码session id
 */
export const getCaptchaSession = requestParser({
    url: `${REQUEST_DOMAIN}/api/officialsite/getCaptchaSession`,
    method: 'GET',
    debug: DEBUG,
    loading: true,
    useOrigin: true
});

/**
 * 获取验证码session id
 */
export const getVerifyToken = requestParser({
    url: `${REQUEST_DOMAIN}/api/officialsite/verifyToken`,
    method: 'POST',
    debug: DEBUG,
    loading: true,
    useOrigin: true
});