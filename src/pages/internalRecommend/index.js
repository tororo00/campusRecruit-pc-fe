import React from "react";
import { connect } from "dva";
import styles from "./index.less";
import { Menu, Select, Empty, Button } from "antd";
import { WUTONG_DOMAIN } from "../../constrants.js";

const { SubMenu } = Menu;
const { Option } = Select;
const mapProps = ({
  g: {
    lists,
    pageIndex,
    total,
    entryType,
    projectDicts,
    cityDicts,
    hotCityList,
    bgDicts,
    selProjects,
    positionDicts,
    selBgs,
    selPostions,
    selCitys,
    positionName,
    showHead,
  },
}) => {
  return {
    lists,
    pageIndex,
    total,
    entryType,
    projectDicts,
    cityDicts,
    hotCityList,
    bgDicts,
    selProjects,
    positionDicts,
    selBgs,
    selPostions,
    selCitys,
    positionName,
    showHead,
  };
};
const mapActions = (dispatch) => {
  return {
    getResumeDicts: (payload) =>
      dispatch({ type: "g/getResumeDicts", payload }),
    setStore: (payload) => dispatch({ type: "g/setStore", payload }),
  };
};

@connect(mapProps, mapActions)
class InternalRecommend extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      activeMenu: "internal",
      countdown: 5,
    };
    this.timer = null;
  }
  handlerMenu = (menu) => {
    this.setState({ activeMenu: menu.key });
  };

  gotoHandler = () => {
    window.location.href = `${WUTONG_DOMAIN}/#/thirdMarket`;
  };

  componentDidMount() {
    // 启动5秒倒计时
    this.timer = setInterval(() => {
      this.setState((prevState) => {
        if (prevState.countdown === 1) {
          clearInterval(this.timer);
          this.gotoHandler();
          return { countdown: 1 };
        }
        return { countdown: prevState.countdown > 1 ? prevState.countdown - 1 : 1 };
      });
    }, 1000);
  }

  componentWillUnmount() {
    // 清除定时器
    if (this.timer) {
      clearInterval(this.timer);
    }
  }

  render() {
    const { activeMenu } = this.state;
    return (
      <div className={styles.wrapper}>
        {/* <Menu mode="horizontal" onClick={this.handlerMenu} defaultSelectedKeys={['internal']}>
                    <Menu.Item key="internal">
                        内部推荐
                    </Menu.Item>
                    <Menu.Item key="internalList">
                        我的推荐
                    </Menu.Item>
                </Menu>
                <div className={styles.contnetWrap}>
                    {
                        activeMenu=='internal'?<Internal/>:<InternalList/>
                    }
                </div> */}

        <div className={styles.gotoTips}>
          <Empty
            image="https://img12.360buyimg.com/imagetools/jfs/t1/235238/31/22012/225675/667a7e28F8370c8ec/4a603ba19c3622e5.png"
            imageStyle={{
              height: 200,
            }}
            description={
              <span>
                校招内推已迁移梧桐系统【内推&活水】中，
                <br />
                请等待系统跳转<a>（{this.state.countdown}）</a>
                或点击下方链接，谢谢支持！
              </span>
            }
          >
            <Button type="primary" onClick={() => this.gotoHandler()}>
              跳转
            </Button>
          </Empty>
        </div>
      </div>
    );
  }
}

export default InternalRecommend;
