import { connect } from "dva";
import React from "react";
import {
	Button,
	Col,
	Form,
	Input,
	message,
	Modal as pcModal,
	Radio,
	Row,
	Select,
} from "antd";
import styles from "./index.less";
import { letterCheck, letterTimeOut } from "~/assets/index";
import {
	AcceptActivate,
	AcceptLetter,
	GetActivate,
	GetLetter,
	GetLetterTemplate,
	HasActivate,
	RejectActivate,
	RejectLetter,
	ValidIfEntry,
	FetchLog
} from "~/apis";
import TextArea from "antd/es/input/TextArea";
import { Entry, EntryMobile } from "~/global";
import { Modal as mobileModal } from "antd-mobile";
import DeliverPc from './DeliverPc'
import DeliverH5 from './DeliverH5'
import DeliverDetail from './DeliverDetail'
import { UNLIMIT } from "../../components/PositionTagSelect/index"

const alert = mobileModal.alert;

import { activateBackground, activateOne, activateTwo } from "~/assets";

const mapProps = ({ g: { entryType, hadEntry, defaultCode } }) => {
	return {
		entryType,
		hadEntry,
		defaultCode,
	};
};
const mapActions = null;

const activateEnum = [
	{
		code: "ACTIVATE_YES",
		codeNum: 1,
		name: "已激活",
	},
	{
		code: "ACTIVATE_NO",
		codeNum: 2,
		name: "未激活",
	},
	{
		code: "ACTIVATE_EXPIRE",
		codeNum: 3,
		name: "失效",
	},
	{
		code: "ACTIVATE_DEFAULT",
		codeNum: 0,
		name: "未操作",
	},
	{
		code: "ACTIVATE_NULL",
		codeNum: -1,
		name: "激活信息不存在",
	},
	{
		code: "ACTIVATE_NO_ACCESS",
		codeNum: 99,
		name: "无权访问",
	},
];

const refuseReason = [
	{
		label: "薪酬",
		value: "01",
	},
	{
		label: "户口",
		value: "02",
	},
	{
		label: "工作地点",
		value: "03",
	},
	{
		label: "工作内容",
		value: "04",
	},
	{
		label: "公司平台",
		value: "05",
	},
	{
		label: "升学",
		value: "06",
	},
	{
		label: "已考取公务员",
		value: "07",
	},
	{
		label: "家庭原因",
		value: "10",
	},
	{
		label: "其他",
		value: "08",
	},
];
@connect(
	mapProps,
	mapActions
)
class Activation extends React.PureComponent {
	constructor(props) {
		super(props);
		this.state = {
			PC: true,
			workCityList: [],
			activateResult: true,
			modifyDelivery:true,
			modifyFirstReqName:'',
			firstCity: undefined,
			secondCity: undefined,
			thirdCity: undefined,
			positionName: "",
			activateId: "",
			activateStatus: "",
			data: undefined,
			windowHeight: window.innerHeight,
			windowWidth: window.innerWidth,
			notExistCity: [],
			refuseReasonChecked: {},
			checkQuestionData:null
		};
	}

	componentDidMount() {
		var usePC = false;

		// 设置使用设备
		if (
			navigator.userAgent.match(/Android/i) ||
			navigator.userAgent.match(/webOS/i) ||
			navigator.userAgent.match(/iPhone/i) ||
			navigator.userAgent.match(/iPod/i) ||
			navigator.userAgent.match(/BlackBerry/i) ||
			navigator.userAgent.match(/Windows Phone/i)
		) {
			this.setState({ PC: false });
			usePC = false;
		} else {
			this.setState({ PC: true });
			usePC = true;
		}
		this.setState({ PC: usePC });
		ValidIfEntry().then((res) => {
			if (!res || res == "") {
				if (!usePC) {
					EntryMobile();
				} else {
					Entry();
				}
			} else {
				var search = this.props.location.search;
				// 此处链接中只有一个参数
				var split = search.split("activateId=");
				if (split && split.length == 2) {
					HasActivate({ activateId: split[split.length - 1] }).then((res) => {
						if (res && res.body && res.body.success) {
							this.setState({
								activateStatus: res.body.message,
								activateResult:
									res.body.message == "ACTIVATE_NO" ? false : true,
							});
							if (
								res.body.message == "ACTIVATE_YES" ||
								res.body.message == "ACTIVATE_NO" ||
								res.body.message == "ACTIVATE_DEFAULT"
							) {
								GetActivate({ activateId: split[split.length - 1] }).then(
									(res) => {
										if (res && res.success && res.body && res.body.data) {
											const {refuseReasonType='',refuseReason='',id='',modifyDelivery,modifyFirstReqName} = res.body.data
											FetchLog({sourceType:'CAMPUS-ACTIVATION',businessId:id})
											const refuseReasonChecked = {
												value:refuseReasonType,
												label:refuseReason,
												dsc:refuseReasonType==='08'?refuseReason:'',
											}
											let notExistCityTemp = [];
											// var workCityList = res.body.data.workCityList;
											var data = res.body.data;
											// var first = workCityList.find(
											// 	(item) => item.workCity == data.firstHopeCity
											// );
											// var second = workCityList.find(
											// 	(item) => item.workCity == data.secondHopeCity
											// );
											// var third = workCityList.find(
											// 	(item) => item.workCity == data.thirdHopeCity
											// );
											// if (data.firstHopeCity && !first) {
											// 	notExistCityTemp.push(first);
											// }
											// if (data.secondHopeCity && !second) {
											// 	notExistCityTemp.push(second);
											// }
											// if (data.thirdHopeCity && !third) {
											// 	notExistCityTemp.push(third);
											// }
											this.setState({
												// workCityList: res.body.data.workCityList,
												modifyDelivery,
												modifyFirstReqName,
												positionName: res.body.data.reqName,
												activateId: split[split.length - 1],
												data: res.body.data,
												refuseReasonChecked,
												firstCity:
													notExistCityTemp.length == 0
														? data.firstHopeCity
														: undefined,
												secondCity:
													notExistCityTemp.length == 0
														? data.secondHopeCity
														: undefined,
												thirdCity:
													notExistCityTemp.length == 0
														? data.thirdHopeCity
														: undefined,
												notExistCity: notExistCityTemp,
											});
										}
									}
								);
							}
						} else {
							this.setState({ activateStatus: "ACTIVATE_NULL" });
						}
					});
				} else {
					this.setState({ activateStatus: "ACTIVATE_NULL" });
				}
			}
		});

		window.addEventListener("resize", () => {
			this.setState({
				windowHeight: window.innerHeight,
				windowWidth: window.innerWidth,
			});
		});
	}

	componentWillUnmount() {
		window.removeEventListener("resize", () => {
			this.setState({
				windowHeight: window.innerHeight,
				windowWidth: window.innerWidth,
			});
		});
	}
	questionBack = (checkQuestionData)=>{
		this.setState({checkQuestionData})
	}
	chooseActivate = (result) => {
		this.setState({ activateResult: result });
	};

	chooseFirst = (value) => {
		this.setState({ firstCity: value });
	};

	chooseSecond = (value) => {
		this.setState({ secondCity: value });
	};

	chooseThird = (value) => {
		this.setState({ thirdCity: value });
	};

	refuseReasonChange = (value) => {
		const { refuseReasonChecked } = this.state;
		this.setState({
			refuseReasonChecked: { ...refuseReasonChecked, ...value },
		});
	};

	confirm = () => {
		const { PC, activateResult,refuseReasonChecked,checkQuestionData } = this.state;
		
		if(!activateResult&&refuseReasonChecked?.value==='08'&&refuseReasonChecked.dsc===''){
			return;
		}
		if (activateResult && !checkQuestionData()) {
			return;
		} else {
			PC
				? pcModal.confirm({
						title: "提示",
						content: "一旦提交不可修改，请仔细确认提交结果",
						okText: "确认",
						cancelText: "取消",
						onOk: () => {
							this.submit();
						},
				  })
				: alert("提示", "一旦提交不可修改，请仔细确认提交结果", [
						{ text: "取消" },
						{ text: "确认", onPress: () => this.submit() },
				  ]);
		}
	};

	submit = () => {
		const {
			activateResult,
			data,
			activateId,
			checkQuestionData
		} = this.state;
		if (activateResult) {
			const {
				hopeCity,
				hopeCityCode,
				secondHopeCity,
				secondHopeCityCode,
				thirdHopeCity,
				thirdHopeCityCode,
				intentionalBusiness,
				interviewPlace,
				introductionCode,
				publishId,
				firstReqId,
				secondReqId,
				internshipBeginDate,
				internshipDays,
				workWeeklyDays,
				selectedPositionTags,
				selectedPositionTagsAdjustment,
				reqTagList = [],
        		reqTagListAdjust = []
			} = checkQuestionData()

			
			const param = {
				activateId:encodeURI(activateId),
				deliveryRecordId:data.deliveryRecordId,
				modifyFirstHopeCity:hopeCity,
				modifyFirstHopeCityCode:hopeCityCode,
				modifySecondHopeCity:secondHopeCity,
				modifySecondHopeCityCode:secondHopeCityCode,
				modifyThirdHopeCity:thirdHopeCity,
				modifyThirdHopeCityCode:thirdHopeCityCode,
				modifyFirstReqId:firstReqId,
				modifySecondReqId:secondReqId,
				modifyExpectIndustry:intentionalBusiness,
				modifyInterviewCity:interviewPlace?.label,
				modifyInterviewCityCode:interviewPlace?.key,
				modifyIntroductionCode:introductionCode,
				// modifyIsAdjust:'0','1' < secondReqId,
				modifyInternshipBeginDate:internshipBeginDate,
				modifyInternshipDays:internshipDays,
				modifyWorkWeeklyDays:workWeeklyDays,
				publishId:publishId,
				// deliverySource:'CAMPUS',
			}
			// 已停用标签
            const invalidTags = []
            // 处理当前岗位职位意向标签
            if(selectedPositionTags && selectedPositionTags.length > 0){
              param.modifyFirstChoiceTagCodeList = selectedPositionTags.filter(item => {
                const target = reqTagList.find(_item => _item.tagCode === item)
                if((target && target.activated) || item === UNLIMIT){
                    return true
                }else{
                    target?.tagName && invalidTags.push(target?.tagName)
                    return false
                }
              })
            }
            // 调剂岗位职位意向标签
            if(selectedPositionTagsAdjustment && selectedPositionTagsAdjustment.length > 0){
              param.modifySecondChoiceTagCodeList = selectedPositionTagsAdjustment.filter(item => {
                const target = reqTagListAdjust.find(_item => _item.tagCode === item)
                if((target && target.activated) || item === UNLIMIT){
                    return true
                }else{
                    target?.tagName && invalidTags.push(target?.tagName)
                    return false
                }
              })
            }
			
			// return;
			AcceptActivate(param).then((res) => {
				if (res && res.body && res.body.success) {
					if(invalidTags.length > 0){
						message.success(`确认成功，已为你移除已停用的职位意向标签：${invalidTags.join('、')}`)
					}else{
						message.success("确认成功")
					}
					this.setState({ activateStatus: "ACTIVATE_YES", data: data });
					window.location.reload()
				} else {
					message.error(
						res && res.body && res.body.message
							? res.body.message
							: "系统异常"
					);
				}
			});
		} else {
			const { refuseReasonChecked } = this.state;
			RejectActivate({
				activateId: activateId,
				refuseReasonType: refuseReasonChecked?.value,
				refuseReason:
					refuseReasonChecked?.value === "08"
						? refuseReasonChecked?.dsc
						: refuseReasonChecked?.label,
			}).then((res) => {
				if (res && res.body && res.body.success) {
					message.success("拒绝成功");
					this.setState({ activateStatus: "ACTIVATE_NO", data: data });
				} else {
					message.error(res.body.message || "操作失败");
				}
			});
		}
	};

	getContent = () => {
		const {
			workCityList,
			activateResult,
			firstCity,
			secondCity,
			thirdCity,
			positionName,
			activateStatus,
			data,
			PC,
			windowHeight,
			windowWidth,
			notExistCity,
			refuseReasonChecked,
			modifyDelivery,
			modifyFirstReqName
		} = this.state;
		let errorMsg = "";
		if (!activateStatus || activateStatus == "") {
			return <div></div>;
		}

		if (activateStatus == "ACTIVATE_EXPIRE") {
			errorMsg = "链接已失效，无法访问，若有需要请联系campus@jd.com";
		} else if (activateStatus == "ACTIVATE_NULL") {
			errorMsg = "链接已失效，无法访问，若有需要请联系 campus@jd.com";
		} else if (activateStatus == "ACTIVATE_NO_ACCESS") {
			errorMsg =
				"本次登录账号与您在京东校园招聘网站的登录账号不一致，请重新输入";
		}

		if (errorMsg && errorMsg.length > 0) {
			return (
				<>
					<div className={styles.timeout}>
						<img src={letterTimeOut} className={styles.imgSize}></img>
						<div>{errorMsg}</div>
					</div>
				</>
			);
		}

		// // 已经选择的城市不能再次选择
		// let filterWorkCityList = [];
		// for (let i = 0; i < workCityList.length; i++) {
		// 	if (
		// 		workCityList[i].workCity != firstCity &&
		// 		workCityList[i].workCity != secondCity &&
		// 		workCityList[i].workCity != thirdCity
		// 	) {
		// 		filterWorkCityList.push(workCityList[i]);
		// 	}
		// }
		let canChoose = false;
		let accept = false;
		if (activateStatus == "ACTIVATE_DEFAULT") {
			canChoose = true;
		}
		if (activateStatus == "ACTIVATE_YES") {
			accept = true;
		}
		return (
			<div style={{ height: windowHeight - 45 }}>
				<div
					style={{ textAlign: "center" }}
					className={PC ? styles.titleBanner : styles.mobileTitleBanner}
				>
					<div className={styles.titleBannerImg}>
						<img
							src={activateBackground}
							style={PC ? {} : { width: windowWidth * 0.9 }}
						/>
					</div>
					<div className={styles.titleBannerContent}>
						<div>【京东校招】{!!data && data.planName} 求职意向调研</div>
						<div style={PC ? {} : { width: windowWidth * 0.9,padding:'0 15px' }}>
							{canChoose
								? "京东校招计划火热进行中，若您仍期待入职京东，JOY会尽快将简历推荐给面试官；若您已不考虑，此后会减少对您的打扰。"
								: accept
								? "您已经确认了补录意向"
								: "您已经拒绝了补录意向"}
						</div>
					</div>
				</div>
				<div
					style={{
						minHeight: windowHeight - 165,
						boxShadow: "1px 10px 50px rgb(8 21 49 / 5%)",
						width: PC ? null : windowWidth * 0.9,
					}}
					className={PC ? styles.PC : styles.mobile}
				>
					<div></div>
					<div></div>
					<div className={styles.unRequiredWrap}>
						<div className={styles.questionTitle}>
							<span className={styles.required}>*</span>
							<img
								src={activateOne}
								style={{ marginRight: "8px" }}
								height="16px"
								width="18px"
							/>
							你是否考虑继续应聘京东岗位
						</div>
						<div className={styles.questionBody}>
							<div className={styles.radioWrap}>
								<Radio
									value={1}
									checked={activateResult}
									onClick={() => {
										this.chooseActivate(true);
									}}
									disabled={!canChoose}
								>
									是，我还会考虑
								</Radio>
							</div>
							<div className={styles.radioWrap}>
								<Radio
									value={2}
									checked={!activateResult}
									onClick={() => {
										this.chooseActivate(false);
									}}
									disabled={!canChoose}
								>
									否，已经有其他心仪选择
								</Radio>
							</div>
						</div>
					</div>

					<div
						style={{
							display: activateResult&&(modifyFirstReqName||(canChoose&&modifyDelivery)) ? "" : "none",
							paddingLeft:'15px',
							marginBottom: 10,
						}}
					>
					<div>
							<div className={styles.questionTitle}>
							<img
								src={activateTwo}
								style={{ marginRight: "8px" }}
								height="16px"
								width="18px"
							/>
							修改投递岗位
							{
								canChoose&&<div style={{color:'#999',fontSize:'12px',paddingTop:'8px'}}>
									你投递的职位是
										{data&&<>
											<b style={{color:'#111',padding:'0 4px'}}>{data.firstReqName}</b>，
											{
												data.secondReqName&&<>
												接受调剂的职位是<b style={{color:'#111',padding:'0 4px'}}>{data.secondReqName}</b>，
												</>
											}
										</>
										}
										如需修改投递信息，请在下方进行变更
									</div>
							}
						</div>
						<div className={styles.questionBody}>
							{
								data?canChoose?
								<DeliverPc data={data||{}}  isPc={this.state.PC} questionBack={this.questionBack}/>:
								<DeliverDetail data={data||{}}   isPc={this.state.PC}/>:''
							}
						</div>
					</div>
						{/* <div className={styles.questionTitle}>
							<div className={styles.necessary}>*</div>
							<img
								src={activateTwo}
								style={{ marginRight: "8px" }}
								height="16px"
								width="18px"
							/>
							你投递的岗位是 {positionName} ，可修改志愿城市
						</div>
						<div className={styles.questionBody}>
							{canChoose && notExistCity && notExistCity.length > 0 && data && (
								<div style={{ fontSize: "10px", color: "red" }}>
									由于您之前选择的志愿城市需求已满，需重新选择
								</div>
							)}
							{workCityList && workCityList.length >= 1 && (
								<div>
									<div>第一志愿</div>
									<div>
										<Select
											onChange={(value) => {
												this.chooseFirst(value);
											}}
											allowClear={true}
											disabled={!canChoose}
											defaultValue={
												!canChoose
													? data.modifyFirstHopeCity
													: notExistCity.length == 0
													? data.firstHopeCity
														? data.firstHopeCity
														: undefined
													: undefined
											}
											dropdownStyle={{ maxHeight: "111px", overflow: "scroll" }}
										>
											{filterWorkCityList &&
												filterWorkCityList.map((item) => (
													<Select.Option value={item.workCity}>
														{item.workCity}
													</Select.Option>
												))}
										</Select>
									</div>
								</div>
							)}
							{workCityList && workCityList.length >= 2 && (
								<div>
									<div>第二志愿</div>
									<div>
										<Select
											onChange={(value) => {
												this.chooseSecond(value);
											}}
											allowClear={true}
											disabled={!canChoose}
											defaultValue={
												!canChoose
													? data.modifySecondHopeCity
													: notExistCity.length == 0
													? data.secondHopeCity
														? data.secondHopeCity
														: undefined
													: undefined
											}
											dropdownStyle={{ maxHeight: "111px", overflow: "scroll" }}
										>
											{filterWorkCityList &&
												filterWorkCityList.map((item) => (
													<Select.Option value={item.workCity}>
														{item.workCity}
													</Select.Option>
												))}
										</Select>
									</div>
								</div>
							)}
							{workCityList && workCityList.length >= 3 && (
								<div>
									<div>第三志愿</div>
									<div>
										<Select
											onChange={(value) => {
												this.chooseThird(value);
											}}
											allowClear={true}
											disabled={!canChoose}
											defaultValue={
												!canChoose
													? data.modifyThirdHopeCity
													: notExistCity.length == 0
													? data.thirdHopeCity
														? data.thirdHopeCity
														: undefined
													: undefined
											}
											dropdownStyle={{ maxHeight: "111px", overflow: "scroll" }}
										>
											{filterWorkCityList &&
												filterWorkCityList.map((item) => (
													<Select.Option value={item.workCity}>
														{item.workCity}
													</Select.Option>
												))}
										</Select>
									</div>
								</div>
							)}
						</div> */}
					</div>

					<div
						className={styles.unRequiredWrap}
						style={{
							display: !activateResult ? "" : "none",
						}}
					>
						<div className={styles.questionTitle}>
							<img
								src={activateTwo}
								style={{ marginRight: "8px" }}
								height="16px"
								width="18px"
							/>
							不考虑继续应聘的原因是
						</div>
						<div className={styles.questionBody}>
							{refuseReason.map((item) => {
								return (
									<div key={item.value} className={styles.radioWrap}>
										<Radio
											value={item.value}
											checked={refuseReasonChecked.value === item.value}
											onClick={() => {
												this.refuseReasonChange(item);
											}}
											disabled={!canChoose}
										>
											{item.label}
											
										</Radio>
										{item.value === "08" &&
												refuseReasonChecked.value === "08" && (
														<div className={refuseReasonChecked.dsc?`${styles.errorWrap}`:`${styles.errorWrap} ${styles.errorWrapShow}`}>
															<TextArea
																style={{ height: '127px',marginTop:'15px'}}
																maxLength={500}
																disabled={!canChoose}
																defaultValue={refuseReasonChecked.dsc}
																onChange={(e) => {
																	this.refuseReasonChange({ dsc: e.target.value });
																}}
															/>
															<div className={styles.errorTips}>
																如选其他，原因为必填项
															</div>
														</div>
												)}
									</div>
								);
							})}
						</div>
					</div>

					{canChoose ? (
						<div className={styles.footerWrap}>
							<Button onClick={this.confirm}>提交</Button>
						</div>
					) : null}
				</div>
			</div>
		);
	};

	render() {
		return (
			<>
				<div
					style={{
						height: this.state.windowHeight - 45,
						alignItems: "center",
						display: "flex",
						justifyContent: "center",
					}}
				>
					{this.getContent()}
				</div>
			</>
		);
	}
}

export default Activation;
