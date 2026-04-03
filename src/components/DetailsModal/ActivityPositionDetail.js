import React, { Component,  } from 'react';
import { Modal, Button } from 'antd';
import { redBeforeImg } from '~/assets'
import styles from "./ActivityPositionDetail.less";

class ActivityPositionDetail extends Component {
  constructor(props) {
    super(props);
  }

  resetText = (text) => {
    let tempText = text.replace(/\n/g, "<br/>")
    return tempText.indexOf('<br/>') == 0 ? tempText.slice(5) : tempText;
  }

  render() {
    const { id, positionName, detail,onChange,onCancel,visible } = this.props;
    if (!id) {
      return null;
    }

    const {
      positionNameOpen,
      jobDirection,
      workContent,
      qualification
    } = detail || {};

    return (
      <div onClick={e => e.stopPropagation()}>
        <div
          className={styles.positionDetail}
          onClick={onChange}
        >
          {positionName}
        </div>
        <Modal
          popup
          visible={visible[id]}
          id={`${id}_warnModal`}
          onCancel={() => onCancel(false)}
          wrapClassName={styles.warnModal}
          animationType="slide-up"
          footer={<Button onClick={()=>onCancel(false)}>关闭</Button>}
        >
          <div className={styles.positionTop}>
            <p>{positionNameOpen}</p>
            <p>{jobDirection}</p>
          </div>
          <div className={styles.content}>
            <div className={styles.contentTitle}><img src={redBeforeImg}/>工作内容</div>
            <div
              style={{marginBottom: '.15rem'}}
              dangerouslySetInnerHTML={{__html: workContent ? this.resetText(workContent) : null}}
            >
            </div>
            {
              qualification ? <>
                <div className={styles.contentTitle}><img src={redBeforeImg}/>任职资格</div>
                <div
                  dangerouslySetInnerHTML={{__html: qualification ? this.resetText(qualification) : null}}></div>
              </> : null
            }
          </div>
        </Modal>
      </div>
    );
  }
}

export default ActivityPositionDetail;