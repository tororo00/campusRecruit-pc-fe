import React, { Component } from "react";
import { router } from "umi";
import styles from "./index.less";
import { connect } from "dva";
import { Carousel, Button, Modal } from "antd";
import OldStories from "~/components/OldStories";
import IndexPlan from "~/components/IndexPlan";
import IndexDots from "~/components/IndexDots";
import FloatButton from "../components/floatButton";
import { Player } from "video-react";
import { getActivityList } from "~/apis/active.js";
import UpgradePosition from '~/components/UpgradePosition';
import { throttle } from "lodash";
import {
  bannerLogoImg,
  newStar,
  dmtImg,
  tetImg,
  indexModalImg,
  starImg,
  planJoy1OpenImg,
  planJoy2OpenImg,
  planJoy3OpenImg,
  planJoy5OpenImg,
  indexShareImg,
  resume1Img,
  resume2Img,
  planJoy4OpenImg,
  bg1Img,
  bg2Img,
  bg3Img,
  bg4Img,
  bgDot1Img,
  bgDot2Img,
  bgDot3Img,
  bgDot4Img,
  indexLeftImg,
  indexRightImg,
  v0,
  v1,
  v2,
  v3,
  v4,
  youngBigImg,
  v0Poster,
  v1Poster,
  v2Poster,
  v3Poster,
  v4Poster,
  enterImg,
} from "~/assets";
import Share from "~/components/Share";

const sources = [
  { url: v1 },
  { url: v2 },
  { url: v3 },
  { url: v4 },
  { url: v0 },
];

const banners = [
  {
    city: "北京",
    time: "09：35：12",
    text: "唤醒你的是阳光，还是对未来的憧憬",
  },
  {
    city: "北京",
    time: "11：15：27",
    text: "点燃你的是咖啡，还是对工作的热爱",
  },
  {
    city: "北京",
    time: "15：30：12",
    text: "激发你的是灵感，还是对目标的渴望",
  },
  {
    city: "北京",
    time: "17：20：36",
    text: "充满你的是生活，还是对生活的期待",
  },
  {
    city: "北京",
    time: "19：40：48",
    text: "点亮你的是星空，还是对梦想的执着",
  },
];

const plans = [
  {
    img: youngBigImg,
    title: "实习生计划",
    shortTitle: "YOUNG", // todo 待确定
    context:
      "JD YOUNG-实习生计划 ，是一个旨在培养年轻人才，通过提供锻炼专业能力的岗位来加速年轻人才成长为“具备京东精神、深刻理解公司文化价值观”的年轻人才储备计划。",
    time: "简历接收时间：全年开放",
    joyImg: planJoy2OpenImg,
    tabKey: "1",
    progress: [
      {
        title: "网申/内推",
        time: "全年开放",
      },
      {
        title: "测评",
        time: "简历筛选通过后24h内发出",
      },
      {
        title: "远程面试",
        time: "全年开放",
      },
      {
        title: "Offer发放",
        time: "审批通过后随时发放",
      },
    ],
  },
  {
    img: starImg,
    title: "新星计划",
    shortTitle: "新星",
    context:
      "新星计划是以培养“具备京东精神、深刻理解公司文化价值观，深耕核心业务、助力未来战略蓬勃发展的坚实力量”为目的，是面向追求专业成长与价值成就的应届生项目。",
    time: "简历接收时间：3月9日-4月30日",
    joyImg: planJoy1OpenImg,
    tabKey: "2",
    progress: [
      {
        title: "实习留用",
        time: "3月9日-4月30日",
      },
      {
        title: "终面直通卡兑现",
        time: "已完成",
      },
      {
        title: "网申/内推",
        time: "3月9日-4月30日",
      },
      {
        title: "测评/笔试",
        time: "简历筛选通过后发送",
      },
      {
        title: "面试",
        time: "3月-6月",
      },
      {
        title: "Offer发放",
        time: "审批通过后随时发出",
      },
    ],
  },
  {
    img: tetImg,
    title: "管理培训生",
    shortTitle: "管理",
    context:
      "京东集团自2007年起创建公司战略级人才项目--TET管理培训生，旨在从内部培养深刻理解京东文化、真正熟悉京东业务、推动并实现战略落地的中高层管理者。",
    time: "简历接收时间：2月26日-4月15日",
    joyImg: planJoy3OpenImg,
    tabKey: "3",
    progress: [
      {
        title: "实习留用",
        time: "2月26日-4月15日",
      },
      {
        title: "终面直通卡兑现",
        time: "已完成",
      },
      {
        title: "网申/内推",
        time: "2月26日-4月15日",
      },
      {
        title: "测评/笔试",
        time: "简历筛选通过后发送",
      },
      {
        title: "面试",
        time: "3月-4月",
      },
      {
        title: "Offer发放",
        time: "审批通过后随时发出",
      },
    ],
  },
  {
    img: dmtImg,
    title: "顶尖青年技术天才计划",
    shortTitle: "TGT",
    context:
      "面向全球高校本硕博在校生、应届生及毕业两年内的技术人才开放招募，旨在与全球技术天才一起基于京东丰富的业务场景探索前沿技术、用技术创造更多美好。",
    time: "简历接收时间：全年开放",
    joyImg: planJoy4OpenImg,
    tabKey: "4",
    progress: [
      {
        title: "网申/内推",
        time: "全年开放",
      },
      {
        title: "在线测评",
        time: "全年开放(TGT实习生无需测评)",
      },
      {
        title: "面试",
        time: "全年开放",
      },
      {
        title: "Offer发放",
        time: "审批通过后随时发放",
      },
    ],
  },
  {
    img: newStar,
    title: "新锐之星",
    shortTitle: "新锐之星",
    context:
      "新锐之星旨在打造一支具备京东精神、扎根基层业务、敢于担当重任的新锐力量，培养“从基层来、向高处生长”的未来将星。",
    joyImg: planJoy5OpenImg,
    tabKey: "5",
    time: "简历接收时间：3月9日-4月30日",
    planId: 87,
    progress: [
      {
        title: "网申/内推",
        time: "3月9日-4月30日",
      },
      {
        title: "测评",
        time: "简历筛选通过后发送",
      },
      {
        title: "面试",
        time: "3月-5月",
      },
      {
        title: "Offer发放",
        time: "审批通过后随时发出",
      },
    ],
  },
];

const bgs = [
  {
    img: bg1Img,
    title: "京东零售集团",
    subTitle: "备受用户信赖、以供应链为基础的友好交易零售平台",
    content:
      "京东零售集团坚持“以信赖为基础、以客户为中心的价值创造”的经营理念，持续创新，不断为用户和合作伙伴创造价值。京东零售集团致力于在不同的消费场景和连接终端上，通过强大的供应链、数据、技术以及营销能力，在正确的时间、正确的地点为客户提供适合他们的产品和服务。过去十七年，京东零售已完成电脑数码、手机、家电、消费品、时尚、家居、生鲜、生活服务、工业品等全品类覆盖。",
    dotImg: bgDot1Img,
  },
  {
    img: bg2Img,
    title: "京东物流集团",
    subTitle: "成为全球最值得信赖的供应链基础设施服务商",
    content:
      "京东集团2007年开始自建物流，2017年4月25日正式成立京东物流集团。京东物流是中国领先的技术驱动的供应链解决方案及物流服务商，以“技术驱动，引领全球高效流通和可持续发展”为使命，致力于成为全球最值得信赖的供应链基础设施服务商。京东物流正坚持“体验为本、技术驱动、效率制胜”核心发展战略，携手社会各界共建全球智能供应链基础网络（GSSC），为客户提供一体化供应链解决方案，为消费者提供“有速度更有温度”的高品质物流服务。",
    dotImg: bgDot2Img,
  },
  {
    img: bg3Img,
    title: "京东健康集团",
    subTitle: "致力于成为“全民首席健康管家”",
    content:
      "2020年12月，京东健康于香港联交所主板上市。基于“以供应链为核心、医疗服务为抓手、数字驱动的用户全生命周期全场景的健康管理平台”的战略定位，京东健康已经实现全面、完整的“互联网+医疗健康”布局，产品及服务可覆盖医药健康实物全产业链、医疗全流程、健康全场景、用户全生命周期。京东健康的业务范围涉及了医药供应链、互联网医疗、健康管理、智慧医疗等，同时还与产业链上中下游各环节的企业进行合作，以打造更加完整的大健康生态体系。",
    dotImg: bgDot3Img,
  },
  {
    img: bg4Img,
    title: "京东科技集团",
    subTitle: "最懂产业的数智化解决方案提供商",
    content:
      "京东科技是京东集团旗下专注于以技术为政企客户服务的业务子集团，秉承科技引领、助力城市及产业数智化升级的使命，致力于为政府、企业、金融机构等各类客户提供全价值链的技术性产品与服务。基于人工智能、云计算、大数据、物联网等前沿科技，依托京东多年耕耘供应链的积累，京东科技是最懂产业的数智化解决方案提供商，面向不同行业提供以供应链为基础的数智化解决方案。",
    dotImg: bgDot4Img,
  },
];

const resume = [
  {
    img: resume1Img,
    title: "应届生招聘",
    subTitle: "2025.10-2026.09之间毕业",
    subTitle1: "（国内外高校毕业生，均以毕业证注明时间为准）",
    to: "present",
  },
  {
    img: resume2Img,
    title: "实习生招聘",
    subTitle: "面向本科及以上的在校同学，全年开放，27届优先",
    to: "internship",
  },
];

const mapProps = ({ g: { planList } }) => {
  return {
    planList,
  };
};

const mapActions = (dispatch) => {
  return {
    getPlanList: (payload) => dispatch({ type: "g/getPlanList", payload }),
  };
};

@connect(
  mapProps,
  mapActions
)
export default class Index extends Component {
  constructor(props) {
    super(props);
    this.bgSwiper = React.createRef();
    this.state = {
      source: sources[0].url,
      bgCurrent: 0,
      visible: false,
      bannerIndex: 0,
      hasToTop: false,
      planHover: null, // 新增：记录当前悬浮的标签index
    };
    // 创建防抖函数
    this.handlePlanHoverLeave = throttle((index) => {
      this.setState({ planHover: index });
    }, 100);
  }

  async componentDidMount() {
    await this.props.getPlanList();
    plans.forEach((item) => {
      const planTarget = this.props.planList?.filter(
          (planItem) =>
            planItem.planName.includes(item.shortTitle) &&
            planItem.planName !== "新锐之星实习生"
        ) || [];


      if (planTarget) {
        if (planTarget?.length === 1) {
          item.id = planTarget[0].id;
        } else {
          item.id = Math.max(...planTarget?.map(item => item.id));
        }
      }

      // 对TGT和新锐之星特殊处理返回的id是数组
      if(item.shortTitle === "TGT"){
        item.id = ["TGT-顶尖青年技术天才计划", "TGT-顶尖青年技术实习生"].map(name => {
          const target = this.props.planList.find(item => item.planName === name)
          return target?.id
        })
      }else if(item.shortTitle === "新锐之星"){
        const arr = this.props.planList.filter(item => item.planName?.includes("新锐"))
        const internId = arr?.find(item=> item?.planName.includes('实习生'))?.id
		    const newStarId = arr?.filter(item=>  item.planName !== "新锐之星实习生")[0]?.id
        item.id = [newStarId, internId]
      }
    });
    this.player0.subscribeToStateChange(this.handleStateChange0);
    this.player1.subscribeToStateChange(this.handleStateChange1);
    this.player2.subscribeToStateChange(this.handleStateChange2);
    this.player3.subscribeToStateChange(this.handleStateChange3);
    this.player4.subscribeToStateChange(this.handleStateChange4);
  }

  componentWillUnmount() {}

  componentDidUpdate() {
    let scrollTop =
      document.documentElement.scrollTop || document.body.scrollTop;
    if (scrollTop && !this.state.hasToTop) {
      this.setState({ hasToTop: true });
      document.documentElement.scrollTop = document.body.scrollTop = 0;
    }
  }

  dbClickEvent = (e) => {
    e.stopPropagation();
  };

  handleStateChange0 = (state) => {
    if (state.duration > 0) {
      this.setState({ visibleShow: true });
    }
    if (state.ended) {
      this.setState({
        bannerIndex: 1,
      });
      this.player1.play();
    }
  };

  handleStateChange1 = (state) => {
    if (state.ended) {
      this.setState({
        bannerIndex: 2,
      });
      this.player2.play();
    }
  };
  handleStateChange2 = (state) => {
    if (state.ended) {
      this.setState({
        bannerIndex: 3,
      });
      this.player3.play();
    }
  };
  handleStateChange3 = (state) => {
    if (state.ended) {
      this.setState({
        bannerIndex: 4,
      });
      this.player4.play();
    }
  };
  handleStateChange4 = (state) => {
    if (state.ended) {
      this.setState({
        bannerIndex: 0,
      });
      this.player0.play();
    }
  };

  bgChange = (current) => {
    this.setState({ bgCurrent: current });
  };
  bgSwiperChange = (arg) => {
    let to = (this.state.bgCurrent + arg) % 4;
    if (to < 0) {
      to = 3;
    }
    this.setState({ bgCurrent: to });
    if (arg == 1) {
      this.bgSwiper.current.next();
    } else {
      this.bgSwiper.current.prev();
    }
  };
  goTo = (index) => {
    this.setState({ bgCurrent: index });
    this.bgSwiper.current.goTo(index);
  };

  openModal = () => {
    this.setState({
      visible: true,
    });
  };

  handleCancel = (e) => {
    this.setState({
      visible: false,
    });
  };

  goResume = (to) => {
    this.props.history.push({ pathname: "/jobs", query: { to: to, type: to } });
  };
  openActivity = () => {
    router.push({
      pathname: "/news",
      query: { key: "2" },
    });
  };

  render() {
    return (
      <div className={styles.scrollBody}>
        <UpgradePosition />
        <div className={styles.banner}>
          <Player
            ref={(player) => {
              this.player0 = player;
            }}
            autoPlay={true}
            preload={"auto"}
            poster={v1Poster}
            className={[
              styles.playerBox,
              this.state.bannerIndex === 0 && this.state.visibleShow
                ? styles.show
                : "",
            ].join(" ")}
            src={v1}
            muted={true}
          ></Player>
          <Player
            ref={(player) => {
              this.player1 = player;
            }}
            preload={"none"}
            muted={true}
            autoPlay={false}
            className={[
              styles.playerBox,
              this.state.bannerIndex === 1 ? styles.show : "",
            ].join(" ")}
          >
            <source src={v2} />
          </Player>
          <Player
            ref={(player) => {
              this.player2 = player;
            }}
            preload={"none"}
            muted={true}
            autoPlay={false}
            className={[
              styles.playerBox,
              this.state.bannerIndex === 2 ? styles.show : "",
            ].join(" ")}
          >
            <source src={v3} />
          </Player>
          <Player
            ref={(player) => {
              this.player3 = player;
            }}
            preload={"none"}
            muted={true}
            autoPlay={false}
            className={[
              styles.playerBox,
              this.state.bannerIndex === 3 ? styles.show : "",
            ].join(" ")}
          >
            <source src={v4} />
          </Player>
          <Player
            ref={(player) => {
              this.player4 = player;
            }}
            preload={"none"}
            muted={true}
            autoPlay={false}
            className={[
              styles.playerBox,
              this.state.bannerIndex === 4 ? styles.show : "",
            ].join(" ")}
          >
            <source src={v0} />
          </Player>
          {/*<div className={styles.videoPre}></div>*/}
          <div className={styles.videoMask}></div>

          <img src={bannerLogoImg} className={styles.bannerLogo} />
          <div className={styles.textBox}>
            <p>更快到达你想要的未来</p>
            <p>2026校园招聘火热进行中</p>
            <Button className={styles.deliverBtn} onClick={this.openModal}>
              网申投递
            </Button>
            <Button className={styles.deliverBtn} onClick={this.openActivity}>
              专场报名
            </Button>
          </div>
          <div className={styles.annomation}>
            <p>
              {banners[this.state.bannerIndex].city}
              <span>{banners[this.state.bannerIndex].time}</span>
            </p>
            <p>{banners[this.state.bannerIndex].text}</p>
            <IndexDots
              total={sources.length}
              current={this.state.bannerIndex}
            />
          </div>
          <div className={styles.shareBox}>
            <Share />
          </div>
        </div>
        <div className={styles.planBox} style={{ display: "flex" }}>
          {plans.map((item, index) => {
            const { planHover } = this.state;
            let width;
            const count = plans.length;
            if (planHover === null) {
              width = `${100 / count}%`;
            } else if (planHover === index) {
              width = "50%";
            } else {
              width = `12.5%`;
            }
            return (
              <IndexPlan
                data={item}
                key={index}
                index={index}
                history={this.props.history}
                tabKey={item.tabKey}
                width={width}
                planHover={planHover}
                onMouseEnter={() => this.handlePlanHoverLeave(index)}
                onMouseLeave={() => this.setState({ planHover: null })}
              />
            );
          })}
        </div>
        <div className={styles.bgBox}>
          <Carousel
            afterChange={this.bgChange}
            autoplay={TextTrackCueList}
            ref={this.bgSwiper}
            dots={false}
          >
            {bgs.map((item) => (
              <div className={styles.bgBox} key={item.title}>
                <img src={item.img} />
                <div className={styles.contentBox}>
                  <p>{item.title}</p>
                  <p>{item.subTitle}</p>
                  <p>{item.content}</p>
                  <p>
                    <span
                      onClick={(e) => {
                        router.push({
                          pathname: "/about",
                          state: { bg: item.title },
                        });
                      }}
                    >
                      <span>进一步了解</span>
                      <img src={indexShareImg} />
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </Carousel>
          <img
            className={styles.opImg}
            src={indexLeftImg}
            onClick={() => this.bgSwiperChange(-1)}
          />
          <img
            className={styles.opImg}
            src={indexRightImg}
            onClick={() => this.bgSwiperChange(1)}
          />
          <div className={styles.dotBox}>
            {bgs.map((item, index) => (
              <div
                key={index}
                className={index === this.state.bgCurrent ? styles.active : ""}
              >
                <img src={item.dotImg} onMouseOver={() => this.goTo(index)} />
              </div>
            ))}
          </div>
        </div>
        <p className={styles.oldTitle}>燃力Talk</p>
        <div className={styles.oldBox}>
          <OldStories history={this.props.history} />
        </div>
        <Modal
          title="投递简历"
          visible={this.state.visible}
          footer={null}
          width={"fit-content"}
          onCancel={this.handleCancel}
          bodyStyle={{ padding: "0" }}
          wrapClassName={"homeModalBox"}
        >
          <div className={styles.modalBody}>
            <div className={styles.left}>
              <img src={indexModalImg} />
            </div>
            <div className={styles.right}>
              {resume.map((item) => (
                <div
                  key={item.title}
                  className={styles.resumeBox}
                  onClick={() => this.goResume(item.to)}
                >
                  <img src={item.img} />
                  <div>
                    <p>{item.title}</p>
                    <p>{item.subTitle}</p>
                    <p>{item.subTitle1}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Modal>
        {/* <div className={styles.robotMask}>
          <span>
            <img
              src={enterImg}
              className={styles.robotImg}
              onClick={() => {
                router.push({
                  pathname: "/news",
                  query: { key: "2" },
                });
              }}
            />
          </span>
        </div> */}
        <FloatButton />
      </div>
    );
  }
}
