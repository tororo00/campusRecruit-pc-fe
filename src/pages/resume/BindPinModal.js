import React, { Component } from 'react'
import { connect } from 'dva'
import { bindJdPin, loginOut } from '~/apis'
import {Modal, message} from 'antd'
import {Entry} from '~/global'
import styles from './bindPinModal.less'
import { set } from 'lodash'

const mapProps = ({g: {userName}}) => {
  return {
    userName,
  }
}
const mapActions = (dispatch) => {
  return {
    ifEntryValid: (payload) => dispatch({ type: "g/ifEntryValid", payload }),
  };
};

@connect(mapProps, mapActions)
export default class BindPinModal extends Component {
    handleCancel = () => {
        loginOut().finally(() => {
            Entry();
        });
    }

    handleOk = () => {
        bindJdPin({
          resumeId: window.location.hash.substr(window.location.hash.indexOf("resumeId") + 9),
          jdPin: this.props.userName
        }).then(res => {
            message.success('操作成功');
            window.location.reload(window.location.href = window.location.href.replace(/\?.*$/, ''))
        })
    }

    render() {
        return (
            <Modal
                title="简历绑定"
                visible={this.props.visible}
                onOk={this.handleOk}
                onCancel={this.handleCancel}
                cancelText="取消，更换账号"
                okText="确定绑定"
            >
                <div>
                    <p>当前登录京东账号为 <span className={styles.userName}>{this.props.userName}</span> ,请确认是否绑定该账号？</p>
                    <p>绑定成功后，请完善简历信息并保存，以免影响后续流程推进</p>
                </div>
            </Modal>
        )
    }
}
