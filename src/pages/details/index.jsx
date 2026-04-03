import React from 'react'
import styles from './index.less'
import {iconShareImg, collectImg, activeCollectImg} from '~/assets'
import {
    FetchGetHighestGraduationTime,
    GetPosDetail,
    GetDetailAndRecord,
    CollectPosition,
    CancelCollect,
    DeliverPos,
    GetPositionList,
    CheckGraduateDate,
    GetFilterDict,
    getChannelId,
    GetValidCardNotice
} from '~/apis'
import {connect} from 'dva'
import {Modal, message, Select, Input, Checkbox, Icon, Button, Tooltip} from 'antd'
import {Entry, transferCity, updateShareLink} from '~/global'
import QRCode from 'qrcode'
import router from 'umi/router'
import debounce from 'lodash/debounce';
import OwnSelect from "~/components/OwnSelect";
import UpgradePosition from '~/components/UpgradePosition';
import PositionTagSelect, { UNLIMIT } from '~/components/PositionTagSelect'
import { convertProvinceCity } from "~/utils";
import InternshipDatePicker from "~/components/InternshipDatePicker";

const {confirm} = Modal;
const {Option} = Select;

const mapProps = ({g: {entryType, hadEntry, defaultCode}}) => {
    return {
        entryType,
        hadEntry,
        defaultCode
    }
}
const mapActions = null

// 不展示调剂职位的计划
const noSecondReqIdPlan = [16, 19, 30, 34]

const fetchUser = value => {
    console.log('fetching user', value);
    this.lastFetchId += 1;
    const fetchId = this.lastFetchId;
    this.setState({data: [], fetching: true});
    fetch('https://randomuser.me/api/?results=5')
        .then(response => response.json())
        .then(body => {
            if (fetchId !== this.lastFetchId) {
                // for fetch callback order
                return;
            }
            const data = body.results.map(user => ({
                text: `${user.name.first} ${user.name.last}`,
                value: user.login.username,
            }));
            this.setState({data, fetching: false});
        });
};

@connect(mapProps, mapActions)
class DetailPage extends React.PureComponent {
    constructor(props) {
        super(props)
        this.state = {
            info: {},
            positionId: '',
            showSelect: false,
            selected: {
                workCodeList: [],
                bgCode: [],
                interviewPlace: '',
            },
            QRCOde: null,
            codeValue: this.props.defaultCode || '',//内推码
            adjust: false,// 职位调剂
            secondReqId: '',// 职位调剂列表
            positionList: [],
            positionTotal: 0,
            positionIndex: 0,
            selectFocus: false,
            selectOpen: false,
            workCityListLength: [],
            bgOpen: false,
            showSecondReqId: true,

            // fastestArrivalTime: '', // 最快到岗时间
            // internshipDuration: '', //可实习时长
            internshipDate: [],
            internshipDateStr: [],
            restrictInternshipDatePickerVisible: false, // 限制可实习起止时间打开面板
            highestGraduationTime: '', // 最高毕业时间

            attendanceDays: '', // 出勤天数
            arrivalTimeList: [],
            attendDaysList: [],
            interTimeList: [],
            isYoungPlan: false,
            planCategoryCode: '',
            validCardNoticeData: {}, // 直通卡弹窗信息
            reqTagList: [],
            secondReqTagList: [],
            selectedPosition: [],
            selectedPositionElse: [],
        }
        this.searchPosition = debounce(this.searchPosition, 800);
    }
    componentDidMount() {
        const {id, channelId,recordId=null} = this.props.history.location.query
        console.log("id:"+id)
        this.setState({positionId: id, channelId: channelId})
        if (!id && id !== 0) {
            message.error('该职位已下线', 3)
        } else {
            // 请求职位详情
            let planId = ''
            GetPosDetail({id}).then((res) => {
                if (res && res.success && res.body) {
                    res = res.body
                    planId = res.planId
                    this.setState({planCategoryCode:res.planCategoryCode})
                    //isYoungPlan是否新计划
                    if (res.showInternshipDelivery) {
                        this.getFilterDict(planId)
                        this.setState({
                            isYoungPlan: true
                        })
                    }else{
                        this.setState({
                            isYoungPlan: false
                        })
                    }
                    updateShareLink('detail', this.props.entryType, window.location.href, res.positionName)
                    res.address = []
                    res.addressCode = []
                    res.bgDicts = []
                    res.bgList = []
                    res.interviewList = [];
                    if (res.requirementVoList && res.requirementVoList.length) {
                        res.requirementVoList.forEach((require) => {
                            if (require.workCity && res.address.indexOf(require.workCity) < 0) {
                                res.address.push(require.workCity)
                                res.addressCode.push({label: require.workCity, value: require.workCityCode})
                            }
                            if (require.positionBg && res.bgList.indexOf(require.positionBg) < 0) {
                                res.bgList.push(require.positionBg)
                                res.bgDicts.push({label: require.positionBg, value: require.positionBg})
                            }
                            // if (require.interviewCityCode
                            //     && !res.interviewList.find(item => item.label == require.interviewCity
                            //         || item.value == require.interviewCityCode)) {
                            //     res.interviewList.push({label: require.interviewCity, value: require.interviewCityCode})
                            // }
                        })
                        res.address = transferCity(res.address.join('/'))
                    } else {
                        res.requirementVoList = []
                    }
                    GetPositionList({
                        pageIndex: this.state.positionIndex,
                        pageSize: 100,
                        planIdList: [res.planId],
                        type: 'present'
                    }).then(res2 => {
                        let temp = []
                        for (let i = 0; i < res2.items.length; i++) {
                            if (res2.items[i].reqId != res.reqId) {
                                temp.push({
                                    id: res2.items[i].reqId,
                                    name: res2.items[i].positionName,
                                    reqTagList: res2.items[i].reqTagList,
                                })
                            }
                        }
                        let total = res2.totalNumber - 1
                        if (total > temp.length) {
                            var number = Math.floor((total - temp.length) / 10) + 1;
                            for (let j = 1; j <= number; j++) {
                                GetPositionList({
                                    pageIndex: j,
                                    planIdList: [res.planId],
                                    type: 'present'
                                }).then(res2 => {
                                    total = res2.totalNumber - 1
                                    for (let i = 0; i < res2.items.length; i++) {
                                        if (res2.items[i].reqId != res.reqId) {
                                            temp.push({
                                                id: res2.items[i].reqId,
                                                name: res2.items[i].positionName,
                                                reqTagList: res2.items[i].reqTagList,
                                            })
                                        }
                                    }

                                })
                            }
                        }
                        this.setState({
                            positionList: temp,
                            positionTotal: res2.totalNumber - 1,
                            showSecondReqId: res.adjustReq
                        })
                    })
                    if(res?.reqTagList){
                        res.reqTagList = res.reqTagList.filter(item => item.activated)
                    }
                    this.setState({info: res})
                    this.getValidCardNotice(planId)
                } else if (res && !res.success && res.body && res.body.message) {
                    message.error(res.body.message, 3)
                } else {
                    message.error('该职位已下线', 3)
                }
            })

            this.getHighestGraduationTime();
        }
        this.onHideShareBox()
    }

    getHighestGraduationTime = async () => {
            // const highestGraduationTime = '2026-4-27'
            const highestGraduationTime = await FetchGetHighestGraduationTime()();
            const graduationDate = new Date(highestGraduationTime).setHours(0, 0, 0, 0);
            const today = new Date().setHours(0, 0, 0, 0);
            // 检查毕业日期与今天的天数差（包含当天）
            const daysDiff = Math.ceil((graduationDate - today) / (1000 * 60 * 60 * 24)) + 1;
            if (daysDiff < 60) {
                this.setState({
                    restrictInternshipDatePickerVisible: true,
                    highestGraduationTime,
                })
            } else {
                this.setState({
                    highestGraduationTime,
                })
            }
    }

    getFilterDict = (planId) => {
        Promise.all([
            GetFilterDict('getEarliestArrivalTimeList', planId)(),
            GetFilterDict('getInternshipDaysList', planId)(),
            GetFilterDict('getWorkWeeklyDaysList ', planId)()
        ]).then(res => {
            this.setState({
                arrivalTimeList: res[0].data,
                interTimeList: res[1].data,
                attendDaysList: res[2].data,
            })
        }).catch(e => {
            console.log(e)
        })
    }
    getValidCardNotice = (planId) =>{
        GetValidCardNotice(planId)().then(res=>{
            if(res?.success){
                this.setState({
                    validCardNoticeData: res.body,
                })
            }else{
                res?.body?.message && message.error(res?.body?.message, 3)
            }
        })
    }

    getBgDicts = (workCodeList) => {
        let tempBgDicts = []
        let tempBgList = []
        var info1 = this.state.info;
        this.state.info.requirementVoList.forEach(item => {
            let temp = workCodeList.find(workCode =>
                workCode == item.workCityCode
            )
            if ((workCodeList.length == 0 || temp) && tempBgList.indexOf(item.positionBg) < 0) {
                tempBgList.push(item.positionBg)
                tempBgDicts.push({label: item.positionBg, value: item.positionBg})
            }
        })
        info1.bgDicts = tempBgDicts
        return tempBgDicts
    }

    getWorkCodeList = (bgCode) => {
        let tempAddress = []
        let tempAddressCode = []
        var info1 = this.state.info;
        let all = bgCode.length > 0 && bgCode[0] == '不限'
        this.state.info.requirementVoList.forEach(item => {
            let temp = bgCode.find(bg =>
                bg == item.positionBg
            )
            if ((bgCode.length == 0 || temp || all) && tempAddress.indexOf(item.workCity) < 0) {
                tempAddress.push(item.workCity)
                tempAddressCode.push({label: item.workCity, value: item.workCityCode})
            }
        })
        info1.addressCode = tempAddressCode
        return tempAddressCode
    }

    getInterviewList = (workCodeList, bgList) => {
        if (bgList.length == 0 || workCodeList.length == 0) {
            return;
        }
        let all = bgList.length > 0 && bgList[0] == '不限'
        let tempInterviewList = []
        let tempInterviewCodeList = []
        var info1 = this.state.info;
        this.state.info.requirementVoList.forEach(item => {
            let temp = workCodeList.find(workCode =>
                workCode == item.workCityCode
            )
            let tempBg = bgList.find(bg => item.positionBg == bg)
            if (temp && (all || tempBg) && tempInterviewCodeList.indexOf(item.interviewCityCode) < 0) {
                tempInterviewCodeList.push(item.interviewCityCode)
                tempInterviewList.push({label: item.interviewCity, value: item.interviewCityCode})
            }
        })

        info1.interviewList = tempInterviewList
        var find = tempInterviewCodeList.find(c => c == this.state.selected.interviewPlace);
        if (!find) {
            this.setState({
                selected: {...this.state.selected, interviewPlace: ''},
                info: info1
            })
        } else {
            this.setState({
                info: info1
            })
        }

    }

    getWorkCityList = (workCodeList) => {
        let addressCode = this.state.info.addressCode
        let workCityList = []
        if (workCodeList && workCodeList.length > 0) {
            for (let i = 0; i < workCodeList.length; i++) {
                var t = addressCode.find(item => workCodeList[i] == item.value);
                if (t) {
                    workCityList.push({
                        value: workCodeList[i],
                        label: t.label
                    })
                }
            }
            if ((workCodeList.length == 3 || workCodeList.length == addressCode.length) &&
                (this.state.workCityListLength != workCodeList.length) && addressCode.length != 0) {
                this.onCitySure(workCodeList)
                this.setState({selectOpen: false}
                )
            } else if (this.state.workCityListLength > workCityList.length && !this.state.selectOpen) {
                this.onCitySure(workCodeList)
            }

        } else if (this.state.workCityListLength > 0 && !this.state.selectOpen) {
            this.onCitySure(workCodeList)
        }
        this.setState({workCityListLength: workCityList.length})
        return workCityList
    }

    onHideShareBox = () => {
        document.body.addEventListener('click', (e) => {
            let attributes = Object.values(e.target.attributes);
            if (!attributes.length || !attributes.find(item => item.name == 'data-share')) {
                this.setState({QRCOde: null})
            }
        })
    }

    handleChangeCollect = () => {
        const {info, positionId} = this.state
        const {
            info: {
                isFavorites = false, publishId = '', positionName = '', jobCategory = '',
                address = '', bgList = [], educationCondition = '', recruitType = ''
            }
        } = this.state
        if (isFavorites) {
            //取消收藏
            CancelCollect({id: positionId}).then((res) => {
                if (res) {
                    this.setState({info: {...info, isFavorites: false}})
                    message.info('取消收藏', 1)
                }
            })
        } else {
            //收藏
            const params = {
                publishId: publishId,
                recruitType,
                positionName: positionName,
                jobCategory: jobCategory,
                workCity: address,
                positionBg: bgList.join('/'),
                educationCondition: educationCondition
            }
            CollectPosition(params).then((res) => {
                if (res) {
                    this.setState({info: {...info, isFavorites: true}})
                    message.info('已收藏', 1)
                }
            })
        }
    }

    productQRCode = () => {
        QRCode.toDataURL("http://campus.jd.com/api/wx/position/index?type=present#/details?type=present&id=" + this.state.positionId).then(url => {
            this.setState({QRCOde: url});
        })
            .catch(err => {
                message.error('图片生成失败，请重试', 2)
            })
    }

    handleToDeliver = () => {
        const {info: {publishId}} = this.state
        if (!this.props.hadEntry) {
            Entry()
        }
        {
            CheckGraduateDate({
                planId: this.state.info.planId,
                publishId: publishId
            }).then((res) => {
                
                if (res) {
                    if (res.success) {
                      if(this.state.validCardNoticeData?.notice){
                        const that = this;
                        confirm({
                            title: <div>您有{this.state.validCardNoticeData?.validCardCount}张符合条件的直通卡待使用，本次投递将使用直通卡，直通卡权益说明：<p>1、每张符合条件的直通卡拥有1次直通终面的机会</p><p>2、仅第一志愿支持直通，请谨慎选择</p></div>,
                            content:'',
                            okText: '继续投递',
                            okType: 'danger',
                            autoFocusButton: null,
                            onOk() {
                                that.setState({ showSelect: true, codeValue: that.props.defaultCode });
                            }
                        })
                      }else{
                          // 从管理端跳过来的链接有channelId，有channelId调接口展示内推码
                          let channelDefaultId = sessionStorage.getItem("channelId");
                          if (channelDefaultId) {
                            getChannelId({
                              planId: this.state.info.planId,
                              channelId: channelDefaultId,
                            }).then((res) => {
                              this.setState({ showSelect: true, codeValue: JSON.parse(JSON.stringify(res.body)),});
                            }).catch((err) => {
                              console.log(err);
                            });
                          } else {
                            this.setState({ showSelect: true, codeValue: this.props.defaultCode });
                          }
                      }
                    } else if (!res.success && (res.body.message.indexOf("毕业时间") >= 0 || res.body.message.indexOf("直通卡") >= 0)) {
                        confirm({
                            title: res.body.message,
                            content: '',
                            okText: '知道了',
                            okType: 'danger',
                            cancelButtonProps: { style: { display: 'none' } },
                            autoFocusButton: null,
                            onOk() {

                            },
                        })

                    } else if (!res.success && (res.body.message.indexOf('教育背景') >= 0 || res.body.message.indexOf('简历信息') >= 0)) {
                        confirm({
                            title: res.body.message,
                            content: '',
                            okText: '去填写',
                            okType: 'danger',
                            cancelText: '取消',
                            autoFocusButton: null,
                            onOk: () => {
                                //跳转到我的简历页面
                                router.push({pathname: '/resume', query: {type: this.props.entryType, from: encodeURIComponent(window.location.href)}})
                            },
                            onCancel() {
                                // console.log('Cancel');
                            },
                        })
                    } else{
                        confirm({
                            title: res.body.message,
                            cancelText: '取消',
                            okText:'确定',
                            autoFocusButton: null,
                        })
                    }
                } else {
                    console.log(res)
                    // message.error("系统异常")

                }
            })
        }


    }

    hideSelect = () => {
        this.setState({showSelect: false})
    }

    sureSelect = () => {
        const {
            selected: {workCodeList, bgCode, interviewPlace}, 
            codeValue, 
            channelId, 
            adjust, 
            secondReqId,
            info: { reqTagList },
            selectedPosition,
            selectedPositionElse,
            secondReqTagList,
            internshipDate,
            internshipDateStr
        } = this.state
        const {fastestArrivalTime = '', internshipDuration = '', attendanceDays = '', isYoungPlan = false} = this.state;
        if (!workCodeList || workCodeList.length == 0) {
            message.error('请选择工作地点', 2)
        } else if (!bgCode || bgCode.length == 0) {
            message.error('请选择业务方向', 2)
        } else if (!interviewPlace) {
            message.error('请选择面试地点', 2)
        } else if (adjust && !secondReqId) {
            message.error('请选择调剂岗位', 2)
        }
        else if (isYoungPlan && !internshipDate?.length === 2) {
            message.error('请选择可实习起止时间', 2);
        }
        else if (isYoungPlan && !attendanceDays) {
            message.error('请选择每周出勤天数', 2)
        } else if (
      reqTagList &&
      reqTagList.length > 0 &&
      selectedPosition.length === 0
    ) {
      message.error("请选择职位意向标签", 2);
    } else if (
      secondReqTagList && secondReqTagList.length > 0 &&
      selectedPositionElse.length === 0
    ) {
      message.error("请选择职位意向标签", 2);
    }  else {
            const {info: {publishId, addressCode}, secondReqId} = this.state
            let tempBgCode = ''
            for (let i = 0; i < bgCode.length; i++) {
                if (i != bgCode.length - 1) {
                    tempBgCode += bgCode[i] + ','
                } else {
                    tempBgCode += bgCode[i]
                }
            }
            let params = {
                internalChannelId: channelId || '',
                publishId: publishId,
                hopeCity: '',
                hopeCityCode: workCodeList[0], //期望城市code
                secondHopeCity: '',
                secondHopeCityCode: workCodeList.length > 1 ? workCodeList[1] : null,
                thirdHopeCity: '',
                thirdHopeCityCode: workCodeList.length > 2 ? workCodeList[2] : null,
                intentionalBusiness: tempBgCode,
                introductionCode: codeValue, //内推码
                interviewPlace: interviewPlace, //面试地点code
                secondReqId: secondReqId,
                firstChoiceTagCodeList: selectedPosition,
                secondChoiceTagCodeList: selectedPositionElse,
            }
            for (let i = 0; i < addressCode.length; i++) {
                if (addressCode[i].value == workCodeList[0]) {
                    params.hopeCity = addressCode[i].label
                    continue
                }
                if (workCodeList.length > 1 && addressCode[i].value == workCodeList[1]) {
                    params.secondHopeCity = addressCode[i].label
                    continue
                }
                if (workCodeList.length > 2 && addressCode[i].value == workCodeList[2]) {
                    params.thirdHopeCity = addressCode[i].label
                    continue
                }
            }
            this.hideSelect()
            // 新计划 提交增加参数逻辑
            if (this.state.isYoungPlan) {
                // params.internshipBeginDate = fastestArrivalTime;
                // params.internshipDays = internshipDuration;
                params.internshipStartDate = internshipDateStr[0],
                params.internshipEndDate = internshipDateStr[1],
                params.workWeeklyDays = attendanceDays
            }
            DeliverPos(params).then((res) => {
                if (res && res.success) {
                    // message.success('投递成功')
                    this.props.history.push({
                        pathname: '/deliverSuccess',
                    })
                } else if (res && res.body && res.body.message) {
                    if (res.body.message.indexOf('教育背景') >= 0 || res.body.message.indexOf('简历信息') >= 0) {
                        confirm({
                            title: res.body.message,
                            content: '',
                            okText: '去填写',
                            okType: 'danger',
                            cancelText: '取消',
                            autoFocusButton: null,
                            onOk: () => {
                                //跳转到我的简历页面
                                router.push({pathname: '/resume', query: {type: this.props.entryType, from: encodeURIComponent(window.location.href)}})
                            },
                            onCancel() {
                                // console.log('Cancel');
                            },
                        })
                    } else if (res.body.message.indexOf('毕业时间') >= 0) {
                        confirm({
                            title: res.body.message,
                            content: '',
                            okType: 'danger',
                            autoFocusButton: null,
                            onOk() {

                            },
                            onCancel() {
                                // console.log('Cancel');
                            },
                        })
                    } else if (res.body.code == 307 || res.code == 307) {
                        // https://passport.jd.com/new/login.aspx?ReturnUrl=
                        window.location.href = res.body.message + window.location.href
                    } else {
                        confirm({
                            title: res.body.message,
                            cancelText: '取消',
                            okText:'确定',
                            autoFocusButton: null,
                        })
                    }
                } else {
                    message.error('投递失败', 2)
                }
            })
        }
    }

    changeCodeValue = (e) => {
        this.setState({codeValue: e.target.value})
    }

    handleCopy = () => {
        var aux = document.createElement("input");
        aux.setAttribute("value", "http://campus.jd.com/api/wx/position/index?type=present#/details?type=present&id=" + this.state.positionId);
        document.body.appendChild(aux);
        aux.select();
        document.execCommand("Copy");
        document.body.removeChild(aux);
        message.success('复制成功', 1);
    }

    handleByPopupScroll = (e) => {
        let {target} = e
        //当前滚动到的位置
        let start = target.scrollTop + target.offsetHeight
        //最后的位置
        let end = target.scrollHeight

        //滚动到顶部
        if (target.scrollTop == 0) {
            //处理逻辑......
        } else {
            //滚动底部
            var length = this.state.positionList.length;
            var positionTotal = this.state.positionTotal;
            if (start == end && length < positionTotal) {
                let index = this.state.positionIndex + 1
                GetPositionList({
                    pageIndex: index,
                    planIdList: [this.state.info.planId],
                    type: 'present'
                }).then(res => {
                    let temp = this.state.positionList
                    res.items.forEach(item => {
                        if (item.reqId != this.state.info.reqId) {
                            temp.push({
                                id: item.reqId,
                                name: item.positionName
                            })
                        }

                    })
                    this.setState({positionList: temp, positionIndex: index})
                })
            }
        }
    }

    searchPosition = (e) => {

        let index = 0
        GetPositionList({
            pageIndex: index,
            planIdList: [this.state.info.planId],
            type: 'present',
            positionName: e
        }).then(res => {
            let temp = []
            res.items.forEach(item => {
                if (item.reqId != this.state.info.reqId) {
                    temp.push({
                        id: item.reqId,
                        name: item.positionName,
                        reqTagList: item.reqTagList,
                    })
                }

            })
            this.setState({positionList: temp, positionIndex: index, positionTotal: res.totalNumber - 1})
        })


    }

    getBgHeight = (number) => {
        return {height: Math.floor(number / 4) * 30 + 73};
    }

    onCitySure = (workCodeList) => {
        var info1 = this.state.info;
        var bgCode = this.state.selected.bgCode;
        var requirementVoList = info1.requirementVoList;
        const {selected} = this.state
        let tempBgName = []
        let tempBgDicts = []
        if (workCodeList && workCodeList.length > 0) {
            requirementVoList.forEach(item => {
                var t = workCodeList.find(c => c == item.workCityCode);
                if ((t) && item.positionBg && tempBgName.indexOf(item.positionBg) < 0) {
                    tempBgName.push(item.positionBg)
                    tempBgDicts.push({label: item.positionBg, value: item.positionBg})
                }
            })
        }


        var length = bgCode.length;
        for (let i = 0; i < length; i++) {
            var find = tempBgName.find(item => item == bgCode[i]);
            if (!find && bgCode[0] != '不限') {
                bgCode.splice(i, 1)
                i--;
                length--;
            }
        }
        info1.bgDicts = tempBgDicts
        this.setState({selected: {...selected, bgCode: bgCode}, info: info1})
        if (workCodeList.length > 0 && bgCode.length > 0) {
            this.getInterviewList(workCodeList, bgCode)
        } else if (workCodeList.length == 0) {
            this.setState({selected: {...selected, interviewPlace: '', bgCode: []}})
        } else {
            this.setState({selected: {...selected, interviewPlace: ''}})
        }

    }

    onBgSure = (bgCode) => {
        console.log("======bgsure====", bgCode)
        const {selected} = this.state
        var workCodeList = selected.workCodeList;
        // var info1 = this.state.info;
        // let all = bgCode.length == 0 || bgCode[0] == "不限"
        // var requirementVoList = info1.requirementVoList;
        // let tempAddress = []
        // let tempAddressCode = []
        // requirementVoList.forEach(item => {
        //     var t = bgCode.find(code => code == item.positionBg);
        //     if ((all || t) && item.workCity && tempAddress.indexOf(item.workCity) < 0) {
        //         tempAddress.push(item.workCity)
        //         tempAddressCode.push({label: item.workCity, value: item.workCityCode})
        //     }
        // })
        // var length = workCodeList.length;
        // for (let i = 0; i < length; i++) {
        //     var find = tempAddressCode.find(item => item.value == workCodeList[i]);
        //     if (!find) {
        //         workCodeList.splice(i, 1)
        //         i--;
        //         length--
        //     }
        // }
        // info1.addressCode = tempAddressCode
        // this.setState({selected: {...selected, workCodeList: workCodeList}, info: info1})
        if (bgCode.length > 0 && workCodeList.length > 0) {
            this.getInterviewList(workCodeList, bgCode)
        } else {
            this.setState({selected: {...selected, interviewPlace: ''}})
        }
    }

    onCityChange = (v) => {
        const {selected} = this.state
        if (v.length > 3) {
            message.error("最多选择三个城市")
        } else {
            this.setState({
                selected: {
                    ...selected,
                    workCodeList: v
                }
            })

        }

    }

    onBgChange = (v) => {
        console.log(v)
        const {selected} = this.state


        let flag = false
        for (let i = 0; i < v.length; i++) {
            if (v[i] == "不限") {
                if (i == v.length - 1) {
                    flag = true
                    v = ["不限"]
                    this.setState({bgOpen: false})
                } else {
                    v.splice(i, 1)
                }
                break
            }
        }
        var all = v.length == this.state.info.bgDicts.length && v.length != 0;
        if (all) {
            this.setState({bgOpen: false})
        }
        var length = selected.bgCode.length;
        var length1 = v.length;
        if (((length > length1 || flag) && !this.state.bgOpen) || (v[0] == "不限" && v.length == 1) || all) {
            this.onBgSure(v)
        }
        if (v.length == 0) {
            this.setState({
                selected: {
                    ...selected,
                    bgCode: v,
                    interviewPlace: ' '
                }
            })
        } else {
            this.setState({
                selected: {
                    ...selected,
                    bgCode: v
                }
            })
        }


    }

    // 选择调剂职位
    handleSelectReqTagList = (value) => {
        const target = this.state.positionList.find((item) => item.id === value);
        if (target) {
            this.setState({
                secondReqTagList: (target.reqTagList || []).filter(item => item.activated),
            });
        }
    };

    render() {
        let {
            info: {
                positionName = '',
                addressCode = [], 
                bgDicts = [], 
                jobDirection = '',
                jobCategory = '', 
                bgList = [], 
                address = '', 
                interviewList = [],
                workContent = '', 
                qualification = '', 
                isFavorites = false,
                deliveryParam={},
                showOnlyCardDelivery = false, 
                showUseCardRights = false,
                reqTagList = [],
            },
            arrivalTimeList = [], 
            attendDaysList = [], 
            interTimeList = [],
            secondReqTagList = [],
        } = this.state
        const {showSelect, selected, codeValue, fastestArrivalTime, internshipDuration, attendanceDays,planCategoryCode, restrictInternshipDatePickerVisible} = this.state
        if (workContent && workContent.includes('任职资格')) {
            const replaceStr1 = workContent.includes('任职资格：') ? '任职资格：' : (workContent.includes('任职资格:') ? '任职资格:' : '任职资格')
            const replaceStr2 = workContent.includes('工作内容：') ? '工作内容：' : (workContent.includes('工作内容:') ? '工作内容:' : '工作内容')
            let tempStr = workContent.split(replaceStr1)
            workContent = tempStr[0].replace(replaceStr2, '')
            qualification = tempStr[1]
        }
        let filterShi = []
        addressCode.forEach((item) => {
            let label = convertProvinceCity(item.label)
            if (!filterShi.find(item => item.label === label)) {
                filterShi.push({label, value: item.value})
            }
        })
        const options = this.state.positionList.map((item, index) => <Select.Option className={styles.selectHid} key={index} value={item.id}>
        <Tooltip placement="topLeft" title={item.name}>{item.name}</Tooltip></Select.Option>)
        let interviewValue = this.state.selected.interviewPlace
        let warnText = '';
        if(showOnlyCardDelivery && showUseCardRights){
            warnText = '当前为「直通卡兑换期」，仅支持拥有对应直通卡的同学投递，其他同学可关注“京东招聘”公众号的后续推送哦~'
        }else if(showOnlyCardDelivery && !showUseCardRights){
            warnText = '当前项目为提前批，仅支持使用【直通卡】投递'
        }else if(!showOnlyCardDelivery && showUseCardRights){
            warnText = '使用【直通卡】投递，可直通终面'
        }
        return (
            <div className={styles.pageMain} onClick={() => {
                if (this.state.selectOpen) {
                    this.onCitySure(this.state.selected.workCodeList)
                }
                if (this.state.bgOpen) {
                    this.onBgSure(this.state.selected.bgCode)
                }
                this.setState({selectOpen: false, bgOpen: false})
            }}>
                <UpgradePosition/>
                <div className={styles.wrapper}>
                    <div className={styles.positionTop}>
                        <p>
                            <span>{positionName}</span>
                            {/* <div className={styles.shareContainer} onClick={this.handleChangeCollect}>
                                <img src={isFavorites ? activeCollectImg : collectImg}/>
                                <span>收藏</span>
                            </div> */}
                            <div className={[styles.shareContainer, styles.shareBox].join(' ')}>
                                <img src={iconShareImg} onClick={this.productQRCode} data-share/><span data-share
                                                                                                       onClick={this.productQRCode}>分享</span>
                                {this.state.QRCOde ? <div className={styles.shareCodeContent}>
                                    <p>微信分享</p>
                                    <img src={this.state.QRCOde}/>
                                    <p id="locationUrl">{"http://campus.jd.com/api/wx/position/index?type=present#/details?type=present&id=" + this.state.positionId}</p>
                                    <p data-share onClick={this.handleCopy}>复制分享</p>
                                </div> : null}
                            </div>
                        </p>
                        <p>
                            {jobDirection ? <span>{jobDirection}</span> : null}
                            {jobCategory ? <span>{jobCategory}</span> : null}
                            {bgList.map(item => <span>{item}</span>)}
                        </p>
                    </div>
                    <p className={styles.itemTitle}>工作地点</p>
                    <p className={styles.itemContent}>{address}</p>
                    <p className={styles.itemTitle}>工作内容</p>
                    <div className={styles.contentBox}
                         dangerouslySetInnerHTML={{__html: workContent ? workContent.replace(/\n/g, "<br/>") : null}}>
                    </div>
                    {
                        !!qualification && <>
                            <p className={styles.itemTitle}>任职资格</p>
                            <div className={styles.contentBox}
                                 dangerouslySetInnerHTML={{__html: qualification ? qualification.replace(/\n/g, "<br/>") : null}}>
                            </div>
                        </>
                    }
                    <div style={{marginBottom:'50px'}}>
                        <div className={styles.bottom}>
                            <div onClick={this.handleToDeliver}>投递简历</div>
                        </div>
                        {
                            warnText && <div style={{marginTop:'10px'}}>{warnText}</div>
                        }
                    </div>
                </div>

                {showSelect && <Modal
                    visible={showSelect}
                    className={styles.deliverModal}
                    width={932}
                    footer={null}
                    bodyStyle={{padding: "8px 32px"}}
                    onCancel={this.hideSelect}
                >
                    <div className={styles.deliverContent}>
                        <div className={styles.titleNew}>
                            <p className={styles.bigTitle}>{positionName || '投递信息'}</p>
                            {/* {planCategoryCode === 'JDS'?<p className={styles.subTitle}>本项目中您仅能投递一次，但可以通过接受职位调剂投递第二志愿岗位 </p>:<p className={styles.subTitle}>你可以投递2个不同的人才项目，每个项目只能投递一个职位。</p>} */}
                        </div>
                        <div className={styles.deliverSelect}>
                            <div className={styles.module}>
                                <div className={styles.moduleTitle}>{'投递信息'}</div>
                                <div className={styles.moduleContent}>
                                    <div className={styles.formItem} onClick={e => {
                                        e.stopPropagation()
                                    }}>
                                        <p className={styles.requiredField}>期待工作地点：<Icon type="info" style={{
                                            background: "grey",
                                            color: "white",
                                            borderRadius: "50%",
                                            fontSize: "12px"
                                        }}/>
                                            <span style={{color: "#aeaeae", fontSize: "12px"}}> 志愿顺序分先后，拖动将改变志愿顺序</span>
                                        </p>
                                        <div onClick={(e) => {
                                            if (this.state.bgOpen) {
                                                this.onBgSure(this.state.selected.bgCode)
                                            }
                                            this.setState({selectOpen: true, bgOpen: false})
                                        }} className={styles.noBorder}>
                                            <Select 
                                                placeholder="请选择一至三个工作城市" style={{width: '100%'}}
                                                onChange={v => this.onCityChange(v)}
                                                mode="multiple"
                                                value={this.state.selected.workCodeList} autoFocus={false}
                                                open={this.state.selectOpen}
                                                getPopupContainer={(target) => {
                                                    return document.querySelector(`.${styles.dndSelect}`) || target.parentElement
                                                }}
                                                dropdownClassName={styles.selectMenu}
                                            >
                                                {filterShi.map(item => <Option
                                                    value={item.value}>{item.label}</Option>)}
                                            </Select>
                                            <div className={styles.dndSelect} style={this.state.selectOpen ? {
                                                boxShadow: "0 0 0 2px rgb(234 28 28 / 20%)",
                                                border: "1px solid red"
                                            } : {}}>
                                                <OwnSelect
                                                    dataList={this.getWorkCityList(this.state.selected.workCodeList)}
                                                    changeDataList={(data) => {
                                                        let temp = data.map(item => item.value);
                                                        const {selected} = this.state
                                                        this.setState({selected: {...selected, workCodeList: temp}})
                                                    }}
                                                    isOpen={this.state.selectOpen}
                                                >

                                                </OwnSelect>
                                            </div>
                                        </div>

                                    </div>

                                    <div className={styles.formItem} style={this.state.selected.bgCode.length > 4
                                        ? this.getBgHeight(this.state.selected.bgCode.length) : {}}>
                                        <p className={styles.requiredField}>意向业务方向：<Tooltip title={'您的简历会优先推荐给意向业务单元面试官，3个工作日后若未筛选通过将推荐给全部业务单元'}><Icon type="info" style={{
                                            background: "grey",
                                            color: "white",
                                            borderRadius: "50%",
                                            fontSize: "12px"
                                        }}/></Tooltip></p>
                                        <div onClick={(e) => {
                                            e.stopPropagation()
                                            if (this.state.selectOpen) {
                                                this.onCitySure(this.state.selected.workCodeList)
                                            }
                                            if (!this.state.bgOpen && !(!this.state.selected.workCodeList || this.state.selected.workCodeList.length == 0)) {
                                                this.setState({bgOpen: true, selectOpen: false})
                                            }
                                        }
                                        }>
                                            <Select 
                                                    placeholder="请选择业务方向" 
                                                    style={{width: '100%'}}
                                                    onChange={v => {
                                                        this.onBgChange(v)
                                                    }}
                                                    disabled={!this.state.selected.workCodeList || this.state.selected.workCodeList.length == 0}
                                                    value={this.state.selected.bgCode}
                                                    mode="multiple" 
                                                    open={this.state.bgOpen}
                                                >
                                                {bgDicts.length > 0 ? <Option value="不限">不限</Option> : null}
                                                {bgDicts.map(item => <Option value={item.value}>{item.label}</Option>)}
                                            </Select>
                                        </div>


                                    </div>

                                    <div className={styles.formItem}>
                                        <p className={styles.requiredField}>期待面试地点：</p>
                                        <Select placeholder="请选择面试地点" style={{width: '100%'}}
                                                onChange={v => this.setState({
                                                    selected: {
                                                        ...selected,
                                                        interviewPlace: v
                                                    }
                                                })}
                                                disabled={((!this.state.selected.bgCode || this.state.selected.bgCode.length == 0)
                                                    || (!this.state.selected.workCodeList || this.state.selected.workCodeLis == 0))}
                                                value={interviewValue ? interviewValue :
                                                    <span style={{color: "#bfbfbf"}}> 请选择面试地点</span>}>
                                            {(interviewList || []).map(item => <Option
                                                value={item.value}>{item.label}</Option>)}
                                        </Select>

                                    </div>

                                    <div className={styles.formItem}>
                                        <p>内推码：</p>
                                        <Input 
                                            placeholder="选填" 
                                            style={{width: '100%'}} 
                                            defaultValue={codeValue}
                                            onChange={this.changeCodeValue}
                                        />
                                    </div>
                            {
                                reqTagList && reqTagList.length > 0 ? (
                                    <div className={styles.formItem}>
                                        <p>{this.state.adjust ? "第一志愿意向标签：" : "职位意向标签："}</p>
                                        <PositionTagSelect
                                            options={reqTagList.map(item => {
                                                return {
                                                    label: item.tagName,
                                                    value: item.tagCode,
                                                    tip: item.tagDesc,
                                                    disabled: !item.activated
                                                }
                                            })}
                                            value={this.state.selectedPosition}
                                            onSelect={(value) => {
                                                if (value === UNLIMIT) {
                                                    this.setState({
                                                        selectedPosition: [UNLIMIT],
                                                    });
                                                } else {
                                                    this.setState({
                                                        selectedPosition: [
                                                        ...this.state.selectedPosition.filter(
                                                            (item) => item !== UNLIMIT,
                                                        ),
                                                        value,
                                                        ],
                                                    });
                                                }
                                            }}
                                            onDeselect={(value) => {
                                                this.setState({
                                                selectedPosition:
                                                    this.state.selectedPosition.filter(
                                                    (item) => item !== value && item !== UNLIMIT,
                                                    ),
                                                });
                                            }}
                                        />
                                    </div>
                                ) : null
                            }

                            {
                                this.state.showSecondReqId && <div className={styles.formItem}>
                                        <div className={styles.adjustPositoin}>

                                        <Tooltip
                                            title={!this.state.positionList || this.state.positionList.length == 0 ? "当前计划下没有可供调剂的岗位" : ""}
                                            placement="rightBottom">
                                            <Checkbox
                                                onChange={(v) => {
                                                    this.setState({adjust: v.target.checked, secondReqId: null, secondReqTagList: [] })
                                                }}
                                                disabled={!this.state.positionList || this.state.positionList.length == 0}
                                            >{this.state.adjust ? "选择第二志愿职位" : "接受职位调剂"}</Checkbox>
                                        </Tooltip>
                                        {
                                            this.state.adjust && showOnlyCardDelivery ? <p><Tooltip title={'「直通卡兑换期」仅第一志愿支持使用直通卡。您选择的第二志愿将在秋招正式启动后应用，即两个志愿的面试官都可以看到您的简历~'}><Icon type="info" style={{
                                                background: "grey",
                                                color: "white",
                                                borderRadius: "50%",
                                                fontSize: "12px"
                                            }}/></Tooltip>「直通卡兑换期」仅第一志愿支持使用直通卡。</p>:null
                                        }
                                    </div>
                                        {
                                             
                                                <Select 
                                                    placeholder="请选择" 
                                                    style={{width: '100%',marginRight:'10px'}}
                                                    onSelect={v => {
                                                        this.handleSelectReqTagList(v);
                                                        this.setState({ secondReqId: v, selectedPositionElse: [] });
                                                    }}
                                                    showSearch={true}
                                                    onSearch={(e) => {
                                                        this.searchPosition(e)
                                                    }}
                                                    value={this.state.secondReqId || undefined}
                                                    filterOption={false}
                                                    disabled={!this.state.adjust}
                                                >
                                                    {options}
                                                </Select>
                                        }
                                    </div>
                            }
                            {this.state.showSecondReqId && secondReqTagList && secondReqTagList.length > 0 ? (
                        <div className={styles.formItem}>
                          <p>第二志愿意向标签：</p>
                          <PositionTagSelect
                            options={
                                secondReqTagList.map(item => {
                                    return {
                                        label: item.tagName,
                                        value: item.tagCode,
                                        tip: item.tagDesc,
                                        disabled: !item.activated
                                    }
                                })
                            }
                            value={this.state.selectedPositionElse}
                            onSelect={(value) => {
                              if (value === UNLIMIT) {
                                this.setState({
                                  selectedPositionElse: [UNLIMIT],
                                });
                              } else {
                                this.setState({
                                  selectedPositionElse: [
                                    ...this.state.selectedPositionElse.filter(
                                      (item) => item !== UNLIMIT,
                                    ),
                                    value,
                                  ],
                                });
                              }
                            }}
                            onDeselect={(value) => {
                              this.setState({
                                selectedPositionElse:
                                  this.state.selectedPositionElse.filter(
                                    (item) =>
                                      item !== value && item !== UNLIMIT,
                                  ),
                              });
                            }}
                          />
                        </div>
                      ) : null
                    }

                                </div>
                            </div>
                            {this.state.isYoungPlan ? <div className={styles.module}>
                                <div className={styles.moduleTitle}>{'补充信息'}</div>
                                <div className={styles.moduleContent}>
                                    <div className={styles.formItem}>
                                        <p className={styles.requiredField}>
                                            <span style={{marginRight: '5px'}}>可实习起止时间</span>
                                            <Tooltip title="可实习起止时间是面试官的重要参考之一，请记得及时更新哦">
                                                <Icon type="question-circle" />
                                            </Tooltip>：
                                        </p>
                                        <InternshipDatePicker
                                            restrictInternshipDatePickerVisible={restrictInternshipDatePickerVisible}
                                            info={{
                                                highestGraduationTime: this.state.highestGraduationTime
                                            }}
                                            onDateRange={(params) => {
                                                this.setState({
                                                    internshipDate: params.dateRange,
                                                    internshipDateStr: params.dateRangeStr,
                                                });

                                            }}
                                        />
                                    </div>
                                    <div className={styles.formItem}>
                                        <p className={styles.requiredField}>每周出勤天数（工作日）：</p>
                                        <Select placeholder="每周出勤天数" style={{width: '100%'}}
                                                onChange={v => this.setState({attendanceDays: v})}
                                                value={attendanceDays ? attendanceDays :
                                                    <span style={{color: "#bfbfbf"}}>请选择每周出勤天数</span>}>
                                            {attendDaysList.map(item => <Option
                                                value={item.dictName}
                                                key={item.dictCode}>{`${item.dictName}天/周`}</Option>)}
                                        </Select>
                                    </div>
                                </div>
                            </div> : null}
                        </div>
                        <div style={{
                            padding: "8px 0 0 0",
                            borderTop: "1px solid rgba(238,238,238,1)",
                            textAlign: "right"
                        }}x>

                            <Button style={{width: "86px", marginRight: "16px", borderRadius: '4px'}}
                                    onClick={this.hideSelect}>取消</Button>
                            <Button type="danger" style={{width: "86px", borderRadius: '4px'}}
                                    onClick={this.sureSelect}>确认</Button>

                        </div>
                    </div>
                </Modal>}

            </div>
        )
    }
}

export default DetailPage
