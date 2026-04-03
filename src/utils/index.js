/**
 * 校验18位身份证号码是否合法
 * 校验规则：https://www.cnblogs.com/become/articles/8566338.html
 * 将前面的身份证号码17位数分别乘以不同的系数。从第一位到第十七位的系数分别为：7－9－10－5－8－4－2－1－6－3－7－9－10－5－8－4－2。
 * 将这17位数字和系数相乘的结果相加。
 * 用加出来和除以11，看余数，也即为进行模运算
 * 余数只可能有0－1－2－3－4－5－6－7－8－9－10这11个数字。再用1或者12减去这个余数即可得到校验码，其分别对应的最后一位身份证的号码为1－0－X－9－8－7－6－5－4－3－2。
 * 通过上面得知如果余数是3，就会在身份证的第18位数字上出现的是12-3=9。如果对应的数字是10，身份证的最后一位号码就是罗马数字X。
 * 根据最后一位校验码判断是否正确
 */
import moment from 'moment';

export function isIdCardNo(idCardNo) {
  if (idCardNo.length !== 18) {
    return false;
  }
  const coefficient = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  const lastCode = ["1", "0", "X", "9", "8", "7", "6", "5", "4", "3", "2"];
  const idCardNoArr = idCardNo.split("");
  let sum = 0;
  for (let i = 0; i < 17; i++) {
    sum += idCardNoArr[i] * coefficient[i];
  }
  return lastCode[sum % 11] === idCardNoArr[17];
}

export const buriedPointLog = (...programs) => {
  if (!window?.log) {
    console?.log("埋点log ======== ", ...programs);
    return;
  }
  window.log(...programs);
};

const provinceCityMap = {
  '北京市-北京市': '北京',
  '北京市': '北京',
  '上海市-上海市': '上海',
  '上海市': '上海',
  '天津市-天津市': '天津',
  '天津市': '天津',
  '重庆市-重庆市': '重庆',
  '重庆市': '重庆',
}

export const convertProvinceCity = (province) => {
  if (province && provinceCityMap[province]) {
    return provinceCityMap[province];
  }

  return province
}

export const isTodayOrAfter = (dateString) => {
  const targetDate = moment(dateString, 'YYYY-MM-DD').startOf('day');
  const today = moment().startOf('day');
  
  // 判断目标日期是否大于或等于今天
  return targetDate.isSameOrAfter(today);
}

export const isDateDiffLessThanDays = (startDate, endDate, days =  60) => {
  const startMoment = moment(startDate).startOf('day');
  const endMoment = moment(endDate).startOf('day');

  const duration = moment.duration(endMoment.diff(startMoment));
  const daysDiff = duration.asDays();

  return daysDiff < days;
}
