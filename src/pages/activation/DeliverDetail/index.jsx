import React from "react";
import styles from "./index.less";
class DeliverDetail extends React.PureComponent {
	constructor(props) {
		super(props);
		const { isPc, data } = props;
		this.state = {
			isPc,
			data,
		};
	}

	render() {
		const {
			isPc,
			data: {
				modifyFirstReqName,
				modifyFirstHopeCity,
				modifySecondHopeCity,
				modifyThirdHopeCity,
				modifyExpectIndustry,
				modifyIntroductionCode,
				modifyInterviewCity,
				modifySecondReqName,
				modifyInternshipBeginDate,
				modifyInternshipDays,
				internshipStartDate,
				internshipEndDate,
				modifyWorkWeeklyDays,
			},
		} = this.state;
		const hopeCitys = [
			modifyFirstHopeCity,
			modifySecondHopeCity,
			modifyThirdHopeCity,
		].filter((item) => !!item);
		return (
			<div
				className={
					isPc
						? `${styles.deliverDetailWrap} ${styles.deliverDetailPCWrap}`
						: `${styles.deliverDetailWrap}  ${styles.deliverDetailH5Wrap}`
				}
			>
				{!!modifyFirstReqName && (
					<div className={styles.questionRowWrap}>
						<div className={styles.questionRowLabelWrap}>投递岗位</div>
						<div className={styles.questionRowValueWrap}>
							{modifyFirstReqName}
						</div>
					</div>
				)}
				{!!hopeCitys.length && (
					<div className={styles.questionRowWrap}>
						<div className={styles.questionRowLabelWrap}>期待工作地点</div>
						<div className={styles.questionRowValueWrap}>
							{hopeCitys.map((item) => (
								<span className={styles.tagsWrap} key={item}>
									{item}
								</span>
							))}
						</div>
					</div>
				)}
				{!!modifyExpectIndustry && (
					<div className={styles.questionRowWrap}>
						<div className={styles.questionRowLabelWrap}>意向业务方向</div>
						<div className={styles.questionRowValueWrap}>
							{modifyExpectIndustry}
						</div>
					</div>
				)}
				{!!modifyInterviewCity && (
					<div className={styles.questionRowWrap}>
						<div className={styles.questionRowLabelWrap}>期待面试地点</div>
						<div className={styles.questionRowValueWrap}>
							<span className={styles.tagsWrap}>{modifyInterviewCity}</span>
						</div>
					</div>
				)}
				{!!modifyIntroductionCode && (
					<div className={styles.questionRowWrap}>
						<div className={styles.questionRowLabelWrap}>内推码</div>
						<div className={styles.questionRowValueWrap}>
							{modifyIntroductionCode}
						</div>
					</div>
				)}
				{!!modifySecondReqName && (
					<div className={styles.questionRowWrap}>
						<div className={styles.questionRowLabelWrap}>调剂职位</div>
						<div className={styles.questionRowValueWrap}>
							{modifySecondReqName}
						</div>
					</div>
				)}
				{!!internshipStartDate && (
					<div className={styles.questionRowWrap}>
						<div className={styles.questionRowLabelWrap}>预计实习开始时间</div>
						<div className={styles.questionRowValueWrap}>
							{internshipStartDate}
						</div>
					</div>
				)}
				{!!internshipEndDate && (
					<div className={styles.questionRowWrap}>
						<div className={styles.questionRowLabelWrap}>预计实习结束时间</div>
						<div className={styles.questionRowValueWrap}>
							{internshipEndDate}
						</div>
					</div>
				)}
				{!!modifyWorkWeeklyDays && (
					<div className={styles.questionRowWrap}>
						<div className={styles.questionRowLabelWrap}>每周出勤天数</div>
						<div className={styles.questionRowValueWrap}>
							{modifyWorkWeeklyDays + "天/每周"}
						</div>
					</div>
				)}
			</div>
		);
	}
}
export default DeliverDetail;
