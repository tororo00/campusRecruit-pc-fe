import React, { Component } from "react";
import styles from "./travel.less";
import { Table, Input, DatePicker, Tooltip, Button, Icon, message } from "antd";
import {connect} from 'dva'
const { Search } = Input;
const { RangePicker } = DatePicker;
import DetailsModal from "../../components/DetailsModal";
import ErrorModal from "../../components/ErrorModal";
import { GrayDot } from "./icons";
import {
  getActivityList,
  activityDetail,
  checkActivityForEntry,
  checkActivityForDelivery,
} from "~/apis/active.js";
import moment from "moment";
import router from "umi/router";
import { searchImg, markIcon } from "~/assets";
import { ValidIfEntry, GetFilterDict } from "~/apis";
import { Entry, EntryMobile } from "~/global";
import { INTERNSHIP_PLANS } from "~/constrants";

const singUpMap = {
  0: "报名未开启",
  1: "报名进行中",
  2: "报名即将截止",
  3: "报名已截止",
  4: "无需报名",
  5: "已结束",
};
const activityMap = {
  1: "宣讲",
  2: "面试",
  3: "宣讲、面试",
};
const newDate = moment(new Date()).format("YYYY-MM-DD");
const mapProps = ({g: {showHead}}) => {
  return {
      showHead
  }
}

@connect(mapProps,null)
class Travel extends Component {
  constructor(props) {
    super(props);
    this.state = {
      errorVisible: false, //错误提示
      detailsModalVisible: false, //详情弹窗
      detailsContent: "", //点击的查看详情、立即报名
      allActivityList: [], //列表数据
      searchValue: "", //搜索内容
      fieldStartTime: "", //列表头部选择开始时间
      fieldEndTime: "",
      activityDetailList: "", //详情内容
      isSingUp: 0, //是否已报名
      errorContent: "", //申请错误信息
      errorButton: "", //按钮信息
      isTimeSorter: false, //专场时间 true倒序 false默认正序
      showDog: false, //专场时间 true倒序 false默认正序
      columns: [
        {
          title: "专场名称",
          width: 260,
          key: "name",
          dataIndex: "name",
          render: (text, record) => (
            <div
              onClick={() => {
                if([1,2].includes(record?.activityStatus) && !record.signUp){
                  // 未报名的点击专场名称直达报名弹窗
                  this.signUpClick(record?.id);
                }else {
                  this.performanceName(record.id);
                }
                }}
              className={styles.cursorFont}
            >
              {text}
            </div>
          ),
        },
        {
          title: "面试报名时间",
          width: 210,
          key: "enterTimes",
          dataIndex: "enterTimes",
          // sorter: (a, b) => {
          //   return (
          //     moment(a.enterTimes[0]).unix() - moment(b.enterTimes[0]).unix()
          //   );
          // },
          ellipsis: true,
          render: (val, record) => {
            const {preachStartTime,preachEndTime,enterStartTime,enterEndTime} = record;
            return (
              <div className={styles.doubleExperience}>
                {val && (
                  <div
                    className={
                      moment(moment(val[1]).format("YYYY-MM-DD")).isBefore(
                        newDate
                      )
                        ? styles.grayFont
                        : styles.briefInfo
                    }
                  >
                    <div>
                      {enterEndTime?`${moment(enterStartTime).format("YYYY.MM.DD")} - ${moment(enterEndTime).format("YYYY.MM.DD")}`:`${moment(preachStartTime).format("YYYY.MM.DD")} - ${moment(preachEndTime).format("YYYY.MM.DD")}`}
                    </div>
                  </div>
                )}
              </div>
            );
          },
        },
        {
          title: "专场城市",
          width: 130,
          key: "city",
          dataIndex: "city",
          render: (val, record) => {
            return (
              <div
                className={
                  moment(
                    moment(record.enterTimes[1]).format("YYYY-MM-DD")
                  ).isBefore(newDate)
                    ? styles.grayFont
                    : styles.briefInfo
                }
              >
                {val}
              </div>
            );
          },
        },
        {
          title: "专场形式",
          width: 100,
          key: "form",
          dataIndex: "form",
          render: (val, record) => {
            return (
              <div
                className={
                  moment(
                    moment(record.enterTimes[1]).format("YYYY-MM-DD")
                  ).isBefore(newDate)
                    ? styles.grayFont
                    : styles.briefInfo
                }
              >
                {val ? activityMap?.[val] : "-"}
              </div>
            );
          },
        },
        {
          title: "专场报名状态",
          width: 120,
          key: "activityStatus",
          dataIndex: "activityStatus",
          render: (val, record) => {
            return (
              <div
                className={
                  moment(
                    moment(record.enterTimes[1]).format("YYYY-MM-DD")
                  ).isBefore(newDate)
                    ? styles.grayFontStatus
                    : val === 1 || val === 2
                    ? styles.grayActivity
                    : styles.activity
                }
              >
                {singUpMap?.[val] && (
                  <>
                    <span></span>
                    {singUpMap?.[val]}
                  </>
                )}
              </div>
            );
          },
        },
        {
          title: "操作",
          width: 108,
          key: "isapply",
          dataIndex: "isapply",
          render: (text, record) => {
            return (
              <div className={styles.signUp}>


              {
                record?.signUp ? (
                  <Button  style={{ width: "87.6px",color: "#FFF",backgroundColor:'#F63218', borderColor: "#F63218"  }}  onClick={() => {router.push({
                      pathname: "/myDeliver",
                      query: { type: "present", tabKey: 2 },
                    });}}>
                    已报名
                  </Button>
                ) :(
                    [1,2].includes(record?.activityStatus)
                  ? <Button
                  style={{ color: "#F63218", borderColor: "#F63218" }}
                  onClick={() => {
                    this.signUpClick(record?.id);
                  }}
                >
                  立即报名
                </Button>:
                    <Button
                      onClick={() => {
                        this.performanceName(record?.id);
                      }}
                    >
                      查看详情
                    </Button>
                )
              }
              </div>
            );
          },
        },
      ],
    };
    this.searchBar = React.createRef();
  }

  getActivity = (params) => {
    getActivityList(params)
      .then((response) => {
        const data = response.body?.data;
        const updatedData = data?.map((item) => ({
          ...item,
          enterTimes: [
            moment(item.startTime).format("YYYY.MM.DD"),
            moment(item.endTime).format("YYYY.MM.DD"),
          ],
        }));
        const isActivity = data?.some((item) => item.signUp === true);
        this.setState({
          allActivityList: updatedData,
          isSingUp: isActivity ? 1 : 2,
        },()=>{
          setTimeout(()=>{
            this.setState({showDog:true})
          },300)
        });

      })
      .catch((error) => {
        console.log("error====", error);
      });
  };

  //   请求列表数据
  componentDidMount() {
    this.getActivity({});
  }
  // 校验计划是否符合
  checkActivityForDeliveryData = (param) => {
    return checkActivityForDelivery([param]).then((res) => {
      let passObj = {};
      if (res.body.success) {
        const { pass, message } = res.body.data[0];
        passObj.pass = pass;
        passObj.passText = message;
      } else {
        passObj.pass;
        passObj.passText = res.body.msg;
      }
      return passObj;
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
          showInternshipDelivery: anyPosition.showInternshipDelivery,
          categoryCode: anyPosition.categoryCode,
          planName: anyPosition.planName,
          signUpRequirements: anyPosition.signUpRequirements,
          planId: item,
          positionNameOpenList,
          positionOpenList,
        };
      });
      if (this.state.detailsContent === "details") {
        this.setState({
          activityDetailList: {
            ...res.body.data,
            planList: newPlanList,
            activityPlanIdList: planIdList,
            activityId: rowId,
          },
        });
      }
      if (this.state.detailsContent !== "details") {
        setTimeout(async () => {
          for (let i = 0; i < newPlanList.length; i++) {
            const passObj = await this.checkActivityForDeliveryData({
              activityId: rowId,
              planId: newPlanList[i].planId,
              activityPlanRelationId: newPlanList[i].id,
              deliverySource: "ACTIVITY_CAMPUS",
            });
            newPlanList[i].passObj = passObj;
            if (INTERNSHIP_PLANS.includes(newPlanList[i].categoryCode)) {
              Promise.all([
                GetFilterDict(
                  "getEarliestArrivalTimeList",
                  newPlanList[i].planId
                )(),
                GetFilterDict("getInternshipDaysList", newPlanList[i].planId)(),
                GetFilterDict(
                  "getWorkWeeklyDaysList ",
                  newPlanList[i].planId
                )(),
              ])
                .then((res) => {
                  newPlanList[i].arrivalTimeList = res[0].data?.map((item) => ({
                    label: item.dictName,
                    value: item.dictName,
                  }));
                  newPlanList[i].interTimeList = res[1].data?.map((item) => ({
                    label: item.dictName,
                    value: item.dictName,
                  }));
                  newPlanList[i].attendDaysList = res[2].data?.map((item) => ({
                    label: `${item.dictName}天/周`,
                    value: item.dictName,
                  }));
                })
                .catch((e) => {
                  console.log(e);
                });
            }
          }
          this.setState({
            activityDetailList: {
              ...res.body.data,
              planList: newPlanList,
              activityPlanIdList: planIdList,
              activityId: rowId,
            },
          });
        }, 0);
      }
    });
  };

  // 专场名称
  performanceName = (rowId) => {
    this.setState({
      detailsModalVisible: true,
      detailsContent: "details",
    });
    this.getActivityDetail(rowId);
  };

  // 立即报名
  signUpClick = (rowId) => {
    // 立即报名校验
    checkActivityForEntry({ activityId: rowId }).then((res) => {
      if (res?.body?.success) {
        this.setState({
          detailsModalVisible: true,
          detailsContent: "eitd",
        });
        this.getActivityDetail(rowId);
      } else {
        const errorText = res?.body?.data;
        const errorButton =
          errorText.indexOf("教育背景") >= 0 ||
          errorText.indexOf("简历信息") >= 0
            ? "去填写"
            : "我知道了";
        this.setState({
          errorVisible: true,
          errorContent: errorText,
          errorButton: errorButton,
        });
      }
    });
  };

  // 申请失败modal开关
  handleErrorOk = (e) => {
    this.setState({
      errorVisible: false,
    });
    if (this.state.errorButton === "去填写") {
      router.push({ pathname: "/resume", query: { type: "present", from: encodeURIComponent(window.location.href) } });
    }
  };
  handleErrorCancel = (e) => {
    this.setState({
      errorVisible: false,
    });
  };
  // 详情modal开关
  handledetailsCancel = (e) => {
    this.setState({
      detailsModalVisible: false,
      activityDetailList: undefined
    });
  };
  // 详情modal开关
  handledetailsOk = (e) => {
    this.getActivity({});
    this.setState({
      detailsModalVisible: false,
    });
    this.searchBar.current.input.state.value = "";
  };
  pathRouter = () => {
    router.push({ pathname: "/jobs" });
  };

  render() {
    const {
      columns,
      allActivityList,
      errorVisible,
      detailsModalVisible,
      detailsContent,
      activityDetailList,
      isSingUp,
      errorContent,
      errorButton,
      showDog
    } = this.state;

    return (
     <>
        {
          showDog?<div  className={styles.dogLogo} style={!this.props.showHead?{top:'60px'}:null} ><img src="https://img10.360buyimg.com/imagetools/jfs/t1/230335/27/25452/194101/66c31105F655a8fef/d7cd6b40c7316add.png"/></div>:null
        }
        <div className={styles.schedule}>
        <div className={styles.headerCodeBox}>
          <div className={styles.title}>
            京东2026专场招聘会行程安排
            <Tooltip
              overlayStyle={{ fontSize: "12px" }}
              placement="top"
              title={
                <span>
                  以下部分专场中，还将开放「TET-管培生」项目的线下面试，请先在
                  <span
                    style={{ color: "#1869F5", cursor: "pointer" }}
                    onClick={() => {
                      this.pathRouter();
                    }}
                  >
                    【招聘职位】
                  </span>
                  中投递TET，简历筛选通过后，将邮件通知您后续的面试流程。
                </span>
              }
            >
              <Icon
                type="question-circle"
                style={{
                  marginLeft: "6px",
                  color: "#9d9d9d",
                  fontSize: "18px",
                }}
              />
            </Tooltip>
          </div>
          <div>
            <Search
              placeholder="搜专场名称/专场城市"
              ref={this.searchBar}
              onSearch={(val, e) => {
                this.setState({ searchValue: val });
                const paramsObj = {
                  activity: val,
                  startTime: this.state.fieldStartTime,
                  endTime: this.state.fieldEndTime,
                  desc: this.state.isTimeSorter,
                };
                this.getActivity(paramsObj);
              }}
              style={{ width: 307 }}
            />
            {/* <RangePicker
              className={this.state.fieldStartTime ? "" : "rangePicker"}
              separator={this.state.fieldStartTime ? "-" : ""}
              style={{ width: "226px", marginLeft: "8px" }}
              placeholder={["请选择专场开始日期", null]}
              // allowClear={false}
              onChange={(value) => {
                const startTime = value[0]
                  ? moment(
                      moment(value[0]).format("YYYY-MM-DD 00:00:00")
                    ).valueOf()
                  : "";
                const endTime = value[1]
                  ? moment(
                      moment(value[1]).format("YYYY-MM-DD 23:59:59")
                    ).valueOf()
                  : "";
                this.setState({
                  fieldStartTime: startTime,
                  fieldEndTime: endTime,
                });
                const paramsObj = {
                  activity: this.state.searchValue,
                  startTime: startTime,
                  endTime: endTime,
                  desc: this.state.isTimeSorter,
                };
                this.getActivity(paramsObj);
              }}
              dropdownClassName={styles.customPicker}
            /> */}
          </div>
        </div>
        {/* {isSingUp === 1 && (
          <div className={styles.alertDom}>
            <img src={markIcon} />
            您已报名过专场招聘会，可点击页面右上角
            <span
              className={styles.myDelivery}
              onClick={() => {
                router.push({
                  pathname: "/myDeliver",
                  query: { type: "present", tabKey: 2 },
                });
              }}
            >
              【我的投递】
            </span>
            查看详情。
          </div>
        )} */}
        <div className={styles.table}>
          <Table
            style={{ width: "100%" }}
            columns={columns}
            dataSource={allActivityList}
            bordered={false}
            rowKey="id"
            pagination={false}
            rowClassName={(record)=>{
              const {activityStatus,includeOffInterview,enterTimes} = record
              return ![5].includes(activityStatus) ?includeOffInterview&&[1,2].includes(activityStatus) ? styles.activeTr:styles.noActiveTr:styles.endTr
            }}
            onChange={(val, record, sorter) => {
              if (sorter.columnKey === "enterTimes") {
                const paramsObj = {
                  activity: this.state.searchValue,
                  startTime: this.state.fieldStartTime,
                  endTime: this.state.fieldEndTime,
                };
                if (sorter.order === "descend") {
                  paramsObj.desc = true;
                  this.getActivity(paramsObj);
                  this.setState({ isTimeSorter: true });
                } else {
                  paramsObj.desc = false;
                  this.getActivity(paramsObj);
                  this.setState({ isTimeSorter: false });
                }
              }
            }}
            locale={{
              emptyText: (
                <div style={{ textAlign: "center" }}>
                  <p>暂无数据</p>
                </div>
              ),
            }}
            // rowClassName={(record) => {
            //   if (record.activityStatus === 3) {
            //     return "fontGoryrRow";
            //   }
            //   return "";
            // }}
          />
        </div>
        <ErrorModal
          errorVisible={errorVisible}
          handleErrorOk={this.handleErrorOk}
          handleErrorCancel={this.handleErrorCancel}
          errorContent={errorContent}
          errorButton={errorButton}
        ></ErrorModal>
        <DetailsModal
          detailsModalVisible={detailsModalVisible}
          handledetailsOk={this.handledetailsOk}
          handledetailsCancel={this.handledetailsCancel}
          detailsContent={detailsContent}
          detailsData={activityDetailList}
        ></DetailsModal>
      </div>
     </>
    );
  }
}

export default Travel;
