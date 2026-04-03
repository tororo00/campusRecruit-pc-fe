import React from "react";
import styles from "./index.less";
import { Tabs } from "antd";
const { TabPane } = Tabs;
import Flow from "./Flow";
import Travel from "./Travel";
import Question from "./Question";
import { connect } from "dva";
import { urlParams } from "~/global";
import router from "umi/router";

const tabs = [
  {
    title: "招聘流程",
    name: "recruit",
    key: "1",
  },
  {
    title: "专场招聘会",
    name: "teach",
    key: "2",
  },
  {
    title: "问题答疑",
    name: "qa",
    key: "3",
  },
];

const mapProps = ({ g: { showHead } }) => {
  return {
    showHead,
  };
};

@connect(
  mapProps,
  null
)
class News extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      activeKey: tabs[0].key,
      animationData: null,
      animateStyle: {},
      searchKey: "",
    };
  }

  async componentDidMount() {
    let search = this.props.history.location.query;
    const searchKey = search?.key || "1";

    this.setState({
      activeKey: searchKey,
    });
    this.calcAnimation(searchKey);
    window.addEventListener("resize", this.calcAnimation);
    this.tabRun();
  }

  componentWillUnmount() {
    window.removeEventListener("resize", this.calcAnimation);
  }

  tabRun = () => {
    let activeKey = this.props.location.query.activeKey;
    let index = tabs.findIndex((item) => item.name == activeKey);
    if (index === -1) {
      return;
    }
    this.setState({ activeKey: index + 1 + "" });
    setTimeout(() => {
      this.move(index);
    });
  };

  calcAnimation = (key) => {
    var currentKey = key;
    if (typeof key !== "string") {
      currentKey = this.state.activeKey;
    }

    let animationData = [];
    let tabsNav = document.getElementsByClassName("ant-tabs-nav")[0];
    let baseLeft = parseFloat(
      (tabsNav.currentStyle || window.getComputedStyle(tabsNav))["padding-left"]
    );
    let tabBox = document.getElementsByClassName("ant-tabs-parent");
    for (let i = 0, len = tabBox.length; i < len; i++) {
      let contentWidth = tabBox[i].getElementsByClassName("ant-tabs-tab")[0]
        .offsetWidth;
      let parentWidth = tabBox[i].offsetWidth;
      animationData.push({
        offsetLeft: baseLeft + (parentWidth - contentWidth) / 2,
        left: baseLeft + (parentWidth - contentWidth) / 2,
        width: contentWidth,
        parentWidth: parentWidth,
      });
    }
    animationData.forEach((item, index, arr) => {
      if (index) {
        let left =
          arr.slice(0, index).reduce((all, val) => all + val.parentWidth, 0) +
          item.offsetLeft;
        item.left = left;
      }
    });
    this.setState({ animationData: animationData });
    setTimeout(() => {
      this.move(currentKey - 1 || 0);
    });
  };

  move = (index) => {
    const { animationData } = this.state;
    this.setState({
      animateStyle: {
        left: `${animationData[index].left}px`,
        width: `${animationData[index].width}px`,
      },
    });
  };

  customBar = (props, DefaultTabBar) => {
    return (
      <div
        className={[
          "ant-tabs-nav ant-tabs-nav-animated",
          !this.props.showHead ? "hideHead" : "",
        ].join(" ")}
      >
        {tabs.map((item) => (
          <div key={item.key} className={"ant-tabs-parent"}>
            <div
              className={[
                "ant-tabs-tab",
                this.state.activeKey == item.key ? "ant-tabs-tab-active" : "",
              ].join(" ")}
              onClick={() => this.customTabClick(item.key)}
            >
              {item.title}
            </div>
          </div>
        ))}
        <div className={"bar-animated"} style={this.state.animateStyle}></div>
      </div>
    );
  };

  customTabClick = (key) => {
    router.push({ pathname: "/news", query: { key } });
    this.setState({ activeKey: key });
    this.move(key - 1);
  };

  render() {
    const { activeKey } = this.state;
    let search = this.props.history.location.query;
    return (
      <div className={[styles.talentPage, "customTabPage"].join(" ")}>
        <Tabs
          defaultActiveKey={tabs[0].key + ""}
          activeKey={activeKey}
          renderTabBar={this.customBar}
        >
          {tabs.map((item, index) => (
            <TabPane tab={item.title} key={item.key}>
              <div className={styles.tabContent}>
                {[<Flow />, <Travel />, <Question />][index]}
              </div>
            </TabPane>
          ))}
        </Tabs>
      </div>
    );
  }
}
export default News;
