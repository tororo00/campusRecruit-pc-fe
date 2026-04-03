import React, { Component } from "react";
import styles from "./index.less";
import router from "umi/router";
import moment from "moment";
import {
  Row,
  Col,
  Input,
  Button,
  Table,
  Tooltip,
  Icon,
  message,
  Alert,
  Modal
} from "antd";
import DynamicForm from "./DetailsForm";
import { activityPosition, activityDelivery } from "~/apis/active.js";
import { cloneDeep, isEqual } from "lodash";
import ActivityPositionDetail from "./ActivityPositionDetail"
import { buriedPointLog } from "~/utils";
import { INTERNSHIP_PLANS } from "~/constrants";
import { FetchGetHighestGraduationTime, GetPositionList, getRequirementInfoByReqId } from '~/apis';
import {connect} from 'dva'

const hopeCityCodeMap = {
  0: "hopeCityCode",
  1: "secondHopeCityCode",
  2: "thirdHopeCityCode",
};

const hopeCityMap = {
  0: "hopeCity",
  1: "secondHopeCity",
  2: "thirdHopeCity",
};

const UNLIMIT = 'UNLIMIT'

const mapProps = ({ g: { defaultCode } }) => {
  return {
    defaultCode
  };
};

const mapActions = null;
@connect(
  mapProps,
  mapActions
)
class DetailsDom extends Component {
  constructor(props) {
    super(props);
    this.inputRef = "";
    this.state = {
      expandedRowKeys: [], //多选框
      formValues: {}, //表单数据
      selectedRowKeys: [], // 添加状态以跟踪选择的行
      columns: [
        {
          title: "校招项目",
          key: "planName",
          dataIndex: "planName",
          width: 130,
        },
        {
          title: "报名要求",
          key: "signUpRequirements",
          dataIndex: "signUpRequirements",
          width: 356,
          render: (val, record) => {
            const value = val?.split("（");
            return (
              <div style={{ width: "100%", height: "100%" }}>
                {val && value?.length && (
                  <div>
                    <div>{value[0]}</div>
                    <div style={{ color: "#9D9D9D" }}>
                      {value[1]?.split("）")[0]}
                    </div>
                  </div>
                )}
              </div>
            );
          },
        },
        // {
        //   title: "开放职位",
        //   key: "positionNameOpenList",
        //   dataIndex: "positionNameOpenList",
        //   width: 242,
        //   render: (val) => {
        //     return <div>{val?.join("、")}</div>;
        //   },
        // },
        {
          title: "开放职位",
          key: "positionOpenList",
          dataIndex: "positionOpenList",
          width: 242,
          render: (val) => {
            const { modalDetailsData, visible } = this.state;
            return <div>
              {val.map(item =>
              (<ActivityPositionDetail
                detail={modalDetailsData}
                visible={visible}
                id={item.value}
                positionName={item.label}
                onChange={() => this.previewHandler(item.value)}
                onCancel={() => this.onCancel(item.value)} />))}
            </div>;
          },
        },
      ],
      interpolatedCode: this.props.defaultCode || "", //内推码
      positionList: [], //计划对应的职位数据
      disabledSubmit: true, //提交按钮禁用
      detailsData: cloneDeep(this.props.detailsData),
      prevPropsDetailsData: cloneDeep(this.props.detailsData),
      tipHide: false,
      visible: {},
      modalDetailsData: {},
      restrictInternshipDatePickerVisible: false, // 限制可实习起止时间打开面板
      highestGraduationTime: '', // 最高毕业时间
    };
    this.formRefs = {}; // 保存所有表单实例的引用
    this.modalScrollContainerRef = React.createRef();
  }

  // 提示处理
  previewHandler = (id) => {
    getRequirementInfoByReqId({ id })
      .then(res => {
        if (res?.body?.success) {
          this.setState({
            modalDetailsData: res?.body?.data || {},
            visible: {[id]:true},
            tipHide: true,
          });
        } else {
          Modal.info(res.body.message, 3);
        }
      });
  };

  onCancel = (id) => {
    this.setState({
      visible: {[id]:false},
      tipHide: false,
    });
  }

  componentDidMount() {
    this.handResetFields();
    this.fetchActivityPosition(cloneDeep(this.props.detailsData));

		this.getHighestGraduationTime();
  }

  // 职位数据
  componentDidUpdate(prevProps, prevState) {
    const detailsData = cloneDeep(this.props.detailsData);
    if (!isEqual(detailsData, this.state.prevPropsDetailsData)) {
      // 用于缓存上一次的detailsData，否则有一些字段的变更判断有问题
      this.setState({
        prevPropsDetailsData: cloneDeep(this.props.detailsData),
      });


      this.fetchActivityPosition(detailsData);
    }
    // 如果没有选择计划，提交按钮禁用
    if (!isEqual(this.state.selectedRowKeys, prevState.selectedRowKeys)) {
      if (this.state.selectedRowKeys.length === 0) {
        this.setState({ disabledSubmit: true });
      } else {
        this.setState({ disabledSubmit: false });
      }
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
      const items = res?.items || [];
      const positionList = items.map((item) => {
        return {
          id: item.reqId,
          name: item.positionName,
          reqTagList: item.reqTagList,
        };
      });
      return positionList
    };
  getHighestGraduationTime = async () => {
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

  fetchActivityPosition(detailsData) {
    // 如果没有计划id，不请求职位数据
    if (!detailsData?.activityPlanIdList) {
      return;
    }
    activityPosition({
      pageSize: 100,
      pageIndex: 0,
      parameter: {
        planIdList: detailsData?.activityPlanIdList,
      },
    }).then((res) => {
      if (res?.items.length) {
        detailsData?.planList?.forEach((ite) => {
          ite.fullPosition = []; //调剂职位（全量的）
          ite.cityData = [];
          ite.businessData = [];
          res?.items?.forEach((position) => {
            if (ite.planId === position.planId) {
              ite.fullPosition.push({
                label: position.positionName,
                value: position.reqId,
                reqTagList: position?.reqTagList || []
              });

              position.requirementVoList.forEach((t) => {
                ite.cityData.push({
                  label: t.workCity,
                  value: t.workCityCode,
                  reqId: position.reqId,
                });

                ite.businessData.push({
                  label: t.positionBg,
                  value: t.positionBg,
                  reqId: position.reqId,
                  cityCode: t.workCityCode,
                });
              });
            }
          });
        });
      }
      this.setState({
        detailsData,
      });
    });
  }

  //   内推码
  handleChange = (e) => {
    const { value } = e.target;
    this.setState({
      interpolatedCode: value,
    });
  };

  handleExpand = (expanded, record) => {
    if (!expanded) {
      this.scrollToView();
    }
    this.setState((prev) => ({
      expandedRowKeys: expanded
        ? prev.expandedRowKeys.filter((v) => v !== record.planId)
        : [...prev.expandedRowKeys].concat(record.planId),
    }));
  };

  onSelectChange = (selectedRowKeys, selectedRows) => {
    // 获取所有选中的行 key
    const expandedRowKeys = selectedRows.map((row) => row.planId);

    // 设置选中的行和展开的行
    this.setState({
      selectedRowKeys,
      expandedRowKeys,
    });
  };

  // 根据选中行获取职位列表
  handleSelect = async (record) => {
    const res = await this.getPositionList(record.planId)
    record.positionList = res || []
  }

  scrollToView = () => {
    const modalScroll = this.modalScrollContainerRef.current;
    const scrollHeight = modalScroll.scrollHeight;
    this.modalScrollContainerRef.current.scrollTo(0, scrollHeight);
  };

  // 提交按钮
  handleSubmit = () => {
    const { selectedRowKeys, detailsData } = this.state;
    const allValues = [];
    let formErr;
    selectedRowKeys.forEach((key) => {
      const form = this.formRefs[key];
      form?.validateFieldsAndScroll(
        { scroll: { alignWithTop: true } },
        (err, values) => {
          if (!err) {
            const rowData =
              detailsData?.planList?.find((row) => row.planId === key) || {};
            allValues.push({
              ...rowData,
              ...values,
              activityId: detailsData?.activityId,
            });
            // 在此可以对所有表单值进行提交
            // console.log("All form values:", allValues);
          } else {
            formErr = err;
            // 按钮禁用
            this.setState({
              disabledSubmit: true,
            });
          }
        }
      );
    });
    if (!formErr) {
      this.changeSubmitData(allValues);
    }
  };

  // 处理提交数据
  changeSubmitData = (data) => {
    const { deliverySource } = this.props;
    const transformedData = data.map((item) => {
      const cityInfo = item.hopeCityCode?.map((code, index) => {
        const city = item.cityData.find((city) => city.value === code);
        return city ? { id: code, name: city.label, index } : null;
      });
      const additionalFields = {};
      cityInfo.forEach((city, index) => {
        if (city) {
          additionalFields[hopeCityCodeMap[index]] = city.id;
          additionalFields[hopeCityMap[index]] = city.name;
        } else {
          additionalFields[hopeCityCodeMap[0]] = "不限";
          additionalFields[hopeCityMap[0]] = "不限";
        }
      });
      // 处理实习起止时间
      const internshipStartDate = item.internshipDate?.[0] && moment(item.internshipDate[0]).format("YYYY-MM-DD");
      const internshipEndDate = item.internshipDate?.[1] && moment(item.internshipDate[1]).format("YYYY-MM-DD");
      const res = {
        activityId: item.activityId,
        planId: item.planId,
        firstReqId: item.firstReqId,
        secondReqId: item.secondReqId,
        introductionCode: this.state.interpolatedCode,
        // internshipBeginDate: item.internshipBeginDate,
        // internshipDays: item.internshipDays,
        internshipStartDate,
        internshipEndDate,
        workWeeklyDays: item.workWeeklyDays,
        ...additionalFields,
        intentionalBusiness: item.intentionalBusiness.join(","),
        deliverySource: deliverySource ? deliverySource : "ACTIVITY_CAMPUS",
      };
      if(item.firstChoiceTagCodeList){
        res.firstChoiceTagCodeList = item.firstChoiceTagCodeList
      }
      if(item.secondChoiceTagCodeList){
        res.secondChoiceTagCodeList = item.secondChoiceTagCodeList
      }
      return res
    });
    this.activityDeliveryData(transformedData);
  };

  // 提交数据
  activityDeliveryData = (allValues) => {
    const { deliverySource } = this.props;
    this.setState({
      disabledSubmit: true,
    });
    // 提交接口every
    activityDelivery(allValues).then((res) => {
      if (res.success) {
        message.success("报名成功");

        // 投递时埋点
        buriedPointLog( 'wutong', `zc_delivery`, `{"submitParams":${JSON.stringify( allValues )}}` );

        if (deliverySource) {
          window.location.href = `${location.origin}/#/news?key=2`;
        } else {
          this.props?.handledetailsOk();
        }
        this.setState({
          disabledSubmit: false,
        });
      } else {
        message.error(res?.msg);
        this.setState({
          disabledSubmit: false,
        });
      }
    });
  };

  handleFormChange = (changedFields) => {
    this.setState({
      disabledSubmit: false,
    });
  };

  // 关闭相关页面清空from
  handResetFields = () => {
    const { expandedRowKeys } = this.state;
    expandedRowKeys.forEach((key) => {
      const from = this.formRefs[key];
      if (from) {
        from.resetFields();
      }
    });
    this.setState({
      expandedRowKeys: [],
      formValues: {},
      selectedRowKeys: [],
      interpolatedCode: this.props.defaultCode || "",
      // disabledSubmit: false,
    });
  };

  render() {
    const { handledetailsCancel, search, deliverySource } = this.props;
    const {
      selectedRowKeys,
      expandedRowKeys,
      columns,
      disabledSubmit,
      detailsData,
      interpolatedCode
    } = this.state;

    const rowSelection = {
      selectedRowKeys,
      onChange: this.onSelectChange,
      onSelect: this.handleSelect,
      getCheckboxProps: (record) => ({
        disabled: !record.passObj?.pass,
      }),
    };
    return (
      <div className={styles.detailsContent}>
        <div className={styles.detailsTitle}>{detailsData?.name}</div>
        <div className={styles.alertDom}>
          <Alert
            message={
              <span className={styles.warningDelivery}>
                请谨慎选择专场招聘会中的面试职位，报名后无法修改哦~
              </span>
            }
            type="warning"
            showIcon
          />
        </div>
        <div
          className={!deliverySource ? styles.detailsBody : ""}
          ref={this.modalScrollContainerRef}
        >
          <div className={styles.detailsRouteContainer}>
            <div className={styles.detailsContainerTitle}>专场介绍</div>
            <Row>
              <Col span={12} style={{ marginBottom: "16px" }}>
                <p className={styles.title}>专场时间</p>
                {detailsData?.startTime && (
                  <span className={styles.container}>
                    {moment(detailsData?.startTime).format("YYYY.MM.DD")}-
                    {moment(detailsData?.endTime).format("YYYY.MM.DD")}
                  </span>
                )}
              </Col>
              <Col span={12} style={{ marginBottom: "16px" }}>
                <p className={styles.title}>专场形式</p>
                <span className={styles.container}>
                  {detailsData?.includePreach &&
                    detailsData?.includeOffInterview &&
                    "宣讲、面试"}
                  {detailsData?.includePreach &&
                    !detailsData?.includeOffInterview &&
                    "宣讲"}
                  {detailsData?.includeOffInterview &&
                    !detailsData?.includePreach &&
                    "面试"}
                </span>
              </Col>
              <Col span={12}>
                <p className={styles.title}>专场城市</p>
                <span className={styles.container}>{detailsData?.city}</span>
              </Col>
              {detailsData?.city !== "线上" && (
                <Col span={12}>
                  <p className={styles.title}>专场详细地址</p>
                  <span className={styles.container}>
                    {detailsData?.address}
                  </span>
                </Col>
              )}
            </Row>
            {detailsData?.description &&
              <div className={styles.noPaddingTop}>
                <Row>
                  <Col >
                    <p className={styles.title}>专场说明</p>
                    <span className={styles.container}>
                      {detailsData?.description}
                    </span>
                  </Col>
                </Row>
              </div>
            }
          </div>
          {detailsData?.includePreach && (
            <div className={styles.detailsRouteContainer}>
              <div className={styles.detailsContainerTitle}>宣讲会信息</div>
              <Row>
                <Col span={12}>
                  <p className={styles.title}>宣讲会时间</p>
                  {detailsData?.preachStartTime && (
                    <span className={styles.container}>
                      {moment(detailsData?.preachStartTime).format(
                        "YYYY.MM.DD HH:mm"
                      )}{" "}
                      -
                      {moment(detailsData?.preachEndTime).format(
                        "YYYY.MM.DD HH:mm"
                      )}
                    </span>
                  )}
                </Col>
                <Col span={12}>
                  <p className={styles.title}>宣讲会地址</p>
                  <span className={styles.container}>
                    {detailsData?.preachAddress}
                  </span>
                </Col>
              </Row>
              {detailsData?.description && !detailsData?.includeOffInterview && (
                <div className={styles.noPaddingTop}>
                  <Row>
                    <Col>
                      <p className={styles.title}>专场说明</p>
                      <span className={styles.container}>
                        {detailsData?.description}
                      </span>
                    </Col>
                  </Row>
                </div>
              )}
            </div>
          )}

          <div>
            <div className={styles.detailsContainerTitle}>面试职位报名</div>
            <div className={styles.applyTime}>
              <span>报名时间</span>
              {detailsData?.enterStartTime && (
                <span>
                  {moment(detailsData?.enterStartTime).format(
                    "YYYY.MM.DD  HH:mm"
                  )}{" "}
                  -
                  {moment(detailsData?.enterEndTime).format(
                    "YYYY.MM.DD  HH:mm"
                  )}
                </span>
              )}
            </div>
          </div>
          <div className={styles.customTable}>
            <Table
              rowSelection={rowSelection} // 添加这个属性来使表格可选择
              columns={columns}
              dataSource={detailsData?.planList}
              expandedRowKeys={expandedRowKeys}
              onExpand={this.handleExpand}
              style={{ width: "100%" }}
              // scroll={{y: 500}}
              components={{
                body: {
                  row: (props) => {
                    const disabled = props.disabled;
                    const massge = props.msg;
                    return (
                      <Tooltip title={!this.state.tipHide && !disabled ? massge : null}>
                        <tr {...props} />
                      </Tooltip>
                    );
                  },
                },
              }}
              locale={{
                emptyText: (
                  <div style={{ textAlign: "center" }}>
                    <p>暂无数据</p>
                  </div>
                ),
              }}
              onRow={(record) => ({
                msg: record?.passObj?.passText,
                disabled: record?.passObj?.pass,
              })}
              rowClassName={(record) => {
                if (!record.passObj?.pass) {
                  return "goryrRow";
                }
                return "";
              }}
              expandedRowRender={(record) => {
                const reqTagList = record.reqTagList || []
                const secondReqTagList = record.secondReqTagList || []
                const showInternshipDelivery = record.showInternshipDelivery;
                return (
                  <div>
                    <DynamicForm
                      onChange={this.handleFormChange}
                      isExpanded={expandedRowKeys?.includes(record.planId)}
                      formItems={[
                        {
                          name: "firstReqId",
                          label: "职位名称",
                          rules: [{ required: true, message: "请选择职位" }],
                          type: "select",
                          options: record.positionOpenList,
                          placeholder: "请选择职位",
                          handSelectChange: async (value) => {
                            let isSwitch = false
                            record.firstReqId = value
                            if(record.secondReqId === value){
                                this.formRefs?.[record.planId]?.resetFields()
                                record.secondReqTagList = []
                                record.secondReqId = null
                            }
                            if(record.secondReqId !== value && record.secondReqId){
                              isSwitch = true
                            }
                            // 优先用 activityPosition 返回的 fullPosition（自带 reqTagList），避免 positionList 未加载导致找不到标签
                            const target = (record.fullPosition || record.positionList || []).find(
                              (item) => (item.id ?? item.value) === value
                            )
                            if(target && target.reqTagList){
                              const firstReqTagList = target.reqTagList || []
                              const reqTagListNew = firstReqTagList.map(item => {
                                return {
                                  label: item.tagName,
                                  value: item.tagCode,
                                  tip: item.tagDesc,
                                  disabled: !item.activated,
                                }
                              })
                              record.reqTagList = reqTagListNew
                            }else{
                              record.reqTagList = []
                            }
                            // 这里对 record 进行属性赋值不会触发组件重渲染；
                            // 强制触发一次 setState，确保“第一志愿意向标签”配置能及时展示出来。
                            this.setState((prev) => ({ detailsData: { ...prev.detailsData } }));
                            return {
                              isSwitch,
                              secondPositionList: record?.fullPosition?.filter(item => item.value !== value) || []
                            }
                          }
                        },
                        {
                          name: "hopeCityCode",
                          label: "期待工作地点",
                          rules: [
                            {
                              required: true,
                              message: "请选择一至三个工作城市",
                            },
                          ],
                          type: "maxCountSelect",
                          options: record.cityData,
                          placeholder: "请选择一至三个工作城市",
                          mode: "multiple",
                          maxCount: 3,
                          showArrow: true,
                        },
                        {
                          name: "intentionalBusiness",
                          label: (
                            <span>
                              意向业务方向
                              {/* <Tooltip
                                overlayStyle={{ fontSize: "12px" }}
                                placement="top"
                                title="您的简历会优先推荐给意向业务单元面试官，3个工作日后若未筛选通过将推荐给全部业务单元。"
                                getPopupContainer={(target) => {
                                  return (
                                    target?.parentElement?.parentElement
                                      ?.parentElement?.parentElement ||
                                    document.body
                                  );
                                }}
                              >
                                <Icon
                                  type="question-circle"
                                  style={{
                                    marginLeft: "4px",
                                    color: "#9D9D9D",
                                    width: "16px",
                                  }}
                                />
                              </Tooltip> */}
                            </span>
                          ),
                          rules: [
                            { required: true, message: "请选择业务方向" },
                          ],
                          type: "businessSelect",
                          options: record?.businessData,
                          placeholder: "请选择业务方向",
                          mode: "multiple",
                        },
                        reqTagList && 
                        reqTagList.length > 0 && 
                        {
                          name: "firstChoiceTagCodeList",
                          label: record.isEnableAdjust ? "第一志愿意向标签" : "职位意向标签",
                          type: "positionTagSelect",
                          mode: "multiple",
                          placeholder: "请选择职位意向标签",
                          maxTagCount: 3,
                          maxTagTextLength: 10,
                          maxTagPlaceholder: (
                            <Tooltip title={reqTagList
                                .filter((item) => (record.firstChoiceTagCodeList || []).includes(item.value))
                                .map((item) => `${item.label}${item.disabled ? "(已停用)" : ""}`)
                                .join(", ")}>
                                  <div>{`共${(record.firstChoiceTagCodeList || []).length}个`}</div>
                                </Tooltip>
                          ),
                          rules: [
                            {
                              required: true,
                              message: "请选择职位意向标签",
                            },
                          ],
                          length: (record.firstChoiceTagCodeList || []).length,
                          options: [{ label: "不限", value: UNLIMIT, activated: true }, ...reqTagList],
                          handSelectChange: (value) => {
                            const isAll = value.includes(UNLIMIT);
                            if (isAll) {
                              setTimeout(() => {
                                this.formRefs[record.planId].setFieldsValue({
                                  firstChoiceTagCodeList: [UNLIMIT]
                                })
                              })
                              const updatedArr = reqTagList.map(
                                (item) => {
                                  if (item.value !== UNLIMIT) {
                                    return { ...item, disabled: true };
                                  }
                                  return item;
                                },
                              );
                              record.reqTagList = updatedArr;
                            } else {
                              const updatedArr = reqTagList.map((item) => {
                                return { ...item, disabled: false };
                              });
                              record.reqTagList = updatedArr;
                            }
                            record.firstChoiceTagCodeList = value
                            this.setState((prev) => ({ detailsData: { ...prev.detailsData } }));
                          }
                        },
                        record?.categoryCode !== "TET" && {
                          name: "isSwitch",
                          label: record.isEnableAdjust ? "选择第二志愿职位" : "是否接受职位调剂",
                          type: "switch",
                          initialValue: false,
                          // rules: [
                          //   { required: true, message: "请选择最快到岗时间" },
                          // ],
                          options: [...(record?.fullPosition || [])],
                          handleSelectChange: (reqId) => {
                            record.secondReqId = reqId
                            const target = record.fullPosition.find((item) => item.value === reqId)
                            if(target && target.reqTagList){
                              const secondReqTagList = target.reqTagList.filter(item => item.activated)
                              const secondReqTagListNew = secondReqTagList.map(item => {
                                return {
                                   label: item.tagName,
                                   value: item.tagCode,
                                   tip: item.tagDesc,
                                   disabled: !item.activated
                                }
                              })
                              record.secondReqTagList = secondReqTagListNew
                            }else{
                              record.secondReqTagList = []
                            }
                          },
                          handleSwitchChange: (checked) => {
                            record.secondReqTagList = []
                            record.isEnableAdjust = checked
                            this.setState((prev) => ({ detailsData: { ...prev.detailsData } }));  
                          }
                        },
                        secondReqTagList && 
                        secondReqTagList.length > 0 &&  
                        {
                          name: "secondChoiceTagCodeList",
                          label: "第二志愿意向标签",
                          type: "positionTagSelect",
                          mode: "multiple",
                          placeholder: "请选择职位意向标签",
                          maxTagCount: 3,
                          maxTagTextLength: 10,
                          maxTagPlaceholder: (
                            <Tooltip title={
                              secondReqTagList
                                .filter((item) => (record.secondChoiceTagCodeList || []).includes(item.value))
                                .map((item) => `${item.label}${item.disabled ? "(已停用)" : ""}`)
                                .join(", ")
                            }>
                              <div
                                
                              >
                                {`共${(record.secondChoiceTagCodeList || []).length}个`}
                              </div>
                            </Tooltip>
                          ),
                          rules: [
                            {
                              required: true,
                              message: "请选择职位意向标签",
                            },
                          ],
                          options: [{ label: "不限", value: UNLIMIT }, ...secondReqTagList],
                          length: (record.secondChoiceTagCodeList || []).length,
                          handSelectChange: (value) => {
                            const isAll = value.includes(UNLIMIT);
                            if (isAll) {
                              setTimeout(() => {
                                this.formRefs[record.planId].setFieldsValue({
                                  secondChoiceTagCodeList: [UNLIMIT]
                                })
                              })
                              const updatedArr = secondReqTagList.map(
                                (item) => {
                                  if (item.value !== UNLIMIT) {
                                    return { ...item, disabled: true };
                                  }
                                  return item;
                                },
                              );
                              record.secondReqTagList = updatedArr;
                            } else {
                              const updatedArr = secondReqTagList.map((item) => {
                                return { ...item, disabled: false };
                              });
                              record.secondReqTagList = updatedArr;
                            }
                            record.secondChoiceTagCodeList = value
                            this.setState((prev) => ({ detailsData: { ...prev.detailsData } }));
                          }
                        },
                        showInternshipDelivery && {
                          name: "internshipDate",
                          label: "可实习起止时间",
                          type: "internshipDate",
                          params: {
                            restrictInternshipDatePickerVisible: this.state.restrictInternshipDatePickerVisible,
                            highestGraduationTime: this.state.highestGraduationTime,
                          },
                          placeholder: "请选择可实习起止时间",
                          rules: [
                            { required: true, message: "请选择可实习起止时间" },
                          ],
                        },
                        showInternshipDelivery && {
                          name: "workWeeklyDays",
                          label: "每周出勤天数（工作日）",
                          type: "select",
                          options: record?.attendDaysList,
                          placeholder: "请选择每周出勤天数",
                          rules: [
                            { required: true, message: "请选择每周出勤天数" },
                          ],
                        },
                      ]}
                      ref={(form) => {
                        this.formRefs[record.planId] = form;
                      }} // 动态引用对应的表单实例
                    />
                  </div>
                );
              }}
              expandIcon={() => null}
              expandIconAsCell={false}
              rowKey="planId"
              pagination={false}
            />
          </div>
        </div>
        <div className={styles.modalFooter}>
          <div>
            内推码
            <Input
              disabled={detailsData?.planList?.every((plan) => !plan?.passObj?.pass)}
              placeholder="请输入内推码"
              defaultValue={interpolatedCode}
              maxLength={5}
              onChange={this.handleChange}
            />
          </div>
          <div style={{ display: "flex" }}>
            <Button
              onClick={() => {
                if (deliverySource) {
                  window.location.href = `${location.origin}/#/news?key=2`;
                } else {
                  handledetailsCancel("cancel");
                }
                this.handResetFields();
              }}
              style={{ color: "#1b1b1b", marginRight: "16px" }}
            >
              取消
            </Button>
            <Button
              type="primary"
              disabled={disabledSubmit}
              onClick={() => {
                this.handleSubmit();
              }}
            >
              {/* {disabledSubmit ? (
                <div className={styles.disabledContent}>
                  <p style={{ marginBottom: "2px" }}>暂不可提交</p>
                  <p>请填写必填项目</p>
                </div>
              ) : ( */}
              提交
              {/* )} */}
            </Button>
          </div>
        </div>
      </div>
    );
  }
}

export default DetailsDom;
