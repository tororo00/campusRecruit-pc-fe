import React from "react";
import styles from "./index.less";
import {
	Modal,
	message,
	Select,
	Input,
	Checkbox,
	Icon,
	Button,
	Tooltip,
} from "antd";
const { Option } = Select;
import debounce from "lodash/debounce";
import OwnSelect from "~/components/OwnSelect";
import { transferCity } from "~/global";

import {
	GetPosDetail,
	CollectPosition,
	CancelCollect,
	DeliverPos,
	GetPositionList,
	GetFilterDict,
	GetDetailAndRecord,
	checkReqWhitelist,
	UpdateDeliverPos,
} from "~/apis";
import { convertProvinceCity } from "~/utils";
const tempList = [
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
class DeliverH5 extends React.PureComponent {
	constructor(props) {
		super(props);
		console.log(1, props);
		const { data } = props;
		this.state = {
			data,
			reqId: "",
			codeValue: "",
			interviewValue: "",
			interviewList: tempList, // 面试地点
			deliverPostionList: [], // 岗位列表Select选项
			workCodeList: [],
			selectOpen: false,
			bgOpen: false,
			deliverPostionRawList: [], // 选择岗位列表
			deliverPostionList: [], // 岗位列表Select选项
			originReqId: data.reqId, // 编辑时原始岗位的id
			originPlanId: data.planId, // 编辑是原始岗位的planid
			info: {}, // 岗位信息
			positionId: "", // 岗位ID
			selected: {
				workCodeList: [], // 用户选择的工作城市列表
				bgCode: [], // 用户选择的业务单元列表
				interviewPlace: "", // 用户选择的面试地点
			},
			codeValue: "", //内推码
			adjust: false, // 是否职位调剂
			secondReqId: "", // 选择的职位调剂岗位id
			positionList: [], // 可调剂职位列表
			positionTotal: 0, // 可调剂职位数量
			positionIndex: 0, // 可调剂职位页码 0 ==> 只显示第一页，可搜索
			selectFocus: false,
			selectOpen: false, // 工作地点的select是否打开了
			workCityListLength: [], // 当前选中的工作地点的数组长度
			bgOpen: false, // 业务单元的select是否打开了
			showSecondReqId: true, // 是否展示第二志愿的选择框
			fastestArrivalTime: "", // 最快到岗时间
			internshipDuration: "", //可实习时长
			attendanceDays: "", // 出勤天数
			arrivalTimeList: [], // 最快到岗时间选项
			attendDaysList: [], // 可出席天数选项
			interTimeList: [], // 可实习时长选项
			isYoungPlan: false, // 是否是Young
			showWhiteListTip: "", // 编辑时候是否展示进入面试环节提示
		};
		this.searchPosition = debounce(this.searchPosition, 800);
	}
	questionValueChange = (value) => {
		console.log("------", value);
		this.setState({ ...value });
	};

	// 重置
	reset = (info) => {
		// 重置state
		this.setState({
			selected: {
				workCodeList: [],
				bgCode: [],
				interviewPlace: "",
			},
			secondReqId: "",
			positionList: [],
			selectOpen: false,
			workCityListLength: 0,
			bgOpen: false,
			adjust: false,
			showSecondReqId: true,
			fastestArrivalTime: "",
			internshipDuration: "",
			attendanceDays: "",
			arrivalTimeList: [],
			attendDaysList: [],
			interTimeList: [],
		});

		// 重新以新的职位初始化表单数据
		this.dealData(info);
	};

	// 编辑时候会选择职位
	handleSelectPosition(id) {
		const { deliverPostionRawList, info } = this.state;
		if (id === info.reqId) return;
		const targetPosition = deliverPostionRawList.find(
			(item) => item.reqId === id
		);
		GetPosDetail({ id: targetPosition.publishId }).then((res) => {
			if (res && res.success && res.body) {
				this.reset(res.body);
				this.checkWhiteList(res.body);
			} else if (res && !res.success && res.body && res.body.message) {
				message.error(res.body.message, 3);
			} else {
				message.error("该职位已下线", 3);
			}
		});
	}

	// 编辑的时候会检查是否有笔试，有笔试的会给与提示
	checkWhiteList(positionInfo, isSecond) {
		if (!this.props.isEdit) return;
		const { editDeliverInfo } = this.props;
		const params = {
			deliveryRecordId: editDeliverInfo.id,
			publishId: positionInfo.publishId,
		};
		if (isSecond) {
			params.publishId = this.state.info.publishId;
			params.secondReqId = positionInfo.reqId;
		}
		checkReqWhitelist(params).then((res) => {
			if (res && !res.success && res.body) {
				// 需要提示
				this.setState({ showWhiteListTip: res.body.message });
			} else {
				this.setState({ showWhiteListTip: "" });
			}
		});
	}

	// 编辑回填数据
	fillFormData = () => {
		const { deliveryParam } = this.state.info;
		if (!this.props.isEdit || !deliveryParam) return;
		const {
			hopeCityCode,
			secondHopeCityCode,
			thirdHopeCityCode,
			intentionalBusiness,
			interviewPlace,
			fastestArrivalTime = "", // todo
			internshipDuration = "", // todo
			attendanceDays = "", // todo
			secondReqId,
		} = deliveryParam;
		const workCodeList = [
			hopeCityCode,
			secondHopeCityCode,
			thirdHopeCityCode,
		].filter(Boolean);
		this.setState({
			selected: {
				workCodeList,
				bgCode: [intentionalBusiness],
				interviewPlace: interviewPlace,
			},
			workCityListLength: workCodeList.length,
			fastestArrivalTime,
			internshipDuration,
			attendanceDays,
			secondReqId,
		});
	};

	// 数据处理
	dealData = (res) => {
		const planId = res.planId || "79";
		//isYoungPlan是否新计划
		if (res.showInternshipDelivery) {
			this.getFilterDict(planId);
			this.setState({
				isYoungPlan: true,
			});
		} else {
			this.setState({
				isYoungPlan: false,
			});
		}
		res.address = [];
		res.addressCode = [];
		res.bgDicts = [];
		res.bgList = [];
		res.interviewList = [];
		if (res.requirementVoList && res.requirementVoList.length) {
			res.requirementVoList.forEach((require) => {
				if (require.workCity && res.address.indexOf(require.workCity) < 0) {
					res.address.push(require.workCity);
					res.addressCode.push({
						label: require.workCity,
						value: require.workCityCode,
					});
				}
				if (require.positionBg && res.bgList.indexOf(require.positionBg) < 0) {
					res.bgList.push(require.positionBg);
					res.bgDicts.push({
						label: require.positionBg,
						value: require.positionBg,
					});
				}
				// if (require.interviewCityCode
				//     && !res.interviewList.find(item => item.label == require.interviewCity
				//         || item.value == require.interviewCityCode)) {
				//     res.interviewList.push({label: require.interviewCity, value: require.interviewCityCode})
				// }
			});
			res.address = transferCity(res.address.join("/"));
		} else {
			res.requirementVoList = [];
		}
		const hasSelectedCity = this.props.data?.workCity;
		const hasIncludes =
			hasSelectedCity &&
			res?.addressCode?.find((item) => item.value == hasSelectedCity);
		if (hasSelectedCity && hasIncludes) {
			this.onCityChange([hasSelectedCity]);
		}
		GetPositionList({
			pageSize: 100,
			pageIndex: 0,
			planIdList: [res.planId],
			type: "present",
		}).then((res2) => {
			let temp = [];
			for (let i = 0; i < res2.items.length; i++) {
				if (
					res2.items[i].reqId != res.reqId &&
					res2.items[i].reqId !== this.state.originReqId
				) {
					temp.push({
						id: res2.items[i].reqId,
						name: res2.items[i].positionName,
						raw: res2.items[i],
					});
				}
			}
			this.setState(
				{
					positionList: temp,
					positionTotal: res2.totalNumber - 1,
					showSecondReqId: res.adjustReq,
				},
				() => {
					// 回填数据 编辑重新开发，无需回填数据
					// if (this.props.isEdit) this.fillFormData();
				}
			);
		});
		console.log(4444, res);
		this.setState({
			info: res,
			fastestArrivalTime: res.internshipBeginDate,
			internshipDuration: res.internshipDays,
			attendanceDays: res.workWeeklyDays
				? res.workWeeklyDays + ""
				: res.workWeeklyDays,
		});
	};

	componentDidMount() {
		// 编辑的时候 数据为空 由用户选择岗位
		if (!this.props.isEdit) this.dealData(this.props.data);
	}

	// 获取筛选条件
	getFilterDict = (planId) => {
		Promise.all([
			GetFilterDict("getEarliestArrivalTimeList", planId)(),
			GetFilterDict("getInternshipDaysList", planId)(),
			GetFilterDict("getWorkWeeklyDaysList ", planId)(),
		])
			.then((res) => {
				this.setState({
					arrivalTimeList: res[0].data,
					interTimeList: res[1].data,
					attendDaysList: res[2].data,
				});
			})
			.catch((e) => {
				console.log(e);
			});
	};

	// 获取职位列表
	getInterviewList = (workCodeList, bgList) => {
		if (bgList.length == 0 || workCodeList.length == 0) {
			return;
		}
		let all = bgList.length > 0 && bgList[0] == "不限";
		let tempInterviewList = [];
		let tempInterviewCodeList = [];
		var info1 = this.state.info;
		this.state.info.requirementVoList.forEach((item) => {
			let temp = workCodeList.find((workCode) => workCode == item.workCityCode);
			let tempBg = bgList.find((bg) => item.positionBg == bg);
			if (
				temp &&
				(all || tempBg) &&
				tempInterviewCodeList.indexOf(item.interviewCityCode) < 0
			) {
				tempInterviewCodeList.push(item.interviewCityCode);
				tempInterviewList.push({
					label: item.interviewCity,
					value: item.interviewCityCode,
				});
			}
		});

		info1.interviewList = tempInterviewList;
		var find = tempInterviewCodeList.find(
			(c) => c == this.state.selected.interviewPlace
		);
		if (!find) {
			this.setState({
				selected: { ...this.state.selected, interviewPlace: "" },
				info: info1,
			});
		} else {
			this.setState({
				info: info1,
			});
		}
	};

	// 获取城市列表
	getWorkCityList = (workCodeList) => {
		let addressCode = this.state.info.addressCode;
		let workCityList = [];
		if (workCodeList && workCodeList.length > 0) {
			for (let i = 0; i < workCodeList.length; i++) {
				var t = addressCode.find((item) => workCodeList[i] == item.value);
				if (t) {
					workCityList.push({
						value: workCodeList[i],
						label: t.label,
					});
				}
			}
			if (
				(workCodeList.length == 3 ||
					workCodeList.length == addressCode.length) &&
				this.state.workCityListLength != workCodeList.length &&
				addressCode.length != 0
			) {
				this.onCitySure(workCodeList);
				this.setState({ selectOpen: false });
			} else if (
				this.state.workCityListLength > workCityList.length &&
				!this.state.selectOpen
			) {
				this.onCitySure(workCodeList);
			}
		} else if (this.state.workCityListLength > 0 && !this.state.selectOpen) {
			this.onCitySure(workCodeList);
		}
		this.setState({ workCityListLength: workCityList.length });
		return workCityList;
	};

	hideSelect = () => {
		this.props.closeModal();
	};

	sureSelect = () => {
		const {
			selected: { workCodeList, bgCode, interviewPlace },
			codeValue,
			channelId,
			adjust,
			secondReqId,
		} = this.state;
		const {
			fastestArrivalTime = "",
			internshipDuration = "",
			attendanceDays = "",
			isYoungPlan = false,
		} = this.state;

		if (!workCodeList || workCodeList.length == 0) {
			message.error("请选择工作地点", 2);
		} else if (!bgCode || bgCode.length == 0) {
			message.error("请选择业务方向", 2);
		} else if (!interviewPlace) {
			message.error("请选择面试地点", 2);
		} else if (adjust && !secondReqId) {
			message.error("请选择调剂岗位", 2);
		} else if (isYoungPlan && !fastestArrivalTime) {
			message.error("请选择最快到岗实习时间", 2);
		} else if (isYoungPlan && !internshipDuration) {
			message.error("请选择可实习时长", 2);
		} else if (isYoungPlan && !attendanceDays) {
			message.error("请选择每周出勤天数", 2);
		} else {
			const {
				info: { publishId, addressCode },
				secondReqId,
			} = this.state;
			let tempBgCode = "";
			for (let i = 0; i < bgCode.length; i++) {
				if (i != bgCode.length - 1) {
					tempBgCode += bgCode[i] + ",";
				} else {
					tempBgCode += bgCode[i];
				}
			}
			let params = {
				internalChannelId: channelId || "",
				publishId: publishId,
				hopeCity: "",
				hopeCityCode: workCodeList[0], //期望城市code
				secondHopeCity: "",
				secondHopeCityCode: workCodeList.length > 1 ? workCodeList[1] : null,
				thirdHopeCity: "",
				thirdHopeCityCode: workCodeList.length > 2 ? workCodeList[2] : null,
				intentionalBusiness: tempBgCode,
				introductionCode: codeValue, //内推码
				interviewPlace: interviewPlace, //面试地点code
				secondReqId: secondReqId,
			};
			for (let i = 0; i < addressCode.length; i++) {
				if (addressCode[i].value == workCodeList[0]) {
					params.hopeCity = addressCode[i].label;
					continue;
				}
				if (
					workCodeList.length > 1 &&
					addressCode[i].value == workCodeList[1]
				) {
					params.secondHopeCity = addressCode[i].label;
					continue;
				}
				if (
					workCodeList.length > 2 &&
					addressCode[i].value == workCodeList[2]
				) {
					params.thirdHopeCity = addressCode[i].label;
					continue;
				}
			}
			this.hideSelect();
			// 新计划 提交增加参数逻辑
			if (this.state.isYoungPlan) {
				params.internshipBeginDate = fastestArrivalTime;
				params.internshipDays = internshipDuration;
				params.workWeeklyDays = attendanceDays;
				params.fetchRecordId = this.state.info?.fetchRecordId || "";
				params.thirdChannelName = this.state.info?.thirdChannelName || "";
			}
			if (this.props.isEdit)
				params.deliveryRecordId = this.props.editDeliverInfo.id;
			const api = this.props.isEdit ? UpdateDeliverPos : DeliverPos;
			api(params)
				.then((res) => {
					if (res && res.success) {
						message.success("投递成功");
						if (!this.props.isEdit) {
							router.push({
								pathname: "/deliverSuccess",
							});
						}
					} else if (res && res.body && res.body.message) {
						if (
							res.body.message.indexOf("教育背景") >= 0 ||
							res.body.message.indexOf("简历信息") >= 0
						) {
							confirm({
								title: res.body.message,
								content: "",
								okText: "去填写",
								okType: "danger",
								cancelText: "取消",
								autoFocusButton: null,
								onOk: () => {
									//跳转到我的简历页面
									router.push({
										pathname: "/resume",
										query: { type: this.props.entryType, from: encodeURIComponent(window.location.href) },
									});
								},
								onCancel() {
									// console.log('Cancel');
								},
							});
						} else if (res.body.message.indexOf("毕业时间") >= 0) {
							Modal.error({
								title: res.body.message,
								okType: "danger",
								cancelText: "取消",
								okText: "确定",
							});
						} else if (res.body.code == 307 || res.code == 307) {
							// https://passport.jd.com/new/login.aspx?ReturnUrl=
							window.location.href = res.body.message + window.location.href;
						} else {
							confirm({
								title: res.body.message,
								cancelText: "取消",
								okText: "确定",
								autoFocusButton: null,
							});
						}
					} else {
						message.error("投递失败", 2);
					}
				})
				.finally(() => {
					this.props.handleDeliverFinish?.();
				});
		}
	};

	changeCodeValue = (e) => {
		this.setState({ codeValue: e.target.value });
	};

	searchPosition = (e, type = "secondReq") => {
		if (e === "") return;
		const param = {
			pageIndex: 0,
			type: "present",
			positionName: e,
		};
		if (type === "secondReq") {
			param.planIdList = [this.state.info.planId];
		} else {
			// 编辑时候切换岗位，但所属岗位计划始终保持不变
			param.planIdList = this.state.originPlanId
				? [this.state.originPlanId]
				: [];
		}
		GetPositionList(param).then((res) => {
			let temp = [];
			res.items.forEach((item) => {
				if (
					item.reqId != this.state.info.reqId &&
					item.reqId !== this.state.originReqId
				) {
					temp.push({
						id: item.reqId,
						name: item.positionName,
						raw: item,
					});
				}
			});
			switch (type) {
				case "secondReq":
					this.setState({
						positionList: temp,
						positionTotal: res.totalNumber - 1,
					});
					break;
				case "resetDeliver":
					this.setState({
						deliverPostionList: temp,
						deliverPostionRawList: res.items,
					});
					break;
				default:
					break;
			}
		});
	};

	getBgHeight = (number) => {
		return { height: Math.floor(number / 4) * 30 + 73 };
	};

	onCitySure = (workCodeList) => {
		var info1 = this.state.info;
		var bgCode = this.state.selected.bgCode;
		var requirementVoList = info1.requirementVoList;
		const { selected } = this.state;
		let tempBgName = [];
		let tempBgDicts = [];
		if (workCodeList && workCodeList.length > 0) {
			requirementVoList.forEach((item) => {
				var t = workCodeList.find((c) => c == item.workCityCode);
				if (t && item.positionBg && tempBgName.indexOf(item.positionBg) < 0) {
					tempBgName.push(item.positionBg);
					tempBgDicts.push({ label: item.positionBg, value: item.positionBg });
				}
			});
		}

		var length = bgCode.length;
		for (let i = 0; i < length; i++) {
			var find = tempBgName.find((item) => item == bgCode[i]);
			if (!find && bgCode[0] != "不限") {
				bgCode.splice(i, 1);
				i--;
				length--;
			}
		}
		info1.bgDicts = tempBgDicts;
		this.setState({ selected: { ...selected, bgCode: bgCode }, info: info1 });
		if (workCodeList.length > 0 && bgCode.length > 0) {
			this.getInterviewList(workCodeList, bgCode);
		} else if (workCodeList.length == 0) {
			this.setState({
				selected: { ...selected, interviewPlace: "", bgCode: [] },
			});
		} else {
			this.setState({ selected: { ...selected, interviewPlace: "" } });
		}
	};

	onBgSure = (bgCode) => {
		const { selected } = this.state;
		var workCodeList = selected.workCodeList;
		if (bgCode.length > 0 && workCodeList.length > 0) {
			this.getInterviewList(workCodeList, bgCode);
		} else {
			this.setState({ selected: { ...selected, interviewPlace: "" } });
		}
	};

	onCityChange = (v) => {
		const { selected } = this.state;
		if (v.length > 3) {
			message.error("最多选择三个城市");
		} else {
			this.setState({
				selected: {
					...selected,
					workCodeList: v,
				},
			});
		}
	};

	onBgChange = (v) => {
		console.log(v);
		const { selected } = this.state;

		let flag = false;
		for (let i = 0; i < v.length; i++) {
			if (v[i] == "不限") {
				if (i == v.length - 1) {
					flag = true;
					v = ["不限"];
					this.setState({ bgOpen: false });
				} else {
					v.splice(i, 1);
				}
				break;
			}
		}
		var all = v.length == this.state.info.bgDicts.length && v.length != 0;
		if (all) {
			this.setState({ bgOpen: false });
		}
		var length = selected.bgCode.length;
		var length1 = v.length;
		if (
			((length > length1 || flag) && !this.state.bgOpen) ||
			(v[0] == "不限" && v.length == 1) ||
			all
		) {
			this.onBgSure(v);
		}
		if (v.length == 0) {
			this.setState({
				selected: {
					...selected,
					bgCode: v,
					interviewPlace: " ",
				},
			});
		} else {
			this.setState({
				selected: {
					...selected,
					bgCode: v,
				},
			});
		}
	};

	render() {
		let {
			deliverPostionList,
			deliverPostionRawList,
			originReqId,
			info: {
				positionName = "",
				addressCode = [],
				bgDicts = [],
				interviewList = [],
				reqId = "",
			},
			arrivalTimeList = [],
			attendDaysList = [],
			interTimeList = [],
		} = this.state;
		const {
			selected,
			codeValue,
			fastestArrivalTime,
			internshipDuration,
			attendanceDays,
		} = this.state;
		console.log(attendanceDays, "=========");
		let filterShi = [];
		addressCode.forEach((item) => {
			let label = convertProvinceCity(item.label);
			if (!filterShi.find((item) => item.label === label)) {
				filterShi.push({ label, value: item.value });
			}
		});
		const options = this.state.positionList.map((item, index) => (
			<Select.Option key={index} value={item.id}>
				{item.name}
			</Select.Option>
		));
		let interviewValue = this.state.selected.interviewPlace;
		// 在编辑，且没有选择岗位，此时工作地点禁用
		const waitToChoosePostion = reqId === "";

		return (
			<div className={styles.deliverH5Wrap}>
				<div className={styles.questionRowWrap}>
					<div className={styles.questionRowLabelWrap}>投递岗位</div>
					<div className={styles.questionRowValueWrap}>
						<Select
							placeholder="请输入关键字查询，并选择想要修改的岗位"
							style={{ width: "100%" }}
							onSelect={(e) => {
								this.handleSelectPosition(e);
							}}
							showSearch={true}
							onSearch={(e) => {
								this.searchPosition(e, "resetDeliver");
							}}
							filterOption={false}
							showArrow={false}
							options={deliverPostionList}
							value={reqId || undefined}
						>
							{deliverPostionList.map((opt) => (
								<Select.Option value={opt.id} key={opt.id}>
									{opt.name}
								</Select.Option>
							))}
						</Select>
					</div>
				</div>
				<div className={styles.questionRowWrap}>
					<div className={styles.questionRowLabelWrap}>期待工作地点：</div>
					<div className={styles.questionRowValueWrap}>
						<div
							onClick={(e) => {
								if (waitToChoosePostion) return;
								if (this.state.bgOpen) {
									this.onBgSure(this.state.selected.bgCode);
								}
								this.setState({ selectOpen: true, bgOpen: false });
							}}
							className={`${waitToChoosePostion ? "" : styles.noBorder}`}
						>
							<Select
								placeholder="请选择一至三个工作城市"
								style={{ width: "100%" }}
								onChange={(v) => this.onCityChange(v)}
								mode="multiple"
								disabled={waitToChoosePostion}
								value={this.state.selected.workCodeList}
								autoFocus={false}
								open={this.state.selectOpen}
							>
								{filterShi.map((item) => (
									<Option value={item.value}>{item.label}</Option>
								))}
							</Select>
							{!waitToChoosePostion && (
								<div
									className={styles.dndSelect}
									style={
										this.state.selectOpen
											? {
													boxShadow: "0 0 0 2px rgb(234 28 28 / 20%)",
													border: "1px solid red",
											  }
											: {}
									}
								>
									<OwnSelect
										dataList={this.getWorkCityList(
											this.state.selected.workCodeList
										)}
										changeDataList={(data) => {
											let temp = data.map((item) => item.value);
											const { selected } = this.state;
											this.setState({
												selected: { ...selected, workCodeList: temp },
											});
										}}
										isOpen={this.state.selectOpen}
									></OwnSelect>
								</div>
							)}
						</div>
						<p><Icon type="info" style={{
                                    background: "grey",
                                    color: "white",
                                    borderRadius: "50%",
                                    fontSize: "12px"
                                }}/>
                                    <span style={{color: "#aeaeae", fontSize: "12px"}}> 志愿顺序分先后，拖动将改变志愿顺序</span></p>
					</div>
				</div>
				<div className={styles.questionRowWrap}>
					<div className={styles.questionRowLabelWrap}>意向业务方向：</div>
					<div className={styles.questionRowValueWrap}>
						<div
							onClick={(e) => {
								e.stopPropagation();
								if (this.state.selectOpen) {
									this.onCitySure(this.state.selected.workCodeList);
								}
								if (
									!this.state.bgOpen &&
									!(
										!this.state.selected.workCodeList ||
										this.state.selected.workCodeList.length == 0
									)
								) {
									this.setState({ bgOpen: true, selectOpen: false });
								}
							}}
						>
							<Select
								placeholder="请选择业务方向"
								style={{ width: "100%" }}
								onChange={(v) => {
									this.onBgChange(v);
								}}
								disabled={
									!this.state.selected.workCodeList ||
									this.state.selected.workCodeList.length == 0
								}
								value={this.state.selected.bgCode}
								mode="multiple"
								open={this.state.bgOpen}
							>
								{bgDicts.length > 0 ? <Option value="不限">不限</Option> : null}
								{bgDicts.map((item) => (
									<Option value={item.value}>{item.label}</Option>
								))}
							</Select>
						</div>
					</div>
				</div>

				<div className={styles.questionRowWrap}>
					<div className={styles.questionRowLabelWrap}>期待面试地点：</div>
					<div className={styles.questionRowValueWrap}>
						<Select
							placeholder="请选择面试地点"
							style={{ width: "100%" }}
							onChange={(v) =>
								this.setState({
									selected: {
										...selected,
										interviewPlace: v,
									},
								})
							}
							disabled={
								!this.state.selected.bgCode ||
								this.state.selected.bgCode.length == 0 ||
								(!this.state.selected.workCodeList ||
									this.state.selected.workCodeLis == 0)
							}
							value={
								interviewValue ? (
									interviewValue
								) : (
									<span style={{ color: "#bfbfbf" }}> 请选择面试地点</span>
								)
							}
						>
							{interviewList.map((item) => (
								<Option value={item.value}>{item.label}</Option>
							))}
						</Select>
					</div>
				</div>
				<div className={styles.questionRowWrap}>
					<div className={styles.questionRowLabelWrap}>内推码：</div>
					<div className={styles.questionRowValueWrap}>
						<Input
							placeholder="选填"
							style={{ width: "100%" }}
							defaultValue={codeValue}
							onChange={this.changeCodeValue}
						/>
					</div>
				</div>
				{this.state.showSecondReqId && (
					<div className={styles.questionRowWrap}>
						<div className={styles.questionRowLabelWrap}>
							<Tooltip
								title={
									!this.state.positionList ||
									this.state.positionList.length == 0
										? `${
												waitToChoosePostion
													? ""
													: "当前计划下没有可供调剂的岗位"
										  }`
										: ""
								}
								placement="rightBottom"
							>
								<Checkbox
									onChange={(v) => {
										this.setState(
											{ adjust: v.target.checked, secondReqId: null },
											() => {
												if (!v.target.checked)
													this.checkWhiteList(this.state.info);
											}
										);
									}}
									disabled={
										!this.state.positionList ||
										this.state.positionList.length == 0
									}
								>
									接受职位调剂
								</Checkbox>
							</Tooltip>
						</div>
						<div className={styles.questionRowValueWrap}>
							{this.state.adjust ? (
								<Select
									placeholder="请选择"
									style={{ width: "70%" }}
									onSelect={(v) => {
										this.setState({ secondReqId: v });
										const target = this.state.positionList.find(
											(item) => item.id === v
										);
										this.checkWhiteList(target.raw, true);
									}}
									className={styles.ownSelect}
									showSearch={true}
									onSearch={(e) => {
										this.searchPosition(e);
									}}
									filterOption={false}
								>
									{options}
								</Select>
							) : null}
						</div>
					</div>
				)}
				{!this.state.isYoungPlan && (
					<>
						<div className={styles.questionRowSpace}>补充信息</div>
						<div className={styles.questionRowWrap}>
							<div className={styles.questionRowLabelWrap}>最快到岗时间：</div>
							<div className={styles.questionRowValueWrap}>
								<Select
									placeholder="最快到岗时间"
									style={{ width: "100%" }}
									onChange={(v) => this.setState({ fastestArrivalTime: v })}
									value={
										fastestArrivalTime ? (
											fastestArrivalTime
										) : (
											<span style={{ color: "#bfbfbf" }}>
												请选择最快到岗时间
											</span>
										)
									}
								>
									{arrivalTimeList.map((item) => {
										return (
											<Option value={item.dictName} key={item.dictCode}>
												{item.dictName}
											</Option>
										);
									})}
								</Select>
							</div>
						</div>

						<div className={styles.questionRowWrap}>
							<div className={styles.questionRowLabelWrap}>可实习时长：</div>
							<div className={styles.questionRowValueWrap}>
								<Select
									placeholder="可实习时长"
									style={{ width: "100%" }}
									onChange={(v) => this.setState({ internshipDuration: v })}
									value={
										internshipDuration ? (
											internshipDuration
										) : (
											<span style={{ color: "#bfbfbf" }}>请选择可实习时长</span>
										)
									}
								>
									{interTimeList.map((item) => (
										<Option value={item.dictName} key={item.dictCode}>
											{item.dictName}
										</Option>
									))}
								</Select>
							</div>
						</div>

						<div className={styles.questionRowWrap}>
							<div className={styles.questionRowLabelWrap}>
								每周出勤天数<br/>（工作日）：
							</div>
							<div className={styles.questionRowValueWrap}>
								<Select
									placeholder="每周出勤天数"
									style={{ width: "100%" }}
									onChange={(v) => this.setState({ attendanceDays: v })}
									value={
										attendanceDays ? (
											attendanceDays?.includes("天") ? (
												attendanceDays
											) : (
												attendanceDays + "天/周"
											)
										) : (
											<span style={{ color: "#bfbfbf" }}>
												请选择每周出勤天数
											</span>
										)
									}
								>
									{attendDaysList.map((item) => (
										<Option
											value={item.dictName}
											key={item.dictCode}
										>{`${item.dictName}天/周`}</Option>
									))}
								</Select>
							</div>
						</div>
					</>
				)}
			</div>
		);
	}
}
export default DeliverH5;
