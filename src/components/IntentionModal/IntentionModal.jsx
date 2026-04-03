import React, { Component } from "react";
import styles from "./IntentionModal.less";
import { message, Modal, Icon, Button } from "antd";
const moment = require("moment");
import { FetchAppointmentChoose, FetchAppointmentRefuse } from "~/apis/tet";
export default class IntentionModal extends Component {
	constructor(props) {
		super(props);
		console.log(props);
		const {
			visible,
			deliveryRecordId,
			interviewAppointmentVo,
			planName,
			currentName,
			isActivity,
			positionName
		} = this.props;
		this.state = {
			deliveryRecordId,
			visible,
			planName,
			currentName,
			isActivity,
			positionName,
			canSubmitAppointment: interviewAppointmentVo?.canSubmitAppointment,
			userName: interviewAppointmentVo?.name,
			checkList: interviewAppointmentVo?.interviewAppointmentSceneVoList || [],
			activeId: null,
			submitStatus:
				interviewAppointmentVo?.interviewAppointmentCandidateVo
					?.interviewAppointmentSceneId,
		};
	}

	handleCancel = () => {
		const { submitStatus } = this.state;
		if (submitStatus) {
			this.setState({
				activeId: submitStatus,
				submitStatus: null,
			});
		} else {
			this.props.onCancel()
		}
	};
	getTempTIme = (startTime, endTime) => {
		const dateS = moment(startTime).format("yyyy-MM-DD");
		const timeStart = moment(startTime).format("HH:mm");
		const timeEnd = moment(endTime).format("HH:mm");
		return `${dateS} ${timeStart}~${timeEnd}`;
	};
	getSelectTime = () => {
		const { checkList, submitStatus } = this.state;
		const checkItem = checkList.find((item) => item.id === submitStatus);
		return checkItem
			? this.getTempTIme(
					checkItem.appointmentDateStart,
					checkItem.appointmentDateEnd
			  )
			: "";
	};
	onSubmit = () => {
		const { activeId, deliveryRecordId, submitStatus } = this.state;
		if (activeId) {
			if (activeId === "0000") {
				FetchAppointmentRefuse({ deliveryRecordId }).then((res) => {
					if (res.success) {
						this.reloadPage()
					} else {
						message.error(res.body.message);
					}
				});
			} else if (activeId) {
				FetchAppointmentChoose({
					deliveryRecordId,
					appointmentSceneId: activeId,
				}).then((res) => {
					if (res.success) {
						this.setState({
							activeId: null,
							submitStatus: activeId,
						});
					} else {
						message.error(res.body.message);
					}
				});
			}
		} else if (submitStatus) {
			this.reloadPage()
		} else {
			this.props.onOk();
		}
	};
	reloadPage = ()=>{
		const { deliveryRecordId } = this.state;
		let url = window.location.href
		try {
		// 如果页面包含deliveryRecordId，将deliveryRecordId去掉，防止无限打开
			url = url.replace(`&deliveryRecordId=${deliveryRecordId}`, "");
		} catch (e) {
			console.error(e);
		}
		window.location.replace(url);
		this.props.onOk();
	}
	getText = (type)=>{
		const {planCategoryCode} = this.props;
		const {submitStatus, isActivity, positionName, planName, currentName} = this.state
		// 没有提交时展示的文案
		if(!submitStatus){
			if(type === 'title'){
				if(isActivity){
					return `京东${planName}-${positionName} 专场招聘意向时间收集`
				}else{
					return `京东${planName}-${currentName}意向时间收集`
				}
			}
			if(type === 'tip'){
				// 专场和非TET计划
				if(isActivity || planCategoryCode !== 'TET'){
					return `以下时间为北京时间，最终面试场次信息以后续邮件通知为准。`
				// TET计划
				}else{
					return `恭喜同学进入本面试环节！京东与您的每一场面试都非常珍贵，请在截止时间前选择意向时间。另外，【放弃面试】代表退出TET项目的应聘，请慎重选择哦！`
				}
			}
		}else{
			if(type === 'title'){
				return ''
			}
			if(type === 'tip'){
				if(isActivity){
					return `以下时间为北京时间，最终面试场次信息以后续邮件通知为准。`
				}else{
					return '注：以下面试时间均为北京时间，最终面试时间以实际通知为准，面试通知将以邮件形式发送至网申邮箱'
				}

			}
		}
	}
	onGiveup = (e)=>{
		const self = this
		e?.target?.blur();
		Modal.confirm({
			title: '放弃面试',
			content: '放弃面试后，您的应聘流程将发生变化。根据不同部门、岗位的情况，可能会终止流程，确认要放弃本次面试吗？',
			okText: '确定',
			okType: 'danger',
			cancelText: '取消',
			autoFocusButton: null,
			onOk() {
				self.setState({
					activeId: "0000",
				}, ()=>{
					self.onSubmit()
				});
			},
			onCancel() {
				// console.log('Cancel');
			},
		})
	}
	onModalClose = ()=>{
		if(this.state.submitStatus){
			this.reloadPage()
		}else{
			this.props.onCancel()
		}
	}
	render() {
		const {
			checkList,
			submitStatus,
			isActivity,
			canSubmitAppointment,
		} = this.state;
		return (
			<Modal
				centered={true}
				maskClosable={false}
				width={!submitStatus ? 780 : 500}
				visible={true}
				bodyStyle={{ padding: 0 }}
				title={ this.getText('title') }
				onOk={this.onSubmit}
				onCancel={this.onModalClose}
				footer={[
					<>
						{!submitStatus && <Button key="giveup" className={styles.giveupBt} onClick={this.onGiveup}>
								{"放弃面试"}
							</Button>}
						{canSubmitAppointment && (
							<Button key="cancel" onClick={this.handleCancel}>
								{!submitStatus ? "取消" : "修改"}
							</Button>
						)}
					</>,
					<Button key="ok" type="primary" onClick={this.onSubmit} >
						{submitStatus ? "关闭" : "确认"}
					</Button>,
				]}
			>
				<>
					{!submitStatus ? (
						<div className={styles.intentionModalWrap}>
							<div className={styles.headerWrap}>
								<Icon type="exclamation-circle" className={styles.titleIcon} />
								<span>{this.getText('tip')}</span>
							</div>
							<div className={styles.contentWrap}>
								{checkList.map((item, index) => {
									const disabled = item.capacity <= item.capacityUsed;
									return (
										<div
											className={`${styles.optionWrap} ${
												this.state.activeId == item.id
													? styles.optionActiveWrap
													: ""
											} ${disabled ? styles.optionDisableWrap : ""}`}
											key={index}
											onClick={() => {
												!disabled &&
													this.setState({
														activeId: item.id,
													});
											}}
										>
											{this.getTempTIme(
												item.appointmentDateStart,
												item.appointmentDateEnd
											)}
											{disabled && "已满"}
										</div>
									);
								})}
								{/* <div
									className={`${styles.optionWrap} ${
										this.state.activeId == "0000" ? styles.optionActiveWrap : ""
									}`}
									style={{ padding: "18px 80px" }}
									onClick={() => {
										this.setState({
											activeId: "0000",
										});
									}}
								>
									放弃面试
								</div> */}
							</div>
						</div>
					) : (
						<div className={styles.intentionModalWrap}>
							<div className={styles.headerStatusWrap}>
								<img src="https://img13.360buyimg.com/imagetools/jfs/t1/160997/31/38372/11823/64be783aF7a3a8452/a2b4186f1814b1e6.png" />
								<div className={styles.titleWrap}>意向时间选择成功</div>
								<div className={styles.subTitleWrap}>
									{this.getText('tip')}
								</div>
							</div>
							<div className={styles.contentStatusWrap}>
								<div className={styles.contentLabelWrap}>
									<span>姓名:</span>
									{this.state.userName}
								</div>
								<div className={styles.contentLabelWrap}>
									<span>意向时间:</span>
									{this.getSelectTime()}
								</div>
								{
									isActivity && <div className={styles.contentLabelWrap}>
									<span>面试地点及形式:</span>
									请及时关注后续邮件通知
								</div>
								}
							</div>
						</div>
					)}
				</>
			</Modal>
		);
	}
}
