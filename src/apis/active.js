import { requestParser } from "~/parser";
import { PAGESIZE } from "~/constrants";

const ROOT = "";

const DEBUG = false;
export const ValidIfEntry = requestParser({
  url: `${ROOT}/api/wx/position/isLogin`,
  method: "GET",
  debug: DEBUG,
  loading: true,
  useOrigin: true,
});

// 宣讲列表
export const getActivityList = requestParser({
  url: `${ROOT}/api/wx/activity/allActivity`,
  method: "POST",
  debug: DEBUG,
  loading: true,
  useOrigin: true,
});

// 详情
export const activityDetail = requestParser({
  url: `${ROOT}/api/wx/activity/activityDetailById`,
  method: "GET",
  debug: DEBUG,
  loading: true,
  useOrigin: true,
});

// 立即报名校验
export const checkActivityForEntry = requestParser({
  url: `${ROOT}/api/wx/activityDelivery/checkActivityForEntry`,
  method: "POST",
  debug: DEBUG,
  loading: true,
  useOrigin: true,
});
// 进入详情页计划校验
export const checkActivityForDelivery = requestParser({
  url: `${ROOT}/api/wx/activityDelivery/checkActivityForDelivery`,
  method: "POST",
  debug: DEBUG,
  loading: true,
  useOrigin: true,
});
// 编辑页岗位
export const activityPosition = requestParser({
  url: `${ROOT}/api/wx/position/page?type=present`,
  method: "POST",
  debug: DEBUG,
  loading: true,
  useOrigin: false,
  // 多次请求会进入到队列中，顺次请求
  useQueue: true,
});
// 报名
export const activityDelivery = requestParser({
  url: `${ROOT}/api/wx/activityDelivery/activityDelivery`,
  method: "POST",
  debug: DEBUG,
  loading: false,
  useOrigin: false,
});
// 我的投递
export const queryActivityDeliveryList = requestParser({
  url: `${ROOT}/api/wx/activityDelivery/queryActivityDeliveryList`,
  method: "POST",
  debug: DEBUG,
  loading: true,
  crypto: true,
});
