import { Component } from "react";
import styles from "./index.less";
import { updateApplicationStatus } from "~/apis";
import { Modal, Button, Select, Popconfirm } from "antd";
import { message } from "antd";

const options = [
  {value: 'ACTIVE_APPLY', label: '积极应聘本项目'},
  {value: 'NOT_CONSIDER', label: '暂不考虑本项目机会'},
]

class ApplicationStatusModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      // 选择的应聘状态
      applicationStatus: undefined,
    };
  }

  componentDidMount () {
    const {info} = this.props
    if (info.applyStatus) {
      this.setState({
        applicationStatus: info.applyStatus
      })
    }
  }

  render() {
    const { visible, info, onClose, onOk } = this.props;

    return (
      <Modal
        className={styles.applicationStatusModal}
        title="修改应聘状态"
        centered
        destroyOnClose
        visible={visible}
        onCancel={() => {
          this.setState({
            applicationStatus: undefined,
          });
          onClose();
        }}
        footer={[
          <Button
            onClick={() => {
              this.setState({
                applicationStatus: undefined,
              });
              onClose();
            }}
          >
            取消
          </Button>,
          <Button type="primary" onClick={() => {
             const { applicationStatus } = this.state;
              if (applicationStatus) {
                updateApplicationStatus({
                  deliveryId: info.id,
                  deliveryApplyStatus: applicationStatus,
                }).then((res) => {
                  if (res?.success) {
                    message.success(res.message);
                    this.setState({
                      applicationStatus: undefined,
                    });
                    onOk();
                  } else {
                    message.error(res.message);
                  }
                });
              } else {
                message.error("请选择应聘状态");
              }
          }}>确定</Button>,
        ]}
      >
        <Select
          style={{ width: "100%" }}
          placeholder="请选择应聘状态"
          value={this.state.applicationStatus}
          onChange={(value) => {
            this.setState({
              applicationStatus: value,
            });
          }}
        >
          {
            options.map((item) => {
              return <Select.Option key={item.value} value={item.value}>{item.label}</Select.Option>
            })
          }
        </Select>
      </Modal>
    );
  }
}

export default ApplicationStatusModal;
