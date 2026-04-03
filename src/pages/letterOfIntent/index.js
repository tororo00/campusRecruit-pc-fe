import {connect} from "dva";
import React from 'react'
import {Button, Col, Form, Input, message, Modal, Radio, Row} from "antd";
import styles from './index.less'
import {letterCheck,letterTimeOut} from '~/assets/index'
import {AcceptLetter, GetLetter, GetLetterTemplate, RejectLetter, ValidIfEntry} from "~/apis";
import TextArea from "antd/es/input/TextArea";
import {Entry, EntryMobile} from "~/global";

const mapProps = ({g: {entryType, hadEntry, defaultCode}}) => {
    return {
        entryType,
        hadEntry,
        defaultCode
    }
}
const mapActions = null

@connect(mapProps, mapActions)
class LetterOfIntent extends React.PureComponent {

    constructor(props) {
        super(props);
        this.state = {
            name: "",
            position: "",
            workCity: "",
            checkStatus: 0,
            timeOut: false,
            showDetail: false,
            PC: false,
            visible: false,
            needRemarkReason: false,
            rejectReason: '',
            remarkReason: '',
            letterOfIntent: "",
            permission: false,
            errorHtml: false
        }
    }


    componentDidMount() {
        var userAgent = navigator.userAgent;
        var usePC = false

        // 设置使用设备
        if (navigator.userAgent.match(/Android/i) ||
            navigator.userAgent.match(/webOS/i) ||
            navigator.userAgent.match(/iPhone/i) ||
            navigator.userAgent.match(/iPad/i) ||
            navigator.userAgent.match(/iPod/i) ||
            navigator.userAgent.match(/BlackBerry/i) ||
            navigator.userAgent.match(/Windows Phone/i))
        {
            this.setState({PC: false})
            usePC = false
        } else {
            this.setState({PC: true})
            usePC = true
        }

        var deliveryId = this.props.location.query.deliveryId
        var letterId = this.props.location.query.letterId
        var planId = this.props.location.query.planId
        var search = this.props.location.search;
        var flag = false
        var splitDelivery = search.split("deliveryId=");
        if (splitDelivery && splitDelivery.length == 2) {
            var splitLetter = splitDelivery[1].split("&letterId=");
            if (splitLetter && splitLetter.length == 2) {
                deliveryId = splitLetter[0]
                var splitPlan = splitLetter[1].split("&planId=");
                if (splitPlan && splitPlan.length == 2) {
                    letterId = splitPlan[0]
                    planId = splitPlan[1]
                    flag = true
                }
            }
        }
        ValidIfEntry().then(res => {
            if (!res || res == '') {
                if (!usePC) {
                    EntryMobile()
                } else {
                    Entry()
                }
            }
        })
        if (deliveryId && letterId && planId && flag) {
            // 获取意向函模版
            GetLetterTemplate({planId: planId, deliveryId: deliveryId}).then(res => {
                if (res && res.success) {
                    // 获取意向函内容
                    GetLetter({letterId: letterId, deliveryId: deliveryId}).then(result => {
                        if (result.success && result.body && result.body.data) {
                            var res2 = result.body.data
                            var replace = res.body.data?.content.replace(/#姓名#/g, res2.name);
                            var replace2 = replace.replace(/#岗位#/g, res2.positionName);
                            var replace3 = replace2.replace(/#城市#/g, res2.workLocation);
                            this.setState({
                                name: res2.name,
                                position: res2.positionName,
                                workCity: res2.workLocation,
                                checkStatus: res2.operationType ,
                                timeOut: res2.deadLineType != 1,
                                letterOfIntent: replace3,
                                letterId: letterId,
                                deliveryId: deliveryId,
                                planId: planId,
                                permission: true
                            })
                        }
                    })
                }
            })
        } else {
            message.error("链接错误")
        }
    }

    // 查看意向函详情
    detail = () => {
        this.setState({
            showDetail: true
        })
    }

    // 获取渲染内容
    getContent = () => {
        const {checkStatus, timeOut, showDetail, PC, permission, error} = this.state

        if (error) {
            return <>
                <div className={PC ? styles.timeOut : styles.mobileTimeOut}>
                    <img src={letterTimeOut} className={styles.imgSize}></img>
                    <div>
                        您的意向函已失效，所有其他问题请联系campus@jd.com
                    </div>
                </div>
            </>
        }

        if (!permission) {
            return <>
                <div className={PC ? styles.timeOut : styles.mobileTimeOut}>
                    <img src={letterTimeOut} className={styles.imgSize}></img>
                    <div>
                        对不起，您没有权限访问该页面
                    </div>
                </div>
            </>
        }

        // 已反馈接受页面
        if (checkStatus == 2 && !showDetail) {
            return <>
                <div className={PC ? styles.checked : styles.mobileChecked}>

                    <img src={letterCheck}></img>

                    <div>
                        您已提交成功，感谢您的回复！<a onClick={this.detail}>点击查看意向函详情</a>
                    </div>
                </div>


            </>
        }

        // 已反馈拒绝页面
        if (checkStatus == 1 && !showDetail) {
            return <>
                <div className={PC ? styles.checked : styles.mobileChecked}>

                    <img src={letterCheck}></img>

                    <div>
                        您已提交成功，感谢您的回复！
                    </div>
                </div>


            </>
        }

        // 超时页面
        if ((checkStatus != 1 && checkStatus != 2) && timeOut) {
            return <>
                <div className={PC ? styles.timeOut : styles.mobileTimeOut}>
                    <img src={letterTimeOut} className={styles.imgSize}></img>
                    <div>
                        您已超时，未在规定时间内确认是否接受，意向函失效
                    </div>
                </div>
            </>
        }

        // 意向函正文
        return <div>
            <div dangerouslySetInnerHTML={{__html: this.state.letterOfIntent}}>
            </div>

            {
                (checkStatus == 1 || checkStatus == 2) ? null : PC ?
                    <div className={styles.buttonArea}>
                        <Row gutter={24}>
                            <Col span={7}></Col>
                            <Col span={5}><Button className={styles.buttonStyle} onClick={this.refuseLetter}>拒绝</Button></Col>
                            <Col span={5}><Button type='primary' className={styles.buttonStyle}
                                                  onClick={this.acceptLetter}>接受</Button></Col>
                            <Col span={7}></Col>
                        </Row>
                    </div> :
                    <div>
                        <br/>
                        <Row gutter={24}>

                            <Col span={12}><Button className={styles.buttonStyle} onClick={this.refuseLetter}>拒绝</Button></Col>
                            <Col span={12}><Button type='primary' className={styles.buttonStyle}
                                                  onClick={this.acceptLetter}>接受</Button></Col>

                        </Row>
                        <br/>

                    </div>
            }

        </div>
    }

    refuseLetter = () => {
        this.setState({visible: true})
        // const letterId = this.props.location.query.letterId
        // RejectLetter({letterId: letterId}).then(res => {
        //     message.success("确认成功")
        //     this.setState({checkStatus: true})
        // })
    }

    acceptLetter = () => {
        const {letterId, deliveryId} = this.state
        AcceptLetter({letterId: letterId, deliveryId: deliveryId}).then(res => {
            if (res.success && res.body && res.body.success) {
                message.success("确认成功")
                this.setState({checkStatus: 2})
            } else {
                this.setState({error: true})
                message.error(res.body.message)
            }

        })
    }

    closeModal = () => {
        this.setState({visible: false})
    }

    submitRejectLetter = () => {
        const {rejectReason, remarkReason, letterId, deliveryId} =  this.state
        if (!rejectReason || rejectReason.length == 0) {
            message.warning("请选择拒绝原因")
            return
        }
        if (rejectReason == '其他原因' && remarkReason.length == 0) {
            message.warning("请填写补充信息")
            return;
        }
        RejectLetter({letterId: letterId, deliveryId: deliveryId, refuseReason: rejectReason + (remarkReason && remarkReason.length > 0 ? ("-" + remarkReason) : "")}).then(res => {
            if (res.success && res.body && res.body.success) {
                message.success("确认成功")
                this.setState({checkStatus: 1, visible: false})
            } else {
                message.error(res.body.message)
                this.setState({error: true})
            }
        })

    }

    changeReason = (e) => {
        if (e.target.value == '其他原因') {
            this.setState({needRemarkReason: true})
        } else {
            this.setState({needRemarkReason: false})
        }
        this.setState({rejectReason: e.target.value})
    }

    onRemarkChange = (e) => {
        this.setState({remarkReason: e.target.value})
    }


    render() {
        const { getFieldDecorator } = this.props.form;
        return (
            <div className={styles.main} >
                {
                    this.getContent()
                }
                <Modal visible={this.state.visible} title='拒绝原因' onCancel={this.closeModal} onOk={this.submitRejectLetter} bodyStyle={this.state.PC ? {padding:"0 40px"} : {padding:".1rem .4rem"}} className={styles.modal}>
                        <div>
                            <Form>

                                <Form.Item label="请您选择拒绝原因（单选）" >
                                    {getFieldDecorator('rejectReason', {
                                        rules: [
                                            {
                                                required: true,
                                                message:''
                                            },
                                        ],
                                    })(                              <Radio.Group onChange={this.changeReason}>
                                        <Radio key = '1' value='户口' style={{width:"100%"}}>户口</Radio>
                                        <Radio key = '2' value='工作地点' style={{width:"100%"}}>工作地点</Radio>
                                        <Radio key = '3' value='工作内容' style={{width:"100%"}}>工作内容</Radio>
                                        <Radio key = '4' value='公司平台' style={{width:"100%"}}>公司平台</Radio>
                                        <Radio key = '5' value='计划升学' style={{width:"100%"}}>计划升学</Radio>
                                        <Radio key = '6' value='计划考公' style={{width:"100%"}}>计划考公</Radio>
                                        <Radio key = '7' value='家庭原因' style={{width:"100%"}}>家庭原因</Radio>
                                        <Radio key = '8' value='其他原因' style={{width:"100%"}}>其他原因</Radio>
                                    </Radio.Group>)}
                                </Form.Item>

                                <Form.Item label="补充信息">
                                    {getFieldDecorator('remarkReason', {
                                        rules: [
                                            {
                                                required: this.state.needRemarkReason,
                                                message: '请填写补充信息'
                                            },
                                        ],
                                    })(                              <TextArea maxLength={500} autoSize={true} onChange={this.onRemarkChange}></TextArea>)}
                                    <div className={styles.textCount}>
                                        {this.state.remarkReason.length}/500
                                    </div>
                                </Form.Item>

                            </Form>

                        </div>
                </Modal>
            </div>
        )
    }
}

export default Form.create()(LetterOfIntent)