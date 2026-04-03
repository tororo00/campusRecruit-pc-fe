import React, { Component } from "react";
import styles from "~/pages/talentProject/components/Star/index.less";
import { youngSmallImg } from "~/assets";
import { Button } from "antd";

class JdRun extends Component {
	render() {
		return (
			<div className={styles.tabContent}>
				<div className={styles.left}>
					<div className={styles.title}>
						<span>实习生计划</span>
						<img src={youngSmallImg} />
					</div>
					<p>
						JD YOUNG-实习生计划 （Yes；Outstanding；Unlimited；Numerous；Grow
						up），是一个旨在培养年轻人才，通过提供锻炼专业能力的岗位来加速年轻人才成长为“具备京东精神、深刻理解公司文化价值观”的年轻人才储备计划。全年招募优秀本硕博在校生，让更多优秀的学子有机会体验京东的核心业务、了解京东的价值主张，价值观匹配、能力突出、符合转化条件的同学可优先向应届生校招项目（JDS/TET/TGT）转化。{" "}
					</p>
					<Button
						type="primary"
						size="large"
						onClick={() => this.props.deliver("star")}
					>
						投递简历
					</Button>
				</div>
				<img src="https://img11.360buyimg.com/imagetools/jfs/t1/164289/12/33381/25306/662c76beF90105fe0/4680c6f244919f30.jpg" />
			</div>
		);
	}
}

export default JdRun;
