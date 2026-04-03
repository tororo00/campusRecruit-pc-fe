import React, { Component } from 'react'
import { connect } from 'dva'
import {bindJdPin, FetchUploadFile, UploadResumeV2} from '~/apis'
import {Modal, message} from 'antd'
import {Entry} from '~/global'
import styles from './bindPinModal.less'

const mapProps = ({g: {userName}}) => {
    return {
        userName,
    }
}

@connect(mapProps)
export default class UploadModal extends Component {
    handleCancel = () => {
        if (this.props.fileList.length > 0) {
            // setUploading(true); // You can use any AJAX library you like
            let file = this.props.fileList[0]
            //上传文件并填充数据
            FetchUploadFile({file:file,fileType:'resumes'}).then((res)=>{
                if(res&&res.data){
                    this.props.dataInput({
                        videoUrl:res?.data
                    }, false)
                }else{
                    message.error(res.message||'上传错误请重试！')
                    return Promise.reject()
                }
               
            })
        }
        this.closeModal()
    }

    handleOk = () => {
        if (this.props.fileList.length > 0) {
            // setUploading(true); // You can use any AJAX library you like
            let file = this.props.fileList[0]
            //上传文件并填充数据
            UploadResumeV2(file).then((res)=>{
                this.props.dataInput(res, true)
            })
        }
        this.closeModal()
    }

    closeModal = () => {
        this.props.closeModal()
    }

    render() {
        return (
            <Modal
                title="简历绑定"
                visible={this.props.visible}
                onOk={this.handleOk}
                onCancel={this.handleCancel}
                cancelText="否，仅上传附件"
                okText="是，上传并解析"
            >
                <div>
                    <p>是否根据您上传的附件信息。自动填写至京东简历详情中？信息自动填写后，原来的信息将丢失。</p>
                </div>
            </Modal>
        )
    }
}
