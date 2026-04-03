import React, { Component } from "react";
import styles from "../../components/DetailsModal/index.less";
import { activityDetail, checkActivityForDelivery } from "~/apis/active.js";
import { urlParams } from "~/global";
import DetailsDom from "../../components/DetailsModal/DetailsDom";
import { GetFilterDict } from "~/apis";
import { Modal } from "antd";
import router from "umi/router";
import { INTERNSHIP_PLANS } from "~/constrants";

let search = urlParams(window.location);
class Details extends Component {
  constructor(props) {
    super(props);
    this.state = {
      activityDetailsData: {},
      signUpVisible: false,
      count: 3,
    };
  }
  // 校验计划是否符合
  checkActivityForDeliveryData = (param) => {
    return checkActivityForDelivery([param]).then((res) => {
      let passObj = {};
      if (res.body.success) {
        const { pass = false, message } = res.body.data[0];
        passObj.pass = pass;
        passObj.passText = message;
      } else {
        passObj.pass = false;
        passObj.passText = res.body.msg;
      }
      return passObj;
    });
  };
  componentDidMount() {
    // 如果是跳转页面过来的，获取参数，请求详情
    if (search) {
      activityDetail({
        activityId: search?.activityId,
      }).then((res) => {
        if(!res?.body?.data){
          return
        }
        const { activityPlanRelationVoList = [] } = res?.body?.data;
        // 专场已结束
        if( res?.body?.data?.activityStatus === 5){
          this.showOutDateModal()
          return
        }
        if (res.body.data.signUp) {
          this.showPropsConfirm();
        }
        const planIdList = [];
        // 聚合 -- 需要将开放职位放到一个计划中
        activityPlanRelationVoList?.forEach((item) => {
          if (!planIdList.includes(item.planId)) {
            planIdList.push(item.planId);
          }
        });
        const newPlanList = planIdList.map((item) => {
          let positionNameOpenList = [];
          // 命中的任意一个职位
          let anyPosition = {};
          let positionOpenList = [];
          activityPlanRelationVoList.map((innerItem) => {
            if (item === innerItem.planId) {
              positionNameOpenList.push(innerItem.positionNameOpen);
              positionOpenList.push({
                label: innerItem.positionNameOpen,
                value: innerItem.reqId,
              });
              anyPosition = innerItem;
            }
          });
          return {
            categoryCode: anyPosition.categoryCode,
            planName: anyPosition.planName,
            signUpRequirements: anyPosition.signUpRequirements,
            planId: item,
            positionNameOpenList,
            positionOpenList,
          };
        });
        setTimeout(async () => {
          for (let i = 0; i < newPlanList.length; i++) {
            const passObj = await this.checkActivityForDeliveryData({
              activityId: search?.activityId,
              planId: newPlanList[i].planId,
              activityPlanRelationId: newPlanList[i].id,
              deliverySource: search?.deliverySource || "OVERLORD_CAMPUS",
            });
            newPlanList[i].passObj = passObj;
            if (INTERNSHIP_PLANS.includes(newPlanList[i].categoryCode)) {
              Promise.all([
                GetFilterDict(
                  "getEarliestArrivalTimeList",
                  newPlanList[i].planId
                )(),
                GetFilterDict("getInternshipDaysList", newPlanList[i].planId)(),
                GetFilterDict(
                  "getWorkWeeklyDaysList ",
                  newPlanList[i].planId
                )(),
              ])
                .then((res) => {
                  newPlanList[i].arrivalTimeList = res[0].data?.map((item) => ({
                    label: item.dictName,
                    value: item.dictName,
                  }));
                  newPlanList[i].interTimeList = res[1].data?.map((item) => ({
                    label: item.dictName,
                    value: item.dictName,
                  }));
                  newPlanList[i].attendDaysList = res[2].data?.map((item) => ({
                    label: `${item.dictName}天/周`,
                    value: item.dictName,
                  }));
                })
                .catch((e) => {
                  console.log(e);
                });
            }
          }
          this.setState({
            activityDetailsData: {
              ...res.body.data,
              planList: newPlanList,
              activityPlanIdList: planIdList,
              activityId: search?.activityId,
            },
          });
        }, 0);
      });
    }
  }

  // 已过期弹窗
  showOutDateModal = () => {
    const modal = Modal.warning({
      title: "已报名截止",
      footer: null,
      className: "warning-modal",
      onOk() {
        clearInterval(countDown);
        modal.destroy();
        router.push({
          pathname: "/news",
          query: { key: "2" },
        });
      },
      content: this.outDateContent(3, modal),
    });
    let count = 15;
    const countDown = setInterval(() => {
      count--;
      modal.update({
        content: this.outDateContent(count, modal),
      });
      if (count === 0) {
        clearInterval(countDown);
        modal.destroy();
        router.push({
          pathname: "/news",
          query: { key: "2" },
        });
      }
    }, 1000);
  };
  outDateContent = (count, modal) => {
    return (
      <span style={{ fontSize: "14px" }}>
        本专场已截止报名，您可关注其他专场招聘会信息。
       <br/>
        <div style={{marginTop: '20px'}}>{count}秒后跳转到专场招聘会</div>
      </span>
    );
  };

  // 已报名弹窗
  showPropsConfirm = () => {
    const modal = Modal.warning({
      title: "提示",
      footer: null,
      className: "warning-modal",
      okButtonProps: { style: { display: "none" } },
      content: this.modalContent(3, modal),
    });
    let count = 3;
    const countDown = setInterval(() => {
      count--;
      modal.update({
        content: this.modalContent(count, modal),
      });
      if (count === 0) {
        clearInterval(countDown);
        modal.destroy();
        router.push({
          pathname: "/myDeliver",
          query: { type: "present", tabKey: 2 },
        });
      }
    }, 1000);
  };
  modalContent = (count, modal) => {
    return (
      <span style={{ fontSize: "16px" }}>
        您已报名过专场招聘会，可点击页面右上角
        <span
          style={{ color: "rgb(30, 128, 255)", cursor: "pointer" }}
          onClick={() => {
            // clearInterval(countDown);
            modal.destroy();
            router.push({
              pathname: "/myDeliver",
              query: { type: "present", tabKey: 2 },
            });
          }}
        >
          【我的投递】
        </span>
        查看详情。{count}秒后跳转页面
      </span>
    );
  };

  render() {
    return (
      <div className={styles.containerWrap} style={{ marginTop: "16px" }}>
        <DetailsDom
          detailsData={this.state.activityDetailsData}
          search={search?.activityId}
          deliverySource={search?.deliverySource}
        ></DetailsDom>
      </div>
    );
  }
}
export default Details;
