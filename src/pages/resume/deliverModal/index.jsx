import React from 'react'
import styles from './index.less'
import {
    FetchGetHighestGraduationTime,
    GetPosDetail,
    CollectPosition,
    CancelCollect,
    DeliverPos,
    GetPositionList,
    GetFilterDict,
    GetDetailAndRecord,
    checkReqWhitelist,
    UpdateDeliverPos,
    getPositionDetailAnd
} from '~/apis'
import {connect} from 'dva'
import {Modal, message, Select, Input, Checkbox, Icon, Button, Tooltip} from 'antd'
import {transferCity} from '~/global'
import router from 'umi/router'
import debounce from 'lodash/debounce';
import {convertProvinceCity, isTodayOrAfter, isDateDiffLessThanDays} from "~/utils";
import OwnSelect from "~/components/OwnSelect";
import PositionTagSelect, { UNLIMIT } from '~/components/PositionTagSelect'
import classNames from 'classnames'
import clone from "lodash/clone"
import InternshipDatePicker from "~/components/InternshipDatePicker";
import moment from 'moment';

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

@connect(mapProps, mapActions)
class DeliverModal extends React.PureComponent {
    constructor(props) {
        super(props)
        this.state = {
            deliverPostionRawList: [], // 选择岗位列表
            deliverPostionList: [], // 岗位列表Select选项
            originReqId: this.props.info.reqId, // 编辑时原始岗位的id
            originPlanId: this.props.editDeliverInfo?.reJobObjective?.planId, // 编辑是原始岗位的planid
            info: {}, // 岗位信息
            positionId: '', // 岗位ID
            selected: {
                workCodeList: [], // 用户选择的工作城市列表
                bgCode: [], // 用户选择的业务单元列表
                interviewPlace: '', // 用户选择的面试地点
            },
            codeValue: '',//内推码
            adjust: false,// 是否职位调剂
            secondReqId: '',// 选择的职位调剂岗位id
            positionList: [], // 可调剂职位列表
            positionTotal: 0, // 可调剂职位数量
            positionIndex: 0, // 可调剂职位页码 0 ==> 只显示第一页，可搜索
            selectFocus: false,
            selectOpen: false, // 工作地点的select是否打开了
            workCityListLength: 0, // 当前选中的工作地点的数组长度
            bgOpen: false, // 业务单元的select是否打开了
            showSecondReqId: true, // 是否展示第二志愿的选择框

            fastestArrivalTime: '', // 最快到岗时间
            internshipDuration: '', //可实习时长
            internshipDate: [],
            internshipDateStr: [],
            restrictInternshipDatePickerVisible: false, // 限制可实习起止时间打开面板
            highestGraduationTime: '', // 最高毕业时间

            attendanceDays: '', // 出勤天数
            arrivalTimeList: [], // 最快到岗时间选项
            attendDaysList: [], // 可出席天数选项
            interTimeList: [], // 可实习时长选项
            isYoungPlan: false, // 是否是Young
            showWhiteListTip: '', // 编辑时候是否展示进入面试环节提示
            selectedPositionTags: [],
            selectedPositionTagsAdjustment: [],
            reqTagListAdjust: [],
            firstReqStatus: false,
            disabledCodeValue: false,
            isSearchIng: false,
            secondPositionListSearching: []
        }
        this.searchPosition = debounce(this.searchPosition, 800);
    }

    // 重置
    reset = (info) => {
        if(info.reqId === this.state.secondReqId){
            this.setState({
                selectedPositionTagsAdjustment: [],
                reqTagListAdjust: [],
                adjust: false,
                secondReqId: undefined,
                positionList: [],
            })
        }

        // 重置state
        this.setState({
            selected: {
                workCodeList: [],
                bgCode: [],
                interviewPlace: '',
            },
            selectOpen: false,
            workCityListLength: 0,
            bgOpen: false,
            showSecondReqId: true,
            // fastestArrivalTime: '',
            // internshipDuration: '',
            // attendanceDays: '',
            arrivalTimeList: [],
            attendDaysList: [],
            interTimeList: [],
            selectedPositionTags: [],
            disabled: false,
            // disabledCodeValue: false,
            firstReqStatus: false,
            secondReqStatus: true,
        })

        // 重新以新的职位初始化表单数据
        this.dealData(info);
    }

    // 编辑时候会选择职位
    handleSelectPosition(id) {
        const { deliverPostionRawList, info } = this.state;
        if (id === info.reqId) return;
        const targetPosition = deliverPostionRawList.find(item => item.reqId === id);
        GetPosDetail({id: targetPosition.publishId}).then((res) => {
            if (res && res.success && res.body) {
                this.reset(res.body);
                this.checkWhiteList(res.body)
            } else if (res && !res.success && res.body && res.body.message) {
                message.error(res.body.message, 3)
            } else {
                message.error('该职位已下线', 3)
            }
        })
    }

    // 编辑的时候会检查是否有笔试，有笔试的会给与提示
    checkWhiteList(positionInfo, isSecond) {
        if (!this.props.isEdit) return;
        const {editDeliverInfo} = this.props;
        const params = {deliveryRecordId:editDeliverInfo.id, publishId: positionInfo.publishId};
        if (isSecond) {
            // params.publishId = this.state.info.publishId;
            params.secondReqId = positionInfo.reqId;
        }
        checkReqWhitelist(params).then((res) => {
            if (res && !res.success && res.body) {
                // 需要提示
                this.setState({showWhiteListTip: res.body.message})
            } else {
                this.setState({showWhiteListTip: ''})
            }
        })
    }

    // 编辑回填数据
    fillFormData = () => {
        const {deliveryParam} = this.state.info;
        if (!this.props.isEdit || !deliveryParam) return;
        const {
            hopeCityCode,
            secondHopeCityCode,
            thirdHopeCityCode,
            intentionalBusiness,
            interviewPlace,
            fastestArrivalTime = '', // todo
            internshipDuration = '', // todo
            attendanceDays = '', // todo
            secondReqId,
        } = deliveryParam;
        const workCodeList = [hopeCityCode,secondHopeCityCode,thirdHopeCityCode].filter(Boolean);
        this.setState({
            selected: {
                workCodeList,
                bgCode: [intentionalBusiness],
                interviewPlace: interviewPlace,
            },
            workCityListLength: workCodeList.length,
            fastestArrivalTime,
            internshipDuration,
            attendanceDays,
            secondReqId
        })

    }

    // 数据处理
    dealData = (res, bool) => {
        const planId = res.planId
        //isYoungPlan是否新计划
        if (res.showInternshipDelivery) {
            this.getFilterDict(planId)
            this.setState({
                isYoungPlan: true
            })
        } else {
            this.setState({
                isYoungPlan: false
            })
        }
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
        const hasSelectedCity = this.props.info?.workCity
        const hasIncludes = hasSelectedCity && res?.addressCode?.find(item => item.value == hasSelectedCity)
        if(hasSelectedCity && hasIncludes){
            this.onCityChange([hasSelectedCity])
        }
        GetPositionList({
            pageSize: 100,
            pageIndex: 0,
            planIdList: [res.planId],
            type: 'present'
        }).then(res2 => {
            let temp = []
            const items = res2?.items || []
            for (let i = 0; i < items.length; i++) {
                if (items[i].reqId != res.reqId) {
                    temp.push({
                        id: items[i].reqId,
                        name: items[i].positionName,
                        raw: items[i],
                        reqTagList: items[i]?.reqTagList || []
                    })
                }else{
                    res.reqTagList = items[i]?.reqTagList || []
                }
            }
            this.setState({
                positionList: temp,
                positionTotal: res2.totalNumber - 1,
                showSecondReqId: res.adjustReq,
            }, () => {
                // 回填数据 编辑重新开发，无需回填数据
                // if (this.props.isEdit) this.fillFormData();
            })
        })
        res.reqTagList = (res.reqTagList || []).filter(item => item.activated)
        if (bool) {
             this.setState({
                info: res,
                attendanceDays: res.workWeeklyDays ? res.workWeeklyDays +'' : res.workWeeklyDays,
            })
        } else {
            this.setState({
                info: res,
                // fastestArrivalTime: res.internshipBeginDate,
                // internshipDuration: res.internshipDays,
                // attendanceDays: res.workWeeklyDays ? res.workWeeklyDays +'' : res.workWeeklyDays,
            })
        }
    }

  // 获取职位列表
    getPositionList = async (planId) => {
      const res = await GetPositionList({
        pageSize: 100,
        pageIndex: 0,
        planIdList: [planId],
        type: "present",
      });
      const positionTotal = (res?.totalNumber || 0) - 1;
      const items = res?.items || [];
      const positionList = items.map((item) => {
        return {
          id: item.reqId,
          name: item.positionName,
          raw: item,
          reqTagList: item.reqTagList,
          requirementVoList: item.requirementVoList,
        };
      });
      return {
        positionList,
        positionTotal,
      };
    };

    // 初始化数据
    initData = async (_restrictInternshipDatePickerVisible) => {
      // 获取职位详情和投递参数
      const positionDetail = await getPositionDetailAnd({
        recordId: this.props.recordId,
      });
      console.log(positionDetail, "职位详情和投递参数");
      // 投递参数
      const deliveryParam = positionDetail?.body?.deliveryParam || {};
      // 是否展示额外信息
      const showInternshipDelivery = !!positionDetail?.body?.showInternshipDelivery;
      // 计划id
      const planId = positionDetail?.body?.planId || this.props.planId;
      // 发布id
      const publishId = positionDetail?.body?.publishId;
      // 第一岗位需求id
      const firstReqId = deliveryParam?.firstReqId;
      // 第一岗位名字
      const firstReqName = deliveryParam?.firstReqName;
      // 第一职位是否在线
      const firstReqStatus = deliveryParam?.firstReqStatus
      // 调剂岗位需求id
      const secondReqId = deliveryParam?.secondReqId
      // 调剂岗位名字
      const secondReqName = deliveryParam?.secondReqName
      // 第二职位是否下线
      const secondReqStatus = deliveryParam?.secondReqStatus

        // 获取职位列表
      const positionListData = await this.getPositionList(planId);
    //   console.log(positionListData, "职位列表数据");
      // 职位列表
      const positionList = positionListData.positionList;

      // 工作、面试、业务列表
        const requirementVoList = positionList.find((item) => item.id === firstReqId)?.requirementVoList || [];

      const workCodeList = [
        deliveryParam?.hopeCityCode,
        deliveryParam?.secondHopeCityCode,
        deliveryParam?.thirdHopeCityCode,
      ].filter(Boolean);
      const workCityList = [
        {
            label: deliveryParam?.hopeCity,
            value: deliveryParam?.hopeCityCode
        },
        {
            label: deliveryParam?.secondHopeCity,
            value: deliveryParam?.secondHopeCityCode
        },
        {
            label: deliveryParam?.thirdHopeCity,
            value: deliveryParam?.thirdHopeCityCode
        }
      ].filter(item => item.label && item.value)
      // 工作地点
      const addressCode = workCityList;
      // 业务方向
      const bgDicts = [];
      // 面试地点
      const interviewList = [];
      const interviewItem = {
        workCity: deliveryParam?.hopeCity,
        workCityCode: deliveryParam?.hopeCityCode,
        interviewCity: deliveryParam?.interviewPlace,
        interviewCityCode: deliveryParam?.interviewPlaceCode,
        status: 1,
        }
        const target = requirementVoList.find(item => item.workCityCode === interviewItem.workCityCode)
        if(!target){
        requirementVoList.push(interviewItem)
        }
      requirementVoList.forEach((item) => {
        const addressCodeIndex = addressCode.findIndex(
          (_item) => _item.label === item.workCity,
        );
        if (item.workCity && addressCodeIndex < 0) {
          addressCode.push({
            label: item.workCity,
            value: item.workCityCode,
          });
        }
        const bgDictsIndex = bgDicts.findIndex(
          (_item) => _item.label === item.positionBg,
        );
        if (item.positionBg && bgDictsIndex < 0) {
          bgDicts.push({
            label: item.positionBg,
            value: item.positionBg,
          });
        }
        const interviewListIndex = interviewList.findIndex(
          (_item) =>
            _item.label === item.interviewCity ||
            _item.value === item.interviewCityCode,
        );
        if (item.interviewCityCode && interviewListIndex < 0) {
          interviewList.push({
            label: item.interviewCity,
            value: item.interviewCityCode,
          });
        }
      });
    
      // 职位列表总数
      const positionTotal = positionListData.positionTotal;
      // 已选岗位标签列表
      const firstReqTagVoList = deliveryParam?.firstReqTagVoList || [];
      // 调节岗位标签列表
      const secondReqTagVoList = deliveryParam?.secondReqTagVoList || []
      // 岗位标签列表
      let reqTagList = positionList.find((item) => item.id === firstReqId)?.reqTagList || []
      // 调剂职位意向标签列表
      let reqTagListAdjust = positionList.find((item) => item.id === secondReqId)?.reqTagList || [];
      
      // 兼容职位下线拿不到标签的情况
      reqTagList = reqTagList.reduce((acc, cur) => {
        const target = acc.find(item => item.tagCode === cur.tagCode)
        if(!target){
            acc.push(cur)
        }
        return acc
      }, clone(firstReqTagVoList))

      reqTagListAdjust = reqTagListAdjust.reduce((acc, cur) => {
        const target = acc.find(item => item.tagCode === cur.tagCode)
        if(!target){
            acc.push(cur)
        }
        return acc
      }, clone(secondReqTagVoList))
      reqTagList = reqTagList.filter(item => item.tagCode !== UNLIMIT)
      reqTagListAdjust = reqTagListAdjust.filter(item => item.tagCode !== UNLIMIT)

      // 第一职位列表
      const deliverPostionList = [...positionList]
      // 职位下线要保持正常回显
      if(!firstReqStatus){
        deliverPostionList.push({
            id: firstReqId,
            name: firstReqName,
            raw: {},
            reqTagList: []
        })
      }
      
      if(!secondReqStatus){
        positionList.push({
            name: secondReqName,
            id: secondReqId,
            disabled: true,
            reqTagList: []
        })
      }

        let internshipDate = [];
        let internshipDateStr = [];
        // 开始时间结束时间存在
        if (deliveryParam.internshipStartDateStr && deliveryParam.internshipEndDateStr && moment(deliveryParam.internshipStartDateStr).isValid() && moment(deliveryParam.internshipEndDateStr).isValid()) {
            internshipDate = [moment(deliveryParam.internshipStartDateStr), moment(deliveryParam.internshipEndDateStr)]
            internshipDateStr = [moment(deliveryParam.internshipStartDateStr).format('YYYY-MM-DD'), moment(deliveryParam.internshipEndDateStr).format('YYYY-MM-DD')]
        }
      
      this.setState({
        info: {
          ...this.state.info,
          publishId,
          reqId: firstReqId,
          bgDicts,
          addressCode,
          requirementVoList: positionDetail?.body?.requirementVoList || [],
          interviewList,
          reqTagList
        },
        selected: {
          ...this.state.selected,
          workCodeList,
          bgCode: deliveryParam.intentionalBusiness?.split(",") || [],
          interviewPlace: deliveryParam.interviewPlaceCode,
        },
        workCityListLength: workCodeList.length,
        // 第一职位列表
        deliverPostionList,
        deliverPostionRawList: positionList.map(item => item.raw),
        codeValue: deliveryParam?.introductionCode,
        // 第二职位列表
        positionList: positionList.filter(
          (item) => item.id !== firstReqId && item.id !== this.state.originReqId,
        ),
        positionTotal,
        // 职位标签
        reqTagList,
        // 已选择的职位标签
        selectedPositionTags: firstReqTagVoList.map((item) => item.tagCode),
        // 已选择的调剂职位标签
        selectedPositionTagsAdjustment: secondReqTagVoList.map(
          (item) => item.tagCode,
        ),
        // 是否展示职位调剂
        showSecondReqId: positionDetail?.body?.adjustReq || false,
        // 是否开启职位调剂
        adjust: !!secondReqId,
        // 当前岗位是否下线
        firstReqStatus: !firstReqStatus,
        // 调剂岗位是否下线
        secondReqStatus,
        // 调剂岗位需求id
        secondReqId,
        disabledCodeValue: true,
        // 调剂岗位标签列表
        reqTagListAdjust,
        internshipDate,
        internshipDateStr,
        // 每周出勤天数
        attendanceDays: positionDetail?.body?.workWeeklyDays ? `${positionDetail?.body?.workWeeklyDays}` : '' ,
        beforeFirstReqId: deliveryParam?.firstReqId,
        beforeSecondReqId: deliveryParam?.secondReqId,
        planCategoryCode: positionDetail?.body?.planCategoryCode,
      });
      if (showInternshipDelivery) {
        this.getFilterDict(planId);
        this.setState({
          isYoungPlan: true,
        });
      }
    };

    async componentDidMount() {
        const _restrictInternshipDatePickerVisible = await this.getHighestGraduationTime();
        // 编辑的时候 数据为空 由用户选择岗位
        if (!this.props.isEdit) this.dealData(this.props.info, true)
        if(this.props.recordId){
            this.initData(_restrictInternshipDatePickerVisible)
        }
        
    }

    getHighestGraduationTime = async () => {
        // const highestGraduationTime = '2026-4-26'
        const highestGraduationTime = await FetchGetHighestGraduationTime()();
        const graduationDate = new Date(highestGraduationTime).setHours(0, 0, 0, 0);
        const today = new Date().setHours(0, 0, 0, 0);
        // 检查毕业日期与今天的天数差（包含当天）
        const daysDiff = Math.ceil((graduationDate - today) / (1000 * 60 * 60 * 24)) + 1;
        this.setState({
            restrictInternshipDatePickerVisible: daysDiff < 60,
            highestGraduationTime,
        })
        return daysDiff < 60;
    }

    // 获取筛选条件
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

    // 获取职位列表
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

    // 获取城市列表
    getWorkCityList = (workCodeList) => {
        let addressCode = this.state.info.addressCode
        let workCityList = []
        if (workCodeList && workCodeList.length > 0) {
            for (let i = 0; i < workCodeList.length; i++) {
                var t = addressCode?.find(item => workCodeList[i] == item.value);
                if (t) {
                    workCityList.push({
                        value: workCodeList[i],
                        label: t.label
                    })
                }
            }
            if ((workCodeList?.length == 3 || workCodeList?.length == addressCode?.length) &&
                (this.state.workCityListLength != workCodeList.length) && addressCode.length != 0) {
                this.onCitySure(workCodeList)
                this.setState({selectOpen: false}
                )
            } else if (this.state.workCityListLength > workCityList?.length && !this.state.selectOpen) {
                this.onCitySure(workCodeList)
            }

        } else if (this.state.workCityListLength > 0 && !this.state.selectOpen) {
            this.onCitySure(workCodeList)
        }
        this.setState({workCityListLength: workCityList.length})
        return workCityList
    }



    hideSelect = () => {
        this.props.closeModal()
    }

    sureSelect = () => {
        const {
          selected: {
            workCodeList, 
            bgCode, 
            interviewPlace
          }, 
          info: {
            reqTagList
          },
          codeValue, 
          channelId, 
          adjust, 
          secondReqId,
          selectedPositionTags,
          selectedPositionTagsAdjustment,
          reqTagListAdjust,
          internshipDate,
          internshipDateStr,
        } = this.state
        const {fastestArrivalTime = '', internshipDuration = '', attendanceDays = '', isYoungPlan = false} = this.state;

        if (!workCodeList || workCodeList.length == 0) {
            message.error('请选择工作地点', 2)
        } else if (!bgCode || bgCode.length == 0) {
            message.error('请选择业务方向', 2)
        } else if (!interviewPlace || !interviewPlace.trim()) {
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
            reqTagList.some(item => item.activated) && 
            selectedPositionTags.length === 0) {
            message.error("请选择职位意向标签", 2);
            return false;
        } else if (
            reqTagListAdjust && 
            reqTagListAdjust.length > 0 && 
            reqTagListAdjust.some(item => item.activated) && 
            selectedPositionTagsAdjustment.length === 0) {
            message.error("请选择职位意向标签", 2);
            return false;
        } else {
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
                beforeFirstReqId: this.state.beforeFirstReqId,
                beforeSecondReqId: this.state.beforeSecondReqId,
                planCategoryCode: this.state.planCategoryCode,
            }
            // 已停用标签
            const invalidTags = []
            // 处理当前岗位职位意向标签
            if(selectedPositionTags.length > 0){
              params.firstChoiceTagCodeList = selectedPositionTags.filter(item => {
                const target = reqTagList.find(_item => _item.tagCode === item)
                if((target && target.activated) || item === UNLIMIT){
                    return true
                }else{
                    target?.tagName && invalidTags.push(target?.tagName)
                    return false
                }
              })
            }
            // 调剂岗位职位意向标签
            if(selectedPositionTagsAdjustment.length > 0){
              params.secondChoiceTagCodeList = selectedPositionTagsAdjustment.filter(item => {
                const target = reqTagListAdjust.find(_item => _item.tagCode === item)
                if((target && target.activated) || item === UNLIMIT){
                    return true
                }else{
                    target?.tagName && invalidTags.push(target?.tagName)
                    return false
                }
              })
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
            // 新计划 提交增加参数逻辑
            if (this.state.isYoungPlan) {
                // 1、已过去的时间
                if (!isTodayOrAfter(internshipDateStr[0])) {
                    message.error('可实习起止时间不能为过去日期，请重新选择。');
                    return;
                }
                const graduationDate = this.state.highestGraduationTime;
                const endDate = moment(internshipDate[1]).startOf('day');
                // 2、结束时间大于最高学历毕业时间（最高学历时间 - 结束时间 < 0）
                // if (endDate > graduationDate) {
                if (isDateDiffLessThanDays(endDate, graduationDate, 0)) {
                    message.error('可实习起止时间不能晚于你的最高学历毕业时间，请重新选择。');
                    return;
                }
                // 3、区间不满足60天
                // if ((internshipDate[1] - internshipDate[0]) / (1000 * 60 * 60 * 24) < 59) {
                if (isDateDiffLessThanDays(internshipDate[0], internshipDate[1])) {
                    message.error('为更好地保障您的实习体验与成长，我们期待您能有2个月及以上的时间参与实习，请重新选择。');
                    return;
                }
                // 4、毕业时间-开始时间不满足60天
                if (!graduationDate || isDateDiffLessThanDays(internshipDate[0], graduationDate)) {
                    message.error('为更好地保障您的实习体验与成长，我们期待您能有2个月及以上的时间参与实习，根据您的简历查询到当前距离您的毕业时间不足 60 天，暂无可选择的实习时间。');
                    return;
                }
                // params.internshipBeginDate = fastestArrivalTime;
                // params.internshipDays = internshipDuration;
                params.internshipStartDate = internshipDateStr[0],
                params.internshipEndDate = internshipDateStr[1],
                params.workWeeklyDays = attendanceDays
                params.fetchRecordId = this.state.info?.fetchRecordId || ''
                params.thirdChannelName = this.state.info?.thirdChannelName || ''
            }
            params.thirdChannelName = this.state.info?.thirdChannelName || ''
            if (this.props.isEdit) params.deliveryRecordId = this.props.editDeliverInfo.id;
            const api = this.props.isEdit ? UpdateDeliverPos : DeliverPos;
            api(params).then((res) => {
                if (res && res.success) {
                    // message.success('投递成功')
                    if(invalidTags.length > 0){
                        message.success(`保存成功，已为你移除已停用的职位意向标签：${invalidTags.join('、')}`)
                    }else{
                        message.success('保存成功')
                    }
                    this.hideSelect()
                    if (!this.props.isEdit) {
                        router.push({
                            pathname: '/deliverSuccess',
                        })
                    }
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
                        Modal.error({
                            title: res.body.message,
                            okType: 'danger',
                            cancelText: '取消',
                            okText: '确定',
                        })
                    } else if (res.body.code == 307 || res.code == 307) {
                        // https://passport.jd.com/new/login.aspx?ReturnUrl=
                        window.location.href = res.body.message + window.location.href
                    } else {
                        confirm({
                            title: res.body.message,
                            cancelText: '取消',
                            okText: '确定',
                            autoFocusButton: null,
                        })
                    }
                    this.hideSelect()
                } else {
                    message.error('投递失败', 2)
                }
            }).finally(() => {
                this.props.handleDeliverFinish?.();
            })
        }
    }

    changeCodeValue = (e) => {
        this.setState({codeValue: e.target.value})
    }

    // 搜索第一职位
    searchPosition = (positionName, type = 'secondReq') => {
        if (!positionName) return;
        const param = {
            pageSize: 100,
            pageIndex: 0,
            type: 'present',
            positionName,
        }
        if (type === 'secondReq') {
            param.planIdList = [this.state.originPlanId];
        } else {
            // 编辑时候切换岗位，但所属岗位计划始终保持不变
            param.planIdList = this.state.originPlanId ? [this.state.originPlanId] : [];
        }
        GetPositionList(param).then(res => {
            let temp = []
            res.items.forEach(item => {
                if (item.reqId != this.state.info.reqId) {
                    temp.push({
                        id: item.reqId,
                        name: item.positionName,
                        reqTagList: item.reqTagList,
                        raw: item
                    })
                }

            })
            switch(type) {
                case 'secondReq':
                    this.setState({positionList: temp, positionTotal: res.totalNumber - 1})
                    break;
                case 'resetDeliver':
                    this.setState({deliverPostionList: temp, deliverPostionRawList: res.items})
                    break;
                default:
                    break;
            }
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
        const {selected} = this.state
        var workCodeList = selected.workCodeList;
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

    handleBlur = (type) => {
        const param = {
            pageSize: 100,
            pageIndex: 0,
            type: 'present',
            planIdList: [this.state.originPlanId]

        }
        GetPositionList(param).then(res => {
            let temp = []
            res.items.forEach(item => {
                if (item.reqId != this.state.info.reqId) {
                    temp.push({
                        id: item.reqId,
                        name: item.positionName,
                        reqTagList: item.reqTagList,
                        raw: item
                    })
                }

            })
        if(type === "firstPosition"){
            this.setState({deliverPostionList: temp, deliverPostionRawList: res.items})
        }else{
            this.setState({positionList: temp, positionTotal: res.totalNumber - 1})
        }
        })

    }

    render() {
        let {
            deliverPostionList, 
            info: {
              positionName = '', 
              addressCode = [], 
              bgDicts = [], 
              interviewList = [], 
              reqId = '',
              reqTagList = []
            },
            arrivalTimeList = [], 
            attendDaysList = [], 
            interTimeList = [],
        } = this.state
        const {
          selected, 
          codeValue, 
          fastestArrivalTime, 
          internshipDuration, 
          attendanceDays,
          restrictInternshipDatePickerVisible,
          internshipDate,
        } = this.state
        console.log(attendanceDays,'=========')
        const {isEdit} = this.props;
        let filterShi = []
        addressCode.forEach((item) => {
            let label = convertProvinceCity(item.label)
            if (!filterShi.find(item => item.label === label)) {
                filterShi.push({label, value: item.value})
            }
        })
        
        let interviewValue = this.state.selected.interviewPlace
        // 在编辑，且没有选择岗位，此时工作地点禁用
        const waitToChoosePostion = (isEdit && reqId === '') || this.state.firstReqStatus;
        return (<Modal
            visible={this.props.visible}
            className={styles.deliverModal}
            width={932}
            footer={null}
            bodyStyle={{padding: 0}}
            onCancel={this.hideSelect}>
            <div className={styles.deliverContent} onClick={() => {
                if (this.state.selectOpen) {
                    this.onCitySure(this.state.selected.workCodeList)
                }
                if (this.state.bgOpen) {
                    this.onBgSure(this.state.selected.bgCode)
                }
                this.setState({selectOpen: false, bgOpen: false})
            }}>
                <div className={styles.titleNew}>
                    <p className={styles.bigTitle}>{isEdit ? '修改投递信息' : positionName || '投递信息'}</p>
                    {/* <p className={styles.subTitle}>你可以投递2个不同的人才项目，每个项目只能投递一个职位。</p> */}
                </div>
                
                <div className={styles.deliverSelect}>
                    <div className={styles.module}>
                        {!isEdit && <div className={styles.moduleTitle}>{'投递信息'}</div>}
                        <div className={styles.moduleContent}>
                            {isEdit && 
                                    <div className={styles.formItem}>
                                        <p className={styles.requiredField}>投递岗位：</p>
                                        <Select placeholder="请输入关键字查询，并选择想要修改的岗位" style={{width: '100%'}}
                                            onSelect={v => {
                                                this.handleSelectPosition(v);
                                                this.handleBlur("firstPosition")
                                            }}
                                            showSearch={true}
                                            onSearch={(e) => {
                                                this.searchPosition(e, 'resetDeliver')
                                            }}
                                            filterOption={false}
                                            showArrow={false}
                                            options={deliverPostionList}
                                            value={reqId || undefined}
                                            onBlur={() => this.handleBlur("firstPosition")}
                                        >
                                            {
                                                deliverPostionList.map(opt => (
                                                    <Select.Option value={opt.id} key={opt.id}>{opt.name}</Select.Option>
                                                ))
                                            }
                                        </Select>
                                    </div>
                            }
                            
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
                                <Tooltip title={this.state.firstReqStatus ? '该职位已下线，如需调整，请先更换职位。' : ''}>
                                    <div onClick={(e) => {
                                    if (waitToChoosePostion) return;
                                    if (this.state.bgOpen) {
                                        this.onBgSure(this.state.selected.bgCode)
                                    }
                                    this.setState({selectOpen: true, bgOpen: false})
                                }} className={`${waitToChoosePostion ? '' : styles.noBorder}`}>
                                    <Select placeholder="请选择一至三个工作城市" style={{width: '100%'}}
                                            onChange={v => this.onCityChange(v)}
                                            mode="multiple"
                                            disabled={waitToChoosePostion}
                                            value={this.state.selected.workCodeList} 
                                            autoFocus={false}
                                            open={this.state.selectOpen}>
                                        {filterShi.map(item => <Option
                                            value={item.value}>{item.label}</Option>)}
                                    </Select>
                                    {!waitToChoosePostion && <div className={styles.dndSelect} style={this.state.selectOpen ? {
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
                                    }
                                </div>
                                </Tooltip>
                            </div>

                            <div className={styles.formItem} style={this.state.selected.bgCode.length > 4
                                ? this.getBgHeight(this.state.selected.bgCode.length) : {}}>
                                <p className={styles.requiredField}>意向业务方向：</p>
                                <Tooltip title={this.state.firstReqStatus ? '该职位已下线，如需调整，请先更换职位。' : ''}>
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
                                    <Select placeholder="请选择业务方向" style={{width: '100%'}}
                                            onChange={v => {
                                                this.onBgChange(v)
                                            }}
                                            disabled={!this.state.selected.workCodeList || this.state.selected.workCodeList.length == 0 || this.state.firstReqStatus}
                                            value={this.state.selected.bgCode}
                                            mode="multiple" open={this.state.bgOpen}>
                                        {bgDicts.length > 0 ? <Option value="不限">不限</Option> : null}
                                        {bgDicts.map(item => <Option value={item.value}>{item.label}</Option>)}
                                    </Select>
                                </div>
                                </Tooltip>
                                
                            </div>
                            
                            <div className={styles.formItem}>
                                <p className={styles.requiredField}>期待面试地点：</p>
                                <Tooltip title={this.state.firstReqStatus ? '该职位已下线，如需调整，请先更换职位。' : ''}>
                                    <Select placeholder="请选择面试地点" style={{width: '100%'}}
                                        onChange={v => {
                                          this.setState({
                                            selected: {
                                                ...selected,
                                                interviewPlace: v
                                            }
                                          })
                                        }}
                                        disabled={((!this.state.selected.bgCode || this.state.selected.bgCode.length == 0)
                                            || (!this.state.selected.workCodeList || this.state.selected.workCodeLis == 0) || this.state.firstReqStatus)}
                                        value={interviewValue ? interviewValue :
                                            <span style={{color: "#bfbfbf"}}> 请选择面试地点</span>}>
                                    {interviewList.map(item => <Option
                                        value={item.value}>{item.label}</Option>)}
                                </Select>
                                </Tooltip>
                                
                            </div>

                            <div className={styles.formItem}>
                                <p>内推码：</p>
                                <Input 
                                    placeholder="选填" 
                                    style={{width: '100%'}} 
                                    value={codeValue}
                                    disabled={this.state.disabledCodeValue}
                                    onChange={this.changeCodeValue}
                                />
                            </div>

                            {reqTagList && reqTagList.length > 0 ? (
                                <div className={styles.formItem}>
                                    <p>{this.state.adjust ? '第一志愿意向标签：' : '职位意向标签：'}</p>
                                    <PositionTagSelect
                                        positionStatus={this.state.firstReqStatus ? "off" : "on"}
                                        options={reqTagList.map(item => {
                                            return {
                                                label: item.tagName,
                                                value: item.tagCode,
                                                tip: item.tagDesc,
                                                disabled: !item.activated
                                            }
                                        })}
                                        value={this.state.selectedPositionTags}
                                        onSelect={(value) => {
                                                if (value === UNLIMIT) {
                                                this.setState({
                                                    selectedPositionTags: [UNLIMIT],
                                                });
                                                } else {
                                                this.setState({
                                                    selectedPositionTags: [
                                                    ...this.state.selectedPositionTags.filter(
                                                        (item) => item !== UNLIMIT,
                                                    ),
                                                    value,
                                                    ],
                                                });
                                                }
                                        }}
                                        onDeselect={(value) => {
                                            this.setState({
                                            selectedPositionTags: this.state.selectedPositionTags.filter(
                                                (item) => item !== value && item !== UNLIMIT,
                                            ),
                                            });
                                        }}
                                    />
                                
                              </div>
                            ) : null}

                            {this.state.showSecondReqId ? <div className={styles.formItem}>
                                <Tooltip
                                    title={!this.state.positionList || this.state.positionList.length == 0 ? `${waitToChoosePostion ? '' : '当前计划下没有可供调剂的岗位'}` : ""}
                                    placement="rightBottom">
                                    <Checkbox
                                        checked={this.state.adjust}
                                        style={{marginBottom: '5px'}}
                                        onChange={(v) => {
                                            this.setState({
                                                adjust: 
                                                v.target.checked, 
                                                secondReqId: null,
                                                reqTagListAdjust: [],
                                                selectedPositionTagsAdjustment: [],
                                            }, () => {
                                                if (!v.target.checked) this.checkWhiteList(this.state.info);
                                            })
                                        }}
                                        disabled={!this.state.positionList || this.state.positionList.length == 0}
                                    >{this.state.adjust ? '选择第二志愿职位' : '接受职位调剂'}</Checkbox>
                                </Tooltip>

                                {
                                        <Select 
                                                placeholder="请选择职位" style={{width: '100%'}}
                                                value={this.state.secondReqId || undefined}
                                                onSelect={value => {
                                                    const target = this.state.positionList.find(item => item.id === value);
                                                    const reqTagListAdjust = target?.reqTagList || [];
                                                    this.setState({
                                                      secondReqId: value, 
                                                      secondReqStatus: true,
                                                      reqTagListAdjust: reqTagListAdjust.filter(item => item.activated),
                                                      selectedPositionTagsAdjustment: [],
                                                    })
                                                    this.checkWhiteList(target.raw, true)
                                                    this.handleBlur()

                                                }}
                                                className={styles.ownSelect}
                                                showSearch={true}
                                                onSearch={(e) => {
                                                    this.searchPosition(e)
                                                }}
                                                disabled={!this.state.adjust}
                                                filterOption={false}
                                                onBlur={this.handleBlur}
                                    >
                                        {
                                            this.state.positionList.map((item, index) => {
                                                return <Option 
                                                        key={index}
                                                        value={item.id}
                                                        disabled={item.disabled}
                                                    >
                                                        <Tooltip title={item.disabled ? '该职位已下线，如需调整，请先更换职位。' : ''}>
                                                            <div style={{width: "100%"}}>{item.name}</div>
                                                        </Tooltip>
                                                    </Option>
                                            })
                                        }
                                        </Select>
                                }
                            </div> : null}

                    {
                        this.state.reqTagListAdjust.length > 0 || this.state.selectedPositionTagsAdjustment.length > 0 ? 
                            <div className={classNames([styles.formItem, styles.positionTag])}>
                                <p>{this.state.adjust ? '第二志愿意向标签：' : '职位意向标签：'}</p>
                                <PositionTagSelect
                                    positionStatus={this.state.secondReqStatus ? 'on' : "off"}
                                    options={this.state.reqTagListAdjust.map(item => {
                                        return {
                                            label: item.tagName,
                                            value: item.tagCode,
                                            tip: item.tagDesc,
                                            disabled: !item.activated
                                        }
                                    })}
                                    disabled={!this.state.positionList || this.state.positionList.length == 0}
                                    value={this.state.selectedPositionTagsAdjustment}
                                    onSelect={(value) => {
                                        if (value === UNLIMIT) {
                                            this.setState({
                                            selectedPositionTagsAdjustment: [UNLIMIT],
                                            });
                                        } else {
                                            this.setState({
                                            selectedPositionTagsAdjustment: [
                                                ...this.state.selectedPositionTagsAdjustment.filter(
                                                (item) => item !== UNLIMIT,
                                                ),
                                                value,
                                            ],
                                            });
                                        }
                                    }}
                                    onDeselect={(value) => {
                                        this.setState({
                                            selectedPositionTagsAdjustment: this.state.selectedPositionTagsAdjustment.filter(
                                            (item) => item !== value && item !== UNLIMIT,
                                            ),
                                        });
                                    }}
                                />
                            </div>
                             : null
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
                                    value={internshipDate}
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
                                        value={attendanceDays ? (attendanceDays?.includes('天') ? attendanceDays :attendanceDays+'天/周') :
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
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center'
                }}>
                    {
                      this.state.showWhiteListTip && <div className={styles.editTip}>{this.state.showWhiteListTip}</div>
                    }

                    <Button style={{width: "86px", marginRight: "16px", borderRadius: '4px'}}
                            onClick={this.hideSelect}>取消</Button>
                    <Button type="danger" style={{width: "86px", borderRadius: '4px'}}
                            onClick={this.sureSelect}>确认</Button>

                </div>
            </div>
        </Modal>)
    }
}

export default DeliverModal
