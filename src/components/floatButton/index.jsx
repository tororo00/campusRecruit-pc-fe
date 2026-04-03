import { Component } from "react";
import { buriedPointLog } from "~/utils";
import { getRetailCampus } from "~/apis/index";
import styles from "./index.less";
import { Popover } from "antd";
import qr from "../../assets/img/qr.png";
import classNames from "classnames";

/**
 * @description: 浮动按钮组件
 */
class FloatButton extends Component {
  constructor(props) {
    super(props);
    this.state = {
      url: "",
      icon: "",
      enabled: false,
      visible: false,
      init: false,
    };
  }

  async componentDidMount() {
    const res = await getRetailCampus();
    this.setState({
      url: res?.url || "",
      icon: res?.icon || "",
      enabled: res.enabled || false,
      visible: true,
      init: true,
    });
    setTimeout(() => {
      this.setState({
        visible: false,
        init: false,
      });
    });
    if (res?.enabled && res?.url && res?.icon) {
      buriedPointLog(
        "wutong",
        "float_button_show",
        `url: ${res?.url || ""}, icon: ${res.icon || ""}`,
      );
    }
  }

  handleClickFloatButton = () => {
    buriedPointLog(
      "wutong",
      "float_button_click",
      `url: ${this.state.url || ""}, icon: ${this.state.icon || ""}`,
    );
  };

  render() {
    if (this.state.enabled) {
      return (
        <div
          className={classNames([
            styles.floatButton,
            this.state.init ? styles.init : "",
          ])}
          onMouseOver={() => {
            this.setState({
              visible: true,
            });
          }}
          onMouseLeave={() => {
            this.setState({
              visible: false,
            });
          }}
        >
          <Popover
            overlayClassName={styles.qrBox}
            placement="leftBottom"
            visible={this.state.visible}
            getPopupContainer={(target) => {
              return target.parentElement;
            }}
            content={
              <>
                <img className={styles.qr} src={qr} alt="" />
                <span>请使用京东APP扫码</span>
              </>
            }
          >
            {this.state.url ? (
              <a
                href={this.state.url}
                target="_blank"
                rel="noreferrer"
                onClick={this.handleClickFloatButton}
              >
                <img src={this.state.icon} alt="" />
              </a>
            ) : (
              <img src={this.state.icon} alt="" />
            )}
          </Popover>
        </div>
      );
    } else {
      return null;
    }
  }
}

export default FloatButton;
