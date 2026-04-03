import React, {Component} from 'react'
import styles from './UploadFilesModal.less'
import {message, Modal, Progress, Upload} from "antd";
import {API_ROOT, fileTypeMap, closeImg, fileTypeNameMap, fileTypeList} from "~/constrants";
import {FetchTemplateLists, FetchUploadLists, SaveUploadFiles} from "~/apis/dmt";

const uploadList = [
    {
        title: '上传个人最新简历',
        titleNew: '个人最新简历',
        supportedFormat: '（支持格式PDF）',
        props: {
            name: 'file',
            data: {
                type: 'STAGE_PERSONAL_RESUME'
            },
            accept: '.pdf',
        },
        type: 'pdf',
    }, {
        title: '上传个人信息采集表 ',
        titleNew: '个人信息采集表',
        supportedFormat: '（支持格式EXCEL/PDF）',
        props: {
            name: 'file',
            data: {
                type: 'STAGE_PERSONAL_INFORMATION'
            },
            accept: '.pdf,.xls,.xlsx',
        },
        type: 'excel',
    }, {
        title: '上传风采展示PPT ',
        titleNew: '风采展示PPT',
        supportedFormat: '（支持格式PPT/PDF）',
        props: {
            name: 'file',
            data: {
                type: 'STAGE_PERSONAL_SHOW'
            },
            accept: '.pdf,.ppt,.pptx',
        },
        type: 'ppt',
    }, {
        title: '上传生活照',
        titleNew: '生活照',
        supportedFormat: '（支持格式JPG/PNG）',
        props: {
            name: 'file',
            data: {
                type: 'STAGE_PERSONAL_PHOTO'
            },
            accept: '.jpg,.png',
        },
        type: 'png',
    }, {
        title: '上传证件照',
        titleNew: '证件照',
        supportedFormat: '（支持格式JPG/PNG）',
        props: {
            name: 'file',
            data: {
                type: 'STAGE_PERSONAL_CERTIFICATE'
            },
            accept: '.jpg,.png',
        },
        type: 'png',
    }, {
        title: '上传成绩单',
        titleNew: '成绩单',
        supportedFormat: '（支持格式PDF/JPG/PNG）',
        props: {
            name: 'file',
            data: {
                type: 'STAGE_PERSONAL_TRANSCRIPT'
            },
            accept: '.pdf,.jpg,.png',
        },
        type: 'png',
    }
]
export default class UploadFilesModal extends Component {
    state = {
        templateLists: [],
    }
    uploadProps = (props) => {
        const currentUploadKey = props?.data?.type
        return {
            ...props,
            action: `${API_ROOT}/api/wx/interview/uploadInterviewPersonalInfo`,
            headers: {
                authorization: 'authorization-text',
            },
            showUploadList: false,
            beforeUpload: (file) => {
                // 大小限制20M
                const isLt20M = file.size / 1024 / 1024 < 20;
                if (!isLt20M) {
                    message.error('文件大小不能超过20M');
                }
                return isLt20M;
            },
            onChange: (info) => {
                const {status, name, response} = info.file
                if (status !== 'uploading') {
                    console.log(info.file, info.fileList,);
                }
                if (status === 'done') {
                    if (response.success) {
                        this.setState({
                            [currentUploadKey]: {
                                status: 'done',
                                url: response?.body?.data,
                                name: name
                            }
                        })
                        message.success(`${info.file.name}上传成功`);
                    } else {
                        message.error(response?.body?.message || `${info.file.name}上传失败`);
                    }

                } else if (status === 'error') {
                    message.error(`${info.file.name}上传失败`);
                }
            },
        }
    }

    onRemoveFile = (key) => {
        this.setState({
            [key]: null
        })
    }

    downloadLink = (url) => {
        if (!url) return
        window.open(url)
    }

    componentDidMount() {
        const {deliveryRecordId} = this.props
        FetchTemplateLists(deliveryRecordId)().then(res => {
            if (res?.success) {
                this.setState({
                    templateLists: res?.body?.data
                })
            }
        })
        FetchUploadLists(deliveryRecordId)().then(res => {
            if(res?.success){
                if(!res?.body.success){
                    this.props.onCancel()
                    return message.error(res?.body?.message)
                }
                const data = res?.body?.data || []
                let obj = {}
                data.map(item => {
                    obj = {
                        ...obj,
                        [item.type]:{
                            status: 'done',
                            url: item.url,
                            name: item.name
                        }
                    }
                })
                this.setState({
                    ...this.state,
                    ...obj
                })
            }
        })
    }

    onSubmit = () => {
        const {deliveryRecordId, onOk} = this.props
        const attachments = fileTypeList.map(item => {
            const currentData = this.state?.[item] || {}
            return {
                url: currentData?.url,
                name: currentData?.name,
                type: item
            }
        })
        const isFlag = attachments.some(item => {
            if (!item.url) {
                message.error(`${fileTypeNameMap[item.type]}未上传`)
                return true
            }
        })
        if (isFlag) return;
        SaveUploadFiles({
            deliveryRecordId,
            attachments
        }).then(res => {
            if (res.success) {
                message.success('上传成功')
                onOk && onOk()
                const url  = window.location.href?.split('?')[0] + '?type=present'
                window.location.replace(url);
                window.location.reload()
            }
        })
    }

    render() {
        const {visible, onCancel} = this.props
        const {templateLists} = this.state
        return (
            <Modal
                width={620}
                visible={visible}
                title="面试材料信息"
                onOk={this.onSubmit}
                onCancel={onCancel}
                okText={'确认上传'}
                cancelText={'取消'}
            >
                <div className={styles.uploadFilesModal}>
                    {templateLists?.length ? <div className={styles.cardStencil}>
                        <div className={styles.text}>下载导入模版，根据模版完善内容</div>
                        <div className={styles.downBtn}>
                            {templateLists?.map(item => {
                                return (
                                    <div className={styles.btn} onClick={() => {
                                        this.downloadLink(item.fileUrl)
                                    }}>
                                        <img style={{width: '14px', height: '14px'}}
                                             src={'https://img11.360buyimg.com/imagetools/jfs/t1/126330/26/32720/528/647469f8F914f9d4d/ffa78de0fb0d3882.png'}
                                             alt=""/>
                                        <div className={styles.cardTitle}>{item.fileName}</div>
                                    </div>
                                )
                            })}
                        </div>
                    </div> : null}
                    <div className={styles.upload_list}>
                        {uploadList?.map(item => {
                            const props = this.uploadProps(item.props)
                            const currentStatus = this.state[props?.data?.type]?.status
                            let fileName = '', fileUrl = '', fileType = ''
                            // 截取文件后缀名
                            if (currentStatus === 'done') {
                                const currentData = this.state?.[props?.data?.type] || {}
                                fileName = currentData?.name
                                fileUrl = currentData?.url
                                fileType = fileName?.substring(fileName?.lastIndexOf('.') + 1).toLowerCase()
                            }
                            return <>
                                {(!currentStatus || currentStatus === 'error')
                                    ? <Upload {...props}>
                                        <div className={styles.uploadItem}>
                                            <div className={styles.title}>
                                                {item.title}
                                                <span style={{fontSize: 12}}>{item.supportedFormat}</span>
                                            </div>
                                        </div>
                                    </Upload>
                                    : <div className={styles.uploading}>
                                        <div className={styles.left} onClick={()=>{
                                            if(!fileUrl) return
                                            window.open(fileUrl)
                                        }}>
                                            <img src={fileTypeMap[fileType]} width={40} height={40}/>
                                            <div className={styles.uploading_title}>
                                                <div className={styles.text}>{fileName}</div>
                                                {currentStatus === 'uploading' ?
                                                    <Progress percent={30} size="small"/> : null}
                                            </div>
                                        </div>
                                        <div className={styles.remove} onClick={() => {
                                            this.onRemoveFile(props?.data?.type)
                                        }}>
                                            <img src={closeImg} width={'100%'} height={'100%'}/>
                                        </div>
                                    </div>}
                            </>
                        })}
                    </div>
                </div>
            </Modal>
        )
    }
}
