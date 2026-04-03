import React, { Fragment } from "react";
import styles from "./index.less";
import { reloadImg, reloadActiveImg } from "~/assets";
import {
  FetchGetHighestGraduationTime,
  GetDeliverListOperation,
  RefreshResume,
  checkCanResumeRefresh,
  GetDetailAndRecord,
} from "~/apis";
import DeliverModal from "~/pages/resume/deliverModal";
import { connect } from "dva";
import router from "umi/router";
import { transferCity, updateShareLink } from "~/global";
import {
  message,
  Radio,
  Input,
  Tooltip,
  Tabs,
  Empty,
  Modal,
  Upload,
  Button,
  Icon,
  Dropdown,
  Menu,
  Select,
  Popconfirm,
} from "antd";
import DeliverProgress from "~/components/DeliverProgress";
import UpgradePosition from "~/components/UpgradePosition";
import ApplicationStatusModal from "~/components/ApplicationStatusModal";
import InternshipDatePickerModal from "~/components/InternshipDatePickerModal";
import axios from "axios";
import Entry from "~/components/Entry";
import { queryActivityDeliveryList } from "~/apis/active.js";
import moment from "moment";
import DetailsModal from "../../components/DetailsModal";
import { activityDetail } from "../../apis/active";
import { buriedPointLog, isDateDiffLessThanDays } from "~/utils";
import { Alert } from "antd";
import UploadFilesModal from "~/components/UploadModal/UploadFilesModal.jsx";

const { TabPane } = Tabs;
const mapProps = ({ g: { entryType } }) => {
  return {
    entryType,
  };
};
const HelloDog =
  "https://img10.360buyimg.com/imagetools/jfs/t1/49078/40/26161/102619/66c9532bFf5fc51e8/d2fa0a19440e6c26.png";
var jdsTips =
  "请您在3个自然日内打印offer邮件中的附件1-《京东2021年度应届毕业生录用函》与附件2-《京东2021年度应聘者健康承诺书》，确定签字后扫描生成PDF文件并上传，文件命名方式为“文件名-姓名“（例如：京东2021年度应届毕业生录用函-张三）";
var tetTips =
  "请您在3个自然日内打印附件文件《京东2021管理培训生录用意向函》与《京东2021年度应聘者健康承诺书》，确认签字并扫描生成PDF文件上传，则offer生效；文件请命名为“京东2021管理培训生录用函-XX方向-XXX”和“京东2021年度应聘者健康承诺书-XX方向-XXX”";
var jdrunTips =
  "请在3个自然日内打印offer邮件中的附件1-《京东2021年度京锐实习夏令营录用函》与附件2-《京东2021年度应聘者健康承诺书》，确定签字后扫描生成PDF文件并上传，文件命名方式为“文件名-姓名“（例如：京东2021年度京锐实习夏令营录用函-张三）";
var jdSpringTips =
  "请您在3个自然日内打印offer邮件中的附件1-《京东2021年度春季实习生录用函》与附件2-《京东2021年度应聘者健康承诺书》，确定签字后扫描生成PDF文件并上传，文件命名方式为“文件名-姓名“（例如：京东2021年度春季实习生录用函-张三）";
const onlineText =
  "网申投递，指投递意向项目和岗位后，将根据各项目和岗位要求进行简历筛选和面试，一般为线上面试。";
const activityText =
  "专场招聘会投递，指报名专场招聘会后，将根据各项目和岗位要求、在一定程度上区别于标准面试流程，流程推进更快速、面试形式可能不同。";
const reasonList = [
  "薪酬",
  "户口",
  "工作地",
  "工作内容",
  "升学",
  "已考取公务员",
  "公司平台",
  "其他原因",
];
const refuseList = [
  "薪酬",
  "户口",
  "工作地",
  "工作岗位",
  "升学或考取公务员",
  "其他原因",
];
const needUploadReason = ["升学", "已考取公务员"];

const mapActions = null;
@connect(
  mapProps,
  mapActions,
)
class MyDeliver extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      lists: [],
      finished: false,
      uploadTip: null,
      modalTitle: null,
      visible: false,
      breakVisible: false,
      cancelVisible: false,
      refuseVisible: false,
      certificateVisible: false,
      fileList: [],
      breakFileList: [],
      certificateFileList: [],
      id: null,
      tip: "",
      breakType: null,
      breakReason: null,
      cancelEntryApplyReason: null,
      reason: null,
      refuseType: null,
      showIndex: -1,
      info: {},
      detailVisible: false,

      // 投递的职位
      editDeliverInfo: {},
      showEditModal: false,

      // 应聘状态
      editApplicationStatusInfo: {},
      showEditApplicationStatus: false,

      // 修改可实习起止时间
      internshipDatePickerInfo: {},
      showEditInternshipDatePicker: false,

      activeList: [],
      tabKey: "1",
      detailsModalVisible: false,
      activityDetailList: null, //详情内容
      showInterviewUploadModal: false,
      // 点击投递详情获取行数据
      recordDetail: {},
      // 更多下拉选项显隐
      dropdownVisible: -1,
    };
  }

  componentDidMount() {
    updateShareLink("list", this.props.entryType);
    this.getList(true);
    this.getActivityDelivery(true);
    document.addEventListener("click", this.opClickEvent);
    let search = this.props.history.location.query;
    this.setState({ tabKey: search.tabKey ? search.tabKey.toString() : "1" });
  }
  componentDidUpdate(props, state) {
    const { tabKey } = this.state;
    if (tabKey !== state.tabKey) {
      this.setState({ tabKey: tabKey });
    }
  }

  getUrlParams(url) {
    const params = {};
    const queryString = url.split("?")[1];
    if (queryString) {
      const paramPairs = queryString.split("&");
      paramPairs.forEach((paramPair) => {
        const [key, value] = paramPair.split("=");
        params[key] = value;
      });
    }
    return params;
  }

  // 专场投递
  getActivityDelivery = (isFirst) => {
    queryActivityDeliveryList().then((res) => {
      if (res && res?.length) {
        res.map((item) => {
          let positionBg = [];
          let workCity = [];
          if (
            item.positionDetailVo &&
            item.positionDetailVo.requirementVoList
          ) {
            for (
              let i = 0;
              i < item.positionDetailVo.requirementVoList.length;
              i++
            ) {
              let curPositionBg =
                item.positionDetailVo.requirementVoList[i].positionBg;
              let curWorkCity =
                item.positionDetailVo.requirementVoList[i].workCity;
              if (positionBg.indexOf(curPositionBg) < 0) {
                positionBg.push(curPositionBg);
              }
              if (workCity.indexOf(curWorkCity) < 0) {
                workCity.push(curWorkCity);
              }
            }
          }
          item.positionDetailVo.positionBg = positionBg;
          item.positionDetailVo.workCity = workCity;

          if (isFirst && item.showUploadMaterialsButton) {
            // 首次加载页面并且showUploadMaterialsButton为true打开上传面试材料弹窗
            const urlObj = this.getUrlParams(window.location.href);
            if (urlObj?.isUploadModal) {
              this.handleShowInterviewUploadModal(item.id);
            }
          }
        });
      }
      // console.log("activeList===", res);
      this.setState({ activeList: res || [] });
    });
  };

  componentWillUnmount() {
    document.removeEventListener("click", this.opClickEvent);
  }

  opClickEvent = (e) => {
    if (
      typeof !e?.target?.className === "function" &&
      !e?.target?.className?.includes("opBtn")
    ) {
      this.setState({ showIndex: -1 });
    }
  };

  refreshResume = (item) => {
    RefreshResume({ deliveryRecordId: item.id }).then((res) => {
      if (res?.success && res?.body) {
        if (res.body.success) {
          // 只记录网申埋点，专场不埋
          if (!item.activityId) {
            buriedPointLog(
              "wutong",
              `refresh_resume`,
              `{"deliveryRecordId":${item.id}, "planId":${item.reJobObjective?.planId}, "planName":${item.reJobObjective?.planName}}`,
            );
          }

          Modal.success({
            centered: true,
            title: "增加曝光成功",
            content:
              res.body.noticeMsg || "简历已成功置顶!在8小时后可以再次增加曝光",
            okText: "我知道了",
          });
          this.refreshApi();
        } else {
          message.error(res.body.noticeMsg || "系统异常");
        }
      } else {
        message.error(res?.message || "系统异常", 3);
      }
    });
  };

  checkRefreshResume = (item) => {
    const self = this;
    checkCanResumeRefresh({ deliveryRecordId: item.id }).then((res) => {
      if (res?.success && res?.body) {
        if (res.body.canRefresh) {
          Modal.confirm({
            centered: true,
            title: "增加曝光",
            icon: <Icon type="exclamation-circle" />,
            content: (
              <div>
                {res.body?.noticeMsg ||
                  "您的简历将被置顶，更容易被面试官看到。"}
                <br />
                {res.body?.tipMsg ||
                  "为保证公平性，每 2 次曝光之间必须间隔满 8 小时，您是否确定增加曝光？"}
              </div>
            ),
            okText: "确定",
            cancelText: "取消",
            onOk() {
              self.refreshResume(item);
            },
            onCancel() {
              // console.log("Cancel");
            },
          });
        } else {
          Modal.success({
            centered: true,
            title: "您已经增加过曝光了",
            content:
              res.body.noticeMsg || "您与上次曝光时间较近，请稍后再次增加曝光",
            okText: '我知道了'
          });
        }
      }
    });
  };

  getList = (isFirst) => {
    GetDeliverListOperation().then((res) => {
      this.setState({ finished: true });
      if (res && res.length) {
        res.map((item) => {
          let positionBg = [];
          let workCity = [];
          if (
            item.positionDetailVo &&
            item.positionDetailVo.requirementVoList
          ) {
            for (
              let i = 0;
              i < item.positionDetailVo.requirementVoList.length;
              i++
            ) {
              let curPositionBg =
                item.positionDetailVo.requirementVoList[i].positionBg;
              let curWorkCity =
                item.positionDetailVo.requirementVoList[i].workCity;
              if (positionBg.indexOf(curPositionBg) < 0) {
                positionBg.push(curPositionBg);
              }
              if (workCity.indexOf(curWorkCity) < 0) {
                workCity.push(curWorkCity);
              }
            }
          }
          item.positionDetailVo.positionBg = positionBg;
          item.positionDetailVo.workCity = workCity;

          if (isFirst && item.showUploadMaterialsButton) {
            // 首次加载页面并且showUploadMaterialsButton为true打开上传面试材料弹窗
            const urlObj = this.getUrlParams(window.location.href);
            if (urlObj?.isUploadModal) {
              this.handleShowInterviewUploadModal(item.id);
            }
          }
        });
      }

      // console.log("lists===", res);
      this.setState({ lists: res || [] });
    });
  };

  refreshApi = () => {
    this.state.tabKey === "1" ? this.getList() : this.getActivityDelivery();
  };
  // 修改投递的职位
  handleEdit = (listItem) => {
    this.setState({ showEditModal: true, editDeliverInfo: listItem });
  };

  handleEditApplicationStatus = (listItem) => {
    this.setState({
      showEditApplicationStatus: true,
      editApplicationStatusInfo: listItem,
    });
  };

  internshipDatePickerModal = async (listItem) => {
    const {
      positionDetailVo: { publishId },
      id,
    } = listItem;
    GetDetailAndRecord(publishId, id)().then(async (res) => {
      if (res && res.success && res.body) {
        const highestGraduationTime = await FetchGetHighestGraduationTime()();
        const today = moment();
        // const graduationDate = new Date(highestGraduationTime).setHours(
        //   0,
        //   0,
        //   0,
        //   0,
        // );
        // const today = new Date().setHours(0, 0, 0, 0);
        // 检查毕业日期与今天的天数差（包含当天）
        // const daysDiff = Math.ceil((graduationDate - today) / (1000 * 60 * 60 * 24)) + 1;

        // if (!highestGraduationTime || daysDiff < 60) {
        if (!highestGraduationTime || isDateDiffLessThanDays(today, highestGraduationTime)) {
          Modal.error({
            centered: true,
            title:
              "为更好地保障您的实习体验与成长，我们期待您能有2个月及以上的时间参与实习，根据您的简历查询到当前距离您的毕业时间不足 60 天，暂无可选择的实习时间。",
            okText: "我知道了",
          });
          return;
        }
        
        this.setState({
          showEditInternshipDatePicker: true,
          internshipDatePickerInfo: {
            ...listItem,
            highestGraduationTime,
            internshipStartDate: res.body.deliveryParam.internshipStartDateStr,
            internshipEndDate: res.body.deliveryParam.internshipEndDateStr,
          },
        });

      } else if (res && !res.success && res.body && res.body.message) {
        message.error(res.body.message, 3);
      } else {
        message.error("该职位已下线", 3);
      }
    })
  };

  handleToDetail = (item) => {
    const {
      positionDetailVo: { publishId },
      id,
    } = item;
    // if(!publishId){
    //   message.error('该职位已下线', 3)
    //   return;
    // }

    GetDetailAndRecord(publishId, id)().then((res) => {
      if (res && res.success && res.body) {
        res = res.body;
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
            if (
              require.positionBg &&
              res.bgList.indexOf(require.positionBg) < 0
            ) {
              res.bgList.push(require.positionBg);
              res.bgDicts.push({
                label: require.positionBg,
                value: require.positionBg,
              });
            }
          });
          res.address = transferCity(res.address.join("/"));
        } else {
          res.requirementVoList = [];
        }
        this.setState({
          info: res,
          detailVisible: true,
          recordDetail: item,
        });
      } else if (res && !res.success && res.body && res.body.message) {
        message.error(res.body.message, 3);
      } else {
        message.error("该职位已下线", 3);
      }
    });
  };

  cancelDeliver = (item) => {
    let data = new FormData();
    for (let k in item.param) {
      data.append(k, item.param[k]);
    }
    axios({
      url: item.url,
      method: item.type,
      data: data,
    })
      .then((res) => {
        let success = res.data.succeed;
        message[success ? "success" : "error"](res.data.msg);
        this.getList();
        this.getActivityDelivery();
      })
      .catch((e) => {
        message.error(e.data.msg);
      });
  };

  acceptOffer = (item) => {
    let data = new FormData();
    data.append("id", item.param.id);
    axios({
      url: `/web/apply/acceptOffer`,
      method: "POST",
      data: data,
    })
      .then((res) => {
        try {
          let success = res.data.succeed;
          message[success ? "success" : "error"](res.data.msg);
        } catch (e) {
          console.error(e);
        }
        this.getList();
        this.getActivityDelivery();
      })
      .catch((e) => {
        message.error(e);
      });
  };

  showCode = (e, item, index) => {
    e.stopPropagation();
    const tempIndex = this.state.showIndex !== -1 ? -1 : index;
    this.setState({ showIndex: tempIndex });
  };

  op = (e, item, index, listItem) => {
    let id = (item.param && (item.param.id || item.param.deliveryId)) || null;
    this.setState({ modalTitle: item.name, id: id, planId: listItem.planId });
    switch (item.name) {
      case "接收offer":
      case "拒绝offer":
      case "上传签字版offer":
      case "上传凭证":
      case "申请实习":
      case "申请正式入职":
      case "修改入职时间":
      case "取消入职申请":
      case "我要毁约":
      case "京东入职助手":
      case "查看京东入职助手":
        this.showCode(e, item, index);
        break;
      case "取消投递":
        this.setState({ dropdownVisible: -1 });
        this.cancelDeliver(item);
        break;
      case "修改投递信息":
      case "修改投递职位":
        this.setState({ dropdownVisible: -1 });
        this.handleEdit(listItem);
        break;
      case "修改应聘状态":
        this.setState({ dropdownVisible: -1 });
        this.handleEditApplicationStatus(listItem);
        break;
      case "修改可实习起止时间":
        this.setState({ dropdownVisible: -1 });
        this.internshipDatePickerModal(listItem);
        break;

      // case '接收offer':
      //   this.acceptOffer(item)
      //   break;
      // case '上传签字版offer':  //接受OFFer
      //   this.setState({visible: true})
      //   if (item.param.isTet == '1') {
      //     this.setState({tip: tetTips})
      //   } else if (item.param.internship == '0' && item.param.entry == '0') {
      //     this.setState({tip: jdrunTips})
      //   } else if (item.param.internship == '1' && item.param.entry == '0') {
      //     this.setState({tip: jdSpringTips})
      //   } else {
      //     this.setState({tip: jdsTips})
      //   }
      //   break;
      // case '我要毁约': //毁约
      //   this.setState({breakVisible: true})
      //   break;
      // case '上传凭证': //上传凭证
      //   this.setState({certificateVisible: true})
      //   break;
      // case '取消入职申请': //取消入职申请
      //   this.setState({cancelVisible: true})
      //   break;
      // case '拒绝offer': // 拒绝OFFER
      //   this.setState({refuseVisible: true})
      //   break;
      default:
        this.setState({ dropdownVisible: -1 });
        window.open(item.url || item.param.url);
        break;
    }
  };

  onChange = (info, key) => {
    if (info.file.status === "done") {
      this.setState({ [key]: info.fileList });
      message.success(`${info.file.name}上传成功`);
    } else if (info.file.status === "error") {
      message.error(`${info.file.name}上传失败`);
    } else if (info.file.status == "removed") {
      let list = this.state[key].filter((item) => item.uid !== info.file.uid);
      this.setState({ [key]: list });
    }
  };

  handleOk = () => {
    const { fileList } = this.state;
    if (fileList.length !== 2) {
      return message.warn("请上传两个PDF文件");
    }
    let params = fileList.map((file) => ({
      name: file.response.fileName,
      url: file.response.url,
    }));
    let isUploadDone = params.every((item) => item.url);
    if (!isUploadDone) {
      return message.warn("文件未上传完成，请稍等...");
    }
    axios({
      url: `/web/apply/commitOfferFile/?deliveryId=${this.state.id}`,
      method: "POST",
      data: params,
    })
      .then((res) => {
        message.info(res.data);
        this.setState({ visible: false });
        this.getList();
        this.getActivityDelivery();
      })
      .catch((e) => {
        message.error(e);
      });
  };

  handleCancel = () => {
    this.setState({ visible: false });
  };

  afterClose = () => {
    this.setState({ fileList: [] });
  };

  breakHandleOk = () => {
    let { breakType } = this.state;
    if (breakType == undefined) {
      return message.warn("请勾选原因类别");
    }
    let param = {
      deliveryRecordId: this.state.id,
      breakType: breakType,
    };
    if (needUploadReason.includes(breakType)) {
      if (this.state.breakFileList.length !== 1) {
        return message.warn("请上传一个凭证文件");
      }
      param.breakFileUrl = this.state.breakFileList[0].response.url;
      if (param.breakFileUrl == undefined) {
        return message.warn("凭证文件上传未成功");
      }
      param.processState = "BREAK_FILE_REVIEW";
    } else {
      if (this.state.breakReason == undefined) {
        return message.warn("请填写原因");
      }
      param.breakReason = this.state.breakReason;
      param.processState = "BREAK_APPLY";
    }

    axios({
      url: `/web/apply/commitBreak`,
      method: "POST",
      data: param,
    })
      .then((res) => {
        message.info(res.data);
        this.setState({ breakVisible: false });
        this.getList();
        this.getActivityDelivery();
      })
      .catch((e) => {
        message.error(e);
      });
  };

  breakHandleCancel = () => {
    this.setState({ breakVisible: false });
  };

  breakAfterClose = () => {
    this.setState({ breakFileList: [], breakType: null, breakReason: null });
  };

  certificateHandleOk = () => {
    if (this.state.certificateFileList.length !== 1) {
      return message.warn("请上传一个凭证文件");
    }
    let param = {
      deliveryRecordId: this.state.id,
      processState: "BREAK_FILE_REVIEW",
      breakFileUrl: this.state.certificateFileList[0].response.url,
    };

    if (param.breakFileUrl == undefined) {
      return message.warn("凭证文件上传未成功");
    }

    axios({
      url: `/web/apply/commitBreak`,
      method: "POST",
      data: param,
    })
      .then((res) => {
        message.info(res.data);
        this.setState({ certificateVisible: false });
        this.getList();
        this.getActivityDelivery();
      })
      .catch((e) => {
        message.error(e);
      });
  };

  certificateHandleCancel = () => {
    this.setState({ certificateVisible: false });
  };

  certificateAfterClose = () => {
    this.setState({ certificateFileList: [] });
  };

  breakOnChange = (e) => {
    this.setState({
      breakType: e.target.value,
    });
  };

  cancelHandleCancel = () => {
    this.setState({ cancelVisible: false });
  };

  cancelAfterClose = () => {
    this.setState({ cancelEntryApplyReason: null });
  };

  detailAfterClose = () => {
    this.setState({ detailVisible: false, recordDetail: {} });
  };

  cancelOnChange = (e) => {
    this.setState({
      cancelEntryApplyReason: e.target.value,
    });
  };

  cancelHandleOk = () => {
    let { cancelEntryApplyReason } = this.state;
    if (cancelEntryApplyReason == undefined) {
      return message.warn("请填写原因");
    }

    let data = new FormData();
    data.append("deliveryId", this.state.id);
    data.append("cancelEntryApplyReason", cancelEntryApplyReason);

    axios({
      url: `/web/apply/cancelEntryApply`,
      method: "POST",
      data: data,
    })
      .then((res) => {
        message.info(res.data);
        this.setState({ cancelVisible: false });
        this.getList();
        this.getActivityDelivery();
      })
      .catch((e) => {
        message.error(e);
      });
  };

  refuseHandleCancel = () => {
    this.setState({ refuseVisible: false });
  };

  refuseAfterClose = () => {
    this.setState({ reason: null });
  };

  refuseOnChange = (e) => {
    this.setState({
      refuseType: e.target.value,
    });
  };

  refuseHandleOk = () => {
    let { refuseType, reason } = this.state;
    if (refuseType == undefined) {
      return message.warn("请勾选原因类别");
    }
    if (refuseType == "其他原因" && reason == undefined) {
      return message.warn("请勾选原因类别");
    }
    let data = new FormData();
    data.append("id", this.state.id);
    data.append("reason", reason || refuseType);

    axios({
      url: `/web/apply/refuseOffer`,
      method: "POST",
      data: data,
    })
      .then((res) => {
        message.info(res.data.msg || res.data);
        this.setState({ refuseVisible: false });
        this.getList();
        this.getActivityDelivery();
      })
      .catch((e) => {
        message.error(e);
      });
  };

  handleShowInterviewUploadModal = (id) => {
    const that = this;
    this.setState({ id }, () => {
      that.setState({ showInterviewUploadModal: true });
    });
  };

  // 详情页面
  getActivityDetail = (rowId) => {
    activityDetail({
      activityId: rowId,
    }).then((res) => {
      const { activityPlanRelationVoList = [] } = res.body.data;
      const planIdList = [];
      // 聚合 -- 需要将开放职位放到一个计划中
      activityPlanRelationVoList?.forEach((item) => {
        if (!planIdList.includes(item.planId)) {
          planIdList.push(item.planId);
        }
      });
      const newPlanList = planIdList.map((item) => {
        let positionNameOpenList = [];
        // 命中的任意一个职位
        let anyPosition = {};
        let positionOpenList = [];
        activityPlanRelationVoList.map((innerItem) => {
          if (item === innerItem.planId) {
            positionNameOpenList.push(innerItem.positionNameOpen);
            positionOpenList.push({
              label: innerItem.positionNameOpen,
              value: innerItem.reqId,
            });
            anyPosition = innerItem;
          }
        });
        return {
          categoryCode: anyPosition.categoryCode,
          planName: anyPosition.planName,
          signUpRequirements: anyPosition.signUpRequirements,
          planId: item,
          positionNameOpenList,
          positionOpenList,
        };
      });
      this.setState({
        activityDetailList: {
          ...res.body.data,
          planList: newPlanList,
          activityPlanIdList: planIdList,
          activityId: rowId,
        },
        detailsModalVisible: true,
      });
    });
  };

  renderShowBts = (child, _index, item, index) => {
    if (child.name === "增加曝光") {
      return (
        <div
          className={styles.refreshBtn}
          onClick={() => {
            this.checkRefreshResume(item);
          }}
        >
          <img
            style={{ marginRight: "4px", width: "16px", height: "16px" }}
            src="https://img12.360buyimg.com/imagetools/jfs/t1/394731/28/18570/415/69a10925Ffbbf6c95/03e6020020387870.png"
          />
          <span style={{ marginRight: 5 }}>{child.name}</span>
          <Tooltip title={"增加曝光后，您的简历将更容易被面试官看到～"}>
            <Icon type="question-circle" />
          </Tooltip>
        </div>
      );
    }
    if (child.name === "上传面试材料") {
      return (
        <div onClick={() => this.handleShowInterviewUploadModal(item.id)}>
          <span>{child.name}</span>
        </div>
      );
    }
    if (child.name === "投递详情") {
      return <div onClick={() => this.handleToDetail(item)}>
        <span>{child.name}</span>
      </div>;
    }
    if (child.name === "修改可实习起止时间") {
      return (
        <div
          onClick={(e) => {
            this.op(e, child, index + "_" + _index, item);
          }}
        >
          <span style={{ marginRight: "5px" }}>{child.name}</span>
          <Tooltip
            title={"可实习起止时间是面试官的重要参考之一，请记得及时更新哦"}
          >
            <Icon type="question-circle" />
          </Tooltip>
        </div>
      );
    }
    return (
      <div
        className={[styles.opBtn, "opBtn"].join(" ")}
        onClick={(e) => {
          this.op(e, child, index + "_" + _index, item);
        }}
      >
        <span className="opBtn">{child.name}</span>
        {this.state.showIndex === index + "_" + _index ? <Entry /> : null}
      </div>
    );
  };

  deliverContent = (list, isActivity = false) => {
    const { tabKey } = this.state;
    return (
      <div>
        {list?.map((item, index) => {
          let {
            positionName = "",
            nodeList,
            activityInterviewChildNodeVo,
            positionDetailVo: {
              positionBg = [],
              recruitType,
              workCity,
              jobCategory,
              workContent,
              planId,
              planCategoryCode,
            },
            statusCode,
            status,
            statusDesc,
            assessmentUrl,
            reJobObjective: { planName, buttonList = [] },
            interviewAppointmentVo,
            hasSignCode,
            activityName,
            hasRefreshButton,
            showUploadMaterialsButton,
          } = item;
          const listItem = item;

          const showBts = buttonList.slice(0, 2);
          const hiddenBts = buttonList.slice(2);

          {
            /* ['DMT','TET'].includes(planCategoryCode) &&  */
          }
          const isUploadModal = ["终面材料填写", "面试材料填写"].includes(
            status,
          );
          const hasRefresh = hasRefreshButton; //["JDS", "JD_YOUNG"].includes(planCategoryCode);
          const isIntentionSelect =
            interviewAppointmentVo &&
            ["1", "2", "4"].includes(
              interviewAppointmentVo?.interviewAppointmentCandidateVo
                ?.currentStatus,
            );
          {
            /*
        currentStatus
        0:待发送
        1:待确认
        2:已完成
        3:候选人放弃
        4:发送失败
        5:超时未确认
        6:已安排面试
        */
          }

          return (
            <div className={styles.listItem} key={index}>
              <div>
                <span className={styles.position}>
                  {positionName && positionName.replace("（职位已下线）", "")}
                  <span>{planName}</span>
                </span>

                {!!showBts?.length &&
                  showBts?.map((child, _index) => {
                    return <Fragment key={_index}>
                      {this.renderShowBts(child, _index, item, index)}
                    </Fragment>;
                  })}
                {!!hiddenBts?.length && (
                  <Dropdown
                    trigger={["click"]}
                    onVisibleChange={(isOpen) => {
                      this.setState({
                        dropdownVisible: isOpen ? listItem?.id : -1,
                      });
                    }}
                    visible={this.state.dropdownVisible === listItem?.id}
                    overlay={
                      <Menu>
                        {hiddenBts.map((child, _index) => {
                          if (child.name === "增加曝光") {
                            return (
                              <Menu.Item key={_index}>
                                <div
                                  className={[styles.opBtn, "opBtn"].join(" ")}
                                  onClick={() => {
                                    this.setState({ dropdownVisible: -1 });
                                    this.checkRefreshResume(item);
                                  }}
                                >
                                  <img
                                    style={{
                                      marginRight: "4px",
                                      width: "16px",
                                      height: "16px",
                                    }}
                                    src="https://img12.360buyimg.com/imagetools/jfs/t1/394731/28/18570/415/69a10925Ffbbf6c95/03e6020020387870.png"
                                  />
                                  <span style={{ marginRight: 5 }}>
                                    {child.name}
                                  </span>
                                  <Tooltip
                                    title={
                                      "增加曝光后，您的简历将更容易被面试官看到～"
                                    }
                                  >
                                    <Icon type="question-circle" />
                                  </Tooltip>
                                </div>
                              </Menu.Item>
                            );
                          }
                          if (child.name === "上传面试材料") {
                            return (
                              <Menu.Item key={_index}>
                                <div
                                  onClick={() => {
                                    this.setState({ dropdownVisible: -1 });
                                    this.handleShowInterviewUploadModal(
                                      item.id,
                                    );
                                  }}
                                >
                                  {child.name}
                                </div>
                              </Menu.Item>
                            );
                          }
                          if (child.name === "投递详情") {
                            return (
                              <Menu.Item key={_index}>
                                <div
                                  onClick={() => {
                                    this.setState({ dropdownVisible: -1 });
                                    this.handleToDetail(item);
                                  }}
                                >
                                  <span>{child.name}</span>
                                </div>
                              </Menu.Item>
                            );
                          }
                          if (child.name === "修改可实习起止时间") {
                            return (
                              <Menu.Item key={_index}>
                                <div
                                  className={[styles.opBtn, "opBtn"].join(" ")}
                                  onClick={(e) => {
                                    this.op(
                                      e,
                                      child,
                                      index + "_" + _index,
                                      item,
                                    );
                                  }}
                                >
                                  <span
                                    className="opBtn"
                                    style={{ marginRight: 5 }}
                                  >
                                    {child.name}
                                  </span>
                                  <Tooltip
                                    title={
                                      "可实习起止时间是面试官的重要参考之一，请记得及时更新哦"
                                    }
                                  >
                                    <Icon type="question-circle" />
                                  </Tooltip>
                                </div>
                              </Menu.Item>
                            );
                          }
                          return (
                            <Menu.Item key={_index}>
                              <div
                                className={[styles.opBtn, "opBtn"].join(" ")}
                                onClick={(e) => {
                                  this.op(e, child, index + "_" + _index, item);
                                }}
                              >
                                <span className="opBtn">{child.name}</span>
                                {this.state.showIndex ===
                                index + "_" + _index ? (
                                  <Entry placement="left" />
                                ) : null}
                              </div>
                            </Menu.Item>
                          );
                        })}
                      </Menu>
                    }
                  >
                    <Button className={styles.moreBtn} type="link">
                      更多 <Icon type="down" />
                    </Button>
                  </Dropdown>
                )}
              </div>
              {!!isActivity && (
                <div className={styles.activity}>
                  <span>{"专场名称: "}</span>
                  <Button
                    type="link"
                    onClick={() => this.getActivityDetail(item.activityId)}
                  >
                    {activityName}
                  </Button>
                  <span>{`专场日期: ${moment(item.activityStartTime).format(
                    "YYYY.MM.DD",
                  )}-${moment(item.activityEndTime).format(
                    "YYYY.MM.DD",
                  )}`}</span>
                </div>
              )}
              {/* <div className={styles.contentBox}
            dangerouslySetInnerHTML={{__html: workContent? workContent.replace(/\n/g,"<br/>"):null}}>
          </div> */}
              <div className={styles.status}>
                <DeliverProgress
                  statusCode={statusCode}
                  status={status}
                  nodeList={nodeList}
                  statusDesc={statusDesc}
                  assessmentUrl={assessmentUrl}
                  deliveryRecordId={item.id}
                  isUploadModal={isUploadModal}
                  planCategoryCode={planCategoryCode}
                  isIntentionSelect={isIntentionSelect}
                  interviewAppointmentVo={interviewAppointmentVo}
                  planName={planName}
                  hasSignCode={hasSignCode}
                  positionName={positionName}
                  isActivity={isActivity}
                  activityInterviewChildNodeVo={activityInterviewChildNodeVo}
                  refresh={this.refreshApi}
                />
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  handleChange = (key) => {
    router.push({
      pathname: "/myDeliver",
      query: { type: "present", tabKey: key },
    });
    this.setState({
      tabKey: key,
    });
  };

  render() {
    const {
      lists,
      finished,
      info,
      activeList,
      tabKey,
      detailsModalVisible,
      activityDetailList,
      showInterviewUploadModal,
      recordDetail,
    } = this.state;

    // 候选人存在JDY计划的投递时则展示Alert，45为线上，其他为预发,50为线上测试计划
    const hasJDY = lists.some((item) =>
      [72, 81, 86, 45, 50].includes(item.planId),
    );

    const radioStyle = {
      display: "block",
      width: "100%",
      height: "30px",
      lineHeight: "30px",
    };
    // console.log("tabKey======", tabKey);
    const firstReqName = [
      info?.deliveryParam?.hopeCity || info?.deliveryParam?.firstHopeCity,
      info?.deliveryParam?.secondHopeCity,
      info?.deliveryParam?.thirdHopeCity,
    ];
    const introductionCode = info?.deliveryParam?.introductionCode
      ? info?.deliveryParam?.introductionCode
      : "无";
    const secondReqName = info?.deliveryParam?.secondReqName
      ? info?.deliveryParam?.secondReqName
      : "无";

   // 获取职位意向标签
   const getTags = (arr = []) => {
    const tagNames = arr
      .map(tag => {
        const name = tag.tagName || '';
        return tag.activated === false ? `${name}(已停用)` : `${name}`;
      })
      .filter(Boolean);
    return tagNames;
  };
  // 当前岗位意向标签
  const firstReqTagVoList = getTags(info?.deliveryParam?.firstReqTagVoList || [])
  // 调剂岗位意向标签
  const secondReqTagVoList = getTags(info?.deliveryParam?.secondReqTagVoList || [])

  const isEnableSecondReq = !!info?.deliveryParam?.secondReqId || false

    return (
      <div
        className={styles.pageMain}
        onClick={() => {
          this.setState({ showIndex: -1 });
        }}
      >
        <UpgradePosition refresh={true} />
        <div className={styles.topTipRoot}>
          <div className={styles.topTipWrapper}>
            <img src={HelloDog} className={styles.helloDog} />
            <div style={{ padding: "0 30px 0 70px" }}>
              如有任何问题可联系京东校招官方邮箱campus@jd.com，我们将在工作日24小时内回复~
            </div>
          </div>
        </div>
        <div>
          <Tabs
            tabBarExtraContent={
              <Tooltip
                title={
                  <div>
                    <p>{onlineText}</p>
                    <p>{activityText}</p>
                  </div>
                }
                placement="top"
                overlayStyle={{ fontSize: "12px" }}
              >
                <Icon type="info" className={styles.tabIcon} />
              </Tooltip>
            }
            activeKey={tabKey}
            className={styles.wrapper}
            size="large"
            onChange={(key) => {
              this.handleChange(key);
            }}
          >
            <TabPane tab={<div>网申投递</div>} key="1">
              <div>
                {/* {hasJDY && (
                  <Alert
                    className={styles.alert}
                    showIcon
                    message="自2025年春招起，JD YOUNG项目全面升级，面试流程也同步更新，请以官网上显示的新招聘流程为准，期待您的加入~"
                  />
                )} */}

                {lists.length ? (
                  this.deliverContent(lists)
                ) : (
                  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                )}
              </div>
            </TabPane>
            <TabPane tab={<div>专场招聘会投递</div>} key="2">
              <div>
                {activeList.length ? (
                  this.deliverContent(activeList, true)
                ) : (
                  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                )}
              </div>
            </TabPane>
          </Tabs>
        </div>
        <Modal
          title={this.state.modalTitle}
          visible={this.state.visible}
          onOk={this.handleOk}
          onCancel={this.handleCancel}
          destroyOnClose={true}
          afterClose={this.afterClose}
        >
          <p className={styles.tip}>{this.state.tip}</p>
          <Upload
            name="file"
            action="/web/apply/uploadOffer?objId=1"
            multiple={true}
            accept=".pdf"
            onChange={(info) => this.onChange(info, "fileList")}
          >
            <Button>
              <Icon type="upload" /> 上传
            </Button>
          </Upload>
        </Modal>
        <Modal
          title={this.state.modalTitle}
          visible={this.state.breakVisible}
          onOk={this.breakHandleOk}
          onCancel={this.breakHandleCancel}
          destroyOnClose={true}
          afterClose={this.breakAfterClose}
          wrapClassName={styles.breakModal}
        >
          <p>亲爱的同学：</p>
          <p className={styles.breakContent}>
            感谢您一直以来对京东的关注与支持，对于本次未能与您“牵手”我们深表遗憾，并完全尊重您的个人选择。为了方便后续给您办理解约流程，请您先选择您的解约原因类别：
          </p>
          <Radio.Group
            onChange={this.breakOnChange}
            value={this.state.breakType}
          >
            {reasonList.map((item) => (
              <Radio style={radioStyle} value={item} key={item}>
                {item}
              </Radio>
            ))}
          </Radio.Group>
          {!needUploadReason.includes(this.state.breakType) ? (
            <Input
              placeholder="必填项：具体原因"
              value={this.state.breakReason}
              onChange={(e) => this.setState({ breakReason: e.target.value })}
            />
          ) : (
            <Upload
              name="file"
              action="/web/apply/uploadOffer?objId=1"
              onChange={(info) => this.onChange(info, "breakFileList")}
            >
              <Button>
                <Icon type="upload" /> 上传
              </Button>
            </Upload>
          )}
        </Modal>
        <Modal
          title={this.state.modalTitle}
          visible={this.state.certificateVisible}
          onOk={this.certificateHandleOk}
          onCancel={this.certificateHandleCancel}
          destroyOnClose={true}
          afterClose={this.certificateAfterClose}
        >
          <Upload
            name="file"
            action="/web/apply/uploadOffer?objId=1"
            onChange={(info) => this.onChange(info, "certificateFileList")}
          >
            <Button>
              <Icon type="upload" /> 上传凭证
            </Button>
          </Upload>
        </Modal>
        <Modal
          title={this.state.modalTitle}
          visible={this.state.cancelVisible}
          onOk={this.cancelHandleOk}
          onCancel={this.cancelHandleCancel}
          destroyOnClose={true}
          afterClose={this.cancelAfterClose}
        >
          <Input
            placeholder="请填写取消原因"
            value={this.state.cancelEntryApplyReason}
            onChange={(e) =>
              this.setState({ cancelEntryApplyReason: e.target.value })
            }
          />
        </Modal>

        <Modal
          title={this.state.modalTitle}
          open={this.state.refuseVisible}
          onOk={this.refuseHandleOk}
          onCancel={this.refuseHandleCancel}
          destroyOnClose={true}
          afterClose={this.refuseAfterClose}
        >
          <Radio.Group
            onChange={this.refuseOnChange}
            value={this.state.refuseType}
          >
            {refuseList.map((item) => (
              <Radio style={radioStyle} value={item} key={item}>
                {item}
              </Radio>
            ))}
          </Radio.Group>
          {this.state.refuseType == "其他原因" ? (
            <Input
              placeholder="必填项：拒绝原因"
              value={this.state.reason}
              onChange={(e) => this.setState({ reason: e.target.value })}
            />
          ) : null}
        </Modal>

        <Modal
          wrapClassName={styles.positionDetailModal}
          width={680}
          bodyStyle={{ padding: 0 }}
          footer={null}
          visible={this.state.detailVisible}
          destroyOnClose={true}
          onCancel={this.detailAfterClose}
        >
          <div className={styles.detailWrapper}>
            <div className={styles.positionTop}>
              <p>
                <span className={styles.positionTitle}>
                  {info.positionName}
                  <i className={styles.positionTip}>进程中职位</i>
                </span>
              </p>
              <p>
                {info.jobDirection ? <span>{info.jobDirection}</span> : null}
                {info.jobCategory ? <span>{info.jobCategory}</span> : null}
                {info.bgList?.map((item, index) => <span key={index}>{item}</span>)}
              </p>
            </div>
            <div className={styles.contentWrapper}>
              <p className={styles.itemTitle}>工作内容</p>
              <div
                className={styles.contentBox}
                dangerouslySetInnerHTML={{
                  __html: info.workContent
                    ? info.workContent.replace(/\n/g, "<br/>")
                    : null,
                }}
              ></div>
              {!!info.qualification && (
                <>
                  <p className={styles.itemTitle}>任职资格</p>
                  <div
                    className={styles.contentBox}
                    dangerouslySetInnerHTML={{
                      __html: info.qualification
                        ? info.qualification.replace(/\n/g, "<br/>")
                        : null,
                    }}
                  ></div>
                </>
              )}
            </div>

            {info.deliveryParam ? (
              <div className={styles.deliverRecordTop}>
                <p className={styles.deliverTitle}>我的投递记录</p>
                <div className={styles.deliverDetail}>
                  <div className={styles.itemBox}>
                    <span className={styles.itemLabel}>{isEnableSecondReq ? "第一志愿职位:" : "投递意向职位:"}</span>
                    <Tooltip placement="topLeft" title={info.deliveryParam.firstReqName || "无"}>
                      <span className={styles.itemContent}>
                        {info.deliveryParam.firstReqName || "无"}
                      </span>
                    </Tooltip>
                  </div>
                  {
                    firstReqTagVoList && firstReqTagVoList.length > 0 ? 
                    <div className={styles.itemBox}>
                      <span>{isEnableSecondReq ? "第一志愿意向标签:" : "职位意向标签:"}</span>
                      <Tooltip placement="topLeft" title={firstReqTagVoList.join(', ')}>
                        <span>{firstReqTagVoList.join(", ")}</span>
                      </Tooltip>
                    </div> : null
                  }
                  <div className={styles.itemBox}>
                    <span className={styles.itemLabel}>期待工作地点:</span>
                    <Tooltip
                      title={firstReqName.filter((item) => !!item).join(" , ")}
                      placement="topLeft"
                    >
                      <span className={styles.itemContent}>
                        {firstReqName.filter((item) => !!item).join(" , ")}
                      </span>
                    </Tooltip>
                  </div>
                  <div className={styles.itemBox}>
                    <span>意向业务方向:</span>
                    <Tooltip placement="topLeft" title={info.deliveryParam.intentionalBusiness}>
                      <span>{info.deliveryParam.intentionalBusiness}</span>
                    </Tooltip>
                  </div>
                  {/* <div className={styles.itemBox}>
                    <span>期待面试地点:</span>
                    <span>{info.deliveryParam.interviewPlace}</span>
                  </div> */}
                  <div className={styles.itemBox}>
                    <span>内推码:</span>
                    <Tooltip placement="topLeft" title={introductionCode}>
                      <span>{introductionCode}</span>
                    </Tooltip>
                  </div>
                  {tabKey === "1" && (
                    <div className={styles.itemBox}>
                      <span>{isEnableSecondReq ? "第二志愿职位:" : "接受职位调剂:"}</span>
                      <Tooltip placement="topLeft" title={secondReqName}>
                        <span>{secondReqName}</span>
                      </Tooltip>
                    </div>
                  )}
                  {
                    secondReqTagVoList && secondReqTagVoList.length > 0 && 
                    <div className={styles.itemBox}>
                      <span>第二志愿意向标签:</span>
                      <Tooltip placement="topLeft" title={secondReqTagVoList.join(', ')}>
                        <span>{secondReqTagVoList.join(", ")}</span>
                      </Tooltip>
                    </div>
                  }
                  { tabKey === "2" && (
                    <div className={styles.itemBox}>
                      <span>专场名称:</span>
                      <Tooltip placement="topLeft" title={info.deliveryParam.activityName}>
                        <span>{info.deliveryParam.activityName}</span>
                      </Tooltip>
                    </div>
                  )}
                  {!!info.deliveryParam.internshipStartDateStr && (
                    <div className={styles.itemBox}>
                      <span>预计实习开始时间:</span>
                      <Tooltip placement="topLeft" title={info.deliveryParam.internshipStartDateStr}>
                        <span>{info.deliveryParam.internshipStartDateStr}</span>
                      </Tooltip>
                    </div>
                  )}
                  {!!info.deliveryParam.internshipEndDateStr && (
                    <div className={styles.itemBox}>
                      <span>预计实习结束时间:</span>
                      <Tooltip placement="topLeft" title={info.deliveryParam.internshipEndDateStr}>
                        <span>{info.deliveryParam.internshipEndDateStr}</span>
                      </Tooltip>
                    </div>
                  )}
                  {!!info.workWeeklyDays && (
                    <div className={styles.itemBox}>
                      <span>每周出勤天数:</span>
                      <Tooltip placement="topLeft" title={info.workWeeklyDays}>
                        <span>{info.workWeeklyDays}天/周</span>
                      </Tooltip>
                    </div>
                  )}
                </div>
                {/* <p className={styles.myDeliver}> */}
                {/* <div className={styles.itemBox}>
                    <span>接受职位调剂:</span>
                    <span>
                      {info.deliveryParam.secondReqName
                        ? info.deliveryParam.secondReqName
                        : "无"}
                    </span>
                  </div> */}
              </div>
            ) : null}
          </div>
        </Modal>
        {this.state.showEditModal && (
          <DeliverModal
            info={this.state.editDeliverInfo.positionDetailVo}
            editDeliverInfo={this.state.editDeliverInfo}
            recordId={this.state.id}
            planId={this.state.planId}
            visible={this.state.showEditModal}
            isEdit={true}
            handleDeliverFinish={() => {
              this.state.tabKey === "1"
                ? this.getList()
                : this.getActivityDelivery();
            }}
            closeModal={() => this.setState({ showEditModal: false })}
          />
        )}
        <DetailsModal
          detailsModalVisible={detailsModalVisible}
          detailsContent="details"
          detailsData={activityDetailList}
          handledetailsCancel={() =>
            this.setState({
              detailsModalVisible: false,
              activityDetailList: null,
            })
          }
        />

        {showInterviewUploadModal && (
          <UploadFilesModal
            deliveryRecordId={this.state.id}
            visible={showInterviewUploadModal}
            onOk={() => {
              this.setState({
                showInterviewUploadModal: !showInterviewUploadModal,
              });
            }}
            onCancel={() => {
              this.setState({
                showInterviewUploadModal: !showInterviewUploadModal,
              });
            }}
          />
        )}

        {this.state.showEditApplicationStatus && <ApplicationStatusModal
          visible={this.state.showEditApplicationStatus}
          info={this.state.editApplicationStatusInfo}
          onOk={()=> {
            this.refreshApi();
             this.setState({
              showEditApplicationStatus: false,
              editApplicationStatusInfo: {},
            });
          }}
          onClose={() => {
            this.setState({
              showEditApplicationStatus: false,
              editApplicationStatusInfo: {},
            });
          }}
        />}

        {this.state.showEditInternshipDatePicker && <InternshipDatePickerModal
          visible={this.state.showEditInternshipDatePicker}
          info={this.state.internshipDatePickerInfo}
           onOk={()=> {
            this.refreshApi();
             this.setState({
               showEditInternshipDatePicker: false,
              internshipDatePickerInfo: {},
            });
          }}
          onClose={() => {
            this.setState({
              showEditInternshipDatePicker: false,
              internshipDatePickerInfo: {},
            });
          }}
        />}
      </div>
    );
  }
}

export default MyDeliver;
