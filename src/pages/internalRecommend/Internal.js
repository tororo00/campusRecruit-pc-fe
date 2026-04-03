import React,{useEffect} from 'react'
import {connect} from 'dva'
import styles from './index.less'
import {recommendSave, FatchRecommendCode, FatchOrganization, FatchPlanList, FatchJobList} from '~/apis'
import {Input, Icon, Menu, Tooltip, Pagination, Select, Form, Row, Col, Button, Radio, Checkbox, message} from 'antd'
import {internalShareBg, internalShareBg2, internalShareLogo} from '~/assets'
import router from 'umi/router'
import {transferCity, updateShareLink, urlParams} from '~/global'
import QRCode from 'qrcode'
import domtoimage from 'dom-to-image';
import moment from 'moment'
import { saveAs } from 'file-saver';

const CheckboxGroup = Checkbox.Group;
const recommendBackgroundImg = 'https://img13.360buyimg.com/imagetools/jfs/t1/305532/4/19263/1454381/687a1a0aF25cb7ee3/807d5f1a299656d2.png'

const {SubMenu} = Menu
const {Option} = Select
const plainOptions = ['企业信息化部', '企业应用产品组'];
const mapProps = ({
                      g: {
                          lists, pageIndex, total, entryType, projectDicts, cityDicts,
                          hotCityList, bgDicts, selProjects, positionDicts, selBgs, selPostions,
                          selCitys, positionName, showHead,fromRecommend
                      }
                  }) => {
    return {
        lists,
        pageIndex,
        total,
        entryType,
        projectDicts,
        cityDicts,
        hotCityList,
        bgDicts,
        selProjects,
        positionDicts,
        selBgs,
        selPostions,
        selCitys,
        positionName,
        showHead,
    }
}
const mapActions =  dispatch => {
    return {
      getResumeDicts:payload => dispatch({type: 'g/getResumeDicts', payload}),
      setStore:payload => dispatch({type: 'g/setStore', payload}),
    }
  }
@connect(mapProps, mapActions)
class Internal extends React.PureComponent {
    constructor(props) {
        super(props)
        this.state = {
            recommendCode:'',
            activeMenu:'internal',
            type:0,
            plan:null,
            checkedDeptList:[],
            checkedDeptName:'',
            jobsList:[{id:'1',name:'11n'},{id:'12',name:'11222n'},{id:'13',name:'1133n'}],
            jobsChecked:[],
            codeImg:'',
            codeImg2:'',
            deptOptions:[{label:'企业信息化部',value:'1',disabled: true}, {label:'企业应用产品组',value:'12'}],
            planOptions:[],
            recommendName:''
        }
    }
    handlerRadioTypeChange = e=>{
        this.setState({
            type: e.target.value,
        });
        this.productQRCode(0)
    }
    handlerRadioPlanChange = e=>{
        this.setState({
            plan: e.target.value,
            jobsChecked:[]
        },()=>{
            this.getJobList()
        });
    }
    handlerDeptChange = (checkedDeptList)=>{
        const {deptOptions} = this.state
        console.log(deptOptions, checkedDeptList)
        const checkedDeptName = deptOptions.find((item)=>{
            return item.value == checkedDeptList[checkedDeptList.length-1]
        })['label']

        this.setState({
            checkedDeptList,
            checkedDeptName:checkedDeptName,
            jobsChecked:[]
          },()=>{
            this.getJobList()
          });
    }
    handleJobChange = jobsChecked=>{
        this.setState({jobsChecked},()=>{this.productQRCode(1)})
    }
    getJobList = ()=>{
        const deptCode = this.state.checkedDeptList[1]||this.state.checkedDeptList[0]
        FatchJobList({
            planId:this.state.plan,
            deptCode:deptCode
        }).then(res=>{
            if(res&&res[0]){
                this.setState({
                    jobsList:res[0]['channelPositionVoList']
                })
            }
            // const deptData = this.state.deptOptions.find(item=>{return item.value == deptCode})
        })
    }
    formSubmitFinish = e=>{
        e.preventDefault();
        this.props.form.validateFields((err, values) => {
            if (!err) {
                recommendSave(values).then(res =>
                {
                    if (res) {message.success('内推提交成功')}})
            }
          });
    }
    // 生成二维码
    productQRCode = (type) => {
        const {jobsChecked, checkedDeptList, deptOptions, recommendName} = this.state
        let codeUrl = ''
        const baseUrl = "https://campus.jd.com/api/wx/position/index#/?"

        const deptCode = checkedDeptList[1]||checkedDeptList[0]
        
        const deptName = (deptOptions.find((item)=>{return item.value == deptCode}) || {})['fullLabel']
        
        const params = `selectJobs=${encodeURIComponent(JSON.stringify(jobsChecked))}&deptCode=${deptCode}&deptName=${encodeURIComponent(deptName)}&recommendName=${encodeURIComponent(recommendName)}`
        // checkedDeptList
        codeUrl = type == 0 ? baseUrl: `${baseUrl}${params}&fromRecommend=true&`


        // encodeURIComponent(JSON.stringify(jobsChecked))
        console.log('公众号二维码地址：',`${codeUrl}emplErp=${this.state.recommendCode}`)
        QRCode.toDataURL(`${codeUrl}emplErp=${this.state.recommendCode}`).then(url => {
            this.setState({codeImg: url});
        }).catch(err => {
                message.error('图片生成失败，请重试', 2)
        })
        if(type === 0){
            console.log('joy yon----',`https://campus.jd.com/api/wx/position/index?type=internship&emplErp=${this.state.recommendCode}#/?emplErp=${this.state.recommendCode}`)
            QRCode.toDataURL(`https://campus.jd.com/api/wx/position/index?emplErp=${this.state.recommendCode}#/?emplErp=${this.state.recommendCode}`).then(url => {
                this.setState({codeImg2: url});
            }).catch(err => {
                    message.error('图片生成失败，请重试', 2)
            })
        }
    }
    loadCodeImg = (codeImg='codeImg')=>{
        domtoimage.toBlob(document.getElementById(codeImg)).then(function (blob) {
            saveAs(blob, '内推二维码.png');
        });
    }
    componentDidMount() {
        // window.location.href = `https:\/\/ssa.jd.com/sso/login?ReturnUrl=${window.location.href}`
        // window.open(`https:\/\/ssa.jd.com/sso/login?ReturnUrl=${window.location.href}`)
        // 获取推荐码
        FatchRecommendCode().then(res=>{
            if(res.success){
                this.setState({recommendCode:res.data},()=>{
                    this.productQRCode(0)
                })
            }else {
                if(window.location.href.includes('http')){

                }
                const loginUrl = window.location.href.includes('http')?'http:\/\/test.ssa.jd.com/sso/login?':'https:\/\/ssa.jd.com/sso/login?'
                window.location.href = `${loginUrl}ReturnUrl=${window.location.href}`
            }
        })
        // 获取部门信息
        FatchOrganization().then(res=>{
            if(res.success){
                const {deptOptions} = this.state
                const organizationFullPath = res.data.organizationFullPath.split('/').filter(item=>{return !!item})
                const organizationFullname = res.data.organizationFullName.split('-')
                const sliceIndex = organizationFullPath.length>3 ? 2 : organizationFullPath.length-2
                const label1 = organizationFullname.slice(sliceIndex,sliceIndex+1).join('')
                const label2 = organizationFullname.slice(sliceIndex+1,sliceIndex+2).join('')
                const fullLabel1 = organizationFullname.slice(0,sliceIndex+1).join('-')
                const fullLabel2 = organizationFullname.slice(0,sliceIndex+2).join('-')
                const value1 = organizationFullPath.slice(0,sliceIndex+1).join('/')
                const value2 = organizationFullPath.slice(0,sliceIndex+2).join('/')
                
                this.setState({checkedDeptList:[value1],recommendName:res.data.realName},()=>{
                    this.getJobList()
                })
                
                this.setState({deptOptions:[{...deptOptions[0],label:label1,value:value1,fullLabel:fullLabel1},{...deptOptions[1],label:label2,value:value2,fullLabel:fullLabel2}]},()=>{
                    this.handlerDeptChange([value1])
                })

                const organizationPath = value1
                // const organizationPath = res.data.organizationFullPath
                FatchPlanList({organizationPath:"/" + organizationPath}).then(res=>{
                    if(res.success && res.data){
                        this.setState({
                            planOptions:res.data,
                            plan:res.data[0]['planId']
                        })
                    }
                })
            }
        })
    }

    render() {
        const { getFieldDecorator } = this.props.form
        const {jobsList, jobsChecked,codeImg, codeImg2, deptOptions,checkedDeptList, checkedDeptName, planOptions,type, plan, recommendCode} = this.state;
        return (
            <div  className={styles.internalWrapper }>
                <div className={styles.redColor} >
                    本次校招内推面向京东校园招聘的全部项目，具体项目详情您可以访问campus.jd.com了解，感谢您的关注和支持！
                </div>
                <div className={styles.grayColor}>
                    内推是公司提供给员工进行人才推荐的平台与通道，属免费无偿性质。公司将严惩利用内推谋取私利等一切有违价值观的行为，在此前提下我们非常欢迎每一位京东人为公司输送优质人才，内推出你的京东范儿！
                </div>
                <div className={styles.titleWrap}>
                    <div className={styles.redColor}>
                    方式一: 复制下方文字及图片，更快开启你的校招内推
                    </div>
                </div>
                <div className={styles.subTitleWrap}>
                    <div className={styles.subTitleGrayText}>
                        京东校园招聘正式开启啦
                    </div>
                    <div className={styles.subTitleGrayText}>
                        这是我的专属内推码   <span className={styles.subTitleRedText}>{recommendCode}</span>
                    </div>
                    <div className={styles.subTitleGrayText}>
                        加入京东，更快到达你想要的未来~
                    </div>
                </div>

                <div className={styles.codeWrap}>
                    <div className={styles.subTitleBlackText}>
                        二维码分享链接
                    </div>
                    <Radio.Group onChange={this.handlerRadioTypeChange} value={type}>
                        <Radio value={0}>官网链接</Radio>
                        <Radio value={1}>部门岗位链接</Radio>
                    </Radio.Group>
                    <div className={`${styles.codeContentWrap} ${type==0?styles.codeContentWrapC:''}`}>
                        {
                            type==1&&<div className={styles.codeFormWrap}>
                                        <div>
                                            {
                                               planOptions.length>0&&<Radio.Group onChange={this.handlerRadioPlanChange} value={plan}>
                                                    {
                                                        planOptions.map(item=>{
                                                            return <Radio value={item.planId}>{item.planName}</Radio>
                                                        })
                                                    }
                                                </Radio.Group>
                                            }
                                            <CheckboxGroup
                                                options={deptOptions}
                                                value={checkedDeptList}
                                                onChange={this.handlerDeptChange}
                                            />
                                        </div>
                                    <div className={styles.jobsWrap}>
                                        <div className={styles.jobsWrapTitle}>
                                        职位名称
                                        </div>
                                        <Select
                                            getPopupContainer={triggerNode => triggerNode.parentNode}
                                            mode="multiple"
                                            placeholder="请选择职位"
                                            value={jobsChecked}
                                            onChange={this.handleJobChange}
                                            style={{ width: '100%' }}
                                            filterOption={(input, option) =>
                                                option.props.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                                            }
                                        >
                                        {
                                            jobsList.map((item)=>{
                                                return <Option key={item.publishId}>{`${checkedDeptName}-${item.positionName}`}</Option>
                                            })
                                        }
                                        </Select>
                                    </div>
                                </div>
                            }
                            {
                                ((type!=0 && jobsChecked.length)||type==0)&&<div className={`${styles.codeImgWrap} ${type==0?styles.codeImgWrapM:''}`}>
                                <div className={styles.imgCodeWrap} id="codeImg">
                                    <div></div>
                                    <img src={recommendBackgroundImg} className={styles.shareback} />
                                    <span className={styles.shareCodeText}>{recommendCode}</span>
                                    <img src={codeImg} className={styles.QRcode}/>
                                </div>
                                <div className={styles.loadImgWrap}>
                                    <Button type="primary" onClick={()=>{this.loadCodeImg('codeImg')}} htmlType="submit">
                                        下载图片
                                    </Button>
                                </div>
                            </div>
                        }
                        {/* {
                        type==0&&<div className={`${styles.codeImgWrap} ${type==0?styles.codeImgWrapM:''}`}>
                                <div className={styles.imgCodeWrap} id="codeImg2">
                                    <img src={internalShareBg2}/ >
                                    <div className={styles.mainCode}>
                                        <img src={codeImg2}/ >
                                        <img className={styles.shareLogo} src={internalShareLogo}/ >
                                    </div>
                                    <div className={styles.codeText}>
                                        <div className={styles.subText}>
                                            扫描二维码立即投递，助你职通京东
                                        </div>
                                        <div className={styles.mainText}>
                                            二维码30天内有效(
                                                {moment().add(30, 'days').format("M月D日")}
                                                前)有效
                                        </div>
                                    </div>
                                </div>
                                <div className={styles.loadImgWrap}>
                                    <Button type="primary" onClick={()=>{this.loadCodeImg('codeImg2')}} htmlType="submit">
                                        下载图片
                                    </Button>
                                </div>
                            </div>
                        } */}
                    </div>
                </div>


                <div className={styles.titleWrap}>
                    <div className={styles.redColor}>
                    方式二: 填写学生信息完成内推
                    </div>
                </div>
                <Form
                    onSubmit={this.formSubmitFinish}
                    name="nest-messages"
                    >
                     <Row gutter={16}>
                        <Col span={20}>
                            <Form.Item name="companyCode" label="学生京东帐号">
                                <Input placeholder="学生京东帐号"  />
                                <span className={styles.formRedColor}>如果不知道京东账号，请填写“暂无”</span>
                            </Form.Item>

                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={20}>
                            <Form.Item name="name" label="学生姓名">
                                {getFieldDecorator('name', {
                                    rules: [
                                    {
                                        required: true,
                                        message: '请输入学生姓名',
                                    },
                                    ],
                                })(<Input placeholder="请输入学生姓名" />)}
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={20}>
                            <Form.Item
                                name="phone"
                                label="手机号"
                            >
                                {getFieldDecorator('phone', {
                                    rules: [
                                        { required: true, message: "请输入手机号" },
                                        {
                                            pattern:
                                            /^((13[0-9])|(14[5,7,8,9])|(15([0-3]|[5-9]))|(16[5,6])|(17[0-8])|(18[0-9])|(19[0-9]))\d{8}$/,
                                            message: "请输入正确的手机号格式",
                                        },
                                    ],
                                })(<Input placeholder="请输入手机号" />)}
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={20}>
                            <Form.Item
                                name="email"
                                label="邮箱"
                            >
                            {getFieldDecorator('email', {
                                    rules: [
                                        { required: true, message: "请输入邮箱" },
                                        {
                                            pattern:
                                            /^([A-Za-z0-9_\-\.\u4e00-\u9fa5])+\@([A-Za-z0-9_\-\.])+\.([A-Za-z]{2,8})$/,
                                            message: "请输入正确的邮箱",
                                        },
                                    ],
                                })(<Input placeholder="请输入邮箱" />)}
                            </Form.Item>
                        </Col>
                    </Row>
                    <div className={styles.formGrayColor}>点击推荐后，系统自动给当前学生发送短信和邮件</div>
                    <div style={{ textAlign: "center", marginTop: "24px" }}>
                        <Form.Item style={{ display: "inline-block" }}>
                            <Button type="primary" htmlType="submit">
                                推荐
                            </Button>
                        </Form.Item>
                    </div>
                 </Form>



            </div>
        )
    }
}

export default Form.create()(Internal);
