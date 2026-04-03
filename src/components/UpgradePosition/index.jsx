import React, { Component } from "react";
import styles from "./index.less";
import { FetchUpgradePosition, FetchUpgradeCancelPosition, queryInternshipAnnouncement, markAnnouncementViewed } from "~/apis";
import router from "umi/router";
import { withRouter } from "react-router";
import { Modal, Button } from "antd";

class UpgradePosition extends Component {
	state = {
		templateLists: [],
		fetchFlag: false,
		// 老公告弹窗
		showUpgrade: false,
		reqName: "",
		deliveryStatus: "",
		deliveryRecordId: "",
		planId: "",
		switch:true,
		// 新公告弹窗
		showUpgradeNew: false,
		// 新公告已投递计划
		planNames: [],
	};
	handleCancel = () => {
		const { deliveryRecordId, fetchFlag } = this.state;
		if (fetchFlag) return;
		this.setState({ fetchFlag: true }, () => {
			FetchUpgradeCancelPosition({ deliveryRecordId })
				.then(() => {
					this.setState({ showUpgrade: false });
					if(this.props?.refresh){
						window.location.reload();
					}
				})
				.finally(() => {
					this.setState({ fetchFlag: false });
				});
		});
	};
	handleChange = () => {
		const { deliveryRecordId, fetchFlag } = this.state;
		if (fetchFlag) return;
		this.setState({ fetchFlag: true }, () => {
			FetchUpgradeCancelPosition({ deliveryRecordId })
				.then(() => {
					this.setState({ showUpgrade: false });
					const { planId } = this.state;
					window.location.href = `${window.location.origin}/#/jobs?&selProjects=${planId}`;
					window.location.reload()
				})
				.finally(() => {
					this.setState({ fetchFlag: false });
				});
		});
	};
	componentDidMount() {
		// 首页只弹新公告
		if (this.props.location.pathname === '/') {
			queryInternshipAnnouncement().then((res) => {
				if (res?.success) {
					if (res.data?.showAnnouncement) {
						this.setState({
							showUpgradeNew: res.data.showAnnouncement,
							planNames: res.data.planNames,
						})
					}
				}
			})
			return;
		}
		this.state.switch&&FetchUpgradePosition().then((res = {}) => {
			const {
				canCancel = false,
				reqName = "",
				deliveryStatus = "",
				deliveryRecordId = "",
				planId = "",
			} = res;
			if (canCancel) {
				this.setState({
					showUpgrade: true,
					reqName,
					deliveryStatus,
					deliveryRecordId,
					planId,
				});
			} else {
				queryInternshipAnnouncement().then((res) => {
					if (res?.success) {
						if (res.data?.showAnnouncement) {
							this.setState({
								showUpgradeNew: res.data.showAnnouncement,
								planNames: res.data.planNames,
							})
						}
					}
				})
			}
		});
	}

	setMarkAnnouncementViewed = async (type) => {
		await markAnnouncementViewed();
		if (type === 'cancel') {
			this.setState({
				showUpgradeNew: false,
			})
		} else {
			this.setState({
				showUpgradeNew: false,
			}, () => {
				if (this.props.location.pathname !== '/myDeliver') {
					router.push({
						pathname: "/myDeliver",
						query: { type: "present" },
					});
				}
			})
		}
	}

	renderOldUpgrade = (_showUpgrade) => {
		const { reqName, deliveryStatus } = this.state;
		return <div className={styles.upgradePositionWrap}>
			<div className={styles.contentWrap}>
				<div className={styles.headerWrap}>JD YOUNG 项目岗位升级通知</div>
				<div className={styles.bodyWrap}>
					<div className={styles.bodyTitleWrap}>
						亲爱的同学您好，京东「JD YOUNG 实习生计划」现已全面升级。若您依然有意向应聘实习生计划，请重新完成岗位投递，我们会优先处理您的申请。请注意，当前「JD YOUNG 实习生计划」的招聘要求请以官网最新的信息为准。
						<br/>
						如有任何问题可联系京东校招官方邮箱campus@jd.com，我们将在工作日的24小时内回复；紧急事宜请致电校招官方电话400-618-5106（服务时间为工作日9:00-18:00）。
					</div>
					<div className={styles.bodyContentWrap}>
						<div className={styles.bodyContentRowWrap}>
							岗位升级前，你的「JD YOUNG 实习生计划」投递记录
						</div>
						<div className={styles.bodyContentRowWrap}>
							<div className={styles.bodyContentColWrap}>
								<div className={styles.bodyContentLabelWrap}>
									职位名称:
								</div>
								<div className={styles.bodyContentValueWrap}>
									{reqName}
								</div>
							</div>
							<div className={styles.bodyContentColWrap}>
								<div className={styles.bodyContentLabelWrap}>
									投递状态:
								</div>
								<div className={styles.bodyContentValueWrap}>
									{deliveryStatus}
								</div>
							</div>
						</div>
					</div>
				</div>
				<div className={styles.footerWrap}>
					<div className={styles.cancelBtn} onClick={this.handleCancel}>
						取消原投递，目前先不考虑该计划
					</div>
					<div className={styles.submitBtn} onClick={this.handleChange}>
						知道了，立即重新投递
					</div>
				</div>
			</div>
		</div>
	}

	renderNewUpgrade = (_showUpgradeNew) => {
		const {planNames} = this.state;
		return <Modal
        	className={styles.upgradeNew}
			centered
			maskClosable={false}
			width={881}
			title="【系统上新】请确认或更新您的“可实习起止时间”"
			visible={_showUpgradeNew}
			onCancel={() => {
				this.setMarkAnnouncementViewed('cancel');
			}}
			footer={[
				<Button
					onClick={() => {
						this.setMarkAnnouncementViewed('cancel');
					}}
				>
					留在当前页面
				</Button>,
				<Button
					type="primary"
					onClick={() => {
						this.setMarkAnnouncementViewed('ok');
					}}
				>前往查看</Button>
			]}
		>
			<span style={{color: '#6A6A6A'}}>
				您已投递 {`${planNames.join('、')}。`} 为提升岗位匹配效率，我们已将“最快到岗时间”和“可实习时长”升级为“可实习起止时间”。系统已根据您历史填写信息自动转换，请您知悉。
			</span>
		</Modal>
	}

	render() {
		const { showUpgrade, showUpgradeNew } = this.state;
		return (
			<>
				{showUpgrade && this.renderOldUpgrade(showUpgrade)}
				{showUpgradeNew && this.renderNewUpgrade(showUpgradeNew)}
			</>
		);
	}
}

export default withRouter(UpgradePosition)
