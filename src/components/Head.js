import React from "react";
import styles from "./head.less";
import { textLogoImg, logoImg } from "~/assets";
import { withRouter } from "react-router";
import router from "umi/router";
import Link from "umi/link";
import { connect } from "dva";
import { Entry, IS_GRAY_USER_LOGIN, getCookie } from "~/global";
import { Menu, Dropdown, Icon } from "antd";
import { loginOut, IsInterviewer, isCanFindApi } from "~/apis";
// import LoginPopover from './LoginPopover';
import { Find_ACCOUNT_URL } from "~/constrants";

const headerMenu = [
  {
    path: "/",
    name: "首页",
  },
  {
    path: "/jobs",
    name: "招聘职位",
  },
  {
    path: "/news",
    name: "招聘动态",
  },
  {
    path: "/talentProject",
    name: "人才项目",
  },
  {
    path: "/about",
    name: "关于京东",
  },
];

const mapProps = ({ g: { entryType, hadEntry, userName } }) => {
  return {
    entryType,
    hadEntry,
    userName,
  };
};
const mapActions = (dispatch) => {
  return {
    ifEntryValid: (payload) => dispatch({ type: "g/ifEntryValid", payload }),
  };
};

@connect(
  mapProps,
  mapActions
)
class Head extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      userCenter: [
        {
          name: "我的简历",
          onClick: () => this.handleTo("/resume"),
        },
        // {
        //   name: "我的收藏",
        //   onClick: () => this.handleTo("/myCollects"),
        // },
        {
          name: "我的投递",
          onClick: () => this.handleTo("/myDeliver"),
        },
        {
          name: "我的直通卡",
          onClick: () => this.handleTo("/myThroughCard"),
        },
        {
          name: "退出",
          onClick: this.loginOut,
        },
      ],
    };
  }

  componentDidMount() {
    this.isInterviewer();
    this.menuListHandler();

  }

  handleTo = (path) => {
    router.push({ pathname: path, query: { type: this.props.entryType } });
  };

  login = () => {
    Entry();
  };

  loginOut = () => {
    fetch("https://sso.jd.com/exit?callback=", {
      method: "GET",
      credentials: "include",
    }).then((res) => {
      this.props.ifEntryValid();
        let pathname = this.props.history.location.pathname;
        if (
          pathname == "/myDeliver" ||
          pathname == "/myCollects" ||
          pathname == "/resume"
        ) {
          this.handleTo("/");
        }
    });
  };

  isInterviewer = () => {
    IsInterviewer().then((res) => {
      let { userCenter } = this.state;
      if (res.body) {
        userCenter.splice(2, 0, {
          onClick: () => window.open("http://wutongzhaopin.jd.com/#/"),
          name: "面试管理",
        });
        this.setState({ userCenter });
      }
    });
  };

  menuListHandler = () => {
    // 定义菜单项常量
    const MENU_ITEMS = {
      /* replaceBindPhone: {
        name: "换绑密保手机号",
        onClick: () => {
          window.location.href = REPLACE_BIND_PHONE_URL + encodeURIComponent(window.location.href);
        },
      }, */
      findAccount: {
        name: "找回简历和投递",
        onClick: () => {
          window.location.href = Find_ACCOUNT_URL + encodeURIComponent(window.location.href);
        }
      }
    };
    // 辅助函数：检查响应是否为true
    const isResponseTrue = (response) => {
      return response === true || response === 'true';
    };
    Promise.all([isCanFindApi()]).then((responses) => {
      const isCanFind = responses[0]?.body?.data
      const { userCenter } = this.state;
      // 创建新的菜单项数组，避免直接修改原数组
      const newUserCenter = [...userCenter];
      const exitIndex = newUserCenter.findIndex(item => item.name === "退出");
      if (exitIndex === -1) return; // 如果找不到退出菜单项，直接返回

      // 根据API响应添加相应菜单项
      const menuItemsToAdd = [];
      // if (isResponseTrue(responses[0])) menuItemsToAdd.push(MENU_ITEMS.replaceBindPhone);
      if (isResponseTrue(isCanFind)) menuItemsToAdd.push(MENU_ITEMS.findAccount);
      newUserCenter.splice(exitIndex, 0, ...menuItemsToAdd);
      this.setState({ userCenter: newUserCenter });
    })
      .catch(err => console.log('获取菜单选项权限失败:', err));
  };

  render() {
    const { history, hadEntry, userName } = this.props;
    const { userCenter } = this.state;
    const route = history.location.pathname;
    const isInternalRecommend = route.includes("internalRecommend");
    const menu = (
      <Menu>
        {userCenter.map((item) => (
          <Menu.Item key={item.name}>
            <a
              rel="noopener noreferrer"
              href="javascript:;"
              onClick={item.onClick || null}
            >
              {item.name}
            </a>
          </Menu.Item>
        ))}
      </Menu>
    );

    return (
      <>
        {isInternalRecommend ? (
          <div className={styles.internalRecommendHeader}>
            校园招聘 - 内部推荐
          </div>
        ) : (
          <div className={[styles.container, "headContainer"].join(" ")}>
            <div
              className={styles.topTitleContainer}
              onClick={() => this.handleTo("/")}
            >
              <img src={logoImg} />
              <div></div>
              <img src={textLogoImg} />
            </div>
            <div className={styles.headerNav}>
              {route == "/letterOfIntent" || route == "/Activation"
                ? null
                : headerMenu.map((item) => (
                  <Link
                    to={item.path}
                    key={item.name}
                    className={route === item.path ? styles.active : ""}
                  >
                    {item.name}
                  </Link>
                ))}
            </div>
            {route == "/letterOfIntent" ||
              route == "/Activation" ? null : hadEntry ? (
                <>
                  <Dropdown overlay={menu} className={styles.userCenter}>
                    <a
                      className="ant-dropdown-link"
                      onClick={(e) => e.preventDefault()}
                    >
                      {userName} <Icon type="down" />
                    </a>
                  </Dropdown>
                  {/* <LoginPopover /> */}
                </>
              ) : (
              <div className={styles.loginBox}>
                <a href="javascript:;" onClick={this.login}>
                  登录
                </a>
                {/* <div></div>
            <a href={`http://reg.jd.com/reg/person?ReturnUrl=${curUrl()}`}>注册</a> */}
              </div>
            )}
          </div>
        )}
      </>
    );
  }
}

export default withRouter(Head);
