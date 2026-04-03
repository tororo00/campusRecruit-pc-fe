import React from "react";
import { connect } from "dva";
import styles from "./index.less";
import {
	Table,
	Icon,
	Menu,
	Form,
	Row,
	Col,
	Input,
	Pagination,
	Select,
    DatePicker,
    Button
} from "antd";
const { RangePicker } = DatePicker;
import { noDataImg, jdWechatImg } from "~/assets";
import router from "umi/router";
import { transferCity, updateShareLink, urlParams } from "~/global";
import moment from "moment";
import { FatchRecommendList } from "~/apis";
import { createForm } from "rc-form";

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

@connect(
	mapProps,
	InternalList
)
class InternalList extends React.PureComponent {
	constructor(props) {
		super(props);
		this.state = {
			dataSource: [],
			iDisplayStart: 1,
			iDisplayLength: 10,
			total: 10,
            searchParam:{}
		};
	}
	getDataList = () => {
		let requist = [];
		const { iDisplayStart, iDisplayLength,searchParam} = this.state;
		const tempRequist = {
			sEcho: 2,
			iColumns: 7,
			// sColumns: null,
			iDisplayStart: (iDisplayStart - 1) * iDisplayLength,
			iDisplayLength: iDisplayLength,
			mDataProp_0: 0,
			mDataProp_1: "name",
			mDataProp_2: "phone",
			mDataProp_3: "email",
			mDataProp_4: "createTime",
			mDataProp_5: "isResumeShow",
			mDataProp_6: "stateShow",
			iSortingCols: 0,
			bSortable_0: false,
			bSortable_1: false,
			bSortable_2: false,
			bSortable_3: false,
			bSortable_4: false,
			bSortable_5: false,
			bSortable_6: false,
            ...searchParam,
		};
		for (let t in tempRequist) {
			requist.push(`${t}=${tempRequist[t]}`);
		}
		FatchRecommendList({ requist: requist.join("&"),...searchParam}).then((res) => {
			const { iDisplayStart, iDisplayLength } = this.state;
			if (res?.data?.aaData) {
				this.setState({
					dataSource: res.data.aaData.map((item, index) => {
						return {
							...item,
							index: iDisplayLength * (iDisplayStart - 1) + index + 1,
						};
					}),
					total: res.data.iTotalRecords,
				});
			}
			//current_page: 1
			// iTotalDisplayRecords: 2
			// iTotalRecords: 2
			// sEcho: "2"
		});
	};
    formSubmit = (e) => {
				e.preventDefault()
        this.props.form.validateFields((err, fieldsValue) => {
            if (err) {
                return;
              }
            const {name='',phone='',email='',time=''} = fieldsValue;
            this.setState({
							iDisplayStart:1,
							searchParam:{
                name,
                phone,
                email,
                startTime:time&&time[0]? moment(time[0]).format("yyyy-MM-DD HH:mm"):'',
                endTime:time&&time[1]? moment(time[1]).format("yyyy-MM-DD HH:mm"):''
							}},()=>{
                this.getDataList()
            })
            console.log(fieldsValue)
        });

    }
	componentDidMount() {
		this.getDataList();
	}
	paginationChange = (pageIndex, pageSize) => {
		this.setState(
			{
				iDisplayStart: pageIndex,
				iDisplayLength: pageSize,
			},
			() => {
				this.getDataList();
			}
		);
	};
	render() {
		const { getFieldDecorator } = this.props.form;
		const { dataSource, iDisplayStart, iDisplayLength, total } = this.state;
		const columns = [
			{
				title: "序号",
				key: "index",
				dataIndex: "index",
			},
			{
				title: "姓名",
				key: "name",
				dataIndex: "name",
			},
			{
				title: "手机号",
				key: "phone",
				dataIndex: "phone",
			},
			{
				title: "邮箱",
				key: "email",
				dataIndex: "email",
			},
			{
				title: "推荐时间",
				key: "createTime",
				dataIndex: "createTime",
				render: (t, r) => {
					return moment(t).format("yyyy-MM-DD");
				},
			},
			{
				title: "简历是否注册",
				key: "regStatusDesc",
				dataIndex: "regStatusDesc",
			},
			{
				title: "投递状态",
				key: "status",
				dataIndex: "status",
				render: (t, r) => {
                    const { jobObjList = [] } = r || {};
                    return (jobObjList || []).map(item=> {
                        return <div>
                            <span>{`【${item.planName}】` || ''}</span>
                            <span>{item.statusName || ''}</span>
                            {item.childStatusName && (<span style={{padding: '0 5px'}}>{'—'}</span>)}
                            <span>{item.childStatusName || ''}</span>
                        </div> 
                    })
                    
				},
			},
		];
		const pagination = {
			current: iDisplayStart,
			pageSize: iDisplayLength,
			total: total,
			showSizeChanger: true,
			pageSizeOptions: ["10", "20", "50", "100"],
			onChange: this.paginationChange,
			onShowSizeChange: this.paginationChange,
		};
		return (
			<div className={styles.internalListWrapper}>
				<Form className="ant-advanced-search-form" onSubmit={this.formSubmit}> 
					<Row>
						<Col span={4} style={{ textAlign: "left" }}>
							<Form.Item label={`姓名`}>
								{getFieldDecorator(`name`)(<Input placeholder="请输入姓名" />)}
							</Form.Item>
						</Col>
						<Col span={4} style={{ textAlign: "left" }}>
							<Form.Item label={`电话`}>
								{getFieldDecorator(`phone`)(
									<Input placeholder="请输入电话号码" />
								)}
							</Form.Item>
						</Col>
						<Col span={4} style={{ textAlign: "left" }}>
							<Form.Item label={`邮箱`}>
								{getFieldDecorator(`email`)(<Input placeholder="请输入邮箱" />)}
							</Form.Item>
						</Col>
						<Col span={10} style={{ textAlign: "left" }}>
							<Form.Item label={`推荐时间`}>
								{getFieldDecorator(`time`)(
									<RangePicker
										showTime={{ format: "HH:mm" }}
										format="YYYY-MM-DD HH:mm"
										placeholder={["开始时间", "结束时间"]}
									/>
								)}
							</Form.Item>
						</Col>
                        <Col span={2} style={{ textAlign: "left" }}>
												<Form.Item>
												<Button  type="primary" htmlType="submit">
                                搜索
                            </Button>
							</Form.Item>
                           
						</Col>
					</Row>
				</Form>
				<Table
					key="id"
					columns={columns}
					pagination={pagination}
					dataSource={dataSource}
				/>
				{/* <Pagination
                    showSizeChanger
                    onChange={this.paginationChange}
                    onShowSizeChange={this.paginationChange}
                    defaultCurrent={iDisplayStart}
                    total={total}
                /> */}
			</div>
		);
	}
}

export default Form.create()(InternalList);
