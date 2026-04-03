import React, { Component } from "react";
import styles from "./index.less";
import { Modal, Button } from "antd";
const errorImg =
  "https://img10.360buyimg.com/imagetools/jfs/t1/239688/8/13359/1824/66a31945Faae0892c/58a03e1594a4206c.png";
class ErrorModal extends Component {
  constructor(props) {
    super(props);
  }
  render() {
    const {errorContent,handleErrorOk,errorVisible,errorButton,handleErrorCancel} = this.props
    
    return (
        <Modal
          wrapClassName={styles.errorContainerWrap}
          visible={errorVisible}
          onCancel={handleErrorCancel}
          maskClosable={false}
          footer={<Button onClick={handleErrorOk}>{errorButton}</Button>}
        >
          <div className={styles.errorModal}>
            <img src={errorImg} />
            <div>
              <div className={styles.errorTitle}>申请失败</div>
              <div>{errorContent}</div>
            </div>
          </div>
        </Modal>
    );
  }
}

export default ErrorModal;
