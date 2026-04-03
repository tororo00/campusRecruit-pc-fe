import React, { Component } from "react";
import styles from "./deliverInterviewProgress.less";
import { Icon } from "antd";

export default class DeliverProgress extends Component {
  render() {
    const {
      activityInterviewChildNodeVo = {},
      isIntentionSelect,
      handleIntentionSelect,
      statusDesc,
      isOpen,
      changeOpen,
    } = this.props;
    const { nodeList, status } = activityInterviewChildNodeVo;

    if (!nodeList || !nodeList.length) {
      return null;
    }

    return (
      <div className={styles.interviewRoot}>
        <div className={styles.collect} onClick={changeOpen}>
          <Icon type={isOpen ? "down" : "up"} style={{ color: "#ea1d1d" }} />
        </div>
        <div className={styles.nodesCtn}>
          {isOpen &&
            nodeList.map((item, index) => {
              const isLast = index === nodeList.length - 1;
              const statusName = isLast ? status : "完成";
              const isFinished = statusName === "完成";
              return (
                <React.Fragment key={index}>
                  {index ? <div className={styles.line}></div> : null}
                  <div className={styles.nodeRoot}>
                    <div className={styles.nodeTitle}>{item.name}</div>
                    <div
                      className={
                        isFinished ? styles.nodeStatus : styles.ongongNodeStatus
                      }
                    >
                      {statusName}
                    </div>
                    {isIntentionSelect && isLast && (
                      <div
                        className={styles.intervewDateSelect}
                        onClick={handleIntentionSelect}
                      >
                        选择意向面试时间
                      </div>
                    )}
                  </div>
                </React.Fragment>
              );
            })}
        </div>
        {statusDesc && (
          <div className={styles.statusDescRoot}>{statusDesc}</div>
        )}
      </div>
    );
  }
}
