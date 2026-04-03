import React from "react";
import styles from "./index.less";
import {
  Modal,
  message,
  Select,
  Input,
  Checkbox,
  Icon,
  Button,
  Tooltip,
} from "antd";
const { Option } = Select;
import debounce from "lodash/debounce";
import OwnSelect from "~/components/OwnSelect";
import PositionTagSelect, { UNLIMIT } from '~/components/PositionTagSelect'
import { transferCity } from "~/global";
import clone from "lodash/clone"

import {
  GetPosDetail,
  CollectPosition,
  CancelCollect,
  DeliverPos,
  GetPositionList,
  GetFilterDict,
  GetDetailAndRecord,
  checkReqWhitelist,
  UpdateDeliverPos,
  getPositionDetailAnd,
} from "~/apis";
import { convertProvinceCity } from "~/utils";

const tempList = [
  {
    label: "薪酬",
    value: "01",
  },
  {
    label: "户口",
    value: "02",
  },
  {
    label: "工作地点",
    value: "03",
  },
  {
    label: "工作内容",
    value: "04",
  },
  {
    label: "公司平台",
    value: "05",
  },
  {
    label: "升学",
    value: "06",
  },
  {
    label: "已考取公务员",
    value: "07",
  },
  {
    label: "家庭原因",
    value: "10",
  },
  {
    label: "其他",
    value: "08",
  },
];

class DeliverPc extends React.PureComponent {
  constructor(props) {
    super(props);
    const {
      data,
      data: { publishId },
    } = props;
    const [
      firstReqId = "",
      firstHopeCityCode = "",
      secondHopeCityCode = "",
      thirdHopeCityCode = "",
      expectIndustry = "",
      interviewCity = "",
      introductionCode = "",
      secondReqId = "",
      internshipBeginDate = "",
      internshipDays = "",
      workWeeklyDays = "",
    ] = [];
    // const { data ,data:{firstReqId,internshipBeginDate,internshipDays,workWeeklyDays,}} = props;
    // const publishId = '4913'
    // const [firstHopeCityCode,secondHopeCityCode,thirdHopeCityCode,expectIndustry,interviewCity,introductionCode,secondReqId] =
    // ['00147','00001','00002','京东集团','01','introductionCode',1580]
    this.state = {
      data,
      publishId: publishId,
      reqId: "",
      codeValue: introductionCode,
      interviewValue: "",
      interviewList: [], // 面试地点
      workCodeList: [],
      selectOpen: false,
      bgOpen: false,
      deliverPostionRawList: [], // 选择岗位列表
      deliverPostionList: [], // 岗位列表Select选项
      originReqId: data.reqId, // 编辑时原始岗位的id
      originPlanId: data.planId, // 编辑是原始岗位的planid
      info: {
        positionName: "",
        addressCode: [],
        bgDicts: [],
        interviewList: [],
        ...data,
        reqId: firstReqId,
      }, // 岗位信息
      positionId: "", // 岗位ID
      selected: {
        workCodeList: [
          firstHopeCityCode,
          secondHopeCityCode,
          thirdHopeCityCode,
        ].filter((item) => !!item), // 用户选择的工作城市列表
        bgCode: expectIndustry ? [expectIndustry] : [], // 用户选择的业务单元列表
        interviewPlace: interviewCity, // 用户选择的面试地点
      },
      adjust: secondReqId ? true : false, // 是否职位调剂
      secondReqId: secondReqId, // 选择的职位调剂岗位id
      positionList: [], // 可调剂职位列表
      positionTotal: 0, // 可调剂职位数量
      positionIndex: 0, // 可调剂职位页码 0 ==> 只显示第一页，可搜索
      selectFocus: false,
      selectOpen: false, // 工作地点的select是否打开了
      workCityListLength: [], // 当前选中的工作地点的数组长度
      bgOpen: false, // 业务单元的select是否打开了
      showSecondReqId: true, // 是否展示第二志愿的选择框
      fastestArrivalTime: internshipBeginDate, // 最快到岗时间
      internshipDuration: internshipDays, //可实习时长
      attendanceDays: workWeeklyDays, // 出勤天数
      arrivalTimeList: [], // 最快到岗时间选项
      attendDaysList: [], // 可出席天数选项
      interTimeList: [], // 可实习时长选项
      isYoungPlan: false, // 是否是Young
      showWhiteListTip: "", // 编辑时候是否展示进入面试环节提示
      reqTagList: [],
      // 已选择的职位标签
      selectedPositionTags: [],
      // 已选择的调剂职位标签
      selectedPositionTagsAdjustment: [],
      reqTagListAdjust: [],
      disabledCodeValue: false
    };
    this.searchPosition = debounce(this.searchPosition, 800);
  }

  // 重置
  reset = (info) => {
    // 重置state
    this.setState({
      selected: {
        workCodeList: [],
        bgCode: [],
        interviewPlace: "",
      },
      secondReqId: "",
      positionList: [],
      selectOpen: false,
      workCityListLength: 0,
      bgOpen: false,
      adjust: false,
      showSecondReqId: true,
      fastestArrivalTime: "",
      internshipDuration: "",
      attendanceDays: "",
      arrivalTimeList: [],
      attendDaysList: [],
      interTimeList: [],
      selectedPositionTags: [],
      reqTagList: [],
      selectedPositionTagsAdjustment: [],
      reqTagListAdjust: [],
      disabledCodeValue: false,
      firstReqStatus: false,
      secondReqStatus: true
    });

    // 重新以新的职位初始化表单数据
    this.dealData(info);
  };

  // 编辑时候会选择职位
  handleSelectPosition(id) {
    const { deliverPostionRawList, info } = this.state;
    if (id === info.reqId) return;
    const targetPosition = deliverPostionRawList.find(
      (item) => item.reqId === id,
    );
    GetPosDetail({ id: targetPosition.publishId }).then((res) => {
      if (res && res.success && res.body) {
        this.reset(res.body);
        this.checkWhiteList(res.body);
      } else if (res && !res.success && res.body && res.body.message) {
        message.error(res.body.message, 3);
      } else {
        message.error("该职位已下线", 3);
      }
    });
  }

  handleClearPosition(id) {
    if (!id) {
      this.reset({});
      this.setState({
        deliverPostionList: [],
        info: { ...this.state.info, reqId: undefined },
      });
    } else {
      this.handleSelectPosition(id);
    }
  }

  init = (id) => {
    this.searchPosition(
      this.props.data.firstReqName,
      "resetDeliver",
      this.props.data.firstReqId,
    );

    // this.handleSelectPosition()
    // GetPosDetail({id:4918}).then((res) => {
    // 	if (res && res.success && res.body) {
    // 		this.dealData(res.body);
    // 	} else if (res && !res.success && res.body && res.body.message) {
    // 		message.error(res.body.message, 3);
    // 	} else {
    // 		message.error("该职位已下线", 3);
    // 	}
    // });
  };

  // 编辑的时候会检查是否有笔试，有笔试的会给与提示
  checkWhiteList(positionInfo, isSecond) {
    if (!this.props.isEdit) return;
    const { editDeliverInfo } = this.props;
    const params = {
      deliveryRecordId: editDeliverInfo.id,
      publishId: positionInfo.publishId,
    };
    if (isSecond) {
      // params.publishId = this.state?.info?.publishId;
      params.secondReqId = positionInfo.reqId;
    }
    checkReqWhitelist(params).then((res) => {
      if (res && !res.success && res.body) {
        // 需要提示
        this.setState({ showWhiteListTip: res.body.message });
      } else {
        this.setState({ showWhiteListTip: "" });
      }
    });
  }

  // 编辑回填数据
  fillFormData = () => {
    const { deliveryParam } = this.state.info;
    if (!this.props.isEdit || !deliveryParam) return;
    const {
      hopeCityCode,
      secondHopeCityCode,
      thirdHopeCityCode,
      intentionalBusiness,
      interviewPlace,
      fastestArrivalTime = "", // todo
      internshipDuration = "", // todo
      attendanceDays = "", // todo
      secondReqId,
    } = deliveryParam;
    const workCodeList = [
      hopeCityCode,
      secondHopeCityCode,
      thirdHopeCityCode,
    ].filter(Boolean);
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
      secondReqId,
    });
  };

  // 数据处理
  dealData = (res, init = false) => {
    const planId = res.planId;
    //isYoungPlan是否新计划
    if (res.showInternshipDelivery) {
      this.getFilterDict(planId);
      this.setState({
        isYoungPlan: true,
      });
    } else {
      this.setState({
        isYoungPlan: false,
      });
    }
    res.address = [];
    res.addressCode = [];
    res.bgDicts = [];
    res.bgList = [];
    res.interviewList = [];
    if (res.requirementVoList && res.requirementVoList.length) {
      res.requirementVoList.forEach((require) => {
        if (require.workCity && res.address.indexOf(require.workCity) < 0) {
          res.address.push(require.workCity);
          res.addressCode.push({
            label: require.workCity,
            value: require.workCityCode,
          });
        }
        if (require.positionBg && res.bgList.indexOf(require.positionBg) < 0) {
          res.bgList.push(require.positionBg);
          res.bgDicts.push({
            label: require.positionBg,
            value: require.positionBg,
          });
        }
        // if (require.interviewCityCode
        //     && !res.interviewList.find(item => item.label == require.interviewCity
        //         || item.value == require.interviewCityCode)) {
        //     res.interviewList.push({label: require.interviewCity, value: require.interviewCityCode})
        // }
      });
      res.address = transferCity(res.address.join("/"));
    } else {
      res.requirementVoList = [];
    }
    const hasSelectedCity = this.props.data?.workCity;
    const hasIncludes =
      hasSelectedCity &&
      res?.addressCode?.find((item) => item.value == hasSelectedCity);
    if (hasSelectedCity && hasIncludes) {
      this.onCityChange([hasSelectedCity]);
    }
    if (!res.planId) return;
    GetPositionList({
      pageSize: 100,
      pageIndex: 0,
      planIdList: [res.planId],
      type: "present",
    }).then((res2) => {
      let temp = [];
      for (let i = 0; i < res2.items.length; i++) {
        if (
          res2.items[i].reqId != res.reqId /* &&
          res2.items[i].reqId !== this.state.originReqId */
        ) {
          temp.push({
            id: res2.items[i].reqId,
            name: res2.items[i].positionName,
            raw: res2.items[i],
            reqTagList: res2.items[i].reqTagList,
          });
        }
      }

      this.setState(
        {
          // deliverPostionList: temp,
          // deliverPostionRawList:res2.items,
          positionList: temp,
          positionTotal: res2.totalNumber - 1,
          showSecondReqId: res.adjustReq,
          reqTagList: res?.reqTagList || [],
        },
        () => {
          // 回填数据 编辑重新开发，无需回填数据
          // if (this.props.isEdit) this.fillFormData();
        },
      );
    });
    const { address, addressCode, bgDicts, bgList, interviewList } = res;
    if(res?.reqTagList){
      res.reqTagList = res.reqTagList.filter(item => item.activated)
    }
    this.setState(
      {
        info: init ? { ...res, reqId: this.state.info.reqId } : res,
        // fastestArrivalTime: res.internshipBeginDate,
        // internshipDuration: res.internshipDays,
        // attendanceDays: res.workWeeklyDays
        // 	? res.workWeeklyDays + ""
        // 	: res.workWeeklyDays,
      },
      () => {
        if (init)
          this.getInterviewList(
            this.state.selected.workCodeList,
            this.state.selected.bgCode,
            true,
          );
      },
    );
    // GetPosDetail({ id: this.state.info.reqId }).then((res) => {
    // 	if (res && res.success && res.body) {
    // 		// this.reset(res.body);
    // 		this.checkWhiteList(res.body);
    // 	} else if (res && !res.success && res.body && res.body.message) {
    // 		message.error(res.body.message, 3);
    // 	} else {
    // 		message.error("该职位已下线", 3);
    // 	}
    // });
  };
  checkQuestionData = () => {
    return sureSelect();
  };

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
      };
    });
    return {
      positionList,
      positionTotal,
    };
  };

  // 初始化数据
  initData = async () => {
    const data = this.props.data;
    // 获取职位详情和投递参数
    const positionDetail = await getPositionDetailAnd({
      recordId: data.deliveryRecordId,
    });
    console.log(positionDetail, "职位详情和投递参数");
    // 投递参数
    const deliveryParam = positionDetail?.body?.deliveryParam || {};
    //
    const requirementVoList = positionDetail?.body?.requirementVoList || [];
    // 是否展示额外信息
    const showInternshipDelivery = !!positionDetail?.showInternshipDelivery;
    // 计划id
    const planId = positionDetail?.body?.planId;
    // 发布id
    const publishId = positionDetail?.body?.publishId;
    // 岗位需求id
    const firstReqId = deliveryParam?.firstReqId;
    // 岗位名字
    const firstReqName = deliveryParam?.firstReqName;
    // 调剂岗位需求id
    const secondReqId = deliveryParam?.secondReqId
    // 职位是否在线
    const firstReqStatus = !!deliveryParam?.firstReqStatus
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
    // 获取职位列表
    const positionListData = await this.getPositionList(
      data?.planId || positionDetail?.body?.planId,
    );
    console.log(positionListData, "职位列表数据");
    // 职位列表
    const positionList = positionListData.positionList;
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
    
    const secondReqStatus = deliveryParam?.secondReqStatus
    if(!secondReqStatus){
      positionList.push({
          name: deliveryParam?.secondReqName,
          id: deliveryParam?.secondReqId,
          disabled: true,
          reqTagList: []
      })
    }

    this.setState({
      info: {
        ...this.state.info,
        publishId,
        reqId: firstReqId,
        bgDicts,
        addressCode,
        requirementVoList,
        interviewList,
        reqTagList
      },
      selected: {
        ...this.state.selected,
        workCodeList,
        bgCode: deliveryParam.intentionalBusiness?.split(","),
        interviewPlace: {
          key: deliveryParam.interviewPlaceCode,
          label: deliveryParam.interviewPlace,
        },
      },
      workCityListLength: workCodeList.length,
      deliverPostionList: [{ id: firstReqId, name: firstReqName }],
      codeValue: deliveryParam?.introductionCode,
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
      showSecondReqId: positionDetail?.body?.adjustReq || !!deliveryParam?.secondReqId || false,
      // 是否开启职位调剂
      adjust: !!deliveryParam?.secondReqId,
      // 当前岗位是否下线
      firstReqStatus: !firstReqStatus,
      // 调剂岗位是否下线
      secondReqStatus,
      // 调剂岗位需求id
      secondReqId,
      disabledCodeValue: true,
      // 调剂岗位标签列表
      reqTagListAdjust,
      // 最快到岗时间
      fastestArrivalTime: deliveryParam?.internshipBeginDate,
      // 可实习时长
      internshipDuration: deliveryParam?.internshipDays,
      // 每周出勤天数
      attendanceDays: deliveryParam?.workWeeklyDays,
    });
    if (showInternshipDelivery) {
      this.getFilterDict(planId);
      this.setState({
        isYoungPlan: true,
      });
    }
  };

  componentDidMount() {
    this.props.questionBack(this.sureSelect);
    document.addEventListener("click", this.handleClickOutside, true);
    // if(this.props.data.publishId&&this.props.data.firstReqId)this.init(this.state.publishId)
    // 编辑的时候 数据为空 由用户选择岗位
    // this.dealData(this.props.data);
    this.initData();
  }

  componentWillUnmount() {
    document.removeEventListener("click", this.handleClickOutside, true);
  }

  handleClickOutside = () => {
    // this.setState({ selectOpen: false, bgOpen: false })
    if (this.state.selectOpen) {
      this.onCitySure(this.state.selected.workCodeList);
      this.setState({ selectOpen: false, bgOpen: false });
    }
    if (this.state.bgOpen) {
      this.onBgSure(this.state.selected.bgCode);
    }
  };

  // 获取筛选条件
  getFilterDict = (planId) => {
    Promise.all([
      GetFilterDict("getEarliestArrivalTimeList", planId)(),
      GetFilterDict("getInternshipDaysList", planId)(),
      GetFilterDict("getWorkWeeklyDaysList ", planId)(),
    ])
      .then((res) => {
        this.setState({
          arrivalTimeList: res[0].data,
          interTimeList: res[1].data,
          attendDaysList: res[2].data,
        });
      })
      .catch((e) => {
        console.log(e);
      });
  };

  // 获取职位列表
  getInterviewList = (workCodeList, bgList, init = false) => {
    if (bgList.length == 0 || workCodeList.length == 0) {
      return;
    }
    let all = bgList.length > 0 && bgList[0] == "不限";
    let tempInterviewList = [];
    let tempInterviewCodeList = [];
    var info1 = this.state.info;
    this.state.info.requirementVoList.forEach((item) => {
      let temp = workCodeList.find((workCode) => workCode == item.workCityCode);
      let tempBg = bgList.find((bg) => item.positionBg == bg);
      if (
        temp &&
        (all || tempBg) &&
        tempInterviewCodeList.indexOf(item.interviewCityCode) < 0
      ) {
        tempInterviewCodeList.push(item.interviewCityCode);
        tempInterviewList.push({
          label: item.interviewCity,
          value: item.interviewCityCode,
        });
      }
    });
    info1.interviewList = tempInterviewList;
    var find = tempInterviewCodeList.find(
      (c) => c == this.state.selected.interviewPlace,
    );
    if (!find) {
      this.setState({
        selected: {
          ...this.state.selected,
          interviewPlace: init ? this.state.selected?.interviewPlace : "",
        },
        info: info1,
      });
    } else {
      this.setState({
        info: info1,
      });
    }
  };

  // 获取城市列表
  getWorkCityList = (workCodeList) => {
    let addressCode = this.state.info.addressCode;
    let workCityList = [];
    if (workCodeList && workCodeList.length > 0) {
      for (let i = 0; i < workCodeList.length; i++) {
        var t = addressCode.find((item) => workCodeList[i] == item.value);
        if (t) {
          workCityList.push({
            value: workCodeList[i],
            label: t.label,
          });
        }
      }
      if (
        (workCodeList.length == 3 ||
          workCodeList.length == addressCode.length) &&
        this.state.workCityListLength != workCodeList.length &&
        addressCode.length != 0
      ) {
        this.onCitySure(workCodeList);
        this.setState({ selectOpen: false });
      } else if (
        this.state.workCityListLength > workCityList.length &&
        !this.state.selectOpen
      ) {
        this.onCitySure(workCodeList);
      }
    } else if (this.state.workCityListLength > 0 && !this.state.selectOpen) {
      this.onCitySure(workCodeList);
    }
    this.setState({ workCityListLength: workCityList.length });
    return workCityList;
  };

  hideSelect = () => {
    // this.props.closeModal();
  };

  // 提交
  sureSelect = () => {
    const {
      info: { publishId },
      selected: { workCodeList, bgCode, interviewPlace },
      codeValue,
      channelId,
      adjust,
      secondReqId,
	  reqTagList,
	  selectedPositionTags,
	  reqTagListAdjust,
	  selectedPositionTagsAdjustment
    } = this.state;

    const {
      fastestArrivalTime = "",
      internshipDuration = "",
      attendanceDays = "",
      isYoungPlan = false,
    } = this.state;
    if (!publishId) {
      return {};
    }
    if (!workCodeList || workCodeList.length == 0) {
      message.error("请选择工作地点", 2);
      return false;
    } else if (!bgCode || bgCode.length == 0) {
      message.error("请选择业务方向", 2);
      return false;
    } else if (!interviewPlace) {
      message.error("请选择面试地点", 2);
      return false;
    } else if (adjust && !secondReqId) {
      message.error("请选择调剂岗位", 2);
      return false;
    } else if (isYoungPlan && !fastestArrivalTime) {
      message.error("请选择最快到岗实习时间", 2);
      return false;
    } else if (isYoungPlan && !internshipDuration) {
      message.error("请选择可实习时长", 2);
      return false;
    } else if (isYoungPlan && !attendanceDays) {
      message.error("请选择每周出勤天数", 2);
      return false;
    } else if (reqTagList.length > 0 && selectedPositionTags.length === 0) {
      message.error("请选择职位意向标签", 2);
      return false;
    } else if (reqTagListAdjust.length > 0 && selectedPositionTagsAdjustment.length === 0) {
      message.error("请选择职位意向标签", 2);
      return false;
    } 
	else {
      const {
        info: { reqId, addressCode },
        secondReqId,
      } = this.state;
      let tempBgCode = "";
      for (let i = 0; i < bgCode.length; i++) {
        if (i != bgCode.length - 1) {
          tempBgCode += bgCode[i] + ",";
        } else {
          tempBgCode += bgCode[i];
        }
      }
      let params = {
        internalChannelId: channelId || "",
        publishId: publishId,
        firstReqId: reqId,
        hopeCity: "",
        hopeCityCode: workCodeList[0], //期望城市code
        secondHopeCity: "",
        secondHopeCityCode: workCodeList.length > 1 ? workCodeList[1] : null,
        thirdHopeCity: "",
        thirdHopeCityCode: workCodeList.length > 2 ? workCodeList[2] : null,
        intentionalBusiness: tempBgCode,
        introductionCode: codeValue, //内推码
        interviewPlace: interviewPlace, //面试地点code
        secondReqId: secondReqId,
        selectedPositionTags,
        selectedPositionTagsAdjustment,
        reqTagList,
        reqTagListAdjust
      };
      for (let i = 0; i < addressCode.length; i++) {
        if (addressCode[i].value == workCodeList[0]) {
          params.hopeCity = addressCode[i].label;
          continue;
        }
        if (
          workCodeList.length > 1 &&
          addressCode[i].value == workCodeList[1]
        ) {
          params.secondHopeCity = addressCode[i].label;
          continue;
        }
        if (
          workCodeList.length > 2 &&
          addressCode[i].value == workCodeList[2]
        ) {
          params.thirdHopeCity = addressCode[i].label;
          continue;
        }
      }
      this.hideSelect();
      // 新计划 提交增加参数逻辑
      if (this.state.isYoungPlan) {
        params.internshipBeginDate = fastestArrivalTime;
        params.internshipDays = internshipDuration;
        params.workWeeklyDays = attendanceDays;
        // params.fetchRecordId = this.state.info?.fetchRecordId || "";
        // params.thirdChannelName = this.state.info?.thirdChannelName || "";
      }
      // if (this.props.isEdit)
      // params.deliveryRecordId = this.props.editDeliverInfo.id;
      // const api = UpdateDeliverPos;

      return params;
      // api(params)
      // 	.then((res) => {
      // 		if (res && res.success) {
      // 			message.success("投递成功");
      // 			if (!this.props.isEdit) {
      // 				router.push({
      // 					pathname: "/deliverSuccess",
      // 				});
      // 			}
      // 		} else if (res && res.body && res.body.message) {
      // 			if (
      // 				res.body.message.indexOf("教育背景") >= 0 ||
      // 				res.body.message.indexOf("简历信息") >= 0
      // 			) {
      // 				Modal.error({
      // 					title: res.body.message,
      // 					okType: "danger",
      // 					cancelText: "取消",
      // 					okText: "确定",
      // 				});
      // 				// confirm({
      // 				// 	title: res.body.message,
      // 				// 	content: "",
      // 				// 	okText: "去填写",
      // 				// 	okType: "danger",
      // 				// 	cancelText: "取消",
      // 				// 	autoFocusButton: null,
      // 				// 	onOk: () => {
      // 				// 		//跳转到我的简历页面
      // 				// 		router.push({
      // 				// 			pathname: "/resume",
      // 				// 			query: { type: this.props.entryType },
      // 				// 		});
      // 				// 	},
      // 				// 	onCancel() {
      // 				// 		// console.log('Cancel');
      // 				// 	},
      // 				// });
      // 			} else if (res.body.message.indexOf("毕业时间") >= 0) {
      // 				Modal.error({
      // 					title: res.body.message,
      // 					okType: "danger",
      // 					cancelText: "取消",
      // 					okText: "确定",
      // 				});
      // 			} else if (res.body.code == 307 || res.code == 307) {
      // 				// https://passport.jd.com/new/login.aspx?ReturnUrl=
      // 				window.location.href = res.body.message + window.location.href;
      // 			} else {
      // 				confirm({
      // 					title: res.body.message,
      // 					cancelText: "取消",
      // 					okText: "确定",
      // 					autoFocusButton: null,
      // 				});
      // 			}
      // 		} else {
      // 			message.error("投递失败", 2);
      // 		}
      // 	})
      // 	.finally(() => {
      // 		this.props.handleDeliverFinish?.();
      // 	});
    }
  };

  changeCodeValue = (e) => {
    this.setState({ codeValue: e.target.value });
  };

  searchPosition = (e, type = "secondReq", initReqId = "") => {
    if (e === "") return;
    const param = {
      pageIndex: 0,
      type: "present",
      positionName: e,
    };
    if (type === "secondReq") {
      param.planIdList = [this.state.info.planId];
    } else {
      // 编辑时候切换岗位，但所属岗位计划始终保持不变
      param.planIdList = this.state.originPlanId
        ? [this.state.originPlanId]
        : [];
    }
    GetPositionList(param).then((res) => {
      if (initReqId && res?.items?.length) {
        const initData = res?.items.find((item) => item.reqId === initReqId);
        initData &&
          GetPosDetail({ id: initData?.publishId }).then((res) => {
            if (res && res.success && res.body) {
              this.dealData(res.body, true);
            } else if (res && !res.success && res.body && res.body.message) {
              message.error(res.body.message, 3);
            } else {
              message.error("该职位已下线", 3);
            }
          });
      }
      let temp = [];
      res.items.forEach((item) => {
        // if (
        // 	item.reqId != this.state.info.reqId &&
        // 	item.reqId !== this.state.originReqId
        // ) {
        temp.push({
          id: item.reqId,
          name: item.positionName,
          raw: item,
        });
        // }
      });
      switch (type) {
        case "secondReq":
          this.setState({
            positionList: temp,
            positionTotal: res.totalNumber - 1,
          });
          break;
        case "resetDeliver":
          this.setState({
            deliverPostionList: temp,
            deliverPostionRawList: res.items,
          });
          break;
        default:
          break;
      }
    });
  };

  getBgHeight = (number) => {
    return { height: Math.floor(number / 4) * 30 + 73 };
  };

  onCitySure = (workCodeList) => {
    var info1 = this.state.info;
    var bgCode = this.state.selected.bgCode;
    var requirementVoList = info1.requirementVoList;
    const { selected } = this.state;
    let tempBgName = [];
    let tempBgDicts = [];
    if (workCodeList && workCodeList.length > 0) {
      requirementVoList.forEach((item) => {
        var t = workCodeList.find((c) => c == item.workCityCode);
        if (t && item.positionBg && tempBgName.indexOf(item.positionBg) < 0) {
          tempBgName.push(item.positionBg);
          tempBgDicts.push({ label: item.positionBg, value: item.positionBg });
        }
      });
    }

    var length = bgCode.length;
    for (let i = 0; i < length; i++) {
      var find = tempBgName.find((item) => item == bgCode[i]);
      if (!find && bgCode[0] != "不限") {
        bgCode.splice(i, 1);
        i--;
        length--;
      }
    }
    info1.bgDicts = tempBgDicts;
    this.setState({ selected: { ...selected, bgCode: bgCode }, info: info1 });
    if (workCodeList.length > 0 && bgCode.length > 0) {
      this.getInterviewList(workCodeList, bgCode);
    } else if (workCodeList.length == 0) {
      this.setState({
        selected: { ...selected, interviewPlace: "", bgCode: [] },
      });
    } else {
      this.setState({ selected: { ...selected, interviewPlace: "" } });
    }
  };

  onBgSure = (bgCode) => {
    const { selected } = this.state;
    var workCodeList = selected.workCodeList;
    if (bgCode.length > 0 && workCodeList.length > 0) {
      this.getInterviewList(workCodeList, bgCode);
    } else {
      this.setState({ selected: { ...selected, interviewPlace: "" } });
    }
  };

  onCityChange = (v) => {
    const { selected } = this.state;
    if (v.length > 3) {
      message.error("最多选择三个城市");
    } else {
      this.setState({
        selected: {
          ...selected,
          workCodeList: v,
        },
      });
    }
  };

  onBgChange = (v) => {
    const { selected } = this.state;

    let flag = false;
    for (let i = 0; i < v.length; i++) {
      if (v[i] == "不限") {
        if (i == v.length - 1) {
          flag = true;
          v = ["不限"];
          this.setState({ bgOpen: false });
        } else {
          v.splice(i, 1);
        }
        break;
      }
    }
    var all = v.length == this.state.info.bgDicts.length && v.length != 0;
    if (all) {
      this.setState({ bgOpen: false });
    }
    var length = selected.bgCode.length;
    var length1 = v.length;
    if (
      ((length > length1 || flag) && !this.state.bgOpen) ||
      (v[0] == "不限" && v.length == 1) ||
      all
    ) {
      this.onBgSure(v);
    }
    if (v.length == 0) {
      this.setState({
        selected: {
          ...selected,
          bgCode: v,
          interviewPlace: " ",
        },
      });
    } else {
      this.setState({
        selected: {
          ...selected,
          bgCode: v,
        },
      });
    }
  };

  render() {
    let {
      deliverPostionList,
      deliverPostionRawList,
      originReqId,
      info: {
        positionName = "",
        addressCode = [],
        bgDicts = [],
        interviewList = [],
        reqId = "",
      },
      arrivalTimeList = [],
      attendDaysList = [],
      interTimeList = [],
    } = this.state;
    console.log(interviewList)
    const {
      selected,
      codeValue,
      fastestArrivalTime,
      internshipDuration,
      attendanceDays,
      reqTagList,
    } = this.state;
    let filterShi = [];
    addressCode.forEach((item) => {
      let label = convertProvinceCity(item.label);
      if (!filterShi.find((item) => item.label === label)) {
        filterShi.push({ label, value: item.value });
      }
    });
    let interviewValue = this.state.selected.interviewPlace;
    // 在编辑，且没有选择岗位，此时工作地点禁用
    const waitToChoosePostion = reqId === "" || this.state.firstReqStatus;

    return (
      <div
        className={
          this.props.isPc
            ? `${styles.deliverPcWrap} ${styles.deliverWrap}`
            : `${styles.deliverH5Wrap}  ${styles.deliverWrap}`
        }
        onClick={() => {
          if (this.state.selectOpen) {
            this.onCitySure(this.state.selected.workCodeList);
          }
          if (this.state.bgOpen) {
            this.onBgSure(this.state.selected.bgCode);
          }
          this.setState({ selectOpen: false, bgOpen: false });
        }}
      >
        <div className={styles.questionRowWrap}>
          <div className={styles.questionRowLabelWrap}>{this.state.adjust ? "第一志愿职位" : "投递岗位："}</div>
          <div className={styles.questionRowValueWrap}>
            <Select
              placeholder="请输入关键字查询，并选择想要修改的岗位"
              style={{ width: "100%" }}
              showSearch={true}
              filterOption={false}
              showArrow={false}
              options={deliverPostionList}
              value={reqId || undefined}
              allowClear
              onSearch={(e) => {
                this.searchPosition(e, "resetDeliver");
              }}
              onChange={(e) => {
                this.handleClearPosition(e);
              }}
              onSelect={(e) => {
                this.handleSelectPosition(e);
              }}
            >
              {deliverPostionList.map((opt) => (
                <Select.Option value={opt.id} key={opt.id}>
                  {opt.name}
                </Select.Option>
              ))}
            </Select>
          </div>
        </div>
        <div className={styles.questionRowWrap}>
          <div className={styles.questionRowLabelWrap}>期待工作地点：</div>
          <div
            className={`${styles.questionRowValueWrap} ${styles.questionRowValueDragWrap}`}
          >
            <Tooltip title={this.state.firstReqStatus ? '该职位已下线，如需调整，请先更换职位。' : ''}>
              <div
              onClick={(e) => {
                e.stopPropagation();
                if (waitToChoosePostion) return;
                if (this.state.bgOpen) {
                  this.onBgSure(this.state.selected.bgCode);
                }
                this.setState({ selectOpen: true, bgOpen: false });
              }}
              className={`${waitToChoosePostion ? "" : styles.noBorder}`}
            >
              <Select
                placeholder="请选择一至三个工作城市"
                style={{ width: "100%" }}
                onChange={(v) => this.onCityChange(v)}
                mode="multiple"
                disabled={waitToChoosePostion}
                value={this.state.selected.workCodeList}
                autoFocus={false}
                open={this.state.selectOpen}
              >
                {filterShi.map((item) => (
                  <Option value={item.value}>{item.label}</Option>
                ))}
              </Select>
              {!waitToChoosePostion && (
                <div
                  className={styles.dndSelect}
                  style={
                    this.state.selectOpen
                      ? {
                          boxShadow: "0 0 0 2px rgb(234 28 28 / 20%)",
                          border: "1px solid red",
                        }
                      : {}
                  }
                >
                  <OwnSelect
                    direction="vertical"
                    dataList={this.getWorkCityList(
                      this.state.selected.workCodeList,
                    )}
                    changeDataList={(data) => {
                      let temp = data.map((item) => item.value);
                      const { selected } = this.state;
                      this.setState({
                        selected: { ...selected, workCodeList: temp },
                      });
                    }}
                    isOpen={this.state.selectOpen}
                  ></OwnSelect>
                </div>
              )}
            </div>
            </Tooltip>
            <p>
              <Icon
                type="info"
                style={{
                  background: "grey",
                  color: "white",
                  borderRadius: "50%",
                  fontSize: "12px",
                }}
              />
              <span style={{ color: "#aeaeae", fontSize: "12px" }}>
                {" "}
                志愿顺序分先后，拖动将改变志愿顺序
              </span>
            </p>
          </div>
        </div>
        <div className={styles.questionRowWrap}>
          <div className={styles.questionRowLabelWrap}>意向业务方向：</div>
          <div className={styles.questionRowValueWrap}>
          <Tooltip title={this.state.firstReqStatus ? '该职位已下线，如需调整，请先更换职位。' : ''}>
              <div
              onClick={(e) => {
                e.stopPropagation();
                if (this.state.selectOpen) {
                  this.onCitySure(this.state.selected.workCodeList);
                }
                if (
                  !this.state.bgOpen &&
                  !(
                    !this.state.selected.workCodeList ||
                    this.state.selected.workCodeList.length == 0
                  )
                ) {
                  this.setState({ bgOpen: true, selectOpen: false });
                }
              }}
            >
              <Select
                placeholder="请选择业务方向"
                style={{ width: "100%" }}
                onChange={(v) => {
                  this.onBgChange(v);
                }}
                disabled={
                  this.state.firstReqStatus ||
                  !this.state.selected.workCodeList ||
                  this.state.selected.workCodeList.length == 0
                }
                value={this.state.selected.bgCode}
                mode="multiple"
                open={this.state.bgOpen}
              >
                {bgDicts.length > 0 ? <Option value="不限">不限</Option> : null}
                {bgDicts.map((item) => (
                  <Option value={item.value}>{item.label}</Option>
                ))}
              </Select>
            </div>
            </Tooltip>
          </div>
        </div>

        <div className={styles.questionRowWrap}>
          <div className={styles.questionRowLabelWrap}>期待面试地点：</div>
          <div className={styles.questionRowValueWrap}>
            <Tooltip title={this.state.firstReqStatus ? '该职位已下线，如需调整，请先更换职位。' : ''}>
              <Select
              showArrow={false}
              placeholder="请选择面试地点"
              style={{ width: "100%" }}
              labelInValue={true}
              onChange={(v) =>
                this.setState({
                  selected: {
                    ...selected,
                    interviewPlace: v,
                  },
                })
              }
              disabled={
                this.state.firstReqStatus ||
                !this.state.selected.bgCode ||
                this.state.selected.bgCode.length == 0 ||
                !this.state.selected.workCodeList ||
                this.state.selected.workCodeLis == 0
              }
              value={
                interviewValue ? (
                  interviewValue
                ) : (
                  <span style={{ color: "#bfbfbf" }}> 请选择面试地点</span>
                )
              }
            >
              {interviewList.map((item) => (
                <Option value={item.value}>{item.label}</Option>
              ))}
            </Select>
            </Tooltip>
            
          </div>
        </div>

        {reqTagList && reqTagList.length > 0 ? (
          <div className={styles.questionRowWrap}>
            <div className={styles.questionRowLabelWrap}>{this.state.adjust ? '第一志愿意向标签：' : '职位意向标签：'}</div>
            <div className={styles.questionRowValueWrap}>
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
          </div>
        ) : null}

        <div className={styles.questionRowWrap}>
          <div className={styles.questionRowLabelWrap}>内推码：</div>
          <div className={styles.questionRowValueWrap}>
            <Input
              maxLength={20}
              placeholder="选填"
              style={{ width: "100%" }}
              value={codeValue}
              disabled={this.state.disabledCodeValue}
              onChange={this.changeCodeValue}
            />
          </div>
        </div>
        {this.state.showSecondReqId && (
          <div className={styles.questionRowWrap}>
            <div className={styles.questionRowLabelWrap}>
              <Tooltip
                title={
                  !this.state.positionList ||
                  this.state.positionList.length == 0
                    ? `${
                        waitToChoosePostion
                          ? ""
                          : "当前计划下没有可供调剂的岗位"
                      }`
                    : ""
                }
                placement="rightBottom"
              >
                <Checkbox
                  checked={this.state.adjust}
                  onChange={(v) => {
                    this.setState(
                      { adjust: v.target.checked, 
                        secondReqId: null,
                        reqTagListAdjust: [],
                        selectedPositionTagsAdjustment: [],
                      },
                      () => {
                        if (!v.target.checked)
                          this.checkWhiteList(this.state.info);
                      },
                    );
                  }}
                  disabled={
                    !this.state.positionList ||
                    this.state.positionList.length == 0
                  }
                >
                  {this.state.adjust ? '选择第二志愿职位' : '接受职位调剂'}
                </Checkbox>
              </Tooltip>
            </div>
            <div className={styles.questionRowValueWrap}>
              {this.state.adjust ? (
                <Tooltip title={this.state.disabled ? '该职位已下线，如需调整，请先更换职位。' : ''}>
                    <Select
                  placeholder="请选择"
                  style={{ width: "100%" }}
                  value={this.state.secondReqId || undefined}
                  onSelect={(v) => {
                    const target = this.state.positionList.find(
                      (item) => item.id === v,
                    );
                    const reqTagListAdjust = target?.reqTagList || [];
                    this.setState({
                      secondReqId: v,
                      reqTagListAdjust: reqTagListAdjust.filter(item => item.activated),
                      selectedPositionTagsAdjustment: [],
                      secondReqStatus: true
                    });
                    this.checkWhiteList(target.raw, true);
                  }}
                  className={styles.ownSelect}
                  showSearch={true}
                  onSearch={(e) => {
                    this.searchPosition(e);
                  }}
                  filterOption={false}
                >
                  {this.state.positionList.map((item, index) => (
                    <Select.Option key={index} value={item.id}>
                      {item.name}
                    </Select.Option>
                  ))}
                </Select>
                </Tooltip>
              ) : null}
            </div>
          </div>
        )}

        {this.state.reqTagListAdjust.length > 0 ? (
          <div className={styles.questionRowWrap}>
            <div className={styles.questionRowLabelWrap}>第二志愿意向标签：</div>
            <div className={styles.questionRowValueWrap}>
              <PositionTagSelect
                positionStatus={!this.state.secondReqStatus ? "off" : "on"}
                options={this.state.reqTagListAdjust.map(item => {
                  return {
                    label: item.tagName,
                    value: item.tagCode,
                    tip: item.tagDesc,
                    disabled: !item.activated
                  }
                })}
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
          </div>
        ) : null}


        {this.state.isYoungPlan && (
          <>
            <div className={styles.questionRowSpace}>补充信息</div>
            <div className={styles.questionRowWrap}>
              <div className={styles.questionRowLabelWrap}>最快到岗时间：</div>
              <div className={styles.questionRowValueWrap}>
                <Select
                  placeholder="最快到岗时间"
                  style={{ width: "100%" }}
                  onChange={(v) => this.setState({ fastestArrivalTime: v })}
                  value={
                    fastestArrivalTime ? (
                      fastestArrivalTime
                    ) : (
                      <span style={{ color: "#bfbfbf" }}>
                        请选择最快到岗时间
                      </span>
                    )
                  }
                >
                  {arrivalTimeList.map((item) => {
                    return (
                      <Option value={item.dictName} key={item.dictCode}>
                        {item.dictName}
                      </Option>
                    );
                  })}
                </Select>
              </div>
            </div>

            <div className={styles.questionRowWrap}>
              <div className={styles.questionRowLabelWrap}>可实习时长：</div>
              <div className={styles.questionRowValueWrap}>
                <Select
                  placeholder="可实习时长"
                  style={{ width: "100%" }}
                  onChange={(v) => this.setState({ internshipDuration: v })}
                  value={
                    internshipDuration ? (
                      internshipDuration
                    ) : (
                      <span style={{ color: "#bfbfbf" }}>请选择可实习时长</span>
                    )
                  }
                >
                  {interTimeList.map((item) => (
                    <Option value={item.dictName} key={item.dictCode}>
                      {item.dictName}
                    </Option>
                  ))}
                </Select>
              </div>
            </div>

            <div className={styles.questionRowWrap}>
              <div className={styles.questionRowLabelWrap}>
                每周出勤天数
                <br />
                （工作日）：
              </div>
              <div className={styles.questionRowValueWrap}>
                <Select
                  placeholder="每周出勤天数"
                  style={{ width: "100%" }}
                  onChange={(v) => this.setState({ attendanceDays: v })}
                  value={
                    attendanceDays ? (
                      attendanceDays?.includes("天") ? (
                        attendanceDays
                      ) : (
                        attendanceDays + "天/周"
                      )
                    ) : (
                      <span style={{ color: "#bfbfbf" }}>
                        请选择每周出勤天数
                      </span>
                    )
                  }
                >
                  {attendDaysList.map((item) => (
                    <Option
                      value={item.dictName}
                      key={item.dictCode}
                    >{`${item.dictName}天/周`}</Option>
                  ))}
                </Select>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }
}
export default DeliverPc;
