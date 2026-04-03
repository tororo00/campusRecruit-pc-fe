import React, { Component } from "react";
import styles from "./index.less";
import {
  Row,
  Col,
  Modal,
  Button,
  Table,
  Alert,
  Tooltip,
  Icon,
  Input,
} from "antd";
import { activityDetail } from "~/apis/active.js";
import ActivityPositionDetail from "./ActivityPositionDetail"
import router from "umi/router";
import moment from "moment";
import DetailsDom from "./DetailsDom";
import { getRequirementInfoByReqId } from '~/apis';

class DetailsModal extends Component {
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
          render: (val) => {
            const value = val?.split("（");
            return (
              <>
                {val?.length && (
                  <div>
                    <div>{value[0]}</div>
                    <div style={{ color: "#9D9D9D" }}>
                      {value[1]?.split("）")[0]}
                    </div>
                  </div>
                )}
              </>
            );
          },
        },
        {
          title: "开放职位",
          key: "positionOpenList",
          dataIndex: "positionOpenList",
          width: 242,
          render: (val) => {
            const { modalDetailsData, visible } = this.state;
            return <div>{val.map(item => (
              <ActivityPositionDetail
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
      interpolatedCode: "", //内推码
      visible: {},
      modalDetailsData: {},
      tipHide: false,
    };
    this.formRefs = {}; // 保存所有表单实例的引用
  }

  // 提示处理
  previewHandler = (id) => {
    getRequirementInfoByReqId({ id })
      .then(res => {
        if (res?.body?.success) {
          this.setState({
            modalDetailsData: res?.body?.data || {},
            visible: { [id]: true },
            tipHide: true,
          });
        } else {
          Modal.info(res.body.message, 3);
        }
      });
  };
  onCancel = (id) => {
    this.setState({
      visible: { [id]: false },
      tipHide: false,
    });
  }

  render() {
    const {
      detailsModalVisible,
      handledetailsCancel,
      handledetailsOk,
      detailsContent,
      detailsData,
    } = this.props;
    const { columns } = this.state;

    /**
     * 是否展示温馨提示
     * 专场形式为宣讲、面试时，已报名的专场展示【温馨提示】
     * 专场形式仅为宣讲时展示【温馨提示】
     * form: 1 仅宣讲、2 面试、3 宣讲 面试
     */
    const showWarmPrompt = (detailsData?.signUp && detailsData?.form === 3) || (detailsData?.form === 1)
    // 展示专场说明
    const showDescription = detailsData?.description && !detailsData?.includeOffInterview

    return (
      <Modal
        wrapClassName={styles.containerWrap}
        maskClosable={false}
        visible={detailsModalVisible}
        destroyOnClose
        onCancel={() => {
          handledetailsCancel(),
            this.setState({
              expandedRowKeys: [],
              formValues: {},
              selectedRowKeys: [],
            });
        }}
        footer={
          detailsContent === "details" ? (
            <Button onClick={handledetailsCancel}>关闭</Button>
          ) : null
        }
      >
        {detailsContent === "details" ? (
          <div>
            <div className={styles.detailsTitle}>{detailsData?.name}</div>
            {detailsData?.includePreach && !detailsData?.includeOffInterview && (
              <div className={styles.alertDom}>
                <Alert
                  message={
                    <span className={styles.warningDelivery}>
                      本场招聘会仅开放宣讲，无需报名。您可前往
                      <span
                        style={{ color: "#1869f5", cursor: "pointer" }}
                        onClick={() => {
                          router.push({
                            pathname: "/jobs",
                          });
                        }}
                      >
                        【招聘职位】
                      </span>
                      投递意向项目和职位
                    </span>
                  }
                  type="warning"
                  showIcon
                />
              </div>
            )}
            {
              !!detailsData?.includeOffInterview&& <div className={styles.detailsRouteContainer}>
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
                    <Col>
                      <p className={styles.title}>专场说明</p>
                      <span className={styles.container}>
                        {detailsData?.description}
                      </span>
                    </Col>
                  </Row>
                </div>
              }
            </div>
            }

            {detailsData?.includePreach && (
              <div className={styles.detailsRouteContainer}>
                <div className={styles.detailsContainerTitle}>宣讲会信息</div>
                <Row>
                  <Col span={12}>
                    <p className={styles.title}>宣讲会时间</p>
                    <span className={styles.container}>
                      {moment(detailsData?.preachStartTime).format(
                        "YYYY.MM.DD HH:mm"
                      )}{" "}
                      -{" "}
                      {moment(detailsData?.preachEndTime).format(
                        "YYYY.MM.DD HH:mm"
                      )}
                    </span>
                  </Col>
                  <Col span={12}>
                    <p className={styles.title}>宣讲会地址</p>
                    <span className={styles.container}>
                      {detailsData?.preachAddress}
                    </span>
                  </Col>
                </Row>
                {(showDescription || showWarmPrompt) &&
                  <div className={styles.noPaddingTop}>
                    <Row>
                      {showWarmPrompt &&
                        <Col span={24}>
                          <p className={styles.title}>【温馨提示】</p>
                          <span className={styles.container}>
                            宣讲无需报名，同学可直接参加，期待你的到来~
                          </span>
                        </Col>
                      }
                      {showDescription &&
                        <Col span={12} style={showWarmPrompt ? {marginTop: '16px'} : {}}>
                          <p className={styles.title}>专场说明</p>
                          <span className={styles.container}>
                            {detailsData?.description}
                          </span>
                        </Col>
                      }
                    </Row>
                  </div>
                }
              </div>
            )}
            {detailsData?.includeOffInterview && (
              <div>
                <div className={styles.detailsContainerTitle}>面试安排</div>
                <div className={styles.applyTime}>
                  <span>报名时间</span>
                  <span>
                    {moment(detailsData?.enterStartTime).format(
                      "YYYY.MM.DD HH:mm"
                    )}{" "}
                    -{" "}
                    {moment(detailsData?.enterEndTime).format(
                      "YYYY.MM.DD HH:mm"
                    )}
                  </span>
                </div>
                <Table
                  columns={columns}
                  dataSource={detailsData?.planList}
                  bordered={false}
                  rowKey="id"
                  pagination={false}
                  locale={{
                    emptyText: (
                      <div style={{ textAlign: "center" }}>
                        <p>暂无数据</p>
                      </div>
                    ),
                  }}
                ></Table>
              </div>
            )}
          </div>
        ) : (
          <DetailsDom
            detailsData={detailsData}
            handledetailsCancel={handledetailsCancel}
            modalVisible={detailsModalVisible}
            handledetailsOk={handledetailsOk}
          ></DetailsDom>
        )}
      </Modal>
    );
  }
}

export default DetailsModal;
