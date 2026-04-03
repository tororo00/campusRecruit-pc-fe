import {requestParser} from "~/parser";
const ROOT = ''
const DEBUG = false

// 文件上传
// STAGE_RESUME 个人简历
// STAGE_INFORMATION 个人信息
// STAGE_PHOTO 生活照片
// STAGE_SHOW_INFO 个人展示信息
// STAGE_CERTIFICATE  个人证件
export const UploadFiles = requestParser({
    url: `${ROOT}/api/wx/interview/uploadInterviewPersonalInfo`,
    method: 'POST',
    debug: DEBUG,
    loading: true,
    useOrigin: true,
})

// 保存上传文件
export const SaveUploadFiles = requestParser({
    url: `${ROOT}/api/wx/interview/saveInterviewPersonalInfo`,
    method: 'POST',
    debug: DEBUG,
    loading: true,
    useOrigin: true,
})

// 获取上传文件列表
export const FetchUploadLists = (id)=>{
    return requestParser({
        url: `${ROOT}/api/wx/interview/getInterviewPersonalInfo?deliveryRecordId=${id}`,
        method: 'POST',
        debug: DEBUG,
        loading: true,
        useOrigin: true,
    })
}

// 获取模版列表
export const FetchTemplateLists = (id)=>{
    return requestParser({
        url: `${ROOT}/api/wx/interview/getInterviewPersonalTemplateList?deliveryRecordId=${id}`,
        method: 'POST',
        debug: DEBUG,
        loading: true,
        useOrigin: true,
    })
}
