import React, { Component } from "react";
import styles from "./index.less";
import { getSubjectDirectCardList } from "~/apis/index.js";
import { Row, Col, Empty, message, Typography, Tooltip, Icon } from "antd";
import moment from "moment";
const { Text } = Typography;

const statusMap = {
  VOIDED: 0, // 已作废
  UNUSE: 1, // 待使用
  HASUSED: 2, // 已使用
  UNSEND: 3, // 待发放
  UNCHECK: 4, // 待审批
  CHECKING: 5, // 审批中
  CHECKREJECT: 6, // 审批驳回
  CHECKREVOKE: 7, // 审批撤回
  EXPIRED: 8, // 已过期
};
class MyThroughCard extends Component {
  constructor(props) {
    super(props);
    this.state = {
      equityList: [],
    };
  }

  componentDidMount() {
    getSubjectDirectCardList().then((res) => {
      if (res?.success) {
        this.setState({ equityList: res?.body?.data || [] });
      } else {
        message.error(res.body.msg, 3);
      }
    });
  }

  render() {
    const { equityList } = this.state;
    return (
      <>
        <div className={styles.containerWrap}>
          <div className={styles.title}>
            <span className={styles.text}>我的直通卡</span>
          </div>
          <div>
            {equityList.length > 0 &&
              equityList.map((item) => {
                return (
                  <div
                    className={`${styles.listBox} ${
                      item?.status === statusMap.HASUSED ? styles.hasUsed : ""
                    }${
                      item?.status === statusMap.EXPIRED ? styles.expired : ""
                    }`}
                  >
                    <Row gutter={[, 8]}>
                      <Col
                        span={24}
                        style={{
                          color: "#1b1b1b",
                          marginTop: "10px",
                          marginBottom: "10px",
                          fontSize: "18px",
                        }}
                      >
                        {item?.cardType?.name}
                      </Col>
                    </Row>
                    <Row gutter={[, 8]}>
                      <Col className={styles.label} span={7}>
                        获得时间
                      </Col>
                      <Col className={styles.value} span={17}>
                        {moment(item?.sendTime).format("YYYY年MM月DD日")}
                      </Col>
                    </Row>
                    <Row gutter={[, 8]}>
                      <Col className={styles.label} span={7}>
                        有效届别
                      </Col>
                      <Col className={styles.value} span={17}>
                        {item?.validStage}届
                        <Tooltip
                          title={`${item?.validStage - 1}/10/1 -
                         ${item?.validStage}/9/30`}
                        >
                          <Icon
                            type="question-circle"
                            style={{ marginLeft: "5px" }}
                          />
                        </Tooltip>
                      </Col>
                    </Row>
                    {item?.status === statusMap.HASUSED && (
                      <>
                        <div className={styles.postPosition}>
                          <Row gutter={[, 8]}>
                            <Col className={styles.label} span={7}>
                              投递职位
                            </Col>
                            <Col className={styles.value} span={17}>
                              <Tooltip title={item?.postPosition}>
                                <Text style={{ maxWidth: 170, color:"#1b1b1b" }} ellipsis={true}>
                                  {item?.postPosition}
                                </Text>
                              </Tooltip>
                            </Col>
                          </Row>
                        </div>
                        <Row gutter={[, 8]}>
                          <Col className={styles.label} span={7}>
                            使用日期
                          </Col>
                          <Col className={styles.value} span={17}>
                            {moment(item?.usedTime).format("YYYY年MM月DD日")}
                          </Col>
                        </Row>
                      </>
                    )}
                  </div>
                );
              })}
            {equityList.length === 0 && (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
            )}
          </div>
        </div>
      </>
    );
  }
}
export default MyThroughCard;
