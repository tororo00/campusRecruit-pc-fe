import { requestParser } from '~/parser'
import { PAGESIZE } from '~/constrants'

const ROOT = ''

const DEBUG = false
/**
 * 判断登录状态
 */
export const ValidIfEntry = requestParser({
  url: `${ROOT}/api/wx/position/isLogin`,
  method: 'GET',
  debug: DEBUG,
  loading: true,
  useOrigin: true
})
/**
 * 退出登录
 */
export const loginOut = requestParser({
  url: `${ROOT}/loginOut`,
  method: 'GET',
  debug: DEBUG,
  loading: true,
  useOrigin: true
})
/**
 * 首页要展示的招聘计划列表id
 */
export const GetPlanList = requestParser({
  url: `${ROOT}/api/wx/page/planList`,
  method: 'GET',
  debug: DEBUG,
  loading: true,
  useOrigin: true
})
/**
 * 获取招聘类型和部门的字典
 */
export const GetProjectDicts = requestParser({
  url: `${ROOT}/api/wx/position/getProjectList`,
  method: 'GET',
  debug: DEBUG,
  loading: true
})
/**
 * 获取职位类别和城市的字典
 */
export const GetDicts = requestParser({
  url: `${ROOT}/api/wx/position/dict?type={{type}}`,
  method: 'POST',
  debug: DEBUG,
  parseParam: p => {
    return p.selProjects || []
  },
  loading: true
})

/**
 * 获取职位列表
 */
export const GetPositionList = requestParser({
  url: `${ROOT}/api/wx/position/page?type={{type}}`,
  method: 'POST',
  parseParam: p => {
    let params = {
      pageSize: p.pageSize || PAGESIZE,
      pageIndex: p.pageIndex,
      parameter: {
        positionName: p.positionName || '',
        planIdList: p.planIdList || [], // 招聘类型
        jobDirectionCodeList: p.jobDirectionCodeList || [], // 职位类别
        workCityCodeList: p.workCityCodeList || [], // 地点
        positionDeptList: p.positionDeptList || []// 部门
      }
    }
    if (p.workCityCode) { params.parameter.workCityCode = p.workCityCode }
    return params
  },
  debug: DEBUG,
  loading: false
})

// 获取职位详情
export const GetPosDetail = requestParser({
  url: `${ROOT}/api/wx/position/detail/{{id}}`,
  method: 'POST',
  debug: DEBUG,
  loading: true,
  useOrigin: true
})

// export const GetDetailAndRecord = (publishId,recordId)=>{
//   const url = publishId?`${ROOT}/api/wx/position/detailAndRecord?publishId=${publishId}&recordId=${recordId}`:`${ROOT}/api/wx/position/detailAndRecord?recordId=${recordId}`
//   return requestParser({
//     url: url,
//     method: 'POST',
//     debug: DEBUG,
//     loading: true,
//     useOrigin: true
//   })
// }
export const GetDetailAndRecord = (publishId,recordId)=>{
  const url = publishId?`${ROOT}/api/wx/position/delivery/detail?publishId=${publishId}&recordId=${recordId}`:`${ROOT}/api/wx/position/delivery/detail?recordId=${recordId}`
  return requestParser({
    url: url,
    method: 'POST',
    debug: DEBUG,
    loading: false,
    useOrigin: true,
    crypto:true,
  })
}


// 收藏职位
export const CollectPosition = requestParser({
  url: `${ROOT}/api/wx/favorites/add`,
  method: 'POST',
  debug: DEBUG,
  parseParam: p => {
    return p
  },
  loading: true
})

// 取消收藏
export const CancelCollect = requestParser({
  url: `${ROOT}/api/wx/favorites/cancel/{{id}}`,
  method: 'POST',
  debug: DEBUG,
  loading: true
})

// 收藏列表
export const GetCollectList = requestParser({
  url: `${ROOT}/api/wx/favorites/list`,
  method: 'GET',
  debug: DEBUG,
  loading: true
})

// 获取简历
export const GetResume = requestParser({
  url: `${ROOT}/api/wx/resume/get`,
  method: 'GET',
  debug: DEBUG,
  loading: true
})

// 简历字典
export const GetResumeDicts = requestParser({
  url: `${ROOT}/api/wx/resume/getDictMap`,
  method: 'GET',
  debug: DEBUG,
  loading: true
})

// 模糊查询学校
export const SearchSchool = requestParser({
  url: `${ROOT}/web/resume/get_school`,
  method: 'GET',
  debug: DEBUG,
  parseParam: p => {
    return { query: p }
  },
  useOrigin: true,
  loading: true
})

// 上传头像
// 上传附件时type: resumes, certificate, report, works
export const UploadAvatar = requestParser({
  url: `${ROOT}/uploadFile/upload`,
  method: 'POST',
  debug: DEBUG,
  headers: { 'Content-Type': 'multipart/form-data' },
  parseParam: p => {
    return p
  },
  useOrigin: true,
  loading: true
})

// 上传附件时type: resumes, certificate, report, works
export const UploadAvatarNew = requestParser({
  url: `${ROOT}/uploadFile/uploadAvatar`,
  method: 'POST',
  debug: DEBUG,
  headers: { 'Content-Type': 'multipart/form-data' },
  parseParam: p => {
    return p
  },
  useOrigin: true,
  loading: true
})
// 保存简历
export const SaveAll = requestParser({
  url: `${ROOT}/api/wx/resume/save`,
  method: 'POST',
  debug: DEBUG,
  parseParam: p => {
    return p
  },
  loading: true,
  useOrigin: true
})

// 上传并解析简历
export const UploadResume = requestParser({
  url: `${ROOT}/api/wx/resume/uploadParse`,
  method: 'POST',
  debug: DEBUG,
  headers: { 'Content-Type': 'multipart/form-data' },
  parseParam: p => {
    let formData = new FormData()
    formData.append('file', p)
    return formData
  },
  loading: true
})

// 上传并解析简历
export const UploadResumeV2 = requestParser({
  url: `${ROOT}/api/wx/resume/v2/uploadParse`,
  method: 'POST',
  debug: DEBUG,
  headers: { 'Content-Type': 'multipart/form-data' },
  parseParam: p => {
    let formData = new FormData()
    formData.append('file', p)
    return formData
  },
  loading: true
})

// 上传简历
export const OnlyUploadResume = requestParser({
  url: `${ROOT}/api/wx/resume/uploadResume`,
  method: 'POST',
  debug: DEBUG,
  headers: { 'Content-Type': 'multipart/form-data' },
  parseParam: p => {
    let formData = new FormData()
    formData.append('file', p)
    return formData
  },
  loading: true
})


// 上传简历
export const FetchUploadFile = requestParser({
  url: `${ROOT}/uploadFile/common/upload`,
  method: 'POST',
  debug: DEBUG,
  headers: { 'Content-Type': 'multipart/form-data' },
  parseParam: p => {
    let formData = new FormData()
    const {file,fileType} = p;
    formData.append('file', file)
    formData.append('fileType', fileType)
    return formData
  },
  loading: true
})
// 删除教育经历
export const DeleteEdu = requestParser({
  url: `${ROOT}/web/resume/deleteEducationInfo`,
  method: 'GET',
  debug: DEBUG,
  parseParam: p => {
    return {
      baseId: p.baseId,
      id: p.id
    }
  },
  useOrigin: true,
  loading: true
})

// 删除实习
export const DeleteIntership = requestParser({
  url: `${ROOT}/web/resume/deleteInternshipExp`,
  method: 'GET',
  debug: DEBUG,
  parseParam: p => {
    return {
      baseId: p.baseId,
      id: p.id
    }
  },
  useOrigin: true,
  loading: true
})

// 删除校园经历
export const DeleteSchoolExperice = requestParser({
  url: `${ROOT}/web/resume/deleteProjectExp`,
  method: 'GET',
  debug: DEBUG,
  parseParam: p => {
    return {
      baseId: p.baseId,
      id: p.id
    }
  },
  useOrigin: true,
  loading: true
})

// 删除获奖
export const DeleteAwards = requestParser({
  url: `${ROOT}/web/resume/deleteBursary`,
  method: 'GET',
  debug: DEBUG,
  parseParam: p => {
    return {
      baseId: p.baseId,
      id: p.id
    }
  },
  useOrigin: true,
  loading: true
})

// 删除学术成果
export const DeleteAchivement = requestParser({
  url: `${ROOT}/web/resume//deleteCertificate`,
  method: 'GET',
  debug: DEBUG,
  parseParam: p => {
    return {
      baseId: p.baseId,
      id: p.id
    }
  },
  useOrigin: true,
  loading: true
})

// 删除外语
export const DeleteLanguage = requestParser({
  url: `${ROOT}/api/wx/resume/deleteEnglish`,
  method: 'GET',
  debug: DEBUG,
  parseParam: p => {
    return {
      baseId: p.baseId,
      id: p.id
    }
  },
  useOrigin: true,
  loading: true
})

// 校验身份证号重复
export const ValideIdNum = requestParser({
  url: `${ROOT}/web/resume/idNo_isExistNo`,
  method: 'POST',
  debug: DEBUG,
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  parseParam: p => {
    return {
      idNo: p
    }
  },
  useOrigin: true,
  loading: false
})

/**
 * 校验身份证号是否被其他账号绑定
 */
export const CheckIdNo = requestParser({
  url: `${ROOT}/api/wx/resume/idNoValidate/{{idNo}}/{{name}}`,
  method: 'POST',
  debug: DEBUG,
})

export const ConfirmIdNoBind = requestParser({
  url: `${ROOT}/api/wx/resume/confirmIdNoBind`,
  method: 'POST',
  debug: DEBUG,
})

/**
 * 换绑身份证号
 */
export const ChangeIdNo = requestParser({
  url: `${ROOT}/api/wx/resume/changeIdNoBind/{{idNo}}`,
  method: 'POST',
  debug: DEBUG,
})

// 发送邮箱
export const SendEmail = requestParser({
  url: `${ROOT}/api/wx/resume/sendUrlByEmail`,
  method: 'GET',
  debug: DEBUG,
  parseParam: p => {
    return {
      email: p
    }
  },
  loading: true
})

// 投递岗位
export const DeliverPos = requestParser({
  url: `${ROOT}/api/wx/delivery`,
  method: 'POST',
  debug: DEBUG,
  parseParam: p => {
    let params = {
      publishId: p?.publishId,
      hopeCity: p.hopeCity,
      hopeCityCode: p.hopeCityCode,
      secondHopeCity: p.secondHopeCity,
      secondHopeCityCode: p.secondHopeCityCode,
      thirdHopeCity: p.thirdHopeCity,
      thirdHopeCityCode: p.thirdHopeCityCode,
      intentionalBusiness: p.intentionalBusiness,
      introductionCode: p.introductionCode,
      secondReqId: p.secondReqId,
      interviewPlace: p.interviewPlace,
      deliverySource: p.thirdChannelName || 'CAMPUS',

      // 可实习起止时间
      internshipStartDate:  p.internshipStartDate,
      internshipEndDate:  p.internshipEndDate,

      workWeeklyDays: p.workWeeklyDays,
      fetchRecordId: p.fetchRecordId,
      firstChoiceTagCodeList: p.firstChoiceTagCodeList,
      secondChoiceTagCodeList: p.secondChoiceTagCodeList,
    }
    return p.internalChannelId ? {...params,internalChannelId: p.internalChannelId-0}:params
  },
  loading: true,
  useOrigin: true
})



// 获取职位是否包含面试
export const checkReqWhitelist = requestParser({
  url: `${ROOT}/api/wx/checkReqWhitelist`,
  method: 'POST',
  debug: DEBUG,
  loading: true,
  useOrigin: true
})

// 更新投递
export const UpdateDeliverPos = requestParser({
  url: `${ROOT}/api/wx/updateDelivery`,
  method: 'POST',
  debug: DEBUG,
  parseParam: p => {
    let params = {
      deliveryRecordId: p.deliveryRecordId,
      publishId: p?.publishId,
      hopeCity: p.hopeCity,
      hopeCityCode: p.hopeCityCode,
      secondHopeCity: p.secondHopeCity,
      secondHopeCityCode: p.secondHopeCityCode,
      thirdHopeCity: p.thirdHopeCity,
      thirdHopeCityCode: p.thirdHopeCityCode,
      intentionalBusiness: p.intentionalBusiness,
      introductionCode: p.introductionCode,
      secondReqId: p.secondReqId,
      interviewPlace: p.interviewPlace,
      deliverySource: p.thirdChannelName || 'CAMPUS',

      // 可实习起止时间
      internshipStartDate:  p.internshipStartDate,
      internshipEndDate:  p.internshipEndDate,

      workWeeklyDays: p.workWeeklyDays,
      fetchRecordId: p.fetchRecordId,
      firstChoiceTagCodeList: p.firstChoiceTagCodeList,
      secondChoiceTagCodeList: p.secondChoiceTagCodeList,
      beforeFirstReqId: p?.beforeFirstReqId,
      beforeSecondReqId: p?.beforeSecondReqId,
      planCategoryCode: p?.planCategoryCode,
    }
    console.log(params)
    return p.internalChannelId ? {...params,internalChannelId: p.internalChannelId-0}:params
  },
  loading: true,
  useOrigin: true
})

// 获取投递列表
export const GetDeliverList = requestParser({
  url: `${ROOT}/api/wx/delivery/list`,
  method: 'GET',
  debug: DEBUG,
  loading: true
})

// 获取投递列表button，投递流程
// export const GetDeliverListOperation = requestParser({
//   url: `${ROOT}/api/wx/delivery/official/list`,
//   method: 'GET',
//   debug: DEBUG,
//   loading: true
// })
export const GetDeliverListOperation = requestParser({
  url: `${ROOT}/api/wx/delivery/officialInfo/list`,
  method: 'GET',
  debug: DEBUG,
  loading: false,
  crypto:true,
})

// 上传Canvas
export const UploadCanvas = requestParser({
  url: `${ROOT}/api/wx/position/uploadImage`,
  method: 'POST',
  debug: DEBUG,
  headers: { 'Content-Type': 'multipart/form-data' },
  parseParam: p => {
    return p
  },
  useOrigin: true,
  loading: true
})

// 获取第二层专业
export const GetProfesssionSec = requestParser({
  url: `${ROOT}/web/resume/getProfessionList`,
  method: 'GET',
  debug: DEBUG,
  parseParam: p => {
    return {
      professionCode: p
    }
  },
  loading: true,
  useOrigin: true
})

// 判断是否是面试官 {"success":true,"body":true}
export const IsInterviewer = requestParser({
  url: `${ROOT}/api/wx/page/isInterviewer`,
  method: 'GET',
  debug: DEBUG,
  parseParam: p => {
    return p
  },
  loading: true,
  useOrigin: true
})

// 绑定resumeId
export const bindJdPin = requestParser({
    url: `${ROOT}/api/wx/resume/bindJdPin`,
    method: 'GET',
    debug: DEBUG,
    parseParam: p => {
        return p
    },
    loading: true,
    useOrigin: true
})
// 绑定resumeId
export const recommendSave = requestParser({
  url: `${ROOT}/manage/internalRecommend/recommend_save`,
  method: 'POST',
  debug: DEBUG,
  parseParam: p => {
      return p
  },
})

// 获取邀请码
export const FatchRecommendCode = requestParser({
  url: `${ROOT}/manage/internalRecommend/recommendCode`,
  method: 'GET',
  debug: DEBUG,
  parseParam: p => {
      return p
  },
  useOrigin: true,
  loading: true
})

// 获取邀请码
export const FatchOrganization = requestParser({
  url: `${ROOT}/manage/getOrganization`,
  method: 'GET',
  debug: DEBUG,
  parseParam: p => {
      return p
  },
  useOrigin: true,
  loading: false
})

// 获取招聘计划
export const FatchPlanList = requestParser({
  url: `${ROOT}/manage/internalRecommend/getPlanList`,
  method: 'GET',
  debug: DEBUG,
  parseParam: p => {
      return p
  },
  useOrigin: true
})
// 获取职
export const FatchJobList = requestParser({
  url: `${ROOT}/api/wx/position/recommendPage`,
  method: 'POST',
  parseParam: p => {
    let params = {
      pageSize: 1000,
      pageIndex: 0,
      parameter: {
        planIdList: p.planId?[p.planId]:null,
        recommendChannelPositionVoList:[
          {
            deptCode: p.deptCode || '',
          }
        ]
      }
    }
    return params
  },
})

// 获取内推列表
export const FatchRecommendList = requestParser({
  url: `${ROOT}/manage/internalRecommend/recommendList?{{requist}}`,
  method: 'POST',
  debug: DEBUG,
  loading: true,
  useOrigin: true
})

// 校验毕业日期
export const CheckGraduateDate = requestParser({
  url: `${ROOT}/api/wx/favorites/checkGraduateDate/{{planId}}/{{publishId}}`,
  method: 'POST',
  debug: DEBUG,
  loading: true,
  useOrigin: true
})

// 获取意向函模版接口
export const GetLetterTemplate = requestParser({
  url: `${ROOT}/api/wx/letter/getTemplateByPlanId`,
  method: 'GET',
  debug: DEBUG,
  loading: true,
  useOrigin: true,
  parseParam: p => {
    return p
  }
})

// 获取意向函信息接口
export const GetLetter = requestParser({
  url: `${ROOT}/api/wx/letter/getLetterOfIntent`,
  method: 'GET',
  debug: DEBUG,
  loading: true,
  useOrigin: true,
  parseParam: p => {
    return p
  }
})

// 拒绝意向函
export const RejectLetter = requestParser({
  url: `${ROOT}/api/wx/letter/reject`,
  method: 'GET',
  debug: DEBUG,
  loading: true,
  useOrigin: true,
  parseParam: p => {
    return p
  }
})

// 接受意向函
export const AcceptLetter = requestParser({
  url: `${ROOT}/api/wx/letter/accept`,
  method: 'GET',
  debug: DEBUG,
  loading: true,
  useOrigin: true,
  parseParam: p => {
    return p
  }
})

// 查询激活信息
export const GetActivate = requestParser({
  url: `${ROOT}/api/wx/activate/getActivate`,
  method: 'GET',
  debug: DEBUG,
  loading: true,
  useOrigin: true,
  parseParam: p => {
    return p
  }
})

// 判断激活信息是否有效
export const HasActivate = requestParser({
  url: `${ROOT}/api/wx/activate/hasActivate`,
  method: 'GET',
  debug: DEBUG,
  loading: true,
  useOrigin: true,
  parseParam: p => {
    return p
  }
})

// 拒绝激活接口
export const RejectActivate = requestParser({
  url: `${ROOT}/api/wx/activate/reject`,
  method: 'GET',
  debug: DEBUG,
  loading: true,
  useOrigin: true,
  parseParam: p => {
    return p
  }
})

// 接受激活接口
export const AcceptActivate = requestParser({
  url: `${ROOT}/api/wx/activate/accept`,
  method: 'POST',
  debug: DEBUG,
  loading: true,
  useOrigin: true,
  parseParam: p => {
    return p
  }
})

// 获取筛选枚举
export const GetFilterDict = (param, id)=>{
    return requestParser({
        url: `${ROOT}/api/common/recruit/dict/${param}?planId=${id}`,
        method: 'GET',
        debug: DEBUG,
        loading: true,
        useOrigin: true,
        parseParam: p => {
            return p
        }
    })
}

// 保存三方接口
export const SaveResume = requestParser({
    url: `${ROOT}/api/wx/resume/saveChannelResume`,
    method: 'POST',
    debug: DEBUG,
    loading: true,
    useOrigin: true,
    parseParam: p => {
        return p
    }
})

// 刷新简历
export const RefreshResume = requestParser({
  url: `${ROOT}/api/wx/resume/refresh`,
  method: 'POST',
  debug: DEBUG,
  loading: true,
  useOrigin: true
})

// 检查是否可以刷新简历
export const checkCanResumeRefresh = requestParser({
  url: `${ROOT}/api/wx/resume/checkCanResumeRefresh`,
  method: 'POST',
  debug: DEBUG,
  loading: true,
  useOrigin: true
})

// 更新应聘状态
export const updateApplicationStatus = requestParser({
  url: `${ROOT}/web/delivery/updateApplicationStatus`,
  method: 'POST',
  debug: DEBUG,
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  loading: true,
  useOrigin: true
})

// 更新可实习起止时间
export const updateInternshipDuration = requestParser({
  url: `${ROOT}/web/delivery/updateInternshipDuration`,
  method: 'POST',
  debug: DEBUG,
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  loading: true,
  useOrigin: true
})

// 日志
export const FetchLog = requestParser({
  url: `${ROOT}/user/action/log`,
  method: 'GET',
  debug: DEBUG,
  loading: false,
  useOrigin: true,
  parseParam: p => {
    return p
  }
})

// 刷新简历
export const FetchCheckGapYear = requestParser({
  url: `${ROOT}/api/wx/resume/checkResumeEducationGapYear`,
  method: 'POST',
  debug: DEBUG,
  loading: true,
  useOrigin: true
})

export const FetchUpgradePosition = requestParser({
  url: `${ROOT}/api/wx/requiresNewSubmission`,
  method: 'GET',
  debug: DEBUG,
  loading: false,
  useOrigin: false,
  parseParam: p => {
    return p
  }
})

// 公告 - 新
export const queryInternshipAnnouncement = requestParser({
  url: `${ROOT}/web/delivery/queryInternshipAnnouncement`,
  method: 'GET',
  debug: DEBUG,
  loading: false,
  useOrigin: true,
  parseParam: p => {
    return p
  }
})

export const isCanRebindApi = requestParser({
  url: `${ROOT}/api/wx/position/isNew`,
  method: 'GET',
  debug: DEBUG,
  loading: false,
  useOrigin: true,
})

export const isCanFindApi = requestParser({
  url: `${ROOT}/api/wx/resume/checkResumeAndDelivery`,
  method: 'GET',
  debug: DEBUG,
  loading: false,
  useOrigin: true,
})


export const FetchUpgradeCancelPosition = requestParser({
  url: `${ROOT}/api/wx/delivery/jdYCancel/{{deliveryRecordId}}`,
  method: 'POST',
  debug: DEBUG,
  loading: false,
  useOrigin: false,
})

// 公告已读 - 新
export const markAnnouncementViewed = requestParser({
  url: `${ROOT}/web/delivery/markAnnouncementViewed`,
  method: 'POST',
  debug: DEBUG,
  loading: false,
  useOrigin: true,
})

// 获取内推码
export const getChannelId = requestParser({
  url: `${ROOT}/api/wx/channel/recommendCode/{{planId}}/{{channelId}}`,
  method: 'POST',
  debug: DEBUG,
  loading: false,
  useOrigin: true
})

// 获取专场职位详情
export const getRequirementInfoByReqId = requestParser({
  url: `${ROOT}/api/wx/activity/getRequirementInfoByReqId/{{id}}`,
  method: 'POST',
  debug: DEBUG,
  loading: false,
  useOrigin: true
})

// 权益列表
export const getSubjectDirectCardList = requestParser({
  url: `${ROOT}/api/wx/directCard/getSubjectDirectCardList`,
  method: "POST",
  debug: DEBUG,
  loading: false,
  useOrigin: true,
});

// 获取直通卡弹窗信息
export const GetValidCardNotice = (planId)=>{
  return requestParser({
      url: `${ROOT}/api/wx/delivery/getValidCardNotice/${planId}`,
      method: 'GET',
      debug: DEBUG,
      loading: true,
      useOrigin: true,
      parseParam: p => {
          return p
      }
  })
}

// 获取首页浮动按钮信息
export const getRetailCampus = requestParser({
  url: `${ROOT}/api/wx/retailCampus/entrance`,
  method: "GET",
  debug: DEBUG,
  loading: false,
});

// 获取职位详情及投递记录
export const getPositionDetailAnd = requestParser({
  url: `${ROOT}/api/wx/position/delivery/detail`,
  method: 'GET',
  debug: DEBUG,
  loading: false,
  useOrigin: true,
  crypto:true,
})

// 最高学历毕业时间
export const FetchGetHighestGraduationTime = ()=>{
  return requestParser({
      url: `${ROOT}/api/wx/resume/getHighestGraduationTime`,
      method: 'GET',
      debug: DEBUG,
      loading: false,
      useOrigin: true,
      parseParam: p => {
          return p
      }
  })
}
//校验证件号、姓名是否认证
export const getCheckIdCardAuth = requestParser({
  url: `${ROOT}/api/wx/resume/checkResumeAuth`,
  method: 'POST',
  debug: DEBUG,
  loading: false,
  useOrigin: false,
  parseParam: p => {
    let params = {
      name: p.name,
      idNo: p.idNo,
    }
    return params
  },
})
