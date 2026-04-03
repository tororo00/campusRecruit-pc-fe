import React, { Component } from "react";
import styles from "./deliverProgress.less";
import { progressCurrentImg, progressDoneImg, progressWaitImg } from "~/assets";
import moment from "moment";
import UploadFilesModal from "~/components/UploadModal/UploadFilesModal.jsx";
import IntentionModal from "~/components/IntentionModal/IntentionModal.jsx";
import DeliverInterviewProgress from "./DeliverInterviewProgress"

import { Icon, Tooltip } from "antd";

export default class DeliverProgress extends Component {
  state = {
    showMore: false,
    intentionSelect: false,
    showSubInterviewDetail: this.props.statusCode === "ACTIVITY_INTERVIEW"
  };

  setShowSubInterviewDetail(){
    this.setState({
      showSubInterviewDetail: !this.state.showSubInterviewDetail,
    });
  }

  componentDidMount() {
    const urlObj = this.getUrlParams(window.location.href);
    if (urlObj?.isUploadModal) {
      this.setState({
        showMore: true,
      });
    }
    if (urlObj?.deliveryRecordId) {
      this.setState({
        intentionSelect: urlObj?.deliveryRecordId,
      });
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
  switchImg = (index, currentIndex) => {
    if (index < currentIndex) {
      return progressDoneImg;
    } else if (index == currentIndex) {
      return progressCurrentImg;
    } else {
      return progressWaitImg;
    }
  };

  getMainStatus = (code) => {
    switch (code) {
      case "HIGH_SEAS_POOL":
        return "公海池";
      case "EXAM":
        return "笔试";
      case "STAGE_1":
        return "初试";
      case "STAGE_2":
        return "复试";
      case "STAGE_3":
        return "HR面试";
      case "OFFER":
        return "OFFER";
      case "ENTRY":
        return "入职";
      case "OUT":
        return "人才库";
      default:
        return "错误节点";
    }
  };

  handleCancel = () => {
    this.setState({
      showMore: !this.state.showMore,
    });
  };
  handleIntentionSelect = () => {
    this.setState({
      intentionSelect: this.props.deliveryRecordId,
    });
  };
  callbackIntentionSelect = () => {
    this.props.refresh();
    this.setState({
      intentionSelect: false,
    });
  };

  render() {
    let {
      nodeList,
      statusCode,
      planCategoryCode,
      isActivity,
      positionName,
      isIntentionSelect,
      activityInterviewChildNodeVo
    } = this.props;
    const {showSubInterviewDetail} = this.state
    nodeList.forEach(
      (item) => item.date && (item.time = moment(item.date).format("M-D H:mm"))
    );
    let currentIndex = nodeList.findIndex((item) => item.status === statusCode);
    let currentName = nodeList.find((item) => item.status === statusCode)?.name;

    if (currentIndex === -1) {
      currentIndex = 0;
    } else {
      nodeList[currentIndex].subStaus = this.props.status;
      nodeList[currentIndex].statusDesc = this.props.statusDesc;
    }
    const hasStatusDesc = !!nodeList[currentIndex].statusDesc
    const isActivityInterview = statusCode === "ACTIVITY_INTERVIEW"

    return (
      <div className={styles.progressBox} style={{ marginBottom: (isActivityInterview && (isIntentionSelect|| hasStatusDesc))? '18px':''}}>
        {nodeList.map((item, index) => {
          const isAssest = (index == 0 || item.name === '测评') && this.props?.assessmentUrl;
          const isSignUp =
            (item.name === "面试" || index == 0) && this.props.hasSignCode;
          
          return (
            <React.Fragment key={index}>
              {index ? (
                <div
                  className={[
                    hasStatusDesc
                      ? styles.line
                      : styles.noDescLine,
                    index <= currentIndex ? styles.red : "",
                  ].join(" ")}
                ></div>
              ) : null}
              {(index || index == 0) && index == currentIndex ? (
                <div
                  className={
                    hasStatusDesc
                      ? styles.item
                      : styles.noDescItem
                  }
                >
                  <img src={this.switchImg(index, currentIndex)} />
                  <span className={styles.title}>
                    {item.name === "筛选未通过" ||
                    item.status == "HIGH_SEAS_POOL"
                      ? "投递"
                      : item.name}
                  </span>

                  {isIntentionSelect ? (
                    !isActivityInterview ? <div className={styles.intentionTimeWrap}>
                      <div className={styles.statusWrap}>{item.subStaus}</div>
                      <span
                        style={{ color: "#1e80ff", cursor: "pointer" }}
                        onClick={this.handleIntentionSelect}
                      >
                        选择意向面试时间
                      </span>
                      <span></span>
                    </div> : <DeliverInterviewProgress activityInterviewChildNodeVo={activityInterviewChildNodeVo} isOpen={showSubInterviewDetail} changeOpen={this.setShowSubInterviewDetail.bind(this)} isIntentionSelect={isIntentionSelect} handleIntentionSelect={this.handleIntentionSelect}/>
                  ) : (
                    <>
                      {/*TODO offer 节点下补充面试材料*/}
                      { isActivityInterview ? (
                          <DeliverInterviewProgress activityInterviewChildNodeVo={activityInterviewChildNodeVo} isOpen={showSubInterviewDetail} changeOpen={this.setShowSubInterviewDetail.bind(this)} isIntentionSelect={isIntentionSelect} statusDesc={item.statusDesc}/>
                        ) : item.subStaus ? (
                        ["终面材料填写", "面试材料填写"].includes(
                          item.subStaus
                        ) ? (
                          <span className={styles.time}>
                            <span>待补充</span>
                            <span
                              style={{ color: "#1e80ff", cursor: "pointer" }}
                              onClick={() => {
                                this.handleCancel();
                              }}
                            >
                              面试材料
                            </span>
                            <span>信息</span>
                          </span>
                        ) : ( 
                          <span className={styles.time}>{item.subStaus}</span>
                        )
                      ) : null}
                      {isAssest ? (
                        <span className={styles.subStaus}>
                          <a href={this.props.assessmentUrl}>测评入口</a>
                        </span>
                      ) : null}
                      {(item.statusDesc && !isActivityInterview && !showSubInterviewDetail) ? (
                        <span
                          className={styles.desc}
                          style={{ bottom: isAssest ? "-62px" : "0px" }}
                        >
                          {/* <span className={styles.triangle}></span> */}
                          <span
                            className={
                              index == 0
                                ? styles.rectangle
                                : styles.rectangleContext
                            }
                          >
                            {item.statusDesc}
                          </span>
                        </span>
                      ) : null}
                      {isSignUp && (
                        <span
                          className={styles.desc}
                          style={{ bottom: "-40px" }}
                        >
                          {/* <span className={styles.triangle}></span> */}
                          <span className={styles.rectangleContext}>
                            您可在“京东招聘”公众号右上角【我的投递】中查看签到详情
                          </span>
                        </span>
                      )}
                    </>
                  )}
                </div>
              ) : (
                <div
                  className={
                    hasStatusDesc
                      ? styles.item
                      : styles.noDescItem
                  }
                >
                  <img src={this.switchImg(index, currentIndex)} />
                  <span className={styles.title}>
                    {item.name === "筛选未通过" ||
                    item.status == "HIGH_SEAS_POOL"
                      ? "投递"
                      : item.name}
                    {item.tipInfo && (
                      <Tooltip
                        title={item.tipInfo}
                      >
                        <Icon
                          type="info"
                          style={{
                            background: "grey",
                            color: "white",
                            borderRadius: "50%",
                            fontSize: "14px",
                            marginLeft: "2px",
                          }}
                        />
                      </Tooltip>
                    )}
                  </span>
                  {item.status === "ACTIVITY_INTERVIEW" ? <DeliverInterviewProgress activityInterviewChildNodeVo={activityInterviewChildNodeVo} isOpen={showSubInterviewDetail} changeOpen={this.setShowSubInterviewDetail.bind(this)}/>:( <span className={styles.time}>{item.subStaus}</span>) }
                </div>
              )}
            </React.Fragment>
          );
        })}
        {this.state.showMore && this.props.isUploadModal && (
          <UploadFilesModal
            deliveryRecordId={this.props.deliveryRecordId}
            visible={this.state.showMore}
            onOk={this.handleCancel}
            onCancel={this.handleCancel}
          />
        )}
        {this.state.intentionSelect == this.props.deliveryRecordId &&
          this.props.isIntentionSelect && (
            <IntentionModal
              interviewAppointmentVo={this.props.interviewAppointmentVo}
              deliveryRecordId={this.props.deliveryRecordId}
              visible={this.state.intentionSelect}
              onOk={this.callbackIntentionSelect}
              currentName={currentName}
              planName={this.props.planName}
              planCategoryCode={planCategoryCode}
              onCancel={this.callbackIntentionSelect}
              isActivity={isActivity}
              positionName={positionName}
            />
          )}
      </div>
    );
  }
}
